/* Differential Equations • Observatory instruments. Each mission is a deterministic
   transform of its indexed controls and playback clock. No remote data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const round=x=>Number.isSafeInteger(x)&&x>=0?x%100003:0;
 const fix=n=>String(+n.toFixed(4)).replace('-','−');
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
   const id='diffeq'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="650" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#174260"/><stop offset=".62" stop-color="#142537"/><stop offset="1" stop-color="#050914"/></radialGradient>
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
 const opts=(seed,ask,list,why,clue)=>pick(seed,ask,...list.split('|'),why,clue);
 function lesson(tag,m){
   const id='U01-P08-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Differential Equations',experiment,draw,
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i))};
 }

 function arrow(x,y,u,v,col=Cyan,width=5){
   const length=Math.hypot(u-x,v-y);
   if(length<1)return dot(x,y,4,col);
   const a=(u-x)/length,b=(v-y)/length,h=Math.min(14,.38*length);
   return line(x,y,u-a*h*.6,v-b*h*.6,col,width)+poly([[u,v],[u-h*a+.55*h*b,v-h*b-.55*h*a],[u-h*a-.55*h*b,v-h*b+.55*h*a]],col);
 }
 function slopeField(p,rate,levels,cols=8){
   return many(levels.length,i=>many(cols,j=>{
     const y=levels[i],x=135+j*520/(cols-1),cy=p.Y(y),m=rate(y)*(p.Y(1)-p.Y(0))/(p.X(1)-p.X(0)),w=16/Math.hypot(1,m);
     return line(x-w,cy-m*w,x+w,cy+m*w,m===0?Gold:'#7c9db5',4);
   }));
 }
 const track=(p,fn,from,to,s,col=Cyan,shape='dot')=>{
   const t=s.intro?from+(to-from)*s.glide:to;
   return plot(p,fn,from,to,col,5,shape==='box'?'14 9':'')+p.mark(from,fn(from),col,shape)+p.mark(t,fn(t),col,shape);
 };
 // 01 • States
 lesson('11',{
   title:'The leaking reservoir',goal:'Read a rate law as a signed change per unit time at the current state.',
   lines:['A pump feeds a leaking reservoir.','Outflow depends on the water level.','Compare both flows at one instant.','Which way will the level move?'],
   prediction:opts(2,'At four litres, outflow is two litres per minute and inflow is one. What is the immediate trend?','Falling.|Rising.|Steady.','One enters while two leave, for a net loss of one litre per minute.','Compare the two flows using the same units.'),
   reason:opts(1,'What does the derivative of stored volume measure?','Net change per time.|Current volume.|Total volume ever pumped.','A derivative describes a local rate.','Check whether the unit contains per minute.'),
   controls:[['Stored volume in litres',[2,4,6,8]],['Inflow in litres per minute',[1,2,3]]],
   trials:[probe('Observe four litres with inflow one.',1,0),probe('Keep four and set inflow two.',1,1),probe('Increase inflow to three.',1,2)],
   observe(a,b){
     const q=2+2*a,input=b+1,output=q/2,net=input-output;
     return result({q,input,output,net},[['Stored',q+' L'],['Inflow',input+' L/min'],['Outflow',output+' L/min'],['Net rate',fix(net)+' L/min']],
       'The model is Q′ = I − 0.5Q with time in minutes and a leak coefficient of 0.5 per minute. The level changes the outflow, so the present rate need not persist.','Keep the stored volume fixed and compare the signs of the instantaneous rates.');
   },
   film:[[0,0],[2,0],[1,1],[3,2]],
   paint:({q,input,output,net},s)=>{
     const z=348-28*q;
     return ['Water · '+q+' litres',s.intro?'Compare the flows':'Net '+fix(net)+' L/min',
       panel(233,92,334,265)+rect(243,z,314,348-z,'#176f85',7)+line(245,z,555,z,Cyan,5)+
       many(8,i=>line(487+i%2*30,320-i*28,551,320-i*28,White,3))+
       arrow(77,158,227,158,Cyan,4*input)+arrow(568,308,725,308,Gold,4*output)+
       dot(82+110*s.glide,158,8,White)+dot(586+104*s.glide,308,8,White)+txt(144,120,input+' in',Cyan)+txt(647,269,output+' out',Gold)];
   },
   guide:[number('With four litres stored, which inflow keeps the level steady?',2,'L/min','Outflow is half the volume per minute. Balance both flows.','Set the net rate to zero.')],
   transfer(i){
     const n=i+3,k=i%3+2;
     return specimen('A second tank follows V′ = '+(n+k)+' − V/4 litres per minute. It currently holds '+4*n+' litres.',
       number('How quickly does the volume rise now?',k,'L/min','Subtract one fourth of the stored volume from the incoming flow.','Use the current state, not the future level.'),
       opts(i,'Does the same rise persist as the tank fills?','No, outflow increases.|Yes, inflow alone sets the rise.|Yes, outflow stays fixed.','The loss term grows with stored volume.','Recalculate the loss at a larger volume.'));
   },
   advanced(i){
     const n=i+4,b=i%4+1;
     return specimen('A tank obeys V′ = I − kV with fixed I and k. At 2 L the net rate is '+n+' L/min. At 4 L it is '+(n-2*b)+' L/min.',
       number('Infer k.',b,'per minute','The rate drops by '+2*b+' when volume increases by two litres. Divide that drop by two.','Subtract the two observations.'),
       number('Infer the constant inflow.',n+2*b,'L/min','Add the current loss to the first net rate.','Rearrange the rate equation.'));
   }
 });
 lesson('12',{
   title:'The missing start',goal:'Use an initial value to identify one trajectory among solutions with a common derivative.',
   lines:['Two carts share a velocity schedule.','Their starting positions were different.','Advance both clocks by equal amounts.','Which detail fixes the entire path?'],
   prediction:opts(1,'If position satisfies x′ = 2t, is x(t) determined before we know any position?','No, a constant offset is free.|Yes, x must be t².|Yes, every cart starts at zero.','Differentiating t² + C removes C.','Try adding five to a candidate position.'),
   reason:opts(0,'Why do two solutions keep a constant gap here?','Their velocity difference is zero at every time.|Their velocities must vanish.|The same holds for every nonlinear law.','The derivative of their difference vanishes. This law depends only on time.','Subtract the two differential equations.'),
   controls:[['Second start in metres',[1,2,3,4]],['Clock time in seconds',[1,2,3]]],
   trials:[probe('Start two metres ahead at one second.',1,0),probe('Advance to second three.',1,2),probe('Change the start to four metres.',3,2)],
   observe(a,b){
     const c=1+a,t=1+b,y=t*t+c;
     return result({c,t,y},[['Cart A at time t',t*t+' m'],['Cart B at time t',y+' m'],['Position gap',c+' m'],['Shared velocity',2*t+' m/s']],
       'Cart A starts at zero. Integrating x′ = 2t gives x = t² + C. Set C by the measured position at time zero. This simple time-only velocity gives a constant separation.','Change the start without changing either cart’s velocity law.');
   },
   film:[[0,0],[1,0],[1,1],[2,2]],
   paint:({c,t,y},s)=>{
     const p=grid(3,14);
     return ['x′ = 2t · start gap '+c+' m',s.intro?'Read both positions at '+t+' s':'Positions '+t*t+' and '+y+' m',
       p.chart+track(p,u=>u*u,0,t,s)+track(p,u=>u*u+c,0,t,s,Gold,'box')];
   },
   guide:[number('Cart B starts four metres ahead. Where is it at three seconds?',13,'m','At three seconds both have gained nine metres.','Add the initial offset only once.')],
   transfer(i){
     const n=i+2,t=i%4+3;
     return specimen('Position satisfies x′ = 3t² and x(1) = '+(n+1)+' metres.',
       number('Find x at second '+t+'.',t**3+n,'m','The family t³ + C must equal '+(n+1)+' at one.','Use the measurement before evaluating the requested time.'),
       opts(i,'What would an extra metre at the measured time change?','Each position increases by one metre.|The acceleration doubles.|The velocity gains one metre per second.','The integration constant translates the whole solution.','Differentiate a constant shift.'));
   },
   advanced(i){
     const n=i+2,t=i%3+2;
     return specimen('A cart obeys x″ = 2 m/s². Initially x = '+n+' m and velocity is '+t+' m/s.',
       number('Where is the cart at second three?',n+3*t+9,'m','Integrate twice to obtain x(t) = t² + v₀t + x₀.','Use both initial measurements.'),
       opts(i,'Why would the starting position alone be insufficient?','The initial velocity is a second constant.|Acceleration fixes every offset.|A quadratic always turns at zero.','The second-order law leaves two independent constants.','Count how many integrations were needed.'));
   }
 });
 lesson('13',{
   title:'Two paths, one field',goal:'Launch competing initial states on one direction field and compare the resulting trajectories.',
   lines:['Short strokes show local slopes.','Release two markers at different heights.','Each path follows the same field.','Can they approach without crossing?'],
   prediction:opts(0,'For y′ = (4 − y)/2 what happens just above four?','The state falls.|The state rises.|It jumps straight to four.','The difference 4 − y is negative there.','Read the sign at a nearby value.'),
   reason:opts(2,'What must a solution curve do along this field?','Match the local slope at each point.|Stay parallel to every other curve.|Travel in a straight line.','Each stroke indicates dy/dt at its own location.','Inspect the tangent where the curve passes a stroke.'),
   controls:[['Lower starting value',[1,2,3]],['Upper starting value',[5,6,7]]],
   trials:[probe('Set the starts to two and six.',1,1),probe('Keep two and raise the upper start to seven.',1,2),probe('Move the lower start to three.',2,2)],
   observe(a,b){
     const lo=a+1,hi=b+5,gap=(hi-lo)*Math.exp(-2);
     return result({lo,hi,gap},[['Lower initial slope',fix((4-lo)/2)],['Upper initial slope',fix((4-hi)/2)],['Initial gap',hi-lo],['Gap after four',fix(gap)]],
       'For dimensionless time, y(t) = 4 + (y₀ − 4) exp(−t/2). The gap is its initial size times a positive decaying factor. No finite time closes it completely.','Place two starts above and below the horizontal strokes. Change one start at a time.');
   },
   film:[[0,0],[0,1],[1,1],[2,2]],
   paint:({lo,hi,gap},s)=>{
     const p=grid(4,8),path=y=>t=>4+(y-4)*Math.exp(-t/2);
     return ['Starts · '+lo+' and '+hi,s.intro?'Time →     State ↑':'Gap after four · '+fix(gap),p.chart+slopeField(p,y=>(4-y)/2,[1,2,3,4,5,6,7])+track(p,path(lo),0,4,s)+track(p,path(hi),0,4,s,Gold,'box')];
   },
   guide:[number('At which state are the strokes horizontal?',4,'state units','Only 4 − y = 0 gives a horizontal tangent.','Find the zero of the slope rule.')],
   transfer(i){
     const h=4+i,n=1+i%3;
     return specimen('Two states follow y′ = '+h+' − y. Their starts are '+(h-n)+' and '+(h+n)+'.',
       number('What is the initial rate of decrease of the gap?',2*n,'units per time','The lower one rises while the upper one falls. Add the two inward speeds.','Subtract the lower slope from the upper slope and take the magnitude.'),
       opts(i,'Which field matches?','Strokes above the equilibrium tilt down and those below tilt up.|All strokes tilt up.|The slopes steepen with time at a fixed height.','The rate depends on state alone and pulls toward the zero.','Test one state above and one below.'));
   },
   advanced(i){
     const n=i+3;
     return specimen('Two solutions of y′ = 2y + sin(t) begin '+n+' units apart. Let g be the larger minus the smaller solution.',
       number('Find the initial gap growth rate.',2*n,'units per time','Subtract the equations. The time forcing cancels, leaving g′ = 2g.','Compare the derivatives at the same time.'),
       opts(i,'Can these solutions meet at a positive time?','No, the gap grows exponentially.|Yes, the sine makes them cross.|Yes, they share a derivative everywhere.','A positive initial gap times exp(2t) stays positive.','Solve the simpler equation for the difference.'));
   }
 });
 lesson('14',{
   title:'Identify the sensor field',goal:'Test a proposed rate field against signed measurements and acknowledge what finite observations leave unresolved.',
   lines:['Three models predict different local changes.','A logger records the actual slopes.','Compare negative and positive readings.','Which field survives every measured check?'],
   prediction:opts(0,'The slope is zero at state six. Does that alone distinguish 6 − y from y − 6?','No, both vanish there.|Yes, only the first vanishes.|Yes, the second has no zero.','Both expressions give zero at six.','Inspect a point off the equilibrium.'),
   reason:opts(0,'What observation would distinguish those two rates?','A signed rate at any state other than six.|Another reading at exactly six.|An unsigned rate magnitude.','Opposite signs distinguish the two candidates away from the shared zero.','The two laws always have equal magnitudes.'),
   controls:[['Proposed rate',['6 − y','y − 6','1']],['Measurement state',[4,6,8]]],
   trials:[probe('Test y − 6 at state six.',1,1),probe('Keep that rule and move to four.',1,0),probe('Try 6 − y at four.',0,0)],
   observe(a,b){
     const y=4+2*b,actual=6-y,pred=[6-y,y-6,1][a];
     return result({a,y,actual,pred},[['Recorded slope',fix(actual)],['Proposed slope',fix(pred)],['Prediction minus record',fix(pred-actual)],['Fits this point?',pred===actual?'Yes':'No']],
       'The measured slopes at states 4, 6 and 8 are 2, 0 and −2. Equalities at a single state cannot identify the field. Matching all three only selects among the proposed candidates.','Look for a law that matches every recorded slope.');
   },
   film:[[0,1],[2,0],[1,2],[1,1]],
   paint:({a,y,actual,pred},s)=>{
     const p=grid(3,10),rate=v=>[6-v,v-6,1][a],x=s.intro?1+s.glide:1.5;
     return [['6 − y','y − 6','Constant one'][a]+' · state '+y,s.intro?'Inspect each candidate':'Measured '+fix(actual)+' · predicted '+fix(pred),
       p.chart+slopeField(p,rate,[3,4,5,6,7,8,9])+p.trace([[x-.35,y-.35*pred],[x+.35,y+.35*pred]],Cyan,9)+
       (!s.intro?p.trace([[x-.35,y-.35*actual],[x+.35,y+.35*actual]],Gold,4,'8 6'):'')+p.mark(x,y,White)];
   },
   guide:[opts(1,'Which candidate fits all three states?','6 − y.|y − 6.|Constant one.','The field must be positive at four, zero at six and negative at eight.','Use all three measurements.')],
   transfer(i){
     const h=i+4,k=i%4+2;
     return specimen('At states '+(h-1)+', '+h+' and '+(h+1)+' a logger reads slopes +'+k+', 0 and −'+k+'. Assume an affine rate law.',
       number('What is the slope magnitude of the rate law as state changes?',k,'per time','The rate falls by '+k+' per state unit.','Compare two consecutive rows.'),
       opts(i,'How does a small upward perturbation evolve?','It decays toward the equilibrium.|It grows farther away.|It becomes stationary immediately.','The affine law is decreasing and negative above its zero.','Use the sign of the rate above the balance point.'));
   },
   advanced(i){
     const n=i+2;
     return specimen('Two proposed rates are '+n+' − y and '+n+' − y + y(y − '+n+'). Measurements exist only at y = 0 and y = '+n+'.',
       number('At y = '+(n+1)+', how much larger is the second rate?',n+1,'units per time','Subtract the common terms and evaluate the extra product.','Where does the additional term vanish?'),
       opts(i,'Do the two recorded states suffice to identify the rule?','No, the extra term vanishes at both.|Yes, all rate laws are affine.|Yes, because the states are different.','The rules disagree elsewhere despite matching at both logged states.','Test the extra product at both measurements.'));
   }
 });

 // 02 • First order
 lesson('21',{
   title:'The vanishing factor',goal:'Separate an exponential rate law without losing its zero solution.',
   lines:['A signal changes with its strength.','Separate the state from the clock.','One step divides by the signal.','Which starting value needs special care?'],
   prediction:opts(1,'For y′ = 0.5y what happens from y(0) = 0?','It stays zero.|It begins at one.|There is no solution.','The constant zero satisfies both the initial value and the equation.','Substitute the zero function into the original law.'),
   reason:opts(0,'Why check zero before writing dy/y?','Division by zero is undefined.|Integrals require positive rates.|Every separate solution crosses zero.','Dividing by y restricts the derivation to nonzero values.','Which input is forbidden in the denominator?'),
   controls:[['Initial signal',[0,1,2,3]],['Rate coefficient per second',[.5,-.5,0]]],
   trials:[probe('Start at two with positive gain.',2,0),probe('Keep two but use negative gain.',2,1),probe('Try zero with positive gain.',0,0)],
   observe(a,b){
     const k=[.5,-.5,0][b],end=a*Math.exp(2*k);
     return result({a,k,end},[['Initial signal',a],['Initial rate',fix(k*a)+' units/s'],['After two seconds',fix(end)+' units'],['Can divide by y initially?',a?'Yes':'No']],
       'For nonzero solutions of y′ = ky, integration gives ln|y| = kt + C. The initial condition gives y = y₀ exp(kt). Direct substitution confirms that the same final expression also includes zero.','Compare the same nonzero start under gain and loss, then inspect the omitted zero state.');
   },
   film:[[1,0],[2,1],[3,2],[0,0]],
   paint:({a,k,end},s)=>{
     const p=grid(2,9),t=2*s.glide;
     return ['y′ = '+fix(k)+'y · start '+a,s.intro?'Check the initial state':'At two seconds · '+fix(end),
       p.chart+track(p,u=>a*Math.exp(k*u),0,2,s)+line(p.X(t),112,p.X(t),321,Gold,3,'6 9')];
   },
   guide:[number('What signal starts at zero and still satisfies the positive gain law at second two?',0,'units','Zero times exp(1) is zero.','A proportional rate vanishes when the signal vanishes.')],
   transfer(i){
     const n=3+i,k=2+i%3;
     return specimen('A signal satisfies y′ = ln('+k+')y with time in seconds and y(0) = '+n+'.',
       number('How strong is it after two seconds?',n*k*k,'units','The exponential multiplier over two seconds is '+k+' squared.','Use exp(ln a) = a for positive a.'),
       opts(i,'Which solution must be checked when separating the general law?','The constant zero solution.|The constant one solution only.|Every positive solution is forbidden.','Dividing by the state discards zero.','Test y ≡ 0 in the original equation.'));
   },
   advanced(i){
     const n=i+2;
     return specimen('For positive y, the equation y′ = −y² has y(0) = 1/'+n+'.',
       number('At what positive time does y first halve?',n,'time units','The reciprocal has derivative one. It must grow from '+n+' to '+(2*n)+'.','Differentiate 1/y.'),
       opts(i,'Does the next halving take the same time?','No, it takes twice as long.|Yes, every decay is exponential.|No, it is instantaneous.','The reciprocal must now grow through twice the previous increment.','Compare equal fractional reductions.'));
   }
 });
 lesson('22',{
   title:'The integrating sleeve',goal:'Choose an integrating factor and distinguish a sustained input from a decaying transient.',
   lines:['A receiver loses charge continuously.','A steady source replenishes it.','One multiplier turns two terms into one.','What remains after the transient fades?'],
   prediction:opts(0,'For y′ + 2y = I with constant I, what constant y gives balance?','I/2.|2I.|I + 2.','At balance y′ vanishes, leaving 2y = I.','Set the rate to zero.'),
   reason:opts(1,'Why multiply this equation by exp(2t)?','The left side becomes a product derivative.|It removes every derivative.|It makes the source zero.','Differentiating exp(2t)y gives exp(2t)(y′ + 2y).','Use the product rule on the proposed multiplier times y.'),
   controls:[['Initial charge',[0,2,4,6]],['Source units per second',[2,4,8]]],
   trials:[probe('Start at six with source four.',3,1),probe('Start at zero with the same source.',0,1),probe('Start at the balance value two.',1,1)],
   observe(a,b){
     const y=2*a,I=[2,4,8][b],base=I/2,end=base+(y-base)*Math.exp(-4);
     return result({y,I,base,end},[['Balance level',base],['Starting difference',fix(y-base)],['At second two',fix(end)],['Starting rate',I-2*y+' units/s']],
       'Integrate (exp(2t)y)′ = I exp(2t) and divide back. The solution is I/2 + (y₀ − I/2) exp(−2t). The transient remembers the start but fades.','Compare opposite initial offsets around one balance level.');
   },
   film:[[3,0],[2,1],[1,2],[0,0]],
   paint:({y,I,base,end},s)=>{
     const p=grid(2,7);
     return ['y′ + 2y = '+I+' · start '+y,s.intro?'Source and loss':'Balance '+base+' · at 2 s '+fix(end),
       p.chart+p.trace([[0,base],[2,base]],Gold,4,'13 8')+track(p,u=>base+(y-base)*Math.exp(-2*u),0,2,s)];
   },
   guide:[number('For input four, which initial charge makes the transient vanish?',2,'units','The offset y₀ − I/2 vanishes at two.','Match the equilibrium exactly.')],
   transfer(i){
     const k=i%4+2,n=i+3;
     return specimen('A receiver obeys y′ + '+k+'y = '+k*n+'. It starts one unit above balance.',
       number('Find the balance.',n,'units','Divide the constant input by the loss coefficient.','The equilibrium is constant.'),
       pick(i,'Which factor makes a product derivative?','exp('+k+'t).','exp(−'+k+'t).','The constant '+k+'.','The factor must have derivative '+k+' times itself.','Match the product rule.'));
   },
   advanced(i){
     const k=i%4+2,n=i+3;
     return specimen('An instrument follows y′ + '+k+'y = '+k*n+'t + '+n+'. Try y = at as a particular solution.',
       number('Which a works for every t?',n,'units per second','Substitution gives a + '+k+'at. Match both coefficients.','Compare the constant terms and confirm the t terms.'),
       opts(i,'Why does this not describe every start?','A multiple of the decaying homogeneous solution may be added.|A linear input has no solution.|All initial values must vanish.','The particular solution has initial value zero. The homogeneous term supplies an arbitrary initial offset.','Subtract two solutions with the same input.'));
   }
 });

 lesson('23',{
   title:'Nudge the balance',goal:'Test perturbations on both sides of an equilibrium and identify stability from their evolution.',
   lines:['Balance means a state can stay.','Now nudge it slightly higher.','Repeat just below the balance point.','Do the deviations shrink or grow?'],
   prediction:opts(0,'At y = 5 the rate y′ = y − 5 vanishes. Is this equilibrium attracting?','No, nearby states move away.|Yes, every equilibrium attracts.|Yes, because five is positive.','A positive deviation grows and a negative deviation becomes more negative.','Test the sign on each side of five.'),
   reason:opts(2,'Why is the exact equilibrium trajectory alone insufficient?','Stable and unstable equilibria both stay fixed.|A fixed value cannot solve an equation.|The initial state must be zero.','Stability concerns what happens to nearby trajectories.','Distinguish staying exactly still from returning after a nudge.'),
   controls:[['Feedback coefficient',[-1,1,0]],['Initial deviation',[-.5,0,.5]]],
   trials:[probe('Use positive feedback just above balance.',1,2),probe('Use positive feedback below balance.',1,0),probe('Switch to negative feedback below balance.',0,0)],
   observe(a,b){
     const k=[-1,1,0][a],d=(b-1)/2,end=d*Math.exp(2*k);
     return result({k,d,end},[['Initial state',5+d],['Initial rate',fix(k*d)],['Deviation after two',fix(end)],['Nearby behavior',['Attracted','Repelled','Constant offsets'][a]]],
       'For y′ = k(y − 5) every offset evolves as d exp(kt). A negative k attracts, a positive k repels, and zero preserves the offset. The last case is stable without attraction.','Compare both sides under the same feedback and hold the offset fixed while reversing the sign.');
   },
   film:[[0,1],[1,2],[1,0],[0,0]],
   paint:({k,d,end},s)=>{
     const p=grid(2,10),fn=t=>5+d*Math.exp(k*t);
     return ['k = '+fix(k)+' · start '+(5+d),s.intro?'Compare deviations':'Final deviation '+fix(end),
       p.chart+slopeField(p,y=>k*(y-5),[1,3,5,7,9])+track(p,fn,0,2,s,Gold,'box')];
   },
   guide:[opts(1,'What does positive feedback do to a negative deviation?','Makes it more negative.|Forces an immediate return.|Changes it to a positive deviation.','The deviation is multiplied by a growing positive factor.','Keep the sign while changing the magnitude.')],
   transfer(i){
     const h=i+3,k=i%4+1,sign=i%2?1:-1;
     return specimen('Consider y′ = '+fix(sign*k)+'(y − '+h+').',
       number('Find the equilibrium.',h,'units','Set the right side to zero.','Find the root of the bracket.'),
       pick(i,'Which local behavior follows?',sign<0?'Attraction.':'Repulsion.',sign<0?'Repulsion.':'Attraction.','Every offset stays fixed.','Multiply a small positive and a small negative offset by the signed coefficient.','Determine whether the derivative points back toward equilibrium.'));
   },
   advanced(i){
     const n=i+3;
     return specimen('An error obeys e′ = ln(2)e. Initially |e| = 2^(−'+n+').',
       number('How much time passes before the magnitude reaches one?',n,'time units','The error doubles each unit of time.','Count the required doublings.'),
       opts(i,'Why does a tiny initial error not imply stability?','It still grows beyond any fixed positive tolerance.|Small errors cannot grow.|The sign becomes random.','The growth multiplier increases without bound.','Distinguish initial size from long-term behavior.'));
   }
 });
 lesson('24',{
   title:'Cool the optics',goal:'Fit a constant-ambient cooling law, check its differential equation and reject a physically impossible crossing.',
   lines:['A warm lens rests in shade.','The room stays at constant temperature.','Track the excess above the room.','Can cooling overshoot the ambient reading?'],
   prediction:opts(2,'A lens at 60 °C sits in a room at 20 °C. Its temperature excess halves every four minutes. What is the temperature after four?','40 °C.|30 °C.|20 °C.','Halve the forty-degree difference and add the twenty-degree ambient value.','What quantity is halved?'),
   reason:opts(2,'Why does this ideal cooling law avoid overshooting ambient?','The excess keeps its sign.|The absolute temperature halves.|The derivative stays constant.','A decaying exponential is still positive at every finite time.','Inspect the multiplier on the initial excess.'),
   controls:[['Room temperature in °C',[15,20,25]],['Elapsed minutes',[0,4,8,12,16]]],
   trials:[probe('Use room twenty and wait four minutes.',1,1),probe('Extend to eight minutes.',1,2),probe('Keep eight and raise ambient to twenty-five.',2,2)],
   observe(a,b){
     const A=15+5*a,t=4*b,T=A+(60-A)/2**b,rate=-Math.log(2)*(T-A)/4;
     return result({A,t,T,rate},[['Lens',fix(T)+' °C'],['Excess',fix(T-A)+' °C'],['Current slope',fix(rate)+' °C/min']],
       'Newton’s ideal model is T′ = −k(T − A) with constant ambient A. A four-minute half-life gives k = ln(2)/4 per minute. The solution A + (60 − A)2^(−t/4) satisfies the initial reading and the rate equation.','Check the halving of excess twice and compare rates at different ambient values.');
   },
   film:[[0,0],[1,1],[1,2],[2,3]],
   paint:({A,t,T},s)=>{
     const p=grid(16,65),u=s.intro?t+(3*s.glide):t,f=x=>A+(60-A)*2**(-x/4);
     return ['Room '+A+' °C · clock '+t+' min',s.intro?'Lens above ambient':'Lens '+fix(T)+' °C',p.chart+
       p.trace([[0,A],[16,A]],Gold,5,'9 8')+plot(p,f,0,16)+vline(p,u,f(u))+p.mark(u,f(u),White,'box')];
   },
   guide:[number('At room temperature twenty, what does the lens read after eight minutes?',30,'°C','Two halvings reduce the excess from forty to ten.','Add the ambient temperature back after halving.')],
   transfer(i){
     const A=12+i,n=2+i%3,d=2+i%4;
     return specimen('A lens starts at '+(A+48)+' °C in a room at '+A+' °C. The excess halves every '+d+' minutes.',
       number('Find the reading after '+(n*d)+' minutes.',A+48/2**n,'°C','Apply '+n+' halvings to the 48-degree excess.','Count whole half-lives.'),
       opts(i,'Which observation contradicts this fixed model?','A later reading below the unchanged ambient.|A smaller negative rate magnitude later.|A reading still above ambient.','The original positive excess cannot become negative.','Examine the sign of the excess.'));
   },
   advanced(i){
     const n=i+2,A=i%5+15;
     return specimen('A lens cools toward '+A+' °C. It starts at '+(A+64)+' °C and reads '+(A+16)+' °C after '+2*n+' minutes. Assume one constant positive coefficient.',
       number('Infer the half-life.',n,'min','The excess has fallen to one quarter, so two equal half-lives passed.','Use differences from the room.'),
       number('When does the excess first reach two degrees?',5*n,'min','A factor of 32 requires five halvings.','Measure elapsed time from the initial reading.'));
   }
 });
 // 03 • Dynamics. Unit mass and stiffness four unless specified.
 const harmonic=(x,v,t)=>x*Math.cos(2*t)+v*Math.sin(2*t)/2;
 function release(g,t){
   if(g===2)return (1+2*t)*Math.exp(-2*t);
   const w=Math.sqrt(Math.abs(4-g*g));
   return Math.exp(-g*t)*(g<2?Math.cos(w*t)+g*Math.sin(w*t)/w:Math.cosh(w*t)+g*Math.sinh(w*t)/w);
 }
 function motion(fn,s,H=2){
   const p=grid(6,H,0,-H),t=s.intro?6*s.glide:6;
   return p.chart+plot(p,fn,0,6)+p.mark(t,fn(t),Gold,'box');
 }
 lesson('31',{
   title:'The spring release',goal:'Use both initial position and initial velocity in a second-order oscillator.',
   lines:['A spring pulls toward its center.','Release the mass from a marked position.','Now change the starting push.','Will the first position predict the motion?'],
   prediction:opts(0,'A unit mass follows x″ = −4x. What is the acceleration at x = 1 m?','−4 m/s².|+4 m/s².|Zero.','The acceleration opposes displacement from equilibrium.','Substitute the current position with its sign.'),
   reason:opts(2,'Why do we need initial velocity too?','Two independent constants determine the motion.|Velocity always equals acceleration.|A spring has no position.','The second-order equation alone allows multiple paths from the same position.','Compare two initial pushes.'),
   controls:[['Initial position in metres',[0,1,-1]],['Initial velocity in m/s',[0,2,-2]]],
   trials:[probe('Release from one metre at rest.',1,0),probe('Push forward from that same position.',1,1),probe('Reverse the push.',1,2)],
   observe(a,b){
     const x=[0,1,-1][a],v=[0,2,-2][b],amp=Math.hypot(x,v/2);
     return result({x,v,amp},[['Initial acceleration',fix(-4*x)+' m/s²'],['Amplitude',fix(amp)+' m'],['After one second',fix(harmonic(x,v,1))+' m']],
       'With mass 1 kg and stiffness 4 N/m, no damping and no drive, x(t) = x₀ cos(2t) + (v₀/2) sin(2t). The initial velocity changes the sine term, even when displacement is unchanged.','Compare trajectories with equal starting positions and opposite initial velocities.');
   },
   film:[[1,0],[2,0],[1,1],[1,2]],
   paint:({x,v,amp},s)=>{
     const t=s.intro?s.glide*3:1,z=394+148*harmonic(x,v,t);
     return ['x₀ = '+fix(x)+' m · v₀ = '+fix(v)+' m/s',s.intro?'Restoring acceleration':'Amplitude '+fix(amp)+' m',panel(45,91,710,267)+
       rect(82,153,20,143,'@metal')+line(394,110,394,335,Gray,3,'10 8')+
       curve(seq(24,j=>[105+(z-145)*j/23,219+(j===0||j===23?0:j%2?27:-27)]),Cyan,6)+
       rect(z-39,170,78,97,'@metal',9,Gold,5)+dot(z,219,12,Gold)+line(74,276,722,276,White,4)];
   },
   guide:[number('Starting one metre to the right, what is the acceleration magnitude even with a push?',4,'m/s²','Only position enters this ideal restoring law.','Take the absolute value of −4x.')],
   transfer(i){
     const n=i+2,x=1+i%3;
     return specimen('An undamped spring obeys x″ = −'+n*n+'x with initial position '+x+' m and no push.',
       number('Find the angular frequency.',n,'rad/s','Compare the equation with x″ = −ω²x.','Take the positive square root of the stiffness-to-mass ratio.'),
       number('Find the initial acceleration magnitude.',n*n*x,'m/s²','Multiply the angular frequency squared by the initial displacement magnitude.','Use the equation at time zero.'));
   },
   advanced(i){
     const n=i+2,k=2+i%4;
     return specimen('A motion satisfies x″ + '+k*k+'x = 0 with x(0) = '+3*n+' m and x′(0) = '+4*n*k+' m/s.',
       number('Find the amplitude.',5*n,'m','The two coefficients are the starting position and starting velocity divided by angular frequency. Use their Euclidean length.','Write the cosine and sine coefficients separately.'),
       opts(i,'Would reversing the initial velocity alter the amplitude?','No, it changes phase only.|Yes, the amplitude changes sign.|Yes, the frequency doubles.','The squared sine coefficient is unchanged.','Compare the squared coefficients.'));
   }
 });
 lesson('32',{
   title:'Tune the damper',goal:'Distinguish underdamped, critical and overdamped responses for the same release.',
   lines:['Each release begins at rest.','A damper removes mechanical energy.','Too little damping permits repeated crossings.','Can excessive damping slow the return?'],
   prediction:opts(0,'For x″ + 2γx′ + 4x = 0, when do the characteristic roots coincide for γ ≥ 0?','γ = 2.|γ = 4.|γ = 0.','The discriminant is 4γ² − 16. It vanishes at γ = 2.','Set the quadratic discriminant to zero.'),
   reason:opts(2,'Which roots indicate damped oscillation?','A conjugate pair with negative real part.|Two positive real roots.|A repeated negative real root.','The imaginary part creates oscillation and negative real part gives decay.','Separate frequency from the amplitude envelope.'),
   controls:[['Damping γ per second',[0,1,2,3]],['Probe time in seconds',[1,2,4,6]]],
   trials:[probe('Try damping one at two seconds.',1,1),probe('Compare critical damping at two seconds.',2,1),probe('Raise damping to three.',3,1)],
   observe(a,b){
     const t=[1,2,4,6][b],x=release(a,t);
     return result({g:a,t,x},[['Regime',['Undamped','Underdamped','Critical','Overdamped'][a]],['Discriminant',4*a*a-16],['Position',fix(x)+' m']],
       'Release at x = 1 m with zero velocity. Roots −γ ± √(γ² − 4) determine the response. At γ = 2 a repeated root gives (1 + 2t) exp(−2t). More damping can produce a slower tail.','Compare undershoot and return speed at the same instant.');
   },
   film:[[0,0],[1,1],[1,2],[3,2]],
   paint:({g,t,x},s)=>{
     const p=grid(6,1,0,-1),u=s.intro?t*s.glide:t,f=u=>release(g,u);
     return ['Damping '+g+' · time '+t+' s',s.intro?'Follow the return':'Position '+fix(x)+' m',p.chart+plot(p,f,0,6)+vline(p,u,f(u))+p.mark(u,f(u),Gold,'box')];
   },
   guide:[opts(0,'At two seconds which is closer to zero, γ = 2 or γ = 3?','γ = 2.|γ = 3.|Both match.','For this release the critically damped trace lies closer to equilibrium at two seconds.','Compare absolute displacements.')],
   transfer(i){
     const n=i+3,g=i%2?n+1:n-1;
     return specimen('A spring follows x″ + '+2*g+'x′ + '+n*n+'x = 0.',
       number('What coefficient of x′ would give critical damping?',2*n,'per second','The critical coefficient is twice the positive natural angular frequency.','Use the discriminant.'),
       pick(i,'Classify the given coefficient.',g<n?'Underdamped.':'Overdamped.',g<n?'Overdamped.':'Underdamped.','Critical.','Compare the actual coefficient to the critical one.','Check whether the discriminant is negative or positive.'));
   },
   advanced(i){
     const n=i+2;
     return specimen('A free response contains exp(−'+n+'t) and exp(−'+(n+2)+'t) with nonzero coefficients. The mass is one.',
       number('Find the coefficient of x′ in the monic equation.',2*n+2,'per second','Multiply the two linear factors. The coefficient is minus the sum of the roots.','Recover the characteristic polynomial.'),
       number('Which positive decay rate controls the long tail?',n,'per second','The slower exponential eventually dominates because its coefficient is nonzero.','Compare the ratio of the exponentials.'));
   }
 });

 // Forced plots show the periodic particular solution after transients.
 const response=(c,w,t)=>{
   const a=4-w*w,b=c*w;
   return 2*(a*Math.cos(w*t)+b*Math.sin(w*t))/(a*a+b*b);
 };
 lesson('33',{
   title:'A repeating push',goal:'Separate drive frequency from response amplitude in a damped oscillator.',
   lines:['A motor pushes with constant amplitude.','Turn the frequency dial slowly.','Even steady motion can lag behind.','How does damping change the response?'],
   prediction:opts(1,'After transients decay under a sinusoidal drive, which frequency appears in the forced motion of this linear oscillator?','The drive frequency.|Only the free frequency.|Zero frequency.','The periodic particular solution follows the forcing frequency with a phase shift.','Distinguish the transient from the sustained motion.'),
   reason:opts(0,'With the same driving force, why can the steady amplitude differ?','The damping and drive frequency enter the response.|Amplitude must equal force.|Damping always removes all motion.','The forcing replaces energy lost to damping. The balance depends on frequency and damping.','Compare the force and displacement units.'),
   controls:[['Drive in rad/s',[1,2,3]],['Damping c in kg/s',[.5,1,2]]],
   trials:[probe('Use frequency two and damping one.',1,1),probe('Keep frequency two and halve damping.',1,0),probe('Increase frequency to three.',2,0)],
   observe(a,b){
     const w=a+1,c=[.5,1,2][b],amp=2/Math.hypot(4-w*w,c*w),phase=Math.atan2(c*w,4-w*w);
     return result({w,c,amp,phase},[['Drive rate',w+' rad/s'],['Steady amplitude',fix(amp)+' m'],['Phase lag',fix(phase)+' rad']],
       'Use x″ + cx′ + 4x = 2 cos(ωt) in SI units with unit mass. The steady amplitude is 2/√((4 − ω²)² + (cω)²). Curves show the periodic solution only. These three settings do not determine the continuous resonance peak.','Keep the drive fixed while changing damping, then sweep the three frequencies.');
   },
   film:[[0,1],[1,1],[2,1],[1,2]],
   paint:({w,c,amp},s)=>['Drive '+w+' rad/s · c = '+c,s.intro?'Steady displacement':'Amplitude '+fix(amp)+' m',motion(t=>response(c,w,t),s)],
   guide:[number('At drive two and damping one, what amplitude remains?',1,'m','At ω = 2 the stiffness term cancels the inertia term. The denominator is 2c.','Reduce the amplitude expression before evaluating it.')],
   transfer(i){
     const c=i%3+1,n=i+2;
     return specimen('A unit mass with stiffness 4 N/m is driven at 2 rad/s by a force of amplitude '+2*c*n+' N. Damping is '+c+' kg/s.',
       number('Find the steady amplitude.',n,'m','At this frequency divide the drive amplitude by twice the damping coefficient.','The inertia and spring contributions cancel at this frequency.'),
       opts(i,'What would doubling damping do at the same frequency?','Halve the amplitude.|Double the amplitude.|Double the frequency.','Here damping alone sets the denominator for a fixed frequency.','Hold the force fixed.'));
   },
   advanced(i){
     const w=i+2,n=i%3+2;
     return specimen('An ideal undamped oscillator satisfies x″ + '+w*w+'x = '+2*w*n+' cos('+w+'t). Try x = A t sin('+w+'t).',
       number('Find A by substituting the trial function.',n,'m/s','Twice differentiating cancels the term proportional to t and leaves 2ωA cos(ωt).','Use the product rule twice.'),
       opts(i,'What does the time factor mean?','The ideal resonant envelope grows without bound.|A fixed steady amplitude exists.|The frequency rises with time.','Without damping the resonant forcing keeps adding energy.','Compare the growing coefficient with the fixed sine frequency.'));
   }
 });
 lesson('34',{
   title:'The matched motors',goal:'Infer damping from two long-run traces only after holding mass, stiffness and forcing fixed.',
   lines:['Two test rigs share one motor.','Their springs and masses match.','The steady swings have different heights.','Which measurement could explain that difference?'],
   prediction:opts(0,'Two rigs share mass, stiffness and sinusoidal force. At the undamped natural frequency, which positive damping gives a smaller steady amplitude?','Larger damping.|Smaller damping.|Both always match.','Here the steady amplitude is proportional to the reciprocal of damping.','Compare the damping terms in the response denominator.'),
   reason:opts(2,'Why wait for transients to fade?','The release can change early peaks.|The force must vanish first.|All damping disappears with time.','A free response may be superimposed initially. Only the sustained response directly fits the steady formula.','Separate the initial condition from the drive.'),
   controls:[['Rig B damping in kg/s',[.5,1,2,3]],['Common force amplitude in N',[1,2,3]]],
   trials:[probe('At two newtons match both damping values.',1,1),probe('Double damping on B only.',2,1),probe('Keep that damping and raise both forces.',2,2)],
   observe(a,b){
     const c=[.5,1,2,3][a],F=b+1,A=F/2,B=F/(2*c);
     return result({c,F,A,B},[['Rig A amplitude',fix(A)+' m'],['Rig B amplitude',fix(B)+' m'],['B divided by A',fix(B/A)],['Both periods',fix(Math.PI)+' s']],
       'Both unit masses have stiffness 4 N/m and drive frequency 2 rad/s. Rig A has damping 1 kg/s. Only periodic displacements F sin(2t)/(2c) are shown. At this frequency the amplitude ratio isolates the damping ratio.','Compare heights and periods separately, then change both force amplitudes together.');
   },
   film:[[1,0],[0,0],[2,1],[3,2]],
   paint:({c,F,A,B},s)=>{
     const p=grid(6,3,0,-3);
     return ['Shared force '+F+' N · B damping '+c,s.intro?'Solid A · dashed B':'A '+fix(A)+' m · B '+fix(B)+' m',
       p.chart+track(p,t=>A*Math.sin(2*t),0,6,s)+track(p,t=>B*Math.sin(2*t),0,6,s,Gold,'box')];
   },
   guide:[number('At two newtons with damping two on B, what is its amplitude?',.5,'m','Divide two newtons by 2 × 2 in the response formula.','Use the damping of B.')],
   transfer(i){
     const a=i+2,k=i%4+2;
     return specimen('Two matched rigs have the same drive at their undamped natural frequency. A has damping '+a+' kg/s. B swings at 1/'+k+' of A’s steady amplitude.',
       number('Infer B’s damping.',a*k,'kg/s','For equal forcing the smaller amplitude requires proportionally larger damping.','Invert the amplitude ratio.'),
       opts(i,'Which change undermines that inference?','The motor delivers a different force to B.|The measured interval includes more complete cycles.|Both times use seconds.','The common force must cancel in the ratio.','List what was assumed equal.'));
   },
   advanced(i){
     const b=i+3;
     return specimen('Matched rigs under a common force have steady amplitude ratio B/A = 1/'+b+' at their shared undamped natural frequency. Initially the ratio was one.',
       number('Find the ratio of damping coefficients cB/cA.',b,'ratio','Use settled amplitudes and take the reciprocal.','Choose the interval compatible with the steady model.'),
       opts(i,'Would that simple reciprocal rule hold at every other drive frequency?','No, stiffness and inertia no longer cancel.|Yes, regardless of frequency.|No, damping becomes zero.','The denominator contains a squared detuning term as well as the damping term.','Inspect the response away from the natural frequency.'));
   }
 });

 // 04 • Systems
 lesson('41',{
   title:'Between two reservoirs',goal:'Calculate coupled rates and identify an invariant by adding the equations.',
   lines:['Two tanks share a narrow channel.','A pressure difference drives the exchange.','One level falls as another rises.','Which quantity survives the entire exchange?'],
   prediction:opts(2,'If x′ = y − x and y′ = x − y, what happens to x + y?','It stays constant.|It doubles.|It tends to zero.','The two rates sum to zero at every state.','Add the equations term by term.'),
   reason:opts(0,'With x above y, which way does this model move?','From x toward y.|From y toward x.|No exchange.','The rate of x is negative and that of y positive.','Test the signs of both derivatives.'),
   controls:[['First tank in litres',[2,4,6,8]],['Second tank in litres',[1,4,7]]],
   trials:[probe('Start with four litres in each.',1,1),probe('Raise the first to eight.',3,1),probe('Lower the first to two.',0,1)],
   observe(a,b){
     const x=2+2*a,y=1+3*b,delta=y-x,level=(x+y)/2;
     return result({x,y,delta,level},[['First rate',delta+' L/min'],['Second rate',fix(-delta)+' L/min'],['Total',x+y+' L'],['Long-run level per tank',level+' L']],
       'The equal tanks exchange water with coefficient one per minute, with no outside source. The sum is conserved and x − y decays at twice the individual coefficient. Each volume approaches the original average.','Compare equal and unequal starts. Check whether both rate entries always cancel.');
   },
   film:[[1,0],[3,0],[2,1],[0,2]],
   paint:({x,y,delta},s)=>{
     const tank=(left,v)=>panel(left,89,184,261)+rect(left+9,337-28*v,166,28*v,'#156884',5,Cyan)+txt(left+92,315,v+' L');
     return ['x′ = y − x     y′ = x − y',s.intro?'Trace the exchange':'Rate pair '+delta+' and '+fix(-delta)+' L/min',
       tank(76,x)+tank(540,y)+line(260,308,540,308,Gray,17)+(delta?
         arrow(delta<0?280:520,308,delta<0?520:280,308,Gold,6):dot(400,308,14,Gold))+
       (s.intro?beacon(delta<0?280+240*s.glide:520-240*s.glide,308,White):'')];
   },
   guide:[number('For eight and four litres, what is the limiting amount in each tank?',6,'L','Share the conserved total of twelve equally.','At balance the volumes agree.')],
   transfer(i){
     const n=i+3,k=i%4+2;
     return specimen('The rates are x′ = '+k+'(y − x) and y′ = '+k+'(x − y). Starts are '+3*n+' and '+n+' litres.',
       number('What limiting volume does each approach?',2*n,'L','The total stays fixed and disagreement shrinks.','Add and halve.'),
       number('What is the initial transfer rate magnitude?',2*k*n,'L/min','Multiply the initial volume difference by the exchange coefficient.','Use one equation rather than adding both.'));
   },
   advanced(i){
     const n=i+2,k=i%3+2;
     return specimen('For x′ = −'+k+'x + y and y′ = '+k+'x − y, the initial total is '+n*(k+1)+' litres.',
       number('Find x at equilibrium.',n,'L','At balance y = '+k+'x. Combine this with the fixed total.','The exchange coefficients differ.'),
       opts(i,'Why are the limiting amounts unequal?','Balance means equal opposing flows.|The total disappears.|The total must be odd.','Different coefficients produce the same opposing flow at different amounts.','Inspect the condition x′ = 0.'));
   }
 });
 function phase(fn,end,s){
   const pt=([x,y])=>[400+15*x,224-15*y],at=u=>pt(fn(u)),T=s.intro?end*(.1+.9*s.glide):end;
   return panel(66,77,668,292)+many(4,j=>dot(400,224,30*(j+1),'none','#49687b',2))+
     line(203,224,598,224,Gray,3)+line(400,93,400,355,Gray,3)+txt(629,234,'x')+txt(430,119,'y')+
     curve(seq(81,j=>at(j*end/80)),Cyan,5)+dot(...at(0),8,White)+arrow(...at(Math.max(0,T-.6)),...at(T),Gold,5)+dot(...at(T),8,Gold);
 }
 lesson('42',{
   title:'Orbit of a state',goal:'Read direction, radius and time order in a phase portrait.',
   lines:['Each point holds two state values.','Time runs along the curved path.','Watch the distance from the center.','Will the loop close or spiral?'],
   prediction:opts(0,'For x′ = −y, y′ = x, which direction does the state move at (2, 0)?','Upward.|Rightward.|Downward.','The velocity vector there is (0, 2).','Evaluate both derivatives at that point.'),
   reason:opts(1,'Why is there no horizontal time axis in a phase portrait?','Both axes represent state coordinates.|The system is frozen.|One coordinate must be a clock.','Time parameterizes movement along the path.','Read the axis labels before inferring a rate.'),
   controls:[['Radial coefficient a',[-.25,0,.25]],['Starting radius',[1,2,3]]],
   trials:[probe('Use zero coefficient and radius two.',1,1),probe('Choose the negative coefficient.',0,1),probe('Choose the positive coefficient.',2,1)],
   observe(a,b){
     const g=(a-1)/4,r=b+1,end=r*Math.exp(4*g);
     return result({g,r,end},[['Initial state','('+r+', 0)'],['Initial velocity','('+fix(g*r)+', '+r+')'],['Radius after four',fix(end)],['Motion',['Spiral inward','Closed circle','Spiral outward'][a]]],
       'For x′ = ax − y and y′ = x + ay, angle advances one radian per time unit and radius is r₀ exp(at). The drawing traces four time units, less than a full revolution.','Keep the same starting radius while changing the radial coefficient.');
   },
   film:[[0,0],[1,2],[0,2],[2,1]],
   paint:({g,r,end},s)=>['a = '+fix(g)+' · radius '+r,s.intro?'Follow the time direction':'After four · radius '+fix(end),
     phase(t=>[r*Math.exp(g*t)*Math.cos(t),r*Math.exp(g*t)*Math.sin(t)],4,s)],
   guide:[opts(1,'At a = 0 does the state approach the origin from radius two?','No, the radius stays fixed.|Yes, all bounded motion decays.|No, the radius becomes infinite.','Its velocity is always tangent to a circle.','Check the radius formula at zero gain.')],
   transfer(i){
     const n=i+3,k=i%3+1;
     return specimen('Start at ('+n+', 0) with x′ = '+k+'y and y′ = −'+k+'x.',
       number('What is the initial speed in state space?',n*k,'units per time','The derivative vector points straight down with magnitude '+n*k+'.','Evaluate the vector components.'),
       opts(i,'How does this orbit run?','Clockwise at constant radius.|Counterclockwise at constant radius.|Clockwise and outward.','The radius squared has derivative zero, and the rightmost point moves down.','Differentiate x² + y².'));
   },
   advanced(i){
     const r=i+2,n=i%4+2;
     return specimen('A spiral has angular speed one radian per second. Its radius falls by a factor of '+n+' every complete turn, starting at '+r*n*n+'.',
       number('What is its radius after two turns?',r,'units','Each full turn divides the radius by the same factor.','Use two multiplicative steps.'),
       opts(i,'What is the sign of its constant exponential radial coefficient?','Negative.|Zero.|Positive.','An exponentially decreasing radius has negative logarithmic growth rate.','Compare successive radii.'));
   }
 });
 lesson('43',{
   title:'The two eigenmodes',goal:'Use independent exponential modes to decide whether small perturbations grow or decay.',
   lines:['Two directions respond at different rates.','One component can shrink very quickly.','Another may grow almost unnoticed.','Does one shrinking path prove stability?'],
   prediction:opts(0,'For x′ = −x and y′ = 2y, what is the origin?','A saddle.|An attracting node.|A stable center.','One eigenmode decays and the other grows.','Check both independent directions.'),
   reason:opts(2,'Why can a trajectory along the x axis mislead?','Its growing component is exactly zero.|Both coordinates grow there.|The matrix changes on that axis.','A special start can omit the unstable mode.','Perturb the initial y away from zero.'),
   controls:[['First eigenvalue',[-2,-1,1]],['Second eigenvalue',[-1,1,2]]],
   trials:[probe('Make both eigenvalues negative.',1,0),probe('Change the second to positive two.',1,2),probe('Make both positive.',2,2)],
   observe(a,b){
     const x=[-2,-1,1][a],y=[-1,1,2][b],kind=x*y<0?'Saddle':x>0?'Repelling node':'Attracting node';
     return result({x,y,kind},[['First multiplier at t = 1',fix(Math.exp(x))],['Second multiplier at t = 1',fix(Math.exp(y))],['Origin',kind]],
       'Each diagonal mode evolves as its starting value times exp(λt). Negative eigenvalues shrink that component and positive eigenvalues amplify it. One growing direction makes the equilibrium unstable.','Compare the two independent gain curves for unit initial perturbations.');
   },
   film:[[0,0],[1,0],[1,2],[2,1]],
   paint:({x,y,kind},s)=>{
     const p=grid(1,8);
     return ['Eigenvalues '+fix(x)+' and '+fix(y),s.intro?'Compare mode gains':kind,p.chart+track(p,u=>Math.exp(x*u),0,1,s)+track(p,u=>Math.exp(y*u),0,1,s,Gold,'box')];
   },
   guide:[opts(0,'Both eigenvalues are positive. How does the origin behave?','It repels nearby nonzero starts.|It attracts every start.|It has only closed orbits.','Both exponential factors grow forward in time.','Look at both gain curves.')],
   transfer(i){
     const n=i+3,k=i%3+2,unstable=i%2;
     return specimen('A real two-mode system has eigenvalues −'+n+' and '+(unstable?k:'−'+k)+'.',
       number('How many independent modes decay?',unstable?1:2,'modes','Count the strictly negative eigenvalues. Assume independent modes as given.','Each exponential decays exactly when its exponent is negative.'),
       pick(i,'Which classification follows?',unstable?'Saddle.':'Attracting node.',unstable?'Attracting node.':'Saddle.','Center.','Real modes do not produce rotation here. A positive mode prevents attraction.','Compare the signs.'));
   },
   advanced(i){
     const n=i+3;
     return specimen('A diagonal system has eigenvalues 0 and −'+n+'. Start at ('+n+', 1).',
       number('What is the limiting first coordinate?',n,'units','The first mode is multiplied by exp(0t) = 1.','Examine the neutral component.'),
       opts(i,'Does this linear system attract every nearby state to zero?','No, the neutral coordinate persists.|Yes, no eigenvalue is positive.|Yes, the modes exchange energy.','Nearby points with a nonzero first coordinate do not approach the origin.','Distinguish stability from attraction.'));
   }
 });
 lesson('44',{
   title:'Read the spectral chart',goal:'Classify a planar fixed point from real or complex eigenvalues and state the limits of the linear inference.',
   lines:['The horizontal scale measures growth rate.','Vertical separation marks oscillation frequency.','Move both points across the center.','Which motions change their stability?'],
   prediction:opts(1,'A real linear system has eigenvalues −1 + 2i and −1 − 2i. What occurs near zero?','An inward spiral.|An outward spiral.|A saddle.','The negative real part damps both oscillatory modes.','Read growth from the real part.'),
   reason:opts(0,'What do nonzero imaginary parts indicate in this conjugate pair?','Oscillation.|Pure exponential growth only.|An equilibrium offset.','The imaginary part sets angular frequency while the real part controls the envelope.','Separate rotation from amplification.'),
   controls:[['Common diagonal a',[-.5,0,.5]],['Lower left coefficient b',[1,-1]]],
   trials:[probe('Use a = −0.5 and b = 1.',0,0),probe('Use a = 0 with b = 1.',1,0),probe('Keep zero and switch b to −1.',1,1)],
   observe(a,b){
     const g=(a-1)/2,k=b?-1:1,kind=b?'Saddle':['Inward spiral','Linear center','Outward spiral'][a],roots=b?fix(g-1)+' and '+fix(g+1):fix(g)+' ± i';
     return result({g,k,kind,roots},[['System','x′ = ax − y, y′ = bx + ay'],['Trace',fix(2*g)],['Determinant',fix(g*g+k)],['Eigenvalues',roots],['Origin',kind]],
       'For this linear family the characteristic equation is (λ − a)² + b = 0. If b = 1 the roots form a complex pair. If b = −1 the two real roots straddle zero at all offered settings. A nonlinear system with purely imaginary linearized roots needs further analysis.','Separate the real and imaginary axes. Track where each eigenvalue lies.');
   },
   film:[[0,1],[0,0],[1,0],[2,0]],
   paint:({g,k,kind,roots},s)=>{
     const p=grid(2,2,-2,-2),points=k===1?[[g,-1],[g,1]]:[[g-1,0],[g+1,0]];
     return ['Real →     Imaginary ↑',s.intro?'a = '+fix(g)+' · b = '+k:roots+' · '+kind,p.chart+
       points.map(([x,y],j)=>dot(...p.pos(x,y),s.intro?11+7*s.glide:13,j?Gold:Cyan,White,3)).join('')];
   },
   guide:[opts(0,'At a = 0 and b = 1, what does the exact linear model predict?','Closed circles.|An attracting spiral.|A saddle.','The equations reduce to x′ = −y and y′ = x.','Differentiate the squared radius.')],
   transfer(i){
     const a=i+2,b=i%3+1,unstable=i%2;
     return specimen('A real linear system has eigenvalues '+(unstable?a:'−'+a)+' ± '+b+'i.',
       number('Find the angular frequency.',b,'rad per time','Use the magnitude of the imaginary component.','Identify the coefficient of i.'),
       pick(i,'What happens to small nonzero starts?',unstable?'They spiral outward.':'They spiral inward.',unstable?'They spiral inward.':'They spiral outward.','They stay at fixed radius.','The real part sets exponential growth or decay.','Read the horizontal coordinate.'));
   },
   advanced(i){
     const k=i+2;
     return specimen('A nonlinear planar model has linearized eigenvalues ±'+k+'i. Its exact radial equation is r′ = −r³ for r ≥ 0.',
       number('At radius 1/'+k+', give the denominator of the reduced unit fraction for the magnitude of the radial speed.',k**3,'denominator','Cubing the radius cubes the denominator.','Use the full radial equation.'),
       opts(i,'What does the full radial law add?','Every positive radius decreases toward zero.|All radii remain fixed.|The equilibrium repels.','The cubic term controls long-term decay even though linearization alone cannot decide it.','Check the radial derivative away from zero.'));
   }
 });

 // 05 • Numerical methods. Discrete steps are not continuous solutions.
 const showErr=x=>x===0?'0':x<.001?x.toExponential(3):fix(x);
 function stair(values,s,range,reference){
   const p=grid(values.length-1,range,0,Math.min(...values)<0?-range:0);
   const q=s.intro?s.glide*(values.length-1):values.length-1,j=Math.min(Math.floor(q),values.length-2),f=q-j;
   return p.chart+(reference?plot(p,reference,0,values.length-1,Cyan,4,'12 10'):'')+
     p.trace(values.map((v,i)=>[i,v]),Gold,5)+values.map((v,i)=>p.mark(i,v,Gold,'box')).join('')+
     (s.intro?beacon(...p.pos(q,values[j]*(1-f)+values[j+1]*f),White):'');
 }
 lesson('51',{
   title:'Step along a tangent',goal:'Apply an explicit Euler update from the current state and compare with the exact decay.',
   lines:['Our computer advances in discrete steps.','Begin with the slope right here.','Follow that tangent for one step.','Where does the estimate miss the curve?'],
   prediction:opts(0,'For y′ = −2y and y = 8, what slope does explicit Euler use now?','−16.|−2.|8.','Evaluate the rate at the current state before advancing.','Substitute eight into the rate law.'),
   reason:opts(1,'How is a rate turned into a step change?','Multiply by the time step.|Divide by the time step.|Replace the state by the rate.','Euler adds h times the rate to the old state.','Check units of state per time multiplied by time.'),
   controls:[['Step h in seconds',[.125,.25,.5,.75]],['Number of steps',[1,2,3,4]]],
   trials:[probe('Try one quarter second step.',1,0),probe('Take four quarter steps.',1,3),probe('Use two half-second steps.',2,1)],
   observe(a,b){
     const h=[.125,.25,.5,.75][a],n=b+1,t=h*n,values=[8];
     for(let i=0;i<n;i++)values.push(values[i]+h*(-2*values[i]));
     const end=values[n],exact=8*Math.exp(-2*t);
     return result({h,n,values,end,exact},[['Elapsed',t+' s'],['Euler states',values.map(fix).join(', ')],['Exact end',fix(exact)],['Absolute error',showErr(Math.abs(exact-end))]],
       'For y′ = −2y the explicit update is yₙ₊₁ = yₙ + h(−2yₙ). The exact solution 8 exp(−2t) stays positive. Dashed cyan is the exact curve. Gold squares are computed samples connected as a guide.','Compare runs ending at the same time. Is the step long enough to reach or cross zero artificially?');
   },
   film:[[0,0],[1,0],[1,2],[2,1]],
   paint:({h,n,values,end},s)=>['h = '+h+' s · '+n+' steps',s.intro?'Step index →     State ↑':'Euler endpoint '+fix(end),stair(values,s,8,t=>8*Math.exp(-2*h*t))],
   guide:[number('Starting at eight, what does one quarter-second step give?',4,'units','Add a quarter of −16 to eight.','Evaluate the slope before updating.')],
   transfer(i){
     const n=i+3,k=i%3+2;
     return specimen('Use Euler on y′ = −'+k+'y from y₀ = '+4*n+' with h = 1/'+(2*k)+'.',
       number('Find the estimate after two steps.',n,'units','Each update halves the current value.','Recompute the rate at the new state.'),
       opts(i,'Why would reusing the initial slope twice fail?','The derivative depends on the changing state.|Euler never uses a slope.|A new step always doubles the slope.','Explicit Euler samples the current rate at every start.','Compare the two starting states.'));
   },
   advanced(i){
     const n=i+2;
     const b=1+i%4; return specimen('With h = 1, advance y′ = t − y + '+b+' starting at time zero with y₀ = '+n+'.',
       number('What is the time-one estimate?',b,'units','Add the initial rate to the starting state. The state terms cancel.','Use t = 0 in the first slope.'),
       number('Change to half steps. Find the Euler value at time one.',(n+1+3*b)/4,'units','The half-time value is the average of the start and the constant source. Add half of the updated slope including both time and source.','Update both time and state before the second step.'));
   }
 });
 function integrate(y,h,method){
   if(method===0)return y+h*y;
   const k1=y,k2=y+h*k1/2;
   if(method===1)return y+h*k2;
   const k3=y+h*k2/2,k4=y+h*k3;
   return y+h*(k1+2*k2+2*k3+k4)/6;
 }
 lesson('52',{
   title:'Four slope calls',goal:'Compare explicit Euler, midpoint and classical fourth-order Runge–Kutta on identical time intervals.',
   lines:['One slope call costs one measurement.','Another method samples at the midpoint.','Four calls build a weighted step.','How much accuracy does that buy?'],
   prediction:opts(1,'When comparing methods on one interval, do equal step counts guarantee equal rate evaluation counts?','No, methods use different stages.|Yes, all steps cost one call.|Yes, exact solutions cost nothing.','Euler uses one rate call, explicit midpoint two and classical RK4 four.','Count rate calls within each step.'),
   reason:opts(0,'Which benchmark isolates numerical error for a known smooth model?','Compare to its exact value at the same end time.|Compare at two different end times.|Choose the longest output string.','Matching initial state, equation and final time makes endpoint errors comparable.','Control the model and elapsed time.'),
   controls:[['Method',['Euler','Midpoint','RK4']],['Steps to time one',[1,2,4,8]]],
   trials:[probe('Use four Euler steps.',0,2),probe('Compare two midpoint steps.',1,1),probe('Use one classical RK4 step.',2,0)],
   observe(a,b){
     const n=2**b,h=1/n,values=[1];
     for(let i=0;i<n;i++)values.push(integrate(values[i],h,a));
     const y=values[n],cost=n*[1,2,4][a],error=Math.abs(Math.E-y);
     return result({a,n,values,y,cost,error},[['Rate calls',cost],['Endpoint',y.toFixed(8)],['Exact exp(1)',Math.E.toFixed(8)],['Absolute error',showErr(error)]],
       'The equation is y′ = y, y(0) = 1. Explicit midpoint predicts a half step, then advances with that slope. RK4 samples at the start, twice at the middle and once at the end, with weights 1, 2, 2, 1 divided by six. Calls measure work here, not elapsed device time.','Compare equal call budgets before comparing equal step counts.');
   },
   film:[[0,0],[1,1],[2,0],[2,2]],
   paint:({a,n,values,cost,error},s)=>[['Euler','Midpoint','RK4'][a]+' · '+n+' steps',s.intro?'Compare at time one':cost+' calls · error '+showErr(error),stair(values,s,3,j=>Math.exp(j/n))],
   guide:[number('How many calls does one classical RK4 step require?',4,'calls','One at the start, two at the midpoint and one at the end.','Count both middle evaluations.')],
   transfer(i){
     const n=i+2;
     return specimen('You can afford '+8*n+' derivative calls. Classical RK4 costs four per step and explicit midpoint costs two.',
       number('How many full RK4 steps fit?',2*n,'steps','Use the budget divided by four.','Count derivative calls within a step.'),
       number('How many midpoint steps fit instead?',4*n,'steps','The midpoint method needs two calls per step.','Use the same total budget.'));
   },
   advanced(i){
     const n=i+3;
     return specimen('For y′ = y and y₀ = '+24*n+', compare one h = 1 RK4 step to an exact value of '+24*n+' exp(1).',
       number('Find the RK4 value.',65*n,'units','The RK4 multiplier at h = 1 is 1 + 1 + 1/2 + 1/6 + 1/24.','Form four stages or use the fourth-degree exponential polynomial.'),
       opts(i,'Can this example prove RK4 always wins per call?','No, performance depends on the problem and step.|Yes, higher order is always better.|Yes, every field is exponential.','A single smooth test cannot establish a universal cost ranking.','Check what changed and what was held fixed.'));
   }
 });
 lesson('53',{
   title:'The false oscillation',goal:'Use the numerical amplification factor to distinguish decay, oscillation, neutral alternation and growth.',
   lines:['Our exact signal decays smoothly.','The numerical dots begin alternating.','Make the step even longer.','Is that growing swing physically real?'],
   prediction:opts(2,'For positive decay constant k, y′ = −ky from a positive start. Can the exact solution go negative?','No, its exponential factor stays positive.|Yes, it must cross eventually.|Yes, changing step size changes the equation.','The exact solution is y₀ exp(−kt).','Separate numerical steps from the continuous equation.'),
   reason:opts(0,'When can explicit Euler alternate signs while still shrinking?','Its multiplier is between −1 and 0.|Its multiplier exceeds one.|Its multiplier equals one.','A negative sign reverses the state while magnitude below one reduces it.','Consider sign and magnitude separately.'),
   controls:[['Decay k per second',[1,2,3]],['Step h in seconds',[.25,.5,.75,1]]],
   trials:[probe('Use k = 2 and h = 0.75.',1,2),probe('Extend h to one.',1,3),probe('Keep h = 1 and raise k to three.',2,3)],
   observe(a,b){
     const k=a+1,h=(b+1)/4,g=1-k*h,values=seq(5,j=>g**j);
     const kind=g>0?'Positive decay':g===0?'Immediate collapse':g> -1?'Alternating decay':g===-1?'Neutral alternation':'Alternating growth';
     return result({k,h,g,values,kind},[['Euler factor',fix(g)],['Euler behavior',kind],['Step four',fix(values[4])],['Exact at that time',showErr(Math.exp(-4*k*h))]],
       'Euler multiplies by 1 − kh at each step. Its magnitude must be strictly below one for decay. Negative factors flip sign. Even a shrinking oscillation can be qualitatively wrong for this positive solution.','Move through the stability boundary while tracking sign and magnitude.');
   },
   film:[[0,0],[1,2],[1,3],[2,3]],
   paint:({k,h,g,values,kind},s)=>['k = '+k+' · h = '+h+' · gain '+fix(g),s.intro?'Step index →     Estimate ↑':kind,stair(values,s,Math.max(1,values[4]),j=>Math.exp(-k*h*j))],
   guide:[opts(2,'At k = 2 and h = 1, what happens?','The estimate alternates without shrinking.|The estimate approaches zero.|It stays at zero.','The multiplier is −1.','Evaluate one minus the product.')],
   transfer(i){
     const n=i+3,k=1+i%3;
     return specimen('Euler uses h = 1/'+n+' on y′ = −'+(2*n+k)+'y.',
       number('How much does kh exceed the decay stability threshold, as a multiple of 1/'+n+'?',k,'multiples','Subtract two from kh and express the remainder with the given denominator.','The boundary of |1 − kh| < 1 occurs at kh = 2.'),
       opts(i,'Which behavior appears from a positive start?','Alternating growth.|Alternating decay.|Positive decay.','The factor is more negative than minus one.','Examine the magnitude of the negative multiplier.'));
   },
   advanced(i){
     const n=i+3;
     return specimen('A diagonal two-rate system has decay constants 1 and '+n+'. Euler must damp both modes.',
       number('Write the strict upper step bound as 2/d. Find d.',n,'per second','The faster decay mode imposes the smaller allowable step.','Impose both multiplier inequalities.'),
       opts(i,'At that exact upper boundary, what happens to the fast mode?','Neutral sign alternation.|Exact exponential decay.|It vanishes immediately.','The fast multiplier equals negative one.','Evaluate the multiplier at the boundary.'));
   }
 });
 lesson('54',{
   title:'Approve the time step',goal:'Choose a positive and monotone update, then test whether it also meets an accuracy requirement.',
   lines:['The model must stay strictly positive.','A smaller step costs more updates.','Reject both overshoot and premature collapse.','Does a safe sign guarantee accuracy?'],
   prediction:opts(0,'For positive initial data, which Euler multiplier gives strict positive decay on every step?','Between zero and one, exclusively.|Between minus one and zero.|Exactly zero.','A zero multiplier collapses immediately. A negative one flips sign.','Require positivity at every finite step.'),
   reason:opts(1,'Does avoiding sign reversal certify a tight error tolerance?','No, the magnitudes can still be inaccurate.|Yes, every positive update is exact.|Yes, the signs fix the solution.','Qualitative behavior alone does not control error size.','Compare with the exact exponential at the same time.'),
   controls:[['Decay k per second',[1,1.5,2]],['Step h in seconds',[.25,.5,1,1.5]]],
   trials:[probe('Use k = 2 and h = 1.',2,2),probe('Halve h to 0.5.',2,1),probe('Halve h again to 0.25.',2,0)],
   observe(a,b){
     const k=[1,1.5,2][a],h=[.25,.5,1,1.5][b],g=1-k*h,exact=Math.exp(-k*h),error=Math.abs(exact-g);
     return result({k,h,g,exact,error},[['Euler after one',fix(g)],['Exact after one',fix(exact)],['Strict positive decay?',g>0&&g<1?'Yes':'No'],['One-step error',showErr(error)],['Error at most 0.05?',error<=.05?'Yes':'No']],
       'Start at one. An explicit Euler step has gain 1 − kh, compared to exp(−kh) exactly. Here the two requirements are strict positivity with decay and absolute error at most 0.05 on that one step. Changing h also changes the elapsed time.','Test the sign rule first. Then inspect the error independently.');
   },
   film:[[0,0],[0,1],[2,2],[1,3]],
   paint:({k,h,g,exact,error},s)=>{
     const X=v=>430+174*v,from=X(0);
     return ['k = '+k+' · step '+h+' s',s.intro?'One step from unity':'One-step error '+showErr(error),panel(43,85,714,280)+
       line(from,113,from,332,Gray,4,'8 8')+txt(from,344,'0',Gray,30)+
       txt(244,139,'Exact')+txt(244,250,'Euler')+
       line(from,172,X(exact),172,Cyan,14)+line(from,286,X(g),286,Gold,14)+dot(X(exact),172,11,White)+diamond(X(g),286,16,White)+
       (s.intro?dot(from+(X(g)-from)*s.glide,286,7,Gold):'')];
   },
   guide:[number('At k = 2 which listed step keeps the Euler result strictly positive and decreasing?',.25,'s','At a quarter second the factor is one half. The other options give zero or a negative factor.','Test the sign, not the separate accuracy target.')],
   transfer(i){
     const n=i+3;
     return specimen('For y′ = −y/'+n+' use positive whole-second Euler steps. Preserve strict positive decay.',
       number('What is the largest allowable step?',n-1,'s','Require 0 < 1 − h/'+n+' < 1. The highest whole second is one below the bound.','Exclude immediate zero.'),
       opts(i,'Why reject the next whole step?','The state collapses to zero.|The exact solution turns negative.|The multiplier becomes one.','A zero Euler gain contradicts strict positivity.','Substitute the next step.'));
   },
   advanced(i){
     const n=i+4;
     return specimen('A sensor obeys y′ = −y/'+n+'. Positive whole-second steps are available. Compare two policies for explicit Euler.',
       number('Largest step with decaying magnitude if sign changes are allowed?',2*n-1,'s','The magnitude condition is h strictly below '+2*n+'.','Solve |1 − h/'+n+'| < 1.'),
       number('How many of those steps still give strict positive decay?',n-1,'choices','The positive multiplier requires h below '+n+'. Count the positive integers.','A zero factor fails strict positivity.'));
   }
 });

 // 06 • Model critique. Dimensionless models isolate qualitative behavior.
 const wells=(z,t)=>z*Math.exp(t)/Math.sqrt(1+z*z*(Math.exp(2*t)-1));
 const saturate=(y,K,t)=>K*y*Math.exp(t)/(K+y*(Math.exp(t)-1));
 lesson('61',{
   title:'The split destination',goal:'Find all equilibria of a nonlinear rate law and identify the basins separated by an unstable state.',
   lines:['The controller has three balance points.','A small disturbance breaks the symmetry.','Try the opposite side as well.','Which starting states share a destination?'],
   prediction:opts(2,'For y′ = y − y³, which of these is an equilibrium?','Zero.|One half.|Two.','Factor the rate as y(1 − y²). Zero and both signs of one are roots.','Test whether the rate vanishes.'),
   reason:opts(0,'How can zero be an equilibrium yet repel nearby starts?','Exact balance persists while nearby rates point away.|All equilibria must attract.|Zero is not in the domain.','For small nonzero y, 1 − y² is positive. The derivative has the same sign as y.','Test small positive and negative starts.'),
   controls:[['Initial state',[-1.5,-1,-.5,0,.5,1,1.5]],['Elapsed time',[1,2,4]]],
   trials:[probe('Run one half for four units of time.',4,2),probe('Repeat from minus one half.',2,2),probe('Start exactly at zero.',3,2)],
   observe(a,b){
     const z=(a-3)/2,t=[1,2,4][b],end=wells(z,t),rate=z-z**3;
     return result({z,t,end,rate},[['Initial rate',fix(rate)],['State at selected time',fix(end)],['Long-run state',fix(Math.sign(z))]],
       'The law y′ = y(1 − y²) has stable equilibria at −1 and 1 and an unstable equilibrium at zero. A positive start stays positive and tends to one, with a reflected path for a negative start.','Try states on either side of each zero. Compare a finite endpoint with the limiting state.');
   },
   film:[[3,0],[4,0],[2,1],[6,2]],
   paint:({z,t,end},s)=>{
     const p=grid(4,2,0,-2);
     return ['y′ = y − y³ · start '+fix(z),s.intro?'Follow the field':'At time '+t+' · '+fix(end),p.chart+slopeField(p,y=>y-y**3,[-1.5,-1,-.5,0,.5,1,1.5])+track(p,u=>wells(z,u),0,t,s,Gold,'box')];
   },
   guide:[opts(2,'Which point separates the two attracting basins?','Zero.|Minus one.|One.','Changing the sign at zero changes the final destination.','Look for the unstable equilibrium.')],
   transfer(i){
     const n=i+2;
     return specimen('For y′ = y('+n*n+' − y²), start at a small positive state below one.',
       number('Which equilibrium is approached?',n,'state units','The rate is positive up to the positive square root and negative above it.','Factor the difference of squares.'),
       opts(i,'What if only the starting sign changes?','It approaches the negative equilibrium.|It still approaches the positive one.|It crosses through zero.','The rate is odd, so the trajectory reflects across zero.','Compare signs in the two central intervals.'));
   },
   advanced(i){
     const n=i+2;
     return specimen('Consider y′ = (y − '+n+')². Start slightly below or slightly above its repeated equilibrium.',
       number('Where does the rate vanish?',n,'state units','The repeated square vanishes only at its center.','Find the factor that becomes zero.'),
       opts(i,'How does this equilibrium behave?','It attracts from below and repels from above.|It attracts from both sides.|It repels from both sides.','The rate is positive on both sides. A zero derivative of the rate at equilibrium alone would be inconclusive.','Use signs instead of only the linearization.'));
   }
 });
 lesson('62',{
   title:'Zoom into balance',goal:'Compare the linearized and exact dynamics near a nonlinear equilibrium and quantify the discarded term.',
   lines:['Zoom into a stable operating point.','A tangent replaces the curved rule.','Now start farther from balance.','How much does the neglected term matter?'],
   prediction:opts(2,'For y′ = y(1 − y), put y = 1 + e. Which is the linearized error law near one?','e′ = −e.|e′ = e.|e′ = −1.','Expanding gives −e − e². Retain the term linear in e.','Substitute the displaced state first.'),
   reason:opts(0,'Why test the approximation at several starting offsets?','The omitted term scales with the squared offset.|A local approximation is exact everywhere.|The canonical equilibrium moves every time.','Larger offsets can magnify the neglected nonlinear contribution.','Compare the discarded term before and after doubling the offset.'),
   controls:[['Initial y',[.1,.5,.9,1.1,1.5,2]],['Elapsed time',[.5,1,2]]],
   trials:[probe('Use 0.9 for one time unit.',2,1),probe('Compare a start of 0.5.',1,1),probe('Start farther below at 0.1.',0,1)],
   observe(a,b){
     const y=[.1,.5,.9,1.1,1.5,2][a],t=[.5,1,2][b],exact=saturate(y,1,t),linear=1+(y-1)*Math.exp(-t);
     return result({y,t,exact,linear},[['Exact',fix(exact)],['Linear estimate',fix(linear)],['Endpoint error',showErr(Math.abs(linear-exact))],['Omitted initial rate magnitude',fix((y-1)**2)]],
       'The exact solution is y₀ exp(t)/(1 + y₀(exp(t) − 1)). Around y = 1, write e = y − 1. Dropping −e² gives e′ ≈ −e and a local estimate 1 + e₀ exp(−t). Initial rate error and later state error are different measurements.','Compare small and large offsets at the same horizon.');
   },
   film:[[2,0],[3,1],[1,1],[0,2]],
   paint:({y,t,exact,linear},s)=>{
     const p=grid(2,2);
     return ['Start '+y+' · time '+t,s.intro?'Solid exact · dashed local':'Error '+showErr(Math.abs(exact-linear)),
       p.chart+track(p,u=>saturate(y,1,u),0,t,s)+track(p,u=>1+(y-1)*Math.exp(-u),0,t,s,Gold,'box')];
   },
   guide:[number('When the starting offset magnitude rises from 0.1 to 0.5, by what factor does the omitted rate magnitude grow?',25,'times','The offset is five times larger and its square is twenty-five times larger.','Square the ratio of offset magnitudes.')],
   transfer(i){
     const k=i+2,n=i%4+2;
     return specimen('For e′ = −'+k+'e − e², the error begins at 1/'+n+'. A local model uses only the linear term.',
       number('What is the omitted rate magnitude as a fraction of the linear magnitude? Give the denominator of the reduced unit fraction.',n*k,'denominator','The ratio is |e| divided by '+k+'.','Divide the squared offset by the magnitude of the linear term.'),
       opts(i,'How does that ratio change if the offset doubles?','It doubles.|It quadruples.|It stays fixed.','The numerator grows fourfold while the denominator doubles.','Scale numerator and denominator separately.'));
   },
   advanced(i){
     const n=i+2;
     return specimen('Near an equilibrium the two possible laws are e′ = '+n+'e³ and e′ = −'+n+'e³.',
       number('At e = 0.5, how far apart are the two rates?',n/4,'units per time','The two rates have opposite signs and equal magnitude. Add both magnitudes.','Cube the offset first.'),
       opts(i,'Can linearization distinguish their stability?','No, the cubic signs determine opposite behavior.|Yes, both are attracting.|Yes, both are repelling.','Positive cubic feedback repels from both sides. Negative cubic feedback attracts from both.','Test the original rates on either side of zero.'));
   }
 });
 lesson('63',{
   title:'Where equilibria collide',goal:'Track how a small parameter change can shift or remove equilibria and quantify sensitivity.',
   lines:['A dial changes the entire rate law.','Two fixed points move together.','At one setting they merge.','Can a smaller adjustment remove both?'],
   prediction:opts(0,'For x′ = μ − x², how many real equilibria exist at μ = 4?','Two.|One.|None.','The zero-rate condition gives x = −2 or 2.','Include both real square roots.'),
   reason:opts(1,'Why can the equilibrium count change at μ = 0?','The two roots meet and disappear below zero.|A negative parameter has two real square roots.|The equation stops depending on x.','A square is nonnegative, so the zero-rate condition has no real root for negative μ.','Move a horizontal line through a parabola.'),
   controls:[['Parameter μ',[-1,0,.25,1,4]],['Inspect state x',[-1,0,1]]],
   trials:[probe('Choose μ = 0.25 at state zero.',2,1),probe('Reduce the parameter to zero.',1,1),probe('Move below the threshold.',0,1)],
   observe(a,b){
     const m=[-1,0,.25,1,4][a],x=b-1,rate=m-x*x,roots=m<0?[]:m===0?[0]:[-Math.sqrt(m),Math.sqrt(m)];
     return result({m,x,rate,roots},[['Rate here',fix(rate)],['Equilibria',roots.map(fix).join(', ')||'None'],['Distinct roots',roots.length],['Positive branch sensitivity',m>0?fix(1/(2*Math.sqrt(m))):'No regular positive branch']],
       'For μ > 0 the positive equilibrium attracts and the negative one repels. The derivative of √μ is 1/(2√μ), which grows sharply near zero. The merged equilibrium is one-sided. A negative μ leaves no real equilibrium.','Check both sides of the merger and compare the positive-branch sensitivities.');
   },
   film:[[4,0],[3,2],[1,0],[0,1]],
   paint:({m,x,rate,roots},s)=>{
     const p=grid(2,4,-2,-5),u=s.intro?x-.75+1.5*s.glide:x;
     return ['Rate = '+fix(m)+' − x² · probe '+fix(x),s.intro?'Find the zero crossings':'At probe · '+fix(rate)+' · roots '+roots.length,
       p.chart+plot(p,z=>m-z*z,-2,2)+roots.map(r=>p.mark(r,0,Gold,'open')).join('')+p.mark(u,m-u*u,White,'box')];
   },
   guide:[number('At μ = 0.25 how far apart are the two equilibria?',1,'state units','The roots are −0.5 and 0.5.','Subtract the negative root from the positive root.')],
   transfer(i){
     const n=i+2;
     return specimen('A system obeys x′ = μ − x² with μ initially '+n*n+'. Raise μ to '+(n+1)**2+'.',
       number('What is the new distance between equilibria?',2*(n+1),'units','Twice the square root gives the separation.','Compute both new roots.'),
       opts(i,'Which branch attracts?', 'The positive one.|The negative one.|Neither.','The derivative of the rate is −2x, negative on the positive branch.','Check the slope of the rate function.'));
   },
   advanced(i){
     const n=i+2;
     return specimen('Compare the positive equilibrium √μ at μ = 1 and at μ = 1/'+n*n+'.',
       number('How many times larger is its local parameter sensitivity at the smaller μ?',n,'times','Compare the derivatives 1/(2√μ) at both settings.','Find the derivative ratio, not the ratio of the equilibrium heights.'),
       opts(i,'Is linear extrapolation trustworthy through μ = 0?','No, the positive branch ends there.|Yes, the sensitivity stays bounded.|Yes, the branch becomes negative.','The derivative is unbounded approaching zero and no real equilibrium exists below it.','Check existence before extrapolating.'));
   }
 });
 lesson('64',{
   title:'The forecast horizon',goal:'Derive a relative-error limit for a linearized forecast and revise the horizon when the starting state changes.',
   lines:['The simple forecast predicts repeated doubling.','Our reference curve slows near capacity.','Compare both at each scheduled check.','When should the simple forecast retire?'],
   prediction:opts(0,'For y′ = y(1 − y/100) with 0 < y < 100, how does y′ = y compare at that state?','It predicts faster growth.|It predicts slower growth.|It predicts exactly the same rate.','The omitted negative quadratic term reduces the full rate.','Compare the right sides at the same positive y.'),
   reason:opts(2,'What is required to call a local forecast acceptable?','A stated error metric, tolerance and time interval.|Agreement only at the initial time.|A larger plotting window.','An approximation can start well and later diverge. Translate the tolerance into a checkable decision.','Specify what counts as close and for how long.'),
   controls:[['Initial state',[1,3,5,10]],['Elapsed doubling intervals',[0,1,2,3,4]]],
   trials:[probe('Use start three and two intervals.',1,2),probe('Extend to three intervals.',1,3),probe('Keep three intervals and start at one.',0,3)],
   observe(a,b){
     const y=[1,3,5,10][a],factor=2**b,local=y*factor,exact=100*local/(100+y*(factor-1)),pct=y*(factor-1),ok=pct<=10;
     return result({y,b,local,exact,pct,ok},[['Linear forecast',local],['Full model',fix(exact)],['Relative error vs full',pct+'%'],['At most 10%?',ok?'Yes':'No']],
       'Time is measured in blocks of ln(2). At block n the linear forecast L is y₀2ⁿ and the full logistic reference is L/(1 + y₀(2ⁿ − 1)/100). Relative error (L − full)/full is y₀(2ⁿ − 1) percent. It grows with time, so an endpoint pass covers all earlier checks here.','Locate the first failed check for a fixed start, then vary the start at the same horizon.');
   },
   film:[[1,1],[2,2],[3,3],[3,4]],
   paint:({y,b,pct},s)=>{
     const p=grid(4,y*16),u=s.intro?Math.min(4,b-.9+.9*s.glide):b,full=t=>saturate(y,100,t*Math.LN2);
     return ['Start '+y+' · interval '+b,s.intro?'Solid full · dashed local':'Relative error '+pct+'% · limit 10%',
       p.chart+plot(p,full,0,4)+plot(p,x=>y*2**x,0,4,Gold,5,'12 8')+p.mark(u,full(u),White)+p.mark(u,y*2**u,Gold,'box')];
   },
   guide:[number('From a start of three, what is the last whole interval that keeps error at most ten percent?',2,'intervals','At interval two the relative error is 9%. At interval three it reaches 21%.','Use both sides of the threshold.')],
   transfer(i){
     const n=i+2,k=i%3+1;
     return specimen('A logistic reference with capacity '+100*n+' starts at '+n*k+'. After three doubling intervals a local exponential gives eight times the start. Relative error is start × (8 − 1) divided by capacity.',
       number('Give the relative error as a percent.',7*k,'%','Multiply the stated fraction by 100.','Distinguish the fraction from the percentage.'),
       pick(i,'Is that horizon justified at a 10% tolerance?',k===1?'Yes, the error is within tolerance.':'No, the horizon must shrink.',k===1?'No, the horizon must shrink.':'Yes, the error is within tolerance.','No decision is possible with the given metric.','Compare the calculated percentage with the declared tolerance.','Equality would pass this test.'));
   },
   advanced(i){
     const n=i+2,k=2+i%4;
     return specimen('At the scheduled horizon the local model multiplies the start by '+(k+1)+'. Relative error against the full model is start × '+k+' divided by capacity '+(10*n*k)+'.',
       number('What is the largest starting value meeting a 10% relative tolerance?',n,'units','Solve start × '+k+' ≤ 0.1 × capacity.','Convert the percentage to a fraction first.'),
       opts(i,'What if the true capacity is lower than assumed?','The allowed starting value must decrease.|The allowed starting value increases.|The local model becomes exact.','A smaller capacity increases the relative error at fixed start and horizon.','Trace the denominator of the error formula.'));
   }
 });
})(typeof window==='undefined'?globalThis:window);
