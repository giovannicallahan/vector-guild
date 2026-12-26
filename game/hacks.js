/* Mira's Toolkit. Classic script shared by the offline launcher and realm pages.
   Problems draw from a separate seed stream. No mission answers or live values enter a lab. */
(function(root){
  'use strict';
  const DAY=86400000, gaps=[1,3,7,16,35,90], today=()=>{
    const d=new Date();
    return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY);
  };
  const valid=k=>typeof k==='string' && /^[A-Za-z][A-Za-z0-9-]{0,39}$/.test(k) && !['prototype','constructor'].includes(k);
  const plain=x=>x && typeof x==='object' && !Array.isArray(x);
  const count=(x,max=99999999)=>Number.isSafeInteger(x)&&x>0?Math.min(x,max):0;
  const square={
    id:'F01',lesson:'q03',title:'The power trick',hook:'Mira has a square of rivets. Can you make it easier to count?',
    why:'Move one side up and the other down by the same amount. The missing corner is a square. Add it back.',
    trap:'To find the rectangle from the square, subtract the corner instead.',
    example:'22 × 22 = 30 × 14 + 64 = 24 × 20 + 4 = 484.',
    choices:['Shift to a round number','Use the midpoint','Multiply directly'],
    draw(int,reverse){
      if(reverse){
        const m=10*int(2,9),d=int(1,4);
        if(m===50&&d===2 || m===40&&d===3)return null;
        const a=m-d,b=m+d;
        return {prompt:'Find '+a+' × '+b+'.',fields:[['Middle of the two numbers',m],['Product',a*b]],
          choice:1,reason:'The sides are equally far from '+m+'. The rectangle has a corner missing.',
          solution:m+' × '+m+' − '+d+' × '+d+' = '+(m*m)+' − '+(d*d)+' = '+a*b+'.'};
      }
      const n=int(13,99);
      if(n%5===0||[22,37,48,52,97,98].includes(n))return null;
      const a=Math.abs(n-Math.round(n/10)*10);
      return {side:n,prompt:'Find '+n+' × '+n+' by shifting both sides.',
        fields:[['Your shift (1 to '+(n-1)+')',null],['Shifted rectangle',null],['Total rivets',n*n]],
        choice:0,reason:'A small shift can give you one easy factor. Other shifts work too.',
        solution:'One route uses '+a+'. '+(n+a)+' × '+(n-a)+' + '+(a*a)+' = '+(n*n)+'.'};
    }
  };
  const catalog=()=>({found:[square,...(root.VGFoundTechniques||[])],...root.VGAdvanced,...root.VGFrontiers});
  const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  const list=realm=>{const items=catalog();return own(items,realm)?items[realm]:[]};
  const known=(realm,key)=>valid(realm)&&valid(key)&&own(catalog(),realm)&&
    (list(realm).some(x=>x.id===key)||(/^q[0-9]{2,4}$/.test(key)&&realm!=='chem'&&realm!=='quantum'));
  function tidy(input){
    const clean={v:1};
    if(!plain(input))return clean;
    for(const [realm,items] of Object.entries(input)){
      if(!valid(realm)||!plain(items)||!Object.prototype.hasOwnProperty.call(catalog(),realm))continue;
      const rows={};
      for(const [key,r] of Object.entries(items)){
        if(!known(realm,key)||!plain(r))continue;
        rows[key]=row(r);
      }
      clean[realm]=rows;
    }
    return clean;
  }
  function row(r){
    return {pin:r.pin===true,ok:count(r.ok,2),roll:count(r.roll),paid:r.paid===true,
      got:count(r.got),due:count(r.due),passes:count(r.passes,5),seen:count(r.seen,5),
      last:typeof r.last==='string'?r.last.slice(0,300):''};
  }
  function get(realm,key,store=root.VGSave){
    if(!known(realm,key))return {};
    const r=store?.meta?.()?.hacks?.[realm]?.[key];
    return plain(r)?row(r):{};
  }
  function change(store,realm,key,mutate){
    // If a script failed to load, rebuilding the record could erase the absent labs.
    if(!Array.isArray(root.VGFoundTechniques)||!plain(root.VGAdvanced)||!plain(root.VGFrontiers))return false;
    if(!store?.putMeta||root.VG_LOAD_FAILED?.length||!known(realm,key))return false;
    const m=store.meta(), all=tidy(m.hacks), rows=all[realm]||(all[realm]={});
    const rec=rows[key]||(rows[key]={});
    mutate(rec,m);
    m.hacks=all;
    return store.putMeta(m,{durable:true})===true;
  }
  function record(store,realm,key,run,correct,day=today()){
    let reward=0,mastered=false,streak=0;
    const saved=change(store,realm,key,(r,m)=>{
      // A stale tab or a repeated Check cannot count the same problem twice.
      if(run.roll <= (r.roll||0) || r.last===run.prompt)return;
      r.last=run.prompt;r.roll=run.roll;r.seen=4;
      if(!correct){
        r.ok=0;
        if(r.got){r.due=day+1;r.passes=0}
        return;
      }
      r.ok=Math.min(2,(r.ok||0)+1);
      streak=r.ok;
      if(!r.got&&r.ok===2){
        r.got=day;r.seen=5;r.passes=0;r.due=day+1;mastered=true;
        if(!r.paid){r.paid=true;reward=10;m.dust=count(m.dust)+reward;m.earned=count(m.earned)+reward}
      }else if(r.got){
        r.seen=5;
        if(r.due<=day){r.passes=Math.min(5,(r.passes||0)+1);r.due=day+gaps[r.passes]}
      }
    });
    return {saved,reward:saved?reward:0,mastered:saved&&mastered,streak:saved?streak:0};
  }
  function draw(entry,seed,record,used=new Set(),avoid=new Set()){
    for(let k=1;k<=120;k++){
      const roll=(record.roll||0)+k;
      const int=root.Gen.rng(seed,'technique:'+entry.id,roll).int;
      const reverse=record.got?roll%2===0:record.ok===1;
      const q=entry.draw(int,reverse);
      if(!q||used.has(q.prompt)||q.prompt===record.last)continue;
      if(q.fields.some(f=>f[1]!=null&&avoid.has(f[1]))||q.side&&avoid.has(q.side))continue;
      return {...q,roll};
    }
    return null;
  }
  function check(q,answers){
    if(answers.length!==q.fields.length||!answers.every(Number.isFinite))return false;
    if(q.side){
      const [a,p,total]=answers,n=q.side;
      return Number.isInteger(a)&&a>0&&a<n&&p===(n-a)*(n+a)&&total===n*n;
    }
    return q.fields.every((f,i)=>Math.abs(f[1]-answers[i])<1e-7);
  }
  const coreWorlds=[
    ['math','Mathematics','From quick sums to the shape of space',['found','geometry','la','calc1','calc2','calc3','ode','real','complex','abstract','topo','number']],
    ['chance','Likelihood','Predict a roll and make sense of data',['prob','stats','risk','data']],
    ['science','Science','Motion, electricity, light and matter',['mech','em','waves','chem','heat','fluid','astro']],
    ['proof','Logic','Test a claim and trace a network',['logic','disc','graph','circuits']],
    ['quantum','Quantum','Explore amplitudes, waves and measurement',['quantum','photons','qubits']]
  ];
  const worlds=root.MCSectors?.extend(coreWorlds)||coreWorlds;
  function name(id){
    if(root.MCVoyages?.[id]?.name)return root.MCVoyages[id].name;
    if(id==='stats')return 'Statistics';
    if(id==='chem')return 'Chemistry';
    if(id==='quantum')return 'Quantum physics';
    const realm=(root.VG_REALMS||[]).flatMap(x=>x.parts).find(x=>x.id===id);
    return realm?.ach?.short||realm?.name||root.VG_PACKS?.[id]?.name||root.REALM?.name||id;
  }
  function href(realm,id,recall=false){
    const lab=realm==='chem'||realm==='quantum';
    return 'realm.html?realm='+(lab?'found&world='+realm:realm)+'&hack='+id+(recall?'&recall=1':'');
  }
  function marked(store=root.VGSave,day=today()){
    const all=tidy(store?.meta?.()?.hacks),due=[],pins=[];
    for(const [realm,items] of Object.entries(all)){
      if(!plain(items))continue;
      for(const [id,r] of Object.entries(items)){
        if(!r.pin&&!(r.due&&r.due<=day))continue;
        const entry=list(realm).find(x=>x.id===id),topic=root.VG_CATALOG?.[realm]?.find(x=>x[0]===id);
        if(!entry&&!topic)continue;
        const url=entry?href(realm,id,true):'realm.html?realm='+realm+'&review='+id;
        const card={realm,id,title:entry?.title||topic?.[1],url,due:r.due};
        if(r.pin)pins.push(card);
        if(r.due&&r.due<=day)due.push(card);
      }
    }
    return {due:due.sort((a,b)=>a.due-b.due),pins};
  }
  root.VGHacks={worlds,name,href,catalog,list,tidy,get,change,record,draw,check,marked,today};
})(window);
