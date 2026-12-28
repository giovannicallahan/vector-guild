/* Frequency Tables observatory. An articulated instrument, using the local
   film still only before startup and when a WebGL context is unavailable. */
(function(w,d){
  'use strict';
  const tau=Math.PI*2,rad=tau/360;
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

  function instrument(T){
    const scene=new T.Scene(),bearing=new T.Group(),axis=new T.Group();
    scene.background=new T.Color(0x040b1a);
    scene.add(bearing);bearing.add(axis);axis.position.y=1.80;
    const materials=new Set(),geometries=new Set(),textures=new Set(),batches=new Map();
    function texture(t){textures.add(t);t.colorSpace=T.SRGBColorSpace;return t}
    function material(m){materials.add(m);return m}
    function card(size,paint){
      const c=d.createElement('canvas');c.width=c.height=size;
      const g=c.getContext('2d');
      if(g)paint(g,size);
      return c;
    }
    // Tiny studio reflection map. It stays fixed in the dome as both joints
    // turn. No panorama download, scene capture or per-frame reflection pass.
    const room=texture(new T.CubeTexture(Array.from({length:6},(_,i)=>card(96,(g,n)=>{
      const wash=g.createLinearGradient(0,0,0,n);
      wash.addColorStop(0,i===2?'#bed6ff':'#485b7a');
      wash.addColorStop(.42,'#151d2c');wash.addColorStop(.75,'#0a1019');wash.addColorStop(1,'#2d2427');
      g.fillStyle=wash;g.fillRect(0,0,n,n);
      if(i===3)return;
      g.fillStyle=i===0?'#ffd9a6':'#dfedff';
      g.fillRect(i===2?48:12,9,i===2?13:4,i===2?78:42);
      g.fillStyle='#86b8df';g.fillRect(71,11,4,60);
      g.fillStyle='#a79a85';g.fillRect(0,64,n,1);
    }))));
    room.needsUpdate=true;
    const finish=(color,shine,reflection,extra={})=>material(new T.MeshPhongMaterial({
      color,shininess:shine,specular:0x8393a8,envMap:room,reflectivity:reflection,
      combine:T.AddOperation,...extra
    }));
    // Brushed grain is fixed to the casting rather than to the camera.
    const grain=texture(new T.CanvasTexture(card(128,(g,n)=>{
      let a=129;
      g.fillStyle='#dfdfdf';g.fillRect(0,0,n,n);
      for(let y=0;y<n;y++){
        a=(Math.imul(48271,a)+17)>>>0;
        g.fillStyle='rgba(24,32,44,'+((a%100)*.0017)+')';
        g.fillRect(0,y,n,1);
        g.fillStyle='#fff2';g.fillRect((a>>8)&127,y,(a>>18)&31,1);
      }
    })));
    grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,2);
    const steel=finish(0x54647b,74,.17,{map:grain}),dark=finish(0x182332,49,.08),black=finish(0x080d15,39,.021);
    const satin=finish(0x3b495f,42,.085,{map:grain}),silver=finish(0xa7b6c4,92,.22,{map:grain});
    const gold=finish(0xa97643,62,.14,{map:grain,specular:0xffe0a0});
    const glass=finish(0x10254e,116,.51,{specular:0xa0cbff,emissive:0x020e20});
    const wall=material(new T.MeshLambertMaterial({color:0x172435,side:T.DoubleSide}));
    const rib=material(new T.MeshLambertMaterial({color:0x0b111c}));
    const light=color=>material(new T.MeshBasicMaterial({color}));
    const amber=light(0xffd38b),ice=light(0xb6edff);
    const weave=texture(new T.CanvasTexture(card(64,(g,n)=>{
      g.fillStyle='#171f2a';g.fillRect(0,0,n,n);
      for(let j=-4;j<n;j+=4)for(let i=-4;i<n;i+=4){
        const x=i+((j/4)%2)*2;
        g.fillStyle='#25313e';g.fillRect(x,j,2,3);
        g.fillStyle='#111924';g.fillRect(x+2,j+1,2,3);
      }
    })));
    weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(11,5);
    const carbon=finish(0xffffff,30,.12,{map:weave});
    const box=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,64);
    const fine=new T.CylinderGeometry(1,1,1,14),hex=new T.CylinderGeometry(1,1,1,6);
    const xRot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-Math.PI/2);
    const zRot=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
    const up=new T.Vector3(0,1,0);
    const v=(...p)=>new T.Vector3(...p);
    // Batch repeated parts by parent. Every fastener remains rigidly attached
    // to the correct side of its joint without a separate draw call per part.
    function put(parent,shape,mat,center,scale,rotation){
      geometries.add(shape);
      const key=parent.id+'-'+shape.id+'-'+mat.id;
      if(!batches.has(key))batches.set(key,{parent,shape,mat,matrices:[]});
      batches.get(key).matrices.push(new T.Matrix4().compose(v(...center),rotation||new T.Quaternion(),v(...scale)));
    }
    function block(p,m,x,y,z,a,b,c){
      put(p,box,m,[x,y,z],[a,b,c]);
    }
    function drum(p,m,x,y,z,r,h,dir='y',shape=r<.085?fine:cylinder){
      put(p,shape,m,[x,y,z],[r,h,r],dir==='x'?xRot:dir==='z'?zRot:null);
    }
    function bar(p,m,a,b,r){
      const start=v(...a),end=v(...b),delta=end.clone().sub(start);
      const center=start.add(end).multiplyScalar(.5),h=delta.length();
      put(p,fine,m,center.toArray(),[r,h,r],new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
    }
    function band(p,m,x,y,z,r,width,dir='z',arc=tau){
      const shape=new T.TorusGeometry(r,width,6,64,arc);
      put(p,shape,m,[x,y,z],[1,1,1],dir==='y'?zRot:null);
    }
    function circle(count,fn){
      for(let i=0;i<count;i++){
        const a=i*tau/count;fn(Math.cos(a),Math.sin(a),i);
      }
    }

    let seed=2628;
    const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    // Bake the fixed room's broad, soft illumination in local coordinates.
    // Neither the moving telescope nor the camera carries a shadow texture.
    function surface(n,paint){
      const map=texture(new T.CanvasTexture(card(n,paint)));
      return material(new T.MeshBasicMaterial({map,side:T.DoubleSide}));
    }
    function pool(g,x,y,rx,ry,rgb,alpha){
      g.save();g.translate(x,y);g.scale(rx,ry);
      const glow=g.createRadialGradient(0,0,0,0,0,1);
      for(const [r,k] of [[0,1],[.18,.77],[.5,.28],[1,0]])
        glow.addColorStop(r,'rgba('+rgb+','+alpha*k+')');
      g.fillStyle=glow;g.fillRect(-1,-1,2,2);g.restore();
    }
    function brush(g,n,lines){
      for(let i=0;i<lines;i++){
        g.fillStyle=i%2?'rgba(180,203,237,.045)':'rgba(0,0,0,.08)';
        g.fillRect(rng()*n,rng()*n,6+rng()*56,.7);
      }
    }
    // The two shutter leaves track the bearing, independently of the fixed
    // floor, horizon and stars. Leave an open meridian for the line of sight.
    const dome=new T.Group();scene.add(dome);
    const edge=.174;
    const panels=surface(768,(g,n)=>{
      g.fillStyle='#080e17';g.fillRect(0,0,n,n);
      for(const x of [0,n]){
        pool(g,x,n*.4,n*.21,n*.85,'82,112,147',.57);
        pool(g,x,n*.9,n*.2,n*.33,'71,80,97',.48);
      }
      const segments=24;
      for(let j=0;j<segments;j++){
        const x=n*j/segments,u=n/segments;
        const p=g.createLinearGradient(x,0,x+u,0);
        p.addColorStop(0,'#00061099');p.addColorStop(.08,'#0005121d');
        p.addColorStop(.82,'#abc9fc08');p.addColorStop(1,'#01050ace');
        g.fillStyle=p;g.fillRect(x,0,u,n);
        for(let k=0;k<9;k++){
          g.fillStyle='#7192ba32';g.fillRect(x+2,k*84+11,1.25,1.25);
        }
      }
      brush(g,n,8100);
      for(const y of [188,382,594,690]){
        g.fillStyle='#030710ba';g.fillRect(0,y,n,4);
        g.fillStyle='#8aa7c74f';g.fillRect(0,y+4,n,1);
      }
    });
    const start=Math.PI+edge,arc=tau-2*edge;
    put(dome,new T.CylinderGeometry(5.3,7.4,6,96,1,true,start,arc),panels,[0,3,0],[1,1,1]);
    for(const y of [.85,3.08,5.15]){
      const r=7.31-.35*y;
      put(dome,new T.CylinderGeometry(r-.017,r+.017,.096,96,1,true,start,arc),wall,[0,y,0],[1,1,1]);
    }
    for(let j=0;j<=24;j++){
      const a=edge+j*arc/24,flank=!j||j===24;
      const point=(y,off=0)=>[(7.32-.35*y+off)*Math.sin(a),y,-(7.32-.35*y+off)*Math.cos(a)];
      bar(dome,flank?steel:rib,point(.15),point(6),flank?.093:.052);
      if(flank){
        bar(dome,ice,point(.9,-.103),point(6,-.103),.011);
        for(const y of [1.12,2.84,4.3])bar(dome,dark,point(y-.084),point(y+.084),.122);
      }
    }
    // Dawn light near the mountain horizon. The outer cylinder is stationary.
    const sky=surface(1024,(g,n)=>{
      const gradient=g.createLinearGradient(0,0,0,n);
      for(const [k,c] of [[0,'#030813'],[.51,'#0c1a2d'],[.7,'#1e3858'],[.82,'#576d8a'],[.86,'#b48d76'],[1,'#131d30']])
        gradient.addColorStop(k,c);
      g.fillStyle=gradient;g.fillRect(0,0,n,n);
      pool(g,n*.34,n*.53,n*.09,n*.38,'107,164,211',.19);
    });
    put(scene,new T.CylinderGeometry(13,13,13,96,1,true),sky,[0,6.5,0],[1,1,1]);
    for(let k=0;k<2;k++){
      const dots=[];
      for(let i=0;i<(k?220:1130);i++)dots.push((rng()-.5)*19,1.8+rng()*6.2,-7.8-rng()*.7);
      const points=new T.BufferGeometry();
      points.setAttribute('position',new T.Float32BufferAttribute(dots,3));
      geometries.add(points);
      scene.add(new T.Points(points,material(new T.PointsMaterial({color:k?0xd8eaff:0x7796ba,size:k?2.15:1.1,sizeAttenuation:false}))));
    }
    for(let k=0;k<3;k++){
      const rock=new T.Shape();
      rock.moveTo(-11,0);
      for(let i=0;i<=256;i++){
        const x=i/256*22-11;
        const h=2.25-k*.38+.21*Math.cos(1.3*x+k*6)+.09*Math.sin(3.6*x-k)+rng()*.09;
        rock.lineTo(x,h);
      }
      rock.lineTo(11,0);rock.closePath();
      put(scene,new T.ShapeGeometry(rock),light([0x2d3f55,0x162334,0x081320][k]),[0,0,-9.4+.76*k],[1,1,1]);
    }
    const deck=surface(768,(g,n)=>{
      g.fillStyle='#0d1420';g.fillRect(0,0,n,n);
      pool(g,n*.49,n*.39,n*.45,n*.31,'86,105,129',.61);
      pool(g,n*.62,n*.56,n*.30,n*.28,'47,64,88',.35);
      g.save();g.translate(n/2,n/2);g.scale(n/16,n/16);
      for(const side of [-1,1]){
        pool(g,side*2.38,-.31,1.05,.68,'255,179,101',.72);
        pool(g,side*2.38,.19,.31,1.6,'255,201,139',.37);
        pool(g,side*2.38,.18,.095,1.1,'255,228,186',.56);
        g.fillStyle='#03050cbe';g.fillRect(1.39*side,-1.8,.022,5);
        g.fillStyle='#aecfff55';g.fillRect(1.39*side+.022,-1.8,.012,5);
      }
      pool(g,-.1,.12,2.28,1.97,'1,4,11',.92);
      const contact=g.createRadialGradient(0,0,.96,0,0,1.53);
      contact.addColorStop(0,'#00020a');contact.addColorStop(.27,'#00020afc');
      contact.addColorStop(.58,'#02040f81');contact.addColorStop(1,'#02040f00');
      g.fillStyle=contact;g.fillRect(-1.6,-1.6,3.2,3.2);
      // Bolt recesses, radial service joints and deck plate edges.
      for(let i=0;i<28;i++){
        g.rotate(tau/28);
        g.fillStyle='#01030ab0';g.fillRect(-.015,3.34,.03,4);
        g.fillStyle='#7d95a757';g.fillRect(.017,3.34,.025,4);
        for(const r of [3.31,6.65]){
          g.beginPath();g.arc(.11,r,.044,0,tau);g.fillStyle='#07080f';g.fill();
        }
      }
      g.restore();brush(g,n,11600);
    });
    put(scene,new T.PlaneGeometry(16,16),deck,[0,-.015,0],[1,1,1],new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2));
    drum(scene,wall,0,.20,0,7.03,.42,'y',new T.CylinderGeometry(1,1,1,48,1,true,Math.PI/2,Math.PI));
    block(scene,rib,0,.36,-6.98,2.39,.74,.1);
    for(const sign of [-1,1]){
      block(scene,rib,sign*2.38,.02,-.32,.64,.062,.205);
      block(scene,gold,sign*2.38,.057,-.31,.29,.02,.115);
      block(scene,amber,sign*2.38,.068,-.31,.22,.021,.078);
      for(let j=0;j<9;j++)block(scene,rib,sign*(1.58+.09*j),.008,.81,.036,.026,1.02);
    }
    // Low handrail behind the pier, anchored to the stationary catwalk.
    const rail=finish(0x344052,66,.08);
    const fence=(a,h)=>[Math.sin(a)*4.7,h,-Math.cos(a)*4.7];
    for(let i=-12;i<=12;i++){
      if(i%3===0)bar(scene,rail,fence(.122*i,.008),fence(.122*i,.89),.038);
      if(i<12)for(const h of [.28,.89])bar(scene,rail,fence(.122*i,h),fence(.122*(i+1),h),.034);
    }
    for(const r of [1.255,3.29])band(scene,r>2?rib:satin,0,.002,0,r,.014,'y');
    drum(scene,black,0,.022,0,1.13,.076);
    drum(scene,steel,0,.09,0,.98,.082);
    drum(scene,black,0,.149,0,.83,.045);
    band(scene,gold,0,.136,0,.823,.012,'y');
    circle(16,(c,s)=>drum(scene,silver,.913*c,.14,.913*s,.025,.023,'y',hex));
    drum(bearing,satin,0,.222,0,.782,.126);
    drum(bearing,dark,0,.284,0,.85,.056);
    block(bearing,dark,0,.314,0,1.87,.169,1.01);
    block(bearing,satin,0,.397,0,1.75,.05,.82);
    for(const s of [-1,1]){
      block(bearing,black,0,.338,s*.511,1.8,.072,.024);
      block(bearing,gold,0,.338,s*.524,1.48,.014,.012);
      for(const x of [-.58,.58])drum(bearing,silver,x,.43,s*.31,.036,.029,'y',hex);
    }
    circle(60,(c,s,i)=>{
      bar(bearing,i%5?steel:gold,[.785*c,.198,.785*s],[.785*c,i%5?.227:.26,.785*s],.007);
    });

    // Both cast fork arms carry a horizontal trunnion. The shaft center and
    // the tube group's origin coincide, so elevation never slides the hubs.
    const fork=new T.Shape();
    fork.moveTo(-.49,.32);fork.lineTo(-.32,.62);fork.lineTo(-.218,1.8);
    fork.absarc(0,1.8,.218,Math.PI,0,true);
    fork.lineTo(.32,.62);fork.lineTo(.49,.32);fork.lineTo(-.49,.32);
    const cut=new T.Path();
    cut.moveTo(-.118,.645);cut.lineTo(.118,.645);cut.lineTo(.072,1.29);
    cut.absarc(0,1.29,.072,0,Math.PI,false);cut.lineTo(-.118,.645);
    fork.holes.push(cut);
    const casting=new T.ExtrudeGeometry(fork,{depth:.166,bevelSize:.026,bevelThickness:.018,bevelSegments:2,curveSegments:12});
    casting.translate(0,0,-.083);casting.rotateY(Math.PI/2);
    for(const s of [-1,1]){
      put(bearing,casting,steel,[s*.808,0,0],[1,1,1]);
      bar(bearing,gold,[s*.915,.55,.273],[s*.915,1.56,.158],.018);
      drum(bearing,black,s*.806,1.8,0,.257,.252,'x');
      drum(bearing,silver,s*.95,1.8,0,.227,.057,'x');
      drum(bearing,dark,s*.997,1.8,0,.191,.055,'x');
      drum(bearing,gold,s*1.028,1.8,0,.129,.022,'x');
      drum(bearing,black,s*1.053,1.8,0,.094,.037,'x');
      circle(8,(c,t)=>drum(bearing,silver,s*1.035,1.8+.16*t,.16*c,.018,.024,'x',hex));
      drum(axis,satin,s*.634,0,0,.129,.25,'x');
      block(axis,steel,s*.566,-.09,.054,.105,.236,.90);
      bar(axis,amber,[s*.622,-.189,-.35],[s*.622,-.189,.48],.013);
    }
    // Braided power loom bolted to the fork, clear of the rotating tube.
    for(const s of [-1,1]){
      const path=new T.CatmullRomCurve3([[.92,1.62,.086],[1.03,1.52,.14],[1.006,1.17,.23],[1.056,.75,.35],[1.005,.48,.485],[.85,.36,.514]].map(([x,y,z])=>v(x*s,y,z)));
      put(bearing,new T.TubeGeometry(path,22,.029,8,false),black,[0,0,0],[1,1,1]);
      for(const t of [.09,.43,.84]){
        const p=path.getPoint(t),a=path.getTangent(t).multiplyScalar(.022);
        bar(bearing,satin,p.clone().sub(a).toArray(),p.clone().add(a).toArray(),.036);
      }
    }
    // An open truss, optical cell and support rings. The separate finder
    // has a parallel axis and its own coated lens and adjustment screws.
    const optical=(m,z,r,h)=>drum(axis,m,0,0,z,r,h,'z');
    optical(carbon,.145,.56,1.61);
    for(const z of [-.646,.872]){
      optical(steel,z,.591,.106);
      for(const s of [-1,1])band(axis,s===1?gold:black,0,0,z+s*.052,.587,.009);
    }
    optical(black,-.714,.55,.06);
    // A shallow, polished spherical cap reflects different strips of the
    // dome across its aperture. Lens curvature is illustrative, not a prescription.
    const cap=new T.SphereGeometry(3,64,12,0,tau,0,Math.asin(1/3));
    cap.translate(0,-Math.sqrt(8),0);
    const forward=new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2);
    put(axis,cap,glass,[0,0,-.746],[.494,.494,.494],forward);
    band(axis,steel,0,0,-.749,.50,.007);
    optical(dark,-.826,.133,.032);
    for(const z of [-1.34,-1.294]){
      band(axis,z===-1.34?steel:dark,0,0,z,.55,.032);
    }
    circle(6,(c,s)=>{
      bar(axis,satin,[.55*c,.55*s,-1.311],[.547*c,.547*s,-.66],.021);
      bar(axis,black,[.55*c,.55*s,-1.311],[.55*(.5*c-.866*s),.55*(.866*c+.5*s),-.66],.013);
      drum(axis,silver,.548*c,.548*s,-1.371,.023,.043,'z',hex);
    });
    circle(3,(c,s)=>bar(axis,dark,[.55*c,.55*s,-1.31],[0,0,-1.31],.014));
    optical(black,-1.284,.115,.146);optical(steel,-1.366,.106,.024);
    optical(black,.995,.55,.125);
    band(axis,amber,0,0,1.051,.548,.011);
    optical(satin,1.059,.473,.031);
    optical(black,1.083,.412,.038);
    circle(12,(c,s,i)=>{
      drum(axis,i%3?silver:gold,.495*c,.495*s,1.074,.024,.034,'z',hex);
      if(i%3===0)drum(axis,steel,.359*c,.359*s,1.123,.054,.081,'z');
    });
    // Focusing carriage, rack wheels, diagonal eyepiece and glass.
    optical(steel,1.127,.25,.096);
    optical(black,1.22,.207,.142);
    optical(gold,1.294,.191,.026);
    optical(satin,1.378,.16,.162);
    optical(black,1.486,.14,.103);
    block(axis,dark,0,.004,1.568,.22,.212,.214);
    drum(axis,silver,0,.029,1.329,.045,.556,'x');
    for(const s of [-1,1]){
      drum(axis,black,s*.23,.029,1.329,.115,.102,'x');
      drum(axis,gold,s*.289,.029,1.329,.103,.03,'x');
      circle(18,(c,t)=>drum(axis,steel,s*.23,.029+.117*c,1.329+.117*t,.007,.068,'x'));
    }
    drum(axis,steel,0,.143,1.568,.093,.098);
    drum(axis,black,0,.25,1.568,.111,.128);
    drum(axis,gold,0,.315,1.568,.114,.015);
    put(axis,cap,glass,[0,.323,1.568],[.086,.086,.086]);
    block(axis,satin,-.329,.138,1.087,.151,.18,.186);
    for(const z of [-.04,.51]){
      block(axis,steel,.23,.58,z,.125,.257,.082);
      drum(axis,dark,.23,.756,z,.137,.081,'z');
      drum(axis,gold,.23,.9,z,.023,.074,'y',hex);
    }
    drum(axis,steel,.23,.756,.193,.098,1.20,'z');
    drum(axis,black,.23,.756,-.385,.119,.202,'z');
    drum(axis,gold,.23,.756,-.491,.123,.021,'z');
    put(axis,cap,glass,[.23,.756,-.502],[.098,.098,.098],forward);
    drum(axis,black,.23,.756,.824,.092,.151,'z');

    scene.add(new T.HemisphereLight(0xd1e3ff,0x715340,.57));
    for(const [color,power,x,y,z] of [[0xeaf6ff,1.25,-4,7,1],[0xbddfff,3.16,1,5,-6],[0xffb061,1.37,3,-.55,.5]]){
      const lamp=new T.DirectionalLight(color,power);
      lamp.position.set(x,y,z);scene.add(lamp);
    }
    // The deck lights give the metal a localized warm response as it turns.
    for(const s of [-1,1]){
      const glow=new T.PointLight(0xffb272,1.62,3.45,2);
      glow.position.set(s*2.38,.18,-.31);scene.add(glow);
    }
    // Elliptical penumbra under the rotating assembly. Tilt shortens the
    // tube footprint. A single translucent plane avoids a shadow-map pass.
    const shade=texture(new T.CanvasTexture(card(128,(g,n)=>{
      pool(g,n*.5,n*.5,n*.49,n*.5,'0,3,9',.82);
    })));
    const shadowPlane=new T.PlaneGeometry(1,1);geometries.add(shadowPlane);
    const shadow=new T.Mesh(shadowPlane,material(new T.MeshBasicMaterial({
      map:shade,transparent:true,depthWrite:false
    })));
    shadow.rotation.x=-Math.PI/2;
    shadow.position.set(0,.003,.24);
    bearing.add(shadow);
    const instances=[];
    for(const {parent,shape,mat,matrices} of batches.values()){
      let mesh;
      if(matrices.length===1){
        mesh=new T.Mesh(shape,mat);mesh.matrixAutoUpdate=false;mesh.matrix.copy(matrices[0]);
      }else{
        mesh=new T.InstancedMesh(shape,mat,matrices.length);
        matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));
        mesh.instanceMatrix.needsUpdate=true;
        instances.push(mesh);
      }
      parent.add(mesh);
    }
    batches.clear();
    return {scene,bearing,axis,dome,shadow,dispose(){
      for(const collection of [instances,geometries,materials,textures])for(const obj of collection)obj.dispose();
      scene.clear();
    }};
  }

  function mount(element){
    const root=d.createElement('div');
    root.className='gt-model';
    root.innerHTML=`
      <style>
       .gt-model{color:#f3f8ff;min-width:0;width:100%}
       .gt-model [hidden]{display:none!important}
       .gt-optics{position:relative;aspect-ratio:16/9;overflow:hidden;background:#050e1d;border-radius:14px}
       .gt-optics canvas,.gt-optics img{position:absolute;inset:0;width:100%;height:100%;display:block}
       .gt-optics canvas{cursor:grab;touch-action:none}
       .gt-optics canvas:active{cursor:grabbing}
       .gt-optics canvas:focus-visible{outline:3px solid #8df8e4;outline-offset:-4px}
       .gt-optics:after{content:"";position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 30px #02081363}
       .gt-angles{font:600 .85rem/1.45 "Instrument Sans",sans-serif;font-variant-numeric:tabular-nums;text-align:center;color:#b6ebff;margin:.5rem 0}
       .gt-input,.gt-input span{display:flex;flex-wrap:wrap;gap:5px;align-items:center;justify-content:center}
       .gt-input button{font:600 1.18rem "Instrument Sans",sans-serif;min-width:44px;min-height:44px;padding:.3rem .5rem;line-height:1.15}
       .gt-input button[data-gt=aim]{font:600 .88rem "Instrument Sans",sans-serif;min-width:8.7rem;color:#071c24;background:#91f3dc;border-color:#96f9d9}
       .gt-input button:last-child[data-gt=home]{font-size:.93rem}
       .gt-caption{font-size:.9rem;line-height:1.42;margin:.5rem 0 0}
      </style>
      <div class="gt-optics">
        <img src="films/statistics/observatory.webp" alt="A telescope in a domed observatory. Its optical tube pivots between two arms on a circular base. A small sighting telescope rides above the tube.">
        <canvas hidden tabindex="0" role="group" aria-label="Point the telescope. Arrow keys turn or tilt. Plus and minus zoom. Home resets."></canvas>
      </div>
      <div class="gt-angles" role="status" hidden></div>
      <div class="gt-input" role="group" aria-label="Telescope controls" hidden><span></span><span></span></div>
      <p class="gt-caption">The tube tips between the arms. The fork turns on the round base.</p>`;
    element.append(root);
    const stage=root.querySelector('.gt-optics'),canvas=root.querySelector('canvas');
    const poster=root.querySelector('img'),caption=root.querySelector('.gt-caption');
    const readout=root.querySelector('.gt-angles'),buttons=root.querySelector('.gt-input');
    const off=[],touches=new Map();
    const listen=(target,type,fn,options)=>{
      target.addEventListener(type,fn,options);
      off.push(()=>target.removeEventListener(type,fn,options));
    };
    let renderer,model,camera,observer,dead=false,lost=false,frame=0,span=0;
    const initial={az:319,alt:23,zoom:1};
    let pose={...initial},move=null,targetIndex=0;
    const reduce=w.matchMedia?.('(prefers-reduced-motion: reduce)');
    const targets=[{az:27,alt:34},{az:334,alt:16}];
    function stopMove(){
      if(!move)return;
      move=null;control.aim.textContent='Align telescope';readout.setAttribute('aria-live','polite');
    }
    function aim(){
      if(move){stopMove();paint();return}
      const target=targets[targetIndex];
      if(reduce?.matches){
        Object.assign(pose,target);targetIndex=1-targetIndex;
      }else{
        move={az:pose.az,alt:pose.alt,start:performance.now(),target,
          arc:(target.az-pose.az+540)%360-180};
        control.aim.textContent='Stop alignment';
        readout.setAttribute('aria-live','off');
      }
      paint();
    }
    const control={};
    function still(){
      poster.hidden=false;canvas.hidden=readout.hidden=buttons.hidden=true;
      root.dataset.renderer='still';
      caption.textContent='Still view. The tube tips between the arms. The fork turns on the round base.';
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
      frame=0;
      if(dead||lost||!renderer||!model||!stage.clientWidth||!stage.clientHeight)return;
      if(move){
        const t=reduce?.matches?1:clamp((performance.now()-move.start)/4000,0,1);
        // Smooth acceleration and braking, taking the short way across north.
        const f=t*t*t*(10+t*(-15+6*t));
        pose.az=(move.az+f*move.arc+360)%360;
        pose.alt=move.alt+f*(move.target.alt-move.alt);
        if(t===1){Object.assign(pose,move.target);targetIndex=1-targetIndex;stopMove()}
      }
      const width=stage.clientWidth,height=stage.clientHeight;
      const budget=w.navigator.deviceMemory<=4||width<550?620000:1330000;
      const ratio=Math.min(Math.max(1.75,w.devicePixelRatio||1),2.5,Math.sqrt(budget/(width*height)));
      const pw=Math.max(1,Math.floor(width*ratio)),ph=Math.max(1,Math.floor(height*ratio));
      if(canvas.width!==pw||canvas.height!==ph)renderer.setSize(pw,ph,false);
      // Sight along local -Z. Bearing increases from the back wall to the right.
      model.dome.rotation.y=model.bearing.rotation.y=-pose.az*rad;
      model.axis.rotation.x=pose.alt*rad;
      model.shadow.scale.set(3.3,2.4+2.9*Math.cos(pose.alt*rad),1);
      camera.aspect=width/height;camera.zoom=pose.zoom;camera.updateProjectionMatrix();
      try{renderer.render(model.scene,camera)}catch{still();release();return}
      if(lost||renderer.getContext().isContextLost())return;
      poster.hidden=true;canvas.hidden=readout.hidden=buttons.hidden=false;
      if(root.dataset.renderer!=='webgl'){
        root.dataset.renderer='webgl';
        caption.textContent='Drag or use arrow keys to turn the base and tilt the tube. Pinch or press + and − to zoom.';
      }
      const label='Bearing '+Math.round(pose.az)%360+'° · Tilt '+Math.round(pose.alt)+'° · '+pose.zoom.toFixed(1)+'×';
      if(readout.textContent!==label)readout.textContent=label;
      if(move&&!d.hidden)paint();
      control.up.disabled=pose.alt>=52;
      control.down.disabled=pose.alt<=5;
      control.plus.disabled=pose.zoom>=2.4;
      control.minus.disabled=pose.zoom<=.8;
    }
    function paint(){
      if(!dead&&!lost&&!frame&&renderer)frame=w.requestAnimationFrame(draw);
    }
    function change(dx,dy,zoom){
      stopMove();
      pose.az=((pose.az+dx)%360+360)%360;
      pose.alt=clamp(pose.alt+dy,5,52);
      pose.zoom=clamp(zoom,.8,2.4);
      paint();
    }
    const actions={
      left:()=>change(-15,0,pose.zoom),right:()=>change(15,0,pose.zoom),
      down:()=>change(0,-5,pose.zoom),up:()=>change(0,5,pose.zoom),
      minus:()=>change(0,0,Math.round((pose.zoom-.2)*10)/10),
      plus:()=>change(0,0,Math.round((pose.zoom+.2)*10)/10),
      home:()=>{stopMove();targetIndex=0;pose={...initial};paint()},aim
    };
    const keys={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'up','-':'minus','_':'minus','=':'plus','+':'plus',Home:'home'};
    for(const [i,[name,text,label]] of [
      ['left','←','Turn left'],['right','→','Turn right'],['down','↓','Lower tube'],['up','↑','Raise tube'],
      ['minus','−','Zoom out'],['plus','+','Zoom in'],['home','Reset','Reset telescope'],['aim','Align telescope','Align telescope']
    ].entries()){
      const b=control[name]=d.createElement('button');
      b.type='button';b.dataset.gt=name;b.textContent=text;b.title=label;b.setAttribute('aria-label',label);
      if(name==='aim')b.removeAttribute('aria-label');
      buttons.children[i<4?0:1].append(b);
      listen(b,'click',actions[name]);
    }
    listen(canvas,'keydown',e=>{
      const key=keys[e.key];
      if(!key||e.ctrlKey||e.metaKey||e.altKey)return;
      e.preventDefault();e.stopPropagation();actions[key]();
    });
    const distance=()=>{
      const [a,b]=touches.values();
      return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;
    };
    listen(canvas,'pointerdown',e=>{
      if(e.button!==0||touches.size>=2)return;
      stopMove();canvas.setPointerCapture(e.pointerId);
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY});span=distance();
    });
    listen(canvas,'pointermove',e=>{
      const p=touches.get(e.pointerId);
      if(!p)return;
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
      const next=distance();
      if(next&&span)change(0,0,pose.zoom*next/span);
      else if(touches.size===1)change((e.clientX-p.x)*210/stage.clientWidth,(p.y-e.clientY)*65/stage.clientHeight,pose.zoom);
      span=next;
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])
      listen(canvas,event,e=>{touches.delete(e.pointerId);span=distance()});
    listen(canvas,'webglcontextlost',e=>{
      e.preventDefault();lost=true;stopMove();touches.clear();still();
      // Three installs per-object cleanup listeners for the current GL
      // allocation. Detach them before a restored context can reuse a mesh.
      model?.dispose();model=null;
    });
    listen(canvas,'webglcontextrestored',()=>{
      if(dead||!renderer)return;
      try{model=instrument(w.THREE);lost=false;paint()}
      catch{still();release()}
    });
    listen(d,'visibilitychange',()=>{if(!d.hidden)paint();else{stopMove();touches.clear()}});
    if(w.ResizeObserver){observer=new w.ResizeObserver(paint);observer.observe(stage)}
    else listen(w,'resize',paint);
    root.dataset.renderer='loading';
    (async()=>{
      try{
        const T=w.THREE||await w.MCModels?.needThree?.();
        if(dead)return;
        if(!T?.WebGLRenderer){still();return}
        const opts={alpha:false,antialias:true,powerPreference:'low-power'};
        const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
        if(!context){still();return}
        renderer=new T.WebGLRenderer({canvas,context,...opts});
        camera=new T.PerspectiveCamera(39.5,16/9,.1,28);
        camera.position.set(.64,2.05,5.61);camera.lookAt(0,1.39,0);
        model=instrument(T);
        paint();
      }catch{if(!dead){still();release()}}
    })();
    return function dispose(){
      if(dead)return;
      dead=true;stopMove();w.cancelAnimationFrame(frame);observer?.disconnect();
      for(const remove of off)remove();
      touches.clear();release();root.remove();
    };
  }
  w.GenesisTelescope={mount};
})(window,document);
