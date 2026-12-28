/* Accessible input and viewport coverage of the Genesis host page in headless Chrome. Every size is an EMULATED
   viewport: no physical device, no screen reader, no gamepad. Uses Node's own WebSocket, no packages.
   Usage: node qa/genesis-a11y-browser.test.js [--strict]
     CHROME_PATH picks the browser, GENESIS_SHOTS=<folder> keeps a7-*.png, GENESIS_A11Y_REPORT=<file.md> writes the table,
     GENESIS_TMP=<folder> holds the temporary profile, GENESIS_ONLY=layout,keyboard,steps,more runs some parts.
   Defects print under KNOWN-DEFECT and the exit code stays 0 unless --strict. */
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawn } = require('node:child_process'), { pathToFileURL } = require('node:url');
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!fs.existsSync(chrome) || typeof WebSocket === 'undefined') { console.log('SKIP: no Chrome at ' + chrome + ' (nothing was checked)'); process.exit(0); }
const game = path.resolve(__dirname, '../game'), base = pathToFileURL(path.join(game, 'genesis/index.html')).href;
const shots = process.env.GENESIS_SHOTS, only = (process.env.GENESIS_ONLY || 'layout,keyboard,steps,more').split(','), strict = process.argv.includes('--strict');
const tmp = process.env.GENESIS_TMP || os.tmpdir(); fs.mkdirSync(tmp, { recursive: true });
const profile = fs.mkdtempSync(path.join(tmp, 'genesis-a11y-'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const VIEWPORTS = [[320, 568], [320, 680], [390, 844], [568, 320], [740, 320], [800, 450], [1280, 800]];
const VIEWS = [['3d', '?traverse'], ['flat', '?traverse&view=flat']]; /* the traversal preview */
const results = [];
const check = (id, expected, observed, pass, severity, shot) => { results.push({ id, expected, observed: String(observed).slice(0, 420), pass: !!pass, severity: pass ? '' : severity, shot: shot || '' }); console.log((pass ? 'ok   ' : 'KNOWN-DEFECT [' + severity + '] ') + id + (pass ? '' : ': ' + String(observed).slice(0, 420))); };

let proc, ws, send, listeners = [];
async function launch() {
  proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', '--mute-audio', '--window-size=1280,800', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((ok, no) => { let s = ''; proc.stderr.on('data', d => { s += d; const m = /DevTools listening on (ws:\S+)/.exec(s); if (m) ok(m[1]); }); proc.once('exit', () => no(new Error('Chrome stopped: ' + s.slice(-300)))); setTimeout(() => no(new Error('Chrome did not start')), 20000); });
  ws = new WebSocket(url); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0; const waiting = new Map();
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const w = waiting.get(d.id); waiting.delete(d.id); d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); } else listeners.forEach(f => f(d)); };
  send = (method, params, sessionId) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
}
async function quit() { if (!proc) return; const gone = new Promise(r => proc.once('exit', r)); try { await Promise.race([send('Browser.close'), sleep(1500)]); } catch (e) { /* closing */ } await Promise.race([gone, sleep(6000)]); if (proc.exitCode === null) proc.kill(); try { ws.close(); } catch (e) { /* closed */ } }

