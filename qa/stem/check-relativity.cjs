'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/relativity.js');
const missions=Object.values(PlanetLessons).filter(m=>m.id.startsWith('U02-P05-'));
const code=m=>10*Number(m.id[10])+(m.id.endsWith('CAP')?4:Number(m.id.at(-1)));
const answer=q=>q.options?q.options[q.answer]:q.number;
const numbers=s=>Array.from(s.replaceAll('−','-').matchAll(/-?\d+(?:\.\d+)?/g),m=>+m[0]);
const choices=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
const close=(a,b,eps=.000051)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
// Transform null coordinates using reciprocal rapidity factors.
// This is independent of evaluating the two textbook formulas term by term.
function boost(t,x,beta){
  const r=Math.sqrt((1-beta)/(1+beta)),p=(t+x)*r,m=(t-x)/r;
  return [(p+m)/2,(p-m)/2];
}
const interval=(t,x)=>(t+x)*(t-x);
const factor=beta=>Math.exp(-Math.atanh(beta));
const velocity=(emitted,received)=>-Math.tanh(Math.log(received/emitted));
const proper=(t,x)=>Math.sqrt(interval(t,x));
const guided={11:-3,12:10,13:-2,14:5,21:3,22:5,23:8,24:15,31:-3,32:4,33:-16,34:16,
 41:12,42:.5,43:60,44:.6,51:24,52:-.08,53:.8,54:20,61:40,62:57.6,63:.2,64:.25};
