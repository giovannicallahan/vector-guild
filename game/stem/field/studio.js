/* A city opens in the same universe shell. Only the notebook reducer
   knows what has earned credit. Films and camera actions are unscored. */
(function(w,d){
 'use strict';
 const R=w.FieldRecords,F=w.FieldLessons,V=w.FieldVisuals,E=V.esc;
 const order=['M19','M21','M20','M16','M17','M18','M09','M01','M06','M02','M03','M04','M05','M07','M08','M10','M11','M12','M13','M14','M15'];
 const path=m=>(m.lines?'#study/':'#field/')+m.id;
 const subjects=w.STEMSyllabus.universes;
 const universe=m=>subjects.find(u=>u.id===m.city.slice(0,3));
 const planet=m=>universe(m).planets.find(p=>p.id===m.city.slice(0,7));
 const archive=()=>order.map(id=>F[id]).filter(Boolean);
 const available=m=>!!m&&w.CourseProgress.released(m.city.slice(0,7));
 const active=()=>archive().filter(available);
 const title=m=>m.id==='M09'?'A planet in the light':m.title;
 const stageLabel={film:'Watch',experiment:'Experiment',guide:'Apply',transfer:'On your own',advanced:'Challenge',done:'Discovery'};
 const fieldName=m=>universe(m).name+' / '+planet(m).name;
 const label=(m,s)=>m.rubric&&s.mastered&&!s.recalls?'Defense due':s.phase==='advanced'?'Resume challenge':s.mastered&&s.due&&s.due<=Date.now()?'★ Review due':s.mastered?'★ Discovered':s.prediction?stageLabel[s.phase]:'Start';
 const checked=(v,i)=>String(v)===String(i)?' checked':'';
 const row=(m,db)=>`<a class="course" href="${path(m)}"><span><strong>${E(title(m))}</strong><small>${E(fieldName(m))}</small></span><b>${E(label(m,db.page(m)))}</b></a>`;
 function rows(db,filter=()=>true){
   return active().filter(m=>filter(m,universe(m))).map(m=>row(m,db)).join('');
 }
 const locationOf=m=>w.FieldLocations[m.city];
 const subjectId=u=>u.legacy||u.id;
 const planetPath=m=>'#field-planet/'+planet(m).id;
 const countryPath=m=>'#field-country/'+m.city.slice(0,11);
 const subjectPath=m=>'#subject/'+subjectId(universe(m));
 const locations=(m)=>[universe(m).name,planet(m).name,locationOf(m).country,locationOf(m).city].join(' ');
 const jump=(href,a,b)=>`<a class="course" href="${href}"><span><strong>${E(a)}</strong><small>${E(b)}</small></span><b aria-hidden="true">›</b></a>`;
 const group=(studies,key,render)=>[...new Set(studies.map(key))].map(k=>render(studies.find(m=>key(m)===k),studies.filter(m=>key(m)===k))).join('');
 const numberOf=a=>a.length+' short lesson'+(a.length===1?'':'s');
 function routes(u,db){
   const studies=active().filter(m=>universe(m)===u);
   if(!studies.length)return '';
   return `<h2>Short lessons</h2><div class="catalog featured">${group(studies,m=>planet(m).id,(m,a)=>
     jump(planetPath(m),planet(m).name,numberOf(a)+' · '+a.filter(t=>db.page(t).mastered).length+' discovered'))}</div>`;
 }
 function atlas(where,id,db){
   const planetRoute=where==='field-planet',expected=planetRoute?7:11;
   const studies=active().filter(m=>id&&m.city.slice(0,expected)===id);
   if(!studies.length)return '';
   const m=studies[0],u=universe(m),p=planet(m),site=locationOf(m);
   const crumb=(href,name)=>`<a href="${href}">${E(name)}</a>`;
   return `<div class="fl-directory"><div class="crumbs">${crumb('#map','Universes')}${crumb(subjectPath(m),u.name)}${planetRoute?'':crumb(planetPath(m),p.name)}</div>
     <div class="eyebrow">${planetRoute?'Planet':'Chapter · '+E(site.level)}</div>
     <h1>${E(planetRoute?p.name:site.country)}</h1><p>${E(planetRoute?p.goal:u.story)}</p>
     <h2>${planetRoute?'Chapters with short lessons':'Lessons'}</h2>
     <div class="catalog featured">${planetRoute?
       group(studies,m=>m.city.slice(0,11),(t,a)=>jump(countryPath(t),locationOf(t).country,numberOf(a)+' · '+locationOf(t).level)):
       studies.map(t=>jump(path(t),locationOf(t).city+' · '+title(t),label(t,db.page(t)))).join('')}</div>
     ${p.id==='U01-P01'?jump(planetRoute?'#statistics':'#country/03',planetRoute?'All 15 chapters':'Variability and its chapter test','Continue your Statistics progress'):''}
     <div class="fl-links">${crumb('#field','All short lessons')}${crumb('#field-notes','Notes')}</div></div>`;
 }
 // Historical notes and earned stars survive changes to the playable set.
 const discoveries=(db,lessons)=>lessons.filter(m=>db.page(m).mastered).length;
 const stars=db=>discoveries(db,archive());
 const timecode=at=>new Date(at).toLocaleDateString(undefined,{month:'short',day:'numeric'});
 const banner=(db)=>{
   const last=db.last(),m=available(last)?last:F.M19,s=db.page(m);
   return `<a class="fl-banner" href="${path(m)}"><span><small>${s.prediction?'Continue short lesson':'New short lesson'} · ${E(m.subject)}</small><strong>${E(title(m))}</strong></span><b>↗</b></a>`;
 };
 function collection(root,db,notify){
   root.innerHTML=`<div class="fl-directory"><div class="crumbs"><a href="#menu">‹ Curriculum</a></div>
     <h1>Short lessons</h1>
     <p>Watch a short film, predict what happens and test your explanation. Earn one discovery for a worked application and a fresh, independent investigation.</p>
     ${banner(db)}
     <div class="fl-links"><strong>${discoveries(db,active())} / ${active().length} discoveries</strong><a href="#field-notes">Open notes ›</a></div>
     <div class="fl-library">${active().map((m,i)=>{
       const s=db.page(m),u=universe(m);
       return `<a href="${path(m)}" class="fl-card" data-study="${m.id}"><small>${String(i+1).padStart(2,'0')} &nbsp; / &nbsp; ${E(m.subject)}</small><strong>${E(title(m))}</strong><span>${E(m.goal)}</span><span class="fl-more">${E(label(m,s))} &nbsp; ↗</span></a>`;
     }).join('')}</div></div>`;
   notify(db.issue());
 }
 function backup(root,db,notify,course=null){
   const filename=course?'Mira-'+course.p.id+'.json':'Mira-field-notes.json';
   const s=(course?.lessons||archive()).filter(m=>db.page(m).prediction);
   root.innerHTML=`<div class="fl-directory"><div class="crumbs">${course?`<a href="#world/${course.p.id}">‹ ${E(course.p.name)}</a>`:'<a href="#field">‹ Short lessons</a>'}<a href="#notebook">Notebook</a></div>
    <div class="eyebrow">Notebook · Independent evidence</div><h1>${course?E(course.p.name)+' · ':''}Notes</h1>
    <p>Predictions are unscored. A hint or correction opens a new case. Your earlier stars stay with their original missions.</p>
    <section class="paper"><div class="tools"><button id="field-backup">Export notes</button><button id="field-open">Import notes</button>
      <input id="field-file" type="file" accept=".json,application/json" hidden></div>
      <p>Imports add compatible evidence and keep newer work. Save a copy before switching devices.</p><p id="field-msg" role="status" tabindex="-1"></p></section>
    ${s.length?s.map(m=>{
      const x=db.page(m),p=x.prediction;
      return `<section class="paper"><div class="eyebrow">${E(m.subject)} · ${E(label(m,x))}</div><h2>${course||available(m)?`<a href="${path(m)}">${E(title(m))} ↗</a>`:E(title(m))+' · Coming soon'}</h2>
        <p>Prediction &nbsp; ${E(m.prediction.options[p.idea])} · ${E(m.reason.options[p.reason])} · ${['Unsure','Fairly sure','Confident'][p.confidence]}</p>
        ${x.application?'<details><summary>Recorded observation</summary>'+V.table(m.experiment(x.application),'Recorded observation')+'</details>':''}
        ${x.checks.length?'<details><summary>Applications and feedback ('+x.checks.length+')</summary><ol>'+x.checks.map(c=>{
          const cases=R.task(m,c);
          return '<li>'+E(stageLabel[c.phase])+' '+(c.round+1)+' · '+(c.assisted?'Supported':'Unaided')+' · '+(c.passed?'Correct':'Try again')+'<ul>'+cases.questions.map((q,i)=>'<li>'+E(q.ask)+' — '+E(q.options?q.options[c.answers[i]]:c.answers[i]+' '+q.unit)+' · '+(c.results[i]?'Correct':'Review')+'</li>').join('')+'</ul></li>';
        }).join('')+'</ol></details>':''}
        ${x.due?'<p>Next practice · '+E(timecode(x.due))+'</p>':''}
        ${scorecard(m,x)}<small>${E(R.tag(m))}</small></section>`;
    }).join(''):course?'<p>Make a prediction to begin your record here.</p>':banner(db)}</div>`;
   const input=root.querySelector('#field-file');
   function feedback(msg){
     const status=root.querySelector('#field-msg');
     status.textContent=msg;status.focus();
   }
   root.querySelector('#field-backup').onclick=()=>{
     if(w.AndroidSave?.exportFile){
       try{
         const bytes=new TextEncoder().encode(db.export());
         let binary='';for(const n of bytes)binary+=String.fromCharCode(n);
         w.AndroidSave.exportFile(filename,btoa(binary));return;
       }catch{feedback('The save picker did not open. Your field notes are unchanged.');return}
     }
     const link=d.createElement('a'),url=URL.createObjectURL(new Blob([db.export()],{type:'application/json'}));
     link.download=filename;link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
   };
   root.querySelector('#field-open').onclick=()=>input.click();
   let ticket=0;
   input.onchange=async()=>{
     const file=input.files?.[0];if(!file)return;input.value='';const k=++ticket;
     const live=()=>input.isConnected&&ticket===k&&location.hash===(course?'#dossier/'+course.p.id:'#field-notes');
     try{
       if(file.size>5400000)throw Error();
       const text=await file.text();if(!live())return;
       if(db.locked()&&!db.canRead(text)){feedback('Could not read the selected field notebook. Your protected copy is unchanged.');return}
       if(db.locked()&&!w.confirm('The current field notes could not be read. Export them first. Replace them with this validated file?'))return;
       if(!db.restore(text)){feedback(db.issue()||'Could not read this field notebook.');return}
       backup(root,db,notify,course);feedback(db.issue()||'Compatible evidence restored.');
       notify(db.issue());
     }catch{if(live())feedback('Could not read this field notebook. Your current notes are unchanged.')}
   };
 }
 function question(m,q,id,v,verdict,clue){
   const hasFeedback=verdict!==undefined||clue;
   const help='fl-help-'+id,unit='fl-unit-'+id;
   const description=(q.options?[]:[unit]).concat(hasFeedback?[help]:[]).join(' ');
   const ref=description?` aria-describedby="${description}"`:'';
   const items=q.options?q.options.map((op,i)=>`<label class="fl-option"><input name="${id}" type="radio" required value="${i}"${checked(v,i)}${ref}><span>${E(op)}</span></label>`).join(''):
     `<div class="fl-number"><input name="${id}" type="text" autocomplete="off" maxlength="32" inputmode="decimal" required value="${E(v??'')}" aria-label="${E(q.ask)}"${ref}><button type="button" data-sign aria-label="Change sign" title="Change sign">±</button><span id="${unit}">${E(q.unit||'')}</span></div>`;
   return `<fieldset><legend>${E(q.ask)}</legend>${items}
     ${hasFeedback?'<p id="'+help+'" class="'+(verdict?'fl-good':'fl-clue')+'">'+(verdict?'✓ '+E(q.why):verdict===false?'<strong>'+E(w.FieldFeedback.explain(m,q,v))+'</strong> '+E(q.clue):'Clue · '+E(q.clue))+'</p>':''}</fieldset>`;
 }
 function prompt(m){
   return `<form class="fl-form" data-form="predict"><small class="fl-kicker">Unscored prediction</small>
     ${question(m,m.prediction,'idea')}${question(m,m.reason,'reason')}
     <label class="fl-select">How sure are you?<select name="confidence"><option value="0">Unsure</option><option value="1">Fairly sure</option><option value="2">Confident</option></select></label>
     <button class="primary">Test my prediction →</button></form>`;
 }
 function controls(m,s){
   return m.controls.map(c=>{
     const value=s.values[c.id],opts=c.options;
     if(c.type==='range'||m.id==='M19'&&c.id==='time')
       return `<div class="fl-slider"><label for="fl-${c.id}">${E(c.label)} <output>${E(opts[value])}</output></label><div>
        <button data-inc="-1" type="button" aria-label="Decrease ${E(c.label)}" data-step="${c.id}" ${value===0?'disabled':''}>−</button>
        <input type="range" id="fl-${c.id}" min="0" max="${opts.length-1}" step="1" value="${value}" data-knob="${c.id}" aria-valuetext="${E(opts[value])}">
        <button data-inc="1" type="button" aria-label="Increase ${E(c.label)}" data-step="${c.id}" ${value===opts.length-1?'disabled':''}>+</button></div></div>`;
     return `<label class="fl-select">${E(c.label)}<select data-knob="${c.id}">${opts.map((v,i)=>`<option value="${i}"${value===i?' selected':''}>${E(v)}</option>`).join('')}</select></label>`;
   }).join('');
 }
 function traceTape(m,s){
   const readings=m.experiment(s.values).model.readings;
   return `<details open class="fl-trace"><summary>Mark the starts of dim runs</summary>
     <p>Tap the readings that begin a dip. Step the loop to check your marks.</p>
     <div class="fl-tape">${readings.map((v,i)=>`<button type="button" data-sample="${i+1}" aria-label="Reading ${i+1}, ${v} percent" aria-pressed="false"><small>${i+1}</small>${v}</button>`).join('')}</div>
     <p class="fl-counter" role="status"></p>
     <details class="fl-python"><summary>Inspect Python</summary><pre></pre></details></details>`;
 }
 function updateTrace(parent,a){
   const selected=[...parent.querySelectorAll('[data-sample][aria-pressed="true"]')].map(b=>+b.dataset.sample);
   const same=a.step===10&&String(a.starts)===String(selected);
   const rule=a.rule?'dim and not was_dim':'dim';
   parent.querySelector('.fl-counter').textContent='Count = '+(a.rule?a.starts:a.lows).length+'  ·  was_dim = '+(a.prior?'True':'False')+
     (a.step===10&&selected.length?(same?'  ·  All starts matched.':'  ·  Recheck your marks where bright becomes dim.'):'');
   parent.querySelector('pre').textContent=`readings = [${a.readings.join(', ')}]
count = 0
was_dim = False
for reading in readings:
    dim = reading < ${a.threshold}
    if ${rule}:
        count += 1
    was_dim = dim`;
   for(const b of parent.querySelectorAll('[data-sample]')){
     b.dataset.counted=String((a.rule?a.starts:a.lows).includes(+b.dataset.sample));
     b.dataset.cursor=String(+b.dataset.sample===a.step);
   }
 }
 function experiment(m,s,explore=false){
   return `<div class="fl-kicker">${explore?'Open experiment · unscored':'Change one setting at a time'}</div>
     ${explore?'<p>Try a new run. Your saved observations, answers and discovery stay as they were.</p>':''}<div class="fl-settings">${controls(m,s)}</div>
     ${m.id==='M06'?traceTape(m,s):''}
     <div class="fl-tools">${m.id==='M10'?'<button data-act="rerun">Run again</button>':''}<button data-act="pin">Pin run</button><button data-act="reset">Reset</button><button data-act="clear" ${s.pinned?'':'hidden'}>Clear pin</button></div>
     <div class="fl-response" role="status"></div>
     ${!explore&&R.trials(m).length?'<button type="button" class="fl-suggest" data-act="suggest">Suggest a setting</button>':''}
     ${explore?'<button class="primary" data-act="return">Return to my study →</button>':'<button class="primary" data-act="guide">Apply what you saw →</button>'}
     <details class="fl-model"><summary>About the model</summary><p></p></details>`;
 }
 function scorecard(m,s){
   if(!m.rubric)return '';
   const attempt=s.checks.filter(a=>a.phase!=='guide').at(-1);
   if(!attempt)return '';
   const grade=i=>!attempt.results[i]?0:attempt.assisted?1:attempt.phase==='advanced'?3:2;
   return `<details class="fl-place pc-rubric" open><summary>${attempt.phase==='advanced'?'Defense':'Report'} · latest attempt</summary>
     <dl>${m.rubric.map((name,i)=>`<div><dt>${E(name)}</dt><dd>${grade(i)} / 3</dd></div>`).join('')}</dl>
     <p>0 missing or incorrect · 1 with support · 2 independent · 3 defended. Pass every part independently in one report, then answer the critique unaided. Your earned results stay in Notes.</p></details>`;
 }
 // Close the loop straight after the experiment, while the guess is fresh.
 function outcome(m,s){
   const q=m.prediction,right=s.prediction.idea===q.answer;
   const say=i=>'“'+E(q.options[i].replace(/\.$/,''))+'.”';
   return `<div class="fl-outcome"><strong>${right?'Your prediction held up':'The evidence changed the answer'}</strong>
     <p>You predicted ${say(s.prediction.idea)}${right?'':' The experiment supports '+say(q.answer)}</p><p>${E(q.why)}</p></div>`;
 }
 function assessment(m,s){
   const task=R.task(m,s),prior=s.checks.at(-1),guide=s.phase==='guide';
   const attempt=prior&&prior.phase===s.phase&&prior.round===s.round?prior:null;
   const misses=s.checks.filter(c=>c.phase===s.phase&&c.round===s.round&&!c.passed).length;
   if(s.passed)return `<div class="fl-kicker">✓ ${guide?'First application complete':'Corrected with support'}</div>
    <h2>${guide?'Now try a different case':'Test it on fresh evidence'}</h2>
    <p>${guide?'Apply the idea on your own. You can still ask for a clue.':'Corrections build understanding. An independent case earns the discovery.'}</p>
    ${task.questions.map(q=>'<p>'+E(q.why)+'</p>').join('')}
    ${scorecard(m,s)}<button class="primary" data-act="next">${guide?m.rubric?'Prepare independent report':'Try a new case':'New case'} →</button>`;
   return `<form class="fl-form" data-form="check"><div class="fl-kicker">${guide?'First application':(s.assisted?'Supported practice':'Independent case')+' / '+(s.round+1)}</div>
     ${guide?outcome(m,s):''}<p class="fl-case">${E(guide?'Use what you saw in the experiment.':task.scene)}</p>
     ${m.rubric&&!guide?'<p>Each of six criteria needs a correct, unassisted answer. A new case follows supported work.</p>':''}
     ${attempt?scorecard(m,s):''}
     ${attempt?'<p class="fl-clue" role="status">Check the marked answers. '+(guide?'Try the model again if you need to.':'A fresh independent case follows this correction.')+'</p>':''}
     ${misses>1?'<p class="fl-case"><b>Go back to the idea.</b> '+E(m.reason.why)+'</p>':''}
     ${task.questions.map((q,i)=>question(m,q,'q'+i,attempt?.answers[i],attempt?.results[i],s.hint)).join('')}
     <button type="submit" class="primary">Check my answer</button>
     <div class="fl-tools">${s.hint?'':'<button type="button" data-act="hint">Show a clue</button>'}${guide?'<button type="button" data-act="lab">Back to the experiment</button>':''}</div>
     ${guide?'':'<small>A clue or a correction leads to a fresh independent problem.</small>'}
   </form>`;
 }
 function discovery(m,s,course){
   const i=course?-1:active().indexOf(m),next=course?course.next()?.m:active()[i+1],last=s.checks.at(-1),t=R.task(m,last);
   const both=s.prediction.idea===m.prediction.answer&&s.prediction.reason===m.reason.answer;
   const award=course?.preview?(s.recalls?'Practice defense complete':'Practice report accepted'):m.rubric?(s.recalls?'★ Scholar · Defense complete':'Report accepted · Defense due'):last.phase==='advanced'?'★ Challenge complete':'★ Discovery earned';
   return `<div class="fl-kicker">${award}</div>
     <h2>${E(title(m))}</h2>
     <p class="fl-case"><b>${last.phase==='advanced'?'Challenge':'Independent'} evidence</b> · ${E(t.scene)}</p>
     ${t.questions.map(q=>'<p class="fl-good">✓ '+E(q.why)+'</p>').join('')}
     <details class="fl-place"><summary>${both?'Your prediction held up':'Compare your prediction with the evidence'}</summary>
       <p>You predicted “${E(m.prediction.options[s.prediction.idea])}”</p>
       <p>${E(m.prediction.why)} ${E(m.reason.why)}</p></details>
     ${scorecard(m,s)}
     ${course?.preview?'<p>Practice only. This result stays in the preview until you leave.</p>':m.rubric&&!s.recalls?'<p>Defend the method on new evidence to earn your project star and Scholar rank.</p>':`<p>Review scheduled for ${E(timecode(s.due))}. Practicing keeps your discovery.</p>`}
     ${course?.preview?'<a class="primary" href="#reels">All projects →</a>':next&&next!==m?`<a class="primary" href="${path(next)}">${E(title(next))} →</a>`:course&&next!==m?`<a class="primary" href="#world/${course.p.id}">Return to ${E(course.p.name)} →</a>`:''}
     <div class="fl-tools"><button data-act="practice">${course?.project===m.id&&!s.recalls?'Defend my project':'Try a challenge'}</button>${course?.preview?'':`<a class="option" href="${course?'#dossier/'+course.p.id:'#field-notes'}">Notes</a>`}</div>
     ${m.id==='M21'?'<a class="option" href="#country/03">Visit Variability in Statistics</a>':''}`;
 }
 function mount(root,id,db,notify,course=null){
   const m=course?.mission||active().find(x=>x.id===id);
   if(!m){collection(root,db,notify);return}
   const $=q=>root.querySelector(q);
   const u=universe(m);
   root.innerHTML=`<article class="fl" data-field="${m.id}">
    ${course?.crumbs||'<div class="crumbs"><a href="#menu">Curriculum</a><a href="#field">Short lessons</a><a href="#field-notes">Notes</a></div>'}
    <div class="fl-heading"><div><div class="eyebrow">${E(course?.label||fieldName(m))}</div>
      <h1>${E(title(m))}</h1></div><div class="fl-steps" aria-label="Study progress"></div></div>
    <div class="fl-grid">
     <div class="fl-visual"><div class="fl-prior" hidden>Your experiment · Use the new evidence in the question.</div>${w.FieldPlayer.html(m)}<div class="fl-facts"></div>
       <div class="fl-tools fl-revisit" hidden><button data-act="film">Revisit film</button><a href="${course?.preview?'#reels':course?'#world/'+course.p.id:'#field'}">${course?.preview?'All projects':course?E(course.p.name):'All short lessons'}</a></div>
       <details class="fl-place"><summary>About this investigation</summary><p>${E(m.goal)}</p><p>${E(u.story)}</p>
          ${course?`<p>${E(course.site.topic)}</p><small>${m.id}</small>`:`<p><a href="${subjectPath(m)}">${E(u.name)}</a> / <a href="${planetPath(m)}">${E(planet(m).name)}</a> /
          <a href="${countryPath(m)}">${E(locationOf(m).country)}</a> / ${E(locationOf(m).city)}</p><small>${E(m.city)} / ${m.id}</small>`}</details>
     </div>
     <section class="fl-work" aria-label="Investigation"><h2 tabindex="-1" class="fl-stage-name"></h2>
       <div class="fl-panel"></div><p class="fl-error" role="alert" tabindex="-1"></p>
     </section>
    </div></article>`;
   const area=$('.fl'),player=w.FieldPlayer.mount(area,m);
   let film=true,exploring=null,suggested=-1;
   const ps=()=>exploring?.model||db.page(m);
   // Keep the live form out of the temporary workshop. Detached controls
   // retain their unsent choices and text, including incomplete numbers.
   function enterWorkshop(trigger){
     const saved=db.page(m);
     if(exploring||!saved.mastered||!['done','advanced'].includes(saved.phase))return;
     const model=R.reduce(m,R.initial(m),{...saved.prediction,type:'predict',at:0});
     const panel=$('.fl-panel'),temporary=d.createElement('div');
     temporary.className='fl-panel';
     exploring={model,panel,trigger,error:$('.fl-error').textContent};
     panel.replaceWith(temporary);draw(true);
   }
   function leaveWorkshop(){
     if(!exploring)return;
     const {panel,trigger,error}=exploring;
     exploring=null;
     draw(false);$('.fl-panel').replaceWith(panel);
     $('.fl-error').textContent=error;
     trigger.focus({preventScroll:true});trigger.scrollIntoView({block:'center'});
   }
   function report(txt){const el=$('.fl-error');el.textContent=txt;if(txt)el.focus()}
   function observation(s){
     const info=m.experiment(s.values),pin=s.pinned&&m.experiment(s.pinned);
     player.observe(s.values,info);
     const showGraph=['experiment','guide'].includes(s.phase);
     const facts=$('.fl-facts'),pinWasOpen=facts.querySelector('.fl-pin')?.open;
     if(!showGraph){facts.replaceChildren();return}
     facts.innerHTML=V.graph(info,pin,m.id==='M21'&&s.prediction.idea===2)+
       '<details class="fl-data"'+((facts.querySelector('.fl-data')?.open??!!course)?' open':'')+'><summary>View readings as a table</summary>'+V.table(info)+'</details>'+
       (pin?'<details class="fl-data fl-pin"'+((pinWasOpen??pin.rows.length<=6)?' open':'')+'><summary>Pinned observation</summary>'+V.table(pin,'Pinned observation')+'</details>':'');
     if(s.phase!=='experiment')return;
     const todo=R.trials(m).filter((t,i)=>!s.visited.includes(i)),n=R.trials(m).length;
     const ready=R.ready(m,s);
     if(exploring)$('.fl-response').textContent=info.task;
     else{
       // Reserve the tallest instruction at the player's text size. On mobile a
       // growing prompt or completion line used to move Apply out from under a tap.
       const prompts=n?[...R.trials(m).map(t=>'Try this: '+t.label),info.task]:[];
       const space=prompts.map(label=>`<span aria-hidden="true">${E(label)}</span>`).join('');
       $('.fl-response').innerHTML=`<p class="fl-instruction"><span>${E(todo.length&&suggested===s.visited.length?'Try this: '+todo[0].label:info.task)}</span>${space}</p>${n?`<small>${s.visited.length} of ${n} key comparisons found</small>`:''}<strong${ready?'':' aria-hidden="true"'}>✓ Ready to apply</strong>`;
     }
     const help=$('.fl-suggest');
     if(help)help.setAttribute('aria-disabled',String(!todo.length||suggested===s.visited.length));
     $('.fl-model p').textContent=info.note;
     if(m.id==='M06')updateTrace(area,info.model);
     if(!exploring)$('[data-act="guide"]').disabled=!ready;
     $('[data-act="clear"]').hidden=!pin;
     for(const c of m.controls){
       const el=$('[data-knob="'+c.id+'"]'),v=s.values[c.id];el.value=v;
       if(el.type==='range'){
         const parent=el.closest('.fl-slider');
         el.setAttribute('aria-valuetext',c.options[v]);parent.querySelector('output').textContent=c.options[v];
         parent.querySelector('[data-inc="-1"]').disabled=!v;
         parent.querySelector('[data-inc="1"]').disabled=v===c.options.length-1;
       }
     }
   }
   function changeView(show,s){
     film=show;
     $('.fl-stage').classList.toggle('fl-grab',!!m.drag&&!show&&s.phase==='experiment');
     const prior=$('.fl-prior');
     prior.hidden=show||!['transfer','advanced','done'].includes(s.phase);
     prior.textContent=s.phase==='done'?'Your saved experiment':'Your experiment · Use the new evidence in the question.';
     const btn=$('[data-act="film"]');btn.textContent=show?'Return to model':'Revisit film';
     $('.fl-revisit').hidden=s.phase==='film';
     if(show){player.film();$('.fl-facts').replaceChildren()}else observation(s);
   }
   function draw(focus=false){
     const s=ps(),p=s.phase;
     $('.fl-stage-name').textContent=exploring?'Explore freely':m.rubric&&p==='advanced'?'Project defense':m.rubric&&p==='transfer'?'Research report':m.rubric&&p==='done'?'Final project':stageLabel[p];
     const steps=m.rubric?['Watch','Test','Apply','Report','Defend']:['Watch','Experiment','Apply','On your own'];
     const step=p==='film'?0:p==='experiment'?1:p==='guide'?2:m.rubric&&(p==='advanced'||s.recalls)?4:3;
     $('.fl-steps').innerHTML=steps.map((name,i)=>`<span data-lit="${i<=step}">${name}</span>`).join('');
     $('.fl-panel').innerHTML=p==='film'?prompt(m):p==='experiment'?experiment(m,s,!!exploring):p==='done'?discovery(m,s,course):assessment(m,s);
     if(!exploring&&s.mastered){
       $('.fl-panel').insertAdjacentHTML('beforeend','<div class="fl-tools"><button type="button" data-act="explore">Revisit the experiment</button></div>');
     }
     report('');
     if(p!=='film'||!film)changeView(p==='film',s);
     if(focus){
       const target=p==='experiment'?$('.fl-stage'):$('.fl-stage-name');
       target.tabIndex=-1;
       target.focus({preventScroll:true});
       (p==='experiment'?$('.fl-visual'):$('.fl-work')).scrollIntoView({block:'start'});
     }
     notify(db.issue());
   }
   function act(e,partial=false){
     if(exploring){
       if(!partial||!['set','pin','reset','clear'].includes(e.type))return false;
       exploring.model=R.reduce(m,exploring.model,{...e,at:0});
     }else if(!db.act(m,e)){
       notify(db.issue());report(db.issue()||'Update at least one answer, then check again.');
       if(partial)changeView(false,ps());return false;
     }
     if(partial){
       report('');changeView(false,ps());notify(db.issue());
       const active=d.activeElement;
       if(area.contains(active)&&active.matches('[data-knob],[data-step]')){
         const bounds=active.getBoundingClientRect();
         if(bounds.top<0||bounds.bottom>w.innerHeight)active.scrollIntoView({block:'nearest'});
       }
     }
     else draw(true);
     return true;
   }
   if(course&&m.drag){
     const stage=$('.fl-stage');
     const move=e=>{
       if(film||ps().phase!=='experiment'||!stage.hasPointerCapture(e.pointerId))return;
       const b=stage.getBoundingClientRect();
       if(!b.width||!b.height)return;
       const norm=n=>Math.min(1,Math.max(0,n));
       const change=m.drag({x:norm((e.clientX-b.left)/b.width),y:norm((e.clientY-b.top)/b.height),values:{...ps().values}});
       if(change&&change.value!==ps().values[change.id])act({type:'set',id:change.id,value:change.value},true);
     };
     stage.onpointerdown=e=>{
       if(e.isPrimary&&e.button===0&&stage.classList.contains('fl-grab')){
         stage.setPointerCapture(e.pointerId);move(e);
       }
     };
     stage.onpointermove=move;
   }
   area.oninput=e=>{
     const el=e.target.closest('[data-knob]');
     if(el&&ps().values[el.dataset.knob]!==+el.value)act({type:'set',id:el.dataset.knob,value:+el.value},true);
   };
   area.onchange=area.oninput;
   area.onclick=e=>{
     // Some mobile decimal keyboards lack a minus key. Offer the same
     // control for every numeric question, regardless of the expected sign.
     const sign=e.target.closest('[data-sign]');
     if(sign){
       const input=sign.parentElement.querySelector('input');
       const value=input.value.trim();
       const next=/^[-−]/.test(value)?value.slice(1):'-'+value.replace(/^\+/,'');
       input.focus({preventScroll:true});
       if(next.length<=input.maxLength){
         input.value=next;
         input.setSelectionRange(next.length,next.length);
         input.dispatchEvent(new Event('input',{bubbles:true}));
       }
       return;
     }
     const sample=e.target.closest('[data-sample]');
     if(sample){
       sample.setAttribute('aria-pressed',sample.getAttribute('aria-pressed')!=='true');
       updateTrace(area,m.experiment(ps().values).model);return;
     }
     const btn=e.target.closest('[data-act],[data-step]');
     if(!btn)return;
     if(btn.dataset.step){
       const id=btn.dataset.step,value=ps().values[id]+Number(btn.dataset.inc);
       act({type:'set',id,value},true);
       if(btn.disabled)$('[data-knob="'+id+'"]').focus({preventScroll:true});
       return;
     }
     const type=btn.dataset.act;
     if(type==='explore'){enterWorkshop(btn);return}
     if(type==='return'){leaveWorkshop();return}
     // Ask for the exact setting only when the open goal is not enough.
     if(type==='suggest'){
       if(btn.getAttribute('aria-disabled')==='true')return;
       suggested=ps().visited.length;observation(ps());
       $('.fl-response').scrollIntoView({block:'nearest'});return
     }
     if(type==='reset')area.querySelectorAll('[data-sample]').forEach(b=>b.setAttribute('aria-pressed',false));
     if(type==='rerun'){if(film)changeView(false,ps());else player.replay();return}
     if(type==='film'){
       changeView(!film,ps());
       const target=film?$('.fl-play'):$('.fl-stage');
       if(!film)target.tabIndex=-1;
       target.focus({preventScroll:true});$('.fl-visual').scrollIntoView({block:'start'});return
     }
     if(type==='hint'&&!exploring){
       if(db.act(m,{type})){
         const list=R.task(m,ps()).questions;
         area.querySelectorAll('.fl-form fieldset').forEach((fs,i)=>{
           const id='fl-help-q'+i;
           if(fs.querySelector('#'+id))return;
           const hint=d.createElement('p');hint.id=id;hint.className='fl-clue';hint.textContent='Clue · '+list[i].clue;fs.append(hint);
           for(const el of fs.querySelectorAll('input')){
             el.setAttribute('aria-describedby',((el.getAttribute('aria-describedby')||'')+' '+id).trim());
           }
         });
         if(ps().phase!=='guide')$('.fl-form .fl-kicker').textContent='Supported practice / '+(ps().round+1);
         btn.hidden=true;notify(db.issue());
         const first=$('.fl-form fieldset .fl-clue');
         if(first){first.tabIndex=-1;first.focus();first.scrollIntoView({block:'center'})}
       }else report(db.issue());
       return;
     }
     const small=['pin','reset','clear'].includes(type);
     if(act({type},small)&&small){
       const target=type==='clear'?$('[data-act="pin"]'):btn;
       target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
     }
   };
   area.onsubmit=e=>{
     e.preventDefault();const form=e.target,v=new FormData(form);
     if(form.dataset.form==='predict'){
       act({type:'predict',idea:+v.get('idea'),reason:+v.get('reason'),confidence:+v.get('confidence')});
     }else{
       const task=R.task(m,ps()),answers=task.questions.map((q,i)=>q.options?Number(v.get('q'+i)):v.get('q'+i));
       const bad=task.questions.findIndex((q,i)=>R.grade(q,answers[i])===null);
       if(bad!==-1){report('Enter a complete number for question '+(bad+1)+'.');form.elements['q'+bad].focus();return}
       if(act({type:'check',answers})){
         const good=ps().checks.at(-1)?.passed;
         w.VGFeel?.play(good?'right':'miss');w.VGFeel?.buzz(good?'right':'miss');
       }
     }
   };
   draw();
   return ()=>{const stage=$('.fl-stage');if(stage)stage.onpointermove=stage.onpointerdown=null;player.dispose();area.onsubmit=area.onclick=area.oninput=area.onchange=null};
 }
 w.FieldStudio=Object.freeze({mount,active,rows,stars,banner,backup,universe,title,stageLabel,routes,atlas,locations,subjectId,planet});
})(window,document);
