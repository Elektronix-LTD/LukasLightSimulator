/**
 * grid.js — budowa mapy materiałowej na siatce Yee z sceny 2D.
 *
 * Trzy rzeczy, które muszą być zrobione dobrze, bo inaczej cała symulacja kłamie:
 *
 * 1) SUBPIKSELOWE UŚREDNIANIE (Farjadpour et al., Opt. Lett. 31, 2972 (2006)):
 *    dla komórki przecinanej przez granicę ośrodków liczymy próbki (4x4), z nich
 *    średnią arytmetyczną eps_a i harmoniczną eps_h, a z gradientu pola eps_a
 *    estymujemy normalną do granicy n. Tensor efektywny:
 *        eps = eps_h n⊗n + eps_a (I - n⊗n)
 *    To daje poprawną granicę dla dowolnie zorientowanych interfejsów
 *    (harmoniczna w kierunku normalnym = warunki ciągłości D_n; arytmetyczna
 *    stycznie = ciągłość E_t). Bez tego mamy schodkowanie i fałszywe rozpraszanie.
 *
 * 2) ANIZOTROPIA: pełny tensor 2x2 + eps_zz. Płaszcz Pendry'ego w TMz wymaga
 *    mu_rr != mu_phiphi, co w kartezjańskich daje pełny 2x2 — nie da się tego
 *    obsłużyć "skalarnym mu".
 *
 * 3) DYSFERSJA: komórki z biegunami ADE trafiają na listę rzadką (Int32Array).
 *    Pętla ADE chodzi tylko po nich, nie po całej domenie.
 */

import { contains, toLocal, bounds } from './geometry.js';
import { compileExpr } from '../core/expr.js';
import { epsModel, polesOf, MAT_BY_ID } from '../materials/library.js';
import { CODATA } from '../core/constants.js';

/** Współczynnik konwersji sigma -> biegun Drude: sigma = eps0 wp^2/gamma. */
export function sigmaToDrude(sigma, tau = 1e-16) {
  const gamma = 1 / tau;
  const wp = Math.sqrt((sigma * gamma) / CODATA.eps0);
  return { kind: 'drude', wp, gamma };
}

