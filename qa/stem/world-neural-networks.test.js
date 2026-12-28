'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/neural-networks.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[6].planets[2];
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
 [/Yes, the features/,/saved feature/,7,14,/brightness first/,19,/brightness first/],
 ['It falls.',/Zero for any/,4,8,'It rises.',7,'It rises.'],
 ['Zero.',/left and right/,0,4,/output is zero/,5,/output is zero/],
 [/Weighted sum/,/moves the threshold/,2,10,/No, the sum falls/,8,/No, the sum falls/],
 [/input features/,/Each example/,6,6,'Rows.',16,'Rows.'],
 [/composition stays/,/different slopes/,5,11,/identity path/,24,/identity path/],
 [/No, the two/,/absolute gap/,12,6,'First.',12,'Second.'],
 [/No, some sums/,/isolate/,4,13,'Only B.',2,'Only B.'],
 [/Below/,/Yes, on opposite/,8,4,'Decrease p.',12.5,'Decrease p.'],
 [/Multiply/,/effect vanishes/,12,6,/would vanish/,16,/would vanish/],
 [/Add the signed/,/signed deriv/,4,5,/Increase it/,12,/Increase it/],
 [/Two steps/,/one-sided/,6,3,/No, they agree/,0,/No, they agree/],
 [/unchanged/,/different signed/,2,6,/doubles/,10.5,/doubles/],
 [/new point/,/absolute value below/,4,8,/Shrinking without/,5,/Shrinking without/],
 [/responses can/,/different learned/,3,8,/Yes, their weights/,8,/No, their weights/],
 [/Lowering only/,/hide oscillation/,4,18,/Oscillate and grow/,13.5,/Oscillate and grow/],
 [/Possible overfitting/,/Model choices/,2,7,'A.',9,'A.'],
 [/No, a tie uses/,/wait can/,4,5,'No.',5,'No.'],
 [/smaller magnitude/,/No, compare/,5,8,/penalty stays/,21,/penalty stays/],
 [/Keep it sealed/,/best eligible/,4,5,'A.',9,'A.'],
 [/Vary the layer/,/only that pair/,/No, the schedule/,4,/Yes, other conditions/,10,/Yes, other conditions/],
 [/Yes, a gain/,/paired changes/,2,4,'Yes.',2,'Yes.'],
 [/Learned parameters/,/One per output/,15,32,/Forward multiplications/,40,/Forward multiplications/],
 [/Each paired/,/three measured/,2,4,/Adopt on this/,15,/Adopt on this/]
];
test('All 18 Neural Networks cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U07-P03-')).sort(),[...ids].sort());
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
// Symmetric differences on smooth neighborhoods. Binary fractions make the
// linear, affine and quadratic checks exact for this small input grid.
function diff(f,x){return 512*(f(x+1/1024)-f(x-1/1024));}
const unpack=x=>x.slice(1,-1).split(', ').map(Number);
const oracles=[
 (r,a,b)=>A.equal(+r[2],[[9,12],[9,6],[9,9]][a][b]),
 (r,a,b)=>A.equal(+r[2],4+[1,2,3][a]*[-2,0,2][b]),
 (r,a,b)=>{const x=a-2+b; A.equal(+r[1],x>0?x:0);A.equal(r[2],x===0?'Undefined at the corner':String(Number(x>0)));},
 (r,a,b)=>A.equal(+r[2],[[0,0,0],[0,1,3],[4,5,7]][a][b]),
 (r,a,b)=>{A.equal(r[2],(a+1)+' × '+(b+1));A.equal(+r[3],2*(b+1));},
 (r,a,b)=>A.equal(+r[2],[[-3,-1,1,3,5],[1,1,1,3,5],[5,3,1,3,5]][b][a]),
 (r,a,b)=>A.equal(+r[3],[[3,6,3],[3,3,6],[0,0,0]][a][b]),
 (r,a,b)=>{
   A.deepEqual(unpack(r[0]),[Number(a===2),2]);A.deepEqual(unpack(r[1]),[2+a,0]);
   A.equal(+r[2],Number(a===2)+2*(b+1));A.equal(+r[3],2+a);
 },
 (r,a,b)=>A.equal(+r[2],diff(p=>(p-b-1)**2/2,a)),
 (r,a,b)=>A.equal(+r[3],diff(w=>(b+1)*Math.max(0,w*[-2,1,3][a]),2)),
 (r,a,b)=>A.equal(+r[2],diff(w=>(1+b)*[3*w-w,2*w-2*w,w+2*w][a],3)),
 (r,a,b)=>{A.equal(+r[2],[b,3*b*b+1/16,b?1:.5][a]);A.equal(r[3],String([b,3*b*b,b?1:'Undefined'][a]));},
 (r,a,b)=>A.equal(+r[2],5-[4,-4,0][a]*[.25,.5,1][b]),
 (r,a,b)=>A.equal(+r[2],(1+b)**2/2*[.5,-.5,-1,-1.5][a]**8),
 (r,a,b)=>{
   const [x,y]=[[1,1],[1,2],[0,0]][a],v=b+1;
   const loss=(p,q)=>((p+q)*v)**2/2;
   A.deepEqual(unpack(r[3]),[(x-diff(w=>loss(w,y),x)/8)*v,(y-diff(w=>loss(x,w),y)/8)*v]);
 },
 (r,a,b)=>{A.equal(+r[2],[1/256,1/256,1,6561/256][a]); A.equal(+r[0].split(' → ')[0],2**b);},
 (r,a,b)=>A.equal(+r[2],[[3,3,3],[3,4,5],[2,4,4]][a][b]),
 (r,a,b)=>{A.equal(+r[1],[[3,6,6],[3,4,6],[5,6,6]][a][b]);A.equal(+r[2],[[2,4,4],[2,2,6],[4,6,6]][a][b]);},
 (r,a,b)=>A.equal(+r[2],[9,4,1,0][a]+[0,.25,1][b]*(a+1)**2),
 (r,a,b)=>{A.equal(r[2],['ABC','AAC','ABB'][a][b]);A.equal(r[3],'Sealed');},
 (r,a,b)=>{A.equal(+r[2],[2,-1,0][b]);A.equal(r[3],a?'No':'Yes');},
 (r,a,b)=>{A.equal(+r[3],[2,2,0][a]); A.equal(+r[4],[3,2,1][a]);A.equal(parseFloat(r[1])-parseFloat(r[0]),+r[2].split(', ')[b]);},
 (r,a,b)=>{A.equal(+r[2],[32,48,64][a]);A.equal(+r[3],[6,9,12][a]*2**b);},
 (r,a,b)=>{A.equal(+r[2],2);A.equal(+r[3],[3,2,2][a]);A.equal(r[5],a===0&&b>0?'Yes':'No');}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 240 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,240);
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
      scenes.add(still.split('</defs>')[1].replace(/skyNN\d+i/g,'key'));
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
test('Read all 768 generated checkpoint and architecture decisions independently from their printed cases',()=>{
  for(const stage of ['transfer','advanced'])for(let i=0;i<192;i++){
    const choice=missions[19][stage](i);
    const [a,b,c,x,y,z,cap]=choice.scene.match(/\d+/g).map(Number);
    const entries=[[a,x,'A.'],[b,y,'B.'],[c,z,'C.']].filter(g=>g[0]<=cap);
    entries.sort((p,q)=>p[1]-q[1]||p[0]-q[0]);
    const [,loss,id]=entries[0];
    solution(choice.questions[0],stage==='transfer'?loss:+choice.questions[0].ask.match(/\d+/)[0]-loss);
    solution(choice.questions[1],id);
    const audit=missions[23][stage](i);
    const [one,two,three,n,old,wide,budget]=audit.scene.match(/[+-]?\d+/g).map(Number);
    A.ok(old<=budget); A.ok(Math.max(one,two,three)<=n);
    solution(audit.questions[0],(one+two+three)/(stage==='transfer'?3:1));
    solution(audit.questions[1],wide>budget?/memory limit/:Math.min(one,two,three)<0?/paired run lost/:/Adopt/);
  }
});
test('Check 768 generated derivative and instability claims directly from printed figures',()=>{
  for(const stage of ['transfer','advanced'])for(let i=0;i<192;i++){
    const check=missions[11][stage](i);
    const [left,right,v]=check.scene.match(/\d+(?:\.\d+)?/g).map(Number).slice(-3);
    const gap=Math.abs(right-left-v);
    solution(check.questions[0],stage==='transfer'?right-left:gap);
    solution(check.questions[1],gap?/Yes, the slopes differ/:/No, they agree/);
    const loss=missions[15][stage](i);
    const [start,after]=loss.scene.match(/-?\d+/g).map(Number).slice(-2);
    const ratio=after/start;
    A.ok(ratio<0);
    solution(loss.questions[0],stage==='transfer'?after*after/2:Math.abs(after*ratio));
    solution(loss.questions[1],Math.abs(after)>start?/and grow/:/and shrink/);
  }
});
