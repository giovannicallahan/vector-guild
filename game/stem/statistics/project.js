/* A closed, offline workflow for the final capital. Nothing executes player
   text. Structured checks are separate from human judgments about arguments. */
(function(w){
 'use strict';
 const S=w.StatStudy,T=w.StatisticsTools;
 const stages=['protocol','rehearsal','proposal','report','defense','pending','defended'];
 const blank=()=>({status:'protocol',view:0,seen:[],values:{},round:1,reviews:[]});
 const ids=['balanced','incomplete','order','replication'];
 const conditions=['Balanced · 321','Incomplete · 321','Late HH · 321','New draw · 719'];
 const sources={
   simulation:{label:'Telescope calibration · synthetic crossover',x:'Original (ms)',y:'Revised (ms)',source:'Mira calibration generator v1. Two times per fictional station. AB and BA orders randomly allocated.'},
   cars:{label:'Stopping distances · historical',x:'Speed (mph)',y:'Stopping distance (ft)',source:'R datasets::cars, first 12 rows in archive order. Historical observations from the 1920s. https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/cars.html'},
   faithful:{label:'Old Faithful · historical',x:'Eruption (min)',y:'Next wait (min)',source:'R datasets::faithful, first 20 eruptions in archive order. Temporal dependence is possible. https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/faithful.html'}
 };
 const rubric=[
   ['Question and constraints','Specify the units, target, population and feasible scope.','Define the mean change in detection delay among paired stations.'],
   ['Method','Defend the unit, design, assumptions and method against one alternative.','Pair by station and explain why independent samples would ignore a baseline.'],
   ['Evidence and correctness','Match the numerical result and chart to the audited rows.','Show paired differences with a labeled zero reference and their units.'],
   ['Uncertainty and failures','Quantify uncertainty or sensitivity and identify a rival explanation.','Explain how a late-period penalty could change the sign.'],
   ['Reproducibility','Allow another person to recover all inputs, transformations and results.','Give the seed or archive rows and a runnable recipe for the contrast.'],
   ['Communication','Explain the bounded result and respond directly to criticism.','Distinguish evidence in these stations from claims about a whole fleet.']
 ];
 const fields={
   protocol:['target','unit','exclude','sign'],rehearsal:['timeMethod','binaryMethod','contrast','threshold','rival','fresh','check'],
   proposal:['source','seed','question','plan','rule','method'],report:['audit','estimate','scope','figure','analysis','limits','recipe'],defense:['response']
 };
 const valid=(v,n=800)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
 const num=v=>typeof v==='string'&&/^[+−-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim())?Number(v.replace('−','-')):NaN;
 // Only explicit v2 registrations get the new samples. The two bands are
 // disjoint and the stride is coprime to 400000, beyond the journal limit.
 function seed(i,p){
   if(p?.rehearsal!==2)return i===3?719:321;
   return 100000+(50102+154859*p.attempt)%400000+(i===3?400000:0);
 }
 function sample(i,p){
   const id=seed(i,p),raw=S.generate(id,S.datasets[i]||'balanced'),data=S.audit(raw);
   return {id,raw,data,summary:S.analyze(data)};
 }
 function study(i,p){
   const a=sample(i,p);
   return {...a,sensitivity:S.analyze(a.data,false),accuracy:S.binary(a.data)};
 }
 function decision(t){
   if(t.upper<0)return 'negative';
   if(t.lower>40)return 'above';
   if(t.lower<=0)return t.upper>=40?'both':'unclear';
   return t.upper>=40?'cross':'below';
 }
 function reviewRehearsal(p){
   const a=p.values;
   if(p.seen.length!==4)return {message:'Inspect all four files. Check trial counts, order and the repeat sample.'};
   if(!fields.rehearsal.every(k=>valid(a[k])))return {message:'Complete each entry before submitting the analysis.'};
   if(!Number.isFinite(num(a.contrast)))return {message:'Enter a signed number for the interaction in milliseconds.'};
   const wrong=message=>({repeat:true,message:message+' Try two fresh samples. The three sample answers have been cleared.'});
   if(a.timeMethod!=='within')return wrong('Which measurements share a participant? Preserve those dependencies.');
   if(a.binaryMethod!=='logit')return wrong('Check the possible outcomes for one accuracy trial and who contributed it.');
   const t=sample(0,p).summary.interaction;
   if(Math.abs(num(a.contrast)-t.estimate)>.0200000001)return wrong('Check the order of subtraction and use the balanced file.');
   if(a.threshold!==decision(t))return wrong('Use both ends of the balanced interval. Compare each with zero and with 40 ms.');
   if(a.rival!=='order')return wrong('Look for a condition whose timing differs systematically from the others.');
   const repeat=sample(3,p).summary.interaction;
   if(a.fresh!==(repeat.lower>0?'positive':repeat.upper<0?'negative':'spans'))return wrong('Build a separate interval from the repeat sample and its own margin.');
   if(a.check!=='different')return wrong('Count the people with four observed cells, then those with all 32 valid trials.');
   return {message:''};
 }
 function pairData(seed){
   let n=seed;
   const random=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296);
   const x=[],y=[],order=[];
   for(let i=0;i<18;i++){
     const base=320+random()*100,revFirst=random()<.5;
     order.push(revFirst?'BA':'AB');
     x.push(Math.round(base+random()*30+(revFirst?7:0)));
     y.push(Math.round(base-10+random()*30+(revFirst?0:7)));
   }
   return {x,y,order};
 }
 function dataset(v){
   if(v.source==='simulation')return pairData(Number(v.seed));
   if(v.source==='cars')return {x:[4,4,7,7,8,9,10,10,10,11,11,12],y:[2,10,4,22,16,10,18,26,34,17,28,14]};
   if(v.source==='faithful')return {x:[3.6,1.8,3.333,2.283,4.533,2.883,4.7,3.6,1.95,4.35,1.833,3.917,4.2,1.75,4.7,2.167,1.75,4.8,1.6,4.25],
     y:[79,54,74,62,85,55,88,85,51,85,54,84,78,47,83,52,62,84,52,79]};
   throw Error('Unknown archive');
 }
 function results(v){
   const {x,y,order}=dataset(v),source=sources[v.source],paired=!!order;
   const measure=(a,b)=>paired?T.mean(b.map((e,i)=>e-a[i])):T.pairs(a,b)[v.method];
   const estimate=measure(x,y),sensitivity=x.map((_,i)=>measure(x.filter((_,j)=>j!==i),y.filter((_,j)=>j!==i)));
   const names=x.map((_,i)=>(paired?'S':'R')+(i+1));
   const rows=x.map((a,i)=>[names[i],a,y[i],...(paired?[order[i],y[i]-a]:[])]);
   const labels=['ID',source.x,source.y,...(paired?['Sequence','B − A (ms)']:[])];
   const tab=[['id','x','y',...(paired?['order','difference']:[])],...rows].map(r=>r.join(',')).join('\n')+'\n';
   const fit=paired?null:T.regression(x,y),interval=paired?T.meanCI(y.map((e,i)=>e-x[i])):null;
   const unit=paired?'ms':v.method==='pearson'?'correlation':v.source==='cars'?'ft per mph':'min per min';
   const formula=paired?'mean(d$y - d$x)':v.method==='pearson'?'cor(d$x,d$y)':'unname(coef(lm(y~x,d))[2])';
   const r='d <- read.csv("observations.csv")\nmeasure <- function(d) '+formula+'\nprint(measure(d))\nprint(range(sapply(seq_len(nrow(d)), function(i) measure(d[-i,]))))'+(paired?'\nprint(t.test(d$y,d$x,paired=TRUE))':'\nplot(d$x,d$y)\nabline(lm(y~x,d))');
   const plots=paired?[
     {kind:'paired',values:x.map((a,i)=>[a,y[i]]),labels:names,unit:'Time (ms)',axis:'Settings A and B',ticks:['A','B']},
     {kind:'deviation',values:y.map((e,i)=>e-x[i]),labels:names,unit:'Change (ms)',mean:0,reference:'Zero'}
   ]:[
     {kind:'scatter',x,y,xLabel:source.x,yLabel:source.y,fit:fit.coefficients},
     {kind:'scatter',x:fit.fitted,y:fit.residuals,xLabel:'Fitted '+source.y,yLabel:'Residual'}
   ];
   return {labels,rows,tab,estimate,unit,lo:Math.min(...sensitivity),hi:Math.max(...sensitivity),interval,r,plots};
 }
 function challenge(v){
   return v.source==='simulation'?'Could the order of testing explain the change? Compare AB with BA and say what would weaken your claim.':
     v.source==='cars'?'Someone applies your result to present-day motorway speeds. Which parts of that argument fail? Refer to the observed range.':
     'A visitor expects the same prediction precision next season. Address clustering, adjacent observations and the limits of this sample.';
 }
 function check(p){
   const a=p.values,section=p.status;
   if(!fields[section])return 'This project is awaiting an independent decision.';
   if(section==='protocol'){
     if(a.target!=='both')return 'Plan both response time and correctness. Faster responses may carry a cost.';
     if(a.unit!=='person')return 'Use one independent contrast per participant. Trial rows share baselines.';
     if(a.exclude!=='declared')return 'Lock the device bounds, missingness rule and duplicate policy before seeing outcomes.';
     if(!['positive','negative','zero','unsure'].includes(a.sign))return 'Predict the interaction direction. This prediction is unscored.';
   }
   if(section==='rehearsal'){
     if(p.rehearsal===2)return reviewRehearsal(p).message;
     if(p.seen.length!==4)return 'Inspect all four versions. Compare the incomplete archive with the second seed.';
     if(a.timeMethod!=='within')return 'The same 12 participants contributed all four means. Preserve the matching structure.';
     if(a.binaryMethod!=='logit')return 'Model trial correctness as binary and allow participant baselines.';
     if(!(Math.abs(num(a.contrast)-31.2604166667)<=.02))return 'For seed 321 subtract the low-physical cognitive cost from the high-physical cost. Enter the result in ms.';
     if(a.threshold!=='below')return 'Compare the full interval with zero and the 40 ms decision threshold.';
     if(a.rival!=='order')return 'Find which condition is confined to the final eight trials.';
     if(a.fresh!=='spans')return 'Check the endpoints around zero for the new seed. Uncertainty can change across runs.';
     if(a.check!=='different')return 'Compare the number of participants with eight valid trials per cell against those with at least one.';
   }
   if(section==='proposal'){
     if(!Object.hasOwn(sources,a.source))return 'Select a documented dataset.';
     const matched=a.source==='simulation';
     if(matched&&(!/^\d{4,6}$/.test(a.seed||'')||num(a.seed)<1000))return 'Give your new simulation a seed from 1000 to 999999.';
     if(![a.question,a.plan,a.rule].every(x=>valid(x)))return 'Record your question, plan and audit rules before opening the data.';
     if(matched?a.method!=='paired':!['slope','pearson'].includes(a.method))return matched?'The settings share stations. Preserve those pairs.':'These variables describe different quantities. Select an association measure with suitable units.';
   }
   if(section==='report'){
     const r=results(a);
     if(!valid(a.audit))return 'Describe missingness, row identifiers and the observed range.';
     if(!(Math.abs(num(a.estimate)-r.estimate)<=.002))return 'Check the direction, scale and units against the original records.';
     if(a.scope!=='bounded')return 'These data cannot justify a universal effect. Limit the claim to the design and observations.';
     if(!['first','second'].includes(a.figure)||![a.analysis,a.limits,a.recipe].every(x=>valid(x)))return 'Choose a figure and complete the interpretation, uncertainty and reproduction notes.';
   }
   if(section==='defense'&&!valid(a.response))return 'Respond to the specific challenge before submitting your portfolio.';
   if(p.reviews.length){
     const {review,submission}=p.reviews.at(-1);
     const revised=keys=>keys.some(k=>a[k]?.trim()!==submission[k]?.trim());
     const dimensions=[['question','rule'],['plan','method','rule'],['audit','estimate','analysis','figure'],['limits'],['recipe'],['response','analysis']];
     const stages=['proposal','proposal','report','report','report','defense'];
     for(const [i,score] of review.scores.entries()){
       if(score<2&&section===stages[i]&&!revised(dimensions[i]))return 'Revise '+rubric[i][0].toLowerCase()+' using your reviewer’s evidence.';
     }
     if(section==='defense'&&!review.critiqueAccepted&&!revised(['response']))return 'Address the unresolved critique in a revised response.';
   }
   return '';
 }
 function reference(p){
   const entries=Object.keys(p.values).sort().map(k=>[k,p.values[k]]);
   const modern=p.rehearsal===2;
   const doc=JSON.stringify(modern?[p.attempt,p.rejected,entries]:entries);
   let code=7;for(let i=0;i<doc.length;i++)code=(Math.imul(code,31)+doc.charCodeAt(i))>>>0;
   return 'U01-P01-C15-v'+(modern?2:1)+'-'+p.round+'-'+code.toString(36);
 }
 function change(previous,a){
   const p=previous||blank(),current=p.status;
   if(!a||typeof a!=='object')return previous;
   if(a.type==='edit'&&fields[current]?.includes(a.key)&&typeof a.value==='string'&&a.value.length<=800&&a.value!==p.values[a.key]&&
       !(p.reviews.length&&['source','seed'].includes(a.key)))
     return {...p,values:{...p.values,[a.key]:a.value}};
   if(a.type==='view'&&current==='rehearsal'&&Number.isInteger(a.index)&&ids[a.index]&&p.view!==a.index)
     return {...p,view:a.index,seen:[...new Set([...p.seen,a.index])]};
   if(a.type==='rejected'&&current==='rehearsal'){
     const result=p.rehearsal===2?reviewRehearsal(p):{message:check(p)};
     if(!result.message)return previous;
     const rejected=(p.rejected||0)+1;
     if(!result.repeat)return {...p,rejected};
     const {contrast,threshold,fresh,...values}=p.values;
     return {...p,values,rejected,attempt:p.attempt+1,seen:[0],view:0};
   }
   if(a.type==='advance'&&fields[current]&&!check(p)){
     if(a.rehearsal!==undefined&&(current!=='protocol'||a.rehearsal!==2))return previous;
     const revision=a.rehearsal===2?{rehearsal:2,attempt:0,rejected:0}:{};
     return {...p,...revision,status:stages[stages.indexOf(current)+1],seen:current==='protocol'?[0]:p.seen};
   }
   if(a.type==='review'&&current==='pending'){
     const r=a.review;
     if(!r||r.reference!==reference(p)||!valid(r.reviewer,80)||r.independent!==true||typeof r.critiqueAccepted!=='boolean'||
       !Array.isArray(r.scores)||r.scores.length!==6||!r.scores.every(x=>Number.isInteger(x)&&x>=0&&x<=3)||
       !Array.isArray(r.evidence)||r.evidence.length!==6||!r.evidence.every(x=>valid(x))||!valid(r.comment))return previous;
     const ok=r.scores.every(x=>x>=2)&&r.critiqueAccepted;
     const retry=r.scores[0]<2||r.scores[1]<2?'proposal':'report';
     return {...p,status:ok?'defended':retry,round:p.round+Number(!ok),reviews:[...p.reviews,{review:r,submission:p.values}]};
   }
   return previous;
 }
 w.StatProject={stages,blank,change,reference,check,conditions,sources,rubric,results,study,sample,seed,challenge,fields};
})(globalThis);
