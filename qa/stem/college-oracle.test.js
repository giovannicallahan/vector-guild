/* Independent review of the Research Institute.
   No real participant, save, award or review is used. The project state machine
   receives invented fixtures only. STEM_ORACLE_R=1 adds grouped-binomial and
   matched-contrast reference checks with base R using standard input. */
'use strict';
const assert=require('node:assert/strict'), {execFileSync}=require('node:child_process');
const base='../../game/stem/statistics/';
globalThis.StatisticsTools = require('../../game/genesis/experiments/statistics-tools.js');
const S = globalThis.StatStudy = require('../../game/genesis/experiments/statistics-study.js');
globalThis.MiraLab={esc:String};
for(const file of ['lessons','research','project','project-view']) require(base+file+'.js');
const J=StatProject,V=StatProjectView,lessons=StatLessons.catalog;
const mean=x=>x.reduce((s,v)=>s+v,0)/x.length;
const sum=x=>x.reduce((s,v)=>s+v,0);
const sd=x=>Math.sqrt(sum(x.map(v=>(v-mean(x))**2))/(x.length-1));
const close=(a,b,label='value',tol=1e-8)=>{
  assert(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tol,label+' got '+a+' expected '+b);
};
const arrayClose=(actual,expected,msg,tol)=>{
  assert.equal(actual.length,expected.length,msg);
  actual.forEach((a,i)=>close(a,expected[i],msg+' '+i,tol));
};
const numbers={
  'study.1':[12*4*8/(4*8),'people',0],
  'quality.1':[385-1-17-1,'trials',0],
  'visualization.1':[(590-510)-(550-500),'ms',.01],
  'interpretation.2':[(4*.5)/(1+4*.5),'proportion',.001],
  'interpretation.3':[(-3)**2,'ratio',0]
};
const reviewed=new Set(),measured=new Set();
function review(key,...phrases){
  assert.ok(!reviewed.has(key)&&lessons[key]);
  reviewed.add(key);
  assert.equal(lessons[key].cases.length,3,key);
  lessons[key].cases.forEach((c,i)=>{
    const id=key+'.'+(i+1);
    for(const [j,set] of [c.choices,c.reasons].entries()){
      const hits=set.flatMap((s,k)=>phrases[i*2+j].test(s)?[k]:[]);
      assert.deepEqual(hits,[0],id+' '+phrases[i*2+j]);
    }
    if(c.numeric){
      assert.ok(numbers[id],id);
      const [answer,unit,tolerance]=numbers[id];
      close(c.numeric.answer,answer,id);
      assert.equal(c.numeric.unit,unit,id);
      assert.equal(c.numeric.tolerance,tolerance,id);
      assert.ok(Math.abs(Number(answer.toFixed(3))-answer)<=tolerance);
      measured.add(id);
    }
  });
}
review('question',/change with physical/,/two within-person/,/^School$/, /entire school/,/difference among respondents/,/measured among volunteers/);
review('plan',/all times below 150/,/device bound/,/Exploratory/,/Selection changed/,/threshold and method before/,/inconvenient estimate/);
review('study',/One per participant/,/four cell means/,/other conditions late/,/coincide exactly/,/independent teams/,/at team level/);
review('quality',/unique valid/,/no observed outcome/,/required mean is unobserved/,/HH enters/,/Quarantine/,/before deduplication/);
review('reproducible',/Eligibility/,/Conditioning on correctness/,/new synthetic replication/,/Fresh draws/,/person, cell/,/matching key/);
review('visualization',/rises more steeply/,/80 and 50/,/by participant ID/,/signs of individual/,/participant differences/,/covariance/);
review('interpretation',/below the action threshold/,/opposite sides/,/Odds halve/,/one plus odds/,/signed contrast/,/Squaring removes/);
review('critique',/tradeoff/,/costs of errors/,/both estimates/,/depends on who/,/propose a mechanism test/,/Multiple mechanisms/);
review('capital15',/repeated observations/,/Trials share participants/,/participant-aware binomial/,/binary and clustered/,/decision remain uncertain/,/includes zero/);
assert.deepEqual(reviewed,new Set(Object.keys(lessons)));
assert.deepEqual(measured,new Set(Object.keys(numbers)));
console.log('ok 27 cases, 54 claim and evidence checks, 5 numerical derivations');

