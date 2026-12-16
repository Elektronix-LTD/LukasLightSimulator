// Jednorazowy skrypt: przywraca/usuwa kartę "Pomoc" w panelu (potrzebne do rozdzielenia commitów).
import fs from 'fs';

const mode = process.argv[2]; // 'restore' | 'remove'

let html = fs.readFileSync('index.html', 'utf8');
let app = fs.readFileSync('js/ui/app.js', 'utf8');

const tabBtn = '      <button data-tab="help">Pomoc</button>\n';
const hasTab = html.includes('<button data-tab="help">Pomoc</button>');

if (mode === 'restore') {
  if (!hasTab) html = html.replace('      <button data-tab="num">Numeryka</button>\n', '      <button data-tab="num">Numeryka</button>\n' + tabBtn);
  app = app.replace("  else body.innerHTML = scenePanelHTML();\n", "  else body.innerHTML = helpHTML();\n");
} else if (mode === 'remove') {
  html = html.split(tabBtn).join('');
  app = app.replace("  else body.innerHTML = helpHTML();\n", "  else body.innerHTML = scenePanelHTML();\n");
} else {
  console.error('uzycie: node tools/toggle-help-tab.mjs restore|remove');
  process.exit(1);
}

fs.writeFileSync('index.html', html);
fs.writeFileSync('js/ui/app.js', app);
console.log(`${mode}: tab=${html.includes('data-tab="help"')}, fallback=${app.includes("else body.innerHTML = helpHTML") ? 'help' : 'scene'}`);
