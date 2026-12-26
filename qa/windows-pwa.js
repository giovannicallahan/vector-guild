// node qa/windows-pwa.js  (Playwright + Edge, or set PLAYWRIGHT_PATH and CHROME_PATH)
// Use --local to test the checkout. Both modes create a disposable profile.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
let site = 'https://mirascosmos.space/';
let preview;
const errors = [];

async function launch(profile, offline) {
  // Block DNS as well as emulating offline mode, including for worker processes.
  const args = ['--disable-background-networking'];
  if (offline) args.push('--host-resolver-rules=MAP mirascosmos.space ~NOTFOUND');
  const context = await chromium.launchPersistentContext(profile, {
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'msedge' }),
    offline, args, headless: true, acceptDownloads: true, serviceWorkers: 'allow',
    locale: 'en-US', viewport: { width: 1366, height: 768 }
  });
  context.setDefaultTimeout(30000);
  context.on('weberror', error => errors.push(error.error().message));
  return context;
}

async function home(page) {
  await page.locator('.mcs-cosmos[data-renderer]').waitFor();
  assert.equal(await page.locator('.mc-welcome[open]').count(), 0);
  assert.equal(await page.locator('#mc-title').innerText(), 'Choose a universe');
  assert.deepEqual(await page.locator('.mcs-name').allTextContents(),
    ['Mathematics', 'Likelihood', 'Science', 'Logic', 'Quantum']);
}

async function manifest(page) {
  const app = await page.evaluate(async () => {
    const url = document.querySelector('link[rel=manifest]').href;
    const response = await fetch(url);
    if (!response.ok) throw Error('Cannot load ' + url);
    const m = await response.json();
    for (const icon of m.icons) {
      const image = new Image();
      image.src = new URL(icon.src, url).href;
      await image.decode();
      if (icon.sizes !== image.naturalWidth + 'x' + image.naturalHeight) throw Error('Bad icon ' + icon.src);
    }
    return { name: m.name, short: m.short_name, display: m.display, icons: m.icons,
      start: new URL(m.start_url, url).href, scope: new URL(m.scope, url).href,
      version: document.querySelector('meta[name=application-version]').content };
  });
  assert.equal(app.name, 'Mira’s Cosmos');
  assert.equal(app.short, app.name);
  assert.equal(app.display, 'standalone');
  assert.equal(app.start, site + 'index.html');
  assert.equal(app.scope, site);
  for (const [sizes, purpose] of [['192x192', 'any'], ['512x512', 'any'], ['512x512', 'maskable']]) {
    assert.ok(app.icons.some(i => i.sizes === sizes && (i.purpose || 'any').split(' ').includes(purpose)));
  }
  return app;
}

const save = page => page.evaluate(() => JSON.parse(localStorage.getItem('vector-guild-save-v2')));
const totals = page => page.evaluate(() => [VGSave.totalSolved(), VGSave.totalXp()]);

async function dataLesson(page, resume) {
  await page.locator('[data-planet=chance]').click();
  await page.locator('[data-planet=data]').click();
  const land = page.locator('.mc-info .mc-land');
  assert.match(await land.innerText(), resume ? /Continue/i : /Start mission/i);
  await land.click();
  await page.locator('#question').waitFor();
  assert.equal(new URL(page.url()).searchParams.get('realm'), 'data');
}

async function backup(page) {
  await page.getByRole('button', { name: 'Flight log' }).click();
  await page.getByRole('button', { name: /Back up (now|or restore save)/i }).click();
  const before = await save(page);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download backup' }).click()
  ]);
  assert.match(download.suggestedFilename(), /\.json$/i);
  assert.deepEqual(JSON.parse(await fs.readFile(await download.path(), 'utf8')), before);
  // Downloading adds a backup timestamp to the live save.
  return save(page);
}

