/* Counterfactual controls for 05–09. Every observation is a pure function
   of choices. Each plot has a table using the very same readings. */
(function(labs,T){
 'use strict';
 const {add,choice,output,bars}=labs;
 const lab=(slug,controls,read)=>add('infer-'+slug,controls,read);
 const round=(x,d=3)=>Number(x.toFixed(d));
 const percent=x=>round(x*100,2);
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const line=(x,y,xLabel,yLabel)=>({kind:'line',x,y,xLabel,yLabel});
 const interval=(values,target,labels,unit)=>({kind:'interval',values,target,labels,unit});
 const seedField=()=>choice('Reproduce with seed','17','83','291');
 const seed=i=>[17,83,291][i];
 function countTree(n,groups,labels,totals){
   return {kind:'tree',n,nodes:groups.map((label,i)=>({label,count:totals[i][0]+totals[i][1],
     children:labels.map((label,j)=>({label,count:totals[i][j]}))}))};
 }

 // 05 · Probability.
 lab('events',[choice('Ordered flashes','Exactly one red','At least one red','Match'),
   choice('Red on each beacon','50%','80%')],([event,i])=>{
   const p=[.5,.8][i],labels=['RR','RB','BR','BB'];
   const inside=[[1,2],[0,1,2],[0,3]][event];
   const mass=[p*p,p*(1-p),p*(1-p),(1-p)**2];
   return output('Two independent flashes',['Order','Chance %','Selected'],
    labels.map((l,j)=>[l,percent(mass[j]),inside.includes(j)?'Yes':'No']),
    'R means red and B means blue. The selected outcomes together carry '+percent(inside.reduce((s,j)=>s+mass[j],0))+'% probability.',
    bars(labels,mass.map(percent),'probability %'));
 });
 lab('complement',[choice('Independent attempts','2','3','5'),choice('Success per attempt','20%','50%','90%')],([k,j])=>{
   const n=[2,3,5][k],p=[.2,.5,.9][j],none=(1-p)**n,one=T.binomial(1,n,p);
   const names=['None','One','More'],rates=[none,one,1-none-one].map(percent);
   return output('How many successes?',['Successes','Chance %','At least one?'],names.map((s,i)=>[s,rates[i],i?'Yes':'No']),
     'All '+n+' attempts fail with probability '+rates[0]+'%. The complement has probability '+percent(1-none)+'%. Rounded shares may differ from 100% in total.',
     bars(names,rates,'probability %'));
 });
 lab('addition',[choice('Shared images per 100','17','0','35')],([i])=>{
   const both=[17,0,35][i],ev=T.events(.42,.35,both/100),a=['Blue','No blue'],b=['Red','No red'];
   const data=[[both,42-both],[35-both,23+both]];
   return output('Keep 42 blue and 35 red tags',['Image',...b,'Total'],a.map((l,j)=>[l,...data[j],j?58:42]),
    'The upper left cell contains both tags. The lower right contains neither. Inclusive “or” selects '+percent(ev.union)+' photos from 100.',countTree(100,a,b,data));
 });
 lab('conditional',[choice('Condition the flight log on','All flights','Fog','Late','Clear')],([i])=>{
   // Restrict the population before changing what counts as a success.
   const counts=[[5,15],[3,57]],groups=['Fog','Clear'],labels=['Late','On time'];
   const selected=counts.map((row,j)=>row.map((v,k)=>i===0||(i===1&&j===0)||(i===2&&k===0)||(i===3&&j===1)?v:0));
   const n=selected.flat().reduce((s,v)=>s+v),hits=i===2?5:selected[0][0]+selected[1][0];
   return output('Flights left after filtering',['Weather',...labels],groups.map((g,j)=>[g,...selected[j]]),
     'Outside the selected set, counts are hidden as zeros. Among '+n+' selected flights, '+hits+(i===2?' traveled in fog':' were late')+' ('+percent(hits/n)+'%).',
     countTree(n,groups,labels,selected));
 });
 lab('independence',[choice('Joint failures in 100 modeled runs','6','0','12','20')],([i])=>{
   const ev=T.events(.2,.3,[.06,0,.12,.2][i]);
   const values=[ev.a,ev.aGivenB].map(percent);
   return output('Fixed rates for A (20%) and B (30%)',['Reference','A failures','Rate %'],
    [['All 100 runs',20,values[0]],['30 with B',percent(ev.both),values[1]]],
    'Independence predicts 6 joint failures. The chosen model '+(ev.independent?'matches':'departs from')+' that product.',
    bars(['All runs','Given B'],values,'chance of A %'));
 });
 lab('counting',[choice('Candidates','4','6','8'),choice('Places','2','3')],([i,j])=>{
   const n=[4,6,8][i],k=2+j,combinations=T.choose(n,k),orders=k===2?2:6;
   const labels=['Panel','Offices','Repeats'],values=[combinations,combinations*orders,n**k];
   return output('Same pool, different tasks',['Task','Order','Reuse','Ways'],
    [['Panel','No','No',values[0]],['Offices','Yes','No',values[1]],['Repeats','Yes','Yes',values[2]]],
    'Each panel fills '+k+' distinct offices in '+orders+' orders. Allowing a candidate to fill several offices adds more arrangements.',
    bars(labels,values,'arrangements'));
 });
 function alarmTable(prior,sensitivity,fp,n,capital){
   const a=T.alarm(prior,sensitivity,fp,n),rows=[[a.truePos,a.falseNeg],[a.falsePos,a.trueNeg]].map(r=>r.map(Math.round));
   const labels=capital?['Storm','Calm']:['Fault','Sound'],branches=['Alarm','Quiet'];
   const nAlerts=rows[0][0]+rows[1][0];
   return output(capital?'Storm bell audit':'Warning branches',['Source',...branches,'Total'],
     labels.map((l,i)=>[l,...rows[i],rows[i][0]+rows[i][1]]),
     'Expected counts per '+n+' checks. The detector catches '+percent(sensitivity)+'% of events and rings for '+percent(fp)+'% of non-events. Among '+nAlerts+' alarms, '+rows[0][0]+' are real ('+percent(a.posterior)+'%).',
     countTree(n,labels,branches,rows));
 }
 lab('bayes',[choice('Fault prevalence','1%','10%','50%'),choice('Alarm for sound check','10%','2%','0%')],
   ([i,j])=>alarmTable([.01,.1,.5][i],.9,[.1,.02,0][j],10000,false));
 lab('capital05',[choice('Storm prevalence','1%','20%','5%'),choice('Bell profile','90% caught · 10% false','80% caught · 2% false','99% caught · 20% false')],
   ([i,j])=>alarmTable([.01,.2,.05][i],[.9,.8,.99][j],[.1,.02,.2][j],10000,true));

 // 06 · Distributions. The clock, the trial count and the replicate
 // count are deliberately different controls.
 lab('random',[choice('Score two fair gates','Count open','Any open','First open')],([i])=>{
   const paths=['OO','OC','CO','CC'],scores=[[2,1,1,0],[1,1,1,0],[1,1,0,0]][i];
   const f=T.frequency(scores,[0,1,2]);
   return output('O means open, C means closed',['Value','Paths','Chance %'],
     f.rows.map(r=>[r.label,paths.filter((_,j)=>scores[j]===r.label).join(', ')||'None',r.percent]),
     'Each ordered pair has chance ¼. For yes-or-no questions, 1 represents yes. Only the scoring rule changes.',
     bars(f.rows.map(r=>String(r.label)),f.rows.map(r=>r.percent),'probability %'));
 });
 lab('expectation',[choice('Win chance','25%','50%','75%'),choice('Cost per launch','0','3','5')],([i,j])=>{
   const p=[.25,.5,.75][i],cost=[0,3,5][j],values=[8-cost,-cost],chances=[p,1-p],names=['Win','Loss'];
   const e=T.expectation(values,chances),parts=values.map((v,k)=>v*chances[k]);
   return output('Eight credits for a win',['Turn','Net','Chance %','Weighted'],
     names.map((l,k)=>[l,values[k],percent(chances[k]),parts[k]]),
     'The weighted amounts sum to '+e.mean+' credits per turn. The SD is '+round(e.sd,2)+' credits. Pin this run before changing the entry cost.',
     bars(names,parts,'contribution in credits'));
 });
 lab('binomial',[choice('Attempts','4','8'),choice('Hit chance','50%','10%','80%')],([i,j])=>{
   const n=[4,8][i],p=[.5,.1,.8][j],counts=seq(n+1,x=>x),prob=counts.map(k=>round(100*T.binomial(k,n,p),5));
   return output('Independent hits',['Hits','Sequences','Chance %'],
     counts.map(k=>[k,T.choose(n,k),prob[k]]),
     'The expected number of hits is '+round(n*p)+'. Each extra hit trades a miss for a success. Very small probabilities may round to zero.',
     bars(counts.map(String),prob,'probability %'));
 });
 lab('poisson',[choice('Arrivals per hour','2','6','12'),choice('Exposure','10 min','30 min','60 min')],([i,j])=>{
   const rate=[2,6,12][i],minutes=[10,30,60][j],lambda=rate*minutes/60;
   const mass=seq(8,k=>T.poisson(k,lambda));mass.push(Math.max(0,1-mass.reduce((s,v)=>s+v)));
   const labels=mass.map((_,k)=>k===8?'8 or more':String(k)),values=mass.map(p=>round(100*p,5));
   return output('Arrivals during '+minutes+' minutes',['Count','Chance %'],labels.map((l,k)=>[l,values[k]]),
     'At a constant rate the mean is '+round(lambda)+' arrivals. The last bar pools the entire upper tail. Rounded labels may hide very small chances.',
     bars(labels,values,'probability %'));
 });
 lab('normal',[choice('Mean delay','50 ms','60 ms'),choice('Standard deviation','5 ms','10 ms'),choice('Upper cutoff','55 ms','65 ms','75 ms')],([i,j,k])=>{
   const mu=50+10*i,sd=5+5*j,cut=55+10*k;
   const x=seq(11,m=>30+5*m),y=x.map(v=>round(100*T.normalCDF(v,mu,sd),4)),z=(cut-mu)/sd;
   return output('Cumulative area for delays',['Cutoff ms','At or below %'],x.map((v,m)=>[v,y[m]]),
    'The selected '+cut+' ms cutoff is '+z+' SD from the mean. Area above it is '+round(100*T.normalCDF(-z),5)+'%.  The rising curve shows accumulated probability.',
    line(x,y,'cutoff in ms','cumulative %'));
 });
 lab('simulation',[choice('Trials','100','400','1600'),seedField(),choice('Modeled hit chance','10%','40%')],([i,j,k])=>{
   const reps=[100,400,1600][i],p=[.1,.4][k],x=seq(5,t=>reps*(t+1)/5),data=x.map(n=>T.monteCarlo(p,n,seed(j)));
   const y=data.map(r=>percent(r.estimate));
   return output('Seed '+seed(j)+' · one expanding run',['Trials','Hits','Hit %','MC SE, pp'],
    x.map((n,t)=>[n,data[t].hits,y[t],percent(data[t].mcse)]),
    'The checkpoints reuse earlier draws. Monte Carlo standard error (MC SE) measures typical noise in percentage points. Errors can rise at a particular checkpoint.',
    line(x,y,'trials','observed hit %'));
 });
 const population=[1,1,1,1,1,1,1,1,1,11];
 function meansView(id,controls,population,edges,notes){
   lab(id,[choice('Readings in each sample',...controls.map(String)),choice('Independent samples','200','1600'),seedField()],([i,j,k])=>{
     const a=T.sampleMeans(population,controls[i],[200,1600][j],seed(k)),bins=T.histogram(a.means,edges).bins;
     const values=bins.map(b=>b.count);
     return output('Sample means · seed '+seed(k),['Mean in s','Samples','Share %'],
       bins.map(b=>['['+b.lower+', '+b.upper+(b.closedRight?']':')'),b.count,percent(b.relative)]),
       notes+' Mean of means = '+round(a.mean)+' s. Observed SD = '+round(a.sd)+' s, theoretical SE = '+round(a.theoreticalSE)+' s. A round bracket excludes the edge.',
       {kind:'histogram',edges,values,unit:'samples per mean interval (s)'});
   });
 }
 meansView('sampling',[1,4,16],[1,3,5,7,9],seq(10,i=>i+.5),'Draw with replacement from equally likely waits of 1, 3, 5, 7 and 9 seconds.');
 meansView('clt',[1,10,100],population,seq(12,i=>i+.5),'A wait is 1 second in 90% of independent draws and 11 seconds otherwise. Compare the right tail.');
 lab('capital06',[choice('Independent links','10','100','400'),choice('Drop chance','2%','20%','50%')],([i,j])=>{
   const n=[10,100,400][i],p=[.02,.2,.5][j],m=n*p,sd=Math.sqrt(n*p*(1-p));
   const k=[...new Set([0,Math.floor(m),Math.ceil(m+sd),Math.ceil(m+2*sd)])];
   const rows=k.map(v=>{
     const exact=seq(v+1,c=>T.binomial(c,n,p)).reduce((s,x)=>s+x);
     const approx=T.normalCDF(v+.5,m,sd);
     return ['≤ '+v,round(100*exact,4),round(100*approx,4),round(100*(approx-exact),4)];
   });
   const impossible=percent(T.normalCDF(-.5,m,sd));
   return output('Drop count, cumulative chances',['Drops','Exact %','Bell %','Gap, pp'],rows,
    'Expected drops = '+m+'. The normal approximation includes half a count for continuity. It puts '+impossible+'% below −0.5, outside any count bin. Gap is bell minus exact in percentage points.',
    bars(rows.map(r=>r[0]),rows.map(r=>r[3]),'difference in percentage points'));
 });

 // 07 · Estimation.
 // R datasets::faithful, waiting rows 1–12 and 261–272. The archive
 // benchmark is a known finite-population mean, not a future forecast.
 const waits=[[79,54,74,62,85,55,88,85,51,85,54,84],[78,84,58,83,43,60,75,81,46,90,46,74]];
 lab('parameters',[choice('Slice of Old Faithful archive','First 12 records','Last 12 records','Both slices')],([i])=>{
   const sample=i===2?waits.flat():waits[i],target=19284/272,estimate=T.mean(sample);
   return output('Old Faithful · archived waits',['Group','Records','Mean min'],
     [['Archive',272,round(target,2)],['Slice',sample.length,round(estimate,2)]],
     'R faithful records time to the next eruption. This slice differs from the fixed archive mean by '+round(estimate-target,2)+' min. Rows selected by position need not represent future waits.',
     bars(['Archive','Slice'],[round(target,2),round(estimate,2)],'mean minutes'));
 });
 lab('estbias',[choice('Instrument offset','0 g','+2 g','−1 g'),choice('Noise amplitude','±4 g','±1 g')],([i,j])=>{
   const offset=[0,2,-1][i],a=[4,1][j],target=50;
   const readings=[-a,0,a].map(v=>target+offset+v),e=T.expectation(readings,[.25,.5,.25]);
   return output('Reference mass 50 g',['Reading g','Chance %','Error g'],readings.map((v,k)=>[v,k===1?50:25,v-target]),
     'Long-run mean = '+e.mean+' g. Bias = '+round(e.mean-target)+' g. SD = '+round(e.sd)+' g. Change only the noise and compare both quantities.',
     bars(['Low','Middle','High'],readings.map(v=>v-target),'error in grams'));
 });
 lab('se',[choice('Independent readings','4','16','64'),choice('Population SD','6 s','12 s'),seedField()],([i,j,k])=>{
   const sd=[6,12][j],n=[4,16,64][i],r=T.sampleMeans([20-sd,20+sd],n,500,seed(k));
   const names=['Raw SD','Mean SE','Sim SD'],values=[sd,r.theoreticalSE,round(r.sd)];
   return output('Independent waits · seed '+seed(k),['Quantity','Seconds'],
     [['Individual SD',values[0]],['Theoretical SE',values[1]],['SD of 500 means',values[2]]],
     'Draw either '+(20-sd)+' or '+(20+sd)+' seconds with equal probability. The third row estimates the second. Compare across seeds.',
     bars(names,values,'spread in seconds'));
 });
 function showIntervals(title,items,labels,target,unit,note){
   const values=items.map(a=>[a.lower,a.estimate,a.upper].map(v=>round(v,3)));
   return output(title,['Sample','Low','Estimate','High'],values.map((r,i)=>[labels[i],...r]),note,
     interval(values,target,labels,unit));
 }
 const levelField=()=>choice('Two-sided confidence','95%','90%','99%');
 const level=i=>[.95,.9,.99][i];
 lab('intervals',[choice('Target','Mean time','Defect fraction'),levelField()],([i,j])=>{
   const conf=level(j);
   if(i===0){
     const raw=[18,23,19,20,16,22,21,21],ci=T.meanCI(raw,conf);
     return showIntervals('t interval · seconds',[ci],['A'],20,'seconds',
       'Independent normal model. Seconds measured were '+raw.join(', ')+'. Multiply SE '+round(ci.se)+' s by t = '+round(ci.critical)+' for the margin. Reference = 20 s.');
   }
   const items=[0,2,6].map(k=>T.wilson(k,12,conf));
   return showIntervals('Wilson intervals · fractions',items,['0/12','2/12','6/12'],.1,'defect fraction',
     'Each row represents 12 independent units with a common defect chance. Reference = 0.1. A zero count still allows positive chances. Wilson coverage is approximate.');
 });
 const sampleField=()=>choice('Units per study','5','20','80');
 function trialBatch(n,reps,s,level,offset=0){
   const r=T.coverage(50+offset,6,n,reps,s,level);
   const intervals=r.intervals.map(v=>({...v,estimate:(v.lower+v.upper)/2,covers:v.lower<=50&&v.upper>=50}));
   const hits=intervals.filter(v=>v.covers).length;
   return {hits,rate:percent(hits/reps),width:T.mean(intervals.map(v=>v.upper-v.lower)),intervals};
 }
 lab('coverage',[sampleField(),levelField(),seedField()],([i,j,k])=>{
   const n=[5,20,80][i],b=trialBatch(n,200,seed(k),level(j)),sample=b.intervals.slice(0,8);
   return showIntervals('First eight of 200 studies · mm',sample,seq(8,t=>'S'+(t+1)),50,'mm',
     'Seed '+seed(k)+'. Independent normal readings with mean 50 mm and SD 6 mm. Across 200 t intervals, '+b.hits+' cover 50 mm ('+b.rate+'%). Mean width = '+round(b.width,2)+' mm.');
 });
 lab('precision',[choice('Known SD','10 mm','20 mm'),levelField(),choice('Desired margin','4 mm','2 mm','1 mm')],([i,j,k])=>{
   const sd=[10,20][i],conf=level(j),margins=[4,2,1],z=-T.normalQuantile((1-conf)/2);
   const sizes=margins.map(m=>T.sampleSize(sd,m,conf)),x=[...sizes],y=x.map(n=>round(z*sd/Math.sqrt(n),5));
   return output('Independent normal draws',['Goal mm','Minimum n','Margin mm'],
     sizes.map((n,t)=>[margins[t],n,y[t]]),
     'For a '+margins[k]+' mm goal, plan '+sizes[k]+' complete readings. With one fewer, the margin would be '+round(z*sd/Math.sqrt(sizes[k]-1),5)+' mm. The line connects the three plans.',
     line(x,y,'completed readings','margin in mm'));
 });
 lab('capital07',[choice('Calibration shift','0 mm','+2 mm','+4 mm'),choice('Studies','100','500'),seedField()],([i,j,k])=>{
   const shift=2*i,reps=[100,500][j],ns=[5,20,80],batches=ns.map(n=>trialBatch(n,reps,seed(k),.95,shift));
   return output('95% t intervals · true target 50 mm',['n','Hits','Hit %','Width mm'],
     ns.map((n,t)=>[n,batches[t].hits,batches[t].rate,round(batches[t].width,2)]),
     'Seed '+seed(k)+', '+reps+' studies per design. Independent normal readings have SD 6 mm and mean '+(50+shift)+' mm. Width is averaged. Track hits on the physical target as n increases.',
     bars(ns.map(n=>'n = '+n),batches.map(b=>b.rate),'coverage %'));
 });

 // 08 · Tests. The z calculations below assume a known population SD.
 const tail=z=>T.normalCDF(-z);
 const pText=v=>v<.00001?'<0.00001':String(round(v,5));
 function zAreas(z){return [2*tail(Math.abs(z)),tail(z),tail(-z)];}
 const sides=['Either','Higher','Lower'];
 lab('hypotheses',[choice('Prespecified question','Any drift','Increase','Decrease'),choice('Measured mean','52 ms','48 ms','50 ms')],([i,j])=>{
   const x=[52,48,50][j],z=x-50,prob=zAreas(z),bounds=['=','≤','≥'],alternatives=['≠','>','<'];
   return output('Mean delay against 50 ms',['Planned','Null','Alternative','p'],
     sides.map((name,k)=>[name,'μ '+bounds[k]+' 50','μ '+alternatives[k]+' 50',pText(prob[k])]),
     'For the '+sides[i].toLowerCase()+' test, p = '+pText(prob[i])+'. Normal model, known SE 1 ms. μ is the population mean. Compare rules here before choosing one for a future data set.',
     bars(sides,prob.map(percent),'null tail %'));
 });
 lab('randomization',[choice('Assignment of four readings','1, 2 vs 3, 4','1, 3 vs 2, 4','1, 4 vs 2, 3')],([i])=>{
   const groups=[[[1,2],[3,4]],[[1,3],[2,4]],[[1,4],[2,3]]][i],r=T.permutation(...groups,'exact');
   const gaps=[...new Set(r.distribution)].sort((a,b)=>a-b);
   const counts=gaps.map(v=>r.distribution.filter(x=>x===v).length);
   return output('All six label allocations',['A − B, s','Ways','In tail?'],
     gaps.map((x,k)=>[x,counts[k],Math.abs(x)>=Math.abs(r.statistic)?'Yes':'No']),
     'Under no effect, each allocation is equally likely. Gap = '+r.statistic+' s. Including ties, '+r.extreme+' of '+r.reps+' are as far or farther from zero. Exact p = '+pText(r.p)+'.',
     bars(gaps.map(x=>x+' s'),counts,'assignments'));
 });
 lab('pvalues',[choice('Standardized observation','+1','+2','−2','+3'),choice('Filed test','Two-sided','Higher','Lower')],([i,j])=>{
   const z=[1,2,-2,3][i],values=zAreas(z),x=seq(9,t=>t-4);
   return output('Standard normal reference',['z','Tail %'],
     x.map(v=>[v,round(100*zAreas(v)[j],5)]),
     'Observed z = '+z+'. The '+sides[j].toLowerCase()+' rule gives p = '+pText(values[j])+'. The graph tracks tail area for possible z scores. Connectors guide the eye.',
     line(x,x.map(v=>round(100*zAreas(v)[j],5)),'z score','null tail %'));
 });
 lab('effects',[choice('Estimated saving','2 s','6 s','10 s'),choice('Known SE','0.5 s','3 s'),choice('Useful saving','5 s','8 s')],([i,j,k])=>{
   const estimate=[2,6,10][i],se=[.5,3][j],target=[5,8][k],half=T.normalQuantile(.975)*se;
   const lower=estimate-half,upper=estimate+half;
   return showIntervals('95% interval · seconds saved',[{estimate,lower,upper}],['A'],target,'seconds',
     'Normal estimate, known SE. Against zero, two-sided p = '+pText(2*tail(estimate/se))+'. The interval '+(upper<target?'falls below':lower>target?'lies above':'straddles')+' the '+target+' s goal. Positive values mean faster work.');
 });
 lab('errors',[choice('False-alarm level','5%','1%'),choice('True drift if present','1 SE','2 SE','3 SE')],([i,j])=>{
   const alpha=[.05,.01][i],power=T.power(1+j,1,1,alpha),labels=['False alarm','Miss'];
   return output('Two-sided normal test · %',['Truth','Reject','Do not reject'],
    [['No drift',percent(alpha),percent(1-alpha)],['Drift',percent(power),percent(1-power)]],
    'Each row totals 100% before rounding. Type I is a false alarm given no drift. Type II is a miss given '+(j+1)+' SE of drift. The two bars use different reference groups.',
    bars(labels,[percent(alpha),percent(1-power)],'conditional error %'));
 });
 lab('power',[choice('True shift','1 mm','2 mm','4 mm'),choice('Known SD','6 mm','12 mm'),choice('Two-sided level','5%','1%')],([i,j,k])=>{
   const delta=[1,2,4][i],sd=[6,12][j],alpha=[.05,.01][k],x=[5,10,20,40,80,160,320];
   const power=x.map(n=>T.power(delta,sd,n,alpha)),y=power.map(percent),index=power.findIndex(p=>p>=.8);
   return output('Mean shift detection',['Independent n','Power %','Miss %'],x.map((n,t)=>[n,y[t],percent(1-power[t])]),
    'One-sample normal test. '+(index>=0?'The first displayed design reaching 80% power has '+x[index]+' observations.':'None of the displayed designs reach 80% power.')+' The line connects the tested plans.',
    line(x,y,'sample size','power %'));
 });
 lab('multiplicity',[choice('Analysis','Unadjusted','Bonferroni','Holm','Benjamini–Hochberg'),choice('Planned family','3 tests','6 tests')],([i,j])=>{
   const raw=[.008,.017,.023,.24,.39,.85].slice(0,j?6:3),m=[null,'bonferroni','holm','BH'][i];
   const p=m?T.adjust(raw,m):raw,labels=raw.map((_,k)=>'T'+(k+1));
   return output('Independent tests · 5% rule',['Test','Raw p','Use p','Reject?'],
    p.map((v,k)=>[labels[k],raw[k],pText(v),v<=.05?'Yes':'No']),
    ['Raw p-values set the level for each test separately.','Bonferroni protects against any false rejection in the family.','Holm steps through ordered p-values to protect the family.','Benjamini–Hochberg targets the expected false discovery proportion here.'][i]+' Define the family before seeing its results.',
    bars(labels,p.map(percent),'decision p as %'));
 });
 lab('capital08',[choice('Outcomes screened','1','8','20'),choice('Observed saving','1 s','5 s'),choice('Known SE','0.5 s','2 s')],([i,j,k])=>{
   const count=[1,8,20][i],delta=1+4*j,se=[.5,2][k],raw=2*tail(delta/se),adjusted=Math.min(1,count*raw);
   const low=delta-T.normalQuantile(.975)*se,high=2*delta-low;
   return output('Audit a selected headline',['Check','Result'],
    [['Known-SE normal test',pText(raw)],['Bonferroni p',pText(adjusted)],['Marginal 95% interval',round(low,2)+' to '+round(high,2)+' s'],['Useful saving','4 s'],['Family rule at 5%',adjusted<=.05?'Reject':'Do not reject']],
    'The marginal interval ignores selection. Plan a fresh single primary endpoint with a target effect and adequate power. Statistical evidence and the minimum useful saving answer different questions.',
    bars(['Saving','Goal'],[delta,4],'seconds'));
 });

 // 09 · Experimental analysis. Every data-generating mechanism here is
 // synthetic. Tables use observed or design units and unrounded decisions.
 const around=(center,d)=>[-2,-1,0,1,2].map(k=>center+d*k);
 lab('independent',[choice('Mean for group A','12 s','16 s'),choice('Group B spread','Narrow','Wide')],([i,j])=>{
   const a=around(12+4*i,1),b=around(10,j?3:1),w=T.welch(a,b);
   return showIntervals('Welch 95% interval · A minus B',[w],['Gap'],0,'seconds',
     'Separate groups in seconds. A = '+a.join(', ')+'. B = '+b.join(', ')+'. SE = '+round(w.se)+' s. t = '+round(w.statistic)+', df = '+round(w.df,2)+', two-sided p = '+pText(w.p)+'. Check the small-sample normal model.');
 });
 lab('paired',[choice('Match readings','Actual IDs','Rotate IDs by one','Reverse IDs'),choice('Change to evaluate','After − before','Before − after')],([i,j])=>{
   const before=[10,20,30,40,50],actual=[12,19,33,44,51];
   const after=[actual,[...actual.slice(1),actual[0]],[...actual].reverse()][i];
   const test=j?T.paired(before,after):T.paired(after,before),labels=before.map((_,k)=>'D'+(k+1));
   return output('Paired readings · ms',['ID','Before','After','Change'],
    labels.map((l,k)=>[l,before[k],after[k],test.differences[k]]),
    (i?'Broken matching. Do not use this scrambled test for inference. ':'Original IDs. ')+
    'Mean change = '+round(test.estimate)+' ms. SE = '+round(test.se)+' ms. t = '+round(test.statistic)+', df = '+test.df+'.',
    bars(labels,test.differences,'change in ms'));
 });
 lab('categorical',[choice('Trial table','Similar rates','Different rates','Sparse')],([i])=>{
   const counts=[[[30,20],[60,40]],[[30,20],[30,70]],[[1,6],[0,11]]][i],r=T.chiSquare(counts);
   const names=['A pass','A fail','B pass','B fail'],obs=counts.flat(),expected=r.expected.flat();
   return output('Independent trial counts',['Cell','Observed','Expected','Gap'],
    names.map((l,k)=>[l,obs[k],round(expected[k]),round(obs[k]-expected[k])]),
    'Pearson χ² = '+round(r.statistic)+' with '+r.df+' df. '+(r.sparse?'Some expected counts fall below 5. Review an exact test before interpreting.':'Uncorrected large-sample p = '+pText(r.p)+'. Check case independence.'),
    bars(names,obs.map((v,k)=>round(v-expected[k])),'observed minus expected'));
 });
 lab('anova',[choice('Group means','10, 10, 10','10, 12, 14','10, 10, 16'),choice('Within-group spread','Narrow','Wide')],([i,j])=>{
   const means=[[10,10,10],[10,12,14],[10,10,16]][i],a=T.anova(means.map(v=>around(v,j?3:1)));
   const ms=[a.ss/a.df[0],a.error/a.df[1]],names=['Between','Within'];
   return output('Five independent units per group',['Variation','SS','df','MS'],
    names.map((s,k)=>[s,round(k?a.error:a.ss),a.df[k],round(ms[k])]),
    'Squared seconds. MS is sum of squares (SS) divided by df. F = '+round(a.statistic)+', p = '+pText(a.p)+'. The groups share the chosen spread. This test covers all group means together.',
    bars(names,ms.map(v=>round(v)),'mean square in s²'));
 });
 const patternField=()=>choice('Output pattern','Parallel','Larger gain','Opposite gains');
 const designs=[[10,12,14,16],[10,12,14,22],[10,14,14,10]];
 lab('factorial',[patternField(),choice('Within-cell noise','Low','High')],([i,j])=>{
   const m=designs[i],r=T.factorial(m.map(v=>around(v,j?3:1))),gains=[m[1]-m[0],m[3]-m[2]];
   return output('Polishing by light · output units',['Light','Plain','Polished','Gain'],
    [['Dim',m[0],m[1],gains[0]],['Bright',m[2],m[3],gains[1]]],
    'Five separate units per cell, pooled SD = '+round(Math.sqrt(r.AB.error/r.AB.df[1]))+'. Average polish gain = '+r.deltaB+'. Bright minus dim gain = '+r.interaction+'. Interaction F = '+round(r.AB.statistic)+', p = '+pText(r.AB.p)+'. Check common variance and normal errors.',
    bars(['Dim','Bright'],gains,'polish gain in units'));
 });
 lab('repeated',[choice('Individual baselines','Similar','Widely spaced'),choice('Responses','Modest changes','Uneven changes')],([i,j])=>{
   const x=[[0,1,4],[0,3,3],[0,2,5],[0,1,3],[0,3,5],[0,2,4]].map((row,k)=>row.map((v,t)=>10+(i?8:1)*k+v+(j&&t===2?2*k:0)));
   const r=T.repeated(x),labels=x.map((_,k)=>'P'+(k+1));
   const variances=[[0,1],[0,2],[1,2]].map(([a,b])=>round(T.summary(x.map(row=>row[a]-row[b])).variance,2));
   return output('Same people at three visits · points',['ID','A','B','C'],x.map((row,k)=>[labels[k],...row]),
     'Uncorrected within-person F('+r.df.join(', ')+') = '+round(r.statistic,2)+'. Variances of A−B, A−C and B−C are '+variances.join(', ')+' points². Check sphericity before inference.',
     bars(labels,x.map(row=>row[2]-row[0]),'C minus A in points'));
 });
 lab('alternatives',[choice('Final recording','Verified 13 s','Unverified 130 s','Verified 130 s')],([i])=>{
   const x=[9,10,10,11,12,i?130:13],s=T.summary(x);
   return output('Clock log · seconds',['Statistic','Seconds'],[['Raw times',x.join(', ')],['Mean',round(s.mean)],['Median',s.median]],
     ['Baseline. Compare the mean and median before changing the recording.','Check the unit and original record before deciding how to analyze this point.','Keep a genuine long task in the mean cost. The median answers a different question about a typical task.'][i],
     bars(['Mean','Median'],[round(s.mean),s.median],'seconds'));
 });
 lab('capital09',[choice('Trial design','Independent units','All four per operator','One device per cell'),patternField()],([i,j])=>{
   const means=designs[j],gain=[means[1]-means[0],means[3]-means[2]],effect=gain[1]-gain[0];
   let analysis;
   if(i===0){
     const r=T.factorial(means.map(v=>around(v,1)));
     analysis='Five independent units per cell. With normal errors of common variance, interaction F('+r.AB.df.join(', ')+') = '+round(r.AB.statistic)+', p = '+pText(r.AB.p)+'.';
   }else if(i===1){
     // Five complete operator profiles. The interaction contrasts retain
     // subject identity and average to the displayed difference in gains.
     const profiles=[-2,-1,0,1,2].map(d=>means.map((m,t)=>m+d+(t===3?d:0)));
     const contrasts=profiles.map(([a,b,c,d])=>(d-c)-(b-a)),r=T.testMean(contrasts);
     analysis='Five independent operators. Their contrasts are '+contrasts.join(', ')+'. Under a normal contrast model, t('+r.df+') = '+round(r.statistic)+', two-sided p = '+pText(r.p)+'.';
   }else analysis='One device per cell leaves zero residual df. The contrast is descriptive. Replicate before testing the interaction.';
   return output('Display score · points',['Light','Old','New','Gain'],
    [['Low',means[0],means[1],gain[0]],['High',means[2],means[3],gain[1]]],
    'High minus low gain = '+effect+' points. '+analysis,bars(['Low','High'],gain,'display gain in points'));
 });
})(globalThis.StatLabs,globalThis.StatisticsTools);
