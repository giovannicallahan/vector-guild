/* Derive answers from the visible brief and toy rules. Never consult the
   supplied answer index to select a response. */
'use strict';
const A=require('node:assert/strict'),R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/projects.js');
const project=k=>PlanetLessons['U04-P0'+k+'-PROJECT'];
let checks=0,models=0,reports=0;
function count(a,b){
 let mixed=0,double=0;
 for(const x of a)for(const y of b){
   if(x!==y)mixed++;
   else if(y==='S')double++;
 }
 return [mixed,double];
}
for(const k of [2,5,6]){
 const m=project(k),seen=new Set();
 for(const stage of ['advanced','transfer']){
  const results=new Set();
  for(let j=0;j<256;j++){
   const {scene:s,questions}=m[stage](j),adv=stage==='advanced',n=s.match(/\d+/g).map(Number);
   A.equal(questions.length,6);A.ok(!seen.has(s));seen.add(s);reports++;
   function solve(index,expect){
     const q=questions[index];
     if(expect instanceof RegExp){
       const matches=q.options.map(x=>expect.test(x));
       A.equal(matches.filter(Boolean).length,1,q.ask+' '+q.options);
       matches.forEach((v,i)=>A.equal(R.grade(q,i),v,s+' '+q.ask));
       if(index===5)results.add(q.options[matches.indexOf(true)]);
     }else{
       A.equal(R.grade(q,String(expect)),true,s+' '+q.ask);
       A.equal(R.grade(q,String(expect+1)),false);
     }
     checks++;
   }
   if(k===2){
     const [,left,right]=s.match(/parents ([Sn]{2}) and ([Sn]{2})/);
     const [singles,both]=count(left,right);
     solve(0,/^One-S shells/);solve(1,/^The entries count/);solve(2,25*(adv?singles:singles+both));
     const [,state,pair]=questions[3].ask.match(/a (plain|banded) ([Sn]{2}) shell/);
     const yes=state==='banded',rejectA=pair.includes('S')!==yes,rejectB=(pair==='SS')!==yes;
     solve(3,rejectA&&rejectB?/^Both rules fail/:rejectA?/^Only A fails/:rejectB?/^Only B fails/:/^Neither rule fails/);solve(4,/^The complete table/);
     const [plain,marked,total,bands]=n;A.ok(plain>0&&marked>0&&bands<=total);
     solve(5,total===0?/^Both rules/:bands===0?/^B alone/:bands===total?/^A alone/:/^Neither/);
   }else if(k===5){
     const [slice,center,r]=n;
     const overlap=r*r-(slice-center)**2;
     solve(0,s.includes('height coordinate')?/^Transverse/:s.includes('left position')?/^Sagittal/:/^Frontal/);
     solve(1,s.includes('neuron')?/^Carries/:s.includes('muscle')?/^Shortens/:/^Forms a lining/);
     solve(2,overlap<0?/^No contact/:overlap===0?/^Point contact/:overlap===r*r?/^Full central/:/^Smaller circle/);
     solve(3,/^The actual rate/);solve(4,/^Reference orientation/);
     solve(5,s.includes('starts above')?/^Increase heat/:/^Decrease heat/);
   }else{
     const [a,events,effort,c,d,err,autumn,cut]=n;
     const b=events*10/effort,net=(b-d)-(a-c),lower=net-err;
     A.ok(Number.isInteger(b));
     solve(0,/^Passage rate/);solve(1,new RegExp('^'+b+' per ten nights$'));solve(2,adv?lower:net);
     solve(3,/^Improved visibility/);solve(4,/^Repeat matched/);
     solve(5,Math.min(lower,autumn)>cut?/^Both qualify/:Math.max(lower,autumn)<=cut?/^Neither season/:/^One season/);
   }
  }
  A.equal(results.size,k===2?4:k===5?2:3);
 }
 const all=m.controls.reduce((states,c)=>states.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
 for(const v of all){
   const {rows,model:a}=m.experiment(v);models++;
   if(k===2){
     const [l,r]=m.controls.map(c=>c.options[v[c.id]]),[mixed,both]=count(l,r);
     A.equal(a.marked,both+(!v.rule?mixed:0));
     A.equal(rows[1][1],String(25*a.marked)+'%');
   }else if(k===5){
     const diff=Math.abs([4,1,2][v.plane]-v.offset);
     A.equal(a.hits,diff<=2);
     A.ok(Math.abs(a.width**2-Math.max(0,4-diff*diff))<1e-8);
   }else{
     const [a0,b0,c0,d0]=a.rates;
     const realAfter=Number(rows[0][1].split(' ')[0])/(1+v.effort);
     A.equal(realAfter,b0);A.equal(a.change,(realAfter-d0)-(a0-c0));
     A.equal(rows[4][1],String(a.change-[1,2,4][v.margin]));
     A.equal(rows[5][1],Number(rows[4][1])>4?'Qualifies':'Keep observing');
   }
 }
}
console.log({reports,checks,models});
