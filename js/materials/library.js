/**
 * library.js — biblioteka materiałów: n(λ), k(λ), modele dyspersji.
 *
 * Źródła danych (jawnie, bo to nie są liczby "z kapelusza"):
 *  - BK7: Schott catalog, wzór Sellmeiera (B1..B3, C1..C3) — 0.3–2.5 µm.
 *  - SiO2 (topiona krzemionka): Malitson 1965, Sellmeier.
 *  - Si, GaAs: tablice n,k (Aspnes/Handbook of Optics), interpolacja liniowa.
 *  - Au, Ag, Al, Cu: Rakic et al., Appl. Opt. 37, 5271 (1998) — model Drude-Lorentz,
 *    dopasowany 0.1–6 eV (błąd rzędu kilku %; NIE używaj w dalekim UV).
 *  - ITO: model Drude, parametry silnie zależne od domieszkowania (podane typowe).
 *  - Woda (mikrofale): Debye, tau = 8.27 ps, eps_s = 80.
 *
 * Konwencja czasowa: e^{-iωt} => ε'' > 0 oznacza straty (ośrodki absorbujące).
 * ε(ω) = ε∞ − ωp²/(ω²+iγω)  (Drude)
 * ε(ω) = ε∞ + Σ f_j ωp²/(ω_j²−ω²−iωΓ_j)  (Drude–Lorentz, Rakic)
 * ε(ω) = ε∞ + Δε/(1−iωτ)  (Debye)
 * Sellmeier n² = 1 + Σ B_i λ²/(λ²−C_i) jest równoważny sumie oscylatorów Lorentza
 * o zerowym tłumieniu (B_i ↔ siła, C_i ↔ ω0²), więc ADE obsługuje go bez specjalnego kodu.
 */

export const EV = 1.602176634e-19;
export const HBAR = 1.054571817e-34;
export const C0 = 299792458;
/** eV -> rad/s */
export const ev2w = (ev) => (ev * EV) / HBAR;

