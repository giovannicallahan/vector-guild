/* Interactive companions to the engineering films. All motion derives from the
   playback position, including partial layers, pilot lights and wheel travel. */
(function(M){
  'use strict';
  const {PI,sin,cos,abs,sqrt,hypot,floor,min,max}=Math,turn=PI*2;
  const cyan=0x5ef2ee,ice=0xc1f9ff,blue=0x6fbcff,gold=0xffc367,orange=0xff8751,
    brass=0xdf8a35,red=0xff695b,white=0xe6eff6,
    gunmetal=0x354d68,navy=0x162c49,steel=0x7798af,silver=0xafc8de,rubber=0x0f1927;
  const clamp=x=>min(1,max(0,x));
  const ease=x=>{const t=clamp(x);return t*t*(3-2*t)};
  const fmt=x=>String(+x.toFixed(2));
  const dial=(key,name,min,max,initial,unit='',step=1)=>({key,name,min,max,initial,unit,step});
  const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const horizontal=object=>{object.rotation.x=-PI/2;return object};

  // Repeated hardware, floor planks and ticks use one draw per material.
  // Each pose supplies a center, a size multiplier and optional Euler angles.
  function copies({T,root},geometry,material,poses,parent=root){
    const obj=new T.InstancedMesh(geometry,material,poses.length),local=new T.Object3D();
    for(const [i,[p,size=[1,1,1],angles=[0,0,0]]] of poses.entries()){
      local.position.set(...p);local.scale.set(...size);local.rotation.set(...angles);
      local.updateMatrix();obj.setMatrixAt(i,local.matrix);
    }
    parent.add(obj);return obj;
  }
  const blocks=(k,material,poses,parent)=>copies(k,new k.T.BoxGeometry(1,1,1),material,poses,parent);
  function extrude(k,shape,depth,bevel,paint,position,parent){
    const g=new k.T.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelEnabled:!!bevel,bevelSize:bevel,
      bevelThickness:bevel,bevelSegments:2,curveSegments:10,steps:1});
    g.translate(0,0,bevel-depth*.5);
    return k.mesh(g,paint,position,parent);
  }
  function rounded(T,w,h,r){
    const shape=new T.Shape(),x=w*.5,y=h*.5;
    shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);
    shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);shape.lineTo(-x+r,y);
    shape.quadraticCurveTo(-x,y,-x,y-r);shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
    return shape;
  }

  // Use a common pitch for the two wheels, then scale the whole mechanism to
  // the viewport. Each tooth has tapered flanks and root and tip clearance.
  function gear(k,n,r,x,phase,cold){
    const {T,group,root,mesh,metal,lamp,rod,ring,orb,tag}=k;
    const spindle=group(root,[x,0,0]),wheel=group(spindle),rim=new T.Shape(),bore=new T.Path(),
      pitch=turn/n,unit=2*r/n,bevel=unit*.022,color=cold?cyan:gold,
      body=metal(cold?0x27b6bd:0xe29832,.29,.45),chrome=metal(silver,.24,.63),
      bed=metal(gunmetal,.35,.56),light=lamp(color);
    const inner=r*.53,band=r-1.36*unit;
    const profile=[[-.5,-1.15],[-.36,-1.15],[-.31,-.82],[-.219,0],
      [-.12,.82],[.12,.82],[.219,0],[.31,-.82],[.36,-1.15]];
    for(let i=0;i<n;i++)for(const [j,[fraction,offset]] of profile.entries()){
      const angle=(i+fraction)*pitch,d=r+offset*unit;
      rim[i||j?'lineTo':'moveTo'](d*cos(angle),d*sin(angle));
    }
    rim.closePath();bore.absarc(0,0,inner,0,turn,true);rim.holes.push(bore);
    extrude(k,rim,.35,bevel,body,[0,0,0],wheel);
    ring(inner,.025,chrome,[0,0,.17],wheel);
    ring(band,.015,light,[0,0,.181],wheel);
    ring(band,.015,body,[0,0,-.181],wheel);
    // The aligned marks indicate complete turns even on a wheel with many teeth.
    const radial=(a,d,z)=>[d*cos(a),d*sin(a),z];
    const spoke=cold?5:7;
    blocks(k,body,list(spoke,i=>{
      const a=turn*i/spoke;
      return [radial(a,.34*r,0),[.45*r,.117*r,.19],[0,0,a]];
    }),wheel);
    const bolts=list(spoke,i=>[radial(turn*i/spoke,r*.61,.172)]);
    copies(k,new T.SphereGeometry(.032,10,6),bed,bolts,wheel);
    rod([0,0,-.51],[0,0,.22],.126,chrome,spindle);
    rod([0,0,-.21],[0,0,.215],.27,bed,wheel);
    rod([0,0,.216],[0,0,.25],.229,metal(navy),wheel);
    ring(.243,.022,chrome,[0,0,.226],wheel);
    tag(String(n),[0,0,.293],color,.35,spindle);
    const mark=radial(PI/2-phase,band,.217);
    orb(.07,lamp(white),mark,wheel);ring(.089,.016,light,mark,wheel);
    const pointer=mesh(new T.ConeGeometry(.088,.19,12),lamp(ice),[0,r+unit*.82+.233,0],spindle);
    pointer.rotation.z=PI;
    return angle=>{wheel.rotation.z=phase+angle};
  }
  M.register('gears',{
    title:'Speed up the gold wheel',
    goal:'Make the gold gear turn four times for every three turns of the blue driver. Watch the white marks pass the pointers.',
    camera:[-13,16],radius:2.61,period:12,still:.135,
    controls:[dial('teeth','Blue gear teeth',12,36,12,'',4)],
    value:p=>`Three blue turns move ${p.teeth*3} teeth  ·  ${fmt(p.teeth/8)} gold turns`,
    won:p=>3*p.teeth===4*24,
    hint:p=>`Each gold turn takes 24 teeth. ${3*p.teeth<96?'Add':'Remove'} blue teeth until three blue turns move the same number as four gold ones.`,
    success:'Four sets of 24 teeth pass the join in three blue turns. The wheels turn in opposite directions.',
    build(k,p){
      const a=p.teeth,b=24,size=2.46/(a+b);
      const driver=gear(k,a,a*size,-b*size,0,true);
      // A blue tooth is centered at the right, opposite a gap on the gold wheel.
      const follower=gear(k,b,b*size,a*size,PI/b,false);
      return t=>{driver(-turn*6*t);follower(turn*6*t*a/b)};
    }
  });

  // Each new group owns its far pair of posts. The near pair already belongs
  // to the previous group, so even a partially built span has no double posts.
  M.register('bridge',{
    title:'Share the uprights',
    goal:'Build both sides of the span using exactly fourteen gold posts. Watch which parts arrive with each bay.',
    camera:[-14,18],radius:2.7,period:7.5,still:.88,
    controls:[dial('bays','Bays across the span',2,8,4)],
    value:p=>`${p.bays+1} posts per side  ·  ${(p.bays+1)*2} posts in all`,
    won:p=>p.bays===6,
    hint:p=>`Start with the first pair. Each bay shares its near posts and adds only two more. Try ${p.bays<6?'more':'fewer'} bays.`,
    success:'Six bays need seven posts along each side. Both sides together use fourteen posts.',
    build(k,p){
      const {root,group,box,rod,metal,lamp}=k,rail=metal(silver),beam=metal(gunmetal),
        post=metal(brass,.36,.48),deck=metal(0x789cb4,.65,.15),whiteLight=lamp(0xffed9e);
      const n=p.bays,d=4.9/n,left=-2.45,far=.635;
      // Narrow piers and an inset water surface keep the foundations visible.
      box([5.49,.22,3.35],metal(0x08405a,.36,.1),[0,-1.02,0]);
      box([5.5,.052,3.36],metal(0x16748a,.26,.18),[0,-.89,0]);
      const wake=blocks(k,lamp(0x54c6d4,.68),list(30,i=>[
        [2.46*sin(31*i),-.857,1.41*cos(17*i)],[.07+.155*abs(sin(i)),.008,.013],[0,.26*sin(i),0]
      ]));
      for(const side of [-1,1]){
        box([.56,.73,1.62],beam,[side*2.43,-.51,0]);
        box([.74,.14,1.74],rail,[side*2.43,-.225,0]);
        box([.46,.032,1.68],lamp(cyan),[side*2.43,-.39,0]);
      }
      const stages=[];
      for(let i=0;i<=n;i++){
        const part=group(root,[left+d*i,0,0]),posts=[],ends=[],frames=[],lights=[];
        stages.push(part);
        for(const z of [-far,far]){
          posts.push([[0,.53,z],[.093,1.1,.093]]);
          ends.push([[0,1.088,z],[.14,.117,.14]]);
          lights.push([[0,1.153,z],[.112,.032,.112]]);
          frames.push([[0,.022,z],[.14,.137,.14]]);
          if(i){
            frames.push([[-d/2,-.081,z],[d,.149,.11]]);
            ends.push([[-d/2,1.087,z],[d,.071,.074]],
              [[-d/2,.555,z],[hypot(d,1.01),.049,.049],[0,0,(i%2?1:-1)*Math.atan2(1.01,d)]]);
          }
        }
        blocks(k,post,posts,part);blocks(k,beam,frames,part);
        blocks(k,rail,ends,part);blocks(k,whiteLight,lights,part);
        if(i){
          const slats=Math.ceil(d/.17);
          blocks(k,deck,list(slats,j=>[[-d*(j+.5)/slats,-.017,0],[d/slats-.01,.095,1.205]]),part);
        }
      }
      const lights=group();
      for(const z of [-far,far])rod([0,0,z],[0,1.1,z],.079,lamp(gold,.34),lights);
      return t=>{
        const progress=n*clamp(t/.78);
        for(let i=1;i<=n;i++){
          const u=ease(progress-i+1);
          stages[i].visible=u>0;
          stages[i].position.y=(1-u)*.89;
        }
        const last=floor(progress);
        lights.visible=progress<n;
        lights.position.x=left+d*last;
        wake.position.z=.12*sin(t*turn);
      };
    }
  });

  function armSection(k,parent,length,span,y,paint,light){
    const {T,rod,box,ring,metal,lamp}=k;
    horizontal(extrude(k,rounded(T,length+.24,.27,.11),.146,.022,metal(paint),[length*.5,y,0],parent));
    box([length-.18,.033,.146],metal(gunmetal),[length*.5,y+.076,0],parent);
    box([length-.21,.02,.035],lamp(light),[length*.5,y+.099,0],parent);
    if(span>1)blocks(k,lamp(ice),list(span-1,i=>[[(i+1)*length/span,y+.103,0],[.024,.024,.226]]),parent);
    rod([0,y-.124,0],[0,y+.164,0],.183,metal(navy),parent);
    horizontal(ring(.15,.026,lamp(light),[0,y+.154,0],parent));
    rod([0,y+.158,0],[0,y+.179,0],.112,metal(steel),parent);
  }
  const near=p=>abs(p.inner-p.outer),far=p=>p.inner+p.outer;
  M.register('reach',{
    title:'Trace both reach limits',
    goal:'Match the two blue guide circles. The tool should reach as close as one unit to the center and as far as seven.',
    camera:[-8,53],radius:3.02,period:9,still:.16,
    controls:[dial('inner','Gold link length',2,4,3),dial('outer','Silver link length',1,3,2)],
    value:p=>`Nearest · ${near(p)}  /  Farthest · ${far(p)} units`,
    won:p=>near(p)===1&&far(p)===7,
    hint:p=>`A straight arm reaches the sum of the links. A folded arm reaches their difference. ${near(p)===1?'Keep that one-unit difference as you extend both links.':'Try lengths one unit apart.'}`,
    success:'The four-unit link and three-unit link add to seven. Fold the short link back and one unit remains.',
    build(k,p){
      const {T,group,mesh,rod,ring,orb,box,metal,lamp}=k,r=.394,a=p.inner*r,b=p.outer*r;
      const base=metal(navy),alloy=metal(steel,.3,.55),guide=lamp(blue),accent=lamp(gold);
      mesh(new T.CylinderGeometry(2.982,3.03,.16,96),base,[0,-.506,0]);
      horizontal(ring(2.98,.025,alloy,[0,-.438,0]));
      const ticks=list(56,i=>{
        const theta=i*turn/56;
        return [[2.895*cos(theta),-.417,2.895*sin(theta)],[i%7 ? .084 : .15,.012,.019],[0,-theta,0]];
      });
      blocks(k,alloy,ticks);
      for(let i=1;i<=7;i++)horizontal(ring(r*i,.007,metal(gunmetal),[0,-.413,0]));
      for(const distance of [1,7])horizontal(ring(r*distance,.022,guide,[0,-.399,0]));
      const band=mesh(new T.RingGeometry(r*near(p),r*far(p),96),lamp(0x7ee4ca,.145),[0,-.394,0]);
      horizontal(band);
      for(const distance of [near(p),far(p)])if(distance){
        horizontal(ring(distance*r,.012,accent,[0,-.37,0]));
      }
      const radials=list(7,i=>[[(i+1)*r,-.347,0],[.028,.014,.14]]);
      blocks(k,lamp(ice),radials);
      const ray=group();
      box([1,.018,.022],accent,[.5,-.352,0],ray);
      rod([0,-.43,0],[0,.027,0],.209,base);
      horizontal(ring(.206,.033,alloy,[0,-.279,0]));
      const shoulder=group(),elbow=group(shoulder,[a,0,0]),tool=group(elbow,[b,0,0]);
      armSection(k,shoulder,a,p.inner,.013,brass,gold);
      rod([0,-.095,0],[0,.35,0],.137,alloy,elbow);
      armSection(k,elbow,b,p.outer,.337,silver,cyan);
      rod([0,.21,0],[0,.49,0],.114,base,tool);
      orb(.096,lamp(cyan),[0,.509,0],tool);
      rod([0,-.34,0],[0,.214,0],.012,lamp(cyan,.72),tool);
      const footprint=horizontal(ring(.116,.023,lamp(cyan),[0,-.33,0],tool));
      return t=>{
        // The shoulder sweeps a full turn as the elbow folds fully and reopens.
        const angle=turn*t,fold=.5*PI*(1-cos(angle)),x=a+b*cos(fold),z=b*sin(fold);
        shoulder.rotation.y=-angle;elbow.rotation.y=fold;
        const distance=hypot(x,z);
        ray.visible=distance>.002;ray.rotation.y=-angle+Math.atan2(z,x);
        ray.scale.x=max(.001,distance);
        footprint.scale.setScalar(1+.18*sin(4*angle));
      };
    }
  });

  // A surface swept along Y. The turbine blades have a rounded leading edge,
  // a thin trailing edge and a twist that decreases towards the tip.
  function bladeGeometry(T,r){
    const n=14,slices=40,vertices=[],faces=[],colors=[];
    const cream=new T.Color(0xf2f3e9),stripe=new T.Color(0xff5739);
    for(let i=0;i<=slices;i++){
      const t=i/slices,twist=.69*(1-t)+.07,width=r*(.023+.052*(1-t)+.035*sin(PI*sqrt(t)))*min(1,.39+6*t),
        depth=r*(.018+.022*(1-t)**2),end=i===slices ? .18 : 1;
      for(let j=0;j<n;j++){
        const u=j*turn/n,x=end*width*cos(u),z=end*depth*sin(u)*(.73+.27*cos(u));
        vertices.push(x*cos(twist)-z*sin(twist)+.036*r*sin(PI*t),r*(.068+.932*t),x*sin(twist)+z*cos(twist));
        const paint=t>=.83&&t<=.916?stripe:cream;colors.push(paint.r,paint.g,paint.b);
        if(i<slices){
          const a=i*n+j,d=i*n+(j+1)%n;
          faces.push(a,a+n,d+n,a,d+n,d);
        }else if(j>0&&j<n-1)faces.push(i*n,i*n+j+1,i*n+j);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(faces);g.computeVertexNormals();return g;
  }
  function generator(k,x,r,color,reference){
    const {T,group,mesh,rod,ring,orb,box,metal,lamp,root}=k;
    const main=group(root,[x,.58,0]),base=metal(gunmetal),tower=metal(white,.46,.19),accent=lamp(color);
    mesh(new T.CylinderGeometry(.061,.142,2.21,28),tower,[0,-1.08,-.19],main);
    mesh(new T.CylinderGeometry(.2,.25,.34,28),base,[0,-2.14,-.19],main);
    horizontal(ring(.194,.021,accent,[0,-1.974,-.19],main));
    horizontal(ring(.431,.025,metal(silver),[0,-2.32,-.19],main));
    mesh(new T.CylinderGeometry(.436,.527,.15,36),base,[0,-2.39,-.19],main);
    box([.225,.205,.498],tower,[0,0,-.24],main);
    rod([0,0,-.25],[0,0,.138],.085,base,main);
    const rotor=group(main,[0,0,.12]);
    const surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.41,metalness:.16});
    const shape=bladeGeometry(T,r);
    for(let i=0;i<3;i++)mesh(shape,surface,[0,0,0],rotor).rotation.z=i*turn/3;
    const hub=orb(.128,tower,[0,0,.022],rotor);hub.scale.z=1.29;
    ring(.127,.014,accent,[0,0,.02],rotor);
    orb(.043,accent,[0,0,.184],rotor);
    const wash=lamp(color,.073);
    wash.side=T.DoubleSide;
    mesh(new T.CircleGeometry(r,96),wash,[0,0,.003],main);
    ring(r,.012,accent,[0,0,.12],main);
    rod([0,0,.047],[r,0,.047],.011,accent,main);
    const streak=mesh(new T.TorusGeometry(r,.029,8,30,.52),lamp(color,.68),[0,0,0],rotor);
    streak.rotation.z=PI/2;
    orb(.047,accent,[0,r,0],rotor);
    return t=>{rotor.rotation.z=-turn*(reference?3:2)*t};
  }
  M.register('turbine',{
    title:'Match a swept area',
    goal:'The blue reference blade has a radius of one meter. Make the gold disk cover 2.25 times the blue area.',
    camera:[-9,9],radius:2.87,period:8,still:.21,
    controls:[dial('radius','Gold blade radius',1,2.5,2,' m',.25)],
    value:p=>`Blue radius · 1 m  /  Area ratio · ${fmt(p.radius**2)}×`,
    won:p=>p.radius===1.5,
    hint:p=>`Compare the circles traced by the tips. Area grows with radius squared. Try a ${p.radius>1.5?'shorter':'longer'} gold radius.`,
    success:'One and a half times the radius gives 1.5 × 1.5 = 2.25 times the area. Rotation speed does not change the disk.',
    build(k,p){
      const r=.86,b=r*p.radius;
      const left=generator(k,-b-.19,r,cyan,true),right=generator(k,r+.19,b,gold,false);
      // Wind streaks pass behind the two disks, along the rotor axes.
      const wind=blocks(k,k.lamp(0x7bc9fb,.54),list(13,i=>[
        [2.45*cos(i*8.3),-.82+1.74*sin(1.64*i),-1.29+.46*sin(31*i)],[.012,.012,.32+.14*cos(41*i)]
      ]));
      return t=>{left(t);right(t);wind.position.z=.53*cos(t*turn)};
    }
  });

  function dialKnob(k,label,y,v,amount,color){
    const {T,group,root,mesh,metal,lamp,rod,ring,box,tag}=k;
    const center=group(root,[1.965,y,.41]),angle=PI*.78*(1-2*v);
    rod([0,0,0],[0,0,.24],.286,metal(rubber),center);
    rod([0,0,.236],[0,0,.258],.258,metal(gunmetal),center);
    ring(.26,.023,metal(silver),[0,0,.251],center);
    const ticks=list(13,i=>{
      const a=PI*.78*(1-2*i/12);
      return [[-.352*sin(a),.352*cos(a),.028],[.014,i%3 ? .043 : .075,.018],[0,0,a]];
    });
    blocks(k,lamp(0x94aec3),ticks,center);
    const pointer=box([.045,.179,.024],lamp(color),[-.156*sin(angle),.156*cos(angle),.27],center);
    pointer.rotation.z=angle;
    tag(label+' '+amount,[0,-.489,.121],color,.247,center);
  }

  // Flat tops are sampled directly from the clipped waveform. The strip
  // follows its actual tangent so a steep section stays legible on a phone.
  function ribbon(k,x,y,limited){
    const {T,mesh}=k,points=[],paint=[],faces=[],steps=560,hot=new T.Color(orange),cool=new T.Color(cyan);
    for(let i=0;i<=steps;i++){
      const u=i/steps,slope=(y(u+.0001)-y(u-.0001))/(x(u+.0001)-x(u-.0001)),d=.023/hypot(1,slope);
      const c=limited(u)?hot:cool;
      for(const side of [-1,1]){
        points.push(x(u)-side*slope*d,y(u)+side*d,.477);
        paint.push(c.r,c.g,c.b);
      }
      if(i<steps){const a=2*i;faces.push(a,a+2,a+1,a+1,a+2,a+3)}
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(paint,3));geometry.setIndex(faces);
    return mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  }
  const input=p=>p.gain*2,captured=p=>min(p.limit,input(p));
  M.register('clipping',{
    title:'Save the whole wave',
    goal:'Set a peak of six units. Use the full recorder range with no clipping. The gold trace follows the signal before recording.',
    camera:[14,10],radius:2.51,period:5,still:.31,
    controls:[dial('gain','Gain on a 2-unit signal',1,5,4,'×',.5),dial('limit','Recorder limit',3,9,5)],
    value:p=>`Peak · ${input(p)}   /   Recorded · ${captured(p)}   /   Lost · ${input(p)-captured(p)}`,
    won:p=>input(p)===6&&p.limit===6,
    hint:p=>input(p)!==6?'The original peak is two. Multiply it by the gain to set the peak before recording.':
      p.limit<6?'The flat orange sections show where peaks are lost. Raise the limit until they disappear.':
      'The peaks fit, but some range is unused. Match the limit to the peak.',
    success:'Both peaks just touch the limits. Every value in the wave fits, with no flattening.',
    build(k,p){
      const {T,box,metal,lamp,orb,trace}=k;
      const body=metal(0x2c4760,.36,.49),rim=metal(steel,.36,.53),dark=metal(rubber,.48,.21);
      extrude(k,rounded(T,5.16,3.025,.194),.74,.065,body,[0,0,0]);
      extrude(k,rounded(T,3.735,2.57,.093),.081,.017,rim,[-.537,.084,.377]);
      extrude(k,rounded(T,3.615,2.48,.066),.065,.01,lamp(0x04152c),[-.537,.084,.416]);
      for(const x of [-2.47,2.47])for(const y of [-1.35,1.35]){
        orb(.055,dark,[x,y,.36]);box([.062,.014,.012],rim,[x,y,.41]);
      }
      blocks(k,dark,list(9,i=>[[2.621,.79-.195*i,0],[.025,.079,.405]]));
      blocks(k,lamp(0x244565),[
        ...list(17,i=>[[-2.259+3.44*i/16,.084,.455],[.008,2.17,.007]]),
        ...list(11,i=>[[-.539,.084+.214*(i-5),.456],[3.47,.008,.007]])
      ]);
      box([3.53,.012,.013],lamp(0x7ea7c3),[-.539,.084,.46]);
      const peak=input(p),scale=.107,x=t=>-2.258+3.44*t,signal=t=>peak*sin(turn*2*t),
        y=t=>.084+scale*max(-p.limit,min(p.limit,signal(t)));
      const limits=p.limit===6&&peak===6?cyan:red;
      for(const sign of [-1,1])box([3.495,.015,.009],lamp(limits),[-.539,.084+scale*p.limit*sign,.464]);
      const rough=trace(list(241,i=>[x(i/240),.084+scale*signal(i/240),.469]),
        new T.LineDashedMaterial({color:gold,dashSize:.055,gapSize:.046}));
      rough.computeLineDistances();
      ribbon(k,x,y,t=>abs(signal(t))>p.limit);
      dialKnob(k,'Gain',.825,(p.gain-1)/4,p.gain+'×',gold);
      dialKnob(k,'Limit',-.505,(p.limit-3)/6,p.limit,cyan);
      const meter=list(10,i=>{
        box([.285,.103,.056],dark,[-2.122+.349*i,-1.352,.371]);
        return box([.244,.059,.011],lamp(i>=p.limit?orange:cyan),[-2.122+.349*i,-1.352,.401]);
      });
      const bright=orb(.052,lamp(white)),cursor=box([.012,2.22,.008],lamp(ice,.45));
      const lost=box([.022,1,.014],lamp(gold));
      return t=>{
        const peakNow=signal(t),cut=y(t),at=x(t),distance=.084+scale*peakNow-cut;
        cursor.position.set(at,.084,.487);bright.position.set(at,cut,.493);
        lost.visible=abs(distance)>.001;
        lost.position.set(at,cut+distance*.5,.493);lost.scale.y=max(.001,abs(distance));
        for(let i=0;i<10;i++)meter[i].visible=i<abs(peakNow)-.001;
      };
    }
  });

  // One indexed strip for the entire print. The visible index prefix ends at
  // the nozzle's angular position, with a short lift between successive rings.
  function sleeve(k,n,height,r,start){
    const {T,mesh}=k,segments=128,around=12,vertices=[],faces=[],colors=[],a=new T.Color(0x32ded1),b=new T.Color(0x2bbabc);
    for(let layer=0;layer<n;layer++)for(let i=0;i<=segments;i++){
      const angle=turn*i/segments,c=layer%2?b:a;
      for(let j=0;j<around;j++){
        const phi=turn*j/around,d=r+.109*cos(phi);
        vertices.push(d*cos(angle),start+height*(layer+.5+.5*sin(phi)),d*sin(angle));
        colors.push(c.r,c.g,c.b);
        if(i<segments){
          const offset=(layer*(segments+1)+i)*around,u=offset+j,v=offset+(j+1)%around;
          faces.push(u,v,u+around,v,v+around,u+around);
        }
      }
    }
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    shape.setIndex(faces);shape.computeVertexNormals();
    mesh(shape,new T.MeshStandardMaterial({vertexColors:true,roughness:.37,metalness:.14,side:T.DoubleSide}));
    return layers=>shape.setDrawRange(0,6*around*Math.round(segments*layers));
  }
  const microns=p=>Math.round(1000*p.thickness)*p.layers;
  M.register('printer',{
    title:'Print a sleeve',
    goal:'Reach the gold height mark at 2.4 mm. The job can take at most eight layers. Find a combination that works.',
    camera:[-17,23],radius:2.86,period:10,still:.72,
    controls:[dial('layers','Layers',4,12,8),dial('thickness','Layer thickness',.15,.4,.25,' mm',.05)],
    value:p=>`${p.layers} × ${fmt(p.thickness)} mm  ·  Finished height ${fmt(microns(p)/1000)} mm`,
    won:p=>microns(p)===2400&&p.layers<=8,
    hint:p=>p.layers>8?'The job is over its layer budget. Try fewer, thicker layers.':
      microns(p)<2400?'This sleeve will be short. A thicker bead or another layer adds height.':
      'The sleeve extends above the mark. Decrease the thickness or layer count.',
    success:'The sleeve reaches 2.4 mm within the budget. Another pair of settings works too.',
    build(k,p){
      const {T,group,root,mesh,box,rod,ring,orb,metal,lamp,tag}=k,chrome=metal(silver,.23,.61),
        frame=metal(gunmetal),base=metal(navy),tip=metal(brass),scale=.58,start=-1.45,r=.925,top=1.956;
      const layer=scale*p.thickness,goal=start+2.4*scale;
      horizontal(extrude(k,rounded(T,4.28,3.15,.13),.288,.051,base,[0,start-.157,0]));
      box([3.69,.023,2.895],frame,[0,start-.015,0]);
      box([3.686,.031,.018],lamp(cyan),[0,start-.172,1.624]);
      blocks(k,metal(0x658299),[
        ...list(13,i=>[[(i-6)*.277,start-.002,0],[.007,.003,2.762]]),
        ...list(11,i=>[[0,start-.002,(i-5)*.265],[3.6,.003,.007]])
      ]);
      const corners=[];
      for(const x of [-1.891,1.891]){
        for(const z of [-1.306,1.306]){
          rod([x,start,z],[x,top,z],.052,chrome);
          corners.push([[x,start+.115,z],[.208,.243,.208]],[[x,top,z],[.186,.179,.186]]);
          rod([x,top+.08,z],[x,top+.127,z],.071,tip);
        }
        box([.129,.111,2.6],chrome,[x,top,0]);
      }
      blocks(k,frame,corners);
      // The fixed gauge is independent of how many layers have been deposited.
      const gx=1.37,gz=.516;
      rod([gx,start,gz],[gx,start+4.8*scale,gz],.018,chrome);
      blocks(k,lamp(ice),list(13,i=>[[gx+.066,start+.4*scale*i,gz],[.105,.014,.012]]));
      box([.46,.051,.044],lamp(gold),[gx-.064,goal,gz]);
      horizontal(ring(1.08,.012,lamp(gold,.83),[0,goal,0]));
      tag('2.4 mm',[gx+.11,goal+.225,gz],gold,.3);
      const rail=group(),sled=group(rail),cartridge=group(root);
      for(const x of [-1.891,1.891])box([.266,.235,.288],base,[x,top,0],rail);
      for(const z of [-.069,.069])rod([-1.92,top,z],[1.92,top,z],.046,chrome,rail);
      box([.332,.255,.29],frame,[0,top,0],sled);
      box([.169,.038,.025],lamp(cyan),[0,top,.15],sled);
      const shaft=rod([0,-.5,0],[0,.5,0],.069,chrome,sled);
      rod([0,.154,0],[0,.289,0],.143,base,cartridge);
      for(const dy of [.155,.205,.255])horizontal(ring(.147,.019,chrome,[0,dy,0],cartridge));
      mesh(new T.CylinderGeometry(.107,.021,.119,20),tip,[0,.085,0],cartridge);
      orb(.039,lamp(ice),[0,.019,0],cartridge);
      const expose=sleeve(k,p.layers,layer,r,start);
      return t=>{
        const u=p.layers*clamp(t/.92),index=min(p.layers-1,floor(u)),local=u-index,sweep=clamp(local/.923);
        const a=sweep*turn,x=r*cos(a),z=r*sin(a);
        const lift=index===p.layers-1 ? .208*ease((t-.92)/.08):layer*ease((local-.923)/.077);
        const y=start+layer*(index+1)+lift,high=top-.08,low=y+.26;
        rail.position.z=z;sled.position.x=x;
        shaft.scale.y=max(.01,high-low);shaft.position.y=(high+low)/2;
        cartridge.position.set(x,y,z);
        expose(index+sweep);
      };
    }
  });

  function bathymetry(k,parent){
    // One triangulated cutaway. The center stays flat beneath the transducer.
    const {T,mesh,metal,box}=k,n=28,m=16,points=[],colors=[],indices=[];
    const shallow=new T.Color(0x379b94),deep=new T.Color(0x1c4560);
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const x=(i/n-.5)*5,z=(j/m-.5)*2.76,rim=clamp((abs(x)-.65)/1.85),
        height=rim**2*(.24+.106*sin(i*14+j*7)+.09*cos(i*1.64+j*.57));
      points.push(x,height,z);
      const c=deep.clone().lerp(shallow,.16+.48*rim+.14*sin(x*4+z*1.7));
      colors.push(c.r,c.g,c.b);
      if(i<n&&j<m){
        const a=i*(m+1)+j;indices.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1);
      }
    }
    function wall(q){
      for(let i=1;i<q.length;i++){
        const a=q[i-1],b=q[i],v=points.length/3;
        for(const pos of [a,b]){
          points.push(points[pos*3],-.19,points[pos*3+2]);
          colors.push(.007,.023,.064);
        }
        indices.push(a,v,b,v,v+1,b);
      }
    }
    for(const end of [0,n])wall(list(m+1,i=>end*(m+1)+i));
    for(const end of [0,m])wall(list(n+1,i=>i*(m+1)+end));
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}),[0,0,0],parent);
    box([5.03,.104,2.79],metal(navy),[0,-.225,0],parent);
    const rocks=list(22,i=>{
      const x=(i%2?1:-1)*(1.43+.8*abs(sin(i*6.6))),z=1.11*cos(i*4.73),s=.1+.12*abs(cos(i));
      return [[x,.067+.1*(abs(x)-1.43),z],[1.23*s,.93*s,s],[i,i*.63,i*1.62]];
    });
    copies(k,new T.IcosahedronGeometry(1,0),metal(0x36657b,.84,.09),rocks,parent);
  }
  function sounder(k,sea){
    const {T,mesh,rod,box,metal,ring,group,lamp,root}=k;
    const hull=group(root,[0,sea,0]),n=32,verts=[],indices=[];
    // Loft the hull from the keel up. The foredeck narrows towards +X.
    const heights=[[-.147,.63,.115],[-.093,.867,.225],[.144,1.027,.313]];
    for(const [i,[y,width,breadth]] of heights.entries())for(let j=0;j<n;j++){
      const a=j*turn/n;
      verts.push(width*cos(a),y+.055*cos(a)**4,breadth*sin(a)*(1-.48*cos(a)));
      if(i<2){
        const u=i*n+j,v=i*n+(j+1)%n;
        indices.push(u,u+n,v+n,u,v+n,v);
      }
      if(j>0&&j<n-1){
        if(i===0)indices.push(0,j,j+1);
        if(i===2)indices.push(2*n,2*n+j+1,2*n+j);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
    mesh(geo,metal(0xc74f2e,.41,.28),[0,0,0],hull);
    const trim=metal(white),house=metal(0xffd096),glass=metal(navy,.12,.33);
    const rails=list(n,j=>{
      const a=j*turn/n;
      return new T.Vector3(1.025*cos(a),.15+.055*cos(a)**4,.314*sin(a)*(1-.48*cos(a)));
    });
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rails,true),64,.026,8,true),trim,[0,0,0],hull);
    box([.859,.345,.435],house,[-.154,.307,0],hull);
    box([.982,.064,.543],glass,[-.154,.51,0],hull);
    blocks(k,glass,list(8,i=>[[-.439+(i%4)*.19,.338,i<4?-.219:.219],[.155,.174,.022]]),hull);
    box([.025,.177,.35],glass,[.283,.337,0],hull);
    for(const side of [-1,1]){
      ring(.092,.03,trim,[.408,.139,.244*side],hull);
      rod([-.871,.142,.1*side],[-.871,.33,.1*side],.013,trim,hull);
    }
    rod([-.274,.51,0],[-.274,.87,0],.022,trim,hull);
    box([.284,.041,.062],lamp(ice),[-.274,.874,0],hull);
    rod([0,-.218,0],[0,-.14,0],.1,metal(gunmetal),hull);
    horizontal(ring(.088,.014,lamp(cyan),[0,-.219,0],hull));
    return hull;
  }
  const pingTime=p=>p.depth*2/1500;
  M.register('sonar',{
    title:'Time the returning echo',
    goal:'Set a depth that gives a round trip of 1.6 seconds. Sound travels at 1500 m/s in this model. The blue pulse turns gold at the seabed.',
    camera:[-13,9],radius:2.72,period:6.6,still:.235,
    controls:[dial('depth','Depth below sensor',750,2250,1500,' m',150)],
    value:p=>`Path · ${2*p.depth} m  /  Round trip · ${fmt(pingTime(p))} s`,
    won:p=>pingTime(p)===1.6,
    hint:p=>`Only half the time is spent going down. Move the bed ${p.depth>1200?'closer to':'farther from'} the sensor to ${p.depth>1200?'shorten':'lengthen'} the trip.`,
    success:'The sound travels 1200 m each way. The two trips of 0.8 seconds give a 1.6 second echo.',
    build(k,p){
      const {T,group,root,box,ring,orb,metal,lamp}=k,scale=.00139,
        distance=scale*p.depth,top=.5*distance-.5,bed=top-distance,sea=top+.219;
      const rock=group(root,[0,bed,0]);
      bathymetry(k,rock);
      const ship=sounder(k,sea);
      const beacon=orb(.051,lamp(gold),[.202,.581,0],ship);
      const surf=lamp(0x3bb9ca,.29);
      box([4.97,.045,2.74],surf,[0,sea,0]);
      box([4.96,sea-bed,2.72],lamp(0x2187b7,.115),[0,(sea+bed)*.5,0]);
      const waves=blocks(k,lamp(0x86e8ff,.78),list(35,i=>[
        [2.255*sin(i*8.4),sea+.031,1.283*cos(13.64*i)],[.068+.183*abs(cos(i)),.008,.016],[0,.17*cos(i),0]
      ]));
      const bubbles=copies(k,new T.SphereGeometry(1,10,6),lamp(0x7ed3ff,.34),list(24,i=>{
        const r=.014+.012*cos(6.7*i);
        return [[(i%2?1:-1)*(1.38+.717*abs(sin(i*32))),bed+.284+distance*.727*abs(sin(i*23)),.659*sin(i*9)],[r,r,r]];
      }));
      const ticks=12;
      blocks(k,lamp(ice,.77),list(ticks,i=>[[0,top-distance*(i+.5)/ticks,0],[.012,.43*distance/ticks,.012]]));
      horizontal(ring(.281,.017,metal(silver),[0,bed+.029,0]));
      const contact=horizontal(ring(.161,.027,lamp(gold),[0,bed+.029,0]));
      const pulse=group();
      // The two materials recolored by the echo are local to this pulse.
      const wave=new T.MeshBasicMaterial({color:cyan});
      const halo=new T.MeshBasicMaterial({color:cyan,transparent:true,depthWrite:false,opacity:.47});
      orb(.087,wave,[0,0,0],pulse);
      for(const d of [.17,.31,.449])horizontal(ring(d,.013,d<.3?wave:halo,[0,0,0],pulse));
      const marker=box([.018,1,.018],lamp(gold),[0,0,0]);
      return t=>{
        // Playback slows the whole trip equally for every depth.
        const elapsed=3.3*t,seconds=pingTime(p),leg=min(elapsed,seconds),returning=2*leg>=seconds;
        const depth=1500*min(leg,seconds-leg)*scale;
        pulse.position.y=top-depth;pulse.visible=elapsed<=seconds;
        wave.color.set(returning?gold:cyan);halo.color.copy(wave.color);
        const spread=.64+.694*depth/distance;
        pulse.scale.set(spread,1,spread);
        marker.visible=returning&&elapsed<=seconds+.31&&distance-depth>.001;
        marker.scale.y=max(.001,distance-depth);marker.position.y=bed+.5*(distance-depth);
        contact.visible=abs(elapsed-seconds*.5)<.235;
        contact.scale.setScalar(.71+1.96*abs(elapsed-seconds*.5));
        beacon.scale.setScalar(1+1.31*max(0,1-abs(elapsed-seconds)/.242));
        bubbles.position.y=.09*sin(turn*t);waves.position.x=.074*sin(turn*2*t);
      };
    }
  });

  function rover(k){
    const {T,group,root,mesh,orb,rod,box,metal,lamp}=k;
    const body=group(root),paint=metal(0xe89433,.3,.39),frame=metal(gunmetal),rim=metal(silver,.28,.47),
      tyre=metal(rubber,.88,.07),glass=metal(0x113b80,.21,.48),light=lamp(ice);
    box([.41,.118,.602],frame,[0,.198,0],body);
    box([.51,.175,.599],paint,[0,.297,0],body);
    box([.402,.046,.382],glass,[0,.396,.081],body);
    blocks(k,rim,[
      ...list(5,i=>[[.1*(i-2),.421,.079],[.009,.012,.381]]),
      ...list(5,i=>[[0,.421,.08+.095*(i-2)],[.403,.012,.01]])
    ],body);
    rod([0,.305,-.19],[0,.54,-.19],.035,rim,body);
    box([.221,.128,.137],frame,[0,.551,-.189],body);
    for(const sign of [-1,1]){
      rod([sign*.049,.548,-.206],[sign*.049,.548,-.272],.034,light,body);
      box([.083,.05,.023],light,[sign*.162,.304,-.303],body);
      box([.071,.04,.025],lamp(red),[sign*.162,.295,.3],body);
      rod([sign*.195,.247,.206],[sign*.23,.628,.24],.012,rim,body);
      orb(.028,lamp(gold),[sign*.23,.628,.24],body);
    }
    const radius=.109,axle=.285,wheels=[];
    for(const sign of [-1,1])for(let j=0;j<3;j++){
      const wheel=group(body,[sign*axle,radius,(j-1)*.232]);
      rod([-.048,0,0],[.048,0,0],radius,tyre,wheel);
      rod([sign*.047,0,0],[sign*.058,0,0],.067,rim,wheel);
      rod([sign*.057,0,0],[sign*.065,0,0],.034,paint,wheel);
      blocks(k,frame,list(10,i=>{
        const a=turn*i/10;
        return [[0,.106*cos(a),.106*sin(a)],[.093,.012,.026],[a,0,0]];
      }),wheel);
      wheels.push({wheel,x:sign*axle});
    }
    const tip=.63;
    mesh(new T.ConeGeometry(.106,.194,3),lamp(gold),[0,.478,-tip],body).rotation.x=-PI/2;
    rod([0,.478,-.342],[0,.478,-.552],.031,lamp(gold),body);
    return (x,z,distance,angle)=>{
      body.position.set(x,.016,z);body.rotation.y=-angle;
      // A right turn sends the left wheels forward and the right wheels back.
      for(const w of wheels)w.wheel.rotation.x=(-distance+angle*w.x)/radius;
    };
  }
  M.register('rover',{
    title:'Park in the blue ring',
    goal:'Program two forward moves with one right turn between them. The gold arrow shows the rover’s heading. Land on the blue ring.',
    camera:[-8,57],radius:3.06,period:7.8,still:.44,
    controls:[dial('first','Before turning',1,4,2,' squares'),dial('second','After turning',1,5,3,' squares')],
    value:p=>`Finish · ${p.first} up and ${p.second} right of the start`,
    won:p=>p.first===3&&p.second===4,
    hint:p=>p.first!==3?`The first move sets the row. Go ${p.first<3?'farther':'a shorter distance'} before turning right.`:
      `The rover reaches the correct row. Travel ${p.second<4?'farther':'a shorter distance'} after the turn.`,
    success:'The turn changed direction without changing position. Three steps up and four right land in the ring.',
    build(k,p){
      const {T,box,ring,metal,lamp,tag}=k,d=.768,x0=-2*d,z0=1.5*d,
        targetX=x0+4*d,targetZ=z0-3*d,frame=metal(gunmetal),path=lamp(cyan);
      horizontal(extrude(k,rounded(T,7*d+.206,6*d+.206,.14),.191,.022,frame,[0,-.149,0]));
      const tiles=[[],[]];
      for(let i=0;i<7;i++)for(let j=0;j<6;j++)tiles[(i+j)%2].push([
        [(i-3)*d,-.039,(j-2.5)*d],[d-.024,.078,d-.024]
      ]);
      blocks(k,metal(0x1e3453,.62,.13),tiles[0]);
      blocks(k,metal(0x233e65,.62,.13),tiles[1]);
      blocks(k,lamp(blue),list(12,i=>[[(i<6?-1:1)*(3.5*d+.061),-.046,(i%6-2.5)*d],[.041,.024,d*.42]]));
      horizontal(ring(.121,.02,lamp(ice),[x0,.025,z0]));
      tag('Start',[x0,.081,z0+.552],ice,.294);
      horizontal(ring(.306,.031,lamp(0x73d6ff),[targetX,.025,targetZ]));
      const halo=horizontal(ring(.365,.012,lamp(blue,.57),[targetX,.023,targetZ]));
      const focus=horizontal(ring(.183,.02,lamp(gold),[x0+p.second*d,.021,z0-p.first*d]));
      const first=box([.045,.014,1],path),second=box([1,.014,.045],path);
      const dots=copies(k,new T.CylinderGeometry(.069,.069,.023,12),path,list(p.first+p.second,i=>
        [[x0+max(0,i-p.first+1)*d,.021,z0-d*min(p.first,i+1)]]));
      dots.frustumCulled=false;
      const drive=rover(k);
      return t=>{
        const a=ease(t/.366),b=ease((t-.397)/.139),c=ease((t-.563)/.343);
        const up=p.first*d*a,right=p.second*d*c;
        drive(x0+right,z0-up,up+right,PI*b/2);
        first.visible=up>.001;first.position.set(x0,.017,z0-.5*up);first.scale.z=max(.001,up);
        second.visible=right>.001;second.position.set(x0+.5*right,.017,z0-up);second.scale.x=max(.001,right);
        dots.count=floor((up+right)/d+.0001);
        halo.scale.setScalar(.973+.034*cos(t*turn*3));
        focus.visible=c<.946;
      };
    }
  });
})(window.MCModels);
