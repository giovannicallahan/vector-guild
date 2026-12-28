/* Separate from VGSave and Genesis expedition saves. Rebuild each notebook
   page by replaying permitted actions through its model. A saved boolean or
   score alone can never award a star. One atomic write per accepted event. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.MiraNotebook=factory();
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const KEY='mira-stem-v1', MAX_EVENTS=4096;
  const object=o=>o&&typeof o==='object'&&!Array.isArray(o);
  const safeId=s=>typeof s==='string'&&/^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*){2}$/.test(s)&&s.length<=96;
  const fresh=()=>({v:1,revision:0,current:null,concepts:{}});
  function initial(m){
    return {step:'watch',experiment:m.create(),choices:{},attempts:{},assistance:[],evidence:[],
      solved:[],transfer:0,discovery:false,feedback:null,awaitingFresh:false};
  }
  const caseOf=s=>s.step==='explain'?'explain':('transfer-'+s.transfer);
  const unique=(a,v)=>a.includes(v)?a:[...a,v];
  const fields=s=>s.step==='explain'?['observation']:['more','reason'];
  function reduce(m,s,a){
    if(!object(a)||typeof a.type!=='string')return s;
    const e=s.experiment, id=caseOf(s), choice=s.step==='explain'||s.step==='transfer';
    if(a.type==='predict'&&s.step==='watch'){
      const v=m.act(e,a);
      if(!v.prediction)return s;
      return {...s,step:'lab',experiment:v};
    }
    if(a.type==='reset'&&s.step!=='watch'){
      const experiment=m.act(e,{type:'reset'});
      if(experiment===e&&s.step==='lab'&&!s.feedback)return s;
      return {...s,experiment,step:'lab',choices:{},feedback:null,awaitingFresh:false};
    }
    if(s.step==='lab'){
      if(!['add','pin','remove','compare','try','set'].includes(a.type))return s;
      const experiment=m.act(e,a);
      if(experiment===e)return s;
      return {...s,experiment,step:experiment.compared?'explain':'lab',feedback:null};
    }
    if(!choice)return s;
    if(a.type==='fresh'&&s.awaitingFresh&&s.step==='transfer'&&m.transfer(s.transfer+1)){
      return {...s,transfer:s.transfer+1,choices:{},feedback:null,awaitingFresh:false};
    }
    if(s.awaitingFresh)return s;
    if(a.type==='hint'&&!s.assistance.includes(id)){
      return {...s,assistance:unique(s.assistance,id),feedback:{code:'hint',caseId:id}};
    }
    if(a.type==='choose'&&fields(s).includes(a.key)&&typeof a.value==='string'&&
        /^[A-Za-z0-9_-]{1,48}$/.test(a.value)&&s.choices[a.key]!==a.value){
      return {...s,choices:{...s.choices,[a.key]:a.value},feedback:null};
    }
    if(a.type!=='check'||!fields(s).every(k=>s.choices[k]))return s;
    const answer={caseId:id,...s.choices}, r=m.grade(e,answer);
    if(!r||['pending','unknown','incomplete'].includes(r.code))return s;
    if(s.feedback&&s.feedback.code===r.code)return s;
    const assisted=s.assistance.includes(id)||!!s.attempts[id];
    const next={...s,feedback:r,attempts:{...s.attempts,[id]:(s.attempts[id]||0)+1},
      evidence:[...s.evidence,{answer,assisted,correct:r.ok,code:r.code}]};
    if(!r.ok)return {...next,assistance:unique(s.assistance,id)};
    next.solved=unique(s.solved,id);
    next.choices={};
    if(s.step==='explain'){
      next.step='transfer';
      next.awaitingFresh=!!s.attempts['transfer-'+s.transfer]&&s.solved.includes('transfer-'+s.transfer)&&!s.discovery;
      return next;
    }
    if(!assisted&&next.solved.includes('explain'))next.discovery=true;
    if(!next.discovery)next.awaitingFresh=true;
    else next.step='discover';
    return next;
  }
  function valid(data){
    return object(data)&&data.v===1&&Number.isSafeInteger(data.revision)&&data.revision>=0&&
      object(data.concepts)&&Object.keys(data.concepts).length<=128&&
      (data.current===null||safeId(data.current)&&Object.prototype.hasOwnProperty.call(data.concepts,data.current))&&
      Object.entries(data.concepts).every(([id,c])=>safeId(id)&&object(c)&&Array.isArray(c.events)&&
        c.events.length<=MAX_EVENTS&&c.events.every(e=>object(e)&&Object.keys(e).length<=4&&
          Object.entries(e).every(([k,v])=>['type','key','value'].includes(k)&&typeof v==='string'&&v.length<=48)));
  }
  function replay(m,events){
    let s=initial(m);
    for(const a of events){
      const next=reduce(m,s,a);
      if(next===s)throw Error('The saved action is out of sequence.');
      s=next;
    }
    return s;
  }
  function parse(raw){
    if(raw===null)return fresh();
    if(typeof raw!=='string'||raw.length>2000000)throw Error('Unknown notebook format.');
    const data=JSON.parse(raw);
    if(!valid(data))throw Error('This notebook needs a compatible version.');
    return data;
  }
  function open(store){
    let data=fresh(), previous=null, locked=false, issue='', memory=false;
    function read(){
      try{previous=store.getItem(KEY)}catch{memory=true;issue='Storage is unavailable. This visit stays in memory.';return}
      try{data=parse(previous);locked=false;issue=''}catch{locked=true;issue='Your existing notebook is protected. Export it before restoring a valid copy.'}
    }
    read();
    function persist(next,restoring=false){
      if(locked)return false;
      if(!valid(next)){issue='This notebook is full. Export a copy to keep your evidence.';return false}
      const text=JSON.stringify(next);
      if(text.length>2000000){issue='Notebook storage is full. Export your discoveries.';return false}
      if(!memory||restoring)try{
        if(store.getItem(KEY)!==previous){issue='This notebook changed in another tab. Reload to continue.';return false}
        store.setItem(KEY,text);previous=text;memory=false;issue='';
      }catch{issue='Storage is full or unavailable. Your changes are in memory. Export a copy.';memory=true}
      if(restoring&&memory)issue='Notebook restored in memory only. Export a copy before closing. Reloading will lose this restore.';
      data=next;return true;
    }
    function events(id){return data.concepts[id]?.events||[]}
    function page(id,m){
      try{return replay(m,events(id))}
      catch{locked=true;issue='This notebook contains an incompatible action. Your original copy is protected.';return initial(m)}
    }
    function apply(id,m,a){
      if(!safeId(id)||locked)return false;
      const s=page(id,m);
      if(locked)return false;
      const next=reduce(m,s,a);
      if(next===s)return false;
      return persist({...data,current:id,revision:data.revision+1,
        concepts:{...data.concepts,[id]:{events:[...events(id),{...a}]}}})?next:false;
    }
    function restore(raw,models){
      if(typeof raw!=='string')return false;
      try{
        const candidate=parse(raw);
        if(!memory&&store.getItem(KEY)!==previous){issue='This notebook changed in another tab. Reload to continue.';return false}
        for(const [id,chapter] of Object.entries(candidate.concepts)){
          if(!models[id])return false;
          replay(models[id],chapter.events);
        }
        if(JSON.stringify(candidate.concepts)===JSON.stringify(data.concepts)&&candidate.current===data.current&&!locked&&!memory){issue='';return true;}
        const old=locked;locked=false;
        if(persist({...candidate,revision:data.revision+1},true))return true;
        locked=old;
      }catch{}
      return false;
    }
    return {page,apply,restore,export:()=>locked?previous:JSON.stringify(data),
      ids:()=>Object.keys(data.concepts),current:()=>data.current,issue:()=>issue,locked:()=>locked};
  }
  // Linked field studies extend the notebook in a separately exportable slot.
  const openFields=(store,models)=>globalThis.FieldRecords.open(store,models);
  return Object.freeze({open,openFields,initial,reduce,replay,KEY,caseOf});
});