export const MATERIALS = [
  {
    id: 'vacuum', name: 'Próżnia', category: 'ośrodki',
    model: { type: 'constant', eps: 1 },
    color: '#0b0f19', notes: 'ε=μ=1. η0=377 Ω.',
  },
  {
    id: 'air', name: 'Powietrze (1 atm)', category: 'ośrodki',
    model: { type: 'constant', n: 1.000293 },
    color: '#101826', notes: 'n−1 = 2.93e-4 @589 nm; dyspersja pomijalna w tym modelu.',
  },
  {
    id: 'water_vis', name: 'Woda (optyka)', category: 'ośrodki',
    model: { type: 'constant', n: 1.3330 },
    color: '#0d2233', notes: 'n=1.333 @589 nm. Dla mikrofal użyj "Woda (Debye)".',
  },
  {
    id: 'water_debye', name: 'Woda (Debye, mikrofale)', category: 'ośrodki',
    model: { type: 'debye', epsInf: 5.2, dEps: 74.8, tau: 8.27e-12 },
    color: '#0d2233', notes: 'ε_s=80 @DC, relaksacja 8.27 ps. Absorpcja mikrofal w tkankach.',
  },
  {
    id: 'bk7', name: 'Szkło BK7', category: 'dielektryki',
    model: { type: 'sellmeier', B: [1.03961212, 0.231792344, 1.01046945], C: [0.00600069867, 0.0200179144, 103.560653] },
    color: '#9fd6ff', notes: 'Schott. n=1.5168 @587.6 nm. Zakres 0.3–2.5 µm.',
  },
  {
    id: 'silica', name: 'Krzemionka (SiO₂)', category: 'dielektryki',
    model: { type: 'sellmeier', B: [0.6961663, 0.4079426, 0.8974794], C: [0.0684043 ** 2, 0.1162414 ** 2, 9.896161 ** 2] },
    color: '#b9e6ff', notes: 'Malitson. n=1.4585 @587.6 nm. Falowody, światłowody.',
  },
  {
    id: 'pmma', name: 'PMMA (plexi)', category: 'dielektryki',
    model: { type: 'cauchy', A: 1.491, B: 0.0031, C: 0.0000 },
    color: '#cfe9ff', notes: 'Cauchy n=A+B/λ². n≈1.492 @589 nm.',
  },
  {
    id: 'alumina', name: 'Al₂O₃ (szafir)', category: 'dielektryki',
    model: { type: 'constant', n: 1.766 },
    color: '#d8ecff', notes: 'n_o=1.768, n_e=1.760 (dwójłomność ~1%); tu uśrednione.',
  },
  {
    id: 'sin', name: 'Si₃N₄', category: 'dielektryki',
    model: { type: 'constant', n: 2.0 },
    color: '#e6f7ff', notes: 'n≈2.0 w widzialnym; fotoniczne platformy.',
  },
  {
    id: 'si', name: 'Krzem (Si)', category: 'półprzewodniki',
    model: { type: 'table', table: [[400, 5.57, 0.387], [450, 4.67, 0.15], [500, 4.30, 0.073], [550, 4.07, 0.038], [600, 3.95, 0.021], [650, 3.85, 0.014], [700, 3.78, 0.010], [800, 3.69, 0.006], [1000, 3.57, 0.002], [1500, 3.48, 0.0], [2000, 3.46, 0.0]] },
    color: '#5a6b7a', notes: 'Tablice n,k (Aspnes). Silna absorpcja < 1.1 µm (przerwa 1.12 eV).',
  },
  {
    id: 'gaas', name: 'GaAs', category: 'półprzewodniki',
    model: { type: 'table', table: [[600, 4.2, 0.35], [700, 3.9, 0.18], [800, 3.68, 0.09], [900, 3.55, 0.03], [1000, 3.49, 0.005], [1500, 3.38, 0.0]] },
    color: '#4f5f6d', notes: 'Przerwa 1.42 eV (875 nm). Nieliniowość χ² wysoka (SHG).',
  },
  {
    id: 'inp', name: 'InP', category: 'półprzewodniki',
    model: { type: 'constant', n: 3.5 },
    color: '#4a5a68', notes: 'n≈3.5 @1.55 µm (telekom).',
  },
  {
    id: 'au', name: 'Złoto (Au)', category: 'metale',
    model: { type: 'drudeLorentz', epsInf: 1, wp: ev2w(9.03), terms: [
      { f: 0.760, g: ev2w(0.053), w0: ev2w(0.0) },
      { f: 0.024, g: ev2w(0.241), w0: ev2w(0.415) },
      { f: 0.010, g: ev2w(0.345), w0: ev2w(0.830) },
      { f: 0.071, g: ev2w(0.870), w0: ev2w(1.673) },
      { f: 0.601, g: ev2w(2.494), w0: ev2w(2.293) } ] },
    color: '#ffcc55', notes: 'Rakic 1998 (Drude+4 Lorentza). Pasmo 0.1–6 eV. UWAGA: przy 550 nm model daje ε″≈10, dane J&C ≈2 — straty są zawyżone, traktuj jako górną granicę.',
  },
  {
    id: 'ag', name: 'Srebro (Ag)', category: 'metale',
    model: { type: 'drudeLorentz', epsInf: 1, wp: ev2w(9.01), terms: [
      { f: 0.845, g: ev2w(0.048), w0: ev2w(0.0) },
      { f: 0.065, g: ev2w(3.886), w0: ev2w(4.09) },
      { f: 0.124, g: ev2w(0.452), w0: ev2w(5.01) },
      { f: 0.011, g: ev2w(4.0), w0: ev2w(5.78) } ] },
    color: '#dfe8f0', notes: 'Rakic 1998. Najniższe straty w widzialnym; plazmon ≈ 410 nm. Straty modelu mogą być zawyżone — patrz uwaga przy złocie.',
  },
  {
    id: 'al', name: 'Aluminium (Al)', category: 'metale',
    model: { type: 'drudeLorentz', epsInf: 1, wp: ev2w(14.98), terms: [
      { f: 0.523, g: ev2w(0.047), w0: ev2w(0.0) },
      { f: 0.227, g: ev2w(0.333), w0: ev2w(0.162) },
      { f: 0.050, g: ev2w(0.312), w0: ev2w(1.544) },
      { f: 0.166, g: ev2w(1.351), w0: ev2w(1.808) },
      { f: 0.030, g: ev2w(3.382), w0: ev2w(3.473) } ] },
    color: '#d9dde2', notes: 'Rakic 1998. Plazmon ≈ 200 nm (UV); warstwy odbijające UV/DUV.',
  },
  {
    id: 'cu', name: 'Miedź (Cu)', category: 'metale',
    model: { type: 'drudeLorentz', epsInf: 1, wp: ev2w(10.83), terms: [
      { f: 0.575, g: ev2w(0.030), w0: ev2w(0.0) },
      { f: 0.061, g: ev2w(0.378), w0: ev2w(0.291) },
      { f: 0.104, g: ev2w(1.056), w0: ev2w(2.957) },
      { f: 0.723, g: ev2w(3.213), w0: ev2w(5.3) } ] },
    color: '#e8a06a', notes: 'Rakic 1998.',
  },
  {
    id: 'perfect_absorber', name: 'Ekran całkowicie pochłaniający (nieistniejący w rzeczywistości)',
    category: 'absorbenty', model: { type: 'idealAbsorber', sigmaScale: 1 },
    color: '#000000', notes:
      'IDEAŁ, nie materiał: σ_e = σ_m (przewodnictwo elektryczne i "magnetyczne" dobrane tak, że impedancja pozostaje Z=1). Dlatego nie odbija NIC przy dowolnej grubości i pochłania wszystko. W rzeczywistości nie istnieje, bo magnetyczne przewodnictwo wymaga monopoli magnetycznych; PML w symulatorze to ta sama idea. Używaj jako granicy "idealna ściana".',
  },
  {
    id: 'screen_black', name: 'Ekran pochłaniający (czarny)', category: 'absorbenty',
    model: { type: 'lossyDielectric', eps: 1.0, tanD: 0.7, plasmaFrac: 0.5 },
    color: '#15181d', notes: 'Gruby (~1.2λ) ekran: pochłania ~99%, odbija ~2% mocy (−16 dB). Cienki ekran nie może tego zrobić — ograniczenie przyczynowości. Zamiast PEC daje czysty obraz dyfrakcyjny bez fali stojącej.',
  },
  {
    id: 'absorber', name: 'Absorber stratny (Dallenbach, ε′+iε″)', category: 'absorbenty',
    model: { type: 'lossyDielectric', eps: 3.0, tanD: 0.6, plasmaFrac: 0.5 },
    color: '#2b2f36', notes: 'Warstwa stratna na metalu (Dallenbach) lub wolno stojąca. ε″>0 pochłania, ale odbicie nie znika szerokopasmowo. Parametry zadane przy λ projektowej.',
  },
  {
    id: 'absorber_soft', name: 'Absorber miękki (n≈1, małe straty)', category: 'absorbenty',
    model: { type: 'lossyDielectric', eps: 1.05, tanD: 0.15, plasmaFrac: 0.3 },
    color: '#33383f', notes: 'Pianka absorbera (ECCOSORB/anechoiczna) — dopasowana impedancja, małe straty. Wymaga grubości ~λ, żeby pochłonąć.',
  },
  {
    id: 'ito', name: 'ITO (transparentny przewodnik)', category: 'metamateriały',
    model: { type: 'drude', epsInf: 3.7, wp: 1.9e15, gamma: 1.5e14 },
    color: '#8fd0ff', notes: 'Typowe dla 10% Sn: przejście ENZ (ε_r=0) ≈ 1300–1600 nm. Silnie zależne od domieszkowania.',
  },
  {
    id: 'enz', name: 'Metamateriał ENZ (ε≈0.05)', category: 'metamateriały',
    model: { type: 'constant', eps: 0.05 },
    color: '#a0ffe0', notes: 'Model efektywny. Realizacja: falowód na odcięciu / ITO w NIR.',
  },
  {
    id: 'mu_neg', name: 'Metamateriał μ<0 (efekt.)', category: 'metamateriały',
    model: { type: 'constant', eps: 2.0, mu: -1.0 },
    color: '#ff9ecb', notes: 'Efektywny ośrodek μ<0; realne SRR pasmo wąskie + straty.',
  },
  {
    id: 'pec', name: 'PEC (przewodnik idealny)', category: 'metale',
    model: { type: 'pec' },
    color: '#777777', notes: 'σ=∞: E_t=0, brak wnikania. Granica modelu, nie materiał.',
  },
  {
    id: 'pmc', name: 'PMC (magnetyczny idealny)', category: 'metale',
    model: { type: 'pmc' },
    color: '#888888', notes: 'H_t=0. Używane jako symetria / warunek brzegowy.',
  },
];

