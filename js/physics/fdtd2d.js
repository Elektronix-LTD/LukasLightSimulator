/**
 * fdtd2d.js — rdzeń: siatka Yee 2D, polaryzacje TMz (Ez, Hx, Hy) i TEz (Hz, Ex, Ey).
 *
 * RÓWNANIA (jednostki znormalizowane: c0=eps0=mu0=1, dx=dy=1):
 *
 *  TMz:  dH/dt = -(1/mu) rot E ,  rot E = ( dEz/dy, -dEz/dx, ... )
 *        dEz/dt = (1/eps_zz) ( dHy/dx - dHx/dy )
 *
 *  TEz:  dE/dt = (1/eps) rot H ,  rot H = ( dHz/dy, -dHz/dx, ... )
 *        dHz/dt = -(1/mu_zz) ( dEy/dx - dEx/dy )
 *
 * Anizotropia: PEŁNY tensor 2x2 w płaszczyźnie (eps_xx, eps_xy, eps_yy; mu_xx, mu_xy,
 * mu_yy) + skalarne eps_zz / mu_zz. To wystarcza dla płaszcza Pendry'ego w TMz
 * (mu_rr, mu_phiphi -> pełny 2x2 po obrocie do współrzędnych kartezjańskich).
 *
 * Dyspersja: schemat ADE (Auxiliary Differential Equation): Drude, Lorentz, Debye.
 *   Drude:   J^{n+1/2} = a J^{n-1/2} + b E^n
 *   Lorentz: J^{n+1/2} = a J^{n-1/2} + b E^n + c P^n ,  P^{n+1} = P^n + dt J^{n+1/2}
 *   Debye:   P^{n+1} = alpha P^n + beta E^n ,  J = (P^{n+1}-P^n)/dt
 *   E^{n+1} = E_base - dt J^{n+1/2} / eps_inf
 *
 * Straty sigma modelujemy jako biegun Drude z dużym gamma: sigma = eps0 wp^2/gamma.
 *
 * Rząd dokładności: O(dt^2, dx^2) bez dyspersji; O(dt^2) dla ADE.
 */

import { cpmlProfiles } from './cpml.js';

export class FDTD2D {
  constructor(cfg) {
    const {
      nx, ny, pol = 'TMz', precision = 'f32',
      courant = 0.99, periodicX = false, periodicY = false, pml = null, dt = null,
    } = cfg;
    if (nx < 8 || ny < 8) throw new Error('Siatka zbyt mała (min 8x8).');
    this.nx = nx | 0; this.ny = ny | 0; this.n = this.nx * this.ny;
    this.pol = pol;
    this.precision = precision;
    this.Arr = precision === 'f64' ? Float64Array : Float32Array;
    this.dt = dt ?? courant / Math.SQRT2;   // dt można zmniejszyć dla materiałów ε<1 (CFL)
    this.courant = courant;
    this.periodicX = !!periodicX; this.periodicY = !!periodicY;
    this.pml = pml && pml.npml > 0 ? pml : null;
    this.t = 0; this.stepCount = 0;

    const N = this.n, T = this.Arr;
    this.ez = new T(N); this.hx = new T(N); this.hy = new T(N);
    this.hz = new T(N); this.ex = new T(N); this.ey = new T(N);

    this.ieXX = new T(N).fill(1); this.ieXY = new T(N); this.ieYY = new T(N).fill(1);
    this.ieZZ = new T(N).fill(1);
    this.imXX = new T(N).fill(1); this.imXY = new T(N); this.imYY = new T(N).fill(1);
    this.imZZ = new T(N).fill(1);

    if (this.pml) {
      const opts = { ...this.pml, dt: this.dt };
      this.cpX = cpmlProfiles(this.nx, opts);
      this.cpY = cpmlProfiles(this.ny, opts);
      this.psHxY = new T(N); this.psHyX = new T(N);
      this.psEzX = new T(N); this.psEzY = new T(N);
      this.psExY = new T(N); this.psEyX = new T(N);
      this.psHzX = new T(N); this.psHzY = new T(N);
    }

    this.sources = []; this.probes = []; this.monitors = []; this.dfts = [];
    this.dftWarmup = 0;   // kroki pomijane w DFT (transient źródła)
    this.showIncident = true;  // wyświetlanie: poza TF/SF dopełniamy falę padającą (pole całkowite)
    this.avgIntensity = false; // wyświetlanie: średnia krocząca |E|² (natężenie) zamiast chwilowego E²
    this.e2Avg = null;         // bufor średniej (alokowany leniwie)
    this.avgAlpha = 0.02;      // stała wygładzania (zależna od częstotliwości, patrz setIntensityAverage)
    this.heat = {};            // {objectId: {acc, n, p, e}} — moc/energia pochłaniana
    this.absCells = null; this.absA = 0;   // idealny absorber (σ_e = σ_m)
    this.heatPeriod = 60;      // kroków na okres (ustawiane z częstotliwości DFT)
    this.disper = null; this.kerr = null;
  }

