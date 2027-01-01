/* Stellar Evolution · U09-P02. Original synthetic observations and analytic models.
   Illustrative tracks, not catalogs or predictive stellar structure codes. */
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
   const id='U09-P02-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='stellarcourse'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#493556"/><stop offset=".57" stop-color="#161e39"/><stop offset="1" stop-color="#070f24"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(29,j=>disk([370+j*43%260,55+j*71%231],1+j%2,'#35526f','none'))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Stellar Evolution',lines,controls,trials,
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

 const mass=(ask,n,why)=>count(ask,n,'mass units',why,'Use the stated mass scale.');
 const power=(ask,n,why)=>count(ask,n,'luminosity units',why,'Use the specified intrinsic luminosity convention.');
 const years=(ask,n,why)=>count(ask,n,'time units',why,'Use the lifetime rule given for this illustrative track.');
 const starNote='These synthetic stars are examples. Icons are schematic. ';
 const paint=[['#d46b33','#ffad66','#ffdab6'],['#e7a452','#ffdf95','#fff7d3'],['#558fef','#aacbf9','#edf6ff']];
 function star(x,y,r,hue=1,p=1){
   const [edge,core,f]=paint[hue];
   return repeat(5,j=>disk([x,y],r*(1.47-j*.1),edge+'14','none'))+
     repeat(22,j=>seg(pos(x,y,r*(.99+.07*Math.sin(j)),j*360/22+p*5),pos(x,y,r*(1.07+.09*(1+Math.sin(j*13))),j*360/22+p*5),edge,1))+
     disk([x,y],r,edge,core,2)+disk([x-r*.04,y-r*.04],r*.92,core,'none')+disk([x-r*.13,y-r*.13],r*.7,f,'none')+
     repeat(29,j=>disk(pos(x,y,r*(.23+.59*((31*j)%29)/29),j*137+p*4),r*(.023+j%2*.009),edge+'54','none'));
 }
 const fluxQ=i=>Q(i,'What makes apparent brightness ambiguous?', 'Both luminosity and distance can affect the received flux.','All stars emit the same power.','Flux cannot depend on distance.','A nearby faint source can look brighter than a distant luminous one.');
 const distanceQ=i=>Q(i,'What else must be known to infer distance from flux in this model?', 'The source luminosity and any lost light','Only the apparent color','The calendar month alone','A standard candle needs a known luminosity. Dust can bias an estimate if ignored.');
 const colorQ=i=>Q(i,'Why can an apparently red source have a hot surface?', 'Dust can remove more blue light than red.','All red sources must be hotter.','Dust creates a new star.','Interpret color with an extinction estimate and calibrated bands.');
 const lightQ=i=>Q(i,'What must be compared to judge intrinsic output?', 'Distance-corrected flux in a common definition of luminosity','Only the brightest detector reading','The nearest distance alone','A detector samples only part of the power. Compare matched or appropriately corrected measurements.');
 const light=starNote+'Normalize flux F so F = L / d², with isotropic emission, common units and no intervening loss unless specified. The constant geometrical factor is included in the chosen units. ';
 const ruler=(d,lum,p)=>{
   const x=104+d*63,bright=Math.min(1,lum/(d*d*12));
   return star(97,175,27+lum*.28,1,p)+seg([142,101],[x,101],B,3)+
     repeat(3,j=>{const y=149+j*29;return seg([144,y],[x,y],D,2)+pin([144+(x-144)*p,y],A);})+
     rect(x,123,20,109,8,bright>.5?A:V,W,2)+label(207,269,'Distance '+d,W,21);
 };

 lesson(11,'A light diluted by distance','Separate a star’s luminosity from the flux received by a fixed-size detector.',
  'This star emits in all directions.|Move the detector twice as far.|Now increase the star’s own output.|Can distance outweigh the extra light?',
  make('Does a distant detector change the power emitted by a star?', 'No, it samples the arriving light.','Yes, every detector dims the source.','Only when the detector faces the star.','Luminosity describes the source.'),
  make('What happens to the area over which light spreads?', 'It grows as distance squared.','It stays fixed.','It shrinks with distance.','The same emitted power crosses larger spheres.'),
  [step('Distance','1','2','3'),ctrl('Luminosity','9','18')],seq,
  light+'The three moving markers illustrate propagation. Read the flux beside the detector. Icon size is not a radius measurement.',
  'Move the detector outward at fixed luminosity. Double the luminosity and compare that change with doubling the distance.',
  (a,b,p)=>{
    const d=a+1,l=b?18:9,f=round(l/d**2);
    return instrument('An inverse-square signal',ruler(d,l,p)+status('Luminosity',l,'Flux',f,p),'Detector at distance '+d,
      [['Distance',d],['Luminosity',l],['Flux',f]]);
  },
  [units('A star has luminosity 16 at distance two. Normalized flux?',4,'Divide by the square of distance.'),fluxQ(1)],
  (i,r)=>{
    const n=i+5,h=2+i%3;
    return work('Use F = L / d². A star has luminosity '+(n*h*h*(r?4:1))+' at distance '+h+'.'+(r?' Move the detector twice as far.':''),
      units('Initial flux?',n*(r?4:1),'Divide by distance squared.'),...(r?[units('New flux?',n,'Doubling the distance divides the flux by four.')]:[]),fluxQ(i));
  });
 lesson(12,'A standard candle behind dust','Estimate distance with a known luminosity and diagnose the error caused by unrecognized extinction.',
  'This source has a known luminosity.|The same source appears farther away.|Some light now disappears into dust.|How far away would it seem?',
  make('Can a dim measurement prove a large distance?', 'Only with other assumptions about source and attenuation.','Yes, every dim star is distant.','Only if the star is red.','Intrinsic output and attenuation both matter.'),
  make('What bias follows when dimming is misread as distance?', 'The inferred distance is too large.','The inferred distance is too small.','There is never an effect.','Extra dimming resembles spreading light across a larger sphere.'),
  [ctrl('True distance','1','2','3'),ctrl('Transmission','All','One quarter')],seq,
  light+'The source luminosity is 36. Observed flux equals unattenuated flux times transmission. An observer ignoring dust estimates distance as √(36 / observed flux).',
  'Keep the true distance fixed while changing transmission. Compare the estimate with the true distance and identify the factor of error.',
  (a,b,p)=>{
    const d=a+1,f=36/d**2/(b?4:1),inferred=Math.sqrt(36/f);
    const g=ruler(d,36,p)+(b?repeat(10,j=>disk([149+j%3*4,123+11*j],4,V,K)):'')+status('Observed flux',f,'Inferred d',inferred,p);
    return instrument(b?'Quarter transmitted':'No dust loss',g,'True distance '+d,
      [['True distance',d],['Transmission',b?.25:1],['Flux',f],['Inferred distance',inferred]]);
  },
  [count('Luminosity 36, observed flux four, no losses. What distance?',3,'distance units','Take the square root of thirty-six divided by four.'),distanceQ(1)],
  (i,r)=>{
    const n=i+4,k=i%3+2;
    return work('Normalized luminosity is '+(n*n*k*(r?4:1))+'. Observed flux is '+k+'. '+(r?'Dust transmits one quarter.':'All light is transmitted.')+' Use flux = luminosity times transmission divided by distance squared.',
      count('Distance if losses are ignored?',n*(r?2:1),'distance units','Take the square root of luminosity divided by observed flux.'),count('Distance including stated transmission?',n,'distance units','Account for transmission in the numerator.'),distanceQ(i));
  });
 const colors=['Cool','Warm','Hot'];
 lesson(13,'Blue light missing','Read a two-band color ratio and distinguish intrinsic temperature clues from wavelength-dependent extinction.',
  'Compare light through two different bands.|A warmer example emits more blue.|Dust changes the observed color ratio.|Which source could now look cooler?',
  make('Which observation measures color in this exercise?', 'A ratio of two calibrated bands','The total number of stars','The star’s apparent size','Compare two selected parts of the spectrum.'),
  make('Can reddening change the intrinsic surface temperature?', 'No, foreground dust changes the received light.','Yes, it cools the star directly.','Only for blue light.','This is a line-of-sight effect.'),
  [ctrl('Intrinsic source',...colors),ctrl('Dust','Clear','Blue attenuated')],seq,
  starNote+'Use toy blue and red band readings with a common calibration. The red reading is four. The blue reading is two, four or eight. The dust example halves blue alone to isolate differential attenuation. Actual extinction can affect both bands.',
  'Compare blue divided by red across stars. Apply the dust screen and find two different source settings with the same observed ratio.',
  (a,b,p)=>{
    const blue=2**(a+1-b),q=blue/4;
    const g=star(138,179,62,a,p)+repeat(2,j=>rect(296+j*155,238-(j?4:blue)*18,70,(j?4:blue)*18,7,j?P:B)+
      label(331+j*155,226-(j?4:blue)*18,j?4:blue,W,21)+label(331+j*155,273,j?'Red':'Blue',W,23));
    return instrument(colors[a]+'   ·   '+(b?'reddened':'clear'),g,'Blue / red   ·   '+q,
      [['Source',colors[a]],['Dust',b?'Blue halved':'Clear'],['Blue',blue],['Red',4],['Ratio',q]]);
  },
  [units('Recorded blue is six and red is three. Blue-to-red ratio?',2,'Divide the blue reading by the red one.'),colorQ(1)],
  (i,r)=>{
    const n=i+4,h=2+i%3;
    return work('A calibrated source gives blue '+(n*h*(r?2:1))+' and red '+h+' without dust. '+(r?'Only one half of the blue light passes. Red is unchanged.':'Both bands pass unchanged.'),
      units('Observed blue divided by red?',n,'Apply the stated attenuation before division.'),colorQ(i));
  });
 lesson(14,'Two stars, one aperture','Compare two intrinsic luminosities using measured flux and distance, allowing for a ranking reversal.',
  'Two stars share a detector.|The fainter one lies farther away.|Now correct for a dust screen.|Which star emits more energy?',
  make('Does comparing both sources through one detector remove their distance difference?', 'No, each still has its own distance factor.','Yes, all distance effects cancel.','Only if one star is blue.','A consistent calibration alone does not supply distance.'),
  make('Does observed flux directly give luminosity?', 'Only after correcting for distance and losses.','Yes, use the raw value.','Only for faint objects.','The inference inverts the propagation model.'),
  [ctrl('B distance','1','3','5'),ctrl('B transmission','All','Half')],seq,
  light+'A has flux eight at distance two and no loss. B has observed flux four. Each setting describes a possible interpretation for B. Recover L = Fd² / transmission.',
  'Find a case where the fainter apparent source has greater intrinsic output. Compare the same distance with two transmissions.',
  (a,b,p)=>{
    const d=1+a*2,l=4*d*d*(1+b),winner=l>32?'B':'A';
    return instrument('B distance '+d+'   ·   '+(b?'half transmitted':'clear'),star(104,176,40,1,p)+star(272,176,28,2,p)+
      label(104,263,'Flux 8',W,22)+label(272,263,'Flux 4',W,22)+status('A luminosity',32,'B luminosity',l,p),winner+' emits more',
      [['B distance',d],['B transmission',b?.5:1],['A luminosity',32],['B luminosity',l],['Higher output',winner]]);
  },
  [power('A source has observed flux three at distance four and no loss. Luminosity?',48,'Multiply the flux by sixteen.'),lightQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2,la=n*h*h,lb=(n-1)*h*h*(r?2:1);
    return work('A has flux '+n+' and B has flux '+(n-1)+'. Both are at distance '+h+'. A is unobscured. B transmits '+(r?'half':'all')+' of its light. Use L = flux times distance squared divided by transmission.',
      power('A luminosity?',la,'Use full transmission for A.'),power('B luminosity?',lb,'Correct for B’s stated transmission.'),Q(i,'Which is intrinsically brighter?',la>lb?'A':'B',la>lb?'B':'A','Equal','Compare recovered powers rather than raw fluxes.'),lightQ(i));
  });


 const lineQ=i=>Q(i,'Why compare the dip with the nearby continuum?', 'It measures fractional depth despite a shared brightness scale.','It proves the distance to the source.','Every dark line is a missing detector pixel.','An absorption line removes a fraction of local light at selected wavelengths. Scaling both readings leaves that fraction unchanged.');
 const temperatureQ=i=>Q(i,'Why can the same hydrogen line be weak at both temperature extremes?', 'Cold gas can lack excitation and hot gas can lack neutral hydrogen.','Both extremes must contain no hydrogen.','Only the distance changes line strength.','A Balmer absorption line needs neutral hydrogen in an excited state. A weak line alone does not fix the temperature.');
 const ionQ=i=>Q(i,'What changes during ionization of an atom?', 'The number of bound electrons changes.','The nucleus acquires a different proton count.','The atom must undergo fusion.','Electron loss changes charge and possible spectral transitions while preserving the element.');
 const templateQ=i=>Q(i,'Why compare more than one spectral feature?', 'A single line can be ambiguous across temperature and composition.','A single dark feature always fixes the entire spectrum.','The longest line name is most accurate.','Multiple calibrated features can separate templates that look alike in one dimension. Real classifications also depend on gravity and composition.');
 const spectrum=(depths,p)=>{
   const x0=42,w=297,centers=[.2,.5,.8];
   const points=range(181,j=>[x0+w*j/180,154+102*sum(depths.map((v,i)=>v/100*Math.exp(-((j/180-centers[i])**2)/.00048)))]);
   return repeat(63,j=>rect(x0+j*w/63,89,w/63+.2,43,0,'hsl('+Math.round(260-260*j/62)+',74%,62%)'))+
      depths.map((v,j)=>rect(x0+w*centers[j]-4,89,8,43,0,'rgba(4,10,20,'+v/100+')')).join('')+
      path('M'+points.map(q=>q.join(' ')).join('L'),T,3)+pin(points[Math.floor(p*180)],A)+
      label(190,285,'Short → long wavelength',B,20);
 };
 const spectraNote='The spectrum is a schematic, with three artificial wavelength bins. A dip of 30% means the line receives 70% of the nearby continuum. The curve is normalized. ';
 lesson(21,'The missing light','Measure line depth relative to the continuum and distinguish fractional absorption from total brightness.',
  'Measure the light beside a line.|A deeper notch removes more light.|Double the whole brightness scale.|Did the fractional depth change?',
  make('Is line depth just the missing count?', 'No, normalize by the local continuum.','Yes, raw counts alone are a fraction.','Only for the red band.','Contrast measurements need a reference level.'),
  make('Can the whole spectrum dim without changing a line’s fractional depth?', 'Yes, if every nearby reading scales together.','No, every dimming makes lines deeper.','Only at zero flux.','A common multiplicative change cancels when taking a ratio.'),
  [ctrl('Central dip','20%','40%','60%'),ctrl('Continuum','100','200')],seq,
  spectraNote+'Use depth = (continuum − line) / continuum. The middle dip changes. The two nearby comparison dips stay fixed.',
  'Increase the middle dip and compare line counts. Double the continuum without changing depth. Check whether the missing count also doubles.',
  (a,b,p)=>{
    const d=20+20*a,c=100+100*b,n=c-d*(1+b);
    return instrument('Middle dip   ·   '+d+'%',spectrum([15,d,25],p)+status('Continuum',c,'At line',n,p),'Missing counts '+(c-n),
      [['Depth percent',d],['Continuum',c],['At line',n],['Missing',c-n]]);
  },
  [pct('The continuum is 100 and a line has 70 counts. Fractional depth in percent?',30,'The deficit is thirty of one hundred.'),lineQ(1)],
  (i,r)=>{
    const n=i+5,d=2+i%3;
    return work('A line has '+(n*(10-d))+' counts against a local continuum of '+(10*n)+'. '+(r?'A new exposure doubles every count.':'Keep the same exposure.'),
      count('Final count deficit?',n*d*(r?2:1),'counts','Subtract the line from the continuum at the same scale.'),pct('Final line depth?',10*d,'Divide the deficit by the matching continuum.'),lineQ(i));
  });
 const spectra=[[16,66,14],[73,16,25],[16,6,63]];
 const types=['Cool','Intermediate','Very hot'];
 lesson(22,'One weak line, two possibilities','Compare a hydrogen-sensitive feature with two companion features to diagnose a temperature ambiguity.',
  'A cool example shows weak absorption.|Watch the hydrogen feature grow stronger.|Check another line in this example.|How can a hotter star look different?',
  make('Does a weak hydrogen line prove hydrogen is absent?', 'No, the atomic states can suppress absorption.','Yes, line strength depends on abundance alone.','Only for cool stars.','Different states provide different absorption opportunities.'),
  make('Is absorption strength always a rising function of temperature?', 'No, it can peak and fall.','Yes, every feature always deepens.','Only when temperature is unknown.','Heating changes both excitation and ionization.'),
  [ctrl('Atmosphere',...types),ctrl('Measure','Hydrogen proxy','Hot ion proxy')],seq,
  spectraNote+'In these illustrative templates the first dip mimics a Balmer feature, the middle a cool feature and the last a hot ion feature. The line order is fictional. The Balmer proxy peaks in the middle example. These depths are not empirical classification values.',
  'Find two temperatures with the same first dip. Compare the hot ion feature. Explain how a second clue distinguishes the two cases.',
  (a,b,p)=>{
    const xs=spectra[a],v=xs[b*2],name=b?'Hot ion':'Hydrogen';
    return instrument(types[a]+' atmosphere',spectrum(xs,p)+status('Feature',name,'Depth',v+'%',p),'First, middle, last   ·   '+list(xs)+'%',
      [['Atmosphere',types[a]],['Depths %',list(xs)],['Selected',name],['Selected depth',v+'%']]);
  },
  [temperatureQ(1)],(i,r)=>{
    const n=i+5,h=i%3+2;
    return work('Two artificial spectra have the same hydrogen depth. In a selected companion bin a continuum of '+(10*n)+' counts loses '+(n*h)+' counts in the cool template and '+(n*(h+2))+' in the hot one. The observed deficit matches the '+(r?'hot':'cool')+' template.',
      count('Observed deficit?',n*(h+(r?2:0)),'counts','Use the companion feature in the selected template.'),pct('Companion depth?',10*(h+(r?2:0)),'Use its local continuum.'),temperatureQ(i));
  });
 lesson(23,'Reading charge states','Connect electron count with ion charge and distinguish ionization from a change of element.',
  'Positive charge sits in the nucleus.|One electron is no longer bound.|A second element has another nucleus.|What does another missing electron change?',
  make('Does losing an electron change the element?', 'No, the proton count stays fixed.','Yes, charge always changes the element.','Only for a neutral atom.','The nucleus defines the element.'),
  make('Why do different ions have different lines?', 'Their bound-electron states differ.','They all have exactly the same energy levels.','Only distance controls line positions.','The available electronic transitions depend on which electrons remain.'),
  [ctrl('Electrons removed','0','1','2'),ctrl('Nucleus','3 protons','4 protons')],seq,
  'This is a charge inventory. A compact positive center is shown with a ring of symbols for remaining electrons. The symbols count particles. They are not literal electron trajectories, shell populations or a measured spectrum.',
  'Keep the nucleus fixed and compare the bound count with net charge. Change the nucleus and distinguish a new element from a different charge state.',
  (a,b,p)=>{
    const z=b+3,n=z-a;
    const g=disk([184,179],89,'none',D,2)+disk([184,179],40,'#5a3a2e',A,3)+label(184,188,'+'+z,A,26)+
      repeat(n,j=>{const [x,y]=pos(184,179,89,360*j/n);return disk([x,y],16,'#152e4b',T,2)+label(x,y+7,'−',W,20);})+status('Bound',n,'Net charge','+'+a,p);
    return instrument('Nuclear charge +'+z,g,a?'Ion':'Neutral atom',[['Protons',z],['Removed',a],['Bound',n],['Net charge',a]]);
  },
  [count('A nucleus has four protons and two bound electrons. Net charge in positive elementary units?',2,'charge units','Four positive units minus two negative units leaves two.'),ionQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('A synthetic inventory lists '+n+' atoms, each with eight protons and '+(8-h)+' bound electrons.'+(r?' Each listed ion has one fewer bound electron in the second record. Use the second record.':' Use this first record.'),
      count('Positive charge per listed ion?',h+Number(r),'charge units','Subtract the remaining bound electrons from eight.'),count('Total positive ion charge in that record?',n*(h+Number(r)),'charge units','Add the charges over all listed ions.'),ionQ(i));
  });
 const samples=[[15,62,17],[70,18,23],[18,8,60]];
 const gap=(a,b)=>sum(a.map((v,j)=>Math.abs(v-b[j])));
 lesson(24,'The calibrated spectrum','Classify a synthetic source by comparing all three calibrated line depths with a fixed reference library.',
  'Read the candidate’s three absorption depths.|A different spectrum enters the viewer.|Compare it with a reference template.|Which template leaves the smallest discrepancy?',
  make('Should a classification rely on a single weak line?', 'No, other features can resolve ambiguity.','Yes, always choose the weakest feature.','Only if the candidate is bright.','A single weak feature can fit opposite temperature regimes.'),
  make('What does a small mismatch mean?', 'The selected template is close under this score.','Its temperature must be exact.','Every alternative model has been eliminated.','Compare the supplied library and acknowledge uncertainty.'),
  [ctrl('Candidate','P','Q','R'),ctrl('Compare',...types)],[[0,0],[1,0],[1,1],[2,2]],
  spectraNote+'Read percentage depths in the same three bins. The templates are Cool (16, 66, 14), Intermediate (73, 16, 25), Very hot (16, 6, 63). Sum the absolute differences in percentage points. These qualitative classes belong only to this teaching library.',
  'Keep one candidate fixed while comparing all three references. Find the best match for each candidate and inspect which second feature resolves the weak first line.',
  (a,b,p)=>{
    const xs=samples[a],d=gap(xs,spectra[b]);
    return instrument('Source '+'PQR'[a]+'   ·   '+types[b],spectrum(xs,p)+status('Depths %',list(xs),'Total gap',d,p),'Template   ·   '+list(spectra[b]),
      [['Source','PQR'[a]],['Observed',list(xs)],['Template',types[b]],['Expected',list(spectra[b])],['Gap',d]]);
  },
  [count('Depths 20 and 60 are compared with 16 and 66. Total absolute difference?',10,'percentage points','The absolute differences are four and six.'),templateQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2,k=r?n+1:n-1;
    return work('Summed over many calibrated bins, the first feature group gives absolute gaps of '+n+' points for A and '+k+' for B. Another group adds '+h+' points to both. Use the smaller total.',
      count('A gap?',n+h,'points','Add both feature groups.'),count('B gap?',k+h,'points','Use the same two groups.'),
      Q(i,'Nearest template?',r?'A':'B',r?'B':'A','Tied','The common added gap leaves the ordering unchanged.'),templateQ(i));
  });

 const shellQ=i=>Q(i,'Which mass sets the inward pull in spherical symmetry?', 'Mass inside the selected radius','Just the material outside it','The apparent brightness','The attractions of a spherical shell cancel at interior points.');
 const pressureQ=i=>Q(i,'What produces the outward force on a small layer here?', 'Higher pressure on its inner face than on its outer face','Uniform pressure on both faces','Nuclear reactions pushing every layer directly','A pressure gradient can balance gravity even while both forces remain large.');
 const heatQ=i=>Q(i,'What role does fusion play in this simple main-sequence star?', 'It replenishes energy lost as radiation.','It cancels gravity directly at each point.','It prevents any light from escaping.','Local support comes from a pressure gradient. Energy input helps sustain the hot interior.');
 const supportQ=i=>Q(i,'Can an instant of mechanical balance guarantee a lasting equilibrium?', 'No. A sustained energy imbalance can still change the structure.','Yes. Equal forces require equal energy rates.','Yes. It freezes the fuel supply forever.','Hydrostatic balance and thermal balance answer different questions.');
 const inward='Treat the star as a spherically symmetric gas sphere. Positive net acceleration means outward. ';
 const arrow=(x,y,dx,c)=>{
   const tip=x+dx,s=Math.sign(dx);
   return seg([x,y],[tip,y],c,5)+path('M'+(tip-8*s)+' '+(y-8)+'L'+tip+' '+y+'L'+(tip-8*s)+' '+(y+8),c,4);
 };
 const layers=(g,h,p)=>{
   const s=.75+.25*p;
   return disk([187,176],104,'#602e45',P)+disk([187,176],81,'#b75732',A)+disk([187,176],57,'#ec9639',A)+star(187,176,35,1,p)+
     repeat(8,j=>group(187,176,disk([79,0],6,W,K)+arrow(71,0,-(13+g*3)*s,V)+(h?arrow(87,0,(13+h*3)*s,T):''),1,j*45));
 };
 lesson(31,'Inside a shell','Identify the part of a spherical star that determines the local gravitational acceleration.',
  'Take a slice through this star.|Place a marker in one layer.|Shift the boundary around the core.|Which matter pulls the marker inward?',
  make('Double the interior mass at the same radius. What happens to gravity?', 'Its magnitude doubles.','It drops to zero.','It becomes repulsive.','The acceleration depends on the enclosed mass at fixed radius.'),
  make('Why consider spherical symmetry?', 'The pulls from a complete outside shell cancel.','Gravity cannot cross a shell.','Every sphere has the same mass.','Shell cancellation follows from symmetry together with inverse-square gravity.'),
  [ctrl('Inside mass',4,8,12),ctrl('Radius',1,2)],seq,
  inward+'Choose a layer radius and enclosed mass in compatible units with gravity constant one. The inward acceleration magnitude is enclosed mass divided by radius squared. The cutaway marks directions schematically. Each choice describes a separate star.',
  'Compare identical radii first. Hold inside mass steady and double radius. Compare the numerical magnitudes as well as the inward arrows.',
  (a,b,p)=>{
    const m=4*(a+1),r=b+1,g=m/r**2;
    return instrument('Enclosed mass   ·   '+m,layers(g,0,p)+status('Radius',r,'Inward pull',g,p),'Arrows point toward the center',
      [['Inside mass',m],['Radius',r],['Inward acceleration',g]]);
  },
  [units('At radius two, enclosed mass twelve gives what inward magnitude?',3,'Divide twelve by four.'),shellQ(0)],
  (i,r)=>{
    const n=5+i,h=i%3+2,m=n*h*h;
    return work('In normalized spherical gravity, enclosed mass is '+m+' and radius is '+h+'. Divide mass by radius squared.'+(r?' A thin spherical shell of mass '+n+' is added outside the marker without moving the interior.':''),
      units('Initial inward acceleration magnitude?',n,'Use enclosed mass only.'),...(r?[units('Inward magnitude after the outside change?',n,'External shell contributions cancel.')]:[]),shellQ(i));
  });
 lesson(32,'Lift a layer','Relate the outward pressure force to a difference across a layer.',
  'Mark the two faces of one layer.|Trace the inward pull of gravity.|Compare pressure on both faces.|Will this layer start to move?',
  make('Which pressure pattern could support a gas layer?', 'A decrease outward','No change with radius','An increase outward','Greater pressure underneath produces an outward push.'),
  make('What should you compare for equilibrium?', 'Opposing forces on the same gas','Surface color and distance','Starlight and the calendar','The difference between opposing forces sets acceleration.'),
  [ctrl('Inner pressure',10,14,18),ctrl('Outer pressure',6,8)],seq,
  inward+'For a thin flat patch with unit mass and unit face area, outward pressure acceleration equals inner pressure minus outer pressure. Gravity contributes eight inward. Subtract eight to obtain the signed net value. Arrow lengths show relative strength on each side of a common marker.',
  'Set inner pressure to fourteen. Compare both outer pressures. Find where the forces cancel, then look for changes in the sign of acceleration.',
  (a,b,p)=>{
    const inside=10+4*a,out=6+2*b,h=inside-out,net=h-8;
    return instrument('Inward gravity   ·   8',layers(8,h,p)+status('Outward push',h,'Signed net',net,p),'Inner '+inside+'   ·   outer '+out,
      [['Inner pressure',inside],['Outer pressure',out],['Outward acceleration',h],['Net outward',net]]);
  },
  [units('Inner fourteen, outer eight, gravity eight inward. Signed net outward acceleration?',-2,'Six outward competes with eight inward.'),pressureQ(1)],
  (i,r)=>{
    const n=5+i,h=i%3+2,m=2*n+h,g=r?3*n:n;
    return work('A unit patch has pressure '+m+' inside and '+h+' outside. Subtract outer from inner for outward push. Gravity contributes '+g+' inward.',
      units('Pressure push?',2*n,'Opposite pressures subtract.'),units('Signed net outward force?',r?-n:n,'Subtract the inward force.'),pressureQ(i));
  });
 const budget=(h,e,p)=>{
   const glow=(x,r,c)=>disk([x,176],r+6,'none',c)+disk([x,176],r,c,K);
   return star(181,176,69,0,p)+glow(181,27,A)+
     repeat(5,j=>group(181,176,repeat(h/2,k=>disk([34+(k+p)*6,0],3,T,K,1))+repeat(e/2,k=>disk([79+(k+p)*10,0],4,W,V,1)),1,-90+j*72))+
     disk([181,176],6,W,'none');
 };
 lesson(33,'The energy ledger','Separate the energy source in a main-sequence star from its immediate mechanical support.',
  'Watch energy leave the bright surface.|Follow the glow from the core.|Compare input and output together.|What keeps the ledger in balance?',
  make('If a star radiates faster than fusion supplies energy, what does this ledger show?', 'A deficit','A surplus','No change in any case','An energy transfer out of the system counts as a loss.'),
  make('What quantity could sustain radiation over time?', 'A continuing supply of energy','A pressure reading alone','The apparent diameter on a photo','Nuclear fusion supplies most of a stable main-sequence star’s luminosity.'),
  [ctrl('Fusion input',4,6,8),ctrl('Radiated',6,8)],seq,
  starNote+'For one short interval, subtract radiated energy from fusion input. Ignore changes in size and all other energy exchanges here. Moving dots represent energy flow, not individual particles. A real star can also exchange gravitational and thermal energy.',
  'Find two steady ledgers. Compare with an energy deficit. Explain why neither ledger alone tells you the force on a layer.',
  (a,b,p)=>{
    const h=4+a*2,e=6+b*2;
    return instrument('Energy in one interval',budget(h,e,p)+status('Fusion input',h,'Radiated',e,p),'Energy change   ·   '+(h-e),
      [['Fusion energy',h],['Radiated energy',e],['Energy change',h-e]]);
  },
  [units('Six energy units are supplied and eight leave. Signed change?',-2,'Subtract energy out from energy in.'),heatQ(2)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('In each interval, a model receives '+2*n+' energy units from the core and radiates '+3*n+'. Ignore all other exchanges.'+(r?' An additional internal reservoir supplies '+h+' units per interval to this ledger.':''),
      units('Change per interval from core and radiation alone?',-n,'Compare the two rates over one interval.'),...(r?[units('Corrected change over two intervals?',2*(h-n),'Include the extra input twice.')]:[]),heatQ(i));
  });
 const support=['Weaker','Matched','Stronger'];
 lesson(34,'Two balances','Identify which observations support immediate force balance and which support long-term energy balance.',
  'One star keeps two different ledgers.|Look first at the marked layer.|Now examine the energy supply.|Can both balances hold together?',
  make('A layer is briefly at rest. Does that prove stability?', 'No, check forces and energy balance.','Yes, rest guarantees equilibrium forever.','Yes, it cannot be radiating.','Rest at one instant need not imply zero acceleration.'),
  make('Which measurement tests immediate support?', 'Compare the pressure gradient force with gravity.','Compare distance with apparent brightness.','Count dark lines across the spectrum.','Energy supply matters over time but is not a mechanical force on its own.'),
  [ctrl('Pressure push',...support),ctrl('Fusion input',5,8)],[[0,0],[1,0],[1,1],[2,1]],
  inward+'Compare an outward push with gravity of eight force units. Separately compare fusion input with eight energy units radiated per interval. Zero in both ledgers is consistent with steady conditions in this simplified snapshot. It cannot prove stability to disturbances.',
  'Find a layer with zero acceleration but an energy deficit. Adjust the input to close both ledgers. Try one more outward push and compare.',
  (a,b,p)=>{
    const h=5+3*a,f=5+3*b;
    return instrument('Hydrostatic and thermal balance',layers(8,h,p)+status('Outward push',h,'Fusion input',f,p),'Net force '+(h-8)+'   ·   energy change '+(f-8),
      [['Pressure push',h],['Gravity',8],['Net outward force',h-8],['Fusion input',f],['Radiated',8],['Energy change',f-8]]);
  },
  [units('An outward push of eight faces gravity of eight. Net outward force?',0,'Both forces remain present.'),supportQ(0)],
  (i,r)=>{
    const n=i+5,h=i%3+2,g=r?n:2*n;
    return work('A layer has outward pressure force '+2*n+' and inward gravity '+g+'. Over the same interval, the star receives '+h+' energy units and radiates '+(n+h)+'.',
      units('Signed net outward force?',2*n-g,'Compare forces only.'),units('Signed energy change?',-n,'Compare supply with losses.'),
      Q(i,'Which statement fits?',r?'Outward acceleration and an energy deficit':'Mechanical balance with an energy deficit','Steady in both ledgers','No net force and an energy surplus','The sign of each net quantity tests a different condition.'),supportQ(i));
  });

 const birthQ=i=>Q(i,'Why can gas brighten before steady core fusion?', 'Contraction can turn gravitational energy into heat and radiation.','It must already be a giant losing its envelope.','No star can emit before steady core fusion.','A contracting cloud can radiate some released energy while the interior heats.');
 const lifetimeQ=i=>Q(i,'Why can a massive star leave the main sequence earlier?', 'Its energy use can increase faster than its fuel supply.','A larger fuel supply always guarantees longer life.','It must have begun as a white dwarf.','Compare a reservoir with the rate of energy loss. Either quantity alone can mislead.');
 const giantQ=i=>Q(i,'How can a cooler surface accompany a higher luminosity?', 'A large enough emitting surface can offset lower power per area.','A larger radius always means a hotter surface.','Surface temperature has no effect on radiation.','Area scales with radius squared. Radiated power per unit area scales with the fourth power of effective temperature.');
 const trackQ=i=>Q(i,'What does one point on the diagram measure?', 'A surface temperature and intrinsic luminosity','A sky position and star distance','An exact age independent of mass','Time order needs a model or additional observations. Different tracks can overlap.');
 lesson(41,'A gathering cloud','Connect gravitational contraction to heating and light before the main sequence.',
  'Look into a dark birth cloud.|A knot of gas draws inward.|Compare the center across these frames.|Where could this glow come from?',
  make('Can a forming star radiate before steady hydrogen fusion?', 'Yes, contraction can release energy.','No, only steady fusion can power radiation.','No, gravity never transfers energy.','Thermal energy can arise from gravitational contraction.'),
  make('Which comparison isolates a size change?', 'Follow a fixed mass as radius falls.','Compare different masses at unknown radii.','Ignore how much matter is present.','Changing two variables at once confounds interpretation.'),
  [step('Radius',4,2,1),ctrl('Mass',4,8)],seq,
  starNote+'For a slowly contracting, self-gravitating, gas-supported model with similar internal structure, a characteristic temperature scales as mass divided by radius. Read a normalized heating index, not an actual temperature. The diffuse cloud is an illustration.',
  'Follow the same mass through contraction. Then compare different masses at a single radius. Identify what changes the heating index.',
  (a,b,p)=>{
    const m=4+4*b,r=4/2**a,t=m/r;
    const cloud=repeat(80,j=>disk(pos(189,176,(14+14*r)*(1+.52*Math.sin(j*5))*(1-.11*p),j*137),10+j%8,[V+'30',P+'30',B+'30'][j%3],'none'));
    return instrument('From cloud to protostar',cloud+star(189,176,10+t*3,t>4?1:0,p)+status('Radius',r,'Heating index',t,p),'Fixed mass comparison   ·   '+m,
      [['Mass',m],['Radius',r],['Heating index',t]]);
  },
  [value('Mass eight divided by radius two gives which heating index?',4,'The chosen index uses mass divided by radius.'),birthQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('For similar cloud models, the heating index equals mass divided by radius. Mass '+2*n*h+' is held fixed at starting radius '+2*h+'.'+(r?' Its radius decreases to '+h+'.':''),
      value('Starting index?',n,'Use starting radius.'),...(r?[value('Index after contraction?',2*n,'A smaller denominator raises the ratio.')]:[]),birthQ(i));
  });
 lesson(42,'Fuel versus pace','Use a ratio of available fuel to luminosity to compare main-sequence lifetimes.',
  'Two stars begin burning hydrogen.|Compare their supplies of usable fuel.|Watch how quickly the light escapes.|Which supply might run low first?',
  make('Does more fuel always mean more time?', 'No, its rate of use also matters.','Yes, no other factor matters.','Only if both stars look equally faint.','Lifetime depends on fuel divided by the rate of use.'),
  make('What should a toy lifetime model compare?', 'Available energy and power output','Color and apparent position only','Radius and sky direction only','Power is energy per time.'),
  [ctrl('Mass',1,2,4),ctrl('Fuel factor',16,12)],seq,
  starNote+'Across this illustrative range only, set luminosity equal to mass cubed and usable energy equal to mass times the fuel factor. Main-sequence duration equals usable energy divided by luminosity. Real exponents and accessible fuel fractions vary.',
  'Increase mass at a fixed fuel factor. Compare supply, power and duration. Then shorten the fuel allowance without changing the mass.',
  (a,b,p)=>{
    const m=2**a,e=m*(16-4*b),l=m**3,t=e/l;
    return instrument('Main sequence   ·   mass '+m,star(181,157,33+7*m,a,p)+label(181,262,'Luminosity '+l,W,22)+status('Usable energy',e,'Duration',t,p),'Duration   ·   energy divided by power',
      [['Mass',m],['Usable energy',e],['Luminosity',l],['Duration',t]]);
  },
  [years('Fuel factor sixteen, mass two. For luminosity eight, how long does the energy last?',4,'Thirty-two energy units divided by eight power units.'),lifetimeQ(3)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('For one star, usable energy is '+n*h+' and luminosity is '+h+'. Estimate duration as energy divided by luminosity.'+(r?' A more massive star has twice the fuel energy but eight times the power.':''),
      years('First duration?',n,'Divide energy by power.'),...(r?[years('Second duration?',n/4,'The factor of two in the numerator competes with eight in the denominator.')]:[]),lifetimeQ(i));
  });
 lesson(43,'A giant’s cooler face','Explain the competing effects of surface area and effective temperature on luminosity.',
  'Revisit one star after core hydrogen.|Its outer layers have spread wide.|Compare color and surface area together.|What can change its total light?',
  make('Must a cooler star be less luminous?', 'No, its area matters too.','Yes, in every case.','Only if the stars are at different distances.','Luminosity measures total emitted power.'),
  make('Which surface property sets power per unit area?', 'Effective temperature','Distance to the observer','The number of stars nearby','The effective temperature is defined by the emitted flux per unit area.'),
  [step('Radius ratio',1,4,8),ctrl('Temperature ratio',1,0.5)],seq,
  starNote+'Compare total luminosity to a reference star. Multiply the square of the radius ratio by the fourth power of the effective temperature ratio. A half-temperature surface emits one sixteenth as much per unit area. The drawing compresses changes in size.',
  'Halve the effective temperature at radius ratio four. Compare the total luminosity to the reference, then expand further.',
  (a,b,p)=>{
    const r=[1,4,8][a],t=1-b*.5,L=r*r*t**4;
    return instrument('Surface and size',star(186,177,25+7*r,1-b,p)+status('Radius ratio',r,'Temperature',t,p),'Luminosity ratio   ·   '+L,
      [['Radius ratio',r],['Temperature ratio',t],['Area ratio',r*r],['Luminosity ratio',L]]);
  },
  [power('A reference emits one unit. At eight times radius and half the temperature, how much does the comparison emit?',4,'Sixty-four times the area and one sixteenth the power per area.'),giantQ(1)],
  (i,r)=>{
    const n=i+2,h=i%3+2;
    return work('A surface has radius ratio '+4*n+' and half the reference effective temperature. Its area ratio equals radius ratio squared. The new power per area is one sixteenth of the reference.'+(r?' The reference emits '+h+' luminosity units.':''),
      value('Luminosity ratio?',n*n,'Multiply area ratio by one sixteenth.'),...(r?[power('New luminosity?',n*n*h,'Multiply the ratio by the reference luminosity.')]:[]),giantQ(i));
  });
 // Horizontal temperature in kelvin, decreasing to the right. Vertical log10 luminosity.
 const point=([t,l])=>[63+(12000-t)*.032,240-32*Math.log10(l)];
 const hr=()=>seg([52,66],[52,272],B,2)+seg([52,272],[361,272],B,2)+
   repeat(6,j=>seg([53,272-j*32],[357,272-j*32],D,1,'4 4'))+
   label(28,81,'L',A,19)+label(28,247,'1',A,17)+label(94,294,'Hot',B,18)+label(328,294,'Cool',B,18);
 const tracks=[[[5800,1],[5300,3],[4400,18],[3500,220]],[[9500,16],[7600,22],[5500,53],[4100,410]]];
 const plotTrack=(track,j,p)=>{
   const a=point(track[Math.max(0,j-1)]),b=point(track[j]);
   return hr()+path('M'+track.map(q=>xy(point(q))).join(' L'),D,4,'none','5 6')+
     repeat(j,k=>seg(point(track[k]),point(track[k+1]),T,3)+disk(point(track[k]),4,T,K,1))+
     pin(a.map((v,k)=>v+p*(b[k]-v)),A);
 };
 const hrNote='Horizontal temperature falls from twelve thousand to three thousand kelvin, left to right. Each step upward multiplies luminosity by ten. The one mark is solar luminosity. ';
 const phases=['Core H','Subgiant','Giant','Upper giant'];
 lesson(44,'Follow a star','Trace a synthetic stellar track with temperature decreasing to the right and luminosity increasing upward.',
  'Each point records one stellar snapshot.|Follow a star across the grid.|Compare two different starting masses.|How could its color and brightness change?',
  make('Which direction represents a cooler surface on this diagram?', 'Right','Left','Upward regardless of horizontal position','The temperature axis follows the usual reversed convention on this diagram.'),
  make('What would make a path through this diagram meaningful?', 'An evolution model linking stages in order','A random line between nearby stars','The brightest apparent star alone','An ensemble of stars is not automatically a time sequence.'),
  [step('Stage',...phases),ctrl('Mass','Solar','Higher')],[[0,0],[1,0],[2,1],[3,1]],
  starNote+hrNote+'The four snapshots run from core hydrogen burning through later expansion. H means hydrogen. These idealized paths omit loops and do not represent equal time intervals.',
  'Compare the upper giant with the core hydrogen stage on one path. Record temperature and luminosity separately. Switch to the second path and compare.',
  (a,b,p)=>{
    const track=tracks[b],[t,l]=track[a];
    return instrument((b?'Higher':'Solar')+' mass   ·   '+phases[a],plotTrack(track,a,p)+status('Surface K',t,'Luminosity',l,p),'Hotter at left   ·   brighter above',
      [['Mass track',b?'Higher':'Solar'],['Stage',phases[a]],['Effective temperature (K)',t],['Solar luminosity units',l]]);
  },
  [count('On the solar track, how much does temperature fall from 5800 to 3500 K?',2300,'K','Subtract the final temperature from the starting temperature.'),trackQ(2)],
  (i,r)=>{
    const t=6000+i,h=i%3+2;
    return work('A track begins at '+t+' K and '+h+' solar luminosities. Later it reaches '+(r?8000:4000)+' K and '+h*10+' solar luminosities. Hotter is left. More luminous is up.',
      count('Magnitude of temperature change?',Math.abs(t-(r?8000:4000)),'K','Subtract the lower temperature from the higher.'),
      ...(r?[value('Luminosity multiplier?',10,'Compare intrinsic luminosities.')]:[]),
      Q(i,'Direction of travel?',r?'Up and left':'Up and right',r?'Up and right':'Up and left','Down and right','Read the two axes separately.'),trackQ(i));
  });

 const dwarfQ=i=>Q(i,'Why can an ordinary white dwarf keep its compact shape as it cools?', 'Electron degeneracy pressure can support it.','Steady hydrogen fusion must continue in its core.','Its gravity has switched off.','Quantum effects among crowded electrons supply pressure even in cool, dense matter.');
 const beamQ=i=>Q(i,'Would a missing pulse rule out a rotating neutron star?', 'No. Its beam may miss our line of sight.','Yes. Every spinning neutron star always points here.','Yes. All neutron stars pulse at the same rate.','A periodic signal requires favorable viewing geometry and a detectable beam.');
 const blackQ=i=>Q(i,'What makes a black hole different from a faint object?', 'An event horizon prevents even light escaping from inside.','It must be invisible in every observation of its neighborhood.','Its gravity vanishes outside the horizon.','Nearby material can radiate. Observers infer the compact object from its effects and other evidence.');
 const fateQ=i=>Q(i,'Why avoid assigning a precise endpoint from birth mass alone?', 'Mass loss, composition and binary interaction affect the final core.','No star ever loses mass.','Current brightness always fixes the remnant type.','The core that remains and its support determine the outcome. History affects both.');
 lesson(51,'After the core fades','Distinguish a cooling white dwarf from a star sustained by steady core hydrogen fusion.',
  'Look for a small hot remnant.|Its glow carries a thermal history.|Compare two views at different ages.|What can hold it up inside?',
  make('Can a white dwarf still shine without steady core fusion?', 'Yes, stored heat can escape.','No, no energy remains.','Only through ordinary core hydrogen burning.','A remnant can radiate residual thermal energy.'),
  make('What would make a cooling comparison fair?', 'Use the same size and atmosphere assumptions.','Confuse distance changes with luminosity.','Select only the brightest examples.','Emission depends on more than surface temperature.'),
  [step('Snapshot','Early','Middle','Late'),ctrl('Area index',1,2)],seq,
  starNote+'Read the teaching sequence from hotter to cooler. Effective temperature ratios are two, one and one half. Relative power is the area index times the fourth power of temperature ratio. The snapshots need not be equally spaced in time. Assume no accretion.',
  'Follow cooling at a fixed size. Then double the area at one stage. Decide whether a faint remnant must lack pressure support.',
  (a,b,p)=>{
    const t=2**(1-a),l=(b+1)*t**4;
    return instrument('Cooling   ·   '+['Early','Middle','Late'][a],repeat(4,j=>disk([183,176],55+18*j,'none',D,1))+star(183,176,22*Math.sqrt(b+1),2-a,p)+
      status('Temperature',t,'Power',l,p),'Emitting area index   ·   '+(b+1),
      [['Snapshot',['Early','Middle','Late'][a]],['Area index',b+1],['Temperature ratio',t],['Power',l]]);
  },
  [power('A remnant radiates sixteen units. Temperature halves at fixed area. New luminosity?',1,'The fourth power of a half is one sixteenth.'),dwarfQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A toy cooling track starts at luminosity '+16*n+'. With area fixed, halving the temperature divides luminosity by sixteen.'+(r?' A second model at the cooler temperature has '+h+' times the area.':''),
      power('First model after cooling?',n,'Scale power at fixed area.'),...(r?[power('Second model at the same cooler temperature?',h*n,'Power at fixed effective temperature scales with area.')]:[]),dwarfQ(i));
  });
 lesson(52,'The beam sweeps past','Interpret a repeating pulse as a geometry-dependent signal from a rotating neutron star.',
  'Imagine a spinning compact star.|Trace the path of its beam.|Shift where the observer sits.|Which flashes could reach the observer?',
  make('Does faster rotation change a regular pulse cadence?', 'Yes, for one visible pulse per rotation.','No, the time gap is fixed forever.','It only changes distance.','With one observed pulse per turn, the gap measures a full rotation.'),
  make('What lets an observer receive a pulse?', 'The beam crosses the line of sight.','Any motion through space counts.','The neutron star must change its entire size.','A rotating beam can sweep past like a lighthouse.'),
  [ctrl('Spin period','1 s','0.5 s','0.25 s'),ctrl('Beam','Crosses','Misses')],seq,
  starNote+'One beam is visible once per rotation if it crosses the observer. Count full turns and pulses during two seconds starting just after a crossing. A violet observer sits outside the beam’s swept plane. The rotating cone and lower pulse strip are schematic. Real beams can have several peaks.',
  'Shorten the period and count pulses. Then let the beam miss. Check whether the spinner has actually stopped.',
  (a,b,p)=>{
    const t=2**(-a),n=2/t,v=b?0:n;
    const cone=group(177,149,path('M0 0 L126 -23 L126 23 Z',T,2,'#42b6b36b'),1,-360*p*n);
    const chart=seg([41,267],[345,267],D,3)+repeat(v,j=>{const x=42+(j+1)*294/v;return path('M'+(x-6)+' 267 l6 -24 l6 24',A,3);})+pin([41+p*304,267],T);
    return instrument('Two seconds   ·   '+(b?'beam misses':'beam crosses'),cone+star(177,149,19,2,p)+disk([303,b?85:149],10,b?V:W,K)+chart+
      status('Period',t+' s','Pulses',v,p),'Full rotations   ·   '+n,
      [['Spin period (s)',t],['Line of sight',b?'Misses':'Crosses'],['Turns',n],['Pulses',v]]);
  },
  [count('One pulse each half second. How many full pulse intervals in two seconds?',4,'intervals','Divide elapsed time by the period.'),beamQ(2)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Across '+n+' complete rotations, a pattern spans '+n*h+' seconds.'+(r?' Two equally spaced peaks reach the observer each turn.':' One peak reaches the observer per turn.'),
      count('Rotation period?',h,'s','Divide elapsed seconds by complete turns.'),count('Peaks during these turns, counting the end but excluding the start?',r?2*n:n,'peaks','Use the declared number of visible peaks per turn.'),beamQ(i));
  });
 const orbitRing=(r,m,p)=>{
   const dot=pos(180,176,r,p*360);
   return disk([180,176],r,'none',B)+disk([180,176],14+m*1.1,K,A,3)+disk([180,176],20+m*1.1,'none',P,1)+
     seg([180,176],dot,D,2,'4 6')+star(dot[0],dot[1],12,1,p);
 };
 lesson(53,'An unseen companion','Infer a mass from an orbit while recognizing the limits of darkness as evidence.',
  'Find a star circling something unseen.|Use its orbit as a scale.|Compare the motion at different radii.|What would count as stronger evidence?',
  make('Is a dark companion automatically a black hole?', 'No, infer its mass and consider alternatives.','Yes, faint objects always have horizons.','Yes, the bright star cannot have a companion.','Darkness alone can reflect sensitivity limits or obscuration.'),
  make('Why follow the bright companion?', 'Its orbit can constrain gravitating mass.','Only its color determines the orbit.','A telescope never needs a distance estimate.','Motion and a physical scale can constrain the mass.'),
  [ctrl('Orbit radius',1,2,4),ctrl('Speed squared',2,4)],seq,
  starNote+'Assume a circular orbit well outside a dominant compact mass, a negligible tracer mass and known true speed and radius. In normalized units, mass equals radius times speed squared. The ring marks a center, not an image or a measured horizon. Mass units here have no absolute calibration.',
  'Hold speed squared steady and choose a different radius. Compare how much mass each separate system requires. Identify what the orbit alone cannot prove.',
  (a,b,p)=>{
    const v=2+2*b,r=2**a,m=r*v;
    return instrument('A circular tracer orbit',orbitRing(63+19*a,m,p)+status('Radius',r,'Speed squared',v,p),'Inferred central mass   ·   '+m,
      [['Radius',r],['Speed squared',v],['Central mass',m]]);
  },
  [mass('At radius four with speed squared two, what central mass is inferred?',8,'Multiply radius by the squared speed.'),blackQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A test star traces a true circular orbit of radius '+n+' about a dominant unseen mass. Its squared speed is '+h+' in compatible units. Mass equals radius times squared speed.'+(r?' Another tracer at twice the radius orbits the same mass.':''),
      mass('Central mass?',n*h,'Use the physical orbital radius.'),...(r?[units('Second tracer’s squared speed?',h/2,'Mass stays fixed as radius doubles.')]:[]),blackQ(i));
  });
 const clues=['Cooling','Rotating','Dark'];
 const remnant=['White dwarf','Neutron star','Black hole'];
 const cluesText=['Earth-sized, hot and cooling with electron degeneracy support','City-sized, with revolving radio beams and a solid surface','A dark compact companion with evidence for a horizon'];
 lesson(54,'Identify the remnant','Use complementary evidence to choose a likely endpoint and explain what remains uncertain.',
  'Study three distant compact objects.|Compare the clues for each one.|Look beyond a single brightness reading.|Which histories fit the evidence?',
  make('Can a faint point alone establish its endpoint?', 'No, ask about size, mass and other clues.','Yes, it must be a white dwarf.','Yes, it must be a black hole.','Dimness is neither an internal structure nor an event horizon.'),
  make('Why combine observations?', 'Independent clues constrain competing explanations.','One dim exposure proves every model.','All stars evolve identically.','A model should agree with all available evidence.'),
  [ctrl('Source','A','B','C'),ctrl('Evidence','Light alone','Full file')],seq,
  starNote+'Every source looks dim in the survey. Open the full files to see idealized defining clues. Among the three choices, match a cooling Earth-sized core, a city-sized beamed remnant or a compact object with a horizon. Icons are schematic with different scales.',
  'Compare the same dim light with and without the full files. Use source properties rather than distance alone to choose an endpoint.',
  (a,b,p)=>{
    const icon=a===0?star(175,176,37,2,p):a===1?group(175,176,path('M0 0 L111 -21 L111 21 Z',T,2,'#45bcb775'),1,p*360)+star(175,176,16,2,p):orbitRing(93,12,p);
    return instrument('File '+'ABC'[a],(b?icon:star(176,176,9,1,p))+status('Survey','Dim','Clue',b?clues[a]:'Unknown',p),b?['Earth-sized core','City-sized radio source','Horizon evidence'][a]:'Only a faint detection',
      [['Source','ABC'[a]],['Survey','Dim'],['Evidence',b?cluesText[a]:'Only faint light'],['Best fit',b?remnant[a]:'Uncertain']]);
  },
  [Q(1,'Which endpoint fits a city-sized remnant whose radio beam sweeps past Earth?',remnant[1],remnant[0],remnant[2],'A pulsar can reveal a rotating neutron star.'),fateQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2,a=(i+Number(r))%3;
    return work('Among '+(n+h)+' initially dim sources, '+h+' still lack diagnostic clues. One source with additional evidence has this description. '+cluesText[a]+'.'+(r?' A different source is known only to be faint.':''),
      count('How many dim sources have additional diagnostic clues?',n,'sources','Remove the undiagnosed group.'),
      Q(i,'Best match for the described object?',remnant[a],remnant[(a+1)%3],remnant[(a+2)%3],'Match size and physical clues together.'),
      ...(r?[Q(i,'What can be concluded about the faint-only source?', 'Its endpoint is uncertain.','It must share the first endpoint.','It must have a horizon.','Faintness alone leaves several explanations.')]:[]),fateQ(i));
  });

 const metalQ=i=>Q(i,'Why is a mass fraction of heavy elements insufficient to assign a unique age?', 'Different chemical histories can yield the same fraction.','It counts all the hydrogen in a star.','It directly measures elapsed years.','Composition affects stellar tracks, but a metal fraction by itself is not a clock.');
 const turnQ=i=>Q(i,'Why compare the brightest remaining main-sequence members?', 'Shorter-lived massive stars leave the sequence first.','The faintest stars always leave first.','All members stop burning hydrogen together.','Within each cluster the stars formed together, so its most massive remaining main-sequence star sets a limit on its age.');
 const pairQ=i=>Q(i,'Why can an unresolved pair mislead an age estimate?', 'Two stars may look like one brighter source.','Both stars stop emitting if unresolved.','A pair must appear fainter than either component.','In addition to blended light, binary mass exchange can change the individual tracks.');
 const bracketQ=i=>Q(i,'Why report an age bracket even with a perfect bin match?', 'Several ages leave the same occupied bins.','A match gives the birth year exactly.','A cluster has no measurable stars.','Finite mass bins limit resolution. Dust, distance and composition add real uncertainty.');
 lesson(61,'The heavy fraction','Interpret stellar metallicity as a mass fraction while separating it from an age estimate.',
  'Read the composition of this star.|Identify its hydrogen and helium shares.|Inspect the much smaller remaining share.|What does a metal fraction measure?',
  make('Does astronomy use metal for oxygen here?', 'Yes, oxygen is heavier than helium.','No, only iron qualifies.','No, only solid matter counts.','Astronomical metals include elements heavier than helium.'),
  make('Which accounting rule keeps the mass fractions consistent?', 'The three distinct shares sum to the total.','Count helium again as a metal.','Ignore the total when comparing stars.','Mass fractions need a common denominator and disjoint categories.'),
  [ctrl('Heavy units',1,2,3),ctrl('Helium units',25,28)],seq,
  starNote+'Use a total mass of one hundred. Z is the mass share of elements heavier than helium. The strip uses lengths proportional to mass. An iron abundance relative to hydrogen is a different measure.',
  'Compare different heavy-element shares, then change the helium share at fixed Z. Identify what happens to the remaining hydrogen.',
  (a,b,p)=>{
    const z=a+1,he=25+b*3,h=100-z-he;
    return instrument('Composition by mass',star(181,143,49,1,p)+rect(34,229,h*3,21,0,T)+rect(34+h*3,229,he*3,21,0,V)+rect(334-z*3,229,z*3,21,0,A)+
      label(184,283,'Hydrogen '+h+' %',T,22)+status('Helium',he+' %','Heavy',z+' %',p),'Hydrogen   ·   helium   ·   heavier elements',
      [['Hydrogen',h],['Helium',he],['Heavy elements',z],['Z',z/100]]);
  },
  [pct('Out of one hundred mass units, hydrogen accounts for seventy and helium for twenty-eight. Heavy percent?',2,'The three groups sum to the whole.'),metalQ(1)],
  (i,r)=>{
    const n=i+(r?4:2),h=(i+Number(r))%3+1;
    return work('A '+(r?'second':'first')+' composition ledger lists a total mass of '+n*100+' units. Hydrogen accounts for '+n*(75-h)+' and helium for '+n*25+'.',
      mass('Heavy-element mass?',n*h,'Subtract both light-element groups.'),...(r?[pct('Heavy-element mass percent?',h,'Compare with the whole mass.')]:[]),metalQ(i));
  });
 // Synthetic temperature, luminosity, lifetime and initial mass. One representative per bin.
 const clusters=[[3900,.13,20,.7],[5800,1,10,1],[6450,2.8,6,1.25],[7300,5,4,1.5],[9300,16,2,2],[11600,64,1,3]];
 const ages=[1.5,3,5,8];
 const clusterDiagram=(p,obs,model)=>{
   const q=point(clusters[model-1]);
   return hr()+repeat(obs,j=>disk(point(clusters[j]),10,'none',A,3))+
     repeat(model,j=>{const [x,y]=point(clusters[j]);return rect(x-4,y-4,8,8,1,T,W,1);})+
     disk(q,12+4*(1-p),'none',T,1)+seg([q[0],q[1]-14],[q[0],68],T,2,'4 5');
 };
 const clusterNote=starNote+hrNote+'Amber rings show a reference cluster. Cyan squares show the trial model, with a dashed pointer at its highest surviving mass. Stars within each cluster formed together. The two clusters may have different ages. Assume single stars, one per bin, with perfect membership and detection. Plot just the remaining main sequence. The base lifetimes are 20, 10, 6, 4, 2 and 1 billion years from low to high mass. Each marker disappears when age reaches its lifetime. ';
 const ageCtrl=step('Age in Gyr',...ages);
 const clusterCount=(t,f)=>clusters.filter(c=>c[2]*f>t).length;
 const gyr=(ask,n,why)=>count(ask,n,'billion years',why,'Gyr means a billion years.');
 lesson(62,'Which stars are missing?','Overlay clusters on a temperature–luminosity diagram and use the turnoff to order their ages.',
  'A cluster begins with many masses.|Watch its main sequence over time.|Overlay a second cluster for comparison.|Which bright members are missing now?',
  make('What happens to the high-mass end of a coeval main sequence?', 'It thins out as short-lived stars evolve.','It always grows toward higher mass.','Only the coolest stars ever leave.','Massive stars use up available core hydrogen quickly.'),
  make('How can a cluster help test this?', 'Its stars can be approximately the same age.','Every star has the same mass.','No cluster contains any binaries.','Compare stars of different masses born at nearly the same time.'),
  [ageCtrl,ctrl('Reference Gyr',3,5)],[[0,0],[1,0],[2,1],[3,1]],
  clusterNote+'Both follow identical tracks. Gyr means a billion years. Read the turnoff using the most luminous occupied square or ring, not the faintest star.',
  'Match squares to rings at each reference age. Then move past it. Compare the highest surviving mass rather than just the bottom of the sequence.',
  (a,b,p)=>{
    const t=ages[a],s=3+2*b,u=clusterCount(s,1),v=clusterCount(t,1);
    return instrument('Turnoff   ·   trial '+t+' Gyr',clusterDiagram(p,u,v)+status('Reference',s+' Gyr','Survivors',v,p),'Rings '+u+'   ·   squares '+v,
      [['Age (Gyr)',t],['Reference age (Gyr)',s],['Rings',u],['Squares',v],['Highest trial mass',clusters[v-1][3]],['Highest reference mass',clusters[u-1][3]]]);
  },
  [count('Using the base grid at five billion years, how many bins remain on the main sequence?',3,'bins','Only lifetimes twenty, ten and six exceed five.'),turnQ(0)],
  (i,r)=>{
    const n=2*i+(r?7:4),h=i%3+2;
    return work('Stars within each cluster formed together. The two clusters may have different ages. Both began with the same mix of stellar masses and '+(n+2*h)+' main-sequence stars each. In the first cluster, '+h+' stars have left the main sequence. In the second, '+2*h+' have left. Only aging removes stars from the sequence in this model.',
      count('How many main-sequence stars remain in the second cluster?',n,'stars','Subtract the stars that left the second cluster’s main sequence.'),...(r?[count('How many remain on the first cluster’s main sequence?',n+h,'stars','Subtract the stars that left the first cluster’s main sequence.')]:[]),
      Q(i,'Which cluster is older?', 'The second','The first','The ages must match','Both clusters started with the same mix of stars. More have left the main sequence in the second cluster, so it has aged longer.'),turnQ(i));
  });
 lesson(63,'A blended pair','Separate the combined light of a binary from the effects of mass transfer on the individual stars.',
  'One point of light looks unusually bright.|Resolve it into two stellar sources.|Watch one component gain material.|How might this complicate an age estimate?',
  make('Should one bright dot always count as one massive star?', 'No, several unresolved stars can contribute.','Yes, all stars stand alone.','Yes, binaries have no light.','Unresolved light can resemble one more luminous star.'),
  make('What can make interacting stars depart from single-star tracks?', 'One component can gain mass from another.','Their distances must become infinite.','Blending removes all their mass.','Mass exchange can change subsequent evolution.'),
  [ctrl('Transferred',0,1,2),ctrl('View','Resolved','Blended')],seq,
  starNote+'A donor begins with four mass units and a companion with one. Account for conservative transfer, so every unit lost from one goes to the other. Separately, compare two fixed light contributions of three and two luminosity units. The light demonstration does not predict the response to transfer.',
  'Compare the total mass across all settings. Change the view at fixed transfer. Explain why a blended source can confuse a single-star model.',
  (a,b,p)=>{
    const pair=b?star(182,176,52,1,p):star(93,176,21+7*(4-a),0,p)+star(271,176,21+7*(1+a),2,p)+repeat(a,j=>pin([141+82*((p+j/a)%1),181-17*Math.sin((p+j/a)*pi)],T));
    return instrument((b?'Blended':'Resolved')+'   ·   moved '+a,pair+status('Donor mass',4-a,'Other mass',1+a,p),b?'One source   ·   luminosity 5':'Two sources   ·   light 3 and 2',
      [['Transfer',a],['Donor mass',4-a],['Other mass',1+a],['Total mass',5],['Observed light',b?'One source of 5':'Separate 3 and 2']]);
  },
  [mass('After moving two mass units from the donor to its companion of mass one, which mass does the companion reach?',3,'The companion gains two units.'),pairQ(2)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A blended pair contributes luminosities '+2*n+' and '+n+'.'+(r?' In a separate mass ledger the donor begins at '+3*n+' and conservatively transfers '+h+' mass units to a companion of mass '+n+'.':''),
      power('Combined luminosity?',3*n,'Add the contributions from the pair.'),...(r?[mass('Donor after transfer?',3*n-h,'The donor loses exactly the transferred amount.'),mass('Companion after transfer?',n+h,'The companion gains the transferred amount.')]:[]),pairQ(i));
  });
 lesson(64,'Date the cluster','Estimate an age interval from a turnoff and test the effect of a different composition model.',
  'Return to the cluster with three rings.|Slide the model through its history.|Try a different composition assumption.|Which ages still fit the evidence?',
  make('Can several ages match this set of occupied bins?', 'Yes, between successive departures.','No, each instant must look different.','Only if all stars have left.','Finite bins cannot resolve changes between departures.'),
  make('Why compare composition assumptions?', 'They can alter a star’s modeled lifetime.','They remove all uncertainty from distance.','Age is identical to metal abundance.','Use tracks compatible with the population being studied.'),
  [ageCtrl,ctrl('Track','Base','Alternate')],[[0,0],[2,0],[2,1],[3,1]],
  clusterNote+'The reference has three occupied bins. In the alternate composition model all lifetimes are multiplied by 1.5 for illustration. Hold the diagram positions fixed to isolate this assumption. Actual composition effects depend on the star and may also shift the positions.',
  'At five Gyr, check each composition model against the three rings. Try eight Gyr. Locate both lifetime boundaries of a match in each grid.',
  (a,b,p)=>{
    const t=ages[a],f=1+.5*b,v=clusterCount(t,f);
    return instrument((b?'Alternate':'Base')+' grid   ·   '+t+' Gyr',clusterDiagram(p,3,v)+status('Trial bins',v,'Match',bool(v===3),p),'Lifetime factor   ·   '+f,
      [['Age (Gyr)',t],['Lifetime factor',f],['Rings',3],['Squares',v],['Highest trial mass',clusters[v-1][3]],['Bins match',bool(v===3)]]);
  },
  [gyr('Three bins remain on the base grid. What is the youngest possible matching age in billion years?',4,'The fourth bin leaves at four. The third remains until six.'),bracketQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('The first absent main-sequence bin has base lifetime '+n+' million years. The adjacent lower mass bin survives and has base lifetime '+(n+h)+' million years. A bin leaves at its lifetime.'+(r?' Use an alternate track with every lifetime doubled.':' Use the base track.'),
      count('Youngest matching age?',r?2*n:n,'million years','The absent bin must have reached its adjusted lifetime.'),count('Upper boundary, excluded?',(n+h)*(r?2:1),'million years','The next bin has yet to reach its adjusted lifetime.'),
      ...(r?[count('Width of the matching interval?',2*h,'million years','Subtract the lower limit from the upper boundary.')]:[]),bracketQ(i));
  });
})(typeof window==='undefined'?globalThis:window);
