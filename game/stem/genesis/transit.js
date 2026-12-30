/* Synthetic, noiseless differential photometry. All counts, observation
   windows and evidence requirements are classroom choices.
   https://wwelsh.sdsu.edu/CLASSES/ASTR510/PAPERS/CCD_calibration2019.pdf
   https://www.esa.int/media/exoplanet-wasp-96-b-transit-light-curve
   https://science.nasa.gov/universe/exoplanets/search-for-new-worlds-at-home-with-nasas-planet-patrol-project/ */
(function(w) {
  'use strict';
  const accepts = id => id === 'path-transit';
  const start = Object.freeze({start:55,cadence:30,pair:false,help:0});
  const clock = minutes => Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0');
  const percent = f => Number.isInteger(f) ? f+'%' : '≈'+f.toFixed(2)+'%';
  const valid = (n,min,max) => Number.isInteger(n) && n>=min && n<=max;
  // Fixed observing conditions, regardless of which exposures the learner
  // requests. Ingress and egress last 15 minutes each. Simultaneous frames
  // share a multiplicative gain. Outside a dip the target/reference ratio is 2.
  function exposure(time,pair) {
    const offset = time-56*60;
    const overlap = Math.max(0,Math.min(3,(60-Math.abs(offset))/5));
    const gain = [99,100,98,99,97,100,99][time/5%7];
    const target = (300-2*overlap)*gain, ref = pair ? 150*gain : null;
    const flux = pair ? 50*target/ref : null;
    const region = offset<=-60 ? 'before' : offset>=60 ? 'after' : overlap===3 ? 'center' : 'edge';
    return {time,target,ref,flux,region};
  }
  function measure(r) {
    if (!r || typeof r!=='object' || Array.isArray(r) || Object.keys(r).length!==4 ||
        !Object.keys(start).every(k=>Object.hasOwn(r,k)) || !valid(r.start,51,57) ||
        !valid(r.cadence,15,60) || r.cadence%5 || typeof r.pair!=='boolean' || !valid(r.help,0,3)) return null;
    const frames = Array.from({length:9},(_,i)=>exposure(60*r.start+i*r.cadence,r.pair));
    const count = region => frames.filter(f=>f.region===region).length;
    const before = count('before'), center = count('center'), after = count('after');
    const ok = r.pair && before>=2 && center>=3 && after>=2;
    const low = r.pair ? Math.min(...frames.map(f=>f.flux)) : null;
    return {frames,before,center,after,low,ok};
  }
  const coverage = p => `${p.before} before · ${p.center} central · ${p.after} after`;
  const verdict = 'The corrected light falls from 100% to 98% and recovers. Shared sensitivity loss alone cannot explain the dip. A transit fits, but an eclipsing pair could mimic it.';
  function feedback(r,p) {
    if (p.ok) return verdict;
    const gaps = [];
    if (!r.pair) gaps.push('Target counts alone mix changes in the star and detector sensitivity. Record a steady neighbor too.');
    if (p.before<2) gaps.push('Too few early baseline points. Start earlier.');
    if (p.after<2) gaps.push('Too few late baseline points. Extend the visit by spacing frames farther apart or starting later.');
    if (p.center<3) gaps.push('Too few central points. Place three marks in the bright band between 55:15 and 56:45.');
    return gaps.join(' ');
  }
  function verify(id,r) {
    const p = accepts(id) && measure(r);
    if (!p) return null;
    const help = ['',' Mira’s first hint.',' Mira’s second hint.',' Mira’s worked example.'][r.help];
    const info = r.pair ? 'Both stars. Lowest corrected flux '+percent(p.low)+'.' : 'Target alone.';
    return {ok:p.ok,summary:`From ${r.start} h every ${r.cadence} min. ${coverage(p)}. ${info} ${feedback(r,p)}${help}`};
  }

  const question = (ask,number,unit,why,clue,diagnosis) => ({ask,number,unit,why,clue,diagnosis,numericTolerance:0});
  function task(id,n=0,advanced=false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n<0) return null;
    n %= 10007;
    const first = (advanced ? 12 : 9)+n%11, period = (advanced ? 40 : 30)+2*(n%13);
    const last = first+period, next = last+period, margin = 3+n%4;
    const depth = 1+((advanced ? 0 : 2)+n)%5;
    const ratio = 2+n%3, ref = 10000+100*(n%7), raw = ref*ratio*(100-depth)/100;
    if (!advanced) {
      return {scene:`In a new synthetic survey, consecutive dips centered at hours ${first} and ${last}. Away from a dip the target is ${ratio} times as bright as a steady comparison star. At minimum the target gives ${raw} counts and the comparison gives ${ref}. Assume regular repeats and shared detector gain.`,
        questions:[
          question('At what hour should the next dip center occur?',next,'h',
            `The interval is ${last} − ${first} = ${period} h. Count that far from ${last} h to reach ${next} h.`,
            'Use the gap between consecutive centers once more.',{[period]:'That is an interval. Add it to the last center.'}),
          question('What percentage of the usual target light is lost after calibration?',depth,'%',
            `The remaining fraction is ${raw} ÷ (${ratio} × ${ref}). That leaves ${100-depth}% of normal, a ${depth}% loss. A repeated dip alone cannot establish a planet.`,
            'Use the comparison counts to predict the target without a dip. Compare the missing counts with that prediction.',
            {[100-depth]:'That is the light remaining.'}),
          question(`You need to start at least ${margin} h before that next center. What is the latest start hour?`,next-margin,'h',
            `Start by ${next} − ${margin} = ${next-margin} h to cover the required lead time.`,
            'Work back from the predicted center.',{[next]:'You need observing time before the center.'})
        ]};
    }
    const half = last+period/2, comp = 1900+100*(n%5), k = 4+n%3, predicted = comp*k;
    const target = predicted*(100-depth)/100;
    return {scene:`A rival model proposes two eclipsing stars in a circular orbit. Its primary eclipses center at hours ${first} and ${last} on successive orbits. It predicts a secondary eclipse halfway to the next primary. Normally the target gives ${k} times the comparison counts. At the proposed secondary event the comparison gives ${comp} counts and the target gives ${target}.`,
      questions:[
        question('At what hour should the secondary eclipse follow the last primary?',half,'h',
          `The period is ${period} h. Add half that interval to ${last} h to reach ${half} h.`,
          'Use half the separation between the primary eclipses.',{[next]:'That would cover the next primary.'}),
        question('If shared gain changes were the only effect, how many target counts would you expect?',predicted,'counts',
          `Shared gain preserves the ratio, giving ${k} × ${comp} = ${predicted} counts.`,
          'Apply the normal brightness ratio to the comparison in this exposure.',{[target]:'This is the measurement. Predict the no-eclipse count.'}),
        question('What percentage of that predicted target light is missing?',depth,'%',
          `The difference is ${predicted-target} counts, or ${depth}% of ${predicted}. That discrepancy merits follow-up. A single point cannot identify the source.`,
          'Divide the shortfall by the count predicted without an eclipse. Convert the fraction to a percentage.',
          {[predicted-target]:'That is the shortfall in counts.'})
      ]};
  }

  const hints = ['',
    'Mira · Which change would dim both stars together? Record them at the same instant and see whether the ratio holds.',
    'Mira · The two centers are 24 hours apart. Center the fifth of nine frames on the predicted repeat. Wider gaps buy more baseline time but can skip the dip.',
    'Mira · On another target, dips at 4 and 20 h predict one at 36 h. A visit from 34 to 38 h brackets it. A usual ratio of 3 becomes 2,850 ÷ 1,000 = 2.85. That is 95% of normal, a 5% dip.'
  ];

  function graph(p,observed,paired,play) {
    const lo = Math.min(54*60,p.frames[0].time), hi = Math.max(58*60,p.frames.at(-1).time);
    const x = t => 70+(t-lo)*498/(hi-lo), y = f => 44+34*(100-f);
    const shape = points => 'M'+points.map(([t,f])=>x(t)+' '+y(f)).join(' L');
    const predicted = [[lo,100],[3300,100],[3315,98],[3405,98],[3420,100],[hi,100]];
    const series = (value,color,kind) => {
      const pts = p.frames.map(f=>[f.time,value(f)]);
      const marks = {raw:'<circle r="5"/>',ref:'<path d="M-6 -6l12 12m0-12-12 12"/>',ratio:'<path d="M0 -7L7 0 0 7-7 0Z"/>'};
      return `<g stroke="${color}" stroke-width="3">
        <path d="${shape(pts)}" opacity=".7" ${kind==='ref' ? 'stroke-dasharray="5 7"' : ''}/>
        ${pts.map(([t,f])=>`<g transform="translate(${x(t)} ${y(f)})" fill="#09172c">${marks[kind]}</g>`).join('')}
      </g>`;
    };
    const lines = observed ? series(f=>f.target/300,'#ffcb81','raw')+
      (paired ? series(f=>f.ref/150,'#f6a4d2','ref')+series(f=>f.flux,'#73ffea','ratio') : '') :
      `<path d="${shape(predicted)}" stroke="#81ffe8" stroke-width="4" stroke-dasharray="10 7"/>
       <path d="M70 44H568" stroke="#ffbe87" stroke-width="3" stroke-dasharray="3 6"/>`;
    return `<svg viewBox="0 0 600 296" role="img" focusable="false" fill="none"
      aria-label="${observed ? 'Measured light' : 'Forecasts'} in percent. ${coverage(p)}. ${observed && paired ? 'Minimum corrected light '+percent(p.low) : ''}">
      <rect x="${x(3300)}" y="15" width="${x(3420)-x(3300)}" height="237" fill="#22405b"/>
      <rect x="${x(3315)}" y="15" width="${x(3405)-x(3315)}" height="237" fill="#206161"/>
      <g font-size="24" fill="#e0efff">
        ${[100,98,96,94].map(f=>`<path d="M70 ${y(f)}H568" stroke="#a4d7f4" opacity=".4" stroke-width="1.6"/>
          <text x="55" y="${y(f)+8}" text-anchor="end">${f}</text>`).join('')}
        ${[lo,3360,hi].map(t=>`<text x="${x(t)}" y="284" text-anchor="middle">${clock(t)}</text>`).join('')}
      </g>
      ${p.frames.map(f=>`<path d="M${x(f.time)} 12V249" stroke="#b0d2ff" stroke-width="1.7" opacity=".31"/>
        <path d="M${x(f.time)-7} 237h14l-7 12Z" fill="${f.region==='center' ? '#a7ffdc' : '#d0e4ff'}"/>`).join('')}
      ${lines}
      ${play ? '<path d="M70 14V249" stroke="white" stroke-width="4" class="tr-scan"/>' : ''}
    </svg>`;
  }
  function dial(key,label,unit) {
    return `<div class="tr-dial" role="group" aria-label="${label}"><span>${label}</span><div>
      <button type="button" data-tr="${key}-minus" aria-label="Decrease ${label} by ${unit}">−</button>
      <output class="tr-${key}" aria-label="${label}"></output>
      <button type="button" data-tr="${key}-plus" aria-label="Increase ${label} by ${unit}">+</button>
    </div></div>`;
  }
  function mount(el,id,{saved=[],onRun}={}) {
    if (!accepts(id)) return () => {};
    const history = saved.filter(measure);
    let draft = history.at(-1) || start, observed = !!history.length;
    let index = history.length-1, replay = false, help = 0;
    el.innerHTML = `<section class="tr-lab" aria-label="Transit observation planner">
      <div class="tr-grid">
        <div class="py-scene tr-scope">
          <div class="tr-title"><b></b><span>Light (% of normal)</span></div>
          <div class="tr-plot"></div>
          <div class="tr-key"></div>
          <div class="tr-coverage" role="status"></div>
          <div class="tr-reading" role="status"></div>
          <details class="tr-frames"><summary>Inspect nine exposures</summary>
            <table><thead><tr><th>h:min</th><th>Target</th><th>Ref.</th><th>Ratio*</th></tr></thead><tbody></tbody></table>
            <p>*Corrected light = 100% × target counts ÷ (2 × reference counts). A dash means no measurement. ≈ marks rounding.</p>
          </details>
        </div>
        <section class="py-panel py-controls tr-controls">
          <h2>Book the next observation</h2>
          <p>Two dips centered at 8 h and 32 h in our survey. A transit could block 2% of the target’s light. Could the detector have dimmed every star instead?</p>
          <div class="tr-rule">Test the next repeat. Use at least 2 frames by 55:00, 3 from 55:15 through 56:45 and 2 from 57:00 onward. Times count from survey start.</div>
          ${dial('start','First frame','1 hour')}${dial('cadence','Frame spacing','5 minutes')}
          <div class="tr-pair" role="group" aria-label="Stars to record">
            <button type="button" data-tr="single">Target only</button>
            <button type="button" data-tr="pair">Add reference</button>
          </div>
          <button type="button" class="py-main" data-tr="run">Observe nine frames</button>
          <div class="tr-row">
            <button type="button" data-tr="hint"></button>
            <details><summary>Calibration</summary>
              <p>A steady reference normally gives 15,000 counts and the unobscured target gives 30,000. If detector sensitivity alone changes, the ratio stays at 2. A lower ratio suggests extra dimming at the target.</p>
              <p>These simulated short exposures share the same detector gain. The dip has sloping edges and a flat center. The projection ignores random noise, weather and other sources of variability.</p>
            </details>
          </div>
          <div class="tr-hint" role="status"></div>
        </section>
        <div class="py-report py-controls tr-log" hidden>
          <div class="tr-row"><label>Compare <select data-tr="compare" aria-label="Visit to compare"></select></label>
            <button type="button" data-tr="replay">Replay</button></div>
          <div class="tr-last"></div><div class="tr-change" aria-live="polite"></div>
        </div>
      </div>
    </section>`;
    const root = el.firstElementChild, $ = selector=>root.querySelector(selector);
    const control = key=>$('[data-tr="'+key+'"]'), select = control('compare');
    const set = (node,value)=>{if (node.textContent!==value) node.textContent=value;};
    const lock = (key,state)=>control(key).setAttribute('aria-disabled',String(state));
    function list() {
      select.innerHTML = history.map((r,i)=>`<option value="${i}">Visit ${i+1} · ${r.start} h / ${r.cadence} min</option>`).reverse().join('');
    }
    function draw(play=false) {
      const r = replay ? history[index] : draft, p = measure(r), done = replay || observed;
      root.dataset.phase = !done ? 'planned' : p.ok ? 'measured' : 'incomplete';
      root.dataset.replay = String(replay);
      set($('.tr-title b'),replay ? 'Replay' : done ? 'Recorded light' : 'Two predictions');
      $('.tr-plot').innerHTML = graph(p,done,r.pair,play);
      $('.tr-key').innerHTML = done ? '<span>○ Target</span>'+(r.pair ? '<span>× Reference</span><b>◇ Corrected</b>' : '') :
        '<span>··· Shared loss alone</span><b>– – Transit</b>';
      set($('.tr-coverage'),coverage(p));
      set($('.tr-reading'),done ? feedback(r,p) : 'The triangles mark your exposures. The central band marks the expected flat part of the dip. Forecasts show corrected light.');
      $('tbody').innerHTML = p.frames.map(f=>`<tr><th scope="row">${clock(f.time)}</th>
        <td>${done ? f.target : '—'}</td><td>${done && r.pair ? f.ref : '—'}</td>
        <td>${done && r.pair ? percent(f.flux) : '—'}</td></tr>`).join('');
      set($('.tr-start'),clock(60*r.start));
      set($('.tr-cadence'),r.cadence+' min');
      for (const [key,min,max] of [['start',51,57],['cadence',15,60]]) {
        lock(key+'-minus',replay || r[key]===min);
        lock(key+'-plus',replay || r[key]===max);
      }
      for (const key of ['single','pair','run','hint']) lock(key,replay);
      control('pair').setAttribute('aria-pressed',String(r.pair));
      control('single').setAttribute('aria-pressed',String(!r.pair));
      set(control('hint'),['Ask Mira','Next hint','Worked example','Hide hint'][help]);
      set($('.tr-hint'),hints[replay ? 0 : help]);
      $('.tr-log').hidden = !history.length;
      if (history.length) {
        select.value = String(index);
        select.disabled = replay;
        set(control('replay'),replay ? 'Return to plan' : 'Replay');
        set($('.tr-last'),verify(id,history[index]).summary);
        const change = p.center-measure(history[index]).center;
        set($('.tr-change'),replay ? 'Replay only. Your plan is unchanged.' : change ?
          Math.abs(change)+(change>0 ? ' more' : ' fewer')+' frames at the center.' : 'Same number of central frames.');
      }
    }
    function click(e) {
      const b = e.target.closest('button[data-tr]');
      if (!b || b.getAttribute('aria-disabled')==='true') return;
      const key = b.dataset.tr;
      if (key==='replay' && index>=0) {
        replay = !replay;
        draw(replay);
        $('.tr-plot').scrollIntoView({block:'nearest'});
        return;
      }
      if (replay) return;
      if (key==='run') {
        history.push(draft);
        observed = true;
        index = Math.max(0,history.length-2);
        list();
        draw(true);
        $('.tr-plot').scrollIntoView({block:'nearest'});
        onRun(draft);
        return;
      }
      if (key==='hint') {
        help = (help+1)%4;
        draft = {...draft,help:Math.max(help,draft.help)};
        draw();
        return;
      }
      const edit = /^(start|cadence)-(minus|plus)$/.exec(key);
      if (edit) {
        const field = edit[1], step = field==='start' ? 1 : 5;
        const next = {...draft,[field]:draft[field]+(edit[2]==='minus' ? -step : step)};
        if (!measure(next)) return;
        draft = next;
      } else if (['single','pair'].includes(key) && draft.pair!==(key==='pair')) {
        draft = {...draft,pair:key==='pair'};
      } else return;
      if (observed) index=history.length-1;
      observed=false;
      draw();
    }
    function choose() {
      if (!replay && select.selectedIndex>=0) {
        index=Number(select.value);
        draw();
      }
    }
    list();
    draw();
    w.MiraViews?.draft?.(el,()=>observed ? null : {draft},state=>{
      if (!measure(state.draft)) return;
      draft = state.draft; observed = false;
      draw();
    });
    root.addEventListener('click',click);
    select.addEventListener('change',choose);
    return () => {
      root.removeEventListener('click',click);
      select.removeEventListener('change',choose);
      root.remove();
    };
  }
  const api = Object.freeze({accepts,mount,measure,verify,task});
  w.TransitMission=api;
  if (typeof module!=='undefined' && module.exports) module.exports=api;
})(typeof window==='undefined' ? globalThis : window);
