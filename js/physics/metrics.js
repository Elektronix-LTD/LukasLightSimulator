/**
 * metrics.js — metryki "niewidzialności" i porównanie A/B.
 *
 * Wszystkie metryki liczone na polach DFT (fazory) albo na |E|² w stanie ustalonym.
 * Kluczowa zasada: metryka A/B używa TEJ SAMEJ sceny, tego samego źródła i siatki;
 * różni się tylko materiał (płaszcz). Dzięki temu systematyczne obciążenie solvera
 * (dyspersja numeryczna, schodkowanie) częściowo się kasuje.
 */

/** dB redukcji rozproszenia: ujemne = płaszcz pomaga. */
export function reductionDb(withCloak, bare) {
  if (!(bare > 0) || !(withCloak > 0)) return NaN;
  return 10 * Math.log10(withCloak / bare);
}

/** Mapa różnicy |E|² (A/B) w dB: 10log10(|E_klatka|²/|E_bez|²) per komórka. */
export function differenceMapDb(fieldA, fieldB, nx, out) {
  const n = fieldA.length;
  out = out || new Float32Array(n);
  for (let p = 0; p < n; p++) {
    const a = fieldA[p], b = fieldB[p];
    out[p] = 10 * Math.log10(Math.max(a, 1e-30) / Math.max(b, 1e-30));
  }
  return out;
}

/** Cień: średnie |E|² w prostokącie za obiektem, względem przypadku bez obiektu. */
export function shadowMetric(field, nx, i0, i1, j0, j1) {
  let s = 0, c = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { s += field[i + j * nx]; c++; }
  return c ? s / c : NaN;
}

/**
 * Przesunięcie fazy frontu falowego wzdłuż linii (rad): różnica fazy DFT
 * w punkcie za obiektem vs punkt odniesienia (obok, poza cieniem).
 */
export function phaseShift(dft, nx, i0, i1, j0, j1) {
  // średni fazor w obszarze
  let re = 0, im = 0, c = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const p = i + j * nx; re += dft.re[p]; im += dft.im[p]; c++; }
  return { phase: Math.atan2(im, re), amp: Math.hypot(re, im) / Math.max(1, c) };
}

/**
 * "Niewidzialność" — znormalizowany wskaźnik 0..1 (1 = idealna).
 * invis = 1 − σ_with/σ_bare, obcinane do [0,1]; plus kara za straty.
 */
export function invisibilityScore(sigmaWith, sigmaBare, absorbedFraction = 0) {
  if (!(sigmaBare > 0)) return NaN;
  const r = Math.min(1, Math.max(0, sigmaWith / sigmaBare));
  return (1 - r) * (1 - Math.min(1, Math.max(0, absorbedFraction)));
}

/** Krótki raport tekstowy (do panelu metryk / eksportu). */
export function metricsReport(m) {
  const L = [];
  if (isFinite(m.sigmaBare) && isFinite(m.sigmaCloak)) {
    L.push(`σ_bez = ${m.sigmaBare.toFixed(2)} λ, σ_płaszcz = ${m.sigmaCloak.toFixed(2)} λ`);
    L.push(`Redukcja: ${m.db.toFixed(1)} dB (${(100 * (1 - m.ratio)).toFixed(1)}% mocy)`);
    L.push(`Wskaźnik niewidzialności: ${(m.invis * 100).toFixed(1)}%`);
  }
  if (isFinite(m.shadow)) L.push(`Cień (|E|² za obiektem / bez): ${m.shadow.toFixed(3)}`);
  if (isFinite(m.phase)) L.push(`Przesunięcie fazy: ${(m.phase * 180 / Math.PI).toFixed(1)}°`);
  return L.join('\n');
}
