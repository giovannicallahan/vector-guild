/* Maths display: turns plain prompt text into typeset HTML with a spoken form (window.VGMath).
   VGMath.html(text)  takes raw, unescaped text and returns safe HTML. It escapes & < > " ' itself (no character of the
                      input ever reaches the page unescaped), then typesets the maths in it:
                      x^2, x^(n+1), e^(0.3t), 10^-3 and Unicode x², Aᵀ, e⁻ˣ become <sup>; x_1, a_(n+1), K_{4,6}, f_xx
                      and Unicode x₁ become <sub>; single-letter variables are italic (<var>); √(…) gets its bar; ‖ ∫ Σ ∂ ∇
                      ≤ ≠ → ⟨ ⟩ and the other symbols use the maths font stack (mathtext.css, fonts.css "VG Math").
                      Each maths run whose symbols a screen reader would read badly gets a spoken form: a visually
                      hidden <span class="vgm-say"> next to the visual part, which is aria-hidden. Plain sentences, and
                      runs such as "x = 4" that read well as they are, stay plain text.
   VGMath.speak(text) the same text as a screen reader should say it ("e to the power minus 2 t", "the length of v").
   VGMath.has(text)   true when the text holds maths that html() would typeset.
   VGMath.fill(el, text) sets el.innerHTML to html(text) and returns el.
   The spoken words follow tools/voice/speak.py (Mira's voice lines) where they overlap.
   Classic script, no DOM needed except in fill(); qa/mathtext.test.js runs it in Node. */
