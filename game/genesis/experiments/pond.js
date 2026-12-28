/* Before sunrise • one fixed instrument, two clocks. No lesson data,
   generated videos or idle update loop. All scene state comes from set(). */
(function(w,d){
  'use strict';
  const tau=2*Math.PI;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const ease=(x,a,b)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};
  function seed(a){
    return ()=>((a=(Math.imul(a,1664525)+1013904223)>>>0)/4294967296);
  }
  function state(input,reduce){
    const t=clamp(Number(input.time)||0,0,16),intro=!['compare','experiment'].includes(input.mode);
    const n=intro?0:clamp(Number(input.night)||0,0,1),motion=!reduce&&input.motion!==false;
    // The 18:00 workshop still is the last sunlit observation. The next
    // sample is three hours later and the ridge has eclipsed direct light.
    const set=intro?ease(t,4,7.4):ease(n,0,.25);
    // Cut the water before the sunset cue so that the same living things are
    // visible both in light and in darkness. A still retains the cue changes.
    const cut=intro?(motion?ease(t,2.25,3.5):Number(t>=2.25)):1;
    return {set,cut,night:n,dawn:ease(n,.72,1),dark:set*(.72+.28*ease(n,0,.2)),
      pan:motion&&intro?1-ease(t,0,3.5):0,clock:motion?t+8*n:0};
  }

  // A hand-shaped watershed with seeded talus, lit rock faces and successive
  // rows of firs. This distant matte also supplies the shoreline reflection.
  function watershed(){
    const c=d.createElement('canvas'),W=c.width=2048,H=c.height=480;
    // Rasterize this one static, densely clipped matte on the CPU before
    // texture upload. Deferred mobile GPU clipping can block the first draw.
    const g=c.getContext('2d',{willReadFrequently:true}),r=seed(952);
    function ridge(points,amplitude,top,base,trees){
      const a=[],layers=[5,13,34,85,215,511].map(n=>Array.from({length:n+1},r));
      for(let i=0;i<=W;i++){
        const u=i/W*(points.length-1),j=Math.min(points.length-2,Math.floor(u));
        let y=points[j]+(u-j)*(points[j+1]-points[j]);
        layers.forEach((v,k)=>{
          const x=i/W*(v.length-1),f=Math.min(v.length-2,Math.floor(x));
          y+=amplitude*((v[f]+(v[f+1]-v[f])*(x-f))-.5)*Math.pow(.60,k);
        });
        a[i]=y;
      }
      const wash=g.createLinearGradient(0,Math.min(...a),0,H);
      wash.addColorStop(0,top);wash.addColorStop(1,base);
      g.beginPath();g.moveTo(0,H);for(let i=0;i<=W;i++)g.lineTo(i,a[i]);
      g.lineTo(W,H);g.fillStyle=wash;g.fill();
      if(trees){
        const fir=(x,y,h)=>{
          g.beginPath();g.moveTo(x,y-h);
          for(let j=1;j<10;j++){
            const l=h*j*.018;
            g.lineTo(x+l*(.72+.56*r()),y-h+j*.1*h);
            g.lineTo(x+l*.31,y-h+(j-.35)*.10*h);
          }
          g.lineTo(x,y+2);
          for(let j=9;j>=1;j--){
            const l=h*j*.017;
            g.lineTo(x-l*(.72+.6*r()),y-h+j*.1*h);
            g.lineTo(x-l*.29,y-h+(j-.35)*.10*h);
          }
          g.fill();
        };
        for(let i=0;i<W;i+=1+r()*1.8)fir(i,a[i|0]+2,trees*(.3+r()**4));
      }else{
        // Broken ridgelines and gullies are clipped to the visible cliff.
        g.save();g.clip();
        for(let i=3;i<W-4;i+=.7+r()*2){
          const x=i|0,y=a[x],slope=a[x+3]-a[x-3],side=i<W*.47?1:-1;
          const len=6+r()*104;
          g.fillStyle=slope*side>0?'rgba(255,208,172,'+(.035+r()*.22)+')':'rgba(28,29,65,'+(.025+r()*.16)+')';
          g.beginPath();g.moveTo(x,y);g.lineTo(x+side*len*.61,y+len);
          g.lineTo(x+side*len*.34,y+len*.67);
          g.lineTo(x+side*(1+r()*6),y+4*r());g.fill();
        }
        g.restore();
      }
    }
    ridge([140,245,151,270,216,302,270,334,373,350,263,297,200,149,240,175,116],52,'#72628a','#ec9885',0);
    ridge([211,239,309,265,364,357,392,381,350,288,247,286,176],40,'#494671','#b67681',0);
    ridge([242,331,329,384,413,419,410,378,323,312,213],22,'#3a3856','#97566a',16);
    ridge([333,361,411,407,446,454,462,429,436,411,392,348,302],19,'#222844','#505072',28);
    ridge([381,403,426,462,484,495,482,469,455,448,419,378,367],17,'#111a32','#1a2941',50);
    return c;
  }

  // Screen-space atmospheric scattering approximation and projective water.
  // Artwork and shader colors use display RGB. THREE lights the near meshes.
  const vista=`
    varying vec2 view;
    uniform sampler2D shore,noiseMap,reflection;
    uniform float aspect,clock,pan,night,sunset,dark,dawn,edge;
    float sat(float f){return clamp(f,0.,1.);}
    float bell(vec2 v){return exp(-dot(v,v));}
    float cloud(vec2 p){
      return texture2D(noiseMap,p).x*.56+texture2D(noiseMap,p*2.15).y*.26+
             texture2D(noiseMap,p*4.83).x*.12+texture2D(noiseMap,p*12.3).z*.06;
    }
    void main(){
      vec2 uv=view;
      float h=.371,depth=max(uv.y-h,0.),a=aspect;
      float x=(uv.x-.5)*a;
      float rip=0.,rough=0.,glimmer=0.;
      vec2 sky=uv;
      if(depth>0.){
        vec2 p=vec2(x,1.)/(depth+.046);
        vec2 r=texture2D(noiseMap,p*vec2(.033,.12)+clock*vec2(.005,.012)).xy-.5;
        vec2 q=texture2D(noiseMap,p*vec2(.013,.061)-clock*vec2(.002,.005)).yz-.5;
        rip=(r.x+q.y*1.1)*(.007+depth*.084);
        rough=abs(r.y-q.x);
        sky=vec2(uv.x+(q.x+r.y)*depth*.031/a,h-depth+rip);
        glimmer=smoothstep(.24,.54,r.x+q.y*.44+rough*.22);
      }
      sky.x-=.021*pan/a;
      vec2 sun=vec2(.46,.243+sunset*.110);
      vec2 off=(sky-sun)*vec2(a,1.);
      float d=length(off);
      float mountX=(sky.x-.5)*clamp(a*.49,.49,.916)+.5;
      vec4 ridge=texture2D(shore,vec2(mountX,1.-sky.y/h));
      float day=1.-dark;
      float haze=smoothstep(-.09,.38,sky.y);
      vec3 atmo=mix(vec3(.087,.161,.344),vec3(.990,.491,.440),haze);
      atmo=mix(atmo,vec3(1.,.837,.57),smoothstep(.16,.395,sky.y));
      vec3 midnight=mix(vec3(.015,.028,.112),vec3(.183,.297,.53),haze);
      atmo=mix(atmo,midnight,dark);
      atmo+=vec3(.64,.19,.084)*dawn*bell(vec2((sky.x-.905)*1.9,(sky.y-.36)*5.));
      // Warm backlit clouds, out of focus in the reflection.
      vec2 v=vec2((sky.x-.5)*a,sky.y);
      vec2 st=vec2(v.x+clock*.0008,v.y+.032*v.x);
      float e=cloud(st*vec2(.035,.255)+.192);
      float cover=smoothstep(.40,.64,e)*(.75-.52*haze);
      atmo=mix(atmo,mix(vec3(.40,.289,.525),vec3(.075,.115,.24),dark),cover);
      atmo+=vec3(.92,.48,.19)*bell(vec2((e-.60)*23.,(sky.y-.212)*8.))*.26*day;
      vec2 starCoord=(v+vec2(night*.015,-night*.04))*vec2(145.,145.);
      vec3 rand=texture2D(noiseMap,(floor(starCoord)+.5)/256.).rgb;
      float spark=bell((fract(starCoord)-rand.yz*.57-.22)*8.)*smoothstep(.960,1.,rand.x);
      atmo+=vec3(.68,.82,1.)*spark*(.14+.86*dark);
      float beam=1.-sunset;
      atmo+=vec3(1.,.44,.13)*exp(-d*6.)*day*.94;
      float halo=exp(-d*20.)*beam;
      atmo+=vec3(.79,.67,.40)*halo;
      atmo=mix(atmo,vec3(1.,.996,.895),1.-smoothstep(.029,.031,d));
      vec3 mountain=ridge.rgb*mix(vec3(1.),vec3(.24,.39,.60),dark);
      mountain*=1.+(cloud(v*vec2(.45,.75))-.5)*.24;
      mountain+=vec3(.27,.17,.19)*dawn*bell(vec2((sky.x-.94)*3.,(sky.y-.29)*11.));
      vec3 color=mix(atmo,mountain,ridge.a);
      color+=vec3(.97,.478,.16)*day*exp(-d*12.)*.73;
      color+=vec3(1.,.468,.14)*beam*bell(off*vec2(3.45,34.))*.16;
      if(depth>0.){
        float scale=.055+depth*.15;
        float trail=exp(-abs(off.x)/scale)*beam;
        color=mix(color,vec3(.025,.136,.196),sat(.08+depth*.77+rough*.14));
        color+=vec3(.98,.73,.39)*trail*(.11+glimmer*1.1);
        color+=vec3(.13,.24,.32)*glimmer*(.1+.42*day);
        color+=vec3(.84,.55,.34)*exp(-depth*210.)*day*.42;
        if(uv.y>=.48){
          vec2 rp=vec2(uv.x+rip*.29/a,.96-uv.y+rip);
          vec4 instrument=texture2D(reflection,vec2(rp.x,1.-rp.y));
          color=mix(color,instrument.rgb*.77,instrument.a*.82);
        }
        vec2 wake=vec2((uv.x-.72)*a,(uv.y-.48)*5.);
        float radius=length(wake);
        float rings=pow(.5+.5*cos(radius*126.-clock*1.7),9.);
        color+=vec3(.79,.88,1.)*rings*exp(-radius*7.)*.28;
        color*=1.-.65*bell(wake*8.);
      }
      // Revealing a submerged section never advances the sampling clock.
      if(uv.y>edge){
        float z=(uv.y-.48)*1.95;
        vec2 pos=vec2(x,.85*z);
        float n=cloud(pos*.032+clock*.001);
        float shaft=texture2D(noiseMap,vec2((x+z*.192)*.148+clock*.0018,.56)).y;
        float wave=cloud(vec2(x*.023+clock*.001,-.045/(z+.10)));
        vec3 pool=mix(vec3(.086,.527,.546),vec3(.012,.051,.107),sat(z*.92+n*.18));
        pool+=vec3(.26,.70,.64)*pow(shaft,3.)*exp(-z*3.)*(.65-.44*dark);
        pool+=vec3(.48,.75,.71)*bell(vec2((wave-.565)*19.,z*6.))*(.47-.24*dark);
        pool*=mix(vec3(1.),vec3(.52,.72,.88),dark);
        pool+=vec3(.04,.17,.21)*bell(vec2((uv.x-.72)*a*6.,(uv.y-.689)*9.));
        pool+=vec3(.44,.63,.62)*exp(-(uv.y-edge)*240.);
        pool*=1.-.55*smoothstep(.80,.97,z+.14*n);
        color=pool;
      }
      float vig=dot(view-.5,view-.5);
      color*=1.-.82*vig;
      color+=.008*(texture2D(noiseMap,gl_FragCoord.xy/256.).r-.5);
      gl_FragColor=vec4(color,1.);
    }`;

  function habitat(T,renderer,bank){
    const world=new T.Scene(),pool=new T.Scene(),rig=new T.Scene(),back=new T.Scene();
    const camera=new T.PerspectiveCamera(2*Math.atan(.5)*360/tau,16/9,.12,44);
    const resources=new Set(),hold=item=>{resources.add(item);return item};
    const vec=(...p)=>new T.Vector3(...p),rgb=x=>new T.Color(x),rand=seed(3708);
    const group=(parent,x=0,y=0,z=0)=>{
      const m=new T.Group();parent.add(m);m.position.set(x,y,z);return m;
    };
    const bitmap=(width,height,paint)=>{
      const c=d.createElement('canvas');c.width=width;c.height=height;
      paint(c.getContext('2d'),width,height);return c;
    };
    const noise=Uint8Array.from({length:256*256*4},()=>Math.floor(rand()*256));
    const dots=hold(new T.DataTexture(noise,256,256));
    dots.minFilter=dots.magFilter=T.LinearFilter;dots.wrapS=dots.wrapT=T.RepeatWrapping;
    dots.needsUpdate=true;
    const skyline=hold(new T.CanvasTexture(bank));
    const reflection=hold(new T.WebGLRenderTarget(512,320));
    const u={shore:{value:skyline},noiseMap:{value:dots},reflection:{value:reflection.texture}};
    for(const name of ['aspect','clock','pan','night','sunset','dark','dawn','edge'])u[name]={value:0};
    const sky=hold(new T.ShaderMaterial({uniforms:u,depthWrite:false,depthTest:false,
      vertexShader:'varying vec2 view; void main(){view=vec2(uv.x,1.-uv.y); gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:vista
    }));
    const panel=new T.Mesh(hold(new T.PlaneGeometry(2,2)),sky);
    panel.frustumCulled=false;back.add(panel);

    // Hand-built studio strips on the instrument pick up both the remaining
    // warm sky in the west and the cool bank opposite it.
    const env=hold(new T.CubeTexture(Array.from({length:6},(_,j)=>bitmap(64,64,(g,n)=>{
      const wash=g.createLinearGradient(0,0,0,n);
      for(const [p,c] of [[0,'#475498'],[.39,'#fab58e'],[.44,'#0c1731'],[1,'#16627d']])wash.addColorStop(p,c);
      g.fillStyle=wash;g.fillRect(0,0,n,n);
      g.fillStyle='#ffd493';g.fillRect(j%2?20:46,1,4,56);g.fillStyle='#c1ebff';g.fillRect(8,0,7,58);
    }))));
    env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true;
    const grain=hold(new T.CanvasTexture(bitmap(64,96,(g,width,height)=>{
      for(let y=0;y<height;y++){g.fillStyle='hsl(214 12% '+(83+16*rand())+'%)';g.fillRect(0,y,width,1)}
    })));
    grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,2);
    const phong=(color,shininess,options={})=>hold(new T.MeshPhongMaterial({color,shininess,...options}));
    const metal=(color,reflectivity)=>phong(color,60,{specular:0x97b1d5,envMap:env,reflectivity,combine:T.AddOperation,map:grain});
    const matte=phong(0xffffff,15,{vertexColors:true,side:T.DoubleSide,specular:0x182534});
    const reed=phong(0xffffff,22,{vertexColors:true,side:T.DoubleSide,specular:0x423128});
    const flat=color=>hold(new T.MeshBasicMaterial({color}));
    const steel=metal(0x9aaec3,.24),brass=metal(0xd28b46,.22),carbon=metal(0x121e2e,.066),armor=metal(0x475874,.19);
    const ivory=metal(0xd9e1d6,.10),rubber=phong(0x091021,24);
    const amber=flat(0xffb04a),aqua=flat(0x90fff3),shine=flat(0xffebbf);
    const cylinder=new T.CylinderGeometry(1,1,1,36);
    const bolt=new T.CylinderGeometry(1,1,1,6);
    const ball=new T.SphereGeometry(1,24,15),cube=new T.BoxGeometry(1,1,1);
    const vUp=vec(0,1,0);
    const aim=(a,b)=>new T.Quaternion().setFromUnitVectors(vUp,b.clone().sub(a).normalize());
    const batches=new Map();
    // Batch each moving assembly. All bolts, ribs, pebbles and reed tufts
    // on a given rigid part share the same draw call for a given finish.
    function part(parent,shape,material,p,s=[1,1,1],q=null,tint){
      hold(shape);
      if(!batches.has(parent))batches.set(parent,new Map());
      const m=batches.get(parent);
      if(!m.has(material))m.set(material,[]);
      const a=new T.Matrix4().compose(vec(...p),q||new T.Quaternion(),vec(...s));
      m.get(material).push({shape,a,tint});
    }
    function bake(){
      for(const [parent,m] of batches)for(const [material,parts] of m){
        const position=[],normal=[],index=[],color=[],uv=[];
        const temp=vec(),n=new T.Matrix3();
        for(const {shape,a,tint} of parts){
          const b=shape.attributes,base=position.length/3;
          n.getNormalMatrix(a);
          for(let i=0;i<b.position.count;i++){
            temp.fromBufferAttribute(b.position,i).applyMatrix4(a);position.push(temp.x,temp.y,temp.z);
            temp.fromBufferAttribute(b.normal,i).applyNormalMatrix(n);normal.push(temp.x,temp.y,temp.z);
            if(b.uv)uv.push(b.uv.getX(i),b.uv.getY(i));else uv.push(0,0);
            if(material.vertexColors){
              if(b.color)color.push(b.color.getX(i),b.color.getY(i),b.color.getZ(i));
              else color.push(tint?.r??1,tint?.g??1,tint?.b??1);
            }
          }
          if(shape.index)for(const i of shape.index.array)index.push(base+i);
          else for(let i=0;i<b.position.count;i++)index.push(base+i);
        }
        const geo=hold(new T.BufferGeometry());
        for(const [name,data,size] of [['position',position,3],['normal',normal,3],['uv',uv,2],['color',color,3]])
          if(data.length)geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
        geo.setIndex(index);parent.add(new T.Mesh(geo,material));
      }
      batches.clear();
    }
    function bar(parent,a,b,r,mat,shape=cylinder,tint){
      const v=vec(...a),w=vec(...b);
      part(parent,shape,mat,v.clone().lerp(w,.5).toArray(),[r,v.distanceTo(w),r],aim(v,w),tint);
    }
    function cable(parent,pts,r,mat){
      const curve=new T.CatmullRomCurve3(pts.map(p=>vec(...p)));
      part(parent,new T.TubeGeometry(curve,32,r,8,false),mat,[0,0,0]);
    }
    const lights=[rig,world,pool].map((scene,i)=>{
      const sun=new T.DirectionalLight(0xffc07c,2.3),rim=new T.DirectionalLight(0xa8dbff,1.16);
      const fill=new T.HemisphereLight(0xddeeff,i===2?0x135063:0x664d57,1.48);
      const front=new T.DirectionalLight(0xd6f6ff,.64);
      sun.position.set(-5,3,-5);rim.position.set(4,3,-2);front.position.set(-3,3,5);
      scene.add(sun,rim,fill,front);return {sun,rim,fill,front};
    });
    const top=group(rig),lower=group(pool);
    // The logger head is bolted to a dark mooring shaft. A shorter forward
    // guard surrounds the immersed optical cap. Both remain at a fixed depth.
    const rotateY=new T.Quaternion().setFromAxisAngle(vUp,-.28);
    top.quaternion.copy(rotateY);lower.quaternion.copy(rotateY);
    function ring(parent,y,r,h,m,x=0,z=0){part(parent,cylinder,m,[x,y,z],[r,h,r])}
    ring(top,.52,.119,1.04,steel);
    for(const [y,r,h,m] of [
      [.03,.174,.065,rubber],[.085,.16,.049,brass],[.14,.138,.022,carbon],
      [.48,.135,.23,carbon],[.385,.146,.024,steel],[.56,.145,.036,brass],
      [.77,.19,.12,carbon],[.85,.24,.044,brass],[.92,.262,.094,armor],
      [1.24,.272,.58,ivory],[1,.286,.065,carbon],[1.05,.279,.024,brass],
      [1.48,.286,.082,carbon],[1.53,.274,.035,aqua],[1.58,.29,.067,carbon],
      [1.634,.266,.04,steel],[1.662,.189,.023,rubber],[1.71,.099,.091,brass]
    ])ring(top,y,r,h,m);
    part(top,ball,amber,[0,1.76,0],[.082,.068,.082]);
    ring(top,1.66,.045,.17,carbon,.171,-.074);
    ring(top,1.80,.015,.26,rubber,.171,-.074);
    ring(top,1.94,.023,.08,carbon,.171,-.074);
    for(let i=0;i<16;i++){
      const j=tau*i/16,x=Math.sin(j),z=Math.cos(j);
      ring(top,.93,.018,.038,steel,x*.253,z*.253);
      if(i%2)continue;
      ring(top,1.641,.022,.043,brass,x*.223,z*.223);
      ring(top,1.644,.014,.056,carbon,x*.223,z*.223);
      bar(top,[.117*x,.361,.117*z],[.117*x,.53,.117*z],.016,armor,bolt);
    }
    // Armored status window has intentionally no numbers or lettering.
    part(top,cube,armor,[0,1.257,.253],[.415,.312,.098]);
    part(top,cube,rubber,[0,1.258,.308],[.349,.243,.026]);
    for(const x of [-.181,.181])for(const y of [1.14,1.372])
      bar(top,[x,y,.293],[x,y,.324],.017,steel,bolt);
    bar(top,[0,1.26,.315],[0,1.26,.339],.091,brass);
    bar(top,[0,1.26,.334],[0,1.26,.35],.074,carbon);
    bar(top,[0,1.26,.345],[0,1.26,.357],.05,aqua);
    const wire=[[.236,1.179,0],[.412,1.05,0],[.388,.746,0],[.19,.488,0],[.14,.275,.11],[.146,0,.186]];
    cable(top,wire,.034,rubber);
    bar(top,[.22,1.18,0],[.347,1.18,0],.078,brass);
    ring(lower,-2.35,.088,4.7,armor,0,-.043);
    cable(lower,[[.146,0,.186],[.158,-.24,.184],[.069,-.48,.172],[.034,-.81,.175]],.034,rubber);
    for(const y of [-.69,-1.14])part(lower,cube,brass,[0,y,.06],[.256,.054,.42]);
    for(const [y,r,h,m] of [
      [-.53,.092,.19,carbon],[-.68,.153,.115,armor],[-.925,.142,.408,steel],
      [-1.04,.158,.092,brass],[-1.15,.154,.116,carbon],[-1.257,.113,.088,armor],
      [-1.328,.091,.048,aqua],[-1.537,.17,.056,steel]
    ])ring(lower,y,r,h,m,0,.21);
    for(let i=0;i<6;i++)ring(lower,-1.349,.017,.36,steel,.148*Math.sin(tau*i/6),.21+.148*Math.cos(tau*i/6));

    // Ribbon leaves have a central keel and independently curved tips.
    function leaf(parent,base,delta,width,curve,twist,tint,material){
      const a=[],c=[],indices=[],steps=8;
      for(let i=0;i<=steps;i++){
        const t=i/steps,l=t*t,half=width*(.23+.77*Math.sin(t**.69*Math.PI))*Math.sqrt(1-t+.002);
        const fx=base[0]+delta[0]*l+curve*Math.sin(t*3.8);
        const fy=base[1]+delta[1]*t, fz=base[2]+delta[2]*l;
        const angle=t*twist;
        for(let j=-1;j<=1;j++){
          const shade=(j===-1?1.74:j===0?1:.49)*(.15+1.2*t);
          a.push(fx+half*j*Math.cos(angle),fy,fz+half*(j*Math.sin(angle)+(j===0?.47:0)));
          c.push(tint.r*shade,tint.g*shade,tint.b*shade);
        }
        if(i<steps){
          const k=i*3;indices.push(k,k+1,k+3,k+1,k+4,k+3,k+1,k+2,k+4,k+2,k+5,k+4);
        }
      }
      const geo=new T.BufferGeometry();geo.setIndex(indices);
      geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();
      part(parent,geo,material,[0,0,0]);
    }
    function tuft(parent,n,size,cattails){
      for(let i=0;i<n;i++){
        const h=size*(.34+rand()*.75),ang=tau*rand(),x=Math.sin(ang)*.5*rand(),z=Math.cos(ang)*.32;
        const tone=rgb(cattails?0x343e31:0x19645e).lerp(rgb(cattails?0x947034:0x90cd57),rand()**2*.92);
        leaf(parent,[x,0,z],[Math.sin(ang)*size*(.18+rand()*.32),h,Math.cos(ang)*.67],
          .023+rand()*(cattails?.062:.132),rand()*.23-.11,rand()*3-1.5,tone,cattails?reed:matte);
      }
      if(!cattails)return;
      for(let i=0;i<6;i++){
        const x=rand()*1.10-.55,z=.6*rand(),h=size*(.62+.62*rand()),dx=(rand()-.5)*1.14;
        const at=t=>[x+dx*t,h*t,z+.09*t];
        bar(parent,at(0),at(1.102),.013,reed,bolt,rgb(0x646738));
        bar(parent,at(.788),at(.966),.055,reed,cylinder,rgb(0x543022));
        bar(parent,at(.956),at(.97),.052,reed,bolt,rgb(0xb87036));
      }
    }
    const left=group(world),right=group(world),near=group(world);
    tuft(left,44,2.86,true);tuft(right,38,2.47,true);tuft(near,31,2.65,true);
    const weed=group(pool),farWeed=group(pool),rocks=group(pool);
    tuft(weed,43,2.43,false);tuft(farWeed,73,2.64,false);
    const stone=new T.SphereGeometry(1,8,5);
    const pos=stone.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      pos.setXYZ(i,x+.16*y,y*(.85+.16*Math.sin(4*x+3*z)),z+.08*Math.cos(4*y));
    }
    for(let i=0;i<208;i++){
      const x=rand()*20-10,z=rand()*2.9-1.6,h=.065+rand()**3*.35;
      part(rocks,stone,matte,[x,-.20+.051*Math.abs(x)+rand()*.31+.36*z,z],[h*1.65,h,h*1.2],
        new T.Quaternion().setFromAxisAngle(vUp,tau*rand()),rgb(0x092137).lerp(rgb(0x476261),rand()**2));
    }
    for(const p of [left,right])for(let j=0;j<12;j++){
      const x=(j-5.5)*.142,s=.09+.16*rand();
      part(p,stone,reed,[x,.028,.42+rand()*.142],[s*1.52,s*.63,s],null,rgb(0x292b2e));
    }
    // Rooted broadleaf stems behind the blades, with opposite leaf pairs.
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.49,h=1.71+rand()*.96;
      bar(weed,[x,0,-.16],[x+.24,h,-.16],.016,matte,bolt,rgb(0x49893e));
      for(let i=0;i<7;i++)for(const k of [-1,1]){
        const t=.34+.09*i;
        leaf(weed,[x+.24*t,h*t,-.16],[k*(.37-.17*t),.26,.19*rand()],.095,
          .054*k,.69*k,rgb(0x589c45),matte);
      }
    }
    // Local freshwater fish. The trunk is lofted through cross-sections,
    // narrowing into a peduncle with separately hinged tail, operculum and fin.
    function minnow(){
      const body=group(pool),tail=group(body,.583,.043),gill=group(body,-.274,-.018,.166);
      const fin=group(body,-.213,-.077,.16);
      const points=[],colors=[],uv=[],index=[],m=30,k=24;
      const scales=hold(new T.CanvasTexture(bitmap(128,96,(g,w,h)=>{
        g.fillStyle='#f3f6f9';g.fillRect(0,0,w,h);
        for(let row=0;row<9;row++)for(let i=-1;i<9;i++){
          g.beginPath();g.arc((i+.5*(row%2))*16,row*12-3,8.2,-.87,.87);
          g.strokeStyle='#768184';g.lineWidth=1.46;g.stroke();
        }
      })));
      scales.wrapS=scales.wrapT=T.RepeatWrapping;scales.repeat.set(4,2);
      scales.colorSpace=T.SRGBColorSpace;
      const skin=phong(0xffffff,30,{vertexColors:true,map:scales,specular:0x94cad4});
      const colorsAt=y=>y<-.15?rgb(0xffe6b4).lerp(rgb(0x8de2d1),1+y):
        rgb(0x9edbd2).lerp(rgb(0x1a394e),clamp(y*1.3+.23,0,1));
      for(let i=0;i<=m;i++){
        const t=i/m,width=(.03+Math.sin(Math.PI*t**.74))**.65+ease(t,.66,1)*.2;
        for(let j=0;j<=k;j++){
          const phi=tau*j/k,y=Math.cos(phi),z=Math.sin(phi);
          const side=colorsAt(y);
          if(t>.32&&t<.90&&y>=.28&&Math.sin((t-.28)*57-.9*y)>.21)side.multiplyScalar(.56);
          if(y===0||Math.abs(y)<.06)side.lerp(rgb(0x505845),.73);
          points.push(-.74+1.36*t,y*width*.265+.045*(t-.4),z*width*.168);
          colors.push(side.r,side.g,side.b);uv.push(t,j/k);
          if(i<m&&j<k){
            const a=i*(k+1)+j;
            index.push(a,a+1,a+k+1,a+1,a+k+2,a+k+1);
          }
        }
      }
      const geo=new T.BufferGeometry();geo.setIndex(index);
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.computeVertexNormals();part(body,geo,skin,[0,0,0]);
      function fan(parent,origin,border,color){
        const a=[],index=[],c=[];
        for(let i=0;i<border.length;i++){
          const b=border[i];
          a.push(...origin,...b);const tip=rgb(color).lerp(rgb(0x9f5932),.46);
          c.push(.072,.088,.11,tip.r,tip.g,tip.b);
          bar(parent,origin,b,.0062,matte,bolt,rgb(0xf4bb70));
          if(i>0)index.push(2*i-2,2*i-1,2*i+1);
        }
        const f=new T.BufferGeometry();f.setIndex(index);
        f.setAttribute('position',new T.Float32BufferAttribute(a,3));
        f.setAttribute('color',new T.Float32BufferAttribute(c,3));f.computeVertexNormals();
        part(parent,f,matte,[0,0,0]);
      }
      fan(tail,[0,0,0],[[.27,.25,0],[.30,.20,0],[.29,.14,0],[.24,.056,0],[.22,0,0],[.25,-.065,0],[.28,-.12,0],[.29,-.19,0],[.27,-.25,0]],0xf7833e);
      fan(body,[-.18,.19,0],[[-.046,.363,0],[.006,.357,0],[.06,.34,0],[.143,.295,0],[.216,.235,0],[.27,.155,0]],0x4e878b);
      fan(body,[.023,-.159,0],[[.14,-.31,0],[.18,-.313,0],[.23,-.276,0],[.264,-.24,0],[.268,-.17,0]],0xf27d39);
      fan(fin,[0,0,0],[[.09,-.144,.056],[.162,-.143,.086],[.21,-.13,.086],[.215,-.096,.085],[.21,-.061,.093],[.196,-.04,.088]],0xee8746);
      part(gill,ball,matte,[-.077,.004,-.021],[.147,.147,.031],null,rgb(0x81ae99));
      for(const s of [-1,1]){
        part(body,ball,matte,[-.505,.049,.122*s],[.058,.058,.033],null,rgb(0xf9bf55));
        part(body,ball,rubber,[-.511,.048,.15*s],[.034,.038,.021]);
        part(body,ball,shine,[-.526,.067,.17*s],[.009,.009,.007]);
      }
      bar(body,[-.732,-.026,.028],[-.632,-.082,.106],.009,rubber,bolt);
      return {body,tail,fin,gill};
    }
    const fish=minnow();
    const particles=[];
    for(let j=0;j<290;j++)particles.push(21*rand()-10.5,-5*rand(),8*rand()-6);
    const silt=hold(new T.BufferGeometry());
    silt.setAttribute('position',new T.Float32BufferAttribute(particles,3));
    const dust=new T.Points(silt,hold(new T.PointsMaterial({color:0xb5f3ec,transparent:true,opacity:.40,size:.031,depthWrite:false})));
    pool.add(dust);bake();

    let reflected=false,ratio=0,lastPan=-1;
    renderer.autoClear=false;
    function draw(s,width,height){
      const a=width/height,m=clamp(a/1.2,.51,1),t=s.clock;
      const truck=-.91*s.pan*m,edge=.48+.52*(1-s.cut);
      camera.aspect=a;camera.position.set(truck,0,8);camera.updateProjectionMatrix();
      // Off-axis tracking keeps the fixed sensor axis at the same screen
      // fraction while near and far objects move relative to one another.
      camera.projectionMatrix.elements[8]=-truck/(4*a);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      const place=(obj,x,y,z,scale=1)=>{
        const h=8-z;
        obj.position.set((x-.5)*a*h,(.5-y)*h,z);obj.scale.setScalar(h*scale/8);
      };
      place(top,.72,.48,0);place(lower,.72,.48,0);
      top.scale.x=top.scale.z=lower.scale.x=lower.scale.z=m;
      place(left,-.006,.472,1.1,m);place(right,1.017,.472,.52,m);
      place(near,-.045,1.08,4.85,m*1.41);near.scale.y=.78;
      left.rotation.z=-.058+.011*Math.cos(1.8*t);
      right.rotation.z=.038+.012*Math.cos(1.1*t);
      near.rotation.z=-.04+.014*Math.sin(t);
      place(weed,.274,.996,-.58,m);place(farWeed,.983,.974,-2.55,m);
      weed.scale.y=1.08;farWeed.scale.y=1.25;
      weed.rotation.z=-.037+.048*Math.sin(t*.83);
      place(rocks,.50,.978,-.32);
      place(fish.body,.48+.019*Math.sin(.77*t),.671+.011*Math.sin(1.21*t),-.96,m*1.24);
      fish.body.rotation.y=.28+.18*Math.cos(1.9*t);
      fish.body.rotation.z=.086*Math.sin(1.3*t);
      fish.tail.rotation.y=.61*Math.sin(4.3*t);
      fish.gill.rotation.y=.16+.24*Math.sin(5.13*t);
      fish.fin.rotation.y=.39*Math.cos(3.4*t);
      dust.position.x=Math.sin(.81*t)*.085;dust.position.y=.053*Math.cos(.6*t);
      for(const [i,l] of lights.entries()){
        l.sun.intensity=2.75*(1-s.set)+.28*s.dawn;
        l.rim.intensity=i===2?1.65:1.74-.55*s.dark;
        l.fill.intensity=(i===2?1.25:1.48)-s.dark*.54;
        l.front.intensity=(i===2?.77:.65)-.2*s.dark;
      }
      for(const [key,v] of Object.entries({aspect:a,clock:t,pan:s.pan,night:s.night,sunset:s.set,dark:s.dark,dawn:s.dawn,edge}))u[key].value=v;
      // The reflection is sampled through the wave field. Freeze this small
      // offscreen pass once the camera stops and the section is fully open.
      if(!reflected||((ratio!==a||s.pan!==lastPan)&&s.cut<1)){
        renderer.setRenderTarget(reflection);renderer.setClearColor(0,0);renderer.clear();
        renderer.render(rig,camera);renderer.setRenderTarget(null);
        reflected=true;ratio=a;lastPan=s.cut<1?s.pan:-1;
      }
      renderer.setClearColor(0,1);renderer.clear();renderer.render(back,camera);
      if(s.cut>0){
        renderer.setScissor(0,0,width,Math.floor(height*(1-edge)));
        renderer.setScissorTest(true);renderer.render(pool,camera);renderer.setScissorTest(false);
      }
      renderer.render(rig,camera);renderer.render(world,camera);
    }
    return {draw,dispose(){for(const item of resources)item.dispose();resources.clear()}};
  }

  // Canvas-only view for unavailable GPU, context loss or the initial load.
  // Uses the same watershed, positions, darkness and cutaway timing.
  function poster(canvas,bank,s,width,height){
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    const g=canvas.getContext('2d');
    if(!g)return;
    const W=width/height*800,r=seed(313),m=clamp(W/960,.51,1),X=.72*W;
    g.setTransform(height/800,0,0,height/800,0,0);
    function gradient(a,b,...stops){
      const p=g.createLinearGradient(0,a,0,b);
      stops.forEach((c,i)=>p.addColorStop(i/(stops.length-1),c));return p;
    }
    function oval(x,y,w,h,c){
      g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fillStyle=c;g.fill();
    }
    function paint(flip){
      g.save();
      if(flip){g.translate(0,594);g.scale(1,-1)}
      g.fillStyle=gradient(-60,297,'#122754','#af637b','#ffc67a');g.fillRect(0,-210,W,507);
      g.globalAlpha=s.dark;
      g.fillStyle=gradient(-60,297,'#06112b','#1b3264',s.dawn>.6?'#cb7f83':'#475a89');
      g.fillRect(0,-210,W,507);
      for(let i=0;i<90;i++)oval(r()*W,r()*212,r()+.4,.72,'#fff');
      g.globalAlpha=1-s.set;
      const y=194+88*s.set,beam=g.createRadialGradient(.46*W,y,16,.46*W,y,150);
      beam.addColorStop(0,'#ffe796');beam.addColorStop(1,'#f78d3000');
      oval(.46*W,y,150,150,beam);oval(.46*W,y,24,24,'#ffffd5');
      g.globalAlpha=1;
      const span=W/clamp(.49*W/800,.49,.916);
      g.drawImage(bank,(W-span)/2,0,span,297);
      g.globalAlpha=s.dark*.51;g.fillStyle='#031530';g.fillRect(0,0,W,297);
      g.restore();
    }
    paint(false);paint(true);
    g.fillStyle=gradient(297,800,'#09203b24','#092845ca');g.fillRect(0,297,W,503);
    for(let i=0;i<330;i++){
      const x=r()*W,y=r()*436+301;
      g.fillStyle=(Math.abs(x-.46*W)<42&&s.set<.6)?'#ffdf9ac8':'#8ab5ca54';
      g.fillRect(x,y,3+23*r(),.46+r());
    }
    const edge=384+416*(1-s.cut);
    if(s.cut){
      g.save();g.beginPath();g.rect(0,edge,W,800-edge);g.clip();
      g.fillStyle=gradient(384,800,s.set>.5?'#215675':'#389594','#063449','#06172c');g.fillRect(0,384,W,416);
      g.fillStyle='#acd8e4';g.fillRect(0,edge,W,2.5);
      g.save();g.translate(.48*W,536);g.scale(m,m);
      const silver=gradient(-25,25,'#103d5c','#b2d8be','#eedcaa');
      g.fillStyle='#d48a5e';g.beginPath();g.moveTo(44,0);g.lineTo(84,28);g.lineTo(79,0);g.lineTo(84,-28);g.fill();
      oval(0,0,63,24,silver);oval(-39,-3,6,6,'#f5c653');oval(-40,-3,4,4,'#081428');
      g.restore();
      for(let j=0;j<30;j++){
        const x=(j<20?.286:.9)*W+(r()-.5)*70;
        g.beginPath();g.moveTo(x,810);const b=(r()-.5)*115,h=540+195*r();
        g.quadraticCurveTo(x+b,664,x+b*.86,h);g.quadraticCurveTo(x+b+26,675,x+15,810);
        g.fillStyle=j%2?'#427b5c':'#69a45f';g.fill();
      }
      g.fillStyle='#2f475e';g.fillRect(X-7,384,14,416);
      for(const [y,w,h,c] of [[437,15,61,'#82a3b7'],[477,16,10,'#e7a64b'],[489,12,30,'#0c1f33'],[516,10,6,'#a4fef4']]){
        g.fillStyle=c;g.fillRect(X-w*m,y,2*w*m,h);
      }
      g.restore();
    }
    g.save();g.translate(X,384);g.scale(m,1);
    const metal=g.createLinearGradient(-25,0,25,0);
    ['#806854','#f9ddbb','#b7c1ca','#304667','#77acd7'].forEach((c,i)=>metal.addColorStop(i/4,c));
    for(const [y,w,h,c] of [[0,11,110,metal],[12,14,8,'#c99152'],[79,22,17,'#16304c'],[92,28,63,metal],
      [95,28,6,'#aa7236'],[110,21,30,'#0a152b'],[146,29,14,'#152939'],[152,29,3,'#a7ffed'],[161,11,10,'#ecad63']]){
      g.fillStyle=c;g.fillRect(-w,-y-h,2*w,h);
    }
    oval(0,-126,6,6,'#8ffffc');g.restore();
    for(let j=0;j<42;j++){
      const side=j%2?-1:1,x=(side<0?W:0)+side*(r()*W*.086-4),tip=x+side*(r()*72-9);
      const y=135+258*r();
      g.strokeStyle='#111d23';g.lineWidth=3;g.beginPath();g.moveTo(x,810);
      g.quadraticCurveTo(x+side*36,521,tip,y);g.stroke();
      if(j%3===0)oval(tip,y,5.6,21,'#4c3020');
    }
  }
  function mount(container){
    const root=d.createElement('div'),gl=d.createElement('canvas'),flat=d.createElement('canvas');
    root.className='genesis-pond';root.setAttribute('role','img');
    root.setAttribute('aria-label','A fixed probe beside reeds in a mountain pond.');
    root.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none';
    for(const c of [flat,gl]){c.style.cssText='display:block;width:100%;height:100%';root.append(c)}
    container.prepend(root);
    const reduce=w.matchMedia?.('(prefers-reduced-motion: reduce)');
    const bank=watershed(),off=[];
    let renderer,model,observer,dead=false,lost=false,drawn='',last={time:0,mode:'intro',motion:true,night:0};
    function on(target,type,fn){
      if(!target?.addEventListener)return;
      target.addEventListener(type,fn);off.push(()=>target.removeEventListener(type,fn));
    }
    function release(){
      model?.dispose();model=null;
      if(renderer){
        renderer.dispose();
        if(!renderer.getContext().isContextLost())renderer.forceContextLoss();
        renderer=null;
      }
    }
    function draw(){
      if(dead)return;
      const s=state(last,reduce?.matches),x=root.clientWidth,y=root.clientHeight;
      if(!x||!y)return;
      const mobile=Math.min(x,y)<=420;
      const scale=Math.min(w.devicePixelRatio||1,mobile?2.25:1.65,Math.sqrt((mobile?690000:1360000)/(x*y)),2048/Math.max(x,y));
      const width=Math.max(1,Math.round(x*scale)),height=Math.max(1,Math.round(y*scale));
      // Holding on an identical still should not wake the GPU on every
      // narration tick. Invalidate this cache on restore and renderer changes.
      const key=[width,height,!!model,...Object.values(s)].join('/');
      if(drawn===key)return;
      drawn=key;
      const description=s.cut>=.83?'A fixed pond probe above aquatic plants and a fish, visible through a cutaway.':'A fixed probe beside reeds in a mountain pond.';
      if(root.getAttribute('aria-label')!==description)root.setAttribute('aria-label',description);
      if(renderer&&model&&!lost){
        try{
          if(gl.width!==width||gl.height!==height)renderer.setSize(width,height,false);
          model.draw(s,width,height);
          flat.style.display='none';gl.style.display='block';root.dataset.renderer='webgl';return;
        }catch{release()}
      }
      flat.style.display='block';gl.style.display='none';root.dataset.renderer='canvas';
      poster(flat,bank,s,width,height);
    }
    function set(next){
      if(dead)return;
      last={...last,...next};draw();
    }
    function dispose(){
      if(dead)return;
      dead=true;observer?.disconnect();for(const remove of off)remove();
      release();root.remove();
    }
    on(gl,'webglcontextlost',event=>{
      event.preventDefault();lost=true;model?.dispose();model=null;draw();
    });
    on(reduce,'change',draw);on(w,'pageshow',()=>{drawn='';draw()});
    if(w.ResizeObserver){observer=new w.ResizeObserver(draw);observer.observe(root)}
    else on(w,'resize',draw);
    draw();
    (async()=>{
      try{
        const T=w.THREE||await w.MCModels?.needThree?.();
        if(dead||!T?.WebGLRenderer)return;
        const opts={alpha:false,antialias:true,powerPreference:'low-power'};
        const context=gl.getContext('webgl2',opts)||gl.getContext('webgl',opts);
        if(!context)return;
        renderer=new T.WebGLRenderer({canvas:gl,context,...opts});
        // Register after THREE's own handler. Browsers may flush microtasks
        // between native listeners, before the renderer restores GL state.
        on(gl,'webglcontextrestored',()=>{
          if(dead||!renderer)return;
          try{model=habitat(T,renderer,bank);lost=false}catch{release()}
          draw();
        });
        model=habitat(T,renderer,bank);draw();
      }catch{if(!dead){release();draw()}}
    })();
    return {set,dispose};
  }
  w.GenesisPond={mount};
})(window,document);
