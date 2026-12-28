'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/natural-language-processing.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U07-P05-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls.reduce((states,c)=>states.flatMap(s=>c.options.map((_,i)=>({...s,[c.id]:i}))),[{}]);
const ids=Array.from({length:24},(_,i)=>'U07-P05-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
const numbers=scene=>scene.replaceAll('−','-').match(/[+-]?\d+(?:\.\d+)?/g).map(Number);
const svgCheck=svg=>{
  assert.match(svg,/^<svg .*viewBox="0 0 640 360".*<\/svg>$/);
  assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|href=|onload=|url\([^#]/i);
  assert.doesNotMatch(svg,/(?:width|height|r)="-/);
};
function checkQuestion(q,want){
  for(const part of [q.ask,q.why,q.clue])assert.ok(typeof part==='string'&&part.trim());
  let key;
  if(typeof want==='number'){
    assert.ok(Number.isFinite(q.number)&&q.unit&&Math.abs(q.number-want)<1e-7,q.ask+' expected '+want+' / got '+q.number);
    key=String(+want.toFixed(7));
    assert.equal(R.grade(q,String(want+0.01)),false);
    assert.equal(R.grade(q,'NaN'),null);
  }else{
    assert.equal(q.options.length,3);
    assert.equal(new Set(q.options).size,3);
    key=q.options.findIndex(x=>want.test(x));
    assert.equal(q.options.filter(x=>want.test(x)).length,1,q.ask+' '+want+' '+q.options.join(' / '));
    assert.equal(q.answer,key,q.ask+' '+want+' '+q.options.join(' / '));
    assert.equal(R.grade(q,(key+1)%3),false);
    assert.equal(R.grade(q,-1),null);
  }
  assert.equal(R.grade(q,key),true);
  return key;
}
// Explicit guided examples. Generated cases below are solved from the numbers and
// conditions visible in each scene. They do not share seeds or runtime helpers.
const guided={
  11:[/Boundaries affect/],12:[5,/same explicit split/],13:[2,/distinct token forms/],14:[2,/chosen rule segments/],
  21:[/order of the words/],22:[2,/widely the term/],23:[60,/length factor/],24:[5,/requested meaning/],
  31:[2,/particular representation/],32:[0,/irrelevant material/],33:[/Ask for context/],34:[/^H$/,/direct evidence/],
  41:[30,/patterns in the corpus/],42:[6,/largest coefficient/],43:[/Which object/],44:[75,/observed continuations/],
  51:[/^False alarm$/,/miss relevant/],52:[50,/Recall may improve/],53:[/source’s conditions/],54:[/Contradicted by H/,/Mark it unsupported/],
  61:[/correct paraphrase/],62:[1,/adjudicate/],63:[/cannot be established/],64:[2,/reserve a fresh test/]
};
const halves=([total,n,h])=>{
  let k=0;
  for(let x=n;x<total;x*=2)k++;
  return [n*h,k,/widely the term/];
};
const doc=([x,y,len,a,b])=>{
  const s=a*x+b*y;
  return [s,100*s/len,/length factor/];
};
const continuations=([n,q,r=0])=>[n+r,100*q/(n+r),/patterns in the corpus/];
const attention=([x,y,r,s])=>[x*r+y*s,/largest coefficient/];
const classify=([n,miss,fp])=>[n-miss,n-miss+fp,/miss relevant/];
const precision=([n,k,hits])=>[k-hits,hits*100/n,hits*100/k,/Recall may improve/];
const transfer={
  11:([n,h])=>[n,2*n*h,/Boundaries affect/],
  12:([n,h])=>[n+2*h,/same explicit split/],
  13:([n])=>[n,/distinct token forms/],
  14:([n,h])=>[n+h,n+h,/chosen rule segments/],
  21:([n,h])=>[n,h,/order of the words/],
  22:halves,23:doc,
  24:([a,b,x])=>[a,b+x,/^Tie$/,/requested meaning/],
  31:([x,y,u,v])=>[x*u+y*v,/particular representation/],
  32:([n,h])=>[n-h,/irrelevant material/],
  33:([n,h])=>[n+h,/^Hardware$/,/Ask for context/],
  34:([n,h])=>[n+h+3,n,/direct evidence/],
  41:continuations,42:attention,
  43:([n,h])=>[n,n+h,/Which object/],
  44:([n,h])=>[n,100*h/n,/observed continuations/],
  51:classify,52:precision,
  53:([n,h])=>[n-h-1,/source’s conditions/],
  54:([n,h,x])=>[n+2,h,x-2,/Mark it unsupported/],
  61:([n,h])=>[n-h,/correct paraphrase/],
  62:([n,h])=>[2*n-h-2,/adjudicate/],
  63:([n,h])=>[h,n-2,/cannot be established/],
  64:([n,h])=>[n+h+5,n*2+h*2+3,/reserve a fresh test/,/Mark it unsupported/]
};
const advanced={
  ...transfer,
  11:([n,h])=>[2*n,2*n*h,/Boundaries affect/],
  12:([n,h])=>[2*(n-h)+4*h,/same explicit split/],
  13:([n,h])=>[n+h,/distinct token forms/],
  14:([n,h])=>[4*n+5*h,2*(n+h),/chosen rule segments/],
  21:([n,h])=>[n-2,h+2,/order of the words/],
  22:([n,h,c])=>halves([n*2,h,c]),
  24:([a,b,x])=>[a,b+3*x,/^B$/,/requested meaning/],
  32:([n,h])=>[n+1-h-3,/irrelevant material/],
  33:([n,h,u])=>[n+h+u,/^Unsure$/,/Ask for context/],
  34:([n,h])=>[n+h+3,h,/direct evidence/],
  43:([n,h])=>[n-2,n+h,/Which object/],
  44:([n,h,k])=>[n+k,100*h/(n+k),/observed continuations/],
  53:([n,h])=>[n-h-2,/source’s conditions/],
  54:([n,h,x])=>[n,h+2,x-2,/Mark it unsupported/],
  61:([n,h])=>[n-h+2,/correct paraphrase/],
  62:([n,h])=>[2*n-h-3,/adjudicate/],
  63:([n,h])=>[h-1,n-2,/cannot be established/],
  64:([n,h])=>[n+h+7,n*2+h*2+3,/reserve a fresh test/,/Mark it unsupported/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Natural Language Processing curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Natural Language Processing');
    assert.equal(m.lines.length,4);
    assert.ok(m.lines.every(x=>x.split(' ').length>=5&&x.split(' ').length<=8));
    for(const q of [m.prediction,m.reason])assert.equal(R.grade(q,q.answer),true);
    assert.equal(m.trials.length,3);
    for(const {values,label} of m.trials){
      assert.ok(label);
      for(const c of m.controls)assert.ok(Number.isInteger(values[c.id])&&c.options[values[c.id]]!==undefined);
    }
  }
});
test('Every control pair changes the instrument and its text equivalent',t=>{
  let count=0;
  for(const m of planet){
    const figures=new Set(),tables=new Set(),frames=new Set();
    for(const values of cases(m)){
      const data=m.experiment(values),svg=m.draw({mode:'experiment',time:16,values,data});
      assert.ok(data.ready&&data.note&&data.task&&data.rows.length>=2);
      assert.doesNotMatch(JSON.stringify(data.rows),/NaN|Infinity|null/);
      svgCheck(svg);
      figures.add(svg);tables.add(JSON.stringify(data.rows));count++;
    }
    assert.equal(figures.size,cases(m).length,m.id+' figure');
    assert.equal(tables.size,cases(m).length,m.id+' table');
    for(let t=0;t<16;t+=.5){
      const p={mode:'intro',time:t},svg=m.draw(p);
      svgCheck(svg);frames.add(svg);
      assert.equal(m.draw({...p,motion:false}),m.draw({...p,time:t+.25,motion:false}));
    }
    assert.equal(frames.size,32);
  }
  t.diagnostic(count+' unique experiment states and '+planet.length*32+' sampled intro frames');
});
for(const m of planet)test(m.id+' · Read the scene, solve independently and reject alternative answers',()=>{
  for(const phase of ['guide','transfer','advanced']){
    const scenes=new Set();
    if(phase!=='guide'){
      const responses=i=>m[phase](i).questions.map(q=>q.number??q.options[q.answer]);
      for(let i=1;i<=180;i++)assert.notDeepEqual(responses(i-1),responses(i),m.id+' '+phase+' repeated response at '+i);
    }
    for(let i=0;i<(phase==='guide'?1:180);i++){
      const obj=phase==='guide'?{scene:'guide',questions:m.guide}:m[phase](i);
      if(i<100){assert.ok(!scenes.has(obj.scene));scenes.add(obj.scene);}
      const want=solve(m,phase,i);
      assert.equal(want.length,obj.questions.length);
      for(const [j,q] of obj.questions.entries()){
        try{checkQuestion(q,want[j]);}catch(err){throw Error(phase+' '+i+', '+obj.scene+' '+err.message);}
      }
    }
  }
});
test('Unassisted completion, assisted retry, recall, and replay of an isolated journal',()=>{
  const book=R.open(null,globalThis.PlanetLessons);
  for(const m of planet){
    const state=()=>book.page(m);
    const move=(type,data={})=>assert.ok(book.act(m,{type,...data}),m.id+' '+type);
    const answer=()=>{
      const s=state(),task=R.task(m,s),expected=solve(m,s.phase,s.caseIndex??s.round);
      move('check',{answers:task.questions.map((q,j)=>checkQuestion(q,expected[j]))});
    };
    move('predict',{idea:0,reason:0,confidence:1});
    assert.ok(!R.ready(m,state()));
    assert.ok(!book.act(m,{type:'guide'}));
    for(const {values} of m.trials){
      for(const [id,value] of Object.entries(values))if(state().values[id]!==value)move('set',{id,value});
      move('pin');
    }
    assert.ok(R.ready(m,state()));
    move('guide');answer();move('next');
    assert.equal(state().phase,'transfer');
    move('hint');answer();
    assert.equal(state().mastered,false);
    move('next');
    assert.equal(state().round,1);
    answer();
    assert.equal(state().phase,'done');
    assert.ok(state().mastered&&state().due>0);
    move('practice');
    assert.equal(state().phase,'advanced');
    answer();
    assert.equal(state().recalls,1);
    assert.equal(state().phase,'done');
  }
  const restored=R.open(null,globalThis.PlanetLessons);
  assert.ok(restored.restore(book.export()));
  for(const m of planet)assert.deepEqual(restored.page(m),book.page(m));
});
const observe=(c,f)=>{
  const m=planet.find(m=>code(m)===c);
  for(const values of cases(m)){
    const result=m.experiment(values),rows=Object.fromEntries(result.rows);
    f(Object.values(values),rows,m.draw({mode:'experiment',motion:false,values,data:result}));
  }
};
const check=(observed,n)=>assert.equal(observed,String(n));

test('Document boundaries, punctuation, case-sensitive IDs and paired object names',()=>{
  observe(11,([a,b],r)=>{
    check(r.Occurrences,b?2:4);
    check(r['Document hits'],[[3,2,1],[2,2,1]][b][a]);
  });
  observe(12,([a,b],r)=>check(r.Count,b?[4,3,5][a]:2));
  observe(13,([a,b],r)=>check(r.Entries,b?2:[3,3,4][a]));
  observe(14,([a,b],r)=>{
    check(r['English count'],b?[4,5,4][a]:1);
    check(r['Chinese count'],b?2:1);
  });
});
test('Term counts, rarity, normalized directions and raw versus weighted ranking',()=>{
  observe(21,([a,b],r)=>check(r.Occurrences,[[2,2,0],[1,1,2]][b][a]));
  observe(22,([a,b],r)=>{
    check(r.IDF,[3,2,1,0][a]);
    check(r.Occurrences,2**a*(b?3:1));
  });
  observe(23,([a,b],r)=>check(r.Cosine,[[1,1,.96],[.6,.6,.8]][b][a]));
  observe(24,([a,b],r)=>check(r.First,[['Tie','A','A'],['B','B','A']][b][a]));
});
test('Synthetic coordinates, word windows, competing senses and passage selection',()=>{
  observe(31,([a,b],r)=>check(r.Product,[[4,2,0],[0,2,4]][b][a]));
  observe(32,([a,b],r)=>check(r.Score,[[0,-1,1],[2,-1,1]][b][a]));
  observe(33,([a,b],r)=>check(r.Decision,b?['Planet','Hardware','Unsure'][a]:'Planet'));
  observe(34,([a,b],r)=>check(r['Unique choice'],b?['P','H','None'][a]:'None'));
});
test('Normalized next-token estimates, scalar attention, positional roles and a zero count',()=>{
  observe(41,([a,b],r)=>check(r.Probability,[[60,10,20],[10,40,60]][b][a]+'%'));
  observe(42,([a,b],r)=>check(r.Output,[[6,5,5],[9,8,11]][b][a]));
  observe(43,([a,b],r)=>check(r['Object from representation'],b?['star','moon','moon'][a]:'Unresolved'));
  observe(44,([a,b],r)=>{
    check(r.Counts,b?['1, 2, 1','0, 1, 3','3, 1, 0'][a]:'4, 4, 4');
    check(r.Total,b?4:12);
    assert.ok(Math.abs(r.Percentages.split(', ').map(Number).reduce((n,k)=>n+k)-100)<.002);
  });
});
test('Keyword classification, retrieval recall and an unsupported addition versus contradiction',()=>{
  observe(51,([a,b],r)=>check(r.Outcome,b?'Correct':['Correct','False alarm','Miss'][a]));
  observe(52,([a,b],r)=>{
    check(r.Precision,[[100,50,33.3,50],[100,100,66.7,50]][b][a]+'%');
    check(r.Recall,[[50,50,50,100],[50,100,100,100]][b][a]+'%');
  });
  observe(53,([a,b],r)=>check(r.Evidence,['Supported','Contradicted',b?'Supported':'Unsupported'][a]));
  observe(54,([a,b],r)=>check(r.Judgment,['Supported by P',b?'Contradicted by H':'Unresolved','Unresolved'][a]));
});
test('Paraphrase, a planted disagreement, missing evidence and withheld audit judgments',()=>{
  observe(61,([a,b],r)=>check(r.Judgment,b?['Faithful','Faithful','Reversed'][a]:[3,1,2][a]+' of 3 shared'));
  observe(62,([a,b],r)=>check(r['Recorded score'],[2,1,1+b][a]));
  observe(63,([a,b],r)=>check(r.Outcome,a===0?'Supported':b?'Proper deferral':'Unsupported'));
  observe(64,([a,b],r)=>check(r.Score,[[0,2,0],[2,0,2]][b][a]));
});
