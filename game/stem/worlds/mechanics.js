/* Mechanics · The calibration line. All rigs are virtual. SI values are
   calculated independently of the camera scale and playback rate. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A test cart crosses two gates.|The ruler reads in centimeters.|Our clock counts thousandths of a second.|Which units should the speed display use?',
  12:'The cart moves past the first marker.|A recorder plots position against time.|Watch the trace while the cart waits.|What does a downward slope mean?',
  13:'A cart rolls down the rail.|A brief push changes its speed.|Compare one instant with the whole run.|Which measurement describes the finish?',
  14:'The shuttle leaves its home station.|It waits beside a signal tower.|Then it travels back toward home.|Can the graph recover its journey?',
  21:'Two cables pull a floating platform.|One pulls east across the basin.|The second can change its heading.|Which way does the combined force point?',
  22:'A cart glides through the test hall.|Two sensors measure opposing forces.|The readings come into balance.|What happens to the moving cart?',
  23:'A crate rests on a level deck.|An overhead cable takes some weight.|Trace every force on the crate.|What will the deck scale read?',
  24:'A sled enters a sloping test track.|The track angle can change.|We can change the surface independently.|Which speed trace will it follow?',
  31:'A cable pulls the cargo sled.|Drag converts some energy into heat.|Compare the work of both forces.|How much motion does the sled gain?',
  32:'A bumper slows a passing cart.|A sensor records force over time.|Stretch that contact into a longer pulse.|Must the momentum change be larger?',
  33:'Two carts approach from opposite directions.|One carries the heavier load.|Compare the arrows before contact.|Can moving carts have zero total momentum?',
  34:'Two sensors record a cart collision.|One trial sends the carts apart.|Another leaves the carts joined.|Which quantities survived each collision?',
  41:'A handle turns a heavy wheel.|Slide the force along the handle.|Now turn the push toward the axle.|What controls the turning effect?',
  42:'Two masses ride a rotating platform.|A motor draws them toward the center.|The axle adds no external torque.|How does the spin change?',
  43:'Two wheels turn at matching speeds.|Their masses sit at different radii.|Now change the rotation rate.|Which wheel stores more energy?',
  44:'A loaded wheel settles toward one side.|We can shift a balancing mass.|Check the turning effect about the axle.|Will balance also stop a spinning wheel?',
  51:'A probe rises above a small moon.|Track its distance from the center.|Compare two different probe masses.|Which changes the local gravitational acceleration?',
  52:'A pendulum marks time in the tower.|The swing begins close to vertical.|Try a longer suspension and compare.|How does the period change?',
  53:'A spring carries a moving sensor.|A damper resists the motion.|Compare a bounce with a slow return.|Does more damping always settle it sooner?',
  54:'The recorder marks each positive peak.|The next peak arrives slightly lower.|Measure the time between matching peaks.|What decay rate explains the change?',
  61:'Two carriers share a single rope.|One end moves through the pulley.|Count the strands supporting each carrier.|Must both carriers travel equally far?',
  62:'A bead moves on a straight guide.|A spring pulls toward the center.|Compare motion energy and stored energy.|How can their difference predict acceleration?',
  63:'The simulation advances in small time steps.|It reads position and velocity together.|Repeat that update on an ideal spring.|Should the orbit keep getting wider?',
  64:'Two simulations start from the same spring.|They update in a different order.|Let both models run for several cycles.|Which energy record can we trust?'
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
 const mix=(a,b,u)=>add(mul(a,1-u),mul(b,u)),O=[0,0];
 const fmt=x=>Number(x.toFixed(4)),pair=a=>'('+a.map(fmt).join(', ')+')';
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const aqua='#79fbeb',amber='#ffcc71',white='#f1fcff',rose='#ffacbb',edge='#5f92b2',navy='#021427',glass='@pane';
 const p=v=>v.map(fmt).join(',');
 const line=(a,b,c=aqua,d=5,dash='none')=>`<path d="M${p(a)} L${p(b)}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const region=(points,c=aqua,fill=glass,d=4)=>`<path d="M${points.map(p).join(' L')} Z" fill="${fill}" stroke="${c}" stroke-width="${d}"/>`;
 const panel=(x,y,w,h,c=edge,fill=navy,r=13)=>`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${fill}" stroke="${c}" stroke-width="3" rx="${r}"/>`;
 const circle=([x,y],r,c=aqua,fill=navy,d=3)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" stroke="${c}" stroke-width="${d}" fill="${fill}"/>`;
 const label=(x,y,t,c=white,d=31)=>`<text x="${fmt(x)}" y="${fmt(y)}" font-size="${d}" fill="${c}" stroke="${navy}" stroke-width="5" paint-order="stroke" text-anchor="middle">${clean(t)}</text>`;
 const group=(body,transform)=>`<g transform="${transform}">${body}</g>`;
 const fade=(body,f)=>`<g opacity="${fmt(f)}">${body}</g>`;
 const point=(a,c=aqua)=>circle(a,11,c)+circle(a,6,c,c,2);
 const mark=(a,c=amber)=>region([[-12,0],[0,12],[12,0],[0,-12]].map(t=>add(t,a)),c,navy)+circle(a,3,c,c);
 function arrow(a,b,c=aqua,width=6){
   const d=add(b,mul(a,-1)),length=Math.hypot(...d);
   if(length<5)return point(b,c);
   const v=mul(d,Math.min(20,length*.55)/length),base=add(b,mul(v,-1)),n=mul([-v[1],v[0]],.47);
   return line(a,base,c,width)+region([b,add(base,n),add(base,mul(n,-1))],c,c,2);
 }
 const lerp=(a,b,t)=>a+(b-a)*t;
 const pulse=(a,u,c=amber)=>fade(circle(a,15+28*u,c,'none',4),1-u);
 const graph=(pts,c=aqua,d=5,dash='none')=>`<polyline points="${pts.map(p).join(' ')}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const curve=(n,fn,c,d,dash)=>graph(seq(n+1).map(i=>fn(i/n)),c,d,dash);
 const axes=(x,y,width,height)=>line([x,y-height],[x,y],white,3)+line([x,y],[x+width,y],white,3)+
   seq(3).map(i=>line([x,y-(i+1)*height/4],[x+width,y-(i+1)*height/4],edge,1.6,'4 8')).join('');
 const rail=(left,right,y)=>panel(left,y,right-left,16,edge,'@metal',4)+seq(11).map(i=>line([left+(i+.5)*(right-left)/11,y+18],[left+(i+.5)*(right-left)/11-9,y+29],edge,3)).join('');
 const pos=(x,y,d=0)=>'translate('+p([x,y])+') rotate('+fmt(d)+')';
 function cart(x,y,c=aqua,spin=0){
   const wheel=j=>group(circle([0,0],15,white,navy)+circle([0,0],5,edge,c)+line([0,0],[11,0],c,3),pos(j,-15,spin));
   return group(panel(-39,-56,78,34,c,c===aqua?glass:'@brass',7)+panel(-28,-67,37,10,white,'@metal',2)+
     line([-45,-24],[45,-24],c,7)+wheel(-24)+wheel(24),pos(x,y));
 }
 const bob=(a,r=23,c=amber)=>circle(a,r,c,c===amber?'@brass':glass,4)+circle(add(a,[-r*.3,-r*.35]),r*.19,white,white,1);
 const spring=(x,y,right)=>line([x,y],[x+18,y],edge,6)+graph(seq(25).map(i=>[lerp(x+18,right-15,i/24),y+(i===0||i===24?0:i%2?17:-17)]),aqua,4)+line([right-15,y],[right,y],edge,5);
 const rotor=(x,y,r,degrees)=>group(circle(O,r,aqua,navy,7)+circle(O,r-9,edge,'none',2)+
   seq(8).map(i=>line(O,[r*Math.cos(i*Math.PI/4),r*Math.sin(i*Math.PI/4)],edge,7)).join('')+
   line([-r,0],[r,0],aqua,8)+circle(O,16,white,'@metal')+mark([r,0]),pos(x,y,degrees));
 const two=x=>Math.round(x*100)/100;
 const signed=x=>x>0?'+'+x:String(x);
 function stage(id,body){
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#124463"/><stop offset="1" stop-color="#08152c"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!metal" x2=".08" y2="1"><stop stop-color="#e7f7ff"/><stop offset=".48" stop-color="#547d95"/><stop offset="1" stop-color="#0b2345"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    <pattern id="!stars" width="103" height="119" patternUnits="userSpaceOnUse"><circle cx="12" cy="4" r="1.6" fill="#b8d6fa" opacity=".35"/><circle cx="78" cy="52" r="1" fill="#95ccef" opacity=".46"/></pattern>`;
   const field=`<rect width="800" height="450" fill="@sky"/><rect width="800" height="450" fill="@stars"/>`+
     fade([322,336,369].map(r=>circle([400,230],r,edge,'none',1)).join(''),.22);
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','me'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#me'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U02-P01-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Mechanics',lines:lines[n].split('|'),
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),
     draw({time=0,mode='intro',values={},data,motion=true}={}){
       const t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4)),intro=mode==='intro';
       const u=intro&&motion?Math.min(1,(t-k*4)/4):1;
       return stage(n,paint({intro,k,u,m:(data||mission.experiment(values)).model}));
     }};
 }
 // 1 · Gate timing. All horizontal motion uses right as positive.
 const unitsRule=i=>Q(i,'Why convert both measurements before dividing?',
   'The result must have meters above seconds.','A change of units accelerates the cart.','A clock measures distance.',
   'One meter is 100 cm and one second is 1000 ms. Unit conversion preserves the physical quantity.','Check the numerator and denominator separately.');
 function gate(i,back){
   const v=i+2,t=100*(1+i%8),cm=v*t/10;
   return story(back?`A cart covers ${cm} cm at a constant ${v} m/s. A display reads in milliseconds.`:
     `A timing rig records ${cm} centimeters of travel in ${t} milliseconds.`,
     back?N('Elapsed time on the display?',t,'ms','Divide meters by speed before converting seconds to milliseconds.','Convert centimeters to meters first.'):
       N('Mean speed in SI units?',v,'m/s','Divide the converted distance by the converted duration.','One second has a thousand milliseconds.'),
     back?Q(i,'If the clock reports twice the true duration, what happens to the inferred speed at fixed distance?','It halves.','It doubles.','It stays fixed.',
       'Time is the denominator in distance divided by elapsed time.','Check a unit distance first.'):unitsRule(i));
 }
 city(11,{
   title:'Through the timing gates',goal:'Use dimensions to convert a pair of sensor readings into a physical speed.',
   prediction:Q(1,'Which unit measures speed?','Meters per second','Seconds per meter','Meters per second squared',
     'Speed measures distance per elapsed time.','Ask how far the cart moves in one second.'),
   reason:unitsRule(0),
   controls:[range('gap','Gate gap',['100 cm','150 cm','200 cm']),range('time','Travel time',['250 ms','500 ms','1000 ms'])],
   trials:[T('Time 150 cm in 500 ms.',{gap:1,time:1}),T('Use the same gap in 250 ms.',{gap:1,time:0}),T('Extend the track to 200 cm.',{gap:2,time:0})],
   experiment(v){const d=1+(v.gap||0)/2,t=.25*2**(v.time||0);
     return lab({d,t},[['Gap',d+' m'],['Duration',t+' s'],['Mean speed',d/t+' m/s']],
       'Hold the gate gap steady while changing the timer.','The gate beam responds when the same cart marker crosses each gate. The motion is straight without reversal. Convert cm to m by dividing by 100 and ms to seconds by dividing by 1000.');},
   guide:[N('What mean speed covers 150 cm in 500 ms?',3,'m/s','1.5 m divided by 0.5 s gives 3 m/s.','Convert both readings.')],
   transfer:i=>gate(i,false),advanced:i=>gate(i,true),
   paint({intro,k,u,m}){
     const end=intro?611:146+252*m.d,x=intro?92+610*(k+u)/4:end;
     return rail(51,749,294)+[146,end].map(j=>panel(j-24,91,48,46,edge,'@metal')+line([j,139],[j,292],aqua,4,'5 6')).join('')+
       cart(x,293,aqua,(x-146)*180/Math.PI/15)+line([146,353],[end,353],amber,5)+
       label((146+end)/2,405,intro?'Gate spacing':100*m.d+' cm',amber)+label(400,66,intro?'Timer':m.t*1000+' ms');
   }
 });
 const slopeRule=i=>Q(i,'What does slope on a position versus time graph measure?','Velocity','Distance from zero','Change in velocity per second',
   'Divide the change in position by the change in time. A straight segment has a constant slope.','Check the axis units.');
 function slopeCase(i,review){
   const x=4+i,dt=2+i%4,v=[2,0,-3][i%3],y=x+v*dt;
   return story(review?`A cart follows a straight position trace from (${dt} s, ${x} m) to (${dt*2} s, ${y} m). A new origin is placed ${x+1} m to the right of the old one.`:
     `The position graph is a straight segment from (${dt} s, ${x} m) to (${dt*2} s, ${y} m).`,
     N('Signed velocity during that segment?',v,'m/s','Use final position minus initial position over elapsed time. A fixed shift cancels.','Use differences on both axes.'),
     review?N('Final position in the shifted frame?',y-x-1,'m','Subtract the new origin coordinate from the original reading.','The new origin itself should read zero.'):
       Q(i,'What is the motion?',v>0?'Rightward':v<0?'Leftward':'At rest',...['Rightward','Leftward','At rest'].filter(x=>x!==(v>0?'Rightward':v<0?'Leftward':'At rest')),
         'Right is positive. The slope gives the direction, regardless of the position sign.','Check increasing, decreasing or constant position.'));
 }
 city(12,{
   title:'Reading the runway trace',goal:'Separate the height of a position trace from the direction and speed it records.',
   prediction:Q(0,'A position trace stays horizontal above zero. What is the cart doing?','Waiting at a positive position','Accelerating','Moving steadily right',
     'Fixed position means zero velocity.','Inspect the change in height.'),
   reason:slopeRule(1),
   controls:[sel('line','Second leg',['Continue','Wait','Return']),range('cursor','Read time',['1 s','3 s','4 s'])],
   trials:[T('Read a waiting cart at three seconds.',{line:1,cursor:1}),T('Replace the wait by a return.',{line:2,cursor:1}),T('Inspect the last point.',{line:2,cursor:2})],
   experiment(v){const line=v.line||0,t=[1,3,4][v.cursor||0],r=1-line,x=t<2?t:2+r*(t-2);
     return lab({t,r,x},[['At 0 s','0 m'],['At 2 s','2 m'],['At 4 s',2+2*r+' m'],['Cursor position',x+' m'],['Velocity on this leg',(t<2?1:r)+' m/s']],
       'Compare position and slope on the second leg.','Right is positive. The graph uses ideal straight segments, omitting the short transition at the corner. At the final point the speed reading uses the incoming leg. A negative slope indicates travel left.');},
   guide:[N('The cart moves from 2 m to 0 m between 2 s and 4 s. Signed velocity?',-1,'m/s','A change of −2 m in 2 s gives −1 m/s.','Subtract positions in time order.')],
   transfer:i=>slopeCase(i,false),advanced:i=>slopeCase(i,true),
   paint({intro,k,u,m}){
     const t=intro?k+u:m.t,segments=intro?[[0,0],[2,2],[3,2],[4,0]]:[[0,0],[2,2],[4,2+2*m.r]],v=intro?t<2?t:t<3?2:2*(4-t):m.x;
     const xy=([t,x])=>[166+t*122,373-46*x];
     return rail(86,709,125)+cart(166+v*122,125,aqua,v*122*180/Math.PI/15)+axes(166,373,492,196)+graph(segments.map(xy))+
       line([xy([t,v])[0],373],xy([t,v]),amber,4,'6 7')+mark(xy([t,v]))+label(89,188,'m')+label(650,422,'4 s')+label(166,422,'0 s');
   }
 });
 const velocityRule=i=>Q(i,'What separates final velocity from average velocity?',
   'One samples an instant, the other spans the interval.','Both must be positive.','Only average velocity has direction.',
   'Constant acceleration changes velocity linearly. The average is halfway between the endpoints in this model.','Decide which time is being measured.');
 function accelerate(i,review){
   const v=3+i,a=i%2?-1:2,t=2+i%3,f=v+a*t;
   return story(review?`A cart changes velocity uniformly from ${v} to ${f} m/s over ${t} s.`:
     `A cart begins at ${v} m/s and accelerates at ${a} m/s² for ${t} s. Acceleration is constant.`,
     review?N('What acceleration fits?',a,'m/s²','Divide the velocity difference by elapsed time.','Subtract the starting velocity.'):
       N('Final velocity?',f,'m/s','Add acceleration times duration to the initial velocity.','Compute the signed change first.'),
     N('Displacement over this interval?',t*(v+f)/2,'m','Integrate the straight velocity trace as a trapezoid.','Use the average of the two endpoint velocities.'),velocityRule(i));
 }
 city(13,{
   title:'One instant or the whole run?',goal:'Connect the slope of velocity to acceleration and the area under velocity to displacement.',
   prediction:Q(1,'A cart speeds up uniformly to the right. How does final speed compare with mean speed?','Higher','Equal','Lower',
     'The earlier speeds are all smaller.','Compare the first and last readings.'),
   reason:velocityRule(2),
   controls:[range('a','Acceleration',['−1 m/s²','0 m/s²','1 m/s²']),range('t','Elapsed time',['1 s','2 s','3 s'])],
   trials:[T('Accelerate for two seconds.',{a:2,t:1}),T('Extend the run to three.',{a:2,t:2}),T('Use negative acceleration for three seconds.',{a:0,t:2})],
   experiment(v){const a=(v.a||0)-1,t=1+(v.t||0),f=3+a*t,x=t*(3+f)/2;
     return lab({a,t,f,x},[['Initial velocity','3 m/s'],['Final velocity',f+' m/s'],['Average velocity',(3+f)/2+' m/s'],['Displacement',x+' m']],
       'Change acceleration while keeping initial velocity fixed.','With constant acceleration a, velocity is v₀ + at. Signed area under the velocity graph gives displacement. The average of the two endpoint velocities works here because the graph is straight.');},
   guide:[N('From 3 m/s with acceleration 1 m/s² for 3 s, what is final velocity?',6,'m/s','The velocity increases by 3 m/s.','Add the signed change.')],
   transfer:i=>accelerate(i,false),advanced:i=>accelerate(i,true),
   paint({intro,k,u,m}){
     const t=intro?.75*(k+u):m.t,a=intro?1:m.a,x=3*t+.5*a*t*t,pos=131+166*t,y=356-29*(3+a*t);
     return rail(66,740,119)+cart(110+42*x,118,aqua,x*42*180/Math.PI/15)+axes(131,356,531,193)+
       region([[131,356],[131,269],[pos,y],[pos,356]])+line([131,269],[pos,y],aqua,6)+mark([pos,y])+
       label(74,192,'m/s')+label(400,421,intro?'Elapsed time':t+' s',amber);
   }
 });
 function itinerary(i,rev){
   const a=5+i,b=1+i%4,t=2+i%3,wait=1+i%2,x=rev?b:-b;
   return story(`A shuttle starts at 0 m, reaches ${a} m in ${t} s, waits ${wait} s, then ends at ${x} m after another 2 s. Each moving leg has constant velocity.`,
     N('Total distance?',a+(a-x),'m','Add the lengths of the outward and return legs.','A reversal does not erase distance already traveled.'),
     N(rev?'Signed return velocity?':'Overall displacement?',rev?(x-a)/2:x,rev?'m/s':'m','Displacement is endpoint change. A leg velocity divides its own change by its own time.','Keep the return sign.'),
     Q(i,'If the wait doubles, which quantity necessarily decreases?', 'Average speed over the trip','Path length','Return speed',
       'The same path takes more time while both moving legs are unchanged.','Include the stationary interval in the clock.'));
 }
 city(14,{
   title:'The shuttle log',goal:'Reconstruct a piecewise route and compare total distance with displacement.',
   prediction:Q(1,'Can a round trip have nonzero distance but zero displacement?','Yes','No','Only if the cart waits.',
     'Displacement ignores the path between identical endpoints.','Mark the start and finish.'),
   reason:slopeRule(0),
   controls:[range('wait','Hold at tower',['1 s','2 s','3 s']),sel('end','Last position',['0 m','2 m','−2 m'])],
   trials:[T('Wait three seconds before returning home.',{wait:2,end:0}),T('Continue past home.',{wait:2,end:2}),T('Keep that route and shorten the wait.',{wait:0,end:2})],
   experiment(v){const t=1+(v.wait||0),x=[0,2,-2][v.end||0],length=8-x;
     return lab({t,x},[['Waypoints (s, m)','(0, 0), (2, 4), ('+(2+t)+', 4), ('+(4+t)+', '+x+')'],['Distance',length+' m'],['Displacement',x+' m'],['Mean speed',two(length/(4+t))+' m/s'],['Mean velocity',two(x/(4+t))+' m/s']],
       'Compare routes at the same waiting time.','Each leg is straight and uniform. The idealized corners omit short acceleration periods. For mean speed divide total distance by all elapsed time. Mean velocity uses signed displacement. Averages round to hundredths.');},
   guide:[N('From 0 m to 4 m and back past home to −2 m, how far?',10,'m','The six-meter return adds to the four-meter outward leg.','Count both legs in full.')],
   transfer:i=>itinerary(i,false),advanced:i=>itinerary(i,true),
   paint({intro,k,u,m}){
     const wait=intro?2:m.t,x=intro?0:m.x,q=intro?k<2?2*(k+u):k+2+u:4+wait,z=q<=2?2*q:q<2+wait?4:4+(q-2-wait)*(x-4)/2;
     const xy=([t,s])=>[141+t*75,298-s*32],end=xy([q,z]);
     return rail(85,738,108)+panel(600,19,33,87,edge,'@metal')+cart(291+78*z,108,aqua,78*z*180/Math.PI/15)+
       axes(141,365,535,208)+line([141,298],[669,298],edge,3,'7 6')+
       graph([[0,0],[2,4],[2+wait,4],[4+wait,x]].map(xy))+mark(end)+label(83,179,'m')+
       label(400,424,intro?'Time →':'Wait '+wait+' s  ·  end '+x+' m',amber);
   }
 });
 // 2 · Ideal force sensors in inertial frames.
 const forceRule=i=>Q(i,'Which vector points in the acceleration direction for positive mass?',
   'The nonzero net force','Always the velocity','Whichever force was applied last',
   'Newton’s second law gives acceleration as net force divided by mass in an inertial frame.','Combine all external forces first.');
 function cable(i,rev){
   const k=2+i,m=1+i%4,p=3*k*m,q=4*k*m,opp=rev?2*k*m:0;
   return story(`A ${m} kg platform experiences ${p+opp} N east, ${q} N north${rev?' and '+opp+' N west':''}. Other forces balance.`,
     N('Magnitude of the resultant force?',5*k*m,'N','Resolve east and west first. Square the two perpendicular net components, add and take the positive root.','Only perpendicular components enter the right-triangle rule.'),
     N(rev?'North acceleration?':'Magnitude of acceleration?',rev?4*k:5*k,'m/s²','Divide the requested force component or magnitude by the mass.','Distinguish one component from the total.'),forceRule(i));
 }
 city(21,{
   title:'The floating platform',goal:'Add perpendicular and opposing forces as vectors before predicting acceleration.',
   prediction:Q(0,'Can two perpendicular nonzero pulls cancel?','No','Yes','Only if equal',
     'Each changes a distinct velocity component.','Resolve the two directions separately.'),
   reason:forceRule(2),
   controls:[sel('heading','Second cable',['North','West','East']),range('pull','Second pull',['3 N','4 N','5 N'])],
   trials:[T('Combine east three with north four.',{heading:0,pull:1}),T('Turn the four-newton pull west.',{heading:1,pull:1}),T('Balance the cables.',{heading:1,pull:0})],
   experiment(v){const h=v.heading||0,f=3+(v.pull||0),b=[[0,f],[-f,0],[f,0]][h],r=add([3,0],b);
     return lab({b,r},[['First force','3 N east'],['Net (east, north)',pair(r)+' N'],['Magnitude',two(Math.hypot(...r))+' N'],['Acceleration at 2 kg',pair(mul(r,.5))+' m/s²']],
       'Check the perpendicular pull against both collinear cases.','The overhead diagram adds the second arrow at the first tip. When arrows are parallel, guides separate them vertically for readability. East and north are positive. Net force is the component sum. Acceleration equals net force divided by mass. Ignore drag. Magnitudes round to hundredths.');},
   guide:[N('A 3 N east force combines with 4 N north. Resultant magnitude?',5,'N','The square root of 9 + 16 is five.','Sketch perpendicular arrows.')],
   transfer:i=>cable(i,false),advanced:i=>cable(i,true),
   paint({intro,k,u,m}){
     const t=(k+u)*Math.PI/8,b=intro?[4*Math.cos(t),4*Math.sin(t)]:m.b,r=add([3,0],b),p=([x,y])=>[262+x*54,326-y*54];
     const parallel=b[1]===0&&!intro;
     const arrows=parallel?
       line([262,170],[262,326],edge,3,'6 7')+line([424,170],[424,248],edge,3,'6 7')+
       line([p(r)[0],248],p(r),edge,3,'6 7')+arrow([262,170],[424,170])+arrow([424,248],[p(r)[0],248],amber)+
       (r[0]?arrow(p(O),p(r),white):mark(p(O),white))+label(117,181,'First',aqua)+label(82,259,'Second',amber)+label(94,337,'Net'):
       arrow(p(O),p([3,0]))+arrow(p([3,0]),p(r),amber)+line(p(O),p(r),white,4,'9 6')+mark(p(r));
     return seq(5).map(i=>curve(30,t=>[35+t*730,105+64*i+6*Math.sin(13*t)],edge,1.6)).join('')+
       panel(208,290,108,72,white,glass)+arrows+label(128,78,'North ↑')+label(645,418,'East →',amber);
   }
 });
 const coastRule=i=>Q(i,'What must zero net force imply for a constant positive mass?',
   'Velocity stays constant, possibly nonzero.','The object must stop.','Every individual force vanishes.',
   'Zero acceleration fixes velocity. Opposing external forces may still act.','Separate velocity from a change in velocity.');
 function glide(i,rev){
   const v=(i+2)*(i%2?-1:1),t=1+i%4,m=2+i%3,f=2+i%5;
   return story(rev?`A ${m} kg cart moves steadily at ${v} m/s. A drive pushes right at ${f} N. Only one other horizontal force acts for ${t} s. Right is positive.`:
     `A cart starts at ${v} m/s. Opposing horizontal pulls both measure ${f} N for ${t} s. All other forces balance.`,
     rev?N('Signed value of the other horizontal force?',-f,'N','Zero acceleration requires the remaining force to cancel the drive.','Right is positive.'):
       N('Final signed velocity?',v,'m/s','Opposing equal forces cause no acceleration.','The initial velocity can be negative.'),
     N('Signed displacement?',v*t,'m','Multiply constant velocity by elapsed time.','Keep the direction sign.'),coastRule(i));
 }
 city(22,{
   title:'Coasting under load',goal:'Explain why a moving cart can have zero net force and why balanced forces allow rest too.',
   prediction:Q(2,'A cart moves right on an ideal level track. Its net force becomes zero. What next?','It keeps the same velocity.','It stops immediately.','It speeds up.',
     'Zero force means zero acceleration, leaving velocity unchanged.','Compare the initial and final velocities.'),
   reason:coastRule(0),
   controls:[range('push','Right force',['0 N','2 N','4 N']),sel('speed','Entry velocity',['3 m/s','0 m/s']),range('time','Clock',['0 s','1 s','2 s'])],
   trials:[T('Balance the 2 N left pull on a moving cart after two seconds.',{push:1,speed:0,time:2}),T('Keep balanced forces but start from rest.',{push:1,speed:1,time:2}),T('Double the right force from rest.',{push:2,speed:1,time:2})],
   experiment(v){
     const f=2*(v.push||0),u=v.speed?0:3,t=v.time||0,a=(f-2)/2,x=u*t+.5*a*t*t;
     return lab({f,u,t,x,v:u+a*t},[['Mass','2 kg'],['Left pull','2 N'],['Net force',(f-2)+' N'],['Acceleration',a+' m/s²'],['Velocity at clock',(u+a*t)+' m/s'],['Displacement',x+' m']],
       'Hold the force balance fixed and change the entry velocity.','Ideal track with negligible wheel inertia. Right is positive. For constant net force F, a = F/m and v = v₀ + at. A net force of zero preserves the initial velocity, including rest.');
   },
   guide:[N('With equal opposing pulls and initial velocity 3 m/s, what velocity remains after two seconds?',3,'m/s','There is no change to the initial velocity.','Find the net acceleration.'),coastRule(2)],
   transfer:i=>glide(i,false),advanced:i=>glide(i,true),
   paint({intro,k,u,m}){
     const t=intro?(k+u)/2:m.t,f=intro?k<2?4:2:m.f;
     // A constant 1 m/s² until the pulls balance at the one-second mark.
     const x=intro?t<=1?2*t+t*t/2:2.5+3*(t-1):m.x,z=254+37*x;
     return rail(60,742,276)+cart(z,275,aqua,x*37*180/Math.PI/15)+arrow([z-52,228],[z-128,228],amber,8)+
       (f?arrow([z+52,228],[z+52+38*f,228],aqua,8):'')+
       label(400,79,intro?'Opposing pulls':f+' N right  ·  2 N left')+
       label(400,395,intro?'Moving cart':t+' s   ·   '+m.v+' m/s',amber);
   }
 });
 const forceBody=i=>Q(i,'Which arrows belong on the crate’s free-body diagram?',
   'Only forces exerted on the crate','Every force exerted by the crate','Gravity and a separate arrow for motion',
   'A reaction force exerted on another object belongs to that other object’s diagram. Velocity is not a force.','Choose one body before listing interactions.');
 function load(i,rev){
   const m=i+3,t=2+i%5,a=rev?1+i%3:0,n=m*(10+a)-t;
   return story(`A ${m} kg crate rests relative to a deck ${rev?'accelerating upward at '+a+' m/s²':'at rest in the lab'}. An overhead cable pulls upward with ${t} N. Use g = 10 m/s².`,
     N('Normal force exerted by the deck?',n,'N','Take upward as positive. Normal plus tension minus weight equals mass times vertical acceleration.','Use the acceleration of the deck as well as the cable.'),
     Q(i,'Which force pairs with the deck’s normal under Newton’s third law?','The crate pushing down on the deck.','Gravity acting on the crate.','The cable pulling up on the crate.',
       'An interaction pair acts on different bodies.','Reverse the two participants.'));
 }
 city(23,{
   title:'What the deck feels',goal:'Isolate one body, distinguish support force from weight and check vertical equilibrium.',
   prediction:Q(0,'A light upward cable helps support a resting crate. What happens to the deck reading?','It falls.','It rises.','Nothing changes.',
     'The cable carries part of the load.','List both upward forces.'),
   reason:forceBody(0),
   controls:[range('cable','Tension',['0 N','10 N','20 N']),sel('mass','Mass',['3 kg','4 kg'])],
   trials:[T('Give the 3 kg crate 10 N of cable support.',{cable:1,mass:0}),T('Double the tension.',{cable:2,mass:0}),T('Add a kilogram without changing tension.',{cable:2,mass:1})],
   experiment(v){const t=10*(v.cable||0),w=10*(3+(v.mass||0)),n=w-t;
     return lab({t,w,n},[['Weight down',w+' N'],['Cable up',t+' N'],['Normal up',n+' N'],['Net vertical force','0 N']],
       'Compare the deck force with the weight as tension changes.','Use g = 10 m/s² in this model. The crate stays at rest in contact with the deck. The two upward forces sum to its weight. The scale reports the normal force magnitude.');},
   guide:[N('Weight is 30 N and cable tension is 20 N at rest. Find the normal.',10,'N','The deck carries the remaining ten newtons.','Add the upward forces.'),forceBody(2)],
   transfer:i=>load(i,false),advanced:i=>load(i,true),
   paint({intro,k,u,m}){
     const t=intro?5*(k+u):m.t,w=intro?30:m.w;
     return panel(148,279,493,22,edge,'@metal')+panel(274,165,248,113,amber,'@brass')+
       line([398,33],[398,166],white,5)+line([294,185],[499,258],navy,4)+line([294,258],[499,185],navy,4)+
       (t?arrow([398,166],[398,166-4*t],aqua,7):'')+arrow([319,278],[319,278-4*(w-t)],aqua,8)+
       arrow([478,221],[478,221+4*w],rose,8)+label(247,84,'Cable',aqua)+label(148,211,'Normal',aqua)+label(589,394,'Weight',rose);
   }
 });
 const frictionRule=i=>Q(i,'Why does raising the slope also change the friction magnitude in this model?',
   'The normal force changes with the slope.','Gravity becomes stronger.','Kinetic friction always equals the total weight.',
   'With no other normal forces N = mg cos θ. Kinetic friction is μₖN while sliding.','Project the weight perpendicular to the track.');
 function braking(i,rev){
   const m=2+i,ratio=1+i%4,mu=ratio/10,a=6-8*mu;
   return story(`A ${m} kg sled slides downhill throughout. Use g = 10 m/s², sin θ = 0.6 and cos θ = 0.8. ${rev?'Sensors report acceleration '+fmt(a)+' m/s² downhill.':'The kinetic friction coefficient is '+mu+'.'} Only weight and contact with the track act.`,
     N('How much kinetic friction acts?',fmt(m*8*mu),'N','Subtract the downhill net force from the downhill weight component, or multiply the normal force by the given coefficient.','The normal force uses cosine.'),
     rev?N('Infer the kinetic friction coefficient.',mu,'dimensionless','Divide friction by the positive normal force.','Use acceleration = g(sin θ − μ cos θ).'):
       N('Signed downhill acceleration?',fmt(a),'m/s²','Downhill is positive. Friction opposes the slide. Divide net force by mass.','Resolve forces along the track.'),frictionRule(i));
 }
 city(24,{
   title:'The adjustable descent',goal:'Separate slope from kinetic friction by comparing a moving sled with a reference trace.',
   prediction:Q(1,'Can a downhill-moving sled slow down while still sliding downhill?','Yes, if friction wins.','No, downhill motion always speeds up.','Only if weight vanishes.',
     'Velocity and acceleration can point in opposite directions.','Compare the two tangential forces.'),
   reason:frictionRule(1),
   controls:[range('angle','Track slope',['Level','sin θ = 0.28','sin θ = 0.60']),range('rough','Kinetic friction μ',['0','0.2','0.4']),sel('ref','Dashed reference',['Same slope, smooth','Level, same friction'])],
   trials:[T('Try slope 0.28 with friction 0.2 and smooth reference.',{angle:1,rough:1,ref:0}),T('Keep the slope and raise friction to 0.4.',{angle:1,rough:2,ref:0}),T('Keep friction and raise the slope to 0.60.',{angle:2,rough:2,ref:0}),T('Compare with a level track.',{angle:2,rough:2,ref:1})],
   experiment(v){
     const j=v.angle||0,s=[0,.28,.6][j],c=[1,.96,.8][j],mu=(v.rough||0)/5,a=fmt(10*(s-c*mu)),ref=v.ref?-10*mu:10*s;
     return lab({s,c,mu,a,ref,level:!!v.ref},[['sin θ and cos θ',s+' and '+c],['Initial speed','10 m/s'],['Weight downhill at 2 kg',fmt(20*s)+' N'],['Friction uphill',fmt(20*mu*c)+' N'],['Acceleration',a+' m/s²'],['Speed at 2 s',fmt(10+2*a)+' m/s'],['Reference at 2 s',fmt(10+2*ref)+' m/s']],
       'Compare solid and dashed speed traces at fixed slope or fixed friction.','Down the track is positive. This 2 kg sled is already sliding at 10 m/s with g = 10 m/s². Kinetic friction is μmg cos θ. Thus a = g(sin θ − μ cos θ). Speed stays positive for both seconds. No static friction or wheel rotation is modeled.');
   },
   guide:[N('On a level track with μ = 0.2 and g = 10 m/s², what signed acceleration acts on a sliding sled?',-2,'m/s²','Only friction opposes motion, giving −μg.','Positive points along the initial slide.'),frictionRule(0)],
   transfer:i=>braking(i,false),advanced:i=>braking(i,true),
   paint({intro,k,u,m}){
     const s=intro?[.28,.6,.6,.6][k]:m.s,mu=intro?[.2,.2,.4,.4][k]:m.mu;
     const a=intro?10*(s-mu*Math.sqrt(1-s*s)):m.a,ref=intro?10*s:m.ref,t=intro?k<2?u*2:k-2+u:2;
     const theta=Math.asin(s)*180/Math.PI,dist=10*t+.5*a*t*t;
     const track=group(rail(0,290,0)+group(panel(-30,-43,60,38,amber,'@brass')+line([-37,-3],[37,-3],white,7),pos(40+6.25*dist,0)),pos(69,155,theta));
     const end=a=>[438+t*132,343-11*(10+a*t)],start=[438,233];
     return track+axes(438,343,278,262)+line(start,end(a),aqua,7)+line(start,end(ref),amber,4,'8 8')+mark(end(ref))+point(end(a))+
       label(472,56,'m/s')+label(706,385,'2 s')+label(210,398,intro?'Downhill →':m.level?'Level reference':'Smooth reference',amber)+
       label(191,74,'μ = '+mu);
   }
 });
 // 3 · Work, impulse and momentum have different dimensions.
 const energyRule=i=>Q(i,'Which quantity must equal net work on this translating sled?',
   'Change in kinetic energy','Final speed alone','Elapsed time times momentum',
   'For a particle of fixed mass the work of the net force equals final kinetic energy minus initial kinetic energy.','Match joules with joules.');
 function haul(i,rev){
   const m=2+i,v=2+i%4,d=3+i%5,f=2+i%3,p=f+m;
   return story(`A ${m} kg sled enters at ${v} m/s and slides ${d} m on a level track. A cable pulls forward with ${p} N. ${rev?'The recorded final kinetic energy is '+(.5*m*v*v+m*d)+' J.':'Resistance is '+f+' N.'} The horizontal forces are constant.`,
     N('Net work?',m*d,'J','Use the kinetic energy difference if both energies are known. Otherwise multiply net forward force by distance.','Weight and support do no work on level motion.'),
     rev?N('Magnitude of the opposing force?',f,'N','Net work divided by travel gives net force. Subtract it from the pull.','Distinguish the applied and net forces.'):
       N('Final kinetic energy?',.5*m*v*v+m*d,'J','Add net work to half the mass times entry speed squared.','Include the entry energy.'),energyRule(i));
 }
 city(31,{
   title:'A work ledger',goal:'Relate the signs of individual work terms to the change in kinetic energy.',
   prediction:Q(0,'A drag force opposes a displacement. What is the sign of its work?','Negative','Positive','Zero',
     'The component along the displacement is negative.','Compare the directions.'),
   reason:energyRule(0),
   controls:[range('meters','Distance',['1 m','2 m','3 m']),sel('drag','Resistance',['2 N','6 N','8 N'])],
   trials:[T('Pull three meters against 2 N.',{meters:2,drag:0}),T('Match the cable with 6 N resistance.',{meters:2,drag:1}),T('Raise resistance to 8 N.',{meters:2,drag:2})],
   experiment(v){
     const d=1+(v.meters||0),r=[2,6,8][v.drag||0],w=(6-r)*d;
     return lab({d,r,w},[['Entry kinetic energy','9 J'],['Cable work',6*d+' J'],['Resistance work',-r*d+' J'],['Net work',w+' J'],['Final kinetic energy',9+w+' J']],
       'Compare work done by the 6 N pull with work lost to drag.','A 2 kg sliding mass enters at 3 m/s. Kinetic energy is mv²/2. A constant force does work equal to its component along motion times distance. The mass keeps moving across every selected distance.');},
   guide:[N('With 6 N forward and 2 N backward over 3 m, what is net work?',12,'J','The 4 N resultant acts through three meters.','Count opposing work as negative.')],
   transfer:i=>haul(i,false),advanced:i=>haul(i,true),
   paint({intro,k,u,m}){const t=(k+u)/4,d=intro?2.4*t+.64*t*t:m.d,r=intro?2:m.r,x=174+d*123;
     return rail(70,736,237)+panel(x-50,161,100,73,amber,'@brass')+arrow([x+52,198],[x+130,198],aqua,7)+
       arrow([x-49,217],[x-49-r*13,217],rose,7)+line([174,324],[x,324],white,5)+
       label(196,86,'Drag',rose)+label(589,86,'Cable',aqua)+label(400,413,intro?'Travel':d+' m · '+signed(m.w)+' J');
   }
 });
 const impulseRule=i=>Q(i,'What determines the momentum change?',
   'Signed area under net force versus time','Peak force alone','Area under position versus time',
   'Impulse integrates net force over time. A triangular pulse contributes half the peak times its duration.','Check units of newton seconds.');
 function pulseCase(i,rev){
   const m=2+i,t=1+i%3,f=2*m,k=i%2?1:.5,v=8;
   return story(`A ${m} kg cart moving right at 8 m/s experiences a leftward ${k===1?'constant':'triangular'} net force pulse for ${t} s. ${rev?'Final velocity is '+(v-k*f*t/m)+' m/s right.':'Peak magnitude is '+f+' N.'} Right is positive.`,
     N('Signed impulse?',-k*f*t,'N·s','The signed area under force equals mass times velocity change.','Account for the direction and pulse shape.'),
     rev?N('Peak force magnitude?',f,'N','Divide impulse magnitude by the duration, doubling for a triangle.','A triangle fills half its rectangle.'):
       N('Final velocity?',v-k*f*t/m,'m/s','Add impulse divided by mass to the initial velocity.','Keep the impulse negative.'),impulseRule(i));
 }
 city(32,{
   title:'A softer stop',goal:'Connect momentum change with the signed area of a force pulse.',
   prediction:Q(2,'Can a smaller peak force deliver the same impulse?','Yes, with a suitable duration.','Never','Only if there is no motion.',
     'A lower, longer pulse may have the same area.','Compare rectangular areas.'),
   reason:impulseRule(0),
   controls:[range('time','Duration',['0.5 s','1 s','2 s']),sel('pulse','Force shape',['Constant −4 N','Triangle, peak −8 N','Constant −2 N'])],
   trials:[T('Use −4 N for one second.',{time:1,pulse:0}),T('Use the triangle for the same second.',{time:1,pulse:1}),T('Apply −2 N for two seconds.',{time:2,pulse:2})],
   experiment(v){const t=[.5,1,2][v.time||0],j=v.pulse||0,q=-[4,4,2][j]*t;
     return lab({t,j,q},[['Mass','2 kg'],['Initial velocity','5 m/s'],['Impulse',q+' N·s'],['Final velocity',5+q/2+' m/s']],
       'Find three pulses with matching signed area.','The force is negative because right is positive. A triangular pulse starts and ends at zero. Integrate net force to get impulse J = Δp. For fixed mass the velocity change is J/m.');},
   guide:[N('Find signed impulse for −2 N acting over 2 s.',-4,'N·s','Multiply force by duration.','Keep the sign.')],
   transfer:i=>pulseCase(i,false),advanced:i=>pulseCase(i,true),
   paint({intro,k,u,m}){
     const t=intro?.5+.375*(k+u):m.t,j=intro?k>1?2:0:m.j,w=255*t,h=[124,248,62][j],x=168;
     return line([x,86],[704,86],white,4)+line([x,86],[x,368],white,4)+
       region(j===1?[[x,86],[x+w/2,86+h],[x+w,86]]:[[x,86],[x,86+h],[x+w,86+h],[x+w,86]],aqua)+
       label(90,100,'0 N')+label(90,86+h+8,'−'+[4,8,2][j]+' N',amber)+label(400,415,intro?'Duration':t+' s');
   }
 });
 const momentumRule=i=>Q(i,'When is total horizontal momentum conserved?',
   'The net external horizontal impulse is zero.','The objects have equal masses.','Every object keeps its own momentum.',
   'Internal impulses cancel for the chosen system. External impulse controls the total change.','Include both carts in the system.');
 function pairRun(i,rev){
   const a=i+2,b=2+i%4,u=b+1,f=rev?-a:-(i%3+1),p=a*u+b*f;
   return story(`An isolated pair moves on one straight rail. Right is positive. A ${a} kg cart travels at +${u} m/s. The second has mass ${b} kg. ${rev?'The total momentum is '+p+' kg·m/s.':'Its velocity is '+f+' m/s.'}`,
     rev?N('Second signed velocity?',f,'m/s','Subtract the first momentum from the total and divide by the second mass.','Momentum is a signed vector component.'):
       N('Combined signed momentum?',p,'kg·m/s','Multiply each velocity by its own mass, then add.','Leftward motion contributes a negative component.'),
     N('If an external impulse brings this total to zero, what is its signed value?',-p,'N·s','The required impulse is zero minus the initial total momentum.','Treat the pair as a single system.'),momentumRule(i));
 }
 city(33,{
   title:'Opposing traffic',goal:'Use signed momentum to distinguish a zero system total from two stationary objects.',
   prediction:Q(2,'If two moving objects have zero total momentum, must both kinetic energies vanish?','No','Yes','Only at equal masses',
     'Momentum can cancel by direction. Kinetic energy uses squared speeds.','Compare a signed sum with positive energies.'),
   reason:momentumRule(1),
   controls:[range('mass','Left cart mass',['1 kg','2 kg','3 kg']),range('speed','Right cart speed leftward',['1 m/s','2 m/s','3 m/s'])],
   trials:[T('Set the first mass to two and second speed to two.',{mass:1,speed:1}),T('Increase the first mass to three.',{mass:2,speed:1}),T('Restore zero total with the second speed.',{mass:2,speed:2})],
   experiment(v){const m=1+(v.mass||0),s=1+(v.speed||0);
     return lab({m,s},[['Left at +2 m/s',2*m+' kg·m/s'],['Right mass 2 kg',-2*s+' kg·m/s'],['System total',2*(m-s)+' kg·m/s'],['Total kinetic energy',2*m+s*s+' J']],
       'Balance momentum while both carts are moving.','Right is positive. Momentum is mass times signed velocity, while kinetic energy is mass times speed squared divided by two. The arrows show momentum before contact.');},
   guide:[N('Two 2 kg carts move at +2 and −2 m/s. Find total momentum.',0,'kg·m/s','Their momenta are +4 and −4.','Add signed momenta.')],
   transfer:i=>pairRun(i,false),advanced:i=>pairRun(i,true),
   paint({intro,k,u,m}){
     const t=intro?(k+u)/4:0,a=145+210*t,b=655-105*t,f=intro?1:m.m,s=intro?1:m.s;
     return rail(52,746,274)+cart(a,273,aqua,210*t*180/Math.PI/15)+cart(b,273,amber,-105*t*180/Math.PI/15)+
       arrow([a,153],[a+59*f,153])+arrow([b,92],[b-59*s,92],amber)+label(213,388,f+' kg',aqua)+label(603,388,'2 kg',amber);
   }
 });
 function impact(i,rev){
   const m=i+1,v=4*(2+i%5),j=i%3,one=[0,v/4,v/2][j],two=v-one;
   const delta=m*v*v/2-m*(one**2+two**2)/2;
   return story(`Two ${m} kg carts approach with velocities ${v} and 0 m/s on a line. External impulse is negligible. Afterward the first moves at ${one} m/s${rev?' and the second sensor reports '+(two+(i%2))+' m/s. Audit that report.':'.'}`,
     N('Required second velocity after contact?',two,'m/s','Use equal initial and final total momentum.','With equal masses compare velocity sums.'),
     N('Kinetic energy lost using the momentum-consistent values?',delta,'J','Subtract both final kinetic energies from the initial kinetic energy.','Use the corrected velocity.'),
     rev?Q(i,'Does the reported velocity agree with the model?',i%2?'No, momentum would change.':'Yes, the total momentum agrees.',
       i%2?'Yes, any separation is allowed.':'No, stationary carts cannot gain momentum.','Friction inside the pair can change total momentum.',
       'Without an external impulse, even a perfectly inelastic collision preserves total momentum.','Compare totals before and after.'):
       Q(i,'How is the impact classified?', ['Elastic','Partially inelastic','Perfectly inelastic'][j],
         ...['Elastic','Partially inelastic','Perfectly inelastic'].filter((_,k)=>k!==j),
         'Elastic impacts conserve kinetic energy. A common outgoing velocity gives zero separation speed. A partial loss leaves separation.','Check energy and relative velocity separately.'));
 }
 city(34,{
   title:'The collision record',goal:'Classify a collision by conservation of momentum, kinetic energy and separation speed.',
   prediction:Q(0,'When two isolated carts stick, which quantity is conserved?','Total momentum','Every cart’s speed','Total translational kinetic energy',
     'Internal forces can redistribute kinetic energy while total momentum stays fixed.','Check the external impulse.'),
   reason:momentumRule(1),
   controls:[sel('type','Contact',['Elastic','Partial loss','Stick']),range('speed','Incoming speed',['2 m/s','4 m/s']),sel('phase','Sensor time',['Before','After'])],
   trials:[T('Read the elastic result at 4 m/s.',{type:0,speed:1,phase:1}),T('Use the same entry with partial loss.',{type:1,speed:1,phase:1}),T('Now let them stick.',{type:2,speed:1,phase:1})],
   experiment(v){
     const j=v.type||0,a=2+2*(v.speed||0),after=!!v.phase,b=after?[0,a/4,a/2][j]:a,c=a-b;
     return lab({j,a,b,c,after},[['Mass of each cart','2 kg'],['Velocities',pair([b,c])+' m/s'],['Momentum',2*(b+c)+' kg·m/s'],['Kinetic energy',b*b+c*c+' J'],['Change since entry',b*b+c*c-a*a+' J']],
       'Compare the before and after sensor records.','This straight track has negligible external impulse. The second cart starts at rest. Elastic contact conserves kinetic energy. Partial loss leaves half the original relative speed. Sticking leaves no separation speed. Missing kinetic energy becomes internal energy.');
   },
   guide:[N('Two equal carts enter at 4 and 0 m/s. They stick. Common velocity?',2,'m/s','The total momentum is shared by twice the moving mass.','Average the velocities only because masses match.')],
   transfer:i=>impact(i,false),advanced:i=>impact(i,true),
   paint({intro,k,u,m}){
     const j=intro?k<2?0:2:m.j,t=intro?(k%2+u):m.after?2:0,a=intro?4:m.a,b=[0,a/4,a/2][j],v=54;
     const p=354+v*(t<1?a:b)*(t-1),q=446+v*(a-b)*Math.max(0,t-1);
     return rail(64,736,281)+cart(p,280,aqua,(p-354)*180/Math.PI/15)+cart(q,280,amber,(q-446)*180/Math.PI/15)+
       line([400,162],[400,299],edge,3,'6 6')+label(400,90,['Bounce','Partial loss','Stick'][j])+
       label(400,401,intro?'Collision gate':(m.after?'After ':'Before ')+pair([m.b,m.c])+' m/s',amber);
   }
 });
 // 4 · Fixed axes, point masses and explicitly stated hub inertia.
 const torqueRule=i=>Q(i,'Which separation is the moment arm?',
   'Perpendicular distance from the axis to the force line','Every distance along the handle','Distance traveled by the hub',
   'Torque magnitude equals force times perpendicular lever arm. A force through the axis produces no torque.','Extend the line of action.');
 function wrench(i,rev){
   const r=i+2,f=2+i%4,radial=3+i%5,d=i%2?1:-1;
   return story(`A handle extends ${r} m right from a pivot. A force at its end has ${radial} N along the handle and ${f} N ${d>0?'up':'down'}. Counterclockwise is positive.${rev?' A second force acts straight up 1 m left of the pivot.':''}`,
     N('Signed torque of the first force?',r*d*f,'N·m','Only the transverse component contributes. Upward on the right produces positive torque.','Discard the component through the pivot.'),
     rev?Q(i,'Can the second upward force balance the first torque?',d>0?'Yes, it supplies a clockwise torque.':'No, both would be clockwise.',
       d>0?'No, both would be clockwise.':'Yes, every force on the left is positive.','A radial push is required.',
       'Left of the axis, upward is clockwise. Balancing requires the opposite sign.','Check the signs first.'):torqueRule(i));
 }
 city(41,{
   title:'The long handle',goal:'Use the perpendicular lever arm and the sign of the force to predict torque.',
   prediction:Q(1,'Which push gives the greatest torque for a fixed handle length and force magnitude?','Perpendicular to the handle','Directly toward the pivot','Directly away from the pivot',
     'Only a perpendicular component turns the wheel.','Compare the lines of action.'),
   reason:torqueRule(2),
   controls:[range('arm','Handle length',['1 m','2 m','3 m']),sel('force','Force direction',['Up','Toward axle','Down'])],
   trials:[T('Pull upward at three meters.',{arm:2,force:0}),T('Aim at the axle.',{arm:2,force:1}),T('Push downward there.',{arm:2,force:2})],
   experiment(v){const r=1+(v.arm||0),s=1-(v.force||0);
     return lab({r,s},[['Rightward arm',r+' m'],['Force magnitude','4 N'],['Perpendicular component',4*s+' N'],['Torque',r*s*4+' N·m']],
       'Change the point of application independently of direction.','Viewed face on, counterclockwise is positive. A radial force passes through the axle and has zero moment arm. The signed torque here equals the rightward distance times the signed vertical force.');
   },
   guide:[N('At 2 m right, what signed torque does a 4 N downward push give?',-8,'N·m','The push turns clockwise.','Use the stated positive sense.')],
   transfer:i=>wrench(i,false),advanced:i=>wrench(i,true),
   paint({intro,k,u,m}){
     const r=intro?1+.5*(k+u):m.r,s=intro?k<2?1:k===2?0:-1:m.s,x=271+111*r;
     return rotor(271,219,143,0)+line([271,219],[x,219],amber,17)+bob([x,219],12)+(s?arrow([x,219],[x,219-125*s],white,8):arrow([x,219],[x-119,219],navy,8))+
       label(400,424,intro?'Push direction':r+' m   ·   4 N',amber);
   }
 });
 const spinRule=i=>Q(i,'Why may rotational kinetic energy change while angular momentum stays fixed?',
   'Internal work can move masses radially.','Conserved momentum forces fixed energy.','Every internal force must vanish.',
   'With no external torque, L = Iω is conserved. At fixed L, rotational energy L²/(2I) increases when I decreases.','Check what a pulling motor can supply.');
 function spinCase(i,rev){
   const a=(rev?5:2)+i,b=2+i%4,w=(rev?4:2)+i%3;
   return story(`An isolated rotor initially has I = ${a*b} kg·m² and angular speed ${w} rad/s. Internal motion changes I to ${a} kg·m². Compare endpoints with no radial motion.${rev?' Assess the motor work as well.':''}`,
     N('Final angular speed?',w*b,'rad/s','With zero external torque the product of inertia and angular speed is fixed.','Divide initial angular momentum by final inertia.'),
     rev?N('Change in rotational kinetic energy?',a*b*w*w*(b-1)/2,'J','Compute final Iω²/2 minus its initial value.','Use the correct inertia at each endpoint.'):spinRule(i),
     ...(rev?[spinRule(i)]:[]));
 }
 city(42,{
   title:'A pair of moving masses',goal:'Use angular momentum conservation while a pair of masses moves inward.',
   prediction:Q(1,'The rotational inertia falls with no external torque. What happens to a nonzero spin rate?','It increases.','It decreases.','It vanishes.',
     'The angular momentum stays constant.','Compare the two factors in Iω.'),
   reason:spinRule(1),
   controls:[range('radius','Mass radius',['1 m','2 m','3 m']),sel('spin','Initial speed at 3 m',['1 rad/s','2 rad/s'])],
   trials:[T('Start at a radius of three.',{radius:2,spin:0}),T('Move both masses to one meter.',{radius:0,spin:0}),T('Compare the faster initial spin.',{radius:0,spin:1})],
   experiment(v){
     const r=1+(v.radius||0),w=1+(v.spin||0),I=2*r*r,L=18*w;
     return lab({r,w},[['Inertia',I+' kg·m²'],['Angular momentum',L+' kg·m²/s'],['Angular speed',L/I+' rad/s'],['Spin energy',L**2/(2*I)+' J']],
       'Compare stationary-radius snapshots with the same entry spin.','Two opposite 1 kg masses ride massless spokes. The motor exerts no external torque. At each endpoint I = 2r², L = Iω and K = Iω²/2. The motor can supply work as the masses move inward.');
   },
   guide:[N('Initially I = 18 and ω = 1. If I falls to 2 with no external torque, what is ω?',9,'rad/s','The initial angular momentum of 18 is divided by two.','Conserve the product.')],
   transfer:i=>spinCase(i,false),advanced:i=>spinCase(i,true),
   paint({intro,k,u,m}){
     // In the shot r = 3 − t/2. Integrating ω = 9/r² gives 18(1/r − 1/3).
     const r=intro?3-.5*(k+u):m.r,d=intro?-18*(1/r-1/3)*180/Math.PI:0;
     return rotor(400,208,166,d)+group(bob([-48*r,0])+bob([48*r,0]),pos(400,208,d))+
       label(400,429,intro?'No external torque':'Entry '+m.w+' rad/s  ·  r = '+r+' m',amber);
   }
 });
 const rotEnergy=i=>Q(i,'Why does moving a point mass farther from the axle raise its contribution to inertia?',
   'At fixed angular speed its linear speed grows with radius.','The mass itself increases.','A longer radius slows every point.',
   'Using v = rω in mv²/2 gives the contribution mr² to I.','Compare two masses in one full turn.');
 function rimCase(i,rev){
   const m=2+i,r=1+i%3,w=2+i%5,I=m*r*r;
   return story(`A thin hoop has mass ${m} kg and radius ${r} m. It rotates about its central symmetry axis at ${w} rad/s.${rev?' It is replaced by a uniform solid disk of the same mass and radius rotating at twice the original speed. For this disk I = mr²/2.':''}`,
     N('Hoop rotational kinetic energy?',I*w*w/2,'J','A thin hoop concentrates its mass at radius r. Its energy is mr²ω²/2.','Use the original spin for the hoop.'),
     rev?N('Disk rotational kinetic energy?',I*w*w,'J','The disk has half the inertia but four times the squared angular speed.','Compare both factors.'):rotEnergy(i),
     ...(rev?[rotEnergy(i)]:[]));
 }
 city(43,{
   title:'Where the mass sits',goal:'Separate rotational inertia from angular speed in the energy budget.',
   prediction:Q(1,'Double a wheel’s angular speed without changing its inertia. What happens to its rotational energy?','It quadruples.','It doubles.','It stays fixed.',
      'Angular speed enters squared.','Compare Iω²/2 at both speeds.'),
   reason:rotEnergy(2),
   controls:[range('radius','Test hoop radius',['1 m','2 m','3 m']),range('speed','Both angular speeds',['1 rad/s','2 rad/s','3 rad/s'])],
   trials:[T('Double the test radius at unit speed.',{radius:1,speed:0}),T('Now double both speeds.',{radius:1,speed:1}),T('Compare equal radii at that speed.',{radius:0,speed:1})],
   experiment(v){const r=1+(v.radius||0),w=1+(v.speed||0);
     return lab({r,w},[['Both masses','2 kg each'],['Reference radius','1 m'],['Reference energy',w*w+' J'],['Test inertia',2*r*r+' kg·m²'],['Test energy',r*r*w*w+' J']],
       'Change one quantity while keeping both hoop masses fixed.','Each hoop is thin and rotates about a fixed central axis perpendicular to its plane. All its mass lies at radius r, so I = mr². Rotational kinetic energy equals Iω²/2.');
   },
   guide:[N('For inertia 8 kg·m² at 2 rad/s, how much spin energy?',16,'J','Half of eight times four is sixteen.','Square the speed.')],
   transfer:i=>rimCase(i,false),advanced:i=>rimCase(i,true),
   paint({intro,k,u,m}){
     const w=intro?1+Math.max(0,k+u-2):m.w,r=intro?2:m.r,d=intro?-(k+u+.5*Math.max(0,k+u-2)**2)*180/Math.PI:-30*w;
     return rotor(188,218,53,d)+rotor(557,218,53*r,d)+label(188,419,'1 m',aqua)+label(557,419,r+' m',amber)+
       label(168,78,intro?'Reference':w+' rad/s');
   }
 });
 function wheelBalance(i,rev){
   const r=2+i%3,m=2+i,b=1+i%4,ax=2*i+4,I=ax+m*r*r+r*m*m;
   return story(`A wheel has central inertia ${ax} kg·m². On opposite sides along a horizontal diameter, ${m} kg sits ${r} m left and ${r} kg sits an adjustable distance right. Treat loads as point masses.${rev?' After balancing, a steady drive torque of '+(b*I)+' N·m acts about the fixed axle.':''}`,
     N('Right radius for gravity balance?',m,'m','Set the two mass times radius products equal. Common gravity cancels.','Balance clockwise and counterclockwise moments.'),
     N('Total inertia after balancing?',I,'kg·m²','Add the central inertia and both mr² contributions.','A balanced load still has inertia.'),
     rev?N('Angular acceleration magnitude under the drive torque?',b,'rad/s²','Gravity moments cancel so divide drive torque by total inertia.','Use the loaded inertia.'):
       Q(i,'Without a drive or axle friction, what happens to an already spinning balanced wheel?','Its angular speed stays constant.','It instantly stops.','Its inertia is zero.',
         'The center of mass is at the axle for all orientations. There is no external torque.','Separate zero torque from zero spin.'));
 }
 city(44,{
   title:'The balance wheel',goal:'Balance gravitational torques, then predict angular acceleration with the loaded inertia.',
   prediction:Q(0,'Can unequal masses balance at different radii?','Yes','No','Only at zero gravity',
     'Equal opposing mass times radius products suffice here.','Give the lighter load the longer arm.'),
   reason:torqueRule(0),
   controls:[range('radius','Right radius',['1 m','2 m','3 m']),sel('drive','Drive torque',['0 N·m','16 N·m counterclockwise'])],
   trials:[T('Move the right mass out to two meters.',{radius:1,drive:0}),T('Balance at three meters.',{radius:2,drive:0}),T('Apply the drive to the balanced wheel.',{radius:2,drive:1})],
   experiment(v){
     const r=1+(v.radius||0),d=v.drive?16:0,I=2+12+2*r*r,t=60-20*r+d;
     return lab({r,d,t},[['Left','3 kg at 2 m'],['Right','2 kg at '+r+' m'],['Net torque',t+' N·m'],['Total inertia',I+' kg·m²'],['Instantaneous acceleration',two(t/I)+' rad/s²']],
       'Balance the gravitational torques before engaging the drive.','At the horizontal position use g = 10 m/s². Positive is counterclockwise. The unloaded wheel contributes 2 kg·m². Add mr² per load. The instantaneous acceleration is net torque divided by total inertia, rounded to hundredths.');
   },
   guide:[N('Balance 3 kg at 2 m left with 2 kg on the right. Find the radius.',3,'m','The opposing mass-radius products must both equal six.','Divide six by the right mass.')],
   transfer:i=>wheelBalance(i,false),advanced:i=>wheelBalance(i,true),
   paint({intro,k,u,m}){
     const r=intro?1+.5*(k+u):m.r,a=[290,217],b=[400+55*r,217];
     return rotor(400,217,174,0)+bob(a,25,aqua)+bob(b,21)+arrow(add(a,[0,26]),add(a,[0,125]),aqua)+arrow(add(b,[0,22]),add(b,[0,88]),amber)+
       label(117,209,'3 kg',aqua)+label(683,209,'2 kg',amber)+
       label(400,430,intro?'Move the mass':'Drive '+m.d+' N·m   ·   r = '+r+' m');
   }
 });
 // 5 · Distances from centers and small, freely decaying oscillations.
 const gravityRule=i=>Q(i,'Why do different test masses at the same radius have the same gravitational acceleration?',
   'The force and the inertia both scale with the test mass.','Gravity always exerts the same force.','The smaller mass feels a weaker field.',
   'For a fixed spherical source, F = GMm/r², so dividing by m removes the test mass.','Distinguish force from force per unit mass.');
 function orbit(i,rev){
   const n=2+i%4,a=i+2,m=2+i%3;
   return story(`The surface field magnitude of a spherical moon is ${a*n*n} m/s². The probe has mass ${m} kg. ${rev?'The probe rises to altitude '+(n-1)+' times the moon radius above the surface.':'The probe sits '+n+' moon radii from the center.'} Neglect all other sources.`,
     N('Local acceleration magnitude?',a,'m/s²','Divide surface acceleration by the square of the center-distance ratio.','An altitude excludes the radius itself.'),
     N('Weight magnitude?',m*a,'N','Multiply the probe mass by the local field magnitude.','Use the local value of g.'),gravityRule(i));
 }
 city(51,{
   title:'Above a small moon',goal:'Distinguish altitude from radius and gravitational field strength from weight.',
   prediction:Q(0,'At twice the center distance, what fraction of the original field remains?','One quarter','One half','All of it',
     'The inverse-square factor is one over two squared.','Measure from the center.'),
   reason:gravityRule(0),
   controls:[range('radius','Distance from center',['1 radius','2 radii','3 radii']),sel('mass','Probe mass',['2 kg','4 kg'])],
   trials:[T('Move a light probe to two radii.',{radius:1,mass:0}),T('Double the mass there.',{radius:1,mass:1}),T('Move to three radii.',{radius:2,mass:1})],
   experiment(v){
     const r=1+(v.radius||0),m=v.mass?4:2,g=9/r**2;
     return lab({r,m},[['Altitude',(r-1)+' moon radii'],['Local field',g+' m/s²'],['Weight',m*g+' N']],
       'Hold the radius fixed while changing mass.','This fictional nonrotating spherical moon has surface gravity 9 m/s². At or above the surface, field strength varies as inverse center distance squared. The probe is a negligible test mass. Weight equals mass times local gravity.');
   },
   guide:[N('At three radii from the center, what field follows from 9 m/s² at the surface?',1,'m/s²','Divide nine by three squared.','Use the center distance.')],
   transfer:i=>orbit(i,false),advanced:i=>orbit(i,true),
   paint({intro,k,u,m}){
     const r=intro?k<2?1+.5*(k+u):k===2?2:2+u:m.r,d=intro?k<2?2:4:m.m,x=240+151*r;
     return circle([240,219],174,edge,'none',3)+circle([240,219],151,aqua,glass,4)+
       [[184,151,28],[258,272,44],[291,120,17],[129,245,20],[344,282,16]].map(([a,b,c])=>circle([a,b],c,edge,navy)).join('')+
       line([240,219],[x,219],white,4,'8 8')+point([240,219])+group(panel(-24,-23,48,46,amber,'@brass')+
         panel(-59,-14,31,28,aqua,glass,3)+panel(28,-14,31,28,aqua,glass,3),pos(x,219))+
       arrow([x,266],[x-124/(r*r),266],amber)+(intro&&k===2?pulse([x,219],u):'')+label(573,105,d+' kg',amber)+label(400,434,intro?'Center distance':'r = '+r+' R');
   }
 });
 const swingRule=i=>Q(i,'Why is this simple pendulum formula approximate?',
   'It replaces sin θ by θ measured in radians.','Gravity vanishes at the bottom.','The period is always exactly independent of amplitude.',
   'The restoring acceleration is proportional to sin θ, approximately θ only for small angles in radians.','Check what happens as the angle grows.');
 function pendulum(i,rev){
   const a=1+i,b=2+i%3;
   return story(`A small-angle pendulum has length ${a} m. ${rev?'Its length becomes '+(a*b*b)+' m while gravity becomes one quarter as strong.':'A second pendulum has length '+(a*b*b)+' m in the same field.'} Ignore air drag.`,
     N('Ratio of new period to original period?',b*(rev?2:1),'factor','Take the square root of the length ratio divided by the gravity ratio.','Period is proportional to √(L/g).'),
     Q(i,'Would doubling just the bob mass change this prediction?','No, the mass cancels.','Yes, the period doubles.','Yes, the period halves.',
       'In the simple point-bob model gravitational and inertial factors both scale with mass.','Use the same length and field.'),swingRule(i));
 }
 city(52,{
   title:'The pendulum tower',goal:'Predict the small-angle period and distinguish length, mass and gravitational acceleration.',
   prediction:Q(1,'Quadruple the ideal pendulum length at fixed gravity. What happens to the small-angle period?','It doubles.','It quadruples.','It halves.',
     'The period grows with the square root of length.','Compare the two values under the square root.'),
   reason:swingRule(1),
   controls:[range('length','Length',['1 m','2 m','4 m']),sel('gravity','Local gravity',['10 m/s²','2.5 m/s²'])],
   trials:[T('Measure four meters in the stronger field.',{length:2,gravity:0}),T('Reduce gravity at the same length.',{length:2,gravity:1}),T('Compare the shorter one-meter pendulum.',{length:0,gravity:1})],
   experiment(v){const L=2**(v.length||0),g=v.gravity?2.5:10,T=2*Math.PI*Math.sqrt(L/g);
     return lab({L,g,T},[['Release','10° from vertical'],['Small-angle period',two(T)+' s'],['Cycles in 20 s',two(20/T)]],
       'Compare length changes with gravity changes.','A light rigid suspension carries a point mass. For small angles θ in radians, sin θ ≈ θ and period T ≈ 2π√(L/g). No air resistance. Displayed periods and cycle counts round to hundredths.');
   },
   guide:[N('A one-meter pendulum takes about two seconds per cycle. Estimate the period at four meters with unchanged gravity.',4,'s','The square root of four doubles the period.','Scale the given approximation.')],
   transfer:i=>pendulum(i,false),advanced:i=>pendulum(i,true),
   paint({intro,k,u,m}){
     // Each length gets two four-second cues, starting at rest on the right.
     const L=intro?k<2?1:4:m.L,g=intro?10:m.g,t=intro?(k%2+u)*4:1;
     const theta=Math.PI/18*Math.cos(t*Math.sqrt(g/L)),r=70*L;
     const b=[400+r*Math.sin(theta),68+r*Math.cos(theta)];
     return panel(234,35,332,29,edge,'@metal')+line([400,69],[400,383],edge,3,'7 7')+
       line([400,68],b,white,5)+point([400,68])+bob(b,22)+label(157,184,L+' m',aqua)+
       label(638,181,'g = '+g+' m/s²',amber)+label(400,424,intro?'From release · '+t.toFixed(1)+' s':'At 1 s  ·  T ≈ '+two(m.T)+' s');
   }
 });
 // x'' + b x' + 4x = 0, x(0)=1, v(0)=0.
 function response(b,t){
   if(b===4)return (1+2*t)*Math.exp(-2*t);
   if(b===5)return (4*Math.exp(-t)-Math.exp(-4*t))/3;
   const r=b/2,w=Math.sqrt(4-r*r);
   return Math.exp(-r*t)*(Math.cos(w*t)+r/w*Math.sin(w*t));
 }
 const dampingRule=i=>Q(i,'Which force removes mechanical energy in this viscous model?',
   'One proportional to velocity and opposite to it.','A restoring force proportional to displacement alone.','A constant force in the direction of travel.',
   'The damper has force −bv and power −bv², nonpositive when b ≥ 0.','Inspect force times velocity.');
 function regime(i,rev){
   const m=1+i,n=2+i%4,k=n*n*m,b=2*n*m+(i%3-1),D=b*b-4*m*k,key=D>0?'Overdamped':D===0?'Critical':'Underdamped';
   return story(`For mx″ + bx′ + kx = 0, take m = ${m} kg, b = ${b} kg/s, k = ${k} N/m.${rev?' A revised design quadruples the mass while keeping k.':''}`,
     N(rev?'Critical damping coefficient of the revision?':'Critical damping coefficient?',2*m*n*(rev?2:1),'kg/s','For a linear spring critical damping is 2√(mk).','Use the requested mass.'),
     Q(i,'Classify the original system.',key,...['Overdamped','Critical','Underdamped'].filter(s=>s!==key),
       'Compare the original damping coefficient with 2√(mk).','Use the original mass here.'),dampingRule(i));
 }
 city(53,{
   title:'Return without a bounce',goal:'Distinguish underdamped, critical and overdamped responses from the same release.',
   prediction:Q(0,'Does arbitrarily strong damping always speed up return to equilibrium?','No','Yes','Only for a linear spring',
     'High damping can produce a very slow nonoscillating return.','Compare the late behavior.'),
   reason:dampingRule(1),
   controls:[sel('drag','Damping b',['0 kg/s','2 kg/s','4 kg/s','5 kg/s']),range('time','Read at',['1 s','2 s','4 s'])],
   trials:[T('Observe b = 2 at two seconds.',{drag:1,time:1}),T('Try b = 4 at that time.',{drag:2,time:1}),T('Compare b = 5.',{drag:3,time:1})],
   experiment(v){
     const j=v.drag||0,b=[0,2,4,5][j],t=2**(v.time||0);
     return lab({b,t},[['Mass and stiffness','1 kg, 4 N/m'],['Position',fmt(response(b,t))+' m'],['Critical b','4 kg/s'],['Regime',['Undamped','Underdamped','Critical','Overdamped'][j]]],
       'Compare each response at the same time. Positions round to four decimals.','A 1 kg mass starts at x = 1 m from rest. Forces are −kx and −bv. Critical damping at b = 2√(mk) separates oscillating from nonoscillating return. These are ideal linear responses.');},
   guide:[N('For m = 1 kg and k = 4 N/m, compute critical b.',4,'kg/s','Twice the square root of four is four.','Use 2√(mk).')],
   transfer:i=>regime(i,false),advanced:i=>regime(i,true),
   paint({intro,k,u,m}){
     const b=intro?[0,2,4,5][k]:m.b,t=intro?u*4:m.t,x=403+173*response(b,t),xy=t=>[128+126*t,274-82*response(b,t)];
     return panel(64,50,25,94,edge,'@metal')+spring(89,98,x-28)+panel(x-28,65,56,66,amber,'@brass')+
       axes(128,374,508,206)+line([128,274],[632,274],edge,3,'6 6')+curve(100,j=>xy(4*j))+mark(xy(t))+
       label(391,429,'b = '+b+' kg/s',amber);
   }
 });
 function decrement(i,rev){
   const ratio=[2,3,4][i%3],interval=2+i%5,first=ratio*(i+1),cycles=rev?2:1;
   return story(`In an underdamped free vibration, a positive peak is ${first*ratio**(cycles-1)} mm and the positive peak ${cycles} full ${cycles===1?'cycle':'cycles'} later is ${i+1} mm. Elapsed time is ${interval*cycles} s. The peak envelope is A₀ exp(−γt).`,
     N('Estimate γ using natural logs. Round to the nearest hundredth.',two(Math.log(ratio)/interval),'s⁻¹','Take the natural log of the amplitude ratio and divide by total elapsed time.','The logarithm removes the exponential.'),
     N('Earlier peak divided by the next positive peak?',ratio,'factor','A fixed multiplier applies per full cycle. For two cycles take the positive square root of the total ratio.','Count the number of complete cycles.'),
     Q(i,'Why compare positive peaks at equal phase?', 'Their oscillatory factors agree, isolating the decay.','Every point on a damped trace is a peak.','Damping makes the period zero.',
       'Successive matching peaks differ by exactly one damped period.','Avoid comparing a crest with a zero crossing.'));
 }
 city(54,{
   title:'The peak recorder',goal:'Estimate an exponential amplitude decay rate from phase-matched measurements.',
   prediction:Q(1,'If successive positive peaks halve in equal time intervals, what pattern fits?','Exponential decay','A constant subtraction forever','Undamped oscillation',
     'Equal time intervals give equal ratios.','Compare ratios rather than differences.'),
   reason:dampingRule(0),
   controls:[range('seconds','Positive peak spacing',['1 s','2 s','4 s']),sel('ratio','Remaining amplitude per cycle',['One half','Three quarters'])],
   trials:[T('Halve amplitude every two seconds.',{seconds:1,ratio:0}),T('Keep two seconds but retain three quarters.',{seconds:1,ratio:1}),T('Stretch this cycle to four seconds.',{seconds:2,ratio:1})],
   experiment(v){const T=2**(v.seconds||0),q=v.ratio?.75:.5,g=-Math.log(q)/T;
     return lab({T,q,g},[['First positive peak','16 mm'],['Next peak',16*q+' mm'],['Third peak',16*q*q+' mm'],['Decay rate γ',fmt(g)+' s⁻¹']],
       'Vary the peak ratio and time separately. The rate rounds to four decimals.','For freely decaying linear motion, matching positive peaks satisfy A₂/A₁ = exp(−γT). Thus γ = ln(A₁/A₂)/T. T is the measured damped period. Changing both settings describes a different oscillator.');},
   guide:[N('A 16 mm peak falls to 8 mm in 2 s. Estimate γ to the nearest hundredth.',.35,'s⁻¹','ln(2)/2 is about 0.35 per second.','Use a natural logarithm.')],
   transfer:i=>decrement(i,false),advanced:i=>decrement(i,true),
   paint({intro,k,u,m}){
     const T=intro?2:m.T,g=intro?Math.log(2)/2:m.g,w=2*Math.PI/T;
     const xy=t=>[126+540*t/(3*T),221-143*Math.exp(-g*t)*(Math.cos(w*t)+g/w*Math.sin(w*t))];
     return axes(126,372,550,306)+line([126,221],[675,221],edge,3,'6 7')+
       curve(160,z=>xy(z*T*3))+seq(4).map(i=>mark(xy(i*T))).join('')+
       (intro?pulse(xy(k*T),u):'')+label(400,426,intro?'Positive peaks':'Peak spacing · '+T+' s',amber);
   }
 });

 // 6 · Constrained motion, variational dynamics and numerical error.
 const ropeRule=i=>Q(i,'What makes the strand count a motion constraint?',
   'One taut rope keeps its total length.','Each carrier always receives the same net force.','The pulley cancels the acceleration of gravity.',
   'Count each changing straight segment once. The fixed wrap lengths cancel.','Trace one rope end to end.');
 function hoist(i,rev){
   const n=2+i%2,a=(1+i)*(i%3===0?-1:1)*n;
   return story(`A hoist has a single taut inextensible rope. One vertical segment follows carrier A and ${n} parallel vertical segments follow carrier B. All other lengths are constant. Down is positive. ${rev?'A accelerates at '+signed(a)+' m/s².':'A moves by '+signed(a)+' m.'}`,
     N(rev?'Signed acceleration of B?':'Signed displacement of B?',-a/n,rev?'m/s²':'m','The signed sum for all changing segments is zero. Divide the opposite of the single-end value by the strand count.','A and B change the total rope length together.'),
     Q(i,'How can the speed relation be obtained?','Differentiate the total length constraint once.','Set each segment length individually constant.','Multiply both masses by gravity.',
       'A fixed total permits changes in its parts. Its time derivative vanishes.','Use the derivative of a sum.'),ropeRule(i));
 }
 city(61,{
   title:'The paired lifts',goal:'Relate displacements and accelerations by accounting for every moving segment.',
   prediction:Q(2,'A descends while a movable pulley supports B on two strands. Which motion of B fits a taut rope?','Up at half the speed','Down at twice the speed','Up at equal speed',
     'Two supporting segments shorten to pay out one descending end.','Count the changing lengths.'),
   reason:ropeRule(1),
   controls:[sel('rig','B support',['Single end','Movable pulley']),range('shift','A displacement',['−2 m','−1 m','+1 m','+2 m'])],
   trials:[T('Lower A by two meters on a single-end rig.',{rig:0,shift:3}),T('Fit a movable pulley under two strands.',{rig:1,shift:3}),T('Raise A by one meter.',{rig:1,shift:1})],
   experiment(v){
     const n=v.rig?2:1,a=[-2,-1,1,2][v.shift||0],b=-a/n;
     return lab({n,a,b},[['Moving strands at B',n],['Change on A',signed(a)+' m'],['Change on B',signed(b)+' m'],['Sum over all strands',a+n*b+' m']],
       'Compare signed changes from the dashed starting levels. Down is positive.','Take one taut inextensible rope and constant wrap lengths. Then ΔyA + n ΔyB = 0. Differentiating the length condition gives vA + n vB = 0 and aA + n aB = 0.');},
   guide:[N('Two strands support B. If A moves +4 m, what is the signed displacement of B?',-2,'m','Both supporting segments shorten by two meters.','Use down as positive.')],
   transfer:i=>hoist(i,false),advanced:i=>hoist(i,true),
   paint({intro,k,u,m}){
     const n=intro?k<2?1:2:m.n,d=35*(intro?2*Math.sin(Math.PI*(k%2+u)/2):m.a);
     const a=224+d,b=224-d/n,x=318,r=43,l=x-r,h=x+r,q=h+r,y=n===1?b:b+45;
     const carrier=(x,y,t,c)=>panel(x-38,y,76,53,c,glass,8)+label(x,y+38,t,c,34);
     const wrap=(cx,cy,s)=>curve(24,f=>[cx-r*Math.cos(Math.PI*f),cy+s*r*Math.sin(Math.PI*f)],amber,6);
     return rail(170,598,13)+line([x,39],[x,91],white,8)+rotor(x,91,39,-d/r*180/Math.PI)+
       line([l,91],[l,a],amber)+wrap(x,91,-1)+line([h,91],[h,b],amber)+
       (n===2?rotor(q,b,39,d/(2*r)*180/Math.PI)+wrap(q,b,1)+line([q+r,b],[q+r,35],amber)+
         line([q,b],[q,y],white,5)+point([q,b])+point([q+r,35]):'')+
       line([150,224],[l,224],white,3,'7 7')+line([n===1?h:q,224+y-b],[612,224+y-b],white,3,'7 7')+
       carrier(l,a,'A',aqua)+carrier(n===1?h:q,y,'B',amber)+arrow([680,143],[680,272],white)+
       label(680,318,'+',white,38)+label(400,421,n===1?'Single end':'Movable pulley',amber);
   }
 });
 const variationRule=i=>Q(i,'Which equation turns L into the motion law here?',
   'd/dt (∂L/∂v) = ∂L/∂x','L always equals zero.','Acceleration equals the numerical value of L.',
   'In a fixed, frictionless straight guide the Euler–Lagrange equation compares the time rate of momentum with the position derivative.','Compare quantities with force units.');
 function beadLaw(i,rev){
   const a=i+1,b=(2+i%4)*a,x=i%2?-2:1;
   return story(rev?`A frictionless bead on a line has L = ${a} v² − ${b} x² in SI units. At one instant x = ${x} m. Use d/dt (∂L/∂v) = ∂L/∂x.`:
     `A frictionless bead on a line has mass ${a} kg, spring stiffness ${b} N/m and displacement ${x} m. L = mv²/2 − kx²/2.`,
     N('Signed acceleration?',-b*x/a,'m/s²','Differentiating each squared term brings down the same factor of two. The acceleration has opposite sign to x.','Equate the time rate of the velocity derivative to the position derivative.'),
     N('What mass multiplies acceleration in the equation before any simplification?',a*(rev?2:1),'kg','The mass is twice the coefficient of v².','Differentiate the velocity term twice with respect to v.'),variationRule(i));
 }
 city(62,{
   title:'The bead and the spring',goal:'Derive a restoring acceleration from kinetic and potential energy on a fixed guide.',
   prediction:Q(1,'A bead sits to the right of equilibrium. With only a spring pulling along the guide, where does it accelerate?','Left','Right','It cannot accelerate until it moves.',
     'The restoring force points back toward equilibrium even at zero velocity.','Consider the spring force independently of the velocity.'),
   reason:variationRule(0),
   controls:[range('offset','Displacement',['−2 m','−1 m','+1 m','+2 m']),sel('speed','Speed',['0 m/s','2 m/s']),sel('mass','Mass',['1 kg','2 kg'])],
   trials:[T('Place one kilogram at +1 m from rest.',{offset:2,speed:0,mass:0}),T('Change speed only.',{offset:2,speed:1,mass:0}),T('Double mass at this speed.',{offset:2,speed:1,mass:1})],
   experiment(v){
     const x=[-2,-1,1,2][v.offset||0],m=v.mass?2:1,s=v.speed?2:0,K=m*s*s/2,V=2*x*x,a=-4*x/m;
     return lab({x,m,s,K,V,a},[['Kinetic energy',K+' J'],['Spring potential',V+' J'],['L = K − V',K-V+' J'],['Acceleration',signed(a)+' m/s²']],
       'Find two states with different L but the same acceleration.','For the fixed frictionless guide and stiffness k = 4 N/m, L = mv²/2 − kx²/2. The derivatives ∂L/∂v = mv and ∂L/∂x = −kx give ma = −kx. K + V is mechanical energy. L itself need not be conserved.');},
   guide:[N('With m = 2 kg, k = 4 N/m and x = −1 m, find the signed acceleration.',2,'m/s²','The restoring force is positive four newtons. Divide by mass.','Use ma = −kx.')],
   transfer:i=>beadLaw(i,false),advanced:i=>beadLaw(i,true),
   paint({intro,k,u,m}){
     const x=intro?2*Math.cos(2*(k+u)):m.x,K=intro?8-2*x*x:m.K,V=2*x*x,y=160,r=intro||m.m===1?31:41,b=400+112*x;
     const bar=(row,n,t,c)=>label(121,row+11,t,c)+panel(172,row-14,480,28,edge,navy,5)+(n>.001?panel(172,row-14,60*n,28,c,c===aqua?glass:'@brass',4):'');
     return rail(64,723,152)+panel(59,101,25,88,edge,'@metal')+line([400,77],[400,217],white,3,'7 7')+
       spring(84,y,b-r)+bob([b,y],r)+arrow([b,75],[b-65*x,75],amber)+
       bar(285,K,'K',aqua)+bar(342,V,'V',amber)+label(400,424,intro?'Energy exchange':m.m+' kg    ·    L = '+(K-V)+' J');
   }
 });

 // Unit oscillator in SI. "kick" uses the new velocity in the position update.
 const oscillator=(h,steps,kick=false)=>{
   let x=1,v=0;
   const states=[[x,v]];
   for(let j=0;j<steps;j++){
     const next=v-h*x;
     x+=h*(kick?next:v);
     v=next;
     states.push([x,v]);
   }
   return states;
 };
 const growth=([x,v])=>x*x+v*v;
 const driftRule=i=>Q(i,'What makes a widening phase orbit suspicious in this model?',
   'No driver adds energy and no drag removes it.','Positive position must imply positive acceleration.','Every position must be visited at a constant speed.',
   'The exact unforced ideal oscillator conserves mechanical energy. An expanding radius in the scaled phase plane signals error.','Check for energy entering the physical model.');
 function stepCase(i,rev){
   const h=i%2?.5:.25,x=i+1,v=2+i%5;
   return story(`A 1 kg mass on a 1 N/m spring starts at x = ${x} m, v = ${v} m/s. In SI numbers, forward Euler uses x′ = x + hv and v′ = v − hx with h = ${h} s. Take ${rev?'two steps':'one step'}.`,
     N('New position?',x+(rev?2:1)*h*v-(rev?h*h*x:0),'m','Every update uses the position and velocity from the beginning of that step.','Keep a separate pair of old values.'),
     N('New velocity?',v-(rev?2:1)*h*x-(rev?h*h*v:0),'m/s','Subtract the step times the old position each time.','Be careful with the negative sign.'),driftRule(i));
 }
 city(63,{
   title:'The growing orbit',goal:'Separate physical energy conservation from instability of a discrete update.',
   prediction:Q(1,'What should happen to the exact energy of an undriven, undamped spring and mass?','Stay constant','Increase every cycle','Decrease at each turn',
     'Kinetic and potential energy trade, but the total stays fixed.','Check for external work or energy loss.'),
   reason:driftRule(4),
   controls:[sel('step','Step h',['0.05 s','0.1 s','0.2 s']),range('steps','Update count',['4','8','16','32'])],
   trials:[T('Take sixteen steps of 0.2 seconds.',{step:2,steps:2}),T('Halve the step and double the count.',{step:1,steps:3}),T('Reduce the count to eight.',{step:1,steps:1})],
   experiment(v){
     const h=[.05,.1,.2][v.step||0],n=4*2**(v.steps||0),path=oscillator(h,n),q=path.at(-1);
     return lab({h,n,path},[['Elapsed',fmt(h*n)+' s'],['Position',fmt(q[0])+' m'],['Velocity',fmt(q[1])+' m/s'],['Energy ratio to start',fmt(growth(q))]],
       'Compare runs ending at the same physical time. The dashed ring is the exact orbit. Values round to four decimals.',
       'Take 1 kg and 1 N/m. Start at x = 1 m from rest. With SI numbers, a = −x. Forward Euler uses the old state twice, x′ = x + hv and v′ = v − hx. Then x′² + v′² = (1 + h²)(x² + v²). This creates false energy growth.');},
   guide:[N('Start at x = 1 m, v = 0. With h = 0.1 s and the unit spring, find the forward Euler velocity after one step.',-.1,'m/s','Subtract 0.1 times the old position from zero.','Use the old position.')],
   transfer:i=>stepCase(i,false),advanced:i=>stepCase(i,true),
   paint({intro,k,u,m}){
     const path=intro?oscillator(.2,32):m.path,L=intro?(k+u)*8:m.n,n=Math.floor(L);
     const xy=([x,v])=>[388+91*x,213-91*v],end=xy(mix(path[n],path[n+1]||path[n],L-n));
     const pts=path.slice(0,n+1).map(xy).concat([end]);
     return arrow([150,213],[617,213],edge,4)+arrow([388,399],[388,29],edge,4)+label(651,222,'x')+label(428,48,'v')+
       curve(80,t=>xy([Math.cos(2*Math.PI*t),Math.sin(2*Math.PI*t)]),white,4,'8 8')+graph(pts)+
       pointsEvery(pts)+mark(end)+label(400,432,intro?'Velocity against position':m.n+' steps  ·  h = '+m.h+' s',amber);
   }
 });
 const pointsEvery=pts=>pts.map(([x,y])=>circle([x,y],4,aqua,navy,2)).join('');
 const comparisonRule=i=>Q(i,'How should the two integrators be compared?',
   'Match the oscillator, starting state, time step and end time.','Change the spring when changing methods.','Check one endpoint and assume every earlier value agrees.',
   'Keep the physical problem and step schedule fixed, then inspect the whole energy record.','Control the starting energy and total elapsed time.');
 function energyCase(i,rev){
   const x=1+i,h=i%2?.5:.25,n=rev?2:1;
   // Ratios are independent of amplitude. Absolute energy keeps the scale explicit.
   const E=x*x/2*(1+h*h)**n;
   const y=rev?1-3*h*h+h**4:1-h*h,v=rev?-2*h+h**3:-h;
   return story(`A 1 kg mass on a 1 N/m spring starts from rest at x = ${x} m. In SI, use v′ = v − hx with h = ${h} s. Forward Euler uses x′ = x + hv. Kick-first Euler uses x′ = x + hv′. Compare after ${n} ${rev?'steps':'step'}. E = (x² + v²)/2. Round each energy to the nearest hundredth, rounding exact ties up.`,
     N('Forward Euler energy?',two(E),'J','Forward Euler multiplies energy by 1 + h² every step in this unit system.','Carry full precision until the energy is computed.'),
     N('Kick-first Euler energy?',two((y*y+v*v)*x*x/2),'J','Update velocity first, then use that new velocity to move. Square both final values.','Do not reuse the forward Euler position.'),
     Q(i,'For these step sizes, what does a bounded oscillation in computed energy establish?',
       'Energy error stays limited over the observed run.','The trajectory is exact at every instant.','The model must contain a physical damper.',
       'Bounded error can coexist with phase error. Exact conservation is a stronger claim.','A small deviation is still a deviation.'));
 }
 city(64,{
   title:'The long run',goal:'Compare two integration orders at matched elapsed times and judge bounded error against systematic drift.',
   prediction:Q(3,'Two spring solvers agree at launch. Is that enough to validate their long runs?','No','Yes','Only if launch speed is zero',
     'Step errors can accumulate regardless of agreement at the first point.','Inspect the time history.'),
   reason:comparisonRule(2),
   controls:[sel('step','Step size',['0.05 s','0.1 s','0.2 s']),range('time','End time',['4 s','8 s','20 s'])],
   trials:[T('Compare both methods for twenty seconds at 0.2 s.',{step:2,time:2}),T('Halve the step at the same end time.',{step:1,time:2}),T('Halve the step once more.',{step:0,time:2})],
   experiment(v){
     const h=[.05,.1,.2][v.step||0],t=[4,8,20][v.time||0],n=Math.round(t/h);
     const forward=oscillator(h,n).map(growth),kick=oscillator(h,n,true).map(growth);
     return lab({h,t,n,forward,kick},[['Steps per method',n],['Forward · final ratio',fmt(forward.at(-1))],['Kick-first · final ratio',fmt(kick.at(-1))],['Kick-first · ratio range',fmt(Math.min(...kick))+' to '+fmt(Math.max(...kick))]],
       'Compare energy divided by launch energy over the full run. The trace uses its natural log, with zero for no change. Ratios round to four decimals.',
       'For 1 kg and 1 N/m, start at x = 1 m from rest. Both use v′ = v − hx in SI. Forward Euler uses x′ = x + hv. Kick-first uses x′ = x + hv′. For 0 < h < 2 here, kick-first preserves x² + v² − h x v and bounds the energy error. It need not preserve exact energy or phase.');},
   guide:[N('Kick first from x = 1 m and v = 0. With the unit spring and h = 0.5 s, find x after one step.',.75,'m','The updated velocity is −0.5 m/s. Use it for the next position.','Move only after changing speed.'),comparisonRule(1)],
   transfer:i=>energyCase(i,false),advanced:i=>energyCase(i,true),
   paint({intro,k,u,m}){
     const t=intro?20:m.t,h=intro?.2:m.h,n=Math.round(t/h),a=intro?oscillator(h,n).map(growth):m.forward,
       b=intro?oscillator(h,n,true).map(growth):m.kick,l=intro?(k+u)*n/4:n;
     const y=z=>327-235*Math.log(z)/Math.max(.25,Math.log(a[n]));
     const xy=(s,i)=>[104+580*i/n,y(s[i])];
     const trace=(s,c,d,cap)=>{
       const j=Math.floor(l),tail=mix(xy(s,j),xy(s,Math.min(n,j+1)),l-j);
       return graph(seq(j+1).map(i=>xy(s,i)).concat([tail]),c,5,d)+cap(tail,c);
     };
     return axes(104,365,580,292)+(!intro?label(59,y(a[n])+9,two(Math.log(a[n])),white,27):'')+line([104,327],[684,327],white,2,'8 8')+label(69,338,'0')+
       line([101,43],[165,43],aqua)+label(252,53,'Forward',aqua)+line([415,43],[474,43],amber,5,'7 6')+label(574,53,'Kick-first',amber)+
       trace(a,aqua,'none',point)+trace(b,amber,'10 7',mark)+label(400,424,intro?'Log energy ratio · time':'Log ratio · '+t+' s at h = '+h);
   }
 });
})(typeof window==='undefined'?globalThis:window);
