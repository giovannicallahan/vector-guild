/* One local file for discovery journals. Validate through the same lesson
   reducers as a normal startup. This is additive, never a save replacement. */
(function(w){
 'use strict';
 const kind='mira-discovery-journals',limit=32*1024*1024,receipt='mira-discovery-receipt';
 const error=code=>{throw new Error(code)};
 function allow(){
   const slots=new Map(w.CourseCatalog.map(p=>[w.CourseProgress.key(p.id),p.id]));
   for(const key of [w.StatProgress.KEY,w.MiraNotebook.KEY,w.FieldRecords.key,w.PathProjects.storageKey,w.EchoNotebook.key])
     slots.set(key,null);
   return slots;
 }
 function snapshot(store){
   const journals=[];
   for(const key of allow().keys()){
     const raw=store.getItem(key);if(raw!==null)journals.push([key,raw]);
   }
   return journals;
 }
 async function inspect(text){
   if(typeof text!=='string'||text.length>limit)error('invalid');
   const d=JSON.parse(text),slots=allow(),seen=new Set(),planets=[];
   if(d?.kind!==kind||d.version!==1||Object.keys(d).length!==3||!Array.isArray(d.journals)||
      !d.journals.length||d.journals.length>slots.size)error('invalid');
   for(const row of d.journals){
     if(!Array.isArray(row)||row.length!==2)error('invalid');
     const [key,raw]=row;
     if(!slots.has(key)||seen.has(key)||typeof raw!=='string'||!raw)error('invalid');
     seen.add(key);
     if(slots.get(key))planets.push(slots.get(key));
   }
   if(planets.length)await w.PlanetFiles.load(planets);
   const catalog=planets.length&&w.CourseProgress.build();
   for(const [key,raw] of d.journals){
     const id=slots.get(key),isolated={getItem:k=>key===k?raw:null};
     if(id){
       if(catalog.open(id,null).db.canRead(raw))continue;
     }else if(key===w.StatProgress.KEY){
       w.StatProgress.replay(JSON.parse(raw));continue;
     }else if(key===w.FieldRecords.key){
       if(w.FieldRecords.open(null).canRead(raw))continue;
     }else if(key===w.PathProjects.storageKey){
       if(w.PathProjects.open(null).db.canRead(raw))continue;
     }else if(key===w.EchoNotebook.key){
       w.EchoNotebook.read(JSON.parse(raw));continue;
     }else if(key===w.MiraNotebook.KEY){
       const db=w.MiraNotebook.open(isolated);
       if(db.locked()||db.issue())error('invalid');
       const data=JSON.parse(raw);
       for(const id of db.ids()){
         const lesson=w.MiraLessons.find(d=>d.id===id);
         if(!lesson)error('invalid');
         w.MiraNotebook.replay(await w.MiraLab.model(lesson),data.concepts[id].events);
       }
       continue;
     }
     error('invalid');
   }
   return d.journals;
 }
 async function copy(store){
   const journals=snapshot(store);
   if(!journals.length)error('empty');
   const text=JSON.stringify({kind,version:1,journals});
   if(new Blob([text]).size>limit)error('size');
   await inspect(text);
   if(JSON.stringify(snapshot(store))!==JSON.stringify(journals))error('changed');
   return text;
 }
 async function prepare(store,text){
   const journals=await inspect(text),writes=[];
   for(const [key,raw] of journals){
     const prior=store.getItem(key);
     if(prior===null)writes.push([key,raw]);
     else if(prior!==raw)error('conflict');
   }
   const adding=new Set(writes.map(x=>x[0]));
   return {count:writes.length,commit(){
     const inserted=[];
     try{
       for(const [key,raw] of journals)if(store.getItem(key)!==(adding.has(key)?null:raw))error('changed');
       for(const [key,raw] of writes){
         if(store.getItem(key)!==null)error('changed');
         store.setItem(key,raw);inserted.push([key,raw]);
       }
       for(const [key,raw] of journals)if(store.getItem(key)!==raw)error('changed');
     }catch(e){
       let uncertain=false;
       for(const [key,raw] of inserted.reverse())try{
         if(store.getItem(key)===raw)store.removeItem(key);
         if(store.getItem(key)!==null)uncertain=true;
       }catch{uncertain=true}
       error(uncertain?'partial':e.message==='changed'?'changed':'space');
     }
   }};
 }
 function save(text){
   const filename='mira-discoveries.json';
   if(w.AndroidSave?.exportFile){
     const bytes=new TextEncoder().encode(text);let out='';
     for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192));
     w.AndroidSave.exportFile(filename,btoa(out));return;
   }
   const a=document.createElement('a');
   a.download=filename;a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
 const messages={
   changed:'A journal changed in another tab. Reload this page before trying again.',
   empty:'There are no saved discoveries to copy yet. Begin a lesson first.',
   size:'The file is too large. Use the individual backups in Notebook.',
   conflict:'This device has different work in one or more journals. Nothing was replaced. Use a fresh browser profile or compare the individual backups in Notebook.',
   partial:'Storage changed during recovery. Reload and check Notebook before retrying. Keep your original file.',
   space:'Your device could not save every journal. The new entries were removed. Check storage space and try again.'
 };
 function mount(host,store){
   host.innerHTML='<h2>Back up your discoveries</h2><p>Keep saved lessons, experiments, projects and Afterlight observations in one file. It includes your own writing. Keep it private. Classic campaign saves are separate.</p>'+
    '<div class="actions"><button type="button" id="discovery-copy">Save all journals</button>'+
    '<button type="button" id="discovery-restore">Restore journals</button>'+
    '<input type="file" hidden accept=".json,application/json" aria-label="Choose a discoveries file"></div>'+
    '<p>Restore adds missing journals only. It never replaces different work.</p><p role="status" tabindex="-1"></p>';
   const [download,restore]=host.querySelectorAll('button'),file=host.querySelector('input'),notice=host.querySelector('[role=status]');
   const say=message=>{notice.textContent=message;if(host.isConnected)notice.focus()};
   try{if(w.sessionStorage.getItem(receipt)==='ok'){w.sessionStorage.removeItem(receipt);say('Journals restored. Open Notebook to continue.')}}catch{}
   const busy=on=>{download.disabled=restore.disabled=on;host.setAttribute('aria-busy',String(on))};
   download.onclick=async()=>{
     busy(true);
     try{
       const text=await copy(store);if(!host.isConnected)return;
       save(text);say('Backup prepared. Keep the file in a private location.');
     }catch(e){say(messages[e.message]||'Could not verify all journals. Your originals are untouched. Try an individual backup in Notebook.')}
     finally{busy(false)}
   };
   restore.onclick=()=>file.click();
   file.onchange=async()=>{
     const picked=file.files[0];file.value='';if(!picked)return;
     busy(true);
     try{
       if(picked.size>limit)error('size');
       const plan=await prepare(store,await picked.text());if(!host.isConnected)return;
       if(!plan.count){say('These journals are already here. Nothing changed.');return}
       if(!w.confirm('Add '+plan.count+' saved journal'+(plan.count===1?'':'s')+' to this browser and reload? Existing work stays in place.')){
         say('Restore cancelled. Nothing changed.');return;
       }
       plan.commit();
       try{w.sessionStorage.setItem(receipt,'ok')}catch{}
       w.location.reload();
     }catch(e){say(messages[e.message]||'This discoveries file could not be verified. No journals were added.')}
     finally{busy(false)}
   };
 }
 w.DiscoveryBackup=Object.freeze({copy,prepare,mount});
})(window);
