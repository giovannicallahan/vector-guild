/* Small authoring helpers for the Field Studio. Each course supplies its own
   observations, causal model, drawing, assessment and changed circumstances.
   Rendering never writes to the journal or grants course credit. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const mint='#83f2d2',blue='#90cdf7',gold='#ffce84',red='#ff958a',ink='#11263f',white='#f1f7ff';
 const line=(x,y,u,v,c=blue,k=3)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${k}" fill="none" stroke-linecap="round"/>`;
 const dot=(x,y,r,c=mint)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const box=(x,y,a,b,c=ink,r=6)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${r}" fill="${c}"/>`;
 const text=(x,y,s,c=white,z=22,align='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${z}" text-anchor="${align}">${esc(s)}</text>`;
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const fmt=x=>Number(x.toFixed(4));
 const number=(ask,number,unit,why,clue,diagnosis)=>({ask,number,unit,why,clue,diagnosis,numericTolerance:1e-6});
 function choice(n,ask,key,alt,other,why,clue){
   const options=n%2?[other,alt]:[alt,other],answer=(ask.length+n)%3;
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue:clue||why};
 }
 const report=(scene,...questions)=>({scene,questions});
 const rubric=['Question and constraints','Method','Evidence','Uncertainty','Reproducibility','Communication'];
 const ctl=(label,...options)=>({label,options:options.map(String),type:options.length>4?'range':'select'});
 function idFor(pid,k){return pid+'-'+(k==='PROJECT'?k:'C0'+Math.floor(k/10)+'-'+(k%10===4?'CAP':'T0'+k%10))}
 function define(pid,k,s){
   const id=idFor(pid,k),project=k==='PROJECT',p=w.CourseCatalog.find(a=>a.id===pid);
   if(!p||bank[id])throw Error('Missing course or duplicate lesson '+id);
   const controls=s.controls.map((c,i)=>({...c,id:'abcd'[i],initial:c.initial||0}));
   const values=indices=>Object.fromEntries(controls.map((c,i)=>[c.id,indices[i]??0]));
   const series=s.series||[controls.map(()=>0),controls.map((c,j)=>+(j===0)),controls.map((c,j)=>+(j!==0)),controls.map(c=>c.options.length-1)];
   const lines=Array.isArray(s.lines)?s.lines:s.lines.split('|');
   const trials=series.slice(1).map(a=>({values:values(a),label:controls.map((c,i)=>c.label+' '+c.options[a[i]??0]).join(' · ')}));
   const read=v=>controls.map(c=>c.options[v?.[c.id]]===undefined?c.initial:v[c.id]);
   const experiment=v=>{
     const indices=read(v),result=s.run(...indices);
     const rows=result.rows.map(([a,b])=>[a,String(b)]);
     return {...result,model:result.model||{},rows,ready:result.ready!==false,note:result.note||s.note,task:result.task||s.task};
   };
   const make=(index,defense)=>{
     const t=s.caseAt(index%10000,defense);
     if(!project)return t;
     if(t.questions.length!==6)throw Error('Six project criteria required at '+id);
     return {...t,questions:t.questions.map((q,i)=>({...q,ask:rubric[i]+' · '+q.ask}))};
   };
   bank[id]={id,city:id,subject:p.name,title:s.title,goal:s.goal,lines,controls,trials,
     prediction:s.prediction,reason:s.reason,guide:s.guide,experiment,clip:s.clip,
     ...(project?{rubric}:{}),transfer:n=>make(n,false),advanced:n=>make(n,true),
     draw({mode='intro',time=0,values:v={},motion=true,data}={}){
       const intro=mode==='intro',tick=Math.max(0,Math.min(15.999,time)),j=Math.floor(tick/4);
       const a=intro?series[j]:read(v),d=intro?experiment(values(a)):data||experiment(v);
       const phase=intro&&motion?tick%4/4:1;
       const title=s.title.length>41?s.title.slice(0,39)+'…':s.title;
       return `<svg viewBox="0 0 720 405" width="100%" height="100%" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="550">
        ${box(0,0,720,405,'#081629',0)}${box(0,0,720,58,'#102641',0)}
        ${text(22,38,title,white,title.length>32?21:25,'start')}${text(690,37,intro?'0'+(j+1)+' / 04':'LIVE',mint,18,'end')}
        ${s.art(d.model,phase,a,d)}
        ${intro?seq(4,i=>line(148+i*112,386,235+i*112,386,i===j?gold:'#466582',5))+dot(148+j*112+phase*87,386,6,white):''}</svg>`;
     }
   };
   return bank[id];
 }
 // Spell out a single count. Leave symbols such as ms, s and % alone.
 const reading=(value,unit)=>value+' '+(Math.abs(value)===1&&/^(errors|items|steps|ticks|points|percentage points|choices|trials|units)$/.test(unit)?unit.slice(0,-1):unit);
 w.CourseWorkshop=Object.freeze({reading,define,idFor,ctl,number,choice,report,line,box,text,dot,seq,esc,fmt,mint,gold,blue,red,ink,white});
})(typeof window==='undefined'?globalThis:window);
