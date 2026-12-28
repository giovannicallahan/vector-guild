/* Local, fictional records only. Add STEM_ORACLE_R=1 for a base R cross-check. */
'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {execFileSync}=require('node:child_process');
const {S,P,L}=require('./statistics-load.cjs');
globalThis.MiraLab={esc:value=>String(value??'').replaceAll('<','&lt;')};
require('../../game/stem/statistics/project-view.js');
const J=StatProject,V=StatProjectView;
const hash=t=>require('node:crypto').createHash('sha256').update(t).digest('hex');
const edit=(p,values)=>Object.entries(values).reduce((s,[key,value])=>J.change(s,{type:'edit',key,value}),p);
const view=(p,index)=>J.change(p,{type:'view',index});
const all=p=>[1,2,3,0].reduce(view,p);
const advance=p=>J.change(p,{type:'advance'});
const fail=p=>J.change(p,{type:'rejected'});
const protocol=edit(J.blank(),{target:'both',unit:'person',exclude:'declared',sign:'negative'});
const begin=()=>J.change(protocol,{type:'advance',rehearsal:2});
const choices={timeMethod:'within',binaryMethod:'logit',check:'different',rival:'order'};
const html=p=>V.html(p,(title,h,r)=>JSON.stringify([title,h,r]),plot=>JSON.stringify(plot));
const near=(a,b,tol=1e-8)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<tol,String(a)+' vs '+b);
const mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
// Independent grouping by both binary columns. Do not consult game summaries.
function direct(seed){
 const sums=new Map();
 const rows=S.generate(seed);
 for(const {person,cog,phys,ms} of rows){
   sums.set(person,(sums.get(person)||0)+(cog===phys?ms:-ms));
 }
 const d=[...sums.values()].map(x=>x/8),estimate=mean(d);
 const se=Math.sqrt(d.reduce((total,x)=>total+(x-estimate)**2,0)/132);
 assert.equal(d.length,12);
 return {estimate,se,lo:estimate-2.200985160091639*se,hi:estimate+2.200985160091639*se};
}
function answer(attempt){
 const id=100000+(50102+154859*attempt)%400000;
 const main=direct(id),other=direct(id+400000);
 const [a,b]=[main.lo,main.hi];
 return {...choices,contrast:String(main.estimate),
   threshold:a>40?'above':b<0?'negative':b<40?(a>0?'below':'unclear'):(a>0?'cross':'both'),
   fresh:other.hi<0?'negative':other.lo>0?'positive':'spans'};
}
function historic(J,V){
 const apply=(s,action)=>J.change(s,action);
 const register=edits=>Object.entries(edits).map(([key,value])=>({type:'edit',key,value}));
 const advance={type:'advance'};
 const actions=[
   ...register({target:'both',unit:'person',exclude:'declared',sign:'unsure'}),advance,
   ...[1,2,3].map(index=>({type:'view',index})),
   ...register({timeMethod:'within',binaryMethod:'logit',contrast:'31.26',threshold:'below',rival:'order',fresh:'spans',check:'different'}),advance,
   ...register({source:'cars',question:'What is the slope?',plan:'Fit distance to speed via OLS.',rule:'Check source pairs.',method:'slope'}),advance,
   ...register({audit:'Twelve pairs.',estimate:String(J.results({source:'cars',method:'slope'}).estimate),scope:'bounded',figure:'second',
     analysis:'The archive is a small excerpt.',limits:'Low speeds only.',recipe:'Regress y on x with intercept.'}),advance,
   ...register({response:'Observed speeds run from 4 to 12 mph.'}),advance
 ];
 const pending=actions.reduce(apply,J.blank());
 const review={reference:J.reference(pending),reviewer:'Synthetic fixture',independent:true,scores:Array(6).fill(2),
   evidence:['question','method','evidence','uncertainty','reproducible','communication'],comment:'Synthetic exercise.',critiqueAccepted:true};
 const done=apply(pending,{type:'review',review});
 return [pending,done].map(p=>[p.status,J.reference(p),hash(V.exportFile(p,'report')[1]),hash(V.exportFile(p,'rubric')[1])]);
}

