/* Optional telescope notebook. No access to graded course or project saves.
   Every comparison can be reconstructed from the chosen settings alone. */
(function(root){
 'use strict';
 const E=typeof module==='object'&&module.exports?null:root.GenesisEcho;
 const key='mira-afterlight-v1';
 const fields=Object.freeze([
   {name:'First light',number:'I',depth:12,day:1,end:3,seed:71,span:30},
   {name:'Lantern',number:'II',depth:8,day:2,end:9,seed:46,span:38},
   {name:'Kestrel',number:'III',depth:4.5,day:3,end:16,seed:153,span:48},
   {name:'Hearth',number:'IV',depth:20,day:5,end:9,seed:98,span:50},
   {name:'Meridian',number:'V',depth:24,day:1,end:6,seed:19,span:44}
 ].map(Object.freeze));
 // Preserve the exact measurement days used by earlier development notebooks.
 const previous=fields.map((f,i)=>i===2?{...f,depth:15,day:2,end:10}:i===4?{...f,day:2}:f);
 const initial=()=>({v:2,events:[],setting:3,epoch:fields[0].day});
 const valid=n=>Number.isInteger(n)&&n>=0&&n<=24;
 function read(log,geometry=E){
   const targets=log?.v===1?previous:fields;
   if(![1,2].includes(log?.v)||!Array.isArray(log.events)||log.events.length>256||!valid(log.setting))throw new Error('Invalid notebook');
   let index=0,result=null,archive=[],trials=[],done=false;
   for(const action of log.events){
     const f=targets[index];
     if(action==='next'){
       if(!result||done||!index&&!result.correct)throw new Error('Out of sequence');
       index=index%4+1;result=null;
     }else if(action==='again'){
       if(!done)throw new Error('No finished observation');
       index=index%4+1;result=null;done=false;
     }else if(action==='send'){
       if(!result?.correct||!index||done)throw new Error('No verified prediction');
       // Retain this notebook version's geometry when replaying a saved field.
       if(!archive.some(row=>row.index===index))archive.push({...result,f});
       done=true;
     }else {
       const stage=!index&&action&&typeof action==='object'&&!Array.isArray(action);
       const day=stage?action.day:f.day,entry=stage?action.depth:action;
       if(!valid(entry)||done||index&&result||result?.correct||![f.day,f.end].includes(day))throw new Error('Unexpected comparison');
       const measured=geometry.radius(day,f.depth);
       const actual=index?geometry.radius(f.end,f.depth):measured;
       const model=index?entry:geometry.radius(day,entry);
       result={index,field:f.name,day:index?f.end:day,entry,actual,measured,model,correct:Math.abs(model-actual)<1e-7};
       trials.push(result);
     }
   }
   const f=targets[index];
   if(![f.day,index&&!result?f.day:f.end].includes(log.epoch))throw new Error('Invalid observation date');
   const repeat=index>0&&trials.some(x=>x.index===index&&x!==result);
   return {index,f,result,trials,archive,done,repeat};
 }
 function open(storage,geometry=E){
   let log=initial(),raw=null,notice='';
   try{
     raw=storage?.getItem(key)??null;
     if(raw!==null){const candidate=JSON.parse(raw);read(candidate,geometry);log=candidate}
   }catch{notice='The original notebook is untouched. This visit will stay in memory.'}
   if(!storage)notice='This visit will stay in memory.';
   function save(next){
     const checked=read(next,geometry);log=next;
     if(!notice)try{
       if(storage.getItem(key)!==raw)notice='The notebook changed in another tab. Reload to use its newer observations.';
       else{
         const value=JSON.stringify(log);storage.setItem(key,value);raw=value;
       }
     }catch{notice='Storage is unavailable. This visit will stay in memory.'}
     return checked;
   }
   function act(choice){
     const state=read(log,geometry);
     if(!valid(choice)&&!['again','next','send'].includes(choice))return false;
     let prior=log.events;
     if(prior.length>=240){
       // Bound the log without discarding unique postcards. Each completed lap
       // begins at field II. Keep the initial fit, one lap with every unique
       // verified result, and the most recent part of the current sequence.
       if(!state.index)prior=prior.slice(-40);
       else{
         const fit=prior.indexOf('next');
         const start=[fit];
         for(let i=fit+1;i<prior.length;i++)if(prior[i]==='again'||prior[i]==='next')start.push(i);
         const cut=start[Math.floor((start.length-1)/4)*4];
         const compact=[prior[fit-1],'next'];
         if(cut>fit){
           for(let i=1;i<=4;i++){
             const found=state.archive.find(x=>x.index===i);
             const original=state.trials.find(x=>x.index===i);
             if(found)compact.push(found.entry,'send','again');
             else if(original)compact.push(original.entry,'next');
           }
         }
         prior=compact.concat(prior.slice(cut+1));
       }
     }
     const events=prior.concat(!state.index&&valid(choice)?{depth:choice,day:log.epoch}:choice);
     const advance=choice==='next'||choice==='again';
     const f=advance?(log.v===1?previous:fields)[state.index%4+1]:state.f;
     const epoch=advance?f.day:state.index?f.end:log.epoch;
     try{return save({v:log.v,events,setting:advance?5:log.setting,epoch})}catch{return false}
   }
   return {
     get status(){return notice},
     snapshot:()=>({...read(log,geometry),setting:log.setting,epoch:log.epoch}),
     tune:n=>valid(n)&&save({...log,setting:n}),
     observe:t=>{try{return save({...log,epoch:t})}catch{return false}},
     act
   };
 }
 const api={key,fields,initial,read,open};
 if(typeof module==='object'&&module.exports)module.exports=api;
 root.EchoNotebook=api;
})(typeof window==='undefined'?globalThis:window);
