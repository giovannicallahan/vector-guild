/* Independent prompt review for countries 05–09.
   Read only the lesson definitions. No scoring, simulation or lab code.
   Run STEM_ORACLE_R=1 node qa/stem/inference-oracle.test.js for base R checks. */
'use strict';
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
require('../../game/stem/statistics/lessons.js');
require('../../game/stem/statistics/inference.js');
const { catalog } = globalThis.StatLessons;
const near = (a,b,key) => assert.ok(Number.isFinite(a) && Math.abs(a-b)<1e-10, key+' expected '+b+' got '+a);
const pct = (good,total) => good/total*100;
const mean = xs => xs.reduce((s,x)=>s+x,0)/xs.length;
const margin = n => 1 / Math.sqrt(n); // Units of the fixed critical value times known SD.
const product = (A,B) => A.flatMap(a=>B.map(b=>[a,b]));
const colors = ['R','B'];
const paths = product(colors,colors);
const committee = product([1,2,3,4,5,6],[1,2,3,4,5,6]).filter(([a,b])=>a<b);
const hitCounts = [0,0,0,0].reduce(xs=>xs.flatMap(v=>[v,v+1]),[0]);
const assignments = [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]];
const storm = {caught:200*.9, false:(1000-200)*.1};
const paired = [11,13,21].map((x,i)=>x-[9,12,15][i]);
let needed = 1;
while(margin(needed) > margin(25)/2) needed++;
const expected = {
  'events.1':[pct(paths.filter(([a,b])=>a!==b).length,paths.length),'%'],
  'complement.1':[pct(1-.18,1),'%'],
  'addition.1':[(42-17)+17+(35-17),'photos'],
  'conditional.1':[pct(5,20),'%'],
  'counting.1':[committee.length,'committees'],
  'bayes.1':[pct(9,9+99),'%'],
  'capital05.1':[9+99,'periods'],
  'capital05.2':[pct(storm.caught,storm.caught+storm.false),'%'],
  'expectation.1':[0*.8+10*.2,'files'],
  'binomial.1':[pct(hitCounts.filter(k=>k===1).length,hitCounts.length),'%'],
  'poisson.1':[6*20/60,'particles'],
  'normal.1':[(120-100)/10,'SD'],
  'simulation.2':[pct(47,500),'%'],
  'sampling.1':[200*12/12,'means'],
  'capital06.1':[10*.02,'links',.001],
  'parameters.2':[pct(34,40),'%'],
  'estbias.1':[52-50,'g'],
  'se.1':[Math.sqrt(25*15**2)/25,'ms'],
  'intervals.1':[(26-18)/2,'min'],
  'coverage.1':[pct(96,100),'%'],
  'precision.1':[needed,'draws'],
  'capital07.1':[pct(474,500),'%'],
  'randomization.1':[pct(2,assignments.length),'%'],
  'effects.2':[(24-20)/8,'SD',.001],
  'power.1':[pct(1-.9,1),'%'],
  'multiplicity.1':[.05/10,'probability',.00001],
  'capital08.1':[Math.min(1,.02*8),'probability',.001],
  'independent.2':[(26-20)/3,'SE units'],
  'paired.1':[8*2/2,'pairs'],
  'paired.2':[mean(paired),'units'],
  'categorical.1':[60*30/100,'requests'],
  'anova.2':[28-1-(4-1),'df'],
  'factorial.1':[8-2,'s'],
  'repeated.1':[10*4/4,'people'],
  'capital09.1':[7-1,'s']
};
const seenNumbers = new Set();
for(const lesson of Object.values(catalog)) {
  lesson.cases.forEach((task,i)=>{
    if(!task.numeric)return;
    const key = lesson.id+'.'+(i+1), ref = expected[key];
    assert.ok(ref,key+' has no independent calculation');
    const [number,unit,tolerance=(ref[1]==='%'?.050000001:0)] = ref;
    near(task.numeric.answer,number,key);
    assert.equal(task.numeric.unit,unit,key+' scale');
    assert.ok(task.numeric.tolerance>=0 && task.numeric.tolerance<=tolerance,key+' excessive tolerance');
    if(unit==='%'){
      assert.match(task.numeric.label,/one decimal place/i,key);
      const rounded=Math.round(number*10)/10;
      assert.ok(Math.abs(number-rounded)<=task.numeric.tolerance+1e-12,key+' must accept one decimal place');
      for(const adjacent of [rounded-.1,rounded+.1]){
        assert.ok(Math.abs(number-adjacent)>task.numeric.tolerance,key+' must reject adjacent tenths');
      }
    }
    seenNumbers.add(key);
  });
}
assert.deepEqual(seenNumbers,new Set(Object.keys(expected)));
assert.equal(seenNumbers.size,35);

