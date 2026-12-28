/* Planet geography and teaching order. The numeric IDs are geography only.
   City concepts are permanent, independent of ordering or translated names. */
(function(w,make){if(typeof module!=='undefined'&&module.exports)module.exports=make();else w.StatisticsAtlas=make()})(globalThis,function(){
 'use strict';
 const data=[
 [
  "Foundations",
  "Charter Hall",
  "cases/Record Bay/Cases and variables/Logbook Office;variables/Signal Dock/Category or measurement?/Sensor Loft;scales/Calibration Point/Scales of measurement/Standards Lab;population/Census Sound/Population and sample/Census House;bias/Shadow Cove/Sampling bias/Survey Office;design/Trial Island/Observation and experiment/Assignment Lab;ethics/Trust Haven/Data ethics/Consent Archive"
 ],
 [
  "Descriptive Statistics",
  "Atlas Newsroom",
  "tallies/Beacon Wharf/Tally marks/Counting Room;frequency/Request City/Frequency tables/Records Hall;relative/Proportion Pier/Relative frequency/Ratio Studio;cumulative/Threshold Hills/Cumulative frequency/Threshold Observatory;bars/Label Port/Bar charts/Chart Studio;histogram/Bin Terrace/Histograms/Bin Workshop;shape/Skyline/Distribution shape/Profile Tower;mean/Balance Bay/Mean/Balance Lab;median/Midpoint/Median/Sorting Office;mode/Signal Peak/Mode/Relay Station"
 ],
 [
  "Variability",
  "National Research Center",
  "range/Range Harbor/Range and extremes/Tide Gauge;quartiles/Quartile Valley/Quartiles, IQR and box plots/Box Plot Lab;deviations/Deviation Heights/Deviations from the mean/Balance Bridge;variance/Variance District/Squared deviations and variance/Denominator Lab;sigma/Sigma City/Standard deviation/Precision Works;zscores/Standardization Ridge/Z-scores/Scale Converter"
 ],
 [
  "Relationships",
  "Evidence Council",
  "pairs/Twin Harbors/Paired data/Link Station;scatter/Point Vale/Scatterplots/Point Studio;covariance/Confluence/Covariance/Co-movement Lab;pearson/Line City/Pearson correlation/Linear Observatory;spearman/Rank Rise/Spearman correlation/Ordering Lab;confounding/Fork Cape/Confounding/Causal Archive;nonlinear/Arc Valley/Nonlinear patterns/Curve Observatory"
 ],
 [
  "Probability",
  "Alarm Observatory",
  "events/Outcome Bay/Events/Sample Space Lab;complement/Inverse Ridge/Complements/Gatehouse;addition/Overlap Lake/Addition rule/Union Hall;conditional/Filter Gorge/Conditional probability/Branching Lab;independence/Signal Fork/Independence/Signal Tower;counting/Choice Basin/Counting/Combinations Lab;bayes/Beacon Strait/Bayes’ theorem/Alarm Lab"
 ],
 [
  "Distributions",
  "Forecast Center",
  "random/Chance City/Random variables/Outcome Converter;expectation/Long Run/Expectation/Weighted Balance;binomial/Trial Moor/Binomial model/Success Counter;poisson/Arrival Bay/Poisson model/Event Clock;normal/Bell Peak/Normal model/Area Lab;simulation/Replay Point/Simulation/Seed Bank;sampling/Sample Sound/Sampling distributions/Replicate Hall;clt/Limit Heights/Central limit theorem/Mean Observatory"
 ],
 [
  "Estimation",
  "Interval Institute",
  "parameters/Target Bay/Parameters and estimates/Estimate Studio;estbias/Offset Ridge/Estimator bias/Calibration Lab;se/Error Harbor/Standard error/Resampling Lab;intervals/Interval Point/Confidence intervals/Interval Builder;coverage/Net Valley/Repeated coverage/Survey Simulator;precision/Precision Hills/Precision and sample size/Planning Hall"
 ],
 [
  "Hypothesis Testing",
  "Findings Bureau",
  "hypotheses/Claim Lake/Null and alternative/Claim Desk;randomization/Shuffle Bay/Randomization tests/Assignment Table;pvalues/Tail Crest/P-values/Tail Lab;effects/Impact City/Effect sizes/Impact Gauge;errors/Decision Fork/Type I and II errors/Decision Matrix;power/Detection Point/Power/Design Console;multiplicity/Signal Array/Multiple comparisons/Correction Lab"
 ],
 [
  "Experimental Analysis",
  "Trial Council",
  "independent/Group Plains/Independent t-tests/Group Bench;paired/Twin Valley/Paired t-tests/Pairing Lab;categorical/Cell City/Categorical comparisons/Contingency Hall;anova/Factor Point/One-way ANOVA/Variation Lab;factorial/Interaction Ridge/Factorial designs/Factor Grid;repeated/Return Bay/Repeated measures/Subject Archive;alternatives/Robust Cape/Assumptions and alternatives/Robustness Studio"
 ],
 [
  "Regression",
  "Prediction Center",
  "linear/Slope City/Simple regression/Line Fitter;multiple/Control Bay/Multiple regression/Predictor Bench;residuals/Trace Valley/Residuals/Diagnostic Plot;adjustment/Adjustment Ridge/Confounding in regression/Covariate Lab;interaction/Crossing Point/Interactions/Slope Comparator;logistic/Odds Harbor/Logistic regression/Probability Console;validation/Holdout Isle/Validation and leakage/Validation Gate"
 ],
 [
  "Multivariate Statistics",
  "Dimension Observatory",
  "matrix/Vector Port/Vector and matrix bridge/Matrix Workshop;matrixcov/Covariance Basin/Covariance matrices/Matrix Archive;scaling/Unit Point/Scaling/Scale Studio;pca/Principal Heights/Principal components/Projection Lab;factor/Latent Springs/Factor analysis/Measurement Lab;manova/Joint City/MANOVA/Joint Test Lab"
 ],
 [
  "Bayesian Statistics",
  "Posterior Observatory",
  "prior/Belief Harbor/Priors/Prior Workshop;likelihood/Data Summit/Likelihood/Evidence Lens;posterior/Update Valley/Posterior updating/Update Lab;credible/Mass Ridge/Credible intervals/Interval Lens;prediction/Future Cape/Posterior prediction/Prediction Lab;sensitivity/Prior Fork/Prior sensitivity/Sensitivity Lab"
 ],
 [
  "Computational Statistics",
  "Replication Center",
  "units/Cluster Harbor/Resampling units/Unit Selector;bootstrap/Resample Bay/Bootstrap/Replacement Lab;permutation/Exchange Isle/Permutation/Shuffle Bench;mcerror/Noise Valley/Monte Carlo error/Precision Console;mcmc/Chain Point/Markov chain Monte Carlo/Transition Lab;convergence/Mixing Ridge/Convergence diagnostics/Trace Observatory"
 ],
 [
  "Statistical Modeling",
  "Model Council",
  "hierarchy/Layer City/Hierarchy/Nesting Lab;mixed/Subject Cove/Mixed effects/Random Effects Lab;pooling/Shrinkage Bay/Partial pooling/Group Comparator;comparison/Model Point/Model comparison/Validation Studio;missing/Gap Valley/Missing data/Audit Lab;robustness/Scenario Fork/Sensitivity/Scenario Lab;predictive/Replica Heights/Predictive checks/Replica Archive"
 ],
 [
  "Research Institute",
  "Public Atlas Defense",
  "question/Question Bay/Research questions/Question Studio;study/Design City/Study design/Protocol Lab;plan/Plan Ridge/Analysis plans/Registry;quality/Archive Harbor/Data quality/Quality Gate;reproducible/Open Point/Reproducibility/Replication Lab;visualization/Chart Bay/Visualization/Graphics Studio;interpretation/Inference Heights/Interpretation/Inference Desk;critique/Peer Valley/Critique/Review Hall"
 ]
];
 const ranks=[
  ['Explorer',1,'Identify cases, variables and categories. Defend the station survey.'],
  ['Apprentice',2,'Build a table and a chart independently and defend your dashboard.'],
  ['Practitioner',3,'Choose summaries and explain spread in the sensor comparison.'],
  ['Analyst',8,'Evaluate relationships, probability, uncertainty and statistical evidence.'],
  ['Specialist',10,'Choose and defend experimental and regression methods.'],
  ['Researcher',11,'Replicate a multivariate, Bayesian or computational investigation.'],
  ['Master',14,'Compare competing models and defend your assumptions and limitations.'],
  ['Scholar',15,'Complete a reproducible project and have its defense reviewed.']
 ];
 const pad=n=>String(n).padStart(2,'0');
 const prereq=n=>n===1?[]:n===12?['10']:n===14?['10','12','13']:n===15?Array.from({length:14},(_,i)=>pad(i+1)):[pad(n-1)];
 // Grouped curriculum topics can support several smaller investigations.
 // Map by the permanent slug, never by localized display name.
 const topics=[
   'cases variables scales population bias design ethics',
   'tallies frequency relative+cumulative bars histogram+shape mean+median+mode',
   'range quartiles deviations variance sigma zscores',
   'pairs scatter covariance pearson+spearman confounding nonlinear',
   'events+complement addition conditional independence counting bayes',
   'random expectation binomial+poisson normal simulation+sampling clt',
   'parameters estbias se intervals coverage precision',
   'hypotheses randomization pvalues effects errors+power multiplicity',
   'independent+paired categorical anova factorial repeated alternatives',
   'linear residuals multiple adjustment+interaction logistic validation',
   'matrix matrixcov scaling pca factor manova',
   'prior+likelihood posterior credible prediction sensitivity',
   'units bootstrap permutation mcerror mcmc convergence',
   'hierarchy mixed pooling comparison missing predictive+robustness',
   'question plan study quality reproducible visualization interpretation+critique'
 ];
 const countries=data.map(([name,capital,topics],i)=>({id:pad(i+1),name,capital,prerequisites:prereq(i+1),
   cities:topics.split(';').map(spec=>{const [id,name,topic,building]=spec.split('/');return {id,name,topic,building,concept:'math.statistics.'+id,country:pad(i+1),version:1}})}));
 for (const [i,c] of countries.entries()){
   c.catalogId='U01-P01-C'+c.id;
   c.cities=topics[i].split(' ').flatMap((group,t)=>group.split('+').map(id=>{
     const item=c.cities.find(x=>x.id===id);
     if(!item)throw Error('Missing city '+id);
     return {...item,catalogId:c.catalogId+'-T'+pad(t+1)};
   }));
 }
 const cities=countries.flatMap(c=>c.cities);
 const city=slug=>cities.find(x=>x.id===slug),country=id=>countries.find(x=>x.id===id);
 const gates=slug=>country(city(slug).country).prerequisites;
 return {countries,cities,ranks,country,city,gates};
});
