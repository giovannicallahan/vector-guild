/* Build the expected-result tables. `node gen-expected.js` rewrites them, run.js compares them. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const S=require('./sphere'),T=require('./terrain'),{round}=require('./lib');
const R3=require('./science-rescue'),W=require('./science-water'),P=require('./science-power'),L=require('./science-landing'),B=require('./science-plants'),X=require('./science-transit');
const v=(a,d=9)=>a.map(x=>round(x,d));
function traversal(){
  return {about:'Great-circle expectations on a flat 480 m sphere. Metres and degrees. Longitude at a pole is display only.',
    radius:S.R,circumference:round(S.CIRCUMFERENCE,6),eighth:round(S.CIRCUMFERENCE/8,6),
    limits:{closureMeters:1,headingDegrees:1},
    headingRule:'h(s) = h cos(s/R) - n sin(s/R). At half a lap the heading vector is reversed in space, which is still straight ahead.',
    holonomy:{path:'north pole, down to lat 0 lon 0, east to lon 90, back to the pole',headingTurnDegrees:90},
    routes:Object.fromEntries(Object.entries(S.routes).map(([k,r])=>[k,{about:r.about,start:{n:v(r.n),h:v(r.h)},antipode:v(S.mul(r.n,-1)),afterOneLap:{n:v(r.n),h:v(r.h)},afterTwoLaps:{n:v(r.n),h:v(r.h)},
      checkpoints:S.checkpoints(r).map(c=>{const pole=Math.abs(c.lat)>90-1e-7;return {eighth:c.eighth,s:round(c.s,4),n:v(c.n),h:v(c.h),lat:round(c.lat,6),lon:pole?null:Math.abs(Math.abs(c.lon)-180)<1e-6?180:round(c.lon,6)}})}]))};
}
function terrain(){
  const f=T.field(),out={about:'Seeded pelara-r01 circuits from lat 0 lon 0, integrated on the smooth height field until step halving agrees within 0.02 m. A lap fraction of 0 is the start.',
    seed:T.SEED,generatorVersion:'pelara-r01',tolerance:.05,surfaces:{raw:'true field, walking on the seabed',rendered:'land plus the kit seabed compression max(-0.24, 0.022 h)',seaLevel:'land plus a water surface at h = 0'},routes:{}};
  for(const k of ['equatorial','polar','inclined']){
    const r=S.routes[k],w=T.water(f,r);
    out.routes[k]={start:v(r.n),heading:v(r.h),pathLength:Object.fromEntries(Object.entries(T.SURFACES).map(([n,g])=>[n,round(T.pathLength(p=>g(f(p)),r).length,2)])),
      startsInWater:w.startsWet,wetFraction:round(w.wetFraction,4),waterEntries:w.crossings.filter(c=>c.into==='water').length,landings:w.crossings.filter(c=>c.into==='land').length,
      waterIntervalsLap:w.intervals.map(i=>v(i,6)),waterIntervalsMeters:w.intervals.map(i=>i.map(x=>round(x*S.CIRCUMFERENCE,2))),lowest:round(w.low,2),highest:round(w.high,2)};
  }
  const look=(lat,lon)=>{const r=L.headings(f,S.fromLatLon(lat,lon));return {lat,lon,acceptedHeadings:r.filter(x=>x==='ok').length,of:r.length,reasons:[...new Set(r.filter(x=>x!=='ok'))]}};
  const draw=require('./lib').rng(71);let land=0,good=0,south=0;
  for(let i=0;i<20000;i++){const y=draw.range(-1,1),o=draw.range(-Math.PI,Math.PI),c=Math.sqrt(1-y*y),n=[c*Math.sin(o),y,c*Math.cos(o)];if(f(n)<=.1)continue;land++;if(L.headings(f,n).includes('ok')){good++;if(n[2]<0)south++}}
  out.landing={limits:L.LIMITS,about:'Footprint only (dry feet, tilt, spread). Ramp foot, clearance and obstacles are not included.',
    sites:{R:look(16.5,12),B:look(14.75,5),S:look(15.5,6.05),F:look(18,-155),"R'":look(16.016,13.738),"B'":look(14.029,3.524)},
    landShareWithAnAcceptedHeading:round(good/land,3),shareOfThoseOnTheFarHemisphere:round(south/good,3),samples:20000};
  out.kitReport={equatorial9216:3117.79,polar9216:3079.61,inclined9216:3154.65,note:'The kit walks the faceted 92-cell mesh, whose triangles are about 5 to 10 m wide. That smooths the shortest noise octaves, so its paths differ from the smooth field.'};
  const kit=T.kit(),marks=kit?.anchors?.markers;
  if(marks)out.anchors=Object.fromEntries(Object.entries(marks).map(([k,m])=>{
    const at=L.support(p=>Math.max(0,f(p)),m.unit,Math.abs(m.unit[1])>.999?[1,0,0]:S.north(m.unit));
    return [k,{name:m.name,smoothHeight:round(T.rendered(f(m.unit)),4),rawHeight:round(f(m.unit),4),anchorsJsonHeight:m.reference_h_m,difference:round(T.rendered(f(m.unit))-m.reference_h_m,4),slopeUnderGearDegrees:round(at.slope,2),footUnevenness:round(at.twist,3)}]}));
  return out;
}
function science(){
  const d=W.desalinate(10,40,.6,.95),closed=W.simulate({...W.BASE}),open=W.simulate({...W.BASE,connected:false});
  const at=(h,i)=>Object.fromEntries(Object.entries(h[i].state).map(([k,x])=>[k,round(x,6)]));
  return {about:'Worked fixtures. Parameters are fictional teaching values unless a source is named in docs/genesis/CC-03-AUDIT.md.',
    rescue:{kite:[0,0],vale:[6,2],drift:[1,.5],time:4,valeAtTime:[10,4],velocity:R3.required([0,0],[6,2],[1,.5],4),missWhenAimedAtStart:round(Math.sqrt(20),9),tolerance:R3.TOLERANCE,floatAllowance:R3.EPS,
      acceptedSettings:Object.fromEntries([.5,.25,.1].map(step=>[step,R3.solutions([0,0],[6,2],[1,.5],4,{step,max:5}).map(u=>v(u,3))]))},
    transit:{dipPercentByRadiusPercent:{10:1,20:4,30:9},contactsStellarRadii:{'k=0.2, b=0':X.contacts(.2),'k=0.2, b=0.5':Object.fromEntries(Object.entries(X.contacts(.2,.5)).map(([k,x])=>[k,typeof x==='number'?round(x,6):x]))},equalCompanion:{observedDipPercent:4.5,radiusPercent:30}},
    power:{capacity:P.CAPACITY,loads:P.LOADS,settings:P.table()},
    landing:{limits:L.LIMITS,limitsAre:'fictional; both inclusive; CC-04 must publish the real ones',gear:L.GEAR,flatModelDropOver50m:round(Math.hypot(50,480)-480,4)},
    water:{parameters:W.BASE,closedAfter48h:at(closed,48),openAfter48h:at(open,48),openLoss:round(open.reduce((n,h)=>n+(h.flows?.waterOut||0),0),6),desalination:{feed:{litres:10,mmolPerL:40},recovery:.6,rejection:.95,...Object.fromEntries(Object.entries(d).map(([k,x])=>[k,round(x,6)]))}},
    plants:{signs:B.SIGNS,smallestInstrumentSets:B.separating(),breakEvenLight:round(B.breakEven(10,1,14),6)}};
}
const build=()=>({'traversal.json':traversal(),'terrain.json':terrain(),'science.json':science()});
/* Numbers compare within tol, everything else exactly. Returns the first difference. */
function differs(a,b,tol,at=''){
  if(typeof a==='number'&&typeof b==='number')return Math.abs(a-b)<=tol?null:`${at}: ${a} and ${b}`;
  if(a&&b&&typeof a==='object'&&typeof b==='object'){
    const keys=new Set([...Object.keys(a),...Object.keys(b)]);
    for(const k of keys){const d=differs(a[k],b[k],tol,at+'/'+k);if(d)return d}
    return null;
  }
  return a===b?null:`${at}: ${JSON.stringify(a)} and ${JSON.stringify(b)}`;
}
module.exports={build,differs};
if(require.main===module){
  fs.mkdirSync(path.join(__dirname,'expected'),{recursive:true});
  for(const [name,data] of Object.entries(build())){fs.writeFileSync(path.join(__dirname,'expected',name),JSON.stringify(data,null,1)+'\n');console.log('wrote expected/'+name)}
}
