/* Trigonometry · U01-P05. Angles for drawing are in degrees. Every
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
 const rad=t=>t*Math.PI/180,sin=t=>Math.sin(rad(t)),cos=t=>Math.cos(rad(t));
 const turn=t=>((t%360)+360)%360;
 const round=x=>Number(x.toFixed(3));
 const fmt=x=>String(round(x)).replace('-','−');
 const de=x=>fmt(x)+'°';
 const point=(x,y,r,t)=>[x+r*cos(t),y-r*sin(t)];
 const T='#80f5df',A='#ffc572',V='#c7a6ff',B='#9bbbdf',W='#f4f8ff',D='#40678a',K='#0a162e';
 const escape=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const xy=p=>p.map(round).join(' ');
 const path=(d,color=T,width=4,fill='none',dash='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const seg=(a,b,c,d,e)=>path('M'+xy(a)+'L'+xy(b),c,d,'none',e);
 const disk=([x,y],r,fill='none',s=D,k=2)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+round(r)+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const pin=(p,c=T)=>disk(p,12,'none',c,1)+disk(p,7,c,K)+disk([p[0]-2,p[1]-2],2,W,'none');
 const diamond=([x,y],c=A)=>path('M'+xy([x-10,y])+'l10 -10 10 10 -10 10Z',K,1,c);
 const label=(x,y,s,c=W,sz=26)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+sz+'" font-weight="650">'+escape(s)+'</text>';
 const curve=(f,n,c,d=4,dash='')=>path('M'+xy(f(0))+repeat(n,i=>'L'+xy(f((i+1)/n))),c,d,'none',dash);
 const arc=(o,r,start,angle,color,width=5)=>curve(s=>point(...o,r,start+angle*s),Math.max(3,Math.ceil(Math.abs(angle)/5)),color,width);
 const info=(x,items)=>items.map(([key,value],i)=>label(x,108+i*119,key,B,23)+label(x,152+i*119,value,i?A:T,31)).join('');
 const device=(title,graphic,reading,rows)=>({title,graphic,reading,rows});
 // Paired pins and diamonds retain the distinction even in monochrome.
 function wheel(a,p,opts={}){
   const {from=0,proj=false,echo=false,scale=1,mark=null}=opts;
   const o=[204,178],r=102*scale,d=from+a*p,u=point(...o,r,d),v=point(...o,r,from);
   const axes=seg([78,178],[330,178],D,2)+seg([204,59],[204,297],D,2);
   return disk(o,118,'#0b203d',D,4)+disk(o,r,'none',B,2)+axes+
    repeat(24,i=>seg(point(...o,109,i*15),point(...o,i%6?114:118,i*15),i%6?D:W,2))+
    (echo?seg(o,v,A,4,'7 6')+diamond(v):'')+
    (proj?seg([o[0],u[1]],u,V,3,'6 5')+seg(u,[u[0],o[1]],A,4)+seg(o,[u[0],o[1]],T,5):'')+
    (mark===null?'':seg(o,point(...o,r,mark),V,3,'6 6')+diamond(point(...o,r,mark),V))+
    arc(o,r-11,from,a*p,A,4)+seg(o,u,W,4)+pin(o,B)+pin(u,T);
 }
 function triangle(run,rise,p,focus=0,shadow=false,zoom=1){
   const k=zoom*Math.min(304/run,177/rise),x=59,y=265,X=x+run*k,Y=y-rise*k;
   const o=[x,y],u=[X,y],v=[X,Y];
   const back=shadow?path('M0 211L90 155 144 178 277 93 413 199 503 165 640 213V297H0Z','none',0,'#183253')+
     disk([73,110],33,'#885147','none')+disk([73,110],24,A,W,2)+
     seg([17,y],[415,y],B,5)+seg([X,Y],[X,y],D,18)+
     repeat(5,i=>seg([X-11,Y+i*rise*k/5],[X+11,Y+i*rise*k/5],B,3)):'';
   const ang=Math.atan2(rise,run)*180/Math.PI;
   return back+path('M'+xy(o)+'L'+xy(u)+'L'+xy(v)+'Z',D,3,'#122a49')+
     seg(o,u,T,6)+seg(u,v,A,6)+seg(v,o,W,4)+path('M'+xy([X-17,y])+'v-17h17',B,2)+
     (focus?arc(v,33,-90,-90+ang,V):arc(o,39,0,ang,V))+
     pin(o)+diamond(v)+pin([x+p*run*k,y-p*rise*k],V);
 }
 const frame=[[0,0],[1,0],[1,1],[2,2]];
 function install(code,title,goal,cues,predict,reason,u,v,note,task,visual,guide,transfer,advanced,sequence=frame){
   const id='U01-P05-C0'+String(code)[0]+'-'+(code%10===4?'CAP':'T0'+code%10);
   const controls=[u,v],lines=cues.split('|');
   const pairs=vals=>controls.map(c=>Number.isInteger(vals?.[c.id])&&c.options[vals[c.id]]!==undefined?vals[c.id]:0);
   const trials=sequence.slice(1).map(([a,b])=>({values:{[u.id]:a,[v.id]:b},label:u.label+' · '+u.options[a]+' / '+v.label+' · '+v.options[b]}));
   const base='g'+code;
   const panel='<defs><radialGradient id="'+base+'" cx="22%" cy="21%" r="92%"><stop stop-color="#254363"/><stop offset=".65" stop-color="#0e213d"/><stop offset="1" stop-color="#050e24"/></radialGradient></defs>'+
     path('M0 0H640V360H0Z',K,1,'url(#'+base+')')+
     '<g opacity=".44">'+repeat(29,i=>disk([5+(193*i)%624,60+(137*i)%231],i%5===0?2:1,B,'none'))+'</g>'+
     seg([23,53],[617,53],D,2)+seg([23,303],[617,303],D,2);
   const index=i=>Number.isSafeInteger(i)&&i>=0?i%180:0;
   bank[id]={id,city:id,title,goal,subject:'Trigonometry',lines,controls,trials,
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

 // Sight lines
 install(11,'Signal sweep','Separate a signed rotation from the direction it leaves behind.',
  'A signal points along the horizon.|Now turn the scanner counterclockwise.|Reverse the direction of the sweep.|Where will the beam finish pointing?',
  ['Turn clockwise a quarter turn from east. Where is the beam?','South','North','West','With north up, a clockwise quarter turn points downward.','Imagine a clock hand moving from three to six.'],
  ['Which adjustment preserves direction?','Add a complete turn.','Reverse the sign of any angle.','Add a half turn.','A full turn restores the original ray.','Follow the tip around once.'],
  ctrl('start','Start from east',0,45,120),ctrl('spin','Signed turn (°)',90,-90,300),
  'East is zero and north is a positive quarter turn. Counterclockwise is positive. For a direction, add or remove full turns until the result lies from zero to just below 360 degrees.',
  'Compare clockwise and counterclockwise quarter turns. Test a direction that crosses zero.',
  (a,b,p)=>{
    const s=[0,45,120][a],d=[90,-90,300][b];
    return device('Sweep from east',wheel(d,p,{from:s,echo:true})+info(490,[['Start',de(s)],['Sweep',de(d)]]),
      'Direction '+de(turn(s+d)),[['Start',de(s)],['Sweep',de(d)],['Unwrapped end',de(s+d)],['Direction',de(turn(s+d))]]);
  },
  [N('Start at 45° and turn 90° clockwise. Give the direction from 0° up to but excluding 360°.',315,'°','Subtract 90°, then add a full turn.','Clockwise decreases the angle.'),
   Q(1,'Why can the direction be positive after a clockwise turn?','The two readings can differ by 360°.','Clockwise always adds angle.','A half turn restores direction.','Direction ignores completed revolutions.','Compare the same ray in two turns.')],
  i=>{
    const a=14+i,b=94-(i%7)*3;
    return work('A dish starts at '+a+'° and rotates clockwise by '+b+'°. Measure positive angles counterclockwise from east.',
      N('Signed end angle before wrapping?',a-b,'°','Subtract the clockwise amount.','Keep the sign.'),
      N('Direction from 0° inclusive to 360° exclusive?',turn(a-b),'°','A negative endpoint gains one full turn here.','Keep the same ray.'),
      Q(i,'Which log would reveal extra turns?','Continuous signed sweep','Final direction only','Compass quadrant alone','Final direction discards revolutions.','A stationary ray and one full turn share an endpoint.'));
  },
  i=>{
    const a=200+i%140,d=23+i%119;
    return work('A tracker points at '+a+'° then at '+turn(a+d)+'°. Positive is counterclockwise. Both readings are directions only.',
      N('Smallest positive counterclockwise turn?',d,'°','Add one full turn to a negative difference.','Crossing zero is allowed.'),
      N('Smallest clockwise travel, as a positive distance?',360-d,'°','The two arcs make a full turn.','Take the other arc.'),
      Q(i,'Can the endpoint log prove which path was used?','No, either arc reaches the target.','Yes, a lower number always means clockwise.','Yes, only shorter arcs can occur.','Travel direction needs an intermediate record or a physical constraint.','Consider the longer path.'));
  });

 const triples=[[3,4,5],[5,12,13],[8,15,17]];
 install(12,'The survey brace','Identify the opposite and adjacent legs from either acute corner.',
  'Follow the slope of the brace.|A square marks the right angle.|Move to the other viewing corner.|Which side still faces the square?',
  ['Which side faces the right angle?','Hypotenuse','Shorter leg','Both legs','The longest side lies across from the right angle.','Follow the side that misses the square.'],
  ['Change from one acute corner to the other. Which labels swap?','Opposite and adjacent legs','Hypotenuse and adjacent leg','All side lengths','Each leg meets one acute corner and misses the other.','Choose a viewpoint first.'],
  ctrl('shape','Legs in metres','4 and 3','12 and 5','15 and 8'),ctrl('corner','Viewing corner','Left','Top','Left, double size'),
  'The adjacent leg meets the viewing angle. The opposite one does not. The hypotenuse lies across from the right angle. Drawings fit the display, so use the reported lengths.',
  'Change the violet angle marker. Then scale the brace without changing its angles.',
  (a,b,p)=>{
    const [v,h,l]=triples[a].map(x=>x*(b===2?2:1)),o=b===1?h:v,d=b===1?v:h;
    return device('Which leg faces the angle?',triangle(h,v,p,b===1)+info(507,[['Across',o+' m'],['Adjacent',d+' m']]),
      'Hypotenuse '+l+' m',[['Opposite leg',o+' m'],['Adjacent leg',d+' m'],['Hypotenuse',l+' m'],['View',b===1?'Top':'Left']]);
  },
  [N('A right brace has legs 5 m and 12 m. How long is the slope?',13,'m','The square of the slope is 25 + 144.','Take a positive square root.'),
   Q(2,'Viewed from the top of that brace, which leg is opposite if the vertical leg is 5 m?','The 12 m leg','The 5 m leg','The 13 m side','The horizontal leg misses the top corner.','Trace the two sides meeting at the top.')],
  i=>{
    const k=2+i;
    return work('A right triangle has a horizontal leg of '+4*k+' cm and a vertical leg of '+3*k+' cm. View it from the top of the vertical leg.',
      N('Length of the opposite leg?',4*k,'cm','Only the horizontal leg misses the viewing angle.','Locate the top first.'),
      N('Length of the hypotenuse?',5*k,'cm','Use the sum of the two leg squares.','Recognize a scaled three, four, five triangle.'),
      Q(i,'Which length stays the hypotenuse at either acute corner?','The side opposite the right angle','The vertical leg','The horizontal leg','Changing viewpoint preserves the right angle.','Look for the side opposite the square.'));
  },
  i=>{
    const k=2+i;
    return work('A right triangle has a '+13*k+' mm slope and a '+5*k+' mm vertical leg. Both acute viewing angles will be used.',
      N('Horizontal leg?',12*k,'mm','Subtract the vertical square from the slope square.','Take a positive root.'),
      Q(i,'Which angle has the larger sine?','The top angle','The base angle','They match','The larger opposite leg gives a larger ratio to the same slope.','Compare opposite lengths.'),
      N('Sum of the two acute angles?',90,'°','Subtract the right angle from a straight angle.','All three interior angles sum to 180°.'));
  });

 install(13,'Three projections','Choose a ratio from the known sides and the side you want.',
  'A survey beam climbs above level.|Compare its rise with its length.|Now compare the horizontal reach.|Which ratio measures the slope?',
  ['A beam rises three metres over a four metre run. What is its tangent?','3/4','3/5','4/3','Tangent compares rise with horizontal run.','Which side touches the ground?'],
  ['Why does doubling all lengths preserve the ratios?','The factors cancel.','Each angle doubles.','The slope stays one metre long.','Both the numerator and denominator double.','Compare 3/4 with 6/8.'],
  ctrl('size','Scale',1,2,3),ctrl('read','Read ratio','Sine','Cosine','Tangent'),
  'From the lower left angle, sine is rise over slope length. Cosine is run over slope length. Tangent is rise over run. The scale changes the lengths together.',
  'Compare ratios for two sizes. Switch from slope length to horizontal run in the denominator.',
  (a,b,p)=>{
    const k=a+1,u=[3,4,3][b]*k,v=[5,5,4][b]*k,r=['Sine','Cosine','Tangent'][b];
    return device(r+' from the base',triangle(4,3,p,0,false,0.4+0.2*k)+info(507,[['Ratio',u+' / '+v],['Scale',k+'×']]),
      r+' = '+fmt(u/v),[['Rise',3*k],['Run',4*k],['Slope length',5*k],['Selected',r+' = '+u+'/'+v]]);
  },
  [N('A 10 m beam rises 6 m. What is the sine of its elevation?',.6,'ratio','Divide rise by beam length.','Use the hypotenuse.'),
   Q(0,'Which ratio converts beam length to horizontal run?','Cosine','Tangent','Sine','Cosine links adjacent leg to hypotenuse.','Start with the leg you need.')],
  i=>{
    const k=2+i;
    return work('A beam of length '+5*k+' m has elevation with sine 0.6 and cosine 0.8.',
      N('Vertical rise?',3*k,'m','Use length times sine.','Rise is opposite the elevation.'),
      N('Horizontal run?',4*k,'m','Use length times cosine.','Which leg is adjacent?'),
      Q(i,'Which quotient gives tangent?','Sine divided by cosine','Cosine divided by sine','Sine plus cosine','The two hypotenuse denominators cancel.','Write both ratios as fractions.'));
  },
  i=>{
    const k=3+i;
    return work('A light climbs '+5*k+' m. The tangent of its elevation is 5/12.',
      N('Horizontal reach?',12*k,'m','Multiply the rise by twelve fifths.','Tangent is rise over reach.'),
      N('Path length?',13*k,'m','Combine perpendicular components using squares.','Identify a scaled right triangle.'),
      Q(i,'What is the tangent measured from the vertical instead?','12/5','5/13','5/12','The opposite and adjacent legs exchange roles.','Use the complementary angle.'));
  });

 install(14,'The shadow tower','Use a horizontal shadow and a known elevation to infer vertical height.',
  'A tower casts a long shadow.|Hold its base on level ground.|The light now climbs much higher.|Can the shadow reveal the height?',
  ['The Sun rises higher over a fixed vertical pole. What happens to its shadow on level ground?','It shortens.','It lengthens.','It stays fixed.','A greater tangent needs less horizontal run for the same height.','Imagine light nearly overhead.'],
  ['Which pair fixes the height?','Shadow length and solar elevation','Shadow alone','Solar elevation alone','Elevation sets a ratio. A measured length supplies the scale.','Many poles can share an angle.'],
  ctrl('pole','Tower (m)',3,6,9),ctrl('sun','Tangent of elevation',0.5,1,1.5),
  'Parallel light rays meet a level surface. The tower is vertical. Height equals horizontal shadow length times tangent of elevation. The view rescales to fit the triangle.',
  'Hold the tower fixed as the angle changes. Recover the original height from each new shadow.',
  (a,b,p)=>{
    const h=3*(a+1),t=(b+1)/2,l=h/t;
    return device('Level ground  ·  Vertical tower',triangle(l,h,p,0,true)+info(510,[['Shadow',l+' m'],['Tangent',t]]),
      'Tower '+h+' m',[['Tower',h+' m'],['Shadow',l+' m'],['Tangent',t],['Elevation',de(Math.atan(t)*180/Math.PI)]]);
  },
  [N('A horizontal shadow is 6 m at tangent 1.5. How tall is the mast?',9,'m','Multiply run by rise per unit of run.','Sketch a vertical leg.'),
   Q(1,'Which change breaks this calculation?','Ground tilts along the shadow.','The pole casts a longer shadow later.','The pole is painted.','A tilted shadow no longer measures horizontal run.','Check the right angle.')],
  i=>{
    const k=4+i,h=i%3+2;
    return work('A vertical mast casts a '+4*k+' m shadow on level ground. The tangent of solar elevation is '+h+'/4.',
      N('Mast height?',k*h,'m','Multiply horizontal run by tangent.','Divide the shadow into four equal lengths.'),
      N('Shadow at a later elevation with tangent 2?',k*h/2,'m','Divide the fixed height by the new tangent.','This time the run is unknown.'),
      Q(i,'What must stay fixed in the second prediction?','Vertical height','Solar elevation','The first shadow length','The mast joins the two measurements.','Which object stayed in place?'));
  },
  i=>{
    const k=3+i,n=2+i%4;
    return work('On level ground a vertical '+n+' m calibration rod casts a '+(n+1)+' m shadow. At the same moment a vertical tower casts a '+(n+1)*k+' m shadow. A second reading later shows the tower shadow halved.',
      N('Tower height?',n*k,'m','The first shadows and heights have one common ratio.','Use the rod to infer the tangent.'),
      N('Factor by which the tangent changes?',2,'times','Height is fixed while horizontal run halves.','Compare the two height-to-shadow ratios.'),
      Q(i,'Why use the rod reading taken at the same moment?','It shares the tower’s first solar elevation.','Shadows never change.','The rod must equal the tower.','Changing solar elevation changes both ratios.','Identify what relates the two triangles.'));
  });


 // Circle
 install(21,'A radius around the rim','Measure rotation in lengths of radius and compare it with degrees.',
  'A flexible strip matches this radius.|Lay it along the curved rim.|Now change the size of both.|How much of a turn is covered?',
  ['An arc spans two radius lengths. What angle does it subtend?','Two radians','Two degrees','Two revolutions','Radians count arc length per radius.','Imagine wrapping the radius twice.'],
  ['Which angle is a half turn?','π radians','Two radians','A quarter radian','A semicircle has length π times its radius.','Compare with a full circumference.'],
  ctrl('units','Arc in radii',1,2,'π'),ctrl('size','Radius (cm)',2,3,4),
  'One radian subtends an arc as long as the radius. A complete circumference contains 2π radii. Displayed measurements use up to three decimal places.',
  'Hold the arc in radii fixed as you enlarge the wheel. Compare a half turn with two radians.',
  (a,b,p)=>{
    const x=[1,2,Math.PI][a],r=2+b;
    return device('Arc measured in radii',wheel(180*x/Math.PI,p,{scale:r/4,echo:true})+info(489,[['Radius',r+' cm'],['Arc',fmt(r*x)+' cm']]),
      fmt(x)+' rad   ·   '+de(x*180/Math.PI),[['Radius',r+' cm'],['Arc',fmt(x*r)+' cm'],['Angle',a===2?'π rad':x+' rad'],['Degrees',de(180*x/Math.PI)]]);
  },
  [N('An arc of 6 cm on a circle of radius 3 cm spans how many radians?',2,'rad','Divide arc by radius.','Use matching units.'),
   Q(2,'How many radians in a complete turn?','2π','π','360','Circumference divided by radius gives 2π.','Start from the half turn.')],
  i=>{
    const n=7+i;
    return work('A scanner rotates '+15*n+'° counterclockwise from east. Express the whole rotation in units of π/12 radians.',
      N('Number of these angular units?',n,'units','A half turn occupies twelve units, each fifteen degrees.','Split 180° into twelve.'),
      N('Number of complete turns finished?',Math.floor(n/24),'turns','Each full turn takes twenty-four units.','Ignore a partial last turn.'),
      Q(i,'Why is π involved?','A full circumference spans 2π radii.','A degree is one radius.','Angles depend on wheel size.','The two systems partition a turn differently.','Use circumference divided by radius.'));
  },
  i=>{
    const n=i+9;
    return work('A clockwise reel advances through '+n+' equal steps of π/12 radians each. Start east and use counterclockwise as positive.',
      N('Signed angular change in degrees?',-15*n,'°','Use fifteen degrees per step and keep the clockwise sign.','A half turn takes twelve steps.'),
      N('Equivalent direction from 0° inclusive to 360° exclusive?',turn(-15*n),'°','Add full turns until the angle lies in range.','One turn adds 360°.'),
      Q(i,'Which record preserves the travel history better?','Signed angle before wrapping','Final direction only','The radius','Wrapping removes whole turns.','Two reels can stop alike after different distances.'));
  });

 install(22,'Rim odometer','Relate distance along an arc to its radius and angle in radians.',
  'Two rollers sweep the same angle.|One carries a much wider rim.|Follow the distance along each edge.|Which roller covers more ground?',
  ['At equal angles, doubling radius does what to arc length?','Doubles it','Halves it','Leaves it unchanged','Each radian covers a longer arc.','Imagine enlarging the wheel.'],
  ['Why use radians in arc length equals radius times angle?','They count lengths of radius.','They measure time.','They equal degrees.','The product restores length units.','Divide arc length by radius.'],
  ctrl('radius','Radius (m)',2,4,6),ctrl('angle','Angle (rad)',1,2,3),
  'Arc length is radius times angle in radians. The straight segment between the endpoints is a chord. A roller advances by the arc length only if it rolls without slipping.',
  'Double radius and compare arc length. Then increase the angle and inspect the chord.',
  (a,b,p)=>{
    const r=2+2*a,t=b+1,d=t*180/Math.PI;
    return device('Arc and straight chord',wheel(d,p,{scale:r/6,echo:true})+seg([204+17*r,178],point(204,178,17*r,d*p),V,4,'6 6')+
      info(493,[['Radius',r+' m'],['Angle',t+' rad']]),'Arc '+r*t+' m  ·  Chord '+fmt(2*r*Math.sin(t/2))+' m',
      [['Radius',r+' m'],['Angle',t+' rad'],['Arc',r*t+' m'],['Chord',fmt(2*r*Math.sin(t/2))+' m']]);
  },
  [N('Radius 4 m, sweep 2 radians. Arc length?',8,'m','Multiply four metres per radian by two.','Use radians.'),
   Q(1,'What takes the shorter path for a half turn?','The straight chord','The arc','Both tie','A straight segment cuts across the circle.','Compare a diameter with a semicircle.')],
  i=>{
    const r=5+i,t=2+i%4;
    return work('A roller of radius '+r+' cm rotates through '+t+' radians on a straight track without slipping.',
      N('Travel along the track?',r*t,'cm','Multiply radius by angular travel.','One radian travels one radius.'),
      N('Rotation for a roller of twice the radius to travel equally far?',t/2,'rad','At fixed distance doubling radius halves the angle.','Keep the product fixed.'),
      Q(i,'What would break the distance prediction?','The roller slips.','The radius uses centimetres.','The angle exceeds a quarter turn.','Slip disconnects surface motion from forward travel.','Which assumption links rim and track?'));
  },
  i=>{
    const r=i+4,k=i%4+2;
    return work('An encoder sees '+r*k+' mm of rim travel in '+k+' radians. A second wheel on the same shaft has radius '+(r+3)+' mm.',
      N('First radius?',r,'mm','Divide distance by angle.','How far per radian?'),
      N('Extra rim travel on the second wheel over the same sweep?',3*k,'mm','Multiply the radius difference by the common angle.','Compare travel at each radius.'),
      Q(i,'Why do different radii give different rim speeds at the same angular speed?','Each radian spans a different length.','Each wheel takes a different time.','An arc always equals the chord.','The shaft turns equally but its radii differ.','Compare distances per radian.'));
  });

 const quadrant=d=>Math.floor(turn(d)/90)+1;
 const signs=d=>turn(d)<90?'Both positive':turn(d)<180?'Cosine negative only':turn(d)<270?'Both negative':'Sine negative only';
 install(23,'Quadrant mirrors','Predict signs by reading coordinates on the unit circle.',
  'Trace a point around the circle.|Its horizontal position crosses the center.|Watch when the vertical sign changes.|Which coordinates survive a reflection?',
  ['A point lies above and left of the center. Which coordinate is negative?','Horizontal only','Vertical only','Both','Left means negative horizontal displacement.','Identify the vertical axis.'],
  ['Which coordinate represents sine on the unit circle?','Vertical','Horizontal','Distance from center','A vertical projection measures height.','Read the point’s height.'],
  ctrl('quad','Quadrant','I','II','III','IV'),ctrl('ref','Reference angle (°)',30,45,60),
  'Cosine is the unit point’s horizontal coordinate. Sine is its vertical coordinate. Quadrants I to IV run counterclockwise from east. A reference angle measures distance to the nearest horizontal ray.',
  'Reflect across the vertical axis, then place the point below the horizontal axis. Compare coordinate signs.',
  (a,b,p)=>{
    const f=30+15*b,d=[f,180-f,180+f,360-f][a];
    return device('Unit circle   ·   '+de(d),wheel(d,p,{proj:true})+info(500,[['Cosine',fmt(cos(d))],['Sine',fmt(sin(d))]]),
      signs(d),[['Direction',de(d)],['Reference',de(f)],['Horizontal',fmt(cos(d))],['Vertical',fmt(sin(d))]]);
  },
  [N('Which quadrant contains 225°? Enter 1 through 4.',3,'quadrant','225° lies between west at 180° and south at 270°.','Find the nearest bounding quarter turns.'),
   Q(2,'What changes when reflecting across the vertical axis?','Cosine changes sign.','Sine changes sign.','Both change sign.','Height stays fixed while left and right exchange.','Reflect a point in quadrant one.')],
  i=>{
    const d=90*(i%4)+10+Math.floor(i/4);
    return work('A unit beacon stops at '+d+'° counterclockwise from east. The axes point right and up.',
      N('Quadrant number?',quadrant(d),'quadrant','Count quarter turns completed, then add one.','Place the point between axes.'),
      N('Reference angle to the nearer horizontal ray?',Math.min(d%180,180-d%180),'°','Measure the acute gap to east or west.','Compare nearby multiples of 180°.'),
      Q(i,'What are the signs of sine and cosine?',signs(d),signs(d+90),signs(d+180),'Read height for sine and horizontal position for cosine.','Check both axes.'));
  },
  i=>{
    const d=90*(i%4)+14+Math.floor(i/4),out=turn(180-d);
    return work('Reflect the unit point at '+d+'° across the vertical axis. Directions start at east and increase counterclockwise.',
      N('New direction from 0° inclusive to 360° exclusive?',out,'°','Reflect the angle about the north axis, then wrap.','Subtract the direction from 180°.'),
      N('New quadrant number?',quadrant(out),'quadrant','Left and right swap.','The height keeps its sign.'),
      Q(i,'What happens to the tangent?','It changes sign.','It stays unchanged.','It becomes undefined.','Only cosine changes sign in the quotient.','These points lie away from the axes.'));
  },[[0,0],[1,0],[1,1],[2,2]]);

 install(24,'The returning arm','Locate a rotating point after complete turns and a remainder.',
  'A tracking arm starts at east.|Follow it through a complete revolution.|Now continue beyond that first turn.|Which coordinates locate the tip?',
  ['From east, turn 450° counterclockwise. Which way is the tip?','North','West','South','One full turn leaves a positive quarter turn.','Remove 360°.'],
  ['For a radius of three, what gives the horizontal coordinate?','Three times cosine','Three times sine','Cosine divided by three','Scale the unit-circle x coordinate by the radius.','Use the horizontal projection.'],
  ctrl('sweep','Sweep (°)',360,450,630,-450),ctrl('size','Radius (m)',1,2,3),
  'The arm is centered at the origin. Each full turn repeats the coordinates. At angle θ the position is (r cos θ, r sin θ). A larger radius scales both projections.',
  'Remove full turns to predict the direction. Then enlarge the arm without turning it.',
  (a,b,p)=>{
    const d=[360,450,630,-450][a],r=b+1,x=round(r*cos(d)),y=round(r*sin(d));
    return device('Arm sweep   ·   '+de(d),wheel(d,p,{scale:r/3,proj:true})+info(493,[['Radius',r+' m'],['Remainder',de(turn(d))]]),
      'Tip  ('+fmt(x)+', '+fmt(y)+') m',[['Sweep',de(d)],['Radius',r+' m'],['Horizontal',x+' m'],['Vertical',y+' m']]);
  },
  [N('At radius 3 m after 630° from east, what is the vertical coordinate?',-3,'m','270° points downward.','Remove a complete turn.'),
   Q(1,'Which change always preserves both coordinates?','Add 720° at the same radius.','Double the radius.','Turn another 180°.','Two whole turns restore the point.','Return to the same ray and distance.')],
  i=>{
    const r=3+i,d=360*(1+i%6)+90*(i%4);
    return work('A tracking arm of radius '+r+' m rotates '+d+'° counterclockwise from east about the origin.',
      N('Final horizontal coordinate?',round(r*cos(d)),'m','Multiply the radius by cosine after removing full turns.','Which axis holds the tip?'),
      N('Final vertical coordinate?',round(r*sin(d)),'m','Multiply the radius by sine.','Up is positive.'),
      Q(i,'What can these coordinates alone reveal?','Final direction','Number of full turns','Rotation speed','Only the stopping point is fixed.','Try another complete turn.'));
  },
  i=>{
    const x=3*(i+1),y=4*(i+1),d=450+i%5*360;
    return work('A tip starts at ('+x+', '+y+') m. Turn it clockwise by '+d+'° about the origin.',
      N('Final horizontal coordinate?',y,'m','A clockwise quarter turn sends north to east.','Remove full turns first.'),
      N('Final vertical coordinate?',-x,'m','The east component turns south.','Rotate the axes one at a time.'),
      Q(i,'Which check must hold?','Sum of coordinate squares stays fixed.','Sum of coordinates stays fixed.','Both signs remain positive.','A rotation preserves distance from center.','Use the squared radius.'));
  });

 // Cycles. The marker and the trace use the same angle at the same instant.
 const wave=(a,t,h=0,m=0)=>x=>m+a*cos(360*(x-h)/t);
 function projector(a,t,h,m,p,day=false){
   const end=day?40:16,k=day?9:13,x=s=>196+408*s/end,y=v=>184-k*v;
   const clock=wave(a,t,h,m),now=end*p,angle=360*(now-h)/t;
   const pivot=[97,y(m)],v=point(...pivot,k*a,90+angle),trace=[x(now),y(clock(now))];
   return disk(pivot,k*a,'#122846',B)+seg(pivot,v,T,5)+pin(pivot,B)+
     repeat(9,i=>seg([x(i*end/8),73],[x(i*end/8),257],D,1,'3 6'))+
     seg([x(0),y(m)],[x(end),y(m)],A,3,'7 6')+
     curve(s=>[x(s*end),y(clock(s*end))],192,T)+
     seg(v,trace,W,2,'4 5')+pin(v,T)+diamond(trace)+
     repeat(5,i=>label(x(i*end/4),288,(i*end/4)+(day?'h':'s'),B,21))+
     label(94,288,day?'Day':'Phase',A,22);
 }
 const model=(a,t,h,m,day=false)=>[['Amplitude',a],['Midline',m],['Minimum',m-a],['Maximum',m+a],['Period',t+(day?' h':' s')],['Peak times',h+' and '+(h+t)+(day?' h':' s')]];
 install(31,'Oscillation height','Distinguish amplitude from the full range and the moving midline.',
  'The point climbs above the midline.|Stretch its path around the center.|Move the entire circle upward.|What changed about the vertical swing?',
  ['A signal swings between 3 and 11. What is its amplitude?','4','8','7','Amplitude is half the total vertical range.','Find the middle first.'],
  ['What does lifting every reading by two change?','Midline','Period','Amplitude','Equal shifts preserve differences.','Compare peak minus trough.'],
  ctrl('radius','Amplitude',1,2,3),ctrl('offset','Midline',0,1,3),
  'The wheel’s vertical projection traces a cosine. One full cycle lasts eight seconds. The dashed midline sits halfway between the extremes. The radius sets the distance to either extreme.',
  'Enlarge the circle. Then lift its center and check which differences survive.',
  (a,b,p)=>{
    const r=a+1,m=[0,1,3][b];
    return device('Vertical projection',projector(r,8,0,m,p),'Low '+fmt(m-r)+'   ·   High '+(m+r),model(r,8,0,m));
  },
  [N('A trace reaches 6 and falls to 0. Amplitude?',3,'units','Half the range is three.','Do not count both sides twice.'),
   Q(0,'Which change doubles amplitude?','Double radius at the same center.','Double period.','Raise the center.','Projection height scales with the radius.','Look at the wheel.')],
  i=>{
    const lo=i+1,a=3+i%9;
    return work('A sinusoidal monitor has minimum '+lo+' and maximum '+(lo+2*a)+'.',
      N('Midline?',lo+a,'units','Average the extremes.','Locate the center.'),
      N('Amplitude?',a,'units','Take half the difference.','Measure up from the center.'),
      Q(i,'Which preserves amplitude?','Subtract five from every reading.','Double all readings.','Halve all readings.','Translation keeps the span fixed.','Compare the endpoint difference.'));
  },
  i=>{
    const m=20+i,a=2+i%11;
    return work('A transducer with midline '+m+' and amplitude '+a+' is recalibrated. Multiply every reading by negative two, then add five.',
      N('New maximum?',5-2*(m-a),'units','The lowest input becomes the highest output.','Reverse the range first.'),
      N('New amplitude?',2*a,'units','The absolute gain doubles the distance to the midline.','An amplitude is nonnegative.'),
      Q(i,'What happens to the original peaks?','They become troughs.','They stay maxima.','They become the midline.','Negative gain reverses vertical order.','Compare two unequal inputs.'));
  });

 install(32,'The second crest','Recover a period from repeated cycles and convert it to frequency.',
  'Follow the point through one turn.|Mark where each new crest arrives.|Now let the wheel turn faster.|How many cycles fit this window?',
  ['A signal repeats every four seconds. Frequency?', '0.25 Hz','4 Hz','2 Hz','One cycle per four seconds gives one quarter per second.','Divide cycles by seconds.'],
  ['Which pair spans one full period of a simple sinusoid?','Consecutive peaks','A peak and the next trough','Any equal readings','Equal readings can occur with different slopes.','Check both height and direction.'],
  ctrl('period','Period (s)',8,4,2),ctrl('peak','Peak delay (s)',0,1,2),
  'Frequency in hertz equals complete cycles per second. For a simple cosine the period is the interval between adjacent peaks. A delay moves both peaks equally.',
  'Count complete cycles across sixteen seconds. Delay the signal and recheck the spacing.',
  (a,b,p)=>{
    const t=8/(2**a);
    return device('Cycle counter  ·  Delay '+b+' s',projector(3,t,b,0,p),'Period '+t+' s   ·   '+1/t+' Hz',
      [...model(3,t,b,0),['Frequency',1/t+' Hz'],['Turns in 16 s',16/t]]);
  },
  [N('A trace makes four turns in sixteen seconds. Period?',4,'s','Divide duration by complete cycles.','Time per cycle.'),
   Q(2,'What happens to frequency if period doubles?','It halves.','It doubles.','It stays fixed.','Frequency is the reciprocal of period.','Multiply the two quantities.')],
  i=>{
    const n=5+i,t=[2,4,5,8,10,16,20,25][i%8];
    return work('A rotating source completes '+n+' full cycles in '+t*n+' seconds at a fixed rate.',
      N('Period?',t,'s','Divide seconds by cycles.','One cycle takes a fraction of the window.'),
      N('Frequency?',1/t,'Hz','Divide cycles by time.','Take the reciprocal of the period.'),
      N('Elapsed time from the same start after one more complete cycle?',t*(n+1),'s','Advance by one period.','Use time per cycle.'),
      Q(i,'Which check tests a stable period?','Compare successive peak gaps.','Compare the highest value only.','Count points above zero.','A single average can hide changing gaps.','Inspect the individual cycles.'));
  },
  i=>{
    const n=5+i,t=2+i%6,start=i%11;
    return work('A pure sinusoid records '+n+' consecutive peaks. First time '+start+' s. Last time '+(start+(n-1)*t)+' s.',
      N('Period?',t,'s','Divide the elapsed time by the count of gaps.','Two peaks make one gap.'),
      N('When is the first trough after the last peak?',start+(n-.5)*t,'s','A trough follows half a period after a peak.','Advance from the last timestamp.'),
      Q(i,'Why subtract one from the peak count?','Both endpoints are counted.','The first peak is always false.','Period excludes all peaks.','Consecutive pairs share endpoints.','Draw three marks.'));
  },[[0,0],[1,0],[1,1],[2,1]]);

 install(33,'The delayed beacon','Separate horizontal phase shift from vertical offset and cycle length.',
  'The amber line marks the center.|Move the peak along the clock.|Now raise the average signal level.|Does the peak spacing change?',
  ['Delay every peak by two seconds. What stays fixed?','Peak spacing','All peak times','The first peak time','A common translation leaves time differences unchanged.','Subtract two shifted times.'],
  ['Which change lifts peaks and troughs equally?','Add a constant to the signal.','Delay the signal.','Increase the amplitude.','A vertical offset moves the center.','Track the midpoint.'],
  ctrl('delay','Delay (s)',0,2,4),ctrl('lift','Midline',0,1,2),
  'The model is midline plus three times cosine of 2π(t − delay)/8. Delay shifts the peak times. The vertical offset changes all readings equally. Delays one period apart trace the same wave.',
  'Move peaks along the clock, then lift the midline. Compare the same two successive peaks.',
  (a,b,p)=>device('Eight-second clock',projector(3,8,2*a,b,p),'Peaks at '+2*a+' s and '+(2*a+8)+' s  ·  Midline '+b,model(3,8,2*a,b)),
  [N('Consecutive peaks at 2 s and 10 s both shift right by 2 s. What is the new period?',8,'s','The new gap is twelve minus four.','Shift both endpoints.'),
   Q(1,'Which delay matches a two-second delay on an eight-second cycle?','Ten seconds','Six seconds','Four seconds','One full extra cycle changes no values.','Add one period.')],
  i=>{
    const h=i+1,t=5+i%13,d=1+i%4;
    return work('A beacon peaks at '+h+' s and next at '+(h+t)+' s. Delay the signal by '+d+' s and add three units to every value.',
      N('New time of the first listed peak?',h+d,'s','Add the delay to the timestamp.','Treat time separately.'),
      N('Period after both changes?',t,'s','Subtract consecutive times.','Equal delays cancel.'),
      Q(i,'What rises by three?','Midline','Amplitude','Frequency','Translation changes the mean level.','Compare the old and new ranges.'));
  },
  i=>{
    const t=11+i%5,k=2+Math.floor(i/10),d=1+i%10;
    return work('The model has a peak at its listed delay and then every '+t+' s. The delay is '+(k*t+d)+' s. Time extends both ways.',
      N('Equivalent delay from zero up to but excluding one period?',d,'s','Take the remainder after complete cycles.','Subtract multiples of the period.'),
      N('How many full periods were removed?',k,'periods','Use the original delay minus its remainder.','Divide the difference by the period.'),
      Q(i,'Can a perfect waveform reveal the original listed delay uniquely?','No, whole periods are invisible.','Yes, amplitude identifies it.','Yes, a peak must be unique.','Equivalent delays agree at every time.','Try a delay one cycle later.'));
  });

 install(34,'An artificial dawn','Fit a model from successive maxima and extremes, then forecast its next peak.',
  'This research dome controls its daylight.|Mark two consecutive bright moments.|A new schedule shifts both peaks.|When should the next peak arrive?',
  ['A dome peaks at hour 6 and again at hour 22, with no peak between. Next peak?', 'Hour 38','Hour 28','Hour 44','Add the observed sixteen-hour period.','Find the gap before predicting.'],
  ['Why require consecutive peaks?','Skipped peaks hide shorter periods.','Every peak has a different height.','Only the first peak counts.','A long gap can cover many cycles.','Try inserting another crest.'],
  ctrl('day','Cycle (h)',12,16,20),ctrl('noon','Peak hour',2,4,8),
  'This fictional lighting cycle follows a single cosine with midline six and amplitude four. Hours run continuously. The display describes an artificial dome with adjustable day length.',
  'Change the day length and the hour of first peak independently. Check the following peak.',
  (a,b,p)=>{
    const t=12+4*a,h=2**(b+1);
    return device('Dome light   ·   Hours',projector(4,t,h,6,p,true),'Peaks '+h+' h and '+(h+t)+' h  ·  Period '+t+' h',model(4,t,h,6,true));
  },
  [N('Peaks at hour 4 and 20 are consecutive. When does the next peak occur?',36,'h','Add sixteen to twenty.','Read continuous time.'),
   Q(2,'Which time marks the trough between those peaks?','Hour 12','Hour 8','Hour 16','A single sinusoid reaches minimum halfway between adjacent peaks.','Find the midpoint.')],
  i=>{
    const h=i+2,t=12+2*(i%7),a=2+i%5;
    return work('A dome follows one cosine. Consecutive peaks at '+h+' h and '+(h+t)+' h reach '+(7+2*a)+' units. Minimum light is 7 units.',
      N('Next peak after the second?',h+2*t,'h','Advance one more observed gap.','Use the peak times.'),
      N('Amplitude?',a,'units','Halve peak minus minimum.','The full range covers both halves.'),
      Q(i,'Where is the trough in time?','Halfway between consecutive peaks','At a peak','After exactly one full additional cycle from a peak','The minimum is half a turn from the maximum.','Use a circle.'));
  },
  i=>{
    const a=2+i%6,h=i+2,t=10+2*(i%8),delay=3+i%3;
    return work('One sinusoid peaks at '+h+' h with value '+(15+a)+'. The next trough at '+(h+t)+' h has value '+(15-a)+'. Delay the entire schedule by '+delay+' h.',
      N('Full period?',2*t,'h','Peak to following trough is half a period.','Double the elapsed time.'),
      N('Time of the peak immediately after the shifted trough?',h+2*t+delay,'h','Shift both records and advance another half cycle.','Do not double the delay.'),
      Q(i,'Which observation would reject this fixed model?','Later peak gaps keep shrinking.','The same trough repeats.','Only the date label changes.','A fixed period cannot keep shortening.','Check the timing assumption.'));
  });

 // Surveying
 install(41,'Two rays at one height','Distinguish a principal inverse from all solutions on a circle.',
  'Two beacons share a horizontal line.|A sensor reports their common height.|An inverse gives a starting angle.|Which ray does the instrument choose?',
  ['Sine equals one half. Which principal angle does arcsine return?','30°','150°','390°','Arcsine returns an angle between negative and positive ninety degrees.','Keep the right semicircle.'],
  ['Can two rays on one turn share a sine?','Yes, at the same height.','No, the height fixes the side.','Only if the rays coincide.','Reflect the ray in the vertical axis.','Look left and right.'],
  ctrl('acute','Reference (°)',30,45,60),ctrl('side','Source','Upper right','Upper left','Lower left'),
  'Arcsine takes a height from −1 to 1 and returns a principal angle from −90° through 90°. Reflect across the vertical axis for another ray. At either pole the two rays coincide.',
  'Keep a height while changing sides. Compare the reported source direction with the principal inverse.',
  (a,b,p)=>{
    const t=30+15*a,d=[t,180-t,180+t][b],principal=b===2?-t:t,y=178-102*sin(d);
    return device('Recover an angle',wheel(d,p,{mark:principal})+seg([92,y],[316,y],V,2,'6 5')+
      info(494,[['Direction',de(d)],['Arcsine',de(principal)]]),'Height '+fmt(sin(d)),
      [['Direction',de(d)],['Sine',fmt(sin(d))],['Principal',de(principal)],['Other direction',de(turn(180-principal))]]);
  },
  [N('A ray points at 150°. What is arcsin(sin 150°)?',30,'°','Choose the matching right semicircle height.','Reflect across the vertical axis.'),
   Q(1,'Which extra observation distinguishes the two rays?','Sign of cosine','Height alone','Radius alone','The rays differ in horizontal sign.','Look across the axis.')],
  i=>{
    const x=12+i%70,k=1+Math.floor(i/70);
    return work('An encoder reports '+(360*k+180-x)+'°. First remove whole turns. Seek the principal arcsine of the resulting sine.',
      N('Direction from 0° up to but excluding 360°?',180-x,'°','Remove all complete turns.','Subtract 360° as needed.'),
      N('Principal arcsine?',x,'°','Reflect the quadrant two direction across the vertical axis.','The heights agree.'),
      Q(i,'Why can the two angles differ?','Arcsine uses a restricted range.','Sine has no repeating values.','Reflection preserves cosine.','The full sine function is many to one.','Check the principal interval.'));
  },
  i=>{
    const x=11+i%73,k=1+Math.floor(i/73);
    return work('The principal arcsine is −'+x+'°. Find all corresponding directions over '+k+' complete turns starting at zero and excluding the final endpoint.',
      N('Smallest positive direction?',180+x,'°','The lower left intersection comes first.','Reflect the negative principal angle.'),
      N('Largest direction in the interval?',360*k-x,'°','Use the right intersection on the last turn.','Subtract the reference angle from the upper limit.'),
      Q(i,'Which observation would select the lower left ray?','Negative cosine','Positive cosine','Positive sine','Left means negative horizontal displacement.','The sine is already known.'));
  });

 function aperture(a,b,d,p){
   const o=[77,266],r=235*a/10,k=235*b/10,t=point(...o,k,d),u=[77+r,266];
   return path('M'+xy(o)+'L'+xy(t)+'L'+xy(u)+'Z',D,3,'#183652')+seg(o,u,T,6)+seg(o,t,A,6)+arc(o,44,0,d,V)+
     seg(t,u,W,3,'8 6')+pin(o)+diamond(t)+pin(u)+pin([t[0]+p*(u[0]-t[0]),t[1]+p*(u[1]-t[1])],V);
 }
 install(42,'Between two stations','Use a known side and opposite angle, or two sides enclosing an angle.',
  'Two stations share this survey origin.|We know both distances from here.|Open the angle between their paths.|How far apart are they now?',
  ['Hold both arms fixed. Which included angle gives the largest separation?','90°','60°','30°','Opening these arms moves their tips apart.','Watch the opposite side.'],
  ['Which data directly support the cosine law?','Two sides and the angle between them','Three angles alone','Only one opposite pair','The included angle sets the cross term.','Look for an angle touching both measured sides.'],
  ctrl('arm','Base (m)',6,8,10),ctrl('angle','Angle (°)',30,60,90),
  'For sides u and v enclosing C, the squared gap is u² + v² − 2uv cos C. The sine law gives a/sin A = b/sin B for sides facing the named angles. Use the cosine law here because both measured sides meet at C.',
  'Open the angle to a right angle. Look for the case where the cosine correction vanishes.',
  (a,b,p)=>{
    const x=6+2*a,d=30+30*b,r=6,s=x*x+r*r-2*x*r*cos(d);
    return device('Base and survey arm',aperture(x,r,d,p)+info(496,[['Base',x+' m'],['Angle',de(d)]]),
      'Gap '+fmt(Math.sqrt(s))+' m',[['Base',x+' m'],['Arm',r+' m'],['Included angle',de(d)],['Cosine',fmt(cos(d))],['Squared gap',fmt(s)+' m²']]);
  },
  [N('Two sides of 6 m enclose 60°. With cosine 0.5, what is the squared gap?',36,'m²','Subtract 36 from 72.','Twice the product times cosine.'),
   Q(0,'At a right angle the cosine law becomes which rule?','Pythagorean relation','Equal sides','Sum of the arms','The cross term is zero.','Cosine of 90° is zero.')],
  i=>{
    const x=5+i,y=3+i%7;
    return work('Two survey lines of '+x+' m and '+y+' m enclose 60°. Use cos 60° = 0.5.',
      N('Squared distance between endpoints?',x*x+y*y-x*y,'m²','Subtract one product from the sum of squares.','Apply the cosine law.'),
      N('How much larger would the squared gap be at 90°?',x*y,'m²','Opening to a right angle removes the subtraction.','Compare the two cosine terms.'),
      Q(i,'Why start with the cosine law?','The known angle is included.','An opposite pair is already given.','All triangles here are right.','Both given sides meet at that angle.','Sketch the data first.'));
  },
  i=>{
    const n=i+2;
    return work('A triangle has side '+n+' m opposite 30°. The second angle is 45°. Use sin 30° = 1/2 and sin² 45° = 1/2.',
      N('Common side divided by sine ratio?',2*n,'m','Divide the first side by its opposite sine.','Use the known pair.'),
      N('Squared side opposite 45°?',2*n*n,'m²','Square the common ratio and multiply by the given squared sine.','Square both sides of the sine law.'),
      Q(i,'Which is the longest side?','The side facing the remaining angle','The side facing thirty degrees','The side facing forty-five degrees','The remaining angle is obtuse.','Compare the angles before computing lengths.'));
  });

 // A ray along +x, an off-axis anchor, and a fixed reach. A nonpositive
 // crossing cannot form a triangle with the origin and the anchor.
 function crossings(x,h,r){
   if(r<h)return [];
   const d=Math.sqrt(r*r-h*h);
   return (d===0?[x]:[x-d,x+d]).filter(t=>t>0);
 }
 function sweep(x,h,r,p,minimum=0){
   const o=[129,197],k=Math.min(15,215/(x+r),118/(h+r)),c=[o[0]+k*x,o[1]-k*h];
   return seg([38,197],[367,197],D,2,'5 4')+seg(o,[367,197],T,5)+(minimum?seg(o,[o[0]+k*minimum,197],D,6)+diamond([o[0]+k*minimum,197],A):'')+
     path('M354 185L368 197L354 209',T,4)+seg(o,c,W,3)+seg(c,[c[0],197],V,3,'6 4')+
     disk(c,k*r,'none',D,2)+arc(c,k*r,90,-360*p,A,3)+pin(o,T)+diamond(c)+
     crossings(x,h,r).map((v,j)=>seg(c,[o[0]+k*v,197],B,2)+pin([o[0]+k*v,197],j?V:W)).join('')+
     label(88,240,'Origin',T,21)+label(272,279,'Forward ray',T,21);
 }
 const rule='A triangle must have three distinct noncollinear vertices. A possible endpoint lies both on the forward ray and on the circle around the anchor. A tangent counts once. Reject the origin and all negative positions.';
 const branch=(i,n,h,r)=>Q(i,'What explains this result?',n===0?'Reach is too short.':n===1?(h===r?'The link just touches the ray.':'One crossing coincides with the origin.'):'Both crossings are strictly ahead.',
   n===0?'The angle is already known.':'Reach is too short.',n===2?'One side length always fixes the triangle.':'Both crossings are strictly ahead.',
   'Count only forward intersections with the required distance.','Check whether both roots are positive.');
 install(43,'The swinging link','Decide when two lengths and a nonincluded angle leave two possible shapes.',
  'A survey link swings around this anchor.|Its free end must reach the ray.|One touch can split into two.|Which crossings make complete triangles?',
  ['The link is shorter than the perpendicular distance to the ray. How many endpoints fit?','None','One','Two','Even the closest point lies out of reach.','Find the shortest distance.'],
  ['What creates two possible triangles?','Two distinct forward crossings','A known right angle alone','One tangency','Two locations can satisfy the same distance constraint.','Compare a cut with a touch.'],
  ctrl('reach','Link length (m)',2,3,4,6),ctrl('base','Foot along ray (m)',4,6,8),
  rule+' The perpendicular height is three metres. Distance along the line from the foot to a crossing is √(reach² − height²).',
  'Test a short link, a tangency and a longer link. Keep only points ahead of the origin.',
  (a,b,p)=>{
    const x=4+2*b,r=[2,3,4,6][a],out=crossings(x,3,r);
    return device('Fixed height  ·  3 m',sweep(x,3,r,p)+info(494,[['Foot',x+' m'],['Reach',r+' m']]),
      out.length+' valid triangle'+(out.length===1?'':'s'),[['Foot',x+' m'],['Reach',r+' m'],['Positions (m)',out.map(fmt).join(', ')||'None'],['Triangles',out.length]]);
  },
  [N('The anchor is 3 m high with foot 4 m ahead. A 4 m link swings. How many triangles fit?',2,'triangles','The reach exceeds three but is less than the five metres to the origin.','Both intersections lie ahead.'),
   Q(2,'If the link grows to five metres, why does one placement fail?','One endpoint coincides with the origin.','Both endpoints leave the line.','The anchor moves.','Zero length along the base cannot make a triangle.','Compare reach to the origin distance.')],
  i=>{
    const k=i+2,h=3*k,x=4*k,r=(2+i%4)*k,n=crossings(x,h,r).length;
    return work('The anchor projects '+x+' m along a forward ray and stands '+h+' m above it. A link of length '+r+' m must reach the ray strictly ahead of the origin.',
      N('Distance from anchor to origin?',5*k,'m','Use the two perpendicular offsets.','Scale a three, four, five triangle.'),
      N('Number of valid triangles?',n,'triangles','Compare reach to the height and to the origin distance.','Exclude a zero base.'),
      branch(i,n,h,r));
  },
  i=>{
    const k=i+2,x=(2+i%4)*k;
    return work('The anchor projects '+x+' cm ahead on a line and stands '+3*k+' cm above it. A '+5*k+' cm link meets the full line. Only strictly forward points are usable.',
      N('Signed position of the smaller line crossing?',x-4*k,'cm','Subtract the horizontal leg from the foot.','Find the leg from height and reach.'),
      N('Number of usable crossings?',x>4*k?2:1,'points','The far point is always positive. Check the near one.','Exclude zero and negative positions.'),
      Q(i,'Why could counting both algebraic roots be risky?','A root can be behind the origin.','All negative positions are valid.','Distances always carry a direction.','The required ray is shorter than the infinite line.','Check the geometry after solving.'));
  },[[0,0],[1,0],[2,0],[3,1]]);

 const surveyRay=(x,h,r)=>'The route follows a forward ray from the origin. At the '+x+' m mark (the foot), a '+h+' m segment at right angles to the route leads to an anchor. The endpoint must lie on the ray, '+r+' m from the anchor.';
 install(44,'Two possible surveys','List all forward positions consistent with an anchor and a measured bearing.',
  'A route follows one measured bearing.|The range circle crosses that bearing.|Now require a minimum forward distance.|Which triangles survive the second observation?',
  ['Two positions at 2 and 10 m match the range. A second log requires at least 3 m. How many survive?','One','Two','None','Only ten meets the extra condition.','Filter the candidates separately.'],
  ['Does one valid construction prove uniqueness?','No, another crossing may work.','Yes, a sketch suffices.','Yes, angles never repeat.','You must inspect every admissible crossing.','Check the nearer and farther branches.'],
  ctrl('foot','Anchor foot (m)',6,8,10),ctrl('least','Minimum travel (m)',1,5,8),
  rule+' The anchor is three metres above the line and the link is five metres long. The diamond on the ray marks minimum travel. A geometrically possible crossing can fall short.',
  'List both crossings. Apply a minimum travel distance and compare how many remain.',
  (a,b,p)=>{
    const x=6+2*a,f=[1,5,8][b],roots=crossings(x,3,5),valid=roots.filter(t=>t>=f);
    return device('Height 3 m   ·   Reach 5 m',sweep(x,3,5,p,f)+info(506,[['Foot',x+' m'],['Minimum',f+' m']]),
      'Allowed   '+valid.join(' and ')+' m',[['Anchor foot',x+' m'],['Minimum',f+' m'],['Candidates (m)',roots.join(', ')],['Allowed (m)',valid.join(', ')]]);
  },
  [N('For foot 8 m, height 3 m and reach 5 m, what is the smaller travel?',4,'m','The horizontal offset from the foot is four.','Subtract the offset.'),
   Q(1,'What if travel must reach five metres?', 'Only the farther crossing remains.','Both placements work.','Neither placement works.','The candidates are four and twelve metres.','Test each position.')],
  i=>{
    const k=i+2,x=6*k,h=3*k,r=5*k,[near,far]=crossings(x,h,r);
    return work(surveyRay(x,h,r),
      N('Nearer travel from the origin?',near,'m','Subtract the offset from the foot. '+x+' − '+(x-near)+' = '+near+' m.','Find the missing leg of the right triangle.'),
      N('Farther travel?',far,'m','Add the same offset. '+x+' + '+(far-x)+' = '+far+' m.','Reflect the closer point across the foot.'),
      Q(i,'Why are these all the possibilities?','A circle can cut a straight line at most twice.','A single bearing always fixes distance.','Every point on the ray has that range.','The distance condition is a circle and both crossings work.','Count intersections.'));
  },
  i=>{
    const k=i+2,x=15*k,h=5*k,r=13*k,minimum=(i%2?3:4)*k;
    const [near,far]=crossings(x,h,r),total=near>=minimum?near+far:far;
    return work(surveyRay(x,h,r)+' A second log requires travel of at least '+minimum+' m from the origin.',
      N('How far from the origin is the nearer endpoint before applying the minimum?',near,'m','The offset is √('+r+'² − '+h+'²) = '+(x-near)+' m. Subtract it from '+x+' m to get '+near+' m.','Draw a right triangle with the anchor, foot and endpoint.'),
      N('Sum of all permitted travel distances?',total,'m','The candidates are '+near+' m and '+far+' m. '+(near>=minimum?'Both meet the minimum, giving '+total+' m in all.':'Only the farther one meets the minimum.'),'Test each distance against the minimum before adding.'),
      Q(i,'Before the minimum rule, which fact distinguishes the two endpoints?','Whether the endpoint is before or after the foot','The same range again','The same initial bearing','The two crossings straddle the foot.','Look for a property that differs.'));
  });

 // Identities
 install(51,'A conserved square','Recover a missing component without losing its sign.',
  'Project the unit radius onto both axes.|Now square each of those lengths.|Rotate the radius into another quadrant.|Can the squares reveal its direction?',
  ['A unit point has cosine 0.8. What is its sine squared?','0.36','0.2','0.64','The squares sum to one.','Subtract the square of the horizontal coordinate.'],
  ['Which evidence chooses the sign of sine?','Above or below the center','Radius alone','The square of cosine','Squares lose sign information.','Read the vertical side of the axis.'],
  ctrl('angle','Angle (°)',30,45,60),ctrl('side','Mirror','None','Vertical axis','Horizontal axis'),
  'The unit radius is the hypotenuse. Its squared length gives cos² θ + sin² θ = 1. A squared coordinate has two possible signs unless it is zero. Read the quadrant before choosing.',
  'Change the projection lengths. Flip one sign without changing the squares.',
  (a,b,p)=>{
    const t=30+15*a,d=[t,180-t,-t][b],x=cos(d),y=sin(d);
    return device('Unit radius   ·   '+de(d),wheel(d,p,{proj:true})+info(500,[['Cosine²',fmt(x*x)],['Sine²',fmt(y*y)]]),
      'Point  ('+fmt(x)+', '+fmt(y)+')',[['Angle',de(d)],['Cosine',fmt(x)],['Sine',fmt(y)],['Squared sum',1]]);
  },
  [N('In quadrant four, cosine is 0.8. Find sine.',-.6,'ratio','The magnitude is 0.6 and the point lies below the axis.','Choose the negative square root.'),
   Q(0,'Why do reflections leave the identity valid?','The changed signs disappear on squaring.','All signs are positive.','Angles cannot change.','Reflection preserves radius.','Square a negative number.')],
  i=>{
    const k=i+2;
    return work('A radius of '+5*k+' cm has horizontal projection '+4*k+' cm. The tip lies below the horizontal axis.',
      N('Signed vertical projection?',-3*k,'cm','Use the negative root of radius squared minus horizontal squared.','The point is below the center.'),
      N('Sine squared?',.36,'ratio','Divide vertical squared by radius squared.','Normalize the coordinates.'),
      Q(i,'Which operation alone loses the side information?','Squaring a coordinate','Dividing by the positive radius','Reading a signed coordinate','Opposite vertical coordinates give the same square.','Compare reflected tips.'));
  },
  i=>{
    const k=i+3;
    return work('A sensor reports signed vertical projection '+5*k+' mm on a radius of '+13*k+' mm. The tip lies to the left.',
      N('Signed horizontal projection?',-12*k,'mm','Take the negative root of the missing square.','Leftward is negative.'),
      N('Sum of both signed projections?',-7*k,'mm','Combine the positive rise and negative horizontal component.','Keep the signs to the end.'),
      Q(i,'If left or right were unknown, what would remain possible?','Both signs of the horizontal projection','Only a positive horizontal projection','Only two negative coordinates','A known positive vertical component leaves the two horizontal choices.','Reflect across the vertical axis.'));
  });

 install(52,'Composed rotations','Combine two angles by projecting each rotated coordinate.',
  'Rotate a probe from the horizontal.|Now apply a second independent turn.|The old horizontal direction tilts too.|Which components build the new height?',
  ['What is sine of a right angle plus a quarter turn?','Zero','Two','One','Two quarter turns point west.','Combine the angles before evaluating.'],
  ['Why does adding the two sine values fail as a general rule?','The first components rotate again.','Sine is always positive.','The angles must be identical.','Both original coordinates contribute to the new height.','Follow the original axes.'],
  ctrl('first','First angle (°)',30,45,60),ctrl('extra','Second turn (°)',30,60,90),
  'For turns A then B, new height is sin A cos B + cos A sin B. New horizontal position is cos A cos B − sin A sin B. Each term comes from rotating one original component.',
  'Compare the violet starting ray with the rotated one. Try a quarter turn and compare the final height to the original horizontal position.',
  (a,b,p)=>{
    const x=30+15*a,y=30+30*b;
    return device(de(x)+' plus '+de(y),wheel(y,p,{from:x,mark:x,proj:true})+info(493,[['Old cosine',fmt(cos(x))],['New sine',fmt(sin(x+y))]]),
      'Final angle '+de(x+y),[['First',de(x)],['Second',de(y)],['sin A cos B',fmt(sin(x)*cos(y))],['cos A sin B',fmt(cos(x)*sin(y))],['New height',fmt(sin(x+y))]]);
  },
  [N('What is sin(30° + 60°)?',1,'ratio','The combined angle points straight up.','Use the top of the unit circle.'),
   Q(1,'Which term combines with sin A cos B to give sin(A + B)?','cos A sin B','sin A sin B','cos A cos B','The old horizontal component contributes through sine of the second angle.','Pair each sine with a cosine.')],
  i=>{
    const k=i+3;
    return work('An arm of radius '+5*k+' mm points into quadrant one. Sine is 3/5 and cosine is 4/5. Add a positive quarter turn.',
      N('New signed horizontal coordinate?',-3*k,'mm','A positive quarter turn makes x equal to negative old y.','Rotate north toward west.'),
      N('New signed vertical coordinate?',4*k,'mm','The old horizontal projection rotates upward.','Apply the sine sum rule.'),
      Q(i,'Which expression equals sin(A + 90°)?','cos A','−cos A','sin A','Cosine of the added angle vanishes. Sine of it equals one.','Drop the zero term.'));
  },
  i=>{
    const k=2+i;
    return work('A radius of '+65*k+' m turns through A and then B. For A, cosine and sine are 4/5 and 3/5. For B they are 12/13 and 5/13.',
      N('Final horizontal coordinate?',33*k,'m','The cosine numerator is 4 × 12 − 3 × 5 on denominator 65.','Subtract the product of the sines.'),
      N('Final vertical coordinate?',56*k,'m','The sine numerator is 3 × 12 + 4 × 5 on denominator 65.','Add the cross products.'),
      Q(i,'Which equality checks the calculation?','Final squared components sum to radius squared.','Final coordinates sum to radius.','The two sine values simply add.','Angle addition rotates a fixed-length vector.','Use the original radius.'));
  });

 function roots(cycles,base,second,endPoint,p){
   const x=t=>56+528*t/(360*cycles),y=a=>176-81*sin(a),h=y(base);
   let points='';
   for(let j=0;j<cycles;j++){
     points+=pin([x(360*j+base),h],T);
     if(second!==base)points+=diamond([x(360*j+second),h]);
   }
   if(base===0)points+=disk([584,h],7,endPoint?T:K,T,3);
   return seg([56,176],[584,176],D,3)+curve(t=>[x(360*cycles*t),y(360*cycles*t)],120,T)+seg([56,h],[584,h],A,3,'5 5')+
     points+seg([x(360*cycles*p),75],[x(360*cycles*p),263],W,2)+
     repeat(cycles+1,i=>label(x(360*i),291,de(i*360),B,22));
 }
 install(53,'Every crossing','Find every angle satisfying a condition over a bounded interval.',
  'A detector watches for one height.|Each matching point marks a solution.|Extend the window another full turn.|Did we count a boundary twice?',
  ['How many times does sine equal one half from zero inclusive to 360° exclusive?','Twice','Once','Three times','The first and second quadrants share that height.','Trace both sides of the peak.'],
  ['What changes when we include 360° in a zero search?','The endpoint adds a solution.','The starting point disappears.','The curve changes shape.','Both endpoints are distinct angle values even though the rays match.','Read the brackets.'],
  ctrl('level','Sine level',0,0.5,1),ctrl('cycles','Full turns',1,2,3),
  'Use a closed left endpoint at zero and an open right endpoint. Count each intersection once, including a touch at a maximum. Repeat the within-turn list every 360°.',
  'Compare a crossing with a touch. Extend the window without repeating a shared boundary.',
  (a,b,p)=>{
    const d=[0,30,90][a],n=b+1,count=n*(d===90?1:2);
    return device('Sine level  '+a/2+'   ·   End excluded',roots(n,d,180-d,false,p),count+' distinct angle'+(count===1?'':'s'),
      [['Sine level',a/2],['End excluded',de(n*360)],['First turn',d===90?'90°':de(d)+' and '+de(180-d)],['Solutions',count]]);
  },
  [N('How many angles solve sin θ = 0.5 for 0° ≤ θ < 720°?',4,'angles','Two solutions occur in each turn.','Identify both sides of the first peak.'),
   Q(2,'Why does the level one give fewer solutions?','A single point touches each peak.','The peak is excluded.','The wave turns more slowly.','At the maximum both branches meet.','Count a touch once.')],
  i=>{
    const r=10+i%70,n=1+Math.floor(i/70);
    return work('Solve sin θ = sin '+r+'° over '+n+' complete turn'+(n===1?'':'s')+' from zero, excluding the final endpoint.',
      N('Number of solutions in this interval?',2*n,'angles','Each full cycle contributes two distinct angles.','Compare both sides of the crest.'),
      N('Largest angle in the interval?',360*(n-1)+180-r,'°','Repeat the second solution in the final turn.','Add whole turns only.'),
      Q(i,'Why are both solutions needed per turn?','The positive height occurs on either side of a crest.','One is always negative.','Sine repeats after a half turn.','The chosen height lies strictly between zero and one.','Mark the horizontal line.'));
  },
  i=>{
    const n=2+i;
    return work('The shutter opens whenever sine is zero. Its sweep runs from zero through '+180*n+'°, including both endpoints.',
      N('Number of opening angles?',n+1,'angles','Zero occurs at each multiple of 180° including the starting value.','Count both ends.'),
      N('How many remain if both endpoints are excluded?',n-1,'angles','Remove the first and last hits.','Both bounds are zeros.'),
      Q(i,'What is the spacing between consecutive openings?','A half turn','A full turn','A quarter turn','The horizontal axis is crossed twice per cycle.','Check consecutive multiples of 180°.'));
  });

 install(54,'The double-angle lock','Derive a double-angle rule and count its solutions within bounds.',
  'A second wheel turns twice as fast.|Track its horizontal projection in amber.|Compare it with the first cosine squared.|Where does the faster projection vanish?',
  ['What is cosine of twice 45°?','Zero','One','Negative one','The doubled angle is 90°.','Locate the vertical ray.'],
  ['Which relation gives cos(2θ)?','2 cos² θ − 1','2 cos θ','cos² θ + sin² θ','The sum formula gives cosine squared minus sine squared. Substitute one minus cosine squared for sine squared.','Combine angle addition with the unit identity.'],
  ctrl('angle','First angle (°)',30,45,60),ctrl('advance','Extra turn (°)',0,90,180),
  'Set both angles equal in the cosine addition rule. Then cos(2θ) = cos² θ − sin² θ = 2 cos² θ − 1. The amber diamond shows the doubled angle. Each turn of the first ray gives two turns of the second.',
  'Check the identity at three angles. Advance the first ray by a half turn and examine the doubled projection.',
  (a,b,p)=>{
    const d=30+15*a+90*b,x=cos(d);
    return device('First angle  '+de(d),wheel(d,p,{proj:true})+diamond(point(204,178,102,2*d*p))+
      info(489,[['Cosine²',fmt(x*x)],['cos(2θ)',fmt(cos(2*d))]]),'Twice the angle   '+de(2*d),
      [['First angle',de(d)],['Double angle',de(2*d)],['2 cos² θ − 1',fmt(2*x*x-1)],['cos(2θ)',fmt(cos(2*d))]]);
  },
  [N('Smallest positive θ with cos(2θ) = 0?',45,'°','The first cosine zero is at 90°. Divide by two.','Solve for the doubled angle first.'),
   Q(1,'What does the identity imply at every such zero?','cos² θ = 1/2','cos θ = 0','cos θ must be positive','Set twice the square minus one to zero.','Keep both signs possible.')],
  i=>{
    const n=i+2;
    return work('A latch opens at 2 cos² θ − 1 = 0. Start at zero and stop just before '+180*n+'°.',
      N('How many solutions?',2*n,'angles','The doubled angle hits a cosine zero every 180°, so θ advances by 90°.','Start with 45°.'),
      N('Last allowed angle?',180*n-45,'°','Step back from the upper limit to its nearest earlier opening.','The openings are 45° plus whole multiples of 90°.'),
      Q(i,'Which substitution gives every opening?','Set cos(2θ) to zero.','Set cos θ to zero.','Keep only the positive cosine root.','The expression is exactly the double-angle cosine.','Apply the addition rule.'));
  },
  i=>{
    const n=2+i;
    return work('Solve 2 sin θ cos θ = 1 from zero through '+360*n+'° including endpoints.',
      N('How many solutions?',2*n,'angles','Sine of twice the angle equals one once per doubled turn.','Only maxima count.'),
      N('Last solution?',360*n-135,'°','The first solution is 45° and the spacing is 180°.','Find the last peak before the bound.'),
      Q(i,'Why does rewriting preserve all solutions?','The sine sum formula holds for every angle.','We divided through by sine.','The equation needs positive sine only.','Adding θ to itself yields the product exactly without division.','Check what could exclude roots.'));
  });

 // Signal studio. Each sample is taken from the function at its own time.
 function scope(f,g,p,n=0,max=1,combined=false,offset=0){
   const x=t=>55+530*t,y=v=>173-85*v/max;
   const trace=(fn,color,w,d)=>curve(t=>[x(t),y(fn(t))],256,color,w,d);
   return repeat(9,j=>seg([x(j/8),71],[x(j/8),267],D,1,'3 6'))+seg([55,173],[585,173],D,3)+
     trace(f,T,4)+trace(g,A,3,'9 6')+(combined?trace(t=>f(t)+g(t),W,4):'')+
     (n?repeat(n+(offset?0:1),j=>{
       const s=(j+offset)/n;
       return pin([x(s),y(f(s))],T)+diamond([x(s),y(g(s))],A);
     }):'')+
     seg([x(p),71],[x(p),265],V,2)+repeat(5,j=>label(x(j/4),292,j/4+' s',B,21));
 }
 const sampled=(f,g,n,offset=0)=>{
   const values=Array.from({length:n},(_,i)=>(i+offset)/n);
   const gap=values.map(t=>Math.abs(f(t)-g(t)));
   return [['First second samples',n],['Solid readings',values.map(t=>fmt(f(t))).join(', ')],
     ['Dashed readings',values.map(t=>fmt(g(t))).join(', ')],['Largest sampled gap',fmt(Math.max(...gap))]];
 };
 install(61,'Harmonic laboratory','Compose a fundamental and its second harmonic at the same instants.',
  'One wave completes a single cycle.|The other runs twice as fast.|Add their heights at each instant.|Where do the two waves cancel?',
  ['Two waves read 3 and −2 together. Combined value?','1','5','−6','Add signed heights at the same time.','Include the negative sign.'],
  ['What makes a second harmonic?','Twice the fundamental frequency','Twice the amplitude','A higher offset','Harmonic order multiplies frequency.','Count turns in one second.'],
  ctrl('base','First amplitude',1,2,3),ctrl('high','Second coefficient',1,2,-2),
  'Solid cyan is a one-hertz cosine. Dashed amber is a two-hertz cosine. White shows their pointwise sum. A negative coefficient reverses the second wave. Neither frequency changes when its coefficient changes.',
  'Compare the combined readings at zero and half a second. Flip the second component.',
  (a,b,p)=>{
    const u=a+1,v=[1,2,-2][b],f=wave(u,1),g=wave(v,.5);
    return device('One and two hertz',scope(f,g,p,0,5,true),'Sum at start  '+fmt(u+v)+'   ·   Halfway  '+fmt(v-u),
      [['First amplitude',u],['Second coefficient',v],['Sum at 0 s',u+v],['Sum at 0.25 s',-v],['Sum at 0.5 s',v-u]]);
  },
  [N('Both cosine coefficients are 2. What is the sum at half a second?',0,'units','The first cosine is negative one and the second is positive one.','Follow each component through half a second.'),
   Q(1,'What does a zero sum prove at one instant?','Heights cancel at that instant.','Both amplitudes are zero.','The waves match everywhere.','Opposite heights can cancel temporarily.','Compare at the next sample.')],
  i=>{
    const a=5+i,b=1+i%4;
    return work('Add one-hertz and two-hertz cosines with coefficients '+a+' and '+b+' respectively. Both start at their maximum.',
      N('Combined value at half a second?',b-a,'units','The first reverses and the second completes a turn.','Check each period.'),
      N('Combined value at a quarter second?',-b,'units','The first reaches zero and the second is at its minimum.','Compare one quarter turn with a half turn.'),
      Q(i,'Which observation alone cannot separate their coefficients?','Only their sum at time zero','Readings at zero and half a second','Both individual amplitudes','Many pairs can give one sum.','How many unknowns remain?'));
  },
  i=>{
    const a=6+i,b=2+i%5;
    return work('A one-hertz cosine plus a two-hertz cosine has value '+(a+b)+' at zero and '+fmt(b-a)+' at half a second. Both phases are zero and there is no offset.',
      N('One-hertz coefficient?',a,'units','Subtract the second reading from the first, then halve.','Only the slower wave changes sign.'),
      N('Two-hertz coefficient?',b,'units','Add the readings, then halve.','The slow wave cancels in the sum.'),
      Q(i,'Which extra assumption made two readings sufficient?','The phases and offset were fixed.','Both amplitudes had to match.','All signals have just two frequencies.','Free phases or an unknown baseline add unknowns.','Identify the model restrictions.'));
  });

 install(62,'The stroboscope','Recognize a false frequency match caused by a sampling schedule.',
  'Two wheels spin at different rates.|The camera records only selected moments.|Compare the dots with the diamonds.|Can a new clock separate them?',
  ['A wheel completes exactly one turn between pictures. How might it look?','Stationary','Always blurred','Twice as fast','Each picture catches the same orientation.','Compare successive snapshots.'],
  ['What makes a sampled match inconclusive?','The curves can differ between samples.','Each sample contains the whole path.','Equal samples force equal frequencies.','Sampling discards the intervening motion.','Examine a gap.'],
  ctrl('other','Dashed wave (Hz)',3,5,7),ctrl('samples','Samples per second',4,6,8),
  'Compare a solid one-hertz cosine with a dashed faster cosine. Both have amplitude one and start at a peak. A sample at time n/F sees the same cosine for frequencies f and F − f. Tables cover [0, 1) seconds. The graph repeats the endpoint.',
  'Find two different frequencies whose samples match. Change the sample rate and look again.',
  (a,b,p)=>{
    const r=3+2*a,n=4+2*b,f=wave(1,1),g=wave(1,1/r),rows=sampled(f,g,n);
    return device('Solid 1 Hz   ·   Dashed '+r+' Hz',scope(f,g,p,n),n+' samples/s  ·  '+(rows[3][1]==='0'?'Match':'Different'),
      [['Dashed frequency',r+' Hz'],...rows]);
  },
  [N('At four samples per second, which positive frequency below four other than one matches a one-hertz cosine?',3,'Hz','Four minus one is three.','Reflect one around half the sample rate.'),
   Q(2,'Why can matching samples hide motion?','A sample misses the path between times.','The faster wave stops.','Cosine values cannot be negative.','Sparse timing can miss entire turns.','Inspect an unsampled point.')],
  i=>{
    const f=2+i,n=3*f+1;
    return work('A zero-phase cosine at '+f+' Hz is sampled '+n+' times per second from time zero. Seek a different matching cosine below the sample rate.',
      N('Matching frequency?',n-f,'Hz','Reflect the frequency around half the sample rate.','Subtract from the sample rate.'),
      N('Their frequency difference?',n-2*f,'Hz','The other frequency exceeds the original.','Compare the two frequencies.'),
      Q(i,'Why do these cosines match on the grid?','Their sampled angles sum to whole turns.','Their slopes match everywhere.','The frequencies are equal.','Cosine is even and periodic.','Add the angles at sample n.'));
  },
  i=>{
    const f=i+2,n=4*f+1;
    return work('A zero-phase cosine is sampled at '+n+' Hz. One possible source is '+f+' Hz. Consider the next higher source formed by adding the sample rate.',
      N('That higher frequency?',n+f,'Hz','One extra turn per interval is invisible.','Add the sample rate.'),
      N('Smallest integer sampling rate strictly above twice this higher frequency?',2*(n+f)+1,'Hz','Double the upper frequency and add one.','Strictly above excludes equality.'),
      Q(i,'What is required for that bound to apply to a whole signal?','No components above the assumed maximum','Only the first sample is known','Unbounded frequencies are permitted','The ideal sampling bound assumes a band limit and uniform exact samples.','Check what was assumed about the spectrum.'));
  });

 install(63,'A drifting clock','Distinguish a constant time offset from a rate error that accumulates.',
  'Two instruments start with matching clocks.|One clock runs a little faster.|Watch how their peaks drift apart.|Could a fixed delay explain this?',
  ['A sensor runs faster than expected. What happens to its extra cycles over time?','They accumulate.','They stay fixed.','They disappear.','A rate difference adds phase each second.','Compare one and two seconds.'],
  ['What does a pure initial phase error preserve?','Peak spacing','Every peak time','All starting readings','A fixed phase changes the origin but preserves the period.','Check the gaps.'],
  ctrl('drift','Extra cycles per second',0,0.25,0.5),ctrl('offset','Initial lead (turns)',0,0.125,0.25),
  'The solid cosine runs at two hertz. For the dashed cosine, unwrapped lead in turns is initial lead plus extra frequency times elapsed seconds. An instantaneous reading can hide extra complete turns.',
  'Compare a fixed phase offset with a faster clock. Predict the unwrapped lead at four seconds.',
  (a,b,p)=>{
    const delta=a/4,lead=b/8,f=wave(1,.5),g=t=>cos(360*((2+delta)*t+lead));
    return device('Rate error '+delta+' Hz   ·   Start '+lead,scope(f,g,p),'Lead after 4 s   '+fmt(lead+4*delta)+' turns',
      [['Extra cycles per second',delta],['Starting lead',lead+' turns'],['After 1 s',lead+delta+' turns'],['After 4 s',lead+4*delta+' turns']]);
  },
  [N('A sensor gains 0.25 turns each second, starting together. Lead after four seconds?',1,'turn','Multiply the rate error by duration.','Do not wrap the result.'),
   Q(1,'Why can both tips coincide then?','The error is a whole turn.','The two rates must match.','The instruments have stopped.','A full revolution restores direction.','Compare unwrapped and wrapped phase.')],
  i=>{
    const t=4+i,k=1+i%3;
    return work('A clock begins '+k+(k===1?' turn':' turns')+' ahead and gains 0.25 extra turns per second. Observe it for '+t+' seconds.',
      N('Final unwrapped lead?',k+t/4,'turns','Add the initial lead to the rate drift.','Keep whole revolutions.'),
      N('Lead remaining after removing all whole turns?',(t%4)/4,'turns','Remove the integer part.','Keep a result from zero to below one.'),
      Q(i,'Which measurement reveals steady drift?','Unwrapped phase differences at multiple times','Only a final wrapped direction','One observation of amplitude','The slope of accumulated phase reveals a frequency error.','Compare a change over time.'));
  },
  i=>{
    const k=2+i,d=1+i%3;
    return work('An unwrapped lead rises from '+d+' turns to '+(d+k)+' turns over '+4*k+' seconds. Assume constant drift. Then wait another '+2*k+' seconds.',
      N('Extra frequency?',.25,'Hz','Subtract the two leads and divide by duration.','Exclude the initial offset.'),
      N('Predicted final unwrapped lead?',d+1.5*k,'turns','Add the further drift to the latest value.','Keep the same rate.'),
      Q(i,'What would challenge the constant rate model?','A curved lead versus time plot','A nonzero starting lead','Coincident tips after a whole turn','A constant frequency error gives a straight unwrapped phase line.','Compare equal time intervals.'));
  });

 install(64,'A decisive sample','Design a sampling schedule that distinguishes two explicit periodic models.',
  'Two rival models fit our records.|Shift the camera between old exposures.|Look for a clear predicted difference.|Which schedule can settle the question?',
  ['Two models agree on every old sample. Where could a new measurement help?','Where predictions differ','At another guaranteed tie','Only at time zero','A separating observation must have distinct predictions.','Compare both candidate curves.'],
  ['Why prefer a larger separation with noisy readings?','Small errors may hide a narrow gap.','Noise always vanishes.','A large gap removes all model assumptions.','Intervals of possible readings can overlap.','Allow room for error on each prediction.'],
  ctrl('candidate','Dashed wave (Hz)',5,9,13),ctrl('offset','Shift in sample steps',0,0.5,0.25),
  'A one-hertz cosine and its rival have known amplitude one and zero phase. Sample four times per second. Shifting the grid by a fraction of one sample interval changes which points are observed. A positive gap distinguishes the pair under exact measurement.',
  'Find a shift that works for five hertz but fails for nine. Try a different shift and compare the largest gaps.',
  (a,b,p)=>{
    const high=5+4*a,off=[0,.5,.25][b],f=wave(1,1),g=wave(1,1/high),rows=sampled(f,g,4,off);
    return device('Solid 1 Hz   ·   Dashed '+high+' Hz',scope(f,g,p,4,1,false,off),'Shift '+off+'   ·   Gap '+rows[3][1],
      [['Rival',high+' Hz'],['Shift',off+' steps'],...rows]);
  },
  [N('At four samples per second, how long is half a sample step?',.125,'s','Each interval lasts one quarter second. Halve it.','Divide one by the rate first.'),
   Q(1,'Why can a half-step shift fail for one and nine hertz?','The extra frequency still adds whole turns at each sample.','Their amplitudes differ.','Both curves are constant.','Eight extra turns per second give one extra turn over the initial eighth second and two per later step.','Count the extra cycles over the initial delay.')],
  i=>{
    const n=4+i,k=3+i;
    return work('A camera samples '+n+' times per second from time zero. Two zero-phase cosines have frequencies '+n+' Hz and '+2*n+' Hz. Both amplitudes are '+k+'. Shift every exposure by half a sample interval.',
      N('First shifted reading of the slower cosine?',-k,'units','Half a sample is half a slow cycle.','Cosine is negative one at a half turn.'),
      N('Absolute separation from the faster reading there?',2*k,'units','The fast curve completes a turn and the slow curve reverses.','Compare the two signed predictions.'),
      Q(i,'Why does repeating the original grid fail?','Both signals peak at every old sample.','They have different amplitudes.','Only the slower one peaks.','Whole cycles fit each old gap.','Check complete turns per sample.'));
  },
  i=>{
    const n=i+3,k=3+i;
    return work('Compare '+n+' Hz and '+3*n+' Hz zero-phase cosines, both amplitude '+k+'. The old sample rate was '+n+' Hz. Each reading may err by at most one unit. Try one quarter or one sixth of an old interval after time zero.',
      N('Absolute gap at a quarter interval?',0,'units','Cosine vanishes at one quarter and three quarters.','Compare the two phases.'),
      N('Absolute gap at one sixth?',1.5*k,'units','The slow cosine reads half its amplitude while the fast one reads its negative amplitude.','Compare 60° with 180°.'),
      Q(i,'Which single sample guarantees separation under that error bound?','One sixth of an interval','One quarter of an interval','Neither, every shifted sample aliases','The sixth-step gap exceeds the combined two units of possible error.','Require disjoint error intervals.'));
  },[[0,0],[0,1],[1,1],[1,2]]);
})(typeof window==='undefined'?globalThis:window);
