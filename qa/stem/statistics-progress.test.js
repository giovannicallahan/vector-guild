/* Exercises all state transitions. Answer validity is tested separately by independent oracles. */
'use strict';
const assert=require('node:assert/strict'),{A,P,C,L}=require('./statistics-load.cjs');
const plan=require('../../docs/stem/catalog/curriculum.json').universes[0].planets[0];
function tour(opts={}){
 let time=499,attempts=0,studied=0,s=P.blank(),events=[];
 const act=(id,type,args={})=>{
   const event={id,type,...(opts.current&&['practice','next'].includes(type)?{edition:3}:{}),...args,time:++time},after=P.reduce(s,event);
   assert.notEqual(after,s,[id,type,JSON.stringify(args),s.pages[id]?.run.phase].join(' · '));
   s=after;events.push(event);
 };
 const reject=(id,type,extra={})=>assert.equal(P.reduce(s,{type,id,...extra}),s,id+' '+type);
 const run=id=>P.page(s,id).run;
 const answer=(id,key,value)=>act(id,'answer',{key,value});
 function solve(id,kind){
   const i=run(id).i,q=opts.current?P.question(id,run(id)):P.config(id,i),spec=C[id],assisted=kind==='help';
   act(id,'predict',{value:'unsure',edition:opts.original?1:opts.current?3:2,...(opts.original?{}:{wording:2}),diagnostic:!!opts.diagnostic,rationale:'Check the comparison',confidence:'medium'});
   reject(id,'predict',{value:'agree'});reject(id,'check');
   if(assisted){act(id,'hint');act(id,'hint');reject(id,'hint')}
   if(spec.lab==='frequency'){
     for(let k=0;k<q.labels.length;k++)act(id,'count',{index:k,value:[...q.records].filter(x=>x===q.labels[k]).length});
     act(id,'build');
     if(!i){reject(id,'recover',{index:5});act(id,'pin');act(id,'recover',{index:5})}
   }else{
     const f=L[spec.lab].fields,j=f.findIndex(a=>a.options.length>1);
     act(id,'pin');reject(id,'pin');act(id,'set',{index:j,value:((f[j].initial||0)+1)%f[j].options.length});
     reject(id,'set',{index:999,value:0});
     if(!i&&opts.fail){act(id,'reset');reject(id,'check');act(id,'set',{index:j,value:((f[j].initial||0)+1)%f[j].options.length})}
   }
   const task=StatConstruction.get(id,run(id));
   if(task){
     assert.equal(StatConstruction.score(id,run(id)),'partial');
     reject(id,'craft',{index:999});
     for(const [k,v] of task.key.entries()){
       act(id,'craft',{index:task.kind==='classify'||task.kind==='table'?k:v,...(task.kind==='classify'?{value:v}:task.kind==='table'?{value:String(v)}:{})});
     }
     assert.equal(StatConstruction.score(id,run(id)),'correct');
   }
   answer(id,'claim',kind==='wrong'?1:0);reject(id,'check');
   if(q.numeric){
     const n=q.numeric;
     assert.equal(P.check(q,{claim:0,evidence:0,number:'NaN'}),'partial');
     assert.equal(P.check(q,{claim:0,evidence:0,number:String(n.answer+(n.tolerance||0)+.1)}),'number');
     assert.equal(P.check(q,{claim:0,evidence:0,number:String(n.answer).replace('-','−')}),'correct');
     answer(id,'number',String(n.answer));
   }
   answer(id,'evidence',0);act(id,'check');attempts++;reject(id,'check');
   if(kind==='wrong'){
     assert.equal(run(id).wrong,'claim');answer(id,'claim',0);act(id,'check');
     assert.equal(P.earned(s,id),false);
   }
   if(assisted)assert.equal(P.earned(s,id),false);
 }
 assert.equal(new Set(P.skills()).size,120);
 assert.equal(new Set(A.cities.map(x=>x.catalogId)).size,91);
 assert.equal(P.ranks(s).title,'New observer');
 for(const [j,c] of A.countries.entries()){
   const source=plan.countries[j],cap=P.cap(c.id);
   assert.equal(c.name,source.name);assert.equal(c.catalogId,source.id);
   assert.deepEqual(c.prerequisites,source.requires.map(k=>k.slice(-2)));
   assert.deepEqual([...new Set(c.cities.map(x=>x.catalogId))],source.cities.map(x=>x.id));
   assert.equal(P.open(s,cap),false);reject(cap,'visit');
   for(const x of c.cities){
     assert.equal(P.open(s,x.id),true,x.id);assert.equal(P.open(s,cap),false);
     for(const gate of A.gates(x.id)){
       const pages={...s.pages,[P.cap(gate)]:undefined};
       assert.equal(P.open({...s,pages},x.id),false);
     }
   }
   for(const id of [...c.cities.map(x=>x.id),cap]){
     if(opts.before===id)return {s,events};
     assert.equal(P.open(s,id),true,id);act(id,'visit');
     solve(id,opts.fail?'wrong':'');assert.equal(P.earned(s,id),false);act(id,'next');
     if(opts.fail){solve(id,'help');act(id,'next');solve(id,'wrong');act(id,'next');assert.equal(run(id).i,3)}
     solve(id,'');studied++;
     if(id==='capital15'){
       assert.equal(run(id).phase,'portfolio');assert.equal(P.ranks(s).title,'Master');assert.equal(P.earned(s,id),false);
       reject(id,'project',{value:{status:'defended'}});break;
     }
     assert.equal(P.earned(s,id),true,id);assert.equal(run(id).phase,'done');
     assert.equal(s.pages[id].evidence.at(-1).diagnostic,!!opts.diagnostic);
     if(opts.practice){
       const due=s.pages[id].due;act(id,'practice');solve(id,'');assert.equal(s.pages[id].due,due);
       time=due;act(id,'practice');solve(id,'');assert.equal(s.pages[id].review,1);
     }
   }
   if(c.id==='10'){
     assert(P.open(s,'prior'));assert(P.open(s,'matrix'));assert(!P.open(s,'units'));assert(!P.open(s,'mcmc'));
   }
   const rank={1:'Explorer',2:'Apprentice',3:'Practitioner',8:'Analyst',10:'Specialist',11:'Researcher',14:'Master'};
   if(rank[j+1])assert.equal(P.ranks(s).title,rank[j+1]);
 }
 assert.equal(Object.values(s.pages).filter(x=>x.earned).length,119);
 const doc={v:1,events,revision:1},raw=JSON.stringify(doc);
 assert.deepEqual(P.replay(JSON.parse(raw)),s);
 const records=new Map(),storage={getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)};
 const db=P.connect(storage);assert(db.restore(raw));assert(db.restore(raw));
 assert(!db.restore('{'));assert.deepEqual(db.state(),s);assert.deepEqual(P.connect(storage).state(),s);
 assert(!db.restore(JSON.stringify({...doc,events:[{type:'award',id:'cases'}]})));
 const stale=P.connect(storage);db.act({type:'region',value:'02'});assert(!stale.act({type:'region',value:'03'}));assert.match(stale.issue(),/Another tab/);
 const limited=P.connect({getItem:()=>null,setItem:()=>{throw Error('QuotaExceededError')}});assert(limited.restore(raw));assert.match(limited.issue(),/memory/);
 assert.equal(P.ranks(P.replay(JSON.parse(limited.export()))).title,'Master');
 if(!opts.quiet)console.log('PASS',opts,studied,'units',attempts,'assessments',events.length,'actions',raw.length,'chars. Scholar still requires defense.');
 return {s,events};
}
if(require.main===module){tour({original:true});tour();tour({fail:true});tour({diagnostic:true,practice:true});tour({current:true,fail:true,practice:true,diagnostic:true})}
module.exports=tour;
