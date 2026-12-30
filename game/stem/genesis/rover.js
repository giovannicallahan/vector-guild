/* U06-P01 project. Fixed command tapes, no source execution. A journal
   replays actions, so no event can supply its own measurements or credit. */
(function (root) {
  'use strict';
  const cases = {
    normal: ['Normal', 'FRF'], unexpected: ['Unexpected', 'F?F'],
    blank: ['Blank', 'F·F'], bounded: ['Long route', 'RFLF']
  };
  const names = Object.keys(cases);
  const initial = () => ({ mode: 'continue', last: null, pinned: null, checks: {},
    replayed: false, proof: null, ready: false });

  function testRoute(name, mode) {
    return simulate(cases[name][1],mode,3,true,name);
  }
  // The original bench keeps its signed records. A second workshop tests
  // learner-created tapes and bounds, with the same coordinate convention.
  function simulate(tape,mode,limit,stopBlank,name='custom') {
    const trace = ['Start (0, 0) north'];
    let x = 0, y = 0, heading = 0, reads = 0;
    let end = tape.length > limit ? 'Slot limit' : 'End of route';
    for (const cmd of tape.slice(0, limit)) {
      if (cmd === '·' && !stopBlank) { trace.push('Blank · skip'); continue; }
      if (cmd === '·') { end = 'Blank slot'; trace.push('Blank · stop'); break; }
      reads++;
      if (cmd === '?') {
        if (mode === 'break') { end = 'Unknown command'; trace.push('? · stop'); break; }
        trace.push('? · skip');
        continue;
      }
      if (cmd === 'F') {
        x += [0, 1, 0, -1][heading];
        y += [1, 0, -1, 0][heading];
      } else heading = (heading + (cmd === 'R' ? 1 : 3)) % 4;
      trace.push(cmd + ' · (' + x + ', ' + y + ') ' + ['north', 'east', 'south', 'west'][heading]);
    }
    return { name, mode, tape, reads, x, y, heading, end, trace };
  }

  const canProve = s => s.mode === 'break' && s.replayed && names.every(k => s.checks[k]);
  function reduce(prior, event) {
    if (event?.type !== 'rover') return prior;
    const action = event.action, s = prior || initial();
    if (names.includes(action)) {
      const last = testRoute(action, s.mode);
      // Recheck the same failing input after pinning, even if the learner
      // correctly predicted the repair before running the original version.
      const check = s.mode === 'break' && (action !== 'unexpected' || s.pinned);
      return { ...s, last, checks: check ? { ...s.checks, [action]: last } : s.checks };
    }
    if (action === 'pin' && !s.pinned && s.last?.name === 'unexpected' && s.last.mode === 'continue') {
      return { ...s, pinned: s.last };
    }
    if (['continue', 'break'].includes(action) && action !== s.mode && !s.ready) {
      return { ...s, mode: action, last: null, proof: null };
    }
    if (action === 'replay' && s.mode === 'break' && s.pinned && s.checks.unexpected) {
      return { ...s, replayed: true, last: testRoute('unexpected', s.mode) };
    }
    if (['position', 'finite', 'turn'].includes(action) && !s.ready && canProve(s)) {
      return { ...s, proof: action, ready: action === 'finite' };
    }
    return prior;
  }

  const measure = r => r.reads + (r.reads === 1 ? ' read' : ' reads') + ' · (' + r.x + ', ' + r.y + ')';
  function notes(s) {
    if (!s?.pinned) return '';
    const repair = s.checks.unexpected;
    return 'From (0, 0) facing north, F ? F with continue gave ' + measure(s.pinned) + '.' +
      (repair ? ' With break it gave ' + measure(repair) + '.' : '') +
      (s.ready ? ' Replay confirmed the stop. FRF, F · F and RFLF took ' +
        [s.checks.normal, s.checks.blank, s.checks.bounded].map(r => r.reads).join(', ') +
        ' reads respectively. Each pass consumes one of at most three slots.' : '');
  }

  function guidance(s) {
    if (s.ready) return 'Controller verified. Each pass uses one slot. The fourth command can never run.';
    if (!s.pinned) {
      if (s.mode === 'break') return 'Compare with the original. Choose continue and test Unexpected.';
      return s.last?.name === 'unexpected' ? 'The last F still moved the rover. Pin this counterexample.' :
        'Find a test where the rover moves after an unknown command.';
    }
    if (s.mode === 'continue') return 'Change how the controller handles ?. Keep the route fixed.';
    if (!s.checks.unexpected) return 'Run Unexpected again. Compare the reads and final position.';
    if (!s.replayed) return 'Replay both controllers. Find the first step that differs.';
    if (!canProve(s)) return 'Test the remaining routes with your repair.';
    if (s.proof === 'position') return 'A turn can revisit the same square. What changes on every pass?';
    if (s.proof === 'turn') return 'A route can contain only forward moves. What limits that loop?';
    return 'Which argument covers every possible route?';
  }

  function mount(host, readState, act) {
    const button = (action, label) => '<button type="button" data-rover="' + action + '">' + label + '</button>';
    const find = selector => host.querySelector(selector);
    const control = action => find('[data-rover="' + action + '"]');
    host.classList.add('rover-bench');
    host.innerHTML = `<h3>Repair the rover controller</h3>
      <p>Start at (0, 0) facing north. Inspect up to three slots. Stop at a blank (·). Count an unknown (?) once and stop before the next move.</p>
      <div class="rv-choices" role="group" aria-label="Response to an unknown command">
        ${button('continue', 'Skip · continue')}${button('break', 'Stop · break')}</div>
      <details><summary>See the Python loop</summary><pre></pre></details>
      <div class="rv-choices" role="group" aria-label="Run a route">${names.map(k =>
        button(k, cases[k][0] + '<span>' + cases[k][1].split('').join(' ') + '</span>')).join('')}</div>
      <div class="rv-live" role="status" aria-atomic="true"><b></b><p></p></div>
      ${button('pin', 'Pin counterexample')}
      <div class="rv-compare" hidden><p></p>${button('replay', 'Replay both runs')}
        <div class="rv-traces" hidden></div></div>
      <div class="rv-proof" role="group" aria-label="Termination argument" hidden>
        <p>Why must the loop stop?</p>
        ${button('position', 'It always visits a new square.')}
        ${button('finite', 'Each pass uses up a slot. There are at most three.')}
        ${button('turn', 'Every route contains a turn.')}</div>`;

    function draw(action) {
      const s = readState() || initial(), last = s.last;
      for (const mode of ['continue', 'break']) {
        control(mode).setAttribute('aria-pressed', String(mode === s.mode));
        control(mode).disabled = s.ready;
      }
      find('pre').textContent = `reads = 0
for cmd in route[:3]:
    if cmd == "":
        break
    reads += 1
    if cmd == "?":
        ${s.mode}
    rover.apply(cmd)`;
      for (const k of names) {
        const done = s.mode === 'break' && s.checks[k];
        control(k).querySelector('span').textContent = (done ? '✓ ' : '') + cases[k][1].split('').join(' ');
        control(k).setAttribute('aria-current', String(last?.name === k));
      }
      find('.rv-live b').textContent = last ? cases[last.name][0] + ' · ' + measure(last) + ' · ' + last.end : '';
      find('.rv-live p').textContent = guidance(s);
      control('pin').hidden = !!s.pinned;
      control('pin').disabled = s.mode !== 'continue' || last?.name !== 'unexpected';
      find('.rv-compare').hidden = !s.pinned;
      find('.rv-compare p').textContent = notes(s);
      control('replay').disabled = s.mode !== 'break' || !s.checks.unexpected;
      const traces = find('.rv-traces');
      traces.hidden = !s.replayed || last?.name !== 'unexpected' || s.mode !== 'break';
      if (!traces.hidden) {
        traces.textContent = ['continue', 'break'].map(mode =>
          mode + '\n' + testRoute('unexpected', mode).trace.join('\n')).join('\n\n');
      }
      find('.rv-proof').hidden = !canProve(s) || s.ready;
      if (action === 'pin') control('break').focus();
      if (action === 'finite') { find('.rv-live').tabIndex = -1; find('.rv-live').focus(); }
    }
    host.onclick = event => {
      const target = event.target.closest('[data-rover]');
      if (!target || target.getAttribute('aria-pressed') === 'true') return;
      const action = target.dataset.rover;
      if (action && act({ type: 'rover', action })) draw(action);
    };
    draw();
  }

  const api = Object.freeze({ reduce, mount, notes, simulate });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RoverBench = api;
})(typeof window !== 'undefined' ? window : globalThis);
