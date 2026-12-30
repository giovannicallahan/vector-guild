// Model replay runs trusted, packaged code in one disposable interpreter.
// The learner's bounded configuration is passed only as JSON data.
import {loadPyodide} from './vendor/pyodide.mjs';
import basic from './facility-python.mjs';
import sensors from './instruments-python.mjs';
import service from './maintenance-python.mjs';
self.onmessage=async({data})=>{
 self.onmessage=null;
 try{
   const {id,record}=data;
   if(!/^U06-P01-(C0[1-6]-(T0[1-3]|CAP)|PROJECT)$/.test(id))throw Error('lesson');
   const text=JSON.stringify(record);
   if(text.length>3072)throw Error('record');
   const lesson=id.slice(8),program=/^C0[34]/.test(lesson)?sensors:/^C0[56]/.test(lesson)?service:basic;
   const py=await loadPyodide({indexURL:new URL('./vendor/',import.meta.url).href,jsglobals:Object.create(null),fullStdLib:false,stdout:()=>{},stderr:()=>{},packages:[]});
   py.globals.set('_config',text);py.globals.set('_lesson',lesson);
   self.postMessage({ready:true});
   const parts=JSON.parse(py.runPython('import json\n'+program+'\njson.dumps(run(json.loads(_config), _lesson))'));
   if(!Array.isArray(parts)||parts.length!==3||parts.some(s=>typeof s!=='string'||s.length>1500))throw Error('format');
   self.postMessage({parts,version:py.runPython('import sys\nsys.version.split()[0]')});
 }catch{self.postMessage({error:'No Python result. The measured workshop remains available.'})}
};
