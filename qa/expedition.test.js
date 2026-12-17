/* Run with node qa/expedition.test.js. Exercise real chapter data, variants,
   mastery, the 3D scene and save store without a browser or disk writes. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict');
const load = (w,file) => vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../game',file),'utf8'), {window:w,Math}, {filename:file});
const plain = value => JSON.parse(JSON.stringify(value));
const registry = {};
load(registry,'realms/packs.js');
let runs = 0, found;
for (const [realm, pack] of Object.entries(registry.VG_PACKS)) {
  const data = new Map();
  const w = {VG_SEED:123, localStorage:{getItem:k=>data.get(k), setItem:(k,v)=>data.set(k,v)}};
  for (const f of ['save-store.js','mastery.js',...pack.scripts,'scene3d.js','outpost3d.js','expedition.js']) {
    if (f !== 'handson.js') load(w,f);
  }
  const {VGExpedition:E, Outpost3D:O, CHAPTERS:chapters, QUESTS:quests, REALM, VGSave:store} = w;
  const sectors = REALM.sectors, learned = quests.filter(q=>!q.parent).map(q=>q.id), all = quests.map(q=>q.id);
  const state = {solved:learned,tools:[],xp:450,points:15,rolls:{q01:5},reviews:{},errors:{},landmarks:[0],expedition:{style:{0:{paint:'ember',shape:'tower'}}}};
  const before = plain(state);
  const rawLayout = {sectors,quests,chapters,realmId:realm,landmarks:REALM.landmarks};
  const base = O.layout({...rawLayout,solved:learned});
  assert.equal(base.gold,0);
  assert.ok(!O.availablePaint('nova',base) && !O.availablePaint('solar',base));
  assert.ok(E.list({chapters,state}).every(item=>item.ready && !item.cleared),realm);
  assert.ok(E.list({chapters,state:{solved:[]}}).every(item=>!item.ready),realm);
  assert.doesNotMatch(E.panel({chapters,state:{solved:[]}}),/id="xp-battle"/);
  let writes=0;
  const options={chapters,state,save(){writes++;assert.ok(store.putRealm(realm,state));}};
  for (const [i,ch] of chapters.entries()) {
    const missing = new Set(ch.ids.slice(1));
    assert.equal(E.start(ch,missing),null,'requires all lessons');
    const done = new Set(ch.ids), run = E.start(ch,done,w.Variants,()=>.25), seen = new Set();
    assert.ok(run,realm+' chapter '+i);
    assert.equal(E.award(run,options,i),false);
    for (let n=0;n<3;n++) {
      const v = run.round;
      assert.ok(done.has(v.id) && !seen.has(v.id) && Number.isFinite(v.target) && v.prompt && v.label);
      seen.add(v.id);
      assert.equal(run.index,n);
      assert.equal(run.next(),false);
      assert.equal(run.answer(NaN),null);
      assert.equal(run.answer(v.target + 2*Math.max(1,v.tolerance)),false);
      assert.equal(run.answer(v.target),true);
      assert.equal(run.answer(v.target),null);
      assert.equal(run.complete,n===2);
      assert.equal(run.next(),n!==2);
    }
    assert.ok(E.award(run,options,i));
    assert.equal(E.award(run,options,i),false);
    assert.equal(writes,i+1);
    runs++;
  }
  assert.deepEqual(plain({...state,expedition:before.expedition}),before);
  assert.deepEqual(plain(state.expedition.style),before.expedition.style);
  const backup = store.exportAll();
  store.reset(realm);
  assert.ok(store.importAny(backup).ok);
  const stored = store.realm(realm), restored = E.restore(stored.expedition,chapters,new Set(stored.solved),sectors);
  assert.deepEqual(plain(restored.expedition),plain(state.expedition));
  const full = O.layout({...rawLayout,solved:all,...restored,built:sectors.map((_,i)=>i)});
  assert.equal(full.gold,learned.length);
  assert.equal(full.badges,chapters.length);
  assert.ok(O.availablePaint('nova',full) && O.availablePaint('solar',full));
  assert.equal(full.plots[0].paint,'ember');
  const scene = w.Scene3D.create(null,{view:full.view});
  // Even the most detailed blueprint on every plot stays within the scene budget.
  full.plots.forEach(p=>{p.shape='dome';});
  O.build(scene,full);
  assert.equal(scene.stats().skipped,0);
  assert.ok(scene.stats().items<=1500,realm+' '+scene.stats().items);
  assert.deepEqual(plain(E.restore(undefined,chapters,new Set(),sectors)),{});
  const bad = {cleared:[0,0,4.5,-1,'1',74],style:{0:{shape:'<b>',paint:'toString'},1:{shape:'dish',paint:'nova'},5000:{paint:'solar'}}};
  const sanitised = E.restore(bad,chapters,new Set(),sectors);
  assert.deepEqual(plain(sanitised),{expedition:{style:{1:{shape:'dish',paint:'nova'}}}});
  const blank = O.layout({...rawLayout,solved:[],...sanitised});
  assert.equal(blank.plots[1].paint,'jade');
  assert.ok(!O.availablePaint('ocean',blank));
  assert.ok(O.availablePaint('ocean',O.layout({...rawLayout,solved:learned.slice(0,3)})));
  if (realm === 'found') found = {w,rawLayout,learned};
}
console.log('ok  '+runs+' playable chapter bosses, save round trips and upgraded scenes');

// Minimal interaction fixture. Each stage replaces the old input and button.
const el = props => Object.assign({
  attrs:{}, dataset:{}, value:'', children:[], isConnected:true,
  hasAttribute(k){return k in this.attrs}, getAttribute(k){return this.attrs[k]}, setAttribute(k,v){this.attrs[k]=v}, removeAttribute(k){delete this.attrs[k]},
  focus(){this.focused=true}, click(){this.onclick()}, classList:{add(){},remove(){},toggle(){}},
  addEventListener(){}, removeEventListener(){}
},props);
{
  const {w,rawLayout,learned} = found, E = w.VGExpedition;
  const state = {solved:learned}, chapters = rawLayout.chapters, byId = new Map(rawLayout.quests.map(q=>[q.id,q]));
  const answers = [], events = [], dialog = {open:true}, view = el(), dc = {querySelector:()=>view};
  let writes=0, fields;
  const make=w.Variants.make;
  w.Variants.make=id=>{const v=make(id);answers.push(v.target);return v;};
  w.VGMethods={panel(id,q){assert.deepEqual(Object.keys(q),['id']);return '<details class="mc-method"></details>';}};
  Object.defineProperty(view,'innerHTML',{set(html){
    this.html=html;
    if(fields) fields['#xp-check'].isConnected=false;
    fields=Object.fromEntries(['h2','.xp-track','.xp-drone','.mc-method','#xp-check','#xp-answer','#xp-result','[data-boss-again]','[data-boss-exit]'].map(key=>[key,el()]));
    fields['.xp-track'].children=[el(),el(),el()];
  }});
  view.querySelector=k=>fields[k];
  const options={state,chapters,byId,dc,dialog,open(){},readNumber:s=>s.trim()?Number(s):NaN,save:()=>writes++,onEvent:(k,el)=>{assert.ok(el.isConnected);events.push(k);}};
  E.battle(options,0);
  const guess=value=>{const input=fields['#xp-answer'];input.value=String(value);input.oninput();input.onkeydown({key:'Enter',preventDefault(){}});};
  const next=()=>fields['#xp-check'].click();
  guess(''); assert.deepEqual(events,[]);
  guess('99999999'); guess('99999999'); assert.deepEqual(events,['miss']);
  guess(answers.shift()); next();
  fields['.mc-method'].open=true; fields['.mc-method'].ontoggle();
  fields['.mc-method'].open=false;
  guess(answers.shift()); next();
  assert.equal(writes,0);
  dialog.scrollTop=999; guess(answers.shift());
  assert.equal(dialog.scrollTop,0);
  assert.deepEqual(events,['miss','hold','hold','hit','clear']);
  assert.match(view.html,/xp-ship/);
  fields['[data-boss-again]'].click();
  for(let i=0;i<3;i++){guess(answers.shift());if(i<2)next();}
  assert.deepEqual(events.slice(-4),['hit','hit','hit','replay']);
  assert.equal(writes,1);
  assert.match(E.panel(options),/Replay Copper Wasp/);
}
console.log('ok  keyboard entry, help, retry, launch and replay');
{
  const {w,rawLayout} = found, O = w.Outpost3D;
  const L = O.layout({...rawLayout,solved:[]}), first=L.plots[0], other=first.shape==='tank'?'tower':'tank';
  const ctx = new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:8}):()=>{}});
  const canvas = el({clientWidth:300,width:0,height:0,style:{},getContext:()=>ctx,closest:()=>null});
  const controls = {canvas,'[data-op3-edit]':el(),'#op3-blueprint':el(),'[data-op3-select]':el(),'[data-op3-status]':el(),'[data-op3-reset]':el()};
  const shape = el({dataset:{op3Shape:other}}), paint=el({dataset:{op3Paint:'ember'}}), locked=el({dataset:{op3Paint:'nova'}});
  const host = el({querySelector:k=>controls[k],querySelectorAll:k=>k==='[data-op3-shape]'?[shape]:k==='[data-op3-paint]'?[paint,locked]:[]});
  const page = {querySelector:k=>k==='[data-op3]'?host:el(),querySelectorAll:()=>[]};
  const changes=[];
  const instance=O.mount(page,L,{onStyle:s=>changes.push(plain(s))});
  const editor=controls['[data-op3-edit]'];
  editor.click(); assert.equal(instance.scene().stats().labels,1);
  locked.click(); assert.equal(changes.length,0);
  shape.click(); paint.click(); paint.click();
  assert.equal(changes.length,2);
  assert.deepEqual(changes[1],{0:{shape:other,paint:'ember'}});
  assert.equal(L.plots[0].stage,0,'preview does not confer progress');
  controls['[data-op3-reset]'].click();
  assert.deepEqual(changes[2],{});
  editor.click(); assert.equal(instance.scene().stats().labels,L.plots.length);
  O.unmount();
}
console.log('PASS  3D preview, paint gates, blueprint choices, reset and return');
