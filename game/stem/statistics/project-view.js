/* Notebook and defense. The same study runs with plain tables and with SVG. */
(function(w){
 'use strict';
 const J=w.StatProject,E=w.MiraLab.esc,S=w.StatStudy;
 const f=x=>Number.isFinite(x)?String(+x.toFixed(3)):'—';
 const fmtP=x=>x<.001?x.toExponential(2):f(x);
 const trust='Locally attested, reviewer not verified.';
 const heading={protocol:'Register the rehearsal',rehearsal:'Reconstruct the result',proposal:'Design your investigation',report:'Prepare your report',defense:'Answer a critique',pending:'Awaiting a returned rubric',defended:'Local review recorded'};
 const next={protocol:'Lock protocol and inspect data',rehearsal:'Check analysis and open project',proposal:'Register plan and open records',report:'Check report and invite critique',defense:'Freeze submission for review'};
 const tag=(key,title,options,a)=>{
   const label='<label>'+E(title),attr=' data-pfield="'+key+'"';
   if(!options)return label+'<textarea maxlength="800"'+attr+'>'+E(a[key])+'</textarea></label>';
   if(typeof options==='string')return label+'<input maxlength="32" autocomplete="off" type="text"'+attr+' value="'+E(a[key])+'" placeholder="'+E(options)+'"></label>';
   return label+'<select'+attr+'><option value="">Select…</option>'+Object.entries(options).map(([k,value])=>'<option value="'+E(k)+'"'+(a[key]===k?' selected':'')+'>'+E(value)+'</option>').join('')+'</select></label>';
 };
 const action=(key,t,extra='')=>'<button type="button" data-p="'+key+'" '+extra+'>'+E(t)+'</button>';
 const code=s=>'<details><summary>Reproduce in R</summary><pre>'+E(s)+'</pre></details>';
 const grid=(table,t,headers,rows)=>'<div class="reading" tabindex="0" role="region" aria-label="'+E(t)+'">'+table(t,headers,rows)+'</div>';
 const guide='<p>The first letter is cognitive demand. The second is physical demand. Each can be low (L) or high (H). Twelve fictional participants complete eight trials in each of four conditions. Times are in milliseconds. Accuracy is 1 for correct and 0 otherwise.</p>';
 const rubric=()=>'<details><summary>Six criteria for human review</summary><p>Ask a different person to review your work. '+trust+' The reference matches a report revision. It cannot prove who filled in the rubric.</p><p>0 · missing or incorrect. 1 · partial. 2 · independently adequate. 3 · survives a counterexample. Every criterion must reach 2 and the critique must be resolved.</p>'+J.rubric.map(([name,goal,example])=>'<h3>'+E(name)+'</h3><p>'+E(goal)+'</p><p>Example · '+E(example)+'</p>').join('')+'</details>';
 const studyNames=['Balanced','Incomplete','Order test','Repeat'];
 const count=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
 function investigate(p,table,plot){
   const {id,data,summary}=J.sample(p.view,p),labels=S.labels;
   const means=summary.cells.map(c=>c.ms.estimate),show=x=>x.toFixed(6);
   const ordered=p.view===2,incomplete=p.view===1;
   const title=studyNames[p.view]+' · seed '+id;
   const choices=studyNames.map((name,i)=>action('view',(p.seen.includes(i)?'✓ ':'')+name,'aria-pressed="'+(p.view===i)+'" data-i="'+i+'"')).join('');
   const task=incomplete?'Count how many people have eight usable times in every cell. Count again allowing one or more. A missing cell has no mean.':
     ordered?'Check which conditions occur at the end. Could a change in alertness explain a difference?':
     'Find the cognitive cost at high physical demand (HH − LH) and low physical demand (HL − LL). Subtract the second cost from the first. Add and subtract the margin to get a 95% interval. Keep the full values until the last step.';
   const rows=data.people.map(x=>[x.person,...x.n]);
   return guide+'<div class="tools">'+choices+'</div><h2>'+title+'</h2>'+
     '<p>Keep one copy of each exact duplicate. Retain correct and incorrect responses with valid times from 150 to 2000 ms. Primary analysis requires eight valid trials in each cell.</p>'+
     '<p>'+data.valid.length+' valid · '+data.dropped.duplicate+' duplicates · '+data.dropped.invalid+' invalid · '+data.dropped.missing+' missing</p>'+
     action('raw','Save this sample as CSV')+'<p>'+task+'</p>'+
     (incomplete?grid(table,'Usable trials by participant',['ID',...labels],rows):
       ordered?grid(table,'Check for a time trend',['Cell','Mean trial','In last 8'],labels.map((l,i)=>[l,f(data.order[i]),data.valid.filter(x=>x.cell===l&&x.order>24).length])):
         grid(table,'Mean time by condition',['Cell','Mean ms','Correct share'],summary.cells.map((c,i)=>[c.cell,show(means[i]),f(c.accuracy.estimate)]))+
         '<p>95% margin · ±'+show(summary.interaction.upper-summary.interaction.estimate)+' ms. This is the standard error of the participant contrasts multiplied by the two-sided t critical value with 11 degrees of freedom.</p>'+
         plot({kind:'paired',axis:'Cognitive demand',values:[means.slice(0,2),means.slice(2)],unit:'Time (ms)',labels:['Low physical','High physical']}))+
     '<details><summary>Inspect participant records</summary>'+grid(table,'Participant means in ms',['ID',...labels],data.people.map(x=>[x.person,...x.times.map(f)]))+
     grid(table,'Proportions correct',['ID',...labels],data.people.map(x=>[x.person,...x.accuracy.map(f)]))+'</details>';
 }
 function debrief(p,table,plot){
   const first=J.study(0,p),incomplete=J.sample(1,p),order=J.sample(2,p),last=J.sample(3,p);
   const sensitivity=S.analyze(incomplete.data,false);
   const ref=S.benchmark,example=J.sample(0),studies=[example,first,last],names=studies.map(a=>'Seed '+a.id);
   const results=studies.map(({summary:{interaction:t}})=>[t.lower,t.estimate,t.upper]);
   const t=first.summary.interaction,fit=first.accuracy;
   return '<h3>Check your analysis</h3><p>Your balanced contrast is '+f(t.estimate)+' ms. The repeat gives '+f(last.summary.interaction.estimate)+' ms. Both use the same protocol. A new draw can change the decision.</p>'+
     '<details><summary>Compare the samples and the model</summary>'+
     grid(table,'Paired contrasts in ms',['Seed','Estimate','SE','95% low','95% high'],studies.map(({id,summary:{interaction:t}})=>[id,f(t.estimate),f(t.se),f(t.lower),f(t.upper)]))+
     plot({kind:'interval',labels:names,values:results,target:ref.target,unit:'ms · line at the generator mean'})+
     '<p>'+ref.note+'</p><p>In '+count(ref.samples)+' separate reference draws, only '+ref.narrowAs321+' had a standard error as small as seed 321. The mean estimate was '+f(ref.mean)+' ms and the average standard error was '+f(ref.meanSE)+' ms.</p>'+
     '<p>'+count(ref.hits)+' intervals contained the generator mean of '+ref.target+' ms ('+(100*ref.hits/ref.samples).toFixed(2)+'%). This measures coverage across repetitions. A single interval can miss.</p>'+
     '<p>The simulator draws each person’s interaction uniformly from −10 to 50 ms before trial noise. Your rehearsal uses a seed sequence fixed before inspecting the results. Keep every attempt, including those with wide intervals.</p>'+
     '</details><details><summary>Reproduce the fitted results</summary>'+
     '<p>Form one contrast per participant. For independent people with approximately normal contrasts, t('+t.df+') = '+f(t.statistic)+'. Its square gives the one-degree-of-freedom interaction F.</p>'+
     grid(table,'Repeated measures · F(1, 11)',['Effect','ms','F','p','Partial η²'],first.summary.effects.map(e=>[e.label,f(e.estimate),f(e.F),fmtP(e.p),f(e.eta)]))+
     '<p>In the incomplete file, changing the minimum from eight usable trials per cell to one changes the sample from '+incomplete.summary.n+' to '+sensitivity.n+' people. The estimates are '+f(incomplete.summary.interaction.estimate)+' and '+f(sensitivity.interaction.estimate)+' ms. Missingness may change who is represented.</p>'+
     '<p>The order test put every HH trial last. A 55 ms fatigue penalty produced an apparent interaction of '+f(order.summary.interaction.estimate)+' ms even with the demand interaction switched off.</p>'+
     (fit?grid(table,'Balanced accuracy · binomial logit',['Term','Log odds','Odds ratio'],['Cognitive at low physical','Physical at low cognitive','Interaction'].map((label,i)=>[label,f(fit.logOdds[i]),f(fit.odds[i])])):'<p>The accuracy fit failed. Check for sparse or separated groups.</p>')+
     '<p>Participant intercepts account for baseline accuracy. Shared slopes and conditional independence of trials are assumptions. Fatigue can undermine that independence.</p>'+
     '<div class="tools">'+studyNames.map((name,i)=>action('raw-'+i,'Save '+name+' CSV')).join('')+'</div><p>For the R example, rename your chosen file to study.csv.</p>'+code(S.rCode)+'</details>';
 }
 function guided(p,table,plot){
   const {data,summary:a,sensitivity:b,accuracy:log}=J.study(p.view),cell=a.cells,means=cell.map(x=>x.ms.estimate),t=a.interaction;
   const labels=['LL','HL','LH','HH'];
   const group=g=>g.map(x=>f(x)).join(' / ');
   function section(title,body){return '<details><summary>'+title+'</summary>'+body+'</details>'}
   return guide+'<div class="tools">'+J.conditions.map((v,i)=>action('view',(p.seen.includes(i)?'✓ ':'')+v,'aria-pressed="'+(p.view===i)+'" data-i="'+i+'"')).join('')+'</div>'+
     '<h2>'+J.conditions[p.view]+'</h2><p>Keep the first exact copy per participant and trial. Flag missing records and times outside 150–2000 ms. Keep all valid responses, including errors. The primary time analysis requires eight valid trials per cell.</p>'+
     '<p>'+data.valid.length+' valid · '+data.dropped.duplicate+' duplicates · '+data.dropped.invalid+' invalid · '+data.dropped.missing+' missing</p>'+
     action('raw','Save raw study.csv')+
     section('Audit participant means and trial order',
       grid(table,'Participant means (ms)',['ID',...labels,'Counts in cell order'],data.people.map(x=>[x.person,...x.times.map(f),x.n.join(' / ')]))+
       grid(table,'Proportions correct',['ID',...labels],data.people.map(x=>[x.person,...x.accuracy.map(f)]))+
       grid(table,'Order audit',['Cell','Mean trial','Number in final 8'],labels.map((l,i)=>[l,f(data.order[i]),data.valid.filter(x=>x.cell===l&&x.order>24).length])))+
     plot({kind:'paired',axis:'Cognitive demand',values:[means.slice(0,2),means.slice(2)],unit:'Decision time (ms)',labels:['Low physical','High physical']})+
     grid(table,'Eligible participants · '+a.n,['Cell','Time ms','95% t interval','Correct'],cell.map(x=>[x.cell,f(x.ms.estimate),f(x.ms.lower)+' – '+f(x.ms.upper),f(x.accuracy.estimate)]))+
     section('Compare matched observations',plot({kind:'paired',axis:'Physical demand',values:a.people.map(x=>[x.times[1]-x.times[0],x.times[3]-x.times[2]]),labels:a.people.map(x=>x.person),unit:'Cognitive cost (ms)'})+
       grid(table,'Costs within each person',['ID','HL − LL','HH − LH','Difference'],a.people.map(({person,times:[ll,hl,lh,hh]})=>[person,f(hl-ll),f(hh-lh),f((hh-lh)-(hl-ll))])))+
     '<h3>Within-participant ANOVA</h3><p>Average each main effect across the other demand. Test the interaction as (HH − LH) − (HL − LL). A positive result means a larger cognitive cost under high physical demand.</p>'+
     grid(table,'Repeated measures · F(1, '+(a.n-1)+')',['Effect','ms','F','p','Partial η²'],a.effects.map(e=>[e.label,f(e.estimate),f(e.F),fmtP(e.p),f(e.eta)]))+
     plot({kind:'interval',unit:'95% t intervals in ms',values:a.effects.map(x=>[x.lower,x.estimate,x.upper]),labels:['A','B','A×B'],target:0})+
     grid(table,'Contrast intervals',['Effect','Lower ms','Upper ms'],a.effects.map((x,i)=>[['A · Cognitive','B · Physical','A×B'][i],f(x.lower),f(x.upper)]))+
     '<p>Paired t('+t.df+') = '+f(t.statistic)+'. Squaring gives '+f(t.statistic**2)+', the interaction F. Partial η² = F / (F + '+t.df+'). Independent participants and approximately normal contrasts are assumed. Intervals are per contrast, without simultaneous coverage.</p>'+
     '<p>Requiring at least one trial per cell instead yields '+b.n+' people and an interaction of '+f(b.interaction.estimate)+' ms. Participant averages still have equal weight. Precision can differ by cell. Missing cells need explicit assumptions and cannot become zeros.</p>'+
     '<h3>Trial-level accuracy</h3>'+(log?grid(table,'Binomial logit · '+log.n+' trials',['Term','Log odds','Odds ratio'],['Cognitive at low physical','Physical at low cognitive','Ratio of odds ratios'].map((name,i)=>[name,f(log.logOdds[i]),f(log.odds[i])])):'<p>Fit unavailable. Inspect sparse or separated outcomes.</p>')+
     '<p>One intercept per participant accounts for stable baseline differences. Effects assume common slopes and conditionally independent trials. Fatigue could violate this. Coefficients are descriptive. Compare both time and correctness before claiming a speed benefit.</p>'+code(S.rCode);
 }
 function independent(a,table,plot,submitted){
   const r=J.results(a),sim=a.source==='simulation';
   return '<p>'+E(J.sources[a.source].source)+'</p><h3>'+E(a.question)+'</h3><p>'+E(a.plan)+'</p><p>Audit plan · '+E(a.rule)+'</p>'+
     '<p>Method · '+E(a.method)+' · '+r.rows.length+' complete rows. '+(sim?'Seed '+E(a.seed)+'. A is original and B is revised. AB denotes original first.':'This is an ordered archive excerpt. Treat extrapolation cautiously.')+'</p>'+
     action('data','Save observations.csv')+'<details><summary>Inspect every observation</summary>'+grid(table,'Original rows',r.labels,r.rows)+'</details>'+
     '<h3>Figure 1</h3>'+plot(r.plots[0])+'<h3>Figure 2</h3>'+plot(r.plots[1])+
     (!sim?'<details><summary>Fitted values and residuals</summary>'+grid(table,'Linear fit',['ID','Fit','Residual'],r.plots[1].x.map((v,i)=>['R'+(i+1),f(v),f(r.plots[1].y[i])]))+'</details>':'')+
     (submitted?'<p>Estimate · '+f(r.estimate)+' '+r.unit+'. Removing each row once gives a range from '+f(r.lo)+' to '+f(r.hi)+'. This is a sensitivity check.</p>'+
       (sim?'<p>95% paired t interval · '+f(r.interval.lower)+' to '+f(r.interval.upper)+' ms. Assume independent stations with approximately normal differences. Consider order effects.</p>':'<p>The range of leave-one-out estimates is not a confidence interval. Archive selection and dependence limit population claims.</p>'):
       '<p>Use the observations to calculate '+(sim?'the average of the signed station differences B − A. To investigate order, compare AB and BA separately.':
         a.method==='pearson'?'the correlation. Divide the sample covariance by the product of the two sample standard deviations.':'the slope. Divide the sample covariance of x and y by the sample variance of x.')+
       ' Recompute after leaving one row out. Explain what could make the result unstable.</p>')+code(r.r);
 }
 function html(p,table,plot){
   p=p||J.blank();
   const a=p.values,stage=p.status,modern=p.rehearsal===2,field=(k,t,options)=>tag(k,t,options,a);
   let left='',right='';
   if(stage==='protocol'){
     left=guide+'<h3>Preregister a 2 × 2 comparison</h3><p>Does cognitive demand cost more time at high physical demand? How does accuracy change? The planned action threshold is 40 ms for the interaction. The instrument accepts 150–2000 ms.</p><p>Compare (HH − LH) with (HL − LL). No record is revealed until your plan is locked.</p>';
     right=field('target','Outcomes',{time:'Time only',both:'Time and trial correctness',rank:'Fastest participant only'})+
       field('unit','Independent replication',{trial:'Each trial',condition:'Each condition',person:'Each participant'})+
       field('exclude','Preregister exclusions',{declared:'Audit duplicates and missingness. Enforce clock bounds.',drop:'Drop the slowest people after looking',zero:'Use 0 ms for missing trials'})+
       field('sign','Predicted interaction · unscored',{positive:'Positive',zero:'Zero',negative:'Negative',unsure:'Unsure'});
   }else if(stage==='rehearsal'&&modern){
     left=investigate(p,table,plot);
     right='<h3>Make the decision</h3><p>Sample pair '+(p.attempt+1)+' · Failed checks '+p.rejected+' · Prediction '+E(a.sign)+'</p>'+
       '<p>Compare the balanced and repeat samples. The incomplete and order files test other explanations. A submitted analysis that needs correction gets new samples.</p>'+
       field('timeMethod','Model the four time means',{rows:'Independent trial rows',within:'Repeated measures within each person',groups:'Four unrelated groups'})+
       field('binaryMethod','Model one accuracy trial',{normal:'Normal errors for individual outcomes',pooled:'One common success rate for all cells',logit:'Binomial logit with participant intercepts'})+
       field('contrast','Balanced interaction in ms · within 0.02','Signed value')+
       field('threshold','Balanced 95% interval',{negative:'Wholly negative',unclear:'Includes 0, stays below 40 ms',both:'Includes both 0 and 40 ms',below:'Above 0 and below 40 ms',cross:'Above 0 and includes 40 ms',above:'Wholly above 40 ms'})+
       field('check','Incomplete · stricter rule requires eight trials per cell',{same:'Both rules retain everyone',different:'Stricter rule keeps fewer people',more:'Stricter rule keeps more people'})+
       field('rival','Order test · strongest rival',{order:'Fatigue during the final block',person:'A different group received HH',rule:'An exclusion unique to LL'})+
       field('fresh','Repeat 95% interval',{negative:'Wholly negative',spans:'Includes zero',positive:'Wholly positive'});
   }else if(stage==='rehearsal'){
     left=guided(p,table,plot);
     right='<h3>Rehearsal record</h3><p>Predicted sign · '+E(a.sign)+'</p>'+
       field('timeMethod','Analyze balanced response times',{rows:'Treat 384 rows as independent',within:'Repeated-measures ANOVA on participant cell means'})+
       field('binaryMethod','Analyze trial accuracy',{logit:'Binomial logit with participant intercepts',normal:'Normal error model on ungrouped binary rows'})+
       field('contrast','Balanced interaction · ms, within 0.02','Difference of differences')+
       field('threshold','Balanced study · 40 ms action threshold',{above:'The interval exceeds 40',below:'Positive interval, wholly below 40',unclear:'The interval crosses zero'})+
       field('check','Incomplete archive · changing the rule',{same:'Both rules keep every participant',different:'8 complete sets, 10 with all four means',trial:'366 independent people'})+
       field('rival','HH always last · strongest rival',{fixed:'The file proves a biological mechanism',order:'Fatigue could mimic a demand interaction'})+
       field('fresh','Replication · seed 719',{same:'Same estimate and interval',spans:'Interval spans zero',proof:'This proves no interaction'});
   }else if(stage==='proposal'){
     left=(modern?debrief(p,table,plot):'')+'<h3>Choose one original investigation</h3><p>Decide what to estimate before seeing values. Choose a new synthetic crossover or a historical sample. Use fictional labels only.</p>'+Object.values(J.sources).map(s=>'<h3>'+E(s.label)+'</h3><p>'+E(s.x)+' · '+E(s.y)+'</p><p>'+E(s.source)+'</p>').join('');
     right=(p.reviews.length?'<p class="callout">Post-data amendment · '+E(J.sources[a.source].label)+'. The original registration is retained. '+E(p.reviews.at(-1).review.comment)+'</p>':
       field('source','Study',Object.fromEntries(Object.entries(J.sources).map(([k,v])=>[k,v.label])))+field('seed','Synthetic seed · 1000–999999','Only for calibration'))+
       field('question','Your original question, scope and units')+field('plan','Analysis plan, estimand and assumptions')+field('rule','Data quality checks and exclusion policy')+
       field('method','Primary method',{pearson:'Pearson correlation',paired:'Average paired change B − A',slope:'Least-squares slope',rows:'Independent-row comparison of repeated trials'});
   }else{
     left=independent(a,table,plot,stage!=='report'||!modern);
     if(stage==='report'){
       const r=J.results(a);
       right=(p.reviews.length?'<p class="callout">Revise after review · '+E(p.reviews.at(-1).review.comment)+'</p>':'')+
         field('audit','Data audit, missingness and decisions')+field('estimate','Reproduce estimate · '+r.unit+' within 0.002','Signed value')+
         field('scope','Permitted inference',{broad:'Universal causal law',bounded:'These records only'})+
         field('figure','Choose a figure to defend',{first:'Figure 1',second:'Figure 2'})+
         field('analysis','Explain the result and why your figure supports it')+field('limits','Address uncertainty, assumptions and a competing explanation')+field('recipe','Write a reproducible recipe for a second analyst');
     }else{
       right='<h3>Report</h3>'+['audit','analysis','limits','recipe'].map(k=>'<p>'+E(a[k])+'</p>').join('')+
         '<h3>Challenge from the review desk</h3><p>'+E(J.challenge(a))+'</p>';
       if(stage==='defense')right+=field('response','Respond with evidence and a limitation');
       else right+='<p>'+E(a.response)+'</p><p>Reference · '+E(J.reference(p))+'</p>'+action('report','Save complete report')+
          (stage==='pending'?'<p>Share the report with a different person yourself. Have them complete the rubric and return it. Use an anonymous label. The game checks the reference, scores and required fields. It cannot confirm who completed the rubric or judge the written reasoning.</p><div class="tools">'+action('rubric','Save blank rubric')+'<label class="option">Load returned rubric<input data-review type="file" accept=".json,application/json"></label></div>':'<p>Scholar · '+trust+' This achievement records local progress in the game.</p>');
     }
   }
   if(modern&&['defense','pending','defended'].includes(stage))right+='<p>Rehearsal · Sample pairs used '+(p.attempt+1)+' · Failed checks '+p.rejected+'</p>';
   if(p.reviews.length)right+='<details><summary>Prior review evidence</summary><p>'+trust+'</p>'+p.reviews.map(x=>'<p>'+E(x.review.reviewer)+' · '+E(x.review.comment)+'</p>'+x.review.evidence.map((z,i)=>'<p>'+E(J.rubric[i][0])+' · '+x.review.scores[i]+'/3 · '+E(z)+'</p>').join('')).join('')+'</details>';
   return '<section class="portfolio"><div class="rank"><span>Research Institute · '+(J.stages.indexOf(stage)+1)+' / 7</span><small>Use only the supplied data. Keep your report anonymous.</small></div><h2 tabindex="-1" id="project-title">'+heading[stage]+'</h2><div class="workspace"><div class="bench">'+left+'</div><div class="guide">'+right+rubric()+'<p tabindex="-1" data-pmessage role="status"></p>'+(next[stage]?action('advance',next[stage],'class="primary"'):'')+'</div></div></section>';
 }
 function exportFile(p,key){
   const modern=p.rehearsal===2;
   if(key==='raw'||/^raw-[0-3]$/.test(key)){
     const i=key==='raw'?p.view:Number(key.slice(-1)),sample=J.sample(i,p);
     return [modern?'study-'+sample.id+'-'+i+'.csv':'study.csv',S.csv(sample.raw)];
   }
   const a=p.values,r=J.results(a),ref=J.reference(p);
   if(key==='data')return ['observations.csv',r.tab];
   if(key==='rubric')return ['review-'+ref+'.json',JSON.stringify({reference:ref,reviewer:'',independent:false,critiqueAccepted:false,scores:[null,null,null,null,null,null],evidence:['','','','','',''],comment:'',
     instructions:'An independent assessor must set independent to true, enter a non-identifying reviewer label, record each score and specific evidence, decide critiqueAccepted and explain needed corrections. 0 absent, 1 partial, 2 adequate, 3 withstands a counterexample.'+(modern?' '+trust:''),criteria:J.rubric.map(x=>x[0])},null,2)];
   const notes=modern?{reviewTrust:trust,rehearsal:{edition:2,failedChecks:p.rejected,samplePairs:p.attempt+1,balanced:J.seed(0,p),replication:J.seed(3,p)}}:{};
   return ['report-'+ref+'.json',JSON.stringify({reference:ref,version:modern?2:1,source:J.sources[a.source],registrationAndResponse:a,challenge:J.challenge(a),observations:r.tab,estimate:r.estimate,units:r.unit,leaveOneOutRange:[r.lo,r.hi],interval:r.interval,figure:r.plots[a.figure==='second'?1:0],rCode:r.r,rubric:J.rubric,status:p.status,reviews:p.reviews,...notes},null,2)];
 }
 function download(p,key){
   const [name,data]=exportFile(p,key);
   if(w.AndroidSave?.exportFile){let s='';for(const x of new TextEncoder().encode(data))s+=String.fromCharCode(x);w.AndroidSave.exportFile(name,btoa(s));return}
   const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type:name.endsWith('.csv')?'text/csv':'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
 w.StatProjectView={html,download,exportFile};
})(globalThis);
