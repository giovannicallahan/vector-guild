/* Five survey worlds for the launch window. A shared, tileable noise atlas
   feeds the different terrain, weather and plasma shaders. No image loads.
   Every build owns its textures and geometry. Time is in seconds. */
(function(root) {
'use strict';

const width=512, height=256;
let atlas;
function noisePixels() {
  if (atlas) return atlas;
  const size=width*height, data=new Uint8Array(size*4);
  let seed=812769;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24);
  const field=new Float32Array(size), corners=new Uint8Array(size);
  /* Large land masses, turbulent eddies and fine ridges in RGB. Smooth
     interpolation wraps the corners of every octave at both map seams. */
  const spectra=[
    [.54,.25,.115,.055,.025,.015],
    [.38,.26,.16,.10,.065,.035],
    [.06,.13,.24,.235,.19,.145]
  ];
  for (let c=0;c<3;c++) {
    field.fill(0);
    for (let k=0;k<6;k++) {
      const step=64>>k, cols=width/step, rows=height/step, weight=spectra[c][k];
      for (let i=0;i<rows*cols;i++) corners[i]=random();
      const smooth=new Float32Array(step);
      for (let i=0;i<step;i++) { const t=i/step; smooth[i]=t*t*(3-2*t); }
      for (let y=0;y<height;y++) {
        const a=Math.floor(y/step)*cols, b=(a+cols)%(rows*cols), v=smooth[y%step];
        for (let col=0;col<cols;col++) {
          const next=(col+1)%cols;
          const lo=corners[a+col]*(1-v)+corners[b+col]*v;
          const hi=corners[a+next]*(1-v)+corners[b+next]*v;
          const start=y*width+col*step;
          for (let j=0;j<step;j++) field[start+j]+=(lo+(hi-lo)*smooth[j])*weight;
        }
      }
    }
    for (let j=0;j<size;j++) data[j*4+c]=Math.round(field[j]);
  }
  for (let i=3;i<data.length;i+=4) data[i]=random();
  return atlas=data;
}

/* View-space normals and illumination work under parent rotations and uniform
   scaling. The terrain coordinates rotate with the sphere. The light doesn't. */
const vertex=`
varying vec3 vPoint, vEye, vN, vSun, vLocalSun;
varying vec2 vUV;
void main() {
  vec4 pos=modelViewMatrix*vec4(position,1.);
  vPoint=position;
  vEye=-pos.xyz;
  vN=normalMatrix*normal;
  vSun=normalize(mat3(viewMatrix)*vec3(-5.,4.,2.));
  vLocalSun=normalize((vec4(vSun,0.)*modelViewMatrix).xyz);
  vUV=uv;
  gl_Position=projectionMatrix*pos;
}`;

const shared=`
uniform sampler2D atlas;
uniform float time;
varying vec3 vPoint, vEye, vN, vSun, vLocalSun;
varying vec2 vUV;
vec4 tex(vec2 u) {return texture2D(atlas,u);}
float sat(float a) {return clamp(a,0.,1.);}
float hill(float x, float center, float span) {
  return 1.-smoothstep(0.,span,abs(x-center));
}
mat2 spin(float a) {
  float c=cos(a),s=sin(a);
  return mat2(c,s,-s,c);
}
/* Return unwrapped map coordinates to avoid a mip seam at the date line. */
vec2 cyclone(vec2 uv, vec2 center, float radius, float angle, float aspect) {
  vec2 scale=vec2(2.,aspect), p=(uv-center)*scale;
  float r=length(p)/radius;
  return center+(spin(angle*max(0.,1.-r)*max(0.,1.-r))*p)/scale;
}
`;

/* Narrow dark gaps in a belt of dust. The same profile casts its shadow
   across the atmosphere of the gas giant. */
const rings=`
float belt(float r) {
  float broad=smoothstep(1.13,1.27,r)*(1.-smoothstep(1.60,1.70,r));
  return broad*(1.-.96*hill(r,1.50,.035))*(1.-.8*hill(r,1.29,.018))
              *(1.-.75*hill(r,1.61,.009));
}
`;

const rock=`
  vec2 u=vUV+vec2(.05,.14);
  vec4 a=tex(u);
  vec4 b=tex(u*3.+a.gb*.074);
  vec4 c=tex(u*8.+b.gb*.048);
  float height=a.r+.30*(b.g-.5)+.18*(a.b-.5)+.16*(c.b-.5);
  float grit=c.b+b.b+a.b-1.5;
`;

const surfaces=[
  /* Mathematics. Shallow reefs, mountains and snow. Golden coastal settlements
     and their triangular road grid come to life beyond the terminator. */
  rock+`
  float lat=abs(p.y);
  float land=smoothstep(.489,.506,height);
  float snow=smoothstep(.835,.975,lat+.19*(b.b-.5)+.1*(c.g-.5));
  vec3 water=mix(vec3(.017,.074,.24),vec3(.035,.33,.57),smoothstep(.20,.48,height));
  water+=vec3(.02,.39,.32)*smoothstep(.45,.50,height);
  vec3 soil=mix(vec3(.07,.31,.18),vec3(.49,.55,.28),smoothstep(.32,.72,b.r+.2*grit));
  float dry=hill(lat,.41,.27)*smoothstep(.32,.68,a.g);
  soil=mix(soil,vec3(.89,.69,.40),dry);
  soil=mix(soil,vec3(.58,.54,.47),smoothstep(.6,.79,height));
  soil+=vec3(.28,.31,.22)*grit;
  snow=max(snow,smoothstep(.77,.91,height+grit*.29));
  vec3 base=mix(mix(water,soil,land),vec3(.89,.96,1.),snow);
  vec2 drift=vUV+vec2(time*.0016+.38,.18);
  vec2 wind=cyclone(drift,vec2(.62,.61),.19,4.8,1.);
  vec4 w=tex(wind*2.+.046*tex(wind*3.).gb);
  vec4 haze=tex(wind*6.+.08*w.gb);
  float cloud=smoothstep(.44,.76,w.g+.45*(haze.g-.5)+.38*(w.b-.5)+.2*(haze.b-.5));
  cloud*=.96-.63*snow;
  float glint=pow(max(0.,dot(N,normalize(E+L))),68.);
  vec3 day=base*light+vec3(.94,.93,.85)*glint*(1.-land)*(1.-snow)*.82;
  day*=1.-.34*smoothstep(.48,.66,w.g)*(1.-cloud);
  col=mix(day,vec3(.89,.96,1.)*(light+.07),cloud);
  vec2 grid=vec2(2.,1.)*(vUV+.009*b.gb+.002*c.rg)*75.;
  vec3 lane=abs(fract(vec3(grid.x,.5*grid.x+.866*grid.y,.5*grid.x-.866*grid.y))-.5);
  float pattern=1.-smoothstep(.018,.17,min(lane.x,min(lane.y,lane.z)));
  float coast=land*(1.-smoothstep(.52,.68,height));
  float towns=smoothstep(.44,.72,b.r+grit*.27);
  float fire=(.14+pattern*.60)*towns*coast+land*smoothstep(.79,.96,b.a);
  col+=vec3(1.,.61,.19)*fire*(1.-snow)*(1.-cloud)*(1.-smoothstep(-.19,.06,mu));
  col+=vec3(.01,.025,.083)*(1.-daylight);
  `,

  /* Likelihood. Zonal winds and a displaced eyewall wind ribbons of dust
     into a persistent storm. The ring blocks some of the sunlight. */
  `
  vec2 u=vUV;
  u.x+=.003*sin(26.*p.y+time*.12);
  vec2 storm=vec2(.211,.611);
  vec2 local=(u-storm)*vec2(2.,1.64);
  float dist=length(local);
  vec2 v=cyclone(u,storm,.199,-7.9,1.60);
  vec4 a=tex(v*vec2(2.,7.)+vec2(.001*time,0.));
  vec4 b=tex(v*vec2(4.,14.)+a.gb*.11);
  float w=v.y+.007*sin(v.x*37.7)+.029*(a.g-.5)+.017*(b.g-.5)+.008*(b.b-.5);
  float cloud=sin(w*91.)*.27+sin(w*178.+1.3)*.12+sin(w*261.)*.095+cos(w*32.)*.24;
  vec3 gold=vec3(1.,.74,.49),pink=vec3(.8,.32,.46),deep=vec3(.31,.14,.40);
  vec3 base=mix(deep,pink,smoothstep(-.6,.26,cloud));
  base=mix(base,gold,smoothstep(-.04,.41,cloud+.3*(a.r-.5)));
  base=mix(base,vec3(1.,.94,.85),hill(cloud,.53,.25)+.28*hill(w,.55,.048));
  float d=dist+.008*(a.g+b.g-1.);
  vec3 eye=mix(vec3(.55,.085,.22),vec3(1.,.43,.19),smoothstep(.005,.066,d));
  eye+=vec3(.21,.33,.26)*hill(d,.085,.016);
  eye+=vec3(.25,.23,.22)*sin(d*231.+a.g*3.)*.28;
  base=mix(base,eye,1.-smoothstep(.08,.105,d));
  base+=vec3(.11,.11,.17)*(b.g+a.b+b.b-1.5);
  float t=-p.y/max(.02,vLocalSun.y);
  float shade=step(0.,t)*belt(length(p+t*vLocalSun));
  col=base*light*(1.-.62*shade)+vec3(.056,.017,.091)*(1.-daylight);
  `,

  /* Science. Iron plateaus and lava lakes, incandescent fault lines, ash
     blowing over a sunlit volcano and a smaller caldera. */
  rock+`
  vec3 rust=mix(vec3(.23,.057,.044),vec3(.97,.34,.095),smoothstep(.24,.73,height));
  rust=mix(rust,vec3(1.,.67,.34),smoothstep(.58,.84,height+grit*.27));
  float faults=abs(height-.443+.051*(c.g-.5));
  float lava=(.67*hill(faults,0.,.021)+.24*hill(faults,0.,.07))*smoothstep(.24,.54,b.r);
  float rim=0.;
  for (int i=0;i<3;i++) {
    vec3 center=i==0 ? normalize(vec3(-.35,.28,1.)) :
                i==1 ? normalize(vec3(.29,-.32,1.)) : normalize(vec3(-.57,.18,.74));
    float radius=i==0 ? .203 : i==1 ? .10 : .081;
    float d=length(p-center)/radius + .29*grit+.19*(b.g-.5);
    float slope=dot(normalize(p-center),vLocalSun);
    rim+=slope*(.38*hill(d,1.21,.26)-.43*hill(d,.78,.23));
    rust*=.60+.40*smoothstep(.57,1.,d);
    lava+=hill(d,.78,.12)*.43+(1.-smoothstep(.0,.51,d))*.86;
  }
  rust+=vec3(1.,.72,.55)*(rim+grit*.42);
  vec4 ash=tex(vUV*vec2(2.,5.)+vec2(time*.002,0.)+b.gb*.08);
  float haze=smoothstep(.54,.82,ash.g+(ash.b-.5)*.3);
  vec3 base=mix(rust,vec3(1.,.68,.42),haze*.36);
  col=base*light+vec3(.064,.008,.02)*(1.-daylight);
  col+=vec3(1.,.27,.014)*lava*(1.28-.49*daylight);
  col+=vec3(.42,.51,.19)*smoothstep(.71,.99,lava);
  `,

  /* Logic. Three directions of hexagonal pack ice. The beveled edges
     catch the light above a green-blue subsurface ocean. */
  rock+`
  vec2 q=(vUV-.5)*vec2(30.,15.58846)+.034*(b.gb-.5);
  vec2 span=vec2(1.,1.7320508);
  vec2 d1=mod(q,span)-span*.5,d2=mod(q+span*.5,span)-span*.5;
  vec2 z=dot(d1,d1)<dot(d2,d2)?d1:d2;
  vec2 center=(q-z)/vec2(30.,15.58846)+.5;
  float sheet=tex(center).g;
  float edge=.5-max(abs(z.x),dot(abs(z),vec2(.5,.8660254)));
  float size=mix(.024,.002,smoothstep(.31,.7,sheet));
  float cap=smoothstep(.63,.88,abs(p.y));
  float ice=smoothstep(size,size+.035,edge);
  vec3 base=mix(vec3(.025,.28,.37),vec3(.43,.91,.86),smoothstep(.29,.69,sheet+grit*.38));
  base=mix(base,vec3(.87,1.,.95),smoothstep(.39,.72,height+.26*grit));
  base+=hill(edge,.046,.026)*vec3(.52,.85,.9)*(.34-z.x+z.y);
  vec3 crack=vec3(.015,.18,.25);
  base=mix(crack,base,ice);
  base=mix(base,vec3(.72,.96,1.)+grit*.24,cap);
  float glow=(1.-ice)*smoothstep(.34,.58,a.g)*(1.-cap);
  col=base*light+vec3(.05,.80,.51)*glow*(1.-daylight*.8);
  col+=vec3(.015,.072,.12)*(1.-daylight);
  float latitude=abs(p.y+.022*sin(vUV.x*56.549+time*.38));
  float aurora=hill(latitude,.72+.14*(a.g-.5),.107)*smoothstep(.30,.69,b.g);
  col+=vec3(.27,1.,.46)*aurora*(1.-daylight*.8);
  `,

  /* Quantum. Pulsating filaments, bright knots and twin magnetic poles. */
  `
  vec2 u=vUV;
  u.x+=sin(9.*p.y+time*.39)*.020;
  vec4 a=tex(u+vec2(.004*time,0.));
  vec4 b=tex(u*3.+a.gb*.18-vec2(.009*time,0.));
  vec4 c=tex(u*7.+b.gb*.064);
  float energy=a.g*.55+b.g*.29+c.g*.16;
  float strand=hill(energy,.5,.069);
  float web=hill(b.r+.12*(c.g-.5),.49,.065);
  vec3 plasma=mix(vec3(.105,.014,.31),vec3(.61,.125,.92),smoothstep(.30,.58,energy));
  plasma+=vec3(.47,.24,.34)*strand;
  plasma+=vec3(.14,.37,.83)*web*(.35+strand);
  plasma+=vec3(.15,.10,.29)*(a.b+b.b+c.b-1.5);
  float pulse=.93+.07*cos(1.8*time);
  float polar=pow(abs(p.y),6.);
  col=plasma*(.36+.77*light)+vec3(.14,.28,.61)*polar;
  col+=vec3(.15,.55,.89)*pow(abs(p.y),24.)*pulse;
  col+=vec3(.09,.13,.27)*pulse;
  `
];

const skyColors=[
  [.18,.61,1.], [1.,.53,.46], [1.,.34,.11], [.23,1.,.76], [.44,.25,1.]
];
function ground(index) {
  return shared + (index===1?rings:'') + `
uniform vec3 sky;
uniform mat3 hue;
void main() {
  vec3 N=normalize(vN), E=isOrthographic?vec3(0.,0.,1.):normalize(vEye), L=normalize(vSun), p=normalize(vPoint);
  float mu=dot(N,L);
  float daylight=smoothstep(-.19,.18,mu);
  float light=.085+.94*sqrt(max(mu,0.))+.10*daylight;
  vec3 col;
  {
    ${surfaces[index]}
  }
  float rim=1.-sat(dot(N,E));
  float exposed=${index===4?'.92':'.18+.88*smoothstep(-.31,.43,mu)'};
  col+=sky*(.26*rim*rim+.83*pow(rim,5.))*exposed;
  col+=vec3(.73,.89,1.)*pow(rim,10.)*.61*exposed;
  gl_FragColor=vec4(hue*clamp(col,0.,1.),1.);
}`;
}

/* The back of a transparent shell gives a smooth halo of actual depth:
   d is the camera ray's closest approach to the centre, in planet radii. */
const haloVertex=`
varying vec3 ray, center, sun;
void main(){
  vec4 pos=modelViewMatrix*vec4(position,1.);
  ray=pos.xyz/length(modelViewMatrix[0].xyz);
  center=modelViewMatrix[3].xyz/length(modelViewMatrix[0].xyz);
  sun=normalize(mat3(viewMatrix)*vec3(-5.,4.,2.));
  gl_Position=projectionMatrix*pos;
}`;
const haloFragment=`
uniform vec3 sky;
uniform float strength;
varying vec3 ray, center, sun;
void main(){
  vec3 dir=isOrthographic ? vec3(0.,0.,-1.) : normalize(ray);
  vec3 closest=isOrthographic ? vec3(ray.xy-center.xy,0.) : dir*dot(center,dir)-center;
  float d=max(0.,length(closest)-1.);
  float light=.22+.78*smoothstep(-.48,.37,dot(sun,normalize(closest)));
  float a=exp(-d*28.)*(.83+.14*exp(-d*48.))*(1.-smoothstep(.085,.13,d));
  gl_FragColor=vec4(sky+vec3(.42,.44,.31)*exp(-d*102.),a*mix(light,1.,strength));
}`;

const dust=shared+rings+`
void main() {
  float r=length(vPoint);
  float scattered=tex(vec2(.0,r*2.8)).b;
  float gap=belt(r);
  float threads=.64+.29*scattered+.08*sin(114.*r)+.023*sin(195.*r-.4);
  float shadow=smoothstep(.96,1.06,length(cross(vLocalSun,vPoint)));
  float lit=dot(vPoint,vLocalSun)<0. ? shadow : 1.;
  vec3 dust=mix(vec3(.79,.45,.48),vec3(1.,.90,.77),scattered+.28*hill(r,1.44,.15));
  dust=mix(dust,vec3(.69,.54,.83),smoothstep(1.52,1.69,r));
  gl_FragColor=vec4(dust*(.21+.79*lit)*threads,gap*threads*.92);
}`;

const moon=shared+`
void main(){
  float light=.11+.90*sqrt(max(dot(normalize(vN),vSun),0.));
  vec4 a=tex(vUV), b=tex(vUV*2.+a.gb*.07);
  vec3 stone=mix(vec3(.22,.37,.44),vec3(.97,.99,.88),a.r+.14*(b.g-.5)+.35*(a.b-.5));
  gl_FragColor=vec4(light*stone,1.);
}`;

/* One mesh for the magnetic loops and the two polar plumes. Each strip
   follows a path in 3D. Its emissive centre fades towards both edges. */
function magneticField(T) {
  const verts=[], uv=[], triangles=[];
  function ribbon(angle, layer, pole, jet) {
    const offset=verts.length/3;
    for (let i=0;i<=40;i++) {
      const t=i/40, arc=t*Math.PI, flare=Math.sin(arc);
      const radial=jet?.13+.14*t:.17+(.69+.017*layer)*t+.28*flare;
      const y=jet?.92+.53*t:.94-.56*t+(.30+.04*layer)*flare;
      const a=angle+(jet?.39*t:.23*flare);
      for (let k=-1;k<=1;k+=2) {
        const r=radial+(jet?k*(.14+.08*t):k*(.02+.012*layer)*Math.cos(arc));
        const h=jet?y:y-k*(.033+.012*layer)*flare;
        verts.push(r*Math.cos(a),pole*h,r*Math.sin(a));
        uv.push(k,jet?2+t:t);
      }
      if (i) {
        const n=offset+2*i;
        triangles.push(n-2,n-1,n,n-1,n+1,n);
      }
    }
  }
  for (const side of [-1,1]) {
    for (let i=0;i<11;i++) ribbon(i*2*Math.PI/11,i%3,side,false);
    for (let i=0;i<10;i++) ribbon(i*2*Math.PI/10,0,side,true);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(triangles);
  return geom;
}
const fieldVertex=`
uniform float time;
varying vec2 strip;
void main(){
  strip=uv;
  vec3 p=position;
  p.xz*=1.+.025*sin(9.*uv.y+time*1.4);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const fieldFragment=`
uniform float time;
varying vec2 strip;
void main() {
  bool jet=strip.y>1.;
  float t=jet?strip.y-2.:strip.y;
  float core=pow(max(0.,1.-abs(strip.x)),jet?1.8:2.4);
  float wave=.68+.32*sin(t*13.-2.*time);
  float alpha=jet?(1.-t)*.83:.74*smoothstep(0.,.12,t)*(1.-smoothstep(.84,1.,t));
  vec3 color=mix(vec3(.45,.09,.98),vec3(.52,.90,1.),jet?.85:.5*core+.39*wave);
  gl_FragColor=vec4(color,alpha*core*wave);
}`;

// Preserve luminance in the same way as CSS hue-rotate on the offline
// thumbnails. Only repeated terrain types need a colour shift.
function palette(T,angle) {
  const c=Math.cos(angle),s=Math.sin(angle),a=1-c;
  return new T.Matrix3().set(
    .213*a+c-.213*s,.715*a-.715*s,.072*a+.928*s,
    .213*a+.143*s,.715*a+c+.140*s,.072*a-.283*s,
    .213*a-.787*s,.715*a+.715*s,.072*a+c+.072*s);
}
function build(T,index,variant=0) {
  if (!Number.isInteger(index) || index<0 || index>=surfaces.length) index=0;
  const object=new T.Group(), axis=new T.Group();
  object.add(axis);
  axis.rotation.order='ZXY';
  axis.rotation.z=[-.25,.36,.18,-.42,-.51][index];
  axis.rotation.x=[.13,.29,-.14,.08,.11][index];
  const map=new T.DataTexture(noisePixels(),width,height,T.RGBAFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  const uniforms={atlas:{value:map},time:{value:0},hue:{value:palette(T,variant*137.51*Math.PI/180)},
    sky:{value:new T.Vector3(...skyColors[index])},strength:{value:index===4?1:0}};
  function mesh(geometry, fragmentShader, options, vertexShader=vertex) {
    const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,...options});
    const part=new T.Mesh(geometry,material);
    axis.add(part);
    return part;
  }
  const body=mesh(new T.SphereGeometry(1,96,64),ground(index));
  /* Make ownership explicit for renderers that dispose standard material maps. */
  body.material.map=map;
  const sky=mesh(new T.SphereGeometry(1.13,80,48),haloFragment,
    {side:T.BackSide,transparent:true,depthWrite:false},haloVertex);
  sky.renderOrder=1;
  const moons=[];
  let field;
  if(index===1) {
    const ring=mesh(new T.RingGeometry(1.13,1.70,144),dust,
      {side:T.DoubleSide,transparent:true,depthWrite:false});
    ring.rotation.x=Math.PI/2;
    ring.renderOrder=2;
    ring.material.forceSinglePass=true;
  }
  if(index===3) {
    for(const r of [.116,.067]) moons.push(mesh(new T.SphereGeometry(r,32,24),moon));
  }
  if(index===4) {
    field=mesh(magneticField(T),fieldFragment,
      {side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending},fieldVertex);
    field.material.forceSinglePass=true;
    field.renderOrder=2;
  }
  function tick(seconds) {
    const t=Number.isFinite(seconds)?seconds:0;
    uniforms.time.value=t;
    body.rotation.y=t*[.049,.040,.057,.048,.095][index];
    if (field) field.rotation.y=t*.14;
    moons.forEach((m,i)=>{
      const theta=i?Math.PI+.28+t*.19:.07+t*.12;
      m.position.set(1.29*Math.cos(theta),.61*Math.sin(theta),1.13*Math.sin(theta));
      m.rotation.y=.16*t;
    });
  }
  tick(0);
  return {object,tick};
}
root.MCPlanet={build};
})(window);
