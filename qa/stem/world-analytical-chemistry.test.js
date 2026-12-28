'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/analytical-chemistry.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U03-P04-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls[0].options.flatMap((_,i)=>m.controls[1].options.map((_,j)=>({
  [m.controls[0].id]:i,[m.controls[1].id]:j
})));
const ids=Array.from({length:24},(_,i)=>'U03-P04-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[4,/Include the missing/],12:[4,/bright region is overrepresented/],13:[9,/changed sensitivity/],14:[6,/Rows have equal/],
  21:[2,/Better repeatability/],22:[-4,/response can change/],23:[1,/not a guaranteed bound/],24:[1,/^Spread only/],
  31:[3,/another level can test/],32:[5,/One signal cannot resolve/],33:[-10,/same signed residual/],34:[3,/lies on the plateau/],
  41:[1.2,/squared/],42:[10,/Changing retention time/],43:[1.5,/overlap can grow/],44:[4,/^Only the pair$/],
  51:[2,/B resists this/],52:[8,/How often weak/],53:[3,/background changes slope/],54:[4,/scope no longer/],
  61:[5,/identical additive/],62:[3,/pairs fail agreement/],63:[-3,/tests performance on evidence/],64:[5,/Independent check readings/]
};
const yn=x=>x?/^Yes$/:/^No$/;
const allow=x=>x?/^Report within/:/^Hold the result/;
const total=xs=>xs.reduce((x,y)=>x+y,0);
const average=xs=>total(xs)/xs.length;
const dev=xs=>Math.sqrt((total(xs.map(x=>x*x))-total(xs)**2/xs.length)/(xs.length-1));
const compare=x=>x.slice(3,6).map((y,i)=>y-x[i]);
const transfer={
  11:([n,p,k])=>[n-p,p-k,/unlisted cells remain/],
  12:([x,y])=>[(x+3*y)/4,/^Too high/],
  13:([x,y])=>[x-y,/A signal can occur/],
  14:([k,x,y])=>{const mu=(x+(k-1)*y)/k;return [mu,x-mu,/Cover every row/];},
  21:x=>[average(x),dev(x),/Better repeatability/],
  22:([v,...x])=>[average(x)-v,average(x)>v?/^High$/:/^Low$/],
  23:([s,n])=>[s/Math.sqrt(n),/Independent repeat errors/],
  24:([t,a,b,c,h])=>{const bias=average([a,b,c])-t,s=dev([a,b,c]);return [bias,s,yn(Math.max(Math.abs(bias),s)<=h)];},
  31:([b,x,y])=>[(y-b)/x,/^The intercept/],
  32:([x0,x1,x2,x3,y0,y1,y2,y3])=>{
    const b=(y2-y0)/(x2-x0);assert.equal(y1-y0,b*(x1-x0));return [b,y3-y0-b*(x3-x0),/two assigned levels/];},
  33:([b,k,x,y])=>[y-b-k*x,/another mismatch/],
  34:([b,k,lo,h,y])=>[b+k*h,(y-b)/k,yn(y>=b+k*lo&&y<=b+k*h)],
  41:([io,it])=>[Math.log10(io/it),io-it,/would stay fixed/],
  42:([h,s,w])=>[h*s/w,/Integrated signal/],
  43:([x,y,a,b])=>[(y-x)/average([a,b]),average([x,y]),/distances scale/],
  44:([x,y,v,h])=>[Math.abs(x-v),Math.abs(y-v),Math.abs(x-v)<=h?/^Broad only$/:/^Pair only$/],
  51:([a,b])=>[b/2,a-b,/Keep half/],
  52:([z,s,y])=>[z+3*s,yn(y>z+3*s)],
  53:([k,r,x])=>[x*r,x*(r/k-1),/matching matrix/],
  54:([lo,h,v],scene)=>{
    const failed=Number(v>h||v<lo)+Number(scene.includes('cloudy'));
    return [average([lo,h]),h-v,failed,allow(!failed)];},
  61:([a,b])=>[Math.hypot(a,b),/Independent errors do not/],
  62:x=>[average([x[0],x[3]]),average(compare(x)),yn(compare(x).every(d=>Math.abs(d)<=x[6]))],
  63:([a,x,y,z,w,h])=>[1+[x,y,z,w].findIndex(v=>Math.abs(v-a)>h),a-h,/tests performance on evidence/],
  64:([a,...r])=>[r[2]-a,Math.max(...r),new Set(r).size===r.length?/^A steady shift/:/^An isolated/]
};
const advanced={
  11:([n,,k])=>[n-k,/multiple entries give/],
  12:([x,y,n,m])=>[(x*n+y*m)/(n+m),/Target weights alone/],
  13:([,v])=>[-v,/log identifying/],
  14:([x,y])=>[(x+3*y)/4-(x+y)/2,/region weights/],
  21:([s,k])=>[s*k,/only changed the reporting scale/],
  22:([v,y])=>[3*v*(y/v-1),/their discrepancies/],
  23:([x,y])=>[Math.hypot(x,y),/common calibration/],
  24:([v,s,k])=>[v+k,s,/scatter remains/],
  31:([a,b,y])=>[(y-a)/b,/test prediction independently/],
  32:([a,b,c])=>[(c-a)/2,b-a,/Clipping can reduce/],
  33:([a,,b])=>[(a+b)/2,/level-dependent term/],
  34:([a,b,y])=>[Math.ceil((y-a)/b)-1,/Only a lower bound/],
  41:([e,d,A])=>[A/(e*d),/inferred absorbing level/],
  42:([a,b,offset])=>[b+offset,b-a,/preserves only their difference/],
  43:([d,r])=>[d/r,/identity requires/],
  44:([,lo,hi,v])=>{assert.equal(hi-lo,2*v);return [hi-v,/Both remain compatible/];},
  51:([a,b])=>[a-b,/identical responses/],
  52:([y,b,k])=>[(y-b)/k,/individual readings can fall/],
  53:([x,z,y,w])=>[(w-y)/(z-x),(w+y)/2,/sensitivity may change/],
  54:([,hi,k,y],s)=>[hi*k,allow(!s.includes('clear')&&y<=hi*k),/calibration claim depends/],
  61:([x,y,r])=>[Math.sqrt(x*x+y*y-2*r*x*y),/additional error cancels/],
  62:x=>{const worst=Math.max(...compare(x).map(Math.abs));return [worst,(x[2]+x[5])/2,yn(worst<=x[6]),/Opposite errors/];},
  63:([a,v,h])=>[v-1,yn(Math.abs(v-a)<=h),/fresh, independently assigned/],
  64:([a,...y])=>{
    const h=y.pop(),steps=y.slice(1).map((v,j)=>v-y[j]);assert.equal(new Set(steps).size,1);
    return [average(steps),1+y.findIndex((v,j)=>j>=4||Math.abs(v-a)>h),Math.max(...y),/Retain them/];}
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Analytical Chemistry curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Analytical Chemistry');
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

const matrix=(c,f)=>{
  const m=planet.find(m=>code(m)===c);
  for(const values of cases(m)){
    const [a,b]=Object.values(values);
    const data=Object.fromEntries(m.experiment(values).rows.map(([k,v])=>[k,v.replaceAll('−','-')]));
    f(a,b,data);
  }
};
const close=(x,y)=>assert.ok(Math.abs(+x-y)<.00006,x+' compared with '+y);
const statement=b=>b?'Yes':'No';
test('Equal-volume weights, repeat spread and uncertainty components',()=>{
  matrix(12,(a,b,r)=>{
    const cells=Array.from({length:16},(_,i)=>i<4*(a+1)?10:2);
    const sample=Array.from({length:4},(_,i)=>i<=b?10:2);
    close(r.Difference,average(sample)-average(cells));
    close(r['Target mean'],average(cells));
  });
  matrix(21,(a,b,r)=>{
    const values=numbers(r.Scans);close(r.Mean,average(values));close(r['Sample s'],dev(values));
  });
  matrix(23,(a,b,r)=>{
    const n=[1,4,16][a];close(r['Combined standard uncertainty'],Math.sqrt(16/n+b**2));
  });
  matrix(24,(a,b,r)=>{
    const v=numbers(r.Scans);assert.equal(r['Both pass?'],statement(Math.abs(average(v)-10)<=1&&dev(v)<=1));
  });
});
test('Saturation changes a free-intercept fit and restricts the inverse',()=>{
  matrix(32,(a,b,r)=>{
    const x=numbers(r['Dye levels']).slice(0,+r['Included levels']);
    const y=numbers(r.Signals).slice(0,x.length);
    const z=x.map(v=>Math.min(2+5*v,17+5*a));
    assert.deepEqual(y,z);
    const sx=total(x),sy=total(y),sxy=total(x.map((v,j)=>v*y[j])),sx2=total(x.map(v=>v*v));
    const determinant=x.length*sx2-sx**2;
    close(r.Intercept,(sy*sx2-sx*sxy)/determinant);
    close(r.Slope,(x.length*sxy-sx*sy)/determinant);
    if(b===2&&a!==2)assert.ok(+r.Slope<5&&+r.Intercept>2);
    else close(r.Slope,5);
  });
  matrix(33,(a,b,r)=>close(r.Residual,+r.Observed-Number(r.Predicted)));
  matrix(34,(a,b,r)=>{
    const support=Array.from({length:6},(_,i)=>2+5*i).filter(v=>v<Number(r.Ceiling));
    const index=support.indexOf(Number(r['Unknown signal']));
    assert.equal(r['Dye estimate'],index>=0?String(index):'Withheld');
  });
});
test('Transmission, peak areas and widths and a held-out point in the overlap',()=>{
  matrix(41,(a,b,r)=>{
    close(r.Absorbance,(a+1)*(b+1)/5);
    close(r['Transmission (%)'],100/10**Number(r.Absorbance));
  });
  matrix(42,(a,b,r)=>close(r['Area (signal s)'],r.Height*r['Width σ (s)']*Math.sqrt(2*Math.PI)));
  matrix(43,(a,b,r)=>close(r.Resolution,2*r['Separation (s)']/(2*r['Each base width (s)'])));
  matrix(44,(a,b,r)=>{
    const dt=Number(r['Time (s)'])-5;
    const single=8/Math.exp(2*dt*dt/9),pair=8*Math.exp(-dt*dt/2)*Math.cosh(1.5*dt);
    close(r['One prediction'],single);close(r['Pair prediction'],pair);
    close(r.Observed,[single,pair,(single+pair)/2][a]);
    for(const [k,v] of [['Single',single],['Pair',pair]])assert.equal(r[k+' fits?'],statement(Math.abs(v-r.Observed)<=.5));
  });
});
test('Matrix selection, interference, threshold equality and reporting gate',()=>{
  matrix(51,(a,b,r)=>close(r['A dye error'],(+r['Signal A']-r['Signal B'])/2));
  matrix(52,(a,b,r)=>assert.equal(r['Flagged?'],statement(Number(r.Signal)>2+3*(1+a))));
  matrix(53,(a,b,r)=>close(r['Apparent minus true'],(1+a)*(b-1)));
  matrix(54,(a,b,r)=>assert.equal(r['Dye level'],a===1&&b===0?'3':'Withheld'));
});
test('Covariance, agreement behind perfect correlation, band checks and drift order',()=>{
  matrix(61,(a,b,r)=>close(r['Combined standard u'],[Math.hypot(3,3+a),a,6+a][b]));
  matrix(62,(a,b,r)=>{
    const x=numbers(r.A),y=numbers(r.B);
    const corr=total(x.map((v,j)=>(v-average(x))*(y[j]-average(y))))/(dev(x)*dev(y)*(x.length-1));
    close(r.Correlation,corr);close(r['Mean difference'],average(y)-average(x));
    assert.deepEqual(numbers(r['Pair means']),x.map((v,j)=>(v+y[j])/2));
    if(a===1&&b===0)assert.equal(r['Mean difference'],'2');
  });
  matrix(63,(a,b,r)=>{
    const flags=numbers(r.Readings).flatMap((x,j)=>Math.abs(x-10)>b+1?[j+1]:[]);
    assert.equal(r['Flagged checks'],flags.length?flags.join(', '):'None');
  });
  matrix(64,(a,b,r)=>{
    const y=numbers(r['Hourly readings']);
    const index=y.findIndex(v=>v<8||v>12);
    assert.equal(r['First band flag'],index<0?'None':String(index+1));
    assert.equal(r['First trend flag'],a===2?'5':'None');
    if(a===2&&b===2)assert.equal(index,5);
  });
});
