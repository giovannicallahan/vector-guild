/* Electromagnetism · U02-P03. Finite examples use synthetic data. Every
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
   const id='U02-P03-C0'+String(code)[0]+'-'+(code%10===4?'CAP':'T0'+code%10);
   const controls=[u,v],lines=cues.split('|');
   const pairs=vals=>controls.map(c=>Number.isInteger(vals?.[c.id])&&c.options[vals[c.id]]!==undefined?vals[c.id]:0);
   const trials=sequence.slice(1).map(([a,b])=>({values:{[u.id]:a,[v.id]:b},label:u.label+' · '+u.options[a]+' / '+v.label+' · '+v.options[b]}));
   const base='em'+code;
   const panel='<defs><radialGradient id="'+base+'" cx="22%" cy="21%" r="92%"><stop stop-color="#203f54"/><stop offset=".65" stop-color="#101832"/><stop offset="1" stop-color="#050e24"/></radialGradient></defs>'+
     path('M0 0H640V360H0Z',K,1,'url(#'+base+')')+
     '<g opacity=".44">'+repeat(29,i=>disk([5+(193*i)%624,60+(137*i)%231],i%5===0?2:1,B,'none'))+'</g>'+
     seg([23,53],[617,53],D,2)+seg([23,303],[617,303],D,2);
   const index=i=>Number.isSafeInteger(i)&&i>=0?i%180:0;
   bank[id]={id,city:id,title,goal,subject:'Electromagnetism',lines,controls,trials,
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

 const format=x=>x===0?'0':String(+x.toPrecision(6)).replace('-','−');
 const rows=items=>items.map(([s,n])=>[s,typeof n==='number'?format(n):n]);
 const plot=(f,n,color,width=4,dash='')=>path('M'+xy(f(0))+repeat(n,j=>'L'+xy(f((j+1)/n))),color,width,'none',dash);

 const sign=n=>n>0?'+'+format(n):format(n);
 const side=n=>n>0?'Right':n<0?'Left':'Balanced';
 const dir=n=>n>0?'→':n<0?'←':'•';
 const keyDir=(i,s,ask='Which way is the net force?',why='Compare the signed components. Opposing components subtract.')=>Q(i,ask,side(s),s>0?'Left':'Right',s===0?'Left':'Balanced',why,'Use right as positive. Decide whether the sign reverses.');
 const transferSign=i=>(i%2?-1:1);
 function arrow(x,y,u,v,c=T,width=5){
   const norm=Math.hypot(u,v);
   if(norm<1)return disk([x,y],6,K,c,3);
   const dx=u/norm,dy=v/norm,h=Math.min(14,norm*.5),a=x+u,b=y+v;
   return seg([x,y],[a-h*dx,b-h*dy],c,width)+path('M'+xy([a,b])+'L'+xy([a-h*dx-h*dy*.55,b-h*dy+h*dx*.55])+'L'+xy([a-h*dx+h*dy*.55,b-h*dy-h*dx*.55])+'Z',c,1,c);
 }
 function particle(x,y,q,r=25){
   const tone=q>0?A:q<0?T:B,fill=q>0?'#603725':q<0?'#124855':'#27354d';
   return disk([x,y],r+6,'none',tone,1)+disk([x,y],r,fill,tone,3)+
     path('M'+xy([x-.78*r,y-.25*r])+'Q'+xy([x-.5*r,y-.9*r])+' '+xy([x+.15*r,y-.74*r]),W,2)+
     (q===0?disk([x,y],r*.36,K,B,2):seg([x-r*.44,y],[x+r*.44,y],tone,4)+(q>0?seg([x,y-r*.44],[x,y+r*.44],tone,4):''));
 }
 const guideLine=(a,b,y)=>seg([a,y],[b,y],D,2,'4 7')+seg([a,y-8],[a,y+8],B,2)+seg([b,y-8],[b,y+8],B,2);
 const qControl=ctrl('source','Source charge','+1 nC','−1 nC','+2 nC'),charges=[1,-1,2];
 const magnitude=(ask,n,why,clue)=>N(ask,Math.abs(n),'nN',why,clue);
 const vacuum='Use stationary point charges in vacuum and k ≈ 9 billion N m²/C². With charges in nC and separations in m, force magnitude in nN is 9 times the product of charge magnitudes divided by distance squared. ';
 const vectorPair=(a,b,p)=>seg([185,172],[185,270],D,2,'4 6')+
     [[a,173,T],[b,214,A],[a+b,265,V]].map(([v,y,c],i)=>{
       const len=v*135/Math.max(Math.abs(a),Math.abs(b),Math.abs(a+b),1);
       return label(435,y+8,['First','Second','Sum'][i],B,22)+label(554,y+8,sign(v),c,24)+
         arrow(185,y,len*p,0,c,i===2?7:4);
     }).join('');

 // Charge. Electron counts use +e as the positive unit of net charge.
 install(11,'The sealed pair','Track signed charge while electrons move between two isolated collectors.',
  'Two collectors float inside a sealed chamber.|The dots represent electrons crossing between them.|Track both collectors during the transfer.|Which reading survives every exchange?',
  ['An electron leaves plate A. How does A change?','Its net charge rises.','Its net charge falls.','Its charge cannot change.','Removing one negative charge raises the signed total by one positive unit.','Decide which sign leaves.'],
  ['Why include both plates in the accounting?','A loss from one reaches the other.','Positive charge is always larger.','Each plate must stay neutral.','No charge crosses the outer boundary. Charge can cross between the plates.','Follow a carrier from start to finish.'],
  ctrl('initial','A before transfer','−2 e','0 e','+1 e'),rangeControl('count','Electrons to B','0','1','2','3'),
  'Here e is the magnitude of one electron charge. B starts at +2 e. Each electron moved from A to B adds one e to A and subtracts one e from B. The shaded enclosure exchanges no charge with its surroundings. The readings describe the final state.',
  'Change A, then transfer electrons. Check both final readings and the signed total.',
  (a,b,p)=>{
    const x=[-2,0,1][a],left=x+b,right=2-b;
    const g=slab(35,70,570,215,'#0c2239',B)+slab(100,95,16,166,'#71462c',A)+slab(524,95,16,166,'#71462c',A)+
      arrow(171,180,298,0,D)+particle(72,180,x,17)+particle(568,180,2,17)+
      label(201,125,'A   '+sign(x)+' e',A,24)+label(442,125,'B   +2 e',T,24)+
      repeat(b,j=>particle(139+362*p,160+32*(j-(b-1)/2),-1,10))+
      label(320,251,b===1?'One electron':b+' electrons',W,24);
    return device('Before the exchange',g,'After    A '+sign(left)+' e    ·    B '+sign(right)+' e',
      rows([['Initial A (e)',x],['Electrons to B',b],['Final A (e)',left],['Final B (e)',right],['Total (e)',left+right]]));
  },
  [N('A starts at −2 e and loses three electrons. Final charge in units of e?',1,'e','The signed charge rises by three units.','Subtract the signed charge of the departing carriers.'),
   Q(2,'B was +2 e and collects those three electrons. What happens to the pair’s total?','It stays zero.','It rises by three.','It falls by three.','The initial sum is zero. The transfer changes each side equally and oppositely.','Which particles crossed the enclosure?')],
  i=>{
    const x=-(i+4),y=i%4+1,n=i%3+2;
    return work('Two sealed collectors start at '+x+' e and +'+y+' e. The first sends '+n+' electrons to the second.',
      N('Final signed charge of the first collector?',x+n,'e','Its signed charge rises by the number sent.','Electrons leave the first collector.'),
      Q(i,'Why can the pair retain a negative total?','Isolation preserves the initial signed sum.','Isolation requires zero total.','Only positive charges count.','A system can start with excess electrons.','Consider its state before the exchange.'));
  },
  i=>{
    const x=i+2,y=1+i%5,k=2+i;
    return work('A and B begin at +'+x+' e and +'+y+' e. A detector reports a final combined +'+(x+y+k)+' e after electrons crossed the enclosure. No other carriers can cross.',
      N('How many electrons left, net?',k,'electrons','The excess positive units count missing electrons.','Compare final and initial totals.'),
      Q(i,'Can an internal transfer alone explain the observation?','No, it leaves the combined charge fixed.','Yes, if it is fast enough.','Yes, if B turns negative.','Rearrangement cannot account for a net change.','Check the outer boundary.'));
  });
 install(12,'The widening gap','Separate the direction of Coulomb force from the inverse-square distance dependence.',
  'A fixed source faces a positive probe.|Move the probe along its rail.|Now reverse the source charge.|Which changes affect the force magnitude?',
  ['What happens to force magnitude when distance doubles at fixed charges?','It falls to one quarter.','It falls to one half.','It doubles.','The distance enters twice in the denominator.','Square the distance factor.'],
  ['Why does changing just one sign matter?','It switches attraction and repulsion.','It changes the separation.','It always weakens the force.','The sign product reverses while its magnitude stays fixed.','Compare like and unlike pairs.'],
  qControl,rangeControl('gap','Separation','1 m','2 m','3 m'),
  vacuum+'The +4 nC probe is on the right. Arrows show force on that probe, with a minimum visible arrowhead. Read magnitude in the table.',
  'Reverse the source at fixed gap. Now increase the gap and compare force magnitudes.',
  (a,b,p)=>{
    const q=charges[a],d=b+1,f=36*q/(d*d),x=110+d*110;
    const g=guideLine(110,x,241)+label((110+x)/2,282,d+' m',W,25)+particle(110,164,q)+particle(x,164,4)+
     label(110,104,sign(q)+' nC',B)+label(x,104,'+4 nC',B)+arrow(x,211,Math.sign(f)*(18+Math.abs(f)*1.53)*p,0,V);
    return device('Force on the right probe',g,side(f)+'   ·   '+format(Math.abs(f))+' nN',rows([['Source (nC)',q],['Gap (m)',d],['Magnitude (nN)',Math.abs(f)],['Direction',side(f)]]));
  },
  [magnitude('With source +1 nC and the +4 nC probe at 2 m, what force magnitude is predicted?',9,'Use 9 × 4 divided by four.','Square two metres.'),
   Q(1,'Now reverse only the source. Which way is the probe pulled?','Toward the source','Away from the source','Neither way','The signs now differ.','Use the sign product.')],
  i=>{
    const d=1+i%4,q=(i+2)*d*d*transferSign(i);
    return work('A '+q+' nC source lies '+d+' m left of a +1 nC probe. Use the rounded Coulomb coefficient 9 for nN, nC and m.',
     magnitude('Force magnitude on the probe?',9*(i+2),'Divide the absolute source charge times nine by the square of the gap.','The magnitude cannot be negative.'),
     keyDir(i,q,'Which way does the probe feel the force?','The positive probe is repelled by a positive source and attracted by a negative one.'));
  },
  i=>{
    const x=1+i%4,y=x+1,z=i+2;
    return work('Two fixed positive charges give a repulsive force of '+(z*y*y)+' nN at '+x+' m. The separation changes to '+y+' m and one charge flips sign.',
      magnitude('New force magnitude?',z*x*x,'Multiply by the square of old distance divided by new distance.','Both charge magnitudes stay fixed.'),
      Q(i,'What changes because of the sign reversal alone?','The force becomes attractive.','The magnitude doubles.','The interaction disappears.','Only one charge changed sign.','Compare the resulting signs.'));
  });
 install(13,'Opposing pulls','Add contributions at a common probe using a signed axis.',
  'Two actuators tug on one charged probe.|Draw each contribution along the same axis.|A third arrow represents the result.|When would that arrow disappear?',
  ['A probe feels 4 nN right and 5 nN left. What is the resultant?','1 nN left','9 nN left','1 nN right','The rightward and leftward forces compete.','Take right as positive.'],
  ['When can two nonzero forces balance?','Equal magnitudes and opposite directions','Equal magnitudes and matching directions','Any two different directions','Both vector sum and signed sum vanish for equal opposites.','Imagine arrows placed head to tail.'],
  ctrl('first','First force','2 nN right','4 nN right','6 nN right'),ctrl('second','Second force','2 nN left','6 nN left','2 nN right'),
  'These are calibrated axial forces at one stationary probe. The readings are signed with right positive. Each contribution acts independently. All three arrows use the same scale within one comparison. A ring marks zero.',
  'Build a balance, then reverse the second force. Compare the components with their sum.',
  (a,b,p)=>{
    const x=2*(a+1),y=[-2,-6,2][b];
    return device('Component forces   ·   nN',particle(185,100,1,18)+seg([185,127],[185,154],B,2)+vectorPair(x,y,p),
      side(x+y)+'   ·   '+Math.abs(x+y)+' nN',rows([['First (nN)',x],['Second (nN)',y],['Net (nN)',x+y],['Direction',side(x+y)]]));
  },
  [N('Right is positive. Add 6 nN right and 2 nN left.',4,'nN','Six plus negative two is four.','Enter the signed sum.'),
   Q(1,'A zero resultant means what?','The force components cancel.','There are no sources.','The probe must have zero velocity.','A moving probe can coast with zero net force.','Separate force from velocity.')],
  i=>{
    const x=i+4,y=(1+i%3)*transferSign(i);
    return work('One source gives +'+x+' nN and another gives '+sign(y)+' nN on a stationary probe. Right is positive.',
      N('Signed net force?',x+y,'nN','Add the signed values.','Keep every contribution on the same axis.'),
      Q(i,'A third source will cancel the result. Where must its force point?','Left','Right','Out of the page','The first force is larger in magnitude and points right.','Reverse the resultant.'));
  },
  i=>{
    const x=i+8;
    return work('Two perpendicular contributions at a probe have magnitudes '+3*x+' nN east and '+4*x+' nN north. A report simply adds their lengths to get the resultant magnitude.',
      magnitude('Actual magnitude?',5*x,'The components form a right triangle with the resultant.','Use the square root of the sum of squares.'),
      Q(i,'Which direction would cancel the measured resultant?','Southwest','Southeast','Northeast','Both components must reverse.','Identify the opposite quadrant.'));
  });
 install(14,'Between two sources','Resolve the force on the middle of three point charges and locate a balance.',
  'Three point charges line a track.|Keep the middle probe in place.|Change one source and its distance.|Can unequal sources balance their forces?',
  ['Equal positive sources flank a centered positive probe. What is the net force?','Zero','Twice the left force','Toward the right source','The two equal repulsions point in opposite directions.','Locate the probe between them.'],
  ['With unequal positive sources, what can restore balance?','Move the stronger source farther away.','Reverse the weaker source.','Double the probe charge.','Distance can offset a larger source magnitude.','Consider how each contribution scales.'],
  ctrl('right','Right source','+1 nC','+4 nC','−1 nC'),rangeControl('gap','Right gap','1 m','2 m','3 m'),
  vacuum+'The left source is +1 nC at 1 m from a +1 nC probe. Positive contributions point right. The diagram shows the two signed contributions below the rail, using a common scale for each pair.',
  'Test equal sources, then find the balance for a stronger right source. Reverse that source.',
  (a,b,p)=>{
    const q=[1,4,-1][a],d=b+1,x=9,y=-9*q/(d*d),z=205+100*d;
    const g=seg([105,122],[z,122],B,2)+particle(105,122,1,18)+particle(205,122,1,18)+particle(z,122,q,18)+
      label(105,86,'+1',A,22)+label(205,86,'Probe',W,22)+label(z,86,sign(q),B,22)+vectorPair(x,y,p);
    return device('Charges in nC   ·   Forces in nN',g,side(x+y)+'   ·   '+format(Math.abs(x+y))+' nN',rows([['Right gap (m)',d],['Right source (nC)',q],['From left (nN)',x],['From right (nN)',y],['Net (nN)',x+y]]));
  },
  [N('The left source contributes +9 nN. A +4 nC right source is 2 m from the +1 nC probe. Net signed force?',0,'nN','The right source contributes −9 nN.','Compute the right contribution first.'),
   Q(2,'Would a negative right source still balance the left one?','No, both forces would point right.','Yes, only magnitudes matter.','No, both forces would point left.','The left repels and the right attracts.','Draw arrows on the middle probe.')],
  i=>{
    const x=i+3,d=i%3+1,y=d*d*(x+transferSign(i)*(Math.floor(i/2)+2));
    return work('A +1 nC probe sits between a +'+x+' nC left source at 1 m and a '+sign(y)+' nC right source at '+d+' m. Use coefficient 9 for nN, nC and m.',
      magnitude('Magnitude from the right source alone?',9*y/(d*d),'The gap enters squared.','Evaluate each source separately.'),
      N('Net force, with right positive?',9*(x-y/(d*d)),'nN','The sources both repel the center. Subtract the right source contribution.','Assign opposite signs on the probe.'),
      keyDir(i,x-y/(d*d)));
  },
  i=>{
    const x=i+2,d=2+i%4;
    return work('A +'+x+' nC left source is 1 m from a nonzero middle probe. Place the right source '+d+' m from the probe. Choose its charge to give exactly zero force on the probe.',
      N('Required signed right source charge?',x*d*d,'nC','Both sources must share a sign. Increase charge in proportion to distance squared.','Compare source charge divided by gap squared.'),
      Q(i,'What if only the middle probe changes sign?','It remains balanced.','It moves right from rest.','It moves left from rest.','Both contributions reverse together.','Multiply the whole sum by negative one.'));
  });


 // Field maps. The normalized closed-surface readout is ε₀ times electric flux.
 const zone=(t,p,spacing=54)=>repeat(4,j=>repeat(5,k=>{
   const x=46+k*spacing+18*Math.sin(p*Math.PI),y=90+j*55;
   return arrow(x+(t<0?30:0),y,30*Math.sign(t),0,T,3);
 }));
 const scaled='Gauss’s law gives ε₀Φ = enclosed charge. Φ is the net outward electric flux across the closed surface. ε₀ is the vacuum permittivity. The scaled flux ε₀Φ has units of charge. ';
 install(21,'A reversible probe','Determine electric field independently of the sign and size of a test charge.',
  'A small probe enters a uniform field.|Watch the arrows around the probe.|Exchange it for a negative charge.|Which direction belongs to the field?',
  ['In a rightward field, which way is force on a negative probe?','Left','Right','There is no force.','Multiplying by a negative charge reverses the field vector.','Distinguish field from force.'],
  ['How could probes of different charges recover one field?','Divide signed force by signed charge.','Multiply force by charge.','Compare only force magnitudes.','Force is proportional to charge for a fixed field.','Ask what cancels the probe strength.'],
  ctrl('field','Electric field','3 N/C right','3 N/C left','6 N/C right'),ctrl('test','Test charge','+1 nC','−1 nC','−2 nC'),
  'Use F = qE with right positive. A nonzero test charge in nC times field in N/C gives force in nN. The source field is held fixed. Short cyan arrows encode its direction. The violet force arrow changes length with the force magnitude.',
  'Compare opposite charge signs at fixed field. Then reverse the field and recover E from F/q.',
  (a,b,p)=>{
    const e=[3,-3,6][a],q=[1,-1,-2][b],f=e*q;
    const g=zone(e,p)+slab(80,132,197,91,'#121f37')+particle(179,177,q,17)+
     arrow(179+26*Math.sign(f),177,Math.sign(f)*(12+4*Math.abs(f)),0,V)+info(473,[['Field',sign(e)+' N/C'],['Probe',sign(q)+' nC']]);
    return device('Field and force',g,'Force   '+sign(f)+' nN',rows([['Field (N/C)',e],['Probe (nC)',q],['Force (nN)',f],['Recovered field (N/C)',f/q]]));
  },
  [N('A −2 nC probe feels +6 nN rightward. Signed field, with right positive?',-3,'N/C','Divide +6 by −2.','Keep the sign of the charge.'),
   Q(1,'Replace the probe by +2 nC. What stays fixed?','The source field','The force direction','The probe sign','The probe does not disturb the prescribed external field.','Separate the source and the detector.')],
  i=>{
    const q=-1-i%4,e=(i+4)*transferSign(i);
    return work('A '+q+' nC probe experiences '+sign(q*e)+' nN in a uniform field. Right is positive.',
     N('Signed field?',e,'N/C','Divide signed force by signed charge.','The nano prefixes cancel.'),
     keyDir(i,e,'Which way would a positive probe accelerate under this electric force alone?','A positive test charge experiences force in the field direction.'));
  },
  i=>{
    const e=i+2,q=2+i%4,b=i%2?1:0;
    return work('In a supposedly fixed field a +1 nC probe records +'+e+' nN. A −'+q+' nC probe records '+(-q*e+b)+' nN. Treat readings as exact.',
     N('Second signed force predicted from the first field reading?',-q*e,'nN','The second force reverses sign and scales with probe magnitude.','Predict independently of the second measurement.'),
     Q(i,'Are the two measurements consistent with one fixed field?',b?'No':'Yes',b?'Yes':'No','Negative probes cannot measure a field.','Compare measured and predicted forces including the sign.','Use the same field for each probe.'));
  });
 install(22,'The tilted window','Measure signed flux through an oriented patch by projecting its area.',
  'A square window rotates in the field.|The gold arrow marks its chosen normal.|Follow the field through the opening.|When does the crossing count vanish?',
  ['A uniform field runs along a flat patch. What flux crosses it?','Zero','Maximum positive','Maximum negative','The field then has no perpendicular component.','Picture an arrow skimming the patch.'],
  ['Why specify the normal direction?','Reversing it reverses signed flux.','It sets the field strength.','It changes the area.','The oriented area vector selects the positive side.','Compare the two faces of one sheet.'],
  ctrl('area','Patch area','1 m²','2 m²','4 m²'),rangeControl('tilt','Field to normal','0°','60°','90°','180°'),
  'A uniform field of 6 N/C points right. Electric flux through a flat patch is field times area times the cosine of the angle to its chosen normal. The side view shows the window edge in white. Its gold normal defines positive crossing.',
  'Keep area fixed while rotating the normal. Look for zero and for negative flux.',
  (a,b,p)=>{
    const s=2**a,degrees=[0,60,90,180][b],t=degrees*Math.PI/180,x=Math.cos(t),y=-Math.sin(t),r=44*Math.sqrt(s);
    const f=6*s*[1,.5,0,-1][b];
    const g=zone(1,p)+seg([181-y*r,179+x*r],[181+y*r,179-x*r],W,9)+arrow(181,179,90*x,90*y,A,6)+pin([181,179],A)+
      info(476,[['Area',s+' m²'],['Normal',degrees+'°']]);
    return device('Through the window',g,'Flux   '+sign(f)+' N m²/C',rows([['Area (m²)',s],['Normal angle (°)',degrees],['Projected area (m²)',f/6],['Flux (N m²/C)',f]]));
  },
  [N('Field 6 N/C, area 2 m² and normal angle 60°. Signed flux?',6,'N m²/C','Cosine of sixty degrees is one half.','Use the angle to the normal.'),
   Q(1,'The window rotates so its normal points against the field. What changes?','Flux becomes negative.','The patch shrinks to zero.','The field turns off.','At 180° the cosine is negative one.','Which way is a positive crossing?')],
  i=>{
    const e=2*(i+3),s=1+i%4;
    return work('A uniform '+e+' N/C field makes a 60° angle with the normal to an area of '+s+' m².',
      N('Signed electric flux?',e*s/2,'N m²/C','Only the component along the normal counts.','Use cos 60° = 0.5.'),
      Q(i,'What if only the normal reverses?','Equal magnitude, opposite sign','Twice the flux','Zero flux','Changing orientation changes the sign convention.','The physical patch stays put.'));
  },
  i=>{
    const x=i+2,y=1+i%4;
    return work('Two adjacent faces each have area '+y+' m². The uniformly distributed outward field components are +'+x+' N/C and −'+(x+2+i)+' N/C.',
      N('Combined signed flux?',-(i+2)*y,'N m²/C','Multiply each outward component by area and add.','The negative contribution counts inward.'),
      Q(i,'Do these two faces alone determine charge in an otherwise unspecified closed box?','No, other faces can contribute.','Yes, two faces close a box.','Yes, the larger magnitude alone decides.','Gauss’s law needs the entire closed boundary.','Which contributions remain unknown?'));
  },[[0,0],[1,0],[1,2],[2,3]]);
 install(23,'Inside the boundary','Distinguish local field from net electric flux through a closed surface.',
  'A dashed shell surrounds a detector.|Move one charge across the boundary.|Keep a second charge outside.|Which sources affect the total flux?',
  ['Can a nonzero field have zero net flux through an empty closed sphere?','Yes','No','Only if the sphere has zero radius','Inward and outward crossings can cancel.','Imagine uniform arrows passing all the way through.'],
  ['Which charges count toward net electric flux?','The signed charges inside','Every charge in view','Only charges touching the boundary','External sources can redistribute field without changing total flux.','Use the closed boundary as the test.'],
  ctrl('charge','Movable charge','+2 nC','−2 nC','+4 nC'),ctrl('position','Charge location','Center','Off center inside','Outside'),
  scaled+'A fixed negative external charge is also present. No charge lies on the dashed sphere. The ring is a section through the sphere. Local fields need not vanish when the integrated flux vanishes.',
  'Move the same charge off center, then outside. Compare the enclosed total and scaled flux.',
  (a,b,p)=>{
    const q=[2,-2,4][a],x=[164,221,317][b],inside=b<2?q:0;
    const g=disk([164,175],102,'#0c2434',D,3)+oval(164,175,102,35,D,2)+
      repeat(36,j=>{const t=j*Math.PI/18;return disk([164+102*Math.cos(t),175+102*Math.sin(t)],2,T,T,1);})+
      pin([164+102*Math.cos(2*Math.PI*p),175+102*Math.sin(2*Math.PI*p)],W)+particle(x,175,q,18)+particle(310,94,-1,14)+
      info(486,[['Movable',sign(q)+' nC'],['Location',['Center','Inside','Outside'][b]]]);
    return device('Gaussian sphere',g,'Scaled flux   '+sign(inside)+' nC',rows([['Movable (nC)',q],['Location',['Center','Off center inside','Outside'][b]],['Enclosed (nC)',inside],['Scaled flux (nC)',inside]]));
  },
  [N('A shell encloses +4 nC and −2 nC. An external −9 nC is nearby. Find ε₀Φ.',2,'nC','Sum only the two interior charges.','Use the signed enclosed charge.'),
   Q(0,'Could moving the external charge change the field at one point on the sphere?','Yes, even with unchanged total flux.','No, exterior charges produce no field.','Only if it enters the sphere.','A local field and a surface integral are different measurements.','Consider a single probe near the charge.')],
  i=>{
    const q=i+6,y=1+i%4;
    return work('A closed surface encloses −'+q+' nC and +'+y+' nC. A +'+(q+y)+' nC source stays outside.',
      N('Signed ε₀Φ?',y-q,'nC','Add interior charges with signs.','Ignore any source that stays outside for this total.'),
      Q(i,'Move the exterior source closer without crossing. What is invariant?','Net outward flux','Field at every point','Distance to the source','The enclosed sum stays fixed.','Watch which charges cross.'));
  },
  i=>{
    const x=i+2,y=1+i%4;
    return work('Nested closed shells read scaled electric flux −'+x+' nC on the inner sphere and +'+y+' nC on the outer sphere. Both use outward normals.',
      N('Net charge strictly between the shells?',x+y,'nC','Subtract the inner enclosed total from the outer.','The outer volume includes the inner one.'),
      Q(i,'Can this determine the number of separate charges in the layer?','No, many arrangements share the sum.','Yes, one source per unit.','Yes, two shells imply two charges.','A signed total does not count individual sources.','Try adding an opposite pair.'));
  },[[0,0],[1,0],[1,1],[1,2]]);
 install(24,'The symmetry test','Choose a Gaussian surface whose symmetry lets flux determine field strength.',
  'One source sits inside a sphere.|The instruments sample two opposite points.|Slide the source away from center.|Does one reading represent the entire surface?',
  ['Which surface best exploits a lone point source?','A sphere centered on it','A sphere centered elsewhere','A flat square','Every radius is then equal and every field direction is normal.','Look for equal distances.'],
  ['Why might a flux total alone be insufficient?','The field can vary over the surface.','Flux requires visible arrows.','A flux total always fixes each point.','An integral generally gives less information than a full map.','Compare two points at unequal distances.'],
  ctrl('radius','Sphere radius','1 m','2 m','3 m'),rangeControl('offset','Source offset','Centered','Half a radius right','Half a radius left'),
  scaled+'Place a lone +4 nC point source in vacuum. At distance d in m the field magnitude here is 36/d² N/C. Only the centered sphere has constant normal field everywhere. Two sample arrows indicate direction. The table compares magnitudes.',
  'Read opposite poles for a centered charge. Slide it sideways and decide when one field value represents the surface.',
  (a,b,p)=>{
    const r=a+1,z=[0,.5,-.5][b],s=56+17*a,h=171+z*s,lo=36/(r*(1+z))**2,hi=36/(r*(1-z))**2;
    let g=disk([171,178],s,'#0d2339',T,3)+oval(171,178,s,s*.38,D,2);
    g+=particle(h,178,4,19)+arrow(171-s,178,-43,0,A)+arrow(171+s,178,43,0,A)+
     pin([171+s*Math.cos(p*Math.PI*2),178+s*Math.sin(p*Math.PI*2)])+info(478,[['Radius',r+' m'],['Offset',sign(r*z)+' m']]);
    return device('Two poles on one sphere',g,format(lo)+'   ·   '+format(hi)+' N/C',rows([['Radius (m)',r],['Offset (m)',r*z],['Left pole (N/C)',lo],['Right pole (N/C)',hi],['Scaled flux (nC)',4],['Constant normal field?',yes(z===0)]]));
  },
  [N('A centered +4 nC charge gives 36 N/C at 1 m. Magnitude on the 2 m sphere?',9,'N/C','Double radius gives four times the area and one quarter the field.','Keep the enclosed source fixed.'),
   Q(1,'After shifting the source inside this sphere, which calculation still works directly?','Total flux from enclosed charge','Local field everywhere from flux divided by area','Nearest field from farthest distance','The flux law still holds after losing spherical symmetry.','Find the quantity unaffected by the shift.')],
  i=>{
    const q=i+2;
    return work('A single point charge +'+q+' nC is in vacuum. At 1 m its field magnitude is '+9*q+' N/C. Find the field at 3 m using symmetry.',
      N('Magnitude at the new radius?',q,'N/C','Triple the radius and the same flux crosses nine times the area.','Use a sphere centered on the source.'),
      Q(i,'Why can one divide flux by total area here?','The field is normal and equally strong everywhere on that sphere.','Any closed shape has equal field.','There are no charges inside.','Spherical symmetry gives the same radial field on the surface.','Compare points at the same radius.'));
  },
  i=>{
    const a=i+2,d=2+i%3;
    return work('An ideal infinite uniform line in vacuum produces '+a*d+' N/C at 1 m. A coaxial cylinder keeps its length and expands to radius '+d+' m. No other sources act.',
      N('New field magnitude on the curved wall?',a,'N/C','Only the wall contributes. Its area grows in proportion to radius.','Enclosed line length stays fixed.'),
      Q(i,'Why do the end caps contribute no flux?','The radial field lies along each cap.','The field is zero on both caps.','The two caps contain opposite charges.','The cap normals are axial and perpendicular to the radial field.','Consider the component along each normal.'));
  });

 // Potential and capacitance. Signed work and energy use explicit endpoints.
 const voltage=ctrl('voltage','Applied voltage','2 V','4 V','6 V');
 const capacitance=ctrl('cap','Capacitance','1 µF','2 µF','4 µF');
 function plates(c,v,p){
   const h=46+c*20,n=v/2;
   let g=seg([37,185-h],[327,185-h],B,4)+slab(95,178-h,164,2*h,'#0c1932',K)+
     slab(86,178-h,15,2*h,'#75432b',A)+slab(253,178-h,15,2*h,'#134e57',T);
   for(let j=0;j<n;j++){
     const y=178+(j-(n-1)/2)*h*.58;
     g+=arrow(111,y,130,0,B,3)+diamond([121+p*94,y],A)+label(64,y+8,'+',A,22)+label(291,y+8,'−',T,22);
   }
   return g;
 }
 const contours=(gap,sg,p)=>{
   const g=repeat(7,j=>seg([177+(j-3)*gap,88],[177+(j-3)*gap,269],j===3?A:D,j===3?5:3));
   return g+repeat(3,j=>arrow(176-sg*119,125+j*55,sg*238,0,T,4))+pin([177,98+163*p],W);
 };
 install(31,'Two voltage probes','Calculate signed changes in potential energy separately from work by the electric field.',
  'A charge travels between two voltage markers.|The first marker stays in place.|Swap the charge without moving either marker.|Which energy change would reverse?',
  ['A positive charge moves to a higher potential. Its electric potential energy…','increases.','decreases.','cannot change.','Multiply the charge by the change in potential.','Check both signs.'],
  ['What does changing the voltage reference do?','Leaves the potential difference unchanged','Reverses the electric field','Doubles the energy change','The same added constant cancels in the difference.','Shift both readings together.'],
  ctrl('end','Final potential','0 V','3 V','6 V'),ctrl('test','Test charge','+1 nC','−1 nC','+2 nC'),
  'Start at 3 V. A prescribed displacement in a static field gives ΔU = q(Vfinal − Vstart). The field does work −ΔU. Multiplying nC by volts gives nJ. The animation follows the imposed path, regardless of which way the force points.',
  'Keep the endpoint fixed and swap charge signs. Then cross the starting potential.',
  (a,b,p)=>{
    const end=3*a,q=charges[b],du=q*(end-3),dy=50*(1-a);
    const g=label(108,95,'3 V',T)+label(528,95,end+' V',A)+
      seg([51,178],[156,178],T,5)+seg([479,178+dy],[583,178+dy],A,5)+
      seg([108,178],[528,178+dy],B,3,'5 9')+particle(108+420*p,178+p*dy,q,18)+label(320,277,sign(q)+' nC',W);
    return device('Start to finish',g,'Energy change   '+sign(du)+' nJ',rows([['Final potential (V)',end],['Charge (nC)',q],['Difference (V)',end-3],['Energy change (nJ)',du],['Work by field (nJ)',-du]]));
  },
  [N('A −1 nC charge moves from 3 V to 6 V. Signed energy change?',-3,'nJ','The positive voltage change multiplies a negative charge.','Use final minus initial.'),
   Q(1,'How does the work by the electrostatic field compare?','It is the negative of the energy change.','It always vanishes.','It equals the energy change with the same sign.','The field transfers energy from the potential store.','Consider energy conservation.')],
  i=>{
    const x=i+3,y=x+2+i,q=-1-i%3;
    return work('A '+q+' nC probe moves from '+x+' V to '+y+' V in a static field.',
      N('Signed potential energy change?',q*(y-x),'nJ','Multiply the signed charge by the voltage rise.','Convert nC times volts directly to nJ.'),
      Q(i,'Which endpoint has lower electric potential energy for this probe?','The finish','The start','Both are equal','A negative charge has lower energy at higher potential.','Use the sign of the change.'));
  },
  i=>{
    const x=2*i+3,y=3+i%4,w=2+i;
    return work('A +'+y+' nC charge gains '+w*y+' nJ of kinetic energy while moving from '+x+' V. Only the static electric field does work.',
      N('Final potential?',x-w,'V','Field work is the negative change in electric potential energy.','Subtract the kinetic gain divided by charge.'),
      Q(i,'Would a longer route between the same endpoints change the gain?','No, static electric work is path independent.','Yes, work scales with distance alone.','Yes, the voltage reference changes.','The start and end potentials determine the work.','Keep both endpoints fixed.'));
  });
 install(32,'A bank of plates','Distinguish capacitance, voltage and the charge magnitude on each conductor.',
  'Two conductors face across a gap.|A source sets their voltage difference.|Change the plate area, then the voltage.|What does the charge meter reveal?',
  ['At constant voltage, twice the capacitance gives…','twice the plate charge magnitude.','half the plate charge magnitude.','unchanged plate charge.','Charge magnitude is capacitance times voltage.','Hold voltage constant.'],
  ['Which quantity fixes ideal parallel-plate capacitance at fixed gap and material?','Overlapping area','Sign of the supplied charge','Charging duration alone','The geometry and dielectric set capacitance for a linear device.','Imagine adding equal plate sections side by side.'],
  capacitance,voltage,
  'A linear capacitor has equal and opposite plate charges of magnitude Q = CV. In µF and volts, Q is in µC. The ideal source holds V fixed while effective area sets C. Plate height and field marks are schematic. The meter gives the actual values.',
  'Double capacitance at fixed voltage. Compare with doubling voltage at fixed capacitance.',
  (a,b,p)=>{
    const c=2**a,v=2*(b+1),q=c*v;
    return device('Opposite plates',plates(a,v,p)+info(486,[['Capacitance',c+' µF'],['Voltage',v+' V']]),'Plate charges   ±'+q+' µC',rows([['Capacitance (µF)',c],['Voltage (V)',v],['Positive plate (µC)',q],['Negative plate (µC)',-q]]));
  },
  [N('A 4 µF capacitor is held at 6 V. Charge magnitude on either plate?',24,'µC','Multiply capacitance by voltage.','The micro prefix carries through.'),
   Q(1,'What is the combined net charge of these two ideal plates?','Zero','Twice the magnitude','One plate magnitude','Equal opposite charges cancel in the sum.','Keep the signs.')],
  i=>{
    const c=i+3,v=2+i%4;
    return work('A capacitor connected to an ideal '+v+' V source holds '+c*v+' µC on its positive plate.',
      N('Capacitance?',c,'µF','Divide charge magnitude by voltage.','Use the positive plate alone.'),
      Q(i,'At the same voltage, increasing effective plate area does what?','Draws more charge onto the positive plate','Forces both plates neutral','Reduces capacitance','Larger area increases capacitance in this model with unchanged gap and material.','Consider the source connection.'));
  },
  i=>{
    const c=1+i%5,v=2*(i+3);
    return work('A '+c+' µF capacitor at '+v+' V is disconnected. No charge leaks. A geometry change doubles its capacitance.',
     N('New voltage magnitude?',v/2,'V','Fixed charge gives voltage inversely proportional to capacitance.','Write the initial charge first.'),
     Q(i,'Why would a connected voltage source change this result?','It can exchange charge with the plates.','It removes the dielectric automatically.','It prevents any change of geometry.','An ideal source constrains voltage. Isolation instead constrains charge.','Identify the controlled variable.'));
  });
 install(33,'The energy reservoir','Explain why stored energy grows quadratically with applied voltage.',
  'Follow the rising voltage during charging.|Early arrivals meet a smaller voltage.|Shade the work under the rising line.|Which change doubles the stored energy?',
  ['At fixed capacitance, doubling voltage gives how much stored energy?','Four times','Twice','Half','Energy is proportional to voltage squared.','Both charge and final voltage grow.'],
  ['Why use half the final voltage when calculating charging work?','Voltage rises linearly with charge from zero.','Half the charge disappears.','Only one plate stores charge.','The average voltage for a reversible linear charging path is half the final value.','Consider the area of a triangle.'],
  capacitance,voltage,
  'The straight line gives voltage versus accumulated positive plate charge during ideal charging from zero. Its area is the stored energy U = QV/2 = CV²/2. One µC times one V equals one µJ. Source and resistor losses are outside this stored-energy model.',
  'Raise voltage at fixed capacitance, then double capacitance without changing voltage. Compare area changes.',
  (a,b,p)=>{
    const c=2**a,v=2*b+2,q=c*v,x=69+q*11,y=246-v*26;
    const g=seg([68,76],[68,246],B,3)+seg([68,246],[360,246],B,3)+label(39,98,'V',B,22)+label(318,281,'Q',B,23)+
     path('M69 246L'+xy([x,246])+'L'+xy([x,y])+'Z',D,2,'#4b341f')+seg([69,246],[x,y],A,5)+pin([69+p*(x-69),246+p*(y-246)])+
     info(483,[['Plate charge',q+' µC'],['Voltage',v+' V']]);
    return device('Area under the voltage line',g,'Stored   '+q*v/2+' µJ',rows([['Capacitance (µF)',c],['Voltage (V)',v],['Charge (µC)',q],['Stored energy (µJ)',q*v/2]]));
  },
  [N('A 2 µF capacitor at 4 V stores how much energy?',16,'µJ','Half times two times sixteen gives sixteen.','Square voltage first.'),
   Q(1,'To double stored energy at fixed voltage, change what?','Double capacitance','Halve capacitance','Double voltage','At fixed voltage, capacitance enters once.','Keep the stated control fixed.')],
  i=>{
    const c=i+2,v=2*(1+i%3);
    return work('An ideal linear '+c+' µF capacitor charges from zero to '+v+' V.',
      N('Stored energy?',c*v*v/2,'µJ','The voltage line encloses a triangle.','Use half of final voltage times final charge.'),
      Q(i,'Why would multiplying final charge by full voltage overcount stored energy?','Earlier charge arrives at lower voltage.','Both plates carry positive charge.','The field disappears instantly.','The voltage varies during charging.','Check the line at zero charge.'));
  },
  i=>{
    const c=i+2,v=2+i%3;
    return work('An isolated '+c+' µF capacitor initially at '+v+' V keeps its charge. Work done on it halves the capacitance.',
      N('Increase in stored energy?',c*v*v/2,'µJ','At fixed charge, U = Q²/(2C). Halving C doubles the original energy.','Find the initial energy before the change.'),
      Q(i,'Where can this additional energy come from?','Mechanical work on the system','New charge crossing the isolated boundary','A change of voltage units','Work can change field energy without transferring net charge.','Use energy conservation.'));
  });
 install(34,'A contour crossing','Recover electric field strength and direction from equal-potential contours.',
  'Each line joins equal voltage readings.|Trace a path along one contour.|Compare neighboring lines with equal voltage steps.|Where is the electric field strongest?',
  ['An electrostatic field crosses equipotential lines at what angle where it is nonzero?','A right angle','Zero degrees','Any angle','A tangential component would change the potential along the contour.','Follow a path of constant voltage.'],
  ['For equal voltage differences, what indicates a stronger uniform field?','Closer contours','Wider gaps','More positive absolute readings','The field magnitude is voltage change per perpendicular distance.','Keep voltage change fixed.'],
  rangeControl('spacing','Contour spacing','1 cm','2 cm','4 cm'),ctrl('step','Voltage step to right','−4 V','+4 V','−8 V'),
  'A uniform horizontal field obeys E = −ΔV/Δx. White markers follow the selected vertical equipotential with zero potential change. The arrows indicate field direction. Spacing is drawn to scale and the voltage step is constant between adjacent lines.',
  'Vary spacing without changing the voltage step. Then reverse the voltage slope and follow the arrows.',
  (a,b,p)=>{
    const d=2**a,dv=[-4,4,-8][b],e=-100*dv/d;
    return device('Equipotential map',contours(d*12,Math.sign(e),p)+info(490,[['Spacing',d+' cm'],['Step right',sign(dv)+' V']]),'Field   '+sign(e)+' V/m',rows([['Gap (cm)',d],['Voltage step (V)',dv],['Rightward field (V/m)',e],['Direction',side(e)],['Along contour (V)',0]]));
  },
  [N('An adjacent line 2 cm to the right is 4 V higher. Signed rightward field?',-200,'V/m','Take negative four volts divided by 0.02 metres.','Convert centimetres before dividing.'),
   Q(1,'Where is a positive charge pushed?','Left, toward lower potential','Right, toward higher potential','Along the lines','Electric force points with the electric field for a positive charge.','Use the negative voltage gradient.')],
  i=>{
    const d=1+i%4,v=d*(i+2)*transferSign(i);
    return work('Straight vertical contours in a uniform field are '+d+' cm apart. The change to the next line on the right is '+sign(v)+' V.',
      N('Signed rightward field?',-100*v/d,'V/m','Convert the gap to metres and divide the negative voltage change by it.','A rise gives a negative field component.'),
      keyDir(i,-v,'Which way does the field point?','The electric field points from higher toward lower potential.'),
      Q(i,'How much electric work is done moving a test charge straight along one line?','Zero','It depends on the vertical distance.','It must be negative.','Movement along a contour preserves potential.','Find the voltage difference between the endpoints.'));
  },
  i=>{
    const d=1+i%4,v=(i+4)*d;
    return work('A rightward uniform field has strength '+100*(i+4)+' V/m. A proposed map shows vertical contours '+d+' cm apart with a '+v+' V rise to the right.',
      N('Required signed voltage change for one step right?',-v,'V','Multiply the rightward field by negative displacement in metres.','Potential decreases in the field direction.'),
      Q(i,'How could you correct this map while keeping the same spacing?','Reverse the sequence of potential labels.','Add ten volts to every label.','Rotate only the contours by a quarter turn.','The magnitude matches. The direction is reversed.','Inspect the sign of the voltage slope.'));
  });

 // Ideal DC diagrams use conventional current. mA times kΩ gives V.
 const wire=(x,y,w)=>seg([x,y],[x+w,y],B,5);
 const resistor=(x,y,w=112)=>path('M'+x+' '+y+repeat(8,j=>'l'+w/8+' '+[0,-15,30,-30,30,-30,15,0][j]),A,5);
 const source=(x,y)=>seg([x-31,y-8],[x+31,y-8],A,6)+seg([x-15,y+8],[x+15,y+8],T,5)+label(x-47,y-1,'+',A,23)+label(x-47,y+25,'−',T,23);
 const pulse=(x,y,length,n,p)=>repeat(n,j=>pin([x+length*((p+j/n)%1),y]));
 function loop(p,n){
   return path('M95 171V99H165M277 99H333V257H95V187',B,5)+source(95,179)+resistor(165,99)+pulse(298,257,-187,n,p)+arrow(147,173,126,0,T);
 }
 const wireLaw='Assume steady direct current, ideal leads and a constant-temperature ohmic resistor. Voltage in V divided by resistance in kΩ gives conventional current in mA. ';
 install(41,'Counting crossings','Interpret current as a signed rate of charge transfer.',
  'A detector watches a wire cross section.|Count charge passing in each direction.|Change how long the detector watches.|Which reading measures the flow rate?',
  ['The same charge crosses in half the time. Average current magnitude…','doubles.','halves.','stays fixed.','The time is in the denominator.','Compare equal charge transfers.'],
  ['What does conventional current follow?','The direction positive charge would travel','Always the direction electrons move','The direction of largest resistance','Negative carriers traveling left contribute positive current to the right.','Include both carrier sign and travel direction.'],
  ctrl('amount','Signed rightward charge','+6 mC','−6 mC','+12 mC'),rangeControl('time','Interval','1 s','2 s','3 s'),
  'Average conventional current is net signed charge crossing the marked plane divided by elapsed time. Right is positive. The dots represent packets of positive charge, each worth three mC. The animation compresses each chosen interval to a single comparison.',
  'Reverse the charge transfer, then lengthen the interval. Compare the sign and size of the current.',
  (a,b,p)=>{
    const q=[6,-6,12][a],dt=b+1,n=Math.abs(q)/3,s=Math.sign(q);
    let g=slab(30,125,315,102,'#182f47')+oval(186,176,17,65,A)+arrow(186-87*s,264,174*s,0,T)+
      repeat(n,j=>particle(186+s*((p-.5)*190+26*(j-(n-1)/2)),176,1,9))+info(493,[['Transfer',sign(q)+' mC'],['Interval',dt+' s']]);
    return device('Conventional current',g,sign(q/dt)+' mA',rows([['Transfer (mC)',q],['Time (s)',dt],['Current (mA)',q/dt],['Direction',side(q)]]));
  },
  [N('An interval of 3 s carries −6 mC rightward. Signed average current?',-2,'mA','Divide negative six by three.','Use the same sign as net transfer.'),
   Q(1,'Electrons move left. What is their conventional current direction?','Right','Left','Neither','Both the carrier sign and the leftward direction are negative.','Combine two signs.')],
  i=>{
    const t=2+i%4,q=t*(3+i);
    return work('A total of '+q+' mC in negative carriers moves left over '+t+' s. Take right as positive.',
      N('Signed average current?',q/t,'mA','Negative charge moving left gives positive current.','First identify conventional direction.'),
      Q(i,'What would establish that the current was constant throughout?','Time-resolved evidence across the interval','Only the final total','Knowing the carrier sign','Many histories can share an average.','Consider an early burst followed by a pause.'));
  },
  i=>{
    const t=2+i%4,x=(i+3)*t,y=t;
    return work('In '+t+' s a detector counts '+x+' mC of positive charge moving right and '+y+' mC of positive charge moving left.',
      N('Signed average current to the right?',(x-y)/t,'mA','Subtract opposing charge transfers before dividing by elapsed time.','Net transfer counts both directions.'),
      Q(i,'Could equal opposing streams give zero net current?','Yes, despite motion.','No, motion implies positive current.','Only for negative carriers.','Signed transfers can cancel exactly.','Compare both rates.'));
  });
 install(42,'The slope of a wire','Test Ohm’s law while separately controlling voltage and resistance.',
  'An ideal source drives one resistor.|Set a voltage across its terminals.|Replace the resistor without changing the source.|Which current would the meter show?',
  ['At constant voltage, doubling resistance makes current…','half as large.','twice as large.','stay fixed.','Current equals voltage divided by resistance.','Hold voltage constant.'],
  ['When is one constant resistance a defensible model?','Voltage and current are proportional.','Current is independent of voltage.','The device has any two terminals.','An ohmic element at fixed temperature has a straight voltage-current relation through zero.','Check the voltage to current ratio.'],
  voltage,ctrl('load','Resistance','1 kΩ','2 kΩ','4 kΩ'),
  wireLaw+'The upper source plate is positive. Moving markers follow the return wire. Their speed is schematic. The power reading is voltage times current.',
  'Increase voltage at one load. Then hold voltage fixed and increase resistance.',
  (a,b,p)=>{
    const v=2*(a+1),r=2**b,i=v/r;
    return device('One ideal resistor',loop(p,a+1)+info(491,[['Voltage',v+' V'],['Load',r+' kΩ']]),format(i)+' mA   ·   '+format(i*v)+' mW',rows([['Voltage (V)',v],['Resistance (kΩ)',r],['Current (mA)',i],['Power (mW)',i*v]]));
  },
  [N('At 6 V across 4 kΩ, what current flows?',1.5,'mA','Six divided by four is one and a half.','Use V divided by kΩ.'),
   Q(2,'Which reading tests the same resistor model at another voltage?','The ratio V/I remains fixed.','The product VI remains fixed.','The current always equals zero.','Constant resistance requires a fixed ratio.','Use nonzero voltages.')],
  i=>{
    const r=1+i%4,j=i+2;
    return work('An ideal resistor of '+r+' kΩ has '+r*j+' V across it in a simulation.',
      N('Current?',j,'mA','Divide the voltage by resistance.','The kilo prefix puts the result in milliamperes.'),
      Q(i,'What does doubling voltage do to power at fixed resistance?','Multiplies power by four','Doubles power','Leaves power unchanged','Voltage and current both double.','Use P = VI.'));
  },
  i=>{
    const r=i+2,v=2+i%4;
    return work('A simulated device draws '+v+' mA at '+r*v+' V. A second test doubles the voltage. The observed current is '+(2*v+1)+' mA.',
      N('First test resistance?',r,'kΩ','Take the ratio at the first operating point.','Divide volts by milliamperes.'),
      Q(i,'Does one fixed ohmic resistance fit both exact readings?','No, the current more than doubles.','Yes, the current rises.','Yes, because voltage doubles.','A fixed resistance would double the current exactly.','Compare both ratios.'));
  });
 const junction=(p,f,x)=>path('M47 176H193V105H348M193 176V248H348',B,5)+pin([193,176],W)+
    arrow(65,147,100,0,T)+arrow(225,77,95,0,A)+arrow(x>=0?225:320,274,x>=0?95:-95,0,V)+
    pulse(60,176,108,f,p)+pin([x>=0?225+95*p:320-95*p,248],V);
 install(43,'A missing branch','Reconcile current at a junction and voltage around a loop.',
  'A sensor fails at one junction.|Two neighboring meters still report current.|Follow a loop back to its start.|Which balance would reveal a faulty reading?',
  ['At a steady junction, 5 mA enters and 2 mA exits above. The other branch carries…','3 mA out.','7 mA out.','3 mA in.','No net charge accumulates in steady state.','Account for both exits.'],
  ['Why sum voltage changes around a static loop?','Returning to one point restores its potential.','All resistors have equal drops.','Current vanishes at the source.','The start and end are the same node in this lumped static model.','Track a complete circuit.'],
  ctrl('feed','Current entering','4 mA','6 mA','8 mA'),ctrl('top','Upper exit','1 mA','3 mA','5 mA'),
  'The net current into a steady junction is zero. Lower current is positive outward. A negative value means flow enters on that branch. Separately, signed voltage changes around a closed circuit sum to zero when no changing magnetic flux links the loop.',
  'Raise the upper exit above the feed. Interpret the lower arrow and signed reading.',
  (a,b,p)=>{
    const f=4+2*a,t=1+2*b,x=f-t;
    return device('Steady junction',junction(p,a+1,x)+info(491,[['Feed',f+' mA'],['Upper exit',t+' mA']]),'Lower outward   '+sign(x)+' mA',rows([['Feed (mA)',f],['Upper exit (mA)',t],['Lower outward (mA)',x],['Lower direction',x>0?'Leaves':'Enters']]));
  },
  [N('Feed 4 mA, upper exit 5 mA. Signed lower outward current?',-1,'mA','The missing branch supplies the shortfall.','Outgoing currents sum to the feed.'),
   Q(1,'A static loop rises 8 V and drops 3 V. Which final drop closes it?','5 V','11 V','3 V','Add signed changes to zero.','Find the remaining rise.')],
  i=>{
    const j=i+3,t=i%4+1,v=i+4;
    return work('A steady network takes '+(j+t)+' mA in and sends '+t+' mA through its upper branch. A loop rises '+(v+2)+' V then drops 2 V before one final drop.',
      N('Lower branch current outward?',j,'mA','Subtract the known exit.','Charge is conserved at the junction.'),
      N('Final voltage drop magnitude?',v,'V','Subtract the known drop from the rise.','Trace the loop to its start.'),
      Q(i,'Which constraint tests the branch currents?','Charge conservation','Equal branch lengths','Equal individual voltage drops','Current measures charge per time.','Check accumulation.'));
  },
  i=>{
    const f=2+i,t=f+i+1;
    return work('At a steady junction the arriving feed is '+f+' mA. The upper exit is '+t+' mA. A technician insists the remaining lead must also carry current outward.',
      N('Signed outward current in that lead?',f-t,'mA','An exit can exceed one input if the remaining lead supplies charge.','Take outward as positive for this lead.'),
      Q(i,'What is the least change to the interpretation?','Reverse the assumed direction of that lead.','Discard charge conservation.','Change the voltage reference.','A negative solution indicates an inward current.','Distinguish a reference arrow from a measurement.'));
  },[[0,0],[1,0],[1,1],[0,2]]);
 function parallel(p,n,m){
   const rails=path('M89 171V95H191V253M355 95V284H89V187',B,4)+source(89,179);
   return rails+[95,253].map((y,j)=>wire(191,y,29)+resistor(220,y,100)+wire(320,y,35)+pin([191+29*p,y],j?V:T)).join('')+
     pin([191,95])+pin([191,253])+label(272,162,n+' kΩ',T,22)+label(272,201,m+' kΩ',V,22);
 }
 install(44,'The network audit','Use shared branch voltage, current balance and power to audit two parallel loads.',
  'Two branches share a voltage source.|Read the current in each branch.|Now change only the upper resistor.|Can all the meter readings agree?',
  ['Two parallel resistors share what quantity?','The same voltage difference','The same current in every case','The same power in every case','Each resistor connects the same pair of nodes.','Trace both terminals.'],
  ['What makes the feed current a useful independent check?','It equals the sum of both branch currents.','It equals the larger branch current.','It ignores branch changes.','The junction cannot accumulate charge in the steady model.','Account for all exits.'],
  voltage,ctrl('upper','Upper load','1 kΩ','2 kΩ','4 kΩ'),
  wireLaw+'Both branches span the source. The lower load is 2 kΩ. Add the branch currents at the feed junction, then multiply the feed current by source voltage for total power.',
  'Change one load at fixed voltage. Check the second current and the total power.',
  (a,b,p)=>{
    const v=2*a+2,r=2**b,h=v/r,j=v/2;
    return device('Parallel loads   ·   '+v+' V',parallel(p,r,2)+info(499,[['Upper',format(h)+' mA'],['Lower',format(j)+' mA']]),'Feed   '+format(h+j)+' mA',rows([['Supply (V)',v],['Upper load (kΩ)',r],['Upper current (mA)',h],['Lower current (mA)',j],['Feed (mA)',h+j],['Total power (mW)',v*(h+j)]]));
  },
  [N('Two parallel loads of 4 kΩ and 2 kΩ span 6 V. Feed current?',4.5,'mA','The upper takes 1.5 mA and lower takes 3 mA.','Each sees the entire supply voltage.'),
   Q(1,'Double only the upper load resistance. What stays fixed with this ideal source?','Lower current','Upper current','Total power','The lower voltage and resistance are unchanged.','Check the branch terminals.')],
  i=>{
    const v=2*(i+2),r=1+i%2;
    return work('Two parallel loads of '+r+' kΩ and 2 kΩ share an ideal '+v+' V source.',
      N('Total feed current?',v/r+v/2,'mA','Add the two voltage to resistance ratios.','Both loads see the same voltage.'),
      N('Total power?',v*(v/r+v/2),'mW','Multiply supply voltage by total current.','V times mA gives mW.'),
      Q(i,'If the upper branch opens, what happens to the intact lower branch?','Its voltage and current stay fixed.','Its current doubles.','Its voltage vanishes.','The intact branch still spans the ideal source.','Follow the remaining path.'));
  },
  i=>{
    const v=2+i%4,a=1+i%3,r=i+2;
    return work('Two parallel branches draw a combined '+(a+v)+' mA at '+r*v+' V. The upper sensor reports '+a+' mA. A label on the lower branch claims '+(r+1)+' kΩ.',
      N('Resistance implied for the lower load?',r,'kΩ','Subtract upper current and divide common voltage by lower current.','Use the junction first.'),
      Q(i,'How should the label be judged if the meters are exact?','Its resistance is too high.','Its resistance is too low.','It agrees with the meters.','A larger resistance would draw less current than observed.','Compare the recovered resistance with the label.'));
  });

 // Induction. Define the normal and circuit sense before assigning polarity.
 function axial(x,y,inward,r=15){
   return disk([x,y],r,K,B,2)+(inward?seg([x-r*.5,y-r*.5],[x+r*.5,y+r*.5],B,3)+seg([x-r*.5,y+r*.5],[x+r*.5,y-r*.5],B,3):disk([x,y],4,B,B,1));
 }
 const emf='Faraday’s law gives average emf = −N × change in flux per turn divided by elapsed time. All N turns link the same flux. A change in mWb divided by seconds gives mV. ';
 install(51,'The sideways force','Use the vector product to predict the magnetic force on a moving charge.',
  'A moving charge enters a magnetic field.|Read the crosses and the dots.|Keep the velocity pointed right.|Which way will the particle turn?',
  ['A positive charge travels right with a field into the page. Initial magnetic force?','Up','Down','Right','Right crossed with inward points upward using the right hand rule.','Use velocity first, then magnetic field.'],
  ['Why does this magnetic force alone preserve speed?','It is perpendicular to velocity.','It is always zero.','It points along the path.','The component of magnetic force along velocity vanishes, so it does no work.','Check which component can change kinetic energy.'],
  ctrl('field','Magnetic field','Into page','Out of page','Right'),ctrl('charge','Moving charge','+1 nC','−1 nC','+2 nC'),
  'The charge moves right at 2 m/s in a 3 T field. Crosses point into the page and dots point out. The instant shown uses F = q v × B. For a positive charge, right crossed with inward points up. Reversing charge reverses force. Parallel vectors give zero.',
  'Reverse field, then reverse charge. Finally align velocity with field and inspect the force.',
  (a,b,p)=>{
    const q=charges[b],f=q*[6,-6,0][a];
    const g=repeat(3,j=>repeat(5,k=>a===2?arrow(38+65*k,94+80*j,30,0,B,3):axial(53+65*k,94+80*j,a===0,11)))+
     slab(102,134,193,82)+arrow(190,175,83,0,T)+diamond([199+55*p,175],T)+particle(158,175,q,18)+
     (f?arrow(158,175-27*Math.sign(f),0,-Math.sign(f)*(32+3*Math.abs(f)),A):'')+
     info(489,[['Field',['In','Out','Right'][a]],['Charge',sign(q)+' nC']]);
    return device('Velocity right   ·   2 m/s',g,[f>0?'Up':f<0?'Down':'Zero',Math.abs(f)+' nN'].join('   ·   '),rows([['Field',['Into page','Out of page','Right'][a]],['Charge (nC)',q],['Upward force (nN)',f],['Power by magnetic force (nW)',0]]));
  },
  [N('A +2 nC charge travels right at 2 m/s. Field 3 T out of the page. Signed upward force?',-12,'nN','Right crossed with out points down. Multiply two times two times three.','Use a negative sign for downward force.'),
   Q(0,'What if the field were along the velocity?','No magnetic force','Double force','The particle must stop','A parallel velocity has no component across the field.','Check the cross product.')],
  i=>{
    const q=(i+2)*transferSign(i),v=2+i%4;
    return work('A '+sign(q)+' nC charge moves right at '+v+' m/s through a 2 T magnetic field into the page.',
      N('Signed upward force?',2*q*v,'nN','A positive charge would turn upward. Apply the actual sign.','Velocity and field are perpendicular.'),
      Q(i,'What can the magnetic force alone change here?','Direction of velocity','Kinetic energy','Particle charge','Magnetic force does no work.','Use the angle between force and velocity.'));
  },
  i=>{
    const q=1+i%3,v=i+3;
    return work('A +'+q+' nC charge has velocity components '+v+' m/s across a 2 T field and '+(v+1)+' m/s along it.',
      magnitude('Magnetic force magnitude?',2*q*v,'Only the perpendicular velocity enters.','Exclude the component parallel to the field.'),
      Q(i,'What path follows in this uniform field with no other forces?','A helix','A straight line parallel to the field','A circle confined to one transverse plane','Circular motion combines with constant motion along the field.','Both components are nonzero.'));
  });
 install(52,'The changing trace','Measure average induced voltage using flux change per turn and elapsed time.',
  'The coil records a changing magnetic flux.|Compare the start and finish marks.|Now stretch the recording in time.|What would the voltage meter report?',
  ['What emf does a constant nonzero flux induce in a stationary coil?','Zero','A constant positive emf','It rises with time.','A constant flux has zero rate of change.','Compare successive flux readings.'],
  ['Why specify flux per turn?','Every linked turn contributes to emf.','Turns cancel in every coil.','Turn count sets elapsed time.','Identical series turns add their induced voltages.','Distinguish a single turn from the whole winding.'],
  ctrl('end','Final flux per turn','2 mWb','6 mWb','0 mWb'),rangeControl('time','Interval','1 s','2 s','4 s'),
  emf+'The ten-turn coil starts at +2 mWb per turn. The trace is linear over the selected interval. Positive traversal follows the right hand rule about the chosen positive normal.',
  'Hold the same final flux and stretch time. Then compare a rising trace with a falling one.',
  (a,b,p)=>{
    const f=[2,6,0][a],dt=2**b,v=-10*(f-2)/dt,x=63+68*dt,y=260-27*f;
    const g=seg([63,78],[63,260],B,3)+seg([63,260],[355,260],B,3)+label(226,290,'Time',B,21)+
     seg([63,206],[x,y],A,5)+pin([63+68*dt*p,206+(y-206)*p],T)+info(488,[['Final flux',f+' mWb'],['Time',dt+' s']]);
    return device('Flux per turn   ·   10 turns',g,'Induced   '+sign(v)+' mV',rows([['Initial flux (mWb)',2],['Final flux (mWb)',f],['Time (s)',dt],['Average emf (mV)',v]]));
  },
  [N('Ten turns, flux per turn rises from 2 to 6 mWb in 2 s. Signed average emf?',-20,'mV','Multiply the positive rate by negative ten.','Subtract the initial flux before dividing.'),
   Q(2,'The same change takes twice as long. Which value halves?','Average emf magnitude','Number of turns','Total flux change','The change is spread over twice the interval.','Hold the endpoints fixed.')],
  i=>{
    const n=i+3,t=1+i%4,f=2+t*(1+i%3);
    return work('A coil has '+n+' turns. Flux per turn rises from 2 mWb to '+f+' mWb over '+t+' s. Positive circulation follows the positive normal.',
      N('Signed average emf?',-n*(f-2)/t,'mV','Multiply the rate of change by minus the number of turns.','Use the change per turn.'),
      Q(i,'Does this determine each instantaneous emf without a trace between the endpoints?','No, the rate may vary.','Yes, endpoints imply a straight line.','Yes, turn count fixes the waveform.','Average rate permits many time histories.','Compare a smooth ramp with a short pulse.'));
  },
  i=>{
    const n=i+2,t=1+i%3;
    return work('A '+n+' turn coil gains '+t*3+' mWb per turn linearly in '+t+' s and loses the same flux linearly in '+2*t+' s. Use the same positive orientation throughout.',
      N('Signed emf during the return?',1.5*n,'mV','The flux is falling during the longer interval.','Use only the return time.'),
      Q(i,'Average emf over the whole excursion?','Zero','Positive','Negative','The initial and final flux linkages match.','Weight each segment by duration.'));
  });
 const sense=b=>b>0?'Counterclockwise':b<0?'Clockwise':'None';
 function circulation(sign,p){
   let g=disk([183,176],96,'none','#693f28',16)+disk([183,176],96,'none',A,6);
   if(!sign)return g;
   const t=-sign*2*Math.PI*p;
   return g+arrow(183+29*sign,80,-58*sign,0,T,7)+pin([183+96*Math.cos(t),176+96*Math.sin(t)],W);
 }
 install(53,'A ring that resists change','Choose the induced circulation by opposing a signed change of magnetic flux.',
  'Face a conducting ring head on.|Dots represent fields pointing toward you.|Is that field growing or shrinking?|Which circulation could oppose the change?',
  ['Outward flux increases. The induced field points…','into the page.','out of the page.','along the ring.','The response opposes the outward increase.','Identify the change first.'],
  ['What if outward flux decreases?','The induced field points out.','The induced field always points in.','No response is possible.','An outward induced field opposes a decrease in outward flux.','Oppose the change rather than the existing direction.'],
  ctrl('initial','Initial flux','+2 mWb','−2 mWb','+4 mWb'),ctrl('final','Final flux','+2 mWb','+4 mWb','−2 mWb'),
  'View the single ring face on. Out of the page is positive. Counterclockwise current creates an outward field. The exposure lasts one second with linear flux change. Assume a resistive ring with negligible self-inductance. The central symbol shows the induced field, and the arrow shows conventional current.',
  'Hold initial flux fixed and choose a rise or fall. Compare circulation when only the change reverses.',
  (a,b,p)=>{
    const u=[2,-2,4][a],v=[2,4,-2][b],e=u-v;
    return device('Out of page is positive',circulation(Math.sign(e),p)+(e?axial(183,176,e<0,29):label(183,184,'Zero'))+
      info(486,[['Initial',sign(u)+' mWb'],['Final',sign(v)+' mWb']]),sense(e)+'   ·   '+sign(e)+' mV',
      rows([['Initial (mWb)',u],['Final (mWb)',v],['Emf (mV)',e],['Circulation',sense(e)],['Induced field',e>0?'Out':e<0?'In':'None']]));
  },
  [N('From +4 to +2 mWb in 1 s, one turn. Signed emf with counterclockwise positive?',2,'mV','The flux change is negative, giving a positive emf.','Subtract final from initial for a one-second, one-turn case.'),
   Q(2,'Which current would reinforce the remaining outward field as it decreases?','Counterclockwise','Clockwise','No current','A counterclockwise current creates outward field.','Curl fingers with current and use the thumb for field.')],
  i=>{
    const u=i+4,v=(i%2?2*u:1),e=u-v;
    return work('A single resistive loop with negligible inductance sees outward flux change linearly from +'+u+' to +'+v+' mWb in 1 s. Counterclockwise is positive.',
      N('Signed emf?',e,'mV','Take negative flux change per second.','Use the specified normal.'),
      Q(i,'Which way does the conventional current flow?',sense(e),sense(-e),'No current','Positive emf drives positive circulation in this resistive loop.','Inspect the sign of emf.'));
  },
  i=>{
    const n=i+3;
    return work('In a '+n+' turn open coil the flux per turn increases from −4 to −2 mWb in 2 s. Outward is positive and defines positive circulation.',
      N('Signed average emf?',-n,'mV','The signed flux increases even though its magnitude falls.','Calculate final minus initial, keeping both negatives.'),
      Q(i,'Why can a terminal voltage exist without sustained conduction current?','The circuit is open.','The flux stays constant.','The turns cancel.','A changing linkage drives an emf. The ideal open path prevents a sustained loop current.','Check continuity of the path.'));
  });
 // A smooth spatial calibration, not a dipole field solver. The slider
 // samples instantaneous position. Speed is a separate signed input.
 const phi=x=>32/(4+x*x);
 function pickup(a,b,p){
   const x=a-4,v=[1,2,-2,0][b],volts=640*x*v/(4+x*x)**2;
   const X=320+47*(x-v*(1-p)*.4);
   const coil=front=>repeat(10,j=>{
     const k=309+2.5*j;
     return path('M'+k+' 87C'+(k+(front?53:-53))+' 87 '+(k+(front?53:-53))+' 249 '+k+' 249',front?(j%2?A:'#b86739'):'#885431',3);
   });
   const bar=slab(X-68,143,136,50,'#154966',B)+slab(X,143,68,50,'#94412e',A);
   const poles=[-34,34].map((dx,j)=>disk([X+dx,168],16,j?'#803021':'#11395b','none')+label(X+dx,177,j?'N':'S',W,24)).join('');
   const halo=repeat(3,j=>{
     const dx=93+j*13,dy=54+j*17;
     return [-1,1].map(s=>path('M'+xy([X+63,168])+'C'+xy([X+dx,168+s*dy])+' '+xy([X-dx,168+s*dy])+' '+xy([X-63,168]),D,2)+arrow(X+14,168+s*.75*dy,-28,0,B,2)).join('');
   });
   const axis=seg([61,168],[579,168],D,2,'6 6')+repeat(9,j=>seg([132+47*j,258],[132+47*j,268],B,2))+
     label(132,290,'−4',B,21)+label(320,290,'0',B,21)+label(508,290,'+4',B,21);
   const motion=v?arrow(X-23*v,80,46*v,0,T):disk([X,80],7,T,K);
   return device('Ten turns   ·   position in cm',axis+halo+coil(false)+bar+coil(true)+poles+motion,
     sign(v)+' cm/s   ·   '+sign(volts)+' mV',rows([['Position (cm)',x],['Speed to right (cm/s)',v],['Flux per turn (mWb)',phi(x)],['Emf (mV)',volts],['Polarity',volts===0?'Zero':volts>0?'Positive':'Negative']]));
 }
 install(54,'Through the pickup coil','Predict when a translating magnet produces zero voltage and when polarity reverses.',
  'A bar magnet approaches the pickup.|Move it through the copper turns.|Compare equal positions at different speeds.|Where does the voltage change sign?',
  ['A magnet is held still at peak flux. What is the steady induced voltage?','Zero','The largest possible voltage','Always negative','The flux no longer changes.','Separate position from motion.'],
  ['Why could the voltage reverse at the same position?','Velocity can reverse.','The number of turns must change.','One fixed position fixes voltage.','Reversing velocity reverses the rate of change wherever the slope is nonzero.','Compare motion in opposite directions.'],
  rangeControl('position','Magnet center',...range(9,j=>sign(j-4)+' cm')),ctrl('velocity','Velocity','1 cm/s right','2 cm/s right','2 cm/s left','Stopped'),
  'Drag the position slider to sample the magnet center x in cm. Select the instantaneous velocity v in cm/s separately. Positive is right. A symmetric teaching calibration gives flux per turn Φ = 32/(4 + x²) mWb with positive normal right. For ten turns, emf is −10 v times the spatial slope of Φ, or 640xv/(4 + x²)² mV. This ideal pickup has no load or lag. Faint field loops are schematic.',
  'Compare speeds at −2 cm, then cross to +2 cm. Test a stopped magnet and the center before predicting polarity.',
  pickup,
  [N('At −2 cm the flux slope is +2 mWb per cm. For ten turns at 2 cm/s right, signed emf?',-40,'mV','Multiply slope by velocity and then by negative ten.','First find flux change per second.'),
   Q(1,'At x = 0 the magnet keeps moving right. Why is the instantaneous signal zero?','The flux slope is zero at its peak.','The flux vanishes.','The coil loses its turns.','A smooth maximum has zero derivative at that instant.','Look at the calibration near its center.')],
  i=>{
    const n=i+3,v=1+i%4,g=2*transferSign(i);
    return work('A '+n+' turn pickup sees spatial flux slope '+sign(g)+' mWb per cm per turn. The magnet travels right at '+v+' cm/s. Use right as the positive normal.',
      N('Signed instantaneous emf?',-n*g*v,'mV','Multiply spatial slope by velocity, then by the negative turn count.','Convert change per centimetre to change per second.'),
      Q(i,'If the magnet immediately retraces its motion at the same speed, what happens at this point?','Polarity reverses at equal magnitude.','Flux must be zero.','Voltage stays unchanged.','The position and spatial slope match. Velocity changes sign.','Which factor reverses?'));
  },
  i=>{
    const n=i+5,k=2+i%3,v=1+i%4;
    return work('A symmetric '+n+' turn coil has slope +'+k+' mWb per cm per turn on the left and the opposite slope at the mirrored point. The magnet first travels right at '+v+' cm/s on the left. Later it travels left at twice this speed on the right.',
      N('Signed first emf?',-n*v*k,'mV','Use the negative turn count times spatial slope times velocity.','Take right as positive.'),
      N('Signed second emf?',-2*n*v*k,'mV','Both slope and velocity change sign. Only the speed magnitude doubles.','Use a negative velocity at the mirrored position.'),
      Q(i,'Does matching polarity establish the same direction of travel?','No, the slope can reverse too.','Yes, polarity determines velocity by itself.','Only if the coil is symmetric.','The measurement constrains a product of two signed factors.','Compare the two encounters.'));
  },[[0,0],[2,0],[2,1],[6,1]]);

 // Propagation. Distinguish instantaneous power density from cycle averages.
 install(61,'Across the empty gap','Connect a changing electric flux with the magnetic field around a charging capacitor.',
  'Current reaches one plate of a capacitor.|The gap between plates contains vacuum.|Follow two surfaces across this loop.|What keeps the magnetic predictions consistent?',
  ['Can a changing electric field contribute to magnetic circulation in vacuum?','Yes','Only if electrons span the gap','Only after charging ends','The Maxwell correction accounts for changing electric flux.','Look beyond transport of charge.'],
  ['What keeps an ideal capacitor gap free of conduction current?','There is no conducting path between plates.','Each plate stays neutral.','Its electric field is always zero.','Charge can collect on facing plates without traversing the gap.','Distinguish charge motion in the leads from the field in the gap.'],
  capacitance,ctrl('rate','Voltage slope','+1 V/ms','+3 V/ms','−2 V/ms'),
  'Electric flux through a closed shell tracks enclosed charge. Net magnetic flux through a closed shell is zero. Changing magnetic flux drives electric circulation. In the Maxwell correction, changing electric flux also drives magnetic circulation. Here a constant ideal C in µF times voltage slope in V/ms gives gap displacement current in mA, equal to the lead current. No conduction crosses the vacuum.',
  'Compare the two current readings while changing slope. Reverse the ramp to check the sign.',
  (a,b,p)=>{
    const c=2**a,k=[1,3,-2][b],i=c*k,h=46+20*a;
    let g=seg([40,180],[124,180],B,5)+seg([234,180],[322,180],B,5)+slab(111,180-h,14,2*h,'#81542f',A)+slab(233,180-h,14,2*h,'#82532c',A)+
      oval(179,180,30,h+18,V,3)+arrow(75-28*Math.sign(k),144,56*Math.sign(k),0,T);
    g+=repeat(Math.abs(k),j=>arrow(179-42*Math.sign(k),180+(j-(Math.abs(k)-1)/2)*32,84*Math.sign(k),0,A,4))+
      pin([179+30*Math.cos(p*2*Math.PI),180+(h+18)*Math.sin(p*2*Math.PI)],V)+
      info(488,[['Capacitance',c+' µF'],['Slope',sign(k)+' V/ms']]);
    return device('One loop   ·   two surfaces',g,'Lead and gap   '+sign(i)+' mA',rows([['Capacitance (µF)',c],['Slope (V/ms)',k],['Lead (mA)',i],['Displacement (mA)',i],['Gap conduction (mA)',0]]));
  },
  [N('A 4 µF capacitor ramps at −2 V/ms. Signed displacement current?',-8,'mA','Multiply the constant capacitance by signed voltage slope.','A falling voltage has negative slope.'),
   Q(2,'If the voltage then holds constant and nonzero, what vanishes in this ideal model?','Displacement current','Stored field energy','Plate charge','The field persists but its rate of change is zero.','Separate a field from its derivative.')],
  i=>{
    const c=i+3,k=transferSign(i)*(2+i%3);
    return work('An ideal '+c+' µF vacuum capacitor has a voltage slope of '+sign(k)+' V/ms.',
      N('Signed displacement current?',k*c,'mA','Capacitance times voltage slope gives the current.','One µF times one V/ms is one mA.'),
      Q(i,'Why can a magnetic loop crossing the gap agree with one surface cutting the lead?','Changing electric flux supplies the gap term.','Electrons must conduct through vacuum.','The changing voltage destroys the magnetic field.','The displacement contribution matches the lead current.','Compare the surfaces bounded by the same loop.'));
  },
  i=>{
    const c=i+2,k=2+i%3,h=3+i%4;
    return work('A lossy '+c+' µF capacitor ramps at +'+k+' V/ms. A parallel leak carries +'+h+' mA through the same bounded region. Both terms use the same positive normal.',
      N('Total current entering the magnetic circulation law?',c*k+h,'mA','Sum conduction and displacement contributions.','The leak adds to the ideal capacitor term.'),
      Q(i,'When the voltage stops changing but leakage continues, which term remains?','The conduction term','Only displacement current','Neither term','A steady electric field can support conduction in the leaky material.','Check which term depends on the slope.'));
  });
 const wave=(cycles,p,amp,center,width,color,sg=1,dash='')=>plot(u=>[46+width*u,center-sg*amp*Math.sin(2*Math.PI*(cycles*u-p))],128,color,4,dash);
 install(62,'Crests in transit','Relate wavelength, frequency and the electric and magnetic amplitudes of a vacuum plane wave.',
  'Track a crest across the viewing window.|Count how many wavelengths fit inside.|Change frequency without changing the medium.|Which measurements must adjust together?',
  ['Double frequency in vacuum. Wavelength becomes…','half as large.','twice as large.','unchanged.','Wave speed is frequency times wavelength.','Keep speed fixed.'],
  ['For one vacuum plane wave, what connects peak E and B?','E equals light speed times B.','They must have identical SI numbers.','Their peaks must be a quarter cycle apart.','In a traveling vacuum plane wave, both fields peak together and E/B equals c.','Use a single traveling wave.'],
  ctrl('frequency','Frequency','50 MHz','100 MHz','150 MHz'),ctrl('amplitude','Peak electric field','3 V/m','6 V/m','9 V/m'),
  'A sinusoidal plane wave travels in vacuum. With c ≈ 300 million m/s, wavelength in m is 300 divided by frequency in MHz. E and B are perpendicular and in phase. The electric trace shows a 6 m window. Each preview advances by one cycle in slowed time.',
  'Compare wavelengths as frequency rises. Hold frequency fixed while changing field amplitude.',
  (a,b,p)=>{
    const f=50*(a+1),e=3*(b+1),length=300/f;
    const g=seg([46,170],[350,170],B,2)+wave(a+1,p,25*(b+1),170,304,T)+guideLine(46,350,266)+label(198,294,'6 m',B,21)+
     info(490,[['Frequency',f+' MHz'],['Peak E',e+' V/m']]);
    return device('Traveling electric field',g,'Wavelength '+length+' m   ·   B peak '+10*(b+1)+' nT',rows([['Frequency (MHz)',f],['Wavelength (m)',length],['Peak E (V/m)',e],['Peak B (nT)',10*(b+1)]]));
  },
  [N('Using c ≈ 300 million m/s, wavelength at 150 MHz?',2,'m','Divide three hundred by one hundred fifty.','Mega means one million.'),
   Q(1,'Does doubling electric amplitude double the vacuum wave speed?','No, the vacuum speed stays fixed.','Yes, larger fields travel faster.','It halves the speed.','Amplitude can vary at the same speed and wavelength.','Keep the medium unchanged.')],
  i=>{
    const f=[2,3,4,5,6,10,12,15,20,25,30,50,60,75,100,150][i%16],t=3+i,n=f*t;
    return work('A periodic vacuum signal completes '+n+' cycles in '+t+' microseconds. Use 300 million m/s.',
      N('Frequency?',f,'MHz','One cycle per microsecond is one MHz.','Divide cycles by duration.'),
      N('Wavelength?',300/f,'m','Use speed divided by frequency.','Cancel the two factors of a million.'),
      Q(i,'Changing only amplitude leaves what unchanged?','Crest spacing','Peak magnetic field','Average intensity','The medium and frequency determine wavelength.','Check what enters the speed relation.'));
  },
  i=>{
    const e=3*(i+2);
    return work('A claimed single traveling vacuum plane wave has peak electric field '+e+' V/m and magnetic field '+(10*(i+2)+2)+' nT. Use c = 300 million m/s for this model.',
      N('Magnetic peak required by the electric reading?',10*(i+2),'nT','Divide by the model speed and convert tesla to nanotesla.','One nT corresponds to 0.3 V/m here.'),
      Q(i,'Are the exact readings consistent with that model?','No, the reported magnetic peak is too high.','Yes, any perpendicular amplitudes work.','No, the electric reading is too high.','The ratio must match the chosen speed.','Compare with the reported value.'));
  });
 const EH='Use the Poynting vector S = E × H, where H is magnetic field strength in A/m. The product of V/m and A/m gives W/m². Up crossed with out of the page points right. ';
 install(63,'A direction for energy','Use the electric and magnetic vectors to infer the direction and density of energy flow.',
  'The electric arrow points up.|The magnetic marker points through the screen.|Cross the fields in that order.|Where does the energy flow?',
  ['E points up and H points out of the page. Which way is E × H?','Right','Left','Up','The ordered cross product follows the right hand rule.','Point fingers up and curl toward the viewer.'],
  ['Reverse both perpendicular vectors. How does the flow change?','It stays the same.','It reverses.','It drops to zero.','Two sign reversals cancel in a product.','Reverse one vector at a time.'],
  ctrl('electric','Electric field','2 V/m up','2 V/m down','4 V/m up'),ctrl('magnetic','Magnetic field H','1 A/m out','1 A/m in','2 A/m out'),
  EH+'These independent local readings are instantaneous. They do not assume a single vacuum wave. Up and out are the positive directions. A cross means into the page and a dot means out.',
  'Reverse E, then reverse H as well. Compare the horizontal energy arrow after each change.',
  (a,b,p)=>{
    const e=[2,-2,4][a],h=[1,-1,2][b],s=e*h;
    const g=arrow(174,175,0,-e*24,T)+arrow(174,175,Math.sign(s)*(51+10*Math.abs(s)),0,A,7)+
     diamond([174+Math.sign(s)*(51+10*Math.abs(s))*p,175],A)+axial(174,175,h<0,18)+info(489,[['Upward E',sign(e)+' V/m'],['Outward H',sign(h)+' A/m']]);
    return device('Energy flux   ·   E × H',g,side(s)+'   ·   '+Math.abs(s)+' W/m²',rows([['Upward E (V/m)',e],['Outward H (A/m)',h],['Rightward S (W/m²)',s],['Direction',side(s)]]));
  },
  [N('E is 4 V/m up. H is 1 A/m into the page. Signed rightward S?',-4,'W/m²','Up crossed with inward points left.','Take outward H as positive.'),
   Q(2,'What is measured by W/m²?','Power crossing unit normal area','Total energy over all time','Electric potential alone','Flux density needs area and time to obtain total transferred energy.','Distinguish power from energy.')],
  i=>{
    const e=(i+2)*transferSign(i),h=1+i%4;
    return work('At one instant E has signed upward component '+sign(e)+' V/m and H has signed outward component +'+h+' A/m. Other components vanish.',
      N('Signed rightward energy flux density?',e*h,'W/m²','Multiply the signed perpendicular components in E then H order.','Up crossed with outward points right.'),
      Q(i,'What happens if only H reverses?','The flow reverses with unchanged magnitude.','The flux doubles.','No change occurs.','A single reversed factor reverses a cross product.','Keep E fixed.'));
  },
  i=>{
    const s=i+2,area=1+i%4,t=2+i%3;
    return work('Power flux density is uniformly '+s+' W/m² over a '+area+' m² sensor for '+t+' s. The positive sensor normal makes an angle of 60° to the flow.',
      N('Energy crossing the sensor?',s*area*t/2,'J','Multiply by projected area and exposure time.','Cosine of sixty degrees is one half.'),
      Q(i,'What if the normal becomes perpendicular to the flow?','Zero energy crosses the face.','Energy transfer doubles.','The source switches off.','The projected area vanishes.','Look at the normal component.'));
  });
 install(64,'The crossing traces','Distinguish instantaneous and average power and infer travel direction from phase.',
  'Two traces share one time axis.|Read their signs at matching instants.|Compare a crest with a trough.|Can energy flow reverse between samples?',
  ['A traveling wave reverses both field signs half a cycle later. What happens to its energy direction?','It stays fixed.','It reverses every half cycle.','The flow is always zero.','An ordered product preserves its direction when both signs flip.','Multiply signs at corresponding times.'],
  ['Why sample both traces at the same time?','Power depends on their simultaneous product.','Only the electric trace matters.','Both separate means always give power.','The product can have a nonzero average even if each signal averages to zero.','Distinguish mean product from product of means.'],
  ctrl('phase','H relative to E','In phase','Opposite phase','Quarter cycle behind'),ctrl('strength','Electric peak','2 V/m','4 V/m','6 V/m'),
  EH+'Two local sinusoidal probes have the same frequency. Top is upward E, bottom is outward H with peak 2 A/m. For phase lag δ the signed cycle mean is half the peak product times cos δ. A quarter-cycle lag permits alternating local flux with zero net transfer. This case need not be one traveling wave.',
  'Compare in-phase and opposing traces. Shift by a quarter cycle and distinguish zero mean from zero instantaneous flux.',
  (a,b,p)=>{
    const e=2*(b+1),lag=[0,.5,.25][a],m=e*[1,-1,0][a],x=46+319*p;
    const g=seg([46,114],[365,114],B,2)+seg([46,236],[365,236],B,2)+
      wave(1,0,8*e,114,319,T)+wave(1,lag,43,236,319,A,1,'9 4')+
      seg([x,67],[x,285],V,2)+pin([x,114-8*e*Math.sin(2*Math.PI*p)])+diamond([x,236-43*Math.sin(2*Math.PI*(p-lag))])+
      info(496,[['E peak',e+' V/m'],['H lag',lag*360+'°']]);
    return device('One cycle   ·   E above H',g,'Mean rightward   '+sign(m)+' W/m²',rows([['Peak E (V/m)',e],['Peak H (A/m)',2],['Lag (°)',lag*360],['Mean S (W/m²)',m],['Net direction',m?side(m):'None']]));
  },
  [N('Opposite phase, E peak 4 V/m and H peak 2 A/m. Signed mean power density to the right?',-4,'W/m²','Half the product of peak values times negative one gives negative four.','Use cosine of 180 degrees.'),
   Q(2,'Does zero mean at a quarter-cycle lag imply zero product at every instant?','No, opposite transfers can cancel.','Yes, one probe is always zero.','Yes, both probes must be broken.','Each field can be nonzero while instantaneous power alternates signs.','Check between zero crossings.')],
  i=>{
    const e=2*(i+3),h=1+i%4,k=transferSign(i);
    return work('Sinusoidal upward E and outward H have peaks '+e+' V/m and '+h+' A/m. At the positive E crest, signed H equals '+sign(k*h)+' A/m. Both signals have equal frequency and zero offset.',
      N('Signed instantaneous rightward flux density at this crest?',k*e*h,'W/m²','Multiply the simultaneous signed fields.','At this instant E equals its positive peak.'),
      N('Signed mean over a full cycle?',k*e*h/2,'W/m²','The crest pairing fixes either equal or opposite phase. A squared sinusoid averages one half.','Check if the H peak is positive or negative at the E crest.'),
      Q(i,'Would two unsigned peak magnitudes alone establish the direction?','No, the relative phase matters.','Yes, magnitudes determine all signs.','Yes, a wave always moves right.','Reversing one trace leaves both magnitudes unchanged.','Compare the two possible peak pairings.'));
  },
  i=>{
    const e=2*(i+2),h=1+i%4,t=2+i%3;
    return work('Upward E and outward H are sinusoids of equal frequency with peaks '+e+' V/m and '+h+' A/m. H lags E by 60°. A perpendicular sensor of area 2 m² observes '+t+' s covering whole cycles. Positive normal points right.',
      N('Mean signed power density?',e*h/4,'W/m²','Half the peak product times one half for the phase factor.','Use cosine of sixty degrees.'),
      N('Net energy through the sensor?',e*h*t/2,'J','Multiply mean power density by area and time.','The recording spans whole cycles.'),
      Q(i,'A reviewer multiplies the separate zero means. What is missing?','The correlation within each cycle','A conversion of seconds to minutes','The choice of a larger sensor','The mean of a product retains information about simultaneous fluctuations.','Both traces can be positive together.'));
  });
})(typeof window==='undefined'?globalThis:window);
