import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { makeUniform } from './util.js';
import { ntff, circleContour } from '../js/physics/ntff.js';
const PML = { npml: 12, m: 3, R0: 1e-7, kappaMax: 5, alphaMax: 0.05 };
for (const steps of [1000, 1600, 2600, 4000]) {
  const nx = 300, ny = 300, lamC = 40, f = 1 / lamC;
  const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: PML });
  s.setMaterials(makeUniform(nx, ny));
  const src = new PlaneWaveTFSF({ box: { i0: 50, i1: 250, j0: 50, j1: 250 }, angle: 0, wave: { type: 'cw', f, amp: 1 }, pol: 'TMz' });
  s.addSource(src);
  const d = { Ez: s.addDFT('Ez', f), Hx: s.addDFT('Hx', f), Hy: s.addDFT('Hy', f) };
  s.dftWarmup = 700;
  s.step(steps);
  const k = 2 * Math.PI / lamC;
  const res = ntff({ pol: 'TMz', nx, ny, k, contour: circleContour(150, 150, 20, 240), dft: d, inc: { amp: 1, kx: src.kx, ky: src.ky, HxS: src.HxS, HyS: src.HyS }, samples: d.Ez.count });
  console.log('brak obiektu, steps', steps, 'sigma_flux =', res.sigmaFlux.toExponential(2));
}
