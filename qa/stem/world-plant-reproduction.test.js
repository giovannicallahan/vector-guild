'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/plant-reproduction.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U05-P04-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls[0].options.flatMap((_,i)=>m.controls[1].options.map((_,j)=>({
  [m.controls[0].id]:i,[m.controls[1].id]:j
})));
const ids=Array.from({length:24},(_,i)=>'U05-P04-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[/group of spore/, /give rise to a gametophyte/],12:[6,/Each gamete contributes/],13:[/^Gametophyte$/, /scales are independent/],14:[/^Gametophyte$/, /^Fertilization$/],
  21:[4,/^Filament$/],22:[/^Style$/, /^Ovary$/],23:[4,/How many ovules/],24:[/^Stigma$/, /^No stigma landing/],
  31:[/^Unknown$/, /Pollination is recorded/],32:[3,/visitor can miss/],33:[/^Unclear$/, /^No delivery$/],34:[4,/Some visits can end/],
  41:[12,/^Zygote$/],42:[/^Zygote$/, /^Ovule covering$/],43:[/^Ovary wall$/, /One enclosing/],44:[/^Ovule covering$/, /^Ovary wall$/],
  51:[3,/New shoots can/],52:[3,/distinct combinations/],53:[6,/arrival may have/],54:[/^Reed$/, /^Star$/],
  61:[5,/first recorded flower/],62:[1,/Both timing windows/],63:[3,/measured rate is zero/],64:[2,/caused a decline in fertilization/]
};
// Enumerate calendar squares instead of subtracting interval endpoints.
const overlap=(a,b,c,d)=>Array.from({length:b-a+1},(_,i)=>a+i).filter(n=>n>=c&&n<=d);
const transfer={
  11:([n])=>[n+n,/give rise to a gametophyte/],
  12:([n])=>[n+n,/Each gamete contributes/],
  13:([n],s)=>s.includes('producing spores')?[/^Sporophyte$/,n*2]:[/^Gametophyte$/,n],
  14:([n],s)=>s.includes('gametes to zygote')?[n+3,/^Fertilization$/]:[n+5,/^Meiosis$/],
  21:([n],s)=>[s.includes('support under')?/^Filament$/:/^Anther$/,n/2],
  22:([n],s)=>s.includes('exposed')?[/^Stigma$/,n]:s.includes('connecting')?[/^Style$/,n+1]:[/^Ovary$/,n+2],
  23:([n])=>[n,/How many ovules/],
  24:([n,k])=>[n-k,/^Anther$/, /Pollination is recorded/],
  31:([n])=>[n+2,/An upper bound/],
  32:([n,k])=>[n-k,/visitor can miss/],
  33:([n],s)=>s.includes('shows a new')?[/^Delivered$/,n+1]:s.includes('no new')?[/^No delivery$/,n]:[/^Unclear$/,n],
  34:([n,k])=>[n-k-2,n-k,/Some visits can end/],
  41:([n],s)=>s.includes('central cell')?[/^First endosperm nucleus$/,n*3]:[/^Zygote$/,n*2],
  42:([n],s)=>s.includes('central-cell')?[/^Endosperm$/,n*3]:[s.includes('zygote')?/^Embryo$/:/^Seed coat$/,n*2],
  43:([n,k])=>[n*k,/^Ovary wall$/],
  44:([n],s)=>[s.includes('small plant')?/^Zygote$/:s.includes('outer coat')?/^Ovule covering$/:/^Ovary wall$/,n,/^A pollen grain arriving/],
  51:([n])=>[n-1,/New shoots can/],
  52:([n,k])=>[n-k,/distinct combinations/],
  53:([a,b])=>[b,/arrival may have/],
  54:([a,b])=>[a>b?/^Reed$/:/^Star$/,a+b,/Star has the farther/],
  61:([a])=>[a+1,/first recorded flower/],
  62:([a,b,c,d])=>[overlap(a,b,c,d).length,overlap(a,b,c,d)[0],/Both timing windows/],
  63:([n,h])=>[n/h,h,/observation hours/],
  64:([a,b,c,d,n,h])=>[overlap(a,b,c,d).length,overlap(a,b,c,d)[0],n/h,/caused a decline in fertilization/]
};
const advanced={
  11:([n])=>[n/2,/single cell with one set/],
  12:([n])=>[n/2,/spore can develop/],
  13:([n])=>[n/2,/small body has many/],
  14:([n])=>[n+2,n+3,/Meiosis produces spores/],
  21:([n,h])=>[n*2-2*h,/missing picture/],
  22:([n])=>[n+2,/stigma, which receives/],
  23:([x,y])=>[x-y,/Why the other/],
  24:([x,y])=>[x,x+y,/record of gamete/],
  31:([n,k,h])=>[n-k-h,n-k,/records pollen transfer only/],
  32:([a,b])=>[a+b,b,/visitor may have returned/],
  33:([a,b,c])=>[a+b,a+c,/records pollen transfer only/],
  34:([n,a,k,b])=>[a+k,b>a+k?/^Yes, B exceeds/:/No, a tie/,/records pollen transfer only/],
  41:([n])=>[n/3*2,/central cell already/],
  42:([x,y])=>[y-x,/different origins/],
  43:([n,h])=>[n-h,h,/several later events/],
  44:([n,m,h])=>[n*h,m,/transport record is absent/],
  51:([n,k])=>[n-k,/history is supplied/],
  52:([n,m,h])=>[n+m-h,/key is a limited/],
  53:([a,b,h])=>[a+h-(b-1),b-1,/larger arrival count/],
  54:([a,b,k])=>[a+b-k,/both species/],
  61:([x,y,z])=>[y,y<z?/^Yes, even the latest/:/^No, the true dates/],
  62:([a,b,c,d,e,f])=>[overlap(a,b,e,f).length,overlap(a,b,c,d).at(-1),/fertilization was not/],
  63:([n,h,m,g])=>[m/g-n/h,g+h,/records may also differ/],
  64:([d,e,f,x,y,z,h,j,k])=>[z/k,h+j+k,z/k>x/h?/^Higher hourly rate/:/^Equal hourly rates/,/caused a decline in fertilization/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Plant Reproduction curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Plant Reproduction');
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
    const [a,b]=Object.values(values),result=m.experiment(values);
    const rows=Object.fromEntries(result.rows.map(([k,v])=>[k,v.replaceAll('−','-')]));
    f(a,b,rows,m.draw({mode:'experiment',motion:false,values,data:result}));
  }
};
const close=(x,y)=>assert.ok(Math.abs(+x-y)<.00006,x+' compared with '+y);
const state=b=>b?'Yes':'No';
const disks=(svg,r,color)=>(svg.match(new RegExp(' r="'+r+'" fill="'+color+'"','g'))||[]).length;
test('Frond symbols, cell contributions and all twenty five-stage cycle moves',()=>{
  matrix(11,(a,b,r,svg)=>{
    close(r['Underside cluster count'],(3+a)*2);close(r['Visible clusters'],b===1?(3+a)*2:0);
    if(b!==2)close(disks(svg,7,'#ffc572'),r['Visible clusters']);
  });
  matrix(12,(a,b,r)=>{
    close(r.Cells,b?1:2);close(r['Chromosomes per cell']*r.Cells,r['Total marks']);
    close(r['Total marks'],2*r['Set size']);
  });
  matrix(13,(a,b,r)=>{
    assert.equal(r.Product,a?'Gametes':'Spores');close(r['Chromosome sets per cell'],a?1:2);
  });
  const stages=['Spore','Gametophyte','Gametes','Zygote','Sporophyte'];
  matrix(14,(a,b,r)=>{
    assert.equal(r.Start,stages[a]);
    assert.equal(r.End,stages.concat(stages)[a+b+1]);close(r['Sets per cell at end'],/^Zygote|^Sporophyte/.test(r.End)?2:1);
  });
});
test('Flower structures and pollen arrival reach the right labels and image coordinates',()=>{
  matrix(21,(a,b,r)=>{
    close(r.Anthers,r.Filaments);close(r.Stamens,a+2);close(r['Visible lobes'],2*r.Stamens);
  });
  matrix(22,(a,b,r)=>{assert.equal(r.Part,['Stigma','Style','Ovary'][a]);close(r['Position from top'],a+1);});
  matrix(23,(a,b,r)=>{close(r['Distinct ovules'],a+2);close(r.Ovaries,1);assert.equal(r['Mature seed count'],'Unknown');});
  matrix(24,(a,b,r,svg)=>{
    assert.equal(r.Origin,'Anther');
    assert.equal(r['Stigma contact shown'],state(!a&&b===2));assert.equal(r['Fertilization shown'],'No');
    if(b===2)assert.ok(svg.includes(a?'translate(292 146)':'translate(178 88)'));
  });
});
test('Missing endings are neither failures nor deliveries, even on complete visit counts',()=>{
  matrix(31,(a,b,r)=>assert.equal(r.Transfer,b===2?['Yes','No','Unknown'][a]:'Unknown'));
  matrix(32,(a,b,r)=>{
    assert.equal(r.Visit,state(a!==0));assert.equal(r['Stigma contact'],state(a===2));assert.equal(r.Transfer,'Unrecorded');
  });
  matrix(33,(a,b,r)=>{assert.equal(r.Endpoint,b?['Delivered','No delivery','Unclear'][a]:'Pending');if(b&&a===2)assert.equal(r['Grains in view'],'Unknown');});
  matrix(34,(a,b,r)=>{
    if(!b)return assert.equal(r['Delivery record'],'Hidden');
    const xs=r['Delivery record'].split(', ');
    close(xs.length,r.Visits);close(r.Confirmed,xs.filter(x=>x==='Yes').length);
    if(b===2)close(r['Possible maximum'],xs.filter(x=>x!=='No').length);
  });
});
test('Each fusion outcome, the persistent seed reserve, and the two separate envelopes',()=>{
  matrix(41,(a,b,r)=>{
    close(r['Combined sets'],r.Partner==='Egg'?2:3);
    close(Number(r['Maternal sets'])+Number(r['From sperm']),r['Combined sets']);
  });
  matrix(42,(a,b,r)=>{
    if(b)assert.equal(r.Reading,['Zygote','Central-cell fusion','Ovule covering'][a]);
    close(r['Sets per typical nucleus'],r.Region==='Endosperm'?3:2);
  });
  matrix(43,(a,b,r)=>{close(r.Count,a+2);assert.equal(r.Enclosed,b?'Seeds':'Ovules');});
  matrix(44,(a,b,r,svg)=>{
    assert.equal(r['Fusion established'],a?'Yes':'Unknown');
    assert.equal(r.Origin,{'Fruit wall':'Ovary wall','Seed coat':'Ovule covering',Embryo:'Zygote'}[r.Tracing]);
    if(a===2)assert.ok(svg.includes('seed inset'));
  });
});
test('Clonal and combination labels, established arrivals and occupied patch sets',()=>{
  matrix(51,(a,b,r)=>{close(r.Founders,1);close(r.Links,r.Shoots-1);});
  matrix(52,(a,b,r)=>{
    if(!b)return assert.equal(r['Distinct combinations'],'Unknown');
    const tokens=r.Labels.split(' ');close(r.Shoots,tokens.length);
    close(r['Distinct combinations'],new Set(tokens).size);
  });
  matrix(53,(a,b,r)=>{
    const xs=numbers(r.Distances);
    close(Math.max(...xs),r.Farthest);
    if(b){
      const ys=numbers(r['Established at']);
      close(r['Later count'],ys.length);assert.ok(ys.every(y=>xs.includes(y)));
    }
  });
  matrix(54,(a,b,r)=>{
    const xs=[numbers(r['Reed patches']),numbers(r['Star patches'])];
    assert.deepEqual(numbers(r.Counts),xs.map(v=>v.length));
    assert.deepEqual(numbers(r['Farthest patches']),xs.map(v=>Math.max(...v)));
  });
});
test('Enumerated calendar cells include endpoints and distinguish missing coverage from zero',()=>{
  matrix(61,(a,b,r)=>{
    const cells=r['Daily key'].split(' '),first=cells.indexOf('Flower')+1;
    close(r['First recorded'],first);
    if(b){
      close(r['Earliest possible'],cells.findIndex(x=>x!=='-')+1);
      close(r['Latest possible'],first);
    }
  });
  matrix(62,(a,b,r)=>{
    close(r['Shared days'],overlap(...numbers(r.Flowers),...numbers(r.Visitors)).length);
    assert.equal(r.Interaction,'Not recorded');
  });
  matrix(63,(a,b,r)=>{
    if(!b)return;
    if(!Number(r['Hours covered']))assert.equal(r['Hourly rate'],'Unknown');
    else close(r['Hourly rate'],r['Recorded visits']/r['Hours covered']);
  });
  matrix(64,(a,b,r)=>{
    const n=overlap(...numbers(r.Flowers),...numbers(r.Visitors)).length;
    close(n,r['Days shared']);close(n,[4,2,1][a]);
    if(b===2)close(r['Visits per hour'],r.Visits/r.Hours);
  });
});
