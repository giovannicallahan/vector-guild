/* Deep-space survey vessel. X runs from the engine lips (-1) to the docking face (+1).
   Coordinates and time are local to the model. The caller controls pose, lighting and disposal. */
(function(root) {
  'use strict';
  function build(T) {
    const ship=new T.Group();
    ship.name='Surveyor';
    const tau=2*Math.PI, sin=Math.sin, cos=Math.cos;
    const point=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
    const up=point(0,1,0);
    const facing=d=>new T.Quaternion().setFromUnitVectors(up,d.normalize());
    const alongX=facing(point(1,0,0));
    const matrix=(x,y,z,q=new T.Quaternion(),sx=1,sy=1,sz=1)=>
      new T.Matrix4().compose(point(x,y,z),q,point(sx,sy,sz));

    // Batch in local space, including all fasteners, cell strips and foil facets.
    // No per-frame scene traversal of individual parts or external textures.
    function batch(name,material) {
      const vertices=[],normals=[],tints=[],indices=[];
      const v=point(),n=point(),rgb=new T.Color();
      function add(geo,color,transform) {
        const base=vertices.length/3,src=geo.attributes;
        const normal=new T.Matrix3().getNormalMatrix(transform);
        rgb.set(color);
        for(let i=0;i<src.position.count;i++){
          v.fromBufferAttribute(src.position,i).applyMatrix4(transform);
          n.fromBufferAttribute(src.normal,i).applyNormalMatrix(normal);
          vertices.push(v.x,v.y,v.z);
          normals.push(n.x,n.y,n.z);
          if(src.color)tints.push(src.color.getX(i)*rgb.r,src.color.getY(i)*rgb.g,src.color.getZ(i)*rgb.b);
          else tints.push(rgb.r,rgb.g,rgb.b);
        }
        if(geo.index)for(const i of geo.index.array)indices.push(i+base);
        else for(let i=0;i<src.position.count;i++)indices.push(i+base);
      }
      function finish() {
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
        geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
        geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
        geo.setIndex(indices);
        const mesh=new T.Mesh(geo,material);
        mesh.name=name;
        ship.add(mesh);
        return mesh;
      }
      return {add,finish};
    }

    const phong=(specular,shininess)=>new T.MeshPhongMaterial({vertexColors:true,specular,shininess});
    const metal=batch('Pressure hull and fittings',phong(0x697583,40));
    const plate=batch('Insulation and radiators',phong(0x31353c,24));
    const glass=batch('Photovoltaics and windows',phong(0x526f9c,64));
    const lamps=batch('Navigation lights',new T.MeshBasicMaterial({vertexColors:true}));
    const beacon=batch('Rendezvous beacon',new T.MeshBasicMaterial({vertexColors:true}));
    // A grazed edge has a short optical path through the glowing gas. Fading
    // that edge avoids a hard cone silhouette, even when the ship banks.
    const drive=batch('Ion discharge',new T.ShaderMaterial({
      vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,
      uniforms:{brightness:{value:1}},
      vertexShader:`
        varying vec3 radiance, normalView, eye;
        void main(){
          vec4 p=modelViewMatrix*vec4(position,1.0);
          eye=isOrthographic?vec3(0.,0.,1.):-p.xyz;
          normalView=normalMatrix*normal;
          radiance=color;
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`
        varying vec3 radiance, normalView, eye;
        uniform float brightness;
        void main(){
          float facing=dot(normalize(normalView),normalize(eye));
          float density=smoothstep(0.0,.9,facing);
          gl_FragColor=vec4(radiance,brightness*density);
          #include <colorspace_fragment>
        }`
    }));
    const light=0xebece6,stone=0xadbaca,silver=0x8498ae,iron=0x424e63,slate=0x242e40;
    const shadow=0x0a1425,amber=0xe79934,gold=0xf6bb59,red=0xe54821;
    const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,10,6);
    const rod=new T.CylinderGeometry(1,1,1,6,1,true);
    function box(b,color,x,y,z,w,h,d,parent) {
      const m=matrix(x,y,z,undefined,w,h,d);
      b.add(cube,color,parent?m.premultiply(parent):m);
    }
    function ball(b,color,x,y,z,r,ry=r,rz=r) {
      b.add(sphere,color,matrix(x,y,z,undefined,r,ry,rz));
    }
    function spar(b,color,p,q,r) {
      const d=point().subVectors(q,p),mid=point().lerpVectors(p,q,.5),length=d.length();
      b.add(rod,color,matrix(mid.x,mid.y,mid.z,facing(d),r,length,r));
    }
    function tube(b,color,x0,x1,r0,r1=r0,y=0,z=0,segments=20,open=false){
      const geo=new T.CylinderGeometry(r1,r0,x1-x0,segments,1,open);
      b.add(geo,color,matrix((x0+x1)/2,y,z,alongX));
    }

    // The aft service module carries three gimballed electric drives and
    // radiator channels. The bells are hollow, with a return lip and inner liner.
    tube(plate,slate,-.765,-.345,.176,.169);
    tube(metal,stone,-.787,-.745,.215,.218,0,0,12);
    tube(plate,iron,-.752,-.694,.217,.198,0,0,12);
    tube(metal,silver,-.710,-.684,.207,.203);
    tube(metal,stone,-.400,-.376,.204,.202);
    tube(metal,iron,-.380,-.326,.184,.145);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      const frame=matrix(0,0,0,new T.Quaternion().setFromAxisAngle(point(1,0,0),a));
      box(plate,i%3===0?iron:slate,-.546,.179,0,.273,.017,.088,frame);
      box(metal,i%3===0?gold:silver,-.546,.19,-.044,.287,.018,.009,frame);
      for(const z of [-.019,.008,.026])box(plate,shadow,-.546,.189,z,.268,.005,.007,frame);
    }
    // Open shells are swept from the lip towards the tail. Vertex radiance
    // fades along their length, keeping the core bright through the blue halo.
    function plume(y,z,r,length,colors) {
      const profile=[[r,0],[r*.98,-length*.12],[r*.71,-length*.44],[r*.32,-length*.76],[.0001,-length]];
      const geo=new T.LatheGeometry(profile.reverse().map(p=>new T.Vector2(...p)),16);
      const col=[];
      for(let i=0;i<geo.attributes.position.count;i++){
        const c=new T.Color(colors[profile.length-1-i%profile.length]);
        col.push(c.r,c.g,c.b);
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
      drive.add(geo,0xffffff,matrix(0,y,z,alongX));
    }
    for(const a of [0,tau/3,-tau/3]){
      const y=.125*cos(a),z=.125*sin(a);
      const bell=(b,c,x0,x1,r0,r1=r0,open=false)=>tube(b,c,x0,x1,r0,r1,y,z,16,open);
      bell(metal,slate,-.856,-.779,.066,.087);
      bell(metal,gold,-.841,-.817,.078);
      bell(metal,silver,-.872,-.842,.073,.064);
      bell(plate,iron,-.993,-.869,.094,.061,true);
      for(let i=0;i<3;i++){
        const x=-.913-.027*i;
        bell(metal,i===1?iron:silver,x-.007,x,.077+i*.007);
      }
      // A reversed inner surface exposes the luminous throat to a trailing camera.
      const liner=new T.LatheGeometry([[.072,-.964],[.086,-1],[.096,-1],[.096,-.982]].map(p=>new T.Vector2(...p)),20);
      metal.add(liner,stone,matrix(0,y,z,alongX));
      bell(lamps,0x20c3ff,-.979,-.968,.083);
      bell(lamps,0xe3ffff,-.981,-.979,.056);
      plume(y,z,.137,.49,[0x258cff,0x1367db,0x0a3990,0x051448,0]);
      plume(y,z,.073,.36,[0xf2ffff,0x85ecff,0x159cef,0x194bac,0]);
    }

    // Service spine. Faceted patches of gold insulation wrap the exposed tanks.
    function blanket(x0,x1,r,y,z) {
      const geo=new T.BufferGeometry(),v=[],col=[];
      const foil=[0x955318,0xd98826,0xf6b448,0xeca036,0xc27422,0xffda76].map(c=>new T.Color(c));
      const ring=(i,j)=>{
        const a=tau*(i+(j%2)*.32)/16;
        const radius=r*(1+.035*sin((i%16)*4+j));
        return [x0+(x1-x0)*j/4,y+radius*cos(a),z+radius*sin(a)];
      };
      for(let i=0;i<16;i++)for(let j=0;j<4;j++){
        const a=ring(i,j),b=ring(i+1,j),c=ring(i+1,j+1),d=ring(i,j+1);
        v.push(...a,...b,...d,...b,...c,...d);
        for(let k=0;k<2;k++){
          const f=foil[(13*i+7*j+3*k+i*j)%foil.length];
          for(let l=0;l<3;l++)col.push(f.r,f.g,f.b);
        }
      }
      geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
      geo.computeVertexNormals();
      plate.add(geo,0xffffff,new T.Matrix4());
    }
    tube(metal,silver,-.348,.195,.115);
    blanket(-.326,-.134,.15,0,0);
    blanket(.055,.174,.154,0,0);
    for(const x of [-.335,-.15,.05,.16])tube(metal,light,x,x+.017,.16);
    for(const s of [-1,1]){
      const z=.155*s;
      ball(metal,stone,-.242,-.055,z,.094,.055,.055);
      tube(metal,slate,-.255,-.232,.057,.057,-.055,z,10);
      spar(metal,silver,point(-.366,.113,.112*s),point(.206,.113,.112*s),.011);
      spar(metal,stone,point(-.366,-.122,.115*s),point(.206,-.122,.115*s),.009);
      spar(metal,light,point(-.352,-.119,.116*s),point(-.166,.116,.116*s),.007);
    }

    // The panels share a tilted axle. Individual blue cells sit between silver
    // bus bars on four hinged leaves, with braces and copper power conduits.
    const mount=matrix(-.04,0,0,new T.Quaternion().setFromAxisAngle(point(1,0,0),.40));
    for(const s of [-1,1]){
      const local=(x,y,z)=>point(x,y,s*z).applyMatrix4(mount);
      const panel=(b,c,x,y,z,w,h,d)=>box(b,c,x,y,s*z,w,h,d,mount);
      spar(metal,slate,local(0,0,0),local(0,0,.414),.043);
      for(const z of [.164,.225,.31])spar(metal,z===.225?gold:light,local(0,0,z),local(0,0,z+.034),.052);
      for(const x of [-.16,.16]){
        spar(metal,stone,local(0,0,.227),local(x,0,.374),.009);
        spar(metal,amber,local(x*.42,.012,.30),local(x,.012,.384),.006);
      }
      panel(metal,slate,0,-.019,.684,.046,.018,.634);
      for(let j=0;j<2;j++){
        const z=.524+j*.331;
        panel(metal,stone,0,0,z,.442,.016,.318);
        panel(plate,shadow,0,.009,z,.424,.006,.302);
        panel(plate,iron,0,-.009,z,.417,.005,.293);
        for(const x of [-.185,0,.185]){
          panel(metal,x?iron:gold,x,0,z-.16,.035,.021,.028);
          panel(metal,silver,x,-.015,z,.009,.007,.282);
        }
        for(let col=0;col<6;col++)for(let row=0;row<4;row++){
          const x=(col-2.5)*.0695;
          const cell=[0x15438c,0x1b559e,0x1e60b4,0x224990][(col+row+3*j)%4];
          panel(glass,cell,x,.012,z+(row-1.5)*.073,.064,.004,.068);
        }
        for(let k=-2;k<=2;k++)panel(metal,k===0?light:silver,k*.0695,.015,z,k===0?.005:.002,.001,.284);
        panel(metal,light,0,.015,z,.417,.0015,.003);
      }
      const p=local(-.19,.012,1.017);
      ball(lamps,s<0?0xff3826:0x4effcf,p.x,p.y,p.z,.012);
    }

    // Pressurised forward section, window belt and docking hatch.
    tube(plate,slate,.169,.308,.147);
    tube(metal,stone,.176,.256,.154,.205);
    tube(metal,slate,.247,.267,.204);
    tube(metal,light,.261,.455,.211);
    tube(metal,stone,.455,.479,.204);
    tube(plate,red,.48,.519,.206);
    tube(metal,light,.518,.605,.207);
    tube(metal,stone,.604,.646,.207,.193);
    tube(glass,0x08253d,.643,.73,.194,.162);
    tube(metal,light,.728,.855,.163,.112);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      const frame=matrix(0,0,0,new T.Quaternion().setFromAxisAngle(point(1,0,0),a));
      box(plate,i%4===0?stone:light,.355,.206,0,.153,.015,.096,frame);
      box(plate,iron,.31,.215,0,.026,.004,.05,frame);
      box(metal,silver,.31,.218,0,.014,.003,.034,frame);
      if(i%2===0){
        for(let k=0;k<4;k++)box(plate,slate,.388+.01*k,.216,0,.005,.005,.057,frame);
      }
      const p=(x,r)=>point(x,r,0).applyMatrix4(frame);
      spar(metal,stone,p(.642,.193),p(.731,.162),.009);
      if(i%3!==0){
        const b=a+tau/24;
        const spot=(x,r)=>point(x,r*cos(b),r*sin(b));
        spar(glass,0x4489b1,spot(.652,.193),spot(.663,.19),.007);
      }
    }
    // Service markings and attitude jets are on both sides of the cabin.
    for(const s of [-1,1]){
      box(plate,red,.549,0,.208*s,.032,.084,.007);
      box(metal,stone,.239,-.086,.186*s,.129,.068,.067);
      box(plate,iron,.219,-.09,.221*s,.081,.04,.013);
      for(const x of [.199,.237]){
        spar(plate,shadow,point(x,-.09,.226*s),point(x,-.09,.244*s),.014);
      }
      ball(lamps,0xb9f2ff,.269,-.082,.223*s,.012);
    }
    tube(metal,iron,.85,.893,.105);
    tube(metal,stone,.88,.916,.124);
    tube(plate,slate,.917,.945,.099);
    tube(metal,light,.943,.983,.11);
    tube(metal,iron,.983,.995,.105);
    tube(glass,shadow,.994,1,.074);
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      tube(metal,gold,.919,.958,.013,.013,.1*cos(a),.1*sin(a),8);
    }

    // Tracking dish, tripod feed and sensor boom.
    const dishOrigin=point(.163,.322,.024),axis=point(-.58,.70,.43).normalize();
    spar(metal,iron,point(.19,.133,0),dishOrigin,.031);
    spar(metal,stone,point(.288,.183,0),dishOrigin,.016);
    ball(metal,gold,dishOrigin.x,dishOrigin.y,dishOrigin.z,.054);
    const dish=matrix(dishOrigin.x,dishOrigin.y,dishOrigin.z,facing(axis));
    const bowl=[[.182,.074],[.18,.081],[.138,.058],[.088,.039],[.045,.032],[0,.031]];
    metal.add(new T.LatheGeometry(bowl.map(p=>new T.Vector2(...p)),24),light,dish);
    metal.add(new T.LatheGeometry([[0,.02],[.09,.028],[.182,.074]].map(p=>new T.Vector2(...p)),24),silver,dish);
    const feed=point(0,.19,0).applyMatrix4(dish);
    for(let i=0;i<3;i++){
      const a=i*tau/3;
      spar(plate,iron,point(.163*cos(a),.071,.163*sin(a)).applyMatrix4(dish),feed,.005);
    }
    spar(metal,gold,point(0,.169,0).applyMatrix4(dish),feed,.019);
    ball(plate,slate,feed.x,feed.y,feed.z,.015);
    spar(metal,stone,point(.548,.19,0),point(.584,.353,0),.007);
    ball(beacon,0xff4422,.584,.353,0,.016);
    spar(metal,iron,point(-.591,.16,0),point(-.651,.283,0),.014);
    ball(beacon,0xfff1c4,-.651,.283,0,.017);

    metal.finish();
    plate.finish();
    glass.finish();
    lamps.finish();
    const flash=beacon.finish(),jet=drive.finish();
    jet.position.x=-.991;
    function tick(timeSeconds=0,thrust=0) {
      const power=Math.max(0,Math.min(1,thrust));
      const shimmer=1+.039*sin(17*timeSeconds)+.022*sin(29*timeSeconds);
      jet.visible=power>.001;
      jet.scale.x=(.01+.99*power)*shimmer;
      jet.material.uniforms.brightness.value=Math.min(1,(.4+.6*power)*shimmer);
      const blink=Math.pow(Math.max(0,cos(4*timeSeconds)),22);
      flash.material.color.setScalar(.22+blink*2.25);
    }
    tick();
    return {object:ship,tick};
  }
  root.MCSurveyor={build};
})(typeof window==='undefined'?globalThis:window);
