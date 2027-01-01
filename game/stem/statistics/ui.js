/* Statistics is a set of routes in Mira's existing learning shell. */
(function(w){
 'use strict';
 const A=w.StatisticsAtlas,C=w.StatLessons.catalog,L=w.StatLabs.labs,P=w.StatProgress,E=w.MiraLab.esc;
 let storage;try{storage=w.localStorage}catch{}
 const db=P.connect(storage);
 const addr=id=>'#city/'+id,region=id=>'#country/'+id;
 const link=(path,t,cls='')=>'<a class="'+cls+'" href="'+E(path)+'">'+E(t)+'</a>';
 const button=(type,text,data='',cls='')=>'<button type="button" class="'+cls+'" data-s="'+type+'" '+data+'>'+E(text)+'</button>';
 const row=(path,title,note,tag='›')=>'<a class="course" href="'+E(path)+'"><span><strong>'+E(title)+'</strong><small>'+E(note)+'</small></span><b>'+E(tag)+'</b></a>';
 const table=(title,h,rows)=>'<table><caption>'+E(title)+'</caption><thead><tr>'+h.map(x=>'<th scope="col">'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((x,i)=>i?'<td>'+E(x??'Undefined')+'</td>':'<th scope="row">'+E(x)+'</th>').join('')+'</tr>').join('')+'</tbody></table>';
 const title=id=>P.isCap(id)?P.country(id)?.capital:A.city(id)?.topic;
 const tag=(s,id)=>P.earned(s,id)?'★ Restored':!C[id]?'In development':!P.open(s,id)?'Locked':s.pages[id]?'Resume':'Open';
 const badge=id=>P.isCap(id)?'Chapter test':'Lesson';
 const stars=s=>Object.values(s.pages).filter(x=>x.earned).length;
 const crumb=(c,id)=>'<div class="crumbs">'+link('#subject/mathematics','‹ Mathematics')+' / '+link('#statistics','Statistics')+(c?' / '+link(region(c.id),c.name):'')+(id?' / '+E(P.isCap(id)?'Chapter test':A.city(id).name):'')+'</div>';
 function plot(g){
   if(!g)return '';
   if(w.StatPlots)return w.StatPlots.render(g);
   const min=Math.min(0,...g.values),max=Math.max(0,...g.values)||(min?0:1),span=max-min;
   return '<figure class="stat-bars"><figcaption>'+E(g.unit)+' · scale '+E(min)+' to '+E(max)+'</figcaption>'+g.labels.map((v,i)=>{
     const value=g.values[i];
     return '<div tabindex="0" role="img" aria-label="'+E(v+' · '+value+' '+g.unit)+'"><span>'+E(v)+'</span><i><b style="left:'+((Math.min(0,value)-min)*100/span)+'%;width:'+(Math.abs(value)*100/span)+'%"></b></i><strong>'+E(value)+'</strong></div>';
   }).join('')+'</figure>';
 }
 function observation(o,small=false){
   return '<div class="reading" tabindex="0" role="region" aria-label="'+E(o.title)+'">'+(small?'':plot(o.plot))+table(o.title,o.headers,o.rows)+'<p>'+E(o.note)+'</p></div>';
 }
 function frequency(r,q){
   const b=r.lab,t=P.readings(q),draft=b.pin&&!b.restored;
   const controls=q.labels.map((label,i)=>'<div class="count"><strong>'+E(label)+'</strong>'+
     button('count','−','data-index="'+i+'" data-value="'+(b.counts[i]-1)+'" aria-label="Decrease '+label+'"'+(b.counts[i]?'':' disabled'))+
     '<output aria-live="polite">'+b.counts[i]+'</output>'+
     button('count','+','data-index="'+i+'" data-value="'+(b.counts[i]+1)+'" aria-label="Increase '+label+'"'+(b.counts[i]===q.records.length?' disabled':''))+'</div>').join('');
   const cards=[...q.records].map((x,i)=>'<span data-scope="'+E(x)+'"><small>R'+(i+1)+'</small>'+E(x==='?'?'—':x)+'</span>').join('');
   const labels=q.labels,values=b.counts.map((v,i)=>draft&&i===0?v-1:v);
   let html='<h3>Original requests</h3><div class="request-cards">'+cards+'</div>';
   if(!b.bars)return html+'<p>Count each labeled card once. A dash means the label is missing.</p><div class="tally">'+controls+'</div>'+button('build','Build bars',b.edited?'':'disabled','primary');
   html+=plot({kind:'bar',labels,values,unit:'Requests'})+'<div class="reading" role="region" tabindex="0" aria-label="Telescope counts">'+table(draft?'Draft chart · one missing row':b.restored?'Restored distribution':'Valid requests',
     ['Scope','Tally','Count','Share'],labels.map((l,i)=>[l,'Ⅰ'.repeat(values[i])||'—',values[i],+(100*values[i]/(t.n-(draft?1:0))).toFixed(1)+'%']))+'</div>';
   html+='<p>'+values.reduce((a,b)=>a+b,0)+' counted · '+t.total+' source cards · '+t.missing+' unlabeled</p>';
   if(r.i!==0)return html;
   if(!b.pin)return html+button('pin','Pin original and audit the draft','','primary');
   html+='<p class="callout right">Pinned original · '+b.pin.map((x,i)=>labels[i]+' '+x).join(' · ')+'</p>';
   if(draft)html+='<h3>Restore one dropped card</h3><p>The draft kept R1–R5 and R7–R10. Compare the source list and the pinned bars. Select the missing record.</p><div class="tools">'+[2,5,8].map(i=>button('recover','R'+(i+1)+' · '+q.records[i],'data-index="'+i+'"')).join('')+'</div>';
   if(b.restored)html+='<p class="callout right">R6 restored. Compare the draft counts (4, 3, 2) with the original above.</p>';
   return html;
 }
 function lab(spec,r,q){
   if(spec.lab==='frequency')return frequency(r,q);
   const b=r.lab,l=L[spec.lab],o=l.observe(b.values,r.i,q);
   const settings=values=>'<p class="settings">'+l.fields.map((f,i)=>E(f.name)+' · <strong>'+E(f.options[values[i]])+'</strong>').join(' / ')+'</p>';
   return l.fields.map((f,i)=>'<fieldset class="param"><legend>'+E(f.name)+'</legend><div class="tools">'+
     f.options.map((opt,j)=>button('set',opt,'data-index="'+i+'" data-value="'+j+'" aria-pressed="'+(b.values[i]===j)+'"')).join('')+'</div></fieldset>').join('')+
     (b.pin?settings(b.values):'')+observation(o)+'<div class="tools">'+button('pin',b.pin?'Update pin':'Pin reading')+(b.pin?button('unpin','Clear pin'):'')+'</div>'+
     (b.pin?'<div class="pinned"><h3>Pinned observation</h3>'+settings(b.pin)+observation(l.observe(b.pin,r.i,q),true)+'</div>':'');
 }
 const remedy={
   total:'Your total must equal the number of labeled cards. Do not assign a missing label to a telescope.',
   tally:'The total is right, but the groups differ. Trace each label across the original row.',
   dropped:'That record already appears in the draft. Find the gap in its sequence of IDs.',
   claim:'Test that conclusion against the actual observations. Which alternative fits the scope of these data?',
   evidence:'Your conclusion fits. The reason must explain why the competing claim fails.',
   number:'Check your units and the denominator. Keep unrounded values until your last step.'
 };
 function options(id,r,key,label,values){
   const sorted=values.map((v,i)=>[i,v]);
   let n=[...id+key+r.i].reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,197);
   for(let i=values.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=(n>>>8)%(i+1);[sorted[i],sorted[j]]=[sorted[j],sorted[i]]}
   return '<fieldset class="choices"><legend>'+E(label)+'</legend>'+sorted.map(([i,v])=>button('answer',v,'data-key="'+key+'" data-value="'+i+'" aria-pressed="'+(r.pick[key]===i)+'"','option')).join('')+'</fieldset>';
 }
 const revisit=['population bias design','frequency bars median','deviations variance sigma','scatter pearson confounding','conditional bayes independence','binomial normal sampling','intervals coverage precision','hypotheses pvalues multiplicity','factorial repeated alternatives','linear residuals validation','matrixcov scaling pca','prior posterior sensitivity','units mcerror convergence','hierarchy mixed missing','plan quality critique'];
 function feedback(id,r,q,spec){
   if(!r.wrong)return '';
   const msg=r.wrong==='construction'?w.StatConstruction.get(id,r).feedback:remedy[r.wrong];
   const detail=q.feedback?.[r.wrong]||(r.wrong==='number'?'Use this case’s values for “'+q.numeric.label+'”.':
     ['claim','evidence'].includes(r.wrong)?spec.teach:'');
   const k=P.isCap(id)?revisit[Number(id.slice(-2))-1].split(' ')[r.i%3]:null;
   return '<div role="status" tabindex="-1" class="callout"><strong>'+E(msg)+'</strong> '+E(detail)+
     (k?'<p>'+link(addr(k)+'/film','Review '+title(k))+' · Your attempt is saved.</p>':'')+'</div>';
 }
 function precision(n){
   if(!n.tolerance)return ' · exact';
   const places=Math.max(0,Math.ceil(-Math.log10(2*n.tolerance)-1e-10));
   if(!places||Number.isInteger(n.answer))return '';
   return ' · use at least '+places+' decimal place'+(places===1?'':'s')+' if rounding';
 }
 // The first case opens the independent one, so it needs a test the learner
 // made. The journal keeps every setting they changed, even after a reset.
 function untested(id,r){
   if(r.i||r.reviewing||r.phase!=='lab'||r.lab.changed||C[id].lab==='frequency'||!L[C[id].lab].fields.some(f=>f.options.length>1))return false;
   try{return !JSON.parse(db.export()).events.some(e=>e.type==='set'&&e.id===id)}catch{return true}
 }
 const standing=s=>({rank:P.ranks(s).title,open:A.countries.filter(c=>c.prerequisites.every(k=>P.done(s,k))).map(c=>c.name)});
 function query(id,spec,r,q,need){
   const ready=P.labReady(id,r),numeric=q.numeric;
   const field=ready?w.StatConstruction.render(id,r):'';
   const source=q.caseLabel||(field?'Case question':'');
   return field+(source?'<p class="eyebrow">'+E(source)+'</p>':'')+'<h2>'+E(q.ask)+'</h2><p>'+E(q.scene)+'</p>'+
     (!ready?(spec.lab==='frequency'?'<p class="callout">Complete the chart investigation first.</p>':button('observe',q.caseLabel?'Use this case':'Use the displayed evidence','','primary')):
       (numeric?'<label class="number-label">'+E(numeric.label)+' ('+E(numeric.unit)+')'+precision(numeric)+'<input type="text" inputmode="decimal" autocomplete="off" maxlength="32" data-numeric value="'+E(r.pick.number??'')+'"></label><div class="tools">'+button('sign','± Change sign')+'<small>Within '+E(+(numeric.tolerance||0).toPrecision(5))+' '+E(numeric.unit)+'</small></div>':'')+
       options(id,r,'claim',q.claimPrompt||'Your conclusion',q.choices)+options(id,r,'evidence',q.reasonPrompt||'What supports it?',q.reasons)+
       button('check','Check evidence',(need?'aria-describedby="stat-need"':P.check(q,r.pick)==='partial'||w.StatConstruction.score(id,r)==='partial'||r.wrong?'disabled':''),'primary')+
       (need?'<p class="fl-need" id="stat-need">'+(r.pred==='skip'?'Change one setting in the lab first.':'Test your prediction first. Change one setting.')+'</p>':''))+
     feedback(id,r,q,spec)+
     (r.hint?'<p class="callout right" data-guidance tabindex="-1">'+E(r.hint===1?q.numericHint||spec.teach:'Separate worked example · '+spec.worked)+'</p>':'')+
     (r.hint<2?button('hint',r.hint?'Work an example with Mira':'Give me a hint','','hint'):'');
 }
 function outcome(id,p,s){
   const r=p.run,q=P.question(id,r),c=P.country(id);
   const passed=r.phase==='done';
   const pair=r.edition!==3&&r.i>=C[id].cases.length&&id!=='frequency';
   let html='<section class="paper result"><div class="eyebrow">'+(passed?'★ '+(r.reviewing?'Review recorded':'Research facility restored'):'Evidence recorded')+'</div>'+(pair?'<h3>File A · Decision</h3>':'')+'<h2>'+E(q.choices[0])+'</h2>';
   if(q.numeric){
     const n=q.numeric;
     const derivation=q.solution||({
       'relative/0':'South has 8 ÷ 20 = 40%, compared with 12 ÷ 40 = 30% for North.',
       'deviations/0':'The mean is (4 + 5 + 9) ÷ 3 = 6 ms. The deviation is 4 − 6 = −2 ms.',
       'zscores/0':'For X, (72 − 60) ÷ 6 = 2 SD. For Y, (95 − 85) ÷ 10 = 1 SD.',
       'capital03/0':'Both means are 5 ms. Divide each sum of squared deviations by 3 − 1. The sample SDs are √(2 ÷ 2) = 1 ms for A and √(18 ÷ 2) = 3 ms for B.',
       'capital03/2':'For the second population, the deviations are −1 and 1 ms. The SD is √((1 + 1) ÷ 2) = 1 ms. The first has SD 2 ms.',
       'normal/0':'The threshold is (120 − 100) ÷ 10 = 2 SD above the mean. Only larger delays count.',
       'paired/0':'Subtract within each of the eight operators. The 16 times give 8 paired differences.',
       'capital10/0':'The forecasts are 17 and 19. Mean absolute error is (|18 − 17| + |18 − 19|) ÷ 2 = 1 signal unit.',
       'capital12/1':'The lower posterior mean is (2 + 30) ÷ (2 + 6 + 40) = 32/48, about 0.667. The other is 36/48.',
       'mcmc/2':'With symmetric proposals the acceptance probability is min(1, 1.6) = 1. This move is always accepted.'
     })[id+'/'+r.i];
     html+='<p class="verified-figure">'+E(derivation||n.label+' · '+Number(n.answer.toPrecision(8))+' '+n.unit)+'</p>';
   }
   html+=(pair?'<h3>File B · Corrected reasoning</h3>':'')+'<p>'+E(q.reasons[0])+'</p>';
   if(!passed)html+='<p>'+(p.evidence.at(-1)?.restored?'This case was seen before the restore. Try a new one for independent credit.':r.i?'You used help or a correction. Show the skill on a different, independent problem.':'Apply your idea to a different situation without hints or corrections.')+'</p>'+
     button('next',r.i>=2?'Try a new investigation':'Try a fresh case','','primary');
   else{
     const nxt=nextStep(s,id);
     html+='<p>'+E(c.name)+' · '+E(badge(id))+' · 1 star retained</p><p>'+E(C[id].limit)+'</p><div class="tools">'+
       (nxt?link(r.diagnostic&&c.id===P.country(nxt).id?'#test/'+nxt:addr(nxt),'Continue · '+title(nxt),'primary'):link('#statistics','Return to atlas','primary'))+
       button('practice','Practice again')+link('#notebook','Notebook')+'</div>';
   }
   return html+'</section>';
 }
 function nextStep(s,id){
   const c=P.country(id);
   if(!P.isCap(id)){
     const next=c.cities.find(x=>C[x.id]&&!P.earned(s,x.id)&&P.open(s,x.id));if(next)return next.id;
     if(P.open(s,P.cap(c.id))&&!P.done(s,c.id))return P.cap(c.id);
   }
   if(id==='capital01'&&!P.earned(s,'frequency'))return 'frequency';
   return P.skills().find(k=>P.open(s,k)&&!P.earned(s,k));
 }
 function guide(s){const rank=P.ranks(s);return '<div class="rank"><span>★ '+stars(s)+' &nbsp; '+E(rank.title)+'</span><small>'+(rank.next?'Next · '+rank.next[0]+' — '+E(rank.next[0]==='Master'&&P.done(s,'14')?'Pass each chapter test again on a later day. '+P.settled(s)+' of 14 done.':rank.next[2]):'Scholar · Local attestation. Reviewer identity is unverified. This is an in-game achievement.')+'</small></div>'}
 function list(s){
   return A.countries.map(c=>{
     const n=c.cities.filter(x=>P.earned(s,x.id)).length;
     const blocked=c.prerequisites.filter(x=>!P.done(s,x));
     return row(region(c.id),c.id+' · '+c.name,blocked.length?'Requires '+blocked.join(', '):n+' / '+c.cities.length+' lessons restored',P.done(s,c.id)?'★':blocked.length?'Locked':'›');
   }).join('');
 }
 function resumeId(s,id=s.current){
   if(!id||!P.open(s,id))return null;
   return P.page(s,id).run.phase==='done'?nextStep(s,id):id;
 }
 function map(s){
   const id=resumeId(s),complete=!id&&s.current&&C[s.current]&&P.earned(s,s.current);
   const onward=id?link(addr(id),'Continue · '+title(id),'primary'):complete?
     link('#review','Review your discoveries','primary'):link(addr('cases'),'Begin Foundations','primary');
   return crumb()+'<div class="map-head"><div><div class="eyebrow">Planetary research network</div><h1>Statistics</h1></div>'+onward+'</div>'+
     '<p>Help Mira rebuild the public atlas. Restore each research station by testing a claim, then defend the evidence in each chapter test.</p>'+guide(s)+
     '<div class="geo"><section id="stat-globe" aria-label="Statistics globe"></section><section class="directory"><h2>Chapters and lessons</h2><input type="search" placeholder="Find a chapter or skill" aria-label="Search the Statistics atlas"><div id="stat-found" role="status" aria-live="polite"></div><div id="locations">'+list(s)+'</div></section></div>'+
     '<div class="tools">'+link('#statistics-films','Statistics films','option')+link('#diagnostic/01','Take a Foundations diagnostic','option')+link('#bridges','Math and coding bridges','option')+'</div>';
 }
 function countryPage(s,c,diag){
   const locked=c.prerequisites.filter(k=>!P.done(s,k));
   const dest=id=>diag?'#test/'+id:addr(id);
   return crumb(c)+'<div class="eyebrow">Chapter '+Number(c.id)+'</div><h1>'+E(c.name)+'</h1>'+guide(s)+
     (locked.length?'<p class="callout">Complete '+locked.map(k=>link(region(k),A.country(k).name)).join(', ')+' first.</p>':'')+
     (diag?'<p>Show the same two examples per skill and pass the chapter test. The diagnostic skips instruction. Hints and retries are recorded.</p>':link('#diagnostic/'+c.id,'Try a diagnostic','option'))+
     (diag?'':'<div class="country-scene"><div class="country-list">')+
     '<div class="catalog">'+c.cities.map(x=>row(dest(x.id),x.topic,x.name,tag(s,x.id))).join('')+'</div><h2>Chapter test</h2>'+
     row(dest(P.cap(c.id)),c.capital,C[P.cap(c.id)]?.objective||'Complete every lesson in this chapter first.',tag(s,P.cap(c.id)))+
     (!diag&&c.id==='03'&&w.FieldLessons?.M21?'<h2>Across the atlas</h2>'+row('#field/M21','Same average, different dawn','Compare two pond records · a separate short lesson','↗'):'')+
     (diag?'':'</div><section id="stat-globe" aria-label="'+E(c.name)+' on the Statistics globe"></section></div>');
 }
 function mount(root,where,id,notify){
   let dead=false,dispose=null,film=false,still=-1,scope=null;
   function closeScope(){
     if(!scope)return;
     const viewer=scope;scope=null;
     viewer.release?.();viewer.panel.close();viewer.panel.remove();
     if(!dead&&viewer.trigger.isConnected)viewer.trigger.focus({preventScroll:true});
   }
   function inspectScope(trigger){
     if(scope||!w.GenesisTelescope)return;
     w.MCNarration.stop();w.MCField.stop();
     const panel=document.createElement('dialog');
     panel.className='mc-telescope';
     panel.setAttribute('aria-labelledby','observatory-title');
     panel.innerHTML='<div class="split"><div><small class="eyebrow">Request City · Observatory</small><h2 id="observatory-title">Research telescope</h2></div><button type="button">Close</button></div>'+
       '<div class="instrument"></div><p>The dome turns with the fork. Tilt changes elevation. In the log, count each request ID once, however many times the telescope moves.</p>';
     panel.querySelector('button').onclick=closeScope;
     panel.oncancel=e=>{e.preventDefault();closeScope()};
     const viewer=scope={panel,trigger};root.append(panel);panel.showModal();
     const stage=panel.querySelector('.instrument');
     try{viewer.release=w.GenesisTelescope.mount(stage)}
     catch{stage.innerHTML='<img src="films/statistics/observatory.webp" alt="A telescope tube supported by a rotating fork in an open observatory.">'}
   }
   const diag=where==='test'||where==='diagnostic';
   let releasePractice,step='',won=null;
   function clean(){releasePractice?.();releasePractice=null;closeScope();if(typeof dispose==='function')dispose();dispose=null}
   function dispatch(a){
     const was=db.state(),ok=db.act(a);
     notify(db.issue());
     if(ok&&stars(db.state())>stars(was))won=was;
     return ok;
   }
   const useLedger=p=>w.LedgerProgress?.available(id,p)&&(p.run.ledger||!diag&&!location.hash.endsWith('/film'));
   function ledgerHtml(p){
     const r=p.run,done=r.phase==='done',solved=done||r.phase==='passed';
     const summary=solved?E(w.LedgerProgress.summary(r.i,r.ledger.at(-1))):'';
     return '<section class="ledger-hub">'+(solved?
       '<div class="paper"><h2>'+(done?'★ Research facility restored':r.i?'Records corrected':'Observatory log restored')+'</h2><p>'+summary+'</p>'+
         '<p>'+(done?'The new log separates actual events from copies. You earned independent evidence.':
          r.i?'The correction counts as practice. Try a fresh set without help.':'Use the same reasoning in a different field. Count each event once, including repeat sightings.')+'</p>'+
         button('ledger-next',done?'Practice with a new log':'Open a fresh case →','','primary')+' '+link('#country/01','Chapter map','option')+'</div>':
       '<div class="ledger-game"></div><div class="ledger-alert" role="alert"></div>')+'</section>';
   }
   function draw(focus){
     clean();const s=db.state(),def=C[id],c=P.country(id);
     let html='',showFilm=false;
     if(where==='statistics')html=map(s);
     else if(where==='bridges')html=crumb()+'<h1>Short bridges</h1>'+bridges();
     else if(where==='country'||where==='diagnostic')html=countryPage(s,A.country(id)||A.countries[0],diag);
     else if(!c)html=link('#statistics','Return to Statistics');
     else if(!P.open(s,id))html=crumb(c)+'<section class="paper"><h1>'+E(title(id))+'</h1><p>'+(def?'Restore the following places first.':'This investigation is in development. No credit is issued here.')+'</p>'+
       P.needs(s,id).map(k=>row(addr(k),title(k),P.country(k).name,tag(s,k))).join('')+link('#statistics','Back to atlas','option')+'</section>';
     else{
       const p=P.page(s,id),r=p.run,q=r.ledger?null:P.question(id,r),reel=w.StatisticsFilms?.[id];
       const stage=P.isCap(id)?'Challenge':r.phase==='done'?'Complete':r.i?'Apply':'Learn';
       html=crumb(c,id)+'<div class="lesson-title"><h1 tabindex="-1">'+E(title(id))+'</h1><span class="eyebrow">'+stage+(P.isCap(id)?' · Chapter test':'')+'</span></div>';
       if(diag&&!P.isCap(id)){
         html+='<div class="tools exam"><span>Diagnostic in progress</span>'+link(addr(id)+'/film','View guided lesson','option')+'</div>';
       }else if(!P.isCap(id)&&!r.ledger){
         const base='#city/'+id+'/';
         html+='<nav class="buildings" aria-label="Lesson steps">'+['Watch','Experiment','Apply'].map((name,i)=>link(base+['film','lab','office'][i],name,i===(useLedger(p)?1:film||r.phase==='predict'?0:r.i?2:1)?'active':'')).join('')+'</nav>';
       }
       if(useLedger(p)){
         html+=ledgerHtml(p);
         if(!r.ledger)html+='<p>'+link('#city/cases/film','Open the earlier guided lesson','option')+'</p>';
       }else if(r.phase==='portfolio')html+=w.StatProjectView.html(s.project,table,plot);
       else if((r.phase==='predict'||film)){
         showFilm=!!reel&&!diag&&(film||r.i===0)&&still<0;
         const frames=!!reel&&!diag&&(film||r.i===0);
         const media=!frames?'':('<div class="bench-top"><h2>Field film <small>16 s</small></h2><div class="switch">'+button('movie','Film','aria-pressed="'+(still<0)+'"')+button('stills','Stills','aria-pressed="'+(still>=0)+'"')+'</div></div>'+
           (still<0?'<div class="mco player"></div>':'<figure class="story"><img alt="'+E(reel.descriptions[still])+'" src="'+E(reel.stills[still])+'"><figcaption>'+E(reel.cues[still][1])+'</figcaption><div class="split">'+button('prev','Previous',still?'':'disabled')+(still+1)+' / 4'+button('forward','Next',still<3?'':'disabled')+'</div></figure>'));
         const intro=def.lab==='frequency'?'Which telescope received the most requests, and can we trust the chart?':def.objective;
         html+='<div class="workspace"><section class="bench">'+media+
           (frames?'':'<div class="eyebrow">'+(diag?'Diagnostic':r.i?'New investigation':P.isCap(id)?'Public atlas':'Film in production')+'</div><h2>'+E(r.i?q.scene:intro)+'</h2>')+
           (!diag&&!r.i?'<p>'+E(def.teach)+'</p>':'')+'</section><section class="guide"><div class="mentor"><img src="mira.jpg" alt="">Mira</div>'+
           (film?button('rewatch','Back to the lab','','primary'):'<h2>'+E(r.i?'Will the first explanation still hold?':def.lab==='frequency'?intro:'Make a prediction')+'</h2><p>'+E(r.i?q.ask:def.lab==='frequency'?'Predict whether A leads before looking at the totals.':q.scene)+'</p>'+
           forecast(id,r,q)+
           '<details><summary>Record your reasoning</summary><label>Confidence <select data-confidence><option value="">Unspecified</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label>What makes you think so?<textarea data-rationale maxlength="220"></textarea></label></details>'+
           button('predict','Investigate directly','data-value="skip"','primary')+'<div class="predict">'+['Yes','No','Not sure'].map((t,i)=>button('predict',t,'data-value="'+['agree','disagree','unsure'][i]+'"','option')).join('')+'</div><p class="footnote">Your prediction is unscored. You can skip the film.</p>')+'</section></div>';
       }else if(r.phase==='lab'){
         const comparison=!!q.caseLabel||r.i&&!P.isCap(id)&&def.lab!=='frequency';
         html+='<div class="workspace"><section class="bench"><div class="bench-top"><h2>'+(comparison?'Reference model':'Investigation')+'</h2><div class="tools">'+(reel&&!diag?button('rewatch','Film'):'')+button('reset','Reset')+'</div>'+
           '</div>'+(comparison?'<p class="footnote">Use the model for comparison. Base your answer on the figures in the case.</p>':'')+(!r.i&&!diag&&!P.isCap(id)?'<details open class="worked"><summary>Separate worked example with Mira</summary><p>'+E(def.worked)+'</p></details>':'')+
           lab(def,r,q)+(id==='frequency'&&!diag&&!r.i?(r.lab.restored?w.MCField.cue('success'):!r.lab.bars&&(r.wrong==='total'||r.wrong==='tally'||r.hint)?w.MCField.cue('hint'):''):'')+'<details><summary>Model and sources</summary><p>'+E(def.limit)+'</p><div class="tools">'+def.refs.map(k=>link(w.StatLessonSources[k],k)).join('')+'</div><small>Readings require a connection.</small></details></section><section class="guide">'+query(id,def,r,q,untested(id,r))+'</section></div>';
       }else{
         html+=outcome(id,p,s);
         if(id==='cases'&&p.earned&&!diag&&r.phase==='done')html+=button('ledger-open','Investigate conflicting transmissions','','primary');
         if(id==='capital15'&&s.project?.status==='defended')html+=guide(s)+w.StatProjectView.html(s.project,table,plot);
       }
     }
     root.innerHTML='<article class="statistics">'+html+'</article>';
     for(const input of root.querySelectorAll('[data-cell],[data-numeric]')){
       const label=input.closest('label');
       const box=label.nextElementSibling?.matches('[data-s="sign"],.tools')?label.nextElementSibling:label;
       box.insertAdjacentHTML('afterend',w.FieldStudio.keypad());
       const keys=box.nextElementSibling;
       keys.onclick=event=>{
         const digit=event.target.closest('[data-digit]')?.dataset.digit;
         if(!digit)return;
         const v=input.value;
         const next=digit==='⌫'?v.slice(0,-1):digit==='.'&&v.includes('.')?v:v+digit;
         if(v!==next&&next.length<=input.maxLength){input.value=next;input.dispatchEvent(new Event('input',{bubbles:true}))}
       };
     }
     const setting=step&&root.querySelector('[data-s=set]')?.closest('fieldset');
     if(setting){
       const note=document.createElement('p');
       note.id='stat-step';note.className='callout';note.setAttribute('role','status');note.textContent=step;
       setting.before(note);root.querySelector('[data-s=set][aria-pressed=false]').setAttribute('aria-describedby','stat-step');
     }
     const game=root.querySelector('.ledger-game');
     if(game){
       const r=P.page(s,id).run;
       dispose=w.ObservationLedger.mount(game,r.i,{saved:r.ledger||[],onRun:record=>{
         if(dead||!game.isConnected)return false;
         const current=P.page(db.state(),id).run;
         const message=root.querySelector('.ledger-alert');
         if(!dispatch({type:'ledger',id,record,attempt:current.ledger?.length||0})){
           message.textContent=db.issue()||'That attempt is already in your notes. Change the log or request a clue.';return false;
         }
         message.textContent='';
         const run=P.page(db.state(),id).run;
         if(!record.reveal&&!won)w.VGFeel?.play(run.phase==='ledger'?'miss':'right');
         if(run.phase!=='ledger')draw('h1');
         return true;
       }});
     }
     if(where==='city'&&id==='cases'&&P.open(s,id)){
       const r=P.page(s,id).run;
       if(!r.i||r.phase==='done')releasePractice=w.GenesisPractice?.offer(root.querySelector('.ledger-hub')||root.querySelector('.buildings'),'observations',()=>{
         w.MCNarration.stop();w.MCField.stop();
       });
     }
     if(id==='frequency'&&!diag&&w.GenesisTelescope){
       const bench=root.querySelector('.bench');
       if(bench){
         const inspect=document.createElement('button');
         inspect.type='button';inspect.className='scope-open';inspect.textContent='Explore telescope in 3D';
         inspect.setAttribute('aria-haspopup','dialog');inspect.onclick=()=>inspectScope(inspect);
         const anchor=bench.querySelector('.player,.story,.request-cards');
         if(anchor)anchor.after(inspect);
       }
     }
     if(showFilm)dispose=w.MCObservatory.mountFilm(w.StatisticsFilms[id],root.querySelector('.player'),false);
     if(['city','test'].includes(where)&&!focus&&P.open(s,id)){
       const step=location.hash.split('/')[2],r=P.page(s,id).run;
       const node=root.querySelector('.buildings');
       if(!r.ledger&&node&&step==='film'&&(r.phase!=='predict'||r.i>0)&&!film&&w.StatisticsFilms?.[id]&&!diag){film=true;draw('h1');return}
       if(!root.querySelector('.ledger-hub')&&node&&(step==='lab'||step==='office')){
         const msg=document.createElement('p');msg.className='callout';
         msg.textContent=r.phase==='predict'?'Investigate directly or make an unscored prediction.':step==='office'&&!r.i?'Finish the guided investigation to open the independent case.':step==='lab'?'Compare a reading with a pinned result.':'Defend the claim without hints to earn independent evidence.';
         node.after(msg);
       }
     }
     if(where==='statistics'){
       const input=root.querySelector('[type=search]');
       input.oninput=()=>{
         const v=input.value.trim().toLowerCase(),found=[];
         for(const c of A.countries){
           if([c.id,c.name,c.catalogId].join(' ').toLowerCase().includes(v))found.push(row(region(c.id),c.name,'Chapter '+Number(c.id)));
           if(['capital','chapter test',c.capital,c.name].join(' ').toLowerCase().includes(v))found.push(row(addr(P.cap(c.id)),c.capital,c.name+' · Chapter test',tag(s,P.cap(c.id))));
           for(const x of c.cities)if([x.name,x.topic,x.building,x.id,x.catalogId,c.name].join(' ').toLowerCase().includes(v))found.push(row(addr(x.id),x.topic,x.name,tag(s,x.id)));
         }
         root.querySelector('#stat-found').textContent=v?(found.length?found.length+' matching location'+(found.length===1?'':'s'):'No matching locations'):'';
         const pane=root.querySelector('#locations');pane.innerHTML=v?found.join(''):list(s);pane.scrollTop=0;
       };
     }
     const node=root.querySelector('#stat-globe');
     if(node){
       if(w.StatisticsGlobe)dispose=w.StatisticsGlobe.mount(node,{selected:s.region,camera:where==='country'?undefined:s.camera,countries:A.countries.map(c=>({...c,open:c.prerequisites.every(k=>P.done(s,k)),completed:P.done(s,c.id),capitalOpen:P.open(s,P.cap(c.id)),cities:c.cities.map(x=>({...x,open:P.open(s,x.id),completed:P.earned(s,x.id)}))})),
         onCamera:value=>{if(!dead&&where==='statistics')dispatch({type:'camera',value})},onSelect:(k,x)=>{if(!dead)location.hash=x?addr(x==='capital'?P.cap(k):x):region(k)}});
       else node.innerHTML='<p>Choose a destination from the directory.</p>';
     }
     if(focus){
       let el=root.querySelector(focus);
       if(el?.disabled&&el.dataset.s==='count')el=el.closest('.count')?.querySelector('button:enabled');
       if(!el||el.disabled){
         if(focus.startsWith('[data-s="hint"'))el=root.querySelector('[data-guidance]');
         else if(focus.startsWith('[data-s="pin"'))el=root.querySelector('[data-s=recover],[data-s=set]:enabled');
         else if(focus.startsWith('[data-s="craft"'))el=root.querySelector('[data-s=craft]:enabled');
         if(!el||el.disabled)el=root.querySelector('.lesson-title h1');
       }
       if(el&&!el.disabled){el.focus({preventScroll:true});const b=el.getBoundingClientRect();if(b.top<0||b.bottom>innerHeight)el.scrollIntoView({block:'nearest'})}
     }
     notify(db.issue());
     if(won){
       const was=standing(won);won=null;
       w.FieldStudio?.celebrate(root.querySelector('.result h2,.ledger-hub h2')||root.querySelector('h1'),was,standing(db.state()));
     }
   }
   function projectMessage(text){
     const msg=root.querySelector('[data-pmessage]');
     if(msg){msg.textContent=text;msg.focus()}
   }
   function changeProject(value){return dispatch({type:'project',value})}
   let reviewRead=0;
   async function onReview(e){
     const picker=e.target,file=picker.files?.[0];
     if(!file||!picker.matches('[data-review]'))return;
     picker.value='';
     const ticket=++reviewRead,hash=location.hash;
     const live=()=>!dead&&ticket===reviewRead&&picker.isConnected&&location.hash===hash;
     try{
       if(file.size>64000)throw Error();
       const review=JSON.parse(await file.text());
       if(!live())return;
       if(!changeProject({type:'review',review})){
         const issue=db.issue();
         if(issue&&!/memory/i.test(issue))return projectMessage(issue);
         throw Error();
       }
       draw(db.state().project.status==='defended'?'h1':'#project-title');
     }catch{if(live())projectMessage('Review rejected. Check the submission reference, six scores, evidence and critique decision.')}
   }
   function handle(e){
     const project=e.target.closest('[data-p]');
     if(project){
       const type=project.dataset.p,p=db.state().project||w.StatProject.blank();
       if(type==='advance'||type==='view'){
         if(type==='advance'){
           const reason=w.StatProject.check(p);
           if(reason){
             if(p.status==='rehearsal'&&changeProject({type:'rejected'}))draw('#project-title');
             projectMessage(reason);return;
           }
         }
         const action=type==='view'?{type,index:+project.dataset.i}:p.status==='protocol'?{type,rehearsal:2}:{type};
         if(changeProject(action))draw(type==='view'?'[data-p=view][aria-pressed=true]':'#project-title');
       }else w.StatProjectView.download(p,type);
       return;
     }
     const el=e.target.closest('[data-s]');if(!el)return;
     const {s:type,value,index,key}=el.dataset;
     if(['movie','stills','prev','forward','rewatch'].includes(type)){
       if(type==='rewatch'){
         film=!film;still=-1;
         if(!film&&location.hash.endsWith('/film'))history.replaceState(null,'',location.hash.slice(0,-5));
       }
       else still=type==='movie'?-1:type==='stills'?0:still+(type==='prev'?-1:1);
       draw(still>0&&still<3?'[data-s="'+type+'"]':still===3?'[data-s=prev]':still===0?'[data-s=forward]':'h1');return;
     }
     const a={type,id};
     if(type==='practice'||type==='next')a.edition=3;
     if(index!==undefined)a.index=+index;
     if(key)a.key=key;
     if(value!==undefined)a.value=['set','count','answer','craft'].includes(type)?+value:value;
     if(type==='predict'){
       a.edition=3;a.wording=2;a.observing=true;
       a.diagnostic=diag;
       a.confidence=root.querySelector('[data-confidence]')?.value||'';
       a.rationale=root.querySelector('[data-rationale]')?.value||'';
     }
     if(type==='sign'){
       const n=root.querySelector(el.dataset.field===undefined?'[data-numeric]':'[data-cell="'+el.dataset.field+'"]');
       const raw=n.value.trim();
       const value=/^[−-]/.test(raw)?raw.slice(1):'-'+raw.replace(/^\+/,'');
       if(value.length>32){n.setCustomValidity('Shorten the number before changing its sign.');n.reportValidity();n.focus();return}
       n.value=value;
       n.dispatchEvent(new Event('input',{bubbles:true}));n.focus();return;
     }
     if(type==='check'&&untested(id,P.page(db.state(),id).run)){
       step='Change one of these settings first.';
       draw('[data-s=set][aria-pressed=false]');root.querySelector('#stat-step').scrollIntoView({block:'center'});return;
     }
     if(!dispatch(a))return;
     if(step)step=type==='set'?'✓ Changed. Now read the result.':type==='check'?'':step;
     if(type==='check'){
       const good=!P.page(db.state(),id).run.wrong;
       if(!won){w.VGFeel?.play(good?'right':'miss');w.VGFeel?.buzz(good?'right':'miss')}
     }
     if(type==='next'||type==='practice'||type==='predict'){
       still=-1;film=false;
       if(location.hash.endsWith('/film'))history.replaceState(null,'',location.hash.slice(0,-5));
     }
     if(type==='answer'||type==='count'||type==='set'||type==='pin'||type==='hint'||type==='craft'){
       const target='[data-s="'+type+'"]'+(key?'[data-key="'+key+'"]':'')+(index!==undefined?'[data-index="'+index+'"]':'')+
         (type==='count'?'[aria-label="'+el.getAttribute('aria-label')+'"]':value!==undefined?'[data-value="'+value+'"]':'');
       draw(target);
     }else draw(P.page(db.state(),id).run.wrong?'[role=status]':'h1');
     if(id==='frequency'&&!diag&&['recover','build','hint'].includes(type)){
       const kind=root.querySelector('[data-cue]')?.dataset.cue;
       if(kind==='success'&&type==='recover'||kind==='hint'&&(type==='hint'||type==='build'&&P.page(db.state(),id).run.wrong))w.MCField.feedback(kind,true);
     }
   }
   const input=e=>{
     if(e.target.matches('[data-pfield]')){
       const key=e.target.dataset.pfield;
       if(!changeProject({type:'edit',key,value:e.target.value}))e.target.value=db.state().project?.values[key]??'';
       const msg=root.querySelector('[data-pmessage]');if(msg)msg.textContent='';
       return;
     }
     if(e.target.matches('[data-numeric],[data-cell]')){
       e.target.setCustomValidity('');
       const field=e.target.matches('[data-cell]'),i=+e.target.dataset.cell;
       const ok=dispatch(field?{id,type:'craft',index:i,value:e.target.value}:{id,type:'answer',key:'number',value:e.target.value});
       const r=P.page(db.state(),id).run;
       if(!ok){e.target.value=(field?r.work?.[i]:r.pick.number)??'';return}
       root.querySelector('.guide [role=status]')?.remove();
       root.querySelector('[data-s=check]').disabled=!untested(id,r)&&(P.check(P.question(id,r),r.pick)==='partial'||w.StatConstruction.score(id,r)==='partial');
     }
   };
   if((where==='city'||where==='test')&&P.open(db.state(),id))dispatch({type:'visit',id});
   if(A.country(id)&&['country','diagnostic'].includes(where)&&id!==db.state().region)dispatch({type:'region',value:id});
   w.addEventListener('pagehide',closeScope);
   root.addEventListener('click',handle);root.addEventListener('input',input);root.addEventListener('change',onReview);draw();
   return ()=>{dead=true;clean();w.removeEventListener('pagehide',closeScope);root.removeEventListener('click',handle);root.removeEventListener('input',input);root.removeEventListener('change',onReview)};
 }
 function bridges(){
   return [['Fractions','Five of ten requests means 5 ÷ 10 = 0.5, or 50%. The denominator names the group.'],['Algebra','If y = 3 + 2x, substituting x = 4 gives 11. Reversing the steps, (11 − 3) / 2 recovers x.'],['Functions','A function maps an input to an output. The square function maps both −2 and 2 to 4.'],['Calculus','Density is a height. Probability is area under the curve. A uniform height of 0.5 across a width of 2 gives total area 1.'],['Matrix operations','Multiply a row by a column by summing matching products. [1, 2] times [3, 4]ᵀ gives 11.'],['Coding','A reproducible script names its inputs, fixes random seeds and saves outputs. Python sum([2, 4]) / 2 yields 3.']].map(([k,v])=>'<section class="paper"><h2>'+k+'</h2><p>'+v+'</p></section>').join('');
 }
 function notebook(){
   const s=db.state();
   return '<section class="paper"><h2>Statistics atlas</h2>'+guide(s)+Object.entries(s.pages).map(([id,p])=>'<details><summary>'+E(title(id))+' · '+tag(s,id)+'</summary>'+
     (s.restored?.[id]!==undefined?'<p class="callout">An earlier backup was restored. Previously seen cases count as practice until you complete a new transfer.</p>':'')+
     '<p>'+E(C[id].objective)+'</p><p>'+(p.run.ledger?'Observation log':p.run.pred==='skip'?'Direct investigation':'Prediction · '+E(p.run.pred||'Pending'))+' · Hints this run '+p.run.hint+'</p>'+
     p.evidence.map(x=>{
       if(x.ledger)return '<p>Log '+(x.case+1)+' · '+(x.correct?'Resolved':'Retry')+' · '+(x.assisted?'Practice':'Independent')+'</p><p>'+E(w.LedgerProgress.summary(x.case,x.record))+'</p>';
       const q=P.config(id,x.case,x.wording,x.edition),l=L[C[id].lab],pair=x.edition!==3&&x.case>=C[id].cases.length&&id!=='frequency';
       const setting=x.observation.values?l.fields.map((f,i)=>E(f.name)+' · '+E(f.options[x.observation.values[i]])).join(' / '):'';
       return '<p>Attempt '+x.attempt+' · '+E(x.confidence||'Unspecified')+' confidence · '+E(x.rationale||'')+'</p><p>Case '+(x.case+1)+' · '+(x.correct?'Correct':'Retry')+' · '+(x.restored?'Restored case · practice only':x.assisted?'With support':'Independent')+'</p>'+
         '<p>'+E(q.scene)+'</p><p>'+E(q.ask)+'</p><p>'+(pair?'File A · ':'')+E(q.choices[x.answer.claim])+' · '+(pair?'File B · ':'')+E(q.reasons[x.answer.evidence])+'</p>'+
         (q.numeric?'<p>'+E(q.numeric.label)+' · '+E(x.answer.number)+' '+E(q.numeric.unit)+'</p>':'')+
         (x.observation.values?'<details><summary>Recorded observation</summary><p>'+setting+'</p>'+observation(l.observe(x.observation.values,x.case,q),true)+'</details>':'<p>Tally · '+x.observation.counts.join(' / ')+'</p>');
     }).join('')+
     link(addr(id),'Open evidence','option')+'</details>').join('')+
     '<div class="tools">'+button('export-stat','Export Statistics')+button('import-stat','Restore Statistics')+'<input id="stat-file" type="file" accept=".json,application/json" hidden></div></section>';
 }
 function review(){return Object.entries(db.state().pages).filter(([,p])=>p.earned).sort((a,b)=>a[1].due-b[1].due).map(([id,p])=>row(addr(id),title(id),p.due<=Date.now()?'Review due':'Practice · '+new Date(p.due).toLocaleDateString(),'★')).join('')}
 function forecast(id,r,q){
   if(q.prediction)return '<p>'+E(q.prediction)+'</p>';
   if(!r.i){
     const prompt={
       frequency:'Does A have the most requests?',
       cases:'If Coral books the same telescope again, should the log gain a new row?',
       variables:'If a telescope’s ID doubles, does that tell us its exposure lasted twice as long?',
       scales:'Is the change in visibility from poor to fair necessarily as large as the change from fair to excellent?'
     }[id];
     if(prompt)return '<p>'+E(prompt)+'</p>';
   }
   // Choices can be fragments, measurements or whole reports. Give them their
   // question and a speaker, without turning an isolated noun into a claim.
   const answer=q.choices[(id.charCodeAt(id.length-1)+id.length+r.i)%q.choices.length];
   return (r.i?'':'<p>'+E(q.ask)+'</p>')+'<p>A colleague proposes “'+E(answer)+'” as the answer. Would you accept it on this evidence?</p>';
 }
 w.StatisticsPlanet={mount,db,notebook,review,stars:()=>stars(db.state()),current:()=>db.state().current,resumeId:id=>resumeId(db.state(),id),following:id=>nextStep(db.state(),id),title,tag,untested};
})(window);
