import { runCoreTests } from './fdtd.test.js';
import { runMieTests } from './mie.test.js';
import { summary, fmtNum } from './util.js';

const only = process.argv[2];
const t0 = Date.now();

let results = [];
const suites = [['FDTD rdzeń', runCoreTests], ['Mie / NTFF', runMieTests]];

for (const [name, fn] of suites) {
  if (only && !name.toLowerCase().includes(only.toLowerCase())) continue;
  process.stdout.write(`\n=== ${name} ===\n`);
  try {
    const r = fn();
    for (const x of r) {
      console.log(`${x.ok ? 'PASS' : 'FAIL'}  ${x.name}${x.detail ? `  [${x.detail}]` : ''}${x.ok ? '' : `  got=${fmtNum(x.got)} want=${fmtNum(x.want)} rel=${fmtNum(x.rel)}`}`);
    }
    results = results.concat(r);
  } catch (e) {
    console.log('ERROR', e.stack);
    results.push({ ok: false, name: `${name}: wyjątek: ${e.message}` });
  }
}

const s = summary(results);
console.log(`\n${s.pass}/${s.total} testów zaliczonych, ${s.fail} niezaliczonych, ${Date.now() - t0} ms`);
process.exit(s.fail ? 1 : 0);
