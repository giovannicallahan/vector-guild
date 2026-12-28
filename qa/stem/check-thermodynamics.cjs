'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/thermodynamics.js');
const missions=Object.values(PlanetLessons).filter(m=>m.id.startsWith('U02-P02-'));
const code=m=>10*Number(m.id[10])+(m.id.endsWith('CAP')?4:Number(m.id.at(-1)));
const answer=q=>q.options?q.options[q.answer]:q.number;
const numbers=s=>Array.from(s.matchAll(/\d+(?:\.\d+)?/g),m=>+m[0]);
const choices=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
const close=(a,b,eps=.000051)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);
const guided={11:3,12:50,13:5,14:60,21:20,22:240,23:.5,24:'Gas only.',31:249.42,32:.5,33:'Liquid.',34:.8,
 41:20,42:200,43:100,44:200,51:1,52:160,53:50,54:200,61:6,62:50,63:4,64:16};
function independent(id,scene,questions,rev){
 const [a,b,c,d,e,f]=numbers(scene);
 const key=answer(questions[1]);
 switch(id){
 case 11:return rev?[a/(b*c),a/c]:[a*b];
 case 12:return [rev?a*Math.log2(b/6):(a+b)/2];
 case 13:return [rev?(d/c-b)/a:b/(2*a)];
 case 14:return [rev?a*(b-d)/(d-c):(c*a+b)/(c+1)];
 case 21:return rev?[c/(a+b),a*c/(a+b)]:[a*b*d/c];
 case 22:return [rev?a*b/(60*c*d):10*a*b];
 case 23:return [rev?a*b/c:(c/b)**4];
 case 24:return rev?[2*(b-c),2*c-b]:[b-a,2*a-b];
 case 31:return rev?[b*d/c,a*(1-c/d)]:[a*b/c];
 case 32:return rev?[c/a-b*e-d*f,a*d*f]:[c/b];
 case 33:{
   if(rev){
     const k=(c-a)/(d-b);
     return [k,b+(e-a)/k];
   }
   const boiling=a+b*(d-c);
   assert.equal(key,Math.abs(e-boiling)<=f?'Boiling boundary':e>boiling?'Vapor':'Liquid');
   return [boiling];
 }
 case 34:return rev?[d*a*b,d*(.5-a*b/c)]:[a*b*c,(e-a*b*c)/d];
 case 41:return [rev?b-a:a+b];
 case 42:return rev?[a*(b+c)/2,a*(d-(b+c)/2)]:[(a-b)*c];
 case 43:return rev?[a*b-c,b-c/a]:[a+b,c*(a+b)];
 case 44:return rev?[a*b*(1+c),d-a*b*(1+c)]:[a+b,b+c];
 case 51:return rev?[c/d-a/b]:[b/a,b/c-b/a];
 case 52:
   if(!rev)assert.match(scene,/only input is heat|heat input|absorbs heat/i);
   return rev?[a*b]:[a+b,a/(a+b)*100];
 case 53:return rev?[c*(b/a-1),a/(b-a)]:[a*c/b,a*(1-c/b)];
 case 54:{
   if(rev)return [b*c/(b-a)];
   const sigma=(c-d)/b-c/a;
   assert.equal(key,Math.abs(sigma)<1e-9?'At the reversible limit.':sigma>0?'Below the bound.':'Above the bound.');
   return [c-d];
 }
 case 61:{
   const pairs=Array.from({length:a},(_,i)=>i).reduce((s,n)=>s+n,0);
   return [rev?pairs/a:pairs];
 }
 case 62:{
   const w=Math.exp(-(rev?Math.log(a):Math.log(b)));
   return rev?[b/w]:[a*w,100*a*w/(1+a*w)];
 }
 case 63:return rev?[a*(c/b)**2,c/b]:[a*b,Math.sqrt(a*b*(1-b))];
 case 64:{
   if(!rev){const mean=d*b/(a*c+b);return [mean,e-mean];}
   const upper=b*c/d,p=upper/(a+upper),sd=Math.sqrt(e*p*(1-p));
   return [sd,(f-e*p)/sd];
 }
 default:throw Error(id);
 }
}
test('Recompute 4,800 displayed thermal cases, including the explicitly permitted rounded responses',()=>{
 for(const m of missions){
   assert.equal(answer(m.guide[0]),guided[code(m)]);
   for(const stage of ['transfer','advanced'])for(let i=0;i<100;i++){
     const p=m[stage](i),actual=p.questions.filter(q=>!q.options);
     const expected=independent(code(m),p.scene,p.questions,stage==='advanced');
     assert.equal(actual.length,expected.length);
     actual.forEach((q,j)=>{
       close(q.number,expected[j],1e-8);
       const digits=/0\.01|two decimals/.test(q.ask)?2:/0\.001/.test(q.ask)?3:8;
       const given=(Math.round((expected[j]+1e-9)*10**digits)/10**digits).toString();
       assert(R.grade(q,given),m.id+' '+p.scene+' '+given+' vs '+q.number);
     });
   }
 }
});
test('Exercise every workshop and compare measured quantities with independent balances',()=>{
 const sigma=5.670374419e-8;
 let T=400;
 // Independent midpoint integration with 0.01 s steps.
 const derivative=x=>-sigma*(x**4-300**4)/2000;
 for(let i=0;i<30000;i++)T+=.01*derivative(T+.005*derivative(T));
 let count=0;
 for(const m of missions)for(const values of choices(m)){
   const [a,b]=m.controls.map(c=>Number(c.options[values[c.id]]));
   const {model:r,rows}=m.experiment(values),read=j=>parseFloat(rows[j][1].replace('−','-').replaceAll(',',''));
   switch(code(m)){
     case 11:close(read(2),1.5*8.314*b*a);break;
     case 12:close(read(0)+read(1),100,.00011);break;
     case 13:close(read(2),2000/(a*b));break;
     case 14:close(read(0),(a*80+b*20)/(a+b));close(read(1)+read(2),0);break;
     case 21:close(read(2),40*100*(b/10000)/(a/100));break;
     case 22:close(read(2),.2*a*(b-20));break;
     case 23:close(read(2),b*sigma*(a**4-300**4));break;
     case 24:close(read(2),values.a===2?T:300+100*Math.exp(-.3*(values.a?[2,4,0][values.b]:2)));break;
     case 31:close(read(2),a*8.314/b);break;
     case 32:close(read(2),Math.max(0,Math.min(b,(a-40*b)/100)));break;
     case 33:close(read(1),375+.25*b);break;
     case 34:close(read(4),Math.max(0,Math.min(1,(a-4*(375+.25*b-350))/500)));break;
     case 41:close(read(2),a-b);break;
     case 42:close(read(4),1.5*(read(0)*read(1)-400)+read(2));break;
     case 43:close(read(4),a*(b+20)+read(3));break;
     case 44:close(read(4),b-read(2)-read(1));break;
     case 51:close(read(2),b*(1/300-1/a));break;
     case 52:close(read(3),(a-100)*b);close(read(1)-read(2),read(3));break;
     case 53:close(read(3),3000*b/a);break;
     case 54:close(read(4),(1000-b)/a-1000/600);break;
     case 61:{
       const states=Array.from({length:2**a},(_,k)=>k.toString(2)).filter(bits=>bits.replaceAll('0','').length===b);
       assert.equal(read(2),states.length);break;
     }
     case 62:close(read(3),100*b/(2**(values.a+1)+b));break;
     case 63:close(read(3),100*Math.sqrt(b*(1-b)/a));break;
     case 64:{
       const p=1/(3+values.b),obs=r.bits.filter(Boolean).length;
       close(read(1),a*p);close(read(5),(obs-a*p)/Math.sqrt(a*p*(1-p)));break;
     }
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
