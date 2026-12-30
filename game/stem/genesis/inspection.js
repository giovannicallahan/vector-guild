/* Sprig's ungraded motion test. No storage, journal, physics engine or code execution. */
(function (w) {
  'use strict';
  const base = document.currentScript?.src || new URL('stem/genesis/', document.baseURI);
  const url = file => new URL(file, base).href;
  const deck = -.05, end = 12;
  // Shower center above the deck at each exported key, in meters. Also used
  // by the offline atlas when 3D or the GLB is unavailable.
  const heights = [1.514801, 1.402978, 1.289869, 1.176028, 1.062012, .948377, .835680,
    .724473, .615301, .508700, .405195, .305296, .209499];
  const meters = value => value.toFixed(2) + ' m';

  // Pin the entire, self-contained asset before reading its known accessor
  // layout. Never resolve external resources or accept arbitrary scene graphs.
  async function load(signal) {
    if (!w.THREE || !w.crypto?.subtle) throw Error('3D unavailable');
    const response = await fetch(url('sprig-lab.glb'), { signal, mode: 'same-origin' });
    if (!response.ok) throw Error('Missing model');
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength !== 85776) throw Error('Incomplete model');
    const hash = await w.crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
    if (hex !== '341ca7e98a6352a23523e95e23a3ffc5ffcde4d707acaed3268bbbd4ae6998b0') {
      throw Error('Model revision mismatch');
    }
    const length = new DataView(bytes).getUint32(12, true);
    const glb = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, length)));
    const views = glb.accessors.map(a => {
      const v = glb.bufferViews[a.bufferView];
      const Type = a.componentType === 5123 ? Uint16Array : Float32Array;
      return new Type(bytes, 28 + length + v.byteOffset, v.byteLength / Type.BYTES_PER_ELEMENT);
    });
    return { glb, views };
  }

  function rig(T, { glb, views }) {
    const materials = glb.materials.map(m => {
      const p = m.pbrMetallicRoughness;
      return new T.MeshStandardMaterial({
        color: new T.Color().fromArray(p.baseColorFactor), metalness: p.metallicFactor,
        roughness: p.roughnessFactor, emissive: new T.Color().fromArray(m.emissiveFactor || [0, 0, 0]),
        emissiveIntensity: m.extensions?.KHR_materials_emissive_strength?.emissiveStrength || 1
      });
    });
    const geometry = new Map();
    const nodes = glb.nodes.map(n => {
      let obj;
      if (n.mesh == null) obj = new T.Group();
      else {
        const p = glb.meshes[n.mesh].primitives[0], key = p.attributes.POSITION;
        if (!geometry.has(key)) {
          const g = new T.BufferGeometry();
          g.setAttribute('position', new T.BufferAttribute(views[key], 3));
          g.setAttribute('normal', new T.BufferAttribute(views[p.attributes.NORMAL], 3));
          g.setIndex(new T.BufferAttribute(views[p.indices], 1));
          geometry.set(key, g);
        }
        obj = new T.Mesh(geometry.get(key), materials[p.material]);
      }
      obj.name = n.name;
      if (n.translation) obj.position.fromArray(n.translation);
      if (n.rotation) obj.quaternion.fromArray(n.rotation);
      if (n.scale) obj.scale.fromArray(n.scale);
      return obj;
    });
    glb.nodes.forEach((n, i) => n.children?.forEach(j => nodes[i].add(nodes[j])));
    const root = nodes[glb.scenes[0].nodes[0]], nozzle = root.getObjectByName('Shower');
    const clip = glb.animations[0], tracks = clip.channels.map(c => ({
      node: nodes[c.target.node], rotate: c.target.path === 'rotation',
      data: views[clip.samplers[c.sampler].output]
    }));
    const q = new T.Quaternion(), v = new T.Vector3(), tip = new T.Vector3();
    function sample(frame) {
      const i = Math.floor(frame), j = Math.min(end, i + 1), t = frame - i;
      for (const { node, rotate, data } of tracks) {
        if (rotate) node.quaternion.fromArray(data, 4 * i).slerp(q.fromArray(data, 4 * j), t);
        else node.position.fromArray(data, 3 * i).lerp(v.fromArray(data, 3 * j), t);
      }
      return nozzle.getWorldPosition(tip);
    }
    if (heights.some((h, i) => Math.abs(sample(i).y - deck - h) > .00001)) {
      throw Error('Nozzle calibration mismatch');
    }
    return { root, sample };
  }

  function studio(canvas, model) {
    const T = w.THREE, { root, sample } = rig(T, model);
    const scene = new T.Scene(), camera = new T.OrthographicCamera(-2, 2, 2, -2, .1, 30);
    camera.position.set(0, 3.38, 10);
    camera.lookAt(0, 1.5, 0);
    const pivot = new T.Group();
    pivot.add(root);
    root.position.set(-.46, 0, -.10);
    scene.add(pivot, new T.HemisphereLight(0xe8f6ff, 0x91a8db, 1.6));
    function light(color, power, x, y, z) {
      const lamp = new T.DirectionalLight(color, power);
      lamp.position.set(x, y, z);
      scene.add(lamp);
    }
    light(0xffecd2, 2.85, 3.7, 5.8, 4);
    light(0x9dcaff, 1.22, -4, 2, 2);
    light(0x90ffec, 3.7, -1, 4, -3);
    const basic = color => new T.MeshBasicMaterial({ color });
    function mesh(shape, material, y) {
      const obj = new T.Mesh(shape, material);
      obj.position.y = y;
      scene.add(obj);
      return obj;
    }
    function ring(radius, width, color, y) {
      const obj = mesh(new T.RingGeometry(radius - width, radius, 96), basic(color), y);
      obj.rotation.x = -Math.PI / 2;
      return obj;
    }
    mesh(new T.CylinderGeometry(2.04, 1.99, .13, 96),
      new T.MeshStandardMaterial({ color: 0x183350, roughness: .51, metalness: .45 }), deck - .065);
    ring(2.04, .035, 0x8cefe5, deck + .004);
    ring(1.93, .019, 0x6186a4, deck + .004);
    ring(1.27, .018, 0x56718a, deck + .004);
    const pad = ring(.65, .04, 0x71dcee, deck + .005);
    const beam = mesh(new T.CylinderGeometry(.012, .012, 1, 8), basic(0xffd98c), 0);
    const target = ring(.135, .033, 0xffd98c, deck + .006);
    const under = new T.Vector3();
    const options = { antialias: true, alpha: true, powerPreference: 'low-power' };
    const context = canvas.getContext('webgl2', options) || canvas.getContext('webgl', options);
    if (!context) throw Error('No WebGL');
    const renderer = new T.WebGLRenderer({ canvas, context, ...options });
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    let width = 0, height = 0;
    return {
      draw(frame, angle, limit) {
        const a = canvas.clientWidth, b = canvas.clientHeight;
        if (!a || !b) return;
        if (width !== a || height !== b) {
          width = a;
          height = b;
          const scale = Math.min(w.devicePixelRatio || 1, 2, Math.sqrt(720000 / (a * b)));
          renderer.setSize(Math.floor(a * scale), Math.floor(b * scale), false);
          const span = 2.16 * Math.max(1, b / a);
          Object.assign(camera, { left: -span * a / b, right: span * a / b, top: span, bottom: -span });
          camera.updateProjectionMatrix();
        }
        pivot.rotation.y = angle * Math.PI / 180;
        const p = sample(frame), h = p.y - deck;
        root.getWorldPosition(under);
        pad.position.set(under.x, deck + .005, under.z);
        beam.position.set(p.x, deck + h / 2, p.z);
        beam.scale.y = h;
        target.position.set(p.x, deck + .006, p.z);
        beam.material.color.set(h < limit ? 0xff926c : 0xffd98c);
        target.material.color.copy(beam.material.color);
        renderer.render(scene, camera);
        return h;
      },
      dispose() {
        const resources = new Set();
        scene.traverse(obj => {
          if (obj.isMesh) { resources.add(obj.geometry); resources.add(obj.material); }
        });
        resources.forEach(r => r.dispose());
        renderer.dispose();
        if (!context.isContextLost()) renderer.forceContextLoss();
      }
    };
  }

  const button = (key, text, label = '') => '<button type="button" data-inspect="' + key + '"' +
    (label ? ' aria-label="' + label + '"' : '') + '>' + text + '</button>';
  const turn = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 10a9 9 0 1 1 3 9M3 4v6h6"/></svg>';
  const panel = `
    <div class="si-title"><strong>Test the pour</strong>${button('close', 'Close', 'Close Sprig inspection')}</div>
    <div class="si-stage" role="img" aria-label="Sprig holds a watering can over a test platform"></div>
    <div class="si-readings">
      <div>Nozzle height<b data-si-height></b></div><div>Pose<b data-si-index></b></div>
      <div>Clip time<b data-si-time></b></div>
    </div>
    <div class="si-controls">
      <div class="si-mode" role="status"></div>
      <div class="si-row si-orbit" role="group" aria-label="Rotate the model" hidden>
        ${button('left', turn, 'Rotate left 30 degrees')}${button('front', 'Front', 'Return to front view')}
        ${button('right', turn, 'Rotate right 30 degrees')}
      </div>
      <div class="si-row">
        ${button('prev', '−', 'Previous pose')}
        <input type="range" min="1" max="13" value="1" step="1" data-inspect="pose" aria-label="Pour pose">
        ${button('next', '+', 'Next pose')}
      </div>
      <label class="si-rule">Minimum height
        <select data-inspect="limit">
          <option value="0">Off</option><option value=".25">0.25 m</option>
          <option value=".5" selected>0.50 m</option><option value=".75">0.75 m</option>
          <option value="1">1.00 m</option>
        </select>
      </label>
      <div class="si-actions">${button('reset', 'Upright')}${button('run', 'Run preview')}</div>
      <div class="si-status" role="status" aria-atomic="true"></div>
      <details><summary>See the stop rule</summary>
        <pre></pre>
        <p>Each pose gives the height of the nozzle center above the deck. The slider can inspect any pose, even below the limit.</p>
      </details>
    </div>`;

  function open(host, close) {
    const life = new AbortController(), { signal } = life;
    const on = (el, type, fn) => el.addEventListener(type, fn, { signal });
    const $ = selector => host.querySelector(selector);
    const key = k => $('[data-inspect="' + k + '"]');
    host.innerHTML = panel;
    host.dataset.mode = 'loading';
    const stage = $('.si-stage'), slider = key('pose'), run = key('run'), status = $('.si-status');
    const motion = w.matchMedia('(prefers-reduced-motion: reduce)');
    const limit = () => Number(key('limit').value);
    let view, tile, angle = 0, frame = 0, raf = 0, playing = false, paused = false, drag;
    let start = 0, last = 0, stop = end;
    const setStatus = text => { status.textContent = text; };
    const index = () => Math.round(frame);
    const clock = () => Math.round(frame * 1000 / 24) + ' ms';
    const schedule = () => { if (!raf && !signal.aborted) raf = w.requestAnimationFrame(tick); };
    function draw() {
      const i = index(), low = limit();
      let h = heights[i];
      if (view) {
        try { h = view.draw(frame, angle, low) ?? h; }
        catch { fallback(); return; }
      } else if (tile) {
        tile.style.transform = 'translate(' + -(i % 5) * 20 + '%, ' + -Math.floor(i / 5) * 100 / 3 + '%)';
      }
      host.dataset.low = String(h < low);
      $('[data-si-height]').textContent = meters(h);
      $('[data-si-index]').textContent = i + 1 + ' / 13';
      $('[data-si-time]').textContent = clock();
      key('front').textContent = angle ? 'Reset view · ' + angle + '°' : 'Front · 0°';
      slider.value = i + 1;
      slider.setAttribute('aria-valuetext', 'Pose ' + (i + 1) + ' of 13, nozzle height ' + meters(h) + ', ' + clock());
      key('prev').disabled = i === 0;
      key('next').disabled = i === end;
    }
    function pause() {
      if (!playing) return;
      playing = false;
      paused = true;
      run.textContent = 'Resume';
      setStatus('Paused at pose ' + (index() + 1) + '.');
    }
    function tick(now) {
      raf = 0;
      if (signal.aborted) return;
      if (now - last < 1000 / 30) return schedule();
      last = now;
      if (playing) {
        // Source playback at quarter speed. Never enter the rejected pose.
        frame = motion.matches ? stop : Math.min(stop, Math.max(0, (now - start) * .006));
        if (frame === stop) {
          playing = false;
          run.textContent = 'Replay';
          setStatus(stop < end ? 'Held pose ' + (stop + 1) + ' at ' + meters(heights[stop]) + '. Pose ' + (stop + 2) +
            ' would drop to ' + meters(heights[stop + 1]) + ', below ' + meters(limit()) + '.' :
            'All 13 poses passed. Final height ' + meters(heights[end]) + '.');
        }
      }
      draw();
      if (playing) schedule();
    }
    function play() {
      if (playing) return pause();
      const rejected = heights.findIndex(h => h < limit());
      stop = rejected < 0 ? end : rejected - 1;
      if (!paused) frame = 0;
      start = performance.now() - frame / .006;
      last = -Infinity;
      paused = false;
      playing = true;
      run.textContent = 'Pause';
      setStatus('Testing the poses at quarter speed.');
      schedule();
    }
    function seek(i, announce = false) {
      paused = playing = false;
      frame = Math.max(0, Math.min(end, i));
      run.textContent = 'Run preview';
      const message = heights[frame] < limit() ? 'Below the limit. The preview stops before this pose.' :
        !limit() ? 'The preview will visit all 13 poses.' : 'Sprig checks the next pose before moving. Set a minimum and try the preview.';
      setStatus(announce ? 'Pose ' + (frame + 1) + ' at ' + meters(heights[frame]) + '. ' + message : message);
      $('pre').textContent = ['for pose in poses:', ...(limit() ? [
        '    if pose.height < ' + limit().toFixed(2) + ':', '        break'] : []), '    move(pose)'].join('\n');
      schedule();
    }
    function fallback() {
      if (signal.aborted || tile) return;
      const old = view;
      view = null;
      old?.dispose();
      angle = 0;
      $('.si-orbit').hidden = true;
      host.dataset.mode = '2d';
      $('.si-mode').textContent = '3D unavailable · recorded poses';
      stage.setAttribute('aria-label', 'Recorded poses of Sprig tipping the watering can');
      stage.innerHTML = '<div class="si-tile"><img alt=""></div>';
      tile = $('.si-tile img');
      on(tile, 'error', () => {
        host.dataset.mode = 'text';
        stage.hidden = true;
        $('.si-mode').textContent = 'Images unavailable · measured heights';
      });
      tile.src = url('sprig.webp');
      schedule();
    }
    function orbit(to) {
      if (!view) return;
      angle = (Math.round(to) % 360 + 360) % 360;
      if (angle > 180) angle -= 360;
      schedule();
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(stage);
    on(key('close'), 'click', close);
    on(key('left'), 'click', () => orbit(angle - 30));
    on(key('right'), 'click', () => orbit(angle + 30));
    on(key('front'), 'click', () => orbit(0));
    on(key('prev'), 'click', () => seek(index() - 1, true));
    on(key('next'), 'click', () => seek(index() + 1, true));
    on(key('reset'), 'click', () => seek(0, true));
    on(slider, 'input', () => seek(Number(slider.value) - 1));
    on(key('limit'), 'change', () => seek(index()));
    on(run, 'click', play);
    on(document, 'visibilitychange', () => { if (document.hidden) pause(); });
    on(motion, 'change', schedule);
    on(stage, 'pointerdown', e => {
      if (!view || !e.isPrimary || e.button !== 0) return;
      stage.setPointerCapture(e.pointerId);
      drag = { start: e.clientX, angle };
    });
    on(stage, 'pointermove', e => {
      if (drag && stage.hasPointerCapture(e.pointerId)) {
        orbit(drag.angle + (e.clientX - drag.start) * 180 / stage.clientWidth);
      }
    });
    on(stage, 'lostpointercapture', () => { drag = null; });
    const details = host.closest('details');
    if (details) on(details, 'toggle', () => { if (!details.open) close(); });
    key('close').focus({ preventScroll: true });
    seek(0);
    load(signal).then(model => {
      if (signal.aborted) return;
      const canvas = document.createElement('canvas');
      stage.replaceChildren(canvas);
      view = studio(canvas, model);
      on(canvas, 'webglcontextlost', fallback);
      host.dataset.mode = '3d';
      $('.si-orbit').hidden = false;
      schedule();
    }).catch(fallback);
    return () => {
      life.abort();
      resize.disconnect();
      w.cancelAnimationFrame(raf);
      view?.dispose();
    };
  }

  function mount(el) {
    const host = document.createElement('section');
    host.className = 'si-lab';
    host.setAttribute('aria-label', 'Sprig motion inspection');
    el.append(host);
    let dispose;
    function prompt() {
      dispose?.();
      dispose = null;
      host.dataset.mode = 'ready';
      host.innerHTML = button('open', 'Inspect Sprig in 3D');
      const start = host.firstElementChild;
      start.onclick = () => {
        dispose = open(host, () => {
          prompt();
          if (host.getClientRects().length) host.firstElementChild.focus({ preventScroll: true });
        });
      };
    }
    prompt();
    return () => { dispose?.(); dispose = null; host.remove(); };
  }

  w.SprigInspection = Object.freeze({ mount });
})(window);
