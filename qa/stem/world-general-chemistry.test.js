'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/general-chemistry.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U03-P01-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls[0].options.flatMap((_,i)=>m.controls[1].options.map((_,j)=>({
  [m.controls[0].id]:i,[m.controls[1].id]:j
})));
const ids=Array.from({length:24},(_,i)=>'U03-P01-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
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
  11:[8,/Neighbors rearrange/],12:[10,/two distinct molecular species/],13:[6,/New A₂ and B₂/],14:[0,/^A mixture$/],
  21:[6,/^Carbon$/],22:[7,/^Atomic number$/],23:[-1.02,/first removed electron occupies 2p/],24:[9,/^Oxygen$/],
  31:[6,/^AB₃$/],32:[6,/Two unshared/],33:[4,/^Bent$/],34:[2,/geometry also matters/],
  41:[6,/type of entity/],42:[4,/changes the formula/],43:[4,/^One B₂$/],44:[2,/^One A₂ and one B₂$/],
  51:[4,/Two units in 50/],52:[5,/Return the original/],53:[100,/stays fixed/],54:[6,/Six units per 100/],
  61:[-20,/activation barriers matter/],62:[4.5,/average uses endpoints/],63:[0,/Equal nonzero opposing rates/],64:[5,/A is still greater/]
};
const element=z=>({6:/^Carbon$/,7:/^Nitrogen$/,8:/^Oxygen$/})[z];
const shape=n=>[/^Tetrahedral$/,/^Trigonal pyramidal$/,/^Bent$/][n];
const transfer={
  11:([n])=>[n,/^Liquid$/],
  12:([n,k])=>[n+2*k,k?/^A mixture$/:/^One compound$/],
  13:([n])=>[2*n,/A physical phase change/],
  14:([x,y],s)=>s.includes(' AB molecules')?[x,x,/One compound/]:y?[2*x,2*y,/A mixture/]:[2*x,0,/One element/],
  21:([,,,n,z])=>[z*n,element(z)],
  22:([n,z,m])=>[n*(m-z),/another isotope/],
  23:([a,b,n])=>[b*n,b>a?/^Yes$/:/^No$/],
  24:([,,,z,n,x,y])=>[element(z),x*n+y-z*(n+1),/one-neutron difference/],
  31:([n,x,y])=>[-n*x/y,/Its charge/],
  32:([n,l])=>[2*n*l,/adds a shared pair/],
  33:([n,j])=>[n*(4-j),shape(j)],
  34:([x,y])=>[Math.abs(x-y),x===y?/^Nonpolar$/:/^Polar$/],
  41:([n])=>[n+n+n,/same amount in moles of AB/],
  42:([x,y])=>[x+y,/One to one to two/],
  43:([z,x,y])=>[z*Math.min(x,y),x<y?/^A₂$/:/^B₂$/],
  44:([k,c,x,y])=>{
    const used=Math.min(Math.floor(x/k),y);
    return [used*c,(x-k*used)*2+used*c*2,/One A₂ and two B₂/];
  },
  51:([n,v])=>[100*n/v,/Amount doubles while concentration/],
  52:([n,v,h])=>[50*n/h,/pure-water refill/],
  53:([t,ph,v,kw,base])=>[kw-ph,base**(-ph)*v*1e6,/compare the ion concentrations/],
  54:([n,v,w])=>[(v+w)/2,n/2,100*n/(v+w),/Total dye left/],
  61:([x,h,y])=>[y-x,h-x,/^Endothermic$/],
  62:([a,b,t])=>[(a-b)/t,/intermediate reading/],
  63:([f,r,x])=>[f*x/r,/Equal nonzero opposing/],
  64:([n,x],s)=>[(2*n+x)/2,x/4,s.includes('only A')?/^A to B$/:/^B to A$/]
};
const advanced={
  11:([n])=>[n/2,/particles cross randomly/],
  12:([x,y])=>[x/2,/bonding evidence differs/],
  13:([n])=>[n/2,/molecular species changed/],
  14:([n,x])=>[(n-x)/2,/remaining elements form distinct/],
  21:([,,,n,e])=>[e/n,element(e/n),n],
  22:([n,k])=>[n-k,(12*(n-k)+13*k)/n,/integer labels/],
  23:([n,o,k])=>[(o-n)*k,/Pairing in one oxygen/],
  24:([,,,n,p,t])=>[element(p/n),t-p,/neither proton nor neutron/],
  31:([n,x,y])=>[-n*x/y,/Two to three/],
  32:([n])=>[n*2*6,/Overcount each shared pair/],
  33:([n,a])=>[n*4-a,shape(4-a/n)],
  34:([d,t])=>[2*d*Math.cos(t*Math.PI/360),/Open the angle/],
  41:([x,y])=>[x+2*y,/molecular formulas matter/],
  42:([x,y,z])=>[2*x-z,/replaces some A/],
  43:([k,n,m])=>[Math.min(Math.floor(n/k),m),/twice per group/],
  44:([k,c,n,m])=>[n/c+m,k*n/c+1,/only one A₂ remains/],
  51:([x,u,v,y,m,w])=>[x*v/u+y*w/m,/volumes differ/],
  52:([n,v,w])=>[n/4,100*.75*n/w,/restores the original ratio/],
  53:([ph,v])=>[v*10**(6-ph),/amounts match/],
  54:([n,v,k,w])=>[w*2-v,n-k,/addition alone/],
  61:([delta,a,h])=>[a-h-delta,/enthalpy of the net change/],
  62:([n])=>[n/2-n/4,/same fraction acts/],
  63:([n,k])=>[n/(1+k),/equilibrium ratio/],
  64:([x,y])=>[2*y-2*x,/either addition/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the General Chemistry curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'General Chemistry');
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

const read=(id,i,j)=>{
  const m=planet.find(q=>code(q)===id);
  const record=m.experiment({[m.controls[0].id]:i,[m.controls[1].id]:j});
  return Object.fromEntries(record.rows.map(([k,v])=>[k,Number(String(v).replaceAll('−','-'))]));
};
const close=(v,w)=>assert.ok(Math.abs(v-w)<Math.max(1,Math.abs(w))*6e-6,v+' differs from '+w);
test('Atom ledgers, abundance, first thresholds, bond components and complete reaction groups',()=>{
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const z=i+6;
    assert.equal(read(21,i,j)['Charge (e)'],[0,1,-1][j]);
    close(read(22,i,j)['Mean mass number'],(2*z*(3-j)+(2*z+1)*(j+1))/4);
    const [x,y]=[[5.391714996,9.322699],[9.322699,8.298019],[14.53413,13.618055]][i];
    close(read(23,i,j)['Second minus first (eV)'],(Math.round(y*100)-Math.round(x*100))*(j+1)/100);
    assert.equal(read(31,i,j)['Net charge (e)'],i-j);
    const model=read(32,i,j);
    assert.equal(model['Shared electrons']+4*model['Unshared pairs per atom'],[2,12,10][i]);
    const g=read(33,i,j);
    assert.equal(g['Bonded neighbors']+g['Lone pairs'],4);
    const [a,b]=[[1,1],[1,2],[2,2]][j];
    close(read(34,i,j)['Net magnitude'],Math.sqrt(a*a+b*b+2*a*b*Math.cos([180,120,90][i]*Math.PI/180)));
    assert.equal(read(41,i,j)['All atoms (mol)'],(j+1)*[2,2,3][i]);
    const rx=read(43,i,j);
    assert.equal(rx['AB formed']+2*rx['A₂ unused'],2*(i+1));
    assert.equal(rx['AB formed']+2*rx['B₂ unused'],2*(j+1));
    assert.ok(!rx['A₂ unused']||!rx['B₂ unused']);
    const ledger=read(44,i,j),formed=ledger['Product A₂B'];
    assert.equal(formed+ledger['Unused A₂'],i+2);
    assert.equal(formed+2*ledger['Unused B₂'],2*j+2);
    assert.ok(ledger['Unused A₂']<2||ledger['Unused B₂']===0);
  }
});
test('Museum dye conservation, half transfer and simulated pH records',()=>{
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const a=read(52,i,j),b=read(54,i,j);
    assert.equal(a['Display dye']+a['Side dye'],10);
    close(a['Display dye']*100/a['Display (mL)'],a['Units per 100 mL']);
    close(a['Units per 100 mL'],j===2?[5,8,6][i]:10);
    assert.equal(b['Display dye']+b['Stored dye'],12);
    close(b['Units per 100 mL'],[12,8,6][i]);
    close(b['Display dye']/12,b['Display (mL)']/(100+50*i));
  }
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const s=read(53,i,j);
    assert.equal(s.pH+s.pOH,14);
    close(-Math.log10(s['Hydronium (nmol)']*1e-6/s['Volume (mL)']),s.pH);
  }
  const m=planet.find(x=>code(x)===52);
  for(const time of [0,4,8,12,15.9]){
    const svg=m.draw({mode:'intro',time});
    assert.doesNotMatch(svg,/units per 100/);
  }
});
test('Endpoint energies, decay, opposing rates and concentration trace after an instantaneous disturbance',()=>{
  for(let i=0;i<3;i++){
    for(let j=0;j<3;j++){
      const e=read(61,i,j);
      assert.equal(e['Forward barrier (kJ/mol)']-e['Reverse barrier (kJ/mol)'],e['ΔH (kJ/mol)']);
      const a=read(62,i,j),t=j+1;
      close(a['Average loss (mmol/L/s)'],4*(1+i)*(1-Math.exp(-Math.LN2*t))/t);
      const eq=read(63,i,j);
      assert.equal(eq['Net B rate'],(1+i)*eq['A (mmol/L)']-eq['B (mmol/L)']);
    }
    for(let j=0;j<4;j++){
      const r=read(64,i,j),x=r['A (mmol/L)'],y=r['B (mmol/L)'],t=[0,1,2,4][j];
      assert.equal(x+y,i===2?6:10);
      close(x-y,[2,-2,-2][i]*Math.exp(-Math.LN2*t));
      close(r['Final equilibrium each (mmol/L)'],(x+y)/2);
    }
  }
});
