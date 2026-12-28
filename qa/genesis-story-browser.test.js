/* The First Expedition in a real headless Chrome, from an empty profile to the end, by presses on visible buttons only.
     node qa/genesis-story-browser.test.js [--strict] [--run a|b|c]
   a: 3D, 1280x800, mouse (basin, greenhouse)   b: ?view=flat, 390x844 emulated, touch (ridge, observatory)
   c: keyboard only (Tab, Enter, Space), 3D 1280x800, the first three beats.
   Product failures print under KNOWN-DEFECT and exit 0 (1 with --strict). A browser or timing problem prints
   INCONCLUSIVE and exits 2. Nothing is ever removed: profiles and results stay in the folder that is printed.
   GENESIS_PIXEL_SCALE draws the 3D runs with fewer pixels (.5 is a quarter) in the same layout, for slow software graphics.
   GENESIS_L8_DIR picks that folder, GENESIS_L8_SHOTS the screenshot folder (existing files are not overwritten). */
'use strict';
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawn } = require('node:child_process'), { pathToFileURL } = require('node:url');
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!fs.existsSync(chrome) || typeof WebSocket === 'undefined') { console.log('INCONCLUSIVE: no Chrome or no WebSocket, nothing was checked'); process.exit(2); }
const root = path.resolve(__dirname, '..'), url = pathToFileURL(path.join(root, 'game/genesis/index.html')).href;
const base = process.env.GENESIS_L8_DIR || os.tmpdir();
fs.mkdirSync(base, { recursive: true });
const work = fs.mkdtempSync(path.join(base, 'story-'));
const SHOTS = process.env.GENESIS_L8_SHOTS || path.join(root, 'docs/genesis/evidence');
const strict = process.argv.includes('--strict'), only = process.argv.includes('--run') ? process.argv[process.argv.indexOf('--run') + 1] : null;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const WAIT = 240000;
class Inconclusive extends Error {}
const results = [], shots = [], placed = [];

function freshPath(dir, name) { fs.mkdirSync(dir, { recursive: true }); let f = path.join(dir, name + '.png'), k = 1; while (fs.existsSync(f)) f = path.join(dir, name + '-r' + (++k) + '.png'); return f; }