// Express the two main effects and one interaction as independent orthogonal
// weights. Comparing these to model outputs also catches swapped cell order.
const cells=['LL','HL','LH','HH'];
const weights=[[-.5,.5,-.5,.5],[-.5,-.5,.5,.5],[1,-1,-1,1]];
const dot=(a,b)=>sum(a.map((x,i)=>x*b[i]));
assert.deepEqual(S.labels,cells);
assert.deepEqual(S.contrasts([500,550,510,590]),[65,25,30]);
for(let k=0;k<3;k++){
  assert.equal(sum(weights[k]),0);
  for(let j=0;j<k;j++)assert.equal(dot(weights[k],weights[j]),0);
}
const trials=[];
for(const [i,times] of [[300,320,310,340],[400,440,410,470],[520,526,517,540]].entries()){
  for(const [k,cell] of cells.entries())for(let r=1;r<=8;r++){
    trials.push({person:'T'+i,order:k*8+r,cell,cog:+(cell[0]==='H'),phys:+(cell[1]==='H'),
      ms:times[k]+(r%2?1:-1),correct:+(r>1),missing:0});
  }
}
const miniature=S.analyze(S.audit(trials));
assert.deepEqual(miniature.interaction.differences,[10,20,17]);
assert.equal(miniature.n,3);
assert.equal(miniature.effects[2].df,2);
assert.equal(S.analyze(S.audit(trials.slice(0,32))),null);
assert.throws(()=>S.generate(0));
assert.throws(()=>S.generate(1.5));
assert.throws(()=>S.generate(1000000));
assert.throws(()=>S.generate(100,'nonexistent'));

