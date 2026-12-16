// Kontrola geometrii presetów z komorą: wszystkie szczeliny muszą leżeć
// między poziomymi ścianami absorbera (inaczej część wiązek nie wpada do komory).
import { PRESETS } from '../js/ui/scene.js';

const lam = 550e-9;
let failed = false;
const near = (a, b) => Math.abs(a - b) < 1e-3 * lam;

for (const key of ['young', 'grating']) {
  const sc = PRESETS[key].build(lam);
  const H = sc.domain.H;
  const walls = sc.objects.filter((o) => o.name && o.name.includes('ściana komory'));
  const horiz = walls.filter((w) => w.w > w.h).sort((a, b) => a.y - b.y);
  if (horiz.length < 2) { console.log(`${key}: BRAK ścian poziomych`); failed = true; continue; }
  const lo = horiz[0].y + horiz[0].h / 2;
  const hi = horiz[horiz.length - 1].y - horiz[horiz.length - 1].h / 2;

  const bars = sc.objects
    .filter((o) => o.name && o.name.startsWith('przesłona'))
    .map((b) => ({ a: b.y - b.h / 2, b: b.y + b.h / 2 }))
    .sort((x, y) => x.a - y.a);
  const slits = [];
  let cur = 0;
  for (const r of bars) {
    if (r.a > cur + 1e-12) slits.push({ a: cur, b: r.a });
    cur = Math.max(cur, r.b);
  }
  if (cur < H - 1e-12) slits.push({ a: cur, b: H });

  const outside = slits.filter((s) => s.a < lo - 1e-12 || s.b > hi + 1e-12);
  const insideH = (hi - lo) / lam;
  const spanH = (slits[slits.length - 1].b - slits[0].a) / lam;
  const ok = outside.length === 0;
  console.log(`${key}: szczelin=${slits.length}, komora=${insideH.toFixed(2)}λ, rozpiętość=${spanH.toFixed(2)}λ, poza komorą=${outside.length} ${ok ? 'OK' : 'FAIL'}`);
  if (key === 'grating' && slits.length !== 8) { console.log('  oczekiwano 8 szczelin'); failed = true; }
  if (!ok) failed = true;
  for (const s of [...new Set(slits.map((x) => +(x.b - x.a).toFixed(9)))]) {
    if (!near(s, 0.9 * lam) && key === 'grating') { console.log(`  nieoczekiwana szerokość szczeliny: ${(s * 1e9).toFixed(0)} nm`); failed = true; }
  }
}

process.exit(failed ? 1 : 0);
