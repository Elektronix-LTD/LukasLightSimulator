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


// ---------------------------------------------------------------------------
// Widoczność prążków odporna na obwiednię.
//
// Problem: (Imax-Imin)/(Imax+Imin) na całym profilu mierzy raczej obwiednię
// dyfrakcyjną niż prążki. Dlatego: odtrendowanie (średnia krocząca ~3λ),
// potem FFT i amplituda najsilniejszej składowej w zakresie okresów 1..8 λ.
// Obwiednia siedzi w niskich częstotliwościach, prążki — w środku pasma.
//
// V = 2|F_peak| / (N · mean(I))  →  dla czystej sinusoidy o amplitudzie A daje A/mean.

export function fringeVisibility(profile, lambdaCells) {
  const n = profile.length;
  if (n < 24) return { vis: 0, period: 0 };
  let mean = 0;
  for (let i = 0; i < n; i++) mean += profile[i];
  mean /= n;
  if (!(mean > 1e-30)) return { vis: 0, period: 0 };

  const w = Math.max(3, Math.round(1.5 * lambdaCells));
  const det = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let a = 0, c = 0;
    for (let q = -w; q <= w; q++) { const j = i + q; if (j >= 0 && j < n) { a += profile[j]; c++; } }
    det[i] = profile[i] - a / c;
  }
  let N = 1;
  while (N < n) N *= 2;
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < n; i++) re[i] = det[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)));
  fftRef(re, im);

  // okresy 1..8 λ; próbki profilu są rozłożone na długości ekranu
  // (zakładamy, że wywołujący podał lambdaCells i że zakres próbek pokrywa profil)
  const kMin = Math.max(1, Math.floor(N / (8 * lambdaCells)));
  const kMax = Math.min(N / 2 - 1, Math.ceil(N / (1 * lambdaCells)));
  let best = 0, bestK = 0;
  for (let k = kMin; k <= kMax; k++) {
    const a = Math.hypot(re[k], im[k]);
    if (a > best) { best = a; bestK = k; }
  }
  const vis = (2 * best) / (N * mean);
  const period = bestK > 0 ? N / bestK : 0;
  return { vis: Math.min(1, vis), period, mean, visEnvelope: undefined };
}

function fftRef(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { const tr = re[i]; re[i] = re[j]; re[j] = tr; const ti = im[i]; im[i] = im[j]; im[j] = ti; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr; im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
      }
    }
  }
}
