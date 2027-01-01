/* The greenhouse is a view of GenesisAllocation events. The clock only controls playback. */
(function () {
  'use strict';
  const clamp = x => Math.max(0, Math.min(x, 1));
  const ease = x => .5 - .5 * Math.cos(Math.PI * clamp(x));
  const fmt = x => {
    if (x > 0 && x < .005) return '<0.01';
    const rounded = +x.toFixed(2);
    return (Math.abs(x - rounded) > 1e-9 ? '≈' : '') + rounded;
  };
  const gauge = (key, title, icon) => `
    <button type="button" class="sg-gauge" data-gauge="${key}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg>
      <span>${title}</span><strong></strong>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5 3 5 5-5 5"/></svg>
      ${key === 'water' ? '<span class="sg-meter" aria-hidden="true"><i></i></span>' : ''}
    </button>`;

  // The inspection lab and these two lessons use the same local, fixed GLB.
  // Read only its pinned, uncompressed buffers. No external URIs are resolved.
  const script = typeof document !== 'undefined' && document.currentScript?.src;
  async function loadGardener(signal) {
    const modelURL = new URL('sprig-lab.glb', script || new URL('stem/genesis/', document.baseURI));
    const response = await fetch(modelURL, { signal, mode: 'same-origin' });
    if (!response.ok) return;
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength !== 85776) return;
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hash = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
    if (signal.aborted || hash !== '341ca7e98a6352a23523e95e23a3ffc5ffcde4d707acaed3268bbbd4ae6998b0') return;
    const size = new DataView(bytes).getUint32(12, true);
    const data = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, size)));
    const arrays = data.accessors.map(a => {
      const v = data.bufferViews[a.bufferView], Type = a.componentType === 5123 ? Uint16Array : Float32Array;
      return new Type(bytes, 28 + size + v.byteOffset, v.byteLength / Type.BYTES_PER_ELEMENT);
    });
    return { data, arrays };
  }

  function gardener(T, canvas, { data, arrays }) {
    const scene = new T.Scene();
    // Reference camera from Sprig.blend in glTF axes. Keep the same frustum as
    // the atlas so the fallback can take over between any two frames.
    const camera = new T.OrthographicCamera(-1.91, 1.91, 1.91, -1.91, .1, 24);
    camera.position.set(.62, 2.55, 12);
    camera.rotation.x = -.069886;
    camera.updateMatrixWorld();
    const materials = data.materials.map(m => {
      const p = m.pbrMetallicRoughness;
      return new T.MeshStandardMaterial({
        color: new T.Color().fromArray(p.baseColorFactor),
        roughness: p.roughnessFactor, metalness: p.metallicFactor,
        emissive: new T.Color().fromArray(m.emissiveFactor || [0, 0, 0]),
        emissiveIntensity: m.extensions?.KHR_materials_emissive_strength?.emissiveStrength || 1
      });
    });
    const geometries = new Map();
    const nodes = data.nodes.map(n => {
      let obj;
      if (n.mesh == null) obj = new T.Group();
      else {
        const p = data.meshes[n.mesh].primitives[0], key = p.attributes.POSITION;
        if (!geometries.has(key)) {
          const g = new T.BufferGeometry();
          g.setAttribute('position', new T.BufferAttribute(arrays[key], 3));
          g.setAttribute('normal', new T.BufferAttribute(arrays[p.attributes.NORMAL], 3));
          g.setIndex(new T.BufferAttribute(arrays[p.indices], 1));
          geometries.set(key, g);
        }
        obj = new T.Mesh(geometries.get(key), materials[p.material]);
      }
      obj.name = n.name;
      if (n.translation) obj.position.fromArray(n.translation);
      if (n.rotation) obj.quaternion.fromArray(n.rotation);
      if (n.scale) obj.scale.fromArray(n.scale);
      return obj;
    });
    data.nodes.forEach((n, i) => n.children?.forEach(j => nodes[i].add(nodes[j])));
    const root = nodes[data.scenes[0].nodes[0]], part = name => root.getObjectByName(name);
    const clip = data.animations[0], tracks = clip.channels.map(c => ({
      obj: nodes[c.target.node], rotation: c.target.path === 'rotation', samples: arrays[clip.samplers[c.sampler].output]
    }));
    scene.add(root);
    const head = part('Sprig'), can = part('Watering_can'), shower = part('Shower');
    const suit = new T.Group(), carrier = new T.Group();
    // Boots stay on the pod. Shift the upper body about the hips while the
    // tool turns around a point between the hands, clear of the chest.
    root.add(suit, carrier);
    suit.position.y = .66;
    for (const name of ['Sprig', 'Backpack', 'Badge', 'Beacon', 'Chest', 'Collar', 'Flight_suit']) suit.attach(part(name));
    carrier.position.z = .63;
    carrier.attach(can);
    const hand = part('Hand'), cuff = part('Cuff');
    can.add(hand);
    hand.position.set(-.21, -.29, -.275);
    const sleeve = part('Arm');
    sleeve.visible = false;
    // Fit two jointed suit sleeves to the fixed handle cuff and the supporting
    // palm under the can. The contact points come from the moving tool, not
    // from the elapsed clock or the previous frame.
    const tube = new T.CylinderGeometry(1, 1, 1, 12);
    const joint = new T.SphereGeometry(1, 16, 10);
    const up = new T.Vector3(0, 1, 0), direction = new T.Vector3();
    function limb(target, side) {
      const upper = new T.Mesh(tube, sleeve.material), lower = upper.clone();
      const elbow = new T.Mesh(joint, sleeve.material), wrist = new T.Vector3();
      elbow.scale.setScalar(.158);
      const shoulder = new T.Vector3();
      root.add(upper, elbow, lower);
      function segment(obj, a, b, r) {
        direction.subVectors(b, a);
        obj.position.lerpVectors(a, b, .5);
        obj.scale.set(r, direction.length(), r);
        obj.quaternion.setFromUnitVectors(up, direction.normalize());
      }
      return reach => {
        target.getWorldPosition(wrist);
        shoulder.set(.37 * side, .56, .06);
        suit.localToWorld(shoulder);
        // As the can crosses the front the wrists pass at different depths.
        const across = Math.max(0, -reach) * (side === 1 ? 1 : 0);
        elbow.position.set((.53 - across * .32) * side + .12 * wrist.x, wrist.y * .44 + .44,
          .28 + .23 * wrist.z - side * .07 * reach - .18 * across);
        segment(upper, shoulder, elbow.position, .154);
        segment(lower, elbow.position, wrist, .143);
      };
    }
    const sleeves = [limb(cuff, -1), limb(hand, 1)];
    const cap = new T.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    const smile = part('Smile');
    const surprised = new T.Mesh(joint, smile.material);
    surprised.scale.set(.085, .096, .03);
    surprised.position.set(0, -.217, .616);
    head.add(surprised);
    // A lifted eyelid follows the curve of the closed eye during the wink.
    const wink = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(
      new T.Vector3(-.165, -.018, .704), new T.Vector3(0, .105, .794),
      new T.Vector3(.165, -.018, .704)), 12, .028, 8), smile.material);
    head.add(wink);
    function eye(suffix) {
      const pupil = part('Eye' + suffix);
      const highlights = [part('Star' + suffix), part('Spark' + suffix)];
      const socket = new T.Group(), gaze = new T.Group();
      socket.position.copy(pupil.position);
      socket.scale.set(.26, .316, .179);
      head.add(socket, gaze);
      gaze.add(pupil, ...highlights);
      const upper = new T.Mesh(cap, part('Head').material), lower = upper.clone();
      socket.add(upper, lower);
      return (x, y, blink, winking) => {
        if (winking) {
          blink = Math.max(blink, winking);
          wink.position.set(socket.position.x, socket.position.y, 0);
        }
        gaze.position.set(.033 * x, -.034 * y, -.004 * (x * x + y * y));
        socket.visible = blink > .015;
        upper.rotation.x = -(1 - blink) * Math.PI / 2;
        lower.rotation.x = -Math.PI - upper.rotation.x;
        highlights.forEach(h => { h.visible = blink < .55; });
      };
    }
    const eyes = [eye(''), eye('_001')];
    const fins = ['', '_001'].map((suffix, i) => {
      const hinge = new T.Group(), side = i ? 1 : -1;
      hinge.position.set(side * .68, -.08, 0);
      head.add(hinge);
      hinge.attach(part('Fin' + suffix));
      hinge.attach(part('Inner_fin' + suffix));
      return hinge;
    });
    const stem = new T.Group();
    stem.position.y = .59;
    head.add(stem);
    for (const name of ['Feeler', 'Glow_bud']) stem.attach(part(name));

    scene.add(new T.HemisphereLight(0xe8f3ff, 0x889ac7, 1.75));
    function light(color, power, x, y, z) {
      const lamp = new T.DirectionalLight(color, power);
      lamp.position.set(x, y, z);
      scene.add(lamp);
      return lamp;
    }
    const key = light(0xfff0db, 3.1, 3.7, 5.8, 4);
    light(0x9dceff, 1.28, -4, 2, 2);
    light(0xffd6a4, 4.3, 1, 4, -3);
    light(0x78ffef, 1.1, -2, -4, 1);
    const options = { antialias: true, alpha: true, powerPreference: 'low-power' };
    const context = canvas.getContext('webgl2', options);
    if (!context) return;
    const renderer = new T.WebGLRenderer({ canvas, context, ...options });
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    // Limit contact shadows to this tiny stage. The moving wrists, cuff and
    // spout shade each other without rendering a second full-size scene.
    key.castShadow = true;
    key.target.position.set(0, 1.45, 0);
    scene.add(key.target);
    Object.assign(key.shadow.camera, { left: -2.55, right: 2.55, top: 2.55, bottom: -2.55, near: 2, far: 12 });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.mapSize.set(384, 384);
    key.shadow.normalBias = .018;
    key.shadow.bias = -.00045;
    root.traverse(obj => { if (obj.isMesh) obj.castShadow = obj.receiveShadow = true; });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const v = new T.Vector3(), q = new T.Quaternion();
    const yAxis = new T.Vector3(0, 1, 0);
    return {
      draw(ctx, { x, y, size, tip, reach, look, blink, brake, dip, reaction, strength = 0 }) {
        const pixels = Math.min(480, Math.ceil(size * Math.max(1.75, ctx.getTransform().a)));
        if (canvas.width !== pixels || canvas.height !== pixels) renderer.setSize(pixels, pixels, false);
        const frame = clamp(tip) * 12, i = Math.floor(frame), j = Math.min(i + 1, 12);
        for (const { obj, rotation, samples } of tracks) {
          if (rotation) obj.quaternion.fromArray(samples, 4 * i).slerp(q.fromArray(samples, 4 * j), frame - i);
          else obj.position.fromArray(samples, 3 * i).lerp(v.fromArray(samples, 3 * j), frame - i);
        }
        // Blend into a held expression during the existing settle interval.
        // The stop catches Sprig by surprise. A dry bed prompts a closer
        // look. On success Sprig turns back to the learner and winks.
        const stop = reaction === 'stopped' ? strength : 0;
        const dry = reaction === 'dry' ? strength : reaction === 'partial' ? .85 * strength : 0;
        const joy = reaction === 'watered' ? strength : 0;
        const attention = look * (1 - stop - dry - joy) + reach * (dry + .5 * stop - .7 * joy);
        can.position.z -= carrier.position.z;
        can.position.x -= .12 * stop;
        can.position.y += .12 * stop - .06 * dry + .04 * joy;
        can.rotateZ(.15 * stop + .055 * joy);
        carrier.rotation.y = (reach - 1) * Math.PI / 2;
        hand.position.z = -.26 * reach;
        hand.position.x = -.28 + .077 * reach;
        suit.rotation.z = -.092 * tip * reach + .085 * brake + reach * (.105 * stop - .085 * dry);
        suit.position.y = .66 - .045 * tip - .064 * dip - .09 * dry + .045 * joy;
        // The eyes find the bed before the head and can finish turning.
        head.quaternion.premultiply(q.setFromAxisAngle(yAxis,
          (.29 + .18 * tip) * (reach - 1) + .078 * attention - .23 * joy * reach));
        head.rotateX(.09 * dip + .245 * dry - .055 * joy);
        head.rotateZ(reach * (.125 * stop + .145 * joy - .11 * dry));
        stem.rotation.z = .16 * brake + .08 * dip + .55 * dry - .30 * joy - .57 * stop;
        const lift = .47 * joy - .76 * dry + .20 * stop;
        fins[0].rotation.z = -lift;
        fins[1].rotation.z = lift;
        smile.visible = stop < .5;
        surprised.visible = !smile.visible;
        smile.rotation.z = dry > .5 ? Math.PI : 0;
        smile.position.y = dry > .5 ? -.46 : 0;
        smile.scale.x = 1 + .28 * joy;
        wink.visible = joy > .75;
        eyes.forEach((move, i) => move(attention, Math.min(1, tip + dip + dry + stop * .68),
          Math.max(blink, dry * .19), i === (reach > 0 ? 0 : 1) ? joy : 0));
        for (const move of sleeves) move(reach);
        // Follow the tool across the frame without mirroring the face or body.
        camera.position.x = .62 * reach;
        renderer.render(scene, camera);
        const left = x - size * (.5 - camera.position.x / 3.82);
        ctx.drawImage(canvas, left, y, size, size);
        shower.getWorldPosition(v).project(camera);
        return [left + size * (1 + v.x) / 2, y + size * (1 - v.y) / 2];
      },
      dispose() {
        const resources = new Set(materials);
        root.traverse(obj => { if (obj.geometry) resources.add(obj.geometry); });
        resources.forEach(r => r.dispose());
        key.shadow.dispose();
        renderer.dispose();
        if (!context.isContextLost()) renderer.forceContextLoss();
      }
    };
  }

  function player(host, redraw) {
    let model, closed = false;
    const life = new AbortController(), canvas = document.createElement('canvas');
    function fallback() {
      const old = model;
      model = null;
      old?.dispose();
      if (!closed) redraw();
    }
    if (window.THREE && window.crypto?.subtle) {
      loadGardener(life.signal).then(data => {
        if (closed || !data) return;
        model = gardener(window.THREE, canvas, data);
        if (model) {
          canvas.addEventListener('webglcontextlost', fallback, { signal: life.signal });
          redraw();
        }
      }).catch(fallback);
    }
    return {
      get ready() { return !!model; },
      draw(ctx, atlas, pose) {
        const reaction = pose.strength === 1 && pose.reaction || 'neutral';
        if (host.dataset.reaction !== reaction) host.dataset.reaction = reaction;
        if (model) {
          try {
            const shower = model.draw(ctx, pose);
            if (host.dataset.sprig !== 'model') host.dataset.sprig = 'model';
            return shower;
          } catch { fallback(); }
        }
        const mode = atlas.naturalWidth ? 'atlas' : 'readings';
        if (host.dataset.sprig !== mode) host.dataset.sprig = mode;
        if (!atlas.naturalWidth) return;
        const { x, y, size, reach, tip } = pose;
        const face = reach < 0 ? -1 : 1;
        // Use recorded inspection poses for the fallback. No water is
        // emitted by changing tiles after the final parcel has landed.
        const inspect = pose.reaction === 'dry' || pose.reaction === 'partial' ? 7 : pose.reaction === 'stopped' ? 3 : 0;
        const tile = Math.round(Math.max(12 * tip, inspect * (pose.strength || 0)));
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(face, 1);
        ctx.drawImage(atlas, tile % 5 * 288, Math.floor(tile / 5) * 288, 288, 288,
          -97.257 / 288 * size, 0, size, size);
        ctx.restore();
        return [x + face * size * (228.914 - 97.257) / 288, y + size * 263.717 / 288];
      },
      destroy() { closed = true; life.abort(); fallback(); }
    };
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

  // Flight time, the last emitted parcel and the first arrival share one
  // clock. Integrate the same parabola for every parcel, including the tail.
  function stream(ctx, [x, y], { x: tx, y: ty, r }, size, first, last, time, width = 1) {
    const X = u => x + (tx - x) * u;
    const Y = u => y + (ty - y) * (.12 * u + .88 * u * u);
    const radius = Math.max(.78, size * .012) * width;
    // The local atlas and GLB feed the same measured outlet into the
    // renderer. Keep the basic path available with the rollback runtime.
    if (window.GenesisFlow) {
      window.GenesisFlow.draw(ctx, [x, y], { x: tx, y: ty, r }, radius, first, last, time);
      return;
    }
    ctx.save();
    ctx.lineCap = 'round';
    for (const [scale, color] of [[3.8, '#014b9677'], [2.8, '#4ad6ff'], [1.15, '#edffff']]) {
      ctx.beginPath();
      ctx.moveTo(X(first), Y(first));
      for (let i = 1; i <= 14; i++) {
        const u = first + (last - first) * i / 14;
        ctx.lineTo(X(u), Y(u));
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = scale * radius;
      ctx.stroke();
    }
    ctx.fillStyle = '#d2ffff';
    for (let j = 0; j < 12; j++) {
      const u = (time + j / 12) % 1;
      if (u < first || u > last) continue;
      ctx.beginPath();
      ctx.arc(X(u) + Math.sin(j * 7) * radius * 3.5 * u, Y(u), radius * (.45 + .55 * u), 0, Math.PI * 2);
      ctx.fill();
    }
    if (last === 1) {
      glow(ctx, tx, ty, r, r * .45, '#6cf9ffb3');
      for (let j = 0; j < 9; j++) {
        const travel = time - 1 - j * .083;
        if (travel < 0) continue;
        const u = travel % 1;
        ctx.beginPath();
        ctx.arc(tx + Math.cos(j * 4) * r * u, ty - r * 2.2 * u * (1 - u),
          radius * (1.06 - .85 * u), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // An elliptical shadow and a reflected patch of thruster light sit on the
  // bench below the hovering pod. Their spread changes with clearance.
  function shadow(ctx, x, y, size, deck) {
    const near = clamp((y + size - deck) / size + 1);
    glow(ctx, x - size * .045, deck, size * (.46 - .17 * near), size * .098, '#01091cd9');
    glow(ctx, x, deck, size * .22, size * .052, '#5bd9ff7a');
  }

  function mount(host, { water, beds, onGauge }) {
    const scene = document.createElement('div');
    scene.className = 'sg-scene';
    scene.setAttribute('role', 'group');
    scene.setAttribute('aria-label', 'Sprig’s orbital greenhouse');
    scene.innerHTML = `
      <div class="sg-field" aria-hidden="true"><div class="sg-shadow"></div><div class="sg-plants"></div><canvas></canvas></div>
      <ol class="sg-values" role="list" aria-label="Water delivered in bed order"></ol>
      <div class="sg-shortfall"></div>
      <div class="sg-gauges">
        ${gauge('water', 'Water left', 'M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0C19 11 14 6 12 2ZM9 15a3 3 0 0 0 2 3')}
        ${gauge('beds', 'Beds', 'M12 21v-5C11 8 4 8 2 8c0 6 3 9 10 8m0-4C12 6 16 3 22 3c0 7-3 10-10 10')}
      </div>
      <div class="sg-announcer" role="status" aria-atomic="true"></div>`;
    host.replaceChildren(scene);
    const find = selector => scene.querySelector(selector);
    const field = find('.sg-field'), plants = find('.sg-plants'), values = find('.sg-values');
    const shade = find('.sg-shadow'), shortfall = find('.sg-shortfall');
    const status = find('.sg-announcer'), meter = find('.sg-meter i');
    const [tank, count] = scene.querySelectorAll('button');
    const tankText = tank.querySelector('strong'), countText = count.querySelector('strong');
    const canvas = find('canvas'), ctx = canvas.getContext('2d');
    const atlas = new Image(), motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let last, seats, capacity, shownLevel, run, frame, pose, destroyed = false;

    const actor = player(scene, draw);
    for (const button of [tank, count]) {
      button.onclick = () => onGauge?.(button.dataset.gauge);
    }

    // Measure reserved plant boxes on layout changes, never from the animation loop.
    function layout() {
      const w = field.clientWidth, h = field.clientHeight;
      if (!w || !h || destroyed) { seats = null; return; }
      const k = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1200000 / (w * h)));
      canvas.width = Math.round(w * k);
      canvas.height = Math.round(h * k);
      if (ctx) {
        ctx.setTransform(k, 0, 0, k, 0, 0);
        ctx.imageSmoothingQuality = 'high';
      }
      // Measure the scaled plant, including the different pot widths.
      // The central leaf covers the middle of the soil. Aim at the open
      // patch on the spout's side and move the whole pod with that target.
      const frame = field.getBoundingClientRect();
      seats = Array.from(plants.children, pot => {
        const bed = pot.firstElementChild.getBoundingClientRect();
        const center = bed.left - frame.left + bed.width / 2;
        const top = bed.top - frame.top;
        const size = Math.min(w * .4, h * .65, top * .985);
        const face = center < w * .42 ? -1 : 1;
        const tx = center - face * bed.width * .23;
        const left = size * (face === 1 ? .338 : .662);
        const x = Math.min(w - size + left, Math.max(left, tx - face * size * .54));
        pot.style.setProperty('--sg-contact', (face === 1 ? 27 : 73) + '%');
        return { size, face, x, y: (top - size) * .53,
          tx, ty: top + bed.height * .62, r: bed.width * .115, deck: h - bed.height * .085 };
      });
      if (!seats.length) {
        const size = Math.min(w * .53, h * .78);
        seats.push({ x: w / 2 - size * .11, y: (h - size) / 2, size, face: 1, deck: h * .90 });
      }
      shade.style.width = seats[0].size + 'px';
      draw();
    }

    function draw() {
      if (destroyed || !ctx || !seats || !pose) return;
      const { from, to, travel, tip, flow, amount, empty, blink = 0, dip = 0, look = 0 } = pose;
      const a = seats[from], b = seats[to];
      const { size } = b;
      const x = a.x + (b.x - a.x) * travel;
      const y = b.y - Math.sin(Math.PI * travel) * size * .064 + size * .026 * dip;
      const reach = a.face + (b.face - a.face) * travel;
      const brake = Math.sign(b.x - a.x) * Math.sin(2 * Math.PI * travel);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      shade.style.transform = 'translate3d(' + (x - size / 2) + 'px,' + (b.deck - size * .11) + 'px,0)';
      glow(ctx, x, y + size * .90, size * .29, size * .105, '#79f8ff');
      const shower = actor.draw(ctx, atlas, { x, y, size, tip, reach, look, blink, brake, dip,
        reaction: pose.reaction, strength: pose.strength });
      if (empty && tip > .5) {
        const bx = x + b.face * size * .42, by = y + size * .39;
        ctx.fillStyle = '#09182ef5';
        ctx.beginPath();
        ctx.arc(bx, by, size * .117, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffcc84';
        ctx.font = 'bold ' + Math.max(14, size * .17) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('?', bx, by + size * .06);
      }
      if (shower && flow > 0 && flow < 1 && amount > 0) {
        const t = flow * 1.33;
        stream(ctx, shower, { x: b.tx, y: b.ty, r: b.r }, size,
          clamp((t - 1) / .33), clamp(t / .33), t / .33, Math.min(1.25, .76 + amount * .1));
      }
    }

    function level(liters) {
      if (shownLevel === liters) return;
      shownLevel = liters;
      tankText.textContent = fmt(liters) + ' L';
      meter.style.transform = 'scaleX(' + (capacity ? clamp(liters / capacity) : 0) + ')';
    }

    // A tank can run out partway through just one visit. Compare the
    // delivered amount to the requested dose, never to the solution.
    function comparison(index, gap, dose) {
      const note = document.createElement('small');
      const missing = gap < .01 ? Number((gap * 1000).toPrecision(4)) + ' mL' : fmt(gap) + ' L';
      const requested = Number(dose.toPrecision(12));
      note.textContent = 'Bed ' + (index + 1) + ' · ' + missing + ' short of your ' + requested + ' L dose';
      shortfall.replaceChildren(note);
    }

    function label(index, amount, state, gap = 0) {
      const cell = values.children[index], pot = plants.children[index];
      if (gap) {
        state = 'partial';
      }
      const text = fmt(amount) + ' L';
      // Darkening follows the same unrounded liters as the label, even on
      // a partial dose. The soil approaches saturation on larger pours.
      if (amount > 0) pot.style.setProperty('--sg-damp', -Math.expm1(-amount / 2.5));
      if (cell.lastElementChild.textContent !== text) cell.lastElementChild.textContent = text;
      if (gap) {
        if (!shortfall.firstChild) comparison(index, gap, amount + gap);
        shortfall.removeAttribute('aria-hidden');
      }
      // Leaves respond on contact. The meter can only report a partial
      // delivery once the flow has stopped and the shortfall is known.
      const reading = state === 'partial' && !gap ? 'wet' : state;
      if (pot.dataset.state !== state) pot.dataset.state = state;
      if (cell.dataset.state !== reading) cell.dataset.state = reading;
    }

    function show(snapshot) {
      const { remaining, readings } = snapshot;
      capacity = readings.reduce((sum, x) => sum + (x || 0), remaining);
      shownLevel = null;
      level(remaining);
      countText.textContent = readings.length;
      plants.replaceChildren();
      values.replaceChildren();
      shortfall.replaceChildren();
      shortfall.removeAttribute('aria-hidden');
      readings.forEach((x, i) => {
        const pot = document.createElement('div');
        pot.innerHTML = '<span class="sg-basil"><span class="sg-soil"><i></i></span><i class="sg-lamp"></i><i class="sg-bloom"></i></span>';
        plants.append(pot);
        const cell = document.createElement('li');
        cell.innerHTML = '<span class="sg-name">Bed ' + (i + 1) + ' </span><span></span>';
        values.append(cell);
        label(i, x || 0, x == null ? 'ready' : x > 0 ? 'wet' : 'dry', snapshot.gaps?.[i]);
      });
      if (!readings.length) values.innerHTML = '<li>No active beds</li>';
      const index = readings[0] == null ? 0 : readings.length - 1;
      pose = { from: index, to: index, travel: 0, tip: 0, reaction: snapshot.reaction, strength: 1 };
      status.textContent = '';
      layout();
    }

    function finish(success) {
      if (!run) return;
      const active = run;
      run = null;
      cancelAnimationFrame(frame);
      tank.disabled = count.disabled = !onGauge;
      if (success) last = active.result;
      else show(last);
      active.resolve(success);
    }

    // The lesson supplies the allocation verdict. A filled row can still
    // fail the rule, for example if the dose left water in the tank.
    function outcome(readings, success, dose = readings[0], remaining = 0) {
      // Use the allocation engine's tolerance for fractional doses.
      const error = 4 * Number.EPSILON * readings.reduce((sum, x) => sum + x, remaining);
      const gaps = readings.map(x => x > 0 && dose - x > error ? dose - x : 0);
      const reaction = readings.includes(0) ? 'dry' : gaps.some(Boolean) ? 'partial' : success ? 'watered' : '';
      return { reaction, gaps };
    }

    function reset(remaining, countOrDeliveries, success, dose) {
      if (destroyed) return;
      finish(false);
      const readings = Array.isArray(countOrDeliveries) ? countOrDeliveries.slice() : Array(countOrDeliveries).fill(null);
      last = { remaining, readings, ...outcome(readings, success, dose, remaining) };
      tank.disabled = count.disabled = !onGauge;
      show(last);
    }

    function tick(now) {
      if (!run || document.hidden) return;
      const active = run;
      const { events, cursor, result } = active;
      const event = events[cursor];
      const { index, before, after, amount } = event;
      const from = cursor ? events[cursor - 1].index : index;
      const empty = !amount && !before;
      const travel = cursor ? 280 : 70, tilt = 226, settle = 193;
      const hold = amount ? 350 + 60 * Math.min(amount, 3) : empty ? 320 : 125;
      const duration = travel + tilt + hold + settle;
      active.elapsed += Math.min(65, now - (active.previous ?? now));
      active.previous = now;
      const ms = motion.matches || (!atlas.naturalWidth && !actor.ready) || !ctx ? duration : active.elapsed;
      const flow = clamp((ms - travel - tilt) / hold);
      const received = clamp(flow * 1.33 - .33);
      const look = ease(ms / travel);
      // Glance into the turn, brace before tipping and settle when the can lifts.
      const aim = seats?.[index]?.face || 1, start = seats?.[from]?.face || 1;
      pose = { from, to: index, travel: look, amount, empty, flow,
        reaction: result.reaction, strength: cursor === events.length - 1 ? ease((ms - duration + settle) / settle) : 0,
        look: (start + (aim - start) * ease(ms / (travel * .62))) * (.28 + .72 * Math.sin(Math.PI * ms / duration)),
        blink: cursor % 2 || empty ? Math.sin(Math.PI * clamp((ms - travel * .38) / 107)) : 0,
        dip: Math.sin(Math.PI * clamp((ms - travel * .7) / tilt)) + .56 * Math.sin(Math.PI * clamp((ms - duration + settle) / settle)),
        tip: (amount ? 1 : empty ? .72 : 0) *
          (ease((ms - travel) / tilt) - ease((ms - travel - tilt - hold) / settle)) };
      draw();
      // Bend with the jet, then rebound before the last parcel. Dry visits
      // have no impact and reduced motion skips straight to rest.
      if (amount > 0 && received > 0 && received < 1) {
        const flex = Math.sin(2 * Math.PI * received) * (1 - received);
        plants.children[index].style.setProperty('--sg-impact',
          `rotate(${aim * 6 * flex}deg) scaleY(${1 - .18 * flex})`);
      }
      level(received === 1 ? after : before - amount * received);
      const delivered = result.gaps[index] ? 'partial' : 'wet';
      // A zero-liter visit ends at the same receipt as a successful pour.
      // Don't leave a healthy-looking plant up while Mira announces 0 L.
      label(index, amount * received, received && amount ? delivered : received === 1 ? 'dry' : 'active',
        received === 1 ? result.gaps[index] : 0);
      // The number and shortfall badge settle on contact. Announce the
      // same reading now, before the can has finished lifting away.
      if (received === 1 && active.announced !== cursor) {
        plants.children[index].style.removeProperty('--sg-impact');
        active.announced = cursor;
        result.readings[index] = amount;
        result.remaining = after;
        // The lesson already announces onStep in Mira's caption.
        if (active.onStep) active.onStep(event);
        else status.textContent = 'Bed ' + (index + 1) + ' received ' + fmt(amount) + ' liters.' +
          (empty ? ' The tank is empty.' : '');
        if (run !== active) return;
      }
      if (ms >= duration) {
        if (++active.cursor === events.length) {
          return finish(true);
        }
        active.elapsed = 0;
      }
      frame = requestAnimationFrame(tick);
    }

    function resume() {
      cancelAnimationFrame(frame);
      if (!run || document.hidden || !atlas.complete) return;
      run.previous = null;
      frame = requestAnimationFrame(tick);
    }

    function play(events, onStep, success, dose) {
      if (destroyed) return Promise.resolve(false);
      finish(false);
      if (!events.length) return Promise.resolve(true);
      if (events.some(e => !Number.isInteger(e.index) || e.index < 0 ||
          e.index >= last.readings.length || e.amount > e.before)) return Promise.resolve(false);
      const remaining = events[0].before, readings = Array(last.readings.length).fill(null);
      show({ remaining, readings });
      const result = { remaining, readings, ...outcome(events.map(e => e.amount), success, dose, events.at(-1).after) };
      // Size the actual note even when a long decimal wraps. Visibility
      // and accessibility wait for contact without shifting the Stop button.
      const partial = result.gaps.findIndex(Boolean);
      if (partial >= 0) {
        shortfall.setAttribute('aria-hidden', 'true');
        comparison(partial, result.gaps[partial], dose ?? events[0].amount);
      }
      tank.disabled = count.disabled = true;
      return new Promise(resolve => {
        run = { events, onStep, result, resolve, cursor: 0, elapsed: 0 };
        resume();
      });
    }

    function destroy() {
      finish(false);
      destroyed = true;
      actor.destroy();
      observer.disconnect();
      document.removeEventListener('visibilitychange', resume);
      atlas.onload = atlas.onerror = null;
      scene.remove();
    }

    const observer = new ResizeObserver(layout);
    observer.observe(field);
    document.addEventListener('visibilitychange', resume);
    atlas.onload = atlas.onerror = () => { draw(); resume(); };
    atlas.src = 'stem/genesis/sprig.webp';
    reset(water, beds);
    return { reset, play, stop: () => finish(false), destroy };
  }

  window.SprigScene = Object.freeze({ mount, player, stream, shadow });
})();
