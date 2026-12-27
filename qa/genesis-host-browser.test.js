/* The Genesis host page in a real Chrome: 3D from file://, a flight to orbit and back in one height, refused and accepted
   landings, the flat view, saves beside a 5.1 save, keys, two tabs, Back, a lost graphics context, frame times, and a full
   browser restart on the same profile. Phone sizes are emulated: no physical phone is involved. Uses Node's own WebSocket, no packages. Skips (exit 0) when there is no Chrome.
   Usage: node qa/genesis-host-browser.test.js   CHROME_PATH picks the browser, GENESIS_SHOTS=<folder> keeps screenshots,
   GENESIS_METRICS=<file> keeps the timing numbers. */
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http'), assert = require('node:assert/strict');
const { spawn } = require('node:child_process'), { pathToFileURL } = require('node:url');
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!fs.existsSync(chrome) || typeof WebSocket === 'undefined') { console.log('SKIP: no Chrome at ' + chrome + ' (nothing was checked)'); process.exit(0); }
const game = path.resolve(__dirname, '../game'), profile = fs.mkdtempSync(path.join(os.tmpdir(), 'genesis-host-')), shots = process.env.GENESIS_SHOTS;
const V2 = 'vector-guild-save-v2', fixture = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/genesis-51/mid-progress.json'), 'utf8')).storage[V2];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

