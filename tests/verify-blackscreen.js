// Weryfikacja grubego ekranu pochłaniającego: odbicie, transmisja, i czy szczeliny przepuszczają.
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { buildGridMaterialMap } from '../js/physics/grid.js';

const N = 40, nx = 460, ny = 10, cell = (c) => c / N;
const per0 = 0.99 / Math.SQRT2;

function run(thLam, mat, gapLam) {
  const dc = Math.round(thLam * N);
  const objs = [];
  if (gapLam == null) {
    objs.push({ id: 's', type: 'rect', x: cell(300 + dc / 2), y: cell(5), w: cell(dc), h: cell(ny), rot: 0, z: 0, d: 1, name: 'ekran', material: mat });
  } else {
    // ekran z jedną szczeliną szerokości gapLam
    const g = Math.round(gapLam * N);
    objs.push({ id: 'a', type: 'rect', x: cell(300 + dc / 2), y: cell(5 - (ny / 2 - g / 2) / 2 - 0), w: cell(dc), h: cell(ny - g), rot: 0, z: 0, d: 1, name: 'gora', material: mat });
  }
  const scene = { domain: { W: cell(nx), H: cell(ny) }, lambda: 1, background: { id: 'vacuum' }, objects: objs };
  const g2 = buildGridMaterialMap(scene, nx, ny, { useDispersion: true, samples: 3 });
  const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 10, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
  s.setMaterials(g2);
  if (g2.dispGroups.length) s.buildDispersion(g2.dispGroups);
  s.addSource(new PlaneWaveTFSF({ box: { i0: 40, i1: 380, j0: 0, j1: ny - 1 }, angle: 0, wave: { type: 'cw', f: 1 / N, amp: 1 }, pol: 'TMz' }));
  const per = Math.round(N / s.dt);
  s.step(1400);
  const amp = new Float64Array(nx), j = 5;
  for (let k = 0; k < per; k++) { s.step(1); for (let i = 30; i < nx; i++) { const v = Math.abs(s.ez[i + j * nx]); if (v > amp[i]) amp[i] = v; } }
  let mn = 1e9, mx = 0;
  for (let i = 60; i <= 280; i++) { mn = Math.min(mn, amp[i]); mx = Math.max(mx, amp[i]); }
  const r = (mx - mn) / (mx + mn);
  return { r, t: amp[370], dt: s.dt, nDisp: g2.dispGroups.length, cells: g2.dispGroups[0]?.cells.length };
}

const mat = { id: 'screen_black', dispersion: true };
for (const th of [0.6, 1.2, 1.8]) {
  const o = run(th, mat, null);
  console.log(`ekran ${th}λ: |r| = ${o.r.toFixed(3)} (${(20 * Math.log10(Math.max(o.r, 1e-6))).toFixed(1)} dB), |t| = ${o.t.toFixed(3)} (${(20 * Math.log10(Math.max(o.t, 1e-6))).toFixed(1)} dB), dt=${o.dt.toFixed(3)}, ADE komórek=${o.cells}`);
}
const pec = run(1.2, { id: 'pec' }, null);
console.log(`PEC 1.2λ:      |r| = ${pec.r.toFixed(3)} (${(20 * Math.log10(pec.r)).toFixed(1)} dB), |t| = ${pec.t.toFixed(3)}`);
