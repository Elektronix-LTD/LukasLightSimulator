/**
 * mie.js — analityczne rozwiązanie Mie dla NIESKOŃCZONEGO CYLINDRA (2D, normalne padanie).
 * To jest nasza "prawda odniesienia" do walidacji solvera i DFT/NTFF.
 *
 * Rozwinięcie pola rozproszonego (TMz, E równoległe do osi cylindra):
 *   E_z^sc = Σ a_n H_n^(2)(k r) e^{i n φ}
 *   a_n = [m J_n(mx) J_n'(x) − J_n'(mx) J_n(x)] / [m J_n(mx) H_n^(2)'(x) − J_n'(mx) H_n^(2)(x)]
 * Dla PEC: a_n = −J_n(x)/H_n^(2)(x).
 * Szerokość rozproszenia (2D, jednostka długości): σ = (4/k) Σ |a_n|²
 *   (czynnik 4/k wynika z normalizacji tak, że σ_ext = (4/k)Σ Re(a_n); sprawdzane
 *    numerycznie w testach/metrics.test.js — patrz docs/VALIDATION.md).
 *
 * x = k a (parametr rozmiaru), m = n_cyl/n_bg.
 * Obsługiwane: m rzeczywiste (dielektryk bez strat) i PEC. Dla m zespolonego
 * potrzebna byłaby biblioteka Bessela dla argumentu zespolonego — poza zakresem etapu 1.
 */

/** J_n(x) dla rzeczywistego x (szereg potęgowy, stabilny dla x <~ 25). */
export function besselJ(n, x) {
  n = Math.abs(n | 0);
  if (x === 0) return n === 0 ? 1 : 0;
  // szereg: Σ (-1)^k (x/2)^{2k+n} / (k! (k+n)!)
  let term = Math.pow(x / 2, n) / factorial(n);
  let sum = term;
  for (let k = 1; k < 200; k++) {
    term *= -(x * x / 4) / (k * (k + n));
    sum += term;
    if (Math.abs(term) < 1e-18 * Math.abs(sum)) break;
  }
  return sum;
}

/** Y_n(x) — aproksymacje Abramowitz & Stegun 9.4 dla n=0,1 + rekurencja wstępująca. */
export function besselY(n, x) {
  n = Math.abs(n | 0);
  const y0 = y0as(x), y1 = y1as(x);
  if (n === 0) return y0;
  if (n === 1) return y1;
  let ym = y0, y = y1;
  for (let k = 1; k < n; k++) {
    const yp = (2 * k / x) * y - ym;
    ym = y; y = yp;
  }
  return y;
}

function y0as(x) {
  if (x < 8) {
    const y = x * x;
    const num = -2957821389 + y * (7062834065 + y * (-512359803.6 + y * (10879881.29 + y * (-86327.92757 + y * 228.4622733))));
    const den = 40076544269 + y * (745249964.8 + y * (7189466.438 + y * (47447.26470 + y * (226.1030244 + y))));
    return num / den + 0.636619772 * besselJ(0, x) * Math.log(x);
  }
  const z = 8 / x, y = z * z;
  const p = 1 + y * (-0.001098628627 + y * (0.0002734525233 + y * (-0.00002182399314 + y * 0.0000001207583013)));
  const q = -0.015625 + y * (0.0001430488765 + y * (-0.00000691147247 + y * (0.0000007621095161 + y * -0.00000009349452205)));
  const xs = x - 0.785398164;
  return Math.sqrt(0.636619772 / x) * (Math.sin(xs) * p + z * Math.cos(xs) * q);
}
function y1as(x) {
  if (x < 8) {
    const y = x * x;
    const num = x * (-0.4900604943e13 + y * (0.1275274390e13 + y * (-0.5153438139e11 + y * (0.7349264551e9 + y * (-0.4237922726e7 + y * 0.8511937935e4)))));
    const den = 0.2499580570e14 + y * (0.4244419664e12 + y * (0.3733650367e10 + y * (0.2245904002e8 + y * (0.1020426050e6 + y * (0.3549632885e3 + y)))));
    return num / den + 0.636619772 * (besselJ(1, x) * Math.log(x) - 1 / x);
  }
  const z = 8 / x, y = z * z;
  const p = 1 + y * (0.000183105469 + y * (-0.000035153731 + y * 0.000002453596));
  const q = 0.375 + y * (-0.000073930435 + y * (0.000007961385 + y * (-0.000000809387)));
  const xs = x - 2.356194491;
  return Math.sqrt(0.636619772 / x) * (Math.sin(xs) * p + z * Math.cos(xs) * q);
}

