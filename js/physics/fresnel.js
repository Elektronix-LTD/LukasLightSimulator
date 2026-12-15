/**
 * fresnel.js — analityczne współczynniki Fresnela (walidacja + podgląd w UI).
 * Konwencja: e^{-iωt}, ε zespolone ε = ε' + i ε'' (ε''>0 => straty).
 * n = sqrt(ε) z dodatnią częścią rzeczywistą (gałąź propagująca).
 */

export function complexSqrt(re, im) {
  const mod = Math.hypot(re, im);
  const sr = Math.sqrt(Math.max(0, (mod + re) / 2));
  const si = Math.sign(im || 1) * Math.sqrt(Math.max(0, (mod - re) / 2));
  return [sr, si];
}

/** n i kappa z ε (bez μ≠1). */
export function nkFromEps(er, ei) {
  const [n, kap] = complexSqrt(er, ei);
  // ε = (n + iκ)²  =>  er = n²-κ², ei = 2nκ
  // powyższe complexSqrt daje (n, κ) przy ei>0 (straty) w konwencji e^{-iωt}
  return { n, k: kap };
}

/**
 * Współczynniki Fresnela dla padania z ośrodka 1 (n1) do 2 (n2, zespolone).
 * Zwraca {rs, rp, ts, tp} dla amplitud pola E.
 *   rs = (n1 cosθi − n2 cosθt)/(n1 cosθi + n2 cosθt)
 *   rp = (n2 cosθi − n1 cosθt)/(n2 cosθi + n1 cosθt)
 *   ts = 2 n1 cosθi/(n1 cosθi + n2 cosθt)
 *   tp = 2 n1 cosθi/(n2 cosθi + n1 cosθt)
 */
export function fresnel(n1, n2c, thetaDeg) {
  const th = (thetaDeg * Math.PI) / 180;
  const ci = Math.cos(th), si = Math.sin(th);
  const [n2r, n2i] = n2c;
  // Snell: n1 sinθi = n2 sinθt  -> sinθt = n1 si / n2 (zespolone)
  const sinT = { re: (n1 * si) / (n2r * n2r + n2i * n2i) * n2r, im: -(n1 * si) / (n2r * n2r + n2i * n2i) * n2i };
  // cosθt = sqrt(1 - sin²θt), gałąź z Re>0 (fala zanikająca ma Re=0, Im>0)
  const s2r = sinT.re * sinT.re - sinT.im * sinT.im;
  const s2i = 2 * sinT.re * sinT.im;
  let ctr = 1 - s2r, cti = -s2i;
  const mod = Math.hypot(ctr, cti);
  let ctr2 = Math.sqrt(Math.max(0, (mod + ctr) / 2)), cti2 = Math.sqrt(Math.max(0, (mod - ctr) / 2));
  if (cti < 0) cti2 = -cti2;
  // n2 cosθt
  const n2ctr = n2r * ctr2 - n2i * cti2, n2cti = n2r * cti2 + n2i * ctr2;
  const n1ci = n1 * ci;
  const dsr = n1ci + n2ctr, dsi = n2cti;
  const dpr = n2ctr + n1ci, dpi = n2cti;
  const d2 = dsr * dsr + dsi * dsi, d2p = dpr * dpr + dpi * dpi;
  const rs = { re: ((n1ci - n2ctr) * dsr + (0 - n2cti) * dsi) / d2, im: ((0 - n2cti) * dsr - (n1ci - n2ctr) * dsi) / d2 };
  const rp = { re: ((n2ctr - n1ci) * dpr + n2cti * dpi) / d2p, im: (n2cti * dpr - (n2ctr - n1ci) * dpi) / d2p };
  const ts = { re: (2 * n1ci * dsr) / d2, im: (-2 * n1ci * dsi) / d2 };
  const tp = { re: (2 * n1ci * dpr) / d2p, im: (-2 * n1ci * dpi) / d2p };
  return { rs, rp, ts, tp, R_s: rs.re ** 2 + rs.im ** 2, R_p: rp.re ** 2 + rp.im ** 2, T_s: ts.re ** 2 + ts.im ** 2, T_p: tp.re ** 2 + tp.im ** 2, theta_t: Math.atan2(sinT.re, ctr2) };
}

/** Kąt Brewstera (dielektryk bezstratny): atan(n2/n1). */
export const brewster = (n1, n2) => Math.atan2(n2, n1) * 180 / Math.PI;
/** Kąt krytyczny przy n1>n2. */
export const criticalAngle = (n1, n2) => (n1 <= n2 ? NaN : Math.asin(n2 / n1) * 180 / Math.PI);

/**
 * Odbicie od warstwy (Airy) — płytka o grubości d w ośrodku n1.
 * r = (r01 + r12 e^{2iβ})/(1 + r01 r12 e^{2iβ}), β = 2π n2 d/λ.
 */
export function slabReflectance(n1, n2, dOverLambda, thetaDeg = 0) {
  const f01 = fresnel(n1, [n2, 0], thetaDeg);
  const f12 = fresnel(n2, [n1, 0], thetaDeg);
  const th2 = (f01.theta_t * 180) / Math.PI;
  const beta = 2 * Math.PI * n2 * dOverLambda * Math.cos((th2 * Math.PI) / 180);
  const c = Math.cos(2 * beta), s = Math.sin(2 * beta);
  const mul = (a, b) => ({ re: a.re * ar(b) - a.im * ai(b), im: a.re * ai(b) + a.im * ar(b) });
  const ar = (b) => b.re, ai = (b) => b.im;
  const r12e = { re: f12.rs.re * c - f12.rs.im * s, im: f12.rs.re * s + f12.rs.im * c };
  const num = { re: f01.rs.re + r12e.re, im: f01.rs.im + r12e.im };
  const prod = mul(f01.rs, r12e);
  const den = { re: 1 + prod.re, im: prod.im };
  const dd = den.re ** 2 + den.im ** 2;
  const R = { re: (num.re * den.re + num.im * den.im) / dd, im: (num.im * den.re - num.re * den.im) / dd };
  return R.re ** 2 + R.im ** 2;
}
