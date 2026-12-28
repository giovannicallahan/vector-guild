/* In-memory replay of pre-wording journals and the current player. No Git or browser required. */
'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),vm=require('node:vm');
const {P}=require('./statistics-load.cjs');
const {events}=require('./statistics-progress.test.js')({quiet:true,fail:true,before:'convergence'});
const historic=events.map(({wording,...action})=>action);
const predictions=historic.flatMap((e,i)=>e.id==='mcmc'&&e.type==='predict'?[i]:[]);
const raw=list=>JSON.stringify({v:1,revision:1,events:list});
const script=name=>fs.readFileSync(require.resolve('../../game/stem/statistics/'+name+'.js'),'utf8');
function player(list){
  let journal=raw(list);
  const handlers={},root={querySelector:()=>null,addEventListener:(k,f)=>{handlers[k]=f}};
  const w={addEventListener(){},removeEventListener(){},StatisticsAtlas,StatLessons,StatLabs,StatProgress:P,StatLessonSources,StatPractical,StatPracticalRetry,
    MiraLab:{esc:String},StatPlots:{render:()=>''},location:{hash:'#city/mcmc'},
    localStorage:{getItem:()=>journal,setItem:(key,value)=>{assert.equal(key,P.KEY);journal=value}}};
  w.window=w;
  vm.runInNewContext(script('practical')+'\n'+script('ui'),w);
  const api=w.StatisticsPlanet;
  assert.equal(api.db.issue(),'');
  api.mount(root,'city','mcmc',issue=>assert.equal(issue,''));
  const click=dataset=>handlers.click({target:{closest:q=>q==='[data-s]'?{dataset}:null}});
  return {api,click,html:()=>root.innerHTML,saved:()=>JSON.parse(journal).events};
}
test('Historical claims, corrections and two-file evidence retain their original meaning',()=>{
  const {api,saved}=player(historic),book=api.notebook();
  assert.deepEqual(saved(),historic);
  const page=api.db.state().pages.mcmc;
  assert.equal(page.earned,true);
  assert.deepEqual(page.evidence.filter(e=>e.case>=2).map(e=>[e.case,e.wording,e.correct]),[[2,1,false],[2,1,true],[3,1,true]]);
  for(const text of ['What is the acceptance rule?','Reject values above one.','Accept the move with certainty.',
    'File A · The previous state again · File B · The probability is capped at one.','Eight within-operator differences']){
    assert.ok(book.includes(text),text);
  }
  assert.ok(!book.includes('Both directions have equal proposal density.'));
  const previous=P.config('mcmc',4,1),fresh=P.config('mcmc',4);
  assert.match(previous.scene,/File A .*What is the acceptance rule\?.*File B/);
  assert.match(fresh.scene,/File A .*Which proposal assumption.*File B/);
  assert.equal(previous.choices[0],'Accept the move with certainty.');
  assert.equal(fresh.choices[0],'Both directions have equal proposal density.');
  assert.deepEqual(previous.numeric,fresh.numeric);
});
test('An interrupted older case resumes with its original options, then the next prediction uses current wording',()=>{
  const old=player(historic.slice(0,predictions[2]+3));
  assert.ok(old.html().includes('Accept the move with certainty.'));
  const next=player(historic.slice(0,predictions[3]));
  next.click({s:'predict',value:'unsure'});
  assert.equal(next.saved().at(-1).wording,2);
  const resumed=player(next.saved());
  resumed.click({s:'set',index:'0',value:'1'});
  assert.equal(next.saved().at(-1).edition,3);
  assert.ok(resumed.html().includes('What happens on this Metropolis step?'));
  assert.ok(!resumed.html().includes('File B ·'));
  assert.ok(resumed.html().includes(P.config('mcmc',3,2,3).scene));
  assert.ok(resumed.api.notebook().includes('Accept the move with certainty.'));
});
test('Fresh MCMC assessment hides the solution until a correct check',()=>{
  const fresh=player(historic.slice(0,predictions[2]));
  fresh.click({s:'predict',value:'unsure'});
  const current=player(fresh.saved());
  current.click({s:'set',index:'0',value:'1'});
  assert.ok(current.html().includes('Both directions have equal proposal density.'));
  assert.ok(!/certainty|probability is capped at one|verified-figure|always accepted/i.test(current.html()));
  const task=StatConstruction.get('mcmc',current.api.db.state().pages.mcmc.run);
  // Each proposed Metropolis move restarts at the stated initial weight.
  const weight=+task.prompt.match(/start at weight (\d+)/)[1];
  assert.equal(task.kind,'multi');
  for(const [index,item] of task.items.entries()){
    const [,w,u]=item.match(/weight (\d+), u = ([.\d]+)/);
    if(+u<Math.min(1,+w/weight))assert.ok(current.api.db.act({id:'mcmc',type:'craft',index}));
  }
  for(const [key,value] of Object.entries({claim:0,evidence:0,number:'1'}))assert.ok(current.api.db.act({id:'mcmc',type:'answer',key,value}));
  current.click({s:'check'});
  assert.ok(current.html().includes('min(1, 1.6) = 1'));
  assert.equal(current.api.db.state().pages.mcmc.evidence.at(-1).wording,2);
  assert.ok(player(current.saved()).api.notebook().includes('Both directions have equal proposal density.'));
});
