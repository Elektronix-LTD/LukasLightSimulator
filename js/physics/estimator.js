/**
 * estimator.js — rozmiar pamięci, czas, stabilność, dobór siatki, ostrzeżenia.
 * "Program ma policzyć, że domena 3D z obiektem milimetrowym przy siatce nanometrowej
 *  jest niewykonalna, i zaproponować skalowanie" — to jest tutaj.
 */

import { CODATA } from '../core/constants.js';

/** Pamięć solvera 2D [bajty]. */
export function memory2D(nx, ny, opts = {}) {
  const { precision = 'f32', dfts = 1, dispFrac = 0.05, pol = 'TMz' } = opts;
  const b = precision === 'f64' ? 8 : 4;
  const n = nx * ny;
  let arrays = 6;                       // Ez,Hx,Hy (+Hz,Ex,Ey dla TEz)
  arrays += 8;                          // odwrotności tensorów ε,μ
  arrays += 8;                          // CPML psi
  arrays += 6;                          // księgi DFT (Float64 -> 2x)
  const floats = arrays * n * (arrays >= 6 ? b : 4);
  const dftBytes = dfts * 2 * n * 8;    // Float64 re/im na składową
  const dispBytes = n * dispFrac * (2 + 3) * b * 3; // J, P, wsp. na biegun
  return {
    fields: floats, dft: dftBytes, dispersion: dispBytes,
    total: floats + dftBytes + dispBytes,
    breakdown: { arrays, n, bytesPerFloat: b },
  };
}

/** Pamięć solvera 3D (siatka Yee: 3×E, 3×H + 6 tensorów + PML). */
export function memory3D(nx, ny, nz, opts = {}) {
  const { precision = 'f32', dfts = 1 } = opts;
  const b = precision === 'f64' ? 8 : 4;
  const n = nx * ny * nz;
  const fields = 6 * n * b;
  const tensors = 18 * n * b;
  const pml = 12 * n * b;
  const dft = dfts * 2 * n * 8;
  return { fields, tensors, pml, dft, total: fields + tensors + pml + dft, cells: n };
}

/** Przepustowość solvera — kalibracja z realnych pomiarów (patrz docs/VALIDATION.md). */
export const THROUGHPUT = {
  cpuJsCellsPerSec: 21e6,     // ZMIERZONE (tests/bench.js): 7.7 ms/krok dla 166k komórek
  webgpuCellsPerSec: 1.1e9,   // rząd wielkości dla iGPU/średniej karty
};

/** Szacowany czas symulacji [s] dla zadanej liczby kroków. */
export function estimateTime(nx, ny, steps, engine = 'cpu') {
  const cells = nx * ny;
  const rate = engine === 'webgpu' ? THROUGHPUT.webgpuCellsPerSec : THROUGHPUT.cpuJsCellsPerSec;
  return (cells * steps) / rate;
}

/**
 * Dobór siatki: dx = λ_min / (N · n_max), gdzie N = komórki na długość fali W MATERIALE.
 * Zwraca też ostrzeżenia o rozmiarze domeny w komórkach i czasie.
 */
export function recommendGrid({ domainW, domainH, lambda, nMax = 1, cellsPerLambda = 20 }) {
  const dx = lambda / (cellsPerLambda * Math.max(1, nMax));
  const nx = Math.ceil(domainW / dx);
  const ny = Math.ceil(domainH / dx);
  const warnings = [];
  if (nx * ny > 4e6) warnings.push(`Siatka ${nx}×${ny} = ${(nx * ny / 1e6).toFixed(1)} M komórek — powyżej komfortu przeglądarki. Rozważ mniejszą domenę lub mniejsze N.`);
  if (cellsPerLambda < 10) warnings.push(`N = ${cellsPerLambda} komórek/λ to za mało (błąd dyspersji numerycznej ~${(12 * (2 * Math.PI / cellsPerLambda) ** 2 / 24 * 100).toFixed(1)}%). Zalecane ≥ 15-20.`);
  return { dx, nx, ny, cellsPerLambda, nMax, warnings };
}

/**
 * Sprawdzenie stabilności: warunek Couranta + ograniczenia od biegunów ADE.
 * Dla Drude/Lorentz: dt < 2/ω0 (najwyższy biegun), dt·ωp < 2.
 */
