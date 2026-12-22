/* Run with node qa/discovery-science-paths.test.js. Exercise the registered
   labs through their controls. No DOM, save, network or random test failures. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const labs=new Map(),tested=new Set();
const window={MCDiscovery:{
  add(id,lab){assert.ok(!labs.has(id),'Duplicate lab '+id);labs.set(id,lab)},
  get:id=>labs.get(id)
}};
let draws=0,stream;
const math=Object.create(Math);
math.random=()=>stream[draws++%stream.length];
for(const file of ['science','paths','mission']){
  const filename=require.resolve('../game/discovery/'+file+'.js');
  vm.runInNewContext(fs.readFileSync(filename,'utf8'),{window,Math:math},{filename});
}

function play(id,{samples=[.1,.3,.5,.7,.9],mission}={}){
  stream=samples;draws=0;
  const lab=labs.get(id),state=lab.init(mission),initial=JSON.stringify(state);
  assert.ok(lab.title&&lab.goal);tested.add(id);
  let actions,sliders,inputs,notes,summary,svg,drag,animation,copy;
  const ui={
    buttons(rows){
      for(const [label,fn,,disabled] of rows){
        assert.ok(label&&!actions.has(label)&&typeof fn==='function',id+' button '+label);
        actions.set(label,{fn,disabled:!!disabled});
      }
    },
    draw(markup,label,move){assert.ok(label&&markup);summary=label;svg=markup;drag=move},
    slider(key,label,min,max,step=1){
      assert.ok(state[key]>=min&&state[key]<=max,id+' '+label);
      sliders.set(key,{min,max,step});
    },
    number:key=>inputs.add(key),
    read:text=>copy.push(text),
    note(text,tone){assert.ok(text);notes.push(tone);copy.push(text)},
    animate(label,fn){assert.ok(label);animation=fn}
  };
  function render(){
    const before=JSON.stringify(state),calls=draws;
    actions=new Map();sliders=new Map();inputs=new Set();notes=[];copy=[];
    summary=svg='';drag=animation=null;
    lab.render(state,ui);
    assert.equal(JSON.stringify(state),before,id+' changed state while rendering');
    assert.equal(draws,calls,id+' resampled during a redraw');
    assert.equal(JSON.stringify(lab.init(mission)),initial,id+' shared mutable reset state');
    assert.ok(summary||copy.length);
    assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|onload=/i,id);
  }
  function button(name){
    const label=name instanceof RegExp?[...actions.keys()].find(k=>name.test(k)):name;
    assert.ok(actions.has(label),id+' missing button '+name);
    return actions.get(label);
  }
  render();
  return {
    state,svg:()=>svg,summary:()=>summary,text:()=>copy.join(' '),
    disabled:label=>button(label).disabled,
    tap(label){
      const b=button(label);assert.ok(!b.disabled,id+' disabled '+label);
      b.fn();render();
    },
    slide(key,value){
      const {min,max,step}=sliders.get(key),index=(value-min)/step;
      assert.ok(value>=min&&value<=max&&Math.abs(index-Math.round(index))<1e-8,id+' '+key);
      state[key]=value;render();
    },
    enter(key,value){assert.ok(inputs.has(key));state[key]=value;render()},
    drag(x,y){drag(x,y);render()},
    frame(t=1){assert.ok(animation,id+' expected animation');animation(t);render()},
    ok(expected=true){assert.equal(notes.at(-1)==='ok',expected,id+' '+copy.join(' '))}
  };
}

// Science
{
  const p=play('mech');
  // Travel time is 16/8 = 2 s. Three integer speed/height pairs land at 6 m.
  for(const [height,up] of [[2,12],[4,11],[6,10]]){
    p.slide('height',height);p.slide('up',up);
    const peak=height+up**2/20;
    p.slide('peak',Math.round(10*peak)/10);
    p.frame(.5);p.ok(false);p.frame();p.ok();
    assert.ok(p.text().includes(peak.toFixed(3)+' m'));
    p.slide('peak',0);p.frame();p.ok(false);
  }
  p.slide('height',1);p.slide('up',7);p.frame();assert.match(p.text(),/Too low/);
  p.slide('height',6);p.slide('up',13);p.frame();assert.match(p.text(),/Too high/);
}
{
  const p=play('em');
  p.drag(160,80);
  for(const name of ['← Left','Right →'])assert.ok(p.disabled(name));
  assert.match(p.text(),/undefined/);
  p.drag(0,80);assert.equal(p.state.x,-4);
  p.tap('Right →');p.ok();p.tap('Reverse sign');p.tap('← Left');p.ok();
  p.slide('x',4);p.tap('← Left');p.ok(false);p.tap('Right →');p.ok();
}
{
  const p=play('waves');
  assert.match(p.text(),/30\.0°/);
  p.tap('Widens');p.slide('speed',3.5);p.ok(false);p.tap('Narrows');p.ok();
  assert.match(p.text(),/16\.6°/);
  p.slide('speed',1.1);assert.match(p.text(),/65\.4°/);
}
{
  const p=play('chem');
  for(const [h,o,limit] of [[7,4,'H₂ limits'],[8,3,'O₂ limits']]){
    assert.ok(p.disabled('React one batch'));p.tap(limit);
    for(let batch=1;batch<=3;batch++){
      p.tap('React one batch');
      const [hydrogen,oxygen,water]=p.summary().match(/\d+/g).map(Number);
      assert.equal(hydrogen+water,h,'hydrogen atoms conserved');
      assert.equal(2*oxygen+water,2*o,'oxygen atoms conserved');
      assert.equal(water,2*batch);assert.ok(p.disabled(limit));
    }
    p.ok();assert.ok(p.disabled('React one batch'));p.tap('Swap supply');
  }
}
{
  const p=play('heat');
  assert.match(p.summary(),/-20\.0°C/);
  p.tap('10°C');p.slide('energy',4.2);p.ok(false);p.tap('0°C');p.ok();
  for(const [energy,melted] of [[4.2,0],[20.9,50],[37.6,100]]){
    p.slide('energy',energy);assert.equal(p.summary(),'0.0°C. '+melted+'% melted.');
  }
  p.frame();assert.equal(p.summary(),'29.7°C. 100% melted.');
}
{
  const p=play('fluid');
  p.drag(137,0);assert.equal(p.state.depth,0);
  p.drag(137,168);assert.equal(p.state.depth,10);
  for(const depth of [0,.5,4,10]){
    p.slide('depth',depth);
    for(const [name,air] of [['Gauge',0],['Absolute',101325]]){
      p.tap(name);
      const reading=((9810*depth+air)/1000).toFixed(3)+' kPa';
      assert.ok(p.svg().includes(reading),name+' pressure at '+depth+' m');
      assert.ok(p.summary().includes(reading),'Accessible and visible pressure must agree');
    }
  }
}
{
  const p=play('astro');p.slide('offset',-3);p.slide('offset',3);
  p.slide('mark',.35);assert.ok(p.disabled('Mark full shift'));
  p.slide('mark',.4);p.tap('Mark full shift');assert.equal(p.state.mark,0);
  p.slide('mark',.4);p.ok(false);p.slide('mark',.2);p.ok();
  assert.match(p.text(),/0\.4″.*0\.2″/);
}

// Probability, data, discrete mathematics and electronics
{
  // One draw for shared weather, then nine independent draws with seven hits.
  const p=play('prob',{samples:[.9,.1,.2,.3,.4,.5,.6,.65,.8,.9]});
  assert.ok(p.disabled('Grow both'));
  p.tap('Only independent');p.tap('Grow both');p.ok();
  assert.deepEqual([...p.state.trays],[0,7]);
  p.tap('Independent');assert.match(p.summary(),/7 sprouted/);
  p.tap('100 trials');assert.deepEqual([...p.state.rounds],[101,101]);
  assert.deepEqual([...p.state.seven],[0,101]);assert.equal(draws,1010);
}
{
  // Repeating quintiles give exactly the expected profits, with loss streaks
  // of one on the harbour route and two on the frontier route.
  const p=play('risk');
  assert.ok(p.disabled('Fly 100 deliveries'));
  p.tap('Frontier');p.tap('Fly 100 deliveries');
  assert.deepEqual(Array.from(p.state.results,r=>[r.data.length,r.mean,r.worst]),[[100,2.8,1],[100,3.6,2]]);
  p.tap('Harbour');assert.equal(p.state.results,null);
}
{
  const p=play('data');
  p.drag(0,55);assert.equal(p.state.value,0);
  p.drag(320,55);assert.equal(p.state.value,100);
  for(const step of [10,20,5]){
    assert.ok(p.summary().includes('intervals of '+step+'.'));
    if(step===20)p.slide('value',68);else p.drag(210,55);
    if(step!==5){p.tap('Change tick spacing');assert.notEqual(p.state.value,68)}
  }
  p.ok();
}
{
  const p=play('disc');
  const original=p.summary();p.tap('Swap first two');assert.equal(p.summary(),original);
  p.tap('Ordered assignments');assert.notEqual(p.summary(),original);
  for(const [size,groups,orders] of [[2,15,30],[3,20,120],[4,15,360],[5,6,720]]){
    p.slide('size',size);
    p.tap('Groups');assert.ok(p.svg().includes('>'+groups+' possibilities'));
    p.tap('Ordered assignments');assert.ok(p.svg().includes('>'+orders+' possibilities'));
  }
  p.tap('Deal again');assert.deepEqual([...p.state.tickets].sort(),[1,2,3,4,5,6]);
}
{
  const p=play('circuits');
  p.enter('guess',14);p.ok(false);p.enter('guess',15);
  p.frame(.8);assert.equal(p.summary(),'Bits 00000');
  assert.match(p.svg(),/Carry moves left/,'The temporary zero in 15 + 1 is not overflow');
  p.frame();p.ok();assert.equal(p.summary(),'Bits 10000');
  p.tap('Continue from 16');
  // Exercise every possible five-bit input and the wrap at 31.
  for(let n=0;n<32;n++){
    for(const bit of [1,2,4,8,16])if((p.state.initial^n)&bit)p.tap(String(bit));
    p.enter('guess',n);p.frame();p.ok();
    const next=(n+1)%32;
    assert.equal(p.summary(),'Bits '+next.toString(2).padStart(5,'0'));
    assert.equal(p.svg().includes('Carry out'),n===31);
    p.tap('Continue from '+next);assert.equal(p.state.guess,null);
  }
}

// Quantum mechanics
for(const [id,key,examples] of [
  ['quantum','amp',[[-1,100],[-.6,36],[0,0],[.6,36],[1,100]]],
  ['qubits','angle',[[0,0],[60,25],[90,50],[180,100],[270,50],[360,0]]]
]){
  const p=play(id,{samples:[.01,.21,.41,.61,.81]});
  for(const guess of [null,-1,101]){p.enter('guess',guess);assert.ok(p.disabled('Measure'))}
  for(const [value,expected] of examples){
    p.slide(key,value);assert.match(p.summary(),/Waiting/);
    p.enter('guess',expected);p.tap('Measure');p.ok();
    assert.ok(p.text().includes(expected.toFixed(2)+'%'));
    const hits=[1,21,41,61,81].filter(v=>v<expected).length;
    assert.deepEqual([...p.state.runs],[2*hits,20*hits,200*hits]);
  }
}
{
  const p=play('photons');
  p.slide('power',10);p.slide('freq',580);assert.match(p.text(),/580\.32 THz/);
  assert.match(p.summary(),/, 0 electrons/);
  p.slide('freq',590);p.ok();assert.match(p.summary(),/, 9 electrons/);
  const energy=p.text().match(/= ([\d.]+) eV/)[1];
  p.slide('power',1);assert.match(p.summary(),/, 1 electrons?/);
  assert.ok(p.text().includes(energy+' eV'));
  p.slide('freq',900);assert.match(p.text(),/1\.322 eV/);
}

// Standalone versions of the three guided mission activities.
{
  const p=play('stats');
  p.tap(/^4 · Independent/);p.ok(false);assert.doesNotMatch(p.text(),/= 11/);
  p.tap(/^6 · Paired/);p.ok();assert.match(p.text(),/= 11/);
  p.tap('Study B →');p.tap(/^8 ·/);p.ok();assert.match(p.text(),/= 6/);
}
{
  const p=play('logic');
  p.tap(/^1 ·/);p.ok(false);
  p.tap(/^2 ·/);p.tap(/^Check the zero/);p.ok(false);
  p.tap(/^Include both signs/);p.ok();
  p.tap('Next proof →');p.tap(/^2 ·/);p.tap(/^Check the zero/);p.ok();
  p.tap('Next proof →');p.tap(/^3 ·/);p.tap(/^Limit the conclusion/);p.ok();
  assert.match(p.text(),/2, 2, 3/);
}
{
  const p=play('graph');
  p.drag(160,41);assert.equal(p.state.cut,0);
  p.tap('Go to 3');p.tap('Go to 2');p.ok();
  p.tap('Repair link');p.tap('4–5');p.tap('Go to 3');p.tap('Go to 1');p.tap('Go to 2');
  assert.match(p.text(),/Dead end/);p.tap('Backtrack');p.tap('Repair link');
  p.tap('Layout X');assert.match(p.summary(),/2, 3, 2, 2, 1/);
  p.tap('Layout Y');assert.match(p.summary(),/4, 2, 2, 1, 1/);
}
// Rerolls must show the generated case and leave the underlying mission
// unchanged. Load the same generators as the game, including their metadata.
for(const [id,key,chapter] of [['stats','q39c',8],['logic','q34d',7],['graph','q05c',1]]){
  const pack={};
  for(const file of ['gen-core','realms/'+id+'/practice-'+chapter]){
    const filename=require.resolve('../game/'+file+'.js');
    vm.runInNewContext(fs.readFileSync(filename,'utf8'),{window:pack},{filename});
  }
  const base=pack.PRACTICE.find(q=>q.id===key);
  for(let roll=0;roll<8;roll++){
    const mission=pack.Gen.instance(base,5480,roll),before=JSON.stringify(mission);
    assert.ok(mission.params);
    const p=play(id,{mission});
    if(id==='stats'){
      for(let i=0;i<2;i++){
        assert.ok(p.text().includes(mission.discovery[i]));
        p.tap(new RegExp('^'+mission.answer[i*2]+' ·'));p.ok();
        assert.ok(p.text().includes(mission.guidance[i].explanation));
        if(!i)p.tap('Study B →');
      }
    }else if(id==='logic'){
      const fixes={sq2:/^Include both/,conv2:/^Keep the original/,ex3:/^Limit the conclusion/,cancel:/^Check the zero/};
      for(let i=0;i<3;i++){
        assert.ok(p.text().includes(mission.discovery[i].claim));
        p.tap(new RegExp('^'+mission.answer[i]+' ·'));
        assert.ok(p.text().includes(mission.guidance[i].explanation));
        p.tap(fixes[mission.params.K[i]]);p.ok();
        if(i<2)p.tap('Next proof →');
      }
    }else{
      for(const tab of ['T','X','Y']){
        p.tap('Layout '+tab);
        const edges=mission.params[tab],removed=edges[0];
        p.tap(removed.join('–'));
        const degrees=Array.from({length:mission.params.V},(_,i)=>edges.slice(1).filter(e=>e.includes(i+1)).length);
        assert.ok(p.summary().includes(degrees.join(', ')),'Remaining degrees on '+tab);
      }
    }
    assert.equal(JSON.stringify(mission),before,id+' mutated a generated mission');
  }
}
assert.equal(tested.size,18);
assert.deepEqual(tested,new Set(labs.keys()));
console.log('PASS all 18 Science, Likelihood, Logic and Quantum discovery labs');
