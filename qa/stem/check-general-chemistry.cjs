'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/general-chemistry.js');
const missions=Object.values(PlanetLessons).filter(m=>m.id.startsWith('U03-P01-'));
const code=m=>10*Number(m.id[10])+(m.id.endsWith('CAP')?4:Number(m.id.at(-1)));
const answer=q=>q.options?q.options[q.answer]:q.number;
const numbers=s=>Array.from(s.replaceAll('−','-').matchAll(/-?\d+(?:\.\d+)?/g),m=>+m[0]);
const choices=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
const close=(a,b,eps=.000051)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);

const element=z=>['Carbon','Nitrogen','Oxygen'][z-6];
const shape=atoms=>['Bent','Trigonal pyramidal','Tetrahedral'][atoms-2];
const hydronium=(pH,mL)=>10**(-pH)*mL*1e6;
const resultant=(u,v,d)=>Math.hypot(u+v*Math.cos(d*Math.PI/180),v*Math.sin(d*Math.PI/180));
const guided={11:8,12:10,13:6,14:0,21:6,22:7,23:-1.02,24:9,31:6,32:6,33:4,34:2,41:6,42:4,43:4,44:2,51:4,52:5,53:100,54:6,61:-20,62:4.5,63:0,64:5};
function solve(n,{scene:s,questions:q},rev){
 const ns=numbers(s),[a,b,c,d,e,f,g]=ns;
 const pick=(j,v)=>assert.equal(answer(q[j]),v,s);
 switch(n){
 case 11:if(!rev)pick(1,'Liquid');return [rev?a/2:a];
 case 12:if(!rev)pick(1,b?'A mixture':'One compound');return [rev?a/2:a+2*b];
 case 13:return [rev?a/2:2*a];
 case 14:{
   if(rev)return [(a-b)/2];
   const AB=s.includes(' AB molecules');
   pick(2,AB?'One compound':b?'A mixture':'One element');
   return AB?[a,a]:[2*a,b?2*b:0];
 }
 case 21:pick(1,element(rev?e/d:e));return rev?[e/d,d]:[d*e];
 case 22:return rev?[a-b,((a-b)*12+b*13)/a]:[a*(c-b)];
 case 23:if(!rev)pick(1,b>a?'Yes':'No');return [rev?(b-a)*c:b*c];
 case 24:{
   pick(0,element(rev?e/d:d));
   return [rev?f-e:e*f+g-(e+1)*d];
 }
 case 31:return [-a*b/c];
 case 32:return [rev?2*6*a:2*a*b];
 case 33:pick(1,shape(rev?b/a:4-b));return [4*a-(rev?b:a*b)];
 case 34:if(!rev)pick(1,a===b?'Nonpolar':'Polar');return [rev?resultant(a,a,b):resultant(a,b,180)];
 case 41:return [rev?a+2*b:3*a];
 case 42:return [rev?2*a-c:Math.min(2*a,2*b)];
 case 43:if(!rev)pick(1,b<c?'A₂':'B₂');return [rev?Math.min(Math.floor(b/a),c):a*Math.min(b,c)];
 case 44:{
   if(rev)return [d+c/b,1+c*a/b];
   const events=Math.min(Math.floor(c/a),d);
   assert.equal(c-a*events,1);assert.equal(d-events,2);
   pick(2,'One A₂ and two B₂');return [events*b,2*a*events+2];
 }
 case 51:return [rev?a*c/b+d*f/e:100*a/b];
 case 52:return rev?[a/4,100*(a-a/4)/c]:[a/2];
 case 53:if(rev){close(hydronium(a,b),hydronium(c,d));pick(1,'The amounts match.');return [hydronium(a,b)];}
   return [d-b,hydronium(b,c)];
 case 54:return rev?[2*d-b,a-c]:[(b+c)/2,a/2,100*a/(b+c)];
 case 61:if(!rev)pick(2,c>a?'Endothermic':'Exothermic');return rev?[b-c-a]:[c-a,b-a];
 case 62:return [rev?a/2-a/4:(a-b)/c];
 case 63:return [rev?a/(b+1):c*a/b];
 case 64:{
   if(rev)return [b+b-a-a];
   pick(2,s.includes('only B')?'B to A':'A to B');return [(a+a+b)/2,b*.5*.5];
 }
 default:throw Error(n);
 }
}
test('Independent balances and decisions for all 8,640 General Chemistry cases',()=>{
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
test('Conservation, geometry and measured quantities on all 225 workshop settings',()=>{
 let count=0;
 for(const m of missions)for(const v of choices(m)){
   const r=m.experiment(v).rows.map(x=>String(x[1]));
   const [a,b,c,d,e,f,g]=r.map(x=>+x.replaceAll('−','-'));
   switch(code(m)){
     case 11:close(b,4+2*v.population);assert.equal(r[3],v.phase?'No':'Yes');break;
     case 12:close(e,2*(a+b));close(d,Number(a>0)+Number(b>0));break;
     case 13:close(a,b+2*c);close(a,b+2*d);break;
     case 14:close(a+b,4*(1+v.copies));break;
     case 21:assert.equal(r[0],element(d));close(e,b-c);break;
     case 22:close(e,b*(1-d/100)+c*d/100);break;
     case 23:close(d,c*({Li:5.39,Be:9.32,N:14.53})[r[0]]);close(e,c*({Be:9.32,B:8.30,O:13.62})[r[1]]);close(f,e-d);break;
     case 24:numbers(r[3]).forEach((x,j)=>close(x,b+numbers(r[2])[j]));break;
     case 31:close(c,a-b);assert.equal(r[3],a===b?'Yes':'No');break;
     case 32:close(d,2*c);close(d+4*e,[2,12,10][v.bond]);break;
     case 33:close(b+c,4);assert.equal(r[4],shape(b));break;
     case 34:close(d,resultant(b,c,a));assert.equal(r[4],d?'Polar':'Nonpolar');break;
     case 41:close(e,c+d);close(e,b*[2,2,3][v.formula]);break;
     case 42:assert.equal(r[4],2*a===b?'Yes':'No');break;
     case 43:close(c+2*d,2*a);close(c+2*e,2*b);assert(d*e===0);break;
     case 44:close(2*c+2*d,2*a);close(c+2*e,2*b);close(f,2*a);close(g,2*b);assert(d<2||e<1);break;
     case 51:close(c,100*a/b);break;
     case 52:close(f,100*d/c);close(d+e,10);break;
     case 53:close(b,14-a);close(d,hydronium(a,c));break;
     case 54:close(b,100+a);close(d+e,12);close(f,1200/b);close(f,100*d/c);break;
     case 61:close(a-c,30);close(d-e,c);close(e,b-a);break;
     case 62:close(c,a*.5**b);close(d,(a-c)/b);break;
     case 63:close(d,a*b);close(e,c);close(f,d-e);break;
     case 64:close(c+d,e);close(e,2*f);close(c-d,2*(v.pulse?-1:1)*.5**b);break;
     default:throw Error(m.id);
   }
   count++;
 }
 assert.equal(count,225);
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
