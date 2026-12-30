/* The planet is local, independent of both legacy saves. Progress is rebuilt
   only from accepted actions, including diagnostic and review attempts.
   The time stamp schedules practice and has no bearing on scoring. */
(function(w){
 'use strict';
 const A=w.StatisticsAtlas,C=w.StatLessons.catalog,L=w.StatLabs.labs,T=w.StatisticsTools;
 const KEY='mira-statistics-v1',DAY=86400000;
 const blank=()=>({pages:{},current:null,at:{},camera:null,region:'01',project:null});
 const earned=(s,id)=>!!s.pages[id]?.earned;
 const cap=n=>'capital'+String(n).padStart(2,'0');
 const done=(s,n)=>earned(s,cap(n));
 const isCap=id=>/^capital\d{2}$/.test(id);
 const country=id=>A.country(isCap(id)?id.slice(-2):A.city(id)?.country);
 const needs=(s,id)=>{
   const c=country(id);if(!c)return [];
   const gates=(isCap(id)?c.prerequisites:A.gates(id)).map(cap);
   return gates.concat(isCap(id)?c.cities.map(x=>x.id):[]).filter(x=>!earned(s,x));
 };
 const open=(s,id)=>!!C[id]&&!!country(id)&&needs(s,id).length===0;
 const skills=()=>[...A.cities.map(x=>x.id),...A.countries.map(x=>cap(x.id))];
 // From R10 on, a chapter test counts toward Master once it is passed again
 // on a later day. Earlier stars have no mark and count as they are.
 const chapters=14;
 const settled=s=>Array.from({length:chapters},(_,i)=>s.pages[cap(i+1)]).filter(p=>p?.earned&&(!p.spaced||p.review>0)).length;
 function ranks(s){
   const achieved=Array.from({length:15},(_,i)=>done(s,i+1)),out=[];
   for(let i=0;i<A.ranks.length;i++){
     const [name,n,task]=A.ranks[i];
     const ok=i===5?achieved.slice(10,13).some(Boolean):i===7?achieved[14]&&s.project?.status==='defended':i===6?achieved[n-1]&&(settled(s)===chapters||achieved[14]):achieved[n-1];
     if(!ok)break;
     out.push(name);
   }
   return {achieved:out,title:out.at(-1)||'New observer',next:A.ranks[out.length]||null};
 }
 // A supported last transfer unlocks a two-file audit. Require a decision
 // in one context and a justification in a different one. Never count a
 // corrected answer on the same attempt as an independent application.
 // Old attempts used different prompts. Keep their labels and meaning for
 // history and interrupted runs. Neither wording changes a scoring index.
 const initialText={
   relative:{"0":{"reasons":["South has 40% and North has 30%.","The larger count guarantees the larger share.","Only the total number of requests matters."]}},
   deviations:{"0":{"reasons":["The mean is 6 ms, so 4 − 6 = −2 ms.","The mean stays at five.","Only the changed point can have a deviation."]}},
   zscores:{"0":{"reasons":["The standardized distances are two and one.","The larger reading always has the larger z-score.","Different units make a relative comparison impossible."]}},
   capital03:{"0":{"reasons":["Both means are 5 ms, but the sample SDs are 1 and 3 ms.","Equal means guarantee equal squared deviations.","A larger range proves better calibration."]},"2":{"reasons":["Their population SDs are 2 and 1 ms, respectively.","A population SD always divides by n − 1.","Equal means guarantee equal standard deviations."]}},
   capital05:{"0":{"reasons":["Only 9 of 108 rings indicate storms, above the original 1%","The storm branch alone determines the answer","Any false ring makes a bell useless"]}},
   normal:{"0":{"choices":["Right of two SD above center","Left of two SD above center","Between the two symmetric cutoffs"]}},
   paired:{"0":{"choices":["Eight within-operator differences","Sixteen independent times","Two group averages alone"]}},
   capital10:{"0":{"reasons":["The absolute gaps for 17 and 19 are both one.","Opposite errors cancel in MAE.","Forecasts use the target as a predictor."]}},
   capital12:{"1":{"reasons":["Even the lower posterior mean is 32/48.","The prior mean can never change.","The interval must lie entirely above the cutoff."]}},
   mcmc:{"2":{"scene":"For a symmetric proposal the ratio of target densities is 1.6.","ask":"What is the acceptance rule?","choices":["Accept the move with certainty.","Reject values above one.","Divide the ratio by two."],"reasons":["The probability is capped at one.","A target density ratio must itself be a probability.","Symmetry means every move has probability 0.5."]}}
 };
 function config(id,i,wording=2,edition=2){
   const original=wording===1&&initialText[id];
   let cases=original?C[id].cases.map((q,k)=>original[k]?{...q,...original[k]}:q):C[id]?.cases;
   if(id==='quartiles'&&cases&&!cases[0].scene.includes('Type 7'))cases=[{...cases[0],scene:cases[0].scene+' Use Type 7 quartiles.'},...cases.slice(1)];
   if(!cases||i<cases.length)return cases?.[i];
   // New attempts have independent records. Older books replay the exact
   // historical comparison and never acquire a new key during migration.
   if(edition===3){
     const offset=[...id].reduce((n,c)=>(n*31+c.charCodeAt(0))%19,0);
     const task=w.StatNewCases[id](i-cases.length+offset);
     // After a cycle of study designs reverse the task. Have the learner
     // identify the supporting design among complete records and justify it.
     if(task.reports&&Math.floor((i-cases.length)/3)%2){
       return {scene:task.ask+' The research team concluded “'+task.choices[0]+'”',
         ask:'Which report supports the conclusion?',choices:task.reports,reasons:task.reasons,
         claimPrompt:'Select a report',transfer:true,reverse:true};
     }
     return {...task,transfer:true};
   }
   const turn=i-cases.length;
   if(id==='frequency'){
     const k=turn%3,m=2+Math.floor(turn/3)%4,labels=['Q','V','X'];
     const counts=[m,m+1,m-1];counts[k]++;
     const records=Array.from({length:m+2},(_,j)=>labels.filter((l,t)=>counts[t]>j).join('')).join('');
     const margin=counts[1]-counts[0];
     return {scene:'One more valid card for Q arrives after the displayed log closes. Compare V and Q after including that extra card.',
       ask:'Tally the displayed log. Would V still lead Q after the addition?',labels,records,
       choices:margin>1?['V stays ahead.','They tie.','Q leads.']:margin===1?['They tie.','V stays ahead.','Q leads.']:['Q leads.','V stays ahead.','They tie.'],
       reasons:margin>1?['V started two ahead.','A one-card lead disappears.','The two started tied.']:margin===1?['A one-card lead disappears.','V started two ahead.','The two started tied.']:['The two started tied.','V started two ahead.','Q started ahead.'],
       numeric:{answer:records.length+1,label:'New total',unit:'cards',tolerance:0}};
   }
   const [a,b]=[[1,2],[2,0],[0,1],[2,1],[1,0],[0,2]][turn%6].map(k=>cases[k]);
   const j=1+Math.floor(turn/6)%(b.reasons.length-1);
   return {scene:'File A · '+a.scene+' '+a.ask+' File B · '+b.scene+' '+b.ask+' A reviewer argues “'+b.reasons[j]+'”',
     ask:'Decide file A. Then replace the flawed argument in file B.',choices:a.choices,reasons:b.reasons,
     claimPrompt:'Decision for file A',reasonPrompt:'Replacement argument for file B',
     numeric:a.numeric&&{...a.numeric,label:'File A · '+a.numeric.label}};
 }
 function question(id,r){
   return config(id,r.i,r.wording,r.phase==='predict'?3:r.edition);
 }
 function labStart(id,i,edition){
   const spec=C[id], q=config(id,i,2,edition);
   if(spec.lab==='frequency')return {counts:q.labels.map(()=>0),bars:false,pin:null,restored:false,edited:false};
   return {values:L[spec.lab].fields.map(f=>f.initial||0),changed:false,pin:null};
 }
 function start(id,i=0){return {i,phase:'predict',pred:null,lab:labStart(id,i),pick:{},hint:0,attempts:0,wrong:null,assisted:false}}
 function page(s,id){return s.pages[id]||{earned:false,run:start(id),evidence:[],review:0,due:null}}
 const match=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 const integer=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
 function readings(q){return T.frequency([...q.records].map(x=>x==='?'?null:x),q.labels)}
 function labReady(id,r){
   if(C[id].lab==='frequency')return r.i===0?r.lab.restored:r.lab.bars;
   // Old saves may lack the observation flag. Their original checks replay
   // as recorded and their displayed reading can be used without a fake edit.
   return !!r.observing||r.lab.changed;
 }
 function change(id,r,a){
   const q=question(id,r),b=r.lab,spec=C[id];
   function mistake(wrong){return {...r,assisted:true,wrong,attempts:r.attempts+1}}
   if(a.type==='reset')return {...r,lab:labStart(id,r.i,r.edition),pick:{},work:[],wrong:null};
   if(spec.lab==='frequency'){
     if(a.type==='count'&&!b.bars&&integer(a.index,q.labels.length)&&Number.isInteger(a.value)&&a.value>=0&&a.value<=q.records.length){
       const counts=b.counts.slice();counts[a.index]=a.value;
       return {...r,wrong:null,lab:{...b,counts,edited:true}};
     }
     if(a.type==='build'&&b.edited&&!b.bars){
       const t=readings(q);
       if(b.counts.reduce((x,y)=>x+y,0)!==t.n)return mistake('total');
       if(!match(t.rows.map(x=>x.count),b.counts))return mistake('tally');
       return {...r,wrong:null,lab:{...b,bars:true}};
     }
     if(a.type==='pin'&&r.i===0&&b.bars&&!b.pin)return {...r,lab:{...b,pin:b.counts.slice()}};
     if(a.type==='recover'&&r.i===0&&b.pin&&!b.restored&&integer(a.index,q.records.length)){
       if(a.index!==5)return mistake('dropped');
       return {...r,wrong:null,lab:{...b,restored:true}};
     }
   }else{
     const f=L[spec.lab].fields;
     if(a.type==='set'&&integer(a.index,f.length)&&integer(a.value,f[a.index].options.length)&&a.value!==b.values[a.index]){
       const values=b.values.slice();values[a.index]=a.value;
       return {...r,lab:{...b,values,changed:true},wrong:null};
     }
     if(a.type==='pin'&&!match(b.pin,b.values))return {...r,lab:{...b,pin:b.values.slice()}};
     if(a.type==='unpin'&&b.pin)return {...r,lab:{...b,pin:null}};
   }
   return r;
 }
 function check(q,pick){
   if(!integer(pick.claim,q.choices.length)||!integer(pick.evidence,q.reasons.length))return 'partial';
   if(q.numeric){
     const input=typeof pick.number==='string'?pick.number.trim().replace(/^−/,'-'):'';
     if(!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(input))return 'partial';
     const n=Number(input);
     if(!Number.isFinite(n)||Math.abs(n-q.numeric.answer)>(q.numeric.tolerance||0)+1e-10)return 'number';
   }
   if(pick.claim!==0)return 'claim';
   if(pick.evidence!==0)return 'evidence';
   return 'correct';
 }
 function reduce(s,a){
   if(!a||typeof a.type!=='string')return s;
   if(a.spacing!==undefined&&(a.spacing!==1||a.type!=='check'||!isCap(a.id)))return s;
   if(a.type==='camera'){
     const z=a.value;
     if(!z||![z.lon,z.lat,z.zoom].every(Number.isFinite)||Math.abs(z.lat)>90||Math.abs(z.lon)>3600||z.zoom<=0||z.zoom>100)return s;
     return {...s,camera:{lon:z.lon,lat:z.lat,zoom:z.zoom}};
   }
   if(a.type==='region'&&A.country(a.value))return {...s,region:a.value};
   if(a.type==='project'&&w.StatProject&&open(s,'capital15')&&s.pages.capital15?.run.phase==='portfolio'){
     const project=w.StatProject.change(s.project,a.value);
     if(project===s.project)return s;
     if(project.status!=='defended')return {...s,project,current:'capital15'};
     const p=s.pages.capital15;
     return {...s,project,current:'capital15',pages:{...s.pages,capital15:{...p,earned:true,due:(a.time||0)+DAY,run:{...p.run,phase:'done'}}}};
   }
   const id=a.id;
   if(a.type==='restored'&&country(id)&&C[id]&&integer(a.through,100001)){
     if((s.restored?.[id]??-1)>=a.through)return s;
     return {...s,restored:{...s.restored,[id]:a.through}};
   }
   if(!open(s,id))return s;
   const p=page(s,id),r=p.run,b={...p},date=Number.isSafeInteger(a.time)&&a.time>=0&&a.time<8e15?a.time:0;
   function save(run){
     b.run=run;
     return {...s,current:id,region:country(id).id,pages:{...s.pages,[id]:b}};
   }
   if(a.type==='visit'&&(!s.pages[id]||s.current!==id))return save(r);
   if(id==='cases'&&a.type==='ledger-open'&&p.earned&&r.phase==='done'&&!r.ledger&&w.ObservationLedger){
     return save({i:0,phase:'ledger',ledger:[],hint:0,assisted:false,reviewing:true});
   }
   if(id==='cases'&&(r.ledger||a.type==='ledger'||a.type==='ledger-next')){
     const next=w.LedgerProgress?.change(s,a,p,date);
     return next?{...s,current:id,region:country(id).id,pages:{...s.pages,[id]:next}}:s;
   }
   if(a.type==='practice'&&p.earned&&r.phase==='done'){
     const next=(a.edition===3||r.edition===3)?p.evidence.reduce((n,x)=>Math.max(n,x.case),s.restored?.[id]??0)+1:1+(r.i%(C[id].cases.length-1));
     return save({...start(id,next),reviewing:true});
   }
   if(a.type==='next'&&r.phase==='passed'){
     const next=(a.edition===3||r.edition===3)&&r.i?Math.max(r.i,s.restored?.[id]??0)+1:r.i+1;
     return save({...start(id,next),diagnostic:r.diagnostic});
   }
   if(a.type==='predict'&&r.phase==='predict'&&['agree','disagree','unsure','skip'].includes(a.value)){
     const edition=a.edition===undefined?1:a.edition;
     if(![1,2,3].includes(edition)||p.evidence.some(x=>x.edition>edition))return s;
     return save({...r,...(a.observing===true?{observing:true}:{}),pred:a.value,wording:a.wording===2?2:1,edition,confidence:['low','medium','high'].includes(a.confidence)?a.confidence:'unspecified',
       rationale:typeof a.rationale==='string'?a.rationale.slice(0,220):'',phase:'lab',diagnostic:a.diagnostic===true});
   }
   if(r.phase!=='lab')return s;
   const q=question(id,r);
   if(a.type==='observe'&&C[id].lab!=='frequency'&&!labReady(id,r))return save({...r,observing:true});
   if(a.type==='craft'&&w.StatConstruction&&labReady(id,r)){
     const edited=w.StatConstruction.update(id,r,a);return edited===r?s:save(edited);
   }
   if(a.type==='hint'&&r.hint<2)return save({...r,hint:r.hint+1,assisted:true});
   if(a.type==='answer'&&((a.key==='claim'&&integer(a.value,q.choices.length))||(a.key==='evidence'&&integer(a.value,q.reasons.length))||
       (a.key==='number'&&q.numeric&&typeof a.value==='string'&&a.value.length<=32))){
     if(r.pick[a.key]===a.value)return s;
     return save({...r,pick:{...r.pick,[a.key]:a.value},wrong:null});
   }
   if(a.type==='check'&&labReady(id,r)&&!r.wrong){
     const extra=w.StatConstruction?.score(id,r)||'correct',main=check(q,r.pick);
     if(extra==='partial'||main==='partial')return s;
     const result=extra==='correct'?main:extra;
     if(result==='partial')return s;
     const restored=(s.restored?.[id]??-1)>=r.i;
     const supported=r.assisted||restored;
     b.evidence=[...p.evidence,{case:r.i,correct:result==='correct',result,prediction:r.pred,help:r.hint,
       confidence:r.confidence,rationale:r.rationale,attempt:p.evidence.length+1,work:r.work,wording:r.wording,edition:r.edition,
       assisted:supported,...(restored?{restored:true}:{}),answer:r.pick,observation:r.lab,at:date,diagnostic:!!r.diagnostic}];
     if(result!=='correct')return save({...r,attempts:r.attempts+1,assisted:true,wrong:result});
     if(r.reviewing){
       if(!supported&&date>=p.due){b.review=p.review+1;b.due=date+[3,7,14,30,60][Math.min(4,p.review)]*DAY}
       return save({...r,phase:'done'});
     }
     const earnedNow=r.i>0&&!supported&&b.evidence.some(x=>x.case===0&&x.correct);
     if(earnedNow&&id==='capital15')return save({...r,phase:'portfolio'});
     if(earnedNow){b.earned=true;b.due=date+DAY;if(a.spacing)b.spaced=true}
     return save({...r,phase:earnedNow?'done':'passed'});
   }
   const updated=change(id,r,a);
   return updated===r?s:save(updated);
 }
 function replay(o){
   if(!o||o.v!==1||!Array.isArray(o.events)||o.events.length>100000||!Number.isSafeInteger(o.revision)||o.revision<0)throw Error('Invalid Statistics backup');
   return o.events.reduce((s,e)=>{
     const next=reduce(s,e);
     if(next!==s)return next;
     // Old journals compacted keystrokes. Editing a field back to its
     // previous value could leave a redundant project edit in the log.
     const p=s.project,a=e?.value;
     if(e?.type==='project'&&a?.type==='edit'&&s.pages.capital15?.run.phase==='portfolio'&&
       w.StatProject?.fields[p?.status]?.includes(a.key)&&typeof a.value==='string'&&
       p.values[a.key]===a.value)return s;
     throw Error('Incompatible Statistics action');
   },blank());
 }
 function connect(storage){
   let raw=null,doc={v:1,revision:0,events:[]},state=blank(),warning='',locked=false,memory=!storage;
   try{raw=storage?.getItem(KEY)??null}catch{memory=true}
   if(raw!==null)try{const candidate=JSON.parse(raw);state=replay(candidate);doc=candidate}
   catch{locked=true;warning='The original Statistics file is protected. Restore a compatible backup to continue.'}
   if(memory)warning='This visit stays in memory. Export the evidence to keep it.';
   // Cache only the immutable prefix of a run of edits. Every accepted
   // keystroke still reaches durable storage before returning to the UI.
   let batch=null;
   function commit(next,events,restoring=false,edit=null){
     if(locked&&!restoring)return false;
     const d={v:1,revision:doc.revision===Number.MAX_SAFE_INTEGER?1:doc.revision+1,events};
     const txt=edit?'{"v":1,"revision":'+d.revision+',"events":['+edit.prefix+JSON.stringify(events.at(-1))+']}':JSON.stringify(d);
     if(txt.length>3500000||events.length>100000){warning='Notebook capacity reached. Export your evidence.';return false}
     try{
       if(storage&&(!memory||restoring)){
         if(storage.getItem(KEY)!==raw){warning='Another tab updated Statistics. Reload this page to continue.';return false}
         storage.setItem(KEY,txt);raw=txt;memory=false;warning='';
       }
     }catch{memory=true;warning='Changes are in memory. Export a copy before closing.'}
     if(memory)warning=restoring?'Restored in memory only. Export a copy before closing. Reloading will lose this restore.':'Changes are in memory. Export a copy before closing.';
     batch=edit;state=next;doc=d;locked=false;return true;
   }
   return {state:()=>state,issue:()=>warning,locked:()=>locked,export:()=>locked?raw:JSON.stringify(doc),
     act(a){
       if(Object.hasOwn(a,'spacing'))return false;
       const e={...a,time:Date.now()};if(e.type==='check'&&isCap(e.id))e.spacing=1;
       const next=reduce(state,e);if(next===state)return false;
       const list=doc.events.slice(),last=list.at(-1);
       // Toggle, classify and order actions keep their full interaction history.
       const field=e.type==='answer'&&e.key==='number'?'number':
         e.type==='craft'&&typeof e.value==='string'&&w.StatConstruction?.get(e.id,state.pages[e.id].run)?.kind==='table'?'cell/'+e.index:
         e.type==='project'&&e.value.type==='edit'?'project/'+e.value.key:null;
       if(field){
         if(batch&&batch.id===e.id&&batch.field===field){
           // Returning to the original value can also dismiss an error.
           // Keep the intermediate event when removing it would undo that.
           if(reduce(batch.base,e)!==batch.base){
             list[list.length-1]=e;
             return commit(next,list,false,batch);
           }
           // A rejection can clear rehearsal fields between two edits.
           // Only the actual state immediately before this batch determines
           // whether its final entry can safely disappear.
           if((e.type==='project'||!page(batch.base,e.id).run.wrong)&&
              batch.base.current===next.current&&batch.base.region===next.region){
             list.pop();
             return commit(next,list);
           }
         }
         const prefix=list.length?JSON.stringify(list).slice(1,-1)+',':'';
         list.push(e);
         return commit(next,list,false,{id:e.id,field,base:state,prefix});
       }
       if(last&&e.type==='camera'&&last.type==='camera')list.pop();
       list.push(e);return commit(next,list);
     },
     restore(text){
       try{
         const o=JSON.parse(text),events=o.events;
         let next=replay(o);
         // A confirmed rollback may omit a disclosed answer or a hint. Carry
         // the highest exposed case across imports, even if the slot is locked.
         // No scores, responses or private text are copied into another book.
         if(!locked){
           const seen={...state.restored};
           // Two backups can have the same number of checks but reach
           // different cases. A run with three attempts at one problem
           // cannot account for exposure to the next two problems.
           const exposed=p=>p?p.evidence.reduce((n,x)=>Math.max(n,x.case),p.run.assisted?p.run.i:-1):-1;
           for(const [id,prior] of Object.entries(state.pages)){
             const through=exposed(prior);
             if(through>exposed(next.pages[id]))seen[id]=Math.max(seen[id]??-1,through);
           }
           for(const [id,through] of Object.entries(seen)){
             if(through<=(next.restored?.[id]??-1))continue;
             const flag={type:'restored',id,through},after=reduce(next,flag);
             if(after===next)throw Error('Invalid recovery');
             events.push(flag);next=after;
           }
         }
         return commit(next,events,true);
       }catch{return false}
     }
   };
 }
 w.StatProgress={blank,reduce,config,question,check,readings,labReady,open,page,earned,done,needs,cap,isCap,ranks,settled,country,connect,replay,skills,KEY};
})(globalThis);
