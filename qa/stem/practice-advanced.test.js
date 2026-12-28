/* Independent field-work keys, followed by a separate replay through the
   production interaction module. No storage, UI or player profile required. */
'use strict';
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const load=id=>require('../../game/stem/statistics/'+id+'.js');
const other={anotherUnit:[]};globalThis.StatPractical=other;
load('practice-advanced');
assert.equal(globalThis.StatPractical,other);
const {anotherUnit,...tasks}=other;
assert.deepEqual(anotherUnit,[]);
const assigned=['validation','capital10','pca','capital11','posterior','capital12','mcmc','capital13','missing','capital14'];
assert.deepEqual(Object.keys(tasks).sort(),[...assigned].sort());
const output=new Map(),prompts=new Set(),titles=new Set();
const sum=xs=>xs.reduce((x,y)=>x+y,0),avg=xs=>sum(xs)/xs.length;
const indexes=truth=>truth.flatMap((x,i)=>x?[i]:[]);
function expect(id,i,kind,answers){
 const t=tasks[id][i];
 assert.equal(t.kind,kind,t.title);
 assert.deepEqual(t.key,answers,t.title);
 assert.ok(!output.has(t));output.set(t,answers);
}
function classify(id,i,labels){
 const {options}=tasks[id][i];
 assert.equal(new Set(options).size,options.length);
 for(const label of labels)assert.ok(options.includes(label),label);
 expect(id,i,'classify',labels.map(x=>options.indexOf(x)));
}
function order(id,i,sequence){
 const {items}=tasks[id][i];
 const position=sequence.map(re=>indexes(items.map(v=>re.test(v))));
 assert.ok(position.every(x=>x.length===1));
 assert.equal(new Set(position.flat()).size,items.length);
 expect(id,i,'order',position.flat());
}
const table=(id,i,values)=>expect(id,i,'table',values);
const multi=(id,i,truth)=>expect(id,i,'multi',indexes(truth));

// Issue time, training dependencies and forecast errors.
classify('validation',0,tasks.validation[0].items.map(row=>{
 const [h,m]=row.match(/received at (\d\d):(\d\d)/).slice(1).map(Number);
 return 60*h+m<=360?'Available':'Too late';
}));
order('validation',1,[/^Reserve/,/^Learn scaling/,/^Fit the model/,/^Freeze predictions/,/^Score/]);
const gaps=[11,20,25].map((v,i)=>Math.abs(v-[12,18,19][i]));
table('capital10',0,[...gaps,avg(gaps)]);
multi('capital10',1,tasks.capital10[1].items.map(row=>{
 const [period,input,mae]=row.split(', ');
 return period==='Later test'&&input==='morning readings'&&parseFloat(mae)<=2;
}));

// Use integer dot products to preserve mathematical zero. Reflect the axis
// numerically on three distinct source points and compare each output.
classify('pca',0,tasks.pca[0].items.map(point=>{
 const [x,y]=point.replace(/−/g,'-').slice(1,-1).split(', ').map(Number);
 return ['Negative','Zero','Positive'][1+Math.sign(3*x+4*y)];
}));
const project=sign=>{
 const w=[.6*sign,.8*sign],z=[[0,5],[5,0],[-5,-5]];
 const scores=z.map(([x,y])=>x*w[0]+y*w[1]);
 const share=sum(scores.map(x=>x*x))/sum(z.flat().map(x=>x*x));
 return [share,scores.map(Math.sign),scores.map(x=>w.map(m=>m*x)),
  scores.flatMap(a=>scores.map(b=>Math.abs(a-b))),w.map(Math.sign)];
};
multi('pca',1,project(1).map((v,i)=>JSON.stringify(v)===JSON.stringify(project(-1)[i])));
classify('capital11',0,tasks.capital11[0].items.map(row=>{
 const shares=row.match(/\d+/g).map(Number);
 assert.equal(sum(shares),100);
 return ['One axis','Two axes','Three axes'][shares.findIndex((_,i)=>sum(shares.slice(0,i+1))>=80)];
}));
multi('capital11',1,tasks.capital11[1].items.map(row=>{
 const [share,detected]=row.match(/\d+/g).map(Number);
 return share>=90&&detected/20>=.90;
}));

