/* Numerical Methods · U01-P11. Finite examples use synthetic data. Every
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
   const id='U01-P11-C0'+String(code)[0]+'-'+(code%10===4?'CAP':'T0'+code%10);
   const controls=[u,v],lines=cues.split('|');
   const pairs=vals=>controls.map(c=>Number.isInteger(vals?.[c.id])&&c.options[vals[c.id]]!==undefined?vals[c.id]:0);
   const trials=sequence.slice(1).map(([a,b])=>({values:{[u.id]:a,[v.id]:b},label:u.label+' · '+u.options[a]+' / '+v.label+' · '+v.options[b]}));
   const base='n'+code;
   const panel='<defs><radialGradient id="'+base+'" cx="22%" cy="21%" r="92%"><stop stop-color="#203f54"/><stop offset=".65" stop-color="#101832"/><stop offset="1" stop-color="#050e24"/></radialGradient></defs>'+
     path('M0 0H640V360H0Z',K,1,'url(#'+base+')')+
     '<g opacity=".44">'+repeat(29,i=>disk([5+(193*i)%624,60+(137*i)%231],i%5===0?2:1,B,'none'))+'</g>'+
     seg([23,53],[617,53],D,2)+seg([23,303],[617,303],D,2);
   const index=i=>Number.isSafeInteger(i)&&i>=0?i%180:0;
   bank[id]={id,city:id,title,goal,subject:'Numerical Methods',lines,controls,trials,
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
 const noun=(n,s)=>n+' '+s+(n===1?'':'s');
 const slab=(x,y,w,h,color=K,s=D)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+color+'" stroke="'+s+'" stroke-width="2"/>';
 const scan=(p,x=65,w=510,y=280)=>seg([x,y],[x+w,y],D,2)+diamond([x+w*p,y],V);

 const format=x=>x===0?'0':String(+x.toPrecision(6)).replace('-','−');
 const rows=items=>items.map(([s,n])=>[s,typeof n==='number'?format(n):n]);
 const plot=(f,n,color,width=4,dash='')=>path('M'+xy(f(0))+repeat(n,j=>'L'+xy(f((j+1)/n))),color,width,'none',dash);
 function chart(x0,x1,y0,y1){
   const x=t=>66+(t-x0)*508/(x1-x0),y=v=>250-(v-y0)*162/(y1-y0),at=(t,v)=>[x(t),y(v)];
   const grid=slab(53,74,534,190,K)+
     repeat(9,j=>seg([66+63.5*j,81],[66+63.5*j,254],D,1,'3 6'))+
     repeat(5,j=>seg([59,88+j*40.5],[581,88+j*40.5],D,1,'3 6'))+
     (y0<=0&&y1>=0?seg(at(x0,0),at(x1,0),B,2):'')+
     label(66,291,format(x0),B,21)+label(574,291,format(x1),B,21);
   const trace=(f,c=T,w=4,d='')=>plot(u=>{const v=x0+u*(x1-x0);return at(v,f(v));},100,c,w,d);
   const glide=(f,p)=>{const t=x0+(x1-x0)*p;return pin(at(t,f(t)),W);};
   return {x,y,at,grid,trace,glide};
 }
 // Common zero and linear scale within each pair. All numbers also appear
 // in the accessible table. The two traces use different terminal symbols.
 function meters(s,u,t,v,p,max=Math.max(Math.abs(u),Math.abs(v),1e-15)){
   return [[s,u,T],[t,v,A]].map(([name,n,c],i)=>{
     const y=122+i*108,l=65,h=l+510*Math.abs(n)/max;
     return label(202,y-22,name,B,24)+label(480,y-22,format(n),c,27)+
       slab(l,y,510,25,K,D)+(h>l?slab(l,y,Math.max(1,h-l),25,i?'#834925':'#115b65',c):'')+
       (i?diamond([l+(h-l)*p,y+12]):pin([l+(h-l)*p,y+12]));
   }).join('');
 }
 const abs=Math.abs;

 // Finite precision
 install(11,'The last digit','Separate a rounded display from its reference and track accumulated error.',
  'A sensor reports a precise reading.|The display keeps fewer decimal places.|Apply the same rule several times.|Will the small differences add up?',
  ['A display rounds 2.46 to tenths. What appears?','2.5','2.4','2.46','The nearest tenth is 2.5.','Compare distances to the neighboring tenths.'],
  ['Does printing extra zeros improve the original measurement?','No','Always','Only at zero','Formatting changes the representation alone.','Look for new information.'],
  ctrl('value','Exact reading',2.43,2.45,2.48),ctrl('mode','Display step',1,0.1,0.01),
  'Round nonnegative values to the nearest display step, with exact ties upward. Use integer hundredths so a binary representation cannot change this classroom tie. One rounding changes a value by at most half a step.',
  'Compare tenths and hundredths. Find an exact halfway case and measure its absolute error.',
  (a,b,p)=>{
    const n=[243,245,248][a],k=[100,10,1][b],v=k*Math.floor((n+k/2)/k);
    return device('Display step  '+k/100,meters('Reference',n/100,'Displayed',v/100,p,3),'Absolute error  '+abs(n-v)/100,
      rows([['Reference',n/100],['Step',k/100],['Displayed',v/100],['Signed error',(v-n)/100],['Half step',k/200]]));
  },
  [N('Round 2.45 to tenths, ties upward. Absolute error?',.05,'units','The displayed value is 2.5. The gap is five hundredths.','Compare before and after.'),
   Q(0,'If the display step halves, what happens to the worst single rounding error?','It halves.','It doubles.','It vanishes.','The bound is half the spacing.','Use the midpoint of a display interval.')],
  i=>{
    const n=205+10*i;
    return work('An exact reading is '+n+' hundredths. Round to the nearest tenth, with ties upward.',
      N('Displayed value in hundredths?',n+5,'hundredths','Move halfway upward to the next multiple of ten hundredths.','Locate the two nearest tenths.'),
      Q(i,'What determines the direction here?','The declared tie rule','The number of digits printed later','The sensor name','Both neighboring tenths are equally near.','Look at the last digit.'));
  },
  i=>{
    const k=5+i;
    return work('Each of '+k+' positive readings is 0.49 units. Round each to the nearest whole unit before summing.',
      N('Absolute error in that sum?',.49*k,'units','Every rounded value is zero. All lost parts add.','Compute the exact sum.'),
      N('Worst-case bound using only count and half-step error?',k/2,'units','Errors can all have the same sign.','Sum the individual upper bounds.'),
      Q(i,'What reduces the worst rounding bound for this total?','Add exactly and round only once.','Print each rounded value twice.','Add more zeros after each reading.','A single final rounding incurs at most half one step.','Count rounding events.'));
  });

 install(12,'The hidden increment','Recover a small change without letting a large intermediate swallow it.',
  'Add a tiny movement to this baseline.|Take the large baseline away again.|Now change the order of operations.|Where did the missing movement go?',
  ['In exact arithmetic what is (B + d) − B?','d','B','Always zero','The two baseline terms cancel.','Group equal and opposite terms.'],
  ['Why could a computer lose a small increment?','Neighboring stored numbers may be far apart.','Subtraction has no sign.','Zero is never stored.','Finite precision gives wider spacing at large magnitudes.','Compare the increment to the local spacing.'],
  ctrl('base','Baseline','10⁶','10¹²','10¹⁶'),ctrl('delta','Increment',1,2,3,4),
  'Compare (B + d) − B with (B − B) + d using JavaScript binary64. At 10¹⁶ the next representable number above it is two units away. The exact integer reference uses the identity B + d − B = d, independently evaluated with whole integers where supported.',
  'Use a one-unit change at the largest baseline. Compare with two and three units, then reorder.',
  (a,b,p)=>{
    const base=[1e6,1e12,1e16][a],d=b+1,direct=(base+d)-base,reordered=(base-base)+d;
    const exact=typeof BigInt==='function'?Number(BigInt(base)+BigInt(d)-BigInt(base)):d;
    return device('B = '+['10⁶','10¹²','10¹⁶'][a]+'    ·    d = '+d,meters('Add then subtract',direct,'Cancel first',reordered,p,4),
      'Exact '+exact+'   ·   First error '+abs(direct-exact),[['Baseline',String(base)],['Increment',d],['Add first',direct],['Subtract first',reordered],['Exact reference',exact]]);
  },
  [N('At 10¹⁶ a one-unit addition rounds back to the baseline. What remains after subtracting it?',0,'units','Both stored operands match.','Subtract equal stored numbers.'),
   Q(2,'Where was the information lost?','When forming the large sum','Only after printing','When evaluating the exact identity','The stored sum already discarded the increment.','Inspect the intermediate result.')],
  i=>{
    const n=20+i,d=1+i%3;
    return work('A classroom machine stores only multiples of ten, rounding to the nearest. Its baseline is '+10*n+'. The exact increment is '+d+'. Round the sum before subtracting the baseline.',
      N('Stored intermediate sum?',10*n,'units','The increment is smaller than half the spacing.','Compare neighboring tens.'),
      N('Absolute error in the recovered increment?',d,'units','The stored sum equals the baseline, so subtraction returns zero.','Compare zero with the intended change.'),
      Q(i,'Why can the final subtraction fail to recover the change?','The rounded input has already lost it.','Subtraction is never exact.','All increments are negative.','Subtracting equal values faithfully returns zero.','Track the first rounding.'));
  },
  i=>{
    const n=i+11,k=3+i%4;
    return work('Two nearby lengths are '+(100*n+k)+' mm and '+100*n+' mm. Round both to the nearest 100 mm before subtracting.',
      N('Exact sum of the rounded lengths?',200*n,'mm','Both stored values equal the lower length.','Compare with half a step.'),
      N('Absolute error in their difference?',k,'mm','The rounded difference vanishes. The exact gap remains nonzero.','Subtract both ways.'),
      Q(i,'Which strategy could retain the gap?','Subtract the original readings in sufficient precision.','Store only the rounded lengths.','Pad rounded values with zeros.','Cancellation exposes earlier data loss.','Keep information until it is used.'));
  },[[0,0],[2,0],[2,1],[2,2]]);

 install(13,'Scale of the miss','Choose absolute and relative errors with the correct reference.',
  'Two instruments miss by one unit.|Their targets have very different sizes.|Compare each miss with its target.|Which error looks larger in proportion?',
  ['Estimate 22, reference 20. Absolute error?', '2','0.1','22','Take the magnitude of their difference.','Subtract before scaling.'],
  ['What normally divides absolute error to form relative error?','Magnitude of a nonzero reference','The number of digits','The signed estimate','The reference sets the comparison scale.','Which value is trusted?'],
  ctrl('ref','Reference',10,20,100),ctrl('miss','Signed miss',1,-1,2),
  'Absolute error is the magnitude of estimate minus reference. Relative error divides by the magnitude of a nonzero reference. Multiply the ratio by one hundred for a percentage.',
  'Hold the miss fixed while increasing the reference. Reverse the miss and check both magnitudes.',
  (a,b,p)=>{
    const r=[10,20,100][a],d=[1,-1,2][b];
    return device('Reference and estimate',meters('Reference',r,'Estimate',r+d,p),'Absolute '+abs(d)+'  ·  Relative '+100*abs(d)/r+'%',
      [['Reference',r],['Estimate',r+d],['Absolute error',abs(d)],['Relative error (%)',100*abs(d)/r]]);
  },
  [N('Estimate 19 and reference 20. Relative error as a percent?',5,'%','One over twenty is five percent.','Use reference magnitude.'),
   Q(0,'What if the signed error reverses?','Both error magnitudes stay fixed.','The absolute error becomes negative.','The relative error doubles.','Both metrics use magnitudes.','Take the absolute value.')],
  i=>{
    const n=i+3,k=1+i%6;
    return work('A calibration target is '+20*n+' mm and the estimate is '+(20-k)*n+' mm.',
      N('Absolute error?',k*n,'mm','Take the magnitude of the difference.','Compare the lengths.'),
      N('Relative error as a percentage?',5*k,'%','Divide by the target before multiplying by one hundred.','Use the trusted length.'),
      Q(i,'What happens if both lengths convert to centimetres?','The percentage stays fixed.','The percentage becomes ten times larger.','The percentage gets units.','The common conversion factor cancels.','Transform both quantities.'));
  },
  i=>{
    const n=i+4;
    return work('Two devices miss by '+n+' units each. Their nonzero reference magnitudes are '+10*n+' and '+40*n+' units.',
      N('Difference between reference magnitudes?',30*n,'units','Compare the scales supporting the errors.','Take larger minus smaller.'),
      N('Ratio of first relative error to second?',4,'times','The equal absolute errors cancel, leaving the inverse ratio of references.','Compare fractions.'),
      Q(i,'Which decision still needs a physical tolerance?','Whether either error is acceptable','Which reference is larger','Which percentage is smaller','A relative ranking alone supplies no performance requirement.','Look for an acceptance limit.'));
  });

 install(14,'The zero crossing','Define an error test that remains meaningful at zero.',
  'A calibration target approaches zero.|The absolute error barely changes.|Watch the relative reading grow.|What happens at the crossing itself?',
  ['Reference zero, reading 0.2. What is the absolute error?','0.2','Zero','Undefined','Absolute differences do not divide by the reference.','Measure distance to zero.'],
  ['Why is ordinary relative error unavailable at zero?','Its denominator vanishes.','The error must be zero.','The measurement has no units.','Division by zero is undefined.','Write the comparison fraction.'],
  ctrl('ref','Reference',1,0.01,0),ctrl('miss','Absolute miss',0.01,0.02,0.05),
  'Use the declared mixed test |error| ≤ 0.01 + 0.02 × |reference|. The absolute floor handles a zero reference. This is an illustrative policy. A real tolerance must follow the task and its units.',
  'Hold a small error fixed down to zero. Compare the mixed limit with an ordinary percentage.',
  (a,b,p)=>{
    const r=[100,1,0][a],d=[1,2,5][b],bound=100+2*r;
    return device('Reference '+r/100,meters('Absolute error',d/100,'Mixed limit',bound/10000,p,.05),
      (d*100<=bound?'Pass':'Fail')+'  ·  '+(r?format(100*d/r)+'% relative':'Relative unavailable'),
      [['Reference',r/100],['Error',d/100],['Relative',r?format(100*d/r)+'%':'Undefined'],['Limit',bound/10000],['Pass',yes(d*100<=bound)]]);
  },
  [N('Reference zero with absolute allowance 0.01 and a two percent relative term. Combined limit?',.01,'units','The scaled term vanishes.','Keep the absolute allowance.'),
   Q(1,'What should a report show at zero?','Absolute error and declared units','Zero percent regardless of error','A fabricated tiny denominator','A physical error and its tolerance remain interpretable.','Avoid division by zero.')],
  i=>{
    const n=i+3,k=1+i%4;
    return work('Reference is zero. An instrument reads '+n+' micrometres. The allowed error is '+(n-k)+' micrometres plus two percent of reference magnitude.',
      N('Absolute error?',n,'µm','Measure from zero.','The reading is positive.'),
      N('Amount over the limit?',k,'µm','The relative allowance contributes zero.','Subtract the absolute allowance.'),
      Q(i,'How should relative error be labeled?','Undefined','Zero percent','Exactly one hundred percent','The reference cannot be the denominator of a real ratio here.','Check division by zero.'));
  },
  i=>{
    const n=4+i,d=1+i%5;
    return work('Reference is −'+100*n+' nm. Allowed absolute error is '+d+' nm plus one percent of reference magnitude. The observed miss is '+(n+d+1)+' nm.',
      N('Combined limit?',n+d,'nm','Use a positive scale even with a negative reference.','Divide the magnitude by one hundred.'),
      N('Excess above the limit?',1,'nm','Compare the miss with the sum of both allowances.','Use common units.'),
      Q(i,'What is essential when the reference changes sign?','Use its magnitude in the allowance.','Make the tolerance negative.','Drop the physical units.','A sign reversal should not permit a negative bound.','Consider symmetry about zero.'));
  },[[0,0],[1,0],[2,0],[2,1]]);


 // Roots
 function bisect(k,n){
   let lo=1,hi=3;
   for(let j=0;j<n;j++){
     const m=(lo+hi)/2;
     if(m*m<k)lo=m;else hi=m;
   }
   return [lo,hi];
 }
 install(21,'Guard the bracket','Use continuity and opposite signs to keep a root inside an interval.',
  'A smooth curve crosses the axis.|Inspect the midpoint of this bracket.|Retain the side with opposite signs.|How tightly have we trapped the crossing?',
  ['A continuous function is negative at one end and positive at the other. What is guaranteed?','At least one zero','Exactly one zero','A zero at the midpoint','The intermediate value theorem gives existence.','Check whether the curve could cross more than once.'],
  ['Why is a sign change across a discontinuity insufficient?','A jump can skip zero.','A jump is always zero.','Signs cannot change.','Continuity connects the endpoint values.','Imagine a gap between two horizontal lines.'],
  ctrl('k','Target square',2,3,5),ctrl('cuts','Halvings',0,1,2,4),
  'For f(x) = x² − k on [1, 3] the curve is continuous and strictly increasing. Keep the half containing opposite signs. A midpoint estimate lies at most half the final bracket width from the enclosed root.',
  'Move the root by varying k. Halve the bracket and check the endpoint signs and width.',
  (a,b,p)=>{
    const k=[2,3,5][a],s=[0,1,2,4][b],f=x=>x*x-k,[lo,hi]=bisect(k,s),g=chart(1,3,-5,8);
    return device('x² − '+k+'   ·   '+s+' cuts',g.grid+g.trace(f)+[lo,hi].map(t=>seg(g.at(t,-5),g.at(t,8),A,3)+diamond(g.at(t,f(t)))).join('')+g.glide(f,p),
      'Bracket  ['+lo+', '+hi+']',rows([['Target',k],['Left',lo],['Right',hi],['Left value',f(lo)],['Right value',f(hi)],['Midpoint bound',(hi-lo)/2]]));
  },
  [N('An initial bracket has width 2. After two halvings, what is the midpoint error bound?',.25,'units','Width becomes half a unit and the error bound is half that.','Distinguish width from radius.'),
   Q(0,'Which assumption guarantees only one root here?','Strict increase plus the sign change and continuity','A small bracket alone','Identical endpoint signs','A strictly increasing curve never returns to the same height.','Separate existence from uniqueness.')],
  i=>{
    const n=3+i,k=2+i%4;
    return work('A continuous function has a root bracket of width '+n+' m. Perform '+k+' bisections retaining a sign change each time.',
      N('Final width?',n/2**k,'m','Each cut halves width.','Use a factor of two per cut.'),
      N('Worst midpoint error bound?',n/2**(k+1),'m','The root lies within one radius.','Halve the last width.'),
      Q(i,'What must the method preserve?','A bracket containing a root','The original endpoint pair','A negative derivative','A narrow interval elsewhere is useless.','Check signs and continuity.'));
  },
  i=>{
    const n=i+5;
    return work('For f(x) = (x − '+n+')² start at '+(n-1)+' and end at '+(n+1)+'. The endpoint signs agree.',
      N('Location of the zero?',n,'units','The square vanishes when its base is zero.','Look at the midpoint.'),
      Q(i,'What does the example establish?','Opposite signs are sufficient with continuity but unnecessary.','Equal signs exclude every zero.','Every midpoint is a root.','A touch can reach zero without crossing.','Inspect the squared shape.'));
  });

 install(22,'A tangent step','Compute a Newton update and guard against a flat tangent.',
  'A tangent follows the curve locally.|Extend it toward the horizontal axis.|Change the starting position along the curve.|What if the tangent stays flat?',
  ['What defines a Newton step?','The tangent’s intersection with the axis','A midpoint of the whole domain','The tallest point','A tangent models the function near the starting point.','Solve the tangent line for zero.'],
  ['Why guard a zero derivative away from a root?','The tangent is horizontal.','The solution is already exact.','The slope becomes infinite.','Dividing a nonzero value by zero gives no valid step.','Find the tangent intercept.'],
  ctrl('x','Start',2,1,0),ctrl('target','Target square',2,3,4),
  'Newton updates x to x − f(x)/f′(x). Here f(x) = x² − k and f′(x) = 2x. The dashed line is the tangent. A zero slope with a nonzero residual blocks the update.',
  'Change the starting point and inspect the intercept. Test the flat tangent at zero.',
  (a,b,p)=>{
    const x=2-a,k=b+2,f=t=>t*t-k,g=chart(0,3,-5,8),s=2*x,t=y=>f(x)+s*(y-x),v=x?x-f(x)/s:null;
    const left=s?Math.max(0,(-5-t(0))/s):0;
    return device('Tangent to x² − '+k,g.grid+g.trace(f)+seg(g.at(left,t(left)),g.at(3,t(3)),A,3,'7 5')+
      pin(g.at(x,f(x)))+(x?diamond(g.at(v,0)):'')+g.glide(f,p),x?'Next x   '+format(v):'Flat tangent   ·   Stop',
      [['Start',x],['Target',k],['Residual',f(x)],['Slope',s],['Next',x?v:'Blocked']]);
  },
  [N('Start at 2 for x² − 2. One Newton step gives what value?',1.5,'units','Subtract two divided by four from two.','Use slope four.'),
   Q(1,'Is convergence guaranteed from any start?','No, a flat tangent can block the step.','Yes, for every smooth curve.','Yes, for every nonzero slope.','Newton is a local method.','Test the starting point zero.')],
  i=>{
    const x=6+2*i,k=2+Math.floor(i/6);
    return work('At x = '+x+', the function value is '+k*3+' and its derivative is 3. Use the tangent approximation.',
      N('Next Newton estimate?',x-k,'units','Subtract the residual divided by the derivative.','Find the tangent intercept.'),
      Q(i,'Why recheck the function there?','The tangent need only approximate the curve locally.','Every tangent root is exact.','Derivatives are constant everywhere.','Curvature can move the actual zero.','Compare the line with the original function.'));
  },
  i=>{
    const x=3+i;
    return work('For f(x) = x² − '+3*x*x+' start at '+x+'. The accepted bracket is ['+x+', '+(2*x)+'].',
      N('Newton candidate?',2*x,'units','Use derivative twice the starting value.','The current residual is negative.'),
      N('Candidate residual f(candidate)?',x*x,'units','Evaluate the original quadratic at the new point.','Square before subtracting.'),
      Q(i,'Why is reaching a bracket endpoint insufficient to certify a zero?','The residual there may be nonzero.','The bracket disappears automatically.','An endpoint cannot ever be a root.','An interval contains the root without requiring it to equal a bound.','Evaluate the endpoint.'));
  });

 const stopping=(step,resid,mode)=>mode===0?step<=.01:mode===1?resid<=.01:step<=.01&&resid<=.01;
 install(23,'Two stopping lights','Compare movement with residual under stated tolerances.',
  'The latest two estimates nearly agree.|Check the equation at that position.|One light can turn on early.|Which test should the solver trust?',
  ['Two estimates are identical. What is proved?', 'Only that the step was zero','The equation is solved','The root is unique','Stagnation can occur away from a root.','Inspect the function value.'],
  ['What is a residual magnitude at x?','The magnitude of f(x)','The time spent','The count of estimates','A root makes this quantity zero.','Substitute x in the equation.'],
  ctrl('pair','Step, residual','0.004, 0.08','0.06, 0.002','0.004, 0.002'),ctrl('rule','Acceptance','Step only','Residual only','Both'),
  'The log supplies magnitudes in normalized units. Each threshold is 0.01 inclusive. This classroom policy compares two diagnostics. Real solvers also need scale choices, a work cap and a separate failure report.',
  'Find a premature step-only acceptance. Require both tests and try another log.',
  (a,b,p)=>{
    const [x,r]=[[.004,.08],[.06,.002],[.004,.002]][a],mode=['Step only','Residual only','Both'][b],ok=stopping(x,r,b);
    return device(mode+'   ·   Limit 0.01',meters('Step',x,'Residual',r,p,.08)+seg([128.75,108],[128.75,269],V,2,'5 6'),
      ok?'Accepted by this rule':'Not accepted',[['Step magnitude',x],['Residual magnitude',r],['Policy',mode],['Accepted',yes(ok)]]);
  },
  [N('Residual 0.08 and limit 0.01. How many times the limit?',8,'times','Divide the residual by its limit.','Compare in common units.'),
   Q(2,'When the work cap is reached without passing the test, what should be reported?','Nonconvergence under the stated limit','A verified root','A zero residual','Exhausting a budget is a failure condition.','Separate stopping from success.')],
  i=>{
    const n=i+5,k=2+i%3;
    return work('Limits are '+k+' for step and 2 for residual. The log shows step 1 and residual '+2*n+'. Both tests are required.',
      N('Residual divided by its limit?',n,'times','Compare the residual with its own threshold.','Do not mix the units.'),
      Q(i,'Which decision matches the policy?','Reject because the residual fails.','Accept because the step passes.','Accept because one test suffices.','Both inequalities must hold.','Check each one.'));
  },
  i=>{
    const n=i+4;
    return work('For f(x) = '+n+'(x − 2), two successive estimates both equal 3. The solver requires step and residual at most one.',
      N('Residual magnitude?',n,'units','Evaluate at three.','The factor in parentheses is one.'),
      Q(i,'What should the solver report if no extra iterations are allowed?','Stagnation without success','A certified zero','A bracketed root','The zero movement masks a failing residual.','Recheck the acceptance rule.'));
  },[[0,0],[0,2],[1,1],[2,2]]);

 install(24,'A stalled search','Diagnose a small update with a large residual under a damped iteration.',
  'A solver inches toward its target.|Reduce the size of every update.|Small steps can trigger a stopping light.|Does the equation actually balance?',
  ['Replace an update by a hundredth of itself. What can look small immediately?','The step','The root error in every case','The running time','Damping shrinks movement by construction.','Compare before and after.'],
  ['Which quantity tests the equation at the new point?','Residual','Previous step only','Displayed digit count','The function value directly measures equation mismatch.','Substitute the new estimate.'],
  ctrl('gain','Update fraction',1,0.1,0.001),ctrl('start','Initial error',2,5,8),
  'For f(x) = x − 10, start above ten by the chosen error. Subtract the update fraction times f(x). Here residual magnitude equals distance to the root. A step-only rule accepts movement at most 0.01.',
  'Shrink the update fraction and compare the residual left after one step with its apparent movement.',
  (a,b,p)=>{
    const w=[1,.1,.001][a],d=[2,5,8][b],step=d*w,r=d-step;
    return device('Start '+(10+d)+'   ·   Fraction '+w,meters('Movement',step,'Remaining error',r,p,8),
      'Step-only pass   '+yes(step<=.01),rows([['Initial error',d],['Fraction',w],['Step',step],['Next estimate',10+r],['Residual',r],['Step pass',yes(step<=.01)]]));
  },
  [N('Initial error five. Use one thousandth of a full correction. Residual magnitude left?',4.995,'units','Only 0.005 is removed.','Subtract movement from initial error.'),
   Q(1,'Why did the step-only test pass?', 'The applied correction was heavily damped.','The estimate equals the root.','The equation was checked independently.','Movement was small by policy.','Check the multiplier.')],
  i=>{
    const n=i+4;
    return work('Solve f(x) = x − '+n+'. Start '+100*n+' units above the root and remove one hundredth of the error. Step limit '+n+', residual limit 1. Both limits are inclusive.',
      N('Movement magnitude?',n,'units','Divide the starting gap by one hundred.','Apply only the stated fraction.'),
      N('Remaining residual magnitude?',99*n,'units','Subtract the movement from the initial error.','Here the slope is one.'),
      Q(i,'What did the update demonstrate?','Step passes, residual fails.','Both pass.','Step fails, residual passes.','Equality meets the step limit but the gap remains large.','Test each limit separately.'));
  },
  i=>{
    const n=i+4;
    return work('A solver for f(x) = '+n+'(x − 1) repeats the estimate 3. Step and residual limits are both 0.5.',
      N('Distance to the true root?',2,'units','The root is one.','Find the zero of the linear factor.'),
      N('Residual magnitude?',2*n,'units','Multiply the error by the slope.','Do not confuse movement with distance.'),
      Q(i,'How should this run be recorded?','Stalled with a failing equation check','Converged to the root','No possible root exists','An unchanged estimate is not proof that no solution exists.','Check both movement and residual.'));
  },[[0,0],[1,0],[2,0],[2,2]]);

 // Interpolation. Knots at zero, one and two in normalized units.
 const linear=(h,b)=>x=>x<=1?h*x:h+(b-h)*(x-1);
 const quad=(h,b)=>x=>h*x*(2-x)+b*x*(x-1)/2;
 function natural(h,b){
   const M=1.5*(b-2*h);
   return x=>{
     const q=x<=1?x:2-x;
     return linear(h,b)(x)+M*(q**3-q)/6;
   };
 }
 const knots=(g,f)=>[0,1,2].map(t=>pin(g.at(t,f(t)))).join('');
 install(31,'Between the readings','Interpolate a value along one segment and mark the valid interval.',
  'Two samples mark the trusted interval.|Slide a probe between the measurements.|Watch both endpoint weights change.|What happens beyond the last sample?',
  ['Halfway along a straight segment from 2 to 8, what value appears?','Five','Six','Ten','At the midpoint the weights are equal.','Average the endpoints.'],
  ['What is a prediction beyond both sampled endpoints called?','Extrapolation','Interpolation','A new measurement','The fitted line has been extended outside the data.','Locate the input relative to the sample range.'],
  ctrl('position','Probe x',1,2,3,5),ctrl('end','Reading at four',6,8,10),
  'At zero the reading is two. On a straight segment from zero to four, weight the right value by x/4 and the left by 1 − x/4. The dashed extension is an assumption outside the sampled interval.',
  'Compare midpoint weights with an extrapolation where one weight becomes negative.',
  (a,b,p)=>{
    const x=[1,2,3,5][a],end=6+2*b,f=t=>2+(end-2)*t/4,g=chart(0,5,0,13);
    return device('Probe x = '+x,g.grid+seg(g.at(0,2),g.at(4,end),T)+seg(g.at(4,end),g.at(5,f(5)),V,4,'6 4')+
      pin(g.at(0,2))+pin(g.at(4,end))+diamond(g.at(x*p,f(x*p))),x>4?'Extrapolated '+f(x):'Interpolated '+f(x),
      [['Probe',x],['Final knot',end],['Left weight',1-x/4],['Right weight',x/4],['Result',f(x)]]);
  },
  [N('A line joins (0, 2) to (4, 8). Estimate at x = 2.',5,'units','Use the average at halfway.','Both weights equal one half.'),
   Q(1,'What changes at x = 5?','The left weight becomes negative.','Both weights vanish.','The right weight stays below one.','The right weight is greater than one and both still sum to one.','Compute one minus five quarters.')],
  i=>{
    const n=i+3,k=2+i%5;
    return work('Samples are (0, '+n+') and (4, '+(n+4*k)+'). Assume a straight line between them.',
      N('Estimate at x = 3?',n+3*k,'units','Take three quarters of the change and add the first value.','Find the right weight.'),
      Q(i,'What keeps this estimate inside the endpoint range?','Nonnegative weights summing to one','Negative weights only','A guaranteed linear physical process','A weighted mean stays between its two values.','Check each weight.'));
  },
  i=>{
    const n=i+5,k=2+i%4;
    return work('From (2, '+n+') to (6, '+(n+4*k)+'), extend the straight line through x = 8.',
      N('Extended estimate?',n+6*k,'units','Apply the observed slope over six units from the first knot.','Use the shifted starting coordinate.'),
      N('Weight on the left endpoint?',-.5,'ratio','Subtract the right weight from one.','Compare six units with a four-unit span.'),
      Q(i,'What deserves extra caution?','The requested input lies outside the observations.','The weights still sum to one.','The knots are distinct.','Behavior beyond the interval is unverified.','Compare the input with the last knot.'));
  },[[0,0],[1,0],[1,1],[3,2]]);

 install(32,'Through three points','Find the quadratic interpolant and distinguish exact fit from prediction.',
  'Three points constrain a smooth curve.|Raise just the middle sample.|The fitted shape changes on both sides.|What does a perfect fit establish?',
  ['How many distinct points with distinct x values fix a polynomial of degree at most two?', 'Three','One','Two','Three conditions fix the three coefficients uniquely.','Count coefficients.'],
  ['Does hitting every knot guarantee accuracy between them?','No','Always','Only for evenly spaced knots','Other curves can agree at every measured point.','Think about an unmeasured location.'],
  ctrl('center','Middle value',2,4,6),ctrl('end','Final value',0,2,4),
  'Knots are (0,0), (1,h) and (2,b). The quadratic is h x(2 − x) + b x(x − 1)/2. Each basis term vanishes at the other knots. The dashed line joins samples directly.',
  'Raise the middle knot. Compare predictions at one half from the smooth curve and the straight segment.',
  (a,b,p)=>{
    const h=2+2*a,end=2*b,f=quad(h,end),g=chart(0,2,-1,7);
    return device('Quadratic versus line',g.grid+g.trace(linear(h,end),A,3,'7 4')+g.trace(f)+knots(g,f)+g.glide(f,p),
      'At x = 0.5   '+f(.5),[['Middle',h],['End',end],['Quadratic at 0.5',f(.5)],['Line at 0.5',h/2]]);
  },
  [N('Through (0,0), (1,4), (2,0), use 4x(2 − x). Value at 0.5?',3,'units','Multiply four by one half by one and a half.','Use the curved model.'),
   Q(0,'Why does changing the middle value affect both intervals?','One polynomial serves the entire range.','It changes the other observed values.','All curves must be straight.','A change to a coefficient acts throughout the polynomial.','Follow the middle basis term.')],
  i=>{
    const n=i+3;
    return work('A quadratic through (0,0), (1,'+4*n+'), (2,0) has the form h x(2 − x) where h is the middle value.',
      N('Value at x = 0.5?',3*n,'units','The middle basis weight is three quarters.','Multiply x by two minus x.'),
      N('Excess over the line joining the first two knots there?',n,'units','The line gives half the middle value.','Compare the two predictions.'),
      Q(i,'What would check the model between knots?','An independent measurement at the query','Reprinting the knot values','Raising the polynomial degree automatically','Agreement at training knots was imposed.','Look for data withheld from fitting.'));
  },
  i=>{
    const a=i+2,b=i%5+2;
    return work('A degree-at-most-two polynomial passes through (0,0), (1,'+(a+b)+'), (2,'+(4*a+2*b)+'). Write it as ax² + bx.',
      N('Coefficient a?',a,'units','Subtract twice the middle value from the final value, then halve.','Eliminate the linear term.'),
      N('Coefficient b?',b,'units','At one the sum of the coefficients is the middle reading.','Substitute a.'),
      Q(i,'Why can a higher-degree fit differ between the same knots?','One can add a nonzero multiple of x(x − 1)(x − 2).','Every polynomial is unique regardless of degree.','The points must move.','The added product vanishes at all three knots.','Seek a term that is zero only where required.'));
  });

 install(33,'A smooth join','Compare a natural cubic spline with joined straight segments.',
  'Two segments meet at a sample.|The slope jumps at the corner.|Fit separate cubics with matching derivatives.|What happens near the shared knot?',
  ['A piecewise linear interpolant changes slope at a knot. Is it continuous there?', 'Yes, if both pieces meet.','No, a slope jump always tears it.','Only at zero','Values can meet while slopes disagree.','Compare heights first.'],
  ['What makes a natural cubic spline natural?','Zero second derivative at both outer endpoints','Zero height at both ends','Equal slopes everywhere','The boundary condition specifies curvature.','Inspect the second derivative.'],
  ctrl('height','Middle height',2,3,4),ctrl('end','End height',0,2,4),
  'The natural cubic spline joins three samples at x = 0, 1, 2. Both first and second derivatives agree at the interior knot. Endpoint second derivatives vanish. For heights 0, h, b the common knot slope is b/2 and the second derivative there is 1.5(b − 2h).',
  'Compare the dashed line’s two slopes with the spline’s common slope. Change the final height.',
  (a,b,p)=>{
    const h=2+a,end=2*b,g=chart(0,2,-1,5),f=natural(h,end);
    return device('Natural cubic spline',g.grid+g.trace(linear(h,end),A,3,'6 6')+g.trace(f)+knots(g,f)+
      seg(g.at(.6,h-.4*b),g.at(1.4,h+.4*b),V,4)+g.glide(f,p),'Common slope '+b+'   ·   Midpoint height '+h,
      [['Middle',h],['End',end],['Line slopes',h+' and '+(end-h)],['Spline slope',b],['Spline second derivative',1.5*(end-2*h)],['Spline at 0.5',f(.5)]]);
  },
  [N('Natural cubic through heights 0, 3, 4 at 0, 1, 2. What is the common middle slope?',2,'slope','For these unit spacings the common slope is half the endpoint change.','Use the two outside readings.'),
   Q(2,'Which condition distinguishes a smooth spline from a kink?','The first derivatives agree at the join.','The values disagree.','Each interval uses a different unit.','A corner has two different one-sided slopes.','Compare directions at the same point.')],
  i=>{
    const h=i+4,b=2*h-2;
    return work('Heights at x = 0, 1, 2 are 0, '+h+', '+b+'. For this natural cubic the knot slope equals half the outer height difference.',
      N('Common knot slope?',b/2,'slope','Use the outer height change over two units.','Skip the middle height for this formula.'),
      N('Magnitude of the slope jump for straight segments?',2,'slope','Compare the two unit-length segment slopes.','Subtract successive height differences.'),
      Q(i,'Which extra matching condition does the cubic spline enforce here?','Equal second derivatives at the interior knot','All slopes are zero','All heights are equal','A cubic spline has continuous curvature data through the join.','Look one derivative beyond slope.'));
  },
  i=>{
    const h=i+5,b=2+i%4;
    return work('For unit-spaced heights 0, '+h+', '+b+' the natural cubic has interior second derivative M = 1.5 × (final height − twice the middle height).',
      N('M at the interior knot?',1.5*(b-2*h),'curvature units','Multiply the second difference by 1.5.','Group the final height minus twice the middle height.'),
      N('Second derivative halfway from the first endpoint to that knot?',.75*(b-2*h),'curvature units','On a cubic segment the second derivative is linear. The natural endpoint value is zero.','Average the endpoint and knot second derivatives.'),
      Q(i,'What would change the boundary problem?','Prescribing end slopes instead of end curvature','Displaying another axis color','Checking the same knot again','Different boundary data generally give a different spline.','Identify the natural conditions.'));
  });

 install(34,'A hidden checkpoint','Compare interpolation errors on data withheld near a boundary.',
  'Keep one observation out of the fit.|Both models pass through the training points.|Now reveal the hidden observation.|Which estimate came closer near the edge?',
  ['Which data give a fair comparison of two fitted curves?','The same held-out readings','Only the points used to fit each','Different test points per curve','A common independent test avoids counting fitted conditions as validation.','Check where neither fit was imposed.'],
  ['Does one successful test prove accuracy everywhere?','No','Yes','Only for smooth curves','One point need not reveal the worst error.','Consider an untested endpoint.'],
  ctrl('probe','Probe x',0.25,0.5,1.75),ctrl('truth','Hidden height',1,2,3),
  'The fixed training observations are (0,0), (1,4) and (2,0). Compare straight segments and the quadratic 4x(2 − x) against a separate reading. The reading never changes either fit.',
  'Change the hidden height at a fixed location. Compare model rankings at the same probe.',
  (a,b,p)=>{
    const t=[.25,.5,1.75][a],v=1+b,l=linear(4,0),q=quad(4,0),x=abs(l(t)-v),y=abs(q(t)-v),g=chart(0,2,-1,5);
    return device('Independent point   ·   x = '+t,g.grid+g.trace(l,A,3,'6 5')+g.trace(q)+knots(g,q)+g.glide(q,p)+diamond(g.at(t,v),V),
      'Error   ·   Line '+x+'   ·   Curve '+y,[['Probe',t],['Independent height',v],['Line error',x],['Quadratic error',y],['Closer',x===y?'Tie':x<y?'Line':'Quadratic']]);
  },
  [N('At x = 0.25 the line predicts 1 and the curve predicts 1.75. Independent height 2. Curve absolute error?',.25,'units','Subtract the prediction from the measurement and take magnitude.','Compare with the hidden value.'),
   Q(0,'Why compare both at the same location?','Error can depend on position.','A shared input forces identical errors.','A shared input makes both exact.','The location should not favor either fit.','Hold the test set fixed.')],
  i=>{
    const n=3+i;
    return work('A held-out near-edge reading is '+3*n+'. The line predicts '+2*n+' and a quadratic predicts '+(3*n+1)+'. Both have zero training error.',
      N('Absolute error of the line?',n,'units','Use the independent measurement.','Ignore the training residuals.'),
      N('Reduction in absolute error with the quadratic?',n-1,'units','The quadratic misses by one. Subtract that from the other error.','Compare absolute differences.'),
      Q(i,'Which conclusion is supported?','The quadratic is closer at this checkpoint.','The quadratic is better everywhere.','Training fit settles the comparison.','A local test supports a local comparison.','Respect the test location.'));
  },
  i=>{
    const n=i+4;
    return work('Two held-out points have absolute errors '+n+' and '+n+' for the line. The spline has errors zero and '+(2*n-1)+'. A safety rule minimizes the worst error.',
      N('Largest error for the line?',n,'units','Both error measurements agree.','Take a maximum.'),
      N('Mean absolute error for the spline?',n-.5,'units','Average both errors including zero.','Use the same two checkpoints.'),
      Q(i,'Which fit wins under the stated rule?','The line, with smaller maximum error','The spline, with smaller average','Both, because the fits interpolate','A lower mean does not imply a lower maximum.','Use the specified worst-case metric.'));
  });

 // Quadrature. Shared endpoints are counted once.
 function area(f,knots,kind,p){
   const g=chart(0,1,0,1.1);
   let estimate=0;
   const shades=knots.slice(1).map((v,i)=>{
     const u=knots[i],r=f(u),s=f(v),m=(u+v)/2;
     const left=kind==='left'?r:kind==='right'?s:kind==='mid'?f(m):r;
     const right=kind==='line'?s:left;
     estimate+=(v-u)*(left+right)/2;
     return path('M'+xy(g.at(u,0))+'L'+xy(g.at(u,left))+'L'+xy(g.at(v,right))+'L'+xy(g.at(v,0))+'Z',A,2,i%2?'#5a3939':'#73422b');
   }).join('');
   return {estimate,art:g.grid+shades+g.trace(f)+g.glide(f,p)};
 }
 const mesh=n=>range(n+1,i=>i/n);
 install(41,'A stack of rectangles','Estimate area by sampling at a chosen point in each interval.',
  'The region under this curve is unknown.|Replace each slice with a rectangle.|Move its sample to the other edge.|Which estimate now lies above the curve?',
  ['For a strictly increasing curve, how does a left-endpoint rectangle compare with the area?', 'It underestimates.','It overestimates.','It is always exact.','The left height is the minimum on that interval.','Compare heights across a slice.'],
  ['How does a rectangle contribute to the estimated integral?','Height times interval width','Height alone','Width divided by height','Its area is the product.','Remember the horizontal units.'],
  ctrl('slices','Intervals',2,4,8),ctrl('point','Sample','Left','Right','Midpoint'),
  'The reference is the integral of x² from zero to one, exactly one third. The curve increases throughout. Each rectangle uses one height and one interval width. Midpoint estimates need not be exact for a curved profile.',
  'Compare left and right bounds on the same mesh, then inspect the midpoint estimate.',
  (a,b,p)=>{
    const n=2**(a+1),s=['left','right','mid'][b],q=area(x=>x*x,mesh(n),s,p);
    return device(n+' intervals   ·   '+['Left','Right','Midpoint'][b],q.art,'Area estimate  '+format(q.estimate),
      rows([['Intervals',n],['Sample',s],['Estimate',q.estimate],['Signed error',q.estimate-1/3],['Evaluations',n]]));
  },
  [N('For x² on [0,1], use two left rectangles. Total?',.125,'area','The heights are zero and one quarter. Each width is one half.','Multiply the sum of heights by the width.'),
   Q(0,'What makes the right rule an upper bound here?','The function increases.','The intervals are equal.','The graph starts at zero.','Every right height bounds its slice.','Compare heights within an interval.')],
  i=>{
    const n=i+2;
    return work('On [0, 2], an increasing rate has readings '+n+', '+(n+2)+', '+(n+6)+' at times 0, 1, 2 respectively. Use two unit intervals.',
      N('Left rectangle total?',2*n+2,'units','Use the first two heights.','Identify left endpoints.'),
      N('Right rectangle total?',2*n+8,'units','Use the final two heights.','Shift by one reading.'),
      Q(i,'Where is the integral guaranteed to lie?','Between these two totals','Above both totals','At their exact average','Monotonicity brackets each slice.','Use both endpoint bounds.'));
  },
  i=>{
    const n=i+4;
    return work('A linear rate rises from zero to '+4*n+' units per second in four seconds. Use two midpoint rectangles.',
      N('Midpoint total?',8*n,'units','The sample times are one and three. Each rectangle has width two.','Compare with the triangle area.'),
      Q(i,'Why is midpoint exact here?','A linear segment averages to its midpoint height.','Every midpoint rule is exact.','There are exactly two intervals.','The signed errors on each side of the midpoint cancel.','Compare paired points at equal offsets.'));
  });

 const trap=(f,a,b)=>(f(a)+f(b))*(b-a)/2;
 const simpson=(f,a,b)=>(b-a)*(f(a)+4*f((a+b)/2)+f(b))/6;
 install(42,'An extra midpoint','Compare paired trapezoids with Simpson weights on the same samples.',
  'Connect two readings with a chord.|A midpoint supplies another measured height.|Try giving that midpoint more weight.|Which shapes integrate exactly now?',
  ['For a convex upward parabola, where does the chord lie between endpoints?','Above the curve','Below the curve','Exactly on the curve','A convex graph lies at or below its secant.','Compare the midpoint heights.'],
  ['What does Simpson’s rule require on one panel?','Two endpoints and the midpoint','Only the center','Only the endpoints','It weights a centered sample four times relative to each endpoint.','Count the three weights.'],
  ctrl('power','Power of x',2,3,4),ctrl('panels','Paired panels',1,2,4),
  'Compare trapezoids and Simpson’s rule on identical equally spaced nodes. For one paired panel of width w, Simpson uses w times (left + 4 × middle + right) / 6. It integrates polynomials through degree three exactly in exact arithmetic.',
  'Try three polynomial degrees. Find the first of them for which Simpson’s rule misses.',
  (a,b,p)=>{
    const f=x=>x**(a+2),n=2**b,q=area(f,mesh(2*n),'line',p),s=sum(range(n,j=>simpson(f,j/n,(j+1)/n)));
    return device('Power '+(a+2)+'   ·   '+(2*n+1)+' samples',q.art,'Trapezoids '+format(q.estimate)+'   ·   Simpson '+format(s),
      rows([['Power',a+2],['Samples',2*n+1],['Trapezoids',q.estimate],['Simpson',s],['Reference',1/(a+3)]]));
  },
  [N('Over width six, left, middle and right heights are 1, 2, 3. Simpson estimate?',12,'area','The multiplier is one and the weighted sum is twelve.','Use weights one, four, one.'),
   Q(1,'Which degree lacks the exactness guarantee?','Four','Three','Two','The standard rule integrates every cubic exactly but misses some quartics.','Test the fourth power.')],
  i=>{
    const n=i+2;
    return work('A panel has width 6 and heights '+n+', '+(n+3)+', '+(n+4)+' at its left end, midpoint and right end.',
      N('One Simpson panel?',6*n+16,'area','Use weights one, four, one and width over six.','The midpoint has the greatest weight.'),
      N('One full-width trapezoid?',6*n+12,'area','Average the two endpoints and multiply by six.','Leave the middle reading out.'),
      Q(i,'Do differing estimates alone certify either error?','No, an independent bound or reference is needed.','Yes, the larger is always exact.','Yes, the smaller is always exact.','A difference is diagnostic but need not equal true error.','Consider an unseen variation.'));
  },
  i=>{
    const n=i+3;
    return work('On the unit interval integrate '+12*n+' times x cubed. Compare one full trapezoid and one Simpson panel.',
      N('Exact integral?',3*n,'area','The integral of x cubed on this interval is one quarter.','Use the fourth-power antiderivative.'),
      N('Trapezoid excess over the exact value?',3*n,'area','The trapezoid is half the right height. Subtract the reference.','The left height is zero.'),
      Q(i,'Why does Simpson recover the integral?','The integrand is cubic.','Its samples all vanish.','Every smooth function is integrated exactly.','Simpson is exact through degree three.','Use the degree guarantee.'));
  },[[0,0],[1,0],[2,0],[2,2]]);

 install(43,'Place the next sample','Use a local error indicator to spend a limited refinement budget.',
  'A sharp bend hides between samples.|Insert a midpoint in each region.|One estimate changes much more.|Where should the next sample go?',
  ['A split changes the left estimate by ten times the right change. Which side has the stronger indicator?','Left','Right','Neither','The change is being used as a local warning.','Compare magnitudes.'],
  ['Why might a zero indicator still mislead?','A narrow feature can lie between samples.','Zero always means exact.','All functions are linear.','A finite sample can miss structure.','Imagine a spike between nodes.'],
  ctrl('kink','Bend at',0.25,0.75,0.625),ctrl('split','Extra midpoint','None','Left half','Right half'),
  'Use f(x) = |x − bend|. A local indicator compares one trapezoid with two half-width trapezoids. The table reports both diagnostic probes, costing five distinct evaluations in total. The shaded mesh shows only the nodes retained for the chosen estimate.',
  'Move the bend. Compare the two indicators before deciding which midpoint to retain.',
  (a,b,p)=>{
    const k=[.25,.75,.625][a],f=x=>abs(x-k),nodes=[[0,.5,1],[0,.25,.5,1],[0,.5,.75,1]][b];
    const change=x=>abs(trap(f,x,x+.5)-trap(f,x,x+.25)-trap(f,x+.25,x+.5));
    const q=area(f,nodes,'line',p);
    return device('Bend '+k+'   ·   '+['No split','Left split','Right split'][b],q.art,'Retained estimate '+format(q.estimate),
      rows([['Bend',k],['Mesh',nodes.join(', ')],['Left change',change(0)],['Right change',change(.5)],['Retained estimate',q.estimate],['Distinct probes',5]]));
  },
  [N('A coarse local area is 0.25 and the split gives 0.125. Absolute change?',.125,'area','Subtract the estimates and take the magnitude.','Use local values.'),
   Q(1,'What should be counted in the cost?','All new evaluations, even discarded probes','Only accepted intervals','Only the final endpoint','Discarded work still used resources.','Track each sampled location.')],
  i=>{
    const n=i+4;
    return work('A coarse left area of '+3*n+' becomes '+2*n+' after splitting. A coarse right area of '+(n+2)+' becomes '+(n+1)+'. Use absolute change as the local indicator.',
      N('Left indicator?',n,'area','Compare old and new on the left.','Take an absolute difference.'),
      Q(i,'Which side should get the next sample under this policy?','Left, with larger change','Right, with smaller change','Neither, because errors are known exactly','The right indicator is only one.','Compare both local magnitudes.'));
  },
  i=>{
    const n=i+3;
    return work('A trapezoid mesh contains '+n+' contiguous intervals. Probe one new midpoint in every interval. Reuse every old node and keep only the most changed split.',
      N('Distinct function evaluations including the original grid?',2*n+1,'samples','The original grid has one more node than intervals. Add all probes.','Cost includes discarded samples.'),
      N('Nodes in the final retained mesh?',n+2,'nodes','The retained mesh adds just one midpoint.','Separate work done from stored nodes.'),
      Q(i,'Can small changes certify every unobserved feature?','No, some features can miss all probes.','Yes, the mesh is contiguous.','Yes, each interval was split.','Unsampled behavior needs a regularity assumption.','Think of a narrow peak.'));
  });

 install(44,'The sampling budget','Meet a stated error threshold without spending more evaluations than allowed.',
  'Every sample spends a measurement credit.|A finer mesh can reduce error.|The budget still limits our choices.|Which mesh meets both conditions?',
  ['A mesh of four adjoining trapezoids uses how many distinct nodes?','Five','Eight','Four','Neighbors share endpoints.','Count the leftmost point too.'],
  ['What must a feasible plan satisfy?','Error target and cost cap','Accuracy alone','Cost alone','Both are requirements.','Test each independently.'],
  ctrl('intervals','Intervals',2,4,8),ctrl('budget','Sample budget',3,5,9),
  'For x² on [0,1], the equal-width trapezoid error is exactly 1/(6n²) with n intervals. Require at most 0.012 area error and count n + 1 distinct nodes. This formula is specific to this example.',
  'Find the least expensive listed mesh that passes. Change only the budget and retest.',
  (a,b,p)=>{
    const n=2**(a+1),budget=[3,5,9][b],q=area(x=>x*x,mesh(n),'line',p),e=abs(q.estimate-1/3),ok=e<=.012&&n+1<=budget;
    return device((n+1)+' probes   ·   Budget '+budget,q.art,'Error '+format(e)+'   ·   '+(ok?'Feasible':'Outside limits'),
      rows([['Intervals',n],['Nodes',n+1],['Budget',budget],['Error',e],['Pass both',yes(ok)]]));
  },
  [N('A four-interval plan meets the accuracy target. Minimum sample budget?',5,'samples','Count both endpoints and three interior nodes.','Reuse shared endpoints.'),
   Q(1,'Why reject eight intervals under a five-sample cap?','Nine distinct nodes are needed.','The error must grow.','All neighboring nodes are different.','Accuracy cannot excuse an exceeded budget.','Count distinct locations.')],
  i=>{
    const n=i+4;
    return work('An error bound is '+n*n+' divided by n² for n equal intervals. Require at most one unit. The sample cap is '+(n+1)+' and endpoints are reused.',
      N('Fewest intervals certified?',n,'intervals','The interval count squared must reach the bound numerator.','Use the positive square root.'),
      N('Nodes for that plan?',n+1,'samples','One more node than intervals.','Include both endpoints.'),
      Q(i,'Does this meet the budget?','Yes, exactly at the cap.','No, endpoints cannot be reused.','Only if the error is zero.','The limit is inclusive.','Compare cost with the cap.'));
  },
  i=>{
    const n=i+5;
    return work('Choose between '+n+' and '+2*n+' contiguous trapezoids. The coarse certified bound is 4 units and halves in step size reduce it by a factor of four. Require at most 1. Budget '+2*n+' samples including endpoints.',
      N('Refined error bound?',1,'unit','Halving the step divides the bound by four.','Compare interval counts.'),
      N('Samples needed for the finer grid?',2*n+1,'samples','Reuse common endpoints.','Count the initial point.'),
      Q(i,'Which plan is certified within budget?','Neither, the finer grid needs one more sample.','The coarse grid meets the accuracy target.','The finer grid fits the cap.','The two requirements rule out different candidates.','Check cost after checking error.'));
  });

 // Linear solves
 install(51,'The first pivot','Choose a usable elimination pivot and track the size of the multiplier.',
  'Two equations share a leading column.|One entry is very small.|Swap the equations before eliminating.|How large is the multiplier now?',
  ['When the first pivot is zero and the next entry is nonzero, what can help?','Swap the two rows.','Divide by zero.','Delete a variable.','A row exchange gives a usable divisor.','Move an available nonzero entry into place.'],
  ['What should move with an exchanged row?','Its right-hand side','Only the first column','Nothing else','Each equation includes both sides.','Keep the original equality intact.'],
  ctrl('pivot','Top entry',1,0.01,0),ctrl('order','Row order','Original','Largest magnitude first'),
  'The coefficient rows are [a, 1] and [2, 1]. Elimination subtracts the lower leading entry divided by the pivot times the first row. Partial pivoting selects the largest available magnitude in the active column. Exchange complete equations.',
  'Compare the tiny and zero pivots. Try exchanging rows and compare multiplier magnitudes.',
  (a,b,p)=>{
    const u=[1,.01,0][a],x=b?2:u,y=b?u:2,mode=['Original','Largest first'][b];
    return device(mode+'   ·   First column',[[x,1],[y,1]].map((r,j)=>r.map((value,i)=>{
      const X=120+118*i,Y=130+95*j;
      return slab(X-53,Y-36,106,72,!i&&!j?'#79502c':K,i?D:T)+label(X,Y+9,value);
    }).join('')).join('')+info(480,[['Pivot',x],['Multiplier',x?format(y/x):'Stop']])+scan(p,67,227,282),
      x?'Second diagonal  '+format(1-y/x):'Zero pivot   ·   Move rows',
      [['Original top',u],['Order',mode],['Pivot',x],['Lower leading',y],['Multiplier',x?y/x:'Blocked']]);
  },
  [N('After swapping, the pivot is 2 and the lower entry is 0.01. Multiplier?',.005,'ratio','Divide 0.01 by two.','Use the current row order.'),
   Q(2,'What does pivoting control here?','The division and the multiplier size','Every source of conditioning','The number of unknowns','A reordering can improve elimination without changing the underlying solution.','Compare the divisors.')],
  i=>{
    const n=4+i,k=2+i%4;
    return work('The active column starts with '+k+' above '+n*k+'. Select the larger magnitude as pivot before eliminating.',
      N('Pivot value?',n*k,'units','Compare absolute entries.','Both values are positive.'),
      N('Original multiplier before the swap?',n,'ratio','Divide the original lower entry by the original upper.','Use the order before pivoting.'),
      Q(i,'What preserves the solution during the swap?','Exchange complete equations including the right sides.','Exchange the constants alone.','Set both pivots to one.','Reordering complete constraints leaves the same solution set.','Keep each equation intact.'));
  },
  i=>{
    const n=i+4;
    return work('The rows are [0, 1] and ['+n+', 1]. The right sides in that order are 3 and '+(2*n+3)+'.',
      N('Nonzero first pivot after swapping?',n,'units','The lower equation must go first.','Find the nonzero leading entry.'),
      N('First unknown?',2,'units','The first original equation sets the second unknown to three.','Substitute in the remaining equation.'),
      Q(i,'Was the original zero pivot evidence of a singular system?','No, the exchange exposes a unique solution.','Yes, every zero entry is fatal.','Yes, the variables coincide.','An available pivot and independent equations allow a unique result.','Distinguish order from rank.'));
  },[[0,0],[1,0],[2,0],[2,1]]);

 install(52,'The sensitive direction','Predict how a small input perturbation can become a larger solution change.',
  'One equation measures a strong direction.|The second direction has weaker gain.|Add the same small reading error.|Which solution component changes most?',
  ['In 0.01y = b, what change in y follows an increase of 0.01 in b?', 'One','One hundredth','One hundred','Divide the data change by the coefficient.','Isolate y.'],
  ['What does conditioning describe?','Sensitivity of the mathematical answer to data','Speed of a computer','Number of printed digits','It belongs to the specified problem and error measure.','Compare nearby input problems.'],
  ctrl('gain','Second gain',1,0.1,0.01),ctrl('delta','Input perturbation',0.01,0.02,0.04),
  'The diagonal equations have gains 1 and g. Apply the same additive input change d to both. Solution changes are d and d/g. For 0 < g ≤ 1 the matrix condition number in the maximum norm is 1/g.',
  'Hold the data change fixed and weaken the second direction. Then test a larger change.',
  (a,b,p)=>{
    const k=10**a,d=.01*2**b;
    return device('Second gain  '+1/k,meters('First change',d,'Second change',d*k,p),
      'Condition number '+k,rows([['Second gain',1/k],['Data change',d],['First change',d],['Second change',d*k],['Condition number',k]]));
  },
  [N('If g = 0.01 and d = 0.02, change in y?',2,'units','The weak direction magnifies this change one hundred times.','Compute d/g.'),
   Q(0,'Which intervention tests problem sensitivity?','Perturb the data and solve again.','Print more decimal places.','Use a larger screen.','Controlled changes reveal the input-output response.','Change one input deliberately.')],
  i=>{
    const n=i+3;
    return work('A diagonal system has gains 1 and 1/'+n+'. Change the second input by 2 units.',
      N('Change of the second solution component?',2*n,'units','Divide by the second gain.','Invert that gain.'),
      N('Maximum-norm matrix condition number?',n,'ratio','Multiply maximum gain by maximum reciprocal gain.','The largest original gain is one.'),
      Q(i,'Why is a perfectly accurate solver still sensitive here?','The exact solution itself changes.','Every solver rounds to zero.','Conditioning measures time.','The perturbed data define another problem.','Separate the algorithm from the equations.'));
  },
  i=>{
    const n=i+4;
    return work('A diagonal system has positive gains 2 and 1/'+n+'. Use the maximum norm and perturb only the first right side by 4.',
      N('Condition number?',2*n,'ratio','The largest gain is two and the largest inverse gain is the denominator of the smaller.','Multiply the two maximum norms.'),
      N('Actual change in the first solution component?',2,'units','Apply the inverse first gain only.','Track the perturbed direction.'),
      Q(i,'Why can observed amplification be small despite poor conditioning?','The data change misses the weakest direction.','Conditioning is always exact for every perturbation.','Diagonal matrices cannot be sensitive.','A worst-case measure need not be reached by this input.','Which component changed?'));
  });

 function jacobi(r,n){
   const data=[[0,0]];
   for(let i=0;i<n;i++){
     const [x,y]=data[i];
     data.push([1+r-r*y,1+r-r*x]);
   }
   return data;
 }
 install(53,'Two simultaneous updates','Trace Jacobi iteration using only the preceding vector.',
  'Both equations request the other coordinate.|Freeze the previous pair of estimates.|Now update both from that snapshot.|Does the error shrink each round?',
  ['Both new components in Jacobi use which values?', 'The previous iteration','The updated first component immediately','Only the right sides forever','Jacobi updates all components from the same old vector.','Freeze the old pair.'],
  ['A sequence doubles its error each round. What happens?', 'It diverges for nonzero starting error.','It converges instantly.','It becomes exact after two steps.','Repeating a factor larger than one grows any nonzero error.','Compare successive magnitudes.'],
  ctrl('coupling','Coupling r',0.5,1,1.25),ctrl('step','Iterations',1,2,4,6),
  'Use x + ry = 1 + r and rx + y = 1 + r. Start at (0,0). Both updates subtract r times the other old component from 1 + r. Compare with (1,1), a solution for all r. At r = 1 the equations coincide and the solution is not unique.',
  'Compare shrinking, oscillating and growing errors from the same start.',
  (a,b,p)=>{
    const r=[.5,1,1.25][a],n=[1,2,4,6][b],trace=jacobi(r,n),u=trace.at(-1)[0],g=chart(0,n,-3,5);
    return device('Jacobi   ·   r = '+r,g.grid+seg(g.at(0,1),g.at(n,1),A,2,'4 5')+
      trace.map(([x],j)=>(j?seg(g.at(j-1,trace[j-1][0]),g.at(j,x)): '')+pin(g.at(j,x))).join('')+seg(g.at(n*p,-3),g.at(n*p,5),V,2),
      'x = y = '+format(u),rows([['Coupling',r],['Iterations',n],['Both coordinates',u],['Gap from one',abs(1-u)],['Residual magnitude',abs((1+r)*(u-1))]]));
  },
  [N('At coupling 0.5, start at zero. First x?',1.5,'units','Subtract half the old zero from 1.5.','Use the previous pair.'),
   Q(1,'Why can the iterates alternate around one?', 'The error multiplier is negative.','They are always increasing.','Only positive errors are allowed.','On this symmetric path each error becomes −r times the old error.','Subtract one from the update rule.')],
  i=>{
    const n=4+i;
    return work('A Jacobi step uses new x = '+n+' − old y/2 and new y = '+(n+3)+' − old x/2. The old vector is (4, 2).',
      N('New x?',n-1,'units','Use half the previous y.','Keep the old vector.'),
      N('New y?',n+1,'units','Use half the previous x.','Do not reuse the new x.'),
      Q(i,'Which implementation follows this rule?','Compute both from a stored old pair.','Overwrite x before calculating y from the changed x.','Use only the old y.','A simultaneous update avoids order dependence.','Trace the input for each component.'));
  },
  i=>{
    const n=i+3,k=2+i%3;
    return work('An iterative solve starts with signed error '+8*n+'. Each update multiplies it by −0.5. Apply '+k+' updates.',
      N('Final signed error?',8*n*(-.5)**k,'units','Track the sign flip and halving each time.','Repeat the multiplier.'),
      Q(i,'What proves convergence of this error sequence?','The multiplier magnitude is below one.','The sign flips.','The starting value is positive.','A geometric power with magnitude below one tends to zero.','A changing sign alone proves little.'));
  });

 install(54,'The quiet residual','Compare right-side mismatch with solution error along a weak coordinate.',
  'A candidate almost satisfies both equations.|One coordinate still looks suspicious.|Reduce the gain along that direction.|Can the residual hide a large miss?',
  ['A small residual always means a small solution error, regardless of conditioning. True?', 'No','Yes','Only if the display is bright','An inverse can amplify a small discrepancy.','Inspect the weakest gain.'],
  ['What connects a residual to solution error in an invertible linear system?', 'Applying the inverse matrix','Counting iterations alone','Adding more output digits','For r = b − Ax, the correction solves A times correction equals r.','Subtract the candidate equation from the true one.'],
  ctrl('factor','Second gain',1,0.01,0.0001),ctrl('error','Candidate excess',1,5,10),
  'The exact solution is (1,1). The matrix is diagonal with gains 1 and g. A candidate adds e to the second coordinate. In the maximum norm the solution error is e and residual magnitude is ge. Tiny bars have a one-pixel visibility floor. Use the table for exact values.',
  'Fix the candidate error and reduce the gain. Compare the two magnitudes.',
  (a,b,p)=>{
    const d=[1,100,10000][a],e=[1,5,10][b];
    return device('Gain '+1/d,meters('Solution error',e,'Residual',e/d,p,10),
      'Condition number '+d,rows([['Second gain',1/d],['Candidate y',1+e],['Solution error',e],['Residual magnitude',e/d],['Condition number',d]]));
  },
  [N('The second gain is 0.01. The candidate overshoots by 5. Residual magnitude?',.05,'units','Apply the small forward gain to the error.','Multiply rather than divide.'),
   Q(2,'What explains the discrepancy?','The weak direction masks solution error.','The candidate is exact.','Every matrix has unit gain.','A large correction can produce a small data change.','Compare the scales.')],
  i=>{
    const n=i+4,k=1+i%4;
    return work('A diagonal system has gains 1 and 1/'+n+'. The first equation is exact. The second residual is '+k+(k===1?' unit':' units')+' in magnitude.',
      N('Maximum-norm solution error?',n*k,'units','Divide the mismatched component by its gain.','Use the inverse direction.'),
      N('Factor relating that error to the residual?',n,'times','Use the inverse second gain.','Compare the two magnitudes.'),
      Q(i,'What would a residual-only report omit?','The weak direction amplifies the correction.','An exact solution always has a large residual.','All gains equal one.','A matrix scale or conditioning estimate adds context.','Inspect the coefficient.'));
  },
  i=>{
    const n=i+5;
    return work('Compare two candidate solutions of a diagonal system with gains 1 and 1/'+n+'. Both residual magnitudes are 2. Candidate A misses only the first equation. B misses only the second.',
      N('Magnitude of B’s solution error?',2*n,'units','The second correction uses the larger inverse gain.','Which component is wrong?'),
      N('Excess over A’s solution error?',2*n-2,'units','A needs a correction of two.','Subtract the two errors.'),
      Q(i,'Which conclusion follows?','Equal residual norms can hide different errors.','The candidates must be equally accurate.','The matrix must be singular.','Residual direction matters when gains differ.','Trace each mismatch separately.'));
  });

 // Validation
 install(61,'The error ratio','Estimate convergence order from successive mesh halvings.',
  'The mesh spacing halves each time.|Compare errors against a trusted reference.|A pattern appears in successive ratios.|How quickly is the error falling?',
  ['An error drops from eight to two when spacing halves. Reduction factor?', 'Four','Six','Two','Divide old error by new error.','Use a ratio, not a difference.'],
  ['Which power law predicts that change?', 'Error proportional to spacing squared','Error constant','Error proportional to spacing','Halving a squared quantity reduces it by four.','Square one half.'],
  ctrl('order','Power p',1,2,3),ctrl('level','Refinement level',0,1,2),
  'Here E(h) = 8hᵖ exactly. A step halving gives E(h)/E(h/2) = 2ᵖ. Take the base-two logarithm of that ratio to estimate order. Actual measurements may leave this regime.',
  'Compare ratios across two consecutive levels. Change the power and test again.',
  (a,b,p)=>{
    const h=2**(-b),old=8*h**(a+1),next=8*(h/2)**(a+1);
    return device('Initial spacing '+h,meters('Coarse error',old,'Fine error',next,p),
      'Ratio '+old/next+'  ·  Order '+(a+1),rows([['Step',h],['Coarse error',old],['Fine error',next],['Order',Math.log2(old/next)]]));
  },
  [N('Halving spacing reduces error from eight to one. Estimated order?',3,'order','The ratio is eight, or two cubed.','Find the exponent of two.'),
   Q(0,'Why try another refinement?', 'To test whether the ratio persists','To force an exact answer','To guarantee all future mesh errors','One observed ratio may be accidental.','Inspect successive changes.')],
  i=>{
    const k=i+3,p=1+i%3;
    return work('A halving reduces error from '+k*2**p+' to '+k+' micro-units. Assume a fixed power law.',
      N('Observed order?',p,'order','Find the power of two in the decrease factor.','Divide old error by new error.'),
      N('Predicted error after another halving?',k/2**p,'micro-units','Reuse the same ratio.','Divide again.'),
      Q(i,'What could spoil this prediction?','Roundoff starts dominating.','The exact same power law persists.','The labels change color.','A different error source changes the observed ratio.','Check whether the model remains valid.'));
  },
  i=>{
    const n=2+i;
    return work('A model says error is C times spacing squared. Error is '+16*n+' units at spacing 4.',
      N('Constant C?',n,'coefficient','Divide the error by the square of four.','Recover the scale first.'),
      N('Predicted error at spacing 0.5?',n/4,'units','Apply the same coefficient to one quarter.','Square the new spacing.'),
      Q(i,'What should an independent check compare?','Errors relative to a trusted reference at new spacings','Only the count of printed digits','Only running time','A convergence claim concerns error over a refinement sequence.','Separate accuracy from cost.'));
  });

 install(62,'The amplified perturbation','Trace a perturbation through repeated updates and compare boundedness.',
  'Two runs begin almost together.|Repeat the same update on both.|One tiny difference can keep growing.|Which update holds the gap steady?',
  ['A gap doubles each step. After three steps its factor is what?', 'Eight','Six','Three','Multiply the three factors.','Use powers.'],
  ['A multiplier of negative one does what to a signed perturbation?','Flips sign while preserving magnitude','Makes it zero','Doubles magnitude','Multiplication by negative one reflects about zero.','Compare absolute values.'],
  ctrl('multiplier','Factor',0.5,-1,2),ctrl('steps','Updates',2,3,5),
  'For the exact recurrence u next = q times u, the difference between two runs follows the same multiplier q. This simplified stability test isolates propagation of one initial perturbation, with no further noise or forcing.',
  'Compare decay, sign reversal and growth using one common initial difference.',
  (a,b,p)=>{
    const q=[.5,-1,2][a],n=[2,3,5][b],f=k=>q**k,scale=Math.max(1,abs(f(n))),g=chart(0,n,-scale,scale);
    return device('Multiplier '+format(q)+'   ·   '+n+' updates',g.grid+
      repeat(n+1,j=>(j?seg(g.at(j-1,f(j-1)),g.at(j,f(j))):'')+pin(g.at(j,f(j))))+
      seg(g.at(p*n,-scale),g.at(p*n,scale),A,2),'Signed difference   '+format(f(n)),
      rows([['Multiplier',q],['Updates',n],['Initial gap',1],['Signed difference',f(n)],['Magnitude',abs(f(n))]]));
  },
  [N('Starting gap one, multiplier one half, three updates. Final magnitude?',.125,'units','Halve three times.','Use powers.'),
   Q(1,'Which case stays bounded without decaying?','Factor −1','Factor 2','Factor 0.5','The sign alternates while magnitude remains fixed.','Inspect absolute values.')],
  i=>{
    const x=4+i,k=2+i%4;
    return work('An initial signed perturbation of '+x+' units is multiplied by −2 in each of '+k+' updates.',
      N('Final signed perturbation?',x*(-2)**k,'units','Each step doubles magnitude and reverses sign.','Check whether the step count is odd.'),
      Q(i,'What does this show over arbitrarily many updates?','Unbounded amplification of any nonzero initial gap','Cancellation after every other step','Decay to zero','Sign changes alone do not stabilize magnitude.','Compare absolute factors.'));
  },
  i=>{
    const n=3+i;
    return work('A recurrence halves the previous error and then adds '+n+' units of positive disturbance at every step. Start at zero.',
      N('Error after two steps?',1.5*n,'units','First get the disturbance alone. Halve it and add another.','Respect the update order.'),
      N('Steady error solving e = e/2 + disturbance?',2*n,'units','Move half of e to the left.','At equilibrium the next error equals the current error.'),
      Q(i,'Why is the steady error nonzero?','A new disturbance enters each step.','The initial error was large.','The multiplier exceeds one.','Old errors shrink but the repeated input replenishes them.','Separate propagation from new disturbances.'));
  });

 install(63,'The benchmark log','Compare solver cost at a fixed accuracy and count failures.',
  'Two methods run the same tests.|One finishes with fewer evaluations.|Now inspect every missed accuracy target.|Which comparison could another team reproduce?',
  ['A faster method misses the required accuracy. Is it a valid winner under a hard accuracy target?', 'No','Always','Only when the processor is fast','Eligibility comes before cost.','Read the required tolerance.'],
  ['Which information supports a repeatable comparison?','Inputs, tolerance, method, cost rule and failures','A winner’s name alone','Only the fastest run','Others need enough detail to reconstruct the comparison.','Include rejected runs.'],
  ctrl('method','Method','A','B','C'),ctrl('limit','Error limit',1,2,4),
  'Three synthetic problems use the same normalized error scale. Each evaluation has equal cost. Failures count toward total work. These are teaching logs rather than hardware timings. Compare costs only among methods meeting the required accuracy on all cases.',
  'Hold accuracy fixed while changing methods. Tighten the limit and check how many remain eligible.',
  (a,b,p)=>{
    const errors=[[1,2,4],[1,1,2],[1,1,1]][a],costs=[[4,6,5],[6,7,8],[9,8,10]][a],limit=2**b,passed=errors.filter(x=>x<=limit).length;
    return device('Method '+'ABC'[a]+'   ·   Error limit '+limit,repeat(3,j=>{
      const x=173+j*147,y=242-36*errors[j];
      return slab(x-34,y,68,242-y,errors[j]<=limit?'#115966':'#824328',errors[j]<=limit?T:A)+label(x,y-11,errors[j])+label(x,278,'Run '+(j+1),B,21);
    })+seg([82,242-36*limit],[560,242-36*limit],W,2,'6 5')+scan(p,108,424,294),
      passed+' pass   ·   '+sum(costs)+' evaluations',[['Method','ABC'[a]],['Errors',errors.join(', ')],['Costs',costs.join(', ')],['Limit',limit],['Pass count',passed],['Total evaluations',sum(costs)]]);
  },
  [N('At error limit two, errors one, two and four give how many passes?',2,'passes','Equality passes and four fails.','Use an inclusive cutoff.'),
   Q(2,'Can we erase failed attempts before totaling work?', 'No, they consumed evaluations.','Yes, they gave no answer.','Only when expensive.','Excluding failures biases the comparison.','Keep every attempted run.')],
  i=>{
    const n=i+7;
    return work('Three runs use '+n+', '+(n+2)+' and '+(n+4)+' evaluations. Only the first two satisfy the common tolerance.',
      N('Total evaluations across all attempts?',3*n+6,'evaluations','Include failed work.','Add every recorded cost.'),
      N('Total work per successful run including failures?',(3*n+6)/2,'evaluations','Divide total work by the success count.','Only two successes.'),
      Q(i,'What belongs beside that cost?','The failure count and target tolerance','Only the best observed estimate','Only the successful input names','Cost alone hides reliability.','Include the acceptance rule.'));
  },
  i=>{
    const n=4+i;
    return work('On identical inputs method A spends '+n+' evaluations per run with one failure. Method B spends '+(n+3)+' each with no failures. There are five trials per method. Every trial must pass.',
      N('Extra evaluations spent by B across all runs?',15,'evaluations','Five runs each cost three more.','Count failed attempts too.'),
      N('Work for the eligible method?',5*(n+3),'evaluations','Only B meets the requirement.','Multiply the per-trial cost by five.'),
      Q(i,'What makes this comparison interpretable?','A shared accuracy rule and the same inputs','Different inputs chosen for each method','Discarded failures','A common protocol controls the comparison.','Look for equal conditions.'));
  });

 install(64,'The refinement floor','Distinguish a truncation trend from loss of digits in a finite difference.',
  'The estimate improves as spacing shrinks.|Now try a much smaller step.|Two nearby readings begin to coincide.|Did refinement actually improve our answer?',
  ['Is the smallest representable step always best for a numerical derivative?', 'No','Always','Only with more display digits','Subtraction can lose information as the sampled points merge.','Compare nearby stored values.'],
  ['What helps distinguish a numerical floor from a model mismatch?','Repeat at other precisions with a trusted reference.','Inspect one rounded value.','Hide large errors.','Changing arithmetic precision isolates one source of discrepancy.','Hold the mathematical problem fixed.'],
  ctrl('step','Spacing h','0.1','0.0001','1e−12','1e−16'),ctrl('method','Evaluation','Forward difference','Simplified expression','Centered difference'),
  'Differentiate x² at x = 1, with exact derivative 2. The forward quotient ((1+h)² − 1)/h equals 2+h in exact arithmetic. The centered quotient uses symmetric samples. JavaScript evaluates each expression in binary64. A zero measured error for a rounded output does not establish exactness on other problems.',
  'Compare the direct and simplified forward forms. Make h so small that 1+h rounds back to one.',
  (a,b,p)=>{
    const h=[.1,.0001,1e-12,1e-16][a],u=1+h,v=1-h,d=[(u*u-1)/h,2+h,(u*u-v*v)/(2*h)][b],e=abs(d-2);
    const method=['Forward','Simplified','Centered'][b];
    return device(method+'   ·   h = '+h,meters('Reference',2,'Estimate',d,p,2.2),
      'Measured error '+format(e),[['Method',method],['Spacing',String(h)],['Stored 1 + h',String(u)],['Derivative estimate',String(d)],['Measured absolute error',format(e)],['Exact arithmetic error',b===2?'0':String(h)]]);
  },
  [N('At spacing 0.1, the exact-arithmetic forward estimate is 2 + h. Absolute error?',.1,'units','The exact derivative is two.','Subtract the reference.'),
   Q(0,'Why can the direct forward quotient return zero at h = 1e−16?','The stored value of 1 + h equals 1.','The true derivative is zero.','The spacing is negative.','The numerator vanishes after rounding.','Inspect the stored point.')],
  i=>{
    const n=i+4;
    return work('At three successively halved steps the measured absolute errors are '+4*n+', '+2*n+' and '+(3*n+1)+' micro-units. A first-order truncation model predicts halving each time.',
      N('Third error predicted from the second under that model?',n,'micro-units','Halve the second error.','Use the expected trend.'),
      N('Measured third error above prediction?',2*n+1,'micro-units','Subtract predicted from measured.','Compare the same refinement level.'),
      Q(i,'What is the defensible next test?','Repeat at higher precision with the same steps.','Declare roundoff proved by one reversal.','Always prefer the smallest step.','A reversal suggests another effect. A controlled precision change probes roundoff.','Hold the discretization fixed.'));
  },
  i=>{
    const n=i+5;
    return work('The same two meshes give errors '+4*n+' and '+5*n+' at lower precision, but '+4*n+' and '+n+' at higher precision. The fine spacing is half the coarse. Use one trusted reference.',
      N('Observed order on the higher-precision pair?',2,'order','The reduction factor is four for a halved step.','Compare with powers of two.'),
      N('Reduction in fine error after increasing precision?',4*n,'units','Compare the two fine-grid errors.','Keep mesh spacing fixed.'),
      Q(i,'What conclusion fits the evidence?','The fine-grid reversal is sensitive to arithmetic precision.','The physical model is now proved correct.','Roundoff must be exactly zero.','The comparison isolates precision under a common setup. It does not validate the physical model.','State only the controlled change.'));
  },[[0,0],[1,0],[3,0],[3,1]]);
})(typeof window==='undefined'?globalThis:window);
