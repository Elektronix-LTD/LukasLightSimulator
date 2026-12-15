import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { buildGridMaterialMap } from '../js/physics/grid.js';
import { ntff, circleContour } from '../js/physics/ntff.js';
import { mieCylinder } from '../js/physics/mie.js';
const PML = { npml: 12, m: 3, R0: 1e-7, kappaMax: 5, alphaMax: 0.05 };

function run(lamC, radius, epsExpr, nx, steps, m, pol = 'TMz') {
  const ny = nx, cx = (nx / 2) * 1.0, cy = (ny / 2) * 1.0, f = 1 / lamC;
  const scene = {
    domain: { W: nx, H: ny }, lambda: lamC,
    background: { id: 'vacuum' },
    objects: [{ id: 'c', type: 'circle', x: cx, y: cy, rot: 0, w: 2 * radius, h: 2 * radius, z: 0, d: 1, hidden: false, material: { id: 'vacuum', dispersion: false, exprs: { eps: epsExpr } } }],
  };
  const g = buildGridMaterialMap(scene, nx, ny, { useDispersion: false, samples: 4 });
  const s = new FDTD2D({ nx, ny, pol, pml: PML });
  s.setMaterials(g);
  const src = new PlaneWaveTFSF({ box: { i0: 50, i1: nx - 50, j0: 50, j1: ny - 50 }, angle: 0, wave: { type: 'cw', f, amp: 1 }, pol });
  s.addSource(src);
  const comps = pol === 'TMz' ? ['Ez', 'Hx', 'Hy'] : ['Hz', 'Ex', 'Ey'];
  const d = {};
  for (const c of comps) d[c] = s.addDFT(c, f);
  s.step(steps);
  const k = 2 * Math.PI / lamC;
  const res = ntff({ pol, nx, ny, k, contour: circleContour(nx / 2, ny / 2, radius + 10, 240), dft: d, inc: { amp: 1, kx: src.kx, ky: src.ky, HxS: src.HxS, HyS: src.HyS, ExS: -src.ky, EyS: src.kx }, samples: d[comps[0]].count });
  const th = (4 / k) * mieCylinder(k * radius, m, pol).sSc;
  return { fdt: res.sigmaFlux, th, err: res.sigmaFlux / th - 1, cons: res.consistency, mat: g.ieZZ };
}

for (const [l, r, eps, mm, n] of [[40, 8, '4.0', 2.0, 300], [60, 12, '4.0', 2.0, 340], [80, 16, '4.0', 2.0, 400]]) {
  const a = run(l, r, eps, n, Math.round(14 * l / 0.7), mm);
  console.log(`dielektryk(subpixel) λ=${l} a=${r}: FDTD=${a.fdt.toFixed(3)} Mie=${a.th.toFixed(3)} błąd=${(a.err * 100).toFixed(1)}%`);
}
const b = run(40, 8, '-1e8', 300, Math.round(14 * 40 / 0.7), 'pec');
console.log(`PEC(subpixel) λ=40 a=8: FDTD=${b.fdt.toFixed(3)} Mie=${b.th.toFixed(3)} błąd=${(b.err * 100).toFixed(1)}%`);
