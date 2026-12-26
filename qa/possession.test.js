
/* node qa/possession.test.js
   Exhaust the plan space, including the two-strip boundary. The fake clock
   runs the real controls and playback without a renderer or browser runtime. */
'use strict';
const assert=require('node:assert/strict');
const {mount,draw,judge,feedback,goal,hint,shot,point}=require('../game/arcade/possession.js');
const sum=a=>a.reduce((s,x)=>s+x,0);
const counts=[2,3,4,5,4,6],openers=[17,24,38,55];
const plans=n=>Array.from({length:2**n},(_,m)=>Array.from({length:n},(_,i)=>2+(m>>i&1)));
let checks=0,recoveries=0;
for(const level of [0,7,-1,'1',2.2,null,NaN])assert.throws(()=>draw(level),RangeError);
for(const roll of [-1,.3,Infinity,'2'])assert.throws(()=>draw(1,1,roll),RangeError);
for(const illegal of [[],[2],[1,3],[3,4],[2,3,3],null,[2,'3'],Array(2)])assert.throws(()=>judge(draw(1),illegal),RangeError);
function advice(text){
  const m=/Swap (?:a |(\d+) of the )([23])s? for (?:a )?([23])s?\./.exec(text);
  assert.ok(m,text);
  const count=Number(m[1]||1),before=Number(m[2]),after=Number(m[3]);
  assert.equal(before+after,5);
  return {count,before,after};
}
// Follow only the printed coaching, then independently check the next result.
function recover(r,plan,text){
  const {count,before,after}=advice(text),p=[...plan];
  const end=r.level===6&&text.startsWith('The first')?3:r.n;
  const start=r.level===6&&end===6?3:0;
  let needed=count;
  for(let i=start;i<end&&needed;i++)if(p[i]===before){p[i]=after;needed--}
  assert.equal(needed,0,'there must be that many swappable pieces');
  return p;
}
for(let level=1;level<=6;level++){
  const n=counts[level-1],all=plans(n);
  for(const seed of [0,1,9919,0x12345678,-45678]){
    let previous;
    for(let roll=0;roll<40;roll++){
      const r=draw(level,seed,roll);
      assert.equal(r.level,level);assert.equal(r.n,n);
      assert.deepEqual(r,draw(level,seed,roll));assert.notDeepEqual(r,previous);
      previous=r;
      const [title,note]=goal(r);
      assert.ok(title.includes(String(n)));assert.ok(note.length>5&&hint(r).length>40);
      assert.doesNotMatch([title,note,hint(r)].join(' '),/undefined|NaN|Infinity/);
      if(level<=4){
        if(!roll)assert.equal(r.home,openers[level-1]);
        assert.equal(r.rival,[0,0,2,3][level-1]);assert.equal(r.margin,[0,1,0,1][level-1]);
        const deficit=r.away+r.rival-r.home;
        assert.ok(deficit>=2*n&&deficit<=3*n-1,'both margins must be attainable');
      }
      let wins=0;
      for(const plan of all){
        Object.freeze(plan);
        const out=judge(r,plan),text=feedback(r,plan,out);
        const expected=r.strips?
          sum(plan)===sum(r.strips)&&r.strips.every((_,i)=>plan.some((__,j)=>sum(plan.slice(0,j+1))===sum(r.strips.slice(0,i+1)))):
          r.home+sum(plan)===r.away+r.rival+r.margin;
        assert.equal(out.ok,expected);
        assert.equal(typeof text,'string');assert.doesNotMatch(text,/undefined|NaN|Infinity/);
        if(level<=4){
          assert.equal(out.events.length,n+(r.rival?1:0));
          let home=r.home,away=r.away,cursor=0;
          out.events.forEach((event,i)=>{
            if(event.rival){assert.equal(i,2);assert.equal(event.value,r.rival);away+=event.value}
            else{assert.equal(event.index,cursor);assert.equal(event.value,plan[cursor++]);home+=event.value}
            assert.equal(home,event.home);assert.equal(away,event.away);
          });
          assert.equal(out.home,home);assert.equal(out.away,away);assert.equal(away,r.away+r.rival);
        }else{
          assert.ok(out.events.length<=n);
          const used=Array(r.strips.length).fill(0);
          for(const [index,event] of out.events.entries()){
            assert.equal(index,event.index);assert.equal(plan[index],event.value);
            if(event.over){
              assert.equal(index,out.events.length-1);assert.equal(expected,false);
              assert.ok(event.from+event.value>(r.strips[event.lane]||0));break;
            }
            assert.equal(event.from,used[event.lane]);used[event.lane]+=event.value;
            assert.ok(used[event.lane]<=r.strips[event.lane]);
          }
          if(expected)assert.deepEqual(used,r.strips);
        }
        if(expected)wins++;
        else{
          let p=recover(r,plan,text),trial=judge(r,p);
          if(!trial.ok&&level===6){p=recover(r,p,feedback(r,p,trial));trial=judge(r,p)}
          assert.equal(trial.ok,true,'the advised swaps must resolve the puzzle');
          recoveries++;
        }
        checks++;
      }
      assert.ok(wins>0&&wins<all.length);
    }
  }
}
assert.equal(judge(draw(6),[3,3,2,3,2,2]).ok,false,'correct total, but a plank crosses the gap');
assert.equal(judge(draw(6),[3,2,2,3,2,3]).ok,true);
for(const value of [2,3])for(const rival of [false,true]){
  const start=shot(value,rival,0),rim=point(0,0,3.05);
  assert.deepEqual(shot(value,rival,.73).ball,rim);
  assert.ok(start.ball.y>rim.y);
  assert.ok(shot(value,rival,.4).ball.y<rim.y);
  assert.ok(Math.abs(start.ball.x+shot(value,!rival,0).ball.x-720)<1e-9);
  let prior=start.ball.scale;
  for(let n=0;n<=100;n++){
    const {ball,shadow}=shot(value,rival,n/100);
    assert.ok(ball.x>=0&&ball.x<=720&&ball.y>=0&&ball.y<=412);
    assert.ok(ball.y<=shadow.y+.00001);assert.equal(ball.x,shadow.x);
    assert.ok(ball.scale<=prior+.00001);prior=ball.scale;
  }
  assert.deepEqual(shot(value,rival,1).shadow,point(0,0,0));
}


