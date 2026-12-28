'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const R=require('../../game/stem/field/records.js');
const html=fs.readFileSync(path.join(__dirname,'../../game/learn.html'),'utf8');
for(const [,file] of html.matchAll(/<script src="stem\/worlds\/([\w-]+)\.js">/g)){
 if(file!=='atlas'&&file!=='course')require('../../game/stem/worlds/'+file+'.js');
}
const progress=CourseProgress.build(),store=()=>{
 const values=new Map([['vector-guild-save-v2','legacy'],['mira-fields-v1','old work'],['mira-statistics-v1','preserved']]);
 return {values,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
};
const answers=({questions})=>questions.map(q=>q.options?q.answer:String(q.number));
const master=(c,m)=>{
 const event=(type,fields={})=>assert.ok(c.db.act(m,{type,...fields}),m.id+' '+type+' '+c.db.issue());
 event('predict',{idea:0,reason:0,confidence:1});
 for(const trial of m.trials)for(const [id,value] of Object.entries(trial.values)){
   if(c.page(m.id).values[id]!==value)event('set',{id,value});
 }
 assert.ok(R.ready(m,c.page(m.id)),m.id);
 event('guide');
 event('check',{answers:answers(R.task(m,c.page(m.id)))});
 event('next');
 event('hint');
 event('check',{answers:answers(R.task(m,c.page(m.id)))});
 assert.equal(c.page(m.id).mastered,false);
 event('next');
 event('check',{answers:answers(R.task(m,c.page(m.id)))});
 assert.ok(c.page(m.id).mastered);
};
test('The authored set follows every published ID, has four timed lines and unique, deterministic case combinations',()=>{
 const syllabus=require('../../docs/stem/catalog/curriculum.json').universes.flatMap(u=>u.planets);
 assert.ok(CourseCatalog.length>=10);
 assert.deepEqual(CourseCatalog,syllabus.slice(1,1+CourseCatalog.length));
 assert.equal(Object.keys(PlanetLessons).length,25*CourseCatalog.length);
 const clips=new Set();
 for(const {id} of CourseCatalog){
   const c=progress.open(id);
   assert.equal(c.lessons.length,25);
   for(const m of c.lessons){
     assert.equal(m.lines.length,4);
     assert(!clips.has(m.lines.join(' ')));clips.add(m.lines.join(' '));
     assert.ok(fs.statSync(path.join(__dirname,'../../game/films/worlds',m.id+'.m4a')).size>24000);
     for(const phase of ['transfer','advanced']){
       const signatures=[];
       for(let i=0;i<30;i++){
         const row=m[phase](i);
         assert.deepEqual(row,m[phase](i));
         for(const q of row.questions){
           assert.ok(q.why&&q.clue,m.id);
           if(q.options){
             assert.equal(q.options.length,new Set(q.options).size,m.id+' '+phase+' '+i);
             assert.ok(q.options[q.answer]);
           }else assert.ok(Number.isFinite(q.number));
         }
         signatures.push(JSON.stringify([row.scene,...row.questions.map(q=>q.ask)]));
       }
       for(let n=1;n<signatures.length;n++)assert.notEqual(signatures[n-1],signatures[n],m.id+' '+phase+' has adjacent duplicate '+n);
     }
   }
 }
});
for(const p of CourseCatalog){
 test(p.name+' evidence chain from first prediction through critique, restore and disallowed bypass',()=>{
   const storage=store(),before=[...storage.values],c=progress.open(p.id,storage);
   assert.equal(c.rank(),'Explorer');assert.equal(c.stars(),0);
   assert.deepEqual([...storage.values],before);
   const project=PlanetLessons[c.project];
   assert.equal(c.db.act(project,{type:'predict',idea:0,reason:0,confidence:0}),false);
   for(const [n,k] of p.countries.entries()){
     const cap=PlanetLessons[k.id+'-CAP'];
     for(const city of [...k.cities].reverse()){
       assert.equal(c.unlocked(cap.id),false);
       assert.equal(c.db.act(cap,{type:'predict',idea:0,reason:0,confidence:0}),false);
       assert.ok(c.unlocked(city.id));
       master(c,PlanetLessons[city.id]);
     }
     assert.equal(c.rank(),CourseProgress.ranks[n]);assert.ok(c.unlocked(cap.id));
     master(c,cap);
     assert.equal(c.rank(),CourseProgress.ranks[n+1]);
     assert.equal(c.stars(),(n+1)*4);
   }
   assert.equal(c.resume().id,project.id);master(c,project);
   assert.equal(c.rank(),'Master');assert.equal(c.stars(),24);assert.equal(c.resume().id,project.id);
   assert.ok(c.db.act(project,{type:'practice'}));
   const challenge=R.task(project,c.page(project.id));
   const wrong=answers(challenge);wrong[0]=challenge.questions[0].options?(wrong[0]+1)%challenge.questions[0].options.length:String(+wrong[0]+21);
   assert.ok(c.db.act(project,{type:'check',answers:wrong}));
   assert.ok(c.db.act(project,{type:'check',answers:answers(challenge)}));
   assert.equal(c.rank(),'Master');assert.equal(c.stars(),24);
   assert.ok(c.db.act(project,{type:'next'}));
   assert.ok(c.db.act(project,{type:'check',answers:answers(R.task(project,c.page(project.id)))}));
   assert.equal(c.rank(),'Scholar');assert.equal(c.stars(),25);assert.equal(c.resume(),null);
   assert.equal(progress.open(p.id,storage).rank(),'Scholar');
   const copy=progress.open(p.id,store()),data=c.db.export();
   assert.ok(copy.db.restore(data));assert.equal(copy.rank(),'Scholar');assert.equal(copy.stars(),25);
   assert.equal(copy.db.export(),data);
   const bad=JSON.parse(data);
   bad.streams=Object.fromEntries(Object.entries(bad.streams).filter(([k])=>!k.startsWith(p.countries[0].cities[0].id)));
   const clean=progress.open(p.id,store());
   assert.equal(clean.db.canRead(JSON.stringify(bad)),false);assert.equal(clean.db.restore(JSON.stringify(bad)),false);
   assert.equal(clean.stars(),0);
   for(const other of CourseCatalog.filter(x=>x!==p)){
     const foreign=progress.open(other.id,storage);
     assert.equal(foreign.stars(),0);assert.equal(foreign.db.restore(data),false);
   }
   assert.deepEqual([...storage.values].slice(0,3),before);assert.equal(storage.values.size,4);
 });
}
test('Two tabs, export-only recovery and offline memory leave existing records intact',()=>{
 const storage=store(),id=CourseCatalog[0].id,c=progress.open(id,storage),other=progress.open(id,storage),m=c.lessons[0];
 master(c,m);
 assert.equal(other.db.act(m,{type:'predict',idea:0,reason:0,confidence:2}),false);
 assert.match(other.db.issue(),/another tab/i);
 const data=c.db.export();assert.equal(storage.getItem(CourseProgress.key(id)),data);
 storage.setItem(CourseProgress.key(id),'old unreadable journal');
 const damaged=progress.open(id,storage);assert.ok(damaged.db.locked());assert.equal(damaged.db.export(),'old unreadable journal');
 assert.equal(damaged.db.restore('wrong'),false);
 assert.equal(storage.getItem(CourseProgress.key(id)),'old unreadable journal');
 assert.ok(damaged.db.restore(data));assert.equal(damaged.stars(),1);
 const mem=progress.open(id,{getItem:()=>null,setItem(){throw Error('quota exceeded')}});
 master(mem,m);assert.match(mem.db.issue(),/memory/i);
 const newTab=progress.open(id,store());assert.ok(newTab.db.restore(mem.db.export()));assert.equal(newTab.stars(),1);
});
test('Independent project keys from the displayed scenarios, including every critique type',()=>{
 for(let i=0;i<180;i++)for(const stage of ['transfer','advanced']){
   for(const p of CourseCatalog.slice(0,3)){
     const {scene,questions:q}=PlanetLessons[p.id+'-PROJECT'][stage](i);
     assert.equal(q.length,6);
     const key=j=>q[j].options[q[j].answer];
     const numbers=scene.match(/\d+(?:\.\d+)?/g).map(Number);
     if(p.id==='U01-P02'){
       const [cases,e,west]=numbers;
       // Enumerate every conserved integer split, minimizing proportional discrepancies.
       const choices=Array.from({length:cases+1},(_,n)=>n).sort((a,b)=>Math.abs(a*(e+west)-cases*e)-Math.abs(b*(e+west)-cases*e)||b-a);
       assert.equal(q[2].number,choices[0]);
       assert.equal(q[3].number,stage==='advanced'?Math.round(cases*e/(e+west))+Math.round(cases*west/(e+west))-cases:.5);
       assert.match(key(1),stage==='advanced'?/tie/:/larger fractional/);
     }else if(p.id==='U01-P03'){
       const [,limit,base,a,flat,early,k,late]=numbers;
       const ties=[];
       let A=base,B=flat;
       for(let j=0;j<=30;j++){
         if(A===B)ties.push(j);
         A+=a;B+=j<k?early:late;
       }
       assert.equal(ties.length,2);assert.ok(ties[0]<=limit);
       assert.equal(q[2].number,ties[0]);
       assert.equal(q[3].number,stage==='advanced'?ties[1]-limit:ties[1]);
       assert.equal(key(1),flat+' + '+k+' + '+late+'(x − '+k+')');
     }else if(p.id==='U01-P04'){
       const [a,b,c,d,edge,delta,clear]=numbers;
       let tiles=0;
       for(let row=0;row<b;row++)for(let col=0;col<a;col++)if(row>=d||col<a-c)tiles++;
       assert.equal(q[2].number,tiles*edge*edge);
       assert.equal(q[3].number,a*delta);
       assert.equal(key(5).includes('fit the clearance'),a*delta<=clear);
     }
   }
 }
});

test('Score polling leaves idle journals alone and refreshes after credit or restoration',()=>{
 let reads=0;
 const watch={...R,open(...args){
   const base=R.open(...args);
   return {...base,page(m){reads++;return base.page(m)}};
 }};
 const roster=CourseProgress.build(CourseCatalog,PlanetLessons,watch);
 const all=CourseCatalog.map(p=>roster.open(p.id,store()));
 const total=()=>all.reduce((n,c)=>n+c.stars(),0);
 assert.equal(total(),0);assert.equal(reads,0);
 const c=all[0],target=c.lessons[0];
 master(c,target);assert.equal(total(),1);
 const before=reads;
 for(let i=0;i<250;i++)assert.equal(total(),1);
 assert.equal(reads,before);
 const other=roster.open(c.p.id,store());
 assert.equal(other.stars(),0);
 assert.ok(other.db.restore(c.db.export()));
 assert.equal(other.stars(),1);
 assert.equal(other.db.lastAt(),c.db.lastAt());
 assert.equal(other.db.restore('not valid'),false);
 assert.equal(other.stars(),1);
});

test('All curriculum links have two grounded practice forms and a route back to the referenced concept',()=>{
 for(const world of CourseCatalog){
   const links=CourseBridges.tasks(world,progress.sites);
   assert.equal(links.length,world.bridges.length,world.id);
   for(const [idx,row] of links.entries()){
     const source=world.bridges[idx];
     if(source==='U01-P01')assert.equal(row.site.route,'#city/cases');
     else{
       assert.equal(row.site.p.id,source);
       assert.ok(row.site.m?.id===row.site.id);
     }
     const seen=new Set();
     for(let k=0;k<2;k++){
       const q=row.caseAt(k);
       assert.ok(q.why&&q.choices[q.answer]);
       assert.equal(new Set(q.choices).size,3);
       assert.ok(!seen.has(q.ask));seen.add(q.ask);
     }
   }
 }
});
