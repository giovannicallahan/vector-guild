/* A short, self-contained camera shot. The surrounding sky and the view through
   the aperture come from two different star fields. Deflection varies with
   impact parameter, so the background also bends as the camera moves. */
(function (root) {
  'use strict';
  const clamp=x=>Math.max(0,Math.min(1,x));
  function smooth(a,b,x) {
    const t=clamp((x-a)/(b-a));
    return t*t*(3-2*t);
  }
  function random(seed) {
    return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }
  function position(aspect,seconds,progress) {
    const tall=aspect<1,side=Math.min(1,aspect);
    const approach=smooth(.03,.78,progress),pass=smooth(.49,.97,progress);
    const warp=smooth(.35,.89,progress)*(1-smooth(.90,1,progress));
    // Positions are fractions of the screen, measured from the top left.
    const cx=.5+((tall?.099:.142)+.011*Math.sin(seconds*.54))*(1-approach);
    const cy=.50+((tall?-.035:.017)+.009*Math.cos(seconds*.62))*(1-approach);
    const radius=(tall?.277:.222)*side*(1+.38*approach)/(1-.962*pass);
    const fly=smooth(.015,.73,progress);
    const sx=cx-(tall?.28:aspect<1.29?.393:.34)*(1-fly)+.012*Math.cos(seconds*.66)*(1-approach);
    const sy=cy+((aspect>.65&&aspect<1.29?.15:.19)+.013*Math.sin(seconds*.79))*(1-fly)+.039*Math.sin(Math.PI*fly);
    const size=side*Math.min(tall?.425:.367,.243/aspect+.113)*(1-.59*fly)/(1+8*smooth(.55,.79,progress));
    return {cx,cy,radius,sx,sy,size,warp,fly,pass};
  }

  const screenVertex=`
    varying vec2 coord;
    void main(){
      coord=uv;
      gl_Position=vec4(position.xy,1.,1.);
    }`;
  const lensFragment=`
    varying vec2 coord;
    uniform sampler2D nearSky, farSky;
    uniform vec4 lens, travel;
    uniform float pixel;
    float sq(float x){return x*x;}
    float line(float x,float width){return 1./(1.+sq(x/width));}
    mat2 turn(float a){
      float s=sin(a),c=cos(a);
      return mat2(c,s,-s,c);
    }
    vec2 mirror(vec2 uv){return 1.-abs(2.*fract(.5*uv)-1.);}
    void main(){
      float t=travel.x, transit=travel.z;
      vec2 uv=(coord-lens.xy)*vec2(lens.w,1.);
      vec2 q=uv/lens.z;
      float r=max(length(q),.0001), d=r-1.;
      vec2 dir=q/r;
      float rim=abs(d);
      // The distant universe fills a spherical window. Two branches of
      // the lens map approach the bright ring from opposite sides.
      float turnAngle=.17*log(1.+.21/(rim+.008));
      vec2 outer=uv-dir*lens.z*.79/max(1.,r);
      vec2 back=vec2(.46+.024*sin(t*.34),.50)+turn(-.05+t*.006)*outer*vec2(.51,.93);
      vec3 field=texture2D(nearSky,mirror(back)).rgb;
      vec2 inward=turn(turnAngle-.32-.018*t)*dir;
      vec2 through=inward*(.41*r+.13*log(1.+r*.048/(rim+.016)));
      vec2 sky=vec2(.365,.388)+through*vec2(.61,1.10);
      sky+=turn(-.2)*uv*vec2(.36,.65)*transit;
      vec3 other=texture2D(farSky,mirror(sky)).rgb;
      other=other*vec3(1.19,1.25,1.64)+vec3(.012,.026,.055)*(1.-transit);
      other*=1.-.6*smoothstep(.72,1.,r);
      vec3 color=mix(other,field,step(1.,r));
      // Distant luminous matter is stretched into filaments, strongest on
      // the approaching side. Keep a visibly transparent sky at the centre.
      vec2 slant=turn(-.226)*q;
      float side=slant.y;
      float a=atan(dir.y,dir.x);
      float f=cos(18.*a-.4*t+138.*d)+.7*sin(11.*a+54.*d+.52*t);
      float weight=1./(1.+2.6*sq(dir.y-.24*dir.x));
      float spread=.07+.066*weight;
      float arc=d+.0017*f;
      vec2 grain=dir*vec2(.113,.206);
      vec3 dust=texture2D(nearSky,mirror(vec2(.43,.672)+grain*(1.+d*4.8)+vec2(t*.007,0.))).rgb;
      float light=dot(dust,vec3(.28, .56, .16));
      float plume=texture2D(farSky,mirror(vec2(.39,.674)+turn(.12*t-2.4*d)*grain*(1.37+d*1.3))).b;
      float flare=.12+.42*weight+.84*light+1.05*plume;
      vec3 ice=vec3(.28,.65,1.), gold=vec3(1.,.53,.232);
      vec3 hue=mix(ice,gold,smoothstep(-.8,.95,dir.x-.66*dir.y));
      float pin=max(pixel/lens.z,.002);
      color+=hue*(.24*line(arc,spread)+.126*line(arc,.34))*flare;
      color+=hue*line(arc,.008+.52*pin)*(.39+1.03*light);
      color+=mix(hue,vec3(1.),.66)*(line(d,.0028+pin)*1.06+line(d+.031,.0019+pin)*.39);
      color+=hue*(.09+.63*plume)*line(d-.057-.002*f,.004+.72*pin);
      color+=hue*line(d+.102,.045)*(.21+light)*(.39+plume);
      color+=hue*line(d-.15,.075)*light*plume*2.6;
      // An edge-on stream, visible around the sides and across the near rim.
      float dist=side+.13+.59/(1.+1.3*sq(slant.x));
      vec2 band=vec2(slant.x,dist);
      float gas=texture2D(farSky,mirror(vec2(.39,.3)+vec2(band.x*.12-t*.012,band.y*1.1))).b;
      float fade=.8/(1.+.13*r*r)*(1.-smoothstep(.38,1.,transit));
      float thickness=.04+.033*abs(slant.x);
      float core=line(dist+.0015*f,.0025+pin*.65);
      color+=fade*mix(vec3(.91,.72,.48),vec3(1.,.44,.225),smoothstep(-1.,1.,slant.x))*
          (line(dist,thickness)*(.04+gas*1.2)+.064*line(dist,2.6*thickness)+(.126+gas*1.22)*core);
      color+=vec3(1.,.84,.6)*line(dist,.016)*line(d,.20)*.33;
      float pulse=travel.w;
      color+=(ice*.21+vec3(.28,.23,.19))*line(d,.48)*pulse;
      color+=vec3(.30,.48,.72)*pulse*smoothstep(.62,1.,transit)/(1.+6.*dot(uv,uv));
      gl_FragColor=vec4(color,1.);
    }`;

  // Each dust grain has an azimuth, distance to the optical axis and
  // position along the flight path. The tail samples a slightly earlier
  // camera position. Streaks thus grow with relative closing speed.
  const dustVertex=`
    uniform vec4 lens, travel;
    uniform float ratio;
    attribute float tail;
    varying vec3 tint;
    void main(){
      float t=travel.x,p=travel.y,warp=travel.w;
      float depth=fract(position.z-.009*t-.055*p-1.9*pow(p,5.));
      float z=max(.012,depth);
      float a=position.x-.005*t+.23*travel.z;
      float size=fract(position.x*13.5);
      float distance=position.y/(z+tail*(.001+.16*warp*warp));
      vec2 offset=vec2(cos(a),sin(a))*distance;
      vec2 uv=lens.xy+offset/vec2(lens.w,1.);
      float alpha=smoothstep(.012,.088,depth)*(1.-smoothstep(.79,1.,depth));
      float edge=distance/lens.z;
      alpha*=mix(.14,1.,smoothstep(.85,1.1,edge)+travel.z*(1.-smoothstep(.85,1.1,edge)));
      float brightness=.35+.65*size+.18*sin(t*(.6+size)+position.y*72.);
      tint=mix(vec3(.45,.76,1.),vec3(1.,.77,.47),smoothstep(.71,.93,fract(position.z*13.)));
      #ifdef DUST_POINTS
        alpha*=.38+1.42*size*size;
        gl_PointSize=clamp(ratio*(.85+(.34+size*size*size*.85)/(.46+depth)),1.,6.);
      #else
        alpha*=warp*(1.-.95*tail)*(.26+.68*size);
      #endif
      tint*=alpha*brightness;
      gl_Position=vec4(uv*2.-1.,.99,1.);
    }`;
  const dustFragment=`
    varying vec3 tint;
    void main(){
      float weight=1.;
      #ifdef DUST_POINTS
        vec2 o=gl_PointCoord-.5;
        weight=exp(-17.*dot(o,o));
      #endif
      gl_FragColor=vec4(tint*weight,1.);
    }`;

  function particles(T,scene,uniforms,count) {
    const rand=random(74281),dots=[],lines=[],tails=[];
    for(let i=0;i<count;i++) {
      const a=rand()*Math.PI*2,r=Math.pow(rand(),.63)*.73+.003,z=rand();
      dots.push(a,r,z);
      if(i%2===0) {lines.push(a,r,z,a,r,z);tails.push(0,1);}
    }
    for(const bead of [false,true]) {
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(bead?dots:lines,3));
      g.setAttribute('tail',new T.Float32BufferAttribute(bead?new Float32Array(count):tails,1));
      const m=new T.ShaderMaterial({uniforms,defines:bead?{DUST_POINTS:1}:{},
        blending:T.AdditiveBlending,depthWrite:false,transparent:true,
        vertexShader:dustVertex,fragmentShader:dustFragment});
      const particle=bead?new T.Points(g,m):new T.LineSegments(g,m);
      particle.frustumCulled=false;
      scene.add(particle);
    }
  }

  // The Big Dipper, Cassiopeia and Orion. These figures are a navigation
  // overlay on the local sky and recede as the vessel leaves it.
  function constellations(host) {
    const layer=document.createElement('canvas');
    layer.className='mcw-guides';
    host.append(layer);
    const ctx=layer.getContext('2d');
    function figure(ox,oy,s,coords,segments) {
      ctx.strokeStyle='rgba(163,207,255,.41)';
      ctx.lineWidth=1.2;
      for(const indices of segments){
        ctx.beginPath();
        for(const i of indices) {
          const [x,y]=coords[i];ctx.lineTo(ox+x*s,oy+y*s);
        }
        ctx.stroke();
      }
      for(let i=0;i<coords.length;i++) {
        const [x,y]=coords[i],r=i%3===0?4.7:3;
        const px=ox+x*s,py=oy+y*s;
        const light=ctx.createRadialGradient(px,py,0,px,py,r*3.6);
        light.addColorStop(0,'white');light.addColorStop(.14,'#cbeaff');
        light.addColorStop(.36,'#64b5ff6b');light.addColorStop(1,'#1592fe00');
        ctx.fillStyle=light;ctx.fillRect(px-4*r,py-4*r,r*8,r*8);
      }
    }
    function paint(w,h) {
      if(!ctx)return;
      layer.width=w;layer.height=h;
      const small=Math.min(w,h)/400;
      figure(w*.043,h*.325,small,
        [[0,1],[17,8],[26,21],[38,32],[35,52],[65,66],[77,44]],[[0,1,2,3,4,5,6,3]]);
      figure(w*.945-80*small,h*.69,small,
        [[0,0],[16,25],[37,6],[57,21],[80,-13]],[[0,1,2,3,4]]);
      if(w/h>1)figure(w*.82,h*.16,small,
        [[0,6],[17,1],[43,18],[12,38],[18,43],[23,49],[-9,55],[16,82]],
        [[0,1,2,5,4,3,0],[6,3],[5,7]]);
    }
    return {paint,frame(t,p) {
      layer.style.opacity=1-smooth(.21,.65,p);
      layer.style.transform='scale('+(1+.15*p)+') translate('+
        .52*Math.sin(t*.41)+'%,'+.46*Math.cos(t*.42)+'%)';
    },release(){layer.remove();}};
  }

  function stage(host,still,sky,display) {
    const T=root.THREE;
    if (!T?.WebGLRenderer || !root.MCSurveyor || !sky) return null;
    const canvas=document.createElement('canvas');
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.06,310);
    const tangent=Math.tan(camera.fov*Math.PI/360);
    const low=display.detail==='low';
    let renderer,ship,guide,disposed=false,slow=0,budget=low?780:display.detail==='high'?1760:1350;
    let back,other;
    const uniforms={lens:{value:new T.Vector4()},travel:{value:new T.Vector4()},
      pixel:{value:1},ratio:{value:1},nearSky:{value:null},farSky:{value:null}};
    function release() {
      if (disposed) return;
      disposed=true;
      still.hidden=false;
      guide?.release();
      canvas.removeEventListener('webglcontextlost',release);
      canvas.remove();
      const assets=new Set();
      scene.traverse(part=>{
        if(part.geometry)assets.add(part.geometry);
        for(const material of [].concat(part.material||[])){
          if(material.map)assets.add(material.map);
          assets.add(material);
        }
      });
      assets.forEach(r=>r.dispose?.());
      back?.dispose();other?.dispose();
      renderer?.dispose();renderer?.forceContextLoss?.();
    }
    try {
      const opts={alpha:false,antialias:!low,powerPreference:'low-power'};
      const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
      if(!context)return null;
      renderer=new T.WebGLRenderer({canvas,context,...opts});
      back=new T.CanvasTexture(sky);
      other=new T.CanvasTexture(root.MCDeepSpace.build(4,low?512:832,low?288:468));
      uniforms.nearSky.value=back;
      uniforms.farSky.value=other;
      const space=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
        vertexShader:screenVertex,fragmentShader:lensFragment,uniforms,
        depthWrite:false,depthTest:false}));
      space.frustumCulled=false;space.renderOrder=-100;
      scene.add(space);
      particles(T,scene,uniforms,low?2100:display.detail==='high'?9800:5400);
      root.MCFlightDeck.lights(T,scene);
      const gold=new T.DirectionalLight(0xffc88a,1.7);
      gold.position.set(4,1,-2);scene.add(gold);
      ship=root.MCSurveyor.build(T);
      scene.add(ship.object);
      canvas.addEventListener('webglcontextlost',release);
      host.append(canvas);
      if(display.constellations!==false)guide=constellations(host);
    } catch (error) { release();return null; }

    function frame(t,p,delta=0) {
      if(disposed)return;
      const width=host.clientWidth,height=host.clientHeight;
      if(!width||!height)return;
      if(delta>65&&delta<500&&display.detail!=='high'&&++slow===4)budget=Math.min(800,budget);
      const aspect=width/height;
      const ratio=Math.min(2,root.devicePixelRatio||1,budget/Math.max(width,height));
      const pw=Math.round(width*ratio),ph=Math.round(height*ratio);
      if(canvas.width!==pw||canvas.height!==ph){
        renderer.setSize(pw,ph,false);
        camera.aspect=aspect;camera.updateProjectionMatrix();
        guide?.paint(pw,ph);
        uniforms.pixel.value=1/ph;uniforms.ratio.value=ratio;
      }
      const {cx,cy,radius,sx,sy,size,warp,fly,pass}=position(aspect,t,p);
      uniforms.lens.value.set(cx,1-cy,radius,aspect);
      uniforms.travel.value.set(t,p,pass,warp);
      guide?.frame(t,p);
      // Surveyor runs along local +X. Follow the turn into the throat and
      // let perspective shrink the spacecraft before the camera follows.
      const depth=1/(tangent*size),bank=Math.sin(fly*Math.PI);
      ship.object.visible=p<.779;
      ship.object.position.set((sx-.5)*2*depth*tangent*aspect,(.5-sy)*2*depth*tangent,-depth);
      ship.object.rotation.set(.59+.08*Math.sin(.93*t)-.49*fly,
        .49+.92*fly+.06*Math.cos(.75*t),.22+.53*bank+.09*Math.sin(.8*t)-.37*fly,'ZXY');
      ship.tick(t,.19+.81*smooth(0,.18,p));
      renderer.render(scene,camera);
      still.hidden=true;
    }
    return {frame,release};
  }

  // A tapered ascending motor, radio pings and two moving bands of noise.
  // Schedule on the audio clock, including when the pilot unmutes mid-flight.
  function sound(progress,seconds) {
    const C=root.AudioContext||root.webkitAudioContext;
    if (!C || root.VGFeel?.get?.().sound===false || document.hidden) return null;
    let c,out,done=false;
    function stop(){
      if(done||!c)return;
      done=true;
      if(out) {
        out.gain.cancelScheduledValues(c.currentTime);
        out.gain.setTargetAtTime(0,c.currentTime,.012);
      }
      setTimeout(()=>{if(c.state!=='closed')c.close()?.catch(()=>{});},70);
    }
    try {
      c=new C();c.resume()?.catch(stop);
      const start=c.currentTime+.025,clock=p=>start+seconds*(p-progress);
      if(progress>.975){stop();return null;}
      out=c.createGain();out.connect(c.destination);
      out.gain.setValueAtTime(0,start);out.gain.linearRampToValueAtTime(.46,start+.045);
      function curve(param,values){
        let old=values[0];
        for(const mark of values){
          if(mark[0]>=progress) {
            const u=clamp((progress-old[0])/(mark[0]-old[0]||1));
            param.setValueAtTime(old[1]+u*(mark[1]-old[1]),start);
            break;
          }
          old=mark;
        }
        for(const [p,v] of values)if(p>progress)param.linearRampToValueAtTime(v,clock(p));
      }
      function layer(node,volume,from=0,until=1,filter) {
        if(progress>=until)return;
        const g=c.createGain();
        curve(g.gain,volume);
        if(filter){node.connect(filter);filter.connect(g);}else node.connect(g);
        g.connect(out);node.start(Math.max(start,clock(from)));node.stop(clock(until));
      }
      const rev=[[0,0],[.075,.10],[.32,.033],[.56,.072],[.74,.088],[.85,.013],[1,0]];
      for(const harmonic of [1,2,3]) {
        const osc=c.createOscillator();
        curve(osc.frequency,[[0,53],[.185,88],[.45,80],[.79,180],[.93,39],[1,31]].map(([p,f])=>[p,f*harmonic]));
        layer(osc,rev.map(([p,v])=>[p,v/harmonic]));
      }
      // A detuned open fifth grows out of the drive and recedes at the
      // crossing, leaving space for the arrival pings and the first words.
      for(const f of [130.81,196,261.4,262.2,392.15,523.25]) {
        const pad=c.createOscillator();
        curve(pad.frequency,[[0,f*.994],[.24,f],[.71,f],[.89,f*.987],[1,f*.986]]);
        layer(pad,[[0,0],[.14,.009],[.38,.037],[.66,.042],[.815,.024],[.85,0]],0,.85);
      }
      for(const [from,f] of [[.039,784],[.075,1175],[.866,523.25],[.904,784]]) {
        const ping=c.createOscillator(),end=Math.min(1,from+.091);
        ping.frequency.value=f;
        layer(ping,[[from,0],[from+.003,.081],[from+.021,.027],[end,0]],from,end);
      }
      const impact=c.createOscillator();
      curve(impact.frequency,[[.79,168],[.803,108],[.855,59],[1,36]]);
      layer(impact,[[.79,0],[.799,.17],[.832,.105],[.935,0]],.79,.935);
      const buffer=c.createBuffer(2,Math.ceil(seconds*c.sampleRate),c.sampleRate);
      for(let channel=0;channel<2;channel++){
        const samples=buffer.getChannelData(channel);
        for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
      }
      for(const k of [1,3.6]) {
        const noise=c.createBufferSource(),filter=c.createBiquadFilter();
        noise.buffer=buffer;filter.type='bandpass';filter.Q.value=.72;
        curve(filter.frequency,[[0,160],[.15,390],[.40,190],[.66,410],[.81,1150],[.9,220],[1,90]].map(([p,f])=>[p,k*f]));
        layer(noise,[[0,0],[.07,.16],[.3,.067],[.62,.18],[.79,.45],[.86,.12],[.99,0],[1,0]].map(([p,v])=>[p,v/k]));
      }
      return {stop};
    } catch (error) {stop();return null;}
  }
  root.MCBridge={stage,sound,position};
})(window);
