// Diagnostyka A/B płaszcza Pendry'ego: ten sam kontur NTFF dla obu przypadków?
// Uruchomienie: node tests/debug-ab.js [cellsPerLambda]
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';
import { buildGridMaterialMap } from '../js/physics/grid.js';
import { buildPreset } from '../js/ui/scene.js';
import { ntff, circleContour } from '../js/physics/ntff.js';
import { bounds } from '../js/physics/geometry.js';

const N = Number(process.argv[2] || 20);
const lam = 550e-9;
const sc = buildPreset('pendry', lam);
const dx = lam / N;
const nx = Math.round(sc.domain.W / dx), ny = Math.round(sc.domain.H / dx);
sc.domain.W = nx * dx; sc.domain.H = ny * dx;

function run(withCloak) {
  const scene = { ...sc, objects: sc.objects.map((o) => ({ ...o, hidden: o.cloak ? !withCloak : o.hidden })) };
  const mats = buildGridMaterialMap(scene, nx, ny, { useDispersion: true, samples: 4 });
  // dt jak w app.rebuild(): materialy eps<1 wymagaja mniejszego kroku (inaczej wybuch)
  // dokladnie jak app.rebuild(): licza sie tez skladowe xx/yy (tensory plaszcza)
  let minEps = 1, minMu = 1;
  for (let p = 0; p < mats.ieZZ.length; p += 3) {
    const e = 1 / mats.ieZZ[p]; if (e > 1e-3 && e < minEps) minEps = e;
    const ex = 1 / mats.ieXX[p], ey = 1 / mats.ieYY[p];
    if (ex > 1e-3 && ex < minEps) minEps = ex;
    if (ey > 1e-3 && ey < minEps) minEps = ey;
    const m = 1 / mats.imZZ[p]; if (m > 1e-3 && m < minMu) minMu = m;
    const mx = 1 / mats.imXX[p];
    if (mx > 1e-3 && mx < minMu) minMu = mx;
  }
  const dtScale = Math.max(0.08, Math.min(1, Math.sqrt(Math.max(1e-6, minEps * minMu))));
  const s = new FDTD2D({ nx, ny, pol: 'TMz', dt: 0.99 / Math.SQRT2 * dtScale, pml: { npml: 12, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
  s.setMaterials(mats);
  if (mats.absCells.length) s.setAbsorber(mats.absCells, mats.absSigma, mats.absSigmaCells);
  const m2 = 2.2 * N;
  const src = new PlaneWaveTFSF({ box: { i0: m2, i1: nx - m2, j0: m2, j1: ny - m2 }, angle: 0, wave: { type: 'cw', f: dx / lam, amp: 1 }, pol: 'TMz' });
  s.addSource(src);
  s.addDFT('Ez', dx / lam); s.addDFT('Hx', dx / lam); s.addDFT('Hy', dx / lam);
  const per = Math.round(1 / ((dx / lam) * s.dt));
  s.step(Math.max(18 * per, Math.round(1.9 * Math.max(nx, ny) / s.dt)));
  const dfts = {}; for (const d of s.dfts) dfts[d.comp] = d;
  return { s, mats, dfts };
}

const a = run(true), b = run(false);

const inc = () => ({
  k: 2 * Math.PI / N,   // 2*pi/lambda_cells
  amp: 1, kx: 1, ky: 0, HxS: 0, HyS: -1, ExS: 0, EyS: 1,
});

// kontur: z obu przypadków bierzemy ten sam (z płaszczem)
const bb = (scene, skipHidden) => {
  let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
  for (const o of scene.objects) {
    if (o.hidden || o.isScreen) continue;
    const q = bounds(o);
    minx = Math.min(minx, q.minx); miny = Math.min(miny, q.miny); maxx = Math.max(maxx, q.maxx); maxy = Math.max(maxy, q.maxy);
  }
  return { minx, miny, maxx, maxy };
};

const contourOf = (bbs, extra = 6) => {
  const cx = (bbs.minx + bbs.maxx) / 2 / dx, cy = (bbs.miny + bbs.maxy) / 2 / dx;
  const R = Math.hypot((bbs.maxx - bbs.minx) / 2 / dx, (bbs.maxy - bbs.miny) / 2 / dx) + extra;
  return { cx, cy, R: Math.min(R, Math.min(nx, ny) / 2 - 3) };
};

const withB = bb(sc, false);
const bareB = bb(sc.objects.filter((o) => !o.cloak).length ? { objects: sc.objects.filter((o) => !o.cloak) } : sc, false);
const cShared = contourOf(withB);
const cOwn = contourOf(bareB);

const sigma = (runX, c) => {
  const pts = circleContour(c.cx, c.cy, c.R, 240);
  const r = ntff({ pol: 'TMz', nx, ny, k: 2 * Math.PI / N, contour: pts, dft: runX.dfts, inc: inc(), samples: runX.dfts.Ez.count });
  return { flux: r.sigmaFlux / N, far: r.sigmaFar / N, cons: r.consistency };
};

const aOwn = sigma(a, cShared);   // płaszcz, kontur własny = współdzielony
const bOwn = sigma(b, cOwn);       // bez płaszcza, kontur własny (mały)
const bShared = sigma(b, cShared); // bez płaszcza, TEN SAM duży kontur

const db = (x, y) => (10 * Math.log10(x / y)).toFixed(2) + ' dB';
console.log(`N=${N} komórek/lambda, siatka ${nx}x${ny}, dt=${a.s.dt.toFixed(3)}`);
console.log(`kontur wspólny: R=${(cShared.R/N).toFixed(2)}λ  |  kontur "własny" bez płaszcza: R=${(cOwn.R/N).toFixed(2)}λ`);
console.log(`z płaszczem (kontur wspólny) : σ=${aOwn.flux.toFixed(2)}λ  (NTFF ${aOwn.cons.toFixed(2)})`);
console.log(`bez płaszcza (kontur własny) : σ=${bOwn.flux.toFixed(2)}λ  (NTFF ${bOwn.cons.toFixed(2)})  -> A/B = ${db(aOwn.flux, bOwn.flux)}`);
console.log(`bez płaszcza (kontur wspólny): σ=${bShared.flux.toFixed(2)}λ  (NTFF ${bShared.cons.toFixed(2)})  -> A/B = ${db(aOwn.flux, bShared.flux)}`);
