/**
 * polarization.js — formalizm Jonesa, Stokesa i sfera Poincarégo.
 *
 * UWAGA (uczciwie): pełna polaryzacja kołowa/eliptyczna wymaga 3D (dwie składowe
 * poprzeczne). W trybie 2D solver liczy JEDNĄ polaryzację: TMz (E wzdłuż z) albo
 * TEz (E w płaszczyźnie). Panel polaryzacji w 2D pokazuje więc stan *analitycznie*
 * (co by było w 3D), ale symulacja jest liniowo spolaryzowana. W 3D (etap 3) — pełna.
 */

/** Wektor Jonesa dla kąta azymutu α i eliptyczności χ (stopnie). */
export function jonesFrom(alphaDeg, chiDeg, amp = 1) {
  const a = (alphaDeg * Math.PI) / 180;
  const x = (chiDeg * Math.PI) / 180;
  const ex = amp * Math.cos(x) * Math.cos(a);
  const eyRe = amp * Math.cos(x) * Math.sin(a);
  const eyIm = amp * Math.sin(x);
  return { ex: { re: ex, im: 0 }, ey: { re: eyRe, im: eyIm } };
}

/** Parametry Stokesa z wektora Jonesa (I,Q,U,V). */
export function stokes(j) {
  const { ex, ey } = j;
  const I = ex.re ** 2 + ex.im ** 2 + ey.re ** 2 + ey.im ** 2;
  const Q = ex.re ** 2 + ex.im ** 2 - ey.re ** 2 - ey.im ** 2;
  // U = 2 Re(Ex Ey*), V = -2 Im(Ex Ey*)  (konwencja: V>0 = prawoskrętna przy e^{-iωt})
  const U = 2 * (ex.re * ey.re + ex.im * ey.im);
  const V = -2 * (ex.re * ey.im - ex.im * ey.re);
  return { I, Q, U, V, dop: I > 0 ? Math.hypot(Q, U, V) / I : 0 };
}

/** Kąt azymutu / eliptyczności i skrętność ze Stokesa. */
export function ellipseFromStokes({ Q, U, V }) {
  const psi = 0.5 * Math.atan2(U, Q) * 180 / Math.PI;
  const chi = 0.5 * Math.asin(Math.max(-1, Math.min(1, V / Math.hypot(Q, U, V) || 0))) * 180 / Math.PI;
  return { psi, chi, handed: V > 0 ? 'right' : V < 0 ? 'left' : 'linear' };
}

/** Sfera Poincarégo: (2ψ, 2χ) w stopniach na sferze jednostkowej. */
export function poincarePoint({ Q, U, V }) {
  const d = Math.hypot(Q, U, V) || 1;
  return { x: U / d, y: V / d, z: Q / d, lat: (2 * Math.asin(V / d) * 180) / Math.PI, lon: (Math.atan2(U, Q) * 180) / Math.PI };
}

export const POL_PRESETS = {
  linear0: { label: 'liniowa 0°', alpha: 0, chi: 0 },
  linear45: { label: 'liniowa 45°', alpha: 45, chi: 0 },
  linear90: { label: 'liniowa 90°', alpha: 90, chi: 0 },
  circR: { label: 'kołowa prawoskrętna', alpha: 0, chi: 45 },
  circL: { label: 'kołowa lewoskrętna', alpha: 0, chi: -45 },
  ell: { label: 'eliptyczna 30°/20°', alpha: 30, chi: 20 },
  unpolarized: { label: 'niespolaryzowana', alpha: 0, chi: 0, unpolarized: true },
};

/** Kolor wizualizacji polaryzacji (do podglądu). */
export function polColor(alphaDeg, chiDeg) {
  const h = ((alphaDeg % 180) + 180) % 180;
  const s = 0.35 + 0.65 * Math.abs(Math.sin((chiDeg * Math.PI) / 180));
  return `hsl(${h * 2}, ${s * 100}%, 55%)`;
}
