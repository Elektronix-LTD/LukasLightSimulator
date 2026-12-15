import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { makeUniform } from './util.js';
const PML = { npml: 12, m: 3, R0: 1e-7, kappaMax: 5, alphaMax: 0.05 };
function leak(ny, perY, box, nx = 220) {
  const lamC = 40, f = 1 / lamC;
  const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: PML, periodicY: perY });
  s.setMaterials(makeUniform(nx, ny));
  s.addSource(new PlaneWaveTFSF({ box, angle: 0, wave: { type: 'cw', f }, pol: 'TMz' }));
  const pr = { ix: 30, iy: Math.floor(ny / 2), comp: 'Ez' };
  const pt = { ix: 100, iy: 5, comp: 'Ez' };
  s.addProbe(pr); s.addProbe(pt);
  s.step(1200);
  const amp = (h) => { let re = 0, im = 0, n = 0; const nPer = Math.round(1 / f / s.dt); for (let k = h.length - 4 * nPer; k < h.length; k++) { const ph = -2 * Math.PI * f * k * s.dt; re += h[k] * Math.cos(ph); im += h[k] * Math.sin(ph); n++; } return 2 * Math.hypot(re, im) / n; };
  return { left: amp(pr.history), below: amp(pt.history) };
}
console.log('1D box (ny=8, perY, j0=0,j1=7):', leak(8, true, { i0: 60, i1: 150, j0: 0, j1: 7 }));
console.log('2D box ny=60:', leak(60, false, { i0: 60, i1: 150, j0: 20, j1: 50 }));
console.log('2D box ny=220:', leak(220, false, { i0: 60, i1: 150, j0: 60, j1: 150 }));
