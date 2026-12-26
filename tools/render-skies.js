#!/usr/bin/env node
/* Original, deterministic sky survey. Each plate is sampled at 7680 × 4320.
   No network, browser, GPU or external pictures. Node 20+ and cwebp on PATH.
   node tools/render-skies.js [core space ...]   SKY_JOBS=2 by default. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {Worker,isMainThread,workerData}=require('node:worker_threads');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../game/orbit');
const color=t=>[0,2,4].map(k=>parseInt(t.slice(k,k+2),16));
// cool reflected light, excited gas, star nursery, density peak, inclination, form
const fields={
  core:       ['2250a3','874993','70e5ee',.40,.56,-.38,0],
  applied:    ['4f45a4','dc4a4a','fdbf80',.62,.43, .40,1],
  beyond:     ['144f85','834673','38e6c8',.33,.45, .38,2],
  math:       ['1256a7','9b2d61','74cafa',.31,.36,-.57,0],
  chance:     ['583baf','c7478b','ffbe77',.58,.37, .29,1],
  science:    ['245297','fa4837','ffd796',.38,.56, .59,2],
  proof:      ['195085','357f9e','69ffd2',.63,.44,-.61,0],
  quantum:    ['2533b5','b22ece','93c9ff',.39,.43,-.72,2],
  space:      ['473cad','e6442a','ffa35d',.62,.56, .64,0],
  tech:       ['133ba4','a438c1','39c4eb',.44,.53,-.37,1],
  earth:      ['124e72','ce5224','74e5b8',.42,.29, .55,0],
  everyday:   ['482f88','c3384d','ffb977',.64,.57,-.71,2],
  engineering:['3342a9','f05919','ede3ab',.38,.57,-.23,1],
  creative:   ['1a6fa2','e74297','ffaca8',.44,.43, .79,2],
  digital:    ['173ab7','7255ad','5cdbf9',.55,.35, .46,0],
  habitats:   ['154771','937116','5fe395',.43,.58,-.75,1],
  puzzles:    ['4d3da1','de3a44','ffcf65',.31,.34,-.62,0],
  travel:     ['154589','c0418a','6fefee',.49,.65, .67,1]
};
const W=7680,H=4320;
function survey(id){
  const [cool,warm,pearl,cx,cy,theta,form]=fields[id];
  const C=color(cool),E=color(warm),P=color(pearl);
  let state=0x9e3779b9;
  for(const ch of id)state=Math.imul(state^ch.charCodeAt(0),16777619);
  function random(){
    state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;
  }
  const raw=new Uint8ClampedArray(W*H*3);
  // Several decorrelated octave bands in a periodic field. The final
  // octave is re-sampled per output pixel, including at the sharp shocks.
  const N=512,atlas=new Float32Array(N*N);
  for(let n=8,a=.84;n<=N;n*=2,a*=.62){
    const f=Float32Array.from({length:n*n},()=>a*(2*random()-1));
    for(let j=0,k=0;j<N;j++){
      const v=j*n/N,y=v|0,m=y*n,b=((y+1)&(n-1))*n;
      let t=v-y;t*=t*(3-2*t);
      for(let i=0;i<N;i++){
        const u=i*n/N,x=u|0,q=(x+1)&(n-1);
        let r=u-x;r*=r*(3-2*r);
        atlas[k++]+=(1-t)*(f[m+x]*(1-r)+f[m+q]*r)+t*(f[b+x]*(1-r)+f[b+q]*r);
      }
    }
  }
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
    const l=i&511,h=(i+1)&511,u=(j&511)*512,v=((j+1)&511)*512;
    return (1-b)*(atlas[u+l]*(1-a)+atlas[u+h]*a)+b*(atlas[v+l]*(1-a)+atlas[v+h]*a);
  }
  const c=Math.cos(theta),s=Math.sin(theta),off=random()*505;
  const sq=x=>x*x,curve=x=>1/(1+x*x);
  const isHome=['core','applied','beyond'].includes(id);
  for(let y=0,p=0;y<H;y++){
    const dy=(y+.5)/H-cy;
    for(let x=0;x<W;x++){
      const dx=((x+.5)/W-cx)*W/H;
      const u=dx*c+dy*s,v=-dx*s+dy*c;
      const a=noise(158*u+off,208*v-42),b=noise(211*v+29,192*u+340);
      const tx=352*u+46*b+off,ty=452*v+70*a;
      const f=noise(tx,ty),g=noise(ty*1.73+90,tx*1.8+81);
      const k=noise(3.91*tx-12*g,3.64*ty+11*f),m=noise(4932*v+33*k,4123*u-67*g);
      const h=noise(9241*u+12*k+7*m,10016*v-13*f);
      const strands=.066*b+.028*f+.014*g+.007*k+.003*m+.0012*h;
      const z=v+.073*u*u+.103*a+strands;
      const band=1/(1+sq(4.4*z)+sq(1.11*u)),disk=1/(1+sq(11*z)+sq(1.82*u));
      const knot=1/(1+sq(11*(z+.014))+sq(4.1*u));
      const lane=z-.058*f+.014*g-.047*a+.007*m;
      const lane2=lane+.07-.026*b-.019*k;
      const smoke=(1-.94*curve(34*lane))*(1-.76*curve(56*lane2));
      const cloud=Math.max(.01,.92+.72*f+.52*g+.31*k+.16*m+.096*h);
      const dark=Math.max(0,.4+.65*g-.46*f-.37*k+.11*m);
      const dust=smoke/(1+2.2*dark*curve(11*lane));
      const fine=.53+.3*k+.22*m+.12*h;
      let ion=dust*disk*Math.max(0,.17+.85*b-.51*g+.12*k+.11*m)*(.36+.92*cloud);
      let shine=(.67*knot+.14*disk)*dust*cloud;
      let vapor=.036*band*(1.6+a)+(.20*band+.4*disk)*cloud*dust;
      const lip=.16*curve(181*(lane+.032+strands*.1))*disk*Math.max(0,fine+g);
      if(form!==0){
        const r=Math.sqrt(sq(u*(form===1?.75:1.17))+sq(v));
        const rim=r-.216+.57*strands+.018*a;
        const shell=Math.max(0,.58+.82*g-.23*a+.51*k+.3*m+.16*h)*(.33+.67*smoke);
        if(form===1){
          ion+=shell*.76*curve(rim*42);
          shine+=shell*.38*curve(91*(rim-.016));
          vapor+=.09*shell*curve(13*rim);
        }else{
          shine*=.5;
          shine+=.73*shell*curve(74*rim);
          vapor+=shell*.72*curve(37*(rim+.01));
          ion+=.45*shell*curve(70*(rim+.028));
        }
      }
      const white=12*disk*cloud*dust+14*lip;
      const r=C[0]*vapor+E[0]*(ion+lip)+P[0]*shine+white;
      const g1=C[1]*vapor+E[1]*(ion+lip)+P[1]*shine+white;
      const b1=C[2]*vapor+E[2]*(ion+lip)+P[2]*shine+white;
      const gain=(isHome?150:212)/(193+Math.max(r,g1,b1));
      const grain=(random()-.5)*(1.1+Math.min(5,.044*(g1+b1)));
      raw[p++]=2.7+r*gain+grain;raw[p++]=4.4+g1*gain+grain;raw[p++]=10.5+b1*gain+grain;
    }
  }
  const tints=['9ac8ff','b8dbff','dceaff','f8faff','fff0ca','ffc587','ff9660'].map(c=>color(c).map(v=>v/255));
  function star(x,y,flux,sigma,flare){
    const tint=tints[Math.floor(7*random()**1.45)],size=Math.ceil(flare||sigma*3);
    const reach=Math.max(1,flare*flare),fall=1/(2*sigma*sigma);
    for(let j=Math.max(0,Math.floor(y)-size);j<Math.min(H,y+size);j++){
      const dy=j-y;
      for(let i=Math.max(0,Math.floor(x)-size);i<Math.min(W,x+size);i++){
        const dx=i-x,d2=dx*dx+dy*dy;
        let v=Math.exp(-d2*fall);
        if(flare&&d2<reach){
          const halo=curve(Math.sqrt(d2)*7/flare);
          const spoke=curve(Math.min(Math.abs(dx),Math.abs(dy))*1.48);
          v+=sq(1-d2/reach)*(.123*halo+.28*spoke*Math.sqrt(halo));
        }
        const p=(j*W+i)*3,q=v*flux;
        raw[p]+=q*tint[0];raw[p+1]+=q*tint[1];raw[p+2]+=q*tint[2];
      }
    }
  }
  const scatter=()=>random()+random()+random()-1.5;
  // Resolved optical points, dark regions, small open and globular clusters.
  for(let i=0;i<325000;i++){
    let x=random(),y=random();
    if(i>108000){
      const a=(random()-.5)*2.44,b=scatter()*.35;
      x=cx+(a*c-b*s)*H/W;y=cy+a*s+b*c;
      if(x<0||x>=1||y<0||y>=1)continue;
    }
    x*=W;y*=H;
    const p=(W*(y|0)+(x|0))*3;
    const light=i<=108000 ? 1 : Math.min(1,(raw[p]+raw[p+1]+raw[p+2])/190);
    const r=random(),hot=r**19;
    star(x,y,light*(16+82*r*r+183*hot),.38+.49*r+.81*hot,r>.996?10+18*random():0);
  }
  for(let i=0;i<18;i++){
    const x=W*(.05+.9*random()),y=H*(.05+.9*random()),radius=34+random()*224;
    for(let j=0,n=200+random()*1560;j<n;j++){
      const d=radius*Math.pow(random(),.84);
      star(x+d*scatter(),y+d*scatter(),11+random()**3*91,.37+.46*random(),0);
    }
  }
  for(let i=0;i<36;i++)star(random()*W,random()*H,360+random()*330,1.4+random()*1.7,28+random()**2*60);
  return raw;
}
function encode(id,pixels,width,height,small=false){
  const dest=path.join(root,small?'':'deep','sky-'+id+'.webp');
  const args=['-quiet','-q',small?'90':'87','-m','4','-sharp_yuv','-metadata','none'];
  if(small)args.push('-resize','1620','2880');
  const input=Buffer.concat([Buffer.from('P6\n'+width+' '+height+'\n255\n'),Buffer.from(pixels.buffer)]);
  const out=spawnSync(process.env.CWEBP||'cwebp',args.concat(['-o',dest,'--','-']),{input,maxBuffer:20e6});
  if(out.status!==0)throw out.error||new Error(String(out.stderr));
  return fs.statSync(dest).size;
}
function bake(id){
  const a=survey(id);
  const full=encode(id,a,W,H),portrait=new Uint8Array(a.length);
  for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++){
    const j=((x+1)*H-1-y)*3;portrait[j]=a[p++];portrait[j+1]=a[p++];portrait[j+2]=a[p++];
  }
  const phone=encode(id,portrait,H,W,true);
  console.log(id,full,phone);
}
if(!isMainThread)bake(workerData);
else if(require.main===module){
  fs.mkdirSync(path.join(root,'deep'),{recursive:true});
  const ids=process.argv.length>2?process.argv.slice(2):Object.keys(fields);
  if(ids.some(k=>!Object.hasOwn(fields,k)))throw Error('Unknown field');
  function next(){
    if(!ids.length)return;
    const worker=new Worker(__filename,{workerData:ids.shift()});
    worker.on('exit',code=>{if(code)process.exitCode=code;else next()});
  }
  const jobs=Math.min(4,Math.max(1,Number(process.env.SKY_JOBS)||2),os.availableParallelism());
  for(let n=0;n<jobs;n++)next();
}
module.exports={fields};