// Count eligibility first. For the update, multiply beta-density exponents
// by each likelihood before recovering the posterior shapes.
classify('posterior',0,tasks.posterior[0].items.map(s=>!s.includes('first')?'Exclude':s.includes('failed')?'Add 1 to b':'Add 1 to a'));
let exponents=[1,2];
table('posterior',1,[[3,1],[1,3]].flatMap(batch=>{
 exponents=exponents.map((v,i)=>v+batch[i]);return exponents.map(e=>e+1);
}));
classify('capital12',0,tasks.capital12[0].items.map(s=>{
 const pass=s.match(/0\.\d+/g).filter(v=>Number(v)>=.95).length;
 return ['Neither','One','Both'][pass];
}));
// Evaluate the first moment by a ratio of two beta-function integrals.
const factorial=n=>n===0?1:n*factorial(n-1);
const beta=(x,y)=>factorial(x-1)*factorial(y-1)/factorial(x+y-1);
multi('capital12',1,tasks.capital12[1].items.map(s=>{
 const [k,n]=s.match(/\d+/g).map(Number);
 return [[2,2],[1,3]].every(([a,b])=>beta(a+k+1,b+n-k)/beta(a+k,b+n-k)>=.6-1e-12);
}));

// Compare integer weights directly, without implementing a probability cap.
order('mcmc',0,[/^Generate/,/^Divide/,/^Cap/,/^Compare/,/^Append/]);
let current=2;
const weights=[0,2,6,3];
table('mcmc',1,tasks.mcmc[1].items.map(s=>{
 const [next,u]=s.match(/\d+(?:\.\d+)?/g).map(Number);
 assert.notEqual(next,current,'Candidate must be reachable');
 if(u*weights[current]<weights[next])current=next;
 return current;
}));
classify('capital13',0,[['A',.2,400],['B',.2,400],['A',.3,400],['B',.2,800]].map(([stream,p,n])=>
 p!==.2||n!==400?'Changed design':stream==='B'?'Independent repeat':'Exact replay'));
table('capital13',1,[100,400,2500].map(n=>100*Math.sqrt(n*.5*.5)/n));

// The loss mechanisms are given by construction. MCAR is the strongest
// supported label in row 1. Row 3 still selects on the unobserved outcome.
classify('missing',0,['MCAR','MAR, varies by shift','MNAR']);
table('missing',1,[3,8,14].map(x=>avg([3,4,5,x,x])));
const subjects=[[2,4],[6],[8,9,10]],means=subjects.map(avg);
assert.notEqual(avg(means),avg(subjects.flat()));
table('capital14',0,[...means,avg(means)]);
classify('capital14',1,['Allow random intercepts','Explore random time slopes','Investigate informative dropout']);
assert.equal(output.size,20);

// When requested, independently compute the lots, uncertainty and chain in R.
if(process.env.STEM_ORACLE_R==='1'){
 const text=execFileSync('Rscript',['--vanilla','-e',[
  'k <- c(4,5,6,8,12); n <- c(5,6,8,10,18)',
  'qualify <- which(pmin((k+1)/(n+4),(k+2)/(n+4)) >= .6) - 1',
  'w <- c(2,6,3); idx <- c(3,1,3,2); u <- c(.6,.2,.7,.99); path <- 2',
  'for(i in seq_along(u))path <- c(path, if(u[i] < min(1,w[idx[i]]/w[path[i]])) idx[i] else path[i])',
  'cat(qualify, path[-1], 100*sqrt(.25/c(100,400,2500)))'
 ].join('\n')],{encoding:'utf8'}).trim();
 assert.deepEqual(text.split(/\s+/).map(Number),[...tasks.capital12[1].key,...tasks.mcmc[1].key,...tasks.capital13[1].key]);
}

