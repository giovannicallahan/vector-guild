/* Interactive companions to the nature, chemistry and mathematics films.
   Distances in the miniatures are display units. Each experiment is local,
   and every animation can be inspected by seeking directly to a phase. */
(function(M){
  'use strict';
  const {abs,cos,sin,PI,sqrt,min,max,acos,asin,tan}=Math,tau=2*PI,rad=PI/180;
  const ice=0xc9f5ff,mint=0x5bffca,gold=0xffc552,cream=0xfff0c8,
    rose=0xff746c,brass=0xc48638,steel=0x718aab,slate=0x243f62,ink=0x0c1e36;
  const slider=(key,name,min,max,initial,step=1,unit='')=>({key,name,min,max,step,initial,unit});
  const fmt=n=>+n.toFixed(2),clamp=n=>max(0,min(1,n)),mix=(x,y,t)=>x+(y-x)*t;
  const ease=t=>t*t*(3-2*t);
  const smooth=(a,b,t)=>ease(clamp((t-a)/(b-a)));
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  function tube(k,points,r,material,parent=k.root,closed=false){
    const {T,mesh}=k,curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed);
    const o=mesh(new T.TubeGeometry(curve,max(24,points.length),r,7,closed),material,[0,0,0],parent);
    return {o,curve};
  }
  function plate(k,r,h,material,position,parent,top=r,sides=48){
    return k.mesh(new k.T.CylinderGeometry(top,r,h,sides),material,position,parent);
  }
  function hoop(k,r,tube,material,y,parent){
    const h=k.ring(r,tube,material,[0,y,0],parent);
    h.rotation.x=PI/2;
    return h;
  }
  function grid(k,n,m,point,material,parent=k.root,color){
    const {T}=k,geometry=new T.BufferGeometry(),positions=[],indices=[],colors=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m,xyz=point(u,v);
      positions.push(...xyz);
      if(color)colors.push(...color(xyz,u,v).toArray());
      const a=j*(n+1)+i,b=a+1,d=a+n+1;
      if(i<n&&j<m)indices.push(a,b,d,b,d+1,d);
    }
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    if(color)geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return k.mesh(geometry,material,[0,0,0],parent);
  }

  // A solar day at a fixed point in the year. Holding the sun on the left
  // makes the projection of the planet's axial tilt change over the orbit.
  const obliquity=23.44*rad;
  function daylight(p){
    const declination=asin(sin(obliquity)*sin(p.orbit*rad));
    return 24*acos(-tan(p.latitude*rad)*tan(declination))/PI;
  }
  function atlas(k,r,parent){
    // A fictional coastline on a sphere, continuous across the longitude seam.
    // Shade in local coordinates so light always comes from the miniature sun.
    const {T}=k,g=new T.SphereGeometry(r,112,72),pos=g.attributes.position;
    const day=new Float32Array(pos.count*3),night=new Float32Array(day.length);
    const rgb=new T.BufferAttribute(new Float32Array(day.length),3);
    rgb.setUsage(T.DynamicDrawUsage);
    const c=new T.Color();
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)/r,y=pos.getY(i)/r,z=pos.getZ(i)/r;
      const pattern=(a,b)=>sin(a*x+b*z+1.37)*cos(a*y-b*x)+.69*sin(a*z+b*y-.42);
      const e=pattern(4,1.8)+.39*pattern(11,8)+.23*pattern(25,14)+.12*pattern(62,33);
      const polar=abs(y)+.035*pattern(12,6),land=e>.32;
      const tint=polar>.91?0xe2fcff:land?(e>1.39?0x9ac389:e>.58?0x4cb596:0xccdd87):
        e>.12?0x159aaa:e>-.71?0x1767ac:0x193e87;
      c.setHex(tint);
      const haze=smooth(.68,1.27,pattern(10,3)+.27*pattern(23,13))*.45;
      day[3*i]=mix(c.r,.91,haze);day[3*i+1]=mix(c.g,.97,haze);day[3*i+2]=mix(c.b,1,haze);
      const town=land&&polar<.72&&e<.86&&sin(197*x+311*z+.65*y)>.952;
      c.setHex(town?0xffac52:land?0x163652:0x09204b).toArray(night,3*i);
    }
    g.setAttribute('color',rgb);
    k.mesh(g,new T.MeshBasicMaterial({vertexColors:true}),[0,0,0],parent);
    return (x,y,z)=>{
      const p=pos.array,col=rgb.array;
      for(let i=0;i<p.length;i+=3){
        const q=(p[i]*x+p[i+1]*y+p[i+2]*z)/r;
        const lit=smooth(-.045,.048,q),power=lit*(.41+.66*sqrt(max(0,q)));
        for(let j=i;j<i+3;j++)col[j]=night[j]*(1-lit)+day[j]*power;
      }
      rgb.needsUpdate=true;
    };
  }
  M.register('seasons',{
    title:'Chase the long afternoon',
    goal:'Find a northern town with 18 hours of daylight, within 15 minutes. The white marker follows the town for a full day.',
    camera:[-13,13],radius:2.5,period:10,still:.81,
    controls:[slider('orbit','Position in orbit',0,345,45,15,'°'),slider('latitude','Latitude north',0,65,35,5,'°')],
    value:p=>fmt(daylight(p))+' h of light · '+fmt(24-daylight(p))+' h of night',
    won:p=>abs(daylight(p)-18)<=.25,
    hint:p=>p.orbit>=180||p.orbit===0?'Move toward 90° in the orbit. That is when the north pole leans most toward the sun.':
      p.latitude<60?'Try a higher latitude. During northern summer a greater share of its circle lies in sunlight.':
      daylight(p)>18?'Move away from the northern solstice or try a slightly lower latitude.':'Move closer to the northern solstice at 90° in the orbit.',
    success:'About three quarters of the turn happens in daylight. Add 180° to the orbit to see the same town in winter.',
    build(k,p){
      const {T,root,group,orb,rod,mesh,lamp,metal}=k;
      const orbit=group(root,[.4,0,0]),tilted=group(orbit),spin=group(tilted);
      const season=p.orbit*rad-PI/2,lat=p.latitude*rad,r=1.64;
      orbit.rotation.y=season;tilted.rotation.z=obliquity;
      const shade=atlas(k,r,spin),axis=metal(0xbed7ed,.28,.45);
      rod([0,-2,0],[0,2,0],.024,axis,tilted);
      orb(.083,lamp(mint),[0,2,0],tilted);
      orb(.058,axis,[0,-2,0],tilted);
      if(p.latitude)hoop(k,r+.014,.009,lamp(0x8de2ee),0,tilted);
      const ringR=(r+.038)*cos(lat),ringY=(r+.038)*sin(lat);
      hoop(k,ringR,.019,lamp(gold),ringY,tilted);
      const town=group(spin,[ringR,ringY,0]);
      orb(.093,lamp(0xffffff),[0,0,0],town);
      orb(.14,lamp(gold,.36),[0,0,0],town);
      const star=group(root,[-2.14,0,0]);
      orb(.302,lamp(0xffdd7e),[0,0,0],star);
      for(const radius of [.334,.38,.464])orb(radius,lamp(0xff9d39,.115),[0,0,0],star);
      for(const y of [-.53,0,.53]){
        const end=-1.39+.1*abs(y),start=y===0?-1.755:-2.1;
        rod([start,y,0],[end,y,0],.014,lamp(gold));
        mesh(new T.ConeGeometry(.055,.14,12),lamp(gold),[end,y,0]).rotation.z=-PI/2;
      }
      const a=cos(season)*cos(obliquity),b=cos(season)*sin(obliquity),d=sin(season);
      return phase=>{
        const angle=phase*tau;
        spin.rotation.y=angle;
        // Inverse rotation of world sunlight (-1,0,0) into the spinning atlas.
        shade(-a*cos(angle)+d*sin(angle),b,-a*sin(angle)-d*cos(angle));
      };
    }
  });

  // Planks, spars and curved sails of a small coastal sloop.
  function sloop(k,parent){
    const {T,group,rod,metal,lamp,trace}=k;
    const boat=group(parent),teak=metal(0xaa6538,.72,.1),white=metal(0xffe2af,.66,.06);
    const profile=(u,v)=>{
      const x=.82*(2*u-1),beam=.284*(1-u**3)*(.66+.39*sin(PI*u));
      const keel=-.24+.11*(2*u-1)**2,rim=.126+.105*u**4+.04*(1-u)**3;
      return [x,mix(keel,rim,v),beam*(.13+.87*sqrt(v))];
    };
    const paint=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.5,metalness:.17});
    for(const d of [-1,1]){
      grid(k,28,12,(u,v)=>{
        const [x,y,b]=profile(u,v);
        return [x,y,b*d];
      },paint,boat,(_,u,v)=>new T.Color(v<.46?0xb24537:v<.73?0x132b4e:v<.87?0xe9a858:0xf7f4e6));
      tube(k,many(26,i=>{
        const [x,y,z]=profile(i/25,1);return [x,y,z*d];
      }),.014,teak,boat);
      for(const x of [-.49,-.23,.03]){
        const [a,b,z]=profile((x/.82+1)/2,.68);
        k.orb(.039,lamp(ink),[a,b,z*d],boat).scale.z=.52;
      }
    }
    const deck=new T.MeshStandardMaterial({color:0xc5834a,roughness:.76,side:T.DoubleSide});
    grid(k,28,2,(u,v)=>{const [x,y,z]=profile(u,1);return [x,y,z*(1-2*v)]},deck,boat);
    grid(k,14,2,(u,v)=>{const [x,y,z]=profile(0,u);return [x,y,z*(1-2*v)]},deck,boat);
    k.box([.38,.146,.29],white,[-.275,.19,0],boat);
    k.box([.415,.035,.32],teak,[-.275,.28,0],boat);
    for(const d of [-1,1])k.box([.25,.067,.014],slate,[-.275,.204,.148*d],boat);
    rod([.035,.1,0],[.035,1.67,0],.026,white,boat);
    rod([.04,.38,0],[-.70,.38,.11],.019,teak,boat);
    for(const [x,z] of [[.79,0],[-.78,.15],[-.78,-.15]])trace([[.035,1.58,0],[x,.215,z]],cream,boat);
    const fabric=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8});
    for(const d of [-1,1]){
      const sail=(u,v)=>{
        const h=d<0?1.17:1.06,value=u*(1-v);
        return [d*(.046+.64*value)+.035,(d<0?.409:.315)+v*h+.05*value,
          (.24*sin(PI*u)+.108*u)*(1-v)*(d<0?1:.69)];
      };
      grid(k,18,28,sail,fabric,boat,(_,u,v)=>new T.Color(d<0?
        (v>.56&&v<.71?0xff7555:0xffebbd):(v>.42&&v<.51?0xffedb7:0x27d4c3)));
      for(const v of [.21,.42,.62,.82])trace(many(15,i=>sail(i/14,v)),d<0?0xdaa469:0x1b958c,boat);
    }
    const pennant=group(boat,[.035,1.59,0]);
    grid(k,12,1,(u,v)=>[-.31*u,(1-u)*(.12*v-.06),.038*sin(tau*u)],
      new T.MeshBasicMaterial({color:rose,side:T.DoubleSide}),pennant);
    return {boat,pennant};
  }
  M.register('sailing',{
    title:'Reach the lighthouse',
    goal:'Finish a voyage of exactly 24 km. The green buoys mark each full hour under sail. Try both possible trips.',
    camera:[-13,24],radius:3.01,period:10,still:.42,
    controls:[slider('speed','Steady speed',2,8,6,1,' km/h'),slider('hours','Time under sail',1,4,3,1,' h')],
    value:p=>p.speed+' km/h × '+p.hours+' h = '+p.speed*p.hours+' km',
    won:p=>p.speed*p.hours===24,
    hint:p=>p.hours*p.speed<24?'Each hour adds one more speed interval. Choose a faster boat or sail for longer.':'You pass the lighthouse. Shorten the trip or sail more slowly.',
    success:p=>p.hours===3?'Three hours at 8 km/h. Can a slower boat do it in four hours?':'Four hours at 6 km/h. Try the shorter trip at a higher speed.',
    build(k,p){
      const {T,root,group,rod,metal,orb,lamp}=k,water=group(root,[0,-.67,0]);
      const start=-2.31,x=km=>start+.145*km,end=x(24);
      const ocean=new T.MeshStandardMaterial({vertexColors:true,roughness:.29,metalness:.28,side:T.DoubleSide});
      const ripples=(x,z)=>.019*sin(x*6+z*9)+.014*sin(x*9.3-z*4.7);
      grid(k,86,38,(u,v)=>{
        const x=(u-.5)*6.26,z=(.5-v)*3.56;return [x,ripples(x,z),z];
      },ocean,water,([x,y,z])=>new T.Color().lerpColors(new T.Color(0x075382),new T.Color(0x32c4c0),.43+.23*sin(x+2*z)+y*6));
      k.box([6.26,.18,3.56],metal(0x0f5375,.39,.35),[0,-.122,0],water);
      k.box([6.32,.065,3.62],metal(brass),[0,-.24,0],water);
      const light=group(water,[end,0,-1.14]),beacon=lamp(0xffffa8);
      plate(k,.43,.18,metal(0x617182),[0,.035,0],light,.35,9);
      plate(k,.266,.66,metal(0xffebc9),[0,.455,0],light,.166);
      plate(k,.234,.18,metal(0xda4a38),[0,.467,0],light,.206);
      plate(k,.244,.072,slate,[0,.799,0],light);
      plate(k,.164,.219,beacon,[0,.936,0],light);
      plate(k,.236,.168,rose,[0,1.128,0],light,.017);
      rod([0,1.21,0],[0,1.34,0],.015,brass,light);
      for(let i=0;i<6;i++){
        const x=.159*cos(tau*i/6),z=.159*sin(tau*i/6);
        rod([x,.81,z],[x,1.07,z],.012,slate,light);
      }
      const halo=orb(.24,lamp(gold,.23),[0,.94,0],light);
      k.tag('24 km',[0,1.63,0],cream,.31,light);
      const buoy=(where,z,tone)=>{
        plate(k,.088,.17,tone,[where,.085,z],water,.047,12);
        rod([where,.17,z],[where,.28,z],.013,brass,water);
        orb(.047,tone,[where,.29,z],water);
      };
      buoy(start,.55,lamp(ice));buoy(end,-.56,lamp(gold));buoy(end,.55,lamp(gold));
      for(let h=1;h<=p.hours;h++)buoy(x(h*p.speed),.96,lamp(mint));
      const {boat,pennant}=sloop(k,water);
      const wake=group(water);
      for(const d of [-1,1])tube(k,many(14,i=>[-.84*i/13,.046,.13*d*(1+i/4)]),.013,lamp(ice,.75),wake);
      return phase=>{
        const travel=min(p.hours,phase*4.55),where=x(travel*p.speed),a=phase*tau;
        boat.position.set(where,.033+.017*sin(7*a),0);
        boat.rotation.set(.05*sin(6*a),0,.019*cos(5*a));
        pennant.rotation.y=.22*sin(14*a);
        wake.position.x=where-.37;wake.scale.x=max(.001,min(1,where-start+.31));
        wake.visible=travel<p.hours;
        halo.scale.setScalar(1+.24*sin(5*a));
      };
    }
  });

  // The crack follows the same irregular vertical plane on both sides.
  // Both halves have an initially horizontal gold seam at local height zero.
  function section(k,sign,parent){
    const {T,group,metal,mesh,rod}=k,positions=[],colors=[];
    const layers=[[-1.15,0x393f61],[-.91,0x85594d],[-.72,0xd88253],[-.51,0x643d46],
      [-.43,0x945a4a],[-.18,0xd08654],[-.071,0xffca40],[.071,0x66373c],[.155,0xc56b48],
      [.41,0xe3ac70],[.615,0x714334],[.77,0x448756],[.876,0x72ae5b]];
    const rows=layers.length-1;
    function vertex(u,v,i){
      const z=1.18*(1-2*v),x=mix(.093*sign+.064*sin(9*v)+.031*sin(31*v),2.43*sign,u);
      const band=layers[i][0];
      const h=abs(band)<.1||i===0?0:.045*sin(3*x+1.2*z)+.017*sin(5*z+6*x)+.026*cos(4*x-3*z);
      return [x,band+h,z];
    }
    function panel(a,b,c,d,i){
      const tint=new T.Color(layers[i][1]);
      const detail=.91+.1*sin(24*a[0]+16*c[2]+6*a[1]);
      tint.multiplyScalar(i===6?1.32:detail);
      for(const p of [a,b,d,b,c,d]){
        positions.push(...p);colors.push(...tint.toArray());
      }
    }
    const n=14;
    for(let j=0;j<n;j++)for(let i=0;i<rows;i++){
      const u=j/n,v=(j+1)/n;
      for(const d of [0,1]){
        panel(vertex(u,d,i),vertex(v,d,i),vertex(v,d,i+1),vertex(u,d,i+1),i);
        panel(vertex(d,u,i),vertex(d,v,i),vertex(d,v,i+1),vertex(d,u,i+1),i);
      }
    }
    for(let j=0;j<n;j++)for(let i=0;i<n;i++)for(const d of [0,rows]){
      const u=i/n,v=j/n;
      panel(vertex(u,v,d),vertex(u+1/n,v,d),vertex(u+1/n,v+1/n,d),vertex(u,v+1/n,d),d);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.91,metalness:.06,side:T.DoubleSide}),[0,0,0],parent);
    const patch=(u,v)=>group(parent,vertex(u,v,rows));
    for(const [u,v,h] of [[.29,.62,.53],[.53,.83,.71],[.77,.62,.52],[.66,.36,.36]]){
      const pine=patch(u,v);
      rod([0,-.04,0],[0,h*.5,0],.031,metal(0x664633),pine);
      plate(k,h*.32,h*.62,metal(0x1c684e,.81,.04),[0,h*.54,0],pine,.01,8);
      plate(k,h*.23,h*.48,metal(0x29a575,.77,.05),[0,h*.82,0],pine,.01,8);
    }
    const pole=patch(.18,.09);
    rod([0,-.02,0],[0,.59,0],.018,cream,pole);
    k.box([.245,.15,.027],k.lamp(sign<0?mint:rose),[sign*.129,.493,0],pole);
    for(let i=0;i<4;i++){
      const rock=patch(.79+.042*i,.24+.043*sin(i*3.2));
      mesh(new T.DodecahedronGeometry(.108+.041*sin(i)),metal(0x79756d,.92,.01),[0,0,0],rock)
        .scale.set(.85,.63,1);
    }
  }
  M.register('fault',{
    title:'Read the gold seam',
    goal:'Raise the west end of the seam four meters above the east end. Match the colored flags to the elevation controls.',
    camera:[17,17],radius:2.9,period:8,still:.69,
    controls:[slider('west','West · green',2,8,3,1,' m'),slider('east','East · coral',2,8,6,1,' m')],
    value:p=>'Final offset · '+abs(p.west-p.east)+' m'+(p.west===p.east?' · level':p.west>p.east?' · west higher':' · east higher'),
    won:p=>p.west-p.east===4,
    hint:p=>p.west<=p.east?'The higher reading needs to be on the west side, under the green flag.':
      p.west-p.east<4?'Increase the gap by raising the west reading or lowering the east.':'Reduce the gap by lifting the east side a little.',
    success:'The two pieces of the same seam now differ in height by four meters. Raising both readings equally preserves that offset.',
    build(k,p){
      const {root,group,lamp,orb,rod,tag}=k,blocks=[group(root),group(root)];
      const line=lamp(gold),spot=lamp(cream),probes=[];
      for(const [j,d] of [[0,-1],[1,1]]){
        const b=blocks[j];section(k,d,b);
        rod([d*.58,0,1.228],[0,0,1.228],.017,line,b);
        probes.push(orb(.062,spot,[d*2.36,0,1.23],b));
        tag(d<0?'West':'East',[d*1.31,-.71,1.48],d<0?mint:rose,.32,b);
      }
      const gauge=rod([0,-.5,1.237],[0,.5,1.237],.025,line);
      const west=.213*(p.west-5),east=.213*(p.east-5);
      return t=>{
        const progress=smooth(.18,.58,t),scan=smooth(.55,.89,t);
        blocks[0].position.y=west*progress;blocks[1].position.y=east*progress;
        const length=abs(west-east)*progress;
        gauge.visible=length>.001;
        gauge.scale.y=max(.001,length);gauge.position.y=(west+east)*progress/2;
        probes[0].position.x=-(probes[1].position.x=2.36*(1-scan));
      };
    }
  });

  // The terrain h = 5 - 2[(x² - 1)² + z²] has twin summits of height 5
  // and a saddle at height 3. Solve each contour analytically. Sampling
  // across the neck at equal ranges of x would miss the topology change.
  function contours(h,point){
    const r=sqrt((5-h)/2);
    const at=(a,sign)=>point(sign*sqrt(max(0,1+r*cos(a))),h,r*sin(a));
    if(r<=1)return [-1,1].map(d=>many(104,i=>at(tau*i/104,d)));
    const limit=acos(-1/r);
    return many(192,i=>at(-limit*cos(i*PI/96),i<96?1:-1));
  }
  M.register('contours',{
    title:'Split the contour',
    goal:'Find the lowest setting where the gold contour makes two separate loops. Then flatten the mountain into a map.',
    camera:[-14,38],radius:2.87,period:8,still:.31,
    controls:[slider('level','Cut height',.5,4.5,2,.5),slider('flat','Flatten into map',0,100,0,25,'%')],
    value:p=>'Height '+p.level+' · '+(p.level<3?'one loop':p.level===3?'loops meet at the saddle':'two separate loops'),
    won:p=>p.level===3.5&&p.flat===100,
    hint:p=>p.level<3?'Raise the cut until the two tops stop sharing a single outline.':
      p.level===3?'The loops still meet at the saddle. Raise the cut one step.':
      p.level>3.5?'Lower the cut while keeping the two loops separate.':'Now flatten the surface. The contour positions should stay the same on the map.',
    success:'The split happens just above height 3. On a flat map, the closely spaced lines show the steep sides of the peaks.',
    build(k,p){
      const {T,root,group,metal,lamp,orb,trace}=k,scale=.44*(1-p.flat/100)+.009;
      const field=group(root,[0,.035-2.18*scale,0]);
      const point=(x,h,z)=>[1.48*x,h*scale,1.02*z],edge=sqrt(1+sqrt(2.5));
      const palette=[0x0b7589,0x169390,0x1d9378,0x76a257,0xb9815d,0xe8dcc0].map(c=>new T.Color(c));
      const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide});
      grid(k,108,72,(u,v)=>{
        const x=edge*sin((u-.5)*PI),a=(x*x-1)**2,z=sqrt(max(0,2.5-a))*(1-2*v);
        return point(x,max(0,5-2*(a+z*z)),z);
      },mat,field,([x,y])=>{
        const h=y/scale,i=min(4,Math.floor(h));
        return palette[i].clone().lerp(palette[i+1],h-i);
      });
      k.box([5.24,.148,3.61],metal(0x173955,.59,.26),[0,-.082,0],field);
      k.box([5.18,.049,3.55],metal(brass),[0,-.171,0],field);
      for(const d of [-1,1])for(let i=-6;i<=6;i++){
        const a=i*.385;
        trace([[a,-.005,d*1.8],[a,-.005,d*(i%3?1.713:1.648)]],gold,field);
      }
      const paths=[];
      for(let h=.5;h<5;h+=.5){
        const active=h===p.level;
        const loops=contours(h,(x,h,z)=>[x*1.48,h*scale+(active?.058:.022),1.02*z]);
        for(const points of (h<3?[loops]:loops)){
          if(active){
            const casing=new T.MeshBasicMaterial({color:0x593b14,side:T.BackSide});
            tube(k,points,.058,casing,field,true);
            const {curve}=tube(k,points,.039,lamp(gold),field,true);
            const marker=group(field);
            orb(.075,lamp(0xff6047),[0,0,0],marker);
            orb(.142,lamp(gold,.29),[0,0,0],marker);
            paths.push({curve,marker});
          }else trace(points,h%1===0?0x133f49:0x266670,field,true);
        }
      }
      return t=>{for(const {curve,marker} of paths)curve.getPoint(t,marker.position)};
    }
  });

  // For radius R and height H, disc i has radius R(1-(i+1/2)/n).
  // The midpoint sum divided by πR²H/3 simplifies to 1 - 1/(4n²).
  const share=n=>1-1/(4*n*n);
  M.register('discs',{
    title:'Build a cone from discs',
    goal:'Use the fewest slices that reach at least 99% of the cone’s volume. Close the gaps to check the outline.',
    camera:[13,17],radius:2.57,period:7,still:.885,
    controls:[slider('slices','Number of discs',2,16,7),slider('spread','Spread the stack',0,100,60,20,'%')],
    value:p=>fmt(100*share(p.slices))+'% of cone volume · '+fmt(100*(1-share(p.slices)))+'% short',
    won:p=>p.slices===5&&p.spread===0,
    hint:p=>p.slices<5?'More slices make each disc thinner. Each radius is measured halfway through its slice.':
      p.slices>5?'This is accurate enough. Can you remove a disc and stay at or above 99%?':'Bring the discs together. Extra air between them adds no disc volume.',
    success:'Five discs reach exactly 99%. With many more, the sum approaches one third of the base area times the height.',
    build(k,p){
      const {T,root,group,rod,lamp,metal,orb}=k;
      const n=p.slices,height=3.21,radius=1.54,d=height/n,gap=p.spread*.0095/(n-1);
      const top=(height+gap*(n-1))/2,bottom=-top;
      // Leave the front rim visible above the phone’s camera controls.
      root.position.y=.15+.0018*p.spread;
      const spinner=group(root),dot=lamp(cream),thread=lamp(gold),edge=metal(0x114664,.4,.34);
      rod([0,bottom-.08,0],[0,top+.09,0],.023,metal(brass));
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,r=radius*(1-t),mid=bottom+d/2+i*(d+gap),active=i===Math.floor(n/2);
        const c=new T.Color(0x167495).lerp(new T.Color(0x60edad),t);
        const ceramic=metal(active?0xffb447:c.getHex(),.33,.34);
        plate(k,r,d,ceramic,[0,mid,0],root,r,64);
        hoop(k,r,.011,active?thread:edge,mid,root);
        orb(active?.057:.04,dot,[r,mid,0],spinner);
        if(gap>.002)rod([-r,mid+d*.5+.003,0],[r,mid+d*.5+.003,0],.01,thread,spinner);
      }
      // The full generator line only belongs to the assembled stack.
      if(!gap)for(const x of [-radius,radius])rod([x,bottom,0],[0,top,0],.021,thread,spinner);
      hoop(k,radius,.022,thread,bottom,root);
      rod([0,bottom,0],[radius,bottom,0],.023,thread,spinner);
      orb(.068,dot,[0,top,0],spinner);
      orb(.053,dot,[radius,bottom,0],spinner);
      return t=>{spinner.rotation.y=tau*t};
    }
  });

  // Spherical coordinates with the north pole at +Y. Meridians and the
  // equator are great circles. All three edges use the same angular speed.
  function globe(longitude,latitude,r){
    return [r*sin(longitude)*cos(latitude),r*sin(latitude),r*cos(longitude)*cos(latitude)];
  }
  M.register('triangle',{
    title:'A triangle on a sphere',
    goal:'Change the gap between the meridians until the three interior angles total 240°. Both corners on the equator stay square.',
    camera:[0,26],radius:2.32,period:9,still:.4,
    controls:[slider('span','Meridian gap',30,150,90,15,'°')],
    value:p=>'90° + 90° + '+p.span+'° = '+(180+p.span)+'°',
    won:p=>p.span===60,
    hint:p=>p.span>60?'Narrow the gold equatorial arc. The angle where the meridians meet shrinks by the same amount.':'Open the two meridians farther apart to widen the angle at the pole.',
    success:'A 60° angle at the pole and two right angles make 240°. The curved surface allows a sum greater than 180°.',
    build(k,p){
      const {T,root,orb,lamp,metal,trace,tag}=k,r=1.84,span=p.span*rad,w=span/2;
      orb(r,metal(0x123365,.54,.22));
      for(let i=-5;i<=5;i++)if(i)trace(many(112,j=>globe(j*tau/112,i*15*rad,r+.008)),0x5e92b9,root,true);
      for(let i=0;i<12;i++)trace(many(65,j=>globe(i*PI/6,(j/64-.5)*PI,r+.008)),0x5e92b9);
      hoop(k,r+.014,.014,metal(brass),0,root);
      const tint=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.2,side:T.DoubleSide});
      grid(k,54,42,(u,v)=>globe(-w+u*span,v*PI/2,r+.016),tint,root,
        (_,u,v)=>new T.Color(0x17888c).lerp(new T.Color(0x2ebbac),.13+.75*v));
      const arc=(f,color,size=.028,n=65)=>tube(k,many(n,i=>f(i/(n-1))),size,lamp(color));
      arc(t=>globe(-w+span*t,0,r+.04),gold);
      const corner=.146;
      for(const side of [-1,1]){
        arc(t=>globe(side*w,t*PI/2,r+.04),side<0?mint:rose);
        arc(t=>globe(side*(w-corner),corner*t,r+.047),cream,.014,10);
        arc(t=>globe(side*(w-corner*t),corner,r+.047),cream,.014,10);
        orb(.067,metal(cream),globe(side*w,0,r+.04));
      }
      orb(.071,metal(cream),[0,r+.04,0]);
      arc(t=>globe(-w+span*t,PI/2-.24,r+.05),cream,.018,32);
      tag(p.span+'°',[0,r+.26,.28],cream,.284);
      const lead=orb(.094,lamp(0xffffff)),halo=orb(.153,lamp(gold,.36));
      return t=>{
        const a=t*(PI+span);
        const lon=a<span?a-w:a<span+PI/2?w:-w;
        const lat=a<span?0:a<span+PI/2?a-span:PI+span-a;
        const d=r+.083;
        lead.position.set(d*sin(lon)*cos(lat),d*sin(lat),d*cos(lon)*cos(lat));
        halo.position.copy(lead.position);
      };
    }
  });

  // A schematic atom ledger. Every atom keeps its own mesh as the bonds
  // change. The gold pulse marks energy input, not a reaction mechanism.
  M.register('splitter',{
    title:'Count the new pairs',
    goal:'Finish with six gas molecules. Oxygen is red and larger. Hydrogen is white and smaller. The flash represents energy going in.',
    camera:[-10,6],radius:2.63,period:7.5,still:.09,
    controls:[slider('water','Starting water molecules',2,6,2,2)],
    value:p=>p.water+' H₂O → '+p.water+' H₂ + '+p.water/2+' O₂',
    won:p=>p.water===4,
    hint:p=>p.water<4?'Each two water molecules give two hydrogen pairs and one oxygen pair. Try a larger starting group.':
      'Count each pair once. Each row gives three gas molecules. Try one fewer row.',
    success:'Four water molecules supply eight hydrogen atoms and four oxygen atoms. They regroup into four hydrogen pairs and two oxygen pairs.',
    build(k,p){
      const {T,root,group,orb,rod,metal}=k;
      const oxygen=metal(0xe34032,.25,.11),hydrogen=metal(0xeaf4ff,.19,.19),rows=p.water/2;
      root.scale.setScalar(rows===1?1.26:rows===2?1.12:1);
      const input=new T.MeshStandardMaterial({color:0x91c7df,metalness:.53,roughness:.25,transparent:true,depthWrite:false});
      const output=input.clone();
      const pulse=new T.MeshBasicMaterial({color:gold,transparent:true,depthWrite:false});
      const atoms=[],bands=[],lat=52.25*rad,reach=.814;
      for(let j=0;j<rows;j++){
        const layer=group(root,[0,(j-(rows-1)/2)*1.55,0]);
        const wave=k.ring(.58,.018,pulse,[0,0,0],layer);
        bands.push(wave);
        for(const sign of [-1,1]){
          const x=sign*1.05;
          const o=orb(.371,oxygen,[x,0,0],layer);
          atoms.push({obj:o,x,y:0,z:0,toX:sign*.452,toY:0,toZ:0,bow:0});
          for(const d of [-1,1]){
            const spread=d*reach*sin(lat),u=x+sign*reach*cos(lat);
            const v=spread*cos(.74),w=spread*sin(.74)*sign;
            const h=orb(.229,hydrogen,[u,v,w],layer);
            atoms.push({obj:h,x:u,y:v,z:w,toX:sign*1.64,toY:d*.306,toZ:d*.104*sign,bow:sign*d});
            rod([x,0,0],[u,v,w],.067,input,layer);
          }
          rod([sign*1.64,-.306,-.104*sign],[sign*1.64,.306,.104*sign],.061,output,layer);
        }
        for(const y of [-.075,.075])rod([-.452,y,0],[.452,y,0],.049,output,layer);
      }
      return t=>{
        const travel=smooth(.245,.742,t),arc=sin(PI*travel),flash=smooth(.09,.21,t);
        input.opacity=1-smooth(.153,.245,t);output.opacity=smooth(.742,.85,t);
        pulse.opacity=flash*(1-smooth(.241,.408,t));
        const expansion=smooth(.1,.396,t);
        for(const band of bands){
          band.visible=pulse.opacity>.005;
          band.scale.set(.24+2.46*expansion,.12+1.03*expansion,1);
        }
        for(const {obj,x,y,z,toX,toY,toZ,bow} of atoms){
          obj.position.set(mix(x,toX,travel)+arc*abs(bow)*Math.sign(x)*.37,
            mix(y,toY,travel),mix(z,toZ,travel)+arc*bow*.34);
        }
      };
    }
  });

  // A tube with a fixed X domain and analytic slope. Reuse both attributes
  // so pause and arbitrary scrubbing give exactly the same standing wave.
  function string(k,mode,base,amplitude,color){
    const {T}=k,geometry=new T.BufferGeometry(),n=144,m=9,L=4.14,r=.032;
    const vertex=new T.BufferAttribute(new Float32Array((n+1)*m*3),3);
    const normal=new T.BufferAttribute(new Float32Array((n+1)*m*3),3);
    const indices=[],u=many(n+1,i=>i/n),s=u.map(t=>sin(PI*mode*t)),c=u.map(t=>cos(PI*mode*t)*PI*mode/L);
    const a=many(m,j=>cos(tau*j/m)),b=many(m,j=>sin(tau*j/m));
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const p=i*m+j,q=i*m+(j+1)%m;
      indices.push(p,q,p+m,q,q+m,p+m);
    }
    geometry.setAttribute('position',vertex.setUsage(T.DynamicDrawUsage));
    geometry.setAttribute('normal',normal.setUsage(T.DynamicDrawUsage));
    geometry.setIndex(indices);
    geometry.boundingSphere=new T.Sphere(new T.Vector3(0,base,0),2.45);
    k.mesh(geometry,new T.MeshStandardMaterial({color,roughness:.31,metalness:.28,emissive:color,emissiveIntensity:.23}));
    for(const sign of [-1,1])k.trace(u.map((t,i)=>[(t-.5)*L,base+sign*amplitude*s[i],-.106]),0x486482);
    return phase=>{
      const gain=amplitude*cos(tau*mode*phase);
      for(let i=0;i<=n;i++){
        const slope=c[i]*gain,inverse=1/sqrt(1+slope*slope);
        const x=(u[i]-.5)*L,y=base+s[i]*gain;
        for(let j=0;j<m;j++){
          const ny=a[j]*inverse,nx=-slope*ny,id=i*m+j;
          vertex.setXYZ(id,x+r*nx,y+r*ny,.036+r*b[j]);
          normal.setXYZ(id,nx,ny,b[j]);
        }
      }
      vertex.needsUpdate=true;normal.needsUpdate=true;
    };
  }
  function panel(k,w,h,r,z,material){
    const {T}=k,x=w/2,y=h/2,s=new T.Shape();
    s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);
    s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);
    s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
    return k.mesh(new T.ExtrudeGeometry(s,{depth:.072,bevelSize:.025,bevelThickness:.031,
      bevelSegments:2,curveSegments:6}),material,[0,0,z]);
  }
  M.register('harmonics',{
    title:'Find the still points',
    goal:'Give the gold string four still points between its fixed ends. Change the vibration size and see which points keep still.',
    camera:[-10,12],radius:2.42,period:7,still:.024,
    controls:[slider('mode','Gold harmonic',1,6,3),slider('size','Vibration size',20,100,80,10,'%')],
    value:p=>p.mode+' × the blue frequency · '+(p.mode-1)+(p.mode===2?' inner node':' inner nodes'),
    won:p=>p.mode===5,
    hint:p=>p.mode<5?'Every extra loop adds a node between two neighboring loops. Raise the harmonic and watch where the loops meet.':
      'Count only the white dots between the brass pins. Try one fewer loop.',
    success:'Five loops meet at four inner nodes. The gold string vibrates five times as fast. A larger swing leaves the nodes in place.',
    build(k,p){
      const {rod,orb,metal,lamp,box}=k,bronze=metal(brass,.29,.65),darkMetal=metal(ink,.34,.44);
      panel(k,4.96,3.04,.34,-.54,metal(0x813c29,.46,.16));
      panel(k,4.85,2.94,.29,-.435,bronze);
      panel(k,4.78,2.865,.257,-.369,darkMetal);
      const amp=.00494*p.size;
      const high=string(k,1,.708,amp,0x54d8ff),low=string(k,p.mode,-.708,amp,gold);
      for(const y of [-.708,.708]){
        for(const x of [-2.07,2.07]){
          rod([x,y,-.29],[x,y,-.111],.208,bronze);
          rod([x,y,-.105],[x,y,.078],.119,metal(steel,.26,.64));
          rod([x,y,.081],[x,y,.122],.072,bronze);
          box([.086,.017,.012],darkMetal,[x,y,.125]);
        }
      }
      for(let i=0;i<=24;i++){
        const x=4.14*(i/24-.5);
        box([i%6?.013:.022,i%6?.066:.138,.018],i%6?steel:brass,[x,0,-.248]);
      }
      for(let i=1;i<p.mode;i++){
        const x=4.14*(i/p.mode-.5);
        orb(.064,lamp(0xf5ffff),[x,-.708,.036]);
        k.ring(.093,.011,lamp(cream),[x,-.708,.036]);
      }
      return phase=>{high(phase);low(phase)};
    }
  });
})(window.MCModels);
