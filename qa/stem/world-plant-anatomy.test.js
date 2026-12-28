'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/plant-anatomy.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U05-P01-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls[0].options.flatMap((_,i)=>m.controls[1].options.map((_,j)=>({
  [m.controls[0].id]:i,[m.controls[1].id]:j
})));
const ids=Array.from({length:24},(_,i)=>'U05-P01-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[5,/can branch/],12:[/^Stem$/,/^Xylem$/],13:[7,/^Midrib$/],14:[/nodes bearing leaves/,/Absorb water and minerals/],
  21:[16,/Upper epidermis/],22:[/Chloroplasts/,/no mechanical measurement/],23:[/^Phloem$/,6],24:[/^Ground$/, /Xylem and phloem/],
  31:[/Apical meristem/,/^Root cap$/],32:[6,/extension of one epidermal cell/],33:[/^Endodermis$/,/blocks an unrestricted/],34:[/^Endodermis$/, /Xylem lies inward/],
  41:[5,/How many attachment levels/],42:[/^Ring$/,/Positions relative/],43:[/^Secondary phloem$/,35],44:[/Their layout category/,/uninterrupted layer/],
  51:[6,/Internal air spaces/],52:[/Spongy mesophyll/,/both cell groups/],53:[/Vascular bundles/,/Stem xylem/],54:[/Through an open stoma/,/^Xylem$/],
  61:[/^Stem sides$/,/Shoot and root apical/],62:[6,/Radial wood/],63:[2,/same age can have different/],64:[/^A$/,/dry spell/]
};
const role=s=>s.includes('storage')?/^Ground$/:s.includes('water and sugar')?/^Vascular$/:/^Dermal$/;
const organ=s=>s.includes('cap at')?/^Root$/:s.includes('nodes')?/^Stem$/:/^Leaf$/;
const transfer={
  11:([n,x])=>[n*x,/Storage of reserves/],
  12:([n,x])=>[x*n,/Transport through/],
  13:([n])=>[n+n,/^Petiole$/],
  14:([n],s)=>[organ(s),n*3,/stem can be green/],
  21:([u,d])=>[d+u,/^Dermal$/],
  22:([n],s)=>[s.includes('bending')?/^Support$/:s.includes('reserves')?/^Storage$/:/^Photosynthesis$/,3*n],
  23:([n],s)=>s.includes('follows water')?[/^Xylem$/,n*2]:[/^Phloem$/,n*3],
  24:([n],s)=>[role(s),n*2],
  31:([n],s)=>[s.includes('protective outer')?/^Root cap$/:/^Tip meristem$/,2*n],
  32:([n])=>[n+n,/^Dermal$/],
  33:([n],s)=>[s.includes('outer surface')?/^Epidermis$/:/^Endodermis$/,n+n],
  34:([n,x])=>[n+x+x,/^Xylem$/],
  41:([n,b])=>[n-1,b*n,/How many attachment/],
  42:([u,v])=>[u===v?/^Ring$/:/^Scattered$/,v],
  43:([c,r])=>[r<c?/^Secondary xylem$/:/^Secondary phloem$/,r],
  44:([n],s)=>[s.includes('single radius')?/^Ring$/:/^Scattered$/,8*n,/Keep it separate/],
  51:([n])=>[n+n,/Internal air spaces/],
  52:([n],s)=>[s.includes('tightly')?/^Palisade$/:s.includes('loosely')?/^Spongy$/:/^Air gap$/,n*3],
  53:([n],s)=>[s.includes('sugars exported')?/^Phloem$/:/^Xylem$/,2*n],
  54:([n],s)=>[s.includes('pore')?/^Stoma$/:s.includes('photosynthetic')?/^Mesophyll$/:/^Leaf vein$/,n*2,/both views/],
  61:([n],s)=>[s.includes('root cap')?/^Root tip$/:s.includes('sides')?/^Stem sides$/:/^Shoot tip$/,n*2],
  62:([a,b,c])=>[c,/Radial wood/],
  63:([u,v,w,a,b])=>[[u,v,w].find(n=>n===a||n===b),/same age can have different/],
  64:([a,b,c])=>[a+b+c,/^Equal totals with different/,/dry spell/]
};
const advanced={
  11:([p,n])=>[n-p,p-(n-p),/No, the drawings/],
  12:([n,d])=>[n-d,/Several leaves/],
  13:([n,w])=>[(w-n)/2,n,/No, anatomy/],
  14:([a,b,c],s)=>{
    const pins=s.split('Pin ').slice(1);
    const leaf=pins.find(x=>x.includes('blade')),root=pins.find(x=>x.includes('cap at'));
    return [leaf?parseInt(leaf):c,root?parseInt(root):c,/connection between/];
  },
  21:([n,g])=>[(n-g)/2,/No, it is a surface/],
  22:([u,v])=>[u+v,/No, the captions/],
  23:([n,h])=>[n*.6-h,/No, only the view/],
  24:([n,k],s)=>[n-k,role(s),/No, the positions/],
  31:([m,c])=>[m+c,/No, cropping/],
  32:([u,v])=>[u-v,/No, the drawing/],
  33:([e,x])=>[x-e-1,e-1,/uninterrupted/],
  34:([u,v])=>[(u+2*v)/3,/It overlooks/],
  41:([n,x])=>[n/2-1,x/(n/2-1),/No, individual/],
  42:([r,u,v])=>[v-u,v,/No, the spread/],
  43:([r,k])=>[2*r,r-k,/precise time/],
  44:([n,m])=>[n+m,/^Secondary phloem$/,/No, the layouts/],
  51:([n,k])=>[n/2-k,/exact amount/],
  52:([p,s])=>[p+s,/Overstate/],
  53:([n,h])=>[2*n-h,/No, a missing/],
  54:([n,h])=>[2*n-h,n,/crop affects/],
  61:([n,k])=>[2*n-k,/region associated with thickening/],
  62:([u,v])=>[2*v-2*u,2*v,/No, the dates/],
  63:([a,b,c,d,e,f])=>[c-a,[d,e,f].sort((x,y)=>x-y)[1],/difference between the two groups/],
  64:([a,b,c,x,y,z])=>[a+b+c,Math.abs(z-c),a+b+c>x+y+z?/^A$/:/^B$/,/Shoot elongation is unmeasured/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Plant Anatomy curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Plant Anatomy');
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
test('Whole organs, paired veins and all nine alternate pin readings',()=>{
  matrix(11,(a,b,r)=>{close(r['Main root'],1);close(r['Lateral roots'],a+2);});
  matrix(12,(a,b,r)=>{close(r.Nodes,a+2);close(r.Leaves,r.Nodes);});
  matrix(13,(a,b,r)=>{close(r['Side veins'],2*r['Side vein pairs']);close(r.Midribs,1);});
  matrix(14,(a,b,r)=>{
    const expected=['Leaf Root Stem','Stem Leaf Root','Root Stem Leaf'][a].split(' ')[b];
    assert.equal(r['Main organ'],expected);close(r['Selected pin'],b+1);
    assert.match(r.Landmark,{Root:/cap/,Stem:/nodes/,Leaf:/blade/}[expected]);
  });
});
test('Tissue map checks counts against diagram glyphs and distinct systemic roles',()=>{
  matrix(21,(a,b,r)=>{close(r['Dermal cells shown'],2*(5+a));close(r['Cuticle cell count'],0);});
  matrix(22,(a,b,r)=>close(r.Cells,r.Rows*r.Columns));
  matrix(23,(a,b,r,svg)=>{
    close(r['Xylem marks'],(b+1)*2);close(r['Phloem marks'],(b+1)*3);
    assert.equal(disks(svg,10,!a?'#ffc572':'#80f5df'),Number(r['Xylem marks']));
    assert.equal(disks(svg,6,a===1?'#ffc572':'#c7a6ff'),Number(r['Phloem marks']));
  });
  matrix(24,(a,b,r)=>assert.equal(r.System,['Dermal','Ground','Vascular'][a]));
});
test('Root cross sections retain their boundaries as ring resolution changes',()=>{
  matrix(31,(a,b,r)=>{close(r['Order from tip'],a+1);assert.equal(r.Highlight,['Root cap','Tip meristem','Mature zone'][a]);});
  matrix(32,(a,b,r)=>{close(r['Extra hairs added by zoom'],0);close(r['Hair count on root'],2*r['Pairs on root']);});
  matrix(33,(a,b,r,svg)=>{
    assert.equal(r['Cylinder boundary'],'Endodermis');
    close(r['Ring marks'],6+2*b);close(r['Ring marks'],disks(svg,6,a===2?'#ffc572':'#d39963'));
  });
  const path=['Epidermis','Cortex','Endodermis','Xylem','Into the stem'];
  matrix(34,(a,b,r)=>{assert.equal(r.Landmark,path[a]);assert.equal(r['Next region'],path[a+1]);});
});
test('Stem architecture, radial sweep and no discrete count assigned to continuous wood',()=>{
  matrix(41,(a,b,r)=>{close(r.Leaves,(a+3)*(b+1));close(r.Internodes,r.Leaves/(b+1)-1);});
  matrix(42,(a,b,r)=>{assert.equal(r['One radius?'],state(!a));close(r['Xylem symbols'],2*r.Bundles);});
  matrix(43,(a,b,r)=>close(r['Width inside ring'],r['Cambium radius']-r['Core radius']));
  matrix(44,(a,b,r)=>{
    assert.equal(r['Layout agrees?'],state(r['A layout']===r['B layout']));
    assert.equal(r['B bundles'],b===2?'Not shown as discrete':'8');
  });
});
test('Leaf cross sections, two sides of one bundle, paired guard cells and whole-plant overlay',()=>{
  matrix(51,(a,b,r)=>{close(r.Openings,a+1);close(r['Guard cells'],r.Openings*2);});
  matrix(52,(a,b,r)=>assert.equal(r['Highlights cells?'],state(r.Selected!=='Air gap')));
  matrix(53,(a,b,r)=>{
    assert.equal(r.Tissue,a?'Phloem':'Xylem');assert.equal(r['Bundle position'],a?'Lower':'Upper');
  });
  matrix(54,(a,b,r,svg)=>{
    assert.equal(r['Section landmark'],['Stoma','Mesophyll','Leaf vein'][a]);
    assert.equal(r['Plant context'],b?'Stem':'Selected blade');
    assert.ok(svg.includes('Whole plant')&&svg.includes('Leaf section'));
  });
});
test('Apices, diameter gain, developmental distributions and separate dated archives',()=>{
  matrix(61,(a,b,r)=>{
    assert.equal(r.Dimension,r.Type==='Apical'?'Length':'Girth');
    close(r['Visible arrows'],b?(a===2?2:1):0);
  });
  matrix(62,(a,b,r)=>{
    const widths=numbers(r['Widths from center']),d=widths.reduce((x,y)=>x+y);
    close(r['Selected width'],widths[b]);close(r['Diameter increase'],2*d);
  });
  matrix(63,(a,b,r)=>{
    const counts=numbers(r['Counts in order']);
    close(r.Range,Math.max(...counts)-Math.min(...counts));
    if(b)close(r.Highlighted,b===1?Math.min(...counts):Math.max(...counts));
  });
  const periods={A:[2,5,10],B:[5,2,10],C:[3,4,9]};
  matrix(64,(a,b,r)=>{
    const names=r.Pair.split(' and ');
    assert.deepEqual(numbers(r['Selected widths']),names.map(n=>periods[n][b]));
    assert.deepEqual(numbers(r['Total additions']),names.map(n=>periods[n][2]));
  });
});