// Counterexamples and direction checks independent of the multiple-choice text.
near(.8*.05,.2*.2,'contribution of each lens to total blur');
near(.3*.2/(.3*.2+.3*.8),.2,'equal alert likelihood preserves prevalence');
const positivePredictiveValue = rate => .9*rate/(.9*rate+.1*(1-rate));
assert.ok(positivePredictiveValue(.01)<positivePredictiveValue(.2));
// Fewer events alone can still mean higher prevalence if the denominator shrinks.
assert.ok(9<10 && positivePredictiveValue(9/100)>positivePredictiveValue(10/1000));
near(0*.5+8*.5,4,'equal expected scores');
assert.ok(.999**30>.97,'normal approximation fails for rare events at n=30');
near(Math.sqrt(25/100),.5,'standard error under quadrupled sample');
assert.deepEqual(paired,[2,1,6]);
near(4*.5-4*.5,0,'opposing simple effects cancel');
near(3-3,0,'parallel changes');
assert.ok(.012>.05/10 && .02*8>.05,'screening does not establish a family-level discovery');
assert.equal(4-4,0,'unreplicated four-cell interaction has no residual degrees of freedom');

// A unique phrase for each independently identified conclusion and supporting reason.
// The definitions store the keyed alternatives first, before the UI shuffles them.
// Require that each phrase also excludes every distractor in the same field.
const reviewed = new Set();
let comparisons=0;
function review(id,...pairs){
  assert.ok(!reviewed.has(id) && catalog[id],id);
  assert.equal(catalog[id].cases.length,3,id);
  assert.equal(pairs.length,6,id);
  catalog[id].cases.forEach((task,i)=>{
    [task.choices,task.reasons].forEach((set,j)=>{
      const expectedPhrase = pairs[2*i+j];
      const hits = set.flatMap((s,idx)=>expectedPhrase.test(s)?[idx]:[]);
      assert.deepEqual(hits,[0],id+'.'+(i+1)+' '+expectedPhrase+' vs '+set.join(' | '));
      comparisons++;
    });
  });
  reviewed.add(id);
}

// 05. Probability, complements, counts and conditional updates.
review('events',/^RB and BR$/, /either slot/, /^40%$/, /0\.3 and 0\.1/, /skies agree/, /pairs match/);
review('complement', /One or more/, /nonzero count/, /^1 − 0\.8 × 0\.8$/, /both launches must be on time/i, /at most 12/, /excludes equality/);
review('addition', /Single-tag and shared/, /shared photo contributes once/, /^85%$/, /cannot coincide/, /At least 30%/, /union cannot exceed/);
review('conditional', /^20 fog/, /limits the log to fog/, /^9\/15$/, /Only crystals/, /No dusk rate/, /denominator is zero/);
review('independence', /^Yes$/, /equals the product/, /Exclusive and dependent/, /falls to zero/, /½ to ⅓/, /one gold remains/);
review('counting', /Divide 6 × 5 by 2/, /two orders/, /^12$/, /leave three second/, /4 × 4 × 4/, /retains all four/);
review('bayes', /108 warnings/, /either branch/, /equally likely/, /Each lens contributes 4%/, /^20%$/, /preserves the mix/);
review('capital05', /less likely than calm/, /false alarms outnumber true alarms.*ring raises the storm probability/i, /more common/, /180 true and 80 false/, /lower share/, /rarer event/);

// 06. Outcomes, probability laws, simulation and sampling distributions.
review('random', /^0, 1, 2$/, /count of zero/, /idealized time/, /another time may occur/, /equal probability/, /single value/);
review('expectation', /average over many/, /weights each count/, /Same mean, different risk/, /second plan varies/, /loss of 1/, /including failures/);
review('binomial', /4 × \(½\)⁴/, /sole hit/, /outcomes are linked/, /common switch/, /attempts varies/, /length itself/);
review('poisson', /third of the hourly/, /third of an hour/, /Investigate clustering/, /exceeds the simple/, /Poisson with mean 3/, /add their means/);
review('normal', /Right of the standardized threshold/i, /only the upper tail/, /^It decreases$/, /closer in SD units/, /represents an interval/, /rounds to the same/);
review('simulation', /run is reproducible/, /same stream/, /Finite-run variation/, /counts fluctuate/, /Dependence in the model/, /assumed model/);
review('sampling', /^One survey mean$/, /twelve values to one/, /^It halves$/, /one over the square root/, /estimate of the sampling distribution/, /same sampling law/);
review('clt', /Variation of sample means/, /soften skew/, /share one random/, /single observation/, /mass at zero/, /0\.03 expected/);
review('capital06', /Exact binomial zero/, /few expected drops/, /^Poisson count$/, /without imposing a maximum/, /above 219\.5/, /whole 220 bin/);

