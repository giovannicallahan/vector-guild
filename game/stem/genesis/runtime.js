(function(w){
 'use strict';
 const reading=x=>Number.isFinite(x)&&x>=0&&x<=10000;
 const count=x=>Number.isInteger(x)&&reading(x);
 const digits=x=>typeof x==='string'&&x.length<=48&&/^[0-9]+$/.test(x);
 const integer=x=>Number.isInteger(x)&&Math.abs(x)<=1e12;
 const mission=kind=>kind==='share'||kind==='audit';
 function validPair(kind,pair){
   if(mission(kind)){
     if(!pair||typeof pair!=='object'||Array.isArray(pair))return false;
     const entries=Object.entries(pair),audit=kind==='audit';
     return entries.length===(audit?3:2)&&entries.every(([k,v],i)=>
       /^[a-z]{1,16}$/.test(k)&&!['print','int','saved','share'].includes(k)&&(audit&&!i?digits(v):reading(v)));
   }
   if(!Array.isArray(pair)||pair.length!==2)return false;
   if(kind==='allocation')return reading(pair[0])&&reading(pair[1]);
   return (kind==='sensor'?digits(pair[0]):count(pair[0]))&&count(pair[1]);
 }
 function validOutput(kind,x){
   if(mission(kind))return Array.isArray(x)&&x.length===(kind==='audit'?2:1)&&
     x.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e12)&&(kind!=='audit'||integer(x[0]));
   if(kind==='allocation')return Number.isFinite(x)&&x>=0&&x<=1e12;
   if(kind==='sensor')return integer(x)||digits(x);
   return Array.isArray(x)&&x.length===2&&integer(x[0])&&integer(x[1]);
 }
 function run(source,inputs,signal){
   return execute('allocation',source,inputs,signal);
 }
 function controller(kind,source,inputs,signal){
   if(kind!=='sensor'&&kind!=='snapshot')return Promise.reject(Error('Choose the sensor or snapshot controller.'));
   return execute(kind,source,inputs,signal);
 }
 function transfer(source,program,signal){
   return execute(program.audit?'audit':'share',source,program.tests.map(t=>t.inputs),signal);
 }
 function execute(kind,source,inputs,signal){
   return new Promise((resolve,reject)=>{
     if(typeof source!=='string'||source.length>2048||!Array.isArray(inputs)||!inputs.length||inputs.length>8){
       reject(Error('Check the readings and keep your program within 2,048 characters.'));return;
     }
     const readings=[];
     for(const pair of inputs){
       if(!validPair(kind,pair)){reject(Error('Check the two input readings for each test.'));return}
       readings.push(mission(kind)?{...pair}:[pair[0],pair[1]]);
     }
     let worker,timer,done=false,ready=false;
     const finish=(error,value,original,code)=>{
       if(done)return;
       done=true;clearTimeout(timer);worker?.terminate();signal?.removeEventListener('abort',cancel);
       if(!error){resolve(value);return}
       const failure=Error(error);
       if(code)failure.code=code;
       if(typeof original==='string')failure.original=original.slice(0,256);
       reject(failure);
     };
     const cancel=()=>finish('Stopped. Your draft is safe.');
     if(signal?.aborted){cancel();return}
     const gap=mission(kind)?'Local Python could not start. Your rule is safe. Retry when the Python lesson files are available.':'Local Python is unavailable on this device. Use the visual controller.';
     // Tell a failed interpreter apart from a program error. In particular,
     // a fixed prediction exercise offers no program for the learner to simplify.
     const interrupted=()=>finish(gap,null,null,ready?'execution':'startup');
     try{
       worker=new Worker('stem/genesis/runtime-worker.mjs',{type:'module',name:'Python controller'});
       signal?.addEventListener('abort',cancel,{once:true});
       timer=setTimeout(interrupted,15000);
       worker.onerror=e=>{e.preventDefault();interrupted()};
       worker.onmessageerror=interrupted;
       worker.onmessage=({data})=>{
         if(data?.ready){
           if(ready)return;
           ready=true;clearTimeout(timer);
           timer=setTimeout(()=>finish('Time limit reached. Simplify the program and try again.',null,null,'execution'),1200);
           return;
         }
         if(data?.error){finish(data.error.slice(0,200),null,data.original,data.runtimeFailure?(ready?'execution':'startup'):undefined);return}
         const values=kind==='allocation'?data?.doses:data?.results;
         if(!Array.isArray(values)||values.length!==readings.length||!values.every(x=>validOutput(kind,x))){interrupted();return}
         finish(null,data);
       };
       worker.postMessage({kind,source,inputs:readings});
     }catch{interrupted()}
   });
 }
 w.PythonRuntime=Object.freeze({run,controller,transfer});
})(window);
