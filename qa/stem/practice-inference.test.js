/* Cross-check the practical tasks without importing any shared grading or
   statistics code. Run locally with node qa/stem/practice-inference.test.js. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require.resolve('../../game/stem/statistics/practice-inference.js'),'utf8');
const empty=vm.createContext({});
vm.runInContext(src,empty);
const sentinel={reserved:[1]};
const second=vm.createContext({StatPractical:sentinel});
vm.runInContext(src,second);
assert.equal(second.StatPractical,sentinel);
assert.deepEqual(sentinel.reserved,[1]);
const tasks=JSON.parse(JSON.stringify(empty.StatPractical));
const ids=['counting','capital05','binomial','capital06','coverage','capital07','multiplicity','capital08','paired','capital09'];
assert.deepEqual(Object.keys(tasks).sort(),[...ids].sort());
const titles=new Set(),questions=new Set(),totals={order:0,classify:0,multi:0,table:0};
for(const id of ids){
  const [a,b]=tasks[id];
  assert.equal(tasks[id].length,2,id);
  assert.notEqual(a.kind,b.kind,id);
  for(const t of [a,b]){
    assert(t.title&&!titles.has(t.title)&&t.title.length<60);titles.add(t.title);
    assert(t.prompt&&!questions.has(t.prompt)&&t.prompt.length<220);questions.add(t.prompt);
    assert(t.feedback.length>35&&t.feedback.length<250,t.title);
    assert(t.items.length>=3&&t.items.length<=5);
    assert.equal(new Set(t.items).size,t.items.length);
    assert(t.items.every(v=>typeof v==='string'&&v.length>0&&v.length<112),t.title);
    assert(Object.hasOwn(totals,t.kind));totals[t.kind]++;
    if(t.kind==='table'){
      assert(t.unit&&Number.isFinite(t.tolerance)&&t.tolerance>=0);
      assert(t.key.every(v=>Number.isFinite(v)&&v>=0));
      assert.equal(t.key.length,t.items.length);
    }else if(t.kind==='classify'){
      assert.equal(t.key.length,t.items.length);
      assert.equal(new Set(t.options).size,t.options.length);
      assert.equal(new Set(t.key).size,t.options.length);
      assert(t.key.every(v=>Number.isInteger(v)&&v>=0&&v<t.options.length));
    }else{
      assert(t.key.every(v=>Number.isInteger(v)&&v>=0&&v<t.items.length));
      assert.equal(new Set(t.key).size,t.key.length);
      if(t.kind==='order'){
        assert.equal(t.key.length,t.items.length);
        assert(t.key.some((v,i)=>v!==i));
      }else{
        assert(t.key.length>=2&&t.key.length<t.items.length);
        assert.deepEqual(t.key,[...t.key].sort((x,y)=>x-y));
      }
    }
  }
}
assert.deepEqual(totals,{order:5,classify:5,multi:5,table:5});
let evaluated=0;
function check(id,i,kind,expected){
  const t=tasks[id][i];
  assert.equal(t.kind,kind,t.title);
  if(kind==='table'){
    assert.equal(t.key.length,expected.length);
    expected.forEach((v,j)=>assert(Math.abs(t.key[j]-v)<1e-10,t.title));
  }else assert.deepEqual(t.key,expected,t.title);
  evaluated++;
}
const indexes=(flags)=>flags.flatMap((f,i)=>f?[i]:[]);
function rank(values,desc=false){
  assert.equal(new Set(values).size,values.length,'Ambiguous order');
  return values.map((_,i)=>i).sort((a,b)=>desc?values[b]-values[a]:values[a]-values[b]);
}
function labels(id,i,expected){
  const t=tasks[id][i];
  const chosen=expected.map(re=>t.options.flatMap((name,j)=>re.test(name)?[j]:[]));
  chosen.forEach(v=>assert.equal(v.length,1,t.title));
  check(id,i,'classify',chosen.flat());
}

// 05 · Enumerate ordered and unordered pairs independently.
labels('counting',0,[/^Unordered/,/^Ordered, no/,/reuse allowed/,/^Unordered/]);
const timed=[],teams=[];
for(let i=0;i<5;i++)for(let j=0;j<5;j++){timed.push([i,j]);if(i<j)teams.push([i,j])}
check('counting',1,'order',rank([timed.length,teams.length,5,timed.filter(([a,b])=>a!==b).length]));
const storms=40,calm=1000-storms,rings=storms*.90,falseRings=calm*.05;
check('capital05',0,'table',[rings,storms-rings,falseRings,calm-falseRings]);
const hits=12,misses=8,spurious=18,quiet=62,total=hits+misses+spurious+quiet;
check('capital05',1,'multi',indexes([(hits+misses)/total===.2,hits/(hits+spurious)===.6,
  hits/(hits+spurious)===.4,hits/(hits+misses)===.6,spurious/(spurious+quiet)===.18]));

// 06 · Fixed, independent, common probability. For the alternate detector,
// enumerate three equiprobable channel states per probe, one of which hits.
const designs=[[true,true,true],[false,true,true],[true,false,false],[true,true,true],[true,false,true]];
check('binomial',0,'multi',indexes(designs.map(row=>row.every(Boolean))));
const mass=[0,0,0,0];
for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)mass[[a,b,c].filter(t=>t===0).length]++;
assert.deepEqual(mass,[8,12,6,1]);
check('binomial',1,'order',rank([mass[3],mass[0],mass[2],mass[1]],true));
labels('capital06',0,[/Binomial/,/Poisson/,/Normal/,/Rethink/]);
check('capital06',1,'table',[164,12,150-12].map(v=>100*v/200));

// 07 · R datasets::faithful contains 272 waits totaling 19,284 min.
// Use the stated rounded benchmark to include an exactly touching interval.
const target=Math.round(19284/272*100)/100;
labels('coverage',0,[[68.1,72.4],[71.3,75],[66,70.8],[70.90,73]].map(([l,u])=>
  target<l?/above/:target>u?/below/:/Includes/));
check('coverage',1,'order',rank([94/100,17/20,191/200,46/50]));
check('capital07',0,'table',[11,48,8].map(n=>(200-n)/2));
// Correct the offset, use the real target, and distinguish precision from coverage.
check('capital07',1,'multi',indexes([true,false,true,false,true]));

// 08 · Independent arithmetic agrees with R p.adjust(method="bonferroni").
check('multiplicity',0,'multi',indexes([.013,.008,.04,.012].map(p=>p*4<=.05)));
check('multiplicity',1,'order',rank([.004*8,.015*2,.002*20,.010]));
check('capital08',0,'multi',indexes([.1>=3,true,Math.abs(.018*4-.072)<1e-10,false,1.9<3]));
labels('capital08',1,[/Confounded/,/power/,/Multiple/,/stopping/]);

// 09 · The exercise specifies rounded t*=2.31. R qt(.975,8) = 2.306004.
const se=6/Math.sqrt(9),margin=se*2.31;
check('paired',0,'table',[se,margin,5-margin,5+margin]);
check('paired',1,'order',rank([[36,9],[25,15],[9,3],[16,8]].map(([n,s])=>s/Math.sqrt(n))));
check('capital09',0,'table',[13-10,23-14,23+10-14-13]);
labels('capital09',1,[/contrast per operator/,/Replicate/,/Independent-cell/]);
assert.equal(evaluated,20);
console.log('ok 10 matched task pairs, 20 independently checked keys, 5 tasks per interaction type');
