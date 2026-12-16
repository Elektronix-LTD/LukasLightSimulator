import fs from 'fs';

// 1) stан + rebuild: K akumulatorów DFT
let p = 'js/ui/app.js';
let s = fs.readFileSync(p, 'utf8');
s = s.replace(
  "    dftComp: 'Ez', autoRange: true, vmin: -1, vmax: 1,",
  "    dftComp: 'Ez', autoRange: true, vmin: -1, vmax: 1,\n    spectral: false, spectralN: 5, spectralSpread: 0.12,",
);
s = s.replace(
  "  const dfts = [{ comp, f: g.fNorm }];",
  [
    "  let dfts = [{ comp, f: g.fNorm }];",
    "  if (state.settings.spectral && hasTFSF) {",
    "    const K = Math.max(3, Math.min(9, state.settings.spectralN | 0));",
    "    const sp = state.settings.spectralSpread;",
    "    dfts = [];",
    "    for (let k = 0; k < K; k++) {",
    "      const rel = 1 + sp * ((2 * k) / (K - 1) - 1);   // lambda_k = lambda0 * rel",
    "      dfts.push({ comp, f: g.fNorm / rel, label: 'l' + (k + 1) });",
    "    }",
    "  }",
  ].join('\n'),
);

// panel źródła: sekcja widmowa (bez template literal z ${})
const sec = [
  '  <div class="group"><div class="groupTitle">Widmo (wiele fal naraz)</div>',
  '    ' + '${rowHTML(\'tryb widmowy\', `<input id="spectralOn" type="checkbox" ' + '${state.settings.spectral ? \'checked\' : \'\'}' + ' style="flex:0">`)}',
  '    ' + '${rowHTML(\'liczba fal\', `<input id="spectralN" type="number" min="3" max="9" step="2" value="' + '${state.settings.spectralN}' + '">`)}',
  '    ' + '${rowHTML(\'rozpiętosc\', `<input id="spectralSpread" type="number" min="0.02" max="0.4" step="0.02" value="' + '${state.settings.spectralSpread}' + '">`)}',
  '    <div class="hint">Solver akumuluje DFT na K czestotliwosciach jednoczesnie; w widoku „suma widm” sklada je <b>niespojnie</b> (suma |E|^2) — tak wyglada swiatlo biale. Zrodlo powinno byc impulsem.</div>',
  '  </div>',
].join('\n');
s = s.replace('  <div class="group"><div class="groupTitle">Polaryzacja (analitycznie)</div>', sec + '\n  <div class="group"><div class="groupTitle">Polaryzacja (analitycznie)</div>');

s = s.replace(
  "  on('specPreset', 'change', (e) => drawSpectrum(e.target.value));",
  [
    "  on('specPreset', 'change', (e) => drawSpectrum(e.target.value));",
    "  on('spectralOn', 'change', (e) => { state.settings.spectral = e.target.checked; rebuild(); });",
    "  on('spectralN', 'change', (e) => { state.settings.spectralN = +e.target.value; rebuild(); });",
    "  on('spectralSpread', 'change', (e) => { state.settings.spectralSpread = +e.target.value; rebuild(); });",
  ].join('\n'),
);

// widok: auto-przełączanie koloru dla nowego trybu
s = s.replace("const signed = ['Ez','Hx','Hy','Ex','Ey','Hz','phase','scattered'].includes(e.target.value);",
  "const signed = ['Ez','Hx','Hy','Ex','Ey','Hz','phase','scattered'].includes(e.target.value);");
fs.writeFileSync(p, s);

// 2) index.html: opcja widoku
p = 'index.html';
s = fs.readFileSync(p, 'utf8');
s = s.replace('<option value="dftAmp">|E| (DFT, stan ustalony)</option>',
  '<option value="dftAmp">|E| (DFT, stan ustalony)</option>\n        <option value="spectral">suma widm (K fal, niespojnie)</option>');
fs.writeFileSync(p, s);

// 3) solver: computeDisplay 'spectral'
p = 'js/physics/fdtd2d.js';
s = fs.readFileSync(p, 'utf8');
s = s.replace("      case 'phase': {", [
  "      case 'spectral': {",
  "        // Niespojna suma widm: sum_k |E_k|^2 — tak wyglada swiatlo biale.",
  "        const comp0 = tm ? 'Ez' : 'Hz';",
  "        const ds = this.dfts.filter((d) => d.comp === comp0);",
  "        out.fill(0);",
  "        for (const d of ds) {",
  "          const ph = 2 / Math.max(1, d.count);",
  "          for (let p2 = 0; p2 < n; p2++) out[p2] += (d.re[p2] * d.re[p2] + d.im[p2] * d.im[p2]) * ph * ph;",
  "        }",
  "        break;",
  "      }",
  "      case 'phase': {",
].join('\n'));
fs.writeFileSync(p, s);

console.log('patched');
