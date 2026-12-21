/* Run with node qa/courier.test.js. No browser dependencies. */
'use strict';
const assert = require('node:assert/strict');
const {mount,leg,at,target,result,progress,chart} = require('../game/courier.js');
const routes = [
  [[60],[50,30],[12],[70]],
  [[50],[40,20],[8],[60]],
  [[40],[60,40],[16],[50]]
];

let launches = 0;
// Check every legal control setting, with a single exact solution per stop.
// Sample 20 intervals along the flight and ensure the plot encloses the rocket.
for(const [route,answers] of routes.entries()){
  for(const [stop,answer] of answers.entries()){
    const l=leg(stop,route),plot=chart(l),solutions=[];
    let choices=[[]];
    for(const c of l.controls){
      choices=choices.flatMap(prefix=>Array.from({length:1+(c.max-c.min)/c.step},(_,i)=>[...prefix,c.min+i*c.step]));
    }
    for(const v of choices){
      const flight=result(l,v);
      if(flight.hit)solutions.push(v);
      assert.equal(flight.hit,!flight.gap);
      assert.doesNotMatch(flight.work,/NaN|undefined/);
      for(let i=0;i<=20;i++){
        const [x,y]=plot.point(v,l.t*i/20);
        assert.ok(x>30&&x<340&&y>35&&y<175);
      }
      launches++;
    }
    assert.deepEqual(solutions,[answer]);
    assert.deepEqual(plot.point(answer,l.t),plot.project(target(l,l.t)));
    if(l.g){
      const apex=at(l,answer,l.t/2),final=at(l,answer,l.t);
      assert.equal(apex.vy,0);
      assert.equal(apex.y,l.g*l.t*l.t/8);
      assert.equal(final.y,0);
      assert.equal(final.vy,-answer[0]);
    }
  }
}
assert.deepEqual(progress({stage:6,clean:7,best:-1,route:'2',miss:1}),progress());

const events={},sounds=[];
let metadata={dust:170,hacks:{found:{F01:{paid:true}}}};
const store={meta:()=>structuredClone(metadata),putMeta(m){metadata=m;return true}};
const node={focus(){},setAttribute(){},scrollIntoView(){},querySelector(){return node}};
const host={
  closest:()=>null, querySelector:()=>node, querySelectorAll:()=>[node,node],
  contains:()=>true, addEventListener(name,cb){events[name]=cb},
  removeEventListener(name,cb){assert.equal(events[name],cb);delete events[name]}
};
const click=(flight,i=0)=>events.click({target:{closest:()=>({dataset:{flight,i}})}});
const input=(value,i=0)=>events.input({target:{type:'range',value,dataset:{i}}});
globalThis.matchMedia=()=>({matches:true});
globalThis.VGRadio={cue:name=>sounds.push(name)};
let ui=mount(host,{store});
click('launch');
assert.match(host.innerHTML,/120 m short/);
assert.deepEqual(sounds,['launch','countdown']);
assert.equal(metadata.courier.miss,true);
ui.destroy();
assert.deepEqual(events,{});
ui=mount(host,{store});
for(const [route,answers] of routes.entries()){
  assert.equal(metadata.courier.route,route);
  for(const [stage,answer] of answers.entries()){
    assert.match(host.innerHTML,/data-state="aim"/);
    answer.forEach(input);
    click('launch');
    assert.match(host.innerHTML,/data-state="hit"/);
    assert.equal(metadata.courier.stage,stage+1);
    if(stage<3)click('next');
  }
  const clean=route===0?3:4;
  assert.equal(metadata.courier.best,clean);
  assert.equal(metadata.courier.clean,clean);
  assert.equal(sounds.at(-1),'unlock');
  ui.destroy();
  ui=mount(host,{store});
  assert.match(host.innerHTML,/Four signals online/);
  click('replay');
  assert.equal(metadata.courier.best,clean);
}
ui.destroy();
assert.deepEqual(metadata,{dust:170,hacks:{found:{F01:{paid:true}}},courier:{stage:0,clean:0,best:4,route:0,miss:false}});

// Back and destroy must both cancel live animations without awarding a delivery.
let cancelled=0;
globalThis.matchMedia=()=>({matches:false});
globalThis.requestAnimationFrame=()=>42;
globalThis.cancelAnimationFrame=id=>{assert.equal(id,42);cancelled++};
ui=mount(host,{store});
input(60);
click('launch');
assert.match(host.innerHTML,/data-state="fly"/);
assert.equal(ui.back(),true);
assert.match(host.innerHTML,/data-state="aim"/);
click('launch');
ui.destroy();
assert.equal(cancelled,2);
assert.equal(metadata.courier.stage,0);
assert.deepEqual(events,{});
console.log('Courier passed',launches,'flight settings, 3 routes, persistence, sound cues and cancellation.');