(function (root) {
  'use strict';
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);

  /* Unicode superscripts and subscripts, mapped to the plain characters they stand for. */
  const SUP = {
    '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
    '⁺': '+', '⁻': '−', '⁼': '=', '⁽': '(', '⁾': ')',
    'ᵃ': 'a', 'ᵇ': 'b', 'ᶜ': 'c', 'ᵈ': 'd', 'ᵉ': 'e', 'ᶠ': 'f', 'ᵍ': 'g', 'ʰ': 'h', 'ⁱ': 'i', 'ʲ': 'j', 'ᵏ': 'k',
    'ˡ': 'l', 'ᵐ': 'm', 'ⁿ': 'n', 'ᵒ': 'o', 'ᵖ': 'p', 'ʳ': 'r', 'ˢ': 's', 'ᵗ': 't', 'ᵘ': 'u', 'ᵛ': 'v', 'ʷ': 'w',
    'ˣ': 'x', 'ʸ': 'y', 'ᶻ': 'z', 'ᴬ': 'A', 'ᴮ': 'B', 'ᴰ': 'D', 'ᴱ': 'E', 'ᴳ': 'G', 'ᴴ': 'H', 'ᴵ': 'I', 'ᴶ': 'J',
    'ᴷ': 'K', 'ᴸ': 'L', 'ᴹ': 'M', 'ᴺ': 'N', 'ᴼ': 'O', 'ᴾ': 'P', 'ᴿ': 'R', 'ᵀ': 'T', 'ᵁ': 'U', 'ⱽ': 'V', 'ᵂ': 'W',
    'ᵝ': 'β', 'ᵞ': 'γ', 'ᵟ': 'δ', 'ᵠ': 'φ', 'ᵡ': 'χ'
  };
  const SUB = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
    '₊': '+', '₋': '−', '₌': '=', '₍': '(', '₎': ')',
    'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₓ': 'x', 'ₔ': 'ə', 'ₕ': 'h', 'ᵢ': 'i', 'ⱼ': 'j', 'ₖ': 'k', 'ₗ': 'l', 'ₘ': 'm',
    'ₙ': 'n', 'ₚ': 'p', 'ᵣ': 'r', 'ₛ': 's', 'ₜ': 't', 'ᵤ': 'u', 'ᵥ': 'v',
    'ᵦ': 'β', 'ᵧ': 'γ', 'ᵨ': 'ρ', 'ᵩ': 'φ', 'ᵪ': 'χ'
  };
  const GREEK = {
    'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'ε': 'epsilon', 'ϵ': 'epsilon', 'ζ': 'zeta', 'η': 'eta',
    'θ': 'theta', 'ϑ': 'theta', 'ι': 'iota', 'κ': 'kappa', 'λ': 'lambda', 'μ': 'mu', 'µ': 'mu', 'ν': 'nu', 'ξ': 'xi',
    'ο': 'omicron', 'π': 'pi', 'ρ': 'rho', 'σ': 'sigma', 'ς': 'sigma', 'τ': 'tau', 'υ': 'upsilon', 'φ': 'phi',
    'ϕ': 'phi', 'χ': 'chi', 'ψ': 'psi', 'ω': 'omega',
    'Α': 'capital alpha', 'Β': 'capital beta', 'Γ': 'capital gamma', 'Δ': 'delta', 'Ε': 'capital epsilon',
    'Ζ': 'capital zeta', 'Η': 'capital eta', 'Θ': 'capital theta', 'Ι': 'capital iota', 'Κ': 'capital kappa',
    'Λ': 'capital lambda', 'Μ': 'capital mu', 'Ν': 'capital nu', 'Ξ': 'capital xi', 'Ο': 'capital omicron',
    'Π': 'capital pi', 'Ρ': 'capital rho', 'Σ': 'sigma', 'Τ': 'capital tau', 'Υ': 'capital upsilon',
    'Φ': 'capital phi', 'Χ': 'capital chi', 'Ψ': 'capital psi', 'Ω': 'omega'
  };
  /* Symbols drawn in the maths font, with the words a screen reader should say. '' = handled in context below. */
  const SYM = {
    '√': '', '∛': '', '∜': '', '∫': '', '∮': '', '∬': '', '∭': '', '∑': '', '∏': '', '∂': 'partial', '∇': '',
    '‖': '', '⟨': '', '⟩': '',
    '≤': 'is less than or equal to', '≥': 'is greater than or equal to', '≠': 'is not equal to', '≈': 'is about',
    '≡': '', '≅': 'is isomorphic to', '∼': 'is similar to', '∝': 'is proportional to', '≪': 'is much less than', '≫': 'is much greater than',
    '±': 'plus or minus', '∓': 'minus or plus', '∗': 'star', '∘': 'composed with', '⊗': 'tensor', '⊕': 'direct sum',
    '→': '', '←': 'becomes', '↔': 'if and only if', '↦': 'maps to', '⇒': 'implies', '⟹': 'implies', '⇔': 'if and only if', '⟺': 'if and only if',
    '∞': 'infinity', '∈': 'is in', '∉': 'is not in', '∋': 'contains', '⊆': 'is a subset of', '⊂': 'is a subset of',
    '⊇': 'contains', '⊃': 'contains', '∪': 'union', '∩': 'intersect', '∖': 'minus', '∅': 'the empty set',
    '∀': 'for all', '∃': 'there is', '¬': 'not', '∧': 'and', '∨': 'or', '⊥': 'is perpendicular to', '∥': 'is parallel to',
    '∠': 'angle', '∴': 'therefore', '∎': 'end of proof', 'ℒ': 'the Laplace transform of', 'ℓ': 'ell',
    'ℕ': 'the natural numbers', 'ℤ': 'the integers', 'ℚ': 'the rational numbers', 'ℝ': 'the real numbers',
    'ℂ': 'the complex numbers', '′': '', '″': '', '‴': '', 'ŷ': 'y hat', 'ĵ': 'j hat', 'î': 'i hat', 'k̂': 'k hat'
  };
  const PRIMES = { '′': 'prime', '″': 'double prime', '‴': 'triple prime' };
  /* Letters with a bar: drawn as the plain letter with an overline. */
  const BARRED = { 'ȳ': 'y', 'Ā': 'A', 'ā': 'a', 'x̄': 'x', 'ē': 'e', 'ō': 'o', 'ū': 'u', 'Ē': 'E', 'X̄': 'X', 'Ȳ': 'Y' };
  const HATTED = { 'ŷ': 'y', 'ĵ': 'j', 'î': 'i' };
  const OPS = { '+': 'plus', '−': 'minus', '-': 'minus', '×': 'times', '÷': 'divided by', '=': 'equals', '<': 'is less than', '>': 'is greater than', '/': 'over', '·': 'dot', '*': 'star' };
  /* Function names: upright, with their spoken names. */
  const FUNCS = {
    sin: 'sine', cos: 'cosine', tan: 'tangent', sec: 'secant', csc: 'cosecant', cot: 'cotangent',
    sinh: 'hyperbolic sine', cosh: 'hyperbolic cosine', tanh: 'hyperbolic tangent',
    arcsin: 'arc sine', arccos: 'arc cosine', arctan: 'arc tangent', ln: 'the natural log', log: 'log', exp: 'exp',
    lim: 'the limit', det: 'the determinant', tr: 'the trace', max: 'max', min: 'min', gcd: 'the g c d', lcm: 'the l c m',
    mod: 'mod', Re: 'the real part', Im: 'the imaginary part', arg: 'the argument', Var: 'the variance', Cov: 'the covariance',
    sup: 'sup', inf: 'inf', ker: 'the kernel', rank: 'the rank', dim: 'the dimension', proj: 'the projection', sgn: 'the sign',
    curl: 'the curl', div: 'the divergence', Arg: 'the argument', Log: 'log'
  };
  /* Function names after which a spoken "of" helps: "sine of theta". */
  const FUNC_OF = new Set(['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'sinh', 'cosh', 'tanh', 'arcsin', 'arccos', 'arctan', 'ln', 'log', 'exp', 'det', 'tr', 'Re', 'Im', 'arg', 'Var', 'Cov', 'ker', 'rank', 'dim', 'proj', 'sgn', 'Arg', 'Log', 'gcd', 'lcm']);
  /* Single letters read as "f of x" when a bracket follows straight away. */
  const FN_LETTERS = new Set('fghFGHPyuvwrNCVWLTQRSqpE'.split(''));
  /* Words after a number that are units or ordinals, not variables. */
  /* Units written with the micro sign after a number: 12 μF, 360 μC, 5 µs. */
  const MICRO = { F: 'microfarads', C: 'microcoulombs', m: 'micrometres', s: 'microseconds', g: 'micrograms', A: 'microamps', V: 'microvolts', W: 'microwatts', L: 'microlitres', J: 'microjoules', H: 'microhenries', T: 'microteslas' };
  const NOT_VAR_AFTER_NUM = new Set(['st', 'nd', 'rd', 'th', 'am', 'pm', 'D', 'K', 'km', 'cm', 'mm', 'kg', 'mg', 'ms', 'min', 'Hz', 'kHz', 'mL', 'ml', 'g', 'h', 's', 'm', 'kW', 'MW', 'GB', 'MB', 'kB', 'V', 'W', 'A', 'J', 'N', 'C', 'F', 'T', 'L', 'x']);
  /* Short English words that are never a product of variables. */
  const STOP = new Set('is of to in on at by or an as if it be no so up we us me my do go he and the for are but not you all any can has had its may now one our out see two was who why yes set per way sum use put get let new add old end top far few big own off ten six how say try ask lot via'.split(' '));
  const BIG = new Set(['∫', '∮', '∬', '∭', '∑', '∏']);
  const OPEN = { '(': ')', '[': ']', '{': '}', '⟨': '⟩' };
  const CLOSE = { ')': '(', ']': '[', '}': '{', '⟩': '⟨' };

  const isGreek = c => /[Α-Ωα-ωϑϕϵµ]/.test(c);
  const LETTER = 'A-Za-zÀ-ÖØ-öø-ÿĀ-ſ';
  const WORD_RE = new RegExp(`^[${LETTER}][${LETTER}\\u0300-\\u036f]*(?:\\d+)?(?:[-’'][${LETTER}][${LETTER}\\u0300-\\u036f]*)*`);

  /* Read a bracketed group starting at s[i] (an opening bracket). Returns the index after the matching close, or -1. */
  function matchGroup(s, i) {
    const open = s[i], close = OPEN[open];
    let depth = 0;
    for (let j = i; j < s.length; j++) {
      if (s[j] === open) depth++;
      else if (s[j] === close) { depth--; if (depth === 0) return j + 1; }
    }
    return -1;
  }
  /* The exponent or index after ^ or _ at s[i]. Returns { inner, end } or null when the mark is not maths. */
  function readScript(s, i, kind) {
    const c = s[i];
    if (c === undefined) return null;
    if (c === '(' || c === '{') {
      const end = matchGroup(s, i);
      if (end < 0 || end === i + 2) return null;
      return { inner: s.slice(i + 1, end - 1), end };
    }
    let m;
    const rest = s.slice(i, i + 40);
    if (kind === 'sup') {
      if ((m = rest.match(/^[-−+]?\d+(?:\.\d+)?/))) return { inner: m[0].replace('-', '−'), end: i + m[0].length };
      if ((m = rest.match(/^[-−]?[A-Za-zͰ-Ͽ]['′]?/))) return { inner: m[0].replace('-', '−'), end: i + m[0].length };
      if ((m = rest.match(/^[∞∗*†′″]/))) return { inner: m[0], end: i + 1 };
      return null;
    }
    if ((m = rest.match(/^[A-Za-z0-9]+/))) return { inner: m[0], end: i + m[0].length };
    if ((m = rest.match(/^[Ͱ-Ͽ]/))) return { inner: m[0], end: i + 1 };
    return null;
  }

  /* Split text into tokens. Each token: { t: type, v: source text, inner?: text of a script }. */
  function tokenize(s) {
    const out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i], rest = s.slice(i, i + 64);
      let m;
      if ((m = rest.match(/^\s+/))) { out.push({ t: 'space', v: m[0] }); i += m[0].length; continue; }
      if ((m = rest.match(/^\d+(?:\.\d+)?/))) { out.push({ t: 'num', v: m[0] }); i += m[0].length; continue; }
      if (c === '^' || c === '_') {
        const r = readScript(s, i + 1, c === '^' ? 'sup' : 'sub');
        if (r) { out.push({ t: c === '^' ? 'sup' : 'sub', v: s.slice(i, r.end), inner: r.inner }); i = r.end; continue; }
        out.push({ t: 'punct', v: c }); i++; continue;
      }
      if (SUP[c] !== undefined) {
        let j = i, inner = '';
        while (j < s.length && SUP[s[j]] !== undefined) inner += SUP[s[j++]];
        out.push({ t: 'sup', v: s.slice(i, j), inner, uni: true }); i = j; continue;
      }
      if (SUB[c] !== undefined) {
        let j = i, inner = '';
        while (j < s.length && SUB[s[j]] !== undefined) inner += SUB[s[j++]];
        out.push({ t: 'sub', v: s.slice(i, j), inner, uni: true }); i = j; continue;
      }
      if (isGreek(c)) { out.push({ t: 'greek', v: c }); i++; continue; }
      if (PRIMES[c]) { out.push({ t: 'prime', v: c }); i++; continue; }
      if (c === '‖') { out.push({ t: 'norm', v: c }); i++; continue; }
      if (c === '|') { out.push({ t: 'bar', v: c }); i++; continue; }
      if (OPEN[c]) { out.push({ t: 'open', v: c }); i++; continue; }
      if (CLOSE[c]) { out.push({ t: 'close', v: c }); i++; continue; }
      if (HATTED[c] || (BARRED[c] && c.length === 1)) { out.push({ t: 'word', v: c }); i++; continue; }
      if ((m = rest.match(WORD_RE))) {
        /* A marked letter followed by more letters (x̄d, the mean of the differences): the marked letter stands alone. */
        if (/^[A-Za-z][\u0302\u0304][A-Za-z]/.test(m[0])) { out.push({ t: 'word', v: m[0].slice(0, 2) }); i += 2; continue; }
        out.push({ t: 'word', v: m[0] }); i += m[0].length; continue;
      }
      if (OPS[c] !== undefined) { out.push({ t: 'op', v: c }); i++; continue; }
      if (SYM[c] !== undefined) { out.push({ t: 'sym', v: c }); i++; continue; }
      if (c === '½' || c === '¼' || c === '¾') { out.push({ t: 'num', v: c }); i++; continue; }
      const cp = s.codePointAt(i), ch = String.fromCodePoint(cp);
      out.push({ t: 'punct', v: ch }); i += ch.length;
    }
    return out;
  }

  const isLetterWord = v => /^[A-Za-z]$/.test(v);
  const barred = v => BARRED[v] || (v.length === 2 && v[1] === '̄' && /[A-Za-z]/.test(v[0]) ? v[0] : '');
  const hatted = v => HATTED[v] || (v.length === 2 && v[1] === '̂' && /[A-Za-z]/.test(v[0]) ? v[0] : '');
  const isDiff = v => /^d[a-zθ]$/.test(v) && !STOP.has(v);

  /* Decide, for each token of a whole text, whether it is maths and how its words read. */
  function classify(toks) {
    const next = i => { for (let j = i + 1; j < toks.length; j++) if (toks[j].t !== 'space') return toks[j]; return null; };
    const prev = i => { for (let j = i - 1; j >= 0; j--) if (toks[j].t !== 'space') return toks[j]; return null; };
    const MATHY = new Set(['num', 'greek', 'sup', 'sub', 'sym', 'norm', 'prime', 'op', 'bar', 'open', 'close']);
    let depth = 0;
    toks.forEach((k, i) => {
      if (k.t === 'open') depth++; else if (k.t === 'close' && depth > 0) depth--;
      const before = toks[i - 1], after = toks[i + 1];
      const glued = x => x && x.t !== 'space' && x.t !== 'punct';
      if (k.t === 'word') {
        const v = k.v;
        if (barred(v) || hatted(v)) { k.role = 'var'; return; }
        if (FUNCS[v] && v !== 'sup' && v !== 'inf' && v !== 'div' && v !== 'curl' && v !== 'rank' && v !== 'min' && v !== 'max' && v !== 'mod' && v !== 'arg') { k.role = 'func'; return; }
        if ((v === 'min' || v === 'max' || v === 'arg' || v === 'sup' || v === 'inf' || v === 'rank' || v === 'div' || v === 'curl') && after && (after.t === 'open' || after.t === 'sub')) { k.role = 'func'; return; }
        if (v === 'mod' && (before && before.t === 'open' || prev(i) && MATHY.has(prev(i).t))) { k.role = 'func'; return; }
        /* dx, dt, dθ after what they measure; dA, dV, dS only after an integral sign (60 dB is not a differential). */
        const area = /^d[ASVr]$/.test(v) && toks.slice(0, i).some(t => t.t === 'sym' && /[∫∬∭∮]/.test(t.v));
        if ((isDiff(v) || area) && ((before && before.t === 'op') || (after && after.t === 'op' && after.v === '/') || (prev(i) && (prev(i).t === 'sup' || prev(i).t === 'num' || prev(i).t === 'close' || prev(i).t === 'greek' || prev(i).t === 'op' && prev(i).v !== '/' || prev(i).t === 'word' && prev(i).role === 'var' || prev(i).t === 'sym')))) { k.role = 'diff'; return; }
        if (isLetterWord(v)) {
          const p = prev(i), n = next(i);
          /* A unit after a number, or after a power of ten: 9.8 m, 10⁻³ m. */
          const pi = p ? toks.lastIndexOf(p, i) : -1, numLike = p && (p.t === 'num' || p.t === 'sup' && toks[pi - 1] && toks[pi - 1].t === 'num');
          if (before && before.t === 'space' && numLike && NOT_VAR_AFTER_NUM.has(v) && !(n && n.t === 'op' && n.v !== '/')) { k.role = 'unit'; return; }
          if (before && before.t === 'op' && before.v === '/' && toks[i - 2] && toks[i - 2].role === 'unit') { k.role = 'unit'; return; }
          if (before && before.t === 'num' && (v === 'D' || v === 'K')) { k.role = 'prose'; return; }
          if (MICRO[v] && before && before.t === 'greek' && /[μµ]/.test(before.v) && toks[i - 2] && toks[i - 2].t === 'space' && toks[i - 3] && toks[i - 3].t === 'num') { k.role = 'unit'; before.micro = MICRO[v]; return; }
          /* "(a minus sign means ...)": an article just inside a bracket, followed by an ordinary word. */
          if (v === 'a' && before && before.t === 'open' && after && after.t === 'space' && n && n.t === 'word' && !isLetterWord(n.v) && !FUNCS[n.v]) {
            const link = /^(?:and|or|times|plus|minus|over|is|equals|divided|squared|cubed|to|by|then)$/.test(n.v);
            const ni = toks.indexOf(n), n2 = ni > -1 ? next(ni) : null;
            if (!link || !/^(?:is|equals)$/.test(n.v) && n2 && n2.t === 'word' && !isLetterWord(n2.v) && !FUNCS[n2.v]) { k.role = 'prose'; return; }
          }
          if ((v === 'a' || v === 'A' || v === 'I') && !glued(before) && !glued(after)) {
            const startOfSentence = !p || (p.t === 'punct' && /[.!?:]/.test(p.v));
            const proseNext = n && n.t === 'word' && !isLetterWord(n.v) && !FUNCS[n.v];
            const ni = toks.indexOf(n), n2 = ni > -1 ? next(ni) : null;
            const pair = n && n.t === 'word' && (n.v === 'and' || n.v === 'or') && n2 && n2.t === 'word' && isLetterWord(n2.v);
            const opNear = pair || (n && (n.t === 'op' || n.t === 'sym')) || (p && (p.t === 'op' || p.t === 'sym'));
            if (!opNear && (v === 'a' || startOfSentence || proseNext && v === 'I')) { k.role = 'prose'; return; }
            if (!opNear && v === 'A' && proseNext && startOfSentence) { k.role = 'prose'; return; }
          }
          k.role = 'var'; return;
        }
        if (before && before.t === 'num' && /^(?:st|nd|rd|th)$/.test(v)) { k.role = 'prose'; return; }
        if (before && before.t === 'num' && v.length <= 3 && /^[a-z]+$/.test(v) && !NOT_VAR_AFTER_NUM.has(v)) { k.role = 'vars'; return; }
        /* Short letter groups glued to maths without a space: Qx, Ax, xy in "∇f=Qx−b" or "(xy)²". */
        const gluedMath = x => x && (x.t === 'op' && x.v !== '-' || x.t === 'sym' || x.t === 'sup' || x.t === 'sub' || x.t === 'prime' || x.t === 'norm' || x.t === 'num' || x.t === 'greek');
        if (/^[A-Za-z]{2,3}$/.test(v)) {
          const p = prev(i), n = next(i), opish = x => x && (x.t === 'op' && x.v !== '-' || x.t === 'sym');
          const listish = x => x && (gluedMath(x) || x.t === 'open' || x.t === 'close' || x.v === ',');
          if (after && (after.t === 'sup' || after.t === 'sub' || after.t === 'prime')) { k.role = 'vars'; return; }
          if (opish(p) && opish(n)) { k.role = 'vars'; return; }
          if (!STOP.has(v.toLowerCase()) && (gluedMath(before) || gluedMath(after) || depth > 0 && listish(p) && listish(n) && (before.t !== 'space' || after.t !== 'space') || (before && before.t === 'open' && after && (after.t === 'close' || gluedMath(after))))) { k.role = 'vars'; return; }
        }
        k.role = 'prose'; return;
      }
      if (k.t === 'punct') {
        if (k.v === '!' && before && (before.t === 'num' || before.t === 'close' || (before.t === 'word' && before.role === 'var')) && (!after || after.t === 'space' || after.t === 'punct' || after.t === 'op' || after.t === 'close')) {
          const n = next(i);
          if (n && (n.t === 'op' || n.t === 'sym' || n.t === 'close' || n.t === 'num') || (prev(i) && prev(i).t === 'close')) { k.role = 'fact'; return; }
          if (before.t !== 'num' || (n && n.t !== 'word')) { k.role = 'fact'; return; }
        }
        if (k.v === ',' && after && (after.t === 'num' || (after.t === 'op' && after.v !== '=') || after.t === 'word' && after.role !== 'prose' && isLetterWord(after.v))) { k.role = 'join'; return; }
        if (k.v === '…' || k.v === '⋯' || k.v === '.' && false) { k.role = 'ellipsis'; return; }
        if (k.v === '^' || k.v === '_') { k.role = 'prose'; return; }
        k.role = 'prose'; return;
      }
      if (k.t === 'greek' && (k.v === 'Σ' || k.v === 'Π') && after && after.t !== 'space' && after.t !== 'op' && after.t !== 'punct' && after.t !== 'close') { k.t = 'sym'; k.big = k.v === 'Σ' ? '∑' : '∏'; }
      k.role = k.t;
    });
    /* Second pass: a letter-word stuck to a script or bracket is maths even if the first pass called it prose. */
    toks.forEach((k, i) => {
      if (k.t === 'word' && k.role === 'prose' && isLetterWord(k.v)) {
        const after = toks[i + 1];
        if (after && (after.t === 'sup' || after.t === 'sub' || after.t === 'prime' || after.t === 'open' && after.v === '(')) k.role = 'var';
      }
    });
    return toks;
  }

  /* Group tokens into maths runs and prose. Returns [{ prose: true, toks } | { math: true, toks }]. */
  function segment(toks) {
    const parts = [];
    let run = null, depth = 0;
    const flush = () => {
      if (!run) return;
      /* Trim: spaces, commas and unmatched brackets at the ends go back to prose. */
      let a = 0, b = run.length;
      const trimEnd = () => {
        let changed = true;
        while (changed && b > a) {
          changed = false;
          const k = run[b - 1];
          if (k.t === 'space' || k.role === 'join' || k.role === 'ellipsis' && b - a === 1) { b--; changed = true; continue; }
          if (k.t === 'open') { b--; changed = true; continue; }
          if (k.t === 'close') {
            let d = 0; for (let j = a; j < b; j++) { if (run[j].t === 'open') d++; else if (run[j].t === 'close') d--; }
            if (d < 0) { b--; changed = true; continue; }
          }
          if (k.t === 'bar') {
            let n = 0; for (let j = a; j < b; j++) if (run[j].t === 'bar') n++;
            if (n % 2 === 1) { b--; changed = true; continue; }
          }
        }
      };
      const trimStart = () => {
        let changed = true;
        while (changed && a < b) {
          changed = false;
          const k = run[a];
          if (k.t === 'space' || k.role === 'join' || k.t === 'close') { a++; changed = true; continue; }
          if (k.t === 'open') {
            let d = 0; for (let j = a; j < b; j++) { if (run[j].t === 'open') d++; else if (run[j].t === 'close') d--; }
            if (d > 0) { a++; changed = true; continue; }
          }
        }
      };
      for (let pass = 0; pass < 3; pass++) { trimEnd(); trimStart(); }
      if (a > 0) parts.push({ prose: true, toks: run.slice(0, a) });
      if (b > a) parts.push({ math: true, toks: run.slice(a, b) });
      if (b < run.length) parts.push({ prose: true, toks: run.slice(b) });
      run = null;
    };
    for (let i = 0; i < toks.length; i++) {
      const k = toks[i];
      const mathy = k.role !== 'prose' && k.t !== 'space';
      if (mathy) {
        (run = run || []).push(k);
        if (k.t === 'open') depth++; else if (k.t === 'close' && depth > 0) depth--;
        continue;
      }
      if (k.t === 'space' && run) { run.push(k); continue; }
      /* Inside a bracket opened in this run, list commas and an ellipsis stay maths: ⟨3, −1, 2⟩, {1, 2, …}. */
      if (run && depth > 0 && k.t === 'punct' && /^[,;…⋯]$/.test(k.v)) { run.push(k); continue; }
      flush(); depth = 0;
      const last = parts[parts.length - 1];
      if (last && last.prose) last.toks.push(k); else parts.push({ prose: true, toks: [k] });
    }
    flush();
    /* Merge neighbouring prose parts. */
    const merged = [];
    for (const p of parts) {
      const last = merged[merged.length - 1];
      if (p.prose && last && last.prose) last.toks = last.toks.concat(p.toks); else merged.push(p);
    }
    return merged;
  }

  /* Does a maths run need a spoken form, and is it worth typesetting at all? */
  function needs(toks) {
    let speak = false, set = false;
    const core = toks.some(k => k.t === 'num' || k.t === 'greek' || k.t === 'sup' || k.t === 'sub' || k.t === 'sym' || k.t === 'norm' || k.t === 'word' && k.role !== 'prose' && k.role !== 'unit');
    if (!core) return { speak: false, set: false };
    for (let i = 0; i < toks.length; i++) {
      const k = toks[i];
      if (k.t === 'sup' || k.t === 'sub' || k.t === 'sym' || k.t === 'greek' || k.t === 'norm' || k.t === 'prime') speak = set = true;
      else if (k.role === 'func' || k.role === 'diff' || k.role === 'fact' || k.role === 'vars') speak = set = true;
      else if (k.t === 'word' && k.role === 'var') { set = true; if (barred(k.v) || hatted(k.v)) speak = true; }
      else if (k.t === 'op' && (k.v === '/' || k.v === '·' || k.v === '*')) speak = true;
      else if (k.t === 'close' && k.v === ')' && toks[i + 1]?.v === '(') speak = true;
      else if (k.t === 'bar') speak = true;
      else if (k.t === 'open' && k.v === '⟨') speak = set = true;
    }
    return { speak, set: set || speak };
  }

  /* A built-up fraction "(top)/(bottom)": both sides bracketed, nothing glued on either side that would change what the
     slash divides (f(x)/(x+1), (a)/(b)², 1/(a)/(b) stay as written), and no list comma in either side. Returns
     { num, den, end } (end = index of the bottom's closing bracket) or null. */
  function fracAt(toks, i) {
    const k = toks[i];
    if (!k || k.t !== 'open' || k.v !== '(') return null;
    const p = toks[i - 1];
    if (p && !(p.t === 'space' || p.t === 'open' || p.t === 'op' && p.v !== '/' || p.t === 'sym' && !/[√∛∜]/.test(p.v) || p.t === 'punct' && p.role !== 'fact')) return null;
    const e1 = closeIndex(toks, i);
    if (e1 < 0 || !toks[e1 + 1] || toks[e1 + 1].t !== 'op' || toks[e1 + 1].v !== '/') return null;
    if (!toks[e1 + 2] || toks[e1 + 2].t !== 'open' || toks[e1 + 2].v !== '(') return null;
    const e2 = closeIndex(toks, e1 + 2);
    if (e2 < 0) return null;
    const n = toks[e2 + 1];
    if (n && !(n.t === 'space' || n.t === 'close' || n.t === 'op' && n.v !== '/' || n.t === 'sym' || n.t === 'punct' && n.v !== '!')) return null;
    const num = toks.slice(i + 1, e1), den = toks.slice(e1 + 3, e2);
    const flat = part => { let d = 0; for (const t of part) { if (t.t === 'open') d++; else if (t.t === 'close') d--; else if (d === 0 && t.t === 'punct' && /[,;]/.test(t.v)) return false; } return true; };
    if (!num.some(t => t.t !== 'space') || !den.some(t => t.t !== 'space') || !flat(num) || !flat(den)) return null;
    return { num, den, end: e2 };
  }

  /* ---------- Visual HTML of a maths run ---------- */
  function visual(toks, inScript) {
    let h = '';
    for (let i = 0; i < toks.length; i++) {
      const k = toks[i];
      switch (k.t) {
        case 'space': h += ' '; break;
        case 'num': h += esc(k.v); break;
        case 'greek': h += /[α-ωϑϕϵµ]/.test(k.v) && k.v !== 'π' && !k.micro ? `<var class="vgm-g">${esc(k.v)}</var>` : `<span class="vgm-g">${esc(k.v)}</span>`; break;
        case 'sup': case 'sub': {
          /* An index and a power on the same base (x₁², ∫₀¹) stack, the power above the index, as in print. */
          const n = toks[i + 1];
          if (n && (n.t === 'sup' || n.t === 'sub') && n.t !== k.t) {
            const sup = k.t === 'sup' ? k : n, sub = k.t === 'sub' ? k : n, b = toks[i - 1];
            const lim = b && b.t === 'sym' && BIG.has(b.big || b.v);
            h += `<span class="vgm-ss${lim ? ' vgm-lim' : ''}"><sup>${scriptHTML(sup.inner)}</sup><sub>${scriptHTML(sub.inner)}</sub></span>`;
            i++; break;
          }
          h += k.t === 'sup' ? `<sup>${scriptHTML(k.inner)}</sup>` : `<sub>${scriptHTML(k.inner)}</sub>`; break;
        }
        case 'prime': h += `<span class="vgm-s vgm-p">${esc(k.v)}</span>`; break;
        case 'norm': h += `<span class="vgm-s vgm-n">‖</span>`; break;
        case 'bar': h += `<span class="vgm-b">|</span>`; break;
        case 'open': {
          const f = inScript ? null : fracAt(toks, i);
          if (f) { h += `<span class="vgm-frac"><span class="vgm-num">${visual(f.num)}</span><span class="vgm-den">${visual(f.den)}</span></span>`; i = f.end; break; }
          h += k.v === '⟨' ? `<span class="vgm-s">${k.v}</span>` : esc(k.v); break;
        }
        case 'close': h += k.v === '⟩' ? `<span class="vgm-s">${k.v}</span>` : esc(k.v); break;
        case 'op': h += k.v === '-' && k.role !== 'prose' ? '−' : k.v === '·' ? '<span class="vgm-s vgm-dot">·</span>' : esc(k.v); break;
        case 'sym': {
          if (k.v === '√' || k.v === '∛' || k.v === '∜') {
            const n = toks[i + 1];
            if (n && n.t === 'open' && n.v === '(') {
              const end = closeIndex(toks, i + 1);
              if (end > 0) { h += `<span class="vgm-s vgm-rt">${k.v}</span><span class="vgm-r">${visual(toks.slice(i + 2, end))}</span>`; i = end; break; }
            }
            if (n && (n.t === 'num' || n.t === 'word' || n.t === 'greek')) {
              let j = i + 1, inner = [n];
              while (toks[j + 1] && (toks[j + 1].t === 'sub' || toks[j + 1].t === 'word' && n.t === 'num' && toks[j + 1].role !== 'prose' && toks[j + 1].role !== 'unit')) { inner.push(toks[++j]); }
              h += `<span class="vgm-s vgm-rt">${k.v}</span><span class="vgm-r">${visual(inner)}</span>`; i = j; break;
            }
          }
          h += `<span class="vgm-s${BIG.has(k.big || k.v) && !k.big ? ' vgm-big' : ''}">${esc(k.v)}</span>`; break;
        }
        case 'word': {
          const b = barred(k.v), ht = hatted(k.v);
          if (b) h += `<var class="vgm-bar">${esc(b)}</var>`;
          else if (ht) h += `<var class="vgm-hat">${esc(ht)}</var>`;
          else if (k.role === 'var' || k.role === 'vars') h += `<var>${esc(k.v)}</var>`;
          else if (k.role === 'diff') h += `<span class="vgm-f">d</span><var>${esc(k.v.slice(1))}</var>`;
          else if (k.role === 'func') h += `<span class="vgm-f">${esc(k.v)}</span>`;
          else h += esc(k.v);
          break;
        }
        default: h += esc(k.v);
      }
    }
    return h;
  }
  function closeIndex(toks, i) {
    let d = 0;
    for (let j = i; j < toks.length; j++) {
      if (toks[j].t === 'open') d++;
      else if (toks[j].t === 'close') { d--; if (d === 0) return j; }
    }
    return -1;
  }
  /* Exponents and indices: everything in them is maths. Short letter groups are variables; words are labels. */
  function scriptToks(inner) {
    const toks = tokenize(inner);
    toks.forEach(k => {
      if (k.t === 'word') k.role = FUNCS[k.v] && k.v.length > 1 && !/^(?:sup|inf|min|max|mod|div|arg|rank|curl)$/.test(k.v) ? 'func' : (barred(k.v) || hatted(k.v) || k.v.length <= 2 ? 'vars' : 'label');
      else if (k.t === 'punct') k.role = k.v === '!' ? 'fact' : 'join';
      else k.role = k.t;
    });
    return toks;
  }
  function scriptHTML(inner) { return visual(scriptToks(inner), true); }

  /* ---------- Spoken form ---------- */
  const lettersApart = v => v.split('').join(' ');
  function sayScript(inner) { return speakToks(scriptToks(inner), true); }
  const simple = inner => /^[-−]?(?:\d+(?:\.\d+)?|[A-Za-zͰ-Ͽ])$/.test(inner);
  function powerWords(inner, base) {
    const x = inner.trim();
    if (x === '2') return 'squared';
    if (x === '3') return 'cubed';
    if (x === 'T' && base && base.t !== 'num') return 'transpose';
    if ((x === '−1' || x === '-1') && base && (base.t === 'close' || base.t === 'word' && /^[A-Zfgh]$/.test(base.v) || base.role === 'func')) return 'inverse';
    if (x === '∗' || x === '*') return 'star';
    if (x === '†') return 'dagger';
    if (x === '+' || x === '−') return x === '+' ? 'plus' : 'minus';
    if (x === '′' || x === '″') return PRIMES[x];
    return 'to the power ' + sayScript(x);
  }
  /* Bars round one capital letter mean different things by realm (4.4.1): the size of a set or a group, the magnitude of
     a vector. Everywhere else, and round anything longer, they are an absolute value. VGMath.realm(id) names the realm for
     text from another one (the home page's daily review); without it the page's own realm is used. */
  const BAR_WORDS = { disc: 'the size of', topo: 'the size of', prob: 'the size of', stats: 'the size of', abstract: 'the size of', mech: 'the magnitude of', em: 'the magnitude of' };
  let barRealm = null;
  function barWords(inner) {
    const solid = inner.filter(t => t.t !== 'space');
    const id = barRealm || (root && (root.REALM && root.REALM.id || root.VG_PACK_ID)) || '';
    if (solid.length === 1 && solid[0].t === 'word' && /^[A-Z]$/.test(String(solid[0].v)) && Object.prototype.hasOwnProperty.call(BAR_WORDS, id)) return BAR_WORDS[id];
    return 'the absolute value of';
  }
  function speakToks(toks, inScript) {
    const out = [];
    const say = w => { if (w) out.push(w); };
    const nextSolid = i => { for (let j = i + 1; j < toks.length; j++) if (toks[j].t !== 'space') return j; return -1; };
    const hasMod = toks.some(k => k.t === 'word' && k.v === 'mod');
    const logic = toks.some(k => k.t === 'sym' && /[¬∧∨↔]/.test(k.v));
    let limit = false;
    /* "f(x)" reads "f of x": a short argument is said without its brackets. Returns the index of the close, or -1. */
    const arg = j => {
      if (!toks[j] || toks[j].t !== 'open' || toks[j].v !== '(') return -1;
      const end = closeIndex(toks, j);
      if (end < 0) return -1;
      const inner = toks.slice(j + 1, end);
      if (!inner.every(t => t.t === 'space' || t.v === ',' || t.t === 'num' || t.t === 'greek' || t.t === 'word' && t.role !== 'prose' || t.t === 'sub')) return -1;
      say(speakToks(inner, inScript));
      return end;
    };
    for (let i = 0; i < toks.length; i++) {
      const k = toks[i], before = toks[i - 1], after = toks[i + 1];
      switch (k.t) {
        case 'space': break;
        case 'num': say(k.v === '½' ? 'one half' : k.v === '¼' ? 'one quarter' : k.v === '¾' ? 'three quarters' : k.v); break;
        case 'greek': if (k.micro) { say(k.micro); i++; break; } say(GREEK[k.v] || k.v); break;
        case 'sup': {
          const x = k.inner.trim();
          if (limit && before && (before.t === 'num' || before.t === 'word') && (x === '+' || x === '−')) { say(x === '+' ? 'from the right' : 'from the left'); break; }
          const words = powerWords(k.inner, before);
          say(words);
          const n = nextSolid(i);
          if (!simple(x) && words.indexOf('to the power') === 0 && n > -1 && toks[n].t !== 'punct' && toks[n].t !== 'close') say(',');
          break;
        }
        case 'sub': say('sub ' + sayScript(k.inner));
          /* fₙ(x) reads "f sub n of x". */
          if (before && before.t === 'word' && before.role === 'var' && /^[fghFGHPpqyuvx]$/.test(before.v) && after && after.t === 'open' && after.v === '(') {
            const end = closeIndex(toks, i + 1);
            if (end > 0 && toks.slice(i + 2, end).every(t => t.t === 'space' || t.v === ',' || t.t === 'num' || t.t === 'greek' || t.t === 'word' && t.role !== 'prose')) { say('of'); i = arg(i + 1); break; }
          } {
          const n = nextSolid(i);
          if (!simple(k.inner) && n > -1 && toks[n].t !== 'punct' && toks[n].t !== 'close') say(',');
        } break;
        case 'prime': say(PRIMES[k.v]); if (after && after.t === 'open' && after.v === '(') { say('of'); const e = arg(i + 1); if (e > 0) i = e; } break;
        case 'norm': {
          let j = i + 1, d = 0;
          for (; j < toks.length; j++) { const t = toks[j]; if (t.t === 'open') d++; else if (t.t === 'close') d--; if (d < 0) { j = toks.length; break; } if (t.t === 'norm' && d === 0) break; }
          if (j < toks.length) {
            say('the length of ' + speakToks(toks.slice(i + 1, j), inScript));
            i = j;
            const n = toks[i + 1];
            if (n && (n.t === 'norm' || n.t === 'open' || n.t === 'word' || n.t === 'greek' || n.t === 'num')) say('times');
            else if (n && n.t === 'sub') { say('sub ' + sayScript(n.inner)); i++; }
          } else say('double bar');
          break;
        }
        case 'bar': {
          let j = i + 1, d = 0;
          for (; j < toks.length; j++) { const t = toks[j]; if (t.t === 'open') d++; else if (t.t === 'close') d--; if (d < 0) { j = toks.length; break; } if (t.t === 'bar' && d === 0) break; }
          if (j < toks.length && j > i + 1) { say(barWords(toks.slice(i + 1, j)) + ' ' + speakToks(toks.slice(i + 1, j), inScript) + (toks[j + 1] && toks[j + 1].t !== 'space' && toks[j + 1].t !== 'punct' ? ',' : '')); i = j; }
          else say('bar');
          break;
        }
        case 'open': {
          const f = inScript ? null : fracAt(toks, i);
          if (f) { say(`the fraction ${speakToks(f.num, inScript)} over ${speakToks(f.den, inScript)}, end fraction,`); i = f.end; break; }
          if (k.v === '⟨') {
            const end = closeIndex(toks, i);
            if (end > 0) {
              const inner = toks.slice(i + 1, end);
              const list = inner.some(t => t.v === ',');
              say((list ? 'the vector ' : 'the subgroup generated by ') + speakToks(inner, inScript) + ',');
              i = end; break;
            }
            say('angle bracket'); break;
          }
          say(k.v); break;
        }
        case 'close':
          say(k.v === '⟩' ? 'close angle bracket' : k.v);
          if (k.v === ')' && toks[nextSolid(i)]?.v === '(') say('times');
          break;
        case 'op': {
          if (k.v === '·') {
            /* Between numbers it is a product: 3·5, 2·(−2). Between vectors or letters it is the dot product. */
            const ni = nextSolid(i), nt = toks[ni], pt = toks[i - 1];
            const plain = (a, b) => a >= 0 && b > a && !toks.slice(a + 1, b).some(t => t.v === ',' || t.t === 'word');
            let open = -1;
            if (pt && pt.t === 'close') for (let j = i - 2, d = 1; j >= 0; j--) { if (toks[j].t === 'close') d++; else if (toks[j].t === 'open' && --d === 0) { open = j; break; } }
            const numBefore = pt && (pt.t === 'num' || pt.t === 'close' && plain(open, i - 1));
            const numAfter = nt && (nt.t === 'num' || nt.t === 'open' && nt.v === '(' && plain(ni, closeIndex(toks, ni)));
            say(numBefore && numAfter ? 'times' : 'dot'); break;
          }
          if (k.v === '/') {
            const p = toks[i - 1];
            say(p && p.role === 'unit' ? 'per' : 'over'); break;
          }
          if (k.v === '-' && (!before || before.t === 'word' && !after)) { say('dash'); break; }
          if (k.v === '×' && i === 0 && !before) { say('times'); break; }
          say(OPS[k.v]); break;
        }
        case 'sym': {
          const v = k.v;
          if (v === '√' || v === '∛' || v === '∜') {
            const name = v === '√' ? 'the square root of' : v === '∛' ? 'the cube root of' : 'the fourth root of';
            const n = toks[i + 1];
            if (n && n.t === 'open' && n.v === '(') {
              const end = closeIndex(toks, i + 1);
              if (end > 0) {
                const inner = toks.slice(i + 2, end);
                say(name + ' ' + speakToks(inner, inScript));
                const more = nextSolid(end);
                if (inner.length > 1 && more > -1 && toks[more].t !== 'punct') say(', end root,');
                i = end; break;
              }
            }
            say(name); break;
          }
          if (BIG.has(k.big || v)) {
            const name = { '∫': 'the integral', '∮': 'the closed integral', '∬': 'the double integral', '∭': 'the triple integral', '∑': 'the sum', '∏': 'the product' }[k.big || v];
            let lo = null, hi = null, j = i + 1;
            if (toks[j] && toks[j].t === 'sub') { lo = toks[j].inner; j++; }
            if (toks[j] && toks[j].t === 'sup') { hi = toks[j].inner; j++; }
            if (lo === null && toks[j] && toks[j].t === 'sub') { lo = toks[j].inner; j++; }
            if (lo !== null && hi !== null) say(`${name} from ${sayScript(lo)} to ${sayScript(hi)} of`);
            else if (lo !== null) say(`${name} over ${sayScript(lo)} of`);
            else say(name + ' of');
            i = j - 1; break;
          }
          if (v === '∇') {
            const n = toks[nextSolid(i)];
            if (n && n.t === 'op' && n.v === '·') { say('the divergence of'); i = nextSolid(i); break; }
            if (n && n.t === 'op' && n.v === '×') { say('the curl of'); i = nextSolid(i); break; }
            if (after && after.t === 'sup' && after.inner === '2') { say('the Laplacian of'); i++; break; }
            say('the gradient of'); break;
          }
          if (v === '→') {
            if (limit) { say('approaches'); break; }
            const p = toks[i - 1] && toks[i - 1].t === 'space' ? toks[i - 2] : toks[i - 1];
            const n = toks[nextSolid(i)];
            const prop = t => t && (t.t === 'word' && /^[pqrsPQRS]$/.test(t.v) || t.t === 'close' || t.t === 'open');
            say(logic || (prop(p) && prop(n) && !toks.some(t => t.t === 'num')) ? 'implies' : 'goes to'); break;
          }
          if (v === '≡') { say(hasMod ? 'is congruent to' : 'is equivalent to'); break; }
          if (v === '∗') { say('star'); break; }
          say(SYM[v] || v); break;
        }
        case 'word': {
          const b = barred(k.v), ht = hatted(k.v);
          if (b) { say(b + ' bar'); break; }
          if (ht) { say(ht + ' hat'); break; }
          if (k.role === 'func') {
            if (k.v === 'lim') {
              limit = true;
              if (after && after.t === 'sub') { say('the limit as ' + sayScript(after.inner).replace(/ goes to /, ' approaches ') + ' of'); i++; limit = false; break; }
              /* "lim |aₙ₊₁ ÷ aₙ|" has no "x → a" to place: it is "the limit of" what follows. */
              const n = toks[nextSolid(i)];
              say(n && (n.t === 'bar' || n.t === 'norm' || n.t === 'open' || n.t === 'sym' || n.role === 'func') ? 'the limit of' : 'the limit'); break;
            }
            say(FUNCS[k.v] || k.v);
            if (FUNC_OF.has(k.v)) {
              let j = i + 1;
              if (toks[j] && toks[j].t === 'sup') { say(powerWords(toks[j].inner, k)); i = j; j++; }
              const n = toks[nextSolid(i)];
              if (n && (n.t === 'open' || n.t === 'word' || n.t === 'greek' || n.t === 'num' || n.t === 'sym' && n.v === '√')) { say('of'); const e = arg(nextSolid(i)); if (e > 0) i = e; }
            }
            break;
          }
          if (k.role === 'diff') { say('d ' + k.v.slice(1)); break; }
          if (k.role === 'vars') { say(k.v.length <= 3 && !inScript || k.v.length <= 2 ? lettersApart(k.v) : k.v); break; }
          if (k.role === 'label') { say(k.v); break; }
          say(k.v);
          if (k.role === 'var' && FN_LETTERS.has(k.v) && after && after.t === 'open' && after.v === '(') { say('of'); const e = arg(i + 1); if (e > 0) i = e; }
          break;
        }
        case 'punct': {
          if (k.role === 'fact') { say('factorial'); break; }
          if (k.v === '…' || k.v === '⋯') { say('and so on'); break; }
          say(k.v); break;
        }
        default: say(k.v);
      }
    }
    let s = out.join(' ');
    /* "the limit x approaches 2 of": put the "as" and the "of" where they belong (speak.py does the same). */
    s = s.replace(/the limit ((?:[A-Za-z]|[a-z]+)(?: sub \S+)?) approaches ((?:minus )?\S+(?: from the (?:left|right))?)(?! of)/g, 'the limit as $1 approaches $2 of');
    return tidy(s);
  }
  const tidy = s => s.replace(/\s+/g, ' ').replace(/ ([,.;:!?)\]}])/g, '$1').replace(/([(\[{]) /g, '$1').replace(/,(\s*,)+/g, ',').replace(/,\s*$/, '').replace(/^\s*,\s*/, '').trim();

  /* ---------- Public API ---------- */
  const cache = new Map();
  function parts(text) {
    const s = String(text == null ? '' : text);
    return { s, segs: segment(classify(tokenize(s))) };
  }
  const proseText = toks => toks.map(k => k.v).join('');
  /* The spoken form of maths run segs[i]. Text that writes "∫ of …" or "√ of …" already has its "of" in the prose that
     follows, so the run's own trailing "of" is dropped (never "the integral of of"). */
  function spoken(segs, i) {
    const words = speakToks(segs[i].toks, false), nx = segs[i + 1];
    return nx && nx.prose && /^\s*of\b/.test(proseText(nx.toks)) ? words.replace(/ of$/, '') : words;
  }
  function html(text) {
    const s = String(text == null ? '' : text);
    if (cache.has(s)) return cache.get(s);
    let h = '';
    const segs = parts(s).segs;
    segs.forEach((seg, i) => {
      const src = proseText(seg.toks);
      if (seg.prose) { h += esc(src); return; }
      const n = needs(seg.toks);
      /* Short runs never break across lines ("(6 −" / "x₁)²"); long ones may, after an operator as in print. */
      const cls = src.length > 18 ? 'vgm vgm-wrap' : 'vgm';
      if (n.speak) h += `<span class="${cls}"><span class="vgm-say">${esc(spoken(segs, i))}</span><span class="vgm-see" aria-hidden="true">${visual(seg.toks)}</span></span>`;
      else if (n.set) h += `<span class="${cls}">${visual(seg.toks)}</span>`;
      else h += esc(src);
    });
    if (cache.size > 4000) cache.clear();
    cache.set(s, h);
    return h;
  }
  function speak(text) {
    let out = '';
    const segs = parts(text).segs;
    segs.forEach((seg, i) => {
      if (seg.prose) { out += proseText(seg.toks); return; }
      out += needs(seg.toks).speak ? spoken(segs, i) : proseText(seg.toks);
    });
    return out.replace(/[ \t]+/g, ' ').trim();
  }
  function has(text) { return parts(text).segs.some(seg => seg.math && needs(seg.toks).set); }
  function fill(el, text) { if (el) el.innerHTML = html(text); return el; }
  /* A page that forgot mathtext.css must still keep the spoken form out of sight (never show the maths twice). */
  try {
    if (typeof document !== 'undefined' && document.head && !document.getElementById('vgm-core')) {
      const st = document.createElement('style');
      st.id = 'vgm-core';
      st.textContent = '.vgm-say{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}';
      document.head.appendChild(st);
    }
  } catch (e) { /* no DOM: Node tests */ }
  const api = { html, speak, has, fill, esc, realm(id) { const next = typeof id === "string" && id ? id : null; if (next !== barRealm) { barRealm = next; cache.clear(); } } };
  if (root) root.VGMath = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
