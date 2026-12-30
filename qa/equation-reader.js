/* Reads the equations in a line of shown text and works out both sides. Not a test: qa/displayed-equations.test.js
   uses it. It is a small tokenizer and a recursive-descent parser; content is never run as code.
     check(text, options)   one record for each = or ≈ in the text:
                     { status: 'ok' | 'wrong' | 'skipped', why, shown, left, right }
                   'why' names the reason a relation could not be read, so a caller can count it.
     figures(text) every number shown, with the error its rounding allows: [{ v, err }]
   Options: mods, the moduli of a text in clock arithmetic (5 + 4 = 2 holds mod 7); legendre, (3/11) is a Legendre
   symbol; places, the decimal places the question asks for, when the text itself does not say.
   Notation: + − × ÷ · / mod, ( ) [ ], powers (², ⁻³, ^2, ^(−1)), √ ∛, |x|, n!, %, "8% of 50", π, e to a power, sin … ln,
   log₂, 1,000, 0.5…, 60°, units (converted when the two sides use different ones), lists such as (3, −1), "7 remainder 2",
   "rounded up" and "rounded down".
   Tolerance: = must agree to float noise ('ok'), or be a decimal that is right to its last place ('rounded'). ≈ must agree to half a unit in the last figure shown, and a number that ends
   in … to one unit. */
'use strict';
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−', 'ᐟ': '/' };
const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
const deg = Math.PI / 180;
const FUNCS = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x), sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, ln: Math.log, log: Math.log10, exp: Math.exp };
const LISTS = { max: xs => Math.max(...xs), min: xs => Math.min(...xs), gcd: xs => xs.reduce(function g(a, b) { return b ? g(b, a % b) : Math.abs(a); }), lcm: xs => xs.reduce((a, b) => a * b / LISTS.gcd([a, b])) };
/* Units: size in SI and dimensions as powers of [m, kg, s, A, K, mol]. */
const D = (f, ...d) => ({ f, d: [0, 1, 2, 3, 4, 5].map(i => d[i] || 0) });
const UNITS = { rad: D(1), mrad: D(1e-3), 'μrad': D(1e-6), m: D(1, 1), g: D(1e-3, 0, 1), s: D(1, 0, 0, 1), A: D(1, 0, 0, 0, 1), K: D(1, 0, 0, 0, 0, 1), mol: D(1, 0, 0, 0, 0, 0, 1), N: D(1, 1, 1, -2), J: D(1, 2, 1, -2), W: D(1, 2, 1, -3), Pa: D(1, -1, 1, -2),
  Hz: D(1, 0, 0, -1), C: D(1, 0, 0, 1, 1), V: D(1, 2, 1, -3, -1), 'Ω': D(1, 2, 1, -3, -2), F: D(1, -2, -1, 4, 2), T: D(1, 0, 1, -2, -1), H: D(1, 2, 1, -2, -2), Wb: D(1, 2, 1, -2, -1), L: D(1e-3, 3), eV: D(1.602176634e-19, 2, 1, -2) };
for (const base of Object.keys(UNITS)) for (const [p, f] of [['k', 1e3], ['m', 1e-3], ['µ', 1e-6], ['μ', 1e-6], ['n', 1e-9], ['p', 1e-12], ['T', 1e12], ['M', 1e6], ['G', 1e9], ['c', 1e-2]]) if (p !== 'c' || base === 'm' || base === 'L') UNITS[p + base] ||= { f: UNITS[base].f * f, d: UNITS[base].d };
Object.assign(UNITS, { min: D(60, 0, 0, 1), minutes: D(60, 0, 0, 1), minute: D(60, 0, 0, 1), h: D(3600, 0, 0, 1), hours: D(3600, 0, 0, 1), hour: D(3600, 0, 0, 1), seconds: D(1, 0, 0, 1), second: D(1, 0, 0, 1), days: D(86400, 0, 0, 1), day: D(86400, 0, 0, 1),
  metres: D(1, 1), metre: D(1, 1), centimetres: D(.01, 1), millimetres: D(.001, 1), kilometres: D(1e3, 1), grams: D(1e-3, 0, 1), kilograms: D(1, 0, 1), tonnes: D(1e3, 0, 1), litres: D(1e-3, 3), millilitres: D(1e-6, 3), joules: D(1, 2, 1, -2), newtons: D(1, 1, 1, -2), volts: D(1, 2, 1, -3, -1), amps: D(1, 0, 0, 0, 1), watts: D(1, 2, 1, -3) });
