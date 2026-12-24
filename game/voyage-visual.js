/* The picture beside a voyage question: a flat drawing (task.pic, a VGPics spec, docs/PICTURES.md) or a small 3D model
   to turn (task.model, built with the Scene3D primitives of docs/LABS3D.md), made from the question's own numbers.
   VoyageVisual.mount(task) -> { node, dispose } or null. It never throws: a question without a picture, or with a
   broken one, shows nothing. Call dispose when the question is replaced or left. */
(function (root) {
'use strict';
const HELP = 'Drag sideways or use the arrow keys to turn it. Home resets the view.';
const BUTTONS = [['↶', 'Turn left', s => s.orbit(-0.3, 0)], ['↷', 'Turn right', s => s.orbit(0.3, 0)], ['⌂', 'Reset view', s => s.resetView()]];
let count = 0;
/* Lower on a phone, where Mira's player, the question and the answer field share one screen. */
const height = () => root.innerWidth <= 480 ? 136 : 176;
const make = (tag, cls) => { const n = root.document.createElement(tag); if (cls) n.className = cls; return n; };
const sayOf = spec => typeof spec.say === 'string' ? spec.say.trim() : '';
function figure(say, body) {
  const node = make('figure', 'visual'), caption = make('figcaption');
  caption.textContent = say; caption.id = 'visual-say-' + (++count);
  node.append(body, caption);
  return { node, caption };
}

function picture(spec) {
  const say = sayOf(spec), d = say && root.VGPics && root.VGPics.render(spec);
  /* A bad number would leave a hole in the drawing or stand in a label; a panel with nothing in it is a dark box. */
  if (!d || !d.info.length || d.info.some(({ P }) => !P.out.length) || /NaN|Infinity|undefined|\[object/.test(d.svg)) return null;
  const box = make('div');
  box.setAttribute('aria-hidden', 'true'); // the caption says it in words
  box.innerHTML = d.svg;
  return { node: figure(say, box).node, dispose() {} };
}

function solid(model) {
  const say = sayOf(model), S = root.Scene3D;
  if (!say || !S || typeof model.build !== 'function') return null;
  const canvas = make('canvas'), off = [];
  let scene = null, frame = 0;
  const dispose = () => {
    if (frame) root.cancelAnimationFrame(frame);
    frame = 0;
    if (scene) scene.destroy();
    off.forEach(f => f()); off.length = 0;
  };
  try {
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('tabindex', '0');
    /* The low aspect gives the smallest height at every width. It is set now, so the page does not jump later. */
    const h = height();
    canvas.style.height = h + 'px';
    scene = S.create(canvas, { view: model.view, aspect: 0.1, minHeight: h, label: (model.title || '3D model') + '. ' + HELP });
    if (!scene.ok) { dispose(); return null; } // no 2D canvas on this device
    /* The canvas has no width until the caller puts the node on the page: size it on the next frame, which also asks
       for the first paint. Asked for before build, so it runs ahead of any paint that build asks for. */
    if (root.requestAnimationFrame) frame = root.requestAnimationFrame(() => { frame = 0; scene.resize(); });
    model.build(scene);
    const made = scene.stats();
    if (made.skipped || !made.items) { dispose(); return null; }
    const stage = make('div', 'visual-stage'), turn = make('div', 'visual-turn');
    turn.setAttribute('role', 'group');
    turn.setAttribute('aria-label', 'Turn the model');
    for (const [icon, name, act] of BUTTONS) {
      const b = make('button'), click = () => act(scene);
      b.type = 'button'; // never submits the answer form
      b.textContent = icon;
      b.setAttribute('aria-label', name);
      b.setAttribute('title', name);
      b.addEventListener('click', click);
      off.push(() => b.removeEventListener('click', click));
      turn.append(b);
    }
    stage.append(canvas, turn);
    const { node, caption } = figure(say, stage);
    canvas.setAttribute('aria-describedby', caption.id);
    return { node, dispose };
  } catch (e) { dispose(); return null; }
}

function mount(task) {
  try { return task && task.pic ? picture(task.pic) : task && task.model ? solid(task.model) : null; } catch (e) { return null; }
}
root.VoyageVisual = { mount, height };
})(typeof window !== 'undefined' ? window : globalThis);
