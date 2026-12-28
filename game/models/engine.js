/* Orbit camera, playback and object lifetimes shared by all observatory labs.
   Keep Three.js off the lesson path until the traveller requests a model. */
(function(w){
  'use strict';
  const registry=new Map(),deg=Math.PI/180;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const register=(key,spec)=>{
    if(registry.has(key))throw Error('Model already registered: '+key);
    registry.set(key,spec);
  };
  const node=(tag,cls='',text)=>{
    const n=document.createElement(tag);if(cls)n.className=cls;
    if(text!=null)n.textContent=text;return n;
  };
  const button=(text,fn,label)=>{
    const b=node('button','',text);b.type='button';b.onclick=fn;
    if(label)b.setAttribute('aria-label',label);return b;
  };
  const slider=(min,max,step,value,name)=>{
    const el=node('input');
    el.type='range';el.min=min;el.max=max;el.step=step;el.value=value;
    el.setAttribute('aria-label',name);return el;
  };
  // Use one set of primitives for each build and release the entire set
  // on changes, even if one of the submeshes was removed from its group.
  function kit(T,root){
    const materials=new Map(),geometries=new Map();
    function shape(key,create){
      if(!geometries.has(key))geometries.set(key,create());
      return geometries.get(key);
    }
    function metal(color,roughness=.38,metalness=.35){
      if(color?.isMaterial)return color;
      const k=[color,roughness,metalness].join('/');
      if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color,roughness,metalness}));
      return materials.get(k);
    }
    function lamp(color,opacity=1){
      if(color?.isMaterial)return color;
      const k='lamp'+color+'/'+opacity;
      if(!materials.has(k))materials.set(k,new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity>=1}));
      return materials.get(k);
    }
    function place(obj,pos=[0,0,0],parent=root){obj.position.set(...pos);parent.add(obj);return obj}
    const group=(parent,pos)=>place(new T.Group(),pos,parent);
    const mesh=(geometry,material,pos,parent)=>place(new T.Mesh(geometry,metal(material)),pos,parent);
    const orb=(radius,material,pos,parent)=>mesh(shape('orb'+radius,
      ()=>new T.SphereGeometry(radius,radius>.48?56:24,radius>.48?36:16)),material,pos,parent);
    const box=(size,material,pos,parent)=>mesh(shape('box'+size,()=>new T.BoxGeometry(...size)),material,pos,parent);
    const ring=(r,tube,material,pos,parent)=>mesh(shape('ring'+[r,tube],()=>new T.TorusGeometry(r,tube,10,80)),material,pos,parent);
    function rod(from,to,r,material,parent){
      const v=new T.Vector3(...to).sub(new T.Vector3(...from)),length=v.length();
      const result=mesh(shape('rod'+[r,length],()=>new T.CylinderGeometry(r,r,length,16)),material,
        from.map((x,i)=>(x+to[i])*.5),parent);
      if(length>1e-9)result.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
      return result;
    }
    function trace(points,color,parent=root,loop=false){
      const g=new T.BufferGeometry().setFromPoints(points.map(v=>v.isVector3?v:new T.Vector3(...v)));
      const m=color?.isMaterial?color:new T.LineBasicMaterial({color});
      return place(loop?new T.LineLoop(g,m):new T.Line(g,m),undefined,parent);
    }
    function tag(text,pos,color='#def7ff',size=.33,parent=root){
      const c=document.createElement('canvas'),ctx=c.getContext('2d');
      ctx.font='700 58px "Space Grotesk",sans-serif';
      c.width=Math.ceil(ctx.measureText(text).width)+62;c.height=90;
      ctx.font='700 58px "Space Grotesk",sans-serif';
      ctx.fillStyle='#041128de';ctx.fillRect(0,0,c.width,c.height);
      ctx.fillStyle=new T.Color(color).getStyle();ctx.fillText(text,30,65);
      const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
      const sprite=place(new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false})),pos,parent);
      sprite.scale.set(c.width/c.height*size,size,1);
      return sprite;
    }
    return {T,root,box,group,mesh,orb,ring,rod,trace,tag,metal,lamp};
  }
  function dispose(root){
    if(!root)return;
    const trash=new Set();
    root.traverse(o=>{
      if(o.isInstancedMesh)trash.add(o);
      if(o.geometry)trash.add(o.geometry);
      for(const material of [].concat(o.material||[])){
        trash.add(material);
        for(const slot of Object.values(material))if(slot?.isTexture)trash.add(slot);
        if(material.uniforms)for(const u of Object.values(material.uniforms))if(u.value?.isTexture)trash.add(u.value);
      }
    });
    for(const item of trash)item.dispose();
    root.removeFromParent();root.clear();
  }
  let loading;
  function needThree(){
    if(w.THREE)return Promise.resolve(w.THREE);
    if(!loading)loading=new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.onload=()=>w.THREE?resolve(w.THREE):reject(Error('No Three.js'));
      el.onerror=()=>{el.remove();loading=null;reject(Error('Renderer unavailable'))};
      el.src='shell/vendor/three.min.js';document.head.append(el);
    });
    return loading;
  }
  // One private comparison per model in the current observatory. Switching
  // tabs keeps it. Closing the dialog releases the entire experiment set.
  const sessions=new WeakMap();
  function settings(host,key,spec){
    let models=sessions.get(host);
    if(!models){models=new Map();sessions.set(host,models)}
    if(!models.has(key)){
      const params=Object.fromEntries(spec.controls.map(c=>[c.key,c.initial]));
      models.set(key,{params,pin:null});
    }
    return models.get(key);
  }
  const iconPaths={
    left:'M7 5 3 9l4 4M3 9h11a5 5 0 0 1 0 10h-4',
    right:'M17 5l4 4-4 4m4-4H10a5 5 0 0 0 0 10h4',
    up:'M5 12l7-7 7 7M12 5v15',
    down:'M5 12l7 7 7-7M12 19V4',
    minus:'M16.5 9.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM14.5 14.5 21 21M6.5 9.5h6',
    plus:'M16.5 9.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM14.5 14.5 21 21M6.5 9.5h6M9.5 6.5v6',
    home:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v6m0 10v6M1 12h6m10 0h6M12 12h.01'
  };
  function viewButton(icon,label,action){
    const b=button('',action,label),ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    path.setAttribute('d',iconPaths[icon]);svg.append(path);
    b.title=label;
    b.append(svg);
    return b;
  }
  function mount(reel,stage,aside){
    const spec=registry.get(reel.id);
    if(!spec)throw Error('Unknown 3D lab');
    const dialog=stage.closest('dialog'),header=dialog?.querySelector('.mco-head'),panel=stage.parentElement;
    const session=settings(dialog||stage,reel.id,spec),{params}=session;
    dialog?.classList.add('mc3-open');
    panel?.classList.add('mc3-experiment');
    stage.classList.add('mc3-stage');aside.classList.add('mc3-side');
    // A translated or wrapping title can be taller than a single line.
    function layout(){
      if(!header)return;
      const h=header.getBoundingClientRect().height;
      if(h>0)dialog.style.setProperty('--mc3-head',Math.ceil(h)+'px');
    }
    const headerSize=w.ResizeObserver&&header?new w.ResizeObserver(layout):null;
    headerSize?.observe(header);layout();
    const viewport=node('div','mc3-window'),canvas=node('canvas','mc3-canvas'),playback=node('div','mc3-playback'),
      info=node('p','mc3-finger','Drag to rotate · Pinch to zoom'),controls=node('div','mc3-controls'),
      readout=node('p','mc3-read'),lesson=node('section','mco-check mc3-task'),note=node('p','mco-note');
    const nav=node('div','mc3-nav'),warning=node('p','mc3-status','Preparing the model…'),
      status=node('span','mc3-sr');
    status.setAttribute('role','status');
    nav.setAttribute('role','group');nav.setAttribute('aria-label','Model view');
    const still=w.VGRadio?.display?.().reduced||w.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let playing=!still,phase=spec.still??0,dead=false,frame=0,last=0,rebuild=true,gl=null,T,scene,camera,root,tick;
    let yaw,pitch,distance,zoom,failed=false,onScreen=true,observer,resize;
    const pointers=new Map();
    const hasAnimation=spec.period>0;
    function center(announce=false){
      [yaw,pitch]=spec.camera||[0,12];zoom=1;
      if(announce)status.textContent='Model view reset.';
      drawSoon();
    }
    const play=button('Pause',()=>{if(phase===1)phase=0;playing=!playing;last=0;refresh();drawSoon()});
    const timeline=slider(0,1000,1,0,'Animation position');
    const time=node('span','mc3-time');
    timeline.oninput=()=>{playing=false;phase=+timeline.value/1000;refresh();drawSoon()};
    function scale(r,announce=false){
      zoom=clamp(zoom*r,.64,2.7);
      if(announce)status.textContent='Zoom '+Math.round(zoom*100)+'%.';
      drawSoon();
    }
    function orbit(dx,dy){
      yaw=((yaw+dx)%360+540)%360-180;pitch=clamp(pitch+dy,-88,88);
      status.textContent='View angle '+Math.round(yaw)+'°. Tilt '+Math.round(pitch)+'°.';
      drawSoon();
    }
    nav.append(viewButton('left','Turn left',()=>orbit(-15,0)),
      viewButton('right','Turn right',()=>orbit(15,0)),
      viewButton('up','Tilt up',()=>orbit(0,10)),
      viewButton('down','Tilt down',()=>orbit(0,-10)),
      viewButton('minus','Zoom out',()=>scale(1/1.2,true)),
      viewButton('plus','Zoom in',()=>scale(1.2,true)),
      viewButton('home','Recenter model',()=>center(true)));
    canvas.tabIndex=0;canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',spec.title+'. Use arrow keys to rotate. Plus or minus changes zoom. Home recenters.');
    canvas.style.touchAction='none';
    canvas.onkeydown=e=>{
      const k=e.key;
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(k))return;
      e.preventDefault();
      if(k==='Home')center(true);
      else if(k==='+'||k==='=')scale(1.2,true);
      else if(k==='-')scale(1/1.2,true);
      else orbit(k==='ArrowLeft'?-10:k==='ArrowRight'?10:0,k==='ArrowUp'?10:k==='ArrowDown'?-10:0);
    };
    const span=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
    canvas.onpointerdown=e=>{
      if(e.button!==0)return;
      if(pointers.size>=2)return;
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    };
    canvas.onpointermove=e=>{
      const v=pointers.get(e.pointerId);if(!v)return;
      const d=pointers.size===2&&span(),dx=e.clientX-v.x,dy=e.clientY-v.y;
      v.x=e.clientX;v.y=e.clientY;
      if(pointers.size===2){if(d>5)scale(span()/d)}
      else{
        yaw-=dx*190/canvas.clientWidth;
        pitch=clamp(pitch+dy*155/canvas.clientHeight,-88,88);
      }
      drawSoon();
    };
    canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
    canvas.ondblclick=()=>center(true);
    viewport.append(canvas,warning);stage.append(viewport,nav,info,status);
    playback.append(play,timeline,time);
    if(hasAnimation)stage.append(playback);

    const compare=node('div','mc3-compare'),current=node('div','mc3-current'),
      now=node('span','mc3-key','Now'),pinned=node('div','mc3-pinned'),
      previous=node('p','mc3-previous'),values=node('p','mc3-values'),
      actions=node('div','mc3-actions');
    const pin=button('Pin this run',()=>{
      const viaKey=pin.matches(':focus-visible');
      session.pin={...params};measure();
      status.textContent='Run pinned. Change a setting to compare the results.';
      controls.querySelector('input')?.focus({preventScroll:!viaKey});
    });
    const swap=button('Swap',()=>{
      if(!session.pin||same())return;
      const saved=session.pin;
      session.pin={...params};Object.assign(params,saved);
      rebuild=true;measure();drawSoon();
      status.textContent='Swapped runs. Now '+spec.value(params)+'.';
    });
    const clear=button('Clear',()=>{
      const viaKey=clear.matches(':focus-visible');
      session.pin=null;measure();
      status.textContent='Pinned run cleared. Your current settings are unchanged.';
      pin.focus({preventScroll:!viaKey});
    });
    pin.className='mc3-pin';swap.className='mc3-swap';clear.className='mc3-clear';
    swap.title='Swap the current and pinned runs';clear.title='Clear the pinned run';
    const same=()=>spec.controls.every(c=>session.pin[c.key]===params[c.key]);
    current.append(now,readout,pin);actions.append(swap,clear);
    pinned.append(node('span','mc3-key','Pinned'),previous,values,actions);
    compare.append(current,pinned);
    lesson.append(node('h3','',spec.title),node('p','mc3-goal',spec.goal),controls,compare,note);
    aside.append(lesson);note.setAttribute('role','status');
    const refreshDials=[];
    for(const {name,key,min,max,step=1,unit=''} of spec.controls){
      const field=node('div','mc3-dial'),heading=node('div','mc3-label'),value=node('strong'),
        meter=node('div','mc3-meter'),mark=node('span','mc3-mark');
      heading.append(node('span','',name),value);
      const input=slider(min,max,step,params[key],name);
      mark.setAttribute('aria-hidden','true');
      meter.append(input,mark);
      refreshDials.push(()=>{
        input.value=params[key];
        value.textContent=params[key]+unit;
        const pinned=session.pin?.[key];
        mark.hidden=pinned==null;
        if(!mark.hidden)mark.style.setProperty('--position',(pinned-min)/(max-min));
        input.setAttribute('aria-valuetext',value.textContent+(pinned==null?'':'. Pinned '+pinned+unit));
      });
      input.oninput=()=>{params[key]=+input.value;rebuild=true;measure();drawSoon()};
      const adjust=dir=>{
        if(dir>0)input.stepUp();else input.stepDown();
        input.oninput();
        status.textContent=name+' '+value.textContent+'. '+readout.textContent+'.';
      };
      field.append(heading,button('−',()=>adjust(-1),'Decrease '+name),meter,button('+',()=>adjust(1),'Increase '+name));
      controls.append(field);
    }
    function measure(){
      for(const refresh of refreshDials)refresh();
      readout.textContent=spec.value(params);
      pin.hidden=!!session.pin;now.hidden=pinned.hidden=!session.pin;
      if(session.pin){
        previous.textContent=spec.value(session.pin);
        values.textContent=spec.controls.map(c=>c.name+' '+session.pin[c.key]+(c.unit||'').replaceAll(' ','\u00a0')).join(' · ');
        swap.setAttribute('aria-disabled',String(same()));
      }
      const ok=spec.won(params),text=ok?spec.success:spec.hint;
      note.dataset.correct=String(ok);
      const message=(ok?'✓ ':'')+(typeof text==='function'?text(params):text);
      if(message!==note.textContent)note.textContent=message;
    }

    function refresh(){
      if(!hasAnimation)return;
      if(play.textContent!==(playing?'Pause':'Play'))play.textContent=playing?'Pause':'Play';
      timeline.value=Math.round(phase*1000);
      const percent=Math.round(phase*100)+'%';
      if(time.textContent!==percent){time.textContent=percent;timeline.setAttribute('aria-valuetext',percent)}
    }
    function shutdown(){
      cancelAnimationFrame(frame);frame=0;last=0;
      resize?.disconnect();observer?.disconnect();
      dispose(root);root=null;
      if(gl){gl.dispose();gl.forceContextLoss?.();gl=null}
    }
    function fallback(){
      if(dead||failed)return;
      failed=true;shutdown();
      const still=node('img');still.src=reel.poster;still.alt=reel.title;
      viewport.replaceChildren(still);nav.hidden=playback.hidden=true;info.classList.add('mc3-warning');
      info.textContent='3D is unavailable here. Use the controls to test the numbers or switch to the film.';
    }
    function drawSoon(){
      if(!gl||failed||dead||!onScreen||document.hidden||frame)return;
      frame=requestAnimationFrame(paint);
    }
    function fit(){
      if(!gl)return;
      const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;
      const dpr=Math.min(w.devicePixelRatio||1,w.VGRadio?.display?.().detail==='low'?1.15:2.25,Math.sqrt(1450000/(width*height)));
      gl.setPixelRatio(dpr);gl.setSize(width,height,false);
      camera.aspect=width/height;camera.updateProjectionMatrix();
      distance=(spec.radius||3)*1.09/Math.sin(Math.atan(Math.min(1,camera.aspect)*Math.tan(camera.fov*deg/2)));
      drawSoon();
    }
    function paint(now){
      frame=0;
      if(dead||failed||!gl||!onScreen||document.hidden)return;
      if(!distance){fit();if(!distance)return}
      try{
        if(rebuild){
          dispose(root);root=new T.Group();scene.add(root);
          tick=spec.build(kit(T,root),{...params});rebuild=false;
        }
        if(playing&&hasAnimation&&last){
          phase=(phase+Math.min(100,now-last)/(1000*spec.period))%1;
        }
        last=now;refresh();tick?.(phase,phase*(spec.period||1));
        const a=yaw*deg,b=pitch*deg,r=distance/zoom;
        camera.position.set(r*Math.sin(a)*Math.cos(b),r*Math.sin(b),r*Math.cos(a)*Math.cos(b));
        camera.lookAt(0,0,0);
        gl.render(scene,camera);
        warning.hidden=true;
        if(playing&&hasAnimation)drawSoon();
      }catch(error){console.warn('Could not draw '+reel.id,error);fallback()}
    }
    function listen(){last=0;drawSoon()}
    function lost(e){e.preventDefault();fallback()}
    document.addEventListener('visibilitychange',listen);
    canvas.addEventListener('webglcontextlost',lost);
    center();refresh();measure();
    needThree().then(lib=>{
      if(dead||failed)return;
      // A disabled GPU is a supported mode. Test this canvas directly so
      // Three.js does not keep retrying a context the device cannot supply.
      const opts={antialias:true,alpha:true,powerPreference:'low-power'};
      const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
      if(!context)return fallback();
      T=lib;
      gl=new T.WebGLRenderer({canvas,context,...opts});
      gl.setClearColor(0,0);
      scene=new T.Scene();camera=new T.PerspectiveCamera(36,1,.04,300);
      scene.add(new T.HemisphereLight(0xd8ebff,0x8790b7,1.52));
      function light(color,intensity,x,y,z){
        const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);
      }
      light(0xfff4e6,2.22,-3,5,4);
      light(0x80daff,2.55,3,2,-3);
      light(0xffcc9b,.75,4,-3,2);
      resize=new ResizeObserver(fit);resize.observe(viewport);
      if(w.IntersectionObserver){
        observer=new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;listen()});
        observer.observe(viewport);
      }
      fit();
    }).catch(fallback);
    return ()=>{
      dead=true;pointers.clear();
      document.removeEventListener('visibilitychange',listen);
      canvas.removeEventListener('webglcontextlost',lost);shutdown();
    };
  }
  w.MCModels={register,get:id=>registry.get(id),mount,kit,needThree,dispose};
})(window);
