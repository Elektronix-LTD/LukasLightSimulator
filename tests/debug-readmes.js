// Render wszystkich README + sprawdzenie kotwic spisu treści w każdym języku.
import fs from 'fs';
import { renderMarkdown } from '../js/ui/markdown.js';

const files = ['README.md', 'README.pl.md', 'README.es.md', 'README.ro.md', 'README.ru.md', 'README.fr.md', 'README.hi.md', 'README.zh.md'];
let failed = false;

for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const { html, toc } = renderMarkdown(src);
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  const links = [...src.matchAll(/\]\(#([^)]+)\)/g)].map((m) => m[1]);
  const missing = [...new Set(links.filter((l) => !ids.has(l)))];
  const head = src.split('\n')[0];
  console.log(`${f.padEnd(14)} h2=${toc.length} kotwic=${links.length} ${missing.length ? 'BRAK: ' + missing.slice(0, 5).join(', ') : 'OK'}`);
  if (missing.length) failed = true;
  void head;
}
process.exit(failed ? 1 : 0);