// 07. Estimation, bias and repeated-coverage definitions.
review('parameters', /Estimate of the archive/, /subset of the target/, /fraction in the fleet/, /460 other/, /target population/, /future target uncertain/);
review('estbias', /Upward bias/, /exceeds the target/, /error is possible/, /centered sampling distribution/, /bias persists/, /omits the less favorable/);
review('se', /Spread of repeated sample means/, /divides the raw SD/, /Shrink by half/, /square root of sample size doubles/, /can move together/, /link readings/);
review('intervals', /Population mean travel/, /uncertainty about a mean/, /Wilson interval/, /miss a positive/, /99% one is wider/, /larger critical/);
review('coverage', /Empirical coverage/, /fixed target/, /sampling variation/, /long-run chance/, /excludes dim stars/, /biased toward bright/);
review('precision', /Multiply it by four/, /inverse square root/, /^39 completed/, /Rounding down would/, /Four times/, /square of SD/);
review('capital07', /Close to the promised/, /differ slightly/, /targets 95% coverage/, /varies the endpoints/, /Correct the offset/, /shifted reading/);

// 08. Test direction, assignment-aware tests, tails, size, power and families.
review('hypotheses', /50 versus mean ≠ 50/, /Both population departures/, /^Mean > 7/, /Only increased/, /exploratory/, /using the observed data/);
review('randomization', /Both extreme assignments/, /absolute gaps/, /within each pair/, /within-pair exchanges/, /same treatment label/, /Classrooms received/);
review('pvalues', /3% of null results/, /assumes the null/, /evidence is inconclusive/, /substantial effects compatible/, /They are equal/, /absolute distance/);
review('effects', /whole interval falls below/, /upper endpoint is short/, /positive gain/, /SD sets the comparison scale/, /^The second$/, /gains 5 units/);
review('errors', /^Type I error$/, /true null was rejected/, /^Type II error$/, /test missed/, /^Type II$/, /one minus power/);
review('power', /Detection in about 90%/, /specific saving/, /Power falls/, /farther from zero/, /more independent units/, /reduce the SE/);
review('multiplicity', /^No$/, /0\.05 divided by ten/, /Holm familywise/, /at least one false rejection/, /Benjamini.Hochberg/, /false discovery rate/);
review('capital08', /exploratory lead/, /misses the family level/, /fresh powered study/, /fixes the stopping rule/, /Randomize many schools/, /site effects/);

// 09. Independent groups, pairs, sparse tables, effects and repeated observations.
review('independent', /Welch two-sample/, /unequal variances/, /A is slower/, /A took longer/, /School and selection/, /confounds workshop/);
review('paired', /one within-operator difference per operator/i, /Operator identity/, /^2, 1, 6$/, /its baseline from its follow-up/, /recover the original links/, /invents dependence/);
review('categorical', /overall failure share/, /same conditional failure/, /exact method/, /Sparse expected counts/, /repeated response/, /matched analysis/);
review('anova', /Some population means differ/, /requires all means/, /^3$/, /three independent contrasts/, /^It halves$/, /denominator doubles/);
review('factorial', /load-by-cooling interaction/, /contrast changes with load/, /opposite simple effects/, /signed changes cancel/, /^Zero$/, /effects are parallel/);
review('repeated', /repeated-measures comparison/, /same reviewer/, /Sphericity/, /variances of all pairwise/, /counterbalance order/, /Practice may track/);
review('alternatives', /Welch.s mean/, /distinct variance estimates/, /Verify units and provenance/, /genuine rare response/, /whole crews/, /exchanges of crews/);
review('capital09', /two-factor model with interaction/, /interaction compares/, /difference of differences per operator/, /within-person contrast/, /request replication/, /no within-cell error/);
assert.deepEqual(reviewed,new Set(Object.keys(catalog)));
assert.equal(reviewed.size,40);
assert.equal(comparisons,240);

// A necessary comparison must be part of the scene, including on a direct revisit.
const scene=(id,index)=>catalog[id].cases[index-1].scene;
assert.match(scene('capital05',3),/lower event rate per observation period/i);
assert.match(scene('capital05',3),/same sensitivity.*same nonzero false-positive rate/i);
assert.match(scene('capital07',2),/95% confidence interval/i);
assert.match(scene('capital09',1),/multiple independent devices per cell/i);
assert.match(scene('capital09',1),/each device used once/i);

