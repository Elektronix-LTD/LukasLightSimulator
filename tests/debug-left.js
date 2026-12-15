import { buildPreset } from '../js/ui/scene.js';
import { buildGridMaterialMap } from '../js/physics/grid.js';
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';

const lam = 550e-9;
const scene = buildPreset('young', lam);
const N = 20;
const dx = lam / N;
const nx = Math.round(scene.domain.W / dx), ny = Math.round(scene.domain.H / dx);
scene.domain.W = nx * dx; scene.domain.H = ny * dx;
const g = buildGridMaterialMap(scene, nx, ny, { useDispersion: false, samples: 3 });
const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 12, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
s.setMaterials(g);
const m = 2 * lam;
s.addSource(new PlaneWaveTFSF({
  box: { i0: Math.round(m / dx), i1: nx - Math.round(m / dx), j0: Math.round(m / dx), j1: ny - Math.round(m / dx) },
  angle: 0, wave: { type: 'cw', f: dx / lam, amp: 1 }, pol: 'TMz',
}));
s.step(Math.round(14 * N / s.dt));

const jc = Math.round(ny * 0.5);
const screenI = Math.round(9 * N);
console.log('profil |Ez| wzdłuż x (y = środek, przez szczeliny) po lewej stronie ekranu:');
let line = '';
for (let i = screenI - 40; i <= screenI + 6; i++) {
  const v = s.ez[i + jc * nx];
  line += `${(i / N).toFixed(2)}:${v.toFixed(3)} `;
}
console.log(line);
// obwiednia: min/max na odcinku 8λ po lewej
let mn = 1e9, mx = -1e9;
for (let i = screenI - 8 * N; i < screenI - N; i++) for (let j = jc - 2; j <= jc + 2; j++) {
  const v = Math.abs(s.ez[i + j * nx]); mn = Math.min(mn, v); mx = Math.max(mx, v);
}
console.log(`obwiednia |Ez| po lewej (8λ od ekranu): min ${mn.toFixed(3)}  max ${mx.toFixed(3)}  → VSWR ≈ ${(mx / Math.max(mn, 1e-6)).toFixed(1)}`);
