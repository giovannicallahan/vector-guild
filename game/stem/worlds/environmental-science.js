/* Environmental Science · U11-P04. Original interactive classroom models.
   Fictional scenarios and illustrative data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 const value=(ask,n,why,clue='Use the stated reference units.')=>N(ask,n,'integer',why,clue);
 const count=(ask,n,unit,why,clue='Check the units and the stated assumptions.')=>N(ask,n,unit,why,clue);
 const make=(ask,correct,b,c,why,clue='Follow the rule shown in the experiment.')=>[ask,correct,b,c,why,clue];
 function Q(i,ask,key,b,c,why,clue='Track the names and values in the question.'){
   const answer=(i+ask.length)%3,options=i%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const work=(scene,...questions)=>({scene,questions});
 const ctrl=(label,...options)=>({label,options:options.map(String),initial:0});
 const step=(label,...args)=>({...ctrl(label,...args),type:'range'});
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const range=(n,f=j=>j)=>Array.from({length:n},(_,i)=>f(i));
 const round=x=>Number(x.toFixed(3));
 const T='#75f5e6',A='#ffd27e',V='#d0b5ff',B='#9fc2de',W='#f8fbff',D='#375f7e',K='#061426',P='#ff9890';
 const escape=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const xy=p=>p.map(round).join(' ');
 const path=(d,color=T,width=4,fill='none',dash='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const seg=(a,b,c,d,e)=>path('M'+xy(a)+'L'+xy(b),c,d,'none',e);
 const disk=([x,y],r,fill='none',s=D,k=2)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+round(r)+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const pin=(p,c=T)=>disk(p,12,'none',c,1)+disk(p,7,c,K)+disk([p[0]-2,p[1]-2],2,W,'none');
 const label=(x,y,s,c=W,sz=26)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+sz+'" font-weight="650">'+escape(s)+'</text>';
 const group=(x,y,g,s=1,a=0)=>'<g transform="translate('+xy([x,y])+') rotate('+round(a)+') scale('+s+')">'+g+'</g>';
 const rect=(x,y,width,height,r,fill,stroke='none',widthLine=2)=>'<rect x="'+round(x)+'" y="'+round(y)+'" width="'+round(width)+'" height="'+round(height)+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+widthLine+'"/>';
 const tick=(x,y,width,p,c=T)=>seg([x,y],[x+width,y],D,3)+seg([x,y],[x+width*p,y],c,4)+disk([x+width*p,y],4,W,K,1);

 const instrument=(title,graphic,reading,rows)=>({title,graphic,reading,rows});
 const bool=v=>v?'Yes':'No';
 const seq=[[0,0],[1,0],[1,1],[2,1]];
 const unique=xs=>new Set(xs).size;
 const sum=xs=>xs.reduce((x,y)=>x+y,0);
 const field=(x,y,name,v,c=T,width=217)=>rect(x-width/2,y-38,width,76,12,'#122a44',D)+label(x,y-7,name,B,21)+label(x,y+25,v,c,27);
 const status=(k,n,m,v,p)=>field(495,116,k,n)+field(495,239,m,v,A)+tick(425,177,140,p);
 const cycle=(c)=>Number.isSafeInteger(c)&&c>=0?c%180:0;
 function lesson(k,title,goal,cues,predict,justify,settings,seq,note,task,sim,guide,generate){
   const id='U11-P04-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='envpanel'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#225866"/><stop offset=".57" stop-color="#103440"/><stop offset="1" stop-color="#071525"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(5,j=>path('M375 '+(147+29*j)+' Q535 '+(46+30*j)+' 637 '+(94+31*j),'#416a7549',1.5))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Environmental Science',lines,controls,trials,
     prediction:Q(k,...predict),reason:Q(k+1,...justify),guide,
     transfer:i=>generate(cycle(i),false),advanced:i=>generate(cycle(i),true),
     experiment(values){
       const args=read(values),d=sim(...args,1);
       const rows=d.rows.map(([s,v])=>[s,String(v)]);
       return {rows,note,task,ready:true,model:{args}};
     },
     draw({mode='intro',values={},time=0,motion=true}={}){
       const intro=mode==='intro',t=Number.isFinite(time)?Math.min(15.999,Math.max(time,0)):0,j=Math.floor(t/4);
       const p=intro&&motion?t%4/4:1,d=sim(...(intro?seq[j]:read(values)),p);
       return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 640 360" font-family="system-ui,sans-serif">'+panel+
         label(320,37,d.title,W,28)+d.graphic+
         (intro?repeat(4,a=>seg([133+a*96,332],[203+a*96,332],a===j?T:D,6))+pin([133+j*96+70*p,332],W):label(320,340,d.reading,W,26))+'</svg>';
     }};
 }



 const list=xs=>xs.join(', ');
 const units=(ask,n,why)=>count(ask,n,'model units',why,'Use the sign and scale defined for this model.');

 const pi=Math.PI,rad=angle=>angle*pi/180;
 const pos=(x,y,r,a)=>[x+r*Math.cos(rad(a)),y-r*Math.sin(rad(a))];
 const mid=(y,s,c=W,size=23)=>label(320,y,s,c,size);
 const pct=(ask,n,why)=>count(ask,n,'%',why,'A percentage is one hundred times the fraction.');
 const deg=(ask,n,why)=>count(ask,n,'degrees',why,'Use a full circle of 360 degrees.');


 const model='Fictional landscape. ';
 const water=(ask,n,why)=>count(ask,n,'water units',why,'Keep all quantities on the stated space and time boundary.');
 const carbon=(ask,n,why)=>count(ask,n,'carbon units',why,'Use carbon mass throughout. Internal transfers cancel for the combined total.');
 const amount=(ask,n,why)=>count(ask,n,'mass units',why,'Compare masses over the same interval.');
 const flux=(ask,n,why)=>count(ask,n,'flux units',why,'Count only energy crossing the specified boundary.');
 const score=(ask,n,why)=>count(ask,n,'points',why,'Use the given scale for each comparison.');
 const index=(ask,n,why)=>count(ask,n,'index units',why,'Use the group and weights stated in this comparison.');
 const pipe=(xs,c=T,d=3,dash='')=>path('M'+xs.map(xy).join(' L'),c,d,'none',dash);
 const arrow=(x,y,dx,dy,c=W,d=4)=>{
   if(!dx&&!dy)return disk([x,y],5,c,K);
   const a=Math.atan2(dy,dx)*180/pi;
   return seg([x,y],[x+dx,y+dy],c,d)+group(x+dx,y+dy,path('M-8 -5 L0 0 L-8 5',c,d),1,a);
 };
 const sky=(p,sun=true)=>rect(26,78,331,202,13,'#266782',D)+(sun?disk([284,118],25,A,'#ffdf9181',10):'')+
   repeat(3,j=>group(74+j*85+p*15,114-j%2*23,disk([-13,4],11,'#e0eff55a','none')+disk([0,0],14,'#e0eff55a','none')+disk([16,4],10,'#e0eff55a','none')))+
   path('M26 169 L102 116 L155 153 L218 122 L292 162 L357 135 V279 H26 Z','#296174',2,'#296174')+
   path('M26 158 Q143 194 219 154 Q300 131 357 180 V278 H26 Z','#519582',2,'#367464');
 const tree=(x,y,h=1)=>group(x,y,rect(-3,-29,6,30,1,'#ad8255')+
    path('M-18 -13 L-10 -27 H-16 L0 -57 L15 -27 H10 L19 -13 Z','#104441',1,'#75bf86')+path('M0 -57 L15 -27 H10 L19 -13 H0 Z','#1d6a58',1,'#338875'),h);
 const drop=(x,y,c=B,s=1)=>group(x,y,path('M0 -7 Q10 5 0 7 Q-10 5 0 -7 Z',K,1,c),s);
 const rain=(n,p)=>repeat(n,j=>drop(45+((23*j)%294),92+((j*47+p*60)%64),'#daeafa',.7));
 const reservoir=(v,p)=>sky(p)+rect(26,165,331,112,4,'#704b3d')+
   path('M46 168 H337 L299 264 H86 Z',B,2,'#172d40')+
   path('M'+(86-v*1.95)+' '+(264-v*4.8)+' H'+(299+v*1.85)+' L299 264 H86 Z',T,2,'#2287a0')+
   repeat(3,j=>seg([121+(p*30+j*43)%105,264-v*3.6+5*j],[148+(p*30+j*43)%105,264-v*3.6+5*j],'#7de5ed',1.5))+
   tree(49,173,.65)+tree(332,172,.88);
 const stockQ=i=>Q(i,'Which observation describes a stock?', 'Water held inside the boundary at one instant','Water arriving per day','Water leaving per hour','A stock is an amount measured at an instant. A rate needs a time interval.');
 const flowQ=i=>Q(i,'Can storage stay constant while a river flows through?', 'Yes, if total inflows match total outflows.','No, a constant amount means no flow.','Only if every outflow is zero.','Net change can vanish even while large transfers continue.');
 const feedbackQ=i=>Q(i,'What makes this a balancing feedback?', 'An increase in storage raises the release that opposes it.','An increase in storage always raises the next inflow.','The system must return to its target in exactly one interval.','The response pushes against the initial change. Its speed depends on the rule.');
 const residualQ=i=>Q(i,'What does a nonzero water-budget residual establish?', 'At least one term, boundary or reading needs review.','It uniquely proves an underground leak.','It gives the exact cause without any other evidence.','An omitted exchange and measurement uncertainty can produce similar gaps.');
 lesson(11,'A photograph of storage','Read a stock at a specified instant and compare snapshots over the same boundary.',
  'Picture a reservoir between two hills.|Mark the water held inside it.|Compare two different snapshots together.|What information is missing between them?',
  make('Does a high water stock prove rapid inflow?', 'No, the stock reflects accumulated history.','Yes, stock always equals inflow rate.','Only if the reservoir is wide.','A single stock cannot determine the current inflow.'),
  make('Which quantity belongs with a snapshot?', 'The amount of water present','The flow per hour alone','The average rate for next year','A stock is tied to an instant and boundary.'),
  [ctrl('Morning',6,10,14),ctrl('Evening',8,12)],seq,
  model+'Compare two readings of water volume in one reservoir. Signed change equals evening stock minus morning stock. The dashed marker is the morning level and the filled basin shows evening storage. A picture of volume cannot separate all intervening flows.',
  'Compare equal changes from different starting stocks. Find a falling level and explain why the readings alone cannot identify a cause.',
  (a,b,p)=>{
    const x=6+4*a,y=8+4*b;
    return instrument('Morning mark and evening stock',reservoir(y,p)+seg([54,264-4.8*x],[333,264-4.8*x],A,3,'6 5')+status('Morning',x,'Evening',y,p),'Signed change   ·   '+(y-x),
      [['Morning',x],['Evening',y],['Change',y-x]]);
  },
  [water('Storage starts at fourteen and ends at eight. Signed change?',-6,'Subtract the earlier reading from the later one.'),stockQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('The same reservoir holds '+(n+h)+' units at dawn and '+h+' at dusk.'+(r?' It holds '+2*n+' the next morning.':''),
      water('Dawn to dusk change?',-n,'End minus start.'),...(r?[water('Overnight change?',2*n-h,'Use dusk as the new starting point.')]:[]),stockQ(i));
  });
 lesson(12,'Flow through a boundary','Distinguish a rate from the total water transferred during a time interval.',
  'Watch water pass through the basin.|Track arrivals and departures separately.|Let the clock run longer.|What happens to the stored amount?',
  make('Does a river entering a basin guarantee rising water?', 'No, water may also leave.','Yes, every inflow adds indefinitely.','Only if flow is measured once.','All exchanges across the boundary count.'),
  make('How can a constant rate become a volume?', 'Multiply by elapsed time.','Remove the time unit without a calculation.','Add time to the rate.','A rate describes the transfer per time.'),
  [ctrl('In per day',2,4,6),ctrl('Days',1,3)],seq,
  model+'Storage starts at ten. Four water units leave per day. Multiply each constant daily rate by the elapsed days and compare the two volumes. No other exchanges occur in this model.',
  'Find a flowing case with unchanged storage. Compare one and three days at a different inflow. State which quantities are rates and which are amounts.',
  (a,b,p)=>{
    const k=2+2*a,t=1+2*b,v=10+(k-4)*t;
    return instrument(t===1?'One day':'Three days',reservoir(v,p)+arrow(46,118,63,49,T)+arrow(267,168,61,-53,A)+status('In per day',k,'Out per day',4,p),'End storage   ·   '+v,
      [['Days',t],['Daily inflow',k],['Total in',t*k],['Total out',4*t],['End storage',v]]);
  },
  [water('Start ten. Six arrive and four leave each day for three days. Final storage?',16,'The daily gain of two is repeated three times.'),flowQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A basin starts with '+n+' water units. Each day '+(n+h)+' arrive and '+h+' leave. Rates remain constant for '+h+' days.'+(r?' Then one further day has equal inflow and outflow.':''),
      water('Net gain over the first interval?',n*h,'Daily gain times days.'),...(r?[water('Final stock after the extra day?',n*(h+1),'The extra balanced day preserves the new stock.')]:[]),flowQ(i));
  });
 lesson(13,'A balancing outlet','Trace a feedback rule in which the current stock changes the next release.',
  'An outlet responds to stored water.|Start above the usual level.|Compare the next two releases.|Does the difference grow or shrink?',
  make('Can an outlet respond to storage itself?', 'Yes, release can rise with the amount stored.','No, every flow must be constant.','Only if there is no inflow.','A stock-dependent flow closes a feedback loop.'),
  make('What indicates a response that resists a disturbance?', 'An excess is followed by a larger release.','An excess cancels all releases.','Storage has no effect on any transfer.','In the stated model, extra release reduces the original excess.'),
  [ctrl('Start',4,8,16),ctrl('Update','Fixed','Responsive')],seq,
  model+'Four units arrive during each step. A fixed outlet releases four. The responsive outlet releases half the starting stock of that step. Recalculate release before each update. The reference stock is eight.',
  'Start above eight with a fixed outlet, then compare the responsive rule. Repeat below eight. Track whether the gap narrows after each step.',
  (a,b,p)=>{
    const x=4*2**a,y=x+4-(b?x/2:4),z=y+4-(b?y/2:4);
    return instrument(b?'Responsive release':'Fixed release',reservoir(z,p)+seg([52,225.6],[327,225.6],A,3,'5 5')+status('Start',x,'After two',z,p),'Stock sequence   ·   '+list([x,y,z]),
      [['Rule',b?'Responsive':'Fixed'],['Start',x],['First release',b?x/2:4],['After one',y],['Next release',b?y/2:4],['After two',z]]);
  },
  [water('Start sixteen, add four and release half the starting stock. Stock after one step?',12,'Release eight from twenty.'),feedbackQ(1)],
  (i,r)=>{
    const n=2*i+3,h=i%2+2;
    return work('Start at '+4*n+' units. Each update adds '+2*h+' and releases half the stock present just before the update.'+(r?' Repeat the rule for a second update.':''),
      water('After one step?',2*n+2*h,'Keep half the initial stock and add the inflow.'),...(r?[water('After two?',n+3*h,'Use the new stock when recomputing the release.')]:[]),feedbackQ(i));
  });
 lesson(14,'The missing exchange','Balance the reservoir ledger and identify which exchanges the chosen boundary excludes.',
  'The gauge and ledger disagree.|Check what the ledger counted.|Include one more path for water.|What else could explain the difference?',
  make('Must a budget gap prove a leak?', 'No, incomplete accounting can leave a gap.','Yes, that is the only cause.','Only if the discrepancy is small.','Check assumptions and observations before attributing a cause.'),
  make('Which transfers belong in a reservoir budget?', 'All exchanges crossing its boundary during the interval','Every movement inside the water as an external loss','Only visible inflow','Internal movement need not change the total stored amount.'),
  [ctrl('Observed end',9,11,13),ctrl('Ledger','Streams','Include evaporation')],seq,
  model+'Start at ten. Streams bring seven and remove four. Estimated evaporation removes two. Select whether it is included. Neither ledger includes direct rain or subsurface exchange. Residual equals observed end minus predicted end.',
  'Compare predictions with and without evaporation. Find a zero residual and one negative residual. Identify which exchanges remain outside both ledgers.',
  (a,b,p)=>{
    const x=9+2*a,y=13-2*b;
    return instrument(b?'Streams and evaporation':'Streams only',reservoir(x,p)+seg([52,264-4.8*y],[331,264-4.8*y],A,3,'5 5')+
      (b?repeat(3,j=>arrow(144+j*35,161,0,-40,W,2)):'')+status('Observed',x,'Predicted',y,p),'Residual   ·   '+(x-y),
      [['Observed',x],['Evaporation counted',2*b],['Prediction',y],['Residual',x-y],['Excluded',b?'Rain, subsurface':'Rain, subsurface, evaporation']]);
  },
  [water('Predicted end eleven, observed nine. Signed residual?',-2,'Observed minus predicted.'),residualQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Start '+n*2+', stream inflow '+(n+h)+', stream outflow '+h+', observed end '+n*2+'. The stream-only ledger excludes direct rain, evaporation and groundwater.'+(r?' A revised ledger also counts evaporation of '+h+'.':''),
      water('Stream-only prediction?',3*n,'Start plus incoming minus outgoing.'),water('Stream-only residual?',-n,'Observe minus predict.'),...(r?[water('Revised residual?',h-n,'The revised prediction is lower.')]:[]),
      Q(i,'Which missing exchange could reduce actual storage?', 'Water leaving into the ground','Direct rain into the reservoir','An internal circulation with no exchange','A loss across the boundary lowers storage. A gap alone cannot identify that loss.'),residualQ(i));
  });


 const infiltrationQ=i=>Q(i,'Why might infiltration during a storm be less than the total rain?', 'The soil can accept only part of the water during that interval.','Water crossing a soil surface must vanish.','Every storm falls entirely into an aquifer.','Infiltration is entry at the surface. Water entering soil can still be stored or returned to the atmosphere.');
 const aquiferQ=i=>Q(i,'Why should infiltration and groundwater recharge be accounted separately?', 'Some infiltrated water can remain above the water table.','They must be equal in every interval.','All entering water immediately joins a river.','Recharge reaches the saturated zone. Soil storage and other transfers can intervene.');
 const coverQ=i=>Q(i,'What makes cover fractions important in this model?', 'Different surfaces pass different fractions of rain into the ground.','An equal rain depth gives each patch the same total runoff.','An area fraction always equals a runoff fraction.','Compare volumes by weighting each surface response by its area.');
 const runoffQ=i=>Q(i,'Can a smaller total runoff volume alone prove a lower peak flow?', 'No, timing and routing also affect the peak.','Yes, every smaller volume guarantees a smaller peak.','Yes, volume and peak flow use identical units.','Peak flow is a maximum rate. This budget lacks a time profile.');
 const soil=(p,s=0,c=0)=>{
   const h=20+4*s;
   return sky(p)+rect(26,164,331,112,4,'#6c5042')+repeat(24,j=>disk([40+41*j%300,177+j*19%85],2+j%3,'#c1906d','none'))+
     rect(26,276-h,331,h,4,'#206c89')+seg([27,276-h],[356,276-h],B,2,'4 5')+
     rect(26,158,331,10,2,'#80b269')+(c?rect(26,157,c*33,12,2,'#a6b4c3',K,1):'')+
     repeat(5,j=>j*2>=c?tree(54+j*64,161,.62):'');
 };
 const inSoil=(n,p)=>repeat(n,j=>drop(69+j%6*49,180+((j*31+p*45)%50),T,.9));
 lesson(21,'Into the soil','Separate water entering the soil from immediate surface runoff during one storm.',
  'A storm reaches a soil surface.|Watch two paths for the water.|Change how much the ground accepts.|Where does the remaining water go?',
  make('Does every extra unit of rain necessarily enter soil?', 'No, entry can be limited.','Yes, the soil has no limits.','Only when runoff is already large.','The illustrated surface has a finite capacity during the storm.'),
  make('What does the storm ledger need to balance?', 'All rainfall against the modeled pathways','Only water already below ground','Only the water leaving a river','Track water through the stated boundary and interval.'),
  [ctrl('Rain',4,8,12),ctrl('Entry limit',6,10)],seq,
  model+'Over one event, infiltration is the smaller of rainfall and the entry limit. All remaining water runs off immediately. Ignore canopy interception, ponding, evaporation and changes in the entry limit. The arrows show directions, not actual flow paths.',
  'Hold the entry limit fixed. Compare rain below and above it. Increase the limit and inspect how much water still runs off.',
  (a,b,p)=>{
    const n=4+4*a,k=6+4*b,f=Math.min(k,n);
    return instrument('A single storm   ·   rain '+n,soil(p)+rain(n*2,p)+inSoil(f,p)+(n>k?arrow(170,153,15*(n-k),0,A):'')+
      status('Entry limit',k,'Infiltration',f,p),'Runoff   ·   '+(n-f),
      [['Rain',n],['Entry limit',k],['Infiltration',f],['Runoff',n-f]]);
  },
  [water('Rain twelve with an entry limit of six. How much runs off?',6,'Rain exceeds the limit by six.'),infiltrationQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A storm delivers '+3*n+' water units. Soil can accept at most '+2*n+'. The remainder runs off.'+(r?' A second surface accepts '+h+' additional units from the same rainfall total.':''),
      water('First runoff?',n,'Remove the accepted water.'),...(r?[water('Second runoff?',n-h,'Subtract the extra infiltration from the first runoff.')]:[]),infiltrationQ(i));
  });
 lesson(22,'Below the water table','Track recharge and discharge separately from entry into the soil.',
  'Some water reaches the soil first.|Follow the deeper part of its journey.|Watch a second flow leave underground.|How does the aquifer stock change?',
  make('Does every infiltrated drop recharge groundwater immediately?', 'No, water can remain in the unsaturated zone.','Yes, soil has no storage.','Yes, recharge happens at the surface.','Distinguish surface entry from deeper transfer.'),
  make('Which terms change this aquifer stock?', 'Recharge and groundwater discharge','Only rain appearing above the soil','Only the outline of the catchment','The lower reservoir receives and loses water through its own boundary.'),
  [ctrl('Infiltrated',4,8,12),ctrl('Recharge share','Quarter','Half')],seq,
  model+'Begin with ten groundwater units and a discharge of three over the interval. Only the selected share of infiltrated water reaches the saturated zone during this interval. The remainder stays in soil. The blue band represents the aquifer stock schematically.',
  'Compare two different recharge shares for the same entry. Find where recharge matches discharge. Identify the store holding the other water.',
  (a,b,p)=>{
    const n=4+4*a,x=n*(1+b)/4,v=7+x;
    return instrument('Through soil   ·   '+n,soil(p,v-4)+inSoil(n-x,p)+repeat(x,j=>arrow(44+j*52,198,0,44,T,2))+
      status('Recharge',x,'In soil',n-x,p),'Groundwater stock   ·   '+v,
      [['Entered soil',n],['Recharge',x],['Soil retention',n-x],['Discharged',3],['Groundwater',v]]);
  },
  [water('Start ten, recharge four and discharge three. End groundwater stock?',11,'Only the deeper exchanges enter this budget.'),aquiferQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A soil layer receives '+4*n+' units and one quarter recharges groundwater. The rest stays in soil.'+(r?' An aquifer starting at '+n+' also discharges '+h+' units.':''),
      water('Recharge?',n,'Take the share reaching the lower store.'),...(r?[water('Ending groundwater?',2*n-h,'Add recharge to the aquifer, then remove discharge.')]:[]),aquiferQ(i));
  });
 const coverCtrl=step('Paved cells',0,4,8);
 lesson(23,'A patchwork catchment','Weight water responses by surface area in a ten-cell landscape.',
  'Count the patches in this catchment.|Watch rain fall across both surfaces.|Now change the paved share.|Which contribution changes the total runoff?',
  make('Is runoff from a mixed surface set by its largest patch alone?', 'No, add every patch contribution.','Yes, ignore all smaller surfaces.','Only the paved patch can receive rain.','Weight the response of each area separately.'),
  make('What makes two cover maps comparable?', 'Use the same storm and total area.','Use unrelated storms and unknown areas.','Use only the number of roads.','A controlled comparison holds other factors constant.'),
  [coverCtrl,ctrl('Rain per cell',2,4)],seq,
  model+'Ten equal cells receive uniform rain. Paved cells pass all rainfall to runoff. Each open cell sends half to runoff and half to infiltration. These simplified fractions exclude drains, storage and flow timing.',
  'Keep rain per cell constant as paving increases. Compare runoff contributions from both surfaces. Check that total water is conserved.',
  (a,b,p)=>{
    const c=a*4,n=2+2*b,v=c*n+(10-c)*n/2;
    return instrument('Ten cells   ·   rain '+n+' each',soil(p,0,c)+rain(5*n,p)+repeat(10,j=>rect(27+j*33,185,30,39,4,j<c?B:T,K))+
      status('Paved',c,'Open',10-c,p),'Combined runoff   ·   '+v,
      [['Paved',c],['Open',10-c],['Rain per cell',n],['Paved runoff',c*n],['Open runoff',(10-c)*n/2],['Total runoff',v]]);
  },
  [water('Four paved cells each give two runoff units. Six open cells each give one. Total runoff?',14,'Eight paved plus six open.'),coverQ(2)],
  (i,r)=>{
    const n=2*i+4,h=i%3+2;
    return work('In one storm, '+n+' paved cells each release four units. Another '+h+' open cells each release two.'+(r?' A new cover map replaces two paved cells with open cells.':''),
      water('First total runoff?',4*n+2*h,'Multiply each area count by its contribution and sum.'),...(r?[water('New total runoff?',4*n+2*h-4,'Each replaced cell now releases two fewer units.')]:[]),coverQ(i));
  });
 lesson(24,'Storm twins','Compare runoff volume for the same rainfall with a surface-storage allowance and a separate infiltration term.',
  'Give two landscapes the same storm.|Inspect where each stores water.|Look at the remaining surface runoff.|Can volume alone tell us the peak?',
  make('Can extra storage reduce immediate runoff volume?', 'Yes, if more water is retained during the event.','No, all water must leave immediately.','Only if the model ignores rainfall.','Retained water is accounted for separately during the given interval.'),
  make('What would help compare peak rates?', 'A time profile at the outlet','Only the two storm totals','A map with no time information','A short intense release and a gradual one can have equal volume.'),
  [coverCtrl,ctrl('Storage',0,4)],seq,
  model+'Ten equal cells each get two rain units. Open cells infiltrate one unit each. Paved cells infiltrate none. The selected surface storage also retains water from the remainder. The reference has four paved cells and no storage, giving fourteen runoff units. No delayed release is shown.',
  'Match the reference with and without surface storage. Check whether different maps can share a runoff volume. Explain why equal volume says little about peak flow.',
  (a,b,p)=>{
    const c=4*a,f=10-c,s=4*b,v=20-f-s;
    return instrument('Equal rain   ·   20 units',soil(p,0,c)+rain(16,p)+(b?rect(109,184,166,33,12,'#2586a2',T):'')+
      status('Paved cells',c,'Retained',s,p),'Runoff '+v+'   ·   reference 14',
      [['Paved',c],['Infiltrated',f],['Surface storage',s],['Runoff',v],['Difference from reference',v-14]]);
  },
  [water('Rain twenty minus infiltration six and storage four. Runoff?',10,'Subtract both retained amounts.'),runoffQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Two fictional basins receive '+4*n+' units each. A infiltrates '+n+' and stores '+h+'. B infiltrates '+2*n+' and stores '+h+'. All remaining rain runs off.'+(r?' Compare the volumes as well.':''),
      water('Runoff from A?',3*n-h,'Subtract infiltration and storage.'),water('Runoff from B?',2*n-h,'Use the second infiltration value.'),
      ...(r?[water('How much less runs off in B?',n,'Compare the two event volumes.')]:[]),runoffQ(i));
  });

 const poolQ=i=>Q(i,'Why does a transfer between vegetation and soil cancel in a combined budget?', 'The same amount leaves one included store and enters another.','All carbon disappears during transfer.','Soil is outside every possible boundary.','An internal transfer alters the distribution between stores, not their sum.');
 const transportQ=i=>Q(i,'Why can a more dilute flow still carry a greater total mass?', 'A larger water volume can outweigh the lower concentration.','Concentration alone always determines total mass.','Dilution destroys the transported material.','Multiply concentration by the corresponding water volume for each uniform interval.');
 const serviceQ=i=>Q(i,'Why keep separate wetland indicators?', 'Flood storage, habitat and access can respond differently.','One number captures every community value.','A high access score guarantees higher water retention.','A decision requires explicit priorities. Independent indicators keep tradeoffs visible.');
 const boundaryQ=i=>Q(i,'What does a loss from the land stores imply here?', 'Carbon moved across the land boundary and remains in another store.','The entire system lost the same amount.','Every soil transfer entered the atmosphere.','Track the receiving reservoir. A regional change and a whole-system change can differ.');
 const carbonView=(v,s,a,p)=>{
   const g=sky(p)+rect(26,190,331,87,4,'#67443a')+repeat(Math.min(8,Math.ceil(v/2)),j=>tree(51+40*j,191,.68+.12*(j%3)))+
     repeat(s,j=>disk([53+(j*31)%306,211+23*Math.floor(j/10)],6,A,K,1))+repeat(a,j=>disk([53+j*26,103],7,W,K,1))+
     arrow(308,145,0,43,T,3)+disk([308,150+p*29],5,W,K);
   return g;
 };
 lesson(31,'Carbon in two places','Separate redistribution between two carbon stocks from a loss across their combined boundary.',
  'Mark the carbon held in vegetation.|Look below at the soil store.|Follow one transfer across their boundary.|Which total should change after that?',
  make('Can vegetation carbon fall without changing combined land carbon?', 'Yes, carbon can enter another included land store.','No, every transfer leaves the landscape.','Only if soil contains no carbon.','Define the boundary before comparing changes.'),
  make('What records a transfer correctly?', 'Subtract at the source and add at the destination.','Add to both.','Subtract from both.','The two entries refer to the same carbon.'),
  [ctrl('To soil',2,4,6),ctrl('Start in soil',4,8)],seq,
  model+'A vegetation pool begins with sixteen carbon units. The selected amount moves into a soil pool with no other transfers. The tree icons indicate relative vegetation. Each gold dot represents one soil carbon unit. All units track carbon mass.',
  'Change the transfer at fixed initial soil stock. Compare both end stocks with their sum. Then change the initial soil stock.',
  (a,b,p)=>{
    const n=2+2*a,v=16-n,s=4+4*b+n;
    return instrument('Internal transfer   ·   '+n,carbonView(v,s,0,p)+status('Vegetation',v,'Soil',s,p),'Combined carbon   ·   '+(v+s),
      [['To soil',n],['Initial soil',4+4*b],['Vegetation',v],['Soil',s],['Combined',v+s]]);
  },
  [carbon('Vegetation twelve and soil eight exchange four internally. Combined carbon afterward?',20,'The transfer stays within the two stores.'),poolQ(2)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Vegetation starts at '+2*n+' and soil at '+n+'. Exactly '+h+' carbon units move from vegetation to soil.'+(r?' Then the soil loses '+h+' to a store outside land.':''),
      carbon('Soil after the internal transfer?',n+h,'Include the incoming transfer.'),carbon('Combined land carbon immediately after that internal transfer?',3*n,'The original combined amount remains.'),...(r?[carbon('Land total after the outside transfer?',3*n-h,'Subtract only the amount leaving land.')]:[]),poolQ(i));
  });
 lesson(32,'A load on the river','Compare an aggregate transport total with concentration in a synthetic watershed report.',
  'Two river records list a concentration.|Compare the water volume alongside it.|Follow the material carried downstream.|Which comparison tells the whole load?',
  make('Does a lower concentration guarantee less transported mass?', 'No, compare water volumes too.','Yes, concentration is the total mass.','Only if the river name changes.','A concentration is expressed per unit volume.'),
  make('How is the load in a uniform interval represented?', 'Water volume times mass per water unit','Water volume alone','The concentration added to elapsed time','The volume cancels the corresponding denominator.'),
  [ctrl('Volume',2,4,6),ctrl('Mass per volume',1,2)],seq,
  model+'A fictional river ledger reports a uniform amount of a nutrient per unit of water over a single interval. Each dot is one mass unit crossing the boundary. Ignore storage and chemical transformations during that interval.',
  'Find two reports with equal transported mass but different concentration. Compare the total and the concentration separately.',
  (a,b,p)=>{
    const n=2+2*a,c=1+b,total=n*c;
    const g=sky(p)+rect(26,190,331,12*n,4,'#2285a0')+repeat(total,j=>disk([45+((j%6)*48+20*p)%292,202+(j%2)*7+26*Math.floor(j/6)],6,A,K,1))+arrow(124,160,148,0,W);
    return instrument('Downstream transport',g+status('Water volume',n,'Per volume',c,p),'Mass carried   ·   '+total,
      [['Volume',n],['Mass per volume',c],['Mass carried',total]]);
  },
  [amount('Four water units carry two mass units per water unit. Total mass?',8,'Multiply the concentration by volume.'),transportQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('An aggregate ledger reports volume '+n+' at concentration '+h+' mass units per water unit.'+(r?' A separate interval has twice the volume and half the concentration.':''),
      amount('First transported mass?',n*h,'Match volume and concentration for that interval.'),...(r?[amount('Total across both intervals?',2*n*h,'Doubling volume and halving concentration preserves the second load.')]:[]),transportQ(i));
  });
 const plans=['Marsh','Mosaic','Path'];
 const planCtrl=ctrl('Plan',...plans);
 const planData=[[9,9,2],[7,7,7],[4,5,10]];
 const wetNote=model+'Three proposed wetland landscapes use invented comparable scores from zero to ten. Higher is better on each indicator. In storage, habitat, access order, Marsh scores 9, 9, 2. Mosaic scores 7, 7, 7. Path scores 4, 5, 10. ';
 const wetland=(a,p)=>{
   const [v,h,k]=planData[a];
   return sky(p)+path('M26 207 Q110 '+(216-v*9)+' 214 191 Q271 200 357 161 V276 H26 Z',B,2,'#217f90')+
     repeat(v,j=>seg([49+(32*j+10*p)%275,194+j%3*17],[67+(32*j+10*p)%275,194+j%3*17],'#8ddae0',2))+
     repeat(h,j=>tree(47+31*j,177+j%2*10,.73))+pipe([[79,274],[133,235],[263,224],[317,176]],'#b28558',k*2+1)+
     pipe([[79,274],[133,235],[263,224],[317,176]],A,2,'3 7');
 };
 lesson(33,'Three wetland benefits','Compare storage, habitat and public access without automatically ranking one above the others.',
  'Explore three plans for one wetland.|Trace each path to the water.|Compare habitat with flood storage.|Who might value these changes differently?',
  make('Can two plans each perform better on a different benefit?', 'Yes, the indicators can conflict.','No, the leading plan must lead on everything.','Only if a score is missing.','Restoration decisions can have multiple objectives.'),
  make('What helps expose tradeoffs?', 'Keep the separate indicators visible.','Report only the preferred option.','Assume the scores are exact natural laws.','Distinct scores show which outcomes a ranking might hide.'),
  [planCtrl,ctrl('Priority','Habitat','Access')],seq,
  wetNote+'The image is an illustration of a scenario. The scores summarize fictional benefits and the habitat indicator is a proxy, not a complete ecological survey.',
  'Compare plans on habitat and then on access. Look for a compromise and identify what separate views do not tell you about community preferences.',
  (a,b,p)=>{
    const [s,h,k]=planData[a];
    return instrument(plans[a]+'   ·   storage '+s,wetland(a,p)+status('Habitat',h,'Access',k,p)+pin([402,b?239:116],W),(b?'Access':'Habitat')+' priority   ·   '+(b?k:h),
      [['Plan',plans[a]],['Storage',s],['Habitat',h],['Access',k],['Priority',b?'Access':'Habitat'],['Priority score',b?k:h]]);
  },
  [score('Marsh habitat nine versus Path habitat five. Gap?',4,'Compare the same indicator across plans.'),serviceQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('In a separate point system, A earns '+2*n+' for storage and '+n+' for access. B earns '+n+' for storage and '+(2*n+h)+' for access.'+(r?' For one comparison, add the two indicators equally.':''),
      score('Storage advantage of A?',n,'Compare storage alone.'),...(r?[score('Total advantage of B with equal points?',h,'Subtract the two sums.')]:[]),
      Q(i,'Which leads on access alone?', 'B','A','Tied','Use just the access column.'),serviceQ(i));
  });
 lesson(34,'Where the carbon went','Trace a fictional land-cover change across vegetation, soil and atmosphere using nested boundaries.',
  'A land map records a change.|Follow the carbon leaving vegetation.|Some reaches a neighboring land store.|Which boundary reveals the remaining transfer?',
  make('Does a smaller vegetation stock specify the change in atmospheric carbon?', 'No, the other destinations matter.','Yes, every loss from vegetation reaches air.','Only if soil is present.','Some carbon can enter another land store.'),
  make('What distinguishes the whole model from its land budget?', 'The whole includes the atmosphere as well.','Land already contains every atmospheric exchange.','The whole ignores all sources.','Transfers within a larger boundary can cross a smaller one.'),
  [ctrl('Leaves vegetation',4,6,8),ctrl('Soil receives',1,3)],seq,
  model+'Initial stocks are sixteen in vegetation, four in soil and two in air. Carbon leaving vegetation enters either soil or air in this interval. Gold dots represent soil carbon and pale dots atmospheric carbon. Only vegetation and soil count as land. No other exchange is assumed.',
  'Hold vegetation loss constant and compare two destinations. Check the combined land and whole-model totals. Explain the different changes.',
  (a,b,p)=>{
    const n=4+2*a,q=1+2*b,v=16-n,s=4+q,t=2+n-q;
    return instrument('Vegetation '+v+'   ·   soil '+s,carbonView(v,s,t,p)+status('Land',v+s,'Air',t,p),'Whole model   ·   '+(v+s+t),
      [['Leaves vegetation',n],['To soil',q],['Vegetation',v],['Soil',s],['Land',v+s],['Air',t],['Total',v+s+t]]);
  },
  [carbon('Six leave vegetation. Two enter soil and all the rest enters air. How much crosses out of land?',4,'Only four of the six cross the outer land boundary.'),boundaryQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Land begins with '+5*n+' carbon units including '+3*n+' in vegetation. Vegetation releases '+(n+h)+'. Soil receives '+h+' and air receives the rest.'+(r?' Air initially contains '+h+'. No other store exchanges carbon.':''),
      carbon('Increase in air?',n,'Subtract the soil transfer from the released carbon.'),carbon('End land stock?',4*n,'Remove the air transfer from the initial land total.'),
      ...(r?[carbon('Land and air together at the end?',5*n+h,'Include the initial atmospheric store. The total is conserved.')]:[]),boundaryQ(i));
  });

 const energyQ=i=>Q(i,'What does a positive net energy flux into the whole system mean?', 'Stored energy increases over the interval.','The surface temperature must rise by the same number of degrees.','Every region must warm equally.','Energy accumulation and temperature are different quantities. Distribution and heat capacity matter.');
 const greenhouseQ=i=>Q(i,'Why distinguish the surface from the whole planet in this ledger?', 'Downward atmospheric radiation is an internal transfer for the whole system.','Every absorbed photon leaves the system immediately.','The atmosphere can only reflect visible light.','Atmospheric absorption and infrared emission change exchanges within the system and the energy escaping to space.');
 const climateQ=i=>Q(i,'What can a short downward segment establish by itself?', 'Only that this particular segment declined.','The long record must also decline.','It proves the reason for the change.','Short fluctuations can run opposite to a longer tendency. Causal attribution needs additional evidence.');
 const trendQ=i=>Q(i,'Why compare equal-length periods using the same reference?', 'It makes differences more interpretable.','It ensures all natural variability disappears.','It proves a cause from one pair of means.','Comparable summaries reduce some confounding. They still cannot determine a cause alone.');
 const atmosphere=p=>sky(p,false)+rect(26,159,331,120,2,'#1f526b')+path('M26 259 Q182 174 357 259 V279 H26 Z',T,2,'#377261')+
    seg([27,133],[356,133],B,2,'7 4');
 lesson(41,'At the top of the atmosphere','Balance absorbed sunlight against outgoing thermal radiation at one whole-system boundary.',
  'Start with sunlight reaching a planet.|Follow the share returning immediately.|Track the outgoing thermal energy too.|Is the system accumulating energy?',
  make('Should reflected sunlight count as absorbed energy?', 'No, it leaves without being absorbed.','Yes, every incoming ray stays.','Only if the surface is bright.','Reflected shortwave energy crosses back out of the boundary.'),
  make('How should the whole planet’s balance be counted?', 'Include all incoming and outgoing radiation at the outer boundary.','Add all transfers within the atmosphere as new energy.','Ignore outgoing thermal radiation.','Only exchanges crossing the chosen boundary change the total for the whole system.'),
  [ctrl('Reflected',2,3,4),ctrl('Thermal out',6,8)],seq,
  'Fictional planet. Ten flux units of sunlight enter. Remove the reflected share and outgoing thermal radiation. Positive means net energy gain. The dashed line marks the upper boundary. Arrows are illustrative. All fluxes are averaged over the same area and interval.',
  'Find a balanced setting, then one with a gain and one with a loss. Compare absorbed sunlight with outgoing thermal radiation.',
  (a,b,p)=>{
    const r=2+a,k=6+2*b;
    const g=atmosphere(p)+disk([73,103],19,A,W)+arrow(101,118,72,91,A)+arrow(173,209,34,-122,A,r)+arrow(285,226,0,-134,P,k)+disk([101+72*p,118+91*p],5,W,K);
    return instrument('Incoming sunlight   ·   10',g+status('Reflected',r,'Thermal out',k,p),'Net inward   ·   '+(10-r-k),
      [['Incoming',10],['Reflected',r],['Absorbed',10-r],['Outgoing thermal',k],['Net inward',10-r-k]]);
  },
  [flux('Ten in, three reflected and six thermal out. Net inward flux?',1,'Seven absorbed minus six thermal out.'),energyQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('At the outer boundary, incoming sunlight is '+(3*n+h)+', reflected sunlight '+h+' and outgoing thermal flux '+2*n+'.'+(r?' A second interval has '+2*n+' more thermal flux outward, with unchanged sunlight.':''),
      flux('Initial net inward flux?',n,'Subtract both outgoing terms.'),...(r?[flux('Later net inward flux?',-n,'The extra outgoing term reduces the net.')]:[]),energyQ(i));
  });
 lesson(42,'A radiating layer','Distinguish incoming solar energy from infrared exchanges inside a one-layer illustration.',
  'Imagine one layer above the ground.|Trace infrared energy leaving the surface.|Follow radiation emitted by the layer.|Which arrows cross the outer boundary?',
  make('Can a radiating atmosphere emit toward the surface?', 'Yes, as well as toward space.','No, only the ground can radiate.','No, infrared radiation always travels upward.','A layer can absorb and emit thermal radiation in multiple directions.'),
  make('Which term reaches space from the surface directly?', 'The part passing through the layer','Every internal downward emission','Every absorbed part twice','Distinguish direct escape from atmospheric emission.'),
  [ctrl('Absorbed IR',0,4,8),ctrl('Surface IR',8,12)],seq,
  'Fictional thermal ledger. IR means infrared. Hold surface emission fixed for a comparison. One layer absorbs the chosen amount and emits that amount equally upward and downward, with no storage in the layer. The rest passes directly through. This illustration excludes sunlight and later temperature adjustment. It cannot predict equilibrium temperatures.',
  'Compare emitted energy toward the ground with total infrared reaching space. Hold surface emission fixed and change absorption. Track each path only once.',
  (a,b,p)=>{
    const u=4*a,v=8+4*b;
    const g=atmosphere(p)+rect(41,158,302,21,4,'#a991d675')+
     (u?arrow(182,215,0,-48,A)+arrow(182,163,0,-74,V)+arrow(232,171,0,44,P):'')+
     (v>u?arrow(105,219,0,-114,T):'')+disk([182,215-(u?48:0)*p],4,W,K);
    return instrument('One infrared layer',g+status('Surface IR',v,'Absorbed',u,p),'To space '+(v-u/2)+'   ·   downward '+u/2,
      [['Surface emission',v],['Layer absorption',u],['Direct to space',v-u],['Layer up',u/2],['Layer down',u/2],['Total to space',v-u/2]]);
  },
  [flux('Surface emits eight. Four pass directly out. The layer emits two upward and two downward. Total to space?',6,'Add direct escape and upward layer emission.'),greenhouseQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A model surface emits '+(2*n+h)+' thermal units. The layer absorbs '+2*n+' and emits half that amount upward and half downward. The rest passes through directly.'+(r?' The same surface emission is also considered with no absorbing layer.':''),
      flux('Upward layer emission?',n,'Split the absorbed energy equally.'),flux('Total reaching space with the layer?',n+h,'Add direct and upward layer radiation.'),
      ...(r?[flux('Additional amount reaching space without the layer?',n,'Compare to complete direct escape.')]:[]),greenhouseQ(i));
  });
 const trendLine=(xs,p,start,end,blocks=false)=>{
    const pt=j=>[42+302*j/(xs.length-1),218-11*xs[j]],u=pt(start),v=pt(end);
    const averages=blocks?repeat(2,j=>{const y=218-11*mean(xs.slice(j*3,3*j+3));return seg([pt(j*3)[0],y],[pt(3*j+2)[0],y],A,4)+pin([pt(j*3)[0]+p*120.8,y],W);}):'';
    return rect(31,79,325,189,9,K,D)+seg([39,218],[346,218],B,2,'6 5')+
      pipe(xs.map((x,j)=>pt(j)),T,3)+repeat(xs.length,j=>disk(pt(j),5,W,K,1))+
      (blocks?averages:seg(u,v,A,3,'5 5')+pin([u[0]+(v[0]-u[0])*p,u[1]+(v[1]-u[1])*p],A))+label(187,291,'Earlier to later',B,18);
 };
 const climateNote='Synthetic temperature departures in tenths of a degree from a fixed reference. Each point summarizes one equal period. A positive value is above the reference. Read horizontal order from left to right. ';
 const series=[[0,3,1,5,4,7,6,8,5],[3,1,4,0,2,-2,-1,-3,0],[1,3,-1,4,0,2,1,4,1]];
 lesson(43,'Which time window?','Compare a short reversal with a longer record without assigning a cause.',
  'Read a series of temperature departures.|Zoom in on its last segment.|Now compare the full record.|Do both comparisons point the same way?',
  make('Can a short fall occur within a longer rise?', 'Yes, short fluctuations can oppose a longer change.','No, every period must rise.','Only if the thermometer units change.','Short spans need context.'),
  make('Why specify a time window?', 'Endpoints and the variation between them both matter.','Every pair of endpoints proves a climate mechanism.','Only the latest reading matters.','A well-supported trend needs many observations and suitable analysis.'),
  [ctrl('Series','A','B','C'),ctrl('Window','Last pair','Full')],seq,
  climateNote+'The gold segment joins the two selected endpoints. The signed difference compares the last and first selected readings. It is not a fitted trend. The nine points are instructional examples, not measured climate data.',
  'Compare the last pair with the full endpoint difference in each series. Find a short drop within a longer net rise. Inspect the intermediate points too.',
  (a,b,p)=>{
    const xs=series[a],start=b?0:7,d=xs[8]-xs[start];
    return instrument('Series '+'ABC'[a]+'   ·   '+(b?'full':'last pair'),trendLine(xs,p,start,8)+status('First selected',xs[start],'Last',xs[8],p),'Change   ·   '+d+' tenths',
      [['Series','ABC'[a]],['All periods',list(xs)],['Window',b?'Full':'Last pair'],['Start',xs[start]],['End',xs[8]],['Change',d]]);
  },
  [count('Series A moves from eight to five in its last pair. Signed change?',-3,'tenths','Five minus eight.'),climateQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A fictional temperature index begins at '+n+', reaches '+(2*n+h)+' just before the last period and ends at '+2*n+'.'+(r?' Compare the final pair as well.':''),
      index('Overall endpoint change?',n,'Last minus first.'),...(r?[index('Final pair change?',-h,'Subtract the next-to-last value from the last.')]:[]),climateQ(i));
  });
 const periodData=[[1,4,1,6,8,4],[-2,0,2,5,2,2],[5,7,3,0,1,2]];
 const mean=xs=>sum(xs)/xs.length;
 lesson(44,'A longer comparison','Evaluate two period means and a short change in the same record.',
  'Compare two groups of equal length.|Find the mean of each group.|Check what happened at the end.|Which claim fits the full evidence?',
  make('Can the final pair and the period means point in different directions?', 'Yes, the last two readings can differ from their wider context.','Never, both must agree.','Only when the periods overlap.','A short comparison and two averages summarize different parts of a record.'),
  make('What would be an appropriate conclusion?', 'Report the comparisons and their limits.','Name a unique cause from the means.','Ignore every observation except the last.','Describe the evidence before deciding what further analysis is needed.'),
  [ctrl('Series','D','E','F'),ctrl('Compare','Last pair','Period means')],seq,
  climateNote+'Use the mean of the first three and the mean of the last three for the period comparison. The horizontal gold lines show the two means. In the last-pair view the gold segment joins the last two readings. These short fictional records support comparisons, not causal or statistical significance claims.',
  'In D, compare the final pair with the two three-period means. Then check the other series. Identify one flat ending and one decline in the means.',
  (a,b,p)=>{
    const xs=periodData[a],u=b?mean(xs.slice(0,3)):xs[4],v=b?mean(xs.slice(3)):xs[5];
    return instrument('Series '+'DEF'[a]+'   ·   '+(b?'means':'last pair'),trendLine(xs,p,b?0:4,5,b===1)+status('Earlier',u,'Later',v,p),'Later minus earlier   ·   '+(v-u),
      [['Series','DEF'[a]],['All periods',list(xs)],['Compare',b?'Means':'Last pair'],['Earlier',u],['Later',v],['Change',v-u]]);
  },
  [count('Earlier mean two and later mean six. Later minus earlier?',4,'tenths','Subtract the earlier mean from the later mean.'),trendQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Two equal three-period blocks have index sums '+3*n+' and '+6*n+'. The very last step in the second block falls by '+h+'.'+(r?' Report both means separately.':''),
      ...(r?[index('Earlier mean?',n,'Divide the first sum by three.'),index('Later mean?',2*n,'Divide the second sum by three.')]:[]),
      index('Change in means?',n,'Subtract the earlier mean from the later mean.'),
      Q(i,'Which claim fits?', 'The block mean rose despite a final drop.','Both measures fell.','The final drop proves a particular cause.','The comparison depends on which observations are being summarized.'),trendQ(i));
  });

 const footprintQ=i=>Q(i,'What must stay comparable when ranking two footprints?', 'The service provided and the included stages','Only the color of the chart','Only the direct operating burden','A common functional unit and boundary help avoid shifting burdens outside the comparison.');
 const exposureQ=i=>Q(i,'Why can a regional mean hide important differences?', 'Groups can have very different modeled burdens.','Every group must equal the regional mean.','A regional score establishes individual health effects.','Population weighting summarizes the region. Distribution and context still matter.');
 const justiceQ=i=>Q(i,'What else belongs in a fair review of these options?', 'Participation by affected groups and evidence about how benefits and burdens are shared','Only the smallest region-wide sum','A decision based solely on the largest group','A distributional check and meaningful participation address questions a single score cannot settle.');
 const burdenQ=i=>Q(i,'What can these group averages establish about individuals?', 'They cannot determine each person’s experience.','Every person must equal the group average.','Any observed difference proves a single cause.','A group-level summary can flag unequal burdens without identifying every individual outcome or cause.');
 const bars=(n,m,p,c=1)=>{
   const height=h=>h*c*p;
   return seg([39,250],[350,250],B,3)+repeat(2,j=>rect(72+152*j,249-height(j?m:n),82,height(j?m:n),7,j?A:T)+label(113+j*152,280,j?'B':'A',B,20));
 };
 const plansAB=[[3,9,1],[7,2,2]];
 lesson(51,'Where the boundary ends','Compare the same service at the site and across a wider resource footprint.',
  'Two plans provide the same service.|Compare what happens at each site.|Open the boundary to include suppliers.|Which ranking survives the wider view?',
  make('Can a low site footprint hide a larger upstream burden?', 'Yes, impacts can occur outside the site.','No, every burden happens on site.','Only when both supply chains are identical.','An omitted stage can change the comparison.'),
  make('Why use the same service amount?', 'To compare like with like.','To force the rankings to match.','To ignore upstream demand.','Different amounts of service need a common functional unit.'),
  [ctrl('Boundary','Site','Add upstream','Add end stage'),ctrl('Service units',1,2)],seq,
  model+'Each plan delivers the same service. Per service unit, direct, upstream and end-stage resource burdens are 3, 9 and 1 for A and 7, 2 and 2 for B. Add stages cumulatively. Lower is preferred for this indicator only. Assume proportional scaling.',
  'Compare the winner at the site with the winner after including upstream activity. Include the end stage. Check what changes if both service amounts double.',
  (a,b,p)=>{
    const v=plansAB.map(xs=>sum(xs.slice(0,a+1))*(b+1)),best=v[0]<v[1]?'A':'B';
    return instrument(['Site only','Site and suppliers','Three stages'][a],bars(...v,p,6)+status('A burden',v[0],'B burden',v[1],p),'Service units '+(1+b)+'   ·   lower burden '+best,
      [['Stages',a+1],['Service units',b+1],['A burden',v[0]],['B burden',v[1]],['Lower burden',best]]);
  },
  [score('For A, site burden three and upstream nine. Combined burden?',12,'Add the two included stages.'),footprintQ(0)],
  (i,r)=>{
    const n=3*i+4,h=i%3+2;
    return work('Equal service. A uses '+n+' points on site and '+3*h+' upstream. B uses '+(n+h)+' on site and '+h+' upstream.'+(r?' Add a final stage of '+h+' for A and '+3*h+' for B.':''),
      score('A through upstream?',n+3*h,'Sum the direct and upstream points.'),score('B through upstream?',n+2*h,'Use the same boundary for B.'),
      ...(r?[score('B including the final stage?',n+5*h,'Add the final stage once.')]:[]),
      Q(i,r?'Lower full burden including the final stage?':'Lower burden including site and upstream?',r?'A':'B',r?'B':'A','Tied','First compare at the common boundary. A different boundary can reverse the result.'),footprintQ(i));
  });
 const groups=(index,pop,p)=>{
   return repeat(2,j=>{
     const x=44+j*154,n=pop[j],h=index[j];
     return rect(x,90,133,139,11,'#102b3b',D)+repeat(n,k=>disk([x+26+k%4*27,119+Math.floor(k/4)*42],9,j?A:T,K,1))+
       tick(x+17,202,98,h*p/12,j?A:T)+label(x+66,260,(j?'B':'A')+'   ·   '+n,B,21);
   });
 };
 const burdenNote='Fictional groups A and B have synthetic exposure indices. A larger number represents greater modeled burden. These numbers are for comparison only. No health or causal conclusions follow from the scores. Regional mean equals the sum of each group index times its count divided by total count. ';
 lesson(52,'The weighted average','Use group sizes when aggregating fictional exposure indicators and keep subgroup differences visible.',
  'A map can hide unequal experiences.|Read the indicators for both groups.|Change how many people each represents.|Does the regional mean tell everything?',
  make('Can a small group have an index far above the regional mean?', 'Yes, its weight in the mean can be small.','No, all averages agree.','Only when its score is missing.','A mean does not report the distribution.'),
  make('How should unequal counts affect a population mean?', 'Weight each group by its count.','Always weight both groups equally.','Drop the smaller group.','Each person receives the same weight in this summary.'),
  [ctrl('A count',2,4,6),ctrl('B index',6,10)],seq,
  burdenNote+'Eight people are represented. A has index two. The dots show group sizes. The lines show the group indices on a common scale.',
  'Compare regional means for different group sizes while leaving both index values unchanged. Identify the higher-burden group and its share.',
  (a,b,p)=>{
    const n=2+2*a,m=8-n,k=6+4*b,v=(2*n+m*k)/8;
    return instrument('A index 2   ·   B index '+k,groups([2,k],[n,m],p)+status('Regional',v,'Index gap',k-2,p),'Dots represent people   ·   total 8',
      [['A count',n],['B count',m],['A index',2],['B index',k],['Regional mean',v],['Gap',k-2]]);
  },
  [index('Six people at index two, two at index ten. Regional mean?',4,'Thirty-two total index units divided by eight.'),exposureQ(1)],
  (i,r)=>{
    const n=2*i+3,h=i%2+2;
    return work('A has three people at index '+n+'. B has one person at index '+(n+4*h)+'.'+(r?' Compare the higher group with the weighted mean.':''),
      index('Mean across all four?',n+h,'Sum all four scores and divide by four.'),...(r?[index('B above the mean?',3*h,'Subtract the population-weighted mean from the B index.')]:[]),exposureQ(i));
  });
 const shifts=[[4,12],[6,6],[3,11]];
 lesson(53,'Who shares the benefit?','Identify a falling regional average that conceals a rising subgroup burden.',
  'Start with two neighboring communities.|Read their shared starting point.|Compare the changes after each proposal.|Whose experience does the average miss?',
  make('Can a lower regional mean accompany an increase for one group?', 'Yes, a larger reduction elsewhere can offset it.','No, each group must improve.','Only when the reference is missing.','Opposing changes can cancel in a regional mean.'),
  make('Whose input matters when assessing distribution?', 'People affected by either benefits or burdens','Only those with the lowest modeled index','Only those in the largest group','Interpreting a map requires participation and local evidence.'),
  [ctrl('Proposal','River','Hill','Grove'),ctrl('View','Before','After')],seq,
  burdenNote+'Six people are represented by A and two by B. Both groups start at index eight. Compare the same groups before and after each fictional proposal. A lower burden index is preferred.',
  'Identify a proposal with a lower mean but higher B index. Find another that reduces both groups. Explain why deciding among plans still needs community input.',
  (a,b,p)=>{
    const xs=b?shifts[a]:[8,8],m=(3*xs[0]+xs[1])/4;
    return instrument(['River','Hill','Grove'][a]+'   ·   '+(b?'after':'before'),groups(xs,[6,2],p)+status('A index',xs[0],'B index',xs[1],p),'Regional mean   ·   '+m,
      [['Proposal',['River','Hill','Grove'][a]],['View',b?'After':'Before'],['A index',xs[0]],['B index',xs[1]],['Regional mean',m],['Change for B',xs[1]-8]]);
  },
  [index('B starts at eight and ends at twelve. Signed change for B?',4,'The subgroup burden increased by four.'),justiceQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Two equally sized groups start at burden '+4*n+' each. Afterward A is at '+n+' and B is at '+5*n+'.'+(r?' A revised proposal lowers both final scores by '+h+'.':''),
      index('First proposal mean?',3*n,'The groups have equal size.'),index('Change for B under the first proposal?',n,'Compare B with its own baseline.'),...(r?[index('Revised regional mean?',3*n-h,'A common reduction shifts the mean by the same amount.')]:[]),justiceQ(i));
  });
 const regions=[[4,4],[2,10],[3,7]];
 lesson(54,'Same mean, different map','Compare populations with the same weighted average and identify which group a summary conceals.',
  'Each region posts one headline value.|Open the group records underneath.|Compare the highest burdens between regions.|What might a headline leave out?',
  make('Do equal means imply equal distributions?', 'No, different distributions can share a mean.','Yes, the average determines every observation.','Only when the group labels match.','Check the parts behind a summary.'),
  make('What comparison belongs beside the average?', 'Group values, counts and the size of their gap','Only the smallest group value','An unsupported medical conclusion','A gap can identify a concern for further review.'),
  [ctrl('Region','North','East','South'),ctrl('View','Regional','Groups')],seq,
  burdenNote+'Each region represents six people in A and two in B. The regional display deliberately hides group detail until you choose Groups. Compare the separate profiles rather than ranking communities by a single score.',
  'Read the regional mean for every region, then inspect the groups. Find the largest gap. State why group means still do not describe every individual.',
  (a,b,p)=>{
    const [x,y]=regions[a],m=(3*x+y)/4;
    return instrument(['North','East','South'][a]+'   ·   '+(b?'groups':'regional'),(b?groups([x,y],[6,2],p):sky(p)+repeat(8,j=>disk([57+38*j,224],11,T,K)))+
      status('Mean',m,b?'Gap':'People',b?y-x:8,p),b?'A '+x+'   ·   B '+y:'Open groups to compare',
      [['Region',['North','East','South'][a]],['Regional mean',m],...(b?[['A count',6],['B count',2],['A index',x],['B index',y],['Gap',y-x]]:[['Group detail','Hidden']])]);
  },
  [index('B has index ten and A has two. Absolute gap?',8,'Ten minus two.'),burdenQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('Region X has three people in A at index '+n+' and one in B at '+5*n+'. Region Y has four people all at '+2*n+'.'+(r?' A later revision subtracts '+h+' from the B score in X alone.':''),
      index('Initial mean in X?',2*n,'Sum all four initial scores and divide by four.'),index('Initial gap inside X?',4*n,'Compare B and A.'),...(r?[index('Revised mean in X?',2*n-h/4,'Only one of four scores changed.')]:[]),
      Q(i,'Which region initially has more variation between the listed scores?', 'X','Y','Equal variation','Y has identical scores. X has the same mean but a wider spread.'),burdenQ(i));
  });

 const scenarioQ=i=>Q(i,'What is a scenario comparison useful for?', 'Testing how a conclusion changes under stated assumptions','Giving the exact probability of every future without data','Guaranteeing the preferred option always works','Conditional scenarios describe possibilities. Probabilities would require additional evidence.');
 const weightQ=i=>Q(i,'What does changing a decision weight represent?', 'A change in how strongly an outcome is valued.','A new physical measurement of the wetland.','Proof of one universally correct ranking.','Weights encode priorities. Keep them separate from the measured or assumed indicators.');
 const adaptiveQ=i=>Q(i,'Why define a review trigger before reading the next report?', 'It makes a decision rule explicit and easier to evaluate.','It guarantees the plan will succeed.','It eliminates the need to check measurement quality.','Adaptive decisions link observations to a stated response and allow assumptions to be revisited.');
 const robustQ=i=>Q(i,'What would justify calling a ranking robust here?', 'It stays the same across the stated set of comparisons.','It wins in the first column only.','The weights have no effect on any possible ranking.','A robust result is conditional on tested scenarios, criteria and decision rules. Other assumptions may still change it.');
 const scenarios=['Base','Stress'];
 const priorities=['Storage','Equal','Access'];
 const weights=[[3,1,1],[1,1,1],[1,1,4]];
 const stress=[4,5,3];
 const weighted=(xs,w)=>sum(xs.map((x,j)=>x*w[j]));
 const scenarioNote=wetNote+'A stress scenario revises storage scores alone to 4, 5 and 3 respectively. These are conditional alternatives with no assigned probabilities. ';
 const weighting='Use weighted points by multiplying each indicator by its weight and adding the products. Storage priority weights are 3, 1, 1. Equal uses 1, 1, 1. Access priority uses 1, 1, 4. Compare points only within a common weighting. ';
 const weightCtrl=ctrl('Priority',...priorities);
 const scenarioCtrl=ctrl('Scenario',...scenarios);
 lesson(61,'Two possible futures','Distinguish a modeled scenario from a forecast and check an option against both.',
  'Return to the three wetland plans.|A second scenario changes water storage.|Keep habitat and access scores fixed.|Which plans still meet the target?',
  make('Does a stress case predict the most likely future?', 'No, it is a specified alternative.','Yes, its label gives a probability.','Only if all scores decline equally.','A stress case tests sensitivity to assumptions.'),
  make('Why hold the other scores fixed?', 'Isolate the effect of the changed storage assumptions.','Prove all indicators are independent in reality.','Guarantee one plan wins.','A controlled change is easier to interpret.'),
  [planCtrl,scenarioCtrl],[[0,0],[0,1],[1,1],[2,1]],
  scenarioNote+'For this screening rule the storage requirement is at least five points. The illustration identifies the plan, while the table and bar report performance.',
  'Check each plan under both futures. Identify any that always meet the storage requirement. Explain why this does not assign a probability of success.',
  (a,b,p)=>{
    const [v,h,k]=planData[a],s=b?stress[a]:v;
    return instrument(plans[a]+'   ·   '+scenarios[b],wetland(a,p)+status('Storage',s,'Meets five',bool(s>=5),p)+tick(46,261,279,s/10,W),
      'Habitat '+h+'   ·   access '+k,[['Plan',plans[a]],['Scenario',scenarios[b]],['Storage',s],['Habitat',h],['Access',k],['Storage met',bool(s>=5)]]);
  },
  [score('Marsh storage decreases from nine to four. How many points are lost?',5,'Subtract the stress score from the base score.'),scenarioQ(2)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A separate wetland scale gives base storage '+(2*n+h)+' and stress storage '+(n+h)+'. The target is '+(r?n+2*h:n)+' points or more.',
      score('Storage loss?',n,'Compare the two storage scores.'),...(r?[score('Stress shortfall?',h,'Subtract the stress value from the higher target.')]:[]),
      Q(i,'Does the plan meet the target under both scenarios?',r?'No':'Yes',r?'Yes':'No','A probability is required to check both.','Compare each scenario with the same inclusive threshold.'),scenarioQ(i));
  });
 lesson(62,'A change of priorities','Calculate weighted plan scores and distinguish preference changes from new evidence.',
  'Use the same three wetland indicators.|Give extra weight to water storage.|Then emphasize access to the wetland.|Which priority changes the ranking?',
  make('Can an unchanged plan receive a different weighted score?', 'Yes, its priorities may change.','No, weights cannot affect a score.','Only if its physical measurements change.','A score depends on both performance and chosen priorities.'),
  make('What makes weighted totals comparable across plans?', 'Use the same scales and weights within each ranking.','Pick a different favorite weight for each plan.','Mix burdens and benefits without checking direction.','All three indicators here are benefit scores with higher values preferred.'),
  [planCtrl,weightCtrl],[[0,0],[1,1],[2,2],[0,2]],
  wetNote+weighting+'The three bars show contributions in storage, habitat and access order.',
  'Compare Marsh with Path under each priority. Find which plan leads under equal weights. State which scores changed and which raw indicators stayed fixed.',
  (a,b,p)=>{
    const xs=planData[a],w=weights[b],ys=xs.map((x,j)=>x*w[j]);
    const g=repeat(3,j=>label(62,110+65*j,['S','H','A'][j],B,22)+rect(87,87+65*j,6*ys[j],26,5,[T,A,V][j])+label(87+6*ys[j]+20,109+65*j,ys[j],W,18));
    return instrument(plans[a]+'   ·   '+priorities[b],g+status('Weights',list(w),'Total',sum(ys),p),'Storage   ·   habitat   ·   access',
      [['Plan',plans[a]],['Priority',priorities[b]],['Indicators',list(xs)],['Weights',list(w)],['Contributions',list(ys)],['Total',sum(ys)]]);
  },
  [score('Storage nine, habitat nine, access two. With weights three, one and one, what total?',38,'Twenty-seven plus nine plus two.'),weightQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A separate plan has scores '+n+', '+h+' and '+2*n+' in storage, habitat and access order. Start with equal unit weights.'+(r?' Then triple the storage weight alone.':''),
      score('Equal-weight total?',3*n+h,'Add the three scores once.'),...(r?[score('Reweighted total?',5*n+h,'Two extra copies of the storage score are added.')]:[]),weightQ(i));
  });
 const histories=[[8,5,4],[7,5,6],[5,null,4]];
 lesson(63,'When to review a plan','Apply a transparent review rule to changing observations while distinguishing missing data from a threshold crossing.',
  'A wetland plan has a checkpoint.|Read the latest two reports.|Compare them with the review threshold.|What if a report is missing?',
  make('Should a missing observation count as a zero score?', 'No, request an evidence check.','Yes, missing always means failure.','Yes, if it improves the ranking.','Unknown and measured zero describe different evidence.'),
  make('What is the purpose of this review rule?', 'Link observations to a stated decision point.','Predict a guaranteed recovery.','Ignore changes once a plan is chosen.','Adaptive review uses feedback while acknowledging uncertainty.'),
  [ctrl('History','A','B','C'),ctrl('Threshold',5,6)],seq,
  model+'The last two storage reports control the decision. If either is missing, check the evidence. If both are strictly below the threshold, open a plan review. Otherwise keep observing. A dash is missing. No real intervention is specified.',
  'Apply both thresholds to record A. Compare B and C. Check how strict inequality differs from including a score equal to the threshold.',
  (a,b,p)=>{
    const xs=histories[a],t=5+b,v=xs.slice(-2),decision=v.includes(null)?'Check data':v.every(n=>n<t)?'Review':'Observe';
    const g=repeat(3,j=>{const n=xs[j];return n===null?label(186,185,'–',B,28):rect(63+j*97,251-19*n,50,n*19,5,j?T:D)+label(88+j*97,277,n,B,21);})+seg([35,251-19*t],[341,251-19*t],A,3,'6 5');
    return instrument('History '+'ABC'[a],g+status('Threshold',t,'Decision',decision,p),'Review if both strictly below',
      [['History','ABC'[a]],['Storage records',list(xs.map(x=>x??'Missing'))],['Threshold',t],['Decision',decision]]);
  },
  [Q(1,'Last two scores five and four, threshold five. Both must be strictly below. What now?', 'Keep observing.','Open a review.','Treat five as missing.','Five is equal to the threshold.'),adaptiveQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A review requires both latest reports strictly below '+2*n+'. Their values are '+n+' and '+(r?2*n:2*n-h)+'.',
      score('First report gap below threshold?',n,'Subtract the reading from the threshold.'),...(r?[score('Second report gap?',0,'The reading is exactly at the boundary.')]:[]),
      Q(i,'Open a review?',r?'No':'Yes',r?'Yes':'No','Both records are missing.','Use strict inequality for both recorded values.'),adaptiveQ(i));
  });
 const ranking=(b,c)=>planData.map(([s,h,a],j)=>weighted([c?stress[j]:s,h,a],weights[b]));
 lesson(64,'A ranking that can move','Rank three proposed wetlands under different priorities and repeat the comparison under uncertainty.',
  'Three plans compete for one decision.|Compare their scores under common weights.|Switch to a second storage scenario.|Which conclusion survives both comparisons?',
  make('Can the leader change even if priorities stay fixed?', 'Yes, performance assumptions can change instead.','No, the first ranking must persist.','Only when no scores are provided.','Separate uncertainty in outcomes from differences in priorities.'),
  make('Why compare all options in each scenario?', 'To test whether their ordering is sensitive.','To guarantee an objective winner for every group.','To ignore the smaller scores.','A sensitivity check should apply the same rule to every option.'),
  [planCtrl,weightCtrl,scenarioCtrl],[[0,0,0],[0,0,1],[1,1,0],[2,2,1]],
  scenarioNote+weighting+'The bars show Marsh, Mosaic and Path scores in that order. The white marker identifies the selected plan. Highest points lead.',
  'Compare leaders in the two futures under storage priority. Repeat under equal and access priorities. Inspect the margins between the top two plans before describing how robust a ranking is.',
  (a,b,c,p)=>{
    const xs=ranking(b,c),top=Math.max(...xs),j=xs.indexOf(top),g=repeat(3,k=>label(85,110+k*66,plans[k],W,19)+rect(133,91+k*66,xs[k]*3.6,24,5,[T,A,V][k])+
      label(155+xs[k]*3.6,111+k*66,xs[k],W,19))+pin([34,102+a*66],W);
    return instrument(priorities[b]+'   ·   '+scenarios[c],g+status('Selected',plans[a],'Leader',plans[j],p),plans[a]+'   ·   gap to lead '+(top-xs[a]),
      [['Plan',plans[a]],['Priority',priorities[b]],['Scenario',scenarios[c]],['Marsh',xs[0]],['Mosaic',xs[1]],['Path',xs[2]],['Leader',plans[j]],['Gap to lead',top-xs[a]]]);
  },
  [score('At storage priority Marsh leads Mosaic thirty-eight to thirty-five on the base grid. Lead?',3,'Compare the totals within one ranking.'),robustQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A separate comparison scores storage twice plus access once. A has storage '+2*n+' and access '+h+'. B has storage '+n+' and access '+(n+h)+'. A stress case reduces only A storage by '+(r?n:n/4)+'.',
      score('Base points for A?',4*n+h,'Apply the double weight to storage.'),score('Base points for B?',3*n+h,'Apply the same weights.'),
      ...(r?[score('Stress points for A?',2*n+h,'Reduce storage before weighting.')]:[]),
      Q(i,'Does the same option lead in both cases?',r?'No, B overtakes A.':'Yes, A leads both.',r?'Yes, A leads both.':'No, B overtakes A.','No, A overtakes B.','Compare the two plans at each stage with the same weights.'),robustQ(i));
  });
})(typeof window==='undefined'?globalThis:window);
