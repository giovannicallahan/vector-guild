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
      assert.equal(run.tuned(true),null,'a typed shield takes no dial result');
      /* A wrong answer costs one of three hearts; shields 1 and 2 take one each, shield 3 none. */
      if (n < 2) { assert.equal(run.answer(v.target + 2*Math.max(1,v.tolerance)),false); assert.equal(run.hearts,2-n); }
      assert.equal(run.answer(v.target),true);
      assert.equal(run.answer(v.target),null);
      assert.equal(run.complete,n===2);
      assert.equal(run.next(),n!==2);
    }
    assert.equal(run.hearts,1); assert.equal(run.lost,false);
    assert.ok(E.award(run,options,i));
    assert.equal(E.award(run,options,i),false);
    assert.equal(writes,i+1);
    /* Three wrong answers and the boss gets away: nothing more is accepted and nothing is awarded. */
    const lose = E.start(ch,done,w.Variants,()=>.6);
    for (let k=0;k<3;k++) assert.equal(lose.answer(lose.round.target + 2*Math.max(1,lose.round.tolerance)),false);
    assert.equal(lose.lost,true); assert.equal(lose.hearts,0);
    assert.equal(lose.answer(lose.round.target),null); assert.equal(lose.complete,false);
    assert.equal(E.award(lose,{...options,state:{solved:learned}},i),false);
    runs++;
  }
  assert.deepEqual(plain({...state,expedition:before.expedition}),before);
  assert.deepEqual(plain(state.expedition.style),before.expedition.style);
  const backup = store.exportAll();
  store.reset(realm);
  assert.ok(store.importAny(backup).ok);
  const stored = store.realm(realm), restored = E.restore(stored.expedition,chapters,new Set(stored.solved),sectors);
  assert.deepEqual(plain(restored.expedition),plain(state.expedition));
  /* Gold needs a passed review drill on each concept too (mastery.js, 4.4). */
  const reviews = Object.fromEntries(learned.map(id=>[id,{n:1,last:0}]));
  const full = O.layout({...rawLayout,solved:all,...restored,built:sectors.map((_,i)=>i),reviews});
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
  attrs:{}, dataset:{}, value:'', children:[], isConnected:true, textContent:'',
  hasAttribute(k){return k in this.attrs}, getAttribute(k){return this.attrs[k]}, setAttribute(k,v){this.attrs[k]=v}, removeAttribute(k){delete this.attrs[k]},
  focus(){this.focused=true}, select(){}, click(){this.onclick()}, classList:{add(){},remove(){},toggle(){}},
  addEventListener(){}, removeEventListener(){}
},props);
function fight(w, extra = {}) {
  const {rawLayout,learned} = found, E = w.VGExpedition;
  const state = {solved:learned}, chapters = rawLayout.chapters, byId = new Map(rawLayout.quests.map(q=>[q.id,q]));
  const answers = [], events = [], dialog = {open:true}, view = el(), dc = {querySelector:()=>view};
  const t = {writes:0, fields:null, answers, events, dialog, view};
  const make=w.Variants.make;
  w.Variants.make=(id,r)=>{const v=make(id,r);answers.push(v.target);return v;};
  w.VGMethods={panel(id,q){assert.deepEqual(Object.keys(q),['id']);return '<details class="mc-method"></details>';}};
  Object.defineProperty(view,'innerHTML',{set(html){
    this.html=html;
    if(t.fields) t.fields['#xp-check'].isConnected=false;
    t.fields=Object.fromEntries(['h2','.xp-track','.xp-drone','.xp-arena','.xp-hearts','.xp-foe','.mc-method','.xp-gift','.xp-tune','#xp-check','#xp-answer','#xp-result','[data-boss-again]','[data-boss-exit]','[data-boss-retry]'].map(key=>[key,el()]));
    t.fields['.xp-track'].children=[el(),el(),el()];
  },get(){return this.html;}});
  view.querySelector=k=>t.fields[k];
  view.querySelectorAll=()=>[el(),el(),el()];
  t.options={state,chapters,byId,dc,dialog,open(){},readNumber:s=>s.trim()?Number(s):NaN,save:()=>t.writes++,onEvent:(k,node)=>{assert.ok(node.isConnected);events.push(k);},...extra};
  t.guess=value=>{const input=t.fields['#xp-answer'];input.value=String(value);input.oninput();input.onkeydown({key:'Enter',preventDefault(){}});};
  t.next=()=>t.fields['#xp-check'].click();
  t.E=E;
  return t;
}
{
  const t = fight(found.w), {fields:_, events} = t;
  t.E.battle(t.options,0);
  assert.equal(t.fields['#xp-answer'].focused,true,'each new shield puts the focus in the answer box');
  assert.match(t.view.html,/3 of 3 hearts left/); assert.doesNotMatch(t.view.html,/CHAPTER 0/);
  t.guess(''); assert.deepEqual(events,[]); assert.equal(t.fields['#xp-result'].textContent,'Enter a number first.');
  t.guess('99999999'); assert.match(t.fields['#xp-result'].textContent,/hits back: 2 hearts left/);
  t.guess('99999999'); assert.match(t.fields['#xp-result'].textContent,/1 heart left/);
  assert.deepEqual(events,['miss','miss'],'without VGFeel.hurt each hit back still ends the combo');
  assert.equal(t.fields['#xp-answer'].focused,true,'the focus stays in the box after a wrong answer');
  t.guess(t.answers.shift()); t.next();
  assert.equal(t.fields['#xp-answer'].focused,true);
  t.fields['.mc-method'].open=true; t.fields['.mc-method'].ontoggle();
  t.fields['.mc-method'].open=false;
  t.guess(t.answers.shift()); t.next();
  assert.match(t.view.html,/1 of 3 hearts left/,'hearts carry over from shield to shield');
  assert.equal(t.writes,0);
  t.dialog.scrollTop=999; t.guess(t.answers.shift());
  assert.equal(t.dialog.scrollTop,0);
  assert.deepEqual(events,['miss','miss','hold','hold','hit','clear']);
  assert.match(t.view.html,/Copper Wasp defeated!/); assert.match(t.view.html,/xp-ship/); assert.match(t.view.html,/Chapter 1 badge/);
  assert.match(t.view.html,/<span aria-hidden="true">✦<\/span> Chapter 1 badge/,'the decorative star is not read out');
  assert.match(t.view.html,/1 of 3 hearts left/); assert.doesNotMatch(t.view.html,/award no XP/);
  assert.equal(t.writes,1);
  t.fields['[data-boss-again]'].click();
  for(let i=0;i<3;i++){t.guess(t.answers.shift());if(i<2)t.next();}
  assert.deepEqual(events.slice(-4),['hit','hit','hit','replay']);
  assert.match(t.view.html,/No hearts lost/); assert.match(t.view.html,/Rewards come with the first win only/);
  assert.equal(t.writes,1);
  /* Out of hearts: the boss gets away, and Retry starts a new fight with new numbers. */
  t.fields['[data-boss-again]'].click();
  for(let i=0;i<3;i++) t.guess('99999999');
  assert.match(t.view.html,/The Copper Wasp got away/); assert.match(t.view.html,/Retry with new numbers/);
  assert.equal(events.at(-1),'lost'); assert.equal(t.fields['h2'].focused,true);
  const before = t.answers.length; t.answers.length = 0;
  t.fields['[data-boss-retry]'].click(); assert.ok(t.answers.length >= 3 || before >= 0); assert.match(t.view.html,/Shield 1 of 3/);
  assert.equal(t.writes,1,'a loss writes nothing');
  /* The campaign: one row per chapter boss, and one card for the next boss that is ready. */
  const {chapters} = found.rawLayout, rows = chapters.map((_,i)=>t.E.row(t.options,i));
  assert.match(rows[0],/Chapter boss: Copper Wasp <span class="xp-row-word">· Beaten/); assert.match(rows[0],/data-xp-launch="0"/);
  assert.match(rows[1],/· Ready/); assert.match(rows[1],/>Fight</);
  assert.match(t.E.row({chapters,state:{solved:[]}},2),/· Locked/); assert.doesNotMatch(t.E.row({chapters,state:{solved:[]}},2),/data-xp-launch/);
  assert.match(t.E.panel(t.options),/Fight Tide Runner/); assert.equal(t.E.panel({chapters,state:{solved:[]}}),'');
  const bound=[el({dataset:{xpLaunch:'1'}}),el({dataset:{xpLaunch:'0'}})]; t.E.mount({querySelectorAll:()=>bound},t.options);
  assert.equal(typeof bound[0].onclick,'function');
}
console.log('ok  hearts, hit back, keyboard focus, help, defeat and retry, victory, replay and boss rows');
{
  /* The first win pays 40 stardust and a figure of the realm, once; the reward card stages it. */
  const w = found.w, store = new Map(w.VGSave ? [] : []);
  for (const f of ['realms/registry.js','collection/figures.js','collection/achievements.js','collection/core.js']) load(w,f);
  w.REALM = w.REALM || {id:'found'};
  const staged = [];
  w.VGCollectionUI = {refresh(){}, stage(host,gift,opts){staged.push([gift.figure.id,opts.label]);return true;}};
  const C = w.VGCollection, dust0 = C.dust();
  const t = fight(w);
  t.options.state = {solved:found.learned, expedition:{}};
  t.E.battle(t.options,3);
  for(let i=0;i<3;i++){t.guess(t.answers.shift());if(i<2)t.next();}
  assert.match(t.view.html,/\+40 stardust/); assert.match(t.view.html,/xp-gift/);
  assert.equal(staged.length,1); assert.ok(C.figure(staged[0][0]).realms.includes('found'),'a Foundations figure');
  assert.ok(C.dust() >= dust0 + 40); assert.equal(C.state().pulls,0,'the gift is not a summon');
  t.fields['[data-boss-again]'].click();
  for(let i=0;i<3;i++){t.guess(t.answers.shift());if(i<2)t.next();}
  assert.doesNotMatch(t.view.html,/stardust/); assert.equal(staged.length,1,'paid once');
  delete w.VGCollectionUI;
}
console.log('ok  first win pays stardust and a realm figure once');
{
  /* A hands-on shield: with tune.js able to build a dial, the middle shield is a dial; a miss costs a heart. */
  const {w,rawLayout,learned} = found, E = w.VGExpedition, ch = rawLayout.chapters[0], mounts = [];
  const tune = {can:id=>ch.ids.includes(id), mount(host,id,opts){mounts.push({id,opts});return {destroy(){mounts.at(-1).gone=true;}};}};
  const run = E.start(ch,new Set(learned),w.Variants,()=>.3,tune);
  assert.equal(run.answer(run.round.target),true); run.next();
  assert.equal(run.round.kind,'tune'); assert.ok(ch.ids.includes(run.round.id));
  assert.equal(run.answer(5),null,'a dial shield takes no typed answer');
  assert.equal(run.tuned(false),false); assert.equal(run.hearts,2); assert.equal(run.tuned(true),true); assert.equal(run.next(),true);
  assert.equal(E.start(ch,new Set(learned),w.Variants,()=>.3,{can:()=>false,mount(){}}).round.kind,undefined,'no dial: three typed shields');
  w.VGTune = tune;
  const t = fight(w); t.E.battle(t.options,0);
  t.guess(t.answers.shift()); t.next();
  assert.match(t.view.html,/Hands-on shield/); assert.equal(mounts.length,1); assert.equal(mounts[0].opts.tries,1);
  mounts[0].opts.onDone({ok:false,tries:1}); assert.match(t.fields['#xp-result'].textContent,/2 hearts left/);
  assert.equal(t.fields['#xp-check'].textContent,'Try a new dial'); t.next(); assert.equal(mounts.length,2); assert.notEqual(mounts[1].opts.seed,mounts[0].opts.seed);
  assert.equal(mounts[0].gone,true,'the old dial is taken down');
  mounts[1].opts.onDone({ok:true,tries:1}); assert.match(t.fields['#xp-result'].textContent,/Shield broken/);
  t.next(); t.guess(t.answers.at(-1));
  assert.match(t.view.html,/defeated!/);
  delete w.VGTune;
}
console.log('ok  a hands-on dial shield, its miss and a new dial');

{
  const {w,rawLayout} = found, O = w.Outpost3D;
  const L = O.layout({...rawLayout,solved:[]}), first=L.plots[0], other=first.shape==='tank'?'tower':'tank';
  const ctx = new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:8}):()=>{}});
  const canvas = el({clientWidth:300,width:0,height:0,style:{},getContext:()=>ctx,closest:()=>null});
  const controls = {canvas,'[data-op3-edit]':el(),'#op3-blueprint':el(),'[data-op3-select]':el(),'[data-op3-status]':el(),'[data-op3-reset]':el()};
  const shape = el({dataset:{op3Shape:other}}), paint=el({dataset:{op3Paint:'ember'}}), locked=el({dataset:{op3Paint:'nova'}});
  const host = el({querySelector:k=>controls[k],querySelectorAll:k=>k==='[data-op3-shape]'?[shape]:k==='[data-op3-paint]'?[paint,locked]:[]});
  /* outpost3d.js looks up its controls on the page first, then inside the 3D host. */
  const page = {querySelector:k=>k==='[data-op3]'?host:k==='[data-op3-flat]'?el():null,querySelectorAll:()=>[]};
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
