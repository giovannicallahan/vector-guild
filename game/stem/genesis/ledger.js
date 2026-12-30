/* This archive is a simulation. Only the learner's joins, reservations and
   requests for help are saved. Rebuild the source receipts on every replay. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const observations = node ? require('./observations.js') : root.GenesisObservations;
  const integer = (x, lo, hi) => Number.isSafeInteger(x) && x >= lo && x <= hi;
  const batch = n => integer(n, 0, Number.MAX_SAFE_INTEGER);
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : word === 'fox' ? 'es' : 's');

  // Each route lists the event indices delivered to receivers A and B.
  // Their union is complete. Each receiver gets at most one copy per event.
  const routes = [
    [[0, 2, 4], [1, 2, 3, 4]],
    [[0, 1, 3, 5], [0, 2, 3, 4, 5]],
    [[1, 2, 4, 6], [0, 1, 3, 4, 5]]
  ];
  function source(n) {
    let events, logs;
    if (!n) {
      events = observations.openingLog().map(([time, name], i) => ({ time, name, key: 'E' + (41 + i) }));
      logs = [[0, 1, 2], [1, 2, 3]];
    } else {
      // Two cameras share a clock and number their photos independently.
      // Different foxes can appear at the same minute and with the same
      // frame number. A tag belongs to one fox throughout a single batch.
      const shape = (n - 1) % routes.length;
      const round = Math.floor((n - 1) / routes.length);
      const tags = 3 + shape - round % 2;
      const start = 12 + n % 32;
      events = Array.from({ length: 5 + shape }, (_, i) => {
        const camera = (i + round) % 2 ? 'Pine' : 'Oak';
        const minute = (n % 9) + [0, 0, 6, 13, 22, 28, 39][i];
        const tag = (i + n % tags) % tags;
        return {
          time: '05:' + String(minute).padStart(2, '0'),
          name: 'F' + (start + tag * 7),
          key: camera + ' ' + (23 + n % 38 + Math.floor(i / 2))
        };
      });
      // Logs are in receipt order. A delayed packet may arrive last.
      logs = routes[shape].map((indices, j) => {
        const offset = (round * (j + 1)) % indices.length;
        return indices.slice(offset).concat(indices.slice(0, offset));
      });
    }
    return logs.flatMap((indices, j) => indices.map((i, k) => ({
      ...events[i], id: (j ? 'B' : 'A') + (k + 1)
    })));
  }

  function valid(rows, n, r) {
    if (!r || typeof r !== 'object' || Array.isArray(r) || r.v !== 1 || r.n !== n ||
        Object.keys(r).length !== 7 || typeof r.reveal !== 'boolean' ||
        !integer(r.help, r.reveal ? 1 : 0, 3) || !integer(r.readings, r.reveal ? 0 : 1, rows.length) ||
        !integer(r.targets, r.reveal ? 0 : 1, rows.length) ||
        !Array.isArray(r.pairs) || r.pairs.length > rows.length / 2) return false;
    const free = new Set(rows.map(row => row.id));
    for (const pair of r.pairs) {
      if (!Array.isArray(pair) || pair.length !== 2 || !free.delete(pair[0]) || !free.delete(pair[1])) return false;
    }
    return true;
  }

  // A join retains the first receipt and the provenance of both originals.
  // Derive the reference groups from the public event keys, never timestamps.
  function index(rows) {
    const files = new Map();
    for (const row of rows) {
      if (!files.has(row.key)) files.set(row.key, []);
      files.get(row.key).push(row);
    }
    return [...files.values()];
  }
  function draft(rows, pairs) {
    const joins = new Map(pairs);
    const folded = new Set(joins.values());
    return rows.filter(row => !folded.has(row.id)).map(row => [
      row.id + (joins.has(row.id) ? ' + ' + joins.get(row.id) : ''), row.name
    ]);
  }
  function clue(n, files, level) {
    const [a, b] = files.find(group => group.length === 2);
    if (level === 1) return n
      ? 'Which label follows a fox when it moves? Which two fields identify the photo even if another relay receives it?'
      : 'What gets a new number every time the shutter opens, even when Mira points at Mars again?';
    if (level === 2) return a.id + ' and ' + b.id + ' both carry ' + a.key + ' at ' + a.time +
      '. They are copies of one ' + (n ? 'photo. Check the camera as well as the frame number.' : 'exposure. Compare the two different times for Mars.');
    return n
      ? 'On another morning F90 appears in Oak 7 and Pine 7. Both relays receive Oak 7, so join those two copies. ' +
        'Pine 7 comes from a different camera. That leaves 2 photos of F90 for 1 profile.'
      : 'Try grouping by target first. On another night, Jupiter appears in E71 and E72. Both receivers also get E73 of the Moon. ' +
        'Join the two copies of E73. Jupiter needs 2 files and the Moon needs 1. That makes 3 files and 2 sky charts.';
  }

  function verify(n, r) {
    if (!batch(n)) return null;
    const rows = source(n);
    if (!valid(rows, n, r)) return null;
    const files = index(rows);
    const fail = summary => ({ ok: false, summary });
    if (r.reveal) return fail('Hint ' + r.help + ' of 3. ' + clue(n, files, r.help));
    const event = n ? 'photo' : 'exposure';
    const object = n ? 'fox' : 'target';
    const card = n ? 'profile' : 'chart';
    const byId = new Map(rows.map(row => [row.id, row]));
    for (const [first, second] of r.pairs) {
      const a = byId.get(first), b = byId.get(second);
      if (a.key !== b.key) {
        const detail = a.name === b.name ? a.name + ' appears in both at different times.' :
          a.time === b.time ? 'The cameras fired in the same minute.' : 'These records describe different ' + (n ? 'foxes.' : 'targets.');
        return fail(first + ' is ' + a.key + ' and ' + second + ' is ' + b.key + '. ' + detail +
          ' This join files the ' + b.time + ' ' + event + ' of ' + b.name + ' under the wrong ID.');
      }
    }
    const folded = new Set(r.pairs.map(pair => pair[1]));
    for (const [a, b] of files) {
      if (b && !folded.has(a.id) && !folded.has(b.id)) {
        return fail(a.id + ' and ' + b.id + ' would store ' + a.key + ' twice. Both carry the same ' +
          a.time + ' ' + event + ' of ' + a.name + '.');
      }
    }
    const log = files.map(([row]) => [row.time, row.name]).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
    const result = observations.compare(log, [r.readings, r.targets]);
    const [name, times] = observations.byTarget(log).find(([, stamps]) => stamps.length > 1);
    const repeat = name + ' appears at ' + times.slice(0, -1).join(', ') + ' and ' + times.at(-1) + '.';
    if (result.readings !== r.readings) {
      const gap = result.readings - r.readings;
      return fail('You reserved ' + plural(r.readings, 'file') + ' for ' + plural(result.readings, event) + '. ' +
        (gap > 0 ? plural(gap, event) + ' would be lost. ' : plural(-gap, 'file') + ' would sit empty. ') + repeat);
    }
    if (!result.correct) {
      const gap = result.targets - r.targets;
      return fail(repeat + ' One ' + object + ' needs one ' + card + '. Your ' + plural(r.targets, card) +
        (gap > 0 ? ' would leave ' + plural(gap, object) + ' out.' :
          ' would waste ' + plural(-gap, 'slot') + '.'));
    }
    return { ok: true, summary: 'Archived ' + plural(result.readings, event) + ' of ' + result.targets +
      (n ? ' tagged foxes. ' : ' targets. ') + repeat + ' These ' + event + 's share one ' + card + '.' };
  }

  function badge(name) {
    if (name.startsWith('F')) return '<svg class="ob-tag" viewBox="0 0 22 22" aria-hidden="true">' +
      '<path d="M3 3h9l8 8-9 9-8-8Z"/><circle cx="8" cy="8" r="2"/></svg>';
    return '<i class="ob-star" aria-hidden="true" data-body="' + name + '"></i>';
  }
  const action = (key, text) => '<button type="button" data-ledger="' + key + '">' + text + '</button>';
  function receiver(rows, id, label) {
    return '<div class="ob-source" role="group" aria-label="Receiver ' + id + ', ' + label + '">' +
      '<strong>' + id + ' · ' + label + '</strong>' +
      rows.filter(row => row.id[0] === id).map(row =>
        '<button type="button" data-ledger-row="' + row.id + '">' +
          '<span class="ob-line"><b>' + row.id + '</b><time>' + row.time + '</time></span>' +
          '<span class="ob-name">' + badge(row.name) + row.name + '</span>' +
          '<span class="ob-line"><span>' + row.key + '</span><span class="ob-match"></span></span>' +
        '</button>').join('') + '</div>';
  }
  function budget(field, title, per) {
    return '<div class="ob-budget" role="group" aria-label="' + title + ', ' + per + '">' +
      '<div><strong>' + title + '</strong> <small>' + per + '</small></div>' +
      '<div class="ob-keys"><button type="button" data-ledger-minus="' + field + '" aria-label="Decrease ' + title + '">−</button>' +
      '<output data-ledger-value="' + field + '" aria-label="' + title + '"></output>' +
      '<button type="button" data-ledger-plus="' + field + '" aria-label="Increase ' + title + '">+</button></div></div>';
  }
  function layout(n, rows) {
    return '<div class="ob-records"><h2>' + (n ? 'Foxes at dawn' : 'Mira’s telescope log') + '</h2><p>' +
      (n ? 'Two relays picked up photos of tagged foxes. Oak and Pine each number their own frames. Each fox has a unique tag.'
        : 'Our two telescope logs disagree. Each exposure gets a new E number. Both receivers can pick up the same exposure.') +
      '</p><p class="ob-tip">Select two copies to join them. Select either again to split them.</p>' +
      '<div class="ob-bank">' + receiver(rows, 'A', n ? 'Hill' : 'Dome') + receiver(rows, 'B', n ? 'Lake' : 'Ridge') + '</div>' +
      '<div class="ob-live" role="status" aria-atomic="true"></div>' +
      '<details class="ob-notes"><summary>Where did these records come from?</summary><p>' +
      (n ? 'These simulated receipts cover one morning. Each photo shows one tagged fox. A camera uses a frame number only once. ' +
        'The tag identifies the animal in the photo. The photos alone cannot tell us how many foxes live here.'
        : 'These simulated receipts come from one night at Mira’s observatory. Each shutter opening records one target. ' +
        'Pointing at the same object again gives us another observation.') +
      ' Times are capture times in UTC. The letters A and B identify receivers. Each gets at most one copy per image. Together the logs cover every image.</p></details></div>' +
      '<div class="ob-archive"><h2>Build the archive</h2>' +
      '<p>Keep every ' + (n ? 'photo' : 'exposure') + ' once. Reserve exactly enough space for the files and the index.</p>' +
      '<details class="ob-draft"><summary>Inspect draft by ' + (n ? 'fox tag' : 'target') + '</summary>' +
      '<p>Each box holds one file. A join keeps the first record and cites both sources.</p><div></div></details>' +
      budget('readings', 'Image files', n ? 'One per photo' : 'One per exposure') +
      budget('targets', n ? 'Fox profiles' : 'Sky charts', n ? 'One per distinct fox' : 'One per distinct target') +
      '<div class="ob-actions">' + action('run', 'Test archive') + action('hint', 'Hint 1 of 3') + '</div>' +
      '<p class="ob-feedback" role="status" aria-atomic="true" tabindex="-1"></p>' +
      '<p class="ob-rules"></p><div class="ob-hints" role="status" aria-atomic="true"></div>' +
      '<details class="ob-history" hidden><summary></summary><div></div></details></div>';
  }

  function mount(element, n, { saved = [], onRun }) {
    if (!batch(n)) throw new RangeError('Unknown ledger batch');
    const rows = source(n);
    const records = saved.filter(r => valid(rows, n, r));
    const trials = records.filter(r => !r.reveal);
    const current = records.at(-1);
    const panel = element.ownerDocument.createElement('section');
    panel.className = 'ob-ledger';
    panel.innerHTML = layout(n, rows);
    element.replaceChildren(panel);
    const $ = selector => panel.querySelector(selector);
    const run = $('[data-ledger="run"]'), hint = $('[data-ledger="hint"]');
    const feedback = $('.ob-feedback'), live = $('.ob-live');
    const state = { v: 1, n, pairs: [], readings: 0, targets: 0, help: current?.help || 0, reveal: false };
    let selected = null;
    function restore(record) {
      selected = null;
      state.pairs = record.pairs.map(pair => pair.slice());
      state.readings = record.readings;
      state.targets = record.targets;
    }
    if (current) restore(current);

    function showRows(message) {
      for (const { id, time, key, name } of rows) {
        const button = $('[data-ledger-row="' + id + '"]');
        const mate = state.pairs.find(pair => pair.includes(id))?.find(part => part !== id);
        button.setAttribute('aria-pressed', String(selected === id));
        button.setAttribute('aria-label', id + ', ' + time + ' UTC, ' + name + ', ' + key +
          (mate ? ', joined to ' + mate + '. Select to split.' : selected === id ? '. Select to cancel.' : '. Select to join.'));
        button.dataset.joined = String(!!mate);
        button.querySelector('.ob-match').textContent = mate ? '↔ ' + mate : selected === id ? '✓' : '';
      }
      const grouped = observations.byTarget(draft(rows, state.pairs));
      $('.ob-draft div').innerHTML = grouped.map(([name, files]) =>
        '<div class="ob-entry"><b>' + name + '</b>' + files.map(file => '<span>' + file + '</span>').join('') + '</div>').join('');
      live.textContent = message || 'A and B are the receivers. Times are in UTC.';
    }
    function showControls() {
      for (const field of ['readings', 'targets']) {
        const count = state[field];
        $('[data-ledger-value="' + field + '"]').textContent = String(count);
        $('[data-ledger-minus="' + field + '"]').disabled = !count;
        $('[data-ledger-plus="' + field + '"]').disabled = count >= rows.length;
      }
      run.disabled = !state.readings || !state.targets || !!selected;
    }
    function showEvidence() {
      const last = trials.at(-1), level = state.help;
      hint.disabled = level === 3;
      hint.textContent = level === 3 ? 'All hints open' : level === 2 ? 'Worked example' : 'Hint ' + (level + 1) + ' of 3';
      $('.ob-rules').textContent = n ? (level || last ?
        'Finish this practice log to get a fresh chance at a star.' :
        'Earn a star on your first test without a hint. A hint makes this log practice.') :
        'This log is for practice. A new investigation follows.';
      if (last) {
        const result = verify(n, last);
        feedback.dataset.passed = String(result.ok);
        feedback.textContent = 'Test ' + trials.length + ' · ' + result.summary;
        $('.ob-history').hidden = false;
        $('.ob-history summary').textContent = 'Compare trials (' + (trials.length > 5 ? 'last 5 of ' : '') + trials.length + ')';
        $('.ob-history div').innerHTML = trials.slice(-5).map((trial, i) => {
          const j = Math.max(0, trials.length - 5) + i;
          return '<div class="ob-trial"><div><b>Test ' + (j + 1) + '</b> · ' + plural(trial.readings, 'file') + ' · ' +
            plural(trial.targets, n ? 'profile' : 'chart') + '</div><p>' +
            (trial.pairs.map(pair => pair.join(' + ')).join(' · ') || 'No joins') + '</p><p>' + verify(n, trial).summary +
            '</p><button type="button" data-ledger-restore="' + j + '">Edit test ' + (j + 1) + '</button></div>';
        }).join('');
      }
      if (level) $('.ob-hints').innerHTML = Array.from({ length: level }, (_, i) =>
        '<p tabindex="-1"><b>Hint ' + (i + 1) + '</b> · ' + clue(n, index(rows), i + 1) + '</p>').join('');
    }
    function toggle(id) {
      const pair = state.pairs.find(parts => parts.includes(id));
      let message;
      if (pair) {
        state.pairs = state.pairs.filter(parts => parts !== pair);
        selected = null;
        message = 'Split ' + pair.join(' and ') + ' into separate files.';
      } else if (selected === id) {
        selected = null;
        message = 'Selection cleared.';
      } else if (selected) {
        state.pairs.push([selected, id]);
        message = 'Joined ' + selected + ' and ' + id + '. Kept ' + selected + '.';
        selected = null;
      } else {
        selected = id;
        message = 'Select a copy of ' + id + ' or select ' + id + ' again to cancel.';
      }
      showRows(message);
    }
    function submit(reveal) {
      const record = { ...state, pairs: state.pairs.map(pair => pair.slice()), reveal, help: state.help + Number(reveal) };
      if (!valid(rows, n, record) || (!reveal && selected)) return;
      if (!reveal && JSON.stringify(record) === JSON.stringify(records.at(-1))) {
        feedback.textContent = 'You already tested this draft. ' + verify(n, record).summary;
        feedback.focus();
        return;
      }
      if (onRun(record) === false || !panel.isConnected) return;
      records.push(record);
      state.help = record.help;
      if (!reveal) trials.push(record);
      showEvidence();
      if (reveal) $('.ob-hints p:last-child').focus();
      else feedback.focus();
    }
    function click(e) {
      e.stopPropagation();
      const button = e.target.closest('button');
      if (!button || !panel.contains(button) || button.disabled) return;
      const { ledger, ledgerRow, ledgerPlus, ledgerMinus, ledgerRestore } = button.dataset;
      if (ledger === 'hint' || ledger === 'run') return submit(ledger === 'hint');
      if (ledgerRow) toggle(ledgerRow);
      if (ledgerPlus || ledgerMinus) state[ledgerPlus || ledgerMinus] += ledgerPlus ? 1 : -1;
      if (ledgerRestore !== undefined) {
        restore(trials[Number(ledgerRestore)]);
        showRows('Editing test ' + (Number(ledgerRestore) + 1) + '.');
        $('[data-ledger-row]').focus();
      }
      showControls();
    }
    const contain = event => event.stopPropagation();
    panel.addEventListener('click', click);
    panel.addEventListener('keydown', contain);
    panel.addEventListener('keyup', contain);
    showRows();
    showControls();
    showEvidence();
    return () => {
      panel.removeEventListener('click', click);
      panel.removeEventListener('keydown', contain);
      panel.removeEventListener('keyup', contain);
      panel.remove();
    };
  }

  const api = Object.freeze({ verify, mount });
  root.ObservationLedger = api;
  if (node) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