  idx(i, j) { return i + j * this.nx; }

  setMaterials(m) {
    this.ieXX.set(m.ieXX); this.ieXY.set(m.ieXY); this.ieYY.set(m.ieYY); this.ieZZ.set(m.ieZZ);
    this.imXX.set(m.imXX); this.imXY.set(m.imXY); this.imYY.set(m.imYY); this.imZZ.set(m.imZZ);
  }

  /** Grupy dyspersji: [{cells: Int32Array, poles: [{kind, wp,gamma,w0,Kc,dEps,tau}]}] */
  buildDispersion(groups) {
    if (!groups || groups.length === 0) { this.disper = null; return; }
    const nc = this.pol === 'TMz' ? 1 : 2;
    const dt = this.dt;
    const out = [];
    for (const g of groups) {
      if (!g.cells || g.cells.length === 0) continue;
      const nd = g.cells.length;
      const poles = g.poles.map((p) => {
        const o = { kind: p.kind, w0: p.w0 || 0, gamma: p.gamma || 0, Kc: p.Kc || 0, wp: p.wp || 0, dEps: p.dEps || 0, tau: p.tau || 1, a: [], b: [], c: [], J: [], P: [] };
        for (let k = 0; k < nc; k++) {
          o.a.push(new Float64Array(nd)); o.b.push(new Float64Array(nd)); o.c.push(new Float64Array(nd));
          o.J.push(new Float64Array(nd)); o.P.push(new Float64Array(nd));
        }
        return o;
      });
      for (const p of poles) {
        for (let k = 0; k < nc; k++) {
          const aa = p.a[k], bb = p.b[k], cc = p.c[k];
          for (let s = 0; s < nd; s++) {
            if (p.kind === 'drude') {
              const den = 1 + 0.5 * p.gamma * dt;
              aa[s] = (1 - 0.5 * p.gamma * dt) / den;
              bb[s] = (dt * p.wp * p.wp) / den;
              cc[s] = 0;
            } else if (p.kind === 'lorentz') {
              const den = 1 + 0.5 * p.gamma * dt;
              aa[s] = (1 - 0.5 * p.gamma * dt) / den;
              bb[s] = (dt * p.Kc) / den;
              cc[s] = (-dt * p.w0 * p.w0) / den;
            } else {
              const den = 1 + dt / (2 * p.tau);
              aa[s] = (1 - dt / (2 * p.tau)) / den;
              bb[s] = (dt * p.dEps / p.tau) / den;
              cc[s] = 0;
            }
          }
        }
      }
      out.push({ cells: g.cells, poles, nc, objectId: g.objectId });   // potrzebne do przypisania grzania obiektowi
    }
    this.disper = out.length ? { groups: out, nc } : null;
  }

  setKerr(chi3, epsLin) { this.kerr = chi3 > 0 ? { chi3, epsLin } : null; }

