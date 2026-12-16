/**
 * scene.js — model sceny + gotowe scenariusze demonstracyjne.
 * Wszystko w metrach; λ w metrach. Oś y w GÓRĘ (fizyka).
 */

import { makeCylinderCloak, makeCarpetCloak } from '../physics/transformoptics.js';

let uid = 0;
export const newId = (p = 'obj') => `${p}_${(++uid).toString(36)}`;

export class Scene {
  constructor() {
    this.domain = { W: 24 * 550e-9, H: 16 * 550e-9 };
    this.lambda = 550e-9;
    this.pol = 'TMz';
    this.background = { id: 'vacuum' };
    this.objects = [];
    this.sources = [];
    // sondy są PEŁNOPRAWNYMI obiektami sceny (id, zaznaczanie, usuwanie, przesuwanie)
    this.notes = '';
  }

  add(o) {
    if (!o.id) o.id = newId(o.type || 'o');
    o.layer = o.layer || 'obiekty';
    this.objects.push(o);
    return o;
  }
  remove(id) { this.objects = this.objects.filter((o) => o.id !== id); }
  /** Sondy jako obiekty sceny (kompatybilne getterem dla starego kodu). */
  get probes() { return this.objects.filter((o) => o.isProbe); }
  addProbe({ x, y, comp = 'Ez', name } = {}) {
    const o = {
      id: newId('probe'), type: 'probe', x, y, w: 0, h: 0, rot: 0, z: 0, d: 1,
      name: name || ('sonda ' + (this.probes.length + 1)), layer: 'detektory',
      hidden: false, locked: false, isProbe: true, comp,
      material: { id: 'vacuum', exprs: {} },
    };
    return this.add(o);
  }
  byId(id) { return this.objects.find((o) => o.id === id); }
  clear() { this.objects = []; this.sources = []; }

  toJSON() {
    return {
      version: 1, domain: this.domain, lambda: this.lambda, pol: this.pol,
      background: this.background, notes: this.notes,
      objects: this.objects.map((o) => serializeObject(o)),
      sources: JSON.parse(JSON.stringify(this.sources)),
      probes: [],   // sondy są już w objects (isProbe); pole zostaje dla zgodności
    };
  }

  static fromJSON(j) {
    const s = new Scene();
    s.domain = j.domain; s.lambda = j.lambda; s.pol = j.pol || 'TMz';
    s.background = j.background || { id: 'vacuum' };
    s.notes = j.notes || '';
    s.objects = (j.objects || []).map(deserializeObject);
    s.sources = j.sources || [];
    // stare projekty miały sondy poza obiektami — przenosimy je do objects
    for (const p of (j.probes || [])) if (!p.id) s.addProbe({ x: p.x, y: p.y, comp: p.comp, name: p.name });
    return s;
  }
}

/** Obiekty z tensorField nie są serializowalne — zapisujemy tylko parametry i odtwarzamy. */
function serializeObject(o) {
  const { tensorField, ...rest } = o;
  const clean = {};
  // pola runtime (np. _profile ekranu) nie należą do projektu — i psułyby
  // wykrywanie 'niezapisanych zmian' (zmieniają się przy każdym pomiarze)
  for (const k of Object.keys(rest)) if (!k.startsWith('_')) clean[k] = rest[k];
  return JSON.parse(JSON.stringify(clean));
}
function deserializeObject(o) {
  if (o.cloak?.kind === 'pendry') return makeCylinderCloak(o.cloak);
  if (o.cloak?.kind === 'carpet') return makeCarpetCloak(o.cloak);
  return o;
}

// ---------------------------------------------------------------------------
const L = (n, lam) => n * lam;

/** Fala płaska TF/SF obejmująca domenę (margines = 2λ od PML). */
export function planeWaveSource(scene, { angle = 0, wave = {}, margin = 2 } = {}) {
  const lam = scene.lambda;
  const m = margin * lam;
  return {
    type: 'tfsf', angle, wave: { type: 'cw', amp: 1, f: 1, ...wave },
    boxWorld: { x0: m, y0: m, x1: scene.domain.W - m, y1: scene.domain.H - m },
    label: 'fala płaska',
  };
}

/** Wiązka gaussowska z lewej strony. */
export function beamSource(scene, { y0 = 0.5, waist = 2, wave = {}, angle = 0 } = {}) {
  const lam = scene.lambda;
  return {
    type: 'beam', angle,
    ixWorld: 2.2 * lam, iyWorld: y0 * scene.domain.H,
    halfWidthWorld: waist * lam,
    profile: 'gauss',
    wave: { type: 'cw', amp: 1, f: 1, ...wave },
    label: 'wiązka gaussowska',
  };
}

