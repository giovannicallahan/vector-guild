/* Each case adds a short observation the learner can derive from this
   subject's model. Versioned independently of the existing journal questions. */
(function(w){
 'use strict';
 const number=(ask,answer,unit,why,clue)=>({ask,number:answer,unit,why,clue});
 const probes={
   'U01-P04'(a,b,n){
     const start=b+1,tip=start+a,forward=n%2===0,marker=forward?tip+b:start-b;
     return number('A new beam starts at '+(forward?start:tip)+' and points through '+(forward?tip:start)+'. Its marker is '+b+' spaces beyond that second point. What coordinate does it reach?',
       marker,'','Continue in the same direction from '+(forward?tip:start)+'. Moving '+b+' spaces '+(forward?'right':'left')+' reaches '+marker+'.','Compare the first two coordinates to find which way the beam points.');
   },
   'U01-P06'(a,b){
     return number('A second valley has score (t − '+a+')² + '+b+'. At which second is this score lowest?',a,'s',
       'The square cannot go below zero. It reaches zero at t = '+a+', so the lowest score of '+b+' occurs then.',
       'Look for the time that makes the squared difference vanish.');
   },
   'U01-P08'(a,b){
     return number('A backup tank gains '+a+' L each minute and loses one litre per minute for each '+b+' L stored. At what stored volume would the level stay constant?',a*b,'L',
       'At '+(a*b)+' L the outflow is '+(a*b)+' ÷ '+b+' = '+a+' L per minute, matching the inflow.',
       'A steady level means the incoming and outgoing rates match.');
   },
   'U03-P06'(a,b){
     return number('In a second diagram, '+(a+b)+' equal arrows point right and '+b+' point left. Each represents 2 units. What is the net rightward pull?',2*a,'units',
       'Cancel '+b+' pairs first. The remaining '+a+' arrows each contribute 2 units to the right.',
       'The number of arrows and the strength of a single arrow are different quantities.');
   },
   'U04-P05'(a,b,n){
     const left=n%2===0,x=left?a:-a;
     return number('New front view, no mirror. The subject’s '+(left?'left':'right')+' shoulder is '+a+' units from the center at zero. Screen coordinates increase to your right. What is its signed position?',x,'units',
       'You face each other, so that shoulder appears to your '+(left?'right':'left')+'. Its coordinate is '+x+'.',
       'Imagine facing the same way as the subject first, then turn to face them.');
   },
   'U05-P03'(a,b){
     return number('Two stems have opposite simple leaves. One has '+a+' leaf-bearing nodes and the other has '+b+'. How many leaves are attached in all?',2*(a+b),'leaves',
       'Opposite leaves occur in pairs. The '+(a+b)+' occupied nodes carry '+2*(a+b)+' leaves.',
       'Count the occupied nodes across both stems before counting pairs of leaves.');
   },
   'U06-P03'(a,b,n){
     const text=n%2===1,k=text?b:a,t=text?'"8"':'8';
     return number('A new log has '+(a+b)+' values. Exactly '+b+' are the string "8" and all others are the number 8. How many satisfy value === '+t+'?',k,'matches',
       'Strict equality keeps the text and number separate. There are '+b+' text entries and '+a+' numeric entries. Only the '+(text?'text':'numeric')+' entries match.',
       'Look at the quotes in the test before deciding which group counts.');
   },
   'U13-P01'(a,b){
     return number('A second image stores '+(80+a)+' on the left. The right code is '+b+' lower. Which right code should the recorder show?',80+a-b,'',
       'The right code is '+(80+a)+' − '+b+' = '+(80+a-b)+'. These codes alone cannot tell us how bright the patches appear.',
       'Use the stored values, regardless of how bright the surroundings appear.');
   },
   'U14-P03'(a,b){
     return number('A new map lists '+(a+b)+' skills. Each prompt can cover one skill. The current prompts repeat just '+b+' distinct skills. What is the fewest extra prompts needed to cover every missing skill?',a,'prompts',
       'Count distinct skills once. There are '+(a+b)+' − '+b+' = '+a+' gaps. Each needs one prompt. Coverage alone cannot establish mastery.',
       'Ignore repeat prompts when counting which skills have evidence.');
   },
   'U15-P02'(a,b){
     return number('A sender sends one copy to each of '+a+' different recipient desks through '+b+' forwarding trays. The sender receives no copy. How many distinct desks are endpoints?',a+1,'desks',
       'Count the sender once and each of the '+a+' recipients once. The '+b+' trays only pass copies along.',
       'Which desks create or read a message? Shared trays only forward it.');
   }
 };
 const applies=m=>m?.id?.endsWith('-C01-T01')&&Object.hasOwn(probes,m.id.slice(0,7));
 function extend(m,i,study){
   if(!applies(m))throw Error('Missing transfer model');
   const n=i%240,answer=probes[m.id.slice(0,7)](3+(7*n+2)%13,2+(5*n+1)%9,n);
   return {...study,questions:[...study.questions,answer]};
 }
 w.TransferProbes=Object.freeze({applies,extend});
})(typeof window==='undefined'?globalThis:window);
