/* Search the full chart without leaving it. A trail selects existing
   missions, so a bookmark, an exported save and a normal solve agree. */
(function(w){
  'use strict';
  const H=w.VGHacks,groups=H.worlds,Finder=w.VGFinder,trails=w.MCStarTrails;
  const fold=Finder.fold;
  const el=(tag,cls='',text)=>{
    const a=document.createElement(tag);a.className=cls;if(text!=null)a.textContent=text;return a;
  };
  function button(text,cls,fn,label){
    const b=el('button',cls,text);b.type='button';b.onclick=fn;
    if(label)b.setAttribute('aria-label',label);return b;
  }
  function link(href,cls,text){
    const a=el('a',cls,text);a.href=href;a.dataset.musicStart='';return a;
  }
  const names=groups.flatMap(([key,world,desc,ids],i)=>ids.map((id,j)=>{
    const name=H.name(id);
    const {theme,variant}=w.MCSectors.appearance(i,j);
    const title=w.MCDiscovery?.get(id)?.title;
    return {id,name,world,key,title,colour:w.MCSectors.colours[i],art:'orbit/'+groups[theme][0]+'.webp',variant,
      text:fold([name,id,world,key,title,w.MCVoyages[id]?.brief].join(' '))};
  }));
  const byId=new Map(names.map(obj=>[obj.id,obj]));
  const library=Finder.index(w.VG_CATALOG||{},w.VG_REALMS,w.MCVoyages);
  function badge(id,large=false){
    const data=byId.get(id);
    const img=el('img','mcg-orb');
    img.alt='';img.width=img.height=large?74:57;img.loading='lazy';img.decoding='async';
    img.src=data.art;
    if(data.variant)img.style.filter='hue-rotate('+data.variant*137.51+'deg)';
    return img;
  }
  function three(t,state){
    const line=el('div','mcg-line');
    for(const step of state.steps){
      const body=el('span');body.append(badge(step.realm));
      if(step.done)body.append(el('i','','✓'));
      line.append(body);
    }
    line.setAttribute('aria-hidden','true');return line;
  }
  let active;
  function close(){
    if(!active)return false;
    const d=active.dialog;active=null;
    if(d.open)d.close();d.remove();return true;
  }
  function back(){
    if(!active)return false;
    if(active.return)active.return();
    else close();
    return true;
  }
  function open({move,progress,save,trail,star}){
    if(active)return false;
    const dialog=el('dialog','mco mcg'),head=el('header','mco-head'),title=el('h2','','Atlas');
    const exit=button('×','mco-exit',close,'Close atlas'),up=button('‹','mco-up',back,'Back to star trails');
    title.id='mcg-title';title.tabIndex=-1;dialog.setAttribute('aria-labelledby',title.id);
    head.append(up,title,exit);exit.autofocus=true;
    const body=el('div','mco-body'),tabs=el('nav','mcg-tabs'),search=el('div','mcg-search'),input=el('input');
    const list=el('div','mcg-list'),count=el('div','mcg-total'),tools=el('div','mcg-tools');
    const select=el('select'),surprise=button('Surprise me','mcg-random',random);
    search.append(input,select);tabs.setAttribute('aria-label','Atlas sections');
    tools.append(count,surprise);count.setAttribute('role','status');
    input.type='search';input.maxLength=100;input.autocomplete='off';input.spellcheck=false;
    select.setAttribute('aria-label','Filter by universe');
    for(const [id,label] of [['','All universes'],...groups]){
      const o=el('option','',label);o.value=id;select.append(o);
    }
    const session={pick:star};
    let mode=w.MCSkyBook?.locate(star)?'sky':trail?'trails':'planets',planets=[],journeys=[],lessons=[],maxLessons=24,last=null;
    const allTrails=trails.all.filter(t=>t.steps.every(s=>w.MCVoyages[s.realm]?.lessons[s.index]));
    const stats=new Map(names.map(p=>[p.id,progress(p.id)]));
    const resume=save.meta().resume;
    const order=p=>stats.get(p.id).done===stats.get(p.id).total?2:stats.get(p.id).done>0?0:1;
    const travel=id=>{close();move('planet/'+id)};
    input.oninput=select.onchange=()=>{maxLessons=24;refresh()};
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();input.blur();list.querySelector('a,button')?.focus()}};
    for(const [kind,text] of [['planets','Planets'],['trails','Trails'],['lessons','Lessons'],['sky','My sky']]){
      const b=button(text,'',()=>{
        if(mode===kind)return;
        mode=kind;maxLessons=24;refresh();
      });
      b.dataset.section=kind;tabs.append(b);
    }
    function plantCard(data){
      const {id,world,name,colour}=data,p=stats.get(id);
      const n=button('','mcg-planet',()=>travel(id));
      n.dataset.planet=id;n.style.setProperty('--tone',colour);
      const facts=el('div'),shelf=el('div','mcg-top');
      const tag=resume?.realm===id?'Resume':p.total&&p.done===p.total?'✓ Complete':p.done?p.done+' / '+p.total:'';
      shelf.append(el('small','',world),el('small','',tag));
      facts.append(shelf,el('strong','',name));
      if(p.done){
        const meter=el('progress');meter.max=p.total;meter.value=p.done;
        meter.setAttribute('aria-label',name+' mission progress');facts.append(meter);
      }
      n.append(badge(id),facts,el('span','mcg-arrow','›'));
      return n;
    }
    function journeyCard(row){
      const {t,state}=row;
      const card=button('','mcg-route',()=>showTrail(t));
      card.dataset.trail=t.id;
      const detail=el('div','mcg-text');
      detail.append(el('small','',state.complete?'✦ Completed':state.count+' / 3 stops'),el('strong','',t.title));
      card.append(three(t,state),detail,el('span','mcg-arrow','›'));
      return card;
    }
    function lessonCard(item){
      const url=item.lesson?'voyage.html?realm='+item.key+'&lesson='+item.lesson:
        'realm.html?realm='+item.key+'&mission='+item.id;
      const a=link(url,'mcg-lesson');
      const copy=el('span'),p=save.realm(item.key),solved=Array.isArray(p?.solved)?p.solved:[];
      const tick=item.stages?item.stages.every(k=>solved.includes(k)):solved.includes(item.id);
      copy.append(el('small','',item.name+' · '+(item.lesson?item.id:item.id.toUpperCase())),el('strong','',item.topic));
      a.append(copy,el('span','mcg-arrow',tick?'✓':'›'));return a;
    }
    function appendLessons(start){
      list.querySelector('.mcg-more')?.remove();
      const more=lessons.slice(start,maxLessons);
      for(const l of more)list.append(lessonCard(l));
      if(start)list.children[start]?.focus({preventScroll:true});
      if(maxLessons<lessons.length)list.append(button('More lessons','mcg-more',()=>{
        const start=maxLessons;maxLessons+=24;appendLessons(start);
      }));
    }
    function random(){
      if(mode==='trails'){
        const choices=journeys.filter(row=>!row.state.complete);
        showTrail(pick(choices.length?choices:journeys).t);
      }else if(mode==='lessons')lessonCard(pick(lessons)).click();
      else{
        const choices=planets.filter(p=>order(p)<2);
        travel(pick(choices.length?choices:planets).id);
      }
    }
    const pick=choices=>choices[Math.floor(Math.random()*choices.length)];
    function refresh(){
      search.hidden=tools.hidden=mode==='sky';
      for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.section===mode));
      list.dataset.mode=mode;
      if(mode==='sky'){
        list.replaceChildren(w.MCSkyBook.view(save,showTrail,session));
        dialog.scrollTop=0;return;
      }
      const q=fold(input.value),terms=q.split(' ').filter(Boolean),world=select.value;
      const has=text=>terms.every(t=>text.includes(t));
      const fit=id=>!world||byId.get(id)?.key===world;
      const hits=q?Finder.matches(library.entries,q):library.entries;
      const ids=new Set(hits.map(i=>i.key));
      const partial=names.filter(p=>fit(p.id));
      planets=partial.filter(p=>has(p.text)||ids.has(p.id)).sort((a,b)=>{
        if(q)return Number(fold(b.name).includes(q))-Number(fold(a.name).includes(q));
        if(resume?.realm===a.id)return -1;
        if(resume?.realm===b.id)return 1;
        return order(a)-order(b);
      });
      journeys=allTrails.filter(t=>t.steps.some(s=>fit(s.realm))).map(t=>({t,state:trails.state(t,save)}))
        .filter(({t,state})=>has(fold([t.title,t.story,...state.steps.map(s=>s.name+' '+s.title)].join(' '))))
        .sort((a,b)=>Math.sign(b.state.count%3)-Math.sign(a.state.count%3)||Number(a.state.complete)-Number(b.state.complete));
      lessons=hits.filter(l=>fit(l.key));
      const selected=mode==='planets'?planets:mode==='lessons'?lessons:journeys;
      count.textContent=selected.length+' '+(mode==='trails'?'star trail':mode.slice(0,-1))+(selected.length===1?'':'s');
      surprise.disabled=!selected.length;
      const hint={planets:'Find a planet or topic',trails:'Find a star trail',lessons:'Search lessons'}[mode];
      input.placeholder=hint;input.setAttribute('aria-label',hint);
      list.replaceChildren();
      if(!selected.length){
        const empty=el('div','mcg-empty'),reset=button('Show all','',()=>{input.value=select.value='';refresh();input.focus()});
        empty.append(el('p','','No matches here. Try another word or universe.'),reset);
        list.append(empty);
      }else if(mode==='lessons')appendLessons(0);
      else if(mode==='trails')for(const t of journeys)list.append(journeyCard(t));
      else for(const p of planets)list.append(plantCard(p));
      dialog.scrollTop=0;
    }
    function directory(returning){
      active.return=null;title.textContent='Atlas';up.hidden=true;
      body.replaceChildren(tabs,search,tools,list);refresh();
      if(returning&&last){
        dialog.scrollTop=last.scroll;
        (mode==='sky'?list.querySelector('.sb-fly'):list.querySelector('[data-trail="'+last.id+'"]'))?.focus({preventScroll:true});
      }
    }
    function showTrail(t){
      if(!allTrails.includes(t))return;
      const state=trails.state(t,save);
      last={id:t.id,scroll:dialog.scrollTop};
      active.return=()=>directory(true);
      up.setAttribute('aria-label',mode==='sky'?'Back to my sky':'Back to star trails');
      up.hidden=false;title.textContent='Star trail';
      const intro=el('div','mcg-trip'),stops=el('ol','mcg-stops'),wrap=el('div','mcg-detail');
      intro.append(el('span','mco-eyebrow',state.complete?'✦ Route complete':state.count+' / 3 stops'),el('h3','',t.title),el('p','',t.story));
      for(const [i,s] of state.steps.entries()){
        const li=el('li'),a=link(s.href,'mcg-stop'),copy=el('span');
        copy.append(el('small','',(i+1)+' · '+s.name),el('strong','',w.MCTrailScenes?.lead(t,i)||s.title));
        a.append(badge(s.realm,true),copy,el('span','mcg-arrow',s.done?'✓':'›'));
        li.classList.toggle('done',s.done);
        if(state.next===s)li.classList.add('next');
        li.append(a);stops.append(li);
      }
      const dest=state.next||state.steps[0];
      const control=link(dest.href,'mco-go',state.complete?'Fly again  →':state.count?'Continue to '+dest.name+'  →':'Start trail  →');
      const tip=el('p','mcg-tip','Each stop is a real mission. Stars follow your saved progress, even if you solved a stop on another trip.');
      const scene=w.MCTrailScenes?.create(t,state);
      wrap.append(intro);
      if(scene)wrap.append(scene);
      wrap.append(stops,control);
      const address=w.MCSkyBook?.locate(t.id);
      if(address){
        const text=(state.complete?'✦ '+address.name+' lit':'See '+address.name)+' in '+address.title;
        wrap.append(button(text,'mcg-address',()=>{
          mode='sky';session.pick=t.id;directory(false);
          list.querySelector('.sb-select')?.focus({preventScroll:true});
        }));
      }
      wrap.append(tip);
      body.replaceChildren(wrap);
      dialog.scrollTop=0;title.focus({preventScroll:true});
    }
    dialog.append(head,body);document.body.append(dialog);
    active={dialog,return:null};
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.oncancel=e=>{e.preventDefault();back()};
    dialog.onclose=()=>{if(active?.dialog===dialog)close()};
    directory(false);dialog.showModal();
    if(trail&&trail!==true)showTrail(trails.get(trail));
    return true;
  }
  w.MCAtlasGuide={open,close,back,isOpen:()=>!!active};
})(window);
