/* Independent oracle for the first four countries' transfer bank.
   Solve from the visible stimulus. The solver receives neither the case
   number nor the implementation's choices, reasons or answer. */
'use strict';
const assert=require('node:assert/strict');
const {A,P,C}=require('./statistics-load.cjs');
const ids=A.countries.slice(0,4).flatMap(c=>[...c.cities.map(x=>x.id),P.cap(c.id)]);
const sum=x=>x.reduce((a,b)=>a+b,0);
const mean=x=>sum(x)/x.length;
const ordered=x=>x.slice().sort((a,b)=>a-b);
const spread=x=>Math.max(...x)-Math.min(...x);
const center=x=>x.map(v=>v-mean(x));
const variance=(x,sample=true)=>sum(center(x).map(d=>d*d))/(x.length-Number(sample));
const sd=x=>Math.sqrt(variance(x));
const differences=x=>x.slice(1).map((v,i)=>v-x[i]);
const same=x=>x.every(v=>v===x[0]);
function quantile(x,p){
  const a=ordered(x),index=p*(a.length-1),lo=Math.floor(index),hi=Math.ceil(index);
  return a[lo]+(index-lo)*(a[hi]-a[lo]);
}
function covariance(x,y){
  const ys=center(y);
  return sum(center(x).map((v,i)=>v*ys[i]))/(x.length-1);
}
function corr(x,y){return covariance(x,y)/(sd(x)*sd(y))}
function ranks(x){
  assert.equal(new Set(x).size,x.length,'Rank fixture assumes distinct measurements');
  return x.map(v=>ordered(x).indexOf(v)+1);
}
const answer=(claim,reason,value,unit,tolerance=0)=>({claim,reason,value,unit,tolerance});
function scenario(s,...rows){
  const matched=rows.filter(([rule])=>rule.test(s));
  assert.equal(matched.length,1,s);
  return answer(...matched[0].slice(1));
}
const frequencyOutcomes=new Set();
function cards(scene,records,labels){
  assert.equal(labels.length,3);
  assert.equal(new Set(labels).size,3);
  const [,qty,target]=scene.match(/(\d+) more (\w) requests?/);
  const count=Object.fromEntries(labels.map(l=>[l,0]));
  let missing=0;
  for(const c of records){
    if(c==='?')missing++;
    else{assert.ok(labels.includes(c));count[c]++}
  }
  const [first,second]=labels.slice().sort((a,b)=>count[b]-count[a]);
  assert.ok(count[first]>count[second]);
  assert.equal(target,second);
  count[target]+=Number(qty);
  const gap=count[first]-count[target];
  assert.ok(Math.abs(gap)<=1);
  const total=sum(Object.values(count));
  assert.equal(total,records.length-missing+Number(qty));
  frequencyOutcomes.add([first,gap,!!missing].join('/'));
  if(gap===0)return answer(new RegExp('^'+first+' and '+target+' tie'),/exactly fills/,total,'cards');
  if(gap>0)return answer(new RegExp('^'+first+' stays ahead'),/falls one short/,total,'cards');
  return answer(new RegExp('^'+target+' wins outright'),/exceeds.*by one/,total,'cards');
}
function solve(id,{scene:s,labels,records}){
  const x=s.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number);
  const [a,b,c,d,e,f,g]=x;
  switch(id){
    case 'cases':return scenario(s,
      [/row per scan/,/^A scan$/, /stay separate/,a*b,'rows'],
      [/row per station/,/^A station$/, /grouped/,a,'rows']);
    case 'variables':return scenario(s,
      [/dock code/,/category/,/identify a place/],
      [/a count of/,/discrete count/,/whole units/],
      [/duration/,/continuous/,/resolution/]);
    case 'scales':return scenario(s,
      [/race/,/^Ordinal$/, /positions have order/],
      [/°C/,/^Interval$/, /zero is conventional/],
      [/elapsed/,/^Ratio$/, /absence of elapsed/]);
    case 'population':return scenario(s,
      [/only that inspected/,/inspected instruments/,/restricted/,a,'instruments'],
      [/entire fleet/,/fleet/,/extends/,b,'instruments']);
    case 'bias':return scenario(s,
      [/Only listed day/,/Undercoverage/,/excludes/],
      [/day staff accept.*night staff decline/,/Nonresponse/,/by shift/],
      [/flawless/,/Leading wording/,/invites agreement/]);
    case 'design':return scenario(s,
      [/coin assigns/,/Randomized/,/chance mechanism/],
      [/based on past failures/,/observational/,/Risk can drive/],
      [/old shield first/,/Fixed-order/,/Period effects/]);
    case 'ethics':return scenario(s,
      [/unnecessary home/,/Remove/,/Minimize/],
      [/unique combination/,/Review/,/identify someone/],
      [/outside the agreed/,/Pause/,/original scope/]);
    case 'capital01':return scenario(s,
      [/complete roster.*all reply/,/roster estimate/,/equal and all/],
      [/first.*volunteers/,/volunteers only/,/available/],
      [/only the busiest/,/selective response/,/workload/]);
    case 'tallies':{
      const n=5*b+c;
      return n>d?answer(/Increase/,/missed a mark/,n,'events'):
        n<d?answer(/Decrease/,/extra mark/,n,'events'):answer(/Keep/,/agree/,n,'events');
    }
    case 'frequency':return cards(s,records,labels);
    case 'relative':{
      const first=a/b,second=c/d;
      assert.equal(b,d);
      return first<second?answer(/^B$/, /B records/,second,'fraction',.001):
        first>second?answer(/^A$/, /A has more/,second,'fraction',.001):
        answer(/Neither/,/match/,second,'fraction',.001);
    }
    case 'cumulative':{
      const strict=s.includes('strictly under');
      const n=sum([a,b,c].map((delay,i)=>(strict?delay<g:delay<=g)?x[i+3]:0));
      return strict?answer(/Only 1 s/,/excluded/,n,'signals'):answer(/1 s and 2 s/,/included/,n,'signals');
    }
    case 'bars':return scenario(s,
      [/smallest positive/,/zero baseline/,/exaggerate/],
      [/zero on a shared scale/,/Keep/,/proportional/],
      [/different run times/,/exposure/,/more chances/]);
    case 'histogram':{
      assert.equal(b,c);assert.match(s,/\[\d+, \d+\) and \[\d+, \d+\]/);
      const bin=z=>z>=a&&z<b?1:z>=c&&z<=d?2:0;
      const n=[e,f,g].filter(v=>bin(v)===1).length;
      assert.notEqual(bin(f),0);
      if(bin(f)===1)return answer(/First bin/,/below the internal/,n,'readings');
      return answer(/Second bin/,f===d?/final bin includes/:/internal boundary starts/,n,'readings');
    }
    case 'shape':{
      if(differences(x).every(d=>d<0))return answer(/Right tail/,/toward larger/);
      if(differences(x).every(d=>d>0))return answer(/Left tail/,/toward smaller/);
      assert.deepEqual(x,x.slice().reverse());
      return answer(/Symmetric/,/equal offsets/);
    }
    case 'mean':{
      const after=(a*b+c)/a;
      return after===b?answer(/No change/,/Neither total/,after,'s'):
        after>b?answer(/^Up$/, /adds to/,after,'s'):answer(/^Down$/, /lowers/,after,'s');
    }
    case 'median':{
      const n=quantile(x,.5);
      return x.length%2?answer(/central observation/,/odd/,n,'cm'):answer(/central pair/,/even/,n,'cm');
    }
    case 'mode':{
      const n=Math.max(...x),m=['A','B','C'].filter((l,i)=>x[i]===n);
      assert.ok(!m.includes('C'));
      if(m.length===2)return answer(/A and B/,/share the top/,n,'uses');
      return m[0]==='A'?answer(/A only/,/A alone/,n,'uses'):answer(/B only/,/B alone/,n,'uses');
    }
    case 'capital02':return scenario(s,
      [/resistant/,/Median/,/middle rank/,quantile(x,.5),'min',.001],
      [/total time divided/,/Mean/,/Every minute/,mean(x),'min',.001]);
    case 'range':{
      const n=spread(x);
      if(n===spread(x.slice(0,-1)))return answer(/Neither/,/inside the old/,n,'s');
      return d===Math.max(...x)?answer(/maximum/,/exceeds/,n,'s'):answer(/minimum/,/below all/,n,'s');
    }
    case 'quartiles':{
      assert.equal(a,7);
      const v=x.slice(1),lo=quantile(v,.25),hi=quantile(v,.75),iqr=hi-lo;
      assert.ok(Math.min(...v)>=lo-1.5*iqr);
      return Math.max(...v)>hi+1.5*iqr?answer(/beyond/,/exceeds/,iqr,'min'):
        answer(/inside/,/at or below/,iqr,'min');
    }
    case 'deviations':{
      const n=center(x.slice(0,-1))[d-1];
      return n<0?answer(/Below/,/negative/,n,'ms'):n>0?answer(/Above/,/positive/,n,'ms'):
        answer(/center/,/zero/,n,'ms');
    }
    case 'variance':return scenario(s,
      [/random sample/,/^n − 1$/, /mean is estimated/,variance(x),'mm²',.001],
      [/complete population/,/^N$/, /exhaust/,variance(x,false),'mm²',.001]);
    case 'sigma':return scenario(s,
      [/milliseconds/,/increases/,/finer unit/,sd(x)*1000,'ms',.0005],
      [/minutes/,/decreases/,/coarser unit/,sd(x)/60,'min',.0005]);
    case 'zscores':{
      const z=(a-b)/c;
      return z<0?answer(/Below/,/negative/,z,'SD'):z>0?answer(/Above/,/positive/,z,'SD'):
        answer(/At reference/,/equals/,z,'SD');
    }
    case 'capital03':{
      const sa=sd(x.slice(0,3)),sb=sd(x.slice(3));
      return sa<sb?answer(/^A$/, /A lies closer/,sb,'ms'):sa>sb?answer(/^B$/, /B lies closer/,sb,'ms'):
        answer(/Tie/,/spreads agree/,sb,'ms');
    }
    case 'pairs':{
      assert.match(s,/hourly temperature and humidity pairs/);
      return scenario(s,
        [/site and timestamp match/,/aligned records/,/same event/],
        [/sorted separately/,/original pairing/,/destroys/],
        [/only site averages/,/between-site/,/lose within-site/]);
    }
    case 'scatter':{
      assert.ok(a<c&&c<e);
      if(b<d&&d<f)return answer(/rises/,/positive/);
      if(b>d&&d>f)return answer(/falls/,/negative/);
      assert.ok(d>b&&d>f);
      return answer(/peaks/,/reverses/);
    }
    case 'covariance':{
      const n=covariance(x.slice(0,3),x.slice(3));
      return n>0?answer(/Positive/,/positive value/,n,'m·s'):n<0?answer(/Negative/,/negative value/,n,'m·s'):
        answer(/Zero/,/cancel/,n,'m·s');
    }
    case 'pearson':{
      const v=x.slice(3),r=corr(x.slice(0,3),v);
      if(Math.abs(r)<1e-12){
        assert.ok(!same(differences(v)));
        return answer(/No linear/,/cancel despite curvature/,r,'correlation');
      }
      assert.ok(Math.abs(Math.abs(r)-1)<1e-12&&same(differences(v)));
      return r>0?answer(/Positive line/,/positive increment/,r,'correlation'):
        answer(/Negative line/,/negative increment/,r,'correlation');
    }
    case 'spearman':{
      const rank=ranks(x),r=corr([1,2,3],rank);
      if(r===1)return answer(/Same ordering/,/increases/,r,'correlation');
      if(r===-1)return answer(/Reversed/,/decreases/,r,'correlation');
      assert.deepEqual(rank,[2,1,3]);
      return answer(/One inversion/,/first two positions/,r,'correlation');
    }
    case 'confounding':return scenario(s,
      [/affects both/,/confounder/,/common cause/],
      [/after cloud seeding.*influences/,/mediator/,/carry part/],
      [/no link/,/Neither/,/absent/]);
    case 'nonlinear':{
      assert.ok(same(differences(x.slice(0,5))));
      const first=differences(x.slice(5)),second=differences(first);
      if(same(first)){assert.notEqual(first[0],0);return answer(/Straight line/,/increments are constant/)}
      assert.ok(same(second)&&second[0]!==0);
      return answer(/Quadratic/,/constant nonzero step/);
    }
    case 'capital04':return scenario(s,
      [/randomly assigned/,/experimental/,/in expectation/],
      [/wetter soil influences/,/confounded/,/common cause/],
      [/unrelated sorting/,/No trustworthy paired/,/unrelated plots/]);
  }
  throw Error('No independent solution for '+id);
}
function check(id,q){
  const {claim,reason,value,unit,tolerance}=solve(id,q);
  for(const [options,rule] of [[q.choices,claim],[q.reasons,reason]]){
    assert.equal(new Set(options).size,3,id);
    assert.equal(options.length,3,id);
    assert.deepEqual(options.filter(opt=>rule.test(opt)),[options[0]],id+' · '+q.scene+' · '+rule);
  }
  const pick={claim:0,evidence:0};
  if(value!==undefined){
    assert.ok(Number.isFinite(value));
    const n=q.numeric;
    assert.ok(n?.label,id);
    assert.equal(n.unit,unit,id);assert.equal(n.tolerance,tolerance,id);
    assert.ok(Math.abs(value-n.answer)<1e-9,id+' · '+q.scene+' · '+value+' vs '+n.answer);
    assert.equal(P.check(q,pick),'partial');
    for(const dir of [-1,1]){
      assert.equal(P.check(q,{...pick,number:String(value+dir*(tolerance+.00001))}),'number');
      assert.equal(P.check(q,{...pick,number:String(value+dir*tolerance)}),'correct');
    }
    pick.number=String(value);
  }else assert.equal(q.numeric,undefined,id);
  assert.equal(P.check(q,pick),'correct',id);
}
assert.equal(ids.length,34);
let generated=0,numeric=0,routed=0;
const iterations=[...Array.from({length:96},(_,i)=>i),719,1024,100002,300011];
for(const id of ids){
  const decisions=new Set();
  let old;
  for(const t of iterations){
    const q=StatNewCases[id](t);
    check(id,q);
    if(t<96&&old){
      assert.notDeepEqual([q.scene,q.records],[old.scene,old.records],id);
      assert.notDeepEqual([q.choices[0],q.reasons[0],q.numeric?.answer],
        [old.choices[0],old.reasons[0],old.numeric?.answer],id);
    }
    decisions.add(q.choices[0]);
    old=q;generated++;if(q.numeric)numeric++;
  }
  assert.ok(decisions.size>=2,id+' has only one supported decision');
  for(let i=C[id].cases.length;i<C[id].cases.length+24;i++){
    const q=P.question(id,{i,edition:3,wording:2,phase:'lab'});
    assert.equal(q.transfer,true);
    check(id,q);
    routed++;
  }
}
assert.equal(numeric,21*iterations.length);
assert.equal(frequencyOutcomes.size,18,'All initial leaders, tie/hold/overtake and missing-label branches');
console.log('PASS',generated,'independent generated cases,',numeric,'numeric solutions,',routed,
  'routed checks and all',frequencyOutcomes.size,'frequency combinations across',ids.length,'missions.');
