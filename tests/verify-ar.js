// AR λ/4 na płytce: metoda impulsu + okno na pierwsze echo (jak test Fresnela).
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { buildGridMaterialMap } from '../js/physics/grid.js';

const N = 40, nx = 400, ny = 8;
const cell = (c) => c / N;

function run(arEps, arCells) {
  const objs = [];
  if (arEps) objs.push({ id: 'ar', type: 'rect', x: cell(140 - arCells / 2), y: cell(4), w: cell(arCells), h: cell(ny), rot: 0, z: 0, d: 1, name: 'AR', material: { id: 'custom', exprs: { eps: String(arEps) } } });
  objs.push({ id: 'g', type: 'rect', x: cell(220), y: cell(4), w: cell(160), h: cell(ny), rot: 0, z: 0, d: 1, name: 'szkło', material: { id: 'bk7' } });
  const scene = { domain: { W: cell(nx), H: cell(ny) }, lambda: 1, background: { id: 'vacuum' }, objects: objs };
  const g = buildGridMaterialMap(scene, nx, ny, { useDispersion: false, samples: 4 });
  const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 12, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 }, periodicY: true });
  s.setMaterials(g);
  s.addSource(new PlaneWaveTFSF({ box: { i0: 40, i1: 340, j0: 0, j1: ny - 1 }, angle: 0, wave: { type: 'pulse', f: 1 / N, amp: 1, bw: 0.45 }, pol: 'TMz' }));
  const p1 = { ix: 70, iy: 4, comp: 'Ez' };
  s.addProbe(p1);
  s.step(1000);
  const h = p1.history;
  const peak = (a, b) => { let m = 0; for (let k = a; k < Math.min(b, h.length); k++) m = Math.max(m, Math.abs(h[k])); return m; };
  const inc = peak(0, 400), refl = peak(430, 700);
  return { inc, refl, r: refl / inc };
}
const nB = 1.5168, nC = Math.sqrt(nB), dAr = N / (4 * nC);
const a = run(0, 0);
const b = run(nC * nC, dAr);
console.log(`BK7 bez powłoki: r = ${a.r.toFixed(4)}   (oczekiwane 0.2046 dla jednej granicy)`);
console.log(`BK7 + AR λ/4:   r = ${b.r.toFixed(4)}   (oczekiwane ≈0)`);
console.log(`tłumienie przez AR: ${(20 * Math.log10(Math.max(b.r, 1e-6) / Math.max(a.r, 1e-6))).toFixed(1)} dB`);
