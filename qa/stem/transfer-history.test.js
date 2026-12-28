/* Synthetic notebooks. Check grading against independently worked conditional probabilities. */
'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {P,C,L}=require('./statistics-load.cjs'),tour=require('./statistics-progress.test.js');
const id='conditional',events=tour({before:id,current:true,quiet:true}).events;
const start=JSON.stringify({v:1,revision:1,events});
function book(){
 let raw=start;
 const storage={getItem:()=>raw,setItem:(_,v)=>raw=v};
 let db=P.connect(storage);
 const act=(type,args={})=>assert.ok(db.act({type,id,...args}),'expected '+type);
 const run=()=>db.state().pages[id].run;
 const answer=(key,value)=>act('answer',{key,value});
 const begin=()=>{
   act('predict',{edition:3,wording:2,value:'unsure'});
   const f=L[C[id].lab].fields,index=f.findIndex(x=>x.options.length>1);
   act('set',{index,value:((f[index].initial||0)+1)%f[index].options.length});
   assert.equal(StatConstruction.get(id,run())==null,true);
 };
 const solve=(wrong=0)=>{
   if(run().i===0)answer('number','25');
   answer('claim',wrong?1:0);answer('evidence',0);act('check');
   for(let i=wrong;i>0;i--){answer('claim',i===1?0:i%2?1:2);act('check')}
 };
 const reload=()=>{
   const old=db.state();assert.equal(db.export(),raw);
   db=P.connect(storage);assert.equal(db.issue(),'');
   assert.deepEqual(db.state(),old);assert.deepEqual(P.replay(JSON.parse(raw)),old);
 };
 act('visit');
 return {act,run,begin,solve,answer,reload,next:()=>act('next',{edition:3}),
   db:()=>db,raw:()=>raw,count:()=>JSON.parse(raw).events.length};
}
test('A rollback cannot turn a revealed claim into independent credit. Practice moves past the last case.',()=>{
 const b=book(),{act,begin,next,answer,run,reload,solve}=b;
 begin();solve();next();begin();
 const old=b.raw();
 answer('claim',1);answer('evidence',0);act('check');
 assert.equal(run().wrong,'claim');
 assert(b.db().restore(old));reload();
 assert.equal(b.db().state().restored[id],1);
 assert.equal(b.raw().includes('"wrong"'),false);
 solve();assert.equal(run().phase,'passed');
 assert.equal(P.earned(b.db().state(),id),false);
 next();begin();act('hint');solve();next();begin();
 const q=P.question(id,run());
 assert.equal(run().i,3);assert.match(q.scene,/22 were at night, 12 had fog and 9 had both/);
 assert.doesNotMatch(q.scene,/File A|crystals|fog flights/);
 assert.equal(P.check(q,{claim:0,evidence:0,number:String(9/15)}),'number');
 answer('claim',0);answer('evidence',0);answer('number',String(9/22));act('check');
 assert(P.earned(b.db().state(),id));reload();
 for(const [i,number] of [[4,10/13],[5,11/52]]){
   act('practice',{edition:3});begin();assert.equal(run().i,i);
   answer('claim',0);answer('evidence',0);answer('number',String(number));act('check');
   assert.equal(run().phase,'done');reload();
 }
});
test('More checks on case zero do not cover help seen on case one in another backup',()=>{
 for(const n of [1,2]){
   const a=book(),b=book();
   a.begin();a.solve();a.next();a.begin();a.act('hint');a.solve();a.next();
   b.begin();b.solve(n);b.next();
   assert(a.db().restore(b.raw()));a.reload();
   assert.equal(a.db().state().restored[id],1);
   a.begin();a.solve();assert.equal(a.run().phase,'passed');
   a.next();assert.equal(a.run().i,2);a.reload();
 }
});
test('Every numeric edit is durable, compacts in one field and preserves a dismissed mistake',()=>{
 const b=book(),{act,answer,run,reload}=b;b.begin();const count=b.count();
 for(const number of ['−','−2','−2.','−2.5','2','25','26']){
   answer('number',number);assert.equal(JSON.parse(b.raw()).events.at(-1).value,number);
   assert.equal(b.count(),count+1);
 }
 reload();answer('claim',0);answer('evidence',0);act('check');
 assert.equal(run().wrong,'number');
 answer('number','2');answer('number','26');assert.equal(run().wrong,null);reload();
 assert(!b.db().act({id,type:'answer',key:'number',value:'26'}));
 answer('number','25');act('check');reload();assert.equal(run().phase,'passed');
});
test('First 100 displayed problems in each mission are distinct and leave original items intact',()=>{
 for(const slug of P.skills()){
   const old=JSON.stringify(C[slug].cases),seen=new Set();
   for(let i=0;i<100;i++){
     const q=P.config(slug,i,2,3),key=JSON.stringify([q.scene,q.ask,q.records,q.choices]);
     assert(!seen.has(key),slug+' duplicate at '+i);seen.add(key);
   }
   assert.equal(JSON.stringify(C[slug].cases),old);
 }
 for(const i of [0,1])assert.match(P.config('quartiles',i,2,3).scene,/Type 7/);
});
