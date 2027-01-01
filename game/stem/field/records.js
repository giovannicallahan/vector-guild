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
 const chapterTest=m=>/-CAP$/.test(m.id);
 const tag=m=>[m.city,m.id,'1'].join('/');
 const initial=m=>({phase:'film',values:defaults(m),prediction:null,visited:[],pinned:null,
   application:null,assisted:false,round:0,checks:[],hint:false,mastered:false,passed:false,due:0,recalls:0,nextReviewRound:0});
 function mark(m,s){
   const done=trials(m).map((t,i)=>Object.entries(t.values).every(([k,v])=>s.values[k]===v)?i:-1);
   return {...s,visited:[...new Set([...s.visited,...done.filter(i=>i>=0)])]};
 }
 // Replay the original guide event exactly. New investigations use evidence
 // from the current model. Pinning, playback and preset visits are optional.
 const canApply=(m,s)=>s.phase==='experiment'&&!s.station&&!s.genesis&&!s.lab&&
   (!s.design||!!s.rover?.ready)&&!!m.experiment(s.values).ready;
 const ready=(m,s)=>(!s.design||!!s.rover?.ready)&&s.visited.length===trials(m).length&&m.experiment(s.values).ready;
 function task(m,s,legacyCheck=false){
   if(s.phase==='guide'){
     const example=s.guides===1?w.PredictionPrompts?.guide?.(m):null;
     const questions=[].concat(example||m.guide);
     return {scene:questions[0]?.reference||'Use your observations from the workshop.',questions};
   }
   if(['transfer','advanced'].includes(s.phase)){
     // Completed R10 checks retain their original questions. An unfinished
     // transfer, even in an older edition, now needs an executable rule.
     if(!legacyCheck&&w.Greenhouse?.transfer?.applies(m,s)&&
        (s.python||s.checks&&(!s.passed||s.checks.at(-1)?.python)))return w.Greenhouse.transfer.task(m,s);
     if(s.lab){
       const study=w.Expeditions.task(m,s);
       // Keep the original questions in finished records. An open defense,
       // including one resumed from R10, needs the new argument as well.
       return m.pathway&&s.phase==='advanced'&&(s.defense||s.checks&&(!s.passed||s.checks.at(-1)?.defense))?
         w.PathProjects.defense(m.id,s.caseIndex??s.round,study):study;
     }
     if(s.station)return w.SprigStations.task(m,s);
     if(s.applied&&m.investigation)return m.investigation(s.caseIndex??s.round,s.phase==='advanced');
     const generate=s.phase==='advanced'&&s.caseIndex!==undefined&&m.reviewCase||m[s.phase];
     const generated=generate.call(m,s.caseIndex??s.round);
     return s.inquiry===1&&s.phase==='transfer'?w.TransferProbes.extend(m,s.caseIndex??s.round,generated):generated;
   }
   return null;
 }
 // The displayed round is an attempt count. The case index can skip a new
 // scenario whose entire answer key matches the one just shown. Old streams
 // have no index and continue to use their original generators and numbering.
 function caseIndex(m,s,phase,round){
   const prev=s.checks.at(-1);
   if(!prev||prev.phase!==phase||prev.python)return round;
   // Skip repeated calculation keys even when the critique also changes.
   const before=task(m,m.pathway?{...prev,defense:0}:prev).questions,start=(prev.caseIndex??prev.round)+1;
   const same=(q,k)=>{
     const a=before[k];
     if(!!q.options!==!!a.options)return false;
     if(q.options)return q.options[q.answer]===a.options[a.answer];
     return Math.abs(q.number-a.number)<=Math.max(q.numericTolerance??1e-8,a.numericTolerance??1e-8)+1e-12;
   };
   for(let j=start;j<start+16;j++){
     const after=task(m,{phase,round,caseIndex:j,inquiry:s.inquiry,applied:s.applied,station:s.station,lab:s.lab,labEdition:s.labEdition}).questions;
     if(after.length!==before.length||!after.every(same))return j;
   }
   return start;
 }
 function moveTo(m,s,e,phase,round){
   const next={...s,phase,round,passed:false,assisted:false,hint:false};
   delete next.inquiry;
   if(e.inquiry!==undefined){
     if(e.inquiry!==1||phase!=='transfer'||!w.TransferProbes?.applies(m))return s;
     next.inquiry=1;
   }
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
   if(q.natural)return /^\+?\d+$/.test(x)&&Number.isSafeInteger(+x)&&+x===q.number;
   return Math.abs(+x-q.number)<=(q.numericTolerance??1e-8)+1e-12;
 }
 function reduce(m,s,e,importing=false){
   if(!e||typeof e!=='object'||!Number.isSafeInteger(e.at)||e.at<0||e.at>8e15)return s;
   // Checks of a challenge saved from R10 on carry spacing:1. Only those wait
   // for the review date. Unmarked checks replay under the earlier schedule.
   // On a chapter test's independent case the mark means that its star needs a
   // review on a later day before it counts toward Master.
   if(e.spacing!==undefined&&(e.spacing!==1||e.type!=='check'||s.phase!=='advanced'&&!(s.phase==='transfer'&&chapterTest(m))))return s;
   if(e.guides!==undefined&&(e.guides!==1||!['guide','apply-observation'].includes(e.type)))return s;
   if(e.defense!==undefined&&(!m.pathway||s.phase!=='advanced'||e.type!=='check'||e.defense!==1))return s;
   if(m.pathway&&(e.type==='edition'||(!s.lab&&e.type!=='expedition')))return s;
   const adventure=w.Expeditions?.get(m.id);
   if(adventure&&e.type==='edition'&&s.prediction&&(s.alternate||!s.lab)){
     const {alternate,...prior}=s;
     const next=alternate||{...initial(m),...w.Expeditions.fresh(m)};
     return {...next,alternate:prior};
   }
   if(adventure&&e.type==='expedition')return w.Expeditions.reduce(m,s,e);
   if(s.lab&&s.phase==='experiment')return s;
   const station=w.SprigStations?.id(m);
   if(station&&e.type==='edition'&&s.prediction&&(s.alternate||!s.station)){
     const {alternate,...prior}=s;
     const next=alternate||{...initial(m),phase:'experiment',prediction:{station:true},station:w.SprigStations.initial(station)};
     return {...next,alternate:prior};
   }
   if(station&&['station-draft','station-help','station-run'].includes(e.type))return w.SprigStations.reduce(m,s,e);
   if(s.station&&s.phase==='experiment')return s;
   // A learner with an existing rover trace can switch editions without
   // losing a pending answer, changing the source of a star or scoring twice.
   if(m.id===w.Greenhouse?.opening&&e.type==='edition'&&s.prediction&&(s.alternate||!s.genesis)){
     const {alternate,...prior}=s;
     const next=alternate||{...initial(m),phase:'experiment',prediction:{greenhouse:true},applied:true,genesis:w.Greenhouse.initial()};
     return {...next,alternate:prior};
   }
   if(m.id===w.Greenhouse?.opening&&(e.type==='allocation'||e.type==='py-draft'||e.type==='py-help'||e.type==='py-proof'))
     return w.Greenhouse.reduce(s,e);
   if(s.genesis&&s.phase==='experiment')return s;
   if(s.phase==='experiment'&&s.design&&e.type==='rover'&&w.RoverBench){
     const rover=w.RoverBench.reduce(s.rover||null,e);
     return rover&&rover!==s.rover?{...s,rover}:s;
   }
   if(s.phase==='film'&&e.type==='observe'){
     return mark(m,{...s,phase:'experiment',prediction:{skipped:true},
       ...(m.investigation?{applied:true}:{}),...(m.id==='U06-P01-PROJECT'&&e.design===true?{design:true}:{})});
   }
   if(e.type==='demonstrate'&&canApply(m,s))
     return {...s,phase:'transfer',application:{...s.values},hint:false,assisted:false};
   if(e.type==='apply-observation'&&canApply(m,s))
     return {...s,phase:'guide',application:{...s.values},...(e.guides===1?{guides:1}:{})};
   if(s.phase==='film'&&e.type==='predict'&&validIndex(e.idea,m.prediction.options.length)
       &&validIndex(e.reason,m.reason.options.length)&&validIndex(e.confidence,3)){
     return mark(m,{...s,phase:'experiment',
         ...(e.applied===true&&m.investigation?{applied:true}:{}),
         ...(e.design===true&&m.id==='U06-P01-PROJECT'?{design:true}:{}),prediction:{idea:e.idea,reason:e.reason,confidence:e.confidence,...(e.prompts===1?{prompts:1}:{})}});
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
     if(e.type==='guide'&&ready(m,s))return {...s,phase:'guide',application:{...s.values},...(e.guides===1?{guides:1}:{})};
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
   // The old check format is accepted only when importing old histories.
   // Once a new program is recorded that stream cannot switch formats.
   const oldCheck=importing&&e.type==='check'&&!Object.hasOwn(e,'python')&&!s.transferDraft&&!s.checks.at(-1)?.python;
   const t=task(m,s,oldCheck);
   if(!t||s.passed)return s;
   if(e.type==='py-transfer-draft'&&t.program&&e.stamp===t.program.stamp&&
      typeof e.source==='string'&&e.source.length<=320&&typeof e.guess==='string'&&e.guess.length<=32){
     if(e.source===(s.transferDraft?.source||'')&&e.guess===(s.transferDraft?.guess||''))return s;
     return {...s,transferDraft:{source:e.source,guess:e.guess}};
   }
   if(e.type==='consult-lab'&&(s.genesis||s.station||s.lab)&&!s.assisted&&['transfer','advanced'].includes(s.phase))
     return {...s,assisted:true};
   if(e.type==='hint'&&!s.hint)return {...s,hint:true,assisted:true};
   if(e.type!=='check'||!Array.isArray(e.answers))return s;
   const oldDefense=importing&&t.defense&&!e.defense&&!s.checks.at(-1)?.defense;
   const questions=oldDefense?w.Expeditions.task(m,s).questions:t.questions;
   if(e.answers.length!==questions.length)return s;
   const results=questions.map((q,i)=>grade(q,e.answers[i]));
   if(results.includes(null))return s;
   if(Boolean(t.program)!==Object.hasOwn(e,'python'))return s;
   if(t.program){
     const proof=w.Greenhouse.transfer.verify(t.program,e.python);
     if(!proof)return s;
     results[0]=results[0]&&proof.passed;
   }
   const passed=results.every(Boolean);
   const last=s.checks.at(-1);
   if(last&&last.phase===s.phase&&last.round===s.round&&JSON.stringify(e.answers)===JSON.stringify(last.answers)&&
     (!t.program||JSON.stringify(e.python.steps)===JSON.stringify(last.python?.steps)))return s;
   const assisted=s.assisted||s.phase==='guide';
   const record={phase:s.phase,round:s.round,assisted,answers:[...e.answers],results,passed,at:e.at};
   if(t.program)record.python=e.python;
   if(s.phase==='guide'&&s.guides)record.guides=s.guides;
   if(s.phase==='transfer'&&s.inquiry)record.inquiry=s.inquiry;
   if(s.applied)record.applied=true;
   if(s.station)record.station=true;
   if(s.lab)record.lab=true;
   if(s.labEdition)record.labEdition=s.labEdition;
   if(t.defense&&!oldDefense)record.defense=1;
   if(s.caseIndex!==undefined)record.caseIndex=s.caseIndex;
   const next={...s,passed,assisted:assisted||!passed,checks:[...s.checks,record]};
   if(t.program)delete next.transferDraft;
   if(passed&&!assisted){
     const review=s.phase==='advanced';
     // A project defense counts on any date. recalls only counts reviews, so a
     // challenge passed early brings fresh cases and keeps the review date.
     if(e.spacing&&!review)next.spaced=true;
     if(e.spacing&&review&&(m.rubric||m.pathway))next.defended=true;
     if(e.spacing&&review&&e.at<s.due)return {...next,phase:'done',nextReviewRound:s.round+1};
     const interval=review?[3,7,14,30][Math.min(3,s.recalls)]:1;
     return {...next,mastered:true,phase:'done',recalls:review?s.recalls+1:s.recalls,nextReviewRound:review?s.round+1:0,due:e.at+interval*day};
   }
   return next;
 }
 // Saves from before R10 record a project defense as its first recall.
 const defended=s=>!!(s?.recalls||s?.defended);
 // Chapter test stars from before R10 count toward Master as they are.
 const settled=s=>!!(s?.mastered&&(!s.spaced||s.recalls));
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
         // The first preview stored typed readings before recording draft numbers.
         // Treat the draft current at that point as its source only during import.
         const legacy=s.station&&event?.type==='station-run'&&event.v===1&&event.results!==undefined&&event.revision===undefined;
         const n=reduce(m,s,legacy?{...event,revision:s.station.revision}:event,true);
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
     if(Object.hasOwn(e,'caseIndex')||Object.hasOwn(e,'spacing'))return false;
     if(Object.hasOwn(e,'defense')||Object.hasOwn(e,'guides')||Object.hasOwn(e,'inquiry'))return false;
     if(e.type==='next'&&s.passed&&(s.phase==='guide'||s.phase==='transfer')&&w.TransferProbes?.applies(m))e.inquiry=1;
     // If a pre-R11 example has already been attempted, keep it intact on
     // a return from the lab. New guides record a revision for the journal.
     if((e.type==='guide'||e.type==='apply-observation')&&w.PredictionPrompts?.guide&&
         !s.checks.some(check=>check.phase==='guide'&&!check.guides))e.guides=1;
     if(m.pathway&&s.phase==='advanced'&&e.type==='check')e.defense=1;
     if(e.type==='expedition'&&w.Expeditions?.get(m.id)?.freshSettings)e.freshSettings=1;
     if(e.type==='check'&&(s.phase==='advanced'||s.phase==='transfer'&&chapterTest(m)))e.spacing=1;
     const practice=e.type==='practice'&&s.phase==='done';
     const retry=e.type==='next'&&s.passed&&s.assisted&&['transfer','advanced'].includes(s.phase);
     if((practice||retry)&&(m.pathway||/^U\d\d-P\d\d-|^M\d\d$/.test(m.id))){
       const phase=practice?'advanced':s.phase,round=practice?s.nextReviewRound:s.round+1;
       const index=caseIndex(m,s,phase,round);
       if(index!==round||phase==='advanced'&&m.reviewCase)e.caseIndex=index;
     }
     const n=reduce(m,s,e);
     if(n===s)return false;
     // Consecutive edits are replacements. Keep the initial edit so a later
     // erase still replays as a change, and the newest text for resumption.
     // Never fold across a run, hint, check, case change or other action.
     let prior=list;
     if((e.type==='py-draft'||e.type==='py-transfer-draft')&&list.length>=2){
       const first=list.at(-2),last=list.at(-1);
       if(first.type===e.type&&last.type===e.type&&first.stamp===e.stamp&&last.stamp===e.stamp){
         const back=first.source===e.source&&first.guess===e.guess;
         prior=list.slice(0,back?-2:-1);
       }
     }
     if(prior.length>=12000){warning='This journal has reached its capacity. Export a copy.';return false}
     return commit({...data,last:k,streams:{...data.streams,[k]:[...prior,e]}},{...pages,[k]:n});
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
 const api=Object.freeze({open,key,tag,initial,reduce,trials,task,grade,ready,canApply,defended,settled});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 w.FieldRecords=api;
})(typeof window==='undefined'?globalThis:window);
