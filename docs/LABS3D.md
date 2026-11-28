# 3D bench models (Labs3D)

The 3D bench draws CPU-projected 3D on a plain canvas (`game/scene3d.js`, no WebGL, offline). Each realm's models live in one file, `game/labs3d/<pack id>.js`. To turn the bench on for a realm: write that file and add `"labs": ["concept", "scene3d"]` to `tools/packs/<id>.json` (and the same `labs` in `pack.js`; `node tools/new-pack.js --print` shows it). `realm.html` then loads `scene3d.js`, `labs3d.js` and your file. Touch nothing else. Then run `node qa/labs3d.test.js`, `node qa/labs3d-models.test.js`, `node qa/harness.js --realm <id>` and `node tools/build-sw.js`.

## register

```js
window.Labs3D.register(realmId, modelId, {
  title: 'Text', intro: 'One or two plain sentences: what is on screen.',
  missions: ['q14', 'q16'],            // learn mission ids; practice qNNb/c/d use their parent's model automatically
  notice: 'Text' | (params) => 'Text', // the "What to notice" line, plain language, one or two sentences
  controls: [                          // may be []
    { id: 'n', label: 'Squares along each side', type: 'range', min: 1, max: 12, step: 1, value: 3 },
    { id: 'shape', label: 'Surface', type: 'select', value: 'bowl', options: [{ value: 'bowl', label: 'Bowl' }] }
  ],
  build(scene, params) { /* draw with the primitives below; params = { n: 3, shape: 'bowl' } */ },
  readout(params) { return [['Label', number, 'unit (optional)'], ...]; },   // at least one row; number finite, or null (see Rules)
  view: { yaw: 0.65, pitch: 0.45, zoom: 1, center: [0, 0, 0], radius: 3 },  // optional; set radius so sliders do not rescale
  animate: { control: 'n', seconds: 6 }                                       // optional, see Rules
});
```

- `realmId` is the pack id (the file name). `modelId`: lowercase letters, digits, hyphens; not `q` + digit.
- Control ids: letters and digits. A range value is a number, a select value a string. Defaults must lie in range. `register` throws a message for a malformed model.
- A mission id may belong to one model only. A mission with no model shows no 3D bench.
- `build` runs again on every control change, on a cleared scene. Keep it pure (no DOM, globals or timers); use only `window.Labs3D`, `window.Scene3D` and `scene`, in a classic script wrapped in `(function () { ... })();`.

## Scene primitives (world coordinates: x, y on the floor, z up)

Points are `[x, y, z]`. Every method returns `scene`, so calls chain. A point that is not a finite number is skipped (the test fails on any skip).

| Call | Style keys (all optional) |
|---|---|
| `scene.line(a, b, style)` | `color`, `alpha`, `width` (px, 1.5), `dash` (e.g. `[4, 4]`), `segments` (4), `label`, `bias` (0.01; raise it for a line lying on a biased plane) |
| `scene.arrow(from, to, style)` | as line, plus `head` (px, 11); width 2.5. A zero arrow draws a point |
| `scene.point(p, style)` | `color`, `alpha`, `size` (radius px, 5), `label` |
| `scene.label(p, text, style)` | `color`, `size` (px, 13), `dx`, `dy` (px offset, 6 and −6). Labels draw on top of everything |
| `scene.polygon(points, style)` | `color`, `alpha`, `stroke` (edge colour), `strokeAlpha`, `shade` (false: flat colour), `bias` |
| `scene.surface(fn, style)` | `fn(u, v) -> [x, y, z]`; `u`, `v` (`[0, 1]`), `nu`, `nv` (24), polygon keys, or `wire: true` (grid lines; `width`) |
| `scene.box(cornerA, cornerB, style)` | polygon keys; six faces |
| `scene.axes(style)` | `size` (2), `labels` (`['x', 'y', 'z']`) |
| `scene.grid(style)` | floor grid: `size` (2), `step` (0.5), `level` (z, 0), `color` |
| `scene.frame({ center, radius })` | the part of space in view, if not given in `view` |

