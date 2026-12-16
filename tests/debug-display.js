// Weryfikacja trybów wyświetlania: amplitudy, znaki H, energia, S, faza DFT.
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { makeUniform } from './util.js';

const nx = 200, ny = 40, lamC = 20, f = 1 / lamC;
const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 10, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
s.setMaterials(makeUniform(nx, ny));
s.addSource(new PlaneWaveTFSF({ box: { i0: 30, i1: nx - 30, j0: 10, j1: ny - 10 }, angle: 0, wave: { type: 'cw', f, amp: 1 }, pol: 'TMz' }));
const dEz = s.addDFT('Ez', f), dHy = s.addDFT('Hy', f), dHx = s.addDFT('Hx', f);
s.dftWarmup = 400;
s.step(1800);

const ph = (d, p) => {
  const k = 2 / Math.max(1, d.count);
  return { re: d.re[p] * k, im: d.im[p] * k };
};
const j = ny / 2, i0 = 60, i1 = 140;
const A = (d) => { let mx = 0; for (let i = i0; i <= i1; i++) { const c = ph(d, i + j * nx); mx = Math.max(mx, Math.hypot(c.re, c.im)); } return mx; };
console.log(`|Ez| = ${A(dEz).toFixed(4)}   |Hy| = ${A(dHy).toFixed(4)}   |Hx| = ${A(dHx).toFixed(4)}`);

// znak Hy: dla fali w +x, Hy = -Ez  => phasor Hy = -phasor Ez (faza +pi)
const c1 = ph(dEz, 100 + j * nx), c2 = ph(dHy, 100 + j * nx);
const dphi = Math.atan2(c2.im, c2.re) - Math.atan2(c1.im, c1.re);
console.log(`faza Hy - faza Ez = ${(dphi / Math.PI).toFixed(2)} pi   (oczekiwane ±1.00 pi)`);
console.log(`stosunek |Hy|/|Ez| = ${(Math.hypot(c2.re, c2.im) / Math.hypot(c1.re, c1.im)).toFixed(3)}  (oczekiwane 1.000)`);

// faza wzdłuż x: powinna byc liniowa ze spadkiem -k
const unwrap = [];
let prev = null, acc = 0;
for (let i = i0; i <= i1; i++) {
  const c = ph(dEz, i + j * nx);
  let a = Math.atan2(c.im, c.re);
  if (prev !== null) { let d = a - prev; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; acc += d; }
  prev = a; unwrap.push(acc);
}
const slope = (unwrap[unwrap.length - 1] - unwrap[0]) / (unwrap.length - 1);
const kTheory = 2 * Math.PI / lamC;
console.log(`nachylenie fazy = ${slope.toFixed(4)} rad/kom,  teoria -k = ${(-kTheory).toFixed(4)}  (stosunek ${(slope / -kTheory).toFixed(3)})`);
console.log(`faza w i=${i0}: ${(Math.atan2(ph(dEz, i0 + j * nx).im, ph(dEz, i0 + j * nx).re) / Math.PI).toFixed(2)} pi  (teoria: -k*x - pi/2)`);

// energia i Poynting: srednie po okresie (porownanie z DFT jest bledne!)
const buf = new Float32Array(s.n);
const per = Math.round(1 / (f * s.dt));
const p0 = 100 + j * nx;
let su = 0, si = 0, ss = 0;
for (let k = 0; k < per; k++) {
  s.step(1);
  s.computeDisplay('energy', buf); su += buf[p0];
  s.computeDisplay('absE2', buf); si += buf[p0];
  s.computeDisplay('S', buf); ss += buf[p0];
}
console.log(`<energia>/<|E|^2> = ${(su / si).toFixed(3)}  (fala plaska: 1.00)`);
console.log(`<|S|>/<|E|^2>    = ${(ss / si).toFixed(3)}  (fala plaska: 1.00)`);
s.computeDisplay('eps', buf); console.log('eps w prozni:', buf[p0], ' mu:', (s.computeDisplay('mu', buf), buf[p0]));
