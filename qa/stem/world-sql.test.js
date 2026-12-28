'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/sql.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[5].planets[5];
const ids=planet.countries.flatMap(c=>[...c.cities.map(t=>t.id),c.id+'-CAP']);
const bank=Object.fromEntries(ids.map(id=>[id,globalThis.PlanetLessons[id]]));
const missions=Object.values(bank);
const all=m=>m.controls.reduce((st,c)=>st.flatMap(z=>c.options.map((_,v)=>({...z,[c.id]:v}))),[{}]);
const answers=q=>q.options?q.options[q.answer]:q.number;
const reply=q=>q.options?q.answer:String(q.number);
function solution(q,expected){
  if(expected instanceof RegExp)A.match(answers(q),expected,q.ask);
  else A.equal(answers(q),expected,q.ask);
  A.equal(R.grade(q,reply(q)),true);
  if(q.options){
    A.equal(q.options.length,new Set(q.options).size);
    for(const [j] of q.options.entries())A.equal(R.grade(q,j),q.answer===j);
    A.equal(R.grade(q,q.options.length),null);
  }else{
    A.ok(q.unit&&q.numericTolerance>=0&&q.numericTolerance<0.01);
    A.equal(R.grade(q,''),null); A.equal(R.grade(q,String(q.number+1)),false);
  }
  A.ok(q.ask&&q.clue&&q.why);
}
// Interpretations of the public prediction, mechanism and guided check.


