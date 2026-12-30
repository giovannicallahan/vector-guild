/* A movable cradle · optional, local practice for U01-P07-C01-T01.
   All positions are (east, north) in metres until projected into the SVG. */
(function (w) {
  'use strict';

  const routes = [
    { title: 'Dock the service pod', start: [-3, 1], dock: [1, 2] },
    { title: 'Move both stations', start: [-1, 1], dock: [3, 2] },
    { title: 'Fly solo', start: [2, -1], dock: [-1, -3] }
  ];
  const initial = (stage = 0) => ({ stage, command: [0, 0], phase: 'ready' });
  const limit = 4;
  const number = n => String(n).replace('-', '−');
  const pair = vector => '(' + vector.map(number).join(', ') + ') m';
  const signed = n => (n > 0 ? '+' : '') + number(n) + ' m';

  function flight({ stage, command }) {
    const { start, dock } = routes[stage];
    const end = start.map((n, i) => n + command[i]);
    const offset = end.map((n, i) => n - dock[i]);
    return { start: start.slice(), dock: dock.slice(), end, offset, docked: offset.every(n => n === 0) };
  }

  function primary({ stage, phase }) {
    if (phase === 'flying') return 'flying';
    if (phase === 'docked') return ['shift', 'solo', 'reset'][stage];
    return stage === 1 ? 'repeat' : 'fly';
  }

  function reduce(s, action) {
    if (s.phase === 'flying') {
      if (action !== 'arrive') return s;
      return { ...s, phase: flight(s).docked ? 'docked' : 'miss' };
    }
    if (action === primary(s)) {
      if (action === 'shift') return { ...s, stage: 1, phase: 'ready' };
      if (action === 'solo') return initial(2);
      if (action === 'reset') return initial();
      return { ...s, phase: 'flying' };
    }
    if (s.stage === 1 || s.phase === 'docked') return s;
    const step = /^(east|north)-(plus|minus)$/.exec(action);
    if (!step) return s;
    const i = step[1] === 'east' ? 0 : 1, command = s.command.slice();
    command[i] += step[2] === 'plus' ? 1 : -1;
    return Math.abs(command[i]) > limit ? s : { ...s, command, phase: 'ready' };
  }

  function caption(s) {
    const { start, dock, end, offset } = flight(s);
    if (s.phase === 'flying') return 'Flying from ' + pair(start) + '…';
    if (s.phase === 'miss') {
      const [x, y] = offset;
      const gap = [x && Math.abs(x) + (x < 0 ? ' m west' : ' m east'),
        y && Math.abs(y) + (y < 0 ? ' m south' : ' m north')].filter(Boolean).join(' and ');
      return 'Miss. The pod stopped at ' + pair(end) +
        (s.stage === 2 ? '. The dock is at ' + pair(dock) : ', ' + gap + ' of the dock') +
        '. Retry from the cradle.';
    }
    if (s.phase === 'docked') {
      const reason = s.stage === 1 ? 'Both moved 2 m east. The displacement stayed ' + pair(s.command) :
        'Dock minus cradle gives ' + pair(s.command);
      return 'Docked at ' + pair(end) + '. ' + reason + '.';
    }
    if (s.stage === 1) return 'Both stations moved 2 m east. Will the same command still work?';
    if (s.stage === 2) return 'Choose a new displacement. The path will appear after launch.';
    return 'Read east, then north. Count 1 m per square from the cradle. Use minus for west or south.';
  }

  const project = ([x, y]) => [238 + 28 * x, 162 - 28 * y];
  const segment = (a, b) => 'M' + project(a) + ' L' + project(b);

  function chart(s) {
    const { start, dock, end } = flight(s);
    const [x, y] = s.command, [ax, ay] = project(start);
    const preview = s.stage === 0 && s.phase === 'ready';
    const angle = Math.atan2(-y, x) * 180 / Math.PI;
    const shown = s.phase !== 'ready' || preview;
    const grid = Array.from({ length: 15 }, (_, i) =>
      'M' + (14 + i * 28) + ' -20v344 M0 ' + (i * 28 - 6) + 'h448').join(' ');
    const ghost = routes[0];
    return `<svg viewBox="0 -20 448 344" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">
      <g fill="none">
        <path d="M-18 122Q217 -29 378 -8 M-18 133Q217 -18 402 -9 M310 348Q395 319 476 235"
          stroke="#7ec7eb" opacity=".2" stroke-width="2"/>
        <path d="${grid}" stroke="#6593bb" opacity=".4"/>
        <path d="M0 162H412m-9 -6 9 6-9 6 M238 324V13l-6 9m6-9 6 9" stroke="#b3d1ec" stroke-width="2"/>
        ${s.stage === 1 ? `<path d="${segment(ghost.start, ghost.dock)}" stroke="#c1dbea" stroke-dasharray="3 7" stroke-width="3"/>
          <circle transform="translate(${project(ghost.start)})" r="6" stroke="#c1dbea" stroke-width="2"/>
          <path transform="translate(${project(ghost.dock)})" d="M0 -8l8 8-8 8-8-8z" stroke="#c1dbea" stroke-width="2"/>` : ''}
        ${shown ? `<path d="${segment(start, end)}" stroke="#76fef4" stroke-width="4" ${preview ? 'stroke-dasharray="5 8"' : ''}/>` : ''}
        ${s.phase === 'miss' ? `<path d="${segment(end, dock)}" stroke="#ff9eb0" stroke-dasharray="3 6" stroke-width="3"/>` : ''}
      </g>
      <g font-size="22" font-weight="700" text-anchor="middle" fill="#dfedff">
        <text x="430" y="170">E</text><text x="238" y="4">N</text>
      </g>
      <g transform="translate(${ax} ${ay})" stroke="#77fff5" fill="#062636">
        <circle r="15" stroke-width="3" stroke-dasharray="15 8"/>
        <circle r="5" stroke-width="3"/>
      </g>
      <g transform="translate(${project(dock)})" stroke="#ffd477">
        <path d="M-18 -5h-5v10h5 M18 -5h5v10h-5" fill="#ba7437" stroke-width="2"/>
        <path d="M0 -18L18 0 0 18-18 0Z" fill="#261d26" stroke-width="4"/>
        <circle r="8" fill="#f3bb68"/><circle r="4" fill="#392738"/>
      </g>
      <g class="gd-pod" transform="translate(${project(s.phase === 'miss' || s.phase === 'docked' ? end : start)})">
        <g transform="rotate(${shown ? angle : 0})">
          <path d="M-10 -6l-7 6 7 6" fill="#63f8ef"/>
          <path d="M-12 -11L15 0-12 11-8 0Z" stroke="#fff2be" stroke-width="2" fill="#efb25b"/>
          <path d="M-8 0H14L-11 10Z" fill="#ba632f"/>
          <circle r="4.5" fill="#0a3555" stroke="#fff7d2" stroke-width="2"/>
        </g>
      </g>
    </svg>`;
  }

  function mount(host) {
    let state = initial(), frame;
    const axis = (name, label, opposite) => `<div class="gd-axis" role="group" aria-label="${label} displacement">
        <span>${label} ${name === 'east' ? '→' : '↑'}</span>
        <button type="button" data-dock="${name}-minus" aria-label="Move 1 meter ${opposite}">−</button>
        <output aria-label="${label} displacement"></output>
        <button type="button" data-dock="${name}-plus" aria-label="Move 1 meter ${name}">+</button>
      </div>`;
    host.innerHTML = `<section class="gd-bench" aria-label="Orbital docking practice">
      <div class="gd-grid">
        <div class="gd-map">
          <div class="gd-view"></div>
          <div class="gd-key" role="group" aria-label="Positions in meters, east then north">
            <span>◯ Cradle <b></b></span><span>◇ Dock <b></b></span>
          </div>
        </div>
        <div class="gd-console">
          <h3></h3>
          <p class="gd-status" role="status" aria-atomic="true"></p>
          <div class="gd-command">
            ${axis('east', 'East', 'west')}${axis('north', 'North', 'south')}
          </div>
          <button class="gd-launch" type="button"></button>
        </div>
      </div>
    </section>`;
    const bench = host.firstElementChild;
    const find = selector => bench.querySelector(selector);
    const main = find('.gd-launch');
    const labels = { fly: 'Launch pod', flying: 'In flight…', shift: 'Shift both 2 m east',
      repeat: 'Repeat command', solo: 'Try a solo flight', reset: 'Start over' };

    function draw() {
      const { start, dock } = flight(state);
      const action = primary(state);
      const fixed = state.stage === 1 || state.phase === 'docked' || state.phase === 'flying';
      bench.dataset.phase = state.phase;
      find('h3').textContent = routes[state.stage].title;
      find('.gd-view').innerHTML = chart(state);
      find('.gd-key b').textContent = pair(start);
      find('.gd-key span:last-child b').textContent = pair(dock);
      const status = find('.gd-status'), text = caption(state);
      if (status.textContent !== text) status.textContent = text;
      bench.querySelectorAll('.gd-axis').forEach((row, i) => {
        const value = state.command[i], output = row.querySelector('output');
        if (output.textContent !== signed(value)) output.textContent = signed(value);
        // Keep keyboard focus on the same sign when it reaches a limit.
        row.querySelectorAll('button').forEach((button, direction) => {
          button.disabled = fixed;
          button.setAttribute('aria-disabled', String(fixed || value === (direction ? limit : -limit)));
        });
      });
      main.dataset.dock = action;
      main.textContent = labels[action];
      main.setAttribute('aria-disabled', String(action === 'flying'));
    }

    function fly() {
      const { start, end } = flight(state), pod = find('.gd-pod');
      const [ax, ay] = project(start), [bx, by] = project(end);
      const reduced = w.matchMedia('(prefers-reduced-motion: reduce)');
      const begin = w.performance.now();
      function animate(now) {
        const t = reduced.matches || (ax === bx && ay === by) ? 1 : Math.min(1, (now - begin) / 700);
        const u = t * t * (3 - 2 * t);
        pod.setAttribute('transform', `translate(${ax + u * (bx - ax)} ${ay + u * (by - ay)})`);
        if (t < 1) frame = w.requestAnimationFrame(animate);
        else {
          state = reduce(state, 'arrive');
          draw();
        }
      }
      animate(begin);
    }

    function handle(event) {
      event.stopPropagation();
      if (event.type !== 'click') return;
      const button = event.target.closest('button[data-dock]');
      if (!button || button.getAttribute('aria-disabled') === 'true') return;
      const next = reduce(state, button.dataset.dock);
      if (next === state) return;
      state = next;
      draw();
      if (state.phase === 'flying') fly();
    }
    const events = ['click', 'keydown', 'keyup', 'input', 'change'];
    events.forEach(type => host.addEventListener(type, handle));
    draw();
    return () => {
      w.cancelAnimationFrame(frame);
      events.forEach(type => host.removeEventListener(type, handle));
      bench.remove();
    };
  }

  // The two-burn mission uses the same yard, projection units and docking test.
  const model = { flight, limit, number, pair };
  if (typeof module !== 'undefined' && module.exports) module.exports = { initial, reduce, caption, primary, ...model };
  if (w) w.GenesisDocking = { mount, ...model };
})(typeof window !== 'undefined' ? window : null);
