/* Compact authoring interface for constructed responses. A plain data
   representation works with switches, touch, keyboards and offline replay. */
(function(w){
 'use strict';
 const get=(id,r)=>r.edition===2?w.StatPractical?.[id]?.[r.i?1:0]:null;
 const index=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<n;
 const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const number=x=>typeof x==='string'&&/^[+−-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(x.trim())?Number(x.replace('−','-')):NaN;
 function update(id,r,a){
   const t=get(id,r);
   if(!t||a.type!=='craft')return r;
   const v=(r.work||[]).slice(),i=a.index;
   if(!index(i,t.items.length))return r;
   if(t.kind==='multi'||t.kind==='order'){
     const j=v.indexOf(i);
     if(j===-1)v.push(i);else v.splice(j,1);
   }else{
     if(t.kind==='classify'&&!index(a.value,t.options.length))return r;
     if(t.kind==='table'&&(typeof a.value!=='string'||a.value.length>32))return r;
     if(v[i]===a.value)return r;
     v[i]=a.value;
   }
   return {...r,work:v,wrong:null};
 }
 function score(id,r){
   const t=get(id,r);
   if(!t)return 'correct';
   const v=r.work||[];
   if(t.kind==='multi'){
     if(!v.length)return 'partial';
     return v.length===t.key.length&&v.every(i=>t.key.includes(i))?'correct':'construction';
   }
   if(!t.items.every((_,i)=>t.kind==='table'?Number.isFinite(number(v[i])):Number.isSafeInteger(v[i])))return 'partial';
   if(t.kind==='table')return t.key.every((x,i)=>Math.abs(x-number(v[i]))<=(t.tolerance||0)+1e-10)?'correct':'construction';
   return same(v,t.key)?'correct':'construction';
 }
 function render(id,r){
   const t=get(id,r);if(!t)return '';
   const E=w.MiraLab.esc,v=r.work||[];
   const button=(text,k,data='',pressed=false)=>'<button type="button" class="option" data-s="craft" data-index="'+k+'" '+data+' aria-pressed="'+pressed+'">'+E(text)+'</button>';
   let content='';
   if(t.kind==='order'||t.kind==='multi'){
     const order=t.kind==='order';
     content='<p>'+(order?'Select in order. Select again to remove a step.':'Select every valid entry.')+'</p>'+
       t.items.map((name,k)=>button((v.includes(k)?(order?v.indexOf(k)+1+' · ':'✓ '):'')+name,k,'',v.includes(k))).join('')+
       (order?'<ol aria-live="polite">'+v.map(i=>'<li>'+E(t.items[i])+'</li>').join('')+'</ol>':'');
   }else if(t.kind==='table'){
     content='<small>Units · '+E(t.unit)+' · within '+E(t.tolerance||0)+'</small>'+t.items.map((name,k)=>
       '<div class="work-cell"><label>'+E(name)+'<input maxlength="32" type="text" inputmode="decimal" data-cell="'+k+'" value="'+E(v[k]??'')+'"></label>'+
       '<button type="button" data-s="sign" data-field="'+k+'" aria-label="Change sign for '+E(name)+'">±</button></div>').join('');
   }else if(t.kind==='classify'){
     content=t.items.map((item,k)=>'<fieldset><legend>'+E(item)+'</legend><div class="tools">'+t.options.map((name,j)=>button(name,k,'data-value="'+j+'"',v[k]===j)).join('')+'</div></fieldset>').join('');
   }
   return '<section class="practical"><div class="eyebrow">Field work</div><h3>'+E(t.title)+'</h3><p>'+E(t.prompt)+'</p>'+content+'</section>';
 }
 w.StatConstruction={get,update,render,score};
})(globalThis);
