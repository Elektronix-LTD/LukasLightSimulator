import { FDTD2D } from '../js/physics/fdtd2d.js';
import { numericalWaveNumber, makeWaveform } from '../js/physics/sources.js';
import { makeUniform } from './util.js';

const PML = { npml: 12, m: 3, R0: 1e-7, kappaMax: 5, alphaMax: 0.05 };

function makeTFSF({ hEpos, tEoff, tHoff, angle = 0, f }) {
  const th = (angle * Math.PI) / 180;
  const kx = Math.cos(th), ky = Math.sin(th);
  const wave = makeWaveform({ type: 'cw', f, amp: 1 });
  let vp = 1, dt = 0.7;
  let HyS = -kx, HxS = ky;
  return {
    kind: 'tfsf',
    init(s) { dt = s.dt; vp = (2 * Math.PI * f) / numericalWaveNumber(2 * Math.PI * f, s.dt, th); },
    apply(s, t) {
      const { i0, i1, j0, j1 } = this.box;
      const E = (x, y, tt) => wave(tt - (x * kx + y * ky) / vp);
      const tE = t + tEoff * dt, tH = t + tHoff * dt;
      const ez = s.ez, hx = s.hx, hy = s.hy;
      for (let j = j0; j <= j1; j++) {
        let p = i0 + j * s.nx; ez[p] -= dt * s.ieZZ[p] * HyS * E(i0 - 0.5, j, tE);
        p = i1 + j * s.nx; ez[p] += dt * s.ieZZ[p] * HyS * E(i1 + 0.5, j, tE);
      }
      for (let i = i0; i <= i1; i++) {
        let p = i + j0 * s.nx; ez[p] += dt * s.ieZZ[p] * HxS * E(i, j0 - 0.5, tE);
        p = i + j1 * s.nx; ez[p] -= dt * s.ieZZ[p] * HxS * E(i, j1 + 0.5, tE);
      }
      if (i0 > 0) for (let j = j0; j <= j1; j++) { const p = (i0 - 1) + j * s.nx; hy[p] -= dt * s.imYY[p] * E(i0 + hEpos, j, tH); }
      if (i1 < s.nx - 1) for (let j = j0; j <= j1; j++) { const p = i1 + j * s.nx; hy[p] += dt * s.imYY[p] * E(i1 - hEpos, j, tH); }
      if (j0 > 0) for (let i = i0; i <= i1; i++) { const p = i + (j0 - 1) * s.nx; hx[p] += dt * s.imXX[p] * E(i, j0 + hEpos, tH); }
      if (j1 < s.ny - 1) for (let i = i0; i <= i1; i++) { const p = i + j1 * s.nx; hx[p] -= dt * s.imXX[p] * E(i, j1 - hEpos, tH); }
    },
  };
}

function leakFor(opts) {
  const nx = 220, ny = 8, lamC = 40, f = 1 / lamC;
  const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: PML, periodicY: true });
  s.setMaterials(makeUniform(nx, ny));
  const src = makeTFSF({ ...opts, f });
  src.box = { i0: 60, i1: 150, j0: 0, j1: ny - 1 };
  s.addSource(src);
  const pr = { ix: 25, iy: 4, comp: 'Ez' };
  const pi = { ix: 100, iy: 4, comp: 'Ez' };
  s.addProbe(pr); s.addProbe(pi);
  s.step(1200);
  const amp = (h) => { let re = 0, im = 0, n = 0; const nPer = Math.round(1 / f / s.dt); for (let k = h.length - 4 * nPer; k < h.length; k++) { const ph = -2 * Math.PI * f * k * s.dt; re += h[k] * Math.cos(ph); im += h[k] * Math.sin(ph); n++; } return 2 * Math.hypot(re, im) / n; };
  return { leak: amp(pr.history), inside: amp(pi.history) };
}

const rows = [];
for (const hEpos of [0, -1]) for (const tEoff of [0, -0.5, -1]) for (const tHoff of [0, -0.5, -1]) {
  const { leak, inside } = leakFor({ hEpos, tEoff, tHoff });
  rows.push({ hEpos, tEoff, tHoff, leak, inside });
}
rows.sort((a, b) => a.leak - b.leak);
for (const r of rows.slice(0, 10)) console.log(`hEpos=${r.hEpos} tE=${r.tEoff} tH=${r.tHoff} leak=${r.leak.toExponential(2)} inside=${r.inside.toFixed(4)}`);
