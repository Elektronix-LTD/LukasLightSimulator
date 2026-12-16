// Komora za przesłoną: ściany pochłaniające dookoła obszaru obserwacji,
// światło wchodzi tylko przez szczeliny. Porównanie 2 vs 1 szczelina.
import { buildGridMaterialMap } from '../js/physics/grid.js';
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';

const lam = 550e-9, N = 20, dx = lam / N;
const W = 26 * lam, H = 16 * lam;
const nx = Math.round(W / dx), ny = Math.round(H / dx);

function scene(slits, chamber) {
  const sx = 9 * lam, th = 1.2 * lam;
  const objs = [];
  // przesłona: pełna wysokość minus szczeliny
  const sorted = [...slits].sort((a, b) => a.y - b.y);
  let cur = 0, k = 0;
  for (const s of sorted) {
    const a = s.y - s.w / 2, b = s.y + s.w / 2;
    if (a > cur + 1e-12) objs.push({ id: 'bar' + (k++), type: 'rect', x: sx, y: (cur + a) / 2, w: th, h: a - cur, rot: 0, z: 0, d: 1, name: 'przesłona', material: { id: 'screen_black', dispersion: true, exprs: {} } });
    cur = Math.max(cur, b);
  }
  if (cur < H) objs.push({ id: 'bar' + (k++), type: 'rect', x: sx, y: (cur + H) / 2, w: th, h: H - cur, rot: 0, z: 0, d: 1, name: 'przesłona', material: { id: 'screen_black', dispersion: true, exprs: {} } });
  if (chamber) {
    const x0 = sx + th / 2, x1 = 25.2 * lam, wt = 0.8 * lam;
    // góra, dół, prawa ściana komory (absorbery: brak rezonansów, brak wpływu z zewnątrz)
    objs.push({ id: 'wb', type: 'rect', x: (x0 + x1) / 2, y: wt / 2, w: x1 - x0, h: wt, rot: 0, z: 0, d: 1, name: 'ściana komory', material: { id: 'screen_black', dispersion: true, exprs: {} } });
    objs.push({ id: 'wt', type: 'rect', x: (x0 + x1) / 2, y: H - wt / 2, w: x1 - x0, h: wt, rot: 0, z: 0, d: 1, name: 'ściana komory', material: { id: 'screen_black', dispersion: true, exprs: {} } });
    objs.push({ id: 'wr', type: 'rect', x: x1 + wt / 2, y: H / 2, w: wt, h: H, rot: 0, z: 0, d: 1, name: 'ściana komory', material: { id: 'screen_black', dispersion: true, exprs: {} } });
  }
  return { domain: { W: nx * dx, H: ny * dx }, lambda: lam, background: { id: 'vacuum' }, objects: objs };
}

function run(sc, label) {
  const g = buildGridMaterialMap(sc, nx, ny, { useDispersion: true, samples: 3 });
  let wmax = 0; for (const d of g.dispGroups) for (const p of d.poles) wmax = Math.max(wmax, p.wp || 0, p.w0 || 0);
  const s = new FDTD2D({ nx, ny, pol: 'TMz', dt: Math.min(0.7, 0.4 / Math.max(wmax, 1e-3)), pml: { npml: 12, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
  s.setMaterials(g);
  if (g.dispGroups.length) s.buildDispersion(g.dispGroups);
  const m = 2 * lam;
  s.addSource(new PlaneWaveTFSF({ box: { i0: Math.round(m / dx), i1: nx - Math.round(m / dx), j0: Math.round(m / dx), j1: ny - Math.round(m / dx) }, angle: 0, wave: { type: 'cw', f: dx / lam, amp: 1 }, pol: 'TMz' }));
  s.step(1600);
  // DFT 2 okresy wzdłuż x=16λ
  const i = Math.round(16 * N), per = Math.round((1 / (dx / lam)) / s.dt);
  const reA = new Float64Array(ny), imA = new Float64Array(ny);
  for (let k = 0; k < per * 2; k++) {
    s.step(1);
    const ph = -2 * Math.PI * (dx / lam) * s.t, c = Math.cos(ph), sn = Math.sin(ph);
    for (let j = 0; j < ny; j++) { const v = s.ez[i + j * nx]; reA[j] += v * c; imA[j] += v * sn; }
  }
  const cnt = per * 2, I = [];
  for (let j = 0; j < ny; j++) I.push(((2 / cnt) * reA[j]) ** 2 + ((2 / cnt) * imA[j]) ** 2);
  const win = Math.round(N / 2);
  const sm = I.map((_, j) => { let a = 0, c = 0; for (let q = -win; q <= win; q++) { const jj = j + q; if (jj >= 0 && jj < ny) { a += I[jj]; c++; } } return a / c; });
  let num = 0, mean = 0;
  for (let j = 0; j < ny; j++) { num += (I[j] - sm[j]) ** 2; mean += I[j]; }
  mean /= ny;
  const mod = Math.sqrt(num / ny) / Math.max(mean, 1e-12);
  console.log(`${label.padEnd(28)} modulacja=${mod.toFixed(3)}  mean|E|^2=${mean.toExponential(2)}`);
  return mod;
}

const y1 = H / 2 - 0.8 * lam, y2 = H / 2 + 0.8 * lam;
const two = [{ y: y1, w: 0.8 * lam }, { y: y2, w: 0.8 * lam }];
const one = [{ y: y1, w: 0.8 * lam }];
run(scene(two, false), '2 szczeliny, bez komory');
run(scene(two, true), '2 szczeliny, komora');
run(scene(one, true), '1 szczelina, komora');