function solve(n,{scene:s,questions:q},rev){
 const [a,b,c,d,e,f]=numbers(s),key=j=>answer(q[j]);
 switch(n){
 case 11:return [rev?(b+c)-(a+c):a-c];
 case 12:return [rev?(a-b)/2:a+b];
 case 13:return [(a+b)/2-(rev?c:0)];
 case 14:return rev?[e-c-(b-a)]:[c-a,c-b];
 case 21:return [rev?b:c];
 case 22:return [rev?proper(a,b):Math.hypot(a,b)];
 case 23:return [rev?a+b:proper(a,b)];
 case 24:{
   if(!rev)return [proper(b,a),c-proper(b,a)];
   const t=Math.hypot(a,b);return [t,b/t];
 }
 case 31:{
   if(rev)return [a/b,proper(b,a)];
   const [t]=boost(0,a,b);assert.equal(key(1),t<0?'B':'A');return [t];
 }
 case 32:return rev?boost(b,c,-a):boost(a,b,c);
 case 33:
   if(rev)return [c];
   assert.equal(key(1),a>b?'Timelike':a===b?'Lightlike':'Spacelike');
   return [interval(a,b)];
 case 34:{
   const [t,x]=boost(a,b,c);
   close(interval(t,x),interval(a,b),1e-7);
   if(rev)return [t,interval(a,b)];
   assert.equal(key(2).startsWith('Yes'),Math.hypot(t-d,x-e)<1e-8);
   return [interval(a,b),interval(d,e)];
 }
 case 41:return rev?[2*a]:[proper(a,b),a-proper(a,b)];
 case 42:return [rev?(a*c-2*b)/c:a/b];
 case 43:return [rev?Math.sqrt(a*b):a*factor(b)];
 case 44:return [velocity(a,c),b*c/a-(rev?d:0)];
 case 51:return [rev?b/a:a*b];
 case 52:return [rev?(c-b)/a:a*b];
 case 53:return [rev?b*c*a*a:b+c*a*a];
 case 54:return rev?[b/a]:[50*a*b*b,0];
 case 61:return [b*(1-a)**(rev?-.5:.5)];
 case 62:return [a*b/c];
 case 63:return [rev?a*b/2:2e3*a/(b*1000)];
 case 64:{
   if(rev){
     const ticks=Math.floor(Math.round(c*1000)/Math.round((b-a)*1000));
     return [ticks];
   }
   const exact=e*Math.sqrt(1-a),linear=e*(1-a/d),err=Math.abs(linear-exact);
   assert.equal(key(2),err<=f+1e-9?'Yes':'No');
   return [exact,err];
 }
 default:throw Error(n);
 }
}
test('Recalculate all 8,640 displayed relativity cases and six-decimal grading',()=>{
 let count=0;
 for(const m of missions){
   assert.equal(answer(m.guide[0]),guided[code(m)]);
   for(const stage of ['transfer','advanced'])for(let i=0;i<180;i++){
     const p=m[stage](i),actual=p.questions.filter(q=>!q.options);
     const expected=solve(code(m),p,stage==='advanced');
     assert.equal(actual.length,expected.length);
     actual.forEach((q,j)=>{
       close(q.number,expected[j],1e-7);
       assert(R.grade(q,expected[j].toFixed(6)),m.id+' '+p.scene+' '+expected[j]+' vs '+q.number);
     });
     count++;
   }
 }
 assert.equal(count,8640);
});
test('Instrument readouts preserve travel times, boost invariants, energies and propagation limits',()=>{
 let count=0;
 for(const m of missions)for(const v of choices(m)){
   const r=m.experiment(v).rows;
   const [a,b,c,d,e,f,g]=r.map(([,val])=>Number(String(val).replaceAll('−','-').replaceAll(',','')));
   switch(code(m)){
     case 11:close(c,a-b);break;
     case 12:close(d,a*b+c);break;
     case 13:close(e,(a+b)/2-d);break;
     case 14:close(e,a+c);close(f,b+d);break;
     case 21:close(f,1);close(d,e);close(d,boost(b,c,a)[0]);break;
     case 22:close(c,Math.hypot(b,d));break;
     case 23:case 24:close(d,proper(b,c));break;
     case 31:case 32:case 33:case 34:{
       const [u,y]=boost(b,c,a);close(d,u);close(e,y);
       close(f,interval(b,c));close(g,interval(u,y));break;
     }
     case 41:close(d,proper(b,c));close(e,b-d);break;
     case 42:close(c,90*a+b);close(d,c/90);break;
     case 43:close(c,b*factor(a));close(d,factor(a));break;
     case 44:close(c,velocity(120,a));close(d,velocity(180,b));break;
     case 51:close(d,b*c);break;
     case 52:close(c,a*b);close(d,b+c/2);close(e,0);break;
     case 53:close(d,a*c*c);close(e,2*a*b*b);close(f,0);break;
     case 54:close(c,50*b*b*d);close(e,0);break;
     case 61:close(c,b*Math.sqrt(1-a));close(e,1/d);break;
     case 62:close(d,a*c/b);close(e,a/b);break;
     case 63:close(c,2e3*a/b);close(d,a/b);break;
     case 64:close(c,b*Math.sqrt(1-a));close(d,b*(1-a*.5));close(e,d-c);break;
     default:throw Error(m.id);
   }
   count++;
 }
 assert(count>200);
});
test('All 24 journals admit guided completion, transfer, subsequent defense and replay',()=>{
  let raw=null;
  const fake={getItem:()=>raw,setItem:(_,value)=>{raw=value}};
  const db=R.open(fake,PlanetLessons);
  assert.equal(missions.length,24);
  for(const m of missions){
    const act=e=>assert(db.act(m,e),m.id+' '+JSON.stringify(e));
    const check=()=>act({type:'check',answers:R.task(m,db.page(m)).questions.map(q=>q.options?q.answer:String(q.number))});
    act({type:'predict',idea:1,reason:0,confidence:1});
    for(const trial of m.trials){
      for(const [id,value] of Object.entries(trial.values))if(db.page(m).values[id]!==value)act({type:'set',id,value});
      act({type:'pin'});
    }
    assert(R.ready(m,db.page(m)),m.id);
    act({type:'guide'});check();act({type:'next'});check();act({type:'practice'});check();
    assert.equal(db.page(m).recalls,1);
  }
  const reload=R.open(fake,PlanetLessons);
  assert(!reload.locked());
  for(const m of missions)assert.deepEqual(reload.page(m),db.page(m));
});
