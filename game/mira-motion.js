/* Offline Mira portrait. Every pose is a complete filmed frame. The audio
   element is the sole playback clock, including after pauses and seeks.
   A failed or missing visual asset must never affect narration. */
(function(root) {
  'use strict';

  let loading;
  function timings(doc) {
    if (root.MCMiraFrames) return Promise.resolve(root.MCMiraFrames);
    if (!loading) loading = new Promise(resolve => {
      const file = doc.createElement('script');
      file.src = 'voice/mira-frames.js';
      file.onload = file.onerror = () => {
        file.onload = file.onerror = null;
        file.remove();
        loading = null;
        resolve(root.MCMiraFrames);
      };
      doc.head.appendChild(file);
    });
    return loading;
  }

  // A path starts with a two-digit base-32 frame number. Each remaining
  // character stores two steps in [-2,2], encoded as a pair of base-5 digits.
  function unpack(data, key) {
    const record = data?.tracks?.[key];
    if (!record || data.fps !== 24 || data.hz !== 24000 || data.count !== 193 ||
        data.tile !== 256 || data.side !== 5) return null;
    const [samples, code] = record;
    const n = Math.ceil(samples / (data.hz / data.fps));
    if (!Number.isInteger(samples) || n < 1 || typeof code !== 'string' ||
        code.length !== 2 + Math.ceil((n - 1) / 2)) return null;
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const a = alphabet.indexOf(code[0]), b = alphabet.indexOf(code[1]);
    const path = new Uint8Array(n);
    let frame = a * 32 + b;
    if (a < 0 || b < 0 || frame >= data.count) return null;
    path[0] = frame;
    for (let i = 1; i < n; i++) {
      const pair = code.charCodeAt(2 + ((i - 1) >> 1)) - 65;
      if (pair < 0 || pair >= 25) return null;
      frame += ((i & 1) ? Math.floor(pair / 5) : pair % 5) - 2;
      if (frame < 0 || frame >= data.count) return null;
      path[i] = frame;
    }
    return {path, duration:samples / data.hz};
  }

  // Ease cadence changes only between temporally adjacent frames. Preserve
  // the original shot when the performance is advancing at its filmed speed.
  function pose(path, i) {
    const at = path[i];
    return at + ((path[i - 1] ?? at) + (path[i + 1] ?? at) - 2 * at) * .2;
  }

  function mount(host, {realm, id, reducedMotion} = {}) {
    const doc = host.ownerDocument;
    if (reducedMotion ?? root.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return {ready:Promise.resolve(false), play(){}, stop(){}, destroy(){}};
    }
    const canvas = doc.createElement('canvas');
    canvas.className = 'mira-motion';
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none';
    canvas.hidden = true;
    const ctx = canvas.getContext('2d', {alpha:false});
    host.appendChild(canvas);

    let audio = null, track, data, perSheet, raf = null, last = -1;
    let alive = true, failed = false;
    const pages = new Map();

    function suspend() {
      if (raf !== null) root.cancelAnimationFrame(raf);
      raf = null;
    }
    function fallback() {
      failed = true;
      canvas.hidden = true;
      suspend();
      pages.clear();
    }
    function queue() {
      if (alive && !failed && track && audio && !doc.hidden && raf === null)
        raf = root.requestAnimationFrame(render);
    }
    function page(number) {
      if (pages.has(number)) return pages.get(number);
      const entry = {image:new root.Image(), loaded:false};
      pages.set(number, entry);
      const img = entry.image;
      img.decoding = 'async';
      entry.ready = new Promise(resolve => {
        function settle(ok) {
          img.onload = img.onerror = null;
          if (!alive || pages.get(number) !== entry) return resolve(false);
          const rows = Math.min(data.side, Math.ceil((data.count - number * perSheet) / data.side));
          entry.loaded = ok && img.naturalWidth === data.side * data.tile && img.naturalHeight === rows * data.tile;
          if (entry.loaded) queue();
          else fallback();
          resolve(entry.loaded);
        }
        img.onload = () => settle(true);
        img.onerror = () => settle(false);
        img.src = 'voice/mira-frames-' + number + '.webp';
      });
      return entry;
    }
    function draw(frame, alpha) {
      const sheet = Math.floor(frame / perSheet);
      const {tile,side} = data, cell = frame % perSheet;
      ctx.globalAlpha = alpha;
      ctx.drawImage(pages.get(sheet).image, (cell % side) * tile, Math.floor(cell / side) * tile,
        tile, tile, 0, 0, tile, tile);
    }
    function render() {
      raf = null;
      if (!alive || !track || !audio || failed || doc.hidden) return;
      // A newly replaced voice clip can precede its timing update. Leave the
      // still portrait visible in that case, including during an offline update.
      if (Number.isFinite(audio.duration) && audio.duration > 0 &&
          Math.abs(audio.duration - track.duration) > .45) return fallback();
      const path = track.path;
      const i = Math.max(0, Math.min(path.length - 1, Math.floor((audio.currentTime || 0) * data.fps)));
      if (last !== i) {
        const p = pose(path, i), lo = Math.floor(p), hi = Math.ceil(p);
        const first = Math.floor(lo / perSheet), second = Math.floor(hi / perSheet);
        // Retain only the visible pages plus a half-second lookahead. At the
        // usual cadence this needs one or two 1280px sheets instead of all eight.
        const next = Math.floor(path[Math.min(path.length - 1, i + 12)] / perSheet);
        for (const k of pages.keys()) {
          if (k !== first && k !== second && k !== next) pages.delete(k);
        }
        const left = page(first), right = page(second);
        page(next);
        if (left.loaded && right.loaded) {
          try {
            draw(lo, 1);
            if (hi !== lo) draw(hi, p - lo);
            canvas.hidden = false;
            last = i;
          } catch (_) { fallback(); }
        } else if (Math.abs(i - last) > 4) {
          canvas.hidden = true;
        }
      }
      if (!audio.paused && !audio.ended && !audio.seeking) queue();
    }
    const updates = ['play','playing','pause','seeked','timeupdate','loadedmetadata','ratechange'];
    function visibility() {
      if (doc.hidden) suspend();
      else queue();
    }
    function stop() {
      if (audio) {
        for (const ev of updates) audio.removeEventListener(ev, queue);
        audio.removeEventListener('ended',stop);
        audio.removeEventListener('error',stop);
        doc.removeEventListener('visibilitychange',visibility);
        audio = null;
      }
      suspend();
      canvas.hidden = true;
      last = -1;
    }
    function play(source) {
      if (!alive || failed || !source) return;
      stop();
      audio = source;
      for (const ev of updates) audio.addEventListener(ev, queue);
      audio.addEventListener('ended',stop);
      audio.addEventListener('error',stop);
      doc.addEventListener('visibilitychange',visibility);
      queue();
    }
    function destroy() {
      if (!alive) return;
      alive = false;
      stop();
      pages.clear();
      canvas.remove();
    }
    const ready = timings(doc).then(index => {
      if (!alive || !ctx) return false;
      track = unpack(index, realm + '/' + id);
      if (!track) return false;
      data = index;
      canvas.width = canvas.height = data.tile;
      perSheet = data.side * data.side;
      queue();
      return page(Math.floor(track.path[0] / perSheet)).ready;
    }).catch(() => { fallback(); return false; });
    return {play, stop, destroy, ready};
  }
  root.MCMiraMotion = {mount};
  if (typeof module !== 'undefined' && module.exports) module.exports = {mount, unpack, pose};
})(typeof window === 'undefined' ? globalThis : window);