export function buildGridMaterialMap(scene, nx, ny, opts = {}) {
  const W = scene.domain.W, H = scene.domain.H;
  const dx = W / nx, dy = H / ny;
  const lam = scene.lambda;
  const useDisp = opts.useDispersion !== false;   // false = globalny wyłącznik ADE
  const n = nx * ny;

  const objects = [];
  for (const o of scene.objects) {
    if (o.hidden) continue;
    for (const e of (o.array ? expand(o) : [o])) objects.push(e);
  }

  const exprs = objects.map((o) => prepareMaterial(o, lam));

  // Indeks przestrzenny obiektów. Bez tego pełna mapa robiła
  // O(komórki × próbki × obiekty): kryształ fotoniczny (81 prętów, 600k
  // komórek) budował się ~48 s, zanim cokolwiek się pokazało.
  const boxes = objects.map((o) => bounds(o));
  const CS = 16;   // komórek na kubełek indeksu
  const gx = Math.max(1, Math.ceil(nx / CS));
  const gy = Math.max(1, Math.ceil(ny / CS));
  const buckets = Array.from({ length: gx * gy }, () => []);
  for (let k = 0; k < objects.length; k++) {
    if (objects[k].__tensor) continue;   // tensory mają osobną ścieżkę
    const bb = boxes[k];
    const bx0 = Math.max(0, Math.floor(bb.minx / (CS * dx)));
    const bx1 = Math.min(gx - 1, Math.floor(bb.maxx / (CS * dx)));
    const by0 = Math.max(0, Math.floor(bb.miny / (CS * dy)));
    const by1 = Math.min(gy - 1, Math.floor(bb.maxy / (CS * dy)));
    for (let by = by0; by <= by1; by++) {
      for (let bx = bx0; bx <= bx1; bx++) buckets[by * gx + bx].push(k);
    }
  }

  // ---- próbkowanie komórek ------------------------------------------------
  const epsA = new Float32Array(n), epsH = new Float32Array(n);
  const muA = new Float32Array(n), muH = new Float32Array(n);
  const cov = new Float32Array(n);
  const matOf = new Int32Array(n).fill(-1);
  const tensorCells = new Int32Array(n).fill(-1); // -1: brak, inaczej indeks obiektu
  const epsT = new Float32Array(n * 3); // xx, xy, yy (dla obiektów tensorowych)
  const muT = new Float32Array(n * 3);
  const epsZZt = new Float32Array(n), muZZt = new Float32Array(n);

  const NS = opts.samples ?? 4;
  const invNS2 = 1 / (NS * NS);
  const bg = scene.background ?? { id: 'vacuum' };
  const bgEps = epsModel(MAT_BY_ID[bg.id ?? 'vacuum'].model, lam)[0];
  const bgMu = MAT_BY_ID[bg.id ?? 'vacuum'].model.mu ?? 1;

  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const p = i + j * nx;
      const xc = (i + 0.5) * dx, yc = (j + 0.5) * dy;
      let sumE = 0, sumiE = 0, sumM = 0, sumiM = 0, hit = 0, nsamp = 0;
      let lastObj = -1;
      for (let sy = 0; sy < NS; sy++) {
        for (let sx = 0; sx < NS; sx++) {
          const x = xc + ((sx + 0.5) / NS - 0.5) * dx;
          const y = yc + ((sy + 0.5) / NS - 0.5) * dy;
          let e = bgEps, m = bgMu, oi = -1;
          const bx = Math.min(gx - 1, Math.max(0, Math.floor(x / (CS * dx))));
          const by = Math.min(gy - 1, Math.max(0, Math.floor(y / (CS * dy))));
          const list = buckets[by * gx + bx];
          for (let q = 0; q < list.length; q++) {
            const k = list[q];
            const o = objects[k], bb = boxes[k];
            if (x < bb.minx || x > bb.maxx || y < bb.miny || y > bb.maxy) continue;
            if (contains(o, x, y)) { const r = evalObject(o, exprs[k], x, y, lam); e = r.eps; m = r.mu; oi = k; }
          }
          sumE += e; sumiE += 1 / (Math.abs(e) > 1e-12 ? e : 1e-12);
          sumM += m; sumiM += 1 / (Math.abs(m) > 1e-12 ? m : 1e-12);
          if (oi >= 0) hit++;
          lastObj = oi;
          nsamp++;
        }
      }
      const ea = sumE / nsamp, eh = nsamp / sumiE;
      const ma = sumM / nsamp, mh = nsamp / sumiM;
      epsA[p] = ea; epsH[p] = eh; muA[p] = ma; muH[p] = mh;
      cov[p] = hit / nsamp;
      matOf[p] = lastObj;
    }
  }

  // ---- normalna z gradientu pola eps_a (wygładzonego) ----------------------
  const blur = new Float32Array(n);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const p = i + j * nx;
      let s = 0, wsum = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ii = i + di, jj = j + dj;
        if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
        const w = di === 0 && dj === 0 ? 4 : (di === 0 || dj === 0 ? 2 : 1);
        s += epsLog(epsA[ii + jj * nx]) * w; wsum += w;
      }
      blur[p] = s / wsum;
    }
  }

  // ---- tensory + odwrotności ---------------------------------------------
  const ieXX = new Float32Array(n), ieXY = new Float32Array(n), ieYY = new Float32Array(n), ieZZ = new Float32Array(n);
  const imXX = new Float32Array(n), imXY = new Float32Array(n), imYY = new Float32Array(n), imZZ = new Float32Array(n);

  const inv2 = (xx, xy, yy) => {
    const det = xx * yy - xy * xy;
    if (Math.abs(det) < 1e-9) { const s = Math.abs(xx) + Math.abs(yy) + 1e-9; return [2 / s, 0, 2 / s]; }
    return [yy / det, -xy / det, xx / det];
  };

  // obiekty tensorowe (płaszcze) — próbkujemy tensor w środku komórki
  const isTensor = new Uint8Array(n);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const p = i + j * nx;
      const xc = (i + 0.5) * dx, yc = (j + 0.5) * dy;
      for (let k = 0; k < objects.length; k++) {
        const o = objects[k];
        if (!o.__tensor) continue;
        if (!contains(o, xc, yc)) continue;
        const T = o.tensorField(xc, yc, lam);
        if (!T) continue;
        const inv = inv2(T.exx, T.exy, T.eyy);
        ieXX[p] = inv[0]; ieXY[p] = inv[1]; ieYY[p] = inv[2];
        ieZZ[p] = Math.abs(T.ezz) > 1e-12 ? 1 / T.ezz : 0;
        const invm = inv2(T.mxx, T.mxy, T.myy);
        imXX[p] = invm[0]; imXY[p] = invm[1]; imYY[p] = invm[2];
        imZZ[p] = Math.abs(T.mzz) > 1e-12 ? 1 / T.mzz : 0;
        cov[p] = 1; matOf[p] = k;
        isTensor[p] = 1;
      }
      if (!isTensor[p]) {
        // gradient (centralny) pola eps_a
        const i0 = Math.max(0, i - 1), i1 = Math.min(nx - 1, i + 1);
        const j0 = Math.max(0, j - 1), j1 = Math.min(ny - 1, j + 1);
        const gx = (blur[i1 + j * nx] - blur[i0 + j * nx]) / Math.max(1, i1 - i0);
        const gy = (blur[i + j1 * nx] - blur[i + j0 * nx]) / Math.max(1, j1 - j0);
        const gl = Math.hypot(gx, gy);
        let nxv = 0, nyv = 0;
        if (gl > 1e-6) { nxv = gx / gl; nyv = gy / gl; }
        const ea = epsA[p], eh = epsH[p];
        const exx = eh * nxv * nxv + ea * (1 - nxv * nxv);
        const eyy = eh * nyv * nyv + ea * (1 - nyv * nyv);
        const exy = (eh - ea) * nxv * nyv;
        const inv = inv2(exx, exy, eyy);
        ieXX[p] = inv[0]; ieXY[p] = inv[1]; ieYY[p] = inv[2];
        ieZZ[p] = Math.abs(ea) > 1e-12 ? 1 / ea : 0;
        const ma = muA[p], mh = muH[p];
        const mxx = mh * nxv * nxv + ma * (1 - nxv * nxv);
        const myy = mh * nyv * nyv + ma * (1 - nyv * nyv);
        const mxy = (mh - ma) * nxv * nyv;
        const invm = inv2(mxx, mxy, myy);
        imXX[p] = invm[0]; imXY[p] = invm[1]; imYY[p] = invm[2];
        imZZ[p] = Math.abs(ma) > 1e-12 ? 1 / ma : 0;
      }
    }
  }

  // ---- lista komórek dyspersyjnych (grupowana po obiekcie) ---------------
  const groupsMap = new Map();
  for (let p = 0; p < n; p++) {
    const k = matOf[p];
    if (k < 0) continue;
    const info = exprs[k];
    if (!info || !info.dispersion || !useDisp) continue;
    if (!groupsMap.has(k)) groupsMap.set(k, []);
    groupsMap.get(k).push(p);
  }
  // idealny absorber: komórki z σ_e = σ_m (tłumienie E i H tym samym czynnikiem)
  const absList = [];
  for (let p2 = 0; p2 < n; p2++) {
    const k2 = matOf[p2];
    if (k2 >= 0 && exprs[k2] && exprs[k2].idealAbs) absList.push(p2);
  }
  const absCells = Int32Array.from(absList);
  // σ per komórka: RAMP od powierzchni w głąb (m=2). Bez rampу σ skokowe odbija
  // 26% przy σdt=0.42; z rampem schodzi poniżej 1% (ta sama idea co profil PML).
  const absSigmaCells = new Float32Array(absCells.length);
  {
    const sigMax = (opts.absSigmaScale ?? 1) * 12 / (lam / dx);
    const mExp = 2;
    for (let a = 0; a < absCells.length; a++) {
      const p2 = absCells[a], k2 = matOf[p2];
      const o = objects[k2];
      const i = p2 % nx, j = (p2 / nx) | 0;
      const xc = (i + 0.5) * dx, yc = (j + 0.5) * dx;
      const [lx, ly] = toLocal(o, xc, yc);
      let depth, ramp;
      if (o.type === 'circle' || o.type === 'ellipse') {
        const rr = Math.hypot(lx / Math.max(o.w / 2, 1e-12), ly / Math.max(o.h / 2, 1e-12));
        depth = (1 - rr) * Math.min(o.w, o.h) / 2;
        ramp = Math.min(o.w, o.h) * 0.35;
      } else {
        depth = Math.min(o.w / 2 - Math.abs(lx), o.h / 2 - Math.abs(ly));
        ramp = Math.min(o.w, o.h) * 0.35;
      }
      const t = Math.max(0, Math.min(1, depth / Math.max(ramp, 1e-12)));
      absSigmaCells[a] = sigMax * Math.pow(t, mExp);
    }
  }

  const dispGroups = [];
  // JEDNOSTKI: biblioteka podaje ω w rad/s, solver pracuje w jednostkach dx/c.
  // ω_norm = ω_phys·dx/c ,  K_norm = K_phys·(dx/c)² ,  τ_norm = τ_phys·c/dx
  // tUnit = ile sekund odpowiada jednej jednostce czasu solvera (= dx/c0)
  const tUnit = dx / CODATA.c0, tUnit2 = tUnit * tUnit;
  for (const [k, list] of groupsMap) {
    const info = exprs[k];
    const poles = info.poles.map((q) => ({
      kind: q.kind,
      wp: q.wp ? q.wp * tUnit : 0,
      gamma: q.gamma ? q.gamma * tUnit : 0,
      w0: q.w0 ? q.w0 * tUnit : 0,
      Kc: (q.K ?? q.Kc) ? (q.K ?? q.Kc) * tUnit2 : 0,
      dEps: q.dEps || 0,
      tau: q.tau ? q.tau / tUnit : 1,
    }));
    dispGroups.push({ cells: Int32Array.from(list), poles, matId: info.matId, objectId: objects[k].id });
  }

  return {
    ieXX, ieXY, ieYY, ieZZ, imXX, imXY, imYY, imZZ,
    epsA, epsH, muA, muH, cov, matOf,
    dispGroups, absCells, absSigma: (opts.absSigmaScale ?? 1) * 12 / (lam / dx), absSigmaCells,
    meta: { nx, ny, dx, dy, lambda: lam, lambdaCells: lam / dx, fNorm: dx / lam, cellsPerLambda: (lam / dx) },
    objects, exprs,
  };
}

