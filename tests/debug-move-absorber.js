// Test: czy łatka materiału poprawnie przenosi ABSORBER (lista komórek + σ)?
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { buildMaterialPatch } from '../js/physics/grid.js';
import { makeUniform } from './util.js';

const nx = 200, ny = 60, N = 20, lam = 55e-8, dx = lam / N, f = dx / lam;

const scene = (cx, cy, w, h) => ({
  domain: { W: nx * dx, H: ny * dx },
  lambda: lam,
  background: { id: 'vacuum' },
  objects: cx == null ? [] : [{
    id: 'a', type: 'rect', x: cx, y: cy, w, h, rot: 0, z: 0, d: 1,
    name: 'absorb', material: { id: 'perfect_absorber', exprs: {} },
  }],
});
const rectOf = (cx, cy, w, h, pad = 2) => ({
  i0: Math.floor((cx - w / 2) / dx) - pad, i1: Math.ceil((cx + w / 2) / dx) + pad,
  j0: Math.floor((cy - h / 2) / dx) - pad, j1: Math.ceil((cy + h / 2) / dx) + pad,
});

const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 10, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
s.setMaterials(makeUniform(nx, ny));
s.addSource(new PlaneWaveTFSF({ box: { i0: 25, i1: nx - 25, j0: 10, j1: ny - 10 }, angle: 0, wave: { type: 'cw', f, amp: 1 }, pol: 'TMz' }));
s.step(400);

const A = { x: 120 * dx, y: 30 * dx + 0.5 * dx, w: 18 * dx, h: 10 * dx };
const B = { x: 150 * dx, y: 42 * dx + 0.5 * dx, w: 18 * dx, h: 10 * dx };
const inAbs = (r, p) => {
  const i = p % nx, j = (p / nx) | 0;
  return i >= Math.round((r.x - r.w / 2) / dx) && i <= Math.round((r.x + r.w / 2) / dx)
      && j >= Math.round((r.y - r.h / 2) / dx) && j <= Math.round((r.y + r.h / 2) / dx);
};
const countIn = (r) => {
  let c = 0;
  if (s.absCells) for (const p of s.absCells) if (inAbs(r, p)) c++;
  return c;
};

let p1 = buildMaterialPatch(scene(A.x, A.y, A.w, A.h), nx, ny, rectOf(A.x, A.y, A.w, A.h), { useDispersion: false, samples: 4 });
s.patchMaterials(p1);
const a1 = countIn(A);
console.log(`po położeniu absorbera w A: komórek absorbera w A = ${a1}, całość = ${s.absCells ? s.absCells.length : 0}`);

let p2 = buildMaterialPatch(scene(B.x, B.y, B.w, B.h), nx, ny, rectOf((A.x + B.x) / 2, (A.y + B.y) / 2, Math.abs(A.x - B.x) + A.w, Math.abs(A.y - B.y) + A.h), { useDispersion: false, samples: 4 });
s.patchMaterials(p2);
const a2 = countIn(A), b2 = countIn(B);
console.log(`po przesunięciu do B: w A = ${a2}, w B = ${b2}, całość = ${s.absCells ? s.absCells.length : 0}`);

const ok = a1 > 100 && a2 === 0 && b2 > 100;
console.log(ok ? 'PASS: absorber przenoszony poprawnie' : 'FAIL');
process.exit(ok ? 0 : 1);
