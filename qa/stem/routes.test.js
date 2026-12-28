/* node qa/stem/routes.test.js
   In-memory, offline 5.2 route and preservation audit. No browser profile,
   network access, real player save, pack mutation or file writes. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.join(__dirname, '../../game');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const data = value => JSON.parse(JSON.stringify(value));
const voyages = require('../voyage-packs.js');
function run(ctx, file) {
  return vm.runInContext(read(file), ctx, { filename: file });
}
const w = { VG_SEED: 27 }, ctx = vm.createContext({ window: w, URL, URLSearchParams });
for (const file of ['realms/registry.js', 'realms/packs.js', 'shell/catalog.js',
  'gen-core.js', ...voyages.scripts, 'voyages.js', 'trails.js', 'films/reels.js',
  'sectors.js', 'hacks.js']) run(ctx, file);

const parts = new Map(w.VG_REALMS.flatMap(x => x.parts).map(x => [x.id,x.name]));
const source = read('stem/routes.js');
// Extract only the curated sequence of identifiers. All names, topics, and
// dependencies are derived independently from the original scripts.
const ids = Array.from(source.match(/const groups = \{([\s\S]*?)\};/)[1].matchAll(/'[\w-]+': '([a-z0-9 ]+)'/g),
  m => m[1]).join(' ').split(' ');
const lines = ids.map(id => {
  const row = parts.has(id) ?
    [parts.get(id), w.VG_CATALOG[id].map(([,topic,title,needs]) => [topic,title,...needs.map(s => +s.slice(1))])] :
    [w.MCVoyages[id].name, w.MCVoyages[id].lessons.map(l => l.title)];
  return '    ' + id + ': ' + JSON.stringify(row);
});
const generated = '  const catalog = {\n' + lines.join(',\n') + '\n  };';
if (process.argv.includes('--print-catalog')) { console.log(generated); process.exit(0); }
assert.ok(source.includes(generated), 'Catalog drift. Review --print-catalog and update the embedded metadata.');
const R = require('../../game/stem/routes.js');
run(ctx, 'stem/routes.js');
assert.deepEqual(data(w.STEMRoutes.planets()), R.planets(), 'browser and Node metadata agree');
const retired = 'kitchen market arena clocks garden tailor pantry home schedule parks metro kennel'.split(' ');
const old = Array.from(w.VGHacks.worlds.flatMap(g => g[3]));
assert.equal(Object.keys(w.VG_PACKS).length, 19);
assert.equal(Object.keys(w.MCVoyages).length, 131);
assert.equal(new Set(old).size, 150);
assert.deepEqual([...ids, ...retired].sort(), old.sort());
assert.equal(R.planets().length, 138);
assert.equal(R.search('').length, 1502);
assert.deepEqual(R.subjects.map(s => s.name),
  ['Chemistry','Biology','Botany','Programming','Mathematics','Physics','Astronomy',
   'Engineering','Earth Science','Data Science','AI']);
for (const s of R.subjects) {
  assert.ok(R.planets(s.id).length && R.search('', s.id).length);
  for (const topic of R.search('', s.id)) assert.equal(topic.subject,s.id);
}
assert.equal(R.search('kitchen').length,0);
assert.equal(R.search('resize a recipe').length,0);
assert.equal(R.search('market math').length,0);
assert.equal(R.search('rivet crates')[0].href,'realm.html?realm=found&mission=q01');
assert.equal(R.search('cross PRODUCT q4')[0].href,'realm.html?realm=la&mission=q04');
assert.equal(R.search('linear algebra Q-01')[0].title,'Vector addition');
assert.equal(R.search("l'HOPITAL")[0].realm,'calc1');
assert.equal(R.search('artificial intelligence').length,6);
assert.equal(R.search('ai').length,6);
assert.ok(R.search('harmony', 'physics').length);
assert.equal(R.search('harmony','biology').length,0);
assert.equal(R.search('chem v11')[0].mission,'v10');
for (const bad of ['toString','constructor','__proto__','invalid','<script>',42,null,[],{}]) {
  assert.equal(R.active(bad),false);
  assert.equal(R.href(bad),null);
}
for (const bad of ['q0','q1','q069','q00','q41','q01e','q01&x','v0','v2',null,{},[]]) assert.equal(R.active('found',bad),false);
for (const bad of ['v0','v01','v19','q01','V2','v1&trail=harvest',null,{},[]]) assert.equal(R.active('chem',bad),false);
for (const id of retired) {
  assert.ok(R.retired(id) && !R.active(id));
  assert.equal(R.href(id),null);
  for (let n=1;n<=18;n++) assert.equal(R.href(id,'v'+n),null);
}
const file = href => new URL(href,'file:///android_asset/game/');
const plan = new Map(R.planets().map(r=>[r.realm,r]));
const shell = read('app.js');
const dispatch = new vm.Script(shell.slice(shell.indexOf('function resumeFromHome()'),
  shell.indexOf('/* The mission dialog',shell.indexOf('function resumeFromHome()'))) + '\nresumeFromHome();');
let qCount=0, vCount=0;
for (const [realm,pack] of Object.entries(w.VG_PACKS)) {
  const page = { VG_SEED:0 }, packCtx = vm.createContext({ window:page,Math });
  for (const file of pack.scripts) if (!['handson.js','collection/ui.js'].includes(file)) run(packCtx,file);
  const p = plan.get(realm), byId = new Map(page.QUESTS.map(q => [q.id,q]));
  const selection = vm.createContext({ window:page, URL, byId, realmId:realm, solved:()=>false,
    available:()=>true, mission:id=>{page.opened=id}, store:{meta:()=>page.meta} });
  assert.equal(p.kind,'realm');
  assert.equal(p.lessons.length*4,byId.size);
  for (const quest of page.QUESTS) {
    const key = quest.id;
    assert.ok(R.active(realm,key));
    const url=file(R.href(realm,key));
    assert.equal(url.pathname,'/android_asset/game/realm.html');
    assert.equal(url.searchParams.get('realm'),realm);
    page.location=url;
    dispatch.runInContext(selection);
    assert.equal(page.opened,quest.parent||key,'deep link opens correct learn mission');
    if (quest.parent) {
      assert.deepEqual(data(quest.prereqs),[quest.parent]);
      page.meta={resume:{realm,mission:key}};
      page.location=file(p.href+'&resume=1');
      dispatch.runInContext(selection);
      assert.equal(page.opened,key,'practice bookmark resumes exact practice');
    } else {
      const topic=p.lessons[+key.slice(1)-1];
      assert.deepEqual([topic.mission,topic.title,topic.detail,topic.needs],
        [key,quest.topic,quest.title,data(quest.prereqs)]);
      assert.ok(topic.needs.every(n=>+n.slice(1)<+key.slice(1)), 'progression requires a topological catalogue');
    }
    qCount++;
  }
}
assert.equal(qCount,3152);

// Exercise voyage.js with real voyage data, routing, save key resolution
// and authored generators. A minimal DOM captures the mounted mission slot.
let bookmark, slot, heading;
function element(tag) {
  const node={style:{setProperty(){}},dataset:{},setAttribute(){},append(){},remove(){},focus(){},
    querySelector:()=>heading,replaceChildren(){}};
  if (tag==='form') slot=node;
  if (tag==='h1') heading=node;
  return node;
}
Object.assign(w,{scrollTo(){},addEventListener(){},VGSave:{
  realm:()=>null,seed:()=>17,meta:()=>({}),putMeta:m=>{bookmark=m.resume}
}});
const document = {documentElement:element('html'),querySelector:element,createElement:element};
Object.assign(ctx,{document,history:{replaceState(){},pushState(){}}});
const journey = new vm.Script(read('voyage.js'),{filename:'voyage.js'});
for (const [realm,v] of Object.entries(w.MCVoyages)) {
  if (retired.includes(realm)) continue;
  const p=plan.get(realm);
  assert.equal(p.kind,'voyage');
  assert.equal(p.lessons.length,v.lessons.length);
  for (let n=0;n<v.lessons.length*3;n++) {
    const mission='v'+(n+1), link=R.href(realm,mission);
    assert.equal(R.guard(link),null);
    ctx.location=file(link);
    assert.equal(ctx.location.pathname,'/android_asset/game/voyage.html');
    slot=heading=bookmark=null;
    journey.runInContext(ctx);
    assert.equal(slot.dataset.slot,n);
    assert.equal(heading.textContent,v.lessons[Math.floor(n/3)].title);
    assert.deepEqual(data(bookmark),{realm,mission});
    vCount++;
  }
}
assert.equal(vCount,2142);
assert.equal(w.MCReels.length,32);
assert.equal(w.MCReels.filter(f=>R.active(f.realm,f.lesson)).length,31);
assert.deepEqual(data(w.MCReels.filter(f=>!R.active(f.realm,f.lesson)).map(r=>r.id)),['bakery']);
const all=w.MCStarTrails.all, usable=R.trails(all);
assert.equal(all.length,46);
assert.equal(usable.length,36);
assert.equal(R.trails([null,{}, {steps:[]}, {steps:[{realm:'chem',key:'v99'}]}]).length,0);
for(const route of all) {
  const archived=route.steps.some(s=>retired.includes(s.realm));
  assert.equal(usable.includes(route),!archived);
  assert.equal(R.guard('index.html#trail/'+route.id),archived?'learn.html#history':null);
  for(const step of route.steps) {
    const expected=!archived?null:retired.includes(step.realm)?'learn.html#history':
      'voyage.html?realm='+step.realm+'&mission='+step.key;
    assert.equal(R.guard(step.href),expected);
  }
}

// No storage or DOM is supplied to the entry script. Reaching into an
// archived pack before the redirect would fail this check.
const entry = new vm.Script(read('stem/entry.js'));
function enter(url) {
  let target=null;
  const location=file(url);
  location.replace=dest=>{target=dest};
  entry.runInNewContext({window:{STEMRoutes:R,location},URLSearchParams});
  return target;
}
for(const id of retired) {
  assert.equal(enter('voyage.html?realm='+id+'&mission=v1'),'learn.html#history');
  assert.equal(enter('index.html#planet/'+id),'learn.html#history');
}
for (const page of ['voyage.html','realm.html','index.html']) {
  const html=read(page);
  assert.ok(html.indexOf('stem/routes.js')>=0 && html.indexOf('stem/routes.js')<html.indexOf('stem/entry.js'));
  assert.ok(html.indexOf('stem/entry.js')<html.indexOf('save-store.js'));
}
assert.equal(enter('voyage.html?realm=%6bitchen&lesson=4'),'learn.html#history');
assert.equal(enter('index.html#system/everyday'),'learn.html#history');
assert.equal(enter('index.html#planet/chem'),'learn.html#planet/chem');
assert.equal(enter('genesis/index.html'),'../learn.html#history');
assert.equal(enter('index.html?classic=1'),null);
assert.equal(enter('realm.html?realm=found&mission=q01'),null);
assert.equal(enter('voyage.html?realm=chem&mission=v10'),null);
assert.equal(R.guard('?realm=kitchen&mission=v1'),'learn.html#history');
assert.equal(R.guard({search:'?realm=kitchen&mission=v1'}),'learn.html#history');
assert.equal(R.guard('index.html#planet/home'),'learn.html#history');

const stamp=Date.UTC(2026,11,27), day=86400000;
const archived = {solved:['v1','v2'],tools:[],clean:['v1'],xp:20};
const legacy={v:2,seed:777,realms:{kitchen:archived},
  meta:{resume:{realm:'kitchen',mission:'v3'},dust:37,earned:52,owned:{mira:1},paid:{kitchen:{solved:['v1','v2']}}}};
const expedition={v:1,scene:'bridge',flags:{rescuePower:true}};
for(const raw of [undefined,null,{},[],expedition,legacy,{v:2,realms:{}},
 {v:2,realms:{bogus:{solved:['v1']}}},{v:2,realms:{mech:{solved:['q38']}}},
 {v:2,realms:{chem:{solved:['v09','v99']}}},{v:2,realms:{},meta:{resume:{realm:'chem',mission:'v19'}}}]) {
  assert.equal(R.resume(raw),null);
  assert.deepEqual(R.review(raw),[]);
}
const combined=data(legacy);
combined.realms.chem={solved:['v1','v2','v2','v17'],tools:[],clean:['v2'],xp:30};
combined.realms.found={solved:['q01','q02','q40'],tools:[],reviews:{q01:{n:1,last:stamp-2*day},q02:{n:2,last:stamp}},
  errors:{q02:{n:4,last:stamp-day},q03:{n:2,last:stamp},q40:{n:3,last:stamp}},expedition:{cleared:[0]}};
const bytes=JSON.stringify({game:combined,expedition});
for (let pass=0;pass<2;pass++) {
  const copy=JSON.parse(bytes);
  assert.equal(R.resume(copy.game).href,'voyage.html?realm=chem&mission=v3');
  const revisit=R.review(copy.game,stamp);
  assert.deepEqual(revisit.map(r=>r.mission),['q01','q03','v2','v17','q02']);
  assert.equal(revisit[0].href,'realm.html?realm=found&review=q01');
  assert.equal(revisit[1].href,'realm.html?realm=found&mission=q03');
  assert.ok(revisit.every(r=>R.active(r.realm,r.mission)));
  assert.equal(JSON.stringify(copy),bytes,'recommendations left all saved bytes unchanged');
}
const marked=mission=>({v:2,realms:{la:{solved:['q01','q02']}},meta:{resume:{realm:'la',mission}}});
assert.equal(R.resume(marked('q04')).mission,'q03','locked resume cannot skip prerequisite');
assert.equal(R.resume(marked('q02')).mission,'q03','solved marker cannot re-award');
assert.equal(R.resume(marked('q01b')).href,'realm.html?realm=la&resume=1');
assert.equal(R.resume({v:2,realms:{},meta:{resume:{realm:'chem',mission:'v11'}}}).mission,'v11');
assert.equal(R.resume({v:2,realms:{chem:{solved:Array.from({length:18},(_,i)=>'v'+(i+1))}}}),null);
console.log('PASS STEM navigation • 11 subjects • 138 active planets • 1,502 topics • '+(qCount+vCount)+
  ' mission IDs • 36 complete trails • 31 active legacy films • save fixtures unchanged');

