/**
 * markdown.js — własny, minimalny renderer Markdown (bez zależności).
 *
 * Obsługuje to, czego potrzebuje README/help:
 *   nagłówki #..######, pogrubienie/italic/kod/trawersy, listy punktowane
 *   i numerowane (z zagnieżdżaniem po wcięciu), cytaty, tabele, bloki kodu
 *   (```lang), linie poziome, linki [tekst](url) i kotwice (#sekcja).
 *
 * Zasady: najpierw escapujemy HTML (treść jest lokalna, ale to dobra praktyka),
 * potem zamieniamy znaczniki; kod inline jest podmieniany na placeholdery,
 * żeby gwiazdki w `kodzie` nie robiły italików.
 */

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const SUP = { '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9' };
const SLUG_MAP = { ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z', Ą: 'a', Ć: 'c', Ę: 'e', Ł: 'l', Ń: 'n', Ó: 'o', Ś: 's', Ź: 'z', Ż: 'z' };

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[ąćęłńóśźż]/g, (c) => SLUG_MAP[c] || c)
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g, (c) => SUP[c] || c)
    .replace(/[^\p{L}\p{N}\p{M}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
}

function inline(raw) {
  const codes = [];
  const escs = [];
  let s = esc(raw);
  s = s.replace(/`([^`]+)`/g, (m, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  // backslash-escape (np. \| w tabelach, \* żeby nie robić italika)
  s = s.replace(/\\([\\`*_{}\[\]()#+\-.!|>])/g, (m, c) => { escs.push(c); return `\u0002${escs.length - 1}\u0002`; });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, href) => {
    const ext = /^https?:/i.test(href) ? ' target="_blank" rel="noreferrer"' : '';
    return `<a href="${href}"${ext}>${txt}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  s = s.replace(/\u0002(\d+)\u0002/g, (m, n) => escs[+n]);
  s = s.replace(/\u0000(\d+)\u0000/g, (m, n) => `<code>${codes[+n]}</code>`);
  return s;
}

/**
 * @param {string} src markdown
 * @returns {{html: string, toc: Array<{level:number, text:string, id:string}>}}
 */
export function renderMarkdown(src) {
  const lines = String(src).replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  const toc = [];
  let i = 0;

  const isBlank = (l) => /^\s*$/.test(l);
  const tableSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(l);
  const PH = '\u0001';
  const cellSplit = (l) => {
    let s = l.trim().replace(/\\\|/g, PH);      // \| w komórce nie dzieli kolumn
    s = s.replace(/^\|/, '').replace(/\|$/, '');
    return s.split('|').map((c) => c.trim().split(PH).join('\\|'));
  };

  while (i < lines.length) {
    const line = lines[i];

    // --- blok kodu ```
    const fence = line.match(/^\s*```(\w*)\s*$/);
    if (fence) {
      const lang = fence[1];
      const buf = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++;
      out.push(`<pre class="md-code${lang ? ' lang-' + lang : ''}"><code>${esc(buf.join('\n'))}</code></pre>`);
      continue;
    }

    // --- pusta linia
    if (isBlank(line)) { i++; continue; }

    // --- linia pozioma
    if (/^\s{0,3}(-{3,}|\*{3,}|_{3,})\s*$/.test(line) && !line.includes('|')) {
      out.push('<hr>'); i++; continue;
    }

    // --- nagłówek
    const h = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (h) {
      const level = h[1].length;
      const text = h[2];
      const id = slugify(text);
      if (level >= 2 && level <= 4) toc.push({ level, text, id });
      out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      i++;
      continue;
    }

    // --- tabela
    if (line.includes('|') && i + 1 < lines.length && tableSep(lines[i + 1])) {
      const head = cellSplit(line);
      const aligns = cellSplit(lines[i + 1]).map((c) => {
        const l = c.startsWith(':'), r = c.endsWith(':');
        return l && r ? 'center' : r ? 'right' : l ? 'left' : '';
      });
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && !isBlank(lines[i])) rows.push(cellSplit(lines[i++]));
      const th = head.map((c, k) => `<th${aligns[k] ? ` style="text-align:${aligns[k]}"` : ''}>${inline(c)}</th>`).join('');
      const tb = rows.map((r) => '<tr>' + r.map((c, k) => `<td${aligns[k] ? ` style="text-align:${aligns[k]}"` : ''}>${inline(c)}</td>`).join('') + '</tr>').join('');
      out.push(`<div class="md-tableWrap"><table class="md-table"><thead><tr>${th}</tr></thead><tbody>${tb}</tbody></table></div>`);
      continue;
    }

    // --- cytat
    if (/^\s*>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push(`<blockquote class="md-quote">${renderMarkdown(buf.join('\n')).html}</blockquote>`);
      continue;
    }

    // --- listy (punktowane/numerowane; jeden poziom — bez zagnieżdżania)
    if (/^\s*([-*+]|\d+[.)])\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line);
      const items = [];
      while (i < lines.length) {
        const m = lines[i].match(/^\s*([-*+]|\d+[.)])\s+(.*)$/);
        if (!m) break;
        let text = m[2];
        i++;
        // dalsze linie tego samego punktu (zawijane)
        while (i < lines.length && !/^\s*([-*+]|\d+[.)])\s+/.test(lines[i]) && !isBlank(lines[i])
               && !/^\s*```/.test(lines[i]) && !/^#{1,6}\s/.test(lines[i])) {
          text += ' ' + lines[i].trim(); i++;
        }
        items.push(text);
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag} class="md-list">` + items.map((t) => `<li>${inline(t)}</li>`).join('') + `</${tag}>`);
      continue;
    }

    // --- akapit (do pustej linii / innego bloku)
    const buf = [];
    while (i < lines.length && !isBlank(lines[i]) && !/^(#{1,6}\s|```|\s*>|\s*([-*+]|\d+[.)])\s+)/.test(lines[i])) {
      buf.push(lines[i++]);
    }
    out.push(`<p>${inline(buf.join(' '))}</p>`);
  }

  return { html: `<div class="md">${out.join('\n')}</div>`, toc };
}

/** Spis treści z nagłówków (poziom 2–3) jako lista linków do kotwic. */
export function tocHTML(toc) {
  if (!toc || !toc.length) return '';
  const items = toc.filter((t) => t.level <= 3)
    .map((t) => `<a class="md-toc-item lvl${t.level}" href="#${t.id}">${esc(t.text)}</a>`)
    .join('');
  return `<nav class="md-toc"><div class="md-toc-title">Spis treści</div>${items}</nav>`;
}
