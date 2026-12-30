/* Twin traces. Original discrete model of passive integration, no spikes.
   Background: https://neuronaldynamics.epfl.ch/online/Ch1.S3.html
   https://compneuro.neuromatch.io/tutorials/W1D2_ModelFitting/student/W1D2_Tutorial6.html
   Everything here is synthetic. The recorder sees only the output. */
(function(w) {
  'use strict';
  const accepts = id => id==='path-trace';
  const start = {a:1,b:3,c:2,d:2,keep:2,packet:0,help:0};
  const between = (n,min,max) => Number.isInteger(n) && n>=min && n<=max;
  const valid = r => r && typeof r==='object' && !Array.isArray(r) && Object.keys(r).length===7 &&
    Object.keys(start).every(k=>Object.hasOwn(r,k)) && ['a','b','c','d'].every(k=>between(r[k],1,4)) &&
    between(r.keep,0,2) && between(r.packet,0,15) && between(r.help,0,3);
  const names = ['Fit','Test 1','Test 2'];
  const retain = ['None','Half','All'];

  // Each train starts from rest. The recorder scale never feeds back.
  function response(pulses,keep,gain,scale) {
    let state = 0;
    return pulses.map(value=>{
      state = state*keep/2 + gain*value;
      return state*scale;
    });
  }
  function measure(r) {
    if (!valid(r)) return null;
    const u = 1+r.packet%4, v = 1+Math.floor(r.packet/4);
    const trains = [[8,0,0,0],[0,4,2*u,v],[8,0,2*v,u+1]];
    const runs = trains.map(pulses=>{
      // The reference is defined directly on the observable scale.
      const observed = response(pulses,1,4,1);
      const a = response(pulses,r.keep,r.a,r.b), b = response(pulses,r.keep,r.c,r.d);
      const error = Math.max(...observed.map((y,i)=>Math.max(Math.abs(a[i]-y),Math.abs(b[i]-y))));
      return {pulses,observed,a,b,error};
    });
    const same = r.a===r.c && r.b===r.d;
    return {runs,same,ok:!same && runs.every(run=>run.error===0)};
  }
  function diagnose(r,p) {
    const fit = p.runs[0], target = fit.observed[0];
    if (p.ok) return 'Both models match all 12 ticks. After the first fit pulse their internal levels are '+
      r.a*8+' and '+r.c*8+'. Mira can recover the product '+r.a*r.b+', but the gain and scale remain ambiguous. An internal reading could separate them.';
    if (!fit.error && p.same) return 'You matched the recordings with the same pair twice. Trade gain for scale in just one model while keeping its product fixed.';
    const causes = [];
    for (const [model,first] of [['A',fit.a[0]],['B',fit.b[0]]]) {
      if (first!==target) causes.push('At fit tick 1, '+model+' gives '+first+' instead of '+target+
        '. '+(first<target ? 'Raise' : 'Lower')+' its gain or scale.');
    }
    if (r.keep!==1) causes.push('With no new pulse, the recording drops from '+target+' to '+fit.observed[1]+
      '. Your models '+(r.keep ? 'keep all the activity.' : 'erase it all.')+' Adjust the carryover.');
    return causes.join(' ');
  }
  function verify(id,r) {
    const p = accepts(id) && measure(r);
    if (!p) return null;
    const aid = ['', ' Mira’s first hint.', ' Mira’s second hint.', ' Mira’s worked example.'][r.help];
    const errors = p.runs.map(t=>t.error).join(', ');
    return {ok:p.ok,summary:'Set '+(r.packet+1)+' · A '+r.a+' × '+r.b+' · B '+r.c+' × '+r.d+
      ' · Keep '+retain[r.keep].toLowerCase()+'. Peak errors in fit and two tests (units) '+errors+'. '+diagnose(r,p)+aid};
  }

  const q = (ask,number,unit,why,clue,diagnosis) => ({ask,number,unit,why,clue,diagnosis,numericTolerance:0});
  function task(id,n=0,advanced=false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n<0) return null;
    n %= 10000;
    const pulse = 4+4*(n%2);
    const rule = 'Each run starts at zero. Each tick keeps '+(advanced ? 'a fixed fraction' : 'half')+
      ' of the last level, then adds input gain × pulse. The recorder multiplies the new level by its scale.';
    if (!advanced) {
      const k = 3+n%4, scale = 2+n%3, product = k*scale, first = product*pulse;
      const x = 2+2*(n%3), y = 3+n%3, z = 1+n%4;
      const one = x*product, two = one/2+y*product, three = two/2+z*product;
      return {scene:'A new simulated circuit gets a pulse of '+pulse+' followed by silence. Its first two recorded values are '+
        first+' and '+first/2+' units. '+rule,questions:[
        q('What product of input gain and recorder scale fits those readings?',product,'×',
          'From rest, '+first+' ÷ '+pulse+' = '+product+'. Silence then halves the reading.',
          'Only the pulse contributes to the first value. It passes through both multipliers.',
          {[first]:'That is the full reading. Account for the size of the pulse.'}),
        q('In a fresh run the pulses are '+x+', '+y+' and '+z+'. What will the recorder show on tick 3?',three,'units',
          'The outputs are '+one+', '+two+' and '+three+'. Each tick adds the new pulse times '+product+' to half the previous output.',
          'Work on the recorder scale. Carry over half of the last reading before adding the amplified pulse.',
          {[z*product]:'That counts only the latest pulse. Some of the earlier response remains.'}),
        q('A rival proposes an input gain of '+k+'. Which recorder scale would give the same readings for every pulse train?',scale,'×',
          'A scale of '+scale+' gives '+k+' × '+scale+' = '+product+'. The output depends on this product, so the two factors cannot be recovered separately here.',
          'Hold the product fixed while changing the input gain.',
          {[product]:'That is the combined multiplier. The proposed gain already supplies one factor.'})
      ]};
    }
    const kept = 3-n%3, gain = 2+n%4, scale = 4+n%3;
    const internal = pulse*gain, first = internal*scale, second = first*kept/4;
    const next = 2+n%4, proposed = 3+n%5, replacement = proposed===scale ? proposed+1 : proposed;
    const level = internal*kept/4+next*gain, reading = level*replacement;
    return {scene:'A reviewer adds an internal probe to a simulated circuit. '+rule+' Pulses of '+pulse+
      ' and 0 produce readings of '+first+' and '+second+' units. The probe sees '+internal+' units before scaling on tick 1.',questions:[
      q('What percentage of the previous level carries over each tick?',kept*25,'%',
        'On the silent tick the scale stays fixed, so '+second+' ÷ '+first+' gives '+kept*25+'% retained.',
        'Compare the two recorder readings. With no new pulse, only the retained part remains.',
        {100:'The second reading is smaller even though the recorder scale is fixed.'}),
      q('What input gain does the new probe establish?',gain,'×',
        'The probe gives '+internal+' ÷ '+pulse+' = '+gain+'. The old recorder scale was '+first+' ÷ '+internal+' = '+scale+'.',
        'Use the first pulse and the internal level before it passes through the recorder.',
        {[gain*scale]:'That is the combined multiplier. The probe isolates the input gain.'}),
      q('Repeat from zero with pulses of '+pulse+' and '+next+'. Change only the recorder scale to '+replacement+
        '. What does it read on tick 2?',reading,'units',
        'The circuit retains '+internal*kept/4+' internal units and adds '+next*gain+'. The new recorder shows '+level+' × '+replacement+' = '+reading+'.',
        'Keep the circuit gain and carryover. Apply the new scale after updating the internal level.',
        {[level]:'This is the internal level. The recorder multiplies it once more.'})
    ]};
  }

  const hints = [
    '',
    'Mira · Compare ticks 1 and 2 of the fit. With no new pulse on tick 2, what fraction of the reading remains?',
    'Mira · At the first tick, multiply the pulse by the gain and then by the scale. Can a smaller gain and a larger scale give the same reading?',
    'Mira · In another circuit a pulse of 6 produces 18 units. Gain 1 with scale 3 works, as does gain 3 with scale 1. They store 6 and 18 internally. If both keep everything, the next silent tick still reads 18 in each.'
  ];
  const button = (key,label,attrs='') => `<button type="button" data-trace="${key}" ${attrs}>${label}</button>`;
  const controls = {a:'A gain',b:'A scale',c:'B gain',d:'B scale',keep:'Carryover'};
  function dial(key) {
    const title = controls[key];
    return `<div class="twin-dial" role="group" aria-label="${title}">
      <span>${title}</span><div>${button(key+'-minus','−',`aria-label="Decrease ${title}"`)}
      <output class="twin-${key}" aria-label="${title}"></output>
      ${button(key+'-plus','+',`aria-label="Increase ${title}"`)}</div></div>`;
  }

  // Three concentric symbols remain visible even for a perfect fit.
  function plot(t,reveal,high) {
    const x = i => 65+i*130, y = v => 190-155*v/high;
    function series(row,color,shape,dash) {
      const points = row.map((v,i)=>x(i)+','+y(v)).join(' ');
      return `<g stroke="${color}" stroke-width="4" fill="none">
        <polyline points="${points}" stroke-dasharray="${dash}"/>
        ${row.map((v,i)=>`<g transform="translate(${x(i)} ${y(v)})">${shape}</g>`).join('')}
      </g>`;
    }
    return `<svg viewBox="0 0 520 220" aria-hidden="true" focusable="false" stroke-linejoin="round">
      <path d="M0 35H520M0 74H520M0 113H520M0 151H520M0 190H520" stroke="#51779b" opacity=".46" stroke-width="2"/>
      ${t.pulses.map((_,i)=>`<path d="M${x(i)} 0V220" stroke="#8bdfff" stroke-dasharray="4 7" opacity=".6" stroke-width="2"/>`).join('')}
      ${reveal ? series(t.observed,'#92f6eb','<circle r="18"/>','none') : ''}
      ${series(t.a,'#ffce83','<path d="M0 -12L12 0L0 12L-12 0Z"/>','17 9')}
      ${series(t.b,'#debaff','<circle r="4" fill="#debaff"/>','5 8')}
    </svg>`;
  }

  function mount(el,id,{saved=[],onRun}={}) {
    if (!accepts(id)) return () => {};
    const history = saved.filter(valid).map(r=>({...r}));
    let draft = history.at(-1) || start, done = !!history.length;
    let view = done ? 1 : 0, replay = false, previousView = 0, level = 0;
    el.innerHTML = `<section class="twin-lab" aria-label="Mira’s simulated neuron">
      <div class="twin-grid">
        <div class="py-scene py-controls twin-scope">
          <div class="twin-tabs" role="group" aria-label="Pulse train">
            ${names.map((label,i)=>button('view'+i,label)).join('')}
          </div>
          <div class="twin-status"></div>
          <div class="twin-plot"></div>
          <div class="twin-values" role="status" aria-atomic="true"></div>
          <div class="twin-result" role="status"></div>
        </div>
        <div class="py-panel py-controls twin-build">
          <h2>Twin traces</h2>
          <p>Can Mira recover a simulated neuron’s settings from its output? Build two different gain and scale pairs that match every tick of the fit and both hidden tests.</p>
          <p>Start at zero. Keep part of the last level, add <b>gain × pulse</b>, then multiply the new level by the recorder <b>scale</b> to get the reading.</p>
          ${Object.keys(controls).map(dial).join('')}
          ${button('run','Test predictions','class="py-main"')}
          <div class="twin-tools">${button('hint','Ask Mira')}
            <details><summary>About the model</summary>
              <p>Both models use the same carryover. The scale affects only the recording. Each pulse train starts from rest. The lines connect discrete ticks. All readings use invented units, with no noise or spikes.</p>
              <p>Choose a test to preview your predictions. Its recording stays hidden until you run both models. After 16 test sets, earlier sets return for practice.</p>
            </details>
          </div>
          <div class="twin-help" role="status"></div>
        </div>
        <div class="py-report py-controls twin-log" hidden>
          <div class="twin-tools"><label>Compare <select data-trace="compare"></select></label>
          ${button('replay','Replay')}</div>
          <div class="twin-past" aria-live="polite"></div>
        </div>
      </div>
    </section>`;
    const root = el.firstElementChild, $ = sel => root.querySelector(sel);
    const control = key => $('[data-trace="'+key+'"]');
    const lock = (key,value) => control(key).setAttribute('aria-disabled',String(value));
    const select = control('compare'), reference = () => history[Number(select.value)];
    const row = (name,values) => '<div><b>'+name+'</b><span>'+values.join(' · ')+'</span></div>';
    function addOption(r,i) {
      const option = el.ownerDocument.createElement('option');
      option.value = String(i);
      option.textContent = 'Run '+(i+1)+(measure(r).ok ? ' · matched' : ' · revise');
      select.prepend(option);
    }
    function compare() {
      const ref = reference();
      $('.twin-log').hidden = !ref;
      if (!ref) return;
      const diff = measure(draft).runs[0].error-measure(ref).runs[0].error;
      $('.twin-past').textContent = replay ? 'Replay only. Your settings are safe.' :
        done && ref===history.at(-1) ? '' : verify(id,ref).summary+
        ' Change in peak fit error · '+(diff>0 ? '+' : '')+diff+' units.';
    }
    function draw() {
      const r = replay ? reference() : done ? history.at(-1) : draft;
      const p = measure(r), t = p.runs[view], tested = replay || done, reveal = !view || tested;
      root.dataset.phase = tested ? p.ok ? 'matched' : 'revise' : 'ready';
      root.dataset.replay = String(replay);
      names.forEach((_,i)=>control('view'+i).setAttribute('aria-pressed',String(i===view)));
      const high = Math.max(...t.a,...t.b,...(reveal ? t.observed : []));
      $('.twin-status').textContent = (replay ? 'Replay · ' : '')+'Set '+(r.packet+1)+' · 0–'+high+' units · '+
        (reveal ? 'Peak error '+t.error+' units' : 'Forecast only');
      $('.twin-plot').innerHTML = plot(t,reveal,high);
      $('.twin-values').innerHTML = row('Tick',[1,2,3,4])+row('Pulse',t.pulses)+
        row('○ Recorded',reveal ? t.observed : ['Hidden'])+row('◇ Model A',t.a)+row('● Model B',t.b);
      $('.twin-result').textContent = tested ? (replay ? 'Replay · ' : '')+(view && !p.ok?'Diagnosis from the Fit tab. ':'')+diagnose(r,p) : '';
      for (const key of Object.keys(controls)) {
        const keep = key==='keep';
        $('.twin-'+key).textContent = keep ? retain[r[key]] : r[key]+'×';
        lock(key+'-minus',replay || r[key]===(keep ? 0 : 1));
        lock(key+'-plus',replay || r[key]===(keep ? 2 : 4));
      }
      lock('hint',replay);
      lock('run',replay);
      select.disabled = replay;
      control('run').textContent = tested ? 'New test set' : 'Test predictions';
      control('replay').textContent = replay ? 'Return to my model' : 'Replay';
      control('hint').textContent = ['Ask Mira','Next hint','Worked example','Hide help'][replay ? 0 : level];
      $('.twin-help').textContent = hints[replay ? 0 : level];
      compare();
    }
    function edit() {
      if (!done) return;
      select.value = String(history.length-1);
      draft = {...draft,packet:(draft.packet+1)%16};
      done = false;
      view = 0;
    }
    function click(e) {
      const item = e.target.closest('button[data-trace]');
      if (!item || item.getAttribute('aria-disabled')==='true') return;
      const key = item.dataset.trace;
      if (/^view[012]$/.test(key)) {
        view = Number(key.at(-1));
        draw();
        return;
      }
      if (key==='replay' && reference()) {
        if (replay) view = previousView;
        else { previousView = view; view = 1; }
        replay = !replay;
        draw();
        $('.twin-scope').scrollIntoView({block:'nearest'});
        return;
      }
      if (replay) return;
      if (key==='hint') {
        level = (level+1)%hints.length;
        draft = {...draft,help:Math.max(draft.help,level)};
      } else if (key==='run') {
        if (done) edit();
        else {
          if (onRun?.({...draft})===false || !root.parentNode) return;
          history.push(draft);
          addOption(draft,history.length-1);
          select.value = String(Math.max(0,history.length-2));
          done = true;
          if (!view) view = 1;
        }
      } else {
        const parts = /^(a|b|c|d|keep)-(minus|plus)$/.exec(key);
        if (!parts) return;
        edit();
        const field = parts[1];
        draft = {...draft,[field]:draft[field]+(parts[2]==='plus' ? 1 : -1)};
      }
      draw();
      if (key==='run') $('.twin-scope').scrollIntoView({block:'nearest'});
    }
    history.forEach(addOption);
    if (history.length) select.value = String(Math.max(0,history.length-2));
    draw();
    w.MiraViews?.draft?.(el,()=>done ? null : {draft,view},state=>{
      if (!measure(state.draft)) return;
      draft = state.draft; done = false;
      if (between(state.view,0,names.length-1)) view = state.view;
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
  const api = Object.freeze({accepts,verify,task,measure,mount});
  w.TraceMission = api;
  if (typeof module!=='undefined' && module.exports) module.exports = api;
})(typeof window==='undefined' ? globalThis : window);