  /**
   * patchMaterials — zmiana ε/μ w prostokącie bez resetu czasu i bez zerowania
   * całej domeny.
   *
   * Problem fizyczny przy przesuwaniu obiektów: w PEC (ε→−∞, μ→∞) aktualizacje
   * E i H są mnożone przez 1/ε ≈ 0 i 1/μ ≈ 0, więc pola w komórce **zamarzają**
   * (nie gasną). Gdy metal odjedzie, ten zamrożony snapshot „uwalnia się" jako
   * silny, niespójny impuls — źródło fal siatkowych (wysoka częstotliwość).
   * Dlatego:
   *   - komórki, które są/stały się przewodnikiem: pola zerujemy (metal je
   *     zwierają/pochłaniają, energia nie może czekać pod spodem),
   *   - zmiany dielektryczne: zachowujemy D (E_nowe = E_stare·ε_stare/ε_nowe),
   *     co usuwa sztuczny ładunek i transient.
   */
  patchMaterials(p) {
    if (!p || !p.cells) return;
    const cells = p.cells;
    const tm = this.pol === 'TMz';
    // przewodnik: 1/ε ~ 0 albo 1/μ ~ 0 (PEC: ε=-1e8; PMC: μ=1e-8)
    const condOf = (ie, im) => Math.abs(ie) < 1e-5 || Math.abs(im) > 1e4;
    const clampR = (r) => Math.max(0.01, Math.min(100, r));
    const ez = this.ez, ex = this.ex, ey = this.ey, hx = this.hx, hy = this.hy, hz = this.hz;
    for (let k = 0; k < cells.length; k++) {
      const q = cells[k];
      const ieOld = tm ? this.ieZZ[q] : this.ieXX[q];
      const imOld = tm ? this.imZZ[q] : this.imZZ[q];
      const ieNew = tm ? p.ieZZ[k] : p.ieXX[k];
      const imNew = p.imZZ[k];
      this.ieXX[q] = p.ieXX[k]; this.ieXY[q] = p.ieXY[k]; this.ieYY[q] = p.ieYY[k]; this.ieZZ[q] = p.ieZZ[k];
      this.imXX[q] = p.imXX[k]; this.imXY[q] = p.imXY[k]; this.imYY[q] = p.imYY[k]; this.imZZ[q] = p.imZZ[k];

      if (condOf(ieOld, imOld) || condOf(ieNew, imNew)) {
        ez[q] = 0; ex[q] = 0; ey[q] = 0;
        hx[q] = 0; hy[q] = 0; hz[q] = 0;
        continue;
      }
      // dielektryk/dia/paramagnetyk: zachowaj D (i B) — bez skoku pola
      if (ieOld !== ieNew) {
        const rE = clampR(ieNew / ieOld);
        if (tm) ez[q] *= rE; else { ex[q] *= rE; ey[q] *= rE; }
      }
      if (imOld !== imNew) {
        const rH = clampR(imNew / imOld);
        hx[q] *= rH; hy[q] *= rH; hz[q] *= rH;
      }
    }
    // absorber: komórki w łatce mogą przestać (obiekt odjechał) albo zacząć tłumić
    const del = new Set(Array.from(cells));
    const keepC = [], keepA = [];
    const oldC = this.absCells, perCell = typeof this.absA !== 'number';
    if (oldC) {
      for (let k = 0; k < oldC.length; k++) {
        if (del.has(oldC[k])) continue;
        keepC.push(oldC[k]); keepA.push(perCell ? this.absA[k] : this.absA);
      }
    }
    if (p.absCells) for (let k = 0; k < p.absCells.length; k++) { keepC.push(p.absCells[k]); keepA.push(p.absSigma[k]); }
    if (keepC.length) this.setAbsorber(Int32Array.from(keepC), 1, Float32Array.from(keepA));
    else { this.absCells = null; this.absA = 0; }
  }

  /**
   * Idealny absorber: identyczne tłumienie E i H w każdej komórce.
   * σ_e = σ_m  ⇒  Z = √(μ/ε) pozostaje 1 ⇒ BRAK odbicia (dowolna grubość),
   * a amplituda maleje wykładniczo. Fizycznie nierealizowalne (magnetyczne
   * przewodnictwo), realizowalne numerycznie — to ta sama idea co PML.
   */
  setAbsorber(cells, sigma, sigmaCells) {
    this.absCells = cells && cells.length ? cells : null;
    if (!this.absCells) return;
    const dt = this.dt;
    if (sigmaCells && sigmaCells.length === cells.length) {
      this.absA = new Float32Array(cells.length);
      for (let k = 0; k < cells.length; k++) {
        const a = (1 - 0.5 * sigmaCells[k] * dt) / (1 + 0.5 * sigmaCells[k] * dt);
        this.absA[k] = Math.max(0, Math.min(1, a));
      }
    } else {
      const a = (1 - 0.5 * sigma * dt) / (1 + 0.5 * sigma * dt);
      this.absA = Math.max(0, Math.min(1, a));
    }
  }

  _applyAbsorber() {
    if (!this.absCells) return;
    const c = this.absCells, perCell = typeof this.absA !== 'number';
    const tm = this.pol === 'TMz';
    for (let k = 0; k < c.length; k++) {
      const p = c[k], a = perCell ? this.absA[k] : this.absA;
      if (tm) { this.ez[p] *= a; this.hx[p] *= a; this.hy[p] *= a; }
      else { this.hz[p] *= a; this.ex[p] *= a; this.ey[p] *= a; }
    }
  }

  addSource(src) { this.sources.push(src); src.init?.(this); return src; }
  addProbe(p) { p.history = []; this.probes.push(p); }
  addMonitor(m) { m.flux = 0; m.acc = { sum: 0, comp: 0 }; this.monitors.push(m); }

  addDFT(comp, fNorm, label = '', w = 1) {
    const d = { comp, f: fNorm, label, w, re: new Float64Array(this.n), im: new Float64Array(this.n), count: 0 };
    this.dfts.push(d);
    return d;
  }
  clearDFT() { this.dfts = []; }

  step(nsteps = 1) { for (let s = 0; s < nsteps; s++) this._step1(); }

