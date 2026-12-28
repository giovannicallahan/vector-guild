'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/cell-biology.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U04-P01-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls[0].options.flatMap((_,i)=>m.controls[1].options.map((_,j)=>({
  [m.controls[0].id]:i,[m.controls[1].id]:j
})));
const ids=Array.from({length:24},(_,i)=>'U04-P01-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[15,/images could have different/],12:[7,/^Cytoplasm$/],13:[/^Plasma membrane$/, /Chloroplasts inside Leaf/],14:[12,/inferred lengths/],
  21:[2,/DNA loop inside/],22:[/^Golgi stack$/,/inner membrane with folds/],23:[2,/A closed membrane/],24:[/^Carrier$/,3],
  31:[8,/Random motion/],32:[/^Rightward$/,/pressure can/],33:[/^Leftward$/,/No diamonds cross/],34:[16,/Equal expected exchanges/],
  41:[8,/separate energy account/],42:[6,/^ATP$/],43:[18,/Many reactions/],44:[-2,/units describe different/],
  51:[4,/DNA replication/],52:[5,/two daughters replace/],53:[/Specialization without/,/independent observation/],54:[3,/same mark accompanies/],
  61:[30,/Fixed to the drawing/],62:[13,/cover every possible/],63:[36,/^Both$/],64:[/^Pair only$/,/^Both$/]
};
const yes=b=>b?/^Yes$/:/^No$/;
const region=(x,r,R)=>x<r?/^Nucleus$/:x<R?/^Cytoplasm$/:/^Outside$/;
const organ=s=>s.includes('folded inner')?/^Mitochondrion$/:s.includes('curved stacks')?/^Golgi stack$/:/^Chloroplast$/;
const way=(a,b)=>a>b?/^Rightward$/:a===b?/^Balanced$/:/^Leftward$/;
const trait=s=>s.includes('outer projections')?/^Fringed$/:s.includes('internal folds')?/^Folded$/:/^Smooth$/;
const transfer={
  11:([w,b,m])=>[w*m/b,/Enlarge cell and bar/],
  12:([r,R,x])=>[Math.abs(x-R),region(x,r,R)],
  13:([n],s)=>[s.includes('without a membrane')?/Prokaryote-like/:s.includes('None has')?/Animal-like/:/Plant-like/,n],
  14:([m,x,a,y,b])=>[x*m/a,y*m/b,yes(x*b===y*a)],
  21:([n,k])=>[n-k,/^Nuclear envelope$/],
  22:([n],s)=>[organ(s),2*n],
  23:([n,h])=>[n-2*h,/A vesicle membrane/],
  24:([n],s)=>[s.includes('the Rough ER stop')?/^Golgi$/:s.includes('the Golgi stop')?/^Carrier$/:/^Surface$/,n],
  31:([a,b])=>[a+b,way(a,b)],
  32:([a,b])=>[Math.abs(a-b),way(b,a),a+b],
  33:([a,b],s)=>[a+b,...(s.includes('circle route is open')?[way(a,b),/^An open route with a concentration difference/]:[/^Balanced$/, /^A blocked route despite/])],
  34:([l,r])=>[(l+r)/3,2*(l+r)/3-r,way(l*2,r)],
  41:([start,incoming])=>[start+incoming*3-2,/carries the missing carbon/],
  42:([n,u,h])=>[n-u-h,/entered its surroundings/],
  43:([n])=>[6*n,/net matter balance/],
  44:([n,k,incoming,work,heat])=>[n-k,incoming-work-3-heat,yes(incoming===work+3+heat)],
  51:([n,c])=>[n*c,2*n*c,/^DNA copying$/],
  52:([n,k])=>[n+k,/same cell continuing/],
  53:([n],s)=>[trait(s),n*2,/Different patterns of gene expression/],
  54:(_,s)=>[Number(s.match(/(\d+) shows one parent/)[1]),Number(s.match(/(\d+) shows two specialized/)[1]),trait(s)],
  61:([x,u,y,v])=>[v-u,u,v-y===u-x?/fixed to the cell/:/fixed to the display/],
  62:([n,x,y])=>[y,y+n-x,/previously hidden cell/],
  63:([n,k,b])=>[n*k*k,k===1?/^Both$/:b===n*k?/Edge only/:/Area only/],
  64:([n,b])=>[2*n,b===n?/Single only/:/Pair only/,/front counts agree/]
};
const advanced={
  11:([m,b,z,w])=>[w*m/b/z,/Overestimate the real/],
  12:([d,h,x])=>[d+2*h,region(x,d/2,d/2+h)],
  13:([n,e,c])=>[e-c,n-e,/missing views/],
  14:([x,a,p,y,b,q,t])=>{const A=x*p/a,B=y*q/b;return [B,Math.abs(B-A),yes(Math.abs(B-A)<=2*t),/many cells can share/];},
  21:([n,k,v])=>[n+k-v,/does not remove/],
  22:([n,k],s)=>[organ(s),n-k,/displayed region changed/],
  23:([a,b])=>[a+b,/lumen is still enclosed/],
  24:([n,k])=>[n-k,/More surface marks/],
  31:([n,d,a])=>[n-d+a,/short random fluctuations/],
  32:([x,v,y,w])=>[x/v,way(y*v,x*w),/Volumes differ/],
  33:([n,a,b])=>[n-a,way(n-a,n-b),a===b?/^An open route with matched/:/^An open route with a concentration/],
  34:([r,n,v,c])=>[n/c-r,r*c,v-r*c,/individual marks can/],
  41:([n,a,b])=>[(n-a-b)/2,/multiple compounds/],
  42:([a,b,c])=>[a+b+c,/transfer per event/],
  43:([n])=>[n/6,2*n,/constrains totals/],
  44:([n,x,h,u])=>[6*n-x,h-u-5,6*n,/cannot both be complete/],
  51:([h,n])=>[n/2/h,h,/distributed across both/],
  52:([x,d])=>[x-d,/overcount current/],
  53:([n,h])=>[n+h,/functional claim needs/],
  54:([n],s)=>[3*n,n*2,trait(s),/final trait before/],
  61:([,x])=>[x,/would move with the image/],
  62:([n,h],s)=>{const k=s.includes('Neither')?0:s.includes('Both are marked')?2:1;return [n+k,h+k-2,/status is already known/];},
  63:([n,k,m])=>[Math.abs(n*k*k-m),/Neither rule matches/],
  64:([n,v,k])=>[v+k,v>n?/Pair only/:v+k<2*n?/Single only/:/^Both$/,/every disk visible/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Cell Biology curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Cell Biology');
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
const close=(x,y)=>assert.ok(Math.abs(+x-y)<.000001,x+' compared with '+y);
const state=b=>b?'Yes':'No';
const trend=(a,b)=>a===b?'Balanced':a>b?'Rightward':'Leftward';
const disks=(svg,r,color)=>(svg.match(new RegExp(' r="'+r+'" fill="'+color+'"','g'))||[]).length;
test('Scale factors, concentric boundaries, atlas distinctions and both independent rulers',()=>{
  matrix(11,(a,b,r)=>{
    assert.equal(+r['Cell span']/r['Bar span'],2+a);
    close(r['Cell length (µm)'],4*r['Cell span']/r['Bar span']);
  });
  matrix(12,(a,b,r)=>{
    const crossed=['Cell radius (µm)','Nuclear radius (µm)'].filter(k=>+r[k]<+r['Mark radius (µm)']).length;
    close(r['Boundaries passed'],crossed);assert.equal(r.Region,['Nucleus','Cytoplasm','Outside'][crossed]);
  });
  matrix(13,(a,b,r)=>assert.equal(r['Present?'],state([[1,1,0],[1,1,1],[1,0,0]][a][b])));
  matrix(14,(a,b,r)=>{
    const convert=raw=>{const [span,bar]=numbers(raw);return 4*span/bar;};
    const x=convert(r['A span / bar']),y=convert(r['B span / bar']);
    close(r['A length (µm)'],x);close(r['B length (µm)'],y);
    assert.equal(r['Length agrees?'],state(x===y));
    if(a===1&&b===1){assert.equal(numbers(r['A span / bar'])[0],numbers(r['B span / bar'])[0]);assert.notEqual(x,y);}
  });
});
test('Compartment sums and identity across the simplified four-stop route',()=>{
  matrix(21,(a,b,r)=>{
    assert.equal(r['Archive location'],'Nucleus');
    close(r['All messages'],Number(r['Inside messages'])+Number(r['Outside messages']));
  });
  matrix(22,(a,b,r)=>close(r.Count,[[1,2,3],[2,3,1],[3,1,2]][a][b]));
  matrix(23,(a,b,r)=>{
    const counts=['Inside left','Inside right','In cytosol'].map(k=>+r[k]);
    assert.equal(counts.reduce((v,t)=>v+t),6+a);
    close(r['Highlighted marks'],counts[b]);
  });
  matrix(24,(a,b,r,svg)=>{
    const route=['Rough ER','Golgi','Carrier','Surface','End of strip'];
    assert.equal(r.Stop,route[b]);assert.equal(r['Next panel'],route[b+1]);
    close(r['Cargo marks'],1+a);
    assert.equal((svg.match(/l10 -10 10 10 -10 10Z/g)||[]).length,1+a);
  });
});
test('Counterflow, osmotic tendency, accessible paths and conserved amount with unequal volumes',()=>{
  let equilibrium=0;
  matrix(31,(a,b,r,svg)=>{
    const l=Number(r['Left amount']),k=Number(r['Right amount']);
    assert.equal(l+k,12);
    const net=+r.Rightward-r.Leftward;close(r['Net to right'],net);
    if(b===1)assert.equal(k,12-r['Initial left']+net);
    if(b===2){assert.ok(+r.Rightward>0&&+r.Leftward>0);assert.equal(net,0);assert.equal(k,l);equilibrium++;}
    assert.equal(disks(svg,6,'#80f5df'),12+Number(r.Rightward));
  });
  assert.equal(equilibrium,3);
  matrix(32,(a,b,r)=>{
    assert.equal(r['Initial net water'],trend(+r['Right level'],+r['Left level']));
    close(r['Net solute transfer'],0);
  });
  matrix(33,(a,b,r,svg)=>{
    for(const [name,k,blocked] of [['Circle','Circles left / right',1],['Diamond','Diamonds left / right',0]]){
      const [l,x]=numbers(r[k]);assert.equal(l+x,6);
      assert.equal(r[name+' tendency'],b===blocked?'Blocked':trend(l,x));
    }
    // Outline-only path keys are excluded from these counts.
    assert.equal(disks(svg,8,'#80f5df'),6);
    assert.equal((svg.match(/l10 -10 10 10 -10 10Z/g)||[]).length,6);
  });
  matrix(34,(a,b,r,svg)=>{
    const [vl,vr]=numbers(r['Volumes L / R']),[l,q]=numbers(r['Initial amounts L / R']),[x,y]=numbers(r['Final amounts L / R']);
    assert.equal(l+q,24);assert.equal(x+y,l+q);assert.equal(x*vr,y*vl);
    close(r['Net change on right'],l-x);close(r['Equilibrium level'],y/vr);
    assert.equal(Math.sign(l*vr-q*vl),Math.sign(+r['Net change on right']));
    assert.equal(disks(svg,6,'#80f5df'),25); // 24 initial dots and one lane marker
  });
});
test('Conserved carbon, energy destinations and net respiration atom inventory',()=>{
  matrix(41,(a,b,r,svg)=>{
    close(r['Starting C'],+r['C remaining']+Number(r['C in outgoing gas']));
    assert.equal(disks(svg,7,'#ffc572')+disks(svg,9,'#ffc572'),Number(r['Starting C']));
    assert.equal(disks(svg,8,'#ff9d89'),2*Number(r['C in outgoing gas']));
  });
  matrix(42,(a,b,r)=>close(r.Released,+r.Work+Number(r['Storage increase'])+Number(r['Heat out'])));
  matrix(43,(a,b,r,svg)=>{
    const v=[[6,0,6,0],[12,0,0,12],[6,12,12,6]][b];
    for(const [i,k] of ['From glucose','From oxygen gas','In carbon dioxide','In net water'].entries())close(r[k],v[i]*(a+1));
    assert.equal(disks(svg,8,'#80f5df'),v[0]+v[1]);
    assert.equal(disks(svg,8,'#ffc572'),v[2]+v[3]);
  });
  matrix(44,(a,b,r)=>{
    close(r['Carbon gap'],Number(r['Carbon input'])-r['Gas carbon']-r['Retained carbon']);
    close(r['Energy gap'],numbers(r['Work and store']).reduce((v,k)=>v-k,+r['Energy input']-r.Heat));
  });
});
test('Daughter inventory, branch history and card ordering',()=>{
  matrix(51,(a,b,r)=>{
    close(r['Whole image DNA'],Number(r.Cells)*r['DNA units per cell']);
    close(r['Whole image DNA'],(a+2)*(b?2:1));close(r['Chromosomes per cell'],a+2);
    close(r['Joined pairs per cell'],b===1?a+2:0);
  });
  matrix(52,(a,b,r)=>{
    close(r['Current cells'],1+Number(r['Forks so far']));
    close(r['Final cells'],2+a);
  });
  matrix(53,(a,b,r)=>{
    close(r['Divisions so far'],b?1:0);
    const distinct=new Set(r['Observed traits'].split(' / '));
    assert.equal(distinct.size,b===2?2:1);
  });
  matrix(54,(a,b,r)=>{
    assert.deepEqual(numbers(r.Order).map(i=>r['Card '+i]),['Ancestor','Daughters','Traits']);
    assert.equal(r['Final marked trait'],r.Branch==='Upper'?'Fringed':'Folded');
  });
});
test('Translated marks, finite missing counts, scaling rules and independent projections',()=>{
  matrix(61,(a,b,r)=>{
    close(r['Mark minus center'],Number(r['Mark x'])-r['Center x']);
    close(r['Mark x'],b?185:+r.Shift+149);
  });
  matrix(62,(a,b,r,svg)=>{
    const fixed=(svg.match(/l10 -10 10 10 -10 10Z/g)||[]).length;
    close(r['Minimum total'],fixed);close(r['Maximum total'],fixed+12-r['Visible cells']);
  });
  matrix(63,(a,b,r,svg)=>{
    const count=disks(svg,5,'#ffc572');close(r.Observed,count);
    assert.equal(r['Edge fits?'],state(count===4*(a+1)));
    assert.equal(r['Area fits?'],state(count===4*(a+1)**2));
  });
  matrix(64,(a,b,r)=>{
    const count=+r.Visible,possible=Array.from({length:Number(r['Possible hidden in side cover'])+1},(_,i)=>i+count);
    assert.equal(r['Single fits?'],state(possible.includes(1)));
    assert.equal(r['Pair fits?'],state(possible.includes(b?2:1)));
  });
});
