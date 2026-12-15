import { buildPreset } from '../js/ui/scene.js';
import { buildGridMaterialMap } from '../js/physics/grid.js';
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';

const lam = 550e-9, N = 20;
const scene = buildPreset('young', lam);
const dx = lam / N;
const nx = Math.round(scene.domain.W / dx), ny = Math.round(scene.domain.H / dx);
scene.domain.W = nx * dx; scene.domain.H = ny * dx;
const g = buildGridMaterialMap(scene, nx, ny, { useDispersion: false, samples: 3 });
const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 12, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
s.setMaterials(g);
const m = 2 * lam;
const src = new PlaneWaveTFSF({ box: { i0: Math.round(m / dx), i1: nx - Math.round(m / dx), j0: Math.round(m / dx), j1: ny - Math.round(m / dx) }, angle: 0, wave: { type: 'cw', f: dx / lam, amp: 1 }, pol: 'TMz' });
s.addSource(src);
s.step(1400);

const jc = Math.round(ny * 0.5);
let line = '';
for (let x = 1.0; x <= 10.0; x += 0.25) {
  const i = Math.round(x * N);
  line += `${x.toFixed(2)}:${s.ez[i + jc * nx].toFixed(2)} `;
}
console.log('Ez wzdłuż x przy y=H/2 (krok 1400):');
console.log(line);
// ciągłość na granicy pudełka (i0 = 2λ)
const i0 = src.box.i0;
console.log('\nciągłość na granicy TF/SF (i0=' + i0 + '):');
for (let i = i0 - 6; i <= i0 + 6; i++) {
  const tot = s.ez[i + jc * nx];
  const inc = src.incE(i, jc, s.t);
  const inside = i >= i0;
  console.log(`i=${i} x=${(i / N).toFixed(2)}λ  Ez=${tot.toFixed(3)}  inc=${inc.toFixed(3)}  ${inside ? 'TF' : 'SF'}  Ez+inc=${(tot + (inside ? 0 : inc)).toFixed(3)}`);
}
