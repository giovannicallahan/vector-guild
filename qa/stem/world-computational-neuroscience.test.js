'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/computational-neuroscience.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[7].planets[3];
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
 [/No, the prior/,/current value/,7,9,'Stored state.',6.5,'Stored state.'],
 [/more updates/,/slope is constant/,5,5,'It halves.',10,'It halves.'],
 [/thousand times larger/,/rate in mV/,1500,3000,/Change both/,12,/Change both/],
 [/value at the start/,/turn a rate/,6,13,'Up.',5,'Up.'],
 [/approaches zero/,/larger retained/,4,24,'Smaller.',84,'Smaller.'],
 [/It counts/,/only one per tick/,2,4,'Exact hit.',10,'Exact hit.'],
 [/specified reset/,/first reset/,5,3,'Lengthen it.',8,'Lengthen it.'],
 [/exact event times/,/event record/,3,12,/Yes, it reaches/,10,/Yes, it reaches/],
 ['Three.',/Subtracting adjacent/,4,9,/All gaps stay/,8,/All gaps stay/],
 [/Yes, the duration/,/boundary event/,16,10,'The later one.',9,'The later one.'],
 [/spread of counts/,/Opposing signs/,4,6,/Leaves it unchanged/,16,/Leaves it unchanged/],
 [/No, events may move/,/Finer timing/,3,8,/Yes, the event/,4,/Yes, the event/],
 [/connection has/,/Connections scale/,5,6,/reduces/,15,/reduces/],
 [/earlier output/,/stored response/,3.5,7.5,'It halves.',5.75,'It halves.'],
 [/No, the magnitude/,/Absolute gain/,2,6,/Alternating decay/,4,/Alternating decay/],
 [/Track its magnitude/,/Read both old/,2,12,/Returns toward zero/,4,/Returns toward zero/],
 [/Yes, distinct/,/Expected activity/,4,16,'North and south.',10,'North and south.'],
 [/contributions cancel/,/directional components/,5,3,'East.',16,'East.'],
 [/examples being scored/,/training examples/,4,5,'West.',8,'West.'],
 [/No, the rule may/,/winning label/,1,10,/East majority/,8,/East majority/],
 [/simulator records/,/No, test other/,3,2,'Below.',9,'Below.'],
 [/Their product/,/final predictions/,24,32,/No, their product/,5,/No, their product/],
 [/No, the fitted/,/test predictions/,3,8,'A.',100,'A.'],
 [/hidden-stage/,/Agreement on/,9,32,/Intermediate response/,5,/Intermediate response/]
];
test('All 18 Computational Neuroscience cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U08-P04-')).sort(),[...ids].sort());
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
const split=x=>x.split(', ').map(Number);
const oracles=[
 (r,a,b)=>A.equal(+r[2],2*a+b+1),
 (r,a,b)=>{A.equal(+r[0],8/(2**a));A.equal(+r[1],1+8/(2**a));A.equal(parseFloat(r[3]),8*(1+b));},
 (r,a,b)=>A.equal(parseFloat(r[2]),2000*2**(a-b)),
 (r,a,b)=>A.equal(parseFloat(r[3]),[[5,6,8],[8,8,8],[11,10,8]][a][b]),
 (r,a,b)=>A.equal(+r[2],(4*2**b)*[1,16,81][a]/256),
 (r,a,b)=>{const period=Math.ceil((4+2*a)/(b+2));A.equal(+r[2],Math.floor(6/period));A.deepEqual(split(r[1]),integers(1,6).filter(k=>k%period===0));},
 (r,a,b)=>{const first=Math.ceil(6/(2+b)); const step=Math.ceil((6-2*a)/(2+b));A.equal(+r[2],step);A.deepEqual(split(r[0]),integers(1,6).filter(k=>k>=first&&(k-first)%step===0));},
 (r,a,b)=>{
   const g=[.25,.5,.75][a],d=[3,4,6][b];
   const period=integers(1,8).find(k=>d*(1-g**k)/(1-g)>=6);
   const times=integers(1,8).filter(k=>period&&k%period===0);
   const matches=times.filter(k=>k%2===0).length;
   A.equal(r[1],times.join(', ')||'None'); A.equal(+r[2],matches);A.equal(+r[3],4-matches); A.equal(+r[4],times.length-matches);
 },
 (r,a,b)=>A.equal(parseFloat(r[2]),[[3,3,3],[1,6,1],[3,1,4]][a][b]),
 (r,a,b)=>{const n=[[1,2,4],[2,2,5],[2,3,4]][a][b];A.equal(+r[2],n);A.equal(parseFloat(r[3]),n*8/(2**b));},
 (r,a,b)=>{A.equal(+r[1],4+b); A.equal(parseFloat(r[2]),4*a*a);},
 (r,a,b)=>{const counts=Array(8>>b).fill(0);for(const t of split(r[0]))counts[t>>(b+1)]++;A.deepEqual(split(r[1]),counts);A.equal(r[3],r[1]===r[2]?'Yes':'No');},
 (r,a,b)=>A.equal(+r[2],[[4,5,7],[-4,-1,5],[0,2,6]][a][b]),
 (r,a,b)=>A.equal(+r[2],[b,.5+b*15/8,8+4*b][a]),
 (r,a,b)=>A.equal(+r[1],2**b*[1,1,16,81][a]/16),
 (r,a,b)=>{const g=(1+a)/2; A.deepEqual(r[0].split(' → ').map(Number),[1,0,g*g,0,g**4].map(v=>v*2**b));A.deepEqual(r[1].split(' → ').map(Number),[0,g,0,g**3,0].map(v=>v*2**b));},
 (r,a,b)=>A.equal(parseFloat(r[1]),Math.round(4*(1+Math.cos((a-b)*Math.PI/2)))),
 (r,a,b)=>{const [e,n,w,s]=split(r[0]);A.deepEqual(split(r[1]),[e-w,n-s]);A.equal(r[2],[['0°','0°','0°'],['90°','63.4°','45°'],['45°','33.7°','26.6°'],['Undefined','0°','0°']][a][b]);},
 (r,a,b)=>{
   const data=r[0].match(/\d+/g).map(Number);const held=data.splice(2*b,2);
   const threshold=(data[0]+data[2])/4+(data[1]+data[3])/4;
   A.equal(+r[1],threshold);A.equal(parseInt(r[3]),+(held[0]<threshold)+ +(held[1]>=threshold));
 },
 (r,a,b)=>A.equal(r[2],[['East','East','East'],['West','West','West'],['Unresolved','East','Unresolved']][a][b]),
 (r,a,b)=>{A.equal(+r[1],a+1+[0,.4,-.4][b]);A.equal(+r[2],b?.4:0);},
 (r,a,b)=>{A.equal(+r[1],[1,2,3,2][a]*(b+1));A.equal(+r[2],(a===3?8:6)*(b+1));},
 (r,a,b)=>A.equal(+r[3],[1,0,b+1][a]),
 (r,a,b)=>{A.deepEqual(split(r[1]),[6*2**b,(a<2?6:8)*2**b]);A.equal(r[2],a===2?'Final':'Intermediate');}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 232 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,232);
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
      scenes.add(still.split('</defs>')[1].replace(/compN\d+i/g,'key'));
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
const numbers=scene=>scene.match(/\d+(?:\.\d+)?/g).map(Number);
test('Independent reset, exchange, decoder and model decisions across 1,536 printed cases',()=>{
 for(const phase of ['transfer','advanced'])for(let i=0;i<192;i++){
   const hard=phase==='advanced';
   const pulses=missions[7][phase](i);
   const [d,q]=numbers(pulses.scene);
   const peak=1.5*d;
   solution(pulses.questions[0],hard?d+(peak<q?.5*peak:0):peak);
   solution(pulses.questions[1],peak>=q?/Yes, it reaches/:/No, it stays/);
   const exchange=missions[15][phase](i);
   let [x,y,g]=numbers(exchange.scene);
   for(let t=0;t<(hard?4:2);t++)[x,y]=[g*y,g*x];
   solution(exchange.questions[0],x);
   solution(exchange.questions[1],g<1?/Returns/:g===1?/Persists/:/Grows/);
   const decoding=missions[19][phase](i);
   const [east,west]=numbers(decoding.scene);
   const count=hard?+decoding.questions[0].ask.match(/\d+/)[0]+west-east:east+west;
   solution(decoding.questions[0],count);
   solution(decoding.questions[1],east>west?/East majority/:east<west?/West majority/:/Tie/);
   const cascade=missions[23][phase](i);
   const [a,b,c,d2,x2]=numbers(cascade.scene);
   A.notEqual(a===c,a*b===c*d2);
   solution(cascade.questions[0],hard?x2*(Math.abs(a-c)+Math.abs(a*b-c*d2)):a*b*x2);
   solution(cascade.questions[1],a===c?/Final response/:/Intermediate response/);
 }
});
test('Observation equality need not imply a unique state trace',()=>{
 const P=missions[7],a=P.experiment({a:1,b:1}).model,b=P.experiment({a:2,b:1}).model;
 A.deepEqual(a.events,[2,4,6,8]); A.deepEqual(a.events,b.events); A.notDeepEqual(a.raw,b.raw);
 const M=missions[11];
 A.notEqual(M.experiment({a:0,b:0}).rows[1][1],M.experiment({a:1,b:0}).rows[1][1]);
 A.equal(M.experiment({a:0,b:2}).rows[1][1],M.experiment({a:1,b:2}).rows[1][1]);
});