  /**
   * Włącza/wyłącza średnią kroczącą |E|² (natężenie w sensie fizycznym).
   * E² fali monochromatycznej oscyluje z 2ω, więc chwilowe |E|² miga w całej
   * domenie — także po prawej stronie, gdzie fala po prostu przechodzi.
   * Stała czasowa ~3.3 okresy E² (alpha = 0.3·f·dt), resztkowe tętnienie ~2.4%.
   */
  setIntensityAverage(on, fNorm = 0.05) {
    const want = !!on;
    if (want && !this.e2Avg) this.e2Avg = new Float32Array(this.n);
    if (want && fNorm > 0) this.avgAlpha = Math.min(0.25, Math.max(1e-4, 0.3 * fNorm * this.dt));
    this.avgIntensity = want;
  }

  _accumulateE2() {
    const a = this.avgAlpha, b = 1 - a, avg = this.e2Avg, n = this.n;
    if (this.pol === 'TMz') {
      const E = this.ez;
      for (let p = 0; p < n; p++) { const v = E[p] * E[p]; avg[p] = b * avg[p] + a * v; }
    } else {
      const Ex = this.ex, Ey = this.ey;
      for (let p = 0; p < n; p++) { const v = Ex[p] * Ex[p] + Ey[p] * Ey[p]; avg[p] = b * avg[p] + a * v; }
    }
  }

  _step1() {
    if (this.pol === 'TMz') { this._updateHtm(); } else { this._updateEte(); }
    if (this.disper) this._adeUpdate();
    if (this.pol === 'TMz') this._updateEz(); else this._updateHz();
    if (this.disper) this._applyPolarization();
    this._applyAbsorber();
    if (this.kerr) this._applyKerr();
    if (this.avgIntensity) this._accumulateE2();
    this.t += this.dt; this.stepCount++;
    for (const s of this.sources) s.apply?.(this, this.t);
    if (this.dfts.length) this._accumulateDFT();
    if (this.monitors.length) this._accumulateMonitors();
    for (const p of this.probes) this._sampleProbe(p);
  }

  // ================================================================ TMz: H
  _updateHtm() {
    const { nx, ny, dt } = this;
    const ez = this.ez, hx = this.hx, hy = this.hy;
    const imXX = this.imXX, imXY = this.imXY, imYY = this.imYY;
    const P = this.pml;
    const cX = this.cpX, cY = this.cpY;
    const psHxY = this.psHxY, psHyX = this.psHyX;
    const perX = this.periodicX, perY = this.periodicY;

    for (let j = 0; j < ny; j++) {
      const base = j * nx;
      const hY = P ? cY.H : null, hX = P ? cX.H : null;
      for (let i = 0; i < nx; i++) {
        const p = base + i;
        const ip = i + 1 < nx ? p + 1 : (perX ? base : p);
        const rawX = ez[ip] - ez[p];
        const rawY = j + 1 < ny ? ez[p + nx] - ez[p] : (perY ? ez[i] - ez[p] : 0);
        // Hx: dEz/dy, węzeł H w y=j+1/2
        let cEx = rawY;
        if (P) { const psi = hY.b[j] * psHxY[p] + hY.a[j] * rawY; psHxY[p] = psi; cEx = rawY * hY.ik[j] + psi; }
        const cEy = -rawX;
        hx[p] -= dt * (imXX[p] * cEx + imXY[p] * cEy);
        // Hy: dEz/dx, węzeł H w x=i+1/2
        let cEyy = -rawX;
        if (P) { const psi = hX.b[i] * psHyX[p] + hX.a[i] * rawX; psHyX[p] = psi; cEyy = -(rawX * hX.ik[i] + psi); }
        hy[p] -= dt * (imXY[p] * rawY + imYY[p] * cEyy);
      }
    }
  }

  // ================================================================ TMz: E
  _updateEz() {
    const { nx, ny, dt } = this;
    const ez = this.ez, hx = this.hx, hy = this.hy, ieZZ = this.ieZZ;
    const P = this.pml;
    const cX = this.cpX, cY = this.cpY;
    const psEzX = this.psEzX, psEzY = this.psEzY;
    const perX = this.periodicX, perY = this.periodicY;
    for (let j = 0; j < ny; j++) {
      const base = j * nx;
      const jm = j > 0 ? base - nx : (perY ? (ny - 1) * nx : base);
      const eY = P ? cY.E : null, eX = P ? cX.E : null;
      for (let i = 0; i < nx; i++) {
        const p = base + i;
        const im = i > 0 ? p - 1 : (perX ? base + nx - 1 : p);
        const rawX = hy[p] - hy[im];
        let dHy = rawX;
        if (P) { const psi = eX.b[i] * psEzX[p] + eX.a[i] * rawX; psEzX[p] = psi; dHy = rawX * eX.ik[i] + psi; }
        const rawY = j > 0 || perY ? hx[p] - hx[jm + i] : 0;
        let dHx = rawY;
        if (P) { const psi = eY.b[j] * psEzY[p] + eY.a[j] * rawY; psEzY[p] = psi; dHx = rawY * eY.ik[j] + psi; }
        ez[p] += dt * ieZZ[p] * (dHy - dHx);
      }
    }
  }

