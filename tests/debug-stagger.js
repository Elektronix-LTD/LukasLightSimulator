// Wersja z profilami liczącymi się w pozycjach staggered (E w i, H w i+0.5)
function profileAt(nx, x, npml, m, R0, kappaMax, alphaMax, dt, sScale) {
  const P = Math.min(npml, Math.floor((nx - 2) / 2)), D = P;
  const sMax = (sScale * -(m + 1) * Math.log(R0)) / (2 * D);
  const aAM = alphaMax / D;
  let d = 0;
  if (x < P) d = (P - x) / D; else if (x >= nx - P) d = (x - (nx - P)) / D;
  d = Math.min(1, Math.max(0, d));
  const g = d ** m, s = sMax * g, kp = 1 + (kappaMax - 1) * g, al = aAM * (1 - d);
  const be = Math.exp(-(s / kp + al) * dt);
  const aa = (s * kp + kp * kp * al) > 1e-30 ? (s / (s * kp + kp * kp * al)) * (be - 1) : 0;
  return { a: aa, b: be, k: kp };
}
function mkProfiles(nx, o) {
  const E = [], H = [];
  for (let i = 0; i < nx; i++) { E.push(profileAt(nx, i, o.npml, o.m, o.R0, o.kappaMax, o.alphaMax, o.dt, o.sScale)); H.push(profileAt(nx, i + 0.5, o.npml, o.m, o.R0, o.kappaMax, o.alphaMax, o.dt, o.sScale)); }
  return { E, H };
}
function run({ npml = 16, m = 3, R0 = 1e-7, kappaMax = 5, alphaMax = 0.05, sScale = 1, lamC = 30, nx = 400 }) {
  const dt = 0.7, f = 1 / lamC;
  const P = mkProfiles(nx, { npml, m, R0, kappaMax, alphaMax, dt, sScale });
  const ez = new Float64Array(nx), hy = new Float64Array(nx);
  const pE = new Float64Array(nx), pH = new Float64Array(nx);
  const probe = [];
  const t0 = 6 / (Math.PI * 0.5 * f), tw = 1 / (Math.PI * 0.5 * f);
  const src = (t) => { const s = (t - t0) / tw; return Math.abs(s) > 6 ? 0 : Math.exp(-s * s) * Math.cos(2 * Math.PI * f * (t - t0)); };
  for (let n = 0; n < 1500; n++) {
    const t = (n + 1) * dt;
    ez[50] += dt * src(t); hy[49] -= dt * src(t - 0.5 * dt);
    for (let i = 0; i < nx - 1; i++) {
      const raw = ez[i + 1] - ez[i];
      const p = P.H[i];
      pH[i] = p.b * pH[i] + p.a * raw;
      hy[i] += dt * (raw / p.k + pH[i]);
    }
    hy[nx - 1] = 0;
    for (let i = 0; i < nx; i++) {
      const im = i > 0 ? i - 1 : 0;
      const raw = hy[i] - hy[im];
      const p = P.E[i];
      pE[i] = p.b * pE[i] + p.a * raw;
      ez[i] += dt * (raw / p.k + pE[i]);
    }
    ez[0] = 0;
    probe.push(ez[200]);
  }
  let mx = 0, im = 0;
  for (let k = 0; k < probe.length; k++) if (Math.abs(probe[k]) > mx) { mx = Math.abs(probe[k]); im = k; }
  let r = 0;
  for (let k = im + 200; k < probe.length; k++) r = Math.max(r, Math.abs(probe[k]));
  return r / mx;
}
const out = [];
for (const npml of [8, 12, 16, 24]) for (const sScale of [0.5, 1, 2, 4]) for (const kappaMax of [1, 5]) {
  out.push({ npml, sScale, kappaMax, R: run({ npml, sScale, kappaMax }) });
}
out.sort((a, b) => a.R - b.R);
for (const o of out.slice(0, 12)) console.log(`npml=${o.npml} sScale=${o.sScale} k=${o.kappaMax} R=${o.R.toExponential(2)} ${(20 * Math.log10(o.R)).toFixed(1)} dB`);
