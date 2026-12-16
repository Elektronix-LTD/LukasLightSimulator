/**
 * solver.worker.js — solver FDTD w Web Workerze (CPU). Main thread tylko rysuje.
 *
 * Protokół (main -> worker):
 *  build   {cfg, mats, dispGroups, sources, probes, dfts, warmup}
 *  run     {steps, display:{kind, comp}}
 *  reset   {}
 *  metrics {contour:{cx,cy,R,M}, inc:{amp,kx,ky,HxS,HyS,ExS,EyS}}
 *  probes  {}
 *  recycle {buf}
 * worker -> main:
 *  ready | frame {buf, step, t, energy, ms, steps} | metrics {...} | probes {...} | error
 */

import { FDTD2D } from '../physics/fdtd2d.js';
import { PlaneWaveTFSF, PointSource, BeamSource } from '../physics/sources.js';
import { ntff, circleContour } from '../physics/ntff.js';

let solver = null;
let frameBuf = null;
let recycleBuf = null;
let lastKind = 'Ez';
let lastComp = null;

function makeSource(spec) {
  if (spec.type === 'tfsf') return new PlaneWaveTFSF(spec);
  if (spec.type === 'point') return new PointSource(spec);
  if (spec.type === 'beam') return new BeamSource(spec);
  throw new Error('Nieznane źródło: ' + spec.type);
}

