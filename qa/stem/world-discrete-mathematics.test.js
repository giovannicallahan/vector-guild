'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/discrete-mathematics.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U01-P09-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls[0].options.flatMap((_,i)=>m.controls[1].options.map((_,j)=>({
  [m.controls[0].id]:i,[m.controls[1].id]:j
})));
const ids=Array.from({length:24},(_,i)=>'U01-P09-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[3,/satisfies/],12:[0,/One station hears every/],13:[5,/Some sensor is offline/],14:[5,/holds on that range/],
  21:[8,/union is B/],22:[4,/outer labels/],23:[1,/two possible/],24:[13,/Every cross/],
  31:[8,/Factor the arbitrary/],32:[3,/capacity would be eight/],33:[9,/count through n is n²/],34:[13,/^n \+ 1$/],
  41:[13,/station by station/],42:[10,/two orders/],43:[6,/counts add/],44:[10,/Ordered pairs/],
  51:[9,/cycle/],52:[1,/Connectivity/],53:[2,/subset of scans/],54:[12,/every two-link outage/],
  61:[2,/empty prefix/],62:[14,/nonnegative size/],63:[15,/^Quadratic$/],64:[4,/Length is a nonnegative/]
};
const sumTo=n=>Array.from({length:n},(_,i)=>i+1).reduce((a,b)=>a+b,0);
const transfer={
  11:([n,k])=>[n-k,/B true and A false/],
  12:([n])=>[n,0,/Every probe has some/],
  13:([n,k])=>[n-k,/live but uncalibrated/],
  14:([,n,k])=>[k,n-k+1,/^Transmits implies verified$/],
  21:([a,b,k])=>[a+b-k,(a-k)+(b-k),/Membership stays/],
  22:([,n])=>[sumTo(n-1),/^Transitivity$/],
  23:([n])=>[n-1,/Redirect one/],
  24:([n,k])=>[n**2+k**2,(n+k)**2-n**2-k**2,/^Transitivity$/],
  31:([u,v,x,y,a,b])=>[(u*a+v+x*b+y)/2,/is always an integer/],
  32:([n,b,k])=>[b*k,Math.ceil(n/b),/required total exceeds/],
  33:([n])=>[(n+1)**2-n**2,/Verify side one/],
  34:([b,,,n])=>[b+sumTo(n),sumTo(n+1)-sumTo(n),/Check stage zero/],
  41:([n,k,r])=>[n*k+r,/Every station supports/],
  42:([n])=>[sumTo(n-1)*2,sumTo(n-1),/Exchanging the two/],
  43:([n,a,b,k])=>[a+b-k,n-(a+b-k),/shared item must/],
  44:([n,k])=>[sumTo(n-1)+k,k,/ordinary pair has two/],
  51:([x,y])=>[y,x+y,/Deleting a ring/],
  52:([n])=>[n-2,2,/alternate path/],
  53:([n,group,slots])=>[n-group+slots,/restricted group outnumbers/],
  54:([a,b])=>[Math.max(a,b),Math.abs(a-b),/disjoint edge sets/],
  61:([n,z])=>[n-z+1,/Add the next bit/],
  62:([n,c,b])=>[b+c*n,n+1,/reductions equals/],
  63:([n,c])=>[n*(n+c),/^Quadratic$/],
  64:([n,c])=>{
    let r=n,k=0;
    while(r>0){r-=Math.min(r,c);k++;}
    return [k,n-k,/pass strictly reduces/];
  }
};
const advanced={
  11:([a,b,u])=>[a+b-u,u-b,/^A and not B$/],
  12:([n,k])=>[n*k-k,/unserved probe needs/],
  13:([n])=>[n-1,/Strictly fewer/],
  14:([n])=>[n+1,/Every tested/],
  21:([n,a,b,out])=>[a+b+out-n,n-out-b,/specified universe/],
  22:([n])=>{
    let one=0,two=0;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      if(Math.abs(i-j)<=1)one++;
      if(Math.abs(i-j)===2)two++;
    }
    return [one,two,/failure of transitivity/];
  },
  23:([n])=>[n-1,/identical inputs/],
  24:([n,k])=>[n*n-k*k-(n-k)**2,n*n-2*k*(n-k),/nonempty disjoint/],
  31:([n])=>[sumTo(n),/One factor is always/],
  32:([n,k])=>[n*(k-1)+1,/target-minus-one/],
  33:([n])=>{
    let size=2;
    for(let i=2;i<=n;i++)size+=2*i-1;
    return [size,/base case is wrong/];
  },
  34:([b,,n])=>[b+2*sumTo(n),b,/Substitute zero/],
  41:([n,r])=>[2*n+3*r,/missing at some sites/],
  42:([n])=>{
    let triples=0;
    for(let largest=3;largest<=n;largest++)triples+=sumTo(largest-2);
    return [triples,/six orders/];
  },
  43:([a,k,t])=>[3*(a-2*(k-t)-t)+3*(k-t)+t,/added three times/],
  44:([n])=>[n*sumTo(n-2),/middle site still matters/],
  51:([a,b])=>[(a+1)+(b+1)-2,/Follow one path/],
  52:([n,k])=>[n-k,k-1,/different current components/],
  53:([n])=>[1,n-1,/flexible scan/],
  54:([a,b,k])=>[Math.min(a,b)+k,Math.max(a,b)+k,/every path/],
  61:([k,n])=>[k+n,/Initialization/],
  62:([n,b])=>[sumTo(n)+b,/Linear depth/],
  63:([k])=>{
    let n=1;
    while(k*n>=n*n)n++;
    return [n,/upper bound can be loose/];
  },
  64:([n])=>[sumTo(n),n,/Both halt/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Discrete Mathematics curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Discrete Mathematics');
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
      const s=state(),task=R.task(m,s),expected=solve(m,s.phase,s.round);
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

test('Reachability, minimum cost and matching sizes are correct under every network setting',()=>{
  for(const m of planet.filter(m=>m.id.includes('C05'))){
    for(const v of cases(m)){
      const data=Object.fromEntries(m.experiment(v).rows);
      if(code(m)===53){
        const pairs=data['Available pairs'].split(', '),picked=data.Chosen.split(', ');
        assert.equal(new Set(picked.map(x=>x[0])).size,picked.length);
        assert.equal(new Set(picked.map(x=>x[1])).size,picked.length);
        assert.ok(picked.every(x=>pairs.includes(x)));
        let max=0;
        for(const a of ['','A','B','C'])for(const b of ['','A','B','C'])for(const c of ['','A','B','C']){
          const choices=[a,b,c],slots=choices.filter(Boolean);
          if(new Set(slots).size!==slots.length||!choices.every((v,i)=>!v||pairs.includes((i+1)+v)))continue;
          max=Math.max(max,slots.length);
        }
        assert.equal(data.Maximum,max);
        continue;
      }
      // Floyd-Warshall independently checks the small undirected teaching graph.
      const d=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>i===j?0:Infinity));
      const edges=data['Operating links'].split(', ');
      for(const edge of edges){
        const i=edge.charCodeAt(0)-65,j=edge.charCodeAt(1)-65;
        assert.notEqual(edge.substring(0,2),data.Outage);
        d[i][j]=d[j][i]=Number(edge.slice(3));
      }
      for(let k=0;k<6;k++)for(let i=0;i<6;i++)for(let j=0;j<6;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);
      const reachable=d[0].filter(Number.isFinite).length;
      assert.equal(data['Reachable from A'],reachable);
      assert.equal(data['Least cost'],Number.isFinite(d[0][3])?d[0][3]:'No route');
      if(code(m)===52)assert.equal(data.Tree,reachable===6&&edges.length===5?'Yes':'No');
      if(code(m)===54)assert.equal(data['Least cost'],v.cut===1?9+3*v.lower:6);
    }
  }
});
