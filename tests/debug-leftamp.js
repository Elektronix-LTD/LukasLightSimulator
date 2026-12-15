// Diagnostyka: amplituda pola PRZED przeszkodą w funkcji czasu i położenia.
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
const box = { i0: Math.round(m / dx), i1: nx - Math.round(m / dx), j0: Math.round(m / dx), j1: ny - Math.round(m / dx) };
s.addSource(new PlaneWaveTFSF({ box, angle: 0, wave: { type: 'cw', f: dx / lam, amp: 1 }, pol: 'TMz' }));

const jc = Math.round(ny * 0.5);
const rowAt = (iCells) => {
  const i = Math.round(iCells * N);
  let mx = 0, mn = 0;
  for (let j = 0; j < ny; j++) { const v = s.ez[i + j * nx]; if (v > mx) mx = v; if (v < mn) mn = v; }
  return { mx, mn };
};
const label = (t) => {
  const cells = box.i0 / 1;
  return `${t}`;
};

console.log('krok | max/min |Ez| na wybranych x (w λ od lewej krawędzi domeny)');
for (const steps of [100, 200, 300, 450, 700, 1000, 1500]) {
  const need = steps - s.stepCount;
  s.step(need);
  const parts = [1.0, 1.5, 2.0, 2.5, 3.0, 5.0, 7.0, 8.5].map((x) => {
    const r = rowAt(x);
    return `${x.toFixed(1)}:${r.mx.toFixed(2)}/${r.mn.toFixed(2)}`;
  });
  console.log(String(steps).padStart(4), parts.join('  '));
}
// ile komórek ma |Ez| > 0.3 w lewej połowie?
s.step(500);
let lit = 0, tot = 0;
for (let j = 0; j < ny; j++) for (let i = 0; i < 8.8 * N; i++) { tot++; if (Math.abs(s.ez[i + j * nx]) > 0.3) lit++; }
console.log(`po 2000 krokach: komórki z |Ez|>0.3 lewo od ekranu: ${(100 * lit / tot).toFixed(1)}%`);
