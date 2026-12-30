/* Reuse the original survey shaders. A single globe draws on arrival and on
   user input, then sleeps. The six course links work without a graphics context. */
(function(w,d){
 'use strict';
 const looks=[
   [0,'math','#75fada'],[1,'chance','#ffc384'],[3,'proof','#bcb0ff'],
   [6,'digital','#8fdaff'],[4,'quantum','#f5adff'],[7,'engineering','#76edea'],
   [9,'travel','#ffb87d'],[8,'puzzles','#8dcaff'],[2,'science','#ff9f79'],[5,'earth','#b1f68c'],
   [10,'tech','#8edfff'],[11,'habitats','#ffd486'],[12,'space','#bba9ff'],
   [13,'creative','#87ffdc'],[14,'surveyor','#ffc6dc']
 ];
 function look(id){
   // Statistics already uses Earth in the selector. Give Arithmetic its
   // own crystal grid without reassigning any later course's terrain.
   if(id==='U01-P02')return {surface:11,portrait:'digital',color:'#ffb4df',variant:6};
   const n=w.STEMSyllabus.universes.flatMap(u=>u.planets).findIndex(p=>p.id===id)-1;
   const [surface,portrait,color]=looks[(n+looks.length)%looks.length];
   return {surface,portrait,color,variant:Math.max(0,Math.floor(n/looks.length))};
 }
 // Landmarks belong to the host's worlds. The renderer sees only a
 // camera seed, a tint and a type of distant structure.
 const sites={
   U01:'domes', U02:'dishes', U03:'spires', U04:'woods', U05:'woods',
   U06:'masts', U07:'domes', U08:'masts', U09:'dishes', U10:'turbines',
   U11:'spires', U12:'masts', U13:'domes', U14:'dishes', U15:'masts'
 };
 const landmarks={
   'U01-P01':'dishes','U01-P04':'spires','U01-P07':'turbines',
   'U02-P02':'turbines','U02-P03':'masts','U02-P04':'domes',
   'U03-P06':'woods','U04-P01':'domes','U04-P04':'domes',
   'U05-P02':'domes','U06-P01':'domes','U06-P10':'dishes',
   'U07-P04':'dishes','U08-P02':'domes','U09-P01':'spires',
   'U10-P03':'spires','U10-P04':'dishes','U11-P02':'turbines',
   'U11-P04':'woods','U12-P01':'dishes','U15-P02':'dishes'
 };
 function vista(id){
   const group=w.STEMSyllabus.universes.find(u=>u.id===id?.slice(0,3));
   if(!group?.planets.some(p=>p.id===id))return;
   const first=id===w.STEMSyllabus.firstPlanet;
   const {color,surface}=first?{color:'#75fada',surface:0}:look(id);
   const seed=Number(id.slice(1,3))*101+Number(id.slice(-2));
   return {id,seed,tint:color,style:landmarks[id]||sites[group.id],
     source:first?'orbit/math.webp':'stem/worlds/portraits/'+id+'.webp',
     ringed:[1,8,9,14].includes(surface),focus:.54+(seed*47%10)*.013};
 }
 // Use the same projection and epoch when baking the no-WebGL portrait.
 function cameraFor(T,surface){
   const camera=new T.OrthographicCamera(-1.22,1.22,1.22,-1.22,.1,12);
   if([1,8,9,14].includes(surface))camera.zoom=.70;
   else if([3,13].includes(surface))camera.zoom=.86;
   camera.position.z=5;camera.updateProjectionMatrix();
   return camera;
 }
 function mount(root,id){
   const view=root.querySelector('.pc-globe');
   if(!view)return;
   const canvas=view.querySelector('canvas'),{surface,variant}=look(id);
   let renderer=null,world,camera,scene,dead=false,frame=0,resize,angle=0,goal=0,prev=0;
   const calm=w.matchMedia('(prefers-reduced-motion: reduce)');
   const low=w.navigator.deviceMemory<=4||w.navigator.connection?.saveData||d.querySelector('[data-cosmos-depth]')?.dataset.detail==='low';
   const visible=()=>!dead&&view.isConnected&&!d.hidden;
   function release(){
     cancelAnimationFrame(frame);frame=0;resize?.disconnect();
     if(world)w.MCModels.dispose(world.object);
     world=null;renderer?.dispose();renderer=null;
     view.removeAttribute('data-ready');
   }
   function draw(now){
     frame=0;
     if(!visible()||!renderer||!world)return;
     if(low||calm.matches||Math.abs(goal-angle)<.003)angle=goal;
     else angle+=(goal-angle)*(1-Math.exp(-Math.min(90,Math.max(12,now-prev))*.010));
     prev=now;
     world.tick(9+angle*1.4);
     world.object.rotation.y=angle;
     try{renderer.render(scene,camera)}catch{release();return}
     view.dataset.ready='yes';
     if(angle!==goal)request();
   }
   function request(){
     if(!frame&&visible()&&renderer)frame=requestAnimationFrame(draw);
   }
   function size(){
     if(!renderer)return;
     const side=Math.min(low?420:850,Math.round(view.clientWidth*Math.min(w.devicePixelRatio||1,1.65)));
     if(side&&side!==canvas.width)renderer.setSize(side,side,false);
     request();
   }
   let drag;
   const move=e=>{
     if(drag&&canvas.hasPointerCapture(e.pointerId)){
       goal=drag.angle+4.7*(e.clientX-drag.x)/Math.max(1,canvas.clientWidth);
       angle=goal;request();
     }
   };
   canvas.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0||!renderer)return;
     canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,angle};
   };
   canvas.onpointermove=move;
   canvas.onlostpointercapture=()=>{drag=null};
   const turn=e=>{
     const delta=e.target.closest('[data-turn]')?.dataset.turn;
     if(delta){goal+=Number(delta)*Math.PI/3;request()}
   };
   view.addEventListener('click',turn);
   canvas.addEventListener('webglcontextlost',release);
   d.addEventListener('visibilitychange',request);
   // Show the page and its portrait first, then spend the next task on the globe.
   const painted=new Promise(resolve=>w.requestAnimationFrame(()=>w.setTimeout(resolve)));
   painted.then(()=>dead?null:w.MCModels.needThree()).then(T=>{
     if(dead||!view.isConnected)return;
     const settings={alpha:true,antialias:!low,powerPreference:'low-power',preserveDrawingBuffer:false};
     const context=canvas.getContext('webgl2',settings)||canvas.getContext('webgl',settings);
     if(!context)return;
     renderer=new T.WebGLRenderer({...settings,canvas,context});
     renderer.setClearColor(0,0);
     scene=new T.Scene();
     camera=cameraFor(T,surface);
     world=w.MCPlanet.build(T,surface,variant);
     scene.add(world.object);
     if(!calm.matches&&!low)angle=-.5;
     if(w.ResizeObserver){resize=new ResizeObserver(size);resize.observe(view)}
     size();
   }).catch(release);
   return ()=>{
     dead=true;release();
     view.removeEventListener('click',turn);
     canvas.removeEventListener('webglcontextlost',release);
     canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=null;
     d.removeEventListener('visibilitychange',request);
   };
 }
 w.CourseGlobe={look,mount,cameraFor,vista};
})(window,document);
