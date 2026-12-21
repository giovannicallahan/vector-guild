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
  function read(id,store=w.VGSave){
    const total=lessons(id).length*stages.length,raw=store.realm(id)||{};
    const keys=Array.from({length:total},(_,i)=>key(i));
    const solved=keys.filter(k=>Array.isArray(raw.solved)&&raw.solved.includes(k));
    const clean=solved.filter(k=>Array.isArray(raw.clean)&&raw.clean.includes(k));
    const next=keys.findIndex(k=>!solved.includes(k));
    return {total,solved,clean,next,has:n=>solved.includes(key(n))};
  }
  function draw(id,n,roll=0,store=w.VGSave){
    const route=lessons(id);
    requireSlot(n,route.length*stages.length);
    if(!Number.isSafeInteger(roll)||roll<0)throw RangeError('Invalid roll');
    const lesson=route[Math.floor(n/stages.length)];
    const random=w.Gen.rng(store.seed(id),id+':'+key(n),roll);
    return lesson.draw(random.int,n%stages.length);
  }
  function check(value,answer){
    if(!Number.isFinite(answer)||(typeof value!=='string'&&typeof value!=='number'))return false;
    const str=String(value).trim().replace(/[−–]/g,'-');
    const matches=t=>/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(t)&&Math.abs(Number(t)-answer)<1e-8;
    // A comma is a decimal point, or groups thousands as in 32,400 and 1,234.5.
    return matches(str.replace(',','.'))||
      (/^[+-]?[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?$/.test(str)&&matches(str.replace(/,/g,'')));
  }
  function complete(id,n,unaided,store=w.VGSave){
    const {total,solved,clean,has}=read(id,store);
    requireSlot(n,total);
    if(has(n))return {saved:true,award:0};
    solved.push(key(n));
    if(unaided)clean.push(key(n));
    const xp=solved.length*10;
    const saved=store.putRealm(id,{solved,clean,xp,tools:[]});
    return {saved,award:saved?10:0};
  }
  w.MCVoyage={stages,read,draw,check,complete};
})(window);