// log-eps do gradientu (lepszy kontrast na granicach, stabilny dla eps~0)
function epsLog(e) {
  const a = Math.abs(e);
  return Math.sign(e || 1) * Math.log1p(a);
}

function invTensor(xx, xy, yy) {
  const det = xx * yy - xy * xy;
  if (Math.abs(det) < 1e-9) { const s = Math.abs(xx) + Math.abs(yy) + 1e-9; return [2 / s, 0, 2 / s]; }
  return [yy / det, -xy / det, xx / det];
}

/**
 * buildMaterialPatch — przelicza mapę materiałową TYLKO w prostokącie rect.
 *
 * Po co: pełna mapa 520x320 z 16 próbkami to ~3 s (miliony testów contains),
 * więc nie da się jej przeliczać przy przeciąganiu obiektu. Podczas przesuwania
 * zmieniają się tylko komórki w sumie starego i nowego obrysu — reszta zostaje.
 * Wynik patchujemy do działającego solvera (bez zerowania pól), więc fala
 * od razu "widzi" obiekt w nowym miejscu.
 *
 * Musi liczyć DOKŁADNIE tak samo jak buildGridMaterialMap (subpiksel, gradient,
 * tensory, ramp absorberów), inaczej na granicy łatki powstałby szew.
 */
