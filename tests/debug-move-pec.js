// Test: przesuwanie PEC nad falą i z powrotem NIE może uwalniać "zamrożonych" pól.
// Uruchomienie: node tests/debug-move-pec.js
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { buildMaterialPatch } from '../js/physics/grid.js';
import { makeUniform } from './util.js';

const nx = 260, ny = 80, N = 20, lam = 55e-8, dx = lam / N, f = dx / lam;
const mkScene = (mcx, mcy, mw, mh) => ({
  domain: { W: nx * dx, H: ny * dx },
  lambda: lam,
  background: { id: 'vacuum' },
  objects: mcx == null ? [] : [{
    id: 'm', type: 'rect', x: mcx, y: mcy, w: mw, h: mh, rot: 0, z: 0, d: 1,
    name: 'przeslona', hidden: false, material: { id: 'pec', exprs: {} },
  }],
});

const rectOf = (mx, my, mw, mh, pad = 2) => ({
  i0: Math.floor((mx - mw / 2) / dx) - pad, i1: Math.ceil((mx + mw / 2) / dx) + pad,
  j0: Math.floor((my - mh / 2) / dx) - pad, j1: Math.ceil((my + mh / 2) / dx) + pad,
});

function run(mode) {
  const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 10, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
  s.setMaterials(makeUniform(nx, ny));
  s.addSource(new PlaneWaveTFSF({ box: { i0: 30, i1: nx - 30, j0: 10, j1: ny - 10 }, angle: 0, wave: { type: 'cw', f, amp: 1 }, pol: 'TMz' }));
  s.step(700);                                     // stan ustalony, fala w domenie
  const base = peak(s);
  const A = { x: 120 * dx, y: 40 * dx + 0.5 * dx, w: 26 * dx, h: 16 * dx };   // na fali
  const B = { x: 175 * dx, y: 62 * dx + 0.5 * dx, w: 26 * dx, h: 16 * dx };   // gdzie indziej
  const apply = (sc, r) => {
    const p = buildMaterialPatch(sc, nx, ny, r, { useDispersion: false, samples: 4 });
    if (mode === 'new') s.patchMaterials(p);
    else {                                          // stare zachowanie: tylko wspolczynniki
      for (let k = 0; k < p.cells.length; k++) {
        const q = p.cells[k];
        s.ieXX[q] = p.ieXX[k]; s.ieXY[q] = p.ieXY[k]; s.ieYY[q] = p.ieYY[k]; s.ieZZ[q] = p.ieZZ[k];
        s.imXX[q] = p.imXX[k]; s.imXY[q] = p.imXY[k]; s.imYY[q] = p.imYY[k]; s.imZZ[q] = p.imZZ[k];
      }
    }
  };
  // 1) poloz metal na fali, poczekaj az pola pod nim "zamarzna"
  apply(mkScene(A.x, A.y, A.w, A.h), rectOf(A.x, A.y, A.w, A.h));
  s.step(120);
  const underMetal = peak(s);
  // 2) przesun metal w inne miejsce (uwalnia to, co bylo pod spodem)
  apply(mkScene(B.x, B.y, B.w, B.h), rectOf((A.x + B.x) / 2, (A.y + B.y) / 2, Math.abs(A.x - B.x) + A.w, Math.abs(A.y - B.y) + A.h));
  let worst = 0;
  for (let k = 0; k < 12; k++) { s.step(25); worst = Math.max(worst, peak(s)); }   // transient
  s.step(600);                                                                     // czy wraca do stanu?
  const settled = peak(s);
  // szorstkosc przestrzenna: miara fal siatkowych (drugia roznica) wzgledem amplitudy
  let rough = 0;
  for (let j = 20; j < ny - 20; j++) for (let i = 20; i < nx - 20; i++) {
    const q = i + j * nx;
    rough = Math.max(rough, Math.abs(s.ez[q + 1] - 2 * s.ez[q] + s.ez[q - 1]));
  }
  return { base, underMetal, worst, ratio: worst / base, settled, settleRatio: settled / base, rough };
}

function peak(s) {
  let mx = 0;
  for (let p = 0; p < s.n; p++) { const v = Math.hypot(s.ez[p], s.hx[p], s.hy[p]); if (v > mx) mx = v; }
  return mx;
}

const oldR = run('old');
const newR = run('new');
const f2 = (x) => x.toFixed(2);
console.log(`stan ustalony (amplituda ~1)            : ${f2(oldR.base)}`);
console.log(`--- stare zachowanie (tylko wspolczynniki)`);
console.log(`  pod metalem: ${f2(oldR.underMetal)}   transient: ${f2(oldR.worst)} (x${f2(oldR.ratio)})   po 600 krokach: ${f2(oldR.settled)} (x${f2(oldR.settleRatio)})`);
console.log(`--- nowe (PEC zeruje pola, dielektryk zachowuje D)`);
console.log(`  pod metalem: ${f2(newR.underMetal)}   transient: ${f2(newR.worst)} (x${f2(newR.ratio)})   po 600 krokach: ${f2(newR.settled)} (x${f2(newR.settleRatio)}), szorstkosc ${f2(newR.rough)}`);
const ok = newR.settleRatio < 1.3 && newR.worst < 3.5 && oldR.settleRatio > 3;
console.log(ok ? 'PASS: brak uwolnienia zamrozonych pol' : 'FAIL: nadal wybucha');
process.exit(ok ? 0 : 1);
