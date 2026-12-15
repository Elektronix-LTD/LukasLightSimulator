import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { buildGridMaterialMap } from '../js/physics/grid.js';
import { epsModel, polesOf } from '../js/materials/library.js';

console.log('ε(λ) modelu:', epsModel({ type: 'lossyDielectric', eps: 0.9, tanD: 1.4, plasmaFrac: 0.5 }, 1));
const pol = polesOf('screen_black', 1);
console.log('bieguny:', pol);

const N = 40, nx = 420, ny = 8, cell = (c) => c / N, dc = 24;
const scene = { domain: { W: cell(nx), H: cell(ny) }, lambda: 1, background: { id: 'vacuum' },
  objects: [{ id: 's', type: 'rect', x: cell(300 + dc / 2), y: cell(4), w: cell(dc), h: cell(ny), rot: 0, z: 0, d: 1, name: 'ekran', material: { id: 'screen_black', dispersion: true } }] };
const g = buildGridMaterialMap(scene, nx, ny, { useDispersion: true, samples: 3 });
console.log('grupy dyspersji:', g.dispGroups.map((d) => ({ n: d.cells.length, poles: d.poles })));
const p = 312 + 4 * nx;
console.log('1/ε_zz w środku ekranu:', g.ieZZ[p], '→ ε =', 1 / g.ieZZ[p]);

const s = new FDTD2D({ nx, ny, pol: 'TMz', dt: (0.99 / Math.SQRT2) * 0.95, pml: { npml: 10, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
s.setMaterials(g);
if (g.dispGroups.length) s.buildDispersion(g.dispGroups);
s.addSource(new PlaneWaveTFSF({ box: { i0: 40, i1: 340, j0: 0, j1: ny - 1 }, angle: 0, wave: { type: 'cw', f: 1 / N, amp: 1 }, pol: 'TMz' }));
const per = Math.round(N / s.dt);
s.step(1200);
const amp = new Float64Array(nx), j = 4;
for (let k = 0; k < per; k++) { s.step(1); for (let i = 30; i < nx; i++) { const v = Math.abs(s.ez[i + j * nx]); if (v > amp[i]) amp[i] = v; } }
let line = '';
for (const i of [100, 200, 280, 290, 299, 302, 310, 318, 323, 326, 335, 345, 360]) line += `${i}:${amp[i].toFixed(3)} `;
console.log('obwiednia |Ez|:', line);
console.log('NaN?', [...Array(nx).keys()].some((i) => !isFinite(s.ez[i + j * nx])));
