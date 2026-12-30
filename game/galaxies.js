/* A camera looking through the stellar neighbourhood. Positions from the HTML
   chart determine where the five destinations project at the start of a flight.
   Depth, tilt and the height distribution of the stars are in scene space. */
(function (root) {
  'use strict';
  const PI=Math.PI, TAU=PI*2;
  const min=Math.min,max=Math.max,limit=(x,a,b)=>min(b,max(a,x));
  const ease=x=>x*x*x*(10+x*(-15+6*x));
  const bodies=[
    // texture, inclination, roll, distance, tint of young stars
    ['grand-design', .81,.31,1.00, [ .42,.78,1]],
    ['flocculent', .88,-.61,1.13, [.81,.57,1]],
    ['lenticular',1.25,.42,1.20,[1,.62,.39]],
    ['cartwheel',.84,-.41,1.15,[.38,1,.88]],
    ['tidal',.65,.4,.96,[1,.49,.77]],
    ['companion',1.04,-.61,.96,[.43,.7,1]]
  ];
  // Angle, roll, depth, stellar tint, winding and number of spiral arms.
  // Only the current sector's plates are decoded. Each system keeps the
  // same camera and five target slots, including the interacting pair.
  const sectors=[bodies,[
    ['pinwheel',.57,-.16,1.05,[1,.67,.36],3.4,3],
    ['whorl',1.03,.77,1.1,[.33,.88,1],5.2,2],
    ['lens',1.19,-.36,1.24,[.37,1,.73],4,7],
    ['rose',.43,.13,1.09,[1,.45,.4],3.1,6],
    ['wheel',.85,-.42,1.14,[.72,.57,1],3.7,3],
    ['stream',.99,.59,1.14,[.95,.5,.36],-3.8,2]
  ],[
    ['orchid',.86,.48,1,[1,.45,.64],2.65,4],
    ['iris',.46,-.64,1.18,[.32,.52,1],4.8,3],
    ['edge',1.23,.28,1.15,[.49,1,.46],3.55,4],
    ['halo',.98,-.57,1.08,[1,.84,.37],4.1,3],
    ['plume',.47,.32,1.08,[.14,1,.96],4.45,2],
    ['shell',1.14,-.73,1.08,[.31,.6,1],-2.7,4]
  ]];
  function rng(seed){
    return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  }
  // The W of Cassiopeia, the Great Bear's dipper, Cygnus, Orion and Lyra.
  // The little line drawings move together with their anchor stars.
  const patterns=[
    [.16,[[0,.37],[.29,.75],[.46,.24],[.84,.46],[1,0]]],
    [.18,[[0,0],[.2,.12],[.32,.31],[.52,.37],[.6,.67],[.94,.68],[1,.41],[.52,.37]]],
    [.15,[[.12,0],[.49,.31],[1,.83],null,[0,.67],[.49,.31],[.78,.12]]],
    [.135,[[0,.08],[.39,.4],[.51,.45],[.65,.49],[1,.93],null,[.15,.91],[.39,.4],null,[.65,.49],[.87,0]]],
    [.094,[[0,0],[.4,.13],[.81,.17],[1,.74],[.58,.71],[.4,.13]]]
  ];
  function chart(w,h,line,star){
    const anchors=w>h*1.11?[[.34,.38],[.675,.58],[.665,.27],[.32,.72],[.54,.84]]:
      [[.11,.453],[.876,.603],[.91,.387],[.087,.644],[.493,.265]];
    for(const [i,[scale,points]] of patterns.entries()){
      const [x,y]=anchors[i];
      const size=min(w,h)*scale*(w>h*1.11 ? 0.82:.83);
      let prev;
      for(const pair of points){
        if(!pair){prev=null;continue}
        const p=[x*w+size*(pair[0]-.5),y*h+size*(pair[1]-.4)];
        if(prev)line(prev,p);
        star(p);prev=p;
      }
    }
  }
  function starData(i,count,sector=0){
    const body=sectors[sector][i];
    const r=rng(249+i*177+sector*601),data=new Float32Array(count*8);
    const spiral=body[5]??[4.5,3.8,4,2.75,4.85,-3.9][i],arms=body[6]??[2,5,3,4,2,2][i];
    const gaussian=()=>r()+r()+r()-1.5;
    for(let k=0,j=0;k<count;k++){
      const old=r()<.19;
      let d=old ? 0.25*r()**1.6:.065+.965*Math.pow(r(),.79);
      if(!old&&i===3&&r()<.7)d=.60+.142*gaussian();
      const angle=TAU*Math.floor(arms*r())/arms-spiral*Math.log(.16+d)-.3*i+
        gaussian()*(old?6:.32)+(r()<.22?TAU*r():0);
      const tint=old?[1,.79,.49]:body[4],white=r()**3;
      data[j++]=Math.cos(angle)*d;
      data[j++]=Math.sin(angle)*d;
      data[j++]=gaussian()*(old ? 0.29:.026+.078*r())+.024*Math.cos(angle*2)*d;
      const glow=(.21+r()**4*.82)*(1-.5*d*d)*(old ? 0.075:1);
      for(const v of tint)data[j++]=(v+(1-v)*white)*glow;
      data[j++]=.52+.68*r()+r()**18*1.5;
      data[j++]=TAU*r();
    }
    return data;
  }

  const vertex=`
    attribute vec3 radiance;
    attribute float diameter;
    attribute float phase;
    uniform float clock, pixel, distanceScale, strength, isDisc, hasBelt;
    uniform mat3 localFrame;
    varying vec3 glow;
    varying float flare;
    void main(){
      vec4 eye=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*eye;
      float ratio=distanceScale/max(-eye.z,.01);
      float fade=1.-smoothstep(10.,34.,ratio);
      glow=radiance*(.90+.10*sin(clock*(.6+fract(phase))+phase))*fade;
      // Only the far half of a rotating stream is obscured by its dust.
      // localFrame is the child disc expressed in the tilted parent frame.
      if(hasBelt>.5){
        vec3 b=localFrame*position;
        float m=(b.y+.036)/.155+.02-.06*sin(16.*b.x)-.036*sin(36.*b.x);
        float opacity=(.55*exp(-55.*m*m)+.32*exp(-15.*m*m))*(1.-smoothstep(.16,1.,abs(b.x)));
        glow*=1.-opacity*(1.-smoothstep(-.025,.025,b.z));
      }
      // Sparse blue giants get a wider diffraction kernel in the disc.
      // This branch also works when the catalog diameter is below 3 px.
      float spark=isDisc*step(2.11,diameter)*step(5.79,phase);
      flare=max(step(3.2,diameter),spark);
      glow*=strength*(1.+.83*spark);
      gl_PointSize=clamp((diameter+6.8*spark)*pixel*pow(ratio,.73),1.,48.);
    }`;
  const fragment=`
    varying vec3 glow;
    varying float flare;
    void main(){
      vec2 p=abs(gl_PointCoord*2.-1.);
      float d=dot(p,p);
      float k=exp(-d*6.75)+.19*exp(-d*3.);
      if(flare>.5){
        k=1.25*exp(-d*94.)+.23*exp(-d*9.)+.054*exp(-d*2.);
        k+=.52*exp(-min(p.x,p.y)*100.)*max(0.,1.-sqrt(d));
      }
      gl_FragColor=vec4(glow*k,1.);
    }`;

  // Bound translucent point overdraw independently of the static sky.
  // Keep the vertex order stable so the faintest layer fades in on zoom.
  function particleBudget(w,h,ratio,detail,limit=4096){
    const light=detail==='low',full=detail==='high';
    const pixels=light?980000:full?6100000:3290000;
    const dpr=min(max(light?1:full?1.6:1.2,ratio||1),light?1:full?3.5:2.9,
      Math.sqrt(pixels/(w*h)),min(6144,limit)/max(w,h));
    const density=light?.075:full?1:limitDensity(w*h*dpr*dpr);
    return {dpr,density};
  }
  function limitDensity(area){return limit(.28+area/9900000,.28,.58)}
  // Uploading seven maps and seeding six star clouds in one task froze phones
  // on every visit. Yield between the parts so that each frame stays short.
  function* scene3D(T,renderer,images,sector){
    let back=null;
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(46,1,.1,30000);
    let w,h,z,spots,dpr,budget,chartGroup;
    const pixel={value:1},clock={value:0},distanceScale={value:1000};
    function starMaterial(disc=false,dust=false){
      return new T.ShaderMaterial({uniforms:{pixel,clock,distanceScale,
        strength:{value:1},isDisc:{value:+disc},hasBelt:{value:+dust},localFrame:{value:new T.Matrix3()}},
        vertexShader:vertex,fragmentShader:fragment,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
    }
    const stars=starMaterial(),spaceStars=starMaterial();
    const maxSize=renderer.capabilities.maxTextureSize||4096;
    const baseFactor=4;
    const geo=new T.PlaneGeometry(2,2,40,40);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),r=x*x+y*y;
      pos.setZ(i,.049*x*y+.026*Math.sin(6*y)*r+.064*Math.exp(-32*r));
    }
    function tex(name){
      const map=new T.Texture(images[name]);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
      map.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy());
      // Bitmaps are decoded and flipped off the main thread.
      if(images[name].close)map.flipY=false;
      renderer.initTexture(map);images[name].close?.();return map;
    }
    const plate=tex('interstellar');
    const skymat=new T.MeshBasicMaterial({map:plate,depthWrite:false});
    skymat.color.setRGB(1.45,1.56,1.83);
    const sky=new T.Mesh(new T.PlaneGeometry(2,2),skymat);
    if(sector) {
      sky.rotation.z=sector===1?1.14:-.77;
      skymat.color.setRGB(...(sector===1?[2.2,1.15,1.26]:[1.36,2.01,1.64]));
    }
    scene.add(sky);
    yield;
    function cloud(array,material=stars){
      const shape=new T.BufferGeometry(), buffer=new T.InterleavedBuffer(array,8);
      const attr=(name,size,offset)=>shape.setAttribute(name,new T.InterleavedBufferAttribute(buffer,size,offset));
      attr('position',3,0);attr('radiance',3,3);attr('diameter',1,6);attr('phase',1,7);
      const points=new T.Points(shape,material);
      points.frustumCulled=false; points.renderOrder=4;
      return points;
    }
    function mist(map,opacity){
      return new T.Mesh(geo,new T.MeshBasicMaterial({map,opacity,transparent:true,
        blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));
    }
    // A radial emission kernel for the galactic bulges. In the edge-on
    // lenticular galaxy the near side of the disc extinguishes this light.
    const kernel=new Uint8Array(128*128*4);
    for(let i=0;i<16384;i++){
      const r=Math.hypot((i%128-63.5)/64,(Math.floor(i/128)-63.5)/64);
      const v=limit(Math.exp(-r*r*7)*.54+Math.exp(-r*r*76)*.77,0,1);
      kernel.set([255*v,237*v,214*v,255],i*4);
    }
    const flame=new T.DataTexture(kernel,128,128);
    flame.magFilter=T.LinearFilter;flame.needsUpdate=true;
    const groups=[];
    for(const [i,[name,tilt,roll,dist,rgb]] of sectors[sector].entries()){
      const group=new T.Group(),disc=new T.Group(),map=tex('galaxy-'+name);
      yield;
      const gas=mist(map,.88), stream=cloud((root.GenesisStars?.starData||starData)(i,(i===0?14500:8500)*baseFactor,sector),starMaterial(true,i===2));
      const core=mist(flame,i===2 ? 0.50:.24);
      core.scale.setScalar(i===2 ? 0.44:.265);core.renderOrder=2;
      if(i===1||i===3||i===5)core.material.color.setRGB(.67,.9,1.25);
      const halo=mist(flame,.15); halo.scale.set(1.39,1.16,1);
      halo.material.color.setRGB(...rgb);
      disc.add(gas,stream);group.add(disc,halo,core);
      if(i===2){
        // The central dust belt faces the observer, so its narrow silhouette
        // remains visible as the surrounding stars rotate behind it.
        const band=new T.Mesh(new T.PlaneGeometry(2,.155),new T.ShaderMaterial({
          vertexShader:'varying vec2 v;void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:`varying vec2 v;void main(){
            float x=v.x*2.-1.;
            float m=v.y-.48-.06*sin(16.*x)-.036*sin(36.*x);
            float a=(.55*exp(-55.*m*m)+.32*exp(-15.*m*m))*(1.-smoothstep(.16,1.,abs(x)));
            gl_FragColor=vec4(.085,.028,.018,a);
          }`,transparent:true,depthWrite:false
        }));
        band.position.y=-.036;band.renderOrder=3;group.add(band);
      }
      scene.add(group);groups.push({group,disc,stream,gas,halo,tilt,roll,dist});
      yield;
    }
    const fieldCount=8500*baseFactor,rand=rng(835+sector*93),field=new Float32Array(fieldCount*8);
    for(let i=0;i<field.length;i+=8){
      const depth=.12+rand()**.48*2.18;
      const g=(.145+.955*rand()**4)*min(1,depth*1.4),warm=rand()>.78;
      field.set([(rand()-.5)*depth*1.58,(rand()-.5)*depth*1.58,1-depth,
        (warm?1:.68)*g,.85*g,(warm ? 0.63:1)*g,(rand()>.987?9+22*rand():.87+2.18*rand()**3)*Math.pow(depth,.73),rand()*6],i);
    }
    const background=cloud(field,spaceStars);scene.add(background);
    // Draw short star trails at the midpoint of the jump. Positions are
    // relative to the camera, so the forward vanishing point follows the eye.
    const trailCount=1450, streaks=new Float32Array(trailCount*6), seeds=[];
    const trailGeo=new T.BufferGeometry();
    const coords=new T.BufferAttribute(streaks,3).setUsage(T.DynamicDrawUsage);
    trailGeo.setAttribute('position',coords);
    for(let i=0;i<trailCount;i++){
      const a=rand()*TAU,r=.036+.61*rand();
      seeds.push([Math.sin(a)*r,Math.cos(a)*r,rand(),.009+rand()**3*.09]);
    }
    const trails=new T.LineSegments(trailGeo,new T.LineBasicMaterial({
      color:0xbedaff,transparent:true,blending:T.AdditiveBlending,depthWrite:false
    }));
    trails.frustumCulled=false;trails.renderOrder=7;
    camera.add(trails);scene.add(camera);
    function transit(p){
      trails.visible=p>.045&&p<.998;
      if(!trails.visible)return;
      const weight=Math.sin(p*PI)**.65;
      trails.material.opacity=.62*weight;
      const n=Math.floor(trailCount*budget);
      for(let i=0,j=0;i<n;i++){
        const [x,y,start,stretch]=seeds[i],d=1.64-((start+1.27*p)%1)*1.60;
        streaks[j++]=x*z;streaks[j++]=y*z;streaks[j++]=-z*d;
        streaks[j++]=x*z;streaks[j++]=y*z;streaks[j++]=-z*(d+stretch*weight);
      }
      coords.needsUpdate=true;trailGeo.setDrawRange(0,2*n);
    }
    function makeChart(){
      if(chartGroup){
        scene.remove(chartGroup);
        chartGroup.children.forEach(o=>{o.geometry.dispose();if(o.material!==stars)o.material.dispose()});
      }
      const lines=[],dots=[];
      const point=([x,y])=>[(x-w/2)*1.34,(h/2-y)*1.34,-.34*z];
      chart(w,h,(p,q)=>lines.push(...point(p),...point(q)),p=>dots.push(...point(p),.63,.78,1,12,rand()*TAU));
      const shape=new T.BufferGeometry();
      shape.setAttribute('position',new T.Float32BufferAttribute(lines,3));
      const edges=new T.LineSegments(shape,new T.LineBasicMaterial({color:0x9ac8ff,opacity:.32,transparent:true,depthWrite:false}));
      chartGroup=new T.Group();chartGroup.add(edges,cloud(new Float32Array(dots)));scene.add(chartGroup);
    }
    function resize(width,height,layout,settings){
      w=width;h=height;spots=layout;
      const cap=(root.GenesisStars?.particleBudget||particleBudget)(w,h,root.devicePixelRatio,settings.detail,maxSize);
      budget=cap.density;dpr=cap.dpr;
      spaceStars.uniforms.strength.value=1/Math.sqrt(max(1,budget*baseFactor));
      renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
      pixel.value=dpr;camera.aspect=w/h;
      z=.5*h/Math.tan(23*PI/180);distanceScale.value=z;
      camera.far=z*6;camera.updateProjectionMatrix();
      sky.position.z=-2.1*z;
      // Leave enough room for the rotated sky and pointer parallax in the corners.
      if(sector){
        const side=1.72*Math.hypot(w,h);
        sky.scale.set(side,side,1);
      }else sky.scale.set(max(w*1.93,h*1.54),max(h*1.93,w*1.25),1);
      background.scale.set(w,h,z);
      background.geometry.setDrawRange(0,Math.floor(budget*fieldCount));
      makeChart();chartGroup.visible=settings.constellations;
      for(const body of groups){
        body.stream.geometry.setDrawRange(0,Math.floor(body.stream.geometry.attributes.position.count*budget));
        body.stream.material.uniforms.strength.value=1/Math.pow(max(1,budget*baseFactor),.76);
      }
    }
    const target=new T.Vector3(),destination=new T.Vector3();
    function render(t,sway,focus,flight,nav){
      clock.value=t;
      sky.visible=!back?.loaded;
      const f=flight?.progress||0,p=ease(f),pull=Math.sin(p*PI),idx=flight?.index;
      const layout=nav?.spots||spots;
      const sx=sway.x*min(30,w*.049),sy=sway.y*min(30,h*.034);
      for(const [i,g] of groups.entries()){
        const q=layout[i===5?4:i];
        const d=q.d*g.dist,interact=i>=4;
        const scale=(interact?i===4 ? 0.79:.57:1.105)*(1+.115*focus[i===5?4:i]);
        const dx=interact?i===4?-.128:.22:0,dy=interact?i===4 ? 0.093:-.108:0;
        g.group.position.set((q.x-w/2)*g.dist+d*dx,(h/2-q.y)*g.dist+d*dy,z*(1-g.dist));
        g.group.scale.setScalar(d*scale*.5);
        g.group.quaternion.identity();
        // Orient a local sky plane through its line of sight before inclining
        // the disc. Compensate perspective at the outer edges of wide screens.
        g.group.lookAt(0,0,z);g.group.rotateZ(g.roll+.033*Math.sin(.17*t+i));
        g.disc.rotation.order='XYZ';
        g.disc.rotation.x=g.tilt+.065*Math.sin(.18*t+i)+sway.y*.092;
        g.disc.rotation.y=sway.x*.13;
        g.disc.rotation.z=(i===5?-1:1)*t*(i===2 ? 0.018:.047)+.45*i;
        if(i===2){
          g.disc.updateMatrix();
          g.stream.material.uniforms.localFrame.value.setFromMatrix4(g.disc.matrix);
        }
        g.group.visible=!flight||p<.79||idx===i||(idx===4&&i===5);
        g.halo.material.opacity=.115+.13*focus[i===5?4:i];
        g.gas.material.opacity=(.9+.12*focus[i===5?4:i])*(1-.82*p*p*p);
      }
      camera.position.set(sx,sy,z);target.set(0,0,0);
      if(flight){
        const dest=groups[idx].group.position;
        destination.copy(dest);destination.z+=max(4,layout[idx].d*.04);
        camera.position.lerp(destination,p);
        camera.position.x+=min(w,h)*.069*pull;
        target.set(dest.x*p,dest.y*p,dest.z*p);
      }
      transit(p);
      camera.fov=46+9*pull;
      // Ease the off-axis view back to center as the flight takes over.
      const x=(nav?.dx||0)*(1-p),y=(nav?.dy||0)*(1-p);
      camera.zoom=1+((nav?.zoom||1)-1)*(1-p);
      camera.setViewOffset(w,h,-x,-y,w,h);
      pixel.value=dpr*Math.sqrt(camera.zoom);
      sky.position.x=-x*2.5/camera.zoom;
      sky.position.y=y*2.5/camera.zoom;
      camera.lookAt(target);
      renderer.render(scene,camera);
    }
    function destroy(){
      const items=new Set();
      scene.traverse(o=>{if(o.material)items.add(o.material);if(o.material?.map)items.add(o.material.map);if(o.geometry)items.add(o.geometry)});
      items.forEach(o=>o.dispose());renderer.dispose();renderer.forceContextLoss?.();
    }
    // Release the drawing buffer while the scene waits for the next visit.
    function rest(){renderer.setPixelRatio(1);renderer.setSize(1,1,false)}
    return {resize,render,destroy,rest,sky(plate){back=plate}};
  }
  // Keep the scenes of recent maps while another map or tab is open. Coming
  // back needs no decoding, seeding, uploads or shader compilation.
  const parked=new Map();
  const memory=root.navigator?.deviceMemory||8,room=memory<=2?1:memory<=4?2:3;
  let expiry=0,away=0;
  function drop(sector){parked.get(sector)?.view.destroy();parked.delete(sector)}
  function discard(){
    root.clearTimeout(expiry);root.clearTimeout(away);
    for(const sector of [...parked.keys()])drop(sector);
    root.MCLiquid?.drop();
  }
  function park(entry){
    drop(entry.sector);parked.set(entry.sector,entry);
    // Its pictures are gone after a context loss, even if the GPU returns.
    entry.lost=()=>{if(parked.get(entry.sector)===entry)drop(entry.sector)};
    entry.canvas.addEventListener('webglcontextlost',entry.lost);
    entry.view.sky(null);entry.view.rest();entry.canvas.remove();
    while(parked.size>room)drop(parked.keys().next().value);
    root.clearTimeout(expiry);expiry=root.setTimeout(discard,300000);
  }
  function unpark(sector){
    const entry=parked.get(sector);
    if(entry?.renderer.getContext().isContextLost())drop(sector);
    const hit=parked.delete(sector);
    // One scene is about to be shown, so one fewer may wait.
    while(parked.size>=room)drop(parked.keys().next().value);
    if(!hit)return null;
    entry.canvas.removeEventListener('webglcontextlost',entry.lost);
    return entry;
  }
  // A quick look at another app keeps them. A long one frees the memory.
  root.document?.addEventListener('visibilitychange',()=>{
    root.clearTimeout(away);if(root.document.hidden)away=root.setTimeout(discard,30000);
  });
  root.addEventListener?.('pagehide',discard);
  // Older WebViews may deny a WebGL context. Keep all five silhouettes,
  // flight and settings with a projection of the discs and a lighter sky.
  // Small pictures of all the galaxies stand in until a scene is built.
  const small={};
  const previews=Promise.all(Object.entries(root.MCGalaxyPreviews||{}).map(async([name,url])=>{
    try{small[name]=await root.createImageBitmap(blob(url))}catch(e){
      await new Promise(done=>{const img=new root.Image();img.onload=()=>{small[name]=img;done()};img.onerror=done;img.src=url});
    }
  }));
  function blob(url){
    const [head,text]=url.split(','),raw=root.atob(text),bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    const type=head.slice(5).split(';')[0];
    return new Blob([bytes],{type});
  }
  const LAYERED={loaded:true};
  // The picture of a map that was just closed, and its sky.
  let leaving=null;
  function forget(){
    if(!leaving)return;
    root.clearTimeout(leaving.timer);leaving.back?.destroy();leaving=null;
  }
  function snapshot(doc,source,w,h){
    const pic=doc.createElement('canvas'),scale=min(root.devicePixelRatio||1,2,Math.sqrt(900000/(w*h)));
    pic.width=Math.max(1,Math.round(w*scale));pic.height=Math.max(1,Math.round(h*scale));
    pic.getContext('2d',{alpha:false})?.drawImage(source,0,0,pic.width,pic.height);
    return pic;
  }
  function projection(canvas,images,sector,back,still=false){
    const ctx=canvas.getContext('2d');
    if(!ctx)return null;
    let w,h,spots,settings,dpr;
    const rand=rng(87),field=Array.from({length:3100},()=>[rand()*1.5-.25,rand()*1.5-.25,rand(),rand()]);
    function resize(width,height,layout,prefs){
      w=width;h=height;spots=layout;settings=prefs;dpr=min(1.5,root.devicePixelRatio||1);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    function render(t,sway,focus,flight,nav){
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalCompositeOperation='source-over';
      ctx.fillStyle=back?.loaded?'#000':'#030615';ctx.fillRect(0,0,w,h);
      if(images.interstellar&&!back?.loaded)ctx.drawImage(images.interstellar,0,0,w,h);
      ctx.save();
      const layout=nav?.spots||spots,e=ease(flight?.progress||0);
      if(nav){
        const k=1+(nav.zoom-1)*(1-e);
        ctx.translate(w/2+nav.dx*(1-e),h/2+nav.dy*(1-e));
        ctx.scale(k,k);ctx.translate(-w/2,-h/2);
      }
      if(flight){
        const p=layout[flight.index],zoom=1/(1-.98*e);
        ctx.translate((w*.5-p.x)*e+p.x,(h*.5-p.y)*e+p.y);
        ctx.scale(zoom,zoom);ctx.translate(-p.x,-p.y);
      }
      ctx.globalCompositeOperation='lighter';ctx.fillStyle='#d3e3ff';
      if(!still)for(const [x,y,r,depth] of field){
        ctx.globalAlpha=.15+r*.35+.1*Math.sin(t+depth*30);
        ctx.fillRect(x*w+16*depth*sway.x,y*h+16*depth*sway.y,.5+r,.5+r);
      }
      if(settings.constellations){
        ctx.strokeStyle='#7295d3';ctx.lineWidth=.7;
        chart(w,h,([x,y],[a,b])=>{ctx.globalAlpha=still?.3:.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()},
          ([x,y])=>{ctx.globalAlpha=still?.6:.92;ctx.beginPath();ctx.arc(x,y,still?.8:1.65,0,TAU);ctx.fill()});
      }
      for(const [i,[name,tilt,roll]] of sectors[sector].entries()){
        const k=min(4,i),{x,y,d}=layout[k],pic=images['galaxy-'+name];
        const diameter=d*(i===4 ? 0.78:i===5 ? 0.59:1.12)*(1+focus[k]*.13);
        const a=x+d*(i===4?-.13:i===5 ? 0.22:0),b=y+d*(i===4?-.09:i===5 ? 0.11:0);
        ctx.save();ctx.translate(a,b);ctx.rotate(-roll);
        ctx.globalAlpha=1;
        const g=ctx.createRadialGradient(0,0,0,0,0,diameter*.23);
        g.addColorStop(0,'#fffcea');g.addColorStop(.18,'#ffc88477');g.addColorStop(1,'#ffa37500');
        ctx.fillStyle=g;ctx.fillRect(-d/2,-d/2,d,d);
        ctx.scale(1,Math.cos(tilt));ctx.rotate(-.046*t-.45*i);
        if(pic)ctx.drawImage(pic,-diameter/2,-diameter/2,diameter,diameter);
        ctx.restore();
      }
      ctx.restore();
    }
    return {resize,render,destroy(){},sky(plate){back=plate}};
  }
  // Android's local WebView allows a file image as a CSS background, but
  // rejects it as a WebGL texture. Each map supplies same-document data
  // URLs, just like Core. Load the maps on the first visit that draws them.
  const loading=new Map();
  function bundle(doc,src){
    if(!loading.has(src)){
      const pending=new Promise(resolve=>{
        const script=doc.createElement('script');
        script.src=src;
        script.onload=script.onerror=()=>{script.remove();resolve()};
        doc.head.appendChild(script);
      }).finally(()=>loading.delete(src));
      loading.set(src,pending);
    }
    return loading.get(src);
  }
  // The shared backdrop comes first, since the other sectors add to its list.
  async function readDiscs(doc,sector){
    if(!root.MCDiscs)await bundle(doc,'stellar-maps.js');
    if(sector&&root.MCDiscs&&!sectors[sector].every(([name])=>root.MCDiscs['galaxy-'+name]))await bundle(doc,'orbit/discs-'+sector+'.js');
  }
  function mount(canvas,sector=0){
    if(!canvas?.getContext)return null;
    const doc=canvas.ownerDocument,T=root.THREE;
    const kept=unpark(sector);
    if(kept){
      kept.canvas.className=canvas.className;
      canvas.replaceWith(kept.canvas);canvas=kept.canvas;
    }
    let active=true,dead=false,ready=!!kept,handle=0,renderer=kept?.renderer,view=kept?.view;
    let building=0,retries=0;
    let size,nav,dirty=false,selected=-1,flight=null,now=0,t=0;
    const due=root.MCFlightDeck?.cadence?.();
    let movingUntil=0;
    function interact(){movingUntil=root.performance.now()+1200}
    const settings=()=>root.VGRadio?.display?.()||{
      reduced:!!root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,detail:'auto',constellations:true
    };
    let prefs=settings();
    const back=root.MCSkyfield?.mapPlate?.(canvas,sector,()=>{dirty=true;wake()});
    view?.sky(back);
    let under=null,old=leaving?.sector!==sector&&!prefs.reduced?leaving:null;
    if(old){
      // The old sky stays underneath until the new one has loaded.
      root.clearTimeout(old.timer);leaving=null;
      if(old.back&&back){
        canvas.parentElement.prepend(old.back.holder);
        under={back:old.back,timer:root.setTimeout(clearUnder,1100)};
      }else old.back?.destroy();
      old.back=null;
    }else forget();
    function clearUnder(){if(under){root.clearTimeout(under.timer);under.back.destroy();under=null}}
    let cover=null,covering=false,shown=0;
    const tilt={x:0,y:0},aim={x:0,y:0},focus=[0,0,0,0,0],images={};
    const listeners=[];
    function listen(host,name,fn){
      host?.addEventListener?.(name,fn,{passive:name!=='webglcontextlost'});
      listeners.push(()=>host?.removeEventListener?.(name,fn));
    }
    function halt(){root.cancelAnimationFrame(handle);handle=0;now=0;if(flight)flight.last=null;if(cover)cover.last=0}
    // Stand-in pictures cover the map from its first frame. They flow in like
    // a liquid, then fade into the live scene once it has drawn itself.
    function begin(){
      if(covering||cover||dead||!size||!back||!canvas.parentElement)return;
      if(ready&&prefs.reduced||!ready&&!sectors[sector].every(([name])=>small['galaxy-'+name]))return;
      covering=true;canvas.style.opacity='0';canvas.dataset.covered='';
      root.requestAnimationFrame(()=>{
        covering=false;
        if(dead||ready&&(flight||gone())){old=null;reveal(true);return}
        endFade();
        const picture=doc.createElement('canvas'),stand=ready?null:projection(picture,small,sector,{loaded:true},true);
        const paint=()=>{
          const [w,h,spots]=size;
          if(!stand)return snapshot(doc,canvas,w,h);
          stand.resize(w,h,spots,prefs);stand.render(0,{x:0,y:0},focus,prefs.reduced?null:flight,nav);return picture;
        };
        // The sky has its own layer. Leave it out of the picture.
        if(!stand){view.sky(LAYERED);draw(0);view.sky(back)}
        const [w,h]=size,after=paint(),liquid=prefs.reduced?null:root.MCLiquid?.get();
        cover={node:after,after,paint,w,h,time:old?760:420,elapsed:0,last:0,liquid};
        if(liquid){
          liquid.start(old?.w===w&&old.h===h?old.pic:null,after,w,h,places());
          liquid.draw(0);cover.node=liquid.canvas;
        }
        // The old picture is large, and only needed once.
        old=null;
        cover.node.className='mcs-early';canvas.after(cover.node);
        cover.handle=root.requestAnimationFrame(pour);
      });
    }
    function fly(time){
      if(flight.last!==null)flight.elapsed+=max(0,time-flight.last);
      flight.last=time;flight.progress=limit(flight.elapsed/flight.duration,0,1);
    }
    const places=()=>(nav?.spots||size[2]).slice(0,5);
    function pour(time){
      if(!cover||!active||doc.hidden)return;
      // A pause or a long frame holds the change. It never skips ahead.
      if(cover.last)cover.elapsed+=max(0,min(100,time-cover.last));
      cover.last=time;
      if(cover.liquid&&(prefs.reduced||cover.liquid.gl.isContextLost())){
        const {liquid}=cover;
        cover.node.replaceWith(cover.after);cover.node=cover.after;
        cover.node.className='mcs-early';cover.liquid=null;liquid.rest();
      }
      // The stand-in flies too, until the scene can take over.
      if(flight){fly(time);cover.stale||=!ready}
      const {liquid}=cover,p=liquid?min(1,cover.elapsed/cover.time):1;
      if(cover.stale){
        const [w,h]=size,next=cover.paint();
        if(liquid&&(cover.w!==w||cover.h!==h))liquid.start(null,next,w,h,places());
        else liquid?.after(next);
        Object.assign(cover,{w,h,stale:false,done:false});
      }
      if(!cover.done)liquid?.draw(p*p*(3-2*p));
      cover.done=p===1;
      if(ready&&(cover.done||flight)){if(shown){reveal(!!flight);return}wake()}
      cover.handle=root.requestAnimationFrame(pour);
    }
    let fading=null;
    function endFade(){
      const last=fading;fading=null;
      if(!last)return;
      last.fade.onfinish=null;last.fade.cancel();last.live.cancel();last.end();
    }
    function reveal(now=false){
      canvas.style.opacity='';delete canvas.dataset.covered;
      const last=cover;cover=null;
      if(last){
        root.cancelAnimationFrame(last.handle);endFade();
        last.end=()=>last.liquid?last.liquid.canvas.isConnected&&last.liquid.rest():last.node.remove();
        if(now||prefs.reduced||!last.node.animate)last.end();
        else{
          last.live=canvas.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-in-out'});
          last.fade=last.node.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-in-out',fill:'forwards'});
          fading=last;last.fade.onfinish=endFade;
        }
      }
      dirty=true;wake();
    }
    // Go on where a pause stopped, with the morph or with the live scene.
    function resume(){
      if(cover){root.cancelAnimationFrame(cover.handle);cover.handle=root.requestAnimationFrame(pour)}
      wake();
    }
    function wake(){
      // The hidden scene draws one frame, then waits for its entrance.
      if(cover&&shown||covering)return;
      if(!dead&&active&&!doc.hidden&&ready&&size&&!handle)handle=root.requestAnimationFrame(frame);
    }
    // The GPU can be gone a moment before the page is told. Three.js throws then.
    const gone=()=>!!renderer&&renderer.getContext().isContextLost();
    function draw(time){
      if(gone())return false;
      view.render(time,tilt,focus,prefs.reduced?null:flight,nav);return true;
    }
    function frame(time){
      handle=0;
      if(!active||dead||doc.hidden)return;
      const dt=now?min(.07,(time-now)*.001):.016;
      // Let parallax and focus settle at the active rate. Spend fewer
      // frames on slow background rotation when the map has been idle.
      const base=prefs.detail==='low'?20:30;
      const fast=renderer&&base===30&&(flight||time<movingUntil);
      const paint=due ? due(time,fast?60:base,base,!now||prefs.reduced)
        : flight||dirty||!now||dt>=(base===20 ? .047 : .029);
      if(!paint){wake();return}
      now=time;
      if(!prefs.reduced)t+=dt;
      const damp=1-Math.exp(-dt*6);
      tilt.x=prefs.reduced?0:tilt.x+(aim.x+.34*Math.sin(t*.246)-tilt.x)*damp;
      tilt.y=prefs.reduced?0:tilt.y+(aim.y+.33*Math.sin(t*.159)-tilt.y)*damp;
      focus.forEach((f,i)=>focus[i]=prefs.reduced?0:f+((i===selected?1:0)-f)*damp);
      if(flight)fly(time);
      if(back?.loaded){
        const travel=prefs.reduced?0:ease(flight?.progress||0);
        const bounded=(v,d)=>Math.tanh((v||0)/d)*d*.018;
        back.position(tilt.x*size[0]*.009+bounded(nav?.dx,size[0]),tilt.y*size[1]*.009+bounded(nav?.dy,size[1]),
          1+.1*((nav?.zoom||1)-1)+.26*travel);
      }
      if(!draw(t))return;
      shown++;
      dirty=false;
      if(!prefs.reduced&&(!flight||flight.progress<1))wake();
    }
    function resize(w,h,spots){
      if(!w||!h||spots.length!==5||dead)return;
      const first=!size;
      size=[w,h,spots];back?.resize(w,h,prefs.detail);
      if(ready){view.resize(...size,prefs);wake()}
      if(first)begin();
      else if(cover){if(ready)reveal(true);else cover.stale=true}
    }
    function pointer(e){
      if(flight||prefs.reduced||!size||e.pointerType==='touch')return;
      interact();
      const r=canvas.getBoundingClientRect();
      aim.x=limit((e.clientX-r.left)/r.width*2-1,-1,1);
      aim.y=limit(1-(e.clientY-r.top)/r.height*2,-1,1);
    }
    const hit=canvas.parentElement?.parentElement;
    listen(hit,'pointermove',pointer);
    listen(hit,'pointerdown',pointer);
    listen(hit,'pointerleave',()=>{aim.x=aim.y=0;interact()});
    listen(doc,'visibilitychange',()=>doc.hidden?halt():resume());
    listen(root,'mc-display',()=>{prefs=settings();if(prefs.reduced)endFade();if(size)resize(...size)});
    // Uploaded bitmaps are gone after a context loss. Start again on a clean
    // canvas, then settle for the 2D projection if the GPU keeps failing.
    function lost(e){
      e.preventDefault();
      if(dead||e.target!==canvas)return;
      halt();root.cancelAnimationFrame(building);
      ready=false;view=null;renderer=null;retries++;
      const next=canvas.cloneNode(false);
      delete next.dataset.renderer;
      canvas.replaceWith(next);canvas=next;shown=0;back?.attach(next);
      if(cover)reveal(true);
      endFade();begin();prepare();
    }
    const keys=['interstellar',...sectors[sector].map(([name])=>'galaxy-'+name)];
    function finish(next){
      view=next;
      if(!view)return;
      canvas.dataset.renderer=renderer?'three':'canvas';
      ready=true;
      // Not resize(): that would cut a running morph short.
      if(size){view.resize(...size,prefs);wake()}
    }
    const flat=()=>{renderer=null;finish(projection(canvas,images,sector,back))};
    async function build(target){
      let bitmaps=images;
      if(root.createImageBitmap)try{
        const decoded=[];
        for(const k of keys){
          // Only a Blob is decoded off the main thread. An image element is decoded in this task.
          decoded.push(await root.createImageBitmap(blob(images[k].src),{imageOrientation:'flipY',premultiplyAlpha:'none'}));
          if(dead||target!==canvas){decoded.forEach(b=>b.close());return}
        }
        bitmaps=Object.fromEntries(keys.map((k,i)=>[k,decoded[i]]));
      }catch(e){/* The images themselves upload more slowly. */}
      if(dead||target!==canvas)return;
      try{
        const opts={alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'};
        const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
        if(context)renderer=new T.WebGLRenderer({canvas,context,...opts});
      }catch(e){renderer=null}
      if(!renderer){flat();return}
      canvas.addEventListener('webglcontextlost',lost);
      const parts=scene3D(T,renderer,bitmaps,sector);
      const step=()=>{
        if(dead||target!==canvas)return;
        const until=root.performance.now()+5;
        let part;
        do part=parts.next();while(!part.done&&root.performance.now()<until);
        if(!part.done){building=root.requestAnimationFrame(step);return}
        building=0;part.value.sky(back);finish(part.value);
      };
      building=root.requestAnimationFrame(step);
    }
    function prepare(){
      if(T&&retries<3&&keys.every(k=>images[k])&&root.WebGLRenderingContext)build(canvas);
      else flat();
    }
    if(kept)canvas.addEventListener('webglcontextlost',lost);
    else previews.then(()=>{if(!ready)begin()});
    // A kept scene still needs its source images in case the context is lost.
    readDiscs(doc,sector).then(()=>dead?null:Promise.all(keys.map(name=>new Promise(resolve=>{
      const url=root.MCDiscs?.[name];
      if(!url){resolve();return}
      const img=new root.Image();img.decoding='async';
      img.onload=()=>{images[name]=img;resolve()};
      img.onerror=()=>resolve();
      img.src=url;
    })))).then(()=>{if(!dead&&!ready&&!renderer)prepare()});
    return {
      resize,
      setView(next){
        nav=next;dirty=true;interact();
        if(cover){if(ready)reveal(true);else cover.stale=true}
        wake();
      },
      focus(i){selected=i;interact();wake()},
      enter(index,duration){flight={index,duration,last:root.performance.now(),elapsed:0,progress:0};if(cover&&ready)reveal(true);wake()},
      cancel(){selected=-1;flight=null;wake()},
      setActive(visible){active=visible;if(active)resume();else halt()},
      destroy(){
        const keep=!prefs.reduced&&!flight&&!doc.hidden&&size&&back?.loaded&&(cover?!cover.liquid?.gl.isContextLost():ready&&renderer&&shown&&!gone());
        if(keep){
          forget();back.release();
          if(!cover)draw(t);
          leaving={sector,w:size[0],h:size[1],back,pic:snapshot(doc,cover?cover.node:canvas,size[0],size[1]),timer:root.setTimeout(forget,500)};
        }
        dead=true;halt();root.cancelAnimationFrame(building);if(!keep)back?.destroy();listeners.forEach(f=>f());
        old=null;clearUnder();
        reveal(true);endFade();
        canvas.removeEventListener('webglcontextlost',lost);
        if(ready&&renderer&&!doc.hidden&&!renderer.getContext().isContextLost())park({canvas,renderer,view,sector});
        else if(view)view.destroy();
        else if(renderer){renderer.dispose();renderer.forceContextLoss?.()}
        view=renderer=null;
      }
    };
  }
  root.MCGalaxies={mount};
  if(typeof module!=='undefined'&&module.exports)module.exports={bodies,sectors,starData,chart,ease,particleBudget};
})(typeof window==='undefined'?globalThis:window);
