import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { buildGridMaterialMap } from '../js/physics/grid.js';
import { ntff, circleContour } from '../js/physics/ntff.js';
import { mieCylinder } from '../js/physics/mie.js';

function run(lamC, radius, eps, nx, samples) {
  const ny = nx, cx = Math.floor(nx / 2), cy = Math.floor(ny / 2);
  const L = 1; // scene w "komórkach" = metrach umownych
  const scene = { domain: { W: nx * L, H: ny * L }, lambda: lamC * L, background: { id: 'vacuum' },
    objects: [{ id: 'c', type: 'circle', x: cx * L, y: cy * L, w: 2 * radius * L, h: 2 * radius * L, rot: 0, material: { id: 'vacuum', exprs: { eps: String(eps) } } }] };
  // uwaga: buildGridMaterialMap przelicza dx = W/nx = 1 ✓, a λ = lamC ✓
  const g = buildGridMaterialMap(scene, nx, ny, { useDispersion: false, samples });
  const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 12, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
  s.setMaterials(g);
  const src = new PlaneWaveTFSF({ box: { i0: 40, i1: nx - 40, j0: 40, j1: ny - 40 }, angle: 0, wave: { type: 'cw', f: 1 / lamC, amp: 1 }, pol: 'TMz' });
  s.addSource(src);
  const d = { Ez: s.addDFT('Ez', 1 / lamC), Hx: s.addDFT('Hx', 1 / lamC), Hy: s.addDFT('Hy', 1 / lamC) };
  s.dftWarmup = 600;
  s.step(2400);
  const k = 2 * Math.PI / lamC;
  const res = ntff({ pol: 'TMz', nx, ny, k, contour: circleContour(cx, cy, radius + 14, 240), dft: d, inc: { amp: 1, kx: src.kx, ky: src.ky, HxS: src.HxS, HyS: src.HyS }, samples: d.Ez.count });
  const th = (4 / k) * mieCylinder(k * radius, Math.sqrt(eps), 'TMz').sSc;
  return { fdt: res.sigmaFlux, th, ratio: res.sigmaFlux / th };
}
for (const [l, r, smp] of [[40, 4, 1], [40, 4, 4], [80, 8, 4], [160, 16, 4], [40, 8, 4], [80, 16, 4]]) {
  const a = run(l, r, 4.0, l === 160 ? 520 : 320, smp);
  console.log(`λ=${l} a=${r} (x=${(2 * Math.PI * r / l).toFixed(2)}) samples=${smp}: FDTD=${a.fdt.toFixed(2)} Mie=${a.th.toFixed(2)} ratio=${a.ratio.toFixed(2)}`);
}
