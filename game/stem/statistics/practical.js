/* Compact authoring interface for constructed responses. A plain data
   representation works with switches, touch, keyboards and offline replay. */
(function(w){
 'use strict';
 // Each task is a pure function of the stored city and case. A correction,
 // reload, hint or display change must leave that case's stimulus intact.
 // Keep the sequence fixed for edition 3, including older in-flight runs.
 function retry(id,t){
   let salt=17;
   for(const c of id)salt=(Math.imul(31,salt)+c.charCodeAt(0))>>>0;
   let state=(salt^Math.imul(t+1,0x9e3779b1))>>>0;
   function draw(lo,hi){
     state=(Math.imul(state,1664525)+1013904223)>>>0;
     return lo+Math.floor((hi+1-lo)*state/4294967296);
   }
   function shuffle(rows){
     const a=rows.slice();
     for(let i=a.length-1;i>0;i--){
       const j=draw(0,i);
       [a[i],a[j]]=[a[j],a[i]];
     }
     return a;
   }
   const task=(kind,title,prompt,rows,key,feedback,extra={})=>
     ({kind,title,prompt,items:rows.map(x=>x[0]),key,feedback,...extra});
   // Hold back one distinctive row while shuffling. Vary its final position
   // each case so even a repeated answer pattern cannot match the next key.
   function place(rows,position){
     const a=shuffle(rows.filter((_,i)=>i!==position));
     a.splice((salt+t+Math.floor(t/5))%rows.length,0,rows[position]);
     return a;
   }
   const tools={
     draw,shuffle,
     table(title,prompt,unit,rows,feedback,tolerance=.001){
       return task('table',title,prompt,rows,rows.map(x=>x[1]),feedback,{unit,tolerance});
     },
     classify(title,prompt,options,rows,feedback){
       // Each classification has exactly one instance of the first class.
       const a=place(rows,rows.findIndex(x=>x[1]===0));
       return task('classify',title,prompt,a,a.map(x=>x[1]),feedback,{options});
     },
     order(title,prompt,rows,feedback){
       const a=place(rows,rows.findIndex(x=>x[1]===Math.min(...rows.map(y=>y[1]))));
       return task('order',title,prompt,a,a.map((_,i)=>i).sort((i,j)=>a[i][1]-a[j][1]),feedback);
     },
     multi(title,prompt,rows,feedback){
       const a=shuffle(rows);
       return task('multi',title,prompt,a,a.flatMap((x,i)=>x[1]?[i]:[]),feedback);
     }
   };
   return w.StatPracticalRetry[id](t,tools);
 }
 function get(id,r){
   const cases=w.StatPractical?.[id];
   if(!Array.isArray(cases)||r.edition!==2&&r.edition!==3)return null;
   if(r.edition===3&&r.i>=2)return retry(id,r.i-2);
   return cases[r.i?1:0];
 }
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
   if(!Array.isArray(v)||v.length>t.items.length)return 'construction';
   if(t.kind==='multi'){
     if(!v.length)return 'partial';
     return v.length===t.key.length&&new Set(v).size===v.length&&t.key.every(i=>v.includes(i))?'correct':'construction';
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
