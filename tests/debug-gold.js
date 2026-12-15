import { buildGridMaterialMap } from '../js/physics/grid.js';
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { epsModel, nk, polesOf, MAT_BY_ID } from '../js/materials/library.js';

const lam = 550e-9;
console.log('eps(au):', epsModel(MAT_BY_ID.au.model, lam), 'nk:', nk('au', lam));
console.log('poles(au):', JSON.stringify(polesOf('au', lam).poles.map((p) => ({ k: p.kind, wp: p.wp, g: p.gamma, w0: p.w0, K: p.K })), (k, v) => (typeof v === 'number' ? +v.toExponential(2) : v)));

const N = 20, nx = 400, ny = 160;
const dx = lam / N;
const scene = { domain: { W: nx * dx, H: ny * dx }, lambda: lam, background: { id: 'vacuum' },
  objects: [{ id: 'g', type: 'rect', x: 220 * dx, y: 80 * dx, w: 20 * dx, h: 160 * dx, rot: 0, z: 0, d: 1, name: 'au', material: { id: 'au', dispersion: true, exprs: {} } }] };
const g = buildGridMaterialMap(scene, nx, ny, { useDispersion: true, samples: 3 });
console.log('grid: dispGroups', g.dispGroups.length, 'cells', g.dispGroups[0]?.cells.length, 'eps w złocie', 1 / g.ieZZ[220 + 80 * nx]);
const dtOpt = Number(process.argv[2] || 0.7);
const s = new FDTD2D({ nx, ny, pol: 'TMz', dt: dtOpt, pml: { npml: 12, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
s.setMaterials(g);
s.buildDispersion(g.dispGroups);
s.addSource(new PlaneWaveTFSF({ box: { i0: 40, i1: 360, j0: 20, j1: 140 }, angle: 0, wave: { type: 'cw', f: dx / lam, amp: 1 }, pol: 'TMz' }));
for (let k = 0; k < 10; k++) {
  s.step(60);
  let mx = 0, nan = 0;
  for (let p = 0; p < nx * ny; p++) { const v = Math.abs(s.ez[p]); if (!isFinite(v)) nan++; else if (v > mx) mx = v; }
  console.log(`krok ${s.stepCount}: max|Ez|=${mx.toExponential(2)} NaN=${nan}`);
  if (nan > 100) break;
}
