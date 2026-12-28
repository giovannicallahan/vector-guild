/* Reconstruct the masked records and the answers from the data given to
   the student. Never consult the worked explanations to choose an answer. */
'use strict';
const A=require('node:assert/strict'),R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/analytical-chemistry.js');
const nums=t=>Array.from(t.replaceAll('−','-').matchAll(/-?\d+(?:\.\d+)?/g),m=>Number(m[0]));
const mean=x=>x.reduce((v,s)=>v+s,0)/x.length;
let count=0;
function solve(caseFile,answer){
 const qs=caseFile.questions;
 A.equal(qs.length,answer.length,caseFile.scene);
 for(const [i,expected] of answer.entries()){
   const q=qs[i],tag=caseFile.scene+' '+q.ask;
   if(expected instanceof RegExp){
     const keys=q.options.filter(x=>expected.test(x));
     A.equal(keys.length,1,tag+' '+keys.join(' / '));
     A.equal(R.grade(q,q.options.indexOf(keys[0])),true,tag+' '+keys[0]);
   }else{
     A.equal(R.grade(q,String(expected)),true,tag+' '+expected);
     A.equal(R.grade(q,String(expected+1)),false,tag);
   }
   count++;
 }
}
for(let i=0;i<240;i++){
 const files=Array.from({length:6},(_,j)=>PlanetLessons['U03-P04-C0'+(j+1)+'-CAP']);
 for(const [j,m] of files.entries()){
   const t=m.transfer(i),u=m.advanced(i),v=nums(t.scene),w=nums(u.scene);
   if(j===0){
     const [size,first,last]=v;
     const all=[first,...Array(size-1).fill(last)];
     solve(t,[mean(all),first-mean(all),/^Cover every/]);
     const [a,b]=w;
     solve(u,[mean([a,b,b,b])-mean([a,b]),/^No, the region weights/]);
   }else if(j===1){
     const [ref,...x]=v.slice(0,4),bias=mean(x)-ref;
     const sd=Math.sqrt(x.reduce((s,val)=>s+(val-mean(x))**2,0)/(x.length-1));
     solve(t,[bias,sd,Math.max(Math.abs(bias),sd)<=1?/^Yes$/:/^No$/]);
     const [avg,spread,fix]=w;
     solve(u,[avg+fix,spread,/^No, the scatter/]);
   }else if(j===2){
     const [b,k,start,end,signal]=v,estimate=(signal-b)/k;
     solve(t,[b+k*end,estimate,start<=estimate&&estimate<=end?/^Yes$/:/^No$/]);
     const [c,slope,ceiling]=w;
     let n=0;while(c+slope*n<ceiling)n++;
     solve(u,[n-1,/^Only a lower bound/]);
   }else if(j===3){
     const [x,y,r,tol]=v,dx=Math.abs(x-r),dy=Math.abs(y-r);
     A.notEqual(dx<=tol,dy<=tol);
     solve(t,[dx,dy,dx<=tol?/^Broad only$/:/^Pair only$/]);
     const [,a,b,radius]=w;
     A.equal(a+radius,b-radius);
     solve(u,[a+radius,/^Both remain compatible/]);
   }else if(j===4){
     const [lo,hi,signal]=v;
     const n=Number(!t.scene.includes('A clear sample'))+Number(signal<lo||signal>hi);
     const flag=miss=>miss?/^Hold the result/:/^Report within/;
     solve(t,[(lo+hi)/2,hi-signal,n,flag(n)]);
     const [min,max,scale,obs]=w;
     solve(u,[max*scale,flag(!u.scene.includes('A tinted sample')||obs<min*scale||obs>max*scale),/^The calibration/]);
   }else{
     const [ref,...series]=v;
     const isolated=series.filter(x=>x!==ref).length===1;
     solve(t,[series[2]-ref,Math.max(...series),isolated?/^An isolated excursion/:/^A steady shift/]);
     const [target,...data]=w,tol=data.pop();
     const when=data.findIndex((x,k)=>{
       if(Math.abs(x-target)>tol)return true;
       if(k<4)return false;
       const changes=data.slice(k-3,k+1).map((y,h)=>y-data[k-4+h]);
       return changes.every(y=>y>0)||changes.every(y=>y<0);
     });
     solve(u,[data[1]-data[0],when+1,Math.max(...data),/^Retain them/]);
   }
 }
}
console.log('PASS independent Analytical Chemistry capital keys',count);
