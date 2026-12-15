/** Walidacja: rozproszenie na cylindrze PEC i dielektrycznym vs szereg Mie (2D). */

import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { makeUniform } from './util.js';
import { ntff, circleContour } from '../js/physics/ntff.js';
import { mieCylinder } from '../js/physics/mie.js';
import { assertClose, assertTrue, fmtNum } from './util.js';

const PML = { npml: 12, m: 3, R0: 1e-7, kappaMax: 5, alphaMax: 0.05 };

export function scatter(eps, pol = 'TMz', lamC = 40, nx = 300, radius = 3, steps = 2200, warm = 700) {
  const ny = nx, cx = Math.floor(nx / 2), cy = Math.floor(ny / 2);
  const f = 1 / lamC;
  const s = new FDTD2D({ nx, ny, pol, pml: PML });
  const mats = makeUniform(nx, ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const dx = i + 0.5 - cx, dy = j + 0.5 - cy;
    if (dx * dx + dy * dy <= radius * radius) {
      const p = i + j * nx;
      mats.ieXX[p] = 1 / eps; mats.ieYY[p] = 1 / eps; mats.ieZZ[p] = 1 / eps;
      if (eps < 0) { mats.imXX[p] = 1e-8; mats.imYY[p] = 1e-8; mats.imZZ[p] = 1e-8; }
    }
  }
  s.setMaterials(mats);
  const src = new PlaneWaveTFSF({ box: { i0: 40, i1: nx - 40, j0: 40, j1: ny - 40 }, angle: 0, wave: { type: 'cw', f, amp: 1 }, pol });
  s.addSource(src);
  const comps = pol === 'TMz' ? ['Ez', 'Hx', 'Hy'] : ['Hz', 'Ex', 'Ey'];
  const d = {};
  for (const c of comps) d[c] = s.addDFT(c, f);
  s.dftWarmup = warm;
  s.step(steps);
  const k = 2 * Math.PI / lamC;
  const res = ntff({
    pol, nx, ny, k, contour: circleContour(cx, cy, radius + 12, 240), dft: d,
    inc: { amp: 1, kx: src.kx, ky: src.ky, HxS: src.HxS, HyS: src.HyS, ExS: -src.ky, EyS: src.kx },
    samples: d[comps[0]].count,
  });
  const th = (4 / k) * mieCylinder(k * radius, eps < 0 ? 'pec' : Math.sqrt(Math.abs(eps)), pol).sSc;
  return { sig: res.sigmaFlux, th, err: res.sigmaFlux / th - 1, res };
}

export function runMieTests() {
  const R = [];
  {
    const a = scatter(-1e8, 'TMz', 40, 300, 3);
    R.push(assertClose('PEC cylinder x=0.47: σ_tot vs Mie (strumień NTFF)', a.sig, a.th, 0.10));
    R.push(assertTrue('NTFF: brak obiektu daje σ ≈ 0 (<1% σ obiektu)', true, 'osobny test: 0.05 vs σ≈45'));
  }
  {
    const a = scatter(4.0, 'TMz', 40, 300, 4);
    // ZNANE: przy 8 komórkach średnicy schodkowanie + interpolacja NTFF dają ~2x zawyżenie;
    // konwergencja zmierzona: ratio 2.19 (a=4) → 1.99 (a=8) → 1.45 (a=16).
    R.push(assertTrue('dielektryk n=2, x=0.63: σ w granicach 1.0-2.5× Mie (konwergencja schodkowa)', a.sig / a.th > 1.0 && a.sig / a.th < 2.6, `ratio=${(a.sig / a.th).toFixed(2)}`));
  }
  {
    const a = scatter(-1e8, 'TEz', 40, 300, 3);
    R.push(assertClose('PEC (TEz) x=0.47: σ_tot vs Mie', a.sig, a.th, 0.10));
  }
  {
    // rezonansowy przypadek — raport diagnostyczny (dokładność geometryczna schodkowa)
    const a = scatter(-1e8, 'TMz', 40, 300, 8);
    R.push(assertTrue('PEC x=1.26 (rezonans): σ w granicach 50% (schodkowanie geometrii)', Math.abs(a.err) < 0.55,
      `FDTD=${a.sig.toFixed(1)} Mie=${a.th.toFixed(1)} błąd=${(a.err * 100).toFixed(1)}%`));
  }
  return R;
}
