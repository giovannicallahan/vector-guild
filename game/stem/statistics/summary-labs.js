'use strict';
(function({add,choice,output,bars},T){
 const fmt=(x,k=3)=>Number.isFinite(x)?String(+x.toFixed(k)):'Undefined';
 const pct=x=>Number.isFinite(x)?fmt(x*100,2)+'%':'Undefined';
 add('tallies',[choice('Include events','R1','R1–R2','R1–R3','All four rows'),choice('Duplicate rule','Every row','One per event ID')],([i,j])=>{
   const a=['Blue','Gold','Blue','Blue'].slice(0,j?Math.min(3,i+1):i+1),f=T.frequency(a,['Blue','Gold']);
   return output('Log · R1 Blue, R2 Gold, R3 Blue, R3 Blue',['Label','Marks','Count'],f.rows.map(x=>[x.label,'Ⅰ'.repeat(x.count)||'—',x.count]),
    'Included '+f.n+' observations. '+(i===3&&!j?'Check the duplicated R3 before publishing.':'One mark per included event.'),bars(['Blue','Gold'],f.rows.map(x=>x.count)));
 });
 add('relative',[choice('Display','Raw counts','Shares within each crew'),choice('North total','40','60','80')],([i,j])=>{
   const n=40+j*20;
   return output('Urgent requests',['Crew','Urgent','Total','Share'],[['North',12,n,pct(12/n)],['South',8,20,'40%']],
    'The North count stays fixed while the number of requests changes.',bars(['North','South'],i?[+(1200/n).toFixed(2),40]:[12,8],i?'percent of crew requests':'requests'));
 });
 add('cumulative',[choice('Wait limit','1 min','2 min','3 min'),choice('Endpoint rule','At most','Strictly below')],([i,j])=>{
   const f=T.frequency([1,1,2,2,2,2,2,3,3,3],[1,2,3],true);
   const n=f.rows[i-j]?.cumulativeCount||0;
   return output('Waits at the station',['Minutes','Count','Running share','Included'],f.rows.map((r,k)=>[r.label,r.count,pct(r.cumulative),k<=i-j?'Yes':'No']),
    n+' of 10 meet the condition. Moving the boundary changes which observations count.');
 });
 add('bars',[choice('Displayed scale','From zero','Truncate at 90'),choice('View','Original order','Sort by count')],([i,j])=>{
   const names=['East','West'],vals=[91,93];if(j){names.reverse();vals.reverse()}
   return output('Dashboard audit',['Unit','Real count','Drawn length'],vals.map((v,k)=>[names[k],v,v-i*90]),
     i?'Intentionally misleading reconstruction. A two-count difference looks like a tripling.':'With the baseline at zero, 93 is about 2.2% higher than 91.',bars(names,vals.map(v=>v-90*i),i?'units above 90 · audit only':'requests'));
 });
 add('histogram',[choice('Bin edges in seconds','0, 5, 10','0, 2, 10','0, 2, 4, 6, 8, 10')],([i])=>{
   const xs=[0,1,1,1.8,2,4,5,6,8,10],edges=[[0,5,10],[0,2,10],[0,2,4,6,8,10]][i],b=T.histogram(xs,edges).bins;
   return output('Exposures · '+xs.join(', ')+' seconds',['Interval','Count','Count / sec'],b.map(r=>['['+r.lower+', '+r.upper+(r.closedRight?']':')'),r.count,fmt(r.count/(r.upper-r.lower))]),
   'Each area equals the number in that interval. A wide bin can be short.',{kind:'histogram',edges,values:b.map(r=>r.count/(r.upper-r.lower)),unit:'Count per second'});
 });
 add('shape',[choice('Operating conditions','Normal run','Delayed run','Two stations')],([i])=>{
   const values=[[1,3,7,9,7,3,1],[15,8,4,2,1,1,1],[2,9,3,0,3,10,2]][i],edges=[0,2,4,6,8,10,12,14];
   return output('Station waits',['Wait (min)','Frequency'],values.map((v,j)=>[2*j+'–'+(2*j+2),v]),
    ['Roughly symmetric.','Many short waits and a long right tail.','Two concentrations of waits. Investigate the station labels.'][i],{kind:'histogram',edges,values,unit:'Count per two-minute bin'});
 });
 const pointControl=choice('Move the last reading',...Array.from({length:13},(_,i)=>String(i)));
 add('mean',[choice('Add an exposure','None','5 s','15 s','25 s')],([i])=>{
   const x=i?[2,4,9,[0,5,15,25][i]]:[2,4,9],b=T.summary(x);
   return output('Mean · '+fmt(b.mean)+' s',['Exposure (s)','Deviation (s)'],x.map((v,j)=>[v,fmt(b.deviations[j])]),
    'The mean balances the signed distances. Their sum is zero.',{kind:'deviation',values:x,mean:b.mean,unit:'seconds'});
 });
 add('median',[choice('High reading','8 mm','100 mm','500 mm'),choice('Sample','Even','Add 5 mm')],([i,j])=>{
   const b=T.summary([2,4,8,[8,100,500][i]].concat(j?[5]:[]));
   return output('Sorted sensor readings',['Order','Length (mm)','Middle?'],b.sorted.map((x,k)=>[k+1,x,Math.abs(k-(b.n-1)/2)<=.5?'Yes':'No']),
    'Median '+b.median+' mm. Mean '+fmt(b.mean)+' mm. Change the extreme and compare which center moves.');
 });
 add('mode',[choice('Precision','Exact','Nearest degree','Nearest 5 degrees')],([i])=>{
   const raw=[7.6,7.8,8.2,9.6,10.3,10.4],x=raw.map(v=>i===0?v:i===1?Math.round(v):5*Math.round(v/5)),f=T.frequency(x),m=T.summary(x);
   return output('Rounded temperature (°C)',['Value','Count'],f.rows.map(r=>[r.label,r.count]),m.modes.length?'Most frequent · '+m.modes.join(' and '):'No repeated mode.',bars(f.rows.map(r=>String(r.label)),f.rows.map(r=>r.count)));
 });
 add('capital02',[choice('Display waits','All records','Hide the shutdown'),choice('Variable','Wait in minutes','Telescope')],([i,j])=>{
   const x=[1,2,2,3,3,3,4,4,5,40].slice(0,10-i),t=T.summary(x),f=T.frequency('ABACBABACA'.slice(0,10-i).split('')),edges=[0,5,10,15,20,25,30,35,40];
   if(j)return output('Equipment',['Scope','Requests'],f.rows.map(r=>[r.label,r.count]),'Each request is attached to one scope. Omitting the last also removes one A.',bars(f.rows.map(r=>r.label),f.rows.map(r=>r.count)));
   return output('Wait dashboard',['Minutes','Mean','Median'],[[x.join(', '),fmt(t.mean),fmt(t.median)]],i?'A record is hidden. Justify any exclusion.':'The shutdown is a real wait. Preserve it in the raw data.',{kind:'histogram',edges,values:T.histogram(x,edges).bins.map(b=>b.count),unit:'Count per five-minute bin'});
 });
 add('range',[choice('Endpoint','6 °C','9 °C','40 °C'),choice('Middle','5 °C','4 °C')],([i,j])=>{
   const x=[4,5-j,[6,9,40][i]],b=T.summary(x);
   return output('Harbor air',['Readings (°C)','Min','Max','Range'],[[x.join(', '),b.min,b.max,b.range]],'Range uses only the extremes. Change the middle while holding the endpoints fixed.',bars(['Low','Middle','High'],x,'°C'));
 });
 add('quartiles',[choice('Ordering','Full survey','One high outlier','Repeated middle')],([i])=>{
   const b=T.summary([[1,2,3,4,5,6,7,8,9],[1,2,3,4,5,6,7,8,39],[1,4,4,4,4,4,4,6,9]][i]);
   return output('Sorted minutes · '+b.sorted.join(', '),['Q1','Median','Q3','IQR'],[[b.q1,b.median,b.q3,b.iqr]],
    'Type 7 quartiles. Whiskers reach observations within the fences '+fmt(b.lowerFence)+' and '+fmt(b.upperFence)+'. Outside · '+(b.outliers.join(', ')||'none')+'.',{kind:'box',summary:b,unit:'min'});
 });
 add('deviations',[{...pointControl,initial:6}],([v])=>{
   const x=[4,5,v],b=T.summary(x);
   return output('Mean moves to '+fmt(b.mean)+' ms',['Reading (ms)','Signed distance','Square'],x.map((a,i)=>[a,fmt(b.deviations[i]),fmt(b.deviations[i]**2)]),'All points are measured from the new mean. The unrounded signed distances sum to zero.',{kind:'deviation',values:x,mean:b.mean,unit:'ms'});
 });
 function sensors([i,j],key){
   const x=[[4,5,6],[2,5,8],[5],[5,5,5],[2,null,8]][i],b=T.summary(x,j?'population':'sample'),valid=x.filter(Number.isFinite);
   const base=j?'Population · N':'Sample · n − 1',unit=key==='variance'?'Variance (ms²)':'SD (ms)';
   const values=[b.n,fmt(b.sumSquares),b.denominator,fmt(key==='variance'?b.variance:b.sd)];
   return output(base+' = '+b.denominator+' · ['+x.map(n=>n??'missing').join(', ')+'] ms',['Valid n','Σd² (ms²)','Divisor',unit],[values],
     (key==='variance'?'Variance = Σd² / ':'SD = √(Σd² / ')+(j?'N':'(n − 1)')+(key==='variance'?'':')')+'. Mean '+fmt(b.mean)+' ms. '+
     (b.n===1&&!j?'No remaining degree of freedom.':b.missing?'One missing observation excluded. Explain why that may bias the estimate.':'Compare this with a pinned run.'),
     {kind:'deviation',values:valid,mean:b.mean,unit:'ms'});
 }
 for(const id of ['variance','sigma','capital03'])add(id,[choice('Sensor','A · narrow','B · wide','Single','Constant','Gap'),choice('Denominator','Sample','Population')],v=>sensors(v,id));
 add('zscores',[choice('Readout','72, mean 60','95, mean 85','Constant sensor'),choice('Calibration','Original','Multiply by 10')],([i,j])=>{
   const k=j?10:1,x=[72,95,6][i]*k,avg=[60,85,6][i]*k,sd=[6,10,0][i]*k;
   return output('Standardization',['Value','Mean','SD','z'],[[x,avg,sd,sd?(x-avg)/sd:'Undefined']],'z = (value − mean) / SD. '+(sd?'Changing units rescales both numerator and denominator.':'No spread means no standard deviation units.'));
 });
 const real=[[4,4,7,7,8,9,10,10,10,11,11,12],[2,10,4,22,16,10,18,26,34,17,28,14]];
 const paired=(x,y,note,labels=['x','y'],fit=true,extra='')=>{
   const a=T.pairs(x,y),[xLabel,yLabel]=labels;
   return output('Pairs · '+a.n,[xLabel,yLabel],x.map((v,i)=>[v,y[i]]),note+' Pearson r = '+fmt(a.pearson)+'. '+extra,
    {kind:'scatter',x,y,xLabel,yLabel,fit:fit&&a.slope!==null?[a.intercept,a.slope]:null});
 };
 add('pairs',[choice('Pairing','Match station ID','Reverse one column','Sort independently')],([i])=>paired([2,4,6,8],[[3,9,5,6],[6,5,9,3],[3,5,6,9]][i],i?'A false pairing changes the relationship.':'One point contains two readings from one station.',['Morning (ms)','Evening (ms)']));
 add('scatter',[choice('Historical observations','First 6','First 9','First 12')],([i])=>paired(...real.map(a=>a.slice(0,6+i*3)),'R cars, 1920s observations, ordered subset. Descriptive only.',['Speed (mph)','Stop (ft)']));
 add('covariance',[choice('Second variable','Aligned','Reversed','In smaller units')],([i])=>{
   const x=[1,2,3],y=[[2,4,6],[6,4,2],[20,40,60]][i],b=T.pairs(x,y);
   return output('Sample covariance · '+fmt(b.covariance),['x','y','Centered product'],x.map((v,j)=>[v,y[j],(v-2)*(y[j]-(i===2?40:4))]),'Divide the product sum by 2. Covariance units change with the scale.',{kind:'scatter',x,y,xLabel:'x',yLabel:'y'});
 });
 add('pearson',[choice('Add an influential point','Base','High aligned','High reversed','Constant Y')],([i])=>paired(i===1||i===2?[1,2,3,4,10]:[1,2,3,4],[[1,3,2,4],[1,3,2,4,11],[1,3,2,4,-6],[2,2,2,2]][i],'Check leverage and spread before reading the correlation.'));
 add('spearman',[choice('Order transform','Curved','Tied pairs','Decreasing')],([i])=>{
   const x=[1,2,3,4],y=[[1,4,9,16],[2,2,5,5],[9,6,4,1]][i],b=T.pairs(x,y);
   const out=paired(x,y,'Spearman ρ = '+fmt(b.spearman)+'. Ties use average ranks.');
   out.headers.push('Rank y');T.ranks(y).forEach((n,j)=>out.rows[j].push(n));return out;
 });
 add('confounding',[choice('Crew assignment','Pooled','Novices','Experienced')],([i])=>{
   const m=[[57,35],[30,32],[60,62]][i];
   return output('Completed jobs per 100',['Interface','Successes','Attempts'],[['New',[570,30,540][i],i?[100,100,900][i]:1000],['Old',[350,288,62][i],i?[100,900,100][i]:1000]],
    'Experienced operators usually chose New. Compare the rate within each experience level.',bars(['New','Old'],i?m:[57,35],'successes per 100'));
 });
 const x1=[10,8,13,9,11,14,6,4,12,7,5];
 const sets=[[8.04,6.95,7.58,8.81,8.33,9.96,7.24,4.26,10.84,4.82,5.68],[9.14,8.14,8.74,8.77,9.26,8.1,6.13,3.10,9.13,7.26,4.74],[7.46,6.77,12.74,7.11,7.81,8.84,6.08,5.39,8.15,6.42,5.73]];
 add('nonlinear',[choice('Anscombe examples','I','II','III','Perfect U')],([i])=>i<3?paired(x1,sets[i],'Constructed teaching data, Anscombe (1973). Compare the shapes.'):paired([-2,-1,0,1,2],[4,1,0,1,4],'The curved relationship is exact.'));
 add('capital04',[choice('Potential confounder','All crews','Junior','Senior')],([i])=>{
   const x=[1,2,3,6,7,8],y=[3,2,1,9,8,7],at=i===2?3:0;
   return paired(x.slice(at,i===1?3:6),y.slice(at,i===1?3:6),'The two training groups have different starting levels.',['Practice (h)','Score']);
 });
})(globalThis.StatLabs,globalThis.StatisticsTools);
