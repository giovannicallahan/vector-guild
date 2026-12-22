/* Shared controls for the 30 planet labs. Each open gets a fresh session.
   Keep interactive DOM nodes between frames for keyboard focus and touch capture. */
(function(w){
  'use strict';
  const labs=new Map();
  let active;
  function node(tag,parent,cls,text){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!=null)el.textContent=text;
    if(parent)parent.append(el);
    return el;
  }
  function button(parent,text,action){
    const b=node('button',parent,'',text);
    b.type='button'; b.onclick=action; return b;
  }
  function close(){
    if(!active?.open)return false;
    active.close();return true;
  }
  function open(id,context){
    const lab=labs.get(id);
    if(!lab||active?.open)return false;
    const dialog=active=node('dialog',document.body,'mclab');
    dialog.setAttribute('aria-labelledby','mclab-heading');
    const header=node('header',dialog), title=node('div',header);
    node('small',title,'','Discovery lab');
    node('h2',title,'',lab.title).id='mclab-heading';
    button(header,'Reset',()=>{stop();s=lab.init(context);body.replaceChildren();render();dialog.scrollTop=0});
    const exit=button(header,'×',close);
    exit.setAttribute('aria-label','Close lab');exit.autofocus=true;
    node('p',dialog,'mclab-goal',lab.goal);
    const body=node('div',dialog,'mclab-body');
    let s=lab.init(context),index=0,frame=0,playing=false;
    function stop(){cancelAnimationFrame(frame);playing=false}
    function change(fn){stop();fn();render()}
    // On a small screen feedback may appear below the fold. Move only for
    // explicit choices, never while dragging, typing or animating.
    function choose(button,fn){
      const before=s.i,focused=button===document.activeElement;
      change(fn);
      const advanced=before!==s.i&&(id==='logic'||id==='stats');
      const note=body.querySelector('.mclab-note');
      if(advanced)dialog.scrollTop=0;
      else if(note&&['stats','graph','logic'].includes(id)){
        const end=dialog.getBoundingClientRect().bottom-14;
        const last=body.lastElementChild.getBoundingClientRect().bottom;
        const start=header.getBoundingClientRect().bottom+10;
        const space=note.getBoundingClientRect().top-start;
        if(last>end)dialog.scrollTop+=Math.max(0,Math.min(last-end,space));
      }
      if(focused&&(advanced||!button.isConnected||button.disabled)){
        const target=advanced?body.firstElementChild:note||body.querySelector('button:not(:disabled)');
        if(target){target.tabIndex=-1;target.focus({preventScroll:true})}
      }
    }
    function row(kind,init){
      let el=body.children[index++];
      if(!el||el.dataset.kind!==kind){
        const next=node('div',null,'mclab-'+kind);
        next.dataset.kind=kind;
        if(el)el.replaceWith(next);else body.append(next);
        el=next;init?.(el);
      }
      return el;
    }
    function render(){
      index=0;
      lab.render(s,ui);
      while(body.children.length>index)body.lastChild.remove();
    }
    function numeric(el,key,label,unit,clamp){
      const field=el.field;
      field.setAttribute('aria-label',label+unit);
      if(document.activeElement!==field)field.value=s[key]??'';
      const parse=()=>{
        const v=field.value.trim().replace('−','-').replace(',','.');
        return /^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(v)&&Number.isFinite(+v)?+v:null;
      };
      field.oninput=()=>{if(!clamp)change(()=>{s[key]=parse()})};
      field.onchange=()=>{
        if(clamp&&parse()!==null)change(()=>{s[key]=clamp(parse())});
        field.value=s[key]??'';
      };
      field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();field.blur()}};
      el.caption.textContent=label;el.unit.textContent=unit;
    }
    function makeField(el){
      el.caption=node('span',el);
      el.field=node('input',el);el.field.inputMode='decimal';el.field.autocomplete='off';
      el.field.maxLength=16;el.field.setAttribute('data-no-sign','true');
      el.unit=node('span',el);
    }
    const ui={
      draw(markup,label,drag,gesture='drag'){
        const el=row('graphic',e=>{
          const svg=e.svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('viewBox','0 0 320 168');svg.setAttribute('role','img');e.append(svg);
        });
        const svg=el.svg;
        svg.innerHTML=markup;svg.setAttribute('aria-label',label);
        const tap=gesture==='tap';
        svg.style.touchAction=drag&&!tap?'none':'pan-y pinch-zoom';
        function move(e){
          const matrix=svg.getScreenCTM();
          if(!matrix)return;
          const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
          change(()=>drag(Math.max(0,Math.min(320,p.x)),Math.max(0,Math.min(168,p.y))));
        }
        // A vertical swipe on a network is scrolling, not a failed wire.
        svg.onclick=drag&&tap?move:null;
        svg.onpointerdown=drag&&!tap?e=>{if(e.isPrimary){svg.setPointerCapture(e.pointerId);move(e)}}:null;
        svg.onpointermove=drag&&!tap?e=>{if(svg.hasPointerCapture(e.pointerId))move(e)}:null;
      },
      slider(key,label,min,max,step=1,unit=''){
        const el=row('slider',e=>{
          makeField(e);
          e.less=button(e,'−');e.range=node('input',e);e.range.type='range';
          e.more=button(e,'+');
        });
        function clamp(x){return +Math.max(min,Math.min(max,min+Math.round((x-min)/step)*step)).toFixed(9)}
        const set=x=>change(()=>{s[key]=clamp(x)});
        numeric(el,key,label,unit,clamp);
        el.less.onclick=()=>{if(s[key]>min)set(s[key]-step)};el.more.onclick=()=>{if(s[key]<max)set(s[key]+step)};
        el.less.setAttribute('aria-label','Decrease '+label);el.more.setAttribute('aria-label','Increase '+label);
        el.less.setAttribute('aria-disabled',s[key]<=min);el.more.setAttribute('aria-disabled',s[key]>=max);
        const range=el.range;
        range.setAttribute('aria-label',label);range.min=min;range.max=max;range.step=step;range.value=s[key];
        range.oninput=()=>set(+range.value);
      },
      number(key,label,unit=''){
        const el=row('number',e=>{makeField(e);e.sign=button(e,'±')});
        numeric(el,key,label,unit);
        el.sign.setAttribute('aria-label','Change sign of '+label);
        el.sign.onclick=()=>{
          el.field.focus();
          el.field.value=el.field.value.startsWith('-')?el.field.value.slice(1):'-'+el.field.value;
          el.field.oninput();
        };
      },
      buttons(items){
        const el=row('actions');
        items.forEach(([label,fn,on,disabled],i)=>{
          const b=el.children[i]||button(el);
          b.textContent=label;b.disabled=!!disabled;b.onclick=()=>choose(b,fn);
          if(on==null)b.removeAttribute('aria-pressed');else b.setAttribute('aria-pressed',!!on);
        });
        while(el.children.length>items.length)el.lastChild.remove();
      },
      read(text){row('read').textContent=text},
      note(text,kind=''){
        const el=row('note',e=>e.setAttribute('role','status'));
        el.dataset.tone=kind;if(el.textContent!==text)el.textContent=text;
      },
      animate(label,fn,seconds=1.6){
        const el=row('play',e=>button(e)),b=el.firstChild;
        b.textContent=label;b.setAttribute('aria-disabled',playing);
        b.onclick=()=>{
          if(playing)return;
          const start=performance.now();
          const still=w.VGRadio?.display?.().reduced||w.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
          function tick(now){
            if(!dialog.open)return;
            const t=still?1:Math.min(1,Math.max(0,(now-start)/(1000*seconds)));
            playing=t<1;fn(t);render();
            if(playing)frame=requestAnimationFrame(tick);
          }
          tick(start);
        };
      }
    };
    dialog.onclose=()=>{stop();dialog.remove();if(active===dialog)active=null};
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    render();dialog.showModal();
    return true;
  }
  w.MCDiscovery={add:(id,lab)=>labs.set(id,lab),get:id=>labs.get(id),open,close};
})(window);
