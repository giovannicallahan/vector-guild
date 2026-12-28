/* Synthetic in-memory streams. No browser, filesystem, user or stored profile. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/field/pond.js');
require('../../game/stem/field/mechanisms.js');
const {M19:A,M21:B,M18:C}=globalThis.FieldLessons,models={A,B,C};
const day=86400000,predict={type:'predict',idea:1,reason:2,confidence:1};
const open=s=>R.open(s,models);
function store(start=null){
 return {raw:start,blocked:false,unreadable:false,writes:0,
   getItem(k){assert.equal(k,R.key);if(this.unreadable)throw Error('Read denied');return this.raw},
   setItem(k,v){assert.equal(k,R.key);if(this.blocked)throw Error('Quota');this.writes++;this.raw=v}};
}
const encode=(streams,last)=>JSON.stringify({version:1,streams,last});
const tag=R.tag(A);
const one=encode({[tag]:[{...predict,at:100}]},tag);
const empty=encode({},null);
const act=(db,m,type,args={})=>assert.ok(db.act(m,{type,...args}),m.id+' '+type+' '+db.issue());
const valid=q=>q.options?q.answer:String(q.number);
const responses=(db,m)=>R.task(m,db.page(m)).questions.map(valid);
const solve=(db,m=A)=>act(db,m,'check',{answers:responses(db,m)});
function lab(db,m=A){
 assert.ok(db.act(m,predict));
 const visits=m===B?[{values:{minA:1,maxA:7,minB:2,maxB:6}}]:R.trials(m);
 for(const t of visits)for(const [id,value] of Object.entries(t.values)){
   if(db.page(m).values[id]!==value)act(db,m,'set',{id,value});
 }
 assert.ok(R.ready(m,db.page(m)));
}
function transfer(db,m=A){
 lab(db,m);act(db,m,'guide');solve(db,m);act(db,m,'next');
 assert.equal(db.page(m).phase,'transfer');
}
function roundTrip(s,db){
 const reopened=open(s);
 assert.equal(reopened.issue(),'');assert.equal(reopened.locked(),false);
 for(const m of Object.values(models))assert.deepEqual(reopened.page(m),db.page(m));
 assert.equal(reopened.last(),db.last());
 assert.deepEqual(JSON.parse(reopened.export()),JSON.parse(db.export()));
 return reopened;
}
function refused(db,m,e){
 const raw=db.export(),s=db.page(A);
 assert.equal(db.act(m,e),false);assert.equal(db.export(),raw);assert.deepEqual(db.page(A),s);
}
test('malformed actions, time and unearned transitions are harmless',()=>{
 const s=store(),db=open(s),circular={...predict};circular.self=circular;
 for(const m of [null,false,{},undefined,{...A}])refused(db,m,predict);
 for(const e of [null,false,{},[],42,'predict',circular,{...predict,idea:1n},{...predict,confidence:3},
   {...predict,idea:1.1},{...predict,reason:'1'},{type:'award',mastered:true},{type:'guide'},{type:'practice'},
   {type:'next'},{type:'check',answers:[0]}])refused(db,A,e);
 for(const at of [-1,Infinity,1.2,8e15+1,'1',null]){
   const p=R.initial(A);assert.strictEqual(R.reduce(A,p,{...predict,at}),p);
 }
 assert.equal(s.writes,0);
 const original={...predict};assert.ok(db.act(A,original));original.idea=2;
 assert.equal(db.page(A).prediction.idea,1);assert.equal(db.page(A).mastered,false);
 for(const e of [{type:'set',id:'time',value:5},{type:'set',id:'time',value:1n},
   {type:'set',id:'time',value:null},{type:'set',id:'constructor',value:0},predict,{type:'guide'},
   {type:'hint'},{type:'practice'}])refused(db,A,e);
 assert.equal(s.writes,1);roundTrip(s,db);
});
test('invalid backup and mixed compatible/incompatible streams retain every original byte until valid restore',()=>{
 const bad=JSON.parse(one);
 bad.streams[R.tag(B)]=[{type:'master',at:300}];
 const malformed=['',null,'{','null',' '.repeat(1800001),JSON.stringify(bad),JSON.stringify({...bad,version:2}),
   encode({},'constructor'),encode({},'toString'),encode({},'__proto__'),encode({},'a'),encode(JSON.parse(one).streams,[tag]),
   encode(JSON.parse(one).streams,null),encode({[tag]:[]},tag),encode({unknown:[{...predict,at:1}]},'unknown')];
 const original='  '+JSON.stringify(bad,null,2)+'\n',s=store(original),db=open(s);
 assert.equal(db.locked(),true);assert.equal(db.export(),original);assert.match(db.issue(),/protected/i);
 for(const text of malformed){assert.equal(db.restore(text),false);assert.equal(db.export(),original);assert.ok(db.locked())}
 refused(db,A,predict);assert.equal(s.writes,0);assert.equal(s.raw,original);
 assert.ok(db.restore(one));assert.equal(db.locked(),false);assert.equal(db.last(),A);
 const before=s.raw;
 for(const text of malformed){assert.equal(db.restore(text),false);assert.equal(s.raw,before)}
 roundTrip(s,db);
});
test('control visits, pins, guides and failure flags survive restart without free credit',()=>{
 const s=store(),db=open(s);lab(db);
 act(db,A,'pin');const pinned=db.page(A).pinned;
 act(db,A,'reset');assert.deepEqual(db.page(A).pinned,pinned);
 assert.equal(db.page(A).visited.length,3);refused(db,A,{type:'guide'});
 act(db,A,'set',{id:'time',value:4});act(db,A,'clear');act(db,A,'guide');
 assert.equal(db.page(A).application.time,4);
 act(db,A,'hint');act(db,A,'lab');act(db,A,'guide');solve(db);
 assert.equal(db.page(A).mastered,false);act(db,A,'next');
 const correct=responses(db,A);
 for(const answers of [[],[4,...correct.slice(1)],['',...correct.slice(1)],['4e',...correct.slice(1)],
   ['1'.repeat(33),...correct.slice(1)],['1e999',...correct.slice(1)],['4','5',-1],null])refused(db,A,{type:'check',answers});
 const wrong=correct.slice();wrong[0]='5';act(db,A,'check',{answers:wrong});
 assert.equal(db.page(A).assisted,true);refused(db,A,{type:'check',answers:wrong});
 const first=roundTrip(s,db);solve(first);
 assert.equal(first.page(A).mastered,false);refused(first,A,{type:'practice'});
 act(first,A,'next');assert.equal(first.page(A).round,1);act(first,A,'hint');solve(first);
 assert.equal(first.page(A).mastered,false);act(first,A,'next');
 const clean=roundTrip(s,first);
 assert.equal(clean.page(A).round,2);assert.equal(clean.page(A).hint,false);solve(clean);
 const page=clean.page(A);assert.ok(page.mastered);assert.equal(page.phase,'done');
 assert.equal(page.due-page.checks.at(-1).at,day);
 assert.deepEqual(page.checks.map(c=>[c.phase,c.assisted,c.passed]),[
   ['guide',true,true],['transfer',false,false],['transfer',true,true],['transfer',true,true],['transfer',false,true]]);
 roundTrip(s,clean);
});
test('one assisted review and one independent retry count as one recall, retaining a separate case cursor',()=>{
 const s=store();let db=open(s);transfer(db);solve(db);
 let nextRound=0;
 for(const [index,days] of [3,7,14,30,30].entries()){
   const oldDue=db.page(A).due;
   act(db,A,'practice');assert.equal(db.page(A).round,nextRound);
   const extra=[1,2,0,1,0][index];
   for(let i=0;i<extra;i++){
     act(db,A,'hint');solve(db);assert.equal(db.page(A).recalls,index);
     assert.equal(db.page(A).due,oldDue);assert.equal(db.page(A).mastered,true);
     act(db,A,'next');assert.equal(db.page(A).round,++nextRound);
   }
   db=roundTrip(s,db);solve(db);nextRound++;
   const p=db.page(A);assert.equal(p.recalls,index+1);assert.equal(p.due-p.checks.at(-1).at,days*day);
   db=roundTrip(s,db);
 }
});
test('restoring an older or identical copy never replaces later evidence, hints, mastery or Continue',()=>{
 const s=store(),db=open(s);transfer(db);
 const undisclosed=db.export();act(db,A,'hint');
 assert.ok(db.restore(undisclosed));assert.equal(db.page(A).hint,true);
 solve(db);act(db,A,'next');solve(db);
 const old=db.export();assert.equal(db.last(),A);
 assert.ok(db.act(B,predict));
 const before=JSON.parse(db.export());
 for(const raw of [old,undisclosed,empty,old,db.export()]){
   assert.ok(db.restore(raw));assert.deepEqual(JSON.parse(db.export()),before);
   assert.equal(db.last(),B);assert.equal(db.page(A).mastered,true);
 }
 roundTrip(s,db);
});
test('independent histories merge, true extensions restore and divergent edits reject the whole import',()=>{
 const s=store(one),db=open(s),side=open(store());transfer(side,B);solve(side,B);
 assert.ok(db.restore(side.export()));assert.equal(db.page(A).phase,'experiment');assert.equal(db.page(B).mastered,true);
 const ancestor=s.raw,left=open(store(ancestor)),right=open(store(ancestor));
 act(left,A,'set',{id:'time',value:1});act(right,A,'set',{id:'time',value:2});
 assert.ok(right.act(C,predict));assert.ok(db.restore(left.export()));
 const before=s.raw;assert.equal(db.restore(right.export()),false);
 assert.match(db.issue(),/different work/i);assert.equal(db.page(C).prediction,null);
 assert.equal(s.raw,before);assert.equal(db.page(A).values.time,1);assert.ok(db.page(B).mastered);
 roundTrip(s,db);
});
test('same-city mission IDs remain independent across export and import',()=>{
 const other={...C,id:'M10'},models={gear:C,lift:other},shared=store();
 const db=R.open(shared,models);
 transfer(db,C);solve(db,C);assert.equal(db.page(other).mastered,false);
 assert.ok(db.act(other,predict));
 const replay=R.open(store(),models);assert.ok(replay.restore(shared.raw));
 assert.notEqual(R.tag(other),R.tag(C));assert.equal(replay.last(),other);
 assert.equal(replay.page(other).phase,'experiment');assert.equal(replay.page(C).phase,'done');
});
test('stale tabs cannot replace another tab’s edits, including a failed restore and read outage',()=>{
 const s=store(one),current=open(s),stale=open(s);
 act(current,A,'set',{id:'time',value:1});const before=s.raw;
 refused(stale,A,{type:'set',id:'time',value:3});assert.match(stale.issue(),/another tab/i);
 assert.equal(stale.restore(one),false);assert.match(stale.issue(),/another tab/i);
 assert.equal(s.raw,before);assert.equal(s.writes,1);
 s.unreadable=true;const volatile=open(s);assert.match(volatile.issue(),/memory/i);
 assert.ok(volatile.act(B,predict));const local=volatile.export();
 s.unreadable=false;assert.equal(volatile.restore(local),false);
 assert.match(volatile.issue(),/another tab/i);assert.equal(s.raw,before);assert.equal(volatile.export(),local);
});
test('quota failure reports volatile work, same-data restore retries storage and later restart recovers it',()=>{
 const s=store(one),db=open(s);s.blocked=true;
 act(db,A,'set',{id:'time',value:2});assert.match(db.issue(),/memory/i);
 const volatile=db.export();assert.notEqual(volatile,one);assert.equal(s.raw,one);
 assert.ok(db.restore(volatile));assert.match(db.issue(),/memory/i);assert.equal(s.raw,one);
 s.blocked=false;assert.ok(db.restore(volatile));assert.equal(db.issue(),'');
 assert.equal(s.raw,volatile);roundTrip(s,db);
 const onlyMemory=open(null);assert.ok(onlyMemory.restore(volatile));assert.match(onlyMemory.issue(),/memory/i);
 assert.equal(onlyMemory.export(),volatile);
});
test('stream limit never writes an unreadable history',()=>{
 const events=[{...predict,at:1},...Array.from({length:11999},(_,k)=>({type:'pin',at:k+2}))];
 const s=store(encode({[tag]:events},tag)),db=open(s),before=s.raw;
 assert.ok(!db.locked());refused(db,A,{type:'reset'});assert.match(db.issue(),/capacity/i);
 events.push({type:'reset',at:12001});
 assert.equal(db.restore(encode({[tag]:events},tag)),false);assert.equal(s.raw,before);assert.equal(s.writes,0);
});
