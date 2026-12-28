/* Companion journal for MiraNotebook. Each city/mission/revision has its own
   immutable action stream. Replaying the model is the only route to credit. */
(function(w){
 'use strict';
 const key='mira-fields-v1',day=86400000;
 const validIndex=(v,n)=>Number.isSafeInteger(v)&&v>=0&&v<n;
 const defaults=m=>Object.fromEntries(m.controls.map(c=>[c.id,c.initial]));
 const trials=m=>m.trials||(m.id==='M19'?[
   {values:{time:4,start:0,loss:0},label:'Read the probe at dawn.'},
   {values:{time:4,start:1,loss:0},label:'At dawn, compare a sunset value of 6 with the same loss.'},
   {values:{time:4,start:0,loss:1},label:'Start at 8 again. Halve the loss to 0.5 and check dawn.'}
 ]:[]);
 const tag=m=>[m.city,m.id,'1'].join('/');
 const initial=m=>({phase:'film',values:defaults(m),prediction:null,visited:[],pinned:null,
   application:null,assisted:false,round:0,checks:[],hint:false,mastered:false,passed:false,due:0,recalls:0,nextReviewRound:0});
 function mark(m,s){
   const done=trials(m).map((t,i)=>Object.entries(t.values).every(([k,v])=>s.values[k]===v)?i:-1);
   return {...s,visited:[...new Set([...s.visited,...done.filter(i=>i>=0)])]};
 }
 const ready=(m,s)=>s.visited.length===trials(m).length&&m.experiment(s.values).ready;
 function task(m,s){
   if(s.phase==='guide')return {scene:'Use your observations from the workshop.',questions:[].concat(m.guide)};
   if(['transfer','advanced'].includes(s.phase)){
     const generate=s.phase==='advanced'&&s.caseIndex!==undefined&&m.reviewCase||m[s.phase];
     return generate.call(m,s.caseIndex??s.round);
   }
   return null;
 }
 // The displayed round is an attempt count. The case index can skip a new
 // scenario whose entire answer key matches the one just shown. Old streams
 // have no index and continue to use their original generators and numbering.
 function caseIndex(m,s,phase,round){
   const prev=s.checks.at(-1);
   if(!prev||prev.phase!==phase)return round;
   const before=task(m,prev).questions,start=(prev.caseIndex??prev.round)+1;
   const same=(q,k)=>{
     const a=before[k];
     if(!!q.options!==!!a.options)return false;
     if(q.options)return q.options[q.answer]===a.options[a.answer];
     return Math.abs(q.number-a.number)<=Math.max(q.numericTolerance??1e-8,a.numericTolerance??1e-8)+1e-12;
   };
   for(let j=start;j<start+16;j++){
     const after=task(m,{phase,round,caseIndex:j}).questions;
     if(after.length!==before.length||!after.every(same))return j;
   }
   return start;
 }
 function moveTo(m,s,e,phase,round){
   const next={...s,phase,round,passed:false,assisted:false,hint:false};
   delete next.caseIndex;
   if(e.caseIndex!==undefined){
     if(!Number.isSafeInteger(e.caseIndex)||e.caseIndex!==caseIndex(m,s,phase,round))return s;
     next.caseIndex=e.caseIndex;
   }
   return next;
 }
 function grade(q,v){
   if(q.options)return validIndex(v,q.options.length)?v===q.answer:null;
   if(typeof v!=='string'||v.length>32)return null;
   const x=v.trim().replace(/^−/,'-');
   if(!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(x)||!Number.isFinite(+x))return null;
   return Math.abs(+x-q.number)<=(q.numericTolerance??1e-8)+1e-12;
 }
 function reduce(m,s,e){
   if(!e||typeof e!=='object'||!Number.isSafeInteger(e.at)||e.at<0||e.at>8e15)return s;
   if(s.phase==='film'&&e.type==='predict'&&validIndex(e.idea,m.prediction.options.length)
       &&validIndex(e.reason,m.reason.options.length)&&validIndex(e.confidence,3)){
     return mark(m,{...s,phase:'experiment',prediction:{idea:e.idea,reason:e.reason,confidence:e.confidence}});
   }
   if(s.phase==='experiment'){
     if(e.type==='set'){
       const c=m.controls.find(x=>x.id===e.id);
       if(c&&validIndex(e.value,c.options.length)&&s.values[c.id]!==e.value)
         return mark(m,{...s,values:{...s.values,[c.id]:e.value}});
     }
     if(e.type==='reset')return mark(m,{...s,values:defaults(m)});
     if(e.type==='pin')return {...s,pinned:{...s.values}};
     if(e.type==='clear'&&s.pinned)return {...s,pinned:null};
     if(e.type==='guide'&&ready(m,s))return {...s,phase:'guide',application:{...s.values}};
     return s;
   }
   if(s.phase==='guide'&&!s.passed&&e.type==='lab')return {...s,phase:'experiment'};
   if(s.phase==='done'&&e.type==='practice'){
     return moveTo(m,s,e,'advanced',s.nextReviewRound);
   }
   if(s.passed&&e.type==='next'){
     const guided=s.phase==='guide';
     if(!guided&&!s.assisted||s.phase==='done')return s;
     return moveTo(m,s,e,guided?'transfer':s.phase,guided?0:s.round+1);
   }
   const t=task(m,s);
   if(!t||s.passed)return s;
   if(e.type==='hint'&&!s.hint)return {...s,hint:true,assisted:true};
   if(e.type!=='check'||!Array.isArray(e.answers)||e.answers.length!==t.questions.length)return s;
   const results=t.questions.map((q,i)=>grade(q,e.answers[i]));
   if(results.includes(null))return s;
   const passed=results.every(Boolean);
   const last=s.checks.at(-1);
   if(last&&last.phase===s.phase&&last.round===s.round&&JSON.stringify(e.answers)===JSON.stringify(last.answers))return s;
   const assisted=s.assisted||s.phase==='guide';
   const record={phase:s.phase,round:s.round,assisted,answers:[...e.answers],results,passed,at:e.at};
   if(s.caseIndex!==undefined)record.caseIndex=s.caseIndex;
   const next={...s,passed,assisted:assisted||!passed,checks:[...s.checks,record]};
   if(passed&&!assisted){
     const review=s.phase==='advanced';
     const interval=review?[3,7,14,30][Math.min(3,s.recalls)]:1;
     return {...next,mastered:true,phase:'done',recalls:review?s.recalls+1:s.recalls,nextReviewRound:review?s.round+1:0,due:e.at+interval*day};
   }
   return next;
 }
 function open(storage,models=w.FieldLessons,validate=null){
   const map=new Map(Object.values(models).map(m=>[tag(m),m]));
   let raw=null,data={version:1,streams:{},last:null},pages={},warning='',locked=false,memory=!storage;
   function unpack(txt){
     if(typeof txt!=='string'||txt.length>1800000)throw Error('Size');
     const d=JSON.parse(txt),p={};
     if(d.version!==1||!d.streams||typeof d.streams!=='object'||Array.isArray(d.streams))throw Error('Format');
     for(const [k,events] of Object.entries(d.streams)){
       const m=map.get(k);
       if(!m||!Array.isArray(events)||!events.length||events.length>12000)throw Error('Skill');
       let s=initial(m);
       for(const event of events){
         const n=reduce(m,s,event);
         if(n===s)throw Error('Action');
         s=n;
       }
       p[k]=s;
     }
     if(d.last===null?Object.keys(p).length>0:typeof d.last!=='string'||!Object.hasOwn(p,d.last))throw Error('Current');
     if(validate&&!validate(p))throw Error('Prerequisite');
     return [d,p];
   }
   try{raw=storage?.getItem(key)??null}catch{memory=true}
   if(raw!==null)try{[data,pages]=unpack(raw)}catch{locked=true;warning='Your earlier field notes are protected. Export a copy before restoring a compatible file.'}
   if(memory)warning='Field notes are in memory. Export them before leaving.';
   function commit(d,p,restoring=false){
     const text=JSON.stringify(d);
     if(text.length>1800000){warning='Field notes are full. Export a copy.';return false}
     try{
       if(storage&&(!memory||restoring)){
         if(storage.getItem(key)!==raw){warning='Another tab changed your field notes. Reload before continuing.';return false}
         storage.setItem(key,text);raw=text;memory=false;
       }
     }catch{memory=true}
     warning=memory?'Field notes are in memory only. Export before closing.':'';
     data=d;pages=p;locked=false;return true;
   }
   function act(m,event){
     if(locked||!m||typeof m!=='object'||!event||typeof event!=='object'||map.get(tag(m))!==m)return false;
     const k=tag(m),s=pages[k]||initial(m),list=data.streams[k]||[];
     let e;
     try{e=JSON.parse(JSON.stringify({...event,at:Date.now()}))}catch{return false}
     if(Object.hasOwn(e,'caseIndex'))return false;
     const practice=e.type==='practice'&&s.phase==='done';
     const retry=e.type==='next'&&s.passed&&s.assisted&&['transfer','advanced'].includes(s.phase);
     if((practice||retry)&&/^U\d\d-P\d\d-/.test(m.id)){
       const phase=practice?'advanced':s.phase,round=practice?s.nextReviewRound:s.round+1;
       const index=caseIndex(m,s,phase,round);
       if(index!==round||phase==='advanced'&&m.reviewCase)e.caseIndex=index;
     }
     const n=reduce(m,s,e);
     if(n===s)return false;
     if(list.length>=12000){warning='This journal has reached its capacity. Export a copy.';return false}
     return commit({...data,last:k,streams:{...data.streams,[k]:[...list,e]}},{...pages,[k]:n});
   }
   function restore(txt){
     try{
       const [d,p]=unpack(txt);
       // Only extend histories. Never silently roll back a disclosure,
       // prediction, earned discovery, or a different branch of work.
       for(const [k,prior] of Object.entries(data.streams)){
         const incoming=d.streams[k]||[];
         const n=Math.min(prior.length,incoming.length);
         if(JSON.stringify(prior.slice(0,n))!==JSON.stringify(incoming.slice(0,n))){
           warning='These field notes have different work for the same study. Both copies are unchanged.';return false;
         }
         if(prior.length>incoming.length){d.streams[k]=prior;p[k]=pages[k]}
       }
       // Preserve the active study when the import adds no new work.
       const extendsLocal=Object.entries(d.streams).some(([k,v])=>v.length>(data.streams[k]?.length||0));
       if(!d.last||!extendsLocal)d.last=data.last;
       return commit(d,p,true);
     }catch{warning='Could not read these field notes. Choose a compatible field export.';return false}
   }
   function canRead(txt){
     try{unpack(txt);return true}catch{return false}
   }
   return {act,restore,canRead,page:m=>pages[tag(m)]||initial(m),last:()=>map.get(data.last),lastAt:()=>data.streams[data.last]?.at(-1)?.at??0,
     issue:()=>warning,locked:()=>locked,export:()=>locked?raw:JSON.stringify(data)};
 }
 const api=Object.freeze({open,key,tag,initial,reduce,trials,task,grade,ready});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 w.FieldRecords=api;
})(typeof window==='undefined'?globalThis:window);
