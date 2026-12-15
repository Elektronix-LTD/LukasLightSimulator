/**
 * expr.js — bezpieczny parser i kompilator wyrażeń matematycznych do funkcji JS.
 *
 * Po co własny parser zamiast math.js?
 *  - math.js to ~150 kB i nie da się go skompilować do WGSL; nam wystarcza
 *    wyrażenie skalarne (x,y,z,w,h,d,lambda,f,t) -> liczba.
 *  - wyrażenie musi być WALIDOWANE przed użyciem: whitelist tokenów, brak
 *    dostępu do globali, deterministyczny błąd z numerem kolumny.
 *  - kompilujemy do natywnego JS (new Function) — to jest ~50x szybsze niż
 *    interpretacja AST przy próbkowaniu mapy materiału 10^6 komórek.
 *
 * Gramatyka: wyrażenie -> term {(+|-) term}; term -> unary {(*|/) unary};
 * unary -> (+|-|!) unary | power; power -> primary [^ unary]; primary ->
 * number | ident | ident '(' args ')' | '(' expr ')' | expr '?' expr ':' expr
 */

const VARIABLES = ['x', 'y', 'z', 'w', 'h', 'd', 'lambda', 'f', 't', 'pi', 'E', 'k'];
const FUNCS = {
  sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, atan2: 2, sinh: 1, cosh: 1, tanh: 1,
  exp: 1, log: 1, log10: 1, log2: 1, sqrt: 1, cbrt: 1, abs: 1, sign: 1, floor: 1,
  ceil: 1, round: 1, trunc: 1, pow: 2, min: 2, max: 2, mod: 2, hypot: 2,
  step: 1, smoothstep: 3, clamp: 3, mix: 3, fract: 1,
  gauss: 2, // gauss(u, s) = exp(-u^2/(2 s^2))
};
const CONSTS = { pi: Math.PI, E: Math.E, k: 1 }; // k = 1 (helper); nadpisywane przy kompilacji

function tokenize(src) {
  const toks = [];
  let i = 0;
  const isDigit = (c) => c >= '0' && c <= '9';
  const isAlpha = (c) => /[a-zA-Z_]/.test(c);
  while (i < src.length) {
    const c = src[i];
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') { i++; continue; }
    if (isDigit(c) || (c === '.' && isDigit(src[i + 1]))) {
      let j = i, seenDot = false, seenExp = false;
      while (j < src.length) {
        const ch = src[j];
        if (isDigit(ch)) { j++; continue; }
        if (ch === '.' && !seenDot && !seenExp) { seenDot = true; j++; continue; }
        if ((ch === 'e' || ch === 'E') && !seenExp && (isDigit(src[j + 1]) || ((src[j + 1] === '+' || src[j + 1] === '-') && isDigit(src[j + 2])))) {
          seenExp = true; j += 2; continue;
        }
        break;
      }
      toks.push({ t: 'num', v: parseFloat(src.slice(i, j)), pos: i });
      i = j; continue;
    }
    if (isAlpha(c)) {
      let j = i;
      while (j < src.length && /[a-zA-Z_0-9]/.test(src[j])) j++;
      toks.push({ t: 'id', v: src.slice(i, j), pos: i });
      i = j; continue;
    }
    if ('+-*/^(),?:!<>='.includes(c)) {
      const two = src.slice(i, i + 2);
      if (two === '<=' || two === '>=' || two === '==' || two === '!=') { toks.push({ t: 'op', v: two, pos: i }); i += 2; continue; }
      toks.push({ t: 'op', v: c, pos: i }); i++; continue;
    }
    throw new ExprError(`Niedozwolony znak '${c}'`, i);
  }
  toks.push({ t: 'eof', v: '', pos: src.length });
  return toks;
}

export class ExprError extends Error {
  constructor(msg, pos = null, src = '') {
    super(msg);
    this.name = 'ExprError';
    this.pos = pos;
    this.src = src;
    if (pos !== null && src) {
      this.message = `${msg} (kolumna ${pos + 1})\n${src}\n${' '.repeat(Math.max(0, pos))}^`;
    }
  }
}