const variantData=[];
for(const [index,nRaw,nValid,nFull,nAny] of [[0,384,384,12,12],[1,385,366,8,10],[2,384,384,12,12],[3,384,384,12,12]]){
  const variant=J.study(index);
  const {raw,data,summary,sensitivity,accuracy}=variant;
  assert.equal(raw.length,nRaw);
  const csv=V.exportFile({...J.blank(),view:index},'raw');
  assert.equal(csv[0],'study.csv');
  const lines=csv[1].trim().split('\n');
  assert.equal(lines.shift(),'person,order,cog,phys,cell,ms,correct,missing');
  assert.equal(lines.length,nRaw);
  const keys=new Map(),rows=[],byId=new Map();
  for(const [i,r] of raw.entries()){
    const key=r.person+'|'+r.order;
    assert.equal(lines[i],[r.person,r.order,r.cog,r.phys,r.cell,r.ms,r.correct,r.missing].join(','));
    assert.equal(r.cell,(r.cog?'H':'L')+(r.phys?'H':'L'));
    if(index===2)assert.equal(r.cell==='HH',r.order>24,'late-HH alias');
    if(keys.has(key)){
      assert.deepEqual(r,keys.get(key),'only exact copies in these fixtures');
      continue;
    }
    keys.set(key,r);
    if(r.missing||!Number.isFinite(r.ms)||r.ms<150||r.ms>2000||![0,1].includes(r.correct))continue;
    rows.push(r);
    if(!byId.has(r.person))byId.set(r.person,new Map(cells.map(cell=>[cell,[]])));
    byId.get(r.person).get(r.cell).push(r);
  }
  assert.equal(keys.size,384);
  assert.equal(rows.length,nValid);
  assert.equal(accuracy.n,nValid);
  assert.deepEqual(data.valid,rows);
  assert.deepEqual(data.dropped,index===1?{duplicate:1,missing:17,invalid:1}:{duplicate:0,missing:0,invalid:0});
  assert.equal(summary.n,nFull);
  assert.equal(sensitivity.n,nAny);
  for(const [strict,out] of [[true,summary],[false,sensitivity]]){
    const eligible=[...byId.values()].filter(p=>cells.every(cell=>p.get(cell).length>=(strict?8:1)));
    assert.equal(eligible.length,out.n);
    const time=eligible.map(p=>cells.map(c=>mean(p.get(c).map(r=>r.ms))));
    const acc=eligible.map(p=>cells.map(c=>mean(p.get(c).map(r=>r.correct))));
    out.cells.forEach((cell,i)=>{
      assert.equal(cell.cell,cells[i]);
      close(cell.ms.estimate,mean(time.map(r=>r[i])));
      close(cell.accuracy.estimate,mean(acc.map(r=>r[i])));
    });
    const effects=weights.map(w=>time.map(t=>dot(w,t)));
    arrayClose(out.interaction.differences,effects[2],'paired difference');
    for(const [k,x] of effects.entries()){
      const e=out.effects[k], m=mean(x), spread=sd(x), n=x.length;
      const ssModel=n*m*m,ssNoise=sum(x.map(z=>(z-m)**2));
      assert.equal(e.df,n-1);
      close(e.estimate,m);close(e.sd,spread);close(e.se,spread/Math.sqrt(n));
      close(e.F,ssModel/(ssNoise/(n-1)));
      close(e.eta,ssModel/(ssModel+ssNoise));
      close(e.effect,m/spread);
      if(k===2){
        close(out.interaction.estimate,m);
        close(out.interaction.statistic**2,e.F);
      }
    }
  }
  variantData.push(variant);
}
const main=variantData[0].summary.effects[2],late=variantData[2].summary.effects[2],fresh=variantData[3].summary.effects[2];
assert.ok(main.lower>0&&main.upper<40);
assert.ok(fresh.lower<0&&fresh.upper>0);
assert.ok(late.estimate>main.estimate);
close(main.estimate,31.26041666666667);
close(variantData[1].summary.effects[2].estimate,34.515625);
close(variantData[1].sensitivity.effects[2].estimate,34.223214285714285);
console.log('ok complete, incomplete, late-order and replication studies with direct participant contrasts');

assert.throws(()=>S.audit([...trials,{...trials[0],ms:34}]),/conflict/i);

// Independent calibration sequence using integer arithmetic, then derive paired
// changes and all jackknife leave-one-out estimates from the untransformed rows.
function stationRows(seed){
  let state=BigInt(seed);
  const next=()=>Number(state=(1664525n*state+1013904223n)%4294967296n)/2**32;
  return Array.from({length:18},(_,i)=>{
    const baseline=320+100*next(),order=next()<.5?'BA':'AB';
    const A=Math.floor(.5+baseline+30*next()+(order==='BA'?7:0));
    const B=Math.floor(.5+baseline-10+30*next()+(order==='AB'?7:0));
    return ['S'+(i+1),A,B,order,B-A];
  });
}
const archives = [
  {source:'simulation',seed:'7301',method:'paired'},
  {source:'simulation',seed:'1000',method:'paired'},
  {source:'simulation',seed:'999999',method:'paired'},
  {source:'cars',method:'slope'}, {source:'cars',method:'pearson'},
  {source:'faithful',method:'slope'}, {source:'faithful',method:'pearson'}
];
const archiveResults=[];
for(const v of archives){
  const out=J.results(v),pairs=v.source==='simulation';
  const unit=pairs?'ms':v.method==='pearson'?'correlation':v.source==='cars'?'ft per mph':'min per min';
  assert.equal(out.unit,unit);
  if(pairs)assert.deepEqual(out.rows,stationRows(v.seed));
  else assert.equal(out.rows.length,v.source==='cars'?12:20);
  assert.equal(new Set(out.rows.map(r=>r[0])).size,out.rows.length);
  assert.deepEqual(out.tab.trim().split('\n').slice(1),out.rows.map(row=>row.join(',')));
  const measure=rows=>{
    const x=rows.map(r=>r[1]),y=rows.map(r=>r[2]);
    if(pairs)return mean(y)-mean(x);
    const cx=x.map(a=>a-mean(x)),cy=y.map(a=>a-mean(y));
    return dot(cx,cy)/(v.method==='slope'?dot(cx,cx):Math.sqrt(dot(cx,cx)*dot(cy,cy)));
  };
  const estimates=out.rows.map((_,i)=>measure(out.rows.filter((_,j)=>i!==j)));
  close(out.estimate,measure(out.rows),v.source+' '+v.method);
  close(out.lo,Math.min(...estimates)); close(out.hi,Math.max(...estimates));
  assert.ok(out.plots.length===2 && out.r.includes('observations.csv'));
  if(pairs){
    assert.equal(out.interval.n,18);
    close(out.interval.estimate,out.estimate);
    assert.deepEqual(out.plots[0].values,out.rows.map(r=>[r[1],r[2]]));
    assert.deepEqual(out.plots[1].values,out.rows.map(r=>r[2]-r[1]));
    assert.equal(out.plots[1].mean,0);
    assert.match(J.challenge(v),/order/);
  }else{
    assert.equal(out.interval,null);
    assert.deepEqual(out.plots[0].x,out.rows.map(r=>r[1]));
    assert.deepEqual(out.plots[0].y,out.rows.map(r=>r[2]));
    close(sum(out.plots[1].y),0,'residual sum');
    for(const [i,row] of out.rows.entries())close(out.plots[1].x[i]+out.plots[1].y[i],row[2]);
  }
  archiveResults.push(out);
}
console.log('ok two historical archives, three simulation seeds, seven plot and leave-one-out checks');