const first=[
 [/single observation/,/share it/,'reading_id',10,/reading id/,12,/Site with tick/],
 ['WHERE',/Repeated/,4,6,'One.',7,'Two.'],
 ['No.',/complete key/,/larger id/,11,/Either/,16,/Either/],
 ['tick ASC, id DESC',/different tied/,3,22,/all pairs/,24,/still primary/],
 ['OR',/group conditions/,5,11,/suffices/,1,/both tests/],
 ['v IS NULL',/unknown/,2,11,/unknown/,10,/unknown/],
 [/selected values/,/different pairs/,2,7,/only combines/,16,/only combines/],
 ['v = 0',/imputed zero/,6,3,/originally missing/,15,/originally missing/],
 [/represented site/,/combine/,3,7,/All observations/,16,/one site and day/],
 ['COUNT(*)',/contribute once/,2,11,/Include it/,10,/Include it/],
 ['HAVING',/changes the rows/,2,10,'Only C.',20,'B and C.'],
 [/COUNT\(\*\) per group/,/NULL observations/,3,14,/ignores NULL/,11,/unknown/],
 [/Three pairs/,/no qualifying/,5,10,/matching pair/,9,/matching pair/],
 [/padded row/,/does not pass/,6,17,/Yes, each/,8,/No, their padded/],
 [/Six/,/several pairs/,8,12,/Sum the reading/,23,/Sum the reading/],
 ['r.id IS NULL',/padded row is counted/,3,3,/reading id/,5,/reading id/],
 [/outer station/,/Supply no value/,5,35,'No.',58,'No.'],
 [/named result/,/Site rows/,10,22,/this statement/,12,/this statement/],
 [/aggregate for/,/breaks ties/,3,22,'Four.',15,'Four.'],
 ['1, 1, 3',/distinguish/,2,9,/separate final/,6,/separate final/],
 [/ordered result/,/storage costs/,68,33,/timing/,32,/timing/],
 ['site, tick',/still inspected/,31,18,/site-first/,21,/site-first/],
 [/original view/,/End the old/,17,27,/ordering only/,30,/ordering only/],
 [/COUNT\(DISTINCT s.site\)/,/Intervening/,2,13,/They match/,14,/snapshot is later/]
];
test('All 18 SQL cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U06-P06-')).sort(),[...ids].sort());
  A.equal(new Set(missions.map(m=>m.title)).size,24);
  A.equal(new Set(missions.map(m=>m.prediction.answer)).size,3);
  A.equal(new Set(missions.map(m=>m.reason.answer)).size,3);
  missions.forEach((m,i)=>{
    A.equal(m.id,ids[i]);A.equal(m.city,ids[i]);A.equal(m.subject,planet.name);
    A.equal(m.lines.length,4);
    for(const sentence of m.lines)A.ok(/^[a-zA-Z ,.?']+(?:’[a-zA-Z ,.?']+)*$/.test(sentence)&&[5,6,7,8].includes(sentence.split(' ').length),sentence);
    A.equal(new Set(m.trials.map(a=>JSON.stringify(a.values))).size,m.trials.length);
    A.ok(m.trials.length>=2);
    [m.prediction,m.reason,...m.guide,...m.transfer(0).questions,...m.advanced(0).questions].forEach((q,j)=>solution(q,first[i][j]));
  });
});
const integers=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
const oracles=[
 (r,a,b)=>A.equal(+r[3],[1,3,2][a]),
 (r,a,b)=>{A.equal(+r[0],b+1);A.equal(+r[1],[5,3,2][a]);},
 (r,a,b)=>{A.equal(r[0],a?'10, 9, 9, 8, 8':'8, 8, 9, 9, 10');A.equal(r[2],b?'Yes':'No');},
 (r,a,b)=>A.equal(r[1],[['11, 13','13, 11'],['14, 12','14, 15']][a][b]),
 (r,a,b)=>A.equal(+r[2],[[2,2,1],[5,4,4]][a][b]),
 (r,a,b)=>A.equal(+r[1],[[1,1,0],[1,0,1],[0,0,0]][a][b]),
 (r,a,b)=>A.equal(+r[1],b?[2,4,5][a]:5),
 (r,a,b)=>{A.equal(+r[2],[[1,2],[0,1],[1,1]][a][b]);A.equal(+r[3],[1,0,1][a]);},
 (r,a,b)=>A.equal(+r[1],[[2,2],[3,3],[4,3]][a][b]),
 (r,a,b)=>A.equal(+r[1],[[5,4,3],[3,2,2],[2,2,2]][a][b]),
 (r,a,b)=>A.equal(+r[2],[[2,2,1],[2,2,0],[2,1,0]][a][b]),
 (r,a,b)=>{const counts=[[3,2],[2,2],[2,1]][a];A.equal(+r[3],b?counts[2-b]:0);A.equal(+r[4],a||b===2?0:1);},
 (r,a,b)=>A.equal(+r[1],[[5,1,1],[3,1,0],[2,0,1]][a][b]),
 (r,a,b)=>A.equal(+r[0],[[6,3,3],[4,2,2],[3,2,2]][a][b]),
 (r,a,b)=>A.equal(+r[2],[[1,2,3],[2,4,6],[3,6,9]][a][b]),
 (r,a,b)=>{A.equal(r[1],['C','B, C','A, C'][a]);A.equal(+r[2],b&&a!==2?1:0);},
 (r,a,b)=>{A.equal(+r[1],b?[3,3,2,2,3][a]:2.5);A.equal(r[2],[0,3].includes(a)?'Yes':'No');},
 (r,a,b)=>A.equal(r[1],(b?['5','5','3','NULL']:['2','2','1','0'])[a]),
 (r,a,b)=>A.equal(r[1],[['4, 4, 4, 6, 10','4, 4, 0, 2, 6'],['4, 4, 6, 0, 4','4, 4, 2, 0, 4']][a][b]),
 (r,a,b)=>A.equal(r[1],[['1, 1, 3, 1, 2','1, 1, 2, 1, 2','1, 2, 3, 1, 2'],['1, 1, 4, 3, 5','1, 1, 3, 2, 4','1, 2, 4, 3, 5']][a][b]),
 (r,a,b)=>A.equal(+r[1],b?[3,2,0][a]:5),
 (r,a,b)=>{A.equal(+r[1],a?4:b?1:3);A.equal(+r[3],a?(b?3:1):0);},
 (r,a,b)=>A.equal(+r[2],b?[5,6,8][a]:5),
 (r,a,b)=>{A.equal(+r[0],b===2&&a?3:2);A.equal(+r[1],a&&b?3:2);A.equal(+r[2],b?(a===2?7:6):5);}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 168 control states have an independent calculation and a different illustrated readout within each mission',()=>{
  let count=0;
  missions.forEach((m,i)=>{
    const set=new Set();
    for(const values of all(m)){
      const data=m.experiment(values);
      A.ok(data.note&&data.ready&&data.task&&data.rows.length>1);
      oracles[i](data.rows.map(row=>row[1]),...Object.values(values));
      const svg=m.draw({mode:'experiment',data,values,time:16});
      frame(svg);set.add(svg);count++;
      A.equal(svg,m.draw({mode:'experiment',values,motion:false}));
    }
    A.equal(set.size,all(m).length,m.id);
  });
  A.equal(count,168);
});
test('Four distinct illustrations, continuous movement and deterministic stills per narration',()=>{
  for(const m of missions){
    const scenes=new Set();
    for(let i=0;i<4;i++){
      const early=i*4+.25,late=i*4+3.75;
      const svg=m.draw({time:early});frame(svg);
      A.notEqual(svg,m.draw({time:late}),m.id);
      const still=m.draw({time:early,motion:false});
      A.equal(still,m.draw({time:late,motion:false}));
      scenes.add(still.split('</defs>')[1].replace(/orbdb\d+i/g,'key'));
    }
    A.equal(scenes.size,4,m.id);
  }
});

