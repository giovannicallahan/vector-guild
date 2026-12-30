/* The hidden reserve · a single interval in Sprig's greenhouse.
   The city uses invented water tokens. Its two measured flows are independent
   here. Real transpiration, uptake and turgor interact (OpenStax Biology 2e,
   §30.5). The reserve threshold is a property of this simulation alone. */
(function (w) {
  'use strict';
  const accepts = id => id === 'U05-P02-C01-T01';
  const start = 10, goal = 12, supply = 7, keep = 2;
  const air = ['Dry','Mild','Humid'], losses = [5,3,1];
  const inRange = (n,lo,hi) => Number.isInteger(n) && n >= lo && n <= hi;

  function balance(r) {
    if (!r || typeof r !== 'object' || Array.isArray(r) || Object.keys(r).length !== 3 ||
        !['feed','air','help'].every(k => Object.hasOwn(r,k)) ||
        !inRange(r.feed,1,supply) || !inRange(r.air,0,2) || !inRange(r.help,0,3)) return null;
    const inflow = r.feed, loss = losses[r.air], change = inflow-loss;
    const leaf = start+change, tank = supply-inflow;
    return { inflow, loss, change, leaf, tank, ok:leaf >= goal && tank >= keep };
  }

  const tokens = n => n + (n === 1 ? ' token' : ' tokens');
  function feedback(p) {
    if (p.ok) return 'The basil lifts its leaves. Water entering cells restores pressure against their walls (turgor). Sprig has enough left for the next bed.';
    const causes = [];
    if (p.leaf < goal) {
      const cause = p.change < 0 ? 'More water left as vapor than arrived.' :
        p.change === 0 ? 'Equal flows kept the low reserve unchanged.' :
        'The small gain only partly refilled the leaf.';
      causes.push(cause + ' The drooping leaf still needs ' + tokens(goal-p.leaf) + '.');
    } else causes.push('The leaf is firm.');
    if (p.tank < keep) {
      const retry = p.loss > supply-keep-(goal-start) ?
        'Reduce vapor loss so you can draw less.' : 'Try a smaller root feed at this humidity.';
      causes.push('The root feed took ' + tokens(keep-p.tank) + ' from the next bed’s share. ' + retry);
    }
    return causes.join(' ');
  }

  function verify(id,r) {
    const p = accepts(id) && balance(r);
    if (!p) return null;
    const aid = ['', ' Mira’s measurement hint.', ' Mira’s comparison hint.', ' Mira’s worked example.'][r.help];
    const summary = air[r.air] + ' air. Leaf water ' + start + ' + ' + p.inflow + ' in − ' +
      p.loss + ' out = ' + tokens(p.leaf) + '. Tank ' + supply + ' → ' + tokens(p.tank) + '. ';
    return { ok:p.ok, summary:summary + feedback(p) + aid };
  }

  // A propagation tent has an unreadable vapor meter. The second case
  // instead requires a fixed setting across several hotter intervals.
  function task(id,n = 0,advanced = false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n < 0) return null;
    n %= 10007;
    const q = (ask,number,why,clue,diagnosis) =>
      ({ ask, number, unit:'tokens', numericTolerance:0, why, clue, diagnosis });
    const first = 24+3*n%17, enters = 4+n%5, lost = 7+2*n%7;
    const last = first+enters-lost;
    if (!advanced) {
      const saved = 2+n%3, target = first+1+n%4, need = target-first+lost-saved;
      const scene = 'A cutting in a propagation tent starts with ' + first + ' water tokens in one leaf. ' +
        enters + ' enter through the stem. The leaf ends with ' + last + '. Only vapor leaves. The vapor meter is broken.';
      return { scene, questions:[
        q('How much water escaped as vapor?', lost,
          first + ' + ' + enters + ' − ' + last + ' = ' + tokens(lost) + ' left the leaf.',
          'Add the stem delivery to the starting store. How much of that total is missing?',
          { [first-last]:'That is the fall in storage alone. Water also entered.' }),
        q('Start again at ' + first + '. A cover cuts vapor loss by ' + tokens(saved) +
          '. What is the least stem delivery that gets the leaf to ' + target + '?', need,
          'The covered leaf loses ' + tokens(lost-saved) + '. Replace that water and add ' + tokens(target-first) +
          ' to the starting reserve. That takes ' + tokens(need) + '.',
          'First adjust the vapor reading. Then allow for the requested rise in storage.',
          { [lost-saved]:'Replacing the new loss only holds the starting level.',
            [need+saved]:'The cover keeps some water from escaping.' })
      ] };
    }
    const count = 2+n%3, hotLoss = 6+n%5, rise = 5+3*n%8;
    const target = last+rise, per = hotLoss+Math.ceil(rise/count), total = count*per;
    const scene = 'A rooftop vine’s leaf begins with ' + first + ' water tokens. During dawn ' +
      enters + ' enter and ' + lost + ' leave. Then come ' + count + ' hot intervals. In each one ' +
      hotLoss + ' escape and a pump delivers the same whole number of tokens. These are the only flows.';
    return { scene, questions:[
      q('What is the smallest pump delivery per hot interval to finish with at least ' + target + ' tokens?', per,
        'After dawn the store is ' + last + '. Each interval must replace ' + hotLoss + ' and cover a share of the ' +
        tokens(rise) + ' still needed. Round that share up to ' + Math.ceil(rise/count) + ' for a setting of ' + per + '.',
        'Find the reserve after dawn. Spread the remaining shortage across the hot intervals and account for vapor loss each time.',
        { [hotLoss]:'That setting only holds the level after dawn.',
          [hotLoss*count+rise]:'That is the total water needed across the hot intervals.' }),
      q('Using that minimum whole setting, how many tokens does the pump draw in all hot intervals together?', total,
        count + ' × ' + per + ' = ' + tokens(total) + ' drawn, including the water that escapes.',
        'Count one full pump delivery for every hot interval. Exclude dawn.',
        { [per]:'That supplies one hot interval.' })
    ] };
  }

  const hintLabels = ['Ask Mira','Next hint','Worked example','Hide help'];
  const hint = level => [
    '',
    'Mira · Trace the blue water up the stem and the gold vapor into the air. Which flow refills the leaf?',
    'Mira · Keep the root feed fixed and change only the humidity. Compare how much escapes and how much stays in the tank.',
    'Mira · Another bed starts at 8. Its roots deliver 4 and its leaves lose 2, so 8 + 4 − 2 = 10. From a tank of 9, the roots leave 9 − 4 = 5. Vapor came from the leaves, so count it only once.'
  ][level];

  const series = (n,fn) => Array.from({length:n},(_,i) => fn(i)).join('');
  // Each leaf pivots at its petiole. The blue and amber dots count the
  // deliveries and losses. All time-dependent effects are decorative.
  function blade(x,y,scale,side,base,bend,primary) {
    return `<g transform="translate(${x} ${y}) scale(${side*scale} ${scale}) rotate(${base})">
      <g class="rg-blade" style="--tilt:${bend}deg">
        <path d="M0 0Q11 -6 25 -5" stroke="#ace97c" stroke-width="6"/>
        <path d="M17 -5C39 -65 105 -51 146 -20C102 -20 61 53 17 -5Z" fill="${primary ? '#3b994b' : '#187854'}" stroke="${primary ? '#ecffae' : '#73da89'}" stroke-width="3"/>
        <path d="M19 -6C39 -62 104 -49 145 -20Q74 -34 19 -6" fill="${primary ? '#9ee85b' : '#58bc62'}"/>
        <path d="M18 -5Q74 -34 143 -20M43 -16L54 -35M62 -20L77 -39M84 -23L99 -35M41 -14L62 10M65 -20L88 -4M90 -23L110 -14" stroke="${primary ? '#efffc3' : '#a0e98a'}" stroke-width="2.8" fill="none"/>
      </g></g>`;
  }

  function glasshouse(p,humidity,after) {
    const leaf = after ? p.leaf : start, tank = after ? p.tank : supply;
    const bend = leaf >= goal ? -31 : Math.min(26,(start-leaf)*10);
    const description = 'Basil ' + (leaf >= goal ? 'upright' : 'drooping') + '. ' +
      tokens(leaf) + ' in the leaf and ' + tokens(tank) + ' in the tank. Blue stream up the stem, ' +
      p.inflow + ' in. Gold vapor from the leaf, ' + p.loss + ' out.';
    const roots = series(7,i => {
      const spread = (i-3)*28;
      return `<path d="M0 0 Q${spread*.22} 20 ${spread*.7} 33 T${spread} ${72-Math.abs(i-3)*7} m${-spread*.3} ${-39+Math.abs(i-3)*7}l${i%2 ? 13 : -13} 15"/>`;
    });
    return `<svg viewBox="0 0 560 334" focusable="false" role="img" aria-label="${description}" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g stroke="#aae6fe" opacity=".22" stroke-width="4">
        <path d="M-15 182Q280 -188 575 182 M-18 220Q280 -130 578 220M96 0L127 246M460 0L415 246"/>
      </g>
      <g stroke="#d8faff" stroke-width="6" opacity=".52">
        ${series(humidity*4,i => `<path d="M${48+(i*109)%450} ${24+i*17%96}h${18+i*8%22}"/>`)}
      </g>
      <path d="M0 250H560V334H0Z" fill="#0d2538"/>
      <path d="M0 250H560M0 324H560" stroke="#406076" stroke-width="5"/>
      <ellipse cx="270" cy="316" rx="157" ry="11" fill="#04121b"/>
      <path d="M140 229H400L383 312H157Z" fill="#362331" stroke="#cd8d62" stroke-width="4"/>
      ${series(31,i => `<ellipse cx="${168+i*67%206}" cy="${238+i*41%64}" rx="${3+i%5}" ry="2.6" fill="#8b5c48"/>`)}
      <g transform="translate(270 231)" stroke="#ffd8a0" stroke-width="3">${roots}</g>
      <path d="M138 226H402" stroke="#feaf65" stroke-width="11"/>
      <path d="M141 223H398" stroke="#ffe5a5" stroke-width="3"/>
      <path d="M270 226Q274 171 263 142T275 64" stroke="#1b6d47" stroke-width="18"/>
      <path d="M267 225Q271 171 260 142T272 64" stroke="#94d964" stroke-width="7"/>
      ${blade(269,88,.49,-1,-18,bend,false)}
      ${blade(269,82,.45,1,-7,bend,false)}
      ${blade(267,157,.87,-1,12,bend,false)}
      ${blade(268,175,.56,1,15,bend,false)}
      ${blade(263,121,1.08,1,22,bend,true)}
      <g transform="translate(31 270)">
        <rect x="-6" y="-144" width="86" height="155" rx="16" fill="#082339" stroke="#a8d5ea" stroke-width="4"/>
        <g class="rg-water" style="--water:${tank/supply}">
          <rect y="-126" width="74" height="126" rx="6" fill="#238dc4"/>
          <path d="M3 -124Q17 -131 33 -124T71 -124" stroke="#87faff" stroke-width="6"/>
          <path d="M53 -116V-10" stroke="#a9ecfb" stroke-width="7" opacity=".4"/>
        </g>
        ${series(supply,i => `<path d="M0 -${18*(i+1)}h${i===keep-1 ? 74 : 17}" stroke="${i===keep-1 ? '#ffcf78' : '#def8ff'}" stroke-width="3"/>`)}
        <rect x="-7" y="-153" width="88" height="14" rx="6" fill="#92bed6"/>
        <rect x="-7" y="6" width="88" height="13" rx="6" fill="#7093b4"/>
      </g>
      <g stroke="#71eaff" stroke-width="5">
        <path d="M112 264H235 Q270 264 270 228V171l-9 13M270 171l9 13"/>
        ${series(p.inflow,i => `<circle cx="${128+i*16}" cy="264" r="6" fill="#befdff" stroke="#133c55" stroke-width="2"/>`)}
      </g>
      <g stroke="#ffcb75" stroke-width="4">
        <path d="M436 160Q490 141 509 50l-14 13M509 50l7 17" stroke-dasharray="9 7"/>
        ${series(p.loss,i => `<circle cx="${439+i*17}" cy="${180-i*10-i*i*3}" r="6.2" fill="#ffe296" stroke="#613f32" stroke-width="2"/>`)}
      </g>
    </svg>`;
  }

  function mount(el,id,{saved = [],onRun} = {}) {
    if (!accepts(id)) return () => {};
    const history = saved.filter(balance);
    let draft = history.at(-1) || {feed:3,air:0,help:0};
    let done = !!history.length, replay = false, level = 0;
    el.innerHTML = `<section class="rg-bay" aria-label="Sprig’s basil greenhouse">
      <div class="rg-grid">
        <div class="py-scene rg-window">
          <div class="rg-head"><strong>Leaf water</strong><span class="rg-when"></span></div>
          <div class="rg-art"></div>
          <div class="rg-readings">
            <span>Tank<b></b></span><span>Leaf<b></b></span><span>Vapor loss<b></b></span>
          </div>
          <div class="rg-feedback" role="status" aria-atomic="true"></div>
        </div>
        <div class="py-panel py-controls rg-panel">
          <h2>Lift the drooping basil</h2>
          <p>Raise the leaf from ${start} to at least ${goal} water tokens in one shift. Leave at least ${keep} of Sprig’s ${supply} tank tokens for the next bed.</p>
          <div class="rg-feed" role="group" aria-label="Water from the tank through the stem">
            <strong>Root feed</strong>
            <div><button type="button" data-root="minus" aria-label="Decrease root feed by one token">−</button>
            <output aria-label="Tokens delivered to the leaf"></output>
            <button type="button" data-root="plus" aria-label="Increase root feed by one token">+</button></div>
          </div>
          <div class="rg-air" role="group" aria-label="Air humidity and water lost as vapor">
            <strong>Air around the leaf</strong>
            <div>${air.map((label,i) => `<button type="button" data-root="${label.toLowerCase()}">${label}<span>${losses[i]} out</span></button>`).join('')}</div>
          </div>
          <button class="py-main" type="button" data-root="run">Run one shift</button>
          <div class="rg-tools">
            <button type="button" data-root="hint"></button>
            <details><summary>Model limits</summary>
              <p>Each token stands for the same amount of water. All water drawn reaches this leaf through the stem’s xylem. Only vapor leaves the leaf. This is transpiration.</p>
              <p>Here the air sets vapor loss and the leaf lifts at ${goal}. In real plants, uptake can lag and leaf pores can close. Droop alone cannot tell us why a plant is wilting.</p>
            </details>
          </div>
          <div class="rg-hint" role="status"></div>
        </div>
        <div class="py-report py-controls rg-log" hidden>
          <div class="rg-tools">
            <label>Past shifts<select data-root="compare"></select></label>
            <button type="button" data-root="replay">Replay</button>
          </div>
          <div class="rg-past" aria-live="polite"></div>
          <div class="rg-delta"></div>
        </div>
      </div>
    </section>`;

    const root = el.firstElementChild, $ = sel => root.querySelector(sel);
    const button = key => $('[data-root="'+key+'"]'), select = button('compare');
    const reference = () => history[Number(select.value)];
    const lock = (key,yes) => button(key).setAttribute('aria-disabled',String(yes));
    function addOption(r,i) {
      const option = document.createElement('option');
      option.value = String(i);
      option.textContent = 'Shift ' + (i+1) + (balance(r).ok ? ' · rescued' : ' · short');
      select.prepend(option);
    }
    function compare() {
      const previous = reference();
      $('.rg-log').hidden = !previous;
      if (!previous) return;
      const same = done && previous === history.at(-1);
      $('.rg-past').textContent = replay || same ? '' : verify(id,previous).summary;
      const current = balance(draft), past = balance(previous);
      const diff = n => n > 0 ? '+'+n : String(n);
      $('.rg-delta').textContent = replay ? 'Replay only. Your settings are safe.' :
        done && !same ? 'Change from that shift in tokens · Leaf ' +
        diff(current.leaf-past.leaf) + ' · Tank ' + diff(current.tank-past.tank) : '';
    }
    function draw(animate = false) {
      // A hint opened after a run belongs only to the next draft.
      const r = replay ? reference() : done ? history.at(-1) : draft;
      const p = balance(r), after = done || replay;
      root.dataset.phase = after ? p.ok ? 'rescued' : 'short' : 'ready';
      root.dataset.replay = String(replay);
      const prefix = replay ? 'Replay · ' : '';
      $('.rg-when').textContent = prefix + (after ? 'After one shift' : 'Before the shift');
      const art = $('.rg-art');
      art.classList.toggle('rg-play',animate);
      art.innerHTML = glasshouse(p,r.air,after) + '<span class="rg-sprig" aria-hidden="true"></span>';
      const readings = [after ? supply+' → '+tokens(p.tank) : tokens(supply),
                        after ? start+' → '+tokens(p.leaf) : tokens(start), tokens(p.loss)];
      root.querySelectorAll('.rg-readings b').forEach((b,i) => { b.textContent = readings[i]; });
      $('.rg-feedback').textContent = after ? prefix + verify(id,r).summary :
        'Blue water rises through the stem. Gold dots show vapor escaping. Will the leaf gain enough water in ' +
        air[r.air].toLowerCase() + ' air?';
      $('output').textContent = p.inflow + ' in';
      air.forEach((label,i) => {
        const key = label.toLowerCase();
        button(key).setAttribute('aria-pressed',String(i === r.air));
        lock(key,replay);
      });
      lock('minus',replay || r.feed <= 1);
      lock('plus',replay || r.feed >= supply);
      lock('run',replay);
      lock('hint',replay);
      select.disabled = replay;
      button('replay').textContent = replay ? 'Back to my plan' : 'Replay';
      button('hint').textContent = hintLabels[replay ? 0 : level];
      $('.rg-hint').textContent = hint(replay ? 0 : level);
      compare();
    }
    function click(e) {
      const item = e.target.closest('button[data-root]');
      if (!item || item.getAttribute('aria-disabled') === 'true') return;
      const key = item.dataset.root;
      if (key === 'replay' && reference()) {
        replay = !replay;
        draw(replay);
        (replay ? $('.rg-window') : $('.rg-panel')).scrollIntoView({block:'nearest'});
        return;
      }
      if (replay) return;
      if (key === 'hint') {
        level = (level+1)%4;
        draft = { ...draft, help:Math.max(draft.help,level) };
        button('hint').textContent = hintLabels[level];
        $('.rg-hint').textContent = hint(level);
        return;
      }
      if (key === 'run') {
        history.push(draft);
        done = true;
        addOption(draft,history.length-1);
        select.value = String(Math.max(0,history.length-2));
        draw(true);
        $('.rg-window').scrollIntoView({block:'nearest'});
        onRun(draft);
        return;
      }
      const i = air.findIndex(name => name.toLowerCase() === key);
      if (i === draft.air) return;
      const next = i >= 0 ? { ...draft, air:i } : { ...draft, feed:draft.feed+(key === 'plus' ? 1 : -1) };
      if (!balance(next)) return;
      if (done) select.value = String(history.length-1);
      done = false;
      draft = next;
      draw();
    }

    // Recreate the same comparison choices without replaying a saved run.
    history.forEach(addOption);
    if (history.length) select.value = String(Math.max(0,history.length-2));
    draw();
    root.addEventListener('click',click);
    select.addEventListener('change',compare);
    return () => {
      root.removeEventListener('click',click);
      select.removeEventListener('change',compare);
      root.remove();
    };
  }

  const api = Object.freeze({accepts,balance,verify,task,mount});
  w.RootMission = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
