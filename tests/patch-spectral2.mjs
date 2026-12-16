import fs from 'fs';
let p = 'js/ui/app.js';
let s = fs.readFileSync(p, 'utf8');

// 1) klucz presetu w stanie
s = s.replace(
  "    spectral: false, spectralN: 5, spectralSpread: 0.12,",
  "    spectral: false, spectralN: 5, spectralSpread: 0.12, specKey: 'sun',",
);

// 2) rebuild: lambda i wagi BIA Z PRESETU widmowego
const oldBlock = [
  "  let dfts = [{ comp, f: g.fNorm }];",
  "  if (state.settings.spectral && state.scene.sources.some((s2) => s2.type === 'tfsf' || s2.boxWorld)) {",
  "    const K = Math.max(3, Math.min(9, state.settings.spectralN | 0));",
  "    const sp = state.settings.spectralSpread;",
  "    dfts = [];",
  "    for (let k = 0; k < K; k++) {",
  "      const rel = 1 + sp * ((2 * k) / (K - 1) - 1);   // lambda_k = lambda0 * rel",
  "      dfts.push({ comp, f: g.fNorm / rel, label: 'l' + (k + 1) });",
  "    }",
  "  }",
].join('\n');

const newBlock = [
  "  let dfts = [{ comp, f: g.fNorm }];",
  "  if (state.settings.spectral && state.scene.sources.some((s2) => s2.type === 'tfsf' || s2.boxWorld)) {",
  "    const K = Math.max(3, Math.min(9, state.settings.spectralN | 0));",
  "    const lam0 = state.scene.lambda;",
  "    const lo = lam0 * (1 - state.settings.spectralSpread), hi = lam0 * (1 + state.settings.spectralSpread);",
  "    const spec = presetSpectrum(state.settings.specKey) || presetSpectrum('sun');",
  "    const picked = [];   // {lam, w}",
  "    if (spec.kind === 'mono') {",
  "      picked.push({ lam: spec.lambda, w: 1 });",
  "    } else if (spec.kind === 'lines') {",
  "      for (const L of spec.lines) if (L.lam >= lo && L.lam <= hi) picked.push({ lam: L.lam, w: L.w });",
  "      picked.sort((a, b) => b.w - a.w);",
  "      picked.length = Math.min(picked.length, K);",
  "    }",
  "    if (picked.length < 2) {",
  "      // widmo ciagle: K probek w oknie, waga = gestosc widmowa",
  "      picked.length = 0;",
  "      const dens = (lam) => {",
  "        let w = 0;",
  "        for (const sm of spec.samples(64)) if (Math.abs(sm.lam - lam) < (hi - lo) / 24) w = Math.max(w, sm.w);",
  "        return w;",
  "      };",
  "      for (let k = 0; k < K; k++) {",
  "        const lam = lo + ((hi - lo) * k) / (K - 1);",
  "        picked.push({ lam, w: Math.max(dens(lam), 1e-3) });",
  "      }",
  "    }",
  "    const wmax = Math.max(...picked.map((x) => x.w), 1e-12);",
  "    for (const x of picked) x.w /= wmax;",
  "    state.spectralPlan = picked;",
  "    dfts = picked.map((x, k) => ({ comp, f: g.dx / x.lam, w: x.w, label: 'l' + (k + 1) }));",
  "  }",
].join('\n');

if (!s.includes('const oldBlock')) {
  s = s.replace(oldBlock, newBlock);
}

// 3) preset -> stan + przebudowa gdy tryb widmowy wlaczony
s = s.replace(
  "  on('specPreset', 'change', (e) => drawSpectrum(e.target.value));",
  [
    "  on('specPreset', 'change', (e) => {",
    "    state.settings.specKey = e.target.value;",
    "    drawSpectrum(e.target.value);",
    "    if (state.settings.spectral) rebuild();",
    "  });",
  ].join('\n'),
);

// 4) karta: pokaz uzyte lambda
s = s.replace(
  "    <div class=\"hint\">Solver akumuluje DFT na K czestotliwosciach jednoczesnie; w widoku „suma widm” sklada je <b>niespojnie</b> (suma |E|^2) — tak wyglada swiatlo biale. Zrodlo powinno byc impulsem.</div>",
  "    <div class=\"hint\">Solver akumuluje DFT na K czestotliwosciach jednoczesnie; w widoku „suma widm” sklada je <b>niespojnie</b> (suma |E|^2). Wybor presetu widmowego ustawia, KTORE lambda i z jaka waga wchodza.</div>\n    ${(state.spectralPlan && state.settings.spectral) ? `<div class=\"hint mono\">λ/λ0 i wagi: ${state.spectralPlan.map((x) => `${(x.lam / state.scene.lambda).toFixed(2)}·${x.w.toFixed(2)}`).join(', ')}</div>` : ''}",
);
fs.writeFileSync(p, s);

// 5) solver: waga per akumulator
p = 'js/physics/fdtd2d.js';
s = fs.readFileSync(p, 'utf8');
s = s.replace(
  "          const ph = 2 / Math.max(1, d.count);\n          for (let p2 = 0; p2 < n; p2++) out[p2] += (d.re[p2] * d.re[p2] + d.im[p2] * d.im[p2]) * ph * ph;",
  "          const ph = (2 / Math.max(1, d.count)) * (d.w ?? 1);\n          for (let p2 = 0; p2 < n; p2++) out[p2] += (d.re[p2] * d.re[p2] + d.im[p2] * d.im[p2]) * ph * ph;",
);
s = s.replace(
  "  addDFT(comp, fNorm, label = '') {\n    const d = { comp, f: fNorm, label, re: new Float64Array(this.n), im: new Float64Array(this.n), count: 0 };",
  "  addDFT(comp, fNorm, label = '', w = 1) {\n    const d = { comp, f: fNorm, label, w, re: new Float64Array(this.n), im: new Float64Array(this.n), count: 0 };",
);
fs.writeFileSync(p, s);

// 6) worker: przekaz wagi
p = 'js/worker/solver.worker.js';
s = fs.readFileSync(p, 'utf8');
s = s.replace("for (const d of dfts || []) solver.addDFT(d.comp, d.f, d.label);",
  "for (const d of dfts || []) solver.addDFT(d.comp, d.f, d.label, d.w ?? 1);");
fs.writeFileSync(p, s);
console.log('patched');
