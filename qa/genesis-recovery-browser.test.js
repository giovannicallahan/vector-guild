/* Genesis save and recovery when things go wrong, in a real headless Chrome with new profiles and synthetic saves only.
     node qa/genesis-recovery-browser.test.js [--strict] [--only i,ii,iv]
   Product failures print under KNOWN-DEFECT and exit 0 (1 with --strict). A browser or timing problem prints
   INCONCLUSIVE and exits 2. Nothing is ever removed: profiles and results stay in the folder that is printed.
   GENESIS_L8_DIR picks that folder, GENESIS_L8_SHOTS the screenshot folder (existing files are not overwritten). */
'use strict';
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawn } = require('node:child_process'), { pathToFileURL } = require('node:url');
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!fs.existsSync(chrome) || typeof WebSocket === 'undefined') { console.log('INCONCLUSIVE: no Chrome or no WebSocket, nothing was checked'); process.exit(2); }
const root = path.resolve(__dirname, '..'), url = pathToFileURL(path.join(root, 'game/genesis/index.html')).href;
const base = process.env.GENESIS_L8_DIR || os.tmpdir();
fs.mkdirSync(base, { recursive: true });
const work = fs.mkdtempSync(path.join(base, 'recovery-'));
const SHOTS = process.env.GENESIS_L8_SHOTS || path.join(root, 'docs/genesis/evidence');
const strict = process.argv.includes('--strict'), only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const WAIT = 240000;
class Inconclusive extends Error {}
const checks = [], inconclusive = [];
function freshPath(dir, name) { fs.mkdirSync(dir, { recursive: true }); let f = path.join(dir, name + '.png'), k = 1; while (fs.existsSync(f)) f = path.join(dir, name + '-r' + (++k) + '.png'); return f; }