- Colours: `scene.colors` (`bg grid muted text x y z lime cyan amber pink teal sage slate blue ivory`), or `#rrggbb`. Use these; no other effects.
- One fixed light shades faces flat. Everything is drawn far to near by mean depth; long lines are cut into `segments`, and lines and points sit just in front of the face they lie on. A plane on a surface: `bias: 0.015`. Draw a large flat shape as a `surface` of a few quads (`nu: 6`), not one polygon.
- Budget: about 1500 items (a 24 × 24 surface is 576). Labels: few and short.

## Rules

1. **Never preload the mission's answer.** Defaults are the model's own surface and numbers. The test fails if a default readout value equals an answer of a listed mission or its practice missions.
2. **Plain language.** The player has no maths background: name what they see ("the orange plane"), say what changes and why it matters. Symbols only in brackets after words: "Slope in the x direction (∂f/∂x)".
3. **Readout.** Every row is `[label, finite number, unit]` and changes with the controls. No text in the number slot. Where the quantity has no value at a setting (at a point charge, a direction of a zero arrow, a ray that does not get out), give `null` and the text to show instead: `[label, null, unit, 'undefined at the charge']` (default text: "undefined"). Never a stand-in 0.
4. **Picture, readout and notice agree at every setting**, including slider ends and singular spots. Compute all three from one function of the params; do not test the notice with its own looser threshold (say "on the plane" only when the readout shows 0, and "almost" otherwise). Do not clamp a marker to an edge: if it leaves the drawing, hide it or say where it is.
5. **Mission mapping.** List the learn missions whose topic the model shows (`game/realms/<id>/missions-*.js`). Practice missions follow their parent; the Visual lab tab offers every model of the realm in a chooser.
6. **Motion.** `animate` sweeps one range control from min to max once when the model first appears, with a Play button. With `prefers-reduced-motion` it never plays: the static frame and the slider stay.
7. The host draws the canvas (focusable; mouse drag turns and tilts; on a touch screen a sideways drag turns it and an up-or-down swipe scrolls the page, `touch-action: pan-y`, so there is no pinch; arrow keys, + and −, Home), view buttons (turn, tilt, zoom, reset), controls, notice and readout at 44 px touch targets without sideways scrolling at 375 px. Without a 2D canvas it hides the canvas and view buttons and keeps the controls, notice and numbers. Add no HTML of your own.
8. **Lifetime.** `Labs3D.mount(root, q)` returns a disposer; app.js calls it when the mission dialog closes or its content is replaced and when the page view is re-rendered or left, and the Visual lab chooser disposes the old model before drawing the next. `scene.destroy()` cancels queued paints, animations and listeners.

## Minimal example: `game/labs3d/<id>.js`

```js
(function () {
'use strict';
const L = window.Labs3D;
if (!L) return;
L.register('calc3', 'plane-tilt', {
  title: 'A tilted plane', intro: 'The flat sheet is z = a × x. The slider tilts it.',
  missions: ['q08'], notice: 'A bigger a tilts the sheet more steeply along x; along y it stays level.',
  view: { center: [0, 0, 0], radius: 3 },
  controls: [{ id: 'a', label: 'Tilt a', type: 'range', min: -1, max: 1, step: 0.1, value: 0.3 }],
  build(scene, p) {
    scene.axes({ size: 2 });
    scene.surface((u, v) => [u, v, p.a * u], { u: [-1.5, 1.5], v: [-1.5, 1.5], nu: 6, nv: 6, color: scene.colors.amber, alpha: 0.7 });
    scene.arrow([0, 0, 0], [1, 0, p.a], { color: scene.colors.lime, label: 'slope' });
  },
  readout: p => [['Rise for one step in x', p.a], ['Angle of the sheet', Math.atan(p.a) * 180 / Math.PI, 'degrees']]
});
})();
```
