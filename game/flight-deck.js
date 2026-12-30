/* A local orthographic scene. No network textures, device sensors or remote
   renderer. Cached stills are also the first frame and context-loss fallback. */
(function(w){
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x)), TAU=Math.PI*2;
const label=['Blue ocean and continents','Storm bands and rings','Volcanic highlands','Ice and crystal ridges','Magnetic jets and plasma'];
const scale=[1.00,.77,.97,.88,.73];
for (const [description,,factor] of w.MCSectors?.terrain||[]){
 label.push(description);scale.push(factor);
}
// Pace drawing only. The scenes keep their own wall clocks for flight,
// playback and rotation. Preserve deadline overshoot on 90/120/144 Hz panels.
function cadence(){
 const compact=w.matchMedia?.('(pointer: coarse), (max-width: 720px), (max-height: 440px)');
 const nav=w.navigator;
 const limited=nav?.deviceMemory<=4||nav?.hardwareConcurrency<=4||nav?.connection?.saveData;
 let due=0,rate=0,last=0,frames=0,spent=0,retry=0;
 return function ready(now,preferred,conservative,force=false){
   const fps=limited||compact?.matches||now<retry?conservative:preferred;
   const step=1000/fps,dt=now-last;
   if(!force&&fps===rate&&now+1<due)return false;
   // Base pressure on drawn intervals, excluding pauses and initial builds.
   // Retry after five seconds if a sustained slowdown reduced the rate.
   if(!force&&rate===60&&fps===60&&dt>0&&dt<250){
     spent+=Math.min(50,dt);
     if(++frames===36){
       if(spent>36*22)retry=now+5000;
       frames=spent=0;
     }
   }else frames=spent=0;
   due=(force||rate!==fps||now>=due+step?now:due)+step;
   last=now;rate=fps;
   return true;
 };
}
function lights(T,scene){
 const key=new T.DirectionalLight(0xfff4df,2.28);key.position.set(-5,4,2);
 const rim=new T.DirectionalLight(0x91c7ff,1.25);rim.position.set(2,1,-4);
 scene.add(new T.HemisphereLight(0xdaecff,0x313c5c,.68),key,rim);
}
function createRenderer(T,canvas,antialias){
 const opts={alpha:true,antialias,powerPreference:'low-power'};
 const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
 if(!context)throw Error('3D unavailable');
 return new T.WebGLRenderer({canvas,context,...opts});
}
// Budget the physical drawing buffer, not the CSS layout. The landing view
// also uses multisampling, so it gets a smaller pixel budget than the chart.
function fitPixels(renderer,width,height,detail,quality,landing){
 const limit=Math.min(4096,renderer.capabilities?.maxTextureSize||2048);
 const high=detail==='high',light=detail==='low';
 const budget=landing?(high?1800000:1150000):
   limit<=2048?1400000:high?4600000:3100000;
 // Supersample a 1x screen to keep ring edges smooth without MSAA on the chart.
 const dpr=light?1:Math.min(Math.max(w.devicePixelRatio||1,high?2:1.5),high?4:3);
 const scale=Math.min(dpr,Math.sqrt(budget/(width*height)),
   (light?640:limit)/Math.max(width,height))*quality;
 return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
}
function dispose(node){
 if(!node)return;
 const assets=new Set();
 node.traverse(part=>{
   if(part.geometry)assets.add(part.geometry);
   if(part.isInstancedMesh)assets.add(part);
   for(const m of [].concat(part.material||[])){
     for(const v of Object.values(m))if(v?.isTexture)assets.add(v);
     for(const u of Object.values(m.uniforms||{}))if(u.value?.isTexture)assets.add(u.value);
     assets.add(m);
   }
 });
 assets.forEach(x=>x.dispose?.());node.removeFromParent();
}
// The planet selector shares a single transparent scene behind the buttons.
// Allocate terrain only near the visible area. Each button retains its local
// still in case WebGL is off, the GPU context is lost, or the player scrolls.
function system(canvas,targets){
 const T=w.THREE;
 if(!T?.WebGLRenderer||!w.MCPlanet)return;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,1,0,1,900);
 camera.position.z=400;
 const models=new Map(),chart=canvas.parentElement||canvas;
 const map=canvas.closest?.('.mc-system'),ready=cadence();
 let margin=0,quality=1,detail,pose;
 let renderer,layout,width,raf=0,time=0,last=0,paused=true,dead=false,slow=0;
 function destroy(){
   if(dead)return;
   dead=true;
   w.cancelAnimationFrame(raf);
   canvas.removeEventListener('webglcontextlost',destroy);
   targets.forEach(t=>t.button.classList.remove('mcs-rendered'));
   dispose(scene);models.clear();
   renderer?.dispose();renderer?.forceContextLoss();canvas.remove();
 }
 function wake(){
   if(!dead&&!paused&&!raf&&layout)raf=w.requestAnimationFrame(frame);
 }
 function frame(now){
   raf=0;
   if(dead||paused)return;
   // The selector rotates slowly at rest. During approach redraw its
   // planets in step with the flight overlay until the destination opens.
   const flying=!!map?.dataset.flying;
   if(!ready(now,flying?60:30,flying?30:15,!last)){wake();return}
   const requested=w.VGRadio?.display?.().detail||'auto';
   if(detail!==requested){detail=requested;quality=1;slow=0}
   // Degrade resolution before falling back to posters on a slow GPU.
   if(last&&now-last>(quality>.56?105:170)){
     if(++slow>=5){
       if(quality<=.56){destroy();return}
       quality=Math.max(.56,quality*.74);slow=0;
     }
   }else slow=0;
   if(last)time+=Math.min(.12,(now-last)/1000);
   last=now;
   try{
     const rect=chart.getBoundingClientRect();
     if(!rect.width||!rect.height){wake();return}
     if(!renderer){
       renderer=createRenderer(T,canvas,false);
       canvas.addEventListener('webglcontextlost',destroy);
       renderer.setClearColor(0,0);
       // The first planet waits for the next frame, so that neither is long.
       last=0;wake();return;
     }
     const h=layout.h;
     // Keep a rolling strip behind the buttons. The CSS and camera offsets
     // move together inside the chart, so native scroll stays in sync even
     // between frames. Overscan includes the widest rings and polar jets.
     const height=Math.min(h,w.innerHeight+2*margin);
     const top=Math.max(0,Math.min(h-height,Math.round(-rect.top)-margin));
     if(!pose||pose.top!==top||pose.height!==height||pose.width!==width||pose.h!==h){
       pose={top,height,width,h};
       if(canvas.style){
         canvas.style.top=top+'px';
         canvas.style.height=height+'px';
       }
       camera.right=width;camera.top=h-top;camera.bottom=h-top-height;camera.updateProjectionMatrix();
     }
     const [pw,ph]=fitPixels(renderer,width,height,detail,quality,false);
     if(canvas.width!==pw||canvas.height!==ph)renderer.setSize(pw,ph,false);
     // One new planet per frame. The others keep their stills until their turn.
     let built=false;
     for(const [i,{x,y,d}] of layout.spots.entries()){
       let model=models.get(i);
       const visible=rect.top+y+d>0&&rect.top+y-d<w.innerHeight;
       if(!visible){if(model)model.object.visible=false;continue}
       if(!model){
         if(built)continue;
         built=true;
         const {index,variant,button}=targets[i];
         model=w.MCPlanet.build(T,index,variant,{dormant:button.dataset?.station==='dark'});
         models.set(i,model);scene.add(model.object);
       }
       model.object.visible=true;
       model.object.position.set(x,h-y,0);
       model.object.scale.setScalar(d*.5);
       model.tick(time+targets[i].variant*13);
     }
     renderer.render(scene,camera);
     models.forEach((m,i)=>targets[i].button.classList.toggle('mcs-rendered',m.object.visible));
     // Building is not a sign of a slow GPU, so leave it out of the timing.
     if(built)last=slow=0;
   }catch(e){destroy();return}
   wake();
 }
 return {
   resize(cssWidth,positions){
     width=cssWidth;layout=positions;
     margin=Math.ceil(2*Math.max(0,...positions.spots.map(p=>p.d)));
     wake();
   },
   setActive(value){
     paused=!value;
     if(paused){w.cancelAnimationFrame(raf);raf=last=0}
     else wake();
   },
   destroy
 };
}
function mount(parent,worlds,initial,variant=0,systemIndex=initial,planetName=''){
 const T=w.THREE,doc=w.document,mq=w.matchMedia('(prefers-reduced-motion: reduce)');
 const view=doc.createElement('div');view.className='mc-view';parent.prepend(view);
 view.tabIndex=0;view.setAttribute('role','group');
 const make=(tag,cls,txt='')=>{
   const n=doc.createElement(tag);n.className=cls;n.textContent=txt;
   if(tag==='button')n.type='button';
   else{n.setAttribute('aria-hidden','true');if(tag==='img'){n.alt='';n.draggable=false}}
   view.append(n);return n;
 };
 const deep=make('div','mc-deep'),still=make('img','mc-still'),scout=make('img','mc-scout');
 // Carry the same sky into orbit even when the next planet has different terrain.
 const sky=w.MCSkyfield?.plate?.(deep,systemIndex);
 const description=()=>[planetName,worlds[systemIndex][1],label[id]].filter(Boolean).join('. ');
 scout.src='orbit/surveyor.webp';
 const canvas=make('canvas','mc-model'),motion=make('button','mc-motion'),skip=make('button','mc-skip','Skip flight');
 skip.hidden=true;
 const settings=()=>w.VGRadio?.display?.()||{reduced:mq.matches,detail:'auto'};
 let {reduced,detail}=settings();
 let alive=true,id=initial,pause=reduced,first=true,flyAt=null,clock=0,raf=0,previous=0;
 let drag=null,spin=0,renderer=null,scene=null,camera=null,ship=null,world=null,departing=null;
 let slow=0,quality=1;
 function cleanup(){
   if(!scene)return;
   dispose(scene);scene=null;
   renderer?.dispose();renderer?.forceContextLoss();renderer=null;
 }
 function useStatic(){
   cleanup();canvas.hidden=true;still.hidden=scout.hidden=false;
   motion.hidden=true;view.removeAttribute('tabindex');
   view.setAttribute('aria-label',description()+'.');
 }
 function refresh(){
   still.src='orbit/'+worlds[id][0]+'.webp';
   still.style.filter=variant?'hue-rotate('+variant*137.51+'deg)':'';
   view.setAttribute('aria-label',description()+'. Drag sideways or use the left and right arrow keys to rotate.');
   motion.textContent=pause?'▶':'Ⅱ';
   motion.setAttribute('aria-label',pause?'Play space animation':'Pause space animation');
 }
 function body(index){
   const model=w.MCPlanet.build(T,index,variant),pivot=new T.Group();
   pivot.add(model.object);scene.add(pivot);return {index,model,pivot,variant};
 }
 function init(){
   if(!T?.WebGLRenderer||!w.MCPlanet||!w.MCSurveyor)throw Error('3D unavailable');
   scene=new T.Scene();
   renderer=createRenderer(T,canvas,true);
   renderer.setClearColor(0,0);renderer.autoClear=true;
   camera=new T.OrthographicCamera(-4,4,2,-2,.1,50);camera.position.z=12;
   lights(T,scene);
   ship=w.MCSurveyor.build(T);scene.add(ship.object);
   world=body(id);
 }
 function wake(){if(!raf&&alive&&!doc.hidden)raf=requestAnimationFrame(frame)}
 function frame(time){
   raf=0;
   if(!alive||doc.hidden)return;
   const rect=view.getBoundingClientRect();
   if(!rect.width||!rect.height||rect.bottom<0||rect.top>innerHeight){previous=0;return}
   sky?.resize(rect.width*1.08,rect.height*1.08,detail);
   if(!pause&&previous&&time-previous<(flyAt==null?39:28)){wake();return}
   const dt=previous?Math.min(.12,(time-previous)/1000):0;
   previous=time;
   if(!pause)clock+=dt;
   const u=flyAt==null||pause?1:clamp((time-flyAt)/1700),burn=Math.sin(Math.PI*u);
   const ease=u*u*(3-2*u);
   if(u===1&&flyAt!=null){
     flyAt=null;skip.hidden=true;
     if(departing){dispose(departing.pivot);departing=null}
     w.VGRadio?.cue('dock');
   }
   try{
     if(first){first=false;init()}
     if(!renderer)return;
     const width=rect.width,height=rect.height;
     slow=dt>.085&&!pause?slow+1:0;
     if(slow>=6){quality=Math.max(.56,quality*.8);slow=0}
     const [pw,ph]=fitPixels(renderer,width,height,detail,quality,true);
     if(canvas.width!==pw||canvas.height!==ph){
       renderer.setSize(pw,ph,false);
       camera.top=4*height/width;camera.bottom=-camera.top;camera.updateProjectionMatrix();
     }
     const r=Math.min(1.81,camera.top*.85);
     const place=(entry,x,s,turn)=>{
       entry.model.tick(clock+entry.variant*13);
       entry.pivot.rotation.y=spin+turn;
       entry.pivot.position.set(x,.055,-.6);
       entry.pivot.scale.setScalar(r*scale[entry.index]*s);
     };
     if(departing)place(departing,1.77-10*ease,1+ease,1.1*ease);
     place(world,1.77+8*(1-ease),.34+.66*ease,-1.6*(1-ease));
     ship.tick(clock,burn);
     const craft=ship.object,bank=.21+.055*Math.sin(clock*.33)+burn*.57;
     craft.rotation.set(.46+.055*Math.sin(clock*.42),.54+.08*Math.sin(clock*.34)+burn*.52,bank,'ZXY');
     craft.scale.setScalar(Math.min(1.48,camera.top*.69)*(1-.34*burn));
     craft.position.set(-1.68+1.95*burn,-.18+.057*Math.sin(clock*.7)+.35*burn,3.8);
     deep.style.transform='translate3d('+(-2.5*Math.sin(clock*.045)-burn)+'%,0,0)';
     renderer.render(scene,camera);
     still.hidden=scout.hidden=true;
   }catch(e){useStatic();return}
   if(!pause)wake();
 }
 function jump(){if(flyAt!=null)flyAt=-2000;skip.hidden=true;previous=0;wake()}
 function setPause(value){pause=value;refresh();jump()}
 function preference(){
   const next=settings();
   if(next.reduced!==reduced){reduced=next.reduced;setPause(reduced)}
   if(next.detail!==detail){detail=next.detail;quality=1;slow=0;wake()}
 }
 function lost(){if(alive&&renderer)useStatic()}
 function start(e){if(e.target===view&&e.isPrimary){drag=[e.pointerId,e.clientX,spin];view.setPointerCapture(e.pointerId)}}
 function rotate(e){if(drag&&drag[0]===e.pointerId){spin=drag[2]+TAU*(e.clientX-drag[1])/Math.max(view.clientWidth,1);wake()}}
 view.addEventListener('pointerdown',start);view.addEventListener('pointermove',rotate);
 view.addEventListener('lostpointercapture',()=>{drag=null});
 view.addEventListener('keydown',e=>{
   if(e.target!==view||!['ArrowRight','ArrowLeft'].includes(e.key))return;
   spin+=e.key==='ArrowRight' ? .3 : -.3;e.preventDefault();wake();
 });
 canvas.addEventListener('webglcontextlost',lost);
 motion.onclick=()=>setPause(!pause);skip.onclick=jump;
 doc.addEventListener('scroll',wake,true);doc.addEventListener('visibilitychange',wake);
 w.addEventListener('resize',wake);w.addEventListener('mc-display',preference);mq.addEventListener?.('change',preference);
 refresh();wake();
 return {
   fly(next,nextVariant=0,nextName=''){
     planetName=nextName;
     if(next===id&&nextVariant===variant){refresh();if(!first&&!renderer)useStatic();return}
     id=next;variant=nextVariant;spin=0;refresh();
     if(!renderer){if(!first)useStatic();wake();return}
     if(departing)dispose(departing.pivot);
     departing=world;
     try{world=body(id)}catch(e){useStatic();return}
     flyAt=pause?-2000:performance.now();skip.hidden=pause;
     if(!pause)w.VGRadio?.cue('launch');
     previous=0;wake();
   },
   destroy(){
     alive=false;cancelAnimationFrame(raf);sky?.destroy();cleanup();
     doc.removeEventListener('scroll',wake,true);doc.removeEventListener('visibilitychange',wake);
     w.removeEventListener('resize',wake);w.removeEventListener('mc-display',preference);mq.removeEventListener?.('change',preference);
   }
 };
}
w.MCFlightDeck={mount,lights,system,dispose,cadence};
})(window);
