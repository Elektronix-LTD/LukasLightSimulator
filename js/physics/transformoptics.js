/**
 * transformoptics.js — optyka transformacyjna: płaszcz cylindryczny (Pendry 2006),
 * płaszcz dywanowy (carpet, Li & Pendry 2008) i generyczny tensor z mapowania.
 *
 * Płaszcz cylindryczny, mapowanie wirtualne r' = R1 + r(R2−R1)/R2 (r = promień fizyczny):
 *   ε_r = μ_r = (r − R1)/r
 *   ε_φ = μ_φ = r/(r − R1)
 *   ε_z = μ_z = (R2/(R2−R1))² (r − R1)/r
 * Dla r < R1: próżnia (obszar ukryty). Dla r > R2: próżnia.
 *
 * FIZYKA, KTÓREJ NIE UKRYWAMY:
 *  - ε_φ → ∞ i ε_r → 0 przy r → R1: wymaga rezonansów (meta-atomów), a więc dyspersji;
 *  - materiał musi być anizotropowy i niejednorodny, μ ≠ 1 (w TMz potrzebne μ_rr ≠ μ_φφ);
 *  - pasywny płaszcz jest z natury wąskopasmowy (Kramers–Kronig), a straty rezonansów
 *    psują idealną niewidzialność — symulator pokaże to jako resztkowe rozproszenie;
 *  - wersja "zredukowana" (tylko ε_z zmienne, μ=1) działa tylko dla jednej polaryzacji
 *    i ma odbicie na granicy (niedopasowanie impedancji).
 */

export function cylinderCloakTensor(x, y, opt) {
  const { R1, R2, cx = 0, cy = 0, reduced = false, epsBg = 1, muBg = 1 } = opt;
  const dx = x - cx, dy = y - cy;
  const r = Math.hypot(dx, dy);
  if (r >= R2 || r < 1e-12) return { exx: epsBg, exy: 0, eyy: epsBg, ezz: epsBg, mxx: muBg, mxy: 0, myy: muBg, mzz: muBg };
  if (r <= R1) return null;   // wnętrze: NIE nadpisujemy materiału (obiekt ukryty zostaje)
  const phi = Math.atan2(dy, dx);
  const c = Math.cos(phi), s = Math.sin(phi);
  // REGULARYZACJA: idealny płaszcz jest osobliwy przy r=R1 (ε_r→0, ε_φ→∞).
  // Bez ograniczenia 1/ε → ∞ i schemat jest niestabilny (zmierzone: wybuch przy kroku ~320).
  // Realne płaszcze też są regularyzowane (straty, skończona anizotropia).
  const er = Math.max((r - R1) / r, 0.2);
  const ep = Math.min(r / (r - R1), 6);
  const ez = Math.max(((R2 / (R2 - R1)) ** 2) * ((r - R1) / r), 0.2);
  const mzz = 1 / ez;
  // obrót tensora diagonalnego (er, ep) do kartezjańskich
  const exx = er * c * c + ep * s * s;
  const eyy = er * s * s + ep * c * c;
  const exy = (er - ep) * s * c;
  if (reduced) {
    // wersja zredukowana: μ = 1 (tylko składowa z), ε_z jak w pełnym płaszczu,
    // ε w płaszczyźnie = 1. Działa częściowo w TMz, odbija na granicy.
    return { exx: epsBg, exy: 0, eyy: epsBg, ezz: ez, mxx: 1, mxy: 0, myy: 1, mzz: 1 };
  }
  return { exx, exy, eyy, ezz: ez, mxx: exx, mxy: exy, myy: eyy, mzz };
}

/** Obiekt sceny: płaszcz cylindryczny. */
export function makeCylinderCloak({ cx, cy, R1, R2, reduced = false, name = 'płaszcz Pendry' }) {
  return {
    id: 'cloak_' + Math.random().toString(36).slice(2, 7),
    type: 'circle', x: cx, y: cy, rot: 0, w: 2 * R2, h: 2 * R2, z: 0, d: 1,
    name, layer: 'płaszcze', hidden: false, locked: false,
    __tensor: true, subpixel: false,
    tensorField: (x, y) => cylinderCloakTensor(x, y, { R1, R2, cx, cy, reduced }),
    cloak: { kind: 'pendry', R1, R2, reduced },
    material: { id: 'custom', name: 'metamateriał (anizotropowy)' },
  };
}

/**
 * Płaszcz dywanowy: mapowanie (x,y) -> (x', y') ściskające Obszar nad wybrzuszeniem.
 * h(x) = wysokość wybrzuszenia (np. kosinus), H = grubość warstwy płaszcza.
 *   x' = x
 *   y' = (y − h(x))·H/(H − h(x))     dla y ∈ [h, H]
 * Tensor: ε = μ = J Jᵀ / det J  (tło: vacuum)
 */
