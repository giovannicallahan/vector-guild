/* Data Visualization · U12-P02. Original interactive classroom models.
   Fictional scenarios and illustrative data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 const value=(ask,n,why,clue='Use the stated reference units.')=>N(ask,n,'integer',why,clue);
 const count=(ask,n,unit,why,clue='Check the units and the stated assumptions.')=>N(ask,n,unit,why,clue);
 const make=(ask,correct,b,c,why,clue='Follow the rule shown in the workshop.')=>[ask,correct,b,c,why,clue];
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
   const id='U12-P02-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='dvpanel'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#26475f"/><stop offset=".57" stop-color="#12263c"/><stop offset="1" stop-color="#071324"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(12,j=>seg([45+j*50,75],[45+j*50,284],'#35526f55',1,'3 6'))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Data Visualization',lines,controls,trials,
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


 const plot='Fictional chart. ';
 const score=(ask,n,why)=>count(ask,n,'points',why,'Keep the point scale fixed for this comparison.');
 const px=(ask,n,why)=>count(ask,n,'display units',why,'Apply the scale to the difference in coordinates.');
 const records=(ask,n,why)=>count(ask,n,'observations',why,'Count the represented observations, including repeated coordinates.');
 const ratio=(ask,n,why)=>count(ask,n,'ratio',why,'Divide in the stated order.');
 const mm=(ask,n,why)=>count(ask,n,'mm',why,'Use the named station and period, and read millimetres.');
 const avg=xs=>sum(xs)/xs.length;
 const pipe=(xs,c=T,d=3,dash='')=>path('M'+xs.map(xy).join(' L'),c,d,'none',dash);
 const square=(x,y,c=A,r=7)=>rect(x-r,y-r,2*r,2*r,2,c,K,1);
 const panel=(x=37,y=79,w=313,h=182)=>rect(x,y,w,h,7,'#091d30',D);
 const mark=(x,y,b)=>b?square(x,y,A):disk([x,y],8,T,K);
 const dotAxis=(a,b,min,max,p)=>{
   const pos=x=>78+(x-min)/(max-min)*236;
   return panel(30,85,335,166)+repeat(3,j=>seg([78+118*j,97],[78+118*j,241],D,2,'5 5')+
     label(78+118*j,279,min+(max-min)*j/2,B,21))+
     repeat(2,j=>label(53,139+68*j,j?'B':'A',W,21)+seg([78,132+68*j],[314,132+68*j],B,2)+
       mark(pos(min+((j?b:a)-min)*p),132+68*j,j));
 };
 const pairBars=(a,b,min,max,p)=>{
   const pos=x=>78+(x-min)/(max-min)*236;
   return panel(30,85,335,166)+repeat(3,j=>seg([78+118*j,97],[78+118*j,241],D,2,'5 5')+
     label(78+118*j,279,min+(max-min)*j/2,B,21))+
     repeat(2,j=>label(53,139+68*j,j?'B':'A',W,21)+rect(78,115+68*j,(pos(j?b:a)-78)*p,34,4,j?A:T)+
       label(pos(j?b:a)+17,139+68*j,j?b:a,W,18));
 };
 const positionQ=i=>Q(i,'What makes horizontal positions directly comparable?', 'A shared axis with consistent units and spacing','Different hidden origins for each row','Larger symbols for the preferred result','Read coordinates against a common frame. Marker shape can then identify the series.');
 const lengthQ=i=>Q(i,'Why use a common zero for bars encoding amounts?', 'Bar lengths then preserve ratios of nonnegative amounts.','A longer label always means a larger amount.','Starting near the smallest value always preserves ratios.','A visible bar represents a length from its baseline. Changing that baseline changes length ratios.');
 const colorQ=i=>Q(i,'Why pair color with a symbol or a direct label?', 'It preserves category information when hues are hard to distinguish.','It turns categories into precise measurements.','Hue automatically communicates numeric distance.','Use a second channel and an equivalent text view. Color alone can be ambiguous or inaccessible.');
 const channelQ=i=>Q(i,'Which display supports reading a small numerical gap?', 'Aligned positions on one labeled scale with direct values','Two unlabeled hues','Separate panels with unknown scales','A shared position scale and exact values allow the difference to be checked independently.');
 lesson(11,'Where the marks land','Map a numeric difference to a position gap on a shared linear scale.',
  'Two marks share a horizontal scale.|Find the circle and square.|Increase the display range together.|How far apart do they look?',
  make('Can the same difference look smaller on a wider axis?', 'Yes, if the physical span stays fixed.','No, screen spacing must remain unchanged.','Only if the records change.','Scale maps values to positions.'),
  make('Which evidence gives the actual difference?', 'Subtract values in the same units.','Compare only the symbol colors.','Count the number of lines in the plot.','Screen distance needs a known scale to recover a data difference.'),
  [ctrl('B points',4,6,8),ctrl('Axis end',10,20)],seq,
  plot+'A is two points. The circle and square have different shapes so the rows can be identified without color. The axis begins at zero. Report the horizontal separation as a percentage of the full axis span.',
  'Change B at fixed range. Keep B fixed and double the axis end. Compare the point gap with the fraction of the plot it occupies.',
  (a,b,p)=>{
    const n=4+2*a,m=10+10*b;
    return instrument('Shared scale   ·   0 to '+m,dotAxis(2,n,0,m,p)+status('A point',2,'B point',n,p),'Horizontal gap   ·   '+(n-2)*100/m+' % of axis',
      [['Axis start',0],['Axis end',m],['A circle',2],['B square',n],['Gap (points)',n-2],['Gap (% of span)',(n-2)*100/m]]);
  },
  [pct('A difference of four on a zero-to-twenty scale spans what percent?',20,'Four is one fifth of the range.'),positionQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Marks A and B are at '+n+' and '+2*n+' points. Each point initially spans '+h+' display units.'+(r?' A second rendering halves the display units per point.':''),
      px('First horizontal separation?',n*h,'Multiply the data gap by scale.'),...(r?[px('Second separation?',n*h/2,'The data gap stays fixed.')]:[]),positionQ(i));
  });
 lesson(12,'Length and amount','Interpret ratios for bars that share a common zero and a common scale.',
  'Compare two bars on one ruler.|Watch how each length is measured.|Change the ruler for both bars.|Which relationship should stay the same?',
  make('Does doubling a nonnegative value double a zero-based bar length?', 'Yes, on a common linear scale.','No, it always quadruples.','Only if the two bars have different origins.','Linear zero-based lengths preserve ratios.'),
  make('Which endpoint defines a length here?', 'Each bar extends from the common zero.','Each extends from an arbitrary point near its value.','A bar length is measured from the text label.','The visible rectangle encodes the amount.'),
  [ctrl('B points',4,6,8),ctrl('Axis end',10,20)],seq,
  plot+'Both bars share a zero baseline. A is two points. Divide B by A for the amount ratio. Because length is proportional to amount, the bar-length ratio is the same.',
  'At each axis width compare the same pair of values. Does the ratio change when both lengths shrink?',
  (a,b,p)=>{
    const n=4+2*a,h=10+10*b;
    return instrument('Zero baseline   ·   '+h+' maximum',pairBars(2,n,0,h,p)+status('A amount',2,'B amount',n,p),'B length divided by A   ·   '+n/2,
      [['Axis end',h],['A points',2],['B points',n],['B to A',n/2]]);
  },
  [ratio('A bar represents two and another represents eight. B divided by A?',4,'Eight divided by two is four.'),lengthQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('Zero-based bars A and B represent '+h+' and '+n*h+' points.'+(r?' A occupies two display units.':''),
      ratio('B length divided by A?',n,'Use the ratio of displayed amounts.'),...(r?[px('B length?',2*n,'Apply the same multiplier to the first length.')]:[]),lengthQ(i));
  });
 const codes=['Circle','Square','Triangle'];
 const hues=[T,A,V];
 const symbol=(j,x,y,p,color=hues[j])=>j===0?disk([x,y],12,color,K):j===1?square(x,y,color,12):
   path('M'+x+' '+(y-15)+' l14 26 h-28 Z',K,2,color);
 lesson(13,'A second way to tell','Pair category color with a stable symbol and direct text labels.',
  'Three labels mark three station types.|Find the shape beside each label.|Turn off the category colors.|Which distinctions can you still read?',
  make('Can a category key survive loss of color?', 'Yes, with symbols and labels.','No, only hue can distinguish groups.','Only when there is one category.','Redundant encodings preserve information.'),
  make('Why avoid using hue for a precise difference?', 'A hue does not provide a precise shared numeric scale.','A square has an automatic temperature.','Colors guarantee ordered measurements.','Use a labeled numerical position for a quantitative comparison.'),
  [ctrl('Highlight','Bay','Ridge','Valley'),ctrl('Palette','Color','Single ink')],seq,
  plot+'Bay uses a circle, Ridge a square and Valley a triangle. The selected category has a ring. The second palette uses one ink for every category. Check whether each group remains identifiable in the chart and table.',
  'Follow one highlighted category across both palettes. Identify which encodings remain available. Compare the table with the legend.',
  (a,b,p)=>{
    const g=repeat(3,j=>symbol(j,81,111+65*j,p,b?W:hues[j])+label(199,119+j*65,['Bay','Ridge','Valley'][j],W,24))+
      disk([81,111+65*a],22+3*p,'none',W,3);
    return instrument(b?'Single ink':'Color and shape',g+status('Selected',['Bay','Ridge','Valley'][a],'Symbol',codes[a],p),'Labels stay visible in both views',
      [['Palette',b?'Single ink':'Color'],['Bay','Circle'],['Ridge','Square'],['Valley','Triangle'],['Selected',['Bay','Ridge','Valley'][a]],['Symbol',codes[a]]]);
  },
  [Q(0,'Which symbol still identifies Ridge in one ink?', 'Square','Circle','Triangle','The shape mapping does not change.'),colorQ(1)],
  (i,r)=>{
    const n=2*i+3,h=i%2+2;
    return work('A display audit finds '+n+' markers with direct labels and shapes. Another '+h+' have a shape without text. A final '+n+' use hue alone.'+(r?' Text labels are added to the hue-only group.':''),
      count('Initially distinguishable without hue via shape or text?',n+h,'markers','Include both groups with shape.'),...(r?[count('Distinguishable without hue after the revision?',2*n+h,'markers','Every group now has a non-color cue.')]:[]),colorQ(i));
  });
 const closeView=ctrl('Encoding','Position','Color class');
 lesson(14,'Read a small gap','Choose an encoding that distinguishes nearby values even when they share a color class.',
  'Look at these two close readings.|Start with a shared position scale.|Switch to a single color class.|Can you still see the difference?',
  make('Can two different numbers receive the same color class?', 'Yes, if they fall inside one interval.','No, every hue identifies an exact value.','Only if the values are equal.','A class groups several values.'),
  make('What helps check the size of the gap?', 'A shared numerical scale and exact labels','A larger area with no scale','A hue name alone','A common coordinate system supports direct comparison.'),
  [ctrl('B points',51,52,54),closeView],seq,
  plot+'A is fifty. Both numbers lie in the same class from fifty up to but excluding sixty. The position view separates the readings on a labeled axis. The class view intentionally groups them. Exact values remain in the readout and table.',
  'Follow the pair through both encodings. With B at fifty-one, identify which graphic alone can show that the readings differ. Explain what classing discards.',
  (a,b,p)=>{
    const n=[51,52,54][a];
    const g=b?repeat(2,j=>rect(65,116+77*j,240,49,7,D)+label(184,148+j*77,(j?'B':'A')+'   ·   50 to <60',W,20)):dotAxis(50,n,48,56,p);
    return instrument(closeView.options[b],g+status('A',50,'B',n,p),'B minus A   ·   '+(n-50)+' points',
      [['Encoding',closeView.options[b]],['A points',50],['B points',n],['Difference',n-50],['Distinct graphic positions',b?'No':'Yes']]);
  },
  [score('A is fifty and B is fifty-two. Point gap?',2,'Subtract the ungrouped values.'),channelQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A and B are '+n+' and '+2*n+' index points, inside one broad class spanning zero to '+3*n+'.'+(r?' A precise view uses '+h+' display units per point.':''),
      score('Exact difference?',n,'Read original values rather than a class label.'),...(r?[px('Separation in the precise view?',n*h,'Multiply by the display scale.')]:[]),channelQ(i));
  });


 const cropQ=i=>Q(i,'Why is a cropped bar baseline misleading for a ratio of whole amounts?', 'The visible lengths represent excess above the crop.','A crop changes the underlying values themselves.','All nonzero axis starts are forbidden for every kind of chart.','When bar length encodes a total, start at zero. A dot plot can use a clearly marked narrower range for small differences.');
 const dotQ=i=>Q(i,'Why can a labeled dot plot use a narrower interval here?', 'Its marker position encodes a coordinate, not a filled length.','Dots have no numerical values.','A crop always preserves the apparent size of a gap.','Expose the axis limits. A close view helps compare small differences but can amplify their visual prominence.');
 const multiplesQ=i=>Q(i,'What makes two small panels easier to compare?', 'Consistent units and shared axis limits','Separate hidden ranges that maximize apparent growth','Different time spans with no labels','The same graphical displacement should represent the same change in both panels.');
 const repairQ=i=>Q(i,'Which change would make a comparison of whole amounts more faithful?', 'Start the amount bars at zero and retain exact labels.','Hide the baseline labels.','Replace the smaller bar with a different unit.','Use length from zero for whole amounts. A clearly labeled dot plot can provide detail when needed.');
 const baseline=ctrl('Start',0,6);
 lesson(21,'Where does a bar start?','Distinguish a ratio of amounts from the ratio of the visible lengths after cropping.',
  'Two bars compare two measured amounts.|Find where both bars start.|Shift that starting point to the right.|Did the measured ratio change?',
  make('Could a cropped baseline change the apparent ratio?', 'Yes, length above the cut differs from total amount.','No, the bar ratio is unaffected by its start.','Only when both bars are identical.','Subtracting a fixed baseline changes the ratio of lengths.'),
  make('What quantity does each visible bar now encode?', 'Value minus the displayed starting point','Always the whole value','Only the axis maximum','A nonzero baseline removes part of every length.'),
  [ctrl('B points',9,10,12),baseline],seq,
  plot+'A is eight. The end of the horizontal ruler is fourteen. Start at six to inspect a deliberately cropped graphic, then compare it with the zero-based view. Divide visible B length by visible A length separately from B amount divided by A amount.',
  'Compare the same two amounts with both starting points. Find the case in which the bars appear in a three-to-one ratio but the amounts do not.',
  (a,b,p)=>{
    const n=[9,10,12][a],k=b*6;
    return instrument(b?'Cropped bars   ·   start 6':'Amount bars   ·   start 0',pairBars(8,n,k,14,p)+status('Amount ratio',n/8,'Length ratio',(n-k)/(8-k),p),'A 8   ·   B '+n,
      [['Start',k],['A',8],['B',n],['Amount ratio',n/8],['Length ratio',(n-k)/(8-k)]]);
  },
  [ratio('Bars show values eight and ten above a baseline of six. Visible B length divided by visible A length?',2,'Visible lengths are four and two.'),cropQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A is '+2*n+' and B is '+3*n+'. The two bars start at '+n+' on a common linear scale.'+(r?' Each visible unit has length '+h+'.':''),
      score('Visible excess of B above the crop?',2*n,'Subtract the baseline.'),ratio('Visible B length divided by A?',2,'Compare the two excesses.'),...(r?[ratio('Ratio of the original B to A amounts?',1.5,'Compare the original values before cropping.')]:[]),cropQ(i));
  });
 lesson(22,'Zoom a dot plot','Measure how display range changes visual separation while preserving the underlying difference.',
  'Replace the bars with position marks.|Narrow a clearly labeled scale.|Check both values against their coordinates.|How should you describe the gap?',
  make('Can a narrow dot axis make a small change look large?', 'Yes, the range affects screen distance.','No, every dot requires a zero baseline.','No, the data change with the range.','State the scale, range and numerical difference.'),
  make('What should be visible even in a close view?', 'Both scale limits and units','Only the largest number','Only the title','Viewers need the context to judge relative magnitude.'),
  [ctrl('B points',62,64,66),ctrl('Axis','Overview','Detail')],seq,
  plot+'A is sixty. The overview spans zero through one hundred. Detail spans fifty through seventy. Neither uses bar lengths. Compare the same numeric gap with the percentage of the visible range.',
  'Keep B fixed while switching from overview to detail. Record the fraction of the axis that separates the dots and compare both numerical gaps.',
  (a,b,p)=>{
    const n=62+2*a,k=b?50:0,t=b?70:100;
    return instrument('Dot plot   ·   '+(b?'detail':'overview'),dotAxis(60,n,k,t,p)+status('A points',60,'B points',n,p),'Gap   ·   '+(n-60)*100/(t-k)+' % of range',
      [['Minimum',k],['Maximum',t],['A',60],['B',n],['Point gap',n-60],['Gap (% of range)',(n-60)*100/(t-k)]]);
  },
  [pct('A four-point gap on a range twenty points wide. Percent of the visible range?',20,'Four is one fifth of twenty.'),dotQ(1)],
  (i,r)=>{
    const n=i+3,h=2+i%3;
    return work('A pair of points is separated by '+n+' data units. The overview uses two display units per data unit.'+(r?' A close view multiplies that scale by '+h+'.':''),
      px('Overview separation?',2*n,'Use the original scale.'),...(r?[px('Close-view separation?',2*n*h,'Apply the scale multiplier without changing the data.')]:[]),dotQ(i));
  });
 const panels=(a,b,p)=>{
   const peak=4+2*a;
   return repeat(2,j=>{
     const v=j?peak:8,upper=b?v:10,x=32+178*j;
     return panel(x,91,145,156)+seg([x+14,230],[x+132,230],B,2)+
       label(x+73,120,(j?'B':'A')+'   0–'+upper,W,20)+
       seg([x+21,230],[x+21+p*102,230-p*88*v/upper],j?A:T,4)+mark(x+21+p*102,230-p*88*v/upper,j)+label(x+74,278,'Start to end',B,18);
   });
 };
 lesson(23,'Paired panels','Compare changes in small multiples without mistaking rescaled slopes for equal growth.',
  'Put two histories in separate panels.|Begin both histories at zero.|Let each panel choose its own scale.|Do equal slopes mean equal changes?',
  make('Can identical-looking slopes represent unequal changes?', 'Yes, when the axes differ.','No, scale cannot change slopes.','Only when the plotted values are equal.','Dimensions and axes govern the drawn slope.'),
  make('What should be matched for comparing change over time?', 'Both the time interval and vertical scale','The last value only','The title length only','Hold both axis scales constant for direct visual comparison.'),
  [ctrl('B change',4,6,8),ctrl('Ranges','Shared','Separate')],seq,
  plot+'Both series start at zero over an identical interval. A rises to eight. Shared ranges end at ten. Separate ranges end at each series’ final value. This makes both lines fill their own panel heights.',
  'Find equal-looking slopes that represent different changes. Return to shared scales and compare the final values.',
  (a,b,p)=>{
    const v=4+2*a;
    return instrument('Small multiples   ·   '+(b?'separate':'shared'),panels(a,b,p)+status('A change',8,'B change',v,p),'Actual difference   ·   '+(8-v),
      [['A axis end',b?8:10],['B axis end',b?v:10],['A change',8],['B change',v],['Equal drawn slopes',b||v===8?'Yes':'No']]);
  },
  [score('Panel A rises eight points. Panel B rises six over the same interval. Difference in increases?',2,'Compare the numeric changes across the panels.'),multiplesQ(2)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Both panels start at zero. A rises '+2*n+' and B rises '+n+' over the same time. Each fills its independently scaled plot.'+(r?' A shared replacement scale uses '+h+' display units per point.':''),
      score('Difference between increases?',n,'Use the values, not the rescaled slopes.'),...(r?[px('Difference in drawn heights on the shared scale?',n*h,'Translate the numerical gap using the same scale.')]:[]),multiplesQ(i));
  });
 const replacement=['Cropped bars','Zero bars','Labeled dots'];
 lesson(24,'Repair the comparison','Select a faithful amount chart and distinguish it from a close view of a small difference.',
  'Someone has cropped the comparison bars.|Read the two printed values.|Restore the common zero line.|Which chart best answers each question?',
  make('Which graph directly supports comparing whole amounts by length?', 'Zero-based bars','Bars beginning near the smaller value','An unlabeled strip of colors','Reference each whole amount to zero.'),
  make('What if the main goal is comparing a small gap?', 'Use a clearly labeled position view.','Hide the scale to enlarge the effect.','Subtract an undisclosed baseline from the bars.','The chart choice should follow the question.'),
  [ctrl('Encoding',...replacement),ctrl('B points',84,88)],seq,
  plot+'A is eighty. Deliberately cropped bars start at seventy-six. Corrected bars start at zero. Both bar views end at one hundred. The close dot view spans seventy-six to ninety-two. Check the original ratio in every view.',
  'Compare the same pair using each encoding. Calculate the length ratio implied by the cropped bars. Identify which view is for whole amounts and which gives detail.',
  (a,b,p)=>{
    const n=84+4*b,min=a===1?0:76;
    return instrument(replacement[a],(a===2?dotAxis(80,n,76,92,p):pairBars(80,n,min,100,p))+status('A points',80,'B points',n,p),'Whole-amount ratio   ·   '+n/80,
      [['View',replacement[a]],['Start',min],['End',a===2?92:100],['A',80],['B',n],['Amount ratio',n/80],['Bar-length ratio',a===2?'No bars':(n-min)/(80-min)]]);
  },
  [ratio('Compare eighty-four with eighty. Ratio of the two whole amounts?',1.05,'Use the actual amounts rather than distances from seventy-six.'),repairQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Two amounts A and B are '+4*n+' and '+5*n+'. A faulty bar view starts at '+3*n+'.'+(r?' Replacement bars use zero and '+h+' display units per point.':''),
      score('Original amount gap?',n,'The gap is unchanged by a shared crop.'),ratio('Cropped B length divided by A?',2,'Use both distances from the crop.'),...(r?[px('Repaired B length?',5*n*h,'Multiply the full B amount by scale.')]:[]),repairQ(i));
  });

 const binQ=i=>Q(i,'Why declare the treatment of a value exactly on a bin boundary?', 'It must be counted once in a specified bin.','It always belongs in both bins.','It must be removed as an error.','A consistent interval rule prevents double counting and omissions.');
 const quantileQ=i=>Q(i,'Why state a quartile convention for a small dataset?', 'Different standard conventions can yield different values.','All conventions give the same result for every sample.','Quartiles are always observed measurements.','Small ordered samples can require interpolation or different splits.');
 const densityQ=i=>Q(i,'Why should unequal-width bins use density for their heights?', 'Area then represents the share of observations.','The widest bin must always be tallest.','Count and density always have the same value.','Divide relative frequency by width so multiplying height by width recovers the bin share.');
 const featureQ=i=>Q(i,'What should you check before treating an apparent histogram gap as a separate population?', 'Inspect the raw values and vary bin definitions.','Accept the first plot as conclusive.','Treat a missing bar as proof of a causal mechanism.','Coarse bins can hide a feature and fine bins can create sparse gaps. A small sample cannot establish a population mechanism.');
 const samples=[[1,1,2,3,8,9,10,11],[1,1,2,3,5,7,8,10]];
 const widths=[2,3,6],widthCtrl=ctrl('Bin width',...widths);
 const sampleCtrl=ctrl('Record','A','B');
 const hist=(a,b,p,raw=false)=>{
   const w=widths[a],xs=samples[b],counts=range(12/w,j=>xs.filter(x=>x>=j*w&&x<(j+1)*w).length);
   const g=panel(31,81,334,187)+repeat(counts.length,j=>{
      const x=47+j*w*25,h=counts[j]*21;
      return (h?rect(x,221-h*p,25*w,h*p,0,T,K,1):seg([x,221],[x+25*w,221],A,2,'3 4'))+
       label(x+12.5*w,212-h*p,counts[j],B,18)+label(x,246,j*w,W,17);
   })+label(347,246,12,W,17)+(raw?repeat(xs.length,j=>disk([47+25*xs[j],267+12*(j>0&&xs[j]===xs[j-1]?1:0)],5,A,K,1)):'');
   return {g,counts};
 };
 const sampleNote=plot+'A contains 1, 1, 2, 3, 8, 9, 10, 11. B contains 1, 1, 2, 3, 5, 7, 8, 10. Bins start at zero. Include the left boundary and exclude the right boundary. All displayed values are below twelve. ';
 lesson(31,'Who owns the edge?','Count each observation once when constructing a histogram with explicit boundaries.',
  'A line of marks becomes a histogram.|Change the distance between bin edges.|Find a mark exactly on an edge.|Which bar should receive that observation?',
  make('Can a single observation count toward both neighboring bins?', 'No, use a consistent edge rule.','Yes, all edge values count twice.','Yes, if the first bar is short.','Each observation belongs in one bin.'),
  make('Which check should follow a regrouping?', 'Add the bin counts and compare with sample size.','Assume every bin contains one value.','Count the number of bars as observations.','Changing boundaries should preserve the total.'),
  [widthCtrl,sampleCtrl],seq,
  sampleNote+'The printed numbers above bars are counts. The marks on the horizontal axis show the edges.',
  'Follow the value two as width changes. Compare counts and check that the total remains eight for each view.',
  (a,b,p)=>{
    const {g,counts}=hist(a,b,p);
    return instrument('Record '+'AB'[b]+'   ·   width '+widths[a],g+status('Bins',counts.length,'Total',sum(counts),p),'Counts   ·   '+list(counts),
      [['Record','AB'[b]],['Values',list(samples[b])],['Bin width',widths[a]],['Counts',list(counts)],['Total',sum(counts)]]);
  },
  [records('Record A. How many values in the bin from two inclusive to four exclusive?',2,'Two and three enter this bin.'),binQ(1)],
  (i,r)=>{
    const n=2*i+4,h=i%2+2;
    return work('A bin includes its left edge and excludes its right edge. There are '+n+' interior observations, '+h+' on the left edge and '+n+' on the right edge.'+(r?' The next bin has no other observations.':''),
      records('First bin count?',n+h,'Add the left edge and the interior.'),...(r?[records('Next bin count?',n,'The first right edge is the next left edge.')]:[]),binQ(i));
  });
 const quantiles=['Lower quartile','Median','Upper quartile'];
 const quantile=(xs,j)=>(xs[1+2*j]+xs[2+2*j])/2;
 lesson(32,'Cut the ordered row','Find a median and quartiles using an explicit median-of-halves convention.',
  'Read these observations in sorted order.|Find the middle pair together.|Look inside each half separately.|Where do the quartile markers belong?',
  make('Must the median be a value in the sample?', 'No, it can lie between observations.','Yes, in every even-sized sample.','Only if all observations are different.','An even-sized sample can have two different middle observations.'),
  make('Why sort the observations first?', 'Ranks depend on order by value.','Sorting changes every original value.','Quartiles depend on arrival time only.','Quantiles refer to position in the ordered data.'),
  [ctrl('Mark',...quantiles),sampleCtrl],seq,
  plot+'Use the mean of the middle two values for the median. The lower and upper quartiles are the medians of the lowest four and highest four respectively. The eight cards show rank order, not a distance axis.',
  'Compare the highlighted ranks for all three markers. Switch records. Identify which pairs stay the same and which quartiles move.',
  (a,b,p)=>{
    const xs=samples[b],k=1+a*2;
    const g=repeat(8,j=>rect(38+j*40,131,35,66,6,j===k||j===k+1?T:D)+label(55+j*40,173,xs[j],j===k||j===k+1?K:W,20))+
      seg([55+k*40,212],[95+k*40,212],A,4)+label(190,249,'Sorted positions',B,20);
    return instrument(quantiles[a]+'   ·   '+'AB'[b],g+status('Pair',list(xs.slice(k,k+2)),'Marker',quantile(xs,a),p),'Use the selected pair',
      [['Record','AB'[b]],['Sorted',list(xs)],['Statistic',quantiles[a]],['Middle pair',list(xs.slice(k,k+2))],['Value',quantile(xs,a)]]);
  },
  [count('In A the central pair is three and eight. Median?',5.5,'data units','Average the two middle values.'),quantileQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Eight sorted values are '+list([n,n+1,n+3,n+4,n+6,n+8,n+10,n+11+h])+'. Use the median of each half for quartiles.'+(r?' Compare the upper and lower markers.':''),
      count('Median?',n+5,'data units','Average positions four and five.'),...(r?[count('Interquartile range?',7,'data units','Subtract the lower-half median from the upper-half median.')]:[]),quantileQ(i));
  });
 const split=ctrl('Boundary',2,4,6);
 lesson(33,'Area carries the share','Scale histogram height by interval width and recover probabilities from areas.',
  'Two bins cover different distances.|Each holds a share of observations.|Read the height above each interval.|How does area recover the share?',
  make('Can two bins with equal counts have different density heights?', 'Yes, if widths differ.','No, equal counts demand equal heights.','Only if they overlap.','Spreading the same share over more width reduces density.'),
  make('Which graphical quantity represents relative frequency here?', 'Bar area','Height alone for every width','The position of the right edge','Area uses both width and density height.'),
  [split,ctrl('Share left','Half','Quarter')],seq,
  plot+'Two bins span zero to eight. Left width equals the boundary. Right width equals eight minus that value. Density is the share in percent divided by bin width. The two areas together represent one hundred percent. Heights in the table are rounded to three decimals.',
  'Give each bin half the observations. Compare density for unequal widths. Then change the share. Check each area using its width and exact height before rounding.',
  (a,b,p)=>{
    const k=2+2*a,s=b?25:50,h=s/k,z=(100-s)/(8-k);
    const g=panel()+rect(49,241-4*h*p,35*k,4*h*p,0,T,K,1)+rect(49+35*k,241-4*z*p,35*(8-k),4*z*p,0,A,K,1)+
       label(49,281,0,B,18)+label(49+35*k,281,k,B,18)+label(329,281,8,B,18);
    return instrument('Density   ·   left share '+s+' %',g+status('Left height',round(h),'Right height',round(z),p),'Height in percent per unit',
      [['Left width',k],['Right width',8-k],['Left (%)',s],['Right (%)',100-s],['Left density',round(h)],['Right density',round(z)]]);
  },
  [count('A bin holds fifty percent over two units. Density height?',25,'% per unit','Divide the share by the width.'),densityQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A histogram with frequency density uses a bin holding '+n*h+' observations across width '+h+'. Frequency density is count divided by width.'+(r?' The same count is spread across twice the width in a second example.':''),
      count('First height?',n,'observations per unit','Divide count by width.'),...(r?[count('Second height?',n/2,'observations per unit','Doubling width halves density for equal counts.')]:[]),densityQ(i));
  });
 lesson(34,'A gap that vanished','Check whether an apparent gap survives a change of bin width and compare against the raw marks.',
  'A histogram appears to have a gap.|Keep the original marks in view.|Widen the bins without changing observations.|What can the new picture establish?',
  make('If a gap disappears when bins widen, did the observations change?', 'No, the grouping changed.','Yes, new observations filled the gap.','Only if the bars use a different color.','A grouping change can alter appearance without new measurements.'),
  make('How might you check a sparse feature?', 'Compare raw values and several sensible bin choices.','Keep only the most dramatic plot.','Replace all empty bins with one.','Inspect sensitivity to the representation.'),
  [widthCtrl,sampleCtrl],[[0,0],[1,0],[2,0],[2,1]],
  sampleNote+'Amber marks show every value below the bars. Repeated observations are stacked. Empty bins count only across the displayed zero-to-twelve range.',
  'In A, compare width two with width six and count empty bins. Inspect the raw interval between three and eight. Repeat for B. State what changed in the display.',
  (a,b,p)=>{
    const {g,counts}=hist(a,b,p,true),n=counts.filter(x=>x===0).length;
    return instrument('Record '+'AB'[b]+'   ·   width '+widths[a],g+status('Empty bins',n,'Observations',8,p),'Amber dots are raw observations',
      [['Record','AB'[b]],['Raw values',list(samples[b])],['Width',widths[a]],['Counts',list(counts)],['Empty bins',n]]);
  },
  [records('For A, how many sampled values are strictly between three and eight?',0,'The raw set jumps from three to eight.'),featureQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('Four neighboring equal-width bins have counts '+list([n,0,0,h])+'. Widening merges the first pair and the second pair.'+(r?' Compare empty bins before and after.':''),
      records('How many observations are in the first merged bin?',n,'Add the first two counts.'),...(r?[count('How many merged bins are empty?',0,'bins','Each merged bin includes a positive count.')]:[]),featureQ(i));
  });

 const scatterQ=i=>Q(i,'Does a positive association by itself show that increasing one variable causes the other?', 'No, other variables or selection may explain the pattern.','Yes, a rising pattern proves a cause.','Yes, a larger plot guarantees causation.','A scatterplot describes paired observations. Causal claims need additional design and evidence.');
 const facetQ=i=>Q(i,'What does splitting a plot into facets help reveal?', 'Patterns within each subgroup on comparable axes','A guarantee that all differences are causal','An automatic cure for missing observations','Small panels can expose different subgroup patterns while retaining the same scales.');
 const overlapQ=i=>Q(i,'Why can one visible marker conceal several observations?', 'Two or more records can have identical plotted coordinates.','Every plotted coordinate is always unique.','One marker always counts as exactly one record.','Use counts or another explicit multiplicity cue when points overlap.');
 const mixQ=i=>Q(i,'How can the combined direction differ from both subgroup directions?', 'The subgroup proportions can change across the horizontal axis.','Combining groups must preserve each direction.','One subgroup must have a negative change.','Different mixes of high- and low-baseline groups can dominate their individual trends.');
 const trends=['Rising','Level','Falling'];
 const scatter=(xs,ys,p)=>{
   const pt=(x,y)=>[68+48*x,246-18*y];
   return panel()+repeat(3,j=>seg(pt(0,4*j),pt(5,4*j),D,2,'4 4')+label(51,252-72*j,4*j,B,16))+
     repeat(5,j=>label(68+48*j,279,xs[j],B,17)+pin(pt(j,ys[j]),T))+seg([68,245],[68+192*p,245],W,2);
 };
 lesson(41,'Read the pairs','Inspect ordered pairs and distinguish a direction of association from a causal claim.',
  'Each point joins two recorded variables.|Read the horizontal coordinate first.|Follow the pattern across observations.|What does a rising pattern establish?',
  make('What does one dot represent in this view?', 'Two measurements belonging to one observation','Two unrelated totals','An entire causal mechanism','Each coordinate pair comes from the same observation.'),
  make('How can a pattern be described without assigning cause?', 'Report how the recorded values vary together.','Claim one variable controls every other factor.','Remove the axis names.','Describe the data and reserve explanation for a suitable investigation.'),
  [ctrl('Pattern',...trends),ctrl('Y offset',0,2)],seq,
  plot+'The x values are one through five. Read the y values from the same row positions in the table. A common vertical offset shifts all points without changing their differences. These are paired observations, not an intervention.',
  'Compare the rising and falling examples. Keep one pattern and change the offset. Compare the signed change from first to last in both views.',
  (a,b,p)=>{
    const xs=[1,2,3,4,5],ys=xs.map(x=>4+(1-a)*(x-3)+2*b);
    return instrument(trends[a]+'   ·   offset '+2*b,scatter(xs,ys,p)+status('First y',ys[0],'Last y',ys[4],p),'Horizontal axis x   ·   vertical y',
      [['Pattern',trends[a]],['Offset',2*b],['x',list(xs)],['y',list(ys)],['Change in y',ys[4]-ys[0]]]);
  },
  [score('As x increases, y moves from two to six points. Signed y change?',4,'Subtract the earlier y value from the later one.'),scatterQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('At increasing x positions the first y is '+n+' points and the final y is '+2*n+'.'+(r?' A second display adds '+h+' to every y.':''),
      score('Original y change?',n,'Compare the two y values.'),...(r?[score('Shifted final y?',2*n+h,'Apply the offset to the final point.')]:[]),scatterQ(i));
  });
 const facets=(pairs,p)=>{
   return repeat(2,j=>{
     const x=31+170*j,q=pairs[j],pt=i=>[x+24+99*i,241-9*q[i]];
     return panel(x,81,153,185)+repeat(4,k=>seg([x+9,241-45*k],[x+144,241-45*k],D,1,'4 4'))+
      seg(pt(0),pt(1),j?A:T,3)+repeat(2,k=>mark(...pt(k),j))+label(x+78,289,j?'B':'A',W,19);
   })+tick(55,68,274,p);
 };
 lesson(42,'Open the facets','Compare the directions of change in two subgroup panels with common scales.',
  'Two groups share one horizontal interval.|Give each group its own panel.|Keep both vertical scales identical.|Which patterns would a single average hide?',
  make('Can two groups change in opposite directions?', 'Yes, one can rise as another falls.','No, a combined chart forces agreement.','Only if their scales differ.','An overall change can conceal divergent changes.'),
  make('Why preserve the same axes across panels?', 'Equal distances then encode equal changes.','It forces the same end value.','It removes every confounding factor.','A shared scale makes differences easier to inspect.'),
  [ctrl('B trend',...trends),ctrl('B start',6,10)],seq,
  plot+'Each panel compares an earlier and later point on a zero-to-fifteen scale with five-point grid spacing. A moves from two to six. B begins at the selected start and changes by plus four, zero or minus four. Each group has equal weight at both times.',
  'Set B to Falling. Compare changes and combine the two groups with equal weights. Check whether the combined change tells you either group’s direction.',
  (a,b,p)=>{
    const y=6+4*b,z=y+4*(1-a),pairs=[[2,6],[y,z]];
    return instrument('Early to late   ·   shared scale',facets(pairs,p)+status('A change',4,'B change',z-y,p),'Equal-weight change   ·   '+((4+z-y)/2),
      [['A early, late','2, 6'],['B early, late',list(pairs[1])],['A change',4],['B change',z-y],['Combined change',(4+z-y)/2]]);
  },
  [score('Equal-size groups change by plus four and minus four. Combined change?',0,'Opposite equal changes cancel.'),facetQ(1)],
  (i,r)=>{
    const n=2*i+4,h=i%2+2;
    return work('Two groups with equal fixed weights show changes of '+2*n+' and '+(-2*h)+' points.'+(r?' Inspect the gap between the two changes too.':''),
      score('Combined change?',n-h,'Take the equally weighted mean of the signed changes.'),...(r?[score('Absolute gap between changes?',2*n+2*h,'Subtract the negative value from the positive one.')]:[]),facetQ(i));
  });
 const pile=[[1,2],[3,5],[5,4],[6,7]];
 lesson(43,'Points on top of points','Recover observation counts when coordinates coincide.',
  'Look closely at these plotted points.|Several records might share one position.|Add counts beside the marks.|How many observations were hidden underneath?',
  make('Can the chart contain fewer visible positions than records?', 'Yes, overlapping records can share coordinates.','No, every record creates a different position.','Only with missing axes.','Two valid records can coincide graphically.'),
  make('What preserves exact positions and counts together?', 'Count labels at the shared positions','Move marks randomly and hide that fact','Erase repeated records before counting','Explicit multiplicities preserve the coordinate and its frequency.'),
  [ctrl('At second point',1,3,5),ctrl('Labels','Hidden','Counts')],seq,
  plot+'Four coordinates are occupied. Their frequencies in order are one, the selected count, two and one. Repeats are genuine separate observations. Count labels report multiplicity, not y values.',
  'Increase the records at the second position with labels hidden. Then reveal counts and compare records with occupied positions.',
  (a,b,p)=>{
    const ns=[1,1+2*a,2,1],v=sum(ns);
    const g=panel()+repeat(4,j=>{
      const [u,v]=pile[j],x=53+u*39,y=256-v*20;
      return pin([x,y],T)+(b?label(x+24,y+6,ns[j],W,21):'');
    });
    return instrument(b?'Count labels shown':'Points overlap',g+status('Positions',4,'Records',v,p),'Extra records at shared points   ·   '+(v-4),
      [['Labels',b?'Counts':'Hidden'],...pile.map((x,j)=>['Count at ('+list(x)+')',ns[j]]),['Total records',v],['Positions',4],['Hidden extras',v-4]]);
  },
  [records('Four positions have counts one, three, two and one. Total observations?',7,'Add each position’s frequency.'),overlapQ(2)],
  (i,r)=>{
    const n=2*i+3,h=i%2+2;
    return work('A scatterplot has '+n+' occupied positions. Exactly one contains '+(n+h)+' observations and all other positions have one.'+(r?' Compare the true total with the position count.':''),
      records('Total observations?',2*n+h-1,'Count the repeated position and all singleton positions.'),...(r?[records('Records hidden beyond one per occupied position?',n+h-1,'Subtract one per position.')]:[]),overlapQ(i));
  });
 const mixCtrl=ctrl('Mix','Equal','Shifted','Reversed');
 const mixes=[[2,2],[3,1],[1,3]];
 lesson(44,'A reversal in the totals','Compare within-group changes with pooled means under changing group proportions.',
  'Both groups have a measurement history.|Compare the two histories separately.|Now change their proportions over time.|What happens to the pooled direction?',
  make('Can two rising groups yield a falling combined average?', 'Yes, with changing group proportions.','No, averages always preserve both subgroup trends.','Only when every observation is missing.','The group mix can change while each subgroup mean rises.'),
  make('Which extra information helps explain a reversal?', 'Counts by group at each time','Only the final pooled mean','Only the line colors','Weight each subgroup mean by its own count in the corresponding period.'),
  [mixCtrl,ctrl('View','Pooled','Groups')],seq,
  plot+'Four records per period. Group A means rise from ten to fourteen and B from zero to four. Equal uses two A records each time. Shifted changes A from three to one. Reversed changes A from one to three. B supplies the remaining records. Both graphs use zero through fifteen.',
  'Find the mix where the pooled mean falls. Switch to groups without changing the mix. Explain how the counts produce a different direction in the summary.',
  (a,b,p)=>{
    const [m,n]=mixes[a],x=10*m/4,y=(14*n+4*(4-n))/4;
    const g=b?facets([[10,14],[0,4]],p):panel()+repeat(4,j=>seg([51,245-48*j],[337,245-48*j],D,1,'4 4'))+
      seg([78,245-9.6*x],[306,245-9.6*y],T,4)+pin([78,245-9.6*x],T)+pin([306,245-9.6*y],A)+label(191,284,'Earlier to later',W,21);
    return instrument(mixCtrl.options[a]+'   ·   '+(b?'groups':'pooled'),g+status('Earlier mean',x,'Later mean',y,p),'Pooled change   ·   '+(y-x),
      [['View',b?'Groups':'Pooled'],['A counts',list([m,n])],['B counts',list([4-m,4-n])],['A means','10, 14'],['B means','0, 4'],['Pooled earlier',x],['Pooled later',y],['Pooled change',y-x]]);
  },
  [score('Pooled means move from 7.5 to 6.5. Signed change?',-1,'Subtract the earlier value despite both groups increasing.'),mixQ(0)],
  (i,r)=>{
    const n=i+2;
    return work('Four records per period. In A the means go from '+8*n+' to '+9*n+'. In B they go from zero to '+n+'. A contributes three records initially and one later. B supplies the rest.'+(r?' Compare pooled and individual changes.':''),
      score('Pooled first mean?',6*n,'Use three A observations and one B.'),score('Pooled second mean?',3*n,'Use one A observation and three B.'),
      ...(r?[score('Change within group B?',n,'Compare B means only.')]:[]),mixQ(i));
  });

 const intervalQ=i=>Q(i,'Why display an interval with a point estimate?', 'It communicates uncertainty under the stated model.','It guarantees every individual value lies inside.','It proves the central estimate is exactly true.','An interval for a mean concerns uncertainty about the mean. Individual observations can lie far outside.');
 const sizeQ=i=>Q(i,'What can a larger independent sample improve under fixed spread?', 'Precision of the mean estimate','Every source of bias automatically','All missing regions automatically','Random error in a mean can shrink with sample size. Coverage and measurement problems may persist.');
 const missingQ=i=>Q(i,'Why give missing data their own symbol?', 'No reading is different from a measured zero.','Missing always means zero.','A map cannot display an unknown state.','A dash marks an unavailable estimate. Zero is a measured quantity.');
 const evidenceQ=i=>Q(i,'What would be a responsible response to weak station evidence?', 'Report the uncertainty or absence and avoid a precise comparison.','Treat the missing value as a record low.','Rank by the highest point estimate regardless of spread.','Check sample size, interval width and missingness before describing a difference.');
 const whisker=(x,a,b,c,y)=>seg([x(a),y],[x(b),y],c,5)+repeat(2,j=>seg([x(j?b:a),y-10],[x(j?b:a),y+10],c,3));
 const ribbon=(v,d,p,goal)=>{
   const x=k=>47+14.4*k;
   return panel()+repeat(5,j=>seg([x(5*j),88],[x(5*j),245],D,1)+label(x(5*j),281,5*j,B,18))+
     (goal==null?'':seg([x(goal),93],[x(goal),246],A,3,'6 4'))+
     whisker(x,v-d*p,v+d*p,T,171)+pin([x(v),171],W);
 };
 lesson(51,'A point with whiskers','Read a stated uncertainty interval and compare it with a reference without claiming certainty.',
  'A station reports a single estimate.|Read the whiskers around that point.|Inspect the marked reference value.|Which comparisons might still be uncertain?',
  make('Can two estimates with the same center have different uncertainty?', 'Yes, interval widths may differ.','No, the center fixes every endpoint.','Only if one estimate is missing.','The center and precision report different information.'),
  make('Why specify what the whiskers mean?', 'Different intervals describe different quantities.','Whiskers always show the smallest and largest observations.','All whiskers imply certainty.','A chart needs the interval definition as well as its endpoints.'),
  [ctrl('Center',8,10,12),ctrl('Margin',1,3)],seq,
  plot+'The dot marks an estimated mean. Whiskers are a supplied uncertainty interval for the mean, extending equally by the selected margin. Reference ten is the vertical dashed line. Count either endpoint as included. No statistical significance test is implied.',
  'At center eight compare both margins. Check whether ten is included. Compare total width with the margin on each side.',
  (a,b,p)=>{
    const v=8+2*a,d=1+2*b;
    return instrument('Reference   ·   10 points',ribbon(v,d,p,10)+status('Estimate',v,'Margin',d,p),'Interval   ·   '+(v-d)+' to '+(v+d),
      [['Estimate',v],['Margin',d],['Lower',v-d],['Upper',v+d],['Width',2*d],['Includes ten',Math.abs(10-v)<=d?'Yes':'No']]);
  },
  [score('An interval runs from seven to thirteen points. Total width?',6,'Subtract the lower endpoint from the upper.'),intervalQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('An estimated mean is '+2*n+' points with symmetric margin '+h+'.'+(r?' Compare the full interval width.':''),
      score('Lower endpoint?',2*n-h,'Subtract one margin.'),score('Upper endpoint?',2*n+h,'Add one margin.'),...(r?[score('Full width?',2*h,'Add both half widths.')]:[]),intervalQ(i));
  });
 lesson(52,'Count and precision','Relate sample size to standard error for independent measurements with a fixed spread.',
  'Keep the estimated center in place.|Change the number of independent observations.|Now try a more variable signal.|Which whiskers should be wider?',
  make('Can adding independent observations narrow the uncertainty of a mean?', 'Yes, when the spread stays fixed.','No, uncertainty always increases.','Only if the mean also changes.','Under independence the standard error falls as the square root of sample size grows.'),
  make('Why distinguish a repeated copy from a new measurement?', 'Copies do not add independent information.','A duplicate adds an independent result automatically.','The copied number must differ.','A sampling model needs the right independent units.'),
  [ctrl('Independent count',4,16,64),ctrl('Spread',4,8)],seq,
  plot+'The estimate is ten. Model independent observations with known common standard deviation, called spread here. Standard error of their mean equals spread divided by the square root of sample size. The whiskers show one standard error on each side. They are not a specified confidence level.',
  'Quadruple the sample size twice while preserving spread. Compare each half-width. Then double spread at one sample size.',
  (a,b,p)=>{
    const n=4*4**a,s=4+4*b,d=s/Math.sqrt(n);
    return instrument('Mean   ·   one standard error',ribbon(10,d,p,null)+status('Count',n,'Spread',s,p),'Standard error   ·   '+d,
      [['Mean',10],['Count',n],['Standard deviation',s],['Standard error',d],['Lower',10-d],['Upper',10+d]]);
  },
  [score('Spread eight points and sixteen independent values. Standard error of their mean?',2,'Divide eight by four.'),sizeQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('The spread is '+n*h+' points. Divide by the square root of '+h*h+' independent observations for the standard error.'+(r?' A new estimate uses four times that count at equal spread.':''),
      score('First standard error?',n,'Take the square root before dividing.'),...(r?[score('Second standard error?',n/2,'Four times the sample size halves the standard error.')]:[]),sizeQ(i));
  });
 const sites=['Bay','Ridge','Vale'],stationCtrl=ctrl('Station',...sites);
 const sitePos=[[98,202],[179,130],[281,183]];
 const regions=(a,p,values=null)=>{
   const g=path('M44 138 L116 87 L166 103 L209 71 L333 127 L313 226 L230 252 L128 240 L66 264 Z','#74a4cc',3,'#1b4560')+
    path('M116 87 L145 171 L128 240 M145 171 L209 173 L230 252 M209 173 L248 90',B,2)+
    path('M58 152 Q88 132 114 164 Q154 207 210 201 Q269 180 283 225',T,3);
   return g+repeat(3,j=>{
     const [x,y]=sitePos[j],empty=values&&values[j]===null;
     return (empty?path('M'+(x-9)+' '+(y-9)+' l18 18 m-18 0 l18 -18',P,4):symbol(j,x,y,p))+
       (j===a?disk([x,y],19+3*p,'none',W,3):'')+label(x,y+43,sites[j],W,20);
   });
 };
 const depth=[0,null,4];
 lesson(53,'A blank patch on the map','Distinguish an absent station reading from a measured zero with clear symbols and text.',
  'Find the three stations on this map.|Read the value at each one.|A missing report has its own symbol.|How should it enter a summary?',
  make('Does an absent rainfall reading establish dry weather?', 'No, the amount is unknown.','Yes, it must be zero.','Only when another station is wet.','Keep missingness distinct from a measured zero.'),
  make('How can a chart make missingness explicit?', 'Use a distinct symbol and a written status.','Hide the site entirely.','Display a zero without a note.','The reader should see both the location and the missing status.'),
  [stationCtrl,ctrl('Ridge','Missing','Late report')],seq,
  plot+'The outlined station is selected. Bay measured zero millimetres and Vale four. An X marks a missing report at Ridge. A later report supplies two millimetres. Average only the observed sites and state the divisor.',
  'Compare Bay with Ridge before its report. Then reveal the late value. Compare the divisor and mean separately, even if the mean stays unchanged.',
  (a,b,p)=>{
    const xs=b?[0,2,4]:depth,v=xs[a];
    return instrument('Rainfall   ·   millimetres',regions(a,p,xs)+status('Selected',sites[a],'Reading',v===null?'Missing':v+' mm',p),'Observed stations   ·   '+(2+b),
      [['Station',sites[a]],['Status',v===null?'Missing':'Observed'],['Selected (mm)',v??'Missing'],...sites.map((s,j)=>[s+' (mm)',xs[j]??'Missing']),['Divisor',2+b],['Observed mean (mm)',2]]);
  },
  [count('Bay measured zero. Vale measured four. Ridge has no reading. Number of observed stations?',2,'stations','Both measured values count.'),missingQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A map expects '+(2*n+h)+' sites. '+h+' have no reading, '+n+' have a measured zero, and all others report positive rainfall.'+(r?' Positive stations each report six millimetres.':''),
      count('Observed sites?',2*n,'sites','Include the measured zero group.'),...(r?[mm('Mean among observed sites?',3,'Half the observed sites report six and half report zero.')]:[]),missingQ(i));
  });
 const estimates=[10,13,null],sizes=[64,4,0],margins=[1,4,null];
 lesson(54,'Which stations need a closer look?','Identify weak evidence using interval width, sample size and missing status together.',
  'Three stations have different evidence.|Read each available sample count.|Compare the intervals on one scale.|Which comparison needs more information?',
  make('Does the largest point estimate necessarily have the strongest evidence?', 'No, its uncertainty may be large.','Yes, a larger value implies a larger sample.','Only if the points share an axis.','Look at the sample size and uncertainty together.'),
  make('Why distinguish a missing station from an imprecise one?', 'A missing station has no estimate to compare.','Both have a measured value of zero.','A missing station has perfect precision.','A wide interval and no interval at all represent different states.'),
  [stationCtrl,ctrl('Width limit',4,8)],seq,
  plot+'Bay has estimated mean ten with margin one and 64 observations. Ridge has thirteen with margin four and four observations. Vale has no observations. Flag total width greater than the chosen limit, and mark missing estimates separately. This is a display review rule, not a significance test.',
  'Check each station at limit four. Move to eight and see which status changes. Compare sample sizes and explain why missing evidence cannot be ranked by point estimate.',
  (a,b,p)=>{
    const n=estimates[a],m=margins[a],h=4+4*b,state=n===null?'Missing':m*2>h?'Wide':'In limit';
    return instrument(sites[a]+'   ·   width limit '+h,(n===null?regions(a,p,estimates):ribbon(n,m,p,null))+status('Count',sizes[a],'Status',state,p),
      n===null?'No reading':'Interval   ·   '+(n-m)+' to '+(n+m),
      [['Station',sites[a]],['Count',sizes[a]],['Estimate',n??'Missing'],['Width',n===null?'Missing':m*2],['Limit',h],['Status',state]]);
  },
  [score('Ridge has interval nine through seventeen points. Total width?',8,'Subtract nine from seventeen.'),evidenceQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Use a width limit of '+2*n+'. A has interval from '+h+' to '+(h+n)+'. B has interval from '+h+' to '+(h+3*n)+'. C is missing.'+(r?' Report the amount by which B exceeds the limit.':''),
      score('Width of B?',3*n,'Compare the endpoints.'),...(r?[score('Excess width?',n,'Subtract the limit.')]:[]),
      Q(i,'Which available interval is too wide for this criterion?', 'B','A','C','Only B exceeds the limit. C has no interval.'),evidenceQ(i));
  });

 const linkedQ=i=>Q(i,'How can you tell a linked selection is consistent?', 'The selected station, period and measure match in all views.','The views have matching background colors.','Every panel has the same height.','A shared selection key should identify one record across map, graph and table.');
 const tableQ=i=>Q(i,'What makes a table a useful equivalent of this chart?', 'Include station and time labels, units, exact values and missing status.','Include only the chart title.','Repeat only the most striking value.','A text view should allow the same comparison without relying on visual marks.');
 const usabilityQ=i=>Q(i,'What should a usability check record alongside an answer?', 'Whether the task was reachable and the selection stayed consistent.','Only how quickly the first tester finished','Only the most common screen size','A matching number alone can miss barriers such as lost focus or a stale selection.');
 const parityQ=i=>Q(i,'Why check both input routes with the same selection?', 'It isolates differences caused by how the view is operated.','Equal results guarantee accessibility for every person.','Matching colors prove keyboard access.','Verify that the control can be reached and the exact station, period and value agree. Test additional user needs separately.');
 const periods=['Morning','Noon'];
 const periodCtrl=ctrl('Period',...periods);
 const rain=[[2,5,8],[6,3,8]];
 const stationNote='Synthetic station totals in millimetres for two equal observation intervals. Bay, Ridge and Vale have morning totals 2, 5 and 8. Noon totals are 6, 3 and 8. ';
 function linked(a,b,p){
   const chart=repeat(3,j=>{
     const y=113+66*j,d=rain[b][j];
     return label(394,y+6,sites[j],j===a?W:B,18)+rect(430,y-13,d*17,26,4,j===a?T:D,j===a?W:'none',1)+label(447+d*17,y+7,d,W,20)+
       (a===j?seg([430,y+19],[430+d*17,y+19],W,3):'');
   });
   return group(-4,12,regions(a,p),.95)+chart;
 }
 const entries=(a,b)=>[['Selected station',sites[a]],['Period',periods[b]],['Selected rainfall (mm)',rain[b][a]],...sites.map((s,j)=>[s+' · '+periods[b]+' (mm)',rain[b][j]])];
 lesson(61,'One selection, three views','Connect one station and time selection to the map, chart and text table.',
  'Choose a station from the controls.|Trace its ring on the map.|Find the matching underlined chart row.|Can the table confirm your reading?',
  make('What should change when the station selection changes?', 'The marked map point, selected row and table summary','The source rainfall measurements','Every station name in the source','A selection chooses an existing record.'),
  make('What identifies a reading in these views?', 'Station and period together','Bar color alone','The order of the bars alone','A stable record key avoids ambiguity.'),
  [stationCtrl,periodCtrl],seq,
  stationNote+'Choose a station in the Station control and then a period. The selected site has a ring on the map, its bar is underlined and the first three rows of the readings table repeat the selection and amount. The controls drive all views together.',
  'Select Ridge in each period. Compare the ring, underline and named table entries. Select Vale next and check whether the time changed when you selected only the station.',
  (a,b,p)=>instrument('Station rainfall   ·   '+periods[b],linked(a,b,p),sites[a]+'   ·   '+rain[b][a]+' mm',entries(a,b)),
  [mm('Ridge at noon. Which amount should all three views identify?',3,'Ridge has five in the morning and three at noon.'),linkedQ(0)],
  (i,r)=>{
    const n=2*i+4,h=i%2+2;
    return work('A separate map selects Coast. Coast measured '+n+' mm early and '+(n+h)+' mm late. Hills measured '+2*n+' mm late. The period is late.'+(r?' Compare with the earlier Coast reading.':''),
      mm('Which value should the linked table show?',n+h,'Match station and period.'),...(r?[mm('Change for the selected station?',h,'Compare the two Coast readings.')]:[]),linkedQ(i));
  });
 lesson(62,'A table that tells the story','Use exact row names, units and status to retrieve the chart’s evidence without color or position.',
  'Read the selected station by name.|Locate its two labeled time periods.|Compare the values through the table.|What change can you describe without color?',
  make('Should a text alternative support the same comparison?', 'Yes, include the evidence behind the display.','No, a color name alone is enough.','No, a title reproduces the whole dataset.','Readers need the values, labels and units for a comparison.'),
  make('How should a missing reading be expressed?', 'Mark it explicitly as missing.','Leave an unexplained zero.','Use only a lighter shade.','A missing measurement and a measured zero have different meanings.'),
  [stationCtrl,ctrl('Display','Amounts','Change')],seq,
  stationNote+'Use the readings table first. The change is noon minus morning. The chart always uses a common zero for amount bars. The last setting also displays the signed change as text. The table retains all three exact values.',
  'Using just the named rows, identify a rise, a fall and no change. Then inspect the same selected station in the plot. Compare the signed change and its unit.',
  (a,b,p)=>{
    const x=rain[0][a],y=rain[1][a];
    return instrument(sites[a]+'   ·   rain in mm',pairBars(x,y,0,10,p)+status('A morning',x+' mm','B noon',y+' mm',p),b?'Noon minus morning   ·   '+(y-x)+' mm':'A morning   ·   B noon',
      [['Station',sites[a]],['Display',b?'Change':'Amounts'],[sites[a]+' morning (mm)',x],[sites[a]+' noon (mm)',y],[sites[a]+' noon minus morning (mm)',y-x]]);
  },
  [mm('Ridge has five in the morning and three at noon. Noon minus morning?',-2,'Report a signed decrease in the same unit.'),tableQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('The table lists Creek morning '+2*n+' mm and Creek noon '+n+' mm. Ridge morning is '+h+' mm. Ridge noon is missing.'+(r?' Count the observed entries across both stations.':''),
      mm('Creek noon minus morning?',-n,'Use the two named Creek rows.'),...(r?[records('How many entries have measured values?',3,'The explicitly missing entry does not count.')]:[]),tableQ(i));
  });
 const reportModes=['Matched','Stale row','Blocked'];
 lesson(63,'A usable result','Evaluate sample usability reports for unreachable controls or inconsistent results.',
  'Two testers repeat a chart task.|Read how each reached the selection.|Check the name beside each answer.|Could matching numbers conceal a problem?',
  make('Can the same number appear for different selections?', 'Yes, several stations or times may share a value.','No, a number uniquely identifies the source.','Only in tiny charts.','Check record identity as well as the result.'),
  make('What if a control cannot be reached?', 'Record an access failure.','Assume the intended value was selected.','Pass the test if a different route worked.','Operability is a separate requirement.'),
  [ctrl('Test report',...reportModes),ctrl('Requested','Ridge','Vale')],seq,
  stationNote+'These are hypothetical test reports, not faults in the controls here. The request is noon. Touch reports the correct station and time. Stale row means keyboard returned the morning row. Blocked means the reported keyboard control could not be reached. Pass only if both routes reached the exact station, time and value.',
  'Set Vale and inspect the stale-row report. Check why the numbers agree but the task still fails. Compare an unreachable control with a reachable but incorrect result.',
  (a,b,p)=>{
    const j=b+1,x=rain[1][j],y=a===2?null:rain[1-a][j];
    const g=panel()+label(116,128,'Touch',B,22)+label(269,128,'Keys',B,22)+label(116,172,'Noon',T,24)+
      label(269,172,['Noon','Morning','Blocked'][a],a?A:T,22)+label(116,217,x+' mm',W,22)+label(269,217,y===null?'–':y+' mm',W,22);
    return instrument(sites[j]+'   ·   simulated check',g+status('Report',reportModes[a],'Pass',a?'No':'Yes',p),'Request   ·   '+sites[j]+' at noon',
      [['Request',sites[j]+' at noon'],['Report',reportModes[a]],['Touch','Noon, '+x+' mm'],['Keyboard',a===2?'Blocked':periods[1-a]+', '+y+' mm'],['Pass',a?'No':'Yes']]);
  },
  [Q(1,'Both outputs read eight, but one says morning for a noon request. Status?', 'Fail, the period is stale.','Pass, because only the value matters.','Pass if the chart is colorful.','A correct number for the wrong period is not a correct selection.'),usabilityQ(2)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A synthetic audit logs '+(2*n+h)+' tasks. '+h+' were unreachable and a distinct '+n+' returned an earlier period. The others were reachable with matching values and keys.'+(r?' Report total failed tasks too.':''),
      count('Fully successful tasks?',n,'tasks','Subtract both disjoint failure groups.'),...(r?[count('Failed tasks?',n+h,'tasks','Combine unreachable and stale reports.')]:[]),usabilityQ(i));
  });
 lesson(64,'Repeat the chart task','Verify that station, period and value agree across an equivalent keyboard or touch task.',
  'Choose one station and time period.|Follow its linked map and chart.|Check the result against the table.|Would another input route agree?',
  make('Which result supports equivalent access for this task?', 'Both routes reach the same station, time and value.','The chart has the same background on both screens.','One route works and the other was never checked.','Compare outcomes using the same request.'),
  make('What should you record if a route is unavailable?', 'Mark it untested and describe the limitation.','Assume it works.','Invent a result from another device.','An untested path is not a verified one.'),
  [stationCtrl,periodCtrl],[[0,0],[1,0],[1,1],[0,1]],
  stationNote+'The ring, underline, named table and exact summary share a single selection. On a keyboard use Tab to reach the station and period lists and the native selection keys to choose. On touch use the same lists. No input mechanism is required for scoring. If only one is available, use the supplied comparison cases to audit the other.',
  'Check Ridge at noon with the controls available to you. Compare against a reference touch and keyboard record of Ridge, Noon, 3 mm. Move to Bay at noon and verify all three fields again. State which routes were directly tested.',
  (a,b,p)=>{
    const n=rain[b][a],best=Math.max(...rain[b]);
    return instrument('Check   ·   '+sites[a]+' at '+periods[b],linked(a,b,p),'Selected '+n+' mm   ·   highest '+best+' mm',
      [...entries(a,b),['Period maximum (mm)',best],['Selected gap to highest (mm)',best-n]]);
  },
  [mm('At noon the maximum is eight. Ridge reports three. Gap from Ridge to the maximum?',5,'Compare the same period across stations.'),parityQ(0)],
  (i,r)=>{
    const n=2*i+4,h=i%2+2;
    return work('Both routes could be operated. The request is Lake at noon. The source gives '+n+' mm at dawn and '+(n+h)+' mm at noon. Touch reports Lake at noon with '+(n+h)+' mm. Keyboard reports Lake at '+(r?'dawn with '+n:'noon with '+(n+h))+' mm.',
      mm('Expected value for the requested record?',n+h,'Use the source before comparing the routes.'),...(r?[mm('Absolute difference between the two reports?',h,'Compare actual returned values.')]:[]),
      Q(i,'Did both routes satisfy this specific task?',r?'No, the keyboard report uses the wrong period.':'Yes, both match the request.',r?'Yes, both match the request.':'No, the keyboard report uses the wrong period.','A reachable control guarantees a correct selection.','Check route access, station, time and reported amount together.'),parityQ(i));
  });
})(typeof window==='undefined'?globalThis:window);