test('Sixty-six rounds keep retry prompts distinct, with valid numeric and choice keys',()=>{
  missions.forEach(m=>{
    for(const phase of ['transfer','advanced']){
      const seen=new Set(),numeric=[new Set(),new Set()];
      for(const i of [...integers(0,63),99999,100002]){
        const item=m[phase](i);
        A.ok(!seen.has(item.scene),m.id+' repeated '+phase+' round '+i);
        seen.add(item.scene);
        for(const [j,q] of item.questions.entries()) {
          if(q.options) A.equal(new Set(q.options).size,q.options.length);
          else {
            A.ok(Number.isFinite(q.number)&&q.number>=0);
            numeric[j].add(q.number);
            if(q.numericTolerance>=.005)A.equal(R.grade(q,q.number.toFixed(2)),true);
          }
          A.equal(R.grade(q,reply(q)),true);
        }
      }
      for(const values of numeric)A.notEqual(values.size,1,m.id+' constant numerical response in '+phase);
    }
  });
});
test('Synthetic journal rejects incomplete and wrong work, advances assisted rounds, reloads mastery and records later reviews',()=>{
  let copy=null;
  const storage={getItem:()=>copy,setItem:(_,v)=>{copy=v;}};
  let log=R.open(storage,bank);
  for(const m of missions){
    const act=(type,fields={})=>A.equal(log.act(m,{type,...fields}),true,m.id+' '+type);
    const check=()=>act('check',{answers:R.task(m,log.page(m)).questions.map(reply)});
    act('predict',{idea:0,reason:1,confidence:2});
    A.equal(log.act(m,{type:'guide'}),false);
    for(const t of m.trials){
      for(const [id,value] of Object.entries(t.values))if(log.page(m).values[id]!==value)act('set',{id,value});
      act('pin');
    }
    A.ok(R.ready(m,log.page(m)));
    act('guide');check();act('next');
    const questions=R.task(m,log.page(m)).questions,answers=questions.map(reply);
    const bad=questions[0];answers[0]=bad.options?(bad.answer+1)%3:String(bad.number+1);
    act('check',{answers}); A.equal(log.page(m).passed,false);
    check();A.equal(log.page(m).mastered,false);act('next');
    A.equal(log.page(m).round,1);check();
    A.ok(log.page(m).mastered);A.equal(log.page(m).phase,'done');
    act('practice');act('hint');check();act('next');check();A.equal(log.page(m).recalls,1);
    A.equal(log.page(m).nextReviewRound,2);
  }
  const restored=R.open(storage,bank);A.equal(restored.locked(),false);
  missions.forEach(m=>A.deepEqual(restored.page(m),log.page(m)));
});
test('No adjacent complete answer set repeats over a full case cycle',()=>{
  for (const m of missions)for(const phase of ['transfer','advanced']){
    let previous;
    for(let i=0;i<=192;i++){
      const keys=m[phase](i).questions.map(answers);
      A.notDeepEqual(keys,previous,m.id+' '+phase+' '+i);
      previous=keys;
    }
  }
});
test('Independent SQL queries over immutable synthetic fixtures match every workshop',t=>{
  if(!require('node:module').isBuiltin('node:sqlite'))return t.skip('Native cross-check requires Node with node:sqlite');
  const {DatabaseSync}=require('node:sqlite'),db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  db.exec("CREATE TABLE r(id INTEGER PRIMARY KEY,site TEXT NOT NULL,tick INTEGER,v INTEGER);"+
    "INSERT INTO r VALUES(11,'A',8,4),(12,'A',9,NULL),(13,'B',8,0),(14,'B',10,4),(15,'A',9,2);"+
    "CREATE TABLE s(site TEXT NOT NULL PRIMARY KEY);INSERT INTO s VALUES ('A'),('B'),('C');"+
    "CREATE TABLE grade(region TEXT,site TEXT,score INTEGER);INSERT INTO grade VALUES ('N','A',9),('N','B',9),('N','C',6),('S','D',8),('S','E',5);"+
    "CREATE INDEX site_tick ON r(site,tick);CREATE INDEX tick_site ON r(tick,site);");
  // These fixed queries receive only constants and enumerated fixture indices.
  const values=(sql,...params)=>db.prepare(sql).all(...params).map(x=>Object.values(x)[0]);
  const count=(sql,...p)=>values(sql,...p)[0];
  const names=xs=>xs.length?xs.join(', '):'None';
  const sites=['A','B','C'],pred=['1',"site='A'","site='B'"],scope=['1','v IS NOT NULL','v>=2'];
  let checked=0;
  for(const [k,m] of missions.entries())for(const controls of all(m)){
    const {a,b}=controls,v=m.experiment(controls).rows.map(r=>r[1]);checked++;
    const order=' ORDER BY tick '+(a?'DESC':'ASC')+', id '+(b===1?'DESC':'ASC');
    const source=['1',"s.site IN ('A','C')","s.site IN ('B','C')"][a];
    const join=" ON s.site=r.site AND "+['1','r.v IS NULL','r.v=0'][b]+' WHERE '+source;
    switch(k){
      case 0:{const key=['id','site','tick'][a];A.equal(+v[3],count('SELECT COUNT(*) FROM r WHERE '+key+'=(SELECT '+key+' FROM r WHERE id=?)',11+b));break;}
      case 1:A.equal(+v[1],values('SELECT '+(b?'id,v':'site')+' FROM r WHERE '+pred[a]).length);break;
      case 2:if(b)A.equal(v[1],names(values('SELECT id FROM r ORDER BY tick '+(a?'DESC':'ASC')+', id '+(b===2?'DESC':'ASC'))));
        else A.equal(v[0],names(values('SELECT tick FROM r ORDER BY tick '+(a?'DESC':'ASC'))));break;
      case 3:A.equal(v[1],names(values('SELECT id FROM r'+order+' LIMIT 2')));break;
      case 4:A.equal(v[1],names(values("SELECT id FROM r WHERE site='A' "+(a?'OR':'AND')+' v>=? ORDER BY id',2*b)));break;
      case 5:A.equal(v[0],names(values('SELECT id FROM r WHERE '+pred[b]+' AND '+['v IS NULL','v=0','v=NULL'][a])));break;
      case 6:A.equal(+v[1],values('SELECT '+(b?'DISTINCT ':'')+['site','v','site,v'][a]+' FROM r').length);break;
      case 7:A.equal(+v[2],count('SELECT COUNT(*) FROM r WHERE '+pred[a]+' AND '+(b?'COALESCE(v,0)':'v')+'=0'));break;
      case 8:A.equal(+v[1],values('SELECT COUNT(*) FROM r WHERE '+scope[b]+' GROUP BY '+['site','tick','v'][a]).length);break;
      case 9:A.equal(+v[1],count('SELECT COUNT('+['*','v','DISTINCT v'][b]+') FROM r WHERE '+pred[a]));break;
      case 10:A.equal(v[1],names(values('SELECT site FROM r WHERE '+scope[a]+' GROUP BY site HAVING COUNT(*)>=? ORDER BY site',b+1)));break;
      case 11:A.equal(+v[2],count('SELECT COUNT(v) FROM r WHERE '+scope[a]+' AND '+pred[b]));break;
      case 12:A.equal(+v[1],count('SELECT COUNT(*) FROM s JOIN r'+join));break;
      case 13:A.equal(+v[0],count('SELECT COUNT(*) FROM s LEFT JOIN r'+join));break;
      case 14:A.equal(+v[2],count('WITH x(i) AS (VALUES(1),(2),(3)) SELECT COUNT(*) FROM x p CROSS JOIN x q WHERE p.i<=? AND q.i<=?',a+1,b+1));break;
      case 15:A.equal(v[0],names(values('SELECT DISTINCT s.site FROM s LEFT JOIN (SELECT * FROM r WHERE '+pred[a]+') t ON t.site=s.site WHERE '+(b?'t.v':'t.id')+' IS NULL ORDER BY s.site')));break;
      case 16:A.equal(+v[1],count('SELECT (SELECT AVG(v) FROM r y WHERE '+(b?'y.site=x.site':'1')+') FROM r x WHERE x.id=?',11+a));break;
      case 17:A.equal(v[1],String(count('WITH g AS (SELECT site,COUNT(*) n FROM r GROUP BY site) SELECT '+(b?'SUM(n)':'COUNT(*)')+' FROM g WHERE n>=?',a+1)??'NULL'));break;
      case 18:A.equal(v[1],names(values('SELECT SUM(v) OVER ('+(a?'PARTITION BY site ':'')+'ORDER BY tick,id ROWS BETWEEN '+(b?'1':'UNBOUNDED')+' PRECEDING AND CURRENT ROW) FROM r ORDER BY '+(a?'site,':'')+'tick,id')));break;
      case 19:A.equal(v[1],names(values('SELECT '+['RANK','DENSE_RANK','ROW_NUMBER'][b]+'() OVER ('+(a?'':'PARTITION BY region ')+'ORDER BY score DESC'+(b===2?',site':'')+') FROM grade ORDER BY site')));break;
      case 20:A.equal(v[2],names(values('SELECT id FROM r '+(b?'INDEXED BY site_tick':'NOT INDEXED')+' WHERE site=? ORDER BY id',sites[a])));break;
      case 21:A.equal(v[2],names(values('SELECT id FROM r INDEXED BY '+(a?'tick_site':'site_tick')+' WHERE site=? AND tick<=9 ORDER BY id',sites[b])));break;
      case 22:{// Versioned rows stand in for two fixed snapshots. No WAL files.
        const q='WITH extra(i) AS (VALUES(1),(2),(3)) SELECT COUNT(*) FROM (SELECT id FROM r UNION ALL SELECT i+20 FROM extra WHERE i<=?)';
        A.equal(+v[2],count(q,b?[0,1,3][a]:0));break;}
      case 23:{
        const q="WITH observed AS (SELECT site FROM r UNION ALL SELECT 'A' WHERE ? UNION ALL SELECT 'C' WHERE ?) ";
        A.equal(+v[0],count(q+'SELECT COUNT(*) FROM s WHERE EXISTS(SELECT 1 FROM observed t WHERE t.site=s.site)',Number(b===2&&a!==1),Number(b===2&&a!==0)));
        A.equal(+v[1],count(q+'SELECT COUNT(DISTINCT s.site) FROM s INNER JOIN observed t ON s.site=t.site',Number(b!==0&&a!==1),Number(b!==0&&a!==0)));break;}
      default:A.fail('Unexpected workshop');
    }
  }
  A.equal(checked,168);
});
test('All 768 generated rank and snapshot cases preserve the stated denominator',()=>{
  for(const phase of ['transfer','advanced'])for(let i=0;i<192;i++){
    const ranking=missions[19][phase](i),snapshot=missions[23][phase](i);
    const [levels,duplicates]=ranking.scene.match(/\d+/g).map(Number);
    solution(ranking.questions[0],1+levels*(ranking.questions[0].ask.includes('DENSE')?1:duplicates));
    solution(ranking.questions[1],/separate final/);
    const [allSites,initialSilent,newReports]=snapshot.scene.match(/\d+/g).map(Number);
    A.ok(newReports<=initialSilent);
    solution(snapshot.questions[0],allSites-(initialSilent-newReports));
    solution(snapshot.questions[1],snapshot.scene.includes('opposite sides')?/second includes more/:/They match/);
  }
});
