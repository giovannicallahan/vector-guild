/* Mechanical contact and projected occultation. Local, deterministic,
   label-free shots shared by the field introductions and workshops. */
(function(w,d){
  'use strict';
  const tau=2*Math.PI,pi=Math.PI;
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  const idx=(v,n)=>clamp(Math.trunc(Number(v)||0),0,n-1);
  const ease=x=>{const v=clamp(x,0,1);return v*v*(3-2*v)};
  const isGear=id=>id==='M18'||id==='M10';
  const alpha=25*pi/180,inv=x=>Math.tan(x)-x;
  const polar=(angle,r)=>[r*Math.cos(angle),r*Math.sin(angle)];
  function seed(v){return ()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)/4294967296)}

  // One module. Involutes on 25-degree base circles, so even the 12-tooth
  // wheel clears the usual standard-addendum undercut limit. Radial roots
  // below the base circle are a diagrammatic relief, not a cutter profile.
  function outline(n){
    const r=n/2,base=r*Math.cos(alpha),root=r-1.25,tip=r+1;
    const start=Math.max(root,base),a=Math.acos(base/start),b=Math.acos(base/tip);
    const half=t=>pi/(2*n)+inv(alpha)-inv(t)-.006/r;
    const flank=side=>{
      const pts=[polar(side*half(a),root)];
      for(let i=0;i<=7;i++){
        const t=a+(b-a)*i/7;
        if(!i&&start===root)continue;
        pts.push(polar(side*half(t),base/Math.cos(t)));
      }
      return pts;
    };
    return [...flank(-1),polar(0,tip),...flank(1).reverse()];
  }
  function contour(n){
    const line=[],profile=outline(n);
    for(let i=0;i<n;i++){
      const t=tau*i/n,c=Math.cos(t),s=Math.sin(t);
      for(const [x,y] of profile)line.push([x*c-y*s,x*s+y*c]);
    }
    return line;
  }

  function gearbox(id,t,v,experiment,motion){
    const lift=id==='M10',D=lift?12:18;
    const N=lift?[12,24,36][experiment?idx(v.gear,3):Number(t>8)]:experiment?[36,37,39,35][idx(v.gear,4)]:36;
    const cargo=lift&&(experiment?v.load!==0:t>=4);
    let turns,travel=0;
    if(!lift)turns=experiment?idx(v.turn,40):motion?ease((t-4)/4):Number(t>=4);
    else{
      // One module is the unit of length throughout the mechanism. The
      // 1.37-radius drum winds the cord up its left tangent. Stop at the
      // same seven-module lift in both ratios instead of winding through it.
      const start=experiment?0:Math.min(t,4)*40/60;
      const active=experiment?t:Math.max(0,t-8);
      if(!cargo)turns=motion?t*40/60:0;
      else if(N===12)turns=motion?start:0;
      else{
        const perTurn=tau*1.37*D/N;
        travel=motion?Math.min(7,active*40/60*perTurn):7;
        turns=(motion?start:0)+travel/perTurn;
      }
    }
    // Index one is the original driven tooth. At every integer input
    // revolution the two marked flanks meet at the common pitch point.
    const partner=(D*Math.round(turns))%N;
    return {D,N,cargo,turns,partner,driver:pi/(2*D)+tau*turns,
      output:pi+pi/(2*N)-tau*turns*D/N,lift,travel};
  }

  // Orbit coordinates stay fixed, camera elevation changes. Orthographic
  // projection gives a true radius ratio even for a foreground sphere.
  const orbit=2.06;
  function crossing(t){
    // Redistribute screen time towards conjunction. At t=1,2,3 seconds
    // the centers are -.73, 0 and +.73 stellar radii across the disk.
    const f=pi*(t-2)/4,k=Math.tan(.5*Math.asin(.73/orbit));
    return 2*Math.atan2(k*Math.sin(f),Math.cos(f));
  }
  function transit(id,t,v,experiment,motion){
    let impact=0,theta=0,r=.1,outline=0,inside=false,path=false;
    if(id==='M01'){
      if(experiment){
        r=(idx(v.diameter,4)+1)/10;
        if(idx(v.pin,2)){inside=true;outline=.1}
      }else{
        if(motion)theta=Math.asin(-1.33/orbit)*(1-ease(t/3.7));
        if(t>=8)outline=motion?.1+.1*ease((t-8)/2.2):.2;
      }
    }else if(id==='M09'){
      if(experiment){
        impact=[1.2,1,0][idx(v.sight,3)];theta=Math.asin([-1.25,0,1.25][idx(v.phase,3)]/orbit);
      }else if(motion){
        theta=crossing(Math.min(t,14));
        impact=1.2*(ease((t-3.5)/1)-ease((t-7.5)/1))+ease((t-11.5)/1);
      }else impact=t<4?0:t<8?1.2:t<12?0:1;
      path=true;
    }else{
      r=.2;
      if(experiment){
        const step=idx(v.step,11);
        const dim=[false,false,true,true,false,true,false,true,true,true,false][step];
        theta=dim?0:pi;
      }else if(t<8)theta=motion?crossing(t):0;
      else theta=pi;
    }
    const chord=experiment&&id==='M09';
    const y=chord?impact:impact*Math.cos(theta),x=orbit*Math.sin(theta);
    return {theta,impact,x,y,r,outline,inside,path,chord,front:Math.cos(theta)>0};
  }
  function shot(id,state,reduce){
    const t=clamp(Number(state.time)||0,0,16);
    const args=[id,t,state.values||{},state.mode==='experiment',!reduce&&state.motion!==false];
    return isGear(id)?gearbox(...args):transit(...args);
  }
  function frame(s,aspect){
    if(!s.D)return {scale:Math.min(.332,aspect*.31),cx:0,cy:-.015};
    const scale=Math.min(.76/(s.N+3),(s.lift?.71:.9)*aspect/(s.D+s.N+3));
    const cx=(s.lift?-.085:0)*aspect,cy=s.lift?.048:-.023;
    return {scale,cx,cy,left:-s.N/2,right:s.D/2};
  }
  function canvas(width,height,paint){
    const c=d.createElement('canvas');c.width=width;c.height=height;
    paint(c.getContext('2d'),width,height);return c;
  }
  function starfield(g,width,height){
    const r=seed(713);
    const wash=g.createLinearGradient(0,0,width,height);
    wash.addColorStop(0,'#0a192f');wash.addColorStop(.35,'#13223a');wash.addColorStop(.66,'#181327');wash.addColorStop(1,'#061021');
    g.fillStyle=wash;g.fillRect(0,0,width,height);
    for(let i=0;i<575;i++){
      const x=r()*width,y=r()*height,w=10+46*r(),v=.31+Math.sin(x*.007)*.19;
      const fog=g.createRadialGradient(x,y,0,x,y,w);
      fog.addColorStop(0,(y/height>v?'#5862ad0b':'#5786a106'));fog.addColorStop(1,'#12203900');
      g.fillStyle=fog;g.fillRect(x-w,y-w,2*w,2*w);
    }
    for(let i=0;i<3000;i++){
      const x=r()*width,y=r()*height,size=.5+1.4*r()**7;
      g.fillStyle=i%7?'#c5deff':'#ffe7ac';
      g.globalAlpha=.18+.76*r();g.fillRect(x,y,size,size);
      if(size>1.8){
        g.globalAlpha=.46;g.fillRect(x-3,y,8,.75);g.fillRect(x,y-3,.75,8);
      }
    }
    g.globalAlpha=1;
  }
  function bench(g,width,height){
    const r=seed(99);
    const wash=g.createLinearGradient(0,0,width,height);
    wash.addColorStop(0,'#16243d');wash.addColorStop(.45,'#0a111f');wash.addColorStop(1,'#213044');
    g.fillStyle=wash;g.fillRect(0,0,width,height);
    for(let y=0;y<height;y++){
      g.fillStyle='rgba(160,205,238,'+.058*r()+')';g.fillRect(0,y,width,1);
    }
    for(let i=0;i<1300;i++){
      g.fillStyle='#bad7ed0a';g.fillRect(width*r(),height*r(),4+48*r(),.8);
    }
    for(let i=0;i<3;i++){
      g.fillStyle='#030917b0';g.fillRect(0,Math.floor(height*(.1+i*.4)),width,5);
      g.fillStyle='#a7badb46';g.fillRect(0,Math.floor(height*(.1+i*.4))+6,width,1.4);
    }
    for(const x of [width*.042,width*.958]){
      for(let j=0;j<7;j++){
        const y=height*(.18+.105*j);
        g.beginPath();g.arc(x,y,6,0,tau);g.fillStyle='#030811';g.fill();
        g.beginPath();g.arc(x,y,4.3,0,tau);g.fillStyle='#3b495e';g.fill();
        g.fillStyle='#0a101d';g.fillRect(x-2,y-1,4,2);
      }
    }
    const vignette=g.createRadialGradient(width*.5,height*.5,24,width*.5,height*.5,width*.63);
    vignette.addColorStop(0,'#02112600');vignette.addColorStop(1,'#02050dc9');
    g.fillStyle=vignette;g.fillRect(0,0,width,height);
  }

  function build(T,id,bg){
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,.5,-.5,.05,200);
    const resources=new Set(),gear=isGear(id);
    const keep=x=>{resources.add(x);return x};
    const texture=c=>{const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;return t};
    scene.background=texture(bg);
    const group=(parent,x=0,y=0,z=0)=>{const p=new T.Group();p.position.set(x,y,z);parent.add(p);return p};
    const mesh=(parent,shape,mat,x=0,y=0,z=0)=>{
      const o=new T.Mesh(keep(shape),keep(mat));o.position.set(x,y,z);parent.add(o);return o;
    };
    const vector=(...xyz)=>new T.Vector3(...xyz);
    const basic=(color,extra)=>keep(new T.MeshBasicMaterial({color,...extra}));
    const root=group(scene);
    const draw=gear?engineering():eclipse();

    function engineering(){
      camera.position.z=110;
      const env=keep(new T.CubeTexture(Array.from({length:6},(_,i)=>canvas(96,96,(g,n)=>{
        const grd=g.createLinearGradient(0,0,0,n);
        grd.addColorStop(0,'#b5d8f3');grd.addColorStop(.4,'#31405b');grd.addColorStop(.55,'#121725');grd.addColorStop(1,'#49546e');
        g.fillStyle=grd;g.fillRect(0,0,n,n);
        g.fillStyle='#ffe0a5';g.fillRect(i%2?12:61,13,11,66);
        g.fillStyle='#becfe2';g.fillRect(32,12,2,72);
      }))));
      env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true;
      const brushed=texture(canvas(192,128,(g,n,h)=>{
        const r=seed(224);
        for(let y=0;y<h;y++){
          g.fillStyle='hsl(215 8% '+(76+24*r())+'%)';g.fillRect(0,y,n,1);
          g.fillStyle='#ffffff39';g.fillRect(r()*n,y,r()*72,1);
        }
      }));
      brushed.wrapS=brushed.wrapT=T.RepeatWrapping;brushed.repeat.set(.14,.14);
      function metal(color,reflectivity,specular=0x495469){
        return keep(new T.MeshPhongMaterial({color,shininess:66,specular,envMap:env,map:brushed,combine:T.AddOperation,reflectivity}));
      }
      const steel=metal(0x809ab6,.20),gold=metal(0xd28c4b,.21,0x9e6b31),edge=metal(0xf4c074,.25);
      const silver=metal(0xdce6ee,.26),blue=metal(0x1c334d,.084),oil=metal(0x061021,.027);
      const wood=metal(0xb36836,.04),amber=basic(0xffbc4c),aqua=basic(0x6ffff0);
      const shade=basic(0x030812,{transparent:true,opacity:.66,depthWrite:false});
      const hemi=new T.HemisphereLight(0xe2eeff,0xa1704d,1.14);
      const key=new T.DirectionalLight(0xffe3b2,2.19),rim=new T.DirectionalLight(0x7dd7fc,2.17),front=new T.DirectionalLight(0xd1eaff,.24);
      key.position.set(-3,4,4);rim.position.set(5,-2,1);front.position.set(-3,.8,2.1);scene.add(key,rim,front,hemi);
      const unit=new T.CylinderGeometry(1,1,1,72);unit.rotateX(pi/2);
      const cube=new T.BoxGeometry(1,1,1);
      function cap(p,r,h,m,x,y,z){const o=mesh(p,unit,m,x,y,z);o.scale.set(r,r,h);return o}
      function box(p,x,y,z,width,height,depth,m){
        const o=mesh(p,cube,m,x,y,z);o.scale.set(width,height,depth);return o;
      }
      function trim(p,r,width,m,z){return mesh(p,new T.TorusGeometry(r,width,6,92),m,0,0,z)}
      function row(p,n,r,w,h,depth,z,mat,circular=false,offset=0){
        const shape=circular?new T.CylinderGeometry(1,1,1,8):cube;
        if(circular)shape.rotateX(pi/2);
        const mesh=keep(new T.InstancedMesh(keep(shape),mat,n));
        p.add(mesh);
        for(let i=0;i<n;i++){
          const a=i*tau/n+offset,q=new T.Quaternion().setFromAxisAngle(vector(0,0,1),a);
          mesh.setMatrixAt(i,new T.Matrix4().compose(vector(...polar(a,r),z),q,vector(w,h,depth)));
        }
        return mesh;
      }
      function wheel(n,driver){
        const seat=group(root),rotor=group(seat),r=n/2,post=r*.272;
        const face=driver?gold:steel,accent=driver?edge:silver;
        // A slotted blank carries the toothed web and an independent hub.
        const path=contour(n).map(p=>new T.Vector2(...p));
        const shape=new T.Shape(path);shape.closePath();
        const bore=new T.Path();bore.absarc(0,0,post*.75,0,tau,true);shape.holes.push(bore);
        const spokes=n>=30?7:5;
        for(let i=0;i<spokes;i++){
          const from=(i+.112)*tau/spokes,to=(i+.888)*tau/spokes;
          const inside=post+.69,outside=r-2.60;
          if(outside-inside<.48)continue;
          const hole=new T.Path();hole.moveTo(...polar(to,outside));
          hole.absarc(0,0,outside,to,from,true);hole.lineTo(...polar(from,inside));
          hole.absarc(0,0,inside,from,to,false);hole.closePath();shape.holes.push(hole);
        }
        const disk=new T.ExtrudeGeometry(shape,{depth:1.4,curveSegments:7,steps:1,bevelEnabled:true,bevelSegments:1,bevelThickness:.065,bevelSize:-.027});
        mesh(rotor,disk,face);
        cap(seat,r+1.18,.17,shade,.31,-.33,-.89);
        cap(seat,r-1.10,.41,blue,0,0,-.52);
        trim(seat,r-1.61,.11,steel,-.24);
        trim(seat,r*.62,.07,oil,-.25);
        row(seat,n,r*.61,.15,.073,.068,-.224,steel);
        trim(rotor,r-1.57,.071,accent,1.475);trim(rotor,r-2.24,.041,oil,1.471);
        row(rotor,n,r-1.905,.33,.095,.049,1.48,blue);
        row(rotor,spokes,(post+r-1.6)/2,.15,.15,.106,1.48,oil,true);
        row(rotor,spokes,(post+r-1.6)/2,.093,.093,.12,1.527,accent,true);
        cap(rotor,post+.36,.65,blue,0,0,1.65);trim(rotor,post+.27,.088,accent,1.99);
        cap(rotor,post,.37,face,0,0,2.06);trim(rotor,post*.79,.074,oil,2.24);
        cap(rotor,post*.55,.40,oil,0,0,2.27);
        cap(rotor,post*.398,.27,silver,0,0,2.49);
        box(rotor,0,0,2.64,post*.55,.16,.06,blue);
        row(rotor,6,post*.672,.082,.082,.09,2.28,steel,true);
        const mark=outline(n);
        const tooth=new T.Shape([new T.Vector2(r-2.07,-.49),...mark.map(p=>new T.Vector2(...p)),new T.Vector2(r-2.07,.49)]);
        const plate=new T.ShapeGeometry(tooth);
        const paint=group(rotor);
        mesh(paint,plate,aqua,0,0,1.511);
        cap(paint,.21,.047,oil,r-.69,0,1.55);cap(paint,.121,.052,aqua,r-.69,0,1.58);
        const partner=group(rotor);
        mesh(partner,plate,amber,0,0,1.52);
        cap(partner,.19,.047,oil,r-.69,0,1.555);
        return {seat,rotor,partner,paint};
      }
      const left=wheel(id==='M18'?18:12,true);
      left.partner.visible=false;
      const outputs=new Map(),guide=box(root,0,0,-1.3,1,2.13,.51,oil);
      const carriage=box(root,0,0,-1,1,.84,.38,steel);
      const lift=group(root),crate=group(lift),reel=group(lift),cord=box(lift,0,0,3.72,.13,1,.14,edge);
      cap(reel,1.83,.45,blue,0,0,2.97);cap(reel,1.38,.45,gold,0,0,3.35);
      trim(reel,1.33,.082,silver,3.63);row(reel,6,1.04,.15,.15,.07,3.63,oil,true);
      cap(reel,.62,.42,oil,0,0,3.64);box(reel,.53,0,3.93,.58,.15,.09,aqua);
      box(crate,0,0,3.82,3.32,2.67,.69,wood);
      for(const j of [-1,1]){
        box(crate,j*1.47,0,4.26,.32,2.91,.31,oil);
        box(crate,0,j*1.28,4.25,3.19,.31,.30,blue);
        box(crate,0,0,4.33,3.88,.18,.21,edge).rotation.z=j*.677;
      }
      return (s,f)=>{
        root.scale.setScalar(f.scale);root.position.set(f.cx,f.cy,0);root.rotation.x=-.164;
        if(!outputs.has(s.N))outputs.set(s.N,wheel(s.N,false));
        for(const [k,item] of outputs)item.seat.visible=k===s.N;
        const right=outputs.get(s.N);
        left.seat.position.x=f.left;left.rotor.rotation.z=s.driver;
        right.seat.position.x=f.right;right.rotor.rotation.z=s.output;
        right.partner.visible=!s.lift&&s.partner!==0&&Math.abs(s.turns-Math.round(s.turns))<.0001;
        right.partner.rotation.z=tau*s.partner/s.N;
        guide.scale.x=carriage.scale.x=s.D+s.N+4;
        lift.visible=s.lift;
        if(s.lift){
          lift.position.x=f.right;reel.rotation.z=s.output;
          const y=s.N*.47+1.45-s.travel;
          crate.visible=cord.visible=s.cargo;
          cord.scale.y=y;cord.position.set(-1.37,-y*.5,3.72);crate.position.set(-1.37,-y-1.38,3.78);
        }
      };
    }

    function eclipse(){
      camera.position.z=12;
      const orbitPlane=group(root),arc=[],r=seed(776);
      const grain=keep(new T.DataTexture(Uint8Array.from({length:256*256*4},()=>255*r()),256,256));
      grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=grain.minFilter=T.LinearFilter;grain.needsUpdate=true;
      // No limb darkening or texture on the measured surface. Every
      // unocculted disk pixel represents the same source brightness.
      const corona=keep(new T.ShaderMaterial({
        uniforms:{noiseMap:{value:grain}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec2 p;uniform sampler2D noiseMap;
          void main(){
            float u=length(p),z=max(u-1.,0.);
            if(u<.998||u>=1.76)discard;
            vec2 ray=p/u;
            vec2 f=ray*(.135+.035*z);
            float a=texture2D(noiseMap,f).r*.49+texture2D(noiseMap,f*4.2).g*.29+
              texture2D(noiseMap,f*8.2).b*.16+texture2D(noiseMap,f*18.3).r*.06;
            float brush=texture2D(noiseMap,.31*p).z;
            float loops=pow(max(0.,1.-abs(brush-.55)*15.),2.)*exp(-z*35.);
            float tail=exp(-z*6.)*.39+exp(-z*2.4)*.119;
            float limb=exp(-z*85.)+loops*.43+exp(-z*22.)*.42;
            vec3 rgb=vec3(1.,.34,.081)*tail*(.63+3.2*pow(a,3.))+
                vec3(1.,.66,.226)*limb*(.57+a)+vec3(.6,.16,.059)*exp(-z*4.)*pow(a,6.)*12.;
            gl_FragColor=vec4(rgb,1.-smoothstep(1.34,1.76,u));
          }`
      }));
      mesh(root,new T.PlaneGeometry(3.53,3.53),corona,0,0,-.06);
      const sphere=new T.SphereGeometry(1,100,72);
      mesh(root,sphere,basic(0xffecc1));
      const planet=mesh(orbitPlane,sphere,basic(0x061121));
      const atmosphere=mesh(orbitPlane,new T.TorusGeometry(1,.012,6,128),basic(0x80cbdf));
      const rim=mesh(root,new T.TorusGeometry(1,.013,6,144),basic(0x3c8d9b),0,0,3);
      const reference=mesh(root,new T.TorusGeometry(1,.031,6,120),basic(0x91f9ed),0,0,3.12);
      const ruler=group(root),line=basic(0x4af2ea),box=new T.BoxGeometry(1,1,1);
      for(let j=0;j<2;j++){
        const cross=mesh(ruler,box,line);cross.scale.set(1.86,.025,.018);cross.rotation.z=pi*j/2;
        for(const dir of [-1,1]){
          const cap=mesh(ruler,box,line,j?0:dir*.94,j?dir*.94:0);
          cap.scale.set(.034,.26,.018);cap.rotation.z=pi*j/2;
        }
      }
      for(let i=0;i<=384;i++){
        const t=-pi/2+i*pi/384;arc.push(vector(orbit*Math.sin(t),0,orbit*Math.cos(t)));
      }
      const track=keep(new T.BufferGeometry().setFromPoints(arc));
      const trail=new T.Line(track,keep(new T.LineDashedMaterial({color:0xa6e2fe,dashSize:.057,gapSize:.043,transparent:true,opacity:.86})));
      trail.computeLineDistances();orbitPlane.add(trail);
      const prior=new T.Line(track,keep(new T.LineDashedMaterial({color:0xfab76d,dashSize:.045,gapSize:.043,transparent:true,opacity:.78})));
      prior.computeLineDistances();root.add(prior);
      return (s,f)=>{
        root.scale.setScalar(f.scale);root.position.y=f.cy;
        orbitPlane.rotation.x=s.chord?0:-Math.asin(s.impact/orbit);
        orbitPlane.position.y=s.chord?s.impact:0;
        planet.position.set(s.x,0,orbit*Math.cos(s.theta));planet.scale.setScalar(s.r);
        atmosphere.position.copy(planet.position);atmosphere.scale.setScalar(s.r);
        atmosphere.rotation.x=-orbitPlane.rotation.x;
        trail.visible=s.path;prior.visible=s.path&&s.impact>0;
        rim.visible=!!s.outline&&!s.inside;rim.scale.setScalar(s.outline||1);
        reference.visible=!!s.outline&&s.inside;reference.scale.setScalar(.1);
        ruler.visible=!!s.outline;ruler.position.z=3.14;ruler.scale.setScalar(Math.max(s.outline,s.r));
      };
    }
    return {
      paint(s,a){
        camera.left=-a*.5;camera.right=a*.5;camera.updateProjectionMatrix();
        draw(s,frame(s,a));return {scene,camera};
      },
      dispose(){for(const item of resources)item.dispose();resources.clear()}
    };
  }

  function flat(canvas,bg,s,width,height){
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    const g=canvas.getContext('2d'),f=frame(s,width/height);
    function ring(r,color,size,x=0,y=0){
      g.beginPath();g.arc(x,y,r,0,tau);g.strokeStyle=color;g.lineWidth=size;g.stroke();
    }
    function disk(r,color,x=0,y=0){
      g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill();
    }
    function fill(path,color){
      g.beginPath();for(const p of path)g.lineTo(...p);g.closePath();g.fillStyle=color;g.fill();
    }
    function wheel(n,c,angle,driver){
      const r=n/2;
      g.save();g.translate(c,0);g.rotate(angle);
      const face=g.createLinearGradient(-r,-r,r,r);
      for(const [j,color] of (driver?['#925233','#fdbe67','#794329','#f1b872']:['#314462','#b6d2e7','#56798f','#c9dde5']).entries())
        face.addColorStop(j/3,color);
      fill(contour(n),face);ring(r-1.66,'#102f43',.1);disk(r-2.39,'#1d2c40');
      for(let i=0;i<6;i++){
        g.rotate(tau/6);g.fillStyle=face;g.fillRect(0,-.58,r-1.9,1.16);
      }
      disk(.29*r,face);ring(.273*r,'#d4dcef',.085);disk(.148*r,'#07101e');
      for(let i=0;i<n;i++){
        if(!i||!driver&&!s.lift&&s.partner===i&&Math.abs(s.turns-Math.round(s.turns))<.0001)
          fill(outline(n),i?'#ffb334':'#7afbec');
        disk(.104,'#223041',r-1.94);g.rotate(tau/n);
      }
      g.restore();
    }
    g.resetTransform();g.drawImage(bg,0,0,width,height);
    g.translate(width/2+f.cx*height,height*(.5-f.cy));g.scale(height*f.scale,-height*f.scale);
    if(s.D){
      wheel(s.D,f.left,s.driver,true);wheel(s.N,f.right,s.output,false);
      if(s.lift){
        const x=f.right-1.37,y=-s.N*.47-1.45+s.travel;
        disk(1.65,'#142a42',f.right);ring(1.35,'#fbb55c',.21,f.right);
        if(s.cargo){g.fillStyle='#d8a25f';g.fillRect(x-.066,y,.132,-y)}
        if(s.cargo){g.fillStyle='#995026';g.fillRect(x-1.67,y-2.7,3.34,2.7);g.strokeStyle='#f4c16a';g.lineWidth=.15;g.strokeRect(x-1.64,y-2.7,3.28,2.7)}
      }
    }else{
      const glow=g.createRadialGradient(0,0,.88,0,0,1.64);
      glow.addColorStop(0,'#ffad30');glow.addColorStop(.4,'#fb612453');glow.addColorStop(1,'#bc432500');
      disk(1.64,glow);disk(1,'#ffecc1');
      if(s.path){
        g.beginPath();g.setLineDash([.058,.03]);g.lineWidth=.008;g.strokeStyle='#63b7d2';
        for(let j=0;j<=180;j++){
          const u=pi*(j/180-.5);g.lineTo(orbit*Math.sin(u),s.chord?s.impact:s.impact*Math.cos(u));
        }
        g.stroke();g.setLineDash([]);
      }
      if(s.front){disk(s.r,'#061121',s.x,s.y);ring(s.r,'#80cbdf',.004,s.x,s.y)}
      if(s.outline){
        ring(s.outline,s.inside?'#75edff':'#387893',.007);
        const radius=Math.max(s.r,s.outline);g.fillStyle='#65ede2';
        g.fillRect(-radius,-.003,2*radius,.006);g.fillRect(-.003,-radius,.006,2*radius);
      }
    }
  }

  function mount(host,id){
    const root=d.createElement('div'),poster=d.createElement('canvas'),gl=d.createElement('canvas');
    const gear=isGear(id),bg=canvas(1280,720,gear?bench:starfield);
    root.className='genesis-mechanics';root.setAttribute('role','img');
    root.setAttribute('aria-label',gear?'Two external gears with a marked tooth on each wheel.':'An opaque planet on a projected orbit beside a uniformly bright star.');
    root.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none';
    for(const c of [poster,gl]){c.style.cssText='display:block;width:100%;height:100%';root.append(c)}
    host.prepend(root);
    let renderer,scene,observer,last={},dead=false,key='';
    const reduce=w.matchMedia?.('(prefers-reduced-motion: reduce)'),off=[];
    function on(target,event,fn){
      if(!target?.addEventListener)return;
      target.addEventListener(event,fn);off.push(()=>target.removeEventListener(event,fn));
    }
    function release(){
      scene?.dispose();scene=null;
      if(renderer){
        renderer.dispose();
        if(!renderer.getContext().isContextLost())renderer.forceContextLoss();
        renderer=null;
      }
    }
    function render(){
      if(dead)return;
      const x=root.clientWidth,y=root.clientHeight;
      if(!x||!y)return;
      const scale=Math.min(w.devicePixelRatio||1,2.5,2048/Math.max(x,y),Math.sqrt((Math.min(x,y)<=420?700000:1380000)/(x*y)));
      const width=Math.max(1,Math.round(x*scale)),height=Math.max(1,Math.round(y*scale));
      const pose=shot(id,last,reduce?.matches),next=[!!scene,width,height,...Object.values(pose)].join('/');
      if(key===next)return;
      key=next;
      if(scene&&renderer){
        try{
          if(gl.width!==width||gl.height!==height)renderer.setSize(width,height,false);
          const draw=scene.paint(pose,width/height);
          renderer.render(draw.scene,draw.camera);
          gl.style.display='block';poster.style.display='none';root.dataset.renderer='webgl';return;
        }catch{release()}
      }
      flat(poster,bg,pose,width,height);
      poster.style.display='block';gl.style.display='none';root.dataset.renderer='canvas';
    }
    on(reduce,'change',render);on(w,'pageshow',()=>{key='';render()});
    on(gl,'webglcontextlost',e=>{e.preventDefault();scene?.dispose();scene=null;render()});
    if(w.ResizeObserver){observer=new w.ResizeObserver(render);observer.observe(root)}
    else on(w,'resize',render);
    render();
    (async()=>{
      try{
        const T=w.THREE||await w.MCModels?.needThree?.();
        if(dead||!T?.WebGLRenderer)return;
        const opts={alpha:false,antialias:true,powerPreference:'low-power'};
        const context=gl.getContext('webgl2',opts)||gl.getContext('webgl',opts);
        if(!context)return;
        renderer=new T.WebGLRenderer({canvas:gl,context,...opts});
        on(gl,'webglcontextrestored',()=>{
          if(!renderer||dead)return;
          try{scene=build(T,id,bg)}catch{release()}
          render();
        });
        scene=build(T,id,bg);render();
      }catch{if(!dead){release();render()}}
    })();
    return {
      set(next){
        if(dead)return;
        last={...last,...next,values:{...(next?.values??last.values)}};render();
      },
      dispose(){
        if(dead)return;
        dead=true;observer?.disconnect();for(const remove of off)remove();release();root.remove();
      }
    };
  }
  w.GenesisMechanics={mount};
})(window,document);
