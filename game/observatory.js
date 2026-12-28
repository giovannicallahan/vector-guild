/* A compact, fully offline film and 3D library. Opening a film never
   replaces the campaign or its partially entered answer. */
(function(w){
  'use strict';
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
    let dead=false,cc=true,unavailable=false,index=-1,ducked=false;
    const play=btn('▶ Play','mco-play',toggle);
    const mute=btn('','mco-voice',()=>{video.muted=!video.muted;update()});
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
      const b=btn('','mco-cue',()=>{if(!unavailable){video.currentTime=start;update();startPlaying()}});
      b.append($('strong','',clock(start)),$('span','',text));lines.append(b);
    });
    seek.type='range';seek.min=0;seek.max=r.seconds;seek.step=.05;seek.value=0;
    seek.setAttribute('aria-label','Film position in seconds');
    seek.oninput=()=>{video.currentTime=+seek.value;update()};
    const timeline=$('div','mco-line');
    timeline.append(seek,time);bar.append(play,mute,rate,captions);
    video.playsInline=true;video.preload='metadata';video.poster=r.poster;
    video.setAttribute('aria-label',r.title);video.muted=w.MCMiraVoice?.get()===false;
    screen.append(video);stage.append(screen,sub,timeline,bar,message,transcript);
    function update(){
      if(dead)return;
      const t=Math.min(r.seconds,video.currentTime||0);
      const running=!video.paused&&!video.ended;
      const duck=running&&!video.muted;
      if(ducked!==duck){ducked=duck;w.VGRadio?.duck(duck)}
      play.textContent=video.ended?'↻ Replay':running?'Ⅱ Pause':'▶ Play';
      mute.textContent=video.muted?'Unmute':'Mute';
      mute.setAttribute('aria-label',video.muted?'Unmute narration':'Mute narration');
      time.textContent=clock(t)+' / '+clock(r.seconds);
      seek.value=t;
      let next=0;
      while(next+1<r.cues.length&&r.cues[next+1][0]<=t)next++;
      if(index===next)return;
      index=next;
      sub.textContent=r.cues[index][1];
      [...lines.children].forEach((b,i)=>{if(i===index)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
    }
    function fail(){
      if(dead)return;
      unavailable=true;video.pause();update();
      message.textContent='This film could not play here. Read Mira’s transcript or open the lesson.';
      message.hidden=false;transcript.open=true;
      for(const el of [play,rate,captions,seek,mute,...lines.children])el.disabled=true;
      sub.hidden=true;
    }
    function startPlaying(){
      if(dead||unavailable)return;
      if(video.ended)video.currentTime=0;
      message.hidden=true;
      video.play()?.catch(e=>{
        if(dead||unavailable||e.name==='AbortError')return;
        if(e.name==='NotAllowedError'){message.textContent='Tap Play to begin.';message.hidden=false}
        else fail();
      });
    }
    function toggle(){
      if(video.paused||video.ended)startPlaying();
      else video.pause();
    }
    function visibility(){if(document.hidden)video.pause()}
    video.onclick=toggle;
    for(const name of ['play','pause','ended','timeupdate','seeking','seeked','volumechange'])video.addEventListener(name,update);
    video.onerror=fail;
    document.addEventListener('visibilitychange',visibility);
    video.src=r.src;update();
    if(playNow)startPlaying();
    return ()=>{
      dead=true;document.removeEventListener('visibilitychange',visibility);video.onerror=null;
      video.pause();video.removeAttribute('src');video.load();
      if(ducked)w.VGRadio?.duck(false);
    };
  }
  // Inline lessons share the same captions, transcript, replay, pause and
  // audio lifecycle as the Observatory. The host calls dispose on every exit.
  w.MCObservatory={open,link,back,close,isOpen:()=>!!active,mountFilm:player};
})(window);
