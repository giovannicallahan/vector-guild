/* Computer Vision · U07-P04. Authored imaginary image examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A camera records a rocky shoreline.|Each little square stores one measurement.|Move the cursor through the picture.|Which address identifies the bright spot?',
  12:'One pixel holds three channel readings.|Separate the red, green and blue signals.|A single channel starts to fade.|How does the recorded color change?',
  13:'A row of beacons flashes offshore.|The camera keeps only alternate samples.|Shift the starting point by one.|What pattern does each view retain?',
  14:'A lone beacon marks the landing site.|A smaller map needs fewer pixels.|Try sampling and averaging the same block.|Will the marker still be visible?',
  21:'A bright speck interrupts a dark patch.|A filter gathers its neighboring readings.|Watch how the center value changes.|What detail might smoothing remove?',
  22:'A cliff divides light and shadow.|Slide a probe across the boundary.|Compare the brightness on opposite sides.|Where does the response change sign?',
  23:'An asymmetric filter crosses three samples.|One convention flips the weights first.|Another keeps their displayed order.|How does that change the answer?',
  24:'A sharp ridge turns across the image.|Keep the detector facing one direction.|Then rotate the detector as well.|Which response follows the new boundary?',
  31:'A feature detector scans the coast.|Each position supplies a local response.|Arrange those responses in spatial order.|Where is the strongest rising edge?',
  32:'A bright response lies among weaker ones.|A pooling window combines nearby values.|Move that bright response across the window.|Which information survives the reduction?',
  33:'A landmark appears in mirrored terrain.|The image moves into another view.|Its annotation must follow the same change.|Which coordinates now describe the landmark?',
  34:'A beacon points toward the harbor.|The camera can reflect the picture.|One task asks about its direction.|When would a copied label become wrong?',
  41:'A rectangle marks a bright crater.|Slide one edge across the image.|Compare its position with the reference.|How much area does the box cover?',
  42:'Two outlines describe the same crater.|Follow the part they share.|Now compare their entire combined footprint.|How much of that union overlaps?',
  43:'A detector reports several promising craters.|Two marks point to the same object.|Match the strongest report first.|Which detections count as extras?',
  44:'Two detectors survey a crowded ridge.|One repeats a nearby object.|Another misses a small neighbor.|Which errors matter for this survey?',
  51:'Each pixel receives a terrain label.|Compare those labels against a reference mask.|Trace the missed and extra regions.|Which cells belong to both masks?',
  52:'Almost every pixel shows empty ground.|A tiny mineral patch breaks the pattern.|One model predicts only background.|Can a high score hide that failure?',
  53:'The predicted shore almost matches the reference.|One boundary shifts by a pixel.|Compare the interiors and the borders.|Where does alignment matter most?',
  54:'A rare target needs careful mapping.|Two proposals disagree about its edges.|Check more than the total accuracy.|Which proposal recovers the target itself?',
  61:'Neighboring frames share one landscape.|A random split can separate those frames.|The same terrain then appears twice.|How should we test a new region?',
  62:'The same hillside appears at dusk.|A familiar feature grows harder to see.|Track the detector across both views.|Which change can the comparison isolate?',
  63:'A heat map highlights a bright patch.|One explanation sounds convincing.|Test whether the highlighted region actually matters.|What evidence would challenge the explanation?',
  64:'The final survey reaches unseen terrain.|Freeze the choices made during development.|Compare performance across held out regions.|How far does this evidence generalize?'
 };
 const sel=(id,label,options,type='select')=>({id,label,options:options.map(String),initial:0,type});
 const range=(id,label,options)=>sel(id,label,options,'range');
 const T=(label,values)=>({label,values});
 const N=(ask,number,unit,why,clue)=>({ask,number:number===0?0:number,unit,numericTolerance:.00001,why,clue});
 function Q(i,ask,yes,no,alt,why,clue){
   const answer=(i+Math.floor(i/4)+ask.length)%3,options=i%2?[no,alt]:[alt,no];
   options.splice(answer,0,yes);
   return {ask,options,answer,why,clue};
 }
 const story=(scene,...questions)=>({scene,questions});
 const lab=(model,rows,task,note)=>({model,rows,task,note,ready:true});
 const seq=n=>Array.from({length:n},(_,i)=>i);
 const add=([x,y],[u,v])=>[x+u,y+v],mul=([x,y],k)=>[k*x,k*y];
 const mix=(a,b,u)=>add(mul(a,1-u),mul(b,u));
 const fmt=x=>Math.round(x*10000+1e-10)/10000;
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const aqua='#79fbeb',amber='#ffcc71',white='#f1fcff',rose='#ffacbb',edge='#5f92b2',navy='#021427',glass='@pane';
 const p=v=>v.map(fmt).join(',');
 const line=(a,b,c=aqua,d=5,dash='none')=>`<path d="M${p(a)} L${p(b)}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const region=(points,c=aqua,fill=glass,d=4)=>`<path d="M${points.map(p).join(' L')} Z" fill="${fill}" stroke="${c}" stroke-width="${d}"/>`;
 const panel=(x,y,w,h,c=edge,fill=navy,r=13)=>`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${fill}" stroke="${c}" stroke-width="3" rx="${r}"/>`;
 const circle=([x,y],r,c=aqua,fill=navy,d=3)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" stroke="${c}" stroke-width="${d}" fill="${fill}"/>`;
 const label=(x,y,t,c=white,d=31)=>`<text x="${fmt(x)}" y="${fmt(y)}" font-size="${d}" fill="${c}" stroke="${navy}" stroke-width="5" paint-order="stroke" text-anchor="middle">${clean(t)}</text>`;
 const point=(a,c=aqua)=>circle(a,11,c)+circle(a,6,c,c,2);
 const mark=(a,c=amber)=>region([[-12,0],[0,12],[12,0],[0,-12]].map(t=>add(t,a)),c,navy)+circle(a,3,c,c);
 function arrow(a,b,c=aqua,width=6){
   const d=add(b,mul(a,-1)),length=Math.hypot(...d);
   if(length<5)return point(b,c);
   const v=mul(d,Math.min(20,length*.55)/length),base=add(b,mul(v,-1)),n=mul([-v[1],v[0]],.47);
   return line(a,base,c,width)+region([b,add(base,n),add(base,mul(n,-1))],c,c,2);
 }
 function stage(id,body){
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#133e63"/><stop offset="1" stop-color="#08152c"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!metal" x2=".08" y2="1"><stop stop-color="#e7f7ff"/><stop offset=".48" stop-color="#547d95"/><stop offset="1" stop-color="#0b2345"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    `;
   const field='<rect width="800" height="450" fill="@sky"/>'+
     '<path fill="none" stroke="#335778" stroke-width="2.4" d="'+
     seq(24).map(i=>'M'+(10+99*(i%8))+' '+(39+109*Math.floor(i/8))+'h.1m40 28h.1').join('')+'"/>';
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','cv'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#cv'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U07-P04-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Computer Vision',lines:lines[n].split('|'),
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),
     draw({time=0,mode='intro',values={},data,motion=true}={}){
       const t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4)),intro=mode==='intro';
       const u=intro&&motion?Math.min(1,(t-k*4)/4):1;
       return stage(n,paint({intro,k,u,m:(data||mission.experiment(values)).model}));
     }};
 }

 const run=(n,title,goal,prediction,reason,controls,trials,experiment,guide,caseStudy,paint,drag)=>{
   city(n,{title,goal,prediction,reason,controls,trials,experiment,guide:[guide],
     transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true),paint,...(drag?{drag}:{})});
 };
 const stepDrag=(id,len,x,from=.1,to=.9)=>({id,value:Math.max(0,Math.min(len-1,Math.round((x-from)/(to-from)*(len-1))))});

 const badge=([x,y],name,c=white,r=26)=>circle([x,y],r,c,navy)+label(x,y+10,name,c,30);

 const select=(i,ask,key,keys,why,clue)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue);
 const glyph=(x,y,r,c=aqua)=>circle([x,y],r,c,navy,3)+circle([x,y],r*.55,c,c,1);
 const plate=(x,y,w,h,c=edge)=>panel(x,y,w,h,c,'#081d32',18)+panel(x+6,y+7,w-12,h-14,'#24425b','none',12);
 const guide=(x,y,t,c=white)=>label(x,y,t,c,29);


 const series=(n,f)=>seq(n).map(f).join('');
 const ivory='#ffe5b9';
 const pulse=(p,t,r=22,c=amber)=>circle(p,r+10*t,c,'none',3);

 const yesNo=x=>x?'Yes':'No';
 const choose=(i,prompt,keys,q,why,clue)=>select(i,prompt,keys[q],keys,why,clue);
 const plan=(n,title,goal,rule,pred,axes,trials,calculate,task,note,guideQ,caseStudy,paint,drag=false)=>{
   const [a,b]=axes;
   const controls=[range('a',a[0],a.slice(1)),sel('b',b[0],b.slice(1))];
   run(n,title,goal,pred,rule(1),controls,trials.map(([x,y,name])=>T(name,{a:x,b:y})),v=>{
     const a=v.a||0,b=v.b||0,[m,rows]=calculate(a,b);
     return lab({...m,a,b},rows,task,note);
   },guideQ,caseStudy,({intro,k,u,m})=>{
     const get=(a,b)=>({...calculate(a,b)[0],a,b});
     return paint(intro?get(...(k?trials[(k-1)%trials.length]:[0,0])):m,u,k,intro,get);
   },drag?({x})=>stepDrag('a',a.length-1,x):undefined);
 };


 // Glyphs depict data movement. Annotate state with text as well as color.
 const steel='#153151';
 const show=(x,intro)=>intro?'?':x;
 const tag=(x,y,t,c=white)=>guide(x,y,t,c);
 const codeLine=(x,y,t,c=white)=>'<text x="'+x+'" y="'+y+'" font-family="monospace" font-size="30" text-anchor="middle" fill="'+c+'">'+clean(t)+'</text>';
 const bus=(a,b,t,c=amber)=>arrow(a,b,c,5)+glyph(...mix(a,b,t),8,white);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];

 const units=(n,s)=>n+' '+s+(n===1?'':'s');
 const cap=(text,y=48)=>tag(400,y,text,ivory);
 const result=(text,intro)=>tag(400,415,intro?'Inspect the evidence':text,amber);
 const dot=(a,b)=>a.reduce((s,v,j)=>s+v*b[j],0);
 const sum=a=>a.reduce((s,x)=>s+x,0),avg=a=>sum(a)/a.length;
 const pct=(a,b)=>100*a/b;
 const seqText=x=>'['+x.join(', ')+']';
 const tick=(p,u,c=ivory)=>mark(p,c)+pulse(p,u,17,c);
 const bin=(i,ask,answer,why,hint)=>Q(i,ask,yesNo(answer),yesNo(!answer),'The label is missing',why,hint);
 const percent=n=>Math.round(n*100)/100+'%';
 const rgb=values=>'rgb('+values.join(',')+')';
 const gray=v=>rgb([v,v,v]);
 const switchLabels=['Higher','Lower','Equal'];
 const compare=(a,b)=>a>b?0:b>a?1:2;
 const patch=(vals,cols,x,y,w,target=-1,paint=null,hide=false)=>vals.map((v,i)=>{
   const sx=x+w*(i%cols),sy=y+w*Math.floor(i/cols),on=i===target;
   const fill=paint?paint(v):gray(v),c=paint?white:v>139?navy:white;
   return panel(sx+2,sy+2,w-5,w-5,on?amber:edge,fill,5)+
     (on?panel(sx+7,sy+7,w-15,w-15,navy,'none',2):'')+
     (hide?'':codeLine(sx+w/2,sy+w/2+10,v,c));
 }).join('');
 const center=(x,y,v,u,name='Output')=>plate(x-101,y-71,202,142,aqua)+tag(x,y-22,name,aqua)+codeLine(x,y+36,v,ivory)+tick([x,y+112],u);
 const colors=v=>v>0?'#125f64':v<0?'#864747':'#102444';
 const track=(y,u)=>line([121,y],[679,y],edge,4)+tick([121+558*u,y],u);
 const bits=n=>seq(n).map(()=>0);
 const coordRule=i=>Q(i,'In a row-major image indexed from the top left, what moves one row down at fixed column?',
   'Increase the row index by one','Increase the column index by one','Increase every channel value',
   'Rows describe the vertical position here. Columns increase to the right. A channel value describes intensity.','Separate the address from the stored measurement.');


 // 1 · Raster addresses are zero-based, with row first and column second.
 const shore=[18,44,77,12,95,212,8,32,190];
 plan(11,'At the pixel address','Read row and column separately from grayscale intensity.',coordRule,
   Q(1,'The pixel address is (1, 2), in zero-based row, column order. Where is it?',
     'Second row, third column','First row, second column','Third row, second column','The first row and column have index zero.','Read the row first.'),
   [['Column',0,1,2],['Row',0,1,2]],tData('Move one column right.','Move one row down.',2,'Inspect the brighter cell.'),
   (a,b)=>{const idx=3*b+a;return [{idx},[['Address','('+b+', '+a+')'],['Intensity',shore[idx]],['Flat offset',idx],['Stored pixels',9]]];},
   'Trace the amber frame to one cell. The number inside is the stored intensity, not its address.',
   'This grayscale crop uses integer values from zero for black to 255 for white. Each cell is one pixel. The first pixel has flat offset zero. Each full row contributes three values before the next row starts.',
   N('With four columns, what flat offset identifies row 1, column 2 in row-major order?',6,'index','Four earlier pixels occupy the first row and two precede that column in row one.','Start counting at zero.'),
   (i,r)=>{const w=7+3*i,h=i%2+4,row=h-2,c=1+i%3;
     return story(`A tightly packed row-major grayscale image is ${w} columns wide and ${h} rows high. The cursor starts at row ${row}, column ${c}. ${r?'Move 1 row down and 2 columns right.':'Read that cell.'} The top-left address and offset start at zero.`,
       N('Flat pixel offset at the final position?',w*(row+Number(r))+c+(r?2:0),'index','Each complete preceding row contains one value per column. Then advance within the selected row.','Apply any movement before flattening.'),
       N('Last valid column index?',w-1,'index','A width of w gives indices from zero through w minus one.','Count columns independently of rows.'),coordRule(i));},
   ({a,b,idx},u,k,intro)=>cap('Grayscale   ·   row, column')+patch(shore,3,117,102,90,idx)+
     series(3,j=>tag(78,157+j*90,j,j===b?amber:aqua)+tag(162+j*90,91,j,j===a?amber:aqua))+
     bus([405,147+b*90],[489,227],u)+center(618,225,show(shore[idx],intro),u,'Intensity'),true);
 const channelRule=i=>Q(i,'In this RGB encoding, which component changes when only the green reading changes?',
   'The second','The first','The third',
   'Each pixel is stored as red, green, blue in that order. Other systems can choose a different order.','Read the channel convention.');
 const bands=['Red','Green','Blue'];
 const tint=['#ff938c','#92f1ba','#97c6ff'];
 plan(12,'Three channels','Change one color component and trace the stored RGB triplet.',channelRule,
   Q(0,'Which component is greatest in RGB (30, 120, 60)?','Green','Blue','Red','The middle entry has the largest stored value.','Use RGB order.'),
   [['Channel',...bands],['Strength',30,120,220]],tData('Lower green.','Raise green.',2,'Change blue instead.'),
   (a,b)=>{const x=[180,150,90];x[a]=[30,120,220][b];return [{x},[['Input RGB','180, 150, 90'],['Updated RGB',seqText(x)],['Changed component',bands[a]],['Channel difference',x[a]-[180,150,90][a]]]];},
   'Inspect the three numeric channel lengths and the combined patch. Change one component at a time.',
   'These are stored eight-bit RGB codes. Larger numbers indicate a stronger encoded component here. The display does not imply a linear relationship between stored numbers and perceived brightness.',
   N('RGB (20, 70, 90). Stored blue value?',90,'code units','Blue is third.','Read the channels in order.'),
   (i,r)=>{const n=10+i%100,x=i%2?[n+60,n+20,n]:[n,n+60,n+20],j=i%2?0:1,y=x.slice();if(r)y[j]-=50;
     return story(`One pixel has RGB ${seqText(x)}. ${r?'Reduce the strongest component by 50 and leave the rest unchanged.':'Keep the three channels unchanged.'} Read the final encoded components.`,
       select(i,'Which channel now has the largest code?',bands[y.indexOf(Math.max(...y))],bands,'Compare all three updated codes.','Apply the adjustment to the original maximum first.'),
       N('Final maximum code?',Math.max(...y),'code units','Select the greatest final value, even if another channel took the lead.','Compare the three final entries.'),channelRule(i));},
   ({a,x},u,k,intro)=>cap('Channel codes   ·   '+bands[a])+series(3,j=>{
     const y=105+90*j;return tag(104,y+38,bands[j],tint[j])+panel(191,y,265,52,edge,navy)+panel(191,y,265*x[j]/255,52,tint[j],tint[j])+
       codeLine(508,y+37,x[j]);
   })+panel(583,114,171,218,white,rgb(x),14)+line([57,166+a*90],[115+35*u,166+a*90],amber,4)+result('RGB   '+seqText(x),intro));
 const sampleRule=i=>Q(i,'Why can a fine alternating pattern look uniform after keeping every second sample?',
   'Only one phase of the pattern is sampled','The source pixels all became equal','The image gained new independent measurements',
   'Sampling can confuse a high-frequency pattern with a constant signal. The starting offset affects which values survive.','List the retained indices first.');
 const strips=[[0,90,0,90,0,90],[90,0,90,0,90,0],[0,0,90,90,0,0]];
 plan(13,'Between the samples','Test how sampling phase changes a downsampled signal.',sampleRule,
   Q(2,'Keep indices 0, 2 and 4 in a six-sample row. What is the stride?',
     '2','3','1','Successive selected indices differ by two.','Check the distance between selections.'),
   [['Signal','Even dark','Odd dark','Two by two'],['Start index',0,1]],tData('Reverse the phase of the source.','Start one pixel later.',2,'Try a coarser stripe.'),
   (a,b)=>{const v=strips[a],idx=[b,2+b,4+b],out=idx.map(j=>v[j]);
     return [{v,idx,out},[['Input',seqText(v)],['Retained indices',seqText(idx)],['Output',seqText(out)],['Distinct output values',new Set(out).size]]];},
   'Compare adjacent starting positions on the same six-sample row. Watch which source values reach the output.',
   'This is point sampling at stride two without a smoothing step. The first two patterns alias to constants. Aliasing can remain present even when an image looks smooth after sampling.',
   N('Sample [0, 90, 0, 90] starting at index one with stride two. Sum of retained values?',180,'code units','Both selected values are ninety.','Read indices one and three.'),
   (i,r)=>{const n=6+4*i,j=i%2,x=30+i%100;
     return story(`A row of ${n} pixels alternates 0, ${x}, 0, ${x} through the end. Start at zero-based index ${j}. Keep every ${r?'fourth':'second'} pixel from that position.`,
       N('Number retained?',r?Math.floor((n-1-j)/4)+1:n/2,'pixels','Include the first retained value. Stop before the row length.','Count positions at the specified stride.'),
       N('Common retained intensity?',j?x:0,'code units','An even stride preserves whether the chosen position is even or odd.','Examine the starting value.'),sampleRule(i));},
   ({v,idx,out,b},u,k,intro)=>cap('Stride 2   ·   start '+b)+patch(v,6,104,97,99)+
     series(3,j=>bus([153+99*idx[j],209],[301+99*j,278],u))+patch(out,3,252,288,99,-1,null,intro));
 const vanishRule=i=>Q(i,'Can a small bright feature disappear when an image is reduced?',
   'Yes, it can be skipped or diluted below a threshold','No, every bright feature survives','Only if the original feature is black',
   'Point sampling can skip a cell. An average includes it but can reduce the response below a decision threshold.','Separate the sampled value from the threshold test.');
 plan(14,'The missing beacon','Compare point sampling with a block mean before a threshold decision.',vanishRule,
   Q(0,'A two by two patch has one nonzero pixel. Does taking only the top-left cell always retain that signal?',
     'No','Yes','Only under a wider color gamut','The bright cell can lie in a different corner.','Follow one sampling position.'),
   [['Beacon','Top left','Top right','Bottom right'],['Reduction','Top left only','Block mean']],tData('Move the beacon away.','Average all four values.',0,'Return it to the first cell.'),
   (a,b)=>{const x=bits(4);x[[0,1,3][a]]=240;const v=b?avg(x):x[0];
     return [{x,v},[['Input row-major',seqText(x)],['Output intensity',v],['Threshold','At least 80'],['Beacon reported?',yesNo(v>=80)]]];},
   'Change where the only bright sample lies. Then compare the reduced value to the same threshold.',
   'This toy detector sees one disjoint two-by-two block. An equal-weight mean smooths before decimation, but that simple filter cannot remove every aliasing artifact. Reaching a decision threshold is distinct from retaining any positive signal.',
   N('One 200 and three zeros. Mean over all four entries?',50,'code units','Spread the nonzero contribution across four positions.','Count all pixels.'),
   (i,r)=>{const n=4*(10+i%50),j=Math.floor(i/50)%2,v=r?[0,n,n,0]:[n*j,n*(1-j),0,0],k=30+i%3;
     return story(`A two-by-two patch in row-major order is ${seqText(v)}. Compare retaining just the top-left pixel with the equal-weight mean. A beacon is reported at or above ${k}.`,
       N('Top-left sample?',v[0],'code units','That operator reads exactly the first cell.','Read the ordered input.'),
       N('Block mean?',avg(v),'code units','All four pixels have equal weight.','Include zeros when dividing.'),
       bin(i,'Does the mean-based detector report the beacon?',avg(v)>=k,'The threshold is inclusive.','Use the mean before comparing.'),vanishRule(i));},
   ({x,v,b},u,k,intro)=>cap('Threshold   80   ·   '+(b?'average':'point'))+patch(x,2,97,109,126,b?-1:0)+
     bus([369,230],[486,230],u)+center(612,224,show(v,intro),u)+result(v>=80?'Reported':'Missed',intro));


 // 2 · Use only valid windows. Compute signed, unsaturated responses.
 const smoothRule=i=>Q(i,'What makes a box filter a local mean?',
   'Equal weights whose sum is one','Every weight is one with no division','It keeps only the brightest value',
   'Each source contributes the same fraction of the output. A constant area retains its constant value.','Check how a constant input behaves.');
 plan(21,'One bright speck','Compare an identity filter and an equal-weight average on a single patch.',smoothRule,
   Q(0,'A constant patch has nine readings of 40. Its three-by-three mean is what?',
     '40','360','0','Nine equal contributions average to the same number.','Check the final normalization.'),
   [['Bright value',90,180,225],['Filter','Identity','Box mean']],tData('Increase the center only.','Apply the box mean.',2,'Increase the center again.'),
   (a,b)=>{const v=bits(9);v[4]=[90,180,225][a];const z=b?avg(v):v[4];
     return [{v,z},[['Patch',seqText(v)],['Weights',b?'All nine weights equal 1/9':'Center 1, others zero'],['Raw sum',sum(v)],['Center response',z]]];},
   'Compare a point feature before and after smoothing. Check both the sum and the normalized value.',
   'Only the central full window is evaluated. Inputs are literal grayscale codes. The identity kernel retains the center. A mean can reduce isolated noise and suppress real fine detail at the same time.',
   N('One value of 180 and eight zeros. Output of a normalized three-by-three box filter?',20,'code units','Nine positions contribute to the mean.','Use the full patch area.'),
   (i,r)=>{const n=3+3*(i%70),j=Math.floor(i/70)%2+1;
     return story(`A three-by-three patch begins at a constant level ${n} in every cell. ${r?'Two different cells each increase by':'Only its center increases by'} ${j*9}. The full patch is covered by the filter.`,
       N('Sum of all samples?',n*9+j*(r?18:9),'code units','All nine cells begin at the background level. Include each increase once.','Use the number of altered cells.'),
       N('Normalized box response?',n+j*(r?2:1),'code units','Divide the total by the window size.','There are nine positions.'),smoothRule(i));},
   ({v,z,b},u,k,intro)=>cap(b?'Box mean   ·   1 / 9':'Identity   ·   center only')+patch(v,3,89,97,88,b?-1:4)+
     bus([378,224],[489,224],u)+center(615,222,show(z,intro),u));
 const contrastRule=i=>Q(i,'A horizontal difference uses right minus left. Which response means the right side is brighter?',
   'Positive','Negative','Zero regardless of contrast',
   'Subtracting the darker left value from the brighter right value gives a positive response. Reversing the samples reverses its sign.','Read the order of subtraction.');
 const edgeStrip=[20,20,20,80,80,80];
 const diff3=[-1,0,1];
 plan(22,'A change of sign','Move a signed difference across a rising or falling step.',contrastRule,
   Q(0,'Right minus left on a flat patch gives which response?',
     'Zero','A large positive response','A negative response','Equal end values cancel.','The middle weight is zero.'),
   [['Window starts at',0,1,2,3],['Direction','Rising','Falling']],tData('Include the edge.','Reverse the step.',3,'Move beyond it.'),
   (a,b)=>{const x=b?edgeStrip.slice().reverse():edgeStrip,y=x.slice(a,a+3),z=dot(y,diff3);
     return [{x,y,z},[['Strip',seqText(x)],['Window',seqText(y)],['Weights',seqText(diff3)],['Right minus left',z]]];},
   'Slide the three-cell window. Inspect the first and last values before looking at the response.',
   'The displayed weights multiply left to right without flipping. The model uses signed values without output clipping. It is a difference over two pixels, with no division by distance.',
   N('Window [80, 20, 20]. Right minus left?',-60,'code units','Twenty minus eighty gives negative sixty.','Preserve the sign.'),
   (i,r)=>{const n=20+i%100,x=i%2?[n,6,3]:[3,6,n],y=r?x.slice().reverse():x;
     return story(`An ordered sample row is ${seqText(x)}. ${r?'Reflect the row horizontally before evaluation.':'Use its original order.'} Measure right minus left, without clipping.`,
       N('Signed response?',y[2]-y[0],'code units','Read the final orientation before subtracting.','The middle sample has no weight.'),
       N('Response magnitude?',Math.abs(y[2]-y[0]),'code units','Magnitude discards the sign.','Take the absolute value.'),contrastRule(i));},
   ({x,a,z},u,k,intro)=>cap('Right minus left')+patch(x,6,103,116,99)+panel(105+99*a,104,290,121,amber,'none',9)+
     patch(diff3,3,114+99*a,261,91,-1,colors)+tick([251+99*a,244],u)+result('Response   '+z,intro),true);
 const kernelRule=i=>Q(i,'What distinguishes mathematical convolution from cross-correlation for these real filters?',
   'Convolution reverses the kernel before the sliding dot product','Convolution always divides by window size','Only correlation can use negative weights',
   'A one-dimensional convolution flips its weight order. A two-dimensional kernel rotates by 180 degrees. Symmetric filters can give identical results.','Check which order meets the samples.');
 const kernels=[[-1,0,1],[1,1,0],[1,2,1]];
 plan(23,'Which way do the weights face?','Trace a valid convolution and compare the same samples under cross-correlation.',kernelRule,
   Q(0,'Which weight list stays the same after reversal?',
     '[1, 2, 1]','[1, 0, −1]','[0, 1, 1]','The first and last entries match in the symmetric list.','Read each sequence backward.'),
   [['Kernel',...kernels.map(seqText)],['Convention','Cross-correlation','Convolution']],tData('Choose an asymmetric weight set.','Reverse it for convolution.',2,'Check the symmetric case.'),
   (a,b)=>{const v=[2,5,9],w=b?kernels[a].slice().reverse():kernels[a],z=dot(v,w);
     return [{v,w,z},[['Window',seqText(v)],['Given weights',seqText(kernels[a])],['Applied weights',seqText(w)],['Products',seqText(v.map((x,j)=>x*w[j]))],['Sum',z]]];},
   'Pair each sample with the applied weight below it. Multiply corresponding entries and sum the three products.',
   'This is a full valid window with unit stride and no padding or bias. Many vision libraries call a cross-correlation layer a convolution. This comparison explicitly distinguishes the two mathematical operations.',
   N('Use mathematical convolution on [2, 5, 9] with kernel [1, 0, 0]. What is the valid response?',9,'units','Flipping puts the one on the right.','Reverse weights before pairing.'),
   (i,r)=>{const x=[2+i%100,4,105+i%100],w=r?[1,2,0]:[0,1,-1];
     return story(`A row is ${seqText(x)} and the supplied kernel is ${seqText(w)}. Evaluate the one valid position, unnormalized, with no padding or bias. Use real signed arithmetic.`,
       N('Cross-correlation response?',dot(x,w),'units','Pair samples and weights in order.','Do not reverse the correlation kernel.'),
       N('Mathematical convolution response?',dot(x,w.slice().reverse()),'units','Reverse the weights, then sum the products.','The two samples on the ends exchange weights.'),kernelRule(i));},
   ({v,w,z,b},u,k,intro)=>cap(b?'Convolution   ·   reversed':'Correlation   ·   as given')+
     patch(v,3,92,88,90)+patch(w,3,92,243,90,-1,colors)+series(3,j=>bus([137+j*90,186],[137+j*90,231],u))+
     bus([379,212],[492,212],u)+center(624,211,show(z,intro),u));
 const rotate9=x=>[6,3,0,7,4,1,8,5,2].map(i=>x[i]);
 const stepPatch=[10,10,50,10,10,50,10,10,50],sobel=[-1,0,1,-2,0,2,-1,0,1];
 const turnRule=i=>Q(i,'A vertical boundary changes brightness in which normal direction?',
   'Across columns, from left to right','Only along the vertical boundary','Only along the time axis',
   'The brightness step is across the edge. A horizontal derivative highlights a vertical boundary.','Imagine crossing the edge at right angles.');
 plan(24,'Turn the ridge','Predict the raw response of orthogonal Sobel kernels to a rotated intensity step.',turnRule,
   Q(1,'If every row is identical, what does a top-to-bottom Sobel difference report at the middle?',
     'Zero','The largest intensity','The total of every entry','Equal top and bottom rows cancel.','Compare corresponding samples above and below.'),
   [['Clockwise image turn','None','90 degrees','180 degrees'],['Filter','Left to right','Top to bottom']],tData('Rotate the image only.','Rotate the filter as well.',2,'Turn the image again.'),
   (a,b)=>{let v=stepPatch;for(let j=0;j<a;j++)v=rotate9(v);const w=b?rotate9(sobel):sobel,z=dot(v,w);
     return [{v,w,z},[['Patch by rows',seqText(v)],['Kernel by rows',seqText(w)],['Raw correlation',z],['Absolute response',Math.abs(z)]]];},
   'Compare a bright right edge with its clockwise rotation. Read the two three-by-three grids in matching positions.',
   'The center column of the horizontal kernel is zero. Each side has magnitudes one, two and one. The vertical kernel is its clockwise rotation, positive downward. This raw Sobel cross-correlation uses no normalization, padding, absolute conversion or clipping.',
   N('All three rows equal [0, 0, 20]. Positive-right Sobel correlation?',80,'units','The right column contributes twenty times one plus two plus one. The left column is zero.','Sum the signed products.'),
   (i,r)=>{const n=10+i%100,x=i%2?[n,n,3]:[3,3,n],v=r?rotate9([...x,...x,...x]):[...x,...x,...x];
     return story(`A three-by-three image starts with three copies of row ${seqText(x)}. ${r?'Rotate the image clockwise by 90 degrees.':'Leave the image unrotated.'} Use raw correlation. Horizontal computes weighted right minus left, vertical bottom minus top. Both use weights 1, 2, 1.`,
       N('Horizontal response?',dot(v,sobel),'units','The horizontal kernel compares the two outer columns after any turn.','Check which way the brightness changes.'),
       N('Vertical response?',dot(v,rotate9(sobel)),'units','Compare the bottom and top after rotation, preserving sign.','Clockwise rotation takes the right edge to the bottom.'),turnRule(i));},
   ({a,b,v,w,z},u,k,intro)=>cap((90*a)+'°   ·   '+(b?'vertical':'horizontal')+' response')+
     patch(v,3,66,90,87)+patch(w,3,475,90,87,-1,colors)+bus([349,218],[451,218],u)+result('Raw response   '+z,intro));


 // 3 · A single fixed feature, a pooling window and paired label transforms.
 const featureRule=i=>Q(i,'What does each position in a feature map represent here?',
   'A response at the corresponding input window','A separate training image','A universal class probability',
   'The same local filter is reused at every valid position. This response need not be a probability.','Look for the location that generated the response.');
 const responses=(x,rise)=>x.slice(1).map((v,j)=>Math.max(0,(v-x[j])*(rise?1:-1)));
 const traces=[[2,8,8,4],[2,2,8,4],[2,4,4,9]];
 plan(31,'A spatial response','Run one shared two-sample filter and place each rectified response at the window start.',featureRule,
   Q(0,'Four input samples, width-two filter, stride one, no padding. How many valid windows?',
     '3','4','2','The final pair begins at the third sample.','Count adjacent pairs.'),
   [['Signal',...traces.map(seqText)],['Feature','Rising','Falling']],tData('Move the strongest rise.','Compare falling changes.',2,'Try a signal without a fall.'),
   (a,b)=>{const x=traces[a],y=responses(x,!b);return [{x,y},[['Input',seqText(x)],['Filter',b?'Left minus right':'Right minus left'],['After rectification',seqText(y)],['Peak response',Math.max(...y)]]];},
   'Follow each adjacent pair down into a response. Compare the location of a change with its strength.',
   'The same weights apply to all pairs, with stride one and no padding. Rectification replaces each negative response with zero. This hand-set feature illustrates one operation in a vision network. No model is trained.',
   N('A rising filter on [6, 2] computes max(0, right minus left). Output?',0,'units','Negative four becomes zero after rectification.','Apply the maximum last.'),
   (i,r)=>{const n=10+i%100,x=i%2?[n,2,n+2,5]:[3,n+2,1,n-1],y=responses(x,!r),j=y.indexOf(Math.max(...y));
     return story(`Signal ${seqText(x)}. Slide adjacent pairs at stride one. Compute ${r?'left minus right':'right minus left'} and replace negatives with zero. Index outputs by zero-based window start.`,
       N('Largest response?',y[j],'units','Compare the signed changes after replacing negative ones.','A fall and a rise use opposite subtractions.'),
       N('Index of that peak?',j,'index','The output retains each pair’s starting position.','The first pair starts at zero.'),featureRule(i));},
   ({x,y,b},u,k,intro)=>cap(b?'Falling response':'Rising response')+patch(x,4,188,94,106)+
     series(3,j=>bus([294+106*j,211],[294+106*j,265],u))+patch(y,3,241,276,106,-1,colors,intro));
 const poolRule=i=>Q(i,'Which detail is generally lost when replacing a window with its maximum alone?',
   'The location of the strongest response within that window','The maximum response itself','The exact width of the supplied kernel',
   'Moving a peak within one window can leave the maximum unchanged. No location index is stored here.','Imagine exchanging two positions.');
 plan(32,'The moving peak','Compare max and average pooling over the same fixed window.',poolRule,
   Q(0,'One pooling window contains [1, 8, 3, 4]. What does max pooling return?',
     '8','4','16','The largest value is retained.','Check the pooling rule.'),
   [['Peak position','Top left','Top right','Bottom right'],['Pooling','Maximum','Average']],tData('Move the maximum.','Compute the mean instead.',2,'Move the peak again.'),
   (a,b)=>{const x=bits(4).map(()=>2);x[[0,1,3][a]]=10;const z=b?avg(x):Math.max(...x);
     return [{x,z},[['Input activation',seqText(x)],['Window','Two by two, one output'],['Pooled response',z],['Within-window index stored?', 'No']]];},
   'Move the strongest feature to another position inside the same window. Check how much the reduced value tells you.',
   'This is one nonoverlapping two-by-two reduction. The values are activation units. Moving across a window boundary can change the output map. General translation invariance is not implied.',
   N('Average pooling of [2, 2, 2, 10]?',4,'units','The sum is sixteen and four values contribute.','Include each value once.'),
   (i,r)=>{const n=i*4+4,x=[n,n+8,n+4,n];if(r)x[3]+=4;
     return story(`Pool a single two-by-two feature patch with row-major entries ${seqText(x)}. ${r?'Swap the second and third entries before pooling.':'Keep their positions.'} Only the value is stored.`,
       N('Maximum?',Math.max(...x),'units','A permutation changes position, not the multiset of responses.','Identify the largest after the swap.'),
       N('Average?',avg(x),'units','The sum is unchanged by a swap.','Divide the total by four.'),poolRule(i));},
   ({x,z,b},u,k,intro)=>cap(b?'Average pooling':'Max pooling')+patch(x,2,109,101,129,-1,v=>v===10?'#116d72':navy)+
     bus([377,226],[486,226],u)+center(613,226,show(z,intro),u));
 const transformRule=i=>Q(i,'What should happen to a labeled point when an image is mirrored left to right?',
   'Reflect its column using the same image width','Leave all coordinates unchanged','Swap row and column without checking the image shape',
   'A horizontal reflection maps a zero-based column c to width minus one minus c. The row remains unchanged.','Mark the two column endpoints.');
 const markerGrid=(x,y,at,active,u,hidden=false)=>{
   const w=58;
   return series(15,j=>{
     const pos=[x+w*(j%5),y+w*Math.floor(j/5)],target=j===at;
     return panel(pos[0]-26,pos[1]-26,52,52,edge,navy,6)+(!hidden&&target?badge(pos,'+',active?amber:aqua,20)+pulse(pos,u,20):'');
   });
 };
 plan(33,'Mirror the annotation','Transform a landmark coordinate along with a reflected image.',transformRule,
   Q(1,'In a width-five image, reflecting zero-based column zero left to right sends it where?',
     'Column 4','Column 5','Column 0','The opposite endpoint is four.','List the valid columns.'),
   [['Original column',0,1,3],['Flip','Left to right','Top to bottom']],tData('Start in the second column.','Reflect vertically instead.',2,'Move the source point.'),
   (a,b)=>{const c=[0,1,3][a],row=b?2:0,col=b?c:4-c;
     return [{c,row,col},[['Image size','3 rows, 5 columns'],['Source','Row 0, column '+c],['New position','Row '+row+', column '+col],['Address convention','Top left is (0, 0)']]];},
   'Read the point position before and after the flip. The label follows the bright mark.',
   'These are pixel centers with integer zero-based coordinates. A vertical flip uses height minus one minus row. Continuous box edges use a different formula. Neither operation here resizes the source.',
   N('Width 7, original column 2. New column after horizontal reflection?',4,'column','Column endpoints zero and six trade places.','Subtract the original column from the last valid one.'),
   (i,r)=>{const n=6+3*i,h=n+3,c=1+i%3;
     return story(`Image width ${n}, height ${h}. Landmark at row 2, column ${c}. Coordinates start at zero. Flip left to right${r?' and then top to bottom':''}.`,
       N('Final column?',n-1-c,'column','Reflect about the midpoint of the valid column range.','Use width minus one.'),
       N('Final row?',r?h-3:2,'row','Only a vertical reflection changes the row.','Check whether there was a second flip.'),transformRule(i));},
   ({c,row,col,b},u,k,intro)=>cap(b?'Vertical flip':'Horizontal flip')+markerGrid(79,158,c,false,u)+
     bus([359,217],[444,217],u)+markerGrid(496,158,5*row+col,true,u,intro)+result('Row '+row+'   ·   column '+col,intro));
 const labelRule=i=>Q(i,'When is it reasonable to reuse an image-level training label after a transform?',
   'When the target meaning survives that transform','Whenever the image has the same number of pixels','Whenever the colors stay identical',
   'A transformation must preserve the task’s meaning or be paired with a corrected label. A direction can reverse even when an object stays recognizable.','Identify what the class describes.');
 const beacon=(x,y,left,u,bright=false)=>{
   const d=left?-1:1;return line([x,y+73],[x,y-75],ivory,8)+
     region([[x,y-75],[x+d*111,y-34],[x,y+7]],amber,bright?ivory:glass,4)+pulse([x,y-75],u,13,amber)+line([x-35,y+73],[x+35,y+73],ivory,6);
 };
 plan(34,'Which label survives?','Separate object presence from orientation when selecting valid image transformations.',labelRule,
   Q(0,'A left-pointing beacon becomes right-pointing. Can its original direction label be copied unchanged?',
     'No','Yes','Only if it stays bright','The object remains a beacon, but its direction changed.','Read the goal of the classifier.'),
   [['Transform','Horizontal mirror','Small brightness change','Shift within frame'],['Label','Direction','Beacon present']],[[0,1,'Reflect it for a presence task.'],[1,1,'Change brightness only.'],[2,0,'Shift without cropping.']],
   (a,b)=>{const goal=b?'Present':'Left',z=b?'Present':a===0?'Right':'Left';
     return [{goal,z},[['Original label',goal],['Required new label',z],['Can copy original?',yesNo(goal===z)],['Image condition','One recognizable beacon entirely inside the frame']]];},
   'Try the same reflection under two label definitions. Compare the required output each time.',
   'The task is image classification. No objects enter or leave. The brightness change preserves visibility and the shift introduces no crop. A landmark or box annotation would also need to move with the image.',
   Q(1,'A right-pointing beacon is mirrored horizontally. What is the new direction?','Left','Right','No beacon','Reflection exchanges horizontal directions.','Think of a mirror facing the side.'),
   (i,r)=>{const n=5+3*i,j=2+i%2;
     return story(`A set of ${n} single-beacon images has ${j} pointing left and all others right. ${r?'Reflect only the right-pointing images horizontally.':'Reflect every image horizontally.'} One recognizable beacon stays in every frame.`,
       N('Number now pointing left?',r?n:n-j,'images','A mirrored right arrow becomes left. Unchanged left arrows remain left.','Identify which subset was reflected.'),
       N('Direction annotations requiring a change?',r?n-j:n,'labels','Every reflected directional label changes.','Count reflected images only.'),
       N('Presence labels requiring a change?',0,'labels','Every beacon remains visible.','Presence ignores orientation.'),labelRule(i));},
   ({a,b,z},u,k,intro)=>cap(['Mirror','Brightness','Shift'][a]+'   ·   '+(b?'presence':'direction'))+
     panel(72,101,284,245,edge,navy)+panel(453,101,284,245,edge,a===1?steel:navy)+
     beacon(250,230,true,u)+bus([367,220],[444,220],u)+beacon(a===0?555:a===2?674:631,230,a!==0,u,a===1)+result('New label   '+z,intro));


 // 4 · Continuous box edges. One class, scores already ordered, no ambiguous pairings.
 const boxRule=i=>Q(i,'For continuous box edges, how is a width computed?',
   'Right edge minus left edge','The two edges added together','Right minus left plus one',
   'The coordinates mark boundaries rather than inclusive pixel-center indices. An interval from zero to four spans four units.','Measure a continuous distance.');
 const area=b=>(b[2]-b[0])*(b[3]-b[1]);
 const overlap=(a,b)=>{
   const common=Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])),
     union=area(a)+area(b)-common;
   return {common,union,iou:common/union};
 };
 const field=()=>panel(82,85,636,251,edge,'#13293b')+
   series(8,j=>line([121+80*j,89],[121+80*j,332],'#264961',2))+
   series(3,j=>line([86,141+65*j],[715,141+65*j],'#264961',2));
 const crater=(x,y,r)=>circle([x,y],r,'#afbaa8','#73694f',5)+circle([x+4,y+5],.76*r,'#dfc397','#343d48',6)+
   series(3,j=>circle([x-r*.3+j*r*.28,y+r*.36*(j===1?1:-1)],r*.12,'#867b6c','#504c4b',2));
 const outline=([x,y,w,h],dashed=false)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" stroke="'+(dashed?amber:aqua)+'" stroke-width="5" stroke-dasharray="'+(dashed?'13 9':'none')+'" fill="none"/>';
 const boxSvg=(box,dashed)=>outline([121+40*box[0],99+40*box[1],40*(box[2]-box[0]),40*(box[3]-box[1])],dashed);
 plan(41,'Edges of a box','Compute width, height and area from continuous box boundaries.',boxRule,
   Q(0,'Box edges at x = 3 and x = 8 are how far apart?',
     '5','6','11','Distance is the difference between continuous endpoints.','No count of inclusive indices is needed.'),
   [['Right edge',7,8,9],['Bottom edge',4,5]],tData('Extend the right side.','Extend the lower side.',2,'Move the right edge again.'),
   (a,b)=>{const box=[3,1,7+a,4+b];return [{box},[['Edges [left, top, right, bottom]',seqText(box)],['Width',4+a],['Height',3+b],['Area',area(box)+' square units']]];},
   'Change one edge and inspect the resulting area. The marked corner is the bottom-right edge intersection.',
   'All boxes are axis aligned. Coordinates increase to the right and downward from a fixed origin. The continuous edge convention avoids inclusive endpoint corrections.',
   N('Edges [2, 1, 6, 4] in left, top, right, bottom order. Area?',12,'square units','The width is four and height is three.','Subtract matching boundaries.'),
   (i,r)=>{const n=4+i*2,k=3+i%2,x=[2,1,2+n,1+k];
     return story(`Continuous edges [left, top, right, bottom] are ${seqText(x)}. ${r?'Move the right edge 2 units inward before measuring.':'Keep the original box.'}`,
       N('Final width?',n-(r?2:0),'units','Move only the specified edge, then subtract left from right.','Use continuous distances.'),
       N('Final area?',k*(n-(r?2:0)),'square units','Multiply the final width by the unchanged height.','Use the matching vertical coordinates.'),boxRule(i));},
   ({box},u,k,intro)=>cap('Edges   '+seqText(box))+field()+crater(329,211,48)+boxSvg(box,false)+tick([121+box[2]*40,99+box[3]*40],u)+result('Area   '+area(box),intro));
 const overlapRule=i=>Q(i,'What belongs in the denominator of intersection over union?',
   'The combined area with overlap counted once','Only the reference area','The sum of both areas including overlap twice',
   'Add the two areas and subtract their intersection once to get the union. Divide the shared area by that union.','A shared region belongs to both inputs but only once to the union.');
 plan(42,'Shared footprint','Inspect the intersection and union of two equal-sized boxes before scoring overlap.',overlapRule,
   Q(1,'Two boxes each have area 12 and share area 4. What is their union?',
     '20','24','8','Add both areas, then remove the repeated overlap.','Count shared area only once.'),
   [['Horizontal shift',0,2,4],['Vertical shift',0,1]],tData('Slide two units sideways.','Move one unit down.',2,'Make the boxes touch at an edge only.'),
   (a,b)=>{const ref=[2,1,6,4],test=[2+2*a,1+b,6+2*a,4+b],q=overlap(ref,test);
     return [{ref,test,...q},[['Reference',seqText(ref)],['Proposal',seqText(test)],['Intersection area',q.common],['Union area',q.union],['Overlap score',percent(q.iou*100)]]];},
   'Follow the dashed proposal against the solid reference. Compare an exact match, partial overlap and edge contact.',
   'Both boxes have positive area. Intersection over union, also called IoU, lies between zero and one. Touching at a line contributes no area. The experiment shows percentages rounded to two decimals.',
   N('Intersection 6 and union 12. IoU as a percent?',50,'%','Divide the shared area by the union.','Convert the resulting fraction to percent.'),
   (i,r)=>{const w=i+4,h=4,dx=i%2+1,dy=r?2:0,q=overlap([0,0,w,h],[dx,dy,w+dx,h+dy]);
     return story(`Two identical, axis-aligned rectangles start exactly on top of each other. Each is ${w} units wide and ${h} units high. Shift one right ${units(dx,'unit')}${dy?' and down '+units(dy,'unit'):''}. Use continuous areas.`,
       N('Intersection area?',q.common,'square units','The overlap measures '+(w-dx)+' by '+(h-dy)+' units. Its area is '+q.common+' square units.','How much width and height still overlap after the shift?'),
       N('Union area?',q.union,'square units','Count the overlap once. '+w*h+' + '+w*h+' − '+q.common+' = '+q.union+' square units.','Which part is counted twice if you add both areas?'),overlapRule(i));},
   ({ref,test,iou,a,b},u,k,intro)=>cap('Shift   '+2*a+' across, '+b+' down')+field()+crater(281,203,47)+boxSvg(ref,false)+boxSvg(test,true)+
     tick([121+40*test[2],99+40*test[1]],u)+result('IoU   '+percent(100*iou),intro));
 const detectRule=i=>Q(i,'One true crater has two qualifying reports and no other crater overlaps them. How many true positives can those reports earn?',
   'One','Two','Zero because reports repeat',
   'The first eligible report matches that crater. A second duplicate cannot claim it again.','Match each reference at most once.');
 function detect(refs,boxes,threshold){
   const used=new Set(),details=[];
   boxes.forEach(box=>{
     const scores=refs.map(r=>overlap(box,r).iou),best=Math.max(...scores),j=scores.indexOf(best);
     const state=best<threshold?'Below threshold':used.has(j)?'Duplicate':'Match';
     if(state==='Match')used.add(j);details.push({state,best,ref:j});
   });
   return {details,tp:used.size,fp:boxes.length-used.size,fn:refs.length-used.size};
 }
 const refs=[[1,1,4,4],[5,1,8,4],[9,1,12,4]];
 const proposals=[[[1,1,4,4],[1,1.5,4,4.5],[5,1,8,4]],[[1,1,4,4],[5,1,8,4],[10,1,13,4]],[[1,1,4,4],[5,1,8,4],[9,1,12,4]]];
 const detectionRows=({tp,fp,fn,details})=>[['In score order',details.map(r=>r.state+' '+percent(r.best*100)).join(', ')],['True positives',tp],['False positives',fp],['Missed objects',fn]];
 const detectionPicture=({boxes,threshold,tp,fp,fn},u,k,intro)=>cap('IoU at least   '+threshold*100+'%')+field()+
   refs.map((r,j)=>crater(221+160*j,199,45)+boxSvg(r,false)).join('')+
   boxes.map((p,j)=>boxSvg(p,true)+badge([121+(p[0]+p[2])*20,154+j*52],j+1,amber,20)).join('')+
   tick([192+416*u,319],u)+result(tp+' matched   ·   '+fp+' extra   ·   '+fn+' missed',intro);
 const detectNote='Each solid box is one true crater. Dashed numbered proposals are processed in descending score order. Match to the highest-overlap reference if it reaches the inclusive threshold and has not already been used. A duplicate is an extra report. Each unmatched reference is missed. These fixed examples have unambiguous best matches.';
 plan(43,'One report per crater','Identify repeated and missed detections under a one-to-one matching rule.',detectRule,
   Q(0,'Three true craters. Two are matched once each. How many remain missed?',
     'One','Two','Three','A miss is an unmatched reference object.','Count the unclaimed references.'),
   [['Proposal set','Repeated','Shifted','Accurate'],['Minimum IoU','50%','75%']],tData('Compare a shifted report.','Raise the overlap threshold.',0,'Inspect a repeated detection.'),
   (a,b)=>{const boxes=proposals[a],threshold=b?.75:.5,d=detect(refs,boxes,threshold);
     return [{boxes,threshold,...d},detectionRows(d)];},
   'Compare the reported overlap and the numbered order. Distinguish a repeated report from a miss.',
   detectNote,
   N('Four true objects, three distinct correct matches and two duplicates of those matches. False positives?',2,'reports','Both duplicate reports are extra predictions.','A matched object cannot be matched again.'),
   (i,r)=>{const n=7+3*i,k=2+i%2,tp=n-k,dup=1+i%3;
     return story(`There are ${n} true objects. ${tp} distinct ones receive one good report each. The log adds ${dup} duplicate ${dup===1?'report':'reports'} on those same objects${r?' and 2 unrelated false reports':''}. Count at most one match per object.`,
       N('True positives?',tp,'objects','Only distinct credited references count.','Ignore later duplicate reports when counting successful matches.'),
       N('Extra reports?',dup+(r?2:0),'reports','Include duplicates and any unrelated false reports.','Count unmatched predictions.'),
       N('Missed objects?',k,'objects','Subtract distinct matches from the reference count.','Extras cannot recover missing targets.'),detectRule(i));},
   detectionPicture);
 const recallRule=i=>Q(i,'What does object recall measure here?',
   'Matched references divided by all reference objects','Matches divided by all reports','Any overlap divided by background area',
   'Recall measures coverage of reference objects. Precision instead measures correct matches among submitted reports.','Which denominator counts all true objects?');
 const rivals=[proposals[0],proposals[1],proposals[2].slice(0,2)];
 plan(44,'Crowded ridges','Compare precision and recall after resolving one-to-one matches.',recallRule,
   Q(1,'Two matches from four reports, with five reference objects. Which is the precision?',
     '50%','40%','80%','Divide by reports for precision. The reference denominator gives recall.','Count how many submitted reports are correct.'),
   [['Detector','A   duplicate','B   shifted','C   cautious'],['Minimum IoU','50%','75%']],tData('Compare detector B.','Retest at higher overlap.',2,'Check the cautious detector.'),
   (a,b)=>{const boxes=rivals[a],threshold=b?.75:.5,d=detect(refs,boxes,threshold);
     return [{boxes,threshold,...d},[...detectionRows(d),['Precision',percent(pct(d.tp,boxes.length))],['Recall',percent(pct(d.tp,refs.length))]]];},
   'Pin detector A, compare B and then C under identical thresholds. C makes fewer reports. Check what happens to precision and recall.',
   detectNote+' Precision uses the number of reports in its denominator. Recall uses the number of reference objects. These percentages describe one operating point.',
   N('Ten true objects, six reports and five distinct matches. Recall?',50,'%','Five of ten targets are recovered.','Use reference count.'),
   (i,r)=>{const n=8+4*i,A=n-2,B=n-(i%2?3:1),extra=r?3:2;
     return story(`There are ${n} true craters. Detector A matches ${A} distinct craters and adds ${extra} duplicate reports. Detector B matches ${B} distinct craters and adds ${r?'1 unrelated false report':'no extras'}. Matches are already one-to-one. Use the same evaluation rule for both.`,
       N('Number of submissions by A?',A+extra,'reports','A’s total includes duplicates.','Add its true and false reports.'),
       N('Number of misses by B?',n-B,'objects','Only true matches reduce the miss count.','Ignore unrelated reports.'),
       choose(i,'B recall compared with A?',switchLabels,compare(B,A),'Both detectors share the reference denominator.','Compare the distinct matches.'),
       choose(i,'B precision compared with A?',switchLabels,compare(B/(B+Number(r)),A/(A+extra)),'Compare successful matches divided by each detector’s own total reports.','Account for different denominators.'),recallRule(i));},
   detectionPicture);


 // 5 · Pixel masks and one explicit, one-dimensional boundary exercise.
 const maskRule=i=>Q(i,'For a foreground mask, which pixels belong in the intersection?',
   'Pixels marked foreground by both maps','All pixels that both mark background','Pixels marked by either map',
   'Foreground overlap counts shared positives. The union includes positions marked by at least one mask.','Separate agreement on background from the target.');
 const truth=[6,7,8,12,13];
 const masks=[[6,7,8,12],[6,7,11,12,13],[1,2,6,7,8,12,13]];
 function tally(N,target,predicted){
   const tp=predicted.filter(j=>target.includes(j)).length,fp=predicted.length-tp,fn=target.length-tp;
   return {tp,fp,fn,correct:N-fp-fn,acc:pct(N-fp-fn,N),recall:pct(tp,target.length),iou:pct(tp,tp+fp+fn)};
 }
 const measure=(m)=>[['Shared foreground',m.tp],['False foreground',m.fp],['Missed foreground',m.fn],['Pixel accuracy',percent(m.acc)],['Foreground recall',percent(m.recall)],['Foreground IoU',percent(m.iou)]];
 const cells=(x,y,target,predicted,u,overlay=true,size=53,cols=5,n=20)=>{
   const geom=j=>[x+j%cols*size,y+Math.floor(j/cols)*size];
   return series(n,j=>{
     const [a,b]=geom(j),actual=target.includes(j),report=predicted.includes(j),p=[a+size/2,b+size/2];
     return panel(a+2,b+2,size-5,size-5,edge,actual?'#146673':navy,4)+
       (actual?circle(p,size*.25,aqua,'none',3):'')+(report&&overlay?mark(p,amber):'');
   })+tick([x+size*(.5+u*(cols-1)),y-28],u);
 };
 const pairedMask=({m,a,b},u,k,intro)=>cap(b?'Reference and overlay':'Two separate masks')+
   cells(86,143,truth,[],u)+cells(456,143,b?truth:[],masks[a],u)+tag(212,406,'Reference',aqua)+tag(586,406,b?'Overlay':'Prediction',amber);
 plan(51,'A patch of mineral','Count true foreground intersections and distinguish misses from false alarms.',maskRule,
   Q(1,'A reference pixel is foreground but the prediction says background. What is it?',
     'A missed foreground pixel','An extra foreground pixel','A true background pixel','The true target was not recovered.','Read the reference before the prediction.'),
   [['Prediction','First','Second','Third'],['View','Separate','Overlay']],tData('Inspect the second prediction.','Overlay the truth.',2,'Compare a larger prediction.'),
   (a,b)=>{const m=tally(20,truth,masks[a]);return [{m},[['Reference pixels',truth.length],['Predicted pixels',masks[a].length],...measure(m)]];},
   'Compare circle-marked true pixels with diamond-marked predictions. In overlay mode, shared cells carry both marks.',
   'All twenty pixels use one of two labels. Pixel accuracy counts both correct foreground and correct background. Foreground IoU counts the shared positives divided by all positions marked as positive by either mask. Percentages round to two places.',
   N('Reference has 6 target pixels. The prediction covers 4 of those and 1 other. How many are missed?',2,'pixels','Two target pixels were not covered.','Ignore the extra pixel for this question.'),
   (i,r)=>{const n=8+4*i,h=n-2-i%2,p=h+1+Number(r);
     return story(`The true mask includes ${n} target pixels. The predicted mask marks ${p} pixels, of which ${h} are shared with the reference. All other pixels are background on both masks. ${r?'Audit a revised crop.':'Audit the first crop.'}`,
       N('Missed foreground?',n-h,'pixels','Subtract shared positives from the reference count.','Which true targets lack a prediction?'),
       N('False foreground?',p-h,'pixels','Subtract shared positives from the predicted count.','Count only the extra positive pixels.'),
       N('Foreground union size?',n+p-h,'pixels','The shared portion appears in both sets.','Subtract the intersection once.'),maskRule(i));},
   pairedMask);
 const imbalance=i=>Q(i,'Why can a background-only prediction have high pixel accuracy?',
   'Background pixels can dominate the denominator','It always detects every rare object','Accuracy excludes all true backgrounds',
   'Correct background pixels can vastly outnumber missed targets. Foreground recall and overlap expose missed positives.','Compare the size of each class.');
 const rateBars=({m},u,k,intro)=>cap('All pixels and rare targets')+
   [[m.acc,'Accuracy'],[m.recall,'Recall'],[m.iou,'IoU']].map(([v,t],j)=>{
     const y=95+j*100,c=j===0?aqua:amber;
     return tag(127,y+38,t,c)+panel(236,y,370,57,edge,navy,8)+(v?panel(236,y,3.7*v*(intro?.4+.6*u:1),57,c,glass,8):'')+
       tag(702,y+39,show(percent(v),intro),ivory);
   }).join('')+track(404,u);
 plan(52,'Empty ground wins?','Compare whole-image accuracy and foreground recall under severe class imbalance.',imbalance,
   Q(0,'One of 100 pixels is foreground. Predicting background everywhere gets what foreground recall?',
     '0%','99%','100%','The only target pixel is missed.','Count successful positives.'),
   [['Target pixels in 100',2,5,20],['Prediction','All background','All targets plus 5 extras']],tData('Increase the target area.','Report every target with extras.',2,'Compare a larger patch.'),
   (a,b)=>{const n=[2,5,20][a],m=tally(100,seq(n),b?seq(n+5):[]);
     return [{m},[['True foreground',n],['Predicted foreground',b?n+5:0],...measure(m)]];},
   'Change the target area. Compare overall accuracy, foreground recall and foreground IoU, including ties in accuracy.',
   'Recall divides correct positives by true foreground. An all-background answer has no positive predictions. Its precision is undefined here and omitted. All examples include true foreground.',
   N('A mask has 5 target pixels and 95 background pixels. All predictions are background. Overall accuracy?',95,'%','The 95 background pixels are the only correct answers.','Use all pixels in the denominator.'),
   (i,r)=>{const total=100*(i+2),n=(i+2)*(i%2?4:2),tp=r?n/2:0;
     return story(`A mask has ${total} pixels, including ${n} true foreground pixels. ${r?'The model finds exactly half the targets and adds no false positives.':'The model labels every pixel background.'}`,
       N('Number of correct predictions?',total-(n-tp),'pixels','Only the missed foreground reduces accuracy here.','Count correct background and true positives.'),
       N('Overall accuracy?',pct(total-n+tp,total),'%','Use every pixel in the denominator.','One hundred times correct divided by total.'),
       N('Foreground recall?',pct(tp,n),'%','Restrict the denominator to true foreground.','Which targets were recovered?'),imbalance(i));},
   rateBars);
 const boundaryRule=i=>Q(i,'Why inspect boundaries in addition to region overlap?',
   'A local edge displacement can hide within a large interior','Boundaries determine every class label automatically','Only total image size affects an edge error',
   'A large interior can dominate overlap. A boundary position measures where an edge actually lies.','Compare an endpoint with the entire interval.');
 const stripBox=(left,right,y,c,u)=>{
   const x=j=>155+j*63;
   return series(9,j=>line([x(j),y-22],[x(j),y+22],edge,2))+line([x(0),y],[x(8),y],edge,3)+
     line([x(left),y],[x(right),y],c,15)+circle([x(left),y],12,c,navy,4)+circle([x(right),y],12,c,navy,4)+
     pulse([x(right),y],u,18,c);
 };
 plan(53,'The shoreline edge','Measure a boundary offset and compare it with the overlap of two intervals.',boundaryRule,
   Q(2,'A shoreline endpoint is predicted at 12 instead of 10. What is its absolute offset?',
     '2 pixels','12 pixels','22 pixels','The discrepancy is the absolute difference in position.','Compare endpoint coordinates.'),
   [['Reference width',2,4,6],['Predicted shift',1,2]],tData('Extend the interior.','Double the displacement.',2,'Extend the interior again.'),
   (a,b)=>{const n=2+2*a,d=b+1;
     return [{n,d},[['Reference interval','[0, '+n+')'],['Prediction','['+d+', '+(n+d)+')'],['Offset of each endpoint',units(d,'pixel')],['Interval overlap',percent(pct(n-d,n+d))]]];},
   'Compare the top reference and lower prediction. Keep a displacement fixed while changing the width of the interior.',
   'This is a one-dimensional teaching example. Each interval includes the left endpoint and excludes the right. The two corresponding endpoints shift by the same amount. The overlap score divides common length by union length. It is distinct from full two-dimensional boundary evaluation.',
   N('Both endpoints move right by 3 pixels. Mean absolute error of the two corresponding endpoints?',3,'pixels','The two errors are both three.','Average the two distances.'),
   (i,r)=>{const n=6+3*i,d=i%2+1;
     return story(`A reference strip starts at 0 and has width ${n} pixels. ${r?'Only the right endpoint moves right':'The entire strip shifts right'} by ${units(d,'pixel')}. Measure continuous lengths.`,
       N('Common length?',r?n:n-d,'pixels','If only the far endpoint moves outward, the entire original interval remains inside.','Locate the two starts.'),
       N('Union length?',n+d,'pixels','The prediction extends the original right endpoint.','Measure from the leftmost to the rightmost point.'),
       N('Mean absolute offset across corresponding endpoints?',r?d/2:d,'pixels','Include an unmoved endpoint as zero.','Average the left and right errors.'),boundaryRule(i));},
   ({n,d},u,k,intro)=>cap('Endpoint displacement')+tag(94,159,'True',aqua)+tag(94,279,'Model',amber)+
     stripBox(0,n,149,aqua,u)+stripBox(d,n+d,269,amber,u)+series(9,j=>codeLine(155+63*j,345,j))+result('Shift   '+units(d,'pixel'),intro));
 const compareMask=i=>Q(i,'Which evidence directly tests whether a rare region was recovered?',
   'Foreground overlap and misses alongside accuracy','Only the total pixel count','Only the amount of empty ground',
   'An all-background answer can be accurate on most pixels without localizing the foreground. Check both coverage and false positives.','Use the region of interest as well as the complete image.');
 plan(54,'Audit the mineral map','Compare two models on rare targets using accuracy, recall and foreground IoU.',compareMask,
   Q(0,'A model misses every target pixel but labels most of the background correctly. Has it recovered the target?',
     'No','Yes','Only when the image is large','There is no shared target region.','Look for true positives.'),
   [['Reference pixels per 100',2,4,8],['Model','A   empty','B   broad']],tData('Test A on four target pixels.','Test B on the same image.',2,'Compare a larger target.'),
   (a,b)=>{const n=[2,4,8][a],m=tally(100,seq(n),b?seq(n+6):[]);
     return [{m},[['Reference pixels',n],['Predicted pixels',b?n+6:0],...measure(m)]];},
   'Compare both models on the same reference before changing target prevalence. B reports the whole target plus six extra pixels.',
   'Each scene contains 100 pixels. A always predicts empty. B has perfect foreground recall but imperfect precision. A high background score alone cannot demonstrate recovery of the region.',
   N('Four true pixels. All four plus four extra are predicted. Foreground IoU?',50,'%','The intersection is four and the union is eight.','Count extras in the union.'),
   (i,r)=>{const n=(i+2)*4,total=25*n,hit=r?n/2:n,extra=i%2?2*n:n/2,correct=total-n+hit-extra;
     return story(`A ${total}-pixel image has ${n} target pixels. A predicts only background. B covers ${hit} of the true targets and marks ${extra} background pixels as foreground. Compare the same reference mask.`,
       N('Correct pixels for B?',correct,'pixels','Each miss and each false positive is one error.','Count the two error types separately.'),
       choose(i,'B accuracy compared with A?',switchLabels,compare(correct,total-n),'Compare total errors on the same image.','A misses every target and has no extra positives.'),
       N('Foreground recall for B?',pct(hit,n),'%','Recall compares hits with the true target count.','Do not include background pixels in this denominator.'),
       N('Union size for B and the reference?',n+extra,'pixels','Add the false positives to the whole reference region.','Include true target pixels that B missed.'),compareMask(i),imbalance(i));},
   rateBars);


 // 6 · Split by independent scenes and assess the limits of a conclusion.
 const splitRule=i=>Q(i,'Which split best tests new terrain when many images share a landscape?',
   'Assign whole regions to separate development and test sets','Scatter adjacent frames from each region across both sets','Use identical frames twice with new file names',
   'Nearby images can share landmarks, viewpoint and illumination. A region holdout tests performance beyond those familiar scenes.','What is the independent unit for the stated claim?');
 const partitions=['AABBCCDD','ABCDABCD','AABCBCDD'];
 const overlapIDs=(a,b)=>Array.from(new Set(a)).filter(t=>b.includes(t));
 plan(61,'A different hillside','Distinguish unseen frames from genuinely held-out regions.',splitRule,
   Q(1,'Two adjacent frames of the same landscape enter training and testing separately. Is the test terrain unseen?',
     'No','Yes','Only if compression changes','The same landscape is represented during development.','Identify what the split should hold out.'),
   [['Archive split','Grouped','Interleaved','Partial'],['Inspect row','Development','Test']],tData('Inspect development on an interleaved split.','Inspect its test row.',2,'Check partial overlap.'),
   (a,b)=>{const left=partitions[a].slice(0,4),right=partitions[a].slice(4),shared=overlapIDs(left,right);
     return [{left,right,shared},[['Development regions',seqText([...left])],['Test regions',seqText([...right])],['Shared regions',shared.join(', ')||'None'],['Test frames on new terrain',[...right].filter(v=>!left.includes(v)).length]]];},
   'Each letter names a landscape. Each card is a different frame. Inspect which landscape letters appear in both rows.',
   'Hold out whole terrain regions to assess a new-region claim. Separate development data should guide model and threshold choices. A final evaluation set must remain outside that selection process.',
   N('Development regions A and B. Test frames from B, C and C. How many test frames show unseen terrain?',2,'frames','Both C images are in a region absent from development.','Count frames from new regions, not distinct regions.'),
   (i,r)=>{const n=2*i+5,k=i%2+1;
     return story(`A test set has ${n} regions and ${r?4:3} distinct frames per region. Exactly ${k} of those regions also appeared during development. ${r?'Remove every overlapping region before final evaluation.':'Count the original region-clean subset.'}`,
       N('Distinct new regions available?',n-k,'regions','Subtract the shared terrain IDs.','Treat the regions as groups.'),
       N('Test frames supported by new terrain?',(n-k)*(r?4:3),'frames','Each remaining region supplies all its frames.','Use only disjoint regions.'),splitRule(i));},
   ({left,right,b,shared},u,k,intro)=>cap('Compare landscape IDs')+[left,right].map((row,j)=>{
     const y=153+133*j;return tag(128,y+10,j?'Test':'Develop',ivory)+[...row].map((name,h)=>{
       const x=302+122*h;
       return badge([x,y],name,j===b?amber:aqua,38)+(j===b?pulse([x,y],u,42):'');
     }).join('');
   }).join('')+result('Shared regions   '+shared.length,intro));
 const lightingRule=i=>Q(i,'Which comparison isolates the effect of a simulated brightness change on a fixed detector?',
   'Use paired versions of each source and change only brightness','Compare different terrains with different lighting','Adjust thresholds independently on both test sets',
   'A paired intervention with the same targets and fixed decision rule isolates this particular change. It cannot establish robustness to all real lighting conditions.','Keep scene, annotations and detector unchanged.');
 const rocks=(n,u)=>field()+series(5,j=>{
   const x=159+118*j,y=213+(j%2?26:-27),r=32+(j%3)*6,c=gray(n[j]);
   return circle([x,y],r,c,c,4)+circle([x+5,y+6],r*.74,edge,navy,2)+tag(x,304,n[j],white)+
      (j===2?pulse([x,y],u,r+8):'');
 });
 plan(62,'Dusk on the ridge','Measure paired recall under one controlled brightness change with the detector held fixed.',lightingRule,
   Q(0,'A dimmer test image also comes from a different region. Can a recall change be attributed to lighting alone?',
     'No','Yes','Only if recall improves','Terrain and illumination both changed.','Identify other changed conditions.'),
   [['Scene brightness','Original','Subtract 20','Subtract 40'],['Detector threshold',80,100]],tData('Dim the same scene.','Use a second detector.',2,'Dim the second detector’s scene further.'),
   (a,b)=>{const x=[70,90,100,120,140].map(t=>t-20*a),limit=b?100:80,seen=x.filter(v=>v>=limit).length;
     return [{x,limit,seen},[['True features',5],['Observed intensities',seqText(x)],['Decision','At least '+limit],['Recovered',seen],['Recall',pct(seen,5)+'%']]];},
   'Hold the threshold fixed and compare the same five features in two simulated lighting conditions. The ring simply identifies the center feature.',
   'Each feature is considered at a known location. The score equals the displayed intensity. A fixed threshold produces a detection at or above its value. This simplified detector has no background candidates. The intensity change is a synthetic offset.',
   N('Five real landmarks. Three remain detected in dim light. Recall?',60,'%','Three of five true features are found.','Divide by all true landmarks.'),
   (i,r)=>{const n=10*(3+i),hits=8*(i+3),late=(i%2?7:6)*(i+3),rec=r?2*(i+3):0;
     return story(`A fixed detector sees the same ${n} labeled targets in both renderings. It finds ${hits} at original brightness and ${late} in dim light. ${r?'A third, brighter rendering recovers '+rec+' additional detections relative to dim light without losses. Evaluate that third rendering.':'Evaluate the dim rendering.'}`,
       N('Detected count for the requested condition?',late+rec,'targets','Apply any stated recovery to the dim result.','Check which rendering is requested.'),
       N('Requested recall minus original recall?',100*(late+rec-hits)/n,'percentage points','Subtract the original percentage from the requested one. The denominator is shared.','A loss is a negative change.'),lightingRule(i));},
   ({x,limit,seen},u,k,intro)=>cap('Fixed threshold   '+limit)+rocks(x,u)+result(seen+' of 5 found',intro));
 const attributionRule=i=>Q(i,'What can a bright patch on a saliency map establish by itself?',
   'It indicates attribution under that method, with no causal proof','It proves the object caused the prediction','It certifies correct classification on new terrain',
   'Attribution methods can highlight features for reasons other than learned object identity. Compare suitable perturbations and sanity checks before making stronger claims.','Ask what the visualization actually measures.');
 plan(63,'Question a heat map','Compare a highlighted location with a control patch under a measured masking test.',attributionRule,
   Q(0,'The highlighted region is covered and the output score changes. Does that prove the model learned the intended concept?',
     'No','Yes','Only if every image has one highlight','Covering a region can change unrelated cues or introduce artifacts.','Separate an intervention result from its explanation.'),
   [['Region covered','Target','Sky','Ground'],['Model response','First','Second']],tData('Cover an equally sized sky patch.','Use the second response table.',0,'Cover the highlighted target again.'),
   (a,b)=>{const now=[[42,78,70],[79,43,71]][b][a];
     return [{now},[['Original score',80],['Masked score',now],['Drop in points',80-now],['Displayed highlight','Target in both maps']]];},
   'Compare the same highlight with two response tables. Change only which patch is hidden and compare the score drop.',
   'These are fictional fixed response tables in arbitrary score units. A larger change under a particular mask indicates sensitivity to that intervention. The model may also respond to the mask itself. A highlight cannot establish the cause of a decision.',
   N('A score changes from 80 to 68 after masking. Drop in points?',12,'points','Subtract the masked score from the original.','Keep scores and percentages separate.'),
   (i,r)=>{const n=24+3*i,x=8+i,y=x+(i%2?2:-2),d=n-y,other=n-x+(i%2?1:-1);
     return story(`A deterministic model has score ${n} in arbitrary units. Covering the highlighted patch leaves ${x}. An equal-area control patch leaves ${y}. ${r?'A second model has the same highlight but a drop of '+other+' at the highlighted patch. Compare the two highlighted-patch drops.':'Compare the two drops for this model.'}`,
       N('First model drop at the highlight?',n-x,'points','Subtract the masked score in that model.','Use the original score as baseline.'),
       N('First model drop under its control mask?',d,'points','Compare the separate control run to the same original baseline.','Use the score for the equal-area control.'),
       choose(i,'First highlighted drop compared with '+(r?'the second model’s highlighted drop?':'its control drop?'),switchLabels,compare(n-x,r?other:d),'Compare each change against its own baseline. A larger change is evidence about this test only.','Use the specified reference drop.'),attributionRule(i));},
   ({a,b,now},u,k,intro)=>cap('Model '+(b?'B':'A')+'   ·   mask '+['target','sky','ground'][a])+field()+
     region([[83,285],[246,216],[505,258],[715,196],[715,330],[83,330]],edge,'#4a4641')+
     crater(345,222,43)+circle([345,222],64,amber,'none',6)+pulse([345,222],u,69,amber)+
     panel([297,515,125][a],[174,105,230][a],96,96,white,navy)+result('Score   80 → '+now,intro));
 const regionRule=i=>Q(i,'What limits a claim based on one untouched terrain region?',
   'Other regions may differ even with many frames from this one','A single region always represents every landscape','A high score rules out every future failure',
   'An independent test estimates performance in the sampled setting. New kinds of terrain and conditions require separate evidence.','How many independently sampled landscapes were tested?');
 const trials=[[9,6],[8,8],[7,9]];
 plan(64,'An unseen coast','Keep regions disjoint, freeze the decision rule and compare reference coverage under a region change.',regionRule,
   Q(1,'After selecting the threshold using a region’s labels, can that same region be described as untouched final evidence?',
     'No','Yes','Only with many frames','Selection has used information from those labels. Reserve independent evaluation data.','Identify which observations influenced development.'),
   [['Frozen detector','A','B','C'],['Region','Development','Held-out coast']],tData('Inspect B on development.','Evaluate B at the coast.',2,'Compare a separate frozen proposal.'),
   (a,b)=>{const scores=trials[a],v=scores[b];
     return [{scores,v},[['Detector','ABC'[a]],['Region',b?'Coast':'Development'],['Labeled objects',10],['Matched objects',v],['Recall',v*10+'%'],['Coast minus development',(scores[1]-scores[0])*10+' percentage points']]];},
   'Pin the development result and compare the coast for the same detector. Review all three predeclared detectors without tuning on the coast.',
   'Each fixed detector is evaluated once per fictional region. No regions overlap. Comparing predeclared reports is descriptive. Choosing a new winner based on the coast would make it development data for that later decision. A separate new region would then be needed for a fresh final estimate.',
   N('Development recall is 90%. Unseen terrain recall is 70%. Unseen minus development?',-20,'percentage points','Subtract ninety from seventy.','Keep a negative sign for a decline.'),
   (i,r)=>{const n=10*(i+2),dev=8*(i+2),held=(i%2?9:6)*(i+2),h2=r?7*(i+2):0,combined=r?2*n:n;
     return story(`One frozen detector recovered ${dev} of ${n} reference objects in development. On an unseen region it recovered ${held} of ${n}. ${r?'In a second unseen region it recovered '+h2+' of '+n+'. Pool only the two unseen regions.':'Use only the unseen region for testing.'} No terrain IDs overlap and no settings were tuned on these regions.`,
       N('Matched objects in the held-out evidence?',held+h2,'objects','Include exactly the designated unseen regions.','Do not add development matches.'),
       N('Held-out recall?',pct(held+h2,combined),'%','Divide unseen matches by unseen reference objects.','Pool counts first.'),
       N('Held-out minus development recall?',pct(held+h2,combined)-pct(dev,n),'percentage points','Compute recall separately in the two partitions.','Subtract the development percentage last.'),regionRule(i),splitRule(i));},
   ({a,b,v},u,k,intro)=>cap('Detector '+'ABC'[a]+'   ·   '+(b?'coast':'development'))+
     series(10,j=>{const p=[131+134*(j%5),147+151*Math.floor(j/5)];
       return crater(...p,36)+(j<v?outline([p[0]-49,p[1]-49,98,98],true):'');
     })+track(368,u)+result(v+' of 10 matched',intro));

})(typeof window==='undefined'?globalThis:window);
