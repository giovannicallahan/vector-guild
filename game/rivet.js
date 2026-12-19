/* Supply Depot, Foundations Q01. The mission uses the generated shipment and the normal
   answer fields. Only app.js checks a submission and awards progress. The Visual Lab
   uses the same scene with a separate, fixed example. Home can use the artwork alone.
   In the mission the crane is playable at once: a warm-up box of 100 to fill before any total is typed. Once a
   four-digit total is in the box the real shipment appears; sending rivets checks both answers. Nothing on the
   panel says whether the typed total is right until the player checks (a send is a check). The three send buttons
   come in an order fixed by the shipment, so the right one is not always in the same place. */
(function (root) {
  'use strict';

  const scene = `<svg class="mc-land" aria-hidden="true" focusable="false" viewBox="0 0 440 224" preserveAspectRatio="xMaxYMax meet">
    <defs>
      <linearGradient id="mcp-orb" x2=".7" y2="1"><stop stop-color="#ffdda8"/><stop offset=".33" stop-color="#e29e85"/><stop offset=".6" stop-color="#735f86"/><stop offset=".98" stop-color="#254659"/></linearGradient>
      <linearGradient id="mcp-roof" x2="0" y2="1"><stop stop-color="#d9e7da"/><stop offset="1" stop-color="#829ba0"/></linearGradient>
      <linearGradient id="mcp-moon" x2=".6" y2=".7"><stop stop-color="#162838" stop-opacity=".95"/><stop offset="1" stop-color="#162838" stop-opacity=".1"/></linearGradient>
      <radialGradient id="mcp-light"><stop stop-color="#d9ff7f" stop-opacity=".6"/><stop offset="1" stop-color="#d9ff7f" stop-opacity="0"/></radialGradient>
      <clipPath id="mcp-limb"><circle cx="301" cy="66" r="47"/></clipPath>
      <pattern id="mcp-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><rect width="3" height="6" fill="#12222b"/></pattern>
      <pattern id="mcp-pv" width="9" height="8" patternUnits="userSpaceOnUse"><rect width="9" height="8" fill="#224d66" stroke="#80b9c6" stroke-width=".8"/></pattern>
    </defs>
    <g transform="rotate(-18 301 66)">
      <ellipse cx="301" cy="66" rx="82" ry="10" stroke="#d39989" stroke-width="4" fill="none"/>
      <circle cx="301" cy="66" r="47" fill="url(#mcp-orb)"/>
      <g clip-path="url(#mcp-limb)">
        <path d="M240 37q55 8 120-4M240 43q55 8 120-4M240 47q55 8 120-4M240 87q55 8 120-4" fill="none" stroke="#f5c7aa" opacity=".45" stroke-width="2"/>
        <path d="M240 54q55 8 120-4M240 78q55 8 120-4" fill="none" stroke="#986b76" opacity=".46" stroke-width="7"/>
        <circle cx="321" cy="85" r="59" fill="url(#mcp-moon)"/>
      </g>
      <path d="M219 66a82 10 0 0 0 164 0" fill="none" stroke="#ffd5a5" stroke-width="4"/>
      <path d="M212 66a89 14 0 0 0 178 0" fill="none" stroke="#f5e1bd" stroke-width="1.1" opacity=".72"/>
    </g>
    <path fill="#497382" d="M0 143 43 118 88 130 149 102 177 110 229 90 258 99 300 80 314 88 330 84 348 95 393 66 421 82 440 78V180H0Z"/>
    <path fill="#365a6d" d="M0 162 68 127 88 142 149 102 126 125 172 119 229 90 206 120 238 113 300 80 286 105 318 98 347 101 393 66 378 94 421 82 440 78V180H0Z"/>
    <path fill="#213d4b" d="M0 144 63 158 116 127 149 139 190 125 239 136 285 112 316 120 386 92 401 97 440 80V189H0Z"/>
    <path d="M0 163 60 153 120 166 172 157 296 158 440 128V224H0Z" fill="#162b36"/>
    <path fill="#2c424e" d="m61 179 155-44 198 32-141 53z"/>
    <path fill="none" stroke="#517381" opacity=".6" d="m92 170 211 38m-169-50 198 39m-148-51 186 36m-198 16 160-45m-117 55 163-48"/>
    <path d="m244 198 29 23 12-6-33-20M319 182l86 16 35-14" fill="none" stroke="#8fa5a4" stroke-width="3" opacity=".45"/>
    <g stroke="#90a7a7" stroke-width="2.5">
      <path d="M375 120v42m29-46v41m-43 5 58-12" fill="none"/>
      <path transform="matrix(1 -.23 .4 .83 353 115)" fill="url(#mcp-pv)" d="M0 0h63v41H0Z"/>
    </g>
    <path d="M207 97v-41m-7 11h14m-14 4h9" stroke="#d3e0d4" stroke-width="2"/>
    <circle cx="207" cy="55" r="2.5" class="mc-lamp"/>
    <path d="m144 140 79-25 130 22v29l-83 28-126-24Z" fill="#0d202a"/>
    <path d="m152 129 69-21 127 23v30l-76 27-120-23Z" fill="#93a7a8"/>
    <path d="m272 151 76-24v34l-76 27Z" fill="#435d69"/>
    <path d="m145 130 73-25 137 22-83 28Z" fill="url(#mcp-roof)"/>
    <path d="m145 130 127 25 83-28v6l-83 28-127-25Z" fill="#253d4a"/>
    <path d="m168 130 38-14 73 13v16l-35 11-76-15Z" fill="#a7bfbf"/>
    <path d="m168 99 41-13 74 13v30l-39 13-76-13Z" fill="#93a7a8"/>
    <path d="m244 111 39-12v30l-39 13Z" fill="#3f5a68"/>
    <path d="m163 98 46-15 80 15-45 15Z" fill="url(#mcp-roof)"/>
    <path d="m163 98 81 15 45-15v5l-45 15-81-15Z" fill="#294552"/>
    <path fill="#425c64" d="m187 96 20-7 40 7-20 7Z"/>
    <path d="m194 96 30 5m-24-7 30 5m-24-7 30 5" stroke="#94abba" stroke-width="1.5"/>
    <path d="m174 109 65 12v11l-65-12zm76 12 28-10v10l-28 10Z" class="mc-window"/>
    <path d="m184 108v16m15-13v16m15-13v16m15-14v16m32-17v15m9-18v13" stroke="#475d68" stroke-width="3"/>
    <path d="m161 142 33 6v16l-33-6Zm44 8 49 9v15l-49-9Z" fill="#263e48"/>
    <path class="mc-window" d="m164 145 27 5v5l-27-5zm44 8 43 8v5l-43-8Z"/>
    <path fill="#0e252d" d="m283 161 46-16v23l-46 16Z"/>
    <path class="mc-window" d="m287 162 38-13v17l-38 13Z"/>
    <path d="m281 182 49-16 18 5-50 17Z" fill="#cea567"/>
    <path d="m281 182 49-16 18 5-50 17Z" fill="url(#mcp-hatch)"/>
    <g class="mc-load">
      <path class="mc-rope" d="M106 79v72m18-74v74" stroke="#bdd0c9" stroke-width="1.5"/>
      <path fill="#ffbc65" d="m91 153 22-8 26 5v23l-22 8-26-6Z"/>
      <path fill="#a7683d" d="m117 158 22-8v23l-22 8Z"/>
      <path d="m91 153 26 5v23m-21-26v20m15-18v22m12-23v23m10-26v22" fill="none" stroke="#674840" stroke-width="2"/>
      <path d="m96 164 14 3" stroke="#fcdf96" stroke-width="4"/>
    </g>
    <path d="m64 166 15-9 19 2v13l-15 7-19-4z" fill="#687e89"/>
    <path d="M74 166V63h11v103M74 158l11-13-11-13 11-13-11-13 11-13-11-13" fill="none" stroke="#f0af62" stroke-width="4"/>
    <path d="m43 72 36-27 58 27M80 45v24" fill="none" stroke="#cddece" stroke-width="1.6"/>
    <path d="M40 72h101v9H40Z" fill="#e2a35b"/>
    <path d="M40 76h101" stroke="#574639" stroke-width="4" stroke-dasharray="4 8"/>
    <path d="M41 79h20v17H41Z" fill="#859ca4"/>
    <circle cx="79" cy="45" r="2.5" class="mc-lamp"/>
    <ellipse class="mc-glow" cx="306" cy="169" rx="64" ry="31" fill="url(#mcp-light)"/>
    <ellipse class="mc-glow" cx="202" cy="119" rx="63" ry="29" fill="url(#mcp-light)"/>
  </svg>`;

  const example = { id: 'q01', answer: [2266, 200] };

  function manifest(q) {
    if (q?.id !== 'q01' || q.parent || !Array.isArray(q.answer) || q.answer.length !== 2) return null;
    const [total, hundreds] = q.answer;
    if (!Number.isInteger(total) || total < 1000 || total > 9999) return null;
    const digits = Array.from(String(total), Number);
    if (digits[1] * 100 !== hundreds) return null;
    return { total, digits, hundreds, boxes: digits[1], tolerance: q.tolerance ?? 0.01 };
  }

  function shipment(q) {
    const m = manifest(q);
    if (!m) return '';
    const [a, b, c, d] = m.digits;
    return `<div class="mc-shipment" role="group" aria-label="Rivet shipment">
      <div><b>${a} crate${a === 1 ? '' : 's'}</b>1,000 each</div>
      <div><b>${b} box${b === 1 ? '' : 'es'}</b>100 each</div>
      <div><b>${c} bag${c === 1 ? '' : 's'}</b>10 each</div>
      <div><b>${d} loose</b>1 each</div>
    </div><div class="mc-task">Enter the total. Then send the rivets in the hundreds place, or type their value and check both answers.</div>`;
  }

  /* A ten-by-ten grid in each box. Both the pattern and its fill scale to fit
     one to nine boxes. Use separate IDs for an open mission over the lab. */
  function trays(count, id, fill = 'mc-fill') {
    if (!count) return '<div class="mc-count">No boxes</div>';
    const cols = count <= 2 ? count : count <= 4 ? 2 : 3;
    const pattern = (type, colour) => `<pattern id="${id}-${type}" patternUnits="userSpaceOnUse" width="10" height="10">
      <circle cx="5" cy="5" r="3.9" fill="${colour}"/></pattern>`;
    return `<div class="mc-trays" style="--cols:${cols}" aria-hidden="true">${Array.from({ length: count }, (_, i) =>
      `<svg viewBox="0 0 100 100" focusable="false">
        ${i ? '' : `<defs>${pattern('base', '#79959d')}${pattern('lit', '#ddf484')}</defs>`}
        <rect width="100" height="100" fill="url(#${id}-base)"/>
        <path class="${fill}" fill="url(#${id}-lit)"/>
      </svg>`).join('')}</div>
      <div class="mc-count">${count === 1 ? '1 box of 100' : count + ' boxes · 100 each'}</div>`;
  }

  /* Button order: one of the six orders, picked by a hash of the shipment total (the mission's seeded roll). */
  const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  function order(m, salt) {
    let h = 2166136261;
    for (const ch of `${m.total}|${salt}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return ORDERS[(h >>> 0) % ORDERS.length];
  }
  /* warm: the warm-up box (one rivet, one row, a full box); real: the digit, ten times it, its value. The lab keeps
     the plain order of its fixed example. */
  function choices(m, demo) {
    const real = m.boxes ? [m.boxes, 10 * m.boxes, m.hundreds] : [0, 10, 100];
    if (demo) return { warm: [], real };
    return { warm: order(m, 'warm').map(k => [1, 10, 100][k]), real: order(m, 'send').map(k => real[k]) };
  }
  const WARM = 'Each dot is one rivet. Try sending rivets to the practice box, then type the shipment total above.';

  function panel(m, demo) {
    const id = demo ? 'rv-lab' : 'rv-mission', options = choices(m, demo), first = demo ? options.real : options.warm;
    return `<section class="mc-rivet${demo ? ' mc-demo' : ' mc-warm'}" aria-label="Rivet loading trial">
      ${demo ? '<div class="mc-kicker">Supply depot · Place value · Free play</div>' : ''}
      <h3 class="mc-question">${demo ? 'Count the shipment' : 'Warm-up: fill one box of 100'}</h3>
      <div class="mc-world">
        <div class="mc-tally">
          <div class="mc-label">Total rivets</div>
          <div class="mc-counter" role="img" aria-label="${demo ? 'Awaiting your total' : 'Enter the shipment total above'}">${'<b>–</b>'.repeat(4)}</div>
          ${demo ? trays(m.boxes, id) : `<div class="mc-warmbox">${trays(1, id + '-w', 'mc-warm-fill')}</div><div class="mc-realbox" hidden>${trays(m.boxes, id)}</div>`}
        </div>
        ${demo ? scene.replace(/mcp-/g, 'mc-lab-') : scene}
        <div class="mc-status"><i aria-hidden="true"></i><span>${demo ? 'Crane offline' : 'Warm-up'}</span></div>
      </div>
      <div class="mc-actions" role="group" aria-label="${demo ? 'Send the rivets in the hundreds place' : 'Send rivets with the crane'}">
        ${first.map(v => `<button type="button" value="${v}" aria-pressed="false">Send ${v}</button>`).join('')}
      </div>
      <div class="mc-guide" role="status" aria-atomic="true"><strong>Mira</strong> <span>${demo ? '' : WARM}</span></div>
      ${demo ? '' : '<button type="button" class="primary mc-rewards" hidden>View rewards <span aria-hidden="true">↓</span></button>'}
    </section>`;
  }

  // Distribute whole rivets evenly. Sending the digit lights one dot per box,
  // ten times the digit lights a row per box, and one hundred fills each grid.
  function fillPath(n) {
    const rows = Math.floor(n / 10) * 10;
    return `M0 0H100V${rows}H0ZM0 ${rows}h${(n % 10) * 10}v10H0Z`;
  }

  function advice(m, value, hit) {
    if (hit) {
      if (!m.boxes) return 'No boxes means zero hundreds. The crane is online!';
      return `${m.boxes} × 100 = ${m.hundreds} rivets. The crane is lifting the shipment!`;
    }
    if (!m.boxes) return 'There are no boxes of 100. Which number stands for an empty place?';
    if (value === m.boxes) return `That lights one rivet in ${m.boxes === 1 ? 'the box' : 'each box'}. Can you fill every dot?`;
    if (value === 10 * m.boxes) return `That lights one row of ten in ${m.boxes === 1 ? 'the box' : 'each box'}. We need all ten rows.`;
    if (!Number.isInteger(value) || value < 0) return 'Send a whole number of rivets.';
    if (value > m.hundreds) return 'That is more than the boxes can hold. Count only the boxes of 100.';
    return 'There are still empty spaces. Each full box holds ten rows of ten rivets.';
  }

  function warmAdvice(load) {
    if (load === 1) return 'One rivet lights one dot. The box has ten rows of ten dots.';
    if (load === 10) return 'Ten rivets light one row. Ten rows fill the box.';
    if (load === 100) return 'A hundred rivets fill the box! Now count the shipment and type the total above.';
    return WARM;
  }

  function mount(root, q, options) {
    const m = manifest(q);
    if (!m) return null;
    const demo = q === example;
    const el = root?.querySelector?.(demo ? '.mc-demo' : '.mc-rivet:not(.mc-demo)');
    if (!el?.querySelector || (!demo && options?.inputs?.length !== 2)) return null;
    const digits = el.querySelectorAll('.mc-counter b'), fills = el.querySelectorAll('.mc-fill');
    const counter = el.querySelector('.mc-counter'), title = el.querySelector('.mc-question');
    const status = el.querySelector('.mc-status span'), guide = el.querySelector('.mc-guide span');
    const buttons = el.querySelectorAll('.mc-actions button'), rewards = el.querySelector('.mc-rewards');
    const warmBox = demo ? null : el.querySelector('.mc-warmbox'), realBox = demo ? null : el.querySelector('.mc-realbox');
    const warmFill = demo ? null : el.querySelector('.mc-warm-fill');
    const options3 = choices(m, demo);
    const fits = (x, target) => Number.isFinite(x) && Math.abs(x - target) <= m.tolerance;
    let finished = false, powered = false, mode = demo ? 'real' : '', warmLoad = 0;

    /* The warm-up box and the real shipment share the three buttons; their values follow the mode. */
    function setMode(next) {
      if (demo || mode === next) return;
      mode = next;
      el.classList.toggle('mc-warm', next === 'warm');
      if (warmBox) warmBox.hidden = next !== 'warm';
      if (realBox) realBox.hidden = next === 'warm';
      const values = next === 'warm' ? options3.warm : options3.real;
      buttons.forEach((b, k) => { b.value = String(values[k]); b.textContent = 'Send ' + values[k]; });
    }
    const say = message => { if (guide.textContent !== message) guide.textContent = message; };

    function warm() {
      setMode('warm');
      digits.forEach(b => { b.textContent = '–'; });
      counter.setAttribute('aria-label', 'Enter the shipment total above');
      ['mc-ready', 'mc-online', 'mc-retry'].forEach(k => el.classList.toggle(k, false));
      title.textContent = 'Warm-up: fill one box of 100';
      buttons.forEach(b => { b.disabled = false; b.setAttribute('aria-pressed', String(!!warmLoad && Number(b.value) === warmLoad)); });
      warmFill?.setAttribute('d', fillPath(warmLoad));
      status.textContent = warmLoad === 100 ? 'Box full' : warmLoad ? `${warmLoad} loaded` : 'Warm-up';
      say(warmAdvice(warmLoad));
    }

    // Never print the shipment total until the learner has supplied it, and never judge it before a check.
    function draw(total, sent, checked) {
      if (finished) return;
      const entered = Number.isInteger(total) && total >= 1000 && total <= 9999;
      if (!demo && !entered && !checked) return warm();
      setMode('real');
      const text = entered ? String(total) : '––––';
      if (!demo && !checked) {
        /* A total is typed but not checked: show it as typed, judge nothing, light nothing. */
        digits.forEach((b, i) => { b.textContent = text[i]; });
        counter.setAttribute('aria-label', `You typed ${total}. Send rivets to check your answers.`);
        ['mc-ready', 'mc-online', 'mc-retry'].forEach(k => el.classList.toggle(k, false));
        powered = false;
        title.textContent = 'Send the rivets the hundreds digit stands for';
        buttons.forEach(b => { b.disabled = false; b.setAttribute('aria-pressed', 'false'); });
        fills.forEach(path => path.setAttribute('d', fillPath(0)));
        status.textContent = 'Crane offline';
        say(m.boxes ? 'Each box holds ten rows of ten rivets. Choose how many rivets to send: sending checks both answers.'
                    : 'No boxes arrived. Choose what to send: sending checks both answers.');
        return;
      }
      const ready = fits(total, m.total);
      const shown = ready ? String(m.total) : text;
      const retry = !ready;
      const tested = ready && Number.isFinite(sent);
      const hit = tested && fits(sent, m.hundreds);
      if (hit && !powered) globalThis.VGRadio?.cue('crane');
      powered = hit;
      digits.forEach((b, i) => { b.textContent = shown[i]; });
      counter.setAttribute('aria-label', ready ? `${m.total} rivets. Hundreds digit ${m.boxes} highlighted.` : 'Check the total above');
      el.classList.toggle('mc-ready', ready);
      el.classList.toggle('mc-online', hit);
      el.classList.toggle('mc-retry', retry && !demo);
      title.textContent = ready ? `How many rivets does the highlighted ${m.boxes} stand for?` : 'Count the shipment';
      buttons.forEach(b => {
        b.disabled = demo ? !ready : false;
        b.setAttribute('aria-pressed', String(tested && Number(b.value) === (hit ? m.hundreds : sent)));
      });
      const load = hit ? m.hundreds : tested && Number.isInteger(sent) && sent >= 0 && sent <= m.hundreds ? sent : 0;
      fills.forEach((path, i) => path.setAttribute('d', fillPath(Math.floor(load / (m.boxes || 1)) + (i < load % (m.boxes || 1) ? 1 : 0))));
      status.textContent = hit ? 'Crane online' : retry ? 'Check total' : load ? `${load} loaded` : 'Crane offline';
      let message;
      if (tested) message = advice(m, sent, hit);
      else if (ready) message = (demo ? '' : 'Total correct. ') + (m.boxes ? 'Each dot is one rivet. Fill every box to start the crane.' : 'No boxes arrived. What belongs in the hundreds place?');
      else if (entered) {
        const place = ['thousands', 'hundreds', 'tens', 'ones'][m.digits.findIndex((d, i) => d !== Number(text[i]))];
        message = `Check the ${place} place in your total. Count crates, boxes, bags and loose rivets in that order.`;
      } else message = 'The total needs four digits. Use a zero for any empty place.';
      say(message);
    }

    buttons.forEach(b => {
      b.onclick = () => {
        if (finished || b.disabled) return;
        if (demo) return draw(m.total, Number(b.value), true);
        if (mode === 'warm') { warmLoad = Number(b.value); return warm(); }
        options.inputs[1].value = b.value;
        options.onSend();
      };
    });
    if (demo) {
      draw(m.total, null, false);
      return;
    }

    const refresh = () => draw(options.read()[0], null, false);
    // Both entries count rivets. Leave the whole field available to tap.
    options.inputs.forEach(input => {
      input.setAttribute('data-no-sign', 'true');
      input.addEventListener('input', refresh);
    });
    refresh();
    rewards.onclick = () => {
      const payoff = root.querySelector('.build-payoff');
      if (!payoff) return;
      payoff.setAttribute('tabindex', '-1');
      payoff.focus({ preventScroll: true });
      payoff.scrollIntoView({ block: 'start' });
    };
    return {
      show([total, sent]) { draw(total, sent, true); },
      finish() {
        finished = true;
        buttons.forEach(b => { b.disabled = true; });
        options.inputs.forEach(input => { input.readOnly = true; });
        rewards.hidden = false;
      }
    };
  }

  const api = {
    scene, shipment, mount,
    choices(q) { const m = manifest(q); return m ? choices(m, false) : null; },
    html(q) { const m = manifest(q); return m ? panel(m, false) : ''; },
    demoHTML() { return panel(manifest(example), true); },
    mountDemo(root) { mount(root, example); }
  };
  root.VGRivet = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
