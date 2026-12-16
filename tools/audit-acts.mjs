// Audyt: czy każdy przycisk panelu (data-act) ma obsługę kliknięcia.
// Użycie: node tools/audit-acts.mjs
import fs from 'fs';

const files = ['js/ui/app.js', 'js/ui/scene.js'];
const src = files.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

const acts = [...new Set([...src.matchAll(/data-act="([a-zA-Z]+)"/g)].map((m) => m[1]))].sort();
const handlers = new Set([
  ...[...src.matchAll(/a === '([a-zA-Z]+)'/g)].map((m) => m[1]),
  ...[...src.matchAll(/act === '([a-zA-Z]+)'/g)].map((m) => m[1]),
  ...[...src.matchAll(/case '([a-zA-Z]+)':/g)].map((m) => m[1]),
]);

const html = fs.readFileSync('index.html', 'utf8');
const toolbarActs = [...html.matchAll(/id="(btn[A-Za-z]+)"/g)].map((m) => m[1]);

const dead = acts.filter((x) => !handlers.has(x));
console.log('data-act w interfejsie:', acts.join(', '));
console.log('przyciski w toolbarze:', toolbarActs.join(', '));
console.log(dead.length ? 'BEZ OBSLUGI: ' + dead.join(', ') : 'wszystkie data-act maja obsluge');
process.exit(dead.length ? 1 : 0);
