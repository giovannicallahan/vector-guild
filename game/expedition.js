/* Optional chapter bosses. Only a first clear and cosmetic choices belong in a
   realm's save. Live questions, guesses and replays never touch mission state. */
(function (root) {
'use strict';
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
const callsigns = ['Copper Wasp', 'Tide Runner', 'Frost Wing', 'Ion Manta', 'Prism Eye', 'Solar Lynx', 'Ember Hawk', 'Zenith Star'];
// A redraw after a first clear must restore the launch button for keyboard focus.
const returnTo = new WeakMap();
const name = index => callsigns[index % callsigns.length];
const colour = index => index % 8 + 1;
const number = index => String(index + 1).padStart(2, '0');
const idsOf = chapter => [...new Set(chapter?.ids || [])];
function learned(chapter, done) {
  const ids = idsOf(chapter);
  return ids.length >= 3 && ids.every(id => done.has(id));
}
function clears(raw, chapters, done) {
  const claimed = new Set(Array.isArray(raw?.cleared) ? raw.cleared : []);
  return chapters.flatMap((ch, i) => claimed.has(i) && learned(ch, done) ? [i] : []);
}
/* This returns a fragment for app.normalize. Existing saves keep their shape.
   An imported badge cannot light a beacon on an unlearned chapter. */
function restore(raw, chapters, done, sectors) {
  if (!raw || typeof raw !== 'object') return {};
  const cleared = clears(raw, chapters, done);
  const style = root.Outpost3D?.cleanStyle?.(raw.style, sectors.length) || {};
  const expedition = {};
  if (cleared.length) expedition.cleared = cleared;
  if (Object.keys(style).length) expedition.style = style;
  return Object.keys(expedition).length ? {expedition} : {};
}
function list({chapters, state}, variants = root.Variants) {
  const done = new Set(state.solved), earned = clears(state.expedition, chapters, done);
  return chapters.map((chapter, i) => {
    const ids = idsOf(chapter), count = ids.filter(id => done.has(id)).length;
    const playable = ids.filter(id => variants?.has(id)).length >= 3;
    return {i, title:chapter.name, count, total:ids.length, ready:playable && learned(chapter, done),
      cleared:earned.includes(i), playable};
  });
}
/* Without replacement, including on small chapters. Variant generation is
   shared with review, but does not advance a saved mission's roll. */
function start(chapter, done, variants = root.Variants, random = Math.random) {
  if (!learned(chapter, done)) return null;
  const deck = idsOf(chapter).filter(id => variants?.has(id));
  if (deck.length < 3) return null;
  const rounds = [];
  while (rounds.length < 3 && deck.length) {
    const [id] = deck.splice(Math.floor(random() * deck.length), 1);
    const v = variants.make(id, random);
    if (v && Number.isFinite(v.target)) rounds.push(v);
  }
  if (rounds.length !== 3) return null;
  let index = 0, accepted = false;
  return {
    get round() { return rounds[index]; },
    get index() { return index; },
    get complete() { return index === 2 && accepted; },
    answer(value) {
      if (accepted || !Number.isFinite(value)) return null;
      accepted = variants.check(rounds[index], value);
      return accepted;
    },
    next() {
      if (!accepted || index === 2) return false;
      index++;
      accepted = false;
      return true;
    }
  };
}
function award(run, options, i) {
  const {state, chapters, save} = options, done = new Set(state.solved);
  if (!run?.complete || !learned(chapters[i], done)) return false;
  const cleared = clears(state.expedition, chapters, done);
  if (cleared.includes(i)) return false;
  state.expedition = {...state.expedition, cleared:[...cleared, i].sort((a, b) => a - b)};
  save();
  return true;
}
/* Segments of the drone's shield disappear with each correct answer. */
function drone(i, hits) {
  const guards = [0,120,240].slice(hits).map(a =>
    `<path d="M -32 -25 A 41 41 0 0 1 32 -25" transform="rotate(${a})" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`).join('');
  const tip = 43 + i % 3 * 5, lift = 22 - i % 4 * 9;
  return `<svg class="xp-drone" viewBox="-62 -49 124 98" aria-hidden="true" focusable="false">
    <circle r="40" fill="#0b1e28" stroke="currentColor" stroke-dasharray="2 6" stroke-opacity=".5"/>
    ${[-1,1].map(side => `<g transform="scale(${side},1)">
      <path fill="#364e62" stroke="#9ebcca" d="M 11 -9 L ${tip} ${lift} L 32 13 L 14 20Z"/>
      <path fill="currentColor" d="M 15 -6 L ${tip-4} ${lift} L 19 4Z"/>
      <path fill="#f3ab63" d="M 16 14 L 22 27 L 26 13Z"/></g>`).join('')}
    <path fill="#152c3a" stroke="#d1e6e6" stroke-width="2" d="M0 -25L22 -11V10L0 25L-22 10V-11Z"/>
    <path fill="currentColor" d="M0 -22L18 -10L0 -14L-18 -10Z"/>
    <circle r="12" fill="#080f1b" stroke="currentColor" stroke-width="2"/>
    <circle r="6" fill="#ffc379"/><circle cx="-2" cy="-2" r="3" fill="white"/>
    ${guards}</svg>`;
}
function launch() {
  return `<svg class="xp-launch" aria-hidden="true" focusable="false" viewBox="0 0 360 134">
    <path d="M0 122L52 72L93 98L151 66L225 96L279 65L360 119V134H0" fill="#233e4d"/>
    <path d="M0 125L85 104L125 116L180 102L250 114L291 91L360 112V134H0" fill="#33525b"/>
    <g stroke="#dbf1ec" stroke-width="2" stroke-linecap="round">${Array.from({length:22}, (_, i) => `<path d="M${(i*149+13)%351} ${(i*13+3)%64+6}h1"/>`).join('')}</g>
    <path fill="#0c2029" d="M0 121H128L140 109H220L232 121H360V134H0Z"/>
    <path fill="none" stroke="currentColor" stroke-width="3" d="M123 120H237M135 114H225"/>
    <g class="xp-ship">
      <path fill="#f79452" d="M171 66L180 109L189 66Z"/><path fill="#fef191" d="M175 66L180 93L185 66Z"/>
      <path fill="#db825b" d="M180 27L159 58V72L180 60L201 72V58Z"/>
      <path fill="#dbe7dd" d="M180 6Q163 26 171 66H189Q197 26 180 6Z"/>
      <path fill="#c65c41" d="M180 6Q174 12 172 22H188Q186 12 180 6Z"/>
      <circle cx="180" cy="36" r="7" fill="#50cfcf" stroke="#17323d" stroke-width="3"/>
      <path stroke="#234358" stroke-width="5" d="M169 65H191"/></g>
    <g class="xp-smoke" fill="#c7e4e7" opacity=".64">${[0,1,2,3,4,5,6].map(k=>`<circle cx="${120+20*k}" cy="129" r="${11 + (3-Math.abs(3-k))*5}"/>`).join('')}</g></svg>`;
}
function card(item) {
  const {i, ready, cleared, playable, count, total} = item;
  const note = !playable ? 'This boss needs three available lessons.' : !ready ?
    `${count} / ${total} learned · Learn the chapter to unlock.` :
    cleared ? '✦ Badge earned · Replay with fresh numbers.' : 'Break three shields to earn a badge and light a beacon.';
  return `<div class="xp-card" data-ch="${colour(i)}">${drone(i, cleared ? 3 : 0)}
    <div><strong>${name(i)}</strong><span>Ch. ${i+1} · ${esc(item.title)}</span><span>${note}</span></div>
    ${ready ? `<button type="button" class="secondary" id="xp-battle" aria-haspopup="dialog">${cleared?'Replay':'Face'} ${name(i)} ↗</button>` : ''}
  </div>`;
}
function panel(options) {
  const items = list(options);
  if (!items.some(x => x.playable)) return '';
  const earned = items.filter(x => x.cleared).length;
  const recent = items[returnTo.get(options.state)];
  returnTo.delete(options.state);
  const first = recent?.ready ? recent : items.find(x => x.ready && !x.cleared) || items.find(x => x.playable && !x.cleared) || items[0];
  return `<section class="xp-bosses" aria-labelledby="xp-title">
    <div class="xp-heading"><h2 id="xp-title">Chapter bosses</h2><span>Optional · ${earned}/${items.length} badges</span></div>
    <div class="xp-choices" role="group" aria-label="Choose a chapter boss">${items.map(x =>
      `<button type="button" data-ch="${colour(x.i)}" data-boss="${x.i}" aria-pressed="${x.i===first.i}" aria-label="Chapter ${x.i+1}, ${name(x.i)}, ${x.cleared?'cleared':x.ready?'ready':'locked'}">
      <b aria-hidden="true">${x.cleared?'✦':x.ready?'◆':'◇'}</b>${number(x.i)}</button>`).join('')}</div>
    <div data-boss-card aria-live="polite">${card(first)}</div></section>`;
}
function mount(host, options) {
  const panel = host.querySelector?.('.xp-bosses');
  if (!panel) return;
  const items = list(options), buttons = panel.querySelectorAll('[data-boss]'), box = panel.querySelector('[data-boss-card]');
  function bind(item) {
    const button = box.querySelector('#xp-battle');
    if (button && item?.ready) button.onclick = () => battle(options, item.i);
  }
  buttons.forEach(button => {
    const item = items[Number(button.dataset.boss)];
    button.onclick = () => {
      buttons.forEach(b => b.setAttribute('aria-pressed',String(button===b)));
      box.innerHTML = card(item);
      bind(item);
    };
    if (button.getAttribute('aria-pressed') === 'true') bind(item);
  });
}
function battle(options, i) {
  const {chapters, state, byId, open, dialog, dc, readNumber, onEvent} = options;
  const run = start(chapters[i], new Set(state.solved));
  if (!run) return;
  open(`<div class="xp-battle" data-ch="${colour(i)}"></div>`,
    `<div class="eyebrow mission-label">CHAPTER ${number(i)} · BOSS</div>`);
  const view = dc.querySelector('.xp-battle'), find = selector => view.querySelector(selector);
  const top = () => {
    const heading = find('h2');
    heading.focus({preventScroll:true});
    dialog.scrollTop = 0;
    return heading;
  };
  function finish() {
    const first = award(run, options, i);
    if (first) returnTo.set(state, i);
    view.innerHTML = `<div class="xp-victory">
      <h2 tabindex="-1">${name(i)} defeated!</h2>${launch()}
      <p><strong>${first?'✦ Chapter '+(i+1)+' badge earned':'✦ Replay complete'}</strong><br>
      ${first?'Your beacon is lit on plot '+(i+1)+'.':'You already own this badge.'} Bosses award no XP.</p>
      <div class="modal-actions"><button class="primary" type="button" data-boss-exit>Back to campaign</button>
      <button class="secondary" type="button" data-boss-again>Replay</button></div></div>`;
    find('[data-boss-exit]').onclick = () => dialog.close();
    find('[data-boss-again]').onclick = () => battle(options, i);
    const heading = top();
    onEvent?.(first ? 'clear' : 'replay', heading);
  }
  function renderRound() {
    const v = run.round, q = byId.get(v.id), round = run.index;
    const method = q && root.VGMethods?.panel(root.REALM?.id, {id:q.id}) || '';
    view.innerHTML = `<div class="xp-status">${drone(i, round)}
      <div><h2 tabindex="-1">${name(i)}</h2>
      <span>Shield ${round+1} of 3 · ${esc(q?.topic || v.id)}</span>
      <div class="xp-track" aria-hidden="true">${[0,1,2].map(k=>`<i class="${k<round?'broken':''}"></i>`).join('')}</div></div></div>
      <div class="mission-panel"><p>${esc(v.setup)}</p><p><b>${esc(v.prompt)}</b> <small>${esc(v.note)}</small></p>
      <div class="answer-grid"><div><label for="xp-answer">${esc(v.label)}</label>
      <input id="xp-answer" type="text" inputmode="decimal" autocomplete="off" aria-describedby="xp-result"></div></div>
      <div class="modal-actions"><button type="button" class="primary feel-check" id="xp-check">Break shield ${round+1}</button></div>
      <div id="xp-result" role="status"></div></div>${method}`;
    top();
    const input = find('#xp-answer'), result = find('#xp-result'), check = find('#xp-check');
    let missed = false, assisted = false;
    const help = find('.mc-method');
    if (help) help.ontoggle = () => { if (help.open) assisted = true; };
    input.onkeydown = e => {
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); check.click(); }
    };
    input.oninput = () => {
      input.removeAttribute('aria-invalid');
      result.textContent = '';
    };
    check.onclick = () => {
      if (round !== run.index || dialog.open === false || check.isConnected === false) return;
      const guess = readNumber(input.value, value => root.Variants.check(v, value));
      const correct = run.answer(guess);
      if (!correct) {
        input.setAttribute('aria-invalid','true');
        result.textContent = correct === null ? 'Enter a number first.' :
          'Shield still up. Try again.' + (method ? ' See the quick method below for a hint.' : '');
        if (correct === false && !missed) {
          missed = true;
          onEvent?.('miss',check);
        }
        result.scrollIntoView?.({block:'nearest'});
        return;
      }
      onEvent?.(missed || assisted || help?.open ? 'hold' : 'hit',check);
      if (run.complete) { finish(); return; }
      input.readOnly = true;
      input.onkeydown = null;
      result.textContent = 'Shield broken! ' + v.formula;
      result.classList.add('xp-hit');
      find('.xp-track').children[round].classList.add('broken');
      find('.xp-drone').outerHTML = drone(i,round+1);
      check.classList.remove('feel-check');
      check.textContent = 'Next shield →';
      check.onclick = () => { if (run.next()) renderRound(); };
      check.focus({preventScroll:true});
      check.scrollIntoView?.({block:'nearest'});
    };
  }
  renderRound();
}
const api = {restore, list, panel, mount, start, award, battle};
root.VGExpedition = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
