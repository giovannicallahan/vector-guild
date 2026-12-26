/* Run node qa/courier-browser.js with Playwright available. Each flight starts
   in a disposable context. Pass --live to test the published game instead. */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const game = path.resolve(__dirname, '../game');
const live = process.argv.includes('--live');
const site = live ? 'https://mirascosmos.space/' : 'https://courier.test/';
const checkpoint = page => page.evaluate(() =>
  JSON.parse(localStorage.getItem('vector-guild-save-v2'))?.meta?.courier);

async function secondFlight(dialog) {
  await dialog.getByRole('heading', {name:'Catch the greenhouse', exact:true}).waitFor();
  assert.equal(await dialog.locator('.cf-route span').textContent(), '2 / 4');
  assert.equal(await dialog.locator('.cf-warning').count(), 0);
}

async function test(browser, phone, planet) {
  const context = await browser.newContext({
    viewport:phone ? {width:390,height:844} : {width:1366,height:768},
    isMobile:phone, hasTouch:phone, reducedMotion:'reduce', serviceWorkers:'block'
  });
  context.setDefaultTimeout(live ? 45000 : 12000);
  try {
    const errors = [], documents = [];
    context.on('weberror', e => errors.push(e.error().message));
    await context.route('**/*', route => {
      const request = route.request(), url = new URL(request.url());
      if (request.isNavigationRequest()) documents.push(url.pathname);
      if (url.origin !== new URL(site).origin || request.method() !== 'GET') return route.abort();
      if (live) return route.continue();
      const file = path.resolve(game, decodeURIComponent(url.pathname.slice(1)) || 'index.html');
      return file.startsWith(game + path.sep) ? route.fulfill({path:file}) : route.abort();
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function() {
        if (this instanceof HTMLAudioElement) window.currentTestAudio = this;
        return play.call(this);
      };
    });
    const tap = locator => phone ? locator.tap() : locator.click();
    const start = site + 'index.html' + (planet ? '#planet/found' : '');
    const entry = page.locator(planet ? '.mc-info' : '.mc-dock').getByRole('link', {name:'Orbital Courier',exact:true});
    const flight = page.locator('#mc-flight-school[open][aria-label="Flight school"]');
    async function origin() {
      await flight.waitFor({state:'hidden'});
      await entry.waitFor();
      assert.equal(await page.locator('#mc-title').textContent(), planet ? 'Foundations' : 'Choose a universe');
      assert.equal(page.url(), start);
      assert.deepEqual(documents, ['/index.html'], 'Opening or closing Flight school navigated away');
    }
    await page.goto(start, {waitUntil:'domcontentloaded'});
    if (!planet) await tap(page.locator('.mc-welcome[open] .mcw-skip'));
    await origin();
    await tap(entry);
    await flight.getByRole('heading', {name:'Light the runway'}).waitFor();
    const speed = flight.getByRole('slider', {name:'Cruise speed'});
    for (const expected of ['40','50','60']) {
      await tap(flight.getByRole('button', {name:'Increase cruise speed'}));
      assert.equal(await speed.inputValue(), expected);
    }
    await tap(flight.getByRole('button', {name:'Launch', exact:true}));
    await flight.getByRole('heading', {name:'Lumen supplied!'}).waitFor();
    await tap(flight.getByRole('button', {name:'Fly to Canopy'}));
    await secondFlight(flight);
    const saved = await checkpoint(page);
    assert.equal(saved.stage, 1);
    assert.equal(saved.clean, 1);
    assert.ok(await flight.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    if (process.env.MC_SCREEN_DIR && planet)
      await page.screenshot({path:path.join(process.env.MC_SCREEN_DIR,phone?'courier-phone.png':'courier-desktop.png')});
    await tap(flight.getByRole('button', {name:'Settings',exact:true}));
    const settings = flight.locator('.mcr-panel[open]');
    await settings.waitFor();
    const picker = settings.locator('.mcr-choose');
    assert.equal(await picker.locator('option').count(), 38);
    if (!planet) {
      for (const name of ['Fantastical Radiance','Whimsical Cascading Dance','Spiral Dawn','Stellar Meadow']) {
        const choice = picker.locator('optgroup[label="Universe map"] option').filter({hasText:name});
        await picker.selectOption(await choice.getAttribute('value'));
        await page.waitForFunction(name => {
          const audio=window.currentTestAudio;
          return VGRadio.get().title===name && audio && !audio.paused && audio.currentTime>.05 && audio.duration>55;
        }, name);
      }
    }
    await page.keyboard.press('Escape');
    await settings.waitFor({state:'hidden'});
    await secondFlight(flight);
    await tap(flight.getByRole('button', {name:'Close flight school'}));
    await origin();

    for (const exit of ['Escape','Android Back']) {
      await tap(entry);
      await secondFlight(flight);
      if (exit === 'Escape') await page.keyboard.press('Escape');
      else assert.equal(await page.evaluate(() => window.VectorGuildBack()), true);
      await origin();
      assert.deepEqual(await checkpoint(page), saved);
    }

    // A fresh document must read the same checkpoint. Cleaning up this older
    // link should reveal the campaign without requesting another document.
    const campaign = site + 'realm.html?realm=found';
    await page.goto(campaign + '&flight=1', {waitUntil:'domcontentloaded'});
    const legacy = page.locator('#dialog[open]');
    await secondFlight(legacy);
    await tap(legacy.locator('.close'));
    await page.waitForURL(campaign);
    await legacy.waitFor({state:'hidden'});
    await page.locator('#content .realm-hero #begin').waitFor();
    assert.deepEqual(documents, ['/index.html','/realm.html']);
    assert.deepEqual(await checkpoint(page), saved);
    assert.deepEqual(errors, []);
    console.log('PASS Orbital Courier', phone ? 'phone' : 'desktop', planet ? 'Foundations' : 'universe map');
  } finally { await context.close(); }
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,
    args:['--enable-unsafe-swiftshader','--disable-background-networking',...(live?[]:['--host-resolver-rules=MAP * ~NOTFOUND'])]});
  try {
    for (const phone of [false,true]) for (const planet of [true,false]) await test(browser, phone, planet);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
