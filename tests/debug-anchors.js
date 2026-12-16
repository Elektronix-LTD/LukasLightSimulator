// Sprawdza, czy każdy link kotwicy w README ma odpowiadający nagłówek (id).
import fs from 'fs';
import { renderMarkdown } from '../js/ui/markdown.js';

const src = fs.readFileSync('README.md', 'utf8');
const { html } = renderMarkdown(src);
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((x) => x[1]));
const links = [...src.matchAll(/\]\(#([^)]+)\)/g)].map((x) => x[1]);
const missing = [...new Set(links.filter((l) => !ids.has(l)))];
console.log('kotwice w tekście:', links.length, '| unikalne:', new Set(links).size);
console.log(missing.length ? 'BRAK ID DLA: ' + missing.join(', ') : 'wszystkie kotwice mają nagłówki');
process.exit(missing.length ? 1 : 0);
