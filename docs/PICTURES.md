# Concept pictures (VGPics)

Every learn mission without a 3D model (docs/LABS3D.md) has one small flat picture. The concept bench shows it above the slider, and the lesson shows one after the intuition. `game/pictures.js` is the drawing kit (pure: data in, SVG text out). Each realm's pictures live in one file, `game/pictures/<pack id>.js`; `game/realm.html` loads both. Worked example: `game/pictures/calc1.js`.

```js
(function () {
  'use strict';
  const P = window.VGPics, n = P.num, m = (t, k) => (t + 10) % k;
  P.register('calc1', {
    q05: (t, v, on) => ({ type: 'plot', x: [0, 9], items: [...], say: 'One plain sentence.' }),
  });
})();
```

- `t`: the bench slider, -10 to 10. The picture must show the numbers of `EXPERIMENTS[id](t)` in `game/realms/<id>/experiments-*.js`, so derive them from `t` the same way.
- `v`: the numbers of the model's `values`, in order. `v[0]` is the one the player predicts.
- `on`: false before the player checks, true after. Before: never write `v[0]` as text (write `?`). After: write it in.
- `n(x)`: number to text. `say`: one plain sentence, at most 150 characters, about what is on screen and why it matters. Easy words, no em dash, no formulas a beginner cannot read aloud.

## What makes a good picture

It shows the idea, not the numbers: a tangent touching a curve, a block being cut into shares, a network with the path lit. Ask "what would a good teacher draw on the board here?". A bar chart of the outputs is the last resort. Aim for three to five parts, each label one to three words, and let the picture move as `t` changes. Lime is the asked-for thing, amber what explains it, cyan the main object, violet a second object, red the bad or negative side, muted the background.

## Types

Every spec may have `title` (a small line above it), and `{ stack: [spec, spec], say }` puts up to three under each other. The frame is 340 wide; height follows. Colours: `lime cyan amber violet red muted ink grid`.

- **plot**: axes and curves. `x: [a, b]`, `y: [a, b]` (left out: fitted), `xlabel`, `ylabel`, `xticks: [[0, '0'], [3.14, 'π']]`, `equal: true` for the same scale both ways, `h`.
  `yticks` works like `xticks`. `[]` leaves an axis without numbers.
- **draw**: the same items on an empty sheet, equal scales, no axes: shapes, angles, plans, machines. `x`, `y` set the sheet.
- Items of plot and draw, each with `color`, `label`, `dash: true`, `width`:
  `{ fn, from, to, at }` a curve (`at`: the x where its label goes) · `{ area: fn, from, to, base }` shading · `{ pt: [x, y], open }` · `{ seg: [x1, y1, x2, y2], arrow: true | 'both' }` · `{ vline: x }` · `{ hline: y }` · `{ poly: [[x, y], ...], fill }` · `{ rects: [[x1, x2, top, bottom], ...] }` · `{ circle: [x, y, r], fill }` · `{ text: [x, y], label, size }`.
- **line**: a number line. `from`, `to`, `step`, `marks: [{ at, label, open }]`, `hops: [{ from, to, label }]`, `spans: [{ from, to, label }]`. `ticks: [2, [5, 'start']]` marks only those places (`[]`: none).
- **cols**: upright columns, `rows: [[name, value, color, shown]]`, `max`, `mark`, `markLabel`. `shown` replaces the number (`'?'`, or `''` for none). Short names.
- **bars**: lying bars for long names, same rows.
- **table**: `head: [...]`, `rows: [[...]]`; a cell is text or `{ s, color, fill }`. Truth tables, matrices, grids.
- **net**: `nodes: { A: [x, y, text, color] }`, `edges: [['A', 'B', { label, color, arrow, width, dash, bend }]]`. Text of one or two letters goes inside the node, longer text beside it, `''` gives a dot. y points up.
- **venn**: `sets: ['A', 'B']` or three, `in: { a, b, c, ab, ac, bc, abc, none }`, `shade: ['ab']`.
- **dots**: counted things, `groups: [[count, color, name, hollow]]`, `cols` per row, `split: true` starts each group on a new row. At most 400.

