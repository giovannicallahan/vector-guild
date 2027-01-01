/* Three research workbenches share notes and input handling. Each instrument
   recomputes its own evidence from a bounded set of recorded decisions. */
(function(w){
 'use strict';
 const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
 const mark=x=>x>0?'+'+x:String(x);
 const q=(ask,number,unit,clue,why)=>({ask,number,unit,clue,why});
 const checked=(record,defaults)=>record&&typeof record==='object'&&!Array.isArray(record)&&
   Object.keys(record).length===Object.keys(defaults).length&&Object.keys(defaults).every(k=>Object.hasOwn(record,k))&&int(record.help,0,3);
 function dial(k,name,n,min,max){
   return `<div class="px-dial"><span>${name}</span><button type="button" data-choice="${k}-" aria-label="Decrease ${name}" ${n<=min?'disabled':''}>−</button><output>${n}</output><button type="button" data-choice="${k}+" aria-label="Increase ${name}" ${n>=max?'disabled':''}>+</button></div>`;
 }
 const toggle=(key,label,active)=>`<button type="button" data-choice="${key}" aria-pressed="${active}">${label}</button>`;
 function change(r,key){const k=key.slice(0,-1);return {...r,[k]:r[k]+(key.endsWith('+')?1:-1)}}
 function register(slug,spec){
   const accepts=id=>id==='path-'+slug;
   const verify=(id,r)=>accepts(id)&&checked(r,spec.initial)&&spec.valid(r)?spec.measure(r):null;
   function mount(root,id,{saved=[],onRun}){
     const log=saved.slice();
     let draft=log.at(-1)||spec.initial,active=0;
     root.innerHTML=`<section class="px-lab" data-desk="${slug}"><section class="px-screen"><h2>${spec.title}</h2><p>${spec.brief}</p><div class="px-view"></div></section>
     <section class="px-notes"><h3>${spec.rule}</h3><div class="px-controls"></div>
     <button type="button" data-px="run">${spec.submit}</button>
     <p class="px-note" role="status" tabindex="-1"></p><div class="px-actions"><button type="button" data-px="hint"></button><button type="button" data-px="reset">Reset</button></div>
     <p class="px-hint" role="status"></p>
     <details><summary>Model limits</summary><p>${spec.limits}</p></details>
     <details class="px-log"><summary>Compare trials</summary><div></div></details></section></section>`;
     const $=s=>root.querySelector(s);
     const note=$('.px-note'),hint=$('.px-hint');
     function draw(label='',focus=''){
       const v=verify(id,draft);
       $('.px-view').innerHTML=spec.scene(draft,v,active);
       $('.px-controls').innerHTML=spec.controls(draft,v);
       const b=$('[data-px="hint"]');
       b.disabled=draft.help===3;b.textContent=b.disabled?'All clues open':'Mira’s clue '+(draft.help+1)+' of 3';
       hint.textContent=draft.help?spec.hints[draft.help-1]:'';
       note.textContent=label;
       note.dataset.ok=String(v.ok&&!!label);
       $('.px-log').hidden=!log.length;
       $('.px-log div').innerHTML=log.map((row,i)=>`<p>${i+1} · ${verify(id,row).summary}</p><button type="button" data-px="restore" data-i="${i}">Reopen trial ${i+1}</button>`).join('');
       if(focus){
         const next=$('[data-choice="'+focus+'"]');
         if(next&&!next.disabled)next.focus({preventScroll:true});
         else (next?.parentElement.querySelector('[data-choice]:enabled')||$('[data-px="run"]')).focus({preventScroll:true});
       }
     }
     root.onclick=e=>{
       const button=e.target.closest('button');
       if(!button||button.disabled||!root.contains(button))return;
       const {px,choice,i}=button.dataset;
       if(px==='run'){
         const r={...draft},outcome=verify(id,r);
         if(!outcome)return;
         log.push(r);draw(outcome.summary);onRun(r);
         if(!outcome.ok){note.focus({preventScroll:true});note.scrollIntoView({block:'nearest'})}
       }else if(px==='reset'){draft={...spec.initial,help:draft.help};active=0;draw()}
       else if(px==='hint'&&draft.help<3){draft={...draft,help:draft.help+1};draw(note.textContent);hint.scrollIntoView({block:'nearest'})}
       else if(px==='restore'&&log[i]){draft={...log[i],help:Math.max(draft.help,log[i].help)};active=0;draw('Replaying trial '+(+i+1)+'. '+verify(id,draft).summary);$('.px-screen').scrollIntoView({block:'start'})}
       else if(choice){
         if(choice.startsWith('pre'))active=Number(choice.slice(3));
         else {const updated=spec.edit(draft,choice,active);if(!verify(id,updated))return;draft=updated}
         draw('',choice);
       }
     };
     draw(log.length?'Saved trial. '+verify(id,draft).summary:'');
     w.MiraViews?.draft?.(root,()=>({draft,active}),state=>{
       if(!verify(id,state.draft))return;
       draft=state.draft;
       active=int(state.active,0,(draft.links?.length||1)-1)?state.active:0;
       // A restored editor can match the most recent tested configuration.
       // Recompute its note from the recorded trial. Never trust stored text.
       const last=log.at(-1);
       const same=last&&Object.keys(last).every(key=>JSON.stringify(last[key])===JSON.stringify(draft[key]));
       draw(same?'Saved trial. '+verify(id,last).summary:'');
     });
     return ()=>{root.onclick=null};
   }
   return Object.freeze({accepts,verify,edition:2,task:(id,n,advanced,edition=2)=>
     accepts(id)&&Number.isSafeInteger(n)&&n>=0?spec.task(n,advanced,edition===2):null,mount});
 }

 // The labels on this frozen validation set became available after each
 // camera trigger. They may be used to score a policy, never as an input.
 const sectors=[[[1,0],[3,0],[5,0],[4,1],[8,1],[9,1]],[[2,0],[3,0],[4,0],[5,1],[7,1],[9,1]]];
 function audit(r){
   const zones=sectors.map(rows=>{
     const items=rows.map(([x,y])=>{
       const score=r.tag?10*y:x;
       const out=score<r.lo?0:score>=r.hi?1:2;
       return {x,y,score,out,kind:out===2?'hold':out!==y?'error':out?'flag':'clear'};
     });
     return {items,miss:items.filter(k=>k.y&&k.out===0).length,falseAlarm:items.filter(k=>!k.y&&k.out===1).length,review:items.filter(k=>k.out===2).length};
   });
   const review=zones[0].review+zones[1].review;
   const miss=zones.findIndex(z=>z.miss),falseAlarm=zones.findIndex(z=>z.falseAlarm);
   let reason=r.tag?'The archive tag was added after the night shift. Reading it now leaks the answer into the camera.':
     miss>=0?`${['East','West'][miss]} lost a real meteor below the review band. Lower its first score.`:
     falseAlarm>=0?`${['East','West'][falseAlarm]} sent a reflection to the meteor alert. Raise the alert threshold.`:
     review>5?`${review} images need review. Only five can be inspected before dawn. Narrow the band.`:'The camera sends every ambiguous image to an observer within the five-image budget. Both sectors pass this sample.';
   return {ok:!r.tag&&miss<0&&falseAlarm<0&&review<=5,zones,summary:`${r.tag?'Tag':'Live signal'} · review ${r.lo}–${r.hi-1} · ${review} held. ${reason}`};
 }
 w.AuditMission=register('audit',{
   initial:{lo:5,hi:7,tag:true,help:0},
   valid:r=>int(r.lo,1,7)&&int(r.hi,r.lo+1,10)&&typeof r.tag==='boolean',measure:audit,
   title:'The meteor watch',brief:'Twelve labeled frames can test a night camera. Drop no real meteors, issue no false alerts in either sector and hold at most five uncertain frames for human review.',
   rule:'What can the camera see at capture?',submit:'Audit both sectors',
   limits:'Synthetic scores are ordered signals, not calibrated probabilities. Held frames have a separate review outcome. Perfect performance on this small validation set does not guarantee performance on another night.',
   scene:(r,v)=>`<small>Signal 0–10 · M = meteor · R = reflection. The letters are audit labels.</small>`+
     v.zones.map((z,i)=>`<section class="px-zone"><header><strong>${i?'West':'East'}</strong><small>${z.miss} missed · ${z.falseAlarm} false · ${z.review} held</small></header>
      <div class="px-chips">${z.items.map(k=>`<span data-kind="${k.kind}">${k.y?'M':'R'}<strong>${k.score}</strong>${['Drop','Alert','Hold'][k.out]}</span>`).join('')}</div></section>`).join(''),
   controls:r=>`<div class="px-actions">${toggle('tag','Final archive tag',r.tag)}${toggle('live','Live signal',!r.tag)}</div>
     <p>At the review score, keep the frame for a person. At the alert score, send an alert instead. Drop lower scores.</p>${dial('lo','Review from',r.lo,1,Math.min(7,r.hi-1))}${dial('hi','Alert from',r.hi,r.lo+1,10)}`,
   edit:(r,k)=>k==='tag'||k==='live'?{...r,tag:k==='tag'}:change(r,k),
   hints:['Could the camera see the archive tag while the meteor was passing?','Find the lowest meteor score and the highest reflection score in both sectors. A review band can cover the overlap.','On a different night, a meteor at 2 and a reflection at 3 both need review. Hold from 2 and alert from 4.'],
   task(n,advanced,fresh){
     const a=1+n%4,b=2+(3*n)%5,c=fresh?a:1+(n*5)%3,hits=8+(fresh?n%15:0);
     return advanced?{scene:`A new tracker missed ${a} of 10 bright targets and ${b} of 20 dim targets. A manual queue has ${c+2} free places. Count only actual targets in each miss rate.`,questions:[
       q('Bright miss rate?',10*a,'%','Divide misses by ten.','Each bright target is 10 percentage points.'),
       q('Dim miss rate?',5*b,'%','There were twenty dim targets.','Each dim target is 5 percentage points.'),
       q('How many missed targets exceed the free places? Use zero if all fit.',Math.max(0,a+b-c-2),'targets','Pool counts, then subtract capacity.','Misses are counts. Group percentages cannot be added.')]}:
     {scene:`A wildlife camera sent ${hits+a} alerts. Wind caused ${a} of them. The rest showed animals. The camera missed ${b} more animals. It held ${c} other ${c===1?'frame for review. It was empty.':'frames for review. All were empty.'} Each animal appears once.`,questions:[
       q('How many alerts were animals?',hits,'animals','Remove wind from the alerts.','Only true alerts count as detections.'),
       q('How many animals passed the camera?',hits+b,'animals','Include the misses.','True detections plus misses cover all actual animals.'),
       q('How many nonanimal frames were alerted or held?',a+c,'frames','The two routes do not overlap.','Count the wind alerts and the empty frames held for review.')]};
   }
 });

 // A shifted pairing can leave the overall mean change intact while
 // reversing which individual channels are brighter. Arrival is not identity.
 const before=[['A17',14],['B09',25],['C17',9],['D42',20]];
 const after=[['C17',14],['A17',17],['D42',26],['B09',23],['D42',26]];
 function pair(r){
   const changes=before.map(([id,x],i)=>after[r.links[i]][1]-x);
   const mismatch=before.findIndex(([id],i)=>after[r.links[i]][0]!==id);
   const twice=new Set(r.links.map(j=>after[j][0])).size<before.length;
   const total=changes.reduce((a,b)=>a+b),positive=changes.filter(x=>x>0).length;
   const message=twice?'A repeated channel fills two slots. Keep either identical copy and find the missing channel.':
     mismatch>=0?`${before[mismatch][0]} is linked to ${after[r.links[mismatch]][0]}. That difference mixes two channels. The mean alone cannot reveal the swap.`:
     'Three channels increased. The signed mean stayed at +3 because a permutation can change individual differences without changing the total. The revised report is reproducible.';
   return {ok:mismatch<0,changes,positive,total,summary:`${r.links.map(i=>i+1).join(' · ')} → ${positive}/4 brighter. ${message}`};
 }
 w.PairsMission=register('pairs',{
   initial:{links:[0,1,2,3],help:0},
   valid:r=>Array.isArray(r.links)&&r.links.length===4&&[0,1,2,3].every(i=>int(r.links[i],0,4)),measure:pair,
   title:'A result that refuses to repeat',brief:'A report claims two of four channels brightened after a mirror was cleaned. The evening file arrived out of order and includes an exact resend. Pair visits by full channel code.',
   rule:'Can the report be reproduced?',submit:'Recalculate the report',
   scene:(r,v,i)=>`<p>Choose a morning channel, then its evening partner. Each evening entry shows its current assignment. Units are light counts.</p><div class="px-pair">
    <div><b>Morning</b>${before.map(([name,value],j)=>toggle('pre'+j,`${name} · ${value}<br><small>Δ ${mark(v.changes[j])}</small>`,j===i)).join('')}</div>
    <div><b>Evening</b>${after.map(([name,value],j)=>`<button type="button" data-choice="post${j}" data-post aria-pressed="${r.links[i]===j}">${j+1}. ${name} · ${value}<span>${r.links.map((k,l)=>j===k?before[l][0]:'').filter(Boolean).join(', ')||'Unpaired'}</span></button>`).join('')}</div></div>`,
   controls:(r,v)=>`<p><b>${v.positive} of 4</b> brighter</p><p>Mean change · ${mark(v.total/4)} counts</p><p>Δ is evening minus morning. A positive number means more light.</p>`,
   edit:(r,key,i)=>({...r,links:r.links.map((x,j)=>i===j?+key.slice(4):x)}),
   limits:'The two D42 transmissions share a visit and value. If conflicting copies arrive, a source check is needed. A before-and-after comparison alone cannot show what caused a change.',
   hints:['Check the letter and the number. Two channels end in 17.','Track a single channel from morning to evening and read the change before checking the next one.','For example, if F22 goes from 11 to 15 and G22 goes from 15 to 11, the changes are +4 and −4. Their mean is zero even though both changed.'],
   task(n,advanced,fresh){
     const x=n%4,extra=fresh?n%3:0;
     const i=fresh?1+2*x:1+n%5,j=fresh?1+x:1+3*n%4,k=fresh?2+2*x+12*(Math.floor(n/4)%2):2+2*n%7;
     const other=extra?` ${extra===1?'One other complete pair has':'Two other complete pairs have'} zero change.`:'';
     if(advanced)return {scene:`Three complete pairs changed by +${i}, −${j} and +${k} counts.${other} A repeat transmission of the third listed change was counted again. A separate channel has only a first visit.`,questions:[
       q('How many pairs belong in the report?',3+extra,'pairs','Count distinct channels with two visits.','Each matching pair counts once, including a zero change.'),
       q('How much did the duplicate inflate the sum?',k,'counts','Identify the extra change.','The extra row contributes exactly its own change.'),
       q('Corrected sum of changes?',i-j+k,'counts','Keep the negative sign.','Add each complete pair once. The incomplete pair has unknown change.')]};
     return {scene:`Three instruments make two visits. Before, P reads 20, Q reads 14, R reads 23. After, Q reads ${14-j}, R reads ${23+k}, P reads ${20+i}. Take after minus before.`,questions:[
       q('Change for Q?',-j,'counts','Locate Q in both lists.','Subtract 14 from the later Q reading.'),
       q('Sum of the three paired changes?',i-j+k,'counts','Include the decrease.','The sum of later counts minus the sum of earlier counts equals the sum of differences.'),
       q('Largest increase minus the smallest signed change?',Math.max(i,k)+j,'counts','Compare the highest and lowest signed changes.','Subtracting a negative change expands the range.')]};
   }
 });

 // All frozen predictions predate their observation. The envelopes are
 // empirical planning bands. They are not probabilistic prediction intervals.
 const stations=[
   {name:'Coast',obs:[12,15,8,17],forecasts:[[13,14,10,17],[9,18,4,19]],next:[15,12]},
   {name:'Ridge',obs:[8,11,14,9],forecasts:[[9,6,18,13],[9,10,16,7]],next:[14,11]}
 ];
 function forecast(r){
   const regions=stations.map((s,i)=>{
     const key=i?'ridge':'coast',model=r[key],band=r[key+'Band'],fc=s.forecasts[model];
     const errors=s.obs.map((x,j)=>Math.abs(fc[j]-x)),mean=errors.reduce((a,b)=>a+b)/4;
     return {...s,fc,model,band,next:s.next[model],errors,mean,out:errors.findIndex(v=>v>band)};
   });
   const missed=regions.find(s=>s.out>=0),spent=r.coastBand+r.ridgeBand;
   const diagnosis=missed?`${missed.name} missed week ${missed.out+5} by ${missed.errors[missed.out]} mm, beyond the ±${missed.band} mm reserve. Compare the other forecast at that week.`:
     spent>5?'Both cover the observed rain, but the reserve is too large. Inspect the largest error in each region.':
     'Both gauges can use the plan. All four later weeks fit in each band. Record a range for next week because conditions may change.';
   return {regions,ok:!missed&&spent<=5,summary:regions.map(s=>`${s.name} ${s.model?'B':'A'} · ${s.next} ± ${s.band} mm`).join(' / ')+'. '+diagnosis};
 }
 w.ClimateMission=register('climate',{
   initial:{coast:0,ridge:0,coastBand:2,ridgeBand:2,help:0},
   valid:r=>int(r.coast,0,1)&&int(r.ridge,0,1)&&int(r.coastBand,1,5)&&int(r.ridgeBand,1,5),
   measure:forecast,
   title:'Rain on two sides of the pass',brief:'Models A and B were fitted in weeks 1–4. Test their frozen forecasts against weeks 5–8. For each gauge, choose a model and a reserve that covers every observed miss. The two half-widths must add to at most 5 mm.',
   rule:'Allocate the reserve for week 9',submit:'Issue both forecasts',
   scene:(r,v)=>v.regions.map((s,i)=>`<section class="px-zone">
     <header><b>${s.name} · ${s.model?'B':'A'}</b><small>Mean absolute error ${s.mean} mm</small></header>
     <div class="px-actions">${['A','B'].map((name,j)=>toggle((i?'ridge':'coast')+j,s.name+' '+name,j===s.model)).join('')}</div>
     <small>Blue = forecast ± reserve · gold line = rain measured. Scale 0–25 mm.</small>
     ${s.obs.map((x,j)=>`<header><small>Week ${j+5} · ${s.fc[j]} ± ${s.band} mm</small><small>Actual ${x} · ${s.errors[j]>s.band?'Miss':'Inside'}</small></header>
       <div class="px-bar" aria-hidden="true"><span style="left:${Math.max(0,s.fc[j]-s.band)*4}%;width:${(s.band+Math.min(s.fc[j],s.band))*4}%"></span><i style="left:${x*4}%"></i></div>`).join('')}</section>`).join(''),
   controls:(r,v)=>v.regions.map(s=>dial(s.name.toLowerCase()+'Band',s.name+' ± mm',s.band,1,5)+`<p>Week 9 · ${s.next-s.band} to ${s.next+s.band} mm</p>`).join('')+`<b>Allocated ${r.ridgeBand+r.coastBand} of 5 mm</b>`,
   edit:(r,k)=>/[01]$/.test(k)?{...r,[k.slice(0,-1)]:+k.slice(-1)}:change(r,k),
   limits:'The forecast tables, dates and reserve budget are fictional. The same validation weeks guide model selection and band width. Use a later untouched period for an independent audit. This small exercise cannot establish a trend or a coverage probability.',
   hints:['The forecast and reserve must cover the gold mark in each week.','Compare the largest absolute miss for each model. The average error can hide one large miss.','Elsewhere, forecasts of 7 and 9 mm with actuals of 6 and 12 miss by 1 and 3 mm. The average is 2 but a band of ±3 is needed to include both.'],
   task(n,advanced,fresh){
     const a=fresh?1+n%4:1+n%5,b=fresh?2+n%12:2+3*n%4;
     const forecast=30+(fresh?2*(n%4):n%6),beyond=3+(fresh?n%3:0);
     return advanced?{scene:`A forecast of ${20+a} mm has a planning band of ±${b} mm. The next measurement is ${20+a+b+beyond} mm. The same rule covered ${6+n%4} of 10 earlier weeks.`,questions:[
       q('Upper endpoint?',20+a+b,'mm','Add the half-width.','The upper endpoint includes exactly one reserve.'),
       q('How far above the band did this measurement fall?',beyond,'mm','Subtract the upper endpoint.','The miss beyond the band is smaller than the error from its center.'),
       q('Observed percentage inside over those ten earlier weeks?',10*(6+n%4),'%','Each earlier week contributes ten percentage points.','Observed coverage on past weeks is not a promise for the next week.')]}:
     {scene:`A frozen stream model has signed errors +${a}, −${b}, +${b}, −${a} cm in four later weeks. The next forecast is ${forecast} cm. Set a symmetric band that covers those errors.`,questions:[
       q('Total absolute error?',2*(a+b),'cm','Ignore signs when measuring size.','Add the four error magnitudes.'),
       q('Smallest half-width?',Math.max(a,b),'cm','Which individual miss is largest?','Include even the largest absolute miss.'),
       q('Lower end of that band?',forecast-Math.max(a,b),'cm','Subtract the half-width from the forecast.','The lower endpoint is the center minus the reserve.')]};
   }
 });
})(typeof window==='undefined'?globalThis:window);
