/* The Steward readings figure: each reserve on its own zero-based scale, with its unit. No browser.
   Usage: node qa/genesis-figures-stores.test.js */
'use strict';
const path = require('node:path'), assert = require('node:assert/strict');
const game = path.join(__dirname, '../game/genesis'), X = require(game + '/expedition'), Figures = require(game + '/host/figures.js');
const { Ranks, Season } = X;
let count = 0; const test = (name, fn) => { fn(); count++; console.log('ok   ' + name); };

const LEFT = 6, RIGHT = 290, TOL = 0.11; // px() rounds to 0.1
const need = r => { assert.ok(r.ok, r.message); return r; };
const bars = svg => [...svg.matchAll(/<line x1="([\d.]+)"[^>]*? x2="([\d.]+)"[^>]*?stroke-width="5"/g)].map(m => { assert.equal(Number(m[1]), LEFT, 'bar starts at zero'); return Number(m[2]) - LEFT; });
const draw = (ranks, seed) => Figures.forStep({ Expedition: X, Machine: X.Machine, mission: { ranks, seed } });
const clean = (f, where) => assert.ok(!/undefined|NaN|Infinity|\[object|null/.test(f.svg + f.alt), where + ': ' + f.alt);
function opened(seed, topic) { return need(Ranks.open(Ranks.create(), seed, topic, { crossed: true })).ranks; }
function read(ranks, seed, ids) { return ids.reduce((r, id) => need(Ranks.observe(r, seed, id)).ranks, ranks); }
function reserves(f, values, where) {
  clean(f, where);
  assert.ok(!/tray|panel/i.test(f.svg + f.alt), where + ': ' + f.alt);
  const w = bars(f.svg), at = {};
  const names = [...f.alt.matchAll(/(Water at the start|Battery at the start|Lowest water|Lowest battery|second habitat, [^:]+): [^ ]+ [^ ]+?\.(?= |$)/g)].map(m => m[1]);
  assert.equal(names.length, w.length, where + ': ' + f.alt);
  names.forEach((n, i) => { at[n] = w[i]; });
  for (const [start, low, unit, a, b] of [['Water at the start', 'Lowest water', 'L', values.water, values.lowWater], ['Battery at the start', 'Lowest battery', 'Wh', values.battery, values.lowBattery]]) {
    assert.ok(f.alt.includes(start + ': ' + a + ' ' + unit + '.') && f.svg.includes('>' + start + '</text>') && f.svg.includes('>' + a + ' ' + unit + '</text>'), where + ': ' + f.alt);
    const max = Math.max(a, b === undefined ? 0 : b);
    assert.ok(Math.abs(at[start] - (RIGHT - LEFT) * a / max) <= TOL, where + ': ' + start + ' ' + at[start]);
    if (b === undefined) continue;
    assert.ok(f.alt.includes(low + ': ' + b + ' ' + unit + '.') && f.svg.includes('>' + low + '</text>'), where + ': ' + f.alt);
    assert.ok(Math.abs(at[low] - (RIGHT - LEFT) * b / max) <= TOL, where + ': ' + low + ' ' + at[low]);
  }
}
const round = x => Math.round(x * 1000) / 1000;
const plans = []; for (const lampHours of Season.LAMP) for (const drip of Object.keys(Season.DRIP)) for (const shade of [false, true]) plans.push({ lampHours, drip, shade });

test('stores and lowest reserves keep their units and one scale each, over many seeds and plans', () => {
  for (let seed = 1; seed <= 200; seed++) {
    let ranks = read(opened(seed, 'steward'), seed, ['forecast']);
    assert.equal(draw(ranks, seed), null, 'a forecast alone has no amount to draw');
    ranks = read(ranks, seed, ['stores']);
    const stored = Ranks.view(ranks, seed).readings[1].values, values = { water: round(stored.water), battery: round(stored.battery) };
    reserves(draw(ranks, seed), values, 'seed ' + seed + ' stores');
    ranks = need(Ranks.run(ranks, seed, plans[seed % plans.length])).ranks;
    ranks = read(ranks, seed, seed % 2 ? ['trace.water', 'trace.battery'] : ['trace.battery', 'trace.water']);
    const low = Ranks.view(ranks, seed).runs[0].result.indicators;
    reserves(draw(ranks, seed), Object.assign({ lowWater: round(low.water), lowBattery: round(low.battery) }, values), 'seed ' + seed + ' plan');
    ranks = read(ranks, seed, ['trace.growth', 'trace.salt']);
    const all = draw(ranks, seed); clean(all, 'seed ' + seed); assert.equal(bars(all.svg).length, 6);
  }
});
test('the two rank-proof fixtures, in either reading order', () => {
  for (const [water, battery, lowWater, lowBattery] of [[4.8, 1060, 2.7, 903.5], [8.8, 910, 8.8, 338]]) {
    const stores = { id: 'stores', label: 'Stores', quantity: 'stores', unit: null, source: 'second habitat', values: { water, waterUnit: 'L', battery, batteryUnit: 'Wh' } };
    const lows = [{ id: 'trace.water', label: 'Lowest water reserve', quantity: 'water', unit: 'L', value: lowWater }, { id: 'trace.battery', label: 'Lowest battery', quantity: 'battery', unit: 'Wh', value: lowBattery }];
    for (const readings of [[stores, ...lows], [...lows, stores]]) {
      const f = Figures.forStep({ Expedition: X, Machine: { caseView: () => ({ readings }) }, mission: { ranks: { active: {} } } });
      reserves(f, { water, battery, lowWater, lowBattery }, water + ' L');
    }
  }
});
test('researcher A and B stay on one shared scale, named as trays or panels', () => {
  for (let seed = 1; seed <= 50; seed++) {
    let ranks = opened(seed, 'researcher');
    ranks = need(Ranks.run(ranks, seed, { equal: [], swap: false })).ranks;
    for (const id of ['check.light', 'check.startWater', 'power', 'first-run']) {
      const one = read(ranks, seed, [id]), g = Ranks.view(one, seed).readings[0], f = draw(one, seed), w = bars(f.svg), kind = id === 'power' ? 'panel' : 'tray';
      clean(f, id); assert.ok(!/tray or panel/.test(f.svg + f.alt));
      for (const k of ['A', 'B']) assert.ok(f.alt.includes(kind + ' ' + k + ', ' + g.label + ': ' + round(g.values[k])), f.alt);
      const max = Math.max(g.values.A, g.values.B) + g.uncertainty;
      ['A', 'B'].forEach((k, i) => assert.ok(Math.abs(w[i] - (RIGHT - LEFT) * g.values[k] / max) <= TOL, id + ' ' + k));
    }
  }
});
console.log('PASS: ' + count + ' genesis stores figure tests.');
