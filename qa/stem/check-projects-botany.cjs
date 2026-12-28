/* Recover each answer from the words visible on the research sheet. */
'use strict';
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/projects');
const read=s=>(s.match(/\d+/g)||[]).map(Number);
let graded=0,settings=0,frames=0;
const alphabet='ABCD';
const records=['Root','Stem','Leaf'];
const organ=s=>records.find((v,i)=>[/hairs|star of xylem|endodermal/,/node on|separate bundles|pith/,/thin blade|palisade|spongy/][i].test(s));
const feats=s=>[/hairs|node on|thin blade/,/star of xylem|bundles|palisade/,/endodermal|pith|spongy/].findIndex(re=>re.test(s));
const fNames=['Nodes','Edge','Veins'],traits=[['Paired','Alternate'],['Smooth','Toothed'],['Parallel','Netted']];
for(let j=1;j<=5;j++){
 const p=PlanetLessons['U05-P0'+j+'-PROJECT'];
 const index=new Set();
 for(const phase of ['transfer','advanced']){
   const adv=phase==='advanced',variety=new Set();
   let prev='';
   for(let round=0;round<256;round++){
     const {scene:s,questions:q}=p[phase](round);
     A.ok(!index.has(s),s);index.add(s);
     A.equal(q.length,6);
     const choices=[];
     const check=(n,value)=>{
       const part=q[n];
       if(typeof value==='number'){
         A.equal(R.grade(part,String(value)),true,part.ask+' '+s);
         A.equal(R.grade(part,String(value+1)),false);
         A.equal(R.grade(part,''),null);
         choices.push(value);
       }else{
         const options=part.options;
         A.equal(new Set(options).size,3);
         const yes=options.filter(t=>value instanceof RegExp?value.test(t):typeof value==='string'?t===value:value(t));
         A.equal(yes.length,1,s+' '+part.ask+' '+options.join('|'));
         for(const [k,opt] of options.entries())A.equal(R.grade(part,k),opt===yes[0],s+' '+part.ask);
         choices.push(yes[0]);
       }
       graded++;
     };
     if(j===1){
       const [,first,second,old,replacement]=s.match(/Plate A shows (.+?)\. Plate B shows (.+?)\. A draft.*?“(.+?)” with “(.+?)”/);
       const a=first.split(', '),b=second.split(', ');
       A.ok(a.includes(old)&&b.includes(replacement));
       for(const row of [a,b]){
         A.equal(new Set(row.map(organ)).size,1);
         A.equal(new Set(row.map(feats)).size,3);
       }
       check(0,organ(a[0]));
       const mode=/parent landmark/.test(q[1].ask)?0:/palisade/.test(q[1].ask)?1:2;
       check(1,a.find(t=>feats(t)===mode));check(2,organ(b[0]));
       check(3,replacement);check(4,a[read(q[4].ask)[0]-1]);check(5,/^The original records/);
     }else if(j===2){
       const [a,b,demand,light,old,screen,min,time]=read(s);
       let balance=old;
       for(let day=0;day<time;day++)if(a+screen<demand)balance+=demand-a-screen;
       check(0,a>b?'Amber':'Cobalt');check(1,'Demand');check(2,balance-(adv?old:0));
       check(3,light===screen+min?/^Exactly/:light>screen+min?/^Above/:/^Below/);
       check(4,/^The same starting/);
       check(5,(light>=screen+min)===/satisfy/.test(q[5].ask)?'Yes':'No');
     }else if(j===3){
       const matrix=Array.from(s.matchAll(/([A-Z][a-z]+) ([PA][ST][PN])\b/g),m=>m.slice(1));
       A.equal(matrix.length,8);A.equal(new Set(matrix.map(r=>r[1])).size,8);
       const [,claim,obs,start,hidden]=s.match(/claims (\w+) for ([?A-Z]{3})\..*?Start with (\w+).*hidden state is (\w+)\./);
       const k=obs.indexOf('?'),first=fNames.map(x=>x.toLowerCase()).indexOf(start);
       const pair=matrix.filter(([,code])=>new RegExp(obs.replace('?','.')).test(code));
       A.equal(pair.length,2);
       const code=obs.replace('?',hidden[0].toUpperCase());
       check(0,fNames[k]);check(1,traits[first].find(x=>x[0]===obs[first]));
       check(2,t=>pair.every(([n])=>t.split(' and ').includes(n)));
       check(3,pair.some(([n])=>n===claim)?/^Possible/:/^Contradicted/);
       check(4,code);check(5,pair.find(x=>x[1]===code)[0]);
     }else if(j===4){
       const [a,b,c,d,w,h,e,g]=read(s);
       const days=Array.from({length:b-a+1},(_,i)=>i+a).filter(t=>c<=t&&t<=d);
       check(0,days.length);check(1,/in rainy weather/.test(s)?'Rainy only':'Clear only');
       check(2,adv?e/g:w/h);check(3,w*g===e*h?'Tie':w*g>e*h?'West':'East');
       check(4,/^Keep the extra/);check(5,adv?/^No\./:/^The records show/);
     }else{
       const vector=read(s),extra=vector.pop();
       A.equal(vector.length,8);A.ok(vector.every(n=>n>=0&&n<=6));
       const moved=alphabet.indexOf(s.match(/at ([ABCD])\./)[1]);
       const names=['A + B','B + C','C + D'];
       const results=Array.from({length:2},(_,add)=>names.map((_,k)=>{
         const v=vector.slice();v[2*moved]+=add*extra;A.ok(v[2*moved]<=6);
         const [a,b,c,d]=v.slice(k*2,k*2+4);return Math.min(a+c,b+d);
       }));
       const plans=results.map(arr=>names[arr.indexOf(Math.max(...arr))]);
       check(0,n=>!names.includes(n));
       check(1,results[0][names.findIndex(t=>q[1].ask.includes(t))]);
       check(2,plans[0]);check(3,plans[1]);check(4,/^Keep the fixed/);
       check(5,plans[0]===plans[1]?/^The original choice/:/^The proposed misses/);
     }
     const key=JSON.stringify(choices);A.notEqual(key,prev);variety.add(key);prev=key;
   }
   A.ok(variety.size>=60,p.id+' '+phase);
 }
 function run(i,v){
   if(i<p.controls.length){
     const field=p.controls[i];
     field.options.forEach((_,k)=>run(i+1,{...v,[field.id]:k}));return;
   }
   const data=p.experiment(v),z=data.model;A.ok(data.ready);
   if(j===1){
     A.equal(z.hits,[2,0,1][v.plate]===v.compare?v.window+1:0);
   }else if(j===2){
     const rate=9-(v.tick?[0,2,5][v.shade]:0),flow=[8,5,10][v.bay];
     A.equal(z.demand,rate);A.equal(z.incoming,rate+4);
     A.equal(z.balance,3+Math.max(0,v.tick-1)*(rate-Math.min(rate,flow)));
   }else if(j===3){
     const codes=['PSP','ASP','PTP','ATP','PSN','ASN','PTN','ATN'];
     const specimen=[2,5,4,7][v.sample];
     const sort=[0,1,2].map(n=>(v.key+n)%3).slice(0,v.step);
     A.deepEqual(z.keep,codes.flatMap((code,k)=>sort.every(b=>code[b]===codes[specimen][b])?[k]:[]));
   }else if(j===4){
     const h=[[4,1,5],[2,4,6],[0,2,2]][v.plot][v.weather];
     const n=[[16,2,18],[10,4,14],[0,2,2]][v.plot][v.weather];
     A.equal(z.days,[4,5,2][v.plot]);A.equal(z.h,h);A.equal(z.v,n);
     if(h)A.ok(Math.abs(+z.rate-n/h)<.001);else A.equal(z.rate,'Unknown');
   }else{
     A.deepEqual(z.pair,[[9,6],[7,10],[6+v.extra,11]][v.plan]);
   }
   const draw=p.draw({mode:'experiment',time:16,values:v,data,motion:true});
   A.doesNotMatch(draw,/NaN|undefined|Infinity/);settings++;
 }
 run(0,{});
 for(let t=0;t<=16;t+=.25){
   A.doesNotMatch(p.draw({mode:'intro',time:t,values:{},motion:true}),/NaN|undefined|Infinity/);frames++;
 }
}
console.log('PASS Botany',graded,'response checks,',settings,'settings and',frames,'frames');