export const MAT_BY_ID = Object.fromEntries(MATERIALS.map((m) => [m.id, m]));

/**
 * Krycie przy rysowaniu obiektu na płótnie (1 = nieprzezroczysty).
 * Metale, PEC i absorbery są fizycznie nieprzezroczyste — rysowanie ich
 * jako „szkła” (42%) było mylące. Dielektryki zostają półprzezroczyste,
 * żeby było widać pole w środku.
 */
/** Dane cieplne: rho [kg/m3], cp [J/(kg·K)] — dla typowych temperatur pokojowych. */
export const MATERIAL_THERMAL = {
  vacuum: { rho: 1.2, cp: 1005 }, air: { rho: 1.2, cp: 1005 },
  water_vis: { rho: 997, cp: 4182 }, water_debye: { rho: 997, cp: 4182 },
  bk7: { rho: 2510, cp: 858 }, silica: { rho: 2200, cp: 703 }, pmma: { rho: 1190, cp: 1470 },
  alumina: { rho: 3900, cp: 880 }, sin: { rho: 3100, cp: 700 },
  si: { rho: 2329, cp: 700 }, gaas: { rho: 5320, cp: 330 }, inp: { rho: 4810, cp: 310 },
  au: { rho: 19300, cp: 129 }, ag: { rho: 10490, cp: 235 }, al: { rho: 2700, cp: 897 }, cu: { rho: 8960, cp: 385 },
  ito: { rho: 7120, cp: 340 }, enz: { rho: 1200, cp: 1000 }, mu_neg: { rho: 1200, cp: 1000 },
  pec: { rho: 8960, cp: 385 }, pmc: { rho: 8960, cp: 385 },
  absorber: { rho: 300, cp: 1000 }, absorber_soft: { rho: 100, cp: 1200 }, screen_black: { rho: 250, cp: 900 },
};

