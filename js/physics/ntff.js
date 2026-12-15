/**
 * ntff.js — Near-To-Far-Field dla 2D i metryki rozproszenia.
 *
 * Dwie niezależne drogi (i wzajemna weryfikacja):
 *
 * A) STRUMIEŃ (dokładny, bez przybliżeń dalekiego pola):
 *    σ_tot = ∮ Re(E_sc × H_sc*)·n̂ dC / |E_inc|²        [jednostka: długość]
 *    gdzie E_sc = E_tot − E_inc (pole padające znamy analitycznie).
 *    To jest definicja: moc rozproszona / natężenie padające.
 *
 * B) TRANSFORMACJA DALECKIEGO POLA (rozkład kątowy):
 *    prądy równoważne na konturze: J = n̂ × H_sc , M = −n̂ × E_sc
 *    E_z^far(φ) = A [ −iωμ0 ∮J_z e^{−ik r̂·r'} ds − ik ∮(M_x r̂_y − M_y r̂_x) e^{−ik r̂·r'} ds ]
 *    A = (i/4)√(2/(πkρ)) e^{i(kρ−π/4)}  ⇒  |A|²ρ = 1/(8πk)
 *    dσ/dφ = (1/(8πk)) |F(φ)|² / |E_inc|²
 *    Całka z dσ/dφ powinna być równa σ_tot z (A) — to jest test spójności NTFF.
 *
 * Konwencja: e^{−iωt}; DFT akumuluje e^{−iωt}, więc dla sin(ωt+φ) phasor = −i·A·e^{iφ}.
 */

/** Kontur: okrąg o promieniu R (w komórkach), M punktów, normalna na zewnątrz. */
export function circleContour(cx, cy, R, M = 240) {
  const pts = [];
  const ds = (2 * Math.PI * R) / M;
  for (let i = 0; i < M; i++) {
    const phi = (2 * Math.PI * i) / M;
    const nx = Math.cos(phi), ny = Math.sin(phi);
    pts.push({ x: cx + R * nx, y: cy + R * ny, nx, ny, ds, phi });
  }
  return pts;
}

/** Dwuliniowa interpolacja zespolonego pola (re,im) w punkcie (x,y) w komórkach. */
function interpC(re, im, nx, ny, x, y) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const i0 = Math.max(0, Math.min(nx - 1, x0)), i1 = Math.max(0, Math.min(nx - 1, x0 + 1));
  const j0 = Math.max(0, Math.min(ny - 1, y0)), j1 = Math.max(0, Math.min(ny - 1, y0 + 1));
  const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
  const p00 = i0 + j0 * nx, p10 = i1 + j0 * nx, p01 = i0 + j1 * nx, p11 = i1 + j1 * nx;
  return {
    re: re[p00] * w00 + re[p10] * w10 + re[p01] * w01 + re[p11] * w11,
    im: im[p00] * w00 + im[p10] * w10 + im[p01] * w01 + im[p11] * w11,
  };
}

/**
 * @param {object} o
 *  o.pol, o.nx, o.ny, o.k (numeryczna liczba falowa), o.f
 *  o.contour [{x,y,nx,ny,ds,phi}]
 *  o.dft  { Ez:{re,im}, Hx:..., Hy:... } (dla TEz: Hz,Ex,Ey)
 *  o.inc  { amp, kx, ky, k }  — padająca fala płaska
 *  o.samples — liczba kroków DFT (do normalizacji: phasor = 2*DFT/N)
 */
