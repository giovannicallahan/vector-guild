/* Specific feedback: notes match real wrong options, and numeric hints never give the answer away. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const game=path.resolve(__dirname,'../../game');
const w={console,location:{hash:''},matchMedia:()=>({matches:false}),addEventListener(){}};
w.window=w;w.document={createElement:()=>({getContext:()=>null,style:{}}),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]};
vm.createContext(w);
for(const [,f] of fs.readFileSync(path.join(game,'learn.html'),'utf8').matchAll(/script src="([^"]+)"/g))
 if(/stem\/(syllabus|field\/(records|pond|mechanisms|laboratory|evidence|systems|locations|feedback)|worlds\/(?!course|atlas|bridges))/.test(f))
  vm.runInContext(fs.readFileSync(path.join(game,f),'utf8'),w,{filename:f});
const {notes,explain,number}=w.FieldFeedback,sites=w.CourseProgress.build().sites;
let first=0;
for(const [id,s] of sites){
 if(!/-C01-T01$/.test(id)||!s.m)continue;first++;
 const wrong=[].concat(s.m.guide).filter(q=>q.options).flatMap(q=>q.options.filter((_,i)=>i!==q.answer));
 assert.deepEqual(Object.keys(notes[id]||{}).sort(),[...new Set(wrong)].sort(),id);
}
assert.equal(first,67);
assert.ok(Object.keys(notes).every(id=>sites.get(id)?.m),'A note has no lesson');
assert.match(number(6,'-6'),/sign/);assert.match(number(6,'−6'),/sign/);
assert.match(number(.25,'25'),/power of ten/);assert.match(number(.25,'4'),/upside down/);
assert.match(number(3.14159,'3.1'),/Very close, but slightly too low/);
assert.doesNotMatch(number(991.15,'976.15'),/Very close/);assert.doesNotMatch(number(1025.58,'1016'),/Very close/);
assert.match(number(-4,'-9'),/too low/);assert.match(number(0,'2'),/too high/);
assert.doesNotMatch(number(5,'6'),/\d/);assert.equal(number(5,'5'),'');
let checked=0;
for(const [,s] of sites){
 if(!s.m)continue;
 for(const q of [].concat(s.m.guide)){
  if(q.options)q.options.forEach((_,i)=>{if(i!==q.answer){assert.ok(explain(s.m,q,i));checked++}});
  else for(const v of [q.number+3,-q.number||2,q.number*10||9]){if(w.FieldRecords.grade(q,String(v))===false){assert.ok(explain(s.m,q,String(v)));checked++}}
 }
}
// Later cases reuse the same option words with different facts.
let later=0;
for(const id of Object.keys(notes)){
 const m=sites.get(id).m,asks=new Set([].concat(m.guide).map(q=>q.ask)),written=new Set(Object.values(notes[id]));
 for(const phase of ['transfer','advanced'])for(let i=0;i<6;i++)for(const q of m[phase](i).questions){
  if(!q.options||asks.has(q.ask))continue;
  q.options.forEach((_,k)=>{if(k!==q.answer){assert.ok(!written.has(explain(m,q,k)),id+' '+q.ask);later++}});
 }
}
assert.ok(later>50);
console.log('PASS',first,'first lessons and',checked,'wrong answers explained');
