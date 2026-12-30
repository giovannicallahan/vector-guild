/* Greenhouse investigation. The probe has a constant additive error in this
   simulation (NIST/SEMATECH §2.3.6, calibration against known standards).
   Timer restoration follows the rollback principle in Google SRE Workbook
   ch. 14. Volumes, plant losses and operating limits are synthetic. */
(function (w) {
  'use strict';
  const accepts = id => id === 'path-relay';
  const options = {sample:[50,100],correct:[-20,0,20],target:[90,100,110,120],extra:[0,10,20]};
  const start = [60,90], supply = 220, bias = 20, low = 80, high = 110, reserve = 100;
  const names = ['Sun','Shade'], dayLoss = [30,10], nightLoss = [15,10], timer = [15,10];
  const sign = n => n<0 ? '−'+(-n) : n>0 ? '+'+n : '0';
  const own = (r,k) => Object.prototype.hasOwnProperty.call(r,k);
  const valid = r => r && typeof r === 'object' && !Array.isArray(r) &&
    Object.keys(r).length === 6 && own(r,'help') && [0,1,2,3].includes(r.help) &&
    own(r,'recovery') && ['none','timer','repeat'].includes(r.recovery) &&
    Object.keys(options).every(k => own(r,k) && options[k].includes(r[k]));

  // The largest request is 80 + 30 mL. Even two such deliveries fit.
  function interval(before,tank,dose,loss) {
    const filled = dose.map((d,i) => before[i]+d);
    const beds = filled.map((v,i) => v-loss[i]), left = tank-dose[0]-dose[1];
    return {before:before.slice(),tank,dose:dose.slice(),loss:loss.slice(),filled,beds,left,inBand:beds.every(v => v>=low && v<=high)};
  }
  function morning(r) {
    const checked = r.sample+bias+r.correct, calibrated = checked === r.sample;
    const reading = [start[0]+bias+r.correct,start[1]];
    const dose = [r.target+r.extra,r.target].map((t,i) => Math.max(0,t-reading[i]));
    const noon = interval(start,supply,dose,dayLoss);
    return {checked,calibrated,reading,noon,ready:calibrated && noon.inBand};
  }
  function simulate(r) {
    if (!valid(r)) return null;
    const m = morning(r);
    // A failed first test never arms the second pump cycle. A successful
    // morning alone is a draft until the learner acts on the failed probe.
    if (m.ready !== (r.recovery !== 'none')) return null;
    const restored = r.recovery === 'timer';
    const dusk = m.ready ? interval(m.noon.beds,m.noon.left,restored ? timer : m.noon.dose,nightLoss) : null;
    return {...m,dusk,restored,ok:restored && dusk.inBand && dusk.left >= reserve};
  }
  function feedback(r,m) {
    const notes = [];
    if (!m.calibrated) {
      const error = m.checked-r.sample;
      notes.push(`The corrected probe still reads ${error} mL high. That makes Sun look wetter and can cut its dose. Check the sign of the correction.`);
    }
    if (m.dusk && !m.restored) notes.push('Repeating the morning dose ignores water still in the beds. The saved timer works without a probe.');
    if (m.restored) notes.push('Timer restored. Its fixed doses replace the evening losses without using the failed probe.');
    const p = m.dusk || m.noon;
    p.beds.forEach((v,i) => {
      if (v<low) notes.push(`${names[i]} needs ${low-v} mL more.`);
      if (v>high) notes.push(`${names[i]} is ${v-high} mL above the band.`);
    });
    if (!m.ready && m.calibrated) notes.push('Sun loses more water. Try changing only its target.');
    if (m.dusk && p.left<reserve) notes.push(`The tank is ${reserve-p.left} mL short of reserve. ` +
      (m.restored ? 'Lower the morning targets while keeping both beds in range.' : 'Test a smaller evening delivery.'));
    if (m.ok) notes.push('Both beds stayed in range at both checks and the reserve held.');
    return notes.join(' ');
  }
  const trace = p => `Sun ${p.beds[0]} mL, Shade ${p.beds[1]} mL, tank ${p.left} mL`;
  const sampleText = sample => `At ${sample} mL, Sun reads ${sample+bias} mL and Shade reads ${sample} mL.`;
  function verify(id,r) {
    const m = accepts(id) && simulate(r);
    if (!m) return null;
    const help = ['', ' Mira’s probe hint.', ' Mira’s rule hint.', ' Mira’s worked example.'][r.help];
    const summary = sampleText(r.sample) + ` Sun correction ${sign(r.correct)} mL. Target ${r.target} mL plus ${r.extra} mL for Sun. ` +
      `Noon · ${trace(m.noon)}. ` + (m.dusk ? `Dusk · ${trace(m.dusk)}. ` : '') + feedback(r,m) + help;
    return {ok:m.ok,summary};
  }

  // The report audits another bench. The defense finds the feasible interval
  // for a common whole target, with a reserve and a mandatory backup draw.
  function task(id,n = 0,advanced = false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n < 0) return null;
    n %= 10007;
    const q = (ask,number,why,clue,diagnosis) => ({ask,number,unit:'mL',why,clue,diagnosis,numericTolerance:0});
    const standard = (advanced ? 80 : 90)+3*n%17;
    const error = (n%2 ? -1 : 1)*(advanced ? 10 : -15) + n%5;
    const a = (advanced ? 75 : 80)+n%13, b = (advanced ? 95 : 105)+n%7;
    const probe = `Probe A has a constant offset. It reads ${standard+error} mL in a ${standard} mL standard. On the bench A reads ${a+error} mL. Accurate probe B reads ${b} mL.`;
    if (!advanced) {
      const goal = 130+2*n%17, tank = 210+4*n%19;
      const x = 12+n%4, y = 18+n%5, draw = 2*goal-a-b, left = tank-draw-x-y;
      const scene = `A cutting bench has ${tank} mL in its supply tank. ${probe} Top up both beds to ${goal} mL. After a fault, the old timer gives A ${x} mL and B ${y} mL from that same tank. Nothing else draws water.`;
      return {scene,questions:[
        q('How much water was actually in A at the start?',a,
          `The probe error is ${standard+error} − ${standard} = ${sign(error)} mL. Correcting ${a+error} mL gives ${a} mL.`,
          'Subtract the known volume from the test reading. Undo that error in the bed reading.',
          {[a+error]:'That is the uncorrected reading.',[a+2*error]:'That applies the error twice.'}),
        q('How much do both top-ups draw together, before the fault?',draw,
          `A needs ${goal-a} mL and B needs ${goal-b} mL. Together they draw ${draw} mL.`,
          'Find the gap to the target in each bed. Use the corrected start for A.',
          {[2*goal]:'Both beds already contain water.',[draw-error]:'Allow for the probe offset in A.'}),
        q('How much remains in the supply tank after the timer runs?',left,
          `${tank} − ${draw} − ${x} − ${y} = ${left} mL remains. Restoring a rule does not refill the tank.`,
          'Count the first irrigation and both timer deliveries.',
          {[tank-draw]:'The restored timer also draws water.',[tank-x-y]:'Include the earlier top-ups.'})
      ]};
    }
    const x = 20+n%5, y = 15+n%3, hold = 40+2*n%9;
    const floor = 100+n%6, losses = [25+n%5,15+n%6];
    if (n%2) losses.reverse();
    const least = floor+Math.max(...losses);
    const budget = 2*(least+7+n%4)-a-b+(n+1)%2;
    const tank = hold+x+y+budget, max = Math.floor((budget+a+b)/2), left = tank-(2*max-a-b)-x-y;
    const scene = `A new rack shares a ${tank} mL tank. ${probe} Top up both beds to the same whole number of mL. A then loses ${losses[0]} mL and B loses ${losses[1]} mL. Each must still hold at least ${floor} mL before rollback. The backup then draws ${x} mL and ${y} mL from the tank. Keep at least ${hold} mL in the tank. These are the only flows.`;
    return {scene,questions:[
      q('What is the lowest common target that covers both daytime losses?',least,
        `The larger loss sets the floor. ${floor} + ${Math.max(...losses)} = ${least} mL.`,
        'Which bed ends lower when both start the day full to the same mark?',
        {[floor+Math.min(...losses)]:'That covers only the smaller loss.'}),
      q('What is the highest whole target that still protects the reserve after rollback?',max,
        `The beds start at ${a} and ${b} mL. The tank can spare ${tank} − ${hold} − ${x} − ${y} = ${budget} mL for top-ups. Divide ${a+b+budget} mL equally and keep whole mL to get ${max}.`,
        'Correct A, add both starting amounts and the available top-up budget, then split equally.',
        {[Math.floor(budget/2)]:'Include the water already in the beds.',[max+1]:'Rounding up would use the reserve.'}),
      q('At that highest whole target, how much stays in the tank after rollback?',left,
        `${tank} − ${max-a} − ${max-b} − ${x} − ${y} = ${left} mL left.`,
        'Subtract both top-ups and both backup doses. A whole target can leave an extra milliliter.',
        {[left+x+y]:'The backup also draws from this tank.'})
    ]};
  }

  const hints = [
    '',
    'Mira · Both probes sample the same known volume. Compare each display with the amount in the test cup.',
    'Mira · Undo the Sun error before computing its dose. Compare the two losses. Save enough water for the older timer if the new rule loses its input.',
    'Mira · Another probe reads 65 mL in a 70 mL cup. Add 5 mL to its reading of 40 mL. The bed holds 45 mL. A target of 75 mL takes 30 mL. A later timer dose of 8 mL brings total use to 38 mL.'
  ];
  function scene(m,animate) {
    const day = m?.noon, night = m?.dusk;
    const initial = [start[0]+bias,start[1],supply];
    const vessels = [113,447,280].map((x,i) => {
      const tank = i===2, width = tank ? 96 : 160;
      const before = day ? tank ? supply : start[i] : initial[i];
      const filled = day ? tank ? day.left : day.filled[i] : before;
      const noon = day ? tank ? day.left : day.beds[i] : before;
      const later = night ? tank ? night.left : night.filled[i] : noon;
      const end = night ? tank ? night.left : night.beds[i] : noon;
      const markers = tank ? [reserve] : [low,high];
      const style = `--begin:${before/220};--in:${filled/220};--noon:${noon/220};--timer:${later/220};--end:${end/220}`;
      return `<g transform="translate(${x} 276)" style="${style}">
        <rect x="${-width/2-4}" y="-118" width="${width+8}" height="123" rx="13" fill="#082343" stroke="#8abae2" stroke-width="4"/>
        <g class="rr-level">
          <rect x="${-width/2}" y="-110" width="${width}" height="110" rx="9" fill="${tank ? '#4776c5' : '#128298'}"/>
          <path d="M${-width/2+4} -109h${width-8}" stroke="#a6fbff" stroke-width="6"/>
        </g>
        ${tank ? '' : '<rect x="-80" y="-55" width="160" height="15" fill="#abffc2" opacity=".38"/>'}
        ${markers.map(v=>`<path d="M${-width/2} ${-v/2}h${width}" stroke="${tank ? '#ffe4ad' : '#b9ffaa'}" stroke-width="3" stroke-dasharray="10 6"/>`).join('')}
        <path d="M${-width/2} -117h${width}" stroke="#c9e9ed" stroke-width="10"/>
        ${tank ? '' : `<path d="M52 -108v89" stroke="#8393a0" stroke-width="9"/>
          <circle cx="52" cy="-107" r="10" stroke="#263347" stroke-width="4" fill="${night && !i ? '#ff925b' : '#99ffe7'}"/>`}
      </g>`;
    }).join('');
    return `<div class="rr-glass${animate ? ' rr-flow' : ''}" aria-hidden="true">
      <svg viewBox="0 0 560 310" fill="none" stroke-linecap="round">
        <path d="M0 260H560V310H0Z" fill="#102542"/>
        <path d="M0 285H560" stroke="#739ab1" stroke-width="10"/>
        <path d="M174 199H386" stroke="#3a4e71" stroke-width="22"/>
        <path d="M174 199H386" stroke="#6af3ff" stroke-width="6" stroke-dasharray="6 10"/>
        <circle cx="66" cy="56" r="24" fill="#ffe697"/>
        <path d="M405 20H549V58H405Z" fill="#244766" stroke="#a0c5df" stroke-width="4"/>
        <path d="M419 22l-12 33m42 -33l-12 33m42 -33l-12 33m42 -33l-12 33m42 -33l-12 33" stroke="#6e99b5" stroke-width="7"/>
        ${vessels}
      </svg>
      <span class="rr-sun"></span><span class="rr-sprig"></span><span class="rr-shade"></span>
    </div>`;
  }

  const buttons = (key,label) => `<div class="rr-row" role="group" aria-label="${label}">
    <strong>${label}</strong><div>${options[key].map(v =>
      `<button type="button" data-relay="${key}-${v}">${key==='correct' ? sign(v) : v}</button>`).join('')}</div></div>`;
  const step = (title,p) => `<div class="rr-step"><b>${title} · mL</b>
    ${names.map((name,i) => `<span>${name} · ${p.before[i]} + ${p.dose[i]} − ${p.loss[i]} = ${p.beds[i]}</span>`).join('')}
    <span>Tank · ${p.tank} − ${p.dose[0]} − ${p.dose[1]} = ${p.left}</span></div>`;

  function mount(el,id,{saved = [],onRun} = {}) {
    if (!accepts(id)) return () => {};
    const records = saved.filter(simulate);
    let last = records.at(-1), replay = false, level = 0;
    let draft = {...(last || {sample:null,correct:0,target:110,extra:0}),recovery:'none',help:0};
    let preview = last ? simulate(last) : null;
    el.innerHTML = `<section class="rr-house" aria-label="Sprig’s irrigation controller">
      <div class="rr-grid">
        <div class="py-scene rr-scene">
          <div class="rr-label"><strong>Two basil beds</strong><span class="rr-phase"></span></div>
          <div class="rr-image"></div>
          <div class="rr-readings"></div>
          <div class="rr-result" role="status" aria-atomic="true"></div>
          <div class="rr-ledger"></div>
        </div>
        <div class="py-panel py-controls rr-panel">
          <h2>Keep Sprig’s beds watered</h2>
          <p>Both beds need <b>80–110 mL</b> at noon and dusk. Keep <b>100 mL or more</b> in the tank. Prove you can restore the old timer if a probe fails.</p>
          <div class="rr-check">
            <strong>Check both probes</strong>
            <p>Dip both probes in the same test cup. Each probe’s error stays constant while connected.</p>
            <div class="rr-actions">
              <button type="button" data-relay="check-50">Test 50 mL</button>
              <button type="button" data-relay="check-100">Test 100 mL</button>
            </div>
          </div>
          <div class="rr-plan" hidden>
            <div class="rr-standard"></div>
            <p>Correct Sun’s reading. Top up to the target, adding the extra to Sun’s target only. By noon Sun loses 30 mL and Shade loses 10 mL.</p>
            ${buttons('correct','Sun correction in mL')}
            ${buttons('target','Shared target in mL')}
            ${buttons('extra','Extra for Sun in mL')}
            <button type="button" data-relay="test" class="py-main">Test until noon</button>
            <button type="button" data-relay="recheck">Check probes again</button>
          </div>
          <div class="rr-alarm" hidden>
            <h3>Sun probe offline</h3>
            <p class="rr-morning"></p>
            <p>By dusk Sun loses 15 mL and Shade loses 10 mL. Test a response from the same noon readings.</p>
            <button type="button" data-relay="repeat"></button>
            <button type="button" data-relay="timer">Roll back to timer · 15 and 10 mL</button>
            <button type="button" data-relay="edit">Revise morning rule</button>
          </div>
          <div class="rr-tools">
            <button type="button" data-relay="hint"></button>
            <details><summary>Model limits</summary>
              <p>These simulated basil beds grow in water. The probes report reservoir volume. The green bands mark the desired range. Independent gauges measure the actual outcome after each test.</p>
              <p>Each pump delivers exactly the requested top-up or zero if already full. The losses include uptake and evaporation. The timer ignores the probes. Real systems also depend on nutrients, pH and changing water demand.</p>
            </details>
          </div>
          <div class="rr-help" role="status"></div>
        </div>
        <div class="py-report py-controls rr-log" hidden>
          <div class="rr-tools">
            <label>Compare <select data-relay="compare" aria-label="Test to compare"></select></label>
            <button type="button" data-relay="replay"></button>
          </div>
          <div class="rr-past" aria-live="polite"></div>
        </div>
      </div>
    </section>`;
    const root = el.firstElementChild, $ = sel => root.querySelector(sel);
    const button = key => $('[data-relay="'+key+'"]');
    const select = button('compare');
    const reference = () => records[Number(select.value)];
    const known = () => replay ? reference() : draft;
    function add(record,i) {
      const option = root.ownerDocument.createElement('option');
      option.value = String(i);
      option.textContent = 'Test '+(i+1);
      select.prepend(option);
    }
    function compare() {
      const ref = reference();
      $('.rr-log').hidden = !ref;
      if (!ref) return;
      $('.rr-past').textContent = replay ? 'Replay only. Your controller is unchanged.' : verify(id,ref).summary;
    }
    function showHint() {
      const visible = replay ? 0 : level;
      button('hint').textContent = ['Ask Mira','Next hint','Worked example','Hide help'][visible];
      $('.rr-help').textContent = hints[visible];
    }
    function draw(animate = false) {
      const r = known(), m = replay ? simulate(r) : preview;
      const point = m?.dusk || m?.noon;
      const alarm = !!m?.ready;
      const state = !r.sample ? 'probe' : !m ? 'plan' : !alarm ? 'retry' : !m.dusk ? 'alarm' : m.ok ? 'passed' : 'repair';
      root.dataset.phase = state;
      root.dataset.replay = String(replay);
      const prefix = replay ? 'Replay · ' : '';
      $('.rr-phase').textContent = prefix + (m?.dusk ? 'Dusk' : m ? 'Noon' : 'Dawn');
      $('.rr-image').innerHTML = scene(m,animate);
      const values = point ? [...point.beds,point.left] : [start[0]+bias,start[1],supply];
      $('.rr-readings').innerHTML = [point ? 'Sun' : 'Sun probe',point ? 'Shade' : 'Shade probe','Tank'].map((label,i) =>
        `<span>${label}<b>${values[i]} mL</b></span>`).join('');
      const note = !m ? r.sample ? sampleText(r.sample) + ' Correct the probe before using its reading.' :
        'Sun and Shade show different volumes. Are the probes reliable?' : !m.dusk && m.ready ?
        'Both beds passed at noon. Sun’s probe just went offline. How will you irrigate at dusk?' : feedback(r,m);
      $('.rr-result').textContent = prefix + (point ? trace(point)+'. ' : '') + note;
      $('.rr-ledger').innerHTML = m ? step('Noon',m.noon) +
        (m.dusk ? step(m.restored ? 'Dusk on timer' : 'Dusk on repeat',m.dusk) : '') : '';
      $('.rr-check').hidden = !!r.sample;
      $('.rr-plan').hidden = !r.sample || alarm;
      $('.rr-alarm').hidden = !alarm;
      $('.rr-standard').textContent = r.sample ? sampleText(r.sample) : '';
      if (alarm) {
        $('.rr-morning').textContent = `Morning targets were ${r.target+r.extra} mL for Sun and ${r.target} mL for Shade. Sun correction ${sign(r.correct)} mL.`;
        button('repeat').textContent = `Repeat doses · ${m.noon.dose[0]} and ${m.noon.dose[1]} mL`;
      }
      for (const k of ['correct','target','extra']) for (const v of options[k])
        button(k+'-'+v).setAttribute('aria-pressed',String(v===r[k]));
      root.querySelectorAll('.rr-panel button').forEach(b=>b.setAttribute('aria-disabled',String(replay)));
      select.disabled = replay;
      button('replay').textContent = replay ? 'Return to plan' : 'Replay';
      showHint();
      compare();
    }
    function stage(key) {
      draw();
      button(key).focus({preventScroll:true});
      $('.rr-panel').scrollIntoView({block:'nearest'});
    }
    function run(recovery) {
      const record = {...draft,recovery};
      const result = simulate(record);
      if (!result) return;
      last = record;
      records.push(record);
      preview = result;
      draft = {...draft,help:level};
      add(record,records.length-1);
      select.value = String(Math.max(0,records.length-2));
      draw(true);
      $('.rr-scene').scrollIntoView({block:'nearest'});
      onRun(record);
    }
    function click(e) {
      const item = e.target.closest('button[data-relay]');
      if (!item || item.getAttribute('aria-disabled')==='true') return;
      const action = item.dataset.relay;
      if (action==='replay' && reference()) {
        replay = !replay;
        draw(replay);
        $(replay ? '.rr-scene' : '.rr-panel').scrollIntoView({block:'nearest'});
        return;
      }
      if (replay) return;
      if (action==='hint') {
        level = (level+1)%4;
        draft.help = Math.max(level,draft.help);
        showHint();
        return;
      }
      if (action==='check-50' || action==='check-100') {
        draft.sample = Number(action.slice(6));
        preview = null;
        stage('correct-'+draft.correct);
        return;
      }
      if (action==='recheck' || action==='edit') {
        preview = null;
        if (action==='recheck') draft.sample = null;
        stage(draft.sample ? 'correct-'+draft.correct : 'check-50');
        return;
      }
      if (action==='test' && draft.sample) {
        const m = morning(draft);
        if (!m.ready) return run('none');
        preview = m;
        draw(true);
        button('repeat').focus({preventScroll:true});
        $('.rr-scene').scrollIntoView({block:'nearest'});
        return;
      }
      if (preview?.ready && (action==='timer' || action==='repeat')) return run(action);
      const match = /^(correct|target|extra)-(-?\d+)$/.exec(action);
      if (!match || !options[match[1]].includes(Number(match[2]))) return;
      if (draft[match[1]]===Number(match[2])) return;
      draft[match[1]] = Number(match[2]);
      if (last) select.value = String(records.length-1);
      preview = null;
      draw();
    }
    records.forEach(add);
    if (records.length) select.value = String(Math.max(0,records.length-2));
    draw();
    w.MiraViews?.draft?.(el,()=>preview === null || !preview.dusk && preview.ready ?
      {draft,alarm:!!preview?.ready} : null, state=>{
      const r = state.draft;
      if (!r || r.recovery!=='none' || !valid(r.sample===null ? {...r,sample:50} : r)) return;
      draft = {...r};
      preview = state.alarm && r.sample && morning(r).ready ? morning(r) : null;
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
  const api = Object.freeze({accepts,simulate,verify,task,mount});
  w.RelayMission = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
