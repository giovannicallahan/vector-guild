/* Map coordinates are CSS pixels. Keep one projection for the camera,
   accessible controls and the canvas fallback, even in a WebView. */
(function(root){
  'use strict';
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const center=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  const initial=spots=>({spots,zoom:1,dx:0,dy:0});
  function project({zoom,dx,dy},{x,y},w,h){
    return {x:w/2+dx+(x-w/2)*zoom,y:h/2+dy+(y-h/2)*zoom};
  }
  // Hold the same point under the moving midpoint. At the edges, allow
  // some travel past the original field, even at the overview scale.
  function frame(view,from,to,factor,w,h){
    const zoom=clamp(view.zoom*factor,1,3),ratio=zoom/view.zoom;
    const pan=(start,end,offset,size)=>{
      const limit=size*(zoom/2-.28);
      const v=end-size/2-(start-size/2-offset)*ratio;
      return Math.abs(v)<.01?0:clamp(v,-limit,limit);
    };
    return {zoom,spots:view.spots,dx:pan(from.x,to.x,view.dx,w),dy:pan(from.y,to.y,view.dy,h)};
  }
  function move(view,i,delta,{w,h,insets,heights}){
    const p=view.spots[i],edge=Math.min(p.hit/2,p.d*.4+10);
    const q={...p,x:clamp(p.x+delta.x/view.zoom,insets.left+edge,w-insets.right-edge),
      y:clamp(p.y+delta.y/view.zoom,insets.top+p.half,h-insets.bottom-p.half-heights[i])};
    // Leave enough room to grab either core and read the names.
    const blocked=view.spots.some((s,j)=>{
      if(j===i)return false;
      const above=q.y<s.y;
      const height=(p.d+s.d)*.3+heights[above?i:j];
      const width=Math.min((p.hit+s.hit)*.47,(p.d+s.d)*.4+24);
      return Math.abs(q.x-s.x)<width&&Math.abs(q.y-s.y)<height;
    });
    if(blocked)return null;
    const spots=view.spots.slice();spots[i]=q;
    return {...view,spots};
  }

  function mount(map,buttons,enabled,change,memory){
    const doc=map.ownerDocument,controls=doc.createElement('div');
    controls.className='mcs-view-controls';controls.hidden=true;
    controls.setAttribute('role','group');controls.setAttribute('aria-label','Map view');
    controls.innerHTML='<button type="button" data-quiet class="mcs-zoom-out" aria-label="Zoom out">−</button>'+
      '<button type="button" data-quiet class="mcs-reset" aria-label="Reset map"><span aria-hidden="true">↺</span> Reset <b></b></button>'+
      '<button type="button" data-quiet class="mcs-zoom-in" aria-label="Zoom in">+</button>';
    map.appendChild(controls);
    const hint=doc.createElement('span');
    hint.className='mcs-hint';hint.setAttribute('aria-hidden','true');
    hint.textContent='Drag a galaxy  ·  Pinch to zoom';
    hint.hidden=!!memory.explored;
    map.appendChild(hint);
    const [out,home,plus]=controls.querySelectorAll('button');
    const level=home.querySelector('b');
    map.setAttribute('aria-description','Drag a galaxy to move it. Drag space to pan. Pinch or use plus and minus to zoom. Press 0 to reset.');
    const points=new Map(),off=[];
    function listen(el,type,handler,options){
      el.addEventListener(type,handler,options);
      off.push(()=>el.removeEventListener(type,handler,options));
    }
    let base,view,box,origin,dragging=false,blockTap=false;
    function update(next){
      view=next;
      const adjusted=view.spots!==base||view.zoom!==1||view.dx!==0||view.dy!==0;
      map.dataset.zoom=String(+view.zoom.toFixed(4));
      map.toggleAttribute('data-adjusted',adjusted);
      controls.hidden=!adjusted;
      if(adjusted&&!memory.explored){hint.hidden=true;memory.explored=true}
      const label=+view.zoom.toFixed(2)+'×';
      if(level.textContent!==label)level.textContent=label;
      out.disabled=view.zoom<=1;plus.disabled=view.zoom>=3;
      // A rearranged galaxy belongs to the map. Magnification and pan
      // belong only to this visit, even when the next visit fits exactly.
      memory.spots=view.spots===base?null:view.spots;
      change(view,box);
    }
    function stop(){
      if(points.size)blockTap=true;
      points.clear();origin=null;dragging=false;
      map.removeAttribute('data-moving');
    }
    function reset(){
      stop();
      if(!view||controls.hidden)return false;
      const focused=controls.contains(doc.activeElement);
      update(initial(base));
      if(focused)buttons[0].focus({preventScroll:true});
      return true;
    }
    function resize(spots,metrics){
      stop();
      base=spots;box=metrics;
      // A font or layout refresh can repeat the same geometry mid-gesture.
      // Rotation changes the layout and starts a fresh camera.
      const key=JSON.stringify(spots);
      const match=key===memory.key;
      memory.key=key;
      const layout=match&&memory.spots||base;
      update(match&&view?{...view,spots:layout}:initial(layout));
    }
    function rebase(i=-1){
      const [a,b]=points.values();
      origin={view,i,at:b?center(a,b):a,span:b?Math.max(distance(a,b),8):0};
    }
    const position=e=>({x:e.clientX-box.left,y:e.clientY-box.top});
    function down(e){
      if(!view||!enabled()||e.button!==0||e.target.closest('.mcs-skip,.mcs-view-controls'))return;
      const target=e.target.closest('.mcs-planet')||map;
      points.set(e.pointerId,position(e));
      if(points.size===1){
        // Browsers expand touch targets into nearby gaps. Preserve assisted
        // taps, but a drag beginning in a gap should move the whole sky.
        const r=target.getBoundingClientRect();
        const inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
        blockTap=false;rebase(inside?buttons.indexOf(target):-1);
      }
      else{dragging=blockTap=true;rebase()}
      // Capture on the original button, preserving its native tap and
      // keyboard behavior while fingers can stray past the hit area.
      target.setPointerCapture?.(e.pointerId);
    }
    function track(e){
      if(!points.has(e.pointerId))return;
      if(!enabled())return stop();
      points.set(e.pointerId,position(e));
      const [a,b]=points.values(),at=b?center(a,b):a;
      if(!dragging&&distance(at,origin.at)<7)return;
      dragging=blockTap=true;
      map.setAttribute('data-moving','');
      const delta={x:at.x-origin.at.x,y:at.y-origin.at.y};
      const next=origin.i>=0?move(origin.view,origin.i,delta,box):
        frame(origin.view,origin.at,at,b?distance(a,b)/origin.span:1,box.w,box.h);
      if(next)update(next);
    }
    function end(e){
      if(!points.has(e.pointerId))return;
      if(e.type==='pointerup')track(e);
      else blockTap=true;
      points.delete(e.pointerId);
      if(points.size)rebase();
      else{origin=null;dragging=false;map.removeAttribute('data-moving')}
    }
    function suppress(e){
      // Runs before the radio's document listener. A real new pointerdown
      // always clears suppression, and keyboard/assistive clicks have detail 0.
      if(blockTap&&e.detail&&map.contains(e.target)&&!e.target.closest('.mcs-view-controls,.mcs-skip')){
        e.preventDefault();e.stopImmediatePropagation();
      }
    }
    function zoom(factor,at={x:box.w/2,y:box.h/2}){
      if(enabled()&&!points.size)update(frame(view,at,at,factor,box.w,box.h));
    }
    function key(e){
      if(!view||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||!enabled()||
        e.target.closest?.('dialog,input,textarea,select,[contenteditable]'))return;
      if(e.key==='+'||e.key==='=')zoom(1.25);
      else if(e.key==='-')zoom(.8);
      else if(e.key==='0')reset();
      else return;
      e.preventDefault();
    }
    function reveal(e){
      const i=buttons.indexOf(e.target);
      if(!view||i<0||points.size||!enabled()||controls.hidden||!e.target.matches(':focus-visible'))return;
      const {w,h,insets}=box,p=project(view,view.spots[i],w,h);
      if(e.target.hasAttribute('data-clipped')||p.x<52||p.x>w-52||p.y<insets.top||p.y>h-insets.bottom-48)
        update(frame(view,p,{x:w/2,y:h/2},1,w,h));
    }
    listen(map,'pointerdown',down);
    listen(map,'pointermove',track);
    for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(map,event,end);
    listen(root,'blur',stop);
    listen(root,'pageshow',e=>{
      if(e.persisted&&view){stop();update(initial(view.spots))}
    });
    listen(root,'click',suppress,true);
    listen(root,'keydown',key);
    listen(map,'focusin',reveal);
    listen(map,'wheel',e=>{
      if(!view||!enabled()||!e.deltaY)return;
      e.preventDefault();
      const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?box.h:1);
      zoom(Math.exp(clamp(-delta*(e.ctrlKey ? .009 : .002),-.5,.5)),position(e));
    },{passive:false});
    out.onclick=()=>zoom(.8);plus.onclick=()=>zoom(1.25);home.onclick=reset;
    return {resize,stop,reset,get spots(){return view?.spots},
      destroy(){stop();off.forEach(remove=>remove());controls.remove();hint.remove()}};
  }
  root.MCAtlasView={mount,project};
  if(typeof module!=='undefined'&&module.exports)module.exports={initial,project,frame,move};
})(typeof window==='undefined'?globalThis:window);
