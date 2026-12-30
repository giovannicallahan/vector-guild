/* Films and measurements share the same SVG transforms. Times are virtual. */
(function(w){
 'use strict';
 const esc=s=>w.MiraLab.esc(String(s));
 const signed=n=>Math.round(n*1000)/1000;
 const fixed=(n,k=1)=>Number(n.toFixed(k));
 const cue=t=>Math.min(3,Math.floor(t/4));
 const minmax=(x,a,b)=>Math.min(b,Math.max(a,x));
 const pond=id=>id==='M19'||id==='M21';
 const mechanical=id=>['M01','M06','M09','M10','M18'].includes(id);
 const laboratory=id=>['M02','M03','M04','M05','M07','M08'].includes(id);
 const primary='#73fbe3',gold='#ffbf7b';
 function graph(data,pinned,highlight=false){
   if(!data.series?.length||!data.labels?.length)return '';
   const sets=data.series.slice(),labels=data.labels;
   if(pinned?.series?.length===1&&pinned.unit===data.unit&&JSON.stringify(pinned.labels)===JSON.stringify(labels)&&sets.length===1)
     sets.push({...pinned.series[0],name:'Pinned'});
   const all=sets.flatMap(s=>s.data).filter(Number.isFinite);
   if(!all.length)return '';
   const pondChart=data.unit==='mg/L',left=68,right=427,top=30,bottom=155;
   let lo=pondChart?(data.marks?3:0):Math.min(...all);
   let hi=pondChart?(data.marks?9:10):Math.max(...all);
   if(data.bounds)[lo,hi]=data.bounds;
   if(hi===lo){lo-=1;hi+=1}
   const x=i=>left+(right-left)*i/Math.max(1,labels.length-1);
   const y=v=>bottom-(v-lo)/(hi-lo)*(bottom-top);
   const label=(a,b,n,color='#bdd1eb',align='middle')=>`<text x="${a}" y="${b}" text-anchor="${align}" fill="${color}">${esc(n)}</text>`;
   const dots=[],paths=[];
   const measure=(a,b,c,d,ink,extra='')=>`<path d="M${a} ${b} L${c} ${d}" fill="none" stroke="${ink}" ${extra}/>`;
   const ticks=pondChart?(data.marks?3:5):((hi-lo)%3===0?3:4);
   let axes=label(4,15,data.unit||'','#d7e8fd','start');
   for(let i=0;i<=ticks;i++){
     const value=lo+i*(hi-lo)/ticks;
     axes+=label(left-10,y(value)+5,signed(value),'#bbcee5','end')+measure(left,y(value),right,y(value),'#33465b');
   }
   labels.forEach((t,i)=>{
     if(labels.length<9||i===0||i===labels.length-1||i%Math.ceil(labels.length/6)===0)axes+=label(x(i),184,t,'#d7e8fd',String(t).length>7?(i===0?'start':i===labels.length-1?'end':'middle'):'middle');
   });
   if(data.marks)axes+=measure(left,y(6),right,y(6),'#dfe5fa','stroke-dasharray="3 6"');
   sets.forEach(({data:a,name},i)=>{
     const color=i?gold:primary;
     a.forEach((v,j)=>{
       if(!Number.isFinite(v))return;
       const X=x(j),Y=y(v);
       if(!data.pointsOnly&&j&&Number.isFinite(a[j-1]))paths.push(measure(x(j-1),y(a[j-1]),X,Y,color,'stroke-width="2.5"'+(i?' stroke-dasharray="6 3"':'')));
       if((highlight&&(v===Math.min(...a)||v===Math.max(...a)))||data.rings?.includes(j+1))dots.push(`<circle cx="${X}" cy="${Y}" r="10" fill="none" stroke="${color}" stroke-width="1.5"/>`);
       dots.push(i?`<path d="M${X} ${Y-5}l5 5-5 5-5-5z" stroke="${color}" stroke-width="2" fill="#081329"/>`:`<circle cx="${X}" cy="${Y}" r="4" fill="${color}"/>`);
     });
     if(data.marks){
       const a=data.marks['min'+name],b=data.marks['max'+name],X=i?480:462;
       for(const v of [a,b])if(v!=null)dots.push(measure(X-6,y(v),X+6,y(v),color,'stroke-width="3"'));
       if(a!=null&&b!=null)dots.push(measure(X,y(a),X,y(b),color,'stroke-width="3"'));
     }
   });
   return `<div class="fl-chart"><div class="fl-key">${sets.map((s,i)=>`<span>${i?'◆':'●'} ${esc(s.name)}</span>`).join('')}${data.marks?'<span style="color:#dfe5fa">┄ Mean 6 mg/L</span>':''}</div><svg aria-hidden="true" viewBox="0 0 498 193" font-family="Instrument Sans, sans-serif" font-size="18">${axes+paths.join('')+dots.join('')}</svg></div>`;
 }
 function table(data,name='Current readings'){
   if(!data?.rows?.length)return '';
   return '<table class="fl-readings" aria-label="'+esc(name)+'"><tbody>'+data.rows.map(r=>'<tr>'+r.map((v,i)=>i?'<td>'+esc(v)+'</td>':'<th scope="row">'+esc(v)+'</th>').join('')+'</tr>').join('')+'</tbody></table>';
 }
 const tag=(s,cls='')=>`<div class="fl-tag ${cls}">${esc(s)}</div>`;
 function pondLabels(id,t,mode,values,data){
   if(id==='M21'){
     if(mode==='intro'&&t<4)return tag('Pond A   ·   6 mg/L','fl-left')+tag('Pond B   ·   6 mg/L','fl-right')+tag('Average oxygen over 12 hours','fl-foot');
     return mode==='intro'?'<div class="fl-overlay-chart">'+graph(data)+'</div>':tag('Two ponds   /   12 hours','fl-left');
   }
   const index=mode==='intro'?0:values.time;
   const read=data.series[0].data[index];
   // The film holds the first sample as the sky darkens. Only the
   // experiment takes a new reading when the probe clock advances.
   const stamp=mode==='intro'&&t>=4?'Sunset log':data.labels[index];
   let html=tag(stamp+'   ·   '+read+' mg/L','fl-left');
   if((mode==='intro'&&t>=3.4)||mode==='experiment'){
     // The ridge blocks the last sunlight at 7.4 s. The workshop starts
     // at the final sunlit observation, then samples in the dark.
     const lit=mode==='intro'?t<7.4:index===0;
     const source=!lit?'Photosynthesis off':mode==='intro'&&t>=4?'Light fading':'Photosynthesis adds O₂';
     // Preserve whole syllables at large text sizes without shrinking the type.
     html+=tag(source.replace('Photosynthesis','Photo\u00adsynthesis'),'fl-light')
       +tag('Respira\u00adtion uses O₂','fl-life');
   }
   return html;
 }
 function draw(id,params,data){
   const {time:t,mode,values}=params;
   if(laboratory(id))return '';
   if(['M11','M13','M14'].includes(id)&&w.FieldEvidence)return w.FieldEvidence.draw(id,params);
   if(pond(id))return pondLabels(id,t,mode,values,data);
   if(['M16','M17','M20'].includes(id)&&w.FieldInstruments)return w.FieldInstruments.draw(id,params);
   if(mechanical(id)){
     if(id==='M06'&&(t>=8||mode==='experiment')){
       const a=t>=12||mode==='experiment'?data.model.readings:[100,96,96,96,100,96,96,96,100];
       const rings=mode==='experiment'?(values.rule?data.model.starts:data.model.lows):t<12?(t<10?[2]:[2,6]):[];
       const n=mode==='experiment'?values.step:a.length;
       const threshold=mode==='experiment'?data.model.threshold:98;
       return '<div class="fl-overlay-chart">'+graph({rings,series:[{name:'Signal  /  below '+threshold+'%',data:a.slice(0,n)}],unit:'%',bounds:[96,100],labels:a.map((v,i)=>String(i+1))})+'</div>';
     }
     const num=mode==='intro'?0:1;
     if(id==='M18'||id==='M10'){
       const d=id==='M18'?18:12,n=id==='M18'?[36,37,39,35][num?values.gear:0]:[12,24,36][num?values.gear:t>8?1:0];
       return tag(d+' teeth','fl-left')+tag(n+' teeth','fl-right')+(id==='M10'?tag(num?data.model.state+' · '+data.model.ratio+' N·m · '+(+data.model.speed.toFixed(1))+' rpm':t<4?'1 N·m at 40 rpm':t<8?'Crate needs 2 N·m':t<12?'Follow one turn':'Need ≥ 2 N·m and ≥ 18 rpm','fl-foot'):'');
     }
     if(id==='M01')return tag('Uniform star','fl-left')+tag(mode==='intro'?(t<8?'Width 10%':'Width 20%'):'Width '+10*(values.diameter+1)+'%','fl-right')+(t>=4&&t<8&&mode==='intro'?tag('99% received','fl-foot'):'');
     if(id==='M09')return tag('Planet width 10%'+(mode==='intro'&&t<12?' · '+(cue(t)===1?'Miss':'Central transit'):''),'fl-foot');
     return tag('Light received','fl-left');
   }
   return w.FieldIllustrations?.draw(id,params)||'';
 }
 function mount(stage,m){
   const layer=stage.querySelector('.fl-over');
   const reduced=w.matchMedia('(prefers-reduced-motion: reduce)');
   const scene=pond(m.id)?w.GenesisPond?.mount(stage):mechanical(m.id)?w.GenesisMechanics?.mount(stage,m.id):laboratory(m.id)?w.GenesisLaboratory?.mount(stage,m.id):null;
   // Only lift the cadence for active procedural 3D shots. SVG, video and
   // reduced-motion frames retain their existing clocks and cue boundaries.
   const live=!!scene&&(pond(m.id)||mechanical(m.id));
   const mobile=live&&(w.matchMedia('(pointer:coarse)').matches||w.navigator?.connection?.saveData);
   // Delay only the moving 3D pose by at most 25 ms. An audio decoder can
   // repeat a reading for one frame, then advance by more than one frame.
   // Labels, controls, captions, and recorded data keep the source time.
   const pose=live&&!mobile?w.GenesisCore?.presentationClock?.():null;
   let previous='',lastTime=-1,lastRender=-Infinity;
   function set(time,mode,values,data,force=false,covered=false){
     const motion=!reduced.matches;
     const t=motion?minmax(time,0,16):4*cue(time)+3.6;
     const i=Math.floor(t*24);
     let visual=t;
     if(live&&motion&&mode==='intro'&&!covered&&t<16){
       // Use the presentation clock. Sampling wall time here includes
       // unrelated work earlier in the frame and can drop the next draw.
       const now=w.document?.timeline?.currentTime??w.performance.now();
       if(!force&&lastTime>=0&&Math.floor(lastTime/96)===cue(t)&&now-lastRender<(mobile?29:12))return;
       lastRender=now;
       if(force)pose?.reset();
       else if(pose)visual=pose.sample(t,now,cue(t));
     }else{
       pose?.reset();
       if(!force&&lastTime===i&&mode==='intro')return;
     }
     lastTime=i;
     const params={time:t,mode,night:m.id==='M19'?values.time/4:m.id==='M21'?0.95:0,motion,values};
     // Time is absolute. The first uncovered frame is reproducible even
     // after many skipped renders. Keep text and announcements in sync.
     if(!covered||force)scene?.set(visual===t?params:{...params,time:visual});
     const html=mode==='experiment'&&data?.instrumentSVG||(
       m.draw&&m.lines?m.draw({...params,data}):draw(m.id,params,data));
     if(html!==previous){layer.innerHTML=html;previous=html}
   }
   return {set,dispose(){scene?.dispose();layer.replaceChildren()}};
 }
 w.FieldVisuals={mount,graph,table,esc,cue,pond};
})(window);
