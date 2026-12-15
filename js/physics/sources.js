/**
 * sources.js — źródła: punktowe (linia prądu), fala płaska przez TF/SF (dowolny kąt),
 * wiązka (apertura, wstrzykiwanie jednokierunkowe), źródło modowe.
 *
 * TF/SF (Total-Field/Scattered-Field):
 *  - wewnątrz prostokąta pola są SUMĄ (padające + rozproszone), na zewnątrz tylko rozproszone;
 *  - na brzegu: węzłom po stronie TF dodajemy brakujący wkład padający,
 *    węzłom po stronie SF odejmujemy wkład "przeciekający";
 *  - pole padające jest analityczne: E(r,t) = u(t - k̂·r / v_p),
 *    gdzie v_p to PRĘDKOŚĆ FAZOWA SIATKI YEE (z równania dyspersji), nie c=1.
 *    Bez tego dryf fazy ~(kΔx)²/24 na komórkę daje przeciek kilku procent.
 *
 * Indeksy i pozycje (TMz): Ez(i,j) w (i,j); Hx(i,j) w (i,j+1/2); Hy(i,j) w (i+1/2,j).
 * Korekcje H używają pola padającego w węźle ZEWNĘTRZNYM (i0-1, i1+1, ...), bo taki
 * węzeł wchodzi do stencilu różnicy — to najczęstszy błąd w implementacjach TFSF.
 */

const TAU = Math.PI * 2;

/**
 * Numeryczna liczba falowa siatki Yee 2D:
 *   sin²(ω dt/2)/dt² = sin²(kx dx/2)/dx² + sin²(ky dy/2)/dy²,  dx=dy=1.
 */
export function numericalWaveNumber(omega, dt, theta) {
  const c = Math.cos(theta), s = Math.sin(theta);
  const target = Math.sin(omega * dt / 2) ** 2 / (dt * dt);
  const f = (k) => Math.sin(k * c / 2) ** 2 + Math.sin(k * s / 2) ** 2 - target;
  let lo = 1e-12, hi = (Math.PI / Math.max(Math.abs(c), Math.abs(s))) * 0.999;
  if (f(lo) >= 0) return lo;
  for (let it = 0; it < 100; it++) {
    const mid = 0.5 * (lo + hi);
    if (f(mid) < 0) lo = mid; else hi = mid;
  }
  return 0.5 * (lo + hi);
}

/**
 * u(τ) — przebieg czasowy. τ w jednostkach czasu siatki.
 * type: 'cw' | 'pulse' | 'ricker' | 'gauss'
 */
export function makeWaveform(o = {}) {
  const { type = 'cw', f = 0.1, amp = 1, bw = 0.5 } = o;
  const tw = o.width ?? 1 / (Math.PI * Math.max(bw, 1e-3) * f);
  const t0 = o.t0 ?? (type === 'cw' ? 0 : 6 * tw);
  switch (type) {
    case 'cw': {
      const rampLen = o.rampLen ?? Math.max(4, 6 / f);
      return (tau) => {
        if (tau < 0) return 0;
        const r = tau < rampLen ? 0.5 * (1 - Math.cos(Math.PI * tau / rampLen)) : 1;
        return amp * r * Math.sin(TAU * f * tau);
      };
    }
    case 'pulse':
      return (tau) => {
        const s = (tau - t0) / tw;
        if (Math.abs(s) > 6) return 0;
        return amp * Math.exp(-s * s) * Math.cos(TAU * f * (tau - t0));
      };
    case 'ricker':
      return (tau) => {
        const s = (tau - t0) / tw;
        if (Math.abs(s) > 6) return 0;
        const a = Math.PI * Math.PI * s * s;
        return amp * (1 - 2 * a) * Math.exp(-a);
      };
    case 'gauss':
    default:
      return (tau) => {
        const s = (tau - t0) / tw;
        if (Math.abs(s) > 6) return 0;
        return amp * Math.exp(-s * s);   // ma składową DC — słabo nadaje się do FDTD
      };
  }
}

/** Źródło punktowe (w 2D: nieskończona linia prądu wzdłuż z dla TMz). */
export class PointSource {
  constructor({ ix, iy, comp = 'Ez', wave = {}, name = 'punktowe' }) {
    Object.assign(this, { ix, iy, comp, name });
    this.wave = makeWaveform(wave);
    this.kind = 'point';
    this.amp = wave.amp ?? 1;
    this.f = wave.f ?? 0.1;
  }
  apply(s, t) {
    const p = Math.round(this.ix) + Math.round(this.iy) * s.nx;
    if (p < 0 || p >= s.n) return;
    const F = s.componentArray(this.comp);
    if (F) F[p] += this.wave(t);
  }
}

