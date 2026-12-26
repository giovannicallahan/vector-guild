/* A second solution for each new space and quantum problem. Only the
   printed prompt enters these functions, read from left to right. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const window={};
for (const f of ['gen-core','voyages/cosmos','voyages']){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../game',f+'.js'),'utf8'),{window});
}
const mul=(a,b)=>a*b, add=(a,b)=>a+b, sub=(a,b)=>a-b, rise=(a,b)=>b-a;
const div=(a,b)=>a/b, inv=(a,b)=>b/a, ratio=(a,b)=>100*b/a;
const half=a=>a/2, avg=(a,b)=>(a+b)/2, sq=a=>a*a, root=Math.sqrt, same=a=>a;
const pct=(a,b)=>a*b/100, left=(a,b)=>a*(1-b/100);
const solve={
  telescopes:[
    [(a,b)=>sq(a/b),(a,b)=>a*root(b),(a,b,c,d)=>b*c*sq(d/a)],
    [div,inv,(a,b,c)=>a/c-a/b],
    [div,inv,(a,b,c)=>a/b-c],
    [mul,div,(a,b,c)=>(b-a)*c],
    [sub,add,(a,b,c)=>b-a*c],
    [root,sq,(a,b)=>a*a*b]
  ],
  exoplanets:[
    [sub,(a,b)=>100-ratio(a,b),(a,b,c)=>100-ratio(a-c,b-c)],
    [rise,(a,b,c)=>a+b*c,(a,b,c)=>(b-a)/(c+1)],
    [div,(a,b)=>b/(a-1),(a,b,c)=>b/a+1-c],
    [mul,div,(a,b)=>a*b*60],
    [half,(a,b)=>(b-a)/2,(a,b)=>a-2*b],
    [sub,(a,b)=>100-ratio(b,a),(a,b,c)=>ratio(a,b-c)]
  ],
  moon:[
    [a=>a/4,a=>a*2,(a,b)=>a+.75*b],
    [inv,inv,(a,b,c)=>b/a-c],
    [(a,b,c)=>c*b/a,(a,b,c)=>c*a/b,(a,b,c,d)=>a*(c-d)/b],
    [mul,div,(a,b,c)=>(a-b)*c],
    [a=>a*2,(a,b)=>(a-b)/2,(a,b,c)=>(2*a+b)*c],
    [(a,b)=>2*a*b,(a,b)=>a/b/2,(a,b,c)=>(a-b)/c/2]
  ],
  rockets:[
    [inv,mul,(a,b,c)=>(b-c)/a],
    [mul,(a,b,c)=>(c-b)/a,(a,b,c)=>a-b*c],
    [mul,div,(a,b,c,d)=>a*b+(a+c)*d],
    [avg,(a,b)=>a*b/2,(a,b,c)=>avg(a,b)*c],
    [mul,inv,(a,b,c)=>a*b/(a+c)],
    [rise,div,(a,b,c,d)=>(c-d)/(a-b)]
  ],
  satellites:[
    [inv,inv,(a,b,c)=>c/a-c/b],
    [mul,(a,b)=>a+2*b,(a,b,c)=>(c-a)/(b-1)],
    [mul,(a,b)=>2*a-b,(a,b,c)=>a*b-(a-1)*c],
    [mul,(a,b,c)=>a-b*c,(a,b,c,d)=>a+b*c-d],
    [mul,div,(a,b,c)=>(a-b)*c],
    [mul,div,(a,b,c)=>(a-b)*c]
  ],
  stars:[
    [sq,root,(a,b)=>a*b*b-a],
    [(a,b)=>(b/a)**4,a=>a**.25,(a,b)=>a*b**4],
    [div,div,(a,b,c)=>b*c/a],
    [mul,(a,b)=>b/a/a,(a,b,c)=>a*b/(c*c)],
    [add,sub,(a,b)=>(b-a)/2],
    [div,mul,(a,b,c)=>a*b/c]
  ],
  galaxies:[
    [mul,div,(a,b,c)=>c*b/a],
    [inv,inv,div],
    [ratio,pct,(a,b)=>a/(b/100)-a],
    [div,mul,(a,b,c,d)=>(a+c)/(b+d)],
    [(a,b)=>pct(b,a),(a,b)=>b/(a/100),(a,b,c)=>pct(pct(a,b),c)],
    [same,sub,(a,b)=>2*a+b]
  ],
  pulsars:[
    [mul,div,(a,b,c)=>a*(b-c)],
    [inv,rise,(a,b)=>b/(a-1)],
    [inv,inv,(a,b,c)=>b*c/a],
    [(a,b)=>ratio(b,a),pct,(a,b,c)=>a*(b-c)],
    [sub,(a,b)=>b/a-1,(a,b,c)=>a*b-c],
    [mul,inv,(a,b,c)=>a+b*c]
  ],
  comets:[
    [avg,(a,b)=>2*a-b,(a,b)=>(b-a)/2],
    [(a,b)=>ratio(b,a),pct,(a,b)=>100*(b-a)/(b+a)],
    [mul,div,(a,b,c)=>b*c/a],
    [mul,div,(a,b,c)=>a*b/c],
    [mul,div,(a,b,c)=>b+a*c*60],
    [div,(a,b)=>60*a/b,(a,b,c)=>c/(a-b)]
  ],
  cosmology:[
    [rise,(a,b)=>ratio(a,b)-100,(a,b)=>a+pct(a,b)],
    [mul,div,(a,b,c)=>b*c/a],
    [mul,div,(a,b,c)=>b*c/a],
    [sub,rise,sub],
    [a=>a*a*a,(a,b)=>b/(a*a*a),(a,b,c)=>b/(a*c**3)],
    [div,mul,(a,b,c)=>c/a/b]
  ],
  atoms:[
    [same,sub,add],
    [add,sub,(a,b,c)=>c-b],
    [rise,add,(a,b,c)=>(c-b)/a],
    [sub,sub,(a,b,c)=>a-c-b],
    [a=>a-1,a=>a*(a-1)/2,sub],
    [mul,avg,(a,b,c,d)=>(a*b+c*d)/(a+c)]
  ],
  spin:[
    [add,sub,left],
    [half,a=>a*2,a=>a/4],
    [(a,b,c)=>pct(b,c),(a,b,c)=>left(c,a),(a,b,c)=>pct(c,b)/2],
    [sub,(a,b,c,d)=>c-d,(a,b,c)=>(b-c)/a],
    [(a,b)=>b,sub,(a,b,c)=>pct(a,b)-c],
    [rise,(a,b)=>a/2-b,(a,b,c)=>c-pct(b,a)]
  ],
  tunnel:[
    [ratio,ratio,(a,b,c)=>pct(b*c,a)],
    [a=>100-a,add,left],
    [half,a=>4*a,(a,b)=>a*.5**b],
    [pct,(a,b)=>a*100/b,(a,b)=>pct(a,b)/2],
    [div,a=>a/4,(a,b)=>a*2-b],
    [add,sub,(a,b,c)=>pct(a,b)+pct(a,c)]
  ],
  pairs:[
    [add,sub,(a,b,c)=>c-a-b],
    [add,sub,(...v)=>v[5]+v[7]],
    [same,half,a=>a/4],
    [same,sub,sub],
    [ratio,pct,(a,b,c)=>ratio(a-b,c)],
    [(a,b,c,d)=>c-d,(a,b)=>(a-b)/(a+b),(a,b)=>a*(1+b)/2]
  ],
  spectra:[
    [rise,sub,avg],
    [inv,(a,b,c)=>b+c*a,(a,b,c,d,e,f)=>(d-b)*(f-a)/(c-a)+b-e],
    [sub,left,(a,b)=>100-ratio(b,a)],
    [div,(a,b,c)=>(b-a)/c,(a,b,c)=>b*c],
    [rise,sub,(a,b,c)=>c-(b-a)],
    [add,(a,b,c)=>a-b-c,(a,b)=>ratio(a+b,a)]
  ]
};
assert.deepEqual(Object.keys(window.MCVoyages).sort(),Object.keys(solve).sort());
let checked=0;
for(const [id,lessons] of Object.entries(solve)){
  assert.equal(lessons.length,6);
  for(const [j,stages] of lessons.entries()){
    assert.equal(stages.length,3);
    for(const [stage,check] of stages.entries()){
      const lesson=window.MCVoyages[id].lessons[j],answers=new Set();
      const rng=window.Gen.rng(723,id,3*j+stage).int;
      for(let i=0;i<128;i++){
        const q=lesson.draw(i===0?(lo,hi)=>lo:i===1?(lo,hi)=>hi:rng,stage);
        const args=q.prompt.match(/\d+(?:\.\d+)?/g).map(Number);
        const ans=check(...args);
        const where=id+' / '+q.prompt;
        assert.ok(Math.abs(q.answer-ans)<1e-8,where+' expected '+ans+', received '+q.answer);
        assert.ok(q.solution.endsWith('= '+q.answer+'.'),where);
        const ex=lesson.exampleFor(q);
        assert.ok(ex!==lesson.tip&&!ex.includes(q.prompt)&&!ex.endsWith('= '+q.answer+'.'),where);
        assert.ok(window.MCVoyage.check(String(q.answer),q.answer),where);
        assert.ok(!/NaN|undefined|Infinity|\[object/.test(ex+q.prompt+q.solution),where);
        answers.add(q.answer);
        checked++;
      }
      assert.ok(answers.size>=3,id+' '+lesson.title+' '+stage+' does not vary sufficiently');
    }
  }
}
console.log('PASS',checked,'independent numerical checks from 270 printed prompts.');

const goals={
  telescopes:{d:60,f:120},exoplanets:{r:20},moon:{height:9},rockets:{speed:7},
  satellites:{n:8},stars:{radius:4,heat:.5},galaxies:{angle:60},pulsars:{frequency:3},
  comets:{e:.6},cosmology:{scale:1.625},atoms:{from:7,to:4},spin:{a:60},tunnel:{width:4},
  pairs:{both:1,offset:0},spectra:{offset:-30}
};
const labs=new Map();
window.MCDiscovery={add(id,lab){assert.ok(!labs.has(id));labs.set(id,lab)}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../game/discovery/cosmos.js'),'utf8'),{window});
assert.deepEqual([...labs.keys()].sort(),Object.keys(solve).sort());
let renders=0;
for(const [id,lab] of labs){
  function run(s){
    const calls=[],controls=[],actions=[],animations=[],touch=[];
    lab.render(s,{
      buttons(items){for(const [,act,,disabled] of items)if(!disabled)actions.push(act)},
      slider(key,label,min,max,step=1){
        assert.ok(s[key]>=min&&s[key]<=max,id+' '+key);
        controls.push({key,min,max,step});
      },
      draw(svg,alt,drag){
        assert.ok(!/NaN|undefined|Infinity|\[object|[<>]script/.test(svg+alt),id+' '+alt);
        assert.ok(alt&&svg.startsWith('<'));
        if(drag)touch.push(drag);
      },
      read(text){calls.push([text])},note(text,tone){calls.push([text,tone])},
      animate(label,act){animations.push(act)}
    });
    assert.ok(calls.length>0&&calls.every(([v])=>v&&!/NaN|undefined|Infinity/.test(v)),id);
    renders++;
    return {success:calls.some(([,tone])=>tone==='ok'),controls,actions,animations,touch};
  }
  const start=lab.init(),initial=run(start);
  assert.ok(!initial.success,id+' should start unsolved');
  for(const {key,min,max,step} of initial.controls)for(let index=0;index<=Math.round((max-min)/step);index++)
    run({...start,[key]:+(min+step*index).toFixed(9)});
  for(const act of initial.actions){act();run(start)}
  for(const drag of initial.touch)for(const [x,y] of [[160,0],[0,0],[74,80],[80,160]]){drag(x,y);run(start)}
  const target={...lab.init(),...goals[id]};
  for(const play of run(target).animations)for(let i=0;i<=64;i++){play(i/64);run(target)}
  assert.ok(run(target).success,id+' goal is reachable');
}
console.log('PASS',renders,'interactive lab checks including every target, dial and animation.');