const U = Object.keys(UNITS).sort((a, b) => b.length - a.length).join('|'), UP = `(?:${U})(?:[⁺⁻]?[⁰¹²³⁴-⁹]+|\\^[−-]?\\d+)?`;
const UNIT = new RegExp(`^(${UP}(?:(?: ?/ ?| ?· ?| per | )${UP})*)(?![\\p{L}\\p{N}_′(^⁰-⁹₀-₉])`, 'u');
const NUM = /^(?:\d{1,3}(?:,\d{3})+(?![\d])|\d+)(?:\.\d+)?|^\.\d+/;
const OPWORDS = new Set('times plus minus over twice half double choose squared cubed triple power than thrice quarter third thirds divided multiplied modulo root less more'.split(' '));
const SCALE = { thousand: 1e3, million: 1e6, billion: 1e9 };

const UNIT_PART = new RegExp(`(/|per )|(${U})(?:([⁺⁻]?[⁰¹²³⁴-⁹]+)|\\^([−-]?\\d+))?`, 'gu');
function unitOf(text) {
  let f = 1, sign = 1; const d = [0, 0, 0, 0, 0, 0];
  for (const m of text.matchAll(UNIT_PART)) {
    if (m[1]) { sign = -1; continue; }
    const p = sign * Number((m[3] ? [...m[3]].map(c => SUP[c]).join('') : m[4] || '1').replace('−', '-')), u = UNITS[m[2]];
    f *= u.f ** p; u.d.forEach((x, i) => { d[i] += x * p; });
  }
  return { f, d, text };
}

