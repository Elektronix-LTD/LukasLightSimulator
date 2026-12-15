// Weryfikacja: (a) powłoka AR λ/4, (b) warstwa Dallenbacha na PEC.
// Jednostki: λ = 1 w domenie, N = 40 komórek/λ, obiekty podawane w komórkach.
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { buildGridMaterialMap } from '../js/physics/grid.js';

const N = 40;
const nx = 360, ny = 10;
const cell = (c) => c / N;   // komórki -> λ

function run(layers) {
  const objs = layers.map((l, i) => ({
    id: 'o' + i, type: 'rect', x: cell(l.x), y: cell(ny / 2), w: cell(l.w), h: cell(ny), rot: 0, z: 0, d: 1,
    name: l.name, material: l.material,
  }));
  const scene = { domain: { W: cell(nx), H: cell(ny) }, lambda: 1, background: { id: 'vacuum' }, objects: objs };
  const g = buildGridMaterialMap(scene, nx, ny, { useDispersion: true, samples: 3 });
  const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 10, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
  s.setMaterials(g);
  if (g.dispGroups.length) s.buildDispersion(g.dispGroups);
  s.addSource(new PlaneWaveTFSF({ box: { i0: 40, i1: nx - 20, j0: 0, j1: ny - 1 }, angle: 0, wave: { type: 'cw', f: 1 / N, amp: 1 }, pol: 'TMz' }));
  const pr = { ix: 20, iy: 5, comp: 'Ez' };   // SF: tylko odbita
  s.addProbe(pr);
  s.dftWarmup = 300;
  s.step(1600);
  const dt = s.dt, per = Math.round(N / dt);
  let re = 0, im = 0, n = 0;
  for (let k = pr.history.length - 4 * per; k < pr.history.length; k++) {
    const ph = -2 * Math.PI * (1 / N) * k * dt;
    re += pr.history[k] * Math.cos(ph); im += pr.history[k] * Math.sin(ph); n++;
  }
  return (2 * Math.hypot(re, im)) / n;
}

const glass = (x, w) => ({ id: 'g', type: 'rect', x, w, h: ny, name: 'szkło', material: { id: 'bk7' } });
const movie = (x, w, eps) => ({ id: 'ar', type: 'rect', x, w, h: ny, name: 'AR', material: { id: 'custom', exprs: { eps: String(eps) } } });

const nB = 1.5168, nC = Math.sqrt(nB), dAr = N / (4 * nC);
const rGlass = run([glass(300, 60)]);
const rGlassAR = run([movie(300 - dAr / 2, dAr, nC * nC), glass(300, 60)]);
console.log(`BK7 bez powłoki:        |r| = ${rGlass.toFixed(4)}   (teoria 0.3333)`);
console.log(`BK7 + AR λ/4 (ε=n_s):   |r| = ${rGlassAR.toFixed(4)}   (teoria 0.0000)`);

// Dallenbach analitycznie
const epsR = 3.0, tanD = 0.3, epsI = epsR * tanD;
const mod = Math.hypot(epsR, epsI);
const nr = Math.sqrt((mod + epsR) / 2), ni = Math.sqrt((mod - epsR) / 2);
function Ranalytic(d) {
  const g = [-2 * Math.PI * ni * d, 2 * Math.PI * nr * d];
  const e2r = Math.exp(2 * g[0]) * Math.cos(2 * g[1]), e2i = Math.exp(2 * g[0]) * Math.sin(2 * g[1]);
  const dd = (e2r + 1) ** 2 + e2i ** 2;
  const tr = ((e2r - 1) * (e2r + 1) + e2i * e2i) / dd, ti = (e2i * (e2r + 1) - (e2r - 1) * e2i) / dd;
  const z2r = nr / (nr * nr + ni * ni), z2i = -ni / (nr * nr + ni * ni);
  const zr = z2r * tr - z2i * ti, zi = z2r * ti + z2i * tr;
  const d2 = (zr + 1) ** 2 + zi * zi;
  return Math.hypot((zr - 1) ** 2 + zi * zi) / Math.sqrt(d2);
}
let best = { d: 0.02, R: 9 };
for (let d = 0.01; d < 0.6; d += 0.002) { const R = Ranalytic(d); if (R < best.R) best = { d, R }; }
console.log(`\nDallenbach ε=3+0.9i: optimum d=${best.d.toFixed(3)}λ → |r|=${best.R.toFixed(4)} (${(20 * Math.log10(best.R)).toFixed(1)} dB)`);
for (const d of [0.05, best.d, 0.2, 0.3]) {
  const dc = Math.round(d * N);
  const v = run([
    { id: 'a', type: 'rect', x: 300 - dc / 2, w: dc, h: ny, name: 'absorber', material: { id: 'absorber', dispersion: true } },
    { id: 'm', type: 'rect', x: 300, w: 60, h: ny, name: 'PEC', material: { id: 'pec' } },
  ]);
  console.log(`  FDTD d=${d.toFixed(3)}λ: |r|=${v.toFixed(4)} ${(20 * Math.log10(Math.max(v, 1e-9))).toFixed(1)} dB`);
}
