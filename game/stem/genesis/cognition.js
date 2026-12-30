/* One lamp, two searches. Original fixed simulations, not participant data.
   On testing visual search models beyond mean response time, see Wolfe,
   Palmer & Horowitz (2010), https://pubmed.ncbi.nlm.nih.gov/19895828/
   Counts and shape: https://www.itl.nist.gov/div898/handbook/eda/section3/eda33e.htm
   The radio, bounded count error and lamp rule belong to this exercise. */
(function (w) {
  'use strict';
  const accepts = id => id === 'path-cognition';
  const times = [350,400,450,500,550,600,650];
  const sweep = [500,450,550,400,500,550,450,500,600,450,550,500];
  const recheck = [400,600,350,650,550,400,600,450,350,650,400,600];
  // The remote search uses one of the same sets in a new order. Its lamp
  // reading is exact on this run. A reliable design must cover every error.
  const remote = [650,400,350,600,450,400,600,550,650,400,600,350];
  const mean = log => log.reduce((a,b) => a+b,0)/log.length;
  const frequency = (log,time) => log.filter(t => t===time).length;
  const all = (1<<times.length)-1;
  const bounded = (n,low,high) => Number.isInteger(n) && n>=low && n<=high;
  function valid(r) {
    return !!r && typeof r==='object' && !Array.isArray(r) && Object.keys(r).length===3 &&
      ['mask','threshold','help'].every(k=>Object.hasOwn(r,k)) &&
      bounded(r.mask,0,all) && bounded(r.threshold,1,sweep.length) && bounded(r.help,0,3);
  }

  function measure(r) {
    if (!valid(r)) return null;
    const selected = times.filter((_,i)=>r.mask & (1<<i));
    const hits = log => log.filter(t=>selected.includes(t)).length;
    function predict(log) {
      const count = hits(log), low = Math.max(0,count-1), high = Math.min(log.length,count+1);
      const lamp = low>=r.threshold ? 'on' : high<r.threshold ? 'off' : 'either';
      return {count,low,high,lamp};
    }
    const a = predict(sweep), b = predict(recheck);
    const ok = a.lamp!=='either' && b.lamp!=='either' && a.lamp!==b.lamp;
    return { selected, a, b, ok, signal:hits(remote)>=r.threshold ? 'on' : 'off' };
  }

  const band = p => p.low+'–'+p.high;
  const setting = p => p.selected.length===times.length ? 'All times' : !p.selected.length ? 'No times' :
    p.selected.join(', ')+' ms';
  function diagnosis(r,p) {
    if (p.ok) {
      const match = p.a.lamp===p.signal ? 'Sweep' : 'Recheck';
      return 'Mira’s lamp is '+p.signal+'. Only '+match+' fits that signal. The shared '+mean(sweep)+' ms mean hid the difference in timing.';
    }
    if (!r.mask) return 'The counter ignores every search. Select a time with different stacks.';
    if (r.mask===all) return 'Counting every time gives both models 12. Try isolating a peak or the two ends.';
    if (p.a.count===p.b.count) return 'Your rows add to the same count. Change one row where the stacks differ.';
    const [less,more] = p.a.count<p.b.count ? [p.a,p.b] : [p.b,p.a];
    if (less.high>=more.low) return 'Both counters could read '+more.low+'. No lamp setting can separate these rows reliably. Widen the gap between the counts.';
    if (r.threshold<=less.high) return 'Both models can light the lamp. Even the smaller count can read '+less.high+'. Raise the setting.';
    return 'Both models can leave the lamp dark. Even the larger count can read '+more.low+'. Lower the setting.';
  }
  function verify(id,r) {
    const p = accepts(id) && measure(r);
    if (!p) return null;
    const aid = ['', ' Mira’s measurement hint.', ' Mira’s comparison hint.', ' Mira’s worked example.'][r.help];
    const display = q => q.count+' ('+band(q)+', '+q.lamp+')';
    return {ok:p.ok,summary:setting(p)+' · Lamp at '+r.threshold+'. Sweep '+display(p.a)+
      ' · Recheck '+display(p.b)+'. '+diagnosis(r,p)+aid};
  }

  // Alternate counting the extremes and counting the middle. In the report
  // each early deviation is twice as large as each late one. In the defense
  // the two ends are symmetric and the receiver has an error budget.
  function task(id,n=0,advanced=false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n<0) return null;
    n %= 10000;
    const q = (ask,number,unit,why,clue,diagnosis) =>
      ({ask,number,unit,why,clue,diagnosis,numericTolerance:0});
    const middle = advanced ? 600+10*(n%17) : 500+10*(n%13), step = 100+10*(n%4);
    const early = middle-step*(advanced ? 1 : 2), late = middle+step;
    const a = 2+n%3, b = a+(advanced ? 6+n%4 : 3+n%2);
    const size = advanced ? 2*b+8+2*(n%5) : 3*b+5+n%4;
    const row = k => advanced ? [k,size-2*k,k] : [k,size-3*k,2*k];
    const center = advanced ? n%2===0 : n%2===1;
    const read = k => center ? row(k)[1] : row(k)[0]+row(k)[2];
    const [dim,bright] = center ? ['Recheck','Sweep'] : ['Sweep','Recheck'];
    const low = Math.min(read(a),read(b)), high = Math.max(read(a),read(b)), diff = high-low;
    const error = advanced ? 2+n%3 : 0;
    const intro = advanced ? 'A reviewer tests a new dock scanner.' : 'A cargo crew tests a label finder.';
    const counts = ([x,y,z]) => x+', '+y+' and '+z;
    const scene = intro+' Each model predicts '+size+' simulated decisions. At '+early+', '+middle+' and '+late+
      ' ms, Sweep predicts '+counts(row(a))+' decisions in that order. Recheck predicts '+
      counts(row(b))+'. Count '+(center ? 'only '+middle+' ms' : 'both outer times together')+
      '. The counter '+(advanced ? 'can read up to '+error+' too high or too low' : 'is exact')+
      '. The lamp turns on when the reading meets or exceeds its whole number setting.';
    if (!advanced) return {scene,questions:[
      q('What mean time do both models predict across all decisions?',middle,'ms',
        'One '+early+' ms decision balances two at '+late+' ms. The remaining decisions take '+middle+' ms, so the mean stays there.',
        'Multiply each time by its frequency. Divide the sum by the total decisions in one model.',
        {[middle*size]:'That is the total time. The mean is the time per decision.'}),
      q('How many more decisions does the counter register for '+bright+' than for '+dim+'?',diff,'decisions',
        bright+' gives '+high+' hits and '+dim+' gives '+low+'. The difference is '+diff+'.',
        'Apply the same time filter to each model before comparing their counts.',
        {0:'The total number of searches is the same. Check which times the counter keeps.'}),
      q('What is the lowest lamp setting that lights only for '+bright+'?',low+1,'hits',
        dim+' gives '+low+'. Move one count higher to '+(low+1)+'. '+bright+' still reaches this setting.',
        'The lamp must stay dark for the smaller count. Equality turns it on.',
        {[low]:'At equality even the smaller count lights the lamp.',[high]:'This works, but a lower setting also works.'})
    ]};
    const min = low+error+1, max = high-error, tolerance = diff/2-1;
    return {scene,questions:[
      q('What is the lowest setting guaranteed to keep '+dim+' dark?',min,'hits',
        dim+' gives '+low+' hits. A high reading can reach '+(min-1)+'. The first safe setting is '+min+'.',
        'Use the highest possible reading for the smaller count. The lamp lights even at equality.',
        {[low+1]:'That works with an exact counter. Allow for an overcount.',[min-1]:'A reading equal to the setting turns the lamp on.'}),
      q('What is the highest setting guaranteed to light for '+bright+'?',max,'hits',
        bright+' gives '+high+' hits. Even the lowest reading, '+high+' − '+error+' = '+max+', must light the lamp.',
        'The larger count can read low. Find the last setting it still reaches.',
        {[high]:'A low reading could miss that setting.',[max-1]:'This leaves an extra count of safety. Equality also lights the lamp.'}),
      q('Suppose you can retune the lamp. What is the largest whole error in either direction that still lets one setting distinguish both models every time?',tolerance,'hits',
        'The counts differ by '+diff+'. An error of '+(tolerance+1)+' in each direction lets both read '+(low+tolerance+1)+
        '. With '+tolerance+' they stay apart, so a setting of '+(low+tolerance+1)+' works.',
        'Increase the error for both models. Stop just before their possible readings overlap.',
        {[tolerance+1]:'At this error the ranges touch. The same reading could come from either model.',
         [diff-1]:'The small count can read high and the large count can read low. Allow for both.'})
    ]};
  }

  const hints = [
    '',
    'Mira · Each dot or diamond is one decision. Compare the stacks at the same time. Which times have more diamonds than dots?',
    'Mira · Count just the middle or just the ends. Look at the two ranges. Can the lower range stay dark while the higher one lights up?',
    'Mira · On another chart, 8 of 10 searches in one model and 3 in the other took 700 ms. Counting only that row gives ranges of 7–9 and 2–4. A setting of 5 keeps the second lamp dark and the first lit even with one counting error.'
  ];
  const hintLabels = ['Ask Mira','Next hint','Worked example','Hide help'];
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');

  // The dot plot is the input surface. Each row is a full-width button.
  function timeRow(time) {
    const a = frequency(sweep,time), b = frequency(recheck,time);
    const marks = n => repeat(n,()=>'<i></i>');
    return `<button type="button" data-cog="${time}" aria-label="${time} ms. Sweep ${a}, Recheck ${b}. Count this time">
      <span class="cg-dots">${a}${marks(a)}</span><b>${time}</b><span class="cg-diamonds">${marks(b)}${b}</span></button>`;
  }

  // A pair of tracking dishes and their test lamps. Rings and broken rays
  // identify an uncertain reading even without color or motion.
  function receiver(p,after) {
    function lamp(x,state,color) {
      const lit = after && state!=='off', unsure = state==='either';
      return `<g transform="translate(${x} 82)">
        <ellipse cy="32" rx="58" ry="7" fill="#051022"/>
        <path d="M-37 26L-28 10H28L37 26V31H-37Z" fill="#294969" stroke="#95bad4" stroke-width="2.5"/>
        <path d="M-28 24H28M-21 17H21" stroke="#101f39" stroke-width="4"/>
        <path d="M-52 -14Q-48 26 0 18Q48 26 52 -14Z" fill="#4f7ea2"/>
        <ellipse cy="-14" rx="52" ry="13" fill="#0a263b" stroke="#aed9f4" stroke-width="3.5"/>
        <path d="M-41 -13L0 -30L41 -13M0 -9V-27" fill="none" stroke="#80a9c9" stroke-width="3"/>
        <g transform="translate(0 -33)" stroke="${color}">
          ${lit ? `<g class="cg-rays" fill="none" stroke-width="3" ${unsure ? 'stroke-dasharray="4 5"' : ''}>
            <circle r="22" stroke-width="2"/>${repeat(7,i=>`<path transform="rotate(${i*30-90})" d="M0 -27V-39"/>`)}
          </g>` : ''}
          <circle r="14" fill="${lit && !unsure ? color : '#0e203e'}" stroke-width="4"/>
          ${lit && unsure ? `<path d="M0 -12A12 12 0 0 0 0 12Z" fill="${color}"/>` : ''}
          <circle cx="-4" cy="-5" r="3" fill="#fff" stroke="none"/>
        </g>
      </g>`;
    }
    return `<svg aria-hidden="true" focusable="false" viewBox="0 0 480 126" stroke-linecap="round" stroke-linejoin="round">
      ${repeat(43,i=>`<circle cx="${(i*157+9)%478}" cy="${(i*i*9+12)%77}" r="${i%3*.52+.6}" fill="#d5e8ff" opacity=".64"/>`)}
      <circle cx="240" cy="42" r="25" fill="#9abfee"/><circle cx="230" cy="35" r="23" fill="#405e99"/>
      <ellipse cx="240" cy="42" rx="44" ry="7" transform="rotate(-18 240 42)" stroke="#ffdeb2" stroke-width="2" fill="none"/>
      <path d="M0 83L48 46L83 89L160 73L218 89L259 71L328 83L444 38L480 73V126H0Z" fill="#3c5382"/>
      <path d="M0 79L41 70L71 85L166 84L211 99L307 75L390 84L480 56V126H0Z" fill="#21385a"/>
      <path d="M0 98Q136 77 240 102T480 90V126H0Z" fill="#102842"/>
      <path d="M0 99Q136 78 240 103T480 91" fill="none" stroke="#5c8db6" stroke-width="2"/>
      ${lamp(120,p.a.lamp,'#78f7e8')}${lamp(360,p.b.lamp,'#ffcd79')}
    </svg>`;
  }

  function mount(el,id,{saved=[],onRun}={}) {
    if (!accepts(id)) return () => {};
    const history = saved.filter(valid).map(r=>({...r}));
    let draft = history.at(-1) || {mask:all,threshold:6,help:0};
    let done = !!history.length, replay = false, level = 0;
    el.innerHTML = `<section class="cg-bay" aria-label="Mira’s star finder">
      <div class="cg-grid">
        <div class="py-scene py-controls cg-chart">
          <div class="cg-intro">
            <h2>One lamp, two searches</h2>
            <p>Mira’s star finder sends one signal, light or dark. Help her tell a steady <strong>Sweep</strong> from a <strong>Recheck</strong> strategy with quick finds and second looks.</p>
          </div>
          <div class="cg-stats"><b>${sweep.length} searches each</b><span>Both average ${mean(sweep)} ms</span></div>
          <div class="cg-key" aria-hidden="true"><span>Sweep</span><b>ms</b><span>Recheck</span></div>
          <div class="cg-rows" role="group" aria-label="Select times to count. Each mark represents one simulated decision.">
            ${times.map(timeRow).join('')}
          </div>
          <div class="cg-tools">
            <span>Tap rows to count those times.</span>
            <div><button type="button" data-cog="all">All</button><button type="button" data-cog="clear">Clear</button></div>
          </div>
        </div>
        <div class="py-scene py-controls cg-console">
          <div class="cg-strip"><b>Test lamps</b><span class="cg-stage"></span></div>
          <div class="cg-sky"></div>
          <div class="cg-readings" role="status" aria-atomic="true">
            <div><b>Sweep</b><span></span><strong></strong></div>
            <div><b>Recheck</b><span></span><strong></strong></div>
          </div>
          <div class="cg-controls">
            <p>Make one lamp stay on and the other stay off, even if the count is off by one. Each range shows the possible readings.</p>
            <div class="cg-dial" role="group" aria-label="Lamp turns on at this many hits or more">
              <b>Light at or above</b>
              <div><button type="button" data-cog="minus" aria-label="Lower lamp setting by one hit">−</button>
                <output aria-label="Lamp setting"></output>
                <button type="button" data-cog="plus" aria-label="Raise lamp setting by one hit">+</button></div>
            </div>
            <button type="button" class="py-main" data-cog="run">Test both models</button>
            <div class="cg-feedback" role="status" aria-atomic="true"></div>
            <div class="cg-tools">
              <button type="button" data-cog="hint"></button>
              <details><summary>Model limits</summary>
                <p>One mark is one simulated search. A selected mark counts as one hit. The counter can add or lose one hit, within 0 to ${sweep.length}.</p>
                <p>The remote finder repeats one of these two sets of times in a new order. Its lamp sends just one signal. Other strategies could produce the same times in a real search.</p>
              </details>
            </div>
            <div class="cg-hint" role="status"></div>
          </div>
        </div>
        <div class="py-report py-controls cg-log" hidden>
          <div class="cg-tools">
            <label>Compare <select data-cog="compare"></select></label>
            <button type="button" data-cog="replay">Replay</button>
          </div>
          <div class="cg-past" aria-live="polite"></div>
          <div class="cg-delta"></div>
        </div>
      </div>
    </section>`;
    const root = el.firstElementChild, $ = query => root.querySelector(query);
    const control = key => $('[data-cog="'+key+'"]');
    const disable = (key,value) => control(key).setAttribute('aria-disabled',String(value));
    const select = control('compare'), reference = () => history[Number(select.value)];
    function add(r,i) {
      const option = el.ownerDocument.createElement('option');
      option.value = String(i);
      option.textContent = 'Test '+(i+1)+(measure(r).ok ? ' · clear' : ' · unclear');
      select.prepend(option);
    }
    function compare() {
      const previous = reference();
      $('.cg-log').hidden = !previous;
      if (!previous) return;
      const current = measure(draft), past = measure(previous);
      const diff = n => (n>0 ? '+' : '')+n;
      const same = done && previous===history.at(-1);
      $('.cg-past').textContent = replay ? 'Replay only. Your current settings are safe.' :
        same ? '' : verify(id,previous).summary;
      $('.cg-delta').textContent = replay || same ? '' :
        'Change from that test · Sweep '+diff(current.a.count-past.a.count)+
        ' · Recheck '+diff(current.b.count-past.b.count)+' · Lamp setting '+diff(draft.threshold-previous.threshold);
    }
    function showHint() {
      control('hint').textContent = hintLabels[replay ? 0 : level];
      $('.cg-hint').textContent = hints[replay ? 0 : level];
    }
    function draw() {
      const r = replay ? reference() : done ? history.at(-1) : draft;
      const p = measure(r), after = done || replay;
      root.dataset.phase = after ? p.ok ? 'clear' : 'unclear' : 'ready';
      root.dataset.replay = String(replay);
      times.forEach((time,i)=>{
        control(time).setAttribute('aria-pressed',String(!!(r.mask & (1<<i))));
        disable(time,replay);
      });
      disable('all',replay || r.mask===all);
      disable('clear',replay || !r.mask);
      disable('minus',replay || r.threshold===1);
      disable('plus',replay || r.threshold===sweep.length);
      disable('run',replay);
      disable('hint',replay);
      select.disabled = replay;
      control('replay').textContent = replay ? 'Back to my plan' : 'Replay';
      $('output').textContent = r.threshold+(r.threshold===1 ? ' hit' : ' hits');
      $('.cg-stage').textContent = replay ? 'Replay' : done ? 'Test '+history.length : 'Forecast';
      $('.cg-sky').innerHTML = receiver(p,after);
      root.querySelectorAll('.cg-readings div').forEach((node,i)=>{
        const q = i ? p.b : p.a;
        node.querySelector('span').textContent = q.count+(q.count===1 ? ' hit' : ' hits');
        node.querySelector('strong').textContent = band(q)+(after ? ' · '+q.lamp : '');
      });
      $('.cg-feedback').textContent = after ? (replay ? 'Replay · ' : '')+diagnosis(r,p) : '';
      showHint();
      compare();
    }
    function click(event) {
      const button = event.target.closest('button[data-cog]');
      if (!button || button.getAttribute('aria-disabled')==='true') return;
      const key = button.dataset.cog;
      if (key==='replay' && reference()) {
        replay = !replay;
        draw();
        $('.cg-console').scrollIntoView({block:'nearest'});
        return;
      }
      if (replay) return;
      if (key==='hint') {
        level = (level+1)%hints.length;
        draft = {...draft,help:Math.max(level,draft.help)};
        showHint();
        return;
      }
      if (key==='run') {
        if (onRun?.({...draft})===false || !root.parentNode) return;
        history.push(draft);
        add(draft,history.length-1);
        select.value = String(Math.max(0,history.length-2));
        done = true;
        draw();
        $('.cg-feedback').scrollIntoView({block:'nearest'});
        return;
      }
      const i = times.indexOf(Number(key));
      const next = {...draft};
      if (i>=0) next.mask ^= 1<<i;
      else if (key==='all' || key==='clear') next.mask = key==='all' ? all : 0;
      else if (key==='minus' || key==='plus') next.threshold += key==='plus' ? 1 : -1;
      else return;
      if (!valid(next)) return;
      if (done) select.value = String(history.length-1);
      done = false;
      draft = next;
      draw();
    }
    history.forEach(add);
    if (history.length) select.value = String(Math.max(0,history.length-2));
    draw();
    w.MiraViews?.draft?.(el,()=>done ? null : {draft},state=>{
      if (!measure(state.draft)) return;
      draft = state.draft; done = false;
      draw();
    });
    root.addEventListener('click',click);
    select.addEventListener('change',compare);
    return () => {
      root.removeEventListener('click',click);
      select.removeEventListener('change',compare);
      root.remove();
    };
  }

  const api = Object.freeze({accepts,measure,verify,task,mount});
  w.CognitionMission = api;
  if (typeof module!=='undefined' && module.exports) module.exports = api;
})(typeof window==='undefined' ? globalThis : window);
