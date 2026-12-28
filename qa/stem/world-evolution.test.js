'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/evolution.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[3].planets[2];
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
 [/Eight million/,/same present/,5,1,/^Yes, the island/,3,/^No, the fossil/],
 [/lowest preserved/,/Erosion/,/^C\./,5,/Shell/,1,/Shell/],
 [/Inheritance/,/help locate/,/widely/,/^A with B/,/exact time/,/^A with B/,/root and all/],
 [/compatible ages/,/youngest possible A/,/both could be/,1,/A strictly/,2,/B strictly/],
 [/other animals/,/two different forms/,25,3,/Either view/,3,/surroundings/],
 [/same state/,/both could/,/Appearance/,5,/documented/,6,/independent/],
 [/more offspring/,/larger group/,2,3,/Higher/,2,/Lower/],
 [/individual change/,/Different inherited/,/^No, both/,2,/Higher/,3,/Higher/],
 [/finite draw/,/same drawing/,75,1,/chance fall/,2,/chance rise/],
 [/small group/,/None of the founders/,25,2,/Higher/,4,/Higher/],
 [/crossing alone/,/same frequency/,4,6,/unchanged/,7,/unchanged/],
 [/separate draws/,/chance alone/,50,1,/A is higher/,0,/frequencies match/],
 [/branch containing/,/compatible/,/C and D/,/A and B/,/one history/,/A and B/,/separately/],
 [/four Ma/,/more recent/,4,5,/their pair/,10,/their pair/],
 [/same/,/Groups descended/,/^B\./,/^B$/,/root exchanges/,/^D$/,/different sister/],
 [/connections/,/Rotation/,/^Yes/,/^B$/,/paired sets match/,/^D$/,/paired sets match/],
 [/geography alone/,/inherited from/,/unknown/,0,/unresolved/,1,/inherited contribution/],
 [/^No\./,/Reproductive isolation/,/unresolved/,/No conclusion/,/history can differ/,/common reproductive/,/Similar habits/],
 [/independently/,/independent/,2,2,/Independent/,1,/inherited origin/],
 [/habitat similarity/,/different branch/,/cause remains/,1,/share cliff/,2,/not shared/],
 [/chance is possible/,/no new independent/,8,3,/shared history/,6,/shared history/],
 [/composition/,/Which island/,/match/,21,/Within each/,30,/Within each/],
 [/ties/,/three neighboring edges/,0,2,/Both tie/,4,/Root zero/],
 [/lineage must/,/which lineages/,5,1,/AC at 7 Ma/,3,/AC at 9 Ma/]
];
test('All 18 Evolution cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U04-P03-')).sort(),[...ids].sort());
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
const near=(a,b,t=.000051)=>A.ok(Math.abs(a-b)<t,a+' vs '+b);



const tapes=['457776','431122','452344','454213'];
const groups=['ABCD','ACBD','ADBC'];
const twist=(str,j)=>[str,str[1]+str[0]+str.slice(2),str.slice(2)+str.slice(0,2),[...str].reverse().join('')][j];
const oracles=[
 (r,a,b)=>{A.equal(parseFloat(r[2]),Math.abs(1+2*b-2*a));A.equal(r[3],a<=b?'Yes':'No');},
 (r,a,b)=>{A.equal(r[1],'ABCD'[a]);A.equal(r[2],a===b&&b!==0?'Missing':'Present');},
 (r,a,b)=>A.equal(r[2],b===a+1?'Yes':'No'),
 (r,a,b)=>{const dates=r.slice(0,2).map(s=>s.match(/\d+/g).map(Number));const pairs=dates[0].flatMap(x=>dates[1].map(y=>x-y));A.equal(r[2],pairs.every(z=>z>0)?'A older':pairs.every(z=>z<0)?'B older':'Unresolved');},
 (r,a,b)=>{A.equal(+r[1],[[2,0,2],[4,0,4],[4,2,6]][a][b]);A.equal(parseFloat(r[2]),100*r[1]/r[0]);},
 (r,a,b)=>{A.equal(r[0],a?'Diamond':'Ring');A.equal(r[1],b===1?'Hidden':r[0]);},
 (r,a,b)=>{near(+r[0]*(a+1),b+1,.0002);near(+r[1]*(3-a),3-b,.0002);},
 (r,a,b)=>{A.equal(+r[2],[3,5,6][a]-2*b);A.equal(r[3],a===1?'Yes':'No');},
 (r,a,b)=>{const y=tapes[a].slice(0,b+1);A.equal(r[3],[...y].join(' → '));A.equal(parseFloat(r[2]),y[b]*12.5);},
 (r,a)=>{A.equal(parseFloat(r[2]),a*25);A.equal(r[3],a?'None':'Diamond');},
 (r,a,b)=>{A.equal(+r[1],2*b);A.equal(parseFloat(r[2]),b?37.5+a*12.5:50);},
 (r,a,b)=>{const [x,y]=[[0,1],[0,2],[1,3]][a];A.equal(+r[2],Math.abs(tapes[x][b]-tapes[y][b])*12.5);},
 (r,a,b)=>A.equal(r[1],b?'ABCD':groups[a].slice(0,2)),
 (r,a,b)=>A.equal(parseFloat(r[3]),a===1?10:a===2?4:2+2*b),
 (r,a,b)=>{A.equal(r[0],twist(groups[0],a));A.equal(r[2],b?'D':'B');},
 (r,a,b)=>{A.equal(r[1].replace(/[^A-D]/g,''),twist(groups[a],b));A.equal(r[2],a?'No':'Yes');},
 (r,a,b)=>{A.equal(parseFloat(r[0]),a+1);A.equal(r[2],b===2?'Yes':'Insufficient');},
 (r,a,b)=>A.equal(r[1],['Unknown','Contradicted','Supported'][b]),
 (r,a,b)=>A.equal(r[2],b?a===1?'1':'2':'Unresolved'),
 (r,a,b)=>{A.equal(r[1],b?'A only':'A and C');A.equal(+r[3],a===1?1:2);},
 (r,a,b)=>{A.equal(+r[1],b?1:[1,2,4,6][a]);A.equal(r[2],'1 in '+(1<<+r[1]));},
 (r,a,b)=>{const v=r.slice(0,2).map(s=>s.split(' of ').map(Number)).map(([x,n])=>x/n);A.deepEqual(v,a===1?[.75,.75]:a===2?[.25,.25]:b?[.5,.5]:[.625,.375]);},
 (r,a,b)=>{A.equal(+r[1],[[1,1],[1,2],[2,1]][a][b]);A.equal(+r[3],[[1,1],[2,1],[1,2]][a][b]);},
 (r,a,b)=>{A.equal(r[3],b===0||a&&b===1?'Yes':'No');A.equal(r[4],a<2&&b<=a?'Yes':'No');}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 210 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,210);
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
      scenes.add(still.split('</defs>')[1].replace(/evol\d+i/g,'key'));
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