export function buildMaterialPatch(scene, nx, ny, rect, opts = {}) {
  const W = scene.domain.W, H = scene.domain.H;
  const dx = W / nx, dy = H / ny;
  const lam = scene.lambda;
  const useDisp = opts.useDispersion !== false;
  const NS = opts.samples ?? 4;
  const invNS2 = 1 / (NS * NS);

  const i0 = Math.max(0, Math.min(nx - 1, Math.floor(rect.i0)));
  const i1 = Math.max(0, Math.min(nx - 1, Math.ceil(rect.i1)));
  const j0 = Math.max(0, Math.min(ny - 1, Math.floor(rect.j0)));
  const j1 = Math.max(0, Math.min(ny - 1, Math.ceil(rect.j1)));
  if (i1 < i0 || j1 < j0) return null;

  const objects = [];
  for (const o of scene.objects) {
    if (o.hidden) continue;
    for (const e of (o.array ? expand(o) : [o])) objects.push(e);
  }
  const exprs = objects.map((o) => prepareMaterial(o, lam));
  // prefiltr AABB: contains() liczy obrót (cos/sin), a większość obiektów i tak
  // nie dotyka danej próbki — to największy zysk wydajnościowy łatki
  const boxes = objects.map((o) => bounds(o));

  const bg = scene.background ?? { id: 'vacuum' };
  const bgEps = epsModel(MAT_BY_ID[bg.id ?? 'vacuum'].model, lam)[0];
  const bgMu = MAT_BY_ID[bg.id ?? 'vacuum'].model.mu ?? 1;

  // ---- 1) próbkowanie z marginesem 2 komórek (blur potrzebuje ±1, blur+gradient ±2) ----
  const s0 = Math.max(0, i0 - 2), s1 = Math.min(nx - 1, i1 + 2);
  const t0 = Math.max(0, j0 - 2), t1 = Math.min(ny - 1, j1 + 2);
  const sw = s1 - s0 + 1, sh = t1 - t0 + 1;
  const epsA = new Float32Array(sw * sh);
  const epsH = new Float32Array(sw * sh);
  const muA = new Float32Array(sw * sh), muH = new Float32Array(sw * sh);
  const covA = new Float32Array(sw * sh), matA = new Int32Array(sw * sh).fill(-1);

  for (let j = t0; j <= t1; j++) {
    for (let i = s0; i <= s1; i++) {
      const pe = (i - s0) + (j - t0) * sw;
      const xc = (i + 0.5) * dx, yc = (j + 0.5) * dy;
      let sumE = 0, sumiE = 0, sumM = 0, sumiM = 0, hit = 0, lastObj = -1;
      for (let sy = 0; sy < NS; sy++) {
        for (let sx = 0; sx < NS; sx++) {
          const x = xc + ((sx + 0.5) / NS - 0.5) * dx;
          const y = yc + ((sy + 0.5) / NS - 0.5) * dy;
          let e = bgEps, m = bgMu, oi = -1;
          for (let k = 0; k < objects.length; k++) {
            const o = objects[k];
            if (o.__tensor) continue;
            const bx = boxes[k];
            if (x < bx.minx || x > bx.maxx || y < bx.miny || y > bx.maxy) continue;
            if (contains(o, x, y)) { const r = evalObject(o, exprs[k], x, y, lam); e = r.eps; m = r.mu; oi = k; }
          }
          sumE += e; sumiE += 1 / (Math.abs(e) > 1e-12 ? e : 1e-12);
          sumM += m; sumiM += 1 / (Math.abs(m) > 1e-12 ? m : 1e-12);
          if (oi >= 0) hit++;
          lastObj = oi;
        }
      }
      epsA[pe] = sumE / (NS * NS);
      epsH[pe] = (NS * NS) / sumiE;
      muA[pe] = sumM / (NS * NS);
      muH[pe] = (NS * NS) / sumiM;
      covA[pe] = hit / (NS * NS);
      matA[pe] = lastObj;
    }
  }

  // ---- 2) blur eps_a tylko dla pasa o 1 komórkę szerszego niż rdzeń ----
  // (rdzeń liczy gradient z blura, więc blur musi istnieć także na jego skraju)
  const b0 = Math.max(0, i0 - 1), b1 = Math.min(nx - 1, i1 + 1);
  const bj0 = Math.max(0, j0 - 1), bj1 = Math.min(ny - 1, j1 + 1);
  const bw = b1 - b0 + 1, bh = bj1 - bj0 + 1;
  const blur = new Float32Array(bw * bh);
  for (let j = bj0; j <= bj1; j++) {
    for (let i = b0; i <= b1; i++) {
      let s = 0, wsum = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ii = Math.max(0, Math.min(nx - 1, i + di)), jj = Math.max(0, Math.min(ny - 1, j + dj));
        const val = epsA[(ii - s0) + (jj - t0) * sw];
        const wgt = di === 0 && dj === 0 ? 4 : (di === 0 || dj === 0 ? 2 : 1);
        s += epsLog(val) * wgt; wsum += wgt;
      }
      blur[(i - b0) + (j - bj0) * bw] = s / wsum;
    }
  }

  // ---- 3) współczynniki dla komórek rdzenia ----
  const w = i1 - i0 + 1, h = j1 - j0 + 1, n = w * h;
  const cells = new Int32Array(n);
  const ieXX = new Float32Array(n), ieXY = new Float32Array(n), ieYY = new Float32Array(n), ieZZ = new Float32Array(n);
  const imXX = new Float32Array(n), imXY = new Float32Array(n), imYY = new Float32Array(n), imZZ = new Float32Array(n);
  const matOf = new Int32Array(n).fill(-1);

  let q = 0;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++, q++) {
      cells[q] = i + j * nx;
      const pe = (i - s0) + (j - t0) * sw;
      const xc = (i + 0.5) * dx, yc = (j + 0.5) * dy;
      let tensorDone = false;
      for (let k = 0; k < objects.length; k++) {
        const o = objects[k];
        if (!o.__tensor) continue;
        if (!contains(o, xc, yc)) continue;
        const T = o.tensorField(xc, yc, lam);
        if (!T) continue;
        const inv = invTensor(T.exx, T.exy, T.eyy);
        ieXX[q] = inv[0]; ieXY[q] = inv[1]; ieYY[q] = inv[2];
        ieZZ[q] = Math.abs(T.ezz) > 1e-12 ? 1 / T.ezz : 0;
        const invm = invTensor(T.mxx, T.mxy, T.myy);
        imXX[q] = invm[0]; imXY[q] = invm[1]; imYY[q] = invm[2];
        imZZ[q] = Math.abs(T.mzz) > 1e-12 ? 1 / T.mzz : 0;
        matOf[q] = k; tensorDone = true;
      }
      if (tensorDone) continue;
      const bAt = (ii, jj) => blur[(ii - b0) + (jj - bj0) * bw];
      const ii0 = Math.max(b0, i - 1), ii1 = Math.min(b1, i + 1);
      const jj0 = Math.max(bj0, j - 1), jj1 = Math.min(bj1, j + 1);
      const gx = (bAt(ii1, j) - bAt(ii0, j)) / Math.max(1, ii1 - ii0);
      const gy = (bAt(i, jj1) - bAt(i, jj0)) / Math.max(1, jj1 - jj0);
      const gl = Math.hypot(gx, gy);
      let nxv = 0, nyv = 0;
      if (gl > 1e-6) { nxv = gx / gl; nyv = gy / gl; }
      const ea = epsA[pe], ehv = epsH[pe], ma = muA[pe], mh = muH[pe];
      const exx = ehv * nxv * nxv + ea * (1 - nxv * nxv);
      const eyy = ehv * nyv * nyv + ea * (1 - nyv * nyv);
      const exy = (ehv - ea) * nxv * nyv;
      const inv = invTensor(exx, exy, eyy);
      ieXX[q] = inv[0]; ieXY[q] = inv[1]; ieYY[q] = inv[2];
      ieZZ[q] = Math.abs(ea) > 1e-12 ? 1 / ea : 0;
      const mxx = mh * nxv * nxv + ma * (1 - nxv * nxv);
      const myy = mh * nyv * nyv + ma * (1 - nyv * nyv);
      const mxy = (mh - ma) * nxv * nyv;
      const invm = invTensor(mxx, mxy, myy);
      imXX[q] = invm[0]; imXY[q] = invm[1]; imYY[q] = invm[2];
      imZZ[q] = Math.abs(ma) > 1e-12 ? 1 / ma : 0;
      matOf[q] = matA[pe];
    }
  }

  // ---- 4) absorbery w łatce (ta sama rampa σ co w pełnej mapie) ----
  const sigMax = (opts.absSigmaScale ?? 1) * 12 / (lam / dx);
  const absList = [], absSig = [];
  for (let a = 0; a < n; a++) {
    const k = matOf[a];
    if (k < 0 || !exprs[k] || !exprs[k].idealAbs) continue;
    const p2 = cells[a];
    const i = p2 % nx, j = (p2 / nx) | 0;
    const xc = (i + 0.5) * dx, yc = (j + 0.5) * dx;
    const o = objects[k];
    const [lx, ly] = toLocal(o, xc, yc);
    let depth, ramp;
    if (o.type === 'circle' || o.type === 'ellipse') {
      const rr = Math.hypot(lx / Math.max(o.w / 2, 1e-12), ly / Math.max(o.h / 2, 1e-12));
      depth = (1 - rr) * Math.min(o.w, o.h) / 2;
      ramp = Math.min(o.w, o.h) * 0.35;
    } else {
      depth = Math.min(o.w / 2 - Math.abs(lx), o.h / 2 - Math.abs(ly));
      ramp = Math.min(o.w, o.h) * 0.35;
    }
    const t = Math.max(0, Math.min(1, depth / Math.max(ramp, 1e-12)));
    absList.push(p2); absSig.push(sigMax * Math.pow(t, 2));
  }

  // ---- 5) komórki dyspersyjne w łatce (gdyby obiekt z ADE wszedł/wyszedł) ----
  const dispMap = new Map();
  if (useDisp) {
    for (let a = 0; a < n; a++) {
      const k = matOf[a];
      if (k < 0) continue;
      const info = exprs[k];
      if (!info || !info.dispersion) continue;
      const oid = objects[k].id;
      if (!dispMap.has(oid)) dispMap.set(oid, []);
      dispMap.get(oid).push(cells[a]);
    }
  }

  const tUnit = dx / CODATA.c0, tUnit2 = tUnit * tUnit;
  const disp = [];
  for (const [objectId, list] of dispMap) {
    const k = objects.findIndex((o) => o.id === objectId);
    const info = exprs[k];
    disp.push({
      objectId,
      cells: Int32Array.from(list),
      poles: info.poles.map((q2) => ({
        kind: q2.kind,
        wp: q2.wp ? q2.wp * tUnit : 0,
        gamma: q2.gamma ? q2.gamma * tUnit : 0,
        w0: q2.w0 ? q2.w0 * tUnit : 0,
        Kc: (q2.K ?? q2.Kc) ? (q2.K ?? q2.Kc) * tUnit2 : 0,
        dEps: q2.dEps || 0,
        tau: q2.tau ? q2.tau / tUnit : 1,
      })),
    });
  }

  return {
    nx, ny, i0, i1, j0, j1,
    cells, ieXX, ieXY, ieYY, ieZZ, imXX, imXY, imYY, imZZ,
    absCells: Int32Array.from(absList), absSigma: Float32Array.from(absSig),
    disp,
  };
}

