/* The home mission finder, the shipped catalogue and a small offline DOM. Run with node qa/finder.test.js. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.resolve(__dirname, '../game', name), 'utf8');
let focused;
function element(tag) {
  const handlers = {};
  return {
    tag, className: '', attrs: {}, children: [], value: '', text: '',
    setAttribute(k, value) { this.attrs[k] = value; },
    getAttribute(k) { return k === 'href' ? this.href : this.attrs[k]; },
    addEventListener(name, fn) { handlers[name] = fn; },
    removeEventListener(name, fn) { if (handlers[name] === fn) delete handlers[name]; },
    appendChild(node) { this.children.push(node); node.parent = this; },
    append(...nodes) { nodes.forEach(n => this.appendChild(n)); },
    remove() { this.parent.children = this.parent.children.filter(n => n !== this); },
    focus() { focused = this; },
    closest(selector) { return selector === 'a.vgf-link' && tag === 'a' ? this : this.parent?.closest(selector); },
    send(name, props = {}) {
      let prevented = false;
      if (handlers[name]) handlers[name]({ target: this, preventDefault() { prevented = true; }, ...props });
      return prevented;
    },
    get textContent() { return this.text + this.children.map(c => c.textContent).join(''); },
    set textContent(text) { this.text = text; this.children = []; }
  };
}
const ctx = { window: {}, document: { createElement: element } };
for (const file of ['realms/registry.js', 'shell/catalog.js', 'shell/finder.js']) vm.runInNewContext(read(file), ctx, { filename: file });
const { VGFinder, VG_CATALOG: catalog, VG_REALMS: realms } = ctx.window;
const host = element('div'), slices = {}, log = [];
let reads = 0;
const save = { realm(id) { reads++; if (id === 'found') throw new Error('unavailable'); return slices[id]; } };
const finder = VGFinder.mount(host, { catalog, realms, save, onEnter: href => log.push(href) });
function nodes(cls, root = host) {
  return (root.className.split(' ').includes(cls) ? [root] : []).concat(root.children.flatMap(n => nodes(cls, n)));
}
const get = cls => nodes('vgf-' + cls)[0];
const input = get('input'), select = get('realm'), more = get('more'), list = get('results');
const query = value => { input.value = value; input.send('input'); };
const filter = value => { select.value = value; select.send('change'); };
assert.equal(get('count').attrs.role, 'status');
assert.ok(input.attrs['aria-label'] && select.attrs['aria-label']);
assert.equal(list.hidden, true);
assert.equal(reads, 0, 'the idle control does not touch the store');
assert.equal(select.children.length, 1 + Object.keys(catalog).length);
for (const [realm, rows] of Object.entries(catalog)) {
  filter(realm);
  assert.equal(nodes('vgf-link').length, 6);
  assert.match(get('count').textContent, new RegExp('of ' + rows.length + ' missions$'));
  assert.equal(get('link').href, 'realm.html?realm=' + realm + '&mission=' + rows[0][0]);
}
assert.equal(reads, Object.keys(catalog).length, 'at most one slice per realm');
filter('');
assert.equal(list.hidden, true);
query('  crAtes   RIVET ');
assert.equal(get('link').href, 'realm.html?realm=found&mission=q01');
assert.equal(get('state').textContent, 'Ready', 'a missing save still allows the first mission');
assert.equal(get('count').textContent, '1 mission');
assert.ok(more.hidden);
assert.ok(list.send('click', { target: get('topic') }));
assert.deepEqual(log, [get('link').href]);
assert.ok(!list.send('click', { target: get('link'), ctrlKey: true }), 'modified clicks retain normal browser navigation');
query("L'hopital");
assert.match(get('topic').textContent, /Hôpital/);
query('bÉzout coefficients');
assert.equal(get('topic').textContent, 'Bézout coefficients');
query('linear algebra Q-01');
assert.equal(get('topic').textContent, 'Vector addition');
query('q01');
assert.match(get('count').textContent, /Showing 6 of /);
assert.equal(nodes('vgf-link').length, 6);
more.send('click');
assert.equal(nodes('vgf-link').length, 12);
assert.equal(focused, nodes('vgf-link')[6]);
while (!more.hidden) {
  const before = nodes('vgf-link').length;
  more.send('click');
  assert.ok(nodes('vgf-link').length > before);
}
assert.equal(nodes('vgf-link').length, Object.keys(catalog).length);
filter('la');
query('cross product q4');
const link = get('link');
assert.equal(link.href, 'realm.html?realm=la&mission=q04');
assert.equal(get('state').textContent, 'Preview');
slices.la = { solved: ['q01', 'q02'] };
finder.refresh();
assert.equal(get('state').textContent, 'Preview', 'both prerequisites are required');
slices.la.solved.push('q03');
finder.refresh();
assert.equal(get('state').textContent, 'Ready');
slices.la.solved.push('q04');
finder.refresh();
assert.equal(get('state').textContent, 'Solved');
assert.equal(get('link'), link, 'progress changes keep existing links and focus');
assert.ok(input.send('keydown', { key: 'Enter' }));
assert.equal(focused, link);
query('rivet');
assert.ok(list.hidden && more.hidden, 'the selected realm limits the search');
assert.match(get('count').textContent, /No missions/);
assert.ok(input.send('keydown', { key: 'Escape' }));
assert.equal(focused, input);
assert.equal(select.value, '');
assert.equal(input.value, '');
assert.equal(get('count').textContent, '');
filter('la');
get('clear').send('click');
assert.ok(list.hidden && get('clear').hidden);
finder.destroy();
assert.equal(host.children.length, 0);
assert.equal(list.send('click', { target: link }), false);
finder.refresh();
VGFinder.mount(host, { realms, catalog: {} }).destroy();
assert.equal(host.children.length, 0);
assert.doesNotMatch(read('shell/finder.js'), /\bfetch\s*\(|XMLHttpRequest|innerHTML|localStorage/);
console.log('Mission finder checks passed across ' + Object.keys(catalog).length + ' realms.');

// The launcher loads the voyage routes after finder.js, before mount().
const inventory=require('./voyage-packs');
for (const file of inventory.scripts) {
  vm.runInNewContext(read(file),ctx,{filename:file});
}
{
  const routes=ctx.window.MCVoyages, entered=[];
  const all=VGFinder.mount(host,{catalog,realms,save,onEnter:href=>entered.push(href)});
  const input=get('input'), filter=get('realm'), results=get('results');
  const search=(text,realm='')=>{
    filter.value=realm;
    input.value=text;
    input.send('input');
    while(!get('more').hidden)get('more').send('click');
    return nodes('vgf-link');
  };
  const hrefs=new Set();
  assert.equal(input.placeholder,'Search all '+inventory.allLessons+' lessons');
  assert.equal(filter.children.length,20+inventory.planets);
  for (const [realm,rows] of Object.entries(catalog)) {
    const links=search('',realm);
    assert.deepEqual(links.map(a=>a.href),Array.from(rows,r=>'realm.html?realm='+realm+'&mission='+r[0]));
    links.forEach(a=>hrefs.add(a.href));
  }
  assert.equal(hrefs.size,788);
  for (const [realm,route] of Object.entries(routes)) {
    const links=search('',realm);
    assert.equal(links.length,6);
    assert.equal(get('count').textContent,'6 lessons');
    assert.ok(filter.children.some(opt=>opt.value===realm&&opt.textContent===route.name));
    route.lessons.forEach((lesson,i)=>{
      const url='voyage.html?realm='+realm+'&lesson='+(i+1);
      assert.equal(links[i].href,url);
      const hit=search(lesson.title)[0];
      assert.equal(hit.href,url,lesson.title+' should lead to its own lesson');
      assert.equal(get('topic').textContent,lesson.title);
      assert.equal(get('state').textContent,'Ready');
      assert.ok(results.send('click',{target:get('topic')}));
      assert.equal(entered.at(-1),url);
      hrefs.add(url);
    });
  }
  assert.equal(hrefs.size,inventory.allLessons);
  assert.equal(entered.length,inventory.lessons);
  assert.equal(search('q01').length,19,'voyages do not displace old mission IDs');
  assert.equal(search('crates rivet')[0].href,'realm.html?realm=found&mission=q01');
  assert.equal(search('carnot','heat')[0].href,'voyage.html?realm=heat&lesson=6','the model in a tip is searchable');
  assert.equal(search('molar','astro').length,0);
  const row=search('Weigh a molecular cargo','chem')[0];
  assert.equal(row.href,'voyage.html?realm=chem&lesson=2');
  slices.chem={solved:['v1','v2','v3','v4','v4','v6','q02']};
  all.refresh();
  assert.equal(get('state').textContent,'2 / 3','only the requested lesson’s stages count');
  slices.chem.solved.push('v5');
  all.refresh();
  assert.equal(get('state').textContent,'Solved');
  assert.equal(get('link'),row);
  all.destroy();
  assert.equal(host.children.length,0);
}
console.log('PASS '+inventory.allLessons+' unique lesson links including all '+inventory.lessons+' voyage titles, filters, clicks and progress');
