/* The ion bench. Published equations, run on the learner's own settings.

   Part 1, ions at rest
   - Nernst: E = (RT/zF) ln(outside/inside). Neuronal Dynamics, section 2.1.
   - Goldman-Hodgkin-Katz (GHK) voltage: Hodgkin & Katz 1949, eq. 4. The start
     concentrations and permeability ratios are theirs, for squid axon.
   - GHK current: Alvarez & Latorre 2017, eq. 1.
   Part 2, the action potential
   - Hodgkin & Huxley 1952, eqs 7, 12, 13, 15, 16, 20, 21, 23, 24, 26 and Table 3,
     for squid axon at 6.3 C. Rates multiply by 3 for each 10 C.
   - The paper counts depolarization as negative. Here u = -V, so up is less
     negative inside. u is in mV above rest. The bench has no absolute resting
     voltage, because the 1952 equations do not give one.
   - The patch of axon is uniform. Nothing travels along it.
   Part 1 and Part 2 come from different studies. Neither feeds the other,
   except that `sodium` moves the sodium Nernst potential by RT/F ln(fraction),
   which is Hodgkin & Katz 1949, eq. 2.

   A spike is a peak of at least 60 mV above rest that the membrane climbs to by
   itself, by at least 5 mV after any shock. That rule belongs to this bench.

   Saved runs are graded again on every load. After release, never change a
   number, the step or the spike rule. qa/stem/check-ion-bench.cjs compares all
   of this with separate code and with the 1952 paper. */