if(process.env.STEM_ORACLE_R==='1'){
  const reference=(code,input)=>execFileSync('Rscript',['--vanilla','-e',code],{input,encoding:'utf8'}).trim().split(/\s+/).map(Number);
  for(const [i,example] of variantData.entries()){
    // Independent reference with one row per participant-condition combination.
    // A grouped binomial likelihood is fitted on the same counts, avoiding a
    // second copy of the implementation's trial-level matrix.
    const result=reference(`
options(digits=17)
d <- unique(read.csv(file("stdin"),na.strings=""))
d <- subset(d, missing==0 & ms>=150 & ms<=2000 & correct %in% 0:1)
d$trials <- 1
group <- aggregate(cbind(correct,trials)~person+cog+phys,d,sum)
fit <- glm(cbind(correct,trials-correct)~factor(person)+cog*phys,data=group,
           family=binomial(),control=glm.control(epsilon=1e-12,maxit=100))
stopifnot(fit$converged)
prob <- fitted(fit)
cat(unname(coef(fit)[c("cog","phys","cog:phys")]),
    sum(group$correct*log(prob)+(group$trials-group$correct)*log1p(-prob)), "\n")
for(nmin in c(8,1)){
  counts <- xtabs(~person+cell,d)
  keep <- apply(counts,1,min)>=nmin
  z <- with(d,tapply(ms,list(person,cell),mean))[keep,,drop=FALSE]
  skills <- cbind(rowMeans(z[,c("HL","HH")])-rowMeans(z[,c("LL","LH")]),
                  rowMeans(z[,c("LH","HH")])-rowMeans(z[,c("LL","HL")]),
                  z[,"HH"]+z[,"LL"]-z[,"LH"]-z[,"HL"])
  for(j in 1:3){
    x <- skills[,j]
    v <- t.test(x)
    ss <- deviance(lm(x~0))
    err <- deviance(lm(x~1))
    F <- ((ss-err)/err)*(length(x)-1)
    cat(v$estimate,v$statistic,v$p.value,v$conf.int,F,1-err/ss,"\n")
  }
}
`,S.csv(example.raw));
    const target=[...example.accuracy.logOdds,example.accuracy.logLik];
    for(const out of [example.summary,example.sensitivity]){
      for(const e of out.effects)target.push(e.estimate,e.statistic,e.p,e.lower,e.upper,e.F,e.eta);
    }
    arrayClose(target,result,'study '+i,2e-7);
  }
  for(const [i,v] of archives.entries()){
    const out=archiveResults[i],paired=v.method==='paired';
    const src=paired?'NULL':v.source==='cars'?'head(datasets::cars,12)':'head(datasets::faithful,20)';
    const expr=paired?'mean(t$y-t$x)':v.method==='slope'?'unname(coef(lm(y~x,t))[2])':'cor(t$y,t$x)';
    const result=reference(`
options(digits=17)
t <- read.csv(file("stdin"))
archived <- ${src}
if(!is.null(archived))stopifnot(all(t$x==archived[,1]),all(t$y==archived[,2]))
f <- function(t) ${expr}
cat(f(t),range(vapply(seq_len(nrow(t)),function(i) f(t[-i,]),numeric(1))))
if(is.null(archived))cat(" ",t.test(t$y,t$x,paired=TRUE)$conf.int)
`,out.tab);
    arrayClose([out.estimate,out.lo,out.hi,...(paired?[out.interval.lower,out.interval.upper]:[])],result,'archive '+i);
  }
  console.log('ok R grouped-binomial likelihood, 24 matched tests, exact archive extracts and seven study estimates');
}

