/* Chase camera with moving boost gates. The course and its controls work
   without a GPU. All spatial calculations are in camera space, in seconds. */
(function(w){
  'use strict';
  const tau=2*Math.PI,clamp=t=>Math.max(0,Math.min(1,t));
  function smooth(t){const v=clamp(t);return v*v*(3-2*v)}
  function mount(stage,settings){
    const T=w.THREE,deck=w.MCFlightDeck;
    const sky=document.createElement('div'),canvas=document.createElement('canvas');
    const ship=document.createElement('img');
    ship.className='mcx-still';ship.src='orbit/surveyor.webp';ship.alt='';ship.draggable=false;
    canvas.className='mcx-gl';sky.className='mcx-cloud';
    for(const e of [canvas,sky,ship])e.setAttribute('aria-hidden','true');
    stage.prepend(sky,canvas,ship);
    const gates=[],jet=[0x55eaf6,0xd8b8ff,0xffb75b],planes=[5,7,1,4,12,10];
    let field,renderer,scene,camera,planet,craft,points,streaks,paused=false,doomed=false;
    let level,width=0,height=0,aspect=1,span=1,radius=1,pixel=0;
    let raf=0,now=0,t=0,fly=null,near=-1,finished=false,speed=1;
    const half=Math.tan(24*Math.PI/180);
    function makeGate(index){
      const ring=new T.Group(),swirl=new T.Group(),color=jet[index];
      const metal=new T.MeshStandardMaterial({color:0xa7b8c8,metalness:.85,roughness:.42});
      const dark=new T.MeshStandardMaterial({color:0x27384b,metalness:.62,roughness:.42});
      const lamp=new T.MeshBasicMaterial({color}),ice=new T.MeshBasicMaterial({color:0xffffff});
      function tube(r,size,m,y=0){
        const mesh=new T.Mesh(new T.TorusGeometry(r,size,8,96),m);
        mesh.position.z=y;ring.add(mesh);
      }
      tube(.96,.085,dark);tube(1.035,.018,metal);tube(.92,.029,lamp,.06);
      tube(.894,.008,ice,.064);tube(.865,.006,lamp,-.13);
      // The glow is a pair of radial falloffs over a dark metal frame.
      ring.add(new T.Mesh(new T.PlaneGeometry(2.7,2.7),new T.ShaderMaterial({
        uniforms:{tint:{value:new T.Color(color)}},
        vertexShader:'varying vec2 p;void main(){p=(uv-.5)*2.7;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:'varying vec2 p;uniform vec3 tint;void main(){float d=abs(length(p)-.923);float a=.37*exp(-13.*d)+.24*exp(-40.*d);gl_FragColor=vec4(tint,a);}',
        depthWrite:false,transparent:true,blending:T.AdditiveBlending
      })));
      function pieces(count,geometry,mat,r,z){
        const mesh=new T.InstancedMesh(geometry,mat,count),matrix=new T.Matrix4();
        for(let j=0;j<count;j++){
          const a=tau*j/count;
          matrix.makeRotationZ(a);matrix.setPosition(r*Math.cos(a),r*Math.sin(a),z);
          mesh.setMatrixAt(j,matrix);
        }
        swirl.add(mesh);
      }
      pieces(16,new T.BoxGeometry(.12,.08,.15),metal,1.02,.023);
      pieces(8,new T.BoxGeometry(.086,.088,.025),lamp,1.04,.109);
      pieces(4,new T.BoxGeometry(.21,.047,.04),ice,1.14,.118);
      pieces(64,new T.BoxGeometry(.038,.018,.01),lamp,.81,.035);
      ring.add(swirl);scene.add(ring);return {ring,swirl};
    }
    function init(){
      if(!T?.WebGLRenderer||!deck||settings().detail==='low')return;
      const opts={antialias:true,alpha:true,powerPreference:'low-power'};
      const gl=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
      if(!gl)return;
      renderer=new T.WebGLRenderer({canvas,context:gl,...opts});
      renderer.setClearColor(0,0);
      scene=new T.Scene();camera=new T.PerspectiveCamera(48,1,.06,105);
      camera.position.z=10;deck.lights(T,scene);
      for(let i=0;i<3;i++)gates.push(makeGate(i));
      craft=w.MCSurveyor.build(T);scene.add(craft.object);
      const n=1650;
      const coords=new Float32Array(n*3);
      let seed=27162;
      const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      for(let j=0;j<n;j++){
        const a=tau*random(),r=1.2+random()**.7*18;
        coords.set([Math.cos(a)*r,Math.sin(a)*r,random()*36-29],j*3);
      }
      const stars=new T.BufferGeometry();
      stars.setAttribute('position',new T.BufferAttribute(coords,3));
      points=new T.Points(stars,new T.PointsMaterial({size:.046,color:0xd9f1ff,
        transparent:true,opacity:.63,blending:T.AdditiveBlending,depthWrite:false}));
      scene.add(points);
      const trails=new T.BufferGeometry();trails.setAttribute('position',
        new T.BufferAttribute(new Float32Array(240*6),3).setUsage(T.DynamicDrawUsage));
      streaks=new T.LineSegments(trails,new T.LineBasicMaterial({color:0xb6ecff,transparent:true,depthWrite:false}));
      streaks.frustumCulled=false;scene.add(streaks);
    }
    function release(){
      stage.classList.remove('mcx-live');
      if(scene){deck.dispose(scene);scene=null}
      if(renderer){renderer.dispose();renderer.forceContextLoss?.();renderer=null}
      planet=craft=null;gates.length=0;
    }
    function resize(){
      const rect=stage.getBoundingClientRect();
      width=rect.width;height=rect.height;
      if(!width||!height)return;
      aspect=width/height;span=24*half*aspect;radius=Math.min(2.43,span*.121);
      field?.resize(width*1.1,height*1.1,'low');
      if(!renderer)return;
      pixel=Math.min(2.75,Math.max(1.25,w.devicePixelRatio||1),Math.sqrt(1200000/(width*height)));
      renderer.setSize(Math.round(width*pixel),Math.round(height*pixel),false);
      camera.aspect=aspect;camera.updateProjectionMatrix();
      points.material.size=.039*pixel;
    }
    function draw(step=0,dir=0){
      if(!renderer||!width||!height)return;
      const ramp=smooth(step/.65),power=Math.sin(step*Math.PI)**2;
      const move=dir*ramp*span*.314;
      const roll=power*dir;
      const bank=Math.sin(t*.64)*.045;
      for(const [j,{ring,swirl}] of gates.entries()){
        const scale=radius*(j===near?1.047:1);
        ring.scale.setScalar(scale);
        ring.position.set((j-1)*span*.314-move,24*half*.12*(1-ramp),-2+13.4*smooth(step));
        ring.rotation.y=(1-j)*.11*(1-step);
        swirl.rotation.z=(j===1?-1:1)*(.27*t+1.22*step);
        ring.visible=!finished&&step<.96;
      }
      // Two linked eases leave the ship on the centre line as it passes
      // through a ring. Its nose points down -Z in the chase camera.
      const flight=craft.object;
      const lift=smooth(step/.44)-smooth((step-.68)/.32);
      flight.position.set(dir*span*.039*Math.sin(tau*step),-1.36*(1-lift)+.056*Math.cos(.8*t),4.05-.32*power);
      flight.rotation.set(.41*(1-lift)+.11,Math.PI/2-.31*dir*Math.sin(tau*step),bank-.57*roll,'ZXY');
      flight.scale.setScalar(Math.min(1.04,.68*aspect));
      craft.tick(t,.24+power*.74);
      planet.object.position.set(17.5*aspect-.66*move,20.5,-44);
      planet.object.scale.setScalar(11.6);
      planet.tick(t+level*32);
      const pos=points.geometry.attributes.position;
      const v=streaks.geometry.attributes.position;
      streaks.visible=power>.012;streaks.material.opacity=power*.48;
      points.position.x=-move*.11;
      if(streaks.visible){
        for(let j=0;j<240;j++){
          const z=9-((51-pos.getZ(j)-step*29)%36+36)%36;
          v.setXYZ(j*2,pos.getX(j),pos.getY(j),z);
          v.setXYZ(j*2+1,pos.getX(j),pos.getY(j),z-.22-2.04*power);
        }
        v.needsUpdate=true;
      }
      renderer.render(scene,camera);
      stage.classList.add('mcx-live');
    }
    function halt(){w.cancelAnimationFrame(raf);raf=now=0}
    function wake(){
      if(!raf&&!doomed&&!document.hidden)raf=w.requestAnimationFrame(frame);
    }
    function settle(){
      const action=fly;fly=null;stage.classList.remove('mcx-flying');near=-1;now=0;
      action?.end();
    }
    function frame(time){
      raf=0;if(doomed||document.hidden)return;
      const still=settings().reduced||paused;
      if(!fly&&now&&time-now<45&&!still){wake();return}
      const dt=now?Math.min(.07,(time-now)/1000):0;now=time;
      if(!still){
        t+=dt*speed;
        if(points&&dt>0){
          const pos=points.geometry.attributes.position;
          const dist=dt*(speed*.68+(fly?8:0));
          for(let j=0;j<pos.count;j++){
            const z=pos.getZ(j)+dist;
            pos.setZ(j,z>9?z-36:z);
          }
          pos.needsUpdate=true;
        }
      }
      let step=0;
      if(fly)step=still||!renderer?1:clamp((time-fly.start)/815);
      try{draw(step,fly?fly.choice-1:0)}catch(e){release()}
      if(fly&&step>=1){settle();wake();return}
      if(fly||(renderer&&!still))wake();
    }
    function lost(){if(!doomed&&renderer){release();if(fly)settle()}}
    function sized(){try{resize()}catch(e){release()}wake()}
    function visibility(){if(document.hidden){halt();if(fly)settle()}else wake()}
    function route(number,name){
      level=number;finished=false;
      field?.destroy();field=w.MCSkyfield?.plate?.(sky,name);
      if(!field)sky.style.backgroundImage='url("orbit/sky-'+name+'.webp")';
      try{
        if(renderer){
          if(planet)deck.dispose(planet.object);
          planet=w.MCPlanet.build(T,planes[number-1],number-1);scene.add(planet.object);
        }
        resize();
      }catch(e){release()}
      wake();
    }
    canvas.addEventListener('webglcontextlost',lost);
    try{init()}catch(e){release()}
    const observer=w.ResizeObserver?new w.ResizeObserver(sized):null;
    observer?.observe(stage);
    document.addEventListener('visibilitychange',visibility);
    w.addEventListener('resize',sized);
    return {
      route,
      focus(lane){near=lane;wake()},
      pause(value){paused=value;if(paused&&fly)settle();wake()},
      read(value,won){speed=Math.min(2.2,.6+value/55);finished=won;wake()},
      jump(choice,end){
        if(doomed||fly)return;
        if(settings().reduced||paused||!renderer){end();return}
        fly={choice,end,start:performance.now()};stage.classList.add('mcx-flying');wake();
      },
      skip(){if(fly){settle();wake();return true}return false},
      destroy(){
        doomed=true;fly=null;halt();observer?.disconnect();
        canvas.removeEventListener('webglcontextlost',lost);
        document.removeEventListener('visibilitychange',visibility);
        w.removeEventListener('resize',sized);
        field?.destroy();release();
      }
    };
  }
  w.MCGateFlight={mount};
})(window);