(function(w){
 'use strict';
 const R=8.314462618,F=96485.33212;
 const unit=T=>1000*R*(T+273.15)/F;
 const nernst=(z,out,ins,T=20)=>unit(T)/z*Math.log(out/ins);
 const ghk=x=>unit(x.temp)*Math.log((x.pk*x.ko+x.pna*x.nao+x.pcl*x.cli)/(x.pk*x.ki+x.pna*x.nai+x.pcl*x.clo));
 // Outward positive, in units of permeability x concentration x F.
 function current(p,z,out,ins,v,T=20){
   const a=z*v/unit(T);
   if(Math.abs(a)<1e-6)return p*z*(ins-out+a*(ins+out)/2);
   return p*z*a*(ins-out*Math.exp(-a))/(1-Math.exp(-a));
 }

 const AXON=Object.freeze({c:1,gna:120,gk:36,gl:.3,ena:115,ek:-12,el:10.613,step:.01});
 const slope=x=>Math.abs(x)<1e-7?1-x/2:x/(Math.exp(x)-1);
 const rates=u=>[slope((25-u)/10),4*Math.exp(-u/18),.07*Math.exp(-u/20),1/(Math.exp((30-u)/10)+1),
   .1*slope((10-u)/10),.125*Math.exp(-u/80)];
 const rest=(u=0)=>{const [am,bm,ah,bh,an,bn]=rates(u);return [am/(am+bm),ah/(ah+bh),an/(an+bn)]};
 const cache=new Map();
 // shocks: [[ms, mV], ...]. A shock moves the voltage at once: charge / capacity.
 function axon({shocks=[],drive=0,temp=6.3,sodium=1,ms=20}={}){
   const key=JSON.stringify([shocks,drive,temp,sodium,ms]);
   if(cache.has(key))return cache.get(key);
   const {c,gna,gk,gl,ek,el,step:h}=AXON,ena=AXON.ena+unit(temp)*Math.log(sodium),q=3**((temp-6.3)/10);
   const kicks=new Map(shocks.map(([t,mv])=>[Math.round(t/h),mv]));
   // Classical fourth-order Runge-Kutta, written out so a long train stays quick.
   const steps=Math.round(ms/h),u=new Float64Array(steps+1),d=[0,0,0,0];
   const slopes=(v,m,s,n)=>{
     const am=slope((25-v)/10),bm=4*Math.exp(-v/18),as=.07*Math.exp(-v/20),bs=1/(Math.exp((30-v)/10)+1);
     const an=.1*slope((10-v)/10),bn=.125*Math.exp(-v/80);
     d[0]=(drive-gna*m*m*m*s*(v-ena)-gk*n*n*n*n*(v-ek)-gl*(v-el))/c;
     d[1]=q*(am*(1-m)-bm*m);d[2]=q*(as*(1-s)-bs*s);d[3]=q*(an*(1-n)-bn*n);
   };
   let v=0,[m,s,n]=rest(),open=0;
   for(let i=0;i<=steps;i++){
     if(kicks.has(i))v+=kicks.get(i);
     u[i]=v;open=Math.max(open,gna*m*m*m*s+gk*n*n*n*n+gl);
     slopes(v,m,s,n);const [v1,m1,s1,n1]=d;
     slopes(v+h/2*v1,m+h/2*m1,s+h/2*s1,n+h/2*n1);const [v2,m2,s2,n2]=d;
     slopes(v+h/2*v2,m+h/2*m2,s+h/2*s2,n+h/2*n2);const [v3,m3,s3,n3]=d;
     slopes(v+h*v3,m+h*m3,s+h*s3,n+h*n3);
     v+=h/6*(v1+2*v2+2*v3+d[0]);m+=h/6*(m1+2*m2+2*m3+d[1]);s+=h/6*(s1+2*s2+2*s3+d[2]);n+=h/6*(n1+2*n2+2*n3+d[3]);
   }
   const out={u,open,ena,step:h,ms};
   if(cache.size>30)cache.delete(cache.keys().next().value);
   cache.set(key,out);
   return out;
 }
 function peaks(run,from=0){
   const {u,step}=run,found=[];
   let low=Infinity;
   for(let i=Math.round(from/step);i<u.length-1;i++){
     low=Math.min(low,u[i]);
     if(i&&u[i]>u[i-1]&&u[i]>=u[i+1]){
       if(u[i]>=60&&u[i]-low>=5)found.push({at:i*step,height:u[i]});
       low=u[i];
     }
   }
   return found;
 }
 const top=(run,from=0)=>{
   const i0=Math.round(from/run.step);
   let best=-Infinity;for(let i=i0;i<run.u.length;i++)best=Math.max(best,run.u[i]);
   return best;
 };

 /* Pictures. Every line and marker has a word beside it, never colour alone. */
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const say=(n,digits=0)=>{const s=Math.abs(n).toFixed(digits);return (n<0&&+s?'−':'')+s};
 const MINT='#83f4e4',GOLD='#ffd27e',SKY='#a9c8ff',INK='#dbe9fa',GRID='#33506e';
 const txt=(x,y,s,o={})=>`<text x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" fill="${o.c||INK}" font-size="${o.size||15}" text-anchor="${o.at||'start'}"${o.bold?' font-weight="700"':''}>${esc(s)}</text>`;
 const ln=(x1,y1,x2,y2,c=GRID,wide=1,dash='')=>`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${c}" stroke-width="${wide}" fill="none"${dash?` stroke-dasharray="${dash}"`:''}/>`;
 const svg=(h,body,label)=>`<svg viewBox="0 0 400 ${h}" role="img" aria-label="${esc(label)}" font-family="system-ui,sans-serif">${body}</svg>`;
 const shape=(kind,x,y,c)=>kind==='square'?`<rect x="${(x-6).toFixed(1)}" y="${y-6}" width="12" height="12" fill="${c}"/>`:
   kind==='diamond'?`<path d="M${x.toFixed(1)} ${y-8}l8 8-8 8-8-8z" fill="${c}"/>`:`<circle cx="${x.toFixed(1)}" cy="${y}" r="6.5" fill="${c}"/>`;
 // One voltage per row on a shared scale, so labels never collide.
 function ladder(rows,label){
   const all=rows.map(r=>r.v),lo=Math.min(-120,...all.map(v=>Math.floor(v/40)*40)),hi=Math.max(80,...all.map(v=>Math.ceil(v/40)*40));
   const x=v=>24+352*(v-lo)/(hi-lo),h=48+rows.length*46;
   let g='';
   for(let v=lo;v<=hi;v+=40)g+=ln(x(v),12,x(v),h-30)+txt(x(v),h-12,say(v),{at:'middle',size:14});
   rows.forEach((r,i)=>{
     const y=44+i*46;
     g+=ln(24,y,376,y,GRID)+txt(24,y-13,r.name+'  '+say(r.v,1)+' mV',{c:r.c||INK,bold:r.bold})+
       (r.from===undefined?'':ln(x(r.from),y,x(r.v),y,r.c||INK,3)+`<circle cx="${x(r.from).toFixed(1)}" cy="${y}" r="5" fill="none" stroke="${INK}" stroke-width="2"/>`)+
       shape(r.mark||'circle',x(r.v),y,r.c||INK);
   });
   return svg(h,g,label);
 }
 // lines: [{name, xs, ys, dash, c}]
 function plot({lines,xname,yname,label,marks=[],levels=[]}){
   const xs=lines.flatMap(l=>[l.xs[0],l.xs.at(-1)]),flat=lines.flatMap(l=>Array.from(l.ys)).concat(levels.map(l=>l.y),marks.map(m=>m.y));
   const x0=Math.min(...xs),x1=Math.max(...xs);
   let lo=Infinity,hi=-Infinity;for(const v of flat){if(v<lo)lo=v;if(v>hi)hi=v}
   const nice=span=>{const p=10**Math.floor(Math.log10(span));return [.1,.2,.5,1,2,5,10].map(k=>k*p).find(s=>span/s<=6.5)};
   const dy=nice(hi-lo||1),dx=nice(x1-x0||1);
   lo=Math.floor(lo/dy)*dy;hi=Math.ceil(hi/dy)*dy;
   const X=v=>50+336*(v-x0)/(x1-x0||1),Y=v=>206-176*(v-lo)/(hi-lo||1),tidy=v=>say(+v.toFixed(6),(String(+v.toFixed(6)).split('.')[1]||'').length);
   let g=txt(8,16,yname,{size:14})+txt(386,246,xname,{at:'end',size:14});
   for(let v=lo;v<=hi+dy/1e6;v+=dy)g+=ln(50,Y(v),386,Y(v))+txt(44,Y(v)+5,tidy(v),{at:'end',size:14});
   for(let v=Math.ceil(x0/dx)*dx;v<=x1+dx/1e6;v+=dx)g+=ln(X(v),206,X(v),211,INK)+txt(X(v),227,tidy(v),{at:'middle',size:14});
   for(const l of levels)g+=ln(50,Y(l.y),386,Y(l.y),SKY,1.5,'2 5')+txt(384,Y(l.y)-5,l.name,{at:'end',size:14,c:SKY});
   g+='<g class="el-trace">'+lines.map(l=>{
     const n=l.ys.length,skip=Math.max(1,Math.floor(n/700));let d='',last='';
     // Keep the highest and lowest point of each group so thinning never trims a spike.
     for(let i=0;i<n;i+=skip){
       let a=i,b=i;for(let j=i;j<Math.min(n,i+skip);j++){if(l.ys[j]<l.ys[a])a=j;if(l.ys[j]>l.ys[b])b=j}
       for(const j of a===b?[a]:a<b?[a,b]:[b,a]){last=X(l.xs[j]).toFixed(1)+' '+Y(l.ys[j]).toFixed(1);d+=(d?'L':'M')+last}
     }
     return `<path d="${d}" stroke="${l.c||MINT}" stroke-width="2.6" fill="none" stroke-linejoin="round"${l.dash?' stroke-dasharray="7 5"':''}/>`;
   }).join('')+'</g>';
   for(const m of marks)g+=shape(m.mark||'circle',X(m.x),Y(m.y),m.c||GOLD);
   g+=lines.map((l,i)=>{const y=272+i*22;return ln(50,y-5,84,y-5,l.c||MINT,2.6,l.dash?'7 5':'')+txt(92,y,l.name,{size:14})}).join('');
   return svg(272+lines.length*22,g,label);
 }
 const times=run=>Array.from(run.u,(_,i)=>i*run.step);
 const voltage=(pair,label,levels=[])=>plot({label,levels,xname:'Time, ms',yname:'mV above rest',
   lines:pair.map(([name,run],i)=>({name,xs:times(run),ys:run.u,dash:i===0&&pair.length>1,c:i===0&&pair.length>1?GOLD:MINT}))});

 const IONS={'K+':1,'Na+':1,'Cl−':-1};
 const sea=Object.freeze({ko:10,nao:455,clo:540,ki:345,nai:72,cli:61,pk:1,pna:.04,pcl:.45,temp:20});
 const flips=(a,b)=>Object.keys(b).filter(k=>a[k]!==b[k]);
 /* Each kind: inputs (id and default), run(x, start) for the numbers a lesson
    can use in its expressions, art(x, start) for the drawing. */
 const kinds={
  nernst:{
   inputs:{ion:'K+',out:10,in:345,volts:-60,temp:20},
   run(x){
     const z=IONS[x.ion],e=nernst(z,x.out,x.in,x.temp),drive=x.volts-e;
     return {z,e,drive,chem:Math.sign(x.out-x.in),elec:-Math.sign(z*x.volts)||0,push:Math.abs(drive)<2?0:-Math.sign(z*drive)};
   },
   art(x){
     const r=this.run(x);
     return ladder([{name:x.ion+' Nernst potential',v:r.e,c:GOLD,mark:'diamond'},{name:'Membrane voltage',v:x.volts,c:MINT,bold:true,from:r.e}],
       `${x.ion} Nernst potential ${say(r.e,1)} mV. Membrane voltage ${say(x.volts)} mV. Driving force ${say(r.drive,1)} mV.`);
   }
  },
  conductance:{
   inputs:{ko:10,ki:345,pk:1,volts:-40,temp:20},
   run(x,start){
     const of=y=>{const e=nernst(1,y.ko,y.ki,y.temp),i=current(y.pk,1,y.ko,y.ki,y.volts,y.temp);return {e,drive:y.volts-e,i,g:i/(y.volts-e)}};
     const now=of(x),was=of(start);
     return {e:now.e,drive:now.drive,flow:now.i/was.i,conductance:now.g/was.g,permeability:x.pk/start.pk};
   },
   art(x,start){
     const unitFlow=current(start.pk,1,start.ko,start.ki,start.volts,start.temp),xs=Array.from({length:71},(_,i)=>-120+2*i);
     const line=y=>xs.map(v=>current(y.pk,1,y.ko,y.ki,v,y.temp)/unitFlow),r=this.run(x,start);
     return plot({label:`K+ current against voltage. At ${say(x.volts)} mV the current is ${say(r.flow,2)} times the starting current.`,
       xname:'Membrane voltage, mV',yname:'K+ current, × start (outward up)',levels:[{y:0,name:'No net current'}],
       lines:[{name:'Starting settings',xs,ys:line(start),dash:true,c:GOLD},{name:'Your settings',xs,ys:line(x)}],
       marks:[{x:x.volts,y:r.flow,c:MINT}]});
   }
  },
  ghk:{
   inputs:sea,
   run(x,start){
     const v=ghk(x),was=ghk(start),alone=flips(x,start).map(k=>ghk({...start,[k]:x[k]})-was);
     return {rest:v,was,shift:v-was,ek:nernst(1,x.ko,x.ki,x.temp),ena:nernst(1,x.nao,x.nai,x.temp),ecl:nernst(-1,x.clo,x.cli,x.temp),
       changed:alone.length,ups:alone.filter(d=>d>0).length,downs:alone.filter(d=>d<0).length};
   },
   art(x,start){
     const r=this.run(x,start);
     return ladder([{name:'K+ Nernst potential',v:r.ek,c:GOLD,mark:'diamond'},{name:'Na+ Nernst potential',v:r.ena,c:SKY,mark:'square'},
       {name:'Cl− Nernst potential',v:r.ecl,mark:'diamond'},{name:'Resting voltage',v:r.rest,c:MINT,bold:true,from:r.was}],
       `Resting voltage ${say(r.rest,1)} mV, from ${say(r.was,1)} at the start. Nernst potentials: K+ ${say(r.ek,1)}, Na+ ${say(r.ena,1)}, Cl− ${say(r.ecl,1)} mV.`);
   }
  },
  threshold:{
   inputs:{a:4,b:20,temp:6.3},
   runs:x=>[x.a,x.b].map(mv=>axon({shocks:[[0,mv]],temp:x.temp,ms:12})),
   run(x){
     const [a,b]=this.runs(x);
     return {firesa:peaks(a).length?1:0,firesb:peaks(b).length?1:0,topa:top(a),topb:top(b),gap:x.b-x.a};
   },
   art(x){
     const r=this.run(x);
     return voltage([[`Shock A, ${x.a} mV`,this.runs(x)[0]],[`Shock B, ${x.b} mV`,this.runs(x)[1]]],
       `Shock A ${r.firesa?'fires a spike':'fades'}, highest ${say(r.topa,1)} mV above rest. Shock B ${r.firesb?'fires a spike':'fades'}, highest ${say(r.topb,1)} mV.`);
   }
  },
  shape:{
   inputs:{sodium:100,shock:15,temp:6.3},
   one:x=>axon({shocks:[[0,x.shock]],temp:x.temp,sodium:x.sodium/100,ms:12}),
   run(x,start){
     const a=this.one(start),b=this.one(x),peak=top(b);
     return {peak,was:top(a),change:peak-top(a),ena:b.ena,below:b.ena-peak,dip:-Math.min(...b.u)};
   },
   art(x,start){
     const r=this.run(x,start);
     return voltage([['Starting settings',this.one(start)],['Your settings',this.one(x)]],
       `Your spike peaks ${say(r.peak,1)} mV above rest. The starting spike peaks at ${say(r.was,1)}. Your Na+ Nernst potential is ${say(r.ena,1)} mV above rest.`,
       [{y:r.ena,name:'Your Na+ Nernst potential'}]);
   }
  },
  recovery:{
   inputs:{delay:15,first:15,strong:30,temp:6.3},
   runs:x=>[x.first,x.strong].map(mv=>axon({shocks:[[0,x.first],[x.delay,mv]],temp:x.temp,ms:x.delay+12})),
   run(x){
     const [a,b]=this.runs(x).map(r=>peaks(r,x.delay)[0]);
     return {againa:a?1:0,againb:b?1:0,peaka:a?.height||0,peakb:b?.height||0,first:top(this.runs(x)[0])};
   },
   art(x){
     const r=this.run(x),out=(yes,h)=>yes?`fires again, peak ${say(h,1)} mV`:'does not fire again';
     return voltage([[`Second shock ${x.first} mV`,this.runs(x)[0]],[`Second shock ${x.strong} mV`,this.runs(x)[1]]],
       `Second shock at ${x.delay} ms. With ${x.first} mV the axon ${out(r.againa,r.peaka)}. With ${x.strong} mV it ${out(r.againb,r.peakb)}.`);
   }
  },
  train:{
   inputs:{a:2,b:4,temp:6.3,ms:200},
   runs:x=>[x.a,x.b].map(drive=>axon({drive,temp:x.temp,ms:x.ms})),
   run(x){
     const read=run=>{const p=peaks(run),n=p.length;return {n,rate:n>2?1000/(p[n-1].at-p[n-2].at):0,height:n?p[n-1].height:0}};
     const [a,b]=this.runs(x).map(read);
     return {counta:a.n,countb:b.n,ratea:a.rate,rateb:b.rate,heighta:a.height,heightb:b.height};
   },
   art(x){
     const r=this.run(x);
     return voltage([[`Current A, ${x.a} µA/cm²`,this.runs(x)[0]],[`Current B, ${x.b} µA/cm²`,this.runs(x)[1]]],
       `In ${x.ms} ms, current A gives ${r.counta} spikes and current B gives ${r.countb}.`);
   }
  }
 };
 w.IonBench=Object.freeze({kinds:Object.freeze(kinds),plot,ladder,say,nernst,ghk,current,unit,axon,peaks,top,rest,rates,sea,AXON});
 if(typeof module!=='undefined'&&module.exports)module.exports=w.IonBench;
})(typeof window==='undefined'?globalThis:window);
