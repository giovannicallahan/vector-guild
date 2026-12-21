/* The home system and the individual universes share one flight controller.
   All positions are CSS pixels in the map, independent of the device pixel ratio. */
(function (root) {
  'use strict';
  const artSize={math:.88,chance:.57,science:.88,proof:.68,quantum:.65};
  const extent={math:.55,chance:.82,science:.55,proof:.66,quantum:.71};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const radians=Math.PI/180;
  const mix=(a,b,t)=>a+(b-a)*t;
  function bounds(width,home,count) {
    const cols=home ? 0 : Math.max(1,Math.min(count,width>=900?4:width>=565?3:2));
    const unit=home ? Math.min(width,515) : Math.min(width/cols,245);
    const label=home ? Math.min(.376*width,230) : Math.min(unit*.915,width/cols-12);
    return {cols,unit,label};
  }

  // Two projected orbits share a focus. Opposite worlds sit on opposite
  // ends of each major axis, so their names can face the reader at all times.
  function atlas(w,u,heights) {
    const y=Math.round(.638*u),x=w/2;
    const planets=[
      [x,y,.344],
      [x+w*.233,y-u*.452,.233],
      [x-w*.29,y-u*.328,.216],
      [x-w*.233,y+u*.452,.233],
      [x+w*.29,y+u*.328,.219]
    ];
    const spots=planets.map(([x,y,size])=>({x,y,d:u*size}));
    const h=Math.max(...spots.map((p,i)=>p.y+p.d/2+heights[i]))+30;
    return {spots,h,park:{x:w*.287,y:u*.119}};
  }

  // In the long maps, allow for actual font size and wrapping before placing
  // the following orbit. Reserve the first cove on the left for the ship.
  function system(w,cols,u,heights,arts) {
    const spots=[],arcs=[];
    let top=cols===2?14:45;
    const sizes=[.668,.542,.552,.638,.576,.615,.634,.514,.581];
    const park={x:cols===2?w*.232:Math.min(92,w*.11),y:cols===2?u*.286:44};
    for(let i=0;i<arts.length;i+=cols){
      const n=Math.min(cols,arts.length-i),row=i/cols;
      if(n===1&&cols===2)top+=u*.26+14;
      const points=[];
      let end=top;
      for(let j=0;j<n;j++){
        const k=i+j;
        const col=cols===2?1-j:j;
        const lean=Math.sin(row*1.67+j*.79)*.037;
        const x=n===1?w*.5:w*(col+.5)/n+u*lean;
        const stagger=cols===2 ? (j===0?0:u*(.38+.07*Math.cos(row)))
          : u*(.155+.146*Math.cos(row+2.49*j));
        const d=Math.min(u*sizes[k%sizes.length],(Math.min(x,w-x)-8)/extent[arts[k]]);
        const y=top+stagger+d/2;
        end=Math.max(end,y+d/2+heights[k]+16);
        const p={x,y,d};
        spots.push(p);points.push(p);
      }
      arcs.push(points);
      // The next right-hand planet can rise beside the lower left label.
      top=cols===2 ? Math.max(end-u*.26,spots[i].y+spots[i].d/2+heights[i]+30) : end+12;
    }
    const h=Math.max(0,...spots.map((p,i)=>p.y+p.d/2+heights[i]))+32;
    return {spots,h,park,arcs};
  }

  function paths(w,layout) {
    const {spots,arcs,h}=layout;
    let svg='';
    if(!arcs){
      const c=spots[0];
      for(const i of [1,2]){
        const dx=spots[i].x-c.x,dy=spots[i].y-c.y,r=Math.hypot(dx,dy);
        const a=Math.atan2(dy,dx)/radians;
        const ry=Math.min(r*.62,c.y*.59);
        svg+=`<g transform="translate(${c.x} ${c.y}) rotate(${a})">
          <ellipse rx="${r}" ry="${ry}"/>
          <ellipse rx="${r+7}" ry="${ry+6}" stroke-opacity=".24"/>
          <circle cx="${r*.5}" cy="${-ry*.866}" r="2.1"/>
          <circle cx="${-r*.5}" cy="${ry*.866}" r="1.4"/>
        </g>`;
      }
    }else{
      arcs.forEach((row,i)=>{
        const points=row.slice().sort((a,b)=>a.x-b.x);
        const first=points[0],last=points[points.length-1];
        const bulge=(i%2?-1:1)*Math.min(54,w*.115);
        let line=`M-24 ${first.y+bulge} Q${first.x*.52} ${first.y} ${first.x} ${first.y}`;
        for(let k=1;k<points.length;k++){
          const p=points[k-1],q=points[k],dx=(q.x-p.x)*.4;
          line+=`C${p.x+dx} ${p.y} ${q.x-dx} ${q.y} ${q.x} ${q.y}`;
        }
        line+=`Q${(w+last.x)/2} ${last.y} ${w+24} ${last.y-bulge}`;
        svg+=`<path d="${line}"/><path d="${line}" transform="translate(0,6)" stroke-opacity=".26"/>`;
      });
    }
    let stars='';
    for(let i=1;i<Math.min(220,w*h/2800);i++){
      const x=w*((i*i*19+i*524)%1103)/1103,y=h*((i*i*61+i*399)%991)/991;
      stars+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i%6?.78:1.3}"/>`;
    }
    return `<g class="mcs-arcs">${svg}</g><g class="mcs-glints">${stars}</g>`;
  }

  function mount(host,{nodes,index=-1,select}) {
    const doc=host.ownerDocument;
    const home=index===-1&&nodes.length===5;
    const create=(tag,cls,parent)=>{
      const el=doc.createElement(tag);el.className=cls;parent.appendChild(el);return el;
    };
    const map=create('div','mc-system',host);
    map.setAttribute('role','group');
    map.setAttribute('aria-label',home?'Choose a universe':'Choose a planet');
    const sky=create('div','mcs-sky',map);
    sky.setAttribute('aria-hidden','true');
    sky.innerHTML='<svg class="mcs-chart"></svg>';
    const chart=sky.firstElementChild;
    const counts=Object.create(null);
    const arts=nodes.map(n=>Object.prototype.hasOwnProperty.call(artSize,n.art)?n.art:'math');
    const targets=nodes.map((node,i)=>{
      const art=arts[i],repeat=counts[art]||0;
      counts[art]=repeat+1;
      const p=clamp(Number(node.progress)||0,0,1);
      const button=create('button','mcs-planet',map);
      button.type='button';
      button.dataset.planet=node.id;
      button.setAttribute('aria-label',node.title+(p===1?', complete':p?`, ${Math.min(99,Math.max(1,Math.round(p*100)))}% complete`:''));
      const globe=create('span','mcs-globe',button);
      globe.setAttribute('aria-hidden','true');
      const body=create('img','mcs-body',globe);
      body.src=`orbit/${art}.webp`;
      body.alt='';body.draggable=false;
      body.style.width=(100/artSize[art])+'%';
      globe.style.setProperty('--mcs-phase',-i*1.23+'s');
      if(repeat){
        const angle=repeat*137.51;
        body.style.filter=`hue-rotate(${angle}deg) saturate(${repeat%2?.82:1.21})`;
        body.style.transform='translate(-50%,-50%) rotate('+(repeat%2?17:-13)+'deg)';
      }
      if(!home&&i%4===2)create('i','mcs-moon',globe);
      if(p){
        const ring=create('span','mcs-meter',globe);
        ring.style.setProperty('--mcs-done',p+'turn');
        if(p===1)ring.classList.add('mcs-complete');
      }
      const name=create('span','mcs-name',button);
      name.textContent=node.title;
      return {button,name};
    });
    const overlay=create('div','mcs-route',map);
    overlay.setAttribute('aria-hidden','true');
    overlay.innerHTML='<svg><path class="mcs-course"/><path class="mcs-wake" pathLength="1" stroke-dasharray="1"/></svg>';
    const course=overlay.querySelector('.mcs-course'),wake=overlay.querySelector('.mcs-wake');
    const ship=create('div','mcs-ship',overlay);
    ship.innerHTML='<div class="mcs-vehicle"><span></span><img alt="" draggable="false" src="orbit/surveyor.webp"></div>';
    const skip=create('button','mcs-skip',map);
    skip.type='button';skip.hidden=true;skip.textContent='Skip flight';
    const status=create('span','mcs-status',map);
    status.setAttribute('role','status');
    const reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)');
    let active=true,paused=false,layout,flight=null,raf=0,skyFrame=0,canvas,plateWidth=0;
    let prevWidth=0,cooldown=0;

    function pose(x,y,angle=0,s=1) {
      ship.style.transform=`translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${s})`;
    }
    function park(){
      pose(layout.park.x,layout.park.y);
    }
    function drawSky(w,h) {
      if(!root.MCDeepSpace||Math.abs(plateWidth-w)<35&&canvas)return;
      root.cancelAnimationFrame(skyFrame);
      skyFrame=root.requestAnimationFrame(()=>{
        if(!active)return;
        const scale=Math.min(1.5,Math.sqrt(390000/(w*h)));
        const next=root.MCDeepSpace.build(home?0:index,Math.round(w*scale),Math.round(h*scale));
        if(canvas)canvas.remove();
        sky.prepend(next);canvas=next;plateWidth=w;
      });
    }
    function arrange(force=false) {
      const w=map.clientWidth;
      if(!active||!w||!force&&w===prevWidth)return;
      prevWidth=w;
      const {cols,unit,label}=bounds(w,home,nodes.length);
      map.dataset.columns=cols||'orbit';
      map.style.setProperty('--mcs-ship',clamp(w*.29,88,144)+'px');
      targets.forEach(({button},i)=>{
        const limit=home?[.347,.376,.23,.376,.23][i]*w:label;
        button.style.width=Math.min(limit,label)+'px';
      });
      const heights=targets.map(t=>t.name.offsetHeight);
      layout=home?atlas(w,unit,heights):system(w,cols,unit,heights,arts);
      map.style.height=Math.ceil(layout.h)+'px';
      layout.spots.forEach(({x,y,d},i)=>{
        const style=targets[i].button.style;
        style.setProperty('--mcs-d',d+'px');
        style.left=x+'px';
        style.top=(y-d/2)+'px';
      });
      chart.innerHTML=paths(w,layout);
      if(flight)plan();
      else park();
      drawSky(w,layout.h);
    }

    // A long chart can scroll well past the ship's berth. Begin at the
    // visible upper-left edge then, keeping skip within reach of the player.
    function plan(){
      const rect=map.getBoundingClientRect(),b=layout.spots[flight.i];
      const top=Math.max(0,-rect.top);
      const a=layout.park.y<top+20?{x:Math.min(94,rect.width*.21),y:top+60}:layout.park;
      const forward=b.x-a.x;
      const q={
        x:clamp((a.x+b.x)/2+Math.min(130,Math.max(0,b.y-a.y)*.42),42,rect.width-36),
        y:Math.max(top+12,(a.y+b.y)/2-Math.abs(forward)*.34)
      };
      flight.arc={a,b,q};
      const path=`M${a.x},${a.y} Q${q.x},${q.y} ${b.x},${b.y}`;
      for(const p of [course,wake])p.setAttribute('d',path);
      skip.style.left=b.x<rect.width/2?'auto':'16px';
      skip.style.right=b.x<rect.width/2?'16px':'auto';
      render(flight.elapsed/1200);
    }
    function render(t){
      const {a,b,q}=flight.arc;
      const k=t*t*(3-2*t);
      const px=mix(a.x,q.x,k),py=mix(a.y,q.y,k);
      const dx=mix(q.x,b.x,k)-px,dy=mix(q.y,b.y,k)-py;
      const bearing=Math.atan2(dy,dx)/radians+26.93;
      const scale=(1+.23*Math.sin(t*Math.PI))*(1-.85*Math.pow(k,7));
      pose(px+k*dx,py+k*dy,bearing*Math.min(1,t*6),scale);
      wake.setAttribute('stroke-dashoffset',1-k);
    }
    function animate(now){
      if(!active||paused||!flight)return;
      if(flight.last!==null)flight.elapsed+=now-flight.last;
      flight.last=now;
      if(flight.elapsed>=1200||reduced?.matches)return finish();
      render(flight.elapsed/1200);
      raf=root.requestAnimationFrame(animate);
    }
    function reset(){
      root.cancelAnimationFrame(raf);
      const target=targets[flight.i].button;
      const restore=doc.activeElement===skip;
      flight=null;
      map.removeAttribute('data-flying');
      target.classList.remove('mcs-destination');
      skip.hidden=true;status.textContent='';
      park();
      if(active&&restore)target.focus({preventScroll:true});
    }
    function finish(){
      if(!active||!flight||paused)return;
      const id=nodes[flight.i].id;
      cooldown=Date.now()+340;
      reset();
      select(id);
    }
    function start(i){
      if(!active||flight||paused||Date.now()<cooldown)return;
      if(!layout)arrange(true);
      if(!layout)return;
      flight={i,elapsed:0,last:null};
      if(reduced?.matches)return finish();
      map.dataset.flying=nodes[i].id;
      targets[i].button.classList.add('mcs-destination');
      status.textContent='Flying to '+nodes[i].title;
      skip.hidden=false;
      plan();
      skip.focus({preventScroll:true});
      root.VGRadio?.cue?.('launch',1.2);
      raf=root.requestAnimationFrame(animate);
    }
    function click(e){
      const target=e.target.closest('button');
      if(!target)return;
      if(target===skip)return finish();
      const i=targets.findIndex(t=>t.button===target);
      if(i>=0)start(i);
    }
    function key(e){
      if(e.defaultPrevented||!active||paused)return;
      if(e.key==='Escape'&&back()){
        e.preventDefault();e.stopPropagation();return;
      }
      const directions={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]};
      const dir=directions[e.key],i=targets.findIndex(t=>t.button===e.target);
      if(!dir||i<0||!layout||flight)return;
      const p=layout.spots[i];
      let best=-1,minimum=Infinity;
      layout.spots.forEach(({x,y},j)=>{
        const dx=x-p.x,dy=y-p.y;
        const ahead=dx*dir[0]+dy*dir[1];
        if(ahead<1)return;
        const cost=(dx*dx+dy*dy)/ahead;
        if(cost<minimum){best=j;minimum=cost;}
      });
      if(best>=0){e.preventDefault();targets[best].button.focus();}
    }
    function back(){
      if(!flight||!active)return false;
      reset();return true;
    }
    function pause(value){
      if(!active||paused===!!value)return;
      paused=!!value;
      map.classList.toggle('mcs-paused',paused);
      if(!flight)return;
      root.cancelAnimationFrame(raf);
      flight.last=null;
      if(!paused)raf=root.requestAnimationFrame(animate);
    }
    const resize=()=>arrange();
    const observer=root.ResizeObserver?new root.ResizeObserver(resize):null;
    function destroy(){
      if(!active)return;
      active=false;
      if(flight)reset();
      root.cancelAnimationFrame(skyFrame);
      observer?.disconnect();
      root.removeEventListener('resize',resize);
      map.removeEventListener('click',click);
      map.removeEventListener('keydown',key);
      map.remove();
    }
    map.addEventListener('click',click);
    map.addEventListener('keydown',key);
    root.addEventListener('resize',resize);
    observer?.observe(map);
    arrange(true);
    doc.fonts?.ready.then(()=>{if(active)arrange(true);});
    return {destroy,pause,back};
  }
  root.MCSystemMap={mount};
  if(typeof module!=='undefined'&&module.exports)module.exports={bounds,system,atlas,paths};
})(typeof window==='undefined'?globalThis:window);
