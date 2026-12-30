/* The home system and the individual universes share one flight controller.
   All positions are CSS pixels in the map, independent of the device pixel ratio. */
(function (root) {
  'use strict';
  const artSize={math:.88,chance:.57,science:.88,proof:.68,quantum:.65};
  const extent={math:.55,chance:.82,science:.55,proof:.66,quantum:.71};
  root.MCSectors?.galaxies.forEach(([name],n)=>{
    const radius=root.MCSectors.terrain[n][1];
    artSize[name]=1/radius;
    extent[name]=radius*.5;
  });
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const radians=Math.PI/180;
  const mix=(a,b,t)=>a+(b-a)*t;
  // The first frame of a system uses local stills while terrain and shaders
  // initialize. Decode them during the flight, without delaying navigation.
  function prepareArrival(view,index){
    if(root.Image&&root.MCSkyfield){
      view.destination=new root.Image();
      view.destination.src=root.MCSkyfield.source(index);
      view.destination.decode?.().catch(()=>{});
    }
    if(view.posters||!root.Image)return;
    view.posters=[...Object.keys(artSize).slice(0,5),'surveyor'].map(art=>{
      const image=new root.Image();
      image.src='orbit/'+art+'.webp';
      image.decode?.().catch(()=>{});
      return image;
    });
  }
  // `word` is the widest single word of enlarged labels. A column is never
  // narrower than it, so names wrap only between words.
  function bounds(width,count,available=Infinity,word=0) {
    const short=available<485&&width>=555;
    const cols=Math.max(1,Math.min(count,width>=900||short?4:width>=565?3:2,
      word?Math.floor(width/(word+12)):Infinity));
    // A fixed handset ceiling leaves a desktop planet only a few
    // percent of a large screen. Budget from the shorter axis so a wide,
    // shallow window can still fit three rows without excessive scrolling.
    const maxCell=Number.isFinite(available)?clamp(available*.29,245,1160):245;
    const cell=Math.min(width/cols,maxCell);
    const unit=short?Math.min(cell,Math.max(110,available-126)):cell;
    const label=Math.min(Math.max(cell*.915,word),width/cols-12);
    return {cols,unit,label};
  }

  // The five regions of space have no shared orbit. Portrait uses three
  // staggered rows, landscape uses three columns. Keep each projected disc
  // and its label together as a single touch target, clear of its neighbours.
  function atlas(w,h,insets,heights) {
    const width=w-insets.left-insets.right;
    const available=h-insets.top-insets.bottom;
    const wide=width>=available*1.16;
    const sway=clamp((available/width-1.24)*.095,0,.035);
    const coords=wide
      ? [[.50,.48,.334,.74],[.817,.226,.26,.44],[.197,.262,.248,.46],
         [.161,.76,.245,.455],[.846,.717,.247,.44]]
      : [[.50,.50,.595,.354],[.744,.158-sway,.465,.29],[.239,.166+sway,.437,.29],
         [.251,.845+sway,.461,.282],[.766,.833-sway,.425,.288]];
    const spots=coords.map(([cx,cy,span,slot],i)=>{
      const hit=span*width;
      const artHeight=Math.max(1,available*slot-heights[i]-6);
      const d=Math.min(hit,artHeight/.80);
      const x=insets.left+cx*width;
      const protectedHeight=d*.4+heights[i]*.5+3;
      const low=wide||i<3?0:.677*available;
      const high=wide||!i||i>2?available:.323*available;
      const center=clamp(cy*available,low+protectedHeight,high-protectedHeight);
      const y=insets.top+center-heights[i]*.5;
      return {x,y,d,hit,half:d*.4};
    });
    return {spots,h};
  }

  // Enlarged names can outgrow the five staggered regions.
  function fits(w,h,insets,{spots},widths,heights){
    const boxes=[];
    return spots.every((p,i)=>{
      const half=widths[i]/2,t=p.y+p.half;
      const x=clamp(p.x,insets.left+half,w-insets.right-half);
      const box={l:x-half,r:x+half,t,b:t+heights[i]};
      const ok=widths[i]<=p.hit&&Math.abs(x-p.x)<=Math.min(widths[i]/3,(p.hit-widths[i])/2)&&
        box.b<=h-insets.bottom-2&&!boxes.some(b=>b.r+4>box.l&&box.r+4>b.l&&b.b+4>box.t&&box.b+4>b.t);
      boxes.push(box);
      return ok;
    });
  }

  // The fallback is an even grid with as many columns as the widest name allows.
  function grid(w,h,insets,widths,heights){
    const width=w-insets.left-insets.right,count=heights.length;
    const cols=clamp(Math.floor(width/(Math.max(...widths)+12)),1,count);
    const rows=Math.ceil(count/cols),cell=width/cols;
    const row=(h-insets.top-insets.bottom)/rows;
    const spots=heights.map((height,i)=>{
      const line=Math.floor(i/cols),n=Math.min(cols,count-line*cols);
      const d=clamp((row-height-8)/.8,1,cell*.8);
      return {x:insets.left+width/2+(i%cols-(n-1)/2)*cell,
        y:insets.top+row*line+(row-height)/2,d,hit:cell,half:d*.4};
    });
    return {spots,h};
  }

  // In the long maps, allow for actual font size and wrapping before placing
  // the following orbit. Reserve the first cove on the left for the ship.
  function system(w,cols,u,heights,arts,viewport=0,header=0) {
    const spots=[],arcs=[];
    let top=cols===2?14:45;
    const sizes=[.668,.542,.552,.638,.576,.615,.634,.514,.581];
    const park={x:cols===2?w*.232:Math.min(Math.max(92,u*.4),w*.11),y:cols===2?u*.286:Math.max(44,u*.14)};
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
    // Spread short systems across the visible sky without adding gaps to
    // long scrolling charts. Arc endpoints share the same planet objects.
    const extra=Math.max(0,viewport-header-h);
    for(const p of [park,...spots])p.y+=header+extra*(.075+.85*p.y/h);
    return {spots,h:header+h+extra,park,arcs};
  }

  function paths(w,layout) {
    const {arcs}=layout;
    let svg='';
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
      svg+=`<path d="${line}"/>`;
    });
    return `<g class="mcs-arcs">${svg}</g>`;
  }

  function mount(host,{nodes,index=-1,select,depart,paused=false,atlasView={},sector=0}) {
    const doc=host.ownerDocument;
    const home=index===-1&&nodes.length===5;
    const create=(tag,cls,parent)=>{
      const el=doc.createElement(tag);el.className=cls;parent.appendChild(el);return el;
    };
    const map=create('div',home?'mc-system mcs-atlas':'mc-system',host);
    const duration=home?1350:1200;
    const reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)');
    const still=()=>root.VGRadio?.display?.().reduced??!!reduced?.matches;
    map.classList.toggle('mcs-still',still());
    map.setAttribute('role','group');
    map.setAttribute('aria-label',home?'Choose a universe':'Choose a planet');
    const sky=create('div','mcs-sky',map);
    sky.setAttribute('aria-hidden','true');
    if(!home)sky.innerHTML='<svg class="mcs-chart"></svg>';
    const chart=sky.firstElementChild;
    const field=home?null:root.MCSkyfield?.mount(sky,index);
    field?.pause(paused);
    map.classList.toggle('mcs-paused',paused);
    const space=home?create('canvas','mcs-cosmos',sky):null;
    let galaxies,planets;

    const counts=Object.create(null);
    const arts=nodes.map(n=>Object.prototype.hasOwnProperty.call(artSize,n.art)?n.art:'math');
    const targets=nodes.map((node,i)=>{
      const art=arts[i],repeat=node.variant??(counts[art]||0);
      counts[art]=repeat+1;
      const p=clamp(Number(node.progress)||0,0,1);
      const button=create('button','mcs-planet',map);
      button.type='button';
      button.dataset.planet=node.id;
      button.dataset.musicStart=home?node.id:'';
      button.setAttribute('aria-label',node.title+(node.open?', station reopened':'')+(p===1?', complete':p?`, ${Math.min(99,Math.max(1,Math.round(p*100)))}% complete`:''));
      if(node.locked){
        button.disabled=true;
        button.setAttribute('aria-disabled','true');
        button.setAttribute('aria-label',node.title+', Coming soon');
      }
      if(!home&&!node.locked)button.dataset.station=node.open?'open':'dark';
      if(home){
        button.style.setProperty('--tint',node.tint);
        const zone=create('span','mcs-zone',button);
        zone.setAttribute('aria-hidden','true');
        const focus=()=>{if(!flight)galaxies?.focus(i)};
        const blur=()=>{if(!flight)galaxies?.focus(-1)};
        button.addEventListener('focus',focus);
        button.addEventListener('blur',blur);
        button.addEventListener('pointerenter',focus);
        button.addEventListener('pointerleave',blur);
      }else{
        const globe=create('span','mcs-globe',button);
        globe.setAttribute('aria-hidden','true');
        const body=create('img','mcs-body',globe);
        body.src=node.portrait||`orbit/${art}.webp`;
        body.alt='';body.draggable=false;
        body.style.width=((node.portrait?110:100)/artSize[art])+'%';
        globe.style.setProperty('--mcs-phase',-i*1.23+'s');
        if(repeat&&!node.portrait){
          const angle=repeat*137.51;
          body.style.filter=`hue-rotate(${angle}deg) saturate(${repeat%2?.82:1.21})`;
          body.style.transform='translate(-50%,-50%) rotate('+(repeat%2?17:-13)+'deg)';
        }
        if(i%4===2)create('i','mcs-moon',globe);
        if(p){
          const ring=create('span','mcs-meter',globe);
          ring.style.setProperty('--mcs-done',p+'turn');
          if(p===1)ring.classList.add('mcs-complete');
        }
      }
      const name=create('span','mcs-name',button);
      name.textContent=node.title;
      if(node.locked)create('span','mcs-locked',name).textContent='Coming soon';
      if(node.open)create('span','mcs-open',name).textContent='Reopened';
      return {button,name,index:Object.keys(artSize).indexOf(art),variant:repeat};
    });
    let course,wake,ship;
    if(!home){
      const overlay=create('div','mcs-route',map);
      overlay.setAttribute('aria-hidden','true');
      overlay.innerHTML='<svg><path class="mcs-course"/><path class="mcs-wake" pathLength="1" stroke-dasharray="1"/></svg>';
      course=overlay.querySelector('.mcs-course');wake=overlay.querySelector('.mcs-wake');
      ship=create('div','mcs-ship',overlay);
      ship.innerHTML='<div class="mcs-vehicle"><span></span><img alt="" draggable="false" src="orbit/surveyor.webp"></div>';
    }
    const skip=create('button','mcs-skip',map);
    skip.type='button';skip.hidden=true;skip.textContent='Skip flight';
    const status=create('span','mcs-status',map);
    status.setAttribute('role','status');
    let active=true,layout,flight=null,raf=0,arrivalFrame=0;
    const heading=home?null:host.previousElementSibling;
    const large=()=>Number(doc.documentElement?.dataset?.mvScale)>100;
    let prevWidth=0,prevHeight=0,prevHeader=0,prevDpr=0,cooldown=0;
    let camera,compact=false;
    const learningAtlas=home&&doc.documentElement?.classList?.contains('mira-ui')&&
      host.parentElement?.classList.contains('mc-sky-map');
    function project(view,{w,h,insets,heights,widths}){
      const visible=[],gutter=Math.min(10,w*.018);
      const left=insets.left+gutter,right=w-insets.right-gutter;
      view.spots.forEach((p,i)=>{
        const {button,name}=targets[i],{x,y}=root.MCAtlasView.project(view,p,w,h);
        const half=p.half*view.zoom;
        button.style.left=x+'px';
        button.style.top=(y-half)+'px';
        const hit=Math.min(p.hit*view.zoom,Math.max(p.hit,w*.66));
        button.style.width=hit+'px';
        button.style.setProperty('--mcs-d',p.d*view.zoom+'px');
        // Move only the label. Its core must stay under the middle two
        // thirds of the text and the whole name inside its own hit target.
        const width=Math.min(widths[i],hit),height=heights[i];
        const cx=clamp(x,left+width/2,right-width/2);
        const top=Math.min(y+half,h-insets.bottom-height-2);
        const dx=cx-x,dy=top-(y+half);
        const box={l:cx-width/2,r:cx+width/2,t:top,b:top+height};
        const clipped=top<insets.top||top<y||width>right-left||
          Math.abs(dx)>Math.min(width/3,(hit-width)/2)||
          visible.some(b=>b.r+4>box.l&&box.r+4>b.l&&b.b+4>box.t&&box.b+4>b.t);
        if(!clipped)visible.push(box);
        name.style.transform=dx||dy?'translate('+dx+'px,'+dy+'px)':'';
        button.toggleAttribute('data-clipped',clipped);
      });
      galaxies?.setView?.(view);
    }

    function pose(x,y,angle=0,s=1) {
      ship.style.transform=`translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${s})`;
    }
    function park(){
      if(!home)pose(layout.park.x,layout.park.y);
    }
    function drawSky(){
      field?.resize(prevWidth,prevHeight,layout.h,root.VGRadio?.display?.().detail,still());
    }
    function prepareSky(w,h){
      if(!galaxies&&!paused){
        try{galaxies=root.MCGalaxies?.mount(space,sector)}catch(e){/* Keep the chart navigable without WebGL. */}
        map.classList.toggle('mcs-offline',!galaxies);
      }
      galaxies?.resize(w,h,layout.spots);
    }
    function preparePlanets(){
      const low=root.VGRadio?.display?.().detail==='low';
      if(low||still()){
        planets?.destroy();planets=null;return;
      }
      if(!planets&&!paused&&root.MCFlightDeck?.system){
        const surface=create('canvas','mcs-models',sky);
        planets=root.MCFlightDeck.system(surface,targets);
        if(!planets)surface.remove();
      }
      planets?.resize(prevWidth,layout);
      planets?.setActive(!paused);
    }
    function arrange(force=false) {
      // Short systems should end above the fixed navigation bar. Long
      // ones still use their full scrollable height and minimum hit areas.
      const dock=home?null:doc.querySelector('.mira-dock')?.getBoundingClientRect();
      const w=learningAtlas?host.parentElement.clientWidth:map.clientWidth,h=home?(compact?root.innerHeight:map.clientHeight):
        dock?.height&&dock.top>0?Math.min(root.innerHeight,dock.top):root.innerHeight;
      const header=heading?.offsetHeight||0,dpr=root.devicePixelRatio||1;
      if(!active||!w||!force&&w===prevWidth&&h===prevHeight&&header===prevHeader&&dpr===prevDpr)return;
      prevWidth=w;prevHeight=h;prevHeader=header;prevDpr=dpr;
      if(home){
        // Keep the full map when there is space for its three rows and
        // controls. At smaller sizes the buttons form a native scrolling list.
        const scale=Number(doc.documentElement?.dataset?.mvScale||100)/100;
        const list=!!learningAtlas&&w<=600*scale&&h<=520*scale;
        if(compact!==list){
          compact=list;
          map.classList.toggle('mcs-list',compact);
          // The compact chart scrolls. Keep the lesson and due review ahead
          // of its rows in both reading and keyboard order, including on rotation.
          const foot=host.parentElement.querySelector('.mv-foot');
          if(foot){
            const focus=doc.activeElement;
            if(compact)host.before(foot);else host.after(foot);
            if(foot.contains(focus))focus.focus({preventScroll:true});
          }
          galaxies?.setActive(!paused&&!compact);
        }
        if(compact){
          camera?.destroy();camera=null;
          map.removeAttribute('data-adjusted');
          map.removeAttribute('data-zoom');
          map.removeAttribute('aria-description');
          for(const {button,name} of targets){
            button.removeAttribute('data-clipped');
            button.style.left=button.style.top=button.style.width=name.style.transform='';
          }
          return;
        }
        camera??=root.MCAtlasView?.mount(map,targets.map(t=>t.button),
          ()=>active&&!flight&&!paused,project,atlasView);
        const css=root.getComputedStyle(map);
        const insets={top:parseFloat(css.paddingTop),bottom:parseFloat(css.paddingBottom),
          left:parseFloat(css.paddingLeft),right:parseFloat(css.paddingRight)};
        // Larger headings reach further down than the CSS padding allows for.
        const picker=large()&&host.previousElementSibling;
        if(picker)insets.top=Math.max(insets.top,
          picker.getBoundingClientRect().bottom-map.getBoundingClientRect().top+8);
        let measure=heights=>atlas(w,h,insets,heights);
        const widths=measure(nodes.map(()=>0));
        targets.forEach(({button},i)=>{button.style.width=widths.spots[i].hit+'px'});
        const heights=targets.map(t=>t.name.offsetHeight);
        layout=measure(heights);
        if(large()){
          targets.forEach(({name})=>{name.style.maxWidth='none'});
          const natural=targets.map(({name})=>Math.ceil(name.getBoundingClientRect().width));
          targets.forEach(({name})=>{name.style.maxWidth=''});
          if(!fits(w,h,insets,layout,natural,heights)){
            measure=tall=>grid(w,h,insets,natural,tall);
            layout=measure(heights);
            targets.forEach(({button},i)=>{button.style.width=layout.spots[i].hit+'px'});
          }
        }
        prepareSky(w,h);
        if(camera){
          const {left,top}=map.getBoundingClientRect();
          // Batch the intrinsic widths here. A narrow label can unwrap
          // while zooming. Never force a layout read inside project().
          targets.forEach(({name})=>{name.style.maxWidth='none'});
          const natural=targets.map(({name})=>Math.ceil(name.getBoundingClientRect().width));
          targets.forEach(({name})=>{name.style.maxWidth=''});
          camera.resize(layout.spots,{w,h,insets,heights,widths:natural,left,top});
          return;
        }
      }else{
        let word=0;
        if(large()){
          targets.forEach(({name})=>{name.style.width='min-content'});
          word=Math.max(...targets.map(({name})=>name.offsetWidth));
          targets.forEach(({name})=>{name.style.width=''});
        }
        const {cols,unit,label}=bounds(w,nodes.length,h-header,word);
        map.dataset.columns=cols;
        map.style.setProperty('--mcs-ship',clamp(Math.min(w*.29,unit*.82),88,Math.max(144,unit*.57))+'px');
        targets.forEach(({button})=>{button.style.width=label+'px'});
        layout=system(w,cols,unit,targets.map(t=>t.name.offsetHeight),arts,h,header);
        map.style.height=Math.ceil(layout.h)+'px';
      }
      layout.spots.forEach(({x,y,d,half},i)=>{
        const style=targets[i].button.style;
        style.setProperty('--mcs-d',d+'px');
        style.left=x+'px';
        style.top=(y-(half??d/2))+'px';
      });
      if(!home){
        chart.innerHTML=paths(w,layout);
        if(flight)plan();
        else park();
        // Give the browser one paint with the decoded posters before
        // allocating the high-density stars and 3D planet renderer.
        root.cancelAnimationFrame(arrivalFrame);
        arrivalFrame=root.requestAnimationFrame(()=>{
          if(!active)return;
          drawSky();
          preparePlanets();
        });
      }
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
      render(flight.elapsed/duration);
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
      if(flight.elapsed>=duration||still())return finish();
      if(!home)render(flight.elapsed/duration);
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
      const id=nodes[flight.i].id,arrive=flight.arrive;
      cooldown=Date.now()+340;
      if(!still()&&flight.elapsed>=duration)root.VGRadio?.cue?.('dock');
      reset();
      if(arrive)arrive(true);else select(id);
    }
    function start(i){
      if(!active||flight||paused||nodes[i]?.locked||Date.now()<cooldown)return;
      if(compact)return select(nodes[i].id);
      if(!layout)arrange(true);
      if(!layout)return;
      camera?.stop();
      if(home)prepareArrival(atlasView,sector*5+i);
      flight={i,elapsed:0,last:null};
      if(still())return finish();
      flight.arrive=depart?.(nodes[i].id);
      map.dataset.flying=nodes[i].id;
      targets[i].button.classList.add('mcs-destination');
      status.textContent='Flying to '+nodes[i].title;
      skip.hidden=false;
      if(home)galaxies?.enter(i,duration);
      else plan();
      skip.focus({preventScroll:true});
      root.VGRadio?.cue?.(home?'warp':'launch',duration/1000);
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
      if(!dir||i<0||flight)return;
      if(compact){
        const next=targets[i+dir[0]+dir[1]];
        if(next){e.preventDefault();next.button.focus()}
        return;
      }
      if(!layout)return;
      const spots=camera?.spots||layout.spots,p=spots[i];
      let best=-1,minimum=Infinity;
      spots.forEach(({x,y},j)=>{
        if(targets[j].button.disabled)return;
        const dx=x-p.x,dy=y-p.y;
        const ahead=dx*dir[0]+dy*dir[1];
        if(ahead<1)return;
        const cost=(dx*dx+dy*dy)/ahead;
        if(cost<minimum){best=j;minimum=cost;}
      });
      if(best>=0){e.preventDefault();targets[best].button.focus();}
    }
    function back(){
      if(!active||paused)return false;
      if(!flight)return camera?.reset()||false;
      const arrive=flight.arrive;
      galaxies?.cancel?.();
      if(home)root.VGRadio?.arrive?.(null);
      reset();arrive?.(false);return true;
    }
    function pause(value){
      if(!active||paused===!!value)return;
      paused=!!value;
      if(paused)camera?.stop();
      map.classList.toggle('mcs-paused',paused);
      if(home&&!paused&&!galaxies)arrange(true);
      galaxies?.setActive(!paused&&!compact);
      field?.pause(paused);
      if(!home&&layout)preparePlanets();
      if(!flight)return;
      root.cancelAnimationFrame(raf);
      flight.last=null;
      if(!paused)raf=root.requestAnimationFrame(animate);
    }
    function preferences(){
      map.classList.toggle('mcs-still',still());
      if(!home&&layout){drawSky();preparePlanets()}
      if(flight&&still())finish();
    }
    const resize=()=>arrange();
    const observer=root.ResizeObserver?new root.ResizeObserver(resize):null;
    // Settings changes the text size without resizing the map.
    const sizing=root.MutationObserver&&doc.documentElement?
      new root.MutationObserver(()=>arrange(true)):null;
    sizing?.observe(doc.documentElement,{attributes:true,attributeFilter:['data-mv-scale']});
    function destroy(){
      if(!active)return;
      active=false;
      if(flight)reset();
      field?.destroy();
      root.cancelAnimationFrame(arrivalFrame);
      camera?.destroy();
      galaxies?.destroy();galaxies=null;
      planets?.destroy();planets=null;
      root.removeEventListener('mc-display',preferences);
      reduced?.removeEventListener?.('change',preferences);
      observer?.disconnect();
      sizing?.disconnect();
      root.removeEventListener('resize',resize);
      map.removeEventListener('click',click);
      map.removeEventListener('keydown',key);
      map.remove();
    }
    root.addEventListener('mc-display',preferences);
    reduced?.addEventListener?.('change',preferences);
    map.addEventListener('click',click);
    map.addEventListener('keydown',key);
    root.addEventListener('resize',resize);
    observer?.observe(map);
    if(heading)observer?.observe(heading);
    const dock=!home&&doc.querySelector('.mira-dock');
    if(dock)observer?.observe(dock);
    arrange(true);
    doc.fonts?.ready.then(()=>{if(active)arrange(true);});
    return {destroy,pause,back};
  }
  root.MCSystemMap={mount};
  if(typeof module!=='undefined'&&module.exports)module.exports={bounds,system,atlas,fits,grid,paths};
})(typeof window==='undefined'?globalThis:window);
