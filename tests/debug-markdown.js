// Test renderera Markdown: struktura HTML + brak „surowych” znaczników w treści.
import fs from 'fs';
import { renderMarkdown, tocHTML } from '../js/ui/markdown.js';

const src = fs.readFileSync('README.md', 'utf8');
const { html, toc } = renderMarkdown(src);

const bad = [];
const tags = ['h1', 'h2', 'h3', 'ul', 'ol', 'li', 'p', 'table', 'pre', 'blockquote', 'code'];
for (const t of tags) {
  const open = (html.match(new RegExp(`<${t}[\\s>]`, 'g')) || []).length;
  const close = (html.match(new RegExp(`</${t}>`, 'g')) || []).length;
  if (open !== close) bad.push(`${t}: ${open} otwarte / ${close} zamknięte`);
}

// surowe markdowny, które nie powinny przeciec
if (/\*\*[^*]+\*\*/.test(html)) bad.push('zostało **pogrubienie**');
if (/^\s*\|/m.test(html)) bad.push('została surowa tabela |');
if (/^#{1,6}\s/m.test(html)) bad.push('zostały nagłówki #');
if (/```/.test(html)) bad.push('zostały płotki ```');
if (/\]\(/.test(html)) bad.push('zostały linki []( )');

const counts = {
  h1: (html.match(/<h1/g) || []).length,
  h2: (html.match(/<h2/g) || []).length,
  h3: (html.match(/<h3/g) || []).length,
  tables: (html.match(/<table/g) || []).length,
  listItems: (html.match(/<li>/g) || []).length,
  codeBlocks: (html.match(/<pre/g) || []).length,
  tocEntries: toc.length,
};
console.log('README.md:', src.split('\n').length, 'linii,', src.length, 'znaków');
console.log('render:', JSON.stringify(counts));
console.log('spis treści:', toc.slice(0, 4).map((t) => t.text).join(' | '), '…');
console.log('kotwice:', toc.slice(0, 3).map((t) => t.id).join(', '));

if (bad.length) { console.log('\nPROBLEMY:\n- ' + bad.join('\n- ')); process.exit(1); }
const ok = counts.h1 >= 1 && counts.h2 >= 8 && counts.tables >= 5 && counts.listItems > 20 && counts.codeBlocks >= 3;
console.log(ok ? 'PASS: Markdown renderuje się w całości' : 'FAIL: zbyt mało elementów');
process.exit(ok ? 0 : 1);
