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
 function ranks(s){
   const achieved=Array.from({length:15},(_,i)=>done(s,i+1)),out=[];
   for(let i=0;i<A.ranks.length;i++){
     const [name,n,task]=A.ranks[i];
     const ok=i===5?achieved.slice(10,13).some(Boolean):i===7?achieved[14]&&s.project?.status==='defended':achieved[n-1];
     if(!ok)break;
     out.push(name);
   }
   return {achieved:out,title:out.at(-1)||'New observer',next:A.ranks[out.length]||null};
 }
 const config=(id,i)=>C[id]?.cases[i];
 function labStart(id,i){
   const spec=C[id], q=config(id,i);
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
   return r.lab.changed;
 }
 function change(id,r,a){
   const q=config(id,r.i),b=r.lab,spec=C[id];
   function mistake(wrong){return {...r,assisted:true,wrong,attempts:r.attempts+1}}
   if(a.type==='reset')return {...r,lab:labStart(id,r.i),pick:{},wrong:null};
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
     if(typeof pick.number!=='string'||!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(pick.number.trim()))return 'partial';
     const n=Number(pick.number);
     if(!Number.isFinite(n)||Math.abs(n-q.numeric.answer)>(q.numeric.tolerance||0)+1e-10)return 'number';
   }
   if(pick.claim!==0)return 'claim';
   if(pick.evidence!==0)return 'evidence';
   return 'correct';
 }
 function reduce(s,a){
   if(!a||typeof a.type!=='string')return s;
   if(a.type==='camera'){
     const z=a.value;
     if(!z||![z.lon,z.lat,z.zoom].every(Number.isFinite)||Math.abs(z.lat)>90||Math.abs(z.lon)>3600||z.zoom<=0||z.zoom>100)return s;
     return {...s,camera:{lon:z.lon,lat:z.lat,zoom:z.zoom}};
   }
   if(a.type==='region'&&A.country(a.value))return {...s,region:a.value};
   if(a.type==='project'&&w.StatProject&&open(s,'capital15')){
     const project=w.StatProject.change(s.project,a.value);
     return project!==s.project?{...s,project}:s;
   }
   const id=a.id;
   if(!open(s,id))return s;
   const p=page(s,id),r=p.run,q=config(id,r.i),b={...p},date=Number.isSafeInteger(a.time)&&a.time>=0&&a.time<8e15?a.time:0;
   function save(run){
     b.run=run;
     return {...s,current:id,region:country(id).id,pages:{...s.pages,[id]:b}};
   }
   if(a.type==='visit'&&(!s.pages[id]||s.current!==id))return save(r);
   if(a.type==='practice'&&p.earned&&r.phase==='done'){
     const next=1+(r.i%(C[id].cases.length-1));
     return save({...start(id,next),reviewing:true});
   }
   if(a.type==='next'&&r.phase==='passed'){
     if(!config(id,r.i+1))return s;
     return save(start(id,r.i+1));
   }
   if(a.type==='predict'&&r.phase==='predict'&&['agree','disagree','unsure'].includes(a.value)){
     return save({...r,pred:a.value,phase:'lab',diagnostic:a.diagnostic===true});
   }
   if(r.phase!=='lab')return s;
   if(a.type==='hint'&&r.hint<2)return save({...r,hint:r.hint+1,assisted:true});
   if(a.type==='answer'&&((a.key==='claim'&&integer(a.value,q.choices.length))||(a.key==='evidence'&&integer(a.value,q.reasons.length))||
       (a.key==='number'&&q.numeric&&typeof a.value==='string'&&a.value.length<=32))){
     if(r.pick[a.key]===a.value)return s;
     return save({...r,pick:{...r.pick,[a.key]:a.value},wrong:null});
   }
   if(a.type==='check'&&labReady(id,r)&&!r.wrong){
     const result=check(q,r.pick);
     if(result==='partial')return s;
     b.evidence=[...p.evidence,{case:r.i,correct:result==='correct',result,prediction:r.pred,help:r.hint,
       assisted:r.assisted,answer:r.pick,observation:r.lab,at:date,diagnostic:!!r.diagnostic}];
     if(result!=='correct')return save({...r,attempts:r.attempts+1,assisted:true,wrong:result});
     if(r.reviewing){
       if(!r.assisted&&date>=p.due){b.review=p.review+1;b.due=date+[3,7,14,30,60][Math.min(4,p.review)]*DAY}
       return save({...r,phase:'done'});
     }
     const earnedNow=r.i>0&&!r.assisted&&b.evidence.some(x=>x.case===0&&x.correct);
     if(earnedNow){b.earned=true;b.due=date+DAY}
     return save({...r,phase:earnedNow?'done':'passed'});
   }
   const updated=change(id,r,a);
   return updated===r?s:save(updated);
 }
 function replay(o){
   if(!o||o.v!==1||!Array.isArray(o.events)||o.events.length>100000||!Number.isSafeInteger(o.revision)||o.revision<0)throw Error('Invalid Statistics backup');
   return o.events.reduce((s,e)=>{const next=reduce(s,e);if(next===s)throw Error('Incompatible Statistics action');return next},blank());
 }
 function connect(storage){
   let raw=null,doc={v:1,revision:0,events:[]},state=blank(),warning='',locked=false,memory=!storage;
   try{raw=storage?.getItem(KEY)??null}catch{memory=true}
   if(raw!==null)try{const candidate=JSON.parse(raw);state=replay(candidate);doc=candidate}
   catch{locked=true;warning='The original Statistics file is protected. Restore a compatible backup to continue.'}
   if(memory)warning='This visit stays in memory. Export the evidence to keep it.';
   function commit(next,events,restoring=false){
     if(locked&&!restoring)return false;
     const d={v:1,revision:doc.revision+1,events},txt=JSON.stringify(d);
     if(txt.length>3500000||events.length>100000){warning='Notebook capacity reached. Export your evidence.';return false}
     try{
       if(!memory){
         if(storage.getItem(KEY)!==raw){warning='Another tab updated Statistics. Reload this page to continue.';return false}
         storage.setItem(KEY,txt);raw=txt;warning='';
       }
     }catch{memory=true;warning='Changes are in memory. Export a copy before closing.'}
     state=next;doc=d;locked=false;return true;
   }
   return {state:()=>state,issue:()=>warning,export:()=>locked?raw:JSON.stringify(doc),
     act(a){
       const e={...a,time:Date.now()},next=reduce(state,e);if(next===state)return false;
       const list=doc.events.slice(),last=list.at(-1);
       if(last&&e.type==='camera'&&last.type==='camera')list.pop();
       list.push(e);return commit(next,list);
     },
     restore(text){try{const o=JSON.parse(text),s=replay(o);return commit(s,o.events,true)}catch{return false}}
   };
 }
 w.StatProgress={blank,reduce,check,readings,labReady,open,page,earned,done,needs,cap,isCap,ranks,country,connect,replay,skills,KEY};
})(globalThis);
