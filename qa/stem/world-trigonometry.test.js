'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/trigonometry.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U01-P05-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls[0].options.flatMap((_,i)=>m.controls[1].options.map((_,j)=>({
  [m.controls[0].id]:i,[m.controls[1].id]:j
})));
const ids=Array.from({length:24},(_,i)=>'U01-P05-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[315,/two readings/],12:[13,/12 m leg/],13:[.6,/^Cosine$/],14:[9,/Ground tilts/],
  21:[2,/^2π$/],22:[8,/straight chord/],23:[3,/Cosine changes/],24:[-3,/720°/],
  31:[3,/Double radius/],32:[4,/halves/],33:[8,/Ten seconds/],34:[36,/Hour 12/],
  41:[30,/Sign of cosine/],42:[36,/Pythagorean/],43:[2,/coincides/],44:[4,/Only the farther/],
  51:[-.6,/signs disappear/],52:[1,/^cos A sin B$/],53:[4,/single point/],54:[45,/cos² θ = 1\/2/],
  61:[0,/Heights cancel/],62:[3,/sample misses/],63:[1,/whole turn/],64:[.125,/extra frequency/]
};
const rad=x=>x*Math.PI/180;
const cos=x=>Math.cos(rad(x)),sin=x=>Math.sin(rad(x));
const degrees=x=>x*180/Math.PI;
const dir=x=>{while(x<0)x+=360;while(x>=360)x-=360;return x;};
const quad=x=>cos(x)>0?sin(x)>0?1:4:sin(x)>0?2:3;
const eq=(x,y)=>Math.abs(x-y)<1e-8;
const sampledCos=(frequency,seconds,amplitude=1)=>amplitude*Math.cos(2*Math.PI*frequency*seconds);
// Enumerate generated integer-degree hits independently of the symbolic
// identities used by the lesson. All fixtures have integral root locations.
function roots(end,match,step=1){
  const result=[];
  for(let d=0;d<=end;d+=step)if(match(d))result.push(d);
  return result;
}
function lineRoots(x,h,r){
  // Solve the quadratic intersection and retain signed line coordinates.
  const p=-2*x,q=x*x+h*h-r*r,D=p*p-4*q;
  if(D<0)return [];
  return [...new Set([-1,1].map(s=>(-p+s*Math.sqrt(D))/2))];
}
function checkAlias(a,b,n){
  for(let i=0;i<20;i++)assert.ok(eq(sampledCos(a,i/n),sampledCos(b,i/n)));
}
const transfer={
  11:([s,r])=>[s-r,dir(s-r),/^Continuous/],
  12:([x,y])=>[x,Math.hypot(x,y),/^The side opposite/],
  13:([r,s,c])=>[r*s,r*c,/Sine divided/],
  14:([l,num,den])=>[l*num/den,l*num/(den*2),/Vertical height/],
  21:([a,k])=>[rad(a)*k/Math.PI,Math.floor(a/360),/circumference/],
  22:([r,d])=>[r*d,d/2,/roller slips/],
  23:([d])=>[quad(d),degrees(Math.acos(Math.abs(cos(d)))),[null,/Both positive/,/Cosine negative/,/Both negative/,/Sine negative/][quad(d)]],
  24:([r,d])=>[r*cos(d),r*sin(d),/Final direction/],
  31:([lo,hi])=>[(hi+lo)/2,(hi-lo)/2,/Subtract five/],
  32:([n,t])=>[t/n,n/t,(n+1)*t/n,/Compare successive/],
  33:([a,b,d])=>[a+d,b-a,/Midline/],
  34:([a,b,x,y])=>[2*b-a,(x-y)/2,/Halfway/],
  41:([d])=>[dir(d),degrees(Math.asin(sin(d))),/restricted range/],
  42:([a,b,d])=>{
    const sq=Math.hypot(a-b*cos(d),b*sin(d))**2;
    return [sq,a*a+b*b-sq,/known angle is included/];
  },
  43:([x,h,r])=>{
    const n=lineRoots(x,h,r).filter(y=>y>0).length;
    return [Math.hypot(x,h),n,[/^Reach is too short/,h===r?/just touches/:/coincides/,/^Both crossings/][n]];
  },
  44:([x,h,r])=>[...lineRoots(x,h,r),/circle can cut/],
  51:([r,x])=>[-Math.sqrt(r*r-x*x),1-(x/r)**2,/Squaring a coordinate/],
  52:([r,y,d,x,e])=>[-r*y/d,r*x/e,/^cos A$/],
  53:([r,n])=>{
    const list=roots(360*n-1,d=>eq(sin(d),sin(r)));
    return [list.length,list.at(-1),/^The positive/];
  },
  54:([u,v,w,end])=>{
    const list=roots(end-1,d=>eq(Math.cos(2*rad(d)),0),45);
    return [list.length,list.at(-1),/^Set cos\(2θ\)/];
  },
  61:([x,y])=>{
    const value=t=>sampledCos(1,t,x)+sampledCos(2,t,y);
    return [value(.5),value(.25),/^Only their sum/];
  },
  62:([f,n])=>{checkAlias(f,n-f,n);return [n-f,n-2*f,/angles sum/];},
  63:([a,d,t])=>[a+t*d,a+t*d-Math.floor(a+t*d),/Unwrapped phase/],
  64:([n,a,b,k])=>{
    const u=sampledCos(a,.5/n,k),v=sampledCos(b,.5/n,k);
    return [u,Math.abs(u-v),/^Both signals peak/];
  }
};
const advanced={
  11:([a,b])=>[dir(b-a),dir(a-b),/^No, either/],
  12:([c,y])=>[Math.sqrt(c*c-y*y),/top angle/,90],
  13:([y,a,b])=>[y*b/a,Math.hypot(y,y*b/a),/^12\/5$/],
  14:([h,r,x])=>[h*x/r,2,/shares the tower/],
  21:([n,k])=>[-180*n/k,dir(-180*n/k),/Signed angle/],
  22:([s,t,r])=>[s/t,r*t-s,/Each radian/],
  23:([d])=>[dir(180-d),quad(180-d),/^It changes/],
  24:([x,y,d])=>[x*cos(d)+y*sin(d),y*cos(d)-x*sin(d),/Sum of coordinate squares/],
  31:([m,a])=>[5-2*(m-a),2*a,/become troughs/],
  32:([n,x,y])=>[(y-x)/(n-1),y+(y-x)/(2*n-2),/Both endpoints/],
  33:([t,d])=>[d%t,Math.floor(d/t),/whole periods/],
  34:([a,,b,,d])=>[2*(b-a),2*b-a+d,/shrinking/],
  41:([r,n])=>{
    const list=roots(360*n-1,d=>eq(sin(d),sin(r)));
    return [list[0],list.at(-1),/Negative cosine/];
  },
  42:([x,A,B])=>[x/sin(A),(x*sin(B)/sin(A))**2,/remaining angle/],
  43:([x,h,r])=>{const a=lineRoots(x,h,r);return [a[0],a.filter(t=>t>0).length,/behind/];},
  44:([x,h,r,min])=>{const a=lineRoots(x,h,r);return [a[0],a.filter(t=>t>=min).reduce((u,v)=>u+v,0),/before or after/];},
  51:([y,r])=>{const x=-Math.sqrt(r*r-y*y);return [x,x+y,/Both signs/];},
  52:([r,x,d,y,e,u,f,v,g])=>{
    const a=Math.atan2(y/e,x/d)+Math.atan2(v/g,u/f);
    return [r*Math.cos(a),r*Math.sin(a),/Final squared/];
  },
  53:([end])=>{
    const list=roots(end,d=>eq(sin(d),0),90);
    return [list.length,list.length-2,/half turn/];
  },
  54:([,,end])=>{
    const list=roots(end,d=>eq(sin(2*d),1),45);
    return [list.length,list.at(-1),/sine sum formula/];
  },
  61:([u,v])=>[(u-v)/2,(u+v)/2,/phases and offset/],
  62:([n,f])=>{checkAlias(f,n+f,n);return [n+f,2*(n+f)+1,/No components/];},
  63:([a,b,t,x])=>[(b-a)/t,b+x*(b-a)/t,/curved lead/],
  64:([a,b,k,n])=>{
    const gap=d=>Math.abs(sampledCos(a,1/(d*n),k)-sampledCos(b,1/(d*n),k));
    assert.ok(gap(6)>2&&gap(4)<2);
    return [gap(4),gap(6),/One sixth/];
  }
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Trigonometry curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Trigonometry');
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

test('Survey degeneracy, phase spacing, aliases, and exact sampling on the displayed instruments',()=>{
  const rows=(id,i,j)=>{
    const m=planet.find(q=>code(q)===id);
    return Object.fromEntries(m.experiment({[m.controls[0].id]:i,[m.controls[1].id]:j}).rows);
  };
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const wave=rows(33,i,j),times=numbers(wave['Peak times']);
    assert.deepEqual(times,[2*i,2*i+8]);
    assert.equal(wave.Midline,j);
    const report=rows(44,i,j),allowed=numbers(report['Allowed (m)']);
    assert.deepEqual(allowed,lineRoots(6+2*i,3,5).filter(x=>x>=[1,5,8][j]));
    const duration=[0,.5,.25][j],s=rows(64,i,j);
    const expected=Array.from({length:4},(_,k)=>(duration+k)/4);
    const gap=Math.max(...expected.map(t=>Math.abs(sampledCos(1,t)-sampledCos(5+i*4,t))));
    assert.ok(Math.abs(gap-Number(s['Largest sampled gap']))<.00051);
    const alias=rows(62,i,j),n=4+j*2;
    const readings=numbers(alias['Dashed readings']);
    assert.equal(readings.length,n);
    readings.forEach((v,k)=>assert.ok(Math.abs(v-sampledCos(3+2*i,k/n))<.00051));
  }
  for(let i=0;i<4;i++)assert.equal(rows(43,i,0).Triangles,[0,1,2,1][i]);
  assert.equal(rows(64,1,1)['Largest sampled gap'],'0');
  assert.ok(+rows(64,1,2)['Largest sampled gap']>1);
});