(async () => {
  const server = http.createServer((q, r) => {
    const f = path.normalize(path.join(game, decodeURIComponent(q.url.split('?')[0])));
    if (!f.startsWith(game + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const web = 'http://127.0.0.1:' + server.address().port + '/genesis/index.html?traverse', file = pathToFileURL(path.join(game, 'genesis/index.html')).href + '?traverse'; /* the traversal preview: the story has its own tests */
  let proc, ws, send, page;
  const quit = async () => { if (!proc) return; const p = proc, gone = p.exitCode !== null || p.signalCode ? null : new Promise(r => p.once('exit', r)); proc = null; try { await Promise.race([send('Browser.close'), sleep(1500)]); } catch (e) { /* closing */ } if (gone) await Promise.race([gone, sleep(6000)]); if (p.exitCode === null) p.kill(); try { ws.close(); } catch (e) { /* closed */ } };
  const stop = async () => { await quit(); server.closeAllConnections?.(); server.close(); console.log('kept Chrome profile ' + profile); /* nothing is removed: preservation rule */ };
  async function launch() {
    proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', '--window-size=1280,800', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
    const url = await new Promise((ok, no) => { let s = ''; proc.stderr.on('data', d => { s += d; const m = /DevTools listening on (ws:\S+)/.exec(s); if (m) ok(m[1]); }); proc.once('error', e => no(new Error('Chrome could not be started (' + chrome + '): ' + e.message))); proc.once('exit', (c, sig) => no(new Error('Chrome stopped while starting (' + (sig || c) + '): ' + s.slice(-300)))); setTimeout(() => no(new Error('Chrome gave no debugging address within 60 s. Is the machine overloaded? ' + s.slice(-300))), 60000).unref(); });
    if (!/^ws:\/\/127\.0\.0\.1:\d+\//.test(url)) throw new Error('Chrome gave a strange address: ' + url);
    ws = new WebSocket(url); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
    let id = 0; const waiting = new Map(), listeners = [];
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const w = waiting.get(d.id); waiting.delete(d.id); d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); } else listeners.forEach(f => f(d)); };
    send = (method, params, sessionId) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
    page = async (address, before) => {
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      const p = { errors: [], send: (m, a) => send(m, a, sessionId) };
      listeners.push(d => { if (d.sessionId !== sessionId) return;
        if (d.method === 'Runtime.exceptionThrown') p.errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
        if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') p.errors.push(d.params.args.map(a => a.value || a.description).join(' '));
        if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') p.errors.push(d.params.entry.text + ' ' + (d.params.entry.url || '')); });
      for (const m of ['Page.enable', 'Runtime.enable', 'Log.enable']) await p.send(m);
      p.eval = async x => { const r = await p.send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
      p.until = async (x, what, tries) => { for (let i = 0; i < (tries || 400); i++) { try { if (await p.eval(x)) return; } catch (e) { /* the page is changing */ } await sleep(100); } throw new Error('never happened: ' + (what || x) + ' ' + await p.eval("JSON.stringify({hidden:document.hidden,status:window.GenesisApp&&GenesisApp.session.scenes.status(),view:!!(window.GenesisApp&&GenesisApp.view()),errors:window.GenesisApp&&GenesisApp.errors,at:location.href})")); };
      // The physics step caps long frames. On a software renderer 1.2 s of wall
      // time can be only two steps. Measure a held movement key in game time.
      p.movement = async ms => {
        const start = await p.eval('GenesisApp.session.state().time');
        assert.ok(Number.isFinite(start), 'movement clock is available');
        await p.until('GenesisApp.session.state().time >= ' + (start + ms / 1000), 'movement for ' + ms + ' game ms');
      };
      p.key = async (code, k, ms) => {
        const e = { code, key: k, windowsVirtualKeyCode: k.length === 1 ? k.toUpperCase().charCodeAt(0) : k === 'Escape' ? 27 : 0 };
        await p.send('Input.dispatchKeyEvent', { type: 'keyDown', ...e });
        try { if (ms) await p.movement(ms); else await sleep(60); }
        finally { await p.send('Input.dispatchKeyEvent', { type: 'keyUp', ...e }); }
        await sleep(120);
      };
      p.click = async text => assert.equal(await p.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent===${JSON.stringify(text)});if(b)b.click();return !!b})()`), true, 'button ' + text);
      p.shot = async name => { if (!shots) return; const { data } = await p.send('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, name), Buffer.from(data, 'base64')); };
      p.close = () => send('Target.closeTarget', { targetId });
      p.go = async a => { await p.send('Page.navigate', { url: a }); await p.until("document.readyState==='complete'&&!!window.GenesisApp", 'page ready'); };
      if (before) await p.send('Page.addScriptToEvaluateOnNewDocument', { source: before });
      await p.go(address); return p;
    };
  }
  try {
    await launch();
    const ok = name => console.log('ok   ' + name);
    /* The frames drawn since opening may re-normalise a direction, which moves the last digit: compare to 1e-12. */
    const same = (a, b, what) => { if (typeof a !== 'string' || typeof b !== 'string') throw new Error('the page gave no pose for ' + (what || 'this step') + ': ' + a + ' / ' + b); const r = x => x.replace(/-?\d+(\.\d+)?(e[-+]?\d+)?/g, d => (Math.round(d * 1e12) / 1e12 + 0).toString()); assert.equal(r(a), r(b), what); };
    const clean = (p, name) => { assert.deepEqual(p.errors, [], name + ': console errors'); };

    let p = await page(file);
    assert.equal(await p.eval('GenesisApp.session.realCore'), true); assert.equal(await p.eval('!!GenesisApp.view()'), true, 'WebGL view');
    await p.until('GenesisApp.view().info().terrain.pending===0', 'terrain loaded'); await p.shot('cc02-bridge-file.png');
    await p.click('Walk outside'); await p.until("GenesisApp.session.scenes.scene()==='surface'");
    await p.until('GenesisApp.view().info().terrain.pending===0'); const n0 = await p.eval('GenesisApp.session.place().toShip'); await p.key('KeyW', 'w', 1200);
    const moved = await p.eval('GenesisApp.session.place().toShip'); assert.ok(moved > n0 + 2, 'W walks: ' + n0 + ' to ' + moved); await sleep(700); await p.eval("GenesisApp.session.input.turnStep(1,2.6)"); await sleep(500); await p.until('GenesisApp.view().info().terrain.pending===0'); await p.shot('cc04-surface.png');
    assert.deepEqual(await p.eval('GenesisApp.errors'), []); clean(p, 'file'); ok('file:// boots in 3D on the real core, and W walks');

    /* One flight, watched on every drawn frame: the ship's height and the camera may move only as far as their speed allows. */
    await p.eval(`(()=>{const w=window.__watch={frames:0,maxRise:0,maxOver:-9,maxCamera:0,cameraOver:-9,heights:[],scenes:[]};let t0=0,e0=0,c0=null,at=0;(function look(t){requestAnimationFrame(look);const s=GenesisApp.session,v=GenesisApp.view();if(!v||!s.state()||s.scenes.paused()){t0=0;return}
      const e=s.place().elevation,c=v.info().camera,dt=t0?(t-t0)/1000:0,scene=s.scenes.scene();if(t0&&(scene==='surface')===(w.scenes[w.scenes.length-1]==='surface')){const de=Math.abs(e-e0),dc=Math.hypot(c[0]-c0[0],c[1]-c0[1],c[2]-c0[2]);w.frames++;if(scene!=='surface'){w.maxRise=Math.max(w.maxRise,de);w.maxOver=Math.max(w.maxOver,de-50*Math.max(dt,.0168));}w.maxCamera=Math.max(w.maxCamera,dc);w.cameraOver=Math.max(w.cameraOver,dc-190*Math.max(dt,.0168));}
      if(t-at>250){w.heights.push(Math.round(e*10)/10);at=t}if(w.scenes[w.scenes.length-1]!==scene)w.scenes.push(scene);t0=t;e0=e;c0=c})(performance.now())})()`);
    const board = async () => { for (let k = 0; k < 12 && await p.eval('GenesisApp.session.place().toRamp') > 3; k++) { await p.eval(`(()=>{const s=GenesisApp.session,G=s.core,a=s.guide().turn;s.input.turnStep(a<0?-1:1,Math.abs(a)||1e-6);s.input.pulse('moveForward',Math.min(2,s.place().toRamp/4.7))})()`); await p.movement(2500); } await p.click('Board the ship'); await p.until("GenesisApp.session.scenes.scene()==='bridge'"); };
    await board(); await sleep(1100); await p.click('Take off'); await p.click('Climb to orbit'); await p.until("GenesisApp.session.scenes.scene()==='orbit'", 'orbit'); await p.until('GenesisApp.session.goal()===null', 'orbit height'); assert.ok(await p.eval('GenesisApp.session.place().elevation') > 350);
    await p.until('GenesisApp.session.moon().elevation>-32', 'moon near the limb', 900); await p.eval(`(()=>{const s=GenesisApp.session,m=s.moon();s.input.pulse(m.turn<0?'turnLeft':'turnRight',Math.abs(m.turn)*Math.PI/180/1.7);s.input.pulse('lookUp',.45)})()`); await p.until('GenesisApp.view().info().moon.inView', 'moon in view'); await sleep(700); await p.until('GenesisApp.view().info().terrain.pending===0'); await p.shot('cc04-orbit-moon.png');
    const text = await p.eval("document.getElementById('gx-facts').textContent"); assert.match(text, /Moon \d+° below level, (ahead|\d+° to the (left|right))\.$/); ok('with the moon on screen in orbit the readout steers to it: "' + text + '"');
    const facing = await p.eval('GenesisApp.session.place().elevation'); await p.click('Start descent'); await p.until("GenesisApp.session.scenes.scene()==='descent'&&GenesisApp.session.goal()===null", 'approach height'); assert.ok(facing > 350);
    /* Turn until the first reason is the ground, look down, and try to land. */
    await p.eval(`(()=>{const s=GenesisApp.session,G=s.core,n=s.state().n;for(let k=0;k<24;k++){const h=G.turnHeading(n,s.state().h,k*Math.PI/12),c=G.landingCheck(s.world,n,h);if(c.reason==='ramp'||c.reason==='hull'){if(k)s.input.pulse('turnRight',k*Math.PI/12/1.7);return c.reason}}})()`); await p.movement(6500);
    const bad = await p.eval("({ok:GenesisApp.session.landing().ok,reason:GenesisApp.session.landing().reason,text:document.getElementById('gx-landing-text').textContent,off:document.querySelector('[data-to=land]').getAttribute('aria-disabled'),turn:document.getElementById('gx-face').textContent})");
    assert.equal(bad.ok, false); assert.equal(bad.off, 'true'); assert.match(bad.text, /ramp|hull/i); assert.match(bad.turn, /^Turn (left|right) \d+°$/); await p.click('Land'); assert.equal(await p.eval('GenesisApp.session.goal()'), null); assert.match(await p.eval("document.getElementById('gx-say').textContent"), /ramp|hull/i); await p.shot('cc04-approach-rejected.png');
    const cross = "(()=>{const a=GenesisApp.view().info().aid;if(!a||!a.inView)return a;const e=document.elementFromPoint((a.x+1)/2*innerWidth,(1-a.y)/2*innerHeight);return {...a,on:e&&e.id}})()", mark = await p.eval(cross); assert.ok(mark && mark.inView && mark.on === 'gx-canvas' && !mark.fits, 'the cross is in view with nothing pressed: ' + JSON.stringify(mark)); assert.match(await p.eval("document.getElementById('gx-gear').getAttribute('aria-label')"), /ramp|hull/i);
    const low = await p.eval('GenesisApp.session.place().elevation'); await p.click('Go around'); await p.until("GenesisApp.session.scenes.scene()==='ascent'&&GenesisApp.session.goal()===null", 'go-around'); assert.ok(await p.eval('GenesisApp.session.place().elevation') > low + 20); ok('a blocked approach says why, Land stays off, and the go-around climbs: "' + bad.text + '"');
    await p.click('Descend here'); await p.until('GenesisApp.session.goal()===null&&!!GenesisApp.session.landing()'); await p.click(await p.eval("(GenesisApp.session.landing().hint,document.getElementById('gx-face').textContent)")); await p.until("GenesisApp.session.landing()&&GenesisApp.session.landing().ok&&document.querySelector('[data-to=land]').getAttribute('aria-disabled')==='false'", 'clear to land');
    await p.key('KeyF', 'f', 1500); await p.until('GenesisApp.session.landing()&&GenesisApp.session.landing().ok'); await p.click('Land'); await p.until("GenesisApp.session.scenes.scene()==='bridge'", 'touchdown'); assert.ok(await p.eval('GenesisApp.session.ship().touchdown.vertical') <= 1.5); await sleep(1200);
    const seen = await p.eval('__watch'); assert.ok(seen.maxOver <= .3, 'height jumped: ' + JSON.stringify(seen)); assert.ok(seen.cameraOver <= .5, 'camera jumped: ' + JSON.stringify(seen)); for (const x of ['bridge', 'ascent', 'orbit', 'descent']) assert.ok(seen.scenes.includes(x), x); assert.ok(Math.max(...seen.heights) > 350);
    ok('one continuous flight over ' + seen.frames + ' drawn frames: largest height change in a frame ' + seen.maxRise.toFixed(2) + ' m, largest camera move ' + seen.maxCamera.toFixed(2) + ' m, up to ' + Math.max(...seen.heights) + ' m');
    await p.click('Walk outside'); await sleep(1100); await p.key('KeyW', 'w', 2500); await sleep(600); await p.eval('GenesisApp.session.input.turnStep(1,Math.PI-.25)'); await sleep(400); await p.until('GenesisApp.view().info().terrain.pending===0'); await p.shot('cc04-landed.png'); await p.eval('GenesisApp.session.pin("Cold")');
    const pose = `JSON.stringify([GenesisApp.session.state().n,GenesisApp.session.state().h,GenesisApp.session.ship(),GenesisApp.session.markers().map(m=>m.id),GenesisApp.session.scenes.scene()])`;
    /* Reload in the middle of a stride, so any leftover speed would show. */
    await p.send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'KeyW', key: 'w', windowsVirtualKeyCode: 87 }); await sleep(500); await p.eval("GenesisApp.session.act('pause')"); const landed = await p.eval(pose); await p.go(file); await sleep(600); same(await p.eval(pose), landed); ok('a reload in mid-stride opens the landed ship, the walker and the pin exactly where they were');
    assert.deepEqual(await p.eval('GenesisApp.errors'), []); clean(p, 'flight'); await p.close();

    p = await page(web, `if(!localStorage.getItem(${JSON.stringify(V2)}))localStorage.setItem(${JSON.stringify(V2)},${JSON.stringify(fixture)})`);
    await p.click('Walk outside'); await p.eval("document.getElementById('gx-steps').open=true"); await p.click('Forward'); await p.until('GenesisApp.session.place().toShip>4'); await p.click('Place a pin'); await p.until('GenesisApp.session.markers().length===1');
    await p.key('Escape', 'Escape'); await p.until("document.getElementById('gx-pause').open"); await p.shot('cc02-paused.png'); await p.key('Escape', 'Escape'); await p.until("!document.getElementById('gx-pause').open", 'Escape resumes');
    await sleep(900); /* the walker has come to rest */ const n = await p.eval('(GenesisApp.session.save("qa"),GenesisApp.session.state().n)'); await p.go(web); assert.equal(await p.eval('GenesisApp.session.scenes.scene()'), 'surface'); assert.deepEqual(await p.eval('GenesisApp.session.state().n'), n); assert.equal(await p.eval('GenesisApp.session.markers().length'), 1);
    assert.equal(await p.eval(`localStorage.getItem(${JSON.stringify(V2)})`), fixture); ok('reload resumes the same spot and pin; the 5.1 save beside it is byte-identical');

    const q = await page(web); await q.eval('GenesisApp.session.pin("Other tab")'); await p.until("document.getElementById('gx-conflict').open", 'conflict shown'); await p.eval("document.getElementById('gx-theirs').click()"); await sleep(500);
    await p.until('window.GenesisApp&&GenesisApp.session.markers().length===2', 'took the other tab'); await q.close(); ok('a second tab stops the first, which can take its progress');

    /* Being hidden behind the other tab paused this one. */
    await p.send('Page.bringToFront'); await sleep(300); if (await p.eval("document.getElementById('gx-pause').open")) await p.click('Resume'); await p.until("GenesisApp.session.scenes.status()==='surface'");
    await p.eval("window.__lose=document.getElementById('gx-canvas').getContext('webgl2').getExtension('WEBGL_lose_context'),__lose.loseContext(),1"); await p.until("GenesisApp.session.scenes.status()==='fallback'"); assert.equal(await p.eval("document.getElementById('gx-steps').open"), true); await p.eval('__lose.restoreContext(),1'); await p.until("GenesisApp.session.scenes.status()==='surface'"); ok('a lost graphics context falls back to step controls and comes back');
    assert.equal(await p.eval('VectorGuildBack()'), true); assert.equal(await p.eval("document.getElementById('gx-pause').open"), true); clean(p, 'web');
    await p.eval('VectorGuildBack()'); await p.until("/\\/index\\.html$/.test(location.pathname)&&!/genesis/.test(location.pathname)", 'second Back goes to the map'); await p.close(); ok('Back pauses, then leaves for the map');

    { const { targetId } = await send('Target.createTarget', { url: web.replace('genesis/index.html?traverse', 'genesis/preview/index.html') }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      let line = ''; for (let i = 0; i < 300 && !/tilt/.test(line); i++) { await sleep(100); line = String((await send('Runtime.evaluate', { expression: "(document.getElementById('landing')||{}).textContent||''", returnByValue: true }, sessionId)).result.value); } assert.match(line, /^(OK|No, [a-z ]+) \(tilt [\d.]+°\)$/); assert.doesNotMatch(line, /undefined/); await send('Target.closeTarget', { targetId }); ok('the CC-01 preview still runs, landing line "' + line + '"'); }
    p = await page(web + '?view=flat'); await p.eval("Object.keys(localStorage).filter(k=>k.startsWith('genesis-expedition')).forEach(k=>localStorage.removeItem(k))"); await p.go(web + '?view=flat&new'); assert.equal(await p.eval('GenesisApp.session.scenes.scene()'), 'bridge'); assert.equal(await p.eval('GenesisApp.view()'), null); assert.equal(await p.eval("getComputedStyle(document.getElementById('gx-canvas')).display"), 'none');
    await p.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await p.click('Walk outside'); assert.equal(await p.eval("[...document.querySelectorAll('[data-only]')].filter(b=>b.offsetParent).map(b=>b.textContent).join()"), 'Return to safe spot', 'no flight buttons on foot'); const before = await p.eval('GenesisApp.session.state().n'); await p.click('Forward'); await sleep(1300); assert.notDeepEqual(await p.eval('GenesisApp.session.state().n'), before);
    await p.click('Read view'); assert.match(await p.eval("document.getElementById('gx-say').textContent"), /Ground .* m/); assert.equal(await p.eval('document.documentElement.scrollWidth<=innerWidth'), true, 'no sideways scroll at 390');
    assert.deepEqual(await p.eval("[...document.querySelectorAll('button,summary')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<48).map(b=>b.id||b.textContent)"), [], 'targets are 48 px or taller'); await p.shot('cc02-flat-phone.png');
    for (const [w, h] of [[320, 640], [660, 320]]) { await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true }); await sleep(150);
      assert.deepEqual(await p.eval("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&(b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().right>innerWidth)).map(b=>b.textContent)"), [], 'no clipped button at ' + w);
      assert.equal(await p.eval("(()=>{const b=[...document.querySelectorAll('[data-step]')].filter(b=>b.offsetParent).pop();document.activeElement.blur();b.focus();const r=b.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1||[r.top,r.bottom,innerHeight,scrollY,document.documentElement.scrollHeight].join()})()"), true, 'the last button scrolls into view at ' + w + 'x' + h); await p.shot('cc02-steps-' + w + 'x' + h + '.png'); }
    /* The same flight with buttons only and no 3D, at phone width. */
    await p.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await p.eval('GenesisApp.session.input.turnStep(1,Math.PI)'); for (let k = 0; k < 4 && await p.eval('GenesisApp.session.place().toRamp') > 4; k++) { await p.click('Forward'); await p.movement(1300); }
    await p.click('Board the ship'); await p.click('Take off'); await p.click('Climb'); await sleep(1400); await p.click('Hold'); await p.click('Descend here'); await p.until('GenesisApp.session.goal()===null&&!!GenesisApp.session.landing()&&GenesisApp.session.landing().ok', 'clear in the flat view'); await p.click('Land'); await p.until("GenesisApp.session.scenes.scene()==='bridge'"); assert.equal(await p.eval('GenesisApp.session.ship().state'), 'landed');
    /* With no picture, looking and pins are told in words. */
    await p.click('Walk outside'); await p.click('Place a pin'); await p.click('Forward'); await p.movement(1500); const told = "document.getElementById('gx-say').textContent"; await p.click('Look up'); await p.until(told + ".startsWith('Looking ')"); assert.match(await p.eval(told), /^Looking \d+° up\.$/); await p.click('Look down'); await p.until(told + "==='Looking level.'||/° down/.test(" + told + ")"); await p.click('Read view'); assert.match(await p.eval(told), /Pin 1 \d+ m, (turn (left|right) \d+°|straight ahead)\./);
    clean(p, 'flat'); await p.close(); ok('the flat view walks, flies and lands by buttons alone at phone width');

    /* The way back to the ramp: each notice is said once and goes when it stops being true. */
    { const s = await page(web + '?track'); await s.eval("Object.keys(localStorage).filter(k=>k.startsWith('genesis-expedition')).forEach(k=>localStorage.removeItem(k))"); await s.go(web + '?track&new'); await s.click('Walk outside'); await s.eval("window.__said=[];new MutationObserver(()=>{const t=document.getElementById('gx-say').textContent;if(t)__said.push(t)}).observe(document.getElementById('gx-say'),{childList:true});document.getElementById('gx-steps').open=true");
      await s.click('Forward'); await s.movement(1400); await s.click('Forward'); await s.movement(1500);
      await s.until("!GenesisApp.session.canBoard() && !!document.querySelector('#gx-travel [data-to=track]')", 'walked outside boarding range');
      await s.click('Track ship'); await s.until("document.getElementById('gx-say').textContent==='Facing the ship ramp.'"); await sleep(1500);
      const both = "[document.getElementById('gx-say').textContent==='At the ramp. Board the ship.',[...document.querySelectorAll('#gx-travel button')].some(b=>b.textContent==='Board the ship'),GenesisApp.session.canBoard()].join()"; await s.eval(`(()=>{window.__odd=0;let last='';setInterval(()=>{const v=${both};if(v===last&&v!=='true,true,true'&&v!=='false,false,false')__odd++;last=v},400)})()`);
      await s.click('Forward'); await s.movement(1400); await s.click('Forward'); await s.until("document.getElementById('gx-say').textContent==='At the ramp. Board the ship.'"); await sleep(1500); assert.equal(await s.eval('__odd'), 0, 'notice, button and rule agree'); assert.deepEqual(await s.eval('__said.filter(t=>/ramp/i.test(t))'), ['Turning toward the ramp.', 'Facing the ship ramp.', 'At the ramp. Board the ship.']);
      await s.eval("GenesisApp.session.input.turnStep(1,Math.PI)"); await s.click('Forward'); await s.movement(1300); await s.click('Forward'); await s.movement(1500); assert.doesNotMatch(await s.eval("document.getElementById('gx-say').textContent"), /ramp/i, 'gone when out of reach'); clean(s, 'track'); await s.close(); ok('the way back is announced once a stage: turning, facing, at the ramp'); }
    /* No page is wider than a 320 px screen. */
    for (const view of ['', '?view=flat']) { const s = await page(web + view), wide = []; for (const h of [568, 680]) { await s.send('Emulation.setDeviceMetricsOverride', { width: 320, height: h, deviceScaleFactor: 2, mobile: true }); await s.eval("Object.keys(localStorage).filter(k=>k.startsWith('genesis-expedition')).forEach(k=>localStorage.removeItem(k))"); await s.go(web + view + (view ? '&' : '?') + 'w320=' + h);
        const look = async at => { await sleep(300); for (const o of [false, true]) { await s.eval("(()=>{const d=document.getElementById('gx-steps');d.open=" + o + "})()"); await sleep(60); const r = await s.eval("({w:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth),out:[...document.querySelectorAll('button,summary,p,svg,div')].filter(b=>b.checkVisibility()&&b.getBoundingClientRect().width&&(b.getBoundingClientRect().right>320.5||b.getBoundingClientRect().left<-.5)).map(b=>b.id||b.textContent.slice(0,20))})"); if (r.w > 320 || r.out.length) wide.push([at, h, o, r]); } };
        await look('bridge'); await s.click('Walk outside'); await look('at the ramp'); await s.eval("GenesisApp.session.input.pulse('moveForward',3)"); await s.movement(3500); await look('away'); await s.eval("GenesisApp.session.state().n=GenesisApp.session.core.behindShip(GenesisApp.session.world,GenesisApp.session.ship(),8.35).n"); await s.until('GenesisApp.session.canBoard()'); await sleep(400); await s.click('Board the ship'); await s.click('Take off'); await s.until('GenesisApp.session.goal()===null'); await look('ascent'); await s.click('Descend here'); await s.until('GenesisApp.session.goal()===null&&!!GenesisApp.session.landing()'); await look('clear'); await s.eval('GenesisApp.session.input.turnStep(1,Math.PI/2)'); await s.until('!GenesisApp.session.landing().ok'); await look('refused'); }
      assert.deepEqual(wide, []); clean(s, '320'); await s.close(); }
    ok('no page is wider than a 320 px screen, on the bridge, on foot, in flight or refused');
    /* Short landscape, opened at that size, on an approach the ground refuses. */
    for (const view of ['', '?view=flat']) for (const h of [320, 330]) { const s = await page(web + view); await s.send('Emulation.setDeviceMetricsOverride', { width: 740, height: h, deviceScaleFactor: 1, mobile: true }); await s.eval("Object.keys(localStorage).filter(k=>k.startsWith('genesis-expedition')).forEach(k=>localStorage.removeItem(k))"); await s.go(web + view + (view ? '&' : '?') + 'new&h=' + h);
      await s.click('Take off'); await s.until('GenesisApp.session.goal()===null'); await s.click('Descend here'); await s.until('GenesisApp.session.goal()===null&&!!GenesisApp.session.landing()'); await s.eval("GenesisApp.session.input.turnStep(1,Math.PI/2)"); await s.until('GenesisApp.session.landing()&&!GenesisApp.session.landing().ok'); await sleep(600);
      assert.equal(await s.eval("document.getElementById('gx-position').open"), false, 'Position starts closed'); if (await s.eval("!document.getElementById('gx-steps').open")) { await s.shot('cc04-landscape-740x' + h + '.png'); await s.eval("document.getElementById('gx-steps').open=true"); } await sleep(200); await s.shot('cc04-landscape-steps' + (view ? '-flat' : '') + '-740x' + h + '.png');
      assert.deepEqual(await s.eval("[...document.querySelectorAll('#gx-travel button,[data-step],#gx-face,#gx-landing-text')].filter(b=>b.offsetParent).filter(b=>{const r=b.getBoundingClientRect();return scrollY>0||r.top<0||r.bottom>innerHeight||r.right>innerWidth||b.tagName==='BUTTON'&&(r.height<48||b.scrollWidth>b.clientWidth+1)}).map(b=>[b.textContent,b.getBoundingClientRect().bottom])"), [], 'everything is in reach at 740x' + h + view);
      assert.ok(await s.eval("(()=>{const b=document.querySelector('[data-step=read]'),g=document.createRange();g.selectNodeContents(b);return new Set([...g.getClientRects()].map(r=>r.top)).size})()") <= 2, 'Read view is not broken up'); clean(s, 'landscape'); await s.close(); }
    ok('at 740 x 320 and 740 x 330 travel, the refusal and every step button are on screen without scrolling');

    p = await page(web + '?phone'); await p.eval("Object.keys(localStorage).filter(k=>k.startsWith('genesis-expedition')).forEach(k=>localStorage.removeItem(k))"); await p.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await p.go(web + '?phone=1'); await p.click('Take off'); await p.until("GenesisApp.session.goal()===null"); await p.click('Descend here'); await p.until("GenesisApp.session.goal()===null&&!!GenesisApp.session.landing()"); await sleep(5000); { const mark = await p.eval(cross); assert.ok(mark && mark.inView && mark.on === 'gx-canvas', 'landing marks in view on the phone: ' + JSON.stringify(mark)); await p.eval('GenesisApp.session.input.turnStep(1,Math.PI/2)'); await sleep(700); const no = await p.eval(cross); assert.ok(no && !no.fits && no.inView && no.on === 'gx-canvas', 'the refused cross on the phone: ' + JSON.stringify(no)); await p.shot('cc04-phone-refused.png'); await p.eval('GenesisApp.session.input.turnStep(-1,Math.PI/2)'); await sleep(600); } await p.until('GenesisApp.view().info().terrain.pending===0');
    assert.equal(await p.eval('document.documentElement.scrollWidth<=innerWidth'), true); assert.deepEqual(await p.eval("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&(b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().right>innerWidth||b.getBoundingClientRect().height<48)).map(b=>b.textContent)"), []); await p.shot('cc04-phone.png'); clean(p, 'phone'); await p.close(); ok('the approach fits an emulated 390 x 844 phone in 3D');

    /* Frame times and memory over a mixed walk and flight, keys held, at 1280 x 800 and one device pixel. */
    p = await page(web + '?timing'); const gpu = await p.eval("(()=>{const g=document.getElementById('gx-canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)})()"); await p.send('Performance.enable');
    const heap = async () => (await p.send('Performance.getMetrics')).metrics.find(m => m.name === 'JSHeapUsedSize').value, down = (code, k, v) => p.send('Input.dispatchKeyEvent', { type: 'keyDown', code, key: k, windowsVirtualKeyCode: v }), up = (code, k, v) => p.send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: k, windowsVirtualKeyCode: v });
    if (await p.eval("GenesisApp.session.scenes.scene()!=='bridge'")) { await p.eval("GenesisApp.session.hold()"); await p.until("GenesisApp.session.landing()&&GenesisApp.session.landing().ok"); await p.click('Land'); await p.until("GenesisApp.session.scenes.scene()==='bridge'"); }
    const m = { gpu, viewport: '1280x800 at 1x', heapStartMB: 0, heapPeakMB: 0, bufferPeakMB: 0, patchPeakMB: 0, patchCapMB: 6 }; m.heapStartMB = await heap() / 1048576;
    const hold = async (keys, ms) => { for (const k of keys) await down(...k); for (let t = 0; t < ms; t += 1000) { if (await p.eval("GenesisApp.session.scenes.scene()==='surface'")) await p.movement(1000); else await sleep(1000); m.heapPeakMB = Math.max(m.heapPeakMB, await heap() / 1048576); const i = await p.eval('(({buffers,terrain})=>({buffers,peak:terrain.peakBytes}))(GenesisApp.view().info())'); m.bufferPeakMB = Math.max(m.bufferPeakMB, i.buffers / 1048576); m.patchPeakMB = Math.max(m.patchPeakMB, i.peak / 1048576); } for (const k of keys) await up(...k); };
    const W = ['KeyW', 'w', 87], A = ['KeyA', 'a', 65], RUN = ['ShiftLeft', 'Shift', 16], UPKEY = ['KeyR', 'r', 82], DOWN = ['KeyF', 'f', 70];
    await p.click('Walk outside'); await sleep(1000); const t0 = Date.now(); await p.eval('GenesisApp.intervals=[]'); await hold([W, RUN], 14000); await hold([W, RUN, A], 4000);
    /* Far from the ship there is Track ship and no Board; walk home, then fly. */
    const foot = await p.eval("({b:[...document.querySelectorAll('#gx-travel button')].map(b=>b.textContent).join(),t:(document.getElementById('gx-track')||{}).textContent,d:GenesisApp.session.place().toRamp})"); assert.ok(foot.d > 100); assert.equal(foot.b, 'Track ship'); assert.match(foot.t, /^Ship ramp \d+ m, (turn (left|right) \d+°|straight ahead)\.$/); await p.click('Track ship'); await p.movement(2300); assert.ok(Math.abs(await p.eval('GenesisApp.session.guide().turn')) < .02, 'Track ship turns to it'); await p.key('KeyM', 'm'); assert.equal(await p.eval('GenesisApp.session.scenes.scene()'), 'surface');
    for (let k = 0; k < 30 && await p.eval('GenesisApp.session.place().toRamp') > 3; k++) { const ms = await p.eval(`(()=>{const s=GenesisApp.session,G=s.core,a=s.guide().turn,d=s.place().toRamp,fast=d>40,t=fast?Math.min(4,(d-10)/14):d/4.7;s.input.turnStep(a<0?-1:1,Math.abs(a)||1e-6);s.input.pulse('moveForward',t);if(fast)s.input.pulse('run',t);return t*1000+500})()`); await p.movement(ms); }
    await p.click('Board the ship'); await p.click('Take off'); await sleep(3000); await hold([W, UPKEY], 10000); await hold([W, RUN], 8000); await hold([W, A], 4000); await hold([W, DOWN], 14000); await hold([W], 6000); await hold([W, UPKEY], 4000);
    m.seconds = (Date.now() - t0) / 1000; const iv = (await p.eval('(()=>{const a=GenesisApp.intervals;GenesisApp.intervals=null;return a})()')).sort((a, b) => a - b), at = q => +iv[Math.min(iv.length - 1, Math.floor(iv.length * q))].toFixed(2);
    Object.assign(m, { frames: iv.length, p50: at(.5), p95: at(.95), p99: at(.99), max: at(1), over33ms: iv.filter(x => x > 33.4).length }); for (const k of Object.keys(m)) if (typeof m[k] === 'number') m[k] = +m[k].toFixed(2);
    assert.ok(m.seconds >= 60, 'timed only ' + m.seconds + ' s'); assert.ok(m.patchPeakMB <= 6); assert.equal(await p.eval('GenesisApp.session.state().recoveries'), 0); clean(p, 'timing'); if (process.env.GENESIS_METRICS) fs.writeFileSync(process.env.GENESIS_METRICS, JSON.stringify(m, null, 1) + '\n'); ok('mixed walk and flight timed: ' + JSON.stringify(m));
    await p.eval("GenesisApp.session.act('pause')"); const flying = await p.eval(pose + "+GenesisApp.session.state().altitude"); await p.close();

    /* A cold start: the whole browser is closed and opened again on the same profile. */
    await quit(); await launch();
    p = await page(file); same(await p.eval(pose), landed); assert.equal(await p.eval('GenesisApp.session.markers()[0].label'), 'Cold'); clean(p, 'cold file'); await p.close();
    p = await page(web); same(await p.eval(pose + "+GenesisApp.session.state().altitude"), flying); assert.equal(await p.eval(`localStorage.getItem(${JSON.stringify(V2)})`), fixture); clean(p, 'cold web'); await p.close(); ok('after a full browser restart both origins reopen the expedition exactly, and the 5.1 save is unchanged');

    /* Straight up and down only: no other motion can hide a height that was not saved. Each step closes the whole browser. */
    p = await page(web); await p.go(web + '?new'); await p.eval("Object.keys(localStorage).filter(k=>k.startsWith('genesis-expedition')).forEach(k=>localStorage.removeItem(k))"); await p.go(web + '?new'); await p.click('Take off'); await p.until('GenesisApp.session.goal()===null');
    const full = `JSON.stringify([GenesisApp.session.state().altitude,GenesisApp.session.scenes.scene(),${pose}])`, high = 'GenesisApp.session.place().elevation', seenAt = [];
    /* loose: the height was still settling by billionths of a metre after the last save */
    const reopen = async (name, was, loose) => { await quit(); await launch(); p = await page(web); const now = await p.eval(full); if (loose) { const a = JSON.parse(now), b = JSON.parse(was); assert.ok(Math.abs(a[0] - b[0]) < 1e-6, name + ': ' + a[0] + ' for ' + b[0]); same(JSON.stringify(a.slice(1)), JSON.stringify(b.slice(1)), name); } else same(now, was, name); seenAt.push(name + ' ' + (await p.eval(high)).toFixed(2) + ' m'); if (await p.eval("document.getElementById('gx-pause').open")) await p.click('Resume'); };
    await p.eval("GenesisApp.session.input.pulse('rise',60)"); await p.until('GenesisApp.session.place().altitude>35'); await p.eval("GenesisApp.session.act('pause')"); await reopen('climb', await p.eval(full));
    /* The case in the cold-climb note: a cold start in the ascent, Climb and nothing else, Escape, and a second cold start. */
    const orbit = async () => { await p.click('Climb to orbit'); await p.until("GenesisApp.session.scenes.scene()==='orbit'&&GenesisApp.session.goal()===null", 'orbit'); assert.ok(await p.eval(high) > 359); };
    assert.equal(await p.eval('GenesisApp.session.scenes.scene()'), 'ascent'); await orbit(); await p.key('Escape', 'Escape'); await p.until("document.getElementById('gx-pause').open"); await reopen('second restart after Climb alone', await p.eval(full));
    await p.eval("GenesisApp.session.input.pulse('fall',9)"); await p.until("GenesisApp.session.scenes.scene()==='descent'"); await sleep(500); await p.eval("GenesisApp.session.act('pause')"); await reopen('descent', await p.eval(full));
    await orbit(); await sleep(12000); await reopen('orbit hold without a pause', await p.eval(full), true);
    const disk = "JSON.stringify(Object.entries(localStorage).sort())", kept = await p.eval(disk); await sleep(22000); await p.eval("GenesisApp.session.act('pause')"); await p.eval('GenesisApp.session.save("hidden")'); assert.equal(await p.eval(disk), kept, 'an idle tab writes nothing'); clean(p, 'heights'); await p.close();
    ok('after a full browser restart a pure change of height is kept exactly (' + seenAt.join(', ') + '), and an idle tab writes nothing in 22 s');
    console.log('genesis host browser: all checks passed');
  } catch (e) { console.error(e); process.exitCode = 1; } finally { await stop(); }
})();
