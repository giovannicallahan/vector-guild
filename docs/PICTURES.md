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
- **draw**: the same items on an empty sheet, equal scales, no axes: shapes, angles, plans, machines. `x`, `y` set the sheet.
- Items of plot and draw, each with `color`, `label`, `dash: true`, `width`:
  `{ fn, from, to, at }` a curve (`at`: the x where its label goes) · `{ area: fn, from, to, base }` shading · `{ pt: [x, y], open }` · `{ seg: [x1, y1, x2, y2], arrow: true | 'both' }` · `{ vline: x }` · `{ hline: y }` · `{ poly: [[x, y], ...], fill }` · `{ rects: [[x1, x2, top, bottom], ...] }` · `{ circle: [x, y, r], fill }` · `{ text: [x, y], label, size }`.
- **line**: a number line. `from`, `to`, `step`, `marks: [{ at, label, open }]`, `hops: [{ from, to, label }]`, `spans: [{ from, to, label }]`.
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
