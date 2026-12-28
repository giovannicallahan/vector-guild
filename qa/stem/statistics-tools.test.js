/* Independent fixtures for the Statistics labs. Execute from the repository
   root using node qa/stem/statistics-tools.test.js. No save or DOM access.
   Numeric literals labelled R came from independent R stats calculations. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
const file=require.resolve('../../game/genesis/experiments/statistics-tools.js');
const S=require(file);
let checks=0, groups=0;
function test(label, fn) {fn();groups++;console.log('ok  '+label);}
function close(a,b,tol=2e-10) {
  if(Array.isArray(b)){
    assert.equal(a.length,b.length);
    b.forEach((v,i)=>close(a[i],v,tol));
    return;
  }
  assert.ok(Number.isFinite(a) && Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),String(a)+' expected '+b);
  checks++;
}
const take=(obj,fields)=>fields.split(' ').map(k=>obj[k]);

test('01–02 • station records and the missing card',()=>{
  const requests=['A','B','A','C','B','A','B','A','C','A'];
  const t=S.frequency(requests);
  assert.equal(t.n,10);
  assert.deepEqual(t.rows.map(r=>r.label),['A','B','C']);
  assert.deepEqual(t.rows.map(r=>r.count),[5,3,2]);
  assert.deepEqual(t.rows.map(r=>r.percent),[50,30,20]);
  assert.deepEqual(t.rows.map(r=>r.cumulative),[null,null,null]);
  assert.deepEqual(t.winners,['A']);
  const partial=S.frequency([...requests.slice(0,-1),null],['A','B','C','D']);
  assert.deepEqual(take(partial,'n missing invalid total'),[9,1,0,10]);
  assert.deepEqual(partial.rows.map(r=>r.count),[4,3,2,0]);
  close(partial.rows.map(r=>r.relative),[4/9,3/9,2/9,0]);
  const tie=S.frequency(['West','East','North','East','West']);
  assert.deepEqual(tie.winners,['West','East']);
});

test('01–02 • ordered levels, invalid responses and a histogram with unequal widths',()=>{
  const t=S.frequency(['bad','',1,2,3,2], [1,2,3,4], true);
  assert.deepEqual(take(t,'n missing invalid total'),[4,1,1,6]);
  close(t.rows.map(r=>r.cumulative),[.25,.75,1,1]);
  assert.equal(S.frequency(['a'],[],true),null);
  assert.equal(S.frequency(['a'],['a','a']),null);
  assert.deepEqual(S.frequency([null,' '],['zero']).winners,[]);
  assert.equal(S.frequency([null],['zero']).rows[0].relative,null);
  assert.equal(S.frequency([0,'0',false,'__proto__']).rows.length,4);
  const h=S.histogram([-1,0,.5,1,2,4,4.3,null],[0,1,4]);
  assert.deepEqual(take(h,'n missing outside'),[5,1,2]);
  assert.deepEqual(h.bins.map(r=>r.count),[2,3]);
  close(h.bins.map(r=>r.density),[.4,.2]);
  assert.equal(S.histogram([1],[0,1,1]),null);
});

test('03 • sensor reference and synchronized variance denominators',()=>{
  for(const [x,sd] of [[[4,5,6],1], [[2,5,8],3]]) {
    const sample=S.summary(x), population=S.summary(x,'population');
    assert.deepEqual(take(sample,'mean sumSquares sd denominator'),[5,2*sd*sd,sd,2]);
    close(take(population,'mean sumSquares sd denominator'),[5,2*sd*sd,sd*Math.sqrt(2/3),3]);
    close(sample.zScores,[-1,0,1]);
    assert.deepEqual(sample.deviations,[-sd,0,sd]);
    assert.deepEqual(population.deviations,sample.deviations);
  }
  assert.equal(S.summary([1,2],'broken'),null);
});

test('03 • one, none, constant, tied and incomplete cases',()=>{
  assert.equal(S.summary([4]).sd,null);
  assert.equal(S.summary([4],'population').sd,0);
  const all=S.summary([12,12,12]);
  assert.equal(all.sd,0);
  assert.deepEqual(all.zScores,[null,null,null]);
  assert.equal(S.summary([]).mean,null);
  assert.equal(S.quantile([],0.5),null);
  assert.deepEqual(S.summary([1,2,3]).modes,[]);
  assert.deepEqual(S.summary([2,1,1,2]).modes,[1,2]);
  const few=S.summary([null,4,5,,6,NaN,Infinity,'99']);
  assert.deepEqual(take(few,'n missing invalid mean sd'),[3,3,2,5,1]);
  assert.deepEqual(few.zScores,[null,-1,0,null,1,null,null,null]);
  close(S.summary([1e15+1,1e15+2,1e15+3]).sd,1);
  close(S.mean([1e16,1,-1e16]),1/3);
});

test('03 • R type 7 quartiles, whiskers and standard deviation',()=>{
  const s=S.summary(Object.freeze([7,8,9,9,14,18,44,3]));
  close(take(s,'mean median q1 q3 iqr sd variance'),[14,9,7.75,15,7.25,12.939419284827716,167.42857142857142]);
  assert.deepEqual(take(s,'lowerWhisker upperWhisker outliers quartileType'),[3,18,[44],7]);
});

test('04 • complete pairs, R average tied ranks, covariance, regression and residuals',()=>{
  const p=S.pairs([4,3,2,1,1,7,null,9],[19,15,10,6,7,28,25,null]);
  assert.deepEqual(take(p,'n missing indices'),[6,2,[0,1,2,3,4,5]]);
  close(S.ranks(p.x),[5,4,3,1.5,1.5,6]);
  close(take(p,'covariance pearson spearman slope intercept r2'),
    [19,.99468714753385123,.98561076060916231,3.6538461538461537,3.2051282051282066,.98940252146902974]);
  close(p.residuals,[1.1794871794871808,.83333333333333159,-.51282051282051222,-.85897435897435881,.14102564102564122,-.78205128205128238]);
  close(S.pairs(p.x,p.y,'population').covariance,19*5/6);
  assert.equal(S.pairs([1,2],[2]),null);
  assert.equal(S.pairs([1,1],[2,3]).pearson,null);
  assert.equal(S.pairs([1,2],[2,2]).spearman,null);
  close(S.pairs([-2,-1,0,1,2],[4,1,0,1,4]).pearson,0);
});

test('05 • sample-space overlap, base rates, zero denominators and impossible data',()=>{
  const e=S.events(.3,.4,.12);
  assert.equal(e.independent,true);
  close(take(e,'union aGivenB bGivenA'),[.58,.3,.4]);
  assert.equal(S.events(0,.1,0).bGivenA,null);
  assert.equal(S.events(.8,.7,.2),null);
  const a=S.alarm(.01,.90,.1,1000);
  close(take(a,'truePos falsePos trueNeg falseNeg posterior'),[9,99,891,1,1/12]);
  assert.equal(S.alarm(.05,0,0).posterior,null);
  assert.equal(S.alarm(1,1,0).posterior,1);
  assert.equal(S.choose(12,13),null);
  assert.equal(S.choose(100,50),null);
  assert.equal(S.choose(56,28),7648690600760440);
});

test('06 • R discrete masses, normal tails, expectation and endpoints',()=>{
  close([S.choose(12,5),S.binomial(5,12,.3),S.poisson(14,10),S.normalCDF(-3.1),S.normalQuantile(.999),S.betaCDF(.42,2,3)],
    [792,.15849579160800001,.052077104446026187,.00096760321321835631,3.0902323061678132,.5590468799999998]);
  close([S.binomial(500,1000,.5),S.poisson(500,500),S.normalCDF(5.2,2,1.4),S.normalQuantile(1e-5)],
    [.025225018178360804,.01783826786951178,.9888645105203836,-4.2648907939228247]);
  close(take(S.expectation([0,1,2],[.25,.5,.25]),'mean variance sd'),[1,.5,Math.SQRT1_2]);
  assert.equal(S.expectation([0,1],[.25,.25]),null);
  assert.equal(S.normalCDF(3,0,0),null);
  assert.equal(S.normalQuantile(0),null);
  assert.equal(S.poisson(-1,3),0);
  assert.equal(S.poisson(0,0),1);
  assert.equal(S.binomial(0,0,0),1);
  assert.equal(S.binomial(4,4,1),1);
  assert.equal(S.binomial(2,1,.3),0);
  assert.equal(S.binomial(0,2,1.4),null);
});

test('07–08 • R t and Wilson intervals, known-sigma design and p-value adjustments',()=>{
  close(take(S.meanCI([2,4,5,6,7]),'estimate se critical lower upper'),
    [4.8,.86023252670426265,2.7764451051977934,2.4116116119000197,7.1883883880999795]);
  close(take(S.wilson(3,10),'lower upper'),[.10779126740630104,.60322185253885452]);
  assert.equal(S.wilson(0,5).lower,0);
  assert.equal(S.wilson(5,5).upper,1);
  assert.equal(S.wilson(7,6),null);
  assert.equal(S.meanCI([2]),null);
  assert.equal(S.meanCI([2,3,null]),null);
  assert.equal(S.sampleSize(2,.5),62);
  close(S.power(1,2,20),.60877948464545695);
  close(S.power(0,2,20),.05);
  const p=[.004,.023,.9,.15,.05];
  close(S.adjust(p),[.02,.092,.9,.3,.15]);
  close(S.adjust(p,'BH'),[.02,.0575,.9,.1875,1/12]);
  close(S.adjust(p,'bonferroni'),[.02,.115,1,.75,.25]);
  assert.equal(S.adjust([1.01]),null);
});

test('09 • R two-sided t tests with unequal variance, paired and one-sample designs',()=>{
  const x=[12,10,8],y=[11,8,6,7],fields='statistic df p lower upper';
  close(take(S.welch(x,y),fields),[1.2649110640673518,4.655172413793105,.26552349269336206,-2.1566930363268733,6.1566930363268737]);
  close(take(S.paired(x,y.slice(0,3)),fields),[5,2,.03774955135062371,.232449090083513,3.1008842432498209]);
  close(take(S.testMean(y,7),fields),[.92582009977255142,3,.42282626177210247,4.5625651181416913,11.437434881858309]);
  assert.equal(S.paired(x,y),null);
  assert.equal(S.paired([1,2],[3,4]),null);
  assert.equal(S.welch([1,1],[2,2]),null);
});

test('09 • R Pearson chi-square without continuity correction, independent and repeated analysis',()=>{
  close(take(S.chiSquare([[5,10],[20,25]]),'statistic df p'),[.5714285714285714,1,.44969179796889097]);
  assert.equal(S.chiSquare([[1,2],[1,3]]).sparse,true);
  assert.equal(S.chiSquare([[1,0],[2,0]]),null);
  close(take(S.anova([[12,10,8],[11,8,6,7],[3,9,4,5]]),'statistic p'),[3.7405635300372131,.071309870474266734]);
  close(take(S.repeated([[12,10,8],[14,10,7],[7,2,9]]),'statistic p'),[1.2795031055900634,.3719151744719924]);
  const f=S.factorial([[1,2,4],[3,4,5],[4,7,7],[9,13,11]]);
  close([f.A.statistic,f.B.statistic,f.AB.statistic,f.A.p,f.B.p,f.AB.p],
    [33.032258064516128,12.903225806451612,3.2258064516129017,.00043029224190902122,.0070628351624849534,.11021577429886062]);
  assert.equal(S.repeated([[1,2],[1,null]]),null);
  assert.equal(S.factorial([[1,2],[1,3],[1,4],[2]]),null);
});

const X=[[1,2,4],[2,1,4],[3,4,4],[4,3,8],[5,6,3],[6,7,7],[7,5,6],[8,7,8],[9,11,11],[10,13,10],[11,8,9],[12,12,13]];
const y=[5,8,7,9,11,20,17,19,23,30,20,25],binary=[0,1,0,1,0,1,0,0,1,1,0,1];

test('10 • R multiple regression, held-out residuals and singular columns',()=>{
  const m=S.regression(X,y);
  close([...m.coefficients,...take(m,'r2 adjustedR2 residualSD aic bic')],
    [2.3389271009945225,.72282985386021548,1.2539831523828779,.12054571435312178,.90753745521261819,
      .87286400091735006,2.859909545361615,64.407903423670078,66.832436672610072]);
  const line=S.regression([1,2,3],[3,5,7]);
  close(line.coefficients,[1,2]);
  close(S.predict(line,4),9);
  close(take(S.validation(line,[4,5],[8,13]),'mae rmse'),[1.5,Math.sqrt(2.5)]);
  assert.equal(S.regression([[1,2],[2,4],[3,6],[4,8]],[1,1,2,3]),null);
  assert.equal(S.regression([[1,2],[2,2],[3,4],[4,2]],[1,1,null,3]),null);
  assert.equal(S.predict(m,[1]),null);
});

test('10 • R binomial GLM, fitted probabilities and a fully separated example',()=>{
  const m=S.logistic(X,binary);
  close([...m.coefficients,m.aic,m.bic,...m.fitted.slice(0,3)],
    [-7.1235824820734344,-1.519365887535965,.12179852155907653,2.2596620332704207,
      15.570517953363552,17.510144552515555,.65459448548184385,.26857438692247376,.10378694982139232]);
  assert.ok(m.fitted.every(p=>p>0&&p<1));
  close(S.predict(m,[1,2,4]),.65459448548184385);
  assert.equal(S.logistic([1,2,3,4],[0,0,1,1]),null);
  assert.equal(S.logistic([1,2,3,4],[0,0,1,2]),null);
});

test('11 • R covariance and PCA, invariant to component sign and predictor units',()=>{
  close(S.covarianceMatrix(X),[[13,12.590909090909092,9.7727272727272734],
    [12.590909090909092,15.174242424242424,10.113636363636365],
    [9.7727272727272734,10.113636363636365,10.022727272727273]]);
  const pc=S.pca(X);
  close([...pc.eigenvalues,...pc.loadings.map(r=>Math.abs(r[0])),...pc.scores.slice(0,3).map(r=>Math.abs(r[0]))],
    [2.7155145034939925,.18633855567395935,.098146940832045615,.58564380939038752,.57779470137547206,
      .56848448667060802,2.1567794322949672,2.1426780072177709,1.5352688104754824]);
  close(S.pca(X.map(([a,b,c])=>[a*1000,b,c])).proportions,pc.proportions);
  close(pc.proportions.reduce((a,b)=>a+b),1);
  assert.equal(S.pca([[1,3],[1,5]]),null);
  assert.equal(S.covarianceMatrix([[1,3],[1]]),null);
});

test('11 • R factor analysis, Pillai trace and failed identifiability',()=>{
  close(S.oneFactor(X).loadings.map(Math.abs),[.96741114594644384,.92666083494861218,.88499345435254095],2e-7);
  assert.equal(S.oneFactor([[1,2,3],[4,4,4],[1,2,2]]),null);
  const m=S.manova([X.slice(0,4),X.slice(4,8),X.slice(8)]);
  close([m.pillai,m.statistic,...m.df,m.p],[1.2613586874391451,4.5537977761395059,6,16,.0070486523181474267]);
  assert.equal(S.manova([[[1,1],[2,2]],[[1,1],[2,2]]]),null);
});

test('12 • R equal-tailed beta intervals, posterior prediction, and prior sensitivity',()=>{
  const posterior=S.betaBinomial(2,3,7,10);
  close(take(posterior,'priorMean a b mean lower upper'),[.4,9,6,.6,.3513801106159915,.82338891001788217]);
  close(S.betaPredictive(3,6,9,6),.23839009287925697);
  close(S.betaQuantile(.975,.5,.5),.99845866686656404);
  close(Array.from({length:7},(_,i)=>S.betaPredictive(i,6,9,6)).reduce((a,b)=>a+b),1);
  assert.ok(S.betaBinomial(20,30,7,10).mean < posterior.mean);
  assert.equal(S.betaBinomial(2,0,7,10),null);
  assert.equal(S.betaBinomial(1,1,11,10),null);
  assert.equal(S.betaBinomial(2,3,0,0).mean,.4);
});

test('06, 07 and 13 • R seeded sample means, confidence-procedure coverage and bootstrap',()=>{
  const pop=Object.freeze([1,2,3,6,10]);
  const sampling=S.sampleMeans(pop,5,1000,42);
  close(sampling.means.slice(0,4),[3,5,4.6,5]);
  close([sampling.mean,sampling.sd],[4.3828,1.4789629784046296]);
  const b=S.bootstrap(pop,1000,42);
  close(take(b,'estimate bias se lower upper'),[4.4,-.0172,1.4789629784046296,1.8,7.4049999999999958]);
  const coverage=S.coverage(5,2,6,1000,314);
  close(coverage.rate,.958);
  assert.ok(coverage.intervals.every(s=>s.covered===(s.lower<=5&&5<=s.upper)));
  assert.equal(S.sampleMeans([1,null],5,50,1),null);
  assert.equal(S.bootstrap([2],1000,1),null);
  assert.equal(S.bootstrap([2,3],100000000,1),null);
  assert.equal(S.coverage(0,1,1,100),null);
});

test('08, 13 • exhaustive versus sampled independent randomization and Monte Carlo error',()=>{
  const p=S.permutation([1,2,3],[4,5,6],'exact');
  close(take(p,'reps extreme p statistic'),[20,2,.1,-3]);
  assert.equal(p.distribution.length,20);
  const q=S.permutation([1,2,3],[4,5,6],100,17);
  close(q.p,(q.extreme+1)/101);
  assert.ok(q.p>0&&q.p<=1);
  assert.deepEqual(q,S.permutation([1,2,3],[4,5,6],100,17));
  assert.notDeepEqual(q.distribution,S.permutation([1,2,3],[4,5,6],100,18).distribution);
  assert.equal(S.permutation([1,2],[],20,1),null);
  assert.equal(S.monteCarlo(.3,20,0),null);
  close(take(S.monteCarlo(.4,1000,272),'hits mcse'),[383,.015491933384829668]);
});

test('13 • R standardized Metropolis walk and rank-normalized split/folded R-hat',()=>{
  const walks=[1,1287,9788,35666].map(seed=>S.metropolis(500,1.5,seed));
  const paths=walks.map(w=>w.chain), d=S.splitDiagnostics(paths);
  close([walks[0].mean,d.rank,d.folded,d.rhat],[-.040330984979993018,1.0099424807624282,1.0061372669751878,1.0099424807624282]);
  assert.ok(walks.every(w=>w.acceptance>0&&w.acceptance<1));
  const conflict=paths.map((path,i)=>path.map(v=>v+10*i));
  assert.ok(S.rhat(conflict)>1.1);
  assert.equal(S.rhat([[2,2,2,2],[2,2,2,2]]),null);
  assert.equal(S.metropolis(1000,0,12),null);
});

test('14 • R nlme random intercept, missingness scenarios and predictive check',()=>{
  const groups=[[1,2,3],[6,7,8],[3,4,6]];
  const fit=S.randomIntercept(groups);
  close([fit.withinSD,fit.betweenSD,...fit.pooled],
    [1.2018505016043362,2.403700340645019,2.1880342837209894,6.8034187033826035,4.3418803462297424],5e-7);
  close(fit.icc,.8);
  const varying=S.partialPool([[2],[2,2,2,2]],2,1,0);
  close(varying.weights,[.2,.5]);
  close(varying.pooled,[.4,1]);
  close(S.partialPool(groups,1,0,3).pooled,[3,3,3]);
  assert.equal(S.randomIntercept([[2],[3,4]]),null);
  const m=S.missingSensitivity([1,3,null,5],[0,4,10]);
  close([m.missing,m.observedMean,...m.scenarios.map(s=>s.mean)],[1,3,2.25,3.25,4.75]);
  close(S.predictiveCheck([1,2,3,3,4,1],0,1,1000,314).tail,.293);
});

test('The browser global runs without GPU, document, storage or network',()=>{
  const scope={};
  vm.runInNewContext(fs.readFileSync(file,'utf8'),scope);
  assert.equal(scope.StatisticsTools.summary([2,5,8]).sd,3);
});

console.log('PASS: '+groups+' statistical groups, '+checks+' numerical comparisons.');
