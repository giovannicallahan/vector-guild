/* Collects every player-visible string of The First Expedition from the running code (Machine, Story.view, Story.feedback,
   Session refusals) plus the fixed strings of the page. Usage: node qa/genesis-story-copy.js  (writes
   docs/genesis/audits/M8-story-strings.json). require()d, it only returns { strings, wrong }. No browser, no network. */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), game = path.join(root, 'game/genesis');
const X = require(game + '/expedition'), Story = require(game + '/host/story.js'), Session = require(game + '/host/session.js'), core = require(game + '/core');
const { Machine: M, Cases, Ranks } = X;

function collect() {
  const strings = new Map(), wrong = [];
  let path_ = 'fixed';
  function add(text, meta) {
    if (typeof text !== 'string' || !text.trim()) return;
    let e = strings.get(text);
    if (!e) strings.set(text, e = { text, kinds: [], file: meta.file, step: meta.step || null, op: meta.op || null, path: path_, reachable: false, src: null });
    if (e.kinds.indexOf(meta.kind) < 0) e.kinds.push(meta.kind);
    if (meta.reachable !== false) e.reachable = true;
  }
  const ctx = (s, o) => Object.assign({ mission: s, Machine: M, ui: {}, scene: 'bridge', route: null, wet: false, free: false }, o);

  /* Everything a view offers, including the messages its send buttons give for unfinished choices. */
  function snap(s, o, reachable) {
    const c = ctx(s, o), v = Story.view(c), step = v.step || v.beat, meta = kind => ({ file: 'host/story.js view', step, kind, reachable });
    add(v.title, meta('title')); add(v.text, meta('objective'));
    if (v.left) add(v.title + ' · ' + v.left + (v.left === 1 ? ' step left' : ' steps left') + (v.rank ? ' · ' + v.rank : ''), meta('header'));
    add(v.rank, meta('rank'));
    for (const sec of v.sections) {
      add(sec.heading, meta('heading')); add(sec.note, meta('note'));
      for (const ct of sec.controls) {
        if (ct.kind === 'text') add(ct.text, meta('reading'));
        else add(ct.label, meta(ct.kind === 'do' || ct.kind === 'send' ? 'button' : 'label'));
        if (ct.options) ct.options.forEach(op => add(op.label, meta('option')));
        if (ct.kind === 'step') [ct.min, ct.initial === undefined ? ct.min : ct.initial, ct.max].forEach(n => add(ct.label + ': ' + n + ' ' + (ct.unit || ''), meta('stepper')));
        if (ct.kind === 'send') unfinished(sec, ct, step, reachable);
      }
    }
    return v;
  }
  function unfinished(sec, send, step, reachable) {
    const ui = {}, say = () => { const a = send.build(ui); if (a.error) add(a.error, { file: 'host/story.js send', step, op: send.label, kind: 'refusal', reachable }); };
    say();
    for (const c of sec.controls) if (c.kind === 'pick') { ui[c.key] = c.multi ? [c.options[0] && c.options[0].value].filter(x => x !== undefined) : c.options[0] && c.options[0].value; say(); }
  }
  /* One operation. tag: 'wrong' marks a wrong try whose feedback must not give the answer. */
  function act(s, action, tag, extra) {
    const r = M.act(s, action), said = Story.feedback(action, r), step = M.objective(s).step || s.beat;
    const bad = !r.ok, meta = { file: bad ? 'expedition (' + action.op + ')' : 'host/story.js feedback', step, op: action.op, kind: bad ? 'refusal' : tag || 'feedback', reachable: !(extra && extra.raw) };
    add(said, meta);
    if (tag === 'wrong') wrong.push(Object.assign({ text: said, op: action.op, step }, extra));
    return Object.assign(r, { said, next: r.ok ? r.state : s });
  }
  const must = (s, action) => { const r = act(s, action); if (!r.ok) throw new Error(path_ + ' ' + action.op + ' refused: ' + r.reason); return r.next; };
  const unit = p => ({ n: p });

  /* Each wrong answer and each poor citation for a set of claims. `op(claims)` builds the operation. */
  function wrongClaims(s, options, good, seen, op) {
    for (const key in good) {
      for (const answer of options[key] || []) if (answer !== good[key].answer) act(s, op({ ...good, [key]: { answer, evidence: good[key].evidence } }), 'wrong', { key, right: good[key].answer });
      for (const e of seen) if (good[key].evidence.indexOf(e) < 0) act(s, op({ ...good, [key]: { answer: good[key].answer, evidence: [e] } }), 'wrong', { key, right: good[key].answer });
      for (const e of seen) if (good[key].evidence.indexOf(e) < 0) act(s, op({ ...good, [key]: { answer: good[key].answer, evidence: good[key].evidence.concat(e) } }), 'wrong', { key, right: good[key].answer });
    }
    const first = Object.keys(good)[0];
    act(s, op({ ...good, [first]: { answer: good[first].answer, evidence: [] } }));
    act(s, op({ ...good, [first]: { answer: good[first].answer, evidence: ['not-taken'] } }), null, { raw: true });
    act(s, op({}), null, { raw: true });
  }

  /* An open case: views, readings, all three hints, wrong answers, then the worked solution. */
  function playCase(s, deep, reachable) {
    const extra = reachable === false ? { raw: true } : undefined;
    const a = () => s.ranks.active, T = Cases.TOPICS[a().topic], topic = a().topic, c = Ranks._case(s.ranks, s.seed), w = T.solve(c);
    snap(s, null, reachable);
    for (const level of [1, 2, 3]) act(s, { op: 'case.help', level }, null, extra);
    const step = (action, tag, x) => { const r = act(s, action, tag, x || extra); if (r.ok) s = r.next; return r; };
    if (topic === 'technician') {
      step({ op: 'case.submit', answer: { claims: {} } });
      for (const steps of [['stand'], ['desalinate'], ['filter'], ['desalinate', 'filter']]) if (deep) {
        const keep = s, r = step({ op: 'case.run', setup: { steps, tempC: 25 } });
        if (r.ok) { for (const id of T.instruments(c, a().runs)) step({ op: 'case.observe', id, record: true }); snap(s, null, reachable); const spec = T.spec(c, a().runs), good = {}; for (const k in spec) good[k] = { answer: spec[k].right[0], evidence: spec[k].needs[0] }; step({ op: 'case.submit', answer: { claims: good } }); }
        s = keep;
      }
    }
    if (topic === 'investigator' && deep) {
      step({ op: 'case.observe', id: 'nothing' }, null, { raw: true });
      step({ op: 'case.submit', answer: { candidates: w.answer.candidates, against: w.answer.against } }, null, extra);
    }
    if (topic === 'steward') { step({ op: 'case.submit', answer: {} }); }
    w.runs.forEach(setup => step({ op: 'case.run', setup }));
    const run = a().runs[a().runs.length - 1];
    if (topic === 'technician' && deep && run) {
      const keep = s; step({ op: 'case.run', setup: { steps: run.steps, tempC: 35 } }); T.instruments(c, a().runs).forEach(id => step({ op: 'case.observe', id, record: true }));
      const spec = T.spec(c, a().runs), good = {}; for (const k in spec) good[k] = { answer: spec[k].right[0], evidence: spec[k].needs[0] }; step({ op: 'case.submit', answer: { claims: good } }, 'wrong', { key: 'temperature', right: null }); s = keep;
    }
    if (deep) snap(s, null, reachable); /* before the readings */
    w.observed.forEach(id => step({ op: 'case.observe', id, record: true }));
    snap(s, null, reachable);
    for (const level of [1, 2]) act(s, { op: 'case.help', level }, null, extra);
    if (deep && w.answer.claims) {
      const options = Cases.TOPICS[topic].view(c).claims || T.spec(c, a().runs);
      const opts = {}; for (const k in options) opts[k] = options[k].options || options[k];
      wrongClaims(s, opts, w.answer.claims, a().observed, claims => ({ op: 'case.submit', answer: Object.assign({}, w.answer, { claims }) }));
    }
    if (deep && topic === 'investigator') {
      const all = c.causes, sub = (answer, x) => act(s, { op: 'case.submit', answer }, 'wrong', { key: x, right: c.cause });
      sub({ candidates: all, against: {} }, 'all causes'); sub({ candidates: all.filter(x => x !== c.cause).slice(0, 1), against: {} }, 'no links');
      for (const cause of all) { const against = {}; all.filter(x => x !== cause).forEach(x => against[x] = w.answer.against[x] || w.observed[0]); sub({ candidates: [cause], against }, cause); for (const id of w.observed) { const ag = {}; all.filter(x => x !== cause).forEach(x => ag[x] = id); sub({ candidates: [cause], against: ag }, cause); } }
      for (const change of Object.keys(Cases.CHANGES)) for (const control of [true, false]) { const r = act(s, { op: 'case.run', setup: { change, control } }); if (r.ok) act(r.next, { op: 'case.submit', answer: w.answer }, 'wrong', { key: change, right: c.cause }); }
      /* A row of runs, then three changes, to reach the guided-recovery note. */
      let t = s; for (const change of ['more-water', 'refill-only', 'none', ...w.runs.map(r => r.change)]) { const r = act(t, { op: 'case.run', setup: { change, control: true } }); if (r.ok) t = r.next; }
      act(t, { op: 'case.submit', answer: w.answer }); act(s, { op: 'case.clearRuns' });
    }
    /* Three wrong tries, set aside, then ask for a fresh case. */
    if (deep && w.answer.claims && !a().story) {
      let t = s; const k = Object.keys(w.answer.claims)[0], opts = T.view(c).claims ? T.view(c).claims[k] : [];
      const bad = opts.find(o => o !== w.answer.claims[k].answer);
      for (let i = 0; i < 3; i++) t = act(t, { op: 'case.submit', answer: Object.assign({}, w.answer, { claims: { ...w.answer.claims, [k]: { answer: bad, evidence: w.answer.claims[k].evidence } } }) }, 'wrong', { key: k, right: w.answer.claims[k].answer }).next;
      const aside = act(t, { op: 'case.setAside' }).next; act(aside, { op: 'case.open', topic }); act(aside, { op: 'case.open', topic }, null, { raw: true });
    }
    act(s, { op: 'case.open', topic: topic === 'observer' ? 'technician' : 'observer' }, null, extra);
    const r = step({ op: 'case.submit', answer: w.answer });
    if (!r.ok || !r.resolved) { if (reachable !== false) throw new Error(topic + ' not resolved: ' + r.said); }
    return s;
  }

  const paths = [['basin', 'observatory'], ['basin', 'greenhouse'], ['ridge', 'observatory'], ['ridge', 'greenhouse']];
  paths.forEach(([site, module], p) => {
    path_ = site + '+' + module;
    const deep = p === 0, other = module === 'observatory' ? 'greenhouse' : 'observatory';
    let s = M.create({ seed: 847291 + p });
    snap(s); act(s, { op: 'power.apply', on: ['radio'] }, null, { raw: true }); act(s, { op: 'beat.complete' }, null, { raw: true }); act(s, { op: 'sky.observe', record: 'ship' }, null, { raw: true });
    s = must(s, { op: 'breaker.on' }); snap(s);
    act(s, { op: 'power.apply', on: ['radio', 'droneBay', 'telescope'] }); act(s, { op: 'power.apply', on: [] }); act(s, { op: 'power.apply', on: ['radio'] });
    s = must(s, { op: 'power.apply', on: ['telescope'] }); s = must(s, { op: 'power.apply', on: ['radio', 'droneBay'] });
    for (const stripe of M.STRIPES) s = must(s, { op: 'stripe.choose', stripe }); snap(s); s = must(s, { op: 'beat.complete' }); snap(s);
    act(s, { op: 'recorder.clip' }, null, { raw: true });
    for (const u of [[0, 0], [1.5, 0], [-1, 0], [3, 0]]) act(s, { op: 'rescue.fire', u }, 'wrong', { key: 'axis', right: '2 m/s' });
    act(s, { op: 'rescue.fire', u: [3, 3] }); s = must(s, { op: 'rescue.fire', u: [2, 0] }); snap(s);
    for (const u of [[1.5, 0.5], [2, 1], [3, 0], [2.5, 0.5]]) act(s, { op: 'rescue.fire', u }, 'wrong', { key: 'plane', right: '2.5' });
    s = must(s, { op: 'rescue.fire', u: [2.5, 1] }); snap(s); act(s, { op: 'rescue.fire', u: [0, 0] }, null, { raw: true });
    act(s, { op: 'power.apply', on: ['radio'] }, null, { raw: true }); s = must(s, { op: 'recorder.clip' }); snap(s); s = must(s, { op: 'beat.complete' });
    snap(s); act(s, { op: 'sky.observe', record: 'ship' }, null, { raw: true }); act(s, { op: 'recon.pass' }, null, { raw: true });
    s = must(s, { op: 'kite.recall' }); act(s, { op: 'kite.recall' }, null, { raw: true }); s = must(s, { op: 'power.apply', on: ['radio', 'telescope'] }); snap(s);
    for (const record of ['dropout', 'ship', 'vale']) s = must(s, { op: 'sky.observe', record }); snap(s);
    for (const k of [0.05, 0.1, 0.15, 0.5]) act(s, { op: 'sky.silhouette', k }); s = must(s, { op: 'sky.silhouette', k: 0.1 }); snap(s);
    const sky = { gap: { answer: 'sensor fault', evidence: ['dropout', 'vale'] }, dips: { answer: 'something crosses the star', evidence: ['ship', 'vale'] }, 'half-radius': { answer: 'a quarter of the missing light', evidence: ['silhouette'] } };
    wrongClaims(s, M.claims.sky, sky, ['ship', 'vale', 'dropout', 'silhouette'], claims => ({ op: 'sky.explain', claims }));
    s = must(s, { op: 'sky.explain', claims: sky }); snap(s); act(s, { op: 'sky.fit', which: 'second', k: 0.3 }, null, { raw: true });
    for (const k of [0.05, 0.1, 0.4]) act(s, { op: 'sky.fit', which: 'first', k }, 'wrong', { key: 'first', right: '0.2' }); s = must(s, { op: 'sky.fit', which: 'first', k: 0.2 }); snap(s);
    for (const k of [0.09, 0.5]) act(s, { op: 'sky.fit', which: 'second', k }, 'wrong', { key: 'second', right: '0.3' }); s = must(s, { op: 'sky.fit', which: 'second', k: 0.3 }); snap(s);
    act(s, { op: 'sky.claim', claim: 'confirmed' }, 'wrong', { key: 'claim', right: 'candidate' }); act(s, { op: 'sky.claim', claim: 'need-more' });
    s = must(s, { op: 'sky.claim', claim: 'candidate' }); snap(s); s = must(s, { op: 'recon.pass' }); act(s, { op: 'recon.pass' }, null, { raw: true }); snap(s);
    s = must(s, { op: 'planet.name', name: 'Pelara' }); snap(s); s = must(s, { op: 'beat.complete' });
    snap(s); snap(s, { free: true }); s = must(s, { op: 'site.choose', site }); snap(s); s = must(s, { op: 'beat.complete' });
    snap(s); snap(s, { scene: 'surface' }); snap(s, { free: true });
    act(s, { op: 'landing.report', n: M.COAST.n, safe: false }, null, { raw: true }); s = must(s, { op: 'landing.report', n: M.COAST.n, safe: true }); snap(s); s = must(s, { op: 'beat.complete' });
    const route = M.route(s, M.COAST.n); snap(s, { scene: 'surface', route });
    act(s, { op: 'station.arrive', ...unit(M.COAST.n) }, null, { raw: true }); act(s, { op: 'shelter.deploy' }, null, { raw: true }); act(s, { op: 'hose.set', connected: true }, null, { raw: true });
    act(s, { op: 'case.open', topic: 'observer', story: true }, null, { raw: true });
    s = must(s, { op: 'station.skip' }); snap(s); act(s, { op: 'site.choose', site }, null, { raw: true }); s = must(s, { op: 'shelter.deploy' }); snap(s); act(s, { op: 'site.choose', site: site === 'ridge' ? 'basin' : 'ridge' }, null, { raw: true });
    act(s, { op: 'bay.set', key: 'water', value: 'clear' }, null, { raw: true }); act(s, { op: 'bay.run' }, null, { raw: true }); act(s, { op: 'bay.inspect' }, null, { raw: true }); act(s, { op: 'module.choose', module }, null, { raw: true });
    s = must(s, { op: 'hose.set', connected: true }); snap(s); snap(s, { scene: 'surface', route });
    act(s, { op: 'sample.take', which: 'clear', wet: false, n: M.STATIONS[site].n }); act(s, { op: 'sample.take', which: 'cloudy', wet: false });
    s = must(s, { op: 'sample.take', which: 'clear', wet: true }); snap(s, { scene: 'surface', wet: true, route }); s = must(s, { op: 'sample.take', which: 'cloudy', wet: true });
    for (const topic of ['observer', 'technician', 'investigator']) { snap(s); s = must(s, { op: 'case.open', topic, story: true }); s = playCase(s, deep, true); }
    act(s, { op: 'case.open', topic: 'observer', story: true }, null, { raw: true });
    snap(s);
    act(s, { op: 'air.explain', claims: {} }); for (const span of ['day', 'night', 'full', 'scale']) s = must(s, { op: 'air.observe', span }); snap(s);
    const air = { respires: { answer: 'day and night', evidence: ['night', 'full'] }, viable: { answer: 'a full day and night', evidence: ['full'] }, crew: { answer: 'no', evidence: ['scale'] } };
    wrongClaims(s, M.claims.air, air, ['day', 'night', 'full', 'scale'], claims => ({ op: 'air.explain', claims }));
    s = must(s, { op: 'air.explain', claims: air }); snap(s);
    act(s, { op: 'bay.inspect' });
    for (const water of ['cloudy', 'filtered', 'treated']) for (const drain of ['open', 'closed']) for (const connected of [true, false]) for (const lampHours of [0, 4, 12]) {
      let t = must(s, { op: 'bay.set', key: 'water', value: water }); t = must(t, { op: 'bay.set', key: 'drain', value: drain }); t = must(t, { op: 'hose.set', connected }); t = must(t, { op: 'bay.set', key: 'lampHours', value: lampHours });
      snap(t); const r = act(t, { op: 'bay.run' }); if (r.ok) { snap(r.next); act(r.next, { op: 'bay.inspect' }); }
    }
    let good = null;
    for (const lampHours of [4, 8, 0, 12]) for (const water of ['treated', 'cloudy']) if (!good) { let t = must(s, { op: 'bay.set', key: 'water', value: water }); t = must(t, { op: 'bay.set', key: 'lampHours', value: lampHours }); t = must(t, { op: 'bay.run' }); if (M.act(t, { op: 'bay.inspect' }).ok) good = t; }
    if (!good) throw new Error('no viable bay at ' + site);
    s = must(good, { op: 'bay.inspect' }); act(s, { op: 'bay.inspect' }); snap(s); s = must(s, { op: 'module.choose', module }); act(s, { op: 'module.choose', module: other }, null, { raw: true }); snap(s); s = must(s, { op: 'beat.complete' });
    snap(s); act(s, { op: 'signal.archive' }, null, { raw: true }); act(s, { op: 'signal.isolate', method: 'louder' }, 'wrong', { key: 'method', right: null });
    act(s, { op: 'signal.isolate', method: other === 'observatory' ? 'direction' : 'reference' }, 'wrong', { key: 'method', right: null });
    s = must(s, { op: 'signal.isolate', method: module === 'observatory' ? 'direction' : 'reference' }); snap(s); act(s, { op: 'signal.reply', slot: 4 }, null, { raw: true });
    s = must(s, { op: 'signal.archive' }); snap(s); for (const slot of [1, 2, 3]) act(s, { op: 'signal.reply', slot }, 'wrong', { key: 'slot', right: 'slot 4' });
    act(s, { op: 'signal.test', pattern: [1, 0, 0, 1] }, null, { raw: true }); s = must(s, { op: 'signal.reply', slot: 4 }); snap(s);
    act(s, { op: 'arrival.check' }, null, { raw: true }); act(s, { op: 'signal.test', pattern: [1, 1, 1, 0] }); act(s, { op: 'signal.test', pattern: [0, 0, 0, 0] });
    s = must(s, { op: 'signal.test', pattern: [1, 0, 1, 1] }); snap(s); s = must(s, { op: 'arrival.check' }); snap(s); s = must(s, { op: 'beat.complete' });
    snap(s); act(s, { op: 'dock.focus', lamp: 'beacon' }, null, { raw: true }); s = must(s, { op: 'cross' }); snap(s); act(s, { op: 'dock.inspect' });
    for (const lamp of ['beacon', 'service']) s = must(s, { op: 'dock.focus', lamp }); snap(s); s = must(s, { op: 'dock.inspect' }); snap(s); s = must(s, { op: 'beat.complete' });
    snap(s); snap(s, { route }); s = must(s, { op: 'home' }); snap(s); s = must(s, { op: 'beat.complete' }); snap(s); act(s, { op: 'beat.complete' }, null, { raw: true });
    /* Fresh rank cases, enough in a row to earn ranks and meet different samples. */
    for (let n = 0; n < (deep ? 6 : 2); n++) for (const topic of ['observer', 'technician', 'investigator']) { s = must(s, { op: 'case.open', topic }); s = playCase(s, deep && n < 2, true); snap(s); }
    /* Defined in the expedition, offered by no button: kept apart as not reachable. */
    if (deep) for (const topic of ['researcher', 'steward', 'signal']) {
      const r = M.act(s, { op: 'case.open', topic }); if (!r.ok) continue;
      let t = r.state; snap(t, null, false);
      try { t = playCase(t, false, false); } catch (e) { /* a latent case may need more than its buttons */ }
    }
  });

  /* Refusals and replies that only the host gives. */
  path_ = 'host';
  const map = new Map(), storage = { getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k) };
  const s = Session.create({ core, storage, expedition: X, missionSeed: 847291 }); s.start();
  const host = (r, op) => r && !r.ok && add(r.reason, { file: 'host/session.js', op, kind: 'refusal' });
  host(s.go('dock'), 'dock early'); host(s.go('surface'), 'surface from orbit'); host(s.go('orbit'), 'orbit'); host(s.go('descent'), 'descent early'); host(s.go('dock'), 'dock from orbit');
  host(s.land(), 'land'); host(s.climb(), 'climb'); host(s.around(), 'around'); host(s.track(), 'track');
  { const r = s.sample('clear'); add(Story.feedback({ op: 'sample.take' }, r), { file: 'host/session.js', op: 'sample aboard', kind: 'refusal' }); }
  add('Free exploration. The story waits for you.', { file: 'host/panel.js', kind: 'feedback' }); add('Back on the story’s route.', { file: 'host/panel.js', kind: 'feedback' });
  add('Less', { file: 'host/panel.js', kind: 'button' }); add('More', { file: 'host/panel.js', kind: 'button' });
  host(s.go('nowhere'), 'no route');

  /* Fixed strings. */
  path_ = 'fixed';
  const html = fs.readFileSync(game + '/index.html', 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
  for (const m of html.matchAll(/>([^<>]+)</g)) add(m[1].replace(/\s+/g, ' ').trim(), { file: 'index.html', kind: 'fixed' });
  for (const m of html.matchAll(/(?:aria-label|title|alt)="([^"]+)"/g)) add(m[1], { file: 'index.html', kind: 'fixed' });
  for (const file of ['launch.js', 'session.js', 'checkpoint.js']) {
    const code = fs.readFileSync(game + '/host/' + file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of code.matchAll(/'((?:\\.|[^'\\\n])*)'/g)) {
      const t = m[1].replace(/\\'/g, "'");
      if (/^[A-Z?][^<>=\[\]{}]*( |\.$)/.test(t) || (file === 'launch.js' && /^[A-Z][a-z]+$/.test(t))) add(t, { file: 'host/' + file + ' (literal)', kind: 'fixed' });
    }
  }

  /* Best-effort source line: the first line holding the longest number-free piece of the string. */
  const files = ['host/story.js', 'host/panel.js', 'host/launch.js', 'host/session.js', 'host/checkpoint.js', 'index.html'].concat(fs.readdirSync(game + '/expedition').filter(f => f.endsWith('.js')).map(f => 'expedition/' + f));
  const src = files.map(f => [f, fs.readFileSync(path.join(game, f), 'utf8').split('\n').map(l => l.replace(/\\'/g, "'"))]);
  for (const e of strings.values()) {
    const bits = [e.text].concat(e.text.split(/(?<=[.?!:]) |\d+(?:\.\d+)?/)).map(x => x.trim()).filter(x => x.length >= 4).sort((a, b) => b.length - a.length);
    for (const bit of bits) { for (const [f, lines] of src) { const i = lines.findIndex(l => l.indexOf(bit) >= 0 && !/^\s*(\/\*|\*)/.test(l)); if (i >= 0) { e.src = f + ':' + (i + 1); break; } } if (e.src) break; }
  }
  return { strings: [...strings.values()], wrong };
}
module.exports = { collect };
if (require.main === module) {
  const out = collect(), to = path.join(root, 'docs/genesis/audits/M8-story-strings.json');
  fs.writeFileSync(to, '{"count":' + out.strings.length + ',"wrongTries":' + out.wrong.length + ',"strings":[\n' + out.strings.map(x => JSON.stringify(x)).join(',\n') + '\n]}\n');
  console.log(out.strings.length + ' strings, ' + out.strings.filter(x => x.reachable).length + ' reachable, ' + out.wrong.length + ' wrong tries -> ' + to);
}
