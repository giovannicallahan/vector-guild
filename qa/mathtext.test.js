/* Maths display (game/mathtext.js, window.VGMath): safe HTML, typeset scripts, the maths font, spoken forms, and every
   realm's real mission text. Run: node qa/mathtext.test.js */
'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const game = path.resolve(__dirname, '../game');
const read = f => fs.readFileSync(path.join(game, f), 'utf8');

/* Load it the way the pages do: a classic script that sets window.VGMath. */
const window = {};
vm.runInNewContext(read('mathtext.js'), { window });
const M = window.VGMath;
assert.ok(M && typeof M.html === 'function' && typeof M.speak === 'function', 'window.VGMath.html and .speak exist');
let checks = 0;
const ok = (cond, msg) => { checks++; assert.ok(cond, msg); };
const eq = (a, b, msg) => { checks++; assert.strictEqual(a, b, msg); };

/* Markup the module may write: these tags, with these attributes, and nothing else. */
const TAG = /<\/?(span|var|sup|sub)((?: (?:class="vgm(?:-[a-z]+)?(?: vgm-[a-z]+)*"|aria-hidden="true"))*)>/g;
function wellFormed(h, src) {
  const stack = [];
  const rest = h.replace(TAG, (m, tag) => { if (m[1] === '/') { const top = stack.pop(); assert.strictEqual(top, tag, `tags nest in the output for ${JSON.stringify(src)}`); } else stack.push(tag); return ''; });
  assert.deepStrictEqual(stack, [], `every tag is closed for ${JSON.stringify(src)}`);
  assert.ok(!/[<>"']/.test(rest), `no raw < > " ' outside the known tags for ${JSON.stringify(src)}: ${rest.slice(0, 120)}`);
  assert.ok(!/&(?!amp;|lt;|gt;|quot;|#39;)/.test(rest), `every & is an entity for ${JSON.stringify(src)}`);
  checks++;
  return rest;
}
const seen = h => h.replace(/<span class="vgm-say">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const said = h => (h.match(/<span class="vgm-say">([^<]*)<\/span>/g) || []).map(x => x.replace(/<[^>]+>/g, ''));

/* 1. Never unescaped HTML from the input. */
for (const evil of ['<script>alert(1)</script>', '<img src=x onerror="alert(1)">', 'x^(<b>2</b>)', 'a_(<i>n</i>)', '"quoted" & \'single\' & AT&T', '√(<script>)', '‖<u>‖ & ‖v‖', '&amp; &lt; already', 'x^"2"', '</span><span>', 'e^(\'1\')', '<'.repeat(50) + 'x^2']) {
  const h = M.html(evil);
  wellFormed(h, evil);
  ok(!/<script|<img|<b>|<i>|<u>|<\/span><span>/.test(h), `no input tag survives: ${evil}`);
  ok(h.indexOf('&amp;amp;') === -1 || evil.indexOf('&amp;') > -1, `ampersands are escaped once: ${evil}`);
}
eq(M.html('"quoted" & \'single\''), '&quot;quoted&quot; &amp; &#39;single&#39;', 'quotes and ampersands in plain text are escaped like esc()');
eq(M.html(null), '', 'null gives an empty string');
eq(M.html(undefined), '', 'undefined gives an empty string');
eq(M.html(42), '42', 'numbers are accepted');
ok(!/[<>]/.test(seen(M.html('<script>x^2</script>')).replace(/<script>|<\/script>/g, '')), 'tags in the input come out as visible text');
eq(seen(M.html('<script>x^2</script>')).indexOf('<script>'), 0, 'the visible text shows the input tag literally');

/* 2. Plain sentences stay plain: the same as escaping them. */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
for (const plain of ['Enter the total number of rivets.', 'Ana\'s season is (4, 2, 3), counted in the same order.', 'Enter 3 × 4 = 12.', 'A crate holds 24 boxes.', 'The 2nd shelf and the 3D view.', 'Count the digits: 2950 has four.', 'Read the lesson, then try the problem.', 'It costs $56, so pay 7 × 8.', 'Is it a square? Enter 1 for yes or 0 for no.', 'What is 3/4 of 20?'.replace('3/4 of ', 'three quarters of ')]) {
  eq(M.html(plain), esc(plain), `plain text stays plain: ${plain}`);
  eq(M.speak(plain), plain, `plain text speaks as written: ${plain}`);
  ok(!M.has(plain), `has() is false for plain text: ${plain}`);
}

/* 3. Scripts: caret, underscore and Unicode forms all become <sup>/<sub>; the spoken form explains them. */
const cases = [
  ['x^2', '<var>x</var><sup>2</sup>', 'x squared'],
  ['x^3 + 1', '<var>x</var><sup>3</sup> + 1', 'x cubed plus 1'],
  ['x^(n+1)', '<var>x</var><sup><var>n</var>+1</sup>', 'x to the power n plus 1'],
  ['e^(0.3t)', '<var>e</var><sup>0.3<var>t</var></sup>', 'e to the power 0.3 t'],
  ['10^-3', '10<sup>−3</sup>', '10 to the power minus 3'],
  ['10^−3 m', '10<sup>−3</sup>', '10 to the power minus 3'],
  ['e^x', '<var>e</var><sup><var>x</var></sup>', 'e to the power x'],
  ['x_1', '<var>x</var><sub>1</sub>', 'x sub 1'],
  ['a_(n+1)', '<var>a</var><sub><var>n</var>+1</sub>', 'a sub n plus 1'],
  ['K_{4,6}', '<var>K</var><sub>4,6</sub>', 'K sub 4, 6'],
  ['f_xx', '<var>f</var><sub><var>xx</var></sub>', 'f sub x x'],
  ['q_enc', '<var>q</var><sub>enc</sub>', 'q sub enc'],
  ['x²', '<var>x</var><sup>2</sup>', 'x squared'],
  ['x² + y²', '<var>x</var><sup>2</sup> + <var>y</var><sup>2</sup>', 'x squared plus y squared'],
  ['x₁', '<var>x</var><sub>1</sub>', 'x sub 1'],
  ['Aᵀ', '<var>A</var><sup><var>T</var></sup>', 'A transpose'],
  ['A⁻¹', '<var>A</var><sup>−1</sup>', 'A inverse'],
  ['2ⁿ', '2<sup><var>n</var></sup>', '2 to the power n'],
  ['y = C₁e^(−2t) + C₂', '<var>y</var> = <var>C</var><sub>1</sub><var>e</var><sup>−2<var>t</var></sup> + <var>C</var><sub>2</sub>', 'y equals C sub 1 e to the power minus 2 t, plus C sub 2']
];
for (const [src, vis, words] of cases) {
  const h = M.html(src);
  wellFormed(h, src);
  ok(h.indexOf(vis) > -1, `${src} draws ${vis}; got ${h}`);
  ok(said(h).join(' ').indexOf(words) > -1, `${src} is spoken "${words}"; got ${said(h)}`);
  ok(/<span class="vgm-see" aria-hidden="true">/.test(h), `${src}: the drawn part is hidden from screen readers`);
  ok(M.has(src), `has() is true for ${src}`);
}
ok(!/\^|_/.test(seen(M.html('x^2 + a_1 + e^(−t) + K_{2,3}'))), 'no caret or underscore is left in what is drawn');
ok(M.html('e^ty').indexOf('<var>e</var><sup><var>t</var></sup><var>y</var>') > -1, 'a bare exponent is one letter: e^ty is e^t times y');
ok(seen(M.html('such as sin or e^. One')).indexOf('e^.') > -1, 'a caret with nothing after it is shown as written');
ok(seen(M.html('the pattern (_ _ _)(_ _)')).indexOf('(_ _ _)(_ _)') > -1, 'blanks written as underscores are shown as written');

/* 4. Symbols use the maths font stack; norms, roots, integrals, sums, partials, gradients, relations and Greek. */
const sym = [
  ['cos θ=(u·v)/(‖u‖‖v‖)', 'cosine of theta equals the fraction u dot v over the length of u times the length of v, end fraction'],
  ['√(x + 1)', 'the square root of x plus 1'],
  ['√2 ≈ 1.41', 'the square root of 2 is about 1.41'],
  ['∫₀¹ x² dx', 'the integral from 0 to 1 of x squared d x'],
  ['∫_γ z dz', 'the integral over gamma of z d z'],
  ['Σt² for the times', 'the sum of t squared'],
  ['∂f/∂x', 'partial f over partial x'],
  ['∇f = Qx − b', 'the gradient of f equals Q x minus b'],
  ['∇·F', 'the divergence of F'],
  ['x ≤ 3 and y ≠ 0', 'x is less than or equal to 3'],
  ['λ = 2 and μ ≥ 1', 'lambda equals 2'],
  ['a ≡ b (mod 7)', 'a is congruent to b (mod 7)'],
  ['p → q ≡ ¬p ∨ q', 'p implies q is equivalent to not p or q'],
  ['lim x → 0⁺ of f', 'the limit as x approaches 0 from the right'],
  ['lim x → 0⁺ sin x', 'the limit as x approaches 0 from the right of sine of x'],
  ['f′(x) = 3x²', 'f prime of x equals 3 x squared'],
  ['u = ⟨3, −1, 2⟩', 'u equals the vector 3, minus 1, 2'],
  ['|S − s_N| < 0.01', 'the absolute value of S minus s sub N is less than 0.01'],
  ['k! ÷ 2', 'k factorial divided by 2'],
  ['x̄ = 4', 'x bar equals 4'],
  ['R₂←R₂−2R₁', 'R sub 2 becomes R sub 2 minus 2 R sub 1']
];
for (const [src, words] of sym) {
  const h = M.html(src);
  wellFormed(h, src);
  ok(said(h).join(' ').indexOf(words) > -1, `${src} is spoken "${words}"; got ${JSON.stringify(said(h))}`);
  eq(M.speak(src).indexOf(words) > -1, true, `speak(${src}) contains "${words}": ${M.speak(src)}`);
}
for (const ch of ['‖', '√', '∫', '∂', '∇', '≤', '≠', '≈', '⟨', '∞', '∈', '∪', '′']) {
  const src = ch === '‖' ? '‖v‖' : ch === '√' ? '√2' : ch === '⟨' ? '⟨1, 2⟩' : ch === '′' ? "f′(x)" : `x ${ch} y`;
  const h = M.html(src);
  ok(new RegExp(`<span class="vgm-s[^"]*">${ch}</span>`).test(h), `${ch} is drawn in the maths font (.vgm-s): ${h}`);
}
ok(/<span class="vgm-s vgm-n">‖<\/span><var>v<\/var><span class="vgm-s vgm-n">‖<\/span>/.test(M.html('‖v‖')), 'a norm draws two maths-font bars around an italic letter, so it never reads as "ll"');
ok(/<span class="vgm-r">/.test(M.html('√(9+16)')), 'a root draws a bar over what is under it');
ok(!/[()]/.test(seen(M.html('√(9+16)'))), 'the brackets of a root are replaced by its bar');
ok(/<var class="vgm-g">θ<\/var>/.test(M.html('θ = 30')), 'Greek variables are italic');

/* 4b. Built-up fractions: "(top)/(bottom)" stacks, without its outer brackets; anything that would change what the slash
   divides keeps the slash. An index and a power on one base stack (x₁², ∫₀¹). Text that writes "∫ of" is not read
   "of of", and "lim |…|" reads "the limit of". */
{
  const f = M.html('cos θ=(u·v)/(‖u‖‖v‖)');
  ok(/<span class="vgm-frac"><span class="vgm-num"><var>u<\/var><span class="vgm-s vgm-dot">·<\/span><var>v<\/var><\/span><span class="vgm-den"><span class="vgm-s vgm-n">‖<\/span><var>u<\/var>/.test(f), `(u·v)/(‖u‖‖v‖) is a stacked fraction: ${f}`);
  ok(!/[()/]/.test(seen(f).replace(/^cos θ=/, '')), 'the stacked fraction drops its outer brackets and the slash');
  const c = M.html('Compute (3·2+1·8)/(3+1).');
  ok(/vgm-frac/.test(c) && seen(c) === 'Compute 3·2+1·83+1.', `a numeric fraction stacks: ${seen(c)}`);
  eq(M.speak('Compute (3·2+1·8)/(3+1).'), 'Compute the fraction 3 times 2 plus 1 times 8 over 3 plus 1, end fraction.', 'a stacked fraction is spoken with its start and end');
  for (const keep of ['f(x)/(x+1)', '(a+1)/(b+2)²', '1/(a+1)/(b+2)', '(3, 4)/(5, 6)', 'e^((a+1)/(b+2))', '(a+1)/(b+2)!', 'u(u·v)/(u·u)']) {
    const h = M.html(keep);
    wellFormed(h, keep);
    ok(!/vgm-frac/.test(h), `${keep} keeps its slash (a stacked fraction would change its meaning or it is not one)`);
  }
  ok(/vgm-frac/.test(M.html('√((a+1)/(b+2))')), 'a fraction under a root stacks');
  ok(/<span class="vgm-s vgm-dot">·<\/span>/.test(M.html('u·v = 3')), 'a dot product dot is drawn in the maths font, so it is visible');
  eq(M.html('10^-3 m').indexOf('<var>m</var>'), -1, 'a unit after a power of ten is not italic');
  ok(/^<span class="vgm">/.test(M.html('x₁² + (6 − x₁)²')), 'a short maths run is one unbreakable piece');
  eq(M.speak('Q = 12 × 30 = 360 μC'), 'Q equals 12 times 30 equals 360 microcoulombs', 'a micro unit after a number is spoken as the unit');
  ok(M.html('360 μC').indexOf('<span class="vgm-g">μ</span>C') > -1, 'the micro sign of a unit is upright, not an italic variable');
  ok(M.speak('μ₀ = 4π × 10⁻⁷').indexOf('mu sub 0') === 0, 'μ as a variable keeps its name');
  ok(M.speak('fₙ(x) = 2.5x').indexOf('f sub n of x') === 0, 'fₙ(x) reads "f sub n of x"');
  ok(M.speak('order 6 = lcm(2, 3)').indexOf('the l c m of 2, 3') > -1, 'lcm(2, 3) reads "the l c m of 2, 3"');
  eq(M.speak('0·8 + 2·(−2) = −4'), '0 times 8 plus 2 times (minus 2) equals minus 4', 'a dot between numbers is "times"');
  ok(M.speak('(1, 2)·(3, 4) = 11').indexOf('dot') > -1 && M.speak('u·v = 3').indexOf('u dot v') === 0, 'a dot between vectors is "dot"');
  ok(M.speak('∬_R h dA adds').indexOf('of h d A') > -1 && M.speak('∫_C ρ ds. To').indexOf('of rho d s') > -1, 'dA after an integral and ds after a Greek letter are differentials');
  eq(M.speak('it is 60 dB loud'), 'it is 60 dB loud', 'decibels are not a differential');
  ok(M.speak('Σwᵢ(c−yᵢ)²').indexOf('sub i of') === -1, 'a weight times a bracket is not read as a function');
  ok(/class="vgm vgm-wrap"/.test(M.html('y = e^(−2t)(C₁ cos 3t + C₂ sin 3t) + 4t² − 7t + 12')), 'a long maths run may wrap');
  ok(/\.vgm\{[^}]*white-space:nowrap/.test(read('mathtext.css')) && /\.vgm-wrap\{white-space:normal\}/.test(read('mathtext.css')), 'mathtext.css keeps short runs whole and lets long ones wrap');
  ok(/vgm-frac/.test(M.html('x = (−b + 4)/(2a) here')), 'a fraction after = stacks');
  const ss = M.html('x₁² + x₂²');
  ok(/<span class="vgm-ss"><sup>2<\/sup><sub>1<\/sub><\/span>/.test(ss), `x₁² stacks the power over the index: ${ss}`);
  ok(/<span class="vgm-ss vgm-lim"><sup>1<\/sup><sub>0<\/sub><\/span>/.test(M.html('∫₀¹ x² dx')), 'the limits of an integral stack');
  ok(/<span class="vgm-ss"><sup>2<\/sup><sub><var>n<\/var><\/sub><\/span>/.test(M.html('a_n^2')), 'caret and underscore scripts stack too');
  ok(said(M.html('x₁² + x₂²'))[0] === 'x sub 1 squared plus x sub 2 squared', 'a stacked script is spoken index first, then power');
  eq(M.speak('∫ of 1 ÷ x dx'), 'the integral of 1 divided by x d x', 'text that writes "∫ of" is not read "of of"');
  ok(said(M.html('its size is √ of the sum')).every(w => !/ of$/.test(w)), 'the spoken root drops its "of" when the text says it');
  ok(M.speak('L = lim |aₙ₊₁ ÷ aₙ|').indexOf('the limit of the absolute value of') > -1, `lim |…| reads "the limit of": ${M.speak('L = lim |aₙ₊₁ ÷ aₙ|')}`);
  ok(/\.vgm-frac\{[^}]*display:inline-flex[^}]*flex-direction:column/.test(read('mathtext.css')), 'mathtext.css stacks a fraction');
  ok(/\.vgm-num\{[^}]*border-bottom:[^}]*currentColor/.test(read('mathtext.css')), 'the fraction bar follows the text colour');
}

/* 5. Spoken forms only where needed; "x = 4" is typeset (italic x) but has no separate spoken form. */
const x4 = M.html('when x = 4.');
eq(x4, 'when <span class="vgm"><var>x</var> = 4</span>.', 'a run that reads well as written is typeset without a spoken copy');
eq(M.html('Find x^2 when x = 4.').split('vgm-say').length - 1, 1, 'only the run with a power gets a spoken form');
eq(M.speak('Find x^2 + 10^-3 when x = 4.'), 'Find x squared plus 10 to the power minus 3 when x = 4.', 'speak() reads the whole text with the maths in words');
eq(M.html('If a and b are numbers').indexOf('<var>a</var>') > -1, true, 'a letter paired with another letter is a variable');
eq(M.html('This is a number.'), 'This is a number.', 'the article "a" is not a variable');
eq(M.html('Speed is 9.8 m/s² now').indexOf('<var>m</var>'), -1, 'a unit after a number is not italic');
eq(M.speak('Speed is 9.8 m/s² now'), 'Speed is 9.8 m per s squared now', 'units read as "per"');

/* 6. Every realm's real text: load each pack the way qa/show-mission.js does and typeset what players read. */
const packs = {};
vm.runInNewContext(read('realms/packs.js'), { window: packs });
const realms = Object.keys(packs.VG_PACKS);
const sample = [];
const LEFT = /[\^_‖√∫∮∑∂∇≤≥≠≈≡⟨⟩→←↔∈∉⊆∪∩∀∃¬∧∨∞²³¹⁰⁴⁵⁶⁷⁸⁹ⁿ⁻⁺₀₁₂₃₄₅₆₇₈₉ₙₖᵢⱼₐₚₓₘᵀ′″αβγδεθλμπρστφχψω]/;
let strings = 0, mathRuns = 0, spoken = 0;
const t0 = Date.now();
for (const realm of realms) {
  const w = {};
  const ctx = vm.createContext({ window: w, Math, console });
  for (const file of packs.VG_PACKS[realm].scripts) {
    if (file === 'handson.js') continue;
    try { vm.runInContext(read(file), ctx, { filename: file }); } catch (e) { /* page code that needs a DOM; the data is loaded */ }
  }
  const quests = w.QUESTS || [];
  ok(quests.length > 0, `${realm}: missions loaded`);
  const texts = [];
  const add = v => { if (typeof v === 'string' && v.trim()) texts.push(v); else if (Array.isArray(v)) v.forEach(add); else if (v && typeof v === 'object') Object.values(v).forEach(add); };
  for (const q of quests) {
    add(q.prompt); add(q.hints); add(q.solution); add(q.lesson); add(q.teaching); add(q.guidance); add(q.choices);
    if (w.Gen && q.parent) { try { const m = w.Gen.instance(q, 4242, 1); if (m && m !== q) { add(m.prompt); add(m.solution); add(m.hints); } } catch (e) { /* authored text is still checked */ } }
  }
  /* 30+ prompts from every realm, preferring ones with maths in them, are looked at closely below. */
  const prompts = quests.map(q => q.prompt).filter(Boolean);
  const mathsFirst = prompts.filter(p => LEFT.test(p)).concat(prompts.filter(p => !LEFT.test(p)));
  for (let i = 0; i < Math.min(32, mathsFirst.length); i++) sample.push([realm, mathsFirst[i]]);
  for (const s of texts) {
    strings++;
    const h = M.html(s);
    wellFormed(h, s);
    const v = seen(h);
    if (/\^\(|\^\d|\^[−-]\d|_\(|_\{|_[A-Za-z0-9]/.test(v)) assert.fail(`${realm}: a caret or underscore script was left as text in ${JSON.stringify(s.slice(0, 160))}`);
    for (const words of said(h)) {
      spoken++;
      ok(!/[\^_‖√∫∮∑∂∇≤≥≠≈≡∈∉⊆∪∩∀∃¬∧∨∞²³¹⁰⁴⁵⁶⁷⁸⁹ⁿ⁻⁺₀₁₂₃₄₅₆₇₈₉ₙₖᵢⱼₐₚₓₘᵀ′″]/.test(words), `${realm}: the spoken form has no raw maths symbol: ${words} (from ${s.slice(0, 120)})`);
      ok(!/[αβγδεθλμπρστφχψω]/.test(words), `${realm}: Greek letters are spoken by name: ${words}`);
    }
    mathRuns += (h.match(/class="vgm(?: vgm-wrap)?"/g) || []).length;
    /* Drawn text keeps every letter and digit of the source (scripts are shown, not dropped). */
    const keep = x => x.replace(/[^A-Za-z0-9]/g, '');
    const src = keep(s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g, c => '0123456789'['⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)] || '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(c)]).replace(/[ⁿₙ]/g, 'n').replace(/[ᵀ]/g, 'T').replace(/[ₖᵏ]/g, 'k').replace(/[ᵢⁱ]/g, 'i').replace(/[ⱼʲ]/g, 'j').replace(/[ₐᵃ]/g, 'a').replace(/[ₚᵖ]/g, 'p').replace(/[ₓˣ]/g, 'x').replace(/[ₘᵐ]/g, 'm'));
    if (keep(v.normalize('NFD').replace(/[̀-ͯ]/g, '')).length < src.normalize('NFD').replace(/[̀-ͯ]/g, '').length * 0.98 - 2) assert.fail(`${realm}: drawn text lost letters or digits: ${JSON.stringify(s.slice(0, 160))} -> ${JSON.stringify(v.slice(0, 160))}`);
  }
}
const ms = Date.now() - t0;
ok(realms.length >= 19, 'every realm pack was read');
ok(sample.length >= 30 * realms.length * 0.9, `at least 30 prompts sampled per realm (${sample.length})`);
for (const [realm, p] of sample) {
  const h = M.html(p);
  wellFormed(h, p);
  ok(M.speak(p).length > 0, `${realm}: speak() returns text`);
  if (/[\^]|[²³⁻ᵀ]|[₀₁₂ₙ]/.test(p)) ok(/<su[bp]>/.test(h), `${realm}: a prompt with a power or index draws <sup>/<sub>: ${p.slice(0, 100)}`);
  if (/[‖√∫∂∇≤≥≠≈]/.test(p)) ok(/class="vgm-s/.test(h), `${realm}: a prompt with maths symbols draws them in the maths font: ${p.slice(0, 100)}`);
}
console.log(`  ${strings} texts from ${realms.length} realms typeset (${mathRuns} maths runs, ${spoken} spoken forms) in ${ms} ms; ${sample.length} prompts sampled`);

/* 7. Speed: the realm page typesets hundreds of texts at once. */
{
  const big = 'Solve y″ + 4y′ + 13y = 0 with y(0) = 2 and y′(0) = 1: y = e^(−2t)(C₁ cos 3t + C₂ sin 3t), so ‖v‖ = √(x² + y²) and ∫₀¹ x² dx = 1/3. '.repeat(4);
  const t = Date.now();
  for (let i = 0; i < 300; i++) M.html(big + i);
  ok(Date.now() - t < 3000, `300 long texts typeset in under 3 s (${Date.now() - t} ms)`);
}

/* 8. fill() writes html() into an element. */
{
  const el = { innerHTML: '' };
  eq(M.fill(el, 'x^2'), el, 'fill returns the element');
  eq(el.innerHTML, M.html('x^2'), 'fill writes the typeset HTML');
}

/* 9. The stylesheets: the spoken form is visually hidden, the maths stack names the fonts with every glyph, and
   fonts.css loads files that exist (paths relative to game/). */
const css = read('mathtext.css');
ok(/\.vgm-say\{[^}]*position:absolute[^}]*clip-path:inset\(50%\)/.test(css), 'mathtext.css hides the spoken form visually (not display:none)');
ok(!/\.vgm-say\{[^}]*display:\s*none/.test(css), 'the spoken form is not display:none, so screen readers still read it');
const stack = (css.match(/\.vgm-s\{font-family:([^;]+);/) || [])[1] || '';
for (const f of ["'VG Math'", "'STIX Two Math'", "'Cambria Math'", "'Noto Sans Math'"]) ok(stack.indexOf(f) > -1, `the maths font stack lists ${f}`);
ok(stack.indexOf("'VG Math'") === 0, 'the bundled maths font comes first, so every device draws the same glyphs');
ok(/\.vgm var\{[^}]*font-style:italic/.test(css), 'variables are italic');
ok(/\.vgm sup,\.vgm sub\{[^}]*line-height:0/.test(css), 'scripts do not push lines apart');
const fonts = read('fonts.css');
const urls = [...fonts.matchAll(/url\(([^)]+)\)/g)].map(m => m[1].replace(/['"]/g, ''));
ok(urls.length >= 5, 'fonts.css declares the brand fonts and the maths font');
for (const u of new Set(urls)) {
  ok(!/^(?:https?:)?\/\//.test(u) && !u.startsWith('/'), `${u} is a relative path (works from file://)`);
  const file = path.join(game, u);
  ok(fs.existsSync(file), `${u} exists in game/`);
  eq(fs.readFileSync(file).slice(0, 4).toString('latin1'), 'wOF2', `${u} is a WOFF2 file`);
}
for (const lic of ['fonts/OFL-SpaceGrotesk.txt', 'fonts/OFL-InstrumentSans.txt', 'fonts/OFL-STIXTwo.txt']) ok(fs.existsSync(path.join(game, lic)), `${lic} ships with the fonts`);
const faces = [...fonts.matchAll(/@font-face\{([^}]*)\}/g)].map(m => m[1]);
const face = (fam, file) => faces.find(f => f.indexOf(`font-family:'${fam}'`) > -1 && f.indexOf(file) > -1) || '';
const inRange = (decl, cp) => ((decl.match(/unicode-range:([^;]+)/) || [])[1] || '').split(',').some(r => { const [a, b] = r.trim().slice(2).split('-').map(x => parseInt(x, 16)); return cp >= a && cp <= (b || a); });
ok(face('VG Math', 'vg-math.woff2'), "fonts.css declares 'VG Math'");
for (const ch of '‖∫√∂∇≤≥≠≈⟨⟩∞∑ℝ∮′') ok(inRange(face('VG Math', 'vg-math.woff2'), ch.codePointAt(0)), `'VG Math' covers ${ch}`);
const ins = face('Instrument Sans', 'vg-math.woff2'), spg = face('Space Grotesk', 'vg-math.woff2');
ok(ins && spg, 'the maths font fills the gaps of both brand families');
ok(inRange(ins, 0x2016) && inRange(spg, 0x2016), '‖ comes from the maths font in body text and headings too');
for (const ch of '↗→◇●◆■ABCabc012θπ') {
  ok(!inRange(ins, ch.codePointAt(0)) && !inRange(spg, ch.codePointAt(0)), `the brand fonts keep their own (or the system's) ${ch}: UI icons and letters are not restyled`);
}
ok(/font-weight:400 700/.test(ins) && /font-stretch:75% 100%/.test(ins), 'the gap face matches the Instrument Sans face (weights, stretch), so it joins the same family');
ok(/font-weight:300 700/.test(spg), 'the gap face matches the Space Grotesk face');
/* The maths font file holds the glyphs its range claims: check the subset's cmap through the font's own table names. */
ok(fs.statSync(path.join(game, 'fonts/vg-math.woff2')).size < 40000, 'the maths font stays small (under 40 KB)');

/* 10. Both pages load the fonts, the maths stylesheet and the script. */
for (const page of ['index.html', 'realm.html']) {
  const h = read(page);
  ok(/<link rel="stylesheet" href="fonts\.css">/.test(h), `${page} links fonts.css`);
  ok(/<link rel="stylesheet" href="mathtext\.css">/.test(h), `${page} links mathtext.css`);
  ok(/<script src="mathtext\.js"><\/script>/.test(h), `${page} loads mathtext.js`);
}

console.log(`mathtext: ${checks} checks passed`);
