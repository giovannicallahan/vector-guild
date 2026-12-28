/* Notebook and defense. The same study runs with plain tables and with SVG. */
(function(w){
 'use strict';
 const J=w.StatProject,E=w.MiraLab.esc,S=w.StatStudy;
 const f=x=>Number.isFinite(x)?String(+x.toFixed(3)):'—';
 const fmtP=x=>x<.001?x.toExponential(2):f(x);
 const heading={protocol:'Register the rehearsal',rehearsal:'Reconstruct the result',proposal:'Design your investigation',report:'Prepare your report',defense:'Answer a critique',pending:'Awaiting independent review',defended:'Defense accepted'};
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
 const rubric=()=>'<details><summary>Six criteria for independent review</summary><p>0 · missing or incorrect. 1 · partial. 2 · independently adequate. 3 · survives a counterexample. Every criterion must reach 2 and the critique must be resolved.</p>'+J.rubric.map(([name,goal,example])=>'<h3>'+E(name)+'</h3><p>'+E(goal)+'</p><p>Example · '+E(example)+'</p>').join('')+'</details>';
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
 function independent(a,table,plot){
   const r=J.results(a),sim=a.source==='simulation';
   return '<p>'+E(J.sources[a.source].source)+'</p><h3>'+E(a.question)+'</h3><p>'+E(a.plan)+'</p><p>Audit plan · '+E(a.rule)+'</p>'+
     '<p>Method · '+E(a.method)+' · '+r.rows.length+' complete rows. '+(sim?'Seed '+E(a.seed)+'. A is original and B is revised. AB denotes original first.':'This is an ordered archive excerpt. Treat extrapolation cautiously.')+'</p>'+
     action('data','Save observations.csv')+'<details><summary>Inspect every observation</summary>'+grid(table,'Original rows',r.labels,r.rows)+'</details>'+
     '<h3>Figure 1</h3>'+plot(r.plots[0])+'<h3>Figure 2</h3>'+plot(r.plots[1])+
     (!sim?'<details><summary>Fitted values and residuals</summary>'+grid(table,'Linear fit',['ID','Fit','Residual'],r.plots[1].x.map((v,i)=>['R'+(i+1),f(v),f(r.plots[1].y[i])]))+'</details>':'')+
     '<p>Estimate · '+f(r.estimate)+' '+r.unit+'. Removing each row once gives a range from '+f(r.lo)+' to '+f(r.hi)+'. This is a sensitivity check.</p>'+
     (sim?'<p>95% paired t interval · '+f(r.interval.lower)+' to '+f(r.interval.upper)+' ms. Assume independent stations with approximately normal differences. Consider order effects.</p>':'<p>The range of leave-one-out estimates is not a confidence interval. Archive selection and dependence limit population claims.</p>')+code(r.r);
 }
 function html(p,table,plot){
   p=p||J.blank();
   const a=p.values,stage=p.status,field=(k,t,options)=>tag(k,t,options,a);
   let left='',right='';
   if(stage==='protocol'){
     left=guide+'<h3>Preregister a 2 × 2 comparison</h3><p>Does cognitive demand cost more time at high physical demand? How does accuracy change? The planned action threshold is 40 ms for the interaction. The instrument accepts 150–2000 ms.</p><p>Compare (HH − LH) with (HL − LL). No record is revealed until your plan is locked.</p>';
     right=field('target','Outcomes',{time:'Time only',both:'Time and trial correctness',rank:'Fastest participant only'})+
       field('unit','Independent replication',{trial:'Each trial',condition:'Each condition',person:'Each participant'})+
       field('exclude','Preregister exclusions',{declared:'Audit duplicates and missingness. Enforce clock bounds.',drop:'Drop the slowest people after looking',zero:'Use 0 ms for missing trials'})+
       field('sign','Predicted interaction · unscored',{positive:'Positive',zero:'Zero',negative:'Negative',unsure:'Unsure'});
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
     left='<h3>Choose one original investigation</h3><p>Decide what to estimate before seeing values. Choose a new synthetic crossover or a historical sample. Use fictional labels only.</p>'+Object.values(J.sources).map(s=>'<h3>'+E(s.label)+'</h3><p>'+E(s.x)+' · '+E(s.y)+'</p><p>'+E(s.source)+'</p>').join('');
     right=(p.reviews.length?'<p class="callout">Post-data amendment · '+E(J.sources[a.source].label)+'. The original registration is retained. '+E(p.reviews.at(-1).review.comment)+'</p>':
       field('source','Study',Object.fromEntries(Object.entries(J.sources).map(([k,v])=>[k,v.label])))+field('seed','Synthetic seed · 1000–999999','Only for calibration'))+
       field('question','Your original question, scope and units')+field('plan','Analysis plan, estimand and assumptions')+field('rule','Data quality checks and exclusion policy')+
       field('method','Primary method',{pearson:'Pearson correlation',paired:'Average paired change B − A',slope:'Least-squares slope',rows:'Independent-row comparison of repeated trials'});
   }else{
     left=independent(a,table,plot);
     if(stage==='report'){
       const r=J.results(a);
       right=(p.reviews.length?'<p class="callout">Revise after review · '+E(p.reviews.at(-1).review.comment)+'</p>':'')+
         field('audit','Data audit, missingness and decisions')+field('estimate','Reproduce estimate · '+r.unit+' within 0.002','Signed value')+
         field('scope','Permitted inference',{broad:'Universal causal law',bounded:'Limited to this design and these records'})+
         field('figure','Choose a figure to defend',{first:'Figure 1',second:'Figure 2'})+
         field('analysis','Explain the result and why your figure supports it')+field('limits','Address uncertainty, assumptions and a competing explanation')+field('recipe','Write a reproducible recipe for a second analyst');
     }else{
       right='<h3>Report</h3>'+['audit','analysis','limits','recipe'].map(k=>'<p>'+E(a[k])+'</p>').join('')+
         '<h3>Challenge from the review desk</h3><p>'+E(J.challenge(a))+'</p>';
       if(stage==='defense')right+=field('response','Respond with evidence and a limitation');
       else right+='<p>'+E(a.response)+'</p><p>Reference · '+E(J.reference(p))+'</p>'+action('report','Save complete report')+
          (stage==='pending'?'<p>Share the report with another person yourself. Have them complete the separate rubric file and return it. No personal information is needed. The game checks the file format and thresholds. Reviewer identity is based on trust.</p><div class="tools">'+action('rubric','Save blank rubric')+'<label class="option">Load returned rubric<input data-review type="file" accept=".json,application/json"></label></div>':'<p>Defense reviewed. Scholar records in-game achievement only.</p>');
     }
   }
   if(p.reviews.length)right+='<details><summary>Prior review evidence</summary>'+p.reviews.map(x=>'<p>'+E(x.review.reviewer)+' · '+E(x.review.comment)+'</p>'+x.review.evidence.map((z,i)=>'<p>'+E(J.rubric[i][0])+' · '+x.review.scores[i]+'/3 · '+E(z)+'</p>').join('')).join('')+'</details>';
   return '<section class="portfolio"><div class="rank"><span>Research Institute · '+(J.stages.indexOf(stage)+1)+' / 7</span><small>Progress is saved locally. No personal or private records.</small></div><h2 tabindex="-1" id="project-title">'+heading[stage]+'</h2><div class="workspace"><div class="bench">'+left+'</div><div class="guide">'+right+rubric()+'<p tabindex="-1" data-pmessage role="status"></p>'+(next[stage]?action('advance',next[stage],'class="primary"'):'')+'</div></div></section>';
 }
 function exportFile(p,key){
   if(key==='raw')return ['study.csv',S.csv(J.study(p.view).raw)];
   const a=p.values,r=J.results(a),ref=J.reference(p);
   if(key==='data')return ['observations.csv',r.tab];
   if(key==='rubric')return ['review-'+ref+'.json',JSON.stringify({reference:ref,reviewer:'',independent:false,critiqueAccepted:false,scores:[null,null,null,null,null,null],evidence:['','','','','',''],comment:'',
     instructions:'An independent assessor must set independent to true, enter a non-identifying reviewer label, record each score and specific evidence, decide critiqueAccepted and explain needed corrections. 0 absent, 1 partial, 2 adequate, 3 withstands a counterexample.',criteria:J.rubric.map(x=>x[0])},null,2)];
   return ['report-'+ref+'.json',JSON.stringify({reference:ref,version:1,source:J.sources[a.source],registrationAndResponse:a,challenge:J.challenge(a),observations:r.tab,estimate:r.estimate,units:r.unit,leaveOneOutRange:[r.lo,r.hi],interval:r.interval,figure:r.plots[a.figure==='second'?1:0],rCode:r.r,rubric:J.rubric,status:p.status,reviews:p.reviews},null,2)];
 }
 function download(p,key){
   const [name,data]=exportFile(p,key);
   if(w.AndroidSave?.exportFile){let s='';for(const x of new TextEncoder().encode(data))s+=String.fromCharCode(x);w.AndroidSave.exportFile(name,btoa(s));return}
   const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type:name.endsWith('.csv')?'text/csv':'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
 w.StatProjectView={html,download,exportFile};
})(globalThis);
