// Pomiar |r| z fali stojącej: obwiednia czasowa w każdym punkcie, potem min/max po x.
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { buildGridMaterialMap } from '../js/physics/grid.js';

const N = 40, nx = 420, ny = 8;
const cell = (c) => c / N;

function measure(layers) {
  const objs = layers.map((l, i) => ({ id: 'o' + i, type: 'rect', x: cell(l.x0 + l.w / 2), y: cell(ny / 2), w: cell(l.w), h: cell(ny), rot: 0, z: 0, d: 1, name: 'l' + i, material: l.material }));
  const scene = { domain: { W: cell(nx), H: cell(ny) }, lambda: 1, background: { id: 'vacuum' }, objects: objs };
  const g = buildGridMaterialMap(scene, nx, ny, { useDispersion: true, samples: 3 });
  const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 10, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
  s.setMaterials(g);
  if (g.dispGroups.length) s.buildDispersion(g.dispGroups);
  s.addSource(new PlaneWaveTFSF({ box: { i0: 40, i1: 340, j0: 0, j1: ny - 1 }, angle: 0, wave: { type: 'cw', f: 1 / N, amp: 1 }, pol: 'TMz' }));
  const per = Math.round(N / s.dt);
  s.step(1200);   // dojście do stanu ustalonego
  const amp = new Float64Array(nx);
  const j = 4;
  for (let k = 0; k < per; k++) {
    s.step(1);
    for (let i = 40; i <= 330; i++) { const v = Math.abs(s.ez[i + j * nx]); if (v > amp[i]) amp[i] = v; }
  }
  let mn = 1e9, mx = 0, nan = 0;
  const iHi = Math.min(290, Math.round(layers[0].x0) - 12);
  for (let i = 60; i <= iHi; i++) { const v = amp[i]; if (!isFinite(v)) { nan++; continue; } mn = Math.min(mn, v); mx = Math.max(mx, v); }
  const r = nan ? NaN : (mx - mn) / (mx + mn);
  return { r, mn, mx, nan };
}
const e = (eps) => ({ id: 'custom', exprs: { eps: String(eps) } });
const nB = 1.5168, nC = Math.sqrt(nB), dAr = Math.round(N / (4 * nC));

const fmt = (o, th) => `|r| = ${isFinite(o.r) ? o.r.toFixed(4) : 'NaN'}  (teoria ${th})  min=${o.mn.toFixed(3)} max=${o.mx.toFixed(3)}${o.nan ? ' NaN=' + o.nan : ''}`;
console.log('BK7:', fmt(measure([{ x0: 200, w: 220, material: { id: 'bk7' } }]), '0.3333'));
console.log('BK7 + AR:', fmt(measure([{ x0: 200 - dAr, w: dAr, material: e(nC * nC) }, { x0: 200, w: 220, material: { id: 'bk7' } }]), '0.0000'));
console.log('PEC:', fmt(measure([{ x0: 300, w: 120, material: { id: 'pec' } }]), '1.0000'));
for (const d of [0.1, 0.25, 0.5]) {
  const dc = Math.round(d * N);
  console.log(`PEC+absorber d=${d}λ:`, fmt(measure([{ x0: 300 - dc, w: dc, material: { id: 'absorber', dispersion: true } }, { x0: 300, w: 120, material: { id: 'pec' } }]), '?'));
}
for (const d of [3, 4, 6]) {
  const dc = Math.round(d * N);
  console.log(`PEC+absorber_soft d=${d}λ:`, fmt(measure([{ x0: 300 - dc, w: dc, material: { id: 'absorber_soft', dispersion: true } }, { x0: 300, w: 120, material: { id: 'pec' } }]), '?'));
}
