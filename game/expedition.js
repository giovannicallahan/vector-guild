/* Chapter bosses. Only a first clear and cosmetic choices belong in a realm's save. Live questions, guesses, hearts
   and replays never touch mission state.
   A fight: three shields and three hearts. Each shield is a problem with fresh numbers from the chapter (one of the
   three is a hands-on "Tune it" dial when tune.js can build one for a concept of the chapter). A wrong answer costs a
   heart and the boss hits back (VGFeel.hurt: shake, flash, sound, vibration). At no hearts the boss gets away, and
   Retry starts a new fight with new numbers. No clock. The first win pays stardust and a free figure from the realm
   (VGCollection.bossWon and giftSummon, once per chapter, ever), shown in one reward card.
   Page API (window.VGExpedition):
     list({chapters, state})      per chapter {i, name, title, count, total, ready, cleared, playable}
     row({chapters, state}, i)    one boss row for chapter i's place in the chapter list ('' when it has no boss)
     panel({chapters, state})     a single card for the next boss that is ready and not beaten yet ('' when none)
     mount(host, options)         binds every [data-xp-launch="i"] button inside host to battle(options, i)
     battle(options, i)           opens the fight (options: app.js bossOptions())
     restore, start, award        save fragment, the fight's rules, the first clear */
(function (root) {
'use strict';
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
/* Maths in problem text is typeset by mathtext.js when it is loaded (it escapes the text itself). */
const mt = value => root.VGMath && typeof root.VGMath.html === 'function' ? root.VGMath.html(String(value ?? '')) : esc(value);
const callsigns = ['Copper Wasp', 'Tide Runner', 'Frost Wing', 'Ion Manta', 'Prism Eye', 'Solar Lynx', 'Ember Hawk', 'Zenith Star'];
const HEARTS = 3, SHIELDS = 3;
const name = index => callsigns[index % callsigns.length];
const colour = index => index % 8 + 1;
const idsOf = chapter => [...new Set(chapter?.ids || [])];
/* Motion is staged only where the page can say the player has not asked for less (never under Node). */
function still() {
  try { return !root.matchMedia || root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; }
}
const later = (fn, ms) => { if (still() || typeof root.setTimeout !== 'function') fn(); else root.setTimeout(fn, ms); };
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
    return {i, name:name(i), title:chapter.name, count, total:ids.length, ready:playable && learned(chapter, done),
      cleared:earned.includes(i), playable};
  });
}
/* The concepts of a chapter that tune.js can turn into a dial challenge. */
function tunable(chapter, tune) {
  if (!tune || typeof tune.can !== 'function' || typeof tune.mount !== 'function') return [];
  return idsOf(chapter).filter(id => { try { return tune.can(id) === true; } catch (e) { return false; } });
}
/* Three shields without replacement, including on small chapters. Variant generation is shared with review, but
   does not advance a saved mission's roll. When tune.js can build a dial for a concept of the chapter, the middle
   shield is that dial (the same concept as the typed problem it replaces where possible). */
