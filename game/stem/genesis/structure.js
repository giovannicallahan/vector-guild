/* An ideal signal arm. The force controls, story, dimensions and readings are
   synthetic. The moment convention and fixed-axis dynamics follow OpenStax.
   https://openstax.org/books/university-physics-volume-1/pages/10-6-torque
   https://openstax.org/books/university-physics-volume-1/pages/12-1-conditions-for-static-equilibrium */
(function (w) {
  'use strict';
  const accepts = id => id === 'U02-P01-C04-T01';
  const start = Object.freeze({arm:2, force:4, direction:'down', help:0});
  const directions = ['down','along','up'];
  const signed = n => n < 0 ? '−'+(-n) : n > 0 ? '+'+n : '0';
  const torque = n => signed(n)+' N·m';
  const label = {down:'down', along:'along the handle', up:'up'};
  const lampArm = 3, weight = 4, inertia = weight/10 * lampArm**2;
  const stop = 10 * Math.PI/180;
  const bounded = (n,min,max) => Number.isSafeInteger(n) && n >= min && n <= max;

  // About the pin, x is positive to the right, y upward. A push along
  // the handle remains radial even as the signal arm turns.
  function measure(r) {
    if (!r || typeof r !== 'object' || Array.isArray(r) || Object.keys(r).length !== 4 ||
        !Object.keys(start).every(k => Object.hasOwn(r,k)) || !bounded(r.arm,1,4) ||
        !bounded(r.force,1,6) || !directions.includes(r.direction) || !bounded(r.help,0,3)) return null;
    const handle = r.direction === 'along' ? 0 : r.arm*r.force*(r.direction === 'down' ? 1 : -1);
    const lamp = -lampArm*weight, net = handle + lamp;
    return {handle, lamp, net, balanced:net === 0, side:net < 0 ? 'right' : net > 0 ? 'left' : ''};
  }

  // From rest, vertical forces retain only cos(angle) of their initial
  // torque. Integrate to the first catch with a midpoint acceleration.
  // The exact horizontal moment, never the animation, decides success.
  function tilt(net, ms) {
    if (!net || ms <= 0) return 0;
    // Even the smallest nonzero setting reaches a stop in under two seconds.
    let a = 0, speed = 0, remaining = Math.min(ms/1000,2);
    while (remaining > 0 && a < stop) {
      const h = Math.min(remaining,1/240);
      const dv = Math.abs(net)/inertia * Math.cos(a + speed*h/2) * h;
      a += (speed + dv/2)*h;
      speed += dv;
      remaining -= h;
    }
    return Math.sign(net)*Math.min(stop,a);
  }
  const setup = r => `${r.force} N ${label[r.direction]}, ${r.arm} m left of the pin`;
  const result = p => p.balanced ? 'Level. The signal reaches the receiver.' :
    `The ${p.side} end drops to the catch. Signal lost.`;
  function verify(id,r) {
    const p = accepts(id) && measure(r);
    if (!p) return null;
    const hint = ['',' Mira’s first hint.',' Mira’s second hint.',' Mira’s worked example.'][r.help];
    return {ok:p.balanced, summary:`${setup(r)}. Handle ${torque(p.handle)}, lamp ${torque(p.lamp)}, net ${torque(p.net)} at release. ${result(p)}${hint}`};
  }
  function diagnose(r,p) {
    if (p.balanced) return 'The two turning effects cancel. The pin supports the load.';
    if (r.direction === 'along') return 'The line of the push passes through the pin. Its perpendicular distance is zero.';
    if (r.direction === 'up') return 'Up on the left and down on the right both turn the arm clockwise.';
    const diff = Math.abs(p.net);
    return `The handle force gives ${p.handle} N·m counterclockwise. That’s ${diff} N·m too ${p.net > 0 ? 'much' : 'little'} for balance.`;
  }
  function hint(r, level) {
    const test = r.direction === 'along' ? 'Switch from Along to Down without moving the handle. What happens to the moment arm?' :
      `Keep the ${r.force} N push. Move it one mark ${r.arm === 4 ? 'closer to' : 'farther from'} the pin. How much does the handle torque change?`;
    return ['',
      'Mira · Picture a straight line through each force arrow. Measure the shortest distance from the pin to that line. Which way would each push turn the arm?',
      'Mira · Torque magnitude is force times that distance. '+test,
      'Mira · On another arm, 5 N down at 2 m right gives −10 N·m. A 2 N push down at 5 m left gives +10 N·m. The forces differ, but their torques cancel.'
    ][level];
  }

  // A fresh problem changes the force line and asks for a signed control
  // input. The later challenge also rotates one radius through a right angle.
  const side = x => Math.abs(x)+' m '+(x > 0 ? 'right' : 'left');
  const vertical = y => Math.abs(y)+' N '+(y > 0 ? 'up' : 'down');
  const signs = 'Counterclockwise torque and upward force are positive. Only the stated pushes turn the assembly.';
  const question = (ask,number,unit,why,clue,diagnosis) => ({ask,number,unit,numericTolerance:0,why,clue,diagnosis});
  function task(id,n=0,advanced=false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n < 0) return null;
    n %= 10007;
    const u = n%2 ? -1 : 1, v = n%4 < 2 ? 1 : -1, dir = n%8 < 4 ? -1 : 1;
    if (!advanced) {
      const panel = v*(4+n%3), motor = -dir*(2+n%2);
      const wind = u*Math.abs(motor)*(4+n%5), parallel = Math.abs(wind)+1+n%7;
      const gust = panel*wind, correction = -gust/motor;
      const scene = `A model greenhouse vent pivots on a pin. A gust pushes a panel ${side(panel)} of the pin with ${vertical(wind)} and ${parallel} N along the horizontal bar. A motor pushes vertically ${side(motor)} of the pin. ${signs}`;
      return {scene,questions:[
        question('What signed torque does the gust produce?',gust,'N·m',
          `The along-bar component passes through the pin. The vertical component gives (${signed(panel)} m) × (${signed(wind)} N) = ${torque(gust)}.`,
          'Draw each force line. Which component has a nonzero distance from the pin?',
          {[-gust]:'The magnitude fits. Check which way the panel turns.',[Math.abs(panel)*parallel]:'The along-bar push acts through the pin.'}),
        question('What signed vertical force must the motor supply to cancel that torque?',correction,'N',
          `The motor needs ${torque(-gust)}. Divide by its signed position, ${signed(motor)} m, to get ${signed(correction)} N.`,
          'The motor must supply the opposite torque. Pay attention to which side the motor is on.',
          {[-correction]:'That motor force reinforces the gust.',[wind]:'Compare the panel and motor distances.'})
      ]};
    }
    const height = v*(2+n%5), radius = dir*(1+n%3), moved = radius+dir;
    const jet = u*Math.abs(moved)*(2+n%4), pad = 3+n%7;
    const first = -height*jet, second = radius*pad, total = first+second, replacement = -first/moved;
    const scene = `A model wheel has a nozzle ${Math.abs(height)} m ${height > 0 ? 'above' : 'below'} its axle. A jet pushes there with ${Math.abs(jet)} N to the ${jet > 0 ? 'right' : 'left'}. A pad pushes ${pad} N up at a point ${side(radius)} of the axle. ${signs}`;
    return {scene,questions:[
      question('What signed net torque do the jet and pad produce now?',total,'N·m',
        `The horizontal jet gives ${torque(first)} and the vertical pad gives ${torque(second)}. Their signed sum is ${torque(total)}.`,
        'Picture a horizontal push at the top or bottom of a wheel. Add its signed turning effect to the pad’s.',
        {[first]:'That accounts for the jet alone.',[second]:'That accounts for the pad alone.',[second-first]:'Check the sense of the horizontal push.'}),
      question('Move the pad 1 m farther from the axle on the same side. What signed vertical force must it now supply for balance?',replacement,'N',
        `The jet still gives ${torque(first)}. At ${side(moved)}, the pad must supply ${torque(-first)} ÷ (${signed(moved)} m) = ${signed(replacement)} N.`,
        'Replace the original pad force. Balance the jet alone using the new distance.',
        {[-replacement]:'That would turn the wheel the same way as the jet.',[-first/radius]:'The pad has moved farther out.'})
    ]};
  }

  // Each mark is one meter. The two downward arrows share a force scale.
  // The arm rotates about the pin, while the vertical arrows stay upright.
  function drawing(r,p,lit) {
    const x = -58*r.arm, y = 58*lampArm;
    const arrow = (length,color) => `<path d="M-3 0v${length-8}h-5l8 9 8-9h-5V0Z" fill="${color}" stroke="#062335" stroke-width="1.4"/>`;
    const marks = Array.from({length:8},(_,i) => `<circle cx="${58*(i-4)}" r="5" stroke="#c1d3de" stroke-width="2" fill="#0c1f33"/>`).join('');
    const stars = [[83,36],[211,16],[112,82],[519,62],[397,41],[485,26],[577,17],[192,61],[252,71],[325,22]]
      .map(([a,b],i) => `<circle cx="${a}" cy="${b}" r="${i%2+1}" fill="#b3e4ff"/>`).join('');
    return `<svg viewBox="0 0 608 292" role="img" focusable="false" aria-label="Signal arm. ${setup(r)}. Lamp ${weight} N down, ${lampArm} m right. Net torque at release ${torque(p.net)}.">
      <g stroke-linejoin="round" stroke-linecap="round">
        ${stars}
        <path d="M0 182L81 119 124 153 220 79 314 150 394 91 470 158 608 82V292H0Z" fill="#1b3857"/>
        <path d="M0 194L115 154 204 195 362 123 480 190 608 146V292H0Z" fill="#0c233c"/>
        <path d="M0 256H608V292H0Z" fill="#102a40"/>
        <path d="M0 257H608M0 277H608" stroke="#3f6079" stroke-width="3"/>
        <path d="M0 266H608" stroke="#8fb2ce" stroke-width="3" stroke-dasharray="18 18"/>
        <path d="M48 255v-48h37v48 M484 255v-46h37v46 M557 255v-94h27v94" fill="#203d54" stroke="#87a2b6" stroke-width="3"/>
        <path d="M45 207H88M481 209H524" stroke="#ffb771" stroke-width="7"/>
        <path d="M52 222h29m-29 12h29m407-10h29m-29 12h29" stroke="#09172c" stroke-width="6"/>
        <path d="M551 126h34l13 12v26l-13 12h-34Z" fill="#344c64" stroke="#b5c8db" stroke-width="3"/>
        <rect x="548" y="135" width="10" height="32" rx="4" fill="${lit ? '#a8ffe6' : '#77879b'}"/>
        <path d="M22 151H548" fill="none" stroke="#91c6e1" stroke-width="2" stroke-dasharray="4 9"/>
        <path d="M254 255L289 148H319L354 255Z" fill="#365873" stroke="#94b6c8" stroke-width="4"/>
        <path d="M277 241L304 176 331 241Z" fill="#0c233c" stroke="#25384a" stroke-width="4"/>
        ${lit ? '<g class="st-light"><path d="M495 145L551 134V168L495 157Z" fill="#75ffe7" opacity=".5"/><path d="M495 151H553" stroke="#effffc" stroke-width="6"/><circle cx="577" cy="151" r="9" fill="#75ffe7"/></g>' : ''}
        <g transform="translate(304 151)">
          <g class="st-lever">
            <rect x="-244" y="-10" width="446" height="20" rx="5" fill="#395268" stroke="#b4cede" stroke-width="3"/>
            ${marks}
            <g transform="translate(${x} 0)">
              <rect x="-12" y="-15" width="24" height="30" rx="6" fill="#1f6d74" stroke="#8bffed" stroke-width="4"/>
              <circle r="4" fill="#d6fff6"/>
              ${r.direction === 'along' ? `<g transform="rotate(90) translate(0 12)">${arrow(r.force*9,'#83ffed')}</g>` :
                `<g class="st-vertical"><g transform="rotate(${r.direction === 'down' ? 0 : 180}) translate(0 15)">${arrow(r.force*9,'#83ffed')}</g></g>`}
            </g>
            <g transform="translate(${y} 0)">
              <path d="M-21 -14H2L18 -21H22V21H18L2 14H-21Z" fill="#91592c" stroke="#ffd481" stroke-width="3"/>
              <path d="M-14 0H9" stroke="#ffc664" stroke-width="8"/>
              <rect x="22" y="-16" width="7" height="32" rx="3" fill="${lit ? '#cefff8' : '#fbe0a0'}"/>
              <g class="st-vertical"><g transform="translate(0 15)">${arrow(weight*9,'#ffcd70')}</g></g>
            </g>
          </g>
          <circle r="24" fill="#0b2038" stroke="#aacadd" stroke-width="5"/>
          <circle r="11" fill="#385b73" stroke="#dce8f4" stroke-width="3"/>
        </g>
      </g>
    </svg>`;
  }
  function dial(key,name,unit) {
    return `<div class="st-dial" role="group" aria-label="${name}">
      <span>${name}</span><div>
        <button type="button" data-st="${key}-minus" aria-label="Decrease ${name} by 1 ${unit}">−</button>
        <output class="st-${key}" aria-label="${name}"></output>
        <button type="button" data-st="${key}-plus" aria-label="Increase ${name} by 1 ${unit}">+</button>
      </div></div>`;
  }

  function mount(el,id,{saved=[],onRun}={}) {
    if (!accepts(id)) return () => {};
    const history = saved.filter(measure);
    let draft = history.at(-1) || start, index = history.length-1;
    let tested = true, replay = false, help = 0, frame, generation = 0;
    const reduce = w.matchMedia('(prefers-reduced-motion: reduce)');
    el.innerHTML = `<section class="st-rig" aria-label="Signal arm">
      <div class="st-grid">
        <div class="py-scene st-scene">
          <div class="st-top"><b></b><span>1 m per mark</span></div>
          <div class="st-art"></div>
          <div class="st-readings">
            <span>Handle<b></b></span><span>Lamp<b></b></span><span>Net<b></b></span>
          </div>
          <div class="st-caption">At release · + counterclockwise · − clockwise</div>
          <div class="st-result" role="status" aria-atomic="true"></div>
        </div>
        <div class="py-panel py-controls st-console">
          <h2>Restore the signal</h2>
          <p>The brace failed. A ${weight} N lamp pulls down ${lampArm} m right of the pin. Adjust the push on the left handle so the arm stays level when you release it.</p>
          ${dial('arm','Distance left of pin','meter')}
          ${dial('force','Push strength','newton')}
          <div class="st-direction" role="group" aria-label="Push direction">
            <button type="button" data-st="down">↓ Down</button>
            <button type="button" data-st="along" aria-label="Along the handle">← Along</button>
            <button type="button" data-st="up">↑ Up</button>
          </div>
          <button type="button" class="py-main" data-st="run">Release arm</button>
          <div class="st-row">
            <button type="button" data-st="hint"></button>
            <details><summary>Model</summary>
              <p>Each test starts level and at rest. An ideal pin holds the arm in place but lets it turn. The arm has negligible mass. The lamp is a point load at its center, with gravity set to 10 m/s².</p>
              <p>Vertical pushes stay vertical. An along-arm push follows the handle. Readings show the instant of release. Catches stop a tilt at 10°.</p>
            </details>
          </div>
          <div class="st-hint" role="status"></div>
        </div>
        <div class="py-report py-controls st-log" hidden>
          <div class="st-row"><label>Compare <select data-st="compare" aria-label="Test to compare"></select></label>
          <button type="button" data-st="replay">Replay</button></div>
          <div class="st-last"></div><div class="st-change" aria-live="polite"></div>
        </div>
      </div>
    </section>`;
    const root = el.firstElementChild, $ = selector => root.querySelector(selector);
    const control = key => $('[data-st="'+key+'"]');
    const select = control('compare');
    const set = (node,text) => { if (node.textContent !== text) node.textContent = text; };
    const lock = (key,value) => control(key).setAttribute('aria-disabled',String(value));
    function list() {
      select.innerHTML = history.map((r,i) => `<option value="${i}">Test ${i+1} · ${torque(measure(r).net)}</option>`).reverse().join('');
    }
    function draw(animate=false) {
      const current = ++generation;
      w.cancelAnimationFrame(frame);
      const r = replay ? history[index] : draft, p = measure(r);
      const released = replay || tested, lit = released && p.balanced;
      root.dataset.phase = !released ? 'ready' : lit ? 'level' : 'caught';
      root.dataset.replay = String(replay);
      set($('.st-top b'),(replay ? 'Replay · ' : '')+(!released ? 'Held level' : lit ? 'Signal live' : 'On the catch'));
      $('.st-art').innerHTML = drawing(r,p,lit);
      const lever = $('.st-lever'), verticals = root.querySelectorAll('.st-vertical');
      function angle(ms) {
        const a = -tilt(p.net,ms)*180/Math.PI;
        lever.setAttribute('transform',`rotate(${a})`);
        verticals.forEach(g => g.setAttribute('transform',`rotate(${-a})`));
        return Math.abs(a);
      }
      if (released && !lit) {
        if (animate && !reduce.matches) {
          const begin = w.performance.now();
          const tick = time => {
            if (current !== generation) return;
            if (angle(reduce.matches ? Infinity : time-begin) < 10) frame = w.requestAnimationFrame(tick);
          };
          frame = w.requestAnimationFrame(tick);
        } else angle(Infinity);
      }
      root.querySelectorAll('.st-readings b').forEach((b,i) => set(b,torque([p.handle,p.lamp,p.net][i])));
      const description = released ? result(p)+' '+diagnose(r,p) : 'Predict which way the arm will turn, then release it.';
      set($('.st-result'),(replay ? 'Replay · ' : '')+'Net '+torque(p.net)+'. '+description);
      for (const key of ['arm','force']) {
        set($('.st-'+key),r[key]+(key === 'arm' ? ' m' : ' N'));
        lock(key+'-minus',replay || r[key] === 1);
        lock(key+'-plus',replay || r[key] === (key === 'arm' ? 4 : 6));
      }
      for (const key of directions) {
        lock(key,replay);
        control(key).setAttribute('aria-pressed',String(r.direction === key));
      }
      lock('run',replay);
      lock('hint',replay);
      set(control('hint'),['Ask Mira','Next hint','Worked example','Hide hint'][help]);
      set($('.st-hint'),hint(r,replay ? 0 : help));
      $('.st-log').hidden = !history.length;
      if (history.length) {
        select.value = String(index);
        select.disabled = replay;
        set(control('replay'),replay ? 'Return to plan' : 'Replay');
        set($('.st-last'),verify(id,history[index]).summary);
        const d = Math.abs(p.net)-Math.abs(measure(history[index]).net);
        const difference = d === 0 ? 'Same distance from balance.' :
          `${Math.abs(d)} N·m ${d < 0 ? 'closer to' : 'farther from'} balance.`;
        set($('.st-change'),replay ? 'Replay only. Your settings are unchanged.' : difference);
      }
    }
    function click(e) {
      const b = e.target.closest('button[data-st]');
      if (!b || b.getAttribute('aria-disabled') === 'true') return;
      const key = b.dataset.st;
      if (key === 'replay' && index >= 0) {
        replay = !replay;
        draw(replay);
        if (replay) $('.st-scene').scrollIntoView({block:'nearest'});
        return;
      }
      if (replay) return;
      if (key === 'run') {
        tested = true;
        history.push(draft);
        index = Math.max(0,history.length-2);
        list();
        draw(true);
        $('.st-scene').scrollIntoView({block:'nearest'});
        onRun(draft);
        return;
      }
      if (key === 'hint') {
        help = (help+1)%4;
        draft = {...draft,help:Math.max(help,draft.help)};
        draw();
        return;
      }
      const change = /^(arm|force)-(minus|plus)$/.exec(key);
      if (change) {
        const field = change[1];
        const next = {...draft,[field]:draft[field]+(change[2] === 'minus' ? -1 : 1)};
        if (!measure(next)) return;
        draft = next;
      } else if (directions.includes(key) && draft.direction !== key) draft = {...draft,direction:key};
      else return;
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
    list();
    draw();
    root.addEventListener('click',click);
    select.addEventListener('change',choose);
    return () => {
      generation++;
      w.cancelAnimationFrame(frame);
      root.removeEventListener('click',click);
      select.removeEventListener('change',choose);
      root.remove();
    };
  }
  const api = Object.freeze({accepts,measure,tilt,verify,task,mount});
  w.StructureMission = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