class Parser {
  constructor(toks, src) { this.t = toks; this.i = 0; this.src = src; }
  peek() { return this.t[this.i]; }
  next() { return this.t[this.i++]; }
  expect(v) {
    const tk = this.next();
    if (tk.v !== v) throw new ExprError(`Oczekiwano '${v}', jest '${tk.v || 'koniec'}'`, tk.pos, this.src);
    return tk;
  }
  parse() {
    const e = this.expr();
    if (this.peek().t !== 'eof') throw new ExprError(`Nadmiarowy token '${this.peek().v}'`, this.peek().pos, this.src);
    return e;
  }
  expr() {
    let node = this.term();
    for (;;) {
      const tk = this.peek();
      if (tk.t === 'op' && (tk.v === '+' || tk.v === '-')) { this.next(); node = { t: 'bin', op: tk.v, a: node, b: this.term() }; }
      else if (tk.t === 'op' && (tk.v === '<' || tk.v === '>' || tk.v === '<=' || tk.v === '>=' || tk.v === '==' || tk.v === '!=')) {
        this.next(); node = { t: 'bin', op: tk.v, a: node, b: this.term() };
      }
      else break;
    }
    return node;
  }
  term() {
    let node = this.unary();
    for (;;) {
      const tk = this.peek();
      if (tk.t === 'op' && (tk.v === '*' || tk.v === '/')) { this.next(); node = { t: 'bin', op: tk.v, a: node, b: this.unary() }; }
      else break;
    }
    return node;
  }
  unary() {
    const tk = this.peek();
    if (tk.t === 'op' && (tk.v === '-' || tk.v === '+')) { this.next(); return { t: 'un', op: tk.v, a: this.unary() }; }
    if (tk.t === 'op' && tk.v === '!') { this.next(); return { t: 'un', op: '!', a: this.unary() }; }
    return this.power();
  }
  power() {
    const base = this.primary();
    const tk = this.peek();
    if (tk.t === 'op' && tk.v === '^') { this.next(); return { t: 'bin', op: '^', a: base, b: this.unary() }; }
    return base;
  }
  primary() {
    const tk = this.next();
    if (tk.t === 'num') return { t: 'num', v: tk.v };
    if (tk.t === 'op' && tk.v === '(') { const e = this.expr(); this.expect(')'); return e; }
    if (tk.t === 'id') {
      if (FUNCS[tk.v]) {
        const arity = FUNCS[tk.v];
        this.expect('(');
        const args = [];
        if (this.peek().v !== ')') {
          args.push(this.expr());
          while (this.peek().v === ',') { this.next(); args.push(this.expr()); }
        }
        this.expect(')');
        if (args.length !== arity) throw new ExprError(`Funkcja ${tk.v} oczekuje ${arity} argument(ów), dostała ${args.length}`, tk.pos, this.src);
        return { t: 'call', fn: tk.v, args };
      }
      if (tk.v in CONSTS) return { t: 'num', v: CONSTS[tk.v] };
      if (VARIABLES.includes(tk.v)) return { t: 'var', v: tk.v };
      throw new ExprError(`Nieznana zmienna/funkcja '${tk.v}'`, tk.pos, this.src);
    }
    throw new ExprError(`Nieoczekiwany token '${tk.v}'`, tk.pos, this.src);
  }
}

/** Zbiera nazwy zmiennych użytych w wyrażeniu. */
function collectVars(node, set = new Set()) {
  if (!node) return set;
  if (node.t === 'var') set.add(node.v);
  if (node.a) collectVars(node.a, set);
  if (node.b) collectVars(node.b, set);
  if (node.args) node.args.forEach((x) => collectVars(x, set));
  return set;
}