/* Tokens: num, unit, op, rel, word, var, func, sup, other, stop. */
function tokenize(text) {
  const out = []; let i = 0;
  const push = (t, s, len, more) => { out.push({ t, s, at: i, end: i + len, ...more }); i += len; };
  while (i < text.length) {
    const rest = text.slice(i), c = String.fromCodePoint(text.codePointAt(i)), last = out[out.length - 1];
    let m;
    if (/\s/.test(c)) { if (c === '\n') push('stop', c, 1); else i++; continue; }
    if (last && last.end >= i - 1 && (last.t === 'num' || last.s === ')' || last.t === 'sup') && /[A-Za-zµμΩ]/.test(c) && (m = rest.match(UNIT))) {
      const glued = last.end === i; // "5x" is a product; "5 m" and "5m/s" are measurements
      if (!(glued && (/^\p{L}(?!\p{L})/u.test(m[1]) || last.s === '½')) && !(last.t !== 'num' && glued)) { push('unit', m[1], m[1].length, { unit: unitOf(m[1]) }); continue; }
    }
    if (c === '½' || c === '¼' || c === '¾') { push('num', c, 1, { v: { '½': .5, '¼': .25, '¾': .75 }[c], ulp: 0 }); continue; }
    if ((m = /[\d.]/.test(c) && rest.match(NUM))) {
      if (m[0].includes(',') && /[([][−\d.,]*$/.test(text.slice(0, i)) && /^[\d.,−]*[)\]]/.test(rest)) m = rest.match(/^\d+(\.\d+)?/); // "(10,200)" is a pair
      const raw = m[0], dots = /^(…|\.\.\.)/.exec(rest.slice(raw.length)), places = (raw.split('.')[1] || '').length;
      const zeros = places ? 0 : (raw.replace(/,/g, '').match(/[1-9](0+)$/) || ['', ''])[1].length;
      push('num', raw, raw.length + (dots ? dots[0].length : 0), { v: Number(raw.replace(/,/g, '')), ulp: 10 ** (places ? -places : zeros), dots: !!dots, places }); continue;
    }
    if ((m = rest.match(/^(?:[⁺⁻]?[⁰¹²³⁴-⁹]+)(?:[⁺⁻][⁰¹²³⁴-⁹]+)*(?![⁺⁻ᵃ-ᶿⁿˣʸᵗ])/u))) { push('sup', m[0], m[0].length, { v: m[0].match(/[⁺⁻]?[^⁺⁻]+/g).reduce((s, part) => s + Number([...part].map(x => SUP[x]).join('').replace('−', '-')), 0) }); continue; }
    if ((m = rest.match(/^(arcsin|arccos|arctan|sinh|cosh|tanh|sin|cos|tan|sec|csc|cot|ln|log|exp|max|min|gcd|lcm)(?![\p{L}₀-₉])/u))) { push('func', m[0], m[0].length); continue; }
    if ((m = rest.match(/^log([₀-₉]+)/))) { push('func', 'log', m[0].length, { base: Number([...m[1]].map(x => SUB[x]).join('')) }); continue; }
    if (c === '=' || c === '≈') { push('rel', c, 1); continue; }
    if (c === '$' || c === '£' || c === '€') { i++; continue; }
    if ((m = rest.match(/^(mod|rounded (?:up|down))(?![\p{L}])/u))) { push('op', m[0], m[0].length); continue; }
    if (last && (last.s === '%' || last.t === 'num' && out[out.length - 2]?.s === '/') && /^of [\d(]/.test(rest)) { push('op', 'of', 2); continue; }
    if (last?.t === 'num' && /^remainder \d/.test(rest)) { push('op', 'remainder', 9); continue; }
    if ((m = rest.match(/^raised to (?=\d)/))) { push('op', '^', m[0].length); continue; }
    if ((m = rest.match(/^(round up|ceiling of|round down|whole part of|(?:the )?whole \w+ in|square root of|remainder of|round(?= [(\d])|(?:the )?(?:smallest|smaller|minimum) of|(?:the )?(?:largest|larger|greatest|maximum) of) (?=[(\d])/i))) { push('call', m[1].toLowerCase().replace(/^the /, ''), m[0].length); continue; }
    if ((m = last && rest.match(/^(up|down) (?==)/)) && out.some(t => t.s === 'round')) { push('op', 'rounded ' + m[1], m[1].length); continue; }
    if (c === 'π') { push('const', c, 1, { v: Math.PI }); continue; }
    if (/^e(?=\^|[⁰-⁹⁻¹²³])/.test(rest)) { push('const', c, 1, { v: Math.E }); continue; }
    const glued = last && last.end === i && (last.t === 'num' || last.t === 'var' || last.t === 'sup' || last.t === 'const' || last.s === ')'); // the xy of 2xy
    if (!glued && !/^d[xyzturvsθφ](?!\p{L})/u.test(rest) && (m = rest.match(/^\p{L}[\p{L}\p{M}’'-]*\p{L}(?![\p{L}₀-₉′(^⁰-⁹²³¹⁻])/u)) && !/[ₐ-ₜᵢ-ᵪᵃ-ᶿⁿˣ]/.test(m[0])) { push('word', m[0], m[0].length); continue; }
    if ((m = rest.match(/^[\p{L}][\p{M}]*[\p{L}′″₀-₉ₐ-ₜᵢ-ᵪ]*(?:_\w+|_\([^)]*\))?/u))) {
      /* "a 3 × 4 grid": the article, not a letter that stands for a number. */
      const article = /^[aAI]$/.test(m[0]) && /^ [\p{L}\d]/u.test(text.slice(i + 1)) && (!last || last.t === 'word' || last.t === 'stop');
      push(article ? 'word' : 'var', m[0], m[0].length); continue;
    }
    if (c === ':' && last?.t === 'num' && /^: \d/.test(rest) && text[i - 1] === ' ') { push('op', '÷', 1); continue; } // the ratio 86 : 14
    if (/^[.!?](?=\s|$|["”’)])/.test(rest) && !(c === '!' && last?.t === 'num') || /[;:?"“”]/.test(c) || '→⇒<>≤≥≠≡'.includes(c)) { push('stop', c, 1); continue; }
    if (c === '-' && /^-[\d(.]/.test(rest)) { push('op', '−', 1); continue; }
    if ('+−×÷·⋅*/^√∛!%°()[]⟨⟩|‖,'.includes(c)) { push('op', c === '⋅' || c === '*' ? '·' : c, 1); continue; }
    push('other', c, c.length);
  }
  return out;
}

class Unreadable { constructor(why) { this.message = why; } } // not an Error: thousands are thrown, and a stack trace is slow
let legendre = false; // (3/11) is a Legendre symbol, not a fraction: set by check() for one text
const no = why => { throw new Unreadable(why); };
/* A value: v (number or list), lone (a single shown figure: its rounding step), si and d (value in SI units). */
const plain = v => ({ v, si: v, d: null });
const zip = (a, b, f) => Array.isArray(a) !== Array.isArray(b) ? no('list') : !Array.isArray(a) ? f(a, b) : a.length !== b.length ? no('list') : a.map((x, i) => zip(x, b[i], f));
const scale = (a, k) => Array.isArray(a) ? a.map(x => scale(x, k)) : a * k;
const sameDim = (a, b) => (a || []).join() === (b || []).join() || !a && !b;

/* Whole numbers are also kept exactly, for long powers and factorials. */
const exact = (f, ...xs) => { if (xs.some(x => x === undefined)) return undefined; const v = f(...xs); return v; };
function jacobi(a, n) {
  let s = 1; a %= n;
  while (a) { while (a % 2 === 0) { a /= 2; if (n % 8 === 3 || n % 8 === 5) s = -s; } [a, n] = [n, a]; if (a % 4 === 3 && n % 4 === 3) s = -s; a %= n; }
  return n === 1 ? s : 0;
}
function parse(tokens, percent) {
  let i = 0;
  const peek = s => tokens[i] && tokens[i].t === 'op' && (s === undefined || tokens[i].s === s);
  const eat = s => peek(s) && !!++i;
  const need = s => eat(s) || no('incomplete');
  const num = x => typeof x.v === 'number' ? x : no('list');
  function call(name) {
    if (/^(small|min|larg|great|max)/.test(name)) { const xs = [num(sum()).v]; while (eat(',') || tokens[i]?.s === 'and' && ++i) xs.push(num(sum()).v); return plain((/^(small|min)/.test(name) ? Math.min : Math.max)(...xs)); }
    if (name === 'remainder of') { const a = num(peek('(') ? postfix() : juxtaposed()); need('÷'); const b = num(juxtaposed()); return plain(((a.v % b.v) + b.v) % b.v); }
    const a = sum();
    if (name === 'square root of') return plain(Math.sqrt(num(a).v));
    return name === 'round' ? a : plain((/^(round up|ceil)/.test(name) ? Math.ceil(num(a).v - 1e-9) : Math.floor(num(a).v + 1e-9)));
  }
  function sum() {
    if (tokens[i]?.t === 'call') return call(tokens[i++].s);
    let a = product();
    while (peek('+') || peek('−')) {
      const k = tokens[i++].s === '+' ? 1 : -1, b = product();
      const f = (x, y) => x + k * y;
      a = { big: exact((x, y) => x + BigInt(k) * y, a.big, b.big), v: zip(a.v, b.v, f), si: sameDim(a.d, b.d) ? zip(a.si, b.si, f) : NaN, d: a.d };
    }
    if (eat('mod')) { const b = num(product()).v; a = { ...plain(((num(a).v % b) + b) % b), big: exact(x => { const n = BigInt(b); return ((x % n) + n) % n; }, Number.isInteger(b) && b > 0 ? a.big : undefined) }; if (a.big !== undefined) a.v = a.si = Number(a.big); }
    if (eat('rounded up')) a = plain(Math.ceil(num(a).v - 1e-9)); else if (eat('rounded down')) a = plain(Math.floor(num(a).v + 1e-9));
    return a;
  }
  function times(a, b, k = 1) {
    const d = a.d || b.d ? [0, 1, 2, 3, 4, 5].map(j => (a.d?.[j] || 0) + k * (b.d?.[j] || 0)) : null;
    const go = (x, y) => k < 0 ? scale(x, 1 / num({ v: y }).v) : Array.isArray(x) ? scale(x, num({ v: y }).v) : scale(y, x);
    return { big: k > 0 ? exact((x, y) => x * y, a.big, b.big) : undefined, v: go(a.v, b.v), si: go(a.si, b.si), d, ten: k > 0 && a.lone && b.ten ? b.ten : 0, lone: k > 0 && a.lone && b.ten ? a.lone * b.v : 0 };
  }
  function product() {
    let a = juxtaposed();
    for (;;) {
      if (eat('×') || eat('of')) a = times(a, juxtaposed());
      else if (eat('÷') || eat('/')) a = times(a, juxtaposed(), -1);
      else if (eat('·')) {
        const b = juxtaposed();
        a = Array.isArray(a.v) && Array.isArray(b.v) ? plain(zip(a.v, b.v, (x, y) => x * y).reduce((s, x) => s + (typeof x === 'number' ? x : no('list')), 0)) : times(a, b);
      } else return a;
    }
  }
  const starts = () => tokens[i] && (tokens[i].t === 'const' || tokens[i].t === 'func' || peek('(') || peek('√') || peek('∛'));
  function juxtaposed() {
    let a = signed();
    while (starts()) { const b = power(); if (Array.isArray(a.v) && Array.isArray(b.v)) no('list'); a = times(a, b); }
    return a;
  }
  function signed() {
    if (eat('−')) { const a = signedProduct(); return { ...a, big: exact(x => -x, a.big), v: scale(a.v, -1), si: scale(a.si, -1) }; }
    if (eat('+')) return signedProduct();
    return power();
  }
  const signedProduct = () => signed();
  function power() {
    const a = postfix();
    let e = null;
    if (tokens[i]?.t === 'sup') e = tokens[i++].v; else if (eat('^')) e = num(signed()).v;
    if (e === null) return a;
    num(a);
    const out = { big: a.big !== undefined && Number.isInteger(e) && e >= 0 && e * Math.log2(Math.abs(a.v) + 2) < 5e5 ? a.big ** BigInt(e) : undefined, v: a.v ** e, si: a.si ** e, d: a.d && a.d.map(x => x * e || 0), ten: a.v === 10 ? 1 : 0 };
    return unit(out);
  }
  function unit(a) {
    if (tokens[i]?.t !== 'unit') return a;
    const u = tokens[i++].unit;
    if (a.d) no('incomplete');
    return { ...a, big: undefined, si: scale(a.v, u.f), d: u.d, unit: u };
  }
  function postfix() {
    let a = primary();
    for (;;) {
      if (eat('!')) { let f = 1; const n = num(a).v; if (n < 0 || n % 1) no('incomplete'); for (let k = 2; k <= n; k++) f *= k; a = { ...plain(f), big: exact(x => { let y = 1n; for (let k = 2n; k <= x; k++) y *= k; return y; }, n <= 500 ? a.big : undefined) }; }
      else if (eat('%')) a = { ...plain(num(a).v * percent), lone: (a.lone || 0) * percent, dots: a.dots, pc: 1 };
      else if (eat('°')) a = { ...a, deg: 1 };
      else if (tokens[i]?.t === 'unit') a = unit(a);
      else return a;
    }
  }
  function list(close) {
    const xs = [sum()];
    while (eat(',')) xs.push(sum());
    need(close);
    return xs;
  }
  const group = xs => xs.length === 1 ? { ...xs[0], lone: 0, ten: 0 } : plain(xs.map(x => x.v));
  function primary() {
    const t = tokens[i];
    if (!t) no('incomplete');
    if (t.t === 'num' && tokens[i + 1]?.s === '×' && tokens[i + 2]?.s === '10' && tokens[i + 3]?.t === 'sup') { // 1.6 × 10⁻¹⁹ is one figure, also after ÷
      const p = 10 ** tokens[i + 3].v; i += 4;
      return { v: t.v * p, si: t.v * p, d: null, lone: t.ulp * p, dots: t.dots };
    }
    if (t.t === 'num') { i++; return { big: Number.isSafeInteger(t.v) && !t.dots ? BigInt(t.v) : undefined, v: t.v, si: t.v, d: null, lone: t.ulp, dots: t.dots }; }
    if (t.t === 'const') { if (t.s === 'π' && tokens.length === 4 && tokens[1].s === '(' && Number.isInteger(tokens[2].v)) no('letters'); i++; // π(5) names a permutation
      return plain(t.v); }
    if (legendre && t.s === '(' && tokens[i + 2]?.s === '/' && tokens[i + 4]?.s === ')') { i += 5; return plain(jacobi(tokens[i - 4].v, tokens[i - 2].v)); }
    if (eat('(')) return group(list(')'));
    if (eat('[')) return group(list(']'));
    if (eat('⟨')) { const xs = list('⟩'); return xs.length > 1 ? plain(xs.map(x => x.v)) : no('symbol'); }
    if (eat('|')) { const a = sum(); need('|'); return plain(Array.isArray(a.v) ? Math.hypot(...a.v) : Math.abs(a.v)); }
    if (eat('‖')) { const a = sum(); need('‖'); return plain(Array.isArray(a.v) ? Math.hypot(...a.v) : no('list')); }
    if (eat('√')) { const a = num(postfix()); return { v: Math.sqrt(a.v), si: Math.sqrt(a.si), d: a.d && a.d.map(x => x / 2) }; }
    if (eat('∛')) return plain(Math.cbrt(num(postfix()).v));
    if (t.t === 'func') {
      i++;
      if (LISTS[t.s]) { need('('); const xs = list(')'); return plain(LISTS[t.s]((xs.length === 1 && Array.isArray(xs[0].v) ? xs[0].v : xs.map(x => num(x).v)))); }
      const e = tokens[i]?.t === 'sup' ? tokens[i++].v : 1;
      if (e < 0) no('incomplete');
      const bracket = peek('('), a = num(bracket ? postfix() : t.s === 'ln' || t.s === 'log' ? signed() : juxtaposed());
      const f = t.base ? x => Math.log(x) / Math.log(t.base) : FUNCS[t.s];
      return { ...plain(f(a.deg ? a.v * deg : a.v) ** e), angle: t.s.startsWith('arc') };
    }
    return no(t.t === 'other' ? 'symbol' : 'incomplete');
  }
  /* A unit after a whole calculation, as in 8.99 × 3 ÷ 0.1 mJ, belongs to the result. */
  const tail = tokens.length > 2 && tokens[tokens.length - 1].t === 'unit' && tokens.filter(t => t.t === 'unit').length === 1 ? tokens[tokens.length - 1] : null;
  if (tail) tokens = tokens.slice(0, -1);
  let a = sum();
  if (tail) a = { ...a, big: undefined, si: scale(a.v, tail.unit.f), d: tail.unit.d, unit: tail.unit };
  if (tokens[0]?.t === 'call' && i < tokens.length) no('incomplete');
  if (eat('remainder')) { const r = num(sum()); if (i < tokens.length) no('incomplete'); return { ...a, rem: r.v }; }
  if (i < tokens.length) no(tokens[i].t === 'other' ? 'symbol' : 'incomplete');
  return a;
}

/* The part of the text beside a relation that belongs to it: up to the nearest word, sentence end or outer comma. */
const OPEN = '([⟨', CLOSE = ')]⟩';
function side(tokens, from, step) {
  const got = []; let depth = 0, k = from;
  const isOp = (t, s) => t && t.t === 'op' && s.includes(t.s);
  for (; tokens[k]; k += step) {
    const t = tokens[k];
    if (t.t === 'rel' || t.t === 'stop') { if (depth) no('inside brackets'); break; }
    if (isOp(t, step > 0 ? OPEN : CLOSE)) depth++;
    if (isOp(t, step > 0 ? CLOSE : OPEN)) { if (!depth) break; depth--; }
    if (t.s === ',' && !depth && !(step < 0 && tokens.slice(0, k).some((c, j) => c.t === 'call' && /est of|er of|mum of/.test(c.s) && tokens.slice(j, k).every(x => x.t !== 'stop' && x.t !== 'rel')))) break;
    if (t.t === 'call' && step < 0) { got.push(t); break; }
    if (t.t === 'word' && t.s === 'and' && step < 0 && tokens.slice(0, k).some((c, j) => c.t === 'call' && /est of|er of|mum of/.test(c.s) && tokens.slice(j, k).every(x => x.t !== 'stop' && x.t !== 'rel'))) { got.push(t); continue; }
    if (t.t === 'word') {
      if (SCALE[t.s] && tokens[k - 1]?.t === 'num') { got.push(t); continue; }
      /* "156 photons × 5 eV each": up to two words that name what was counted, before an operator or the relation. */
      let a = k, b = k;
      while (tokens[a - 1]?.t === 'word') a--;
      while (tokens[b + 1]?.t === 'word') b++;
      const next = tokens[b + 1], prev = tokens[a - 1];
      const noun = b - a < 2 && prev && (prev.t === 'num' || prev.t === 'unit') && next && (isOp(next, '+×÷') || isOp(next, '−') && tokens[b + 2]?.at > next.end || step < 0 && next.t === 'rel') && !tokens.slice(a, b + 1).some(w => OPWORDS.has(w.s.toLowerCase()) || /^(and|or|to|is|by|so|then|with|from|in|gives?|are|as|at|on|for|than|per)$/.test(w.s));
      if (noun) { k = step > 0 ? b : a; continue; }
      if (depth) no('words inside');
      const phrase = tokens.slice(a, b + 1).map(w => w.s.toLowerCase());
      if (step < 0 ? OPWORDS.has(t.s.toLowerCase()) : OPWORDS.has(phrase[0]) || phrase.join(' ').startsWith('to the power')) no('operation in words');
      if (step < 0 && isOp(prev, '+−×÷')) no('words inside'); // 2 × the area 4π = 8π
      if (step < 0 && t.s === 'to' && tokens.slice(Math.max(0, k - 12), k).some(w => w.s === 'from')) no('words only'); // the limits "from 0 to 3"
      break;
    }
    got.push(t);
  }
  if (depth) no('inside brackets');
  if (step < 0) got.reverse();
  const out = [];
  for (const t of got) if (t.t === 'word' && SCALE[t.s]) { const p = out.pop(); out.push({ ...p, v: p.v * SCALE[t.s], ulp: p.ulp * SCALE[t.s], scaled: SCALE[t.s] }); } else out.push(t);
  if (!out.length) no('words only');
  if (out.length === 1 && out[0].t === 'var') no('name');
  if (out.some(t => t.t === 'var') || out[0].t === 'sup') no('letters');
  /* "Each step adds 3 = 7": a bare number after a word is part of the sentence, not a side of an equation. */
  if (step < 0 && out.length === 1 && out[0].t === 'num' && tokens[k] && (tokens[k].t === 'word' || '→⇒<>≤≥≠≡'.includes(tokens[k].s))) no('words only');
  if (step < 0 && out.length === 1 && out[0].t === 'num' && tokens[from].t === 'word') no('words only');
  if (step < 0 && out[0].t === 'op' && (out[0].s === '+' || out[0].s === '−' && out[1] && out[1].at > out[0].end)) no('incomplete');
  if (step < 0 && out[0].t === 'op' && '×÷·/%^!°'.includes(out[0].s) || step < 0 && ['of', 'mod'].includes(out[0].s)) no('incomplete');
  return out;
}

const near = (a, b, tol) => Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((x, i) => near(x, b[i], tol)) : typeof b === 'number' && Math.abs(a - b) <= tol + 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/* Do the two sides agree? tol is what rounding allows on the scale of the numbers as shown. */
function agree(a, b, tol) {
  if (a.big !== undefined && b.big !== undefined) return a.big === b.big;
  if (a.d && b.d && sameDim(a.d, b.d)) { // both measured: compare in SI units, so 0.34 km = 340 m
    const f = (b.unit || a.unit || { f: 1 }).f, [x, y] = [a.si, b.si].map(z => scale(z, 1 / f));
    if (near(x, y, tol)) return true;
    return !(a.unit && b.unit) && near(a.v, b.v, tol); // "100 mm ÷ 1000 = 0.1 m": the calculation is itself the conversion
  }
  if (a.unit && !b.d && near(a.si, b.v, tol)) return true; // 36 km/h = 36 ÷ 3.6
  if (near(a.v, b.v, tol)) return true;
  if (!a.d && b.unit && near(scale(a.v, 1 / b.unit.f), b.v, tol)) return true; // worked in SI units, shown in µW
  return !!b.deg && !!a.angle && near(a.v / deg, b.v, tol);
}
const flat = v => Array.isArray(v) ? v.flat(9) : [v];
/* How far the side can move when every figure in it that may be rounded moves by its rounding. */
function spread(tokens, pc, all) {
  const base = flat(parse(tokens, pc).v);
  let total = 0;
  tokens.forEach((t, k) => {
    if (t.t !== 'num') return;
    /* The packs round working to four places and then drop closing zeros, so 3.47 may stand for 3.4700 and 0 for 0.0000. */
    const step = t.dots ? t.ulp : t.places >= (all ? 1 : 3) ? t.ulp / 2 : t.places || t.v === 0 ? 5e-5 : 0;
    if (!step) return;
    const moved = flat(parse(tokens.map((u, j) => j === k ? { ...t, v: t.v + step } : u), pc).v);
    total += Math.max(...moved.map((x, j) => Math.abs(x - base[j]) || 0));
  });
  return total;
}
/* 'ok', 'rounded' (= written where the figure is only correct to its last place), 'inputs' (≈ that holds once the
   rounding of the figures going in is allowed for) or 'wrong'. */
function compare(L, R, rel, rec, { mods, places }) {
  /* 9 ÷ 20 = 45% and 100 × 9 ÷ 20 = 45% are both usual, so a % on its own may count hundredths or ones. The same goes
     for "13 × 300 = 3900 million", where the sum was done in millions. */
  const percentAlone = s => s.length === 2 && s[1].s === '%', scaled = s => s.some(t => t.scaled);
  const tries = [[L, R, .01]];
  if (percentAlone(L) !== percentAlone(R)) tries.push([L, R, 1]);
  if (scaled(L) !== scaled(R)) { const raw = s => s.map(t => t.scaled ? { ...t, v: t.v / t.scaled, ulp: t.ulp / t.scaled } : t); tries.push([raw(L), raw(R), .01]); }
  const half = (x, to) => (x.dots ? 1 : .5) * (x.lone || 0) * (x.unit && to.unit ? x.unit.f / to.unit.f : 1);
  let best = 'wrong';
  for (const [l, r, pc] of tries) {
    const a = parse(l, pc), b = parse(r, pc);
    rec.left ??= a.v; rec.right ??= b.v;
    if (flat(a.v).concat(flat(b.v)).some(x => !Number.isFinite(x)) && !(a.big !== undefined && b.big !== undefined)) no('no value');
    if (b.rem !== undefined) { if (l.length !== 3 || l[1].s !== '÷') no('incomplete'); return near(l[0].v, l[2].v * b.v + b.rem, 0) && b.rem < l[2].v ? 'ok' : 'wrong'; }
    const dots = Math.max(a.dots ? a.lone : 0, b.dots ? b.lone : 0), last = Math.max(half(a, b), half(b, b));
    if (agree(a, b, rel === '≈' ? Math.max(dots, last) : dots)) return 'ok';
    const decimal = s => s.some(t => t.places > 0) && s.filter(t => t.t === 'num').length === 1;
    if (rel === '=' && (decimal(l) && a.lone && agree(a, b, half(a, b)) || decimal(r) && b.lone && agree(a, b, half(b, b)))) best = 'rounded';
    else if (best === 'wrong') {
      const inputs = spread(l, pc) * (a.unit && b.unit && sameDim(a.d, b.d) ? a.unit.f / b.unit.f : 1) + (b.lone ? 0 : spread(r, pc, rel === '≈'));
      if ((rel === '≈' || inputs) && agree(a, b, (rel === '≈' || decimal(l) || decimal(r) ? last : dots) + inputs)) best = 'inputs';
      else if (mods.length && flat(a.v).length === flat(b.v).length && flat(a.v).every((x, j) => Number.isSafeInteger(x - flat(b.v)[j]) && mods.some(m => (x - flat(b.v)[j]) % m === 0))) best = 'mod';
      else if (rel === '=' && places >= 0 && b.lone && agree(a, b, .5 * 10 ** -places + inputs)) best = 'rounded'; // "= 21 minutes to 2 decimal places"
    }
  }
  return best;
}

function check(text, { mods = [], legendre: symbols = false, places = Number((/to (\d) decimal place/.exec(text) || [])[1] ?? NaN) } = {}) {
  legendre = symbols;
  const tokens = tokenize(text), out = [];
  tokens.forEach((t, k) => {
    if (t.t !== 'rel') return;
    const rec = { rel: t.s, status: 'skipped', why: '', shown: '' }, sides = [];
    out.push(rec);
    const read = f => { try { return f(); } catch (e) { if (!(e instanceof Unreadable)) throw e; if (rec.why !== 'name' && !(rec.why === 'letters' && e.message !== 'name')) rec.why = e.message; return null; } };
    for (const step of [-1, 1]) sides.push(read(() => side(tokens, k + step, step)));
    const [L, R] = sides;
    if (!L || !R) return;
    rec.shown = text.slice(L[0].at, R[R.length - 1].end);
    rec.status = read(() => compare(L, R, t.s, rec, { mods, places })) || 'skipped';
  });
  return out;
}
const figures = text => { const ts = tokenize(text); return ts.flatMap((t, i) => t.t === 'num' ? [{ v: ts[i - 1]?.s === '−' ? -t.v : t.v, abs: t.v, err: t.dots ? t.ulp : t.ulp < 1 ? t.ulp / 2 : 0 }] : []); };
module.exports = { check, figures, tokenize };
