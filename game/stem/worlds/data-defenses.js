/* U12 field defenses. All readings are synthetic. Footage is illustrative. */
(function(w){
 'use strict';
 const {define,ctl,number:N,choice:Q,report:brief,line:L,box:B,text:T,dot:D,seq:S,fmt:F,mint:M,gold:G,blue:C,red:R,white:W}=w.CourseWorkshop;
 const project=(i,clip,s)=>define('U12-P0'+i,'PROJECT',{clip,...s});
 project(1,'weatherbox',{
  title:'The missing mornings',goal:'Publish a station ledger whose time coverage and revision history can be audited.',
  lines:'Ridge and Valley file three temperatures a day.|Noon alone leaves four empty cells.|A duplicate changes traffic but covers no new hour.|Keep both versions of the noon reading at Valley.',
  controls:[ctl('Schedule','Noon','06 and 18','All hours'),ctl('Copies per key',1,2,3),ctl('Release','Raw v1','Revised v2')],
  run(schedule,repeats,release){
   const a=w.GenesisCollectionAudit.audit({schedule,repeats,release});
   return {model:a,rows:[['File',a.metadata.day+' · v'+a.metadata.version+' · UTC'],['Rows / unique keys',a.sample.length+' / '+a.covered],['Coverage',a.covered+' of 6 station-hours'],['Observation mean',F(a.observedMean)+' °C'],['Simulator census',F(a.benchmarkMean)+' °C']],
    task:a.missing.length?'Which hours are missing? Compare another schedule with the same number of copies.':'Toggle the release. Which key accounts for the mean shift?',
    note:(a.missing.length?'Absent keys include '+a.missing[0]+'. ':'Complete key coverage. ')+(release?'Valley at noon is corrected by −6 °C.':'Version 1 keeps every raw value.')};
  },
  art(a,t){
   return S(3,j=>T(262+155*j,103,['06','12','18'][j]+' UTC',C))+['Ridge','Valley'].map((station,i)=>T(92,174+93*i,station)+S(3,j=>{
    const r=a.sample.filter(x=>x.station===station&&+x.hour===6+6*j),x=194+155*j,y=123+i*93;
    return B(x,y,136,77,r.length?'#174c51':'#402c3d')+T(x+68,y+37,r.length?r[0].value+' °C':'gap',r.length?M:R,26)+S(r.length,k=>D(x+51+k*17,y+58,5*t,G));
   })).join('')+T(360,344,'One dot per packet  ·  one key per cell',G);
  },
  prediction:Q(1,'Triple every noon packet. How many keys arrive?','Two','Six','Eighteen','The station and hour together identify an observation.'),
  reason:Q(2,'Why retain the raw file?','Trace the calibration correction','Increase temporal coverage','Count both versions in a mean','A release is lineage, not a second sample.'),
  guide:[N('Two stations × three hours. With noon only, how many keys are absent?',4,'keys','Six scheduled minus two present.','Exclude extra copies.')],
  caseAt(i,b){
   const k=3+i%8,h=b?5:4,miss=b?2:1,copies=2+i%3,n=k*h,seen=n-miss*k;
   return brief(`An ice buoy file has ${k} buoys and ${h} UTC slots each. The same ${miss} ${miss===1?'slot is':'slots are'} missing on every buoy. Each received buoy-slot appears ${copies} times. ${b?'Release 3 lowers one observed reading by 4 °C.':'Release 2 adds 3 °C to one observed reading.'} Audit the revised mean over observed keys.`,
    Q(i,'What should one row represent?','One buoy and UTC slot','A transmission attempt','A daily peak','Match the target sampling unit.'),
    N('Raw packets received?',seen*copies,'packets','Each recorded key repeats equally.','Subtract missing slots before multiplying.'),
    N('Keys in the revised mean?',seen,'keys','Count distinct observed pairs only.','Count slots per buoy.'),
    N('Unobserved keys?',k*miss,'keys','Every buoy loses the same slots.','Count missing buoy-slot pairs.'),
    Q(i+1,'Which archive supports a rerun?','Version, units, keys and correction log','Only the newest average','Sorted packet numbers alone','A second analyst must reconstruct the change.'),
    N('Change in the sum of unique observations, new minus old?',b?-4:3,'°C','Only one observation changes. Report incomplete coverage alongside the result.','Apply the correction exactly once.'));
  }
 });
 project(2,'dashboard',{
  title:'Two ways to frame a warming coast',goal:'Separate a measured change from the visual impression a scale creates.',
  lines:'A coastal station compares two summer means.|A short axis stretches the distance between them.|The uncertainty intervals may still overlap.|Read the labeled values and publish the scale with your claim.',
  controls:[ctl('Axis floor','0 °C','14 °C','17 °C'),ctl('Second mean','19 °C','20 °C','21 °C'),ctl('Half width','0.5 °C','1 °C')],
  run(a,b,c){
   const lo=[0,14,17][a],hi=22,v=19+b,e=.5+c*.5,over=v-e<=18+e;
   return {model:{lo,hi,v,e},rows:[['Earlier → later','18 → '+v+' °C'],['Difference',v-18+' °C'],['Shown span',hi-lo+' °C'],['Whiskers',over?'Touch or overlap':'Separate']],
    task:'Pin these readings, then change only the lower limit. What stayed fixed?',
    note:'Both intervals extend '+e+' °C either way. '+(over?'They share at least one value.':'No value lies in both.')+' This display alone cannot test the cause.'};
  },
  art({lo,hi,v,e},t){
   const y=n=>315-(n-lo)*225/(hi-lo);
   return S(3,i=>{let a=lo+i*(hi-lo)/2;return T(75,y(a)+7,a+'°',C)+L(115,y(a),650,y(a),'#304d6a',2)})+
   L(224,y(18),224+t*293,y(18+t*(v-18)),W,4)+[18,v].map((n,i)=>{
    let x=224+293*i,k=i?M:G;
    return L(x,y(n-e),x,y(n+e),k,5)+S(2,j=>L(x-16,y(n-e+j*2*e),x+16,y(n-e+j*2*e),k))+D(x,y(n),10,k)+T(x+33,y(n)+7,n+' °C',k,24,'start')+T(x,353,i?'Later':'Earlier');
   }).join('');
  },
  prediction:Q(4,'Move the floor up. What changes?','Pixel distance','Temperature difference','Station location','A narrower axis uses more pixels per degree.'),
  reason:Q(3,'Why label each point directly?','The values survive loss of color','It removes sampling error','It proves the cause','Labels and position provide redundant cues.'),
  guide:[N('What is the range displayed from 14 to 22 °C?',8,'°C','Subtract the lower limit.','Read both end ticks.')],
  caseAt(i,b){
   const n=11+i%7,d=2+i%4,e=b?3:0.5,span=b?12:10;
   return brief(`A highland plot compares ${n} and ${n+d} °C with symmetric ±${e} °C bands. The axis runs from ${n-4} to ${n-4+span} °C over ${span*20} pixels. A reader suspects changing station mix. Prepare a caption and audit the display.`,
    Q(i,'Which comparison is justified?','The two displayed group means','Every station warmed','The cause of warming','Aggregates can mask station turnover.'),
    N('Axis span?',span,'°C','Upper tick minus lower tick.','Use the axis limits.'),
    N('Vertical distance of the two centers?',d*20,'pixels','Multiply the difference by pixels per degree.','Derive pixels per degree first.'),
    Q(i+1,'How do the shown bands relate?',b?'Overlap':'Separate','Always identical',b?'Separate':'Overlap','Compare the upper edge of the lower band with the other lower edge.'),
    Q(i+2,'How to probe the competing account?','Replot only matched stations with the same limits','Hide the units','Rescale each point independently','Fix composition while comparing time periods.'),
    N('Signed change for the text alternative?',d,'°C','Report later minus earlier together with the bands and population.','The chart origin cancels.'));
  }
 });
 project(3,'earthwatch',{
  title:'The climate memo',goal:'Defend a trend after checking the influence of a questionable sensor.',
  lines:'Annual anomalies arrive in tenths of a degree.|Fit an end-to-end slope and check intermediate years.|A drifting final sensor can steer the line.|Compare the raw slope with the calibrated one.',
  controls:[ctl('Final drift','0','+4','+8'),ctl('Trend per year','1','2','3'),ctl('Analysis','Raw','Calibrated')],
  run(a,b,c){
   const slope=1+b,err=4*a*(1-c),fit=slope+err/4;
   return {model:{slope,err,fit},rows:[['Unit','0.1 °C'],['Raw endpoint slope',slope+a+' units/yr'],['Endpoint-line slope',fit+' units/yr'],['Year 2 residual',-err/2+' units']],
    task:'Check how much of the apparent slope comes from one endpoint. Compare the calibration log.',
    note:err?'The fitted line overshoots the middle observation. Use the documented calibration, never delete an inconvenient value.':'A line fits these five illustrative points. It does not establish a mechanism.'};
  },
  art({slope,err,fit},t){
   const y=v=>307-10*v;
   return L(77,80,77,307)+L(77,307,650,307)+L(98,307,98+t*520,y(4*fit*t),G,5)+S(5,i=>T(98+130*i,348,'Y'+i,C)+L(98+130*i,y(slope*i+(i===4?err:0)),98+130*i,y(fit*i),R)+D(98+130*i,y(slope*i+(i===4?err:0)),9,M))+T(124,104,'0.1 °C',C,20,'start')+T(235,145,fit+' units / yr',G);
  },
  prediction:Q(2,'Add 4 units to year 4 alone. What happens to the raw endpoint slope?','Rises by 1 unit/yr','Rises by 4 units/yr','Falls by 1 unit/yr','The change spans four year intervals.'),
  reason:Q(1,'What justifies a correction?','Independent instrument record','A smoother graph','A favored trend','Keep both versions and the reason for the adjustment.'),
  guide:[N('A fitted value is 6, the observed value is 4. Residual?',-2,'units','Residual equals observation minus fitted value.','Start with the observation.')],
  caseAt(i,b){
   const k=2+i%7,n=b?6:4,e=b?2:1,v=3+n*(k+e);
   return brief(`An anomaly series uses tenths of a degree. Year 0 starts at 3 and year ${n} ends at ${v}. A lab check shows the last sensor reads ${n*e} units high. Compare endpoint lines. A planning review starts at a corrected slope of at least ${i%2?k+1:k} units/year.`,
    Q(i,'Which assumption supports this summary?','A roughly linear change across the window','Endpoint readings are exact by definition','No other factor can vary','The calculation is a line through two points.'),
    N('Raw slope?',k+e,'units/year','Divide the change by the elapsed years.','There is one more reading than intervals.'),
    N('Calibrated slope?',k,'units/year','Correct the final value before differencing.','Remove the positive offset.'),
    N('Raw minus corrected midpoint prediction?',n*e/2,'units','Halfway along the window, half of the endpoint discrepancy has accumulated.','Both lines start together.'),
    Q(i+1,'What must accompany the comparison?','Time window, raw rows, adjustment and formula','Only a regression screenshot','Just the adjusted endpoint','Show both model and calibration choices.'),
    Q(i+2,'What follows from the planning threshold?',i%2?'Below trigger':'Review now','Proof of a physical cause',i%2?'Review now':'Below trigger','Apply the inclusive threshold to the adjusted estimate. State sensitivity to the last observation.'));
  }
 });
 project(4,'relay',{
  title:'Can the relay survive a retry?',goal:'Reconcile two shards after delivery repeats and verify the result from a unique ledger.',
  lines:'Three transfers reach two storage partitions.|A lost receipt sends another copy to the queue.|An append counts the payload again.|Merge by event identity and reconcile both partitions.',
  controls:[ctl('Repeated event','A · 6 MB','B · 9 MB','C · 3 MB'),ctl('Extra sends',0,1,2),ctl('Reducer','Append','Merge by ID')],
  run(a,b,c){
   const v=[6,9,3],packets=v.map((n,j)=>n*(1+(a===j?b:0))),kept=c?v:packets;
   const shards=[kept[0]+kept[2],kept[1]],total=shards[0]+shards[1];
   return {model:{a,b,c,shards,packets},rows:[['Arrivals',3+b],['Unique IDs',3],['West / east',shards.join(' / ')+' MB'],['Ledger delta',total-18+' MB']],
    task:'Pin a duplicated run. Change the merge rule and check whether both shard totals reconcile.',
    note:total>18?'An acknowledgment failed, but the payload was already stored.':'Compare against the original 18 MB. A clean run alone cannot validate retry safety.'};
  },
  art({a,b,c,shards,packets},t){
   return S(3,j=>{
    const y=107+j*92,x=511,z=j===1?260:135;
    return B(43,y-24,148,48)+T(117,y+8,'ABC'[j]+' · '+packets[j]+' MB',W)+L(193,y,x,z,C)+S(1+(j===a?b:0),k=>{const p=Math.max(0,t-k*.11);return D(194+(x-194)*p,y+(z-y)*p,10,k?G:M)});
   })+S(2,j=>B(512,91+125*j,173,90,'#144151')+T(598,125+125*j,j?'East':'West',C)+T(598,157+125*j,shards[j]+' MB',M))+T(360,350,c?'One value per ID':'One value per delivery',G);
  },
  prediction:Q(1,'What does a retry add to a merge by stable ID?','No new payload','One new shard','One new key','An unchanged ID makes a retransmission identifiable.'),
  reason:Q(2,'Why audit shards separately?','Discrepancies can cancel in the sum','Partitioning guarantees uniqueness','Keys expire on retry','Check both the local and global ledger.'),
  guide:[N('If B is resent twice, how much extra data does append retain?',18,'MB','Two extra copies of 9 MB.','Exclude the original.')],
  caseAt(i,b){
   const n=4+i%7,k=b?3:2,v=5+i%4,sum=n*2+v;
   return brief(`West holds two distinct events of ${n} MB each. East holds event Y of ${v} MB. Y arrives ${k} more times. ${b?'One copy takes a different route through West. The global merge assigns the winner to the original shard.':'All duplicates go to East.'} IDs and payloads are stable.`,
    Q(i,'Which invariant matters?','One allocation per event ID','One allocation per packet','One ID per size','Distinct events may have equal sizes.'),
    Q(i+1,'Which merge survives routing changes?','Group by global ID before summing','Drop equal sizes','Assign a new key on arrival','The event, not the route, identifies the fact.'),
    N('Raw sum across packets?',sum+k*v,'MB','Count all arrivals.','There are two west originals plus the Y family.'),
    N('Excess if retries are appended?',k*v,'MB','Only the extra copies contribute excess.','Count resends separately.'),
    N('On replaying the global merge, what total should another analyst recover for West?',2*n,'MB',
      `Log each event ID, size and original shard. Grouping by ID leaves two West events of ${n} MB each. Y belongs to East.`,
      'Track the original owner of each unique event.'),
    N('Total verified storage?',sum,'MB','Reconcile all three original events.','Report unique payloads and the duplicate count separately.'));
  }
 });
 project(5,'planner',{
  title:'Water for the next shift',goal:'Compare out-of-time errors and defend a reserve trigger with a drift check.',
  lines:'A crew estimates demand for the next shift.|Yesterday’s demand is the persistence baseline.|Compare errors only after the observation arrives.|A reserve rule and a drift alarm answer different questions.',
  controls:[ctl('Adjustment','0 L','+2 L','+4 L'),ctl('New demand','12 L','14 L','16 L'),ctl('Reserve at','12 L','14 L')],
  run(a,b,c){
   const f=10+2*a,y=12+2*b,h=12+2*c,e=Math.abs(f-y);
   return {model:{f,y,h},rows:[['Forecast / actual',f+' / '+y+' L'],['Baseline error',y-10+' L'],['Adjusted absolute error',e+' L'],['Stage reserve?',f>=h?'Yes':'No']],
    task:'Pin one forecast. Keep it fixed while changing the observed shift. Which decision could have been made in advance?',
    note:e===y-10?'The forecasts tie on absolute error. Opposite misses can have the same size.':'A single shift cannot establish persistent improvement. Track future errors in order.'};
  },
  art({f,y,h},t){
   const x=n=>177+27*n;
   return ['Yesterday','Forecast','Actual'].map((s,i)=>{let v=[10,f,y][i],c=[C,M,G][i],z=122+i*76;return T(155,z+7,s,W,21,'end')+B(177,z-14,27*v*t,28,c)+T(x(v)+12,z+7,v+' L',c,19,'start')}).join('')+L(x(h),79,x(h),306,R,3)+T(x(h),341,'Trigger '+h+' L',R);
  },
  prediction:Q(4,'With a 12 L forecast and 14 L trigger, does high actual demand change the original dispatch?','No','Only above 14 L','Always','Dispatch used information available before the shift.'),
  reason:Q(2,'Why score a baseline on the same shifts?','Hold difficulty constant','Give the model future values','Ensure every model wins','Pair errors at the same forecast origins.'),
  guide:[N('Forecast 12 L and demand 16 L. Absolute error?',4,'L','Take the magnitude of forecast minus actual.','Use the larger reading first.')],
  caseAt(i,b){
   const n=1+i%5,z=10+i%6,y=z+(i%2?2:0),p=b?3:2;
   return brief(`Ordered backtest absolute errors in liters: persistence ${n+2}, ${n+3}, ${n+4}. Candidate ${n-1}, ${n}, ${n+1}. Next forecast ${y} L. Stage reserve at ${z+1} L or higher. Audit drift after ${p} consecutive errors strictly above ${n-1} L.`,
    Q(i,'What is fixed before seeing next demand?','The dispatch threshold','Next error','Best model on future data','Define the action rule prospectively.'),
    Q(i+1,'Which split matches operations?','Train on earlier shifts only','Randomly mix future shifts into training','Fit to each test outcome','A forecast is issued before its target.'),
    N('Candidate mean absolute error?',n,'L','Sum three absolute errors and divide by three.','Use every shift in the candidate row.'),
    Q(i+2,'Does the candidate sequence trigger a drift audit?',b?'No':'Yes','An audit proves drift',b?'Yes':'No','Count consecutive strict exceedances. An alert calls for investigation.'),
    N('A reviewer repeats the backtest on the same shifts. What mean absolute error should they reproduce for persistence?',n+3,'L',
      `Log the persistence error for each shift in order. The mean is (${n+2} + ${n+3} + ${n+4}) ÷ 3 = ${n+3} L.`,
      'Use the same shifts and averaging rule as for the candidate.'),
    Q(i+3,'Dispatch recommendation?',i%2?'Stage reserve':'Hold reserve','Wait for observed demand',i%2?'Hold reserve':'Stage reserve','Use the forecast against the specified threshold. Continue monitoring errors.'));
  }
 });
})(typeof window==='undefined'?globalThis:window);
