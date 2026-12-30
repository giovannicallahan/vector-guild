/* Two instruments in Sprig’s greenhouse. Only the host owns reports and grading.
   The clock samples a completed observation, including for a replay after reload. */
(function (w) {
  'use strict';
  const clamp = t => Math.max(0, Math.min(1, t));
  const ease = t => (1 - Math.cos(Math.PI * clamp(t))) / 2;
  const quantity = n => n + ' mL';
  function display(value) {
    if (value == null) return '—';
    if (typeof value !== 'string') return String(value);
    const letters = Array.from(value);
    return JSON.stringify(letters.slice(0, 8).join('') + (letters.length > 8 ? '…' : ''));
  }

  function observation({ kind, before, delta, expected, actual, saved, ok, raw = String(before) }, sequential = false) {
    const idle = actual == null && ok == null;
    if (kind === 'snapshot') {
      // The real tray grows even if the learner printed the wrong count.
      const total = before + delta;
      const summary = before + ' seedlings at the start. ' + (idle ?
        delta + ' more due. No report yet.' :
        delta + ' new, ' + total + ' in the tray. Saved count ' + (saved ?? 'missing') +
        '. Reported live count ' + (typeof actual === 'string' ? 'text ' + actual : actual ?? 'missing') + '.');
      return { kind, before, delta, idle, total, summary,
        labels: ['In tray', 'Saved', 'Live'], values: [String(idle ? before : total),
          display(idle ? null : saved), display(idle ? null : actual)],
        duration: idle ? 0 : 1100 + (delta - 1) * 145 };
    }
    // A digit string is still text. Never pass a command through Number().
    // The controller keeps the program's output even when the pump interlock
    // refuses a command larger than the combined dose for this run.
    const excess = Number.isSafeInteger(actual) && actual > before * delta;
    const rejected = !idle && (excess || !Number.isSafeInteger(actual) || actual < 0);
    const units = idle || rejected ? 0 : actual;
    const summary = delta + (delta === 1 ? ' bed. ' : ' beds. ') + 'Sensor text ' + display(raw) +
      ', ' + quantity(before) + ' per bed. ' +
      (idle ? 'Waiting for a command.' : (excess ?
        'Command ' + actual + ' exceeds the ' + quantity(before * delta) + ' limit. Pump stopped.' : rejected ?
        (typeof actual === 'string' ? 'Text command ' + JSON.stringify(actual) : 'Invalid command ' + actual) +
        ' rejected. Pump stopped.' : 'Numeric command ' + actual + '.') + ' Pumped ' + quantity(units) + '.');
    const pour = 520 + 185 * delta;
    // A complete measured delivery has the same physical effect even
    // when a separate answer in the report is incorrect.
    const watered = units === before * delta && units > 0;
    const delivery = sequential && watered;
    const reaction = idle ? '' : rejected ? 'stopped' : watered ? 'watered' :
      units <= before * (delta - 1) ? 'dry' : '';
    return { kind, before, delta, idle, rejected, units, expected, summary, pour, delivery, reaction,
      labels: ['Per bed', 'Command', rejected ? 'Stopped' : 'Pumped'],
      values: [display(raw), display(actual), idle ? '—' : quantity(units)],
      duration: idle ? 0 : delivery ? delta * 980 : units ? pour + 820 : 840 };
  }

  // All coordinates are in CSS pixels. The lower row sits closer to the camera.
  function geometry(m, width, h) {
    const w = Math.min(width, h * 3);
    const row = (n, x, y, span, limit) => {
      const size = Math.min(limit * h, span * w * .91 / n);
      const step = Math.min(span * w / n, size * 1.65);
      return Array.from({ length: n }, (_, i) => ({
        x: x * w + (i - (n - 1) / 2) * step, y: y * h, size
      }));
    };
    const rack = { w, h, left: (width - w) / 2 };
    if (m.kind === 'sensor') {
      return { ...rack, back: .7 * h, pump: { x: .285 * w, y: .61 * h, r: Math.min(.074 * w, .14 * h) },
        beds: row(m.delta, .64, .842, .56, .36), size: Math.min(.32 * w, .54 * h) };
    }
    return { ...rack, back: .53 * h, size: Math.min(.31 * w, .425 * h),
      beds: row(m.before, .5, .632, .78, .204).concat(row(m.delta, .5, .863, .88, .22)) };
  }

  // One 980 ms pass per bed. The visible stream starts only at full tilt,
  // and the gauge advances when the water reaches the current plant.
  function delivery(m, g, t) {
    const i = Math.min(m.delta - 1, Math.floor(t / 980)), local = t - 980 * i;
    const travel = ease(local / 240), release = local - 368;
    const first = clamp((release - 330) / 130), last = clamp(release / 130);
    const tip = ease((local - 240) / 128) - ease((local - 828) / 128);
    const wet = clamp((release - 130) / 330), units = m.before * (i + wet);
    const bed = g.beds[i];
    const target = {x:bed.x - .23 * bed.size,y:bed.y - bed.size * .38,r:bed.size * .115};
    const from = i ? g.beds[i - 1] : g.pump;
    const start = i ? from.x - .23 * from.size : from.x;
    const x = start + (target.x - start) * travel - .533 * g.size;
    const dip = Math.sin(Math.PI * clamp((local - 192) / 176)) + .48 * Math.sin(Math.PI * clamp((local - 828) / 152));
    const y = g.h * (.053 - .036 * Math.sin(Math.PI * travel) + .012 * dip);
    return {x,y,tip,first,last,target,index:i,units,level:units / m.expected,blocked:false,
      reaction:m.reaction, strength:ease((t - m.duration + 152) / 152),
      clock:release / 130, brake:Math.sin(2 * Math.PI * travel), dip,
      blink:i % 2 ? Math.sin(Math.PI * clamp((local - 86) / 108)) : 0,
      look: .16 + .78 * ease(local / 120) - .78 * ease((local - 816) / 164),
      wet:g.beds.map((_,j)=>j < i ? 1 : j === i ? wet : 0)};
  }

  // Water takes 170 ms to reach the intake. The level changes on arrival.
  function sample(m, g, ms) {
    const t = Math.min(ms, m.duration);
    if (m.kind === 'snapshot') {
      const travel = m.duration ? ease(t / m.duration) : 0;
      const pulse = travel === 1 ? 0 : Math.sin(travel * Math.PI);
      const growth = g.beds.map((_, i) => i < m.before ? 1 : ease((t - 400 - (i - m.before) * 145) / 410));
      return { growth, count: growth.filter(v => v >= .5).length,
        x: g.w * (.23 + travel * .50), y: (.038 - .033 * pulse) * g.h,
        pulse, tip: .48 * pulse, dip: .45 * pulse, look: .87 * pulse,
        blink: Math.sin(Math.PI * clamp((t - 215) / 118)), brake: Math.sin(2 * Math.PI * travel) };
    }
    if (m.delivery) return delivery(m,g,t);
    const release = t - 330;
    const first = clamp((release - m.pour) / 170), last = clamp(release / 170);
    const units = m.units * clamp((release - 170) / m.pour);
    const tip = m.units ? ease((t - 60) / 270) - ease((release - m.pour - 170) / 270) :
      t === m.duration ? 0 : .55 * Math.sin(Math.PI * t / m.duration);
    return { x: g.pump.x - .533 * g.size, y: (.012 + .038 * (1 - tip)) * g.h, tip, first, last,
      reaction:m.reaction, strength:m.rejected ? ease((t - 225) / (m.duration - 225)) : ease((t - m.duration + 270) / 270),
      clock:release / 170, dip:Math.sin(Math.PI * clamp(t / 320)),
      blink:m.rejected ? Math.sin(Math.PI * clamp((t - 175) / 145)) : 0,
      look:m.rejected ? .82 * Math.sin(2 * Math.PI * clamp(t / 840)) : tip,
      level: units / m.expected, units, blocked: m.rejected && t > 225,
      wet: g.beds.map((_, i) => clamp(units / m.before - i)) };
  }

  // Orthographic projection of Head and Shower from the supplied 288 px poses.
  function nozzle(g, p, u) {
    const x = p.x + g.size * (228.914 - 97.257) / 288;
    const y = p.y + g.size * 263.717 / 288;
    const dest = p.target || g.pump;
    return [x + (dest.x - x) * u, y + (dest.y - y) * (.12 * u + .88 * u * u)];
  }

  function ramp(ctx, x, y, dx, dy, ...colors) {
    const gradient = ctx.createLinearGradient(x, y, x + dx, y + dy);
    colors.forEach((c, i) => gradient.addColorStop(i / (colors.length - 1), c));
    return gradient;
  }
  function oval(ctx, x, y, rx, ry, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    ctx.fill();
  }
  function glow(ctx, x, y, rx, ry, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    halo.addColorStop(0, color);
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function deck(ctx, { w, h, back }) {
    const front = h * .9;
    const edge = ramp(ctx, 0, 0, w, 0, '#28354d', '#748199', '#fff1db', '#889db6', '#35455d');
    const panel = ramp(ctx, 0, back, 0, front - back, '#354363', '#674f62', '#203552', '#121e36');
    ctx.beginPath();
    ctx.moveTo(w * .10, back);
    ctx.lineTo(w * .90, back);
    ctx.lineTo(w * .978, front);
    ctx.lineTo(w * .022, front);
    ctx.closePath();
    ctx.fillStyle = panel;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = edge;
    ctx.stroke();
    // Low, grazing light from the sunset catches the brushed metal and seams.
    ctx.save();
    ctx.clip();
    glow(ctx, w * .48, back, w * .45, h * .32, '#f2ae928a');
    for (let i = 1; i < 10; i++) {
      ctx.beginPath();
      ctx.moveTo(w * (.10 + i * .08), back);
      ctx.lineTo(w * (.022 + i * .0956), front);
      ctx.strokeStyle = '#b9e8ff36';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = '#030918c4';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = ramp(ctx, 0, front, 0, h * .10, '#748aa4', '#1f3048', '#0d172c', '#09152a');
    ctx.fillRect(.02 * w, front, w * .96, h * .10);
    ctx.fillStyle = edge;
    ctx.fillRect(.02 * w, front, w * .96, 1.6);
  }

  function plant(ctx, image, bed, index, scale, color, wet) {
    if (!scale) return;
    const { x, y } = bed, s = bed.size * scale;
    glow(ctx, x - s * .04, y, s * .76, s * .18, '#000516fc');
    if (color) {
      glow(ctx, x, y, s * .69, s * .17, color + 'a8');
      oval(ctx, x, y - s * .045, s * .412, s * .064, color);
    }
    if (image.naturalWidth) {
      ctx.save();
      ctx.translate(x, y);
      if (index % 2) ctx.scale(-1, 1);
      const height = s * 416 / 420;
      if (wet == null) ctx.drawImage(image, -s / 2, -height, s, height);
      else {
        // Draw the same hinge as the controller lesson. Keep the base and
        // front leaf fixed while the upper shoot lifts with the dose.
        const pivot = -height * .665;
        ctx.drawImage(image, 0, 139, 420, 277, -s / 2, pivot, s, -pivot);
        ctx.save();
        ctx.translate(0, pivot);
        ctx.rotate((1 - wet) * .21);
        ctx.scale(.94 + .06 * wet, .49 + .51 * wet);
        ctx.drawImage(image, 0, 0, 420, 140, -s / 2, -height * .335, s, .338 * height);
        ctx.restore();
        // Both sides of the central leaf show exposed grains.
        for (const side of [-1, 1]) {
          glow(ctx, side * s * .228, -height * .38, s * .164, s * .082,
            wet ? 'rgba(1,27,32,' + wet * .93 + ')' : '#fbd792a6');
        }
      }
      ctx.restore();
    }
  }

  function meter(ctx, g, m, p) {
    const { x, y, r } = g.pump, base = .84 * g.h, height = base - y;
    const warning = p.blocked || p.level > 1;
    const color = warning ? '#ffb654' : '#74faff';
    const metal = ramp(ctx, x - r, y, 2 * r, 0, '#46526b', '#fff3dd', '#a79d9e',
      '#718396', '#293e5d', '#253148', '#97cbe7', '#466e8e');
    glow(ctx, x - .16 * r, base, 1.7 * r, .64 * r, '#000615');
    oval(ctx, x, base + .12 * r, 1.08 * r, r * .37, '#081326');
    oval(ctx, x, base + .075 * r, 1.06 * r, r * .36, metal);
    oval(ctx, x, base, .98 * r, .296 * r, '#101e34');

    // Clip liquid, bubbles and window reflections to the inside of the glass.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - .91 * r, y);
    ctx.lineTo(x - .91 * r, base);
    ctx.ellipse(x, base, .91 * r, .246 * r, 0, Math.PI, 0, true);
    ctx.lineTo(x + .91 * r, y);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = ramp(ctx, x, y, 0, height, '#08162af5', '#123559b3', '#193244d9');
    ctx.fillRect(x - r, y, 2 * r, height + r);
    oval(ctx, x, base, .91 * r, .24 * r, '#16314b');
    if (p.level > 0) {
      const top = base - height * clamp(p.level);
      ctx.fillStyle = ramp(ctx, x, top, 0, base - top, '#49ddf6', '#078ac6', '#0c5698', '#163574');
      ctx.fillRect(x - r, top, 2 * r, base - top + .25 * r);
      oval(ctx, x, base, .91 * r, .23 * r, '#164983');
      oval(ctx, x, top, .91 * r, .23 * r, '#91f7ff');
      oval(ctx, x, top - .02 * r, .85 * r, .19 * r,
        ramp(ctx, x, top - .2 * r, 0, .4 * r, '#0191c7', '#32ccee', '#8ef9ff'));
      for (let i = 0; i < 7; i++) {
        const u = (i * .37 + .17 * p.units) % 1, cy = base - (base - top) * u;
        if (cy - top < r * .25) continue;
        const a = r * (.012 + .015 * (i % 3));
        oval(ctx, x + Math.sin(i * 3.51) * r * .58, cy, a, a, '#bcffffab');
      }
    }
    ctx.fillStyle = ramp(ctx, x - r, y, 2 * r, 0, '#63ccffa1', '#dcffff15', '#b3daff2f',
      '#d6ffff0a', '#14284d32', '#091f4b8c', '#92cbff9c');
    ctx.fillRect(x - r, y, 2 * r, height + r);
    for (const [dx, width, alpha] of [[-.82, .021, .6], [-.69, .07, .7], [-.58, .022, .5], [.8, .03, .32]]) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ramp(ctx, x, y, 0, height, '#d2f4ff', '#ffffffd9', '#cef5ff3b');
      ctx.fillRect(x + dx * r, y, width * r, height + r * .1);
    }
    ctx.restore();
    for (let i = 1; i < m.delta * 2; i++) {
      const big = i % 2 === 0, cy = y + height * i / (2 * m.delta);
      const left = x + (big ? .20 : .46) * r, length = (big ? .5 : .24) * r;
      ctx.fillStyle = '#0b1748bd';
      ctx.fillRect(left, cy + .65, length, big ? 1.2 : .7);
      ctx.fillStyle = big ? '#e5f9ff' : '#d1e8ff96';
      ctx.fillRect(left, cy, length, big ? 1.2 : .7);
    }
    oval(ctx, x, y + .07 * r, r, .285 * r, '#132942');
    oval(ctx, x, y, r, .29 * r, metal);
    oval(ctx, x, y - .038 * r, .98 * r, .276 * r,
      ramp(ctx, x - r, y, 2 * r, 0, '#aacfe6', '#fbf3dc', '#b7b9ca', '#d5ecf6'));
    const full = p.level >= 1;
    oval(ctx, x, y - .028 * r, r * .82, .214 * r, '#152339');
    oval(ctx, x, y, r * .78, .175 * r, full ? color : '#06162c');
    if (full) oval(ctx, x, y, r * .72, .133 * r, warning ? '#ae6227' : '#27bdde');
    oval(ctx, x, base + .34 * r, r * .38, .036 * r, p.level || p.blocked ? color : '#a4b7c2');
    if (p.blocked) {
      const cy = (y + base) * .5;
      glow(ctx, x, cy, r, r, '#fd853caa');
      oval(ctx, x, cy, r * .53, r * .53, color);
      oval(ctx, x, cy, r * .43, r * .43, '#421f19');
      ctx.fillStyle = color;
      ctx.fillRect(x - r * .28, cy - r * .07, r * .56, r * .14);
    }
  }

  function rail(ctx, g, m, p) {
    const y = g.h * .948, thick = g.h * .031;
    function line(x, width, amount, ink) {
      ctx.fillStyle = ramp(ctx, x, y - thick, 0, 2 * thick, '#01081a', '#050f23', '#0a1528', '#4f6174');
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - 2, y - thick, width + 4, thick * 2, thick * .64);
      else ctx.rect(x - 2, y - thick, width + 4, thick * 2);
      ctx.fill();
      ctx.fillStyle = '#2d425d';
      ctx.fillRect(x, y - thick / 2, width, thick);
      if (amount > 0) {
        ctx.fillStyle = ramp(ctx, x, y - thick / 2, 0, thick, '#ecfcff', ink, ink, '#2e99bb');
        ctx.fillRect(x, y - thick / 2, width * amount, thick);
        ctx.fillStyle = '#ffffffb0';
        ctx.fillRect(x, y - thick / 2, width * amount, 1);
      }
    }
    if (g.pump) {
      line(g.w * .06, g.w * .257, clamp(p.level), '#6aebff');
      const step = g.w * .56 / m.delta;
      g.beds.forEach(({ x }, i) => {
        const size = Math.min(step * .85, g.h * .32);
        line(x - size / 2, size, p.wet[i], '#8affdd');
      });
    } else {
      const step = Math.min(g.w * .86 / m.total, g.h * .12);
      for (let i = 0; i < p.count; i++) {
        line(g.w / 2 + (i - (p.count - 1) / 2 - .35) * step,
          step * .7, 1, i < m.before ? '#90dcff' : '#ffe390');
      }
    }
  }

  function stream(ctx, g, p) {
    ctx.beginPath();
    for (let i = 0; i <= 15; i++) {
      const point = nozzle(g, p, p.first + (p.last - p.first) * i / 15);
      if (i) ctx.lineTo(...point);
      else ctx.moveTo(...point);
    }
    ctx.lineCap = 'round';
    for (const [scale, ink] of [[.071, '#005e9e9e'], [.048, '#49ceff'], [.019, '#edffff']]) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = scale * g.size;
      ctx.stroke();
    }
    if (p.last === 1) {
      const { x, y, r } = p.target || g.pump;
      for (let i = 0; i < 10; i++) {
        const u = (p.level * 5 + i * .23) % 1;
        oval(ctx, x + Math.sin(i * 5) * r * u, y - 2 * r * u * (1 - u), 1.3, 1.55, '#bcfaff');
      }
    }
  }

  function paint(ctx, g, m, p, atlas, basil, actor) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.save();
    ctx.translate(g.left, 0);
    deck(ctx, g);
    if (actor) w.SprigScene.shadow(ctx, p.x, p.y, g.size, g.h * (g.pump ? .77 : .59));
    if (g.pump) meter(ctx, g, m, p);
    g.beds.forEach((bed, i) => {
      if (g.pump) {
        plant(ctx, basil, bed, i, 1, p.wet[i] > 0 ? '#5afce6' : null, p.wet[i]);
      } else {
        const v = p.growth[i];
        if (v > 0 && v < 1) glow(ctx, bed.x, bed.y - v * bed.size * .63, bed.size, bed.size, '#fff1adbd');
        plant(ctx, basil, bed, i, v, i < m.before ? '#72d7ff' : '#ffdb6e');
      }
    });
    rail(ctx, g, m, p);
    if (atlas.naturalWidth || actor) {
      const s = g.size, tile = Math.round(12 * p.tip);
      const hover = p.y + s * .89;
      if (p.pulse > 0) {
        ctx.save();
        ctx.globalAlpha = p.pulse;
        ctx.fillStyle = ramp(ctx, p.x, hover, 0, g.h * .50, '#94fffdcd', '#6eceff16');
        ctx.beginPath();
        ctx.moveTo(p.x - .1 * s, hover);
        ctx.lineTo(p.x + .1 * s, hover);
        ctx.lineTo(p.x + .65 * s, .88 * g.h);
        ctx.lineTo(p.x - .65 * s, .88 * g.h);
        ctx.fill();
        ctx.restore();
      }
      if (actor) {
        glow(ctx, p.x, hover, s * .29, s * .105, '#79f8ff');
        const shower = actor.draw(ctx, atlas, { x:p.x, y:p.y, size:s, tip:p.tip, reach:1,
          look:p.look, blink:p.blink, brake:p.brake || 0, dip:p.dip, reaction:p.reaction, strength:p.strength });
        if (shower && g.pump && p.last > p.first && m.units)
          w.SprigScene.stream(ctx, shower, p.target || g.pump, s, p.first, p.last, p.clock);
      } else {
        glow(ctx, p.x, hover, s * .32, s * .12, '#87f8ff');
        ctx.drawImage(atlas, tile % 5 * 288, Math.floor(tile / 5) * 288, 288, 288,
          p.x - s * 97.257 / 288, p.y, s, s);
        if (g.pump && p.last > p.first && m.units) stream(ctx, g, p);
      }
    }
    ctx.restore();
  }

  function mount(host) {
    const doc = host.ownerDocument;
    const scene = doc.createElement('div');
    scene.className = 'gh-habitat';
    scene.setAttribute('role', 'img');
    scene.innerHTML = '<canvas aria-hidden="true"></canvas><div class="gh-readings" aria-hidden="true">' +
      '<div><span></span><b></b></div>'.repeat(3) + '</div>';
    host.replaceChildren(scene);
    const canvas = scene.querySelector('canvas'), ctx = canvas.getContext('2d');
    const cells = scene.querySelectorAll('.gh-readings > div');
    const atlas = new w.Image(), basil = new w.Image();
    const motion = w.matchMedia('(prefers-reduced-motion: reduce)');
    let m, g, raf, previous, elapsed, closed = false;
    const actor = w.SprigScene?.player?.(scene, render);

    function render() {
      if (closed || !m || !g) return;
      const p = sample(m, g, elapsed);
      const meterIndex = g.pump ? 2 : 0;
      const text = elapsed === m.duration ? m.values[meterIndex] :
        g.pump ? quantity(Math.floor(p.units)) : String(p.count);
      const output = cells[meterIndex].lastElementChild;
      if (output.textContent !== text) output.textContent = text;
      if (ctx) paint(ctx, g, m, p, atlas, basil, actor);
    }
    function layout() {
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (closed || !m || !width || !height) return;
      const k = Math.min(2, w.devicePixelRatio || 1, Math.sqrt(1200000 / (width * height)));
      canvas.width = Math.round(width * k);
      canvas.height = Math.round(height * k);
      if (ctx) ctx.setTransform(k, 0, 0, k, 0, 0);
      g = geometry(m, width, height);
      render();
    }
    function tick(now) {
      if (closed || doc.hidden) return;
      elapsed = motion.matches ? m.duration : Math.min(m.duration, elapsed + Math.min(70, now - (previous ?? now)));
      previous = now;
      render();
      if (elapsed < m.duration) raf = w.requestAnimationFrame(tick);
    }
    function resume() {
      w.cancelAnimationFrame(raf);
      previous = null;
      if (!closed && m && !doc.hidden && elapsed < m.duration) raf = w.requestAnimationFrame(tick);
    }
    function show(frame, animate = false) {
      if (closed) return;
      m = observation(frame, !!w.MiraViews?.draft);
      elapsed = animate && !motion.matches && ctx ? 0 : m.duration;
      scene.setAttribute('aria-label', 'Sprig’s greenhouse. ' + m.summary);
      scene.dataset.kind = m.kind;
      scene.dataset.blocked = String(!!m.rejected);
      scene.dataset.long = String(m.values.some(value => value.length > 8));
      cells.forEach((cell, i) => {
        cell.firstElementChild.textContent = m.labels[i];
        cell.lastElementChild.textContent = m.values[i];
      });
      layout();
      resume();
    }
    function destroy() {
      if (closed) return;
      closed = true;
      w.cancelAnimationFrame(raf);
      actor?.destroy();
      observer.disconnect();
      doc.removeEventListener('visibilitychange', resume);
      atlas.onload = basil.onload = null;
      scene.remove();
    }
    const observer = new w.ResizeObserver(layout);
    observer.observe(canvas);
    doc.addEventListener('visibilitychange', resume);
    atlas.onload = basil.onload = render;
    atlas.src = 'stem/genesis/sprig.webp';
    basil.src = 'stem/genesis/basil.webp';
    return { show, destroy };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { observation, geometry, sample, nozzle, paint };
  else w.GenesisHabitat = Object.freeze({ mount });
})(typeof window !== 'undefined' ? window : null);