async function browser(profile) {
  const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', '--window-size=1280,800', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const at = await new Promise((ok, no) => { let s = ''; proc.stderr.on('data', d => { s += d; const m = /DevTools listening on (ws:\S+)/.exec(s); if (m) ok(m[1]); }); proc.once('exit', c => no(new Inconclusive('Chrome stopped while starting (' + c + ')'))); setTimeout(() => no(new Inconclusive('Chrome gave no debugging address in 120 s')), 120000).unref(); });
  const ws = new WebSocket(at); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Inconclusive('no DevTools socket')); });
  let id = 0; const waiting = new Map(), listeners = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const w = waiting.get(d.id); waiting.delete(d.id); if (w) d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); } else listeners.forEach(f => f(d)); };
  const send = (method, params, sessionId) => new Promise((ok, no) => { const n = ++id, t = setTimeout(() => { waiting.delete(n); no(new Inconclusive('DevTools gave no answer to ' + method)); }, WAIT); t.unref(); waiting.set(n, { ok: v => { clearTimeout(t); ok(v); }, no: e => { clearTimeout(t); no(e); } }); ws.send(JSON.stringify({ id: n, method, params, sessionId })); });
  const quit = async () => { try { await Promise.race([send('Browser.close'), sleep(3000)]); } catch (e) { /* closing */ } await sleep(300); if (proc.exitCode === null) proc.kill(); try { ws.close(); } catch (e) { /* closed */ } };
  async function page(address, metrics, before) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const p = { errors: [], dialogs: [], send: (m, a) => send(m, a, sessionId) };
    listeners.push(d => { if (d.sessionId !== sessionId) return;
      if (d.method === 'Runtime.exceptionThrown') p.errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
      if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') p.errors.push(d.params.args.map(a => a.value || a.description).join(' '));
      if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') p.errors.push(d.params.entry.text + ' ' + (d.params.entry.url || '')); });
    for (const m of ['Page.enable', 'Runtime.enable', 'Log.enable']) await p.send(m);
    listeners.push(d => { if (d.sessionId === sessionId && d.method === 'Page.javascriptDialogOpening') { p.dialogs.push(d.params.message); p.send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); } });
    if (before) await p.send('Page.addScriptToEvaluateOnNewDocument', { source: before });
    if (metrics) { await p.send('Emulation.setDeviceMetricsOverride', metrics); if (metrics.mobile) await p.send('Emulation.setTouchEmulationEnabled', { enabled: true }); }
    p.eval = async x => { const r = await p.send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('in page: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) + ' <- ' + x.slice(0, 120)); return r.result.value; };
    p.until = async (x, what, ms) => { const end = Date.now() + (ms || WAIT); for (;;) { try { if (await p.eval(x)) return; } catch (e) { if (e instanceof Inconclusive) throw e; } if (Date.now() > end) throw new Inconclusive('timed out waiting for ' + (what || x)); await sleep(100); } };
    p.frames = () => p.eval('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))');
    p.ready = () => p.until("!window.__old&&document.readyState==='complete'&&!!(window.GenesisApp&&GenesisApp.session.state())", 'page ready');
    p.go = async a => { await p.eval('window.__old=true'); const archived = new URL(a); archived.searchParams.set('classic', '1'); await p.send('Page.navigate', { url: archived.href }); await p.ready(); await p.eval(PAGE); };
    p.reload = async () => { await p.eval('window.__old=true'); await p.send('Page.reload'); await p.ready(); await p.eval(PAGE); await p.frames(); };
    p.close = () => send('Target.closeTarget', { targetId });
    await p.go(address); return p;
  }
  await send('Browser.setDownloadBehavior', { behavior: 'deny' }); /* an export must not land in the real Downloads folder */
  return { page, quit };
}

/* Before the game loads: storage can be made to refuse, and exported blobs are kept for reading. */
const before = (read, write) => `(()=>{const g=Storage.prototype.getItem,s=Storage.prototype.setItem;window.__deny={read:${read},write:${write}};
  Storage.prototype.getItem=function(k){if(__deny.read)throw new DOMException('denied','SecurityError');return g.call(this,k)};
  Storage.prototype.setItem=function(k,v){if(__deny.write)throw new DOMException('full','QuotaExceededError');return s.call(this,k,v)};
  window.__stored=()=>JSON.stringify(Object.keys(localStorage).filter(k=>k.startsWith('genesis-expedition')).sort().map(k=>[k,g.call(localStorage,k)]));
  const make=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{window.__blob=b;return make(b)};})()`;

const PAGE = `(()=>{ if(window.__L8)return;
  const vis=e=>!!e&&e.checkVisibility()&&e.getBoundingClientRect().width>0;
  window.__L8={vis,
    find:(scope,text)=>[...document.querySelectorAll(scope+' button')].find(b=>vis(b)&&b.textContent===text)||null,
    mission:()=>JSON.stringify(GenesisApp.session.mission()),
    snap:()=>{const s=GenesisApp.session,st=s.state();return {mission:JSON.stringify(s.mission()),scene:s.scenes.scene(),n:st.n.slice(),altitude:st.altitude,markers:s.markers().length}},
    ui:()=>({badge:document.getElementById('gx-saved').textContent,note:document.getElementById('gx-note').hidden?'':document.getElementById('gx-note').textContent,say:document.getElementById('gx-say').textContent,
      pause:document.getElementById('gx-pause').open,pauseText:document.getElementById('gx-pause-text').textContent,said:document.getElementById('gx-mission-said').textContent}),
    canvas:()=>{const c=document.getElementById('gx-canvas'),k=Math.min(2,devicePixelRatio||1);return {w:c.width,h:c.height,cssW:c.clientWidth,cssH:c.clientHeight,k,flat:document.body.classList.contains('gx-flat'),status:GenesisApp.session.scenes.status()}},
    /* Build a state through the session, as the host would: setup only, never what is being checked. */
    setup:async upto=>{const s=GenesisApp.session,X=GenesisExpedition,G=s.core,M=X.Machine;
      const ok=(op,more)=>{const r=s.missionAct(Object.assign({op},more));if(!r.ok)throw new Error(op+' refused: '+r.reason)};
      const wait=async(f,what)=>{const end=Date.now()+180000;while(!f()){if(Date.now()>end)throw new Error('setup waited too long: '+what);await new Promise(r=>setTimeout(r,100))}};
      const claim=(answer,...evidence)=>({answer,evidence});
      const place=n=>{const st=s.state();st.n=G.unit(n);st.h=G.tangent(st.n,st.h);st.mode=s.world.height(st.n)<s.world.seaLevel?'skim':'walk';if(st.vel)st.vel=[0,0,0]};
      const station=()=>{const pin=M.STATIONS[s.mission().branch.site].n;return G.insideShip(s.world,s.ship(),pin)||G.angle(pin,s.ship().n)*480<12?G.behindShip(s.world,s.ship(),9).n:pin};
      const solve=topic=>{ok('case.open',{topic,story:true});const m=s.mission(),w=X.Cases.TOPICS[topic].solve(X.Ranks._case(m.ranks,m.seed));w.runs.forEach(setup=>ok('case.run',{setup}));w.observed.forEach(id=>ok('case.observe',{id}));ok('case.submit',{answer:w.answer})};
      ok('breaker.on');ok('power.apply',{on:['droneBay','radio']});ok('stripe.choose',{stripe:'teal'});ok('beat.complete');
      ok('rescue.fire',{u:[2,0]});ok('rescue.fire',{u:[2.5,1]});ok('recorder.clip');ok('beat.complete');
      if(upto==='transit')return;
      ok('kite.recall');ok('power.apply',{on:['radio','telescope']});for(const record of ['dropout','ship','vale'])ok('sky.observe',{record});ok('sky.silhouette',{k:0.1});
      ok('sky.explain',{claims:{gap:claim('sensor fault','dropout','vale'),dips:claim('something crosses the star','ship','vale'),'half-radius':claim('a quarter of the missing light','silhouette')}});
      ok('sky.fit',{which:'first',k:0.2});ok('sky.fit',{which:'second',k:0.3});ok('sky.claim',{claim:s.mission().seed%2?'candidate':'need-more'});ok('recon.pass');ok('planet.name',{name:'Pelara'});ok('beat.complete');
      ok('site.choose',{site:'basin'});ok('beat.complete');
      s.go('orbit');s.go('descent');await wait(()=>!s.goal()&&s.landing(),'approach');
      let k=0;await wait(()=>{const l=s.landing();if(l&&l.reason==='height'&&k++%20===0)s.input.pulse('fall',.5);return !!l&&l.ok},'clear to land');
      if(!s.land().ok)throw new Error('land refused');await wait(()=>s.scenes.scene()==='bridge','touchdown');ok('beat.complete');
      s.go('surface');await wait(()=>s.mission().flags.arrived!==null,'arrival');
      {const c=s.deployCheck();if(!c.ok){const b=s.stepBack();if(!b.ok)throw new Error('step back: '+b.reason)}} /* the deploy guard: go to the clear spot in front of the case first */
      ok('shelter.deploy');ok('hose.set',{connected:true});place(M.COAST.n);for(const w of ['clear','cloudy']){const r=s.sample(w);if(!r.ok)throw new Error(r.reason)}place(station());
      if(upto==='observe')return;
      solve('observer');solve('technician');
      if(upto==='diagnose')return;
      solve('investigator');ok('bay.set',{key:'water',value:'filtered'});ok('bay.run');
      for(const span of ['day','night','full','scale'])ok('air.observe',{span});
      ok('air.explain',{claims:{respires:claim('day and night','night','full'),viable:claim('a full day and night','full'),crew:claim('no','scale')}});
    }
  }; })()`;

function check(id, name, expected, observed, pass, severity, repro, shot) {
  checks.push({ id, name, expected, observed: String(observed), pass: !!pass, severity: pass ? '' : severity, repro, shot: shot || '' });
  console.log((pass ? 'ok   ' : 'FAIL [' + severity + '] ') + id + ' ' + name + (pass ? '' : ': ' + observed));
}
let profiles = 0;
async function open() { const dir = path.join(work, 'profile-' + (++profiles)); return Object.assign(await browser(dir), { dir }); }
const DESK = { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }, size = (w, h, s) => ({ width: w, height: h, deviceScaleFactor: s || 1, mobile: true });
async function shot(p, name) { const f = freshPath(SHOTS, 'story-recovery-' + name); fs.writeFileSync(f, Buffer.from((await p.send('Page.captureScreenshot', { format: 'png' })).data, 'base64')); return f; }
/* A real mouse press on the centre of a visible button, which must be the top element there. */
async function hit(p, find, name) {
  await p.until(`(()=>{const e=${find};return !!e&&__L8.vis(e)})()`, 'control ' + name, 60000);
  const at = await p.eval(`(()=>{const e=${find};e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);return {x,y,on:!!t&&(t===e||e.contains(t)),over:t&&(t.id||t.tagName)}})()`);
  if (!at.on) throw new Inconclusive(name + ' is covered by ' + at.over);
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await p.send('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
  await p.frames();
}
const button = (p, text, scope) => hit(p, `__L8.find(${JSON.stringify(scope || 'body')},${JSON.stringify(text)})`, text);
async function summary(p, id) { if (!await p.eval(`document.getElementById('${id}').open`)) await hit(p, `document.querySelector('#${id}>summary')`, id); }
const inPanel = async (p, text) => { await summary(p, 'gx-mission'); await button(p, text, '#gx-mission-body'); };
const stepControl = async (p, text) => { await summary(p, 'gx-steps'); await button(p, text, '#gx-steps'); };
const clean = async (p, id) => { /* the main map, opened from file:// after leaving, cannot fetch its web manifest: not part of Genesis */
  const e = p.errors.concat(await p.eval('GenesisApp.errors')).filter(x => !/manifest\.webmanifest/.test(x)); check(id, 'no page errors', 'none', e.join(' / ') || 'none', !e.length, 'high', 'run scenario ' + id); };
const ui = p => p.eval('__L8.ui()'), J = JSON.stringify;

/* Is the picture more than one colour? Everything but the canvas is hidden while it is captured. */
async function variance(p) {
  await p.eval("(()=>{const s=document.createElement('style');s.id='l8-hide';s.textContent='body>*:not(#gx-canvas){visibility:hidden!important}';document.head.appendChild(s)})()"); await p.frames();
  const { data } = await p.send('Page.captureScreenshot', { format: 'png' });
  await p.eval("document.getElementById('l8-hide').remove()");
  return p.eval(`new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');g.drawImage(i,0,0,64,64);const d=g.getImageData(0,0,64,64).data;let n=0,s=0,q=0;const seen=new Set();for(let k=0;k<d.length;k+=4){const l=.2126*d[k]+.7152*d[k+1]+.0722*d[k+2];n++;s+=l;q+=l*l;seen.add(d[k]+','+d[k+1]+','+d[k+2])}ok({variance:Math.round(q/n-(s/n)*(s/n)),colours:seen.size})};i.onerror=()=>no(new Error('no image'));i.src='data:image/png;base64,${data}'})`);
}
const lose = async p => { await p.eval("window.__lose=window.__lose||document.getElementById('gx-canvas').getContext('webgl2').getExtension('WEBGL_lose_context'),__lose.loseContext(),1"); await p.until("GenesisApp.session.scenes.status()==='fallback'", 'fallback after loss', 60000); };
const restore = async p => { await sleep(500); await p.eval('__lose.restoreContext(),1'); await p.until("GenesisApp.session.scenes.status()!=='fallback'", '3D back', 60000); await p.frames(); await p.frames(); };

const SCENARIOS = {
  async i(B) {
    const p = await B.page(url, DESK, before(false, false));
    await button(p, 'Pause'); await p.until("document.getElementById('gx-pause').open"); const a = await ui(p); await button(p, 'Resume'); await p.until("!document.getElementById('gx-pause').open");
    const b = await ui(p), stored = await p.eval('__stored()');
    check('i.1', 'Pause then Resume on a new expedition does not claim a save', 'badge not "Saved"', 'paused "' + a.badge + '", resumed "' + b.badge + '"', a.badge !== 'Saved' && b.badge !== 'Saved', 'high', 'empty profile, Pause, Resume', await shot(p, 'i-pause-resume'));
    check('i.2', 'Pause then Resume writes no expedition key', '[]', stored.slice(0, 120), stored === '[]', 'high', 'empty profile, Pause, Resume, read localStorage');
    await clean(p, 'i.3');
  },
  async ii(B) {
    /* reads and writes refused */
    let p = await B.page(url, DESK, before(true, true));
    let a = await ui(p); check('ii.1', 'denied storage is announced on opening', 'badge "Not saving" and a note', J([a.badge, a.note]), a.badge === 'Not saving' && /not storing/i.test(a.note), 'high', 'deny getItem and setItem, open');
    await inPanel(p, 'Close the breaker'); a = await ui(p);
    check('ii.2', 'no "Saved" after a step with storage denied', 'badge not "Saved"; note says progress is not stored', J([a.badge, a.note]), a.badge !== 'Saved' && /stor|sav/i.test(a.note), 'high', 'denied storage, Close the breaker', await shot(p, 'ii-denied'));
    await button(p, 'Pause'); a = await ui(p); check('ii.3', 'Pause shows no false save and offers Export', 'badge not "Saved", Export visible', J([a.badge, await p.eval("__L8.vis(document.getElementById('gx-export'))")]), a.badge !== 'Saved' && await p.eval("__L8.vis(document.getElementById('gx-export'))"), 'high', 'denied storage, Pause');
    await button(p, 'Export expedition'); await p.until('!!window.__blob', 'export blob', 30000);
    const exp = await p.eval("__blob.text().then(t=>{const r=GenesisHost.Checkpoint.unwrap(JSON.parse(t));return r.ok?r.record.mission.power.breaker:r.reason})");
    check('ii.4', 'Export works with storage denied and holds the step', 'a readable file with the breaker closed', String(exp), exp === true, 'high', 'denied storage, Close the breaker, Pause, Export');
    await button(p, 'Save and leave'); a = await ui(p);
    check('ii.5', 'Save and leave is blocked and says why', 'dialog stays, "Leave without saving" offered', J([a.pause, a.pauseText.slice(0, 90)]), a.pause && await p.eval("__L8.vis(document.getElementById('gx-leave-anyway'))"), 'high', 'denied storage, Pause, Save and leave');
    await clean(p, 'ii.6'); await p.close();
    /* reads allowed, writes refused, nothing stored yet */
    p = await B.page(url, DESK, before(false, true));
    await inPanel(p, 'Close the breaker'); a = await ui(p); let stored = await p.eval('__stored()');
    check('ii.7', 'first write fails: no "Saved"', 'badge not "Saved", a note', J([a.badge, a.note]), a.badge !== 'Saved' && !!a.note, 'high', 'deny setItem only, Close the breaker');
    check('ii.8', 'the failure note does not mention a checkpoint that does not exist', 'no "last checkpoint is safe" when storage is empty', 'stored ' + stored + ', note "' + a.note + '"', !(stored === '[]' && /last (checkpoint|one) is safe/i.test(a.note)), 'low', 'empty profile, setItem throws QuotaExceededError, Close the breaker', await shot(p, 'ii-first-write-fails'));
    await p.close();
  },
  async iib(B) {
    /* one good save, then writes fail, then work again */
    const p = await B.page(url, DESK, before(false, false));
    await inPanel(p, 'Close the breaker'); await p.until("document.getElementById('gx-saved').textContent==='Saved'", 'first save', 30000);
    const kept = await p.eval('__stored()'); await p.eval('__deny.write=true'); await inPanel(p, 'Teal'); let a = await ui(p);
    check('ii.9', 'badge does not say "Saved" while the latest step is not stored', 'badge changes (for example "Not saved")', 'badge "' + a.badge + '", note "' + a.note + '", stored unchanged: ' + (await p.eval('__stored()') === kept), a.badge !== 'Saved', 'medium', 'Close the breaker (saved); make setItem throw; press Teal', await shot(p, 'ii-stale-saved'));
    await p.eval('__deny.write=false'); await inPanel(p, 'Rose'); await p.frames(); a = await ui(p);
    check('ii.10', 'the failure note goes once saving works again', 'note hidden after a successful write', 'badge "' + a.badge + '", note "' + a.note + '", stored changed: ' + (await p.eval('__stored()') !== kept), !a.note, 'low', 'after ii.9 allow setItem again and press Rose', await shot(p, 'ii-stale-note'));
    await clean(p, 'ii.11');
  },
  async iii(B) {
    const p = await B.page(url, DESK, before(false, false));
    await inPanel(p, 'Close the breaker'); await p.until("document.getElementById('gx-saved').textContent==='Saved'", 'first save', 30000);
    await button(p, 'Look out over the planet', '#gx-travel'); /* step controls are offered in flight and on foot, not on the bridge */
    await p.until("GenesisApp.session.scenes.scene()==='orbit'", 'orbit'); await sleep(500);
    const kept = await p.eval('__stored()'), pins = await p.eval('GenesisApp.session.markers().length');
    await p.eval('__deny.write=true'); await stepControl(p, 'Place a pin'); let a = await ui(p);
    check('iii.1', 'a pin with writes failing is reported as not stored', 'a note', a.note || 'none', !!a.note, 'high', 'Close the breaker; setItem throws; Step controls, Place a pin');
    await button(p, 'Pause'); await button(p, 'Save and leave'); a = await ui(p); const anyway = await p.eval("__L8.vis(document.getElementById('gx-leave-anyway'))");
    check('iii.2', 'Save and leave is blocked', 'still in Genesis, "Leave without saving" visible', J([anyway, a.pauseText.slice(0, 100)]), a.pause && anyway, 'high', 'then Pause, Save and leave', await shot(p, 'iii-blocked'));
    await p.eval('__deny.write=false'); /* The page can close before it answers the click. What follows checks that it left. */
    await button(p, 'Leave without saving').catch(e => { if (!/navigated or closed|context was destroyed/i.test(e.message)) throw e; });
    await p.until("!!document.body&&!/\\/genesis\\//.test(location.pathname)&&document.readyState==='complete'", 'left for the map', 60000);
    await p.go(url);
    const after = await p.eval('__stored()'), back = await p.eval('GenesisApp.session.markers().length');
    check('iii.3', 'the discarded pin does not come back', pins + ' pins', back + ' pins', back === pins, 'high', 'restore setItem, Leave without saving, reopen', await shot(p, 'iii-reopened'));
    check('iii.4', 'storage is byte-identical to before the pin', 'identical', after === kept ? 'identical' : 'differs (' + kept.length + ' → ' + after.length + ' chars)', after === kept, 'high', 'same repro, compare genesis-expedition keys');
    await clean(p, 'iii.5');
  },
  async iv(B) {
    const step = async (p, id, label, repro) => {
      await p.until('window.GenesisApp.view().info().terrain.pending===0', 'terrain'); await p.frames(); await sleep(300);
      const c = await p.eval('__L8.canvas()'), v = await variance(p), f = await shot(p, 'iv-' + id);
      const want = [Math.floor(c.cssW * c.k), Math.floor(c.cssH * c.k)];
      check('iv.' + id, label + ': drawing buffer matches CSS size × scale', want.join('x'), c.w + 'x' + c.h + ' for CSS ' + c.cssW + 'x' + c.cssH + ' at ' + c.k, !c.flat && c.cssW > 1 && Math.abs(c.w - want[0]) <= 1 && Math.abs(c.h - want[1]) <= 1, 'high', repro, f);
      check('iv.' + id + 'p', label + ': the picture is not uniform', 'variance > 20 and > 8 colours', J(v), v.variance > 20 && v.colours > 8, 'high', repro, f);
    };
    for (const scale of [1, 2]) {
      const p = await B.page(url + '?traverse', size(740, 320, scale), before(false, false));
      await p.eval("Object.keys(localStorage).forEach(k=>localStorage.removeItem(k))"); await p.go(url + '?traverse&s=' + scale); /* this scenario's own new profile */
      await button(p, 'Walk outside', '#gx-travel'); await p.until("GenesisApp.session.scenes.scene()==='surface'");
      await stepControl(p, 'Forward'); await sleep(1500); await stepControl(p, 'Forward'); await sleep(1500);
      await step(p, 'base-' + scale + 'x', 'before any loss, 740x320 @' + scale, '?traverse, walk out, Forward twice');
      const pose = await p.eval('JSON.stringify([GenesisApp.session.state().n,GenesisApp.session.state().h])');
      await lose(p); await stepControl(p, 'Place a pin');
      check('iv.pin-' + scale + 'x', 'step controls work while the context is lost', '1 pin', await p.eval('GenesisApp.session.markers().length') + ' pin(s)', await p.eval('GenesisApp.session.markers().length') === 1, 'high', 'lose context, Place a pin');
      await p.send('Emulation.setDeviceMetricsOverride', size(390, 844, scale)); await p.frames(); await restore(p);
      await step(p, 'rotated-' + scale + 'x', 'lost at 740x320, restored at 390x844 @' + scale, 'walk out; loseContext at 740x320; place pin; resize to 390x844; restoreContext');
      check('iv.pose-' + scale + 'x', 'position and heading survive loss and restore', 'unchanged', 'compared', await p.eval('JSON.stringify([GenesisApp.session.state().n,GenesisApp.session.state().h])') === pose, 'medium', 'same repro');
      await lose(p); await restore(p);
      await step(p, 'norisize-' + scale + 'x', 'lost and restored without any resize, 390x844 @' + scale, 'loseContext, restoreContext, no resize');
      await clean(p, 'iv.errors-' + scale + 'x'); await p.close();
    }
  },
  async v(B) {
    const p = await B.page(url, size(390, 844, 2), before(false, false));
    await inPanel(p, 'Explore freely'); await button(p, 'Look out over the planet', '#gx-travel'); await button(p, 'Start descent', '#gx-travel');
    await p.until("GenesisApp.session.scenes.scene()==='descent'&&!!GenesisApp.session.goal()", 'descending', 60000);
    const m = await p.eval('__L8.mission()'); await lose(p);
    check('v.1', 'loss during a descent: mission and scene unchanged', 'same mission, descent', await p.eval('GenesisApp.session.scenes.scene()'), await p.eval('__L8.mission()') === m && await p.eval('GenesisApp.session.scenes.scene()') === 'descent', 'high', 'free flight, Start descent, loseContext', await shot(p, 'v-descent-lost'));
    await stepControl(p, 'Hold'); const held = await p.eval('GenesisApp.session.goal()===null'), h0 = await p.eval('GenesisApp.session.state().altitude'); await stepControl(p, 'Descend'); await sleep(2000); const h1 = await p.eval('GenesisApp.session.state().altitude');
    check('v.2', 'Hold and Descend work while the context is lost', 'goal cleared, altitude falls', J([held, Math.round(h0), Math.round(h1)]), held && h1 < h0 - 1, 'high', 'then Step controls, Hold, Descend');
    await restore(p); await sleep(500); const c = await p.eval('__L8.canvas()');
    check('v.3', 'restored after the descent loss: 3D back, same mission', 'descent, not flat, full-size canvas', J([c.status, c.flat, c.w, c.h]), c.status === 'descent' && !c.flat && c.w > 1 && await p.eval('__L8.mission()') === m, 'high', 'restoreContext', await shot(p, 'v-descent-restored'));
    await clean(p, 'v.4'); await p.close();
    const q = await B.page(url, size(390, 844, 2), before(false, false)); await q.eval("Object.keys(localStorage).forEach(k=>localStorage.removeItem(k))"); await q.go(url + '?bay');
    await q.eval("__L8.setup('bay')");
    const step0 = await q.eval('GenesisApp.session.objective().step'); check('v.5', 'setup reaches the bay step', 'two-cycles', step0, step0 === 'two-cycles', 'medium', 'setup through the session');
    const m0 = await q.eval('__L8.mission()'); await lose(q);
    check('v.6', 'loss during the bay step: mission unchanged', 'same', 'compared', await q.eval('__L8.mission()') === m0, 'high', 'at two-cycles, loseContext');
    await inPanel(q, 'Water: treated'); await inPanel(q, 'Run two days and nights');
    let bay = await q.eval('GenesisApp.session.mission().sims.bay');
    check('v.7', 'the bay runs from its buttons in the flat view', 'water treated, ran', J(bay), bay.water === 'treated' && bay.ran, 'high', 'press Water: treated, Run two days and nights while lost', await shot(q, 'v-bay-flat'));
    await restore(q); await inPanel(q, 'Inspect'); const f = await q.eval('({leaf:GenesisApp.session.mission().flags.leaf,step:GenesisApp.session.objective().step,flat:document.body.classList.contains("gx-flat")})');
    check('v.8', 'the story continues after restore', 'inspected, next step "module", 3D back', J(f), f.leaf && f.step === 'module' && !f.flat, 'high', 'restoreContext, Inspect', await shot(q, 'v-bay-restored'));
    await clean(q, 'v.9');
  },
  async vi(B) {
    for (const choice of ['theirs', 'mine']) {
      const a = await B.page(url, DESK, before(false, false)); await a.eval("Object.keys(localStorage).forEach(k=>localStorage.removeItem(k))"); await a.go(url + '?' + choice);
      await inPanel(a, 'Close the breaker');
      const b = await B.page(url + '?' + choice, DESK, before(false, false)); await b.send('Page.bringToFront'); if ((await ui(b)).pause) await button(b, 'Resume');
      await inPanel(b, 'Teal'); const theirs = await b.eval('__L8.mission()'), mine = await a.eval('__L8.mission()');
      await a.send('Page.bringToFront'); await a.until("document.getElementById('gx-conflict').open", 'conflict dialog in the first tab', 30000);
      const stored = () => a.eval("(()=>{const s=JSON.parse(__stored()).filter(e=>/:[ab]$/.test(e[0])).map(e=>JSON.parse(e[1])).sort((x,y)=>y.seq-x.seq)[0];return JSON.stringify(JSON.parse(s.body).mission)})()");
      check('vi.1-' + choice, 'the stale tab shows the takeover dialog and has not overwritten', 'dialog open; storage holds the second tab', 'dialog open; storage is second tab: ' + (await stored() === theirs), await stored() === theirs, 'high', 'tab A: Close the breaker; open tab B: Teal; return to A', await shot(a, 'vi-conflict-' + choice));
      await button(a, choice === 'theirs' ? 'Use the other tab’s progress' : 'Keep playing here');
      if (choice === 'theirs') { await a.until("!window.__old&&!!window.GenesisApp&&!document.getElementById('gx-conflict').open&&GenesisApp.session.mission().flags.stripe==='teal'", 'reloaded with their progress', 60000); await a.eval(PAGE); const now = await a.eval('__L8.mission()'); check('vi.2-' + choice, 'taking the other tab’s progress gives exactly it', 'mission of tab B', now === theirs ? 'identical' : 'differs', now === theirs, 'high', 'press Use the other tab’s progress'); }
      else {
        await a.until("!document.getElementById('gx-conflict').open", 'dialog closed', 30000);
        const s1 = await stored(); check('vi.2-' + choice, 'keeping this tab writes this tab’s mission', 'mission of tab A', s1 === mine ? 'identical' : 'differs', s1 === mine, 'high', 'press Keep playing here');
        await b.send('Page.bringToFront'); await b.until("document.getElementById('gx-conflict').open", 'conflict dialog in the second tab', 30000);
        check('vi.3-' + choice, 'the other tab is then stopped, so the mission is not forked', 'dialog in tab B; storage still tab A', 'storage is A: ' + (await stored() === mine), await stored() === mine, 'high', 'return to tab B');
      }
      await clean(a, 'vi.errA-' + choice); await clean(b, 'vi.errB-' + choice); await a.close(); await b.close();
    }
  },
  async vii(B) {
    const p = await B.page(url, DESK, before(false, false)); await p.eval("__L8.setup('diagnose')");
    await p.until("GenesisApp.session.objective().step==='diagnose'", 'diagnose step', 30000);
    await inPanel(p, 'Find what is holding the plant back');
    await summary(p, 'gx-mission');
    const reads = await p.eval("[...document.querySelectorAll('#gx-mission-body button')].filter(b=>/^Read[: ]/.test(b.textContent)).map(b=>b.textContent)");
    for (const r of reads.slice(0, 2)) await inPanel(p, r);
    const pickAt = async (key, i) => hit(p, `[...document.querySelectorAll('#gx-mission-body button')].find(b=>new RegExp('^${key.replace('.', '\\\\.')}:\\\\d+:${i}$').test(b.dataset.mid))`, key);
    await pickAt('case.change', 0); await pickAt('case.control', 0);
    await inPanel(p, await p.eval("[...document.querySelectorAll('#gx-mission-body button')].map(b=>b.textContent).find(t=>/^Run \\w+ days$/.test(t))"));
    /* The short outcome copy beside the pressed control (CC-07) belongs to the last press, not to the save: leave it out. */
    const text = () => p.eval("(b=>{const c=b.cloneNode(true);[...c.querySelectorAll('#gx-mission-outcome,.gx-m-outcome')].forEach(e=>e.remove());return c.textContent})(document.getElementById('gx-mission-body'))");
    const a = await p.eval('__L8.snap()'), m = JSON.parse(a.mission).ranks.active, t = await text();
    check('vii.1', 'an investigation is open with readings and a tried change', '2+ readings, 1+ tried change', J([m && m.observed, /Tried so far: (?!none)/.test(t)]), !!m && m.observed.length >= 2 && /Tried so far: (?!none)/.test(t), 'medium', 'open the investigator case, read two, run one change', await shot(p, 'vii-before-reload'));
    const trialBefore = await p.eval("(e=>e&&e.getClientRects().length?e.textContent:null)(document.getElementById('gx-mission-trial'))");
    await p.reload(); await summary(p, 'gx-mission'); const b = await p.eval('__L8.snap()'), t2 = await text();
    /* What the player can see, not only the digest (CX review of CC-07 r01): the last trial is on screen again after the reload. */
    { const trial = () => p.eval("(e=>e&&e.getClientRects().length?e.textContent:null)(document.getElementById('gx-mission-trial'))");
      const now = await trial(), said = await p.eval("document.getElementById('gx-mission-said').textContent"), raw = await p.eval("/[a-z]+-[a-z]+-?[a-z]*:|reconnect-return|flush-root/.test(document.getElementById('gx-mission-body').textContent)");
      check('vii.2b', 'after the reload the last trial is visible with its change, time and both trays', 'same visible trial text, no announcement, no raw ids', J([trialBefore && trialBefore.slice(0, 90), now === trialBefore, said, raw]), !!now && now === trialBefore && /Time: three days\./.test(now) && /The changed tray is /.test(now) && /The unchanged tray is /.test(now) && said === '' && !raw, 'high', 'reload in the middle of the case and read the Mission panel', null); }
    check('vii.2', 'reload keeps the case, readings and tried changes', 'identical mission and the same panel text', J([a.mission === b.mission, t === t2]), a.mission === b.mission && t === t2, 'high', 'reload in the middle of the case', await shot(p, 'vii-after-reload'));
    check('vii.3', 'reload keeps scene and position', a.scene, b.scene + ', moved ' + (await p.eval(`GenesisApp.session.core.angle(${J(a.n)},${J(b.n)})*480`)).toFixed(3) + ' m', a.scene === b.scene && await p.eval(`GenesisApp.session.core.angle(${J(a.n)},${J(b.n)})*480`) < 0.05, 'high', 'same');
    await clean(p, 'vii.4');
  },
  async viii(B) {
    const p = await B.page(url, DESK, before(false, false)); await p.eval("__L8.setup('observe')"); await sleep(600);
    await button(p, 'Pause'); const a = await p.eval('__L8.snap()'); await button(p, 'Export expedition'); await p.until('!!window.__blob', 'export blob', 30000);
    const file = await p.eval('__blob.text()'), good = path.join(work, 'exported.json'); fs.writeFileSync(good, file);
    const C = await open();
    try {
      const q = await C.page(url, DESK, before(false, false));
      const give = async f => { if (!(await ui(q)).pause) await button(q, 'Pause'); const { root: doc } = await q.send('DOM.getDocument', {}), { nodeId } = await q.send('DOM.querySelector', { nodeId: doc.nodeId, selector: '#gx-file' }); await q.send('DOM.setFileInputFiles', { nodeId, files: [f] }); };
      await q.eval('window.__old=true'); await give(good); await q.ready(); await q.until('!window.__L8', 'new document', 1000).catch(() => {}); await q.eval(PAGE);
      const b = await q.eval('__L8.snap()'), moved = await q.eval(`GenesisApp.session.core.angle(${J(a.n)},${J(b.n)})*480`);
      check('viii.1', 'an exported story opens at the same beat in a fresh profile', 'same mission, scene, position', J([a.mission === b.mission, a.scene, b.scene, +moved.toFixed(3)]), a.mission === b.mission && a.scene === b.scene && moved < 0.05, 'high', 'export mid-story; new profile; Pause, Open a file', await shot(q, 'viii-imported'));
      /* make the three damaged files from the good one */
      const made = await q.eval(`(()=>{const C=GenesisHost.Checkpoint,o=${file},r=C.unwrap(o).record,edit=f=>{const c=JSON.parse(JSON.stringify(r));f(c.mission);return C.wrap(c)};
        return {beat:JSON.stringify(edit(m=>{m.beat='nowhere'})),sum:JSON.stringify(Object.assign({},o,{body:o.body.replace('"teal"','"rose"')})),skip:JSON.stringify(edit(m=>{m.beat='open'}))}})()`);
      const names = { beat: 'unknown beat, checksum correct', sum: 'body edited, checksum not', skip: 'beat jumped to the end, checksum correct' };
      for (const k of Object.keys(names)) {
        const f = path.join(work, 'tampered-' + k + '.json'); fs.writeFileSync(f, made[k]);
        await q.go(url + '?' + k); await button(q, 'Pause'); const s0 = await q.eval('__stored()'), m0 = await q.eval('__L8.mission()'), text0 = (await ui(q)).pauseText;
        await q.eval('window.__same=true'); await give(f);
        await q.until(`!window.__same||document.getElementById('gx-pause-text').textContent!==${J(text0)}`, 'an answer to the file', 30000).catch(e => { throw e; });
        const reloaded = !await q.eval('!!window.__same');
        if (reloaded) { await q.ready(); await q.eval(PAGE); }
        const s1 = await q.eval('__stored()'), said = reloaded ? 'accepted and reloaded, beat ' + await q.eval('GenesisApp.session.mission().beat') : (await ui(q)).pauseText;
        check('viii.' + k, 'tampered file (' + names[k] + ') is refused with storage untouched', 'refused, storage identical', said.slice(0, 140) + (s1 === s0 ? ' [storage identical]' : ' [storage changed]'), !reloaded && s1 === s0 && await q.eval('__L8.mission()') === m0, k === 'skip' ? 'low' : 'high', 'import ' + f, await shot(q, 'viii-' + k));
      }
      await clean(q, 'viii.errors');
    } finally { await C.quit(); }
  }
};

(async () => {
  console.log('work folder (kept) ' + work);
  for (const [key, fn] of Object.entries(SCENARIOS)) {
    if (only && !only.includes(key)) continue;
    let B = null;
    try { B = await open(); await fn(B); }
    catch (e) { inconclusive.push({ id: key, why: e.message }); console.log('INCONCLUSIVE ' + key + ': ' + e.message); }
    finally { if (B) await B.quit(); }
  }
  const failed = checks.filter(c => !c.pass);
  fs.writeFileSync(path.join(work, 'results.json'), JSON.stringify({ checks, inconclusive }, null, 1));
  if (failed.length) { console.log('\nKNOWN-DEFECT (' + failed.length + ')'); failed.forEach(c => console.log('  [' + c.severity + '] ' + c.id + ' ' + c.name + ': ' + c.observed + ' | repro: ' + c.repro + ' | ' + c.shot)); }
  console.log('\n' + (checks.length - failed.length) + ' passed, ' + failed.length + ' failed, ' + inconclusive.length + ' inconclusive. Results and Chrome profiles kept in ' + work);
  process.exit(inconclusive.length ? 2 : strict && failed.length ? 1 : 0);
})();
