/* Planetary Science · U09-P01. Original synthetic observations and analytic models.
   Distances and disks are schematic unless explicitly quantified. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 const value=(ask,n,why,clue='Use the stated reference units.')=>N(ask,n,'integer',why,clue);
 const count=(ask,n,unit,why,clue='Check the units and the stated assumptions.')=>N(ask,n,unit,why,clue);
 const make=(ask,correct,b,c,why,clue='Follow the rule shown in the experiment.')=>[ask,correct,b,c,why,clue];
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
   const id='U09-P01-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='cosmicarc'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#183f64"/><stop offset=".57" stop-color="#0f2036"/><stop offset="1" stop-color="#070f24"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(29,j=>disk([370+j*43%260,55+j*71%231],1+j%2,'#35526f','none'))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Planetary Science',lines,controls,trials,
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
 const periods=(ask,n,why)=>count(ask,n,'period units',why,'Use the common central mass and compare orbit sizes.');
 const mass=(ask,n,why)=>count(ask,n,'mass units',why,'Keep material that remains in the stated system.');
 const combined='These are fictional worlds. Distances and sizes in the illustration use separate scales. ';
 const span=[[0,0],[1,0],[2,0],[3,0]];
 function sun(x,y,r){
   return repeat(5,j=>disk([x,y],r*(1.55-.11*j),['#ef97320a','#ee8c2020','#feaa3320','#ffa32940','#ffae2670'][j],'none'))+
     repeat(16,j=>seg(pos(x,y,r*1.05,j*22.5),pos(x,y,r*(1.2+j%3*.09),j*22.5),A,1.7))+
     disk([x,y],r,'#ffba50',A,2)+disk([x-r*.1,y-r*.1],r*.84,'#ffda70','none')+disk([x-r*.2,y-r*.24],r*.56,'#ffeda1','none');
 }
 function globe(x,y,r,c='#21889a'){
   return disk([x,y],r+3,'none',B,1)+disk([x,y],r,'#122c46',B,2)+
    disk([x-r*.12,y-r*.12],r*.84,c,'none')+disk([x-r*.23,y-r*.26],r*.63,'#9ef7ef42','none')+
    path('M'+(x-.58*r)+' '+(y-.63*r)+'q'+(r*.4)+' '+(-r*.24)+' '+(r*.78)+' '+(-r*.11),B,Math.max(1,r*.05));
 }
 function moon(x,y,r,angle){
   const a=((angle%360)+360)%360,c=Math.cos(rad(a)),wax=a<=180;
   const d='M0 '+(-r)+'A'+r+' '+r+' 0 0 1 0 '+r+'A'+Math.abs(c*r)+' '+r+' 0 0 '+(c>0?0:1)+' 0 '+(-r)+'Z';
   return disk([x,y],r,'#15233a',B,2)+'<g transform="translate('+x+' '+y+') scale('+(wax?1:-1)+' 1)">'+
     (a===0?'':a===180?disk([0,0],r,'#f4e5c7','none'):path(d,'none',0,'#f4e5c7'))+'</g>';
 }
 const fraction=a=>Math.round(50*(1-Math.cos(rad(a))));
 const phaseName=a=>['New','Waxing crescent','First quarter','Waxing gibbous','Full','Waning gibbous','Last quarter','Waning crescent'][a/45%8];
 const spinQ=i=>Q(i,'What reference defines the rotation period here?', 'A distant fixed direction','The next sunrise on a moving planet','The size of the planet','A sidereal turn is measured against distant stars. A solar day also depends on orbital motion.');
 const seasonQ=i=>Q(i,'Why can opposite hemispheres have opposite seasons?', 'Tilt changes solar altitude and daylight in opposite ways.','The whole planet must be closer to its star in both summers.','The star changes its mass twice a year.','At the same orbital distance the two hemispheres still receive different illumination.');
 const phaseQ=i=>Q(i,'Why does the bright fraction change?', 'We see different portions of the illuminated hemisphere.','The moon changes physical size.','Every dark portion is the planet’s shadow.','A distant star illuminates about half the sphere. Ordinary phases arise from viewing geometry, outside eclipses.');
 const waxQ=i=>Q(i,'What helps distinguish equal fractions on different sides of full?', 'Whether the illuminated fraction is increasing or decreasing','The moon’s physical radius alone','The date of a solar eclipse only','Waxing and waning can give equal fractions on different parts of the orbit.');

 lesson(11,'The turn against the stars','Track a surface marker against a distant reference and distinguish a rotation from an orbit.',
  'Choose a marker near the equator.|Watch it turn against distant stars.|The second world rotates more slowly.|Which marker completes a quarter turn?',
  make('Does one rotation always equal one orbit?', 'No, spin and orbital motion have distinct periods.','Yes, both use the same axis.','Only for every rocky planet.','A rotation is a turn about the world’s own axis.'),
  make('Does greater radius alone imply a longer rotation?', 'No, the spin rate must be known.','Yes, every equator moves at one speed.','Only for a bright star.','This comparison uses the stated periods.'),
  [step('Elapsed hours','3','6','9'),ctrl('Rotation','12 hours','24 hours')],seq,
  combined+'View a uniformly rotating equator from above the north pole. The top reference is fixed against distant stars. A complete turn is 360°. Use elapsed time divided by the sidereal period for the fraction of a turn. Orbital motion is omitted.',
  'Follow the marker for six hours. Compare the angles for both periods. Identify when it first reaches a quarter turn.',
  (a,b,p)=>{
    const t=3*(a+1),period=b?24:12,angle=360*t/period;
    const g=globe(182,180,85)+repeat(12,j=>seg(pos(182,180,91,j*30),pos(182,180,101,j*30),j===3?A:B,j===3?6:2))+
      seg([182,180],pos(182,180,85,90),B,3,'6 6')+seg([182,180],pos(182,180,85,90+angle*p),A,4)+pin(pos(182,180,85,90+angle*p),A)+
      status('Elapsed',t+' h','Angle',angle+'°',p);
    return instrument('One rotation in '+period+' hours',g,angle/360+' of a turn',
      [['Elapsed hours',t],['Period hours',period],['Turn fraction',angle/360],['Angle',angle+'°']]);
  },
  [deg('One spin takes 24 hours. How far does the marker turn in six hours?',90,'Six hours is a quarter turn.'),spinQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A fictional world turns once every '+n+' hours. Follow its rotation for '+(n*h+n/(r?2:4))+' hours relative to distant stars.',
      count('Completed whole turns?',h,'turns','Only fully completed periods count.'),deg('Remaining angle after those turns?',r?180:90,'Convert the fraction of a period to degrees.'),count('Hours since the last full turn?',n/(r?2:4),'hours','Subtract the duration of the completed turns from elapsed time.'),spinQ(i));
  });

 lesson(12,'The noon angle','Relate axial tilt, latitude and solar altitude without changing the orbital distance.',
  'Sunlight arrives from the left.|Compare an equinox at this latitude.|Cross to the opposite hemisphere.|What changes at the next solstice?',
  make('Can noon sunlight change at fixed orbital distance?', 'Yes, the local surface orientation can change.','No, only distance matters.','Only when the star varies.','Tilt and orbital position change the Sun’s apparent latitude.'),
  make('Does an equinox put the star overhead everywhere?', 'No, overhead at noon occurs on the equator here.','Yes, every latitude becomes tropical.','Only at both poles.','Solar altitude depends on latitude as well as declination.'),
  [ctrl('Season','North summer solstice','Equinox','North winter solstice'),ctrl('Latitude','35° N','35° S')],seq,
  combined+'Tilt is twenty degrees. Solar declination δ is +20°, zero or −20° for the selected orbital position. At local noon solar altitude is 90° − |latitude − δ|. North is positive. The dashed axis is the projection in the noon plane. Ignore atmospheric bending.',
  'Compare the same latitude at opposite solstices and compare both hemispheres at one solstice. Identify the equal-angle case.',
  (a,b,p)=>{
    const d=20*(1-a),phi=b?-35:35,alt=90-Math.abs(phi-d),c=[220,178];
    const g=repeat(4,j=>seg([34,116+41*j],[131,116+41*j],A,3)+pin([34+97*p,116+41*j],A))+
      globe(...c,80)+seg(pos(...c,109,90+d),pos(...c,109,270+d),W,3,'7 5')+
      pin(pos(...c,80,180+d-phi),A)+label(pos(...c,109,90+d)[0]+22,89,'N',W,19)+status('Latitude',phi+'°','Noon altitude',alt+'°',p);
    return instrument('Solar declination '+d+'°',g,'Sunlight from the left',
      [['Latitude',phi+'°'],['Declination',d+'°'],['Noon altitude',alt+'°'],['Orbit distance','Fixed']]);
  },
  [deg('Latitude +35° and declination +20°. Solar altitude at local noon?',75,'The angle from the overhead direction is fifteen degrees.'),seasonQ(1)],
  (i,r)=>{
    const lat=10+i%50,d=2+Math.floor(i/50)+2*(i%5);
    return work('For this ideal noon geometry, latitude is '+(r?-lat:lat)+' degrees and solar declination is '+d+' degrees north. Use ninety minus the absolute latitude difference.',
      deg('Noon altitude?',90-lat+(r?-d:d),'A southern latitude carries a negative sign.'),deg('Angular distance from directly overhead?',lat+(r?d:-d),'Take the absolute difference between latitude and declination.'),seasonQ(i));
  });

 const phaseNote=combined+'The distant Sun is to the left. View the orbit from above. New is toward the Sun. The Moon advances through the lower half of this diagram first. The observer is on the planet. Ignore eclipses and the small perspective correction. The bright fraction is (1 − cos θ) / 2, with θ the angle traveled from new. The sky disk uses a conventional north-up orientation. ';
 function cycleImage(deg,p){
   const at=pos(222,178,94,180+deg);
   return sun(57,178,27)+disk([222,178],94,'none',D,2)+globe(222,178,33)+
      seg([222,178],at,B,2,'5 5')+disk(at,16,'#17243c',B,2)+
      path('M'+at[0]+' '+(at[1]-16)+'a16 16 0 0 0 0 32Z','none',0,'#ffdf9c')+
      pin(pos(222,178,94,180+deg*p),A)+moon(488,178,78,deg);
 }
 lesson(13,'A changing illuminated disk','Relate orbital angle to the visible bright fraction of a moon that remains half lit by a distant star.',
  'The moon lies toward the Sun.|The orbit reveals a half-lit disk.|Follow the other side of the orbit.|What fraction faces us at opposition?',
  make('Does a normal crescent require an eclipse?', 'No, the viewing angle reveals a sliver of the lit side.','Yes, a shadow crosses it each orbit.','Only a changing moon size could do this.','A planet shadow is not required for ordinary phases.'),
  make('At a quarter orbit from new, what portion appears bright?', 'Half the visible disk','One quarter of the disk','All of it','Quarter refers to orbital progress.'),
  [ctrl('Separation','0°','90°','180°'),ctrl('Arc','First half','Second half')],seq,
  phaseNote+'The left map shows the physical illumination. The right disk shows the observer’s view. The first and second halves reverse which side of a half moon appears bright.',
  'Compare both arcs at ninety degrees of separation. Then select opposition and check the full disk. Identify why the visible fraction differs from the physically illuminated hemisphere.',
  (a,b,p)=>{
    const d=b?360-90*a:90*a,f=fraction(d);
    return instrument((b?'Second':'First')+' half   ·   separation '+(a*90)+'°',cycleImage(d,p),phaseName(d)+'   ·   '+f+'% bright',
      [['Arc',b?'Second':'First'],['Separation',90*a+'°'],['Travel from new',d+'°'],['Phase',phaseName(d)],['Bright disk',f+'%']]);
  },
  [pct('At a quarter orbit from new, what percent of the visible disk is bright?',50,'The line of sight is perpendicular to the illumination direction.'),phaseQ(1)],
  (i,r)=>{
    const n=i+3;
    return work('An ideal moon repeats its phases every '+(4*n)+' days. Starting at new, it advances uniformly to '+(r?'opposition':'the first quarter')+'.',
      count('Days elapsed?',n*(r?2:1),'days','Opposition lies halfway through this cycle. The first quarter is one fourth of it.'),pct('Visible disk illuminated?',r?100:50,'Use the viewing angle at the named phase.'),phaseQ(i));
  });

 lesson(14,'Which moon will rise?','Recover lunar appearance and waxing or waning direction from a Sun–planet–moon diagram.',
  'Identify the direction toward the Sun.|Follow the moon around its planet.|Find the matching fraction after full.|Which side of the disk is bright?',
  make('Can the same bright fraction occur twice per cycle?', 'Yes, once waxing and once waning for intermediate fractions.','No, one fraction fixes every angle.','Only if the Moon stops moving.','Equal separations on opposite arcs can give equal fractions.'),
  make('What would help distinguish the two arcs?', 'The direction of change over time','A second measurement of physical radius','A longer telescope','Before full the fraction grows. After full it declines.'),
  [ctrl('Offset from new','45°','90°','135°'),ctrl('Arc','Waxing','Waning')],seq,
  phaseNote+'Choose the shorter angular offset from new and the side of the orbit. Percentages are rounded to whole values. The side shown in the sky can rotate for different observers.',
  'Compare waxing and waning at equal offset. Find two half disks on opposite arcs. Inspect the bright side and predict how the fraction changes next.',
  (a,b,p)=>{
    const offset=45*(a+1),d=b?360-offset:offset;
    return instrument((b?'Waning':'Waxing')+'   ·   '+d+'° from new',cycleImage(d,p),phaseName(d)+'   ·   '+fraction(d)+'% bright',
      [['Offset',offset+'°'],['Traveled',d+'°'],['Fraction bright',fraction(d)+'%'],['Next trend',b?'Decreasing':'Increasing'],['Bright side',b?'Left':'Right']]);
  },
  [Q(1,'A north-up half moon is getting brighter before full. Which phase?', 'First quarter','Last quarter','New','First quarter is the growing half disk.'),waxQ(1),phaseQ(1)],
  (i,r)=>{
    const n=i+4;
    return work('One uniform phase cycle spans '+(4*n)+' hours. The observer sees a half moon '+(r?'after':'before')+' full, measured from the preceding new moon.',
      count('Hours since new?',n*(r?3:1),'hours','A half moon occurs at one quarter or three quarters of the phase cycle.'),
      Q(i,'What comes next?',r?'A smaller bright fraction':'A larger bright fraction',r?'A larger bright fraction':'A smaller bright fraction','A fixed fraction','Use the selected arc relative to full.'),waxQ(i));
  });


 const gravityQ=i=>Q(i,'Which distance belongs in this gravity comparison?', 'Distance from the center of the attracting sphere','Height above a surface alone','Circumference of the orbit','Outside an ideal spherical mass the field falls with the square of center-to-center distance.');
 const keplerQ=i=>Q(i,'At fixed central mass, what sets the period of an ellipse here?', 'Its semimajor axis','Only the closest distance','The size of the orbiting body','Kepler’s third law uses the semimajor axis. Changing the shape at fixed axis does not change this ideal period.');
 const repeatQ=i=>Q(i,'Does a near-integer period ratio alone prove resonant locking?', 'No, the long-term phase behavior also matters.','Yes, one snapshot proves a dynamical resonance.','Yes, whenever the inner moon is brighter.','Commensurate periods suggest where to look. The simplified clocks omit the interactions needed to diagnose dynamical locking.');
 const ratioQ=i=>Q(i,'Why does a period ratio omit the central mass here?', 'Both small worlds orbit the same dominant mass.','The stellar mass never influences any orbit.','All planets have identical orbital speeds.','At common central mass the proportionality constant cancels between the two Kepler relations.');
 const paths=combined+'Use a dominant central mass, negligible orbiting masses and no mutual perturbations. ';
 lesson(21,'A weaker pull farther out','Distinguish the inverse-square field from a simple inverse-distance rule.',
  'Watch the arrow toward the center.|Move the marker twice as far away.|Increase the mass at the center.|Does the pull return to its starting size?',
  make('Does a circular orbit remove gravity?', 'No, gravity curves the path.','Yes, orbiting means zero force.','Only when distance is fixed.','A circular orbit needs acceleration toward the center.'),
  make('Which variable changes the field at a fixed radius?', 'The attracting mass','The marker color','The length of a year on Earth','A larger spherical mass gives a stronger field at the same exterior distance.'),
  [ctrl('Radius','1','2','3'),ctrl('Mass','9','18')],seq,
  paths+'Use normalized gravitational acceleration g = M/r² outside a spherical body. The arrow shows direction only. Radius is measured from the center. The result is acceleration per chosen unit, without a test-body mass factor.',
  'Double the center distance at fixed mass. Double the mass at that distance. Compare both changes to the original field.',
  (a,b,p)=>{
    const r=a+1,m=b?18:9,g=m/(r*r),x=148+128*r;
    const gr=sun(148,174,42)+repeat(3,j=>disk([276+j*128,174],10,'none',D,2))+
      seg([x-25,174],[207,174],A,4)+path('M220 163L207 174L220 185',A,4)+pin([x-25-(x-232)*p,174])+
      globe(x,174,18)+mid(97,'Radius '+r+'   ·   mass '+m,B,22)+mid(265,'Center-directed acceleration',T,22);
    return instrument('Gravity at a marker',gr,'Field strength '+round(g),[['Radius',r],['Central mass',m],['Field',round(g)],['Direction','Toward center']]);
  },
  [units('Use g = M/r² with M = 12 and r = 2. Field strength?',3,'Divide twelve by four.'),gravityQ(1)],
  (i,r)=>{
    const n=i+5,h=2+i%3;
    return work('In normalized units g = M/r². Mass is '+(n*h*h*(r?4:1))+' and the first center distance is '+h+'.'+(r?' Also inspect twice that distance.':''),
      units('First acceleration?',n*(r?4:1),'Divide the mass by the square of the first radius.'),...(r?[units('Acceleration at twice that distance?',n,'Doubling distance divides the field by four.')]:[]),gravityQ(i));
  });
 function ellipse(e,p){
   const a=103,b=a*Math.sqrt(1-e*e),cx=210-a*e;
   let E=2*pi*p;
   for(let j=0;j<8;j++)E-=(E-e*Math.sin(E)-2*pi*p)/(1-e*Math.cos(E));
   return '<ellipse cx="'+cx+'" cy="178" rx="'+a+'" ry="'+b+'" fill="none" stroke="'+B+'" stroke-width="3"/>'+
    seg([cx-a,178],[cx+a,178],D,2,'6 4')+sun(210,178,19)+
    globe(cx+a*Math.cos(E),178-b*Math.sin(E),12);
 }
 lesson(22,'A year around a focus','Compare orbit size with shape and relate the semimajor axis to a year under Kepler’s third law.',
  'A small world circles its star.|Enlarge the orbit around that star.|Stretch the orbit without changing its axis.|Which change lengthens the year?',
  make('Is the star at the geometric center of every ellipse?', 'No, it lies at a focus here.','Yes, every ellipse is a circle.','Only if the planet is massive.','For a circle the two foci coincide.'),
  make('Does greater eccentricity necessarily lengthen the year?', 'No, compare at a fixed semimajor axis.','Yes, any stretch adds one year.','Only when the star is dim.','A change in shape alone need not change the period.'),
  [ctrl('Semimajor axis','1','4','9'),ctrl('Eccentricity','0','0.5')],seq,
  paths+'Set period² = semimajor axis³ in reference units. The orbit is rescaled to fit, with one animated revolution per example. Nonuniform motion on an eccentric path follows Kepler’s equation. The dashed line is the major axis. Closest and farthest distances are a(1 − e) and a(1 + e).',
  'Compare two circle sizes. Change the shape at fixed axis. Inspect the extremes and check which parameter changes the period.',
  (a,b,p)=>{
    const r=[1,4,9][a],e=b/2,t=r**1.5;
    return instrument('Axis '+r+'   ·   eccentricity '+e,ellipse(e,p)+status('Nearest',r*(1-e),'Farthest',r*(1+e),p),'Period '+t,
      [['Semimajor axis',r],['Eccentricity',e],['Nearest',r*(1-e)],['Farthest',r*(1+e)],['Period',t]]);
  },
  [periods('Period squared equals axis cubed. What period goes with semimajor axis four?',8,'The square root of sixty-four is eight.'),keplerQ(1)],
  (i,r)=>{
    const n=i+2,a=n*n;
    return work('For a small world orbiting this star use period squared = axis cubed. '+(r?'The closest and farthest distances are '+(a/2)+' and '+(1.5*a)+'. Their mean is the semimajor axis.':'The semimajor axis is '+a+'.'),
      periods('Orbital period?',n**3,'Take the positive square root of the cubed semimajor axis.'),keplerQ(i));
  });

 function clockwork(inner,outer,p){
   const r=108*(outer/inner)**(2/3),c=[183,178];
   return disk(c,108,'none',D,3)+disk(c,r,'none',V,2)+sun(...c,19)+
     globe(...pos(...c,r,360*inner*p),9)+globe(...pos(...c,108,360*outer*p),12,'#ad7142');
 }
 lesson(23,'When the clocks align','Relate integer orbit counts to a repeated configuration and distinguish period matching from dynamical proof.',
  'The moons start on one side.|Their clocks run at different rates.|Watch another interval of paired turns.|Can a repeated pattern establish resonance?',
  make('Which moon completes more circuits in these examples?', 'The inner moon','The outer moon','Both always tie','Under Kepler’s law the smaller circular orbit has a shorter period.'),
  make('Does one alignment prove a stable resonance?', 'No, phase behavior over time matters.','Yes, any alignment proves resonance.','Only if both objects are bright.','The demonstration compares ideal clocks without mutual gravitational forcing.'),
  [ctrl('Turns per cycle','2 and 1','3 and 2','4 and 3'),ctrl('Cycles','1','2')],seq,
  paths+'The moons begin aligned. A cycle ends when both return to those starting directions. The ratio is given as inner turns then outer turns in one common cycle. The period ratio is the inverse turn-rate ratio. Each animation spans all selected cycles.',
  'Compare turn counts after one and two cycles. Verify that more turns correspond to a shorter period. Explain why the illustration alone cannot prove resonance.',
  (a,b,p)=>{
    const k=b+1,x=(a+2)*k,y=(a+1)*k;
    return instrument(k+(k===1?' shared cycle':' shared cycles'),clockwork(x,y,p)+status('Inner turns',x,'Outer turns',y,p),'Turn counts '+x+' to '+y,
      [['Cycles',k],['Inner turns',x],['Outer turns',y],['Outer / inner period',(a+2)+' / '+(a+1)]]);
  },
  [count('The inner moon makes three turns for every two outer turns. How many inner turns accompany six outer turns?',9,'turns','Three common cycles produce nine inner turns.'),repeatQ(1)],
  (i,r)=>{
    const n=i+3,k=r?3:2;
    return work('During one common return the inner moon makes '+(k+1)+' circuits while the outer moon makes '+k+'. Track '+n+' complete return intervals.',
      count('Inner turns?',n*(k+1),'turns','Use the inner count per interval.'),count('Outer turns?',n*k,'turns','Both clocks use the same elapsed time.'),repeatQ(i));
  });

 lesson(24,'Two orbits, one clock','Predict the outer year and count the inner returns during that year for two planets sharing a star.',
  'Time two worlds against one reference.|Widen the gap between their orbits.|Compare around a heavier central star.|Does the ratio of years change?',
  make('Should we compare orbit sizes or planet sizes?', 'Orbit sizes measured by semimajor axes','The planets’ physical diameters','The star’s apparent color only','Planetary radii do not appear in this period relation.'),
  make('How does a higher central mass affect both years at fixed axes?', 'Both years shorten.','Both years lengthen.','Only the outer year changes.','The gravitational time scale decreases with increasing central mass.'),
  [ctrl('Axis pair','1 and 4','1 and 9','4 and 9'),ctrl('Star mass','1','4')],seq,
  paths+'Use P² = a³ / M. For each circular orbit, a is radius and M the shared mass. Compare complete and fractional turns. The diagram shows both worlds over one inner period. The footer gives the outer-to-inner period ratio.',
  'Compare the two periods, then change star mass without changing either axis. Use the last pair to find a non-integer number of inner turns per outer year.',
  (a,b,p)=>{
    const [x,y]=[[1,4],[1,9],[4,9]][a],m=b?4:1,t=x**1.5/Math.sqrt(m),u=y**1.5/Math.sqrt(m);
    const g=disk([173,179],106,'none',B,2)+disk([173,179],106*x/y,'none',V,2)+sun(173,179,5)+
      disk(pos(173,179,106*x/y,360*p),4,T,'none')+globe(...pos(173,179,106,360*p*t/u),10)+status('Inner period',t,'Outer period',u,p);
    return instrument('Axes '+x+' and '+y+'   ·   mass '+m,g,'Outer / inner period   ·   '+u/t,
      [['Axis pair',list([x,y])],['Star mass',m],['Inner period',t],['Outer period',u],['Inner turns per outer year',u/t]]);
  },
  [periods('Same star. Outer axis is four times the inner axis. Inner period is three. Outer period?',24,'The period multiplier is eight.'),ratioQ(1)],
  (i,r)=>{
    const n=i+4,h=r?9:4;
    return work('Two small worlds orbit one star. The outer semimajor axis is '+h+' times the inner one. The inner period is '+n+'. Use Kepler’s third law.',
      periods('Outer period?',n*h**1.5,'Raise the axis ratio to three halves and multiply by the inner period.'),count('Inner turns per outer year?',h**1.5,'turns','Divide the outer period by the inner one.'),ratioQ(i));
  });

 const diskQ=i=>Q(i,'What does the illustrated ice line mark?', 'A model boundary where water ice can persist as a solid','A permanent fixed edge of every planetary system','The maximum possible size of a planet','Different materials condense under different conditions. A disk evolves, and solid material can move.');
 const growthQ=i=>Q(i,'Why might a collision fail to grow a world by its full incoming mass?', 'Some material can escape or fragment.','Every collision creates new mass.','The larger object must always be destroyed.','This bookkeeping model tracks retained and lost material separately. Real collisions have many outcomes.');
 const layersQ=i=>Q(i,'What is needed for dense and light components to separate here?', 'Enough internal mobility for material to redistribute','A change in total mass by definition','An atmosphere made of pure oxygen','A mobile interior permits gravity-driven segregation. A rigid mixture may preserve earlier structure.');
 const formationQ=i=>Q(i,'Why is a world’s present distance alone insufficient to infer its history?', 'The disk evolves and a planet can migrate.','Every planet formed exactly where it is now.','All worlds receive the same fraction of gas.','Timing, composition, mobility and gas availability matter. This is one simplified growth pathway.');
 function particles(radii,snow,p){
   const x=181,y=176;
   return repeat(4,j=>disk([x,y],36+23*j,'none',D,15))+
     repeat(80,j=>{
       const r=29+(j*37)%85,a=j*147+p*80*(30/r)**1.5;
       return disk(pos(x,y,r,a),1+j%3,r>=snow?T:A,'none');
     })+disk([x,y],snow,'none',B,2)+sun(x,y,17)+pin(pos(x,y,radii,-28),W);
 }
 lesson(31,'An evolving ice line','Compare where water ice can persist as a young disk cools while distinguishing condensation from a finished planet.',
  'Dust travels through a warm disk.|Inspect material farther from the star.|The cooling disk moves a boundary.|Where can water now remain solid?',
  make('Must the ice line stay at a fixed distance?', 'No, disk temperatures change.','Yes, every star has one permanent radius.','Only when a planet already exists.','The temperature profile evolves.'),
  make('Can refractory grains persist where water ice cannot?', 'Yes, the condensation conditions differ.','No, every material freezes together.','Only if no star is present.','The illustration treats its inner grain population as refractory solids.'),
  [ctrl('Marker radius','2','4','6'),ctrl('Disk phase','Warm','Cool')],seq,
  combined+'The water ice boundary in this toy disk lies at five distance units early and three after cooling. At or beyond it, ice may persist alongside rocky grains. The model assumes refractory grains remain solid throughout the displayed region. It omits pressure effects and transport.',
  'Inspect radius four before and after cooling. Compare the inner and outer zones. Identify what can change without moving the marker.',
  (a,b,p)=>{
    const r=2+2*a,s=b?3:5,ice=r>=s;
    return instrument('Disk   ·   '+(b?'cooler':'warmer'),particles(18*r,18*s,p)+status('Radius',r,'Ice line',s,p),ice?'Rock and ice possible':'Refractory solids only',
      [['Marker radius',r],['Ice line',s],['Ice possible',bool(ice)],['Distance beyond line',r-s]]);
  },
  [Q(1,'An ice line moves from five to three. What happens at radius four in this model?', 'Ice becomes possible.','All solids vanish.','Nothing changes there.','The marker moves from the hot side to the cool side of the boundary.'),diskQ(1)],
  (i,r)=>{
    const n=2*i+8,h=i%3+2;
    return work('The original ice boundary is '+n+' distance units from a star. Cooling moves it inward '+h+' units. A stationary marker is at radius '+(r?n-h-1:n-1)+'. Ice is possible at or beyond the new boundary.',
      count('New boundary radius?',n-h,'distance units','Subtract the inward shift.'),count('Marker radius minus new boundary?',r?-1:h-1,'distance units','Positive means outside the line.'),
      Q(i,'Ice possible there after cooling?',r?'No':'Yes',r?'Yes':'No','No criterion given','Compare the marker radius with the new boundary.'),diskQ(i));
  });

 lesson(32,'An incomplete merger','Follow a mass ledger through a collision and distinguish accreted material from material that escapes.',
  'A small body approaches a larger one.|Another collision brings more material.|Some debris leaves the combined body.|How much mass remains in orbiting debris?',
  make('Does a merger have to retain every fragment?', 'No, some fragments can leave the growing body.','Yes, every encounter sticks completely.','Only if both bodies have identical radii.','Distinguish material retained in the assembled body from material elsewhere.'),
  make('What stays constant in this closed ledger?', 'Mass of the body plus tracked debris','Radius of the body','Count of solid fragments','Every unit goes into the remnant or the tracked debris.'),
  [ctrl('Incoming mass','2','4','6'),ctrl('Retained','All','Half')],seq,
  combined+'A starting body of mass eight retains either all or half the incoming mass. The rest enters a separate orbiting debris account. Ignore erosion of the target, later impacts and material leaving the system. The diagram illustrates bookkeeping rather than collision dynamics.',
  'Compare a complete merger and partial retention for the same incoming mass. Check the remnant plus debris against the initial total.',
  (a,b,p)=>{
    const incoming=2+2*a,kept=b?incoming/2:incoming,lost=incoming-kept;
    const g=globe(165,181,58+kept*2*p,'#a67751')+
      repeat(incoming,j=>disk([320-p*(j<kept?142:30),104+29*j+p*(j<kept?76-29*j:0)],8,j<kept?T:A,K,2))+
      status('Final body',8+kept,'Debris',lost,p);
    return instrument('Start 8   ·   incoming '+incoming,g,'Total tracked mass '+(8+incoming),
      [['Incoming',incoming],['Retention',b?'Half':'All'],['Remnant',8+kept],['Debris',lost],['Total',8+incoming]]);
  },
  [mass('A body of eight keeps half of six incoming mass units. Final mass?',11,'Three units join the original eight.'),growthQ(1)],
  (i,r)=>{
    const n=i+8,h=2+i%3;
    return work('A body of mass '+n+' retains '+(r?'one quarter':'half')+' of an incoming mass of '+(4*h)+'. The rest remains in tracked debris.',
      mass('Final body mass?',n+h*(r?1:2),'Add the retained part only.'),mass('Debris mass?',h*(r?3:2),'Subtract retained material from incoming mass.'),growthQ(i));
  });

 lesson(33,'Inside a layered world','Distinguish redistribution from growth in an idealized differentiated interior.',
  'Two kinds of material begin mixed.|Change how much dense material is present.|Let mobile material separate by density.|Did the world gain any mass?',
  make('Can layering occur at fixed mass?', 'Yes, existing material can redistribute.','No, a planet must gain a new layer from space.','Only if the core is empty.','Differentiation reorganizes material already present.'),
  make('Does the displayed core radius measure the mass fraction?', 'No, the cutaway is qualitative.','Yes, radius is always proportional to mass.','Only if the core is dense.','Converting a mass fraction into a radius requires a density model.'),
  [ctrl('Dense mass','2','4','6'),ctrl('Interior','Mixed','Separated')],seq,
  combined+'A twelve-unit body has dense and light components. The mobile end state assigns all dense material to a core and all lighter material to the outer region. The mixed view highlights representative dense parcels. The core size is schematic, without pressure or density profiles.',
  'Track both materials from mixture to layers. Compare the central mass with the total. Identify which property changes and which stays fixed.',
  (a,b,p)=>{
    const n=2+2*a;
    const g=disk([177,180],105,'#755038',A,5)+disk([177,180],93,'#be8146',A,2)+
      (b?disk([177,180],27+6*n,'#32445a',B,3):'')+
      repeat(n,j=>disk(pos(177,180,b?12+n*2:40+13*(j%4),j*360/n+p*35),10,'#26374d',B,2))+
      status('Dense mass',n,'Light mass',12-n,p);
    return instrument(b?'Separated interior':'Mixed interior',g,b?'Dense component in the core':'No distinct core',
      [['State',b?'Separated':'Mixed'],['Dense',n],['Light',12-n],['Total',12],['Distinct core mass',b?n:'None']]);
  },
  [mass('A world of twelve mass units has three dense units. How much lighter material remains after separation?',9,'The two materials sum to twelve.'),layersQ(1)],
  (i,r)=>{
    const n=i+7,h=2+i%3;
    return work('A world of mass '+(n+2*h)+' contains '+(2*h)+' units of dense material. '+(r?'Half':'All')+' of that dense component settles into a distinct core. Nothing enters or leaves.',
      mass('Core mass?',r?h:2*h,'Use the fraction of the dense component that settles.'),mass('Mass outside the core?',n+(r?h:0),'Subtract the core from the fixed total.'),layersQ(i));
  });
 lesson(34,'A core before the gas fades','Compare two growth histories under an explicit simplified rule for acquiring a large envelope.',
  'A young core gathers solid material.|A larger core reaches our model threshold.|The gas supply can end early.|Which histories permit a massive envelope?',
  make('Does a large core alone guarantee a massive gas envelope?', 'No, the gas supply and timing also matter.','Yes, a large core creates gas automatically.','Only the orbital direction matters.','A possible capture pathway requires a supply of gas.'),
  make('Do these model cutoffs apply to every planet?', 'No, they are teaching assumptions.','Yes, they are universal measured values.','Only at the current orbit of Earth.','Core growth and gas acquisition are complex and other formation pathways exist.'),
  [ctrl('Solid core','3','6','9'),ctrl('Gas supply','Present','Dispersed')],seq,
  combined+'In a deliberately simple core-accretion scenario, a core of at least six units can gain a twelve-unit envelope only while gas is available. Other cases retain their solid mass alone. This compares a solid-dominated world with an envelope-rich one. Neither the threshold nor the gain is a physical constant.',
  'Compare small and large cores while gas remains. Hold the large core fixed and change timing. Explain why mass and timing both matter.',
  (a,b,p)=>{
    const c=3+3*a,g=!b&&c>=6?12:0;
    const gr=(g?repeat(4,j=>disk([174,180],102-j*9,'#6aace22e',B,1)):'')+globe(174,180,23+3*c,'#b37443')+
      status('Solid',c,'Envelope',g,p);
    return instrument(b?'Gas already dispersed':'Gas available',gr,g?'Envelope-rich world':'Solid-dominated world',
      [['Gas supply',b?'Dispersed':'Present'],['Core',c],['Envelope',g],['Final mass',c+g]]);
  },
  [mass('A core of six reaches the stated gate while twelve gas units remain available for capture. Total after capture?',18,'The envelope joins the existing core.'),formationQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2,early=(i%2===0)!==r;
    return work('An ideal core has '+n+' mass units. A temporary envelope of '+h+' units can be captured if the core reaches '+(n-1)+' before the gas disperses. It reaches the required size '+(early?'before':'after')+' dispersal. The core keeps all its solid mass.',
      mass('Final mass under this rule?',n+(early?h:0),'Check both the threshold and the timing.'),mass('Gas retained?',early?h:0,'No gas remains for capture after dispersal.'),formationQ(i));
  });

 const scarsQ=i=>Q(i,'What must be comparable before using crater density as a relative-age clue?', 'Impact exposure, preservation and the detection threshold','Only the color of each surface','Only the total area of the entire planet','Count craters per area under similar conditions. Burial, erosion or different detection limits can change the record.');
 const coverQ=i=>Q(i,'Why is a flow covering a pre-existing rim younger than that rim?', 'The rim had to exist before it could be buried.','Every smooth surface is necessarily younger than every crater.','Burial measures the exact eruption date.','Superposition gives a relative order for the features in contact. It does not give elapsed years.');
 const cutQ=i=>Q(i,'What follows when a channel clearly cuts across a rim?', 'That cut is younger than the affected part of the rim.','It gives the exact age in years.','It proves liquid water was the only possible cause.','Crosscutting orders the events without identifying a unique erosional agent.');
 const sequenceQ=i=>Q(i,'Can the sequence determine the duration between events?', 'No, relative order alone supplies no absolute clock.','Yes, one overlap always equals a century.','Only if there are three events.','A chronology based on contacts can show before and after. Absolute ages need other evidence.');
 const fieldBase=()=>rect(22,68,331,222,17,'#594544','#997b77',2)+
   repeat(65,j=>disk([45+j*37%284,84+j*71%191],1+j%3,j%2?'#80675d':'#362e3b','none'));
 const crater=(x,y,r)=>disk([x,y],r,'#946b57','#251f28',3)+disk([x-1,y-2],r*.86,'#47313a','#e5b287',2)+
    disk([x-r*.13,y-r*.14],r*.56,'#684741','none')+disk([x+2,y+3],r*.18,'#a97b62','none');
 const lava=()=>
    path('M30 86Q138 106 163 142T268 192Q310 227 340 267L337 285Q261 240 206 231T120 172Q62 155 30 151Z','#e49258',3,'#8f4738')+
    path('M37 114Q142 145 159 176T242 213Q288 220 327 272','#ffba63',6)+
    path('M41 137Q104 149 124 170T180 212','#de7340',4);
 const valley=()=>
   path('M213 78Q160 107 202 145T184 213Q157 231 108 282','#3a2533',23)+
   path('M213 78Q160 107 202 145T184 213Q157 231 108 282','#d1bb9d',14)+
   path('M213 78Q160 107 202 145T184 213Q157 231 108 282','#493a49',7);
 const cuts=[()=>crater(193,173,77),lava,valley];
 const events=['Impact','Lava','Channel'];
 const paint=xs=>fieldBase()+xs.map(j=>cuts[j]()).join('');
 const geo='This synthetic terrain is viewed from above. A continuous feature covering or cutting an older feature is younger at that contact. The double rim is an impact crater. The orange band is a lava flow. A narrow pale-edged line is a channel. ';
 lesson(41,'Count a comparable area','Compare crater densities over equal-sized tiles and recognize a detection threshold as a source of bias.',
  'Inspect the first tile of terrain.|A second tile holds more impacts.|Hide the smaller crater rims.|Does the evidence for age change?',
  make('Is a raw crater count enough across differently sized regions?', 'No, compare counts per area.','Yes, every area is identical.','Only if both have atmosphere.','A larger sample area can contain more craters even at equal density.'),
  make('Can image quality change the apparent count?', 'Yes, a faint small rim might go unseen.','No, every instrument resolves every crater.','Only if the ground moves.','Compare a common size range and detection limit.'),
  [ctrl('Tile','A','B','C'),ctrl('Resolve','All rims','Large only')],seq,
  geo+'Each tile covers two equal area units. A has two large and two small craters, B has two large and six small, C has four large and two small. Large only hides the smaller rims. Assume equal impact flux and preservation only for this comparison.',
  'Compare A with B at both detection settings. Find a pair that looks different at first but ties when small rims are hidden.',
  (a,b,p)=>{
    const large=[2,2,4][a],small=b?0:[2,6,2][a],k=large+small;
    const g=fieldBase()+repeat(k,j=>crater(73+76*(j%4),126+103*Math.floor(j/4),j<large?29:15))+
      status('Visible rims',k,'Per area',k/2,p);
    return instrument('Tile '+'ABC'[a]+'   ·   '+(b?'large only':'all sizes'),g,'Two area units',
      [['Tile','ABC'[a]],['Resolution',b?'Large':'All'],['Visible',k],['Area',2],['Per area',k/2]]);
  },
  [count('Twelve detectable rims across three area units. Density?',4,'craters per area','Divide count by area.'),scarsQ(1)],
  (i,r)=>{
    const n=i+5,h=2+i%3;
    return work('A map spans '+h+' area units. It has '+(n*h)+' large craters and '+(h*2)+' smaller ones. '+(r?'Only large rims are resolved.':'Every rim is resolved.'),
      count('Visible density?',n+(r?0:2),'craters per area','Count only detectable craters before dividing by area.'),scarsQ(i));
  });
 lesson(42,'A flow across the rim','Use the continuity of a lava margin or impact rim to infer which formed later.',
  'Find the older circular structure.|A new flow covers its edge.|Reverse the order of the events.|Which feature stays continuous across the contact?',
  make('Must the lava flow always be youngest?', 'No, an impact can happen after emplacement.','Yes, all flows are recent.','Only if it has a bright color.','The contact, not the feature type, establishes which is younger.'),
  make('Can resurfacing conceal impact history?', 'Yes, a flow can hide earlier rims.','No, every old scar remains visible.','Only a second impact can cover a rim.','Visible craters can undercount all past impacts.'),
  [ctrl('Stage','Older only','Both','Trace contact'),ctrl('First','Impact','Lava')],seq,
  geo+'Compare the original surface with a later overprint. Trace contact adds rings at the crossover region. In this map the impact also deposits a continuous rim wherever it occurs.',
  'Add a flow over the rim. Reverse the first event and inspect which edge interrupts the other. Recover the order without using surface color as an age scale.',
  (a,b,p)=>{
    const order=[b,1-b].slice(0,a?2:1),mark=a===2?disk([123,164],31,'none',T,3)+disk([255,216],31,'none',T,3):'';
    return instrument(['Older feature','Both features','Trace contact'][a],paint(order)+mark+status('First',events[b],'Second',a?events[1-b]:'Pending',p),
      a?'Younger   ·   '+events[1-b]:'One visible feature',
      [['Stage',a+1],['First',events[b]],['Second',a?events[1-b]:'Pending'],['Continuous edge',a?events[1-b]:'No contact']]);
  },
  [coverQ(1)],(i,r)=>{
    const n=i+5,h=i%3+2;
    return work('A mapped flow buries portions of '+n+' impact rims. Another '+h+' complete rims clearly overprint the flow. No feature is counted twice.'+(r?' A further two rims are recognized beneath the flow.':''),
      count('Mapped impacts older than this flow?',n+(r?2:0),'impacts','Rims under the flow already existed at emplacement.'),count('Impacts after the flow?',h,'impacts','Rims superposed on the flow formed later.'),coverQ(i));
  });
 lesson(43,'A channel cuts the terrain','Read a crosscutting relationship and separate evidence of erosion from speculation about the agent.',
  'Start with an unbroken surface feature.|A channel now cuts through it.|Try the same cut across lava.|Could a later event bury the channel?',
  make('Can a channel establish the presence of liquid water by itself?', 'No, more evidence is needed about the process.','Yes, every channel is a river.','Only on a rocky world.','Several processes can create channel-like features.'),
  make('What if a later deposit covers a channel?', 'That segment of the channel predates the covering deposit.','The channel must be youngest everywhere.','The cover gives an exact date.','A clear local contact sets a relative order.'),
  [ctrl('View','Before cut','Channel later','Channel earlier'),ctrl('Surface','Crater','Lava')],seq,
  geo+'The narrow feature represents an erosional cut of unspecified origin. For Channel earlier the surface feature overlies the cut. Only the mapped local relation is being inferred.',
  'Inspect the channel where it interrupts the impact rim. Compare it with lava above and below the cut. Distinguish the older feature in each arrangement.',
  (a,b,p)=>{
    const order=[[b],[b,2],[2,b]][a];
    return instrument(['Before cut','Cut on top','Cut covered'][a],paint(order)+status('Surface',events[b],'Later',a?events[order[1]]:'Pending',p),
      a?events[order[0]]+' came first':'No relative order yet',
      [['Surface',events[b]],['View',a+1],['From oldest',list(order.map(j=>events[j]))],['Younger',a?events[order[1]]:'Pending']]);
  },
  [cutQ(1)],(i,r)=>{
    const n=i+6,h=i%3+2;
    return work('A channel crosses '+(n+h)+' individually mapped units. Exactly '+h+' units cover the channel. It clearly incises all remaining units.'+(r?' A survey identifies two more units incised by that channel.':''),
      count('Units demonstrably older than the cut?',n+(r?2:0),'units','Subtract units that cover the channel and include any further incised units.'),cutQ(i));
  });
 const sequences=[[0,1,2],[1,2,0],[2,0,1]];
 lesson(44,'Reconstruct the crater field','Rebuild a three-event surface history and check that each proposed event order fits both visible contacts.',
  'A crater forms on the plain.|An orange flow overlaps the rim.|A channel cuts through both features.|What changes in a different history?',
  make('Does every contact need to agree with the proposed history?', 'Yes, each unambiguous contact constrains the order.','No, use only the largest crater.','Only the brightest feature matters.','An internally consistent story must fit all mapped relations.'),
  make('Can ordering three features give their ages in years?', 'No, the intervals are unspecified.','Yes, add one year per event.','Only when the impact is oldest.','Relative sequence and absolute ages are different.'),
  [step('Events visible','1','2','3'),ctrl('History','A','B','C')],[[0,0],[1,0],[2,0],[2,1]],
  geo+'Reveal the history one event at a time. At the final step, compare the interruptions at each intersection before consulting the order in the readings. The three histories use the same geometry.',
  'Rebuild history A. Keep all three events visible and switch to B and C. Identify the most recent event and explain which two contacts constrain the middle one.',
  (a,b,p)=>{
    const order=sequences[b].slice(0,a+1).map(j=>events[j]);
    return instrument('History '+'ABC'[b]+'   ·   stage '+(a+1),paint(sequences[b].slice(0,a+1))+status('First',order[0],'Latest',order[a],p),
      order.join(' → '),[['History','ABC'[b]],['Stage',a+1],['From oldest',list(order)],['Youngest',order[a]]]);
  },
  [Q(1,'Lava covers the rim. A channel cuts the lava. Which is oldest?', 'Impact','Lava','Channel','The rim existed before the lava, which preceded the cut.'),sequenceQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2,older=r?'Flow covers channel.':'Channel cuts flow.';
    return work('A flow partly covers '+n+' old craters. '+older+' An additional '+h+' impacts overprint both the flow and channel. None of the two groups overlap.',
      count('Mapped impacts known to be younger than the flow?',h,'impacts','The second group lies on the flow.'),count('Total mapped impacts?',n+h,'impacts','The two groups are disjoint.'),
      Q(i,'Which is later, channel or flow?',r?'Flow':'Channel',r?'Channel':'Flow','Undetermined','A unit overlying another is later. A cut must postdate the unit it cuts.'),sequenceQ(i));
  });

 const flux=(ask,n,why)=>count(ask,n,'flux units',why,'Compare incoming and outgoing energy per unit area and time.');
 const budgetQ=i=>Q(i,'Why divide the beam flux by four for a spherical global mean?', 'The intercepting disk has one quarter of the sphere’s area.','Only a quarter of the surface ever faces the star.','Every atmosphere reflects three quarters of the light.','Incoming power crosses a disk of area πR². The global mean uses surface area 4πR².');
 const blanketQ=i=>Q(i,'Why can the surface emit more than the absorbed sunlight?', 'The idealized layer also returns infrared energy downward.','The atmosphere creates energy.','All reflected sunlight heats the ground.','The surface receives sunlight and downward infrared. At equilibrium the whole planet still returns the absorbed energy to space.');
 const escapeQ=i=>Q(i,'Why does this comparison fall short of predicting atmospheric lifetime?', 'Real gases have a range of speeds and several escape processes.','One molecule always sets the fate of a whole atmosphere.','Gravity has no effect on escape.','The idealized speed threshold applies only to an isolated trajectory. A population and its surroundings require more information.');
 const heatQ=i=>Q(i,'Can a present-day balance determine all past heat storage?', 'No, earlier imbalances also contribute to stored energy.','Yes, current balance erases history.','Only the most recent year matters.','Integrate the imbalance over time. A present zero only indicates no current change under the stated budget.');
 function radiation(incoming,reflected,outgoing,back,p){
   const arrow=(x,y,to,c,width)=>{
     const d=Math.sign(to-y);
     return seg([x,y],[x,to],c,width)+path('M'+(x-10)+' '+(to-12*d)+'L'+x+' '+to+'L'+(x+10)+' '+(to-12*d),c,4)+pin([x,y+p*(to-y)],W);
   };
   return sun(73,99,20)+path('M26 272Q190 198 343 272L343 292H26Z',T,3,'#144655')+
    (back?rect(114,147,205,21,8,'#463957',V,3):'')+
    arrow(75,133,244,A,5)+(reflected?arrow(132,232,88,B,4):'')+
    arrow(234,227,82,P,5)+(back?arrow(290,169,236,V,4):'')+
    label(180,282,'Surface',W,20)+status('Absorbed',incoming-reflected,'To space IR',outgoing,p);
 }
 const equilibrium='Use global mean fluxes in a normalized system. Incoming stellar beam S is shared over the entire sphere. Mean absorbed sunlight is S(1 − albedo)/4. Assume a uniform black surface with emission 100 × T⁴ in reference units. ';
 lesson(51,'Light that stays','Compute reflected and absorbed energy and compare equilibrium temperatures under a simple global radiation balance.',
  'Light reaches the planetary surface.|A brighter world reflects more away.|The star now supplies more energy.|What changes the temperature at balance?',
  make('Does all intercepted light heat the world?', 'No, a fraction can be reflected.','Yes, reflection adds heat.','Only in circular orbits.','Albedo measures the fraction reflected.'),
  make('What does radiative equilibrium require?', 'Equal average absorbed and outgoing energy fluxes','Zero emission to space','A fixed visible color','With no other heat source or sink, a steady energy store requires matching fluxes.'),
  [ctrl('Albedo','0','0.25','0.5'),ctrl('Beam flux','400','800')],seq,
  equilibrium+'There is no atmosphere or internal heat. At balance set surface emission equal to absorbed sunlight and take a fourth root. The downward gold arrow denotes incoming light, blue upward reflection and pink outgoing infrared. Arrow widths are schematic.',
  'Compare dark and reflective surfaces under the same light. Then double the incoming flux. Find two settings that give equal equilibrium temperatures.',
  (a,b,p)=>{
    const f=b?800:400,r=a/4,ref=r*f/4,net=f/4-ref,t=round((net/100)**.25);
    return instrument('Beam '+f+'   ·   albedo '+r,radiation(f/4,ref,net,0,p),'Relative temperature '+t,
      [['Beam flux',f],['Albedo',r],['Mean reflected',ref],['Mean absorbed',net],['Equilibrium T',t]]);
  },
  [flux('Beam 400, albedo one quarter. Global mean absorbed flux?',75,'A quarter is reflected. Average the remainder over four times the intercepting area.'),budgetQ(1)],
  (i,r)=>{
    const n=i+6,h=r?.5:.25;
    return work('Beam flux is '+(16*n)+'. A spherical world reflects '+(h*100)+' percent. Share the beam over four times the intercepting area.',
      flux('Global mean reflected flux?',4*n*h,'Apply the reflectivity to the average incoming flux.'),flux('Global mean absorbed flux?',4*n*(1-h),'Absorption is what remains after reflection.'),budgetQ(i));
  });

 lesson(52,'An infrared return path','Compare surface emission with outgoing radiation at the top of a one-layer model atmosphere.',
  'Start with a world without absorption aloft.|A layer absorbs some infrared energy.|Sunlight still reaches the surface.|Where does the downward radiation come from?',
  make('Does an infrared-absorbing layer create energy?', 'No, it redistributes energy between surface and space.','Yes, every absorbed photon is doubled.','Only in a thick atmosphere.','Energy balance includes both directions of atmospheric emission.'),
  make('At equilibrium, must surface emission equal emission to space?', 'Not when some infrared energy returns downward.','Yes, always.','Only for cold stars.','Distinguish the surface budget from the whole-planet budget.'),
  [ctrl('Absorbed IR fraction','0','0.5','1'),ctrl('Absorbed sunlight','60','120')],seq,
  'This ideal layer transmits all sunlight and absorbs fraction e of infrared from a black surface. At steady state it emits the absorbed infrared equally upward and downward. Surface emission F = absorbed sunlight / (1 − e/2). The violet arrow shows the downward return. No convection, clouds or other layers are modeled.',
  'Compare no return with partial absorption. At full infrared absorption check whether the surface and upper-atmosphere fluxes obey different balances.',
  (a,b,p)=>{
    const e=a/2,s=b?120:60,out=s/(1-e/2),back=out*e/2;
    return instrument('IR fraction '+e+'   ·   sunlight '+s,radiation(s,0,out-back,back,p),'Surface '+out+'   ·   downward '+back,
      [['Absorbed sunlight',s],['IR fraction',e],['Surface emission',out],['Downward IR',back],['Outgoing to space',out-back]]);
  },
  [flux('The surface absorbs sixty from sunlight plus twenty from the layer. Equilibrium surface emission?',80,'Both inputs must be balanced at the surface.'),blanketQ(1)],
  (i,r)=>{
    const n=i+6,h=r?.5:1;
    return work('A layer absorbs '+(h*100)+' percent of surface infrared and returns half of what it absorbs. Sunlight absorbed at the surface is '+(3*n)+'. Both surface and layer are at equilibrium.',
      flux('Surface emission?',r?4*n:6*n,'Divide solar absorption by one minus half the IR absorption fraction.'),flux('Downward return?',r?n:3*n,'Multiply surface emission by the absorption fraction and halve it.'),blanketQ(i));
  });

 lesson(53,'An escape comparison','Compare an outward marker speed with an ideal escape speed and identify the limits of this single-particle picture.',
  'Compare speed with the escape threshold.|A more massive world changes that threshold.|A faster marker travels outward.|Can one path predict atmospheric loss?',
  make('At fixed radius, what increases the escape speed?', 'Greater planetary mass','A different drawing color','A longer clock display','An outward trajectory must overcome a deeper gravitational potential.'),
  make('Can a single trajectory predict gas loss over millions of years?', 'No, an atmosphere contains a distribution of speeds.','Yes, every molecule must share that speed.','Only for giant planets.','Escape also depends on surroundings, temperature and other processes.'),
  [ctrl('Planet mass','1','4','9'),ctrl('Outward speed','1.5','2.5')],seq,
  paths+'The distance from the planet center is one reference radius. Speed is scaled to the escape speed of a reference planet, so the threshold is √(mass / radius). Model one outward particle with no further collisions, no other bodies and no drag. A speed at least the threshold is unbound. The arrow is a comparison, not a timed orbit.',
  'Keep speed fixed while changing mass. Compare a faster marker at the middle mass and then the largest mass. Decide whether seeing one escape establishes rapid atmospheric loss.',
  (a,b,p)=>{
    const m=(a+1)**2,v=b?2.5:1.5,esc=Math.sqrt(m);
    const g=globe(131,179,63)+disk([131,179],87,'none',V,3)+seg([218,179],[218+49*v,179],A,5)+
      pin([218+49*v*p,179],A)+status('Escape speed',esc,'Marker speed',v,p);
    return instrument('Mass '+m+'   ·   radius 1',g,v>=esc?'Unbound trajectory':'Bound trajectory',
      [['Mass',m],['Speed',v],['Escape speed',esc],['Unbound',bool(v>=esc)]]);
  },
  [units('At radius one, the reference mass ratio is nine. Escape speed ratio?',3,'Take the square root of nine.'),escapeQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Escape speed ratio is the square root of mass ratio divided by radius ratio, with the division inside the root. Mass ratio '+(n*n*h)+', radius ratio '+h+', outward speed ratio '+(n+(r?-1:1))+'. Ignore further forces except that planet’s gravity.',
      units('Escape speed ratio?',n,'Divide the mass ratio by the radius ratio before taking the square root.'),
      Q(i,'Is the marker unbound?',r?'No':'Yes',r?'Yes':'No','Cannot tell under the stated rules','Compare outward speed with the escape threshold.'),escapeQ(i));
  });

 lesson(54,'Two thermal histories','Recover cumulative storage from energy imbalances and compare ideal temperatures under different heat capacities.',
  'Two records end in balance.|The earlier energy budgets differ.|Change how much energy raises temperature.|Can today’s balance recover the full history?',
  make('Does zero current imbalance imply no past warming?', 'No, earlier gains may remain stored.','Yes, the past is erased immediately.','Only when the last step is positive.','A balance describes current change.'),
  make('How does a larger heat capacity alter this response?', 'The same energy change causes a smaller temperature change.','It always raises the net input.','It forces zero outgoing radiation.','Divide accumulated energy change by heat capacity.'),
  [ctrl('History','A','B','C'),ctrl('Heat capacity','2','4')],seq,
  'Three equal time steps have measured net energy gains per area, including any losses with a minus sign. Add them, then divide by a constant heat capacity per area to obtain a relative temperature change. All traces begin at zero anomaly. This budget omits feedbacks and supplies the imbalances directly.',
  'Compare histories that finish with zero net input. Find two with equal final temperature change but different intermediate paths. Repeat with twice the capacity.',
  (a,b,p)=>{
    const changes=[[8,0,0],[0,8,0],[8,-4,0]][a],cap=b?4:2,ys=[0,...changes.map((_,j)=>sum(changes.slice(0,j+1))/cap)];
    const g=seg([52,265],[331,265],B,3)+seg([52,265],[52,87],B,3)+ys.map((v,j)=>disk([55+j*88,265-v*41],6,T,K)+
     (j?seg([55+(j-1)*88,265-ys[j-1]*41],[55+j*88,265-v*41],T,4):'')+label(55+j*88,290,j,B,19)).join('')+
     status('Stored change',sum(changes),'Final ΔT',ys[3],p);
    return instrument('History '+'ABC'[a]+'   ·   capacity '+cap,g,'Energy changes   ·   '+list(changes),
      [['Energy steps',list(changes)],['Heat capacity',cap],['Temperature anomalies',list(ys)],['Final change',ys[3]]]);
  },
  [units('Net energy increments are 8, −4 and 0. Divide cumulative energy by capacity two. Final temperature change?',2,'The net gain is four over two capacity units.'),heatQ(1)],
  (i,r)=>{
    const n=i+6,h=i%3+2,k=r?4:2;
    return work('A world records net energy increments '+((n+h)*k)+', '+(-h*k)+' and zero. Heat capacity is '+k+' energy units per temperature unit. Begin at zero anomaly.',
      units('Net energy change?',n*k,'Sum signed increments across all intervals.'),units('Final temperature anomaly?',n,'Divide the energy change by capacity.'),heatQ(i));
  });

 const transitQ=i=>Q(i,'What can a missing dip establish on its own?', 'No detectable crossing under these viewing conditions.','No planet could exist.','The planet has no mass.','A world can miss the stellar disk in projection or produce a signal below the detection limit.');
 const velocityQ=i=>Q(i,'Why does a radial-velocity signal alone leave a mass ambiguity?', 'The projected motion depends on inclination.','The star must be stationary.','Radial velocity always gives the planet’s exact radius.','Under the small-planet approximation the amplitude constrains mass times sine of inclination when the stellar mass, period and eccentricity are known.');
 const selectionQ=i=>Q(i,'Why can detected proportions differ from the underlying population?', 'The survey can favor stronger signals or more frequent crossings.','Every existing planet crosses its star.','A missing signal proves an empty orbit.','Geometry, sampling and sensitivity determine which systems enter a catalog.');
 const densityQ=i=>Q(i,'What does a measured bulk density tell us?', 'It can constrain possible interiors without uniquely fixing composition.','It specifies every internal layer exactly.','It is independent of radius.','Mass and radius constrain average density. Distinct layered compositions can still share the same bulk density.');
 function overlap(d,k){
   if(d>=1+k)return 0;
   if(d<=1-k)return k*k;
   const acos=x=>Math.acos(Math.max(-1,Math.min(1,x)));
   const a=acos((d*d+1-k*k)/(2*d)),b=acos((d*d+k*k-1)/(2*d*k));
   const wedge=.5*Math.sqrt(Math.max(0,(-d+1+k)*(d+1-k)*(d-1+k)*(d+1+k)));
   return (a+k*k*b-wedge)/pi;
 }
 function transitScene(k,i,p){
   const b=10*Math.cos(rad(i)),at=u=>[10*Math.sin(u),b*Math.cos(u)],steps=range(61,j=>-.15+j*.005);
   const depths=steps.map(u=>100*overlap(Math.hypot(...at(u)),k));
   const xy=([x,y])=>[166+67*x,222-67*y],pathAt=u=>xy(at(u));
   const curve=depths.map((d,j)=>[345+j*4.38,113+16*d]);
   const t=-.15+.3*p,loss=100*overlap(Math.hypot(...at(t)),k);
   let g=disk([166,222],67,'#ffde8d',A,2)+
     path('M'+steps.map(u=>pathAt(u).join(' ')).join('L'),D,2,'none','5 5')+
     disk(pathAt(t),67*k,'#091321',T,1.5)+label(166,94,'Sky plane',B,21)+
     label(473,85,'Light received',B,21)+seg([345,113],[345,273],D,2)+
     seg([345,273],[608,273],D,2)+label(322,121,'100',B,19)+label(322,279,'90',B,19)+
     path('M'+curve.map(v=>v.join(' ')).join('L'),T,4)+pin([345+262.8*p,113+16*loss],W)+label(476,297,'Orbital phase',B,18);
   return {g,b,depths};
 }
 lesson(61,'The vanishing transit','Separate planet radius from line-of-sight geometry by pinning complete, grazing and absent transit curves.',
  'A small disk crosses the star.|Increase only the radius of the planet.|Tilt the orbit toward a grazing pass.|Could the planet be there without a dip?',
  make('Does a larger opaque disk deepen a full transit?', 'Yes, it blocks more projected area.','No, only the orbital period matters.','Only if the star changes color.','For a uniform star the full fractional depth is the squared radius ratio.'),
  make('Can the orbit miss the disk even at the same radius?', 'Yes, the projected path depends on inclination.','No, every planet must transit.','Only when the planet has no atmosphere.','The line of sight controls whether the projected disks overlap.'),
  [step('Radius ratio','0.1','0.2','0.3'),step('Inclination','90°','84°','82°')],[[0,0],[1,0],[1,1],[1,2]],
  'The star is a uniform disk. The opaque planet follows a circular orbit of radius ten stellar radii. Inclination 90° is edge-on. The closest projected separation is b = 10 cos(i). The curve gives percent light remaining over orbital angles −0.15 to +0.15 radians from mid-pass. Area overlap sets the dip. Ignore limb darkening and other light sources.',
  'Compare the small and larger edge-on transits and pin the larger one. Hold radius fixed and pin the grazing and absent passes. Compare the depth and five sampled brightnesses. The planet exists in every case.',
  (a,b,p)=>{
    const k=(a+1)/10,i=[90,84,82][b],o=transitScene(k,i,p===1?.5:p),d=o.depths[30],kind=o.b>=1+k?'Miss':o.b>1-k?'Grazing':'Full';
    return instrument('Radius ratio '+k+'   ·   inclination '+i+'°',o.g,kind+'   ·   depth '+round(d)+'%',
      [['Radius ratio',k],['Inclination',i+'°'],['Closest separation',round(o.b)],['Pass',kind],['Depth percent',round(d)],['Light % at −0.15, −0.075, 0, +0.075, +0.15',list([0,15,30,45,60].map(j=>round(100-o.depths[j])))]]);
  },
  [pct('A full crossing has planet-to-star radius ratio 0.2. What percent of uniform starlight is blocked?',4,'The area ratio is 0.04.'),transitQ(1)],
  (i,r)=>{
    const n=i+5,h=2+i%3;
    return work('A complete transit blocks '+(h*h)+' percent of uniform starlight. The stellar radius is '+(10*n)+' length units. Then change only the viewing angle so the nearest projected center distance is '+(n*(r?15:11))+' units.',
      count('Planet radius?',n*h,'length units','Take the square root of the fractional depth before multiplying by stellar radius.'),
      Q(i,'Do the projected disks still overlap?',r?'No':'Yes',r?'Yes':'No','Radius is unknown','Compare the center distance with the sum of the radii.'),transitQ(i));
  });

 function curveGraphic(ys,p,limit,name){
    const pts=ys.map((v,j)=>[47+j*545/(ys.length-1),184-73*v/limit]);
    const z=(pts.length-1)*p,j=Math.min(Math.floor(z),pts.length-2),k=z-j;
    return seg([47,184],[592,184],D,3,'7 5')+mid(90,name,B,22)+
      path('M'+pts.map(v=>v.join(' ')).join('L'),T,4)+pin(pts[j].map((v,l)=>v+(pts[j+1][l]-v)*k),A)+mid(288,'One complete orbit',B,20);
 }
 lesson(62,'A star moves too','Read the line-of-sight velocity of a star around a shared center of mass and recover a projected amplitude.',
  'A planet also moves its star.|A heavier companion changes the amplitude.|Tilt this orbit toward the observer.|What motion remains along our line of sight?',
  make('Which moving body produces the measured spectrum here?', 'The host star','Only the unseen planet','A fixed point in space','The measured stellar lines shift with the line-of-sight component of motion.'),
  make('Does a face-on circular orbit show the full velocity in this direction?', 'No, the orbital velocity lies across the sky.','Yes, inclination has no effect.','Only in the infrared.','Projection matters even while the true orbital motion continues.'),
  [ctrl('Edge-on amplitude','2','4','6'),ctrl('Inclination','90°','30°')],seq,
  paths+'For a circular orbit and zero systemic offset the stellar radial velocity is K sin(phase). K is the edge-on speed amplitude times sin(i). Positive and negative indicate opposite line-of-sight motion. At fixed stellar mass and period, doubling the small companion mass approximately doubles the edge-on amplitude.',
  'Compare the same edge-on amplitude at two inclinations. Find a more massive companion with the same observed amplitude as a less massive edge-on case.',
  (a,b,p)=>{
    const full=2+2*a,i=b?30:90,k=round(full*Math.sin(rad(i))),xs=range(61,j=>k*Math.sin(2*pi*j/60));
    return instrument('Edge-on '+full+'   ·   inclination '+i+'°',curveGraphic(xs,p,6,'Projected stellar velocity'),'Minimum '+(-k)+'   ·   maximum +'+k,
      [['Edge-on amplitude',full],['Inclination',i+'°'],['Minimum',-k],['Maximum',k],['Observed amplitude',k]]);
  },
  [units('The edge-on amplitude is six. At an inclination whose sine is one half, what amplitude is seen?',3,'Project six by multiplying by one half.'),velocityQ(1)],
  (i,r)=>{
    const n=i+4;
    return work('A stellar velocity trace has maximum '+n+' and minimum '+(-n)+' in reference units. The inclination is known separately and its sine is '+(r?'one half.':'one.'),
      units('Observed semiamplitude?',n,'Halve the difference between extrema.'),units('Edge-on amplitude?',n*(r?2:1),'Divide the measured amplitude by sine of inclination.'),velocityQ(i));
  });
 lesson(63,'Which planets enter the sample?','Separate a geometric selection effect from a detection threshold in a fixed synthetic population.',
  'Ten worlds belong to this survey.|A stricter detector loses small dips.|Another group has fewer crossings.|Which planets disappear from the catalog?',
  make('Does the detection fraction equal the fraction with planets here?', 'No, every system has a planet in this example.','Yes, only detected planets exist.','Only for small dips.','Selection acts on an existing population.'),
  make('Can a sensitive detector undo a geometric miss?', 'No, there is no transit dip in that orientation.','Yes, every hidden planet has a deep dip.','Only when the star is bright.','Sensitivity matters only when the relevant signal reaches the observer.'),
  [ctrl('Detection floor','1%','3%','5%'),ctrl('Sightlines','Eight cross','Four cross')],seq,
  'Ten synthetic planets have potential full depths of 1%, 4% or 9% as listed. Only the first eight or four actually cross the stellar disk. In this simplified survey each crossing is complete and observed. A depth at least the selected floor is detected. Outlined disks miss geometrically. A cross marks a shallow rejected dip.',
  'Keep the sightlines fixed and raise the floor. Then fix the detector and change how many systems cross. Distinguish the two reasons for missing worlds.',
  (a,b,p)=>{
    const depths=[1,4,9,1,4,9,1,4,9,1],floor=[1,3,5][a],k=b?4:8,seen=depths.slice(0,k).filter(x=>x>=floor).length;
    const g=depths.map((d,j)=>{
      const x=84+j%5*118,y=113+114*Math.floor(j/5),c=j>=k?D:d>=floor?T:A;
      return disk([x,y],30,j<k?'#173c54':K,c,3)+label(x,y+7,d+'%',j<k?W:B,20)+
        (j<k&&d<floor?seg([x+27,y-38],[x+41,y-24],P,4)+seg([x+41,y-38],[x+27,y-24],P,4):'');
    }).join('')+tick(66,281,501,p);
    return instrument('Floor '+floor+'%   ·   '+k+' crossings',g,seen+' detected among ten worlds',
      [['Potential depths %',list(depths)],['Floor percent',floor],['Crossings',k],['Geometry misses',10-k],['Below floor',k-seen],['Detected',seen]]);
  },
  [count('Ten worlds exist. Six cross the disk and two crossings are too shallow. Detections?',4,'worlds','Subtract shallow crossings only from those that cross.'),selectionQ(1)],
  (i,r)=>{
    const n=i+6,h=i%3+2;
    return work('Every one of '+(n+h)+' stars has a planet. Exactly '+h+' systems miss the disk. Of the remaining crossings, '+(r?'three':'two')+' fall below the detection threshold. All others register.',
      count('Detected worlds?',n-(r?3:2),'worlds','Exclude geometric misses before excluding weak dips.'),count('Missed by either cause?',h+(r?3:2),'worlds','The two excluded groups are disjoint.'),selectionQ(i));
  });

 lesson(64,'A planet between two bounds','Combine a transit radius with a velocity-based mass interval and find defensible bounds for the bulk density.',
  'A transit constrains a world’s size.|The velocity measurements also constrain mass.|Allow some uncertainty in the radius.|What density range fits both measurements?',
  make('Can a transit depth alone determine density?', 'No, mass information is also needed.','Yes, the fractional depth gives mass.','Only for larger worlds.','Volume follows from radius under a spherical approximation. Mass needs another constraint.'),
  make('Which combination minimizes density within independent bounds?', 'Smallest mass and largest radius','Largest mass and smallest radius','Largest mass and largest radius always','Density increases with mass and decreases with radius at fixed mass.'),
  [ctrl('Central radius','1','2','3'),ctrl('Radius bound','Exact','±0.1')],seq,
  'The transit fit and host radius give the planet radius in Earth radii. A joint orbit fit using stellar radial velocity and known inclination gives mass between six and ten Earth masses. In Earth density units use mass divided by radius cubed. Treat the endpoint bounds as independently attainable for this exercise. They are not confidence intervals.',
  'Change radius at fixed mass bounds. Then allow a tenth of a radius unit either way. Identify both extreme combinations and check how the bounds expand. Values are rounded to three decimals.',
  (a,b,p)=>{
    const r=a+1,u=b/10,lo=6/(r+u)**3,hi=10/(r-u)**3;
    const g=globe(177,175,30*r,'#367eac')+(b?disk([177,175],30*(r+u),'none',A,3)+disk([177,175],30*(r-u),'none',V,2):'')+
      status('Minimum',round(lo),'Maximum',round(hi),p);
    return instrument('Radius '+r+' ± '+u+'   ·   mass 6 to 10',g,'Density relative to Earth',
      [['Radius low',r-u],['Radius high',r+u],['Mass bounds','6 to 10'],['Density low',round(lo)],['Density high',round(hi)]]);
  },
  [units('A spherical planet has eight Earth masses and radius twice Earth’s. Density in Earth units?',1,'The mass factor eight equals the volume factor eight.'),densityQ(1),velocityQ(2)],
  (i,r)=>{
    const n=i+3,h=2+i%3,lo=r?1:2,hi=2;
    return work('Assume independent bounds in consistent reference units. A transit fit gives radius '+(r?'from 1 to 2':'exactly 2')+'. A joint velocity fit with inclination gives mass from '+(8*n)+' to '+(8*(n+h))+'. Density equals mass divided by radius cubed.',
      units('Minimum density?',8*n/hi**3,'Combine minimum mass with maximum radius.'),units('Maximum density?',8*(n+h)/lo**3,'Combine maximum mass with minimum radius.'),densityQ(i),velocityQ(i));
  });
})(typeof window==='undefined'?globalThis:window);
