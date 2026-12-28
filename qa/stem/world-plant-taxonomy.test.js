'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/plant-taxonomy.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[4].planets[2];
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
  [/Opposite/,/Overlapping/,8,'Alternate',2,'Opposite',4],
  [/smooth uninterrupted/,/tear/,/Toothed/,'Entire',/margin category/,'Toothed',/unresolved/],
  [/Net venation/,/attach/,/mesh/,5,/Net/,5,/Parallel/],
  [/Arrangement/,/reader/,/Opposite, entire, net/,4,/Alternate · Entire/,4,/Opposite · Toothed/],
  [/size is insufficient/,/lack of/,/Unresolved/,6,/lineage fits/,5,/missing/],
  [/seedless vascular/,/temporary/,/Seedless vascular/,'Nonvascular',/documented/,'Seedless vascular',/limited view/],
  [/^Seeds/,/enclosed/,/Angiosperms/,4,5,3,4],
  [/subtype/,/do not/,/confirmed absent/,'Nonvascular',5,'Seedless vascular',5],
  [/share its family/,/family can/,/Genus/,6,/both/,12,/No, each/],
  [/genus is/,/Genus/,/Miraluma velis/,'Zorimera',/Only the epithet/,'Orivela',/Neither word/],
  [/anchors/,/variation/,/S11/,'F14',/No, the designation/,'F15',/No, the copy/],
  [/^One/,/No, a determination/,2,21,/Yes, one accession/,19,/Yes, one accession/],
  [/Two contrasting/,/orders/,/Moss/,'Ember',/match within/,'Halo',/same two/],
  [/Unknown/,/complete clear/,/Absent/,9,/Unknown/,3,/Unknown/],
  [/Both/,/cannot eliminate/,2,4,/Nothing yet/,4,/No, survivors/],
  [/unresolved/,/no matching/,/No match/,0,/No compatible/,1,/One match/],
  [/homologous/,/Tracing/,/are homologous/,'Shared leaf origin',/No, independent/,'Different organs',/No, independent/],
  [/different broad parent/,/suggests/,/Convergence/,9,/pattern only/,9,/some inherited/],
  [/all descendants/,/same ancestor/,2,0,/every descendant/,1,/at least one/],
  [/All and only/,/separate relationship/,2,4,/Tree X/,4,/Tree Y/],
  [/^One/,/preserves/,/^K\./,12,'K',14,'L'],
  [/original records/,/distinguishing character/,5,9,/record total stayed fixed/,8,/record total stayed fixed/],
  [/both candidates/,/may or may not/,8,10,/no probability/,14,/no probability/],
  [/both slips/,/supported history/,8,16,/Preserve the old/,18,/Preserve the old/]
];
test('All 18 Plant Taxonomy cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U05-P03-')).sort(),[...ids].sort());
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
// Derive readings from the pictured cards, node counts, branch sets and archive identities.
const key=[['Ember',0,0],['Moss',0,1],['Halo',1,0],['Tide',1,1]];
const compatible=(a,b,list=key)=>list.filter(([,x,y])=>(a===2||a===x)&&(b===2||b===y)).map(row=>row[0]);
const split=[[['A','B'],['C','D']],[['A','C'],['B','D']],[['A','D'],['B','C']]];
const occupied=(tree,tips)=>split[tree].filter(branch=>branch.some(t=>tips.includes(t))).length;
const oracles=[
 (r,a,b)=>A.deepEqual(r,[b?'3':'0',String(a+1),String([3,6,9][a])]),
 (r,a,b)=>A.deepEqual(r.slice(1),[['Entire','Toothed','Lobed'][a],b?'Tilted':'Upright']),
 (r,a,b)=>A.deepEqual(r,[a?'Parallel':'Net',b?'Toothed':'Entire','Not shown']),
 (r,a,b)=>A.deepEqual(r,[b?'Unknown':['Alternate','Opposite','Whorled'][a],['Entire','Toothed','Lobed'][a],['Parallel','Net','Parallel'][a]]),
 (r,a)=>A.equal(r[1],['Nonvascular','Vascular','Unresolved'][a]),
 (r,a,b)=>A.equal(r[2],(b?['Nonvascular','Seedless vascular','Seed plant']:['Nonvascular','Vascular, subtype unresolved','Vascular, subtype unresolved'])[a]),
 (r,a,b)=>A.equal(r[2],b?(a?'Angiosperm':'Gymnosperm'):'Seed plant, unresolved'),
 (r,a,b)=>A.equal(r[2],(b?['Nonvascular','Vascular only','Vascular only']:['Nonvascular','Seedless vascular','Seed plant'])[a]),
 (r,a,b)=>{A.equal(r[3],['Family','Genus','Species'][a]);A.equal(r[2],b?'Orivela lumi':'Miraluma velis');},
 (r,a,b)=>A.equal(r[2],['Miraluma','Orivela','Zorimera'][a]+' '+['velis','lumi','naros'][b]),
 (r,a,b)=>A.equal(r[1],b?(['Comparison only','Designated type','Comparison only'][a]):'Not shown'),
 (r,a,b)=>A.equal(r[3],b?String(new Set(r[2].split(' / ')).size):'Unknown'),
 (r,a,b)=>A.equal(r[2],compatible(a,b)[0]),
 (r,a,b)=>A.equal(r[0],b?['Absent','Present'][a]:'Unknown'),
 (r,a,b)=>{A.equal(r[0],compatible(a,b).join(', '));A.equal(+r[1],compatible(a,b).length);},
 (r,a,b)=>A.equal(r[1],['No matching entry','Unique within key','Unresolved','Unresolved'][compatible(a,b,key.slice(0,3)).length]),
 (r,a,b)=>{A.equal(r[1],a?'No':'Yes');A.equal(r[2],['Unresolved','Shared leaf origin','Different organs'][b]);},
 (r,a,b)=>A.equal(r[2],occupied(a,['AB','AC','AD'][b])>1?'Separate gains':'Shared inheritance'),
 (r,a,b)=>{const tips=['AB','AC','ABC','ABCD'][b],n=2*occupied([0,1,0][a],tips);A.equal(+r[2],n-tips.length);A.equal(r[3],n===tips.length?'Yes':'No');},
 (r,a,b)=>A.equal(+r[2],occupied(a,['AB','AC','AD'][b])),
 (r,a,b)=>{const group=['KKM','KLL','MLM'][a];A.equal(r[1],group[b]);A.equal(r[2],Array.from('KLM').filter((_,j)=>group[b]===group[j]).join(''));},
 (r,a,b)=>{const cards='YYYYYZZZZ'.split('').filter(x=>b===0||x==='YZ'[b-1]);A.equal(+r[0],cards.length);A.equal(+r[1],new Set(cards.map(k=>a?k:'combined')).size);},
 (r,a,b)=>{const possibilities=integers(0,b+1).filter(k=>a===1||k===[b+1,null,0][a]).map(k=>k+3);A.equal(+r[1],Math.min(...possibilities));A.equal(+r[2],Math.max(...possibilities));},
 (r,a,b)=>{A.equal(+r[1],new Set(['S1','S1','S2','S3']).size);A.equal(r[2],a?['Unresolved','Group Y','Group Z'][b]:'Group X');A.equal(+r[3],a&&b===0?2:3);}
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
      scenes.add(still.split('</defs>')[1].replace(/flor\d+i/g,'key'));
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
test('Competing trees and revised accession counts solved directly from all 768 generated capital prompts',()=>{
  const winners=[new Set(),new Set()];
  for(const [phaseIndex,phase] of ['transfer','advanced'].entries())for(let i=0;i<192;i++){
    const tree=missions[19][phase](i),record=missions[23][phase](i);
    const [,base,positive,x1,x2,y1,y2]=/After (\d+) .*Only ([ABCD]{2}) show it\. Tree X pairs (..) and (..)\. Tree Y pairs (..) and (..)\./.exec(tree.scene);
    const gains=[[x1,x2],[y1,y2]].map(pairs=>pairs.filter(p=>[...p].some(t=>positive.includes(t))).length);
    const best=gains[0]===gains[1]?'They tie.':gains[0]<gains[1]?'Tree X.':'Tree Y.';
    solution(tree.questions[0],+base+gains[phaseIndex]);solution(tree.questions[1],best);winners[phaseIndex].add(best);
    const [slips,pairs,teeth,unknown,resolved=0]=record.scene.match(/\d+/g).map(Number);
    const originals=pairs+(slips-2*pairs),hidden=unknown-resolved;
    A.ok(hidden>0);solution(record.questions[0],originals-(teeth+hidden));
    solution(record.questions[1],/flag both candidates/);
  }
  A.deepEqual(winners.map(s=>s.size),[3,3]);
});
