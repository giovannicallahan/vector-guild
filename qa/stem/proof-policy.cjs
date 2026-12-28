/* Optional image retention filter. Continue to run the whole catalog and
   report every visit. Keep all shared views, all detected failures and one
   historical comparator. By default write every per-course image as well. */
'use strict';
const assert=require('node:assert/strict');
module.exports=function proofPolicy(planets){
 const selected=process.env.STEM_PROOF_UNIVERSE||'';
 if(selected){
   assert.match(selected,/^U\d{2}$/);
   assert.ok(planets.some(p=>p.startsWith(selected+'-')),'Unknown screenshot scope '+selected);
   console.log('Full route checks. Retain course screenshots for',selected,'and U01-P02.');
 }
 return name=>!selected||!/^U\d\d-P\d\d/.test(name)||name.startsWith('U01-P02')||name.startsWith(selected+'-');
};
