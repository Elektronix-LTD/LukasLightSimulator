// Znajduje kolory "niebieskie" (b > r) pozostale w CSS i JS — kandydaci na stare cyan/navy.
import fs from 'fs';

const files = ['css/app.css', 'js/ui/app.js', 'js/ui/help.js', 'js/ui/scene.js', 'index.html', 'js/render/chart.js', 'js/render/colormaps.js'];
const re = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g;

for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const hits = new Map();
  for (const m of src.matchAll(re)) {
    let h = m[0].slice(1);
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    if (b - r > 18 || b - g > 30) {
      const line = src.slice(0, m.index).split('\n').length;
      if (!hits.has(m[0])) hits.set(m[0], line);
    }
  }
  if (hits.size) {
    console.log(`\n${f}:`);
    for (const [c, line] of hits) console.log(`  ${c}  (linia ${line})`);
  }
}
