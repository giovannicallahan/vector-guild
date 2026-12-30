/* Practice keeps its own state. The ledger reuses the log and counting rules. */
(function (root) {
  'use strict';
  const nights = [
    {
      log: [['20:04', 'Mars'], ['20:10', 'Moon'], ['20:16', 'Mars'], ['20:22', 'Saturn']],
      choices: [[4, 4], [4, 3], [3, 3]]
    },
    {
      log: [['21:02', 'Moon'], ['21:07', 'Jupiter'], ['21:12', 'Jupiter'], ['21:17', 'Moon'], ['21:22', 'Jupiter']],
      choices: [[5, 2], [2, 2], [5, 5]]
    },
    {
      log: [['22:15', 'Saturn'], ['22:22', 'Mars'], ['22:29', 'Jupiter']],
      choices: [[3, 2], [2, 2], [3, 3]]
    }
  ];

  function byTarget(log) {
    const groups = new Map();
    for (const [time, target] of log) {
      if (!groups.has(target)) groups.set(target, []);
      groups.get(target).push(time);
    }
    return [...groups];
  }

  function compare(log, [readings, targets]) {
    const groups = byTarget(log);
    const repeats = groups.filter(([, times]) => times.length > 1);
    const correct = readings === log.length && targets === groups.length;
    let evidence = 'Every target appears once, so both counts match.';
    if (repeats.length) {
      evidence = repeats.map(([name, times]) =>
        name + ' appears at ' + times.slice(0, -1).join(', ') + ' and ' + times[times.length - 1] + '.'
      ).join(' ') + ' Count each time as a reading and each name just once.';
    }
    return { readings: log.length, targets: groups.length, correct, evidence };
  }

  function table(log, grouped) {
    const rows = grouped ? byTarget(log) : log.map(([time, target]) => [target, [time]]);
    return '<table aria-label="One row per ' + (grouped ? 'target' : 'reading') + '">' +
      '<thead><tr><th scope="col">Target</th><th scope="col">Reading time' + (grouped ? 's' : '') +
      '</th></tr></thead><tbody>' + rows.map(([target, times]) =>
        '<tr><th scope="row"><span class="obs-orb" aria-hidden="true" data-orb="' + target + '"></span>' +
        target + '</th><td>' + times.map(time => '<time>' + time + '</time>').join(' ') + '</td></tr>'
      ).join('') + '</tbody></table>';
  }

  function counts(readings, targets) {
    return '<span>' + readings + ' readings</span> <span>' + targets + ' targets</span>';
  }

  function rowLabel(log, grouped) {
    return grouped ? byTarget(log).length + ' rows, one per target' : log.length + ' rows, one per reading';
  }

  function mount(element) {
    let night = 0;
    const panel = element.ownerDocument.createElement('section');
    panel.className = 'obs541';
    element.replaceChildren(panel);

    function show(choice) {
      const { log, choices } = nights[night];
      const heading = '<h3 tabindex="-1">Mira’s telescope log <small>Night ' + (night + 1) +
        ' of ' + nights.length + '</small></h3>';
      if (!choice) {
        panel.innerHTML = heading + '<p>Mira takes one reading at each time shown.</p>' +
          table(log, false) + '<p>How many readings and how many different targets?</p>' +
          '<div class="obs-picks">' + choices.map(([r, t]) =>
            '<button type="button" data-obs-pick="' + r + '-' + t + '">' + counts(r, t) + '</button>'
          ).join('') + '</div>';
        return;
      }
      const result = compare(log, choice);
      const feedback = result.correct ? 'Both counts match the log.' :
        'You picked ' + choice[0] + ' readings and ' + choice[1] + ' targets.';
      panel.innerHTML = heading + '<div class="obs-result" tabindex="-1"><p>' + feedback +
        '</p><strong>The log has ' + result.readings + ' readings and ' + result.targets + ' targets.</strong><p>' +
        result.evidence + '</p></div>' +
        '<div class="obs-switch" role="group" aria-label="Show one row per">' +
        '<button type="button" data-obs-view="reading" aria-pressed="false">By reading</button>' +
        '<button type="button" data-obs-view="target" aria-pressed="true">By target</button></div>' +
        '<div><p role="status">' + rowLabel(log, true) + '</p>' +
        '<div class="obs-rows">' + table(log, true) + '</div></div>' +
        '<button type="button" data-obs-next>' +
        (night + 1 === nights.length ? 'Start over' : 'Try night ' + (night + 2)) + '</button>';
      panel.querySelector('.obs-result').focus();
    }

    function click(event) {
      event.stopPropagation();
      const button = event.target.closest('button');
      if (!button || !panel.contains(button)) return;
      const { obsPick, obsView } = button.dataset;
      if (obsPick) {
        show(nights[night].choices.find(pair => pair.join('-') === obsPick));
      } else if (obsView) {
        for (const toggle of panel.querySelectorAll('[data-obs-view]')) {
          toggle.setAttribute('aria-pressed', String(toggle === button));
        }
        const grouped = obsView === 'target';
        panel.querySelector('[role="status"]').textContent = rowLabel(nights[night].log, grouped);
        panel.querySelector('.obs-rows').innerHTML = table(nights[night].log, grouped);
      } else if (button.hasAttribute('data-obs-next')) {
        night = (night + 1) % nights.length;
        show();
        panel.querySelector('h3').focus();
      }
    }

    const contain = event => event.stopPropagation();
    panel.addEventListener('click', click);
    panel.addEventListener('keydown', contain);
    panel.addEventListener('keyup', contain);
    show();
    return () => {
      panel.removeEventListener('click', click);
      panel.removeEventListener('keydown', contain);
      panel.removeEventListener('keyup', contain);
      panel.remove();
    };
  }

  const openingLog = () => nights[0].log.map(row => row.slice());
  const api = { openingLog, byTarget, compare, mount };
  if (typeof module !== 'undefined' && module.exports) module.exports = { nights, ...api };
  else root.GenesisObservations = Object.freeze(api);
})(typeof window !== 'undefined' ? window : globalThis);
