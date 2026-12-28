/* Authored cases use fixed canonical keys. Presentation order is independent.
 Each case needs a claim AND its evidence. Optional measurements have units. */
(function(w){
 'use strict';
 const catalog=Object.create(null);
 const q=(scene,ask,choices,reasons,extra={})=>{
   const values=choices.split('|'),evidence=reasons.split('|');
   if(values.length<2||evidence.length<2||new Set(values).size!==values.length||new Set(evidence).size!==evidence.length)throw Error(ask);
   return {scene,ask,choices:values,reasons:evidence,...extra};
 };
 const unit=(id,objective,teach,worked,limit,lab,cases,refs)=>{
   if(catalog[id]||cases.length<3||new Set(cases.map(c=>c.scene)).size!==cases.length)throw Error('Incomplete city '+id);
   catalog[id]={id,objective,teach,worked,limit,lab,cases,refs,version:1};
 };
 w.StatLessons={catalog,q,unit};
})(globalThis);