function expand(o) {
  if (!o.array) return [o];
  const { nx = 1, ny = 1, dx = 0, dy = 0 } = o.array;
  const out = [];
  for (let j = 0; j < Math.max(1, ny); j++) for (let i = 0; i < Math.max(1, nx); i++) {
    out.push({ ...o, id: `${o.id}#${i}_${j}`, array: null, x: o.x + (i - (Math.max(1, nx) - 1) / 2) * dx, y: o.y + (j - (Math.max(1, ny) - 1) / 2) * dy });
  }
  return out;
}

/** Przygotowuje materiał obiektu: statyczne eps/mu + informację o dyspersji ADE. */
export function prepareMaterial(obj, lam) {
  const m = obj.material || { id: 'vacuum' };
  const mat = MAT_BY_ID[m.id ?? 'vacuum'];
  const model = mat?.model ?? { type: 'constant', eps: 1 };
  const comp = (src) => (src && String(src).trim()
    ? compileExpr(src, { lambda: lam, f: CODATA.c0 / lam, w: obj.w, h: obj.h, d: obj.d ?? 1 })
    : null);

  const eExp = {
    eps: comp(m.exprs?.eps), epsXX: comp(m.exprs?.epsXX), epsXY: comp(m.exprs?.epsXY),
    epsYY: comp(m.exprs?.epsYY), epsZZ: comp(m.exprs?.epsZZ),
    mu: comp(m.exprs?.mu), muXX: comp(m.exprs?.muXX), muXY: comp(m.exprs?.muXY),
    muYY: comp(m.exprs?.muYY), muZZ: comp(m.exprs?.muZZ),
  };
  const hasExpr = Object.values(eExp).some((c) => c && c.vars.size > 0);

  const pol = polesOf(m.id ?? 'vacuum', lam);
  let poles = pol.poles.slice();
  let epsInf = pol.epsInf;
  if (m.sigma && m.sigma > 0) {
    // σ -> biegun Drude (σ = ε0 wp²/γ), γ = 1/τ
    poles = poles.concat([sigmaToDrude(m.sigma, m.sigmaTau ?? 1e-16)]);
    epsInf = Math.max(epsInf, 1);
  }
  const idealAbs = model.type === 'idealAbsorber';
  const dispersion = m.dispersion === true && poles.length > 0;
  const base = dispersion ? { eps: epsInf, mu: 1 } : { eps: epsModel(model, lam)[0], mu: model.mu ?? 1 };

  return {
    matId: m.id ?? 'vacuum',
    baseEps: base.eps, baseMu: base.mu,
    dispersion, poles, idealAbs,
    exprs: eExp, hasExpr,
    pec: model.type === 'pec', pmc: model.type === 'pmc',
  };
}

