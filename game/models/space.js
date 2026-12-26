/* Physical quantities drive the scene. Object sizes, trail thickness and
   the playback times use display units so that small bodies stay visible. */
(function(M){
  'use strict';
  const {PI,cos,sin,sqrt,pow}=Math,tau=2*PI;
  const blue=0x69edff,aqua=0x7af8d6,amber=0xffc563,pearl=0xe7faff,pink=0xf395cf,
    brass=0xc9863f,silver=0xc9d6e5,steel=0x476790,graphite=0x24384f;
  const circle=(n,f)=>Array.from({length:n},(_,i)=>f(tau*i/n,i));
  const round=n=>+n.toFixed(2);
  const label=(n,unit)=>round(n)+' '+unit;
  const step=(key,name,min,max,initial,unit='',inc=1)=>({key,name,min,max,initial,unit,step:inc});
  // A radial falloff billboard, with depth testing so foreground objects
  // pass in front of the glow. No distant or downloaded textures.
  function aura({T,root},r,color,power=1,parent=root){
    const c=document.createElement('canvas');c.width=c.height=128;
    const ctx=c.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64);
    for(const [pos,alpha] of [[0,1],[.22,.58],[.42,.26],[.72,.055],[1,0]])
      gradient.addColorStop(pos,'rgba(255,255,255,'+alpha+')');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
    const map=new T.CanvasTexture(c);
    const obj=new T.Sprite(new T.SpriteMaterial({color,map,transparent:true,depthWrite:false,
      opacity:power,blending:T.AdditiveBlending}));
    obj.scale.setScalar(2*r);parent.add(obj);return obj;
  }
  // A sphere with a flowing photosphere. The uniformly lit transit star
  // deliberately omits limb darkening so the area calculation is clear.
  function star(k,r,parent,uniform=false){
    const {T,orb}=k;
    const mat=new T.ShaderMaterial({
      uniforms:{phase:{value:0},even:{value:uniform?1:0}},
      vertexShader:`varying vec3 p; varying vec3 n;
        void main(){p=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 p; varying vec3 n; uniform float phase;uniform float even;
        float rnd(vec3 v){
          v=fract(v*vec3(.1031,.11369,.13787)); v+=dot(v,v.yzx+19.19);
          return fract((v.x+v.y)*v.z);
        }
        float noise(vec3 v){
          vec3 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);vec2 a=vec2(0.,1.);
          return mix(mix(mix(rnd(i),rnd(i+a.yxx),f.x),mix(rnd(i+a.xyx),rnd(i+a.yyx),f.x),f.y),
                     mix(mix(rnd(i+a.xxy),rnd(i+a.yxy),f.x),mix(rnd(i+a.xyy),rnd(i+a.yyy),f.x),f.y),f.z);
        }
        void main(){
          vec3 v=normalize(p)*6.2;
          float v1=noise(v+vec3(cos(phase),sin(phase),0.));
          float v2=noise(v*4.8+vec3(v1)*3.5);
          float v3=noise(v*17.+vec3(v2)*2.);
          float heat=v1*.21+v2*.41+v3*.38;
          float edge=1.-max(0.,normalize(n).z);
          vec3 c=mix(vec3(.88,.19,.025),vec3(1.,.88,.45),smoothstep(.18,.75,heat));
          c+=vec3(.18,.14,.1)*(1.-edge*edge);
          gl_FragColor=vec4(mix(c,vec3(1.,.817,.42),even),1.);
        }`
    });
    const sphere=orb(r,mat,[0,0,0],parent);
    aura(k,r*2.35,0xff8e2d,.92,parent);
    return t=>{sphere.rotation.y=.3*sin(t*tau);mat.uniforms.phase.value=t*tau};
  }
  function arc(k,points,width,c,parent){
    const {T,mesh}=k;
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return mesh(new T.TubeGeometry(curve,Math.max(24,points.length*2),width,6,false),c,undefined,parent);
  }
  function arrow(k,a,b,c,r=.025,head=.18,parent){
    const {T,rod,mesh}=k;
    const v=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const tail=new T.Vector3(...b).addScaledVector(v,-head);
    rod(a,tail.toArray(),r,c,parent);
    const point=mesh(new T.ConeGeometry(r*2.9,head,14),c,tail.addScaledVector(v,head*.5).toArray(),parent);
    point.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v);
    return point;
  }
  M.register('orbit',{
    title:'Catch the next alignment',
    goal:'Keep the gold orbit about 1.59 times as wide as the blue orbit. How many blue laps fit into one gold year?',
    camera:[-8,45],radius:3.03,period:11,still:.16,
    controls:[step('lap','Blue laps',1,4,3)],
    value:p=>'Gold radius · '+round(p.lap**(2/3))+'× blue',
    won:p=>p.lap===2,
    hint:p=>p.lap===1?'Both bodies share a track. Increase the lap count to spread them out.':'A longer year means a wider orbit. Try fewer blue laps.',
    success:'Two blue laps for one gold lap. Around the same massive star, period squared grows with radius cubed.',
    build(k,p){
      const {group,ring,orb,metal,lamp,rod}=k;
      const fire=star(k,.44,k.root);
      const set=[1,p.lap**(2/3)].map((r,i)=>{
        const color=i?amber:blue;
        ring(r,.009,lamp(color,.77)).rotation.x=PI/2;
        const planet=group();
        orb(i?.155:.12,metal(i?0xfe9952:0x288acc,.59,.09),undefined,planet);
        const halo=aura(k,.46,color,.5,planet);
        const body=group(planet);
        ring(i?.207:.156,.009,lamp(color),[0,0,0],body).rotation.x=PI/2;
        for(let j=1;j<=8;j++){
          const a=-j*.094;
          orb(.025-j*.0015,lamp(color,1-j*.09),[r*(cos(a)-1),0,r*sin(a)],body);
        }
        return t=>{
          const a=tau*t*(i?1:p.lap)+(p.lap===1&&i?PI:0);
          planet.position.set(r*cos(a),0,r*sin(a));body.rotation.y=-a;
          halo.material.opacity=.39+.15*cos(t*tau);
        };
      });
      rod([.54,-.018,0],[2.74,-.018,0],.009,lamp(pearl,.64));
      for(let i=1;i<6;i++)rod([i*.5,0,-.05],[i*.5,0,.05],.009,lamp(pearl));
      return t=>{fire(t);for(const tick of set)tick(t)};
    }
  });
  M.register('transit',{
    title:'Spot an unseen planet',
    goal:'Change the planet’s radius until a distant observer would see a 6.25% dip in light at mid-crossing.',
    camera:[0,0],radius:2.53,period:7,still:.25,
    controls:[step('size','Radius relative to star',5,35,15,'%',1)],
    value:p=>'Maximum light lost · '+round(p.size*p.size/100)+'%',
    won:p=>p.size===25,
    hint:p=>'The star is evenly lit. The full shadow covers '+round(p.size*p.size/100)+'% of the disk. Square the radius fraction.',
    success:'A quarter of the star’s radius covers one sixteenth of its light. The viewer is far away, so perspective effects disappear.',
    build(k,p){
      const {T,root,group,orb,metal,lamp,rod,ring}=k;
      const r=1.42,planetR=r*p.size/100;
      const fire=star(k,r,root,true),planet=group();
      orb(planetR,metal(0x03091a,.92,.08),undefined,planet);
      // The plotted dip is a distant-observer quantity. Rotating the view
      // separates the two objects for anyone exploring the geometry.
      const x=t=>4.28*(t-.5),light=t=>{
        const d=Math.abs(x(t))/r,m=p.size/100;
        if(d>=1+m)return 0;
        if(d<=1-m)return m*m;
        const acos=z=>Math.acos(Math.max(-1,Math.min(1,z)));
        return (acos((d*d+1-m*m)/(2*d))+m*m*acos((d*d+m*m-1)/(2*d*m))
          -.5*sqrt((1+m-d)*(d+1-m)*(d-1+m)*(d+1+m)))/PI;
      };
      const y=t=>-1.73-light(t)*4.25;
      arc(k,Array.from({length:151},(_,i)=>[x(i/150),y(i/150),0]),.017,lamp(blue));
      rod([-2.14,-1.73,0],[2.14,-1.73,0],.008,lamp(pearl,.5));
      const marker=orb(.062,lamp(pearl));
      const frame=ring(planetR+.004,.009,lamp(0xb6d9fb),[0,0,0],planet);
      const sun=new T.PointLight(0xffecd6,2.6,5);root.add(sun);
      return t=>{
        fire(t);
        const u=.5-.5*cos(t*tau);
        planet.position.set(x(u),0,1.98);marker.position.set(x(u),y(u),.03);
        frame.material.opacity=.8;
      };
    }
  });
  M.register('comet',{
    title:'Race around the Sun',
    goal:'An orbit has a semimajor axis of 5 units. Find an eccentricity that brings the comet within exactly 1.5 units at its closest.',
    camera:[4,46],radius:2.94,period:10,still:.18,
    controls:[step('e','Eccentricity',0,.8,.4,'',.05)],
    value:p=>'Near · '+round(5*(1-p.e))+'  /  Far · '+round(5*(1+p.e)),
    won:p=>p.e===.7,hint:'Move the focus away from the center. Near distance is the semimajor axis times (1 − eccentricity).',
    success:'Near 1.5 and far 8.5 add to 10. The comet also speeds up as it comes closer to the Sun.',
    build(k,p){
      const {T,root,group,mesh,orb,lamp,rod}=k;
      const a=2.43,b=a*sqrt(1-p.e*p.e),focus=a*p.e;
      const sun=group(root,[focus,0,0]);const fire=star(k,.22,sun);
      const comet=group();orb(.073,lamp(pearl),[0,0,0],comet);aura(k,.35,blue,1,comet);
      const tail=group(comet);
      for(let i=0;i<5;i++){
        const m=mesh(new T.ConeGeometry(.12-.015*i,1.26-.13*i,20),lamp(i%2?blue:pearl,.13),
          [0,.63-.065*i,0],tail);
        m.rotation.z=.03*(i-2);
      }
      const pos=e=>[a*cos(e),0,b*sin(e)];
      const points=circle(120,e=>pos(e));points.push(pos(tau));
      arc(k,points,.012,lamp(0x9edcfa,.8));
      rod([-a,0,0],[a,0,0],.008,lamp(pearl,.45));
      orb(.045,lamp(aqua));orb(.035,lamp(amber),[-focus,0,0]);
      const v=new T.Vector3(),up=new T.Vector3(0,1,0);
      return t=>{
        fire(t);
        let E=t*tau;
        for(let i=0;i<8;i++)E-=(E-p.e*sin(E)-tau*t)/(1-p.e*cos(E));
        comet.position.set(...pos(E));v.copy(comet.position).sub(sun.position);
        tail.scale.set(1,Math.min(1.3,1.5/v.length()),1);
        tail.quaternion.setFromUnitVectors(up,v.normalize());
      };
    }
  });
  M.register('pulsar',{
    title:'Tune the lighthouse',
    goal:'Arrange for the gold detector to catch exactly five pulses in ten seconds. One pole points toward the detector on each turn.',
    camera:[-38,24],radius:2.58,period:10,still:.16,
    controls:[step('n','Turns in ten seconds',1,8,2)],
    value:p=>'Signal period · '+label(10/p.n,'s')+'   /   '+label(p.n/10,'Hz'),
    won:p=>p.n===5,hint:p=>p.n>5?'Pulses arrive too often. Give the star longer to turn.':'The time between pulses is ten seconds divided by the number of turns.',
    success:'One pulse every two seconds. A single visible beam gives a frequency of 0.5 Hz.',
    build(k,p){
      const {T,root,orb,group,ring,mesh,lamp,metal,rod}=k;
      const spin=group(),axis=group(spin),tilt=.79;
      axis.rotation.z=-tilt;
      const body=orb(.53,metal(0x4b8dcc,.6,.16),[0,0,0],axis);
      aura(k,1.3,blue,.7,spin);
      rod([0,-1.94,0],[0,1.94,0],.013,lamp(pearl,.64));
      ring(1.39,.009,lamp(0x829bc2,.42)).rotation.x=PI/2;
      for(const sign of [-1,1]){
        orb(.14,lamp(pearl),[0,.43*sign,0],axis);
        for(let i=1;i<=3;i++){
          const beam=mesh(new T.ConeGeometry(i*.132,1.85,36),lamp(i===1?pearl:blue,.33/i),
            [0,1.31*sign,0],axis);
          if(sign===1)beam.rotation.z=PI;
        }
      }
      for(let i=0;i<6;i++){
        const a=i*PI/3;
        const line=Array.from({length:51},(_,j)=>{
          const t=.45+(PI-.9)*j/50,r=1.27*sin(t)**2;
          return [r*sin(t)*cos(a),r*cos(t),r*sin(t)*sin(a)];
        });
        arc(k,line,.009,lamp(0xb2acff,.6),axis);
      }
      const detector=group(root,[2.16*sin(tilt),2.16*cos(tilt),0]);
      detector.rotation.z=-tilt;
      ring(.28,.046,brass,[0,0,0],detector).rotation.x=PI/2;
      const flash=orb(.104,lamp(amber),[0,0,0],detector);
      const halo=aura(k,.95,amber,1,detector);
      return t=>{
        const a=tau*t*p.n;
        spin.rotation.y=a;body.rotation.y=a*.4;
        const pulse=pow(Math.max(cos(a),0),55);
        flash.scale.setScalar(1+pulse*.86);halo.material.opacity=.13+pulse*.85;
      };
    }
  });
  M.register('flip',{
    title:'Turn a qubit over',
    goal:'Start at |0⟩. Apply more than one X gate and finish with a 100% chance of measuring 1.',
    camera:[24,23],radius:2.6,period:6,still:.27,
    controls:[step('n','X gates',1,5,2)],
    value:p=>'Final state · |'+p.n%2+'⟩  /  P(1) = '+(p.n%2?'100%':'0%'),
    won:p=>p.n>1&&p.n%2===1,hint:p=>p.n===1?'Try a longer chain of gates.':'Each X rotates the arrow a half-turn around the horizontal x-axis. A pair brings it back.',
    success:'Each pair of X gates cancels. With an odd number of gates, one flip remains.',
    build(k,p){
      const {T,group,orb,lamp,tag,ring}=k,r=1.76;
      const glass=new T.MeshBasicMaterial({color:0x529eff,transparent:true,opacity:.11,depthWrite:false,side:T.DoubleSide});
      orb(r,glass);
      for(const y of [-.75,-.5,-.25,0,.25,.5,.75])
        ring(r*sqrt(1-y*y),.008,lamp(y===0?blue:0x5480bd,y===0?.9:.42),[0,y*r,0]).rotation.x=PI/2;
      for(let i=0;i<8;i++){
        const m=ring(r,i===4?.021:.008,lamp(i===4?amber:0x7c97da,i===4?.9:.46));
        m.rotation.y=i*PI/8;
      }
      for(const y of [-r,r]){
        orb(.084,lamp(y>0?blue:pink),[0,y,0]);
        tag(y>0?'|0⟩':'|1⟩',[0,y*1.25,0],y>0?blue:pink,.37);
      }
      arrow(k,[-2.2,0,0],[2.18,0,0],lamp(blue),.02,.18);tag('x',[2.3,.23,0],blue);
      const pointer=group();
      arrow(k,[0,0,0],[0,r,0],lamp(pearl),.049,.27,pointer);
      orb(.1,lamp(amber));aura(k,.42,amber,.68);
      return t=>{
        const progress=Math.max(0,Math.min(p.n,(t-.05)/.81*p.n)),part=progress%1;
        const u=Math.min(1,part*1.23);
        pointer.rotation.x=-PI*(Math.floor(progress)+u*u*(3-2*u));
      };
    }
  });
  M.register('freefall',{
    title:'Hit the landing pad',
    goal:'Launch one ball horizontally from 4.9 m in a vacuum. Land exactly 6 m from the drop point while its twin falls beside it. Use g = 9.8 m/s².',
    camera:[-9,13],radius:2.96,period:4.6,still:.48,
    controls:[step('speed','Horizontal speed',1,8,3,' m/s')],
    value:p=>'Flight · 1 s  /  Range · '+p.speed+' m',
    won:p=>p.speed===6,hint:p=>'Both balls drop 4.9 m in a second. '+(p.speed>6?'The launch carries you past the pad.':'The horizontal gap is '+(6-p.speed)+' m.'),
    success:'A steady 6 meters per second covers 6 meters in the one second both balls spend falling.',
    build(k,p){
      const {T,root,group,orb,rod,lamp,metal,box,ring,tag}=k;
      const scale=.54,start=-2.16,ground=-1.38;
      const pos=(speed,t)=>[start+scale*speed*t,ground+4.9*scale*(1-t*t),0];
      box([4.92,.19,1.18],graphite,[0,ground-.23,0]);
      for(let i=0;i<=8;i++){
        const x=start+i*scale;
        box([.016,.012,.82],lamp(i===6?amber:0x6e85a9,.8),[x,ground-.129,0]);
      }
      for(const r of [.18,.38])ring(r,.018,lamp(amber),[start+6*scale,ground-.11,0]).rotation.x=PI/2;
      tag('6 m',[start+6*scale,ground-.55,.2],amber,.36);
      for(const z of [-.31,.31]){
        rod([start-.12,ground,z],[start-.12,1.21,z],.05,silver);
        for(const y of [-1,0,1])box([.19,.077,.18],steel,[start-.12,y,z]);
      }
      box([.62,.16,.8],steel,[start-.01,1.06,0]);
      box([.5,.024,.84],lamp(blue),[start,1.151,0]);
      const dropped=orb(.13,metal(0xffa041,.23,.47));
      const sent=orb(.13,metal(0x41c8ff,.22,.43));
      const path=arc(k,Array.from({length:33},(_,j)=>pos(p.speed,j/32)),.009,lamp(blue,.48));
      const measure=rod([0,0,0],[1,0,0],.008,lamp(pearl,.63));
      for(let i=1;i<=5;i++)for(const v of [p.speed,0])
        orb(.035,lamp(v?blue:amber),pos(v,i/5));
      return t=>{
        const u=Math.min(1,Math.max(0,(t-.055)/.78));
        const a=pos(0,u),b=pos(p.speed,u);
        dropped.position.set(...a);sent.position.set(...b);
        measure.position.set(.5*(a[0]+b[0]),a[1],0);measure.scale.y=Math.max(.001,b[0]-a[0]);
      };
    }
  });
  M.register('helix',{
    title:'Guide the ion',
    goal:'An ion makes a turn every 2 μs in a uniform magnetic field. Set its speed along the field for a pitch of 8 cm per turn.',
    camera:[-22,18],radius:3,period:9,still:.34,
    controls:[step('v','Speed along field',2,6,3,' cm/μs'),step('r','Orbit radius',1,5,3,' cm')],
    value:p=>'Pitch · '+(2*p.v)+' cm  /  Width · '+2*p.r+' cm',
    won:p=>p.v===4,hint:'Pitch is the distance traveled along the field in one turn. The radius changes the width, not the pitch.',
    success:'The ion travels 4 cm per microsecond for two microseconds in each turn. Change the width and check the pitch again.',
    build(k,p){
      const {orb,ring,rod,lamp,metal,group}=k;
      const start=-2.23,end=2.23,cm=(end-start)/24,turns=24/(2*p.v);
      const coord=t=>[start+t*(end-start),p.r*cm*cos(tau*t*turns),p.r*cm*sin(tau*t*turns)];
      for(let j=0;j<6;j++){
        const y=1.22*cos(j*PI/3),z=1.22*sin(j*PI/3);
        arrow(k,[-2.14,y,z],[2.15,y,z],lamp(blue,.45),.011,.14);
      }
      for(const x of [start,end]){
        for(const d of [0,.09,.18]){
          const step=x+Math.sign(x)*d;
          ring(1.41,.052,d===.09?brass:steel,[step,0,0]).rotation.y=PI/2;
        }
        ring(1.31,.018,lamp(blue),[x,0,0]).rotation.y=PI/2;
      }
      rod([start,0,0],[end,0,0],.009,lamp(pearl,.45));
      arc(k,Array.from({length:168},(_,i)=>coord(i/167)),.025,lamp(amber));
      const charge=group();orb(.125,lamp(pearl),[0,0,0],charge);aura(k,.6,amber,.97,charge);
      return t=>{charge.position.set(...coord(t))};
    }
  });
  M.register('telescope',{
    title:'Focus the starlight',
    goal:'A reference mirror has a 20 cm diameter. Collect four times its light and place the eyepiece at the reflected focus, above the barrel.',
    camera:[18,16],radius:2.93,period:5,still:.21,
    controls:[step('d','Mirror diameter',20,60,30,' cm',5),step('y','Eyepiece height',25,45,30,' cm',5)],
    value:p=>'Light · '+(p.d/20)**2+'×  /  Focus · '+Math.abs(p.y-40)+' cm from eyepiece',
    won:p=>p.d===40&&p.y===40,
    hint:p=>p.d!==40?'Double the diameter to give a circular mirror four times the area.':'The flat mirror sends light up. Match the brass eyepiece to the bright focus 40 cm above the center.',
    success:'The curved primary mirror brings parallel rays together. The diagonal secondary turns that cone of light up to the eyepiece.',
    build(k,p){
      const {T,root,rod,ring,orb,mesh,metal,lamp,group}=k;
      const aperture=.023*p.d,start=-1.94,f=3.6,focus=start+f,turn=focus-1.48;
      const parabola=y=>start+y*y/(4*f);
      const curve=Array.from({length:26},(_,i)=>new T.Vector2(aperture*i/25,parabola(aperture*i/25)));
      const reflector=metal(0x96d7e3,.21,.3);reflector.side=T.DoubleSide;
      mesh(new T.LatheGeometry(curve,64),reflector).rotation.z=-PI/2;
      ring(aperture,.058,silver,[parabola(aperture),0,0]).rotation.y=PI/2;
      ring(aperture+.06,.066,graphite,[start-.06,0,0]).rotation.y=PI/2;
      ring(aperture+.06,.066,brass,[1.92,0,0]).rotation.y=PI/2;
      for(const a of [1.19,2.65,3.75,5.22]){
        const y=(aperture+.06)*cos(a),z=(aperture+.06)*sin(a);
        rod([start-.06,y,z],[1.92,y,z],.042,steel);
      }
      const flat=mesh(new T.CylinderGeometry(.78,.78,.045,56),silver,[turn,0,0]);
      flat.rotation.z=PI/4;
      const y=p.y*1.48/40;
      ring(.225,.077,brass,[turn,y,0]).rotation.x=PI/2;
      ring(.228,.038,steel,[turn,y+.13,0]).rotation.x=PI/2;
      orb(.057,lamp(pearl),[turn,1.48,0]);
      const focusGlow=aura(k,.38,blue,.88);focusGlow.position.set(turn,1.48,0);
      const followers=circle(8,(angle,i)=>{
        // Parallel rays reflect from x = y²/(4f), then from the plane
        // x − y = turn. Swap x and y components on reflection there.
        const r=aperture*.92,py=r*cos(angle),pz=r*sin(angle),px=parabola(r);
        const distance=(turn-px+py)/(focus-px+py);
        const v=[[1.98,py,pz],[px,py,pz],[px+distance*(focus-px),py*(1-distance),pz*(1-distance)],[turn,1.48,0]];
        for(let j=0;j<3;j++)rod(v[j],v[j+1],.012,lamp(j===0?amber:blue,j===0?.68:.85));
        const bead=orb(.045,lamp(pearl));
        return t=>{
          const u=(t+i%2*.5)%1,seg=u<.5?0:u<.8?1:2;
          const t2=seg===0?u*2:seg===1?(u-.5)/.3:(u-.8)/.2;
          bead.position.set(...v[seg].map((a,j)=>a+(v[seg+1][j]-a)*t2));
        };
      });
      return t=>{for(const move of followers)move(t)};
    }
  });
})(window.MCModels);
