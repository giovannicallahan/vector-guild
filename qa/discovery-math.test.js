/* Exercise actual lab actions without a DOM. The mock deliberately renders
   again after each move, as the shared controller does on a phone. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const labs=new Map();
const window={MCDiscovery:{add(id,lab){assert.ok(!labs.has(id));labs.set(id,lab)}}};
vm.runInNewContext(fs.readFileSync(require.resolve('../game/discovery/math.js'),'utf8'),{window});
assert.deepEqual([...labs.keys()].sort(),'abstract calc1 calc2 calc3 complex found geometry la number ode real topo'.split(' '));

function play(id){
  const lab=labs.get(id),state=lab.init(),key=JSON.stringify(state);
  assert.ok(lab.goal&&lab.title);
  let actions,note,kind,slide,drag,animate,summary,graphic;
  const ui={
    draw(svg,label,fn){graphic=svg;summary=label;drag=fn},
    read(message){assert.ok(message)},
    note(message,tone){note=message;kind=tone},
    buttons(items){
      for(const [label,fn,on,disabled] of items){
        assert.ok(label&&typeof fn==='function'&&!actions.has(label),id+' button '+label);
        actions.set(label,{fn,disabled:!!disabled});
      }
    },
    slider(name,label,min,max,step=1){slide.set(name,{min,max,step});assert.ok(state[name]>=min&&state[name]<=max)},
    animate(label,fn){assert.ok(label);animate=fn}
  };
  function render(){
    const before=JSON.stringify(state);
    actions=new Map();slide=new Map();note=kind=drag=animate=summary=graphic=null;
    lab.render(state,ui);
    assert.equal(JSON.stringify(state),before,id+' render must be pure');
    assert.ok(note&&summary&&graphic,id+' needs an explanation and accessible illustration');
    assert.doesNotMatch(graphic,/NaN|undefined|Infinity|<script|onload=/i,id);
    assert.equal(JSON.stringify(lab.init()),key,id+' reset must be independent');
  }
  render();
  return {
    state,disabled:label=>actions.get(label)?.disabled,
    tap(label){const a=actions.get(label);assert.ok(a&&!a.disabled,id+' cannot tap '+label);a.fn();render()},
    slide(name,value){
      const {min,max,step}=slide.get(name);
      assert.ok(value>=min&&value<=max&&Number.isInteger((value-min)/step));
      state[name]=value;render();
    },
    drag(x,y){drag(x,y);render()},
    run(still=false){const tick=animate;for(const t of still?[1]:[0,0.1,0.5,0.95,1]){tick(t);render()}},
    summary:()=>summary,
    ok(want=true){assert.equal(kind==='ok',want,id+' · '+note)}
  };
}

{
  const p=play('found');
  assert.equal(p.disabled('Trade crate'),true);
  p.tap('+100');p.tap('Undo');
  for(const value of ['1,000','100','100','100','100','10','10','10','1','1'])p.tap('+'+value);
  assert.match(p.summary(),/1 crate, 4 boxes, 3 bags and 2 loose rivets. 0 left/);
  p.tap('Trade crate');p.ok();assert.match(p.summary(),/14 boxes, 3 bags and 2 loose rivets. 0 left/);
  p.tap('Seal crate again');p.ok(false);
}
{
  const p=play('geometry');
  for(let w=2;w<=18;w++){
    p.slide('width',w);p.ok(w===10);assert.ok(p.summary().endsWith('= '+w*(20-w)+' m²'));
  }
  p.drag(89,74);p.ok();p.drag(0,0);assert.equal(p.state.width,2);
}
{
  const p=play('la');p.run();p.ok(false);assert.match(p.summary(),/−1, 3/);
  p.tap('Swap order');p.run(true);p.ok();assert.match(p.summary(),/1, 2/);
}
{
  const p=play('calc1');
  for(let cut=1;cut<=5;cut+=0.5){
    p.slide('cut',cut);p.run(cut===3);p.ok(cut===3);
    assert.match(p.summary(),new RegExp('60 m, going '+4*cut+' m/s'));
  }
}
{
  const p=play('calc2');
  p.run(true);p.ok(false);
  for(const h of [3,2,1,0.5,0.25])for(const side of ['Left','Middle','Right']){
    p.tap(h+' s');p.tap(side);p.ok(side==='Middle'&&h<=1);
    assert.match(p.summary(),/Tank holds 48 L/);
  }
}
{
  const p=play('calc3');
  for(const r of [2,3,4]){
    p.tap('r = '+r+' m');
    const area=Math.round(Math.PI*5*r)+' m²';
    assert.equal(p.disabled(area),true);
    p.run(r===4);
    p.tap('79 m²');p.ok(false);p.tap(area);p.ok();
    assert.match(p.summary(),new RegExp(r*72+' degrees'));
  }
}
{
  const p=play('ode');
  // Half-cycle peak from the damped oscillator's characteristic roots.
  for(let b=0;b<=1.5;b+=0.25){
    p.slide('damping',b);p.slide('guess',0);p.run(true);p.ok(false);
    p.slide('guess',Math.round(40*Math.exp(-b*Math.PI/Math.sqrt(Math.PI**2-b*b))));p.run();p.ok();
  }
}
{
  const p=play('real');
  p.tap('− Term');
  for(let n=1;n<=10;n++){p.tap('Lock digits');p.ok(n===9);if(n<10)p.tap('+ Term')}
  p.tap('− Term');p.tap('Lock digits');p.ok();
}
{
  const p=play('complex');
  p.slide('turn',180);assert.match(p.summary(),/Angle 180°/);
  p.slide('turn',181);assert.match(p.summary(),/Angle −179°/);
  p.drag(42,124);p.ok();assert.equal(p.state.turn,225);
  p.drag(82,84);assert.equal(p.state.turn,225);
}
{
  const p=play('abstract');
  p.tap('Predict odd');p.tap('Tray A');p.tap('Tray A');assert.equal(p.state.swaps,0);
  for(const name of 'ACBCDC')p.tap('Tray '+name);
  p.ok();p.tap('Next shuffle');p.tap('Predict even');
  for(const name of 'ABBC')p.tap('Tray '+name);
  p.ok();
}
{
  const p=play('topo');
  p.slide('stretch',100);p.tap('No');p.ok(false);p.tap('Yes');
  p.tap('Cut a hole');p.slide('stretch',0);p.tap('Yes');p.ok(false);
  p.tap('No');p.ok();p.tap('Seal with new material');p.ok(false);
}
{
  const p=play('number');
  p.tap('No partner');assert.equal(p.state.marked[7].length,0);
  for(const b of ['4','5','1','6','No partner'])p.tap(b);
  p.ok(false);p.tap('Mod 10');p.tap('7');p.tap('Mod 7');p.tap('Mod 10');
  for(const b of ['No partner','1','No partner','No partner','No partner','No partner','9','No partner'])p.tap(b);
  p.ok();p.tap('Mod 7');p.ok();
}
console.log('PASS all 12 Mathematics discovery labs, including alternate controls, resets and reduced motion');
