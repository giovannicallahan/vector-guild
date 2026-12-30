(function(w){
 'use strict';
 const S=w.SprigStations,R=w.FieldRecords,E=w.FieldVisuals.esc;
 const button=(id,text,attrs='')=>`<button type="button" data-st="${id}" ${attrs}>${text}</button>`;
 const prompts={
   sensor:'The new pump reads a dose as text. Sprig needs one whole-number command in mL for all the beds together. Try the broken rule or repair it now.',
   snapshot:'Sprig needs a growth record. Store the original shoot count in saved and update shoots as new sprouts appear. Report both numbers.'};
 const clues={
   sensor:['Quotation marks tell you the device sent characters. What does repeating a label do?',
     'int reads decimal digits as a whole number. Does conversion happen before or after the characters repeat?',
     'For two trays at "05" mL each, int("05") * 2 gives 10 mL. Replace the examples with live readings.'],
   snapshot:['The right side of = is evaluated now. A name assigned an integer keeps that value until you assign it again.',
     'Compare the order of the save and the growth update. What does shoots mean at each line?',
     'Starting at 4, save 4 first. Add 3 for a live reading of 7. You can also reconstruct 4 by subtracting 3 from 7.']};
 function mount(root,course,m,notify,links){
   const k=S.id(m),pump=k==='sensor',db=course.db,page=()=>db.page(m),state=()=>page().station||S.initial(k);
   const $=sel=>root.querySelector(sel),history=()=>state().history,latest=()=>history().at(-1);
   const earned=()=>['transfer','advanced','done'].includes(page().phase);
   let p=latest()?.p||S.setting(k),manual=!!(state().draft&&(!latest()||latest().manual||state().draft!==latest().source));
   let draft=state().draft,help=state().help,job=null,closed=false,lab=!earned(),passed=false;
   let notice='',last=latest(),current=last?.frames.find(f=>!f.ok)||last?.frames[0];
   root.innerHTML=`<article class="fl py54 stn" data-field="${m.id}">${links}
     <header class="py-heading"><h1>${pump?'Numbers under glass':'The nursery log'}</h1><span class="py-step"></span></header>
     <div class="py-grid"><div class="py-visual"><div class="py-scene"></div><div class="py-log"></div><aside class="st-card" hidden></aside></div>
     <section class="py-panel"><div class="py-guide"><div><span class="py-star" aria-hidden="true">✦</span>Mira</div>
       <p class="py-caption" role="status" aria-atomic="true"></p></div><div class="py-controls"></div>
       <div class="py-feedback" role="alert"></div></section></div></article>`;
   const area=$('.stn'),scene=w.GenesisHabitat.mount($('.py-scene'));
   const idle=()=>S.frame(k,S.inputs(k,p)[0]);
   scene.show(current||idle());
   function issue(error){
     const dest=$('.py-feedback');dest.textContent=error?.message||'';
     if(error)w.PythonLesson.original(dest,error);
   }
   function act(event){
     const ok=db.act(m,event);notify(db.issue());
     if(!ok)issue(Error(db.issue()||'Check the readings and try again.'));
     return ok;
   }
   const persist=()=>state().draft===draft||act({type:'station-draft',source:draft});
   const raw=()=>S.inputs(k,p)[0][0];
   function dial(key,label,lo,hi){
     const step=(sign,bound)=>button(key+sign,sign==='+'?'+':'−',`aria-label="${sign==='+'?'Increase':'Decrease'} ${label}" ${p[key]===bound?'disabled':''}`);
     return `<div class="st-dial"><span>${label}</span><div>${step('-',lo)}<strong>${pump&&key==='a'?JSON.stringify(raw()):p[key]}</strong>${step('+',hi)}</div></div>`;
   }
   function options(key,label,items){
     return `<div class="st-group" role="group" aria-label="${label}"><span>${label}</span>
       <div class="st-options">${Object.entries(items).map(([v,text])=>button(key+'-'+v,text,'aria-pressed="'+(p[key]===v)+'"')).join('')}</div></div>`;
   }
   const integrated=!!w.MiraViews?.draft;
   let more=false;
   function pumpControls(senses){
     const literal=JSON.stringify(raw()),input=p.read==='int'||p.read==='swap'?'int('+literal+')':literal;
     const expr=p.read==='swap'?p.b+' '+p.op+' '+input:input+' '+p.op+' '+p.b;
     const code=p.read==='late'?'int('+expr+')':expr;
     const output=current?.actual==null?'?':JSON.stringify(current.actual);
     const mode=(value,label)=>button('read-'+value,label,'aria-pressed="'+(p.read===value)+'"');
     return '<div class="mv-code"><code>'+E(code)+'</code><b>→ '+E(output)+'</b></div>'+
       '<div role="group" aria-label="Interpret the sensor" class="st-options mv-choices">'+mode('raw','Keep text')+mode('int','Convert to int')+'</div>'+
       button('run','Test pump','class="py-main"')+
       '<details class="mv-more" '+(more?'open':'')+'><summary>Adjust readings and rule</summary>'+
       '<div class="st-sensors">'+senses+'</div><div class="st-group"><span>Other conversions</span>'+
       '<div class="st-options">'+mode('late','At the end')+mode('swap','Swap & convert')+'</div></div>'+
       options('op','Combine',{'*':'Multiply','+':'Add'})+
       button('pad',p.pad?'Remove zero':'Add leading zero')+'<pre>'+E(S.code(k,p))+'</pre></details>'+
       '<div class="py-row">'+button('mode','Write Python')+
       button('hint',help>=3?'Hide clues':help?'Next clue':'Hint')+'</div>'+
       (help?'<p class="py-note">'+E(clues[k][help-1])+'</p>':'')+
       (earned()?button('case','Return to my study →'):'');
   }
   function circuit(){
     const senses=pump?dial('a','raw · mL',1,9)+dial('b','beds',1,6):dial('a','shoots',2,10)+dial('b','new',1,8);
     if(integrated&&pump&&!manual)return pumpControls(senses);
     const fields=pump?options('read','Convert',{raw:'Leave as text',int:'int(raw)',late:'At the end',swap:'Swap & convert'})+
         options('op','Combine',{'*':'Multiply','+':'Add'}):
       options('save','Save the count',{before:'Before growth',after:'After growth',recover:'Subtract new'})+
         options('op','Update shoots',{'+':'Add','-':'Remove','=':'Replace'});
     return `<div class="st-sensors">${senses}</div>${manual?
       `<label for="st-source">${pump?'Read raw (text) and beds. Print total mL.':'Read shoots and new. Print the original and updated counts on one line.'}</label>
        <textarea id="st-source" rows="5" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="2048">${E(draft)}</textarea>
        <small>Local Python · assignments, integer arithmetic, int and print</small>`:
       `<div class="py-box"><pre>${E(S.code(k,p))}</pre>${fields}</div>`}
       ${button('run',manual?'Run Python':pump?'Test pump':'Grow and record','class="py-main"')}
       <div class="py-row">${button('mode',manual?'Touch controls':'Write Python')}
       ${pump?button('pad',p.pad?'Remove zero':'Add leading zero'):''}
       ${button('hint',help>=3?'Hide clues':help?'Next clue':'Hint')}</div>
       ${help?'<p class="py-note">'+E(clues[k][help-1])+'</p>':''}
       ${earned()?button('case','Return to my study →'):''}`;
   }
   function report(){
     const runs=history().slice(-5);if(last&&runs.at(-1)!==last)runs.push(last);
     $('.py-log').innerHTML=!lab||!runs.length?'':`<details class="py-report"><summary>Compare runs · replay measurements</summary>
      ${runs.slice().reverse().map((run,i)=>`<pre>${E(run.source)}</pre><ol>${run.frames.map((f,j)=>`<li>${f.ok?'✓':'×'} ${E(S.describe(f))} ${button('see'+i+j,'Replay','aria-label="Replay run '+(runs.length-i)+' test '+(j+1)+'"')}</li>`).join('')}</ol>`).join('')}</details>`;
     $('.py-log').onclick=e=>{
       const t=e.target.closest('button')?.dataset.st;if(!t||job)return;
       const f=runs[runs.length-1-Number(t[3])].frames[Number(t[4])];scene.show(f,true);
       $('.py-caption').textContent='Replay · '+S.describe(f)+'. '+(f.ok?'Readings agree.':S.explain(f));
     };
   }
   function challenge(){
     const s=page(),next=course.next();
     return (s.phase==='done'?`<h2>★ Discovery earned</h2>
       <p>${E(R.task(m,s.checks.at(-1)).questions.map(q=>q.why).join(' '))}</p>
       <a class="primary" href="${next?'#study/'+next.id:'#world/U06-P01'}">${next?'Continue · '+E(w.FieldStudio.title(next.m)):'Back to Python'} →</a>
       ${button('practice','Fresh challenge')}`:
       '<div class="fl-panel">'+w.FieldStudio.assessment(m,s)+'</div>')+button('free','Free play')+
       (!s.assisted&&!s.passed?'<small>Opening the lab makes this case practice. A fresh challenge follows.</small>':'');
   }
   function draw(focus){
     if(closed)return;
     area.classList.toggle('py-exam',!lab);
     const card=$('.st-card'),showCase=!lab&&page().phase!=='done';
     $('.py-scene').hidden=showCase;card.hidden=!showCase;
     if(showCase){
       const a=R.task(m,page()).card;
       const cells=pump?Array(a.b).fill(a.raw).concat(a.c?['setup +'+a.c]:[]):
         [a.start,'−'+a.b,'Save','+'+a.c,...(a.radio?['−1']:[])];
       card.innerHTML='<small>'+E(a.title)+'</small><div>'+cells.map(x=>'<b>'+E(String(x))+'</b>').join('')+'</div>';
     }
     $('.py-step').textContent=lab?(earned()?'Tests passed':'Python · '+(pump?'Types':'Assignment')):page().phase==='done'?'★ Discovered':'On your own';
     const win=pump?'Your pump passed all four tests. Sprig can convert the text reading before multiplying by the bed count.':'Both counters match across four nurseries. Sprig can track growth between surveys.';
     $('.py-caption').textContent=lab?(notice||(!passed&&current?.ok===false?S.explain(current):passed?win:integrated&&pump?
         'Each bed needs '+p.a+' mL. The sensor sends '+JSON.stringify(raw())+' as text. What will the pump do for '+p.b+(p.b===1?' bed?':' beds?'):prompts[k])):
       (page().phase==='done'?win:'Apply the idea away from the greenhouse. You can use the number pad. A clue or correction leads to a fresh case.');
     $('.py-controls').innerHTML=!lab?challenge():job?button('stop','Stop Python','class="py-stop"'):passed?
       button('case','Try it on your own →','class="py-main"')+button('replay','Replay')+button('edit','Keep experimenting'):circuit();
     report();
     const target=focus&&$('[data-st="'+focus+'"]');
     if(target)(target.disabled?target.parentNode.querySelector('button:enabled'):target)?.focus({preventScroll:true});
   }
   async function run(){
     const controller=new AbortController(),pair=S.inputs(k,p);
     if(!persist())return;
     const {revision}=state();
     if(manual){job=controller;notice='Starting local Python…';draw('stop')}
     try{
       let results;
       if(manual){
         if(!draft.trim())throw Error('Write a program or use the touch controls.');
         results=(await w.PythonRuntime.controller(k,draft,pair,controller.signal)).results;
       }else S.calculate(k,p,pair[0]);
       if(closed||controller.signal.aborted)return;
       const frames=S.measure(k,p,results);
       if(!frames)throw Error('Check your output format and run again.');
       if(!earned()&&!act({type:'station-run',v:2,p,attempt:history().length,revision,results}))return;
       last={p,frames,source:manual?draft:S.code(k,p),manual};
       if(latest()?.frames&&JSON.stringify(latest().frames)===JSON.stringify(frames)&&latest().source===last.source)last=latest();
       current=frames.find(f=>!f.ok)||frames[0];passed=frames.every(f=>f.ok);
       notice=passed?'':(current!==frames[0]?'Another test · '+S.describe(current)+'. ':'')+S.explain(current);
       scene.show(current,true);w.VGFeel?.play(passed?'right':'miss');
     }catch(e){
       if(closed||controller.signal.aborted)return;
       notice='Your last valid measurements are unchanged.';issue(e);
     }finally{
       if(!closed&&!controller.signal.aborted){
         job=null;draw(passed?'case':'run');
         const feedback=$('.py-feedback');
         if(feedback.textContent)feedback.scrollIntoView({block:'nearest'});
         else if(innerWidth<781&&innerHeight>480)$('.py-scene').scrollIntoView({block:'start'});
       }
     }
   }
   area.oninput=e=>{if(e.target.id==='st-source')draft=e.target.value};
   area.onchange=e=>{if(e.target.id==='st-source')persist()};
   area.onsubmit=e=>{
     e.preventDefault();if(lab)return;
     const answers=w.FieldStudio.answers(e.target,R.task(m,page()));
     if(!answers)return;
     if(act({type:'check',answers})){
       w.VGFeel?.play(page().checks.at(-1).passed?'right':'miss');draw();
       if(w.FieldStudio.focusCorrection(area))return;
       $('.py-panel').scrollIntoView({block:'start'});
       $('.py-controls').querySelector('input,button,a')?.focus({preventScroll:true});
     }
   };
   area.onclick=e=>{
     const b=e.target.closest('button');if(!b||b.closest('.py-log')||b.classList.contains('py-edition'))return;
     const t=b.dataset.st;if(job&&t!=='stop'||w.PythonLesson.keypad(b))return;
     issue();
     if(b.dataset.act||t==='practice'){
       const form=$('.fl-form'),prev=form?new FormData(form):null;
       if(act({type:b.dataset.act||t})){
         draw();
         if(prev&&b.dataset.act==='hint')for(const [name,v] of prev)$('[name="'+name+'"]').value=v;
         $('.py-controls').querySelector('input,button')?.focus();
       }return;
     }
     if(!t)return;
     if(integrated&&pump)more=!!$('.mv-more')?.open;
     if(t==='run'){run();return}
     if(t==='stop'){job.abort();job=null;notice='Stopped. Your draft is safe.';draw('run');return}
     if(t==='replay'){scene.show(current,true);$('.py-scene').scrollIntoView({block:'nearest'});return}
     if(t==='case'){lab=false;draw();$('.py-controls').querySelector('input,a,button')?.focus({preventScroll:true});$('.py-panel').scrollIntoView({block:'start'});return}
     if(t==='free'){
       if(!page().assisted&&!page().passed&&!act({type:'consult-lab'}))return;
       lab=true;passed=false;notice='Free play · your discovery record stays safe.';draw('run');return;
     }
     if(t==='hint'){
       help=(help+1)%4;
       if(!earned()&&help>state().help)act({type:'station-help',level:help});
       draw('hint');return;
     }
     if(t==='mode'){
       manual=!manual;
       if(manual&&!draft)draft=S.code(k,p);
       draw('mode');if(manual)$('#st-source').focus();return;
     }
     if(t==='pad')p={...p,pad:!p.pad};
     else if(/^[ab][+-]$/.test(t))p={...p,[t[0]]:p[t[0]]+(t[1]==='+'?1:-1)};
     else if(t!=='edit')p={...p,[t.split('-')[0]]:t.slice(t.indexOf('-')+1)};
     passed=false;current=null;notice='';scene.show(idle());draw(t==='edit'?'run':t);
   };
   w.MiraViews?.draft?.(area,()=>lab?{p,manual,more:!!$('.mv-more')?.open,passed}:null,state=>{
     // Retain unrun touch choices separately. A replay or restore cannot
     // initiate a command or make a supported case independent.
     if(!S.measure(k,state.p))return;
     if(earned()&&!page().assisted&&!page().passed&&!state.passed)return;
     const h=latest(),same=h&&JSON.stringify(h.p)===JSON.stringify(state.p);
     if(state.passed&&!(same&&h.frames.every(f=>f.ok)&&page().phase==='transfer'))return;
     p=state.p;manual=!!state.manual;more=!!state.more;lab=true;
     passed=!!state.passed;
     if(!same){current=null;scene.show(idle())}
     draw();
   });
   draw();
   return ()=>{closed=true;job?.abort();if(!page().prediction||page().station)persist();scene.destroy();area.onclick=area.onchange=area.oninput=area.onsubmit=null};
 }
 w.StationLesson=Object.freeze({mount});
})(window);