  // ================================================================ TEz
  _updateEte() {
    const { nx, ny, dt } = this;
    const hz = this.hz, ex = this.ex, ey = this.ey;
    const ieXX = this.ieXX, ieXY = this.ieXY, ieYY = this.ieYY;
    const P = this.pml;
    const cX = this.cpX, cY = this.cpY;
    const psExY = this.psExY, psEyX = this.psEyX;
    const perX = this.periodicX, perY = this.periodicY;
    // Yee TEz:  Hz(i+1/2,j+1/2), Ex(i,j+1/2), Ey(i+1/2,j)
    for (let j = 0; j < ny; j++) {
      const base = j * nx;
      const jm = j > 0 ? base - nx : (perY ? (ny - 1) * nx : base);
      const hY = P ? cY.H : null, hX = P ? cX.H : null;
      for (let i = 0; i < nx; i++) {
        const p = base + i;
        const rawY = j > 0 || perY ? hz[p] - hz[jm + i] : 0;
        let dHzdy = rawY;
        if (P) { const psi = hY.b[j] * psExY[p] + hY.a[j] * rawY; psExY[p] = psi; dHzdy = rawY * hY.ik[j] + psi; }
        const im = i > 0 ? p - 1 : (perX ? base + nx - 1 : p);
        const rawX = hz[p] - hz[im];
        let dHzdx = rawX;
        if (P) { const psi = hX.b[i] * psEyX[p] + hX.a[i] * rawX; psEyX[p] = psi; dHzdx = rawX * hX.ik[i] + psi; }
        ex[p] += dt * (ieXX[p] * dHzdy - ieXY[p] * dHzdx);
        ey[p] += dt * (ieXY[p] * dHzdy - ieYY[p] * dHzdx);
      }
    }
  }

  _updateHz() {
    const { nx, ny, dt } = this;
    const hz = this.hz, ex = this.ex, ey = this.ey, imZZ = this.imZZ;
    const P = this.pml;
    const cX = this.cpX, cY = this.cpY;
    const psHzX = this.psHzX, psHzY = this.psHzY;
    const perX = this.periodicX, perY = this.periodicY;
    for (let j = 0; j < ny; j++) {
      const base = j * nx;
      const hY = P ? cY.H : null, hX = P ? cX.H : null;
      for (let i = 0; i < nx; i++) {
        const p = base + i;
        const ip = i + 1 < nx ? p + 1 : (perX ? base : p);
        const rawX = ey[ip] - ey[p];
        let dEydx = rawX;
        if (P) { const psi = hX.b[i] * psHzX[p] + hX.a[i] * rawX; psHzX[p] = psi; dEydx = rawX * hX.ik[i] + psi; }
        const rawY = j + 1 < ny ? ex[p + nx] - ex[p] : (perY ? ex[i] - ex[p] : 0);
        let dExdy = rawY;
        if (P) { const psi = hY.b[j] * psHzY[p] + hY.a[j] * rawY; psHzY[p] = psi; dExdy = rawY * hY.ik[j] + psi; }
        hz[p] -= dt * imZZ[p] * (dEydx - dExdy);
      }
    }
  }

  // ================================================================ ADE
  _adeUpdate() {
    const dt = this.dt;
    const tm = this.pol === 'TMz';
    const E0 = tm ? this.ez : this.ex, E1 = tm ? null : this.ey;
    for (const g of this.disper.groups) {
      const cells = g.cells, nc = g.nc;
      for (let s = 0; s < cells.length; s++) {
        const p = cells[s];
        const e0 = E0[p], e1 = E1 ? E1[p] : 0;
        for (const pole of g.poles) {
          if (pole.kind === 'debye') {
            const k0 = pole.a[0][s], b0 = pole.b[0][s];
            const Po = pole.P[0][s], Pn = k0 * Po + b0 * e0;
            pole.J[0][s] = (Pn - Po) / dt; pole.P[0][s] = Pn;
            if (nc > 1) {
              const P1o = pole.P[1][s], P1n = k0 * P1o + b0 * e1;
              pole.J[1][s] = (P1n - P1o) / dt; pole.P[1][s] = P1n;
            }
          } else {
            for (let k = 0; k < nc; k++) {
              const en = k === 0 ? e0 : e1;
              const Jn = pole.a[k][s] * pole.J[k][s] + pole.b[k][s] * en + pole.c[k][s] * pole.P[k][s];
              pole.J[k][s] = Jn;
              if (pole.kind === 'lorentz') pole.P[k][s] += dt * Jn;
            }
          }
        }
      }
    }
  }

