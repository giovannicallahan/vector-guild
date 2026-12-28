/* Local synthetic journals only. Use literal pre-fieldwork actions, independent
   scale and contrast expectations and a fictional final review fixture. */
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {P}=require('./statistics-load.cjs');
const tour=require('./statistics-progress.test.js');
const day=86400000;
const backup=(events,revision=events.length)=>JSON.stringify({v:1,revision,events});
function storage(raw=null){
  return {
    getItem(k){assert.equal(k,P.KEY);return raw},
    setItem(k,v){assert.equal(k,P.KEY);raw=v}
  };
}
const a=(type,fields={},id='scales')=>({id,type,...fields});
const answer=key=>a('answer',{key,value:0});
const oldRound=[a('predict',{value:'unsure'}),a('set',{index:0,value:1}),
  answer('claim'),answer('evidence'),a('check',{time:1000})];
const oldPass=[a('visit'),...oldRound,a('next'),...oldRound];
const start2=[a('predict',{value:'disagree',edition:2}),a('set',{index:0,value:1})];
const choices=[answer('claim'),answer('evidence')];
const craft=(index,value)=>a('craft',value===undefined?{index}:{index,value});
const guided=[...start2,craft(0,0),craft(1,1),craft(2,2),...choices,a('check')];
const transfer=[...start2,craft(0),craft(2),...choices,a('check')];
function apply(db,...events){
  for(const event of events)assert.ok(db.act(event),'Expected accepted '+JSON.stringify(event));
}
function refuse(db,...events){
  const raw=db.export(),state=db.state();
  for(const event of events)assert.equal(db.act(event),false,'Expected rejection '+JSON.stringify(event));
  assert.equal(db.export(),raw);
  assert.equal(db.state(),state);
}
function reload(store,db){
  const fresh=P.connect(store);
  assert.equal(fresh.issue(),'');
  assert.deepEqual(fresh.state(),db.state());
  assert.equal(fresh.export(),db.export());
  return fresh;
}
test('Historic no-edition pass, transfer in flight and edition 2 practice all survive reload',()=>{
  const store=storage(backup(oldPass)),db=P.connect(store);
  const p=db.state().pages.scales;
  assert.equal(p.earned,true);
  assert.deepEqual(p.evidence.map(e=>e.case),[0,1]);
  assert.equal(p.due,1000+day);
  assert.equal(store.getItem(P.KEY),backup(oldPass),'loading alone never rewrites the original');
  apply(db,a('practice'),...start2,...choices);
  refuse(db,a('check'));
  const fresh=reload(store,db);
  apply(fresh,craft(2),craft(0),a('check'));
  const after=reload(store,fresh).state().pages.scales;
  assert.equal(after.review,1);
  assert.equal(after.evidence.length,3);
  assert.equal(after.due,after.evidence.at(-1).at+3*day);
  assert.deepEqual(after.evidence.at(-1).work,[2,0]);
  assert.equal(Object.keys(fresh.state().pages).length,1);
  const partialStore=storage(backup(oldPass.slice(0,-1))),partial=P.connect(partialStore);
  apply(partial,a('check'));
  assert.equal(reload(partialStore,partial).state().pages.scales.earned,true);
});
test('Historic guided case can move into new transfer without bypassing required fieldwork',()=>{
  const store=storage(backup([a('visit'),...oldRound])),db=P.connect(store);
  apply(db,a('next'),...start2,...choices);
  refuse(db,a('check'),craft(-1),craft(0.25),craft(4));
  apply(db,craft(0),craft(0));
  refuse(db,a('check'));
  apply(db,craft(0),craft(1),a('check'));
  let page=db.state().pages.scales;
  assert.equal(page.run.wrong,'construction');
  assert.equal(page.earned,false);
  const fresh=reload(store,db);
  apply(fresh,craft(1),craft(2),a('check'));
  page=fresh.state().pages.scales;
  assert.equal(page.run.phase,'passed');
  assert.equal(page.earned,false,'corrected transfer is assisted');
  assert.deepEqual(page.evidence.map(e=>[e.correct,e.assisted]),[[true,false],[false,false],[true,true]]);
  assert.deepEqual(page.evidence[1].work,[0,1],'earlier evidence stays unchanged');
  apply(fresh,a('next'),...transfer);
  assert.equal(reload(store,fresh).state().pages.scales.earned,true);
});
test('Sparse classification, reset, assistance and duplicate check preserve evidence',()=>{
  const store=storage(),db=P.connect(store);
  apply(db,start2[0]);refuse(db,craft(0,0));
  apply(db,start2[1],craft(2,2),...choices);
  const fresh=reload(store,db);
  refuse(fresh,a('check'),craft(1,3),craft(0,'0'),craft(2,2));
  apply(fresh,craft(0,0),craft(1,1),a('reset'),start2[1],...choices);
  refuse(fresh,a('check'));
  apply(fresh,craft(0,0),craft(1,1),craft(2,2),a('check'));
  refuse(fresh,a('check'));
  apply(fresh,a('next'),...start2,a('hint'),a('reset'),start2[1],...transfer.slice(2));
  assert.equal(fresh.state().pages.scales.earned,false);
  apply(fresh,a('next'),...transfer);
  refuse(fresh,a('check'),a('next'),craft(2));
  assert.deepEqual(reload(store,fresh).state().pages.scales.evidence.map(e=>e.assisted),[false,true,false]);
});
test('Malformed, stale and interrupted storage cannot silently overwrite known-good records',()=>{
  const store=storage(backup(oldPass)),db=P.connect(store),stale=P.connect(store);
  const original=db.export();
  for(const raw of ['{',backup([...guided,a('next'),...start2,...choices,a('check')]),
    backup([...oldPass,a('check')]),backup([...oldPass,a('award')]),backup(oldPass,-1)]){
    assert.equal(db.restore(raw),false);
    assert.equal(db.export(),original);
    assert.equal(store.getItem(P.KEY),original);
  }
  apply(db,a('practice'));
  refuse(stale,a('practice'));
  assert.equal(stale.restore(original),false);
  assert.equal(store.getItem(P.KEY),db.export());
  const damaged=storage('{"v":'),locked=P.connect(damaged);
  refuse(locked,a('visit'));
  assert.equal(locked.export(),'{"v":');
  assert.equal(damaged.getItem(P.KEY),'{"v":');
  assert.equal(locked.restore(original),true);
  assert.equal(locked.restore(original),true);
  assert.equal(reload(damaged,locked).state().pages.scales.evidence.length,2);
  const blocked=storage(original);
  blocked.setItem=()=>{throw Error('synthetic write interruption')};
  const volatile=P.connect(blocked);
  apply(volatile,a('practice'));
  assert.match(volatile.issue(),/memory/i);
  assert.equal(blocked.getItem(P.KEY),original);
  assert.deepEqual(P.replay(JSON.parse(volatile.export())),volatile.state());
});
test('Unknown explicit editions cannot be interpreted as pre-fieldwork records',()=>{
  const store=storage(backup(oldPass)),db=P.connect(store);
  for(const edition of [null,'2',false,0,35]){
    const events=oldPass.map(e=>e.type==='predict'?{...e,edition}:e);
    assert.equal(db.restore(backup(events)),false);
  }
  assert.equal(store.getItem(P.KEY),backup(oldPass));
});
test('An edition 2 guided case cannot drop the practical by downgrading its transfer',()=>{
  const events=[...guided,a('next')],store=storage(backup(events)),db=P.connect(store);
  for(const prediction of [oldRound[0],{...oldRound[0],edition:1}]){
    refuse(db,prediction);
    assert.equal(db.restore(backup([...events,prediction,...oldRound.slice(1)])),false);
    assert.equal(db.state().pages.scales.earned,false);
    assert.equal(store.getItem(P.KEY),backup(events));
  }
  apply(db,...transfer);
  assert.equal(reload(store,db).state().pages.scales.earned,true);
});
test('A maximum revision can never leave an unreadable new save',()=>{
  const raw=backup(oldPass,Number.MAX_SAFE_INTEGER),store=storage(raw),db=P.connect(store);
  const stale=P.connect(store);
  apply(db,a('practice'));
  assert.equal(JSON.parse(store.getItem(P.KEY)).revision,1);
  refuse(stale,a('practice'));
  reload(store,db);
});

