/* Run with node qa/stem/advanced.test.js. No browser, network or storage. */
'use strict';
const assert=require('node:assert/strict');
const A=global.StatisticsAtlas=require('../../game/stem/statistics/atlas.js');
global.StatisticsTools=require('../../game/genesis/experiments/statistics-tools.js');
for (const name of ['lessons','labs','advanced','advanced-labs','progress'])
  require('../../game/stem/statistics/'+name+'.js');
const C=StatLessons.catalog,L=StatLabs.labs,P=StatProgress;
const list=A.countries.slice(9,14).flatMap(c=>[...c.cities.map(x=>x.id),'capital'+c.id]);
assert.deepEqual(Object.keys(C).sort(),list.slice().sort());
const near=(a,b,epsilon=.000051)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=epsilon,a+' vs '+b);
const settings=fields=>fields.reduce((xs,f)=>xs.flatMap(x=>f.options.map((_,i)=>x.concat(i))),[[]]);
const view=(id,...values)=>L[id].observe(values);
const notes=(id,...v)=>view(id,...v).note;
// Independently evaluated with sums, odds ratios, binomial moments and
// R 4.6.0 on the fixed cases. See docs/stem/advanced.md for conventions.
const numeric={
  linear0:1+2*4,multiple0:3,residuals2:14-10,interaction0:4-2,logistic0:(3/1)/(1/3),capital100:(1+1)/2,
  matrix0:4-2,matrixcov0:4/(4-1),pca0:100*1.8/2,factor0:1-.8**2,capital110:280/3,
  prior1:2/10,posterior0:5/8,credible0:(100-80)/2,prediction0:(2*3)/(4*5),capital121:32/48,
  permutation0:2/20,permutation2:1/1000,mcerror0:.5/20,mcmc2:1,capital130:Math.sqrt(.16/100),
  hierarchy0:(2+6+10)/3,mixed0:3/4,pooling0:10+(15-10)/(1+4),comparison0:2-.8,
  missing0:50/6,robustness1:5,capital140:1.8257418583505538
};
const labels=new Set(),assessments=[];
let states=0,measures=0;
for(const id of list){
  const spec=C[id],lab=L[spec.lab];
  assert.ok(lab && lab.fields.length>0,id);
  assert.ok(spec.teach && spec.worked && spec.limit && spec.cases[0].prediction);
  for(const ref of spec.refs) assert.match(StatLessonSources[ref],/^https:\/\//);
  assert.equal(spec.cases.length,3);
  const outputs=new Set();
  for(const v of settings(lab.fields)){
    const out=lab.observe(v,0,spec.cases[0]);
    assert.deepEqual(lab.observe(v,0,spec.cases[0]),out,'Nondeterministic '+id);
    assert.ok(out.rows.length && out.title && out.note);
    for(const row of out.rows){
      assert.equal(out.headers.length,row.length,id);
      for(const value of row)assert.ok(Number.isFinite(value)||typeof value==='string'&&value.length,id);
    }
    if(out.plot){
      const p=out.plot;
      assert.ok(['interval','line','scatter','bar','histogram'].includes(p.kind));
      if(p.x){
        assert.equal(p.x.length,p.y.length);
        assert.equal(p.x.length,out.rows.length,id);
        assert.ok([...p.x,...p.y].every(Number.isFinite));
      } else {
        assert.ok(p.values.flat().every(Number.isFinite));
        assert.equal(p.values.length,out.rows.length,id);
        if (p.kind==='histogram') assert.equal(p.edges.length,p.values.length+1);
        else assert.equal(p.labels.length,p.values.length);
      }
    }
    outputs.add(JSON.stringify(out));states++;
  }
  assert.ok(outputs.size>=2,'Inert controls '+id);
  for(const [i,q] of spec.cases.entries()) {
    assert.equal(labels.has(q.scene),false,'Repeated prompt');labels.add(q.scene);
    const n=numeric[id+i],pair={claim:0,evidence:0};
    assert.equal(q.choices.length,3);assert.equal(q.reasons.length,3);
    assert.equal(P.check(q,{}),'partial');
    assert.equal(P.check(q,{claim:0}),'partial');
    assert.equal(n!==undefined,!!q.numeric,id+i);
    if(n!==undefined){
      measures++;
      near(q.numeric.answer,n,1e-10);
      assert.ok(q.numeric.unit && q.numeric.tolerance>0);
      const tol=q.numeric.tolerance;
      for(const sign of [-1,1]) {
        assert.equal(P.check(q,{...pair,number:String(n+sign*tol)}),'correct',id+i);
        assert.equal(P.check(q,{...pair,number:String(n+sign*tol*1.1)}),'number');
      }
      for(const bad of ['','NaN','Infinity','1e9','0%'])assert.notEqual(P.check(q,{...pair,number:bad}),'correct');
      pair.number=String(n);
    }
    assert.equal(P.check(q,pair),'correct');
    for(const wrong of [1,2]){
      assert.equal(P.check(q,{...pair,claim:wrong}),'claim');
      assert.equal(P.check(q,{...pair,evidence:wrong}),'evidence');
    }
    assessments.push([id,i]);
  }

  // Simulate prerequisites only in memory, never award or load any real save.
  let s=P.blank();
  for(const prerequisite of P.needs(s,id)) s.pages[prerequisite]={earned:true};
  assert.ok(P.open(s,id),'Unavailable '+id);
  const send=(type,props={})=>{s=P.reduce(s,{type,id,time:1000,...props})};
  const run=()=>s.pages[id].run;
  for(let i=0;i<3;i++){
    if(i)send('next');
    send('predict',{value:'unsure'});
    assert.equal(run().i,i);assert.equal(run().phase,'lab');
    assert.equal(P.labReady(id,run()),false);
    send('set',{index:0,value:1});send('pin');
    assert.ok(run().lab.pin);
    const pinned=run().lab.pin.slice();
    send('set',{index:0,value:0});assert.deepEqual(run().lab.pin,pinned);
    send('reset');assert.equal(run().lab.pin,null);assert.equal(P.labReady(id,run()),false);
    send('set',{index:0,value:1});
    if(i===1) send('hint');
    const value=numeric[id+i];
    if(value!==undefined)send('answer',{key:'number',value:String(value)});
    send('answer',{key:'claim',value:i===0?1:0});
    send('answer',{key:'evidence',value:0});send('check');
    if(i===0){
      assert.equal(run().wrong,'claim');
      send('answer',{key:'claim',value:0});send('check');
    }
    assert.equal(P.earned(s,id),i===2,'Assisted transfer should not earn mastery '+id);
    const prev=s;send('check');assert.strictEqual(s,prev,'Repeat grading');
  }
}
assert.equal(measures,Object.keys(numeric).length);

// Independently derived measurements and R reference values.
assert.match(notes('linear',0,0),/Slope 2 .*fit gives 9/);
assert.match(notes('multiple',1),/Minutes coefficient 3\. Booster coefficient 4/);
assert.match(notes('adjustment',0),/coefficient 1 /);assert.match(notes('adjustment',1),/coefficient -1 /);
assert.match(notes('interaction',1,1),/Slope 4 .*slope 2 /);
assert.match(notes('logistic',0),/2\.1972\. Odds ratio 9/);
assert.match(notes('logistic',2),/no finite/);
assert.match(notes('capital10',1,0),/absolute error 1 /);assert.match(notes('capital10',1,1),/absolute error 5 /);
assert.match(notes('validation',2,1),/absolute error 0 /);
assert.deepEqual(view('matrix',1).plot.values,[2,-4,0,4]);
near(view('matrixcov',0).rows[0][2],4/3);
near(view('matrixcov',1).rows[0][2],-4/3);
near(view('matrixcov',2).rows[0][2],.8);
assert.deepEqual(view('scaling',0).plot.values,view('scaling',2).plot.values);
assert.match(notes('pca',0),/90%/);assert.match(notes('pca',1),/50%/);
assert.deepEqual(view('factor',0).rows[0],['A',.8,.64,.36]);
assert.match(notes('factor',2),/positive uniqueness/);
assert.match(notes('manova',1),/0\.76.*11\.0833.*0\.0068/);
assert.match(notes('manova',2),/singular/);
assert.match(notes('capital11',1),/93\.3333%/);
assert.deepEqual(view('prior',0).plot.values[0],[.025,.5,.975]);
assert.deepEqual(view('prior',1).plot.values[0],[.2886,.5,.7114]);
near(view('likelihood',1).plot.y[6],4*.75**3*.25);
assert.deepEqual(view('posterior',1).plot.values[0],[.2904,.625,.901]);
assert.deepEqual(view('credible',1,1).plot.values[0],[.5017,.598,.6907]);
assert.deepEqual(view('prediction',0,0).plot.values,[.3,.4,.3]);
assert.deepEqual(view('prediction',1,0).plot.values,[.25,.5,.25]);
near(view('capital12',1,0).plot.values[0][1],2/3);
assert.match(notes('permutation',0),/2 of 20.*0\.1/);
assert.match(notes('mcerror',1,0),/0\.025/);
assert.match(notes('convergence',0),/Maximum 4\./);
assert.match(notes('convergence',2),/Maximum 1\.00/);
assert.match(notes('hierarchy',0),/estimate 7 /);
assert.match(notes('mixed',0),/2\.9439.*0\.8966/);
assert.deepEqual(view('pooling',0,0).rows.map(r=>r[3]),[11,12.5,14]);
assert.deepEqual(view('comparison',0).rows[0].slice(2),[16.4016,16.64]);
assert.deepEqual(view('comparison',1).rows[1].slice(2),[18.2405,18.5582]);
assert.match(notes('missing',2),/8\.3333/);assert.match(notes('robustness',0),/slope 4\.2143/i);
assert.match(notes('capital14',1),/1\.8257/);assert.match(notes('capital14',2),/1\.8257/);
const early=P.blank();early.pages.capital10={earned:true};
assert.ok(P.open(early,'matrix'));assert.ok(P.open(early,'prior'));
assert.ok(!P.open(early,'mcmc'));
early.pages.capital12={earned:true};assert.ok(P.open(early,'mcmc'));
assert.ok(!P.open(early,'mixed'));early.pages.capital13={earned:true};
assert.ok(P.open(early,'mixed'));assert.ok(!P.open(early,'capital14'));
console.log({lessons:list.length,states,cases:assessments.length,numeric:measures});
