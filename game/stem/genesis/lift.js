/* From a need to a test · U10-P01-C01-T01
   OpenStax Physics §9.3, ideal pulleys. NASA Systems Engineering Handbook,
   Appendix C, measurable performance requirements. All trial data are synthetic. */
(function (w) {
  'use strict';
  const accepts = id => id === 'U10-P01-C01-T01';
  const settings = {weight:[6,7,8], strands:[2,3,4], rope:[900,1050,1200]};
  const pull = 3.5, minLoad = 7, minRise = 350;

  // Constant-speed idealization. The brake holds an overload at the base.
  // Only the chosen parcel's weight can count as demonstrated load.
  function trial(r) {
    if (!r || typeof r !== 'object' || Array.isArray(r) || Object.keys(r).length !== 4 ||
        !Object.hasOwn(r,'help') || ![0,1,2,3].includes(r.help) ||
        !Object.keys(settings).every(k => Object.hasOwn(r,k) && settings[k].includes(r[k]))) return null;
    const limit = pull*r.strands, stalled = r.weight > limit;
    const load = stalled ? 0 : r.weight, rise = stalled ? 0 : r.rope/r.strands;
    return {limit, stalled, load, rise, ok:load >= minLoad && rise >= minRise};
  }

  function report(r,p) {
    if (p.stalled) return `Brake locked. The ${r.weight} N parcel exceeds the ${p.limit} N limit by ${r.weight-p.limit} N. Winding more rope cannot start it. Add support or try a lighter parcel.`;
    const result = [`${r.rope} mm ÷ ${r.strands} strands = ${p.rise} mm of rise.`];
    if (p.ok) {
      result.push(`The ${p.load} N parcel cleared both limits in one run.`);
      if (p.rise === minRise || p.load === minLoad) result.push('A reading exactly at the minimum counts.');
    } else {
      if (p.load < minLoad) result.push(`The test parcel was ${minLoad-p.load} N too light. A higher lift rating cannot count as extra cargo.`);
      if (p.rise < minRise) {
        const fix = r.strands === 4 ? 'Even the longest pull falls short on four strands. Try fewer strands.' :
          'Wind more rope or try fewer strands.';
        result.push(`The tray stopped ${minRise-p.rise} mm below the shelf. ${fix}`);
      }
    }
    return result.join(' ');
  }

  function verify(id,r) {
    const p = accepts(id) && trial(r);
    if (!p) return null;
    const aid = ['', ' Mira’s measurement hint.', ' Mira’s comparison hint.', ' Mira’s worked example.'][r.help];
    const run = `${r.weight} N parcel · ${r.strands} strands · ${r.rope} mm set. Carried ${p.load} N through ${p.rise} mm. `;
    return {ok:p.ok, summary:run + report(r,p) + aid};
  }

  // Each list has a long, light run, a heavy, short run and one that
  // meets both requirements. A review also tests measurement uncertainty.
  function task(id,n = 0,advanced = false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n < 0) return null;
    n %= 10007;
    const unit = advanced ? 10 : [10,15,20][n%3];
    const load = (advanced ? 11 : 8) + n%7, goal = (advanced ? 50 : 43) + 3*n%13;
    const weight = load + (1+n%3)%3, travel = goal + (advanced ? 2 : 3) - n%3;
    const errN = advanced ? 2 + n%2 : 0, errMM = advanced ? 30 + 5*(n%4) : 0;
    const heavy = weight+4, short = goal-(advanced ? 2 : 3), far = travel+4;
    const rows = [[heavy,short],[load-1,far],[weight,travel]];
    const order = rows.slice(n%3).concat(rows.slice(0,n%3));
    const label = order.findIndex(([value]) => value === weight) + 1;
    const raw = distance => advanced ? (distance*unit+errMM)+' mm' : distance+' ticks';
    const log = order.map(([value,distance],i) =>
      `Run ${i+1} moved ${value+errN} N over ${raw(distance)}.`).join(' ');
    const scene = (advanced ? 'A sorting robot' : 'A mail cart') +
      ` must move at least ${load} N through at least ${goal*unit} mm in a single run. ` +
      (advanced ? `Both sensors can read high at once, by up to ${errN} N and ${errMM} mm. The display reports these readings. ` :
        `Each wheel tick means ${unit} mm of travel. `) + log;
    const q = (ask,number,unit,why,clue,diagnosis) =>
      ({ask,number,unit,why,clue,diagnosis,numericTolerance:0});
    const correct = advanced ? 'guaranteed ' : '';
    const prefix = advanced ? 'Use the lowest possible reading for each quantity. ' : '';
    const calc = advanced ? `${raw(travel)} − ${errMM} mm` : `${travel} × ${unit} mm`;
    const force = advanced ? `${weight+errN} − ${errN} = ${weight} N` : `${weight} N`;
    return {scene, questions:[
      q(`What is the longest ${correct}travel among runs that meet the load requirement${advanced ? ' even with sensor error' : ''}?`,
        travel*unit, 'mm', `The longest trip can only prove ${load-1} N. Run ${label} meets both limits with ${calc} = ${travel*unit} mm.`,
        prefix + 'Keep the runs with enough load. Compare their distances in millimeters.',
        {[far*unit]:'The farthest trip has too little proven load.', [short*unit]:'The heaviest parcel took a shorter trip.',
          [advanced ? travel*unit+errMM : travel]:advanced ? 'This is the displayed distance before allowing for error.' : 'That counts ticks. Convert to millimeters.'}),
      q(`What is the heaviest ${correct}load among runs that meet the travel requirement${advanced ? ' even with sensor error' : ''}?`,
        weight, 'N', `The heaviest parcel has only ${short*unit} mm of proven travel. Run ${label} covers enough distance with ${force}.`,
        prefix + 'Check each trip against the distance limit before comparing the weights.',
        {[heavy]:'The heaviest parcel fell short of the required distance.', [load-1]:'The farthest trip carried a lighter parcel.',
          ...(advanced ? {[weight+errN]:'The scale can read higher than the true load.'} : {})})
    ]};
  }

  const hints = [
    '',
    'Mira · Follow the bottom of the tray to the dashed shelf line. Pair its rise with the weight it carried on that trip.',
    'Mira · Keep the parcel and rope setting fixed. With more strands, the same pull can carry more weight. How far does each strand shorten?',
    'Mira · A different winch pulls up to 2 N. Three strands can lift 3 × 2 = 6 N. Winding 720 mm raises a 5 N parcel by 720 ÷ 3 = 240 mm. That meets a brief for 5 N over 220 mm.'
  ];

  const series = (count,fn) => Array.from({length:count},(_,i) => fn(i)).join('');

  // The i-th bend redirects rope moving at i times the tray speed relative
  // to its axle (count from 1). At the drum the speed ratio is r.strands.
  function wheel(x,y,angle,radius = 21) {
    return `<g transform="translate(${x} ${y}) scale(${radius/21})">
      <circle r="21" fill="#253957" stroke="#859abc" stroke-width="3"/>
      <g class="lf-spin" style="--turn:${angle}rad">
        <circle r="15" stroke="#91c3e1" stroke-width="5" stroke-dasharray="17 6.56"/>
        <path d="M0 -16V16M-16 0H16" stroke="#c3e3ee" stroke-width="4"/>
        <circle cy="-15" r="4.5" fill="#ffd275"/>
      </g>
      <circle r="6" fill="#577089" stroke="#d6edff" stroke-width="2"/>
    </g>`;
  }

  function rig(r,rise) {
    const scale = .31, shift = rise*scale, top = 45, bottom = 282, floor = 367;
    const shelf = floor-minRise*scale, x = i => 254 + (i-(r.strands-1)/2)*42;
    const cable = d => `<path d="${d}" stroke="#ffcf75" stroke-width="5"/>`;
    const anchor = `<path d="M${x(0)} 0v23" stroke="#d4eaf4" stroke-width="7"/>
      <circle cx="${x(0)}" r="6" stroke="#ffdf87" fill="#254564" stroke-width="3"/>`;
    let fixed = '', moving = '';
    if (r.strands%2) moving += anchor;
    else fixed += `<g transform="translate(0 ${top}) scale(1 -1)">${anchor}</g>`;
    for (let i = 1; i <= r.strands; i++) {
      const left = x(i-1), turn = i*shift/21;
      if ((r.strands-i)%2) {
        moving += `<path d="M${left+21} 0v29" stroke="#7590aa" stroke-width="9"/>` +
          wheel(left+21,0,-turn) + cable(`M${left} 0a21 21 0 0 0 42 0`);
      } else {
        fixed += `<path d="M${left+21} 10v35" stroke="#577692" stroke-width="11"/>` +
          wheel(left+21,top,turn) + cable(`M${left} ${top}` +
          (i === r.strands ? 'a21 21 0 0 1 21 -21H463' : 'a21 21 0 0 1 42 0'));
      }
    }
    const description = `${r.strands} strands support a tray with a ${r.weight} N parcel. Tray base at ${rise} mm. Dashed shelf line at ${minRise} mm.`;
    return `<svg viewBox="0 0 560 390" fill="none" role="img" aria-label="${description}" focusable="false"
      stroke-linejoin="round" stroke-linecap="round" style="--shift:${-shift}px;--length:${1-shift/(bottom-top)}">
      <path d="M0 367H560V390H0Z" fill="#101b31"/>
      <g stroke="#6086ab" opacity=".55">
        <path d="M138 10V366M370 10V366M494 58V367" stroke-width="13"/>
        <path d="M142 10V365M366 10V365M491 58V365" stroke-width="3" stroke="#b6deff"/>
        ${series(6,i => `<path d="M404 ${62+50*i}l86 49h-86l86 -49" stroke-width="4"/>`)}
      </g>
      <path d="M0 12H560M0 374H560" stroke="#486687" stroke-width="18"/>
      <path d="M0 5H560M0 367H560" stroke="#8eb4cd" stroke-width="4"/>
      <path d="M400 73H560V127H400Z" fill="#10273c" stroke="#6791b5" stroke-width="3"/>
      <path d="M412 90H547M412 103H547M412 116H547" stroke="#56799a" stroke-width="4" stroke-dasharray="13 8"/>
      <path d="M390 ${shelf}H560v28H417Z" fill="#d48544" stroke="#ffc267" stroke-width="3"/>
      <path d="M413 ${shelf+5}H551" stroke="#fff3b5" stroke-width="5" stroke-dasharray="17 10"/>
      <path d="M76 171V367" stroke="#bddced" stroke-width="4"/>
      ${series(13,i => `<path d="M76 ${floor-i*50*scale}h${i%2 ? 12 : 24}" stroke="#bddced" stroke-width="3"/>`)}
      <path d="M71 ${shelf}H400" stroke="#8ffce4" stroke-width="4" stroke-dasharray="9 8"/>
      <g fill="#effafa" text-anchor="end" stroke="#0a1c2c" stroke-width="5" paint-order="stroke" font-size="26" font-weight="650">
        <text x="64" y="189">600</text><text x="64" y="${shelf+9}" fill="#92ffe5">350</text><text x="64" y="374">0</text>
      </g>
      <path d="M440 46H535V78H440Z" fill="#247089" stroke="#85d9ef" stroke-width="4"/>
      ${wheel(463,51,r.strands*shift/27,27)}${fixed}
      <g transform="translate(0 ${top})"><g class="lf-lines">
        ${series(r.strands,i => cable(`M${x(i)} 0V${bottom-top}`))}
      </g></g>
      <g transform="translate(0 ${bottom})"><g class="lf-tray">
        <path d="M181 26H327L335 79H173Z" fill="#102639" stroke="#98bdd0" stroke-width="6"/>
        ${moving}
        <rect x="179" y="22" width="150" height="11" rx="5" fill="#95bdd4"/>
        <rect x="193" y="33" width="122" height="45" rx="5" fill="#c26c36" stroke="#ffcc75" stroke-width="3"/>
        <path d="M198 39H309M203 38V75M305 38V75" stroke="#ffe598" stroke-width="5"/>
        <rect x="217" y="40" width="74" height="35" rx="5" fill="#41293a"/>
        <text x="254" y="67" font-size="28" text-anchor="middle" font-weight="700" fill="#fff1cd">${r.weight} N</text>
        <path d="M106 85l18 -9v6h225v3Z" fill="#fff"/>
        <path d="M168 81H340" stroke="#ccf5ff" stroke-width="8"/>
      </g></g>
    </svg>`;
  }

  function choices(key,title,unit) {
    return `<div class="lf-choice" role="group" aria-label="${title}">
      <strong>${title}</strong><div>${settings[key].map(n =>
        `<button type="button" data-lift="${key}-${n}" aria-label="${n} ${unit}">${n}</button>`).join('')}</div></div>`;
  }

  function mount(el,id,{saved = [],onRun} = {}) {
    if (!accepts(id)) return () => {};
    const runs = saved.filter(trial);
    let draft = {...(runs.at(-1) || {weight:8,strands:4,rope:1200}),help:0};
    let tested = !!runs.length, replay = false, level = 0;
    el.innerHTML = `<section class="lf-bay" aria-label="Parcel lift workshop">
      <div class="lf-grid">
        <div class="py-scene lf-scene">
          <div class="lf-head"><strong>Rise in mm</strong><span class="lf-phase"></span></div>
          <div class="lf-art"></div>
          <div class="lf-meters">
            <span>Lift limit<b></b></span><span>Carried<b></b></span><span>Rise<b></b></span>
          </div>
          <div class="lf-result" role="status" aria-atomic="true"></div>
        </div>
        <div class="py-panel py-controls lf-panel">
          <h2>Reach the mail shelf</h2>
          <p>The mailroom needs a lift that carries at least <b>7 N</b> through at least <b>350 mm</b> in one run. Can you prove it works?</p>
          ${choices('weight','Parcel weight in newtons (N)','newtons')}
          ${choices('strands','Supporting strands','supporting strands')}
          ${choices('rope','Rope to wind in mm','millimeters')}
          <button type="button" class="py-main" data-lift="run">Test the lift</button>
          <div class="lf-tools">
            <button type="button" data-lift="hint"></button>
            <details><summary>Model limits</summary>
              <p>This simulated winch can pull with up to 3.5 N. Each vertical strand shares the weight equally. The lift limit is 3.5 N times the strand count.</p>
              <p>Each strand shortens by the rise of the tray. An overload locks the brake. We ignore friction, stretch, acceleration and equipment weight. A single run cannot prove durability.</p>
            </details>
          </div>
          <div class="lf-help" role="status"></div>
        </div>
        <div class="py-report py-controls lf-log" hidden>
          <div class="lf-tools">
            <label>Compare <select data-lift="compare" aria-label="Run to compare"></select></label>
            <button type="button" data-lift="replay"></button>
          </div>
          <div class="lf-past" aria-live="polite"></div>
        </div>
      </div>
    </section>`;

    const root = el.firstElementChild, $ = sel => root.querySelector(sel);
    const control = key => $('[data-lift="'+key+'"]');
    const select = control('compare'), reference = () => runs[Number(select.value)];
    const lock = (key,value) => control(key).setAttribute('aria-disabled',String(value));
    function add(r,index) {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = 'Run ' + (index+1);
      select.prepend(option);
    }
    function compare() {
      const ref = reference();
      $('.lf-log').hidden = !ref;
      if (!ref) return;
      const past = trial(ref), current = trial(draft);
      const change = n => n > 0 ? '+' + n : String(n);
      let message = verify(id,ref).summary;
      if (replay) message = 'Replay only. Your settings are safe.';
      else if (tested && ref === runs.at(-1)) message = 'This is the latest test.';
      else if (tested) {
        message += ` Change in carried weight ${change(current.load-past.load)} N. Change in rise ${change(current.rise-past.rise)} mm.`;
        if (!past.ok && !current.ok && Math.max(past.rise,current.rise) >= minRise && Math.max(past.load,current.load) >= minLoad)
          message += 'The higher load and the greater rise came from different tests. Neither run demonstrated both.';
      }
      $('.lf-past').textContent = message;
    }
    function showHint() {
      const shown = replay ? 0 : level;
      control('hint').textContent = ['Ask Mira','Next hint','Worked example','Hide help'][shown];
      $('.lf-help').textContent = hints[shown];
    }
    function draw(animate = false) {
      const r = replay ? reference() : tested ? runs.at(-1) : draft;
      const p = trial(r), after = replay || tested;
      const state = !after ? 'Ready' : p.stalled ? 'Locked' : p.ok ? 'Passed' : 'Short';
      root.dataset.phase = state.toLowerCase();
      root.dataset.replay = String(replay);
      const prefix = replay ? 'Replay · ' : '';
      $('.lf-phase').textContent = prefix + state;
      const art = $('.lf-art');
      art.classList.toggle('lf-play',animate);
      art.innerHTML = rig(r,after ? p.rise : 0);
      const readings = [p.limit+' N',after ? p.load+' N' : '—',after ? p.rise+' mm' : '0 mm'];
      root.querySelectorAll('.lf-meters b').forEach((b,i) => { b.textContent = readings[i]; });
      $('.lf-result').textContent = after ? prefix + `${state}. Carried ${p.load} N through ${p.rise} mm. ` + report(r,p) :
        `Each gold strand can support up to ${pull} N. The tray starts at zero. ` +
        (runs.length ? 'Will its base reach the dashed line?' : 'Yesterday’s lift moved 8 N over 300 mm, then 6 N over 400 mm. Did either run prove enough?');
      for (const [key,values] of Object.entries(settings)) for (const value of values) {
        const name = key+'-'+value;
        control(name).setAttribute('aria-pressed',String(value === r[key]));
        lock(name,replay);
      }
      lock('hint',replay);
      lock('run',replay);
      select.disabled = replay;
      control('replay').textContent = replay ? 'Return to plan' : 'Replay';
      showHint();
      compare();
    }
    function click(event) {
      const button = event.target.closest('button[data-lift]');
      if (!button || button.getAttribute('aria-disabled') === 'true') return;
      const name = button.dataset.lift;
      if (name === 'replay' && reference()) {
        replay = !replay;
        draw(replay);
        $(replay ? '.lf-scene' : '.lf-panel').scrollIntoView({block:'nearest'});
        return;
      }
      if (replay) return;
      if (name === 'hint') {
        level = (level+1)%4;
        draft = {...draft,help:Math.max(level,draft.help)};
        showHint();
        return;
      }
      if (name === 'run') {
        const record = draft;
        runs.push(record);
        tested = true;
        draft = {...record,help:level};
        add(record,runs.length-1);
        select.value = String(Math.max(0,runs.length-2));
        draw(true);
        $('.lf-scene').scrollIntoView({block:'nearest'});
        onRun(record);
        return;
      }
      const [key,value] = name.split('-');
      if (!Object.hasOwn(settings,key) || !settings[key].includes(+value) || draft[key] === +value) return;
      if (tested) select.value = String(runs.length-1);
      tested = false;
      draft = {...draft,[key]:+value};
      draw();
    }
    runs.forEach(add);
    if (runs.length) select.value = String(Math.max(0,runs.length-2));
    draw();
    root.addEventListener('click',click);
    select.addEventListener('change',compare);
    return () => {
      root.removeEventListener('click',click);
      select.removeEventListener('change',compare);
      root.remove();
    };
  }

  const api = Object.freeze({accepts,trial,verify,task,mount});
  w.LiftMission = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
