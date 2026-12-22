/* The shorter campaigns share the v2 save, including export and restore.
   Mission keys are local to one realm. Replays change the draw, never the XP. */
(function(w){
  'use strict';
  const stages=['Learn','Apply','Challenge'];
  const key=n=>'v'+(n+1);
  function lessons(id){
    const route=typeof id==='string'&&Object.prototype.hasOwnProperty.call(w.MCVoyages,id)&&w.MCVoyages[id];
    if(!Array.isArray(route?.lessons))throw RangeError('Unknown voyage');
    return route.lessons;
  }
  function requireSlot(n,total){
    if(!Number.isInteger(n)||n<0||n>=total)throw RangeError('Invalid mission');
  }
  const validRoll=r=>Number.isSafeInteger(r)&&r>0&&r<1e9;
  function read(id,store=w.VGSave){
    const total=lessons(id).length*stages.length,raw=store.realm(id)||{};
    const keys=Array.from({length:total},(_,i)=>key(i));
    const solved=keys.filter(k=>Array.isArray(raw.solved)&&raw.solved.includes(k));
    const clean=solved.filter(k=>Array.isArray(raw.clean)&&raw.clean.includes(k));
    // An unfinished mission may have a miss or hint without a revealed answer.
    // Only a reveal replaces the question. Practice is a separate, unpaid draw.
    const retries={},practice={},assisted=[];
    for(const k of keys) {
      if(solved.includes(k)) {
        if(validRoll(raw.practice?.[k]))practice[k]=raw.practice[k];
      } else {
        if(validRoll(raw.retries?.[k]))retries[k]=raw.retries[k];
        if(Array.isArray(raw.assisted)&&raw.assisted.includes(k))assisted.push(k);
      }
    }
    const next=keys.findIndex(k=>!solved.includes(k));
    const has=n=>solved.includes(key(n)), retry=n=>retries[key(n)]||0;
    const eligible=n=>!has(n)&&!retry(n)&&!assisted.includes(key(n));
    return {total,solved,clean,next,has,retries,retry,practice,assisted,eligible};
  }
  function givens(id,n){
    const route=lessons(id);
    requireSlot(n,route.length*stages.length);
    return route[Math.floor(n/stages.length)].givens||'';
  }
  function draw(id,n,roll=0,store=w.VGSave){
    const route=lessons(id);
    requireSlot(n,route.length*stages.length);
    if(!Number.isSafeInteger(roll)||roll<0)throw RangeError('Invalid roll');
    const lesson=route[Math.floor(n/stages.length)];
    const random=w.Gen.rng(store.seed(id),id+':'+key(n),roll);
    return lesson.draw(random.int,n%stages.length);
  }
  // Different parameters can still produce the same prompt, or the same answer.
  // Prefer changing both. Keep the first distinct prompt as a bounded fallback.
  function nextRoll(id,n,previous,store=w.VGSave){
    const last=draw(id,n,previous,store);
    let fallback=null;
    for(let i=1;i<=50;i++){
      const roll=previous+i, task=draw(id,n,roll,store);
      if(task.prompt===last.prompt)continue;
      if(task.answer!==last.answer)return roll;
      fallback??=roll;
    }
    return fallback??previous+1;
  }
  function numbers(value){
    if(typeof value!=='string'&&typeof value!=='number')return [];
    const str=String(value).trim().replace(/[−–]/g,'-');
    // A comma is a decimal point, or groups thousands as in 32,400 and 1,234.5.
    const forms=[str.replace(',','.')];
    if(/^[+-]?[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?$/.test(str))forms.push(str.replace(/,/g,''));
    return forms.filter(t=>/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(t)).map(Number).filter(Number.isFinite);
  }
  function check(value,answer){
    return Number.isFinite(answer)&&numbers(value).some(n=>Math.abs(n-answer)<1e-8);
  }
  function save(id,{solved,clean,retries,assisted,practice},store){
    const slice={solved,clean,xp:solved.length*10,tools:[]};
    if(Object.keys(retries).length)slice.retries=retries;
    if(assisted.length)slice.assisted=assisted;
    if(Object.keys(practice).length)slice.practice=practice;
    return store.putRealm(id,slice);
  }
  function assist(id,n,store=w.VGSave){
    const p=read(id,store);
    requireSlot(n,p.total);
    if(!p.eligible(n))return true;
    p.assisted.push(key(n));
    return save(id,p,store);
  }
  function setPractice(id,n,roll,store=w.VGSave){
    const p=read(id,store);
    requireSlot(n,p.total);
    if(!p.has(n)||!validRoll(roll))return false;
    if(p.practice[key(n)]>=roll)return true;
    p.practice[key(n)]=roll;
    return save(id,p,store);
  }
  function setRetry(id,n,roll,store=w.VGSave){
    const p=read(id,store);
    requireSlot(n,p.total);
    if(!validRoll(roll))return false;
    if(p.has(n)||p.retry(n)>=roll)return true;
    p.retries[key(n)]=roll;
    return save(id,p,store);
  }
  function complete(id,n,unaided,store=w.VGSave,roll=0){
    const p=read(id,store);
    requireSlot(n,p.total);
    if(p.has(n))return {saved:true,award:0};
    // Another tab may have revealed this question since it opened here.
    if(roll<p.retry(n))return {saved:false,award:0,stale:true};
    if(unaided&&p.eligible(n))p.clean.push(key(n));
    p.solved.push(key(n));
    p.assisted=p.assisted.filter(k=>k!==key(n));
    // If the first solve was on a retry, begin future practice after that draw.
    if(validRoll(roll))p.practice[key(n)]=roll;
    delete p.retries[key(n)];
    const saved=save(id,p,store);
    return {saved,award:saved?10:0};
  }
  w.MCVoyage={stages,read,draw,givens,nextRoll,check,numbers,assist,setRetry,setPractice,complete};
})(window);
