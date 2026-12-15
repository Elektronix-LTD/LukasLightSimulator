/**
 * util.js — pomocnicze funkcje testowe: pomiar amplitudy/fazy z przebiegu czasowego
 * (Goertzel), budowa prostych map materiałowych, asercje z tolerancją.
 */

export function makeUniform(nx, ny, eps = 1, mu = 1) {
  const n = nx * ny;
  const ieXX = new Float32Array(n).fill(1 / eps), ieXY = new Float32Array(n);
  const ieYY = new Float32Array(n).fill(1 / eps), ieZZ = new Float32Array(n).fill(1 / eps);
  const imXX = new Float32Array(n).fill(1 / mu), imXY = new Float32Array(n);
  const imYY = new Float32Array(n).fill(1 / mu), imZZ = new Float32Array(n).fill(1 / mu);
  return { ieXX, ieXY, ieYY, ieZZ, imXX, imXY, imYY, imZZ };
}

/** Ustawia ε (skalarne, izotropowe) w prostokącie komórek. */
export function fillRect(mats, nx, ny, i0, i1, j0, j1, eps) {
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const p = i + j * nx;
    mats.ieXX[p] = 1 / eps; mats.ieYY[p] = 1 / eps; mats.ieZZ[p] = 1 / eps;
  }
}

/**
 * Amplituda i faza składowej o częstości f w sygnale (Goertzel).
 * sygnał: Float32Array/Array, dt krok.
 */
export function goertzel(sig, f, dt, start = 0) {
  let re = 0, im = 0, n = 0;
  const N = sig.length;
  for (let k = start; k < N; k++) {
    const t = k * dt;
    const ph = -2 * Math.PI * f * t;
    re += sig[k] * Math.cos(ph);
    im += sig[k] * Math.sin(ph);
    n++;
  }
  const amp = (2 * Math.hypot(re, im)) / Math.max(1, n);
  const phase = Math.atan2(im, re);
  return { amp, phase, re, im, n };
}

/** Ekstrakcja amplitudy z ostatnich `periods` okresów. */
export function steadyAmp(history, f, dt, dtUnit = dt) {
  const period = 1 / f;
  const nPer = Math.round(period / dtUnit);
  const start = Math.max(0, history.length - 4 * nPer);
  return goertzel(history, f, dtUnit, start);
}

export function assertClose(name, got, want, rtol = 1e-2, atol = 0) {
  const err = Math.abs(got - want);
  const tol = atol + rtol * Math.abs(want);
  const ok = err <= tol;
  return { name, ok, got, want, err, rel: want !== 0 ? err / Math.abs(want) : err, tol };
}

export function assertTrue(name, cond, detail = '') {
  return { name, ok: !!cond, detail };
}

export function summary(results) {
  const pass = results.filter((r) => r.ok).length;
  return { pass, fail: results.length - pass, total: results.length };
}

export function fmtNum(v, d = 4) {
  if (!isFinite(v)) return String(v);
  if (Math.abs(v) < 1e-3 && v !== 0) return v.toExponential(2);
  return Number(v.toPrecision(d)).toString();
}