const pecSlab = (x, y, w, h, name = 'ekran PEC') => ({
  id: newId('slab'), type: 'rect', x, y, w, h, rot: 0, z: 0, d: 1,
  name, layer: 'obiekty', hidden: false, locked: false,
  material: { id: 'pec', exprs: {} },
});

/**
 * Ekran PEC od y=0 do y=H z dokładnie zadanymi szczelinami.
 * Buduje przesłony wypełniające CAŁĄ wysokość domeny — bez tego fala "opływa"
 * ekran górą/dolem i wzór dyfrakcyjny jest fałszywy.
 * slits: [{y, w}] — środek i szerokość szczeliny.
 */
function screenWithSlits(x, th, H, slits, mat = { id: 'pec', exprs: {} }) {
  const out = [];
  const sorted = [...slits].sort((a, b) => a.y - b.y);
  let cur = 0;
  let k = 0;
  for (const s of sorted) {
    const a = s.y - s.w / 2, b = s.y + s.w / 2;
    if (a > cur + 1e-12) { out.push({ a: cur, b: a }); }
    cur = Math.max(cur, b);
    k++;
  }
  if (cur < H - 1e-12) out.push({ a: cur, b: H });
  return out.filter((r) => r.b - r.a > 1e-4 * H).map((r, i) => ({
    id: newId('slab'), type: 'rect', x, y: (r.a + r.b) / 2, w: th, h: r.b - r.a, rot: 0, z: 0, d: 1,
    name: `przesłona ${i + 1}`, layer: 'obiekty', material: { ...mat },
  }));
}

/**
 * Komora obserwacyjna: ściany pochłaniające po bokach i z tyłu + ekran.
 * Dzięki temu w obszarze za przesłoną jest TYLKO światło ze szczelin
 * (brak fal z zewnątrz, brak rezonansów zamkniętej wnęki).
 */
/** Ekran obserwacyjny w domenie (bez ścian — te nie tłumiły w pomiarze). */
function observationScreen(s, x, H) {
  s.add({
    id: newId('scr'), type: 'rect', x, y: H / 2, w: 0.06 * s.lambda, h: H - L(3, s.lambda), rot: 0, z: 0, d: 1,
    name: 'ekran obserwacyjny', layer: 'detektory', isScreen: true, material: { id: 'vacuum', exprs: {} },
  });
}

function chamber(s, xFrom) {
  const lam = s.lambda, H = s.domain.H, W = s.domain.W;
  const wt = L(2.0, lam);          // grube ściany: ~1.5% przecieku (cienka 0.7λ puszczała 8%)
  // ŚCIANY MUSZĄ BYĆ WEWNĄTRZ PUDEŁKA TF/SF (margines 2λ): inaczej korekcje
  // TFSF wstrzykują pole w absorber i to ono „znika” nierówno (góra vs dół).
  const pad = L(2.2, lam);
  // koniec WNĘTRZA komory: tak, by cała ściana zmieściła się w pudełku TF/SF (margines 2λ)
  const xEnd = W - L(2.1, lam) - wt;
  // środek pasma ścian: od LICA przesłony (xFrom) do końca komory + grubość
  const wallW = (xEnd + wt) - xFrom, xMid = (xFrom + xEnd + wt) / 2;
  const wall = (x, y, w, h) => s.add({
    id: newId('wall'), type: 'rect', x, y, w, h, rot: 0, z: 0, d: 1,
    name: 'ściana komory (idealny absorber)', layer: 'obiekty', material: { id: 'perfect_absorber', exprs: {} },
  });
  wall(xMid, pad + wt / 2, wallW, wt);
  wall(xMid, H - pad - wt / 2, wallW, wt);
  wall(xEnd + wt / 2, H / 2, wt, H);
  const innerH = Math.max(L(2, lam), H - 2 * (pad + wt) - L(0.4, lam));
  s.add({
    id: newId('scr'), type: 'rect', x: L(15, lam), y: H / 2, w: 0.06 * lam, h: innerH, rot: 0, z: 0, d: 1,
    name: 'ekran obserwacyjny', layer: 'detektory', isScreen: true, material: { id: 'vacuum', exprs: {} },
  });
}