// Isolated in-memory fixtures for the portfolio. No user submissions, files,
// achievements, current session, network, or identities participate in this test.
const edit=(p,values)=>Object.entries(values).reduce((state,[key,value])=>J.change(state,{type:'edit',key,value}),p);
const next=p=>J.change(p,{type:'advance'});
const refuse=p=>assert.strictEqual(next(p),p,'unexpected transition out of '+p.status);
const reviewStatus=(p,review)=>J.change(p,{type:'review',review:JSON.parse(JSON.stringify(review))});
assert.equal(J.rubric.length,6);
assert.equal(new Set(J.rubric.map(r=>r[0])).size,6);
for(const criterion of J.rubric){
  assert.equal(criterion.length,3);
  assert.ok(criterion.every(s=>s.trim().length>4));
}
const protocol=edit(J.blank(),{target:'both',unit:'person',exclude:'declared',sign:'unsure'});
for(const sign of ['negative','positive','zero','unsure'])assert.equal(next(edit(protocol,{sign})).status,'rehearsal');
for(const key of ['target','unit','exclude','sign'])refuse(edit(protocol,{[key]:''}));
let rehearsal=edit(next(protocol),{timeMethod:'within',binaryMethod:'logit',contrast:'31.26',threshold:'below',rival:'order',fresh:'spans',check:'different'});
refuse(rehearsal);
for(const index of [2,1,3])rehearsal=J.change(rehearsal,{type:'view',index});
assert.equal(rehearsal.seen.length,4);
for(const [key,value] of Object.entries({timeMethod:'rows',binaryMethod:'linear',contrast:'31.3',threshold:'above',rival:'none',fresh:'proof',check:'same'})){
  refuse(edit(rehearsal,{[key]:value}));
}
const proposal=edit(next(rehearsal),{...archives[0],question:'What is the within-station time change in ms?',plan:'Compute mean revised minus original per station.',rule:'Check unique pairs, ranges and missing records.'});
assert.equal(proposal.status,'proposal');
for(const changes of [{source:'invalid'},{seed:'999'},{seed:'1000000'},{question:' '},{plan:''},{rule:''},{method:'slope'}])refuse(edit(proposal,changes));
for(const method of ['pearson','slope'])assert.equal(next(edit(proposal,{source:'cars',method})).status,'report');
refuse(edit(proposal,{source:'cars',method:'paired'}));
const report=edit(next(proposal),{audit:'18 complete station pairs with two time columns.',estimate:'−11.167',scope:'bounded',figure:'second',
  analysis:'The revised setting was faster on average in these synthetic pairs.',limits:'Order penalties may contribute. Inspect changes in both sequences.',recipe:'Run seed 7301, calculate B minus A and average the 18 changes.'});
