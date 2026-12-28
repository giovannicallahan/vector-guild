/* Analytical Chemistry · U03-P04. Finite examples use synthetic data. Every
   demonstration is a deterministic function of the controls and time. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 function Q(i,ask,key,b,c,why,clue){
   const answer=(i+ask.length)%3,options=i%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const work=(scene,...questions)=>({scene,questions});
 const ctrl=(id,label,...options)=>({id,label,options:options.map(String),initial:0});
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const round=x=>Number(x.toFixed(3));
 const T='#80f5df',A='#ffc572',V='#c7a6ff',B='#9bbbdf',W='#f4f8ff',D='#40678a',K='#0a162e';
 const escape=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const xy=p=>p.map(round).join(' ');
 const path=(d,color=T,width=4,fill='none',dash='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const seg=(a,b,c,d,e)=>path('M'+xy(a)+'L'+xy(b),c,d,'none',e);
 const disk=([x,y],r,fill='none',s=D,k=2)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+round(r)+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const pin=(p,c=T)=>disk(p,12,'none',c,1)+disk(p,7,c,K)+disk([p[0]-2,p[1]-2],2,W,'none');
 const diamond=([x,y],c=A)=>path('M'+xy([x-10,y])+'l10 -10 10 10 -10 10Z',K,1,c);
 const label=(x,y,s,c=W,sz=26)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+sz+'" font-weight="650">'+escape(s)+'</text>';
 const info=(x,items)=>items.map(([key,value],i)=>label(x,108+i*119,key,B,23)+label(x,152+i*119,value,i?A:T,31)).join('');
 const device=(title,graphic,reading,rows)=>({title,graphic,reading,rows});
 const frame=[[0,0],[1,0],[1,1],[2,2]];
 function install(code,title,goal,cues,predict,reason,u,v,note,task,visual,guide,transfer,advanced,sequence=frame){
   const id='U03-P04-C0'+String(code)[0]+'-'+(code%10===4?'CAP':'T0'+code%10);
   const controls=[u,v],lines=cues.split('|');
   const pairs=vals=>controls.map(c=>Number.isInteger(vals?.[c.id])&&c.options[vals[c.id]]!==undefined?vals[c.id]:0);
   const trials=sequence.slice(1).map(([a,b])=>({values:{[u.id]:a,[v.id]:b},label:u.label+' · '+u.options[a]+' / '+v.label+' · '+v.options[b]}));
   const base='ana'+code;
   const panel='<defs><radialGradient id="'+base+'" cx="22%" cy="21%" r="92%"><stop stop-color="#203f54"/><stop offset=".65" stop-color="#101832"/><stop offset="1" stop-color="#050e24"/></radialGradient></defs>'+
     path('M0 0H640V360H0Z',K,1,'url(#'+base+')')+
     '<g opacity=".44">'+repeat(29,i=>disk([5+(193*i)%624,60+(137*i)%231],i%5===0?2:1,B,'none'))+'</g>'+
     seg([23,53],[617,53],D,2)+seg([23,303],[617,303],D,2);
   const index=i=>Number.isSafeInteger(i)&&i>=0?i%180:0;
   bank[id]={id,city:id,title,goal,subject:'Analytical Chemistry',lines,controls,trials,
    prediction:Q(code,...predict),reason:Q(code+1,...reason),guide,
    transfer:i=>transfer(index(i)),advanced:i=>advanced(index(i)),
    experiment(values){
      const [a,b]=pairs(values),d=visual(a,b,1);
      return {rows:d.rows,ready:true,task,note,model:{a,b}};
    },
    draw({mode='intro',values={},time=0,motion=true}={}){
      const intro=mode==='intro',t=Number.isFinite(time)?Math.min(15.999,Math.max(time,0)):0,j=Math.floor(t/4),p=intro&&motion?t%4/4:1;
      const [a,b]=intro?sequence[j]:pairs(values),d=visual(a,b,p);
      return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 640 360" font-family="system-ui,sans-serif">'+
        panel+label(320,37,d.title,W,28)+d.graphic+
        (intro?repeat(4,k=>seg([133+k*96,332],[203+k*96,332],k===j?T:D,6))+pin([133+j*96+70*p,332],W):label(320,340,d.reading,W,26))+'</svg>';
    }};
 }

 const range=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const yes=x=>x?'Yes':'No';
 const rangeControl=(...args)=>({...ctrl(...args),type:'range'});
 const slab=(x,y,w,h,color=K,s=D)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+color+'" stroke="'+s+'" stroke-width="2"/>';
 const oval=(x,y,rx,ry,c,w=4)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';

 const format=x=>Math.abs(x)<1e-10?'0':String(+x.toPrecision(6)).replace('-','−');
 const rows=items=>items.map(([s,n])=>[s,typeof n==='number'?format(n):n]);
 const plot=(f,n,color,width=4,dash='')=>path('M'+xy(f(0))+repeat(n,j=>'L'+xy(f((j+1)/n))),color,width,'none',dash);

 const sign=n=>n>0?'+'+format(n):format(n);
 const transferSign=i=>(i%2?-1:1);
 function arrow(x,y,u,v,c=T,width=5){
   const norm=Math.hypot(u,v);
   if(norm<1)return disk([x,y],6,K,c,3);
   const dx=u/norm,dy=v/norm,h=Math.min(14,norm*.5),a=x+u,b=y+v;
   return seg([x,y],[a-h*dx,b-h*dy],c,width)+path('M'+xy([a,b])+'L'+xy([a-h*dx-h*dy*.55,b-h*dy+h*dx*.55])+'L'+xy([a-h*dx+h*dy*.55,b-h*dy-h*dx*.55])+'Z',c,1,c);
 }


 const unit=(ask,n,why,clue)=>N(ask,n,'signal units',why,clue);
 const dye=(ask,n,why,clue)=>N(ask,n,'dye units',why,clue);
 const pct=(ask,n,why,clue)=>N(ask,n,'%',why,clue);
 const group=(ask,n,why,clue)=>N(ask,n,'cells',why,clue);
 const mean=xs=>sum(xs)/xs.length;
 const roundoff=x=>Math.round(x*1e6)/1e6;
 const textValues=xs=>xs.map(format).join(', ');
 const binary=(i,ask,ok,why,clue)=>Q(i,ask,ok?'Yes':'No',ok?'No':'Yes','The rule supplies no way to decide.',why,clue);
 const inspect='Each virtual cell contains the same volume. Dye units denote relative concentration on a fixed scale. ';
 function standardPlot(x0,x1,y0,y1,axis){
   const x=u=>59+288*(u-x0)/(x1-x0),y=v=>251-157*(v-y0)/(y1-y0);
   const at=(u,v)=>[x(u),y(v)];
   const grid=slab(47,81,313,183,'#08192c')+
     repeat(7,k=>seg([59+k*48,90],[59+k*48,254],D,1,'4 6'))+
     repeat(5,k=>seg([56,94+k*39.25],[349,94+k*39.25],D,1,'4 6'))+
     (y0<=0&&y1>=0?seg(at(x0,0),at(x1,0),B,2):'')+label(203,290,axis,B,22);
   const curve=(fn,c=T,k=4,d='')=>plot(t=>{const u=x0+(x1-x0)*t;return at(u,fn(u));},144,c,k,d);
   const points=(xs,ys,c=T)=>xs.map((u,j)=>pin(at(u,ys[j]),c)).join('');
   const cursor=(p,fn,c=A)=>{const t=x0+(x1-x0)*p;return diamond(at(t,fn(t)),c);};
   return {grid,at,curve,points,cursor,x,y};
 }
 function sectionMap(nx,ny,bright,sampled,p){
   let g='';
   for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
     const X=53+x*highest(nx),Y=84+y*187/ny,k=y*nx+x;
     const h=175/ny,w=highest(nx)-5;
     g+=slab(X,Y,w,h,bright(k)?'#236781':'#182747',sampled(k)?A:D);
     if(sampled(k))g+=disk([X+w/2,Y+h/2],6,A,K);
   }
   return g+seg([45+294*p,79],[45+294*p,273],T,3,'4 5');
 }
 const highest=nx=>292/nx;
 const meters=(values,cap,p)=>values.map(([name,v],j)=>{
   const y=105+j*74;
   return label(95,y+7,name,B,21)+seg([156,y],[328,y],D,5)+seg([156,y],[156+172*v*p/cap,y],j===1?A:T,8)+pin([156+172*v*p/cap,y],W);
 }).join('');

 // Samples. Define the target before comparing the instrument output.
 install(11,'The missing cells','Distinguish the target population, the available sampling frame and the selected sample.',
  'A blue panel holds sixteen cells.|The catalog lists only some of them.|Gold dots show which cells were read.|Which cells had no chance at all?',
  ['A catalog omits one row of a panel. Can a random draw from that list select the missing row?','No','Yes, if repeated often','Only with a precise detector','Any omitted item has zero selection probability.','Identify what the draw can address.'],
  ['Why define the target before counting coverage?','Coverage depends on which cells should be represented.','Every list covers every target.','The detector defines the target automatically.','Coverage compares eligible entries with the intended population.','Read the question the survey must answer.'],
  ctrl('frame','Catalog coverage','Top two rows','Top three rows','All rows'),rangeControl('read','Readings from list','2 cells','4 cells','8 cells'),
  inspect+'The target is all sixteen cells. Teal cells form the catalog, called the sampling frame. Dots mark distinct selected cells from a fixed example draw. A cell outside the frame cannot be selected using that list.',
  'Increase the number of readings without expanding the frame. Then include the missing rows.',
  (a,b,p)=>{
    const n=8+4*a,k=2**(b+1),selected=range(k,j=>(5*j+1)%n);
    const g=sectionMap(4,4,j=>j<n,j=>selected.includes(j),p)+info(489,[['In frame',n],['Selected',k]]);
    return device('Target   ·   sixteen cells',g,'Frame coverage   '+100*n/16+'%',rows([['Target',16],['In frame',n],['Selected',k],['Never eligible',16-n],['Coverage (%)',100*n/16]]));
  },
  [group('Sixteen cells are targeted. Twelve appear on the list and four are read. How many have zero chance under this list?',4,'Subtract the listed count from the target.','Unsampled and unavailable are different.'),
   Q(1,'What corrects the omission?','Include the missing cells in the frame.','Read one listed cell more often.','Change the display brightness.','Only an expanded frame gives omitted cells a chance.','Check eligibility.')],
  i=>{
    const n=i+4;
    return work('A target has '+5*n+' distinct cells. A list contains '+4*n+' of them. A random draw selects '+n+' entries without replacement.',
      group('Cells absent from the frame?',n,'Subtract the number listed from the target.','The draw size does not alter eligibility.'),
      group('Listed cells still unread?',3*n,'Subtract the sample count from the frame count.','Count only eligible cells.'),
      Q(i,'Can repeated draws from this unchanged list fix the omission?','No, unlisted cells remain unreachable.','Yes, large samples erase omissions.','Yes, if a reference is precise.','More draws can cover the list but cannot expand it.','Inspect the frame boundary.'));
  },
  i=>{
    const n=i+6,k=i+2;
    return work('A list has '+(n+k)+' entries for '+(n+3)+' target cells. There are '+k+' extra duplicate entries beyond the first copy of each listed cell. No other entries are invalid.',
      group('Distinct listed cells?',n,'Subtract redundant entries.','Do not count duplicates twice.'),
      Q(i,'Could a uniform draw of entries overrepresent duplicated cells?','Yes, multiple entries give more chances.','No, equal entry probabilities imply equal cell probabilities.','Only if the detector drifts.','The sampling unit is the underlying cell.','Count the chances for one cell.'));
  });
 install(12,'A weighted display','Compare a group-balanced sample with the volume-weighted target mean.',
  'The panel has two colored regions.|Their sizes change across the display.|Our reader visits both regions equally often.|Would an ordinary average represent every cell?',
  ['A small bright region is sampled as often as a large dark region. Which gets too much weight in an unweighted cell mean?','The smaller region','The larger region','Neither ever can','Half the readings come from less than half the target.','Compare target shares with sample shares.'],
  ['When can group means be combined using target shares?','When each group mean represents its own group','Whenever one group is missing','Only when groups are identical','Weighting cannot repair unknown within-group bias by itself.','Check representation inside each group.'],
  ctrl('bright','Bright share of target','25%','50%','75%'),ctrl('sample','Bright share of readings','25%','50%','75%'),
  inspect+'Bright cells all read 10 and dark cells all read 2. Four selected cells give the gold dots. The target average uses actual target shares. In real sampling, the within-region estimates must also be defensible.',
  'Match the target shares, then oversample one region. Compare sample and target means.',
  (a,b,p)=>{
    const h=(a+1)*4,k=b+1,x=2+2*(a+1),y=2+2*k;
    const g=sectionMap(4,4,j=>j<h,j=>j<k||j>=h&&j<h+4-k,p)+info(486,[['Sample',y],['Target',x]]);
    return device('Dye readings   ·   10 and 2',g,'Sample minus target   '+sign(y-x),rows([['Bright cells',h],['Bright readings',k],['Unweighted sample',y],['Target mean',x],['Difference',y-x]]));
  },
  [dye('One quarter of the target reads 10, the rest reads 2. Target mean?',4,'One quarter times ten plus three quarters times two gives four.','Weight by target share.'),
   Q(0,'An even sample from each region gives six. Why is it high?','The bright region is overrepresented.','The instrument cannot read dark cells.','Averages always increase.','The bright share doubled from one quarter to one half.','Compare the two group proportions.')],
  i=>{
    const x=i+2,y=x+8;
    return work('Equal-volume cells form two uniform regions. One quarter read '+y+' dye units and three quarters read '+x+'. Sampling takes equal numbers from each.',
      dye('Target mean?',x+2,'Weight each level by its population fraction.','Picture one bright cell beside three darker cells.'),
      Q(i,'How does the unweighted sample mean compare?','Too high','Too low','Exactly equal','It puts half the weight on the higher level.','Compare target and sample shares.'));
  },
  i=>{
    const x=i+3,y=x+4;
    return work('A representative estimate is '+x+' for one region and '+y+' for another. Their cell counts are 3 and 1, all of equal volume. The second estimate uses more repeat scans.',
      dye('Estimated overall mean for these four cells?',x+1,'Weight by the number of target cells.','Repeating a scan does not create a new cell.'),
      Q(i,'What if the first estimate came only from its brightest cell?','Target weights alone might not remove that bias.','The weighted result is automatically exact.','Use only the second region.','The group estimate itself could be biased.','Inspect selection within each group.'));
  });
 install(13,'The blank channel','Separate an additive background signal from the response attributed to dye.',
  'A blank contains no target dye.|The sensor still reports a signal.|Compare that background with the sample channel.|Which part belongs to the dye?',
  ['A sample reads 12 and a matched blank reads 3. Additive net signal?', '9','15','4','Remove the shared background once.','Subtract a matched blank.'],
  ['Why should the blank resemble the sample apart from dye?','Other contributions should match.','A blank must contain extra dye.','Every liquid has identical background.','An unmatched background can leave a residual offset.','Control other sources of signal.'],
  ctrl('blank','Blank signal','0','2','4'),ctrl('dye','Dye contribution','3','6','9'),
  'The simulated sensor adds a constant background to the dye response. A matched blank contains the same background and no target dye. Subtraction removes that offset. This operation does not correct a changing response slope.',
  'Raise the blank at fixed dye contribution. Compare raw readings and corrected signals.',
  (a,b,p)=>{
    const z=2*a,x=3*(b+1);
    const g=meters([['Raw',x+z],['Blank',z],['Net',x]],13,p)+info(487,[['Raw',x+z],['Net',x]]);
    return device('Matched blank',g,'Background   '+z+' signal units',rows([['Raw',x+z],['Blank',z],['Net',x]]));
  },
  [unit('Raw signal 11 and matched blank 2. Corrected signal?',9,'Remove two additive signal units.','Subtract once.'),
   Q(1,'Which problem survives blank subtraction?','A changed sensitivity to dye','A perfectly matched constant offset','Only the color of the display','Sensitivity multiplies concentration.','Distinguish slope from intercept.')],
  i=>{
    const z=1+i%4,n=i+3;
    return work('A virtual colorimeter reads '+(n+z)+' signal units. A matched blank reads '+z+'. Assume a stable additive background.',
      unit('Net response?',n,'Subtract the background.','Use the blank once.'),
      Q(i,'What evidence does the nonzero blank supply?','A signal can occur without target dye.','The sample must be pure dye.','The calibration slope is exactly one.','Background response exists at zero target.','Consider what is absent from the blank.'));
  },
  i=>{
    const z=i+2;
    return work('An instrument reports a raw signal of '+(2*z+3)+' units. Software has already removed a '+z+' unit matched blank. A second analyst removes it again.',
      unit('Error in the final result relative to the correct net response, with sign?',-z,'The extra subtraction shifts the result downward by the blank.','Compare one subtraction with two.'),
      Q(i,'Which record would prevent the error?','A log identifying whether blank correction was applied','Only the final number','Only a photo of the sensor','Processing history identifies the current stage of a measurement.','Distinguish raw from corrected.'));
  });
 const districts=ctrl('plan','Route','Upper edge only','One from each row','All cells');
 install(14,'The collection map','Locate sampling bias by comparing a planned route with a known full map.',
  'The collection route follows a convenient edge.|Interior cells may contain different amounts.|Move the route across the whole map.|Which readings answer the original question?',
  ['A high-reading edge is sampled exclusively. What happens to the estimate of the whole map?','It is too high.','It is too low.','Repeated scans necessarily repair it.','The sample omits lower interior values.','Identify the unvisited region.'],
  ['What lets us quantify bias in this simulation?','The complete map is known.','The sample is small.','Every detector is noisy.','Both the route average and target are available here.','Consider which information is usually missing.'],
  districts,ctrl('edge','Top edge reading','2','6','10'),
  inspect+'The upper row reads the chosen edge value. Every other cell reads 2. Rows are internally uniform. All readings are exact. Bias here is the deterministic route mean minus the full target mean. One-per-row sampling can miss patterns within a row in a less uniform model.',
  'Keep a bright edge fixed. Compare the edge-only route, the row route and full coverage.',
  (a,b,p)=>{
    const h=2+4*b,t=2+b,s=a===0?h:t,k=j=>a===0?j<4:a===1?j%5===0:true;
    const g=sectionMap(4,4,j=>b>0&&j<4,k,p)+info(484,[['Route',s],['Target',t]]);
    return device('Top edge   ·   '+h+' dye units',g,'Bias   '+sign(s-t)+' dye units',rows([['Route',districts.options[a]],['Upper reading',h],['Readings',a===2?16:4],['Route mean',s],['Full mean',t],['Bias',s-t]]));
  },
  [dye('Four of sixteen cells read 10 and the rest read 2. Signed bias from sampling only the four bright cells?',6,'The target mean is four. Ten minus four gives six.','Compare the route to the population.'),
   Q(1,'Why can one reading per row work exactly here?','Rows have equal size and each is uniform.','Every map is uniform.','A diagonal is always unbiased.','One cell captures its entire row here.','Check the map assumptions.')],
  i=>{
    const n=i+4,h=n+4*(1+i%4);
    return work('A map has 4 equal rows. Every cell on the top row reads '+h+' dye units. All other cells read '+n+'. The route takes only top-row readings.',
      dye('Full map mean?',(h+3*n)/4,'Average all four row means.','Include three lower rows.'),
      dye('Signed route bias?',3*(h-n)/4,'Subtract the map mean from the upper level.','Use route minus target.'),
      Q(i,'Which change targets the design problem?','Cover every row with a representative selection.','Repeat one edge reading.','Round to more digits.','The omitted population needs coverage.','Inspect eligibility beyond the edge.'));
  },
  i=>{
    const n=2*i+4;
    return work('The map has two equal-sized uniform regions reading '+n+' and '+(2*n)+' dye units. The exact instrument scans one cell from the first region and three from the second.',
      dye('Signed unweighted bias?',n/4,'Compare a three-to-one sample with a one-to-one population.','Use sample minus target.'),
      Q(i,'Would another exact reading of each already selected cell remove the bias?','No, the region weights would stay wrong.','Yes, duplicates guarantee coverage.','Only if the numbers were rounded.','The design discrepancy survives repeated measurement.','Track the proportions.'));
  },[[0,0],[0,2],[1,2],[2,2]]);


 // Quality. Labels report sample standard deviation with n − 1.
 const center=ctrl('center','Mean level','8','10','12');
 const spread=rangeControl('spread','Step from mean','0.5','1','2');
 const sdNote='The three repeats are equally spaced around their mean. Sample standard deviation s is the square root of the sum of squared deviations divided by n − 1. For these triples s equals the step. ';
 function strip(m,h,p,target=10){
   const xs=[m-h,m,m+h],x=v=>49+28*(v-5);
   let g=seg([49,241],[329,241],B,2)+repeat(11,i=>seg([49+28*i,237],[49+28*i,247],D,2))+
     seg([x(target),80],[x(target),247],A,4,'4 5')+label(x(target),276,'Ref',A,22);
   xs.forEach((v,j)=>{g+=seg([x(m),112+j*51],[x(v),112+j*51],D,2)+pin([x(m)+p*(x(v)-x(m)),112+j*51],T);});
   return g;
 }
 const repeatQ=i=>Q(i,'What does tighter clustering establish under the same conditions?','Better repeatability','A smaller systematic error in every case','Proof of an exact reference value','Precision concerns agreement among repeats.','Distinguish spread from a displaced center.');
 install(21,'The repeatability strip','Compare measurement spread at the same or different mean.',
  'Three scans appear on one scale.|The gold line marks a reference.|Change their spread without shifting their center.|What does close agreement actually establish?',
  ['A tightly grouped set misses a reference. Can it still be precise?','Yes','No','Only when exactly equal','Repeated readings can cluster around the wrong value.','Check the spread alone.'],
  ['Which comparison best isolates short-term precision?','Repeat scans under unchanged conditions','Different samples on different systems','A single reading against the target','Repeatability keeps measurement conditions fixed.','Vary only the repeat.'],
  center,spread,sdNote+'The dotted reference is 10 signal units. Dots are three readings on a common horizontal scale. Judge repeatability by scatter.',
  'Shift the center while leaving the step fixed. Then reduce the step and compare standard deviations.',
  (a,b,p)=>{
    const m=8+2*a,h=[.5,1,2][b],xs=[m-h,m,m+h];
    return device('Same conditions   ·   three scans',strip(m,h,p)+info(482,[['Mean',m],['Sample s',h]]),
      'Readings   '+textValues(xs),rows([['Scans',textValues(xs)],['Mean',m],['Sample s',h],['Range',2*h]]));
  },
  [unit('Three repeats read 8, 10, 12. Sample standard deviation?',2,'Squared deviations sum to eight. Divide by two and take the square root.','Use n − 1.'),
   repeatQ(1)],
  i=>{
    const n=i+4,h=1+i%3;
    return work('Three repeat readings are '+(n-h)+', '+n+' and '+(n+h)+' signal units. Use the sample standard deviation.',
      unit('Sample mean?',n,'The outer values balance.','Sum and divide by three.'),
      unit('Sample standard deviation?',h,'For a symmetric triple the sample standard deviation equals the step from the center.','Use the two nonzero squared deviations.'),repeatQ(i));
  },
  i=>{
    const h=i+2;
    return work('A repeat set has sample standard deviation '+h+' units. A display multiplies every reading by 2 and then adds 5 units.',
      unit('Displayed sample standard deviation?',2*h,'Scale deviations by two. A common offset disappears on centering.','Compare transformed differences.'),
      Q(i,'Did this display change alone improve physical repeatability?','No, it only changed the reporting scale.','Yes, the mean increased.','Yes, the offset cancels uncertainty.','The underlying detector data did not change.','Separate measurement from display.'));
  });
 install(22,'The reference line','Estimate signed systematic offset from a reference and avoid calling one difference the full bias.',
  'A certified reference anchors the comparison.|Repeat readings fall on either side.|Shift the detector response together.|Which errors survive repeated measurement?',
  ['A mean reads 12 when a reference reads 10. Signed mean error?', 'Positive two','Negative two','Zero','Use measured minus reference.','Choose the sign from the direction of displacement.'],
  ['Why avoid claiming one reading establishes exact systematic bias?','Random variation can affect one result.','References can never help.','Precision always removes bias.','Bias concerns the expected result relative to a reference.','Consider repeat measurements.'],
  center,ctrl('ref','Reference','8','10','12'),
  'The line marks an assigned reference value. Estimated bias is mean minus reference. The simulated triplet has sample standard deviation one. Closeness to a reference and precision both matter when judging accuracy. Real reference values can have uncertainty.',
  'Move the mean toward the reference while keeping spread fixed. Reverse the offset and compare signed and absolute errors.',
  (a,b,p)=>{
    const m=8+2*a,r=8+2*b;
    return device('Reference comparison',strip(m,1,p,r)+info(484,[['Reference',r],['Mean',m]]),'Estimated bias   '+sign(m-r),
      rows([['Readings',textValues([m-1,m,m+1])],['Reference',r],['Mean',m],['Estimated bias',m-r],['Absolute mean error',Math.abs(m-r)]]));
  },
  [unit('Reference 12 and mean 8. Signed estimate of bias?',-4,'Eight minus twelve is negative four.','Use the reference second.'),
   Q(1,'Does matching a reference at a single level establish accuracy everywhere?','No, response can change with level.','Yes, regardless of slope.','Yes, if rounded.','A one-level comparison is local evidence.','Consider other parts of the range.')],
  i=>{
    const n=i+4,d=i+1,v=n+d;
    return work('A reference is assigned '+n+' units. Replicate readings are '+(v-1)+', '+v+' and '+(v+1)+'.',
      unit('Estimated bias?',d,'Subtract the assigned value from the repeat mean.','Average first.'),
      Q(i,'What is the direction of the mean discrepancy?','High','Low','Neither','A positive estimate means the readings run high on average.','Compare the two levels.'));
  },
  i=>{
    const n=i+3;
    return work('A zero-offset check reads zero. A standard assigned '+n+' units reads '+2*n+' units. Assume a proportional response through zero.',
      unit('Signed error predicted at an assigned level of '+3*n+' units?',3*n,'The response ratio is two. Subtract the true level from the predicted reading.','Check the slope before extrapolating.'),
      Q(i,'Would one additive offset correct both the zero and nonzero results?','No, their discrepancies differ.','Yes, repeat the zero.','Yes, subtract the high reading everywhere.','A slope error depends on level.','Compare offsets at both standards.'));
  });
 install(23,'How wide is uncertain','Propagate repeatability to a mean and distinguish common uncertainty from independent noise.',
  'Independent readings help estimate a mean.|One reference is shared by every reading.|Increase the number of repeat scans.|Which uncertainty remains in common?',
  ['For independent equal-variance repeats, quadrupling the count changes the standard uncertainty of their mean how?','It halves.','It falls fourfold.','It doubles.','Divide by the square root of the count.','Take the square root of four.'],
  ['Why can a shared reference contribution survive averaging?','The same reference affects every reading.','Every error is independent.','A reference is exact by definition.','Common uncertainty affects all readings together.','Ask what changes across repeats.'],
  ctrl('count','Independent repeats','1','4','16'),ctrl('common','Shared standard uncertainty','0','1','2'),
  'A single repeat has known standard deviation 4 signal units. Independent random errors give 4/√n for their mean. A common reference contribution u does not shrink. Assuming independence between reference and repeat errors, combine as √(16/n + u²). The bounds depict one standard uncertainty each way, with no confidence guarantee.',
  'Increase the number of repeats. Add a shared reference contribution and inspect the uncertainty floor.',
  (a,b,p)=>{
    const n=4**a,s=4/Math.sqrt(n),u=Math.hypot(s,b);
    let g=seg([190,82],[190,259],B,2,'4 5');
    for(const [j,v] of [s,b,u].entries()){
      const y=105+67*j,d=29*v*p;
      g+=seg([190-d,y],[190+d,y],j===2?A:T,j===2?7:4)+pin([190-d,y],W)+pin([190+d,y],W);
    }
    return device('Repeat   ·   shared   ·   combined',g+info(491,[['Count',n],['Combined',format(u)]]),
      'Repeat '+s+'   ·   Shared '+b,rows([['Count',n],['Repeat mean component',s],['Common component',b],['Combined standard uncertainty',u]]));
  },
  [unit('Sixteen independent repeats, single standard deviation 4 and no other component. Standard uncertainty of the mean?',1,'Divide four by the square root of sixteen.','Use a square root.'),
   Q(1,'Would a one-standard-uncertainty band always contain the true value?','No, it is not a guaranteed bound.','Yes, by definition.','Only for very large readings.','Coverage depends on the distribution and assumptions.','Distinguish uncertainty from a hard limit.')],
  i=>{
    const n=i+2,d=1+i%3;
    return work('A single reading has known standard deviation '+n*d+' units. Find the uncertainty of the mean for a sample of '+d*d+' independent reading'+(d===1?'':'s')+' with no shared errors.',
      unit('Standard uncertainty of the mean?',n,'Divide the single spread by the square root of the repeat count.','Only the mean is being reported.'),
      Q(i,'What assumption makes the square-root reduction valid?','Independent repeat errors of equal variance','One common offset in every result','Truncating the final answer','Cross terms between independent errors vanish.','Check how the errors are related.'));
  },
  i=>{
    const n=i+2;
    return work('A reported mean has independent repeat contribution '+3*n+' units and a shared calibration contribution '+4*n+' units. Both are standard uncertainties and independent of each other.',
      unit('Combined standard uncertainty?',5*n,'Square each contribution, add and take the square root.','Use a quadrature sum.'),
      Q(i,'If repeat noise vanished, what would remain?','The common calibration contribution','Nothing at all','Only the original repeat spread','Averaging cannot eliminate a shared uncertainty.','Identify the common input.'));
  });
 install(24,'Two gates for a standard','Apply separate criteria to estimated bias and repeatability at one calibration level.',
  'A standard arrives with an assigned value.|Test both the center and the spread.|One detector can miss just one requirement.|Would you accept its record?',
  ['Can a record pass a bias criterion and fail a spread criterion?','Yes','Never','Only with a negative reading','A broad distribution can have the correct center.','Examine two separate criteria.'],
  ['What makes a threshold decision reproducible?','Specify the metric and inclusion of equality.','Choose limits after seeing the result.','Use only the largest reading.','The learner must know which quantity is compared with which tolerance.','Define the rule before testing.'],
  ctrl('offset','Mean offset','0','+1','+2'),ctrl('scatter','Repeat step','0.5','1','2'),
  sdNote+'For this exercise the reference is 10. Require absolute estimated bias at most one signal unit and sample standard deviation at most one. These limits are a synthetic specification at one level.',
  'Find a pass at both boundaries. Fail the spread alone and the center alone.',
  (a,b,p)=>{
    const m=10+a,s=[.5,1,2][b];
    return device('Two limits   ·   reference 10',strip(m,s,p)+info(490,[['Bias',sign(a)],['Sample s',s]]),
      a<=1&&s<=1?'Both pass':a>1&&s>1?'Both fail':a>1?'Bias fails':'Spread fails',rows([['Scans',textValues([m-s,m,m+s])],['Bias',a],['Sample s',s],['Both pass?',yes(a<=1&&s<=1)]]));
  },
  [unit('Readings 9, 11 and 13 against reference 10. Estimated bias?',1,'The mean is eleven. Subtract ten.','Do not use one reading alone.'),
   Q(0,'Sample s is two. Both limits are one, inclusive. Which fails?','Spread only','Bias only','Neither','The bias lies at its boundary while spread exceeds its limit.','Treat equality as accepted.')],
  i=>{
    const r=i+7,d=i%4,h=1+Math.floor(i/2)%3,x=r+d;
    return work('A standard is assigned '+r+'. Repeats read '+(x-h)+', '+x+' and '+(x+h)+'. Require absolute estimated bias and sample standard deviation each at most 1.',
      unit('Signed estimated bias?',d,'Subtract the standard from the average.','Locate the center.'),
      unit('Sample standard deviation?',h,'Divide the squared deviation sum by two and take its square root.','The triple is symmetric.'),
      binary(i,'Does the standard pass both criteria?',d<=1&&h<=1,'Both limits include equality.','Check both values separately.'));
  },
  i=>{
    const n=i+5,h=2+i%3;
    return work('A repeat set centered at '+n+' units has sample standard deviation '+h+'. A constant correction of −2 units is added to every reading. The assigned value is '+(n-2)+'. Repeatability requires sample standard deviation no greater than one.',
      unit('Corrected mean?',n-2,'Shift the center by the common correction.','Use the signed correction.'),
      unit('Corrected sample standard deviation?',h,'A constant leaves every deviation from the mean unchanged.','Subtract the corrected mean from a corrected reading.'),
      Q(i,'Does this correct the evidence of poor repeatability?', 'No, the scatter remains.','Yes, the mean agrees.','Yes, systematic correction removes all errors.','A center adjustment cannot change scatter.','Compare spread before and after.'));
  },[[0,0],[1,1],[1,2],[2,1]]);

 // Calibration. Free-intercept least squares is recomputed from selected standards.
 const levels=[0,1,2,3,4,5];
 const lineLaw='Signal y is plotted against assigned dye level x. A linear model y = a + bx uses intercept a and sensitivity b. ';
 const sensitivity=(ask,n,why,clue)=>N(ask,n,'signal per dye unit',why,clue);
 function fit(xs,ys){
   const mx=mean(xs),my=mean(ys);
   const b=sum(xs.map((x,i)=>(x-mx)*(ys[i]-my)))/sum(xs.map(x=>(x-mx)**2));
   return {a:my-b*mx,b};
 }
 function calibration(ys,n,p,extra=''){
   const {a,b}=fit(levels.slice(0,n),ys.slice(0,n)),line=x=>a+b*x;
   const view=standardPlot(0,5,0,30,'Assigned dye level');
   const g=view.grid+view.curve(line,T,3,'6 5')+levels.map((x,j)=>j<n?pin(view.at(x,ys[j]),T):diamond(view.at(x,ys[j]),A)).join('')+
      view.cursor(p,line,V)+extra;
   return {g,a,b};
 }
 install(31,'A known reference','Estimate slope and offset using a blank and an assigned nonzero standard.',
  'The colorimeter reads an empty reference.|A second reference has a known level.|Compare the rise with the assigned difference.|Which part measures sensitivity to dye?',
  ['A blank reads two and one dye unit reads seven. Linear sensitivity?', 'Five signal units per dye unit','Seven signal units per dye unit','Two dye units per signal','The blank contributes two to both.','Subtract before dividing.'],
  ['What assumption lets a two-point line predict a middle level?','Linear response over that range','No need for an assigned reference','Every sample has a zero background','Two points define a line but do not validate it between them.','Ask what is known between the points.'],
  ctrl('blank','Zero-level signal','1','2','4'),ctrl('gain','Sensitivity','2','3','4'),
  lineLaw+'The two references have x = 0 and x = 5. Their difference in response divided by five estimates sensitivity. This noise-free display assumes linearity only to illustrate the calculation. Independent checks are needed to support it.',
  'Change only the offset and compare slopes. Then keep the offset fixed and vary sensitivity.',
  (a,b,p)=>{
    const z=2**a,k=2+b,y=z+5*k,view=standardPlot(0,5,0,26,'Dye level'),f=x=>z+k*x;
    return device('Blank and standard',view.grid+view.curve(f)+view.points([0,5],[z,y])+view.cursor(p,f)+info(483,[['Blank',z],['At five',y]]),
      'Sensitivity   '+k,rows([['Blank',z],['At five',y],['Difference',5*k],['Sensitivity',k]]));
  },
  [sensitivity('The blank reads 2. A five-unit standard reads 17. Sensitivity?',3,'The rise of fifteen spans five dye units.','Subtract the blank first.'),
   Q(1,'Can those two points detect every nonlinear bend in between?','No, another level can test the assumed shape.','Yes, two points guarantee a line.','Yes, if the output is rounded.','Multiple curves can pass through two points.','Look for independent intermediate references.')],
  i=>{
    const k=i+2,z=2+i%4,d=2+i%3;
    return work('A blank reads '+z+' units. A standard at '+d+' dye units reads '+(z+d*k)+'. Assume a linear response.',
      sensitivity('Sensitivity?',k,'Divide the change in signal by the assigned change.','Use the zero reading.'),
      Q(i,'Which parameter does the blank supply?','The intercept','The slope by itself','The validated upper limit','It measures the response at zero dye level.','Find the point where x is zero.'));
  },
  i=>{
    const n=i+3,d=1+i%3;
    return work('A response line has offset '+d+' and sensitivity 4. An unknown within the validated range reads '+(4*n+d)+' signal units.',
      dye('Estimated dye level?',n,'Subtract the offset and divide by sensitivity.','Invert the response equation.'),
      Q(i,'Why reserve a separate reference from the fit?','To test prediction independently','To force its residual to zero','To remove the need for known levels','A check outside fitting can expose prediction errors.','Separate fitting evidence and checking evidence.'));
  });
 const sensor=ctrl('cap','Signal ceiling','17','22','27');
 const capture=c=>levels.map(x=>Math.min(c,2+5*x));
 install(32,'The flattening curve','Fit a dye response from selected levels and recognize signal saturation.',
  'Six standards enter the calibration record.|The highest signals may flatten together.|Choose which standards define the straight line.|Does the fitted slope still describe them?',
  ['Two high standards produce the same clipped signal. Can the signal distinguish their levels?','No','Yes, a straight line always works.','Only by adding a constant.','The response has lost sensitivity there.','Compare distinct inputs with equal outputs.'],
  ['Which evidence can expose saturation?','Successive signal increases shrink toward zero.','A high correlation alone','The number of decimals on the display','Clipping reduces or removes additional response.','Compare equally spaced standards.'],
  sensor,rangeControl('fit','Largest level in fit','2','3','5'),
  lineLaw+'The synthetic instrument gives the smaller of 2 + 5x and the chosen ceiling. Fit a straight line with a free intercept by minimizing squared vertical residuals on levels zero through the selected endpoint. Round dots enter the fit. Diamonds are held out. Fitting clipped points can move both coefficients.',
  'Fit the low standards and then all six under a low ceiling. Raise the ceiling and compare the fitted slope.',
  (a,b,p)=>{
    const cap=17+5*a,n=[3,4,6][b],ys=capture(cap),result=calibration(ys,n,p);
    return device('Fit through level '+(n-1),result.g+info(491,[['Intercept',format(result.a)],['Slope',format(result.b)]]),
      'Ceiling   '+cap+' signal units',rows([['Ceiling',cap],['Dye levels',textValues(levels)],['Signals',textValues(ys)],['Included levels',n],['Intercept',result.a],['Slope',result.b]]));
  },
  [sensitivity('Signals at levels 0, 1 and 2 are 2, 7 and 12. Slope on those points?',5,'Each unit step increases signal by five.','Compare equal input steps.'),
   Q(1,'Levels 3, 4 and 5 all give 17. What does that plateau imply?','One signal cannot resolve those levels.','All three samples have the same actual level.','The calibration has infinite slope.','The assigned values differ but the detector does not distinguish them.','Inspect raw responses before fitting.')],
  i=>{
    const k=i+3,z=1+i%3;
    return work('Standards at 0, 1, 2 and 3 dye units produce signals '+textValues([z,z+k,z+2*k,z+2*k])+'. Fit a line to the first three levels.',
      sensitivity('Low-range slope?',k,'The first two increments match.','Use unclipped values only.'),
      unit('Observed minus that line at level three?',-k,'Extrapolate the low line for diagnosis, then subtract from the clipped reading.','Use observed minus predicted.'),
      Q(i,'Should the final plateau be used to assign a unique high concentration?','No, two assigned levels share a response.','Yes, extrapolation is exact there.','Yes, clipping improves sensitivity.','The inverse is ambiguous.','Count how many standards yield that signal.'));
  },
  i=>{
    const n=i+3;
    return work('A sensor reads '+n+', '+3*n+' and '+3*n+' signal units at evenly spaced dye levels 0, 1 and 2. Fit ordinary least squares with a free intercept to all three. With these levels the slope equals half the endpoint rise.',
      sensitivity('All-point slope?',n,'The endpoint rise is twice the first reading. Halve that rise.','Use both endpoints.'),
      sensitivity('Slope from the first two levels only?',2*n,'The first rise spans one unit.','Ignore the plateau for this second fit.'),
      Q(i,'Which issue does this difference reveal?','Clipping can reduce fitted sensitivity.','The reference levels are identical.','An offset always removes saturation.','A line through a flat tail compromises the low-range response.','Compare local and fitted slopes.'));
  },[[0,0],[0,1],[0,2],[2,2]]);
 install(33,'The residual fingerprint','Use signed prediction errors to tell an offset from a loss of slope or a plateau.',
  'Subtract the line from each observation.|Plot those differences around zero.|Adjust the instrument while keeping predictions fixed.|What pattern appears at high readings?',
  ['A reading falls below its prediction. Observed minus predicted is…','negative.','positive.','necessarily zero.','The predicted amount is larger.','Keep subtraction order fixed.'],
  ['Why inspect errors across multiple levels?','A sign pattern can reveal a model mismatch.','A residual must always be zero.','A pattern proves one exact physical cause.','Systematic departures can hide in a single summary score.','Compare the low and high ends.'],
  ctrl('fault','Observed response','Offset +2','Slope reduced by 1','Clips at 17'),rangeControl('probe','Inspect level','1','3','5'),
  lineLaw+'Keep the reference prediction fixed at 2 + 5x. Plot observed minus predicted at levels zero through five. A fixed offset, a slope difference and clipping produce different error patterns here. The reference is not refitted.',
  'Compare low and high residuals under each fault. Identify a pattern consistent with clipping.',
  (a,b,p)=>{
    const z=[1,3,5][b],errors=levels.map(x=>[2,-x,Math.min(0,15-5*x)][a]),e=errors[z],pred=2+5*z;
    const v=standardPlot(0,5,-11,4,'Dye level'),g=v.grid+v.points(levels,errors)+seg(v.at(z,0),v.at(z,e*p),A,5)+diamond(v.at(z,e),A);
    return device('Residual   ·   level '+z,g+info(482,[['Predicted',pred],['Observed',pred+e]]),
      'Residual   '+sign(e),rows([['Level',z],['Predicted',pred],['Observed',pred+e],['Residual',e],['Residuals 0 to 5',textValues(errors)]]));
  },
  [unit('At x = 5, prediction 27 and reading 17. Residual?',-10,'Seventeen minus twenty-seven is negative ten.','Observed minus predicted.'),
   Q(2,'Which pattern suggests an additive offset?','The same signed residual at every level','Zero early and a falling tail','A steady increase with level','A constant addition shifts every reading by the same amount.','Look for a flat residual profile.')],
  i=>{
    const x=i+3,y=2*x+3,d=i+1;
    return work('A fixed prediction is 3 + 2x at level x. At x = '+x+' the reading is '+(y-d)+'.',
      unit('Signed residual?',-d,'Subtract the fixed prediction from the reading.','Substitute the level first.'),
      Q(i,'Does this one residual identify saturation uniquely?','No, another mismatch could also lower the reading.','Yes, any negative error proves clipping.','Only if the detector has a blank.','A pattern across levels provides stronger evidence.','Consider a fixed negative offset.'));
  },
  i=>{
    const n=i+3,d=1+i%3;
    return work('A fixed calibration has residuals '+d+' at level 0 and '+(n+d)+' at level '+n+'. Assume a linear residual trend.',
      unit('Residual predicted at the midpoint?',d+n/2,'Average the endpoint errors for a straight trend.','Use the midpoint of the line.'),
      Q(i,'Can one constant correction null both endpoint errors?', 'No, a level-dependent term remains.','Yes, subtract the larger value.','Yes, subtract the average.','A common shift cannot change the error difference.','Compare the endpoint residuals.'));
  });
 install(34,'Where the line ends','Use a validated interval and independent check residuals to accept or reject interpolation.',
  'Several standards support the low range.|The highest reading reaches a ceiling.|Mark the interval that passed independent checks.|Which unknowns can receive defensible estimates?',
  ['An unknown exceeds every validated signal. Is it interpolation?','No','Yes','Only after rounding','Interpolation requires the validated interval to cover the reading.','Locate the two bounds.'],
  ['What additional problem arises at a plateau?','Several dye levels can share one reading.','The response is perfectly sensitive there.','Every sample becomes a blank.','An inverse needs a unique input for each observed response.','Check for repeated outputs.'],
  sensor,ctrl('unknown','Unknown signal','7','17','22'),
  lineLaw+'Use y = 2 + 5x. The synthetic protocol validates levels from zero through the last integer strictly below the ceiling. Each included level passed an independent check. The plateau itself is excluded. A signal beyond the ceiling conflicts with the instrument model.',
  'Try the same signal under two ceilings. Separate interpolation from saturation and impossible readings.',
  (a,b,p)=>{
    const cap=17+5*a,h=[7,17,22][b],last=(cap-2)/5-1,ok=h<cap,x=(h-2)/5;
    const v=standardPlot(0,5,0,30,'Dye level'),f=u=>Math.min(cap,2+5*u);
    const g=v.grid+v.curve(f)+v.points(levels,capture(cap))+seg(v.at(0,h),v.at(5,h),A,3,'4 6')+
      seg(v.at(0,0),v.at(last*p,0),V,6);
    return device('Ceiling   '+cap+'   ·   unknown '+h,g+info(489,[['Valid levels','0 to '+last],['Result',ok?x:'Hold']]),
      ok?'Interpolate':h===cap?'Plateau':'Above ceiling',rows([['Ceiling',cap],['Last valid level',last],['Unknown signal',h],['Dye estimate',ok?x:'Withheld'],['Decision',ok?'Within bounds':h===cap?'Plateau':'Impossible reading']]));
  },
  [dye('Valid levels 0 through 4, line y = 2 + 5x. A signal of 17 indicates which level?',3,'Subtract two then divide by five. Three lies inside the interval.','Check the inverse against the limits.'),
   Q(1,'If the ceiling falls to 17, can that same reading identify a unique level?','No, it now lies on the plateau.','Yes, the old answer always transfers.','Yes, the slope doubles.','The revised conditions invalidate the old inversion there.','Check the ceiling first.')],
  i=>{
    const n=i+3,x=n+(i%3-1),y=2+3*x;
    return work('A linear rule y = 2 + 3x is validated on levels 0 through '+n+' inclusive. The unknown signal is '+y+'.',
      unit('Largest validated signal?',2+3*n,'Evaluate the line at the upper endpoint.','Use the validated maximum.'),
      dye('Algebraic candidate before range screening?',x,'Subtract two and divide by three.','A candidate can still fail validation.'),
      binary(i,'Is reporting this value as an interpolation supported?',x<=n,'The candidate must lie within both validated endpoints.','Compare the proposed level with the range.'));
  },
  i=>{
    const n=i+2,y=2+4*n;
    return work('An ideal detector follows y = 2 + 4x until it clips at '+y+'. Every larger input gives the same ceiling. Validated integer levels end one unit before clipping.',
      dye('Last validated integer level?',n-1,'Solve for the first clipping level then step back one.','Exclude the ceiling.'),
      Q(i,'What can the ceiling reading itself support?','Only a lower bound under this ideal model','One exact concentration','Proof that the blank changed','Many larger inputs are compatible with it.','Consider all inputs at and above clipping.'));
  });

 // Signals. The peaks are synthetic detector traces, with time in seconds.
 const absorb=(ask,n,why,clue)=>N(ask,n,'absorbance units',why,clue);
 const gauss=(x,m,s)=>Math.exp(-.5*((x-m)/s)**2);
 const rt=(ask,n,why,clue)=>N(ask,n,'s',why,clue);
 install(41,'Through the dye','Distinguish fractional transmission from absorbance and account for optical path length.',
  'Light crosses a virtual dye cell.|Compare the incoming and outgoing readings.|Now lengthen the path through the dye.|Which signal uses a logarithmic scale?',
  ['The transmitted fraction is one tenth. Decadic absorbance?', 'One','One tenth','Ten','Take the negative base-ten logarithm of the transmitted fraction.','Ten to which negative power equals one tenth?'],
  ['Can a longer path mimic higher concentration in an ideal absorber?','Yes, both multiply absorbance.','No, only concentration matters.','Only if no light enters.','Beer–Lambert absorbance depends on the product of path and concentration.','Check both factors.'],
  rangeControl('path','Light path','1 cm','2 cm','3 cm'),ctrl('level','Dye level','1','2','3'),
  'For an ideal uniform absorber at one wavelength, absorbance A = −log₁₀(I/I₀). Here A = 0.2 times path in cm times relative dye level. Transmission is 10⁻ᴬ. Assume no scattering, stray light or detector clipping. Beam brightness is schematic.',
  'Hold dye level fixed and double path length. Compare the absorbance ratio with the change in transmission.',
  (a,b,p)=>{
    const d=a+1,c=b+1,u=.2*d*c,t=10**(-u),x=96+68*d;
    const g=slab(96,101,x-96,150,['#235067','#254575','#31295f'][b],B)+
      seg([34,176],[96,176],A,13)+seg([98,176],[x,176],A,6)+seg([x,176],[353,176],A,2+11*t)+
      diamond([39+303*p,176],W)+label(96+34*d,283,d+' cm',T,21)+info(491,[['Absorbance',format(u)],['Through',format(100*t)+'%']]);
    return device('Single wavelength   ·   level '+c,g,'Optical path   '+d+' cm',rows([['Path (cm)',d],['Level',c],['Absorbance',u],['Transmission (%)',100*t]]));
  },
  [absorb('In this ideal model the path is 2 cm and level is 3. Use the factor 0.2.',1.2,'Multiply both inputs by the stated coefficient.','Keep the path in centimetres.'),
   Q(1,'If absorbance doubles, what happens to the transmitted fraction?','It is squared.','It doubles.','It always halves.','Ten raised to minus twice A is the square of ten raised to minus A.','Use the exponential inverse.')],
  i=>{
    const n=i+3,k=i%3+1,d=10**k;
    return work('A detector reads '+n*d+' units with the blank and '+n+' through the dye. Assume matched paths and no scattering.',
      absorb('Decadic absorbance?',k,'Take the logarithm of blank divided by transmitted signal.','The ratio is a power of ten.'),
      unit('Absolute signal lost?',n*(d-1),'Subtract transmitted from incident signal.','Use the two raw readings.'),
      Q(i,'If both readings doubled, what would happen to absorbance?','It would stay fixed.','It would double.','It would fall to zero.','Both scale by the same factor and their ratio is unchanged.','Normalize first.'));
  },
  i=>{
    const n=i+3,k=2+i%3;
    return work('In a virtual path model absorbance is 0.01 times path in cm times dye level. The path is '+k+' cm and measured absorbance is '+format(.01*k*n)+'.',
      dye('Estimated dye level?',n,'Divide the reading by the path and coefficient.','Invert the whole product.'),
      Q(i,'What if unmodeled scattering also reduces transmitted light?','The inferred absorbing level can be too high.','The estimate must be too low.','Scattering cannot affect a transmission reading.','An extra loss can be mistaken for absorption.','Check what removes light from the beam.'));
  });
 install(42,'A peak in time','Read retention time, width and integrated response as separate features.',
  'A sensor records signal against time.|Locate the peak along the timeline.|Now spread its area more widely.|Which feature tells when it arrived?',
  ['A peak broadens with fixed area. For a Gaussian shape its height…','falls.','rises.','must remain constant.','A wider peak spreads its area across more time.','Compare area with height.'],
  ['Does one matching retention time prove identity?','No, different species can coincide.','Yes, every species has a unique time.','Only if the peak is wide.','Other species can overlap. Independent evidence may be needed.','Look for possible alternatives.'],
  ctrl('time','Retention time','4 s','6 s','8 s'),ctrl('width','Gaussian width σ','0.5 s','1 s','1.5 s'),
  'An ideal symmetric Gaussian peak has area equal to height times σ√(2π). The model fixes the full area at 5√(2π) signal-seconds. The maximum occurs at the retention time. The plotted window omits small tails. Use the full analytic area for comparison.',
  'Broaden the peak without moving its center. Shift its time at fixed width and compare the areas.',
  (a,b,p)=>{
    const t=4+2*a,s=(b+1)/2,h=5/s,v=standardPlot(0,12,0,11,'Time   ·   s'),f=u=>h*gauss(u,t,s);
    return device('One Gaussian response',v.grid+v.curve(f)+v.cursor(p,f)+pin(v.at(t,h),W)+info(488,[['Peak at',t+' s'],['Height',format(h)]]),
      'Width σ   '+s+' s',rows([['Retention (s)',t],['Width σ (s)',s],['Height',h],['Area (signal s)',5*Math.sqrt(2*Math.PI)]]));
  },
  [unit('At σ = 0.5 s, the model fixes height times σ at 5. Height?',10,'Divide five by the width.','Stay in seconds.'),
   Q(1,'Which change moves the peak along the time axis?','Changing retention time','Changing amplitude alone','Changing the vertical display zoom','Time is horizontal.','Locate the maximum.')],
  i=>{
    const n=2*(i+2);
    return work('Two ideal Gaussian peaks have equal area. A has height '+n+' and σ = 1 s. B has σ = 2 s.',
      unit('Height of B?',n/2,'Height times width must match.','Both use the same Gaussian factor.'),
      Q(i,'Which feature is equal by construction?','Integrated signal','Peak height','Width','The full area is shared even though heights differ.','Use the stated constraint.'));
  },
  i=>{
    const n=i+2,d=1+i%4;
    return work('A reference peaks at '+n+' s and a dye candidate at '+(n+d)+' s. An alignment error adds 3 s to both times.',
      rt('Candidate time after adding the offset?',n+d+3,'Shift the absolute position by three seconds.','Use the later peak.'),
      rt('Separation between the shifted maxima?',d,'A common time shift cancels from the difference.','Subtract the peak times.'),
      Q(i,'Does the common shift preserve each absolute retention time?','No, it preserves only their difference.','Yes, both become unchanged.','Yes, if their widths match.','The offset affects the absolute labels.','Apply the offset to each independently.'));
  });
 const resolution=(ask,n,why,clue)=>N(ask,n,'resolution units',why,clue);
 const rule='Resolution R = 2(t₂ − t₁)/(w₁ + w₂) uses baseline widths. For these Gaussian illustrations, tangent baseline widths are four times σ. ';
 install(43,'A gap between peaks','Use peak widths as well as time separation when evaluating resolution.',
  'Two peaks arrive at different times.|The space between their centers stays fixed.|Broaden each response and inspect the valley.|Can timing alone establish adequate resolution?',
  ['At fixed spacing, doubling both baseline widths makes resolution…','half as large.','twice as large.','unchanged.','The denominator doubles.','Keep the two center times fixed.'],
  ['Which widths belong in this formula?','Widths at baseline','Times of arrival','Half-height widths without conversion','The definition uses the average width at base.','Check the stated convention.'],
  rangeControl('gap','Peak spacing','1 s','2 s','3 s'),ctrl('base','Each baseline width','1 s','2 s','4 s'),
  rule+'Solid cyan shows the sum of equal-height contributions. Dashes show the two component curves. Resolution describes relative spacing. A decision threshold must be chosen for the specific question.',
  'Keep spacing fixed and broaden both peaks. Change spacing at the same width and compare R.',
  (a,b,p)=>{
    const d=a+1,w=2**b,v=standardPlot(0,10,0,2.1,'Time   ·   s'),g=x=>gauss(x,5-d/2,w/4),h=x=>gauss(x,5+d/2,w/4),f=x=>g(x)+h(x);
    return device('Two component traces',v.grid+v.curve(g,B,2,'4 5')+v.curve(h,A,2,'4 5')+v.curve(f)+v.cursor(p,f)+info(491,[['Spacing',d+' s'],['Base width',w+' s']]),
      'Resolution   '+format(d/w),rows([['Separation (s)',d],['Each base width (s)',w],['Resolution',d/w]]));
  },
  [resolution('Spacing 3 s and equal baseline widths 2 s. Resolution?',1.5,'Divide the spacing by the common width.','Average the two widths.'),
   Q(1,'Can a broader pair at the same spacing be harder to distinguish?','Yes, the overlap can grow.','No, the spacing alone decides.','Only if both signals vanish.','Width enters the resolution criterion.','Compare spacing with peak width.')],
  i=>{
    const n=i+3,k=1+i%4;
    return work('Peaks center at '+n+' and '+(n+k)+' s. Their baseline widths are 1 and 3 s. Use twice the gap divided by the sum of widths.',
      resolution('Resolution?',k/2,'Divide the separation by the average width.','Use baseline widths.'),
      rt('Midpoint of peak times?',n+k/2,'Average the two centers.','Ignore width for the midpoint.'),
      Q(i,'Could changing plot magnification alone change this resolution?','No, both distances scale together.','Yes, larger peaks resolve better automatically.','Yes, the sample becomes purer.','Time differences and widths keep the same ratio.','Use physical units.'));
  },
  i=>{
    const n=i+3;
    return work('Two peaks are '+3*n+' s apart. A synthetic decision requires resolution at least 1.5. Both baseline widths can be equal to a common w.',
      rt('Largest common width meeting the rule?',2*n,'Divide time spacing by the minimum required resolution.','The threshold includes equality.'),
      Q(i,'Does passing this resolution rule prove the chemical identity of each peak?','No, identity requires separate evidence.','Yes, resolution sets identity.','Only for a wide time window.','Separation and identification answer different questions.','What does the ratio measure?'));
  });
 install(44,'The hidden shoulder','Compare one broad response and a two-component explanation against a separate reading.',
  'The center of the trace looks familiar.|Two models predict that same central height.|Move the detector toward a shoulder.|Which model survives the extra reading?',
  ['Two models agree at the center. Can measuring that same center more precisely always separate them?','No','Yes','Only if the center is bright','Coincident predictions at one location do not distinguish models.','Seek a point where predictions differ.'],
  ['Why set a tolerance before comparing predictions?','To state what discrepancy is acceptable','To make all models pass','To identify chemicals from a time stamp','A decision needs a defined scale for disagreement.','Choose a criterion before seeing outcomes.'],
  ctrl('model','Synthetic record','One broad peak','Two overlapping peaks','Halfway trace'),rangeControl('inspect','Inspect at','5 s','6 s','6.5 s'),
  'Cyan models one broad Gaussian. Gold dashes model two narrower equal peaks. Both predict 8 at 5 s. The violet mark is an independent synthetic reading. Accept any prediction within 0.5 signal units at the selected time. A match here is limited to these candidates and this observation.',
  'Check the shared center. Move to a shoulder, change the recorded source and decide whether either prediction fits.',
  (a,b,p)=>{
    const t=[5,6,6.5][b],v=standardPlot(0,10,0,14,'Time   ·   s');
    const f=x=>8*gauss(x,5,1.5),h=x=>4*(gauss(x,3.5,1)+gauss(x,6.5,1))/gauss(5,3.5,1);
    const y=[f(t),h(t),(f(t)+h(t))/2][a],one=Math.abs(f(t)-y)<=.5,two=Math.abs(h(t)-y)<=.5;
    const g=v.grid+v.curve(f)+v.curve(h,A,3,'8 6')+seg(v.at(t,0),v.at(t,y),B,2)+pin(v.at(t,y),V)+v.cursor(p,h,W);
    return device(['Broad record','Pair record','Halfway record'][a]+'   ·   '+t+' s',g+info(490,[['Observed',format(y)],['Fits',one&&two?'Both':one?'Single':two?'Pair':'Neither']]),
      'Single '+format(f(t))+'   ·   Pair '+format(h(t)),rows([['Record',['Broad','Pair','Halfway'][a]],['Time (s)',t],['Observed',y],['One prediction',f(t)],['Pair prediction',h(t)],['Single fits?',yes(one)],['Pair fits?',yes(two)]]));
  },
  [unit('At a shoulder the broad model predicts 5 and the observed signal is 9. Absolute discrepancy?',4,'The absolute difference is four.','Ignore sign for this criterion.'),
   Q(1,'The pair predicts 8.8 there. With tolerance 0.5 which candidate fits?', 'Only the pair','Only the broad model','Both','The pair misses by 0.2 and the broad model by four.','Compare both with the same tolerance.')],
  i=>{
    const n=i+3,y=n+(i%2?1:n-1);
    return work('One broad peak predicts '+n+' at a shoulder. A pair predicts '+(2*n)+'. The independent reading is '+y+'. Require absolute error at most 1 signal unit.',
      unit('Absolute discrepancy for the broad model?',Math.abs(y-n),'Take the magnitude of the difference.','Compare the broad prediction with the reading.'),
      unit('Absolute discrepancy for the pair?',Math.abs(y-2*n),'Use the other prediction with the same reading.','Treat both candidates equally.'),
      Q(i,'Which candidate survives here?',i%2?'Broad only':'Pair only',i%2?'Pair only':'Broad only','Both','Only the prediction within one unit survives this test.','Allow equality.'));
  },
  i=>{
    const n=i+3,x=2*n;
    return work('Both traces give '+n+' at the center. At the shoulder one predicts '+n+' and the other predicts '+(n+x)+'. Both have an inclusive allowance of '+n+' signal units.',
      unit('Which single shoulder reading lies in both allowed bands?',2*n,'The bands touch at the upper edge of the lower prediction and lower edge of the higher one.','Calculate both endpoints.'),
      Q(i,'If that reading occurs, what is defensible?','Both remain compatible at this point.','Only the larger prediction wins.','Both must represent real chemicals.','A boundary match is allowed and does not identify a unique source.','Use the inclusion rule.'));
  },[[0,0],[1,0],[1,2],[2,2]]);

 // Validation. Synthetic channels illustrate specific sources of interference.
 const level=rangeControl('dye','Dye level','2','4','6');
 install(51,'Two channels, one target','Detect a response to another component at a fixed true dye level.',
  'These channels both respond to dye.|Keep the target signal in view.|Let a second color enter.|Which channel tracks the target alone?',
  ['A reading rises while the dye level stays fixed. Possible cause?','Another component also contributes signal.','The dye level must have doubled.','The sensor cannot respond to other components.','Another contribution can mimic extra dye.','Consider what else is present.'],
  ['What would a selectivity challenge vary?','Other components at a constant dye level','Only the scale of the graph','Only the name of the dye','A controlled comparison can reveal interference.','Keep the target fixed while testing another contribution.'],
  level,ctrl('other','Other signal','0','2','4'),
  'Dye contributes two signal units per dye unit to both channels. Only A also responds to this second color. Apparent levels come from dividing signals by two. A controlled change tests selectivity against this particular interference.',
  'Compare the channels with the second color absent and present. Change dye alone and trace both readouts.',
  (a,b,p)=>{
    const x=2*(a+1),z=2*b,y=2*x+z;
    const g=repeat(2,j=>{
      const v=118+j*105;
      return label(53,v+9,j?'B':'A',W,27)+slab(80,v-25,265,50)+
        slab(85,v-20,15*2*x*p,40,'#277c83',T)+
        (z&&!j?slab(85+15*2*x*p,v-20,15*z*p,40,'#6e448c',V):'')+
        repeat(15,k=>seg([85+15*(k+1),v+15],[85+15*(k+1),v+21],W,1))+
        pin([85+15*(2*x+(j?0:z))*p,v],j?T:A);
    });
    return device('Dye and a second color',g+label(204,287,'Signal composition',B,22)+info(492,[['A estimates',format(y/2)],['B estimates',x]]),
      'Dye   '+x+'    ·    Other signal   '+z,rows([['True dye level',x],['Other signal',z],['Signal A',y],['Signal B',2*x],['A dye error',z/2],['B dye error',0]]));
  },
  [dye('True level 4, signal A = 12. At two signal units per dye unit, how much does A overestimate?',2,'Its apparent level is six. Compare that with four.','Convert the reading before subtracting.'),
   Q(1,'B stays fixed as just the second color changes. What can we claim?','B resists this tested interference.','B is immune to every interference.','B cannot measure the dye.','The challenge covers only one other component.','Limit the conclusion to what changed.')],
  i=>{
    const x=i+4,z=2*(i%5+1);
    return work('Both channels respond at two signal units per dye unit. A also responds to a second color. B ignores it. The readings are A = '+(2*x+z)+' and B = '+2*x+'.',
      dye('Target dye level?',x,'Use the channel with only the target response.','Identify which signal is unaffected.'),
      unit('How much signal does the second color contribute to A?',z,'Subtract the shared dye component.','The dye contributes equally to both.'),
      Q(i,'What would averaging both dye estimates do?','Keep half the interference error.','Cancel both errors exactly.','Confirm the interfering color is absent.','Only one estimate has this positive error.','Track the extra contribution through the mean.'));
  },
  i=>{
    const x=i+2,z=2+(i%6);
    return work('Two blank-corrected channels observe dye x and a second color z. A measures twice x plus z. B measures x plus z. Readings are A = '+(2*x+z)+' and B = '+(x+z)+'.',
      dye('Solve for x.',x,'Subtract B from A to eliminate the shared second color.','Look for equal contributions of z.'),
      Q(i,'What would prevent separating x and z from these two readings alone?','Both channels having identical responses to both colors','Having a known zero background','One channel responding twice as strongly to dye with the same response to the second color','Two copies of the same equation supply only one constraint.','Check for independent information.'));
  });

 const decision='The decision threshold in this simulation is the blank mean plus three blank standard deviations. Flag only signals strictly above it. ';
 install(52,'A signal near the blank','Distinguish a decision on one reading from a validated detection limit.',
  'Even a blank gives scattered readings.|A mark sets the decision threshold.|Watch how blank variability changes it.|What can one quiet signal tell us?',
  ['The blank becomes noisier at the same mean. A threshold three blank standard deviations above its mean…','rises.','falls.','stays fixed.','A wider distribution pushes the upper mark farther out.','Track the size of one standard deviation.'],
  ['What does falling below a signal threshold establish?','The reading did not trigger the rule.','There is exactly zero dye.','The dye level is known precisely.','Small signals may be missed in the noise.','Consider the possibility of a missed detection.'],
  ctrl('sd','Blank standard deviation','1','2','3'),rangeControl('sample','Signal','4','8','12'),
  decision+'The blank mean is two. The curve is a scaled Gaussian illustration. The dashed mark is the threshold and the diamond is the sample. A detection limit also depends on how often low levels are detected. A quantification claim needs its own performance evidence.',
  'Watch the decision at a fixed signal as blank variation increases. Examine a reading exactly at the threshold.',
  (a,b,p)=>{
    const s=a+1,y=4*(b+1),h=2+3*s,v=standardPlot(-7,14,0,1.1,'Signal   ·   blank at 2'),f=u=>gauss(u,2,s)/s;
    const g=v.grid+v.curve(f,T)+v.cursor(p,f,V)+seg(v.at(h,0),v.at(h,1.05),A,4,'8 6')+
      seg(v.at(y,0),v.at(y,.6),W,2)+diamond(v.at(y,.6),W);
    return device('Noise and a decision line',g+info(490,[['Threshold',h],['Flagged?',yes(y>h)]]),
      'Signal   '+y+'    ·    Blank SD   '+s,rows([['Blank mean',2],['Blank SD',s],['Threshold',h],['Signal',y],['Flagged?',yes(y>h)]]));
  },
  [unit('The blank has mean 2 and standard deviation 2. Where is the three-deviation threshold?',8,'Start at two and add three steps of two.','Include the mean.'),
   Q(1,'What additional evidence is needed to establish useful low-level detection?','How often weak positive samples are detected','Only agreement at the top standard','A change in display color','Blank behavior alone does not reveal the missed detection rate.','Think about samples containing some dye.')],
  i=>{
    const z=i+3,s=1+i%5,h=z+3*s,y=h+i%3-1;
    return work('Blank mean '+z+', standard deviation '+s+'. Flag strictly above mean plus three standard deviations. This signal is '+y+'.',
      unit('Signal threshold?',h,'Add three times the spread to the baseline.','Use the blank distribution.'),
      binary(i,'Does this signal trigger the flag?',y>h,'Equality alone does not pass a strict cutoff.','Check the comparison sign.'));
  },
  i=>{
    const n=i+2,z=2+i%5,k=2+i%3;
    return work('A signal rule flags readings strictly above '+(z+k*n)+'. The expected response starts at '+z+' then rises by '+k+' per dye unit. Actual readings have random error.',
      dye('What dye level puts the mean signal exactly at the threshold?',n,'Remove the baseline before dividing by sensitivity.','Solve for the mean response.'),
      Q(i,'Does that level guarantee detection in every run?','No, individual readings can fall below the threshold.','Yes, thresholds remove random error.','Yes, an expected value is a minimum.','A mean response does not specify detection probability.','Separate one reading from its expected value.'));
  },[[0,0],[0,1],[1,1],[2,2]]);

 install(53,'An unfamiliar background','Measure the effect of the surrounding sample on sensitivity and apparent dye level.',
  'The same dye enters two backgrounds.|Follow the reference line in blue.|Another background changes the sensor response.|Which slope fits the sample now?',
  ['A sample gives half the expected signal at the same dye level. If the reference line goes through zero, its inverse gives…','half the true dye level.','twice the true dye level.','the true level unchanged.','The reference sensitivity is too large for this sample.','Divide the observed signal by the reference slope.'],
  ['What is the sample matrix?','All components of the sample other than the target','The color of the chart','The target concentration alone','The surroundings can modify the response.','Consider everything accompanying the dye.'],
  level,ctrl('matrix','Matrix sensitivity','Half','Matched','One and a half times'),
  'The reference line in blue has slope two. The dashed line shows how this matrix changes response at every level. Both pass through zero. Applying the reference calibration to a mismatched sample can bias the result even after blank correction.',
  'Compare slopes with dye held fixed. Then compare the same background at two dye levels.',
  (a,b,p)=>{
    const x=2*(a+1),k=b+1,y=k*x,v=standardPlot(0,6,0,19,'True dye level'),f=u=>k*u;
    const g=v.grid+v.curve(u=>2*u,B,6)+v.curve(f,A,3,'8 5')+v.cursor(p,f,T)+pin(v.at(x,y),W);
    return device('Two calibration slopes',g+info(485,[['Reference reads',format(y/2)],['Dye error',sign(y/2-x)]]),
      'True level   '+x+'    ·    Slope   '+k,rows([['True dye level',x],['Matrix slope',k],['Observed signal',y],['Apparent level',y/2],['Apparent minus true',y/2-x]]));
  },
  [dye('The sample produces signal 6. The reference slope is 2 with zero intercept. Apparent level?',3,'Divide the signal by reference sensitivity.','Use the line you are applying.'),
   Q(1,'Why might an empty blank fail to correct this effect?','The background changes slope even at zero intercept.','A blank determines the slope completely.','The sample must contain no dye.','An additive correction cannot restore a changed sensitivity.','Compare two lines through zero.')],
  i=>{
    const x=2*(i+2),k=i%2?1:3;
    return work('Reference slope 2, matrix slope '+k+', both through zero. A matrix standard contains '+x+' dye units.',
      unit('Signal for this standard?',k*x,'Multiply its true level by the matrix slope.','Use its own background.'),
      dye('Signed error using the reference line, apparent minus true?',k*x/2-x,'Infer a level from the reference response and subtract the assignment.','The two slopes have different roles.'),
      Q(i,'What would help test this background?','Check standards in a matching matrix.','Read only the zero standard.','Ignore the matrix after subtracting zero.','The changed slope must be challenged at positive levels.','Hold the surroundings comparable.'));
  },
  i=>{
    const x=i+3,k=1+i%4,b=1+i%5;
    return work('Matrix standards at '+x+' and '+(x+3)+' dye units give signals '+(k*x+b)+' and '+(k*(x+3)+b)+'. Assume a linear response with unknown offset.',
      sensitivity('Sensitivity in this matrix?',k,'Take the rise over the change in assigned level.','Do not force a zero intercept.'),
      unit('Predicted response at the middle level '+(x+1.5)+'?',k*(x+1.5)+b,'The midpoint on a straight line has the average of the endpoint signals.','Interpolate between the readings.'),
      Q(i,'Will this fit necessarily transfer to another matrix?','No, sensitivity may change.','Yes, any two points guarantee transfer.','Yes, provided the two matrices have different names.','These two standards represent one background.','Limit the claim to tested conditions.'));
  });

 const decisionQ=(i,allowed)=>Q(i,'What does this scope permit?',allowed?'Report within the declared scope.':'Hold the result for review.',allowed?'Hold the result for review.':'Report within the declared scope.','Replace the result with the nearest endpoint.','Both the range and the matrix must be supported.','Check every required condition.');
 const media=['Clear','Tinted','Cloudy'];
 install(54,'The validation gate','Test the response range and sample matrix separately before reporting.',
  'A record arrives from another station.|Find the signal inside the scale.|Now read the sample background label.|Does the validation cover both conditions?',
  ['The signal is in range but the matrix was never tested. Does range alone authorize a report?','No, the matrix still needs support.','Yes, any number in range is valid.','Only if the sample is dark.','A result can be inside the signal window and outside the sample scope.','Review what was tested.'],
  ['Why avoid snapping a high signal to the top endpoint?','It invents a value at the boundary.','It improves the calibration.','It measures the actual concentration precisely.','An unsupported observation does not become an endpoint by convenience.','Distinguish a bound from an estimate.'],
  rangeControl('reading','Response','1','6','12'),ctrl('matrix','Matrix',...media),
  'The virtual certificate covers clear samples only. Valid signals are 2 through 8 inclusive. In that scope the response is twice the dye level. Each gate tests just one condition. The combined result determines whether a level can be reported.',
  'Identify a sample passing both gates. Keep the signal fixed and change its matrix. Finally inspect a sample failing both gates.',
  (a,b,p)=>{
    const y=[1,6,12][a],gates=[y>=2&&y<=8,b===0],valid=gates.every(Boolean);
    const g=repeat(2,j=>{
      const h=119+j*108,c=gates[j]?T:A;
      return label(111,h+8,j?'Matrix':'Signal',B,23)+seg([174,h],[330,h],D,4)+
        seg([256,h-31],[256,h-8],c,6)+seg([256,h+8],[256,h+31],c,6)+
        (gates[j]?pin([176+150*p,h],c):seg([256,h-12],[256,h+12],c,6)+diamond([176+64*p,h],c));
    });
    return device('Certificate review',g+info(485,[['Sample',media[b]],['Signal',y]]),
      valid?'Both checks passed':'Review required',rows([['Signal',y],['Matrix',media[b]],['Signal in scope?',yes(gates[0])],['Matrix in scope?',yes(gates[1])],['Dye level',valid?y/2:'Withheld']]));
  },
  [dye('A clear sample has signal 8. Valid range 2 through 8 inclusive, slope two with zero offset. Reportable level?',4,'The endpoint is included. Divide by two.','Check the upper boundary.'),
   Q(1,'Same reading in an untested matrix. What changed?','The scope no longer supports that report.','The number alone proves the same level.','The instrument must have failed.','A matrix can affect the calibration.','Check both conditions.')],
  i=>{
    const lo=i+2,h=lo+6,y=[h,h+1,h-2,h+2][i%4],m=i%4<2;
    return work('A certificate covers clear samples only and signals '+lo+' through '+h+' inclusive. A '+(m?'clear':'cloudy')+' sample gives signal '+y+'.',
      unit('Center of the supported signal interval?',(h+lo)/2,'Add the two bounds and divide by two.','Locate the middle of the range.'),
      unit('Signed upper margin, upper bound minus reading?',h-y,'A negative margin indicates an overrun.','Preserve the sign.'),
      N('How many scope conditions fail?',Number(!m)+Number(y>h),'conditions','Check range and matrix once each.','An upper endpoint is included.'),
      decisionQ(i,m&&y<=h));
  },
  i=>{
    const n=i+3,hi=n+6,k=2+i%3,other=i%3===1,y=k*(hi-(i%4===0?-1:1));
    return work('Validation covers tinted samples at '+n+' to '+hi+' dye units inclusive. Signal equals '+k+' times dye level within scope. A '+(other?'clear':'tinted')+' sample reads '+y+'. Use the model only to find the supported signal interval.',
      unit('Largest supported signal?',hi*k,'Map the highest validated level through the calibration.','Use the upper dye bound.'),
      decisionQ(i,!other&&y<=k*hi),
      Q(i,'Why keep the matrix label with the raw signal?','The calibration claim depends on both.','The label lets us ignore the upper bound.','It makes the sensor perfectly selective.','A later review needs the original measurement context.','Think about tracing a decision.'));
  });

 // Method comparison. The vectors in 61 represent uncertainty components.
 const combine='For B minus A, combined variance is uA² + uB² − 2ρuA uB. Take the square root for standard uncertainty. ';
 install(61,'Uncertainty in a difference','Distinguish independent and correlated uncertainties in a comparison.',
  'Compare two readings from the same sample.|Each arrow represents a standard uncertainty.|The angle encodes their error correlation.|Watch the gap between the tips.',
  ['Two equal additive errors move both readings up together. What happens to B minus A?','It stays fixed.','It doubles.','It always becomes zero.','The same signed shift cancels from the difference.','Subtract after shifting both.'],
  ['Why might comparison uncertainties be correlated?','Both readings use the same uncertain reference.','The instrument names have equal length.','The results were plotted in different colors.','A shared source can move both readings together.','Look for a shared input.'],
  ctrl('u','Standard uncertainty B','3','4','5'),ctrl('rho','Error correlation','0','+1','−1'),
  combine+'Here uA is three. The two arrows represent uncertainties, with the cosine of their angle equal to correlation ρ. Their tip separation is the uncertainty of the difference. Opposite arrows stand for perfectly anticorrelated errors.',
  'Compare independent arrows with parallel and opposite arrows. Try equal uncertainties and perfect positive correlation.',
  (a,b,p)=>{
    const u=3+a,r=[0,1,-1][b],s=Math.sqrt(9+u*u-6*u*r);
    const ax=190,ay=202,dx=24*r*u,dy=b?0:-24*u;
    const g=disk([ax,ay],72,'none',D)+seg([52,ay],[332,ay],D,2)+
      arrow(ax,ay,dx*p,dy*p,A,9)+arrow(ax,ay,72*p,0,T,4)+
      seg([ax+72*p,ay],[ax+dx*p,ay+dy*p],W,3,'5 5')+
      diamond([ax+dx*p,ay+dy*p],A)+pin([ax+72*p,ay],T)+label(185,287,'A   3       B   '+u,B,23);
    return device('Uncertainty vectors',g+info(482,[['Correlation',format(r)],['Tip separation',format(s)]]),
      'Difference   B minus A',rows([['Standard uA',3],['Standard uB',u],['Correlation',r],['Combined variance',s*s],['Combined standard u',s]]));
  },
  [unit('Independent readings have standard uncertainties 3 and 4. Standard uncertainty of B minus A?',5,'The sum of the variances is twenty-five.','Square, add and take the square root.'),
   Q(1,'What cancels exactly in the difference?','An identical additive error in both readings','All independent random error','All uncertainty under any positive correlation','The signed coefficients of a shared equal error sum to zero.','Write the error terms before subtracting.')],
  i=>{
    const n=i+2,x=3*n,y=4*n;
    return work('Two independent signal readings have standard uncertainties '+x+' and '+y+'. Compare them by subtraction.',
      unit('Combined standard uncertainty of the difference?',5*n,'Add independent variances and take a square root.','Use variances even for subtraction.'),
      Q(i,'Why avoid just subtracting the standard uncertainties?','Independent errors do not move together perfectly.','Standard uncertainties can be negative.','The readings must agree exactly.','A difference of magnitudes requires a special correlation structure.','Consider the missing covariance term.'));
  },
  i=>{
    const n=i+3,k=1+i%5,r=i%2?1:-1;
    return work('Two methods have standard uncertainties '+n+' and '+(2*n+k)+'. Their error correlation is '+sign(r)+'. The paired result is B minus A.',
      unit('Combined standard uncertainty of this difference?',r>0?n+k:3*n+k,'Parallel uncertainty vectors subtract in length. Opposite ones span their sum.','Use the signed correlation in the variance.'),
      Q(i,'What if both observations also acquire the very same additive offset error?','That additional error cancels.','Its full magnitude enters twice.','It doubles the observed difference.','The common contribution enters with opposite signs.','Add the same symbol to both observations.'));
  },[[0,0],[1,0],[0,1],[2,2]]);

 const differences='For each pair plot its mean (A + B)/2 horizontally and the difference B − A vertically. The mean difference estimates bias between methods on these pairs. ';
 install(62,'Agreement behind correlation','Read constant and level-dependent differences even when correlation is perfect.',
  'Two methods read the same standards.|Compare each pair at its midpoint.|Inspect the signed gaps across levels.|Do these methods agree closely enough?',
  ['A second method always reads two units higher. How might the correlation still look?','Perfectly positive','Always zero','Perfectly negative','An additive offset preserves a perfect rising line for varying standards.','Consider whether the ordering changed.'],
  ['What would make a comparison useful for deciding agreement?','Differences judged against a suitable tolerance','Only the length of a chart axis','Only the correlation rounded to one','The size of errors matters in the intended use.','Look for an independent acceptance criterion.'],
  ctrl('offset','B offset','0','+2','−2'),ctrl('scale','B multiplier','1','1.5','0.5'),
  differences+'Here A reads 2, 4, 6 and 8. Method B scales A and adds an offset. These exact positive lines all have correlation +1. The dashed line is the mean difference. Four illustrative pairs cannot establish population agreement limits.',
  'Keep the scale fixed while changing the offset. Then create differences that grow with level. Compare the correlation each time.',
  (a,b,p)=>{
    const z=[0,2,-2][a],k=[1,1.5,.5][b],x=[2,4,6,8],y=x.map(v=>k*v+z),d=y.map((v,j)=>v-x[j]),m=x.map((u,j)=>(u+y[j])/2),bias=mean(d);
    const v=standardPlot(0,12,-7,7,'Pair mean'),h=v.y(bias);
    const g=v.grid+seg([59,h],[347,h],A,3,'6 6')+repeat(4,j=>seg(v.at(m[j],0),v.at(m[j],p*d[j]),T,3)+pin(v.at(m[j],p*d[j]),W));
    return device('Difference against mean',g+info(490,[['Mean difference',sign(bias)],['Correlation','+1']]),
      'B   =   '+k+' × A   '+(z?sign(z):''),rows([['A',textValues(x)],['B',textValues(y)],['Pair means',textValues(m)],['B minus A',textValues(d)],['Mean difference',bias],['Correlation',1]]));
  },
  [unit('Method A reads 8 and B reads 11. Vertical coordinate for B minus A?',3,'B is three units higher.','Keep the subtraction order.'),
   Q(1,'All differences are +3. Allowed absolute difference is 1. Correlation is +1. Decision?', 'The pairs fail agreement.','Perfect correlation guarantees agreement.','More decimal places will remove the offset.','Three exceeds the declared margin.','Apply the tolerance to differences.')],
  i=>{
    const n=i+5,k=transferSign(i)*(1+i%4),x=[n,n+3,n+6],y=x.map(v=>v+k);
    return work('A reads '+textValues(x)+'. Matched readings B are '+textValues(y)+'. Every absolute difference must be at most 2 signal units.',
      unit('Horizontal coordinate for the first pair?',n+k/2,'Use both readings of the first pair.','Average the first entries.'),
      unit('Mean difference B minus A?',k,'Every pair has the same offset.','Compute a difference before averaging.'),
      binary(i,'Do all three pairs meet the agreement rule?',Math.abs(k)<=2,'Compare the magnitude of each gap to two.','Negative gaps count too.'));
  },
  i=>{
    const n=i+3,k=i%4+1,x=[n,n+2,n+4],y=[n-k,n+2,n+4+k];
    return work('A reads '+textValues(x)+'. Matched readings B are '+textValues(y)+'. The two series are perfectly positively correlated. Each absolute difference must be at most 2.',
      unit('Largest absolute disagreement?',k,'The low and high discrepancies have opposite signs.','Inspect all pairs before averaging.'),
      unit('Pair mean at the highest level?',n+4+k/2,'Average the final two matched readings.','Use the horizontal coordinate.'),
      binary(i,'Can the methods pass this stated rule on these pairs?',k<=2,'Both extreme gaps matter even with zero average difference.','Check the worst pair.'),
      Q(i,'What would the mean difference alone hide?','Opposite errors at opposite ends of the range','A constant offset of the same sign','An absence of any differences','A trend can cancel in the average.','Compare the first and last signed differences.'));
  });

 function checks(err,band,p){
   const v=standardPlot(1,err.length,-6,6,'Check order');
   return v.grid+[-band,band].map(h=>seg(v.at(1,h),v.at(err.length,h),A,3,'6 5')).join('')+
     repeat(err.length-1,j=>seg(v.at(j+1,err[j]*p),v.at(j+2,err[j+1]*p),B,3))+
     err.map((d,j)=>Math.abs(d)>band?diamond(v.at(j+1,d*p),A):pin(v.at(j+1,d*p),T)).join('');
 }
 const independence=i=>Q(i,'Why use a separate check standard?','It tests performance on evidence outside the fit.','It forces the fitted line through every reading.','It eliminates all random error.','A fit can look good on its own inputs while missing independent values.','Ask which evidence was not used to fit the line.');
 install(63,'A check beyond the fit','Apply a predeclared action rule to independent check samples.',
  'A separate standard follows each run.|Track its error across the chart.|The two lines bound an allowed band.|Which observations need a second look?',
  ['A fitted standard agrees exactly. Is an independent check redundant?','No, a separate standard tests new evidence.','Yes, the fit validates itself.','Yes, calibration prevents all later shifts.','Agreement with a fit may be built in.','Ask which samples constrained the model.'],
  ['An independent check crosses a control boundary. What does that justify?','Reviewing performance before release','Naming the exact cause immediately','Erasing the original reading','A warning gives evidence of a problem without identifying its source.','Separate detection from diagnosis.'],
  ctrl('batch','Check series','A','B','C'),rangeControl('band','Allowed absolute error','1','2','3'),
  'Each check has assigned value ten and was excluded from calibration. Plot observed minus assigned in time order. The dashed lines bound a fixed action band. Flag readings strictly outside it. The band is an exercise rule, not a universal control limit.',
  'Find the first flagged reading. Compare two records at the same band. Explore what happens at equality.',
  (a,b,p)=>{
    const d=[[1,0,-1,0,1,0],[-1,0,2,1,-3,0],[0,1,2,3,4,5]][a],h=b+1,f=d.map((v,i)=>Math.abs(v)>h?i+1:0).filter(Boolean);
    return device('Independent control sample',checks(d,h,p)+info(486,[['First flag',f[0]||'None'],['Outside band',f.length]]),
      'Record   '+'ABC'[a]+'    ·    Band   ±'+h,rows([['Assigned',10],['Readings',textValues(d.map(v=>v+10))],['Errors',textValues(d)],['Band','±'+h],['Flagged checks',f.length?f.join(', '):'None']]));
  },
  [unit('Assigned 10, measured 7. Signed error?',-3,'The observed value is three below the assignment.','Subtract the assigned value.'),independence(1)],
  i=>{
    const n=i+8,h=i%4+1,d=[-h,h+1,-h-1,0],z=i%4,y=d.slice(z).concat(d.slice(0,z)).map(v=>v+n);
    return work('An independent check is assigned '+n+'. Its readings are '+textValues(y)+'. Flag any absolute error strictly above '+h+'.',
      N('First flagged check, starting at one?',y.findIndex(v=>Math.abs(v-n)>h)+1,'check index','Walk through the times in order and include negative errors in the comparison.','The first reading is check one.'),
      unit('Lower boundary of the allowed measurement band?',n-h,'Move one allowance below the assigned value.','Use the lower side of the band.'),independence(i));
  },
  i=>{
    const n=i+8,h=i%4+2,d=i%2?h-1:h+1;
    return work('A separate check is assigned '+n+'. The sensor repeatedly reads '+(n+d)+'. Absolute error at most '+h+' is allowed. A display update shifts every reading down by one unit.',
      unit('Revised check reading?',n+d-1,'Apply the stated display shift.','Use the sensor value first.'),
      binary(i,'Did the original reading meet the rule?',d<=h,'The original decision uses the original error.','Do not judge past data with the new display.'),
      Q(i,'What evidence would test the update beyond the check used to tune it?','A fresh, independently assigned check at another level','The same number reformatted again','Replacing the assigned value with the reading','Fresh evidence can challenge a correction derived from this observation.','Avoid validating a correction on its own inputs.'));
  },[[0,0],[1,0],[1,2],[2,2]]);

 const trendDecision=(i,ok)=>Q(i,'What pattern does this record support?',ok?'A steady shift over time':'An isolated excursion with a return',ok?'An isolated excursion with a return':'A steady shift over time','An exactly constant offset','Compare successive differences in time order. The pattern flags a candidate cause, without proving one.','Inspect what happens after the large change.');
 install(64,'A drifting reference','Use independent checks in time order to separate drift, offset and a transient error.',
  'The same check returns each hour.|A single reading looks unusually high.|Watch the next few measurements arrive.|Is this a shift that persists?',
  ['Which observation best supports a gradual shift?','Independent check errors rise in regular steps.','One high reading returns immediately to target.','A stable offset is repeated exactly.','A gradual shift changes with time.','Compare successive readings.'],
  ['Can an apparent trend identify a particular faulty component?','No, the pattern needs investigation.','Yes, it proves sensor failure.','Yes, it rules out changes in the standard.','A changing standard could also produce a trend.','Consider alternatives to a sensor fault.'],
  ctrl('record','Check history','Constant offset','Single excursion','Steady change'),ctrl('sign','Direction and size','Positive','Negative','Half positive'),
  'Hourly checks on an independently assigned standard of ten are outside the calibration set. The dashed action band allows absolute error up to two. Also flag a possible trend for four successive changes strictly in one direction. A trend can start inside the band. Preserve the raw record while investigating.',
  'Compare a steady offset to a single excursion. Find a trend warning before the first band violation, then reverse the direction.',
  (a,b,p)=>{
    const f=[1,-1,.5][b],d=[[2,2,2,2,2,2],[0,0,4,0,0,0],[0,1,2,3,4,5]][a].map(x=>x*f);
    const event=d.findIndex(x=>Math.abs(x)>2),t=d.findIndex((x,j)=>j>=4&&[0,1,2,3].every(k=>Math.sign(d[j-k]-d[j-k-1])===Math.sign(f)));
    return device('Time-ordered check errors',checks(d,2,p)+info(488,[['First trend flag',t<0?'None':t+1],['First band flag',event<0?'None':event+1]]),
      'Change   '+sign(d.at(-1)-d[0])+'   over five hours',rows([['Assigned',10],['Hourly readings',textValues(d.map(x=>x+10))],['Signed errors',textValues(d)],['First trend flag',t<0?'None':t+1],['First band flag',event<0?'None':event+1]]));
  },
  [N('Errors are 0, 1, 2, 3, 4. When does the fourth successive rise appear, counting the first check as one?',5,'check index','Four changes require five observations.','Count intervals between checks.'),
   Q(1,'Which evidence best separates a steady drift from a fixed offset?','Independent check readings in their original order','Only the overall mean','Only the largest absolute error','A fixed offset can have the same average as a time trend.','Retain the timestamps.')],
  i=>{
    const n=i+15,h=1+i%4,s=i%3===0?-h:h,drift=i%2===0,y=(drift?[0,1,2,3,4]:[0,0,4,0,0]).map(x=>n+s*x);
    return work('An independent check is assigned '+n+'. Five hourly readings in order are '+textValues(y)+'.',
      unit('Signed error at the third check?',y[2]-n,'Subtract the assignment from the third reading.','Use one position in time.'),
      unit('Largest observed value?',Math.max(...y),'Inspect the entire time sequence.','Compare readings before subtracting.'),trendDecision(i,drift));
  },
  i=>{
    const n=i+25,s=transferSign(i)*(1+i%4),h=(2+i%4)*Math.abs(s),y=range(6,j=>n+j*s);
    return work('An independent standard is assigned '+n+'. Six checks an hour apart read '+textValues(y)+'. Flag an absolute error strictly greater than '+h+' or four successive changes in one direction. Count checks starting at one.',
      N('Signed change per hour?',s,'signal units per hour','There are five intervals between six checks.','Use the final minus initial reading over elapsed time.'),
      N('First check to trigger either rule?',Math.min(5,h/Math.abs(s)+2),'check index','Compare the first strict band violation with the fifth observation needed for four steps.','Equality is in band.'),
      unit('Largest observed signal?',Math.max(...y),'Preserve the measurement scale and distinguish absolute error from signal.','Compare the endpoints in the direction of change.'),
      Q(i,'What should a reviewer do with earlier sample estimates?','Retain them and assess which may be affected.','Delete them because every value must be wrong.','Apply a guessed correction to all without checking.','The check series justifies review. It does not identify the start or cause with certainty.','Preserve the evidence needed to trace a change.'));
  });
})(typeof window==='undefined'?globalThis:window);
