// Optimum „czarnego ekranu”: wolno stojąca warstwa stratna, minimalne |r| przy |t|<0.1
// Analitycznie (wzór Airy'ego dla płyty w ośrodku jednorodnym), potem weryfikacja FDTD.

const eps = (e1, td) => [e1, e1 * td];
const nOf = ([er, ei]) => { const m = Math.hypot(er, ei); return [Math.sqrt((m + er) / 2), Math.sqrt((m - er) / 2)]; };

function slabRT(n, dOverLam) {
  const [nr, ni] = n;
  const beta = 2 * Math.PI * n[0] * dOverLam;           // faza
  const att = -2 * Math.PI * ni * dOverLam;             // tłumienie
  const e2r = Math.exp(2 * att) * Math.cos(2 * beta), e2i = Math.exp(2 * att) * Math.sin(2 * beta);
  // r01 = (1-n)/(1+n)
  const dr = (1 + nr) ** 2 + ni * ni;
  const r01r = (1 - nr * nr - ni * ni) / dr, r01i = (-2 * ni) / dr;
  const r01sqr = r01r * r01r - r01i * r01i, r01sqi = 2 * r01r * r01i;
  // r = r01 (1 - e^{2iβ}) / (1 - r01² e^{2iβ})
  const numr = r01r * (1 - e2r) - r01i * (0 - e2i), numi = r01r * (0 - e2i) + r01i * (1 - e2r);
  const dr2 = 1 - (r01sqr * e2r - r01sqi * e2i), di2 = -(r01sqr * e2i + r01sqi * e2r);
  const d2 = dr2 * dr2 + di2 * di2;
  const rr = (numr * dr2 + numi * di2) / d2, ri = (numi * dr2 - numr * di2) / d2;
  // t = (1 - r01²) e^{iβd} / (1 - r01² e^{2iβ})
  const tnr = (1 - r01sqr) * Math.exp(att), tni = -(r01sqi) * Math.exp(att);
  const tr = (tnr * dr2 + tni * di2) / d2, ti = (tni * dr2 - tnr * di2) / d2;
  return { R: rr * rr + ri * ri, T: tr * tr + ti * ti };
}

console.log('d/λ   ε\'    tanδ   |r| dB   |t| dB');
const rows = [];
for (const d of [0.5, 0.7, 1.0, 1.5]) {
  let best = { R: 9 };
  for (let e1 = 0.8; e1 <= 8; e1 += 0.1) {
    for (let td = 0.2; td <= 4; td += 0.1) {
      const { R, T } = slabRT(nOf(eps(e1, td)), d);
      if (T < 0.01 && R < best.R) best = { R, T, e1, td };
    }
  }
  rows.push({ d, ...best });
  console.log(`${d.toFixed(2)}  ${best.e1.toFixed(1)}  ${best.td.toFixed(1)}   ${(10 * Math.log10(best.R)).toFixed(1)}   ${(10 * Math.log10(best.T)).toFixed(1)}`);
}