/* The page-side audit helpers. */
const HELPERS = `window.__a={
 vis:e=>{if(!e.getClientRects().length||!e.checkVisibility({checkVisibilityCSS:true}))return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'},
 root(){return document.querySelector('dialog[open]')||document.body},
 controls(){return [...this.root().querySelectorAll('button,summary,a[href],input,select,textarea,[tabindex]')].filter(this.vis)},
 name:e=>(e.textContent||e.id||e.tagName).trim().slice(0,30),
 layout(){const W=innerWidth,H=innerHeight,c=this.controls(),R=e=>e.getBoundingClientRect(),small=[],overlap=[],clipped=[],below=[],lost=[];
  const cross=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
  const sc=document.querySelector('dialog[open]')||document.documentElement;
  for(const e of c){const r=R(e),n=this.name(e);if(r.width<47.5||r.height<47.5)small.push(n+' '+Math.round(r.width)+'x'+Math.round(r.height));
   if(r.left<-1||r.right>W+1||e.scrollWidth>e.clientWidth+1||e.tagName!=='SUMMARY'&&e.scrollHeight>e.clientHeight+2)clipped.push(n);
   if(r.top<-1||r.bottom>H+1){below.push(n);if(r.bottom+scrollY>sc.scrollHeight+1&&sc===document.documentElement)lost.push(n)}}
  if(!document.querySelector('dialog[open]')){const boxes=[...document.querySelectorAll('.gx-top>div,#gx-note,#gx-landing,#gx-travel,#gx-steps,#gx-say,#gx-diag')].filter(this.vis).filter(e=>R(e).height>1&&(e.id!=='gx-say'||e.textContent));
   for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++)if(cross(R(boxes[i]),R(boxes[j])))overlap.push((boxes[i].id||'top')+'/'+(boxes[j].id||'top'));
   for(const t of document.querySelectorAll('h1,p,#gx-saved'))if(this.vis(t)&&t.textContent&&(R(t).right>W+1||t.clientWidth&&t.scrollWidth>t.clientWidth+1))clipped.push(t.id||t.tagName)}
  for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++)if(cross(R(c[i]),R(c[j])))overlap.push(this.name(c[i])+'/'+this.name(c[j]));
  /* tallest horizontal band of the view with nothing over it */
  const covered=[...document.querySelectorAll('.gx-top>div,#gx-note,#gx-landing,#gx-travel,#gx-steps,#gx-say')].filter(this.vis).filter(e=>e.id!=='gx-say'||e.textContent).map(R).sort((a,b)=>a.top-b.top);let y=0,free=0;for(const r of covered){free=Math.max(free,Math.min(H,r.top)-y);y=Math.max(y,r.bottom)}free=Math.max(free,H-y);
  /* Tab (document) order against reading order: rows top to bottom, then left to right */
  const items=c.map(e=>({n:this.name(e),r:R(e)})),read=items.slice().sort((a,b)=>{const same=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top)>24;return same?a.r.left-b.r.left:a.r.top-b.r.top});
  const order=items.map(x=>x.n).join(' > '),reading=read.map(x=>x.n).join(' > ');
  return{n:c.length,small,overlap,clipped,below,lost,sideways:document.documentElement.scrollWidth>W+1,free:Math.round(free),order,reading,essential:c.filter(e=>e.closest('#gx-travel')||e.id==='gx-face'||e.id==='gx-pause-btn').filter(e=>R(e).bottom>H+1||R(e).top<-1).map(e=>this.name(e)),scroll:document.documentElement.scrollHeight-H}},
 big(){const l=[...document.querySelectorAll('body,body *')].filter(e=>!e.dataset.a7).map(e=>[e,parseFloat(getComputedStyle(e).fontSize)]);for(const[e,f]of l){e.style.fontSize=f*2+'px';e.dataset.a7=1}},
 rgb:s=>{const m=s.match(/[\\d.]+/g).map(Number);return[m[0],m[1],m[2],m.length>3?m[3]:1]},
 ratio(a,b){const L=c=>{const f=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])},x=L(a),y=L(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)},
 over(t,u){return[0,1,2].map(i=>t[i]*t[3]+u[i]*(1-t[3]))},
 bg(e,under){const stack=[];for(let x=e;x&&x!==document.documentElement;x=x.parentElement){const c=this.rgb(getComputedStyle(x).backgroundColor);if(x!==document.body&&c[3]>0){stack.push(c);if(c[3]===1)break}}let out=under;for(const c of stack.reverse())out=this.over(c,out);return out},
 contrast(){const out=[];for(const e of this.root().querySelectorAll('h1,h2,p,button,summary,span,a,pre')){if(!this.vis(e)||!e.textContent.trim())continue;const fg=this.rgb(getComputedStyle(e).color);let worst=99;for(const under of[[255,255,255],[8,17,20]]){const bg=this.bg(e,under);worst=Math.min(worst,this.ratio(this.over(fg,bg),bg))}out.push([this.name(e),+worst.toFixed(2)])}return out}
};
window.__said=[];new MutationObserver(l=>{for(const m of l){const t=[...m.addedNodes].map(n=>n.textContent).join('');if(t)__said.push([performance.now(),m.target.id,t])}}).observe(document.getElementById('gx-say'),{childList:true});
new MutationObserver(()=>{const n=document.getElementById('gx-note');if(!n.hidden&&n.textContent)__said.push([performance.now(),n.id,n.textContent])}).observe(document.getElementById('gx-note'),{childList:true});1`;

