/* Gravity · U09-P01-C02-T01. Synthetic, isolated spherical world, G = 1.
   https://science.nasa.gov/learn/basics-of-space-flight/chapter3-2/
   https://orbital-mechanics.space/the-orbit-equation/the-orbit-equation/
   https://orbital-mechanics.space/time-since-periapsis-and-keplers-equation/time-since-periapsis/
*/
(function (w) {
  'use strict';
  const accepts = id => id === 'U09-P01-C02-T01';
  const surface = 0.8, horizon = 5, turn = 2*Math.PI;
  const settings = {
    mass: [9, 18, 9, 'World mass M', ''],
    radius: [1, 3, 1, 'Distance from center r', ' L'],
    speed: [0.5, 6, 0.5, 'Sideways speed', ' L/t']
  };
  const initial = { mass:9, radius:2, speed:1.5, help:0 };
  const fmt = x => String(Number(x.toFixed(2)));
  const clamp = x => Math.max(-1,Math.min(x,1));

  function valid(r) {
    if (!r || typeof r !== 'object' || Array.isArray(r) || Object.keys(r).length !== 4 ||
        !Object.hasOwn(r,'help') || ![0,1,2,3].includes(r.help)) return false;
    return Object.entries(settings).every(([key,[min,max,step]]) =>
      Object.hasOwn(r,key) && Number.isFinite(r[key]) && r[key]>=min && r[key]<=max &&
      Number.isInteger((r[key]-min)/step));
  }

  // Initial position (r,0), velocity (0,v). Signed eccentricity places
  // either apsis at launch. Escape includes zero energy. The opposite
  // apsis is r²v²/(2M−rv²) on an ellipse. Cross multiply by 5 for exact
  // contact at 4/5 L. Never grade a pixel, elapsed time or rounded value.
  function flight(record) {
    if (!valid(record)) return null;
    const {mass, radius, speed} = record;
    const rv2 = radius*speed*speed, margin = 2*mass-rv2, e = (rv2-mass)/mass;
    const contact = 5*radius*rv2 - 4*margin;
    const result = margin <= 0 ? 'escape' : contact <= 0 ? 'impact' : 'orbit';
    const shape = e === 0 ? 'circle' : e < 1 ? 'ellipse' : e === 1 ? 'parabola' : 'hyperbola';
    const low = e >= 0 ? radius : result === 'impact' ? surface : radius*rv2/margin;
    const high = margin <= 0 ? Infinity : e <= 0 ? radius : radius*rv2/margin;
    // Parameter u is eccentric anomaly, Barker's tan(ν/2), or hyperbolic
    // anomaly. All three clocks increase continuously from zero.
    let end, time, point;
    if (margin > 0) {
      const a = radius*mass/margin, b = a*Math.sqrt(1-e*e);
      end = result === 'orbit' ? turn : contact === 0 ? Math.PI : Math.acos(clamp((1-surface/a)/e));
      point = u => [a*(Math.cos(u)-e), b*Math.sin(u)];
      time = u => Math.sqrt(a**3/mass)*(u-e*Math.sin(u));
    } else if (margin === 0) {
      end = Math.sqrt(horizon/radius-1);
      point = u => [radius*(1-u*u), 2*radius*u];
      time = u => Math.sqrt(2*radius**3/mass)*(u+u**3/3);
    } else {
      const a = -radius*mass/margin, b = a*Math.sqrt(e*e-1);
      end = Math.acosh((horizon/a+1)/e);
      point = u => [a*(e-Math.cosh(u)), b*Math.sinh(u)];
      time = u => Math.sqrt(a**3/mass)*(e*Math.sinh(u)-u);
    }
    return { mass,radius,speed,e,shape,result,low,high,g:mass/radius**2,graze:contact===0,
      end,point,time,duration:time(end) };
  }

  // Invert the physical clock so equal time intervals sweep equal areas.
  // Playback duration is compressed independently for each launch.
  function sample(p, fraction) {
    const f = Math.min(1,Math.max(0,fraction)), time = f*p.duration;
    let lo = 0, hi = p.end;
    if (f>0 && f<1) {
      for (let i=0; i<38; i++) {
        const u = (lo+hi)/2;
        if (p.time(u) < time) lo = u;
        else hi = u;
      }
    }
    const u = f === 0 ? 0 : f === 1 ? p.end : (lo+hi)/2;
    const at = f === 0 || (f === 1 && p.result==='orbit') ? [p.radius,0] : p.point(u);
    const [x,y] = at, r = Math.hypot(x,y);
    const vx = -y/r, vy = p.e+x/r;
    return { at,r,g:p.mass/(r*r),time,u,speed:p.mass*Math.hypot(vx,vy)/(p.radius*p.speed),
      heading:Math.atan2(-vy,vx)*180/Math.PI, inward:Math.atan2(y,-x)*180/Math.PI };
  }

  function outcome(p) {
    if (p.result === 'impact') {
      const hit = p.graze ? 'grazes' : 'hits';
      return `Impact. Kite ${hit} the surface at ${surface} L after ${fmt(p.duration)} t. Too little sideways speed to clear the world.`;
    }
    if (p.result === 'escape') {
      const boundary = p.e===1 ? 'equals' : 'exceeds';
      return `Signal lost. Speed ${boundary} escape speed (${fmt(Math.sqrt(2*p.mass/p.radius))} L/t). The ${p.shape} continues beyond ${horizon} L and never returns.`;
    }
    return `Relay online. Kite completes a full ${p.shape} in ${fmt(p.duration)} t. Closest approach ${fmt(p.low)} L, clearance ${fmt(p.low-surface)} L. Gravity keeps turning the probe.`;
  }

  function verify(id,record) {
    const p = accepts(id) && flight(record);
    if (!p) return null;
    const help = ['', ' Mira’s clue.', ' Mira’s experiment.', ' Mira’s worked example.'][record.help];
    const start = `M = ${p.mass}, r = ${p.radius} L, speed ${p.speed} L/t, g = ${fmt(p.g)} L/t² inward.`;
    return { ok:p.result==='orbit', summary:start+' '+outcome(p)+help };
  }

  // Transfer uses height above the surface and an irrelevant probe mass.
  // Review inverts the measurement, then changes BOTH world and distance.
  function task(id,n=0,advanced=false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n<0) return null;
    n %= 10007;
    const size = 1+n%3, height = 1+Math.floor(n/3)%3, r = size+height;
    const factor = 2+n%2, base = 2+n%7, g = base*factor**2, mass = g*r*r;
    const rule = 'Use g = M/r² in model units. Each probe is tiny compared with the world it surveys.';
    const q = (ask,number,unit,why,clue,diagnosis) => ({ask,number,unit,why,clue,diagnosis,numericTolerance:0});
    if (!advanced) {
      const scene = `A camera falls freely ${height} L above a spherical moon of radius ${size} L and mass ${mass}. A second camera with twice the mass of the first falls freely ${factor} times as far from the moon’s center. ${rule}`;
      return {scene, questions:[
        q('What inward acceleration does the first camera experience?',g,'L/t²',
          `Center distance is ${size} + ${height} = ${r} L. Gravity gives ${mass} ÷ ${r}² = ${g} L/t².`,
          'Which two distances add up to the distance from the center?',
          {[mass/r]:'You divided by distance once. Square the distance.'}),
        q('What inward acceleration does the second camera experience?',base,'L/t²',
          `The center distance grew by a factor of ${factor}. Acceleration falls to ${g} ÷ ${factor}² = ${base} L/t² regardless of camera mass.`,
          'Changing a camera’s mass changes its weight. What sets its acceleration?',
          {[base*factor]:'Square the distance factor. The camera’s own mass drops out.',[g]:'Check how far each probe is from the center.'})
      ]};
    }
    const scale = 2+Math.floor(n/2)%2;
    const scene = `A probe measures inward acceleration ${g} L/t² at ${height} L above a spherical world of radius ${size} L. A second probe surveys a world with ${scale} times the mass at ${factor*r} L from its center. ${rule}`;
    return {scene, questions:[
      q('What mass does the first world have?',mass,'mass units',
        `The first distance is ${size} + ${height} = ${r} L. Recover M by multiplying ${g} by ${r}², giving ${mass}.`,
        'Start with the distance from the center, then undo the division in the field equation.',
        {[g*r]:'Multiply by the square of the center distance.'}),
      q('What inward acceleration should the second probe measure?',scale*base,'L/t²',
        `The second world has mass ${scale*mass}. At ${factor*r} L the field is ${scale*mass} ÷ ${factor*r}² = ${scale*base} L/t².`,
        'Apply the mass change and the distance change separately.',
        {[base]:'The second world has more mass.',[scale*g]:'You also need the second center distance.'})
    ]};
  }

  function hint(p,level) {
    const experiment = p.result === 'impact' ? 'Raise speed and keep M and r fixed. Can Kite get around the horizon before it falls?' :
      p.result === 'escape' ? 'Reduce speed with M and r fixed. Does the arc bend back?' :
      'Hold the speed and distance steady. Can a change in world mass break the orbit?';
    return ['', 'Mira · Watch the inward pull g. Compare r = 1 and r = 2 at the same mass. Does doubling distance cut g in half?',
      'Mira · Twice as far gives one quarter of the pull. Twice the world mass doubles it. '+experiment,
      'Mira · On another world with M = 16, moving from r = 2 to 4 L changes g from 16 ÷ 4 = 4 to 16 ÷ 16 = 1 L/t². For a circle, speed squared equals g × r. At r = 4 that gives speed 2 L/t. A clear ellipse works too.'][level];
  }

  function compare(p,q) {
    const same = p.mass===q.mass && p.radius===q.radius;
    if (same) return p.speed===q.speed ? 'Same launch settings.' : 'Same starting pull. Only the sideways speed changed.';
    const gcd = (a,b) => b ? gcd(b,a%b) : a;
    const a = p.mass*q.radius**2, b = q.mass*p.radius**2, common = gcd(a,b);
    const change = a===b ? 'the same as before' : b===common ? `${a/b} times the earlier value` :
      `${a/common}/${b/common} of the earlier value`;
    return `Starting pull is ${change}. `+(p.mass===q.mass ? 'Only center distance enters the denominator, squared.' :
      p.radius===q.radius ? 'At fixed distance, pull scales with world mass.' : 'Both world mass and center distance changed.');
  }

  const steps = 160;
  function track(p) {
    return Array.from({length:steps+1}, (_,i) => p.point(p.end*i/steps));
  }

  // One isotropic projection for the surface, both paths and the probe.
  // Keep the 1, 2 and 3 L launch marks visible even on a short flight.
  function camera(points) {
    const xs = points.map(a=>a[0]), ys = points.map(a=>a[1]);
    const left = Math.min(-1.45,...xs), right = Math.max(3,...xs);
    const bottom = Math.min(-1.25,...ys), top = Math.max(1.25,...ys);
    const unit = Math.min(500/(right-left),268/(top-bottom));
    const project = ([x,y]) => [300+unit*(x-(left+right)/2),184-unit*(y-(top+bottom)/2)];
    return {unit, project};
  }

  let serial = 0;
  function planet(id,x,y,r) {
    // All terrain stays inside the hard boundary at radius 0.8.
    const craters = [[-38,-42,19],[26,13,28],[-55,22,10],[16,-54,8],[-14,54,16],[58,-29,11]];
    return `<defs>
      <radialGradient id="${id}rock" cx="27%" cy="22%" r="74%">
        <stop stop-color="#fff0bf"/><stop offset=".33" stop-color="#ffae64"/>
        <stop offset=".67" stop-color="#c75a46"/><stop offset=".86" stop-color="#713557"/><stop offset="1" stop-color="#321f47"/>
      </radialGradient>
      <radialGradient id="${id}halo"><stop offset=".64" stop-color="#ffac74" stop-opacity=".34"/>
        <stop offset="1" stop-color="#d56038" stop-opacity="0"/></radialGradient>
      <clipPath id="${id}clip"><circle r="100"/></clipPath>
    </defs>
    <g transform="translate(${x} ${y}) scale(${r/100})">
      <circle r="138" fill="url(#${id}halo)"/>
      <circle r="100" fill="url(#${id}rock)"/>
      <g clip-path="url(#${id}clip)">
        <path d="M-108 -23 Q-95 -44 -62 -26T-8 -22Q15 -29 29 -16T79 -19L110 -40V-21Q52 20 28 -3T-16 -7Q-23 4 -48 -5T-100 3Z" fill="#a63946" opacity=".35"/>
        <path d="M-99 24 Q-73 4 -33 24T33 49T99 27V67L55 100H-64Z" fill="#512553" opacity=".23"/>
        <path d="M-96 -13Q-73 -24 -65 -19T-35 -15 M-77 40Q-56 31 -41 42 M1 -78Q37 -53 62 -60" stroke="#ffdf97" stroke-width="4" opacity=".48"/>
        ${craters.map(([cx,cy,s])=>`<g transform="translate(${cx} ${cy}) scale(${s/10})">
          <circle r="10" fill="#622142" opacity=".34"/><path d="M-9 4 Q1 12 9 3" stroke="#ffcf95" opacity=".55" stroke-width="1.7"/>
          <path d="M-9 0Q-2 -11 7 -6" stroke="#7d3641" opacity=".52" stroke-width="2.4"/></g>`).join('')}
        <path d="M-23 99Q79 32 59 -83L132 -5 82 100Z" fill="#1b1937" opacity=".42"/>
        <circle r="99" stroke="#ffe4a7" stroke-width="2" opacity=".68"/>
      </g>
    </g>`;
  }

  function chart(id,p,ref,ready,finished) {
    const dots = ready ? [] : track(p);
    const ghost = ref ? track(ref) : [];
    const {unit,project} = camera([...dots,...ghost]);
    const [x,y] = project([0,0]), release = project([p.radius,0]);
    const pin = v => project(v).map(fmt).join(' ');
    const path = dots.map(pin), end = path.at(-1);
    const color = p.result==='orbit' ? '#76ffee' : '#ffbfa4';
    const signal = p.result==='impact' ?
      '<circle r="19" stroke-dasharray="10 7"/><path d="M-9 -9L9 9M-9 9L9 -9"/>' :
      p.result==='escape' ? `<path d="M-5 -12L6 0-5 12 M9 -12L20 0 9 12" transform="rotate(${sample(p,1).heading})"/>` :
      '<circle r="22" stroke-dasharray="19 7"/><circle r="29" stroke-width="1.6"/>';
    const marks = finished && p.result==='orbit' ? Array.from({length:7},(_,i) =>
      `<circle transform="translate(${pin(sample(p,(i+1)/8).at)})" r="4.6" fill="#cffff4" stroke="#11596a" stroke-width="2"/>`).join('') : '';
    const desc = `Sideways launch from ${p.radius} L at ${p.speed} L/t with inward pull ${fmt(p.g)} L/t². `+
      (finished ? outcome(p) : 'Kite starts to the right of the center and moves upward.');
    const svg = `<svg viewBox="0 0 600 368" role="img" aria-label="${desc}" focusable="false" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g stroke="#87d5ff" stroke-width="1.3" opacity=".32">
        ${[1,2,3].map(n=>`<circle cx="${x}" cy="${y}" r="${n*unit}" stroke-dasharray="2 9"/>`).join('')}
      </g>
      ${planet(id,x,y,surface*unit)}
      <path d="M${x} ${y}H${x+3*unit}" stroke="#e3f1ff" opacity=".6" stroke-width="1.8" stroke-dasharray="7 7"/>
      <path d="M${x-6} ${y}h12m-6 -6v12" stroke="#fffbcf" stroke-width="3"/>
      ${[1,2,3].map(n=>`<path d="M${x+n*unit} ${y-5}v10" stroke="#dcefff" stroke-width="2.4"/>`).join('')}
      ${ref ? `<path d="M${ghost.map(pin).join(' L')}" stroke="#ecdfff" stroke-width="3" stroke-dasharray="6 9" opacity=".84"/>` : ''}
      <circle transform="translate(${release})" r="7.5" fill="#061c36" stroke="#c1fff9" stroke-width="2"/>
      <path class="ob-track" d="${finished ? 'M'+path.join(' L') : 'M'+release}" stroke="${finished ? color : '#76ffee'}" stroke-width="4"/>
      ${marks}
      <g class="ob-probe">
        <g class="ob-force"><path d="M16 0H43 M35 -6L44 0 35 6" stroke="#142037" stroke-width="8"/>
          <path d="M16 0H43 M35 -6L44 0 35 6" stroke="#ffda79" stroke-width="4.4"/></g>
        <g class="ob-vector">
          <path d="M15 0H42" stroke="#86fff2" stroke-width="3"/><path d="M33 -7L46 0 33 7 36 0Z" fill="#86fff2"/>
          <g stroke="#162748" stroke-width="2">
            <path d="M0 -20V20" stroke="#f2cb81" stroke-width="4"/>
            <path d="M-7 -24H7V-11H-7Z M-7 11H7V24H-7Z" fill="#709aff" stroke="#c0eaff"/>
            <path d="M-7 -18H7 M-7 18H7 M0 -24V-11M0 11V24" stroke-width="1.3"/>
            <path d="M-11 -7L4 -9 12 0 4 9 -11 7Z" fill="#fff0c4"/>
            <path d="M-10 -6H-3V6H-10Z" fill="#fea742" stroke="none"/>
            <circle cx="3" r="4" fill="#213c69"/><circle cx="3" r="1.8" fill="#b9f7ff" stroke="none"/>
          </g>
          <circle r="2.5" fill="white"/>
        </g>
      </g>
      ${finished ? `<g class="ob-end" transform="translate(${end})" stroke="${color}" stroke-width="4">${signal}</g>` : ''}
    </svg>`;
    return {svg,project,path,unit};
  }

  const button = (key,label,attrs='') => `<button type="button" data-orbit="${key}" ${attrs}>${label}</button>`;
  function dial([key,[,,step,name,unit]]) {
    const change = (dir,sign,word) => button(key+'-'+dir,sign,`aria-label="${word} ${name.toLowerCase()} by ${step}${unit}"`);
    return `<div class="ob-dial" role="group" aria-label="${name}"><span>${name}</span>
      <div>${change('minus','−','Decrease')}<output class="ob-${key}" aria-label="${name}"></output>${change('plus','+','Increase')}</div></div>`;
  }

  function mount(el,id,{saved=[],onRun}={}) {
    if (!accepts(id)) return () => {};
    const history = saved.filter(valid), uid = 'kite'+(++serial);
    let draft = history.at(-1) || initial, reference = history.length-1;
    let done = history.length>0, replay = false, flying = false, level = 0, cursor = 1;
    let frame, generation = 0, path, plot;
    const motion = w.matchMedia('(prefers-reduced-motion: reduce)');
    el.innerHTML = `<section class="orbit-table" aria-label="Kite flight table">
      <div class="ob-grid">
        <div class="py-scene ob-display">
          <div class="ob-strip"><strong>KITE · <span class="ob-state"></span></strong><span class="ob-clock"></span></div>
          <div class="ob-sky"></div>
          <div class="ob-legend"><span>➤ Motion</span><span>➞ Gravity</span><span>1 L rings</span></div>
          <div class="ob-data"><span>Distance <b class="ob-range"></b></span><span>Speed <b class="ob-rate"></b></span><span>Inward pull <b class="ob-accel"></b></span></div>
          <div class="ob-read" role="status" aria-atomic="true"></div>
          <label class="ob-time" hidden>Inspect flight <input type="range" min="0" max="100" value="100" data-orbit="time"></label>
          <div class="ob-flight" hidden>${button('stop','Stop flight')}${button('skip','Show result')}</div>
        </div>
        <div class="py-panel py-controls ob-console">
          <h2>Put Kite in orbit</h2>
          <p>The crater crew needs a radio relay. Release Kite sideways so it circles back without touching the world or escaping.</p>
          ${Object.entries(settings).map(dial).join('')}
          <div class="ob-field"></div>
          ${button('launch','Launch Kite','class="py-main"')}
          ${button('hint','Mira’s clue')}
          <div class="ob-hint" role="status"></div>
          <details><summary>How the model works</summary>
            <p>Kite is a tiny probe. Only the gravity of a spherical world pulls on it. The surface is 0.8 L from the center. Touching counts as impact.</p>
            <p>We use model lengths L and ticks t, with gravity constant G = 1. At center distance r, inward acceleration is world mass M divided by r squared.</p>
            <p>Arrows show direction only. The white dot marks Kite’s position on the enlarged icon. Dots on a closed path mark equal time intervals. Each flight has its own zoom and playback speed. Values round to hundredths.</p>
            <p>A circle needs speed squared = M/r. At twice that squared speed or more, Kite escapes. The display follows escape to 5 L.</p>
          </details>
        </div>
        <div class="py-report ob-log" hidden>
          <div class="ob-tools"><label>Compare <select data-orbit="compare" aria-label="Flight to compare"></select></label>${button('replay','Replay')}</div>
          <div class="ob-summary"></div>
          <div class="ob-diff" aria-live="polite"></div>
        </div>
      </div>
    </section>`;
    const root = el.firstElementChild, $ = selector => root.querySelector(selector);
    const control = key => $('[data-orbit="'+key+'"]');
    const set = (node,value) => { if (node.textContent!==value) node.textContent = value; };
    const disable = (key,value) => control(key).setAttribute('aria-disabled',String(value));
    const select = control('compare'), slider = control('time'), reading = $('.ob-read');
    function options() {
      select.innerHTML = history.map((r,i) => `<option value="${i}">#${i+1} · ${flight(r).result}</option>`).reverse().join('');
    }

    function position(f) {
      const now = sample(path,f);
      const at = plot.project(now.at);
      $('.ob-probe').setAttribute('transform',`translate(${at})`);
      $('.ob-force').setAttribute('transform',`rotate(${now.inward}) scale(${Math.min(1,now.r*plot.unit/45)})`);
      $('.ob-vector').setAttribute('transform',`rotate(${now.heading})`);
      if (flying) {
        const next = 1+Math.floor(now.u/path.end*steps);
        $('.ob-track').setAttribute('d','M'+plot.path.slice(0,next).join(' L')+' L'+at);
      }
      const lost = path.result!=='orbit' && f===1;
      $('.ob-probe').setAttribute('visibility',lost ? 'hidden' : 'visible');
      if (!flying && (done || replay)) {
        $('.ob-end').setAttribute('visibility',f===1 ? 'visible' : 'hidden');
        slider.value = Math.round(f*100);
        slider.setAttribute('aria-valuetext',`Time ${fmt(now.time)} t, center distance ${fmt(now.r)} L, speed ${fmt(now.speed)} L/t, inward pull ${fmt(now.g)} L/t².`);
      }
      set($('.ob-range'),fmt(now.r)+' L');
      set($('.ob-accel'),fmt(now.g)+' L/t²');
      set($('.ob-rate'),fmt(now.speed)+' L/t');
      set($('.ob-clock'),fmt(now.time)+' t');
    }

    function draw() {
      const record = replay ? history[reference] : draft;
      const finished = !flying && (done || replay), locked = flying || replay;
      const ref = reference>=0 ? flight(history[reference]) : null;
      const overlay = ref && !replay && (ref.mass!==record.mass || ref.radius!==record.radius || ref.speed!==record.speed);
      path = flight(record);
      plot = chart(uid,path,overlay ? ref : null,!finished && !flying,finished);
      root.dataset.phase = flying ? 'flying' : finished ? path.result : 'ready';
      root.dataset.replay = String(replay);
      $('.ob-sky').innerHTML = plot.svg;
      set($('.ob-state'),replay ? 'Replay' : flying ? 'In flight' : finished ? 'Flight log' : 'Launch site');
      position(finished ? replay ? 1 : cursor : 0);
      for (const [key,[min,max,,,unit]] of Object.entries(settings)) {
        set($('.ob-'+key),record[key]+unit);
        disable(key+'-minus',locked || record[key]===min);
        disable(key+'-plus',locked || record[key]===max);
      }
      disable('launch',locked);
      disable('hint',locked);
      disable('replay',flying);
      set(control('replay'),replay && !flying ? 'Return to plan' : 'Replay');
      set(control('hint'),['Mira’s clue','Mira’s experiment','Worked example','Hide help'][level]);
      set($('.ob-hint'),hint(path,replay ? 0 : level));
      set($('.ob-field'),`At launch · g = M/r² = ${path.mass} ÷ ${path.radius}² = ${fmt(path.g)} L/t²`);
      $('.ob-time').hidden = !finished;
      $('.ob-flight').hidden = !flying;
      $('.ob-log').hidden = !ref;
      select.disabled = locked;
      if (ref) {
        select.value = String(reference);
        set($('.ob-summary'),verify(id,history[reference]).summary);
        set($('.ob-diff'),replay ? 'Replay only. Your launch settings are saved.' : (overlay ? 'Dashed track · ' : '')+compare(path,ref));
      }
      const initialReading = `At ${path.radius} L from the center, gravity pulls inward at ${fmt(path.g)} L/t². `;
      set(reading,(replay ? 'Replay · ' : '')+(finished ? outcome(path) :
        initialReading+(flying ? 'Kite is flying.' : 'Will Kite curve around the world?')));
    }

    function finish() {
      const focus = $('.ob-flight').contains(el.ownerDocument.activeElement);
      const record = draft;
      generation++;
      w.cancelAnimationFrame(frame);
      flying = false;
      if (!replay) {
        done = true;
        cursor = 1;
        history.push(record);
        if (reference < 0) reference = 0;
        options();
      }
      draw();
      if (focus) control(replay ? 'replay' : 'launch').focus({preventScroll:true});
      if (!replay) onRun(record);
    }

    function launch(watching) {
      const run = ++generation;
      replay = watching;
      flying = true;
      draw();
      const begin = w.performance.now();
      const span = path.result==='orbit' ? 3500 : 2100;
      function animate(now) {
        if (run!==generation || !flying) return;
        if (motion.matches || now-begin>=span) { finish(); return; }
        position((now-begin)/span);
        frame = w.requestAnimationFrame(animate);
      }
      (motion.matches ? reading : $('.ob-sky')).scrollIntoView({block:'nearest'});
      if (motion.matches) finish();
      else frame = w.requestAnimationFrame(animate);
    }

    function click(event) {
      const target = event.target.closest('button[data-orbit]');
      if (!target || target.getAttribute('aria-disabled')==='true') return;
      const key = target.dataset.orbit;
      if (flying) {
        if (key==='skip') finish();
        if (key==='stop') {
          generation++;
          w.cancelAnimationFrame(frame);
          const prior = replay ? 'replay' : 'launch';
          flying = replay = false;
          draw();
          set(reading,'Stopped. Launch settings unchanged.');
          control(prior).focus({preventScroll:true});
        }
        return;
      }
      if (key==='replay') {
        if (replay) { replay = false; draw(); }
        else if (reference>=0) launch(true);
        return;
      }
      if (replay) return;
      if (key==='launch') { launch(false); return; }
      if (key==='hint') {
        level = (level+1)%4;
        draft = {...draft,help:Math.max(draft.help,level)};
        draw();
        return;
      }
      const match = /^(mass|radius|speed)-(minus|plus)$/.exec(key);
      if (!match) return;
      const [,field,dir] = match;
      const next = {...draft,[field]:draft[field]+settings[field][2]*(dir==='plus' ? 1 : -1)};
      if (!valid(next)) return;
      draft = next;
      if (done) reference = history.length-1;
      done = false;
      draw();
    }

    function choose() {
      if (flying || replay || select.selectedIndex<0) return;
      reference = Number(select.value);
      draw();
    }
    function seek() {
      if (flying || !(done || replay)) return;
      const f = Number(slider.value)/100;
      if (!replay) cursor = f;
      position(f);
    }
    options();
    draw();
    root.addEventListener('click',click);
    select.addEventListener('change',choose);
    slider.addEventListener('input',seek);
    return () => {
      generation++;
      w.cancelAnimationFrame(frame);
      root.removeEventListener('click',click);
      select.removeEventListener('change',choose);
      slider.removeEventListener('input',seek);
      root.remove();
    };
  }

  const api = Object.freeze({accepts,verify,task,mount,flight,sample,camera});
  w.OrbitMission = api;
  if (typeof module!=='undefined' && module.exports) module.exports = api;
})(typeof window==='undefined' ? globalThis : window);