async function run(profile) {
  let context;
  try {
    context = await launch(profile, false);
    assert.ok(!(await context.storageState()).origins.some(o => o.origin === new URL(site).origin));
    let page = context.pages()[0] || await context.newPage();
    const initial = await page.goto(site, { waitUntil: 'domcontentloaded', timeout: 60000 });
    assert.ok(initial.ok());
    await page.locator('.mc-welcome[open] .mcw-skip').click();
    await home(page);
    assert.deepEqual(await totals(page), [0, 0]);
    const app = await manifest(page);
    console.log(process.platform, app.name, app.version, 'clean launch and manifest OK. Waiting for offline install...');
    await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated',
      null, { timeout: 300000, polling: 750 });
    assert.ok(await page.evaluate(async () => !!(await caches.match('precache-complete'))));
    console.log('Worker active and offline assets installed');
    await dataLesson(page, false);
    const question = await page.locator('#question').innerText();
    const values = question.match(/\d+/g).map(Number);
    assert.equal(values.length, 3, question);
    const [start, tick, steps] = values;
    await page.locator('#answer').fill(String(start + tick * steps));
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await page.locator('.win').waitFor();
    assert.deepEqual(await totals(page), [1, 10]);
    await page.goto(app.start, { waitUntil: 'domcontentloaded' });
    await home(page);
    const stored = await backup(page);
    assert.deepEqual(stored.realms.data.solved, ['v1']);
    console.log('Data mission and JSON backup OK. Restarting offline...');
    // Also shut off the loopback server. A worker may bypass offline emulation.
    if(preview){ await preview.close(); preview=null; }
    assert.equal(await page.evaluate(() => navigator.serviceWorker.controller?.state), 'activated');
    await context.close();
    context = await launch(profile, true);
    page = context.pages()[0] || await context.newPage();
    const offline = await page.goto(app.start, { waitUntil: 'domcontentloaded' });
    assert.ok(offline.ok() && offline.fromServiceWorker(), 'Expected a service worker response');
    assert.ok(await page.evaluate(() => fetch('sw.js', { cache: 'no-store' }).then(() => false, () => true)),
      'Uncached request succeeded while offline');
    console.log('Service worker relaunched without network. navigator.onLine:', await page.evaluate(() => navigator.onLine));
    await home(page);
    assert.deepEqual(await manifest(page), app);
    assert.deepEqual(await save(page), stored);
    assert.deepEqual(await totals(page), [1, 10]);
    assert.deepEqual(await page.evaluate(async () => {
      const response = await fetch('music/' + MCMusic[0].file, { headers: { Range: 'bytes=0-31' } });
      return [response.status, (await response.arrayBuffer()).byteLength];
    }), [206, 32]);
    if (app.version === '5.1.0' || await page.evaluate(() => window.MCReels?.length > 0)) {
      assert.deepEqual(await page.evaluate(async () => {
        const url = MCReels[0].src;
        const slice = async range => {
          const r = await fetch(url, { headers: { Range:range } });
          return [r.status,(await r.arrayBuffer()).byteLength];
        };
        return Promise.all(['bytes=24-63','bytes=-71','bytes=999999999-'].map(slice));
      }), [[206,40],[206,71],[416,0]]);
      const position = await page.evaluate(async () => {
        const v=document.createElement('video');
        v.muted=true; v.playsInline=true; document.body.append(v);
        const result = await new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>reject(Error('Offline video timed out')),15000);
          v.onerror=()=>reject(Error('Video '+v.error?.code));
          v.onloadedmetadata=()=>{v.currentTime=12};
          v.onseeked=()=>{clearTimeout(timer);resolve([v.videoWidth,v.videoHeight,v.currentTime])};
          v.src=MCReels[0].src;
        });
        v.removeAttribute('src');v.load();v.remove();return result;
      });
      assert.deepEqual(position,[1280,720,12]);
      console.log('Offline film byte ranges and seek to second 12 OK');
    }
    const help = page.locator('a[href$="support.html"]');
    if (await help.count()) {
      await page.getByRole('button', { name: 'Flight log' }).click();
      await help.first().click();
      await page.waitForURL(site + 'support.html');
      await page.locator('h1').waitFor();
      await page.getByRole('link', { name: 'Return to the universe map' }).click();
      await home(page);
      assert.deepEqual(await save(page), stored);
      console.log('Offline support and return OK');
    } else console.log('No support link on this release');
    await dataLesson(page, true);
    assert.deepEqual(await totals(page), [1, 10]);
    assert.deepEqual(errors, []);
    console.log('PASS. Offline restart, assets, exact save and lesson resume OK');
  } finally {
    if (context) await context.close();
  }
}

async function main() {
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'miras-cosmos-qa-'));
  try {
    if (process.argv.includes('--local')) {
      preview=await require('./preview-site')(); site=preview.url;
    }
    await run(profile);
  }
  finally {
    if (preview) await preview.close();
    await fs.rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
