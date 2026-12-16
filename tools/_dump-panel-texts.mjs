// Wypisuje wszystkie teksty (PL) z czterech kart panelu, do przetłumaczenia.
import fs from 'fs';
const s = fs.readFileSync('js/ui/app.js', 'utf8');

function bodyOf(name) {
  const i = s.indexOf('function ' + name + '(');
  const start = s.indexOf('{', i);
  let d = 0;
  for (let k = start; k < s.length; k++) {
    if (s[k] === '{') d++;
    else if (s[k] === '}') { d--; if (d === 0) return s.slice(start, k + 1); }
  }
  return '';
}

const names = ['sourcePanelHTML', 'matPanelHTML', 'metricsPanelHTML', 'numPanelHTML'];
const out = new Set();
for (const n of names) {
  const b = bodyOf(n);
  // literały '...'
  for (const m of b.matchAll(/'([^'\\\n]{3,120})'/g)) {
    const v = m[1].trim();
    if (!/[a-ząćęłńóśźż]/i.test(v)) continue;
    if (/^[a-z0-9_-]+$/.test(v)) continue;      // identyfikatory
    if (/^[\d.%/+\- ]+$/.test(v)) continue;
    out.add(v);
  }
  // tekst w template literal poza ${...}
  for (const m of b.matchAll(/`([^`]+)`/g)) {
    const raw = m[1].replace(/\$\{[^}]*\}/g, ' ');
    for (const part of raw.split(/[<>\n]/)) {
      let t = part.trim().replace(/\\s+/g, ' ');
      if (t.length >= 3 && /[a-ząćęłńóśźż]/i.test(t)) out.add(t.replace(/^['"]|['"]$/g, ''));
    }
  }
}
const list = [...out].filter((t) => !/^[\d\s.,:%()]+$/.test(t)).sort((a, b) => a.localeCompare(b, 'pl'));
console.log(list.join('\n'));
console.log('\n--- razem:', list.length);
