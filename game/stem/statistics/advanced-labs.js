/* Statistics 10–14. Fixed synthetic observations, bounded local experiments.
   The table and the plot use identical rounded readings. Keep calculations full
   precision until the display boundary. No scoring, storage or UI in this file. */
'use strict';
(function({add,choice,output,bars},T){
 const round=x=>Number.isFinite(x)?+x.toFixed(4):'Undefined';
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const times=n=>seq(n,i=>i+1);
 const rows=(x,...cols)=>x.map((v,i)=>[v,...cols.map(c=>c[i])]);
 const scatter=(x,y,xLabel,yLabel,fit)=>({kind:'scatter',x,y,xLabel,yLabel,...(fit?{fit}:{})});
 const line=(x,y,xLabel,yLabel)=>({kind:'line',x,y,xLabel,yLabel});
 const stages=(id,name,options,go)=>add(id,[choice(name,...options)],([i])=>go(i));
 const interval=(labels,values,unit,target)=>({kind:'interval',labels,values,unit,target});
 const seeds=[73,421,811];
 const seedField=choice('Random seed',...seeds.map(String));

 // 10 · The same fixed rows can support different questions about predictions.
 add('linear',[choice('Last reading','Original','High spike','Low spike'),choice('Predict at','4 min','0 min','10 min')],([i,j])=>{
   const x=times(5),y=[4,4,7,8,[12,17,4][i]],m=T.regression(x,y),t=[4,0,10][j];
   return output('Detector response',['Min','Signal','Fit','Error'],rows(x,y,m.fitted.map(round),m.residuals.map(round)),
     'Intercept '+round(m.coefficients[0])+'. Slope '+round(m.coefficients[1])+' units/min. At '+t+' min the fit gives '+round(T.predict(m,t))+' units. '+(j?'The observed range is 1–5 min.':'This is a fitted mean.'),
     scatter(x,y,'Minutes','Signal units',m.coefficients));
 });
 stages('multiple','Predictors included',['Time','Time and booster','Booster only'],i=>{
   const t=[1,2,3,3,4,5],b=[0,0,0,1,1,1],x=[t,rows(t,b),b][i];
   const y=t.map((v,j)=>10+3*v+4*b[j]+[1,-2,1][j%3]),m=T.regression(x,y),coef=m.coefficients;
   return output('Parallel station lines',['Min','Booster','Signal','Fit'],rows(t,b,y,m.fitted.map(round)),
    'Intercept '+round(coef[0])+'. '+(i!==2?'Minutes coefficient '+round(coef[1])+'. ':'')+(i?'Booster coefficient '+round(coef.at(-1))+'. ':'')+'Both settings were measured at 3 min.');
 });
 stages('residuals','Pattern in readings',['Small deviations','Bending response','Widening spread'],i=>{
   const x=times(8);
   const y=x.map((v,j)=>5+v*2+[[1,-1,-1,1,1,-1,-1,1],[3,0,-1,-2,-2,-1,0,3],[0,0,1,-1,2,-2,4,-4]][i][j]);
   const m=T.regression(x,y),e=m.residuals.map(round);
   return output('Observed minus fitted',['Min','Signal','Fit','Residual'],rows(x,y,m.fitted.map(round),e),
     'The zero line marks an exact fitted value. Look for curvature or a change in vertical spread.',scatter(x,e,'Minutes','Residual in signal units',[0,0]));
 });
 stages('adjustment','Compare station modes',['Pool nights','Adjust for warmth','Balance the nights'],i=>{
   const mode=[0,0,0,0,1,1,1,1],warm=i===2?[0,0,1,1,0,0,1,1]:[0,0,0,1,0,1,1,1];
   const y=mode.map((v,j)=>10+4*warm[j]-v),m=T.regression(i===1?rows(mode,warm):mode,y);
   return output('Night records',['Mode','Warm','Signal','Fit'],rows(mode,warm,y,m.fitted.map(round)),
    'Mode coefficient '+round(m.coefficients[1])+' units. Warm nights raise both modes by 4 units here. Balancing changes the synthetic allocation.');
 });
 add('interaction',[choice('Model','Parallel lines','Allow different slopes'),choice('Inspect mode','A','B')],([product,mode])=>{
   const x=[1,2,3,1,2,3],b=[0,0,0,1,1,1],y=x.map((t,i)=>8+2*t+3*b[i]+2*t*b[i]);
   const m=T.regression(product?rows(x,b,x.map((v,i)=>v*b[i])):rows(x,b),y);
   const [a,t,d,it=0]=m.coefficients,slope=t+it*mode,start=mode*3;
   const xs=x.slice(start,start+3),ys=y.slice(start,start+3);
   return output('Mode '+(mode?'B':'A'),['Minutes','Signal','Fit'],rows(xs,ys,m.fitted.slice(start,start+3).map(round)),
     'Slope '+round(slope)+' units/min. Fitted B minus A slope '+round(it)+' units/min. Compare the same time range.',
     scatter(xs,ys,'Minutes','Signal units',[a+d*mode,slope]));
 });
 stages('logistic','Binary log',['Overlapping groups','Equal rates','Separated groups'],i=>{
   const hits=[[1,3],[2,2],[0,4]][i],x=[0,0,0,0,1,1,1,1];
   const y=x.map((v,j)=>Number(j%4<hits[v])),m=T.logistic(x,y);
   const ps=m?[0,1].map(v=>round(T.predict(m,v))):['No finite fit','No finite fit'];
   return output('Trial success',['Mode','Successes','Trials','Fit P'],rows(['A','B'],hits,[4,4],ps),
     m?'B vs A log odds difference '+round(m.coefficients[1])+'. Odds ratio '+round(Math.exp(m.coefficients[1]))+'.':
       'The outcomes separate perfectly. Ordinary logistic maximum likelihood has no finite slope here.',
     m?bars(['A','B'],ps,'Fitted probability'):null);
 });

 function validation(id,series) {
   add(id,[choice('Forecast audit','Training rows','Later rows','Leaked target'),choice('Later conditions','Stable','Shifted')],([v,shift])=>{
     const x=times(8),y=series.map((s,i)=>s+(shift&&i>=6?5:0));
     const test=v>0, index=test?[6,7]:[0,1,2,3,4,5];
     // "Receipt" is observed only after the outcome. It is deliberately unusable.
     const z=v===2 ? y.map(s=>2*s+1) : x;
     const m=T.regression(z.slice(0,6),y.slice(0,6));
     const sub=col=>index.map(i=>col[i]),a=T.validation(m,sub(z),sub(y));
     return output('Forecast audit',['Time',v===2?'Receipt':'Input','Signal','Forecast'],rows(sub(x),sub(z),sub(y),a.predictions.map(round)),
       'Mean absolute error '+round(a.mae)+' units. Root mean squared error '+round(a.rmse)+' units. '+[
         'These six rows also trained the model.','The first six rows trained the model. These two were held back.',
         'The receipt equals twice the outcome plus one. It is issued after the forecast deadline.'
       ][v]);
   });
 }
 validation('validation',[4,4,7,9,10,14,15,17]);
 validation('capital10',[6,6,9,11,12,16,18,18]);

 // 11 · Keep channels paired and distinguish measured channels from components.
 stages('matrix','Transformation',['Average','Contrast','First channel only'],i=>{
   const a=[4,2,5,8],b=[2,6,5,4],w=[[.5,.5],[1,-1],[1,0]][i];
   const out=a.map((v,j)=>w[0]*v+w[1]*b[j]);
   return output('Rows × weights',['Row','A','B','Score'],rows(times(4),a,b,out),
     'Each row is multiplied by the column vector ('+w.join(', ')+'). The order of channels matters.',bars(['1','2','3','4'],out,'Score units'));
 });
 const paired=[[1,1],[2,3],[3,2],[4,4]];
 stages('matrixcov','Which paired channels?',['Original','Reverse B','Use correlations'],i=>{
   const data=paired.map(([a,b])=>[a,i===1?5-b:b]),m=T.covarianceMatrix(data,i===2);
   return output(i===2?'Correlation matrix':'Sample covariance matrix',['Channel','A','B'],m.map((r,j)=>[j?'B':'A',...r.map(round)]),
     'Pairs '+data.map(row=>'('+row.join(', ')+')').join(' ')+'. '+(i===2?'Standardized units.':'Both channels use volts, so entries use V². The denominator is 3.'));
 });
 stages('scaling','Measurement convention',['Both in V','B in mV','Standardize both'],i=>{
   const data=paired.map(([a,b])=>[a,i?b*1000:b]),p=T.pca(data,i===2);
   const share=p.proportions.map(v=>round(100*v));
   return output('Effect of measurement units',['Axis','A weight','B weight','Share %'],
     share.map((s,j)=>['PC'+(j+1),round(p.loadings[0][j]),round(p.loadings[1][j]),s]),
     'Rows '+data.map(r=>r.join('/')).join(', ')+'. '+(i===2?'Center each channel and divide by its sample SD.':'Centered channels retain the displayed units.'),
     bars(['PC1','PC2'],share,'Variance %'));
 });
 stages('pca','Sensor alignment',['Co-moving','Orthogonal','Opposed'],i=>{
   const data=paired.map(([a,b],k)=>[a,[b,[2,4,1,3][k],5-b][i]]);
   const p=T.pca(data,true),values=p.scores.map(r=>round(r[0]));
   return output('Projection on the first axis',['A','B','PC1','PC2'],data.map(([a,b],j)=>[a,b,values[j],round(p.scores[j][1])]),
    'First axis weights '+p.loadings.map(r=>round(r[0])).join(', ')+'. Retained variance '+round(100*p.proportions[0])+'%. Either sign gives the same axis.',
    scatter(data.map(d=>d[0]),data.map(d=>d[1]),'Channel A in V','Channel B in V'));
 });
 stages('factor','Common signal and sensor noise',['Shared signal','Noisy third channel','Duplicate channel'],i=>{
   const load=[.8,.7,i===1?.2:.6];
   const data=seq(8,j=>{
     const e=seq(3,k=>j&(1<<k)?1:-1),z=e[0]*e[1]*e[2];
     const y=load.map((v,k)=>v*z+Math.sqrt(1-v*v)*e[k]);
     if (i===2)y[2]=y[0];
     return y;
   });
   const m=T.oneFactor(data);
   if (!m) return output('Boundary fit',['Channel','Description'],[['A','Reference'],['C','Exact copy of A']],
     'The copied channel forces zero unique variance for a loading of one. This lab requires positive uniqueness.');
   return output('One common factor',['Channel','Loading','Shared','Unique'],m.loadings.map((v,k)=>['ABC'[k],round(v),round(v*v),round(m.uniqueness[k])]),
    'Standardized channels with independent measurement errors. The three pair correlations determine three loadings, leaving zero fit degrees of freedom.');
 });
 stages('manova','Change the group contrast',['Equal means','Shift B','Redundant channel'],i=>{
   const a=[[1,2],[2,4],[3,1],[4,3],[5,5]];
   const b=a.map(([x,y])=>[x+(i?3:0),y-(i?2:0)]);
   const groups=[a,b].map(g=>i===2?g.map(([x])=>[x,x]):g);
   const m=T.manova(groups);
   return output('Joint station readings',['Station','Heat','Light'],groups.flatMap((g,k)=>g.map(r=>[k?'B':'A',...r])),
     m?'Pillai trace '+round(m.pillai)+'. Approximate F('+m.df.join(', ')+') = '+round(m.statistic)+'. Joint p = '+round(m.p)+'.':
       'The two columns are identical. Their within-group covariance matrix is singular. Use the nonredundant outcome.');
 });
 stages('capital11','Reduce the network',['One component','Two components','All components'],i=>{
   const data=seq(8,j=>{const a=(j&1)?1:-1,b=(j&2)?1:-1,c=(j&4)?1:-1;return [a,.8*a+.6*b,c]});
   const p=T.pca(data,true);
   const values=p.proportions.map(v=>round(v*100));
   return output('Three standardized sensors',['Axis','Variance %','Keep?'],values.map((v,k)=>['PC'+(k+1),v,k<=i?'Yes':'No']),
     'A and B correlate at 0.8. C is uncorrelated with both. Retained '+round(values.slice(0,i+1).reduce((a,b)=>a+b,0))+'% of total standardized variance.',
     bars(['PC1','PC2','PC3'],values,'Variance %'));
 });


 // 12 · All interval probabilities below condition on a stated beta-binomial model.
 const beta=(a,b)=>'Beta('+a+', '+b+')';
 function betaTable(title,labels,models,note,target=.5) {
   const limits=models.map(m=>[m.lower,m.mean,m.upper].map(round));
   return output(title,['Model','Low','Mean','High'],limits.map((r,i)=>[labels[i],...r]),note,
     interval(labels,limits,'Probability',target));
 }
 stages('prior','Before seeing any new records',['Uniform','Concentrated','Skew low'],i=>{
   const [a,b]=[[1,1],[10,10],[2,8]][i],d=T.betaBinomial(a,b,0,0);
   return betaTable('Prior only',[beta(a,b)],[d],
    'Prior mean a/(a+b). Concentration a+b = '+(a+b)+'. This is a central 95% interval before observing any trials.');
 });
 stages('likelihood','Recorded successes',['2 of 4','3 of 4','4 of 4'],i=>{
   const x=seq(9,j=>j/8),y=x.map(p=>round(T.binomial(i+2,4,p)));
   return output('Candidate success rates',['Candidate p','P(observed count | p)'],rows(x,y),
    'The data remain fixed while p changes. Heights compare support for candidate rates. They need not sum to one.',
    line(x,y,'Candidate p','Count probability'));
 });
 stages('posterior','Update a Beta(2, 2) prior',['Before data','3 of 4','7 of 10'],i=>{
   const k=[0,3,7][i],n=[0,4,10][i],d=T.betaBinomial(2,2,k,n);
   return betaTable('Updated rate',[beta(d.a,d.b)],[d],
    k+' successes and '+(n-k)+(n-k===1?' failure.':' failures.')+' Add each count once to its respective shape. Central 95% interval.');
 });
 add('credible',[choice('Posterior mass','80%','95%'),choice('New records','6 of 10','60 of 100')],([i,j])=>{
   const k=j?60:6,level=i?.95:.8,d=T.betaBinomial(1,1,k,j?100:10,level);
   return betaTable('Central credible interval',[beta(d.a,d.b)],[d],
    'Uniform prior. Each tail holds '+round((1-level)*50)+'% of posterior probability. The target is the underlying rate.');
 });
 add('prediction',[choice('Forecast','Integrate over p','Fix p at its mean'),choice('Posterior','Beta(2, 2)','Beta(20, 20)')],([i,j])=>{
   const a=j?20:2,k=[0,1,2],p=k.map(v=>round(i?T.binomial(v,2,.5):T.betaPredictive(v,2,a,a)));
   return output('Next two observations',['Successes','Probability'],rows(k,p),
    'Both posterior means equal 0.5. The integrated forecast averages binomial probabilities over the posterior, using one shared rate.',
    bars(k.map(String),p,'Probability'));
 });
 function contrast(title,k,n,priors,target){
   const post=priors.map(([a,b])=>T.betaBinomial(a,b,k,n));
   return betaTable(title,priors.map(([a,b])=>beta(a,b)),post,
     'Prior labels, posterior summaries. Same '+k+' successes in '+n+' trials for each prior. Compare posterior means against '+target+'. Central 95% intervals.',target);
 }
 stages('sensitivity','Amount of evidence',['3 of 4','30 of 40','300 of 400'],i=>
   contrast('Prior sensitivity',3*10**i,4*10**i,[[1,1],[2,8]],.5));
 add('capital12',[choice('Observed detections','3 of 4','30 of 40','1 of 4'),choice('Decision threshold','0.60','0.80')],([i,j])=>
   contrast('Publish a forecast?',[3,30,1][i],i===1?40:4,[[2,6],[6,2]],j?.8:.6));

 // 13 · Fixed generator settings make each redraw and pin reproducible.
 add('units',[choice('Resample','Whole observatories','Individual rows'),seedField],([i,j])=>{
   const clusters=[[3,3,3],[8,8,8],[15,15,15],[22,22,22]],unit=i?clusters.flat():clusters.map(T.mean);
   const m=T.bootstrap(unit,1000,seeds[j]);
   return output('Duplicated station reports',['Station','Value','Copies'],clusters.map(([v],j)=>[j+1,v,3]),
    'Resample '+unit.length+' units with replacement. Estimated SE of the mean '+round(m.se)+' units. 1,000 replicates, seed '+m.seed+'. Each station contributed one independent measurement.');
 });
 add('bootstrap',[choice('Replicates','100','1,000','4,000'),seedField],([i,j])=>{
   const x=[1,2,3,4,5,6,7,12],m=T.bootstrap(x,[100,1000,4000][i],seeds[j]);
   const v=[m.lower,m.estimate,m.upper].map(round);
   return output('Percentile bootstrap',['Replicates','2.5%','Mean','97.5%'],[[m.reps,...v]],
    'Sample in seconds '+x.join(', ')+'. SE '+round(m.se)+' s. Each draw takes eight cases with replacement. Seed '+m.seed+'.',
    interval(['Mean'],[v],'Seconds',m.estimate));
 });
 stages('permutation','Reassign three of six labels',['Enumerate','Random draws','Overlapping samples'],i=>{
   const x=i===2?[1,3,5]:[1,2,3],y=i===2?[2,4,6]:[4,5,6],m=T.permutation(x,y,i===1?1000:'exact',73);
   const values=[...new Set(m.distribution.map(round))].sort((a,b)=>a-b);
   const counts=values.map(v=>m.distribution.filter(x=>round(x)===v).length);
   return output('Null distribution',['Mean gap','Assignments'],rows(values,counts),
    'A = '+x.join(', ')+'. B = '+y.join(', ')+'. Observed A − B '+round(m.statistic)+'. '+m.extreme+' of '+m.reps+' gaps at least as large in magnitude. Two-sided p = '+round(m.p)+'. '+(m.exact?'Exact count.':'Seed 73. Add one to numerator and denominator.'),
    bars(values.map(String),counts,'Assignments'));
 });
 function simulation(id,p,runs) {
   add(id,[choice('Independent trials',...runs.map(String)),seedField],([i,j])=>{
     const m=T.monteCarlo(p,runs[i],seeds[j]);
     return output('Bernoulli simulation',['Seed','Hits','Trials','Estimate'],[[m.seed,m.hits,m.reps,round(m.estimate)]],
       'Simulated probability '+p+'. Monte Carlo standard error '+round(m.mcse)+'. Pin the run, change only the seed and compare.');
   });
 }
 simulation('mcerror',.5,[100,400,1600]);
 simulation('capital13',.2,[100,400,2500]);
 add('mcmc',[choice('Proposal SD','0.05','1','12'),seedField],([i,j])=>{
   const m=T.metropolis(600,[.05,1,12][i],seeds[j],0,100),x=times(12),y=m.chain.slice(0,12).map(round);
   return output('First 12 retained states',['Draw','State'],rows(x,y),
    'Standard normal target. Seed '+m.seed+', start 0. Discard 100 warmup steps, retain 600. Overall retained mean '+round(m.mean)+', acceptance '+round(m.acceptance)+'. A rejection keeps the state.',
    line(x,y,'Draw','State'));
 });
 stages('convergence','Four chains',['Tiny moves','Tuned proposals','Longer run'],i=>{
   const start=[-6,-2,2,6],n=i===2?2000:400,step=i?1:.05,warm=i?150:0;
   const chains=start.map((v,k)=>T.metropolis(n,step,211+k,v,warm).chain);
   const d=T.splitDiagnostics(chains);
   return output('Standard normal target',['Seed','Start','Mean','SD'],chains.map((a,k)=>[211+k,start[k],round(T.mean(a)),round(T.summary(a).sd)]),
     n+' retained per chain. Step SD '+step+', warmup '+warm+'. Rank split R̂ '+round(d.rank)+', folded '+round(d.folded)+'. Maximum '+round(d.rhat)+'. A value near 1 alone cannot establish convergence.');
 });

 // 14 · Dependence, model comparison, sensitivity, and predictive checks.
 stages('hierarchy','Weight the observations',['Each row equally','Each site equally','One more row at A'],i=>{
   const groups=[[2,2],[6,6],[10,10,10,10]];
   if (i===2) groups[0].push(2);
   const means=groups.map(T.mean),flat=groups.flat();
   return output('Site sampling',['Site','Readings','Site mean'],groups.map((r,k)=>['ABC'[k],r.length,means[k]]),
    'Network estimate '+round(i===1?T.mean(means):T.mean(flat))+' units. '+flat.length+' records from three sites. The sampling unit defines the target.');
 });
 stages('mixed','Shared baseline differences',['Distinct subjects','Common center','Larger differences'],i=>{
   const offsets=[[7,10,13],[10,10,10],[4,10,16]][i];
   const groups=offsets.map(k=>[k-1,k,k+1]),m=T.randomIntercept(groups);
   return output('Balanced repeated readings',['Subject','Records','Mean','Estimate'],groups.map((v,k)=>[k+1,v.join(', '),m.means[k],round(m.pooled[k])]),
    'Gaussian random intercept. Estimated within SD '+round(m.withinSD)+', between SD '+round(m.betweenSD)+' units. Intraclass correlation '+round(m.icc)+'. At the variance boundary, all fitted means coincide.');
 });
 add('pooling',[choice('Within-site SD','2','1','4'),choice('Between-site SD','1','0','3')],([i,j])=>{
   const g=[[15],[14,15,15,16],seq(16,k=>k%2?14:16)],m=T.partialPool(g,[2,1,4][i],[1,0,3][j],10);
   return output('Known variance components',['n','Raw mean','Local weight','Estimate'],g.map((v,k)=>[v.length,m.means[k],round(m.weights[k]),round(m.pooled[k])]),
    'Overall mean fixed at 10 units. Each estimate is 10 + local weight × (site mean − 10).');
 });
 stages('comparison','Data pattern',['Nearly linear','Curving','One extreme point'],i=>{
   const x=times(8),y=x.map((v,j)=>2*v+[.4,-.2,.3,-.6,.7,-.3,.4,-.7][j]+(i===1?.5*v*v:i===2&&j===7?8:0));
   const models=[T.regression(x,y),T.regression(x.map(t=>[t,t*t]),y)];
   return output('Same eight measurements',['Fit','SSE','AIC','BIC'],models.map((m,k)=>[k?'Quadratic':'Line',round(m.sse),round(m.aic),round(m.bic)]),
     'Signals '+y.map(round).join(', ')+' at times 1–8. Independent Gaussian errors. Both criteria use maximum likelihood and count the variance parameter. Prefer smaller values within a criterion.');
 });
 stages('missing','Unrecorded delay',['Low scenario','Observed mean','High scenario'],i=>{
   const x=[2,4,null,6,null,8],replace=[0,5,15][i],m=T.missingSensitivity(x,[replace]);
   return output('Delays in seconds',['Row','Recorded','Scenario'],x.map((v,k)=>[k+1,v??'Missing',v??replace]),
    m.missing+' of '+m.n+' records missing. Observed mean '+round(m.observedMean)+' s. Scenario mean '+round(m.scenarios[0].mean)+' s. The original log stays unchanged.');
 });
 stages('robustness','Audit the last entry',['As recorded','Verified correction','Omit disputed row'],i=>{
   const y=[2,3,4,5,6,7];
   if(i!==2)y.push(i?8:38);
   const x=times(y.length),m=T.regression(x,y),summary=T.summary(y);
   return output('Instrument log',['Time','Signal'],rows(x,y),
    'Mean '+round(summary.mean)+', median '+summary.median+' units. Slope '+round(m.coefficients[1])+' units/min. Only independent records can justify a correction.',
    scatter(x,y,'Minutes','Signal units',m.coefficients));
 });
 add('predictive',[choice('Assumed SD','1','3','6'),seedField],([i,j])=>{
   const readings=[7,8,9,10,11,12,13],sd=[1,3,6][i],m=T.predictiveCheck(readings,10,sd,1000,seeds[j]);
   const bins=[0,2,4,6,8,10,12,14,16,18,20,22,24];
   const h=T.histogram(m.ranges,bins),counts=h.bins.map(b=>b.count);
   return output('Replicate ranges',['Range','Frequency'],h.bins.map(b=>[b.lower+' to '+b.upper,b.count]),
    'Observed range '+m.observed+' units. Fixed Gaussian mean 10. Seed '+m.seed+', 1,000 samples of seven. Fraction reaching the observed range '+round(m.tail)+'. Above 24 units '+h.outside+'. Upper endpoints excluded except 24.',
    {kind:'histogram',edges:bins,values:counts,unit:'Replicates'});
 });
 stages('capital14','Analyze repeat visits',['Treat rows as independent','Use subject means','Fit random intercepts'],i=>{
   const visits=[[1,2,3],[3,4,5],[7,8,9],[9,10,11]];
   const m=T.randomIntercept(visits),x=i?m.means:visits.flat();
   const se=i===2?Math.sqrt((m.betweenSD**2 + m.withinSD**2/3)/4):T.summary(x).sd/Math.sqrt(x.length);
   return output('Four observers, three visits each',['ID','Times in s','Mean','Fitted baseline'],
     visits.map((v,k)=>[k+1,v.join(', '),m.means[k],i===2?round(m.pooled[k]):'—']),
     'Grand mean '+round(T.mean(x))+' s. Estimated SE '+round(se)+' s. '+[
       'This calculation assumes twelve independent readings.','These four means represent independently recruited observers.',
       'The random intercept estimates same-person correlation at '+round(m.icc)+'.'
     ][i]);
 });
})(globalThis.StatLabs,globalThis.StatisticsTools);