function gen(node) {
  switch (node.t) {
    case 'num': return `(${node.v})`;
    case 'var': return `(${node.v})`;
    case 'un': return node.op === '!' ? `((${gen(node.a)})?0:1)` : `(${node.op}${gen(node.a)})`;
    case 'bin': {
      const a = gen(node.a), b = gen(node.b);
      switch (node.op) {
        case '^': return `Math.pow(${a},${b})`;
        case '+': case '-': case '*': case '/': return `(${a}${node.op}${b})`;
        case '<': return `((${a}<${b})?1:0)`;
        case '>': return `((${a}>${b})?1:0)`;
        case '<=': return `((${a}<=${b})?1:0)`;
        case '>=': return `((${a}>=${b})?1:0)`;
        case '==': return `((${a}===${b})?1:0)`;
        case '!=': return `((${a}!==${b})?1:0)`;
      }
      break;
    }
    case 'call': {
      const A = node.args.map(gen);
      switch (node.fn) {
        case 'sin': return `Math.sin(${A[0]})`;
        case 'cos': return `Math.cos(${A[0]})`;
        case 'tan': return `Math.tan(${A[0]})`;
        case 'asin': return `Math.asin(${A[0]})`;
        case 'acos': return `Math.acos(${A[0]})`;
        case 'atan': return `Math.atan(${A[0]})`;
        case 'atan2': return `Math.atan2(${A[0]},${A[1]})`;
        case 'sinh': return `Math.sinh(${A[0]})`;
        case 'cosh': return `Math.cosh(${A[0]})`;
        case 'tanh': return `Math.tanh(${A[0]})`;
        case 'exp': return `Math.exp(${A[0]})`;
        case 'log': return `Math.log(${A[0]})`;
        case 'log10': return `Math.log10(${A[0]})`;
        case 'log2': return `Math.log2(${A[0]})`;
        case 'sqrt': return `Math.sqrt(${A[0]})`;
        case 'cbrt': return `Math.cbrt(${A[0]})`;
        case 'abs': return `Math.abs(${A[0]})`;
        case 'sign': return `Math.sign(${A[0]})`;
        case 'floor': return `Math.floor(${A[0]})`;
        case 'ceil': return `Math.ceil(${A[0]})`;
        case 'round': return `Math.round(${A[0]})`;
        case 'trunc': return `Math.trunc(${A[0]})`;
        case 'pow': return `Math.pow(${A[0]},${A[1]})`;
        case 'min': return `Math.min(${A[0]},${A[1]})`;
        case 'max': return `Math.max(${A[0]},${A[1]})`;
        case 'mod': return `((${A[0]})%(${A[1]}))`;
        case 'hypot': return `Math.hypot(${A[0]},${A[1]})`;
        case 'step': return `((${A[0]})>=0?1:0)`;
        case 'fract': return `((${A[0]})-Math.floor(${A[0]}))`;
        case 'clamp': return `Math.min(Math.max(${A[0]},${A[1]}),${A[2]})`;
        case 'mix': return `((${A[0]})*(1-(${A[2]}))+(${A[1]})*(${A[2]}))`;
        case 'smoothstep': {
          const [e0, e1, xx] = A;
          return `(()=>{const _t=Math.min(1,Math.max(0,((${xx})-(${e0}))/((${e1})-(${e0}))));return _t*_t*(3-2*_t);})()`;
        }
        case 'gauss': return `Math.exp(-0.5*Math.pow((${A[0]})/(${A[1]}),2))`;
      }
      break;
    }
  }
  throw new Error('Bad AST node ' + node.t);
}

/**
 * Kompiluje wyrażenie. Zwraca {fn, vars, src, ok, error}
 * env: {x,y,z,w,h,d,lambda,f,t} w jednostkach fizycznych (m, Hz, s).
 * Domyślne wartości brakujących zmiennych = 0 (poza lambda -> 550e-9).
 */
export function compileExpr(src, defaults = {}) {
  const out = { src, fn: null, vars: new Set(), ok: false, error: null };
  if (!src || !String(src).trim()) { out.fn = () => 0; out.ok = true; return out; }
  try {
    const toks = tokenize(String(src));
    const ast = new Parser(toks, String(src)).parse();
    out.vars = collectVars(ast);
    const defaultEnv = { x: 0, y: 0, z: 0, w: 1, h: 1, d: 1, lambda: 550e-9, f: 5.45e14, t: 0, ...defaults };
    const args = Object.keys(defaultEnv);
    const body = `"use strict";return (${gen(ast)});`;
    // eslint-disable-next-line no-new-func
    const raw = new Function(...args, body);
    const fn = (env) => {
      const e = { ...defaultEnv, ...env };
      for (let i = 0; i < args.length; i++) e[args[i]] = e[args[i]] ?? 0;
      const v = raw(e.x, e.y, e.z, e.w, e.h, e.d, e.lambda, e.f, e.t);
      return v;
    };
    out.fn = fn;
    out.ok = true;
  } catch (err) {
    out.error = err;
    out.fn = () => NaN;
  }
  return out;
}

/** Szybki test poprawności (używany w UI przy edycji pola). */
export function validateExpr(src) {
  const c = compileExpr(src);
  if (!c.ok) return { ok: false, message: c.error.message };
  try {
    const v = c.fn({ x: 1, y: 2, lambda: 550e-9, f: 5.45e14, t: 1e-15, w: 3, h: 4, d: 1 });
    if (!isFinite(v)) return { ok: false, message: 'Wyrażenie daje NaN/Inf dla przykładowych argumentów.' };
    return { ok: true, message: `OK — przykładowa wartość: ${v.toPrecision(5)}`, sample: v };
  } catch (e) {
    return { ok: false, message: 'Błąd wykonania: ' + e.message };
  }
}

export const EXPR_EXAMPLES = [
  { label: 'n = 1 + 0.5·sin(2πx/w)', src: '1 + 0.5*sin(2*pi*x/w)' },
  { label: 'GRIN: n = n0·sqrt(1-(r/R)²)', src: '1.5*sqrt(max(0,1-(x*x+y*y)/(w*w)))' },
  { label: 'ε liniowo 1→12 w x', src: '1 + 11*x/w' },
  { label: 'ε = 1 + 3·gauss(x, w/6)', src: '1 + 3*exp(-0.5*pow(x/(w/6),2))' },
  { label: 'warstwa periodyczna', src: '1 + 2*(0.5+0.5*cos(2*pi*x/(w/6)))' },
];
