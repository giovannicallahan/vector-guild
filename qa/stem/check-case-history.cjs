/* Save compatibility and answer variation. Synthetic, isolated one-lesson
   books. Set STEM_COURSE_BASE to an archived source to exercise its real code. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const load=root=>{
  globalThis.PlanetLessons={};
  const html=fs.readFileSync(path.join(root,'game/learn.html'),'utf8');
  const records=require(path.join(root,'game/stem/field/records.js'));
  for(const [,m] of html.matchAll(/<script src="stem\/worlds\/([\w-]+)\.js">/g))
    if(!['course','atlas','progress','bridges'].includes(m))require(path.join(root,'game/stem/worlds/'+m+'.js'));
  return {records,lessons:globalThis.PlanetLessons};
};
const prior=process.env.STEM_COURSE_BASE?load(path.resolve(process.env.STEM_COURSE_BASE)):null;
const {records:R,lessons}=load(path.resolve(__dirname,'../..'));
let samples=0,changes=0,previous=0,rounds=0;
const repeats=[];
const signature=t=>JSON.stringify(t.questions.map(q=>q.options?q.options[q.answer]:Number(q.number.toFixed(7))));
const response=t=>t.questions.map(q=>q.options?q.answer:String(q.number));
function journey(m,api,cycles){
 const b=api.open(null,[m]),page=()=>b.page(m);
 const act=(type,extra)=>A.ok(b.act(m,{type,...extra}),m.id+' '+type+' '+b.issue());
 const check=()=>act('check',{answers:response(api.task(m,page()))});
 act('predict',{idea:0,reason:0,confidence:1});
 for(const t of m.trials)for(const [id,value] of Object.entries(t.values))if(page().values[id]!==value)act('set',{id,value});
 act('guide');check();act('next');
 for(const phase of ['transfer','advanced']){
   if(phase==='advanced')act('practice');
   let prev;
   for(let j=0;j<cycles;j++){
     const s=page(),t=api.task(m,s),key=signature(t);
     A.equal(s.phase,phase);A.equal(s.round,j);
     if(api===R){
       if(j&&prev===key)repeats.push([m.id,phase,j]);
       if(s.caseIndex!==undefined)changes++;
       if(phase==='advanced'&&m.id==='U01-P04-C06-T01'){
         // Solve by the two circle inequalities, using only displayed lengths.
         const [distance,r,v]=t.scene.match(/\d+/g).map(Number),q=v??r;
         const count=distance>r+q||distance<Math.abs(r-q)?0:distance===r+q||distance===Math.abs(r-q)?1:2;
         A.equal(t.questions[0].number,count);
         A.equal(t.questions[1].options[t.questions[1].answer],count===2&&r===q?'Yes':'No');
       }
       rounds++;
     }
     prev=key;
     if(j<cycles-1)act('hint');
     check();
     if(j<cycles-1)act('next');
   }
 }
 A.equal(page().phase,'done');A.equal(page().recalls,1);
 const replay=R.open(null,[lessons[m.id]]);
 A.ok(replay.restore(b.export()),m.id+' archive');
 A.deepEqual(replay.page(lessons[m.id]),page(),m.id+' changed score');
 A.equal(replay.export(),b.export());
 for(const row of page().checks)A.deepEqual(R.task(lessons[m.id],row).questions.map(q=>q.answer??q.number),api.task(m,row).questions.map(q=>q.answer??q.number));
 const data=JSON.parse(b.export()),events=data.streams[api.tag(m)],e=events.find(x=>x.caseIndex!==undefined);
 if(e){
   e.caseIndex+=1;
   A.equal(replay.canRead(JSON.stringify(data)),false);
   A.equal(replay.export(),b.export());
 }
}
if(prior)for(const m of Object.values(prior.lessons)){journey(m,prior.records,3);previous++}
for(const m of Object.values(lessons)){journey(m,R,12);samples++}
console.log({samples,rounds,changes,previous,repeats:repeats.length,examples:repeats.slice(0,10)});
A.deepEqual(repeats.slice(0,10),[]);