/** Fala płaska TF/SF. angle [deg] od +x w stronę +y. */
export class PlaneWaveTFSF {
  constructor({ box, angle = 0, wave = {}, pol = 'TMz', name = 'fala płaska' }) {
    Object.assign(this, { box, angle, pol, name });
    this.kind = 'tfsf';
    this.wave = makeWaveform(wave);
    this.f = wave.f ?? 0.1;
    const th = (angle * Math.PI) / 180;
    this.kx = Math.cos(th); this.ky = Math.sin(th);
    this.amp = wave.amp ?? 1;
    this.omega = TAU * this.f;
    this.vp = 1;
    this.dt = null;
  }
  init(s) {
    this.dt = s.dt;
    const k = numericalWaveNumber(this.omega, s.dt, (this.angle * Math.PI) / 180);
    this.kNum = k;
    this.vp = this.omega / k;
  }
  /** Skalarne pole padające (dla TMz: Ez; dla TEz: Hz). */
  incE(x, y, t) { return this.wave(t - (x * this.kx + y * this.ky) / this.vp); }

  apply(s, t) {
    const { i0, i1, j0, j1 } = this.box;
    const dt = s.dt;
    // Poziomy czasu dobrane numerycznie (sweep w tests/debug-tfsf-sweep.js):
    //   tE = t - dt,  tH = t - dt/2  -> przeciek ~1e-8 (maszynowy)
    //   inne kombinacje: 2-6%. Korekcje dodajemy PO aktualizacji pól, stąd przesunięcie.
    const tE = t - dt;
    const tH = t - 0.5 * dt;
    const tm = s.pol === 'TMz';
    if (tm) this._tmz(s, tE, tH); else this._tez(s, tE, tH);
    void i0;
  }

  _tmz(s, tE, tH) {
    const { i0, i1, j0, j1 } = this.box;
    const { nx, ny } = s;
    const dt = s.dt;
    const ez = s.ez, hx = s.hx, hy = s.hy, ie = s.ieZZ, imYY = s.imYY, imXX = s.imXX;
    const E = (x, y, tt) => this.incE(x, y, tt);
    const Hy = (x, y, tt) => this.HyS * E(x, y, tt);
    const Hx = (x, y, tt) => this.HxS * E(x, y, tt);

    // ---- węzły E na granicy (strona TF): dodajemy brakujące pole padające
    for (let j = j0; j <= j1; j++) {
      // lewa: brak Hy w (i0-1/2, j)  -> ez -= dt*ie*Hy_inc
      let p = i0 + j * nx;
      ez[p] -= dt * ie[p] * Hy(i0 - 0.5, j, tE);
      // prawa: brak Hy w (i1+1/2, j)
      p = i1 + j * nx;
      ez[p] += dt * ie[p] * Hy(i1 + 0.5, j, tE);
    }
    for (let i = i0; i <= i1; i++) {
      // dolna: brak Hx w (i, j0-1/2)
      let p = i + j0 * nx;
      ez[p] += dt * ie[p] * Hx(i, j0 - 0.5, tE);
      // górna: brak Hx w (i, j1+1/2)
      p = i + j1 * nx;
      ez[p] -= dt * ie[p] * Hx(i, j1 + 0.5, tE);
    }

    // ---- węzły H po stronie SF (jeden węzeł za granicą): usuwamy przeciek
    if (i0 > 0) for (let j = j0; j <= j1; j++) {
      const p = (i0 - 1) + j * nx;
      hy[p] -= dt * imYY[p] * E(i0, j, tH);
    }
    if (i1 < nx - 1) for (let j = j0; j <= j1; j++) {
      const p = i1 + j * nx;
      hy[p] += dt * imYY[p] * E(i1, j, tH);
    }
    if (j0 > 0) for (let i = i0; i <= i1; i++) {
      const p = i + (j0 - 1) * nx;
      hx[p] += dt * imXX[p] * E(i, j0, tH);
    }
    if (j1 < ny - 1) for (let i = i0; i <= i1; i++) {
      const p = i + j1 * nx;
      hx[p] -= dt * imXX[p] * E(i, j1, tH);
    }
  }

