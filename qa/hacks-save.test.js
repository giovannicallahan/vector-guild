/* Run with node qa/hacks-save.test.js. Use the shipping v2 save store, including
   its per-tab caches. Only the browser storage and the clock are substituted. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const files = ['save-store','gen-core','shell/catalog','hacks/found','hacks/advanced','hacks/frontiers','hacks'];
const scripts = files.map(name => new vm.Script(fs.readFileSync(path.join(__dirname,'../game',name+'.js'),'utf8'),{filename:name}));
const json = x => JSON.parse(JSON.stringify(x));
const day = 20902;
const existing = {
  v:2, seed:1777, seeds:{found:1778}, intro:true,
  realms:{found:{solved:['q01','q02','q03'],tools:[],clean:['q01'],xp:220},la:{solved:['q01'],tools:[],xp:55}},
  meta:{dust:45,earned:100,paid:{found:{solved:['q01'],clean:[],chapters:[]}},owned:{mira:1},
    daily:{day:day-1,streak:2,seen:{'la:q01':day-1}},tuned:{found:['q01']},resume:{realm:'found',mission:'q03'}}
};
function device() {
  const data = new Map();
  return {
    getItem(key) { if (this.noRead) throw new Error('storage blocked'); return data.get(key) ?? null; },
    setItem(key,value) { if (this.noWrite) throw new Error('quota exceeded'); data.set(key,String(value)); }
  };
}
// 23:45 in California, already the next UTC day. Exercise local calendar scheduling.
class Clock extends Date {
  constructor(...args) { super(...(args.length?args:['2026-01-03T07:45:00Z'])); }
  static now() { return Number(new Clock()); }
  getFullYear() { return 2026; }
  getMonth() { return 0; }
  getDate() { return 2; }
}
function tab(storage,initial) {
  const window={VG_SEED:777,localStorage:storage},ctx=vm.createContext({window,Date:Clock});
  for (const script of scripts) script.runInContext(ctx);
  const {VGSave:s,VGHacks:h}=window;
  if (initial) storage.setItem(s.KEY,JSON.stringify(initial));
  s.load();
  const get=(realm='found',id='F01') => json(h.get(realm,id,s));
  const draw=(realm='found',id='F01') => h.draw(h.list(realm).find(x=>x.id===id),s.seed(realm),get(realm,id));
  const grade=(q,ok=true,d=day,realm='found',id='F01')=>json(h.record(s,realm,id,q,ok,d));
  const pin=(realm,id,value=true)=>h.change(s,realm,id,r=>{r.pin=value;});
  return {window,s,h,get,draw,grade,pin,backup:()=>json(s.exportAll()),marked:d=>json(h.marked(s,d))};
}

{
  const storage=device(), a=tab(storage,existing), b=tab(storage);
  assert.equal(a.h.today(),Date.UTC(2026,0,2)/86400000);
  const before=a.backup();
  assert.deepEqual(a.marked(day),{pins:[],due:[]});
  assert.deepEqual(a.backup(),before);
  assert.equal(a.s.seed('found'),1778);
  const q1=a.draw(), duplicate=b.draw();
  assert.ok(q1.side);
  assert.deepEqual(json(duplicate),json(q1));
  assert.deepEqual(a.grade(q1),{saved:true,reward:0,mastered:false,streak:1});
  const first=a.get();
  for (const q of [duplicate,{...duplicate,roll:q1.roll+1}]) {
    assert.equal(b.grade(q).reward,0);
    assert.deepEqual(b.get(),first);
  }
  const c=tab(storage), q2=c.draw();
  assert.ok(!q2.side && q2.roll>q1.roll && q2.prompt!==q1.prompt);
  assert.deepEqual(c.grade(q2),{saved:true,reward:10,mastered:true,streak:2});
  const paid=a.backup();
  const {hacks,...rest}=paid.meta;
  assert.deepEqual({...paid,meta:rest},{...before,meta:{...before.meta,dust:55,earned:110}});
  assert.equal(hacks.found.F01.paid,true);
  assert.equal(hacks.found.F01.got,day);
  assert.equal(hacks.found.F01.due,day+1);
  for (const q of [q1,q2]) {
    assert.equal(b.grade(q,false).reward,0);
    assert.equal(b.grade(q,true).mastered,false);
    assert.deepEqual(a.backup(),paid);
  }
  assert.equal(b.grade(b.draw()).reward,0);
  assert.equal(a.get().due,day+1);
  assert.equal(a.get().passes,0);
  assert.equal(a.marked(day).due.length,0);
  for (const gap of [3,7,16,35,90,90]) {
    const due=a.get().due;
    assert.equal(b.marked(due-1).due.length,0);
    assert.equal(b.marked(due).due[0].id,'F01');
    assert.equal(b.grade(b.draw(),true,due).reward,0);
    assert.equal(a.get().due,due+gap);
  }
  const late=a.get().due+2;
  assert.equal(a.grade(a.draw(),false,late).reward,0);
  assert.equal(a.get().ok,0);
  assert.equal(a.get().passes,0);
  assert.equal(a.get().due,late+1);
  for (let i=0;i<2;i++) assert.equal(a.grade(a.draw(),true,late+1).reward,0);
  assert.equal(a.get().due,late+4);
  assert.equal(a.get().got,day);
  assert.equal(a.s.meta().dust,55);
  assert.equal(a.s.meta().earned,110);
}

{
  const storage=device(), t=tab(storage,existing);
  const ids=[['found','F01',day+2],['chem','CH01',day],['quantum','QM01',day+1]];
  for (const [realm,id,d] of ids) {
    assert.ok(t.pin(realm,id));
    for (const [correct,reward] of [[true,0],[false,0],[true,0],[true,10]]) {
      assert.equal(t.grade(t.draw(realm,id),correct,d,realm,id).reward,reward);
    }
    assert.equal(t.get(realm,id).pin,true);
  }
  assert.ok(t.pin('found','q03'));
  assert.ok(t.pin('found','F01',false));
  assert.deepEqual(t.marked(day+3).pins.map(x=>x.url).sort(),[
    'realm.html?realm=found&review=q03',
    'realm.html?realm=found&world=chem&hack=CH01&recall=1',
    'realm.html?realm=found&world=quantum&hack=QM01&recall=1'
  ]);
  assert.deepEqual(t.marked(day+2).due.map(x=>x.id),['CH01','QM01']);
  assert.deepEqual(t.marked(day+3).due.map(x=>x.id),['CH01','QM01','F01']);
  const markers=t.marked(day+3);
  assert.equal(t.s.meta().dust,75);
  assert.equal(t.s.totalXp(),275);
  assert.equal(t.s.totalSolved(),4);
  assert.ok(t.s.markBackup(1800000000000));
  const copy=t.backup(),other=device(), fresh=tab(other);
  assert.equal(fresh.s.importAny(copy).ok,true);
  const restored=tab(other);
  assert.deepEqual(restored.backup(),copy);
  assert.deepEqual(restored.marked(day+3),markers);
  for (const [realm,id] of ids) {
    assert.equal(restored.grade(restored.draw(realm,id),true,day+4,realm,id).reward,0);
  }
  assert.equal(restored.s.meta().earned,130);
  assert.ok(restored.s.reset('found'));
  assert.equal(restored.get().paid,true);
  assert.ok(restored.s.resetAll());
  assert.deepEqual(restored.marked(day+100),{pins:[],due:[]});
  assert.deepEqual(restored.get(),{});

  // Never rebuild a shared save from an incomplete catalogue.
  for (const key of ['VGAdvanced','VGFoundTechniques','VGFrontiers']) {
    const partial=tab(storage);
    delete partial.window[key];
    assert.equal(partial.pin('found','q03',false),false);
    assert.deepEqual(partial.backup(),copy);
  }
  t.window.VG_LOAD_FAILED=['hacks/found.js'];
  assert.equal(t.grade(t.draw(),false).saved,false);
  assert.deepEqual(t.backup(),copy);
}

for (const noRead of [false,true]) {
  const storage=device(), t=tab(storage,existing);
  t.grade(t.draw());
  const second=t.draw(), before=t.backup();
  storage.noWrite=true;
  storage.noRead=noRead;
  assert.deepEqual(t.grade(second),{saved:false,reward:0,mastered:false,streak:0});
  assert.equal(t.pin('found','q03'),false);
  assert.deepEqual(t.backup(),before);
  storage.noWrite=storage.noRead=false;
  assert.deepEqual(tab(storage).backup(),before);
  assert.equal(t.grade(second).reward,10);
  assert.equal(tab(storage).grade(second).reward,0);
  assert.equal(t.s.meta().dust,55);
}

{
  const t=tab(device(),existing);
  const malformed=JSON.parse('{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},'+
    '"toString":{},"fake":{"F01":{"pin":true}},"found":{"__proto__":{"pin":true},'+
    '"q03":{"pin":true,"title":"<script>"},"q9999":{"pin":true},"F02":[],"F03":null,'+
    '"q03&world=bad":{"pin":true},"<script>":{"pin":true},"unknown":{"pin":true}},'+
    '"chem":{"q03":{"pin":true}},"quantum":[]}');
  malformed.found.F01={pin:'true',paid:1,ok:-5,got:1.2,due:'now',roll:-1,seen:250,passes:999,last:'x'.repeat(500)};
  const copy=t.backup();
  copy.meta.hacks=malformed;
  assert.ok(t.s.importAny(copy).ok);
  assert.deepEqual(t.get(),{pin:false,paid:false,ok:0,got:0,due:0,roll:0,seen:5,passes:5,last:'x'.repeat(300)});
  assert.deepEqual(t.marked(day),{pins:[{realm:'found',id:'q03',title:'Multiplying',url:'realm.html?realm=found&review=q03',due:0}],due:[]});
  for (const id of ['__proto__','toString','constructor','prototype','<script>','unknown']) {
    assert.equal(t.pin(id,'F01'),false);
    assert.equal(t.pin('found',id),false);
    assert.deepEqual(t.get('found',id),{});
  }
  assert.ok(t.pin('found','F01'));
  const clean=t.backup().meta.hacks;
  assert.deepEqual(Object.keys(clean).sort(),['chem','found','v']);
  assert.deepEqual(Object.keys(clean.chem),[]);
  assert.deepEqual(Object.keys(clean.found).filter(key=>key!=='q9999').sort(),['F01','q03']);
  assert.equal(t.s.meta().polluted,undefined);
  assert.equal(t.s.meta().dust,45);
  assert.deepEqual(t.backup().realms,existing.realms);
  for (const invalid of [null,17,[],false,'not a record']) {
    assert.deepEqual(json(t.h.tidy(invalid)),{v:1});
  }
}
console.log('Toolkit saves OK — mastery, spacing, duplicate tabs, imported pins, partial loads and storage failures.');
