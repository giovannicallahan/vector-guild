/* Evidence adapters for interactive workshops. A saved record contains only
   the player's choices. Every load recomputes the result using the same model. */
(function(w){
 'use strict';
 const get=id=>[w.SprigFacility,w.SprigClimate,w.SprigInstruments,w.SprigMaintenance,w.VectorMission,w.StructureMission,w.SignalMission,w.LiftMission,w.OrbitMission,w.RootMission,w.BondMapMission,w.KinshipMission,w.PixelMission,w.TurningMission,w.ApplicationMission,w.CognitionMission,w.RelayMission,w.TransitMission,w.TraceMission,w.RoverPathMission,w.RecoveryMission,w.AuditMission,w.PairsMission,w.ClimateMission,w.EditionLesson,w.EditionRevision]
   .find(tool=>tool?.accepts(id));
 const titles=['The Last Two Beds','Numbers under glass','The nursery log','Light after sunset',
   'Roof relay','Vent motor','Cloud camera','Storm clock','The tail of the tape','The silent bay','A vote for every tray','Corrections from the ridge',
   'Crossed leads','The quiet shutter','Twin exposures','Two cameras, one sky',
   'Save the filter run','Fit a nursery tray','Catch a stuck feeder','Restore the night log',
   'Hand over the seed cart','Pass the sampler to night shift','Keep the storm radar live','Bring Sprig home','Night shift'];
 function name(m){
   const current=w.EditionLesson?.title?.(m.id);
   if(current)return current;
   if(!m.id.startsWith('U06-P01-')||!get(m.id))return m.title;
   const j=m.id==='U06-P01-PROJECT'?24:(Number(m.id.slice(9,11))-1)*4+(m.id.endsWith('CAP')?3:Number(m.id.slice(-2))-1);
   return titles[j]||m.title;
 }
 function fresh(m){return {phase:'experiment',prediction:{lab:true},lab:[]}}
 function reduce(m,s,e){
   const model=get(m.id);
   if(!model||s.prediction&&!s.lab||!['experiment','film'].includes(s.phase)||!(e.v===1||e.v===2&&model.edition===2)||e.attempt!==(s.lab?.length||0))return s;
   if(!e.record||typeof e.record!=='object'||Array.isArray(e.record)||JSON.stringify(e.record).length>3072)return s;
   // Preserve the original scoring rule when replaying pre-R11 journals.
   // Current runs are stamped by the journal, never by a form field.
   const verdict=model.freshSettings?model.verify(m.id,e.record,{history:s.lab||[],legacy:!e.freshSettings}):model.verify(m.id,e.record);
   if(!verdict)return s;
   return {...s,...fresh(m),...(e.v===2?{labEdition:2}:{}),phase:verdict.ok?'transfer':'experiment',lab:[...(s.lab||[]),e.record]};
 }
 function task(m,s){
   const n=s.caseIndex??s.round,advanced=s.phase==='advanced';
   return get(m.id).task(m.id,n,advanced,s.labEdition||1);
 }
 const summary=(m,s)=>s.lab.map(record=>get(m.id).verify(m.id,record).summary);
 function mount(root,course,m,notify,links){
   const {db}=course,E=w.FieldVisuals.esc,S=w.FieldStudio,R=w.FieldRecords,model=get(m.id);
   const page=()=>db.page(m),playable=()=>['film','experiment'].includes(page().phase);
   const $=sel=>root.querySelector(sel);
   let dispose,releasePractice,free=false,job=null,lastConfig=null;
   root.innerHTML=`<article class="fl py54 expedition" data-field="${m.id}">${links}
     <header class="py-heading"><h1>${E(name(m))}</h1><span class="py-step"></span></header>
     <section class="ex-site"></section><div class="ex-next py-controls"></div>
     <div class="ex-python py-controls" hidden><button type="button" data-ex="python">Run the last test in Python</button>
       <div role="status"></div></div>
     <p class="py-feedback" role="alert"></p></article>`;
   const host=$('.ex-site'),next=$('.ex-next'),area=$('.expedition');
   function act(e){
     const ok=db.act(m,e);notify(db.issue());
     const notice=$('.py-feedback');
     notice.textContent=ok?'':db.issue()||'Change at least one answer before checking again.';
     if(!ok){notice.tabIndex=-1;notice.focus({preventScroll:true});notice.scrollIntoView({block:'center'})}
     return ok;
   }
   function stop(){
     if(job){clearTimeout(job.timer);job.worker.terminate();job=null}
     $('[data-ex=python]').textContent='Run the last test in Python';
   }
   function offer(record){
     stop();lastConfig=record;
     $('.ex-python').hidden=!record||!m.id.startsWith('U06-P01-');
     $('.ex-python div').replaceChildren();
   }
   function execute(){
     const output=$('.ex-python div'),button=$('[data-ex=python]');
     if(job){stop();output.textContent='Stopped. Your last measurements are safe.';return}
     if(!lastConfig||!model.verify(m.id,lastConfig))return;
     const fail=()=>{stop();output.textContent='Local Python is unavailable. You can continue with the visual controller.'};
     try{
       const worker=new Worker('stem/genesis/bench-worker.mjs',{type:'module',name:'Workshop check'});
       job={worker,timer:setTimeout(fail,15000)};button.textContent='Stop Python';
       output.textContent='Checking the first trial of your last run with local Python…';
       worker.onerror=e=>{e.preventDefault();if(job?.worker===worker)fail()};
       worker.onmessage=({data})=>{
         if(job?.worker!==worker)return;
         if(data.ready){clearTimeout(job.timer);job.timer=setTimeout(fail,2400);return}
         stop();
         if(data.error){output.textContent=data.error;return}
         const [inputs,result,detail]=data.parts;
         output.innerHTML='<small>Last run · CPython '+E(data.version)+'</small><p>'+E(inputs)+'</p><pre>'+E(result)+'</pre><p>'+E(detail)+'</p>';
       };
       worker.postMessage({id:m.id,record:lastConfig});
     }catch{fail()}
   }
   function enter(){
     dispose?.();dispose=null;releasePractice?.();releasePractice=null;host.replaceChildren();next.replaceChildren();offer(null);
     const s=page();
     if(playable()||free){
       $('.py-step').textContent=free?'Free play':m.rubric||m.pathway?'1 of 3 · Field test':'1 of 2 · Field test';
       if(model===w.VectorMission)releasePractice=w.GenesisPractice.offer($('.ex-python'),'docking',()=>{});
       offer(s.lab?.at(-1));
       dispose=model.mount(host,m.id,{saved:s.lab||[],free,onRun:record=>{
         offer(record);
         if(free||!playable())return;
         if(!act({type:'expedition',v:model.edition||1,...(model.freshSettings?{freshSettings:1}:{}),record,attempt:page().lab?.length||0}))return false;
         $('[data-earlier]')?.remove();
         if(!playable()){
           $('.py-step').textContent=m.rubric||m.pathway?'1 of 3 · Test passed':'1 of 2 · Test passed';
           w.VGFeel?.play('right');advance();
         }else w.VGFeel?.play('miss');
       }});
       if(free)advance();
     }else assessment(s);
   }
   function advance(){
     const slot=host.querySelector('[data-el-advance]')||next;
     slot.innerHTML=`<button data-ex="case" type="button" class="py-main">${free?'Return to my study':m.rubric||m.pathway?'Prepare my report':'Try an independent case'} →</button>`;
     if(!free){
       const button=slot.firstElementChild;
       button.focus({preventScroll:true});
       button.scrollIntoView({block:'center'});
     }
   }
   function assessment(s){
     const done=s.phase==='done',project=!!(m.rubric||m.pathway),defend=project&&done&&!R.defended(s);
     const label=done?(defend?'Report accepted':m.pathway?'✦ Project defended':project?'★ Scholar · Defense complete':'★ Discovery earned'):
       (s.phase==='advanced'?(project?'Defense':'New challenge'):'On your own');
     $('.py-step').textContent=(done?(m.pathway?(defend?'2 of 3 · ':'3 of 3 · '):''):project?(s.phase==='advanced'?'3 of 3 · ':'2 of 3 · '):s.phase==='advanced'?'':'2 of 2 · ')+label;
     const last=s.checks.at(-1),target=course.next();
     const sealed=m.pathway&&done&&!defend;
     const count=sealed?course.lessons.filter(x=>R.defended(db.page(x))).length:0;
     host.innerHTML=`<div class="py-panel py-controls ex-case"><div class="fl-panel">${done?
       `<h2${sealed?' class="px-seal"':''}>${label}</h2>
        ${sealed?`<p class="px-earned">${E(m.title)} · ${count} of ${course.lessons.length} seals</p>`:''}
        ${m.pathway?`<details class="px-observations"><summary>Workshop observations</summary>
          <p>${E(summary(m,s).at(-1))}</p></details>
          <h3>${defend?'Report':'Defense'} evidence</h3>`:`<p>${E(summary(m,s).at(-1))}</p>`}
        ${R.task(m,last).questions.map(q=>'<p class="fl-good">'+E(q.why)+'</p>').join('')}
        ${m.pathway?(defend?'<p>Defend your reasoning on new evidence to earn the project seal.</p>':'<a class="primary" href="#curriculum">Continue exploring learning paths →</a>'):defend?'<p>Defend your solution on an unfamiliar route to earn the project star.</p>':
        `<a class="primary" href="${target?'#study/'+target.id:'#world/'+m.id.slice(0,7)}">${target?'Continue · '+E(S.title(target.m)):'Return to '+E(course.p.name)} →</a>`}
        <button type="button" data-ex="practice" class="${defend?'py-main':''}">${defend?'Defend my report':'Fresh challenge'}</button>`:S.assessment(m,s)}</div>
       <button type="button" data-ex="free">Free play</button>
       ${!done&&!s.assisted&&!s.passed?'<small>Returning to the lab turns this case into practice. A fresh case follows.</small>':''}</div>`;
     if(!done&&host.querySelector('[data-python-transfer]'))dispose=w.PythonLesson.transfer(host,m,db,notify,()=>{enter();focus()});
   }
   function focus(){
     if(S.focusCorrection?.(area))return;
     const box=$('.ex-case');
     if(!box)return;
     box.setAttribute('tabindex','-1');box.focus({preventScroll:true});box.scrollIntoView({block:'start'});
   }
   area.onsubmit=e=>{
     if(!e.target.matches('[data-form=check]'))return;
     e.preventDefault();
     const answers=S.answers(e.target,R.task(m,page()));
     if(!answers)return;
     if(act({type:'check',answers})){
       w.VGFeel?.play(page().checks.at(-1).passed?'right':'miss');enter();focus();
     }
   };
   area.onclick=e=>{
     const b=e.target.closest('button');if(!b||!area.contains(b)||w.PythonLesson.keypad(b))return;
     const a=b.dataset.ex;
     if(!a&&!b.dataset.act)return;
     if(a==='python'){execute();return}
     if(a==='case'){free=false;enter();focus();return}
     if(a==='free'){
       if(!page().assisted&&!page().passed&&!act({type:'consult-lab'}))return;
       free=true;enter();$('.py-heading').scrollIntoView({block:'nearest'});return;
     }
     const type=b.dataset.act||a,form=$('[data-form=check]'),prior=type==='hint'&&form?new FormData(form):null;
     if(!act({type}))return;
     enter();
     if(prior)for(const [key,value] of prior){
       const input=$('[name="'+key+'"]');
       if(input.type==='radio')$('[name="'+key+'"][value="'+value+'"]').checked=true;
       else input.value=value;
     }
     focus();
   };
   enter();return ()=>{stop();releasePractice?.();dispose?.();area.onclick=area.onsubmit=null};
 }
 w.Expeditions=Object.freeze({get,name,fresh,reduce,task,summary,mount});
})(typeof window==='undefined'?globalThis:window);
