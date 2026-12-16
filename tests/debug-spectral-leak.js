// Ile "fałszywego sygnału" widzą biny DFT przy źródle JEDNOTONOWYM?
// (diagnostyka trybu "suma widm" przed dodaniem źródeł wielotonowych)
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { makeUniform } from './util.js';

const nx = 240, ny = 60, lamC = 20, f0 = 1 / lamC;
const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 10, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
s.setMaterials(makeUniform(nx, ny));
s.addSource(new PlaneWaveTFSF({ box: { i0: 30, i1: nx - 30, j0: 10, j1: ny - 10 }, angle: 0, wave: { type: 'cw', f: f0, amp: 1 }, pol: 'TMz' }));

// biny: f0 i 4 sąsiednie (co 6% — tak jak preset "słońce", K=5, spread 12%)
const bins = [];
for (let k = -2; k <= 2; k++) bins.push({ f: f0 * (1 + 0.06 * k), label: `${k}` });
for (const b of bins) s.addDFT('Ez', b.f, b.label);

const per = Math.round(1 / (f0 * s.dt));
s.dftWarmup = 2 * per;
s.step(20 * per);           // 20 okresów f0, ciepło pominięte

const p = 120 + 30 * nx;    // punkt w środku pudelka TF/SF
const amp = (d) => Math.hypot(d.re[p], d.im[p]) * 2 / Math.max(1, d.count);
const a0 = amp(s.dfts[2]);
console.log(`amplituda w binie f0        : ${a0.toFixed(4)}   (źródło ma amp=1)`);
for (const d of s.dfts) {
  const a = amp(d);
  console.log(`bin f/f0 = ${(d.f / f0).toFixed(3)} : ${a.toFixed(4)}  = ${(20 * Math.log10(a / a0)).toFixed(1)} dB wzgl. f0`);
}
const worst = Math.max(...s.dfts.filter((d) => d !== s.dfts[2]).map((d) => amp(d) / a0));
console.log(`\nNajwiększy "przeciek" między binami: ${(worst * 100).toFixed(0)}% amplitudy (${(20 * Math.log10(worst)).toFixed(1)} dB).`);
console.log('Wniosek: przy jednym tonie biny sąsiednie NIE są zerowe — to przeciek z okna DFT, nie fizyka.');
