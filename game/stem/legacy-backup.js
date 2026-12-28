/* History-only import for 5.2 data. A file can select a format, never a storage
   key. The original map and checkpoint readers still own the actual imports.
   The recovery journal holds the precise pre-write strings of affected keys. */
(function(w){
 'use strict';
 const save=w.VGSave, C=w.GenesisHost?.Checkpoint;
 const recovery='mira-stem-legacy-recovery-v1', note='genesis-home-note-v1';
 const world={planetId:'pelara',seed:847291,generatorVersion:'pelara-r01'};
 const json=JSON.stringify, equal=(a,b)=>json(a)===json(b);
 const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const strings=x=>Array.isArray(x)&&x.every(v=>typeof v==='string');
 const count=x=>Number.isSafeInteger(x)&&x>=0;
 const mapOK=x=>object(x)&&x.v===2&&count(x.seed)&&typeof x.intro==='boolean'&&object(x.realms)&&
   Object.values(x.realms).every(s=>object(s)&&strings(s.solved)&&strings(s.tools)&&
     (!('xp' in s)||count(s.xp)))&&(!('meta' in x)||object(x.meta))&&
   (!('seeds' in x)||object(x.seeds)&&Object.values(x.seeds).every(count));
 const sameWorld=r=>Object.keys(world).every(k=>r[k]===world[k]);
 const label=scope=>scope==='both'?'map and archived expedition':scope==='trip'?'archived expedition':'map';
 const getKeys=scope=>scope==='map'?[save.KEY]:scope==='trip'?[...C.SLOTS,note]:[save.KEY,...C.SLOTS,note];
 function snapshot(store,scope){
   return Object.fromEntries(getKeys(scope).map(k=>[k,store.getItem(k)]));
 }
 // Honor the newest readable checkpoint that the original reader would use.
 function checkpoint(data){
   let best=null;
   for(const key of C.SLOTS){
     const raw=data[key];
     if(raw==null)continue;
     if(typeof raw!=='string'||raw.length>C.MAX_CHARS)throw Error();
     const slot=C._open(raw);
     if(slot.state!=='good'||!sameWorld(slot.record))throw Error();
     if(!best||best.seq<slot.seq)best=slot;
   }
   if(data[note]!=null){
     const raw=data[note],n=JSON.parse(raw);
     if(typeof raw!=='string'||raw.length>4000||!object(n)||typeof n.title!=='string'||typeof n.text!=='string')throw Error();
   }
   return best;
 }
 function bundle(data){
   const map=data[save.KEY]==null?null:JSON.parse(data[save.KEY]);
   if(data[save.KEY]!=null&&!mapOK(map))throw Error();
   const top=checkpoint(data);
   if(!top)return map;
   const trip=C.wrap(top.record);
   if(!map)return trip; // The original standalone file carries one playable record.
   const keys=Object.fromEntries(getKeys('trip').filter(k=>data[k]!=null).map(k=>[k,data[k]]));
   return {...map,genesis:{...trip,keys}};
 }
 function inspect(file) {
   if(!object(file))throw Error();
   const scope=file.kind==='genesis-expedition'?'trip':file.genesis===undefined?'map':'both';
   if(scope!=='trip'&&(!mapOK(file)||'kind' in file||'events' in file))throw Error();
   if(scope==='trip'&&('realms' in file||'genesis' in file))throw Error();
   if(scope!=='map'){
     const g=scope==='trip'?file:file.genesis;
     const decoded=C.unwrap(g);
     if(!decoded.ok||!sameWorld(decoded.record)||g.body.length>C.MAX_CHARS)throw Error();
     if(g.keys!==undefined){
       if(!object(g.keys)||Object.keys(g.keys).some(k=>!getKeys('trip').includes(k)))throw Error();
       const top=checkpoint(g.keys);
       if(!top||!equal(top.record,decoded.record))throw Error();
     }
   }
   return scope;
 }
 function savedCopy(raw) {
   if(!raw)return null;
   const copy=JSON.parse(raw);
   if(copy?.v!==1||!['map','trip','both'].includes(copy.scope)||!object(copy.before))throw Error();
   const keys=getKeys(copy.scope);
   if(!equal(Object.keys(copy.before).sort(),keys.slice().sort())||
       keys.some(k=>copy.before[k]!==null&&typeof copy.before[k]!=='string'))throw Error();
   return copy;
 }
 const journal=(scope,before)=>json({v:1,scope,before});
 function persistCopy(store,scope,before,old){
   if(old!==store.getItem(recovery)||!equal(before,snapshot(store,scope)))throw Error();
   const raw=journal(scope,before);
   store.setItem(recovery,raw);
   if(raw!==store.getItem(recovery)||!equal(before,snapshot(store,scope)))throw Error();
 }
 function replaceExact(store,scope,raw){
   // Undo can return a previously empty slot to its original absent state.
   // Never touch notebook data, preferences, the v1 source or unrelated slots.
   for(const key of getKeys(scope)){
     if(store.getItem(key)===raw[key])continue;
     if(raw[key]===null)store.removeItem(key);
     else store.setItem(key,raw[key]);
   }
   save.forget();
   if(!equal(snapshot(store,scope),raw))throw Error();
 }
 function conflict(part){throw Object.assign(Error(),{conflict:part})}
 function apply(store,scope,file) {
   if(scope==='trip'){
     const log=C.create({storage:store,world});
     try{
       const result=log.import(file);
       if(!result.ok)throw Error();
       if(log.export()?.body!==file.body)conflict('trip');
     }finally{log.destroy()}
     return;
   }
   const result=save.importAny(file);
   if(result.skipped?.some(x=>x.code==='changed-elsewhere'))conflict('trip');
   if(!result.ok||result.partial)throw Error();
   const back=save.transferSnapshot().data;
   if(!back)throw Error();
   if(back.seed!==file.seed||!equal(back.realms,file.realms))conflict('map');
   if(scope==='both'){
     const top=checkpoint(snapshot(store,scope));
     if(!top||!equal(top.record,C.unwrap(file.genesis).record))conflict('trip');
   }
 }
 function download(file,name) {
   if(!file)throw Error();
   const text=json(file);
   if(w.AndroidSave?.exportFile){
     const bytes=new TextEncoder().encode(text);
     let chars='';
     for(let i=0;i<bytes.length;i+=16384) chars+=String.fromCharCode(...bytes.subarray(i,i+16384));
     w.AndroidSave.exportFile(name,w.btoa(chars));
   }else{
     const a=document.createElement('a');
     a.download=name;a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));
     a.click();w.setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   }
 }
 let announcement='';
 function mount(el,refresh){
   if(!el||!save||!C)return;
   let store;
   try{store=w.localStorage;store.getItem(recovery)}
   catch{el.textContent='Earlier backups need access to local storage.';return}
   el.innerHTML='<h2>Earlier game backups</h2>'+
     '<p>Save or restore a 5.2 map, an expedition checkpoint or a combined file. Statistics and experiment notebooks stay separate. Restoring a checkpoint keeps it archived.</p>'+
     '<div class="tools"><button type="button" id="legacy-export">Save a copy</button>'+
     '<button type="button" id="legacy-restore">Restore a file</button>'+
     '<input hidden type="file" accept=".json,application/json" id="legacy-file"></div>'+
     '<div class="tools"><button type="button" id="legacy-copy">Save recovery copy</button>'+
     '<button type="button" id="legacy-undo">Undo last restore</button></div>'+
     '<p id="legacy-status" role="status" tabindex="-1"></p>';
   const get=id=>el.querySelector('#legacy-'+id),picker=get('file'),status=get('status');
   const tell=msg=>{status.textContent=msg};
   function controls(){
     let previous;
     try{previous=store.getItem(recovery)}
     catch{tell('Local storage is unavailable. Reopen History to try again.');return}
     get('undo').hidden=get('copy').hidden=!previous;
     try{
       const copy=savedCopy(previous);
       if(copy)get('copy').hidden=!bundle(copy.before);
     }catch{get('copy').hidden=true}
     try{get('export').disabled=!bundle(snapshot(store,'both'))}
     catch{get('export').disabled=false}
   }
   function complete(msg) {
     if(typeof refresh==='function'){
       announcement=msg;
       refresh();
     }else{controls();tell(msg)}
   }
   function output(previous) {
     try {
       const data=previous?savedCopy(store.getItem(recovery)).before:snapshot(store,'both');
       const copy=bundle(data);
       const name=previous?'mira-legacy-recovery.json':copy?.kind?'mira-expedition.json':'mathcosmos-save.json';
       download(copy,name);
       tell('Save requested. Keep this file before replacing any records.');
     }catch{tell('Could not make a complete copy. Your saved records are unchanged.')}
   }
   function change(file,undo,selected) {
     let scope,old,before,prior;
     try{
       old=store.getItem(recovery);prior=savedCopy(old);
       scope=undo?prior.scope:inspect(file);
       before=snapshot(store,scope);
       if(selected&&getKeys(scope).some(k=>selected[k]!==before[k])){
         tell('Another tab changed the save. Check the current records before trying again.');return;
       }
       if(undo?equal(before,prior.before):equal(bundle(before),file)){
         tell('These records are already here. No changes made.');return;
       }
     }catch{tell('This is not a compatible 5.2 backup, or stored data needs recovery. No changes made.');return}
     const what=label(scope);
     const empty=!undo&&scope!=='trip'&&Object.keys(file.realms).length===0;
     const message=(undo?'Undo the last restore of the ':'Restore the ')+what+
       '? '+(empty?'The selected map has no missions. ':'')+'This replaces the corresponding progress on this device. '+
       'A verified local copy will keep the current records.'+
       (old?' It will replace the previous recovery copy.':'')+
       ' Your two learning notebooks are unaffected.';
     if(!w.confirm(message)){tell('Canceled. No changes made.');return}
     try{persistCopy(store,scope,before,old)}
     catch{tell('Could not verify a recovery copy. Check available storage and other open tabs. Your game was not replaced.');return}
     try{
       if(undo)replaceExact(store,scope,prior.before);else apply(store,scope,file);
     }catch(error){
       try{
         if(error.conflict){
           // Never replace another tab's valid checkpoint with our old text.
           if(error.conflict==='trip'&&scope==='both'){
             const {genesis,...map}=file;
             if(equal(save.transferSnapshot().data,map))replaceExact(store,'map',{[save.KEY]:before[save.KEY]});
           }
           complete('Another tab changed progress during restore. Check your records and save the recovery copy before trying again.');
           return;
         }
         replaceExact(store,scope,before);
         if(old&&store.getItem(recovery)===journal(scope,before)){
           try{store.setItem(recovery,old)}catch{}
         }
         complete('Restore failed. The original records were put back.');
       }catch{complete('Restore interrupted. Use Undo last restore to recover the previous records.')}
       return;
     }
     complete((undo?'Reinstated the previous ':'Restored the ')+what+'. A local recovery copy is available.');
   }
   get('export').onclick=()=>output(false);
   get('copy').onclick=()=>output(true);
   get('undo').onclick=()=>change(null,true);
   get('restore').onclick=()=>picker.click();
   picker.onchange=async()=>{
     const f=picker.files[0];picker.value='';
     if(!f)return;
     try{
       const before=snapshot(store,'both');
       if(f.size>16*1024*1024)throw Error();
       const data=JSON.parse(await f.text());
       if(el.isConnected&&status.isConnected)change(data,false,before);
     }catch{tell('Cannot read this backup. Choose a 5.2 JSON file up to 16 MB. No changes made.')}
   };
   controls();
   if(announcement){
     tell(announcement);announcement='';
     w.requestAnimationFrame(()=>{if(status.isConnected)status.focus()});
   }
 }
 w.STEMBackup={mount};
})(window);
