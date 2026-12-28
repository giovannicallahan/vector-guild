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
    const steel=finish(0x637386,62,.28),dark=finish(0x182332,35,.09),black=finish(0x080d15,39,.025);
    const satin=finish(0x35485e,24,.126),silver=finish(0xc1c9ce,70,.31);
    const gold=finish(0xbf854b,64,.168,{specular:0xffe0a0});
    const glass=finish(0x10254e,116,.51,{specular:0xa0cbff,emissive:0x020e20});
    const wall=material(new T.MeshLambertMaterial({color:0x172435,side:T.DoubleSide}));
    const rib=material(new T.MeshLambertMaterial({color:0x0b111c}));
    const light=color=>material(new T.MeshBasicMaterial({color}));
    const amber=light(0xffd38b),ice=light(0xb6edff);
    const weave=texture(new T.CanvasTexture(card(64,(g,n)=>{
      g.fillStyle='#243347';g.fillRect(0,0,n,n);
      for(let j=-4;j<n;j+=4)for(let i=-4;i<n;i+=4){
        const x=i+((j/4)%2)*2;
        g.fillStyle='#34475b';g.fillRect(x,j,2,3);
        g.fillStyle='#142437';g.fillRect(x+2,j+1,2,3);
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
    // The curved observatory wall has a real slit. Stars sit beyond it, with
    // their own sight line past the silver shutter guides and the instrument.
    for(const side of [-1,1]){
      const edge=.16,span=Math.PI/2-edge,theta=side<0?Math.PI+edge:Math.PI/2;
      const panels=surface(384,(g,n)=>{
        g.fillStyle='#080e18';g.fillRect(0,0,n,n);
        const start=side<0?0:n;
        pool(g,start,n*.34,n*.54,n*.94,'79,102,131',.53);
        pool(g,start,n*.8,n*.42,n*.44,'42,65,92',.55);
        brush(g,n,2600);
        for(let j=0;j<10;j++){
          g.fillStyle=j%2?'#d6e7ff07':'#00020e14';g.fillRect(n*j/10,0,n/10,n);
        }
      });
      put(scene,new T.CylinderGeometry(5.3,7.4,6,28,1,true,theta,span),panels,[0,3,0],[1,1,1]);
      for(const a of [edge,.45,.86,1.29]){
        const point=r=>[side*Math.sin(a)*r,6-(r-5.25)/.35,-Math.cos(a)*r];
        bar(scene,a===edge?steel:rib,point(7.35),point(5.25),a===edge?.063:.045);
      }
      bar(scene,ice,[side*1.155,0,-7.22],[side*.822,6,-5.16],.009);
      for(const y of [1,3.08]){
        const r=7.31-.35*y;
        put(scene,new T.CylinderGeometry(r,r,.062,24,1,true,theta,span),wall,[0,y,0],[1,1,1]);
      }
    }
    const slit=surface(192,(g,n)=>{
      g.fillStyle='#02050d';g.fillRect(0,0,n,n);
      pool(g,n*.63,n*.67,n*.57,n*.51,'52,84,131',.48);
      pool(g,n*.4,n*.48,n*.36,n*.45,'67,92,146',.26);
    });
    put(scene,new T.PlaneGeometry(5,9),slit,[0,3.5,-10],[1,1,1]);
    for(let k=0;k<2;k++){
      const dots=[];
      for(let i=0;i<(k?72:385);i++)dots.push((rng()-.5)*3, .36+rng()*6,-8.3-rng()*1.2);
      const points=new T.BufferGeometry();
      points.setAttribute('position',new T.Float32BufferAttribute(dots,3));
      geometries.add(points);
      scene.add(new T.Points(points,material(new T.PointsMaterial({color:k?0xd8eaff:0x7796ba,size:k?2.1:1,sizeAttenuation:false}))));
    }
    const deck=surface(768,(g,n)=>{
      g.fillStyle='#0d1420';g.fillRect(0,0,n,n);
      pool(g,n*.49,n*.39,n*.45,n*.31,'102,131,166',.8);
      pool(g,n*.62,n*.56,n*.30,n*.28,'47,64,88',.5);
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
      g.restore();brush(g,n,12500);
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

    scene.add(new T.HemisphereLight(0xc6dcff,0x6e5046,.83));
    for(const [color,power,x,y,z] of [[0xeaf6ff,2.32,-4,6,2],[0x90d2ff,3.1,1,4,-5],[0xffbb79,1.6,4,-.3,2]]){
      const lamp=new T.DirectionalLight(color,power);
      lamp.position.set(x,y,z);scene.add(lamp);
    }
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
    return {scene,bearing,axis,dispose(){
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
       .gt-angles{font:600 .85rem/1.45 system-ui;font-variant-numeric:tabular-nums;text-align:center;color:#b6ebff;margin:.5rem 0}
       .gt-input,.gt-input span{display:flex;flex-wrap:wrap;gap:5px;align-items:center;justify-content:center}
       .gt-input button{font:600 1.18rem system-ui;min-width:44px;min-height:44px;padding:.3rem .5rem;line-height:1.15}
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
    let pose={...initial};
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
      const width=stage.clientWidth,height=stage.clientHeight;
      const budget=w.navigator.deviceMemory<=4||width<550?620000:1330000;
      const ratio=Math.min(Math.max(1.75,w.devicePixelRatio||1),2.5,Math.sqrt(budget/(width*height)));
      const pw=Math.max(1,Math.floor(width*ratio)),ph=Math.max(1,Math.floor(height*ratio));
      if(canvas.width!==pw||canvas.height!==ph)renderer.setSize(pw,ph,false);
      // Sight along local -Z. Bearing increases from the back wall to the right.
      model.bearing.rotation.y=-pose.az*rad;
      model.axis.rotation.x=pose.alt*rad;
      camera.aspect=width/height;camera.zoom=pose.zoom;camera.updateProjectionMatrix();
      try{renderer.render(model.scene,camera)}catch{still();release();return}
      if(lost||renderer.getContext().isContextLost())return;
      poster.hidden=true;canvas.hidden=readout.hidden=buttons.hidden=false;
      if(root.dataset.renderer!=='webgl'){
        root.dataset.renderer='webgl';
        caption.textContent='Drag or use arrow keys to turn the base and tilt the tube. Pinch or press + and − to zoom.';
      }
      readout.textContent='Bearing '+Math.round(pose.az)%360+'° · Tilt '+Math.round(pose.alt)+'° · '+pose.zoom.toFixed(1)+'×';
      control.up.disabled=pose.alt>=52;
      control.down.disabled=pose.alt<=5;
      control.plus.disabled=pose.zoom>=2.4;
      control.minus.disabled=pose.zoom<=.8;
    }
    function paint(){
      if(!dead&&!lost&&!frame&&renderer)frame=w.requestAnimationFrame(draw);
    }
    function change(dx,dy,zoom){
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
      home:()=>{pose={...initial};paint()}
    };
    const keys={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'up','-':'minus','_':'minus','=':'plus','+':'plus',Home:'home'};
    for(const [i,[name,text,label]] of [
      ['left','←','Turn left'],['right','→','Turn right'],['down','↓','Lower tube'],['up','↑','Raise tube'],
      ['minus','−','Zoom out'],['plus','+','Zoom in'],['home','Reset','Reset telescope']
    ].entries()){
      const b=control[name]=d.createElement('button');
      b.type='button';b.dataset.gt=name;b.textContent=text;b.title=label;b.setAttribute('aria-label',label);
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
      canvas.setPointerCapture(e.pointerId);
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
      e.preventDefault();lost=true;touches.clear();still();
      // Three installs per-object cleanup listeners for the current GL
      // allocation. Detach them before a restored context can reuse a mesh.
      model?.dispose();model=null;
    });
    listen(canvas,'webglcontextrestored',()=>{
      if(dead||!renderer)return;
      try{model=instrument(w.THREE);lost=false;paint()}
      catch{still();release()}
    });
    listen(d,'visibilitychange',()=>{if(!d.hidden)paint();else touches.clear()});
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
        camera=new T.PerspectiveCamera(31.5,16/9,.1,24);
        camera.position.set(0,2.42,7);camera.lookAt(0,1.335,0);
        model=instrument(T);
        paint();
      }catch{if(!dead){still();release()}}
    })();
    return function dispose(){
      if(dead)return;
      dead=true;w.cancelAnimationFrame(frame);observer?.disconnect();
      for(const remove of off)remove();
      touches.clear();release();root.remove();
    };
  }
  w.GenesisTelescope={mount};
})(window,document);
