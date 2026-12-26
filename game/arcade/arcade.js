/* Arcade clears are collectible route stamps. They never buy anything,
   change the current lesson, count as a solved mission, or modify XP. */
(function(w){
  'use strict';
  const games=[
    ['gates','MCGates','Gate Shift','Pick a flight path to hit the exact speed.','Speed · Number sense','#84f1e5','space'],
    ['lander','MCLander','Soft Landing','Burn the engines at just the right altitude.','Motion · Gravity','#a9caff','math'],
    ['hoops','MCPossession','Final Possession','Plan the last few shots to tie or win by one.','Strategy · Sums','#ffca8f','science']
  ];
  const levels=6;
  function stamps(save,id){
    const list=save?.meta?.().arcade?.[id];
    return Array.isArray(list)?Array.from(new Set(list.filter(i=>Number.isInteger(i)&&i>=1&&i<=levels))).sort((a,b)=>a-b):[];
  }
  function record(save,id,level){
    if(!games.some(g=>g[0]===id)||!(Number.isInteger(level)&&level>=1&&level<=levels))return false;
    const list=stamps(save,id);if(list.includes(level))return false;
    list.push(level);list.sort((a,b)=>a-b);
    const meta=save.meta(),old=meta.arcade;
    meta.arcade={...(old&&typeof old==='object'&&!Array.isArray(old)?old:{}),[id]:list};
    return save.putMeta(meta)?true:null;
  }
  function el(tag,cls,text){
    const node=document.createElement(tag);node.className=cls;
    if(text!=null)node.textContent=text;
    return node;
  }
  function button(cls,txt,label,fn){
    const b=el('button',cls,txt);b.type='button';
    if(label)b.setAttribute('aria-label',label);
    b.onclick=fn;return b;
  }
  function artwork(id){
    const art=el('span','mca-poster');
    art.setAttribute('aria-hidden','true');
    if(id==='gates'){
      const ship=el('img','mca-ship');ship.alt='';ship.src='orbit/surveyor.webp';ship.draggable=false;
      art.append(el('i','mca-ring'),ship);
    }else if(id==='lander'){
      const moon=el('img','mca-orb');moon.src='orbit/puzzles.webp';moon.alt='';moon.draggable=false;
      art.append(moon);
      art.insertAdjacentHTML('beforeend','<svg viewBox="0 0 150 120" fill="none"><path d="M74 90l8 29 7-29" fill="#9df1ff"/><path stroke="#d2e1fa" stroke-width="4" d="M70 74 55 99H45m48-25 15 25h10M82 41V20"/><path fill="#9bb0d0" d="m65 70-6 10 11 9h24l12-10-8-9z"/><path fill="#e1a357" d="m70 81 21 0 5 13H65z"/><path fill="#e9edf1" d="M69 39 57 58l6 14h37l6-14-12-19z"/><path fill="#364665" d="M68 50h26l5 10-6 4H69l-5-4z"/><circle cx="82" cy="20" r="3.5" fill="#fdae7a"/></svg>');
    }else{
      art.innerHTML='<svg viewBox="0 0 150 120" fill="none" stroke="#ffeabf" stroke-width="2.5"><path d="M13 90Q60 -21 147 46" stroke-dasharray="2 7"/><g transform="translate(82 67) rotate(29)" stroke="#592e31" stroke-width="3"><circle r="38" fill="#ffaf62"/><path d="M-38 0h76M0-38v76M-25-29Q-4 0-25 29M25-29Q4 0 25 29"/><path d="M-37-4a38 38 0 0 0 75 4Q0 40-37-4" fill="#b653354f" stroke="none"/></g></svg>';
    }
    return art;
  }
  let active;
  function close(){
    if(!active)return false;
    const a=active;active=null;a.dispose();a.dialog.close();a.dialog.remove();
    if(a.before?.isConnected)a.before.focus({preventScroll:true});
    return true;
  }
  function back(){
    if(!active)return false;
    if(active.parent){if(!active.play?.back?.())active.parent();return true}
    return close();
  }
  function open(save){
    if(active||!save)return false;
    const dialog=el('dialog','mca'),bar=el('header','mca-bar'),title=el('h2','','Arcade');
    const up=button('mca-nav','‹','Back to arcade',back),x=button('mca-nav','×','Close arcade',close);
    const hud=el('span','mca-score'),area=el('div','mca-play'),status=el('p','mca-status');
    const available=games.filter(([,module])=>w[module]?.mount);
    title.tabIndex=-1;title.id='mca-heading';status.setAttribute('role','status');
    dialog.setAttribute('aria-labelledby',title.id);dialog.setAttribute('aria-modal','true');
    bar.append(up,title,hud,x);dialog.append(bar,area,status);
    const before=document.activeElement;
    const a=active={dialog,before,dispose(){a.play?.destroy?.();a.play=null}};
    function reset(){
      dialog.scrollTop=0;title.focus({preventScroll:true});
      status.textContent='';status.hidden=true;
    }
    function total(){
      const n=available.reduce((sum,[id])=>sum+stamps(save,id).length,0);
      hud.textContent='✦ '+n+' / '+available.length*levels;
      hud.setAttribute('aria-label',n+' of '+available.length*levels+' stages cleared');
    }
    function gallery(id){
      a.dispose();a.parent=null;
      title.textContent='Arcade';up.hidden=true;area.replaceChildren();
      total();
      const menu=el('div','mca-menu');
      let previous;
      for(const game of available){
        const [key,,name,goal,subject,tint,background]=game;
        const n=stamps(save,key).length;
        const card=button('mca-card','',name+'. '+goal+' '+n+' of '+levels+' stages cleared.',()=>play(game));
        card.style.setProperty('--mca-tint',tint);
        card.style.setProperty('--mca-sky','url("../orbit/sky-'+background+'.webp")');
        card.dataset.game=key;card.dataset.musicStart='';
        const text=el('span','mca-copy');
        text.append(el('span','mca-tag',subject),el('strong','',name),el('span','mca-goal',goal));
        const marks=el('span','mca-strip');
        const done=stamps(save,key);
        for(let i=1;i<=levels;i++)marks.append(el('i',done.includes(i)?'lit':''));
        marks.append(el('span','',n+' / '+levels));text.append(marks);
        card.append(artwork(key),text,el('span','mca-arrow','›'));menu.append(card);
        if(key===id)previous=card;
      }
      menu.append(el('p','mca-note','Take your time. Rewind a turn or try a new route. Your campaign stays right where you left it.'));
      area.append(menu);reset();previous?.focus({preventScroll:true});
    }
    function play([key,module,name]){
      if(active!==a)return;
      const host=el('div','mca-host');
      area.replaceChildren(host);up.hidden=false;title.textContent=name;
      const exit=()=>{if(active===a)gallery(key)};
      a.parent=exit;
      const award=stage=>{
        if(active!==a||!host.isConnected)return false;
        const added=record(save,key,stage);total();
        if(added===null){status.hidden=false;status.textContent='Storage is full or unavailable. This stage is saved for this session only.'}
        return added===true;
      };
      reset();
      a.play=w[module].mount(host,{save,exit,award,completed:()=>stamps(save,key),
        settings:()=>w.VGRadio?.display?.()||{reduced:!!w.matchMedia?.('(prefers-reduced-motion: reduce)').matches,detail:'auto'},
        cue:(...args)=>w.VGRadio?.cue?.(...args)});
    }
    dialog.oncancel=e=>{e.preventDefault();back()};
    dialog.onclose=()=>{if(active===a)close()};
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    document.body.append(dialog);gallery();dialog.showModal();reset();return true;
  }
  const api={open,back,close,isOpen:()=>!!active,record,stamps};
  w.MCArcade=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='object'?window:globalThis);