  _applyPolarization() {
    const dt = this.dt;
    const tm = this.pol === 'TMz';
    const E0 = tm ? this.ez : this.ex, E1 = tm ? null : this.ey;
    for (const g of this.disper.groups) {
      const cells = g.cells, nc = g.nc;
      let pd = 0;   // Σ J·E — gęstość mocy oddawanej przez pole (dodatnia = absorpcja)
      for (let s = 0; s < cells.length; s++) {
        const p = cells[s];
        const e0 = E0[p], e1 = E1 ? E1[p] : 0;
        let j0 = 0, j1 = 0;
        for (const pole of g.poles) { j0 += pole.J[0][s]; if (nc > 1) j1 += pole.J[1][s]; }
        if (tm) E0[p] -= dt * j0 * this.ieZZ[p];
        else { E0[p] -= dt * j0 * this.ieXX[p]; E1[p] -= dt * j1 * this.ieYY[p]; }
        pd += j0 * e0 + (E1 ? j1 * e1 : 0);
      }
      if (g.objectId) this._heatTick(g.objectId, pd);
    }
  }

  /** Uśrednianie mocy po okresie: dla ośrodka bezstratnego średnia J·E = 0 (reaktywne). */
  _heatTick(id, pInst) {
    let h = this.heat[id];
    if (!h) h = this.heat[id] = { acc: 0, n: 0, p: 0, e: 0, nPer: 0 };
    h.acc += pInst * this.dt;
    h.n++;
    const per = Math.max(4, this.heatPeriod | 0);
    if (h.n >= per) {
      h.p = h.acc / (per * this.dt);   // średnia moc (jedn. znormalizowane)
      h.e += h.acc;                    // energia skumulowana
      h.nPer++;
      h.acc = 0; h.n = 0;
    }
  }

  _applyKerr() {
    const { chi3, epsLin } = this.kerr;
    const tm = this.pol === 'TMz';
    const E0 = tm ? this.ez : this.ex, E1 = tm ? null : this.ey;
    for (let p = 0; p < this.n; p++) {
      const i2 = E0[p] * E0[p] + (E1 ? E1[p] * E1[p] : 0);
      const f = 1 / (1 + (chi3 * i2) / epsLin);
      E0[p] *= f; if (E1) E1[p] *= f;
    }
  }

  // ================================================================ DFT itd.
  _accumulateDFT() {
    if (this.stepCount <= this.dftWarmup) return;
    for (const d of this.dfts) {
      const phase = -2 * Math.PI * d.f * this.t;
      const c = Math.cos(phase), s = Math.sin(phase);
      const F = this.componentArray(d.comp);
      if (!F) continue;
      const re = d.re, im = d.im;
      for (let p = 0; p < this.n; p++) { const v = F[p]; re[p] += v * c; im[p] += v * s; }
      d.count++;
    }
  }

  /**
   * Poza pudełkiem TF/SF tablice trzymają TYLKO pole rozproszone. Fizycznie pole
   * całkowite = padające + rozproszone, więc do wyświetlania dodajemy analityczne
   * pole padające na zewnątrz. Bez tego brzeg domeny wygląda na "wygaszony".
   * (W trybie 'scattered' robimy odwrotnie — odejmujemy wewnątrz.)
   */
  _addIncidentOutside(arr, which) {
    if (!this.showIncident) return;
    const src = this.sources.find((s2) => s2.kind === 'tfsf' && s2.box);
    if (!src) return;
    const b = src.box;
    // W PML pole rozproszone jest juz wytlumione, wiec dodawanie tam fali padajacej
    // tworzylo falszywa jasna krawedz. Uzupelniamy tylko w obszarze SF poza PML.
    const np = this.pml ? this.pml.npml : 0;
    for (let j = np; j < this.ny - np; j++) {
      const insideJ = j >= b.j0 && j <= b.j1;
      for (let i = np; i < this.nx - np; i++) {
        if (insideJ && i >= b.i0 && i <= b.i1) continue;
        const p = i + j * this.nx;
        arr[p] += src.incE(i, j, this.t);
      }
    }
  }

  componentArray(comp) {
    switch (comp) {
      case 'Ez': return this.ez;
      case 'Hx': return this.hx;
      case 'Hy': return this.hy;
      case 'Hz': return this.hz;
      case 'Ex': return this.ex;
      case 'Ey': return this.ey;
      default: return null;
    }
  }

  _sampleProbe(pr) {
    const i = Math.min(this.nx - 1, Math.max(0, Math.round(pr.ix)));
    const j = Math.min(this.ny - 1, Math.max(0, Math.round(pr.iy)));
    const p = i + j * this.nx;
    const F = this.componentArray(pr.comp) || this.ez;
    pr.history.push(F[p]);
    const maxLen = pr.maxLen || 65536;
    if (pr.history.length > maxLen) pr.history.shift();
  }