// Only reuse a route fixture to reach a locked destination. None of the
// decisions, work or review values below are derived from the app answer keys.
let prefix;
function portfolio(){
  prefix??=tour({quiet:true,before:'capital15'}).events;
  const store=storage(backup(prefix)),db=P.connect(store);
  const cap=event=>({...event,id:'capital15'});
  apply(db,...[a('visit'),...start2,craft(2,'30'),craft(0,'40'),...choices].map(cap));
  refuse(db,cap(a('check')));
  // Incomplete exponents must remain ungradable. A complete one has
  // the same meaning as the equivalent decimal throughout the notebook.
  apply(db,cap(craft(1,'7e')));
  refuse(db,cap(a('check')),cap(craft(1,'1'.repeat(33))));
  apply(db,cap(craft(1,'7e1')));
  assert.equal(StatConstruction.score('capital15',db.state().pages.capital15.run),'correct');
  assert.deepEqual(P.replay(JSON.parse(db.export())),db.state());
  apply(db,...[craft(1,'70'),a('check'),a('next'),...start2,
    craft(0),craft(2),craft(1),...choices,a('check')].map(cap));
  assert.equal(db.state().pages.capital15.run.phase,'portfolio');
  assert.equal(P.earned(db.state(),'capital15'),false);
  return {store,db};
}
const project=value=>({type:'project',value});
const edits=values=>Object.entries(values).map(([key,value])=>project({type:'edit',key,value}));
const advance=project({type:'advance'});
test('Returning a protocol field to its earlier value cannot lock the journal, including historic compacted logs',()=>{
  const {store,db}=portfolio();
  apply(db,...edits({target:'both',unit:'person'}));
  const historical=JSON.parse(db.export()).events;
  historical.push(...edits({target:'both'}));
  apply(db,...edits({target:'time'}),...edits({target:'both'}));
  assert.equal(JSON.parse(db.export()).events.length,historical.length-1);
  assert.deepEqual(reload(store,db).state().project.values,{target:'both',unit:'person'});
  const historicStore=storage(backup(historical)),historic=P.connect(historicStore);
  assert.equal(historic.issue(),'');
  assert.deepEqual(historic.state(),db.state());
  assert.equal(historic.restore(backup(historical)),true);
  assert.deepEqual(reload(historicStore,historic).state(),db.state());
  assert.equal(historic.restore(backup([...historical,...edits({estimate:'5'})])),false);
});
test('Synthetic final defense requires a fresh independent review after revision and remains earned in practice',()=>{
  const {store,db}=portfolio();
  apply(db,...edits({target:'both',unit:'person',exclude:'declared',sign:'unsure'}),advance,
    ...[1,2,3].map(index=>project({type:'view',index})),
    ...edits({timeMethod:'within',binaryMethod:'logit',contrast:'31.26',threshold:'below',rival:'order',fresh:'spans',check:'different'}),advance,
    ...edits({source:'simulation',seed:'7301',method:'paired',question:'How does station response change in ms?',
      rule:'Use complete station pairs with valid time fields.',plan:'Average the B minus A difference per station.'}),advance,
    ...edits({audit:'18 unique paired stations.',estimate:'-11.167',scope:'bounded',figure:'second',
      analysis:'B responded sooner on average in these simulations.',limits:'Check order effects.',recipe:'Use seed 7301 and average B minus A.'}),advance,
    ...edits({response:'Separate the AB and BA station groups and check their signs.'}),advance);
  const pending=reload(store,db),ref=()=>StatProject.reference(pending.state().project);
  const mock={reference:ref(),reviewer:'Synthetic regression fixture',independent:true,critiqueAccepted:true,
    scores:[2,2,2,2,2,2],evidence:['Target','Pairing','Delta','Order checks','Seed','Group comparison'],comment:'Synthetic test fixture only.'};
  const review=extra=>project({type:'review',review:{...mock,...extra}});
  refuse(pending,review({independent:false}),review({scores:[3,3]}),review({reference:'stale'}));
  apply(pending,review({scores:[2,2,2,1,2,2]}));
  assert.equal(pending.state().project.status,'report');
  refuse(pending,advance,review({}));
  apply(pending,...edits({limits:'Order can reverse the sign. Report leave-one-out sensitivity for each station.'}),advance,advance);
  const current=ref();
  assert.notEqual(current,mock.reference);
  refuse(pending,review({}));
  assert.equal(P.ranks(pending.state()).title,'Master');
  assert.equal(P.earned(pending.state(),'capital15'),false);
  apply(pending,review({reference:current}));
  refuse(pending,review({reference:current}),advance);
  const defended=reload(store,pending);
  assert.equal(P.ranks(defended.state()).title,'Scholar');
  assert.equal(defended.state().project.reviews.length,2);
  assert.equal(defended.state().project.reviews[0].submission.limits,'Check order effects.');
  const due=defended.state().pages.capital15.due;
  apply(defended,...[a('practice'),...start2,a('hint'),craft(0),craft(1),craft(2),...choices,a('check')].map(e=>({...e,id:'capital15'})));
  const final=reload(store,defended).state();
  assert.equal(final.pages.capital15.due,due);
  assert.equal(final.pages.capital15.review,0);
  assert.equal(P.ranks(final).title,'Scholar');
  assert.equal(final.project.reviews.length,2);
});
