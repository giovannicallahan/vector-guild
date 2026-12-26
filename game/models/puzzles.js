/* Hands-on companions for eight short films. The playhead is absolute.
   Set any combination of sliders, pause or seek, and the same phase gives
   the same pose. These demonstrations have their own numerical goals. */
(function(M){
  'use strict';

  const {PI,cos,sin,sqrt,hypot,min,max,abs,floor,ceil}=Math,tau=2*PI;
  const cyan=0x53eeff,mint=0x70ffbf,gold=0xffd268,pearl=0xeaf9ff,pink=0xf269a6,
    ink=0x101e35,navy=0x273c58,steel=0x536f91,silver=0xb9d8e3,bronze=0xbd743b;
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const control=(key,name,min,max,initial,step=1,unit='')=>({key,name,min,max,initial,step,unit});
  const round=n=>+n.toFixed(2);
  const clip=t=>min(1,max(0,t));
  const ramp=(t,l,h)=>clip((t-l)/(h-l));
  function ease(t,l,h){
    const x=ramp(t,l,h);
    return x*x*(3-2*x);
  }
  // Stamps share geometry and material. Position, orientation and size
  // are baked once, so repeated details like the pips cost one draw.
  function stamps({T,root,metal},geometry,material,poses,parent=root){
    const batch=new T.InstancedMesh(geometry,metal(material),poses.length),pose=new T.Object3D();
    poses.forEach(([position,angles,scale],i)=>{
      pose.position.set(...position);
      pose.rotation.set(...(angles||[0,0,0]));
      pose.scale.set(...(scale||[1,1,1]));
      pose.updateMatrix();batch.setMatrixAt(i,pose.matrix);
    });
    parent.add(batch);
    return batch;
  }
  function revolve({T,mesh},outline,material,position,parent,segments=48){
    const curve=outline.map(([r,y])=>new T.Vector2(r,y));
    return mesh(new T.LatheGeometry(curve,segments),material,position,parent);
  }
  function plate({T,mesh},w,d,h,r,material,position,parent){
    const a=w/2,b=d/2,s=new T.Shape();
    s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
    s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);
    s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
    const g=new T.ExtrudeGeometry(s,{depth:h,curveSegments:4,bevelSize:.014,bevelThickness:.014,bevelSegments:2});
    g.translate(0,0,-h/2);g.rotateX(-PI/2);
    return mesh(g,material,position,parent);
  }
  function band({T,mesh},r,tube,mat,pos,parent){
    const hoop=mesh(new T.TorusGeometry(r,tube,6,36),mat,pos,parent);
    hoop.rotation.x=PI/2;
    return hoop;
  }


  const saved=p=>p.east+p.north-hypot(p.east,p.north);
  M.register('shortcut',{
    title:'Race across the grid',
    goal:'Two signals move at the same speed. Adjust the route so the cyan cable saves exactly two units over the gold path.',
    radius:3.54,camera:[-13,61],period:6.5,still:.46,
    controls:[control('east','Across',2,5,5),control('north','Away',2,4,3)],
    value:p=>`Gold ${p.east+p.north} · Cyan ${round(hypot(p.east,p.north))} · Saved ${round(saved(p))}`,
    won:p=>abs(saved(p)-2)<1e-8,
    hint:p=>`The cable spans the diagonal. Square the two legs, add and take the square root. Try ${saved(p)<2?'lengthening':'shortening'} a leg.`,
    success:p=>`${p.east}² + ${p.north}² = 25, so the direct cable measures five. Cyan arrives while gold still has two units to go.`,
    build(k,p){
      const {T,rod,box,group,orb,lamp,metal,tag}=k;
      const x=-2.5,z=2,a=x+p.east,b=z-p.north,span=hypot(p.east,p.north),total=p.east+p.north;
      const teal=lamp(cyan),amber=lamp(gold),trim=metal(bronze,.27,.56),base=metal(ink,.52,.28);
      plate(k,6.27,5.24,.24,.22,trim,[0,-.25,0]);
      plate(k,6.17,5.14,.22,.19,base,[0,-.12,0]);
      const dots=[];
      for(let i=0;i<=5;i++){
        rod([x+i,.012,-2.34],[x+i,.012,2.34],.009,steel);
        for(let j=0;j<=4;j++)dots.push([[x+i,.016,z-j]]);
      }
      for(let j=0;j<=4;j++)rod([-2.82,.012,z-j],[2.82,.012,z-j],.009,steel);
      stamps(k,new T.IcosahedronGeometry(.042,1),lamp(0x93c8da),dots);
      for(const side of [-1,1]){
        box([.058,.06,4.43],teal,[side*3.1,-.21,0]);
        for(const dir of [-1,1])box([.61,.08,.07],amber,[side*2.44,-.21,dir*2.6]);
      }
      const start=[x,.095,z],corner=[a,.095,z],end=[a,.095,b];
      rod(start,corner,.04,amber);rod(corner,end,.04,amber);rod(start,end,.052,teal);
      rod([a-.29,.11,z],[a-.29,.11,z-.29],.018,lamp(pearl));
      rod([a-.29,.11,z-.29],[a,.11,z-.29],.018,lamp(pearl));
      const beacons=[start,end].map(([i,,j])=>{
        revolve(k,[[0,0],[.26,0],[.25,.08],[.2,.14],[0,.14]],steel,[i,.012,j]);
        band(k,.196,.024,teal,[i,.16,j]);
        orb(.116,lamp(pearl),[i,.153,j]);
        return band(k,.28,.012,teal,[i,.054,j]);
      });
      tag(p.east+' u',[x+p.east/2,.15,z+.41],gold,.378);
      tag(p.north+' u',[a+.43,.15,z-p.north/2],gold,.378);
      tag(round(span)+' u',[x+p.east/2-.2,.17,z-p.north/2-.35],cyan,.378);
      const pulses=[cyan,gold].map(c=>{
        const pulse=group();
        orb(.103,lamp(pearl),undefined,pulse);
        orb(.169,lamp(c,.39),undefined,pulse);
        band(k,.161,.021,lamp(c),[0,-.06,0],pulse);
        return pulse;
      });
      return t=>{
        const d=total*ramp(t,.035,.91),f=min(1,d/span);
        pulses[0].position.set(x+f*p.east,.202,z-f*p.north);
        pulses[1].position.set(x+min(p.east,d),.203,z-max(0,d-p.east));
        beacons[0].scale.setScalar(1+.17*sin(t*3*tau));
        beacons[1].scale.setScalar(1+(f===1 ? .44 : .09)*sin(t*5*tau)**2);
      };
    }
  });


  M.register('wheel',{
    title:'Land on the light',
    goal:'Choose a wheel that reaches the cyan stripe in exactly one turn. The stripe is 2.5π meters from the start.',
    radius:5.42,camera:[-13,19],period:6,still:.36,
    controls:[control('radius','Wheel radius',.5,1.5,1,.25,' m')],
    value:p=>`One turn · ${2*p.radius}π m ≈ ${round(tau*p.radius)} m`,
    won:p=>p.radius===1.25,
    hint:p=>`Rolling without slipping unwraps one circumference, twice the radius times π. The gold dot stops ${p.radius<1.25?'short of':'beyond'} the stripe.`,
    success:'One turn covers 2.5π meters. The axle moves straight while a point on the rim draws an arch called a cycloid.',
    build(k,p){
      const {T,mesh,group,box,rod,ring,orb,lamp,metal,trace,tag}=k;
      const r=p.radius,start=-1.5*PI,finish=start+tau*r,gate=start+2.5*PI,y=-1.15;
      const rim=group(),tread=metal(ink,.57,.22),trim=metal(silver,.3,.52),shine=lamp(gold);
      plate(k,10.74,1.36,.49,.17,navy,[0,y-.28,0]);
      box([10.45,.055,1.23],steel,[0,y-.0275,0]);
      box([10.45,.055,.05],lamp(cyan),[0,y-.29,.697]);
      const marks=seq(19,i=>[[start+i*.5,y+.006,.42],null,[i%2?.02:.034,.012,i%2?.18:.31]]);
      stamps(k,new T.BoxGeometry(1,1,1),lamp(pearl),marks);
      for(const [x,c] of [[start,gold],[gate,cyan]]){
        box([.075,.025,1.34],lamp(c),[x,y+.003,0]);
        orb(.091,lamp(c),[x,y-.29,.74]);
      }
      tag('2.5π m',[gate,y-.99,.78],cyan,.7);
      const stripe=box([1,.03,.075],shine,[start,y+.04,.55]);
      // The tread touches at radius r. Its angular speed is the axle's
      // horizontal speed divided by r, so there is no sliding at contact.
      rim.scale.setScalar(r);
      ring(.886,.094,tread,undefined,rim);
      const ribs=seq(40,i=>{
        const a=tau*i/40;
        return [[.96*cos(a),.96*sin(a),0],[0,0,a]];
      });
      stamps(k,new T.BoxGeometry(.074,.12,.32),metal(0x344964,.45,.39),ribs,rim);
      for(const d of [-1,1]){
        ring(.817,.056,trim,[0,0,d*.1],rim);
        ring(.737,.014,lamp(cyan),[0,0,d*.105],rim);
      }
      for(let i=0;i<8;i++){
        const a=PI*i/4;
        const spoke=box([.68,.095,.1],bronze,[.48*cos(a),.48*sin(a),0],rim);
        spoke.rotation.z=a;
        rod([.64*cos(a),.64*sin(a),-.076],[.64*cos(a),.64*sin(a),.076],.029,trim,rim);
      }
      rod([0,0,-.21],[0,0,.21],.248,navy,rim);
      rod([0,0,-.23],[0,0,.23],.178,trim,rim);
      rod([0,0,-.255],[0,0,.255],.104,bronze,rim);
      rod([0,0,.26],[0,-1,.26],.024,shine,rim);
      orb(.073,shine,[0,-1,.26],rim);
      orb(.132,lamp(gold,.28),[0,-1,.26],rim);
      const path=trace(seq(201,i=>{
        const theta=tau*i/200;
        return [start+r*(theta-sin(theta)),y+r*(1-cos(theta)),r*.26];
      }),gold);
      return t=>{
        const turn=ramp(t,.035,.925),d=(finish-start)*turn;
        rim.position.set(start+d,y+r,0);rim.rotation.z=-turn*tau;
        stripe.scale.x=max(d,.0001);stripe.position.x=start+d/2;
        path.geometry.setDrawRange(0,1+floor(turn*200));
      };
    }
  });


  const routes=[1,4,6,4,1];
  M.register('binomial',{
    title:'Pick a landing pocket',
    goal:'Every ball makes four fair, independent turns. Set the gold pocket to catch exactly one quarter of all possible routes.',
    radius:3.07,camera:[-10,5],period:15,still:.63,
    controls:[control('rights','Right turns',0,4,2)],
    value:p=>`Gold pocket · ${routes[p.rights]} of 16 routes · ${routes[p.rights]*6.25}%`,
    won:p=>routes[p.rights]===4,
    hint:p=>`One ball shows each possible route. Count the paths that merge at a peg. Try a pocket ${p.rights===2?'beside the middle':'nearer the middle'}.`,
    success:'Four routes out of sixteen. The single turn that differs from the other three can happen at any of the four pegs.',
    build(k,p){
      const {T,mesh,box,orb,rod,metal,lamp,tag}=k;
      const dx=.516,dy=.65,top=1.8,bottom=-2.38;
      const brass=metal(bronze,.27,.53),rim=metal(steel,.35,.56);
      const board=new T.Shape();
      board.moveTo(-2.58,-.55);board.lineTo(-.24,2.39);board.lineTo(.24,2.39);
      board.lineTo(2.58,-.55);board.closePath();
      mesh(new T.ExtrudeGeometry(board,{depth:.16,bevelEnabled:false}),navy,[0,0,-.34]);
      box([5.16,1.83,.16],ink,[0,-1.465,-.26]);
      for(const side of [-1,1]){
        rod([side*.24,2.39,0],[side*2.58,-.55,0],.058,rim);
        rod([side*.24,2.39,.073],[side*2.58,-.55,.073],.015,lamp(pearl));
        box([.055,.31,.3],silver,[side*.235,2.53,0]);
      }
      box([.52,.07,.3],lamp(cyan),[0,2.72,0]);
      // Mark both possible exits from each peg on the recessed back plate.
      const wires=[],pegs=[];
      for(let n=0;n<4;n++)for(let j=0;j<=n;j++){
        const x=(j*2-n)*dx,y=top-n*dy;
        pegs.push([[x,y,.015],[PI/2,0,0]]);
        for(const dir of [-1,1])wires.push(x,y,-.158,x+dir*dx,y-dy,-.158);
      }
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(wires,3));
      k.root.add(new T.LineSegments(geometry,new T.LineBasicMaterial({color:0x6687a0})));
      stamps(k,new T.CylinderGeometry(.079,.079,.367,20),brass,pegs);
      stamps(k,new T.CylinderGeometry(.045,.045,.378,16),lamp(pearl),pegs);
      for(let i=0;i<6;i++){
        const x=(2*i-5)*dx;
        box([.058,1.82,.35],rim,[x,-1.49,0]);
        box([.1,.049,.374],brass,[x,-.579,0]);
      }
      box([5.29,.1,.56],rim,[0,bottom-.055,0]);
      for(let j=0;j<5;j++){
        const x=(j*2-4)*dx,c=j===p.rights?gold:cyan;
        box([.828,.038,.29],lamp(c),[x,bottom+.005,0]);
        if(j===p.rights)box([.94,1.75,.018],metal(0x794c21,.63,.12),[x,-1.48,-.151]);
        tag(String(routes[j]),[x,bottom-.314,.08],c,.405);
      }
      const plain=metal(0x37d9d3,.22,.25),special=metal(0xffbc37,.24,.25);
      plain.emissive.setHex(0x073b40);special.emissive.setHex(0x66330a);
      // The low four bits give four decisions. Multiplying by an odd
      // number permutes all sixteen bit patterns without repetition.
      const depth=[0,0,0,0,0];
      const balls=seq(16,i=>{
        const code=(i*5+3)%16,x=[0];
        let rights=0;
        for(let j=0;j<4;j++){
          const right=(code>>j)&1;
          rights+=right;x.push((2*rights-j-1)*dx);
        }
        const y=bottom+.148+.251*depth[rights]++;
        const ball=orb(.124,rights===p.rights?special:plain);
        return {x,y,ball};
      });
      return t=>{
        for(let i=0;i<balls.length;i++){
          const {x,y,ball}=balls[i],time=t*22.8-i-.59;
          ball.visible=time>=-.59;
          if(time<0)ball.position.set(0,top+.22+.49*(1-clip((time+.59)/.59)**2),0);
          else if(time<4){
            const j=floor(time),u=time-j;
            ball.position.set(x[j]+u*(x[j+1]-x[j]),top+.22-time*dy+.23*sin(PI*u),0);
          }else{
            const start=top+.22-4*dy,dt=time-4;
            ball.position.set(x[4],max(y,start-dt*(1.25+.42*dt)),0);
          }
        }
      };
    }
  });


  // A scored brioche with a flat base and two pale expansion cuts in
  // the browned crust. The sesame seeds use the same surface equation.
  function bunGeometry(T){
    const dough=new T.SphereGeometry(1,36,24),pos=dough.attributes.position;
    const flour=new T.Color(0xffdc97),crust=new T.Color(0xad471c),side=new T.Color(0xf9b85f),shade=[],pixel=new T.Color();
    const score=(x,y,z)=>{
      const d=abs(x+.12*z)-.295;
      return Math.exp(-d*d/.007)*clip(2.2*y)*clip(4.4*(.86-abs(z)));
    };
    const height=(y,s)=>max(0,.165+.259*y-.024*s);
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),s=score(x,y,z);
      pos.setXYZ(i,.331*x,height(y,s),.357*z);
      const toast=clip(.52+.36*y+.17*cos(4*z)*sin(6*x)+.07*sin(12*z+x*6));
      pixel.copy(side).lerp(crust,toast).lerp(flour,s);
      shade.push(pixel.r,pixel.g,pixel.b);
    }
    dough.setAttribute('color',new T.Float32BufferAttribute(shade,3));
    dough.computeVertexNormals();
    const seeds=[[-.5,.24,.58],[.51,.14,-.47],[-.08,.09,.23],[-.12,-.32,1.1],[.48,-.45,.6]];
    const poses=seeds.map(([x,z,angle])=>{
      const y=sqrt(1-x*x-z*z);
      return [[.331*x,height(y,score(x,y,z)),.357*z],[z*.8,angle,-x*.8],[.012,.011,.033]];
    });
    return {dough,poses};
  }
  M.register('bakery',{
    title:'Bake for the crew',
    goal:'Each tray holds six buns. Fill one tray before starting another. Use three trays with exactly two empty places on the last one.',
    camera:[-10,55],radius:2.86,period:8.5,still:.91,
    controls:[control('buns','Buns ordered',6,18,13)],
    value:p=>{
      const n=ceil(p.buns/6);
      return `${n} ${n===1?'tray':'trays'} needed · ${n*6-p.buns} empty on the last`;
    },
    won:p=>p.buns===16,
    hint:p=>p.buns<=12?'The first two trays can carry this order. Add enough buns to open a third.':
      'Count all the places on three trays, then set two places aside.',
    success:'Two full trays take twelve buns. Four more go on the third, leaving two open places.',
    build(k,p){
      const {T,mesh,group,tag,box,metal}=k;
      const {dough,poses}=bunGeometry(T);
      const shell=metal(steel,.33,.57),paper=metal(0xeab975,.87,.04),crumb=metal(0xffffff,.54,.05);
      crumb.vertexColors=true;
      const seed=new T.SphereGeometry(1,7,4),trayAt=i=>(i-1)*1.88;
      const rolls=[];
      for(let i=0;i<3;i++){
        const x=trayAt(i),count=min(6,max(0,p.buns-6*i));
        const tray=group(undefined,[x,0,0]);
        plate(k,1.73,2.55,.078,.116,shell,[0,-.113,0],tray);
        plate(k,1.54,2.34,.024,.071,count?paper:navy,[0,-.038,0],tray);
        for(const sign of [-1,1]){
          box([1.55,.093,.053],shell,[0,-.016,1.245*sign],tray);
          box([.6,.054,.175],bronze,[0,-.033,1.318*sign],tray);
          box([.054,.093,2.36],shell,[.841*sign,-.016,0],tray);
        }
        tag(count?count+' / 6':'Unused',[x,.01,1.68],count?gold:silver,.31);
        const spots=seq(6,j=>[[.391*(j%2?1:-1),-.005,(1-floor(j/2))*.766],[PI/2,0,0]]);
        stamps(k,new T.TorusGeometry(.339,.011,6,32),count?0xab6933:steel,spots,tray);
        for(let j=0;j<6;j++){
          const [a,,b]=spots[j][0];
          if(j>=count)continue;
          const bun=group(tray,[a,0,b]);
          bun.rotation.y=.49*sin(3.71*(6*i+j));
          mesh(dough,crumb,undefined,bun);
          stamps(k,seed,0xffe0a3,poses,bun);
          rolls.push(bun);
        }
      }
      return t=>{
        for(let i=0;i<rolls.length;i++){
          const u=t*24-i,land=ease(u,0,1.42),settle=sin(PI*ramp(u,1.42,2.03));
          const bun=rolls[i];
          bun.visible=u>0;
          bun.position.y=.012+.83*(1-land)+.048*settle;
          bun.scale.setScalar(.02+.98*ease(u,0,.65));
          bun.scale.y*=1-.15*settle;
        }
      };
    }
  });


  function pipLayout(n){
    const dots=[];
    if(n%2)dots.push([0,0]);
    if(n>1)dots.push([-1,1],[1,-1]);
    if(n>3)dots.push([1,1],[-1,-1]);
    if(n===6)dots.push([-1,0],[1,0]);
    return dots;
  }
  function dieShape(T){
    const geometry=new T.BoxGeometry(.9,.9,.9,10,10,10);
    const point=new T.Vector3(),core=new T.Vector3(),delta=new T.Vector3();
    const {position,normal}=geometry.attributes;
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i);
      core.copy(point).clampScalar(-.36,.36);
      delta.copy(point).sub(core).normalize();
      point.copy(core).addScaledVector(delta,.09);
      position.setXYZ(i,point.x,point.y,point.z);
      normal.setXYZ(i,delta.x,delta.y,delta.z);
    }
    return geometry;
  }
  function die(k,shape,color,dot,x){
    const {T,group,mesh,metal}=k;
    const part=group(),poses=[],angles=[];
    mesh(shape,metal(color,.32,.11),undefined,part);
    // Faces one through six, with opposite faces summing to seven.
    const sides=[[0,0,0],[0,PI/2,0],[-PI/2,0,0],[PI/2,0,0],[0,-PI/2,0],[0,PI,0]];
    sides.forEach((angles3,i)=>{
      const q=new T.Quaternion().setFromEuler(new T.Euler(...angles3));
      pipLayout(i+1).forEach(([a,b])=>{
        const at=new T.Vector3(.232*a,.232*b,.453).applyQuaternion(q);
        poses.push([at.toArray(),angles3]);
      });
      angles.push(q.invert());
    });
    stamps(k,new T.CircleGeometry(.063,18),dot,poses,part);
    return (from,to,t,lift)=>{
      part.position.set(x,1.78+.25*lift,.06+.12*lift);
      part.quaternion.slerpQuaternions(angles[from-1],angles[to-1],t);
    };
  }
  const pairCount=sum=>6-abs(7-sum);
  M.register('dice',{
    title:'Find the lucky pairs',
    goal:'Pick a total above seven with exactly four ways to roll it. The two dice are fair and independent.',
    camera:[-11,10],radius:2.87,period:10,still:.18,
    controls:[control('sum','Target total',2,12,7)],
    value:p=>`${p.sum} points · ${pairCount(p.sum)} of 36 pairs · ${round(100*pairCount(p.sum)/36)}%`,
    won:p=>p.sum===9,
    hint:p=>p.sum<=7?'Choose a higher total. Each blue column and gold row give one ordered pair.':
      'Follow the raised squares. Raising the total beyond seven removes one possible pair at each step.',
    success:'The four pairs are three and six, four and five, five and four, six and three. Swapping the colors changes the outcome.',
    build(k,p){
      const {T,box,orb,lamp,metal}=k;
      const h=.49,col=i=>(i-3)*h,row=i=>.826-h*i;
      const entries=[],active=[],dots=[],blue=0x2979d6;
      plate(k,3.68,3.69,.19,.19,navy,[0,-.644,-.18]).rotation.x=PI/2;
      for(let i=1;i<=6;i++){
        box([.444,.444,.117],blue,[col(i),row(0),0]);
        box([.444,.444,.117],gold,[col(0),row(i),0]);
        for(const [a,b] of pipLayout(i)){
          dots.push([[col(i)+.116*a,row(0)+.116*b,.061]]);
          entries.push([[col(0)+.116*a,row(i)+.116*b,.061]]);
        }
      }
      const pip=new T.CircleGeometry(.032,12);
      stamps(k,pip,lamp(pearl),dots);stamps(k,pip,ink,entries);
      const tiles=[];
      for(let i=1;i<=6;i++)for(let j=1;j<=6;j++){
        const x=col(i),y=row(j);
        if(i+j===p.sum){
          box([.44,.44,.18],metal(0x279b93,.4,.23),[x,y,.015]);
          const marker=orb(.098,lamp(mint),[x,y,.116]);
          active.push({i,j,marker});
        }else tiles.push([[x,y,-.014]]);
      }
      stamps(k,new T.BoxGeometry(.44,.44,.09),metal(0x344865,.52,.17),tiles);
      const cube=dieShape(T),left=die(k,cube,blue,lamp(pearl),-.72),right=die(k,cube,0xffb933,ink,.72);
      const across=box([1,.025,.03],lamp(gold),[0,0,.128]),down=box([.025,1,.03],lamp(cyan),[0,0,.128]);
      return t=>{
        const phase=t*active.length,j=floor(phase)%active.length,u=phase%1;
        const here=active[j],next=active[(j+1)%active.length];
        const turn=ease(u,.7,1),lift=sin(PI*turn);
        left(here.i,next.i,turn,lift);right(here.j,next.j,turn,lift);
        const x=col(here.i),y=row(here.j);
        across.position.set((col(0)+x+.23)/2,y,.128);across.scale.x=x-col(0)-.23;
        down.position.set(x,(row(0)+y-.23)/2,.128);down.scale.y=row(0)-y-.23;
        across.visible=down.visible=u<.7;
        for(let i=0;i<active.length;i++)active[i].marker.scale.setScalar(i===j&&u<.7?1.5:.72);
      };
    }
  });


  const layerCount=p=>p.sheets*2**p.folds;
  M.register('folds',{
    title:'Make a sixteen-layer packet',
    goal:'Fold the whole stack in half each time. Find two ways to finish with sixteen layers. The final view separates the layers for inspection.',
    camera:[28,26],radius:2.75,period:10,still:.45,
    controls:[control('sheets','Starting sheets',1,2,1),control('folds','Half folds',1,4,3)],
    value:p=>`Layers · ${seq(p.folds+1,i=>p.sheets*2**i).join(' → ')} · Final area 1/${2**p.folds} of a sheet`,
    won:p=>layerCount(p)===16,
    hint:p=>layerCount(p)<16?'A whole-stack fold doubles the layer count. Try one more fold or double the starting sheets.':
      'You have twice the target. Leave out one fold, or start with half as many sheets.',
    success:p=>p.sheets===1?'Four folds take one sheet to sixteen layers. Can two sheets get there in fewer folds?':
      'Two sheets with three folds give sixteen layers. Can you do it with one sheet?',
    build(k,p){
      const {T,mesh,group,tag,metal}=k,paper=group();
      const width=4,depth=3.25,step=.035,nx=2**ceil(p.folds/2),nz=2**floor(p.folds/2);
      const leaf=new T.BoxGeometry(width/nx-.009,step*.89,depth/nz-.009);
      const colors=[0xffd37b,0xf4884e,0x5bdcd3,0xfff0ad].map(c=>metal(c,.76,.04));
      const moving=[],first=[];
      const star=new T.Shape();
      for(let i=0;i<8;i++){
        const r=i%2?.045:.142;
        star[i?'lineTo':'moveTo'](r*cos(i*PI/4),r*sin(i*PI/4));
      }
      star.closePath();
      const foil=new T.ShapeGeometry(star);foil.rotateX(-PI/2);
      for(let h=0;h<p.sheets;h++)for(let x=0;x<nx;x++)for(let z=0;z<nz;z++){
        const cell=mesh(leaf,colors[(x+z)%2+2*h],undefined,paper);
        if(h===p.sheets-1)mesh(foil,metal(0x95622e,.36,.5),[0,step*.46,0],cell);
        moving.push(cell);
        first.push({
          at:new T.Vector3(width*((x+.5)/nx-.5),(h+.5)*step,depth*((z+.5)/nz-.5)),q:new T.Quaternion()
        });
      }
      // Split the sheet at every future crease. At the start of each fold
      // the packet is centered. Rotate the outer half about its TOP edge
      // so the moving layers reverse order and land above the fixed ones.
      const poses=[first],stages=[],labels=[];
      let w=width,d=depth;
      for(let i=0;i<=p.folds;i++){
        const n=p.sheets*2**i;
        const label=tag(n+(n===1?' layer':' layers'),[.67,-1.65,1.32],pearl,.34);
        labels.push(label);
        if(i===p.folds)break;
        const across=i%2===0,axis=new T.Vector3(across?0:-1,0,across?1:0),pivot=new T.Vector3(0,step*n,0);
        const shift=new T.Vector3(across?w/4:0,0,across?0:d/4);
        const turn=new T.Quaternion().setFromAxisAngle(axis,PI);
        const turns=poses[i].map(({at})=>across?at.x>0:at.z>0);
        poses.push(poses[i].map(({at,q},j)=>{
          const point=at.clone(),orientation=q.clone();
          if(turns[j]){point.sub(pivot).applyQuaternion(turn).add(pivot);orientation.premultiply(turn)}
          return {at:point.add(shift),q:orientation};
        }));
        stages.push({axis,pivot,shift,turns,reach:(across?w:d)/2});
        if(across)w/=2;else d/=2;
      }
      const rot=new T.Quaternion();
      return t=>{
        const f=p.folds*ramp(t,.015,.79),i=floor(f),stage=stages[i];
        const u=stage?ease(f-i,.05,.91):0,angle=PI*u,center=(1-cos(angle))*.5;
        const layers=p.sheets*2**i,gap=.13*ease(t,.799,.946)*min(1,7/layers);
        const zoom=1+.22*min(i+center,3);
        paper.scale.setScalar(zoom);
        paper.position.set(0,-.5*zoom*(step*layers*(1+center)+gap*(layers-1)),0);
        if(stage){
          rot.setFromAxisAngle(stage.axis,angle);
          paper.position.addScaledVector(stage.shift,zoom*center);
          paper.position.y-=.25*zoom*stage.reach*sin(angle);
        }
        for(let j=0;j<moving.length;j++){
          const part=moving[j],pose=poses[i][j];
          part.position.copy(pose.at);part.quaternion.copy(pose.q);
          if(stage&&stage.turns[j]){
            part.position.sub(stage.pivot).applyQuaternion(rot).add(stage.pivot);
            part.quaternion.premultiply(rot);
          }
          if(gap)part.position.y+=gap*(pose.at.y/step-.5);
        }
        for(let j=0;j<labels.length;j++)labels[j].visible=j===i+(u>=1?1:0);
      };
    }
  });


  // Cache every rest position, including the final one. In flight only
  // the top disk moves, and translation begins after it clears the rods.
  function transfers(n){
    const turns=[];
    function carry(count,from,to,spare){
      if(!count)return;
      carry(count-1,from,spare,to);
      turns.push([count-1,to]);
      carry(count-1,spare,to,from);
    }
    carry(n,0,2,1);
    const places=[seq(n,i=>[0,n-1-i])];
    for(const [disk,peg] of turns){
      const prev=places[places.length-1],next=prev.slice();
      next[disk]=[peg,prev.filter(([location])=>location===peg).length];
      places.push(next);
    }
    return {places,turns};
  }
  M.register('hanoi',{
    title:'Time the big move',
    goal:'Choose a tower whose largest disk moves on turn eight in a shortest solution. Each light along the front marks one move.',
    camera:[-9,19],radius:3.18,period:13.8,still:.49,
    controls:[control('disks','Disks',1,4,3)],
    value:p=>`Minimum ${2**p.disks-1} ${p.disks===1?'move':'moves'} · Largest disk on turn ${2**(p.disks-1)}`,
    won:p=>p.disks===4,
    hint:p=>p.disks===1?'One disk can go straight to the goal. Watch what happens when another disk joins the base.':
      'First transfer the top stack. One turn moves the base, then the same amount of work rebuilds the stack.',
    success:'Seven moves clear the top stack, the base crosses on turn eight and seven more moves rebuild the tower.',
    build(k,p){
      const {group,box,metal,lamp}=k,n=p.disks;
      const {places,turns}=transfers(n),x=j=>1.99*(j-1);
      const silverware=metal(silver,.25,.56),stripe=lamp(cyan),accent=lamp(gold);
      const base=-.84,level=i=>base+.134+.275*i;
      plate(k,6.23,2.06,.31,.29,navy,[0,base-.242,0]);
      plate(k,6.09,1.99,.054,.245,steel,[0,base-.059,0]);
      for(let j=0;j<3;j++){
        const at=[x(j),base,0];
        revolve(k,[[0,-.026],[.919,-.026],[.907,0],[0,0]],ink,at);
        band(k,.918,.017,j===2?stripe:silverware,at);
        revolve(k,[[.001,0],[.081,0],[.081,1.49],[.07,1.53],[.04,1.563],[0,1.572]],silverware,at,undefined,24);
        band(k,.083,.014,accent,[x(j),base+1.43,0]);
      }
      const disks=seq(n,i=>{
        const r=.86-.128*(n-1-i),center=group(),fill=[0xffac27,pink,0x2bcad9,0x9668ee][i];
        revolve(k,[[.13,-.132],[r-.055,-.132],[r,-.084],[r,.079],[r-.045,.132],
          [.152,.132],[.13,.099],[.13,-.132]],metal(fill,.26,.24),undefined,center);
        band(k,r,.018,metal(fill,.42,.6),[0,0,0],center);
        band(k,r-.113,.012,lamp(pearl),[0,.134,0],center);
        band(k,.152,.01,silverware,[0,.132,0],center);
        return center;
      });
      const lights=turns.map((_,j)=>{
        const pitch=min(.53,5.44/turns.length);
        return box([pitch*.75,.057,.025],ink,[(j-(turns.length-1)/2)*pitch,base-.227,1.057]);
      });
      const unlit=metal(ink);
      return t=>{
        const phase=turns.length*ramp(t,.016,.969),i=floor(phase),u=phase-i;
        for(let j=0;j<n;j++){
          const [peg,h]=places[i][j],location=disks[j].position;
          location.set(x(peg),level(h),0);
          if(i<turns.length&&j===turns[i][0]){
            const [dest,target]=places[i+1][j],apex=1.19;
            location.x+=(x(dest)-x(peg))*ease(u,.32,.68);
            location.y+=(apex-level(h))*ease(u,.03,.32)+(level(target)-apex)*ease(u,.68,.97);
          }
        }
        for(let j=0;j<lights.length;j++)lights[j].material=j<i?stripe:j===i?accent:unlit;
      };
    }
  });


  function arrow(k,vector,material){
    const {T,group,mesh,lamp}=k,h=vector.length(),part=group();
    const head=min(.253,h*.245);
    mesh(new T.CylinderGeometry(.034,.034,h-head,12),lamp(material),[0,(h-head)/2,0],part);
    mesh(new T.ConeGeometry(.103,head,20),lamp(material),[0,h-head/2,0],part);
    part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vector.clone().normalize());
    return part;
  }
  function probe(k,direction){
    const {T,group,box,orb,metal,lamp}=k;
    const body=group(),solar=metal(0x305bb6,.29,.41);
    revolve(k,[[0,-.24],[.117,-.24],[.131,-.178],[.131,.145],[.078,.222],[0,.245]],pearl,undefined,body,24);
    band(k,.135,.021,bronze,[0,.09,0],body);
    band(k,.135,.022,bronze,[0,-.149,0],body);
    orb(.08,lamp(mint),[0,-.234,0],body);
    box([.92,.03,.036],silver,[0,0,0],body);
    for(const side of [-1,1]){
      box([.217,.341,.044],bronze,[side*.314,0,0],body);
      for(const sign of [-1,1])for(let j=-1;j<=1;j++)
        box([.088,.095,.052],solar,[side*.314+sign*.05,.107*j,0],body);
    }
    body.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.clone().normalize());
    return body;
  }
  M.register('thrusters',{
    title:'Thread the green gate',
    goal:'Aim the sum of two pushes through the gate. From the white origin, the gate is four units right, three away and two up.',
    camera:[-20,32],radius:3.44,period:8,still:.76,
    controls:[control('right','Blue · right',1,4,3),control('away','Gold · away',1,4,2),control('up','Gold · up',1,3,1)],
    value:p=>`Green sum · ${p.right} right, ${p.away} away, ${p.up} up`,
    won:p=>p.right===4&&p.away===3&&p.up===2,
    hint:p=>`Slide gold to the tip of blue without changing its direction. Check the ${p.right!==4?'rightward':p.away!==3?'away':'upward'} component.`,
    success:'The blue arrow supplies the first coordinate. Gold supplies the other two. The direct green arrow reaches the same endpoint.',
    build(k,p){
      // Map the game's right, away and up coordinates to X, −Z and Y.
      const {T,root,group,orb,rod,ring,trace,tag,lamp,metal}=k;
      const blue=new T.Vector3(p.right,0,0),amber=new T.Vector3(0,p.up,-p.away),sum=blue.clone().add(amber);
      const target=new T.Vector3(4,2,-3);
      root.position.set(-2,-1.1,2);
      const grid=[];
      for(let i=0;i<=4;i++){
        trace([[i,-.054,0],[i,-.054,-4]],steel);
        trace([[0,-.054,-i],[4,-.054,-i]],steel);
        for(let j=0;j<=4;j++)grid.push([[i,-.054,-j]]);
      }
      stamps(k,new T.IcosahedronGeometry(.036,0),lamp(silver),grid);
      rod([0,0,0],[0,3,0],.012,silver);
      for(let i=1;i<=3;i++)orb(.043,lamp(pearl),[0,i,0]);
      orb(.094,lamp(pearl));
      tag('Up',[0,3.24,0],pearl,.35);
      tag('Right',[4.17,-.39,0],cyan,.35);
      tag('Away',[0,-.39,-4],gold,.35);
      const gate=group();
      gate.position.copy(target);
      gate.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),target.clone().normalize());
      ring(.511,.054,metal(steel,.29,.5),undefined,gate);
      ring(.462,.019,lamp(mint),undefined,gate);
      for(let i=0;i<4;i++){
        const a=PI/4+i*PI/2;
        orb(.067,lamp(mint),[.517*cos(a),.517*sin(a),0],gate);
      }
      // Drop guides from the fixed destination down to its grid square.
      for(let i=0;i<7;i++)rod([4,2*i/7,-3],[4,(2*i+1)/7,-3],.011,lamp(mint));
      band(k,.13,.016,lamp(mint),[4,.01,-3]);
      const first=arrow(k,blue,cyan),second=arrow(k,amber,gold),result=arrow(k,sum,mint);
      const shuttle=probe(k,sum);
      return t=>{
        first.scale.y=max(.001,ease(t,.01,.175));
        second.scale.y=max(.001,ease(t,.185,.34));
        second.position.copy(blue).multiplyScalar(ease(t,.36,.57));
        result.scale.y=max(.001,ease(t,.585,.86));
        shuttle.visible=t>=.586;
        shuttle.position.copy(sum).multiplyScalar(ease(t,.585,.86));
        first.visible=t>=.01;second.visible=t>=.185;result.visible=t>=.585;
      };
    }
  });

})(window.MCModels);