self.onmessage = (e) => {
  const msg = e.data;
  try {
    switch (msg.type) {
      case 'build': {
        const { cfg, mats, dispGroups, sources, probes, dfts, warmup } = msg;
        solver = new FDTD2D(cfg);
        solver.ieXX.set(mats.ieXX); solver.ieXY.set(mats.ieXY); solver.ieYY.set(mats.ieYY); solver.ieZZ.set(mats.ieZZ);
        solver.imXX.set(mats.imXX); solver.imXY.set(mats.imXY); solver.imYY.set(mats.imYY); solver.imZZ.set(mats.imZZ);
        if (dispGroups && dispGroups.length) solver.buildDispersion(dispGroups);
        if (mats.absCells && mats.absCells.length) solver.setAbsorber(mats.absCells, mats.absSigma, mats.absSigmaCells);
        if (dfts && dfts.length) solver.heatPeriod = Math.max(8, Math.round(1 / (dfts[0].f * solver.dt)));
        for (const s of sources || []) solver.addSource(makeSource(s));
        for (const p of probes || []) solver.addProbe({ ix: p.ix, iy: p.iy, comp: p.comp, name: p.name });
        for (const d of dfts || []) solver.addDFT(d.comp, d.f, d.label, d.w ?? 1);
        solver.dftWarmup = warmup || 0;
        frameBuf = null;
        self.postMessage({ type: 'built', nx: solver.nx, ny: solver.ny, dt: solver.dt, n: solver.n });
        break;
      }
      case 'run': {
        if (!solver) throw new Error('Solver nie zainicjalizowany');
        const kind = msg.display?.kind || lastKind;
        const comp = msg.display?.comp || lastComp;
        lastKind = kind; lastComp = comp;
        // srednia |E|^2 liczymy tylko gdy jest pokazywana (1 petla na krok)
        if (kind === 'intensityAvg') solver.setIntensityAverage(true, solver.sources.find((x) => x.f)?.f || 0.05);
        else if (solver.avgIntensity) solver.setIntensityAverage(false);
        const t0 = performance.now();
        solver.step(msg.steps || 1);
        const dtms = performance.now() - t0;
        const buf = recycleBuf && recycleBuf.length === solver.n ? recycleBuf : new Float32Array(solver.n);
        recycleBuf = null;
        solver.computeDisplay(kind, buf, { comp });
        self.postMessage({
          type: 'frame', buf, step: solver.stepCount, t: solver.t,
          energy: kind === 'energy' ? 0 : solver.energy(),
          ms: dtms, steps: msg.steps || 1, dt: solver.dt,
        }, [buf.buffer]);
        frameBuf = null;
        break;
      }
      case 'mapDft': {
        // pełna mapa amplitudy DFT (do sumowania wielu λ na main threadzie)
        if (!solver) break;
        const buf = new Float32Array(solver.n);
        solver.computeDisplay(msg.kind || 'dftAmp', buf, { comp: msg.comp || (solver.pol === 'TMz' ? 'Ez' : 'Hz') });
        self.postMessage({ type: 'mapDft', buf, nx: solver.nx, ny: solver.ny, dftCount: solver.dfts[0] ? solver.dfts[0].count : 0 }, [buf.buffer]);
        break;
      }
      case 'heat':
        if (solver) self.postMessage({ type: 'heat', h: solver.heat });
        break;
      case 'patchMats': {
        // zmiana materialu w prostokacie bez resetu pol (przeciaganie obiektow)
        if (!solver) break;
        const p = msg.patch;
        const needFull = !!(p.disp && p.disp.length);   // ADE: listy komorek trzeba przebudowac
        if (!needFull) solver.patchMaterials(p);
        self.postMessage({ type: 'patched', needFull, n: p.cells ? p.cells.length : 0 });
        break;
      }
      case 'recycle':
        recycleBuf = msg.buf;
        break;
      case 'reset':
        if (solver) solver.reset();
        break;
      case 'probesUpdate': {
        // aktualizacja pozycji sond bez resetu pol (dodanie/przesuniecie/usuniecie)
        if (!solver) break;
        const list = msg.probes || [];
        if (list.length === solver.probes.length) {
          solver.probes.forEach((pr, k) => {
            const q = list[k];
            pr.ix = q.ix; pr.iy = q.iy; pr.comp = q.comp || pr.comp; pr.name = q.name || pr.name;
          });
        } else {
          solver.probes = list.map((q) => ({ ix: q.ix, iy: q.iy, comp: q.comp || 'Ez', name: q.name || 'sonda', history: [] }));
        }
        self.postMessage({ type: 'probesUpdated', n: solver.probes.length });
        break;
      }
      case 'probes': {
        if (!solver) break;
        const out = solver.probes.map((p) => ({ comp: p.comp, ix: p.ix, iy: p.iy, name: p.name, history: p.history.slice(-4096) }));
        self.postMessage({ type: 'probes', probes: out, dt: solver.dt, step: solver.stepCount });
        break;
      }
      case 'metrics': {
        if (!solver) throw new Error('brak solvera');
        const { contour, inc } = msg;
        const dfts = {};
        for (const d of solver.dfts) dfts[d.comp] = d;
        const k = inc.k;
        const pts = circleContour(contour.cx, contour.cy, contour.R, contour.M || 240);
        const res = ntff({ pol: solver.pol, nx: solver.nx, ny: solver.ny, k, contour: pts, dft: dfts, inc, samples: solver.dfts[0] ? solver.dfts[0].count : 1 });
        self.postMessage({ type: 'metrics', res: { sigma: res.sigmaFlux, sigmaFar: res.sigmaFar, consistency: res.consistency, pattern: res.dsigma, phi: res.phiDeg } });
        break;
      }
      case 'sampleLine': {
        if (!solver) break;
        const { id, p0, p1, n = 180, comp } = msg;
        const d = solver.dfts.find((x) => x.comp === (comp || (solver.pol === 'TMz' ? 'Ez' : 'Hz')));
        const useDFT = !!(d && d.count > 30);
        const interp = (arr, x, y) => {
          const x0 = Math.floor(x), y0 = Math.floor(y);
          const fx = x - x0, fy = y - y0;
          const i0 = Math.max(0, Math.min(solver.nx - 1, x0)), i1 = Math.max(0, Math.min(solver.nx - 1, x0 + 1));
          const j0 = Math.max(0, Math.min(solver.ny - 1, y0)), j1 = Math.max(0, Math.min(solver.ny - 1, y0 + 1));
          const nx = solver.nx;
          return (arr[i0 + j0 * nx] * (1 - fx) + arr[i1 + j0 * nx] * fx) * (1 - fy)
               + (arr[i0 + j1 * nx] * (1 - fx) + arr[i1 + j1 * nx] * fx) * fy;
        };
        const F = solver.pol === 'TMz' ? solver.ez : solver.hz;
        const I = new Float32Array(n), A = new Float32Array(n);
        for (let k = 0; k < n; k++) {
          const t = k / (n - 1);
          const x = p0[0] + (p1[0] - p0[0]) * t, y = p0[1] + (p1[1] - p0[1]) * t;
          let v;
          if (useDFT) {
            const re = interp(d.re, x, y), im = interp(d.im, x, y);
            const ph = 2 / d.count;
            v = (re * re + im * im) * ph * ph;
          } else { const e = interp(F, x, y); v = e * e; }
          I[k] = v; A[k] = Math.sqrt(v);
        }
        let mx = 0, mn = Infinity;
        for (let k = 0; k < n; k++) { if (I[k] > mx) mx = I[k]; if (I[k] < mn) mn = I[k]; }
        if (!isFinite(mn)) mn = 0;
        const vis = (mx + mn) > 1e-30 ? (mx - mn) / (mx + mn) : 0;
        self.postMessage({ type: 'lineProfile', id, I, A, vis, max: mx, useDFT, n });
        break;
      }
      case 'fieldSnapshot': {
        // pełna mapa DFT (re/im) do eksportu CSV
        if (!solver) break;
        const d = solver.dfts.find((x) => x.comp === msg.comp) || solver.dfts[0];
        self.postMessage({ type: 'snapshot', re: Array.from(d.re), im: Array.from(d.im), nx: solver.nx, ny: solver.ny });
        break;
      }
      default: break;
    }
  } catch (err) {
    self.postMessage({ type: 'error', message: err.message, stack: err.stack });
  }
};

self.postMessage({ type: 'ready' });