  _tez(s, tE, tH) {
    const { i0, i1, j0, j1 } = this.box;
    const { nx, ny } = s;
    const dt = s.dt;
    const hz = s.hz, ex = s.ex, ey = s.ey, im = s.imZZ, ieXX = s.ieXX, ieYY = s.ieYY;
    const H = (x, y, tt) => this.incE(x, y, tt);
    // E = -k̂ × H : Ex = -ky H , Ey = +kx H
    const Ex = (x, y, tt) => -this.ky * H(x, y, tt);
    const Ey = (x, y, tt) => this.kx * H(x, y, tt);
    // Hz(i,j) leży w (i+1/2, j+1/2)
    for (let j = j0; j <= j1; j++) {
      let p = i0 + j * nx;
      hz[p] += dt * im[p] * Ey(i0 - 0.5, j, tH);
      p = i1 + j * nx;
      hz[p] -= dt * im[p] * Ey(i1 + 1.5, j, tH);
    }
    for (let i = i0; i <= i1; i++) {
      let p = i + j0 * nx;
      hz[p] -= dt * im[p] * Ex(i + 0.5, j0 - 0.5, tH);
      p = i + j1 * nx;
      hz[p] += dt * im[p] * Ex(i + 0.5, j1 + 1.5, tH);
    }
    // Ey(i,j) w (i+1/2, j) ; Ex(i,j) w (i, j+1/2)
    if (i0 > 0) for (let j = j0; j <= j1; j++) {
      const p = (i0 - 1) + j * nx;
      ey[p] += dt * ieYY[p] * H(i0 - 0.5, j, tE);
    }
    if (i1 < nx - 1) for (let j = j0; j <= j1; j++) {
      const p = i1 + j * nx;
      ey[p] -= dt * ieYY[p] * H(i1 + 1.5, j, tE);
    }
    if (j0 > 0) for (let i = i0; i <= i1; i++) {
      const p = i + (j0 - 1) * nx;
      ex[p] -= dt * ieXX[p] * H(i, j0 - 0.5, tE);
    }
    if (j1 < ny - 1) for (let i = i0; i <= i1; i++) {
      const p = i + j1 * nx;
      ex[p] += dt * ieXX[p] * H(i, j1 + 1.5, tE);
    }
  }

  get HxS() { return this.ky; }
  get HyS() { return -this.kx; }
}

/**
 * Wiązka: apertura na linii x = ix z profilem A(y), wstrzykiwanie jednokierunkowe
 * (TFSF zdegenerowany do pojedynczej linii). Dywergencja Gaussowska wynika z dyfrakcji.
 * profile: 'gauss' | 'slab' | 'flat'
 */
export class BeamSource {
  constructor({ ix, iy, halfWidth, wave = {}, pol = 'TMz', profile = 'gauss', name = 'wiązka', angle = 0 }) {
    Object.assign(this, { ix, iy, halfWidth, pol, profile, name, angle });
    this.kind = 'beam';
    this.wave = makeWaveform(wave);
    this.f = wave.f ?? 0.1;
    this.amp = wave.amp ?? 1;
    this.omega = TAU * this.f;
    this.vp = 1;
    const th = (angle * Math.PI) / 180;
    this.kx = Math.cos(th); this.ky = Math.sin(th);
  }
  init(s) { this.vp = this.omega / numericalWaveNumber(this.omega, s.dt, (this.angle * Math.PI) / 180); }
  prof(dy) {
    const w = this.halfWidth;
    if (this.profile === 'flat') return Math.abs(dy) <= w ? 1 : 0;
    if (this.profile === 'slab') {
      if (Math.abs(dy) > w) return 0;
      return Math.cos((Math.PI * dy) / (2 * w));
    }
    return Math.exp(-(dy * dy) / (2 * (w / 2) * (w / 2)));
  }
  apply(s, t) {
    const tm = s.pol === 'TMz';
    const dt = s.dt;
    const j0 = Math.max(0, Math.round(this.iy - this.halfWidth * 4));
    const j1 = Math.min(s.ny - 1, Math.round(this.iy + this.halfWidth * 4));
    const i = Math.round(this.ix);
    const tE = t - dt, tH = t - 0.5 * dt;
    if (tm) {
      for (let j = j0; j <= j1; j++) {
        const a = this.prof(j - this.iy);
        // Hy_inc = -E dla propagacji +x
        s.ez[i + j * s.nx] += dt * s.ieZZ[i + j * s.nx] * (-this.wave(tE - (i * this.kx + j * this.ky) / this.vp)) * a;
        if (i > 0) s.hy[(i - 1) + j * s.nx] -= dt * s.imYY[(i - 1) + j * s.nx] * (this.wave(tH - (i * this.kx + j * this.ky) / this.vp)) * a;
      }
    } else {
      for (let j = j0; j <= j1; j++) {
        const a = this.prof(j - this.iy);
        s.hz[i + j * s.nx] += dt * s.imZZ[i + j * s.nx] * this.wave(tH - (i * this.kx + j * this.ky) / this.vp) * a;
        if (i > 0) s.ey[(i - 1) + j * s.nx] += dt * s.ieYY[(i - 1) + j * s.nx] * this.wave(tE - (i * this.kx + j * this.ky) / this.vp) * a;
      }
    }
  }
}
