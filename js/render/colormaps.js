/**
 * colormaps.js — mapy kolorów (w tym przyjazne dla daltonistów: viridis, cividis).
 * Generujemy LUT 256×3 (Uint8) i wysyłamy do shadera; fallback Canvas2D używa tej samej LUT.
 */

const STOPS = {
  viridis: [[68, 1, 84], [59, 82, 139], [33, 145, 140], [94, 201, 98], [253, 231, 37]],
  inferno: [[0, 0, 4], [87, 15, 109], [187, 55, 84], [249, 142, 8], [252, 255, 164]],
  turbo: [[48, 18, 59], [50, 130, 189], [52, 200, 143], [216, 226, 25], [195, 66, 30], [122, 4, 3]],
  cividis: [[0, 32, 76], [45, 88, 120], [126, 129, 132], [190, 174, 105], [255, 233, 69]],
  gray: [[0, 0, 0], [255, 255, 255]],
  coolwarm: [[59, 76, 192], [221, 221, 221], [180, 4, 38]],
  plasma: [[13, 8, 135], [126, 3, 168], [204, 71, 120], [248, 149, 64], [240, 249, 33]],
  div: [[0, 90, 180], [255, 255, 255], [190, 30, 40]],
  darkdiv: [[101, 165, 209], [10, 14, 17], [255, 69, 0]],
  ember: [[10, 10, 12], [166, 45, 0], [255, 144, 0], [255, 194, 115], [255, 240, 214]],
};

function lerp(a, b, t) { return a + (b - a) * t; }

export function buildLUT(name, n = 256) {
  const stops = STOPS[name] || STOPS.viridis;
  const lut = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const x = t * (stops.length - 1);
    const k = Math.min(stops.length - 2, Math.floor(x));
    const u = x - k;
    lut[i * 4 + 0] = Math.round(lerp(stops[k][0], stops[k + 1][0], u));
    lut[i * 4 + 1] = Math.round(lerp(stops[k][1], stops[k + 1][1], u));
    lut[i * 4 + 2] = Math.round(lerp(stops[k][2], stops[k + 1][2], u));
    lut[i * 4 + 3] = 255;
  }
  return lut;
}

export const COLORMAPS = Object.keys(STOPS);

/** Próbkowanie LUT do Canvas2D / eksportu. */
export function sampleLUT(lut, t) {
  const i = Math.max(0, Math.min(255, Math.round(t * 255)));
  return [lut[i * 4], lut[i * 4 + 1], lut[i * 4 + 2]];
}

/** Kolor dla wartości w skali (v-min)/(max-min), z obsługą log/dB. */
export function colorFor(v, min, max, lut, logScale = false, db = false) {
  let t;
  if (db) {
    const ref = Math.max(1e-30, max);
    const dbMin = min, dbMax = max;
    const val = 10 * Math.log10(Math.max(Math.abs(v), 1e-30) / ref);
    t = (val - dbMin) / Math.max(1e-9, dbMax - dbMin);
  } else if (logScale) {
    const s = Math.max(1e-30, Math.abs(v));
    const lo = Math.max(1e-30, Math.abs(min)), hi = Math.max(1e-30, Math.abs(max));
    t = (Math.log10(s) - Math.log10(lo)) / Math.max(1e-9, Math.log10(hi) - Math.log10(lo));
  } else {
    t = (v - min) / Math.max(1e-9, max - min);
  }
  return sampleLUT(lut, Math.max(0, Math.min(1, t)));
}

/** Ciepła/zimna paleta dwubiegunowa dla pól ze znakiem (Ez itd.). */
export function divergingColor(v, maxAbs) {
  const t = Math.max(-1, Math.min(1, v / Math.max(1e-12, maxAbs)));
  const lut = buildLUT('div');
  return sampleLUT(lut, (t + 1) / 2);
}
