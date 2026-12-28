/* Six Genesis instrument views. The film and workshop share projection and
   the subject model. Each set() requests one shot, with no internal clock. */
(function(w,d){
  'use strict';
  const W=1200,H=675,tau=2*Math.PI,rad=Math.PI/180;
  const mint='#7affe0',amber='#ffc475',white='#e6f7ff',ice='#71cdff',red='#ff937f';
  const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
  const ease=(x,a,b)=>{const u=limit((x-a)/(b-a),0,1);return u*u*(3-2*u)};
  const seed=n=>()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296);
  const object=(sizeX,sizeY)=>{const c=d.createElement('canvas');c.width=sizeX;c.height=sizeY;return c};
  const point=(x,y,r,angle)=>[x+r*Math.cos(angle*rad),y-r*Math.sin(angle*rad)];

  function shot(id,lesson,params,reduce){
    const interactive=params.mode==='experiment',motion=!reduce&&params.motion!==false;
    const sec=limit(Number(params.time)||0,0,16),t=motion?sec:Math.min(3,Math.floor(sec/4))*4+3.92;
    const read=values=>lesson.experiment(values).model;
    const v=interactive?read(params.values||{}):null;
    const stage={interactive,t:interactive?0:t,motion};
    switch(id){
      case 'M02':{
        const turn=v?v.turn:t>=12?0:ease(t,4.15,6.95)*12;
        return {...stage,turn,beam:v?v.beam:2*turn,target:v?v.target:12};
      }
      case 'M03':{
        const m=v||read({stage:t>=4?1:0,liquid:0});
        const transfer=v?Number(m.markers===5):ease(t,4.1,7.49);
        const add=v&&m.stage===2&&m.liquid===0?1:0;
        return {...stage,...m,transfer,add,level:1-.5*transfer+.5*add};
      }
      case 'M04':return {...stage,...(v||read({scaleA:0,scaleB:0}))};
      case 'M05':{
        const m=v||read({pore:t<8?2:0});
        return {...stage,...m,openness:v?[0,.48,1][m.pore]:1-ease(t,8,9.32)};
      }
      case 'M07':return {...stage,...(v||read({policy:0}))};
      case 'M08':{
        const m=v||read({delay:t<4?0:1});
        const released=!!v||t<4;
        // The short-delay film pauses *before* the second addition.
        return {...stage,residual:m.residual,pulse:m.pulse,threshold:m.threshold,delay:m.delay,
          released,peak:released?m.peak:null,fired:released?m.fired:null};
      }
    }
  }

  function paint(g){
    function line(points,color,width=3,dash=[]){
      g.save();g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dash);
      g.lineCap=g.lineJoin='round';g.beginPath();for(const p of points)g.lineTo(...p);g.stroke();g.restore();
    }
    function text(s,x,y,color=white,size=38,align='center'){
      g.save();g.font='650 '+size+'px system-ui,sans-serif';g.textAlign=align;g.textBaseline='middle';
      g.lineWidth=7;g.strokeStyle='#061324e0';g.lineJoin='round';g.strokeText(s,x,y);g.fillStyle=color;g.fillText(s,x,y);g.restore();
    }
    function oval(x,y,a,b,color){
      g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill();
    }
    function glow(x,y,r,color){
      const p=g.createRadialGradient(x,y,0,x,y,r);
      p.addColorStop(0,color);p.addColorStop(1,color.slice(0,7)+'00');oval(x,y,r,r,p);
    }
    function box(x,y,width,height,fill,stroke='#8bdaf247',r=14){
      g.beginPath();
      if(g.roundRect)g.roundRect(x,y,width,height,r);else g.rect(x,y,width,height);
      g.fillStyle=fill;g.fill();g.lineWidth=2;g.strokeStyle=stroke;g.stroke();
    }
    function arrow(a,b,color,width=7,dash=[]){
      const f=Math.atan2(b[1]-a[1],b[0]-a[0]);
      line([a,b],color,width,dash);
      g.beginPath();g.moveTo(...b);
      for(const ang of [f+.46,f-.46])g.lineTo(b[0]-width*3.8*Math.cos(ang),b[1]-width*3.8*Math.sin(ang));
      g.fillStyle=color;g.fill();
    }
    return {line,text,oval,glow,box,arrow};
  }
  function background(id){
    const c=object(W,H),g=c.getContext('2d'),{line,glow,oval,box}=paint(g),random=seed(2074);
    const a=g.createLinearGradient(0,0,W,H);
    a.addColorStop(0,'#081322');a.addColorStop(.45,'#112641');a.addColorStop(1,'#050917');g.fillStyle=a;g.fillRect(0,0,W,H);
    if(id==='M02'||id==='M03'){
      glow(349,181,550,'#347e9238');glow(946,565,340,'#294b874d');
      for(let i=0;i<32;i++)line([[i*42,0],[i*42,H]],'#9ebcda10',1);
      for(let j=0;j<18;j++)line([[0,j*42],[W,j*42]],'#9ebcda10',1);
      for(let i=0;i<1300;i++)oval(random()*W,random()*H,.5+random(),1,'#d6f7ff10');
      for(const x of [29,W-29])for(const y of [27,H-27]){
        oval(x,y,10,10,'#060d1b');oval(x,y-1,8,8,'#364257');line([[x-3,y+3],[x+3,y-3]],'#162034',3);
      }
      if(id==='M03'){
        box(75,515,1050,39,'#14243a','#55637d',6);
        for(const x of [315,885])glow(x,490,260,'#02ade84a');
        for(const x of [95,145,195,1005,1055,1105])line([[x,533],[x+20,533]],'#091123',9);
      }
    }else if(id==='M04'||id==='M08'){
      glow(327,334,508,id==='M04'?'#144047':'#483265');glow(902,264,430,'#122344');
      for(let i=0;i<850;i++){
        const x=W*random(),y=H*random();
        if(i%19===0)glow(x,y,30+80*random(),i%2?'#59dbff0a':'#ce8bff10');
        oval(x,y,1.2,.98,'#80dcff39');
      }
      if(id==='M04'){
        line([[600,42],[600,633]],'#abd5e525',2);
        for(const x of [310,890]){
          oval(x,311,250,242,'#040b1885');
          for(let j=0;j<72;j++){
            const tick=5*j;
            line([point(x,311,237,tick),point(x,311,j%6?243:249,tick)],'#89ccdd5c',j%6?1.4:2.6);
          }
        }
      }
    }else if(id==='M05'){
      g.fillStyle='#0f3429';g.fillRect(0,0,W,H);
      // Epidermal mosaic. Irregular cell boundaries, chloroplast-free
      // surrounding pavement cells and a darkening field edge.
      const points=[];
      for(let j=0;j<9;j++){
        const row=[];
        for(let i=0;i<13;i++)row.push([i*116-73+70*random(),j*106-103+50*random()]);
        points.push(row);
      }
      for(let i=0;i<12;i++)for(let j=0;j<8;j++){
        const p=points[j][i],q=points[j+1][i+1];
        g.beginPath();
        for(const pt of [p,points[j][i+1],q,points[j+1][i]])g.lineTo(...pt);
        g.closePath();g.lineWidth=6;g.strokeStyle='#326651';g.stroke();
        g.fillStyle='hsl('+(145+27*random())+' 56% '+(11+5*random())+'%)';g.fill();
        glow((p[0]+q[0])/2,(p[1]+q[1])/2,69,'#5fa7644c');
      }
      for(let i=0;i<3900;i++)oval(W*random(),H*random(),2*random(),1.3,'#a3e9a92e');
      const shade=g.createRadialGradient(600,324,117,600,324,616);
      shade.addColorStop(0,'#01161113');shade.addColorStop(.9,'#03131cb9');g.fillStyle=shade;g.fillRect(0,0,W,H);
    }else{
      for(let i=0;i<850;i++)oval(W*random(),H*random(),1.25,1,'#adc8ff65');
      glow(883,282,334,'#3752705d');
    }
    return c;
  }

  function build(T,id,plate){
    const scene=new T.Scene(),camera=new T.OrthographicCamera(0,W,H,0,1,2200);
    camera.position.z=1100;
    const resources=new Set(),keep=o=>{resources.add(o);return o};
    const texture=c=>{const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;return t};
    scene.background=texture(plate);
    const light=new T.DirectionalLight(0xffdeba,1.95),rim=new T.DirectionalLight(0x73dfff,1.8);
    light.position.set(-3,5,5);rim.position.set(4,-1,-2);
    scene.add(light,rim,new T.HemisphereLight(0xd8f7ff,0x665685,1.51));
    const random=seed(78);
    function group(parent,x=0,y=0,z=0){
      const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o;
    }
    const v=(...x)=>new T.Vector3(...x);
    const phong=(color,shine=32,extra={})=>keep(new T.MeshPhongMaterial({color,shininess:shine,specular:0x667f91,...extra}));
    const unlit=color=>keep(new T.MeshBasicMaterial({color}));
    function mesh(parent,shape,material,x=0,y=0,z=0){
      const o=new T.Mesh(keep(shape),material);parent.add(o);o.position.set(x,y,z);return o;
    }
    const sphere=keep(new T.SphereGeometry(1,44,26)),box=keep(new T.BoxGeometry());
    const steel=phong(0x718ca8,86),bronze=phong(0xd69559,61),black=phong(0x0d1e32),lamp=unlit(0x8ef8fb);
    function prism(parent,x,y,z,a,b,c,material){
      const o=mesh(parent,box,material,x,y,z);o.scale.set(a,b,c);return o;
    }
    function egg(parent,x,y,z,a,b,c,material){
      const o=mesh(parent,sphere,material,x,y,z);o.scale.set(a,b,c);return o;
    }
    function rimAt(parent,x,y,z,r,thickness,material){
      return mesh(parent,new T.TorusGeometry(r,thickness,8,80),material,x,y,z);
    }
    function path(parent,coords,width,material){
      const curve=new T.CatmullRomCurve3(coords.map(a=>v(...a)));
      mesh(parent,new T.TubeGeometry(curve,28,width,7,false),material);return curve;
    }
    function batch(parent,shape,material,list){
      const swarm=keep(new T.InstancedMesh(keep(shape),material,list.length));parent.add(swarm);
      list.forEach(([x,y,z,a,b,c,angle,hue],i)=>{
        const m=new T.Matrix4().compose(v(x,y,z),new T.Quaternion().setFromAxisAngle(v(0,0,1),angle),v(a,b,c));
        swarm.setMatrixAt(i,m);if(hue)swarm.setColorAt(i,new T.Color(hue));
      });
      return swarm;
    }
    function optic(){
      const head=group(scene,552,H-469);
      for(const [r,z,m] of [[103,0,black],[90,14,steel],[78,28,black],[53,41,bronze],[39,53,steel]])
        mesh(scene,new T.CylinderGeometry(r,r,14,80),m,552,H-469,z).rotation.x=Math.PI/2;
      for(const [y,w,h,m] of [[-33,417,56,black],[-47,410,14,steel],[-21,404,17,bronze],[-7,443,15,steel],[-2,443,5,lamp]])
        prism(head,0,y,96,w,h,48,m);
      for(const side of [-1,1])for(let j=0;j<5;j++)
        egg(head,side*(60+j*31),-35,127,6,6,4,j===0?bronze:steel);
      const emitter=group(scene,...point(552,H-469,456,-135),0);
      emitter.rotation.z=-45*rad;
      for(const [x,a,b,m] of [[-43,102,58,black],[-74,18,71,steel],[-46,12,61,bronze],[-7,19,66,steel],[5,7,57,lamp]])
        prism(emitter,x,0,0,a,b,40,m);
      const target=point(552,469,510,33);
      const holder=group(scene,target[0],H-target[1],0);
      holder.rotation.z=33*rad;
      for(const [x,width,h,m] of [[34,64,99,black],[55,25,111,steel],[16,19,107,bronze],[0,12,81,lamp]])
        prism(holder,x,0,13,width,h,46,m);
      return s=>{head.rotation.z=-s.turn*rad};
    }
    function tanks(){
      const glass=phong(0x8cd6df,72,{transparent:true,opacity:.085,depthWrite:false});
      const fluid=phong(0x0677c3,65,{transparent:true,opacity:.83,depthWrite:false});
      const pale=phong(0x46cafa,60,{transparent:true,opacity:.62,depthWrite:false});
      const bases=[];
      for(const x of [315,885]){
        const tank=group(scene,x,H-507);
        prism(tank,0,166,-42,343,342,15,glass);
        for(const side of [-1,1]){
          prism(tank,side*164,170,0,14,338,91,glass);
          prism(tank,side*171,170,44,6,337,6,steel);
          prism(tank,side*162,169,50,3,317,3,lamp);
          for(const y of [13,331])prism(tank,side*171,y,42,24,37,20,bronze);
        }
        for(const [y,h,m] of [[-5,19,black],[6,10,steel],[342,16,steel],[353,7,black]])
          prism(tank,0,y,0,360,h,95,m);
        const fill=prism(tank,0,160,0,317,312,76,fluid);
        const surface=prism(tank,0,321,0,318,5,83,lamp);
        bases.push({fill,surface});
      }
      for(const [y,h,m] of [[202,33,black],[202,21,steel],[202,10,glass]])prism(scene,600,y,-64,218,h,12,m);
      for(const x of [526,674])prism(scene,x,202,0,18,44,28,bronze);
      rimAt(scene,600,202,9,32,7,steel);egg(scene,600,202,7,29,29,15,black);
      return s=>{
        for(const [j,o] of bases.entries()){
          const k=j?s.transfer*.5:s.level,h=312*k;
          o.fill.visible=o.surface.visible=k>.001;
          o.fill.material=!j&&s.add?pale:fluid;
          o.fill.scale.y=h;o.fill.position.y=11+h/2;o.surface.position.y=11+h;
        }
      };
    }
    function cells(){
      const textureMap=object(256,256),g=textureMap.getContext('2d');
      g.fillStyle='#abc3cc';g.fillRect(0,0,256,256);
      for(let i=0;i<14500;i++){
        g.fillStyle=random()>.5?'#21415e50':'#dcf8ffa0';g.fillRect(255*random(),255*random(),random()*1.4,1.24);
      }
      const small=new T.SphereGeometry(1,12,8),organelle=phong(0xffffff,41);
      const map=texture(textureMap);
      const roots=[310,890].map((x,k)=>{
        const cell=group(scene,x,H-311);
        const shell=keep(new T.ShaderMaterial({
          transparent:true,depthWrite:false,
          uniforms:{hue:{value:new T.Color(k?0x539bde:0x23ddc5)}},
          vertexShader:`varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
          fragmentShader:`uniform vec3 hue;varying vec3 n;
            void main(){float f=pow(1.-abs(normalize(n).z),2.);
            gl_FragColor=vec4(hue+vec3(.56,.7,.8)*f,.13+.87*f);}`
        }));
        const glass=egg(cell,0,0,1,100,87,66,shell);glass.renderOrder=2;
        egg(cell,0,0,-42,98,85,45,phong(k?0x284681:0x097475,32,{map}));
        const nucleus=phong(k?0xc98ddc:0x8778d8,41,{map});
        egg(cell,-15,7,9,37,33,23,nucleus);
        egg(cell,-27,13,25,14,11,9,phong(0x51448b));
        const dots=[];
        for(let j=0;j<320;j++){
          const a=tau*random(),r=95*Math.sqrt(random()),x=r*Math.cos(a),y=.86*r*Math.sin(a);
          if((x+15)**2+(y-7)**2<1500)continue;
          const h=.44+random()**3*2.9;
          dots.push([x,y,4+random()*8,h,h*.75,h,random()*tau,j%8?0x8ac4bf:0xe4c077]);
        }
        batch(cell,small,organelle,dots);
        for(let j=0;j<8;j++){
          const a=j*tau/8+.17*k,r=60+random()*12,xx=r*Math.cos(a),yy=.85*r*Math.sin(a);
          const mitochondrion=group(cell,xx,yy,13);mitochondrion.rotation.z=a+tau/4;
          egg(mitochondrion,0,0,0,14,5.8,4.1,bronze);
          path(mitochondrion,[[-10,0,4],[-7,2,4],[-3,-2,4],[0,2,4],[3,-2,4],[7,2,4],[10,0,4]],.78,lamp);
        }
        return cell;
      });
      return s=>roots.forEach((r,i)=>r.scale.setScalar((i?s.cellB:s.cellA)*.0108));
    }
    function stoma(){
      const green=phong(0x90ad3e,27,{side:T.DoubleSide}),soft=phong(0xc9e473,10);
      const chloro=phong(0xffffff,42),small=new T.SphereGeometry(1,12,9);
      egg(scene,600,337,0,179,221,22,phong(0x061c18));
      const guards=[-1,1].map(sign=>{
        // Curved guard cells bow apart at the middle while the ends stay
        // joined. The same longitudinal samples also carry their organelles.
        const groupRoot=group(scene,600,337,24);
        const segments=40,sides=24,p=[],index=[],fields=[];
        for(let j=0;j<=segments;j++){
          const q=j/segments,v=2*q-1,span=Math.sqrt(Math.max(0,1-v*v));
          for(let i=0;i<=sides;i++){
            const a=i*tau/sides;
            p.push(sign*(.7+65*span*(1+Math.cos(a))),v*213,51*Math.sin(a)*span);
            if(j<segments&&i<sides){
              const k=j*(sides+1)+i;index.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1);
            }
          }
        }
        const surface=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(p,3);
        surface.setAttribute('position',pos);surface.setIndex(index);
        mesh(groupRoot,surface,green);
        for(let j=0;j<53;j++){
          const y=random()*369-184,x=random()*1.18-.59;
          const s=Math.sqrt(1-(y/213)**2);
          fields.push([sign*(.7+65*s*(1+x)),y,s*52*Math.sqrt(1-x*x),4+6*random(),4+3*random(),4,tau*random(),
            j%4===0?0x47873d:0x25723b]);
        }
        const embedded=batch(groupRoot,small,chloro,fields);
        const nucleus=egg(groupRoot,0,31,46,22,27,13,soft);
        return k=>{
          const lx=y=>sign*58*k*(1-(y/213)**2);
          for(let n=0;n<pos.count;n++)pos.setX(n,p[n*3]+lx(p[n*3+1]));
          pos.needsUpdate=true;surface.computeVertexNormals();surface.computeBoundingSphere();
          for(let i=0;i<fields.length;i++){
            const [x,y,z,a,b,c,angle]=fields[i];
            embedded.setMatrixAt(i,new T.Matrix4().compose(v(x+lx(y),y,z),new T.Quaternion().setFromAxisAngle(v(0,0,1),angle),v(a,b,c)));
          }
          embedded.instanceMatrix.needsUpdate=true;embedded.computeBoundingSphere();nucleus.position.x=sign*64+lx(31);
        };
      });
      let previous=-1;
      return s=>{if(previous!==s.openness){for(const apply of guards)apply(s.openness);previous=s.openness}};
    }
    function neurons(){
      const branching=phong(0x8981bb,40),myelin=phong(0x5e9fb4,54);
      egg(scene,252,339,26,80,63,51,branching);
      egg(scene,244,343,63,41,36,29,phong(0x564184,41));
      egg(scene,232,349,92,14,12,8,phong(0x9a71ca));
      const paths=[];
      for(let i=0;i<8;i++){
        const a=(i+.67)*tau/8,c=Math.cos(a),s=Math.sin(a);
        const origin=[252+52*c,339+31*s,6],middle=[252+123*c,339+101*s,-8+26*random()];
        const tip=[252+184*c,339+194*s,23*random()];
        const trunk=path(scene,[origin,[middle[0]-12,middle[1]-21,6],middle,[tip[0]+21,tip[1]-13,18],tip],11,branching);
        paths.push(trunk);
        for(const sign of [-1,1]){
          const next=[tip[0]-sign*66*s+22*c,tip[1]+sign*44*c+28*s,10];
          const split=[middle[0]-sign*49*s,middle[1]+sign*42*c,4];
          path(scene,[middle,split,[next[0]-4,next[1]+18,0],next],4.1,branching);
          egg(scene,...next,8,8,7,myelin);
        }
      }
      path(scene,[[303,334,13],[360,307,41],[436,357,31],[490,345,18]],11,branching);
      for(let j=0;j<4;j++)egg(scene,361+j*40,318+j*10,35,21,15,14,myelin);
      const a=egg(scene,0,0,67,10,10,10,lamp),b=egg(scene,0,0,67,10,10,10,unlit(0xffc880));
      return s=>{
        const t=s.t,delayed=s.interactive?1:t<4?ease(t,2.08,3.52):.1;
        for(const [o,index,progress] of [[a,2,s.interactive?1:ease(t,0,1.25)],[b,4,delayed]]){
          const p=paths[index].getPoint(1-progress);
          o.position.set(p.x,p.y,93);o.scale.setScalar(9+6*progress);
        }
      };
    }
    const update=({M02:optic,M03:tanks,M04:cells,M05:stoma,M08:neurons})[id]();
    return {scene,camera,update,dispose(){for(const o of resources)o.dispose();resources.clear()}};
  }

  // Foreground, units and the equivalent still diagrams share the same
  // logical canvas, separate from WebGL shading and physically lit geometry.
  function mirror(g,s,fallback){
    const {line,text,glow,oval,arrow}=paint(g),x=552,y=469;
    const normal=90-s.turn,out=45-s.beam;
    const source=point(x,y,456,135),target=point(x,y,510,45-s.target);
    if(fallback){
      oval(x,y,90,90,'#486782');oval(x,y,71,71,'#172941');
      line([point(x,y,-212,-s.turn),point(x,y,212,-s.turn)],white,19);
      oval(...source,36,36,ice);oval(...target,38,38,'#3e8691');
    }
    function arc(r,a,b,c){
      const points=[];for(let i=0;i<=48;i++)points.push(point(x,y,r,a+(b-a)*i/48));
      line(points,c,5);
    }
    for(const a of [45,21]){
      if(s.t>=12||s.interactive)line([[x,y],point(x,y,493,a)],'#97c3dc70',3,[8,11]);
    }
    line([[x,y],target],'#9dffd586',3,[11,10]);
    line([[x,y],point(x,y,370,normal)],white,3.5,[12,13]);
    for(const angle of [135,out]){
      const end=point(x,y,angle===135?456:510,angle);
      const color=angle===135?ice:amber;
      line([[x,y],end],color+'23',20);line([[x,y],end],color,6);line([[x,y],end],white,1.9);
      const d=angle===135?-1:1;
      arrow(point(x,y,278-19*d,angle),point(x,y,278+19*d,angle),color,6);
      glow(...end,59,color+'96');oval(...end,7,7,white);
    }
    arc(95,normal,135,ice);arc(95,out,normal,amber);
    if(!s.interactive&&s.t<4)arc(419,33,45,mint);
    glow(x,y,70,'#ffdd856b');oval(x,y,9,9,white);
    text('Light source',259,44,ice);text('Relay',1032,78,mint);
    text('Normal',point(x,y,365,normal)[0],63,white,34);
    if(s.interactive||s.t>=7&&s.t<12){
      text('Mirror  '+Math.round(s.turn)+'°',40,612,white,39,'left');
      text('Beam  '+Math.round(s.beam)+'°',1160,612,amber,39,'right');
    }else text('Target  12° clockwise',600,613,mint,40);
  }
  function liquid(g,s,fallback){
    const {line,text,glow,oval,box,arrow}=paint(g);
    const heights=[s.level,s.transfer/2],half=s.transfer===1;
    const shifting=s.transfer>0&&!half;
    for(const [i,x] of [315,885].entries()){
      const top=496-312*heights[i];
      if(fallback){
        box(x-172,154,344,353,'#092942','#8cb9cb',9);
        if(heights[i])box(x-157,top,314,496-top,s.add&&!i?'#197ba9':'#074aa6','#86faff',2);
      }
      for(let j=0;j<=10;j++){
        const y=496-j*31.2,big=j%5===0;
        line([[x-154,y],[x-(big?113:137),y]],big?white:'#bcd9f2a3',big?4:2);
      }
      if(heights[i]){line([[x-154,top],[x+154,top]],mint,4);glow(x,top,109,'#a3edff41')}
      line([[x-93,169],[x-93,494]],'#f4fcff22',16);
      line([[x+131,169],[x+131,494]],'#f4fcff24',6);
    }
    if(fallback)line([[491,473],[710,473]],'#83a2b9',23);
    if(shifting)arrow([523,473],[680,473],ice,6);
    const dots=[[-81,-39],[92,-33],[4,-1],[-49,39],[72,36]];
    function marker(x,y){
      glow(x,y,25,'#affeff98');oval(x,y,14,14,'#032953');oval(x,y,10.7,10.7,'#a9fdff');
      oval(x-2.6,y-3.4,4.2,4.2,'#ffffff');
    }
    for(const [i,[dx,dy]] of dots.entries()){
      marker(315+dx,418-78*s.add+dy*(1+s.add));
      const q=ease(s.transfer,i*.117,i*.117+.531);
      let x=315+dx,y=262+dy;
      if(q<.38){
        const p=q/.38;x+=(478-x)*p;y+=(473-y)*p;
        y=Math.max(y,496-312*heights[0]+17);
      }else if(q<.62){
        x=478+(q-.38)/.24*244;y=473;
      }else{
        const p=(q-.62)/.38;x=722+(163+dx)*p;y=473+(dy-55)*p;
        y=Math.max(y,496-312*heights[1]+17);
      }
      marker(x,y);
    }
    text('Display tank',315,67,white,42);text('Side chamber',885,67,white,42);
    if(!shifting){
      text((100*s.level)+' mL',315,607,ice,43);
      text((50*s.transfer)+' mL',885,607,ice,43);
    }else text('Moving solution',600,605,ice,40);
    if(!s.interactive&&s.t>=12){
      text('Water?',597,220,white,34);arrow([605,249],[494,190],ice,6,[13,9]);
    }else if(s.interactive&&s.stage===2){
      text('Added',600,225,white,34);
      text(s.add?'Water':'Mixture',600,271,mint,35);
    }else if(half&&(s.interactive||s.t>=8)){
      text('Equal',600,229,white,35);text('amounts',600,270,mint,35);
    }
  }
  function microscope(g,s,fallback){
    const {text,oval,glow,line}=paint(g);
    for(const [j,[cell,bar]] of [[s.cellA,s.barA],[s.cellB,s.barB]].entries()){
      const x=j?890:310,width=2.16*cell,length=2.16*bar,ratio=cell/bar;
      const tone=j?'#b7d9ff':mint;
      text(j?'Cell B':'Cell A',x,47,tone,40);
      if(fallback){
        oval(x,311,width*.5,width*.435,j?'#3f69ad':'#119379');
        glow(x,311,width*.4,j?'#597fb9':'#0edaab');oval(x-width*.06,311,width*.16,width*.14,'#9974d5');
        for(let k=0;k<13;k++)oval(...point(x,311,width*.33,k*360/13),width*.036,width*.025,'#fbba85');
      }
      if(!s.interactive&&s.t<4)continue;
      const n=s.interactive?1:s.t<8?1:Math.min(ratio,1+Math.floor(ease(s.t,8.1,11.76)*ratio));
      const left=n===1?x-length/2:x-width/2;
      const y=520;
      for(let i=0;i<n;i++){
        const a=left+i*length,b=a+length,color=i%2?amber:tone;
        line([[a,y-14],[a,y+14]],color,4);line([[a,y],[b,y]],color,8);line([[b,y-14],[b,y+14]],color,4);
      }
      if(n>1||s.interactive)for(const d of [-1,1]){
        const end=x+d*width/2;line([[end,311],[end,529]],'#bcdeff93',2,[7,9]);
      }
      text('10 µm'+(n>1?' each':''),x,600,tone,40);
    }
  }
  function leaf(g,s,fallback){
    const {line,text,oval,glow,arrow}=paint(g);
    if(fallback){
      oval(600,338,184,220,'#061c1e');
      for(const dir of [-1,1]){
        const x=600+dir*(64+s.openness*57);
        oval(x,338,65,213,'#92b84f');glow(x,338,118,'#ade55884');
        for(let i=0;i<31;i++){
          const u=i*2.41;oval(x+37*Math.cos(u),341+142*Math.sin(2*u),9,6,'#328956');
        }
      }
    }
    const early=!s.interactive&&s.t<4;
    if(early){
      // A leaf with a sampled region, linked to the magnified pore.
      g.save();g.translate(205,344);g.rotate(-.4);
      g.beginPath();g.moveTo(0,180);g.bezierCurveTo(-133,112,-171,-93,0,-201);
      g.bezierCurveTo(123,-56,160,95,0,180);
      const lg=g.createLinearGradient(-89,0,101,0);lg.addColorStop(0,'#345e30');lg.addColorStop(.46,'#82b748');lg.addColorStop(1,'#325e38');
      g.fillStyle=lg;g.fill();g.clip();
      for(const dx of [-1,1])for(let j=0;j<15;j++){
        const y=-150+26*j;
        line([[0,y],[66*dx,y-50],[119*dx,y-119]],'#c4e9919b',2.7);
        for(let i=0;i<8;i++)line([[i*8*dx,y-i*6],[i*9*dx,y-25-i*6]],'#d2f8a941',1.2);
      }
      line([[0,-201],[0,218]],'#d1eb87',6);g.restore();
      g.beginPath();g.arc(228,343,37,0,tau);g.strokeStyle=white;g.lineWidth=4;g.stroke();
      for(const j of [-1,1])line([[259,343+j*24],[465,338+j*168]],'#ceffdcbd',2,[8,8]);
      text('Leaf surface',194,80,white,39);text('Guard cells',963,145,mint,40);
      line([[918,177],[772,286]],mint,3);text('Pore',928,433,white,40);
      line([[889,431],[612,348]],white,3);
      return;
    }
    const closing=!s.interactive&&s.t>=8&&s.t<9.32,showGoals=!s.interactive&&s.t>=12;
    text('CO₂ in',200,123,amber,49);text('Water vapor out',990,123,ice,39);
    if(s.openness>.08){
      arrow([276,221],[582,302],amber,9,[23,12]);
      arrow([621,380],[945,256],ice,9);
      if(s.motion&&!s.interactive){
        const u=s.t%1;
        glow(276+u*306,221+u*81,27,'#ffc475ac');glow(621+u*324,380-u*124,27,'#75ebffba');
      }
    }else{
      line([[281,218],[435,273]],'#ffca745c',6,[17,14]);
      line([[438,244],[424,290]],amber,7);
      // Residual water loss in the closed record is represented away from
      // the shut pore. Nothing is shown traveling through the sealed opening.
      arrow([867,369],[969,250],ice,5);
    }
    if(!closing){
      text(showGoals?'At least 3':s.carbon+' units',204,493,amber,46);
      text(showGoals?'At most 4':s.water+(s.water===1?' unit':' units'),995,493,ice,46);
      text(showGoals?'One interval':['Closed','Partly open','Wide open'][s.pore],600,610,white,40);
    }
  }

  // M07 is an image classifier. Its fixed 10 × 10 validation mosaic is
  // composed as a sharp 2D plate so that each reviewed frame can be counted.
  const ranking=[46,17,62,84,2,32,75,28,39,94];
  function comet(g,x,y,size){
    const {oval,glow}=paint(g);
    g.save();g.translate(x,y);g.rotate(-.46);g.scale(size,size);
    const trail=g.createLinearGradient(0,0,232,0);
    trail.addColorStop(0,'#c5ffed');trail.addColorStop(.31,'#82ebf98a');trail.addColorStop(1,'#58a6ff00');
    g.fillStyle=trail;
    for(let i=0;i<18;i++){
      const end=(i-9)*6;
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(88,end*.34,236,end);
      g.quadraticCurveTo(85,end*.15,0,2);g.fill();
    }
    glow(0,0,69,'#36efc897');glow(-3,1,26,'#c8fff6');oval(-4,0,8,7,'#ffffff');
    g.restore();
  }
  function survey(g,s){
    const {line,text,box,oval,glow}=paint(g),r=seed(847);
    const n=s.interactive?100:Math.floor(100*ease(s.t,0,2.9));
    const status=s.hits?mint:red;
    for(let i=0;i<100;i++){
      const x=47+(i%10)*56,y=61+Math.floor(i/10)*56;
      const flagged=ranking.slice(0,s.alerts).includes(i),has=i===46;
      const c=i>=n?'#526577':has?status:flagged?amber:'#70dcb0';
      box(x,y,49,49,'#0b1733',c,5);
      for(let j=0;j<10;j++)oval(x+4+41*r(),y+4+41*r(),.8+r(),1.1,'#c1d9ffac');
      if(has)comet(g,x+13,y+32,.144);
      if(i>=n)continue;
      if(flagged){
        line([[x+8,y+8],[x+39,y+8],[x+39,y+39],[x+8,y+39],[x+8,y+8]],c,3.4);
        if(!has)line([[x+9,y+40],[x+39,y+9]],c,3);
      }else if(!has)line([[x+14,y+24],[x+22,y+32],[x+35,y+15]],c,3.1);
      else{
        line([[x+10,y+8],[x+39,y+42]],c,4);line([[x+10,y+42],[x+39,y+8]],c,4);
      }
    }
    if(!s.interactive&&s.t<4){
      text('99 correct',890,268,mint,64);text('100 skies',890,384,white,49);
      return;
    }
    const x=885,y=288;
    const color=s.hits?mint:red;
    text(s.hits?'Comet found':'Missed comet',x,78,color,45);
    box(668,147,455,277,'#061329',color,21);
    for(let i=0;i<200;i++){
      const u=682+r()*425,v=161+245*r(),b=r();
      if(b>.95)glow(u,v,11,'#699aff9c');oval(u,v,.8+1.3*b,1.3,'#c3dcffb5');
    }
    comet(g,x-66,y+29,1.11);
    line([[432,310],[639,310],[662,301]],color,2.4,[6,10]);
    if(s.interactive){
      text(s.alerts+' reviews',x,503,ice,43);
      text(s.falseAlarms+' false alarms',x,586,amber,36);
    }else if(s.t<12){
      text('Labeled empty',x,513,white,44);text('0 alerts',x,589,red,38);
    }else text('Review limit  5',x,533,amber,43);
  }

  function signals(g,s,fallback){
    const {text,line,oval,glow,box,arrow}=paint(g);
    if(fallback){
      for(let i=0;i<10;i++){
        const a=36*i,m=point(249,334,106,a),b=point(249,334,215,a-12);
        line([[249,334],m,b],'#8c8ed8',17);
        line([m,point(249,334,196,a+15)],'#8375b1',8);
      }
      oval(249,334,85,62,'#867abc');oval(239,331,39,31,'#4c4886');
    }
    const x0=550,x1=1135,first=640,base=535,unit=43;
    const threshold=base-s.threshold*unit;
    const progress=s.interactive?1:ease(s.t,0,3.52);
    const short=s.interactive||s.t<4?1:ease(s.t,4.1,7.4);
    const residual=short===1?s.residual:1+2*short;
    const second=first+(4-residual)*126;
    const showSecond=s.released&&progress>=1;
    text('Two inputs',216,65,white,43);text('Combined rise',844,69,white,42);
    box(515,122,651,484,'#050e1fa8','#8ddaff4d',17);
    for(let j=0;j<=8;j++)line([[x0,base-j*unit],[x1,base-j*unit]],'#97dfec1d',2);
    line([[x0,base],[x1,base]],'#7194b9',3);
    line([[x0,threshold],[x1,threshold]],red,4,[16,10]);
    text('Threshold 7',1130,198,red,36,'right');
    const start=[first,base-s.pulse*unit];
    const stop=[second,base-residual*unit];
    const trace=[[x0,base],[first,base]];
    if(progress>.25)trace.push(start);
    if(progress>.25){
      const v=ease(progress,.25,1);
      trace.push([first+(second-first)*v,start[1]+(stop[1]-start[1])*v]);
    }
    line(trace,ice,7);
    if(progress>.25){oval(...start,8,8,white);text('+4',first-43,start[1]-39,ice,37)}
    if(s.interactive||s.t>=4){
      line([[second,base],stop],mint,4,[7,7]);oval(...stop,8,8,mint);
      if(s.interactive||s.t>=7.5)text('Remaining  '+s.residual,846,570,mint,36);
    }
    if(showSecond){
      const peak=base-s.peak*unit;
      line([stop,[second,peak]],amber,8);oval(second,peak,9,9,white);
      text('+4',second+46,(peak+stop[1])*.5,amber,34);
      if(s.fired)glow(second,peak,48,'#ffd45dbb');
    }else if(!s.interactive&&s.t>=4){
      arrow([second,160],[second,189],amber,5);
      text('Next',second-15,146,amber,32);
    }
    text(['Long delay','Short delay','Same time'][s.delay],240,607,mint,39);
  }

  const renderers={M02:mirror,M03:liquid,M04:microscope,M05:leaf,M07:survey,M08:signals};
  function mount(host,id){
    const lesson=w.FieldLessons[id],draw=renderers[id];
    const root=d.createElement('div'),bg=background(id),gl=object(1,1),art=object(1,1);
    const g=art.getContext('2d'),reduce=w.matchMedia?.('(prefers-reduced-motion: reduce)');
    root.className='genesis-laboratory';
    root.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden';
    root.setAttribute('role','img');
    root.setAttribute('aria-label',({
      M02:'A mirror, its normal and a fixed receiver.',M03:'A display tank and a side chamber with individual dye markers.',
      M04:'Two cell models with separate image scales.',M05:'Guard cells around a pore on a leaf surface.',
      M07:'A ten by ten mosaic of labeled telescope images.',M08:'A neuron beside its time trace and a threshold.'
    })[id]);
    for(const c of [gl,art]){c.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%';root.append(c)}
    host.prepend(root);
    const off=[];let renderer,view,dead=false,last={},key='',observer;
    function on(target,event,fn){
      if(!target?.addEventListener)return;
      target.addEventListener(event,fn);off.push(()=>target.removeEventListener(event,fn));
    }
    function release(){
      view?.dispose();view=null;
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
      const factor=Math.min(Math.max(w.devicePixelRatio||1,x<540?2:1),2.5,2048/Math.max(x,y),Math.sqrt((x<600?740000:1390000)/(x*y)));
      const width=Math.max(1,Math.round(x*factor)),height=Math.max(1,Math.round(y*factor));
      const s=shot(id,lesson,last,reduce?.matches),next=[width,height,!!view,...Object.values(s)].join('/');
      if(key===next)return;
      key=next;
      if(view){
        try{
          if(gl.width!==width||gl.height!==height)renderer.setSize(width,height,false);
          view.update(s);renderer.render(view.scene,view.camera);
        }catch{release()}
      }
      if(art.width!==width||art.height!==height){art.width=width;art.height=height}
      gl.style.display=view?'block':'none';root.dataset.renderer=view?'webgl':'canvas';
      g.setTransform(width/W,0,0,height/H,0,0);g.clearRect(0,0,W,H);
      if(!view)g.drawImage(bg,0,0);
      draw(g,s,!view);
    }
    on(reduce,'change',render);on(w,'pageshow',()=>{key='';render()});
    on(gl,'webglcontextlost',e=>{e.preventDefault();view?.dispose();view=null;render()});
    if(w.ResizeObserver){observer=new w.ResizeObserver(render);observer.observe(root)}
    else on(w,'resize',render);
    render();
    if(id!=='M07')(async()=>{
      try{
        const T=w.THREE||await w.MCModels?.needThree?.();
        if(dead||!T?.WebGLRenderer)return;
        const opts={alpha:false,antialias:true,powerPreference:'low-power'};
        const context=gl.getContext('webgl2',opts)||gl.getContext('webgl',opts);
        if(!context)return;
        renderer=new T.WebGLRenderer({canvas:gl,context,...opts});
        on(gl,'webglcontextrestored',()=>{
          if(dead||!renderer)return;
          try{view=build(T,id,bg)}catch{release()}
          render();
        });
        view=build(T,id,bg);render();
      }catch{if(!dead){release();render()}}
    })();
    return {
      set(params){
        if(dead)return;
        last={...last,...params,values:{...(params?.values??last.values)}};render();
      },
      dispose(){
        if(dead)return;
        dead=true;observer?.disconnect();for(const remove of off)remove();
        release();root.remove();
      }
    };
  }
  w.GenesisLaboratory={mount};
})(window,document);