export function carpetCloakTensor(x, y, { cx, halfWidth, height, H, epsBg = 1 }) {
  const hx = (xx) => {
    const u = (xx - cx) / halfWidth;
    return Math.abs(u) >= 1 ? 0 : height * 0.5 * (1 + Math.cos(Math.PI * u));
  };
  const mapY = (xx, yy) => (yy - hx(xx)) * (H / (H - hx(xx)));
  const e = 1e-3;
  // jakobian numeryczny
  const dX = 1;
  const dY = (mapY(x + e, y) - mapY(x - e, y)) / (2 * e);
  const J = [[dX, 0], [dY, H / (H - hx(x))]];
  const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
  if (Math.abs(det) < 1e-6) return { exx: epsBg, exy: 0, eyy: epsBg, ezz: epsBg, mxx: 1, mxy: 0, myy: 1, mzz: 1 };
  // eps = J J^T / det
  const a = J[0][0], b = J[0][1], c = J[1][0], d = J[1][1];
  let exx = (a * a + b * b) / det;
  let exy = (a * c + b * d) / det;
  let eyy = (c * c + d * d) / det;
  const ezz = 1 / det;
  exx *= epsBg; eyy *= epsBg; exy *= epsBg;
  return { exx, exy, eyy, ezz, mxx: exx, mxy: exy, myy: eyy, mzz: ezz };
}

export function makeCarpetCloak({ cx, cy, halfWidth, height, H, name = 'płaszcz dywanowy' }) {
  if (H <= height * 1.02) H = height * 1.35;
  return {
    id: 'carpet_' + Math.random().toString(36).slice(2, 7),
    type: 'rect', x: cx, y: cy + (H + 0) / 2 - H / 2 + H / 2, rot: 0, w: 2 * halfWidth, h: H, z: 0, d: 1,
    name, layer: 'płaszcze', hidden: false, locked: false,
    __tensor: true, subpixel: false,
    tensorField: (x, y) => carpetCloakTensor(x, y, { cx, halfWidth, height, H }),
    cloak: { kind: 'carpet', halfWidth, height, H },
    material: { id: 'custom', name: 'metamateriał (anizotropowy)' },
  };
}

/**
 * Generyczny tensor z mapowania: użytkownik podaje x'(x,y), y'(x,y) jako funkcje.
 * ε = μ = J Jᵀ / det J (tło vacuum). Jacobian numeryczny.
 * To jest "optyka transformacyjna w jednej linijce" — każdy płaszcz to mapowanie.
 */
export function tensorFromMap(mapX, mapY, x, y, epsBg = 1) {
  const e = 1e-3;
  const a = (mapX(x + e, y) - mapX(x - e, y)) / (2 * e);
  const b = (mapX(x, y + e) - mapX(x, y - e)) / (2 * e);
  const c = (mapY(x + e, y) - mapY(x - e, y)) / (2 * e);
  const d = (mapY(x, y + e) - mapY(x, y - e)) / (2 * e);
  const det = a * d - b * c;
  if (Math.abs(det) < 1e-6) return { exx: epsBg, exy: 0, eyy: epsBg, ezz: epsBg, mxx: 1, mxy: 0, myy: 1, mzz: 1 };
  const exx = ((a * a + b * b) / det) * epsBg;
  const eyy = ((c * c + d * d) / det) * epsBg;
  const exy = ((a * c + b * d) / det) * epsBg;
  const ezz = (1 / det) * epsBg;
  return { exx, exy, eyy, ezz, mxx: exx, mxy: exy, myy: eyy, mzz: ezz };
}

/** Ostrzeżenia fizyczne dla danego płaszcza (do UI). */
export function cloakWarnings(cloak, lambda) {
  const w = [];
  if (cloak.kind === 'pendry') {
    const { R1, R2, reduced } = cloak;
    w.push('Wymaga ε i μ anizotropowych, niejednorodnych (ε_φ/ε_r = (r/(r−R1))²) — nie da się tego zrobić izotropowym dielektrykiem.');
    if (!reduced) w.push('μ ≠ 1: potrzebne materiały magnetyczne (SRR) — wąskie pasmo, straty.');
    if (reduced) w.push('Wersja zredukowana (μ=1): działa tylko dla TMz i odbija na granicy (niedopasowanie impedancji).');
    w.push(`Warstwa r ∈ [${(R1 * lambda).toExponential(2)}, ${(R2 * lambda).toExponential(2)}] m = [${(R1).toFixed(1)}λ, ${(R2).toFixed(1)}λ]; grubość musi być ≥ ~λ/2, by przybliżenie efektywne działało.`);
    w.push('Pasywny płaszcz jest wąskopasmowy (przyczynowość + relacje Kramersa–Kroniga). Szerokopasmowa niewidzialność jest niemożliwa.');
  } else {
    w.push('Płaszcz dywanowy: działa dla jednej polaryzacji (TMz), wąskie pasmo, wymaga anizotropii ε.');
    w.push('Quasi-konformalna wersja (bez anizotropii) jest możliwa dla cienkich wybrzuszeń, ale kosztem resztkowego odbicia.');
  }
  return w;
}
