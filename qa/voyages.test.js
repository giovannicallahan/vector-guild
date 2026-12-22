/* Run with node qa/voyages.test.js. Two independent pages share a browser
   storage stub. The save store, generators, missions and engine are real. */
'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const path=require('node:path');
const fs=require('node:fs');
const programs=['save-store','gen-core','voyages/applied','voyages/science','voyages','hacks']
  .map(name=>new vm.Script(fs.readFileSync(path.join(__dirname,'../game',name+'.js'),'utf8'),{filename:name}));
const plain=value=>JSON.parse(JSON.stringify(value));
const ids=['geometry','risk','data','circuits','quantum','chem','astro','heat','fluid','photons','qubits'];
const v1='vector-guild-save-v1', v2='vector-guild-save-v2';
const base={
  v:2,seed:777,seeds:{stats:99,qubits:513},intro:true,
  realms:{
    found:{solved:['q01','q02'],clean:['q02'],tools:['grid'],xp:85,expedition:{cleared:[0]}},
    prob:{solved:['q01'],clean:[],tools:[],xp:40,rolls:{q02:2}},
    stats:{solved:['q01','q03'],clean:['q01'],tools:[],xp:75,reviews:{q01:{n:2,last:45}}}
  },
  meta:{dust:35,earned:110,owned:{mira:1},resume:{realm:'prob',mission:'q02'},
    hacks:{chem:{CH01:{pin:true,paid:true}},quantum:{QM01:{pin:true}}}}
};
function device(initial,key=v2) {
  const data=new Map(initial ? [[key,JSON.stringify(initial)]] : []);
  return {
    getItem(k){return data.get(k)??null;},
    setItem(k,value){if(this.full) throw Error('Quota exceeded');data.set(k,String(value));}
  };
}
function page(storage=device()){
  const window={localStorage:storage,VG_SEED:448}, context=vm.createContext({window});
  for (const program of programs) program.runInContext(context);
  window.VGSave.load();
  return {
    engine:window.MCVoyage, save:window.VGSave,
    backup:()=>plain(window.VGSave.exportAll()),
    routes:window.MCVoyages, worlds:plain(window.VGHacks.worlds)
  };
}

// Migration from a v1 installation and importing a v1 backup with voyages in progress.
{
  const old={solved:['q01'],tools:['vector'],reviews:{q01:3},seed:987,xp:60};
  const storage=device(old,v1), {engine,save}=page(storage);
  assert.equal(save.seed('chem'),987);
  assert.equal(engine.read('chem').next,0);
  assert.equal(engine.complete('chem',0,false).award,10);
  const restored=page(storage);
  assert.equal(storage.getItem(v1),JSON.stringify(old));
  assert.deepEqual(plain(restored.save.realm('la').reviews),{q01:{n:3,last:0}});
  assert.deepEqual(plain(restored.engine.read('chem').solved),['v1']);
  assert.equal(restored.save.importAny({...old,seed:11}).ok,true);
  assert.equal(restored.save.seed('la'),11);
  assert.equal(restored.save.seed('chem'),987);
  assert.equal(restored.engine.read('chem').next,1);
  assert.equal(restored.save.totalXp(),70);
}

// Two legacy campaigns plus two voyages share a universe, with separate keys.
{
  const {engine,save,worlds}=page(device(base));
  assert.deepEqual(worlds.find(w=>w[0]==='chance')[3].slice().sort(),['data','prob','risk','stats']);
  assert.equal(save.seed('stats'),99);
  assert.equal(save.seed('data'),777);
  assert.equal(engine.complete('risk',0,true).award,10);
  assert.equal(engine.read('data').next,0);
  assert.equal(engine.complete('data',0,false).award,10);
  assert.equal(save.reset('stats'),true);
  assert.equal(save.realm('stats'),null);
  assert.deepEqual(plain(save.realm('prob')),base.realms.prob);
  assert.equal(save.putRealm('stats',base.realms.stats),true);
  assert.equal(save.reset('prob'),true);
  assert.deepEqual(plain(save.realm('stats')),base.realms.stats);
  for (const id of ['risk','data']) assert.equal(engine.read(id).next,1);
  assert.equal(save.reset('risk'),true);
  assert.equal(engine.read('risk').next,0);
  assert.equal(engine.read('data').next,1);
  assert.deepEqual(plain(save.realm('stats')),base.realms.stats);
}

// Rejected inputs never write a realm, even if it would be a valid old-style campaign.
{
  const {engine:E,backup}=page(device(base)), before=backup();
  for (const id of ['stats','prob','unknown','constructor','__proto__',null,['chem']]) {
    assert.throws(()=>E.draw(id,0,0),/Unknown voyage/);
    assert.throws(()=>E.complete(id,0,true),/Unknown voyage/);
  }
  for (const n of [-1,18,0.5,Infinity,NaN,undefined,null,'0',true]) {
    assert.throws(()=>E.complete('chem',n,true),/Invalid mission/);
    assert.throws(()=>E.draw('chem',n,0),/Invalid mission/);
  }
  for (const roll of [-1,.5,Infinity,NaN,'0',null,Number.MAX_SAFE_INTEGER+1])
    assert.throws(()=>E.draw('chem',0,roll),/Invalid roll/);
  for(const x of ['',' ','+','.',',','-','1.2.3','1 2','12%','12 kg','1e1','0xA','3/4','Infinity','NaN',false,null,undefined,[],[0],{}])
    for(const target of [0,10,12]) assert.equal(E.check(x,target),false);
  for(const x of [NaN,Infinity,'1',null,undefined,[1]]) assert.equal(E.check('1',x),false);
  for(const [value,answer] of [[' .25 ',.25],['−1,5',-1.5],['+8.00',8],[0,0]]) assert.ok(E.check(value,answer));
  // Thousands separators, as the lessons themselves write them.
  for(const [value,answer] of [['32,400',32400],['1,234,567',1234567],['1,234.5',1234.5],['−5,400',-5400],['1,875',1.875],['1,875',1875]]) assert.ok(E.check(value,answer),value);
  for(const [value,answer] of [['32,40',3240],['3,2400',32400],['32,,400',32400],['0,400',400],['32,400',32401],['1,234,56',123456]]) assert.equal(E.check(value,answer),false,value);
  assert.deepEqual(backup(),before);
}

