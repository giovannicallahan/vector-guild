/* A city opens in the same universe shell. Only the notebook reducer
   knows what has earned credit. Films and camera actions are unscored. */
(function(w,d){
 'use strict';
 const R=w.FieldRecords,F=w.FieldLessons,V=w.FieldVisuals,E=V.esc;
 const order=['M19','M21','M20','M16','M17','M18','M09','M01','M06','M02','M03','M04','M05','M07','M08','M10','M11','M12','M13','M14','M15'];
 const path=m=>m.pathway?'#project/'+m.slug:(m.lines?'#study/':'#field/')+m.id;
 const subjects=w.STEMSyllabus.universes;
 const universe=m=>subjects.find(u=>u.id===m.city.slice(0,3));
 const planet=m=>universe(m).planets.find(p=>p.id===m.city.slice(0,7));
 const archive=()=>order.map(id=>F[id]).filter(Boolean);
 const available=m=>!!m&&w.CourseProgress.released(m.city.slice(0,7));
 const active=()=>archive().filter(available);
 const title=m=>w.SprigStations?.id(m)==='snapshot'?'The nursery log':m.id==='M09'?'A planet in the light':w.Expeditions?.name(m)||m.title;
 const stageLabel={film:'Watch',experiment:'Experiment',guide:'Apply',transfer:'On your own',advanced:'Challenge',done:'Discovery'};
 const prompts=(m,p)=>w.PredictionPrompts?.forLesson(m,p)||m;
 const fieldName=m=>m.pathway?m.subject:universe(m).name+' / '+planet(m).name;
 const label=(m,s)=>m.pathway&&R.defended(s)?'✦ Defended':(m.pathway||m.rubric)&&s.mastered&&!R.defended(s)?'Defense due':s.phase==='advanced'?'Resume challenge':s.mastered&&s.due&&s.due<=Date.now()?'★ Review due':s.mastered?'★ Discovered':s.prediction?stageLabel[s.phase]:'Start';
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
   root.innerHTML=`<div class="fl-directory"><div class="crumbs"><a href="#menu">‹ Planet list</a></div>
     <h1>Short lessons</h1>
     <p>Try an experiment or start with a prediction. Use your evidence to solve an independent problem and earn a discovery.</p>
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
   root.innerHTML=`<div class="fl-directory"><div class="crumbs">${course?.pathway?'<a href="#curriculum">‹ Learning paths</a>':course?`<a href="#world/${course.p.id}">‹ ${E(course.p.name)}</a>`:'<a href="#field">‹ Short lessons</a>'}<a href="#notebook">Notebook</a></div>
    <div class="eyebrow">Notebook · Independent evidence</div><h1>${course?E(course.p.name)+' · ':''}Notes</h1>
    <p>Predictions are unscored. A hint or correction opens a new case. Your earlier stars stay with their original missions.</p>
    <section class="paper"><div class="tools"><button id="field-backup">Export notes</button><button id="field-open">Import notes</button>
      <input id="field-file" type="file" accept=".json,application/json" hidden></div>
      <p>Imports add compatible evidence and keep newer work. Save a copy before switching devices.</p><p id="field-msg" role="status" tabindex="-1"></p></section>
    ${s.length?s.map(m=>{
      const x=db.page(m),p=x.prediction,asked=prompts(m,p);
      return `<section class="paper"><div class="eyebrow">${E(m.subject)} · ${E(label(m,x))}</div><h2>${course||available(m)?`<a href="${path(m)}">${E(title(m))} ↗</a>`:E(title(m))+' · Coming soon'}</h2>
        ${x.lab?'<details open><summary>Workshop · measured outcomes</summary><ol>'+w.Expeditions.summary(m,x).map(v=>'<li>'+E(v)+'</li>').join('')+'</ol></details>':
         x.station?'<details open><summary>Sprig · control log</summary><ol>'+x.station.history.flatMap(r=>r.frames).map(f=>'<li>'+E(w.SprigStations.describe(f))+'</li>').join('')+'</ol></details>':
         x.genesis?'<details open><summary>Greenhouse · measured runs</summary><ol>'+w.Greenhouse.summary(x.genesis).map(line=>'<li>'+E(line)+'</li>').join('')+'</ol></details>':
         p.skipped?'<p>Investigated directly</p>':
         '<p>'+(m.id==='U06-P01-C01-T01'?'Earlier rover trace · ':'')+'Prediction &nbsp; '+E(asked.prediction.options[p.idea])+' · '+E(asked.reason.options[p.reason])+' · '+['Unsure','Fairly sure','Confident'][p.confidence]+'</p>'}
        ${x.alternate?'<details><summary>Saved alternate edition · '+(x.alternate.mastered?'★ earned':'in progress')+'</summary><p>'+
         (x.alternate.lab?'Workshop · '+x.alternate.lab.length+' runs':x.alternate.station?'Greenhouse · '+x.alternate.station.history.length+' runs':x.alternate.genesis?w.Greenhouse.summary(x.alternate.genesis).map(E).join('<br>'):'Earlier trace · '+x.alternate.checks.length+' checks')+
         '</p><p>Open the lesson to switch editions. Only one star counts.</p></details>':''}
        ${x.rover?'<p>'+E(w.RoverBench.notes(x.rover))+'</p>':''}
        ${x.application?'<details><summary>Recorded observation</summary>'+V.table(m.experiment(x.application),'Recorded observation')+'</details>':''}
        ${x.checks.length?'<details><summary>Applications and feedback ('+x.checks.length+')</summary><ol>'+x.checks.map(c=>{
          const cases=R.task(m,c);
          return '<li>'+E((m.rubric||m.pathway)&&c.phase==='advanced'?'Defense':(m.rubric||m.pathway)&&c.phase==='transfer'?'Report':stageLabel[c.phase])+' '+(c.round+1)+' · '+(c.assisted?'Supported':'Unaided')+' · '+(c.passed?'Correct':'Try again')+'<ul>'+cases.questions.map((q,i)=>'<li>'+E(q.ask)+' — '+E(q.options?q.options[c.answers[i]]:c.answers[i]+' '+q.unit)+' · '+(c.results[i]?'Correct':'Review')+'</li>').join('')+'</ul></li>';
        }).join('')+'</ol></details>':''}
        ${x.due?'<p>Next practice · '+E(timecode(x.due))+'</p>':''}
        ${scorecard(m,x)}</section>`;
    }).join(''):course?'<p>Start an investigation to record evidence here.</p>':banner(db)}</div>`;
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
 function keypad(natural=false,expanded=false){
   const pad='<div class="py-pad" aria-label="Number pad">'+[1,2,3,4,5,6,7,8,9,...(natural?[]:['.']),0,'⌫'].map(n=>'<button type="button" data-digit="'+n+'"'+(n==='⌫'?' aria-label="Delete last digit"':'')+'>'+n+'</button>').join('')+'</div>';
   return expanded?pad:'<details class="fl-touch"><summary>Number pad</summary>'+pad+'</details>';
 }
 // Keep a requested, case-specific method above its number field. Unlike a
 // diagnosis it still applies after editing, including on a resumed attempt.
 function methodHint(q,help){
   return '<p id="'+help+'-retry" class="fl-clue fl-method" data-new-clue>Clue · '+E(q.retry)+'</p>';
 }
 function question(m,q,id,v,verdict,clue){
   const showMethod=clue&&!q.options&&q.retry&&!verdict;
   const hasFeedback=verdict!==undefined||clue&&!showMethod;
   const help='fl-help-'+id,unit='fl-unit-'+id;
   const description=(q.options?[]:[unit]).concat(hasFeedback?[help]:[],showMethod?[help+'-retry']:[]).join(' ');
   const retry=verdict===false&&!q.options;
   const ref=(description?` aria-describedby="${description}"`:'')+(retry?' data-retry':'');
   const items=q.options?q.options.map((op,i)=>`<label class="fl-option"><input name="${id}" type="radio" required value="${i}"${checked(v,i)}${ref}><span>${E(op)}</span></label>`).join(''):
     `<div class="fl-number"><input name="${id}" type="text" autocomplete="off" maxlength="32" inputmode="${q.natural?'numeric':'decimal'}" required value="${E(v??'')}" aria-label="${E(q.ask)}"${ref}>${q.natural?'':'<button type="button" data-sign aria-label="Change sign" title="Change sign">±</button>'}<span id="${unit}">${E(q.unit||'')}</span></div>`;
   const pad=q.options?'':keypad(q.natural,m.id.startsWith('U06-P01-')||!!w.Expeditions?.get(m.id));
   let note='';
   if(hasFeedback){
     const feedback=verdict?'✓ '+E(q.why):verdict===false?
       '<strong>'+E(q.diagnosis?.[v]||w.FieldFeedback.explain(m,q,v))+'</strong>'+(showMethod?'':' '+E(q.clue)):
       'Clue · '+E(q.clue);
     note='<p id="'+help+'" class="'+(verdict?'fl-good':'fl-clue')+'">'+feedback+'</p>';
   }
   // Keep the diagnosis and its answer together, even when the pad is taller than the screen.
   const body=retry?`<div class="fl-correction">${items}${note}</div>${pad}`:
     verdict===false?note+items:items+pad+note;
   return `<fieldset><legend>${E(q.ask)}</legend>${showMethod?methodHint(q,help):''}${body}</fieldset>`;
 }
 function focusMethod(group){
   const field=group.querySelector('.fl-number input');
   field.focus({preventScroll:true});
   if(field.hasAttribute('data-retry'))field.setSelectionRange(0,field.value.length);
   // The keypad follows focus. Keep the method and entry in view even
   // when a large text setting puts the last keys below the viewport.
   const compact=group.getBoundingClientRect().height<=w.innerHeight*.78;
   group.scrollIntoView({block:compact?'center':'start',behavior:'instant'});
   field.closest('.fl-number').scrollIntoView({block:'nearest',behavior:'instant'});
 }
 function focusCorrection(area){
   const note=area.querySelector('[data-form=check] fieldset .fl-clue strong');
   if(!note)return false;
   const group=note.closest('fieldset'),field=group.querySelector('input:checked')||group.querySelector('input');
   if(!field)return false;
   if(group.querySelector('.fl-method')){focusMethod(group);return true}
   field.focus({preventScroll:true});
   if(field.type==='text')field.setSelectionRange(0,field.value.length);
   const compact=group.getBoundingClientRect().height<=w.innerHeight*.78;
   const correction=field.closest('.fl-correction');
   (compact?group:correction||note).scrollIntoView({block:'center',behavior:'instant'});
   if(correction)field.scrollIntoView({block:'nearest',behavior:'instant'});
   return true;
 }
 // A missing radio must never become Number(null) and select option zero.
 // Keep malformed input out of the journal and retain the rest of the draft.
 function answers(form,task){
   const data=new FormData(form),values=[];
   for(const [i,q] of task.questions.entries()){
     const name='q'+i,raw=data.get(name),value=q.options&&raw!==null?Number(raw):raw;
     if(R.grade(q,value)!==null&&(!q.natural||/^\+?\d+$/.test(raw.trim()))){
       values.push(value);continue;
     }
     const field=form.querySelector('[name="'+name+'"]'),group=field.closest('fieldset');
     if(!group.querySelector('.fl-invalid')){
       const note=d.createElement('p'),fields=group.querySelectorAll('input[name]');
       note.className='fl-invalid fl-clue';note.id='fl-invalid-'+name;note.setAttribute('role','alert');
       group.querySelector('legend').after(note);
       note.textContent='Question '+(i+1)+' · '+(q.options?'Choose one answer.':q.natural?'Enter a whole number, zero or greater.':'Enter a number. Use a dot for decimals.');
       for(const el of fields){
         el.setAttribute('aria-invalid','true');
         el.setAttribute('aria-describedby',((el.getAttribute('aria-describedby')||'')+' '+note.id).trim());
       }
       group.addEventListener('input',()=>{
         note.remove();
         for(const el of fields){
           el.removeAttribute('aria-invalid');
           const ids=el.getAttribute('aria-describedby')?.split(' ').filter(id=>id!==note.id).join(' ');
           if(ids)el.setAttribute('aria-describedby',ids);else el.removeAttribute('aria-describedby');
         }
       },{once:true});
     }
     field.focus({preventScroll:true});field.scrollIntoView({block:'center'});return null;
   }
   return values;
 }
 function prompt(m){
   m=prompts(m);
   return `<button type="button" class="primary" data-act="observe">Open the experiment →</button><form class="fl-form" data-form="predict"><small class="fl-kicker">Unscored prediction</small>
     ${question(m,m.prediction,'idea')}${question(m,m.reason,'reason')}
     <label class="fl-select">How sure are you?<select name="confidence"><option value="0">Unsure</option><option value="1">Fairly sure</option><option value="2">Confident</option></select></label>
     <button class="primary">Test my prediction →</button></form>`;
 }
 // Reversing twice restores the historical index. The range, keyboard and
 // step buttons all move from smaller to larger values in screen order.
 const sliderIndex=(c,index)=>c.descending?c.options.length-1-index:index;
 const sliderText=(c,value)=>c.options[value]+(c.unit?' '+c.unit:'');
 function controls(m,s){
   return m.controls.map(c=>{
     const value=s.values[c.id],opts=c.options,pos=sliderIndex(c,value);
     if(c.type==='range'||m.id==='M19'&&c.id==='time')
       return `<div class="fl-slider"><label for="fl-${c.id}">${E(c.label)} <output>${E(opts[value])}</output></label><div>
        <button data-inc="-1" type="button" aria-label="Decrease ${E(c.label)}" data-step="${c.id}" ${pos===0?'disabled':''}>−</button>
        <input type="range" id="fl-${c.id}" min="0" max="${opts.length-1}" step="1" value="${pos}" data-knob="${c.id}" aria-label="${E(c.label)}" aria-valuetext="${E(sliderText(c,value))}">
        <button data-inc="1" type="button" aria-label="Increase ${E(c.label)}" data-step="${c.id}" ${pos===opts.length-1?'disabled':''}>+</button></div></div>`;
     if(m.lines&&opts.length<=4)return `<fieldset class="fl-switch"><legend>${E(c.label)}</legend>
       <input type="hidden" data-knob="${c.id}" value="${value}">
       <div>${opts.map((label,i)=>`<button type="button" data-setting="${c.id}" data-value="${i}" aria-pressed="${i===value}">${E(label)}</button>`).join('')}</div></fieldset>`;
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
   const intro=explore?'<div class="fl-kicker">Open experiment · unscored</div><p>Try a new run. Your saved observations, answers and discovery stay as they were.</p>':'';
   const comparison=m.id==='M09'?'<div class="fl-minima"><div class="fl-kicker" id="fl-minimum">Minimum light at closest approach</div><dl aria-labelledby="fl-minimum"></dl></div>':'';
   const quick=!explore&&m.lines&&!m.instrument?'<button type="button" data-act="quick" class="primary fl-quick" hidden>Try the independent case →</button>':'';
   const settings=`<div class="fl-settings">${controls(m,s)}${quick}</div>`;
   return `${intro+comparison||'<div class="fl-kicker">Change a setting and read the result</div>'}
     ${m.instrument?'<details class="fl-exact"><summary>Set values by hand</summary>'+settings+'</details>':'<div class="fl-settings-home">'+settings+'</div>'}
     ${m.id==='M06'?traceTape(m,s):''}
     <div class="fl-tools">${m.id==='M10'?'<button data-act="rerun">Run again</button>':''}<button data-act="pin">Pin run</button><button data-act="reset">Reset</button><button data-act="clear" ${s.pinned?'':'hidden'}>Clear pin</button></div>
     <div class="fl-response" role="status"></div>
     ${!explore&&s.design?'<div class="rover-bench"></div>':''}
     ${!explore&&R.trials(m).length?'<button type="button" class="fl-suggest" data-act="suggest">Suggest a setting</button>':''}
     ${explore?'<button class="primary" data-act="return">Return to my study →</button>':'<div class="fl-tools"><button data-act="guide" aria-describedby="fl-need">Work through an example</button><button class="primary" data-act="demonstrate" aria-describedby="fl-need">Try the independent case →</button></div><p class="fl-need" id="fl-need" hidden></p>'}
     <details class="fl-model"><summary>About the model</summary><p></p></details>`;
 }
 // The independent case follows a test the learner made. The journal already
 // holds every setting they changed, and leaving the experiment once is enough.
 function tested(m,s,db){
   if(s.application||!m.controls.some(c=>c.options.length>1))return true;
   let runs=[false,false];
   try{
     for(const e of JSON.parse(db.export()).streams[R.tag(m)]||[]){
       if(e.type==='edition')runs.reverse();
       else if(e.type==='set'||e.type==='rover')runs[0]=true;
     }
   }catch{}
   return runs[0];
 }
 // A live instrument can preview a gesture, but only a released setting
 // goes through the notebook. Its SVG also supplies the enlargement still.
 function mountInstrument(m,stage,player,set){
   const bar=d.createElement('div');
   bar.className='fl-instrument';stage.after(bar);
   let values,info,contact,selection;
   const picks=(id,format=x=>x)=>{
     const c=m.controls.find(c=>c.id===id);
     return `<div class="fl-picks" role="group" aria-label="${E(c.label)}">${c.options.map((name,i)=>
       `<button type="button" data-pick="${id}" data-choice="${i}">${E(format(name,i))}</button>`).join('')}</div>`;
   };
   const paint=(instrumentSVG,description,preview=null)=>{
     // Match the buttons to the moving part without replacing the last
     // committed measurements. Cancel restores both labels and controls.
     const v=preview||values;
     if(selection!==v){
       for(const b of bar.querySelectorAll('[data-pick]'))b.setAttribute('aria-pressed',String(v[b.dataset.pick]===+b.dataset.choice));
       selection=v;
     }
     const summary=stage.closest('.fl-visual').querySelector('.fl-data:not(.fl-pin) summary');
     const label=preview?'Readings before this move':'View readings as a table';
     if(summary&&summary.textContent!==label)summary.textContent=label;
     player.observe(values,{...info,instrumentSVG});
     if(description)stage.setAttribute('aria-label',m.title+'. '+description);
   };
   const tool=m.instrument({bar,picks,paint,set});
   stage.dataset.instrument=tool.axis;
   const point=e=>{
     const r=stage.getBoundingClientRect();
     return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};
   };
   function release(){
     const id=contact;contact=undefined;
     if(id!==undefined&&stage.hasPointerCapture(id))stage.releasePointerCapture(id);
   }
   function cancel(){
     if(contact===undefined)return;
     release();tool.cancel();
   }
   stage.onpointerdown=e=>{
     if(contact!==undefined||!e.isPrimary||e.button!==0||!tool.start(point(e)))return;
     contact=e.pointerId;stage.setPointerCapture(contact);
   };
   stage.onpointermove=e=>{if(contact===e.pointerId)tool.move(point(e))};
   stage.onpointerup=e=>{
     if(contact!==e.pointerId)return;
     release();tool.end(point(e));
   };
   stage.onpointercancel=stage.onlostpointercapture=e=>{if(contact===e.pointerId)cancel()};
   const escape=e=>{if(e.key==='Escape')cancel()};
   d.addEventListener('keydown',escape);
   w.addEventListener('blur',cancel);
   bar.addEventListener('click',e=>{
     const pick=e.target.closest('[data-pick]');
     if(pick)set(pick.dataset.pick,+pick.dataset.choice);
   });
   return {
     update(v,data){
       cancel();values=v;info=data;
       tool.update(values,info);
     },
     dispose(){
       release();tool.dispose?.();bar.remove();delete stage.dataset.instrument;
       stage.onpointerdown=stage.onpointermove=stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=null;
       d.removeEventListener('keydown',escape);w.removeEventListener('blur',cancel);
     }
   };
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
   const p=s.prediction;
   if(!p||p.lab||p.station||p.greenhouse)return '';
   if(p.skipped)return '<div class="fl-outcome"><strong>Mira’s field note</strong><p>'+E(m.prediction.why)+'</p></div>';
   const asked=prompts(m,p);
   function part(q,value,reason){
     const right=value===q.answer,selected=q.options[value];
     const label=reason?right?'Your reasoning held up':'Your reason was incorrect':right?'Your prediction held up':'Your prediction was incorrect';
     const say=text=>'“'+E(/[.!?]$/.test(text)?text:text+'.')+'”';
     const diagnosis=w.FieldFeedback.prediction?.(m,q,value)||q.diagnosis?.[value];
     return `<section data-result="${right?'match':'miss'}"><strong>${label}</strong>
       <p>${reason?'You chose':'You predicted'} ${say(selected)}${right?'':' The evidence supports '+say(q.options[q.answer])}</p>
       <p>${!right&&diagnosis&&diagnosis!==q.why&&diagnosis!==q.clue?E(diagnosis)+' ':''}${E(q.why)}</p></section>`;
   }
   return '<div class="fl-outcome"><p><strong>Original prediction</strong> · '+E(asked.prediction.ask)+'</p>'+part(asked.prediction,p.idea,false)+part(asked.reason,p.reason,true)+'</div>';
 }
 function assessment(m,s){
   const task=R.task(m,s),prior=s.checks.at(-1),guide=s.phase==='guide';
   if(task.program&&!s.passed)return w.PythonLesson.exam(m,s,task);
   const attempt=prior&&prior.phase===s.phase&&prior.round===s.round?prior:null;
   const misses=s.checks.filter(c=>c.phase===s.phase&&c.round===s.round&&!c.passed).length;
   const missed=task.questions.filter((q,i)=>attempt?.results[i]===false);
   if(s.passed)return `<div class="fl-kicker">✓ ${guide?'First application complete':'Corrected with support'}</div>
    <h2>${guide?'Now try a different case':'Test it on fresh evidence'}</h2>
    <p>${guide?'Apply the idea on your own. You can still ask for a clue.':task.defense?'You repaired the argument. Defend a new case without help to earn the seal.':m.pathway?'Submit a fresh report without help to unlock your defense.':'Corrections build understanding. An independent case earns the discovery.'}</p>
    ${task.questions.map(q=>'<p>'+E(q.why)+'</p>').join('')}
    ${scorecard(m,s)}<button class="primary" data-act="next">${guide?m.rubric?'Prepare independent report':'Try a new case':'New case'} →</button>`;
   return `<form class="fl-form" data-form="check" novalidate><div class="fl-kicker">${guide?'First application':(s.assisted?'Supported practice · Case ':'Independent case ')+(s.round+1)}</div>
     ${guide||s.phase==='transfer'&&!s.round&&!attempt&&!s.prediction?.skipped?outcome(m,s):''}<p class="fl-case">${E(guide&&!task.questions[0]?.reference?'Use what you saw in the experiment.':task.scene)}</p>
     ${task.defense?'<p class="fl-brief">Defend the calculation. Choose the evidence and explain why it supports your decision. All '+task.questions.length+' answers need to hold up in one independent case.</p>':''}
     ${m.rubric&&!guide?'<p>Each of '+task.questions.length+' criteria needs a correct, unassisted answer. A new case follows supported work.</p>':''}
     ${attempt?scorecard(m,s):''}
     ${attempt?'<p class="fl-clue" role="status">Review your answers before checking again. '+(guide?'Try the model again if you need to.':'A fresh independent case follows this correction.')+'</p>':''}
     ${misses>1&&missed.length&&!s.station&&!s.lab?'<p class="fl-case"><b>Go back to the idea.</b> '+E(w.FieldFeedback.retry(missed.find(q=>q.retry)||missed[0]))+'</p>':''}
     ${s.applied&&!guide&&m.support?'<div class="py-support" '+(s.hint?'':'hidden')+'><p>'+E(m.support.hint)+'</p><details><summary>Show a worked alternative</summary><p>'+E(m.support.worked)+'</p></details></div>':''}
     ${!guide&&!s.applied&&!s.lab&&!s.station?'<details class="fl-example" '+(s.hint?'':'hidden')+'><summary>Work through the earlier example with Mira</summary><p>'+E(prompts(m,s.prediction).reason.why)+'</p>'+[].concat(w.PredictionPrompts?.guide?.(m)||m.guide).map(g=>'<p><b>'+E(g.ask)+'</b> '+E(g.why)+'</p>').join('')+'</details>':''}
     ${task.questions.map((q,i)=>question(m,q,'q'+i,attempt?.answers[i],attempt?.results[i],s.hint)).join('')}
     <button type="submit" class="primary">Check my answer</button>
     <div class="fl-tools">${s.hint?'':'<button type="button" data-act="hint">Show a clue</button>'}${guide?'<button type="button" data-act="lab">Back to the experiment</button>':''}</div>
     ${guide?'':'<small>A clue or a correction leads to a fresh independent problem.</small>'}
   </form>`;
 }
 // The next short lesson still to be discovered, for the star screen and
 // for every Continue card.
 const following=(m,db)=>active().slice(active().indexOf(m)+1).find(x=>!db.page(x).mastered);
 function discovery(m,s,course,db){
   const next=course?course.next()?.m:following(m,db),last=s.checks.at(-1),t=R.task(m,last);
   const award=course?.preview?(R.defended(s)?'Practice defense complete':'Practice report accepted'):m.rubric?(R.defended(s)?'★ Scholar · Defense complete':'Report accepted · Defense due'):last.phase==='advanced'?'★ Challenge complete':'★ Discovery earned';
   return `<div class="fl-kicker">${award}</div>
     <h2>${E(title(m))}</h2>
     <p class="fl-case"><b>${last.phase==='advanced'?'Challenge':'Independent'} evidence</b> · ${E(t.scene)}</p>
     ${t.questions.map(q=>'<p class="fl-good">✓ '+E(q.why)+'</p>').join('')}
     ${outcome(m,s)}
     ${scorecard(m,s)}
     ${course?.preview?'<p>Practice only. This result stays in the preview until you leave.</p>':m.rubric&&!R.defended(s)?'<p>Defend the method on new evidence to earn your project star and Scholar rank.</p>':`<p>Review scheduled for ${E(timecode(s.due))}. Practicing keeps your discovery.</p>`}
     ${course?.preview?'<a class="primary" href="#reels">All projects →</a>':next&&next!==m?`<a class="primary" href="${path(next)}">${E(title(next))} →</a>`:course&&next!==m?`<a class="primary" href="#world/${course.p.id}">Return to ${E(course.p.name)} →</a>`:''}
     <div class="fl-tools"><button data-act="practice">${course?.project===m.id&&!R.defended(s)?'Defend my project':'Try a challenge'}</button>${course?.preview?'':`<a class="option" href="${course?'#dossier/'+course.p.id:'#field-notes'}">Notes</a>`}</div>
     ${m.id==='M21'?'<a class="option" href="#country/03">Visit Variability in Statistics</a>':''}`;
 }
 // The header already holds the new count. Reviews, practice, reloads and
 // imports never raise it here.
 const counted=()=>Number(d.querySelector('.score')?.dataset.total?.split('-')[0])||0;
 const names=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0];
 function news(was,now){
   if(!was||!now)return '';
   const open=now.open.filter(x=>!was.open.includes(x));
   return [now.rank!==was.rank&&`Your rank is now ${now.rank}.`,
     open.length&&(open.length>1?'New chapters are open: ':'A new chapter is open: ')+names(open)+'.',
     now.final&&!was.final&&'The final project is open.'].filter(Boolean).join(' ');
 }
 let live=null,board=null;
 function region(){
   if(live)return;
   live=d.createElement('p');live.className='fl-said';live.setAttribute('role','status');d.body.append(live);
 }
 // The badge belongs to the result. Replacing that view also removes its
 // animation, even when a learner leaves before the first frame.
 function medal(from,n){
   const badge=d.createElement('span'),star=d.createElement('span');
   badge.className='fl-medal';badge.setAttribute('aria-hidden','true');
   star.className='fl-gem';star.textContent='★';
   badge.append(star,String(n));
   const prior=from.previousElementSibling;
   const label=prior?.matches('.fl-kicker,.eyebrow')?prior:from;
   if(label.childNodes.length===1&&label.firstChild.data?.startsWith('★ ')){
     const wording=d.createElement('span');
     wording.textContent=label.textContent.slice(2);
     label.classList.add('fl-earned');
     label.replaceChildren(badge,wording);
   }else from.before(badge);
 }
 function celebrate(from,was,now){
   const n=counted(),text=news(was,now);
   w.VGFeel?.play('victory');w.VGFeel?.buzz('victory');
   region();
   setTimeout(()=>{live.textContent=`Star earned. ${n} discovery star${n===1?'':'s'}. ${text}`.trim()},80);
   if(!from)return;
   if(text){
     const line=d.createElement('p');
     line.className='fl-news';line.textContent=text;from.after(line);
   }
   medal(from,n);
 }
 // Rank and open chapters, for the lessons that can change them.
 function standing(){
   const id=/^#study\/(U\d\d-P\d\d)-(?:C\d\d-CAP|PROJECT)$/.exec(w.location.hash)?.[1],p=id&&w.CourseCatalog.find(p=>p.id===id);
   if(!p)return null;
   let c=board;
   if(c?.p.id!==id)try{c=w.CourseProgress.build([p]).open(id,w.localStorage)}catch{return null}
   return {rank:c.rank(),open:p.countries.filter(k=>c.unlocked(k.cities[0].id)).map(k=>k.name),final:c.unlocked(c.project)};
 }
 // Workshops and Sprig's stations grade the same answer form themselves. Compare
 // the header before and after any of them has handled a check.
 let check=null;
 const starred=()=>!!check&&counted()>check.stars;
 for(const [type,target] of [['submit','[data-form=check]'],['click','[data-action=check]']]){
   d.addEventListener(type,e=>{
     check=e.target.closest(target)?{stars:counted(),was:standing()}:null;
     if(check)region();
   },true);
   w.addEventListener(type,()=>{
     if(starred())celebrate(d.querySelector('.fl-panel h2,.py-controls h2,.guide h2'),check.was,standing());
     check=null;
   });
 }
 function mount(root,id,db,notify,course=null){
   const m=course?.mission||active().find(x=>x.id===id);
   if(!m){collection(root,db,notify);return}
   const $=q=>root.querySelector(q);
   const u=universe(m);
   board=course?.unlocked?course:null;
   root.innerHTML=`<article class="fl" data-field="${m.id}">
    ${course?.crumbs||'<div class="crumbs"><a href="#menu">Planet list</a><a href="#field">Short lessons</a><a href="#field-notes">Notes</a></div>'}
    <div class="fl-heading"><div><div class="eyebrow">${E(course?.label||fieldName(m))}</div>
      <h1>${E(id===w.Greenhouse?.opening?'A turn in place':title(m))}</h1></div><div class="fl-steps" aria-label="Study progress"></div></div>
    <div class="fl-grid">
     <div class="fl-visual"><div class="fl-prior" hidden>Your experiment · Use the new evidence in the question.</div>${w.FieldPlayer.html(m)}<div class="fl-facts"></div>
       <div class="fl-tools fl-revisit" hidden><button data-act="film">Revisit film</button><a href="${course?.preview?'#reels':course?'#world/'+course.p.id:'#field'}">${course?.preview?'All projects':course?E(course.p.name):'All short lessons'}</a></div>
       <details class="fl-place"><summary>About this investigation</summary><p>${E(id===w.Greenhouse?.opening?'Trace the rover’s commands, position and heading.':m.goal)}</p><p>${E(u.story)}</p>
          ${course?`<p>${E(course.site.topic)}</p>`:`<p><a href="${subjectPath(m)}">${E(u.name)}</a> / <a href="${planetPath(m)}">${E(planet(m).name)}</a> /
          <a href="${countryPath(m)}">${E(locationOf(m).country)}</a> / ${E(locationOf(m).city)}</p>`}</details>
     </div>
     <section class="fl-work" aria-label="Investigation"><h2 tabindex="-1" class="fl-stage-name"></h2>
       <div class="fl-panel"></div><p class="fl-error" role="alert" tabindex="-1"></p>
     </section>
    </div></article>`;
   const area=$('.fl'),player=w.FieldPlayer.mount(area,m);
   let closeTransfer;
   let film=true,exploring=null,suggested=-1,releasePractice,instrument;
   const ps=()=>exploring?.model||db.page(m);
   let tried=tested(m,ps(),db);
   // A phone has a single column. Put the actual controls beside the live
   // illustration before the table, with one tab stop per control at any width.
   const narrow=w.matchMedia('(max-width:830px) and (orientation:portrait)');
   function revealNext(){
     const next=d.activeElement;
     if(area.contains(next)&&next.matches('[data-act=next]'))w.requestAnimationFrame(()=>{
       if(d.activeElement===next)next.scrollIntoView({block:'nearest',behavior:'instant'});
     });
   }
   function placeControls(){
     revealNext();
     const box=$('.fl-settings'),home=$('.fl-settings-home');
     if(!box||!home)return;
     const dock=narrow.matches&&!film&&m.lines&&!m.instrument;
     if(dock&&home.contains(box))$('.fl-stage').after(box);
     else if(!dock&&!home.contains(box))home.append(box);
   }
   narrow.addEventListener('change',placeControls);
   // Show the missing step where it happens and take the learner there.
   function showStep(){
     const s=ps(),box=$('.fl-settings'),exact=box.closest('details');
     const el=$('.fl-instrument [data-pick][aria-pressed=false]')||
       box.querySelector('[data-setting][aria-pressed=false],[data-knob]:not([type=hidden])');
     const note=$('#fl-step')||d.createElement('p');
     note.id='fl-step';note.className='fl-clue';note.setAttribute('role','status');
     note.textContent=tried?m.experiment(s.values).task:'Change this setting first.';
     if(box.contains(el)&&exact)exact.open=true;
     (el.closest('.fl-instrument')||el.closest('.fl-switch,.fl-slider,.fl-select')).before(note);
     el.setAttribute('aria-describedby','fl-step');
     el.focus({preventScroll:true});note.scrollIntoView({block:'center'});
   }
   // Keep the live form out of the temporary workshop. Detached controls
   // retain their unsent choices and text, including incomplete numbers.
   function enterWorkshop(trigger){
     const saved=db.page(m);
     if(exploring||!saved.mastered||!['done','advanced'].includes(saved.phase))return;
     const model=R.reduce(m,R.initial(m),{...saved.prediction,type:saved.prediction.skipped?'observe':'predict',at:0});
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
     if(instrument)instrument.update(s.values,info);
     else player.observe(s.values,info);
     const showGraph=['experiment','guide'].includes(s.phase);
     const facts=$('.fl-facts'),pinWasOpen=facts.querySelector('.fl-pin')?.open;
     if(!showGraph){facts.replaceChildren();return}
     facts.innerHTML=V.graph(info,pin,m.id==='M21'&&s.prediction.idea===2)+
       '<details class="fl-data"'+((facts.querySelector('.fl-data')?.open??!!course)?' open':'')+'><summary>View readings as a table</summary>'+V.table(info)+'</details>'+
       (pin?'<details class="fl-data fl-pin"'+((pinWasOpen??pin.rows.length<=6)?' open':'')+'><summary>Pinned observation</summary>'+V.table(pin,'Pinned observation')+'</details>':'');
     if(s.phase!=='experiment')return;
     if(m.id==='M09'){
       const paths=m.controls.find(c=>c.id==='sight').options;
       $('.fl-minima dl').innerHTML=info.model.minima.map((light,i)=>
         `<div aria-current="${i===info.model.sight}"><dt>${E(paths[i])}</dt><dd>${light}%</dd></div>`).join('');
     }
     const todo=R.trials(m).filter((t,i)=>!s.visited.includes(i)),n=R.trials(m).length;
     const evidence=R.canApply(m,s),ready=evidence&&tried;
     if(exploring)$('.fl-response').textContent=info.task;
     else{
       // Reserve the tallest instruction at the player's text size. On mobile a
       // growing prompt or completion line used to move Apply out from under a tap.
       const prompts=n?[...R.trials(m).map(t=>'Try this: '+t.label),info.task]:[];
       const space=prompts.map(label=>`<span aria-hidden="true">${E(label)}</span>`).join('');
       $('.fl-response').innerHTML=`<p class="fl-instruction"><span>${E(todo.length&&suggested===s.visited.length?'Try this: '+todo[0].label:info.task)}</span>${space}</p>${n?`<small>Optional comparisons · ${s.visited.length} of ${n}</small>`:''}<strong${ready?'':' aria-hidden="true"'}>✓ Ready. Try the independent case or work through an example.</strong>`;
     }
     const help=$('.fl-suggest');
     if(help)help.setAttribute('aria-disabled',String(!todo.length||suggested===s.visited.length));
     $('.fl-model p').textContent=info.note;
     if(m.id==='M06')updateTrace(area,info.model);
     if(!exploring){
       // The rover bench explains its own missing test.
       for(const key of ['guide','demonstrate'])$('[data-act="'+key+'"]').disabled=!!s.design&&!evidence;
       const quick=$('.fl-quick');
       if(quick)quick.hidden=!ready;
       const need=$('.fl-need');
       need.hidden=ready||!!s.design;
       need.textContent=tried?'Keep going. Follow the step above.':
         s.prediction.skipped?'Change one setting and see what happens first.':'Test your prediction first. Change one setting.';
     }
     $('[data-act="clear"]').hidden=!pin;
     for(const c of m.controls){
       const el=$('[data-knob="'+c.id+'"]'),v=s.values[c.id],pos=sliderIndex(c,v);el.value=pos;
       if(el.type==='hidden')for(const b of el.parentElement.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.value===v));
       if(el.type==='range'){
         const parent=el.closest('.fl-slider');
         el.setAttribute('aria-valuetext',sliderText(c,v));parent.querySelector('output').textContent=c.options[v];
         parent.querySelector('[data-inc="-1"]').disabled=pos===0;
         parent.querySelector('[data-inc="1"]').disabled=pos===c.options.length-1;
       }
     }
   }
   function changeView(show,s){
     film=show;placeControls();
     if(m.instrument){
       if(show||s.phase!=='experiment'){
         instrument?.dispose();instrument=null;
       }else if(!instrument)instrument=mountInstrument(m,$('.fl-stage'),player,(id,value)=>{
         if(ps().values[id]!==value)act({type:'set',id,value},true);
         else observation(ps());
       });
     }
     $('.fl-stage').classList.toggle('fl-grab',!!m.drag&&!show&&s.phase==='experiment');
     const prior=$('.fl-prior');
     prior.hidden=show||!['transfer','advanced','done'].includes(s.phase);
     prior.textContent=s.phase==='done'?'Your saved experiment':'Your experiment · Use the new evidence in the question.';
     if(m.caseDiagram){
       const movie=$('.fl-movie');
       const diagram=s.phase==='transfer'?m.caseDiagram:s.phase==='advanced'?m.reviewDiagram:null;
       movie.hidden=!show&&!!diagram;
       if(movie.hidden){
         prior.innerHTML=diagram(s.caseIndex??s.round)+
           '<button type="button" aria-expanded="false">Show previous experiment</button>';
         const toggle=prior.querySelector('button');
         toggle.onclick=()=>{
           movie.hidden=!movie.hidden;
           toggle.setAttribute('aria-expanded',String(!movie.hidden));
           toggle.textContent=movie.hidden?'Show previous experiment':'Hide previous experiment';
         };
       }
     }
     const btn=$('[data-act="film"]');btn.textContent=show?'Return to model':'Revisit film';
     $('.fl-revisit').hidden=s.phase==='film';
     if(show){player.film();$('.fl-facts').replaceChildren()}else observation(s);
   }
   function draw(focus=false){
     $('.fl-movie > .fl-settings')?.remove();
     const s=ps(),p=s.phase;
     if(m.id==='U01-P07-C01-T01'&&!course?.preview){
       const offer=p==='film'||p==='experiment'||p==='done';
       if(offer&&!releasePractice)releasePractice=w.GenesisPractice?.offer($('.fl-heading'),'docking',()=>player.pause());
       if(!offer&&releasePractice){releasePractice();releasePractice=null}
     }
     $('.fl-stage-name').textContent=exploring?'Explore freely':m.rubric&&p==='advanced'?'Project defense':m.rubric&&p==='transfer'?'Research report':m.rubric&&p==='done'?'Final project':stageLabel[p];
     // The worked example is optional. It belongs to the experiment, not a separate required stage.
     const steps=m.rubric?['Watch','Test','Report','Defend']:['Watch','Experiment','On your own'];
     const step=p==='film'?0:p==='experiment'||p==='guide'?1:m.rubric&&(p==='advanced'||R.defended(s))?3:2;
     $('.fl-steps').setAttribute('aria-label','Study progress · Step '+(step+1)+' of '+steps.length);
     $('.fl-steps').innerHTML=steps.map((name,i)=>`<span data-lit="${i<=step}"${i===step?' aria-current="step"':''}>${i+1} · ${name}</span>`).join('');
     closeTransfer?.();closeTransfer=null;
     $('.fl-panel').innerHTML=p==='film'?prompt(m):p==='experiment'?experiment(m,s,!!exploring):p==='done'?discovery(m,s,course,db):assessment(m,s);
     $('.fl-panel [data-act=next]')?.addEventListener('focus',revealNext);
     if($('[data-python-transfer]'))closeTransfer=w.PythonLesson.transfer(area,m,db,notify,()=>draw(true));
     if(!exploring&&s.design&&p==='experiment')
       w.RoverBench.mount($('.rover-bench'),()=>ps().rover,e=>act(e,true));
     if(!exploring&&s.mastered){
       $('.fl-panel').insertAdjacentHTML('beforeend','<div class="fl-tools"><button type="button" data-act="explore">Revisit the experiment</button></div>');
     }
     report('');
     if(p!=='film'||!film)changeView(p==='film',s);
     if(focus&&!focusCorrection(area)){
       const target=p==='experiment'?$('.fl-stage'):$('.fl-stage-name');
       target.tabIndex=-1;
       target.focus({preventScroll:true});
       (p==='experiment'?$('.fl-visual'):$('.fl-work')).scrollIntoView({block:'start'});
     }
     notify(db.issue());
   }
   function act(e,partial=false){
     const step=$('#fl-step');
     if(exploring){
       if(!partial||!['set','pin','reset','clear'].includes(e.type))return false;
       exploring.model=R.reduce(m,exploring.model,{...e,at:0});
     }else if(!db.act(m,e)){
       notify(db.issue());report(db.issue()||'Update at least one answer, then check again.');
       if(partial)changeView(false,ps());return false;
     }
     if(!exploring&&(e.type==='set'||e.type==='rover')){
       tried=true;
       // Keep the line in place so the next control stays under the finger.
       if(step)step.textContent=R.canApply(m,ps())?'✓ Changed. Now read the result.':'Changed. Follow the step to finish the reading.';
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
     const answer=e.target,form=answer.closest('[data-form="check"]');
     if(form&&answer.matches('input[name]')){
       const group=answer.closest('fieldset'),help=group?.querySelector('.fl-good,.fl-clue strong')?.closest('p');
       answer.removeAttribute('data-retry');
       if(help){
         for(const field of group.querySelectorAll('input')){
           const ids=field.getAttribute('aria-describedby')?.split(' ').filter(id=>id!==help.id).join(' ');
           if(ids)field.setAttribute('aria-describedby',ids);
           else field.removeAttribute('aria-describedby');
         }
         // Clear stale advice without moving the next key under a finger.
         const correction=help.closest('.fl-correction');
         if(correction&&group.querySelector('.mv-pad'))
           correction.style.setProperty('--fl-edit-height',correction.getBoundingClientRect().height+'px');
         help.remove();
       }
       if(!db.issue())report('');
     }
     const el=e.target.closest('[data-knob]');
     if(el){
       const id=el.dataset.knob,value=sliderIndex(m.controls.find(c=>c.id===id),+el.value);
       if(ps().values[id]!==value)act({type:'set',id,value},true);
     }
   };
   area.onchange=area.oninput;
   area.onclick=e=>{
     // Some mobile decimal keyboards lack a minus key. Offer the same
     // control for every numeric question, regardless of the expected sign.
     const digit=e.target.closest('[data-digit]');
     if(digit){
       const input=digit.closest('fieldset').querySelector('input'),n=digit.dataset.digit;
       if(n==='⌫')input.value=input.value.slice(0,-1);
       else if(input.value.length<input.maxLength&&(n!=='.'||!input.value.includes('.')))input.value+=n;
       input.dispatchEvent(new Event('input',{bubbles:true}));return;
     }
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
     const dial=e.target.closest('[data-setting]');
     if(dial){
       if(dial.getAttribute('aria-pressed')!=='true')act({type:'set',id:dial.dataset.setting,value:+dial.dataset.value},true);
       return;
     }
     const btn=e.target.closest('[data-act],[data-step]');
     if(!btn)return;
     if(btn.dataset.step){
       const id=btn.dataset.step,c=m.controls.find(c=>c.id===id);
       const value=sliderIndex(c,sliderIndex(c,ps().values[id])+Number(btn.dataset.inc));
       act({type:'set',id,value},true);
       if(btn.disabled)$('[data-knob="'+id+'"]').focus({preventScroll:true});
       return;
     }
     const type=btn.dataset.act==='guide'?'apply-observation':btn.dataset.act==='quick'?'demonstrate':btn.dataset.act;
     if(['apply-observation','demonstrate'].includes(type)&&!(tried&&R.canApply(m,ps()))){showStep();return}
     if(type==='observe'&&id==='U06-P01-PROJECT'&&!course?.preview){act({type,design:true});return}
     if(type==='explore'){enterWorkshop(btn);return}
     if(type==='return'){leaveWorkshop();return}
     // Ask for the exact setting only when the open goal is not enough.
     if(type==='suggest'){
       if(btn.getAttribute('aria-disabled')==='true')return;
       suggested=ps().visited.length;observation(ps());
       $('.fl-response').scrollIntoView({block:'nearest'});return
     }
     if(type==='reset'){
       area.querySelectorAll('[data-sample]').forEach(b=>b.setAttribute('aria-pressed',false));
       instrument?.dispose();instrument=null;
     }
     if(type==='rerun'){if(film)changeView(false,ps());else player.replay();return}
     if(type==='film'){
       changeView(!film,ps());
       const target=film?$('.fl-play'):$('.fl-prior button')||$('.fl-stage');
       if(target.matches('.fl-stage'))target.tabIndex=-1;
       target.focus({preventScroll:true});$('.fl-visual').scrollIntoView({block:'start'});return
     }
     if(type==='hint'&&!exploring){
       if(db.act(m,{type})){
         const list=R.task(m,ps()).questions;
         area.querySelectorAll('.fl-form fieldset').forEach((fs,i)=>{
           const help='fl-help-q'+i,old=fs.querySelector('#'+help);
           if(old&&!old.querySelector('strong'))return;
           const q=list[i],showMethod=q.retry&&!q.options,id=old||showMethod?help+'-retry':help;
           if(showMethod){
             fs.querySelector('legend').insertAdjacentHTML('afterend',methodHint(q,help));
             if(old)old.replaceChildren(old.querySelector('strong'));
           }else{
             const hint=d.createElement('p');hint.id=id;hint.className='fl-clue';hint.dataset.newClue='';
             const prompt=old||!q.clue?w.FieldFeedback.retry(q):q.clue;
             if(old&&old.textContent.includes(prompt))return;
             hint.textContent='Clue · '+prompt;
             if(old)old.after(hint);else fs.append(hint);
           }
           for(const el of fs.querySelectorAll('input')){
             el.setAttribute('aria-describedby',((el.getAttribute('aria-describedby')||'')+' '+id).trim());
           }
         });
         if(ps().phase!=='guide')$('.fl-form .fl-kicker').textContent='Supported practice / '+(ps().round+1);
         for(const help of area.querySelectorAll('.py-support,.fl-example'))help.hidden=false;
         btn.hidden=true;notify(db.issue());
         const first=$('.fl-form fieldset [data-new-clue]')||$('.fl-form fieldset .fl-clue');
         if(first?.classList.contains('fl-method'))focusMethod(first.closest('fieldset'));
         else if(first){first.tabIndex=-1;first.focus();first.scrollIntoView({block:'center'})}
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
       act({type:'predict',...(w.PredictionPrompts?{prompts:1}:{}),...(m.investigation?{applied:true}:{}),
         ...(id==='U06-P01-PROJECT'&&!course?.preview?{design:true}:{}),idea:+v.get('idea'),reason:+v.get('reason'),confidence:+v.get('confidence')});
     }else{
       const submitted=answers(form,R.task(m,ps()));
       if(submitted&&act({type:'check',answers:submitted})){
         const good=ps().checks.at(-1)?.passed;
         if(!starred()){w.VGFeel?.play(good?'right':'miss');w.VGFeel?.buzz(good?'right':'miss')}
       }
     }
   };
   draw();
   return ()=>{closeTransfer?.();narrow.removeEventListener('change',placeControls);board=null;releasePractice?.();instrument?.dispose();const stage=$('.fl-stage');if(stage)stage.onpointermove=stage.onpointerdown=null;player.dispose();area.onsubmit=area.onclick=area.oninput=area.onchange=null};
 }
 w.FieldStudio=Object.freeze({mount,keypad,assessment,answers,standing,focusCorrection,tested,celebrate,news,active,following,rows,stars,banner,backup,universe,title,stageLabel,routes,atlas,locations,subjectId,planet});
})(window,document);
