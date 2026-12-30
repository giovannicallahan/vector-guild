/* A compact, fully offline film and 3D library. Opening a film never
   replaces the campaign or its partially entered answer. */
(function(w){
  'use strict';
  // A single narration channel across the welcome, a lesson, an explicitly
  // requested device reader and films. Late callbacks cannot release a newer cue.
  if(!w.MCMiraVoice){
    const key='mathcosmos-mira-voice';
    let value=true;
    try{value=w.localStorage?.getItem(key)!=='false'}catch{}
    const notify=next=>{
      if(value===next)return;
      value=next;
      if(w.CustomEvent)w.dispatchEvent(new w.CustomEvent('mc-mira-voice',{detail:next}));
    };
    w.MCMiraVoice={get:()=>value,set(next){
      if(typeof next!=='boolean')return;
      try{w.localStorage?.setItem(key,String(next))}catch{}
      notify(next);
    }};
    w.addEventListener?.('storage',e=>{if(e.key===key)notify(e.newValue!=='false')});
  }
  let owner=null;
  function stopNarration(){
    const end=owner;owner=null;end?.();
  }
  const approved=r=>w.MCReels?.includes(r)===true||/^[a-f0-9]{64}$/.test(w.MCMiraVerified?.[r?.src]||'');
  // During an update a newer page can be served by an earlier worker. That
  // worker supplies its own embedded voice even when the URL is identical.
  // Verify the actual response once per controller before enabling its sound.
  const heard=new WeakMap();
  async function currentMovie(r,controller,signal){
    const expected=w.MCMiraVerified[r.src];
    if(!heard.has(controller))heard.set(controller,new Set());
    const known=heard.get(controller);
    if(known.has(expected))return true;
    try{
      const reply=await w.fetch(r.src,{signal});
      if(!reply.ok)return false;
      const digest=await w.crypto.subtle.digest('SHA-256',await reply.arrayBuffer());
      const actual=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
      if(actual!==expected||controller!==w.navigator.serviceWorker.controller)return false;
      known.add(expected);
      return true;
    }catch{return false}
  }
  w.MCNarration={
    stop:stopNarration,
    claim(end){if(end!==owner){stopNarration();owner=end}},
    release(end){if(end===owner)owner=null},
    approved
  };
  w.addEventListener?.('pagehide',stopNarration);
  const reels=w.MiraSTEMEnabled&&w.STEMRoutes?w.MCReels?.filter(r=>!w.STEMRoutes.retired(r.realm)):w.MCReels;
  if(!reels?.length)return;
  const themes={
    Space:'orbit transit telescope seasons pulsar comet',
    Math:'triangle shortcut wheel contours binomial thrusters discs dice folds hanoi',
    Science:'freefall splitter harmonics flip helix fault sonar',
    Machines:'gears bridge reach turbine clipping printer rover',
    Everyday:'bakery sailing'
  };
  const groups=Object.fromEntries(Object.entries(themes).flatMap(([g,ids])=>ids.split(' ').map(id=>[id,g])));
  const $=(tag,cls='',text)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!=null)el.textContent=text;
    return el;
  };
  const btn=(text,cls,fn,label)=>{
    const b=$('button',cls,text);b.type='button';b.onclick=fn;
    if(label)b.setAttribute('aria-label',label);
    return b;
  };
  const modelFor=r=>w.MCModels?.get(r.id);
  const realmName=r=>w.VGHacks?.name(r.realm)||groups[r.id];
  const href=({realm,lesson})=>(lesson[0]==='v'?'voyage':'realm')+'.html?realm='+realm+'&mission='+lesson;
  const clock=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
  let active=null;
  function close(){
    if(!active)return false;
    active.finish();return true;
  }
  function back(){
    if(!active)return false;
    active.up();return true;
  }
  function link(id,lesson,onWatch){
    const candidates=reels.filter(r=>r.realm===id&&(!lesson||r.lesson===lesson));
    if(!candidates.length)return null;
    const reel=candidates[0],direct=candidates.length===1;
    const b=btn(direct?'Watch · '+reel.title:'Watch '+candidates.length+' short films',
      'mco-link'+(lesson?' mco-in-lesson':' mc-action'),()=>{
        if(onWatch?.()===false)return;
        open(direct?reel:null,lesson?'lesson':id);
      });
    b.setAttribute('aria-haspopup','dialog');
    b.dataset.reel=reel.id;
    const play=$('span','','▶');play.setAttribute('aria-hidden','true');
    b.prepend(play);
    if(direct)b.append($('small','',reel.seconds+' s'));
    return b;
  }
  function open(first,origin=''){
    if(active)return false;
    const dialog=$('dialog','mco'),header=$('header','mco-head'),body=$('div','mco-body');
    const title=$('h2','','Observatory'),exit=btn('×','mco-exit',close,'Close observatory');
    const prev=btn('‹','mco-up',back,'Back to films');
    const fromMission=origin==='lesson',standalone=!!first;
    const available=origin&&!fromMission?reels.filter(r=>r.realm===origin):reels;
    let stopped=false,dispose=null,detail=null,filter='All',scroll=0,last=null;
    const marks=new Map();
    title.id='mco-title';title.tabIndex=-1;dialog.setAttribute('aria-labelledby',title.id);
    exit.autofocus=true;header.append(prev,title,exit);dialog.append(header,body);document.body.append(dialog);
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.oncancel=e=>{e.preventDefault();back()};
    dialog.onclose=cleanup;
    function cleanup(){
      if(stopped)return;
      stopped=true;dispose?.();dispose=null;
      w.removeEventListener('pagehide',cleanup);
      if(dialog.open)dialog.close();
      dialog.remove();if(active?.finish===cleanup)active=null;
    }
    w.addEventListener('pagehide',cleanup);
    function up(){
      if(detail&&!standalone)library(true);
      else cleanup();
    }
    active={finish:cleanup,up};
    function heading(text,back){
      title.textContent=text;prev.hidden=!back;
      body.replaceChildren();dialog.scrollTop=0;
      if(dialog.open)title.focus({preventScroll:true});
    }
    function library(returning){
      dispose?.();dispose=null;detail=null;
      heading(origin?realmName(available[0])+' · Films':'Observatory',false);
      const root=$('div','mco-library'),nav=$('nav','mco-filters'),grid=$('div','mco-grid'),lead=$('div','mco-intro');
      nav.setAttribute('aria-label','Filter films');
      const label=$('div','mco-eyebrow');
      label.setAttribute('role','status');
      const models=available.filter(modelFor).length;
      lead.append(label,$('p','',models?'Watch Mira, turn the models and test an idea.':'Watch a short demonstration, then try it yourself.'));
      root.append(lead);
      if(!origin)root.append(nav);
      root.append(grid);body.append(root);
      const tabs=['All',...(models?['3D labs']:[]),...Object.keys(themes)];
      function update(){
        const selected=available.filter(r=>filter==='All'||(filter==='3D labs'?!!modelFor(r):groups[r.id]===filter));
        for(const t of nav.children)t.setAttribute('aria-pressed',String(t.textContent===filter));
        grid.replaceChildren();
        label.textContent=selected.length+(filter==='3D labs'?' interactive models':' short films');
        for(const r of selected){
          const choose=()=>{
            scroll=dialog.scrollTop;last=r.id;
            show(r,filter==='3D labs'?'model':'film',true);
          };
          const card=btn('','mco-card',choose),frame=$('div','mco-frame'),poster=$('img');
          card.dataset.film=r.id;
          poster.alt='';poster.width=640;poster.height=360;
          poster.loading=selected.indexOf(r)<6?'eager':'lazy';
          poster.src=r.poster;poster.decoding='async';
          frame.append(poster,$('span','mco-length',filter==='3D labs'?'Rotate':'▶  '+clock(r.seconds)));
          const line=$('div','mco-category',realmName(r));
          if(modelFor(r))line.append($('span','','3D'));
          if(marks.get(r.id))line.append($('span','','✓'));
          card.append(frame,line,$('strong','',r.title));grid.append(card);
        }
      }
      for(const name of tabs)nav.append(btn(name,'',()=>{filter=name;update()}));
      update();
      if(returning){
        dialog.scrollTop=scroll;
        grid.querySelector('[data-film="'+last+'"]')?.focus({preventScroll:true});
      }
    }
    function show(r,mode='film',play=false){
      dispose?.();dispose=null;detail=r;
      heading(r.title,!standalone);
      const main=$('section','mco-view'),meta=$('div','mco-meta'),stage=$('div','mco-main'),
        aside=$('div','mco-side'),tabbar=$('div','mco-tabs');
      meta.append($('span','mco-eyebrow',[...new Set([groups[r.id],realmName(r)])].join('  /  ')));
      const model=modelFor(r);
      if(model){
        for(const [kind,name] of [['film','Film'],['model','3D lab']]){
          const b=btn(name,'',()=>{if(kind!==mode)show(r,kind,kind==='film')});
          b.setAttribute('aria-pressed',String(kind===mode));tabbar.append(b);
        }
        meta.append(tabbar);
      }
      const panel=$('div','mco-split');
      panel.append(stage,aside);main.append(meta,panel);body.append(main);
      if(mode==='model'&&model){
        dispose=w.MCModels.mount(r,stage,aside);
      }else{
        dispose=player(r,stage,play);
        quiz(r,aside,marks);
      }
      const action=$('div','mco-actions');
      if(fromMission)action.append(btn('Return to lesson','mco-go',close));
      else{
        const launch=$('a','mco-go',r.lesson[0]==='q'?'Open lesson  →':'Try the mission  →');
        launch.href=href(r);launch.dataset.musicStart='';
        action.append(launch);
      }
      if(!standalone&&available.length>1){
        const list=available.filter(x=>filter==='All'||(filter==='3D labs'?!!modelFor(x):groups[x.id]===filter));
        if(list.length>1){
          const following=list[(list.indexOf(r)+1)%list.length];
          action.append(btn('Next · '+following.title,'mco-next',()=>{
            last=following.id;show(following,mode==='model'&&modelFor(following)?'model':'film',true);
          }));
        }
      }
      aside.append(action);
      // Keep all calls when a mission is open inside that same mission.
      if(dialog.open)dialog.scrollTop=0;
    }
    if(!standalone)library(false);
    else heading(first.title,false);
    dialog.showModal();
    if(standalone)show(first,'film',true);
    return true;
  }
  function quiz(r,root,marks){
    const spec=w.MCReelQuestions?.[r.id];if(!spec)return;
    const [prompt,choices,correct,why]=spec;
    const section=$('section','mco-check'),options=$('div','mco-options'),note=$('p','mco-note');
    section.append($('div','mco-eyebrow','Your turn'),$('h3','',prompt),options,note);
    note.hidden=true;note.setAttribute('role','status');
    function choose(i){
      const ok=i===correct;
      if(ok)marks.set(r.id,true);
      [...options.children].forEach((b,k)=>{
        b.setAttribute('aria-pressed',String(i===k));
        if(i===k)b.dataset.correct=String(ok);
        else delete b.dataset.correct;
      });
      note.hidden=false;note.dataset.correct=String(ok);
      note.textContent=ok?'Right. '+why:'Take another look. '+why;
    }
    choices.forEach((c,i)=>options.append(btn(c,'',()=>choose(i))));
    if(marks.get(r.id))choose(correct);
    root.append(section);
  }
  function player(r,stage,playNow){
    const video=$('video','mco-video'),screen=$('div','mco-screen'),sub=$('p','mco-sub');
    const time=$('span','mco-time','0:00 / '+clock(r.seconds)),seek=$('input','mco-seek'),bar=$('div','mco-controls');
    let dead=false,cc=true,unavailable=false,index=-1,ducked=false,denied=false,timer,attempt=0;
    const controller=()=>w.navigator?.serviceWorker?.controller;
    const needsCheck=()=>!!controller()&&!!w.MCMiraVerified?.[r.src];
    let matched=w.MCNarration.approved(r)&&!needsCheck(),checking=false,verification;
    let muted=false,captionFrame=0;
    const settings=document.querySelector('#mc-sound');
    const globallyMuted=()=>!w.MCMiraVoice.get()||w.MCField?.volume?.()===0;
    const quiet=()=>!matched||muted||globallyMuted();
    const play=btn('▶ Play','mco-play',toggle);
    const mute=btn('','mco-voice',()=>{
      if(!matched){verify();return}
      if(globallyMuted()){settings?.click();return}
      muted=!muted;video.muted=quiet();update();
    });
    const rate=btn('1×','mco-speed',()=>{
      const speed=video.playbackRate===1?.75:video.playbackRate===.75?.5:1;
      video.playbackRate=speed;rate.textContent=speed+'×';
    });
    const captions=btn('CC','mco-cc',()=>{
      cc=!cc;sub.hidden=!cc;captions.setAttribute('aria-pressed',String(cc));
    },'Show captions');
    rate.title='Playback speed';rate.setAttribute('aria-label','Change playback speed');
    captions.setAttribute('aria-pressed','true');
    const message=$('p','mco-warning');message.hidden=true;message.setAttribute('role','status');
    const transcript=$('details','mco-words'),lines=$('div','mco-lines');
    transcript.append($('summary','','Transcript'),lines);
    r.cues.forEach(([start,text])=>{
      const b=btn('','mco-cue',()=>{if(!unavailable&&jump(start))startPlaying()});
      b.append($('strong','',clock(start)),$('span','',text));lines.append(b);
    });
    seek.type='range';seek.min=0;seek.max=r.seconds;seek.step=.05;seek.value=0;
    seek.setAttribute('aria-label','Film position in seconds');
    seek.oninput=()=>jump(+seek.value);
    const timeline=$('div','mco-line');
    timeline.append(seek,time);bar.append(play,mute,rate,captions);
    video.playsInline=true;video.preload='metadata';video.poster=r.poster;
    video.setAttribute('aria-label',r.title);
    video.volume=w.MCField?.volume?.()??1;
    video.defaultMuted=video.muted=quiet();
    screen.append(video);stage.append(screen,sub,timeline,bar,message,transcript);
    function jump(to){
      if(dead||!Number.isFinite(to))return false;
      try{video.currentTime=Math.max(0,Math.min(r.seconds,to));update();return true}
      catch{fail();return false}
    }
    function stop(){
      ++attempt;clearTimeout(timer);cancelAnimationFrame(captionFrame);captionFrame=0;
      video.pause();w.MCNarration.release(stop);
      if(ducked){ducked=false;w.VGRadio?.duck(false)}
    }
    function update(){
      if(dead)return;
      if(!matched&&!video.muted)video.muted=true;
      const t=Number.isFinite(video.currentTime)?Math.max(0,Math.min(r.seconds,video.currentTime)):0;
      const running=!video.paused&&!video.ended;
      if(!running)w.MCNarration.release(stop);
      const duck=running&&!video.muted;
      if(ducked!==duck){ducked=duck;w.VGRadio?.duck(duck)}
      play.textContent=unavailable?'Retry film':denied&&!video.muted?'Hear Mira':video.ended?'↻ Replay':running?'Ⅱ Pause':'▶ Play';
      const global=matched&&globallyMuted();
      mute.disabled=checking||(global&&!settings);
      mute.textContent=checking?'Checking…':!matched?'Retry voice':global?(settings?'Sound':'Muted'):video.muted?'Unmute':'Mute';
      mute.setAttribute('aria-label',checking?'Checking recording':!matched?'Retry Mira recording':global?
        (settings?'Open sound settings for narration':'Narration muted in settings'):video.muted?'Unmute narration':'Mute narration');
      time.textContent=clock(t)+' / '+clock(r.seconds);
      seek.value=t;
      caption(t);
      if(running&&!captionFrame)captionFrame=requestAnimationFrame(syncCaption);
    }
    // A media timeupdate can arrive a full word late. Poll only the cue
    // boundary while playing. The controls still update on media events.
    function syncCaption(){
      captionFrame=0;
      if(dead||video.paused||video.ended)return;
      caption(video.currentTime);
      captionFrame=requestAnimationFrame(syncCaption);
    }
    function caption(t){
      let next=0;
      while(next+1<r.cues.length&&r.cues[next+1][0]<=t)next++;
      if(index===next)return;
      index=next;
      sub.textContent=r.cues[index][1];
      [...lines.children].forEach((b,i)=>{if(i===index)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
    }
    async function verify(){
      if(checking||dead)return;
      if(!w.MCNarration.approved(r)){unfinished();return}
      checking=mute.disabled=true;update();
      verification=new AbortController();
      const limit=setTimeout(()=>verification?.abort(),10000);
      const ok=!needsCheck()||await currentMovie(r,controller(),verification.signal);
      clearTimeout(limit);verification=null;
      if(dead)return;
      checking=mute.disabled=false;
      matched=ok;
      if(!ok){if(!unavailable)unfinished(true)}
      else{
        video.defaultMuted=quiet();
        preference();
      }
      update();
    }
    function unfinished(stale=false){
      video.muted=true;
      message.hidden=false;
      message.textContent=stale?'This copy of Mira’s recording could not be verified. Close other game tabs and reopen, or watch with captions.':
        'Mira’s recording is unfinished. Watch with captions or read the transcript.';
      transcript.open=true;
    }
    function fail(){
      if(dead||unavailable)return;
      unavailable=true;stop();update();
      message.textContent='This film is unavailable. Retry the film or read the transcript below.';
      message.hidden=false;transcript.open=true;
      for(const el of [rate,seek,...lines.children])el.disabled=true;
    }
    function waiting(){
      clearTimeout(timer);
      if(!dead&&!video.paused&&!unavailable)timer=setTimeout(fail,12000);
    }
    function startPlaying(){
      if(dead||unavailable||document.hidden)return;
      if(video.ended&&!jump(0))return;
      denied=false;
      notice();
      const serial=++attempt;
      w.MCNarration.claim(stop);
      function refused(e){
        if(dead||unavailable||serial!==attempt)return;
        if(e.name==='AbortError'&&video.paused){stop();return}
        if(e.name==='NotAllowedError'||e.name==='SecurityError'){
          stop();denied=true;update();
          message.textContent=video.muted?'Tap Play to begin.':'Tap Hear Mira to begin.';message.hidden=false;
        }else fail();
      }
      try{video.play()?.catch(refused);waiting()}catch(e){refused(e)}
    }
    function toggle(){
      if(dead)return;
      if(unavailable){
        unavailable=false;
        for(const el of [rate,seek,...lines.children])el.disabled=false;
        message.hidden=true;message.textContent='';
        if(!matched&&!checking)verify();
        video.src=r.src;video.load();update();
      }
      if(video.paused||video.ended)startPlaying();
      else{stop();update()}
    }
    function visibility(){if(document.hidden)stop()}
    function notice(){
      if(unavailable||denied)return;
      if(!matched)return;
      message.hidden=!globallyMuted();
      if(message.hidden)message.textContent='';
      if(!message.hidden)message.textContent=!w.MCMiraVoice.get()?
        'Mira is muted. Enable her voice in sound settings.':'Voice volume is zero. Raise it in Sound to hear Mira.';
    }
    function preference(){
      video.volume=w.MCField?.volume?.()??1;
      video.muted=quiet();
      notice();
      update();
    }
    function started(){clearTimeout(timer);if(!dead&&!video.paused){w.MCNarration.claim(stop);notice();update()}}
    video.onclick=toggle;
    for(const name of ['play','pause','ended','timeupdate','seeking','seeked','volumechange'])video.addEventListener(name,update);
    video.addEventListener('playing',started);video.addEventListener('waiting',waiting);
    video.onerror=fail;
    document.addEventListener('visibilitychange',visibility);
    w.addEventListener('mc-mira-voice',preference);
    w.addEventListener('mc-field-mix',preference);
    video.src=r.src;notice();update();
    if(!matched)verify();
    if(playNow)startPlaying();
    return ()=>{
      dead=true;verification?.abort();stop();
      document.removeEventListener('visibilitychange',visibility);
      w.removeEventListener('mc-mira-voice',preference);
      w.removeEventListener('mc-field-mix',preference);
      video.onerror=video.onclick=null;
      video.removeEventListener('playing',started);video.removeEventListener('waiting',waiting);
      for(const name of ['play','pause','ended','timeupdate','seeking','seeked','volumechange'])video.removeEventListener(name,update);
      video.removeAttribute('src');video.load();
    };
  }
  // Inline lessons share the same captions, transcript, replay, pause and
  // audio lifecycle as the Observatory. The host calls dispose on every exit.
  w.MCObservatory={open,link,back,close,isOpen:()=>!!active,mountFilm:player};
})(window);
