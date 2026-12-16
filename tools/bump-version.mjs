/**
 * bump-version.mjs — podnosi wersję aplikacji o 0.1 i synchronizuje package.json.
 * Użycie: node tools/bump-version.mjs [major|minor|patch]
 *
 * Konwencja projektu: każda zmiana = commit + podniesienie wersji.
 */
import fs from 'fs';
import path from 'path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([a-zA-Z]:)/, '$1')), '..');
const vfile = path.join(root, 'js', 'core', 'version.js');
const pkgfile = path.join(root, 'package.json');

const src = fs.readFileSync(vfile, 'utf8');
const m = src.match(/APP_VERSION\s*=\s*'(\d+)\.(\d+)(?:\.(\d+))?'/);
if (!m) { console.error('Nie znaleziono APP_VERSION w version.js'); process.exit(1); }
let [maj, min, pat] = [Number(m[1]), Number(m[2]), Number(m[3] || 0)];
const mode = process.argv[2] || 'minor';
if (mode === 'major') { maj++; min = 0; pat = 0; }
else if (mode === 'patch') { pat++; }
else { min++; }

const next = `${maj}.${min}`;
fs.writeFileSync(vfile, src.replace(/APP_VERSION\s*=\s*'[^']*'/, `APP_VERSION = '${next}'`), 'utf8');

const pkg = JSON.parse(fs.readFileSync(pkgfile, 'utf8'));
pkg.version = `${next}.0`;
fs.writeFileSync(pkgfile, JSON.stringify(pkg, null, 2) + '\n', 'utf8');

// version.json — dla przycisku "Aktualizuj" na telefonie (sprawdzany bez cache)
const vjson = path.join(root, 'version.json');
fs.writeFileSync(vjson, JSON.stringify({ name: 'Lukas Light Simulator', version: next }, null, 2) + '\n', 'utf8');

// cache-busting dla głównych zasobów (HTML może być cache'owany, ale nowy
// adres app.js/css wymusza pobranie świeżego kodu po przeładowaniu)
const ifile = path.join(root, 'index.html');
let html = fs.readFileSync(ifile, 'utf8');
html = html.replace(/(src="js\/ui\/app\.js)(\?v=[^"]*)?(")/, `$1?v=${next}$3`);
html = html.replace(/(href="css\/app\.css)(\?v=[^"]*)?(")/, `$1?v=${next}$3`);

// Import map: każdy lokalny moduł dostaje ?v=<wersja>. Dzięki temu po
// przeładowaniu strony także zależności (np. core/version.js) są świeże,
// a nie tylko główny app.js — to był powód, dlaczego po "Aktualizuj"
// wersja w nagłówku nadal pokazywała starą wartość.
const jsFiles = [];
const walk = (dir, rel) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const r = `${rel}/${e.name}`;
    if (e.isDirectory()) walk(p, r);
    else if (e.name.endsWith('.js')) jsFiles.push(r);
  }
};
walk(path.join(root, 'js'), 'js');
const imports = {};
for (const f of jsFiles) { const key = `./${f}`; imports[key] = `${key}?v=${next}`; }
const importmap = `<script type="importmap">\n${JSON.stringify({ imports }, null, 2)}\n</script>`;
html = html.replace(/<!-- importmap:start -->[\s\S]*?<!-- importmap:end -->/,
  `<!-- importmap:start -->\n${importmap}\n<!-- importmap:end -->`);

fs.writeFileSync(ifile, html, 'utf8');

// Redirect z .htaccess też musi wskazywać bieżącą wersję (cache-busting wejścia).
const htfile = path.join(root, '.htaccess');
if (fs.existsSync(htfile)) {
  let ht = fs.readFileSync(htfile, 'utf8');
  ht = ht.replace(/(index\.html\?v=)[\d.]+/, `$1${next}`);
  fs.writeFileSync(htfile, ht, 'utf8');
}

console.log(`Wersja: ${m[0].split("'")[1]} -> ${next}`);