async function browser(profile) {
  const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', '--window-size=1280,800', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const at = await new Promise((ok, no) => { let s = ''; proc.stderr.on('data', d => { s += d; const m = /DevTools listening on (ws:\S+)/.exec(s); if (m) ok(m[1]); }); proc.once('exit', c => no(new Inconclusive('Chrome stopped while starting (' + c + ')'))); setTimeout(() => no(new Inconclusive('Chrome gave no debugging address in 120 s')), 120000).unref(); });
  const ws = new WebSocket(at); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Inconclusive('no DevTools socket')); });
  let id = 0; const waiting = new Map(), listeners = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const w = waiting.get(d.id); waiting.delete(d.id); if (w) d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); } else listeners.forEach(f => f(d)); };
  const send = (method, params, sessionId) => new Promise((ok, no) => { const n = ++id, t = setTimeout(() => { waiting.delete(n); no(new Inconclusive('DevTools gave no answer to ' + method)); }, WAIT); t.unref(); waiting.set(n, { ok: v => { clearTimeout(t); ok(v); }, no: e => { clearTimeout(t); no(e); } }); ws.send(JSON.stringify({ id: n, method, params, sessionId })); });
  const quit = async () => { try { await Promise.race([send('Browser.close'), sleep(3000)]); } catch (e) { /* closing */ } await sleep(300); if (proc.exitCode === null) proc.kill(); try { ws.close(); } catch (e) { /* closed */ } };
  async function page(address, metrics) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const p = { errors: [], send: (m, a) => send(m, a, sessionId) };
    listeners.push(d => { if (d.sessionId !== sessionId) return;
      if (d.method === 'Runtime.exceptionThrown') p.errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
      if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') p.errors.push(d.params.args.map(a => a.value || a.description).join(' '));
      if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') p.errors.push(d.params.entry.text + ' ' + (d.params.entry.url || '')); });
    for (const m of ['Page.enable', 'Runtime.enable', 'Log.enable']) await p.send(m);
    if (metrics) { await p.send('Emulation.setDeviceMetricsOverride', metrics); if (metrics.mobile) await p.send('Emulation.setTouchEmulationEnabled', { enabled: true }); }
    p.eval = async x => { const r = await p.send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('in page: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) + ' <- ' + x.slice(0, 120)); return r.result.value; };
    p.until = async (x, what, ms) => { const end = Date.now() + (ms || WAIT); for (;;) { try { if (await p.eval(x)) return; } catch (e) { if (e instanceof Inconclusive) throw e; } if (Date.now() > end) throw new Inconclusive('timed out waiting for ' + (what || x)); await sleep(100); } };
    p.frames = () => p.eval('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))');
    p.ready = () => p.until("!window.__old&&document.readyState==='complete'&&!!(window.GenesisApp&&GenesisApp.session.state())", 'page ready');
    p.go = async a => { await p.eval('window.__old=true'); const archived = new URL(a); archived.searchParams.set('classic', '1'); await p.send('Page.navigate', { url: archived.href }); await p.ready(); await p.eval(PAGE); };
    p.reload = async () => { await p.eval('window.__old=true'); await p.send('Page.reload'); await p.ready(); await p.eval(PAGE); await p.frames(); };
    await p.go(address); return p;
  }
  return { page, quit };
}

/* Helpers installed in the page: they only read, except for the click counter. */
const PAGE = `(()=>{ if(window.__L8)return;
  window.__clicks=0; window.__lastClicked=null; document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,summary');if(b){__clicks++;__lastClicked=b;}},true);
  window.__said=0; new MutationObserver(()=>{if(document.getElementById('gx-mission-said').textContent)__said++}).observe(document.getElementById('gx-mission-said'),{childList:true,characterData:true,subtree:true});
  const vis=e=>!!e&&e.checkVisibility()&&e.getBoundingClientRect().width>0;
  window.__L8={vis,
    byText:(scope,text,re)=>[...document.querySelectorAll(scope+' button')].find(b=>vis(b)&&(re?new RegExp(text,'i').test(b.textContent):b.textContent===text))||null,
    view:()=>{const s=GenesisApp.session,st=s.state();return GenesisHost.Story.view({mission:s.mission(),Machine:GenesisExpedition.Machine,ui:GenesisApp.panel.ui,scene:s.scenes.scene(),route:s.route(),wet:s.scenes.scene()==='surface'&&s.world.height(st.n)<s.world.seaLevel,free:s.isFreeFlight()})},
    control:key=>__L8.view().sections.flatMap(x=>x.controls).find(c=>c.key===key)||null,
    snap:()=>{const s=GenesisApp.session,st=s.state();return {mission:JSON.stringify(s.mission()),scene:s.scenes.scene(),n:st.n.slice(),altitude:st.altitude,markers:s.markers().length,title:document.getElementById('gx-mission-title').textContent}},
    layout:()=>{const out=[];for(const b of document.querySelectorAll('button,summary')){if(!vis(b))continue;const r=b.getBoundingClientRect();if(r.left<-.5||r.right>innerWidth+.5||b.scrollWidth>b.clientWidth+1)out.push((b.id||b.textContent)+' ['+Math.round(r.left)+'..'+Math.round(r.right)+' of '+innerWidth+']');}
      if(document.documentElement.scrollWidth>innerWidth)out.push('page scrolls sideways '+document.documentElement.scrollWidth+'>'+innerWidth);return out},
    fields:()=>[...document.querySelectorAll('input,textarea,select,[contenteditable=true]')].filter(vis).map(e=>e.id||e.tagName),
    place:n=>{const s=GenesisApp.session,G=s.core,st=s.state();st.n=G.unit(n);st.h=G.tangent(st.n,st.h);st.mode=s.world.height(st.n)<s.world.seaLevel?'skim':'walk';if(st.vel)st.vel=[0,0,0];},
    atStation:()=>{const s=GenesisApp.session,G=s.core,pin=GenesisExpedition.Machine.STATIONS[s.mission().branch.site].n;return G.insideShip(s.world,s.ship(),pin)||G.angle(pin,s.ship().n)*480<12?G.behindShip(s.world,s.ship(),9).n:pin},
    solution:()=>{const m=GenesisApp.session.mission(),topic=m.ranks.active.topic;return {topic,w:GenesisExpedition.Cases.TOPICS[topic].solve(GenesisExpedition.Ranks._case(m.ranks,m.seed))}}
  }; })()`;

function makeRun(cfg) {
  const run = { id: cfg.id, problems: new Map(), presses: 0, beats: [], retried: [] };
  let p, B, beat = 'kestrel', keyFlip = 0, seenErrors = 0;
  const q = x => JSON.stringify(x);
  /* One entry per kind of problem and control, with the first place it happened. */
  async function problem(kind, what, severity, observed) {
    const key = kind + '|' + what; if (run.problems.has(key)) { run.problems.get(key).count++; return; }
    const shot = freshPath(SHOTS, 'story-' + cfg.id + '-defect-' + (run.problems.size + 1));
    fs.writeFileSync(shot, Buffer.from((await p.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    run.problems.set(key, { kind, what, severity, observed, beat, count: 1, shot });
    console.log('  defect [' + severity + '] ' + kind + ' at beat ' + beat + ': ' + what + ' | ' + observed);
  }
  async function shot(name) { const f = freshPath(SHOTS, 'story-' + cfg.id + '-' + name); fs.writeFileSync(f, Buffer.from((await p.send('Page.captureScreenshot', { format: 'png' })).data, 'base64')); shots.push(f); }
  async function mouse(x, y) {
    if (cfg.touch) { await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await p.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await p.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
  }
  async function key(code, k, vk, text, mods) { await p.send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', code, key: k, windowsVirtualKeyCode: vk, text, modifiers: mods || 0 }); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: k, windowsVirtualKeyCode: vk, modifiers: mods || 0 }); }
  /* Presses the element that expression "find" returns, as a person would. */
  async function hit(find, name) {
    await p.until(`(()=>{const e=${find};return !!e&&__L8.vis(e)})()`, 'control ' + name + ' at beat ' + beat);
    const before = await p.eval('__clicks');
    if (cfg.keyboard) {
      let tabs = 0;
      while (!await p.eval(`(()=>{const e=${find};return !!e&&document.activeElement===e})()`)) { if (++tabs > 120) { await problem('keyboard cannot reach', name, 'high', 'not focused after 120 Tab presses'); await p.eval(`${find}.focus()`); break; } await key('Tab', 'Tab', 9); }
      if (keyFlip++ % 2) await key('Space', ' ', 32, ' '); else await key('Enter', 'Enter', 13, '\r');
      const r = await p.eval(`(()=>{const b=document.activeElement&&${find};if(!b)return null;const r=b.getBoundingClientRect();return {top:r.top,bottom:r.bottom,h:innerHeight}})()`);
      if (r && (r.bottom > r.h + 1 || r.top < -1)) await problem('focused control off screen', name, 'medium', JSON.stringify(r));
    } else {
      const look = block => p.eval(`(()=>{const e=${find};if(!e)return null;e.scrollIntoView({block:'${block}',inline:'nearest'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);return {x,y,on:!!t&&(t===e||e.contains(t)),over:t?(t.id||t.className||t.tagName)+' '+(t.textContent||'').slice(0,40):null,inside:r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1,rect:[r.left,r.top,r.right,r.bottom].map(Math.round)}})()`);
      let at = await look('nearest'); if (!at || !at.on) at = await look('center');
      if (!at) throw new Inconclusive(name + ' vanished before it could be pressed');
      if (!at.on) { await problem('button centre covered', name, 'high', 'top element there is ' + at.over + ', rect ' + at.rect); await p.eval(`${find}.click()`); }
      else {
        if (!at.inside) await problem('button not fully on screen after scrolling', name, 'medium', 'rect ' + at.rect);
        if (cfg.touch) await sleep(350); /* a finger is never this quick: headless Chrome drops a tap sent right after another */
        await mouse(at.x, at.y);
        try { await p.until('__clicks>' + before, 'click from ' + name, 8000); }
        catch (e) { run.retried.push(name + ' at ' + beat); at = await look('center'); if (!at) throw e; await sleep(600); await mouse(at.x, at.y); }
      }
    }
    await p.until('__clicks>' + before, 'click from ' + name, 30000);
    run.presses++; await p.frames();
  }
  async function errors() {
    const app = await p.eval('GenesisApp.errors'), all = p.errors.concat(app);
    if (all.length > seenErrors) { await problem('page error', all.slice(seenErrors).join(' / ').slice(0, 300), 'high', 'after a press'); seenErrors = all.length; }
  }
  async function openPanel() { if (!await p.eval("document.getElementById('gx-mission').open")) await hit("document.querySelector('#gx-mission>summary')", 'Mission summary'); }
  /* A press in the mission panel, with the checks that must hold after each one. */
  async function panelPress(find, name, speaks) {
    await openPanel(); const said0 = await p.eval('__said');
    await hit(find, name);
    const r = await p.eval(`({said:document.getElementById('gx-mission-said').textContent,n:__said,inside:!!document.activeElement&&document.getElementById('gx-mission').contains(document.activeElement),
      buttons:[...document.querySelectorAll('#gx-mission-body button')].filter(__L8.vis).length,active:document.activeElement&&(document.activeElement.tagName+' '+(document.activeElement===document.body?'':(document.activeElement.textContent||'').replace(/\\s+/g,' ').slice(0,30))),layout:__L8.layout(),fields:__L8.fields()})`);
    if (speaks) {
      if (!r.said) await problem('no feedback line', name, 'medium', '#gx-mission-said is empty');
      else if (r.n === said0) await problem('feedback line not renewed', name, 'low', 'still: ' + r.said);
    }
    if (/undefined|\[object|NaN/.test(r.said)) await problem('broken feedback text', name, 'medium', r.said);
    if (!r.inside) await problem('focus left the panel', name, cfg.keyboard ? 'medium' : 'low', 'focus is on ' + r.active + ', panel buttons now: ' + r.buttons);
    for (const l of r.layout) await problem('control clipped', l.replace(/ \[.*/, ''), 'medium', l);
    if (r.fields.length) await problem('text field', r.fields.join(), 'high', 'a field is visible');
    await errors();
    return r.said;
  }
  const press = (text, re) => panelPress(`__L8.byText('#gx-mission-body',${q(text)},${!!re})`, text, true);
  const pressRe = text => press(text, true);
  async function pick(k, value) {
    await openPanel();
    for (const v of [].concat(value)) {
      const c = await p.eval(`(()=>{const c=__L8.control(${q(k)});if(!c)return null;const i=c.options.findIndex(o=>o.value===${q(v)}),u=GenesisApp.panel.ui[c.key];return {i,label:i>=0?c.options[i].label:'',on:c.multi?(u||[]).includes(${q(v)}):u===${q(v)}}})()`);
      if (!c || c.i < 0) { await problem('no button for a needed choice', k + ' = ' + v, 'high', 'the panel offers no such option'); throw new Inconclusive('cannot go on without ' + k); }
      if (!c.on) await panelPress(`[...document.querySelectorAll('#gx-mission-body button')].find(b=>new RegExp('^'+${q(k.replace(/\./g, '\\.'))}+':\\\\d+:${c.i}$').test(b.dataset.mid))`, k + ' → ' + c.label, false);
    }
  }
  /* A multi-choice ends with exactly these values. */
  async function exactly(k, values) {
    await openPanel();
    const have = await p.eval(`(()=>{const c=__L8.control(${q(k)});return (GenesisApp.panel.ui[${q(k)}]||[]).filter(v=>!${q(values)}.includes(v)).map(v=>[v,c.options.findIndex(o=>o.value===v)])})()`);
    for (const [v, i] of have) await panelPress(`[...document.querySelectorAll('#gx-mission-body button')].find(b=>new RegExp('^'+${q(k)}+':\\\\d+:${i}$').test(b.dataset.mid))`, k + ' off ' + v, false);
    await pick(k, values);
  }
  async function step(k, target) {
    await openPanel();
    for (let i = 0; i < 40; i++) {
      const c = await p.eval(`(()=>{const c=__L8.control(${q(k)});return c&&{v:GenesisApp.panel.ui[${q(k)}],step:c.step}})()`);
      if (!c) throw new Inconclusive('no stepper ' + k);
      if (Math.abs(c.v - target) < 1e-9) return;
      await panelPress(`[...document.querySelectorAll('#gx-mission-body button')].find(b=>b.dataset.mid.startsWith(${q(k + ':')})&&b.dataset.mid.endsWith(':${c.v < target ? '+' : '-'}'))`, k + (c.v < target ? ' More' : ' Less'), true);
    }
    await problem('stepper cannot reach value', k + ' ' + target, 'high', 'not reached in 40 presses'); throw new Inconclusive('stepper ' + k);
  }
  async function claims(prefix, set) { for (const k in set) { await pick(prefix + '.a.' + k, set[k][0]); await exactly(prefix + '.e.' + k, set[k].slice(1)); } }
  const mission = () => p.eval('GenesisApp.session.mission()');
  const scene = () => p.eval('GenesisApp.session.scenes.scene()');
  async function expect(cond, kind, what, severity, observed) { if (!await p.eval(cond)) await problem(kind, what, severity, observed || cond); }

  async function travel(label) {
    await hit(`__L8.byText('#gx-travel',${q(label)})`, label); await p.frames(); await errors();
    for (const l of await p.eval('__L8.layout()')) await problem('control clipped', l.replace(/ \[.*/, ''), 'medium', l);
  }
  async function stepControl(label) {
    if (!await p.eval("document.getElementById('gx-steps').open")) await hit("document.querySelector('#gx-steps>summary')", 'Step controls summary');
    await hit(`__L8.byText('#gx-steps',${q(label)})`, label); await errors();
  }
  async function until(x, what, ms) { await p.until(x, what, ms); }
  async function touchDown() {
    if (await scene() === 'bridge') await travel('Look out over the planet');
    await until("GenesisApp.session.scenes.scene()==='orbit'", 'orbit');
    await travel('Start descent');
    await until("GenesisApp.session.scenes.scene()==='descent'&&GenesisApp.session.goal()===null&&!!GenesisApp.session.landing()", 'approach height');
    for (let k = 0; k < 40; k++) {
      const l = await p.eval('(({ok,reason,text,hint,near})=>({ok,reason,text,turn:!!(hint||(near&&near.n))}))(GenesisApp.session.landing())');
      if (l.ok) break;
      if (l.reason === 'height') await stepControl('Descend');
      else if (await p.eval("__L8.vis(document.getElementById('gx-face'))")) await hit("document.getElementById('gx-face')", 'turn hint');
      else if (l.turn) await stepControl('Forward');
      else { await problem('no way to a clear landing by buttons', l.reason, 'high', l.text); throw new Inconclusive('cannot land'); }
      await sleep(1500);
      await until('GenesisApp.session.goal()===null&&!!GenesisApp.session.landing()', 'settled');
    }
    await until("document.querySelector('[data-to=land]').getAttribute('aria-disabled')==='false'", 'Land enabled');
    await travel('Land');
    await until("GenesisApp.session.scenes.scene()==='bridge'", 'touchdown');
  }
  async function goOn(next) {
    await press('Go on');
    await until(`GenesisApp.session.mission().beat===${q(next)}`, 'beat ' + next, 30000);
    await shot(beat + '-done');
    /* Reload: the mission, the scene and the place must come back as they were. */
    await until('GenesisApp.session.goal()===null', 'at rest');
    await sleep(600);
    const a = await p.eval('__L8.snap()'); await p.reload();
    const b = await p.eval('__L8.snap()'), moved = await p.eval(`GenesisApp.session.core.angle(${q(a.n)},${q(b.n)})*480`);
    const diff = [a.mission !== b.mission && 'mission', a.scene !== b.scene && ('scene ' + a.scene + '→' + b.scene), moved > 0.05 && 'moved ' + moved.toFixed(2) + ' m', Math.abs(a.altitude - b.altitude) > 0.5 && ('altitude ' + a.altitude.toFixed(1) + '→' + b.altitude.toFixed(1))].filter(Boolean);
    if (diff.length) await problem('reload changed the expedition', 'after ' + beat, 'high', diff.join(', '));
    run.beats.push(beat + (diff.length ? ' (reload differs: ' + diff.join(', ') + ')' : ''));
    seenErrors = p.errors.length; /* the list in the page starts again */
    console.log('ok   ' + cfg.id + ': beat "' + beat + '" done' + (diff.length ? '' : ', reload identical') + ' (' + a.scene + ', ' + run.presses + ' presses)');
    beat = next;
  }
  async function solveCase() {
    const { topic, w } = await p.eval('__L8.solution()');
    for (const setup of w.runs) {
      if (topic === 'technician') { await exactly('case.steps', []); for (const s of setup.steps) await pick('case.steps', s); await pick('case.temp', setup.tempC); await press('Run the treatment'); }
      else { await pick('case.change', setup.change); await pick('case.control', setup.control); await press('^Run (two|three|four) days$', true); }
    }
    for (const id of w.observed) if (!await p.eval(`GenesisApp.session.mission().ranks.active.observed.includes(${q(id)})`)) await press(await p.eval(`GenesisHost.Story.readLabel(${q(id)})`));
    if (w.answer.claims) { const set = {}; for (const k in w.answer.claims) set[k] = [w.answer.claims[k].answer, ...w.answer.claims[k].evidence]; await claims('case', set); }
    else { await exactly('case.cand', w.answer.candidates); for (const k in w.answer.against) await pick('case.against.' + k, w.answer.against[k]); await pick('case.next', w.answer.next === undefined || w.answer.next === null ? 'none' : w.answer.next); }
    await press('Submit');
    await expect('!GenesisApp.session.mission().ranks.active', 'worked answer not accepted', topic, 'high', 'case still open: ' + await p.eval("document.getElementById('gx-mission-said').textContent"));
    console.log('     ' + cfg.id + ': ' + topic + ' case closed by buttons');
  }

  async function story() {
    await expect("GenesisApp.session.scenes.scene()==='bridge'&&GenesisApp.session.ship().state==='orbit'&&GenesisApp.session.mission().beat==='kestrel'&&!GenesisApp.session.markers().length", 'wrong start', 'new expedition', 'high');
    await expect("!!GenesisApp.view()===" + !cfg.flat, 'wrong view', cfg.flat ? 'flat' : '3D', 'high');
    await openPanel(); await shot('kestrel-start');
    await press('Close the breaker'); await exactly('power', ['radio', 'droneBay']); await press('Set the switches'); await press('Teal'); await goOn('rescue');
    await step('ux', 1.5); await press('Send Kite'); await step('ux', 2); await press('Send Kite'); await step('ux', 2.5); await step('uy', 1); await press('Send Kite');
    await press('Clip Vale’s recorder to the mount beside her seat'); await goOn('transit');
    await press('Recall Kite'); await exactly('power', ['radio', 'telescope']); await press('Set the switches');
    await press('Read the ship telescope record'); await press('Read Vale’s recorder'); await press('Read the gap record');
    await step('sil', 0.1); await press('Cross the star');
    await claims('sky', { gap: ['sensor fault', 'dropout', 'vale'], dips: ['something crosses the star', 'ship', 'vale'], 'half-radius': ['a quarter of the missing light', 'silhouette'] }); await press('Explain');
    await step('fit', 0.2); await press('Compare with the record'); await step('fit', 0.3); await press('Compare with the record');
    await press((await mission()).seed % 2 ? 'A candidate planet' : 'We need another observation');
    await press('Fly the close pass'); await press('Pelara'); await goOn('survey');
    if (cfg.beats === 3) return;
    await press(cfg.site === 'ridge' ? 'The ridge bench' : 'The sheltered basin'); await goOn('landing');
    await openPanel(); await shot('landing-start');
    await touchDown(); await until('!!GenesisApp.session.mission().flags.landing', 'landing reported', 30000);
    await goOn('habitat');
    await travel('Walk outside'); await until("GenesisApp.session.scenes.scene()==='surface'", 'outside');
    if (cfg.site === 'ridge') { await press('Use assisted travel instead'); placed.push(cfg.id + ': ship to ridge station not walked (the on-screen "Use assisted travel" button)'); }
    else await until('GenesisApp.session.mission().flags.arrived!==null', 'arrival on foot', 60000);
    /* The shelter unfolds toward the front of the case: from the survey pin the panel offers the step to the clear spot. */
    await openPanel(); await until(`!!__L8.byText('#gx-mission-body','Deploy the shelter',false)`, 'the shelter step is shown'); await sleep(700);
    if (await p.eval(`!!__L8.byText('#gx-mission-body','Step back to a clear spot',false)`)) { await press('Step back to a clear spot'); await until('GenesisApp.session.deployCheck().ok', 'clear of the case'); placed.push(cfg.id + ': walk round to the front of the case not walked (the on-screen "Step back to a clear spot" button)'); }
    await press('Deploy the shelter'); await until("GenesisApp.station().info().state==='nursery'", 'the station is drawn'); await press('Connect the loose hose to the return line');
    await p.eval('__L8.place(GenesisExpedition.Machine.COAST.n)'); placed.push(cfg.id + ': walker PLACED at the coast for the two samples'); await p.frames(); await until("document.getElementById('gx-mission-body').innerText.indexOf('standing in water')>=0", 'the panel knows the water'); await sleep(300);
    await press('Take the clear sample'); await press('Take the cloudy sample');
    await p.eval('__L8.place(__L8.atStation())'); placed.push(cfg.id + ': walker PLACED back at the station from the coast'); await sleep(800);
    await shot('habitat-samples');
    await press('Compare the two samples at the bench'); await solveCase(); await press('Treat the water at the bench'); await solveCase(); await press('Find what is holding the plant back'); await solveCase();
    for (const x of ['Read by day', 'Read by night', 'Read over day and night', 'Look at the crew supply gauge']) await press(x);
    await claims('air', { respires: ['day and night', 'night', 'full'], viable: ['a full day and night', 'full'], crew: ['no', 'scale'] }); await press('Explain');
    await press('Water: treated'); await press('Run two days and nights'); await press('Inspect');
    await press(cfg.module === 'observatory' ? 'Build the observatory' : 'Build the larger greenhouse'); await goOn('signal');
    await press(cfg.module === 'observatory' ? 'Scan for its direction' : 'Compare with an isolated sensor'); await press('Read the archived exchanges'); await press('Slot 4');
    await exactly('pattern', [0, 2, 3]); await press('Send'); await press('Check the safe-arrival signal'); await goOn('dock');
    await openPanel(); await shot('dock-start');
    if (!await p.eval('GenesisApp.session.canBoard()')) { await p.eval('__L8.place(GenesisApp.session.core.behindShip(GenesisApp.session.world,GenesisApp.session.ship(),8.2).n)'); placed.push(cfg.id + ': walker PLACED at the ramp before boarding'); }
    await until('GenesisApp.session.canBoard()', 'at the ramp', 60000);
    await travel('Board the ship'); await until("GenesisApp.session.scenes.scene()==='bridge'", 'aboard');
    await travel('Take off'); await until("GenesisApp.session.scenes.scene()!=='bridge'", 'taking off');
    await travel('Climb to orbit'); await until("GenesisApp.session.scenes.scene()==='orbit'&&GenesisApp.session.goal()===null", 'orbit');
    await travel('Dock with the station'); await until("GenesisApp.session.scenes.scene()==='dock'&&GenesisApp.session.mission().flags.crossed", 'docked', 60000);
    await press('Focus on the first lamp'); await press('Focus on the second lamp'); await press('Inspect the service craft'); await goOn('return');
    await travel('Undock'); await until("GenesisApp.session.scenes.scene()==='orbit'", 'undocked');
    await touchDown(); await travel('Walk outside'); await until("GenesisApp.session.scenes.scene()==='surface'", 'outside');
    if (await p.eval('GenesisApp.session.mission().flags.home') === false) { await p.eval('__L8.place(__L8.atStation())'); placed.push(cfg.id + ': walker PLACED at the field station after the return landing'); }
    await until('GenesisApp.session.mission().flags.home===true', 'home reported', 60000);
    await openPanel(); await goOn('open');
    await press('Open a fresh observer case');
    await expect("!!GenesisApp.session.mission().ranks.active&&GenesisApp.session.mission().flags.careerExplorer===true", 'end state wrong', 'open beat', 'high');
    await expect(`JSON.stringify(GenesisApp.session.mission().branch)===${q(JSON.stringify({ site: cfg.site, module: cfg.module }))}`, 'end state wrong', 'branch', 'high');
    await shot('open-end');
  }

  return (async () => {
    const profile = path.join(work, 'profile-' + cfg.id), t0 = Date.now();
    let status = 'completed', why = '';
    try {
      B = await browser(profile); p = await B.page(url + (cfg.flat ? '?view=flat' : ''), cfg.metrics);
      await story();
    } catch (e) {
      status = 'inconclusive'; why = e.message;
      console.log('INCONCLUSIVE ' + cfg.id + ' at beat ' + beat + ': ' + e.message);
      if (p) try { why += ' | state ' + await p.eval("JSON.stringify({scene:GenesisApp.session.scenes.status(),goal:GenesisApp.session.goal(),said:document.getElementById('gx-mission-said').textContent,say:document.getElementById('gx-say').textContent,errors:GenesisApp.errors})"); await shot('stopped-' + beat); } catch (e2) { /* gone */ }
    } finally { if (B) await B.quit(); }
    const r = { id: cfg.id, name: cfg.name, status, why, presses: run.presses, retried: run.retried, beats: run.beats, problems: [...run.problems.values()], seconds: Math.round((Date.now() - t0) / 1000), profile };
    results.push(r);
    console.log(cfg.id + ': ' + status + ', ' + run.beats.length + ' beats, ' + run.presses + ' presses, ' + r.problems.length + ' problems, ' + r.retried.length + ' taps sent twice' + (r.retried.length ? ' (' + r.retried.join('; ') + ')' : '') + ', ' + r.seconds + ' s');
  })();
}

const RUNS = [
  { id: 'a-3d', key: 'a', name: '3D 1280x800, mouse, basin + greenhouse', site: 'basin', module: 'greenhouse', metrics: { width: 1280, height: 800, deviceScaleFactor: Number(process.env.GENESIS_PIXEL_SCALE) || 1, mobile: false } },
  { id: 'b-flat', key: 'b', name: 'flat 390x844, touch, ridge + observatory', site: 'ridge', module: 'observatory', flat: true, touch: true, metrics: { width: 390, height: 844, deviceScaleFactor: 2, mobile: true } },
  { id: 'c-keys', key: 'c', name: '3D 1280x800, keyboard only, first three beats', site: 'basin', module: 'greenhouse', keyboard: true, beats: 3, metrics: { width: 1280, height: 800, deviceScaleFactor: Number(process.env.GENESIS_PIXEL_SCALE) || 1, mobile: false } }
];
(async () => {
  console.log('work folder (kept) ' + work);
  for (const cfg of RUNS) if (!only || only === cfg.key) await makeRun(cfg);
  const defects = results.flatMap(r => r.problems.map(x => ({ run: r.id, ...x }))), inc = results.filter(r => r.status !== 'completed');
  fs.writeFileSync(path.join(work, 'results.json'), JSON.stringify({ results, placed, shots }, null, 1));
  console.log('\nLegs placed rather than walked:'); placed.forEach(x => console.log('  ' + x));
  if (defects.length) { console.log('\nKNOWN-DEFECT (' + defects.length + ')'); defects.forEach(d => console.log('  [' + d.severity + '] ' + d.run + ' ' + d.beat + ': ' + d.kind + ' — ' + d.what + ' | ' + d.observed + ' (x' + d.count + ') ' + d.shot)); }
  console.log('\nRuns: ' + (results.length - inc.length) + ' completed, ' + inc.length + ' inconclusive; ' + defects.length + ' defects. Results and Chrome profiles kept in ' + work);
  process.exit(inc.length ? 2 : strict && defects.length ? 1 : 0);
})();
