import { buildGridMaterialMap } from '../js/physics/grid.js';
import { makeCylinderCloak } from '../js/physics/transformoptics.js';
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { ntff, circleContour } from '../js/physics/ntff.js';

const lam = 550e-9;
const N = 14;
const W = 22 * lam, H = 14 * lam;
const dx = lam / N;
const nx = Math.round(W / dx), ny = Math.round(H / dx);
const cx = W / 2, cy = H / 2;

function measure(R1, R2) {
  const objs = [{ id: 'pec', type: 'circle', x: cx, y: cy, w: 2.6 * lam, h: 2.6 * lam, rot: 0, z: 0, d: 1, name: 'PEC', material: { id: 'pec' } }];
  if (R1) objs.push(makeCylinderCloak({ cx, cy, R1: R1 * lam, R2: R2 * lam }));
  const scene = { domain: { W, H }, lambda: lam, background: { id: 'vacuum' }, objects: objs };
  const g = buildGridMaterialMap(scene, nx, ny, { useDispersion: false, samples: 3 });
  let minEps = 1, minMu = 1;
  for (let p = 0; p < nx * ny; p += 2) {
    const e = 1 / g.ieZZ[p]; if (e > 1e-3 && e < minEps) minEps = e;
    const m = 1 / g.imZZ[p]; if (m > 1e-3 && m < minMu) minMu = m;
    const mx = 1 / g.imXX[p]; if (mx > 1e-3 && mx < minMu) minMu = mx;
  }
  const dt = 0.99 / Math.SQRT2 * Math.max(0.1, Math.sqrt(minEps * minMu));
  const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 10, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 }, dt });
  s.setMaterials(g);
  const src = new PlaneWaveTFSF({ box: { i0: 30, i1: nx - 30, j0: 30, j1: ny - 30 }, angle: 0, wave: { type: 'cw', f: dx / lam, amp: 1 }, pol: 'TMz' });
  s.addSource(src);
  const d = { Ez: s.addDFT('Ez', dx / lam), Hx: s.addDFT('Hx', dx / lam), Hy: s.addDFT('Hy', dx / lam) };
  s.dftWarmup = 400;
  const steps = Math.max(Math.round(16 * N / dt), Math.round(2.0 * nx / dt));
  s.step(steps);
  const res = ntff({ pol: 'TMz', nx, ny, k: 2 * Math.PI / N, contour: circleContour(nx / 2, ny / 2, 6.0 * N, 240), dft: d, inc: { amp: 1, kx: src.kx, ky: src.ky, HxS: src.HxS, HyS: src.HyS }, samples: d.Ez.count });
  return res.sigmaFlux / N;
}

const bare = measure(0, 0);
console.log('bez płaszcza: σ/λ =', bare.toFixed(2));
for (const [a, b] of [[1.3, 1.4], [1.3, 1.8], [1.3, 2.5], [1.3, 3.5], [1.3, 5.0]]) {
  const v = measure(a, b);
  console.log(`płaszcz R1=${a} R2=${b}: σ/λ = ${v.toFixed(2)}  redukcja ${(10 * Math.log10(v / bare)).toFixed(1)} dB`);
}