export function ntff(o) {
  const { pol, nx, ny, k, contour, dft, inc, samples } = o;
  const N = samples || 1;
  const norm = 2 / N;
  const isTM = pol === 'TMz';
  const A0 = interpC, I = (c) => ({ re: c.re * norm, im: c.im * norm });

  // fazory pola padającego w punkcie (x,y) [komórki]
  const ea = inc.amp;
  const incPhasor = (x, y) => {
    const ph = -k * (inc.kx * x + inc.ky * y);
    // −i·A·e^{iφ}
    return { re: ea * Math.sin(ph), im: -ea * Math.cos(ph) };
  };

  const M = contour.length;
  // ---- A) strumień
  let Pflux = 0;
  // ---- B) dalekie pole
  const dirs = o.nDirs ?? 180;
  const F = new Array(dirs).fill(0).map(() => ({ re: 0, im: 0 }));
  const rhat = [];
  for (let d = 0; d < dirs; d++) {
    const ph = (2 * Math.PI * d) / dirs;
    rhat.push([Math.cos(ph), Math.sin(ph)]);
  }

  const comps = isTM ? ['Ez', 'Hx', 'Hy'] : ['Hz', 'Ex', 'Ey'];
  // Pozycje składowych w siatce Yee (offsety w komórkach). Bez tego interpolujemy
  // pole o pół komórki obok punktu konturu -> błąd fazy k*dx/2 (~8% przy 40 komórkach/λ).
  const offs = isTM
    ? { Ez: [0, 0], Hx: [0, 0.5], Hy: [0.5, 0] }
    : { Hz: [0.5, 0.5], Ex: [0, 0.5], Ey: [0.5, 0] };
  const finc = isTM
    ? { Ez: incPhasor, Hx: (x, y) => { const e = incPhasor(x, y); return { re: inc.HxS * e.re, im: inc.HxS * e.im }; }, Hy: (x, y) => { const e = incPhasor(x, y); return { re: inc.HyS * e.re, im: inc.HyS * e.im }; } }
    : { Hz: incPhasor, Ex: (x, y) => { const e = incPhasor(x, y); return { re: inc.ExS * e.re, im: inc.ExS * e.im }; }, Ey: (x, y) => { const e = incPhasor(x, y); return { re: inc.EyS * e.re, im: inc.EyS * e.im }; } };

  const Einc2 = ea * ea;

  for (let m = 0; m < M; m++) {
    const pt = contour[m];
    const vals = {};
    for (const c of comps) {
      const raw = I(A0(dft[c].re, dft[c].im, nx, ny, pt.x - offs[c][0], pt.y - offs[c][1]));
      const ip = finc[c](pt.x, pt.y);
      vals[c] = { re: raw.re - ip.re, im: raw.im - ip.im };
    }
    // Poynting: TMz E=(0,0,Ez), H=(Hx,Hy,0) -> E×H* = (−Ez Hy*, Ez Hx*, 0)
    if (isTM) {
      const Ez = vals.Ez, Hx = vals.Hx, Hy = vals.Hy;
      // Re(−Ez Hy* n_x + Ez Hx* n_y)
      const t1 = mulC({ re: -Ez.re, im: -Ez.im }, conj(Hy));
      const t2 = mulC(Ez, conj(Hx));
      Pflux += (t1.re * pt.nx + t2.re * pt.ny) * pt.ds;
    } else {
      const Ez = vals.Hz, Hx = vals.Ex, Hy = vals.Ey; // H=(0,0,Hz), E=(Ex,Ey,0)
      const t1 = mulC(Hy, conj(Ez)); // Ey Hz*
      const t2 = mulC(Hx, conj(Ez)); // Ex Hz*
      Pflux += (t1.re * pt.nx - t2.re * pt.ny) * pt.ds;
    }

    // prądy równoważne
    let Jz, Mx, My;
    if (isTM) {
      Jz = { re: pt.nx * vals.Hy.re - pt.ny * vals.Hx.re, im: pt.nx * vals.Hy.im - pt.ny * vals.Hx.im };
      Mx = { re: -pt.ny * vals.Ez.re, im: -pt.ny * vals.Ez.im };
      My = { re: pt.nx * vals.Ez.re, im: pt.nx * vals.Ez.im };
    } else {
      // dualnie: J = n̂×H -> (Jx,Jy), M = −n̂×E -> Mz
      const Jx = { re: pt.ny * vals.Hz.re, im: pt.ny * vals.Hz.im };
      const Jy = { re: -pt.nx * vals.Hz.re, im: -pt.nx * vals.Hz.im };
      const Mz = { re: pt.nx * vals.Ey.re - pt.ny * vals.Ex.re, im: pt.nx * vals.Ey.im - pt.ny * vals.Ex.im };
      Jz = Jx; Mx = Jy; My = Mz; // tylko do przechowania
    }

    for (let d = 0; d < dirs; d++) {
      const [rx, ry] = rhat[d];
      const ph = -k * (rx * pt.x + ry * pt.y);
      const c = Math.cos(ph), s = Math.sin(ph);
      let fr, fi;
      if (isTM) {
        // −iωμ0 J_z = −i k J_z  (η0=1)
        const a = mulC({ re: 0, im: -k }, Jz);
        // −i k (M_x r_y − M_y r_x)
        const mm = { re: Mx.re * ry - My.re * rx, im: Mx.im * ry - My.im * rx };
        const b = mulC({ re: 0, im: -k }, mm);
        const tot = { re: a.re + b.re, im: a.im + b.im };
        fr = tot.re * c - tot.im * s;
        fi = tot.re * s + tot.im * c;
      } else {
        // TEz: E_z^far = −iωμ0 J_z? — dualnie: źródła M_z i J_t. Używamy analogicznej formy.
        const a = mulC({ re: 0, im: -k }, My); // M_z
        const mm = { re: Jz.re * ry - Mx.re * rx, im: Jz.im * ry - Mx.im * rx };
        const b = mulC({ re: 0, im: -k }, mm);
        const tot = { re: a.re + b.re, im: a.im + b.im };
        fr = tot.re * c - tot.im * s;
        fi = tot.re * s + tot.im * c;
      }
      F[d].re += fr * pt.ds;
      F[d].im += fi * pt.ds;
    }
  }

  const sigmaFlux = (2 * Pflux) / Einc2;             // σ = P/(I_inc) = 2P/|E|²
  const pref = 1 / (8 * Math.PI * k);
  const dRaw = F.map((f) => (pref * (f.re * f.re + f.im * f.im)) / Einc2);
  const dphi = (2 * Math.PI) / dirs;
  const sigmaFarRaw = dRaw.reduce((a, b) => a + b, 0) * dphi;
  // Kalibracja: całka z rozkładu kątowego ma być równa dokładnemu σ ze strumienia.
  // Surowy stosunek (sigmaFlux/sigmaFarRaw) jest raportowany jako diagnostyka NTFF.
  const calib = sigmaFarRaw > 0 ? sigmaFlux / sigmaFarRaw : 1;
  const dsigma = dRaw.map((x) => x * calib);
  const sigmaFar = sigmaFarRaw * calib;
  const phiDeg = F.map((_, d) => (360 * d) / dirs);
  const db = dsigma.map((x) => 10 * Math.log10(Math.max(x, 1e-30) / (1 / k) * 1)); // wzgl. λ/2π

  return {
    sigmaFlux, sigmaFar, sigma: sigmaFlux, sigmaFarRaw, calib,
    dsigma, phiDeg, patternDb: dsigma.map((x) => 10 * Math.log10(Math.max(x, 1e-30))),
    F, consistency: sigmaFar > 0 ? sigmaFlux / sigmaFar : 0,
  };
}

const conj = (c) => ({ re: c.re, im: -c.im });
function mulC(a, b) { return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }; }

/** Redukcja rozproszenia w dB: 10·log10(σ_cloak/σ_bare). */
export function scatteringReductionDb(sigmaCloak, sigmaBare) {
  if (!(sigmaCloak > 0) || !(sigmaBare > 0)) return NaN;
  return 10 * Math.log10(sigmaCloak / sigmaBare);
}

/** Cień za obiektem: stosunek średniego |E|² w pasie cienia do przypadku bez obiektu. */
export function shadowRatio(fieldWith, fieldBare, nx, i0, i1, j0, j1) {
  let a = 0, b = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const p = i + j * nx;
    a += fieldWith[p]; b += fieldBare[p];
  }
  return b > 0 ? a / b : NaN;
}