export function stabilityCheck({ dt, dx, dy, poles = [], epsMin = 1, muMin = 1 }) {
  const w = [];
  const cMax = 1 / Math.sqrt(Math.min(Math.abs(epsMin * muMin), 1e9));
  const dtMax = 1 / (cMax * Math.sqrt(1 / (dx * dx) + 1 / (dy * dy)));
  if (dt > dtMax * 0.999) w.push({ level: 'error', msg: `Niestabilność: dt = ${dt.toFixed(4)} > Courant ${dtMax.toFixed(4)}.` });
  for (const p of poles) {
    if (p.w0 && dt * p.w0 > 1.9) w.push({ level: 'error', msg: `Biegun Lorentza ω0 = ${(p.w0 * dx / CODATA.c0).toExponential(2)} rad/s: dt·ω0 = ${(dt * p.w0).toFixed(2)} > 2 → niestabilne. Zmniejsz dx lub użyj modelu statycznego.` });
    if (p.wp && dt * p.wp > 1.9) w.push({ level: 'error', msg: `Plazma ωp: dt·ωp = ${(dt * p.wp).toFixed(2)} > 2 → niestabilne.` });
  }
  if (epsMin < 1 && epsMin > 0) w.push({ level: 'info', msg: `ε_min = ${epsMin.toFixed(2)} < 1: prędkość fazowa > c (materiał plazmowy/efektywny) — fizycznie OK, ale wymaga dyspersji.` });
  return w;
}

/** Pełna analiza scenariusza przed startem — zwraca listę ostrzeżeń i szacunki. */
export function preflight({ nx, ny, lambdaCells, dt, steps, precision = 'f32', dfts = 1, engine = 'cpu', pml = 12 }) {
  const mem = memory2D(nx, ny, { precision, dfts });
  const time = estimateTime(nx, ny, steps, engine);
  const w = [];
  const cellsPerLambda = lambdaCells;
  if (cellsPerLambda < 10) w.push({ level: 'error', msg: `Tylko ${cellsPerLambda.toFixed(1)} komórek na λ. Błąd dyspersji Yee ~${(100 * (2 * Math.PI / cellsPerLambda) ** 2 / 12).toFixed(0)}%. Zwiększ rozdzielczość.` });
  else if (cellsPerLambda < 15) w.push({ level: 'warn', msg: `${cellsPerLambda.toFixed(1)} komórek/λ — akceptowalne, ale błąd fazy ~${(100 * (2 * Math.PI / cellsPerLambda) ** 2 / 12).toFixed(1)}%.` });
  if (nx < 4 * pml || ny < 4 * pml) w.push({ level: 'error', msg: 'Domena zbyt mała dla PML — PML zjada całe pole obliczeniowe.' });
  if (mem.total > 1.2e9) w.push({ level: 'error', msg: `Pamięć ${(mem.total / 1e9).toFixed(2)} GB — przekroczy limit przeglądarki.` });
  else if (mem.total > 4e8) w.push({ level: 'warn', msg: `Pamięć ${(mem.total / 1e6).toFixed(0)} MB — może być wolno.` });
  if (time > 120) w.push({ level: 'warn', msg: `Szacowany czas ${time.toFixed(1)} s (${engine}). Rozważ mniejszą siatkę lub GPU.` });
  if (engine === 'webgpu' && precision === 'f32') w.push({ level: 'info', msg: 'GPU: float32. Dla weryfikacji użyj trybu CPU float64 (mniejsze sceny).' });
  return { mem, time, warnings: w, stepsTotal: steps };
}

/** Skalowanie: co zrobić, gdy domena jest niewykonalna. */
export function suggestScaling({ domainW, lambda, nx, ny }) {
  const cells = nx * ny;
  if (cells < 2e6) return null;
  const target = 1.5e6;
  const k = Math.sqrt(cells / target);
  return {
    factor: k,
    msg: `Zmniejsz N (komórki/λ) ${k.toFixed(1)}× lub domenę ${k.toFixed(1)}×. Fizyka liniowa: pomniejsz wszystko ${k.toFixed(1)}× (skala podobieństwa) — zachowaj λ/dx.`,
    alt: 'Alternatywy: symetrie (PEC/PMC), 2D zamiast 3D, ośrodek efektywny (homogenizacja), okresowość + komórka elementarna.',
  };
}
