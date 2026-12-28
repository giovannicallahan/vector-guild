'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/javascript.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[5].planets[2];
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
  ['"7"',/types differ/,'"boolean"','"number"','true','"string"','true'],
  ['"42"',/Both operands/,'"205"','14',/Numeric addition/,'"1321"',/Text concatenation/],
  ['false','x >= limit',2,/Quiet/,/Below/,/Alert/,/Equal to/],
  [/joined text/,/Convert both/,15,'"112"',13,'1202',14],
  ['0',/begin at zero/,8,7,'undefined',10,'undefined'],
  ['row[k]',/dot version/,7,8,'east',25,'east'],
  [/Successive element/,/next is checked/,2,10,/excludes equality/,9,/includes equality/],
  [/numeric zero/,/zero is falsy/,4,4,/finite measurement/,7,/no data/],
  [/inner binding/,/inner let/,4,16,/separate inner/,26,/existing outer/],
  [/current value/,/different binding/,9,11,/live read/,8,/separate primitive/],
  ['values.map(f)',/during mapping/,8,10,/unchanged/,22,/first map/],
  [/final counter/,/own binding/,5,5,/All of them/,11,/outside the array/],
  [/status span/,/replaces the descendants/,0,8,/No elements/,16,/No elements/],
  [/The icon/,/element handling/,'currentTarget',4,/Ancestor 1/,3,/Ancestor 2/],
  [/first control/,/restores/,/Cancel/,'Apply',/opener/,'Cancel',/opener/],
  [/native button/,/twice/,6,8,/Filter opener/,2,/Results heading/],
  [/current task/,/drains queued/,2,6,/current script/,10,/Behind existing/],
  ['9',/undefined/,'12','14',/plain number/,'0',/No return/],
  [/next promise fulfills/,/finally handler/,4,13,/outcome is preserved/,3,/older/],
  [/completion order/,/latest issued/,/Request 5/,27,/First reply/,28,/First reply/],
  [/current export/,/primitive once/,12,8,/primitive copy/,12,/live imported/],
  [/field values/,/comparison and replay/,/Old Jetty, new Ridge/,10,/unchanged/,1,/last HOME/],
  [/original function/,/timer to clear/,1,1,/identity/,9,/capture flag/],
  [/every visit adds/,/restores both/,4,0,/Both counts/,13,/Only listeners/]
];
test('All 18 JavaScript cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U06-P03-')).sort(),[...ids].sort());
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
const stations=['Ridge','Jetty','Pine'];
const oracles=[
 (r,a,b)=>{const val=[7,'7',true][a];A.equal(r[2],JSON.stringify(b?val===7:typeof val));},
 (r,a,b)=>A.equal(r[1],[['10','"82"'],['"82"','"82"'],['"082"','"082"']][a][b]),
 (r,a,b)=>A.equal(r[2],['QQQ','QAA','AAQ'][a][b]==='Q'?'Quiet':'Alert'),
 (r,a,b)=>{const joined=a===2?'1203':'123';A.equal(r[1],[JSON.stringify(joined),'15',joined][b]);A.equal(r[3],b===1?'Yes':'No');},
 (r,a,b)=>A.equal(r[2],['3','8','5',a?'0':'undefined'][b]),
 (r,a,b)=>A.equal(+r[2],b?4:[16,9,4][a]),
 (r,a,b)=>A.equal(r[1],[['4, 7','4, 7','4, 0'],['9, 3','9','0, 2'],['4, 6, 8','4, 6, 8','2, 4, 6, 8']][a][b]),
 (r,a,b)=>A.equal(r[2],[['3','Text included'],['2','3'],['No data','Text included']][a][b]),
 (r,a,b)=>A.equal(r[1],[['Ridge','Pine','Ridge'],['Ridge','Pine','Pine']][a][b]),
 (r,a,b)=>A.equal(r[2],b?'Ridge':stations[1+a]),
 (r,a,b)=>A.equal(r[1],[['3, 6, 9','4, 10, 16','true, false, true'],['6, 5, 2','10, 8, 2','false, true, false']][a][b]),
 (r,a,b)=>{A.equal(+r[1],a===1?3:b);A.equal(r[2],a===1?'No station':stations[b]);},
 (r,a,b)=>A.equal(r[2],a===0&&b?'Removed':'Present'),
 (r,a,b)=>A.deepEqual(r.slice(0,2),[a?'Button':'Icon',b?'Panel':'Button']),
 (r,a,b)=>A.equal(r[1],['Apply/Cancel/Filter','Cancel/Choice/Filter','Choice/Apply/Filter'][a].split('/')[b]),
 (r,a,b)=>A.deepEqual(r,[a?'2':'1',b?'Results heading':'Filter',a?'No':'Yes']),
 (r,a,b)=>A.equal(r[2],b?'Sync → Job A → Job B → Timer':'Sync → Job A → Timer'),
 (r,a,b)=>A.equal(r[2],b===1?'undefined':a?'11':'6'),
 (r,a,b)=>{A.equal(r[2],'1');A.equal(r[3],a?(b?'Error':'Prior 4'):'New 9');},
 (r,a,b)=>A.equal(r[3],a&&!b?'Old':'New'),
 (r,a,b)=>A.equal(+r[2],b?5:[5,9,15][a]),
 (r,a,b)=>A.deepEqual(r,[stations[a],stations[['120','000','012'][b][a]],b===2?'Reused':'New']),
 (r,a,b)=>{A.equal(+r[0],a?1:0);A.equal(+r[1],b);},
 (r,a,b)=>{const listeners=[0,1,0,1][a]*(b+1),timers=[0,0,1,1][a]*(b+1);A.deepEqual(r.map(String),[String(listeners),String(timers),String(2+listeners+timers),a?'No':'Yes']);}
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
      scenes.add(still.split('</defs>')[1].replace(/dashjs\d+i/g,'key'));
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
test('Native microtasks, return adoption and recovery agree with the illustrated eventual values',async()=>{
  for(const values of all(missions[16])){
    const output=[];
    const schedule=()=>new Promise(resolve=>setTimeout(()=>{output.push('Timer');resolve();},0));
    const jobs=()=>{
      queueMicrotask(()=>{output.push('Job A');if(values.b===2)queueMicrotask(()=>output.push('Job B'));});
      if(values.b===1)queueMicrotask(()=>output.push('Job B'));
    };
    if(values.a)jobs();
    const done=schedule();if(!values.a)jobs();output.push('Sync');await done;
    A.equal(output.join(' → '),missions[16].experiment(values).rows[2][1]);
  }
  for(const values of all(missions[17])){
    const f=[x=>x+2,x=>{void(x+2);},x=>Promise.resolve(x+2)][values.b];
    const value=await Promise.resolve(values.a?9:4).then(f);
    A.equal(String(value),missions[17].experiment(values).rows[2][1]);
  }
  for(const values of all(missions[18])){
    const original=values.a?Promise.reject(new Error('synthetic')):Promise.resolve('New 9');
    const recovery=[()=>'Prior 4',e=>{throw e;},undefined][values.b];
    let cleaned=0;
    const result=await original.catch(recovery).finally(()=>{cleaned++;}).catch(()=>'Error');
    A.equal(cleaned,1);A.equal(result,missions[18].experiment(values).rows[3][1]);
  }
});
test('The late reply and cleanup capitals agree with all 768 displayed cases',()=>{
  const locations=new Set();
  for(const phase of ['transfer','advanced'])for(let i=0;i<192;i++){
    const race=missions[19][phase](i),life=missions[23][phase](i);
    const order=race.scene.match(/\d+/g).map(Number),recent=Math.max(...order),k=order.indexOf(recent);
    locations.add(k);solution(race.questions[0],recent);solution(race.questions[1],['First reply.','Second reply.','Third reply.'][k]);
    const [visits,listeners,released]=life.scene.match(/\d+/g).map(Number);
    const keepTimers=life.scene.includes('neither interval');
    const closed=visits*(listeners-released)+Number(keepTimers)*visits*2;
    solution(life.questions[0],closed+(life.scene.includes('open once more')?listeners+2:0));
    solution(life.questions[1],keepTimers?/Only intervals/:released<listeners?/Only listeners/:/Both counts/);
  }
  A.equal(locations.size,3);
});
