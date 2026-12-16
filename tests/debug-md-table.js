import { renderMarkdown } from '../js/ui/markdown.js';

const src = [
  '| a | b |',
  '|---|---|',
  '| \\|E\\| | moduł |',
  '| **x** | y |',
].join('\n');
const { html } = renderMarkdown(src);
console.log(html);
const cells = [...html.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((m) => m[1]);
console.log('komórki:', JSON.stringify(cells));
const ok = cells.length === 4 && cells[0] === '|E|';
console.log(ok ? 'PASS: \\| nie dzieli tabeli' : 'FAIL');
process.exit(ok ? 0 : 1);
