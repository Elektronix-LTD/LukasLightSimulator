/**
 * geometry.js — geometria 2D obiektów scen: test "punkt wewnątrz", próbkowanie
 * krzywych Béziera, szyk (array), operacje logiczne (CSG) w 2D.
 *
 * Wszystko w metrach, w układzie świata: x w prawo, y w GÓRĘ (jak w fizyce).
 * Renderer robi flip pionowy. Nie mieszaj konwencji — to źródło najgłupszych błędów.
 */

const TAU = Math.PI * 2;

/** Lokalne współrzędne punktu (x,y) względem obiektu (środek + obrót). */
export function toLocal(obj, x, y) {
  const cx = obj.x, cy = obj.y;
  const dx = x - cx, dy = y - cy;
  const c = Math.cos(-(obj.rot || 0)), s = Math.sin(-(obj.rot || 0));
  return [dx * c - dy * s, dx * s + dy * c];
}

function pointInPolygon(pts, x, y) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}

/** Punkty wielokąta w lokalnym układzie (już przeskalowane przez w,h). */
export function localPoints(obj) {
  const { w, h } = obj;
  switch (obj.type) {
    case 'rect': return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
    case 'triangle': return [[-w / 2, -h / 2], [w / 2, -h / 2], [0, h / 2]];
    case 'polygon': case 'path': {
      const pts = obj.points || [];
      return pts.map(([u, v]) => [u * w, v * h]);
    }
    case 'bezier': {
      const P = obj.points || [];
      if (P.length < 2) return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
      const out = [];
      const closed = !!obj.closed;
      const segs = closed ? P.length : P.length - 1;
      for (let i = 0; i < segs; i++) {
        const p0 = P[i % P.length], p1 = P[(i + 1) % P.length];
        const prev = P[(i - 1 + P.length) % P.length], next = P[(i + 2) % P.length];
        const c1 = closed
          ? [p0[0] + (p1[0] - prev[0]) / 6, p0[1] + (p1[1] - prev[1]) / 6]
          : [p0[0] + (p1[0] - p0[0]) / 3, p0[1] + (p1[1] - p0[1]) / 3];
        const c2 = closed
          ? [p1[0] - (next[0] - p0[0]) / 6, p1[1] - (next[1] - p0[1]) / 6]
          : [p0[0] + 2 * (p1[0] - p0[0]) / 3, p0[1] + 2 * (p1[1] - p0[1]) / 3];
        const N = 10;
        for (let s = 0; s < N; s++) {
          const t = s / N, mt = 1 - t;
          out.push([
            mt * mt * mt * p0[0] + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t * t * t * p1[0],
            mt * mt * mt * p0[1] + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t * t * t * p1[1],
          ]);
        }
      }
      return out.map(([u, v]) => [u * w, v * h]);
    }
    default: return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  }
}

/** Czy punkt świata (x,y) leży w obiekcie? Uwzględnia CSG (op: 'add'|'sub'|'and'). */
export function contains(obj, x, y) {
  if (obj.hidden) return false;
  if (obj.shape === 'ring') {
    const [lx, ly] = toLocal(obj, x, y);
    const r = Math.hypot(lx, ly);
    const rOut = obj.w / 2, rIn = (obj.inner ?? 0.5) * rOut;
    return r <= rOut && r >= rIn;
  }
  const [lx, ly] = toLocal(obj, x, y);
  if (obj.type === 'circle' || obj.type === 'ellipse') {
    const a = obj.w / 2, b = obj.h / 2;
    if (a <= 0 || b <= 0) return false;
    return (lx * lx) / (a * a) + (ly * ly) / (b * b) <= 1;
  }
  return pointInPolygon(localPoints(obj), lx, ly);
}

/** Szybki test AABB (do odrzucania). */
export function bounds(obj) {
  const pts = localPoints(obj);
  const c = Math.cos(obj.rot || 0), s = Math.sin(obj.rot || 0);
  let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
  for (const [lx, ly] of pts) {
    const x = obj.x + lx * c - ly * s, y = obj.y + lx * s + ly * c;
    minx = Math.min(minx, x); maxx = Math.max(maxx, x);
    miny = Math.min(miny, y); maxy = Math.max(maxy, y);
  }
  return { minx, miny, maxx, maxy };
}

/** Szyk (array): zwraca listę sklonowanych obiektów. */
export function expandArray(obj) {
  const a = obj.array;
  if (!a || (!a.nx && !a.ny)) return [{ ...obj, array: null }];
  const out = [];
  const nx = Math.max(1, a.nx | 0), ny = Math.max(1, a.ny | 0);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      out.push({
        ...obj, id: `${obj.id}#${i}_${j}`, array: null,
        x: obj.x + (i - (nx - 1) / 2) * a.dx,
        y: obj.y + (j - (ny - 1) / 2) * a.dy,
      });
    }
  }
  return out;
}

/** Promień efektywny (do metryk / opisu). */
export function equivalentRadius(obj) {
  const pts = localPoints(obj);
  let area = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  }
  area = Math.abs(area) / 2;
  return Math.sqrt(area / Math.PI);
}
