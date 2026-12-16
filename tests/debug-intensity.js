// Weryfikacja trybu "natężenie": |E|² chwilowe miga z 2ω, średnia po okresie nie.
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { makeUniform } from './util.js';

const nx = 200, ny = 40, lamC = 20, f = 1 / lamC;
const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 10, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
s.setMaterials(makeUniform(nx, ny));
s.addSource(new PlaneWaveTFSF({ box: { i0: 30, i1: nx - 30, j0: 10, j1: ny - 10 }, angle: 0, wave: { type: 'cw', f, amp: 1 }, pol: 'TMz' }));
s.setIntensityAverage(true, f);
s.step(1400);

const buf = new Float32Array(s.n);
const j = ny / 2;
const inside = 100 + j * nx;
const outside = 15 + j * nx;      // poza pudelkiem TF/SF (PML liczy sie od 10)
const per = Math.round(1 / (f * s.dt));

const track = (kind, p) => {
  let mn = Infinity, mx = -Infinity, sum = 0;
  for (let k = 0; k < per; k++) {
    s.step(1);
    s.computeDisplay(kind, buf);
    const v = buf[p];
    mn = Math.min(mn, v); mx = Math.max(mx, v); sum += v;
  }
  const mean = sum / per;
  return { mean, mn, mx, ripple: (mx - mn) / Math.max(1e-12, mx + mn) };
};

const a = track('absE2', inside);
const b = track('intensityAvg', inside);
const c = track('intensityAvg', outside);

const pct = (x) => (100 * x).toFixed(1) + '%';
console.log(`okres E^2 = ${per} krokow (f=1/${lamC}, dt=${s.dt.toFixed(3)})`);
console.log(`w pudelku TF/SF  chwilowe |E|^2 : srednia ${a.mean.toFixed(3)}  tętni ${pct(a.ripple)}`);
console.log(`w pudelku TF/SF  natezenie sr.  : srednia ${b.mean.toFixed(3)}  tętni ${pct(b.ripple)}   (oczekiwane ~0.500, <5%)`);
console.log(`poza pudelkiem   natezenie sr.  : srednia ${c.mean.toFixed(3)}  tętni ${pct(c.ripple)}   (dodane |A|^2/2)`);

const ok = b.ripple < 0.08 && c.ripple < 0.10 && a.ripple > 0.9 && Math.abs(b.mean - 0.5) < 0.06;
console.log(ok ? 'PASS: srednia stabilna, chwilowe miga' : 'FAIL');
process.exit(ok ? 0 : 1);