export const PRESETS = {
  young: {
    label: 'Doświadczenie Younga (2 szczeliny)',
    build(lam) {
      const s = new Scene();
      s.lambda = lam;
      s.domain = { W: L(26, lam), H: L(16, lam) };
      const H = s.domain.H, sx = L(9, lam), th = L(1.2, lam);
      // grubszy ekran pochłaniający: szczeliny 0.8λ (0.5λ byłoby pod odcięciem falowodu)
      const slits = [{ y: H / 2 - L(0.8, lam), w: L(0.8, lam) }, { y: H / 2 + L(0.8, lam), w: L(0.8, lam) }];
      for (const o of screenWithSlits(sx, th, H, slits, { id: 'pec', exprs: {} })) s.add(o);
      chamber(s, sx + th / 2);
      s.sources.push(planeWaveSource(s, { angle: 0 }));
      return s;
    },
  },
  grating: {
    label: 'Siatka dyfrakcyjna (8 szczelin)',
    build(lam) {
      const s = new Scene();
      s.lambda = lam;
      // Wyższa domena, żeby WSZYSTKIE 8 szczelin zmieściło się w świetle
      // komory (przy H=14λ tylko 4 środkowe były między ścianami absorberów).
      // Period 1.35λ: 8 szczelin zajmuje 10.35λ, a wewnętrzna wysokość
      // komory to ok. 11.6λ.
      s.domain = { W: L(24, lam), H: L(20, lam) };
      const H = s.domain.H, sx = L(8, lam), th = L(1.2, lam);
      const period = L(1.35, lam), n = 8;
      const slits = [];
      for (let i = 0; i < n; i++) slits.push({ y: H / 2 + (i - (n - 1) / 2) * period, w: L(0.9, lam) });
      for (const o of screenWithSlits(sx, th, H, slits, { id: 'pec', exprs: {} })) s.add(o);
      chamber(s, sx + th / 2);
      s.sources.push(planeWaveSource(s, { angle: 0 }));
      return s;
    },
  },
  prism: {
    label: 'Pryzmat (dyspersja, BK7)',
    build(lam) {
      const s = new Scene();
      s.lambda = lam;
      s.domain = { W: L(20, lam), H: L(14, lam) };
      s.add({
        id: newId('prism'), type: 'triangle', x: L(11, lam), y: L(7, lam), w: L(6, lam), h: L(6, lam), rot: 0,
        z: 0, d: 1, name: 'pryzmat BK7', layer: 'obiekty', material: { id: 'bk7', exprs: {} },
      });
      // Celowanie: 18° przechodziło NAD pryzmatem (wiązka trafiała w okolice
      // wierzchołka/obok i prawie nic nie przechodziło). Pozioma wiązka na
      // wysokości 0.39H przecina lewą i prawą ścianę pryzmatu w środku.
      s.sources.push(beamSource(s, { waist: 1.6, y0: 0.39, angle: 0, wave: { type: 'cw' } }));
      return s;
    },
  },
  waveguide: {
    label: 'Falowód warstwowy (SiO₂)',
    build(lam) {
      const s = new Scene();
      s.lambda = lam;
      s.domain = { W: L(26, lam), H: L(14, lam) };
      s.add({
        id: newId('wg'), type: 'rect', x: L(13, lam), y: L(7, lam), w: L(20, lam), h: L(1.2, lam), rot: 0,
        z: 0, d: 1, name: 'rdzeń falowodu', layer: 'obiekty', material: { id: 'silica', exprs: {} },
      });
      s.sources.push(beamSource(s, { waist: 0.7, y0: 0.5, wave: { type: 'pulse', bw: 0.35 } }));
      return s;
    },
  },
  photonic: {
    label: 'Kryształ fotoniczny (pręty Si)',
    build(lam) {
      const s = new Scene();
      s.lambda = lam;
      s.domain = { W: L(28, lam), H: L(16, lam) };
      const aP = L(1.2, lam), r = L(0.32, lam);
      for (let j = 0; j < 9; j++) {
        for (let i = 0; i < 9; i++) {
          const x = L(14, lam) - (4 * aP) + i * aP;
          const y = L(5, lam) + j * aP;
          s.add({
            id: newId('rod'), type: 'circle', x, y, w: 2 * r, h: 2 * r, rot: 0, z: 0, d: 1,
            name: `pręt ${i},${j}`, layer: 'kryształ', hidden: false,
            material: { id: 'si', exprs: {} },
          });
        }
      }
      s.sources.push(beamSource(s, { waist: 3.2, y0: 0.5, wave: { type: 'cw' } }));
      return s;
    },
  },
  negref: {
    label: 'Ujemne załamanie (ε<0, μ<0)',
    build(lam) {
      const s = new Scene();
      s.lambda = lam;
      s.domain = { W: L(20, lam), H: L(14, lam) };
      s.add({
        id: newId('nimg'), type: 'triangle', x: L(12, lam), y: L(7, lam), w: L(6, lam), h: L(6, lam), rot: Math.PI,
        z: 0, d: 1, name: 'metamateriał n<0', layer: 'obiekty',
        material: { id: 'custom', exprs: { eps: '-4', mu: '-1' } },
      });
      s.sources.push(beamSource(s, { waist: 2.0, y0: 0.5, angle: 12 }));
      return s;
    },
  },
  pendry: {
    label: 'Płaszcz Pendry’ego (cylindryczny)',
    build(lam) {
      const s = new Scene();
      s.lambda = lam;
      s.domain = { W: L(26, lam), H: L(18, lam) };
      const cx = L(14, lam), cy = L(9, lam);
      s.add(pecSlab(cx, cy, 2 * L(1.6, lam), 2 * L(1.6, lam), 'obiekt ukryty (PEC)'));
      s.objects[s.objects.length - 1].type = 'circle';
      s.add(makeCylinderCloak({ cx, cy, R1: L(1.8, lam), R2: L(5, lam) }));
      s.sources.push(planeWaveSource(s, { angle: 0 }));
      s.addProbe({ x: L(22, lam), y: L(9, lam), comp: 'Ez', name: 'cień' });
      return s;
    },
  },
  carpet: {
    label: 'Płaszcz dywanowy (carpet cloak)',
    build(lam) {
      const s = new Scene();
      s.lambda = lam;
      s.domain = { W: L(26, lam), H: L(16, lam) };
      const cx = L(13, lam);
      // zwierciadło z wybrzuszeniem
      s.add({
        id: newId('bump'), type: 'polygon', x: cx, y: L(4, lam), w: L(7, lam), h: L(1.6, lam), rot: 0,
        z: 0, d: 1, name: 'wybrzuszenie PEC', layer: 'obiekty',
        points: [[-0.5, -0.5], [0.5, -0.5], [0.5, -0.35], [-0.5, -0.35]],
        material: { id: 'pec', exprs: {} },
      });
      s.add(makeCarpetCloak({ cx, cy: L(5.6, lam), halfWidth: L(3.5, lam), height: L(1.1, lam), H: L(2.6, lam) }));
      s.sources.push(planeWaveSource(s, { angle: -25 }));
      return s;
    },
  },
  absorber: {
    label: 'Ekran pochłaniający (anechoiczny)',
    build(lam) {
      const s = new Scene();
      s.lambda = lam;
      s.domain = { W: L(26, lam), H: L(16, lam) };
      const H = s.domain.H;
      // 4λ warstwy absorbera (ε≈1.05, tanδ=0.15) na ścianie PEC
      const dAbs = 4 * lam;
      s.add({
        id: newId('abs'), type: 'rect', x: L(18, lam) - dAbs / 2, y: H / 2, w: dAbs, h: H, rot: 0, z: 0, d: 1,
        name: 'absorber 4λ', layer: 'obiekty',
        material: { id: 'absorber_soft', dispersion: true, exprs: {} },
      });
      s.add({ id: newId('wall'), type: 'rect', x: L(20, lam), y: H / 2, w: L(6, lam), h: H, rot: 0, z: 0, d: 1,
        name: 'ściana PEC', layer: 'obiekty', material: { id: 'pec', exprs: {} } });
      s.sources.push(planeWaveSource(s, { angle: 0 }));
      return s;
    },
  },
  mie: {
    label: 'Rozpraszanie Mie (cylinder PEC)',
    build(lam) {
      const s = new Scene();
      s.lambda = lam;
      s.domain = { W: L(20, lam), H: L(20, lam) };
      s.add({
        id: newId('cyl'), type: 'circle', x: L(10, lam), y: L(10, lam), w: 2 * L(0.8, lam), h: 2 * L(0.8, lam),
        rot: 0, z: 0, d: 1, name: 'cylinder PEC', layer: 'obiekty', material: { id: 'pec', exprs: {} },
      });
      s.sources.push(planeWaveSource(s, { angle: 0 }));
      return s;
    },
  },
  slab: {
    label: 'Płytka dielektryczna (Fresnel)',
    build(lam) {
      const s = new Scene();
      s.lambda = lam;
      s.domain = { W: L(22, lam), H: L(14, lam) };
      s.add({
        id: newId('slab'), type: 'rect', x: L(14, lam), y: L(7, lam), w: L(4, lam), h: L(12, lam), rot: 0,
        z: 0, d: 1, name: 'płytka BK7', layer: 'obiekty', material: { id: 'bk7', exprs: {} },
      });
      s.sources.push(planeWaveSource(s, { angle: 0 }));
      return s;
    },
  },
  empty: {
    label: 'Pusta domena (fala płaska)',
    build(lam) {
      const s = new Scene();
      s.lambda = lam;
      s.domain = { W: L(20, lam), H: L(14, lam) };
      s.sources.push(planeWaveSource(s, { angle: 0 }));
      return s;
    },
  },
};

export function buildPreset(key, lam) {
  const p = PRESETS[key];
  if (!p) return new Scene();
  const s = p.build(lam);
  s.notes = p.label;
  return s;
}
