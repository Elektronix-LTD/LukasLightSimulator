// Spójność tłumaczeń: każdy klucz musi istnieć we wszystkich 6 obcych językach.
import { DICT, LANGS } from '../js/core/i18n.js';

const langs = LANGS.map((l) => l.id).filter((id) => id !== 'pl');
const keys = Object.keys(DICT.en);
const problems = [];

for (const id of langs) {
  const d = DICT[id];
  if (!d) { problems.push(`brak słownika: ${id}`); continue; }
  const missing = keys.filter((k) => !d[k] || !String(d[k]).trim());
  if (missing.length) problems.push(`${id}: brakuje ${missing.length} kluczy → ${missing.slice(0, 6).join(' | ')}`);
  const extra = Object.keys(d).filter((k) => !keys.includes(k));
  if (extra.length) problems.push(`${id}: ${extra.length} nieznanych kluczy → ${extra.slice(0, 6).join(' | ')}`);
}

console.log('języki:', LANGS.map((l) => l.id).join(', '));
console.log('kluczy w PL:', keys.length, '| tłumaczeń na język:', langs.length);
if (problems.length) { console.log('\nPROBLEMY:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log('PASS: wszystkie języki mają ten sam zestaw kluczy');
