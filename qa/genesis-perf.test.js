/* The pure parts of qa/genesis-perf.js: percentiles, summary, budget check, compare, run lists. No Chrome.
   Usage: node qa/genesis-perf.test.js */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const P = require('./genesis-perf.js');
const ok = name => console.log('ok   ' + name);

const hundred = Array.from({ length: 100 }, (_, i) => i + 1);
assert.equal(P.percentile(hundred, .5), 51); assert.equal(P.percentile(hundred, .95), 96); assert.equal(P.percentile(hundred, 1), 100); assert.equal(P.percentile([], .5), null);
assert.deepEqual(P.stats([3, 1, 2, NaN, null]), { n: 3, p50: 2, p95: 3, p99: 3, max: 3 }); ok('percentiles sort, skip non-numbers and use the same rank as the host browser test');

const raw = { seconds: 2, intervals: [16, 17, 50], cpu: [1, 2, 3], gpu: [], calls: [5, 9], triangles: [10, 20], bufferBytes: 2 * 1048576, textureBytes: 1048576, terrainBytes: 0, heapEnd: 1048576, heapPeak: 3 * 1048576, longTasks: [60, 70], programs: 4 };
const s = P.summarize(raw);
assert.equal(s.over33, 1); assert.equal(s.calls, 9); assert.equal(s.triangles, 20); assert.equal(s.bufferMB, 2); assert.equal(s.heapPeakMB, 3); assert.equal(s.longTasks, 2); assert.equal(s.longTaskMs, 130); assert.equal(s.gpu.p95, null); ok('a summary takes peaks and counts slow frames');

const result = (calls, p95, throttle = 1) => ({ key: 'a cpu' + throttle + 'x', throttle, scenarios: { walk: Object.assign(P.summarize(Object.assign({}, raw, { calls: [calls] })), { frame: { p95, p99: p95 } }) } });
const budget = { limits: { calls: 100 }, throttle: { 1: { frameP95: 17.5 }, 4: { frameP95: 34 } } };
assert.deepEqual(P.checkBudget([result(100, 17)], budget), []);
assert.deepEqual(P.checkBudget([result(101, 30)], budget).map(x => x.metric).sort(), ['calls', 'frameP95']);
assert.deepEqual(P.checkBudget([result(50, 30, 4)], budget), []);
assert.equal(P.checkBudget([result(50, 90, 6)], budget).length, 0, 'a rate with no ceiling is report only');
assert.equal(P.checkBudget([{ key: 'k', throttle: 1, scenarios: { walk: { error: 'boom' } } }], budget)[0].metric, 'error'); ok('the budget check reads ceilings by throttle rate and fails a broken scenario');

const rows = P.compare({ results: [result(50, 16)] }, { results: [result(70, 16)] }, { calls: 10 });
const calls = rows.find(r => r.metric === 'calls');
assert.equal(calls.delta, 20); assert.equal(calls.over, true); assert.equal(rows.find(r => r.metric === 'frameP95').over, false);
assert.equal(P.compare({ results: [result(50, 16)] }, { results: [result(60, 16)] }, { calls: 10 }).some(r => r.over), false);
assert.deepEqual(P.compare({ results: [] }, { results: [result(1, 1)] }), []); ok('compare matches by setting and flags a rise above the allowance');

assert.deepEqual(P.parseRuns({ size: '390x844,740x320', dpr: '2', throttle: '1,4' }).map(P.keyOf), ['390x844@2 cpu1x', '390x844@2 cpu4x', '740x320@2 cpu1x', '740x320@2 cpu4x']);
assert.deepEqual(P.parseRuns({ runs: '1280x800@1x6' }), [{ width: 1280, height: 800, dpr: 1, throttle: 6 }]);
assert.throws(() => P.parseRuns({ runs: 'x' })); assert.throws(() => P.parseArgs(['nope'])); assert.deepEqual(P.parseArgs(['--profile', '--page=a?x=1']), { profile: true, page: 'a?x=1' });
assert.match(P.pageURL(), /^file:.*index\.html\?traverse$/); ok('run lists and arguments');

const d = P.digest({ nodes: [{ id: 1, callFrame: { functionName: '(root)', url: '', lineNumber: -1 }, children: [2] }, { id: 2, callFrame: { functionName: 'pump', url: 'file:///x/patches.js', lineNumber: 4 }, children: [3] }, { id: 3, callFrame: { functionName: 'generatePatch', url: 'file:///x/patches.js', lineNumber: 1 } }], samples: [3, 2], timeDeltas: [2000, 1000] });
assert.equal(d.inclusive.pump, 3); assert.equal(d.inclusive.generatePatch, 2); assert.equal(d.self['generatePatch patches.js:2'], 2); ok('a CPU profile adds up to self and inclusive time');

assert.deepEqual(P.allowanceOverrun({ headroom: { calls: 10 }, features: { a: { calls: 6 }, b: { calls: 6 } } }), [{ metric: 'calls', total: 12, headroom: 10 }]);
const file = path.join(__dirname, 'genesis-perf-budget.json');
if (fs.existsSync(file)) { const real = JSON.parse(fs.readFileSync(file, 'utf8')); assert.deepEqual(P.allowanceOverrun(real), []); for (const f of Object.values(real.features)) for (const v of Object.values(f)) assert.ok(v >= 0, 'no negative allowance'); ok('the feature allowances in genesis-perf-budget.json fit inside its headroom'); }
