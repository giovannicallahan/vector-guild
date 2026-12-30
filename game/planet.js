/* Survey worlds for the launch window. A shared, tileable noise atlas
   feeds the different terrain, weather and plasma shaders. No image loads.
   Every build owns its textures and geometry. Time is in seconds. */
(function(root) {
'use strict';

const width=512, height=256;
let atlas, work;
function noisePixels() {
  work ||= noiseSteps();
  while (!atlas) work.next();
  return atlas;
}
function* noiseSteps() {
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
      yield;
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

// The independent launch screen can still draw its legacy material without
// loading the lesson renderer. Runtime shader code stays in the private bundle.
const optics=root.GenesisOrb;
const shared=`
uniform sampler2D atlas;
uniform vec4 terrainSeed;
uniform float time, exposure;
varying vec3 vPoint, vEye, vN, vSun, vLocalSun;
varying vec2 vUV;
vec4 tex(vec2 u) {return texture2D(atlas,u+terrainSeed.xy);}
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
  vec2 scale=vec2(2.,aspect), p=uv-center;
  p.x-=floor(p.x+.5);
  p*=scale;
  float r=length(p)/radius;
  return uv+((spin(angle*max(0.,1.-r)*max(0.,1.-r))*p)-p)/scale;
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

/* Measure a pixel before wrapping a grid or splitting it into cells.
   Unresolved lines converge to their average coverage. Old WebGL 1
   drivers without derivatives keep the artist's original line widths. */
const terrain=`
uniform float closeDetail;
${optics?.glsl||''}
vec4 weather(vec3 p,vec2 uv,vec2 frequency,vec2 shift) {
  ${optics?'return orbField(atlas,p,uv,frequency,shift+terrainSeed.xy);':
           'return tex(uv*frequency+shift);'}
}
float capWeight(vec3 p) {
  ${optics?'return orbCap(p);':'return 0.;'}
}
float pixelSpan(float x) {
#ifdef MC_PLANET_DERIVATIVES
  return fwidth(x);
#else
  return 0.;
#endif
}
float gridSpan(vec2 q) {
  return max(pixelSpan(q.x),pixelSpan(q.y));
}
/* One atlas value per tile. A negative bias keeps a jump in the tile
   index from sampling a coarse mip and drawing a dotted border. */
vec4 tileData(vec2 site) {
  return texture2D(atlas,site+terrainSeed.xy,-7.);
}
float ridge(float distanceToLine,float thickness,float pixel) {
  float width=max(thickness,.72*pixel);
  return (thickness/width)*hill(distanceToLine,0.,width);
}
float stripe(float distanceToLine,float thickness,float pixel,float average) {
  return mix(ridge(distanceToLine,thickness,pixel),average,smoothstep(.28,.87,pixel));
}
float wave(float phase,float pixel) {
  return sin(phase)*(1.-smoothstep(1.5,6.,pixel));
}
float shore(float h,float threshold,float softness) {
  float span=max(softness,.5*pixelSpan(h));
  return smoothstep(threshold-span,threshold+span,h);
}
/* The close-up grain is fixed to the globe. Blend three perpendicular
   projections so its size stays constant across the poles and date line. */
float grain(vec3 p) {
  if(closeDetail<=0.) return 0.;
  vec3 w=p*p;
  w*=w;
  vec2 scale=vec2(.94,1.88), mixBA=vec2(.78,.22);
  vec3 detail=vec3(dot(tex(p.yz*scale).ba,mixBA),dot(tex(p.zx*scale).ba,mixBA),
                   dot(tex(p.xy*scale).ba,mixBA));
  return closeDetail*dot(w,detail-.5)/dot(w,vec3(1.));
}
/* Resolve slopes in sphere space and damp steep, foreshortened edges.
   Only diffuse sunlight changes. The silhouette and night lights stay put. */
float relief(vec3 p,float h,float viewAngle,float daylight) {
#ifdef MC_PLANET_DERIVATIVES
  if(closeDetail>0.) {
    vec3 dx=dFdx(p),dy=dFdy(p);
    vec2 scale=max(vec2(length(dx),length(dy)),vec2(.0005));
    vec2 slope=clamp(vec2(dFdx(h),dFdy(h))/scale,-32.,32.);
    vec3 normal=normalize(p-.005*(dx/scale.x*slope.x+dy/scale.y*slope.y));
    return dot(normal-p,vLocalSun)*closeDetail*daylight*smoothstep(.15,.63,viewAngle);
  }
#endif
  return 0.;
}
`;

const rock=`
  vec2 u=vUV+vec2(.05,.14)+.075*terrainSeed.zw*p.xy*p.z;
  ${optics?`
  vec2 offset=terrainSeed.xy+.06*terrainSeed.zw*p.xy*p.z;
  vec4 a=orbStrata(atlas,p,1.,offset);
  vec4 b=orbStrata(atlas,p,3.,offset+.074*a.gb);
  vec4 c=orbStrata(atlas,p,8.,offset+.048*b.gb);`:`
  vec4 a=tex(u);
  vec4 b=tex(u*3.+a.gb*.074);
  vec4 c=tex(u*8.+b.gb*.048);`}
  float fine=grain(p);
  float height=a.r+.30*(b.g-.5)+.18*(a.b-.5)+.16*(c.b-.5)+.075*fine+.026*terrainSeed.w;
  float grit=c.b+b.b+a.b-1.5+.84*fine;
`;

const surfaces=[
  /* Mathematics. Shallow reefs, mountains and snow. Golden coastal settlements
     and their triangular road grid come to life beyond the terminator. */
  rock+`
  float lat=abs(p.y);
  float land=shore(height,.4975,.0085);
  light+=land*relief(p,height,dot(N,E),daylight);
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
  vec2 wind=cyclone(drift,vec2(.62,.61)+.065*terrainSeed.zw,.19,4.8,1.);
  vec4 w=weather(p,wind,vec2(2.),.046*weather(p,wind,vec2(3.),vec2(0.)).gb);
  vec4 haze=weather(p,wind,vec2(6.),.08*w.gb);
  float cloud=smoothstep(.44,.76,w.g+.45*(haze.g-.5)+.38*(w.b-.5)+.2*(haze.b-.5));
  cloud*=.96-.63*snow;
  float glint=pow(max(0.,dot(N,normalize(E+L))),68.);
  vec3 day=base*light+vec3(.94,.93,.85)*glint*(1.-land)*(1.-snow)*.82;
  day*=1.-.34*smoothstep(.48,.66,w.g)*(1.-cloud);
  col=mix(day,vec3(.89,.96,1.)*(light+.07),cloud);
  vec2 grid=vec2(2.,1.)*(vUV+.009*b.gb+.002*c.rg)*75.;
  vec3 lane=abs(fract(vec3(grid.x,.5*grid.x+.866*grid.y,.5*grid.x-.866*grid.y))-.5);
  float pattern=stripe(min(lane.x,min(lane.y,lane.z)),.188,gridSpan(grid),.46);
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
  vec2 storm=vec2(.211,.611)+vec2(.066,.13)*terrainSeed.zw;
  vec2 local=(u-storm)*vec2(2.,1.64);
  float dist=length(local);
  vec2 v=cyclone(u,storm,.199,-7.9,1.60);
  vec4 a=weather(p,v,vec2(2.,7.),vec2(.001*time,0.));
  vec4 b=weather(p,v,vec2(4.,14.),a.gb*.11);
  float w=v.y+.007*sin(v.x*37.699112)*(1.-capWeight(p))+.029*(a.g-.5)+.017*(b.g-.5)+.008*(b.b-.5);
  float dw=pixelSpan(w);
  float cloud=wave(w*91.,dw*91.)*.27+wave(w*178.+1.3,dw*178.)*.12+
              wave(w*261.,dw*261.)*.095+cos(w*32.)*.24;
  vec3 gold=vec3(1.,.74,.49),pink=vec3(.8,.32,.46),deep=vec3(.31,.14,.40);
  vec3 base=mix(deep,pink,smoothstep(-.6,.26,cloud));
  base=mix(base,gold,smoothstep(-.04,.41,cloud+.3*(a.r-.5)));
  base=mix(base,vec3(1.,.94,.85),hill(cloud,.53,.25)+.28*hill(w,.55,.048));
  float d=dist+.008*(a.g+b.g-1.);
  vec3 eye=mix(vec3(.55,.085,.22),vec3(1.,.43,.19),smoothstep(.005,.066,d));
  eye+=vec3(.21,.33,.26)*ridge(d-.085,.016,pixelSpan(d));
  eye+=vec3(.25,.23,.22)*wave(d*231.+a.g*3.,pixelSpan(d)*231.)*.28;
  base=mix(base,eye,1.-smoothstep(.08,.105,d));
  base+=vec3(.11,.11,.17)*(b.g+a.b+b.b-1.5);
  col=base*light+vec3(.056,.017,.091)*(1.-daylight);
  `,

  /* Science. Iron plateaus and lava lakes, incandescent fault lines, ash
     blowing over a sunlit volcano and a smaller caldera. */
  rock+`
  vec3 rust=mix(vec3(.23,.057,.044),vec3(.97,.34,.095),smoothstep(.24,.73,height));
  rust=mix(rust,vec3(1.,.67,.34),smoothstep(.58,.84,height+grit*.27));
  light+=relief(p,height,dot(N,E),daylight);
  float faults=height-.443+.051*(c.g-.5);
  float lava=(.67*ridge(faults,.021,pixelSpan(faults))+.24*hill(faults,0.,.07))*smoothstep(.24,.54,b.r);
  float rim=0.;
  for (int i=0;i<3;i++) {
    vec3 center=i==0 ? normalize(vec3(-.35,.28,1.)) :
                i==1 ? normalize(vec3(.29,-.32,1.)) : normalize(vec3(-.57,.18,.74));
    center=normalize(center+vec3(.14*terrainSeed.zw,0.));
    float radius=i==0 ? .203 : i==1 ? .10 : .081;
    float d=length(p-center)/radius + .29*grit+.19*(b.g-.5);
    float slope=dot(normalize(p-center),vLocalSun);
    rim+=slope*(.38*hill(d,1.21,.26)-.43*hill(d,.78,.23));
    rust*=.60+.40*smoothstep(.57,1.,d);
    lava+=hill(d,.78,.12)*.43+(1.-smoothstep(.0,.51,d))*.86;
  }
  rust+=vec3(1.,.72,.55)*(rim+grit*.42);
  vec4 ash=weather(p,vUV,vec2(2.,5.),vec2(time*.002,0.)+b.gb*.08);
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
  float sheet=tileData(center).g;
  float edge=.5-max(abs(z.x),dot(abs(z),vec2(.5,.8660254)));
  float size=mix(.024,.002,smoothstep(.31,.7,sheet));
  float cap=smoothstep(.63,.88,abs(p.y));
  float pixel=gridSpan(q);
  float ice=1.-stripe(edge,2.*size+.035,pixel,.12);
  vec3 base=mix(vec3(.025,.28,.37),vec3(.43,.91,.86),smoothstep(.29,.69,sheet+grit*.38));
  base=mix(base,vec3(.87,1.,.95),smoothstep(.39,.72,height+.26*grit));
  base+=ridge(edge-.046,.026,pixel)*vec3(.52,.85,.9)*(.34-z.x+z.y);
  light+=ice*relief(p,height,dot(N,E),daylight);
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
  vec4 a=weather(p,u,vec2(1.),vec2(.004*time,0.));
  vec4 b=weather(p,u,vec2(3.),a.gb*.18-vec2(.009*time,0.));
  vec4 c=weather(p,u,vec2(7.),b.gb*.064);
  float energy=a.g*.55+b.g*.29+c.g*.16;
  float strand=ridge(energy-.5,.069,pixelSpan(energy));
  float thread=b.r+.12*(c.g-.5);
  float web=ridge(thread-.49,.065,pixelSpan(thread));
  vec3 plasma=mix(vec3(.105,.014,.31),vec3(.61,.125,.92),smoothstep(.30,.58,energy));
  plasma+=vec3(.47,.24,.34)*strand;
  plasma+=vec3(.14,.37,.83)*web*(.35+strand);
  plasma+=vec3(.15,.10,.29)*(a.b+b.b+c.b-1.5);
  float pulse=.93+.07*cos(1.8*time);
  float polar=pow(abs(p.y),6.);
  col=plasma*(.36+.77*light)+vec3(.14,.28,.61)*polar;
  col+=vec3(.15,.55,.89)*pow(abs(p.y),24.)*pulse;
  col+=vec3(.09,.13,.27)*pulse;
  `,

  // A desert where dune crests and the shadows of high clouds move at different rates.
  rock+`
  float desert=height+.02*(b.b-.5);
  float ledge=stripe(fract(desert*14.+.21)-.5,.18,14.*pixelSpan(desert),.18);
  float phase=143.*p.y+12.*a.g+5.*b.g+time*.18;
  float ripple=wave(phase,pixelSpan(phase));
  vec3 sand=mix(vec3(.39,.12,.065),vec3(.98,.68,.28),smoothstep(.24,.66,desert));
  sand+=vec3(.29,.19,.09)*ledge+.12*grit+.035*ripple;
  sand=mix(sand,vec3(1.,.93,.73),smoothstep(.70,.84,desert));
  float salt=1.-smoothstep(.24,.29,desert);
  sand=mix(sand,vec3(.18,.6,.74),salt);
  light+=(1.-salt)*relief(p,height,dot(N,E),daylight);
  vec4 vapour=weather(p,vUV,vec2(3.,9.),vec2(.006*time,0.)+b.rg*.1);
  float wisps=smoothstep(.49,.86,vapour.g+.20*a.b-.1);
  col=mix(sand,vec3(1.,.90,.78),.52*wisps)*light;
  col+=vec3(.094,.036,.033)*(1.-daylight);
  `,

  // Tiers of a copper planet. Morning grazes the roofs and reveals the power grid.
  rock+`
  vec2 q=vUV*vec2(36.,20.);
  vec2 tile=fract(q)-.5;
  float cell=tileData((floor(q)+.5)/vec2(36.,20.)).b;
  float seam=max(abs(tile.x),abs(tile.y));
  float pixel=gridSpan(q);
  float metal=step(.44,cell);
  vec3 base=mix(vec3(.08,.15,.24),vec3(.86,.46,.31),metal);
  base+=.10*grit+.65*(cell-.54);
  base=mix(vec3(.4,.25,.23),base,smoothstep(0.,max(.0001,.8*pixel),.5-seam));
  vec2 sub=fract(q*4.)-.5;
  float traces=stripe(abs(sub.x)-.44,.065,4.*pixelSpan(q.x),.13)*smoothstep(.57,.67,b.b);
  traces+=stripe(seam-.44,.036,pixel,.126)*smoothstep(.38,.68,a.g);
  float line=stripe(seam-.49,.028,pixel,.091);
  float flash=pow(max(0.,dot(reflect(-L,N),E)),43.);
  float beacon=ridge(length(tile)-.12,.06,pixel)*step(.63,cell);
  col=base*light*(1.-line*.88)+vec3(.47,.84,1.)*flash;
  col+=vec3(.13,.81,1.)*traces*(1.-.72*daylight);
  col+=vec3(1.,.72,.25)*beacon*(.62+.28*sin(time+q.y));
  ${optics?'col=mix(col,orbPort(p,vec3(.52,.37,.32),mu,grit),capWeight(p));':''}
  `,

  // Ocean, shallows and cloud banks with two rotating eyes.
  rock+`
  float reef=smoothstep(.48,.66,height);
  vec3 sea=mix(vec3(.012,.071,.26),vec3(.026,.75,.72),reef);
  sea+=.13*grit;
  vec2 uv=cyclone(vUV,vec2(.203,.63)+.062*terrainSeed.zw,.22,7.3+.34*sin(.21*time),1.23);
  uv=cyclone(uv,vec2(.39,.42)-.054*terrainSeed.wz,.18,-8.,1.5);
  vec4 f=weather(p,uv,vec2(4.,8.),vec2(.004*time,0.));
  float front=weather(p,uv,vec2(10.,14.),f.gb*.18).g;
  float opacity=smoothstep(.425,.69,.6*f.g+.22*front+.18*f.b);
  float polar=smoothstep(.88,.99,abs(p.y)+.10*(c.g-.5));
  float flash=pow(max(0.,dot(reflect(-L,N),E)),66.);
  sea+=vec3(.7,.83,1.)*flash;
  col=mix(sea,vec3(.87,.98,1.),max(opacity,polar))*light;
  col+=vec3(.01,.18,.25)*reef*(1.-daylight);
  `,

  // Narrow cloud ribbons pulled into a whirlpool below a pearl ring.
  `
  vec2 v=cyclone(vUV,vec2(.28,.48)+.12*terrainSeed.zw,.22,6.6,1.33);
  vec4 a=weather(p,v,vec2(2.,9.),vec2(.004*time,0.));
  vec4 b=weather(p,v,vec2(4.,11.),a.rg*.12);
  float band=v.y+.026*(b.g-.5)+.040*(a.g-.5);
  float db=pixelSpan(band);
  float zonal=.46+.29*sin(43.*band)+.13*wave(107.*band,107.*db)+.11*wave(230.*band,230.*db);
  col=mix(vec3(.49,.09,.17),vec3(1.,.58,.41),zonal);
  col=mix(col,vec3(1.,.92,.71),.92*smoothstep(.56,.8,zonal+.3*(a.b-.5)));
  col*=light;
  `,

  // Black basalt with a network of molten seams.
  rock+`
  float wall=.6*a.r+.31*b.g+.09*c.b;
  light+=relief(p,height,dot(N,E),daylight);
  float rift=ridge(wall-.52,.02,pixelSpan(wall))+.35*ridge(b.r-.62,.018,pixelSpan(b.r))*smoothstep(.42,.61,a.g);
  vec3 iron=mix(vec3(.072,.06,.105),vec3(.46,.47,.58),smoothstep(.32,.72,height+.2*grit));
  iron+=.10*grit+.08*wave(49.*height,49.*pixelSpan(height));
  col=iron*light+vec3(.056,.037,.083)*(1.-daylight);
  col+=vec3(1.,.43,.071)*rift*(.84+.22*sin(3.*p.y+time));
  `,

  // Pigment bands wrap around two storm systems like wet paint.
  `
  vec2 uv=cyclone(vUV,vec2(.216,.62)+.052*terrainSeed.zw,.30,-5.6,1.42);
  uv=cyclone(uv,vec2(.42,.43)-.085*terrainSeed.wz,.2,8.,1.38);
  vec4 a=weather(p,uv,vec2(2.),vec2(.004*time,0.));
  vec4 b=weather(p,uv,vec2(3.),a.gb*.19);
  float st=uv.y+.043*(a.g-.5)+.07*(b.g-.5);
  vec3 paint=.51+.4*cos(vec3(1.4,3.,.1)+26.*st+3.*b.r);
  float ds=pixelSpan(st);
  paint+=.15*wave(156.*st,156.*ds)+.28*stripe(fract(st*8.+.1)-.5,.21,8.*ds,.21);
  col=paint*(.15+.89*light)+vec3(.16,.044,.093)*(1.-daylight);
  `,

  // Etched sapphire with bright diagonal communication lanes.
  rock+`
  vec2 q=vUV*vec2(24.,14.);
  float diag=fract(q.x-q.y);
  float edge=min(diag,1.-diag);
  vec2 f=fract(q);
  float grid=min(min(f.x,1.-f.x),min(f.y,1.-f.y));
  vec2 site=(floor(q)+.25+.5*step(f.x,f.y))/vec2(24.,14.);
  float pixel=max(gridSpan(q),pixelSpan(q.x-q.y));
  float level=mix(.5,tileData(site).b,smoothstep(0.,max(.0001,.7*pixel),min(edge,grid)));
  vec3 crystal=mix(vec3(.05,.05,.27),vec3(.28,.67,1.),smoothstep(.25,.76,level));
  float line=stripe(min(edge,grid),.043,pixel,.124);
  float pulse=pow(max(0.,cos(time*1.2-q.y*.68+q.x*.52359878)),5.);
  col=crystal*(light+.23)+vec3(.026,.02,.14);
  col+=vec3(.32,.89,1.)*line*(.18+.8*pulse);
  ${optics?'col=mix(col,orbPort(p,vec3(.23,.5,.75),mu,grit),capWeight(p));':''}
  `,

  // Boreal valleys and mist rising over the lakes.
  rock+`
  float forest=shore(height,.4235,.0155);
  light+=forest*relief(p,height,dot(N,E),daylight);
  float high=smoothstep(.53,.73,height+grit*.14);
  vec3 leaves=mix(vec3(.036,.24,.18),vec3(.56,.75,.24),smoothstep(.23,.63,b.g+grit*.27));
  vec3 shore=mix(vec3(.013,.18,.29),vec3(.06,.64,.57),smoothstep(.29,.44,height));
  vec3 peak=mix(vec3(.47,.35,.23),vec3(.91,.94,.87),smoothstep(.63,.72,height+abs(p.y)*.052));
  vec3 ground=mix(mix(shore,leaves,forest),peak,high);
  float fog=smoothstep(.50,.83,weather(p,vUV,vec2(4.,11.),vec2(.004*time,0.)+a.gr*.12).g);
  col=mix(ground+grit*.11,vec3(.77,.92,.93),fog*.62)*light;
  col+=vec3(.024,.094,.102)*(1.-daylight);
  `,

  // Impact scars with raised sun-facing rims, concentric ejecta and ancient maria.
  rock+`
  vec3 regolith=mix(vec3(.25,.20,.25),vec3(.89,.71,.58),smoothstep(.29,.73,height));
  light+=relief(p,height,dot(N,E),daylight);
  float r=length(p-normalize(vec3(vec2(-.19,.27)+.24*terrainSeed.zw,1.)))+.023*grit;
  float rim=ridge(r-.54,.04,pixelSpan(r))+.4*ridge(r-.42,.021,pixelSpan(r));
  float basin=1.-smoothstep(.46,.54,r);
  regolith*=1.-basin*.38;
  regolith+=vec3(.45,.38,.27)*rim+.23*grit;
  for(int k=0;k<2;k++){
    vec2 tiles=vec2(18.,10.)*float(k+1);
    vec2 center=(floor(vUV*tiles)+.5)/tiles;
    vec4 cell=tileData(center);
    vec2 q=fract(vUV*tiles)-.5+(cell.rg-.5)*.34;
    float radius=.12+.21*cell.b;
    float edge=length(q)/radius;
    float pixel=gridSpan(vUV*tiles)/radius;
    regolith+=(1.-capWeight(p))*smoothstep(.39,.59,cell.g)*(ridge(edge-1.,.18,pixel)*(.18-.41*q.y)-.25*ridge(edge,1.,pixel));
  }
  col=regolith*light+vec3(.08,.044,.04)*(1.-daylight);
  `,

  // A winter aurora ripples over cirrus and a blue ice cap.
  rock+`
  float band=p.y+.06*(b.r-.5)+.015*grit;
  float polar=smoothstep(.49,.89,abs(band));
  vec3 land=mix(vec3(.026,.086,.21),vec3(.11,.55,.69),smoothstep(.18,.65,height));
  land+=.19*grit;
  vec3 frozen=mix(land,vec3(.85,.94,1.)+.17*grit,polar);
  light+=polar*relief(p,height,dot(N,E),daylight);
  float w=.09*sin(18.85*vUV.x+time*.48);
  float m=abs(band)+w;
  float curtains=hill(m,.59,.12)*(.5+.6*weather(p,vUV,vec2(17.,3.),vec2(time*.003)).b);
  col=frozen*light+vec3(.053,.86,.61)*curtains*(1.-daylight*.71);
  col+=vec3(.19,.16,.77)*hill(m,.72,.115)*(1.-daylight);
  `
];

const skyColors=[
  [.18,.61,1.], [1.,.53,.46], [1.,.34,.11], [.23,1.,.76], [.44,.25,1.],
  [1.,.54,.13], [.18,.67,1.], [.09,.92,.85], [1.,.43,.28], [.94,.41,.18],
  [1.,.35,.73], [.31,.61,1.], [.64,.98,.67], [.86,.75,.61], [.23,.77,1.]
];
function ground(index) {
  const ringed=[1,8,9,14].includes(index);
  return shared + terrain + (ringed?rings:'') + `
uniform vec3 sky;
uniform mat3 hue;
void main() {
  vec3 N=normalize(vN), E=isOrthographic?vec3(0.,0.,1.):normalize(vEye), L=normalize(vSun), p=normalize(vPoint);
  float mu=dot(N,L);
  float daylight=smoothstep(-.19,.18,mu);
  float light=${optics?'orbDiffuse(mu)':'.085+.94*sqrt(max(mu,0.))+.10*daylight'};
  vec3 col;
  {
    ${surfaces[index]}
  }
  ${ringed?`
  // Intersect the ray toward the sun with the ring's own equatorial
  // plane. Soft edges and an incidence term handle grazing light.
  float sy=vLocalSun.y;
  float t=-p.y/((sy<0.?-1.:1.)*max(.003,abs(sy)));
  float radial=length(p+t*vLocalSun);
  float shadow=belt(radial)*smoothstep(${index===14?'1.48':'1.13'},${index===14?'1.50':'1.16'},radial)
               *(1.-smoothstep(${index===9?'1.39,1.41':'1.68,1.70'},radial));
  col*=1.-.55*shadow*step(0.,t)*smoothstep(.01,.12,abs(sy))*daylight;`:''}
  ${optics?`
  col=orbAir(col,sky,mu,dot(N,E),${index===4?'1.':'0.'});`:`
  float rim=1.-sat(dot(N,E));
  float exposed=${index===4?'.92':'.18+.88*smoothstep(-.31,.43,mu)'};
  col+=sky*(.26*rim*rim+.83*pow(rim,5.))*exposed;
  col+=vec3(.73,.89,1.)*pow(rim,10.)*.61*exposed;
  `}
  vec3 rgb=hue*clamp(col,0.,1.);
  // Gamut compression gives a hue-shifted sea or rock a visible dark side.
  float floorRGB=min(0.,min(rgb.r,min(rgb.g,rgb.b)));
  float luma=dot(clamp(col,0.,1.),vec3(.213,.715,.072));
  rgb=mix(vec3(luma),rgb,luma/max(.00001,luma-floorRGB));
  gl_FragColor=vec4(rgb*exposure,1.);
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
uniform float strength, exposure;
uniform mat3 hue;
varying vec3 ray, center, sun;
void main(){
  vec3 dir=isOrthographic ? vec3(0.,0.,-1.) : normalize(ray);
  vec3 closest=isOrthographic ? vec3(ray.xy-center.xy,0.) : dir*dot(center,dir)-center;
  float d=max(0.,length(closest)-1.);
  float light=.22+.78*smoothstep(-.48,.37,dot(sun,normalize(closest)));
  float a=exp(-d*28.)*(.83+.14*exp(-d*48.))*(1.-smoothstep(.085,.13,d));
  gl_FragColor=vec4(exposure*(hue*sky+vec3(.42,.44,.31)*exp(-d*102.)),a*mix(light,1.,strength));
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
  gl_FragColor=vec4(exposure*dust*(.21+.79*lit)*threads,gap*threads*.92);
}`;

const moon=shared+`
${optics?.glsl||''}
void main(){
  float mu=dot(normalize(vN),vSun);
  ${optics?`
  float light=orbDiffuse(mu);
  vec3 p=normalize(vPoint);
  vec4 a=orbStrata(atlas,p,1.,terrainSeed.xy);
  vec4 b=orbStrata(atlas,p,2.,terrainSeed.xy+a.gb*.07);`:`
  float light=.11+.90*sqrt(max(mu,0.));
  vec4 a=tex(vUV), b=tex(vUV*2.+a.gb*.07);`}
  vec3 stone=mix(vec3(.22,.37,.44),vec3(.97,.99,.88),a.r+.14*(b.g-.5)+.35*(a.b-.5));
  gl_FragColor=vec4(exposure*light*stone,1.);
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
uniform float time,exposure;
varying vec2 strip;
void main() {
  bool jet=strip.y>1.;
  float t=jet?strip.y-2.:strip.y;
  float core=pow(max(0.,1.-abs(strip.x)),jet?1.8:2.4);
  float wave=.68+.32*sin(t*13.-2.*time);
  float alpha=jet?(1.-t)*.83:.74*smoothstep(0.,.12,t)*(1.-smoothstep(.84,1.,t));
  vec3 color=mix(vec3(.45,.09,.98),vec3(.52,.90,1.),jet?.85:.5*core+.39*wave);
  gl_FragColor=vec4(color*exposure,alpha*core*wave);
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
// Vary each family with independent atlas offsets, terrain warp and weather.
// The original fifteen worlds keep their familiar landmarks.
function terrainSeed(T,index,variant) {
  if(!variant)return new T.Vector4(0,0,0,0);
  let seed=Math.imul(variant,0x9e3779b1)^Math.imul(index+1,0x85ebca6b);
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  return new T.Vector4(.08+.84*random(),.08+.84*random(),2*random()-1,2*random()-1);
}

function prepareTerrain(T,material) {
  const viewport=new T.Vector4();
  let lastRenderer;
  material.onBeforeRender=function(renderer,scene,camera,geometry,object) {
    if(renderer!==lastRenderer) {
      lastRenderer=renderer;
      const webgl2=renderer.capabilities.isWebGL2;
      this.extensions.derivatives=!webgl2&&renderer.extensions.has('OES_standard_derivatives');
      if(webgl2||this.extensions.derivatives)this.defines.MC_PLANET_DERIVATIVES=1;
      else delete this.defines.MC_PLANET_DERIVATIVES;
      this.needsUpdate=true;
    }
    // Use the active viewport in physical pixels, including tiled exports.
    const pixels=renderer.getCurrentViewport(viewport).w;
    const depth=camera.isOrthographicCamera?1:Math.max(.01,-object.modelViewMatrix.elements[14]);
    const diameter=pixels*Math.abs(camera.projectionMatrix.elements[5])*object.matrixWorld.getMaxScaleOnAxis()/depth;
    this.uniforms.closeDetail.value=T.MathUtils.smoothstep(diameter,160,500);
  };
}
function build(T,index,variant=0,options={}) {
  if (!Number.isInteger(index) || index<0 || index>=surfaces.length) index=0;
  const object=new T.Group(), axis=new T.Group();
  object.add(axis);
  axis.rotation.order='ZXY';
  axis.rotation.z=[-.25,.36,.18,-.42,-.51,.49,-.28,.17,-.39,.61,-.5,.38,-.16,.09,.44][index];
  axis.rotation.x=[.13,.29,-.14,.08,.11,-.33,.2,-.24,.33,-.18,.27,.14,-.3,.27,.23][index];
  const map=new T.DataTexture(noisePixels(),width,height,T.RGBAFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  const uniforms={atlas:{value:map},exposure:{value:options.dormant ? .84 : 1},time:{value:0},hue:{value:palette(T,variant*137.51*Math.PI/180)},
    terrainSeed:{value:terrainSeed(T,index,variant)},closeDetail:{value:0},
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
  prepareTerrain(T,body.material);
  const sky=mesh(new T.SphereGeometry(1.13,80,48),haloFragment,
    {side:T.BackSide,transparent:true,depthWrite:false},haloVertex);
  sky.renderOrder=1;
  const moons=[];
  let field;
  if([1,8,9,14].includes(index)) {
    const ring=mesh(new T.RingGeometry(index===14?1.48:1.13,index===9?1.41:1.70,144),dust,
      {side:T.DoubleSide,transparent:true,depthWrite:false});
    ring.rotation.x=Math.PI/2;
    ring.renderOrder=2;
    ring.material.forceSinglePass=true;
  }
  if([3,13].includes(index)) {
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
    body.rotation.y=variant*.79+t*[.049,.040,.057,.048,.095,.035,.046,.053,.061,.04,.057,.061,.041,.035,.048][index];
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
// Prepare the atlas while the page is idle, before the first planet needs it.
function warm(left) {
  work ||= noiseSteps();
  do work.next(); while (!atlas && left?.timeRemaining()>8);
  if (!atlas) root.requestIdleCallback(warm);
}
if (root.requestIdleCallback) root.addEventListener?.('load',()=>root.setTimeout(()=>root.requestIdleCallback(warm),1500),{once:true});
root.MCPlanet={build};
})(window);
