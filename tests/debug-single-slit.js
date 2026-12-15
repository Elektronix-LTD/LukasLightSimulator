// Test: czy przy JEDNEJ szczelinie (przegroda bez dodatkowego obiektu) modulacja prążków spada?
import { buildPreset } from '../js/ui/scene.js';
import { buildGridMaterialMap } from '../js/physics/grid.js';
import { FDTD2D } from '../js/physics/fdtd2d.js';
import { PlaneWaveTFSF } from '../js/physics/sources.js';

const lam = 550e-9, N = 20;
const dx = lam / N;

/** ekran PEC z listy szczelin (jak w presetach) */
function screenScene(slits) {
  const W = 26 * lam, H = 16 * lam;
  const nx = Math.round(W / dx), ny = Math.round(H / dx);
  const sx = 9 * lam, th = 1.2 * lam;
  const objs = [];
  const sorted = [...slits].sort((a, b) => a.y - b.y);
  let cur = 0, k = 0;
  const rects = [];
  for (const s of sorted) {
    const a = s.y - s.w / 2, b = s.y + s.w / 2;
    if (a > cur) rects.push([cur, a]);
    cur = Math.max(cur, b);
  }
  if (cur < H) rects.push([cur, H]);
  for (const [a, b] of rects) objs.push({ id: 'slab_' + (k++), type: 'rect', x: sx, y: (a + b) / 2, w: th, h: b - a, rot: 0, z: 0, d: 1, name: 'ekran', material: { id: 'pec', exprs: {} } });
  return { domain: { W: nx * dx, H: ny * dx }, lambda: lam, background: { id: 'vacuum' }, objects: objs };
}

function measure(scene, label) {
  const nx = Math.round(scene.domain.W / dx), ny = Math.round(scene.domain.H / dx);
  const g = buildGridMaterialMap(scene, nx, ny, { useDispersion: true, samples: 3 });
  const s = new FDTD2D({ nx, ny, pol: 'TMz', pml: { npml: 12, m: 3, kappaMax: 5, alphaMax: 0.05, R0: 1e-7 } });
  s.setMaterials(g);
  if (g.dispGroups.length) s.buildDispersion(g.dispGroups);
  const m = 2 * lam;
  s.addSource(new PlaneWaveTFSF({ box: { i0: Math.round(m / dx), i1: nx - Math.round(m / dx), j0: Math.round(m / dx), j1: ny - Math.round(m / dx) }, angle: 0, wave: { type: 'cw', f: dx / lam, amp: 1 }, pol: 'TMz' }));
  s.step(1200);
  // DFT wzdłuż linii (x=16λ), potem ODEJMUJEMY falę padającą -> czyste pole rozproszone
  const ny2 = ny, reA = new Float64Array(ny2), imA = new Float64Array(ny2);
  const perStep = Math.round((1 / (dx / lam)) / s.dt);
  const ii = Math.round(16 * N);
  for (let k = 0; k < perStep * 2; k++) {
    s.step(1);
    const ph = -2 * Math.PI * (dx / lam) * s.t;
    const c = Math.cos(ph), sn = Math.sin(ph);
    for (let j = 0; j < ny2; j++) { const v = s.ez[ii + j * nx]; reA[j] += v * c; imA[j] += v * sn; }
  }
  const cnt = perStep * 2;
  const kk = 2 * Math.PI / N;   // k w jednostkach 1/komórkę
  const per = [];
  for (let j = 0; j < ny2; j++) {
    const re = (2 / cnt) * reA[j], im = (2 / cnt) * imA[j];
    const phi = -kk * 16 * N;          // faza fali padającej (θ=0, vp≈1)
    const incRe = Math.sin(phi) * 1, incIm = -Math.cos(phi) * 1;  // -i·A·e^{iφ}
    per.push((re - incRe) ** 2 + (im - incIm) ** 2);
  }
  const per0 = [];
  const i = Math.round(16 * N);
  for (let j = 0; j < ny; j++) per.push(s.ez[i + j * nx] ** 2);
  // modulacja: RMS(I - smooth(I)) / mean(I), wygładzanie ~λ/2
  const win = Math.round(N / 2);
  const sm = per.map((_, j) => {
    let a = 0, c = 0;
    for (let q = -win; q <= win; q++) { const jj = j + q; if (jj >= 0 && jj < ny) { a += per[jj]; c++; } }
    return a / c;
  });
  let num = 0, den = 0, mean = 0;
  for (let j = 0; j < ny; j++) { num += (per[j] - sm[j]) ** 2; mean += per[j]; }
  mean /= ny;
  const mod = Math.sqrt(num / ny) / Math.max(mean, 1e-12);
  // widoczność klasyczna (max-min)/(max+min) — dla porównania
  const mx = Math.max(...per), mn = Math.min(...per);
  console.log(`${label.padEnd(24)} modulacja=${mod.toFixed(3)}  V=(max-min)/(max+min)=${((mx - mn) / (mx + mn)).toFixed(3)}  max=${mx.toFixed(3)}`);
  return mod;
}

const H = 16 * lam;
const y1 = H / 2 - 0.8 * lam, y2 = H / 2 + 0.8 * lam;
const two = buildPreset('young', lam);
measure({ domain: { W: two.domain.W, H: two.domain.H }, lambda: lam, background: { id: 'vacuum' },
  objects: [{ id: 'a', type: 'rect', x: 9 * lam, y: (0 + (y1 - 0.4 * lam)) / 2, w: 1.2 * lam, h: y1 - 0.4 * lam, rot: 0, material: { id: 'pec', exprs: {} } },
            { id: 'b', type: 'rect', x: 9 * lam, y: (y1 + 0.4 * lam + y2 - 0.4 * lam) / 2, w: 1.2 * lam, h: (y2 - 0.4 * lam) - (y1 + 0.4 * lam), rot: 0, material: { id: 'pec', exprs: {} } },
            { id: 'c', type: 'rect', x: 9 * lam, y: ((y2 + 0.4 * lam) + H) / 2, w: 1.2 * lam, h: H - (y2 + 0.4 * lam), rot: 0, material: { id: 'pec', exprs: {} } }] }, '2 szczeliny (PEC)');

measure(screenScene([{ y: y1, w: 0.8 * lam }]), '1 szczelina (przegroda)');
