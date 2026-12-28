/* Calculus • Observatory instruments. Each mission is a deterministic
   transform of its indexed controls and playback clock. No remote data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const round=x=>Number.isSafeInteger(x)&&x>=0?x%100003:0;
 const fix=n=>String(+n.toFixed(6)).replace('-','−');
 const ctl=(id,label,values,type='select')=>({id,label,options:values.map(String),initial:0,type});
 const probe=(label,a,b)=>({label,values:{a,b}});
 const specimen=(scene,...questions)=>({scene,questions});
 const number=(ask,number,unit,why,clue,numericTolerance=1e-6)=>({ask,number,unit,why,clue,numericTolerance});
 function pick(seed,ask,key,b,c,why,clue){
   const answer=(seed+ask.length)%3,options=seed%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const result=(model,rows,note,task)=>({model,rows:rows.map(([a,b])=>[a,String(b)]),note,task,ready:true});
 const Cyan='#73f1df',Gold='#ffca73',White='#eef9ff',Gray='#91acc9',Rose='#ffa095';
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
 const rect=(x,y,width,height,fill,rx=7,stroke='none',sw=2)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const line=(x,y,u,v,color=Gray,sw=4,dash='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const dot=(x,y,r,color=Cyan,rim='none',sw=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${rim}" stroke-width="${sw}"/>`;
 const poly=(pts,fill,stroke='none',sw=2)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
 const curve=(pts,col=Cyan,width=6,dash='')=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const txt=(x,y,value,color=White,size=34)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}">${esc(value)}</text>`;
 const many=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const chip=(x,y,label,color=Cyan,width=124)=>rect(x-width/2,y-30,width,60,'#08182d',14,color,3)+txt(x,y+11,label,color);
 const diamond=(x,y,s,col)=>poly([[x,y-s],[x+s,y],[x,y+s],[x-s,y]],col,'#142138',2);
 const beacon=(x,y,c=Cyan)=>dot(x,y,19,'none',c,2)+dot(x,y,10,c,'#061628',3)+dot(x-2,y-3,3,'white');
 const panel=(x,y,w,h)=>rect(x,y+5,w,h,'#041021',21)+rect(x,y,w,h,'#0c2037',21,'#38546f',3);
 const link=(x,y,u,v,f,c=Cyan)=>line(x,y,u,v,'#385974',6)+line(x,y,u,v,c,3,'12 14')+beacon(x+(u-x)*f,y+(v-y)*f,c);
 function frame(key,title,bottom,body,f){
   const id='calc'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="650" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#293f64"/><stop offset=".62" stop-color="#13243e"/><stop offset="1" stop-color="#050914"/></radialGradient>
     <linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#bdced7"/><stop offset=".18" stop-color="#688796"/><stop offset=".55" stop-color="#29415b"/><stop offset="1" stop-color="#0b1729"/></linearGradient></defs>
     ${rect(0,0,800,450,'url(#'+id+'n)',0)}
     ${many(46,i=>dot((i*137+17)%800,65+(i*i*31+17*i)%300,i%5===0?1.8:.9,'#d0eaff73'))}
     ${many(9,i=>line(400+(i-4)*54,300,400+(i-4)*136,405,'#42617d48',2))}
     ${line(0,359,800,359,'#60789939',2)}
     ${body.replaceAll('@metal','url(#'+id+'m)')}
     ${rect(0,0,800,63,'#031125db',0)}${txt(400,43,title,White,36)}
     ${rect(0,385,800,65,'#041022ea',0)}${txt(400,429,bottom,Gold,34)}
   </svg>`;
 }

 function grid(xmax,ymax,xmin=0,ymin=0){
   const X=x=>112+563*(x-xmin)/(xmax-xmin),Y=y=>321-209*(y-ymin)/(ymax-ymin);
   const pos=(x,y)=>[X(x),Y(y)],trace=(pts,col,width,dash)=>curve(pts.map(p=>pos(...p)),col,width,dash);
   const mark=(x,y,col=Cyan,shape='dot')=>shape==='box'?rect(X(x)-10,Y(y)-10,20,20,col,1,'#051529',3):
     shape==='open'?dot(X(x),Y(y),12,'#081527',col,5):dot(X(x),Y(y),11,col,'#051529',3);
   const chart=panel(29,74,742,297)+
     many(6,i=>line(112+i*112.6,112,112+i*112.6,321,'#344e65',2)+line(112,112+i*41.8,675,112+i*41.8,'#344e65',2))+
     line(X(0),102,X(0),325,Gray,3)+line(108,Y(0),683,Y(0),Gray,3)+
     txt(72,120,fix(ymax),Gray,28)+txt(72,329,fix(ymin),Gray,28)+txt(112,357,fix(xmin),Gray,28)+txt(675,357,xmax,Gray,28);
   return {X,Y,pos,trace,mark,chart};
 }

 const seq=(n,fn)=>Array.from({length:n},(_,j)=>fn(j));
 function plot(p,fn,x0,x1,col=Cyan,sw=6,dash=''){
   return p.trace(seq(81,j=>{const x=x0+j*(x1-x0)/80;return [x,fn(x)];}),col,sw,dash);
 }
 const vline=(p,x,y,col=Gold)=>line(p.X(x),p.Y(0),p.X(x),p.Y(y),col,4,'9 7');
 const area=(p,lo,hi,height,col)=>rect(p.X(lo),p.Y(Math.max(height,0)),p.X(hi)-p.X(lo),Math.abs(p.Y(height)-p.Y(0)),col+'46',1,col,2);
 const opts=(seed,ask,list,why,clue)=>pick(seed,ask,...list.split('|'),why,clue);
 const fact=n=>n<2?1:n*fact(n-1);
 function lesson(tag,m){
   const id='U01-P06-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
   const {film,paint,observe,transfer,advanced,controls,...lesson}=m;
   const channels=controls.map(([label,values],j)=>ctl(j?'b':'a',label,values,values.length>3?'range':'select'));
   const experiment=values=>observe(...channels.map(c=>{
     const n=values?.[c.id];
     return Number.isInteger(n)&&n>=0&&n<c.options.length?n:0;
   }));
   const draw=({time=0,mode='intro',values={},data,motion=true}={})=>{
     const intro=mode==='intro',t=Math.max(0,Math.min(16,+time||0));
     const beat=intro?Math.min(3,Math.floor(t/4)):3;
     const f=intro&&motion?(t-beat*4)/4:.75;
     const state={beat,intro,f,glide:.5-.5*Math.cos(Math.PI*f)};
     const [a,b]=film[beat];
     const d=intro?experiment({a,b}):data?.model?data:experiment(values);
     const [title,footer,body]=paint(d.model,state);
     return frame(tag,title,footer,body,state);
   };
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Calculus',experiment,draw,
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i))};
 }
 // 01 • Approach
 lesson('11',{
   title:'Across the valley',goal:'Describe increase, decrease and a turning point from nearby function values.',
   lines:['A camera tracks a passing rover.','The separation shrinks, then grows again.','Keep the clock moving forward.','Where does the trend change direction?'],
   prediction:opts(1,'For d(t) = (t − 3)² + 1 metres, what happens from second one to second two?','Separation decreases.|Separation increases.|It stays fixed.','The readings change from 5 to 2 metres.','Compare values in chronological order.'),
   reason:opts(2,'Why can equal readings at seconds two and four hide motion?','Intermediate values may differ.|Equal endpoints force a constant path.|Time runs backward.','A lower separation occurs between these equal readings.','Inspect second three.'),
   controls:[['Start time in seconds',[0,1,2,3,4]],['Observation length in seconds',[1,2]]],
   trials:[probe('Measure from second one to two.',1,0),probe('Measure from second two to four.',2,1),probe('Measure from second three to four.',3,0)],
   observe(a,b){
     const t=a+b+1,x=(a-3)**2+1,y=(t-3)**2+1;
     return result({a,t,x,y},[['First separation',x+' m'],['Last separation',y+' m'],['Signed change',fix(y-x)+' m'],['Minimum in window',((a<=3&&t>=3)?1:Math.min(x,y))+' m']],
       'The camera reports a smooth model d(t) = (t − 3)² + 1 in metres. A zero endpoint change can hide a turn within the interval.','Compare the endpoints and inspect the interior of each window.');
   },
   film:[[0,1],[1,1],[3,1],[4,0]],
   paint:({a,t,x,y},s)=>{
     const p=grid(6,10),d=u=>(u-3)**2+1,u=a+(t-a)*s.glide;
     return ['Time (s) → separation (m)',s.intro?'Follow the rover':'From '+a+' to '+t+' s · change '+fix(y-x)+' m',
       p.chart+area(p,a,t,10,Gold)+plot(p,d,0,6)+p.mark(a,x)+p.mark(t,y,Gold,'box')+beacon(...p.pos(u,d(u)),White)];
   },
   guide:[number('At what second does the model stop decreasing and begin increasing?',3,'s','The nonnegative square is smallest when t − 3 = 0.','Find the bottom of the valley.')],
   transfer(i){
     const h=i+4,k=2+i%4;
     return specimen('A tracking score is (t − '+h+')² + '+k+'. Compare seconds '+(h-2)+' and '+(h+2)+'.',
      number('What is the smallest score in that interval?',k,'points','At the center the square vanishes.','Check the point midway between readings.'),
      opts(i,'How does the score behave?','It falls then rises.|It stays fixed throughout.|It only rises.','Its endpoints match but the center is lower.','Compare each endpoint to the middle.'));
   },
   advanced(i){
     const a=i+3,k=3+i%3;
     return specimen('A return signal is '+(a+k*k)+' − (t − '+a+')² on the interval ['+(a-1)+', '+(a+k)+'].',
      number('What is the maximum signal?',a+k*k,'units','The subtracted square is smallest at t = '+a+'.','Locate the vertex before comparing boundaries.'),
      opts(i,'Where is the minimum?','At the later endpoint.|At the earlier endpoint.|At the vertex.','The larger endpoint distance gives the larger subtracted square.','Compare absolute distances to the vertex.'));
   }
 });
 lesson('12',{
   title:'The narrowing gap',goal:'Estimate both one-sided limits and distinguish the limiting value from the value at the input.',
   lines:['A sensor misses the central sample.','We can still read nearby points.','Approach from each side separately.','Do both sides suggest one limit?'],
   prediction:opts(1,'Near 2 the readings follow x + 3, but the sample at 2 is missing. What limit does that suggest?','5.|2.|There can be no limit.','As x approaches 2, the output approaches 5.','Trace the rule at values close to two.'),
   reason:opts(0,'Which observation supports a two-sided limit?','Both sides approach the same value.|One side has a reading.|The center is recorded.','Both one-sided limits must exist and agree for a finite two-sided limit.','Look left and right separately.'),
   controls:[['Input distance from two',[1,0.5,0.1,0.01]],['Reading at two',['Missing','9','5']]],
   trials:[probe('Approach to within a tenth.',2,0),probe('Narrow the gap to a hundredth.',3,0),probe('Enter nine at the center.',3,1)],
   observe(a,b){
     const h=[1,.5,.1,.01][a],center=[null,9,5][b];
     return result({h,center},[['Left reading',fix(5-h)],['Right reading',fix(5+h)],['Center',center??'Missing'],['Distance from 5',h]],
       'Every nearby reading obeys f(x) = x + 3 for x ≠ 2, so its error from five is exactly |x − 2|. This identity justifies the limit beyond the sampled values.','Narrow the interval without changing the center. Then replace only the center reading.');
   },
   film:[[0,0],[1,0],[2,0],[3,0]],
   paint:({h,center},s)=>{
     const p=grid(4,10),d=h*(s.intro?1.5-.5*s.glide:1);
     return ['Distance from 2 · '+h,s.intro?'Track both approaches':'Left '+fix(5-h)+'     Right '+fix(5+h),
       p.chart+p.trace([[0,3],[4,7]])+p.mark(2,5,Gold,'open')+(center===null?'':p.mark(2,center,Gold,'box'))+
       p.mark(2-d,5-d,White)+p.mark(2+d,5+d,White,'box')];
   },
   guide:[number('With nine at x = 2, what is the limit there?',5,'units','The surrounding rule remains x + 3.','Ignore only the value at the point.')],
   transfer(i){
     const a=i+2,k=i%3+2;
     return specimen('For x ≠ '+a+', f(x) = '+k+'x + 1. At '+a+' a logger prints 0.',
       number('Find the limit at '+a+'.',k*a+1,'units','The surrounding linear rule approaches '+(k*a+1)+'.','Use nearby behavior instead of the stored sample.'),
       opts(i,'What if the special reading changes to nine?','The limit stays the same.|The limit becomes nine.|Only the left limit changes.','Changing a single value leaves all punctured neighborhoods unchanged.','Which inputs define a limit?'));
   },
   advanced(i){
     const a=2+i%5,b=i+2,delta=[3,2,5,4][i%4];
     return specimen('For x ≠ '+b+', f(x) = '+a+'x. Require an output error strictly below '+(a*delta)+' near x = '+b+'.',
       number('What is the largest δ for which 0 < |x − '+b+'| < δ guarantees that error?',delta,'input units','Output error is '+a+' times input error. Divide the permitted error by '+a+' to get '+delta+'.','Express |f(x) − '+a*b+'| in terms of input distance.'),
       opts(i,'Why does the largest radius work?','The input bound is strict.|An equality is always acceptable.|Finite samples prove every case.','The open interval excludes cases attaining the boundary error.','Check the endpoint symbols.'));
   }
 });
 lesson('13',{
   title:'Repair the trace',goal:'Test all three continuity conditions at a seam.',
   lines:['Two panels meet at a joint.','The central pixel can move independently.','Check both edges and the pixel.','Can one edit repair this trace?'],
   prediction:opts(1,'Both sides approach 4. The center reads 1. Is the function continuous there?','No, the actual value differs.|Yes, the two sides agree.|No, a limit cannot exist.','The finite limit exists but fails to equal the actual value.','Compare three readings, not two.'),
   reason:opts(2,'When can changing one point restore continuity?','Both finite one-sided limits agree.|The jump is small.|Only the left limit exists.','One assigned value must equal the common limit.','Can one point reconcile unequal sides?'),
   controls:[['Right edge limit',[4,6,2]],['Center value',[1,4,6,'Missing']]],
   trials:[probe('Align both edges and set four.',0,1),probe('Move the right edge to six.',1,1),probe('Move the pixel to six too.',1,2)],
   observe(a,b){
     const r=[4,6,2][a],y=[1,4,6,null][b],ok=r===4&&y===4;
     return result({r,y,ok},[['Left limit',4],['Right limit',r],['Assigned value',y??'Missing'],['Continuous?',ok?'Yes':'No']],
       'At the seam the value must exist, the two-sided limit must exist, and the two must agree. A jump survives any change confined to the seam itself.','Make the three quantities agree, then break one condition at a time.');
   },
   film:[[0,3],[0,0],[2,1],[1,2]],
   paint:({r,y,ok},s)=>{
     const p=grid(4,8),x=.2+1.65*s.glide;
     return ['Seam at x = 2',s.intro?'Compare edges and value':'Right '+r+' · pixel '+(y??'missing')+' · '+(ok?'joined':'broken'),
       p.chart+p.trace([[0,2],[2,4]])+p.trace([[2,r],[4,r+2]],Gold)+p.mark(2,4,Cyan,'open')+p.mark(2,r,Gold,'open')+
       (y===null?'':p.mark(2,y,White,'box'))+(s.intro?beacon(...p.pos(x,2+x)):'')];
   },
   guide:[pick(2,'With left limit four and right limit six, which center value restores continuity?','None.','Five.','Six.','No single value equals both limits.','Can a point change the nearby branches?')],
   transfer(i){
     const a=i+3,k=i%3+2,x=k*a+1;
     return specimen('For t < '+a+' use '+k+'t + 1. For t ≥ '+a+' use t + c.',
       number('Which c makes the join continuous?',x-a,'units','Equate '+x+' to '+a+' + c.','Match the two endpoint expressions.'),
       opts(i,'Which branch supplies the actual seam value?','The second.|The first.|Neither.','The second interval contains equality.','Identify which interval includes the boundary.'));
   },
   advanced(i){
     const a=i+2,k=i%3+2;
     return specimen('Near t = '+a+', two lines of slopes '+k+' and '+(k+1)+' meet at height '+(a+2)+'. Their common point is missing.',
       number('What height restores continuity?',a+2,'units','Use their common limiting height.','Both traces end at the same height.'),
       opts(i,'After that edit, is the result differentiable there?','No, the two slopes still disagree.|Yes, continuity guarantees it.|No, every repaired function fails.','Differentiability requires the two one-sided derivatives to agree.','Continuity checks heights. A derivative checks slopes.'));
   }
 });
 lesson('14',{
   title:'The broken bridge',goal:'Distinguish a removable gap from a jump using exact one-sided rules and nearby samples.',
   lines:['Our bridge monitor lost a reading.','Close samples still differ slightly.','Shrink the spacing on both sides.','Will that gap shrink to nothing?'],
   prediction:opts(2,'Samples one step apart have different heights. Does that alone establish a jump?','No, a continuous slope can do that.|Yes, every difference is a jump.|Yes, if the center is missing.','Different inputs can produce different outputs even on a smooth line.','What happens as the spacing decreases?'),
   reason:opts(1,'What would identify a jump in this model?','Unequal finite one-sided limits.|A missing central point alone.|A steep line.','The difference of the limits must remain nonzero.','Compare the two branches at the seam.'),
   controls:[['Right branch shift',[0,1,3]],['Distance from seam',[1,0.5,0.1,0.01]]],
   trials:[probe('With no shift, use a tenth.',0,2),probe('With no shift, use a hundredth.',0,3),probe('Add one to the right branch.',1,3)],
   observe(a,b){
     const j=[0,1,3][a],h=[1,.5,.1,.01][b],l=3-h,r=3+h+j;
     return result({j,h,l,r},[['Left at −h',fix(l)],['Right at h',fix(r)],['Observed gap',fix(r-l)],['Gap as h shrinks',j]],
       'At zero the center is absent. The left branch is 3 + x and the right is 3 + x plus the selected shift. The observed difference is 2h plus that shift. A finite table suggests behavior, while the formula establishes it.','Decide whether filling just one sample can repair the trace.');
   },
   film:[[0,0],[0,1],[1,2],[2,3]],
   paint:({j,h,l,r},s)=>{
     const p=grid(2,8,-2),d=h*(s.intro?1.25-.25*s.glide:1);
     return ['Sample spacing · '+fix(2*h),s.intro?'Inspect the missing center':'Measured gap '+fix(r-l)+' · shift '+j,
       p.chart+p.trace([[-2,1],[0,3]])+p.trace([[0,3+j],[2,5+j]],Gold)+p.mark(0,3,Cyan,'open')+p.mark(0,3+j,Gold,'open')+
       p.mark(-d,3-d,White)+p.mark(d,3+d+j,White,'box')];
   },
   guide:[number('With shift one, what gap survives as h approaches zero?',1,'units','2h vanishes and the fixed shift remains.','Separate variable and fixed contributions.')],
   transfer(i){
     const a=i+3,j=i%2?2:0;
     return specimen('At a missing sample, the nearby readings at equal distance h are '+a+' − 2h and '+(a+j)+' + h.',
       number('Find the limiting gap.',j,'units','The gap is '+j+' + 3h.','Set aside the terms tending to zero.'),
       pick(i,'Which repair fits?',j?'A jump requires changing a branch.':'Fill the center with '+a+'.',j?'Fill only the center with '+a+'.':'A jump requires changing a branch.','Take any center value.','A single edit works exactly when the limiting heights agree.','Choose a common limiting value if one exists.'));
   },
   advanced(i){
     const n=i+2,k=i%3+2;
     return specimen('The measured gap has the form A + Bh. At h = 1 it is '+(n+2*k)+' and at h = 0.5 it is '+(n+k)+'.',
       number('What gap remains in the limit?',n,'units','Twice the second measurement minus the first removes Bh.','Halving h affects only the variable term.'),
       opts(i,'Why is this conclusion stronger than a guess from two samples?','The affine form is an explicit assumption.|Two measurements fix any curve.|The smaller sample must equal the limit.','The stated model has exactly two coefficients. Without that model many functions would fit.','Identify the supplied assumption.'));
   }
 });

 // 02 • Local change. The same rover is revisited in Accumulation.
 const position=t=>(t-2)**2,velocity=t=>2*(t-2);
 function motionPlot(a,b,s){
   const p=grid(4,4),t=a+(b-a)*s.glide;
   return p.chart+plot(p,position,0,4)+p.trace([[a,position(a)],[b,position(a)],[b,position(b)]],Gray,4,'9 8')+
     p.trace([[a,position(a)],[b,position(b)]],Gold)+p.mark(a,position(a),White)+p.mark(b,position(b),Gold,'box')+
     (s.intro?beacon(...p.pos(t,position(t))):'');
 }
 lesson('21',{
   title:'The shrinking chord',goal:'Use a secant slope to estimate instantaneous velocity without dividing by zero.',
   lines:['Our rover reverses after two seconds.','Join two points on its trace.','Slide the second point closer.','Which speed and direction emerge?'],
   prediction:opts(1,'For s(t) = (t − 2)² metres, what is the sign of average velocity from second zero to second one?','Negative.|Positive.|Zero.','Position falls from four metres to one.','Compare later position with earlier position.'),
   reason:opts(2,'Why never set h to zero directly in a difference quotient?','It puts zero in the denominator.|The time unit changes.|It forces the true derivative to vanish.','Use the limit of valid quotients at nonzero h.','Read the denominator of Δs / h.'),
   controls:[['Start in seconds',[0,1,2,3]],['Step h in seconds',[1,.5,.1,.01]]],
   trials:[probe('Start at one and step one second.',1,0),probe('Keep one and narrow to a hundredth.',1,3),probe('Measure just after the reversal.',2,3)],
   observe(a,b){
     const h=[1,.5,.1,.01][b],t=a+h,ds=position(t)-position(a),slope=ds/h;
     return result({a,h,t,ds,slope},[['Signed change',fix(ds)+' m'],['Secant slope',fix(slope)+' m/s'],['Velocity at start',velocity(a)+' m/s']],
       'For s(t) = (t − 2)², expanding the difference gives Δs / h = 2(t − 2) + h for nonzero h. As h tends to zero the last term disappears. Negative velocity means decreasing position.','Watch the slope approach the velocity, then compare at the reversal.');
   },
   film:[[0,0],[1,0],[1,1],[1,2]],
   paint:({a,t,h,slope},s)=>['Position (m) vs time (s)',s.intro?'Chord width · '+h+' s':'h = '+h+' s · slope '+fix(slope)+' m/s',motionPlot(a,t,s)],
   guide:[number('At second one, what is the magnitude of the limiting velocity?',2,'m/s','Velocity is −2 m/s. Its magnitude is two.','Take the absolute value after finding the limit.')],
   transfer(i){
     const t=i+2,h=1+i%3;
     return specimen('A new track is s(t) = t² metres. Start at second '+t+' and use a '+h+' s step.',
       number('Find the average velocity.',2*t+h,'m/s','The difference quotient simplifies to 2t + h.','Subtract positions before dividing by the step.'),
       opts(i,'Compared with the initial instantaneous velocity, this is…','Higher by '+h+' m/s.|Lower by '+h+' m/s.|Exactly equal.','The derivative is 2t and the step is positive.','Compare to the limit as h shrinks.'));
   },
   advanced(i){
     const t=i+3,h=i%3+1;
     return specimen('A motion law is s(t) = t³. Estimate velocity at '+t+' s by a centered secant from '+(t-h)+' to '+(t+h)+' seconds.',
       number('Find the centered slope.',3*t*t+h*h,'m/s','Expand the difference of cubes and divide by '+(2*h)+'.','The whole time width is twice the half-step.'),
       number('Find its excess over the true derivative.',h*h,'m/s','The centered estimate is 3t² + h². Its error is the squared half-step.','Subtract 3t².'));
   }
 });
 lesson('22',{
   title:'A growing collector',goal:'Use the product rule by separating the two changing edges of a rectangle.',
   lines:['Two sides of a collector expand.','A narrow strip appears on each side.','The corner grows in both directions.','Which pieces determine the instantaneous growth?'],
   prediction:opts(1,'A rectangle has sides t and t + 2 metres at t seconds. Does multiplying their two rates give the area rate?','No, both current lengths matter.|Yes, the two rates suffice.|Yes, the area rate is constant.','The product rule uses each length times the rate of the other.','Think about the long edges of the new strips.'),
   reason:opts(2,'Why does the small corner vanish from the derivative?','Its area h² divided by h tends to zero.|The corner has no area at positive h.|The strips have equal lengths.','After division by the time step, the remaining h vanishes in the limit.','Compare a quadratic change with a linear change.'),
   controls:[['Current second t',[1,2,3,4]],['Future step h',[1,.5,.25]]],
   trials:[probe('Start at two seconds with step one.',1,0),probe('Shrink the step to one quarter.',1,2),probe('Try second four with the short step.',3,2)],
   observe(a,b){
     const t=a+1,h=[1,.5,.25][b],rate=2*t+2;
     return result({t,h,rate},[['Initial area',t*(t+2)+' m²'],['Two strips',fix(h*rate)+' m²'],['Corner',fix(h*h)+' m²'],['Average area rate',fix(rate+h)+' m²/s'],['Instantaneous rate',rate+' m²/s']],
       'Both sides grow at 1 m/s. For A = uv, A′ = u′v + uv′. Here t(t + 2) also expands to t² + 2t, so the power rule gives 2t + 2.','Shrink the corner and compare the average rate to the instantaneous rate.');
   },
   film:[[0,0],[1,0],[2,1],[3,2]],
   paint:({t,h,rate},s)=>{
     const w=48*(t+2),d=48*t,a=48*h*(s.intro ? .25+.75*s.glide : 1),x=400-w/2,y=333-d;
     return ['Sides t and t + 2 metres',s.intro?'Watch the two edge strips':'t = '+t+' s · area rate '+rate+' m²/s',
       panel(143,83,514,278)+rect(x,y,w,d,'#144250',0,Cyan)+rect(x,y-a,w,a,Gold,0)+rect(x+w,y,a,d,Gold,0)+rect(x+w,y-a,a,a,Rose,0,White)+txt(400,y+d/2+10,t*(t+2)+' m²')];
   },
   guide:[number('At t = 2 seconds, what is the instantaneous area rate?',6,'m²/s','One side is two metres and one is four. Their contributions add to six.','Use the current side lengths.')],
   transfer(i){
     const t=i+2,k=i%3+2;
     return specimen('At time t one side is '+k+'t m and the other is t + 1 m. Observe at second '+t+'.',
       number('Find the instantaneous rate of area growth.',k*(2*t+1),'m²/s','Expand to '+k+'t² + '+k+'t before differentiating.','Use a product rule or expand first.'),
       opts(i,'What happens if the first edge stops growing at that instant?','Only its own rate contribution vanishes.|All area growth stops.|The area vanishes.','The other edge still changes, multiplying a positive fixed length.','Set only the first derivative to zero.'));
   },
   advanced(i){
     const n=i+4,k=i%3+2;
     return specimen('At one instant a '+n+' m wide plate is '+(n*k)+' m tall. Width grows at 1 m/s. Area must stay fixed.',
       number('How quickly must the height shrink?',k,'m/s','Set width times height rate plus height times width rate to zero.','Solve for the magnitude of the negative rate.'),
       opts(i,'Does that same constant shrink rate preserve area indefinitely?','No, the required rate depends on the changing aspect ratio.|Yes, equal offsets always cancel.|Yes, both rates must stay constant.','The product rule must hold at each later instant with the new lengths.','Consider the ratio of height to width.'));
   }
 });
 lesson('23',{
   title:'Inside the amplifier',goal:'Multiply local rates through a composite rule, evaluating the outer derivative at the inner output.',
   lines:['The first gate scales a reading.','The second gate squares its input.','Both gates affect the final rate.','Where should the outer rate be evaluated?'],
   prediction:opts(0,'If u = 3t and y = u², what value enters the outer derivative at t = 2?','6.|2.|36.','The input to the square is u = 6.','Compute the inner output first.'),
   reason:opts(2,'How do dy/du and du/dt combine?','Multiply at corresponding inputs.|Add them.|Use only the first rate.','The intermediate unit cancels in the product, leaving output per second.','Track the units through both gates.'),
   controls:[['Seconds t',[1,2,3]],['Inner gain k',[1,2,3,4]]],
   trials:[probe('Use t = 2 and gain three.',1,2),probe('Keep t = 2 and change gain to one.',1,0),probe('Use t = 3 and gain two.',2,1)],
   observe(a,b){
     const t=a+1,k=b+1,u=t*k,rate=2*u*k;
     return result({t,k,u,rate},[['Inner output u',u],['Outer derivative 2u',2*u],['Inner derivative',k+' units/s'],['Overall rate',rate+' score/s']],
       'The model is y = (kt)². Its derivative is 2(kt) times k. Omitting the inner derivative drops one factor of the gain.','Compare two settings that deliver the same intermediate value but at different speeds.');
   },
   film:[[0,1],[1,1],[2,2],[1,3]],
   paint:({t,k,u,rate},s)=>['u = '+k+'t     y = u²',s.intro?'Trace the two rate factors':'t = '+t+' s · '+rate+' score/s',
     panel(56,109,248,213)+panel(496,109,248,213)+link(304,218,496,218,s.glide,Gold)+
     txt(180,167,'du/dt')+txt(620,167,'dy/du')+chip(180,247,k)+chip(620,247,2*u,Gold)+txt(400,155,'u = '+u)],
   guide:[number('With gain three at second two, how quickly does the score change?',36,'score/s','At u = 6 multiply 12 by 3.','Evaluate both local derivatives.')],
   transfer(i){
     const k=i%3+2,t=i+2,u=k*t+1;
     return specimen('A sensor gives y = ('+k+'t + 1)² at t = '+t+' s.',
       number('Find dy/dt.',2*u*k,'score/s','The inner reading is '+u+' and changes at '+k+' per second.','Multiply twice the inner reading by its derivative.'),
       opts(i,'How does the added one enter the derivative?','It changes the evaluation point of the outer derivative.|It adds one to the inner derivative.|It has no effect anywhere.','The shift has derivative zero but changes the value being squared.','Distinguish u from its derivative.'));
   },
   advanced(i){
     const n=i%4+2,k=i+3;
     return specimen('At a checkpoint u = '+n+' and du/dt = −'+k+' units/s. An output follows y = u³.',
       number('What is the magnitude of the output rate?',3*n*n*k,'score/s','Use 3u² times the absolute speed.','Evaluate the outer factor first.'),
       opts(i,'What is the sign of dy/dt?','Negative.|Positive.|Zero.','The outer derivative is positive here and the inner derivative is negative.','Track the signs of both factors.'));
   }
 });
 lesson('24',{
   title:'Validate the flowmeter',goal:'Differentiate a volume law, attach rate units and compare the prediction with a finite-window check.',
   lines:['The flowmeter records a rising volume.','The display reports litres per second.','Estimate that rate from nearby readings.','How close should the two estimates be?'],
   prediction:opts(0,'For V(t) = t³ litres at t seconds, what are the derivative units?','Litres per second.|Litres.|Seconds per litre.','A derivative is a change in volume divided by elapsed time.','Write the numerator and denominator units.'),
   reason:opts(2,'Can a nonzero measurement window disagree with the exact derivative?','Yes, the rate can vary inside it.|No, any window is exact.|Yes, because units never match.','A secant measures an average. The tangent describes the instant.','Compare a curved trace with its chord.'),
   controls:[['Center time in seconds',[1,2,3]],['Half-window in seconds',[1,.5,.25,.125]]],
   trials:[probe('Center at second two using width two.',1,0),probe('At second two use width one.',1,1),probe('Halve the width again.',1,2)],
   observe(a,b){
     const t=a+1,h=[1,.5,.25,.125][b],v=3*t*t,estimate=((t+h)**3-(t-h)**3)/(2*h);
     return result({t,h,v,estimate},[['Before',fix((t-h)**3)+' L'],['After',fix((t+h)**3)+' L'],['Predicted rate',v+' L/s'],['Centered secant',fix(estimate)+' L/s'],['Absolute error',fix(estimate-v)+' L/s']],
       'For V = t³, the derivative is 3t². The centered secant spans 2h seconds and equals 3t² + h². Halving h quarters the error in this exact cubic model.','Hold the center time fixed and halve the measurement window twice.');
   },
   film:[[0,1],[1,0],[2,1],[2,2]],
   paint:({t,h,v,estimate},s)=>{
     const p=grid(4,64),x=t-h+2*h*s.glide;
     return ['Volume (L) vs time (s)',s.intro?'Track a centered window':'Exact '+v+' · test '+fix(estimate)+' L/s',p.chart+plot(p,z=>z**3,0,4)+
       p.trace([[t-h,(t-h)**3],[t+h,(t+h)**3]],Gold,8)+p.mark(t-h,(t-h)**3,Gold)+p.mark(t+h,(t+h)**3,Gold,'box')+
       (s.intro?beacon(...p.pos(x,x**3),White):'')];
   },
   guide:[number('At second two, what flow does the derivative predict?',12,'L/s','Three times two squared is twelve.','Use the center, not either endpoint.')],
   transfer(i){
     const t=2+i%4,k=i+2;
     return specimen('A tank holds V(t) = '+k+'t³ + 8 litres. At t = '+t+' seconds check the prediction using readings one second to either side.',
       number('Find the instantaneous flow.',3*k*t*t,'L/s','The derivative is '+3*k+'t². The constant volume drops out.','Use the power rule.'),
       number('Find the centered average flow over the two seconds.',k*(3*t*t+1),'L/s','Subtract endpoint volumes and divide by two. The difference from the derivative is '+k+' L/s.','Keep the two-second denominator.'));
   },
   advanced(i){
     const t=i+2,k=i%3+2;
     const width=[.5,.25,1,.75][i%4]; return specimen('A recorder follows V(t) = '+k+'t³ + 3t. Its centered estimate at second '+t+' uses a half-width h. The cubic contributes an error of '+k+'h².',
       number('What is the exact rate at that time?',3*k*t*t+3,'L/s','The linear term contributes three in addition to the cubic derivative.','Differentiate each term.'),
       number('What is the largest h giving error at most '+(k*width*width)+' L/s?',width,'s','Divide the tolerance by '+k+' and take a nonnegative square root.','The linear term has zero centered error.'));
   }
 });

 // 03 • Optimization
 lesson('31',{
   title:'The stationary decoy',goal:'Find interior critical points and use the sign of the slope to distinguish extrema from a stationary inflection.',
   lines:['A survey cart stops climbing briefly.','Sometimes the trail turns downhill.','Sometimes the climb simply resumes.','Does a flat tangent settle the question?'],
   prediction:opts(1,'The slope of x³ is zero at zero. Is this point a local extremum?','No, the curve keeps increasing.|Yes, it is a maximum.|Yes, it is a minimum.','The slope is positive on both sides. Positive and negative nearby values straddle zero.','Compare the signs of the slope on either side.'),
   reason:opts(0,'What else can make an interior domain point critical?','The derivative may fail to exist.|The output is any integer.|The function is linear nearby.','A corner may be an extremum even without a tangent.','Consider the bottom of an absolute value graph.'),
   controls:[['Trail profile',['x³','x²','|x|','−x²']],['Inspect x',[-1,0,1]]],
   trials:[probe('Inspect the cubic at zero.',0,1),probe('Switch to the square.',1,1),probe('Switch to the absolute value.',2,1)],
   observe(a,b){
     const x=b-1,y=[x**3,x*x,Math.abs(x),-x*x][a],m=[3*x*x,2*x,x?Math.sign(x):null,x===0?0:-2*x][a];
     return result({a,x,y,m},[['Output',fix(y)],['Slope here',m===null?'No derivative':fix(m)],['At zero · slopes on either side',['+ then +','− then +','− then +','+ then −'][a]],['At zero',['Stationary inflection','Local minimum','Corner minimum','Local maximum'][a]]],
       'At an interior domain point the derivative may vanish or fail to exist. Both merit inspection. A sign reversal of the derivative distinguishes these extrema from the cubic, whose concavity changes at zero.','Keep the cursor at zero while changing the trail. Then compare the signs one unit to either side.');
   },
   film:[[1,0],[3,1],[0,2],[0,1]],
   paint:({a,x,y,m},s)=>{
     const p=grid(2,8,-2,-8),fn=u=>[u**3,u*u,Math.abs(u),-u*u][a],t=s.intro?x-.6+1.2*s.glide:x;
     return [['y = x³','y = x²','y = |x|','y = −x²'][a],s.intro?'Follow the slope':'x = '+fix(x)+' · '+(m===null?'corner':'slope '+fix(m)),
       p.chart+plot(p,fn,-2,2)+(m===null?'':p.trace([[x-.8,y-.8*m],[x+.8,y+.8*m]],Gold,5,'9 7'))+beacon(...p.pos(t,fn(t)),White)];
   },
   guide:[opts(2,'What is zero on the absolute value profile?','A minimum without a derivative.|An ordinary stationary point.|A maximum.','The left slope is −1 and the right is +1.','Look at the turn and compare both tangents.')],
   transfer(i){
     const h=i+2,odd=i%2;
     return specimen('Consider (x − '+h+')'+(odd?'³':'²')+' on the real line.',
       number('Find the x where the derivative is zero.',h,'x units','The derivative has a factor x − '+h+'.','Differentiate the shifted power.'),
       pick(i,'What happens there?',odd?'A stationary inflection.':'A local minimum.',odd?'A local minimum.':'A stationary inflection.','A corner.','The slope '+(odd?'stays positive to either side.':'changes from negative to positive.'),'Compare signs of the derivative.'));
   },
   advanced(i){
     const h=i+2,k=h+3;
     return specimen('A differentiable function has derivative (x − '+h+')²(x − '+k+').',
       number('At which x is there a local minimum?',k,'x units','Only the unsquared factor changes sign, from negative to positive.','Make a sign chart for the two factors.'),
       opts(i,'Why is the other stationary point different?','An even power does not reverse the sign.|The function is missing there.|Its derivative is infinite.','The squared factor is nonnegative and the other factor remains negative nearby.','Compare signs immediately to its left and right.'));
   }
 });
 lesson('32',{
   title:'Bending the beam',goal:'Use a sign change of the second derivative to identify an inflection and reject a false candidate.',
   lines:['A beam bends through the origin.','Its slope changes along the span.','Sometimes the bending direction reverses.','Is zero curvature evidence enough?'],
   prediction:opts(0,'For f(x) = x⁴ the second derivative is 12x². Is zero an inflection?','No, concavity stays upward.|Yes, any zero second derivative suffices.|Yes, the slope must jump.','The second derivative is positive on both sides of zero.','Check signs around the candidate.'),
   reason:opts(0,'What identifies an inflection in these smooth models?','A change in concavity.|An intercept alone.|Any horizontal tangent.','Concavity measures how the slope changes. Its reversal matters.','Compare increasing slopes with decreasing slopes.'),
   controls:[['Shape',['x³','x⁴','−x³']],['Probe x',[-1,-.5,0,.5,1]]],
   trials:[probe('Probe the fourth power at zero.',1,2),probe('Move half a unit left.',1,1),probe('Move half a unit right.',1,3)],
   observe(a,b){
     const x=(b-2)/2,m=[3*x*x,4*x**3,-3*x*x][a],c=[6*x,12*x*x,-6*x][a];
     return result({a,x,m,c},[['Slope',fix(m)],['Second derivative',fix(c)],['Concavity left to right',['Down to up','Up to up','Up to down'][a]],['Inflection at zero?',a===1?'No':'Yes']],
       'The second derivative is the rate of change of the slope. Its sign determines concavity here. At zero all three models have vanishing second derivative, so examine both sides.','Compare the cubic and fourth power at opposite probes.');
   },
   film:[[0,0],[0,1],[2,3],[1,2]],
   paint:({a,x,m,c},s)=>{
     const p=grid(1.5,6,-1.5,-6),fn=u=>[u**3,u**4,-(u**3)][a],d=fn(x),u=-1.5+3*s.glide;
     return [['y = x³','y = x⁴','y = −x³'][a],s.intro?'Watch the tangent':'x = '+fix(x)+' · second rate '+fix(c),
       p.chart+plot(p,fn,-1.5,1.5)+p.trace([[x-.45,d-.45*m],[x+.45,d+.45*m]],Gold,5)+
       p.mark(x,d,White,'box')+(s.intro?beacon(...p.pos(u,fn(u))):'')];
   },
   guide:[opts(2,'For −x³ what happens to concavity at zero?','Up to down.|Down to up.|It stays up.','Here f″ = −6x changes from positive to negative.','Try the probes at −1 and 1.')],
   transfer(i){
     const a=i+4,k=i%4+2;
     return specimen('A smooth profile has second derivative '+k+'(x − '+a+').',
       number('Find the inflection coordinate x.',a,'units','This linear expression crosses zero at '+a+'.','Locate the sign reversal.'),
       opts(i,'How does the slope behave to the right?','It increases.|It must be positive.|It decreases.','A positive second derivative implies an increasing slope, which could still be negative.','Distinguish the sign of a slope from its change.'));
   },
   advanced(i){
     const n=i+3,k=n+2;
     return specimen('A smooth profile has f″(x) = (x − '+n+')²(x − '+k+').',
       number('Which candidate really changes the concavity?',k,'x units','The odd-power factor reverses sign.','Compare sign changes, not just zeros.'),
       opts(i,'Does this establish the value of the slope at that inflection?','No, a linear term can change it.|Yes, the slope is zero.|Yes, the slope is one.','Adding a linear term leaves f″ unchanged while changing f′.','What disappears after differentiating twice?'));
   }
 });
 lesson('33',{
   title:'The fenced array',goal:'Constrain a geometric model before optimizing and check a boundary optimum.',
   lines:['We have twenty four metres of fencing.','The array needs four enclosed sides.','Only limited width fits on site.','Will the best rectangle still be square?'],
   prediction:opts(2,'A rectangle has perimeter 24 m. Its width is capped at 4 m. Can the 6 m square be the optimum on site?','No, it is infeasible.|Yes, squares always fit.|Yes, perimeter is the only restriction.','Six metres violates the site limit.','Check the allowed width first.'),
   reason:opts(2,'What should we inspect when a stationary point falls outside the allowed interval?','Eligible endpoints and remaining critical points.|Only the unavailable point.|Only the midpoint.','Constraints can shift an optimum to a boundary.','Write down the actual domain.'),
   controls:[['Width in metres',[2,3,4,5,6,7,8]],['Site limit in metres',[4,6,8]]],
   trials:[probe('Set width six on a four metre site.',4,0),probe('Try width four instead.',2,0),probe('Allow eight and test the square.',4,2)],
   observe(a,b){
     const x=a+2,L=[4,6,8][b],y=12-x,ok=x<=L;
     return result({x,L,y,ok},[['Length',y+' m'],['Area',x*y+' m²'],['Fits?',ok?'Yes':'No'],['Area derivative',fix(12-2*x)+' m² per m']],
       'Four sides total 24 metres, so A(w) = w(12 − w) = 36 − (w − 6)². The real width lies between two metres and the stated site limit inclusive. The cursor samples whole metres.','Compare the square with the best rectangle allowed on each site.');
   },
   film:[[0,2],[2,2],[4,0],[5,1]],
   paint:({x,y,L,ok},s)=>{
     const u=292+24*x,v=353-24*y;
     return ['Width '+x+' m · length '+y+' m',s.intro?'Site width limit · '+L+' m':x*y+' m² · '+(ok?'Fits':'Outside site'),
       panel(130,76,540,291)+rect(292,97,24*L,256,'#10483f',0,Cyan)+
       rect(292,v,24*x,24*y,ok?'#21777199':'#5d3b4a99',0,ok?Gold:Rose,6)+
       many(x,j=>line(304+j*24,v+10,304+j*24,343,Gray,4))+line(292+24*L,90,292+24*L,360,Cyan,6,'7 6')+
       beacon(292+(u-292)*s.glide,v,White)];
   },
   guide:[number('With the four metre cap, what is the largest allowed area?',32,'m²','The derivative is positive up to four. The rectangle measures 4 by 8 metres.','Check the largest permitted width.')],
   transfer(i){
     const k=i+5,L=k-1;
     return specimen('A rectangular enclosure uses '+4*k+' m of fence. The width ranges from 1 m to '+L+' m, inclusive.',
       number('Find the greatest feasible area.',L*(k+1),'m²','The unconstrained square is just out of reach. Use width '+L+' and length '+(k+1)+'.','Area rises until the square.'),
       opts(i,'Why accept an endpoint with a nonzero derivative?','The feasible interval stops there.|It makes the derivative vanish.|A derivative never matters.','Increasing the width further is disallowed.','Check which direction is available.'));
   },
   advanced(i){
     const a=3+i,n=4*a;
     return specimen('One side borders a wall and needs no fencing. The other three use '+n+' m in total. Let x be each of the two equal perpendicular sides.',
       number('Which x maximizes the area?',a,'m','Area x('+n+' − 2x) has derivative '+n+' − 4x. The second derivative is negative.','Write the remaining fenced length in terms of x.'),
       number('Now cap x at '+(a-1)+' m. What is the best area?',(a-1)*(2*a+2),'m²','The cap lies below the old optimum. Set x to the cap in the constrained area rule.','Inspect the feasible endpoint.'));
   }
 });
 lesson('34',{
   title:'The full interval',goal:'Compare all interior critical values and endpoints to justify a global optimum, including ties.',
   lines:['A scanner follows a cubic ridge.','Two flat points lie along it.','Our survey ends at a movable boundary.','Which point wins across the entire interval?'],
   prediction:opts(0,'Can an interior local maximum of a cubic lose to an endpoint on a closed interval?','Yes, a farther endpoint may be higher.|No, a zero slope always wins.|No, endpoints are never candidates.','A local comparison describes a neighborhood only.','Check both ends as well as the flat points.'),
   reason:opts(2,'What guarantees extrema here?','Continuity on the closed bounded interval.|A positive derivative somewhere.|An interior stationary point.','The extreme value theorem applies to this continuous polynomial on a closed bounded interval.','Name the property of the function and its domain.'),
   controls:[['Right endpoint',[0,1,2,2.5]],['Objective',['Highest point','Lowest point']]],
   trials:[probe('Find the high point through x = 1.',1,0),probe('Extend through x = 2 and inspect ties.',2,0),probe('Extend through x = 2.5.',3,0)],
   observe(a,b){
     const r=[0,1,2,2.5][a],f=x=>x**3-3*x,xs=[...new Set([-2,-1,1,r])].filter(x=>x<=r).sort((a,b)=>a-b),ys=xs.map(f),best=(b?Math.min:Math.max)(...ys),at=xs.filter(x=>f(x)===best);
     return result({r,b,xs,ys,best,at},[['Candidate x',xs.map(fix).join(', ')],['Corresponding scores',ys.map(fix).join(', ')],['Best value',fix(best)],['Achieved at',at.map(fix).join(', ')]],
       'For f(x) = x³ − 3x, the derivative factors as 3(x − 1)(x + 1). Keep critical points inside the closed interval, add both endpoints and compare all scores. Ties are possible.','Move the right endpoint through a tie and beyond it. Switch from maximum to minimum.');
   },
   film:[[0,0],[1,1],[2,0],[3,1]],
   paint:({r,b,xs,ys,at},s)=>{
     const p=grid(2.5,9,-2,-3),f=x=>x**3-3*x,t=-2+(r+2)*s.glide;
     return ['x³ − 3x  on [−2, '+r+']',s.intro?'Sweep the complete interval':(b?'Low':'High')+' at x = '+at.map(fix).join(' and '),
       p.chart+plot(p,f,-2,r)+vline(p,r,f(r))+xs.map((x,j)=>p.mark(x,ys[j],White)).join('')+
       (s.intro?beacon(...p.pos(t,f(t)),Gold):at.map(x=>p.mark(x,f(x),Gold,'open')).join(''))];
   },
   guide:[number('On [−2, 2] how many inputs attain the maximum?',2,'inputs','At x = −1 and x = 2 the score is 2. Both other candidates give −2.','Check whether an endpoint ties the local peak.')],
   transfer(i){
     const k=i+3,r=i%2?3:2;
     return specimen('Find the maximum of x³ − 3x + '+k+' on [−2, '+r+']. Its derivative is 3x² − 3.',
       number('What is the largest value?',k+(r===2?2:18),'score','At −1 the score is '+(k+2)+'. At the right end it is '+(k+r**3-3*r)+'. The two other candidates are lower.','Use both critical points and both endpoints.'),
       pick(i,'Which description fits?',r===2?'An endpoint ties an interior peak.':'Only the right endpoint wins.',r===2?'Only the right endpoint wins.':'An endpoint ties an interior peak.','Only the left endpoint wins.','Compare endpoint scores to the larger stationary value.','Distinguish the score from all positions attaining it.'));
   },
   advanced(i){
     const h=i+3;
     return specimen('On ['+(h-1)+', '+(h+3)+'] maximize '+(h+5)+' − |x − '+h+'|.',
       number('Find the maximum value.',h+5,'score','The absolute distance is smallest at the interior corner.','Include the point where the derivative fails to exist.'),
       opts(i,'What if the corner point alone is removed?','The supremum remains but no maximum is attained.|One endpoint becomes the maximum.|The old maximum is still attained.','Arbitrarily near the missing corner the score beats any smaller proposed maximum.','Can every candidate be improved by moving closer?'));
   }
 });

 // 04 • Accumulation
 function sweep(p,lo,hi,col,absolute=false){
   if(hi<=lo)return '';
   const points=[[lo,0],...seq(41,i=>{const x=lo+(hi-lo)*i/40;return [x,absolute?Math.abs(velocity(x)):velocity(x)];}),[hi,0]];
   return poly(points.map(t=>p.pos(...t)),col+'58',col,3);
 }
 lesson('41',{
   title:'Tiles under the trace',goal:'Build signed Riemann sums from sample velocities and time widths.',
   lines:['Return to our reversing rover.','Tile the time axis evenly.','Each tile uses one velocity sample.','How does the sample location matter?'],
   prediction:opts(1,'When a velocity rectangle lies below zero, how does it contribute to displacement?','Subtract its area magnitude.|Add its area magnitude.|Ignore the interval.','Negative velocity over positive time gives negative displacement.','Multiply signed velocity by elapsed time.'),
   reason:opts(1,'Why multiply every sampled velocity by the time width?','To convert metres per second into metres.|To turn velocity into acceleration.|To make every area positive.','The seconds cancel and leave signed metres.','Follow the units of the product.'),
   controls:[['Tiles',[2,4,8]],['Sample',['Left edge','Midpoint','Right edge']]],
   trials:[probe('Use four left-edge tiles.',1,0),probe('Move all four samples to the right.',1,2),probe('Try eight midpoint tiles.',2,1)],
   observe(a,b){
     const n=2**(a+1),w=4/n,x=seq(n,j=>(j+b/2)*w),heights=x.map(velocity),sum=heights.reduce((s,h)=>s+h*w,0);
     return result({n,b,w,x,heights,sum},[['Tile width',w+' s'],['Velocities',heights.map(fix).join(', ')+' m/s'],['Signed sum',fix(sum)+' m'],['Actual displacement',position(4)-position(0)+' m']],
       'For s(t) = (t − 2)², velocity is 2t − 4 m/s. Sum each sample times its width. A midpoint gives the exact signed area on every tile here because velocity is linear. That shortcut need not hold for curves.','Compare left, right and midpoint estimates on the same four seconds.');
   },
   film:[[0,0],[1,0],[1,2],[2,1]],
   paint:({n,b,w,x,heights,sum},s)=>{
     const p=grid(4,4,0,-4),t=4*s.glide;
     return [['Left edge','Midpoint','Right edge'][b]+' · '+n+' tiles',s.intro?'Velocity vs time':'Width '+w+' s · sum '+fix(sum)+' m',
       p.chart+many(n,i=>area(p,i*w,(i+1)*w,heights[i],heights[i]<0?Rose:Cyan))+p.trace([[0,-4],[4,4]],White,5)+
       x.map((u,j)=>p.mark(u,heights[j],Gold,'box')).join('')+(s.intro?beacon(...p.pos(t,velocity(t))):'')];
   },
   guide:[number('How large is the signed sum for four left-edge tiles, ignoring its sign?',4,'m','Velocities −4, −2, 0 and 2 each act for one second. The sum is −4 metres.','Keep all signs until the very end.')],
   transfer(i){
     const k=i+2;
     return specimen('Two adjacent intervals each last '+k+' seconds. Their sampled velocities are −2 and +5 m/s.',
       number('Find the signed rectangle estimate of displacement.',3*k,'m','Multiply the sum of the two velocities by the common width.','Keep the negative sign.'),
       opts(i,'What does adding the two absolute rectangle areas estimate?','Total distance.|Final position.|Average acceleration.','Summing speed times width removes directional cancellation.','Compare speed with velocity.'));
   },
   advanced(i){
     const n=i+3;
     return specimen('Approximate the integral of v(t) = 2t m/s over [0, '+n+'] seconds using '+n+' left rectangles.',
       number('How much does the sum underestimate the integral?',n,'m','Each width-one tile misses a triangle of height two and area one.','Find the triangular gap per tile.'),
       number('If the tile count doubles, how large is the remaining underestimate?',n/2,'m','Each triangle has one quarter of the old area and there are twice as many.','Track both the width and height.'));
   }
 });
 lesson('42',{
   title:'The moving boundary',goal:'Relate a variable-upper-limit integral to its derivative and the difference of endpoint positions.',
   lines:['Start accumulating where the clock begins.','Move the upper boundary forward.','The new strip carries local velocity.','What controls the rate of accumulation?'],
   prediction:opts(1,'A(t) accumulates continuous velocity from second zero to t. What is A′(t)?','The velocity at t.|The starting velocity.|The total area so far.','The new strip divided by its time width approaches the endpoint velocity.','Think of a tiny addition to the upper limit.'),
   reason:opts(2,'Why does changing a fixed lower bound leave that derivative alone?','It changes A by a constant.|The lower value is always zero.|The upper bound changes too.','The integral over the difference between fixed starts is independent of t.','Differentiate the change in accumulated area.'),
   controls:[['Start in seconds',[0,1,2]],['Upper time in seconds',[2,3,4]]],
   trials:[probe('Integrate from zero to three.',0,1),probe('Move the start to one.',1,1),probe('Keep the start and advance to four.',1,2)],
   observe(a,b){
     const t=b+2,delta=position(t)-position(a),v=velocity(t);
     return result({a,t,delta,v},[['Starting position',position(a)+' m'],['Ending position',position(t)+' m'],['Integral A',fix(delta)+' m'],['Derivative at upper limit',fix(v)+' m/s']],
       'The fundamental theorem gives A(t) = s(t) − s(a) for continuous velocity v = s′ and fixed start a. Differentiating A recovers v(t), regardless of the fixed start.','Change only the lower endpoint and compare both the accumulated amount and its derivative.');
   },
   film:[[0,0],[0,1],[1,1],[2,2]],
   paint:({a,t,delta,v},s)=>{
     const p=grid(4,4,0,-4),u=s.intro?a+(t-a)*s.glide:t;
     return ['Integrate from '+a+' to '+t+' s',s.intro?'Follow the upper bound':'A = '+fix(delta)+' m · rate '+v+' m/s',
       p.chart+sweep(p,a,Math.min(2,u),Rose)+sweep(p,2,u,Cyan)+p.trace([[0,-4],[4,4]],White)+vline(p,u,velocity(u))+p.mark(u,velocity(u),Gold,'box')];
   },
   guide:[number('At second three, how quickly is the integral changing?',2,'m/s','v(3) = 2 × 3 − 4 = 2 m/s.','Read the upper-limit velocity.')],
   transfer(i){
     const n=i+3;
     return specimen('An accumulator records the integral of 2u + 1 litres per second from time 1 to time '+n+'.',
       number('How many litres accumulated?',n*n+n-2,'L','Evaluate u² + u at the upper time and subtract its value at one.','Use an antiderivative at both endpoints.'),
       number('How fast is the accumulation changing at the upper time?',2*n+1,'L/s','Evaluate the original rate at '+n+'.','Distinguish accumulated volume from instantaneous flow.'));
   },
   advanced(i){
     const n=i+2,k=i%3+2;
     return specimen('A(t) integrates u² from zero to '+k+'t. Evaluate its derivative at t = '+n+'.',
       number('Find A′ there.',k**3*n*n,'units/s','Evaluate u² at the moving boundary and multiply by the boundary speed.','Use the fundamental theorem and the chain rule together.'),
       opts(i,'Which factor would be lost by ignoring the moving boundary speed?','The derivative of the upper bound.|The lower limit.|The square of time.','The endpoint travels faster than the input clock.','Differentiate the upper limit.'));
   }
 });
 lesson('43',{
   title:'Change the clock',goal:'Substitute a new variable in a definite integral and transform both endpoints.',
   lines:['A nonlinear clock rescales the signal.','Watch the clock and its speed.','The integration variable changes with them.','Which bounds belong to the new clock?'],
   prediction:opts(0,'Use u = t² + 1 on 0 ≤ t ≤ 2. Which new bounds apply?','1 to 5.|0 to 2.|0 to 4.','Evaluate the new variable at each original endpoint.','Include the constant shift at both ends.'),
   reason:opts(1,'What replaces 2t dt in this substitution?','du.|u.|dt alone.','Differentiation gives du/dt = 2t.','Look for a factor matching the inner derivative.'),
   controls:[['Start t',[0,1,2]],['Finish t',[2,3,4]]],
   trials:[probe('Transform the interval one to two.',1,0),probe('Keep one and extend to three.',1,1),probe('Transform two to four.',2,2)],
   observe(a,b){
     const t=b+2,l=a*a+1,r=t*t+1,y=(r*r-l*l)/2;
     return result({a,t,l,r,y},[['Original bounds',a+' to '+t],['u bounds',l+' to '+r],['Transformed integrand','u du'],['Integral',y]],
       'For the integral of 2t(t² + 1) dt, choose u = t² + 1 and du = 2t dt. Integrating u gives u² / 2. Use u bounds in the new expression.','Change one original endpoint and see which transformed endpoint moves.');
   },
   film:[[0,0],[1,0],[1,1],[2,2]],
   paint:({a,t,l,r,y},s)=>['u = t² + 1',s.intro?'Map both endpoints':'Integral · '+y,
     panel(56,89,688,273)+txt(132,166,'t')+txt(132,302,'u')+
     link(308,172,308,260,s.glide)+link(572,172,572,260,s.glide,Gold)+
     chip(308,147,a)+chip(572,147,t,Gold)+chip(308,289,l)+chip(572,289,r,Gold)],
   guide:[number('For t from one to two, what is the transformed lower limit?',2,'u units','At t = 1 the new variable is 1² + 1 = 2.','Insert the old start into the substitution.')],
   transfer(i){
     const k=i+2,t=i%3+2;
     return specimen('Integrate 2x(x² + '+k+') from x = 0 to '+t+' with u = x² + '+k+'.',
       number('Find the new upper bound.',t*t+k,'u units','Square the upper x before adding the shift.','Substitute the original upper endpoint.'),
       number('Find the definite integral.',((t*t+k)**2-k*k)/2,'units','Subtract the endpoint values of u² / 2.','The lower u is the shift, not zero.'));
   },
   advanced(i){
     const k=i+3;
     return specimen('Integrate 2x('+k+' − x²) from zero to one. Let u = '+k+' − x².',
       number('What is the positive integral?',k-.5,'units','Here 2x dx = −du. Reversing the transformed limits absorbs that negative sign.','Integrate u from the smaller transformed value to the larger.'),
       opts(i,'What goes wrong if you reverse bounds and keep the minus?','The result incorrectly becomes negative.|Nothing changes.|The result becomes zero.','A bound reversal changes sign once. A second reversal of sign changes the intended answer.','Check that the original integrand is nonnegative.'));
   }
 });
 lesson('44',{
   title:'There and back',goal:'Find displacement and total distance for one trajectory, then compare its average velocity with the position secant.',
   lines:['Our rover follows the same track.','It changes direction partway through.','Signed areas can cancel each other.','Can the distance disappear as well?'],
   prediction:opts(0,'On a trip returning to its starting position after motion, which can vanish?','Displacement only.|Total distance only.|Both displacement and total distance.','Opposite motions cancel signed displacement. Actual path lengths add.','Distinguish ending position from length travelled.'),
   reason:opts(0,'Where should you split a signed velocity integral to find distance?','At each change of direction.|At each position zero only.|Only at equal time gaps.','Integrating speed means using the magnitude of velocity on every sign interval.','Find where velocity changes sign.'),
   controls:[['Start time in seconds',[0,1,2]],['Finish time in seconds',[3,4]]],
   trials:[probe('Compare zero through four seconds.',0,1),probe('Delay departure to second one.',1,1),probe('Start at the reversal.',2,1)],
   observe(a,b){
     const t=b+3,minus=position(a),plus=position(t),ds=plus-minus,distance=plus+minus,mean=ds/(t-a);
     return result({a,t,minus,plus,ds,distance,mean},[['Travel before reversal',minus+' m'],['Travel after reversal',plus+' m'],['Signed displacement',fix(ds)+' m'],['Distance',distance+' m'],['Position secant',fix(mean)+' m/s']],
       'Velocity is 2t − 4, so split at two seconds. The first integral is negative and the second positive. For distance add magnitudes. Divide displacement by duration for the position secant slope.','Compare the return trip with an interval wholly after the turn.');
   },
   film:[[0,1],[0,0],[1,1],[2,1]],
   paint:({a,t,ds,distance},s)=>{
     const p=grid(4,4,0,-4),u=a+(t-a)*s.glide;
     return ['Velocity (m/s) · '+a+' to '+t+' s',s.intro?'Opposite areas':'Net '+fix(ds)+' m · distance '+distance+' m',
       p.chart+sweep(p,a,2,Rose)+sweep(p,2,t,Cyan)+p.trace([[a,velocity(a)],[t,velocity(t)]],White)+
       p.trace([[a,-velocity(a)],[2,0]],Gold,5,'10 8')+p.mark(u,velocity(u),Gold,'box')];
   },
   guide:[number('How far does the rover actually travel from second zero through four?',8,'m','It moves four metres each way. The signed net change is zero.','Add magnitudes rather than signed contributions.')],
   transfer(i){
     const n=i+2;
     return specimen('Position is (t − '+n+')² metres from t = 0 to '+(2*n+1)+' seconds.',
       number('What is the signed displacement?',2*n+1,'m','Final position minus start is '+(n+1)**2+' − '+n*n+'.','Subtract endpoint positions.'),
       number('Find total distance.',n*n+(n+1)**2,'m','The minimum is zero at t = '+n+'. Add travel on either side.','Find the reversal and split there.'));
   },
   advanced(i){
     const k=i+3;
     return specimen('Velocity is '+k+'(t − 1)(t − 3) m/s from zero through four seconds. The primitive is '+k+'(t³/3 − 2t² + 3t).',
       number('How many interior sign changes occur?',2,'reversals','Each simple root reverses the sign.','Inspect the signs across the factored zeros.'),
       number('Find the distance, rounded to the nearest hundredth if needed.',4*k,'m','The primitive takes values 0, 4k/3, 0 and 4k/3 at the successive boundaries, with k = '+k+'. Add three absolute changes.','Evaluate at both roots as well as endpoints.',.005));
   }
 });

 // 05 • Approximation
 lesson('51',{
   title:'The echo series',goal:'Decide when an infinite geometric sum exists by inspecting ratios, terms and partial sums.',
   lines:['One pulse triggers an echo train.','Each echo scales the previous one.','Some echoes alternate their signs.','Will the running total ever settle?'],
   prediction:opts(1,'Starting at one, each term is −1 times the previous one. Do the partial sums converge?','No, they alternate between two values.|Yes, they become zero.|Yes, the terms stay bounded.','The totals keep returning to one and zero, so there is no single limit.','Write the first four partial sums.'),
   reason:opts(1,'When does a geometric series starting at one converge?','When the ratio has magnitude below one.|When the ratio is negative.|Whenever its partial sums are bounded.','The remaining factor r to a growing power must tend to zero.','Check both positive and negative ratios.'),
   controls:[['Ratio',[.5,-.5,1,-1]],['Number of terms',[1,2,4,8]]],
   trials:[probe('Use eight terms with ratio one half.',0,3),probe('Negate the ratio.',1,3),probe('Try ratio negative one.',3,3)],
   observe(a,b){
     const r=[.5,-.5,1,-1][a],n=2**b,terms=seq(n,j=>r**j),sum=terms.reduce((s,x)=>s+x,0),limit=Math.abs(r)<1?1/(1-r):null;
     return result({r,n,terms,sum,limit},[['Last term',fix(terms[n-1])],['Partial sum',fix(sum)],['Infinite sum',limit===null?'Diverges':fix(limit)]],
       'Beginning at one, n terms sum to (1 − rⁿ)/(1 − r) when r ≠ 1. At r = 1 they sum to n. The infinite sum 1/(1 − r) requires |r| < 1. A finite display alone is not proof.','Change the sign and magnitude separately. Look beyond the last displayed total.');
   },
   film:[[0,0],[0,2],[1,3],[3,3]],
   paint:({r,n,terms,sum},s)=>['Ratio '+fix(r)+' · '+n+' terms',s.intro?'Each bar is one term':'Partial sum '+fix(sum),
     panel(52,85,696,274)+line(83,220,717,220,White,3)+
     terms.map((x,j)=>rect(94+j*79,220-110*Math.max(x,0),52,Math.abs(110*x),x>0?Cyan:Rose,3)+dot(120+j*79,220-110*x,5,White)).join('')+
     diamond(120+Math.max(1,n-1)*79*s.glide,345,10,Gold)],
   guide:[number('What is the infinite sum with ratio one half and first term one?',2,'units','1/(1 − 1/2) = 2.','Check convergence before applying the formula.')],
   transfer(i){
     const n=i+2,negative=i%2;
     return specimen('The first term is '+3*n+'. Each term is multiplied by '+(negative?'−1/2':'1/2')+'.',
       number('What does the infinite sum approach?',negative?2*n:6*n,'units','Divide the first term by one minus the signed ratio.','Keep the sign inside the denominator.'),
       opts(i,'Why may the infinite-sum formula be used?','The ratio is strictly between minus one and one.|Every same-sign series converges.|Any positive first term guarantees convergence.','The geometric tail shrinks in magnitude.','Check the absolute ratio.'));
   },
   advanced(i){
     const n=i+3;
     return specimen('An infinite stream has term '+n+' / k for k = 1, 2, 3, … . Compare blocks from k = 2^m + 1 through 2^(m + 1).',
       number('Using the last term as a lower bound for every term in one block, what lower bound follows for the block sum?',n/2,'units','Multiply the last term by 2^m terms. All powers of two cancel except a factor of two below.','How many terms are in the block?'),
       opts(i,'Does the series converge?','No, infinitely many blocks each add a fixed positive amount.|Yes, the terms approach zero.|Yes, successive terms decrease.','A vanishing term is necessary but insufficient. The partial sums are unbounded.','Add the block bounds.'));
   }
 });
 const expPoly=(x,n)=>seq(n+1,k=>x**k/fact(k)).reduce((a,b)=>a+b,0);
 lesson('52',{
   title:'Match the derivatives',goal:'Construct a Taylor polynomial from derivatives at the center and evaluate it locally.',
   lines:['Our exact curve grows exponentially.','Start with its value at zero.','Match its slope, then its bending.','How far can this approximation travel?'],
   prediction:opts(0,'At zero the exponential has value one and derivative one. What is its linear Taylor model?','1 + x.|x.|1 + x².','The constant matches the value and the linear coefficient matches the slope.','Start with the tangent at zero.'),
   reason:opts(2,'Why is the x² coefficient half the second derivative at zero?','Differentiating x² twice gives two.|Every coefficient is halved.|The derivative changes sign.','The factorial denominator compensates for repeated differentiation.','Differentiate c times x squared twice.'),
   controls:[['Degree',[0,1,2,3]],['Evaluate at x',[-1,-.5,.5,1]]],
   trials:[probe('Use the tangent at one.',1,3),probe('Add the quadratic term.',2,3),probe('Keep degree two and move to one half.',2,2)],
   observe(a,b){
     const x=[-1,-.5,.5,1][b],exact=Math.exp(x),p=expPoly(x,a);
     return result({n:a,x,p,exact},[['Polynomial',['1','1 + x','1 + x + x²/2','1 + x + x²/2 + x³/6'][a]],['Approximation',fix(p)],['Exponential',fix(exact)],['Absolute error',fix(Math.abs(exact-p))]],
       'At zero every derivative of the exponential equals one. Its degree n Maclaurin polynomial sums xᵏ/k! for k from zero to n. A numerical error at one input does not guarantee a whole interval.','Change degree at fixed x. Then move closer to the expansion center.');
   },
   film:[[0,0],[0,1],[1,2],[2,3]],
   paint:({n,x,p},s)=>{
     const g=grid(1,3,-1),t=s.intro?x*(.25+.75*s.glide):x;
     return ['Exponential · degree '+n,s.intro?'Compare the two curves':'x = '+fix(x)+' · polynomial '+fix(p),
       g.chart+plot(g,Math.exp,-1,1)+plot(g,u=>expPoly(u,n),-1,1,Gold,5,'12 9')+vline(g,t,Math.exp(t),White)+g.mark(t,expPoly(t,n),Gold,'box')];
   },
   guide:[number('What is the degree two estimate of exp(1)?',2.5,'units','1 + 1 + 1/2 = 2.5.','Include the constant term.')],
   transfer(i){
     const n=i+2,k=i%4+2;
     return specimen('At zero a smooth function has value '+n+', slope '+k+' and second derivative '+(2*n)+'.',
       number('Evaluate its quadratic Taylor polynomial at x = 2.',5*n+2*k,'units','The quadratic coefficient is half the second derivative. Evaluate each term at two.','First form f(0) + f′(0)x + f″(0)x²/2.'),
       opts(i,'Does the available information bound the error at x = 2?','No, higher derivatives are uncontrolled.|Yes, matching three values guarantees exactness.|Yes, the first derivative alone bounds it everywhere.','An arbitrary cubic added at zero preserves all three supplied values.','Try a large cubic perturbation.'));
   },
   advanced(i){
     const n=i+2,k=i%3+2;
     return specimen('At x = '+n+' a curve has value '+n+', derivative '+k+' and second derivative 6. Use a quadratic Taylor model centered there.',
       number('Estimate the value at x = '+(n+2)+'.',n+2*k+12,'units','The increment is two and the quadratic coefficient is three.','Use powers of the displacement from the center.'),
       number('What slope does this model predict at that same input?',k+12,'units','Differentiate the polynomial with respect to x before substituting.','The derivative of the quadratic contribution is six times the increment.'));
   }
 });
 const trigPoly=(x,n,sine)=>seq(Math.floor((n-(sine?1:0))/2)+1,j=>{
   const k=2*j+(sine?1:0);return (-1)**j*x**k/fact(k);
 }).reduce((a,b)=>a+b,0);
 function magnitudes(actual,bound,tol,s){
   const max=Math.max(bound,tol)*1.2,X=q=>210+470*q/max;
   return panel(42,81,716,281)+many(3,j=>{
     const v=[actual,bound,tol][j],y=145+j*78,col=[Cyan,Gold,White][j];
     return txt(128,y+10,['Error','Bound','Limit'][j],col,31)+line(210,y,680,y,'#294461',20)+
       line(210,y,X(v),y,col,15)+diamond(X(v),y,13,col);
   })+(s.intro?line(210+470*s.glide,102,210+470*s.glide,344,Gray,3,'8 8'):'');
 }
 lesson('53',{
   title:'The error certificate',goal:'Use the first omitted term to bound the remainder of a decreasing alternating series.',
   lines:['An angle sensor approximates the sine.','Its correction terms alternate in sign.','Check that each correction gets smaller.','What error can the next term guarantee?'],
   prediction:opts(0,'A decreasing alternating series tends to a sum and its term magnitudes tend to zero. What bounds the absolute truncation error?','The first omitted magnitude.|The first term of the whole series must equal the error.|Always zero.','The alternating remainder cannot exceed the first omitted term in magnitude.','Look one term beyond the retained polynomial.'),
   reason:opts(1,'If a valid upper bound exceeds the tolerance, what follows?','That bound alone cannot certify success.|The actual error definitely exceeds the tolerance.|The approximation is exact.','An upper bound need not be achieved. A tighter argument may still succeed.','Distinguish an inequality from equality.'),
   controls:[['Sine degree',[1,3,5]],['Angle in radians',[.5,1,1.5]]],
   trials:[probe('Use the cubic at one radian.',1,1),probe('Increase the angle to one and a half.',1,2),probe('Add the fifth-power term.',2,2)],
   observe(a,b){
     const n=1+2*a,x=.5*(b+1),p=trigPoly(x,n,true),bound=x**(n+2)/fact(n+2),error=Math.abs(p-Math.sin(x)),tol=.01;
     return result({n,x,bound,error,tol},[['Approximation',fix(p)],['Actual error',fix(error)],['First omitted bound',fix(bound)],['Certifies 0.01?',bound<=tol?'Yes':'No']],
       'The sine terms alternate for positive x. At these angles each next magnitude is at most 1.5²/(2 × 3) times the previous one, then smaller still. The tail tends to zero. Test the bound before rounding.','Compare the measured error, guaranteed upper bound and tolerance on the same linear scale.');
   },
   film:[[0,0],[0,2],[1,1],[2,2]],
   paint:({n,x,bound,error,tol},s)=>['Sine · degree '+n+' · '+x+' rad',s.intro?'Compare relative lengths':'Bound '+fix(bound)+' · limit 0.01',magnitudes(error,bound,tol,s)],
   guide:[number('For a cubic sine estimate, what is the exponent in the first omitted term?',5,'power','Only odd powers appear, so the next term after degree three has power five.','Inspect the next nonzero term.')],
   transfer(i){
     const n=i+3;
     return specimen('The magnitudes of the terms in an alternating series decrease to zero. The next omitted magnitude is '+n+' thousandths. The permitted error is '+(n-1-i%3)+' thousandths.',
       number('How much larger is the bound than the tolerance?',1+i%3,'thousandths','Subtract the tolerance from the bound.','Keep both in thousandths.'),
       opts(i,'Can this bound certify the target?','No, although the actual error might still pass.|Yes, every alternating series passes.|No, so the actual error must fail.','A bound above the target is inconclusive about the actual error.','An upper bound is not a lower bound.'));
   },
   advanced(i){
     const n=i+4;
     return specimen('A quadratic Taylor approximation has |f‴| ≤ '+6*n+' throughout the interval. The maximum distance from the center is one half.',
       number('What absolute error bound follows from Taylor’s theorem?',n/8,'units','Use M times distance cubed divided by 3!.','The derivative order is one more than the degree.'),
       opts(i,'What if the distance doubles with the same bound on the third derivative?','The error bound scales by eight.|The actual error must double.|The bound is unchanged.','The bound depends on the cube of distance.','Track the exponent on the displacement.'));
   }
 });
 lesson('54',{
   title:'The smallest safe code',goal:'Choose the least available degree certified to meet an absolute error tolerance.',
   lines:['The processor has limited space.','A longer polynomial costs more operations.','Every estimate needs a certified tolerance.','Which shorter code can we defend?'],
   prediction:opts(0,'Can an accurate sample at zero certify every angle up to one radian?','No, check a bound over the interval.|Yes, the center is enough.|Yes, if the first term is one.','A pointwise success need not control the rest of the interval.','Ask where the error could grow largest.'),
   reason:opts(2,'When can a smaller polynomial be accepted under a stated bound?','When that bound is within the tolerance.|When its graph looks smooth.|Only if its error is zero.','A certified bound no larger than the tolerance suffices.','Compare the guarantee directly with the requirement.'),
   controls:[['Cosine degree',[0,2,4,6]],['Required absolute error',[.1,.01,.001,.0001]]],
   trials:[probe('Try degree two for 0.01.',1,1),probe('Keep 0.01 and try degree four.',2,1),probe('Tighten the target to 0.001.',2,2)],
   observe(a,b){
     const n=2*a,tol=[.1,.01,.001,.0001][b],bound=1/fact(n+2),p=trigPoly(1,n,false),error=Math.abs(p-Math.cos(1));
     return result({n,tol,bound,error},[['At one radian',fix(p)],['Endpoint error',fix(error)],['Uniform bound',fix(bound)],['Certified?',bound<=tol?'Yes':'No']],
       'For 0 ≤ x ≤ 1 radian the alternating cosine terms decrease to zero. After even degree n, the next absolute term is at most 1/(n + 2)!. This covers the entire interval. Values display up to six decimals.','Find the lowest listed degree whose uniform bound passes. Check the next lower degree too.');
   },
   film:[[0,1],[1,1],[2,2],[3,3]],
   paint:({n,tol,error,bound},s)=>['Cosine · degree '+n+' · 0 to 1 rad',s.intro?'Choose a tolerance':'Bound '+fix(bound)+' · limit '+tol,magnitudes(error,bound,tol,s)],
   guide:[number('Which smallest listed degree certifies tolerance 0.01?',4,'degree','Degree two gives 1/24, above the limit. Degree four gives 1/720, below it.','Check degrees in increasing order.')],
   transfer(i){
     const n=i+2,tight=i%2,tol=tight?n:10*n;
     return specimen('Candidate degrees 1, 3 and 5 have guaranteed error bounds '+(40*n)+', '+(4*n)+' and '+n+' micro-units respectively. Require at most '+tol+' micro-units.',
       number('Find the smallest certified degree.',tight?5:3,'degree','Compare each bound to the inclusive tolerance, starting with the shortest code.','A guarantee equal to the limit qualifies.'),
       opts(i,'What can be said about the next shorter candidate?','It lacks certification under these bounds.|It must fail on every input.|It is automatically as accurate.','A larger bound does not prove failure.','Distinguish certification from actual accuracy.'));
   },
   advanced(i){
     const n=i+3;
     const spare=[5,7,2][i%3]*n,degree=[4,2,6][i%3]; return specimen('An instrument permits total absolute error '+(3*n+spare)+' micro-units. Sensor uncertainty is bounded by '+(3*n)+'. Approximation bounds for degrees 2, 4 and 6 are '+(7*n)+', '+(5*n)+' and '+n+' micro-units.',
       number('How much of the tolerance remains for approximation in the worst case?',spare,'micro-units','Absolute errors can reinforce, so reserve the full sensor allowance.','Use the triangle inequality.'),
       number('Which smallest degree can you guarantee?',degree,'degree','With errors of the same sign, '+degree+' is the first degree within the available budget.','Compare each combined bound with the total budget.'));
   }
 });

 // 06 • Many variables
 function arrow(x,y,u,v,col,sw=6){
   const d=Math.hypot(u-x,v-y)||1,a=(u-x)/d,b=(v-y)/d;
   return line(x,y,u-10*a,v-10*b,col,sw)+poly([[u,v],[u-22*a+10*b,v-22*b-10*a],[u-22*a-10*b,v-22*b+10*a]],col);
 }
 const directions=[[1,0],[0,1],[.6,.8],[-.6,-.8]];
 const names=['East','North','(3/5, 4/5)','(−3/5, −4/5)'];
 lesson('61',{
   title:'Walk the contours',goal:'Project the gradient onto a unit direction and distinguish the largest increase from a level walk.',
   lines:['A field probe can travel any direction.','Contour lines connect equal readings.','A short step crosses several contours.','Which direction increases the reading fastest?'],
   prediction:opts(2,'For f(x,y) = 3x + 4y, which vector is the gradient?','(3, 4).|(4, 3).|(3x, 4y).','Take the partial derivatives in x then y order.','Hold one coordinate fixed for each derivative.'),
   reason:opts(2,'Why use a unit direction for a rate per metre?','To remove the effect of step length.|To make every rate positive.|To force equal changes in both coordinates.','The directional derivative is the dot product with a unit direction.','Compare the same heading at two walking speeds.'),
   controls:[['Direction',[...names,'Along a contour']],['Field scale',[1,2,3]]],
   trials:[probe('Walk along a contour at scale one.',4,0),probe('Choose the rising diagonal.',2,0),probe('Keep that heading and double the scale.',2,1)],
   observe(a,b){
     const [u,v]=directions[a]||[-.8,.6],k=b+1,rate=k*(3*u+4*v);
     return result({a,u,v,k,rate},[['Gradient','('+3*k+', '+4*k+')'],['Unit heading','('+fix(u)+', '+fix(v)+')'],['Change per metre',fix(rate)+' units/m'],['Largest rise per metre',5*k+' units/m']],
       'For the field k(3x + 4y), the gradient is perpendicular to the contours. Its dot product with a unit vector is the directional rate. Aligning with the nonzero gradient attains its magnitude.','Compare both directions on one diagonal with movement along a contour.');
   },
   film:[[0,0],[4,0],[1,1],[2,0]],
   paint:({a,u,v,k,rate},s)=>{
     const span=s.intro?60+68*s.glide:128;
     return ['Field '+k+'(3x + 4y)',s.intro?'Contour direction vs rise':'Rate '+fix(rate)+' units/m',
       panel(74,83,652,278)+many(2*k+3,j=>{
         const dy=(j-k-1)*120/(k+1);
         const lo=Math.max(-267,(-125-dy)/.75),hi=Math.min(267,(125-dy)/.75);
         return line(400+lo,222+dy+.75*lo,400+hi,222+dy+.75*hi,Gray,3);
       })+arrow(400,222,400+span*u,222-span*v,a===4?Gold:Cyan,8)+dot(400,222,10,White)];
   },
   guide:[number('At scale one, what is the greatest possible increase per metre?',5,'units/m','The gradient magnitude is √(9 + 16) = 5.','Use the length of the gradient.')],
   transfer(i){
     const k=i+2;
     return specimen('At a site the gradient is ('+3*k+', '+4*k+'). Walk in the unit direction (4/5, −3/5).',
       number('What is the directional rate?',0,'units/m','The two dot product contributions cancel.','Multiply matching components and add.'),
       number('What is the maximum rate over all unit headings?',5*k,'units/m','The magnitude scales the 3–4–5 triangle by '+k+'.','Find the gradient length.'));
   },
   advanced(i){
     const n=i+3;
     return specimen('At one point the gradient is ('+n+', '+(2*n)+'). A robot moves with velocity (3, 4) m/s.',
       number('Find the rate of change per second.',11*n,'units/s','Use the velocity itself for a time rate.','Apply the multivariable chain rule.'),
       number('Find the rate of change per metre in that heading.',11*n/5,'units/m','Divide the time rate by speed five.','Normalize the velocity for a directional derivative.'));
   }
 });
 lesson('62',{
   title:'The circular patrol',goal:'Use a radius constraint and a gradient argument to locate and verify both extreme values.',
   lines:['A probe follows a circular rail.','Its reading increases toward the northeast.','The rail blocks motion straight ahead.','Where does a contour touch the rail?'],
   prediction:opts(1,'Can a maximum of 3x + 4y on a circle occur where the gradient is nonzero?','Yes, motion is constrained.|No, every gradient must vanish.|Only if the radius is zero.','Along the circle only tangent motion is available. The gradient can point normal to the rail.','Which directions can the probe actually take?'),
   reason:opts(2,'On a smooth circle of positive radius, what holds at a constrained extremum?','The objective gradient is parallel to the normal.|The tangent must point uphill.|The objective value must vanish.','The derivative along the tangent is zero, so the gradient is orthogonal to that tangent.','Compare the gradient with the tangent.'),
   controls:[['Rail radius in metres',[2,3,5]],['Heading from center',[...names,'(4/5, 3/5)']]],
   trials:[probe('Use radius five, heading north.',2,1),probe('Move to direction (3/5, 4/5).',2,2),probe('Move to the opposite direction.',2,3)],
   observe(a,b){
     const r=[2,3,5][a],[u,v]=directions[b]||[.8,.6],x=r*u,y=r*v,value=3*x+4*y,tangent=-3*v+4*u;
     return result({r,u,v,x,y,value,tangent},[['Rail point','('+fix(x)+', '+fix(y)+') m'],['Score 3x + 4y',fix(value)],['Tangent rate',fix(tangent)+' points/m'],['Radius squared',r*r+' m²']],
       'On x² + y² = r² with r > 0 the unit tangent is (−v, u) for heading (u, v). A zero tangent rate gives candidates of both kinds. The dot product bound −5r ≤ 3x + 4y ≤ 5r proves which are global.','Find a high and a low point with zero tangent rate, then check the dot product bound.');
   },
   film:[[2,0],[2,1],[0,4],[1,2]],
   paint:({r,u,v,value},s)=>{
     const radius=r*26,angle=Math.atan2(v,u)+(s.intro ? .63*(1-s.glide) : 0),a=Math.cos(angle),b=Math.sin(angle),x=400+radius*a,y=223-radius*b;
     return ['Circle · radius '+r+' m',s.intro?'Trace the tangent':'Score '+fix(value),panel(72,77,656,291)+
       dot(400,223,radius,'#143e51','#468a9f',12)+dot(400,223,radius,'none',Cyan,3)+line(400,223,x,y,White,3,'7 7')+
       line(x-73*b,y-73*a,x+73*b,y+73*a,Gold,6)+dot(400,223,7,White)+beacon(x,y,Gold)];
   },
   guide:[number('At radius five, what is the greatest possible score?',25,'points','The point (3,4) gives 25, equal to the upper bound.','Use the radius times the gradient magnitude.')],
   transfer(i){
     const r=i+2;
     return specimen('Maximize 4x + 3y on the circle x² + y² = '+r*r+'.',
       number('Find the global maximum.',5*r,'units','A radius aligned with (4,3) attains the dot product upper bound.','Multiply the two vector lengths.'),
       opts(i,'What happens at the antipodal point?','It attains the global minimum.|It gives the same maximum.|It must have a nonzero tangent rate.','Reversing the radius negates the score while preserving the constraint.','Replace both coordinates by their negatives.'));
   },
   advanced(i){
     const n=i+3;
     return specimen('Maximize 3x + 4y subject to (x − '+n+')² + y² = 25.',
       number('Find the maximum value.',3*n+25,'score','The center contributes '+3*n+' and the aligned radius contributes 25.','Translate to a circle centered at the origin.'),
       number('What is the x coordinate of the maximizing point?',n+3,'m','Add the aligned displacement (3,4) to the center.','Normalize the gradient, then multiply by radius five.'));
   }
 });
 lesson('63',{
   title:'Through the sail',goal:'Integrate normal flow across a surface and distinguish oriented flux from an unsigned scalar integral.',
   lines:['A flat sail catches vertical flow.','Its surface has two possible orientations.','Only flow through the sail contributes.','What happens when the normal flips?'],
   prediction:opts(2,'A vertical flow crosses a horizontal patch. What happens to its signed flux when the chosen unit normal reverses?','The sign reverses.|The magnitude doubles.|The flow stops.','The dot product with the normal switches sign.','Change the normal while leaving the field fixed.'),
   reason:opts(2,'Why does a purely horizontal flow give zero flux here?','It is tangent to the horizontal patch.|Its speed must be zero.|The area is zero.','The normal component vanishes despite nonzero speed.','Project the flow onto the vertical axis.'),
   controls:[['Width in metres',[1,2,3]],['Flow and normal',['Upflow, normal up','Upflow, normal down','Side flow, normal up']]],
   trials:[probe('Use width two and upflow, normal up.',1,0),probe('Reverse the normal.',1,1),probe('Switch to side flow.',1,2)],
   observe(a,b){
     const w=a+1,size=2*w,avg=2+w/2,flux=[1,-1,0][b]*avg*size;
     return result({w,b,size,avg,flux},[['Surface area',size+' m²'],['Mean speed',avg+' m/s'],['Mean signed normal speed',fix(flux/size)+' m/s'],['Oriented flux',fix(flux)+' m³/s']],
       'The rectangle spans 0 ≤ x ≤ width and 0 ≤ y ≤ 2 metres. The speed 1 + x + y is affine in the stated units, so its area average equals the center value. Integrate the component along the chosen unit normal, with sign.','Hold the area fixed while changing orientation. Then compare a flow parallel to the patch.');
   },
   film:[[0,0],[1,1],[2,2],[2,1]],
   paint:({w,b,flux},s)=>{
     const A=200-36*w+80,B=A+108*w,Y=304,z=s.intro?52+38*s.glide:78;
     return ['Surface · '+w+' m × 2 m',s.intro?'White arrow · normal':'Flux '+fix(flux)+' m³/s',
       poly([[A,Y],[B,Y],[B+94,Y-76],[A+94,Y-76]],'#1a625e',Cyan,4)+
       many(w+1,i=>line(A+108*i,Y,A+94+108*i,Y-76,Gray,2))+line(A+47,Y-38,B+47,Y-38,Gray,2)+
       many(w,i=>{const x=A+94+108*i;return arrow(x,Y-38,x+(b===2?z:0),Y-38-(b===2?0:z+i*15),Gold);})+
       arrow(111,231,111,b===1?329:133,White,8)+dot(111,231,8,Cyan)];
   },
   guide:[number('For width two and upward flow with upward normal, find the flux.',12,'m³/s','The mean speed is three over four square metres.','Multiply area by the average normal component.')],
   transfer(i){
     const w=i+2;
     return specimen('A horizontal rectangle spans 0 ≤ x ≤ '+w+' and 0 ≤ y ≤ 2 m. Upward speed is 2 + x m/s.',
       number('Find upward flux using the upward unit normal.',w*(4+w),'m³/s','Area is '+2*w+' and the mean upward component is '+(2+w/2)+'.','Average the linear speed over x, then multiply by area.'),
       opts(i,'What if you add a horizontal wind?','Flux through this patch stays unchanged.|Flux must increase.|Flux must reverse.','A tangential component is perpendicular to the normal.','Project onto the normal.'));
   },
   advanced(i){
     const n=i+2;
     return specimen('On the patch 0 ≤ x ≤ 2, 0 ≤ y ≤ '+n+' metres, signed upward speed is x − 1 m/s. Use the upward normal.',
       number('What is the signed net flux?',0,'m³/s','The left and right halves contribute equal and opposite amounts.','Split at x = 1.'),
       number('What is the integral of the absolute normal speed?',n,'m³/s','Each half has mean magnitude one half and area '+n+'. Add the magnitudes.','Count both directions positively for this second integral.'));
   }
 });
 lesson('64',{
   title:'The sampling traverse',goal:'Estimate mass from an areal density field and defend a direction for the greatest local increase.',
   lines:['A survey team maps dust density.','Each reading represents a small tile.','We also need a sampling direction.','Where will density rise most rapidly?'],
   prediction:opts(2,'Density is measured in kilograms per square metre. What does summing density times each tile area estimate?','Total mass.|Density at the center only.|Length of a contour.','Kilograms per square metre times square metres gives kilograms.','Follow the units through the sum.'),
   reason:opts(1,'Which local quantity points toward the steepest rise for a nonzero gradient?','The gradient.|The area of a tile.|The integrated mass.','A directional rate is largest when its unit heading aligns with the gradient.','Distinguish a local slope from a global total.'),
   controls:[['Sample in each tile',['Lower left','Midpoint','Upper right']],['Travel direction',names]],
   trials:[probe('Use midpoints and head north.',1,1),probe('Keep midpoints and align with (3/5, 4/5).',1,2),probe('Use upper corners without changing direction.',2,2)],
   observe(a,b){
     const points=seq(4,j=>[j%2+a/2,Math.floor(j/2)/2+a/4]),densities=points.map(([x,y])=>2+3*x+4*y);
     const mass=densities.reduce((s,d)=>s+.5*d,0),[u,v]=directions[b],rate=3*u+4*v;
     return result({a,b,points,densities,mass,u,v,rate},[['Tile area','0.5 m²'],['Samples',densities.join(', ')+' kg/m²'],['Mass estimate',mass+' kg'],['Directional rate',fix(rate)+' kg/m³']],
       'The two by one metre region has density ρ = 2 + 3x + 4y in kg/m². Each midpoint gives its tile average exactly for this affine field. The gradient (3,4) gives local density change per metre, independent of the mass sum.','Compare lower and upper sums with the midpoint estimate. Then change heading while preserving the samples.');
   },
   film:[[0,0],[1,0],[1,1],[2,2]],
   paint:({a,points,mass,u,v,rate},s)=>{
     const len=s.intro?38+50*s.glide:86;
     return ['Density · 2 + 3x + 4y',s.intro?'Four equal areas':'Mass '+mass+' kg · rate '+fix(rate)+' kg/m³',
       panel(41,86,718,273)+many(4,j=>rect(82+215*(j%2),225-108*Math.floor(j/2),215,108,['#193557','#226479','#20596a','#299283'][j],0,Gray))+
       points.map(([x,y])=>diamond(82+215*x,333-216*y,13,Gold)).join('')+
       dot(633,223,96,'#122339',Gray)+line(549,223,717,223,Gray,2)+line(633,139,633,307,Gray,2)+arrow(633,223,633+len*u,223-len*v,Cyan,7)+dot(633,223,8,White)];
   },
   guide:[number('What total mass does the midpoint rule give on the two by one region?',14,'kg','The mean density is seven kilograms per square metre. Multiply by two square metres.','Weight each midpoint by half a square metre.')],
   transfer(i){
     const w=i+2,k=2+i%4;
     return specimen('Over 0 ≤ x ≤ '+w+' and 0 ≤ y ≤ 2 m, density is '+k+' + 4x + 3y kg/m².',
       number('Find the total mass from the affine midpoint rule.',2*w*(k+2*w+3),'kg','Multiply the center density by area '+2*w+' m².','Use half the width and half the height as coordinates.'),
       opts(i,'Which unit heading maximizes the local rise?','(4/5, 3/5).|(3/5, 4/5).|(−4/5, −3/5).','Normalize the gradient (4,3).','Use both partial derivatives in their original order.'));
   },
   advanced(i){
     const b=i+2;
     return specimen('A different field has density '+b+' + x² + 2y kg/m² on the two by one metre rectangle starting at the origin. Compare a single midpoint with the exact integral.',
       number('What mass does one midpoint estimate?',2*(b+2),'kg','At (1, 0.5) the density is '+(b+2)+'. The area is two.','Multiply the center reading by area.'),
       opts(i,'What does an exact check show?','The midpoint underestimates, and the gradient varies with x.|The midpoint is exact, and the gradient is fixed.|The midpoint overestimates, and only y matters.','Integrating x² gives 8/3 instead of 2. The gradient (2x, 2) changes with x.','Inspect the curved contribution and both partial derivatives.'));
   }
 });
})(typeof window==='undefined'?globalThis:window);