Labels place themselves where they cover the least. If one lands badly, change `at`, shorten it, or drop it.

## Check

`node qa/pictures.test.js --realm <id>` draws every picture at all 21 settings, before and after the check. It fails on an error, NaN, text outside the frame, texts covering each other, a long or missing `say`, the answer shown too early, a check that changes nothing, or a picture that ignores the slider. Passing does not mean it looks right, so look:

```bash
node qa/pictures.test.js --realm calc1 --sheet out.svg --from 0 --t 2 && /opt/anaconda3/bin/rsvg-convert out.svg -o out.png
```

A sheet shows 12 missions (`--from 0`, `12`, `24`, `36`) at slider `--t`, before and after. Look at `--t 2`, `-7` and `9`.

## Problem pictures

The question card shows a picture of that very question, with the numbers its generator drew. It is registered beside the slider pictures, in the same `game/pictures/<pack id>.js`:

```js
P.registerProblem('calc1', { q01: (p, q) => spec });
```

- `p`: the params object that `MISSION_GEN[id].build` received (`game/realms/<id>/gen-*.js`). For the authored mission it is `MISSION_GEN[id].canonical`. Do not change it.
- `q`: the built mission (`prompt`, `answer`, ...), for a derived number you need to place a shape. Never print an answer.
- Returns an ordinary spec (same types as above). `null`, an error, a missing `say` or NaN in the drawing means no problem picture: the card falls back to the slider picture with the note "A picture of the idea, with other numbers". That is a safety net for the page; the test counts it as a failure.
- A practice mission (`q01b`) keeps the slider picture of its concept unless a problem picture is registered under its own id. An unsolved challenge mission shows no picture at all.

### Rules

1. Show only numbers the prompt gives. Write `?` for every unknown the question asks for. A question may have several answer fields: check each one.
2. Never place an unknown at its true position against a labelled scale. Leave the numbers off that axis (`yticks: []`), or name only the given places (`xticks: [[2, 't = 2']]`).
3. Never draw the unknown as things the player can count (dots, cells, columns, ticks).
4. Never show an intermediate result that is one step from an answer.
5. `say`: one plain sentence, at most 110 characters. On a phone only screen readers get it, so the picture must make sense without it.
6. On a phone the picture is at most 150 px high. Keep it wide and low (about 340 by 200), with three to five parts and short labels.

### One drawing, two callers

Move the drawing into one function per mission that takes plain numbers. The slider picture calls it with the numbers of `t`, the problem picture with the numbers of `p`:

```js
const climb = ({ a, b, from, to, slope, say, ...o }) => ({ type: 'plot', ...o, items: [...], say });
P.register('calc1', { q01: (t, v, on) => climb({ a: 3, b: 10, from: 2, to: 4 + m(t, 7), slope: on ? `slope ${n(v[0])}` : 'slope ?', ... }) });
P.registerProblem('calc1', { q01: ({ a, b, t1, t2 }) => climb({ a, b, from: t1, to: t2, slope: 'slope ?', yticks: [], ... }) });
```

Worked example: `q01` and `q02` in `game/pictures/calc1.js`. The slider pictures must stay byte-identical: run `node tools/pictures-digest.js --realm <id>` before and after; the line must not change.

### Check

`node qa/problem-pictures.test.js --realm <id>` draws every problem picture with the canonical params and 40 drawn ones. It fails on an error, `null`, NaN, text outside the frame, texts covering each other, a long `say`, an answer written anywhere in the picture or `say` (axis numbers and table cells included) unless the prompt has that number too, and pictures that ignore the params. It cannot see rules 2 to 4, so look at the pictures beside their questions:

```bash
node qa/problem-pictures.test.js --realm calc1 --sheet out.svg --from 0 --roll 3 && /opt/anaconda3/bin/rsvg-convert out.svg -o out.png
```

A sheet shows 8 missions (`--from 0`, `8`, `16`, ...) with the start of the prompt, the answers and the picture. `--roll 0` is the authored question, `1` to `40` the drawn ones. The test also lists the missions still without a problem picture; that does not fail it.