for(const changes of [{estimate:'+11.167'},{estimate:'0'},{scope:'broad'},{analysis:''},{figure:''},{recipe:' '}])refuse(edit(report,changes));
const defense=next(report);
assert.equal(defense.status,'defense');
refuse(defense);
const pending=next(edit(defense,{response:'Inspect AB and BA separately and compare both with the pooled estimate.'}));
assert.equal(pending.status,'pending');
assert.strictEqual(edit(pending,{response:'Changed'}),pending);
refuse(pending);
const [name,serialized]=V.exportFile(pending,'report'),payload=JSON.parse(serialized);
const reference=J.reference(pending);
assert.equal(payload.reference,reference);
assert.ok(name.includes(reference));
assert.equal(payload.status,'pending');
assert.equal(payload.observations,archiveResults[0].tab);
assert.deepEqual(payload.registrationAndResponse,pending.values);
assert.deepEqual(payload.figure,archiveResults[0].plots[1]);
assert.equal(payload.rCode,archiveResults[0].r);
assert.deepEqual(payload.leaveOneOutRange,[archiveResults[0].lo,archiveResults[0].hi]);
assert.deepEqual(payload.rubric,J.rubric);
const template=JSON.parse(V.exportFile(pending,'rubric')[1]);
assert.equal(template.reference,reference);
assert.equal(template.independent,false);
assert.deepEqual(template.criteria,J.rubric.map(r=>r[0]));
assert.strictEqual(reviewStatus(pending,template),pending);
const mock={reference,reviewer:'Mock reviewer for unit tests',independent:true,critiqueAccepted:true,
  scores:[2,2,2,2,2,2],evidence:J.rubric.map(([name])=>'Synthetic evidence fixture for '+name),comment:'Synthetic threshold fixture only.'};
for(const changes of [
  {reviewer:''},{independent:false},{critiqueAccepted:undefined},{comment:' '},
  {reference:'stale'},{scores:[2,2,2,2,2]},{scores:[4,2,2,2,2,2]},
  {scores:[2.5,2,2,2,2,2]},{evidence:[]},{evidence:['A','B','C','D','E',' ']}
])assert.strictEqual(reviewStatus(pending,{...mock,...changes}),pending);
assert.equal(reviewStatus(pending,mock).status,'defended','all six criteria reach two and critique is resolved');
assert.deepEqual(pending.reviews,[],'the original fixture is immutable');
for(const [i,key] of ['question','plan','audit','limits','recipe','response','response'].entries()){
  const returned={...mock,scores:mock.scores.map((s,k)=>i===k?1:s),critiqueAccepted:i!==6};
  let state=reviewStatus(pending,returned);
  assert.equal(state.round,2);
  assert.deepEqual(state.reviews[0],{review:returned,submission:pending.values});
  if(i<2){
    assert.equal(state.status,'proposal');
    assert.strictEqual(edit(state,{seed:'9000',source:'cars'}),state);
  }else assert.equal(state.status,'report');
  if(i>=5)state=next(state);
  assert.ok(J.fields[state.status].includes(key));
  refuse(state);
  refuse(edit(state,{[key]:'  '+state.values[key]+'  '}));
  const update=state.values[key]+' Revised after review, addressing '+(i+1)+'.';
  state=edit(state,{[key]:update});
  for(let j=0;j<3&&state.status!=='pending';j++)state=next(state);
  assert.equal(state.status,'pending',key+' amendment should return for review');
  assert.notEqual(J.reference(state),reference);
  assert.strictEqual(reviewStatus(state,mock),state,'prior-round evidence is stale');
  assert.deepEqual(state.reviews[0].submission,pending.values,'earlier submission retained');
  const amended=JSON.parse(V.exportFile(state,'report')[1]);
  assert.equal(amended.registrationAndResponse[key],update);
  assert.equal(amended.reviews[0].submission[key],pending.values[key]);
}
console.log('ok in-memory independent-review fixtures, stale and malformed records, seven amendment paths');
