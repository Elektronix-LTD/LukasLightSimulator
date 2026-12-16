/**
 * spectrum.js — widmo, kolor z widma (CIE 1931), ciało doskonale czarne,
 * presety źródeł (słońce, laser, LED, żarówka, UV-B, mikrofale...).
 *
 * Kolor liczymy przez aproksymację analityczną funkcji dopasowania CIE 1931
 * (Wyman, Sloan, Shirley, JCGT 2013 — "Simple Analytic Approximations to the CIE XYZ
 * Color Matching Functions"). Błąd < 3% w całym zakresie 380-780 nm.
 * To jest poprawna droga: widmo -> XYZ -> sRGB -> gamma. Nie "tęcza z HSL".
 */

import { CODATA } from './constants.js';

// --- CIE 1931 ---------------------------------------------------------------
const gauss = (x, mu, s1, s2) => {
  const t = (x - mu) / (x < mu ? s1 : s2);
  return Math.exp(-0.5 * t * t);
};
export function cieXYZ(lamNm) {
  const x = lamNm;
  const X = 1.056 * gauss(x, 599.8, 37.9, 31.0) + 0.362 * gauss(x, 442.0, 16.0, 26.7) - 0.065 * gauss(x, 501.1, 20.4, 26.2);
  const Y = 0.821 * gauss(x, 568.8, 46.9, 40.5) + 0.286 * gauss(x, 530.9, 16.3, 31.1);
  const Z = 1.217 * gauss(x, 437.0, 11.8, 36.0) + 0.681 * gauss(x, 459.0, 26.0, 13.8);
  return [X, Y, Z];
}

/** XYZ -> liniowe sRGB (MacAdam / IEC 61966-2-1). */
export function xyzToLinearRGB([X, Y, Z]) {
  let r = 3.2406 * X - 1.5372 * Y - 0.4986 * Z;
  let g = -0.9689 * X + 1.8758 * Y + 0.0415 * Z;
  let b = 0.0557 * X - 0.2040 * Y + 1.0570 * Z;
  return [r, g, b];
}
export const srgbEncode = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(Math.max(v, 1e-8), 1 / 2.4) - 0.055);

/**
 * Kolor postrzegany dla monochromatycznej lambda [m].
 * Poza 380-780 nm zwraca szary (fizjologicznie nie widzimy) + informację w UI.
 * Zwraca [r,g,b] w 0..1 (sRGB, po gamma).
 */
export function wavelengthToRGB(lamM, saturate = true) {
  const nm = lamM * 1e9;
  if (nm < 380 || nm > 780) return [0.55, 0.55, 0.58];
  // Ogon czerwieni: aproksymacja CIE (Wyman) przy 700-780 nm daje ~0 i po
  // nasyceniu "kolor" wychodzi zielony. Fizjologicznie to ciemna czerwień.
  if (nm >= 690) return [1, 0, 0];
  const [X, Y, Z] = cieXYZ(nm);
  let [r, g, b] = xyzToLinearRGB([X, Y, Z]);
  const mx = Math.max(r, g, b, 1e-9);
  if (saturate) { r /= mx; g /= mx; b /= mx; }                // pełne nasycenie (jak widmo)
  return [srgbEncode(Math.min(1, Math.max(0, r))), srgbEncode(Math.min(1, Math.max(0, g))), srgbEncode(Math.min(1, Math.max(0, b)))];
}

/** Widmo ciągłe -> jeden kolor (całkowanie po widmie, jak oko). */
export function spectrumToRGB(samples) {
  // samples: [{lam, w}]
  let X = 0, Y = 0, Z = 0, W = 0;
  for (const s of samples) {
    const nm = s.lam * 1e9;
    if (nm < 360 || nm > 830) continue;
    const [x, y, z] = cieXYZ(nm);
    const w = s.w;
    X += x * w; Y += y * w; Z += z * w; W += w;
  }
  if (W <= 0) return [0.5, 0.5, 0.5];
  X /= W; Y /= W; Z /= W;
  let [r, g, b] = xyzToLinearRGB([X, Y, Z]);
  const mx = Math.max(r, g, b, 1e-9);
  r /= mx; g /= mx; b /= mx;
  return [srgbEncode(Math.max(0, Math.min(1, r))), srgbEncode(Math.max(0, Math.min(1, g))), srgbEncode(Math.max(0, Math.min(1, b)))];
}

// --- Ciało doskonale czarne -------------------------------------------------
/** Radiancja widmowa Plancka (dowolne jednostki; do kształtu widma). */
export function planck(lamM, T) {
  const x = (CODATA.h * CODATA.c0) / (lamM * CODATA.kB * T);
  if (x > 700) return 0; // unikamy overflow
  return (1 / Math.pow(lamM, 5)) / (Math.exp(x) - 1);
}

export class Spectrum {
  /** @param {{name:string, kind:'mono'|'blackbody'|'lines'|'band'|'led', lambda?:number, T?:number, lines?:Array<{lam:number, w:number}>, fwhm?:number, range?:[number,number], source?:string}} spec */
  constructor(spec) { Object.assign(this, spec); }