function factorial(n) { let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; }

// J_{-1} = -J_1, Y_{-1} = -Y_1
const Jp = (n, x) => (n === 0 ? -besselJ(1, x) : (besselJ(n - 1, x) - besselJ(n + 1, x)) / 2);
const Yp = (n, x) => (n === 0 ? -besselY(1, x) : (besselY(n - 1, x) - besselY(n + 1, x)) / 2);

/**
 * Współczynniki Mie dla cylindra.
 * @param x  k*a (parametr rozmiaru)
 * @param m  współczynnik załamania cylindra względem otoczenia (rzeczywisty) lub 'pec'
 * @param pol 'TMz' | 'TEz'
 */
export function mieCylinder(x, m, pol = 'TMz', nmax = null) {
  const N = nmax ?? Math.max(8, Math.ceil(x + 4 * Math.cbrt(x) + 6));
  const a = [];
  for (let n = 0; n <= N; n++) {
    let an;
    if (m === 'pec') {
      // a_n = -J_n(x)/H_n^(2)(x) = -J(J + iY)/(J^2 + Y^2)
      const Jn = besselJ(n, x), Yn = besselY(n, x);
      const den = Jn * Jn + Yn * Yn;
      an = { re: -(Jn * Jn) / den, im: -(Jn * Yn) / den };
    } else if (pol === 'TMz') {
      // a_n = [J_n'(x) J_n(mx) − m J_n'(mx) J_n(x)] / [m J_n'(mx) H_n(x) − J_n(mx) H_n'(x)]
      const num = Jp(n, x) * besselJ(n, m * x) - m * Jp(n, m * x) * besselJ(n, x);
      const Hr = besselJ(n, x), Hi = -besselY(n, x);
      const Hpr = Jp(n, x), Hpi = -Yp(n, x);
      const dr = m * Jp(n, m * x) * Hr - besselJ(n, m * x) * Hpr;
      const di = m * Jp(n, m * x) * Hi - besselJ(n, m * x) * Hpi;
      an = complexDiv(num, dr, di);
    } else {
      // b_n = [m J_n(mx) J_n'(x) − J_n'(mx) J_n(x)] / [m J_n(mx) H_n'(x) − J_n'(mx) H_n(x)]
      const num = m * besselJ(n, m * x) * Jp(n, x) - Jp(n, m * x) * besselJ(n, x);
      const Hr = besselJ(n, x), Hi = -besselY(n, x);
      const Hpr = Jp(n, x), Hpi = -Yp(n, x);
      const dr = m * besselJ(n, m * x) * Hpr - Jp(n, m * x) * Hr;
      const di = m * besselJ(n, m * x) * Hpi - Jp(n, m * x) * Hi;
      an = complexDiv(num, dr, di);
    }
    a.push(an);
  }
  // σ_sc = (4/k) Σ |a_n|² ; σ_ext = (4/k) Σ Re(a_n)  (w jednostkach 1/k)
  let sSc = 0, sExt = 0;
  for (let n = 1; n <= N; n++) {
    const s2 = a[n].re ** 2 + a[n].im ** 2;
    sSc += s2; sExt += a[n].re;
  }
  sSc *= 2; sExt *= 2; // sumowanie po ±n (symetria)
  sSc += a[0].re ** 2 + a[0].im ** 2;
  sExt += a[0].re;
  return { a, N, sSc, sExt };
}

function complexDiv(nr, dr, di) {
  const den = dr * dr + di * di;
  return { re: (nr * dr) / den, im: (-nr * di) / den };
}

/** σ (szerokość rozproszenia) w jednostkach długości fali. k = 2π/λ. */
export function mieSigmaOverLambda(x, m, pol = 'TMz', lambda) {
  const { sSc } = mieCylinder(x, m, pol);
  const k = (2 * Math.PI) / lambda;
  return (4 / k) * sSc / lambda; // /lambda -> bezwymiarowe σ/λ
}
