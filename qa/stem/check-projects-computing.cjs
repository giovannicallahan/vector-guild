/* Rebuild the institutes from the printed questions rather than invoking
   any answer generator or renderer helper. Node 24+ includes SQLite. */
'use strict';
const A=require('node:assert/strict'),{DatabaseSync}=require('node:sqlite'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/projects');
const numbers=s=>(s.match(/-?\d+/g)||[]).map(Number);
const std=s=>s.split(', ').map(Number);
const qdb=new DatabaseSync(':memory:');
qdb.exec('CREATE TABLE stations(id INTEGER PRIMARY KEY);CREATE TABLE observations(id INTEGER PRIMARY KEY, site INTEGER, value INTEGER)');
const station=qdb.prepare('INSERT INTO stations VALUES (?)');
const observe=qdb.prepare('INSERT INTO observations (site,value) VALUES (?,?)');
function query(logs,left){
 qdb.exec('DELETE FROM observations;DELETE FROM stations');
 logs.forEach((row,id)=>{station.run(id);row.forEach(x=>observe.run(id,x))});
 return Object.values(qdb.prepare('SELECT COUNT(*),COUNT(o.id),COUNT(o.value),COUNT(DISTINCT s.id) FROM stations s '+(left?'LEFT':'INNER')+' JOIN observations o ON o.site=s.id').get());
}
const compass=['North','East','South','West'],jobs=['Atlas','Beacon','Comet'];
let checks=0,controls=0,frames=0,sql=0;
const route=(str,heading)=>{
 let x=0,y=0,dir=heading,count=0;
 for(const cmd of str){
   if(cmd==='·')break;
   count++;
   if(cmd==='?')break;
   if(cmd==='F'){
     if(dir===0)y++;else if(dir===1)x++;else if(dir===2)y--;else x--;
   }else dir=(dir+(cmd==='R'?5:-1)+4)%4;
 }
 return [x,y,dir,count];
};
for(let j=1;j<=6;j++){
 const p=PlanetLessons['U06-P'+String(j).padStart(2,'0')+'-PROJECT'];
 for(const phase of ['transfer','advanced']){
   const scenes=new Set(),keys=new Set();let before='';
   const adv=phase==='advanced';
   for(let i=0;i<256;i++){
     const {scene,questions:q}=p[phase](i),s=scene;
     A.ok(!scenes.has(s),s);scenes.add(s);A.equal(q.length,6);
     const values=[];
     function check(id,answer){
       const item=q[id];
       if(typeof answer==='number'){
         A.equal(R.grade(item,String(answer)),true,s+' '+item.ask+' expected '+answer);
         A.equal(R.grade(item,String(answer+1)),false);
         A.equal(R.grade(item,''),null);values.push(answer);
       }else{
         const accepted=item.options.filter(t=>typeof answer==='string'?answer===t:answer.test(t));
         A.equal(accepted.length,1,s+' '+item.ask+' expected '+answer);
         for(const [k,t] of item.options.entries())A.equal(R.grade(item,k),t===accepted[0],s+' '+item.ask);
         values.push(accepted[0]);
       }
       checks++;
     }
     if(j===1){
       const a=compass.indexOf(s.match(/facing (\w+)/)[1]),str=s.match(/Program ([FLR?]+)/)[1];
       const [x,y,d,n]=route(str,a);
       check(0,n);check(1,/^Initial heading/);check(2,x);check(3,y);check(4,/^A finite sequence/);check(5,compass[d]);
     }
     if(j===2){
       const [a,b,c]=numbers(s),late=s.includes('newest'),overlap=s.includes('Both workers peek');
       const ordered=late?[2,1,0]:[0,1,2];
       const valid=ordered.filter(k=>[a,b,c][k]>0&&[a,b,c][k]<10);
       const slots=[];
       for(let v=9;v>=1;v--)for(const k of valid)if([a,b,c][k]===v)slots.push(k);
       check(0,slots.length);check(1,jobs[slots[0]]);check(2,jobs[slots[overlap?0:1]]);
       check(3,(adv?!overlap:overlap)?1:2);
       let min=0;for(let n=9;n>0;n--)if(n>a||(n===a&&late))min=n;
       check(4,min);check(5,/^An accepted job/);
     }
     if(j===3){
       const log=std(s.match(/arrive in order ([\d, ]+)\./)[1]),id=Math.max(...log);
       const left=s.includes('fresh idle');
       check(0,id);check(1,/^Both visit/);
       check(2,left?'Idle':s.includes('request fails')?'Current error':'New value '+s.match(/request returns (\d+)/)[1]);
       check(3,log.length-(left?0:1));check(4,adv?log.at(-1):log[0]);check(5,left?'Heading':'Station button');
     }
     if(j===4){
       const [cap,qty,first]=numbers(s),replace=s.includes('overwrite the oldest');
       const arr=[],slots=[];let writes=0;
       for(let n=0;n<qty;n++){
         if(!replace&&arr.length===cap)continue;
         if(arr.length===cap)arr.shift();
         arr.push(first+n);slots[writes%cap]=first+n;writes++;
       }
       check(0,writes);check(1,slots.indexOf(arr[0]));check(2,adv?arr.at(-1):arr[0]);
       check(3,s.includes('borrowed view')?'Recorder':'Reader');check(4,slots[0]);check(5,/^Match policy/);
     }
     if(j===5){
       const [a,b]=numbers(s),seq=s.match(/Values in order are (.+?)\./)[1].split(', '),fill=+s.match(/replacing each NA with (\d+)/)[1];
       const seen=seq.filter(x=>x!=='NA').map(Number),test=seq.map(x=>x==='NA'?fill:+x);
       const sum=v=>v.reduce((n,k)=>n+k,0);
       A.equal(b-a+1,seq.length);check(0,seq.length-seen.length);check(1,seen.length);check(2,sum(adv?test:seen));
       const cmp=sum(test)*seen.length-sum(seen)*test.length;
       check(3,cmp>0?'Higher':cmp<0?'Lower':'Equal');check(4,a+seq.indexOf('NA'));check(5,/^Report observed/);
     }
     if(j===6){
       const [n,absent,extra,missing]=numbers(s),left=s.includes('LEFT JOIN');
       let t=0;const logs=Array.from({length:n},(_,k)=>Array.from({length:k>=n-absent?0:k?1:extra+1},()=>++t<=missing?null:t-missing-1));
       const v=query(logs,left),swapped=query(logs,!left);
       check(0,query(logs,false)[3]);check(1,v[0]);check(2,v[adv?1:2]);check(3,v[3]);check(4,swapped[0]);check(5,/^Distinct reporting/);
       sql+=3;
     }
     const key=JSON.stringify(values);A.notEqual(key,before);keys.add(key);before=key;
   }
   A.ok(keys.size>=60);
 }
 const make=(v,k)=>{
   if(k<p.controls.length){
     const c=p.controls[k];c.options.forEach((_,n)=>make({...v,[c.id]:n},k+1));return;
   }
   const data=p.experiment(v),m=data.model;
   if(j===1){
     const a=route([v.first,v.second,v.third].slice(0,v.stop).map(i=>'·FRL?'[i]).join(''),0);
     A.deepEqual([m.x,m.y,m.direction,m.calls],a);
   }else if(j===2){
     const queue=[[0,2,1],[2,0,1],[0,1],[0,1]][v.priority].slice();
     if(!v.priority&&v.order)queue.splice(0,2,2,0);
     A.deepEqual(m.queue,queue);A.deepEqual(m.claims,[queue[0],queue[v.timing||v.policy?1:0]]);
   }else if(j===3){
     const bay=v.failure?'Bay error':'Bay 42';
     const expected=v.guard?(v.page?'Idle':bay):v.timing?'Ridge 18':bay;
     A.equal(m.states.at(-1),expected);
   }else if(j===4){
     const arrivals=Array.from({length:v.n},(_,k)=>k+1),n=3+v.cap;
     A.deepEqual(m.read,v.policy?arrivals.slice(0,n):arrivals.slice(-n));
   }else if(j===5){
     // Fresh R session, dataset airquality and the two printed replace calls.
     const [n,sum,all]=[[26,614,31],[9,265,30],[26,1537,31],[26,1559,31],[29,912,30]][v.month];
     const fill=[null,20,80][v.rule];
     A.equal(m.v.length,all);A.equal(m.v.filter(n=>n!==null).length,n);
     A.equal(m.mean,v.rule?(sum+(all-n)*fill)/all:sum/n);
   }else if(j===6){
     const solution=query([[0,4],[null],[[],[null],[0]][v.extra]],!v.join);
     A.equal(m.sum,solution[v.count]);A.equal(m.links.length,solution[0]);sql++;
   }
   A.ok(data.ready);
   A.doesNotMatch(p.draw({mode:'experiment',values:v,data,time:16,motion:true}),/undefined|NaN|Infinity/);controls++;
 };
 make({},0);
 for(let t=0;t<=16;t+=.25){
   A.doesNotMatch(p.draw({mode:'intro',values:{},time:t,motion:true}),/undefined|NaN|Infinity/);frames++;
 }
}
qdb.close();
console.log('PASS',checks,'research answers,',controls,'settings,',frames,'frames and',sql,'SQLite reports');
