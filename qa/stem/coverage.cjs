/* Keep the audit outside the player. Check live dependency links and learning evidence. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {A,P,C,L,T}=require('./statistics-load.cjs'),R=require('../../game/stem/routes');
const plan=require('../../docs/stem/catalog/curriculum.json').universes[0].planets[0];
global.window={};require('../../game/films/statistics/reels');
const films=window.StatisticsFilms,game=path.resolve(__dirname,'../../game');
const exists=f=>{assert(!f.includes('..')&&fs.statSync(path.join(game,f)).size>0,f)};
const shell=fs.readFileSync(path.join(game,'learn.html'),'utf8');
for(const [,src] of shell.matchAll(/<(?:script|link) [^>]*?(?:src|href)="([^"]+)"/g))exists(src);
const sw=fs.readFileSync(path.join(game,'sw.js'),'utf8'),files=new Set(JSON.parse(sw.match(/var FILES=(\[.*?\]);/)[1]));
function save(name,rows){
 const file=path.resolve(__dirname,'../../docs/stem/'+name+'.csv');
 const text=rows.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\n')+'\n';
 if(process.argv.includes('--write'))fs.writeFileSync(file,text);
 assert.equal(fs.readFileSync(file,'utf8'),text);
}
const rank=['Explorer','Apprentice','Practitioner','Analyst','Analyst','Analyst','Analyst','Analyst','Specialist','Specialist','Researcher','Researcher','Researcher','Master','Scholar'];
const all=P.skills(),visited=new Set(),stack=new Set(),rows=[['Permanent topic or capital ID','Concept','Mission','Version','Universe','Planet','Country','Location','Objective','Rank evidence','Prerequisites','Buildings','Deep links','Film','Cues','Alternative','Lab','Controls','Observation','Model scope','Worked example','Question forms','Transfer','Feedback','Review schedule','Sources','Internal QA','Reviewed','Independent external review']];
const inputs=Object.values(C).map(x=>x.id);
assert.equal(new Set(inputs).size,120);assert.equal(all.length,120);
assert.deepEqual(all.slice().sort(),inputs.sort());
assert.equal(A.cities.length,105);assert.equal(Object.keys(films).length,105);
assert.equal(new Set(Object.values(films).map(f=>f.src)).size,105);
assert.equal(new Set(A.cities.map(x=>x.concept)).size,105);
assert.equal(new Set(A.cities.map(x=>x.name)).size,105);
assert.equal(new Set(Object.values(C).map(x=>x.lab)).size,120);
function visit(id){
 assert(!stack.has(id),'Cycle '+id);if(visited.has(id))return;
 assert(C[id],id);stack.add(id);for(const k of P.needs(P.blank(),id))visit(k);stack.delete(id);visited.add(id);
}
const shapes=new Set(),plots=new Set();let variants=0,answers=0,quantitative=0;
for(const country of A.countries){
 const n=+country.id,source=plan.countries[n-1],cap=P.cap(n);
 assert.equal(source.id,country.catalogId);assert.deepEqual(source.requires,country.prerequisites.map(k=>'U01-P01-C'+k));
 const panel=country.cities.map(x=>x.id);
 for(const id of [...panel,cap]){
   visit(id);
   const spec=C[id],location=A.city(id),film=films[id],lab=L[spec.lab],isCap=id===cap;
   const prerequisite=P.needs(P.blank(),id);
   assert(isCap||location&&source.cities.some(x=>x.id===location.catalogId));
   assert(isCap||film?.lesson===location.concept,id);
   assert(spec.teach&&spec.objective&&spec.worked&&spec.limit&&spec.refs.length&&spec.cases.length>=3,id);
   let controls='Manual counts, build bars, pin, restore missing ID',output='Requests, counts, valid shares and omitted ID';
   if(lab){
     controls=lab.fields.map(f=>f.name+' ('+f.options.join(', ')+')').join(' / ');
     const settings=lab.fields.reduce((rows,f)=>rows.flatMap(row=>f.options.map((_,i)=>row.concat(i))),[[]]);
     const observations=new Set();
     for(const vals of settings){
       const get=()=>lab.observe(vals,0,spec.cases[0]),o=get();variants++;
       assert.deepEqual(o,get(),id);assert(o.headers.length&&o.title&&o.note&&Array.isArray(o.rows),id);
       assert(o.rows.every(row=>row.length===o.headers.length),id+' row width');
       if(o.plot)plots.add(o.plot.kind);
       const raw=JSON.stringify(o,(k,v)=>{if(typeof v==='number')assert(Number.isFinite(v),id+' nonfinite');return v});
       assert(!/NaN|\[object Object\]/.test(raw),id);observations.add(raw);
     }
     assert(observations.size>1,'Static lab '+id);
     const o=lab.observe(lab.fields.map(x=>x.initial||0),0,spec.cases[0]);output=o.headers.join(' / ');
   }else assert.equal(id,'frequency');
   if(film){
     assert.equal(film.seconds,16);assert.equal(film.stills.length,4);
     assert.deepEqual(film.cues.map(x=>x[0]),[0,4,8,12]);
     assert(film.descriptions.length===4&&film.descriptions.every(x=>x.length));
     for(const f of [film.src,film.poster,...film.stills]){exists(f);assert(files.has(f),f)}
   }
   assert.equal(new Set(spec.cases.map(q=>q.scene)).size,spec.cases.length);
   for(const q of spec.cases){
     answers++;assert(q.choices.length>=3&&q.reasons.length>=3&&q.scene&&q.ask,id);
     if(q.numeric){quantitative++;assert(Number.isFinite(q.numeric.answer)&&q.numeric.unit&&(q.numeric.tolerance??0)>=0,id)}
   }
   const extra=StatPractical[id]||[];
   if(extra.length||isCap)assert.equal(extra.length,2,id);
   for(const t of extra){
     assert(t.prompt&&t.title&&t.items.length>=2&&t.feedback&&t.key.length>0,id);shapes.add(t.kind);
     const run={i:extra.indexOf(t),edition:2,work:t.kind==='table'?t.key.map(String):t.key};
     assert.equal(StatConstruction.score(id,run),'correct');assert.equal(StatConstruction.score(id,{...run,work:[]}),'partial');
   }
   const refs=spec.refs.map(k=>{const u=StatLessonSources[k];assert.equal(new URL(u).protocol,'https:',k);return k+' '+u});
   const oracle=n<=4?'early':n<=9?'inference':n<=14?'advanced':'college';
   const check='qa/stem/'+oracle+'-oracle.test.js';assert(fs.existsSync(check));
   rows.push([location?.catalogId||source.id+'-capital',location?.concept||'math.statistics.'+id,id,1,'U01 · Mathematics',plan.id,country.name,
     location?.name||country.capital,spec.objective,rank[n-1],prerequisite.join(' '),isCap?country.capital:'Observatory / '+location.building+' / Field office',
     isCap?'learn.html#city/'+id:['film','lab','office'].map(b=>'learn.html#city/'+id+'/'+b).join(' '),
     film?.src||'Assessment · applies preceding films',film?.cues.map(([t,line])=>id+'@'+t+' '+line).join(' / ')||'Country evidence',
     film?'Transcript, stills and table · '+film.stills.join(' '):'Text, table and keyboard',spec.lab,controls,output,spec.limit,spec.worked,
     ['claim + evidence',...(id==='frequency'?['Tally, bar construction and record repair · new total in cards on extended retry']:[]),...spec.cases.filter(q=>q.numeric).map(q=>q.numeric.unit+' ± '+(q.numeric.tolerance||0)),...extra.map(t=>t.kind+' · '+t.title),...(id==='capital15'?['Human rubric and critique']:[])].join(' / '),
     spec.cases[1].scene,id==='frequency'?'Tally and record feedback, guided chart, fresh cases, generated new-total tally on retry':'Diagnosis by failed criterion, guided example, new case and paired-file review','1, 3, 7, 14, 30, 60 days',refs.join(' | '),'Local verification · '+check,'2026-12-27','Pending']);
 }
}
assert.equal(visited.size,120);assert.equal(shapes.size,4);assert.equal(Object.keys(StatPractical).length,30);
save('statistics-coverage',rows);
const links={
 stats:'frequency mean median mean quartiles quartiles sigma zscores bias sampling capital02 intervals intervals intervals intervals intervals capital07 hypotheses errors pvalues pvalues hypotheses capital08 independent categorical paired categorical categorical capital09 scatter linear residuals linear pearson anova anova variance variance alternatives capital10',
 prob:'events simulation complement counting addition addition conditional conditional independence bayes conditional bayes conditional random expectation variance expectation binomial counting binomial binomial random capital06 poisson normal random random conditional capital06 normal zscores normal normal normal expectation variance sampling clt binomial capital05',
 data:'bars mean median relative design bias',risk:'events expectation independence expectation addition bayes',samples:'bias population bias design missing parameters',forecast:'residuals mean linear intervals prediction comparison',trials:'design paired categorical confounding repeated reproducible',tables:'variables cases median frequency pairs quality'
};
const legacy=[['5.2 realm','Mission','Original key','Title','Action','Related new practice','Topic ID','New credit']];
for(const [realm,list] of Object.entries(links)){
 const items=R.planets().find(x=>x.realm===realm).lessons,targets=list.split(' ');assert.equal(targets.length,items.length,realm);
 items.forEach((x,i)=>{
   const id=targets[i];assert(C[id],id);
   legacy.push([realm,x.mission,realm+'/'+x.mission,x.title,'Keep optional original',id,A.city(id)?.catalogId||P.country(id).catalogId,'None']);
 });
}
save('statistics-legacy',legacy);
console.log('PASS',visited.size,'missions,',answers,'cases,',quantitative,'numeric,',variants,'settings and telescope editor,',shapes.size,'practical modes,',legacy.length-1,'legacy links.',[...plots]);
