import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { makeUniform } from './util.js';

const nx = 520, ny = 320;
function mk({ pml = true, dft = true, src = true } = {}) {
  const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: pml ? { npml: 12, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } : null });
  s.setMaterials(makeUniform(nx, ny));
  if (src) s.addSource(new PlaneWaveTFSF({ box: { i0: 50, i1: nx - 50, j0: 50, j1: ny - 50 }, angle: 0, wave: { type: 'cw', f: 1 / 20, amp: 1 }, pol: 'TMz' }));
  if (dft) s.addDFT('Ez', 1 / 20);
  s.addProbe({ ix: 260, iy: 160, comp: 'Ez' });
  s.step(50);
  const t0 = performance.now();
  s.step(200);
  return (performance.now() - t0) / 200;
}
const variants = [
  ['pełny', { }],
  ['bez DFT', { dft: false }],
  ['bez źródła', { src: false }],
  ['bez PML', { pml: false }],
  ['bez DFT+źródła+PML', { dft: false, src: false, pml: false }],
];
for (const [n, o] of variants) console.log(n.padEnd(22), mk(o).toFixed(3), 'ms/krok');
