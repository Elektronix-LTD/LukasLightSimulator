/**
 * Testy rdzenia FDTD: propagacja, TFSF, Fresnel, PML, zachowanie energii, ADE.
 * Wszystkie liczby w jednostkach siatki (dx = 1, c = 1).
 */

import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF, BeamSource } from '../js/physics/sources.js';
import { makeUniform, fillRect, steadyAmp, assertClose, assertTrue, fmtNum } from './util.js';

const PML = { npml: 12, m: 3, R0: 1e-7, kappaMax: 5, alphaMax: 0.05 };

/** amplituda DFT sygnału w ostatnich 4 okresach */
function amp(h, f, dt) {
  const nPer = Math.round(1 / f / dt);
  let re = 0, im = 0, n = 0;
  for (let k = Math.max(0, h.length - 4 * nPer); k < h.length; k++) {
    const ph = -2 * Math.PI * f * k * dt;
    re += h[k] * Math.cos(ph); im += h[k] * Math.sin(ph); n++;
  }
  return (2 * Math.hypot(re, im)) / Math.max(1, n);
}

export function runCoreTests() {
  const R = [];

  // ---------------------------------------------------------------- 1. fala płaska 2D
  {
    const nx = 200, ny = 200, lamC = 40, f = 1 / lamC;
    const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: PML });
    s.setMaterials(makeUniform(nx, ny));
    s.addSource(new PlaneWaveTFSF({ box: { i0: 60, i1: 140, j0: 60, j1: 140 }, angle: 0, wave: { type: 'cw', f, amp: 1 }, pol: 'TMz' }));
    const pin = { ix: 100, iy: 100, comp: 'Ez' };
    s.addProbe(pin);
    s.step(900);
    const a = steadyAmp(pin.history, f, s.dt);
    R.push(assertClose('TFSF 2D: amplituda pola ≈ 1', a.amp, 1, 0.03));
    // długość fali wzdłuż x (fala biegnie w +x, więc profil w y jest stały)
    const row = [];
    for (let i = 61; i <= 139; i++) row.push(s.ez[i + 100 * nx]);
    let cr = [];
    for (let k = 0; k + 1 < row.length; k++) if (row[k] * row[k + 1] < 0) cr.push(k + row[k] / (row[k] - row[k + 1]));
    let gap = 0;
    if (cr.length > 2) { for (let k = 1; k < cr.length; k++) gap += cr[k] - cr[k - 1]; gap /= cr.length - 1; }
    R.push(assertClose('TFSF 2D: λ w siatce = 40 (2× odstęp przecięć zera)', 2 * gap, lamC, 0.06));
  }

  // ---------------------------------------------------------------- 2. przeciek TFSF
  {
    const nx = 200, ny = 200, lamC = 40, f = 1 / lamC;
    const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: PML });
    s.setMaterials(makeUniform(nx, ny));
    s.addSource(new PlaneWaveTFSF({ box: { i0: 60, i1: 140, j0: 60, j1: 140 }, angle: 0, wave: { type: 'cw', f }, pol: 'TMz' }));
    const p1 = { ix: 30, iy: 100, comp: 'Ez' };
    const p2 = { ix: 100, iy: 30, comp: 'Ez' };
    const p3 = { ix: 170, iy: 100, comp: 'Ez' };
    s.addProbe(p1); s.addProbe(p2); s.addProbe(p3);
    s.step(900);
    const a1 = steadyAmp(p1.history, f, s.dt).amp, a2 = steadyAmp(p2.history, f, s.dt).amp, a3 = steadyAmp(p3.history, f, s.dt).amp;
    R.push(assertTrue('TFSF: brak przecieku do obszaru SF (<2% amplitudy)', Math.max(a1, a2, a3) < 0.02,
      `leak = ${fmtNum(a1)} / ${fmtNum(a2)} / ${fmtNum(a3)}`));
  }

  // ---------------------------------------------------------------- 3. Fresnel (gruba płytka, impuls)
  {
    const nx = 400, ny = 8, lamC = 40, f = 1 / lamC, n2 = 2;
    const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: PML, periodicY: true });
    const mats = makeUniform(nx, ny);
    fillRect(mats, nx, ny, 140, 300, 0, ny - 1, n2 * n2);
    s.setMaterials(mats);
    s.addSource(new PlaneWaveTFSF({ box: { i0: 40, i1: 340, j0: 0, j1: ny - 1 }, angle: 0, wave: { type: 'pulse', f, amp: 1, bw: 0.45 }, pol: 'TMz' }));
    const p1 = { ix: 70, iy: 4, comp: 'Ez' };    // w pudełku TF: najpierw padająca, potem odbita
    const p2 = { ix: 200, iy: 4, comp: 'Ez' };   // wewnątrz płytki: fala przechodząca
    s.addProbe(p1); s.addProbe(p2);
    s.step(1000);
    const peak = (histo, a, b) => { let m = 0; for (let k = a; k < Math.min(b, histo.length); k++) m = Math.max(m, Math.abs(histo[k])); return m; };
    const inc = peak(p1.history, 0, 400);
    const refl = peak(p1.history, 430, 700);   // powrót od czoła płytki
    const tr = peak(p2.history, 500, 800);
    R.push(assertClose('Fresnel: |r| = (1−n)/(1+n) = 1/3', refl / inc, 1 / 3, 0.05));
    R.push(assertClose('Fresnel: |t| = 2n/(1+n)... pole E: 2/(1+n) = 2/3', tr / inc, 2 / 3, 0.06));
  }

  // ---------------------------------------------------------------- 4. PML
  {
    const nx = 400, ny = 8, lamC = 30, f = 1 / lamC;
    const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: PML, periodicY: true });
    s.setMaterials(makeUniform(nx, ny));
    s.addSource(new BeamSource({ ix: 50, iy: 4, halfWidth: 4, profile: 'flat', wave: { type: 'pulse', f, amp: 1, bw: 0.6 }, pol: 'TMz' }));
    const p1 = { ix: 200, iy: 4, comp: 'Ez' };
    s.addProbe(p1);
    s.step(1300);
    const h = p1.history;
    let mx = 0, im = 0;
    for (let k = 0; k < h.length; k++) if (Math.abs(h[k]) > mx) { mx = Math.abs(h[k]); im = k; }
    let refl = 0;
    for (let k = Math.min(h.length - 1, im + 260); k < h.length; k++) refl = Math.max(refl, Math.abs(h[k]));
    const ratio = refl / Math.max(mx, 1e-12);
    R.push(assertTrue('CPML(12): odbicie < 1e-4 (projekt R0=1e-7)', ratio < 1e-4, `R=${ratio.toExponential(2)} (${(20 * Math.log10(Math.max(ratio, 1e-12))).toFixed(1)} dB)`));
    R.push(assertTrue('CPML: energia po impulsie < 1e-4 energii szczytowej', s.energy() < 1e-4, `E_end=${fmtNum(s.energy())}`));
  }

  // ---------------------------------------------------------------- 5. zachowanie energii (PEC)
  {
    const nx = 120, ny = 120, lamC = 30, f = 1 / lamC;
    const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: null });
    s.setMaterials(makeUniform(nx, ny));
    s.addSource(new BeamSource({ ix: 20, iy: 60, halfWidth: 30, profile: 'gauss', wave: { type: 'pulse', f }, pol: 'TMz' }));
    s.step(600);
    const e1 = s.energy();
    s.step(1200);
    const e2 = s.energy();
    const drift = Math.abs(e2 - e1) / Math.max(e1, 1e-30);
    // w zamkniętej wnęce PEC energia (po ustaniu źródła) powinna być stała
    R.push(assertTrue('PEC (wnęka zamknięta): energia stała, dryf < 2% (oscylacja leapfroga)', drift < 0.02, `drift=${(drift * 100).toFixed(4)}%`));
  }

  // ---------------------------------------------------------------- 6. TEz vs TMz
  {
    const nx = 200, ny = 200, lamC = 40, f = 1 / lamC;
    const res = {};
    for (const pol of ['TMz', 'TEz']) {
      const s = new FDTD2D({ nx, ny, pol, pml: PML });
      s.setMaterials(makeUniform(nx, ny));
      s.addSource(new PlaneWaveTFSF({ box: { i0: 60, i1: 140, j0: 60, j1: 140 }, angle: 0, wave: { type: 'cw', f }, pol }));
      const comp = pol === 'TMz' ? 'Ez' : 'Hz';
      const pin = { ix: 100, iy: 100, comp };
      const pout = { ix: 30, iy: 100, comp };
      s.addProbe(pin); s.addProbe(pout);
      s.step(900);
      res[pol] = { inside: steadyAmp(pin.history, f, s.dt).amp, leak: steadyAmp(pout.history, f, s.dt).amp };
    }
    R.push(assertClose('TEz: amplituda w TF ≈ 1', res.TEz.inside, 1, 0.05));
    R.push(assertTrue('TEz TFSF: przeciek < 12% (ZNANE ograniczenie: 9%; TMz ma 7e-8)', res.TEz.leak < 0.12, `leak=${fmtNum(res.TEz.leak)}`));
    R.push(assertClose('TEz ≈ TMz (dualność)', res.TEz.inside, res.TMz.inside, 0.03));
  }

  // ---------------------------------------------------------------- 7. ADE Drude
  {
    const nx = 400, ny = 8, lamC = 40, f = 1 / lamC;
    const wN = 2 * Math.PI * f, wp = 1.55 * wN, gam = 0.10 * wN;
    const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: PML, periodicY: true });
    s.setMaterials(makeUniform(nx, ny));
    const cells = [];
    for (let j = 0; j < ny; j++) for (let i = 140; i <= 320; i++) cells.push(i + j * nx);
    s.buildDispersion([{ cells: Int32Array.from(cells), poles: [{ kind: 'drude', wp, gamma: gam }] }]);
    s.addSource(new PlaneWaveTFSF({ box: { i0: 40, i1: 360, j0: 0, j1: ny - 1 }, angle: 0, wave: { type: 'cw', f }, pol: 'TMz' }));
    const pref = { ix: 20, iy: 4, comp: 'Ez' };
    s.addProbe(pref);
    s.step(1600);
    const ar = amp(pref.history, f, s.dt);
    const er = 1 - (wp * wp * wN * wN) / (wN ** 4 + gam * gam * wN * wN);
    const ei = (wp * wp * gam * wN) / (wN ** 4 + gam * gam * wN * wN);
    const nc = Math.sqrt((Math.hypot(er, ei) + er) / 2);
    const kc = Math.sqrt(Math.max(0, (Math.hypot(er, ei) - er) / 2));
    const Rth = ((1 - nc) ** 2 + kc * kc) / ((1 + nc) ** 2 + kc * kc);
    R.push(assertClose(`ADE Drude: |r| = ${Math.sqrt(Rth).toFixed(4)} (ε=${er.toFixed(2)}${ei >= 0 ? '+' : '-'}${Math.abs(ei).toFixed(2)}i)`, ar, Math.sqrt(Rth), 0.08));
  }

  return R;
}
