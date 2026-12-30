/* A single persistent camera for the STEM shell. The original nebula exposures
   stay in the image compositor. Draw stars once, then move the four planes by
   different amounts during a short turn. Nothing behind the lesson ticks. */
(function(w,d){
 'use strict';
 const art={
   chemistry:'science',biology:'habitats',botany:'math',programming:'digital',
   mathematics:'proof',physics:'quantum',astronomy:'chance',engineering:'engineering',
   'earth-science':'earth','data-science':'tech',ai:'travel',U08:'creative',U13:'puzzles',U14:'space',U15:'everyday'
 };
 const survey=new Set(['statistics','country','city','test','diagnostic','bridges','statistics-films']);
 const reduced=w.matchMedia('(prefers-reduced-motion: reduce)');
 const compact=w.matchMedia('(pointer: coarse)');
 const connection=w.navigator.connection;
 const memory=w.navigator.deviceMemory;
 function settings(){
   let pref;
   try{pref=w.VGRadio?.display?.()||JSON.parse(w.localStorage.getItem('mathcosmos-display'))}catch{}
   const small=compact.matches||Math.min(w.innerWidth,w.innerHeight)<670;
   const light=!!connection?.saveData||memory<=4||pref?.detail==='low';
   const detail=light?'low':pref?.detail==='high'?'high':'auto';
   return {small,light,detail,still:reduced.matches||!!pref?.reduced||light};
 }
 function scene(where,id){
   const stats=survey.has(where), title=where==='statistics';
   const work=['lesson','test','city','diagnostic','statistics-films','field','study'].includes(where);
   const study=where==='field'&&w.FieldLessons?.[id];
   const u=study?.city?w.FieldStudio?.universe(study):where.startsWith('field-')||['world','district','study','dossier'].includes(where)?w.STEMSyllabus?.universes.find(k=>k.id===id?.slice(0,3)):null;
   const subject=u?(u.legacy||u.id):where==='subject'?id:where==='lesson'?id?.split('.')[0]:
     where==='planet'?w.STEMRoutes?.planets().find(p=>p.realm===id)?.subject:null;
   const field=stats||subject==='mathematics'?'math':
     subject&&Object.prototype.hasOwnProperty.call(art,subject)?art[subject]:'core';
   const view=work?'work':title?'atlas':where==='map'?'map':'overview';
   // Coordinates are camera displacements, independent of task data or scores.
   const [x,y]=work?[.78,-.75]:title?[.21,.6]:stats?[.5,-.14]:
     where==='map'?[-.9,.38]:[-.25,-.25];
   // Only canonical course IDs may select a local portrait. The telescope
   // already has a full observatory, with its own direction of light.
   const course=where==='city'&&id!=='frequency'?w.STEMSyllabus?.firstPlanet:
     ['study','world','district','dossier'].includes(where)?id?.slice(0,7):study?.city?.slice(0,7);
   const vista=course&&w.CourseGlobe?.vista(course);
   return {field,view,x,y,vista};
 }
 function el(kind,cls,parent){
   const node=d.createElement(kind);
   node.className=cls;
   if(parent)parent.append(node);
   return node;
 }
 function planet(parent,cls){
   const im=el('img','cd-planet '+cls,parent);
   im.alt='';im.draggable=false;im.decoding='async';
   im.onload=()=>{im.hidden=false};
   im.onerror=()=>{im.hidden=true};
   return im;
 }
 // Allocate at measured device resolution within a physical pixel budget.
 function expose(canvas,width,height,device,quality){
   const {small,light,detail}=quality;
   const limit=light?1050000:small?2650000:detail==='high'?5500000:4000000;
   const ratio=Math.min(device,Math.sqrt(limit/(width*height)),4096/Math.max(width,height));
   const pw=Math.max(1,Math.floor(width*ratio)),ph=Math.max(1,Math.floor(height*ratio));
   canvas.width=pw;canvas.height=ph;
   const g=canvas.getContext('2d');
   if(!g){canvas.dataset.stars='0';return}
   let seed=712221;
   const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const hues=['#c5e0ff','#eaf3ff','#fffbed','#ffe1b4','#b1cbff'];
   const area=width*height;
   // The far exposure already contains the dimmest stars. A nearer, sparser
   // population gets pixel-aligned cores and occasional optical diffraction.
   const count=Math.min(light?2400:small?4700:9300,Math.round(area/(light?330:170)));
   g.globalCompositeOperation='lighter';
   for(let i=0;i<count;i++){
     const x=Math.floor(rand()*pw),y=Math.floor(rand()*ph),v=rand()**5;
     const size=Math.max(1,Math.round((.36+v*.78)*ratio));
     g.globalAlpha=.12+.69*v;
     g.fillStyle=hues[Math.floor(rand()*hues.length)];
     g.fillRect(x,y,size,size);
   }
   g.globalAlpha=1;
   const bright=Math.min(light?25:105,Math.ceil(area/13200));
   for(let i=0;i<bright;i++){
     const x=Math.floor(rand()*pw)+.5,y=Math.floor(rand()*ph)+.5;
     const tint=hues[Math.floor(rand()*hues.length)],spike=i%6===1;
     const r=Math.max(4,(spike?14+10*rand():3.6+3.8*rand())*ratio);
     const glow=g.createRadialGradient(x,y,0,x,y,r);
     glow.addColorStop(0,'#fff');
     glow.addColorStop(.08,tint+'ac');
     glow.addColorStop(.18,tint+'42');
     glow.addColorStop(.58,tint+'08');
     glow.addColorStop(1,tint+'00');
     g.fillStyle=glow;g.fillRect(x-r,y-r,2*r,2*r);
     if(!spike)continue;
     g.save();g.translate(x,y);g.rotate(-.13);
     for(let a=0;a<4;a++){
       g.rotate(Math.PI/2);
       const len=r*(a%2?.65:.84);
       const ray=g.createLinearGradient(0,0,len,0);
       ray.addColorStop(0,'#fff');ray.addColorStop(1,tint+'00');
       g.fillStyle=ray;
       g.beginPath();g.moveTo(0,-.54*ratio);g.lineTo(len,0);g.lineTo(0,.54*ratio);g.fill();
     }
     g.restore();
   }
   canvas.dataset.stars=String(count+bright);
 }
 let state=null;
 function mount(){
   const host=el('div','cd-sky');
   host.dataset.cosmosDepth='';
   host.setAttribute('aria-hidden','true');
   const gas=el('div','cd-distance',host);
   const stars=el('canvas','cd-stars',host);
   const far=planet(host,'cd-orbit');
   const near=planet(host,'cd-limb');
   const terrain=el('canvas','cd-horizon',host);
   terrain.hidden=true;
   near.src='orbit/earth.webp';
   el('div','cd-shade',host);
   d.body.prepend(host);
   let active,pending,retiring,retireTimer,shot,quality,raf=0,last='',lost=false,gone=false;
   let exposure='';
   function landscape(width,dpr){
     const vista=shot.vista;
     if(!vista||!w.GenesisHorizon){
       terrain.hidden=true;
       if(exposure){exposure='';terrain.width=terrain.height=1}
       return;
     }
     const h=width<=710?176:214;
     const focus=width<=710 ? .77 : vista.focus;
     const key=[vista.id,width,dpr,quality.light].join('/');
     if(key===exposure)return;
     host.style.setProperty('--cd-focus',focus*100+'%');
     host.style.setProperty('--cd-height',h+'px');
     // A single bounded exposure, shared by the approach and lesson.
     // A failed allocation leaves both the portrait and the sky in place.
     try{
       const result=w.GenesisHorizon.draw(terrain,{...vista,focus,width:width+32,height:h,dpr,low:quality.light});
       terrain.hidden=!result;
       exposure=result?key:'';
     }catch{terrain.hidden=true;exposure=''}
   }
   const off=[];
   function watch(node,event,fn){
     if(!node?.addEventListener)return;
     node.addEventListener(event,fn);
     off.push(()=>node.removeEventListener(event,fn));
   }
   function settle(){
     if(host.dataset.motion!=='still')host.dataset.motion='still';
     if(retiring){w.clearTimeout(retireTimer);drop(retiring);retiring=null}
   }
   function drop(entry){
     if(!entry)return;
     entry.field.destroy();
     entry.holder.remove();
   }
   function exposeField(width,height){
     if(!w.MCSkyfield)return;
     const name=shot.field;
     // A phone keeps the 1620 × 2880 master. High-DPI desktop displays
     // may opt into the original 7680 × 4320 exposure, never a canvas.
     const tier=quality.small?'low':quality.detail;
     if(pending?.name!==name){drop(pending);pending=null}
     if(active?.name===name){
       active.field.resize(width,height,tier);
       return;
     }
     if(!pending){
       if(retiring){w.clearTimeout(retireTimer);drop(retiring);retiring=null}
       const holder=el('div','cd-plate',gas);
       const entry=pending={name,holder};
       holder.style.opacity='0';
       entry.field=w.MCSkyfield.plate(holder,name,()=>{
         if(gone||(![active,pending].includes(entry)))return;
         host.dataset.field=name;
         host.dataset.pixels=holder.dataset.pixels;
         if(entry===active)return;
         if(active){
           if(host.dataset.motion==='move'){
             retiring=active;
             retireTimer=w.setTimeout(()=>{drop(retiring);retiring=null},570);
           }else drop(active);
         }
         active=entry;pending=null;
         holder.style.opacity='1';
       });
     }
     pending.field.resize(width,height,tier);
   }
   function render(snap){
     if(gone||!shot)return;
     quality=settings();
     const width=host.clientWidth,height=host.clientHeight;
     if(!width||!height)return;
     const dpr=Math.max(1,w.devicePixelRatio||1);
     if(snap||quality.still||d.hidden)settle();
     else host.dataset.motion='move';
     host.dataset.detail=quality.detail;
     host.dataset.view=shot.view;
     exposeField(width+40,height+40);
     landscape(width,dpr);
     const key=[width,height,dpr,quality.small,quality.detail].join('/');
     if(!lost&&last!==key){
       last=key;
       expose(stars,width+72,height+72,dpr,quality);
     }
     const shift=(node,amount)=>{
       const px=k=>Math.round(k*amount*dpr)/dpr;
       node.style.transform='translate3d('+px(shot.x)+'px,'+px(shot.y)+'px,0)';
     };
     shift(gas,13);shift(stars,31);shift(far,shot.vista?14:quality.small?22:53);shift(near,quality.small?52:105);
     if(shot.vista)shift(terrain,12);
   }
   function resize(){
     if(!gone&&!raf)raf=w.requestAnimationFrame(()=>{raf=0;render(true)});
   }
   watch(w,'resize',resize);
   watch(w,'pageshow',resize);
   watch(w,'pagehide',settle);
   watch(w,'mc-display',resize);
   watch(w,'storage',e=>{if(e.key==='mathcosmos-display')resize()});
   watch(reduced,'change',resize);watch(connection,'change',resize);
   watch(d,'visibilitychange',()=>{if(d.hidden)settle();else resize()});
   watch(w,'keydown',e=>{if(e.key==='Escape')settle()});
   watch(w,'pointerdown',settle);
   watch(stars,'contextlost',()=>{lost=true;last='';stars.dataset.stars='0'});
   watch(stars,'contextrestored',()=>{lost=false;resize()});
   return {
     setRoute(where,id){
       shot=scene(where,id);
       // Keep the Statistics approach portrait through the chapter directory.
       // Hide the previous world while its replacement loads or if it fails.
       if(shot.vista)host.dataset.world=shot.vista.id;
       else delete host.dataset.world;
       host.toggleAttribute('data-ringed',!!shot.vista?.ringed);
       const src=shot.vista?.source||(shot.view==='atlas'?'orbit/math.webp':'orbit/chance.webp');
       if(far.getAttribute('src')!==src){far.hidden=true;far.src=src}
       render(false);
     },
     settle,
     destroy(){
       gone=true;settle();w.cancelAnimationFrame(raf);
       off.forEach(fn=>fn());drop(active);drop(pending);
       terrain.width=terrain.height=1;
       host.remove();state=null;
     }
   };
 }
 // Use the original lit planet portraits on the existing buttons. Decode
 // sequentially and retain only their display-sized canvases, not eleven
 // 1280-square image elements. Links and accessible names stay on the host.
 let generation=0;
 async function replaceWorlds(root){
   const batch=++generation;
   const nodes=[...root.querySelectorAll('canvas[data-world]')];
   const dpr=Math.min(3,Math.max(1.5,w.devicePixelRatio||1));
   const widths=nodes.map(node=>node.clientWidth||180);
   nodes.forEach((node,i)=>{
     node.width=Math.max(180,Math.min(630,Math.round(widths[i]*dpr)));
     node.height=Math.round(node.width*266/360);
   });
   for(const node of nodes){
     if(generation!==batch)return;
     const name=art[node.dataset.subject||w.STEMRoutes?.subjects[Number(node.dataset.world)]?.id]||'math';
     const im=new w.Image();
     im.decoding='async';
     const ready=new Promise(resolve=>{im.onload=()=>resolve(true);im.onerror=()=>resolve(false)});
     im.src='orbit/'+name+'.webp';
     const loaded=await ready;
     if(loaded&&im.decode)await im.decode().catch(()=>{});
     if(generation!==batch||!node.isConnected)return;
     const g=node.getContext('2d');
     if(!loaded){if(g)w.MiraAtlas?.paint({querySelectorAll:()=>[node]});continue}
     const framed=['chance','proof','engineering','travel','quantum'].includes(name);
     const side=Math.floor(node.height*(framed?1.3:.94));
     node.dataset.portrait=name;
     const fallback=()=>{node.style.background='center / '+(side/node.width*100)+'% auto no-repeat url("orbit/'+name+'.webp")'};
     if(!g){fallback();continue}
     node.addEventListener('contextlost',fallback,{once:true});
     g.imageSmoothingQuality='high';
     g.drawImage(im,Math.floor((node.width-side)/2),Math.floor((node.height-side)/2),side,side);
   }
 }
 w.CosmosDepth={
   setRoute(where='map',id){(state||(state=mount())).setRoute(where,id)},
   settle(){state?.settle()},
   replaceWorlds,
   destroy(){generation++;state?.destroy()}
 };
})(window,document);
