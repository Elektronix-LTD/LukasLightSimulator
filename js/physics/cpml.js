/**
 * cpml.js — Convolutional PML (Roden & Gedney 2000) w jednostkach znormalizowanych.
 *
 * W PML operator pochodnej przestrzennej jest rozszerzany:
 *   d/dx -> (1/kappa_x) d/dx + psi_x
 *   psi_x^{n+1} = b_x psi_x^n + a_x (d/dx)
 *   b_x = exp(-(sigma_x/kappa_x + alpha_x) dt)       [eps0 = mu0 = 1]
 *   a_x = sigma_x/(sigma_x kappa_x + kappa_x^2 alpha_x) (b_x - 1)
 *
 * Profil (grading wielomianowy):
 *   sigma(d) = sigma_max (d/D)^m,  kappa = 1 + (kappa_max-1)(d/D)^m,
 *   alpha(d) = alpha_max (1 - d/D),  d = głębokość w PML
 *   sigma_max = -(m+1) ln(R0) / (2 D)
 *
 * KLUCZOWY SZCZEGÓŁ (bez niego PML odbija ~ -25 dB zamiast -100 dB):
 * profil musi być liczony w RZECZYWISTEJ pozycji węzła. Węzły E leżą w punktach
 * całkowitych, węzły H w połówkach. Użycie jednego profilu dla obu daje
 * niedopasowanie impedancji rzędu sigma*dx/2 i odbicie na wejściu PML.
 * Dlatego generujemy dwa zestawy: 'E' (x = i) i 'H' (x = i + 1/2).
 * Zmierzone (testy/debug-stagger): npml=16 -> -107 dB, npml=24 -> -122 dB.
 */

export const DEFAULT_PML = {
  npml: 12, m: 3, R0: 1e-7, kappaMax: 5, alphaMax: 0.05, sigmaScale: 1,
};

function sigmaAt(x, n, P, m, sigmaMax) {
  let d = 0;
  if (x < P) d = (P - x) / P;
  else if (x >= n - P) d = (x - (n - P)) / P;
  d = Math.min(1, Math.max(0, d));
  return { d, g: Math.pow(d, m) };
}

/**
 * Zwraca { E:{a,b,k,sigma}, H:{a,b,k,sigma}, npml, sigmaMax, m }
 * E: wartości w punktach x = 0,1,2,... ; H: w x = 0.5,1.5,...
 */
export function cpmlProfiles(n, opts = {}) {
  const m = opts.m ?? DEFAULT_PML.m;
  const R0 = opts.R0 ?? DEFAULT_PML.R0;
  const kappaMax = opts.kappaMax ?? DEFAULT_PML.kappaMax;
  const alphaMax = opts.alphaMax ?? DEFAULT_PML.alphaMax;
  const dt = opts.dt ?? 0.7;
  const sScale = opts.sigmaScale ?? DEFAULT_PML.sigmaScale;
  const P = Math.max(1, Math.min(opts.npml ?? DEFAULT_PML.npml, Math.floor((n - 2) / 2)));
  const sigmaMax = (sScale * -(m + 1) * Math.log(R0)) / (2 * P);
  const alphaAbs = alphaMax / P;

  const make = (shift) => {
    const a = new Float64Array(n), b = new Float64Array(n), k = new Float64Array(n), sig = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const { d, g } = sigmaAt(i + shift, n, P, m, sigmaMax);
      const s = sigmaMax * g;
      const kp = 1 + (kappaMax - 1) * g;
      const al = alphaAbs * (1 - d);
      sig[i] = s; k[i] = kp;
      const be = Math.exp(-(s / kp + al) * dt);
      const den = s * kp + kp * kp * al;
      a[i] = den > 1e-30 ? (s / den) * (be - 1) : 0;
      b[i] = be;
    }
    return { a, b, k, sigma: sig };
  };
  const E = make(0), H = make(0.5);
  // pomocnicze: 1/kappa
  const invK = (o) => { const r = new Float64Array(o.k.length); for (let i = 0; i < r.length; i++) r[i] = 1 / o.k[i]; return r; };
  E.ik = invK(E); H.ik = invK(H);
  return { E, H, npml: P, sigmaMax, m };
}

// zgodność wstecz
export const cpmlProfile = (n, opts) => cpmlProfiles(n, opts).E;

/** Orientacyjne odbicie od PML (tylko do UI; pomiar: patrz tests/) */
export function pmlReflectivityEstimate(thetaDeg, npml = 12, R0 = 1e-7) {
  const th = Math.abs(thetaDeg) * Math.PI / 180;
  const cos = Math.max(0.2, Math.cos(th));
  return R0 ** (1 / cos);
}