// Only now load the actual scorer. Check both editions, incomplete and
// wrong answers, corrected answers and a serialized in-progress response.
load('lessons');load('advanced');load('practical');
const C=globalThis.StatConstruction,score=C.score;
const kinds={order:0,multi:0,classify:0,table:0};
globalThis.MiraLab={esc:x=>String(x)};
for(const id of assigned){
 assert.ok(StatLessons.catalog[id]?.refs.length);
 assert.equal(tasks[id].length,2);
 assert.notEqual(tasks[id][0].kind,tasks[id][1].kind);
 assert.equal(C.get(id,{edition:1,i:0}),null);
 for(let i=0;i<2;i++){
  const t=tasks[id][i],key=output.get(t);
  assert.ok(!prompts.has(t.prompt)&&!titles.has(t.title));prompts.add(t.prompt);titles.add(t.title);
  assert.ok(t.title.length<=48&&t.prompt.length<=220&&t.feedback.length<=185,t.title);
  assert.ok(t.items.length>=3&&t.items.length<=5&&t.items.every(x=>x&&x.length<=90));
  assert.equal(new Set(t.items).size,t.items.length);
  if(t.kind==='table')assert.ok(t.unit&&t.tolerance>0&&key.every(x=>x>=0));
  if(t.kind==='multi')assert.ok(key.length>=2&&key.length<t.items.length);
  kinds[t.kind]++;
  const start={edition:2,i};
  const fill=(s,x,j)=>C.update(id,s,{type:'craft',index:['order','multi'].includes(t.kind)?x:j,value:t.kind==='table'?String(x):x});
  const correct=key.reduce(fill,start);
  assert.equal(C.get(id,start),t);
  assert.equal(score(id,start),'partial');
  assert.equal(score(id,correct),'correct');
  assert.equal(score(id,JSON.parse(JSON.stringify(correct))),'correct');
  assert.equal(start.work,undefined);
  const wrong=key.slice();
  if(t.kind==='order')wrong.reverse();
  else if(t.kind==='classify')wrong[0]=(wrong[0]+1)%t.options.length;
  else if(t.kind==='multi')wrong.push(t.items.findIndex((_,i)=>!key.includes(i)));
  else wrong[0]+=1;
  assert.equal(score(id,wrong.reduce(fill,start)),'construction',t.title);
  const html=C.render(id,correct);assert.ok(html.includes(t.title)&&html.includes(t.prompt));
 }
}
// Wire all ten pairs through the current progression reducer with local
// prerequisites. No pre-populated evidence or real player storage is used.
globalThis.StatisticsAtlas=load('atlas');
globalThis.StatisticsTools=require('../../game/genesis/experiments/statistics-tools.js');
load('labs');load('advanced-labs');load('progress');
const P=globalThis.StatProgress;
for(const id of assigned){
 let s=P.blank();
 for(const prereq of P.needs(s,id))s.pages[prereq]={earned:true};
 assert.ok(P.open(s,id));
 const send=(type,a={})=>{s=P.reduce(s,{id,type,...a})};
 const run=()=>P.page(s,id).run;
 for(const [i,t] of tasks[id].entries()){
   if(i)send('next');
   send('predict',{value:'unsure',edition:2});
   assert.equal(run().i,i);
   assert.equal(C.get(id,run()),t);
   const field=run().lab.values[0];
   send('set',{index:0,value:field===0?1:0});
   assert.ok(P.labReady(id,run()));
   send('answer',{key:'claim',value:0});
   send('answer',{key:'evidence',value:0});
   const q=P.config(id,i);
   if(q.numeric)send('answer',{key:'number',value:String(q.numeric.answer)});
   const initial=s;
   send('check');
   assert.equal(s,initial,'Field work must precede credit');
   output.get(t).forEach((x,j)=>{
     if(t.kind==='order'||t.kind==='multi')send('craft',{index:x});
     else send('craft',{index:j,value:t.kind==='table'?String(x):x});
   });
   send('check');
   assert.equal(run().phase,i?'done':'passed',id);
   assert.equal(P.earned(s,id),i===1);
   assert.deepEqual(P.page(s,id).evidence[i].work,run().work);
 }
}
console.log('PASS 10–14 practicals',output.size,kinds,'R reference',process.env.STEM_ORACLE_R==='1');
