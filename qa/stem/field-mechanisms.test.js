/* Use visible descriptions, independent geometric/numeric checks and the
   field journal's real reducer. No player saves, files, network or browser. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/field/mechanisms.js');
const F=globalThis.FieldLessons;
const cities={M20:'U15-P02-C02-T03',M16:'U05-P04-C05-T01',M17:'U02-P04-C02-T02',
 M18:'U10-P01-C04-T01',M09:'U09-P01-C06-T01',M01:'U01-P04-C02-T03',M06:'U06-P01-C02-T03'};
const numeric=s=>(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
const near=(x,y,d=1e-9)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<d,x+' vs '+y);
const choice=(q,re)=>{assert.ok(q.options);assert.match(q.options[q.answer],re)};
const correct=q=>q.options?q.answer:String(q.number);
function shape(q){
 for(const k of ['ask','clue','why'])assert.ok(typeof q[k]==='string'&&q[k].length>5);
 if(q.options){
   assert.equal(q.options.length,3);
   assert.equal(new Set(q.options).size,3);
   assert.equal(q.number,undefined);
   q.options.forEach((_,j)=>assert.equal(R.grade(q,j),j===q.answer));
   assert.equal(R.grade(q,-1),null);
 }else{
   assert.ok(q.unit&&Number.isFinite(q.number)&&q.numericTolerance>=0);
   assert.equal(R.grade(q,''),null);
   assert.equal(R.grade(q,String(q.number+1)),false);
 }
 assert.equal(R.grade(q,correct(q)),true);
}
function* states(controls){
 if(!controls.length){yield {};return}
 const [first,...rest]=controls;
 for(const tail of states(rest))for(let j=0;j<first.options.length;j++)yield {[first.id]:j,...tail};
}
test('303 reachable control combinations and seven separate city keys',()=>{
 let n=0;
 for(const [id,city] of Object.entries(cities)){
   const m=F[id];assert.equal(m.id,id);assert.equal(m.city,city);
   assert.equal(R.tag(m),city+'/'+id+'/1');
   for(const q of [m.prediction,m.reason,...m.guide])shape(q);
   for(const c of m.controls){assert.equal(c.initial,0);assert.ok(c.options.every(s=>typeof s==='string'&&s.length))}
   const empty=m.experiment();
   assert.deepEqual(m.experiment(Object.fromEntries(m.controls.map(c=>[c.id,Infinity]))),empty);
   for(const v of states(m.controls)){
     n++;const e=m.experiment(Object.freeze(v));
     assert.deepEqual(m.experiment(v),e);assert.equal(typeof e.ready,'boolean');
     assert.ok(e.note&&e.task&&e.rows.length&&e.night>=0&&e.night<=1);
     for(const row of e.rows)assert.ok(row.length===2&&row.every(x=>typeof x==='string'&&x.length>0));
     for(const s of e.series){
       assert.ok(s.name&&s.data.length<=e.labels.length);
       assert.ok(s.data.every(x=>Number.isFinite(x)&&x>=e.bounds[0]&&x<=e.bounds[1]));
     }
   }
 }
 assert.equal(n,303);
});
test('actual journal keeps hypotheses unscored and requires fresh applications after support',()=>{
 for(const id of Object.keys(cities)){
   const m=F[id];let s=R.initial(m),t=0;
   const apply=(type,args={})=>{
     const q=R.reduce(m,s,{type,...args,at:++t});assert.notEqual(q,s,id+' '+type);s=q;
   };
   apply('predict',{idea:0,reason:0,confidence:0});
   assert.equal(s.mastered,false);assert.equal(s.checks.length,0);assert.equal(R.ready(m,s),false);
   for(const trial of m.trials){
     assert.ok(trial.label);
     for(const [key,value] of Object.entries(trial.values))if(s.values[key]!==value)apply('set',{id:key,value});
   }
   assert.ok(R.ready(m,s),id);apply('guide');
   const answer=()=>apply('check',{answers:R.task(m,s).questions.map(correct)});
   answer();assert.equal(s.mastered,false);apply('next');apply('hint');answer();
   assert.equal(s.mastered,false);apply('next');assert.equal(s.round,1);
   answer();assert.ok(s.mastered&&s.phase==='done');
   apply('practice');assert.equal(s.phase,'advanced');answer();assert.equal(s.recalls,1);
 }
});
function cases(id,stage,check){
 const scenes=new Set();let prior;
 for(let i=0;i<100;i++){
   const m=F[id],t=m[stage](i);
   assert.deepEqual(t,m[stage](i));scenes.add(t.scene);
   assert.ok(t.questions.some(q=>q.options)&&t.questions.some(q=>q.unit));
   t.questions.forEach(shape);
   const key=t.questions.map(correct);
   assert.notDeepEqual(prior,key,id+' '+stage+' repeating key at '+i);
   prior=key;
   check(t.scene,t.questions,i);
 }
 assert.equal(scenes.size,100);
}
test('M20 conserves link capacity, handles limited demand and changes only the west load',()=>{
 for(const v of states(F.M20.controls)){
   const m=F.M20.experiment(v).model,n=v.senders+1;
   assert.equal(m.east,[120,150,90][v.capacity]);near(m.west*n,m.east);
 }
 const first=F.M20.experiment({senders:1}).model;
 assert.deepEqual([first.east,first.west],[120,60]);
 cases('M20','transfer',(s,[before,after,reason],i)=>{
   const [n,rate]=numeric(s);
   near(before.number*n,rate);near(after.number*(n-1),rate);
   assert.ok(after.number>before.number);
   if(!i)assert.deepEqual([before.number,after.number],[50,75]);
   assert.equal(R.grade(after,after.number.toFixed(3)),true);
   choice(reason,/same capacity/);
 });
 cases('M20','advanced',(s,[share,reason])=>{
   const [rate,n,capped]=numeric(s);
   assert.ok(capped<rate/n);near(rate,capped+(n-1)*share.number);
   choice(reason,/too little/);
 });
});
test('M16 follows tag continuity, observes time gaps and refuses to infer an unverified fruit date',()=>{
 const album=[0,1,2,3].map(record=>F.M16.experiment({record}).model);
 assert.ok(album.slice(0,3).every(r=>r.identity==='Branch L7'));
 assert.deepEqual(album.map(r=>r.state),['Attached','Attached','Separated','Unknown']);
 assert.match(album[1].observation,/Roots visible/);
 assert.notEqual(album[3].identity,album[2].identity);
 for(const v of states(F.M16.controls))assert.equal(F.M16.experiment(v).ready,v.conclusion===1&&v.tag===(v.record===3?2:1));
 cases('M16','transfer',(s,[order,days,limit],i)=>{
   const [a,b]=numeric(s);near(days.number,b-a);
   choice(order,s.includes('detached')?/Separation/:/Root development/);
   choice(limit,/between/);
   if(!i)assert.deepEqual([a,b],[1,32]);
 });
 cases('M16','advanced',(s,[gap,known,improve])=>{
   const [id,a,b]=numeric(s);assert.ok(id>=10);
   near(gap.number,b-a);choice(known,s.includes('without')?/^No/:/^Yes, after/);
   choice(improve,/dated observations/);
 });
});
test('M17 separates relay loss and final path loss, including an exact threshold and wafer stages',()=>{
 for(const v of states(F.M17.controls)){
   const m=F.M17.experiment(v).model;
   assert.equal(m.levels[0],100);assert.equal(m.levels[1],v.path?50:1);
   near(m.levels[2],[[1,.04],[50,2]][v.path][v.medium]);
   assert.equal(m.detected,!!v.path&&!v.medium);
   assert.equal(m.monitor,v.monitor);
 }
 const stages=new Set();let edge=false;
 cases('M17','transfer',(s,[power,registration,diagnosis],i)=>{
   const [input,percent,threshold]=numeric(s);
   near(power.number*100,input*percent);choice(registration,input*percent>=threshold*100?/^Detected/:/^Below threshold/);
   if(!i)assert.equal(power.number,2);
   choice(diagnosis,/Evacuate the final path/);
 });
 cases('M17','advanced',(s,[count,step,signal])=>{
   const [a,b,h]=numeric(s);
   if(a===h||b===h)edge=true;
   assert.equal(count.number,Number(a>=h)+Number(b>=h));
   choice(step,s.includes('windows')?/Development/:s.includes('underneath')?/Pattern transfer/:/Exposure/);
   stages.add(step.options[step.answer]);choice(signal,/spatial pattern/);
 });
 assert.ok(edge);assert.equal(stages.size,3);
});
const gcd=(a,b)=>b?gcd(b,a%b):a;
test('M18 checks contact periods by independent integer arithmetic and validates unique speed solutions',()=>{
 const reached=[];
 for(const [gear,n] of [36,37,39,35].entries()){
   const period=n/gcd(18,n);reached.push(period);
   for(let turn=0;turn<40;turn++){
     const e=F.M18.experiment({turn,gear}),m=e.model;
     assert.equal(m.partner,18*turn%n+1);assert.equal(m.visited,Math.min(period,turn+1));
     assert.equal(m.center,9+n/2);near(m.outputTurns*n,-turn*18);
     assert.equal(e.series[0].data.length,turn+1);assert.equal(e.ready,turn>=period);
   }
 }
 assert.deepEqual(reached,[2,37,13,35]);
 cases('M18','transfer',(s,[choiceN,speed,why],i)=>{
   const [d,lo,hi,...gears]=numeric(s),r=gears.filter(n=>n*lo<=100*d&&n*hi>=100*d&&gcd(n,d)===1);
   assert.equal(new Set(gears).size,4);assert.deepEqual(r,[choiceN.number]);
   near(speed.number*r[0],d*100);assert.ok(R.grade(speed,speed.number.toFixed(2)));
   if(!i){assert.equal(r[0],37);assert.equal(speed.number.toFixed(2),'48.65')}
   choice(why,/Shared factors/);
 });
 cases('M18','advanced',(s,[partners,distance,reason])=>{
   const [d,n,m]=numeric(s);near(partners.number,n/gcd(d,n));near(distance.number,m*d/2+m*n/2);
   choice(reason,/wear/);
 });
});
test('M09 checks the grazing dip by independent numerical integration and a fixed light scale',()=>{
 // Integrate the shared horizontal width in 50,000 strips. The model
 // instead evaluates the circular segment areas analytically.
 let area=0;
 const dy=.1/50000;
 for(let i=0;i<50000;i++){
   const y=.9+(i+.5)*dy;
   area+=2*dy*Math.min(Math.sqrt(1-y*y),Math.sqrt(.01-(1-y)**2));
 }
 const expected=[0,100*area/Math.PI,1];
 for(const v of states(F.M09.controls)){
   const e=F.M09.experiment(v);
   assert.deepEqual(e.bounds,[99,100]);near(e.model.blocked,v.phase===1?expected[v.sight]:0,1e-6);
   near(e.model.blocked+e.series[0].data[v.phase],100);
 }
 cases('M09','transfer',(s,[percent,interpret,test])=>{
   const [hours,duration]=numeric(s);near(percent.number*duration,100*hours);
   choice(interpret,/misses.*outside/);choice(test,/entire predicted orbit/);
 });
 const observed=new Set();
 cases('M09','advanced',(s,[contact,where])=>{
   const [star,planet,distance]=numeric(s);
   assert.equal(contact.number,star+planet);
   choice(where,distance-planet>=star?/miss/:distance+planet<=star?/fully/:/partial/);
   observed.add(where.options[where.answer]);
 });
 assert.equal(observed.size,3);
});
test('M01 compares circular areas against the uniform transit and the central-mask aperture',()=>{
 const area=d=>Math.PI*(d/2)**2;
 for(const v of states(F.M01.controls)){
   const e=F.M01.experiment(v);
   near(e.model.blocked,100*area(v.diameter+1)/area(10));
 }
 near(F.M01.experiment({diameter:0}).model.blocked,F.M09.experiment({sight:2,phase:1}).model.blocked);
 near(F.M01.experiment({diameter:1}).model.blocked,4);
 cases('M01','transfer',(s,[scale,reason],i)=>{
   const [old,d]=numeric(s);
   near(scale.number,area(d)/area(old));if(!i)assert.equal(scale.number,.25);
   choice(reason,/area of a circle/);
 });
 cases('M01','advanced',(s,[fraction,construction])=>{
   const [inner,outer]=numeric(s);
   near(fraction.number,100*(area(outer)-area(inner))/area(outer));
   choice(construction,/smaller disk/);
 });
});
const runs=(a,t)=>[...a.map(x=>x<t?'D':'B').join('').matchAll(/D+/g)].map(m=>m.index+1);
test('M06 counts grouped runs from positions, strict boundaries, unknown history and split logs',()=>{
 const signal=[100,96,96,100,96,100,96,96,96,100];
 for(const v of states(F.M06.controls)){
   const m=F.M06.experiment(v).model,t=[98,96,100][v.threshold],a=signal.slice(0,v.step);
   assert.deepEqual(m.starts,runs(a,t));assert.equal(m.lows.length,a.filter(x=>x<t).length);
   assert.equal(m.prior,v.step>0&&a.at(-1)<t);
 }
 assert.deepEqual(runs(signal,98),[2,5,7]);
 cases('M06','transfer',(s,[visible,transitions,reason])=>{
   const a=numeric(s),threshold=a.pop();
   assert.ok(a[0]<threshold);assert.equal(visible.number,runs(a,threshold).length);
   const bright=a.map((x,i)=>x>=threshold&&a[i+1]<threshold).filter(Boolean);
   assert.equal(transitions.number,bright.length);choice(reason,/predate/);
 });
 let splitChanges=0;
 cases('M06','advanced',(s,[both,reset,reason])=>{
   const [x,y]=[...s.matchAll(/\[([^\]]+)\]/g)].map(m=>numeric(m[1])),threshold=numeric(s).at(-1);
   assert.equal(both.number,runs([...x,...y],threshold).length);
   assert.equal(reset.number,runs(x,threshold).length+runs(y,threshold).length);
   if(reset.number!==both.number)splitChanges++;
   choice(reason,/last dim flag/);
 });
 assert.equal(splitChanges,50);
});
