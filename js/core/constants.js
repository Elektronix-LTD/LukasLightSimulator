/**
 * constants.js — CODATA 2022 (SI) + jednostki + konwersje.
 *
 * UWAGA na jednostki wewnętrzne solvera:
 *   Solver pracuje w jednostkach bezwymiarowych: c0 = 1, eps0 = 1, mu0 = 1 (eta0 = 1),
 *   1 jednostka długości = 1 komórka siatki (dx = dy = 1), 1 jednostka czasu = dx / c0.
 *   Powód: float32 na GPU ma 24 bity mantysy; dt ~ 1e-17 s w SI dałoby katastrofę
 *   (odejmowanie bliskich liczb, brak rozdzielczości). Zob. docs/ARCHITECTURE.md §7.
 *
 *   Tylko ten moduł tłumaczy jednostki fizyczne <-> wewnętrzne.
 */

export const CODATA = {
  c0: 299792458,            // m/s  (dokładna, definicyjna)
  h: 6.62607015e-34,        // J*s  (dokładna, definicyjna od 2019)
  hbar: 1.054571817e-34,    // J*s
  e: 1.602176634e-19,       // C    (dokładna)
  eps0: 8.8541878128e-12,   // F/m
  mu0: 1.25663706212e-6,    // H/m
  eta0: 376.730313668,      // Ohm
  kB: 1.380649e-23,         // J/K  (dokładna)
  me: 9.1093837015e-31,     // kg
  NA: 6.02214076e23,        // 1/mol (dokładna)
  sigmaSB: 5.670374419e-8,  // W/(m^2 K^4)
  eV: 1.602176634e-19,      // J
};

export const LENGTH_UNITS = {
  m: 1, mm: 1e-3, um: 1e-6, µm: 1e-6, nm: 1e-9, pm: 1e-12,
  cm: 1e-2, km: 1e3, in: 0.0254,
};

/** Parsuje "12.5 nm" / "3mm" / "1e-6 m" -> metry. Zwraca NaN gdy niepoprawne. */
export function parseLength(str) {
  if (typeof str === 'number') return str;
  if (!str) return NaN;
  const m = String(str).trim().match(/^([+-]?[0-9.,]*[0-9])\s*([a-zA-ZµÅ]*)$/);
  if (!m) return NaN;
  const v = parseFloat(m[1].replace(',', '.'));
  if (!isFinite(v)) return NaN;
  const u = m[2] || 'm';
  if (u === 'Å' || u === 'A') return v * 1e-10;
  const f = LENGTH_UNITS[u];
  return f === undefined ? NaN : v * f;
}

export function formatLength(meters, digits = 4) {
  const a = Math.abs(meters);
  if (!isFinite(a)) return '—';
  if (a === 0) return '0 m';
  const table = [[1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm']];
  for (const [f, u] of table) {
    if (a >= f * 0.999) {
      const v = meters / f;
      return `${trimNum(v, digits)} ${u}`;
    }
  }
  return `${trimNum(meters / 1e-12, digits)} pm`;
}

export function trimNum(v, digits = 4) {
  if (!isFinite(v)) return '—';
  const a = Math.abs(v);
  let s;
  if (a !== 0 && (a < 1e-3 || a >= 1e6)) s = v.toExponential(Math.max(1, digits - 1));
  else s = v.toPrecision(digits);
  return String(parseFloat(s));
}

/** Częstotliwość [Hz] dla długości fali w próżni [m]. */
export const freqFromLambda = (lam) => CODATA.c0 / lam;
export const lambdaFromFreq = (f) => CODATA.c0 / f;
/** Energia fotonu [eV]. */
export const photonEnergyEv = (lam) => (CODATA.h * CODATA.c0 / lam) / CODATA.eV;
/** Liczba falowa [rad/m] w ośrodku o n. */
export const wavenumber = (lam, n = 1) => (2 * Math.PI * n) / lam;

/** Klasyfikacja pasma — do etykiet w UI (nie jest to fizyka, tylko opis). */
export function bandName(lam) {
  const f = freqFromLambda(lam);
  if (lam >= 1e5) return 'fale długie (VLF/LF)';
  if (lam >= 1e3) return 'fale radiowe (MF/HF)';
  if (lam >= 1e-1) return 'mikrofale / UHF';
  if (lam >= 1e-3) return 'fale milimetrowe (EHF)';
  if (lam >= 2.5e-5) return 'podczerwień daleka (FIR)';
  if (lam >= 7.5e-7) return 'podczerwień';
  if (lam >= 3.8e-7) return 'światło widzialne';
  if (lam >= 3.15e-7) return 'UV-A';
  if (lam >= 2.8e-7) return 'UV-B';
  if (lam >= 2.0e-7) return 'UV-C';
  if (lam >= 1e-8) return 'miękki rentgen (EUV/XUV)';
  return 'rentgen / gamma';
}
export const isVisible = (lam) => lam >= 380e-9 && lam <= 750e-9;

/** Stała stabilności Couranta w 2D: dt <= 1/(c*sqrt(1/dx^2+1/dy^2)). */
export function courantLimit2D(dx, dy, cMax = 1) {
  return 1 / (cMax * Math.sqrt(1 / (dx * dx) + 1 / (dy * dy)));
}