  _accumulateMonitors() {
    const tm = this.pol === 'TMz';
    for (const m of this.monitors) {
      let sum = 0;
      for (let k = m.i0; k <= m.i1; k++) {
        const i = m.axis === 'x' ? m.at : k, j = m.axis === 'x' ? k : m.at;
        const p = i + j * this.nx;
        sum += tm
          ? (m.axis === 'x' ? -this.ez[p] * this.hy[p] : this.ez[p] * this.hx[p])
          : (m.axis === 'x' ? this.ey[p] * this.hz[p] : -this.ex[p] * this.hz[p]);
      }
      const y = sum - m.acc.comp;
      const t2 = m.flux + y;
      m.acc.comp = (t2 - m.flux) - y;
      m.flux = t2;
    }
  }

  energy() {
    let sum = 0, comp = 0;
    for (let p = 0; p < this.n; p++) {
      let u;
      if (this.pol === 'TMz') {
        const ie = this.ieZZ[p];
        const eps = Math.abs(ie) > 1e-30 ? 1 / ie : 1;
        u = 0.5 * eps * this.ez[p] * this.ez[p] + 0.5 * (this.hx[p] * this.hx[p] + this.hy[p] * this.hy[p]);
      } else {
        const ie = Math.abs(this.ieXX[p]) > 1e-30 ? 1 / this.ieXX[p] : 1;
        u = 0.5 * ie * (this.ex[p] ** 2 + this.ey[p] ** 2) + 0.5 * this.hz[p] ** 2;
      }
      const y = u - comp; const t2 = sum + y; comp = (t2 - sum) - y; sum = t2;
    }
    return sum;
  }

  reset() {
    for (const a of [this.ez, this.hx, this.hy, this.hz, this.ex, this.ey]) a.fill(0);
    for (const a of [this.psEzX, this.psEzY, this.psHxY, this.psHyX, this.psExY, this.psEyX, this.psHzX, this.psHzY]) a && a.fill(0);
    if (this.disper) for (const g of this.disper.groups) for (const pole of g.poles) { pole.J.forEach((a) => a.fill(0)); pole.P.forEach((a) => a.fill(0)); }
    this.t = 0; this.stepCount = 0;
    this.heat = {};
    if (this.e2Avg) this.e2Avg.fill(0);
    for (const d of this.dfts) { d.re.fill(0); d.im.fill(0); d.count = 0; }
    for (const p of this.probes) p.history.length = 0;
    for (const m of this.monitors) { m.flux = 0; m.acc = { sum: 0, comp: 0 }; }
  }

