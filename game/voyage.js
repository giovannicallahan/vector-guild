/* Mission map, practice and guided checks for the short planet campaigns.
   Resume, attempts and practice draws follow the traveller's saved game. */
(function (w) {
  'use strict';
  const params=new URLSearchParams(location.search), id=params.get('realm');
  const main=document.querySelector('#content'), header=document.querySelector('#deck');
  const back=document.querySelector('#back'), xp=document.querySelector('#xp');
  const V=w.MCVoyage, routes=w.MCVoyages, worlds=w.VGHacks?.worlds;
  const el=(tag,cls='',text='')=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    node.textContent=text;
    return node;
  };
  if (!V || !worlds || !routes || !w.VGSave || !w.Gen || w.VG_LOAD_FAILED?.length) {
    main.append(el('p','error','The flight console could not load. Reload the page to try again.'));
    return;
  }
  const system=worlds.findIndex(row=>row[3].includes(id));
  if (system<0 || !Object.prototype.hasOwnProperty.call(routes,id)) {
    location.replace(system<0?'index.html':'index.html#planet/'+id);
    return;
  }
  const route=routes[id], radio=w.VGRadio, collection=w.VGCollection;
  const position=worlds[system][3].indexOf(id);
  const appearance=w.MCSectors?.appearance(system,position);
  const art=worlds[appearance?.theme??(system+position*2)%worlds.length][0];
  const planetUrl='index.html#planet/'+id, mapUrl='voyage.html?realm='+id;
  const resume=params.get('resume')==='1';
  const requested=params.get('lesson');
  const direct=/^[1-6]$/.test(requested) && Number(requested)<=route.lessons.length;
  const mission=n=>'v'+(n+1);
  const trails=w.MCStarTrails;
  const routeFor=n=>trails?.match(params.get('trail'),id,mission(n));
  const trailHome=t=>'index.html#trail/'+t.id;
  function stars(t,completed=false){
    const row=el('div','mc-stops'),st=trails.state(t);
    row.setAttribute('role','img');
    row.setAttribute('aria-label',t.title+' · '+st.count+' of '+t.steps.length+' stops completed');
    for(const step of st.steps){
      if(row.childElementCount)row.append(el('i'));
      const star=el('span','',step.done?'✦':'·');
      star.classList.toggle('lit',step.done);
      if(step.realm===id)star.classList.add(completed?'arrived':'here');
      row.append(star);
    }
    return row;
  }
  function slotOf(value){
    if(typeof value!=='string'||!/^v[1-9]\d?$/.test(value))return -1;
    const n=Number(value.slice(1))-1;
    return n<route.lessons.length*3?n:-1;
  }
  function remember(n){
    const meta=w.VGSave.meta(), current=meta.resume;
    if(n<0){
      if(current?.realm!==id)return;
      delete meta.resume;
    } else {
      if(current?.realm===id&&current.mission===mission(n))return;
      meta.resume={realm:id,mission:mission(n)};
    }
    w.VGSave.putMeta(meta);
  }
  const palettes=w.MCSectors?.colours||['#8cdeff','#ffcf92','#ffad89','#82f5c6','#c7adff'];
  document.documentElement.style.setProperty('--accent',palettes[system]);
  radio?.mount(header);
  radio?.arrive?.(worlds[system][0]);
  let mira=null, visual=null;
  let sky=null,plate=null,active=-1,historyReady=false;
  function orientSky(){
    const card=sky?.parentElement;
    if(card&&plate)plate.resize(card.clientWidth,card.clientHeight,'low');
  }
  w.addEventListener?.('resize',orientSky);
  const memory=new Map(),unsavedRetries=new Map();
  function button(label,cls,action) {
    const b=el('button',cls,label);
    b.type='button';
    b.setAttribute('data-music-start','');
    b.onclick=action;
    return b;
  }
  function img(src,cls) {
    const node=el('img',cls);
    node.alt='';
    node.src=src;
    node.draggable=false;
    return node;
  }
  const badge=()=>img('mira.jpg','mira');
  const number=n=>String(n+1).padStart(2,'0');
  const stageName=n=>V.stages[n%3];
  const nextOf=p=>{
    const last=w.VGSave.meta().resume;
    const slot=last?.realm===id?slotOf(last.mission):-1;
    return slot>=0&&!p.has(slot)?slot:Math.max(0,p.next);
  };
  const slotsFor=i=>[3*i,3*i+1,3*i+2];
  const lessonStart=(i,p)=>slotsFor(i).find(n=>!p.has(n))??3*i;
  function heading(kicker,title,p) {
    const card=el('section','orbit'), label=el('div','orbit-copy');
    const h=el('h1',/\S{14}/.test(title)?'long-word':'',title);
    h.tabIndex=-1;
    if(!sky && w.MCSkyfield?.plate){
      sky=el('div','mc-voyage-sky');
      sky.setAttribute('aria-hidden','true');
      plate=w.MCSkyfield.plate(sky,system);
    }
    if(!sky && w.MCDeepSpace) {
      sky=w.MCDeepSpace.build(system,792,308);
      sky.setAttribute('aria-hidden','true');
    }
    if(sky)card.append(sky);
    const meter=el('progress');
    meter.max=p.total;
    meter.value=p.solved.length;
    meter.setAttribute('aria-label',route.name+' missions completed');
    const t=routeFor(active);
    if(t){
      if(radio?.display?.().reduced)card.classList.add('still');
      label.append(el('div','kicker',t.title),h,stars(t));
    }
    else label.append(el('div','kicker',kicker),h,el('div','counts',p.solved.length+' / '+p.total+' missions'),meter);
    const globe=img('orbit/'+art+'.webp','globe');
    if(appearance?.variant)globe.style.filter='hue-rotate('+appearance.variant*137.51+'deg)';
    card.append(globe,label);
    return card;
  }
  function show(kind,progress,...nodes) {
    w.VGReading?.resetZoom?.();
    mira?.destroy();
    mira=null;
    visual?.dispose();
    visual=null;
    const inFlight=active>=0;
    const t=routeFor(active);
    back.href=t?trailHome(t):inFlight?mapUrl:planetUrl;
    back.textContent=t?'‹ Star trail':inFlight?'‹ Mission map':'‹ Back to planet';
    back.onclick=e=>{
      e.preventDefault();
      leave();
    };
    xp.textContent='✦ '+(progress.solved.length*10)+' XP';
    xp.setAttribute('aria-label',route.name+' · '+xp.textContent);
    document.title=route.name+' · '+(inFlight?'Mission '+(active+1):'Mission map')+' · Mira’s Cosmos';
    main.className=kind;
    main.replaceChildren(...nodes);
    orientSky();
    main.querySelector('h1').focus({preventScroll:true});
    w.scrollTo({top:0,behavior:'instant'});
  }
  function briefing(text) {
    const box=el('aside','brief');
    box.append(badge(),el('p','',text));
    return box;
  }
  function map() {
    active=-1;
    const p=V.read(id), done=p.next<0, current=done?-1:nextOf(p);
    const head=heading(worlds[system][1]+' · Mission map',route.name,p);
    const welcome=briefing(done?'All missions complete, traveller. Try a new set of numbers whenever you like.':route.brief);
    const launch=button(done?'Practise with new numbers':p.solved.length||current>0?'Continue mission':'Start mission','primary launch',()=>play(nextOf(p)));
    launch.append(el('span','','→'));
    const list=el('ol','lessons');
    list.setAttribute('aria-label','Choose a lesson and stage');
    route.lessons.forEach((lesson,i)=>{
      const row=el('li','lesson'), slots=slotsFor(i), completed=slots.filter(p.has).length;
      const open=button('','open-lesson',()=>play(lessonStart(i,p)));
      open.setAttribute('aria-label','Open lesson '+(i+1)+' · '+lesson.title+' · '+completed+' of 3');
      open.append(el('span','station',completed===3?'✓':number(i)),el('span','topic',lesson.title),el('span','arrow','›'));
      const phases=el('div','phases');
      for(const n of slots) {
        const solved=p.has(n);
        const b=button((solved?'✓ ':'')+stageName(n),'stage',()=>play(n));
        b.dataset.slot=n;
        b.setAttribute('aria-label',stageName(n)+' · '+lesson.title+(solved?' · completed, practise':''));
        if(solved)b.classList.add('checked');
        if(n===current)b.setAttribute('aria-current','step');
        phases.append(b);
      }
      if(completed===3)row.classList.add('done');
      row.append(open,phases);
      list.append(row);
    });
    const plan=el('div','plan');
    plan.append(el('h2','','Flight plan'),el('span','','6 lessons'));
    show('map',p,head,welcome,launch,plan,list,el('p','goal',route.goal));
  }
  function draw(n,fresh,pending) {
    const key='mc-voyage-roll:'+id+':'+w.VGSave.seed(id)+':'+n;
    // A practice roll must never leak into a restored, unfinished mission.
    // Only carry an unresolved reveal when this page could not save it.
    if(!fresh){
      const roll=Math.max(pending,unsavedRetries.get(n)||0);
      return {task:V.draw(id,n,roll),roll};
    }
    // Retain the in-memory draw if the browser rejected a storage write.
    let previous=Math.max(pending,memory.get(key)??0);
    if(!memory.has(key))try {
      const stored=Number(w.sessionStorage.getItem(key));
      if(Number.isSafeInteger(stored)&&stored>previous&&stored<1e9)previous=stored;
    } catch(e) { /* Session storage is optional in the WebView. */ }
    const roll=V.nextRoll(id,n,previous);
    memory.set(key,roll);
    try { w.sessionStorage.setItem(key,String(roll)); } catch(e) { /* in-memory practice */ }
    return {task:V.draw(id,n,roll),roll};
  }
  function play(n,fromHistory=false) {
    const p=V.read(id), lesson=route.lessons[Math.floor(n/3)], replay=p.has(n);
    if(historyReady && !fromHistory) {
      try {
        history[active<0?'pushState':'replaceState']({realm:id,slot:n},'',mapUrl+'&mission='+mission(n)+(routeFor(n)?'&trail='+routeFor(n).id:''));
      } catch(e) { historyReady=false; }
    }
    active=n;
    const {task,roll}=draw(n,replay,replay?p.practice[mission(n)]||0:p.retry(n));
    if(replay)V.setPractice(id,n,roll);
    else remember(n);
    const head=heading(route.name+' · '+(replay?'Practice':stageName(n)),lesson.title,p);
    const panel=el('form','mission-panel');
    panel.dataset.slot=n;
    panel.dataset.roll=roll;
    panel.noValidate=true;
    const prompt=el('p','prompt'), question=el('span','',task.prompt);
    question.id='question';
    prompt.append(question);
    const givens=V.givens(id,n);
    if(givens){
      const facts=el('small','givens',givens);
      facts.id='givens';
      prompt.append(facts);
    }
    const label=el('label','',task.label), input=el('input'), fields=el('div','answer-grid');
    input.id='answer';
    label.htmlFor=input.id;
    input.type='text';
    input.autocomplete='off';
    input.inputMode='decimal';
    input.setAttribute('data-sign-inline','true');
    input.enterKeyHint='done';
    input.placeholder='Your answer';
    input.setAttribute('aria-describedby',givens?'question givens feedback':'question feedback');
    fields.append(label,input);
    const actions=el('div','modal-actions'), check=el('button','primary','Check');
    check.type='submit';
    check.setAttribute('data-music-start','');
    actions.append(check);
    const feedback=el('div','error');
    feedback.id='feedback';
    feedback.setAttribute('role','alert');
    // Offered after a wrong answer, so nobody is stuck on one set of numbers.
    const reveal=button('See solution','again reveal',()=>{
      if(submitted || !panel.isConnected)return;
      submitted=true;
      input.blur();
      solution(n,task,roll);
    });
    reveal.hidden=true;
    // The question's own picture or 3D model, if it has one.
    const view=w.VoyageVisual?.mount(task);
    panel.append(prompt);
    if(view)panel.append(view.node);
    panel.append(fields,actions,feedback,reveal);
    const guide=el('details','guide'), summary=el('summary');
    summary.append(el('span','','Mira’s method'),el('span','arrow','⌄'));
    const example=lesson.exampleFor?.(task)??lesson.example;
    guide.append(summary,el('p','tip',lesson.tip),el('div','kicker','Worked example'),el('p','example',example));
    guide.open=n%3===0&&!replay;
    let clean=roll===0&&p.eligible(n), submitted=false;
    function assisted(){
      if(!clean||submitted||!panel.isConnected)return;
      clean=false;
      V.assist(id,n);
    }
    const help=()=>{if(n%3!==0)assisted()};
    guide.ontoggle=()=>{if(guide.open)help()};
    input.oninput=()=>{
      feedback.textContent='';
      input.removeAttribute('aria-invalid');
    };
    // Handle Enter before the shared keyboard helper closes the final field.
    input.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing) { e.preventDefault(); check.click(); }
    };
    panel.onsubmit=e=>{
      e.preventDefault();
      if(submitted || !panel.isConnected)return;
      if(guide.open)help();
      if(!V.check(input.value,task.answer)) {
        if(!V.numbers(input.value).length){
          feedback.textContent=input.value.trim()?'Enter a number without units, like 12 or 1.5.':'Enter a number first.';
        } else {
          reveal.hidden=false;
          const kept=clean&&V.read(id).eligible(n)&&collection?.useSecondLook(id,mission(n));
          if(!kept)assisted();
          feedback.textContent=kept?'Second look saved your first-try star. Try again.':
            'Try again, traveller. Check the units or open Mira’s method.';
        }
        input.setAttribute('aria-invalid','true');
        input.focus({preventScroll:true});
        input.select();
        w.VGReading?.fitAnswer?.();
        return;
      }
      submitted=true;
      input.blur();
      const result=V.complete(id,n,clean,w.VGSave,roll);
      if(result.stale){ play(n); return; }
      if(!result.saved) {
        submitted=false;
        feedback.textContent='Correct, but the device could not save progress. Free some storage and check again.';
        return;
      }
      unsavedRetries.delete(n);
      radio?.cue('dock');
      const events=result.award?collection?.settle(undefined,{perks:true,played:true}):null;
      win(n,task,result.award,events);
    };
    const mentor=el('aside','voyage-mentor');
    show('flight',p,head,mentor,panel,guide);
    visual=view;
    // Each lesson spans three stages. Save the spoken introduction for
    // Learn and leave it available on request for the remaining questions.
    mira=w.MCMiraBriefing?.lesson?.(mentor,{
      realm:id,id:'q'+number(Math.floor(n/3)),title:lesson.title,
      autoplay:n%3===0&&!replay&&!fromHistory,
      onListen:help
    });
    if(!mira&&!mentor.childElementCount)mentor.remove();
    const screening=w.MCObservatory?.link(id,mission(n-n%3),()=>{mira?.stop();help()});
    if(screening)mentor.after(screening);
    if(!fromHistory)radio?.cue('launch');
  }
  function solution(n,task,roll) {
    const p=V.read(id), lesson=route.lessons[Math.floor(n/3)];
    // Reserve fresh numbers for unfinished missions before showing the answer.
    // Practice already advances on entry, so never advance it a second time.
    const next=p.has(n)?null:draw(n,true,roll).roll;
    const saved=next===null||V.setRetry(id,n,next);
    if(saved)unsavedRetries.delete(n);else unsavedRetries.set(n,next);
    const head=heading(route.name+' · '+stageName(n),'Here’s how',p);
    const proof=el('section','proof'), title=el('div','result');
    title.append(el('span','',task.label+' · '+task.answer));
    const view=w.VoyageVisual?.mount(task);
    proof.append(el('p','',task.prompt));
    if(view)proof.append(view.node);
    proof.append(title,el('p','',task.solution));
    if(!saved)proof.append(el('p','error','This device couldn’t save the retry. Keep this page open to try the new numbers.'));
    show('win',p,head,proof,button('Try new numbers','primary',()=>play(n)),briefing(lesson.tip));
    visual=view;
  }
  function win(n,task,award,events) {
    const p=V.read(id), done=p.next<0;
    const trail=routeFor(n),itinerary=trail&&trails.state(trail);
    const head=heading(route.name+' · '+stageName(n),itinerary?.complete?'Star trail complete!':done&&award?'Voyage complete!':'Mission solved!',p);
    if(trail){
      head.querySelector('.mc-stops').replaceWith(stars(trail,true));
      if(itinerary.complete)head.classList.add('mc-trail-complete');
    }
    const proof=el('section','proof'), title=el('div','result');
    title.append(el('span','',task.label+' · '+task.answer),el('strong','award',award?'+'+award+' XP':'✓ Practice'));
    proof.append(title,el('p','',task.solution));
    if(events?.length)proof.append(el('p','rewards',collection.describe(events)));
    // Continue along the chosen path before circling back to earlier gaps.
    const next=Array.from({length:p.total},(_,i)=>(n+1+i)%p.total).find(k=>!p.has(k));
    if(award)remember(next??-1);
    const forward=done?button('Back to planet →','primary',()=>location.replace(planetUrl)):
      button('Next mission →','primary',()=>play(next));
    const practice=button('Try new numbers','again',()=>play(n));
    if(trail){
      const dest=itinerary.next;
      const fly=button(dest?'Fly to '+dest.name+'  →':'Explore more trails  →','primary mc-hop',()=>{
        location.replace(dest?.href||'index.html#trails');
      });
      const more=itinerary.steps.filter(s=>!s.done&&s!==dest);
      const scene=w.MCTrailScenes?.create(trail,itinerary);
      const lead=step=>w.MCTrailScenes?.lead(trail,itinerary.steps.indexOf(step))||step.title;
      const message=dest?'Next stop · '+lead(dest):'You lit a star! Find it in the Atlas under My sky.';
      const options=more.map(s=>button(lead(s)+' · '+s.name+' →','again mc-alt',()=>location.replace(s.href)));
      const other=button('Keep exploring '+route.name,'again',map);
      const tail=scene?[scene]:[];
      if(dest)show('win',p,head,proof,fly,...options,...tail,briefing(message),other,practice);
      else {
        const sky=button('Find my star  ✦','again mc-find-star',()=>location.replace('index.html#sky/'+trail.id));
        show('win',p,head,proof,...tail,fly,sky,briefing(message),other,practice);
      }
      return;
    }
    const note=done?'Every mission is checked, traveller. You can revisit any lesson for practice.':
      'Next up · '+stageName(next)+' · '+route.lessons[Math.floor(next/3)].title;
    show('win',p,head,proof,forward,practice,briefing(note));
  }
  function leave() {
    if(w.MCObservatory?.back()||radio?.back())return true;
    if(routeFor(active))location.replace(trailHome(routeFor(active)));
    else if(active<0)location.replace(planetUrl);
    else if(historyReady)history.back();
    else map();
    return true;
  }
  w.VectorGuildBack=leave;
  w.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();leave();}
  });
  w.addEventListener('popstate',e=>{
    const n=e.state?.slot;
    if(Number.isInteger(n)&&n>=0&&n<route.lessons.length*3)play(n,true);
    else map();
  });
  w.addEventListener('pagehide',()=>mira?.stop());
  w.addEventListener('pageshow',e=>{if(e.persisted&&active<0)map();});
  // Settle older, previously unpaid missions at their base rate. Equipped
  // perks only apply to the new solves made while this page is open.
  collection?.settle();
  const selected=slotOf(params.get('mission'));
  let restoring=false;
  try {
    history.scrollRestoration='manual';
    restoring=selected>=0&&history.state?.realm===id&&history.state.slot===selected;
    if(!restoring)history.replaceState({},'',mapUrl);
    historyReady=true;
  } catch(e) { /* Some file viewers do not support history state. */ }
  if(selected>=0)play(selected,restoring);
  else if(direct)play(lessonStart(Number(requested)-1,V.read(id)));
  else if(resume)play(nextOf(V.read(id)));else map();
})(window);
