/* Exercise the real voyage form, buttons, seeded draws and v2 save across page lifetimes. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const programs=['save-store','gen-core','voyages/applied','voyages/science','voyages','hacks','voyage']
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
function page(localStorage,sessionStorage=storage()){
  const main=node('main');
  const document={documentElement:node('html'),createElement:node,querySelector:q=>q==='#content'?main:node(q)};
  const window={localStorage,sessionStorage,VG_SEED:1,scrollTo(){},addEventListener(){}};
  const context=vm.createContext({window,document,URLSearchParams,location:{search:'?realm=geometry'},
    history:{replaceState(){},pushState(){}}});
  for(const script of programs)script.runInContext(context);
  const byTag=t=>main.querySelector(t);
  const open=slot=>main.walk().find(el=>el.dataset.slot===slot).onclick();
  const click=text=>main.walk().find(el=>el.tag==='button'&&el.textContent===text&&!el.hidden).onclick();
  const task=()=>{
    const {slot,roll}=byTag('form').dataset;
    const current=window.MCVoyage.draw('geometry',slot,roll);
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
  return {open,click,task,submit,reveal,save:window.VGSave,progress:()=>window.VGSave.realm('geometry')};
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
  assert.deepEqual(p.save.exportAll(),before);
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
console.log('PASS voyage solution retries, stale tabs, backup restore, practice and storage failures');
