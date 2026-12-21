/* A local orthographic scene. No network textures, device sensors or remote
   renderer. Cached stills are also the first frame and context-loss fallback. */
(function(w){
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x)), TAU=Math.PI*2;
const label=['Blue ocean and continents','Storm bands and rings','Volcanic highlands','Ice and crystal ridges','Magnetic jets and plasma'];
const scale=[1.00,.77,.97,.88,.73];
function lights(T,scene){
 const key=new T.DirectionalLight(0xfff4df,2.28);key.position.set(-5,4,2);
 const rim=new T.DirectionalLight(0x91c7ff,1.25);rim.position.set(2,1,-4);
 scene.add(new T.HemisphereLight(0xdaecff,0x313c5c,.68),key,rim);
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
function mount(parent,worlds,initial){
 const T=w.THREE,doc=w.document,mq=w.matchMedia('(prefers-reduced-motion: reduce)');
 const view=doc.createElement('div');view.className='mc-view';parent.prepend(view);
 view.tabIndex=0;view.setAttribute('role','group');
 const make=(tag,cls,txt='')=>{
   const n=doc.createElement(tag);n.className=cls;n.textContent=txt;
   if(tag==='button')n.type='button';
   else{n.setAttribute('aria-hidden','true');if(tag==='img'){n.alt='';n.draggable=false}}
   view.append(n);return n;
 };
 const backgrounds=new Map();
 const deep=make('canvas','mc-deep'),still=make('img','mc-still'),scout=make('img','mc-scout');
 scout.src='orbit/surveyor.webp';
 const canvas=make('canvas','mc-model'),motion=make('button','mc-motion'),skip=make('button','mc-skip','Skip flight');
 skip.hidden=true;
 let alive=true,id=initial,pause=mq.matches,first=true,flyAt=null,clock=0,raf=0,previous=0;
 let drag=null,spin=0,renderer=null,scene=null,camera=null,ship=null,world=null,departing=null,skyIndex=-1;
 let slow=0,quality=1;
 function cleanup(){
   if(!scene)return;
   dispose(scene);scene=null;
   renderer?.dispose();renderer?.forceContextLoss();renderer=null;
 }
 function useStatic(){
   cleanup();canvas.hidden=true;still.hidden=scout.hidden=false;
   motion.hidden=true;view.removeAttribute('tabindex');
   view.setAttribute('aria-label',worlds[id][1]+'. '+label[id]+'.');
 }
 function refresh(){
   still.src='orbit/'+worlds[id][0]+'.webp';
   view.setAttribute('aria-label',worlds[id][1]+'. '+label[id]+'. Drag sideways or use the left and right arrow keys to rotate.');
   motion.textContent=pause?'▶':'Ⅱ';
   motion.setAttribute('aria-label',pause?'Play space animation':'Pause space animation');
 }
 function backdrop(index){
   if(skyIndex===index)return;
   skyIndex=index;
   if(!w.MCDeepSpace)return;
   if(!backgrounds.has(index)){
     if(backgrounds.size>=2)backgrounds.delete(backgrounds.keys().next().value);
     backgrounds.set(index,w.MCDeepSpace.build(index,936,528));
   }
   const bg=backgrounds.get(index);
   deep.width=bg.width;deep.height=bg.height;
   deep.getContext('2d').drawImage(bg,0,0);
 }
 function body(index){
   const model=w.MCPlanet.build(T,index),pivot=new T.Group();
   pivot.add(model.object);scene.add(pivot);return {index,model,pivot};
 }
 function init(){
   if(!T?.WebGLRenderer||!w.MCPlanet||!w.MCSurveyor)throw Error('3D unavailable');
   scene=new T.Scene();
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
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
   if(first||u>.37)try{backdrop(id)}catch(e){/* The CSS sky remains in use. */}
   try{
     if(first){first=false;init()}
     if(!renderer)return;
     const width=rect.width,height=rect.height;
     if(dt>.085&&++slow>10){quality=Math.max(.56,quality*.8);slow=0}
     const resolution=Math.min(w.devicePixelRatio||1,2,1024/width)*quality;
     const pw=Math.round(width*resolution),ph=Math.round(height*resolution);
     if(canvas.width!==pw||canvas.height!==ph){
       renderer.setSize(pw,ph,false);
       camera.top=4*height/width;camera.bottom=-camera.top;camera.updateProjectionMatrix();
     }
     const r=Math.min(1.81,camera.top*.85);
     const place=(entry,x,s,turn)=>{
       entry.model.tick(clock);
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
 function preference(){setPause(mq.matches)}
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
 w.addEventListener('resize',wake);mq.addEventListener?.('change',preference);
 refresh();wake();
 return {
   fly(next){
     if(next===id)return;
     id=next;spin=0;refresh();
     if(!renderer){backdrop(id);if(!first)useStatic();wake();return}
     if(departing)dispose(departing.pivot);
     departing=world;
     try{world=body(id)}catch(e){useStatic();return}
     flyAt=pause?-2000:performance.now();skip.hidden=pause;
     if(!pause)w.VGRadio?.cue('launch');
     previous=0;wake();
   },
   destroy(){
     alive=false;cancelAnimationFrame(raf);cleanup();backgrounds.clear();
     doc.removeEventListener('scroll',wake,true);doc.removeEventListener('visibilitychange',wake);
     w.removeEventListener('resize',wake);mq.removeEventListener?.('change',preference);
   }
 };
}
w.MCFlightDeck={mount,lights};
})(window);
