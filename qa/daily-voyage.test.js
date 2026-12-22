/* Run with node qa/daily-voyage.test.js. Real voyage models, review cards,
   collection and save. A voyage must work offline without a pack iframe. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.resolve(__dirname,'../game',name),'utf8');
const scripts=['save-store.js','collection/core.js','daily.js','run.js','gen-core.js',
  'voyages/science.js','voyages/applied.js','voyages.js'];
const home=read('index.html');
for(const file of scripts)assert.ok(home.includes('src="'+file+'"'),file+' missing from the home page');
const programs=scripts.sort((a,b)=>home.indexOf(a)-home.indexOf(b)).map(file=>new vm.Script(read(file),{filename:file}));

function node(tag){
  assert.notEqual(tag,'iframe','voyages do not have campaign packs');
  return {
    tag,children:[],text:'',classList:{add(){}},focus(){},
    setAttribute(k,v){this[k]=v},
    addEventListener(k,fn){this[k]=fn},
    appendChild(child){this.children.push(child);return child},
    get textContent(){return this.text+this.children.map(c=>c.textContent).join('')},
    set textContent(text){this.text=text;this.children=[]},
    walk(){return [this,...this.children.flatMap(c=>c.walk())]},
    button(text){return this.walk().find(c=>c.tag==='button'&&c.textContent===text&&!c.hidden)}
  };
}
function page(){
  const values=new Map();
  const window={VG_SEED:13,localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}};
  const document={createElement:node,createTextNode:text=>Object.assign(node('text'),{text}),getElementById:()=>null};
  const ctx=vm.createContext({window,document});
  vm.runInContext('Math.random=()=>0',ctx);
  for(const script of programs)script.runInContext(ctx);
  window.VGSave.load();
  return window;
}
const w=page(),D=w.VGDaily,R=w.VGRun,E=w.MCVoyage;
let count=0;
for(const [id,route] of Object.entries(w.MCVoyages)){
  let lib;
  D.lib(id,model=>{lib=model});
  assert.ok(lib,id+' loads directly');
  for(const bad of ['v0','v01','v19','q01','v1a','constructor']){
    assert.equal(lib.has(bad),false);
    assert.equal(lib.quest(bad),null);
    assert.equal(lib.make(bad),null);
  }
  for(let n=0;n<18;n++){
    const key='v'+(n+1);
    assert.ok(lib.has(key));
    assert.equal(lib.quest(key).title,route.lessons[Math.floor(n/3)].title);
    assert.equal(lib.quest(key).topic,E.stages[n%3]);
    const v=lib.make(key),q=E.draw(id,n,0,{seed:()=>1});
    assert.equal(v.prompt,q.prompt);
    assert.equal(v.target,q.answer);
    assert.equal(v.formula,q.solution);
    assert.equal(v.label,q.label);
    assert.equal(v.setup,E.givens(id,n));
    if(id==='fluid'&&n===7)assert.match(v.setup,/1,000 kg\/m³.*10 m\/s²/);
    for(const raw of [String(q.answer),String(q.answer).replace('.',','),q.answer.toLocaleString('en-US')]){
      assert.ok(lib.check(v,D.logic.readNumber(raw,x=>lib.check(v,x))));
    }
    assert.equal(lib.check(v,q.answer+.01),false);
    const retry=lib.make(key);
    assert.notEqual(retry.prompt,v.prompt);
    assert.notEqual(retry.target,v.target);
    count++;
  }
  const pool=D.logic.pool(id,{solved:['v1','v2','v3','v4','v4','v19','q01']},lib,null,1);
  assert.equal(D.logic.pick(pool,3).length,3);
  assert.equal(R.logic.choose(pool).length,4);
  const mixed=R.logic.choose([...pool,{realm:'stats',id:'q01',key:'stats:q01',stale:60,misses:0}]);
  assert.equal(new Set(mixed.map(x=>x.key)).size,5);
  assert.equal(w.VGSave.realm(id),null,'review draws alone never save a mission');
}
assert.equal(count,198);

// Start both cards with only voyage solves. Check actual lengths and daily
// rewards, including a miss and fresh retry, then verify no campaign drift.
for(const id of Object.keys(w.MCVoyages)){
  const {VGDaily:daily,VGRun:run,MCVoyage:v,VGSave:save,VGCollection:collection}=page();
  for(let n=0;n<4;n++)v.complete(id,n,true);
  v.assist(id,4);v.setRetry(id,4,3);v.setPractice(id,0,2);
  collection.settle();
  const before=JSON.stringify(save.realm(id)),initial=collection.dust();
  let question;
  const draw=v.draw;
  v.draw=(...args)=>question=draw(...args);
  for(const card of [daily,run]){
    const host=node('div'),size=card===daily?3:4;
    card.mount(host,{embedded:true,scope:'home'});
    assert.equal(card===daily?card.state().problems:card.state().max,size);
    function check(answer){
      host.walk().find(c=>c.tag==='input').value=String(answer);
      host.button('Check').click();
    }
    function solve(){
      card.start();
      for(let i=1;i<=size;i++){
        assert.ok(host.textContent.includes('Problem '+i+' of '+size),id+' '+host.textContent);
        if(card===daily&&i===1){
          const last=question;
          check(last.answer+1);
          host.button('Try new numbers').click();
          assert.notEqual(question.answer,last.answer);
        }
        check(question.answer);
        assert.ok(host.textContent.includes('Correct.'));
        host.button(i<size?'Next problem':card===daily?'Finish':'See how it went').click();
      }
    }
    solve();
    if(card===daily){
      assert.equal(collection.dust(),initial+15);
      assert.equal(card.state().status.state,'done');
      card.start();
      assert.equal(collection.dust(),initial+15);
    }else{
      assert.equal(collection.dust(),initial+25);
      solve();
      assert.equal(collection.dust(),initial+25);
    }
    assert.equal(JSON.stringify(save.realm(id)),before,'review cannot replace a pending voyage draw');
  }
}
console.log('PASS 198 voyage review models, 11 voyage-only Daily reviews and Quick runs, mixed pool, retries and one-time rewards');
