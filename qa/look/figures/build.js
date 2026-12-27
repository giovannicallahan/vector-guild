/* Plays the First Expedition with the Machine and writes every panel figure into gallery.html.
   Usage: node qa/look/figures/build.js      walk() is also used by qa/genesis-figures.test.js. */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const game = path.join(__dirname, '../../../game/genesis'), X = require(game + '/expedition'), Figures = require(game + '/host/figures.js'), Story = require(game + '/host/story.js');
const { Machine, Cases, Ranks } = X;
const claim = (answer, ...evidence) => ({ answer, evidence });

/* see(name, mission, ui) is called at every state worth looking at. */
function walk(see, o) {
  const site = (o && o.site) || 'basin', module_ = (o && o.module) || 'observatory';
  let m = Machine.create({ seed: 847291 }), ui = {};
  const look = (name, u) => { if (u) Object.assign(ui, u); see(name, m, Object.assign({}, ui)); };
  const act = (op, more) => { const r = Machine.act(m, Object.assign({ op }, more)); if (!r.ok) throw new Error(op + ': ' + r.reason); m = r.state; return r; };
  const next = () => { act('beat.complete'); ui = {}; };
  const fire = (u, name) => { ui.firedStage = m.sims.rescue.stage; ui.ux = u[0]; ui.uy = u[1]; act('rescue.fire', { u }); if (name) look(name); };
  const solve = (topic, story) => {
    act('case.open', story ? { topic, story: true } : { topic }); look(topic + ': no readings');
    const w = Cases.TOPICS[topic].solve(Ranks._case(m.ranks, m.seed));
    w.runs.forEach(setup => act('case.run', { setup })); w.observed.forEach(id => act('case.observe', { id })); look(topic + ': readings');
    act('case.submit', { answer: w.answer });
  };
  look('breaker');
  act('breaker.on'); look('power: nothing on'); look('power: over the limit', { power: ['radio', 'droneBay', 'telescope'] }); look('power: chosen, not set', { power: ['radio', 'droneBay'] });
  act('power.apply', { on: ['radio', 'droneBay'] }); look('go on'); next();
  look('rescue line: before a try');
  fire([1, 0], 'rescue line: miss');
  fire([2, 0]); delete ui.firedStage; look('rescue plane: before a try');
  fire([2, 0], 'rescue plane: miss with the practice speed');
  fire([1.5, 0.5], 'rescue plane: miss');
  fire([-3, 0], 'rescue plane: flew the wrong way');
  fire([2.5, 1], 'rescue plane: contact');
  act('recorder.clip'); next();
  act('kite.recall'); look('recall power', { power: ['radio'] }); act('power.apply', { on: ['radio', 'telescope'] });
  look('records: none read');
  act('sky.observe', { record: 'ship' }); look('records: ship');
  act('sky.observe', { record: 'vale' }); act('sky.observe', { record: 'dropout' });
  look('explain: not crossed', { sil: 0.2 }); act('sky.silhouette', { k: 0.1 }); look('explain: crossed', { sil: 0.1 });
  act('sky.explain', { claims: { gap: claim('sensor fault', 'dropout', 'vale'), dips: claim('something crosses the star', 'ship', 'vale'), 'half-radius': claim('a quarter of the missing light', 'silhouette') } });
  look('fit first: too small', { fit: 0.1 }); look('fit first: too big', { fit: 0.45 }); look('fit first: close', { fit: 0.2 });
  act('sky.fit', { which: 'first', k: 0.2 }); look('fit second', { fit: 0.2 });
  act('sky.fit', { which: 'second', k: 0.3 }); look('claim');
  act('sky.claim', { claim: 'candidate' }); look('recon'); act('recon.pass'); act('planet.name', { name: 'Pelara' }); next();
  act('site.choose', { site }); next();
  act('landing.report', { n: Machine.STATIONS[site].n, safe: true }); next();
  act('station.skip'); act('shelter.deploy'); act('hose.set', { connected: true }); act('hose.set', { connected: false });
  act('sample.take', { which: 'clear', wet: true }); act('sample.take', { which: 'cloudy', wet: true });
  act('hose.set', { connected: true });
  solve('observer', true); solve('technician', true); solve('investigator', true);
  for (const span of ['day', 'night', 'full', 'scale']) act('air.observe', { span });
  act('air.explain', { claims: { respires: claim('day and night', 'night', 'full'), viable: claim('a full day and night', 'full'), crew: claim('no', 'scale') } });
  look('bay: not run');
  act('bay.set', { key: 'water', value: 'cloudy' }); act('bay.set', { key: 'drain', value: 'closed' }); act('hose.set', { connected: false }); act('bay.run'); look('bay: a run that fails');
  act('bay.set', { key: 'water', value: 'treated' }); act('bay.set', { key: 'drain', value: 'open' }); act('hose.set', { connected: true }); act('bay.set', { key: 'lampHours', value: site === 'basin' ? 8 : 4 }); act('bay.run'); look('bay: a run');
  act('bay.inspect'); act('module.choose', { module: module_ }); next();
  act('signal.isolate', { method: module_ === 'observatory' ? 'direction' : 'reference' }); look('signal: archive unread');
  act('signal.archive'); look('signal: reply'); act('signal.reply', { slot: 4 }); look('signal: contact, nothing marked'); look('signal: contact, marked', { pattern: [0, 2] });
  act('signal.test', { pattern: [1, 0, 1, 1] }); look('signal: returned'); act('arrival.check'); next();
  act('cross'); act('dock.focus', { lamp: 'beacon' }); act('dock.focus', { lamp: 'service' }); act('dock.inspect'); look('dock'); next();
  act('home'); next();
  solve('observer', false);
  return m;
}
const context = (m, ui) => { const ctx = { mission: m, Machine, ui, Expedition: X, scene: 'bridge', route: null, wet: false, free: false }; ctx.step = Story.view(ctx).step; return ctx; };
module.exports = { walk, context };

if (require.main === module) {
  const cells = [];
  walk((name, m, ui) => { const f = Figures.forStep(context(m, ui)); if (f) cells.push({ name, f }); });
  const html = '<!doctype html>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>Mission panel figures</title>\n' +
    '<style>body{margin:0;padding:8px;background:#05090b;color:#f2f7f5;font:14px system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start}figure{margin:0;width:272px;padding:12px;border-radius:12px;background:#0b1418}figcaption{margin-bottom:6px;color:#ffbf5e}p{color:#b9ccc7;font-size:12px}</style>\n' +
    cells.map(c => '<figure><figcaption>' + c.name + '</figcaption>' + c.f.svg + '<p>' + c.f.alt.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p></figure>').join('\n') + '\n';
  fs.writeFileSync(path.join(__dirname, 'gallery.html'), html);
  console.log(cells.length + ' figures written to ' + path.join(__dirname, 'gallery.html'));
}
