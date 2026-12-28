/* Run with node qa/stem/inference.test.js from the repository root.
   Fixed expected readings come from hand enumeration or R stats, independent
   of the JavaScript kernel. All save-state tests operate on in-memory objects. */
'use strict';
const assert=require('node:assert/strict');
globalThis.StatisticsTools=require('../../game/genesis/experiments/statistics-tools.js');
const A=globalThis.StatisticsAtlas=require('../../game/stem/statistics/atlas.js');
for(const name of ['lessons','labs','inference','inference-labs','progress'])require('../../game/stem/statistics/'+name+'.js');
const C=StatLessons.catalog,L=StatLabs.labs,P=StatProgress;
const countries=A.countries.slice(4,9);
const skills=countries.flatMap(c=>[...c.cities.map(x=>x.id),'capital'+c.id]);
assert.equal(skills.length,40);
assert.equal(new Set(skills).size,skills.length);
const lab=id=>L[C[id].lab];
const get=(id,...indices)=>lab(id).observe(lab(id).fields.map((_,i)=>indices[i]??0),0,C[id].cases[0]);
const cases=new Set(),sources=new Set(),plots=new Set(),labs=new Set();
const total=a=>a.reduce((s,v)=>s+v,0);
const close=(x,y,tol=1e-9)=>assert.ok(Math.abs(x-y)<=tol,x+' expected '+y);
let settings=0,numQuestions=0;
function inspect(o){
  assert(o.title&&o.note&&o.rows.length&&o.headers.length);
  for(const r of o.rows){
    assert.equal(r.length,o.headers.length,o.title);
    for(const x of r)assert(typeof x==='string'?x.length>0:Number.isFinite(x),o.title);
  }
  assert(!/NaN|undefined|Infinity/.test(JSON.stringify(o)),o.title);
  const p=o.plot;plots.add(p.kind);
  if(p.kind==='bar'){
    assert.equal(p.labels.length,p.values.length);
    assert(p.values.every(Number.isFinite)&&p.unit);
  }else if(p.kind==='line'){
    assert.equal(p.x.length,p.y.length);
    assert([...p.x,...p.y].every(Number.isFinite)&&p.xLabel&&p.yLabel);
    assert(p.x.every((x,i)=>i===0||x>p.x[i-1]));
  }else if(p.kind==='interval'){
    assert.equal(p.labels.length,p.values.length);assert(Number.isFinite(p.target));
    assert.deepEqual(o.rows.map(r=>r.slice(1)),p.values);
    for(const [l,x,h] of p.values)assert(l<=x&&x<=h);
  }else if(p.kind==='tree'){
    assert.equal(total(p.nodes.map(r=>r.count)),p.n);
    p.nodes.forEach((r,i)=>{
      assert.equal(total(r.children.map(c=>c.count)),r.count);
      assert.deepEqual(r.children.map(c=>c.count),o.rows[i].slice(1,3));
    });
  }else{
    assert.equal(p.kind,'histogram');assert.equal(p.values.length+1,p.edges.length);
    assert.deepEqual(p.values,o.rows.map(r=>r[1]));
    assert([200,1600].includes(total(p.values)));
  }
}
// Expected quantities are taken directly from the conditions in each scene.
// Zero-based case index defaults to the introductory scene.
const targets={
  events:100*2/4,complement:100-18,addition:42+35-17,conditional:100*5/20,counting:6*5/2,
  bayes:100*9/(9+99),capital05:9+99,'capital05.1':100*180/(180+80),
  expectation:10/5,binomial:100*4/16,poisson:6/3,normal:(120-100)/10,'simulation.1':100*47/500,
  sampling:2400/12,capital06:10*.02,'parameters.1':100*34/40,estbias:52-50,se:15/5,intervals:(26-18)/2,
  coverage:96,precision:25*4,capital07:100*474/500,randomization:100*2/6,'effects.1':(24-20)/8,power:100-90,
  multiplicity:.05/10,capital08:.02*8,'independent.1':(26-20)/3,paired:16/2,'paired.1':(2+1+6)/3,
  categorical:60*30/100,'anova.1':28-4,factorial:8-2,repeated:40/4,capital09:7-1
};
for(const id of skills){
  const c=C[id],l=lab(id);
  assert(c&&l&&c.id===id&&c.version===1);
  assert(!labs.has(c.lab));labs.add(c.lab);
  for(const text of [c.objective,c.teach,c.worked,c.limit,c.cases[0].prediction])assert(text.length>20,id);
  assert(c.refs.length);
  c.refs.forEach(s=>{sources.add(s);assert(/^https:\/\//.test(StatLessonSources[s]),s)});
  assert(c.cases.length>=3);
  c.cases.forEach((q,i)=>{
    assert(!cases.has(q.scene));cases.add(q.scene);
    assert.equal(q.choices.length,3);assert.equal(q.reasons.length,3);
    assert(q.feedback.claim&&q.feedback.evidence);
    const key=i?id+'.'+i:id,target=targets[key],answer={claim:0,evidence:0};
    if(q.numeric){
      assert(Number.isFinite(target),key);numQuestions++;
      close(q.numeric.answer,target);assert(q.numeric.label&&q.numeric.unit&&q.feedback.number);
      answer.number=q.numeric.unit==='%'?target.toFixed(1):String(target);
      for(const invalid of ['','NaN','Infinity','1 / 2','0x12','1 2','-',String(target)+'%']){
        assert.equal(P.check(q,{...answer,number:invalid}),'partial',key);
      }
      assert.equal(P.check(q,{...answer,number:String(target+1)}),'number',key);
    }else assert.equal(target,undefined,key);
    assert.equal(P.check(q,{claim:0}),'partial');assert.equal(P.check(q,answer),'correct',key);
    for(let wrong=1;wrong<3;wrong++){
      assert.equal(P.check(q,{...answer,claim:wrong}),'claim',key);
      assert.equal(P.check(q,{...answer,evidence:wrong}),'evidence',key);
    }
  });
  const combinations=l.fields.reduce((a,f)=>{
    assert(f.name&&f.options.length>=2);assert.equal(new Set(f.options).size,f.options.length);
    return a.flatMap(row=>f.options.map((_,i)=>[...row,i]));
  },[[]]);
  for(const indices of combinations){
    const o=get(id,...indices);inspect(o);assert.deepEqual(get(id,...indices),o);
    assert.deepEqual(l.observe(indices,2,c.cases[2]),o);
    settings++;
  }
  // Every control must actually alter at least one observation.
  l.fields.forEach((f,j)=>{
    const changed=l.fields.map((_,i)=>i===j?1:0);
    assert.notDeepEqual(get(id),get(id,...changed),id+' / '+f.name);
  });
}
assert.equal(numQuestions,Object.keys(targets).length);
assert.equal(plots.size,5);
console.log('ok',skills.length,'units,',cases.size,'scenes,',numQuestions,'independent numeric targets,',sources.size,'references,',settings,'lab settings');

// Independent numerical and semantic checks on observations in every building.
assert.deepEqual(get('events',0,1).plot.values,[64,16,16,4]);
assert.deepEqual(get('complement',0,0).plot.values,[64,32,4]);
assert.deepEqual(get('addition').rows,[['Blue',17,25,42],['No blue',18,40,58]]);
assert.match(get('conditional',2).note,/8 selected flights, 5 traveled in fog \(62.5%\)/);
assert.deepEqual(get('independence').plot.values,[20,20]);
assert.deepEqual(get('counting',1,1).plot.values,[20,120,216]);
assert.deepEqual(get('bayes').rows,[['Fault',90,10,100],['Sound',990,8910,9900]]);
assert.match(get('capital05',1,0).note,/2600 alarms, 1800 are real \(69.23%\)/);
assert.deepEqual(get('random').plot.values,[25,50,25]);
assert.deepEqual(get('expectation',0,1).plot.values,[1.25,-2.25]);
assert.deepEqual(get('binomial').plot.values,[6.25,25,37.5,25,6.25]);
close(get('poisson').plot.values[0],100*Math.exp(-1/3),.00001);
close(get('normal').rows[5][1],84.1344746069,.0001); // R pnorm(55,50,5)
assert.equal(get('simulation').rows[4][3],3);
assert.match(get('sampling',1).note,/theoretical SE = 1.414 s/);
assert.match(get('clt',2).note,/theoretical SE = 0.3 s/);
assert.deepEqual(get('capital06').rows[0],['≤ 0',81.7073,75.0997,-6.6076]); // R pbinom and pnorm
assert.deepEqual(get('parameters').rows,[['Archive',272,70.9],['Slice',12,71.33]]);
assert.equal(get('parameters',1).rows[1][2],68.17);
assert.match(get('estbias',1).note,/Bias = 2 g/);
assert.deepEqual(get('se',1,1).plot.values.slice(0,2),[12,3]);
assert.deepEqual(get('intervals').plot.values[0],[18.104,20,21.896]); // R t.test
assert.deepEqual(get('intervals',1).plot.values[0],[0,0,.242]);
assert(get('coverage',0,2).rows.every((row,i)=>row[1]<get('coverage',0,1).rows[i][1]));
assert.deepEqual(get('precision').rows.map(r=>r[1]),[25,97,385]);
assert(get('capital07',2,1).rows[2][2]<get('capital07',0,1).rows[2][2]);
assert.deepEqual(get('hypotheses').plot.values,[4.55,2.28,97.72]);
assert.deepEqual(get('randomization').plot.values,[1,1,2,1,1]);
assert.match(get('randomization').note,/2 of 6/);
assert.equal(get('pvalues',1).rows[6][1],4.55003);
assert.deepEqual(get('effects').plot.values,[[1.02,2,2.98]]);
assert.deepEqual(get('errors').rows,[['No drift',5,95],['Drift',17.01,82.99]]);
assert.deepEqual(get('power').plot.y,[6.61,8.24,11.57,18.38,31.97,55.89,84.65]); // R pnorm
assert.deepEqual(get('multiplicity',2,1).rows.map(r=>+r[2]),[.048,.085,.092,.72,.78,.85]); // R p.adjust
assert.deepEqual(get('multiplicity',3,1).rows.map(r=>+r[2]),[.046,.046,.046,.36,.468,.85]);
assert.equal(get('capital08',1).rows[1][1],'0.364'); // 8 times 0.0455002639
assert.deepEqual(get('independent').plot.values,[[-.306,2,4.306]]); // R t.test
assert.match(get('paired').note,/t = 2.092, df = 4/); // R t.test(paired=TRUE)
assert.match(get('categorical',1).note,/χ² = 12.5.*0.00041/); // R chisq.test(correct=FALSE)
assert.match(get('categorical',2).note,/exact test/);
assert.deepEqual(get('anova',1).plot.values,[20,2.5]);
assert.deepEqual(get('factorial',2).plot.values,[4,-4]);
assert.match(get('repeated').note,/51.43/); // R aov(y~cond+Error(id\/cond))
assert.deepEqual(get('alternatives',2).plot.values,[30.333,10.5]);
assert.match(get('capital09',0,1).note,/F\(1, 16\) = 18/);
assert.match(get('capital09',1,1).note,/t\(4\) = 8.485/);
assert.match(get('capital09',2,1).note,/zero residual df/);
console.log('ok independent fixtures in each city and capital');

// A synthetic cleared border isolates 05–09 from unrelated lesson imports.
let state=P.blank();
assert(!P.open(state,'events'));
state.pages.capital04={earned:true};
let actions=0;
function act(id,type,fields={}){
  const next=P.reduce(state,{id,type,...fields,time:1000+actions});
  assert.notEqual(next,state,id+' '+type);actions++;state=next;
}
function solve(id,i,help){
  const q=C[id].cases[i];
  act(id,'predict',{value:'unsure'});
  const before=P.page(state,id).run;
  assert(!P.labReady(id,before));
  act(id,'set',{index:0,value:1});act(id,'pin');
  assert.deepEqual(P.page(state,id).run.lab.pin,P.page(state,id).run.lab.values);
  if(help)act(id,'hint');
  act(id,'answer',{key:'claim',value:0});act(id,'answer',{key:'evidence',value:0});
  if(q.numeric)act(id,'answer',{key:'number',value:String(targets[i?id+'.'+i:id])});
  act(id,'check');
}
for(const c of countries){
  const capital='capital'+c.id;
  assert(!P.open(state,capital));
  for(const id of [...c.cities.map(t=>t.id),capital]){
    assert(P.open(state,id),id);
    act(id,'visit');solve(id,0,true);assert(!P.earned(state,id));
    act(id,'next');solve(id,1,true);assert(!P.earned(state,id));
    act(id,'next');solve(id,2,false);assert(P.earned(state,id));
    assert.equal(P.page(state,id).evidence.length,3);
    assert.equal(P.page(state,id).evidence[2].assisted,false);
  }
  assert(P.done(state,c.id));
}
console.log('ok',actions,'accepted actions across all five country gates, guided retries and independent transfers');