function start(chapter, done, variants = root.Variants, random = Math.random, tune = root.VGTune) {
  if (!learned(chapter, done)) return null;
  const deck = idsOf(chapter).filter(id => variants?.has(id));
  if (deck.length < 3) return null;
  const rounds = [];
  while (rounds.length < SHIELDS && deck.length) {
    const [id] = deck.splice(Math.floor(random() * deck.length), 1);
    const v = variants.make(id, random);
    if (v && Number.isFinite(v.target)) rounds.push(v);
  }
  if (rounds.length !== SHIELDS) return null;
  /* Only concepts that also have typed problems, so a dial that fails to load can fall back to one. */
  const dials = tunable(chapter, tune).filter(id => variants.has(id));
  if (dials.length) {
    const used = new Set(rounds.map(r => r.id)), fresh = dials.filter(id => !used.has(id));
    const id = dials.includes(rounds[1].id) ? rounds[1].id : (fresh.length ? fresh : dials)[Math.floor(random() * (fresh.length || dials.length))];
    rounds[1] = {kind:'tune', id, seed:Math.floor(random() * 2147483647)};
  }
  let index = 0, accepted = false, hearts = HEARTS;
  return {
    get round() { return rounds[index]; },
    get index() { return index; },
    get hearts() { return hearts; },
    get lost() { return hearts <= 0; },
    get complete() { return index === SHIELDS - 1 && accepted; },
    /* A typed answer: true (shield breaks), false (a heart is lost) or null (not a number, or nothing to answer). */
    answer(value) {
      const r = rounds[index];
      if (accepted || hearts <= 0 || r.kind === 'tune' || !Number.isFinite(value)) return null;
      accepted = variants.check(r, value);
      if (!accepted) hearts--;
      return accepted;
    },
    /* The result of a dial shield, the same way. */
    tuned(ok) {
      const r = rounds[index];
      if (accepted || hearts <= 0 || r.kind !== 'tune') return null;
      accepted = ok === true;
      if (!accepted) hearts--;
      return accepted;
    },
    /* A dial shield whose dial cannot be built becomes a typed problem of the same concept. */
    typed(v) {
      if (accepted || rounds[index].kind !== 'tune' || !v || !Number.isFinite(v.target)) return false;
      rounds[index] = v;
      return true;
    },
    next() {
      if (!accepted || index === SHIELDS - 1) return false;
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
/* The collection's side of a win: 40 stardust the first time (once per chapter, ever, so a save that beat this boss
   before 4.4 is paid now) and, with it, a free figure of this realm. */
function pay(i, realmId) {
  const C = root.VGCollection, realm = realmId || root.REALM?.saveId || root.REALM?.id;
  const out = {events:[], dust:0, gift:null, achievements:[]};
  if (!C || typeof C.bossWon !== 'function' || typeof realm !== 'string' || !realm) return out;
  try { out.events = C.bossWon(realm, i) || []; } catch (e) { out.events = []; }
  if (out.events.length && typeof C.giftSummon === 'function') {
    let gift = [];
    try { gift = C.giftSummon(realm) || []; } catch (e) { gift = []; }
    out.gift = gift.find(e => e && e.type === 'gift') || null;
    out.events = [...out.events, ...gift];
  }
  out.dust = out.events.filter(e => e && e.type === 'boss').reduce((n, e) => n + (Number.isFinite(e.dust) ? e.dust : 0), 0);
  out.achievements = out.events.filter(e => e && e.type === 'achievement');
  try { root.VGCollectionUI?.refresh?.(); } catch (e) { /* the chip catches up later */ }
  return out;
}

/* ---------- pictures ---------- */
/* The boss: a drone behind three shield arcs. Broken arcs stay in the drawing, hidden, so a break can be staged. */
function drone(i, hits) {
  const guards = [0,120,240].map((a, k) =>
    `<g transform="rotate(${a})"><path class="xp-guard${k < hits ? ' is-gone' : ''}" data-guard="${k}" d="M -32 -25 A 41 41 0 0 1 32 -25" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    <g class="xp-sparks">${[-50,-30,-10,10,30,50].map(s => `<line style="--a:${s}deg" x1="0" y1="-43" x2="0" y2="-49" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>`).join('')}</g></g>`).join('');
  const tip = 43 + i % 3 * 5, lift = 22 - i % 4 * 9;
  return `<svg class="xp-drone" viewBox="-62 -49 124 98" aria-hidden="true" focusable="false">
    <circle class="xp-ring" r="40" fill="#0b1e28" stroke="currentColor" stroke-dasharray="2 6" stroke-opacity=".5"/>
    ${[-1,1].map(side => `<g transform="scale(${side},1)">
      <path fill="#364e62" stroke="#9ebcca" d="M 11 -9 L ${tip} ${lift} L 32 13 L 14 20Z"/>
      <path fill="currentColor" d="M 15 -6 L ${tip-4} ${lift} L 19 4Z"/>
      <path fill="#f3ab63" d="M 16 14 L 22 27 L 26 13Z"/></g>`).join('')}
    <path fill="#152c3a" stroke="#d1e6e6" stroke-width="2" d="M0 -25L22 -11V10L0 25L-22 10V-11Z"/>
    <path fill="currentColor" d="M0 -22L18 -10L0 -14L-18 -10Z"/>
    <circle r="12" fill="#080f1b" stroke="currentColor" stroke-width="2"/>
    <circle class="xp-eye" r="6" fill="#ffc379"/><circle cx="-2" cy="-2" r="3" fill="white"/>
    ${guards}</svg>`;
}
const HEART = '<path d="M12 21C5 15.4 2 12.2 2 8.3 2 5.3 4.3 3 7.2 3c1.9 0 3.6 1 4.8 2.6C13.2 4 14.9 3 16.8 3 19.7 3 22 5.3 22 8.3c0 3.9-3 7.1-10 12.7Z"/>';
function hearts(left) {
  return `<span class="xp-hearts" role="img" aria-label="${left} of ${HEARTS} hearts left">${Array.from({length:HEARTS}, (_, k) =>
    `<svg class="xp-heart${k < left ? '' : ' is-lost'}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${HEART}</svg>`).join('')}</span>`;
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

/* ---------- the campaign page ---------- */
function rowState(item) { return item.cleared ? 'beaten' : item.ready ? 'ready' : 'locked'; }
/* One row in the chapter list: "Chapter boss: Copper Wasp · Ready" with one button, or what is still to learn. */
function row(options, i) {
  const item = list(options)[i];
  if (!item || !item.playable) return '';
  const st = rowState(item), word = {beaten:'Beaten', ready:'Ready', locked:'Locked'}[st];
  const note = st === 'locked' ? `Learn the chapter to unlock it · ${item.count} / ${item.total}` : st === 'ready' ? 'Three shields, three hearts. Wins pay stardust and a figure.' : 'Badge earned. Fight again with new numbers.';
  const go = st === 'locked' ? '' : `<button type="button" class="${st === 'ready' ? 'primary' : 'secondary'} xp-go" data-xp-launch="${i}" aria-haspopup="dialog" aria-label="${st === 'ready' ? 'Fight' : 'Fight again'}: ${name(i)}, chapter ${i+1} boss">${st === 'ready' ? 'Fight' : 'Again'}</button>`;
  return `<div class="xp-row" data-ch="${colour(i)}" data-state="${st}">
    <span class="xp-row-art">${drone(i, st === 'beaten' ? 3 : 0)}</span>
    <span class="xp-row-text"><b>Chapter boss: ${name(i)} <span class="xp-row-word">· ${word}</span></b><span>${note}</span></span>${go}</div>`;
}
function card(item) {
  const {i} = item;
  return `<div class="xp-card" data-ch="${colour(i)}"><span class="xp-card-art">${drone(i, 0)}</span>
    <div><span class="xp-kicker">Chapter ${i+1} boss is ready</span><strong>${name(i)}</strong><span>${esc(item.title)} · Three shields, three hearts. The first win pays stardust and a figure.</span></div>
    <button type="button" class="primary xp-go" data-xp-launch="${i}" aria-haspopup="dialog">Fight ${name(i)}</button>
  </div>`;
}
function panel(options) {
  const ready = list(options).find(x => x.ready && !x.cleared);
  return ready ? `<section class="xp-bosses" aria-label="Chapter boss">${card(ready)}</section>` : '';
}
function mount(host, options) {
  const buttons = host?.querySelectorAll?.('[data-xp-launch]') || [];
  Array.prototype.forEach.call(buttons, button => {
    const i = Number(button.dataset ? button.dataset.xpLaunch : button.getAttribute('data-xp-launch'));
    if (Number.isInteger(i) && i >= 0) button.onclick = () => battle(options, i);
  });
}

/* ---------- the fight ---------- */
function battle(options, i) {
  const {chapters, state, byId, open, dialog, dc, readNumber, onEvent} = options;
  const run = start(chapters[i], new Set(state.solved));
  if (!run) return;
  open(`<div class="xp-battle" data-ch="${colour(i)}"></div>`, `<div class="eyebrow mission-label">Chapter ${i+1} boss</div>`);
  const view = dc.querySelector('.xp-battle'), find = selector => view.querySelector(selector);
  const feel = () => root.VGFeel || null;
  let dial = null, session = {};
  const stopDial = () => { try { dial?.destroy?.(); } catch (e) { /* gone already */ } dial = null; };
  if (typeof dialog.addEventListener === 'function') dialog.addEventListener('close', function gone() { stopDial(); session = null; dialog.removeEventListener?.('close', gone); });
  const live = () => session !== null && dialog.open !== false && view.isConnected !== false;
  const focus = node => { try { node?.focus?.({preventScroll:true}); } catch (e) { /* nothing to focus */ } };
  const cls = (node, name, on) => { try { node?.classList?.[on === false ? 'remove' : 'add'](name); } catch (e) { /* drawing only */ } };
  /* Replays a CSS animation class on an element that may already carry it. */
  const pulse = (node, name, ms) => {
    if (!node?.classList || still()) return;
    node.classList.remove(name); void node.offsetWidth; node.classList.add(name);
    root.setTimeout?.(() => node.classList.remove(name), ms);
  };
  function arena(round) {
    const r = run.round, q = byId.get(r.id);
    return `<div class="xp-arena">
      <div class="xp-foe">${drone(i, round)}</div>
      <div class="xp-who"><h2 tabindex="-1" id="xp-name">${name(i)}</h2>
        <span class="xp-sub">Shield ${round+1} of ${SHIELDS} · ${esc(q?.topic || r.id)}</span>
        <span class="xp-track" aria-hidden="true">${Array.from({length:SHIELDS}, (_, k) => `<i class="${k < round ? 'broken' : ''}"></i>`).join('')}</span>
        ${hearts(run.hearts)}</div>
      <span class="xp-hurt" aria-hidden="true"></span></div>`;
  }
  /* The boss hits back: a heart breaks, the screen flashes, the panel shakes, a thud and a buzz. */
  function hitBack(el, result) {
    const heart = (view.querySelectorAll?.('.xp-heart') || [])[run.hearts];
    cls(heart, 'is-breaking'); later(() => { cls(heart, 'is-breaking', false); cls(heart, 'is-lost'); }, 520);
    const box = find('.xp-hearts');
    if (box) box.setAttribute('aria-label', `${run.hearts} of ${HEARTS} hearts left`);
    pulse(find('.xp-drone'), 'is-strike', 520);
    pulse(find('.xp-arena'), 'is-hurt', 600);
    const F = feel();
    if (F && typeof F.hurt === 'function') F.hurt(el);
    else onEvent?.('miss', el);
    result.textContent = run.lost ? `Shield still up, and that was your last heart.` :
      `Shield still up. ${name(i)} hits back: ${run.hearts} ${run.hearts === 1 ? 'heart' : 'hearts'} left.`;
    if (run.lost) later(defeat, 900);
  }
  /* A shield breaks: the arc cracks and bursts, the drone flinches, the track fills. */
  function breakShield(round, result, formula) {
    const guard = find(`[data-guard="${round}"]`)?.parentNode;
    cls(guard, 'is-breaking');
    later(() => { cls(guard, 'is-breaking', false); cls(find(`[data-guard="${round}"]`), 'is-gone'); }, 700);
    pulse(find('.xp-drone'), 'is-hit', 600);
    cls(find('.xp-track')?.children?.[round], 'broken');
    feel()?.play?.('shield');
    result.textContent = 'Shield broken!' + (formula ? ' ' + formula : '');
    cls(result, 'xp-hit');
  }
  function afterBreak(check) {
    if (run.complete) {
      cls(find('.xp-foe'), 'is-down');
      feel()?.play?.('victory');
      later(finish, 950);
      return;
    }
    check.hidden = false;
    check.classList?.remove('feel-check');
    check.innerHTML = 'Next shield <span aria-hidden="true">→</span>';
    check.onclick = () => { if (run.next()) renderRound(); };
    focus(check);
  }
  function finish() {
    if (!live()) return;
    root.VGReading?.resetZoom?.();
    stopDial();
    const first = award(run, options, i), paid = pay(i, options.realmId);
    const left = run.hearts, badge = first ? `<span class="xp-chip is-badge"><span aria-hidden="true">✦</span> Chapter ${i+1} badge</span>` : '';
    const dust = paid.dust ? `<span class="xp-chip is-dust">+${paid.dust} stardust</span>` : '';
    const heartsChip = `<span class="xp-chip is-hearts">${left === HEARTS ? 'No hearts lost' : `${left} of ${HEARTS} hearts left`}</span>`;
    /* At most one extra in the card: the first achievement this win completed (the rest are in the collection). */
    const ach = paid.achievements[0], extra = ach ? `<span class="xp-chip is-ach"><span aria-hidden="true">★</span> ${esc(ach.name)}${paid.achievements.length > 1 ? ` +${paid.achievements.length - 1}` : ''}</span>` : '';
    const lines = first ? `Your beacon is lit on plot ${i+1}.` : paid.events.length ? '' : 'Rewards come with the first win only.';
    view.innerHTML = `<div class="xp-victory${paid.gift ? ' has-gift' : ''}">
      <span class="xp-win-burst" aria-hidden="true"></span>
      <h2 tabindex="-1">${name(i)} defeated!</h2>${launch()}
      <section class="xp-reward" aria-label="Your rewards">
        <div class="xp-chips">${badge}${dust}${heartsChip}${extra}</div>
        ${lines ? `<p>${lines}</p>` : ''}
        ${paid.gift ? '<div class="xp-gift vgc-root"></div>' : ''}
      </section>
      <div class="modal-actions"><button class="primary" type="button" data-boss-exit>Back to the campaign</button>
      <button class="secondary" type="button" data-boss-again>Fight again</button></div></div>`;
    find('[data-boss-exit]').onclick = () => dialog.close();
    find('[data-boss-again]').onclick = () => battle(options, i);
    const heading = find('h2');
    focus(heading);
    dialog.scrollTop = 0;
    const box = find('.xp-gift');
    if (box && paid.gift) {
      const UI = root.VGCollectionUI, label = 'Free figure';
      let staged = false;
      try { staged = !!(UI && typeof UI.stage === 'function' && UI.stage(box, paid.gift, {label, compact:true})); } catch (e) { staged = false; }
      if (!staged) box.innerHTML = `<p class="xp-gift-text"><b>${esc(label)}:</b> ${esc(paid.gift.figure?.name)}</p>`;
    }
    onEvent?.(first ? 'clear' : 'replay', heading);
  }
  function defeat() {
    if (!live()) return;
    root.VGReading?.resetZoom?.();
    stopDial();
    view.innerHTML = `<div class="xp-defeat">
      <div class="xp-foe is-away">${drone(i, run.index)}</div>
      <h2 tabindex="-1">The ${name(i)} got away</h2>
      <p>You ran out of hearts. Nothing is lost: your progress is safe. Try again with new numbers.</p>
      <div class="modal-actions"><button class="primary" type="button" data-boss-retry>Retry with new numbers</button>
      <button class="secondary" type="button" data-boss-exit>Back to the campaign</button></div></div>`;
    find('[data-boss-retry]').onclick = () => battle(options, i);
    find('[data-boss-exit]').onclick = () => dialog.close();
    feel()?.play?.('defeat');
    focus(find('h2'));
    dialog.scrollTop = 0;
    onEvent?.('lost', find('h2'));
  }
  function renderTune(round) {
    const r = run.round;
    view.innerHTML = `${arena(round)}
      <div class="mission-panel xp-problem"><p class="xp-ask" id="xp-ask"><b>Hands-on shield.</b> Turn the dial to the right setting, then lock it in.</p>
      <div class="xp-tune"></div>
      <div id="xp-result" class="xp-result" role="status"></div>
      <div class="modal-actions"><button type="button" class="primary" id="xp-check" hidden>Next shield <span aria-hidden="true">→</span></button></div></div>`;
    const host = find('.xp-tune'), result = find('#xp-result'), check = find('#xp-check');
    let seed = r.seed;
    const mountDial = () => {
      stopDial();
      host.innerHTML = '';
      try {
        dial = root.VGTune.mount(host, r.id, {seed, tries:1, compact:true, onDone(res) {
          if (!live() || round !== run.index) return;
          const ok = run.tuned(!!(res && res.ok));
          if (ok === null) return;
          if (ok) { onEvent?.('hit', host); breakShield(round, result, ''); afterBreak(check); return; }
          hitBack(host, result);
          if (run.lost) return;
          /* A new dial after a miss: a new goal, so the miss cannot simply be copied. */
          check.hidden = false;
          check.textContent = 'Try a new dial';
          check.onclick = () => { seed = (seed * 48271 + 11) % 2147483647; check.hidden = true; result.textContent = ''; mountDial(); };
          focus(check);
        }});
      } catch (e) { dial = null; }
      if (!dial) return false;
      const target = host.querySelector?.('[role="slider"],input,button');
      focus(target);
      return true;
    };
    dialog.scrollTop = 0;
    /* If the dial cannot be built after all, this shield is a typed problem of the same concept. */
    if (!mountDial() && run.typed(root.Variants?.make?.(r.id))) renderRound();
  }
  function renderRound() {
    if (!live()) return;
    root.VGReading?.resetZoom?.();
    stopDial();
    const round = run.index;
    if (run.round.kind === 'tune') { renderTune(round); return; }
    const v = run.round, q = byId.get(v.id);
    const method = q && root.VGMethods?.panel(root.REALM?.id, {id:q.id}) || '';
    view.innerHTML = `${arena(round)}
      <div class="mission-panel xp-problem"><p class="xp-setup">${mt(v.setup)}</p><p class="xp-ask" id="xp-ask"><b>${mt(v.prompt)}</b> <small>${mt(v.note)}</small></p>
      <div class="answer-grid"><div><label for="xp-answer">${mt(v.label)}</label>
      <input id="xp-answer" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="go" aria-describedby="xp-ask xp-result"></div></div>
      <div class="modal-actions"><button type="button" class="primary feel-check" id="xp-check">Break shield ${round+1}</button></div>
      <div id="xp-result" class="xp-result" role="status"></div></div>${method}`;
    const input = find('#xp-answer'), result = find('#xp-result'), check = find('#xp-check');
    dialog.scrollTop = 0;
    focus(input);
    let missed = false, assisted = false;
    const help = find('.mc-method');
    if (help) help.ontoggle = () => { if (help.open) assisted = true; };
    input.onkeydown = e => {
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); check.click(); }
    };
    input.oninput = () => {
      input.removeAttribute('aria-invalid');
      result.textContent = '';
      cls(result, 'xp-miss', false);
    };
    check.onclick = () => {
      if (round !== run.index || !live() || check.isConnected === false || run.lost) return;
      const guess = readNumber(input.value, value => root.Variants.check(v, value));
      const correct = run.answer(guess);
      if (correct === null) {
        result.textContent = 'Enter a number first.';
        focus(input);
        return;
      }
      if (!correct) {
        missed = true;
        input.setAttribute('aria-invalid','true');
        cls(result, 'xp-miss');
        hitBack(check, result);
        if (!run.lost) { focus(input); try { input.select?.(); } catch (e) { /* plain field */ } }
        if (method && !run.lost) result.textContent += ' The quick method below can help.';
        return;
      }
      onEvent?.(missed || assisted || help?.open ? 'hold' : 'hit',check);
      input.readOnly = true;
      input.onkeydown = null;
      breakShield(round, result, v.formula);
      afterBreak(check);
    };
  }
  renderRound();
}
const api = {restore, list, row, panel, mount, start, award, battle, name, HEARTS, SHIELDS};
root.VGExpedition = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