// Duplicate or orphaned entries do not inflate progress or make later missions clean.
{
  const {engine:E,save}=page();
  save.putRealm('astro',{solved:['v3','v1','q01','v99','v3'],clean:['v2','v3','v3'],xp:500,tools:[]});
  const progress=E.read('astro');
  assert.deepEqual(plain(progress.solved),['v1','v3']);
  assert.deepEqual(plain(progress.clean),['v3']);
  assert.equal(progress.next,1);
  assert.equal(E.complete('astro',1,false).award,10);
  assert.equal(save.realm('astro').xp,30);
  assert.equal(E.read('astro').next,3);
  assert.deepEqual(plain(E.read('astro').clean),['v3']);
  save.putRealm('heat',{solved:'v2',clean:['v2'],tools:[]});
  assert.equal(E.read('heat').next,0);
  assert.deepEqual(plain(E.read('heat').clean),[]);
}

// A failed write must not report a reward. Retrying after space is available
// saves the original mission and pays it once.
{
  const storage=device(base), {engine,backup}=page(storage), before=backup();
  storage.full=true;
  assert.deepEqual(plain(engine.complete('geometry',0,true)),{saved:false,award:0});
  assert.deepEqual(backup(),before);
  storage.full=false;
  assert.equal(engine.complete('geometry',0,true).award,10);
  assert.equal(page(storage).engine.complete('geometry',0,true).award,0);
}

const storage=device(base), active=page(storage), second=page(storage);
const {engine:E,save}=active, original=active.backup();
assert.deepEqual(Object.keys(active.routes).sort(),ids.slice().sort());
assert.deepEqual(plain(E.stages),['Learn','Apply','Challenge']);
const planets=active.worlds.flatMap(world=>world[3]);
for (const id of ids) assert.equal(planets.filter(p=>p===id).length,1,id+' is reachable once');
const beforeXp=save.totalXp(), beforeSolved=save.totalSolved(), replays=[];
let slots=0;
for(const id of ids) {
  const initial=E.read(id);
  assert.equal(initial.total,18);
  assert.equal(initial.next,0);
  assert.equal(save.realm(id),null);
  const clean=[];
  for(let n=0;n<18;n++) {
    const label=id+' v'+(n+1), unaided=n%3!==1;
    assert.equal(E.read(id).next,n,label);
    assert.equal(E.read(id).has(n),false,label);
    const prompts=new Set();
    for(let roll=0;roll<16;roll++) {
      const q=E.draw(id,n,roll);
      assert.deepEqual(plain(q),plain(second.engine.draw(id,n,roll)),label+' reproducible across tabs');
      const r=E.nextRoll(id,n,roll);
      assert.ok(r>roll&&r<=roll+50,label+' bounded retry');
      const next=E.draw(id,n,r);
      assert.notEqual(next.prompt,q.prompt,label+' different retry prompt');
      assert.notEqual(next.answer,q.answer,label+' different retry answer');
      if (roll===0) assert.deepEqual(q,E.draw(id,n),label+' default draw');
      assert.ok(E.check(String(q.answer),q.answer),label);
      assert.ok(E.check(String(q.answer).replace('.',','),q.answer),label);
      assert.equal(E.check(String(q.answer+1),q.answer),false,label);
      prompts.add(q.prompt);
      if(roll===11) replays.push({id,n,roll,question:plain(q)});
    }
    assert.ok(prompts.size>1,label+' always repeats the same prompt');
    assert.deepEqual(plain(E.complete(id,n,unaided)),{saved:true,award:10},label);
    if(unaided)clean.push('v'+(n+1));
    const after=active.backup();
    assert.equal(second.engine.read(id).has(n),true,label);
    // A replay in another open tab cannot pay twice or change first-try status.
    assert.deepEqual(plain(second.engine.complete(id,n,!unaided)),{saved:true,award:0},label);
    assert.deepEqual(active.backup(),after);
    assert.deepEqual(plain(E.read(id).clean),clean);
    assert.equal(save.realm(id).xp,10*(n+1));
    slots++;
  }
  assert.equal(E.read(id).next,-1,id+' complete');
}
assert.equal(slots,198);
assert.equal(save.totalXp(),beforeXp+1980);
assert.equal(save.totalSolved(),beforeSolved+198);
const backup=active.backup();
for (const [id,slice] of Object.entries(original.realms)) assert.deepEqual(backup.realms[id],slice);
for (const field of ['v','intro','seed','seeds','meta']) assert.deepEqual(backup[field],original[field]);
const other=device(), target=page(other);
assert.equal(target.save.importAny(backup).ok,true);
const restored=page(other);
assert.deepEqual(restored.backup(),backup);
for(const {id,n,roll,question} of replays) {
  assert.deepEqual(plain(restored.engine.draw(id,n,roll)),question);
  assert.equal(restored.engine.complete(id,n,true).award,0);
}
assert.deepEqual(restored.backup(),backup);
const broken=plain(backup);
delete broken.realms.chem.tools;
assert.equal(restored.save.importAny(broken).ok,false);
assert.deepEqual(restored.backup(),backup);
console.log('PASS 198 voyage missions, 3168 deterministic draws, single XP awards, old saves, independent progress, backup restore and input checks');
