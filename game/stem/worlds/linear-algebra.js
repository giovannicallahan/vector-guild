/* Linear Algebra · The orbital repair yard. Coordinates, axes and weights
   are mathematical data. Only the SVG camera works in screen coordinates. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A service pod leaves its cradle.|Its route starts above the origin.|Move both stations across the chart.|Will the command still work?',
  12:'Two short burns move our pod.|Connect the arrows tip to tail.|Reverse one burn and double it.|Where will the pod finish?',
  13:'A crosswind nudges the survey pod.|We need its effect along the rail.|Turn the wind across our path.|When does that effect disappear?',
  14:'Our pod needs one final correction.|A beacon marks the docking point.|Account for the burn already made.|Will the correction cross it squarely?',
  21:'The new engines point different ways.|Each engine can also run backward.|Combine the two burns into one.|Can we reach the beacon?',
  22:'Two vanes steer the mapping beam.|They carry a square of light.|Slide each tip along its guide.|What happens when the vanes align?',
  23:'A cargo drone moves inside this bay.|Three commands appear on its console.|Try lifting above the floor.|Are all three directions really independent?',
  24:'The spare engines share one circuit.|We can keep only two online.|Shut one down and test the map.|Which shutdown strands the pod?',
  31:'Two tracking dishes report overlapping clues.|Each line marks possible pod locations.|Combine their reports to isolate one coordinate.|Which locations still fit both?',
  32:'The position report has three entries.|Two readings lock down the route.|Slide the remaining control by hand.|How much freedom does it leave?',
  33:'Two inputs feed the same display.|Watch the two meters together.|Change both inputs without changing either reading.|Where can the display actually go?',
  34:'The rescue beacon gives two constraints.|One safe location is already known.|Follow the direction the sensors miss.|Does that find every possible location?',
  41:'A camera sends positions through two filters.|The first stretches the horizontal direction.|The second turns the whole image.|Which filter acts on the input first?',
  42:'A square sail catches the light.|Its two edges define a frame.|Pass one edge across the other.|What changes besides the area?',
  43:'A scan travels through a narrow channel.|Try to recover the original signal.|Now shut down one channel completely.|Can every signal still be recovered?',
  44:'Two crews calibrate the same camera.|One tilts the image before turning it.|The other crew reverses those steps.|Can one test point settle the argument?',
  51:'A probe must reach the guide wire.|Several landing points look close.|Compare each approach with the wire.|Which path uses the least cable?',
  52:'Three probes estimate one constant signal.|Slide a shared estimate between them.|A large miss carries extra weight.|Where is the total penalty smallest?',
  53:'A faint channel carries a hidden reading.|The sensor reports a tiny change.|Turn down the gain and read again.|How certain is the recovered value?',
  54:'Three readings suggest a steady climb.|A line leaves three signed errors.|Test the height and tilt separately.|Does either adjustment improve the fit?',
  61:'A magnetic lens moves each arrow.|Most arrows leave their original lines.|Try a direction that flips backward.|Could that still be a special direction?',
  62:'The relay mixes two channels repeatedly.|Try a different pair of axes.|Each axis might carry a separate signal.|When does that shortcut fail?',
  63:'A round test pattern enters the lens.|The lens stretches and turns it.|Trace the longest and shortest radii.|Which input directions made those marks?',
  64:'One last image must reach the crew.|Each layer costs precious storage space.|Some faint detail may be noise.|Which layers can we defend keeping?'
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
 const add=([x,y],[u,v])=>[x+u,y+v],mul=([x,y],k)=>[k*x,k*y],dot=([x,y],[u,v])=>x*u+y*v,det=([x,y],[u,v])=>x*v-y*u;
 const mix=(a,b,u)=>add(mul(a,1-u),mul(b,u)),O=[0,0];
 const fmt=x=>Number(x.toFixed(4)),pair=a=>'('+a.map(fmt).join(', ')+')';
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const aqua='#77fff5',amber='#ffd477',white='#f1fcff',rose='#ff98af',edge='#5f92b2',navy='#021427',glass='@pane';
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
 const chart=(x=400,y=219,s=43)=>([u,v])=>[x+s*u,y-s*v];
 function grid(c,r=4){
   return seq(r*2+1).map(i=>{
     const j=i-r,d=j?1.4:3,k=j?edge:white;
     return line(c([j,-r]),c([j,r]),k,d)+line(c([-r,j]),c([r,j]),k,d);
   }).join('');
 }
 const plane=(c,r=4)=>fade(grid(c,r),.62);
 const pulse=(x,u,c=aqua)=>fade(circle(x,16+25*u,c,'none',4),1-u);
 const vessel=x=>group(region([[-17,-12],[19,0],[-17,12],[-8,0]],amber,'@brass')+circle([0,0],5,white,navy,2),'translate('+p(x)+')');
 const tile=(c,a,b)=>region([O,a,add(a,b),b].map(c))+line(c(a),c(add(a,b)),amber,4,'7 6')+arrow(c(O),c(a),aqua)+arrow(c(O),c(b),amber);
 function stage(id,body){
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#174369"/><stop offset="1" stop-color="#030d21"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    <pattern id="!stars" width="103" height="119" patternUnits="userSpaceOnUse"><circle cx="12" cy="4" r="1.6" fill="#b8d6fa" opacity=".35"/><circle cx="78" cy="52" r="1" fill="#95ccef" opacity=".46"/></pattern>`;
   const field=`<rect width="800" height="450" fill="@sky"/><rect width="800" height="450" fill="@stars"/>`+
     fade([322,336,369].map(r=>circle([400,230],r,edge,'none',1)).join(''),.22);
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','la'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#la'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U01-P07-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Linear Algebra',lines:lines[n].split('|'),
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),
     draw({time=0,mode='intro',values={},data,motion=true}={}){
       const t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4)),intro=mode==='intro';
       const v=intro&&motion?Math.min(1,(t-k*4)/3.65):1,u=v*v*(3-2*v);
       return stage(n,paint({intro,k,u,m:(data||mission.experiment(values)).model}));
     }};
 }
 // 1. Coordinates in metres, with east and north positive.
 const location=i=>Q(i,'Why can the same displacement work from a new cradle?',
   'A common translation cancels in the difference.','Every endpoint is the origin.','A vector has no direction.',
   'Subtract the start from the finish in each coordinate. A common shift cancels.','Move both stations by one meter east.');
 function travel(i,back){
   const start=[-2-i,4+i%5],d=[3+i%7,-2-i%6],end=add(start,d);
   return story(back?`The pod arrived at ${pair(end)} m using displacement ${pair(d)} m. Recover its start.`:
     `A pod moves from ${pair(start)} m to ${pair(end)} m. Coordinates are east then north.`,
     N(back?'Original east coordinate?':'East displacement?',back?start[0]:d[0],'m','Finish equals start plus displacement, component by component.','Check the sign on the east axis.'),
     N(back?'Original north coordinate?':'North displacement?',back?start[1]:d[1],'m','Downward displacements are negative.','Write the vertical equation separately.'),location(i));
 }
 city(11,{
   title:'A movable cradle',goal:'Separate a point’s coordinates from the change between two points.',
   prediction:Q(1,'Move both endpoints east equally. What happens to the displacement?','It stays the same.','It doubles.','It points east.','Only their difference matters.','Keep the arrow rigid.'),
   reason:location(2),
   controls:[range('shift','Shift both stations east',['0 m','1 m','2 m']),sel('rise','North displacement',['1 m','−2 m'])],
   trials:[T('Move both stations two meters east.',{shift:2,rise:0}),T('Keep the shift and travel south.',{shift:2,rise:1})],
   experiment(v){const a=[-3+(v.shift||0),1],d=[4,v.rise?-2:1],b=add(a,d);
     return lab({a,b},[['From',pair(a)+' m'],['To',pair(b)+' m'],['Displacement',pair(d)+' m']],
       'Compare arrows with different starting points.','Coordinates read east, north. A displacement vector is the change, finish minus start. It can be translated without changing its length or direction.');},
   guide:[N('From (−1, 1) to (3, −1), what is the north displacement?',-2,'m','Final −1 minus initial 1 gives −2.','North is positive.')],
   transfer:i=>travel(i,false),advanced:i=>travel(i,true),
   paint({intro,k,u,m}){
     const a=intro?[-3+(k<2?0:k===2?2*u:2),1]:m.a,b=intro?add(a,[4,1]):m.b,c=chart();
     return plane(c)+line(c(a),c([b[0],a[1]]),edge,4,'9 7')+line(c([b[0],a[1]]),c(b),edge,4,'9 7')+
       arrow(c(a),c(b),aqua,7)+point(c(a))+mark(c(b))+(intro?vessel(c(mix(a,b,k===2?.5:u))):'')+
       label(109,164,'Start',aqua)+label(687,132,'Dock',amber)+label(400,432,'East →     North ↑');
   }
 });
 const sumRule=i=>Q(i,'Why place the second arrow at the first tip?','Each command starts where the previous one ends.','Arrow lengths always add.','Both commands must use the same axis.',
   'Add signed components. Only moves pointing in the same direction add their full lengths.','Follow the pod through both burns.');
 function burns(i,infer){
   const a=[i+2,3-i%7],b=[-1-i%3,2+i%4],r=[-2,3,-1,2][i%4],p=add(a,mul(b,r));
   return story(infer?`The command ${pair(a)} + k ${pair(b)} ends at ${pair(p)} from the origin. The second burn lasts |k| ticks.`:
      `Start at the origin. Add ${pair(a)} and ${r} times ${pair(b)}. Components are meters.`,
     infer?N('Find the signed multiplier k.',r,'factor','Subtract the first vector, then divide one component by its nonzero counterpart.','Check both coordinates with the same multiplier.'):
       N('Final horizontal coordinate?',p[0],'m','Multiply the entire second vector before adding.','A negative times a negative is positive.'),
     infer?Q(i,'How does the second burn compare with its reference direction?',r<0?'Reversed':'Same direction',r<0?'Same direction':'Reversed','Perpendicular',
       'A negative scalar reverses a nonzero vector. Its magnitude scales the length.','Check the sign of k.'):
       N('Final vertical coordinate?',p[1],'m','The vertical component uses that same multiplier.','Keep both signs.'),sumRule(i));
 }
 city(12,{
   title:'Burn sequence',goal:'Construct vector sums and interpret scaling by a negative factor.',
   prediction:Q(0,'What does multiplying a nonzero burn by −2 do?','Reverse it and double the length.','Turn it 90°.','Halve its length.',
     'The sign reverses the arrow. Magnitude two stretches it.','Separate sign and size.'),
   reason:sumRule(1),
   controls:[range('burn','Second multiplier',['−2','−1','1','2']),sel('order','Fire first',['Horizontal','Diagonal'])],
   trials:[T('Use the positive diagonal once.',{burn:2,order:0}),T('Reverse the order of these two commands.',{burn:2,order:1}),T('Double and reverse the diagonal.',{burn:0,order:1})],
   experiment(v){
     const k=[-2,-1,1,2][v.burn||0],a=[2,0],b=[k,k],p=add(a,b),first=v.order?b:a;
     return lab({first,p},[['First tip',pair(first)],['Scaled diagonal',pair(b)],['Final position',pair(p)]],
       'Compare intermediate and final positions.','The horizontal burn is (2, 0). Scale the diagonal (1, 1) in both coordinates. Addition commutes, so reversing the order keeps the endpoint but can change the path.');
   },
   guide:[N('Add (2, 0) and minus twice (1, 1). What is the final x?',0,'m','The horizontal components cancel.','Use 2 + (−2).'),sumRule(0)],
   transfer:i=>burns(i,false),advanced:i=>burns(i,true),
   paint({intro,k,u,m}){
     const c=chart(),a=intro?[2,0]:m.first,b=intro?add(a,mul([1,1],k<2?1:k===2?1-3*u:-2)):m.p;
     return plane(c)+line(c(O),c(b),white,4,'6 7')+arrow(c(O),c(a),aqua)+arrow(c(a),c(b),amber)+
       (intro?vessel(c(k===0?mix(O,a,u):mix(a,b,u))):mark(c(b)))+label(111,110,'First',aqua)+label(687,110,'Second',amber)+
       label(400,431,intro?'Burn sequence':'End '+pair(b));
   }
 });
 const signRule=i=>Q(i,'What does a zero dot product prove for two nonzero vectors?','Their directions meet at a right angle.','One length is zero.','They are equal.',
   'The dot product is the product of the lengths and the cosine of the angle. Nonzero lengths leave cosine zero.','The zero vector needs separate treatment.');
 function align(i,infer){
   const a=[2+i,1],b=[1+i%3,0],offset=infer?0:[-3,0,4][i%3];
   b[1]=offset-a[0]*b[0];
   const kind=offset<0?'Obtuse':offset===0?'Right':'Acute';
   return story(infer?`A tracking vector ${pair(a)} is perpendicular to (${b[0]}, y).`:`Compare the nonzero vectors ${pair(a)} and ${pair(b)} tail to tail.`,
     infer?N('Recover y.',b[1],'units','Set the sum of component products equal to zero.','Cancel the horizontal product.'):
       N('Compute the dot product.',offset,'units²','Multiply matching coordinates and add the signed products.','Pair x with x and y with y.'),
     infer?Q(i,'If the second vector is reversed, is the condition preserved?','Yes, negating zero leaves zero.','No, every sign changes the angle type.','No, the length halves.',
       'The new dot product is the negative of the old one.','Reverse both coordinates of one vector.'):
       Q(i,'Which angle do they form?',kind,...['Obtuse','Right','Acute'].filter(x=>x!==kind),
         'Positive, zero and negative products distinguish acute, right and obtuse angles.','Compare the sign to zero.'));
 }
 city(13,{
   title:'A crosswind on the rail',goal:'Use a dot product to test direction and perpendicularity.',
   prediction:Q(1,'Push due north on an eastward track. How much push acts along the track?','None','All of it','Half of it',
      'The push is perpendicular to the track.','Split the push into east and north components.'),
   reason:signRule(2),
   controls:[range('wind','Wind x',['−2','0','2']),sel('rail','Rail heading',['East','Northeast'])],
   trials:[T('Make the wind vertical on the east rail.',{wind:1,rail:0}),T('Turn the rail northeast.',{wind:1,rail:1}),T('Find the new perpendicular wind.',{wind:0,rail:1})],
   experiment(v){const a=v.rail?[2,2]:[3,0],b=[2*(v.wind||0)-2,2],d=dot(a,b);
     return lab({a,b},[['Rail',pair(a)],['Wind',pair(b)],['Dot product',d],['Angle',d<0?'Obtuse':d?'Acute':'Right']],
       'Find two different perpendicular pairs.','Multiply corresponding components and add. For nonzero arrows the sign gives the angle type. Divide by rail length to get the signed wind component along it.');},
   guide:[N('Find the dot product of (2, 2) and (−2, 2).',0,'units²','The two signed products cancel.','Add the products, not the lengths.')],
   transfer:i=>align(i,false),advanced:i=>align(i,true),
   paint({intro,k,u,m}){
     const c=chart(),a=intro?[3,0]:m.a,b=intro?[2*Math.cos((k+u)*Math.PI/5),2]:m.b,f=mul(a,dot(a,b)/dot(a,a));
     return plane(c)+line(c(mul(a,-1.15)),c(mul(a,1.15)),edge,19)+arrow(c(O),c(a))+arrow(c(O),c(b),amber)+
       line(c(b),c(f),white,4,'6 8')+mark(c(f))+label(112,136,'Wind',amber)+label(690,285,'Rail',aqua);
   }
 });
 function docking(i,review){
   const a=[1+i,2+i%4],err=review?i%3-1:i%2,d=[-a[1],a[0]+err],target=add(a,d),s=dot(a,d);
   return story(`Start at the origin, fire ${pair(a)} m and then correct to ${pair(target)} m. ${review?'Only the correction’s north component may change. Allow the final point to move.':'Test the two successive burns for perpendicularity.'}`,
     N('Required east correction?',d[0],'m','Subtract the first endpoint from the target.','Check the horizontal residual.'),
     review?N('What signed change in the north correction makes the burns perpendicular?',-err,'m','The needed change cancels the dot product divided by the first north component.','Write the new dot product with an added unknown.'):
       N('What is the dot product of the two burns?',s,'m²','Take the dot product with the correction, not the endpoint.','Find both correction components first.'),
     Q(i,'Did the original correction make a right angle?',s?'No':'Yes',s?'Yes':'No','Final position alone proves it.',
       'The original dot product is '+s+' m². Both burns are nonzero.','Use the original, unadjusted command.'));
 }
 city(14,{
   title:'The docking correction',goal:'Recover a missing burn from the target and test its angle with the first.',
   prediction:Q(1,'Which operation recovers a final burn?','Target minus current position','Current position minus target','Target plus start',
     'Adding the missing command to the current position must reach the target.','Rearrange current + command = target.'),
   reason:signRule(1),
   controls:[range('dock','Dock height',['2 m','3 m','4 m']),sel('start','First burn',['(2, 1) m','(3, 1) m'])],
   trials:[T('Try the middle dock with the first burn.',{dock:1,start:0}),T('Change the first burn only.',{dock:1,start:1}),T('Raise the dock by a meter.',{dock:2,start:1})],
   experiment(v){const a=[2+(v.start||0),1],t=[1,2+(v.dock||0)],b=add(t,mul(a,-1));
     return lab({a,t},[['Start','(0, 0) m'],['Dock',pair(t)+' m'],['Correction',pair(b)+' m'],['Dot product',dot(a,b)+' m²']],
       'Find a dock where the second burn is perpendicular to the first.','The correction equals target minus first displacement. Shift the correction back to the origin to compare directions. A dot product of zero certifies a right angle here.');},
   guide:[N('After (2, 1), the target is (1, 3). What is the north correction?',2,'m','3 minus 1 gives two meters north.','Work in the second coordinate.'),signRule(1)],
   transfer:i=>docking(i,false),advanced:i=>docking(i,true),
   paint({intro,k,u,m}){const c=chart(385,302,47),a=intro?[2,1]:m.a,t=intro?[1,3]:m.t;
     return fade(seq(9).map(i=>line(c([i-4,-2]),c([i-4,6]),edge,2)+line(c([-4,i-2]),c([4,i-2]),edge,2)).join(''),.75)+line(c([-4,0]),c([4,0]),white,3)+line(c([0,-2]),c([0,6]),white,3)+point(c(O))+arrow(c(O),c(a))+line(c(O),c(t),edge,4,'7 8')+mark(c(t))+
       (intro&&k<2?pulse(c(t),u):arrow(c(a),c(t),amber))+(intro?vessel(c(k<2?mix(O,a,u):mix(a,t,u))):'')+
       label(105,314,'Start',aqua)+label(673,142,'Dock',amber);}
 });
 // 2. A finite sample of coefficients illustrates a real span.
 const spanRule=i=>Q(i,'What does the span include?','Every combination with real coefficients','Only the displayed endpoints','Only positive whole multiples',
   'Each command may be scaled by any real number. The displayed settings are examples.','Imagining negative thrust is essential.');
 function combine(i,rev){
   const k=2+i%4,a=i-2,b=3-i%8,p=[k*a+b,b],change=1+i%5;
   return story(`The controls give s(${k}, 0) + t(1, 1). The target is ${pair(p)}.${rev?' The dock then moves '+change+(change===1?' unit':' units')+' north without moving east.':''}`,
     N('What original s is needed?',a,'factor','The y equation sets t. Subtract t from x before dividing by the first engine length.','The horizontal engine never changes height.'),
     rev?N('What new t follows the moved dock?',b+change,'factor','Only the second engine contributes height.','Use the updated north coordinate.'):
       N('What t is needed?',b,'factor','One unit of t changes y by one.','Read the vertical equation.'),
     rev?Q(i,'What must happen to s?', 'Decrease to cancel the extra eastward motion.','Increase by the same amount.','Remain unchanged.',
       'A larger t adds the same amount east and north.','Hold the first coordinate fixed.'):spanRule(i));
 }
 city(21,{
   title:'The oblique thruster',goal:'Combine skew engine commands to reach a target and explain the signs.',
   prediction:Q(1,'One engine moves east. Another moves northeast. Can the pair produce due north with signed controls?','Yes','Never','Only with equal positive settings',
     'Backward eastward thrust cancels the diagonal’s horizontal part.','Separate the two coordinates.'),
   reason:spanRule(2),
   controls:[range('a','East coefficient',['−1','0','1']),range('b','Diagonal coefficient',['−2','1','2'])],
   trials:[T('Set east to zero and diagonal to two.',{a:1,b:2}),T('Cancel the east displacement.',{a:0,b:2}),T('Reverse the diagonal.',{a:0,b:0})],
   experiment(v){const a=2*((v.a||0)-1),b=[-2,1,2][v.b||0],p=[a+b,b];
     return lab({a,b,p},[['East term',pair([a,0])],['Diagonal term',pair([b,b])],['Combined',pair(p)],['Target (0, 2)',p[0]===0&&p[1]===2?'Reached':'Missed']],
       'Use s(2, 0) + t(1, 1) to reach the marked dock.','A linear combination adds scalar multiples of vectors. The vertical coordinate fixes t, then the horizontal coordinate fixes s. The full span permits all real coefficients.');},
   guide:[N('To reach (0, 2) with t = 2, what s cancels the east component?',-1,'factor','2s + 2 must be zero.','Use both x components.')],
   transfer:i=>combine(i,false),advanced:i=>combine(i,true),
   paint({intro,k,u,m}){const c=chart(),a=intro?2: m.a,b=intro?1+(k+u)/5:m.b,p=[a+b,b];
     return plane(c)+arrow(c(O),c([a,0]))+arrow(c([a,0]),c(p),amber)+line(c(O),c(p),white,4,'5 8')+
       mark(c([0,2]))+point(c(p))+label(111,145,'Target',amber)+label(689,145,'End',aqua)+label(400,433,intro?'Two engines':pair(p));}
 });
 const independence=i=>Q(i,'Why can two nonzero arrows fail to span the plane?','One may be a scalar multiple of the other.','They may have different lengths.','They may start together.',
   'Collinear commands stay on one line even with arbitrary real coefficients.','Check whether one direction adds anything new.');
 function dependence(i,rev){
   const r=i+2,m=2+i%4,d=rev?i%3-1:i%2;
   return story(rev?`Take u = (1, ${r}) and v = (${m}, k). A report says k is ${m*r+d}.`:`Compare u = (1, ${r}) with v = (${m}, ${m*r+d}). Allow any real coefficients.`,
     rev?N('Which k makes the pair dependent?',m*r,'units','The horizontal components force the multiplier. Apply it vertically.','Find the only possible scalar.'):
       N('What signed area det[u v] do these columns give?',d,'square units','Compute first x times second y minus first y times second x.','Subtract the cross products in order.'),
     Q(i,rev?'At the reported value, what is the span?':'What is the span?',d?'The full plane':'One line',d?'One line':'The full plane','Only the origin',
       'Compare the vertical coordinate with the value required by the proportionality test. Neither vector is zero.','One inconsistent component breaks proportionality.'),independence(i));
 }
 city(22,{
   title:'The vanes of light',goal:'Move both images of the unit axes and connect collapsed area with lost reach.',
   prediction:Q(1,'The two motors point along one line but have different lengths. Can they steer across the whole plane?','No','Yes','Only at high thrust',
      'Their combinations never leave the line.','Allow both positive and negative thrust.'),
   reason:independence(0),
   controls:[range('first','Round tip height',['−1','0','1']),range('second','Diamond height',['−1','0','1','2'])],
   trials:[T('Bring both tips to height zero.',{first:1,second:1}),T('Lift the diamond to height one.',{first:1,second:2}),T('Try the nonhorizontal parallel pair at heights one and two.',{first:2,second:3})],
   drag({x,y}){
     if(!Number.isFinite(x)||!Number.isFinite(y))return null;
     const first=x*800<400,idx=Math.round((222-450*y)/56)+1;
     return {id:first?'first':'second',value:Math.min(first?2:3,Math.max(0,idx))};
   },
   experiment(v){
     const a=[1,(v.first||0)-1],b=[2,(v.second||0)-1],area=det(a,b);
     return lab({a,b},[['Round u',pair(a)],['Diamond v',pair(b)],['Signed area',area],['Square image area',Math.abs(area)],['Reachable set',area?'Whole plane':'A line through the origin']],
       'Drag each tip vertically or move its slider. Find two ways to lose a dimension.','The unit square maps to corners 0, u, u + v and v. Signed area is uₓvᵧ − uᵧvₓ. Its magnitude measures area. Nonzero area means independent directions and a basis for the plane.');},
   guide:[N('For u = (1, 1) and v = (2, 2), how much area remains?',0,'square units','The columns are proportional. Their two cross products cancel.','Watch the square collapse.'),spanRule(0)],
   transfer:i=>dependence(i,false),advanced:i=>dependence(i,true),
   paint({intro,k,u,m}){
     const a=intro?[1,-1+(k+u)/4]:m.a,b=intro?[2,1+(k+u)/5]:m.b,c=chart(316,222,56);
     return plane(c,3)+[1,2].map(j=>line(c([j,-1]),c([j,j]),edge,9,'5 9')).join('')+
       tile(c,a,b)+point(c(a))+mark(c(b))+label(92,105,'u',aqua,38)+label(670,105,'v',amber,38)+
       label(400,438,intro?'Mapped square':'Area · '+Math.abs(det(a,b)));
   }
 });
 const basisRule=i=>Q(i,'Which test certifies a basis for a space?','The list spans it and is independent.','The list contains many long vectors.','Every pair has the same length.',
   'A basis reaches every vector in the space with unique coefficients.','Both reach and no redundancy matter.');
 function dimensions(i,rev){
   const n=i+2,k=2+i%5,h=i%2?0:1,count=h?3:2,extra=rev&&i%3!==0;
   return story(`In three dimensions use (${n}, 0, 0), (0, ${k}, 0) and (${n}, ${k}, ${h}).${rev?extra?' Add the vector (0, 0, 1) to the list.':' Add the vector (1, 1, 0) to the list.':''}`,
     rev?N('How many vectors must be removed from the enlarged list to leave a basis for its span?',extra?1:4-count,'vectors','The number to remove is four minus the dimension of the enlarged span.','First ask whether any vector reaches above the floor.'):
       N('What is the dimension of the span?',count,'dimensions','The first two cover the floor. The third contributes a direction only if it rises above the floor.','Inspect the final component.'),
     Q(i,'If you remove the third original vector, does the remaining list cover all three dimensions?',extra?'Yes':'No',extra?'No':'Yes','Only when the floor vectors are equal.',
       extra?'The newly added vertical vector still supplies height.':'All remaining directions have zero height.','Track whether a vertical component remains.'),basisRule(i));
 }
 city(23,{
   title:'Cargo bay lift',goal:'Count independent directions and distinguish dimension from the number of commands.',
   prediction:Q(0,'Three commands all stay on a horizontal floor. Can they lift a drone?','No','Yes','Only if none vanish.',
     'Every combination still has zero height.','Sum the vertical components.'),
   reason:basisRule(2),
   controls:[sel('lift','Third command',['Along floor','Upward','No command']),sel('side','Second floor axis',['Active','Disabled'])],
   trials:[T('Enable the vertical command.',{lift:1,side:0}),T('Turn off the second floor axis.',{lift:1,side:1}),T('Compare with a diagonal floor command.',{lift:0,side:1})],
   experiment(v){const lift=v.lift||0,side=!v.side,r=1+Number(side)+Number(lift===1||!side&&lift===0);
     return lab({lift,side},[['Fixed','(1, 0, 0)'],['Second',side?'(0, 1, 0)':'Off'],['Third',['(1, 1, 0)','(0, 0, 1)','Off'][lift]],['Commands',1+Number(side)+Number(lift!==2)],['Span dimension',r]],
       'Make three commands describe only two dimensions.','Dimension counts basis directions. A basis spans the space with no redundant vector. Here the diagonal can replace the second floor direction but adds nothing if that direction is already available.');},
   guide:[N('Both floor axes and their sum are active. What dimension can they reach?',2,'dimensions','The diagonal adds no new direction.','Check the height component.')],
   transfer:i=>dimensions(i,false),advanced:i=>dimensions(i,true),
   paint({intro,k,u,m}){
     const p=(x,y,z)=>[363+157*x-120*y,176+70*x+84*y-127*z],a=p(0,0,0),b=p(1,0,0),d=p(0,1,0),f=p(1,1,0),h=p(0,0,1);
     const side=intro?k!==2:m.side,lift=intro?k<2?0:1:m.lift;
     return region([a,b,f,d])+region([a,d,p(0,1,1),h],edge,'none',2)+region([b,p(1,0,1),h,a],edge,'none',2)+
       line(f,p(1,1,1),edge,2,'7 8')+arrow(a,b)+(side?arrow(a,d,white):'')+(lift!==2?arrow(a,lift?h:f,amber):'')+
       (intro?vessel(mix(a,lift?h:f,u)):'')+label(116,239,'Floor')+label(646,109,lift===1?'Lift':lift===0?'Diagonal':'Off',amber);
   }
 });
 function shutdown(i,review){
   const a=2+i,b=2+i%5,k=1+i%3,off=review?'east':i%2?'north':'spare',y=i%3?3:0;
   return story(`Three engines point east E = (${a}, 0), north N = (0, ${b}) and spare S = (${k*a}, 0). Shut down the ${off} engine. Use real coefficients to reach (${a*k*2}, ${y*b}).`,
     N('What is the dimension after shutdown?',off==='north'?1:2,'dimensions','Only the north engine supplies a second direction.','Identify parallel motors.'),
     review?N('How much north coefficient is required?',y,'factor','Only N contributes to height.','Divide the target height by the north component.'):
       Q(i,'Can this target still be reached?',off==='north'&&y?'No':'Yes',off==='north'&&y?'Yes':'No','Only if thrust is positive.',
         'With no north engine the reachable set is the horizontal axis. Test whether the target lies there.','Check the requested height.'),
     review?N('What spare coefficient is required?',2,'factor','With E offline, S must supply all eastward travel.','Compare the horizontal target with S.'):
       Q(i,'Why is the spare redundant in the full set?','It is a multiple of the east command.','It always vanishes.','Any two commands cover a plane.',
         'Parallel arrows add no new direction to the span.','Compare the coordinate ratios.'),basisRule(i));
 }
 city(24,{
   title:'A spare circuit',goal:'Identify redundant commands, describe the remaining span and test a target after shutdown.',
   prediction:Q(0,'Can a motor be redundant if it is stronger than every other one?','Yes','No','Only if it is off.',
     'Arbitrary real weights can rescale a parallel direction.','Compare direction before magnitude.'),
   reason:independence(1),
   controls:[sel('off','Disable',['Spare','North','East']),sel('target','Target',['(3, 2)','(3, 0)'])],
   trials:[T('Disable north and try the high target.',{off:1,target:0}),T('Keep north off and choose the low target.',{off:1,target:1}),T('Disable east instead.',{off:2,target:1})],
   experiment(v){
     const off=v.off||0,t=[3,v.target?0:2];
     return lab({off,t},[['East / north / spare','(1, 0), (0, 1), (2, 0)'],['Active span',off===1?'Horizontal line':'Whole plane'],['Target',pair(t)],['Reachable',off===1&&t[1]?'No':'Yes']],
       'Disable one motor and compare both target positions.','Any real coefficient is allowed. A longer east motor can replace a shorter one. It cannot replace a north motor.');
   },
   guide:[N('With only east and spare, how many independent directions remain?',1,'direction','Both motors point along one axis.','Compare the two vectors.'),spanRule(1)],
   transfer:i=>shutdown(i,false),advanced:i=>shutdown(i,true),
   paint({intro,k,u,m}){const c=chart(),off=intro?k%3:m.off,t=intro?[3,2]:m.t;
     return (!intro&&off===1?line(c([-4,0]),c([4,0]),edge,12):fade(panel(228,47,344,344,aqua,glass,0),.55))+plane(c)+
       (off!==0?arrow(c(O),c([2,0]),amber,11):'')+(off!==1?arrow(c(O),c([0,1]),white):'')+
       (off!==2?arrow(c(O),c([1,0]),aqua,5):'')+mark(c(t))+(intro?pulse(c(t),u):'')+
       label(400,433,['Spare off','North off','East off'][off],amber);}
 });
 // 3. In every augmented display the last column is the right side.
 function block(rows,pivot=0){
   const h=82,w=98,n=rows[0].length,x=400-w*(n-1)/2,y=219-h*(rows.length-1)/2;
   return panel(x-64,y-47,w*(n-1)+128,h*(rows.length-1)+94)+
     line([x+w*(n-1.5),y-34],[x+w*(n-1.5),y+h*(rows.length-1)+34],edge,4)+
     rows.map((row,j)=>row.map((v,i)=>label(x+i*w,y+j*h+12,v,i===n-1?amber:j===pivot?aqua:white,39)).join('')).join('');
 }
 const opRule=i=>Q(i,'Why may a multiple of one equation be subtracted from a different row?',
   'Adding the multiple back recovers the original system.','The changed line must be identical.','Only the left side changes.',
   'Apply the operation to the entire equation, including its right side. The operation is reversible.','Can both equations be recovered?');
 const classQ=(i,d,r)=>{const key=d?'One solution':r?'No solution':'Infinitely many solutions';
   return Q(i,'What is the solution count for these two unknowns?',key,...['One solution','No solution','Infinitely many solutions'].filter(x=>x!==key),
     'After eliminating x, a nonzero y coefficient fixes y. With zero coefficient the right side distinguishes a contradiction from a redundant row.','Read the entire reduced row.');};
 function eliminate(i,review){
   const a=5+i,b=2+i%5,d=review?0:i%2+1,r=review?i%2:d*(i%4+1);
   return story(`Compare x + y = ${a} with ${b}x + ${b+d}y = ${b*a+r}. Replace row two by row two minus ${b} times row one.`,
     N('New right side of row two?',r,'units','Apply the same subtraction to both sides of the equality.','Use the right sides in their original order.'),
     review?N('What signed change to the original second total would make the equations equivalent?',-r,'units','The revised row must end in zero.','Target the same multiple on both sides.'):
       N('What y solves the original system?',r/d,'units','Divide the reduced right side by the surviving y coefficient.','First eliminate x.'),
     classQ(i,d,r));
 }
 city(31,{
   title:'Crossing reports',goal:'Eliminate one variable while preserving solutions and recognize contradictory observations.',
   prediction:Q(2,'If one equation is doubled in full, which solutions are lost?','None','All','Only negative solutions',
     'Division by two recovers every original equality.','Undo the operation.'),
   reason:opRule(0),
   controls:[sel('report','Second report',['2x + 3y = 10','2x + 2y = 8','2x + 2y = 10']),sel('step','Row two',['Original','Subtract twice row one'])],
   trials:[T('Subtract twice row one from the first report pair.',{report:0,step:1}),T('Check the doubled report.',{report:1,step:1}),T('Test the conflicting report.',{report:2,step:1})],
   experiment(v){const idx=v.report||0,k=v.step?2:0,b=idx?2:3,d=idx===1?8:10,row=[2-k,b-k,d-4*k];
     return lab({row},[['First equation','x + y = 4'],['Second row',row.join('   ')],['Solutions',idx===0?'(2, 2)':idx===1?'Any point on x + y = 4':'None']],
       'Compare what survives the subtraction.','A row [a b | c] represents ax + by = c. The vertical line separates totals. An all-zero row adds no restriction. Zero coefficients with a nonzero total are impossible.');},
   guide:[N('After subtraction the row is [0 1 | 2]. What is y?',2,'units','The row reads y = 2.','Read across the divider.'),opRule(2)],
   transfer:i=>eliminate(i,false),advanced:i=>eliminate(i,true),
   paint({intro,k,u,m}){
     if(!intro)return block([[1,1,4],m.row],1)+label(302,92,'x',aqua)+label(400,92,'y',aqua)+label(498,92,'Total',amber);
     const c=chart(400,223,47);
     return plane(c)+line(c([-3,3]),c([3,-3]),aqua)+line(c([-3,-2]),c([3,2]),amber,4,'8 8')+
       pulse(c(k<2?[-2,-4/3]:[0,0]),u,amber)+label(400,440,'Two reports');
   }
 });
 const freeRule=i=>Q(i,'In a consistent system, which variables can be freely assigned?',
   'Those with no pivot in their coefficient column.','Every variable named first.','The augmented totals.',
   'A leading entry solves a pivot variable in terms of the free variables. The totals are not another variable.','Count only coefficient columns.');
 function pivots(i,review){
   const n=4+i,r=1+i%3;
   return story(`A consistent reduced system has ${n} unknowns and ${r} pivots.${review?' A new equation adds one independent constraint, still consistent.':''}`,
     N('How many free parameters remain?',n-r-Number(review),'parameters','Subtract the final number of pivots from the number of unknowns.','An independent constraint adds a pivot.'),
     review?Q(i,'Would a copy of an existing row have the same effect?','No, a duplicate changes no solution.','Yes, every added equation fixes another variable.','Yes, copies change rank.',
       'Subtract the duplicate to obtain a zero row.','Ask whether any new condition is imposed.'):freeRule(i));
 }
 city(32,{
   title:'The unlocked coordinate',goal:'Connect pivots to independent restrictions and assign a free variable.',
   prediction:Q(1,'A consistent system has three variables and two pivots. What is still free?','One parameter','Two parameters','Nothing',
     'Each pivot supplies one independent restriction.','Compare variables and pivots.'),
   reason:freeRule(1),
   controls:[range('t','Select y',['−1','0','1','2']),sel('lock','Extra report',['None','y = 1'])],
   trials:[T('Set y to two.',{t:3,lock:0}),T('Add the report fixing y.',{t:3,lock:1}),T('Move to the permitted value.',{t:2,lock:1})],
   experiment(v){const t=(v.t||0)-1,lock=!!v.lock;
     return lab({t,lock},[['Reports','x + y = 2, z = 1'],['Candidate',pair([2-t,t,1])],['Pivots',lock?3:2],['Free parameters',lock?0:1],['Allowed',!lock||t===1?'Yes':'No']],
       'Try two y values before and after the extra report.','A pivot is the leading nonzero coefficient in an echelon row. Without the extra equation, x depends on y and z is fixed. All real y values work. A new pivot in the y column removes this freedom.');},
   guide:[N('With x + y = 2, z = 1 and y chosen as −1, what is x?',3,'units','x = 2 − y.','The chosen y is negative.')],
   transfer:i=>pivots(i,false),advanced:i=>pivots(i,true),
   paint({intro,k,u,m}){const t=intro?-1+.75*(k+u):m.t,x=270+t*100;
     return label(290,70,'x + y = 2')+label(525,70,'z = 1')+line([114,205],[682,205],edge,16)+
       seq(4).map(i=>line([170+i*100,185],[170+i*100,225],white,4)+label(170+i*100,278,i-1)).join('')+
       (!intro&&m.lock?panel(343,153,54,97,amber,'none'):'')+vessel([x,205])+
       label(400,383,intro?'Slide y':'Candidate '+pair([2-t,t,1]),amber);}
 });
 const nullRule=i=>Q(i,'Why does adding a null vector preserve a reading?','Its own output is zero and the map is linear.','Its input must be zero.','Every output is independent.',
   'A(x + n) = Ax + An. When An = 0 the original output remains.','Separate the two contributions.');
 function spaces(i,rev){
   const k=i+2,r=1+i%3,t=2+i%5,d=rev?i%2:0;
   return story(`The map has columns (1, ${r}) and (${k}, ${r*k}).${rev?' A display requests ('+t+', '+(r*t+d)+').':' Seek an input (x, '+t+') with zero output.'}`,
     rev?N('For the requested first reading, what second reading must follow?',t*r,'units','The second row is a fixed multiple of the first.','Compare the two entries of each column.'):
       N('What input x cancels the second command?',-k*t,'units','A null input must give zero in both coordinates.','Cancel the first output first.'),
     rev?Q(i,'Is this display reachable?',d?'No':'Yes',d?'Yes':'No','Every display is reachable.',
       'All outputs lie on the column line through the origin. Check the requested pair.','Test both components.'):nullRule(i));
 }
 city(33,{
   title:'Two coupled meters',goal:'Distinguish invisible changes in the input from possible outputs.',
   prediction:Q(0,'If every column lies along one line, where can outputs go?','Along that line only','Anywhere in the plane','Only to the origin',
     'Outputs are linear combinations of the columns.','Trace the sum of parallel arrows.'),
   reason:nullRule(1),
   controls:[range('shift','Add multiples of (−2, 1)',['0','1','2']),sel('base','Start input',['(1, 0)','(2, 0)','(0, 0)'])],
   trials:[T('Add one invisible step to (1, 0).',{shift:1,base:0}),T('Add two steps.',{shift:2,base:0}),T('Change the start to zero.',{shift:2,base:2})],
   experiment(v){const t=v.shift||0,a=[1,2,0][v.base||0],p=[a-2*t,t],b=[p[0]+2*p[1],2*p[0]+4*p[1]];
     return lab({p,b},[['Columns','(1, 2) and (2, 4)'],['Input',pair(p)],['Output',pair(b)],['Output rule','Second = twice first']],
       'Move the input while holding both outputs fixed.','The null space contains inputs sent to zero, here all multiples of (−2, 1). The column space contains every reachable output, here all multiples of (1, 2). These are different lines in different spaces.');},
   guide:[N('For input (−2, 1), what is the first output?',0,'units','The first row computes −2 + 2.','Multiply by the first row.'),nullRule(1)],
   transfer:i=>spaces(i,false),advanced:i=>spaces(i,true),
   paint({intro,k,u,m}){
     const a=chart(204,217,34),b=chart(596,217,34),t=intro?(k+u)/2:0,p=intro?[1-2*t,t]:m.p,v=intro?[1,2]:m.b;
     return plane(a)+plane(b)+line(b([-2,-4]),b([2,4]),amber,5)+point(a(p))+mark(b(v))+
       arrow([365,220],[435,220],white)+label(202,406,'Input',aqua)+label(598,406,'Output',amber);
   }
 });
 function family(i,rev){
   const a=i+3,b=i%5+1,c=2+i%3,t=i%6-2;
   return story(`Reports give x + ${c}z = ${a} and y − z = ${b}. ${rev?'A third report fixes y at '+(b+t)+'.':'Choose z = '+t+'.'}`,
     N('Recover x.',a-c*t,'units','Use z to subtract its contribution from the first total.','Recover z first if needed.'),
     rev?N('Recover z.',t,'units','Rearrange the second equation.','Subtract the second total from y.'):
       N('Recover y.',b+t,'units','Add the chosen z to the second right side.','Check the minus sign.'),
     Q(i,'For the first two reports alone, what is the full family?',`(${a}, ${b}, 0) + t(−${c}, 1, 1)`,`(${a}, ${b}, 0) + t(${c}, 1, 1)`,`(${a}, ${b}, 0) only`,
       'The starting point solves both equations. Every null step leaves both totals unchanged. Each possible z is covered once.','Substitute the direction into the homogeneous equations.'));
 }
 city(34,{
   title:'The rescue line',goal:'Combine a particular solution and a null direction to describe all solutions.',
   prediction:Q(1,'When a consistent system has one free parameter, which picture fits its solutions?','An affine line','One point','A full three-dimensional volume',
      'A single independent null direction can be added in every real amount.','Start with one known point.'),
   reason:nullRule(0),
   controls:[range('parameter','Parameter t',['−1','0','1','2']),sel('step','Direction',['(−1, 1, 1)','(1, 1, 1)'])],
   trials:[T('Locate the known solution at t = 0.',{parameter:1,step:0}),T('Walk two steps in the first direction.',{parameter:3,step:0}),T('Reverse only the x component.',{parameter:3,step:1})],
   experiment(v){
     const t=(v.parameter||0)-1,s=v.step?1:-1,p=[3+s*t,1+t,t];
     return lab({t,s,p},[['Starting point','(3, 1, 0)'],['Candidate',pair(p)],['x + z, required 3',p[0]+p[2]],['y − z, required 1',p[1]-p[2]],['Every t works',s<0?'Yes':'No']],
       'Test two directions through the same known solution.','The particular point satisfies both totals. The difference of two solutions must be in the null space. Here setting z = t forces x = 3 − t and y = 1 + t, so the entire line is accounted for.');},
   guide:[N('If z = 2 and x + z = 3, what is x?',1,'units','Three minus two is one.','Isolate x.'),nullRule(0)],
   transfer:i=>family(i,false),advanced:i=>family(i,true),
   paint({intro,k,u,m}){const t=intro?-1+3*(k+u)/4:m.t,s=intro?-1:m.s,p=(t,d)=>[360+t*d*97,229-50*t];
     return fade(seq(7).map(i=>line([69+i*97,79],[69+i*97,379],edge,2)+line([69,79+i*50],[651,79+i*50],edge,2)).join(''),.55)+line(p(-2,-1),p(3,-1),aqua)+line(p(-2,s),p(3,s),amber,4,'8 8')+
       point(p(0,s))+mark(p(t,s))+label(102,47,'x, z')+label(400,433,intro?'Projected route':pair(m.p),amber);}
 });
 // 4. Column-vector convention. The right-hand map acts first.
 const orderRule=i=>Q(i,'What does the first column of AB represent?','Apply B to (1, 0), then A to that result.','Apply A first because it is written first.','Multiply only the diagonal entries.',
   'ABx means A(Bx). The first column is the image of the first coordinate vector.','Read the action from the input outward.');
 const turn=([x,y])=>[-y,x];
 function product(i,rev){
   const a=2+i%4,x=i+1,y=2+i%5;
   return story(`S scales x by ${a} and fixes y. R turns 90° counterclockwise about zero. Apply ${rev?'SR':'RS'} to the column (${x}, ${y}).`,
     N('Final x?',rev?-a*y:-y,'units','A quarter turn sends (x, y) to (−y, x). Check whether x is stretched before or after.','The right matrix acts first.'),
     N('Final y?',rev?x:a*x,'units','The turn moves the current x into the y slot.','Follow the original horizontal component.'),
     rev?Q(i,'How would you undo SR?', 'Undo S, then undo R.','Undo R, then undo S.','Repeat the stretch.',
       'Undo the last operation first.','Trace the forward operations in reverse.'):orderRule(i));
 }
 city(41,{
   title:'Two camera filters',goal:'Read a matrix product as an ordered action on a column vector.',
   prediction:Q(0,'In RS applied to a column, which filter acts first?','S','R','Both act separately.',
     'Parenthesize the product as R(Sx).','Begin next to the input.'),
   reason:orderRule(1),
   controls:[sel('lens','Horizontal stretch S',['Double','Triple']),sel('order','Product',['RS','SR']),range('height','Input height',['1','2'])],
   trials:[T('Apply SR at double stretch and height one.',{lens:0,order:1,height:0}),T('Apply RS with the same point.',{lens:0,order:0,height:0}),T('Raise the point and triple the stretch.',{lens:1,order:0,height:1})],
   experiment(v){
     const k=2+(v.lens||0),p=[1,1+(v.height||0)],stretch=([x,y])=>[x*k,y],first=v.order?turn(p):stretch(p),out=v.order?stretch(first):turn(first);
     return lab({k,p,first,out,order:!!v.order},[['Input',pair(p)],['After first',pair(first)],['Output',pair(out)],['Applied first',v.order?'Turn R':'Stretch S']],
       'Track the same input through two orders.','S maps (x, y) to (kx, y). R is a counterclockwise quarter turn sending (x, y) to (−y, x). In RS the vector passes through S first.');},
   guide:[N('RS doubles x before turning (1, 2). What is the final y?',2,'units','The first result (2, 2) turns to (−2, 2).','Follow x into y.')],
   transfer:i=>product(i,false),advanced:i=>product(i,true),
   paint({intro,k,u,m}){
     const p=intro?[1,1]:m.p,q=intro?[2,1]:m.first,r=intro?[-1,2]:m.out;
     const panelArt=(x,v,t,color)=>{const c=chart(x,219,28);return plane(c)+arrow(c(O),c(v),color)+label(x,385,t,color);};
     return panelArt(132,p,'Input',white)+panelArt(400,q,!intro&&m.order?'R':'S',aqua)+panelArt(668,r,!intro&&m.order?'S':'R',amber)+
       (intro?pulse(chart([132,400,668,668][k],219,28)([p,q,r,r][k]),u):'');
   }
 });
 const areaRule=i=>Q(i,'How does a determinant become a physical area multiplier?','Take its absolute value.','Square it.','Discard every negative result.',
   'Sign records orientation. Magnitude records the area factor.','A reflected patch still covers nonnegative area.');
 function stretch(i,rev){
   const n=i+3,a=2+i%4,c=[-2,0,3][i%3],d=a*c,e=rev?-1:1;
   return story(`A patch covers ${n} square meters. The first map has columns (${a}, 0) and (1, ${c}).${rev?' Then reflect across the vertical axis.':''}`,
     N('Signed determinant of the full map?',d*e,'factor','Multiply diagonal entries and subtract the off-diagonal product. A reflection contributes −1.','Use one factor per operation.'),
     N('Final physical area?',Math.abs(d)*n,'m²','Multiply the original area by the magnitude of the determinant.','Remove the sign only for physical area.'),
     Q(i,'What happens to orientation?',d===0?'The patch collapses.':d*e<0?'Reversed':'Preserved',
       ...['Reversed','Preserved','The patch collapses.'].filter(x=>x!==(d===0?'The patch collapses.':d*e<0?'Reversed':'Preserved')),
       'Positive preserves, negative reverses and zero loses a dimension.','Check the sign after all maps.'));
 }
 city(42,{
   title:'A sail in the mirror',goal:'Separate signed orientation from ordinary area and detect collapse.',
   prediction:Q(0,'A square is reflected without stretching. What happens to its area?','Unchanged','Negative','Zero',
     'A mirror reverses orientation while preserving lengths.','Measure how much cloth remains.'),
   reason:areaRule(2),
   controls:[range('tip','Second column height',['−2','0','1','2']),sel('flip','Column order',['Original','Swap'])],
   trials:[T('Set the height to two.',{tip:3,flip:0}),T('Swap the columns.',{tip:3,flip:1}),T('Lower the second original tip to zero.',{tip:1,flip:1})],
   experiment(v){
     const a=[2,0],b=[1,[-2,0,1,2][v.tip||0]],cols=v.flip?[b,a]:[a,b],d=det(...cols);
     return lab({cols},[['Columns',cols.map(pair).join(' and ')],['Determinant',d],['Area of mapped unit square',Math.abs(d)],['Orientation',d<0?'Reversed':d?'Preserved':'Collapsed']],
       'Keep the parallelogram and reverse its edge order.','For columns (a, b) and (c, d) the determinant is ad − bc. A unit square maps to the parallelogram they span. Swapping the columns negates the determinant.');},
   guide:[N('A map with determinant −4 acts on 3 m². What area results?',12,'m²','Three times the absolute value of −4 is twelve.','Use an unsigned scale.')],
   transfer:i=>stretch(i,false),advanced:i=>stretch(i,true),
   paint({intro,k,u,m}){
     const c=chart(313,220,61),[a,b]=intro?[[2,0],[1,2-(k+u)]]:m.cols;
     return plane(c,3)+tile(c,a,b)+point(c(a))+mark(c(b))+label(658,147,'First',aqua)+label(658,215,'Second',amber)+
       label(400,438,intro?'Ordered edges':'det = '+det(a,b));
   }
 });
 const inverseRule=i=>Q(i,'When does a square matrix have a two-sided inverse?','Every column is independent of the others.','At least one entry is nonzero.','Some target has an input.',
   'Full rank means every output has exactly one preimage.','Check for an input direction lost by the map.');
 function recovery(i,rev){
   const a=i+2,b=rev?0:1+i%3,x=2+i%4,y=i%2?0:2;
   return story(`The map sends (x, y) to (${a}x, ${b}y). Request the output (${a*x}, ${rev?y:y*b}).`,
     N('What x does the first equation require?',x,'units','Divide the requested first component by the nonzero gain.','Solve the first component independently.'),
     N('What is the rank?',b?2:1,'dimensions','Count nonzero independent output directions.','Check the two diagonal gains.'),
     classQ(i,b,rev?y:y*b));
 }
 city(43,{
   title:'The lost channel',goal:'Decide whether every input can be recovered by examining rank.',
   prediction:Q(1,'A channel always outputs zero. Can it reveal its original input?','No','Yes','Only for large inputs',
     'All values give that same reading.','Try two distinct input values.'),
   reason:inverseRule(0),
   controls:[range('gain','Vertical gain',['2','1','0']),sel('signal','Input',['(1, 1)','(1, −1)'])],
   trials:[T('Send the lower signal at full gain.',{gain:0,signal:1}),T('Shut down the vertical channel.',{gain:2,signal:1}),T('Send the other signal.',{gain:2,signal:0})],
   experiment(v){const g=2-(v.gain||0),y=v.signal?-1:1;
     return lab({g,y},[['Input',pair([1,y])],['Output',pair([2,g*y])],['Rank',g?2:1],['Inverse',g?'Divide by the two gains':'No unique recovery']],
       'Look for different signals with identical outputs.','The map is (2x, gy). Its rank counts independent output directions. A square map with a lost direction cannot be inverted, even for an output that is possible.');},
   guide:[N('At vertical gain zero, what is the rank?',1,'dimension','Only the horizontal output varies.','Count remaining directions.'),inverseRule(0)],
   transfer:i=>recovery(i,false),advanced:i=>recovery(i,true),
   paint({intro,k,u,m}){const g=intro?2-(k+u)/2:m.g,y=intro?1:m.y;
     const panelArt=(x,a,b,t)=>{const c=chart(x,214,35);return plane(c)+line(c([a,-b]),c([a,b]),white,4,'6 6')+mark(c([a,-b*y]))+point(c([a,b*y]))+label(x,412,t);};
     return panelArt(207,1,1,'Inputs')+arrow([363,214],[437,214],amber)+panelArt(593,2,g,'Outputs');}
 });
 function compose(i,rev){
   const k=2+i%4,x=i+1,y=rev?-1:2+i%3,p=[x,y];
   return story(`H maps (x, y) to (x + ${k}y, y). R maps (x, y) to (−y, x). Test the column ${pair(p)}.${rev?' A critic says equal determinants must imply equal maps.':''}`,
     N('First coordinate of RH applied to the column?',-y,'units','Apply the shear, then negate its vertical coordinate.','The shear leaves y fixed.'),
     N('First coordinate of HR applied to the column?',-y+k*x,'units','First rotate to (−y, x). Add the shear multiple of this new height.','Use the updated height.'),
     rev?Q(i,'What settles the critic’s claim?','Both preserve area but give different outputs here.','Equal determinants fix both columns.','The rotation must change area.',
       'Both factors have determinant one in either order. A single different output suffices.','Compare area scale separately from position.'):
       Q(i,'What does a mismatch on this input prove?','The maps differ.','They differ on every possible input.','One map lacks an inverse.',
         'One counterexample rules out equality. Both linear maps still agree at zero.','Consider the zero input before choosing an absolute claim.'));
 }
 city(44,{
   title:'Which filter came first?',goal:'Refute commutativity with a witness and distinguish agreement on one input from equality.',
   prediction:Q(1,'Two maps agree at zero. Does this establish equality?','No','Yes','Only for rotations',
     'Every linear map fixes zero, including unequal ones.','Test a basis instead.'),
   reason:orderRule(2),
   controls:[range('shear','Shear amount',['1','2']),sel('input','Test point',['(0, 0)','(1, 0)','(1, 1)'])],
   trials:[T('Compare both maps at (1, 0).',{shear:0,input:1}),T('Try (1, 1) with double shear.',{shear:1,input:2}),T('Check zero again.',{shear:1,input:0})],
   experiment(v){const k=1+(v.shear||0),p=[[0,0],[1,0],[1,1]][v.input||0],H=([x,y])=>[x+k*y,y],a=turn(H(p)),b=H(turn(p));
     return lab({a,b,k},[['Input',pair(p)],['Shear then turn',pair(a)],['Turn then shear',pair(b)],['Area factors','Both 1']],
       'Find an input separating these two camera calibrations.','H adds k times y to x. R is a counterclockwise quarter turn. Both preserve area. Equality of linear maps would require matching every basis vector. A mismatch on one vector disproves it.');},
   guide:[N('For H(x, y) = (x + y, y), what is the final x after turning (1, 0) then shearing?',1,'units','Turning gives (0, 1). Shearing adds one to x.','Apply the turn first.')],
   transfer:i=>compose(i,false),advanced:i=>compose(i,true),
   paint({intro,k,u,m}){
     const h=intro?1+(k+u)/4:m.k;
     const scene=(x,rev)=>{const c=chart(x,212,42),t=([a,b])=>rev?[-b+h*a,a]:[-b,a+h*b],p=intro?t([1,1]):rev?m.b:m.a;
       return plane(c)+region([[0,0],[1,0],[1,1],[0,1]].map(t).map(c),rev?amber:aqua)+mark(c(p))+
         label(x,429,rev?'Turn then shear':'Shear then turn',rev?amber:aqua);};
     return scene(205,false)+scene(595,true);
   }
 });
 // 5. Residuals are observation minus fit. Use ordinary, unweighted squares.
 const footRule=i=>Q(i,'What certifies the closest point on the entire guide line?','The point lies on it and the residual is perpendicular.','Only the horizontal coordinate agrees.','The point has the largest length.',
   'A different point on the line adds a nonzero along-line component to the squared distance.','Draw the right triangle formed by two candidate feet.');
 function foot(i,rev){
   const a=i+2,d=1+i%5,k=rev?2+i%3:1;
   return story(`Project (${a*k+d}, ${a*k-d}) onto the line through the origin with direction (${k}, ${k}). Write the nearest point as t times that direction.`,
     N('Find t.',a,'factor','Divide the input-direction dot product by the squared direction length.','The residual has zero dot product with the guide.'),
     N('Squared distance from the point to the line?',2*d*d,'units²','Subtract the projected point and sum both squared components.','First multiply the direction by t.'),
     rev?Q(i,'What would doubling the direction vector change?','The coefficient halves and the foot stays put.','The foot moves twice as far.','The residual must double.',
       'Rescaling a nonzero direction leaves the line unchanged.','Keep t times the direction fixed.'):footRule(i));
 }
 city(51,{
   title:'A cable to the wire',goal:'Minimize distance to a line by making the residual orthogonal.',
   prediction:Q(0,'A probe is off a straight wire. Which cable to it is shortest?','The perpendicular cable','A cable along the wire','One to the farthest visible tip',
     'Any shift along the wire adds a positive squared length.','Try a right triangle.'),
   reason:footRule(0),
   controls:[range('t','Candidate t',['0','1','2','3']),sel('wire','Wire direction',['(1, 1)','(1, 0)'])],
   trials:[T('Try t = 2 on the diagonal.',{t:2,wire:0}),T('Switch to the horizontal wire.',{t:2,wire:1}),T('Try t = 3 there.',{t:3,wire:1})],
   experiment(v){const b=[3,1],d=v.wire?[1,0]:[1,1],q=mul(d,v.t||0),r=add(b,mul(q,-1));
     return lab({d,q,b},[['Probe',pair(b)],['Candidate t times direction',pair(q)],['Residual',pair(r)],['Residual dot direction',dot(r,d)],['Squared cable length',dot(r,r)]],
       'Find the shortest route to each wire.','The residual is probe minus candidate. For a nonzero guide d through the origin and point b, the projection coefficient is (b · d)/(d · d). It makes the residual perpendicular to d.');},
   guide:[N('With probe (3, 1) and direction (1, 1), which t minimizes length?',2,'factor','The dot products are 4 and 2, giving 2.','Set the residual dot product to zero.')],
   transfer:i=>foot(i,false),advanced:i=>foot(i,true),
   paint({intro,k,u,m}){
     const c=chart(),d=intro?[1,1]:m.d,q=intro?mul(d,3*(k+u)/4):m.q,b=intro?[3,1]:m.b;
     return plane(c)+line(c(mul(d,-3.5)),c(mul(d,3.5)),aqua,8)+line(c(q),c(b),amber,6,'7 7')+
       point(c(q))+mark(c(b))+label(118,145,'Foot',aqua)+label(681,186,'Probe',amber);
   }
 });
 const loss=a=>a.reduce((s,v)=>s+v*v,0);
 const meanRule=i=>Q(i,'Which check identifies the least-squares constant?', 'The signed residuals sum to zero.','Every error must be zero.','The largest observation sets the constant.',
   'At the mean, shifting the fit by h adds n times h² to total squared error.','The intercept direction is the all-ones vector.');
 function constant(i,rev){
   const n=4+i,d=1+i%4,raise=1+i%3;
   const values=rev?[n-d,n-d,n+2*d,n+4]:[n-d,n-d,n+2*d],mu=n+Number(rev);
   return story(`Estimate one constant from the readings ${values.join(', ')}. Each reading counts once. Minimize the sum of squared residuals.`,
     N('Best constant?',mu,'units','Add the observations and divide by the number present, including repeats.','Set the signed residual sum to zero.'),
     rev?N('How much extra squared loss comes from raising that fit by '+raise+'?',4*raise**2,'units²','Every residual drops by the same amount. The linear terms cancel at the best constant.','Evaluate both totals and subtract.'):
       N('What is the minimum squared loss?',loss(values.map(x=>x-mu)),'units²','Square each signed difference, then add.','A zero signed sum need not mean zero loss.'),
     rev?Q(i,'If one observation is duplicated, must the old optimum remain?', 'No, the repeated value has more influence.','Yes, duplicate readings never count.','Yes, only the extreme values matter.',
       'The mean treats every row as an observation. A repeat away from the old mean shifts it.','Compare the old mean with the repeated value.'):meanRule(i));
 }
 city(52,{
   title:'A shared calibration',goal:'Fit a constant to readings and distinguish residual cancellation from squared loss.',
   prediction:Q(1,'Errors +2 and −2 sum to zero. What is their total squared loss?','Eight','Zero','Four',
     'Each square is four.','Square before adding.'),
   reason:meanRule(0),
   controls:[range('level','Shared estimate',['2','3','4','5']),sel('probe','Last probe',['5','8'])],
   trials:[T('Fit three to the original readings.',{level:1,probe:0}),T('Change only the last probe.',{level:1,probe:1}),T('Raise the fit to four.',{level:2,probe:1})],
   experiment(v){const a=[1,3,v.probe?8:5],h=2+(v.level||0),r=a.map(x=>x-h);
     return lab({a,h},[['Readings',a.join(', ')],['Signed errors',r.join(', ')],['Sum of errors',r.reduce((x,y)=>x+y)],['Squared loss',loss(r)]],
       'Choose the fit that minimizes the sum of the squared errors.','Subtract the common fit from each reading. Squaring penalizes larger misses more. For a constant fit, the mean minimizes this loss and the signed errors sum to zero.');},
   guide:[N('For 1, 3 and 5, what is the squared loss at a fit of 3?',8,'units²','The errors −2, 0, 2 give 4 + 0 + 4.','Square all three errors.')],
   transfer:i=>constant(i,false),advanced:i=>constant(i,true),
   paint({intro,k,u,m}){
     const a=intro?[1,3,5]:m.a,h=intro?1+(k+u):m.h,y=v=>377-38*v;
     return line([135,y(h)],[647,y(h)],amber,5,'9 6')+a.map((v,i)=>{
       const x=205+190*i;
       return line([x,y(0)],[x,y(8.6)],edge,5)+line([x,y(v)],[x,y(h)],aqua,10)+mark([x,y(h)])+point([x,y(v)])+label(x,421,v);
     }).join('')+label(718,y(h)+10,intro?'Fit':h,amber);
   }
 });
 const conditionRule=i=>Q(i,'What does a large condition number warn about?','Some small relative data errors can be amplified.','Every input is impossible to recover.','All errors must be amplified equally.',
   'It is a worst-case sensitivity measure for an invertible map. Actual errors depend on direction.','Compare strong and weak directions.');
 function sensitivity(i,rev){
   const k=5+i,p=1+i%4,s=rev?2+i%5:1;
   return story(`Two independent channel gains are ${s} and ${s}/${k}. The true input is (1, 0). The weak output alone increases by ${s*p}/1000. Recover by dividing by the respective gains.`,
     N('How many thousandths is the recovered weak component?',p*k,'thousandths','Divide the output perturbation by the small gain. Express the recovered change in thousandths.','Do not divide the weak component by the strong gain.'),
     rev?N('What is the ratio of relative solution error to relative data error, using Euclidean lengths?',k,'factor','The original input has norm one. The original output norm equals the strong gain. Divide both changes by the corresponding norms before comparing.','The change points entirely along the weak axis.'):
       N('For these positive diagonal gains, what is the larger gain divided by the smaller?',k,'factor','The Euclidean condition number is the ratio of extreme gains.','Divide in descending order.'),conditionRule(i));
 }
 city(53,{
   title:'The faint channel',goal:'Show that a uniquely solvable system can still amplify a small measurement error.',
   prediction:Q(1,'Which gain amplifies a fixed output error more when reversed?','One hundredth','One','Ten',
     'Undo a gain by dividing by it.','Consider division by a small positive number.'),
   reason:conditionRule(1),
   controls:[range('weak','Second gain',['1','0.1','0.01']),sel('noise','Output perturbation',['+0.01 weak','+0.01 strong'])],
   trials:[T('Apply the weak disturbance with gain 0.01.',{weak:2,noise:0}),T('Move the error to the strong channel.',{weak:2,noise:1}),T('Return to the weak channel with gain 0.1.',{weak:1,noise:0})],
   experiment(v){
     const g=[1,.1,.01][v.weak||0],strong=!!v.noise,b=strong?[1.01,0]:[1,.01],x=[b[0],b[1]/g];
     return lab({g,strong,x},[['Exact input and output','(1, 0)'],['Measured output',pair(b)],['Recovered input',pair(x)],['Euclidean error',strong?.01:fmt(.01/g)],['Condition number',1/g]],
       'Move an equal disturbance between the two channels.','The first gain is one. Divide the second observation by its nonzero gain to recover the input. For these diagonal gains the Euclidean condition number is the largest gain divided by the smallest. A large ratio warns about worst cases.');},
   guide:[N('At weak gain 0.1, how large an input error comes from a weak output error of 0.01?',.1,'units','Divide 0.01 by 0.1.','Reverse the channel scaling.')],
   transfer:i=>sensitivity(i,false),advanced:i=>sensitivity(i,true),
   paint({intro,k,u,m}){
     const g=intro?10**(-(k+u)/2):m.g,x=!intro&&m.strong?.01:.01/g;
     const bar=(i,name,a,c)=>label(154,119+i*107,name,c)+line([301,108+i*107],[690,108+i*107],edge,12)+
       line([301,108+i*107],[301+389*a,108+i*107],c,14)+point([301+389*a,108+i*107],c);
     return bar(0,'Weak gain',g,aqua)+bar(1,'Data error',.01,white)+bar(2,'Input error',x,amber)+
       label(400,417,intro?'Scale 0 to 1':m.strong?'Strong disturbance':'Weak disturbance',amber);
   }
 });
 const residualRule=i=>Q(i,'What certifies a least-squares line with intercept?','Residuals are orthogonal to both the ones and x columns.','The residuals merely sum to zero.','The line joins the two endpoints.',
   'Zero residual sum checks the height. Zero x-weighted sum checks the slope. Both are needed here.','Try a tilt with unchanged height.');
 function fit(i,rev){
   const a=7+i,b=1+i%4,d=1+i%3,r=rev?2:1,v=[a-r*b+d,a-2*d,a+r*b+d];
   return story(`Fit y = a + bx to (${-r}, ${v[0]}), (0, ${v[1]}), (${r}, ${v[2]}) by ordinary least squares.${rev?' A critic raises the slope by one while keeping the best intercept.':''}`,
     N('Find the fitted slope b.',b,'units per x','The centered x column gives slope = sum(xy) / sum(x²).','Start by subtracting the two outer readings.'),
     N('Find the fitted intercept a.',a,'units','Because the x values average zero, the intercept is the mean y.','Set the residual sum to zero.'),
     rev?N('For the critic’s line, find sum(x times residual) with residual y minus fit.',-2*r*r,'units × x','Increasing b by one subtracts x from every residual. The new weighted sum is minus the sum of x².','Compare the new residuals to the best ones.'):
       N('Sum of squared residuals at the optimum?',6*d*d,'units²','Compare each reading with a + bx. Square before adding.','Retain the middle observation.'),
     residualRule(i));
 }
 city(54,{
   title:'The climb audit',goal:'Fit a straight line and independently verify both normal equations.',
   prediction:Q(2,'Does a zero sum of signed residuals guarantee the best slope?','No','Always','Only if the slope is positive.',
     'A centered tilt can leave the residual sum unchanged.','Check the weighted sum too.'),
   reason:residualRule(0),
   controls:[range('height','Intercept',['3','4','5']),range('slope','Slope',['1','2','3'])],
   trials:[T('Try height four at slope one.',{height:1,slope:0}),T('Keep height four and try slope two.',{height:1,slope:1}),T('Now raise the intercept.',{height:2,slope:1})],
   experiment(v){
     const a=3+(v.height||0),b=1+(v.slope||0),r=[3,2,7].map((y,j)=>y-(a+b*(j-1)));
     return lab({a,b},[['Observations','(−1, 3), (0, 2), (1, 7)'],['Residuals',r.join(', ')],['Residual sum',r.reduce((x,y)=>x+y)],['x-weighted sum',r[2]-r[0]],['Squared loss',loss(r)]],
       'Make both residual checks zero on the same line.','Use y minus (intercept + slope times x). At the least-squares fit the residual is perpendicular to the constant and x columns. Since x averages zero, the intercept is mean y and slope is sum(xy) divided by sum(x²).');},
   guide:[N('For residuals (1, −2, 1) at x = (−1, 0, 1), what is the x-weighted sum?',0,'units × x','The first and last contributions cancel.','Multiply each residual by its own x.'),residualRule(1)],
   transfer:i=>fit(i,false),advanced:i=>fit(i,true),
   paint({intro,k,u,m}){
     const a=intro?3.5+u:m.a,b=intro?1+k*.5:m.b,c=(x,y)=>[400+174*x,368-y*39];
     return line(c(-1.45,0),c(1.45,0),edge)+line(c(0,0),c(0,8),edge)+line(c(-1,a-b),c(1,a+b),amber,6)+
       [3,2,7].map((v,i)=>line(c(i-1,v),c(i-1,a+b*(i-1)),white,4,'7 5')+point(c(i-1,v))+label(c(i-1,0)[0],419,i-1)).join('')+
       label(126,74,'y',aqua)+label(687,419,'x');
   }
 });
 // 6. Exact hand-solvable decompositions, with signed gains distinct from singular values.
 const eigenRule=i=>Q(i,'What must be true for an eigenvector v of A?',
   'v is nonzero and Av is a scalar multiple of v.','v must be a unit vector.','Av has to be zero.',
   'Av = λv permits a negative or zero eigenvalue. The zero vector cannot identify a direction.','Test proportionality and exclude a zero input.');
 function spectral(i,rev){
   const a=i+2,b=i%4+1,s=i%2?-1:1,l=rev?s*(i%4+1):a+s*b;
   return story(rev?`A map sends the nonzero vector (${a}, 1) to (${a*l}, ${l}). Apply the same map three times to that input.`:
     `A symmetric map has rows (${a}, ${b}) and (${b}, ${a}). Test the vector (1, ${s}).`,
     N('What is the eigenvalue for one application?',l,'factor','Compare the output with the input in every coordinate.','Use a nonzero component to find a candidate multiplier.'),
     rev?N('What is the final second coordinate?',l**3,'units','Three applications multiply this eigenvector by λ³.','Use the original second coordinate.'):
       N('What is the first coordinate after applying the map twice?',l*l,'units','Two applications multiply the initial eigenvector by λ².','Scale the input twice.'),eigenRule(i));
 }
 city(61,{
   title:'The reversing lens',goal:'Find invariant lines and keep eigenvalue sign separate from vector length.',
   prediction:Q(0,'A nonzero arrow reverses on its own line. Can it be an eigenvector?','Yes','No','Only when its image is zero.',
     'A negative scalar reverses direction.','A line continues both ways.'),
   reason:eigenRule(1),
   controls:[sel('input','Test vector',['(1, 1)','(1, 0)','(0, 1)']),sel('vertical','Vertical gain',['−2','0','2'])],
   trials:[T('Test the vertical vector with negative gain.',{input:2,vertical:0}),T('Map that vector to zero.',{input:2,vertical:1}),T('Scale both axes equally on the diagonal.',{input:0,vertical:2})],
   experiment(v){
     const p=[[1,1],[1,0],[0,1]][v.input||0],g=2*(v.vertical||0)-2,q=[2*p[0],g*p[1]],ok=det(p,q)===0;
     return lab({p,q,g},[['Input',pair(p)],['Image',pair(q)],['Eigenvector',ok?'Yes':'No'],['Eigenvalue',ok?p[0]?2:g:'No common multiplier']],
       'Look for a single multiplier on both coordinates.','The map is (2x, gy). An eigenvector is nonzero and satisfies Av = λv. A negative λ reverses the arrow, and λ = 0 maps it to zero.');},
   guide:[N('For (0, 1) mapped to (0, −2), what is λ?',-2,'factor','Both coordinates agree after scaling by −2.','Compare the nonzero coordinate.')],
   transfer:i=>spectral(i,false),advanced:i=>spectral(i,true),
   paint({intro,k,u,m}){
     const c=chart(400,219,57),p=intro?[1-(k+u)/4,1]:m.p,q=intro?[2*p[0],-2]:m.q;
     return plane(c,3)+line(c(mul(p,-2.7)),c(mul(p,2.7)),edge,4,'7 6')+arrow(c(O),c(q),amber,8)+arrow(c(O),c(p),aqua,5)+
       mark(c(q))+point(c(p))+label(108,154,'Input',aqua)+label(688,154,'Image',amber)+label(400,433,intro?'Test a direction':'Vertical gain '+m.g);
   }
 });
 const diagonalRule=i=>Q(i,'Which condition gives a real diagonalization in two dimensions?','A basis of two real eigenvectors','Any two parallel eigenvectors','One repeated eigenvalue by itself',
    'The eigenvectors are the columns of an invertible change-of-basis matrix. Distinct vectors need not be independent.','Can the new axes represent every input uniquely?');
 function powers(i,rev){
   const a=2+i,b=rev&&i%2?0:i%3+1,k=2+i%2;
   return story(rev?`A map has rows (${a}, ${b}) and (0, ${a}). Its only eigenvalue is ${a}. Analyze (A − ${a}I)v = 0.`:
     `The basis vectors (1, 1) and (1, −1) have gains 2 and −1. Apply the map ${k} times to ${a}(1, 1) + ${b}(1, −1).`,
     rev?N('What is the dimension of the eigenspace?',b?1:2,'dimensions','After subtracting the diagonal, a nonzero top-right entry forces the second coordinate to vanish. If the matrix becomes zero both coordinates are free.','Find the number of free variables.'):
       N('Recover the final first coordinate.',a*2**k+b*(-1)**k,'units','Apply powers to the basis coefficients and add the two contributions.','Both basis vectors have first component one.'),
     rev?Q(i,'Is this map diagonalizable?',b?'No, it lacks a second independent eigenvector.':'Yes, every nonzero vector is an eigenvector here.',b?'Yes, because its diagonal repeats.':'No, repeated eigenvalues forbid it.','Invertibility by itself settles the issue.',
       b?'Every eigenvector is horizontal. They cannot form a basis for the plane.':'The map is a scalar times the identity and is already diagonal.','Distinguish invertibility from diagonalizability.'):
       N('Recover the final second coordinate.',a*2**k-b*(-1)**k,'units','Subtract the second scaled coefficient because its vector points down.','Preserve the sign of the second gain.'),diagonalRule(i));
 }
 city(62,{
   title:'Two independent channels',goal:'Apply repeated maps in an eigenbasis and recognize when that basis is unavailable.',
   prediction:Q(0,'Are two different but parallel eigenvectors a basis of the plane?','No','Yes','Only with large eigenvalues',
     'Their span has dimension one.','Try to reach a point off their line.'),
   reason:diagonalRule(1),
   controls:[range('steps','Applications',['1','2','3']),sel('map','Relay',['Swapping mix','Shear'])],
   trials:[T('Use the mixing relay twice.',{steps:1,map:0}),T('Try the shear twice.',{steps:1,map:1}),T('Apply the shear three times.',{steps:2,map:1})],
   experiment(v){
     const n=1+(v.steps||0),shear=!!v.map,path=[[0,1]];
     for(let i=0;i<n;i++){const [x,y]=path.at(-1);path.push(shear?[x+y,y]:[(x+3*y)/2,(3*x+y)/2])}
     return lab({n,shear,path},[['Matrix rows',shear?'(1, 1), (0, 1)':'(0.5, 1.5), (1.5, 0.5)'],['Start','(0, 1)'],['Output',pair(path.at(-1))],['Independent eigenvectors',shear?1:2]],
       'Inspect the repeated output and whether the relay has an eigenbasis.','The mix scales (1, 1) by 2 and (1, −1) by −1. Write the input in this basis, raise each gain to the step count, then recombine. The shear has only horizontal eigenvectors, so this shortcut fails.');},
   guide:[N('After three passes, what multiplier acts along an eigenvector of gain −1?',-1,'factor','Three negative factors give a negative result.','Multiply the gain three times.'),diagonalRule(0)],
   transfer:i=>powers(i,false),advanced:i=>powers(i,true),
   paint({intro,k,u,m}){
     const c=chart(365,224,34),p=intro?[[0,1],[1.5,.5],[1.5,2.5],[4.5,3.5]]:m.path;
     return plane(c,5)+(intro||!m.shear?line(c([-4,-4]),c([4,4]),aqua,3,'5 8')+line(c([-4,4]),c([4,-4]),edge,3,'5 8'):line(c([-4,0]),c([4,0]),aqua,3,'5 8'))+
       p.map((x,i)=>(i?arrow(c(p[i-1]),c(x),amber):'')+point(c(x))).join('')+(intro?pulse(c(p[k]),u,amber):'')+
       label(400,434,intro?'Relay':m.shear?'Shear':'Mix',amber);
   }
 });
 const svRule=i=>Q(i,'Why do singular values have no negative sign?','They are lengths of images of unit input directions.','Every matrix has positive eigenvalues.','Reflections are forbidden.',
   'Singular values are nonnegative. Sign or orientation can be carried by the orthogonal factors.','Compare an arrow length with its direction.');
 function ellipse(i,rev){
   const a=4+i,b=1+i%3;
   return story(rev?`The symmetric matrix AᵀA has eigenvalues ${a*a} and ${b*b}. The input is a unit disk.`:
     `A map stretches the two perpendicular axes by −${a} and ${b} before an orthogonal turn. The input is a unit disk.`,
     N('Largest singular value?',a,'factor','Take nonnegative gains or square roots of the eigenvalues of AᵀA.','A sign change can reverse a direction.'),
     N('What multiplies the disk area?',a*b,'factor','Multiply both principal stretches.','Use both semiaxes.'),
     rev?Q(i,'Could this spectrum alone determine whether orientation reversed?','No, a reflected output has the same singular values.','Yes, all gains are positive.','Yes, the larger value fixes orientation.',
       'A reflection changes determinant sign without changing any length.','AᵀA records inner products.'):svRule(i));
 }
 city(63,{
   title:'The oval test',goal:'Relate singular values to principal stretches of a unit circle.',
   prediction:Q(0,'Can a final rigid rotation alter the longest radius of an ellipse?','No','Always','Only by doubling it',
     'A rotation through the center preserves every radial length.','Follow a marked radius.'),
   reason:svRule(1),
   controls:[range('minor','Second gain',['0','1','2']),sel('angle','Final rotation',['0°','45°','90°'])],
   trials:[T('Set the short radius to one.',{minor:1,angle:0}),T('Turn the ellipse by 45°.',{minor:1,angle:1}),T('Collapse the minor direction.',{minor:0,angle:1})],
   experiment(v){
     const b=v.minor||0,d=45*(v.angle||0);
     return lab({b,d},[['First stretch',3],['Second stretch',b],['Singular values','3 and '+b],['Area multiplier',3*b],['Rank',b?2:1]],
       'Change a principal stretch, then rotate the output.','In a singular value decomposition A = UΣVᵀ the outer factors change orthonormal frames. Σ stretches along axes. The gains are square roots of eigenvalues of AᵀA. Here V is the identity and U turns the image.');},
   guide:[N('If AᵀA has eigenvalues 9 and 4, what is the smaller singular value of A?',2,'factor','The smaller gain is the positive square root of four.','Take square roots before comparing.')],
   transfer:i=>ellipse(i,false),advanced:i=>ellipse(i,true),
   paint({intro,k,u,m}){
     const a=intro?1+Math.min((k+u)*.76,2):3,b=intro?1.2:m.b,d=intro?22*(k+u):m.d;
     const oval=`<ellipse rx="${fmt(54*a)}" ry="${fmt(54*b)}" fill="@pane" stroke="${aqua}" stroke-width="5"/>`+
       line([-54*a,0],[54*a,0],aqua,6)+line([0,-54*b],[0,54*b],amber,6)+point([54*a,0])+mark([0,54*b]);
     return circle([165,218],54,aqua,glass)+arrow([165,218],[219,218])+arrow([165,218],[165,164],amber)+arrow([258,218],[319,218],white)+
       group(oval,'translate(547 218) rotate('+fmt(-d)+')')+label(165,425,'Unit circle')+label(547,425,intro?'Image':'Turn '+d+'°',amber);
   }
 });
 const truncation=i=>Q(i,'Which loss does keeping the largest singular components minimize at fixed rank?',
   'Sum of squared entry errors','Number of visually wrong details','Every possible future measurement error',
   'Truncated SVD is optimal in Frobenius norm. This guarantee does not distinguish important details from noise.','Identify the objective used to rank reconstructions.');
 function packet(i,rev){
   const n=12+i,values=[11+i,5+i%4,3,1],k=1+i%3,budget=k*(2*n+1)+i%5,limit=loss(values.slice(k));
   return story(`A ${n} by ${n} image has nonzero singular values ${values.join(', ')}. Store two unit vectors and one gain per kept component, one scalar per entry. ${rev?'Find the smallest rank with total squared error at most '+limit+'.':'Store as many leading components as possible in '+budget+' scalar slots.'}`,
     N('Which rank meets the objective?',k,'components','A component costs '+(2*n+1)+' scalars. The loss is the sum of squared omitted singular values.','Test successive leading components.'),
     rev?N('How many scalar slots does that rank use?',k*(2*n+1),'scalars','Count a row, a column and one gain for each retained component.','No metadata or rounding costs are modeled.'):
       N('Find the sum of squared reconstruction errors.',limit,'units²','Square only the discarded singular values and add.','No square root is needed for this loss.'),
     rev?Q(i,'Does a small loss alone justify erasing the faintest feature?', 'No, verify which features matter for the task.','Yes, every weak component is noise.','Yes, any compressed image is equivalent.',
       'A small, informative mark can have low energy. Validate against the intended use.','Separate error magnitude from meaning.'):truncation(i));
 }
 // Each pattern is an outer product of two orthogonal length-eight sign vectors.
 // Multiplying by 1/8 gives unit singular vectors on both sides.
 function pixels(s,k){
   const sign=(j,h)=>Math.floor(j/(8>>h))%2?-1:1;
   return seq(8).flatMap(r=>seq(8).map(c=>s.slice(0,k).reduce((a,v,j)=>a+v*sign(r,j)*sign(c,j)/8,0)));
 }
 city(64,{
   title:'The final downlink',goal:'Choose a rank under a storage budget, quantify loss and question what was omitted.',
   prediction:Q(1,'Does every additional singular component save storage?','No, each uses more data.','Always','Only if its gain is small.',
     'Each stored term has two vectors and a weight.','Count numbers per layer.'),
   reason:truncation(1),
   controls:[range('rank','Keep leading layers',['1','2','3','4']),sel('faint','Smallest gain',['8','0'])],
   trials:[T('Keep two layers.',{rank:1,faint:0}),T('Keep three under the limit.',{rank:2,faint:0}),T('Try saving all four.',{rank:3,faint:0})],
   experiment(v){
     const s=[1024,384,128,v.faint?0:8],k=1+(v.rank||0),a=pixels(s,4),b=pixels(s,k);
     return lab({k,s,a,b},[['Singular values',s.join(', ')],['Effective saved rank',s.slice(0,k).filter(Boolean).length],['Slots used',17*k+' of 52 allowed'],['Raw image','64 scalars'],['Sum of squared errors',loss(a.map((v,i)=>v-b[i]))]],
       'Fit the best reconstruction into 52 scalar slots. Check what a fourth layer would cost.','This synthetic 8 by 8 image uses orthogonal stripe patterns. Each stored layer uses 8 + 8 + 1 scalars, even if a zero layer is selected. Squared pixel error equals the sum of discarded squared gains. A spectral gap supports separating modes but does not prove a faint detail is noise.');
   },
   guide:[N('How many scalar slots store three layers of this 8 by 8 model?',51,'scalars','Three groups of 17 occupy 51 slots.','Count two vectors and one gain per layer.'),truncation(0)],
   transfer:i=>packet(i,false),advanced:i=>packet(i,true),
   paint({intro,k,u,m}){
     const s=intro?[1024,384,128,8]:m.s,a=intro?pixels(s,4):m.a;
     const next=intro?pixels(s,k+1):null,b=intro?pixels(s,k).map((x,i)=>x+(next[i]-x)*u):m.b;
     const img=(x,data)=>panel(x-7,64,286,286,edge)+data.map((v,i)=>{
       const g=Math.round(v);return `<rect x="${x+34*(i%8)}" y="${71+34*Math.floor(i/8)}" width="34" height="34" fill="rgb(${g},${g},${g})"/>`;
     }).join('');
     return img(66,a)+img(462,b)+arrow([364,207],[436,207],amber)+label(202,408,'Source')+label(598,408,intro?'Reconstruction':'Layers · '+m.k,amber);
   }
 });
})(typeof window==='undefined'?globalThis:window);
