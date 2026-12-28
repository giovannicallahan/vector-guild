'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/python.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U06-P01-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls.reduce((states,c)=>states.flatMap(s=>c.options.map((_,i)=>({...s,[c.id]:i}))),[{}]);
const ids=Array.from({length:24},(_,i)=>'U06-P01-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[1,/^Heading only$/],12:[/^"77"$/],13:[5,/Reassigning x/],14:[1,/^Heading only$/],
  21:[/^False$/],22:[2],23:[4,/range stops/],24:[3,/^Use x < goal instead/],
  31:[4,/Existing indices/],32:[4,/associated value/],33:[5,/Each stored item/],34:[2,/counts distinct keys/],
  41:[-5,/Order in the call/],42:[/^None$/],43:[4,/assignment targets a local/],44:[6,/^West$/],
  51:[-1,/Division by zero/],52:[3,/^m$/],53:[/violates this requirement/],54:[/^if not route: return None/, /no last element/],
  61:[5],62:[1,/yield suspends/],63:[12,/time per call can differ/],64:[0,/stored list supports/]
};
const north=s=>s.includes('left()');
const bool=b=>b?/^True$/:/^False$/;
const span=(start,stop,k=1)=>{
  const out=[];for(let j=start;j<stop;j+=k)out.push(j);return out;
};
const choice=s=>s.includes('<=')?/^Use x < goal instead/:/^Keep x < goal/;
const visit=(n,k,replay=false)=>{
  const all=('ABA'.repeat(n)+'B'.repeat(k)).repeat(replay?2:1);
  return [all.split('A').length-1,all.split('B').length-1,/counts distinct keys/];
};
const root=n=>{let k=0;while((k+1)**2<=n)k++;return k;};
const transfer={
  11:([x,y,k],s)=>[x+k,north(s)?/^North$/:/^South$/],
  12:([n,k])=>[n*k,/Multiplying a string/],
  13:([x,k])=>[x+k,x,/Reassigning x/],
  14:([x,y,n,k],s)=>[x+n,north(s)?y+k:y-k,north(s)?/^North$/:/^South$/],
  21:([x,end,p])=>[bool(x<end&&p>0),end-x],
  22:([x,end])=>[x<end?x+1:x-1,x<end?/^if$/:/^else$/],
  23:([a,b])=>[span(a,b).length,span(a,b).at(-1),/range stops/],
  24:([x,g],s)=>[g+1,choice(s)],
  31:([a,b,c,d,x])=>[[a,b,c,d].at(x),/Existing indices/],
  32:([n,h])=>[n+h,/associated value/],
  33:([a,b,c])=>[a+b+c,/Each stored item/],
  34:([n,k])=>visit(n,k),
  41:([u,v])=>[u-v,/Order in the call/],
  42:([u,v])=>[u+v,/^None$/],
  43:([x,h])=>[x,x+h,/assignment targets a local/],
  44:([n])=>[n+n,n%2?/^West$/:/^East$/],
  51:([n,z,k])=>[Math.floor(n/k),/^Fallback -1/],
  52:([n])=>[root(n),/^m$/],
  53:([x,y])=>[x+1,y===x+1?/^Yes$/:/^No$/,/independent standard/],
  54:([x,y])=>[y,/no last element/],
  61:([x,y],s)=>s.includes('b = a')?[y,/^One$/]:[x,/^Two$/],
  62:([n,k])=>[span(0,n).slice(k).length,k,/yield suspends/],
  63:([n,k])=>[n*k,/time per call can differ/],
  64:([n])=>[n,0,/stored list supports/]
};
const advanced={
  11:([x,y,k,d],s)=>[x+k,north(s)?y+d:y-d,north(s)?/^North$/:/^South$/],
  12:([n,k])=>[n*k,String(n).repeat(k).length,/Multiplying a string/],
  13:([x,k])=>[x+k+x,x,/Reassigning x/],
  14:([x,y,n,k],s)=>[x+n-2,north(s)?y+k:y-k,/^West$/],
  21:([x,end,p])=>[bool(x<end||p>0),end-x,x<end?/^Only the first$/:/^Both comparisons$/],
  22:([x,end])=>[x<=end?x+3:x+1,x<=end?/^if$/:/^else$/],
  23:([a,b,k])=>[span(a,b,k).length,span(a,b,k).at(-1),/range stops/],
  24:([x,g],s)=>{
    let pos=x;for(let j=x;j<=g;j++){if(!s.includes('<=')&&j===g)break;pos++;}
    return [pos,g-x,choice(s)];
  },
  31:([a,b,c,d,x])=>[[a,b,c,d].at(x),4+x,/Existing indices/],
  32:([n,h,k])=>[n+h,k,/associated value/],
  33:([a,b,c,zero,h])=>[[a,b,c].filter(x=>x>h).reduce((t,x)=>t+x,zero),/Each stored item/],
  34:([n,k])=>visit(n,k,true),
  41:([x,y,u,v])=>[x-y-(u-v),/Order in the call/],
  42:([u,v])=>[u+v,u+v+u,/explicit return/],
  43:([x,h])=>[x,x+h+h,/assignment targets a local/],
  44:([n])=>[n+n+1,n%2?/^South$/:/^North$/,n%2?-1:1],
  51:([n,z,k])=>[Math.floor(n/k),/^Uncaught ZeroDivisionError/,/Division by zero/],
  52:([n])=>[root(n),n-root(n)**2,/^isqrt$/],
  53:([x,y])=>{assert.notEqual(x+1,y);return [x+1,/passes even though/,/independent standard/];},
  54:([x,y])=>[y,Number(x!==y)+1,/Check list emptiness/],
  61:([x,y],s)=>s.includes('b = a')?[y+1,y+1,/^One$/]:[x+1,y,/^Two$/],
  62:([n,k])=>[k+span(k,n).length+1,/^None$/,/yield suspends/],
  63:([s,k,d])=>[s*k+d,s*k===d?/^They tie/:/^scan$/,/time per call can differ/],
  64:([n])=>[span(0,n).reduce((a,b)=>a+b,0),0,/stored list supports/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Python curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Python');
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
test('Every blank, turn, move and prefix against independent displacement vectors',()=>{
  for(const k of [11,14])observe(k,(args,r)=>{
    const step=args.at(-1);
    let x=0,y=0,dx=1,dy=0;
    for(let j=0;j<=step;j++){
      switch(r['Line '+j]){
        case 'left()':[dx,dy]=[-dy,dx];break;
        case 'right()':[dx,dy]=[dy,-dx];break;
        case 'move()':x+=dx;y+=dy;break;
      }
      const face=dx>0?'East':dx<0?'West':dy>0?'North':'South';
      check(r['After '+j],'('+x+', '+y+') '+face);
    }
    assert.equal(Object.keys(r).filter(x=>x.startsWith('After ')).length,step+1);
  });
  observe(12,([a,b],r)=>{check(r.out,a===1?'"'+'4'.repeat(b+2)+'"':4*(2+b));check(r.Type,a===1?'str':'int');});
  observe(13,([a,b],r)=>{const initial=[2,5,8][a];check(r.saved,b?initial:'Unbound');check(r.x,initial+(b===2?3:0));});
});
test('Short-circuit, branch, range and explicit loop termination at the boundary',()=>{
  observe(21,([a,b,c],r)=>{
    const first=a===0;
    check(r['Second test'],first===!!c?'Skipped':'Evaluated');
    check(r.go,(c?first||b:first&&b)?'True':'False');
  });
  observe(22,([a,b],r)=>check(r['Final x'],a+2+(a<=b?1:-1)));
  observe(23,([a,b],r)=>check(r.Values,span(a,b+3).join(', ')));
  observe(24,([a,b],r)=>{
    let pos=0;
    while(b?pos<a+2:pos<=a+2){pos++;assert.ok(pos<=5);}
    check(r['Final x'],pos);check(r['Body runs'],pos);
  });
});
test('Actual positions, non-inserting get fallback and repeated ledger entries',()=>{
  observe(31,([a,b],r)=>check(r.x,numbers(r.Items).at([0,1,-1][a])));
  observe(32,([a,b],r)=>{
    const obj={A:2};obj['AB'[a]]=5;check(r.v,obj['ABC'[b]]??0);check(r['Stored keys'],Object.keys(obj).length);
  });
  observe(33,([a,b],r)=>check(r.total,numbers(r['Line 1']).slice(0,b).reduce((x,y)=>x+y,0)));
  observe(34,([a,b],r)=>{
    const history=['ABAC','BBCB','AAAA'][a].slice(0,b);
    for(const c of 'ABC')check(r[c+' visits'],history.split(c).length-1);
    check(r.Keys,new Set(history).size);
  });
});
test('Parameter order, printed versus returned results, rebinding and refactoring',()=>{
  observe(41,([a,b],r)=>check(r.d,Number(r.end)-Number(r.start)));
  observe(42,([a,b],r)=>{const n=[3,6,9][b];check(r.y,a?n:'None');check(r.Printed,a===1?'–':n);});
  observe(43,([a,b],r)=>{check(r.Returned,+r.Argument+2);check(r['Outer x'],b?r.Returned:r.Argument);});
  observe(44,([a,b],r)=>{
    const lines=Object.entries(r).filter(([k])=>k.startsWith('Line ')).map(x=>x[1]);
    const number=b?lines.filter(s=>s==='half_turn()').length*2:lines.length;
    check(r['Turns executed'],number);check(r.Heading,'East North West South'.split(' ')[number%4]);
  });
});
test('Specific handlers, square bounds, expected outputs and the real zero-endpoint case',()=>{
  observe(51,([a,b],r)=>{const d=[2,0,4][a];check(r.x,d?8/d:b?-1:'Unbound');check(r.Raised,d?'None':'ZeroDivisionError');});
  observe(52,([a,b],r)=>{const n=[9,12,16][b];check(r.k,root(n));check(r.Unused,n-root(n)**2);});
  observe(53,([a,b],r)=>{check(r.Expected,[1,4,8][b]);check(r.Test,Number(r.Actual)===+r.Expected?'Passed':'Failed');});
  observe(54,([a,b],r)=>{
    const items=JSON.parse(r.Route);
    check(r.Expected,items.at(-1)??'None');check(r.Observed,items.at(-1)??['IndexError',0,'None'][b]);
  });
});
test('Shared object identity, exhausted generator, attributed times and replayability',()=>{
  observe(61,([a,b],r)=>{
    const first={x:0},other=a?{}:first;other.x=[2,4,7][b];
    check(r['a.x'],first.x);check(r['b.x'],other.x);
  });
  observe(62,([a,b],r)=>{
    const xs=span(0,a+2).values();let last;
    for(let i=0;i<=b;i++)last=xs.next().value;
    check(r['Latest value'],last??'None');check(r['Values left'],Array.from(xs).length);
  });
  observe(63,([a,b],r)=>{check(r.scan,+r.Steps*2);check(r.draw,b?+r.Steps*3:r.Steps);});
  observe(64,([a,b,c],r)=>{
    const list=span(0,+r['Route length']),src=b?list.values():list;
    const sum=()=>Array.from(src).reduce((x,y)=>x+y,0);
    if(c)sum();check(r.Total,sum());check(r['Items retained'],Array.from(src).length);
  });
});
