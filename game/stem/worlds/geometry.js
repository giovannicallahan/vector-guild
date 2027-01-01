/* The Meridian Survey · Geometry. Pure, seekable SVG plates for a field
   recorder. Models use mathematical units, the camera uses drawing units. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const control=(id,label,options,type='select')=>({id,label,options:options.map(String),initial:0,type});
 const slider=(id,label,options)=>control(id,label,options,'range');
 const trial=(label,values)=>({label,values});
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,numericTolerance:.00001,why,clue});
 function Q(i,ask,key,b,c,why,clue){
   const answer=(i*5+ask.length+Math.floor(i/3))%3,options=i%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const problem=(scene,...questions)=>({scene,questions});
 const obs=(model,rows,task,note)=>({model,rows,task,note,ready:true});
 const seq=(n,a=0)=>Array.from({length:n},(_,i)=>i+a);
 const round=x=>Math.round(x*1e4)/1e4;
 const deg=d=>d*Math.PI/180;
 const num=(x,d=2)=>Number(x.toFixed(d));
 const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const ice='#9cffff',gold='#ffcd76',white='#f2fcff',steel='#699fbc',dim='#365c7c',ink='#041428';
 const pt=([x,y])=>round(x)+','+round(y);
 const seg=(a,b,color=ice,width=5,dash='')=>`<path d="M${pt(a)} L${pt(b)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash||'none'}"/>`;
 const path=(d,color,width=4,fill='none')=>`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}"/>`;
 const poly=(p,fill='@glass',color=ice,width=4)=>path('M'+p.map(pt).join(' L')+' Z',color,width,fill);
 const disc=([x,y],r,fill='@opal',edge=ice,s=2)=>`<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${fill}" stroke="${edge}" stroke-width="${s}"/>`;
 const pin=(p,c=ice,r=10)=>disc(p,r+5,ink,c,2)+disc(p,r,c,white,1);
 const text=(x,y,t,c=white,size=31)=>`<text x="${round(x)}" y="${round(y)}" fill="${c}" font-size="${size}" text-anchor="middle" stroke="${ink}" stroke-width="6" paint-order="stroke">${escape(t)}</text>`;
 const group=(s,t)=>`<g transform="${t}">${s}</g>`;
 const fade=(s,v)=>`<g opacity="${round(v)}">${s}</g>`;
 const at=([x,y],r,d)=>[x+r*Math.cos(deg(d)),y-r*Math.sin(deg(d))];
 function arc(c,r,a,b,color=gold,s=5){
   return path('M'+pt(at(c,r,a))+' A'+round(r)+' '+round(r)+' 0 '+(Math.abs(b-a)>180?1:0)+' '+(b>a?0:1)+' '+pt(at(c,r,b)),color,s);
 }
 function arrow(a,b,c=gold,s=6){
   const d=Math.atan2(a[1]-b[1],b[0]-a[0])*180/Math.PI;
   return seg(a,b,c,s)+poly([b,at(b,23,d+153),at(b,23,d-153)],c,c,2);
 }
 const grid=(x,y,w,h,k)=>seq(w+1).map(i=>seg([x+i*k,y],[x+i*k,y+h*k],steel,1.7)).join('')+
    seq(h+1).map(j=>seg([x,y+j*k],[x+w*k,y+j*k],steel,1.7)).join('');
 const lerp=(a,b,u)=>a+(b-a)*u;
 function plate(id,body){
   const defs=`<radialGradient id="!sky" cx=".36" cy=".25" r=".92"><stop stop-color="#154e66"/><stop offset=".57" stop-color="#0a233b"/><stop offset="1" stop-color="#030f23"/></radialGradient>
    <radialGradient id="!opal" cx=".32" cy=".27" r=".74"><stop stop-color="#fff"/><stop offset=".25" stop-color="#9efffa"/><stop offset=".72" stop-color="#268fa2"/><stop offset="1" stop-color="#064861"/></radialGradient>
    <linearGradient id="!glass" x2=".25" y2="1"><stop stop-color="#53e6dc" stop-opacity=".57"/><stop offset="1" stop-color="#13475c" stop-opacity=".82"/></linearGradient>
    <linearGradient id="!copper" x2=".85" y2="1"><stop stop-color="#ffe1a0"/><stop offset=".4" stop-color="#c58237"/><stop offset=".95" stop-color="#7c4227"/></linearGradient>
    <linearGradient id="!lid" x2=".8" y2="1"><stop stop-color="#97f8ea"/><stop offset="1" stop-color="#2e8d9c"/></linearGradient>
    <pattern id="!dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.4" fill="#89c4d7" opacity=".28"/></pattern>`;
   const surface=`<rect width="800" height="450" fill="@sky"/><rect width="800" height="450" fill="@dots"/>`+
     fade(seq(2).map(i=>arc([712,28],165+i*18,188,272,steel,1)).join(''),.4);
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','geo'+id)}</defs>${(surface+body).replace(/@(\w+)/g,'url(#geo'+id+'$1)')}</svg>`;
 }
 function lesson(n,spec){
   const id='U01-P04-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,lines,transfer,advanced,...mission}=spec;
   const roundIndex=i=>Number.isSafeInteger(i)&&i>0?1+(i-1)%999:0;
   bank[id]={...mission,id,city:id,subject:'Geometry',lines:lines.split('|'),
     transfer:i=>transfer(roundIndex(i)),advanced:i=>advanced(roundIndex(i)),
     draw({mode='intro',time=0,motion=true,values={},data}={}){
       const intro=mode==='intro',t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4));
       const u=intro&&motion?Math.min(1,(t-4*k)/3.6):1;
       const m=(data||mission.experiment(values)).model;
       return plate(n,paint({intro,k,u:u*u*(3-2*u),m}));
     }};
 }
 // 1 · Locate a beacon, calibrate a map, then survey a route.
 const extents=['Segment','Ray from A through B','Line'];
 const extent=(type,x,a,b)=>type===2||x>=a&&(type===1||x<=b);
 function beamCase(i,review){
   const a=i-11,b=a+3+i%6,dir=review?-1:1,d=[-1,0,b-a,b-a+2,1][i%5],x=a+dir*d;
   const type=(i+Math.floor(i/4))%3,hit=extent(type,d,0,b-a);
   const cover=extent(0,d,0,b-a)?3:d<0?1:2;
   return problem(`On a straight numbered rail, A is at ${a}, B at ${a+dir*(b-a)} and a marker at ${x}. The rail grows to the right.`,
     Q(i,['Segment AB','The ray from A through B','Line AB'][type]+' is drawn. Does it reach the marker?',hit?'Yes':'No',hit?'No':'Yes','Only if A moves',
       'A segment includes its endpoints. A ray continues beyond B. A line continues both ways.',
       'Mark A and B first. Check which way the ray starts.'),
     N('How many of segment AB, ray AB and line AB contain the marker?',cover,'objects',
       'Check each object separately, including both endpoints of the segment.','The complete line reaches every coordinate on this rail.'));
 }
 lesson(11,{
   title:'The beacon rail',goal:'Use endpoints and direction to distinguish a segment, a ray and a line.',
   lines:'Two beacons mark a straight rail.|A signal starts at the first beacon.|The survey crew moves its receiver.|Which paths reach the new position?',
   prediction:Q(0,'A ray goes from A through B. Does it reach a point beyond B?','Yes','No','Only at the midpoint','A ray keeps going in its indicated direction.','Find the end with the arrow.'),
   reason:Q(1,'What distinguishes a segment from a ray?','Two fixed endpoints','Its thickness','Its compass bearing','A segment stops at both ends.','Count where each path must stop.'),
   controls:[control('kind','Draw',extents),slider('target','Receiver coordinate',['8','−2','3','0','6'])],
   trials:[trial('Extend the path through B to station 8.',{kind:1,target:0}),trial('Try the ray at −2.',{kind:1,target:1}),trial('Replace it with a full line at −2.',{kind:2,target:1})],
   experiment(v){
     const x=[8,-2,3,0,6][v.target||0],kind=v.kind||0,hit=extent(kind,x,0,6);
     return obs({x,kind},[['A / B','0 / 6'],['Receiver',x],['On the path',hit?'Yes':'No'],['Endpoints',[2,1,0][kind]]],
       'Compare paths on both sides of the beacons.','Coordinates increase to the right. Arrows show indefinite continuation. A drawn line is a finite window onto an infinite object.');
   },
   guide:[Q(1,'At −2, which path reaches the receiver?','The line alone','The ray AB alone','All three','The ray from 0 toward 6 cannot reach negative coordinates.','Check what is behind A.')],
   transfer:i=>beamCase(i,false),advanced:i=>beamCase(i,true),
   paint({intro,k,u,m}){
     const kind=intro?0:m.kind,x=intro?lerp(3,k<2?3:8,k===2?u:k>2?1:0):m.x;
     const y=230;
     return seg([50,y],[750,y],dim,25)+seq(13,-3).map(i=>seg([250+i*50,y+16],[250+i*50,y+28],steel,3)).join('')+
       (kind===0?seg([250,y],[550,y],ice,8):arrow([250,y],[744,y],ice,8))+(kind===2?arrow([250,y],[56,y],ice,8):'')+
       [250,550].map((px,i)=>pin([px,y],ice,12)+text(px,319,i?'B · 6':'A · 0')).join('')+
       group(`<rect x="-33" y="121" width="66" height="55" rx="14" fill="@copper" stroke="${gold}" stroke-width="3"/>`+
         disc([0,148],13,ink,gold)+arrow([0,177],[0,213])+text(0,94,intro?'?':x,gold),'translate('+round(250+50*x)+' 0)')+
       (intro?fade(disc([250,y],17+u*27,'none',ice,3),1-u):'');
   }
 });
 const angleName=a=>a<90?'Acute':a===90?'Right':a<180?'Obtuse':a===180?'Straight':'Reflex';
 function classify(i,a){
   const key=angleName(a),d=['Right','Acute','Obtuse','Reflex'].filter(x=>x!==key);
   return Q(i,'How is that angle classified?',key,d[0],d[1],
      'The angle is '+a+'°. A right angle is 90°, a straight angle 180°, and a reflex angle exceeds 180°.',
      'Compare the turn with a quarter turn and a half turn.');
 }
 lesson(12,{
   title:'The swing gate',goal:'Measure a turn independently of the lengths of its arms.',
   lines:'The gate turns around one hinge.|Trace the arc between its arms.|Now extend the outer arm.|Did the opening angle change?',
   prediction:Q(1,'A gate opens 60°. Extend the arm without turning it. What angle remains?','60°','120°','30°','Lengthening along a ray preserves the turn.','Watch the directions at the hinge.'),
   reason:Q(0,'What should a protractor compare?','The directions of the two rays','The lengths of the arms','The colors of the hinges','An angle measures rotation about the vertex.','Imagine both arms reaching a single circle.'),
   controls:[slider('turn','Opening',['60°','90°','120°','150°']),control('reach','Moving arm',['Short','Long'])],
   trials:[trial('Extend the arm at 60°.',{turn:0,reach:1}),trial('Set the long arm at 120°.',{turn:2,reach:1})],
   experiment(v){const a=60+30*(v.turn||0),r=v.reach===1?230:140;return obs({a,r},[['Angle',a+'°'],['Class',angleName(a)],['Arm',r===140?'Short':'Long']],
     'Compare an extension with a turn.','The hinge is the vertex. The two directions form an angle. A full turn measures 360°. A turn less than 90° is acute, between 90° and 180° obtuse.');},
   guide:[{...classify(1,120),ask:'How is the long arm’s 120° opening classified?'}],
   transfer(i){
     const a=25+i%51,b=[55,90,115][i%3]+Math.floor(i/51);
     return problem('The gate turns '+a+'° and then '+b+'° in the same direction. Measure the entire sweep.',
       N('How far has the arm turned?',a+b,'°','Consecutive turns in one direction add.','Trace the motion without reversing.'),classify(i,a+b));
   },
   advanced(i){
     const a=35+i%130;
     return problem('The two arms show a smaller angle of '+a+'°. A camera sweeps the longer way between those directions.',
       N('Find the camera sweep.',360-a,'°','The arcs together cover 360°.','Remove the shorter arc from a full turn.'),classify(i,360-a));
   },
   paint({intro,k,u,m}){
     const o=[395,343],a=intro?35+25*(k?1:u):m.a,r=intro?140+90*(k<2?0:k===2?u:1):m.r;
     return arc(o,269,0,180,steel,7)+seq(37).map(i=>seg(at(o,i%3?253:240,i*5),at(o,270,i*5),i%3?steel:ice,3)).join('')+
       seg(o,[667,343],dim,19)+seg(o,[667,343],ice,6)+seg(o,at(o,r,a),ink,25)+seg(o,at(o,r,a),gold,15)+
       arc(o,93,0,a,gold,6)+(intro?disc(at(o,93,a*u),9):'')+pin(o,ice,15)+pin(at(o,r,a),gold,10)+text(395,408,intro?'Gate pivot':a+'°');
   }
 });
 const cm=[25,50,100];
 lesson(13,{
   title:'A ruler for the ridge',goal:'Count intervals and change the unit without changing the distance.',
   lines:'This ridge crosses several survey marks.|The ruler begins before the trail.|Choose a scale for each gap.|How long is the trail in meters?',
   prediction:Q(1,'A trail runs from mark 2 to mark 7. How many gaps does it cross?','Five','Six','Seven','The gap count is the difference in mark numbers.','Count the spaces between the ticks.'),
   reason:Q(2,'How does writing centimeters as meters affect a trail?','Its length stays fixed.','It becomes shorter.','It gains more marks.','The numerical value changes when the unit changes.','Picture the same two endpoints.'),
   controls:[slider('end','Last mark',['7','8','9','10']),control('scale','Each gap',cm.map(x=>x+' cm'))],
   trials:[trial('Set the scale to 50 cm with mark 7.',{end:0,scale:1}),trial('Keep the scale and end at mark 10.',{end:3,scale:1})],
   experiment(v){
     const end=7+(v.end||0),unit=cm[v.scale||0],d=(end-2)*unit;
     return obs({end,unit},[['Marks','2 to '+end],['Intervals',end-2],['Length',d+' cm'],['Same length',d/100+' m']],
       'Read both units for the same endpoints.','One meter is 100 centimeters. Multiply the number of intervals by the length assigned to each.');
   },
   guide:[N('From 2 to 10 at 50 cm per gap, what length is mapped?',4,'m','Eight half-meter gaps make four meters.','Subtract the start mark before converting.')],
   transfer(i){
     const a=i+3,n=4+i%7,s=cm[i%3];
     return problem(`A bridge runs from tick ${a} to tick ${a+n}. One gap represents ${s} cm.`,
       N('What distance does it span?',n*s/100,'m','Multiply '+n+' gaps by '+s+' cm and divide by 100.','Find the count of intervals.'),
       Q(i,'Why would counting both endpoint ticks overstate the span?','There is one more tick than gap.','Every tick replaces two gaps.','A meter contains ten centimeters.','Count the ends and spaces on one gap first.','Try a drawing of two marks.'));
   },
   advanced(i){
     const est=200+i,limit=est+i%5-2;
     return problem(`A survey reads ${est} cm with absolute error at most 1 cm. A bridge extends exactly ${limit/100} m. It may touch the far edge exactly.`,
       N('What is the largest possible crossing?',(est+1)/100,'m','Use the upper endpoint of the error interval.','Start in centimeters.'),
       Q(i,'Is the bridge guaranteed to reach?',limit>=est+1?'Yes':'No',limit>=est+1?'No':'Yes','An average distance is enough.','A guarantee must include the largest allowed crossing.','Check the extreme case.'));
   },
   paint({intro,k,u,m}){
     const end=intro?7:m.end,s=intro?25:m.unit;
     const x=j=>88+j*60;
     return path('M0 315 L86 124 L145 187 L253 78 L333 189 L410 122 L565 265 L690 159 L800 280 V450 H0Z',steel,2,'@glass')+
       poly([[62,208],[728,208],[728,319],[62,319]],ink,steel)+seq(11).map(j=>seg([x(j),210],[x(j),243],white,4)+text(x(j),291,j)).join('')+
       seg([x(2),182],[x(end),182],gold,8)+pin([x(2),182])+pin([x(end),182],gold)+
       (intro?disc([x(2+(end-2)*(k+u)/4),182],12):'')+text(400,388,'One gap · '+s+' cm',gold);
   }
 });
 const turns=['left','right'];
 function routeCase(i,back){
   const a=i+3,b=2+i%6,side=turns[i%2],d=[25,50,100][i%3],dir=back?turns[1-i%2]:side;
   return problem(`A rover travels east for ${a} grid intervals. It turns ${side} by 90° and drives ${b} more. Each gap is ${d} cm. ${back?'It now retraces the route from the end.':'Log the outward trip.'}`,
     N('How long is that one-way route?',(a+b)*d/100,'m','Add the two legs and convert centimeters to meters.','Use the traveled path, not a diagonal.'),
     Q(i,back?'Which turn does the rover log at the corner on the return trip?':'Which turn does the rover log at the corner?',dir==='left'?'Left':'Right',dir==='left'?'Right':'Left','Straight',
       back?'Traveling in reverse swaps the incoming and outgoing directions and reverses the turn.':'The original route is read in order.','Imagine facing the direction of travel.'),
     Q(i,'Can the rover infer the straight-line separation just by adding the legs?','No, the path bends.','Yes, any two legs add to a direct distance.','Only if each gap is a meter.','A straight shortcut skips the right-angle corner.','Draw a segment between the endpoints.'));
 }
 lesson(14,{
   title:'The survey log',goal:'Record a traveled distance and a signed turn in a north-up plan.',
   lines:'The rover follows the survey grid.|Its route bends at a beacon.|Log the turn from the driver’s seat.|Would the return log read the same?',
   prediction:Q(2,'Heading east, which turn points you north?','A quarter turn left','A quarter turn right','A half turn','On a north-up map, east points right.','Face east first.'),
   reason:Q(0,'What does the odometer record?','The distance actually traveled','Only the eastward leg','One straight shortcut','The wheels follow both legs of the path.','Follow the wheels.'),
   controls:[control('bend','Turn at beacon',['Left','Right']),slider('leg','Second leg',['1 gap','2 gaps','3 gaps']),control('reverse','Direction',['Outward','Return'])],
   trials:[trial('Travel three gaps after a left turn.',{bend:0,leg:2,reverse:0}),trial('Retrace that route.',{bend:0,leg:2,reverse:1}),trial('Compare the opposite outward bend.',{bend:1,leg:2,reverse:0})],
   experiment(v){
     const bend=v.bend||0,leg=1+(v.leg||0),rev=v.reverse||0;
     return obs({bend,leg,rev},[['Eastward leg of plan','5 gaps'],['Other leg',leg+' gaps'],['One gap','2 m'],['Distance traveled',2*(5+leg)+' m'],['Corner','90° '+turns[bend^rev]]],
       'Reverse the trip and inspect the turn.','North points up. The survey records the turn relative to the incoming direction. Reversing the path keeps its length.');
   },
   guide:[N('Travel five gaps and three more at two meters per gap. How far?',16,'m','Eight intervals of two meters give sixteen meters.','Follow both legs.'),
     Q(0,'What happens to a left turn when retracing the route?','It becomes a right turn.','It becomes a half turn.','Its size doubles.','The same corner is approached from the other side.','Reverse both arrows.')],
   transfer:i=>routeCase(i,false),advanced:i=>routeCase(i,true),
   paint({intro,k,u,m}){
     const a=[144,225],b=[424,225],z=[424,225+(intro?-1:m.bend?1:-1)*(intro?2:m.leg)*56],p=intro?Math.min(1,(k+u)/2):1;
     const [start,end]=!intro&&m.rev?[z,a]:[a,z];
     return grid(88,57,11,6,56)+arrow([662,176],[662,94],ice)+text(663,80,'N')+
       arrow(start,b,gold,8)+arrow(b,end,ice,8)+pin(start,white)+pin(b,gold)+
       disc(intro&&k<2?[lerp(start[0],b[0],p),225]:[lerp(b[0],end[0],intro?(k+u-2)/2:1),lerp(b[1],end[1],intro?(k+u-2)/2:1)],13)+text(400,430,'1 gap = 2 m',gold);
   }
 });
 // 2 · The plaza drafts. A common scale keeps equal lengths visually equal.
 const rect=(x,y,w,h,fill,color,s=4)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],fill,color,s);
 const regular=(n,r=155,center=[400,216])=>seq(n).map(i=>at(center,r,90-i*360/n));
 const fanReason=i=>Q(i,'Why do the triangles cover the whole plan?','The convex fan tiles it edge to edge.','Every diagonal measures one meter.','Each triangle must be equilateral.',
   'Segments from a single vertex stay inside this convex outline and split it into non-overlapping regions.','Check for gaps and double coverage.');
 lesson(21,{
   title:'Facets of the atrium',goal:'Explain how a diagonal fan divides a convex polygon into triangles.',
   lines:'The atrium needs triangular glass panels.|Start every brace at one corner.|A new corner changes the plan.|How many panels will cover it?',
   prediction:Q(0,'How many triangles does one diagonal make in a square?','Two','Four','Three','A diagonal divides the square into two regions.','Trace the two paths back to the first corner.'),
   reason:Q(1,'Where may a diagonal end?','At a nonadjacent corner','On the starting corner','Only at a side midpoint','A diagonal joins two nonadjacent vertices.','Adjacent corners already share an edge.'),
   controls:[slider('sides','Corners',seq(6,3)),control('fan','Braces',['Outline','Complete fan'])],
   trials:[trial('Brace a pentagon from one corner.',{sides:2,fan:1}),trial('Keep the fan and add one corner.',{sides:3,fan:1})],
   experiment(v){
     const n=3+(v.sides||0),fan=v.fan===1;
     return obs({n,fan},[['Corners',n],['Added braces',fan?n-3:0],['Triangular panes',fan||n===3?n-2:'Not yet divided'],['Interior angle sum',(n-2)*180+'°']],
       'Compare five and six corners.','From one vertex skip itself and its two neighbors. Each of the remaining diagonals adds a region. Each planar triangle contributes 180° to the polygon’s angle sum.');
   },
   guide:[N('How many triangles tile the hexagon?',4,'panes','Six corners require three diagonals and four regions.','The first diagonal creates two regions.'),fanReason(1)],
   transfer(i){
     const n=7+i;
     return problem(`An irregular convex canopy has ${n} sides. Build a complete fan from one vertex.`,
       N('How many new diagonals are needed?',n-3,'braces','Skip the starting vertex and two neighbors.','Distinguish a boundary edge from a diagonal.'),
       N('How many panes result?',n-2,'panes','Start with one region, then add one per brace.','Include the first region.'),fanReason(i));
   },
   advanced(i){
     const n=5+i;
     return problem(`The interior angles in a convex floor plan sum to ${180*(n-2)}°. The architect claims all edges must be equal.`,
       N('How many sides are there?',n,'sides','Divide by 180 to recover the triangle count. Add two vertices.','Reverse the fan construction.'),
       Q(i,'Does the angle sum establish regularity?','No, unequal edges can keep that sum.','Yes, the sum fixes each side.','Yes, all panels must be congruent.',
         'Stretching the polygon in one direction preserves its side count and angle sum.','Stretch a square into a rectangle.'));
   },
   paint({intro,k,u,m}){
     const n=intro?(k<2?5:6):m.n,p=regular(n,162),count=intro?Math.min(n-3,k):m.fan?n-3:0;
     return fade(poly(p.map(([x,y])=>[x+8,y+12]),ink,ink),.65)+poly(p)+
       seq(count,2).map((j,i)=>seg(p[0],p[j],gold,5)).join('')+
       p.map((v,j)=>pin(v,j?ice:gold,j?7:11)).join('')+
       (intro?fade(disc(p[0],16+u*25,'none',gold,4),1-u):'')+text(400,426,n+' sides'+(!intro&&m.fan?' · fan':''));
   }
 });
 const plazaExamples=i=>Q(i,'Which observation disproves a fixed area for a fixed boundary?',
   'Two plans share a perimeter but enclose different areas.','Two rotated copies have the same area.','Two plans have different perimeters and areas.',
   'The proposed rule fails when its condition holds but its conclusion fails.','First keep the fence length fixed.');
 lesson(22,{
   title:'The moving corner',goal:'Build two counterexamples to the claim that perimeter determines area.',
   lines:'We have one fence for the plaza.|Slide the corner along the guide.|The fence must keep its length.|Will every plan cover equal ground?',
   prediction:Q(1,'A rectangle changes from 1 by 9 to 2 by 8. What stays fixed?','Perimeter','Area','Both side lengths',
     'Each adjacent pair still adds to ten. Both pairs together use twenty meters.','Imagine walking the boundary.'),
   reason:Q(2,'How could you measure coverage?','Count square meters inside.','Count edges.','Count only the long sides.',
     'Area measures the interior in square units.','Picture a floor made of square tiles.'),
   controls:[slider('width','Width of plaza',seq(9,1).map(x=>x+' m'))],
   trials:[trial('Drag the gold corner to width 2 m. Pin this plan.',{width:1}),trial('Keep the fence and try 3 m.',{width:2}),trial('Compare both with the square, width 5 m.',{width:4})],
   drag({x,y}){
     if(!Number.isFinite(x)||!Number.isFinite(y))return null;
     // Orthogonally project the pointer onto the fixed-perimeter locus.
     const a=((800*x-230)+(450*y-48))/76;
     return {id:'width',value:Math.max(0,Math.min(8,Math.round(a)-1))};
   },
   experiment(v){
     const a=1+(v.width||0),b=10-a;
     return obs({a,b},[['Dimensions',a+' m × '+b+' m'],['Fence',2*(a+b)+' m'],['Floor',a*b+' m²'],['Reference','5 m × 5 m · 25 m²']],
       'Find two non-square plans with the same fence as the square.','Drag the gold corner or move the width slider. Every extra meter of width removes one meter of depth. Perimeter adds all edges. Area multiplies adjacent lengths.');
   },
   guide:[N('At width 2 m and depth 8 m, how much floor is covered?',16,'m²','Eight rows of two squares make sixteen.','Count rows of tiles.'),plazaExamples(0)],
   transfer(i){
     const n=6+i,d=i%4+1;
     return problem(`A square plaza has side ${n} m. A second plan uses the same fence with width ${n-d} m.`,
       N('What depth must the new plan have?',n+d,'m','One width plus one depth consumes half the fence.','Compensate for the lost width.'),
       N('How much area does the square gain over the new plan?',d*d,'m²','Compare the two side products. The difference is the square of the width change.','Compute each area independently.'),
       plazaExamples(i));
   },
   advanced(i){
     const n=7+i,p=4*n+2;
     return problem(`Use exactly ${p} m of fence for a rectangle with positive whole-meter sides. A square is proposed.`,
       N('What is the largest possible area?',n*(n+1),'m²','The closest whole sides are '+n+' and '+(n+1)+' m. Their product is maximal.','Halve the fence and split that odd sum as evenly as possible.'),
       Q(i,'Which argument rules out every less balanced plan?','Move a meter from long to short while their gap exceeds one.','Make both sides longer.','Any two sides with this sum have the same product.',
        'With sides a < b, this move gains b − a − 1 square meters. The gain stays positive until the gap is one.','Expand (a + 1)(b − 1) and subtract ab.'));
   },
   paint({intro,k,u,m}){
     const a=intro?[2,2+2*u,4,4+u][k]:m.a,b=10-a,x=230,y=48+38*a;
     return fade(grid(x,48,9,10,38),.48)+seg([268,86],[572,390],gold,3,'9 9')+
       rect(x,y,a*38,b*38,'@glass',ice,6)+(!intro?grid(x,y,a,b,38):'')+
       text(120,125,'Fence',ice)+text(120,184,'20 m',white,37)+text(685,240,intro?'Width':a+' m',gold,36)+
       pin([x+a*38,y],gold,14)+(intro?fade(disc([x+a*38,y],21+u*22,'none',gold,4),1-u):'');
   }
 });
 function circleCase(i,ring){
   const r=3+i,w=1+i%3;
   return problem(ring?`An annular walkway has outer radius ${r+w} m and inner radius ${r} m. Trim both circular edges.`:
     `A circular mosaic has diameter ${2*r} m. Supply edging for the rim and tiles for the interior. Give coefficients of π.`,
     N('What multiplier of π gives the total edge length?',ring?2*(2*r+w):2*r,'π m',
       'Use 2πr for each rim. Both edges of a ring require trim.','Separate the circular boundaries.'),
     N('What multiplier of π gives the tiled area?',ring?(r+w)**2-r*r:r*r,'π m²','Square each radius before subtracting any inner disk.','A disk of radius r covers πr².'),
     Q(i,'What if every length doubles?','Area quadruples and edging doubles.','Both double.','Only edging quadruples.','Area scales in two independent directions.','Follow the power of the radius.'));
 }
 lesson(23,{
   title:'The dish rim',goal:'Separate the distance around a circle from the area of its disk.',
   lines:'A circular receiver needs a new rim.|A coating covers its entire face.|Try a larger radius on the drawing.|Will both orders grow equally fast?',
   prediction:Q(1,'Double the radius. How does the rim length change?','It doubles.','It quadruples.','It stays fixed.','The circumference equals π times the diameter.','Compare the diameters.'),
   reason:Q(0,'Which order needs square units?','The coating','The rim cable','A straight spoke','The coating covers a surface.','Decide what fills the disk.'),
   controls:[slider('radius','Radius',['2 m','3 m','4 m','5 m']),control('coat','Inspect',['Outer rim','Disk coating'])],
   trials:[trial('Increase the radius from 2 to 4 m.',{radius:2,coat:0}),trial('Inspect the coating at 4 m.',{radius:2,coat:1}),trial('Compare coating at 2 m.',{radius:0,coat:1})],
   experiment(v){
     const r=2+(v.radius||0),coat=v.coat===1;
     return obs({r,coat},[['Radius',r+' m'],['Diameter',2*r+' m'],['Rim',2*r+'π m'],['Face',r*r+'π m²']],
       'Compare the two orders when the radius doubles.','π is the ratio of circumference to diameter. Circumference is 2πr and area is πr². The displayed coefficients are exact.');
   },
   guide:[N('For radius 4 m, what number multiplies π in the area?',16,'π m²','Square four for the disk.','Use the radius, not the diameter.')],
   transfer:i=>circleCase(i,false),advanced:i=>circleCase(i,true),
   paint({intro,k,u,m}){
     const r=intro?105+(k<2?0:k===2?60*u:60):m.r*34,o=[400,225],coat=intro?k===1:m.coat;
     return disc(o,r+12,ink,steel,4)+disc(o,r,coat?'@glass':'#14304b',coat?ice:gold,coat?4:12)+
       seq(24).map(i=>seg(at(o,r-8,i*15),at(o,r+8,i*15),white,2)).join('')+
       seg(o,at(o,r,0),ice,5)+pin(o)+text(656,206,intro?'Radius':'r = '+m.r+' m')+
       (intro?pin(at(o,r,90-(k+u)*90),gold,9):'');
   }
 });
 function cutPlan(w,h,a,b,notch){
   const left=notch?Math.floor((w-a)/2):0;
   return {w,h,a,b,left,notch,area:w*h-a*b,fence:2*(w+h)+(notch?2*b:0)};
 }
 lesson(24,{
   title:'The missing stairwell',goal:'Audit a floor plan by checking both the cut area and the exposed boundary.',
   lines:'A stairwell cuts into the floor.|Move it away from the corner.|A trim crew follows every exposed edge.|Which order needs to change?',
   prediction:Q(0,'Remove the same rectangle from a corner or from the middle of an edge. What stays equal?','Remaining area','Exposed boundary length','Number of corners',
     'Both plans lose the same area.','Trace only the missing patch.'),
   reason:Q(2,'What must the trim estimate include?','Every exposed edge of the recess','Only the original outer rectangle','Only the floor area',
     'The new boundary can turn inward.','Walk along the new edge.'),
   controls:[control('place','Recess',['Corner','Middle of edge']),slider('depth','Cut depth',['1 m','2 m','3 m'])],
   trials:[trial('Set a 2 m deep corner cut.',{place:0,depth:1}),trial('Move that cut into the top edge.',{place:1,depth:1}),trial('Deepen that recess to 3 m.',{place:1,depth:2})],
   experiment(v){
     const m=cutPlan(8,6,2,1+(v.depth||0),v.place===1);
     return obs(m,[['Original floor','8 m × 6 m'],['Cut',m.a+' m × '+m.b+' m'],['Area left',m.area+' m²'],['Boundary',m.fence+' m']],
       'Track where the lost edges are replaced.','A corner cut replaces both removed edges with equal parallel edges. A notch in a single edge adds two depths. All corners are right angles.');
   },
   guide:[N('What is the boundary after a 2 m deep central notch in the 8 m by 6 m plan?',32,'m','The original 28 m gains two edges of 2 m.','Ignore changes in horizontal length that cancel.')],
   transfer(i){
     const w=9+i,h=5+i%7,a=2+i%3,b=1+i%4,mid=!!(i%2);
     return problem(`A ${w} m by ${h} m floor loses a ${a} m wide and ${b} m deep rectangle at ${mid?'the middle of its top edge':'one corner'}.`,
       N('How many square meters remain?',w*h-a*b,'m²','Subtract the lost rectangle from the full floor.','Multiply first, then subtract.'),
       N('How much trim follows every remaining edge?',2*(w+h)+(mid?2*b:0),'m','A corner balances lost and added lengths. A central notch adds twice its depth.','Sketch the exposed edges.'),
       Q(i,'Can the missing area alone determine the trim?','No, placement matters.','Yes, equal area forces equal trim.','Yes, depth never matters.','Sliding this cut off the corner changes only the boundary.','Compare the two placements.'));
   },
   advanced(i){
     const w=10+i,h=6+i%3,b=1+i%4,a=2+i%5;
     return problem(`A ${w} m by ${h} m floor has a single rectangular recess wholly inside one edge. A survey reports ${w*h-a*b} m² of floor and ${2*(w+h+b)} m of trim.`,
       N('Recover the depth of the recess.',b,'m','Half the extra trim gives the depth.','Compare with the original perimeter.'),
       N('Recover the width of the recess.',a,'m','Divide the missing area by the depth.','Find the difference of areas first.'),
       Q(i,'Could the very same cut at a corner match both surveys?','No, the corner would lose the extra trim.','Yes, its area is unchanged.','Yes, all cuts add two depths.','Only the middle cut adds a pair of inward edges.','Test the proposed alternative against both records.'));
   },
   paint({intro,k,u,m}){
     const {a,b,left}=intro?{a:2,b:2,left:k<1?0:k===1?3*u:3}:m;
     const points=[[0,b],[a,b],[a,0],[8,0],[8,6],[0,6]];
     const outline=(left?[[0,0],[left,0],[left,b],[left+a,b],[left+a,0],...points.slice(3)]:points).map(([x,y])=>[200+50*x,80+50*y]);
     return rect(200,80,400,300,'#735335',gold)+poly(outline)+fade(grid(200,80,8,6,50),.8)+poly(outline,'none',ice,6)+
       text(400,47,'8 m')+text(132,240,'6 m')+text(250+50*left,80+b*25+9,'Cut',gold,27)+
       (intro?'<g stroke-dasharray="35 140" stroke-dashoffset="'+(-175*(k+u))+'">'+path('M'+outline.map(pt).join(' L')+' Z',white,6)+'</g>':'');
   }
 });
 // 3 · Cargo bay. Fold hinges in three dimensions before projection.
 const surface=(a,b,h,lid=true)=>a*b*(lid?2:1)+2*(a+b)*h;
 function net(t,bad){
   // Four wall panels. Two caps on opposite wall panels, with their hinged
   // edges on either the same rim (overlap) or different rims (valid).
   const theta=t*Math.PI/2,faces=[];let x=0,z=0;
   for(let i=0;i<4;i++){
     const a=i*theta,c=Math.cos(a),s=Math.sin(a);
     const p=(u,v,d=0)=>[x+u*c-d*s,v,z+u*s+d*c];
     faces.push([p(0,0),p(1,0),p(1,1),p(0,1)]);
     if(i%2===0){
       const high=i===0||bad,y=high?1:0,edge=y+(high?1:-1)*Math.cos(theta),d=Math.sin(theta);
       faces.push([p(0,y),p(1,y),p(1,edge,d),p(0,edge,d)]);
     }
     x+=c;z+=s;
   }
   const project=([x,y,z])=>[x*.9+z*.45,x*.19-z*.38-y*.91];
   const points=faces.flat().map(project);
   const bounds=i=>[Math.min(...points.map(p=>p[i])),Math.max(...points.map(p=>p[i]))];
   const [[l,r],[top,b]]=[bounds(0),bounds(1)],scale=Math.min(570/(r-l),301/(b-top));
   const depth=f=>f.reduce((s,[x,y,z])=>s+.45*x+.45*y-.9*z,0);
   return faces.map((f,i)=>({i,z:depth(f),p:f.map(project).map(([x,y])=>[400+(x-(l+r)/2)*scale,195+(y-(top+b)/2)*scale])})).sort((a,b)=>a.z-b.z).map(({i,p})=>{
     const cap=i%3===1;
     return poly(p,cap?'@copper':i%2?'@glass':'#1d5873',cap?gold:ice,4)+(cap?seg(p[0],p[2],gold,3,'8 9'):'');
   }).join('');
 }
 function crate(a,b,h,lid,scale=31,x=400,y=235,cut=false){
   const p=(i,j,k)=>[x+scale*((i-a/2)*.9-(j-b/2)*.64),y+scale*((i-a/2)*.28+(j-b/2)*.38-(k-h/2))];
   const top=[p(0,0,h),p(a,0,h),p(a,b,h),p(0,b,h)];
   const walls=poly([p(0,0,0),p(a,0,0),p(a,b,0),p(0,b,0)],ink,steel)+
     poly([top[0],top[1],p(a,0,0),p(0,0,0)],'#0c344d',steel)+poly([top[3],top[0],p(0,0,0),p(0,b,0)],'#0b4555',steel)+
     poly([p(a,0,0),p(a,b,0),top[2],top[1]],'#146079')+poly([p(a,b,0),p(0,b,0),top[3],top[2]],'@glass');
   return walls+(lid?poly(top,'@lid'):poly(top,'none',gold,6))+(cut?
     seq(a-1,1).map(i=>seg(p(i,0,h),p(i,b,h),ink,2)+seg(p(i,b,h),p(i,b,0),steel,2)).join('')+
     seq(b-1,1).map(j=>seg(p(0,j,h),p(a,j,h),ink,2)+seg(p(a,j,h),p(a,j,0),steel,2)).join('')+
     seq(h-1,1).map(k=>seg(p(0,b,k),p(a,b,k),steel,2)+seg(p(a,b,k),p(a,0,k),steel,2)).join(''):'');
 }
 const capReason=i=>Q(i,'Why test the folds as well as counting squares?','Two panels can cover the same face.','All six-square patterns close.','Folding increases the number of panels.',
   'A net must cover each face once without overlap.','Check both ends of the box.');
 lesson(31,{
   title:'A spare lid',goal:'Trace where each flat panel lands when a net folds into a cube.',
   lines:'Fold the strip around the cargo.|Two copper squares close the ends.|Move one hinge to another edge.|Will every face be covered once?',
   prediction:Q(2,'A four-square strip wraps around a cube. Two flaps both fold over the top. What happens?','The bottom stays open.','The cube closes.','One wall disappears.','The two flaps overlap.','Follow their hinges.'),
   reason:capReason(0),
   controls:[slider('fold','Hinge turn',['Flat','45°','90°']),control('flap','Copper flaps',['Opposite rims','Same rim'])],
   trials:[trial('Fold the opposite flaps all the way.',{fold:2,flap:0}),trial('Inspect the flat same-rim drawing.',{fold:0,flap:1}),trial('Fold it to test the missing face.',{fold:2,flap:1})],
   experiment(v){
     const turn=v.fold||0,bad=v.flap===1;
     return obs({turn,bad},[['Wall strip','4 squares'],['Flaps',bad?'Both above':'Above and below'],['Hinge angle',turn*45+'°'],['Distinct faces covered',turn===2?bad?5:6:'Still folding']],
       'Fold both cuts and check the bottom.','The four walls wrap in order. Copper diagonals identify the two caps. This ideal sheet has no thickness. A repeated top face counts once.');
   },
   guide:[N('How many different cube faces does the same-rim pattern cover?',5,'faces','Four sides and one top are covered.','Count locations, not panels.'),capReason(1)],
   transfer(i){
     const k=i%4,n=i+1,strip=seq(4,n);
     return problem(`Wall panels ${strip.join(', ')} wrap in this order around a cube. The remaining squares close opposite ends.`,
       N('Which numbered panel faces panel '+strip[k]+' across the interior?',strip[(k+2)%4],'panel number','Opposite walls are two places apart, wrapping past the last.','Treat the strip as a cycle.'),
       Q(i,'Which walls share an edge with the lid?','All four','Just the hinged wall','Only a pair of opposite walls','The rim is a square, one edge per wall.','Trace the full rim.'));
   },
   advanced(i){
     const a=i+2,bad=i%2===0;
     return problem(`A cube net has six ${a} cm squares. Four form the walls. The caps on opposite walls fold toward ${bad?'the same end':'different ends'}.`,
       N('How much distinct cube surface is covered?',(bad?5:6)*a*a,'cm²','Multiply the number of distinct faces by the area of one square.','Count overlaps only once.'),
       Q(i,'Which revision is justified?',bad?'Move one cap to the other rim.':'Keep the pattern.',bad?'Keep the pattern.':'Move one cap to the other rim.','Remove both caps.',
         'The top and bottom each need one panel.','Inspect each end independently.'),capReason(i));
   },
   paint({intro,k,u,m}){
     const bad=intro?k>=2:m.bad,t=intro?[u*.6,.6+.4*u,.4*(1-u),u*.63][k]:m.turn/2;
     const below=!intro&&t===1?rect(611,152,102,102,bad?ink:'@copper',gold)+
       (bad?seg([611,254],[713,152],gold,4,'6 8'):seg([611,254],[713,152],gold,4))+
       text(662,124,'Bottom')+text(662,302,bad?'Open':'Closed',gold):'';
     return net(t,bad)+below+text(400,415,bad?'Same rim':'Opposite rims',gold);
   }
 });
 const wallReason=i=>Q(i,'Why does lifting off the lid leave the capacity unchanged here?',
   'Interior dimensions stay fixed.','The base area doubles.','The walls gain the missing material.',
   'Capacity to the rim uses the interior footprint and height in this zero-thickness model.','Separate sheet area from space inside.');
 lesson(32,{
   title:'The coating order',goal:'Inventory the exposed rectangles on open and closed boxes.',
   lines:'The cargo bay needs a coating.|Measure one face at a time.|Now lift away the top panel.|Which part of the order changes?',
   prediction:Q(1,'Remove a 4 by 3 meter lid. How much coating is saved?','12 m²','14 m','24 m²','One face leaves the order.','Use a single rectangle.'),
   reason:wallReason(1),
   controls:[slider('height','Wall height',['2 m','3 m','4 m']),control('lid','Cover',['Fitted','Removed'])],
   trials:[trial('Remove the cover at height 2 m.',{height:0,lid:1}),trial('Raise the open walls to 4 m.',{height:2,lid:1}),trial('Fit the cover again.',{height:2,lid:0})],
   experiment(v){
     const h=2+(v.height||0),lid=!v.lid;
     return obs({h,lid},[['Base','4 m × 3 m'],['Four walls',14*h+' m²'],['Horizontal faces',lid?'24 m²':'12 m²'],['Total',surface(4,3,h,lid)+' m²']],
       'Track which faces change when the walls rise.','One exterior coating per present face, including the underside. The walls use base perimeter times height. Ignore thickness and seams.');
   },
   guide:[N('What area covers the open 4 by 3 meter box at height 2 m?',40,'m²','The base contributes 12 and the walls 28.','Exclude the lid.')],
   transfer(i){
     const a=i+3,b=3+i%3,h=2+i%4,lid=!!(i%2);
     return problem(`Coat each exterior face once on a ${a} by ${b} cm box, height ${h} cm, ${lid?'including the lid':'open at the top'}. Include the base.`,
       N('What area needs coating?',surface(a,b,h,lid),'cm²','Use two pairs of walls and '+(lid?'two horizontal faces.':'one base.'),'List the rectangles.'),wallReason(i));
   },
   advanced(i){
     const a=i+4,h=i%4+1;
     return problem(`An open box of square base side ${a} cm uses ${a*a+4*a*h} cm² of sheet. Seams and thickness are negligible.`,
       N('Find its height.',h,'cm','Remove the base and divide the remaining area by the base perimeter.','Unwrap the four walls into one strip.'),
       Q(i,'What error comes from assuming a lid?','The inferred height is too small.','The inferred height is too large.','The result stays exact.',
         'An extra square taken from the same sheet leaves less for the walls.','Keep total sheet area fixed.'));
   },
   paint({intro,k,u,m}){
     const h=intro?3:m.h,lid=intro?k<2:m.lid;
     return crate(4,3,h,lid,46)+(intro&&!lid?group(crate(4,3,0,true,46),'translate(0 '+(-69-36*(k===2?u:1))+')'):'')+
       text(400,425,'4 × 3 m base')+text(126,232,h+' m',gold)+(intro&&k!==2?fade(seg([263,103],[537,185],gold,4),.85*(1-u)):'');
   }
 });
 const scaleReason=i=>Q(i,'What makes the change cubic?','All three lengths scale together.','There are three visible faces.','Only height changes.',
   'A layer grows in two directions and the number of layers also scales.','Count directions of scaling.');
 lesson(33,{
   title:'A stack of modules',goal:'Distinguish scaling one dimension from scaling all three.',
   lines:'One cube holds a sample module.|Stretch the crate in one direction.|Then enlarge all three directions.|How many modules fit inside?',
   prediction:Q(1,'Double each edge of a unit cube. How many unit cubes fit?','Eight','Two','Four','Each of two layers holds four cubes.','Count along three directions.'),
   reason:scaleReason(2),
   controls:[slider('factor','Length factor',['1','2','3','4']),control('axes','Change',['Height only','Every edge'])],
   trials:[trial('Triple only the height.',{factor:2,axes:0}),trial('Triple all edges instead.',{factor:2,axes:1})],
   experiment(v){
     const k=1+(v.factor||0),a=v.axes?k:1;
     return obs({a,k,axes:!!v.axes},[['Unit cubes per layer',a*a],['Layers',k],['Capacity',a*a*k+(a*a*k===1?' unit³':' units³')]],
       'Compare stacks with the same height.','The first crate is a unit cube. Each small cube occupies one cubic unit. Volume equals length times width times height.');
   },
   guide:[N('How many unit cubes fit if every edge triples?',27,'cubes','Three layers of nine make twenty-seven.','Count one layer first.')],
   transfer(i){
     const v=5+i,k=2+i%4;
     return problem(`A rectangular vault holds ${v} cubic meters. Every interior length is multiplied by ${k}.`,
       N('Find the new volume.',v*k**3,'m³','Multiply the original volume by the cube of the scale factor.','Account for all three directions.'),scaleReason(i));
   },
   advanced(i){
     const k=2+i%4,v=12+i;
     return problem(`Two similar boxes hold ${v} and ${v*k**3} cubic meters. A supplier predicts that the paint order grows in the same ratio.`,
       N('What is the length factor from small to large?',k,'factor','Take the cube root of the volume ratio.','Find a factor used three times.'),
       N('Find the factor for exterior area.',k*k,'factor','Each face grows in two dimensions.','Compare corresponding faces.'),
       Q(i,'Is the supplier correct?','No, area grows more slowly.','Yes, all ratios must match.','No, area grows faster.','Here the length factor exceeds one. Its square is less than its cube.','Compare the two powers.'));
   },
   paint({intro,k,u,m}){
     const a=intro?k>=2?3:1:m.a,h=intro?k>=1?3:1:m.k;
     return group(crate(a,a,h,true,48,400,216,true),'translate(0 '+round(intro?7*Math.sin(u*Math.PI):0)+')')+text(400,423,a+' × '+a+' × '+h)+
       (!intro?text(122,80,m.axes?'All edges':'Height',gold,28):'');
   }
 });
 const cargoReason=i=>Q(i,'Why check both material and volume?','A roomy box can exceed the sheet budget.','All equal volumes require equal sheets.','A net has the same units as volume.',
   'Material measures faces. Capacity measures space enclosed. Each constraint can fail independently.','Check the dimensions of the units.');
 lesson(34,{
   title:'The quartermaster’s choice',goal:'Compare usable volume and sheet demand under a strict material limit.',
   lines:'Two crates compete for one shipment.|They must hold the same cargo.|We have a fixed sheet allowance.|Which design can the yard build?',
   prediction:Q(1,'Can two closed boxes hold the same volume yet use different sheets?','Yes','No','Only with a missing lid','Length, width and height enter the area and volume formulas differently.','Try flattening one box.'),
   reason:cargoReason(1),
   controls:[control('design','Closed crate',['2 × 3 × 4 m','1 × 4 × 6 m','2 × 2 × 5 m']),slider('limit','Available sheet',['50 m²','54 m²','70 m²'])],
   trials:[trial('Test the first crate with 54 m².',{design:0,limit:1}),trial('Keep the budget and try the thin crate.',{design:1,limit:1}),trial('Now check the narrow crate.',{design:2,limit:1})],
   experiment(v){
     const [a,b,h]=[[2,3,4],[1,4,6],[2,2,5]][v.design||0],limit=[50,54,70][v.limit||0],s=surface(a,b,h),vol=a*b*h;
     return obs({a,b,h,limit,s},[['Minimum volume','24 m³'],['Actual volume',vol+' m³'],['Sheet needed',s+' m²'],['Available',limit+' m²'],['Verdict',vol<24?'Too small':s>limit?'Short of sheet':'Fits']],
       'Try all three designs with a 54 m² allowance.','These ideal rectangular crates need six panels. Ignore waste and thickness. Treat cargo as a fluid so only volume matters.');
   },
   guide:[N('How much sheet does a closed 2 × 3 × 4 m crate need?',52,'m²','Two faces each of 6, 8 and 12 give 52.','Pair opposite faces.'),cargoReason(0)],
   transfer(i){
     const k=3+i,budget=8*k+8+(i%3-1)*2;
     return problem(`Closed boxes A (2 × 2 × ${k} cm) and B (1 × 4 × ${k} cm) must hold ${4*k} cm³. You have ${budget} cm² of material. Ignore waste.`,
       N('How much sheet does B require?',8+10*k,'cm²','Add two faces of each size.','The two long sides differ.'),
       Q(i,'Which boxes meet both constraints?',i%3===0?'Neither':'Only A',i%3===0?'Only A':'Neither','Both','Volumes match. A requires '+(8+8*k)+' cm², and B needs more than the budget.','Check the smaller area against the budget.'),cargoReason(i));
   },
   advanced(i){
     const k=3+i,budget=8+8*k+2*(i%3);
     return problem(`Closed square-base crates have side 2 cm and positive whole-centimeter heights. The nominal sheet budget is ${budget} cm². An overlap seam consumes another 3 cm² per crate.`,
       N('What maximum height can you build?',Math.floor((budget-11)/8),'cm','Reserve 8 cm² for two ends and 3 for the seam. Round remaining wall capacity down.','Each centimeter of height uses 8 cm² of wall.'),
       N('What is the resulting capacity?',4*Math.floor((budget-11)/8),'cm³','Multiply the feasible height by the base area.','Do not round the height upward.'),
       Q(i,'Which check proves maximality?','Show the next integer height exceeds the budget.','Check one lower height.','Use a fractional height.','Sheet demand rises strictly with height.','Use the smallest possible improvement.'));
   },
   paint({intro,k,u,m}){
     if(intro)return crate(2,3,4,true,45,205,212)+crate(1,4,6,true,38,580,212)+text(204,425,'A',ice)+text(580,425,'B',gold)+
       seg([110,33],[110+550*(k+u)/4,33],gold,7);
     return crate(m.a,m.b,m.h,true,37,315,223)+text(622,140,'Sheet',gold)+text(622,188,m.limit+' m²')+
       rect(534,234,176,25,ink,steel)+rect(534,234,176*m.s/75,25,'@copper',gold)+seg([534+176*m.limit/75,221],[534+176*m.limit/75,272],white,4);
   }
 });
 // 4 · The mirror foundry. Preserve correspondence with a notched tip.
 const motionNames=['Slide right','Quarter turn','Reflect vertically'];
 const pose=(kind,x,y)=>kind===0?[x+4,y]:kind===1?[-y,x]:[-x,y];
 const orientation=i=>Q(i,'Which motion reverses the order of labeled corners around the boundary?',
   'A reflection','A rotation','A translation','A mirror reverses handedness while lengths stay fixed.','Trace a clockwise order on both sides of a mirror.');
 function poseCase(i,review){
   const x=2+i,y=1+i%4,op=i%3,[a,b]=pose(op,x,y),[c,d]=review?pose(2,a,b):[a,b];
   return problem(`A tip starts at (${x}, ${y}). ${['Add four to its horizontal coordinate','Rotate it 90° counterclockwise about the origin','Reflect it across the vertical axis'][op]}.${review?' Then reflect the result across the vertical axis.':''}`,
     N('Final horizontal coordinate?',c,'units','One counterclockwise quarter turn sends (x, y) to (−y, x). A vertical mirror changes x to −x.','Apply each transformation in the given order.'),
     N('Final vertical coordinate?',d,'units','A vertical mirror preserves height. A quarter turn uses the original x for height.','Track the second coordinate.'),
     review?Q(i,'Would reversing these two operations change this tip?',op===2?'No':'Yes',op===2?'Yes':'No','The order can never matter.',
       'Two identical reflections undo each other. The slide or quarter turn here does not commute with the mirror.','Try the opposite order on the same coordinates.'):orientation(i));
 }
 lesson(41,{
   title:'The mirrored pointer',goal:'Distinguish translations, rotations and reflections by their effects on a marked shape.',
   lines:'A pointer marks the survey chart.|Move it without bending the metal.|Try the mirror beside the chart.|Which motion changes its handedness?',
   prediction:Q(0,'A pointer is reflected. What stays fixed?','All edge lengths','Every tip coordinate','Clockwise order',
     'A mirror preserves distance and reverses handedness.','Trace the boundary around its notch.'),
   reason:orientation(0),
   controls:[control('move','Rigid motion',motionNames),control('tip','Starting height',['1 unit','2 units'])],
   trials:[trial('Turn the pointer about the origin.',{move:1,tip:0}),trial('Reflect it at the same height.',{move:2,tip:0}),trial('Raise the original before reflecting.',{move:2,tip:1})],
   experiment(v){
     const op=v.move||0,y=1+(v.tip||0),p=pose(op,2,y);
     return obs({op,y},[['Original tip','(2, '+y+')'],['Image tip','('+p.join(', ')+')'],['Orientation',op===2?'Reversed':'Preserved'],['Lengths','Preserved']],
       'Track the pointed corner and the small notch.','Slide adds four to x. Rotate counterclockwise by 90° about the origin to map (x, y) to (−y, x). Reflection across the vertical axis sends x to −x.');
   },
   guide:[N('Reflect the tip (2, 1) across the vertical axis. What is its new x coordinate?',-2,'units','The mirrored tip is equally far left.','Change the sign of x.')],
   transfer:i=>poseCase(i,false),advanced:i=>poseCase(i,true),
   paint({intro,k,u,m}){
     const op=intro?Math.max(0,k-1):m.op,y=intro?1:m.y,d=44,to=([x,y])=>[330+d*x,307-d*y];
     const shape=[[2,y],[0,y+1],[.5,y],[0,y-.4],[0,y-1]];
     const scene=grid(66,43,15,8,d)+seg([66,307],[726,307],steel,4)+seg([330,43],[330,395],ice,4);
     const image=shape.map(([x,y])=>{
       if(!intro)return pose(op,x,y);
       if(op===1)return at([0,0],Math.hypot(x,y),-Math.atan2(y,x)*180/Math.PI-u*90);
       return op===2?[x*(1-2*u),y]:[x+4*u,y];
     });
     return scene+poly(shape.map(to),'@glass')+pin(to(shape[0]),ice,7)+(intro&&!k?fade(disc(to(shape[0]),16+u*18,'none',ice),1-u):
       poly(image.map(to),'@copper',gold)+pin(to(image[0]),gold,7))+text(660,365,'x →');
   }
 });
 function symmetry(i,marked){
   const n=marked?6+2*i:5+i,pair=marked&&i%2===1,count=pair?2:marked?1:n;
   return problem(`A regular ${n}-sided badge ${pair?'has identical studs only on two opposite corners':marked?'has exactly one marked corner':'has no markings'}. Include a full turn as a matching rotation.`,
     N('How many matching rotations occur above 0° through 360°?',count,'rotations',
       pair?'A half turn swaps the two studs. A full turn returns each to its starting place.':marked?'Every nontrivial rotation moves the unique mark.':'Each corner can take the first corner’s place.','Track the corner and any mark together.'),
     N('How many reflection axes remain?',count,'axes',
       pair?'One axis contains both studs. The perpendicular axis through the center exchanges them.':marked?'Only the axis from the marked vertex through the center preserves it.':'A regular unmarked polygon has one mirror axis per side in total.','Test lines through the center.'),
     Q(i,'Does a nontrivial matching rotation alone prove mirror symmetry for every design?','No, a pinwheel can turn without matching its mirror.','Yes, every turn is also a reflection.','A half turn always fixes every point.',
       'A design of repeated clockwise hooks keeps its spin direction under rotation, and reverses it in a mirror.','Consider the handedness of a pinwheel.'));
 }
 lesson(42,{
   title:'Seal of the foundry',goal:'Determine which symmetries survive a unique mark.',
   lines:'Align the seal with its outline.|A small stud marks one corner.|Rotate the seal around its center.|Does the stud land back home?',
   prediction:Q(1,'Will an unmarked square match after a quarter turn?','Yes','Only after stretching','No','Each vertex lands on another vertex.','Track the four corners.'),
   reason:Q(2,'Which feature must also match on a stamped seal?','The position of the stud','Only the center','Only the area','A symmetry maps the complete marked design onto itself.','Follow the single mark.'),
   controls:[control('shape','Seal',['Square','Regular hexagon','Equilateral triangle']),control('mark','Stud',['Absent','One at top']),slider('spin','Rotation',['One corner','Two corners','Full turn'])],
   trials:[trial('Add the stud to the square.',{shape:0,mark:1,spin:0}),trial('Complete a full turn.',{shape:0,mark:1,spin:2}),trial('Inspect an unmarked hexagon two corners around.',{shape:1,mark:0,spin:1})],
   experiment(v){
     const n=[4,6,3][v.shape||0],mark=v.mark===1,d=[1,2,n][v.spin||0]*360/n;
     return obs({n,mark,d},[['Turn',d+'° clockwise'],['Matches',!mark||d===360?'Yes':'No'],['Matching turns through 360°',mark?1:n],['Mirror axes',mark?1:n]],
       'Compare the dashed home outline with each turn.','A match includes the mark. An unmarked regular polygon has n mirror axes and n matching positive rotations up to a full turn. A single marked vertex leaves one mirror axis.');
   },
   guide:[N('How many mirror axes survive one marked corner on a square?',1,'axis','Only the diagonal through that vertex and the center survives.','Keep the stud fixed.')],
   transfer:i=>symmetry(i,false),advanced:i=>symmetry(i,true),
   paint({intro,k,u,m}){
     const n=intro?4:m.n,d=intro?[-25*(1-u),0,90*u,90+70*u][k]:m.d,marked=intro?k>0:m.mark;
     const p=regular(n,156),q=regular(n,131);
     return disc([400,216],187,ink,steel,5)+p.map((v,i)=>seg(v,p[(i+1)%n],white,3,'6 9')).join('')+
       (marked?disc(p[0],14+(intro&&k===1?10*(1-u):0),'none',gold,4):'')+group(poly(q)+seq(n).map(j=>seg([400,216],q[j],steel,3)).join('')+
       (marked?pin(q[0],gold,10):'')+disc([400,216],34),'rotate('+round(d)+' 400 216)')+text(400,430,intro?'Survey seal':d+'° clockwise');
   }
 });
 const sas=i=>Q(i,'Which measurements certify triangle congruence here?','Two corresponding sides and their included angle','Three matching angles alone','Two sides without an angle',
    'Fix the turn where the two sides meet and both endpoints are determined, up to rigid motion.','Locate the hinge shared by the given sides.');
 function hinge(i,review){
   const n=i+2,d=review?3+i%3:1+i%2;
   return problem(`Frame A has sides ${3*n}, ${4*n} and ${5*n} cm. Frame B has the same three angles. Its shortest side measures ${3*n*d} cm.`,
     N('How long is the longest side of B?',5*n*d,'cm','Matching angles fix the shape. Scale every side by the shortest-side ratio.','Compare shortest sides first.'),
     Q(i,'Are these frames congruent?',d===1?'Yes, their scale is one.':'No, their scales differ.',d===1?'No, matching sides are impossible.':'Yes, all three angles agree.','No comparison is possible.',
       'Matching angles allow a scaled copy. The known matching side supplies the scale.','Congruence preserves every length.'),
     review?Q(i,'Which single change to B restores congruence?','Divide every length by '+d+'.','Divide every angle by '+d+'.','Reflect it once.',
       'A copy at scale 1/'+d+' of B matches all three lengths of A.','Check the shortest side after the proposed change.'):sas(i));
 }
 lesson(43,{
   title:'The hinged truss',goal:'Test what information locks a triangle and what permits a family of shapes.',
   lines:'The truss has two fixed bars.|A hinge lets them swing apart.|Measure the gap between their tips.|What would lock this frame?',
   prediction:Q(0,'Two bars have fixed lengths. Can the gap between their tips change?','Yes, rotate the hinge.','No, both bars are rigid.','Only by stretching a bar.',
     'Opening the included angle changes the third side.','Hold one bar still and turn the other.'),
   reason:sas(2),
   controls:[slider('angle','Included angle',['60°','90°','120°']),control('mirror','Mount',['Above','Below'])],
   trials:[trial('Set the included angle to 90°.',{angle:1,mirror:0}),trial('Flip the 90° mount.',{angle:1,mirror:1}),trial('Open the flipped hinge to 120°.',{angle:2,mirror:1})],
   experiment(v){
     const a=60+30*(v.angle||0),sign=v.mirror?-1:1;
     return obs({a,sign},[['Bar lengths','3 m and 4 m'],['Included angle',a+'°'],['Tip gap',num(Math.sqrt(25-24*Math.cos(deg(a))))+' m'],['Mount',sign===1?'Above':'Below']],
       'Compare a flip with an angle change.','The included angle is between the two known sides. A mirror preserves the triangle. The gap comes from the straight distance between the tips, rounded to hundredths.');
   },
   guide:[Q(0,'If you flip the 90° frame, what happens to its gap?','It stays 5 m.','It doubles.','It becomes zero.','The mirror preserves distances.','Compare the aligned bars.')],
   transfer:i=>hinge(i,false),advanced:i=>hinge(i,true),
   paint({intro,k,u,m}){
     const o=[338,225],a=intro?[45+15*u,60+45*u,105,105-25*u][k]:m.a*m.sign,b=at(o,240,0),c=at(o,180,a);
     return seg(b,c,ice,4,'12 10')+(intro&&k===2?disc([lerp(b[0],c[0],u),lerp(b[1],c[1],u)],11):'')+seg(o,b,gold,16)+seg(o,c,gold,16)+arc(o,61,0,a,ice,5)+[o,b,c].map(x=>pin(x,ice,11)).join('')+
       text(115,216,'3 m',gold)+text(665,219,'4 m',gold)+text(399,433,intro?'Tip to tip':Math.abs(a)+'°');
   }
 });
 const circleRule=i=>Q(i,'When do two equal reach circles have two different crossings?',
    'Each radius exceeds half the center gap.','Each radius equals half the gap.','Each radius is less than half the gap.',
    'For two distinct centers the circles cross twice only when their radii together exceed the gap.','At exact equality the arcs only touch.');
 function reachCase(i,review){
   const r=4+i,d=review?[2*r,2*r+1,2*r-1][i%3]:[r+1,2*r,2*r+1][i%3],ways=d<2*r?2:d===2*r?1:0;
   return problem(`Two distinct anchors are ${d} cm apart. The third bolt must lie exactly ${r} cm from both anchors in the same plane. A triangular brace requires three noncollinear bolts.${review?' The builder allows only placements strictly above the anchor line.':''}`,
     review?N('How many bolt positions obey every restriction?',ways===2?1:0,'positions','Tangency lies on the anchor line. Two crossings leave just one above.','Apply the side condition after testing reach.'):
       N('How many circle intersections before testing for a valid brace?',ways,'positions','Compare the anchor gap with twice the permitted reach.','Include a tangency when counting positions.'),
     N('How many distinct triangle shapes up to rigid motion?',ways===2?1:0,'shapes','Two crossings give reflected copies of the same three-sided frame. Tangency gives a flat line.','Rule out collinear bolts first.'),
     Q(i,'What can distinguish the two reflected placements when they exist?','A specified side of the anchor line','The same three side lengths','The same angle magnitudes',
       'Equal corresponding lengths fix the shape, while a mirror can change which side it occupies.','Which datum changes in a reflection?'));
 }
 lesson(44,{
   title:'The third bolt',goal:'Tell uniqueness of a shape apart from uniqueness of its placement.',
   lines:'Two anchors hold a triangular brace.|Each arm reaches the same distance.|Mark every possible third bolt.|Are these different shapes or placements?',
   prediction:Q(0,'Three side lengths form a triangle. Does a mirror create a new congruence class?','No','Yes','Only for a long base',
     'A reflection is a rigid motion.','Compare all three sides.'),
   reason:circleRule(1),
   controls:[slider('reach','Arm length',['2 m','3 m','4 m','5 m']),control('bank','Permitted side',['Either','Above only'])],
   trials:[trial('Try 3 m arms on a 6 m base.',{reach:1,bank:0}),trial('Lengthen both arms to 4 m.',{reach:2,bank:0}),trial('Allow only the upper side.',{reach:2,bank:1})],
   experiment(v){
     const r=2+(v.reach||0),above=v.bank===1;
     return obs({r,above},[['Anchor gap','6 m'],['Each arm',r+' m'],['All circle crossings',r<3?0:r===3?1:2],['Permitted triangles',r>3?above?1:2:0],['Distinct shapes',r>3?1:0]],
       'Inspect a touch, two crossings and a side restriction.','A planar triangle needs noncollinear vertices. Three matching side lengths determine one congruence class, allowing reflections. A side constraint selects a placement.');
   },
   guide:[N('With 4 m arms, a 6 m base and either side available, how many bolt locations work?',2,'positions','Two intersections lie on opposite sides of the base.','Trace both circles.'),circleRule(0)],
   transfer:i=>reachCase(i,false),advanced:i=>reachCase(i,true),
   paint({intro,k,u,m}){
     const a=[292,225],b=[508,225],r=36*(intro?1.8+.5*(k+u):m.r);
     let s=seg(a,b,white,9)+disc(a,r,'none',gold,4)+disc(b,r,'none',ice,4);
     if(!intro&&m.above)s+=fade(rect(20,226,760,214,ink,steel),.79)+text(400,395,'Excluded',ice);
     if(!intro&&r>=108)for(const sign of r===108?[0]:m.above?[-1]:[-1,1]){
        const p=[400,225+sign*Math.sqrt(r*r-108**2)];
        s+=seg(a,p,ice)+seg(b,p,ice)+pin(p,gold);
     }
     return s+pin(a,gold)+pin(b,ice)+text(400,277,'6 m');
   }
 });
 // 5 · The ravine. Each measurement has a geometric interpretation.
 const scaleCheck=i=>Q(i,'What makes a scaled copy similar to its original?',
   'One common length factor and matching angles','Equal areas alone','A shared longest side alone',
   'A dilation multiplies every length by one positive factor and preserves angles.','Check more than one direction.');
 lesson(51,{
   title:'The stretched survey',goal:'Detect unequal scale factors and separate length from area scaling.',
   lines:'A survey drawing reaches the printers.|One copy stretches along the ridge.|Check the path across it too.|Can one scale explain both directions?',
   prediction:Q(0,'Double only the width of a square. Is the new drawing similar to it?','No','Yes','Only if rotated',
     'The new side ratio is two to one. Rotation cannot restore equality.','Compare width and height ratios.'),
   reason:scaleCheck(0),
   controls:[slider('factor','Width multiplier',['1','2','3']),control('lock','Height',['Keep original','Match width factor'])],
   trials:[trial('Double only the width.',{factor:1,lock:0}),trial('Match both length factors.',{factor:1,lock:1}),trial('Triple both lengths.',{factor:2,lock:1})],
   experiment(v){
     const a=1+(v.factor||0),b=v.lock?a:1;
     return obs({a,b,lock:!!v.lock},[['Original','4 cm × 3 cm'],['Copy',4*a+' cm × '+3*b+' cm'],['Area factor',a*b],['Similarity',a===b?'Yes':'Distorted']],
       'Try to fit one scale factor to both directions.','The corresponding sides of similar rectangles are proportional. Multiplying each direction by the same factor k multiplies area by k².');
   },
   guide:[N('What area factor comes from tripling both sides?',9,'factor','There are three rows of three original footprints.','Multiply the two scale factors.')],
   transfer(i){
     const a=i+2,b=a+3,k=2+i%5,h=i%2?k:k+1;
     return problem(`An axis-aligned ${a} by ${b} cm plan becomes ${a*k} by ${b*h} cm. Width corresponds to width.`,
       N('What is the width factor?',k,'factor','Divide the new width by the original width.','Use corresponding lengths.'),
       Q(i,'Is this copy uniformly scaled?',k===h?'Yes':'No',k===h?'No':'Yes','Equal angles suffice for any polygon.',
         'Height has factor '+h+'. Both factors must agree.','Check the second pair of sides.'),scaleCheck(i));
   },
   advanced(i){
     const a=i+3,k=2+i%6;
     return problem(`The printed area of a uniformly enlarged plan changes from ${a} to ${a*k*k} cm². The original map represents 60 meters per printed centimeter.`,
       N('What is the new length factor?',k,'factor','Take the square root of the area ratio.','Which factor multiplied by itself gives the area ratio?'),
       N('How many ground meters per printed centimeter now? Round to the nearest hundredth.',num(60/k),'m per cm','The same ground distance now spans more paper. Divide 60 by the length factor.','The ground survey did not grow.'),
       Q(i,'Could the two areas alone prove uniform enlargement?','No, one direction alone might stretch.','Yes, area determines every length.','Only when the page is rotated.',
         'The uniformity assumption is essential.','Imagine stretching just the width.'));
   },
   paint({intro,k,u,m}){
     const a=intro?1+(k?1:u):m.a,b=intro?1+(k<2?0:k===2?u:1):m.b;
     const panel=(x,w,h,c)=>rect(x-w/2,220-h/2,w,h,'@glass',c)+seg([x-w/2,220+h/2],[x+w/2,220-h/2],c,4,'9 8')+
       pin([x-w/2,220+h/2],c,6)+pin([x+w/2,220-h/2],c,6);
     return panel(145,124,93,ice)+panel(535,124*a,93*b,gold)+arrow([227,221],[305,221])+
       text(145,414,'Original')+text(535,414,intro?'Copy':4*a+' × '+3*b+' cm',gold)+
       (intro?disc([535-62*a+124*a*u,220+46.5*b-93*b*u],9):'')+
       (!intro?text(535,52,m.lock?'Linked scale':'Fixed height',gold,29):'');
   }
 });
 const triples=[[3,4,5],[5,12,13],[8,15,17]];
 const angleTest=i=>Q(i,'When can the two-leg square rule be used directly?',
   'The known legs meet at a right angle.','The triangle has any two equal sides.','The longest side lies horizontally.',
   'In a right triangle the area of the hypotenuse square equals the sum of the leg squares.','Check the angle between the legs.');
 lesson(52,{
   title:'A cable across the cut',goal:'Use a right-angle condition to recover a missing side and check a claimed measurement.',
   lines:'A cable spans a square corner.|Two marked legs meet below it.|Draw a square on each side.|Which areas account for the cable square?',
   prediction:Q(2,'Right-angle legs measure three and four meters. Which cable reaches exactly?','5 m','7 m','25 m',
     'The squared length is nine plus sixteen. Undo the square for a length.','Compare the squares of the choices.'),
   reason:angleTest(1),
   controls:[control('set','Legs',['3 and 4 m','5 and 12 m','8 and 15 m']),control('view','Overlay',['Cable','Squares'])],
   trials:[trial('Compare the squares on the 3–4 triangle.',{set:0,view:1}),trial('Fit the squares to legs 5 and 12.',{set:1,view:1})],
   experiment(v){
     const [a,b,c]=triples[v.set||0],sq=v.view===1;
     return obs({a,b,c,sq},[['Right-angle legs',a+' m and '+b+' m'],['Leg square areas',a*a+' and '+b*b+' m²'],['Cable square',c*c+' m²'],['Cable length',c+' m']],
       'Compare the two small areas with the large one.','In a flat right triangle a² + b² = c². The hypotenuse c faces the right angle. Lengths are positive, so take the positive square root.');
   },
   guide:[N('The cable is 13 m. One leg is 5 m. What is the other?',12,'m','Subtract 25 from 169, then take the square root of 144.','The hypotenuse is the longer known side.')],
   transfer(i){
     const k=2+i,[a,b,c]=triples[i%3].map(x=>x*k);
     return problem(`A rectangular bay has diagonal ${c} m and one side ${a} m.`,
       N('How long is the other side?',b,'m','The missing square has area '+(c*c-a*a)+' m². Take its square root.','Subtract the known leg square from the diagonal square.'),angleTest(i));
   },
   advanced(i){
     const k=i+1,[a,b,c]=triples[i%3].map(x=>x*k),z=c+((i%3)-1),key=z<c?'Acute':z===c?'Right':'Obtuse';
     return problem(`A flat triangle has adjacent sides ${a} and ${b} m and opposite side ${z} m. Opening the angle between fixed legs increases the opposite length.`,
       N('What opposite length would give a right angle?',c,'m','Calculate the right-angle benchmark with the sum of squares.','Use only the adjacent sides for this comparison.'),
       Q(i,'What is the actual included angle type?',key,...['Acute','Right','Obtuse'].filter(x=>x!==key),
         'Compare the measured opposite side against the benchmark of '+c+' m.','A larger opening puts the tips farther apart.'));
   },
   paint({intro,k,u,m}){
     const {a,b,sq}=intro?{a:3,b:4,sq:k>0}:m,s=sq?366/(2*b+a):265/b;
     const o=sq?[400-(b-a)*s/2,39+(a+b)*s]:[260,350];
     const point=(x,y)=>[o[0]+s*x,o[1]-s*y],A=point(0,a),B=point(b,0),C=point(0,0);
     let art='';
     if(sq){
       art+=poly([C,B,point(b,-b),point(0,-b)])+poly([C,A,point(-a,a),point(-a,0)]);
       if(!intro||k>1)art+=poly([A,B,point(b+a,b),point(a,a+b)],'@copper',gold);
     }
     return art+poly([A,C,B],ink,ice)+path(`M${pt([C[0],C[1]-18])} h18 v18`,white,3)+
       seg(A,B,gold,7)+pin(A,ice,6)+pin(B,ice,6)+text(140,205,a+' m')+text(652,287,b+' m')+
       (intro?disc([lerp(A[0],B[0],u),lerp(A[1],B[1],u)],10):text(400,436,'Cable · '+m.c+' m',gold));
   }
 });
 const midReason=i=>Q(i,'How can a midpoint be checked independently?',
   'Verify it lies on the segment at equal distances from its ends.','Check only that it has a positive x value.','Add the two endpoint coordinates.',
   'Equal distances by themselves locate the perpendicular bisector. The segment condition selects its center.','Could another point off the segment be equally distant?');
 lesson(53,{
   title:'The halfway lantern',goal:'Locate a midpoint across a coordinate axis and test both coordinates.',
   lines:'Two stations need a halfway lantern.|Their map crosses the central axis.|Read horizontal and vertical positions separately.|Where should the surveyor place it?',
   prediction:Q(0,'The ends have x coordinates −4 and 2. What x lies halfway?','−1','3','1','Add the signed coordinates and halve their sum.','The negative side extends farther.'),
   reason:midReason(0),
   controls:[slider('x','East station x',['2','4','6']),slider('y','East station y',['2','0','−2'])],
   trials:[trial('Move the east station to (4, 2).',{x:1,y:0}),trial('Move it down to (4, −2).',{x:1,y:2})],
   experiment(v){
     const x=2+2*(v.x||0),y=2-2*(v.y||0);
     return obs({x,y},[['West','(−4, −2)'],['East','('+x+', '+y+')'],['Midpoint','('+((x-4)/2)+', '+((y-2)/2)+')']],
       'Check the signed averages against the grid.','Right and up are positive. Average each coordinate separately. The two vectors from the midpoint to the endpoints are opposites.');
   },
   guide:[N('For (−4, −2) and (4, −2), what is the midpoint’s y coordinate?',-2,'units','A horizontal segment has fixed height.','The two heights agree.')],
   transfer(i){
     const x=i+1,y=2+i%7,dx=3-i%6;
     return problem(`A trail runs from the beacon at (−${x}, −${y}) to the gate at (${x+2*dx}, ${3*y}). The lantern sits at the midpoint.`,
       N('Lantern x?',dx,'units','Add the two signed horizontal coordinates and halve the result.','Average the signed x values.'),
       N('Lantern y?',y,'units','Halve the sum of the two heights.','The first height is negative.'),midReason(i));
   },
   advanced(i){
     const x=i+2,y=1+i%5;
     return problem(`A lantern at (−${x}, ${y}) bisects a straight route. One endpoint is (2, −3).`,
       N('Find the missing x.',-2*x-2,'units','Twice the midpoint coordinate equals the sum of the endpoints.','Double the lantern x, then subtract the known x.'),
       N('Find the missing y.',2*y+3,'units','Subtracting negative three adds three to twice the lantern height.','Check the signed height.'),midReason(i));
   },
   paint({intro,k,u,m}){
     const x=intro?2+k+u:m.x,y=intro?2:m.y,p=(a,b)=>[368+46*a,224-46*b],a=p(-4,-2),b=p(x,y);
     return grid(92,40,13,8,46)+arrow([92,224],[718,224],steel)+arrow([368,408],[368,29],steel)+
       seg(a,b,ice,5,'10 6')+pin(a)+pin(b)+text(150,368,'A')+text(b[0]+25,b[1]-28,'B')+
       text(710,260,'x')+text(331,60,'y')+(!intro?pin(p((x-4)/2,(y-2)/2),gold,13):'');
   }
 });
 function ravineCase(i,audit){
   const k=2+i,[a,b,c]=triples[i%3],known=b*k,offset=audit?i%3-1:i%2;
   return problem(`A ravine crosses a baseline at 90°. The baseline is ${a*k} m and the diagonal is ${c*k} m. A second survey uses a similar right triangle with baseline ${a} m and width ${b} m. Its recorded length multiplier is ${k+offset}. Treat records as exact.${audit?' A supervisor asks for the signed correction to the recorded width.':''}`,
     N('Infer the width from the diagonal.',known,'m','Subtract the baseline square from the diagonal square and take the positive root.','Locate the right angle.'),
     audit?N('What correction must be added to the recorded width?',-b*offset,'m','Subtract the recorded width from the independently verified width.','Write the recorded result first, using its stated multiplier.'):
     N('What width does the second survey actually report?',b*(k+offset),'m','Multiply the small width by the recorded length factor.','Use the multiplier as written before auditing it.'),
     Q(i,'What should be recorded?',offset?'The recorded multiplier conflicts with the baselines.':'The two constructions agree.',
       offset?'The two constructions agree.':'The multiplier conflicts with the baselines.','Take the mean without checking.',
       'The baseline ratio is '+k+'. A valid similarity uses that same ratio for the width.','Test the multiplier against a side measured twice.'));
 }
 lesson(54,{
   title:'Across the ravine',goal:'Audit a hidden width using similar triangles and an independent right-angle construction.',
   lines:'The ravine blocks a direct crossing.|A small triangle follows matching sightlines.|Another team measures the slant distance.|Do both constructions give one width?',
   prediction:Q(1,'Two right triangles share an acute angle. What follows?','Their corresponding sides are proportional.','They have equal lengths.','No angle is known.',
     'Two matching angles ensure similarity. The scale may differ.','Use both angles.'),
   reason:angleTest(0),
   controls:[slider('scale','Survey scale',['2','3','4']),control('slip','Copied multiplier',['Correct','One too large'])],
   trials:[trial('Compare the teams at scale 3.',{scale:1,slip:0}),trial('Introduce a copying error.',{scale:1,slip:1}),trial('Repair the record at scale 4.',{scale:2,slip:0})],
   experiment(v){
     const k=2+(v.scale||0),u=k+(v.slip||0);
     return obs({k,u},[['Reference','3 m base, 4 m width'],['Survey base',3*k+' m'],['Diagonal',5*k+' m'],['Copied multiplier',u],['Similar estimate',4*u+' m'],['Right-angle estimate',4*k+' m']],
       'Compare both records before accepting the width.','The baseline and width are perpendicular. The smaller model shares an acute angle with the survey triangle. The copied multiplier is an input record that may be wrong.');
   },
   guide:[N('At scale 3, what width follows from a base of 9 m and diagonal of 15 m?',12,'m','The difference of squares is 144 m².','Separate the diagonal from the legs.'),scaleCheck(1)],
   transfer:i=>ravineCase(i,false),advanced:i=>ravineCase(i,true),
   paint({intro,k,u,m}){
     const f=intro?2+k*.45+u*.45:m.k,a=75*f;
     const river=path('M232 '+(358-a)+' h420 v'+a+' h-420 Z',steel,4,'@glass')+
       seq(12).map(i=>fade(seg([248+(i*57)%336,368-a+(i*37)%(a-20)],[290+(i*57)%336,368-a+(i*37)%(a-20)],ice,3),.26)).join('');
     const tri=(x,y,h,c)=>poly([[x,y],[x-h*.75,y],[x,y-h]],'none',c,6)+path('M'+x+' '+(y-15)+' h-15 v15',c,3)+pin([x,y-h],c);
     return river+tri(540,358,a,ice)+tri(158,358,75,gold)+text(126,413,'3 m',gold)+text(427,413,intro?'Base':3*f+' m')+
       text(123,156,'Copy',gold)+text(123,202,intro?'?':'× '+m.u,gold)+
       text(721,162,'Slant')+text(721,211,intro?'?':5*f+' m');
   }
 });
 // 6 · The proof studio. Compass intersections and curved-world routes.
 const compassReason=i=>Q(i,'Why does the line through two equal-radius crossings bisect the segment?',
   'Each crossing is equally far from both ends.','Each circle must pass through the other center.','Every pair of circles has two crossings.',
   'The set of planar points equidistant from two fixed points is their perpendicular bisector. Two distinct points determine this line.','Compare both radii at each crossing.');
 function construct(i,review){
   const half=3+i,r=review?half+1:half+(i%3)-1;
   return problem(`A segment measures ${half*2} cm. Draw circles at its ends, ${review?'one of radius '+r+' cm and the other of radius '+(r+1)+' cm':'both of radius '+r+' cm'}. An apprentice joins their intersections to find the midpoint.`,
     N('How many distinct intersections exist?',review||r>half?2:r===half?1:0,'points','Two circles with center distance between the difference and sum of their radii meet twice. At external tangency they meet once.','Compare the center distance with the sum of the radii.'),
     Q(i,'Is the midpoint method valid as drawn?',!review&&r>half?'Yes':'No',!review&&r>half?'No':'Yes','Yes for every radius.',
       'The method needs two different crossings and equal radii.','Ask whether the crossings are equidistant from the ends.'),
     compassReason(i));
 }
 lesson(61,{
   title:'The lost midpoint',goal:'Construct and justify a perpendicular bisector, then test why an altered compass opening fails.',
   lines:'The old survey mark has vanished.|Place the compass at each endpoint.|Join the crossings with a straightedge.|What if the compass slips?',
   prediction:Q(0,'The endpoints are 8 cm apart. Two radii of 4 cm give how many crossings?','One','Two','None',
     'The circles touch halfway along the segment.','Compare the sum of their radii with the gap.'),
   reason:compassReason(1),
   controls:[slider('radius','First opening',['3 cm','4 cm','5 cm']),control('drift','Second opening',['Equal','1 cm larger'])],
   trials:[trial('Test equal 4 cm openings.',{radius:1,drift:0}),trial('Construct with equal 5 cm openings.',{radius:2,drift:0}),trial('Slip the second opening by 1 cm.',{radius:2,drift:1})],
   experiment(v){
     const r=3+(v.radius||0),s=r+(v.drift||0),n=r+s<8?0:r+s===8?1:2,x=(64+r*r-s*s)/16;
     return obs({r,s,n,x},[['Endpoints','0 and 8 cm'],['Openings',r+' and '+s+' cm'],['Intersections',n],['Crossing line meets base',n===2?x+' cm':'No unique line'],['Valid bisector',n===2&&r===s?'Yes':'No']],
       'Check whether the crossing line passes through 4 cm.','Two equal radii larger than half the segment give two intersections. Each is equally far from both endpoints. A line through unequal-radius crossings is still perpendicular but misses the midpoint.');
   },
   guide:[N('With 5 cm on each side, how far is the midpoint from the first end?',4,'cm','The midpoint halves the 8 cm segment.','The compass opening is not half the segment.'),compassReason(2)],
   transfer:i=>construct(i,false),advanced:i=>construct(i,true),
   // Preserve the unequal-radius-only generator for historical reviews.
   reviewCase:i=>construct(i%996,i%4===0),
   paint({intro,k,u,m}){
     const a=[264,226],b=[536,226],r=intro?170:m.r*34,s=intro?170:m.s*34;
     let art=seg(a,b,white)+pin(a,ice)+pin(b,gold);
     const sweep=(p,r,c,f)=>arc(p,r,0,Math.max(.01,f*359.99),c,4)+seg(p,at(p,r,f*359.99),c,3,'9 6');
     art+=sweep(a,r,ice,intro&&!k?u:1);
     if(!intro||k)art+=sweep(b,s,gold,intro&&k===1?u:1);
     if(!intro&&m.n){
       const x=a[0]+34*m.x,h=34*Math.sqrt(Math.max(0,m.r**2-m.x**2));
       if(h)art+=seg([x,48],[x,401],white,4,'8 8');
       art+=pin([x,226-h])+pin([x,226+h]);
     }
     return art+text(400,274,'8 cm')+(intro&&k>1?fade(arrow([768,98],[695,176],white),.3+.7*u):'');
   }
 });
 const proof=i=>Q(i,'What is enough to disprove a universal claim?','One case satisfying the hypothesis and violating the conclusion.','One example that follows it.','Ten typical drawings.',
   'A universal statement includes every allowed case. One valid exception contradicts it.','Look for an example inside the stated domain.');
 lesson(62,{
   title:'The forged blueprint',goal:'Build a counterexample and distinguish a claim from its converse.',
   lines:'The blueprint promises a unique shape.|These plans share a chosen measurement.|Try a pair that looks different.|What evidence would break the rule?',
   prediction:Q(1,'Two rectangular decks each cover 12 m². Are their perimeters necessarily equal?','No','Yes','Only square decks can cover 12 m².',
     'A 2 by 6 deck and a 3 by 4 deck have different boundary lengths.','List two factor pairs of twelve.'),
   reason:proof(2),
   controls:[control('rule','Keep fixed',['Area 12 m²','Perimeter 14 m']),slider('short','Short side',['3 m','2 m','1 m'])],
   trials:[trial('Keep 12 m² and choose 2 m.',{rule:0,short:1}),trial('Keep 14 m of boundary at the same width.',{rule:1,short:1}),trial('Try 1 m with the same boundary.',{rule:1,short:2})],
   experiment(v){
     const a=3-(v.short||0),b=v.rule?7-a:12/a;
     return obs({a,b,rule:v.rule||0},[['Reference','3 × 4 m, 12 m², 14 m around'],['New sides',a+' and '+b+' m'],['New area',a*b+' m²'],['New perimeter',2*(a+b)+' m']],
       'Try to refute both implications separately.','A converse swaps the condition and conclusion. Matching area can hide different boundaries. Matching a boundary can hide different areas. Rotated copies alone do not disprove either implication.');
   },
   guide:[N('How much boundary surrounds a 2 by 6 meter deck?',16,'m','Two copies of each side sum to sixteen.','Include the return edges.'),proof(0)],
   transfer(i){
     const n=i+2,swap=!!(i%2),a=swap?2*n:3*n;
     return problem(`Compare a ${n} × ${4*n} m rectangle with a ${2*n} × ${a} m rectangle. Test both implications linking area and boundary length.`,
       N('What is the second perimeter?',2*(2*n+a),'m','Double the sum of the second pair.','Length units belong on the boundary.'),
       Q(i,'Which claim does the pair refute?',swap?'Equal areas imply equal perimeters.':'Equal perimeters imply equal areas.',
         swap?'Equal perimeters imply equal areas.':'Equal areas imply equal perimeters.','Both claims at once.',
         'The first has area '+4*n*n+' m² and perimeter '+10*n+' m. The second has area '+2*n*a+' m².','Find the measurement that is equal first.'),proof(i));
   },
   advanced(i){
     const a=2+i,d=1+i%3,b=a+2*d,c=a+d;
     return problem(`A researcher tests the statement “Squares with equal area have equal perimeter” using a ${a} by ${b} rectangle and a ${c} by ${c} square. A reviewer objects. Side lengths are positive.`,
       N('By how many square units do their areas differ?',d*d,'square units','The rectangle has area (n − d)(n + d) = n² − d².','Compare each product.'),
       Q(i,'What is wrong with the attempted refutation?','One figure is not a square and the areas differ.','The perimeters differ.','The drawing needs a different orientation.',
          'Both the domain and the equal-area condition fail.','List every hypothesis.'),
       Q(i,'Which argument settles the original claim?','Equal positive square roots give equal side lengths.','Every rectangle is a square.','One matching pair proves the rule.',
          'Each square has positive side equal to the square root of its area. Multiplying by four gives its perimeter.','Use what a square requires of all four sides.'));
   },
   paint({intro,k,u,m}){
     const a=intro?3-(k===2?u:k>2?1:0):m.a,b=intro?12/a:m.b,s=36;
     const plan=(x,y,w,h,c)=>rect(x,y,w*s,h*s,'@glass',c,5)+(!intro?grid(x,y,w,h,s):'');
     return plan(328,61,4,3,ice)+plan(400-b*s/2,324-a*s/2,b,a,gold)+
       (intro?disc([400-b*s/2+b*s*u,324-a*s/2],9):'')+text(400,42,intro?'Reference':m.rule?'Equal perimeter':'Equal area',ice,27)+text(400,425,intro?'Candidate':b+' × '+a+' m',gold);
   }
 });
 // Orthographic projection of a northern sphere. Longitude zero faces the
 // camera. All plotted routes are minor great-circle arcs on the near side.
 function globe(spread,progress,proofView){
   const pitch=deg(25),r=175,c=[400,226];
   function xy(lon,lat){
     const x=deg(lon),y=deg(lat),z=Math.cos(y)*Math.cos(x);
     return [400+r*Math.cos(y)*Math.sin(x),226-r*(Math.cos(pitch)*Math.sin(y)-Math.sin(pitch)*z)];
   }
   const L=-spread/2,R=spread/2;
   const curve=(a,b,n=30)=>seq(n+1).map(i=>xy(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)));
   const draw=(p,color,width)=>path('M'+p.map(pt).join(' L'),color,width);
   let art=disc(c,r+10,'#082338',steel,2)+disc(c,r,'@glass',ice,3);
   for(const lon of seq(9).map(i=>-80+i*20))art+=fade(draw(curve([lon,0],[lon,90]),steel,2),.76);
   for(const lat of [0,20,40,60,80])art+=draw(curve([-90,lat],[90,lat],60),lat?steel:ice,lat?2:3);
   const a=xy(L,0),b=xy(R,0),pole=xy(0,90);
   const rim=curve([L,0],[R,0]),west=curve([L,0],[L,90]),east=curve([R,0],[R,90]);
   if(progress>=1)art+=fade(poly([...rim,...east,...west.slice().reverse()],'@copper','none'),.42);
   art+=draw(rim,gold,6)+draw(curve([L,0],[L,90*progress]),ice,6)+draw(curve([R,0],[R,90*progress]),ice,6);
   art+=pin(a,gold,7)+pin(b,gold,7)+pin(pole,white,8)+text(400,50,'N',white,28);
   if(proofView)art+=text(106,313,'90°',ice)+text(690,313,'90°',ice)+
     seg([146,302],a,ice,2,'6 8')+seg([654,302],b,ice,2,'6 8');
   return art+text(400,435,spread+'° apart',gold,28);
 }
 const planeLimit=i=>Q(i,'Why does a flat angle-sum proof fail here?',
   'The proof uses a Euclidean parallel through a vertex.','The degrees must be relabeled as meters.','Traveling faster changes the angles.',
   'Distinct great circles intersect. A proof requiring a parallel great circle cannot be transplanted onto the sphere.','Try to draw an entire great circle that misses the equator.');
 const angles=[30,60,90,120,150];
 function sphericalProblem(i,expert){
   const a=20+i%140;
   const obs=expert?`A spherical triangle has two right angles and angle sum ${180+a}°. Its sides are minor great-circle arcs.`:
     `On a sphere, two meridians ${a}° apart meet at the North Pole. The shorter equatorial arc closes the triangle. Both equator corners measure 90°.`;
   const items=[expert?N('Recover the third angle.',a,'°','Remove both right angles from the total.','The two known angles add to 180°.'):
       N('Find the sum of the three interior angles.',180+a,'°','The two right angles are joined by the meridian angle at the pole.','The longitude separation gives the polar angle.'),
     Q(i,'Can a Euclidean triangle have this sum?','No','Yes','Only if it is enormous.',
       'The sum exceeds the planar 180° even though all three paths are straightest paths on the sphere.','Compare the sum with a half turn.')];
   if(expert)items.push(Q(i+1,'Which change could make a map drawing look planar without changing the surface angles?',
     'A flat projection that distorts directions','Repainting the same arcs','Changing the traveler’s speed',
     'Projected angles need not equal surface angles. Measure at the vertices on the sphere.','Separate a map from the surface it represents.'));
   if(expert){
     const radius=10+Math.floor(i/140);
     items.push(N(`Use the spherical excess rule. For radius ${radius} km, area equals radius squared times the excess in radians. Give area divided by π, rounded to two decimals.`,
       num(a*radius**2/180),'km² per π','Convert '+a+'° to '+a+'/180 times π radians and multiply by the squared radius.','The excess is the total above 180°.'));
   }
   return problem(obs,...items);
 }
 lesson(63,{
   title:'The pole road',goal:'Compare angle sums in a plane and on a sphere using local angle measurements.',
   lines:'Travel north from the equator twice.|The routes meet at the pole.|Close the triangle along the equator.|Will its angles make a half turn?',
   prediction:Q(0,'Two meridians meet the equator at right angles. With a positive polar angle, is the total above 180°?','Yes','No','Only on a large planet.',
     'The two right angles already sum to 180°.','Add the third angle to two right angles.'),
   reason:Q(1,'Which paths form the sides of this spherical triangle?','Minor arcs of great circles','Three straight chords through the interior','Any three curved paths',
     'Great circles are surface paths in planes through the sphere center.','Keep each route on the surface.'),
   controls:[slider('angle','Angle at the top',angles.map(x=>x+'°')),control('world','Surface',['Flat isosceles triangle','Spherical triangle'])],
   trials:[trial('Set a 90° apex in the plane.',{angle:2,world:0}),trial('Keep that angle on the sphere.',{angle:2,world:1}),trial('Narrow the polar angle to 30°.',{angle:0,world:1})],
   experiment(v){
     const a=angles[v.angle||0],sphere=v.world===1,b=sphere?90:(180-a)/2;
     return obs({a,sphere},[['Apex',a+'°'],['Each base angle',b+'°'],['Angle sum',(a+2*b)+'°'],['Excess over 180°',(a+2*b-180)+'°']],
       'Keep the apex fixed as the surface changes.','On the sphere the base is a short equator arc. Both meridians meet it at 90°. The angle at the pole equals their longitude separation. Angles refer to the local surface, not the projected picture.');
   },
   guide:[N('On the sphere with meridians 90° apart, what is the total?',270,'°','Three right angles make 270°.','Two angles are at the equator.'),planeLimit(0)],
   transfer:i=>sphericalProblem(i,false),advanced:i=>sphericalProblem(i,true),
   paint({intro,k,u,m}){
     if(intro)return globe(90,Math.min(1,(k+u)/3),false)+(k===3?fade(disc([400,67],14+28*u,'none',gold,3),1-u):'');
     if(m.sphere)return globe(m.a,1,true);
     const h=Math.min(260,245/Math.tan(deg(m.a/2))),b=h*Math.tan(deg(m.a/2)),y=211-h/2;
     return poly([[400,y],[400-b,y+h],[400+b,y+h]])+arc([400,y],48,-90-m.a/2,-90+m.a/2)+
       text(400,y-21,m.a+'°',gold)+text(400,412,'Flat survey');
   }
 });
 function dispute(i,review){
   const west=12+i%50,east=14+i%101,gap=west+east,h=review?[30,60,90][i%3]:90,meet=h===90;
   const survey=`Two teams leave the equator at ${west}° west and ${east}° east. They travel ${h}° of arc due north on a sphere. A rectangular map draws the routes as parallel lines.`;
   if(review){
     const delta=[-5,0,10][(i+Math.floor(i/3))%3],reading=180+gap+delta;
     return problem(survey+` A log claims a closed triangle with angle sum ${reading}°, using only those legs and the shorter equator arc.`,
       N('How many more degrees must each team travel to the pole?',90-h,'°','Each meridian spans a quarter turn from equator to pole.','Both teams started at latitude zero.'),
       N('After completion, what is the correct sum minus the logged sum?',-delta,'°','The completed sum is 180° plus the longitude gap of '+gap+'°. Subtract the log in that order.','Count across zero longitude.'),
       Q(i,'As logged before any extension, is this a valid record?',!meet?'No, the routes have yet to meet.':delta?'No, the angles were reported incorrectly.':'Yes, the routes meet and the sum checks out.',
         !meet?'Yes, a triangle is already closed.':delta?'Yes, all sums above 180° work.':'No, the angles must sum to 180°.',
         'No, meridians cannot meet.','The northbound legs close only at 90° of travel. The angle sum must agree as well.','Check closure before checking the sum.'),
       planeLimit(i));
   }
   return problem(survey+' A surveyor concludes that these routes cannot intersect on any surface.',
     N('What total arc length, in degrees, bounds the triangle formed by both routes and the shorter equator arc?',180+gap,'°','Add two 90° meridian arcs and the shorter equatorial arc.','The starts lie on opposite sides of zero longitude.'),
     N('By how many degrees does the surface triangle’s angle sum exceed a planar one?',gap,'°','The two right angles already supply the planar sum. The polar angle adds the longitude gap.','Trace both meridians to the pole.'),
     Q(i,'Which evidence refutes the universal conclusion?','The meridians meet at the North Pole.','Both routes have equal length.','The map uses straight lines.',
       'One pair of lines satisfying the right-angle condition and meeting on the sphere is a counterexample.','Find the point both surface routes reach.'),planeLimit(i));
 }
 lesson(64,{
   title:'The parallel roads dispute',goal:'Test a planar proof against a curved-world counterexample and identify the assumption to revise.',
   lines:'Two roads leave the equator squarely.|On paper they should stay apart.|Follow each one on the globe.|Which step in the proof fails?',
   prediction:Q(0,'In a plane, two distinct lines perpendicular to one line are what?','Parallel','Always intersecting','The very same line',
     'In Euclidean geometry each makes the same right angle with the baseline.','Compare the two directions.'),
   reason:Q(2,'What must you verify before applying that result to a globe?','Whether the paths obey planar assumptions','Only the travel speed','The ink thickness',
     'Local right angles do not make a curved surface a Euclidean plane.','Test whether two meridians ever meet.'),
   controls:[control('world','Construction',['Flat chart','Great circles']),slider('angle','Longitude gap',angles.map(x=>x+'°')),slider('north','Travel north',['30° of arc','60° of arc','90° of arc'])],
   trials:[trial('On the flat chart, travel the full 90° with gap 90°.',{world:0,angle:2,north:2}),trial('Trace the same headings on the sphere.',{world:1,angle:2,north:2}),trial('Change the gap to 60°.',{world:1,angle:1,north:2})],
   experiment(v){
     const a=angles[v.angle||0],sphere=v.world===1,h=30*(1+(v.north||0)),meet=sphere&&h===90;
     return obs({a,sphere,h},[['Construction',sphere?'Meridians':'Parallel lines on chart'],['Initial turns','Two right angles'],['Gap at equator',a+'°'],['Travel',h+'° of arc on chart scale'],['Tips meet',meet?'Yes':'No'],['Closed triangle sum',meet?(180+a)+'°':'No closed triangle']],
       'Compare the full trips and identify where the flat argument breaks.','The flat chart uses longitude and latitude as perpendicular axes. It draws meridians as parallel lines even though their physical separation shrinks toward the pole. On a sphere every pair of distinct complete great circles intersects.');
   },
   guide:[Q(1,'Two routes meet at the pole. Which claim must be restricted?','Perpendiculars to one line stay parallel on every surface.','The equator is a great circle.','Meridians meet the equator at right angles.',
       'The meeting disproves the universal claim. The Euclidean result remains valid on a plane.','Identify the claim covering every surface.'),planeLimit(1)],
   transfer:i=>dispute(i,false),advanced:i=>dispute(i,true),
   paint({intro,k,u,m}){
     if(intro&&k>=2)return globe(60,(k-2+u)*.44,false);
     if(!intro&&m.sphere)return globe(m.a,m.h/90,true);
     const x=intro?120:1.65*m.a,h=intro?90+80*(k+u):m.h*3;
     return grid(85,55,14,7,45)+seg([85,325],[715,325],gold,6)+[-1,1].map(s=>{
       const a=400+s*x;
       return arrow([a,325],[a,325-h],ice,7)+path(`M${a} 297 h${-s*28} v28`,gold,4)+pin([a,325],gold);
     }).join('')+text(400,418,intro?'Flat chart':m.a+'° of longitude');
   }
 });
})(typeof window==='undefined'?globalThis:window);
