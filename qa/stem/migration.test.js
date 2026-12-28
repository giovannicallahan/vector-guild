/* In-memory compatibility drill with pristine 5.2 save readers from git show.
   No account, app launch, profile path, file export or actual localStorage.
   Run from the isolated checkout with node qa/stem/migration.test.js. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'), baseline='c9dcb2ad954384b2f1352e06f4ff9ccb997a5b5f';
const {V1,V2,record,PROFILES}=require('../fixtures/genesis-51-audit/make.js');
const R=require('../../game/stem/routes.js');
const C=require('../../game/genesis/host/checkpoint.js');
const [A,B]=C.SLOTS,NOTE='genesis-home-note-v1',STEM='mira-stem-v1',STATS='mira-statistics-v1';
const json=JSON.stringify,plain=x=>JSON.parse(json(x));
const world={planetId:'pelara',seed:847291,generatorVersion:'pelara-r01'};
function read(name,old){
 const file=path.join(root,old?'qa/fixtures/release-'+baseline:'game',name);
 if(!old||fs.existsSync(file))return fs.readFileSync(file,'utf8');
 return execFileSync('git',['show',baseline+':game/'+name],{cwd:root,encoding:'utf8'});
}
const sources=[false,true].map(old=>['genesis/host/checkpoint.js','save-store.js','trails.js'].map(name=>read(name,old)));
const collection=['figures','achievements','core'].map(id=>read('collection/'+id+'.js',true));
function storage(initial={}){
 const cells=new Map(Object.entries(initial));
 return {writes:[],fail:null,torn:null,
  getItem:k=>cells.get(k)??null,
  setItem(k,text){
    this.writes.push(k);
    if(this.fail===k){
      this.fail=null;
      if(this.torn===k)cells.set(k,String(text).slice(0,17));
      throw Object.assign(Error('Synthetic storage full'),{name:'QuotaExceededError'});
    }
    cells.set(k,String(text));
  },
  // The simulated browser operates only on this fixture's in-memory keyspace.
  removeItem(k){this.writes.push(k);cells.delete(k)},
  snapshot(){return Object.fromEntries([...cells].sort(([a],[b])=>a.localeCompare(b)))}
 };
}
function reader(disk,old=false){
 const ctx=vm.createContext({localStorage:disk,VG_SEED:193,MCVoyages:{}});
 ctx.window=ctx;
 for(const source of sources[Number(old)])vm.runInContext(source,ctx);
 const save=ctx.VGSave,trail=ctx.MCStarTrails;
 const log=ctx.GenesisHost.Checkpoint.create({storage:disk,world,tab:'migration-fixture'});
 return {save,trail,log};
}
const slice=(solved,xp)=>({solved,clean:solved.slice(),tools:[],xp,reviews:{},errors:{}});
const kitchen=slice(Array.from({length:18},(_,i)=>'v'+(i+1)),180);
const found={...slice(['q01'],100),reviews:{q01:{n:1,last:1000}},errors:{q02:{n:1,last:2000}}};
const stats=slice(['v1','v2','v3'],30);
function map(realms,resume) {
 const meta={v:1,dust:35,earned:75,owned:{banneker:2},equipped:'banneker',ach:[],
  pulls:1,sinceRare:1,sinceLegend:1,paid:Object.fromEntries(Object.entries(realms).map(([id,r])=>
    [id,{solved:r.solved.slice(),clean:r.clean.slice(),chapters:[]} ])),drills:1,looks:{},
  daily:{day:20144,streak:3,best:7,paid:[3],seen:{'found:q01':20144}},
  finds:{got:['vane'],last:3,n:4},futureCollection:{kept:true}};
 if(resume)meta.resume=resume;
 // Let the original 5.2 logic pay its own existing achievements first. A
 // newly earned old achievement is different from paying the same one twice.
 const localStorage=storage({[V2]:json({v:2,seed:481516,intro:true,realms,seeds:{found:55},meta})});
 const ctx=vm.createContext({localStorage});ctx.window=ctx;
 for(const script of [...sources[1],...collection])vm.runInContext(script,ctx);
 ctx.VGCollection.settle();assert.equal(ctx.VGCollection.settle().length,0);
 return localStorage.snapshot();
}
const exp=(a,b)=>({
 [A]:C._seal(record(a),3,'migration-a'),[B]:C._seal(record(b),4,'migration-b'),
 [NOTE]:json({title:'Old rescue',text:'Mission note at '+b+' seconds.'})
});
const oldTrip=exp(100,200),trip=exp(250,500);
const sleep={realm:'kitchen',mission:'v13'};
const partial=map({found},{realm:'found',mission:'q02'});
const archived=map({kitchen},sleep);
const festival=map({market:slice(['v1'],10),kitchen:slice(['v13'],10),queues:slice(['v1'],10)},sleep);
const activeTrail=map({telescopes:slice(['v1'],10),exoplanets:slice(['v1'],10)},{realm:'astro',mission:'v16'});
const both={...map({kitchen,found,stats},sleep),...trip};
const fixtures={fresh:{},partial,archived,festival,activeTrail,trip,both};
const check=source=>reader(storage(source),true);
function original(source) {
 // 5.2's exportAll() can initialize an absent map. Only run it on a copy.
 const {save,log}=check(source);
 const full=source[V2]?plain(save.exportBackup().data):null;
 const standalone=log.export();
 return {raw:{...source},full,standalone:standalone?plain(standalone):null};
}
const compareSlot=(disk,snapshot)=>{for(const k of [A,B,NOTE])assert.equal(disk.getItem(k),snapshot[k]??null,k)};
module.exports={fixtures,original,reader,storage,V1,V2,A,B,NOTE,STEM,STATS,baseline};
if(require.main===module) {
 const backup=Object.fromEntries(Object.entries(fixtures).map(([name,source])=>[name,original(source)]));
 global.StatisticsAtlas=require('../../game/stem/statistics/atlas.js');
 global.StatisticsTools=require('../../game/genesis/experiments/statistics-tools.js');
 for(const name of ['lessons','labs','foundations','progress'])require('../../game/stem/statistics/'+name+'.js');
 const P=StatProgress,N=require('../../game/stem/notebook.js');
 const noCredit=d=>{
   const db=P.connect(d),s=db.state();
   assert.equal(Object.keys(s.pages).length,0);
   assert.equal(s.current,null);assert.equal(P.ranks(s).achieved.length,0);
   assert.equal(P.earned(s,'frequency'),false);assert.equal(P.done(s,1),false);
   assert.deepEqual(N.open(d).ids(),[]);
 };
 const restored=(disk,file)=>{
   for(let i=0;i<2;i++){
     const current=reader(disk).save,result=current.importAny(plain(file));
     assert.ok(result.ok && !result.partial,result.error||result.message);
     assert.deepEqual(plain(current.exportAll()),plain(check({[V2]:json(file)}).save.exportAll()));
   }
 };
 // The STEM read path is a projection. Verify every navigation query is pure.
 for(const [name,source] of Object.entries(fixtures)){
   const disk=storage(source),raw=original(source).raw,save=JSON.parse(source[V2]||'{"v":2,"realms":{}}');
   noCredit(disk);
   const start=R.resume(save);
   if(['fresh','archived','trip'].includes(name))assert.equal(start,null,name);
   else assert.ok(start && R.active(start.realm,start.mission),name);
   if(name==='partial'||name==='both')assert.equal(start.href,'realm.html?realm=found&mission=q02');
   for(const q of R.review(save,Date.UTC(2026,1,10)))assert.ok(R.active(q.realm,q.mission));
   if(name==='festival'||name==='activeTrail'){
     const {trail}=reader(disk),id=name==='festival'?'festival':'eclipse';
     const t=trail.get(id),st=trail.state(t);
     assert.equal(st.count,2);
     assert.equal(R.trails([t]).length,Number(name==='activeTrail'));
     assert.equal(R.guard(st.next.href),name==='festival'?'voyage.html?realm=queues&mission=v13':null);
   }
   assert.equal(disk.writes.length,0,name+' wrote on read');
   assert.deepEqual(disk.snapshot(),raw);
   const file=backup[name].full;
   if(!file)continue;
   const target=storage(file.genesis?{}:oldTrip);
   restored(target,file);
   compareSlot(target,file.genesis?source:oldTrip);
   noCredit(target);
   assert.equal(target.getItem(V2),source[V2],name+' legacy map bytes');
   const previous=reader(target,true).save;
   assert.deepEqual(plain(previous.exportAll()),JSON.parse(source[V2]));
   assert.deepEqual(plain(previous.exportBackup().data.genesis?.keys||{}),file.genesis?trip:oldTrip);
   if(name==='festival'||name==='activeTrail'){
     const {trail}=reader(target,true);
     assert.equal(trail.state(trail.get(name==='festival'?'festival':'eclipse')).count,2);
   }
 }
 // A standalone expedition file is consumed by Checkpoint, never the map parser.
 {
   const target=storage(partial),before=target.getItem(V2),file=backup.trip.standalone;
   assert.equal(reader(target).save.importAny(file).ok,false);
   for(let n=0;n<2;n++){
     const {log}=reader(target);
     assert.equal(log.import(file).ok,true);
     assert.deepEqual(plain(log.load().record),record(500));
     assert.deepEqual(plain(reader(target,true).log.export()),file);
     assert.equal(target.getItem(V2),before);noCredit(target);
   }
   // 5.2 also creates a map envelope around expedition-only slots on a clone.
   const envelope=plain(check(trip).save.exportBackup().data),target2=storage();
   assert.deepEqual(envelope.realms,{});
   restored(target2,envelope);compareSlot(target2,trip);noCredit(target2);
 }
 // A failed 1.x upgrade, a failed map write and a torn second slot at import.
 {
   const v1=PROFILES['v1-only-no-seed'].storage,disk=storage(v1);disk.fail=V2;
   reader(disk).save.load();
   assert.deepEqual(disk.snapshot(),v1);noCredit(disk);
   const expected=plain(check(v1).save.load());
   for(let pass=0;pass<2;pass++)assert.deepEqual(plain(reader(disk).save.load()),expected);
   assert.equal(disk.getItem(V1),v1[V1]);
 }
 const file=backup.both.full;
 for(const blocked of [V2,A,B,NOTE]) {
   const previous={...partial,...oldTrip},target=storage(previous);
   target.fail=blocked;
   if(blocked===B)target.torn=B;
   const result=reader(target).save.importAny(file);
   if(blocked===V2) {
     assert.equal(result.ok,false);assert.deepEqual(target.snapshot(),previous);
   } else {
     assert.ok(result.ok && result.partial);
     assert.equal(result.skipped[0].code,'not-stored');
     assert.equal(target.getItem(V2),both[V2]);
     compareSlot(target,previous);
   }
   noCredit(target);
   restored(target,file);
   assert.deepEqual(target.snapshot(),both);
   // A 5.2 rollback with the pristine map and expedition export put back twice.
   const rollback=original(previous).full;
   for(let i=0;i<2;i++)assert.equal(reader(target,true).save.importAny(rollback).partial,false);
   assert.deepEqual(target.snapshot(),previous);
 }
 // The Statistics journal is separate. Check interruption and stale-tab safety.
 {
   const target=storage(both),db=P.connect(target),stale=P.connect(target);
   assert.equal(db.restore(json(file)),false);
   assert.equal(db.restore(json(backup.trip.standalone)),false);
   assert.equal(db.act({type:'visit',id:'cases'}),true);
   assert.equal(db.act({type:'predict',id:'cases',value:'unsure'}),true);
   assert.equal(db.act({type:'set',id:'cases',index:0,value:1}),true);
   assert.equal(db.act({type:'pin',id:'cases'}),true);
   assert.equal(db.act({type:'camera',value:{lon:12.5,lat:-30,zoom:2.5}}),true);
   const safe=db.export(),frozen=target.getItem(STATS);
   assert.equal(stale.act({type:'visit',id:'cases'}),false);assert.match(stale.issue(),/another tab/i);
   assert.equal(db.restore(safe.slice(0,-15)),false);
   assert.equal(target.getItem(STATS),frozen);
   const broken=storage({...both,[STATS]:safe.slice(0,-15)}),recovery=P.connect(broken);
   assert.equal(recovery.act({type:'visit',id:'cases'}),false);
   assert.equal(broken.getItem(STATS),safe.slice(0,-15));
   for(let i=0;i<2;i++){
     assert.equal(recovery.restore(safe),true);
     assert.deepEqual(recovery.state(),db.state());assert.ok(!P.earned(recovery.state(),'cases'));
   }
   compareSlot(broken,trip);assert.equal(broken.getItem(V2),both[V2]);
   target.fail=STATS;
   db.act({type:'set',id:'cases',index:0,value:2});
   assert.match(db.issue(),/memory/i);
   assert.equal(target.getItem(STATS),frozen);
   const fresh=P.connect(target);assert.equal(fresh.restore(db.export()),true);
   assert.deepEqual(fresh.state(),db.state());
   const journal=target.getItem(STATS);
   restored(target,file);
   assert.equal(target.getItem(STATS),journal);
   assert.deepEqual(plain(reader(target,true).save.exportBackup().data),file);
 }
 console.log('PASS 5.2 map, expedition, combined, 1.x, interrupted, duplicate restore, stale tab and rollback · '+Object.keys(fixtures).length+' synthetic profiles');
}
