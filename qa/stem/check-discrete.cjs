'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/discrete-mathematics.js');
const lessons=Object.values(PlanetLessons).filter(m=>m.id.startsWith('U01-P09-'));
const routes=lessons.filter(m=>m.id.includes('-C05-'));
const numbers=s=>[...s.matchAll(/\d+/g)].map(m=>+m[0]);
const key=q=>q.options?q.options[q.answer]:q.number;
const trios=n=>Array.from({length:n},(_,j)=>j);
const options=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
const unique=s=>new Set(s).size===s.length;
function paths(weights){
  // All-pairs shortest costs. Separately enumerate candidate trails including
  // every ordered subset of the four intermediate vertices without repeats.
  const nodes='ABCDEF';
  const cost=(a,b)=>a===b?0:weights[a+b]??weights[b+a]??Infinity;
  const d=trios(6).map(a=>trios(6).map(b=>cost(nodes[a],nodes[b])));
  for(let k=0;k<6;k++)for(let i=0;i<6;i++)for(let j=0;j<6;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);
  const paths=[];
  for(let len=0;len<=4;len++)for(let j=0;j<4**len;j++){
    const middle=trios(len).map(i=>'BCEF'[Math.floor(j/4**i)%4]).join('');
    if(!unique(middle))continue;
    const route='A'+middle+'D';
    const sum=[...route.slice(1)].reduce((s,c,i)=>s+cost(route[i],c),0);
    if(Number.isFinite(sum))paths.push(route+' at '+sum);
  }
  return {count:d[0].filter(Number.isFinite).length,min:Number.isFinite(d[0][3])?d[0][3]:'No route',paths:paths.sort()};
}
test('Rebuild all 27 networks, routes, failed links, costs, connectivity and trees',()=>{
  assert.equal(routes.length,4);
  for(const j of [0,1,3]){
    const m=routes[j];
    for(const v of options(m)){
      const [a,b]=Object.values(v);
      const live=Object.fromEntries(m.experiment(v).rows);
      const lower=j===3?3+a:3;
      const weights={AB:2,BC:2,CD:2,DE:lower,EF:lower};
      if(a||j===3)weights.FA=lower;
      if(j!==3&&a===2)weights.BD=1;
      const outage={0:['None','AB','CD'],1:['None','BC','DE'],3:['None','BC','EF']}[j][b];
      const remaining=Object.fromEntries(Object.entries(weights).filter(([s])=>s!==outage));
      const observed=Object.fromEntries(live['Operating links'].split(', ').map(e=>e.split(' ')).map(([k,v])=>[k,+v]));
      assert.deepEqual(observed,remaining);
      const {count,min,paths:expect}=paths(remaining);
      assert.equal(live.Outage,outage);
      assert.equal(live['Reachable from A'],count);
      assert.equal(live['Least cost'],min);
      assert.deepEqual(live['Simple paths A to D']==='None'?[]:live['Simple paths A to D'].split(', ').sort(),expect);
      if(j===1){
        assert.equal(live['Edge count'],Object.keys(remaining).length);
        assert.equal(live.Tree,count===6&&Object.keys(remaining).length===5?'Yes':'No');
      }
    }
  }
});
test('Three simple cycles in the chorded ring, two independent',()=>{
  const m=routes[1],layout=m.experiment({plan:2,failed:0});
  const labels=layout.rows[0][1].split(', ').map(e=>e.slice(0,2));
  const cycles=['ABCDEF','ABDEF','BCD'];
  for(const cycle of cycles){
    const walk=cycle+cycle[0];
    for(let k=1;k<walk.length;k++){
      const e=walk.slice(k-1,k+1);
      assert(labels.includes(e)||labels.includes(e[1]+e[0]));
    }
  }
  assert.equal(labels.length-6+1,2);
  assert.doesNotMatch(m.controls[0].options[2],/^two cycles$/i);
  assert.match(routes[0].experiment({network:0,loss:0}).note,/no stop twice|no repeated|no vertex|no .*repeats|at most once/i);
});
test('Every one of nine matchings attains its independently enumerated maximum',()=>{
  const m=routes[2];
  const sets=['1A 2A 3B 3C','1A 1C 2A 2B 3B 3C','1A 1B 1C 2A 2B 2C 3A 3B 3C'];
  const fits=edges=>unique(edges.map(e=>e[0]))&&unique(edges.map(e=>e[1]));
  for(const v of options(m)){
    const edges=sets[v.links].split(' ').filter(e=>e[1]!=='-BC'[v.blocked]);
    const live=Object.fromEntries(m.experiment(v).rows),chosen=live.Chosen.split(', ');
    assert.deepEqual(live['Available pairs'].split(', ').sort(),edges.sort());
    assert(chosen.every(e=>edges.includes(e))&&fits(chosen));
    const best=Math.max(...trios(1<<edges.length).map(mask=>edges.filter((_,k)=>mask&(1<<k))).filter(fits).map(set=>set.length));
    assert.equal(chosen.length,best);assert.equal(live.Maximum,best);
  }
});
function expected(m,p,rev){
 const ns=numbers(p.scene),[a,b,c]=ns;
 switch(m.id.slice(-7)){
 case 'C01-CAP':return rev?[a+1]:[c,b+1-c];
 case 'C02-CAP':{
   const tags=trios(rev?a:a+b).map(j=>Number(j<(rev?b:a)));
   const count=tags.reduce((s,t)=>s+tags.filter(v=>v===t).length,0);
   const splitCost=tags.length**2-count;
   return rev?[splitCost,count]:[count,splitCost];
 }
 case 'C03-CAP':{
   const n=ns.at(-1),total=trios(n).reduce((v,j)=>v+(j+1)*(rev?2:1),a);
   return [total,rev?total-n*(n+1):n+1];
 }
 case 'C04-CAP':{
   const unordered=trios(a).reduce((n,j)=>n+j,0);
   return rev?[unordered*(a-2)]:[unordered+b,b];
 }
 case 'C05-T01':return rev?[2+(a-1)+(b-1)]:[b,a+b];
 case 'C05-T02':return rev?[a-b,b-1]:[a-2,2];
 case 'C05-T03':return rev?[1,a-1]:[a-b+c];
 case 'C05-CAP':return rev?[Math.min(a,b)+c,Math.max(a,b)+c]:[Math.max(a,b),Math.abs(b-a)];
 case 'C06-CAP':{
   if(rev)return [trios(a).reduce((v,j)=>v+a-j,0),a];
   let left=a,passes=0;
   while(left>0){left-=Math.min(left,b);passes++}
   return [passes,a-passes];
 }
 default:throw Error(m.id);
 }
}
test('Check the six capitals and all three graph cities from 1,800 displayed cases',()=>{
  for(const m of lessons.filter(m=>m.id.endsWith('CAP')||routes.includes(m))){
    for(const stage of ['transfer','advanced'])for(let i=0;i<100;i++){
      const p=m[stage](i);
      assert.deepEqual(p.questions.filter(q=>!q.options).map(key),expected(m,p,stage==='advanced'),m.id+' '+p.scene);
    }
  }
});
test('Discrete Mathematics journal replay includes supported retries and independent practice',()=>{
 assert.equal(lessons.length,24);
 let raw=null;
 const storage={getItem:()=>raw,setItem:(_,t)=>{raw=t}};
 const db=R.open(storage,PlanetLessons);
 for(const m of lessons){
   const act=e=>assert(db.act(m,e),m.id+JSON.stringify(e));
   const check=()=>act({type:'check',answers:R.task(m,db.page(m)).questions.map(q=>q.options?q.answer:String(q.number))});
   act({type:'predict',idea:0,reason:0,confidence:1});
   for(const t of m.trials)for(const [id,value] of Object.entries(t.values))if(db.page(m).values[id]!==value)act({type:'set',id,value});
   assert(R.ready(m,db.page(m)));act({type:'guide'});check();act({type:'next'});
   act({type:'hint'});check();assert(!db.page(m).mastered);
   act({type:'next'});check();act({type:'practice'});check();
   assert.equal(db.page(m).recalls,1);
 }
 const bytes=raw,reopened=R.open(storage,PlanetLessons);
 assert(!reopened.locked());
 assert.equal(bytes,raw);
 for(const m of lessons)assert.deepEqual(reopened.page(m),db.page(m));
});
