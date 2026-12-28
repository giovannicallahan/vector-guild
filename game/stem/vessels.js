/* Genesis experiment renderer. Uses the original Observatory's Three loader,
   object kit and lifetime management. The table owns all numerical readings. */
(function(w){
 'use strict';
 w.MiraVessels=async function mount(stage,samples,max,onFailure){
   const T=await w.MCModels.needThree();
   if(!stage.isConnected)return ()=>{};
   const canvas=stage.querySelector('canvas'),scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-2,.01,42);
   const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})||canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
   if(!gl)throw Error('Graphics unavailable');
   const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
   renderer.setClearColor(0,0);
   const root=new T.Group();scene.add(root);
   const rim=new T.DirectionalLight(0x94dcff,2.3),key=new T.DirectionalLight(0xfffff0,2.1);
   key.position.set(4,6,5);rim.position.set(-5,2,-4);
   scene.add(new T.HemisphereLight(0xeaf8ff,0x4771bb,1.5),key,rim);
   const v=(a,b)=>new T.Vector2(a,b);
   const profile=[v(.001,0),v(.77,0),v(.81,.014),v(.835,.055),v(.836,2.32),v(.85,2.35),v(.856,2.375),v(.845,2.4),v(.819,2.404),v(.801,2.388),v(.799,2.33),v(.799,.14),v(.785,.108),v(.764,.1),v(.001,.1)];
   const wall=new T.LatheGeometry(profile,64);
   const glass=new T.MeshPhongMaterial({color:0xc3ecff,specular:0xffffff,shininess:95,side:T.DoubleSide,transparent:true,opacity:.16,depthWrite:false});
   const seamless=new T.MeshStandardMaterial({color:0x203c61,roughness:.3,metalness:.7});
   const silver=new T.MeshStandardMaterial({color:0xd0e9ff,roughness:.22,metalness:.74});
   const glow=new T.MeshBasicMaterial({color:0x90edff});
   const small=new T.SphereGeometry(.065,12,10), marker=new T.MeshBasicMaterial({color:0xfff7dd,transparent:true,depthWrite:false});
   const edge=new T.MeshBasicMaterial({color:0x112550,side:T.BackSide,transparent:true,depthWrite:false});
   const put=(group,geo,mat,x,y,z,order=0)=>{
     const mesh=new T.Mesh(geo,mat);group.add(mesh);mesh.position.set(x,y,z);mesh.renderOrder=order;return mesh;
   };
   const vessels=samples.map((s,i)=>{
     const g=new T.Group();g.position.set((i-(samples.length-1)/2)*2.36,-1.05,0);root.add(g);
     const cylinder=(r,h,mat,y)=>put(g,new T.CylinderGeometry(r,r,h,64),mat,0,y,0);
     const ring=(r,t,mat,y)=>{const o=put(g,new T.TorusGeometry(r,t,8,64),mat,0,y,0);o.rotation.x=Math.PI/2;return o};
     cylinder(1.02,.18,seamless,-.12);cylinder(.97,.035,silver,-.012);
     ring(1.022,.013,glow,-.105);ring(.835,.012,glow,2.38);ring(.819,.014,silver,.05);
     put(g,wall,glass,0,0,0,3);
     const H=2.02*s.volume/max;
     const liquid=new T.MeshPhongMaterial({color:new T.Color(0x7ee5fa).lerp(new T.Color(0x0035db),Math.min(1,s.concentration/15)),shininess:65,
       transparent:true,opacity:.61,side:T.DoubleSide,depthWrite:false});
     put(g,new T.CylinderGeometry(.79,.79,H,64),liquid,0,.11+H/2,0,2);
     ring(.787,.014,glow,.11+H);
     for(let n=0;n<11;n++){
       const line=put(g,new T.BoxGeometry(n%5?.077:.17,.014,.016),silver,.608,.11+2.02*n/10,.58,4);
       line.rotation.y=.81;
     }
     const rows=Math.ceil(s.dye/4),cols=4;
     for(let n=0;n<s.dye;n++){
       const r=Math.floor(n/cols),count=Math.min(cols,s.dye-r*cols);
       const x=1.36*((n%cols+.5)/count-.5),y=.11+H*((r+.5)/rows);
       const z=.3*Math.sin(n*2.17);
       put(g,small,edge,x,y,z,5).scale.setScalar(1.32);
       put(g,small,marker,x,y,z,6);
     }
     // A stub, a shutoff valve and a stable base establish the apparatus scale.
     const tap=put(g,new T.CylinderGeometry(.057,.057,.25,16),silver,.924,.205,0);tap.rotation.z=Math.PI/2;
     put(g,new T.BoxGeometry(.13,.065,.18),new T.MeshStandardMaterial({color:0xffb953}),.946,.285,0);
     return g;
   });
   let dead=false,angle=0,frame=0;
   function draw(){
     frame=0;if(dead||document.hidden||!canvas.isConnected)return;
     const width=canvas.clientWidth,height=canvas.clientHeight;
     if(!width||!height)return;
     const a=width/height,half=Math.max(1.79,(samples.length===1?1.34:2.44)/a);
     const ratio=Math.min(2,w.devicePixelRatio||1,Math.sqrt(730000/(width*height)));
     renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);
     Object.assign(camera,{top:half,bottom:-half,left:-half*a,right:half*a});
     camera.position.set(0,2.3,9);camera.lookAt(0,.11,0);camera.updateProjectionMatrix();
     for(const g of vessels)g.rotation.y=angle;
     try{renderer.render(scene,camera)}catch{onFailure()}
   }
   const schedule=()=>{if(!dead&&!frame)frame=requestAnimationFrame(draw)};
   const observer=w.ResizeObserver?new ResizeObserver(schedule):null;
   observer?.observe(canvas);
   function turn(step){angle=step===0?0:angle+step*Math.PI/9;schedule()}
   const keydown=e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();turn(e.key==='Home'?0:e.key==='ArrowLeft'?-1:1)}};
   const lost=e=>{e.preventDefault();if(!dead)onFailure()};
   const click=e=>{const b=e.target.closest('button[data-turn]');if(b)turn(+b.dataset.turn)};
   canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('keydown',keydown);
   stage.addEventListener('click',click);document.addEventListener('visibilitychange',schedule);w.addEventListener('resize',schedule);
   schedule();
   return function dispose(){
     if(dead)return;dead=true;cancelAnimationFrame(frame);observer?.disconnect();
     canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('keydown',keydown);
     stage.removeEventListener('click',click);document.removeEventListener('visibilitychange',schedule);w.removeEventListener('resize',schedule);
     w.MCModels.dispose(root);renderer.dispose();if(!gl.isContextLost())renderer.forceContextLoss();
   };
 };
})(window);
