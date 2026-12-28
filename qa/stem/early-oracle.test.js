/* Independent case review for Statistics 01–04. Use node qa/stem/early-oracle.test.js.
   Optional STEM_ORACLE_R=1 compares the live chart data to the local R datasets.
   The expected numerical results below never call the game's numerical kernels. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base='../../game/stem/statistics/';
const A=global.StatisticsAtlas=require(base+'atlas.js');
global.StatisticsTools=require('../../game/genesis/experiments/statistics-tools.js');
for (const file of ['lessons','foundations','descriptive','variability','relationships',
                    'labs','summary-labs','references','progress']) require(base+file+'.js');
const C=StatLessons.catalog,L=StatLabs.labs,P=StatProgress;

const early=A.countries.slice(0,4),ids=early.flatMap(c=>[...c.cities.map(t=>t.id),'capital'+c.id]);
const reference=path.resolve(__dirname,'../../../Mira-STEM/curriculum.json');
let mapped=0;
if (fs.existsSync(reference)) {
  const ref=JSON.parse(fs.readFileSync(reference,'utf8'));
  const planet=ref.universes.find(u=>u.id==='U01').planets.find(p=>p.id==='U01-P01');
  for (const c of early) {
    const target=planet.countries.find(r=>r.id===c.catalogId);
    assert.equal(target.name,c.name);
    assert.deepEqual([...new Set(c.cities.map(t=>t.catalogId))],target.cities.map(t=>t.id));
    mapped+=target.cities.length;
  }
  assert.equal(mapped,25);
}

// Anchors for the scientific meaning of the correct claim and reason in each
// prompt, evaluated before UI shuffling. Review distractors separately by hand.
// These are checks on authored lesson text. No learner prose is keyword-graded.
const keys={
 cases:[[/one request/i,/request ID/i],[/time point/i,/one time/i],[/clear nights/i,/vary across/i]],
 variables:[[/telescope ID/i,/identify/i],[/mass in grams/i,/same increment/i],[/storm count/i,/whole event/i]],
 scales:[[/order the grades/i,/rank/i],[/difference is 10/i,/zero.*absolute/i],[/three times/i,/zero duration/i]],
 population:[[/400 registered/i,/full registered/i],[/30 inspected/i,/selected permits/i],[/daytime roster/i,/selections.*roster/i]],
 bias:[[/randomly.*all shifts/i,/night.*no chance/i],[/respondents only/i,/excluded customers/i],[/nonresponse/i,/linked to the experience/i]],
 design:[[/association in these crews/i,/experience.*both/i],[/causal comparison.*volunteers/i,/balance/i],[/estimate.*wait difference/i,/selection.*generalization/i]],
 ethics:[[/combine|withhold/i,/rare.*identify/i],[/coarse region/i,/minimum detail/i],[/check permissions/i,/agreed/i]],
 capital01:[[/random.*whole registry/i,/registered observers/i],[/sample all current permit holders/i,/weekend.*chance/i],[/separately sample night/i,/omitted/i]],
 tallies:[[/two blue.*one gold/i,/R3.*twice/i],[/four H.*two M/i,/1, 2, 4.*6.*3.*5/i],[/four each.*missing/i,/category.*unknown/i]],
 frequency:[[/A leads.*correction/i,/restoring A.*total/i],[/J and K tie/i,/same greatest frequency/i],[/S and T tie.*missing/i,/unknown.*zero/i]],
 relative:[[/^South$/i,/urgent requests as a fraction of each crew[’']s own total/i],[/20 labeled/i,/having a label/i],[/undefined/i,/no labeled/i]],
 cumulative:[[/^7$/,/boundary.*lower/i],[/7 of 12/,/low.*middle.*exclude high/i],[/separate category/i,/no.*order/i]],
 bars:[[/zero/i,/proportional/i],[/equal widths/i,/only length/i],[/optical/i,/0\.2.*0\.1/]],
 histogram:[[/second bin/i,/first bin excludes/i],[/narrow/i,/six divided by two/i],[/compare.*width/i,/depend on.*bin/i]],
 shape:[[/right skew/i,/toward larger/i],[/groups|conditions/i,/two.*regimes/i],[/shorter waits/i,/below/i]],
 mean:[[/increases/i,/above.*old mean/i],[/weight.*group size/i,/16.*24.*ten/],[/rises by 7/i,/each.*seven/i]],
 median:[[/third after sorting/i,/two.*each side/i],[/does not change/i,/4 and 8/],[/^median$/i,/middle position/i]],
 mode:[[/amber and blue/i,/each.*twice/i],[/rounding.*merged/i,/resolution.*ties/i],[/no repeated/i,/no duration repeats/i]],
 capital02:[[/separate.*bars.*median/i,/unordered.*mean/i],[/60%.*labeled.*two gaps/i,/ten.*symmetric/i],[/histogram.*count per second/i,/areas.*equal/i]],
 range:[[/increases by three/i,/upper endpoint/i],[/same extremes/i,/minimum.*maximum/i],[/investigate/i,/real or erroneous/i]],
 quartiles:[[/8 min/i,/fence is 13/i],[/2 to 8/,/two and four/i],[/interpolate.*2 and 4/i,/three quarters/i]],
 deviations:[[/below/i,/observation is smaller than the mean/i],[/below/i,/balance.*three/i],[/unchanged/i,/same amount/i]],
 variance:[[/^2$/,/two free/i],[/^4$/,/population of interest/i],[/undefined/i,/zero degrees/i]],
 sigma:[[/three times/i,/square roots/i],[/precise.*biased/i,/constant.*reference/i],[/multiply by ten/i,/original units/i]],
 zscores:[[/^X$/,/scale each excess over the mean by its own sensor SD/i],[/below/i,/negative six/i],[/undefined/i,/no positive/i]],
 capital03:[[/A for lower/i,/means match.*B has wider deviations.*shared center/i],[/n − 1.*D/,/three times/i],[/second/i,/second pair lies closer to its own midpoint/i]],
 pairs:[[/\(2, 8\)/,/station key/i],[/P and Z.*Q/,/both measurements/i],[/rejoin.*time and site/i,/artifact.*sorting/i]],
 scatter:[[/two points.*4/i,/each observed pair/i],[/increasing.*curved/i,/slope.*smaller/i],[/source and influence/i,/extreme.*slope/i]],
 covariance:[[/sign reverses/i,/negative products/i],[/multiplied by 100/i,/distance.*100/i],[/covariance is zero/i,/cancel/i]],
 pearson:[[/negative linear/i,/covariance.*sign/i],[/same/i,/positive factor/i],[/undefined/i,/zero/i]],
 spearman:[[/agrees perfectly/i,/larger x.*larger y/i],[/midrank/i,/two and three/i],[/reversed/i,/opposite order/i]],
 confounding:[[/experienced.*new|new.*experienced/i,/experience mix/i],[/within season/i,/season.*both/i],[/transmit/i,/mediator/i]],
 nonlinear:[[/exact nonlinear/i,/cancel/i],[/patterns separately/i,/summaries.*shape/i],[/curved.*held-out/i,/curvature.*pattern/i]],
 capital04:[[/group differences.*controlled/i,/experience.*both/i],[/negative.*observed nights/i,/selection.*generalization/i],[/plot.*curved/i,/cancel/i]]
};
assert.deepEqual(Object.keys(keys).sort(),ids.slice().sort());

// Arithmetic from the scenes. Rows use zero-based indices, never graded answers.
const n={
 relative0:8/20*100,relative1:9/(25-5)*100,histogram1:6/2,
 mean0:(2+4+9+25)/4,mean1:(2*8+8*3)/(2+8),median0:5,median1:(4+8)/2,
 capital020:(3+3)/2,capital021:(2+3+4+5+6)/5,capital022:8/(10-2),
 range0:9-4,range1:12-2,range2:98-8,quartiles0:7-3,quartiles1:8-2,quartiles2:2+.75*(4-2),
 deviations0:4-(4+5+9)/3,deviations1:-(-4+2+5),variance0:(3**2+0+3**2)/(3-1),variance1:4/4,
 sigma0:Math.sqrt(9),sigma1:0,sigma2:1.5*10,zscores0:(72-60)/6,zscores1:(18-24)/4,
 capital030:Math.sqrt(18/2),capital031:Math.sqrt(8/2),capital032:Math.sqrt(2/2),
 pairs0:8-2,pairs1:2,scatter0:10-2,covariance0:(-1*2+0+1*(-2))/2,covariance1:3*100,
 pearson0:-6/(2*4),pearson1:.62,spearman0:1,spearman1:(2+3)/2,spearman2:-1
};
let cases=0,num=0;
for(const id of ids) {
 const lesson=C[id];
 assert.ok(lesson && lesson.refs.length && lesson.refs.every(ref=>StatLessonSources[ref]),id+' sources');
 assert.equal(lesson.cases.length,keys[id].length);
 for (const [i,q] of lesson.cases.entries()) {
   const label=id+'['+i+']',key=id+i,pair={claim:0,evidence:0};
   assert.match(q.choices[0],keys[id][i][0],label+' claim');
   assert.match(q.reasons[0],keys[id][i][1],label+' evidence');
   assert.equal(Object.hasOwn(n,key),Boolean(q.numeric),label+' measurement');
   if(q.numeric) {
     const expected=n[key],tol=q.numeric.tolerance;
     assert.ok(Math.abs(expected-q.numeric.answer)<1e-11,label);
     assert.ok(tol>0 && tol<=.01 && q.numeric.unit);
     for(const sign of [-1,1]){
       assert.equal(P.check(q,{...pair,number:String(expected+sign*tol)}),'correct',label+' inclusive bound');
       assert.equal(P.check(q,{...pair,number:String(expected+sign*tol*1.2)}),'number',label+' outside bound');
     }
     pair.number=String(expected);num++;
   }
   assert.equal(P.check(q,{claim:0}),'partial',label);
   assert.equal(P.check(q,pair),'correct',label);
   for(let j=1;j<q.choices.length;j++)assert.equal(P.check(q,{...pair,claim:j}),'claim',label);
   for(let j=1;j<q.reasons.length;j++)assert.equal(P.check(q,{...pair,evidence:j}),'evidence',label);
   cases++;
 }
}
assert.equal(num,Object.keys(n).length);

const view=(id,...v)=>L[id].observe(v);
// Prevent the ambiguous evidence and mismatched units from the first review.
assert.match(C.cases.cases[0].scene,/request ID/i);
assert.match(C.bias.cases[0].scene,/never present at noon/i);
assert.doesNotMatch(C.shape.cases[0].reasons.join(' '),/most observations are on the left/i);
assert.match(C.mean.cases[0].scene,/25 seconds/);
assert.equal(C.mean.cases[0].numeric.unit,'s');
assert.match(C.deviations.cases[0].reasons[0],/subtract the mean from the observation/i);
assert.doesNotMatch(C.variance.teach,/squared sum/i);
assert.match(C.confounding.cases[0].choices[0],/greater share/i);
const frequencies=[['ABACBABACA','ABC',[5,3,2],0],['JKJLKKJL','JKL',[3,3,2],0],['STST?','STU',[2,2,0],1]];
for(const [i,[raw,labels,counts,missing]] of frequencies.entries()){
 const q=C.frequency.cases[i],actual=P.readings(q);
 assert.equal(q.records,raw);
 assert.deepEqual(q.labels,labels.split(''));
 assert.deepEqual(actual.rows.map(r=>r.count),counts);
 assert.equal(actual.missing,missing);
 assert.equal(actual.n,raw.length-missing);
}
assert.equal(C.frequency.cases[0].records[5],'A');
assert.deepEqual(view('tallies',3,1).plot.values,[2,1]);
assert.deepEqual(view('relative',1,0).plot.values,[30,40]);
assert.deepEqual(view('bars',1,0).plot.values,[1,3]);
assert.deepEqual(view('histogram',1).plot.values,[4/2,6/8]);
assert.match(view('mean',3).title,/10/);
assert.equal(view('quartiles',1).plot.summary.upperWhisker,8);
assert.equal(view('quartiles',1).plot.summary.upperFence,13);
assert.equal(view('deviations',9).rows[0][1],'-2');
assert.deepEqual(view('variance',1,0).rows[0],[3,'18',2,'9']);
assert.equal(view('variance',2,0).rows[0][3],'Undefined');
assert.equal(view('sigma',3,0).rows[0][3],'0');
assert.equal(view('zscores',2,0).rows[0][3],'Undefined');
assert.deepEqual(view('capital03',0,0).rows[0],[3,'2',2,'1']);
assert.deepEqual(view('capital03',1,0).rows[0],[3,'18',2,'3']);
assert.deepEqual(view('capital03',1,1).rows[0],[3,'18',3,'2.449']);
assert.deepEqual(view('capital03',4,0).rows[0],[2,'18',1,'4.243']);
for(let i=0;i<3;i++){
 const out=view('confounding',i),actual=out.rows.map(([,hits,total])=>100*hits/total);
 assert.deepEqual(actual,[[57,35],[30,32],[60,62]][i]);
 assert.deepEqual(out.plot.values,actual);
}
assert.ok(view('capital04',0).plot.fit[1]>0);
for(const group of [1,2])assert.equal(view('capital04',group).plot.fit[1],-1);
if (process.env.STEM_ORACLE_R==='1') {
 const call=require('node:child_process').execFileSync;
 const script=[
   'emit <- function(x) cat(paste(x,collapse=","),"\\n",sep="")',
   'emit(head(cars$speed,12))','emit(head(cars$dist,12))',
   'for(i in 1:3){emit(anscombe[[i]]);emit(anscombe[[4+i]])}',
   'emit(quantile(c(1:8,39),c(.25,.75),type=7))',
   'emit(sapply(list(c(4,5,6),c(2,5,8),c(4,10,16),c(8,10,12)),sd))',
   'emit(c(cov(1:3,c(6,4,2)),cor(1:4,c(1,4,9,16),method="spearman"),rank(c(10,20,20,50))[2]))'
 ].join('\n');
 const r=call('Rscript',['--vanilla','-e',script],{encoding:'utf8'}).trim().split('\n').map(row=>row.split(',').map(Number));
 for (const [i,out] of [view('scatter',2),view('nonlinear',0),view('nonlinear',1),view('nonlinear',2)].entries()) {
   assert.deepEqual(out.plot.x,r[2*i]);assert.deepEqual(out.plot.y,r[2*i+1]);
 }
 assert.deepEqual(r[8],[3,7]);assert.deepEqual(r[9],[1,3,6,2]);assert.deepEqual(r[10],[-2,1,2.5]);
}
console.log({units:ids.length,cases,numeric:num,topicsChecked:mapped,R:process.env.STEM_ORACLE_R==='1'});