export const MATERIAL_OPACITY = {
  pec: 0.92, pmc: 0.92, screen_black: 0.97,
  absorber: 0.92, absorber_soft: 0.9,
  au: 0.9, ag: 0.9, al: 0.9, cu: 0.9, ito: 0.6,
};

// --- Ewaluacja ε(λ) ---------------------------------------------------------
/** Zwraca zespolone ε = [re, im] dla modelu materiału (bez μ). */
export function epsModel(model, lamM) {
  const w = (2 * Math.PI * C0) / lamM;
  switch (model.type) {
    case 'constant':
      if (model.eps !== undefined) return [model.eps, model.k ? -model.k : 0];
      if (model.n !== undefined) return [model.n * model.n, 0];
      return [1, 0];
    case 'pec': return [-1e8, 1e8];
    case 'pmc': return [1, 0];
    case 'cauchy': {
      const um = lamM * 1e6;
      const n = model.A + model.B / (um * um) + model.C / (um ** 4);
      return [n * n, 0];
    }
    case 'sellmeier': {
      const um = lamM * 1e6;
      let n2 = 1;
      for (let i = 0; i < model.B.length; i++) n2 += (model.B[i] * um * um) / (um * um - model.C[i]);
      return [n2, 0];
    }
    case 'drude': {
      const { epsInf = 1, wp, gamma } = model;
      // ε = ε∞ − wp²/(ω²+iγω)
      const den = w * w * w * w + gamma * gamma * w * w;
      const re = epsInf - (wp * wp * (w * w)) / den;
      const im = (wp * wp * gamma * w) / den; // ε'' > 0 => straty
      return [re, im];
    }
    case 'drudeLorentz': {
      let re = model.epsInf, im = 0;
      const wp2 = model.wp * model.wp;
      for (const t of model.terms) {
        const num = t.f * wp2;
        const dRe = t.w0 * t.w0 - w * w;
        const dIm = t.g * w;
        const den = dRe * dRe + dIm * dIm;
        re += (num * dRe) / den;
        im += (num * dIm) / den;
      }
      return [re, im];
    }
    case 'lossyDielectric': {
      // Z definicji modelu (patrz polesOf): ε' = eps, ε'' = eps·tanδ przy λ projektowej.
      return [model.eps, model.tanD * model.eps];
    }
    case 'debye': {
      const { epsInf = 1, dEps, tau } = model;
      const den = 1 + w * w * tau * tau;
      return [epsInf + dEps / den, (dEps * w * tau) / den];
    }
    case 'table': {
      const nm = lamM * 1e9;
      const T = model.table;
      if (nm <= T[0][0]) return [T[0][1] ** 2 - T[0][2] ** 2, 2 * T[0][1] * T[0][2]];
      if (nm >= T[T.length - 1][0]) { const t = T[T.length - 1]; return [t[1] ** 2 - t[2] ** 2, 2 * t[1] * t[2]]; }
      for (let i = 0; i < T.length - 1; i++) {
        if (nm >= T[i][0] && nm <= T[i + 1][0]) {
          const u = (nm - T[i][0]) / (T[i + 1][0] - T[i][0]);
          const n = T[i][1] * (1 - u) + T[i + 1][1] * u;
          const k = T[i][2] * (1 - u) + T[i + 1][2] * u;
          return [n * n - k * k, 2 * n * k];
        }
      }
      return [1, 0];
    }
    default: return [1, 0];
  }
}