  /** Zeruje pierścień PML w buforze wyświetlania (tam i tak nie ma pola fizycznego). */
  _clearPmlRing(out) {
    const np = this.pml ? this.pml.npml : 0;
    if (!np) return;
    for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++) {
      if (i < np || j < np || i >= this.nx - np || j >= this.ny - np) out[i + j * this.nx] = 0;
    }
  }

  computeDisplay(kind, out, opts = {}) {
    const n = this.n;
    if (!out || out.length !== n) out = new Float32Array(n);
    const tm = this.pol === 'TMz';
    switch (kind) {
      case 'Ez': out.set(this.ez); this._addIncidentOutside(out, 'ez'); break;
      case 'Hx': out.set(this.hx); break;
      case 'Hy': out.set(this.hy); break;
      case 'Hz': out.set(this.hz); break;
      case 'Ex': out.set(this.ex); break;
      case 'Ey': out.set(this.ey); break;
      case 'absE2': case 'intensity':
        if (tm) { const tmp = Float32Array.from(this.ez); this._addIncidentOutside(tmp, 'ez'); for (let p = 0; p < n; p++) out[p] = tmp[p] * tmp[p]; }
        else for (let p = 0; p < n; p++) out[p] = this.ex[p] ** 2 + this.ey[p] ** 2;
        break;
      case 'intensityAvg': {
        // srednia po okresie: nie miga z 2*omega (fizyka: E^2 oscyluje, natezenie nie)
        if (!this.e2Avg) { out.fill(0); break; }
        out.set(this.e2Avg);
        // Poza pudelkiem TF/SF solver trzyma TYLKO pole rozproszone, a wyswietlanie
        // doptelnia fale padajaca - dla sredniej dodajemy jej natezenie |A|^2/2
        // (czlon interferencyjny wymagalby fazorow; tu go nie ma).
        if (!tm || !this.showIncident) break;
        const src = this.sources.find((x) => x.kind === 'tfsf' && x.box);
        if (!src) break;
        const A = src.amp ?? 1, add = 0.5 * A * A, b = src.box;
        const np = this.pml ? this.pml.npml : 0;
        for (let j = np; j < this.ny - np; j++) {
          const insideJ = j >= b.j0 && j <= b.j1;
          for (let i = np; i < this.nx - np; i++) {
            if (insideJ && i >= b.i0 && i <= b.i1) continue;
            out[i + j * this.nx] += add;
          }
        }
        break;
      }
      case 'absE':
        if (tm) { const tmp = Float32Array.from(this.ez); this._addIncidentOutside(tmp, 'ez'); for (let p = 0; p < n; p++) out[p] = Math.abs(tmp[p]); }
        else for (let p = 0; p < n; p++) out[p] = Math.hypot(this.ex[p], this.ey[p]);
        break;
      case 'absH':
        if (tm) for (let p = 0; p < n; p++) out[p] = Math.hypot(this.hx[p], this.hy[p]);
        else for (let p = 0; p < n; p++) out[p] = Math.abs(this.hz[p]);
        break;
      case 'Sx':
        if (tm) for (let p = 0; p < n; p++) out[p] = -this.ez[p] * this.hy[p];
        else for (let p = 0; p < n; p++) out[p] = this.ey[p] * this.hz[p];
        break;
      case 'Sy':
        if (tm) for (let p = 0; p < n; p++) out[p] = this.ez[p] * this.hx[p];
        else for (let p = 0; p < n; p++) out[p] = -this.ex[p] * this.hz[p];
        break;
      case 'S':
        if (tm) for (let p = 0; p < n; p++) out[p] = Math.abs(this.ez[p]) * Math.hypot(this.hx[p], this.hy[p]);
        else for (let p = 0; p < n; p++) out[p] = Math.hypot(this.ex[p], this.ey[p]) * Math.abs(this.hz[p]);
        break;
      case 'energy':
        if (tm) for (let p = 0; p < n; p++) out[p] = 0.5 * this.ez[p] ** 2 + 0.5 * (this.hx[p] ** 2 + this.hy[p] ** 2);
        else for (let p = 0; p < n; p++) out[p] = 0.5 * (this.ex[p] ** 2 + this.ey[p] ** 2) + 0.5 * this.hz[p] ** 2;
        break;
      case 'eps': {
        for (let p = 0; p < n; p++) { const ie = tm ? this.ieZZ[p] : this.ieXX[p]; out[p] = Math.abs(ie) > 1e-30 ? 1 / ie : 0; }
        break;
      }
      case 'mu': {
        for (let p = 0; p < n; p++) { const im = tm ? this.imZZ[p] : this.imZZ[p]; out[p] = Math.abs(im) > 1e-30 ? 1 / im : 0; }
        break;
      }
      case 'scattered': {
        // pole "rozproszone" = pole całkowite - analityczne pole padające (tylko wewnątrz TF/SF).
        // Dzięki temu po lewej stronie ekranu widać SAMĄ falę odbitą, bez fali padającej.
        const src = this.sources.find((x) => x.kind === 'tfsf');
        const F = tm ? this.ez : this.hz;
        if (!src || !src.box) { out.set(F); break; }
        const b = src.box;
        for (let j = 0; j < this.ny; j++) {
          const insideJ = j >= b.j0 && j <= b.j1;
          for (let i = 0; i < this.nx; i++) {
            const p = i + j * this.nx;
            out[p] = (insideJ && i >= b.i0 && i <= b.i1) ? F[p] - src.incE(i, j, this.t) : F[p];
          }
        }
        break;
      }
      case 'phase': {
        const d = this.dfts.find((x) => x.comp === opts.comp) || this.dfts[0];
        if (!d) { out.fill(0); break; }
        for (let p = 0; p < n; p++) out[p] = Math.atan2(d.im[p], d.re[p]);
        break;
      }
      case 'dftAmp': {
        // FAZOR = 2*DFT/count — bez tego skala to liczba kroków (~1000), nie amplituda
        const d = this.dfts.find((x) => x.comp === opts.comp) || this.dfts[0];
        if (!d) { out.fill(0); break; }
        const ph2 = 2 / Math.max(1, d.count);
        for (let p = 0; p < n; p++) out[p] = Math.hypot(d.re[p], d.im[p]) * ph2;
        break;
      }
      case 'dftRe': {
        const d = this.dfts.find((x) => x.comp === opts.comp) || this.dfts[0];
        if (!d) { out.fill(0); break; }
        const ph2 = 2 / Math.max(1, d.count);
        for (let p = 0; p < n; p++) out[p] = d.re[p] * ph2;
        break;
      }
      default: out.set(this.ez);
    }
    if (['Ez', 'absE', 'absE2', 'intensity', 'intensityAvg', 'S', 'energy', 'scattered'].includes(kind)) this._clearPmlRing(out);
    return out;
  }
}