function el(tag){
  const n={tag,children:[],className:'',style:{},attrs:{},hidden:false,textContent:'',
    append(...items){for(const c of items){c.parent=n;n.children.push(c)}},
    replaceChildren(...children){n.children=[];n.append(...children)},
    setAttribute(k,v){n.attrs[k]=String(v)},
    remove(){if(n.parent)n.parent.children=n.parent.children.filter(x=>x!==n)},
    querySelector(q){return find(n,q.slice(1))[0]},
    click(){if(!n.disabled&&!n.hidden){n.focus();n.onclick()}},
    focus(){global.document.activeElement=n}
  };
  n.classList={
    add(c){n.className=(n.className+' '+c).trim()},
    remove(c){n.className=n.className.split(' ').filter(x=>x!==c).join(' ')},
    toggle(c,on){this.remove(c);if(on)this.add(c)}
  };
  Object.defineProperty(n,'innerHTML',{set(value){
    n.replaceChildren();
    for(const m of value.matchAll(/class="(mfp-[\w-]+)"/g)){
      const child=el('svg');child.className=m[1];n.append(child);
    }
  }});
  return n;
}
function find(root,c){
  return [...(root.className.split(' ').includes(c)?[root]:[]),...root.children.flatMap(x=>find(x,c))];
}
global.document={createElement:el};
const frames=new Map();
let time=0,timer=0;
global.requestAnimationFrame=fn=>{frames.set(++timer,fn);return timer};
global.cancelAnimationFrame=id=>frames.delete(id);
function tick(){
  const [id,fn]=[...frames][0];frames.delete(id);time+=37;fn(time);
}
function finish(){
  for(let i=0;i<300&&frames.size;i++)tick();
  assert.equal(frames.size,0,'playback must stop');
}
function instance(reduced,completed=[]){
  const host=el('div'),awards=[],sounds=[];
  let exits=0;
  const save=new Proxy({seed:()=>33},{get(obj,k){assert.equal(k,'seed','only the seed can be read');return obj[k]}});
  const game=mount(host,{save,completed:()=>completed,award:x=>awards.push(x),
    settings:()=>({reduced,detail:'low'}),exit:()=>exits++,cue:(name,t)=>{assert.ok(t>0);sounds.push(name)}});
  const get=(key,i=0)=>find(host,'mfp-'+key)[i],tap=(key,i)=>get(key,i).click();
  const queue=arr=>arr.forEach(v=>tap('add',v-2));
  return {host,game,awards,get,tap,queue,sounds,exits:()=>exits};
}
for(const reduced of [true,false]){
  const {host,game,awards,get,tap,queue,sounds,exits}=instance(reduced);
  assert.equal(get('select').value,'1');assert.equal(get('home').children[1].textContent,17);
  assert.equal(get('away').children[1].textContent,22);
  tap('help');assert.equal(get('tip').hidden,false);tap('help');assert.equal(get('tip').hidden,true);
  tap('pick-2');tap('action');assert.equal(frames.size,0,'cannot play half a plan');
  queue([2,3]);assert.equal(get('chip',1).textContent,'+2','ignore extra taps');
  assert.ok(!get('guide').textContent.includes('target'),'no advance grading');
  tap('action');finish();
  assert.ok(get('miss'));assert.match(get('guide').textContent,/Swap a 2 for a 3/);
  assert.deepEqual(awards,[]);
  tap('chip',1);assert.equal(get('chip',1).textContent,'+3');
  tap('undo');assert.equal(get('chip',1).textContent,'+2','undo the last swap');
  tap('undo');assert.equal(get('action').disabled,true);
  const answers=[[2,3],[2,3,3],[2,3,2,2],[2,3,3,2,3],[2,3,3,2],[2,2,3,2,3,3]];
  for(const [index,plan] of answers.entries()){
    assert.equal(+get('select').value,index+1);
    if(index===5){
      queue([3,2,3,2,2,3]);tap('action');finish();
      assert.ok(get('miss'));assert.ok(get('blocked'));assert.equal(awards.length,5);
      tap('chip',0);tap('chip',4);
    }else queue(index===0?plan.slice(1):plan);
    tap('action');
    if(reduced)assert.equal(frames.size,0);
    else{assert.equal(frames.size,1);assert.equal(get('action').textContent,'Skip animation')}
    finish();assert.ok(get('clear'));assert.equal(awards.length,index+1);
    tap('replay');if(!reduced)tap('action');finish();
    assert.equal(awards.length,index+1,'replaying the same clear never grants a second stamp');
    tap('action');
  }
  assert.deepEqual(awards,[1,2,3,4,5,6]);assert.equal(exits(),1);
  assert.equal(sounds.includes('launch'),!reduced);
  game.destroy();game.destroy();assert.equal(host.children.length,0);
}
{
  const {host,get,game,tap,queue,awards}=instance(false,[1,2]);
  assert.equal(get('select').value,'3','continue from the first uncleared stage');
  const initial=get('home').children[1].textContent;
  tap('new');assert.notEqual(get('home').children[1].textContent,initial);
  get('select').value='1';get('select').onchange();
  queue([3,2]);tap('action');tick();tick();
  const stale=[...frames.values()][0];
  tap('undo');assert.equal(frames.size,0);stale(time+100);
  assert.equal(get('action').disabled,true);assert.equal(get('home').children[1].textContent,17);
  queue([2]);tap('action');tick();tap('new');assert.equal(frames.size,0);
  get('select').value='6';get('select').onchange();
  queue([2,3,2,3,2,3]);tap('action');tick();
  const pending=[...frames.values()][0];
  game.destroy();pending(time+200);
  assert.equal(host.children.length,0);assert.deepEqual(awards,[]);assert.equal(frames.size,0);
}
console.log('PASS Final Possession, '+checks+' ordered plans and '+recoveries+' coached retries, six stages with motion and without, undo, replay, cancellation and clean exit.');
