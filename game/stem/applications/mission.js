/* Experiments that precede an independent application. The journal stores
   settings only. Its reducer replays the course model to validate each run.
   The old case generators and old edition traces remain untouched. */
(function(w){
 'use strict';
 const books = new Map();
 const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const seq = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
 const dial = (name,values,initial=0,unit='') => ({name,values,initial,unit});
 const range = (name,min,max,initial=min,unit='',step=1) =>
   dial(name,seq(1+Math.floor((max-min)/step),i=>min+i*step),(initial-min)/step,unit);
 const flag = (name,enabled=false) => ({...dial(name,[false,true],+enabled),switch:true});
 const measure = (ask,number,unit,why,clue,diagnosis) =>
   ({ask,number,unit,why,clue,diagnosis,numericTolerance:0});
 const result = (ok,reading,art,note) => ({ok,reading,art,note});
 const code = source => '<pre>'+esc(source)+'</pre>';
 const flow = (...labels) => '<div class="ap-flow">'+labels.map(x=>'<span>'+esc(x)+'</span>').join('<i aria-hidden="true">→</i>')+'</div>';
 const figure = (body,description,height=156) => `<svg role="img" aria-label="${esc(description)}" viewBox="0 0 360 ${height}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
 const line = (x,y,a,b,c='#86e4ee',thick=3) => `<path d="M${x} ${y} L${a} ${b}" stroke="${c}" stroke-width="${thick}" stroke-linecap="round"/>`;
 const dot = (x,y,r,fill='#163f58',stroke='#96f6e4') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
 const text = (x,y,s,c='#fff',size=17) => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="600" font-size="${size}" fill="${c}">${esc(s)}</text>`;
 // Reuse an existing illustrated model when its apparatus matches the task.
 function plate(id,values){
   const m=w.PlanetLessons[id],data=m.experiment(values);
   return '<div class="ap-plate" role="img" aria-label="'+esc(data.rows.map(row=>row.join(' ')).join('. '))+'">'+
      m.draw({mode:'experiment',time:16,motion:false,data,values})+'</div>';
 }
 function add(id,spec){
   if(books.has(id)||!spec.controls.length)throw Error('Application definition '+id);
   books.set(id,spec);
 }
 const kit={add,dial,range,flag,measure,result,seq,code,flow,figure,line,dot,text,plate,esc};
 for(const book of w.MiraApplicationBooks||[])book(kit);
 const accepts = id => books.has(id);
 const initial = id => accepts(id)?{x:books.get(id).controls.map(c=>c.initial),h:false}:null;
 function valid(id,r){
   if(!accepts(id)||!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).length!==2||
      !Object.hasOwn(r,'h')||!Object.hasOwn(r,'x')||typeof r.h!=='boolean'||!Array.isArray(r.x))return false;
   const controls=books.get(id).controls;
   return r.x.length===controls.length&&controls.every((c,i)=>Object.hasOwn(r.x,i)&&
     Number.isSafeInteger(r.x[i])&&r.x[i]>=0&&r.x[i]<c.values.length);
 }
 function build(id,r){
   if(!valid(id,r))return null;
   const spec=books.get(id);
   return spec.run(...spec.controls.map((c,i)=>c.values[r.x[i]]));
 }
 function describe(c,i){
   return c.switch?(i?'On':'Off'):String(c.values[i])+c.unit;
 }
 function verify(id,r){
   const state=build(id,r);
   if(!state)return null;
   const inputs=books.get(id).controls.map((c,i)=>c.name+' '+describe(c,r.x[i])).join(' · ');
   return {ok:state.ok,summary:`${inputs}. ${state.reading} ${state.note}${r.h?' Used Mira’s clue.':''}`};
 }
 function task(id,n=0,advanced=false){
   if(!accepts(id)||!Number.isSafeInteger(n)||n<0)return null;
   const m=w.PlanetLessons[id];
   const original=(advanced?m.advanced:m.transfer)(n);
   const probe=books.get(id).probe((n%1000)+(advanced?7:0),advanced);
   // Keep rubric slots 0–5 and their original report/defense wording.
   if(m.rubric)probe.ask='Independent audit · '+probe.ask;
   return {...original,questions:[...original.questions,probe]};
 }
 function mount(host,id,{saved,onRun}){
   const spec=books.get(id),m=w.PlanetLessons[id],key='mira-application-draft-v1:'+id;
   const history=[...saved];
   const free=!!(history.length&&verify(id,history.at(-1)).ok);
   const draftKey=key+(free?':play':'');
   const token=JSON.stringify([saved.length,saved.at(-1)]);
   let record=history.at(-1)||initial(id),pin=null,player=null,dirty=false;
   const $=s=>host.querySelector(s);
   try{
     const draft=JSON.parse(w.localStorage.getItem(draftKey));
     if(draft?.token===token&&valid(id,draft.record)){
       record=draft.record;dirty=true;
       if(valid(id,draft.pin))pin=draft.pin;
     }
   }catch{}
   const controls=spec.controls.map((c,i)=>c.switch?
     `<button type="button" class="ap-switch" data-change="${i}" aria-pressed="false">${esc(c.name)}</button>`:
     `<div class="ap-control" role="group" aria-label="${esc(c.name)}">
       <span>${esc(c.name)}</span>
       <button type="button" data-change="${i}" data-back aria-label="Previous ${esc(c.name)}">−</button>
       <output aria-label="${esc(c.name)}"></output>
       <button type="button" data-change="${i}" aria-label="Next ${esc(c.name)}">+</button></div>`).join('');
   host.innerHTML=`<section class="ap-lab" data-application="${id}">
     <div class="ap-grid">
       <div class="py-scene ap-scene">
         <div class="ap-brief"><strong>${esc(m.subject)}</strong><p>${esc(spec.brief)}</p></div>
         <div class="ap-art"></div>
         <div class="ap-live" role="status" aria-atomic="true"><div class="ap-reading"></div><div class="ap-result"></div></div>
         <div class="ap-compare"></div>
       </div>
       <div class="py-panel py-controls ap-panel">
         <div class="ap-rack">${controls}</div>
         <button type="button" data-application-run class="py-main">${esc(spec.action||'Test my model')}</button>
         <div class="ap-tools">
           <button type="button" data-ap="pin">Pin reading</button>
           <button type="button" data-ap="reset">Reset</button>
           <button type="button" data-ap="help">Mira’s clue</button>
         </div>
         <p class="ap-clue" role="status"></p>
         <p class="ap-warning" role="status"></p>
       </div>
     </div>
     <details class="ap-log"><summary>Compare trials</summary><ol></ol></details>
     <details class="ap-film"><summary>Mira’s demonstration · 16 seconds</summary><div class="fl-visual"></div></details>
   </section>`;
   const switches=host.querySelectorAll('[data-change]:not([data-back])');
   const showHistory=()=>{
     $('.ap-log').hidden=!history.length;
     $('.ap-log ol').innerHTML=history.map((r,i)=>`<li>${esc(verify(id,r).summary)}
        <button type="button" data-ap-recall="${i}">Restore settings ${i+1}</button></li>`).join('');
   };
   function save(){
     try{
       w.localStorage.setItem(draftKey,JSON.stringify({token:JSON.stringify([free?saved.length:history.length,free?saved.at(-1):history.at(-1)]),record,pin}));
     }catch{$('.ap-warning').textContent='Changes to these controls are held in this tab only.'}
   }
   function paint(check){
     const state=build(id,record);
     switches.forEach((button,i)=>{
       const c=spec.controls[i];
       button.dataset.setting=String(record.x[i]);
       if(c.switch)button.setAttribute('aria-pressed',String(!!record.x[i]));
       else button.previousElementSibling.textContent=describe(c,record.x[i]);
     });
     $('.ap-art').innerHTML=state.art;
     $('.ap-reading').textContent=state.reading;
     $('.ap-result').textContent=check?'Mira · '+state.note:'';
     $('.ap-result').dataset.pass=String(state.ok&&check);
     $('[data-ap=pin]').textContent=pin?'Clear pin':'Pin reading';
     $('.ap-clue').textContent=record.h?(spec.clue||m.reason.clue):'';
     const comparison=pin||(check?history.at(-2):history.at(-1))||initial(id);
     $('.ap-compare').textContent=(pin?'Pinned':!history.length||check&&history.length===1?'At the start':'Previous trial')+' · '+build(id,comparison).reading;
   }
   function click(e){
     const b=e.target.closest('button');
     if(!b||!host.contains(b))return;
     const a=b.dataset.ap;
     if(b.hasAttribute('data-application-run')){
       history.push(record);onRun(record);
       showHistory();paint(true);
       if(!free&&build(id,record).ok){
         try{w.localStorage.removeItem(draftKey)}catch{}
       }else save();
       return;
     }
     if(b.hasAttribute('data-change')){
       const i=Number(b.dataset.change),x=[...record.x],len=spec.controls[i].values.length;
       x[i]=(x[i]+(b.hasAttribute('data-back')?-1:1)+len)%len;
       record={...record,x};
     }else if(b.dataset.apRecall!==undefined){
       record={...history[Number(b.dataset.apRecall)],h:record.h};
     }else if(a==='reset')record={...initial(id),h:record.h};
     else if(a==='pin')pin=pin?null:record;
     else if(a==='help')record={...record,h:true};
     else return;
     paint(false);save();
   }
   const film=$('.ap-film');
   film.ontoggle=()=>{
     if(!film.open){player?.pause();return}
     if(!player){
       $('.ap-film .fl-visual').innerHTML=w.FieldPlayer.html(m);
       player=w.FieldPlayer.mount(film,m);
     }
   };
   host.addEventListener('click',click);
   showHistory();paint(!dirty&&!!history.length);
   return ()=>{host.removeEventListener('click',click);film.ontoggle=null;player?.dispose()};
 }
 const api=Object.freeze({accepts,initial,build,verify,task,mount});
 w.ApplicationMission=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
