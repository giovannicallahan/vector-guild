/* CPU microbenchmark of score reads only. It exercises the shared set
   across two builds and never touches browser storage or a player profile. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const base=path.resolve(process.argv[2]||path.resolve(__dirname,'../..'));
const R=require(path.join(base,'game/stem/field/records.js'));
const html=fs.readFileSync(path.join(base,'game/learn.html'),'utf8');
for(const [,file] of html.matchAll(/<script src="stem\/worlds\/([\w-]+)\.js">/g)){
 if(file!=='course'&&file!=='atlas')require(path.join(base,'game/stem/worlds',file+'.js'));
}
const slice=CourseCatalog.slice(0,10);
assert.equal(slice.length,10);assert.equal(slice.at(-1).id,'U01-P11');
const idx=CourseProgress.build(slice),courses=slice.map(p=>idx.open(p.id,null));
for(let i=0;i<2;i++){
 const c=courses[i],m=c.lessons[0];
 const send=(type,data={})=>assert.ok(c.db.act(m,{type,...data}));
 send('predict',{idea:0,reason:0,confidence:1});
 for(const t of m.trials)for(const [id,value] of Object.entries(t.values)){
   if(c.page(m.id).values[id]!==value)send('set',{id,value});
 }
 send('guide');
 const check=()=>send('check',{answers:R.task(m,c.page(m.id)).questions.map(q=>q.options?q.answer:String(q.number))});
 check();send('next');check();assert.equal(c.stars(),1);
}
function batch(n){
 let sum=0;
 const start=process.hrtime.bigint();
 for(let i=0;i<n;i++)for(const c of courses)sum+=c.stars();
 const elapsed=process.hrtime.bigint()-start;
 assert.equal(sum,2*n);
 return Number(elapsed)/1e3/n;
}
batch(250);
const times=Array.from({length:15},()=>batch(400)).sort((a,b)=>a-b);
console.log(JSON.stringify({node:process.version,courses:courses.length,passes:6000,unit:'microseconds per header total',median:times[7],min:times[0],max:times.at(-1)}));