  /** Próbki {lam[m], w[Rel]} do wyświetlenia paska widma i całkowania koloru. */
  samples(n = 220) {
    const out = [];
    if (this.kind === 'mono') {
      const fwhm = this.fwhm ?? this.lambda * 1e-5;
      for (let i = 0; i < n; i++) {
        const u = (i / (n - 1) - 0.5) * 8 * fwhm;
        out.push({ lam: this.lambda + u, w: Math.exp(-4 * Math.LN2 * (u / fwhm) ** 2) });
      }
      return out;
    }
    if (this.kind === 'blackbody') {
      const [lo, hi] = this.range ?? [280e-9, 3000e-9];
      for (let i = 0; i < n; i++) {
        const lam = lo + (hi - lo) * (i / (n - 1));
        out.push({ lam, w: planck(lam, this.T) });
      }
      return out;
    }
    if (this.kind === 'lines') {
      const fw = this.fwhm ?? 1.2e-9;
      for (const L of this.lines) {
        for (let i = 0; i < n; i++) {
          const u = (i / (n - 1) - 0.5) * 6 * fw;
          out.push({ lam: L.lam + u, w: L.w * Math.exp(-4 * Math.LN2 * (u / fw) ** 2) });
        }
      }
      return out;
    }
    if (this.kind === 'led') {
      // dioda + luminofor: dwa pasma gaussowskie
      const [c1, w1, c2, w2] = this.bands;
      for (let i = 0; i < n; i++) {
        const lam = 380e-9 + (420e-9) * (i / (n - 1));
        const a = Math.exp(-4 * Math.LN2 * ((lam - c1) / w1) ** 2);
        const b = Math.exp(-4 * Math.LN2 * ((lam - c2) / w2) ** 2);
        out.push({ lam, w: a + 0.85 * b });
      }
      return out;
    }
    // 'band'
    const [lo, hi] = this.range;
    for (let i = 0; i < n; i++) out.push({ lam: lo + (hi - lo) * (i / (n - 1)), w: 1 });
    return out;
  }

  color() { return spectrumToRGB(this.samples(120)); }
  get peakLambda() {
    if (this.kind === 'mono') return this.lambda;
    const s = this.samples(400); let best = s[0];
    for (const x of s) if (x.w > best.w) best = x;
    return best.lam;
  }
  get bandwidth() {
    if (this.kind === 'mono') return this.fwhm ?? this.lambda * 1e-5;
    if (this.kind === 'blackbody' || this.kind === 'band') { const r = this.range ?? [0, 0]; return r[1] - r[0]; }
    return 60e-9;
  }
  get coherenceLength() {
    // L_c ~ lambda^2 / dLambda (spójność czasowa, transformata Fouriera widma)
    const l = this.peakLambda, b = Math.max(this.bandwidth, 1e-15);
    return (l * l) / b;
  }
}

export const SOURCE_PRESETS = {
  sun: { label: 'Słońce (5778 K, AM1.5 ~)', spec: { kind: 'blackbody', T: 5778, range: [300e-9, 2500e-9] } },
  tungsten: { label: 'Żarówka (2700 K)', spec: { kind: 'blackbody', T: 2700, range: [400e-9, 4000e-9] } },
  halogen: { label: 'Halogen (3200 K)', spec: { kind: 'blackbody', T: 3200, range: [380e-9, 4000e-9] } },
  fluorescent: {
    label: 'Świetlówka (Hg + luminofor)',
    spec: { kind: 'lines', fwhm: 1.0e-9, lines: [
      { lam: 404.7e-9, w: 0.35 }, { lam: 435.8e-9, w: 0.9 }, { lam: 546.1e-9, w: 1.0 }, { lam: 577.0e-9, w: 0.5 }, { lam: 579.1e-9, w: 0.5 },
      { lam: 611.6e-9, w: 0.35 }, { lam: 486.1e-9, w: 0.1 } ] },
  },
  led_cool: { label: 'LED zimna (450 nm + luminofor)', spec: { kind: 'led', bands: [450e-9, 22e-9, 560e-9, 95e-9] } },
  led_warm: { label: 'LED ciepła (450 nm + luminofor)', spec: { kind: 'led', bands: [452e-9, 22e-9, 605e-9, 110e-9] } },
  laser405: { label: 'Laser 405 nm', spec: { kind: 'mono', lambda: 405e-9, fwhm: 0.2e-9 } },
  laser532: { label: 'Laser 532 nm (SHG Nd:YAG)', spec: { kind: 'mono', lambda: 532e-9, fwhm: 0.1e-9 } },
  laser633: { label: 'Laser HeNe 633 nm', spec: { kind: 'mono', lambda: 632.8e-9, fwhm: 1e-12 } },
  laser1064: { label: 'Laser Nd:YAG 1064 nm', spec: { kind: 'mono', lambda: 1064e-9, fwhm: 0.05e-9 } },
  uvA: { label: 'UV-A (365 nm)', spec: { kind: 'mono', lambda: 365e-9, fwhm: 12e-9 } },
  uvB: { label: 'UV-B (311 nm, NB-UVB)', spec: { kind: 'mono', lambda: 311e-9, fwhm: 2e-9 } },
  microwave245: { label: 'Mikrofale 2.45 GHz', spec: { kind: 'mono', lambda: 0.1224, fwhm: 1e-3 } },
  wifi58: { label: 'WiFi 5.8 GHz', spec: { kind: 'mono', lambda: 0.0517, fwhm: 1e-3 } },
  fm100: { label: 'FM 100 MHz', spec: { kind: 'mono', lambda: 2.998, fwhm: 1e-3 } },
  am1: { label: 'AM 1 MHz', spec: { kind: 'mono', lambda: 299.8, fwhm: 1e-3 } },
  lw198: { label: 'Fale długie 198 kHz (R4)', spec: { kind: 'mono', lambda: 1514, fwhm: 1e-3 } },
};

export function presetSpectrum(key) {
  const p = SOURCE_PRESETS[key];
  if (!p) return null;
  return new Spectrum({ ...p.spec, name: p.label });
}
