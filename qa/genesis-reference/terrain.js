/* pelara-r01 height reference and an independent path-length integrator.
   The field itself is DEFINED by the kit file genesis/world.js, so this is a re-expression of that
   definition, not an independent derivation. It never touches game/genesis/core. When the kit is
   on disk, kit() runs the original source and the suite checks this copy against it.
   Set GENESIS_KIT to the kit root if it is not beside the checkout. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const S=require('./sphere');
const SEED=847291,R=S.R;

function field(seed=SEED){
  let word=seed;
  const grid=new Float32Array(65536);
  for(let i=0;i<grid.length;i++){word=(Math.imul(1664525,word)+1013904223)>>>0;grid[i]=word/2147483648-1}
  const corner=(i,j,k)=>grid[(Math.imul(i,1271)^Math.imul(j,38123)^Math.imul(k,27521))&65535];
  const ease=t=>t*t*(3-2*t);
  function noise(p){
    const lo=p.map(Math.floor),w=p.map((x,i)=>ease(x-lo[i]));
    let sum=0;
    for(let c=0;c<8;c++){
      const b=[c&1,c>>1&1,c>>2&1];
      sum+=corner(lo[0]+b[0],lo[1]+b[1],lo[2]+b[2])*b.reduce((q,on,i)=>q*(on?w[i]:1-w[i]),1);
    }
    return sum;
  }
  const octave=(n,f)=>noise([n[0]*f+6.5,n[1]*f+8.3,n[2]*f+4.72]);
  return n=>{
    const base=octave(n,2.65)*.62+octave(n,5.4)*.36+octave(n,10.5)*.2+octave(n,20)*.092+octave(n,44)*.045+.055;
    const ridge=Math.max(0,1-Math.abs(octave(n,6.1))*2);
    return base*39+Math.max(0,base-.18)*ridge*67;
  };
}
/* The kit renders water by compressing the seabed: 2.2% of raw depth, never lower than -0.24 m. */
const rendered=h=>h>0?h:Math.max(-.24,h*.022);
const SURFACES={raw:h=>h,rendered,seaLevel:h=>Math.max(0,h)};

function kitRoot(){
  const guesses=[process.env.GENESIS_KIT,path.resolve(__dirname,'../../../Genesis-52-Team')].filter(Boolean);
  return guesses.find(p=>fs.existsSync(path.join(p,'genesis/world.js')))||null;
}
/* Run the kit source with its private generator exposed. The file on disk is not changed. */
function kit(){
  const root=kitRoot();
  if(!root)return null;
  const file=path.join(root,'genesis/world.js'),text=fs.readFileSync(file,'utf8');
  const patched=text.replace('const api={R,','const api={generator,R,');
  if(patched===text)throw Error('Kit world.js no longer has the expected export line');
  const module={exports:{}};
  vm.runInNewContext(patched,{module,Math,Float32Array,Float64Array},{filename:file});
  const anchors=path.join(root,'deliveries/CX-01/r01/anchors.json');
  return {root,sha256:require('node:crypto').createHash('sha256').update(text).digest('hex'),api:module.exports,
    anchors:fs.existsSync(anchors)?JSON.parse(fs.readFileSync(anchors,'utf8')):null};
}
/* Length of the surface curve above a great circle, by chord sums with step halving and one
   Richardson step. Stops when two extrapolated values agree within tol metres. */
function pathLength(height,route,{from=0,to=1,tol=.02,start=4096,limit=1<<20}={}){
  const point=t=>{const p=S.along(route,t*S.CIRCUMFERENCE);return S.mul(p.n,R+height(p.n))};
  const chord=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  let previous=null,extrapolated=null;
  for(let count=start;count<=limit;count*=2){
    let length=0,p=point(from);
    for(let i=1;i<=count;i++){const q=point(from+(to-from)*i/count);length+=chord(p,q);p=q}
    const next=previous===null?null:length+(length-previous)/3;
    if(extrapolated!==null&&Math.abs(next-extrapolated)<tol)return {length:next,count,error:Math.abs(next-extrapolated),converged:true};
    previous=length;extrapolated=next;
  }
  return {length:extrapolated,count:limit,error:NaN,converged:false};
}
/* Shoreline crossings as fractions of a lap, found by sampling then bisection on raw height. */
function water(raw,route,count=1<<16){
  const at=t=>raw(S.along(route,t*S.CIRCUMFERENCE).n);
  const crossings=[];
  let before=at(0),wet=before<0?1:0,low=before,high=before;
  for(let i=1;i<=count;i++){
    const now=at(i/count);
    if(i<count&&now<0)wet++;
    low=Math.min(low,now);high=Math.max(high,now);
    if((now<0)!==(before<0)){
      let a=(i-1)/count,b=i/count;
      const under=before<0;
      for(let k=0;k<50;k++){const m=(a+b)/2;if((at(m)<0)===under)a=m;else b=m}
      crossings.push({lap:(a+b)/2,into:now<0?'water':'land'});
    }
    before=now;
  }
  const startsWet=at(0)<0,intervals=[];
  let open=startsWet?0:null;
  for(const c of crossings){if(c.into==='water')open=c.lap;else{intervals.push([open,c.lap]);open=null}}
  if(open!==null)intervals.push([open,1]);
  return {startsWet,crossings,intervals,wetFraction:wet/count,low,high};
}
module.exports={SEED,field,rendered,SURFACES,kit,kitRoot,pathLength,water};