if(process.env.STEM_ORACLE_R==='1'){
  // These are independently entered R fixtures, not serialized JS answers.
  // Derive through distribution functions, contingency tables and fitted models.
  const program=String.raw`
out <- function(id, x) cat(id, sprintf("%.16g", x), "\n")
out("events.1", 100 * dbinom(1,2,.5))
out("complement.1", 100 * pbinom(0,1,.18))
out("addition.1", length(union(seq_len(42),26:60)))
out("conditional.1", 100 * mean(c(rep(TRUE,5),rep(FALSE,15))))
out("counting.1", choose(6,2))
out("bayes.1", 100 * prop.table(c(9,99))[1])
out("capital05.1", sum(c(9,99)))
rings <- cbind(storm=c(180,20), clear=c(80,720))
out("capital05.2", 100 * prop.table(rings,1)[1,1])
out("expectation.1", weighted.mean(c(0,10),c(.8,.2)))
out("binomial.1", 100 * dbinom(1,4,.5))
out("poisson.1", sum((0:60) * dpois(0:60,6/3)))
out("normal.1", qnorm(pnorm(120,100,10)))
out("simulation.2", 100 * binom.test(47,500)$estimate)
out("sampling.1", length(colMeans(matrix(seq_len(2400),12,200))))
out("capital06.1", sum((0:10) * dbinom(0:10,10,.02)))
out("parameters.2", 100 * binom.test(34,40)$estimate)
out("estbias.1", diff(c(50,52)))
out("se.1", sqrt(sum(rep((15/25)^2,25))))
out("intervals.1", 26-mean(c(18,26)))
out("coverage.1", 100 * binom.test(96,100)$estimate)
n <- 1:200
out("precision.1", min(n[qnorm(.975)/sqrt(n) <= qnorm(.975)/sqrt(25)/2]))
out("capital07.1", 100 * binom.test(474,500)$estimate)
out("randomization.1", 100 * 2/ncol(combn(1:4,2)))
out("effects.2", diff(c(20,24))/8)
out("power.1", 100 * pbinom(0,1,.9))
out("multiplicity.1", uniroot(function(p) p.adjust(p,"bonferroni",n=10)-.05,c(0,.05))$root)
out("capital08.1", p.adjust(.02,"bonferroni",n=8))
# Independent example realizing means 26 and 20, SE of the difference 3.
a <- 26 + c(-1,1)*sqrt(4.5)
b <- 20 + c(-1,1)*sqrt(4.5)
out("independent.2", t.test(a,b)$statistic)
out("paired.1", length((2:9)-(1:8)))
out("paired.2", t.test(c(11,13,21),c(9,12,15),paired=TRUE)$estimate)
out("categorical.1", chisq.test(matrix(c(20,40,10,30),2,byrow=TRUE))$expected[1,1])
group <- gl(4,7)
out("anova.2", df.residual(lm(seq_along(group) ~ group)))
loadLevel <- c(0,0,1,1)
cool <- c(0,1,0,1)
saving <- c(0,2,0,8)
out("factorial.1", coef(lm(saving ~ loadLevel * cool))[4])
out("repeated.1", nlevels(gl(10,4)))
inside <- c(0,0,1,1)
fan <- c(0,1,0,1)
gain <- c(0,1,0,7)
out("capital09.1", coef(lm(gain ~ inside * fan))[4])
stopifnot(nrow(faithful)==272, binom.test(0,12)$conf.int[2] > 0,
          abs(pbinom(219,400,.5,lower.tail=FALSE)-pnorm(219.5,200,10,lower.tail=FALSE)) < .001,
          dbinom(0,30,.001) > .97, pt(-2,11)==pt(2,11,lower.tail=FALSE),
          qt(.995,11)>qt(.95,11), pnorm(120,100,10,lower.tail=FALSE) < .023)
`;
  const result = execFileSync('Rscript',['--vanilla','-e',program],{encoding:'utf8'});
  const checked = new Set();
  for(const row of result.trim().split('\n')){
    const [key,v] = row.trim().split(/\s+/);
    assert.ok(Object.hasOwn(expected,key) && !checked.has(key),key);
    near(Number(v),expected[key][0],key+' in base R');
    checked.add(key);
  }
  assert.deepEqual(checked,seenNumbers);
  console.log('ok',checked.size,'base R references and supplementary distribution checks');
}
console.log('ok',reviewed.size,'lessons,',comparisons/2,'cases,',comparisons,'claim and reason checks,',seenNumbers.size,'numerical answers with units');