export function nk(matId, lamM) {
  const mat = MAT_BY_ID[matId] ?? MAT_BY_ID.vacuum;
  const [er, ei] = epsModel(mat.model, lamM);
  const mod = Math.hypot(er, ei);
  const n = Math.sqrt(Math.max(0, (mod + er) / 2));
  const k = Math.sqrt(Math.max(0, (mod - er) / 2));
  return { n, k };
}

/** ε(λ) rzeczywiste tam, gdzie używamy statycznej mapy (bez ADE). */
export function staticEps(matId, lamM) {
  const mat = MAT_BY_ID[matId] ?? MAT_BY_ID.vacuum;
  const m = mat.model;
  if (m.type === 'pec') return { eps: -1e8, mu: 1e8, pec: true };
  const [er] = epsModel(m, lamM);
  return { eps: er, mu: m.mu ?? 1 };
}

/**
 * Zamienia model materiału na listę biegunów ADE w jednostkach FIZYCZNYCH.
 * Zwraca [{kind:'drude'|'lorentz'|'debye', wp, gamma, w0, K, dEps, tau, epsInf}]
 * UWAGA: bieguny Lorentz o zerowym tłumieniu (Sellmeier) leżą w UV i narzucają
 * ograniczenie dt < 2/ω0 — patrz estimator.js (stabilityCheck).
 */
export function polesOf(matId, lamM = 550e-9) {
  const mat = MAT_BY_ID[matId];
  if (!mat) return { epsInf: 1, poles: [] };
  const m = mat.model;
  switch (m.type) {
    case 'drude': return { epsInf: m.epsInf ?? 1, poles: [{ kind: 'drude', wp: m.wp, gamma: m.gamma }] };
    case 'drudeLorentz': {
      const poles = m.terms.map((t) => ({ kind: 'lorentz', w0: t.w0, gamma: t.g, K: t.f * m.wp * m.wp }));
      if (m.terms[0].w0 === 0) {
        // pierwszy człon Rakica to czysty Drude (w0=0) -> lepiej jako Drude
        poles.shift();
        poles.unshift({ kind: 'drude', wp: Math.sqrt(m.terms[0].f) * m.wp, gamma: m.terms[0].g });
      }
      return { epsInf: m.epsInf, poles };
    }
    case 'debye': return { epsInf: m.epsInf, poles: [{ kind: 'debye', dEps: m.dEps, tau: m.tau }] };
    case 'lossyDielectric': {
      // Dokładnie: ε = ε∞ − wp²/(ω²+iγω)  ⇒  ε′ = ε∞ − f/(1+g²), ε″ = f·g/(1+g²), g = γ/ω.
      // Wybieramy g = 1 (γ = ω0), wtedy ε″ = f/2 i ε′ = ε∞ − f/2:
      //   f = 2ε″  →  wp² = 2ε″·ω0² ,  ε∞ = ε′ + ε″ ,  γ = ω0.
      const w0 = (2 * Math.PI * C0) / lamM;
      const epp = m.tanD * m.eps;
      return {
        epsInf: m.eps + epp,
        poles: [{ kind: 'drude', wp: Math.sqrt(2 * epp) * w0, gamma: w0 }],
      };
    }
    case 'sellmeier': {
      const poles = m.B.map((B, i) => {
        const lam0 = Math.sqrt(m.C[i]) * 1e-6; // C w µm²
        const w0 = (2 * Math.PI * C0) / lam0;
        return { kind: 'lorentz', w0, gamma: 0, K: B * w0 * w0 };
      });
      return { epsInf: 1, poles };
    }
    default: return { epsInf: 1, poles: [] };
  }
}

/** Orientacyjny kolor materiału do UI (z ε w 550 nm -> n,k -> kolor). */
export function materialSwatch(matId, lamM = 550e-9) {
  const { n, k } = nk(matId, lamM);
  if (k > 0.5) return '#3b4450';
  const eps = n * n;
  if (eps < 0) return '#4a5568';
  const refl = ((n - 1) / (n + 1)) ** 2;
  const l = Math.min(1, 0.25 + 0.75 * (1 - refl));
  const r = Math.round(140 + 110 * (1 - refl));
  return `rgba(${r},${Math.round(r * 1.02)},${Math.round(r * 1.08)},1)`;
}