function evalObject(obj, info, x, y, lam) {
  if (!info) return { eps: 1, mu: 1 };
  if (info.pec) return { eps: -1e8, mu: 1e8 };
  if (info.pmc) return { eps: 1, mu: 1e-8 };
  const [lx, ly] = toLocal(obj, x, y);
  const env = { x: lx, y: ly, z: 0, w: obj.w, h: obj.h, d: obj.d ?? 1, lambda: lam, f: CODATA.c0 / lam, t: 0 };
  let eps = info.exprs.eps ? info.exprs.eps.fn(env) : info.baseEps;
  let mu = info.exprs.mu ? info.exprs.mu.fn(env) : info.baseMu;
  if (info.exprs.epsXX || info.exprs.epsYY) {
    // przybliżenie skalarne: średnia składowych diagonalnych
    const exx = info.exprs.epsXX ? info.exprs.epsXX.fn(env) : eps;
    const eyy = info.exprs.epsYY ? info.exprs.epsYY.fn(env) : eps;
    eps = 0.5 * (exx + eyy);
  }
  if (info.exprs.muXX || info.exprs.muYY) {
    const mxx = info.exprs.muXX ? info.exprs.muXX.fn(env) : mu;
    const myy = info.exprs.muYY ? info.exprs.muYY.fn(env) : mu;
    mu = 0.5 * (mxx + myy);
  }
  return { eps, mu };
}
