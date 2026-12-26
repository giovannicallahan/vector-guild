/* Independent solutions use the actual numbers printed on each mission.
   Include both extreme draws, avoid regressions in example generation,
   and play all ten interactive challenges to success. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const window={};
for (const f of ['gen-core','voyages/inquiry','voyages']){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../game',f+'.js'),'utf8'),{window});
}
const add=(a,b)=>a+b,sub=(a,b)=>a-b,mul=(a,b)=>a*b,div=(a,b)=>a/b,first=a=>a,second=(a,b)=>b,third=(a,b,c)=>c;
const twice=a=>2*a,inv=(a,b)=>b/a,sq=a=>a*a,tr=(a,b,c)=>a*b*c;
const mod=(n,k)=>((n%k)+k)%k,tri=n=>n*(n-1)/2;
const bin=[n=>tri(n),n=>tri(n)];
const solve={
  walks:[
    [sub,(a,b,c)=>a+c-b,(a,b,c)=>(a+b)*c],
    [n=>2**n,n=>n+1,(a,b)=>a*2**b],
    [(n,r)=>2*r-n,(n,e)=>(n+e)/2,(s,n,e)=>(n+s-e)/2],
    [n=>n/2,sub,n=>Math.floor(n/2)],
    [first,...bin],
    [sub,(n,p)=>n*(p/50-1),(a,b,c)=>a*c+b]
  ],
  relativity:[
    [first,twice,(a,b)=>a*b/1e6],
    [twice,n=>n/2,(a,b)=>2*a*b],
    [mul,div,div],
    [div,mul,first],
    [div,(a,b,c)=>b/c,(a,b,c)=>a/b/c],
    [mul,div,(a,b,c)=>a*c/b]
  ],
  acoustics:[
    [(t,v)=>v*t/2,(s,v)=>2*s/v,(s,t)=>2*s/t],
    [mul,div,(s,t,l)=>s/(l*t)],
    [(a,b)=>Math.abs(a-b),add,(a,b,c)=>c*Math.abs(a-b)],
    [(n,l)=>2*l/n,(a,b)=>a*b/2,(a,b)=>2*a/b],
    [twice,(a,b)=>a/(2*b),mul],
    [a=>4*a,a=>3*a,(a,b)=>a*(b*2-1)]
  ],
  units:[
    [a=>a*100,a=>a/10,(a,b)=>1000*a+10*b],
    [a=>10000*a,(a,b)=>100*a*b,(a,b)=>a/b**2],
    [a=>1000*a,a=>a/1000,a=>a**3/1000],
    [a=>3.6*a,a=>a/3.6,(a,b)=>a*b/3.6],
    [div,mul,inv],
    [mul,(a,b)=>60*a*b,(a,b,c)=>1000*a*b*c]
  ],
  automata:[
    [(a,b)=>b%a,(a,b,c)=>(b+c)%a,(a,b)=>Math.floor(a/b)],
    [(a,b)=>mod(-a,b),(a,b,c)=>mod(b-c,a),(a,b,c)=>(b+c)%a],
    [first,second,(a,b,c)=>c%2?b:a],
    [(_,a,b)=>a*b,(_,a,b)=>a+b,(_,a,b)=>2*(a+b)],
    [(a,b,c)=>Math.min(a,b+c),(a,b,c)=>Math.max(0,a-b)+c,(a,b,c,d)=>Math.min(a,b+c)-d+1],
    [second,mul,(a,b)=>{let i=1;while(i%a||i%b)i++;return i}]
  ],
  fractals:[
    [a=>2**a,mul,(a,b)=>a*3**b],
    [div,(a,b)=>a/2**b,(a,b)=>a*a*b],
    [a=>4*a/3,a=>16*a,a=>16*a/9],
    [a=>8*a,a=>8**a,a=>9**a-8**a],
    [a=>a*a+a+1,a=>2**(a+1)-1,a=>7*a],
    [Math.log2,(a,b)=>a/3**b,(a,b)=>Math.sqrt(b/a)]
  ],
  stacks:[
    [add,(a,b)=>b-a,(a,b,c)=>a+b-c],
    [second,(_,a,b)=>a-b,(_,a,b)=>a-b-1],
    [sub,(a,b,c)=>a-b+c,(_,b,c)=>b-c],
    [sub,(a,b,c)=>a-b+c,(a,b)=>b-a],
    [add,sub,(a,b,c,d)=>Math.max(a+b,a+b-c+d)],
    [add,(a,b,c)=>a+b*c,(a,b,c)=>(a-b)*c]
  ],
  sorting:[
    [(a,b,c,d,e,f)=>[a,b,c,d,e].sort((x,y)=>x-y).indexOf(f)+1,sub,add],
    [(...tags)=>Math.min(...tags),n=>n-1,n=>2*n-3],
    [(key,...rest)=>rest.filter(x=>x>key).length,a=>a+1,sub],
    [(...tags)=>Math.max(...tags),n=>n-1,n=>2*n-3],
    [(...tags)=>tags.sort((a,b)=>a-b)[1],first,(a,b)=>a+b-1],
    [first,mul,tri]
  ],
  learning:[
    [(x,m,b)=>m*x+b,(y,m,b)=>(y-b)/m,(m,b,x)=>x*m],
    [(a,b)=>Math.abs(a-b),(x,l,h)=>x-l<h-x?l:h,(x,l,h,a,b)=>x-l<h-x?a:b],
    [n=>Math.floor(n/2)+1,(n,v,p,q)=>2*v>n?p:q,(n,v)=>Math.abs(2*v-n)],
    [(p,y)=>sq(p-y),(a,b)=>(sq(a)+sq(b))/2,(n,a,b)=>n*(a-b)],
    [(n,p)=>100*p/n,(n,p)=>100*p/n,(n,p,t)=>t-n*p/100],
    [(n,a,b)=>n-a-b,(p,n)=>n*p/100,(n,a,b)=>n-a-b]
  ],
  spreadsheets:[
    [(a,b)=>b-a+1,(a,b)=>a+b-1,(a,b,c)=>(b-a+1)*c],
    [mul,(a,b,c,d)=>a*b+c*d,(a,b,c,d,e)=>(e-a)*b],
    [add,sub,(a,b,c)=>b+c-a],
    [first,add,(a,b,c)=>a*c],
    [(_,a,b)=>a+b,first,(a,b,c)=>a-b-c],
    [add,(a,b)=>b-a,(a,b,c)=>b-a-c]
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
        const args=q.prompt.replaceAll(",000","000").match(/\d+(?:\.\d+)?/g).map(Number);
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
console.log('PASS',checked,'independent numerical checks from 180 printed prompts.');

const goals={
  walks:{seq:'10110101'},relativity:{v:60},acoustics:{l:100,n:2},units:{a:3,b:4,h:3},
  automata:{step:8},fractals:{level:3},stacks:{seq:'++-+--'},sorting:{a:'12345',moves:6},
  learning:{cut:50},spreadsheets:{a:false,c:true,copied:true}
};
const labs=new Map();
window.MCDiscovery={add(id,lab){assert.ok(!labs.has(id));labs.set(id,lab)}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../game/discovery/inquiry.js'),'utf8'),{window});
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
