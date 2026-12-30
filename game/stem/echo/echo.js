/* Afterlight • use the time delay of reflected light to predict an unseen ring.
   A detached observation log never grants a grade, unlock, star or course seal. */
(function(w,d){
 'use strict';
 const E=w.GenesisEcho,N=w.EchoNotebook;
 const fmt=n=>String(Math.round(n*100)/100);
 const unit=n=>fmt(n)+' light-day'+(n===1?'':'s');
 function fitAdvice(model,measured){
   if(Math.abs(model-measured)<1e-7)return {action:'The radii match. Check the fit.'};
   // Use another observation for the example, never the live depth.
   return model<measured?
     {action:'The model ring is too small. Increase the depth.',from:3,to:15,change:'grows'}:
     {action:'The model ring is too large. Decrease the depth.',from:15,to:3,change:'shrinks'};
 }
 const button=(k,s,cls='')=>'<button type="button" data-echo="'+k+'" class="'+cls+'">'+s+'</button>';
 const award='<svg width="54" height="54" viewBox="0 0 54 54" fill="none" aria-hidden="true"><circle cx="27" cy="27" r="20" stroke="#aabfda" stroke-dasharray="1.4 2.6"/><circle cx="27" cy="27" r="14" stroke="#8cead9" stroke-width="1.3"/><path d="M27 11Q27 27 43 27Q27 27 27 43Q27 27 11 27Q27 27 27 11" fill="#fff6d9"/><circle cx="45" cy="18" r="3" fill="#ffd17c"/></svg>';
 function exposure(s,epoch){
   return {epoch,depth:s.f.depth,extent:s.f.span,seed:s.f.seed};
 }
 const postcardHref=row=>'#echo/postcard-'+row.index+'-'+row.day;
 const resumeLabel=s=>'Resume '+s.f.name+' · Day '+s.epoch;
 // Date selection on a saved exposure is local to this view. Neither the
 // renderer nor the replay/export controls need the live notebook's writers.
 function postcard(result){
   const {index,f,day}=result;
   let epoch=day;
   return {
     status:'',
     snapshot:()=>({index,f,result,epoch,done:true,trials:[result]}),
     observe(t){
       if(t!==f.day&&t!==day)return false;
       epoch=t;return true;
     }
   };
 }
 function thumbnail(parent,s){
   const panel=parent.querySelector('.mv-highlight');
   const art=panel?.querySelector('.mv-art');
   if(!art||!panel.querySelector('.mv-return[href^="#echo"]'))return;
   // Show a saved card's final exposure, but never preview a forecast's answer.
   // Copy one frame and immediately release the renderer and its listeners.
   let sample;
   try{
     const image=d.createElement('canvas');
     image.width=640;image.height=400;image.className='el-postcard';
     sample=w.GenesisScattering.mount(d.createElement('div'),{width:image.width,height:image.height,seed:s.f.seed});
     sample.set(exposure(s,s.result?.day??s.epoch));
     image.getContext('2d').drawImage(sample.canvas,0,0);
     art.classList.add('el-preview');art.replaceChildren(image);
   }catch{ /* Preserve the Journal's default art if a preview is unavailable. */ }
   finally{sample?.dispose()}
 }
 function invite(parent,storage,journal){
   if(!parent||!E||!w.GenesisScattering)return;
   const s=N.open(storage).snapshot();
   if(journal&&!s.trials.length)return;
   function link(row){
     const card=d.createElement('a');
     card.className='el-invite';card.href=row?postcardHref(row):'#echo';
     const note=row?row.field+' · Day '+row.day+' · '+unit(row.actual):
       s.trials.length?resumeLabel(s):'Catch a light echo with Mira';
     card.innerHTML=award+'<span><small>'+(row?'Field postcard':s.trials.length?'Observation in progress':'Optional discovery')+
       '</small><strong>Afterlight</strong><span>'+note+'</span></span><span aria-hidden="true">→</span>';
     return card;
   }
   if(journal){
     const totals=parent.querySelector('.mv-totals');
     if(!s.archive.length)totals.before(link());
     else if(!s.done&&!parent.querySelector('.mv-return[href="#echo"]')){
       const resume=d.createElement('a');
       resume.href='#echo';resume.className='el-resume';
       resume.textContent='Afterlight · '+resumeLabel(s)+' →';totals.before(resume);
     }
     for(const row of s.archive.slice().reverse())totals.before(link(row));
     thumbnail(parent,s);
   }else {
     const position=parent.querySelector('.cu-continue')||parent.querySelector('.mv-intro');
     if(position)position.after(link(s.done?s.result:null));
   }
 }
 function mount(root,storage){
   if(!E||!w.GenesisScattering){
     root.innerHTML='<h1>Afterlight</h1><p>This optional scene needs the local Genesis build.</p><a href="#menu">Return to the planet list</a>';return;
   }
   const active=N.open(storage),hash=w.location.hash;
   const current=hash.startsWith('#echo/postcard-')?active.snapshot():null;
   const saved=current?.archive.find(row=>postcardHref(row)===hash);
   if(current&&!saved){
     root.innerHTML='<h1>Afterlight</h1><p>This postcard is unavailable in this notebook.</p>'+
       '<a href="#notebook">Field Journal</a> · <a href="#echo">Resume Afterlight</a>';return;
   }
   const book=saved?postcard(saved):active,canAdvance=saved&&current.done&&current.index===saved.index;
   const query=s=>root.querySelector(s),media=w.matchMedia('(prefers-reduced-motion: reduce)');
   const sounds=Object.fromEntries((w.MCFieldCredits||[]).map(r=>[r.id,r.path]));
   const room=w.GenesisRoom?.create({level:()=>w.MCField?.effects()??0,reflection:.08,delay:.019});
   const play=(id,x)=>{if(sounds[id])room?.play(sounds[id],x,id==='lock'?.12:.14)};
   let scene,field=-1,stop=0,finish;
   root.innerHTML=`<article class="el-page">
    <header class="el-head"><div><a href="#menu" class="el-back">‹ Planet list</a>
      <h1>Afterlight</h1></div><div class="el-target"></div></header>
    <div class="el-space">
     <section class="el-camera" aria-label="Simulated telescope">
      <div class="el-stage" role="img">
       <div class="el-stars"></div>
       <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <path class="el-ruler" vector-effect="non-scaling-stroke"/>
        <g class="el-overlay">
         <circle cx="50" cy="50" class="el-rim" stroke-dasharray="7 2" stroke-dashoffset="1" vector-effect="non-scaling-stroke"/>
         <circle cx="50" cy="50" class="el-fit" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>
        </g>
       </svg>
       <div class="el-epoch"></div>
       <div class="el-mark"></div>
      </div>
      <div class="el-sensor"></div><div class="el-reading" role="status" aria-atomic="true"></div>
      <div class="el-strip"></div>
     </section>
     <section class="el-tools" aria-labelledby="echo-instruction"><div class="el-step"></div>
      <div class="el-reply" role="status" aria-live="polite"></div>
      <div class="el-action"></div><p class="el-notice" role="status"></p>
     </section>
    </div>
    <div class="el-more">
     <details class="el-theory"><summary>Why does the ring move?</summary>
      <p>The dust is still. You see the central flash first. Light that travels out to dust and then to you arrives later. Farther from the center, the detour is longer.</p>
      <svg viewBox="0 0 324 128" role="img" aria-label="Light travels diagonally from the star to a grain, then toward you. That route is longer than the straight route.">
        <path stroke="#9bb3d0" stroke-dasharray="4 5" d="M24 94H306M165 14V114"/>
        <path stroke="#87f0dc" fill="none" stroke-width="2" d="M24 94 L165 31 H306 M298 26l8 5-8 5"/>
        <circle fill="#ffe0a9" cx="24" cy="94" r="6"/><circle fill="white" cx="165" cy="31" r="4"/>
        <g fill="#e3eeff" font-size="13"><text x="5" y="118">Star</text><text x="144" y="14">Dust</text>
        <text x="173" y="68">Radius</text><text x="242" y="22">To you</text><text x="62" y="112">Depth</text><text x="245" y="85">Direct ray</text></g>
      </svg>
      <p>For a distant observer and a flat dust sheet, measure depth toward you from the star. A light-day is the distance light travels in one day.</p>
      <p class="el-math">radius² = day² + 2 × day × depth</p>
      <p>The pattern can appear to move faster than light. Each grain lights up in its own place. No grain travels around the ring.</p>
      <p>All dates begin when the direct flash arrives. This is a simulation. Colors and brightness show structure and are not calibrated telescope data.</p>
     </details>
     <details class="el-history"><summary>Observation log</summary><div></div></details>
    </div>
   </article>`;
   const stars=query('.el-stars'),stage=query('.el-stage'),overlay=query('.el-overlay'),ruler=query('.el-ruler');
   let correction=false;
   function announce(text,fit=false,example=''){
     correction=fit;
     const reply=query('.el-reply');
     if(!example){reply.textContent=text;return}
     const detail=d.createElement('span');
     detail.className='el-example';detail.textContent=example;
     reply.replaceChildren(text,detail);
   }
   function clearCorrection(){if(correction)announce('')}
   // Announce a changed physical reading without resizing the control panel.
   function readout(text){query('.el-reading').textContent=text}
   // Prefer the whole panel. If it won't fit, keep the outcome above the dock.
   function reveal(target,top,focus){
     if(!target)return;
     const dock=d.querySelector('.mira-dock');
     const edge=Math.min(w.innerHeight,dock?.getBoundingClientRect().top??w.innerHeight);
     const offset=top?Math.min(0,Math.floor(top.getBoundingClientRect().top-8)):0;
     let dy=Math.max(offset,Math.ceil(target.getBoundingClientRect().bottom-edge+8));
     // A large-text example can be taller than the available space by itself.
     if(focus)dy=Math.min(dy,Math.floor(focus.getBoundingClientRect().top-8));
     if(dy)w.scrollBy({top:dy,behavior:'instant'});
   }
   function reframe(){
     const active=d.activeElement;
     if(!query('.el-page').contains(active))return;
     const dial=active.closest('.el-dial');
     if(dial)reveal(query('[data-echo=check]'),dial,active);
     else if(active.matches('[data-echo=hint]'))reveal(query('.el-reply'),query('.el-dial'),active);
     else reveal(active,active);
   }
   function revealCheck(){
     const check=query('[data-echo=check]');
     // Changing dates should leave the ring in sight on short screens.
     if(check&&check.getBoundingClientRect().bottom-stage.getBoundingClientRect().top<w.innerHeight)
       reveal(check);
   }
   function refreshSound(){room?.refresh()}
   function cancel(){
     w.cancelAnimationFrame(stop);stop=0;finish=null;
   }
   function settle(){finish?.()}
   function visibility(){if(d.hidden){room?.hush();settle()}}
   d.addEventListener('visibilitychange',visibility);w.addEventListener('mc-field-mix',refreshSound);
   media.addEventListener?.('change',settle);
   function draw(start){
     const s=book.snapshot(),{f,index,result,epoch,setting,done}=s;
     const moving=start!==undefined;
     const r=E.radius(epoch,f.depth),predicted=index?(result?.entry??setting):E.radius(epoch,setting);
     const show=!done&&(!index||!result||epoch===f.end);
     const x=50+100*r/f.span;
     scene.set(exposure(s,start??epoch));
     for(const ring of overlay.children)ring.setAttribute('r',100*predicted/f.span);
     overlay.style.opacity=show&&!moving?1:0;
     ruler.setAttribute('d',moving?'':`M50 48V52M50 50H${x}M${x} 48V52`);
     query('.el-epoch').textContent='Day '+(start??epoch);
     query('.el-mark').textContent=moving?'Sweeping to day '+epoch:done?(book.status?'Session postcard':'Postcard saved'):index&&!result?'New target':'Telescope';
     const radius=unit(r);
     const movingOut=show&&predicted>f.span*.5;
     stage.setAttribute('aria-label',moving?`${f.name}, sweeping to day ${epoch}.`:`${f.name}, day ${epoch}. Bright ring radius ${radius}. ${show?'Dashed overlay radius '+unit(predicted):''}`);
     query('.el-sensor').innerHTML='<div><span>'+(moving?'Target':'Measured')+' · Day '+epoch+'</span><strong>'+radius+'</strong></div>'+
       '<div><span>'+(show?(index?'Forecast · day '+f.end+(movingOut?' · off scale':''):moving?'Model at target':'Model · Day '+epoch):'Dust depth')+'</span><strong>'+unit(show?predicted:f.depth)+'</strong></div>';
     if(query('#el-dial')){
       const description=moving?' depth, target day '+epoch:' depth';
       query('#el-dial').value=setting;query('#el-dial').setAttribute('aria-valuetext',index?unit(setting)+' forecast':unit(setting)+description+', model radius '+unit(predicted)+(moving?', target radius ':', measured radius ')+radius);
       query('.el-setting').textContent=unit(setting);
       // A short screen can lose the telescope while the dial is in view.
       // Compare only the observed day and the player's own prediction.
       query('.el-pair').innerHTML='<span>Radius <br>in light-days</span>'+
         '<span>'+(moving?'Target':'Measured')+'<br>Day '+epoch+' · <strong>'+fmt(r)+'</strong></span>'+
         '<span>'+(index?'Forecast':'Model')+'<br>Day '+(index?f.end:epoch)+' · <strong>'+fmt(predicted)+'</strong></span>';
       query('[data-echo=down]').disabled=setting===0;query('[data-echo=up]').disabled=setting===24;
     }
     for(const node of root.querySelectorAll('[data-day]'))node.setAttribute('aria-pressed',String(+node.dataset.day===epoch));
     const notice=query('.el-notice');
     if(notice.textContent!==book.status)notice.textContent=book.status;
   }
   function sweep(start,millis,reply=''){
     cancel();readout('');
     const s=book.snapshot(),end=s.epoch;
     let t0,last;
     const complete=finish=()=>{
       cancel();draw();
       if(reply){announce(reply);reveal(query('.el-primary'))}
       else readout('Day '+end+'. Measured radius '+unit(E.radius(end,s.f.depth))+'.');
     };
     if(media.matches||d.hidden||start===end){complete();return}
     draw(start);
     const frame=t=>{
       if(finish!==complete)return;
       t0??=t;
       const u=Math.min(1,(t-t0)/millis);
       if(u===1){complete();return}
       const at=start+(end-start)*(.5-.5*Math.cos(u*Math.PI));
       query('.el-epoch').textContent='Day '+fmt(at);
       scene.set({...exposure(s,at),frameMs:last?t-last:0});last=t;
       stop=w.requestAnimationFrame(frame);
     };
     stop=w.requestAnimationFrame(frame);
   }
   function hint(){
     const {index,f,epoch,setting}=book.snapshot(),measured=E.radius(epoch,f.depth);
     query('.el-theory').open=true;
     if(index){
       announce(`On day ${f.day}, radius is ${fmt(measured)}. Subtract ${f.day}² from ${fmt(measured)}² and divide by ${2*f.day} to find depth. Use that same depth on day ${f.end}.`);
     }else{
       // The dial or date may have changed since the last recorded comparison.
       const model=E.radius(epoch,setting),{action,from,to,change}=fitAdvice(model,measured);
       const example=change?`Day 2 example · If depth goes from ${from} to ${unit(to)}, the radius ${change} from ${fmt(E.radius(2,from))} to ${unit(E.radius(2,to))}.`:'';
       announce(`Day ${epoch} · Model ${fmt(model)}, measured ${unit(measured)}.\n${action}`,true,example);
     }
     const method=query('[data-echo=hint]');
     method.focus({preventScroll:true});
     reframe();
   }
   function render(focus=false,motion){
     cancel();
     const s=book.snapshot(),{index,f,result,done}=s;
     if(index!==field){
       scene?.dispose();field=index;
       scene=w.GenesisScattering.mount(stars,{seed:f.seed,pixelLimit:760000});
     }
     const fixed=result?.correct||index&&result;
     const firstView=!index&&!fixed;
     const recorded=index&&!result?[f.day]:[f.day,f.end];
     query('.el-target').innerHTML='<span>Field '+f.number+'</span><strong>'+f.name+'</strong>';
     query('.el-strip').innerHTML=recorded.map(t=>'<button type="button" data-day="'+t+'">Day '+t+'</button>').join('')+
       button('replay','Replay light','el-replay');
     const startR=E.radius(f.day,f.depth);
     let heading,body,reply='',actions='';
     if(saved){
       heading=f.name+' · Day '+saved.day;
       body=`On day ${f.day} the ring measured ${unit(saved.measured)}. Your forecast of ${unit(saved.entry)} matched the day ${saved.day} radius of ${unit(saved.actual)}.`;
       actions=(canAdvance?'':'<a class="el-primary" href="#echo">'+resumeLabel(current)+'</a>')+
         button('photo','Save a picture',canAdvance?'el-primary':'')+'<a href="#notebook">Field Journal →</a>'+
         (canAdvance?button('again','Another star'):'');
     }else if(done){
       heading='You caught its light.';
       body=`You predicted the ring around ${f.name}. Its light took two paths. ${book.status?'Keep this view open or save a picture before leaving.':'Your postcard keeps both dates together in the Field Journal.'}`;
       actions=button('photo','Save a picture','el-primary')+(book.status?'':'<a href="#notebook">Field Journal →</a>')+button('again','Another star');
     }else if(!index&&result?.correct){
       heading='The same dust, days apart';
       body='The dust stayed 12 light-days in front of the star. The ring grew from 5 to 9 light-days as different grains lit up.';
       actions=button('next','Find a new echo →','el-primary');
     }else if(index&&result){
       const diff=result.entry-result.actual;
       heading=result.correct?'Right on the ring':diff>0?'Your forecast went wide':'Your forecast fell short';
       body=`You predicted ${unit(result.entry)}. On day ${f.end} the radius was ${unit(result.actual)}. Day ${f.day} gave a depth of ${fmt(f.depth)} because (${fmt(startR)}² − ${f.day}²) ÷ ${2*f.day} = ${fmt(f.depth)}.`;
       reply=`Day ${f.end} gives √(${f.end}² + 2 × ${f.end} × ${f.depth}) = ${unit(result.actual)}.`+(result.correct?'':' Keep the depth fixed as time changes.');
       actions=result.correct?button('send',book.status?'Make a temporary postcard':'Send a postcard to the Journal','el-primary'):button('next','Try a different star →','el-primary');
     }else if(index){
       heading=`Where will the ring be on day ${f.end}?`;
       body=`${s.repeat?'Repeat observation.':'New star, new dust.'} On day ${f.day} the radius is ${unit(startR)}. Find the depth, then forecast the next radius. The dashed circle is your prediction.`;
       actions=button('check','Reveal day '+f.end,'el-primary')+button('hint','Show the method');
     }else{
       heading='Find the hidden sheet of dust';
       body='Depth is the distance from the star toward us. Fit the dashed circle to the glow of reflected light.';
       if(result&&result.entry===s.setting&&result.day===s.epoch)
         reply=fitAdvice(result.model,result.actual).action;
       actions=button('check','Check the fit','el-primary')+button('hint','Show the method');
     }
     const input=fixed?'':`<div class="el-dial" role="group" aria-label="${index?'Predicted radius':'Dust depth'}" tabindex="-1">
       <div class="el-pair" aria-hidden="true"></div>
       <label for="el-dial">${index?'Predicted radius':'Dust depth'} <strong class="el-setting"></strong></label>
       <div><button aria-label="Decrease by one light-day" type="button" data-echo="down">−</button>
       <input type="range" id="el-dial" min="0" max="24" step="1" value="${s.setting}">
       <button aria-label="Increase by one light-day" type="button" data-echo="up">+</button></div>
      </div>`;
     query('.el-tools').classList.toggle('el-compact',!!firstView);
     query('.el-step').innerHTML=`<div class="el-kicker">${done?'From Mira · Field postcard':index?(s.repeat?'Repeat observation':'Independent observation'):'From Mira · The first flash'}</div>
       <h2 id="echo-instruction" tabindex="-1">${heading}</h2><p>${body}</p>${input}`;
     const group=query('.el-action'),feedback=query('.el-reply');
     group.innerHTML=actions;
     // Keep the submit action next to the dial when hints or a correction appear.
     if(fixed)group.before(feedback);else group.after(feedback);
     readout('');
     query('.el-history summary').textContent='Observation log · '+s.trials.length;
     const mask=s.repeat&&!result;
     query('.el-history').hidden=mask;
     query('.el-history div').innerHTML=mask?'':(s.trials.length?'<ol>'+s.trials.slice().reverse().map(t=>`<li><b>${t.field} · Day ${t.day} · ${t.correct?'Matched':'Revise'}</b><br>${t.index?'Predicted radius':'Depth'} ${unit(t.entry)}. Model ring ${unit(t.model)}, measured ${unit(t.actual)}.</li>`).join('')+'</ol>':'<p>Your first comparison will appear here.</p>');
     if(motion){announce('');sweep(motion.start,motion.ms,reply)}
     else{announce(reply,firstView&&!!reply);draw()}
     if(focus){
       const target=query(firstView&&result?'.el-dial':'#echo-instruction');
       target.focus({preventScroll:true});
       if(firstView&&result)reveal(feedback,query('.el-tools'),target);
       else if(fixed)reveal(query('.el-primary'),stage);
       else if(stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'start',behavior:'instant'});
     }
   }
   function picture(){
     const s=book.snapshot();if(!s.done)return;
     const holder=d.createElement('div');const image=d.createElement('canvas');
     image.width=1920;image.height=1200;const context=image.getContext('2d');
     const sample=w.GenesisScattering.mount(holder,{width:1920,height:1200,seed:s.f.seed});
     try{
       sample.set(exposure(s,s.f.end));context.drawImage(sample.canvas,0,0);
       const grad=context.createLinearGradient(0,820,0,1200);grad.addColorStop(0,'#03071700');grad.addColorStop(1,'#030717f7');
       context.fillStyle=grad;context.fillRect(0,820,1920,380);
       context.fillStyle='#9aefdf';context.font='bold 26px sans-serif';context.fillText('MIRA’S COSMOS    /    AFTERLIGHT    /    SIMULATION',75,970);
       context.font='bold 80px sans-serif';context.fillStyle='white';context.fillText(s.f.name,72,1062);
       context.font='34px sans-serif';context.fillText(`Day ${s.f.day}    ${unit(s.result.measured)}      /      Day ${s.f.end}    ${unit(s.result.actual)}      /      My forecast    ${unit(s.result.entry)}`,76,1138);
       const link=d.createElement('a');link.download='Afterlight-'+s.f.name+'.png';link.href=image.toDataURL('image/png');link.click();
       announce(book.status?'Picture prepared. Save this picture before leaving.':'Picture prepared. Your observation stays in the Journal.');
     }catch{announce(book.status?'Picture export is unavailable. Keep this view open.':'Picture export is unavailable here. Your observation is in the Journal.')}
     finally{sample.dispose()}
   }
   function handle(e){
     const b=e.target.closest('button');if(!b||!root.contains(b))return;
     const action=b.dataset.echo,s=book.snapshot();
     if(!action&&!b.dataset.day)return;
     if(b.dataset.day){
       const day=Number(b.dataset.day);
       if(book.observe(day)){
         if(day!==s.epoch)clearCorrection();
         play('switch',day===s.f.day?-.48:.48);sweep(s.epoch,620);revealCheck();
       }
       return;
     }
     if(action==='replay'){
       play('open',-.15);
       if(media.matches){
         const f=s.f;
         const compare=s.index&&!s.result?[0,f.day]:[f.day,f.end];
         announce(compare.map(day=>'Day '+day+' · '+unit(E.radius(day,f.depth))).join(' → ')+'. Light reaches us along a longer path.');
         if(saved)reveal(query('.el-reply'),query('.el-strip'));else revealCheck();
       }else sweep(0,3100);
       return;
     }
     if(action==='photo'){picture();return}
     if(saved){
       // Only an explicitly requested new star can advance a completed run.
       if(action==='again'&&canAdvance){
         if(active.act('again')&&!active.status)w.location.hash='#echo';
         else announce(active.status||'Reload to resume your observation.');
       }
       return;
     }
     if(action==='hint'){hint();return}
     if(action==='up'||action==='down'){
       revise(s.setting+(action==='up'?1:-1));readout(query('#el-dial').getAttribute('aria-valuetext'));return;
     }
     if(!['check','next','send','again'].includes(action))return;
     const a=book.act(action==='check'?s.setting:action);
     if(!a){announce('This observation is already recorded.');return}
     if(!a.index&&a.result?.correct)book.observe(a.f.end);
     play(action==='send'?'card':a.result?'lock':'switch',action==='send'?.51:-.25);
     if(action==='check'&&(a.index||a.result?.correct))render(true,{start:s.epoch,ms:1450});
     else if(action==='next'||action==='again')render(true,{start:0,ms:880});
     else render(true);
   }
   function revise(value){
     cancel();clearCorrection();book.tune(value);draw();
     reveal(query('[data-echo=check]'),query('.el-dial'),query('#el-dial'));
   }
   function tune(e){if(e.target.id==='el-dial')revise(+e.target.value)}
   root.addEventListener('click',handle);if(!saved)root.addEventListener('input',tune);
   w.addEventListener('resize',reframe);
   render(false,book.snapshot().trials.length?null:{start:0,ms:1900});
   return ()=>{
     cancel();scene.dispose();room?.dispose();
     root.removeEventListener('click',handle);root.removeEventListener('input',tune);
     w.removeEventListener('resize',reframe);
     d.removeEventListener('visibilitychange',visibility);media.removeEventListener?.('change',settle);w.removeEventListener('mc-field-mix',refreshSound);
   };
 }
 w.MiraEcho=Object.freeze({invite,mount,postcardHref,resumeLabel});
})(window,document);
