/* Mira's rivet square. Unscored, self-contained practice. No mission, save, or generator access.
   Only mount the current step. In particular the reveal isn't a hidden panel in the accessibility tree. */
(function (root) {
  'use strict';
  let instance = 0;
  const button = (id, label, attrs = '') =>
    `<button type="button" data-rg="${id}" ${attrs}>${label}</button>`;
  const action = (id, label, undo = false) =>
    `<div class="rg-actions">${undo ? button('undo', 'Undo') : ''}${button(id, label, 'class="rg-primary"')}</div>`;
  const choices = (...pairs) =>
    `<div class="rg-choices">${pairs.map(([id, label]) => button(id, label)).join('')}</div>`;
  const line = math => `<div class="rg-math">${math}</div>`;
  const count = n => String(n).replace(/(\d)(\d{3})$/, '$1,$2');
  const dims = (x, y) => `${x} × ${y}`;
  const rect = (w, h, attrs) => `<rect width="${w}" height="${h}" ${attrs}/>`;

  // One repeating tile per finish. Rivets stay aligned as a plate turns, even on low-end WebViews.
  function finishes(id) {
    return `<defs>
      <radialGradient id="${id}metal" cx=".32" cy=".24" r=".74">
        <stop stop-color="#fff"/><stop offset=".35" stop-color="#bcdeef"/>
        <stop offset=".77" stop-color="#749bb3"/><stop offset="1" stop-color="#416078"/>
      </radialGradient>
      <pattern id="${id}stud" width="1" height="1" patternUnits="userSpaceOnUse">
        <circle cx=".5" cy=".55" r=".42" fill="#06121e"/>
        <circle cx=".5" cy=".46" r=".36" fill="url(#${id}metal)"/>
      </pattern>
      <pattern id="${id}ring" width="1" height="1" patternUnits="userSpaceOnUse">
        <circle cx=".5" cy=".5" r=".32" fill="#23493d" stroke="#e3fb86" stroke-width=".16"/>
      </pattern>
      <pattern id="${id}gem" width="1" height="1" patternUnits="userSpaceOnUse">
        <path d="M.5 .07 .93 .5 .5 .93 .07 .5Z" fill="#56ccb9"/>
        <path d="M.5 .07 .93 .5H.07Z" fill="#d9fff6"/>
      </pattern>
      <pattern id="${id}hatch" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 6L6 0" stroke="#baf9ed" stroke-width="1.6"/>
      </pattern>
    </defs>`;
  }
  // All pieces use the same coordinates in rivets. The mobile layout extends the rectangle to
  // the right. A 22 by 14 plate stays put, a 14 by 8 plate turns upright, an 8 by 8 corner stays.
  function picture(id, n, a, stage, animate = false) {
    const b = n - a;
    const reverse = stage === 'fold' || stage === 'product';
    const square = stage === 'square' || stage === 'guide';
    const assembled = stage === 'join' || stage === 'product';
    const split = stage === 'cut' || stage === 'turn';
    const dots = n <= 25;
    const width = assembled && b ? n + a : n;
    const height = (assembled || split) && b ? b : n;
    const scale = Math.min(176 / n, 258 / (n + a));
    const left = (340 - (split || stage === 'guide' ? n + a : width) * scale) / 2;
    const top = 29;
    const colour = {stud: '#acc8dc', ring: '#d9f594', gem: '#9efcea'};
    function plate(w, h, type) {
      const fill = {stud: '#264153', ring: '#466539', gem: '#176560'}[type];
      const texture = dots ? type : type === 'gem' ? 'hatch' : '';
      const stroke = type === 'gem' ? 'stroke-dasharray="4 2"' : !dots && type === 'ring' ? 'stroke-dasharray="2 2"' : '';
      return rect(w, h, `fill="${fill}"`) +
        (texture ? rect(w, h, `fill="url(#${id}${texture})"`) : '') +
        rect(w, h, `fill="none" stroke="${colour[type]}" ${stroke} vector-effect="non-scaling-stroke"`);
    }
    const parts = [];
    const centre = (x, y, deg = 0) => `translate(${x}px,${y}px) rotate(${deg}deg)`;
    // Rotate about the moving plate's centre, then dock it. Undo always reconstructs a still frame.
    const move = (from, to, contents) =>
      `<g style="transform:${to}${animate ? ';--rg-start:' + from : ''}"${animate ? ' class="rg-motion"' : ''}>${contents}</g>`;
    if (square) {
      parts.push(plate(n, n, 'stud'));
      if (stage === 'guide') parts.push(`<path d="M0 ${b}H${n}" stroke="#fff4a8" stroke-width=".34" stroke-dasharray=".75 .48"/>`);
    } else {
      if (b) parts.push(plate(n, b, 'stud'));
      if (a) {
        const home = centre(b, b), lifted = centre(b + .45, b + 1.4);
        if (stage === 'fold') {
          parts.push(`<rect x="${b}" y="${b}" width="${a}" height="${a}" fill="#0c1922" stroke="#bafff2" stroke-width="1.6" stroke-dasharray="3 2" vector-effect="non-scaling-stroke"/>`);
        } else if (!reverse) {
          parts.push(move(stage === 'cut' ? home : lifted, split ? lifted : home, plate(a, a, 'gem')));
        }
        if (b) {
          const flat = centre(b / 2, b + a / 2);
          const cut = centre(b / 2 - .45, b + a / 2 + 1.4);
          const turned = centre(n + a / 2 + 2, b / 2 + 2, -90);
          const dock = centre(n + a / 2, b / 2, -90);
          const [from, to] = stage === 'cut' ? [flat, cut] : stage === 'turn' ? [cut, turned]
            : stage === 'fold' ? [dock, flat] : [turned, dock];
          if (stage === 'turn' || (assembled && !reverse && dots && a === 8)) {
            parts.push(rect(b, a, `y="${b}" fill="none" stroke="#7997a9" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"`));
          }
          parts.push(move(from, to, `<g transform="translate(${-b / 2} ${-a / 2})">${plate(b, a, 'ring')}</g>`));
        }
      }
    }
    const right = left + width * scale, bottom = top + height * scale;
    const alt = square ? `${n} by ${n} square${stage === 'guide' ? ', bottom 8 rows marked for cutting' : ''}`
      : split ? `${n} by ${b} kept. ${stage === 'turn' ? 'Turned piece 8 by 14' : 'Strip split into 14 by 8'} and separate 8 by 8 square.`
      : reverse ? (assembled ? '52 by 48 rectangle. The last two columns are marked.' : '50 by 50 outline with an empty 2 by 2 corner.')
      : !b ? 'Empty rectangle. All the rivets are in the corner square.'
      : `${width} by ${height} rectangle${a ? ', plus a ' + a + ' by ' + a + ' corner square' : ', no leftover rivets'}.`;
    // Measurements are outside the scaled group so the type size is independent of the number of rivets.
    const labels = `<path d="M${left} 22v-9H${right}v9M${left-6} ${top}h-8V${bottom}h8" fill="none" stroke="#75939b"/>
      <rect x="${(left+right)/2-19}" y="2" width="38" height="22" rx="6" fill="#1c3542"/>
      <text x="${(left+right)/2}" y="19">${width}</text>
      <rect x="${left-32}" y="${(top+bottom)/2-11}" width="30" height="22" rx="6" fill="#1c3542"/>
      <text x="${left-17}" y="${(top+bottom)/2+6}">${height}</text>`;
    const corner = stage === 'fold' || (!reverse && !square && a && b);
    const cx = left + n * scale + (split ? .45 * scale : 0);
    const cy = top + (n - a / 2 + (split ? 1.4 : 0)) * scale;
    const marker = corner ? `<path d="M${cx} ${cy}h9" stroke="#9bf5e6" stroke-width="1.5"/>
      <text x="${cx+13}" y="${cy+6}" text-anchor="start" fill="#adf7e8">${dims(a,a)}</text>` : '';
    return `<svg viewBox="0 0 340 226" role="img" aria-label="${alt}">${finishes(id)}
      <g transform="translate(${left} ${top}) scale(${scale})">${parts.join('')}</g>
      <g fill="#eef7ed" text-anchor="middle">${labels}${marker}</g>
    </svg>`;
  }

  function mount(host, options = {}) {
    const id = 'rg' + (++instance) + '-';
    const square = n => options.powers || options.algebra ? n + '²' : dims(n, n);
    const history = [];
    let step = 'predict', guess = '', shift = 2, picked = 2, route = 3, active = true;
    const draw = (n, a, pose, motion) => picture(id, n, a, pose, motion);
    const short = () => dims(24, 20) + ' + 4';
    const long = () => dims(30, 14) + ' + 64';
    const nextSteps = {
      cut:'cut', turn:'turn', place:'place', add:'sum', vary:'vary', small:'slide', compare:'compare',
      near:'near', balance:'hundred', five:'five', tens:'ending', transfer:'transfer', reverse:'reverse',
      fold:'fold', subtract:'finish'
    };
    const hints = {
      remove:'The rectangle uses only part of the original square. Look at the striped corner.',
      full:'Both sides of the corner match the shift. How wide is the strip?',
      still:'One side grows by 3. Shorten the other side by 3.',
      uneven:'Both factors must move the same distance from 35, one up and one down.',
      wrong:'From 37 to 40 is a jump of 3. Count back 3 from 37 on the other side.',
      plus:'The dashed corner is empty. The full square would have too many rivets.'
    };
    function readout() {
      if (!shift) return '22 × 22 = 484. No corner remains.';
      if (shift === 22) return '44 × 0 = 0. All 484 are in the corner.';
      return `${dims(22 + shift, 22 - shift)} + ${square(shift)}<br>${484 - shift * shift} + ${shift * shift} = 484`;
    }
    const description = () => `Shift ${shift}. Rectangle ${22 + shift} by ${22 - shift}. Corner ${shift} by ${shift}.`;
    function slider() {
      return `<div class="rg-adjust">
        ${button('less','−','aria-label="Decrease shift"')}
        <input type="range" min="0" max="22" step="1" value="${shift}" aria-label="Shift" aria-valuetext="${description()}">
        ${button('moreShift','+','aria-label="Increase shift"')}
      </div><div class="rg-presets">
        <b>Shift <span class="rg-value">${shift}</span></b>
        ${[2,8].map(a => button('set'+a,'Try '+a,`aria-pressed="${a === shift}"`)).join('')}
      </div>`;
    }
    // Leave the actual slider and buttons mounted while exploring. No lost pointer capture or focus.
    function adjust(value) {
      if (step !== 'slide' || !Number.isInteger(value)) return;
      shift = Math.max(0, Math.min(22, value));
      const range = host.querySelector('input');
      range.value = shift;
      range.setAttribute('aria-valuetext', description());
      host.querySelector('.rg-value').textContent = shift;
      host.querySelector('.rg-board').innerHTML = draw(22, shift, 'join');
      host.querySelector('.rg-math').innerHTML = readout();
      for (const a of [2,8]) host.querySelector(`[data-rg="set${a}"]`).setAttribute('aria-pressed', String(a === shift));
    }
    function frame(motion) {
      // [chapter, heading, prompt, artwork, controls]. A wrong prediction costs nothing.
      switch (step) {
        case 'predict': return [1,'The rivet square',
          'Start with 22 rows of 22. Would a 30 × 14 rectangle hold fewer rivets, the same number or more?',
          draw(22, 8, 'square'), choices(['fewer','Fewer'], ['same','Same'], ['more','More'])];
        case 'guide': return [2,'Cut along the line',
          `You picked “${guess}”. Let’s test it. Keep the top 14 rows in place and cut off the bottom 8.`,
          draw(22, 8, 'guide'), action('cut','Cut 8 rows')];
        case 'cut': return [2,'Separate the corner',
          'The cut leaves a 14 × 8 strip and an 8 × 8 corner. Turn the strip so it matches the height of the top piece.',
          draw(22,8,'cut',motion), action('turn','Turn the strip',true)];
        case 'turn': return [2,'Slide the strip across',
          'The turned strip is 14 rivets tall. Slide it against the right edge. Leave the square corner behind.',
          draw(22,8,'turn',motion), action('place','Join the pieces',true)];
        case 'place': return [2,'What happens to the corner?',
          'The new rectangle is 30 × 14. How do you get back to the original number of rivets?',
          draw(22,8,'join',motion), choices(['add','Add the corner'], ['remove','Subtract it'])];
        case 'sum': return [2,'The rectangle holds fewer',
          `${guess === 'Fewer' ? 'You predicted it. ' : ''}The rectangle holds 420 rivets. The corner holds 64 more.`,
          draw(22,8,'join'), line(`${square(22)} = 30 × 14 + ${square(8)}<br>420 + 64 = 484`) + action('vary','Try a smaller shift')];
        case 'vary': return [3,'Predict the next corner',
          'This time, shift by 2. Move from 22 up to 24 and down to 20. How big will the leftover square be?',
          draw(22,2,'square'), choices(['full','22 × 2'], ['small','2 × 2'])];
        case 'slide': return [3,'Move the cut',
          'Change the shift. The total stays fixed.',
          draw(22,shift,'join'), line(readout()) + slider() + action('compare','Compare two shifts')];
        case 'compare': return [4,'Which feels easier?',
          `Both make ${square(22)}. Pick the one you would do in your head.`, '',
          choices(['short', shiftCard(2, short())], ['long', shiftCard(8, long())])];
        case 'reason': return [4, `You chose a shift of ${picked}`,
          picked === 2 ? 'A quick route. Double 24, then multiply by 10. A tiny corner adds just 4.'
                       : 'Triple 14, then multiply by 10. The corner is bigger, but 8 × 8 may be a fact you already know.',
          draw(22,picked,'join'),
          line(`${picked === 2 ? short() : long()} = 484`) + action('near','Try a number near 100')];
        case 'near': return [5, `Square 97`,
          'Move one 97 up to 100. What should the other 97 become to keep the shifts equal?',
          draw(97,3,'square'), choices(['still','97'], ['balance','94'], ['stillUp','100'])];
        case 'hundred': return [5,'A shift of 3',
          '94 rows of 100 make 9,400. The little 3 × 3 corner restores the last 9.',
          draw(97,3,'join'), line(`${square(97)} = 100 × 94 + 9<br>9,400 + 9 = 9,409`) + action('five','Try a number ending in 5')];
        case 'five': return [6,'Two round numbers',
          'Start with 35 × 35. Which rectangle do you get by shifting both sides by 5 in opposite directions?',
          draw(35,5,'square'), choices(['tens','40 × 30'], ['uneven','40 × 35'])];
        case 'ending': return [6,'The last two digits are 25',
          'For numbers ending in 5, multiply the part before 5 by the next number. Here 3 × 4 gives 12 hundreds. Add 25.',
          draw(35,5,'join'), line(`${square(35)} = 40 × 30 + 25<br>1,200 + 25 = 1,225`) + action('transfer','Now try 37')];
        case 'transfer': return [7,'Choose a shift for 37',
          '37 has a different ending. Which rectangle keeps the two shifts equal? More than one choice works.',
          draw(37,3,'square'), choices(['round','40 × 34'], ['wrong','40 × 32'], ['down','44 × 30'])];
        case 'chosen': return [7,`A shift of ${route} works`,
          route === 3 ? 'Both factors moved 3 steps. Add the 3 × 3 corner to the new rectangle.'
                      : 'You rounded down to 30. Both factors moved 7 steps, so add the 7 × 7 corner.',
          draw(37,route,'join'),
          line(`${square(37)} = ${dims(37+route,37-route)} + ${square(route)}<br>${count(1369 - route*route)} + ${route*route} = 1,369`) + action('reverse','Reverse the trick')];
        case 'reverse': return [8,'Start with a rectangle',
          'Look at 48 × 52. Halfway between 48 and 52 is 50. Move the last 2 columns to the bottom to make a square.',
          draw(50,2,'product'), action('fold','Move 2 columns')];
        case 'fold': return [8,'A corner is missing',
          'You have a 50 × 50 outline with a 2 × 2 hole. Starting with the full square, how do you find 48 × 52?',
          draw(50,2,'fold',motion), choices(['plus','Add the corner'], ['subtract','Subtract it'])];
        case 'finish': return [8,'One picture, two directions',
          'Add the leftover corner to recover a square. Subtract the missing corner to recover a rectangle.',
          draw(50,2,'fold'),
          line(`48 × 52 = ${square(50)} − ${square(2)}<br>2,500 − 4 = 2,496`) +
          (options.algebra ? `<p>The two middle terms cancel when you multiply the brackets.</p>${line('n² = (n + a)(n − a) + a²')}` : '') +
          action('continue','Continue')];
      }
    }
    function shiftCard(a, math) {
      return '<svg aria-hidden="true" viewBox="0 0 32 24" width="74" height="56">' +
        rect(22,22-a,'fill="#769eb3"') +
        rect(a,22-a,'x="22" fill="#d9f594"') +
        rect(a,a,'x="'+(22-a)+'" y="'+(22-a)+'" fill="#8cddd4"') +
        '</svg><span><small>Shift '+a+'</small>'+math+'</span>';
    }
    function render(motion = false) {
      root.VGReading?.resetZoom?.();
      const [chapter, title, prompt, diagram, controls] = frame(motion);
      host.innerHTML = `<section class="rg-lab" data-step="${step}">
        <div class="rg-track"><span>Rivet lab</span><i aria-hidden="true" style="--done:${chapter / 8 * 100}%"></i>${chapter} / 8</div>
        <h3 tabindex="-1">${title}</h3><p>${prompt}</p>
        ${diagram ? `<div class="rg-board">${diagram}</div>` : ''}
        ${controls}<p class="rg-hint" role="status"></p>
      </section>`;
      host.querySelector('h3').focus({preventScroll:true});
      const dialog = host.closest('dialog');
      if (dialog) dialog.scrollTop = 0;
    }
    function back() {
      if (!active || !history.length) return false;
      step = history.pop();
      render();
      return true;
    }
    function input(e) {
      if (e.target.type === 'range') adjust(Number(e.target.value));
    }
    function click(e) {
      const target = e.target.closest('button[data-rg]');
      if (!active || !target || !host.contains(target)) return;
      const key = target.dataset.rg;
      if (key === 'undo') return back();
      if (key === 'continue') return options.next();
      if (key === 'less' || key === 'moreShift') return adjust(shift + (key === 'less' ? -1 : 1));
      if (key === 'set2' || key === 'set8') return adjust(Number(key.slice(3)));
      const hint = hints[key === 'stillUp' ? 'still' : key];
      if (hint) {
        const note = host.querySelector('.rg-hint');
        note.textContent = hint;
        note.scrollIntoView({block:'nearest',behavior:'instant'});
        return;
      }
      let next = nextSteps[key];
      if (step === 'predict') {
        guess = target.textContent;
        next = 'guide';
      } else if (key === 'short' || key === 'long') {
        picked = key === 'short' ? 2 : 8;
        next = 'reason';
      } else if (key === 'round' || key === 'down') {
        route = key === 'round' ? 3 : 7;
        next = 'chosen';
      }
      if (!next) return;
      history.push(step);
      step = next;
      render(['cut','turn','place','fold'].includes(key));
    }
    function destroy() {
      if (!active) return;
      active = false;
      host.removeEventListener('input',input);
      host.removeEventListener('click',click);
    }
    host.addEventListener('input',input);
    host.addEventListener('click',click);
    render();
    return { back, destroy };
  }
  const api = { mount };
  root.VGRivetGrid = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
