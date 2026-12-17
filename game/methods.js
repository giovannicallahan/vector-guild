/* Shared by lessons, practice, review and the field guide. When a generator
   supplies parameters, show its mental route separately from worked examples. */
(function (root) {
  'use strict';
  const esc = value => String(value).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const roots = [7, 10, 2, 27, 49];
  const percents = [
    [15, 80, 'Build it from 10% and 5%', [
      ['Find 10%', '80 ÷ 10 = 8'], ['Halve it for 5%', '8 ÷ 2 = 4'], ['Add the two parts', '8 + 4 = 12']]],
    [8, 50, 'Swap the numbers', [
      ['Both expressions multiply the same numbers and divide by 100.', '8% of 50 = 50% of 8'], ['50% means half.', '8 ÷ 2 = 4']]],
    [35, 60, 'Start with a quarter', [
      ['A quarter is 25%.', '60 ÷ 4 = 15'], ['Add another 10%.', '60 ÷ 10 = 6'], ['Combine 25% and 10%.', '15 + 6 = 21']]],
    [18, 250, 'Round up and subtract', [
      ['20% is one fifth.', '250 ÷ 5 = 50'], ['Find 2% by doubling 1%.', '2 × 2.5 = 5'], ['Subtract the extra 2%.', '50 − 5 = 45']]],
    [12.5, 96, 'Halve three times', [
      ['Half the amount is 50%.', '96 ÷ 2 = 48'], ['Half again gives 25%.', '48 ÷ 2 = 24'], ['One more half gives 12.5%, or one eighth.', '24 ÷ 2 = 12']]]
  ];
  const short = (v, digits = 5) => Number(v.toFixed(digits));
  function rootSteps(n) {
    const a = Math.floor(Math.sqrt(n)), b = a + 1;
    if (a * a === n) return {steps: [['This is a perfect square.', a + ' × ' + a + ' = ' + n]], answer: '√' + n + ' = ' + a};
    const start = n - a * a < b * b - n ? a : b;
    const steps = [['Find the squares on either side.', a + '² < ' + n + ' < ' + b + '²'],
      ['Use the closer square. Its root is your first guess.', start + '² = ' + start * start + '   →   start at ' + start]];
    let x = start;
    for (let i = 0; i < 4 && Math.abs(x*x-n) > 1e-7; i++) {
      const other = n / x, mid = (x + other) / 2;
      steps.push([i === 0 ? n + ' ÷ ' + x + ' ≈ ' + short(other) + '. Average that with ' + x + '.' : 'Use the new guess and average again.',
        '(' + short(x) + ' + ' + n + ' ÷ ' + short(x) + ') ÷ 2 ≈ ' + short(mid)]);
      x = mid;
    }
    const lower = Math.floor(10000 * x) / 10000, upper = lower + .0001;
    steps.push(['Check the estimate by squaring the bounds.', short(lower,4) + '² < ' + n + ' < ' + short(upper,4) + '²']);
    return {steps, answer: '√' + n + ' ≈ ' + short(x, 4), estimate: x};
  }
  function model(id, i) {
    if (id === 'q31') return rootSteps(roots[i]);
    const [p, amount, title, steps] = percents[i];
    return {title, steps, answer: p + '% of ' + amount + ' = ' + short(p * amount / 100)};
  }
  function stage(id, i, index) {
    const {steps, answer, title} = model(id, i);
    const last = index === steps.length - 1;
    return `<div class="mc-method-progress"><span>${title || 'Divide and average'}</span><span>${index + 1} / ${steps.length}</span></div>
      <div class="mc-method-math">${esc(steps[index][1])}</div>
      <div class="mc-method-note">${esc(steps[index][0])}</div>
      ${last ? '<div class="mc-method-answer">' + esc(answer) + '</div>' : ''}`;
  }
  function example(id) {
    const list = id === 'q31' ? roots.map(n=>'√'+n) : percents.map(([p,n])=>p+'% of '+n);
    return `<section class="mc-method-demo" data-method-id="${id}" aria-label="Worked examples">
      <div class="mc-method-picks" role="group" aria-label="Choose an example">${list.map((item,i)=>`<button type="button" data-example="${i}" aria-pressed="${i===0}">${item}</button>`).join('')}</div>
      <div class="mc-method-frame" aria-live="polite" aria-atomic="true">${stage(id,0,0)}</div>
      <div class="mc-method-controls"><button type="button" data-move="-1" disabled>Back</button><button type="button" data-move="1">Next step →</button></div>
    </section>`;
  }
  function panel(realm, q, expanded = false) {
    const id = q.parent || q.id, item = root.VG_METHODS?.[realm]?.[id];
    if (!item) return '';
    const hasDemo = realm === 'found' && ['q31','q11'].includes(id);
    const routes = root.VGTeaching?.shortcuts(realm,q) || [];
    const title = routes[0]?.[0] || item[0];
    const general = `<p>${esc(item[1])}</p><div class="mc-method-work">${esc(item[2])}</div>${hasDemo ? example(id) : ''}`;
    const body = routes.length ? `<div class="mc-method-kicker">For your numbers</div>
      <p>${esc(routes[0][1])}</p>
      ${routes.slice(1).map(([heading,tip])=>`<details class="mc-method-option"><summary>${esc(heading)}</summary><p>${esc(tip)}</p></details>`).join('')}
      <details class="mc-method-option"><summary>Separate example · ${esc(item[0])}</summary>${general}</details>` : general;
    return `<details class="mc-method"${expanded ? ' open' : ''}><summary><span>Quick method</span><b>${esc(title)}</b></summary>
      <div class="mc-method-body">${body}</div></details>`;
  }
  function handle(event) {
    const button = event.target.closest?.('button[data-example],button[data-move]');
    const host = button?.closest('.mc-method-demo');
    if (!host) return;
    const id = host.dataset.methodId;
    const pick = button.dataset.example;
    const i = Number(pick ?? host.dataset.pick ?? 0);
    const size = model(id,i).steps.length;
    const index = pick == null ? (Number(host.dataset.index || 0) + Number(button.dataset.move) + size) % size : 0;
    host.dataset.pick = i;
    host.dataset.index = index;
    host.querySelectorAll('[data-example]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.example)===i)));
    host.querySelector('.mc-method-frame').innerHTML = stage(id,i,index);
    host.querySelector('[data-move="-1"]').disabled = index === 0;
    host.querySelector('[data-move="1"]').textContent = index === size - 1 ? 'Start over' : 'Next step →';
  }
  root.VGMethods = {panel, rootSteps, roots, percents, model, handle};
  root.document?.addEventListener('click', handle);
})(typeof window !== 'undefined' ? window : globalThis);
