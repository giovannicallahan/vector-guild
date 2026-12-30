/* Synthetic two-choice experiment. Ho et al. (2012) motivate the question,
   and Ratcliff & Smith (2004) describe sequential sampling. These invented
   traces are neither study data nor a fit to any participant.
   https://pubmed.ncbi.nlm.nih.gov/22674274/
   https://pmc.ncbi.nlm.nih.gov/articles/PMC1440925/ */
(function(w) {
  'use strict';
  const accepts = id => id === 'U08-P03-C01-T02';
  const start = Object.freeze({lead:3,gate:300,trial:7,help:0});
  const rules = {lead:[2,6,1],gate:[300,500,20],trial:[1,20,1],help:[0,3,1]};
  const signed = n => n < 0 ? '−'+(-n) : n > 0 ? '+'+n : '0';
  const side = n => n > 0 ? 'right' : n < 0 ? 'left' : 'none';
  const ms = n => (Number.isInteger(n) ? String(n) : '≈'+n.toFixed(1))+' ms';

  // One signal per cue, shared by all settings. Positive values favor right.
  // An early misleading burst in trial 7 resolves. On 10 and 18 the evidence
  // stays misleading. Trial 20 never reaches a six-point lead.
  const onset = [420,380,460,400,440,360,360,480,340,340,500,360,480,420,380,460,400,400,440,420];
  const cue = [1,-1,1,1,-1,-1,1,-1,1,-1,1,1,-1,-1,1,-1,-1,1,-1,1];
  const noise = [0,1,0,0,-1,0,1,1,0,-1,-1,0,1];
  function sample(trial,t) {
    if (t < 100) return 0;
    if (trial === 7 && t >= 300) return [-1,-2,-2,-3,-1,1,2,3,4,5,5][(t-300)/20] ?? 6;
    const dt = t-onset[trial-1], target = cue[trial-1];
    if ((trial === 8 || trial === 14) && t >= 300 && t < 340) return -2*target;
    if (dt < -40) return noise[(trial*3+t/20)%noise.length];
    const drift = trial === 10 || trial === 18 ? -target : target;
    const strength = dt < 0 ? 2 : dt < (trial%2 ? 20 : 40) ? 3 : dt < 60 ? 4 :
      dt < 100 || trial === 20 ? 5 : 6;
    return drift*strength;
  }
  const traces = cue.map((_,i) => Object.freeze(Array.from({length:33},(_,j) => sample(i+1,j*20))));
  function measure(r) {
    if (!r || typeof r !== 'object' || Array.isArray(r) || Object.keys(r).length !== 4 ||
        !Object.entries(rules).every(([key,[min,max,step]]) => Object.hasOwn(r,key) &&
        Number.isInteger(r[key]) && r[key] >= min && r[key] <= max && (r[key]-min)%step === 0)) return null;
    const trials = traces.map((values,i) => {
      const j = values.findIndex((n,k) => k*20 >= r.gate && Math.abs(n) >= r.lead);
      const choice = j === -1 ? 0 : Math.sign(values[j]);
      return {trial:i+1,cue:cue[i],values,choice,time:j === -1 ? null : j*20,correct:choice === cue[i]};
    });
    const hits = trials.filter(t => t.correct);
    const count = hits.length, sum = hits.reduce((s,t) => s+t.time,0);
    const missed = trials.filter(t => !t.choice).length;
    return {trials,count,sum,missed,wrong:trials.length-count-missed,
      mean:sum/count,accuracy:100*count/trials.length,ok:count >= 18 && sum <= 450*count};
  }
  const baseline = measure({...start,lead:5});
  const score = p => `${p.count}/20 correct (${p.accuracy}%). Correct mean ${ms(p.mean)}.`;
  const outcome = p => p.ok ? 'The relay meets both targets.' : 'The relay stays on the old rule.';
  function verify(id,r) {
    const p = accepts(id) && measure(r);
    if (!p) return null;
    const hint = ['',' Mira’s first hint.',' Mira’s second hint.',' Mira’s worked example.'][r.help];
    return {ok:p.ok,summary:`Lead ${r.lead} from ${r.gate} ms. ${score(p)} ${p.wrong} wrong, ${p.missed} missed. ${outcome(p)}${hint}`};
  }
  function feedback(p) {
    const diff = p.mean-baseline.mean;
    const contrast = diff ? `${ms(Math.abs(diff))} ${diff > 0 ? 'slower' : 'faster'} on correct trials` : 'Same correct mean';
    const change = `${contrast}, ${signed(p.accuracy-baseline.accuracy)} percentage points in accuracy.`;
    const why = [];
    if (p.missed) why.push('Some traces never reach the required lead before recording ends.');
    if (p.count < 18) why.push('Too few correct. Check where an error crosses a line and whether its signal later reverses.');
    if (p.sum > 450*p.count) why.push('Correct choices are too slow. Check which line or start time delays them.');
    return [outcome(p),change,...why].join(' ');
  }
  const hints = ['',
    'Mira · Look at a wrong choice. The first eligible sample decides the response. Does the signal still point that way later?',
    'Mira · Hold the lead fixed and delay the start. Can you skip a false crossing without delaying too many correct choices? You could also change just the lead.',
    'Mira · In a different relay, 8 of 10 cues were correct. Those 8 took 3,200 ms in total. Accuracy was 8 ÷ 10 = 80%. Mean correct time was 3,200 ÷ 8 = 400 ms. A fast error cannot lower that mean.'
  ];

  function q(ask,number,unit,why,clue,diagnosis) {
    // Sometimes the raw count change coincides with the change in points.
    delete diagnosis[number];
    return {ask,number,unit,why,clue,diagnosis,numericTolerance:0};
  }
  function task(id,n=0,advanced=false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n < 0) return null;
    n %= 10007;
    if (!advanced) {
      const a = 18-n%5, first = 500+(n*11)%53;
      const wrong = 3+n%4, missed = 2+n%3, b = 25-wrong-missed;
      const diff = (n%2 ? 1 : -1)*(70+n%31), last = first+diff, total = last*b;
      const points = b*4-a*5;
      const scene = `Two synthetic sound tests pair high and low tones with different keys. In A, ${a} of 20 cues were correct, with a correct mean of ${first} ms. In B, 25 cues included ${wrong} wrong keys and ${missed} missing responses. Correct responses in B took ${total} ms in total. Include every cue in accuracy. Report changes as B minus A.`;
      return {scene,questions:[
        q('How many trials enter the mean correct response time for B?',b,'trials',
          `There were 25 − ${wrong} − ${missed} = ${b} correct responses.`,
          'Remove both wrong keys and unanswered cues from the time calculation.',
          {25:'That is the denominator for accuracy.',[25-missed]:'Wrong keys also have times, but they were incorrect.'}),
        q('What is the signed change in mean correct time?',diff,'ms',
          `${total} ÷ ${b} = ${last} ms. Subtracting ${first} ms gives ${signed(diff)} ms.`,
          'Divide B’s correct time by the count of correct responses. Then subtract A’s mean.',
          {[-diff]:'Check the order of subtraction.',[last]:'That is B’s mean. Find its change from A.'}),
        q('What is the signed change in accuracy?',points,'percentage points',
          `B had ${b}/25 = ${4*b}% correct. A had ${a}/20 = ${5*a}%. Accuracy changed by ${signed(points)} percentage points. These summaries cannot identify a neural cause.`,
          'Find each percentage using all cues in its block. Subtract A’s percentage from B’s.',
          {[4*b]:'That is the final percentage.',[b-a]:'The two blocks have different numbers of cues.'})
      ]};
    }
    const a = 6+(n+2)%4, b = 10+(2*n+3)%5, scale = 3+n%5;
    const mean = 492+(n*7)%53, first = mean+b*scale, second = mean-a*scale;
    const goal = 88-2*(n%4), points = 4*(a+b)-goal;
    return {scene:`A simulated sorter reads shape cues. In block one it correctly sorted ${a} of 10, averaging ${first} ms on correct trials. In block two it correctly sorted ${b} of 15, averaging ${second} ms on correct trials. Pool the two blocks. The target is ${goal}% accuracy.`,
      questions:[
        q('What is the pooled mean time for correct choices?',mean,'ms',
          `The correct times sum to ${a} × ${first} + ${b} × ${second} = ${mean*(a+b)} ms. Divide by ${a+b} correct choices to get ${mean} ms.`,
          'Recover the correct time total for each block before adding them.',
          {[(first+second)/2]:'That weights each block equally. Their correct counts differ.'}),
        q('How far above or below target is pooled accuracy? Use a negative number for below.',points,'percentage points',
          `${a+b} of 25 cues were correct, or ${4*(a+b)}%. Subtract ${goal}% to get ${signed(points)} percentage points.`,
          'Use every cue in the denominator. Compare the pooled percentage with the target.',
          {[4*(a+b)]:'That is the pooled percentage before the comparison.'})
      ]};
  }

  function reading(t) {
    const reply = t.choice ? `${side(t.choice)} at ${t.time} ms` : 'no response by 640 ms';
    return `Cue ${side(t.cue)} → ${reply}. ${t.correct ? 'Correct. Counts in both measures.' : (t.choice ? 'Wrong.' : 'Missed.')+' Counts in accuracy only.'}`;
  }
  function scope(t,r,play) {
    const x = time => 51+.8*time, y = value => 142-19*value;
    const verticals = Array.from({length:17},(_,k) => `M${x(k*40)} 14V270`).join(' ');
    const horizontals = Array.from({length:13},(_,k) => `M51 ${y(k-6)}H563`).join(' ');
    const steps = t.values.map((v,j) => j ? `H${x(j*20)}V${y(v)}` : 'M51 142').join(' ');
    const dots = t.values.map((v,j) => `<circle cx="${x(j*20)}" cy="${y(v)}" r="3.7"/>`).join('');
    const pos = t.time == null ? 640 : t.time, color = t.correct ? '#89ffc9' : '#ffa697';
    const answer = !t.choice ? '' : `<circle cx="${x(pos)}" cy="${y(t.values[pos/20])}" r="11" fill="#0c1b32" stroke="${color}" stroke-width="4"/>
      <path transform="translate(${x(pos)} ${y(t.values[pos/20])})" d="${t.correct ? 'M-6 0l4 5 8-10' : 'M-5 -5l10 10M-5 5l10-10'}" stroke="${color}" stroke-width="3"/>`;
    return `<svg viewBox="0 0 584 315" role="img" aria-label="Trial ${t.trial}. Lead ${r.lead} from ${r.gate} ms. ${reading(t)}" focusable="false" fill="none">
      <rect x="51" y="14" width="512" height="256" rx="4" fill="#081626"/>
      <path d="${verticals} ${horizontals}" stroke="#2a4a61" stroke-width="1.3"/>
      <path d="M51 142H563" stroke="#789db3" stroke-width="2"/>
      <rect x="51" y="14" width="${.8*r.gate}" height="256" fill="#7e91ad" opacity=".16"/>
      <path d="M${x(r.gate)} 14V270" stroke="#92c5ff" stroke-width="4"/>
      <path d="M51 ${y(r.lead)}H563M51 ${y(-r.lead)}H563" stroke="#ffcf74" stroke-width="3" stroke-dasharray="10 7"/>
      <g fill="#d4e9f6" font-size="24" text-anchor="middle">
        ${[-6,-3,0,3,6].map(v => `<text x="23" y="${y(v)+8}">${signed(v)}</text>`).join('')}
        ${[0,160,320,480,640].map(n => `<text x="${x(n)}" y="299">${n}</text>`).join('')}
      </g>
      <path d="${steps}" stroke="#68eee2" stroke-width="3.4" stroke-linejoin="round"/>
      <g fill="#c5fff6">${dots}</g>
      <path d="M${x(pos)} 14V270" stroke="${color}" stroke-dasharray="5 5" stroke-width="3"/>
      ${answer}
      ${play ? '<path class="sig-sweep" d="M51 14V270" stroke="white" stroke-width="4"/>' : ''}
    </svg>`;
  }
  function dial(key,name,step) {
    return `<div class="sig-dial" role="group" aria-label="${name}"><span>${name}</span><div>
      <button type="button" data-sig="${key}-minus" aria-label="Decrease ${name} by ${step}">−</button>
      <output class="sig-${key}" aria-label="${name}"></output>
      <button type="button" data-sig="${key}-plus" aria-label="Increase ${name} by ${step}">+</button>
      </div></div>`;
  }

  function mount(el,id,{saved=[],onRun}={}) {
    if (!accepts(id)) return () => {};
    const history = saved.filter(measure);
    let draft = history.at(-1) || start, tested = !!history.length;
    let index = history.length-1, replay = null, help = 0;
    el.innerHTML = `<section class="sig-lab" aria-label="Two-choice signal experiment">
      <div class="sig-grid">
        <div class="py-scene py-controls sig-scope">
          <div class="sig-head"><b>Synthetic signal</b><span>− left · + right</span></div>
          <div class="sig-plot"></div>
          <div class="sig-legend"><span>┊ Start</span><span>– – Lead</span><span>Time from cue (ms)</span></div>
          <div class="sig-browser">
            <button type="button" data-sig="previous" aria-label="Previous trial">‹</button>
            <select data-sig="trial" aria-label="Trial to inspect"></select>
            <button type="button" data-sig="next" aria-label="Next trial">›</button>
          </div>
          <div class="sig-reading" role="status"></div>
          <div class="sig-row sig-info">
            <button type="button" data-sig="error">Next error</button>
            <details><summary>All 20 trials</summary>
              <table><thead><tr><th>#</th><th>Cue</th><th>Choice</th><th>ms</th></tr></thead><tbody></tbody></table>
              <div class="sig-counts"></div>
            </details>
          </div>
        </div>
        <section class="py-panel py-controls sig-console">
          <h2>Beat the relay record</h2>
          <p>Route each flash left or right. Get at least 18 of 20 correct with a mean correct time of 450 ms or less.</p>
          <div class="sig-rule">From your start time, the first sample at or beyond either dashed line picks that side. The same 20 traces run each time.</div>
          ${dial('lead','Required lead','1 point')}
          ${dial('gate','Start time','20 milliseconds')}
          <div class="sig-scores">
            <div>Record<b>${baseline.accuracy}%</b><b>${ms(baseline.mean)}</b></div>
            <div class="sig-now"></div>
          </div>
          <div class="sig-result" role="status" aria-atomic="true"></div>
          <button type="button" class="py-main" data-sig="run">Test relay</button>
          <div class="sig-row">
            <button type="button" data-sig="hint"></button>
            <details><summary>How it works</summary>
              <p>At 0 ms a cue points left or right. Every 20 ms a synthetic score favors one side. Positive favors right and negative favors left. An early crossing can lock in a wrong choice. The recording continues so you can test another rule.</p>
              <p>No choice by 640 ms counts as a miss. All 20 cues count for accuracy. Only correct choices enter the mean time. We test the exact mean and mark rounded values with ≈.</p>
              <p>This model illustrates behavior. It cannot tell us what happened in a person’s brain.</p>
            </details>
          </div>
          <div class="sig-hint" role="status"></div>
        </section>
        <div class="py-report py-controls sig-log" hidden>
          <div class="sig-row"><label>Compare <select data-sig="compare" aria-label="Run to compare"></select></label>
            <button type="button" data-sig="replay">Replay</button></div>
          <div class="sig-last"></div><div class="sig-change" aria-live="polite"></div>
        </div>
      </div>
    </section>`;
    const root = el.firstElementChild, $ = selector => root.querySelector(selector);
    const control = key => $('[data-sig="'+key+'"]');
    const select = control('compare'), picker = control('trial');
    const set = (node,text) => { if (node.textContent !== text) node.textContent = text; };
    const lock = (key,value) => control(key).setAttribute('aria-disabled',String(value));
    function list() {
      select.innerHTML = history.map((r,i) => `<option value="${i}">Run ${i+1} · ${r.lead} at ${r.gate} ms</option>`).reverse().join('');
    }
    function draw(play=false) {
      const r = replay || draft, p = measure(r), t = p.trials[r.trial-1];
      const complete = replay || tested;
      root.dataset.phase = !complete ? 'preview' : p.ok ? 'accepted' : 'miss';
      root.dataset.replay = String(!!replay);
      root.dataset.correct = String(t.correct);
      set($('.sig-head b'),replay ? 'Replay' : 'Synthetic signal');
      $('.sig-plot').innerHTML = scope(t,r,play);
      picker.innerHTML = p.trials.map(a => `<option value="${a.trial}">Trial ${a.trial} · ${a.correct ? 'correct' : a.choice ? 'wrong' : 'miss'}</option>`).join('');
      picker.value = String(r.trial);
      set($('.sig-reading'),reading(t));
      $('tbody').innerHTML = p.trials.map(a => `<tr data-hit="${a.correct}"><th scope="row">${a.trial}</th>
        <td>${side(a.cue)}</td><td>${side(a.choice)} ${a.correct ? '✓' : '×'}</td><td>${a.time ?? '—'}</td></tr>`).join('');
      set($('.sig-counts'),`${p.wrong} wrong · ${p.missed} missed. ${p.sum} ms ÷ ${p.count} correct = ${ms(p.mean)}.`);
      for (const key of ['lead','gate']) {
        set($('.sig-'+key),r[key]+(key === 'gate' ? ' ms' : ''));
        lock(key+'-minus',!!replay || r[key]===rules[key][0]);
        lock(key+'-plus',!!replay || r[key]===rules[key][1]);
      }
      lock('run',!!replay);
      lock('hint',!!replay);
      set(control('hint'),['Ask Mira','Next hint','Worked example','Hide hint'][help]);
      set($('.sig-hint'),hints[replay ? 0 : help]);
      $('.sig-now').innerHTML = `${replay ? 'Replay' : complete ? 'Run' : 'Plan'}<b>${p.accuracy}%</b><b>${ms(p.mean)}</b>`;
      set($('.sig-result'),`${p.count}/20 correct. Correct time ${p.sum} ms ÷ ${p.count} = ${ms(p.mean)}. ${complete ? feedback(p) : ''}`);
      $('.sig-log').hidden = !history.length;
      if (history.length) {
        select.value = String(index);
        select.disabled = !!replay;
        const ref = measure(history[index]), diff = (p.sum*ref.count-ref.sum*p.count)/(p.count*ref.count);
        set(control('replay'),replay ? 'Return to plan' : 'Replay');
        set($('.sig-last'),verify(id,history[index]).summary);
        set($('.sig-change'),replay ? 'Replay only. Your rule is unchanged.' :
          `${diff ? ms(Math.abs(diff))+(diff < 0 ? ' faster' : ' slower') : 'Same correct mean'}. Accuracy change ${signed(p.accuracy-ref.accuracy)} percentage points.`);
      }
    }
    function inspect(trial) {
      if (!Number.isInteger(trial) || trial < 1 || trial > 20) return;
      if (replay) replay = {...replay,trial};
      else draft = {...draft,trial};
      draw();
    }
    function click(e) {
      const b = e.target.closest('button[data-sig]');
      if (!b || b.getAttribute('aria-disabled') === 'true') return;
      const key = b.dataset.sig, r = replay || draft;
      if (key === 'replay' && index >= 0) {
        replay = replay ? null : history[index];
        draw(!!replay);
        if (replay) $('.sig-scope').scrollIntoView({block:'nearest'});
        return;
      }
      if (key === 'previous' || key === 'next') {
        inspect((r.trial+(key === 'next' ? 0 : 18))%20+1);
        return;
      }
      if (key === 'error') {
        const rows = measure(r).trials;
        inspect([...rows.slice(r.trial),...rows.slice(0,r.trial)].find(a => !a.correct).trial);
        return;
      }
      if (replay) return;
      if (key === 'run') {
        history.push(draft);
        tested = true;
        index = Math.max(0,history.length-2);
        list();
        draw(true);
        $('.sig-result').scrollIntoView({block:'nearest'});
        onRun(draft);
        return;
      }
      if (key === 'hint') {
        help = (help+1)%4;
        draft = {...draft,help:Math.max(draft.help,help)};
        draw();
        return;
      }
      const edit = /^(lead|gate)-(minus|plus)$/.exec(key);
      if (!edit) return;
      const field = edit[1];
      const next = {...draft,[field]:draft[field]+rules[field][2]*(edit[2] === 'minus' ? -1 : 1)};
      if (!measure(next)) return;
      draft = next;
      if (tested) index = history.length-1;
      tested = false;
      draw();
    }
    function choose() {
      if (!replay && select.selectedIndex >= 0) {
        index = Number(select.value);
        draw();
      }
    }
    const pick = () => inspect(Number(picker.value));
    list();
    draw();
    root.addEventListener('click',click);
    select.addEventListener('change',choose);
    picker.addEventListener('change',pick);
    return () => {
      root.removeEventListener('click',click);
      select.removeEventListener('change',choose);
      picker.removeEventListener('change',pick);
      root.remove();
    };
  }
  const api = Object.freeze({accepts,measure,verify,task,mount});
  w.SignalMission = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
