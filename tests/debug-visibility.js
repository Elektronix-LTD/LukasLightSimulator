// Czy Fourierowska widoczność rozdziela 2 szczeliny od 1? (komora + bez)
import { buildGridMaterialMap } from '../js/physics/grid.js';
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { fringeVisibility } from '../js/physics/metrics.js';

const lam = 550e-9, N = 20, dx = lam / N;
const W = 26 * lam, H = 16 * lam;
const nx = Math.round(W / dx), ny = Math.round(H / dx);
const L = 16 * lam; // ekran na x=16λ

function scene(slits) {
  const sx = 9 * lam, th = 1.2 * lam, objs = [];
  const sorted = [...slits].sort((a, b) => a.y - b.y);
  let cur = 0, k = 0;
  for (const s of sorted) {
    const a = s.y - s.w / 2, b = s.y + s.w / 2;
    if (a > cur + 1e-12) objs.push({ id: 'bar' + (k++), type: 'rect', x: sx, y: (cur + a) / 2, w: th, h: a - cur, rot: 0, z: 0, d: 1, name: 'b', material: { id: 'screen_black', dispersion: true, exprs: {} } });
    cur = Math.max(cur, b);
  }
  if (cur < H) objs.push({ id: 'bar' + (k++), type: 'rect', x: sx, y: (cur + H) / 2, w: th, h: H - cur, rot: 0, z: 0, d: 1, name: 'b', material: { id: 'screen_black', dispersion: true, exprs: {} } });
  return { domain: { W: nx * dx, H: ny * dx }, lambda: lam, background: { id: 'vacuum' }, objects: objs };
}

function measure(sc, label) {
  const g = buildGridMaterialMap(sc, nx, ny, { useDispersion: true, samples: 3 });
  let wmax = 0; for (const d of g.dispGroups) for (const p of d.poles) wmax = Math.max(wmax, p.wp || 0, p.w0 || 0);
  const s = new FDTD2D({ nx, ny, pol: 'TMz', dt: Math.min(0.7, 0.4 / Math.max(wmax, 1e-3)), pml: { npml: 12, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
  s.setMaterials(g);
  if (g.dispGroups.length) s.buildDispersion(g.dispGroups);
  const m = 2 * lam;
  s.addSource(new PlaneWaveTFSF({ box: { i0: Math.round(m / dx), i1: nx - Math.round(m / dx), j0: Math.round(m / dx), j1: ny - Math.round(m / dx) }, angle: 0, wave: { type: 'cw', f: dx / lam, amp: 1 }, pol: 'TMz' }));
  s.step(1600);
  const i = Math.round(16 * N), per = Math.round((1 / (dx / lam)) / s.dt);
  const re = new Float64Array(ny), im = new Float64Array(ny);
  for (let k = 0; k < per * 2; k++) {
    s.step(1);
    const ph = -2 * Math.PI * (dx / lam) * s.t, c = Math.cos(ph), sn = Math.sin(ph);
    for (let j = 0; j < ny; j++) { const v = s.ez[i + j * nx]; re[j] += v * c; im[j] += v * sn; }
  }
  const I = [];
  for (let j = 0; j < ny; j++) I.push(((2 / (per * 2)) * re[j]) ** 2 + ((2 / (per * 2)) * im[j]) ** 2);
  const { vis, period } = fringeVisibility(I, N);
  const perLam = (period * (ny / N)) / (ny / N) / N; // okres w λ (próbki co ~1.45 kom.)
  console.log(`${label.padEnd(16)} vis_F=${vis.toFixed(3)}  okres=${(period * 1.45 / N).toFixed(2)}λ`);
  return vis;
}

const y1 = H / 2 - 0.8 * lam, y2 = H / 2 + 0.8 * lam;
const v2 = measure(scene([{ y: y1, w: 0.8 * lam }, { y: y2, w: 0.8 * lam }]), '2 szczeliny');
const v1 = measure(scene([{ y: y1, w: 0.8 * lam }]), '1 szczelina');
console.log(`stosunek vis(2)/vis(1) = ${(v2 / Math.max(v1, 1e-9)).toFixed(1)}x`);