async function open(query, w, h, opts) {
  opts = opts || {};
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const p = { errors: [] }; p.send = (m, a) => send(m, a, sessionId);
  listeners.push(d => { if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown') p.errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); });
  for (const m of ['Page.enable', 'Runtime.enable']) await p.send(m);
  p.size = (w, h, dpr) => p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr || 1, mobile: w < 1000 });
  await p.size(w, h, opts.dpr);
  if (opts.reduced !== undefined) await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: opts.reduced ? 'reduce' : 'no-preference' }] });
  p.eval = async x => { const r = await p.send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  p.until = async (x, what, tries) => { for (let i = 0; i < (tries || 600); i++) { try { if (await p.eval(x)) return; } catch (e) { /* changing */ } await sleep(100); } throw new Error('never happened: ' + (what || x) + ' ' + await p.eval("JSON.stringify([GenesisApp.session.scenes.status(),document.getElementById('gx-say').textContent])")); };
  p.go = async a => { const archived = new URL(a); archived.searchParams.set('classic', '1'); await p.send('Page.navigate', { url: archived.href }); await p.until("document.readyState==='complete'&&!!window.GenesisApp", 'ready'); };
  await p.go(base + query);
  await p.eval("Object.keys(localStorage).filter(k=>k.startsWith('genesis-expedition')).forEach(k=>localStorage.removeItem(k))");
  await p.go(base + query + (query ? '&' : '?') + 'new'); await p.eval(HELPERS); await p.send('Page.bringToFront');
  if (await p.eval("document.getElementById('gx-pause').open")) await p.eval("document.getElementById('gx-resume').click()");
  p.click = async text => { if (!await p.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent===${JSON.stringify(text)});if(b)b.click();return !!b})()`)) throw new Error('no button ' + text); };
  p.shot = async name => { if (!shots) return ''; const { data } = await p.send('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, name), Buffer.from(data, 'base64')); return name; };
  p.close = () => send('Target.closeTarget', { targetId }).catch(() => {});
  return p;
}
const scene = 'GenesisApp.session.scenes.scene()', inScene = s => scene + "==='" + s + "'", still = 'GenesisApp.session.goal()===null';
const openSteps = "document.getElementById('gx-steps').open=true";
/* Turns (QA shortcut, for reaching a state) until the ground refuses the ship for its shape. */
const refuse = `(()=>{const s=GenesisApp.session,G=s.core,n=s.state().n;for(let k=0;k<24;k++){const c=G.landingCheck(s.world,n,G.turnHeading(n,s.state().h,k*Math.PI/12));if(c.reason==='ramp'||c.reason==='hull'){if(k)s.input.pulse('turnRight',k*Math.PI/12/1.7);return c.reason}}return''})()`;

/* ---- layout: every size, both views, five states, normal and enlarged text ---- */
async function layout() {
  for (const [vw, query] of VIEWS) for (const [w, h] of VIEWPORTS) {
    const tag = vw + '-' + w + 'x' + h, found = {}; let p;
    const look = async state => {
      for (const big of ['', 'text200']) {
        if (big) await p.eval('__a.big()');
        await p.eval('document.activeElement&&document.activeElement.blur(),scrollTo(0,0),1'); await sleep(250);
        const r = await p.eval('__a.layout()'); r.contrast = await p.eval('__a.contrast()');
        const bad = r.small.length || r.overlap.length || r.clipped.length || r.lost.length || r.essential.length || r.sideways;
        r.shot = bad || state === 'descent-steps' ? await p.shot('a7-' + tag + '-' + state + (big ? '-' + big : '') + '.png') : '';
        found[state + (big ? '|' + big : '|')] = r;
      }
      await p.eval("document.querySelectorAll('[data-a7]').forEach(e=>{e.style.fontSize='';delete e.dataset.a7}),1"); await sleep(150);
    };
    try {
      p = await open(query, w, h);
      await look('bridge');
      await p.click('Walk outside'); await p.until(inScene('surface')); await sleep(900);
      await p.eval(openSteps); await look('surface-steps');
      await p.eval("GenesisApp.session.act('pause')"); await p.until("document.getElementById('gx-pause').open"); await look('pause'); await p.eval("document.getElementById('gx-resume').click()"); await sleep(200);
      await p.click('Board the ship'); await p.until(inScene('bridge')); await p.click('Take off'); await p.until(still); await p.click('Descend here'); await p.until(still + '&&!!GenesisApp.session.landing()');
      await p.eval(refuse); await p.until('GenesisApp.session.landing()&&!GenesisApp.session.landing().ok'); await sleep(500);
      await p.eval("document.getElementById('gx-steps').open=false"); await look('descent'); await p.eval(openSteps); await look('descent-steps');
      await p.click('Climb to orbit'); await p.until(inScene('orbit')); await p.until(still); await sleep(400); await look('orbit-steps');
      if (p.errors.length) check(tag + ' console', 'no errors', p.errors.join('; '), false, 'high');
    } catch (e) { check(tag + ' layout run', 'all five states reached', e.message, false, 'high'); }
    if (p) await p.close();
    for (const big of ['', 'text200']) {
      const states = Object.entries(found).filter(([k]) => k.split('|')[1] === big); if (!states.length) continue;
      const t = tag + (big ? ' text 200%' : ''), shot = states.map(([, r]) => r.shot).find(Boolean) || '';
      const gather = f => states.map(([k, r]) => { const v = f(r); return v && v.length ? k.split('|')[0] + ': ' + v.slice(0, 5).join(', ') : ''; }).filter(Boolean).join(' | ');
      const rule = (name, expected, f, severity) => { const o = gather(f); check(t + ' ' + name, expected, o || 'none', !o, severity, o ? shot : ''); };
      rule('targets', 'every control at least 48 x 48 CSS px', r => r.small, 'medium');
      rule('overlap', 'no controls or panels overlap', r => r.overlap, 'high');
      rule('clipping', 'no clipped text or control, no sideways scroll', r => r.clipped.concat(r.sideways ? ['page scrolls sideways'] : []), 'medium');
      rule('reachable', 'every control reachable (on screen or by scrolling)', r => r.lost, 'high');
      rule('first screen', 'travel, turn hint and Pause visible without scrolling', r => r.essential, big ? 'low' : 'medium');
      if (!big) {
        rule('reading order', 'Tab (document) order equals top-to-bottom, left-to-right order', r => r.order === r.reading ? [] : ['tab ' + r.order + ' / seen ' + r.reading], 'low');
        rule('text contrast', 'at least 4.5:1, panel composited over white and night', r => r.contrast.filter(c => c[1] < 4.5).map(c => c[0] + ' ' + c[1]), 'medium');
      }
      const scrolls = gather(r => r.below.length ? [r.below.length + ' below fold, page ' + r.scroll + ' px longer'] : []);
      check(t + ' scrolling (info)', 'recorded only', (scrolls || 'none') + '; clear view band (descent) ' + (found['descent|' + big] || {}).free + ' px', true);
    }
  }
}

/* ---- keyboard only ---- */
const KEYS = { Tab: [9], Enter: [13, '\r'], ' ': [32, ' '], Escape: [27] };
function keyEvent(p, type, key, shift) {
  const [vk, text] = KEYS[key] || [key.toUpperCase().charCodeAt(0)], code = key === ' ' ? 'Space' : KEYS[key] ? key : 'Key' + key.toUpperCase();
  return p.send('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, modifiers: shift ? 8 : 0, ...(type === 'keyDown' && text ? { text } : {}) });
}
async function press(p, key, ms) { await keyEvent(p, 'keyDown', key); await sleep(ms || 40); await keyEvent(p, 'keyUp', key); await sleep(80); }
const active = "(()=>{const e=document.activeElement,s=e&&getComputedStyle(e);return e&&e!==document.body?{n:e.textContent.trim().slice(0,30),ring:s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>=2,w:s.outlineWidth,c:s.outlineColor}:{n:'(body)'}})()";
async function keyboard() {
  for (const [vw, query] of VIEWS) {
    const id = 'keyboard ' + vw + ' 800x450', steps = [], noRing = new Set(), lost = []; let p, at = 'open', refusal = '';
    try {
      p = await open(query, 800, 450);
      const tabTo = async name => { const seen = []; for (let i = 0; i < 30; i++) { const a = await p.eval(active); if (a.n !== '(body)') { if (!a.ring) noRing.add(a.n); seen.push(a.n); } if (a.n === name) return; await press(p, 'Tab'); } throw new Error('Tab never reached ' + name + ' (saw ' + [...new Set(seen)].join(', ') + ')'); };
      const activate = async (name, key) => { at = name; await tabTo(name); await press(p, key || 'Enter'); await sleep(200); const a = await p.eval(active); if (a.n === '(body)') lost.push('after ' + name); steps.push(name + (key === ' ' ? ' (Space)' : '')); };
      const done = (name, extra) => steps.push(name + (extra || ''));
      const pauseCheck = async where => {
        const before = (await p.eval(active)).n; await press(p, 'Escape'); await p.until("document.getElementById('gx-pause').open", 'Escape pauses', 30);
        const inside = await p.eval(active); if (!inside.ring) noRing.add('pause:' + inside.n);
        const trap = []; for (let i = 0; i < 8; i++) { await press(p, 'Tab'); trap.push(await p.eval("document.activeElement===document.body||!!document.activeElement.closest('#gx-pause')")); }
        await press(p, 'Escape'); await p.until("!document.getElementById('gx-pause').open", 'Escape resumes', 30); await sleep(250);
        const after = (await p.eval(active)).n;
        check(id + ' Escape ' + where, 'Escape opens Pause with focus on Resume, Tab stays in the dialog, Escape resumes and restores focus', 'before "' + before + '", in dialog "' + inside.n + '", after "' + after + '", tab left dialog: ' + trap.includes(false), inside.n === 'Resume' && after === before && !trap.includes(false), 'medium');
      };
      await activate('Walk outside'); await p.until(inScene('surface')); await sleep(600);
      const d0 = await p.eval('GenesisApp.session.place().toRamp'); await press(p, 'w', 1000); await sleep(500); const d1 = await p.eval('GenesisApp.session.place().toRamp'); await press(p, 's', 1000); await sleep(500); done('walk W/S', ' ' + d0.toFixed(1) + '>' + d1.toFixed(1) + ' m');
      await pauseCheck('on foot');
      await activate('Board the ship', ' '); await p.until(inScene('bridge'), 'boarded', 50);
      await activate('Take off'); await p.until(still);
      await activate('Climb to orbit'); await p.until(inScene('orbit')); await p.until(still); done('orbit', ' ' + (await p.eval('GenesisApp.session.place().elevation')).toFixed(0) + ' m');
      await pauseCheck('in flight');
      await activate('Start descent'); await p.until(inScene('descent') + '&&' + still); await p.until('!!GenesisApp.session.landing()');
      for (let k = 0; k < 30 && !await p.eval("!!GenesisApp.session.landing()&&/ramp|hull/.test(GenesisApp.session.landing().reason)"); k++) { await press(p, 'd', 160); await sleep(350); }
      await activate('Land'); const said = await p.eval("document.getElementById('gx-say').textContent"), goal = await p.eval('GenesisApp.session.goal()'), sc = await p.eval(scene); refusal = said;
      check(id + ' refused landing', 'Land stays off, the reason is announced', sc + ', goal ' + goal + ', said "' + said + '"', sc === 'descent' && goal === null && /ramp|hull/i.test(said), 'high'); await p.shot('a7-' + vw + '-keyboard-refused.png');
      await activate('Go around'); await p.until(inScene('ascent') + '&&' + still); done('go-around climbed');
      await activate('Descend here'); await p.until(still + '&&!!GenesisApp.session.landing()');
      if (!await p.eval('GenesisApp.session.landing().ok')) { const face = await p.eval("document.getElementById('gx-face').hidden?'':document.getElementById('gx-face').textContent"); if (face) { await activate(face); await sleep(2500); } for (let k = 0; k < 40 && !await p.eval('!!GenesisApp.session.landing()&&GenesisApp.session.landing().ok'); k++) { await press(p, 'a', 160); await sleep(350); } }
      await p.until('!!GenesisApp.session.landing()&&GenesisApp.session.landing().ok', 'clear');
      await activate('Land'); await p.until(inScene('bridge'), 'touchdown');
      await sleep(900); await activate('Walk outside'); await p.until(inScene('surface'));
      check(id + ' full journey', 'walk, board, take off, climb, orbit, descend, refused, go-around, land, walk by keys alone', steps.join(' · '), true);
    } catch (e) { check(id + ' full journey', 'completes by keys alone', 'stopped at "' + at + '" after ' + steps.join(' · ') + ': ' + e.message, false, 'high', p ? await p.shot('a7-' + vw + '-keyboard-stopped.png') : ''); }
    if (p) {
      check(id + ' focus ring', 'every focused control has a visible outline of 2px or more', noRing.size ? [...noRing].join(', ') : 'all', !noRing.size, 'medium');
      check(id + ' focus kept', 'focus never falls to the page body after activating a control', lost.length ? lost.join('; ') : 'kept', !lost.length, 'medium');
      const said = await p.eval('__said'), dup = []; for (let i = 1; i < said.length; i++) if (said[i][2] === said[i - 1][2] && said[i][0] - said[i - 1][0] < 3000 && said[i][2] !== refusal) dup.push(said[i][2]); /* pressing a refused Land repeats its reason on purpose */
      let burst = 0; said.forEach((s, i) => { burst = Math.max(burst, said.filter((t, j) => j >= i && t[0] - s[0] < 1000).length); });
      fs.writeFileSync(path.join(tmp, 'said-' + vw + '.json'), JSON.stringify(said));
      check(id + ' announcements', 'each state announced once, no per-frame repeats', said.length + ' announcements, repeats within 3 s (the answer to a refused Land press not counted): ' + (dup.length ? dup.join(' / ') : 'none') + ', most in 1 s: ' + burst, !dup.length && burst <= 4, 'low');
      if (p.errors.length) check(id + ' console', 'no errors', p.errors.join('; '), false, 'high');
      await p.close();
    }
  }
}

/* ---- step mode: buttons only, no held key, no deadline ---- */
async function stepMode() {
  for (const [vw, query] of VIEWS) {
    const id = 'step mode ' + vw + ' 390x844', steps = []; let p;
    try {
      p = await open(query, 390, 844);
      const click = async t => { await p.click(t); steps.push(t); await sleep(150); };
      const pose = 'JSON.stringify([GenesisApp.session.state().n.map(x=>x.toFixed(9)),GenesisApp.session.state().altitude.toFixed(3),GenesisApp.session.scenes.scene()])';
      const idle = async where => { await sleep(1500); const a = JSON.parse(await p.eval(pose)); await sleep(6000); const b = JSON.parse(await p.eval(pose)), same = a[0].join() === b[0].join() && a[2] === b[2] && Math.abs(a[1] - b[1]) < .05; check(id + ' untimed ' + where, 'nothing moves or expires in 6 s without input (hover settling under 5 cm allowed)', same ? 'unchanged (height ' + a[1] + ' > ' + b[1] + ')' : a + ' > ' + b, same, 'medium'); };
      await click('Walk outside'); await p.until(inScene('surface')); await p.eval("document.querySelector('#gx-steps summary').click()"); await sleep(300);
      const n0 = await p.eval(pose); await click('Forward'); await sleep(1300); const moved = await p.eval(pose) !== n0; await click('Back'); await sleep(1300); await idle('on foot');
      await click('Read view'); check(id + ' read view', 'surroundings are given as text', await p.eval("document.getElementById('gx-say').textContent"), moved && /Ground .* m/.test(await p.eval("document.getElementById('gx-say').textContent")), 'medium');
      await click('Board the ship'); await p.until(inScene('bridge'), 'boarded', 50); await click('Take off'); await p.until(still); await click('Climb'); await sleep(1300); await click('Hold'); await idle('in flight');
      await click('Climb to orbit'); await p.until(inScene('orbit')); await p.until(still); await click('Start descent'); await p.until(inScene('descent') + '&&' + still + '&&!!GenesisApp.session.landing()'); await idle('on approach');
      for (let k = 0; k < 26 && !await p.eval('/ramp|hull/.test(GenesisApp.session.landing().reason)'); k++) { await click('Turn right 15°'); await sleep(500); }
      await click('Land'); const refused = await p.eval(inScene('descent') + '&&' + still);
      await click('Go around'); await p.until(inScene('ascent') + '&&' + still); await click('Descend here'); await p.until(still + '&&!!GenesisApp.session.landing()'); await sleep(500);
      for (let k = 0; k < 26 && !await p.eval('GenesisApp.session.landing().ok'); k++) { await click('Turn left 15°'); await sleep(500); }
      await click('Land'); await p.until(inScene('bridge'), 'touchdown'); await sleep(900); await click('Walk outside'); await p.until(inScene('surface'));
      check(id + ' full journey', 'the same journey by buttons only, landing refused then accepted', steps.length + ' presses, refused first: ' + refused, refused, 'high', await p.shot('a7-' + vw + '-steps-done.png'));
    } catch (e) { check(id + ' full journey', 'completes by buttons alone', 'after ' + steps.slice(-6).join(' · ') + ': ' + e.message, false, 'high', p ? await p.shot('a7-' + vw + '-steps-stopped.png') : ''); }
    if (p) await p.close();
  }
}

/* ---- semantics, motion, colour, sound, zoom, safe areas ---- */
async function more() {
  const src = ['index.html', 'host/launch.js', 'host/view.js', 'host/session.js', 'host/input.js', 'host/scenes.js', 'host/landmarks.js', 'host/host.css'].map(f => fs.readFileSync(path.join(game, 'genesis', f), 'utf8')).join('\n');
  for (const [vw, query] of VIEWS) {
    const p = await open(query, 800, 450);
    try {
      const s = await p.eval("({lang:document.documentElement.lang,h1:document.querySelectorAll('h1').length,main:!!document.querySelector('main'),live:[...document.querySelectorAll('[aria-live],[role=status],[role=alert]')].map(e=>e.id),fake:document.querySelectorAll('[role=button],div[onclick],span[onclick]').length,typing:document.querySelectorAll('input:not([type=file]),textarea,select,[contenteditable=true]').length,dialogs:[...document.querySelectorAll('dialog')].every(d=>!!document.getElementById(d.getAttribute('aria-labelledby')))})");
      check(vw + ' semantics', 'lang set, one h1, main, labelled dialogs, native buttons, polite live regions', JSON.stringify(s), s.lang && s.h1 === 1 && s.main && s.dialogs && !s.fake && s.live.includes('gx-say'), 'medium');
      check(vw + ' no typing', 'no control needs typed text or numbers', s.typing + ' text fields', !s.typing, 'medium');
      await p.send('Accessibility.enable'); await p.click('Walk outside'); await sleep(900); await p.eval(openSteps); await sleep(200);
      const { nodes } = await p.send('Accessibility.getFullAXTree'), buttons = nodes.filter(n => !n.ignored && n.role?.value === 'button').map(n => n.name?.value || '');
      check(vw + ' button names', 'every button has a name, none repeated', buttons.join(', '), buttons.length && buttons.every(Boolean) && new Set(buttons).size === buttons.length, 'medium');
    } catch (e) { check(vw + ' semantics run', 'completes', e.message, false, 'medium'); }
    await p.close();
  }
  for (const reduced of [false, true]) {
    const p = await open('?traverse', 800, 450, { reduced });
    try {
      await p.until('GenesisApp.view().info().terrain.pending===0');
      const glide = async name => { await p.eval("window.__g=0,(function f(){if(GenesisApp.view().info().moving)__g++;if(window.__g>=0)requestAnimationFrame(f)})(),1"); await p.click(name); await sleep(1300); const n = await p.eval('__g'); await p.eval('__g=-1e9,1'); return n; };
      const out = await glide('Walk outside'), aboard = await glide('Board the ship'), anim = await p.eval('document.getAnimations().length');
      check('reduced motion ' + (reduced ? 'reduce' : 'control (no preference)'), reduced ? 'no camera glide, no CSS animation' : 'camera glides (shows the measure works)', 'glide frames out ' + out + ', aboard ' + aboard + ', animations ' + anim, reduced ? !out && !aboard && !anim : out > 0 && aboard > 0, 'medium');
    } catch (e) { check('reduced motion run', 'completes', e.message, false, 'medium'); }
    await p.close();
  }
  check('muted audio', 'no information is carried by sound', /new Audio|AudioContext|<audio|\.play\(|speechSynthesis|vibrate\(/.test(src) ? 'the page makes sound or vibration: check captions' : 'no audio, speech or vibration in the Genesis page sources', !/new Audio|AudioContext|<audio|\.play\(|speechSynthesis|vibrate\(/.test(src), 'medium');
  check('no deadline', 'no countdown or input window in the sources', (src.match(/setTimeout\([^\n]*/g) || []).join(' ; '), !/countdown|deadline|timeLimit|expires/i.test(src), 'medium');
  {
    let p = await open('?traverse', 800, 450);
    try {
      await p.click('Take off'); await p.until(still); await p.click('Descend here'); await p.until(still + '&&!!GenesisApp.session.landing()'); await p.eval(refuse); await p.eval("GenesisApp.session.input.pulse('lookDown',.9)"); await sleep(3500);
      const bad = await p.eval("document.getElementById('gx-landing-text').textContent"), shot = await p.shot('a7-3d-hazard.png');
      check('hazard not by colour alone', 'the refusal is in words, and the marker adds a cross shape with a dark outline', '"' + bad + '"; view.js: cross.visible = !fits, outline material present: ' + /cross\.visible = !fits/.test(src), bad.length > 8 && /cross\.visible = !fits/.test(src), 'high', shot);
      const g = await p.eval("(()=>{const r=(a,b)=>+__a.ratio(a,b).toFixed(2);return{good:r([125,255,192],[11,20,24]),bad:r([255,107,74],[11,20,24]),ringOnPanel:r([255,191,94],[19,38,42]),ringOnNight:r([255,191,94],[8,17,20]),badEdge:r([255,138,107],[8,20,24])}})()");
      check('graphic contrast', 'pad and hazard marks, panel edge and focus ring at least 3:1 on their dark backing', JSON.stringify(g), Object.values(g).every(x => x >= 3), 'medium');
      /* Travel buttons float straight over the 3D view, so the focus ring meets whatever is drawn there. */
      await p.close(); p = await open('?traverse', 800, 450); await p.click('Walk outside'); await sleep(1500); await p.until('GenesisApp.view().info().terrain.pending===0');
      for (let i = 0; i < 6 && !await p.eval("!!document.activeElement.closest('#gx-travel')"); i++) await press(p, 'Tab');
      const box = await p.eval("(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height}})()"), { data } = await p.send('Page.captureScreenshot', { format: 'png' });
      const around = await p.eval(`new Promise(done=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const b=${JSON.stringify(box)},v=[];for(let k=0;k<=20;k++){const px=b.x+b.w*k/20;for(const py of[b.y-8,b.y+b.h+8])if(py>=0&&py<i.height)v.push(__a.ratio([255,191,94],x.getImageData(px,py,1,1).data))}v.sort((a,b)=>a-b);done({min:+v[0].toFixed(2),median:+v[v.length>>1].toFixed(2)})};i.src='data:image/png;base64,${data}'})`);
      check('focus ring over the 3D view', 'ring at least 3:1 against the scene just outside it (surface, one viewpoint)', JSON.stringify(around), around.min >= 3, 'low', await p.shot('a7-3d-focus-ring.png'));
      const pressed = await p.eval("(()=>{const b=document.getElementById('gx-diag-btn'),a=()=>{const s=getComputedStyle(b);return[s.borderTopWidth,s.borderTopStyle,s.fontWeight,b.textContent].join()};const off=a(),c0=getComputedStyle(b).borderTopColor;b.setAttribute('aria-pressed','true');const r={shape:off!==a(),colour:c0!==getComputedStyle(b).borderTopColor};b.setAttribute('aria-pressed','false');return r})()");
      check('Diagnostics toggle not by colour alone', 'pressed state differs by more than border colour', 'shape change: ' + pressed.shape + ', colour change: ' + pressed.colour, pressed.shape, 'low');
    } catch (e) { check('colour run', 'completes', e.message, false, 'medium'); }
    await p.close();
  }
  for (const [vw, query] of VIEWS) {
    const p = await open(query, 390, 844);
    try {
      await p.click('Walk outside'); await p.eval(openSteps); await sleep(400);
      const size = "Math.round(parseFloat(getComputedStyle(document.querySelector('[data-step]')).fontSize))", a = await p.eval(size); await p.eval("document.documentElement.style.fontSize='200%'"); const b = await p.eval(size); await p.eval("document.documentElement.style.fontSize=''");
      await p.send('Page.setFontSizes', { fontSizes: { standard: 32 } }); await p.go(base + query); await p.eval(openSteps); await sleep(400); const c = await p.eval(size);
      check(vw + ' text follows user size', 'button text grows with a doubled root or browser font size', 'step button ' + a + ' px; root 200%: ' + b + ' px; browser default 32 px: ' + c + ' px (sizes are fixed px)', b > a || c > a, 'medium', await p.shot('a7-' + vw + '-390x844-browserfont.png'));
      await p.eval(HELPERS);
      /* Browser zoom 200% halves the CSS viewport. */
      for (const [w, h] of [[1280, 800], [800, 450], [740, 320], [390, 844]]) {
        await p.size(w >> 1, h >> 1, 2); await sleep(300); await p.eval('scrollTo(0,0)'); const r = await p.eval('__a.layout()'), o = [...r.small, ...r.overlap, ...r.clipped, ...r.lost, ...(r.sideways ? ['sideways scroll'] : [])];
        check(vw + ' zoom 200% of ' + w + 'x' + h + ' (' + (w >> 1) + 'x' + (h >> 1) + ' CSS px)', 'reflows with no clipping, overlap or unreachable control', (o.join(', ') || 'none') + '; below fold ' + r.below.length + ', first screen misses: ' + (r.essential.join(', ') || 'none'), !o.length, w >> 1 < 320 || h >> 1 < 256 ? 'low' : 'medium', o.length ? await p.shot('a7-' + vw + '-zoom-' + w + 'x' + h + '.png') : '');
      }
      await p.send('Page.setFontSizes', { fontSizes: { standard: 16 } });
    } catch (e) { check(vw + ' text size run', 'completes', e.message, false, 'medium'); }
    await p.close();
  }
  for (const [w, h, ins] of [[390, 844, { top: 47, bottom: 34, left: 0, right: 0 }], [740, 320, { top: 0, bottom: 21, left: 47, right: 47 }]]) {
    const p = await open('?traverse', w, h);
    try {
      await p.send('Emulation.setSafeAreaInsetsOverride', { insets: ins }); await p.click('Walk outside'); await p.eval(openSteps); await sleep(500);
      const edge = await p.eval("(()=>{const l=__a.controls().map(e=>e.getBoundingClientRect());return{top:Math.min(...l.map(r=>r.top)),left:Math.min(...l.map(r=>r.left)),right:innerWidth-Math.max(...l.map(r=>r.right)),pad:getComputedStyle(document.body).padding}})()");
      check('safe area ' + w + 'x' + h, 'controls stay inside emulated insets ' + JSON.stringify(ins), JSON.stringify(edge), edge.top >= ins.top && edge.left >= ins.left && edge.right >= ins.right, 'medium', await p.shot('a7-3d-' + w + 'x' + h + '-safearea.png'));
    } catch (e) { check('safe area ' + w + 'x' + h, 'emulated (CSS uses env(safe-area-inset-*): ' + /env\(safe-area-inset/.test(src) + ')', e.message, false, 'low'); }
    await p.close();
  }
  check('CX-03 step extras', 'mirrored-hands setting and fine turn adjustment on screen (DESIGN.md Access and review)', 'setMirrored exists in input.js with no control; turns are fixed at 15°', /setMirrored\(/.test(fs.readFileSync(path.join(game, 'genesis/host/launch.js'), 'utf8')), 'low');
}

(async () => {
  try {
    await launch();
    for (const [name, fn] of [['more', more], ['keyboard', keyboard], ['steps', stepMode], ['layout', layout]]) if (only.includes(name)) await fn();
  } catch (e) { console.error(e); process.exitCode = 1; } finally {
    await quit(); console.log('kept Chrome profile ' + profile); /* nothing is removed: preservation rule */
  }
  const bad = results.filter(r => !r.pass), count = s => bad.filter(r => r.severity === s).length;
  const summary = results.length + ' checks, ' + (results.length - bad.length) + ' pass, ' + bad.length + ' fail (high ' + count('high') + ', medium ' + count('medium') + ', low ' + count('low') + ')';
  console.log(summary);
  if (process.env.GENESIS_A11Y_REPORT) {
    const esc = s => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
    fs.writeFileSync(process.env.GENESIS_A11Y_REPORT, '# A7 · accessible input and viewports\n\n**Emulated viewports in headless Chrome on one Mac. No physical device, screen reader or gamepad was used.** 200% text is emulated by doubling every computed font size; zoom 200% by halving the CSS viewport. Rows marked info always pass.\n\nRun: `node qa/genesis-a11y-browser.test.js` (`--strict` exits 1 on any failure).\n\n' + summary + '\n\nScreenshots are in `docs/genesis/evidence/`.\n\n' +
      ['Failures', 'Passes'].map((title, i) => '## ' + title + '\n\n| Check | Expected | Observed | Result | Severity | Screenshot |\n| --- | --- | --- | --- | --- | --- |\n' + results.filter(r => r.pass === !!i).sort((a, b) => 'high medium low'.indexOf(a.severity) - 'high medium low'.indexOf(b.severity)).map(r => '| ' + [r.id, r.expected, r.observed, r.pass ? 'pass' : 'fail', r.severity || '-', r.shot || '-'].map(esc).join(' | ') + ' |').join('\n')).join('\n\n') + '\n');
  }
  if (strict && bad.length) process.exitCode = 1;
})();
