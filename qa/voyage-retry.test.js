/* Exercise the real voyage form, buttons, seeded draws and v2 save across page lifetimes. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const programs=['save-store','realms/registry','collection/figures','collection/achievements',
  'finds','collection/core','gen-core','voyages/applied','voyages/science','voyages','hacks','voyage']
  .map(name=>new vm.Script(fs.readFileSync(require.resolve('../game/'+name+'.js'),'utf8'),{filename:name}));
function storage(){
  const values=new Map();
  return {
    getItem(k){return values.get(k)??null},
    setItem(k,v){if(this.full)throw Error('Quota exceeded');values.set(k,String(v))}
  };
}
function node(tag){
  return {
    tag,children:[],dataset:{},classList:{add(){}},style:{setProperty(){}},isConnected:true,
    append(...nodes){this.children.push(...nodes)},
    replaceChildren(...nodes){this.children=nodes},
    walk(){return [this,...this.children.flatMap(c=>c.walk())]},
    querySelector(name){return this.walk().find(n=>n.tag===name)},
    setAttribute(){},focus(){},select(){},blur(){},remove(){}
  };
}
function page(localStorage,sessionStorage=storage(),{id='geometry',seed=1,search='?realm='+id,figure}={}){
  const main=node('main');
  const document={documentElement:node('html'),createElement:node,querySelector:q=>q==='#content'?main:node(q)};
  const events={},stack=[],location={search};
  const history={
    replaceState(state,unused,url){this.state=state;location.search=url.slice(url.indexOf('?'))},
    pushState(...args){stack.push(this.state);this.replaceState(...args)},
    back(){this.state=stack.pop();events.popstate({state:this.state})}
  };
  let listen;
  const window={localStorage,sessionStorage,VG_SEED:seed,scrollTo(){},addEventListener(name,fn){events[name]=fn},
    MCMiraBriefing:{lesson(host,options){listen=options.onListen;return null}}};
  const context=vm.createContext({window,document,URLSearchParams,location,history});
  for(const script of programs.slice(0,-1))script.runInContext(context);
  if(figure)window.VGSave.putMeta({owned:{[figure]:1},equipped:figure});
  programs.at(-1).runInContext(context);
  const byTag=t=>main.querySelector(t);
  const open=slot=>main.walk().find(el=>el.dataset.slot===slot).onclick();
  const click=text=>main.walk().find(el=>el.tag==='button'&&el.textContent===text&&!el.hidden).onclick();
  const task=()=>{
    const {slot,roll}=byTag('form').dataset;
    const current=window.MCVoyage.draw(id,slot,roll);
    assert.equal(main.walk().find(el=>el.id==='question').textContent,current.prompt);
    return current;
  };
  function submit(value=task().answer){
    byTag('input').value=String(value);
    byTag('form').onsubmit({preventDefault(){}});
  }
  function reveal(){
    const problem=task(),xp=window.VGSave.totalXp();
    submit('');
    assert.equal(main.walk().find(el=>el.textContent==='See solution').hidden,true);
    submit(problem.answer+1);
    click('See solution');
    assert.ok(main.walk().some(el=>el.textContent===problem.solution));
    assert.equal(window.VGSave.totalXp(),xp);
    return problem.prompt;
  }
  function help(){const d=byTag('details');d.open=true;d.ontoggle()}
  return {open,click,task,submit,reveal,help,listen:()=>listen(),save:window.VGSave,progress:()=>window.VGSave.realm(id),
    slot:()=>byTag('form')?.dataset.slot,collection:window.VGCollection,location,back:window.VectorGuildBack,
    text:cls=>main.walk().find(x=>x.className===cls)?.textContent};
}

// The old question is in another tab. It must not pay for the answer just shown.
{
  const local=storage(),session=storage(),a=page(local,session),b=page(local);
  a.open(0);b.open(0);
  const previous=a.reveal();
  b.submit();
  assert.equal(b.save.totalXp(),0);
  const next=b.task().prompt;
  assert.notEqual(next,previous);
  const reload=page(local,session);
  reload.open(0);assert.equal(reload.task().prompt,next);
  const other=page(local);
  other.open(1);other.reveal();
  const fresh=page(local);
  fresh.open(2);fresh.submit();
  assert.deepEqual({...fresh.progress().retries},{v1:1,v2:1});
  const target=storage();
  assert.ok(page(target).save.importAny(fresh.save.exportAll()).ok);
  const restored=page(target);
  restored.open(0);assert.equal(restored.task().prompt,next);
  restored.submit();
  assert.equal(restored.save.totalXp(),20);
  assert.deepEqual(Array.from(restored.progress().clean),['v3']);
  assert.deepEqual({...restored.progress().retries},{v2:1});
  b.submit();reload.submit();
  assert.equal(a.save.totalXp(),20,'only the first solve pays');
  assert.deepEqual(Array.from(a.progress().clean),['v3']);
}

// Rolls 1 and 3 ask about a 30 cm lens. Advancing twice would skip the 38 cm lens.
{
  const p=page(storage());
  p.open(9);p.submit();
  const before=p.save.exportAll();
  p.click('Try new numbers');
  assert.match(p.reveal(),/30 cm/);
  p.click('Try new numbers');
  assert.match(p.task().prompt,/38 cm/);
  p.submit();
  const after=p.save.exportAll();
  assert.deepEqual({...after.realms.geometry.practice},{v10:2});
  delete after.realms.geometry.practice;
  assert.deepEqual(after,before);
}

// A reset must return to the original, star-eligible question even when the
// same page or tab still remembers the last practice question.
{
  const local=storage(),session=storage(),p=page(local,session);
  p.open(0);const first=p.task().prompt;p.submit();p.click('Try new numbers');
  assert.notEqual(p.task().prompt,first);
  p.save.reset('geometry');
  p.back();p.open(0);assert.equal(p.task().prompt,first);p.submit();
  assert.deepEqual([...p.progress().clean],['v1']);
  p.save.reset('geometry');
  const again=page(local,session);again.open(0);again.submit();
  assert.deepEqual([...again.progress().clean],['v1']);
}

// A rejected write must not let a missing or stale session value undo the next draw.
{
  const local=storage(),session=storage(),p=page(local,session);
  p.open(0);
  local.full=session.full=true;
  const previous=p.reveal();
  p.click('Try new numbers');
  assert.notEqual(p.task().prompt,previous);
  local.full=false;
  p.submit();
  assert.equal(p.save.totalXp(),10);
  assert.equal(p.progress().clean.length,0);
}
// No reveal is required for a miss or hint to affect first-try credit.
for(const action of [p=>p.submit(999999),p=>p.help(),p=>p.listen()]){
  for(const path of ['in place','reload','other tab','backup']){
    const local=storage(),p=page(local),other=page(local);
    p.open(1);other.open(1);
    const prompt=p.task().prompt;
    action(p);
    assert.deepEqual([...p.progress().assisted],['v2']);
    assert.equal(p.progress().retries,undefined);
    let q=p;
    if(path==='other tab')q=other;
    if(path==='reload')q=page(local,storage(),{search:p.location.search});
    if(path==='backup'){
      const restored=storage();
      assert.ok(page(restored).save.importAny(p.save.exportAll()).ok);
      q=page(restored);q.open(1);
    }
    assert.equal(q.task().prompt,prompt);
    q.submit();
    assert.equal(q.progress().xp,10);
    assert.equal(q.progress().clean.length,0,path+' must respect the first attempt');
    assert.equal(q.progress().assisted,undefined);
  }
}
{
  const local=storage(),p=page(local);
  p.open(0);p.submit('');p.submit('−');p.submit('1..3');
  assert.equal(p.progress(),null);
  p.submit();
  assert.deepEqual([...p.progress().clean],['v1']);
  p.click('Next mission →');p.submit(999999);
  assert.equal(p.save.reset('geometry'),true);
  const reset=page(local);reset.open(1);reset.submit();
  assert.deepEqual([...reset.progress().clean],['v2']);
}

// Choose a late stage with earlier gaps. Reload its pending question using a
// fresh page, then use Back to return to the map. Continue finds that stage.
{
  const local=storage(),p=page(local,storage(),{id:'fluid'});
  p.open(7);
  assert.equal(p.task().answer,460);
  assert.match(p.text('givens'),/1,000 kg\/m³.*10 m\/s²/);
  assert.deepEqual({...p.save.meta().resume},{realm:'fluid',mission:'v8'});
  p.reveal();p.click('Try new numbers');
  const retry=p.task();
  const q=page(local,storage(),{id:'fluid',search:p.location.search});
  assert.equal(q.slot(),7);assert.equal(q.task().prompt,retry.prompt);
  q.back();assert.equal(q.slot(),undefined);
  const cont=page(local,storage(),{id:'fluid',search:'?realm=fluid&resume=1'});
  assert.equal(cont.slot(),7);
  cont.submit();assert.equal(cont.save.meta().resume.mission,'v9');
  assert.equal(cont.progress().clean.length,0);
  const bad=page(storage(),storage(),{search:'?realm=geometry&mission=v19&resume=1'});
  assert.equal(bad.slot(),0);
  const direct=page(storage(),storage(),{search:'?realm=geometry&lesson=4'});
  assert.equal(direct.slot(),9);
}

// In every voyage, choosing a non-sequential mission and then reloading
// must keep its pending draw, even when the first mission is unfinished.
for(const id of ['geometry','risk','data','circuits','quantum','chem','astro','heat','fluid','photons','qubits']){
  for(let n=0;n<18;n++){
    const local=storage(),p=page(local,storage(),{id});
    p.open(n);p.reveal();p.click('Try new numbers');
    assert.equal(p.location.search,'?realm='+id+'&mission=v'+(n+1));
    const q=page(local,storage(),{id,search:p.location.search});
    assert.equal(q.slot(),n);
    assert.equal(q.task().prompt,p.task().prompt);
    q.back();assert.equal(q.slot(),undefined);
  }
}

// Collection effects happen on the first successful solve only.
{
  const local=storage(),p=page(local,storage(),{id:'data',figure:'banneker'});
  const before=p.collection.dust();
  p.open(0);p.submit();
  // Two 15-dust achievements plus 11 for the mission and 6 for its star.
  assert.equal(p.collection.dust()-before,47);
  assert.ok(p.save.meta().played.includes(p.collection.today()));
  const paid=p.collection.dust();
  for(let i=0;i<2;i++)assert.equal(p.collection.settle().length,0);
  p.click('Try new numbers');p.submit();
  assert.equal(p.collection.dust(),paid);
  const restored=storage();
  assert.ok(page(restored).save.importAny(p.save.exportAll()).ok);
  const q=page(restored,storage(),{id:'data'});
  q.open(0);q.submit();
  assert.equal(q.collection.dust(),paid);
}
for(const twice of [false,true]){
  const local=storage(),p=page(local,storage(),{figure:'wu'});
  p.open(0);p.submit('');p.submit('−');
  assert.ok(p.collection.secondLookAvailable('geometry','v1'));
  p.submit(99999);
  assert.equal(p.collection.secondLookAvailable('geometry','v1'),false);
  const q=page(local);q.open(0);
  if(twice)q.submit(99999);
  q.submit();
  assert.deepEqual([...q.progress().clean],twice?[]:['v1']);
  assert.deepEqual([...q.save.meta().looks.geometry],['v1']);
}
{
  const local=storage(),p=page(local);
  p.open(9);p.submit();p.click('Try new numbers');
  assert.match(p.task().prompt,/30 cm/);
  p.submit(1);p.click('See solution');
  const next=page(local);next.open(9);
  assert.match(next.task().prompt,/38 cm/);
  assert.equal(next.progress().xp,10);
}
for(const [id,seed,match,leak] of [
  ['circuits',24,/10110/,/10110/],['circuits',3,/00101/,/00101/],
  ['quantum',23,/−3\/10/,/−0\.3/],['quantum',46,/3\/10 right/,/0\.3 right/]
]){
  const p=page(storage(),storage(),{id,seed});
  p.open(seed===3?3:seed===46?12:0);
  assert.match(p.task().prompt,match);
  assert.doesNotMatch(p.text('example'),leak);
}
console.log('PASS voyage retries, attempts, resume, collection perks, examples, storage and backup restore');