test('preserved 76e8353 reports, rubric exports and references are byte-identical',()=>{
 const prior='548a337703a7ca846d16e89526c17e1367d264ab5ef4c6ead2a917b52a57b354';
 assert.deepEqual(historic(J,V),[
   ['pending','U01-P01-C15-v1-1-1ql5e1a','2822de4b8f35eae2708dcd16fad37b39948d8034fb2efc383d9f9893ac9db11e',prior],
   ['defended','U01-P01-C15-v1-1-1ql5e1a','e7f573e211fcb011e3cb11a7785c3d6ba2c63b293d7426e4086c0e09e957c4e2',prior],
 ]);
 const v1=advance(protocol);
 assert.equal(J.seed(0,v1),321);assert.equal(J.seed(3,v1),719);
 assert.equal(advance(edit(all(v1),{...choices,contrast:'31.26',threshold:'below',fresh:'spans'})).status,'proposal');
 for(const bad of [null,1,3,true,'2'])assert.strictEqual(J.change(protocol,{type:'advance',rehearsal:bad}),protocol);
});
test('rehearsal seed bands do not reuse a sample within the journal capacity',()=>{
 const seen=new Set([321,503,719]);
 for(let attempt=0;attempt<100000;attempt++){
   const p={attempt,rehearsal:2};
   for(const i of [0,3]){
     const id=J.seed(i,p);
     assert.ok(id>0&&id<=999999&&!seen.has(id));seen.add(id);
   }
 }
 assert.equal(seen.size,200003);
});
test('only observations and a margin precede the decision, including closed details',()=>{
 const start=begin();
 assert.equal(J.seed(0,start),150102);assert.equal(J.seed(3,start),550102);
 for(let i=0;i<4;i++){
   const p=view(start,i),body=html(p),[name,csv]=V.exportFile(p,'raw');
   assert.ok(name.includes(String(J.seed(i,p))));
   assert.equal(csv,S.csv(S.generate(J.seed(i,p),S.datasets[i]||'balanced')));
   assert.doesNotMatch(body,/31\.26|24\.00|38\.52|Seed 321|24\.0 to 38\.5|11,954|Repeated measures · F|Reproduce in R|Paired contrasts in ms|95% low|95% high/);
   if(i===0||i===3){
     const expected=direct(J.seed(i,p));
     assert.ok(!body.includes(expected.estimate.toFixed(3)));
     const margin=Number(body.match(/margin · ±([\d.]+)/)[1]);
     near(margin,expected.hi-expected.estimate,1e-6);
   }
 }
 assert.doesNotMatch(html(protocol),/150102|550102|31\.26|95% margin/);
});
test('a partial check retains work, an assessed miss gets fresh data, and records replay',()=>{
 const initial=edit(begin(),{contrast:'12.3'});
 const draft=fail(initial);
 assert.equal(draft.values.contrast,'12.3');assert.equal(draft.attempt,0);assert.equal(draft.rejected,1);
 const copied=edit(all(draft),{...choices,contrast:'31.26',threshold:'below',fresh:'spans'});
 assert.equal(advance(copied),copied);
 assert.match(J.check(copied),/fresh samples/);
 const retry=fail(copied);
 assert.equal(retry.rejected,2);assert.equal(retry.attempt,1);
 assert.deepEqual(retry.seen,[0]);assert.equal(retry.view,0);
 for(const key of ['contrast','threshold','fresh'])assert.equal(retry.values[key],undefined);
 assert.equal(retry.values.sign,'negative');
 const solved=edit(all(retry),answer(1));
 assert.equal(fail(solved),solved);
 const proposal=advance(solved);
 assert.equal(proposal.status,'proposal');assert.equal(fail(proposal),proposal);
 assert.match(html(proposal),/11,954/);assert.match(html(proposal),/95\.08%/);
 // Exercise the actual project event handler and replay the synthetic evidence.
 const tour=require('./statistics-progress.test.js')({quiet:true});
 let s=tour.s,events=tour.events.slice();
 const push=value=>{
   const event={type:'project',id:'capital15',time:events.length+9000,value};
   const after=P.reduce(s,event);assert.notEqual(s,after);
   s=after;events.push(event);
 };
 const fill=o=>Object.entries(o).forEach(([key,value])=>push({type:'edit',key,value}));
 fill(protocol.values);push({type:'advance',rehearsal:2});
 for(const index of [1,2,3])push({type:'view',index});
 fill({...choices,contrast:'31.26',threshold:'below',fresh:'spans'});push({type:'rejected'});
 assert.deepEqual(P.replay({v:1,events,revision:1}).project,s.project);
 assert.equal(s.project.rejected,1);assert.equal(s.project.attempt,1);
});
test('compaction respects every field cleared by a rejected rehearsal',async t=>{
 // The second sample needs a different contrast and replication finding.
 // Enter that answer too early on the first sample, then return to the
 // same string via two consecutive edits on the second sample.
 const events=require('./statistics-progress.test.js')({quiet:true,current:true}).events;
 const start=JSON.stringify({v:1,revision:1,events});
 const expected=answer(1);
 const final={contrast:Number(expected.contrast).toFixed(3),threshold:expected.threshold,fresh:expected.fresh};
 assert.deepEqual(final,{contrast:'-0.344',threshold:'unclear',fresh:'spans'});
 for(const [key,intermediate] of Object.entries({contrast:'-0.34',threshold:'below',fresh:'positive'})){
   await t.test(key,()=>{
     let raw=start;
     const store={getItem:()=>raw,setItem:(_,value)=>{raw=value}};
     const db=P.connect(store);
     const send=value=>assert.ok(db.act({type:'project',value}),JSON.stringify(value));
     const set=(key,value)=>send({type:'edit',key,value});
     const fill=values=>Object.entries(values).forEach(([k,v])=>set(k,v));
     const inspect=()=>[1,2,3].forEach(index=>send({type:'view',index}));
     fill(protocol.values);send({type:'advance',rehearsal:2});inspect();
     fill({...choices,...final});send({type:'rejected'});
     assert.equal(db.state().project.attempt,1);
     assert.equal(db.state().project.values[key],undefined);
     inspect();
     for(const [k,v] of Object.entries(final))if(k!==key)set(k,v);
     set(key,intermediate);set(key,final[key]);
     const saved=P.replay(JSON.parse(raw)).project;
     assert.equal(J.check(db.state().project),'');
     send({type:'advance'});
     const reopened=P.connect(store);
     assert.equal(reopened.issue(),'');
     assert.equal(saved.values[key],final[key]);
     assert.equal(reopened.state().project.status,'proposal');
     assert.deepEqual(reopened.state(),db.state());
     assert.equal(raw,db.export());
   });
 }
});
test('direct signed contrasts, threshold and replication for 24 sample pairs',()=>{
 let current=begin();
 for(let i=0;i<24;i++){
   const task=all(current),a=answer(i),solved=edit(task,a);
   assert.equal(J.check(solved),'','attempt '+i);
   assert.equal(advance(solved).status,'proposal');
   for(const [key,bad] of Object.entries({timeMethod:'rows',binaryMethod:'normal',rival:'person',check:'same',threshold:'invalid',fresh:'invalid',contrast:String(+a.contrast+.021)})){
     const wrong=edit(solved,{[key]:bad});assert.strictEqual(advance(wrong),wrong);
   }
   const corrected=edit(solved,{contrast:a.contrast.replace('-','−')});
   assert.equal(advance(corrected).status,'proposal');
   current=fail(edit(solved,{contrast:'999'}));
   assert.equal(current.attempt,i+1);
 }
});
test('attestations stay explicit, estimate appears only after report, and local review binds to a revision',()=>{
 const p=advance(edit(all(begin()),answer(0)));
 const report=advance(edit(p,{source:'simulation',seed:'1248',method:'paired',question:'What is the mean change?',plan:'Preserve station pairs.',rule:'Check station keys.'}));
 assert.equal(report.status,'report');assert.doesNotMatch(html(report),/Estimate · |95% paired t interval/);
 const values=J.results(report.values);
 const defense=advance(edit(report,{audit:'Complete pairs.',estimate:String(values.estimate),scope:'bounded',figure:'second',
   analysis:'Negative change in these stations.',limits:'Consider order.',recipe:'Mean paired change.'}));
 assert.match(html(defense),/Estimate · /);
 const pending=advance(edit(defense,{response:'Compare the two orders.'}));
 const reportData=JSON.parse(V.exportFile(pending,'report')[1]),template=JSON.parse(V.exportFile(pending,'rubric')[1]);
 assert.deepEqual(reportData.rehearsal,{edition:2,failedChecks:0,samplePairs:1,balanced:150102,replication:550102});
 assert.match(reportData.reviewTrust,/reviewer not verified/);assert.match(template.instructions,/reviewer not verified/);
 assert.notEqual(J.reference(pending),J.reference({...pending,rejected:1}));
 const accepted={...template,independent:true,reviewer:'Test reviewer',critiqueAccepted:true,scores:Array(6).fill(2),evidence:J.rubric.map(r=>'Synthetic feedback for '+r[0]),comment:'Synthetic decision.'};
 const apply=r=>J.change(pending,{type:'review',review:r});
 assert.equal(apply({...accepted,independent:false}),pending);
 assert.equal(apply({...accepted,reference:'stale'}),pending);
 const done=apply(accepted);
 assert.equal(done.status,'defended');assert.match(html(done),/Scholar · Locally attested, reviewer not verified/);
 assert.deepEqual(done.reviews[0].submission,pending.values);
});
test('the published reference summary exactly matches the local independent distribution oracle',()=>{
 const r=JSON.parse(execFileSync(process.execPath,[require.resolve('./seed-distribution.test.js')],{encoding:'utf8'}));
 const b=S.benchmark;
 assert.deepEqual([r.n,r.observed.hits,r.ideal.target,r.counts.narrowAs321],[b.samples,b.hits,b.target,b.narrowAs321]);
 near(r.observed.point,b.mean);near(r.observed.avgSE,b.meanSE);near(r.observed.avgVar,b.meanVariance);
 assert.match(L.interpretation.observe([0,1]).note,/unknown/);
 assert.match(L.reproducible.observe([0,0,0]).note,/narrowest/);
 assert.doesNotMatch(L.interpretation.observe([1,1]).note,/321/);
 assert.doesNotMatch(L.reproducible.observe([0,1,0]).note,/narrowest/);
 console.log(b.samples,'reference draws, mean',b.mean,'hits',b.hits,'variance',b.meanVariance);
});
test('base R paired test for the first four balanced and replication files',{skip:process.env.STEM_ORACLE_R!=='1'},()=>{
 for(const seed of [150102,550102,304961,704961]){
   const csv=S.csv(S.generate(seed));
   const script='x <- read.csv(file("stdin")); a <- with(x,tapply(ms,list(person,cell),mean)); r <- t.test(a[,"HH"]-a[,"LH"],a[,"HL"]-a[,"LL"],paired=TRUE); options(digits=16); cat(r$estimate,r$stderr,r$conf.int)';
   const values=execFileSync('Rscript',['--vanilla','-e',script],{input:csv,encoding:'utf8'}).trim().split(/\s+/).map(Number);
   const t=direct(seed);
   assert.equal(values.length,4);[t.estimate,t.se,t.lo,t.hi].forEach((x,i)=>near(values[i],x));
   console.log('R verified',seed,...values);
 }
});
