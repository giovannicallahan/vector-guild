'use strict';
(function({add,choice,output,bars},S){
 const f=n=>n==null?'Absent':+n.toFixed(3),data=(seed,name)=>S.audit(S.generate(seed,name));
 const seeds=[321,719,503],selector=()=>choice('Generated sample','Seed 321','Seed 719','Seed 503');
 const caseField=()=>choice('Design','Random order','Incomplete archive','HH always last');
 const names=['Cognitive','Physical','Interaction'];
 const context=(i,j=0)=>i===0&&j===0?' '+S.benchmark.note:'';
 add('question',[choice('Compare','Cognitive at low physical demand','Cognitive at high physical demand','Difference of these effects'),choice('Outcome','Decision time','Correct response')],([i,j])=>
   output('Define the question',['Factor or response','Definition'],[['Contrast',['HL − LL','HH − LH','(HH − LH) − (HL − LL)'][i]],['Outcome',j?'0 or 1':'Elapsed ms'],['Independent unit','Participant'],['Scope','Fictional participants']],
    j?'A probability difference and a log odds difference use different scales. Name the scale.':'Higher time means slower decisions. Both differences follow the same sign convention.'));
 add('plan',[choice('Primary population','All valid responses','Correct trials only','Every raw row'),choice('Time rule','150–2000 ms','Delete slowest 10% after seeing effects','No clock validation')],([i,j])=>
   output('Analysis registry',['Rule','What changes'],[['Target',['All valid decisions','Decisions given success','Includes invalid trials'][i]],['Timing',['Fixed in advance','Depends on sample','No bounds'][j]],['Review',i===2||j?'Repair protocol':'Preregister target']],
    i===1?'A conditional target can obscure a speed–accuracy tradeoff. Preserve a parallel accuracy analysis.':j?'A detector error must have an explicit treatment. Selecting a favorable cutoff changes the question.':'Retain the raw file, group by participant and condition, then compute the planned contrast.'));
 add('study',[caseField(),selector()],([k,i])=>{
   const d=data(seeds[i],S.datasets[k]),late=S.labels.map(c=>d.valid.filter(r=>r.cell===c&&r.order>24).length);
   return output('Check sequencing',['Condition','Mean trial','Trials 25–32'],S.labels.map((c,j)=>[c,f(d.order[j]),late[j]]),
    k===2?'Every final block belongs to HH. Fatigue and condition are inseparable.':'Compare early and late representation. Random order can still yield unequal counts.',
    bars(S.labels,late,'Late trials'));
 });
 add('quality',[caseField(),choice('Eligibility','Any usable trial','Four observed cells','All 32 valid')],([k,j])=>{
   const d=data(321,S.datasets[k]),group=[d.people,d.complete,d.balanced][j];
   return output('Audit · '+group.length+' people retained',['ID',...S.labels,'Keep'],d.people.map(p=>[p.person,...p.n,group.includes(p)?'Yes':'No']),
    'Keep the raw file. Excluded '+d.dropped.duplicate+' duplicate, '+d.dropped.missing+' missing and '+d.dropped.invalid+' invalid. '+d.valid.length+' usable trials before the person rule. Each condition requires a mean for the direct contrast.');
 });
 add('reproducible',[selector(),caseField(),choice('Rule','8 trials per cell','At least 1 per cell')],([i,j,k])=>{
   const d=data(seeds[i],S.datasets[j]),a=S.analyze(d,!k);
   return output('Seed '+seeds[i]+' · '+a.n+' participants',['Contrast','Estimate ms','95% low','95% high'],a.effects.map(x=>[x.label,f(x.estimate),f(x.lower),f(x.upper)]),
    'Generator v1. Equal participant weight. Compare an exact rerun with a new seed. Unequal trial counts can change the precision of the means.'+context(i,j),{kind:'interval',values:a.effects.map(x=>[x.lower,x.estimate,x.upper]),target:0,unit:'ms',labels:['A','B','A×B']});
 });
 add('visualization',[selector(),choice('View','Paired cognitive costs','Cell time means','Accuracy proportions')],([i,j])=>{
   const a=S.analyze(data(seeds[i],'balanced')),c=a.cells;
   if(j===0){
     const rows=a.people.map(({person,times:[ll,hl,lh,hh]})=>[person,hl-ll,hh-lh,(hh-lh)-(hl-ll)]);
     return output('Cognitive time cost',['ID','Low ms','High ms','Δ ms'],rows,
       'Follow one person across the two physical demands. The interaction is the mean change across people.',
       {kind:'paired',values:rows.map(x=>x.slice(1,3)),labels:rows.map(x=>x[0]),unit:'Cognitive cost (ms)'});
   }
   const v=c.map(x=>j===1?x.ms.estimate:x.accuracy.estimate),unit=j===1?'Time (ms)':'Correct proportion';
   return output('Same participants · 4 conditions',['Cognitive','Low physical','High physical'],[['Low',f(v[0]),f(v[2])],['High',f(v[1]),f(v[3])]],
    'Compare the two slopes on the same vertical scale.',{kind:'paired',values:[v.slice(0,2),v.slice(2)],labels:['Low physical','High physical'],unit,axis:'Cognitive demand'});
 });
 add('interpretation',[selector(),choice('Analysis','Repeated-measures ANOVA','Paired interaction','Accuracy model')],([i,j])=>{
   const d=data(seeds[i],'balanced'),a=S.analyze(d),t=a.interaction;
   if(j===2){
     const fit=S.binary(d);
     return output('Trial-level binomial model',['Term','Log odds','Odds ratio'],fit?names.map((x,k)=>[x,f(fit.logOdds[k]),f(fit.odds[k])]):[],
       fit?'Participant intercepts control stable individual baselines. The first two effects apply when the other demand is low. Interaction is the ratio of odds ratios. Conditional independence is assumed.':'Fit failed. Check separation.');
   }
   if(j===1)return output('Matched contrast',['Change ms','t','df','p'],[[f(t.estimate),f(t.statistic),t.df,+t.p.toPrecision(4)]],
     '95% interval '+f(t.lower)+' to '+f(t.upper)+' ms. Check t² = '+f(t.statistic**2)+' against the interaction F.'+context(i));
   return output('Two-factor within-person ANOVA',['Effect','ms','F(1,11)','p','Partial η²'],a.effects.map(x=>[x.label,f(x.estimate),f(x.F),+x.p.toPrecision(4),f(x.eta)]),
    'Main effects average over the other factor. Assume independent people and approximately normal participant contrasts. Inspect paired differences before interpreting the test.'+context(i));
 });
 add('critique',[choice('Display setting','Original','Rush prompt','Better contrast'),choice('Error cost','0.1 seconds','1 second','3 seconds')],([i,j])=>{
   const delay=[550,500,530][i],accuracy=[94,71,96][i],cost=[100,1000,3000][j];
   const total=delay+cost*(1-accuracy/100);
   return output('Fictional display trial',['Time ms','Accuracy','Expected cost ms'],[[delay,accuracy+'%',f(total)]],
    'Assume every error costs '+cost+' ms in addition to response time. Test whether the preferred setting changes. This simplified rule omits uncertainty.');
 });
 add('capital15',[caseField(),choice('Check rival','Paired time interaction','HH vs LL accuracy','Late trials')],([k,j])=>{
   const d=data(321,S.datasets[k]),a=S.analyze(d);
   if(j===2)return output('Order audit',['Condition','Mean trial'],S.labels.map((l,i)=>[l,f(d.order[i])]),'Check whether fatigue could mimic demand.');
   if(j===1)return output('Tradeoff check',['Cell','Time ms','Correct'],[0,3].map(i=>[S.labels[i],f(a.cells[i].ms.estimate),f(a.cells[i].accuracy.estimate)]),'Inspect both outcomes. Slower and less accurate decisions do not show a speed benefit.');
   const t=a.interaction;
   return output('Replication audit',['People','Interaction ms','95% low','95% high'],[[a.n,f(t.estimate),f(t.lower),f(t.upper)]],'Prespecified complete records. Audit losses before judging the scope of the result.'+context(0,k));
 });
})(globalThis.StatLabs,globalThis.StatStudy);
