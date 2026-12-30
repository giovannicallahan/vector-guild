/* Separate evidence for the investigation. Existing Statistics saves continue
   to use the original course rules. Only model-verified records can advance. */
(function(w){
 'use strict';
 const DAY=86400000;
 const available=(id,p)=>id==='cases'&&!!w.ObservationLedger&&
   (p.run.ledger||(!p.earned&&!p.evidence.length&&p.run.phase==='predict'&&p.run.i===0));
 function change(s,a,p,at){
   const id='cases',r=p.run,restored=s.restored?.[id]??-1;
   if(a.id!==id||!available(id,p))return null;
   if(a.type==='ledger-next'&&r.ledger&&(r.phase==='passed'||r.phase==='done')){
     const i=1+Math.max(r.i,restored);
     if(i>=100001)return null;
     return {...p,run:{i,phase:'ledger',ledger:[],hint:0,assisted:false,reviewing:p.earned}};
   }
   if(a.type!=='ledger'||!['predict','ledger'].includes(r.phase)||!a.record||a.attempt!==(r.ledger?.length??0))return null;
   if(typeof a.record!=='object'||JSON.stringify(a.record).length>3072)return null;
   const result=w.ObservationLedger.verify(r.i,a.record);
   if(!result)return null;
   const history=r.ledger||[],last=history.at(-1),{help,reveal}=a.record;
   if(help!==(r.hint||0)+Number(reveal)||last&&JSON.stringify(last)===JSON.stringify(a.record))return null;
   const guided=r.i===0||r.assisted||help>0||restored>=r.i;
   const correct=result.ok&&!reveal;
   const independent=correct&&!guided&&p.evidence.some(x=>x.ledger&&x.case===0&&x.correct);
   const evidence=reveal?p.evidence:[...p.evidence,{case:r.i,ledger:true,correct,assisted:guided,
     restored:restored>=r.i,attempt:p.evidence.length+1,record:a.record,at}];
   const phase=independent?'done':correct?'passed':'ledger';
   const next={...p,evidence,run:{i:r.i,phase,ledger:[...history,a.record],hint:help,
      assisted:guided||!correct,reviewing:!!r.reviewing}};
   if(independent){
     next.earned=true;
     if(!p.earned)next.due=at+DAY;
     else if(at>=p.due){
       next.review=p.review+1;
       next.due=at+[3,7,14,30,60][Math.min(4,p.review)]*DAY;
     }
   }
   return next;
 }
 function summary(n,r){return w.ObservationLedger.verify(n,r).summary}
 w.LedgerProgress=Object.freeze({available,change,summary});
})(typeof window==='undefined'?globalThis:window);
