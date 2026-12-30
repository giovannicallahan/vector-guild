/* The orbital repair yard. Each burn is a finite displacement, in meters
   east and north. A vent moves the drone once while its thrusters are off. */
(function (w) {
  'use strict';
  const yard = w.GenesisDocking || (typeof require === 'function' && require('./docking.js'));
  if (!yard) return;
  const { pair, number, limit } = yard;
  const accepts = id => id === 'U01-P07-C01-T01';
  const drift = [-1, -1];
  const add = ([x,y], [u,v]) => [x+u, y+v];
  const sub = ([x,y], [u,v]) => [x-u, y-v];
  const same = (a,b) => a[0] === b[0] && a[1] === b[1];
  const point = p => '(' + p.map(number).join(', ') + ')';
  const axis = n => Number.isSafeInteger(n) && Math.abs(n) <= limit;
  const valid = a => Array.isArray(a) && a.length === 2 && Object.keys(a).length === 2 &&
    Object.hasOwn(a,0) && Object.hasOwn(a,1) && axis(a[0]) && axis(a[1]);

  function route(r) {
    if (!r || typeof r !== 'object' || Array.isArray(r) || Object.keys(r).length !== 4 ||
        !['stage','a','b','help'].every(k => Object.hasOwn(r,k)) ||
        ![0,1].includes(r.stage) || ![0,1,2,3].includes(r.help) || !valid(r.a) || !valid(r.b)) return null;
    const push = add(r.a, r.b), command = add(push, drift);
    const result = yard.flight({ stage:r.stage, command });
    const first = add(result.start, r.a);
    const points = [result.start, first, add(first, drift), result.end];
    const legs = [r.a, drift, r.b].map((move,i) => {
      const distance = Math.hypot(...move);
      return { move, from:points[i], to:points[i+1], duration:distance ? 400 + 80*distance : 0 };
    });
    return { ...result, points, command, push, legs, error:Math.hypot(...result.offset) };
  }

  // The animation only samples this path. Neither elapsed time nor camera
  // position is part of the test for docking.
  function sample(path, elapsed) {
    let start = 0;
    for (const [index, leg] of path.legs.entries()) {
      const finish = start + leg.duration;
      if (elapsed < finish && leg.duration) {
        const t = Math.max(0, (elapsed-start) / leg.duration), eased = t*t*(3 - 2*t);
        const at = leg.from.map((v, i) => v + eased*leg.move[i]);
        return { index, at, arrived:false };
      }
      start = finish;
    }
    return { index:2, at:path.end, arrived:true };
  }

  function outcome(path) {
    if (path.docked) return 'Docked at ' + pair(path.end) + '. Valve delivered. Error (0, 0) m.';
    const [x,y] = path.offset;
    const gap = [x && Math.abs(x) + (x < 0 ? ' m west' : ' m east'),
                 y && Math.abs(y) + (y < 0 ? ' m south' : ' m north')].filter(Boolean).join(' and ');
    return `Miss. Stopped at ${pair(path.end)}, ${gap} of the dock. Error ${pair(path.offset)}.`;
  }
  function verify(id, r) {
    const p = accepts(id) && route(r);
    if (!p) return null;
    const help = ['', ' Concept hint.', ' Calculation hint.', ' Worked route.'][r.help];
    return { ok:p.docked, summary:`Cradle ${pair(p.start)} → dock ${pair(p.dock)}. Burn A ${pair(r.a)}, vent ${pair(drift)}, burn B ${pair(r.b)}. ${outcome(p)}${help}` };
  }

  // The journal chooses the case index. New tiles test translation, while
  // the later dive requires reconstructing a missing move in a current.
  function task(id, n = 0, advanced = false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n < 0) return null;
    n %= 10007;
    const origin = [21 + 3*n%17, -26 - 5*n%19];
    const delta = [(n%2 ? 1 : -1) * (7+n%6), (n%4 < 2 ? 1 : -1) * (8+3*n%7)];
    const destination = add(origin,delta);
    const shift = [(n%3 ? 1 : -1) * (3+n%4), (n%2 ? -1 : 1) * (2+n%5)];
    const shifted = add(destination,shift);
    const question = (ask, answer, why, clue, diagnosis) => ({
      ask, number:answer, unit:advanced ? 'm' : 'mm', numericTolerance:0, why, clue, diagnosis
    });
    if (!advanced) {
      const scene = `A laser draws a line on a tile from ${point(origin)} to ${point(destination)} mm. The next tile shifts both marks by ${point(shift)} mm. Read right, then up. Left and down are negative.`;
      const questions = ['horizontal', 'vertical'].map((name,i) => question(
        `What is the signed ${name} displacement along the new line?`, delta[i],
        `The ${name} change is ${number(destination[i])} − (${number(origin[i])}) = ${number(delta[i])} mm. Both marks shifted equally, so their difference stayed fixed.`,
        `Use the ${i ? 'second' : 'first'} coordinate. What happens to a common shift when you subtract the starting mark?`,
        { [destination[i]]:'That is a position on the first tile.', [shifted[i]]:'That is the new endpoint.',
          [delta[i]+shift[i]]:'Both marks moved, including the start.' }
      ));
      const k = n%2;
      questions.push(question(`What is the ${k ? 'vertical' : 'horizontal'} coordinate of the new finish?`, shifted[k],
        `The endpoint moves with the tile. ${number(destination[k])} + (${number(shift[k])}) = ${number(shifted[k])} mm.`,
        'Apply the tile shift once to the old finish.',
        { [delta[k]]:'That is the change along the line.', [destination[k]]:'That is the original finish.' }));
      return { scene, questions };
    }
    const swim = [n%2 ? 2 : -2, n%4 < 2 ? 3 : -3];
    const current = [1+n%3, -1-n%2], final = sub(sub(delta,swim),current);
    const scene = `A diver follows a line from ${point(origin)} to ${point(destination)} m. The crew moves both ends by ${point(shift)} m. From the new start the diver swims ${point(swim)} m, then drifts ${point(current)} m once. Read east, then north. West and south are negative.`;
    const questions = ['east', 'north'].map((name,i) => question(
      `What signed ${name} move will take the diver the rest of the way?`, final[i],
      `Moving both ends preserves the ${name} change of ${number(delta[i])} m. The last move is ${number(delta[i])} − (${number(swim[i])}) − (${number(current[i])}) = ${number(final[i])} m.`,
      'Find the change from start to finish. Remove both the swim and the drift.',
      { [delta[i]]:'That covers the whole line.', [delta[i]-swim[i]]:'The current also moved the diver.',
        [final[i]+shift[i]]:'The new start moved by exactly the same amount as the finish.' }
    ));
    return { scene, questions };
  }

  const legNames = ['Burn A','Vent drift','Burn B'];
  const ink = ['#74fff1','#ff97bb','#a9c2ff'];
  const facing = ([x,y]) => Math.atan2(-y,x)*180/Math.PI;
  function camera(path, ref) {
    const all = [...path.points, path.dock, [-4,-2], [4,4]];
    if (ref) all.push(...ref.points, ref.dock);
    const bounds = i => {
      const values = all.map(p => p[i]);
      const lo = Math.min(...values), hi = Math.max(...values);
      return { center:(hi+lo)/2, span:hi-lo };
    };
    const x = bounds(0), y = bounds(1);
    const unit = Math.min(488/x.span, 272/y.span);
    const project = ([a,b]) => [288 + (a-x.center)*unit, 172 - (b-y.center)*unit];
    return { project, unit };
  }

  function chart(path, ref, project, unit, phase) {
    const [x,y] = project([0,0]);
    const steps = Math.ceil(Math.max(576,344)/unit);
    const grid = Array.from({length:2*steps+1},(_,i) => {
      const n = (i-steps)*unit;
      return `M${x+n} 0v344 M0 ${y+n}h576`;
    }).join(' ');
    const pin = p => `translate(${project(p)})`;
    const trail = list => 'M' + list.map(project).join(' L');
    const showError = phase === 'miss';
    const landed = showError || phase === 'docked';
    const first = path.legs.find(leg => leg.duration);
    const last = path.legs[2].duration ? path.legs[2] : path.legs[1];
    const size = Math.min(1,unit/38);
    function arrow(i) {
      const { from, to, move, duration } = path.legs[i];
      if (!duration) return '';
      const distance = unit*Math.hypot(...move);
      const head = Math.min(1,distance/38);
      return `<g data-leg="${i}" stroke="${ink[i]}" fill="${ink[i]}">
        <path d="${trail([from,to])}" stroke-width="${i===1 ? 5 : 4}" ${i===1 ? 'stroke-dasharray="5 7"' : ''}/>
        <path d="M-7 -7L8 0-7 7-4 0Z" transform="${pin(to)} rotate(${facing(move)}) translate(${-Math.min(distance/2,20)} 0) scale(${head})"/>
      </g>`;
    }
    const description = `Cradle ${pair(path.start)}. After burn A ${pair(path.points[1])}. After the vent ${pair(path.points[2])}. After burn B ${pair(path.end)}. Dock ${pair(path.dock)}.`;
    return `<svg viewBox="0 0 576 344" role="img" aria-label="${description}" focusable="false"
      stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M-40 128Q180 -28 462 -20 M-40 139Q180 -14 487 -19 M339 366Q510 332 606 212" stroke="#8ddfff" opacity=".22" stroke-width="2"/>
      <path d="${grid}" stroke="#9ac2e4" opacity=".30" stroke-width="1.15"/>
      <path d="M0 ${y}H544l-10 -6m10 6-10 6 M${x} 344V31l-6 10m6 -10 6 10" stroke="#c9e6ff" opacity=".76" stroke-width="2"/>
      <circle cx="${x}" cy="${y}" r="3" fill="#e0edff"/>
      <g text-anchor="middle" fill="#ecf5ff" stroke="#061528" stroke-width="5" paint-order="stroke" font-size="22" font-weight="650">
        <text x="559" y="${y+8}">E</text><text x="${x}" y="23">N</text>
      </g>
      ${ref ? `<g stroke="#f4faff" opacity=".7" stroke-width="3">
        <path d="${trail(ref.points)}" stroke-dasharray="2 8"/>
        <circle transform="${pin(ref.start)}" r="8"/><circle transform="${pin(ref.end)}" r="6"/>
        <path transform="${pin(ref.dock)}" d="M0 -11l11 11-11 11-11-11z"/>
      </g>` : ''}
      ${arrow(0)}${arrow(2)}${arrow(1)}
      ${showError ? `<path d="${trail([path.end,path.dock])}" stroke="#ffdaa4" stroke-width="3" stroke-dasharray="3 8"/>` : ''}
      <g transform="${pin(path.start)} scale(${size})" stroke="#87fff0" stroke-width="3" fill="#062636">
        <circle r="17" stroke-dasharray="16 9"/><circle r="5"/>
      </g>
      <g transform="${pin(path.dock)} scale(${size})" stroke="#ffd477" stroke-width="2">
        <path d="M-16 -6h-8v12h8 M16 -6h8v12h-8" fill="#ae6133"/>
        <path d="M0 -19L19 0 0 19-19 0Z" fill="#281e2d" stroke-width="4"/>
        <circle r="9" fill="#e2a44f"/><circle r="4" fill="#4a2940"/>
        ${phase==='docked' ? '<circle r="28" stroke="#8cffe5" stroke-width="4" stroke-dasharray="12 9"/>' : ''}
      </g>
      ${!landed && phase==='ready' ? `<circle transform="${pin(path.end)}" r="${7*size}" fill="#0f223c" stroke="#f4fbff" stroke-width="3"/>` : ''}
      <g class="vm-drone" transform="${pin(landed ? path.end : path.start)}">
        <g class="vm-bearing" transform="rotate(${facing((landed ? last : first).move)})">
          <g transform="scale(${Math.max(.72,size)})">
            <path class="vm-jet" d="M-10 -5Q-21 -6-31 0Q-21 6-10 5Z" fill="#62fff4" opacity="0"/>
            <path d="M-12 -13L18 0-12 13-7 0Z" fill="#eaa442" stroke="#fff2c4" stroke-width="2.4"/>
            <path d="M-7 0H16L-11 11Z" fill="#a74f29"/>
            <path d="M-11 -11L12 -2-5 -3Z" fill="#ffeec6"/>
            <circle cx="1" r="5.2" fill="#092949" stroke="#fff7d2" stroke-width="1.8"/>
            <circle cx="2" cy="-1.5" r="1.6" fill="#8ddeff"/>
          </g>
        </g>
      </g>
    </svg>`;
  }

  function feedback(p, r) {
    if (p.docked) {
      const result = r.stage === 0 ? 'Try a different split between A and B.' :
        'Both stations moved equally, so the same displacement still works.';
      return `${outcome(p)} The burns add to ${pair(p.push)}. With the vent the total change is ${pair(p.command)}. ${result}`;
    }
    const target = sub(p.dock,p.start);
    let clue = 'Error is the finish minus the dock. Correct it in the opposite direction.';
    if (same(p.push,target)) clue = 'The burns alone would reach the dock. The vent pushed you off course.';
    else if (same(p.command,p.dock)) clue = 'Your displacement matches the dock coordinates. The cradle is away from the origin.';
    else if (p.offset.includes(0)) clue = `The ${p.offset[0] ? 'north' : 'east'} component is right. Adjust the other axis.`;
    else if (r.a.every(n => n===0) && r.b.every(n => n===0)) clue = 'Only the vent moved you. Use the two burns to travel and counter the drift.';
    return outcome(p) + ' ' + clue;
  }
  function compare(p, ref) {
    if (same(p.command,ref.command)) {
      if (!same(p.start,ref.start)) return 'Both stations shifted. The displacement and error stayed the same.';
      if (!same(p.points[1],ref.points[1])) return 'Different first turns, same displacement and finish.';
      return 'The two routes coincide.';
    }
    const d = p.error - ref.error;
    if (!d) return 'The finish moved, but the distance to the dock stayed the same.';
    return `The finish is ${Math.abs(d).toFixed(2)} m ${d < 0 ? 'closer to' : 'farther from'} the dock.`;
  }
  function hint(p, level) {
    return ['',
      'A point tells you where the drone is. A displacement tells you how far to move on each axis. Subtract the cradle from the dock.',
      `${pair(p.dock)} − ${pair(p.start)} gives a displacement of ${pair(sub(p.dock,p.start))}. The vent adds ${pair(drift)}. What must A and B add up to before the vent?`,
      'Try a smaller example. To move (2, −1) m with the same vent, use A (2, 1) m and B (1, −1) m. The burns add to (3, 0) m. The vent leaves (2, −1) m. What sum does your dock need?'
    ][level];
  }

  function controls(letter) {
    const dial = (key,name,minus,plus) => `<div class="vm-dial" role="group" aria-label="Burn ${letter}, ${name} in meters">
      <span>${name} ${key==='x' ? '→' : '↑'}</span>
      <div><button type="button" data-vm="${letter.toLowerCase()+key}-minus" aria-label="Burn ${letter}, 1 meter ${minus}">−</button>
      <output aria-label="Burn ${letter}, ${name} in meters"></output>
      <button type="button" data-vm="${letter.toLowerCase()+key}-plus" aria-label="Burn ${letter}, 1 meter ${plus}">+</button></div>
    </div>`;
    return `<div class="vm-burn"><strong>Burn ${letter}</strong><div class="vm-dials">
      ${dial('x','East','west','east')}${dial('y','North','south','north')}</div></div>`;
  }

  function mount(el, id, { saved = [], onRun } = {}) {
    if (!accepts(id)) return () => {};
    const history = saved.filter(r => route(r));
    let plan = history.at(-1) || {stage:0,a:[0,0],b:[0,0],help:0};
    let landed = !!history.length, reference = history.length - 1;
    let flying = false, replay = false, showHint = 0, frame, generation = 0;
    const motion = w.matchMedia('(prefers-reduced-motion: reduce)');
    el.innerHTML = `<section class="vm-yard" aria-label="Drone navigation">
      <div class="vm-grid">
        <div class="py-scene vm-map">
          <div class="vm-stations"><span>○ Cradle <b></b></span><span>◇ Dock <b></b></span></div>
          <div class="vm-sky"></div>
          <div class="vm-trace">
            <span>Burn A <b></b></span><span>Vent drift <b></b></span><span>Burn B <b></b></span>
          </div>
          <div class="vm-reading" role="status" aria-atomic="true"></div>
        </div>
        <div class="py-panel py-controls vm-console">
          <h2>Dock the repair drone</h2>
          <p>Deliver a spare valve to the dock. Between burns, a vent pushes the drone 1 m west and 1 m south.</p>
          <div class="vm-rule">Each square is 1 m. Read east, then north. Each burn can move up to ${limit} m per axis. Use − for west or south. This model tracks displacement. The drone brakes automatically after each move.</div>
          ${controls('A')}${controls('B')}
          <button type="button" class="py-main" data-vm="launch">Launch drone</button>
          <button type="button" data-vm="stop" hidden>Stop flight</button>
          <div class="vm-tools">
            <button type="button" data-vm="shift"></button>
            <button type="button" data-vm="hint"></button>
          </div>
          <div class="vm-hint" role="status"></div>
        </div>
        <div class="py-report vm-log" hidden>
          <div class="vm-tools"><label>Compare <select data-vm="compare" aria-label="Flight to compare"></select></label>
          <button type="button" data-vm="replay">Replay</button></div>
          <div class="vm-past"></div>
          <div class="vm-difference" aria-live="polite"></div>
        </div>
      </div>
    </section>`;
    const root = el.firstElementChild, $ = sel => root.querySelector(sel);
    const control = key => $('[data-vm="'+key+'"]');
    const disable = (key, state) => control(key).setAttribute('aria-disabled',String(state));
    const set = (node,text) => { if (node.textContent !== text) node.textContent = text; };
    const select = control('compare'), status = $('.vm-reading');
    const summaries = () => {
      select.innerHTML = history.map((r,i) => `<option value="${i}">Flight ${i+1} · ${route(r).docked ? 'docked' : 'miss'}</option>`).reverse().join('');
    };
    function draw() {
      const record = replay ? history[reference] : plan;
      const path = route(record), ref = reference >= 0 ? route(history[reference]) : null;
      const phase = flying ? 'flying' : landed || replay ? path.docked ? 'docked' : 'miss' : 'ready';
      const overlay = replay ? null : ref;
      const { project, unit } = camera(path,overlay);
      root.dataset.phase = phase;
      root.dataset.replay = String(replay);
      $('.vm-sky').innerHTML = chart(path,overlay,project,unit,phase);
      set($('.vm-stations b'), pair(path.start));
      set($('.vm-stations span:last-child b'), pair(path.dock));
      root.querySelectorAll('.vm-trace b').forEach((b,i) => set(b,pair(path.legs[i].move)));
      const locked = flying || replay;
      root.querySelectorAll('.vm-dial output').forEach((out,i) => {
        const value = (i<2 ? record.a : record.b)[i%2];
        const key = ['ax','ay','bx','by'][i];
        set(out,(value > 0 ? '+' : '') + number(value));
        disable(key+'-minus',locked || value===-limit);
        disable(key+'-plus',locked || value===limit);
      });
      disable('launch',locked);
      disable('shift',locked);
      disable('hint',locked);
      disable('replay',flying);
      control('stop').hidden = !flying;
      set(control('launch'),flying ? 'In flight…' : 'Launch drone');
      set(control('replay'),replay && !flying ? 'Return to plan' : 'Replay');
      set(control('shift'),record.stage ? 'Shift both 2 m west' : 'Shift both 2 m east');
      set(control('hint'),['Hint','Next hint','Worked route','Hide help'][showHint]);
      set($('.vm-hint'),hint(path,replay ? 0 : showHint));
      select.disabled = locked;
      $('.vm-log').hidden = !history.length;
      if (ref) {
        select.value = String(reference);
        set($('.vm-past'),verify(id,history[reference]).summary);
        set($('.vm-difference'),replay ? 'Replay only. Your plan is unchanged.' : 'Dotted route · '+compare(path,ref));
      }
      const prefix = replay ? 'Replay · ' : '';
      const reading = phase === 'ready' ? `Planned displacement ${pair(path.command)} · finish ${pair(path.end)}` :
        flying ? `Leaving the cradle at ${pair(path.start)}.` : feedback(path,record);
      set(status,prefix + reading);
      return { path, project };
    }

    function fly(watching) {
      const record = plan, launch = ++generation;
      replay = watching;
      flying = true;
      const { path,project } = draw();
      const ship = $('.vm-drone'), bearing = $('.vm-bearing'), jet = $('.vm-jet');
      const begin = w.performance.now();
      let lastLeg = -1;
      function animate(now) {
        if (launch !== generation || !flying) return;
        const step = sample(path, motion.matches ? Infinity : now-begin);
        ship.setAttribute('transform',`translate(${project(step.at)})`);
        if (step.arrived) {
          flying = false;
          if (!watching) {
            landed = true;
            history.push(record);
            reference = Math.max(0,history.length-2);
            summaries();
          }
          draw();
          if (!watching) onRun(record);
          return;
        }
        if (step.index !== lastLeg) {
          lastLeg = step.index;
          const leg = path.legs[step.index];
          bearing.setAttribute('transform',`rotate(${facing(leg.move)})`);
          jet.setAttribute('opacity',step.index===1 ? '0' : '.95');
          set(status,(watching ? 'Replay · ' : '') + legNames[step.index] + ' · ' + pair(leg.from) + ' → ' + pair(leg.to));
        }
        frame = w.requestAnimationFrame(animate);
      }
      (motion.matches ? status : $('.vm-sky')).scrollIntoView({ block:'nearest' });
      frame = w.requestAnimationFrame(animate);
    }

    function click(event) {
      const button = event.target.closest('button[data-vm]');
      if (!button || button.getAttribute('aria-disabled') === 'true') return;
      const action = button.dataset.vm;
      if (action === 'stop' && flying) {
        w.cancelAnimationFrame(frame);
        const prior = replay ? 'replay' : 'launch';
        flying = replay = false;
        draw();
        set(status,'Stopped. Your plan is unchanged.');
        control(prior).focus({preventScroll:true});
        return;
      }
      if (flying) return;
      if (action === 'replay') {
        if (replay) { replay = false; draw(); }
        else if (reference >= 0) fly(true);
        return;
      }
      if (replay) return;
      if (action === 'launch') { fly(false); return; }
      if (action === 'hint') {
        showHint = (showHint+1)%4;
        plan = { ...plan,help:Math.max(plan.help,showHint) };
        draw(); return;
      }
      const change = /^([ab])([xy])-(plus|minus)$/.exec(action);
      if (action === 'shift') plan = { ...plan,stage:1-plan.stage };
      else if (change) {
        const [,burn,key,sign] = change, move = plan[burn].slice(), i = key==='x' ? 0 : 1;
        move[i] += sign==='plus' ? 1 : -1;
        if (!axis(move[i])) return;
        plan = { ...plan,[burn]:move };
      } else return;
      if (landed) reference = history.length-1;
      landed = false;
      draw();
    }
    function choose() {
      if (flying || replay || select.selectedIndex < 0) return;
      reference = Number(select.value);
      draw();
    }
    summaries();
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

  const api = Object.freeze({ accepts, mount, verify, task, route, sample, camera });
  w.VectorMission = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
