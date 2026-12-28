/* Electrical Engineering · U10-P02. Interactive circuit diagrams and bounded signal models.
   Educational virtual data only. No external I/O. */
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
   const id='U10-P02-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='electronics'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="32%" cy="12%" r="88%"><stop stop-color="#203d58"/><stop offset=".57" stop-color="#10293a"/><stop offset="1" stop-color="#051326"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(13,j=>seg([25+j*49,59],[25+j*49,296],'#2d4d5b',1,'3 13'))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Electrical Engineering',lines,controls,trials,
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


 const volts=(ask,n,why)=>count(ask,n,'V',why,'Potential difference is signed. Read the stated reference.');
 const mv=(ask,n,why)=>count(ask,n,'mV',why,'Read the input and output scales separately.');
 const current=(ask,n,why)=>count(ask,n,'mA',why,'A volt divided by a kilohm gives a milliampere.');
 const power=(ask,n,why)=>count(ask,n,'mW',why,'A volt times a milliampere gives a milliwatt.');
 const energy=(ask,n,why)=>count(ask,n,'mJ',why,'One milliwatt sustained for a second transfers one millijoule.');
 const hz=(ask,n,why)=>count(ask,n,'Hz',why,'Hertz counts complete cycles per second.');
 const time=(ask,n,why)=>count(ask,n,'ms',why,'Use the time scale in the prompt.');
 const resistance=(ask,n,why)=>count(ask,n,'kΩ',why,'Work in kilohms throughout.');
 const gain=(ask,n,why)=>count(ask,n,'V/V',why,'Compare output amplitude with input amplitude.');
 const bench='Virtual model only. ';
 const wire=(a,b,c=B,d=4)=>seg(a,b,c,d);
 const ground=(x,y)=>wire([x,y],[x,y+11])+repeat(3,j=>seg([x-15+j*5,y+11+j*6],[x+15-j*5,y+11+j*6],B,3));
 const resistor=(x,y,angle=0,c=A)=>group(x,y,path('M-45 0 H-32 l5 -11 11 22 11 -22 11 22 11 -22 11 22 6 -11 H45',c,4),1,angle);
 const source=(x,y,v)=>disk([x,y],34,K,T,3)+label(x,y-8,'+',T,22)+label(x,y+14,v+' V',W,17)+seg([x-7,y+23],[x+7,y+23],T,2);
 const pipe=(pts,c=B,d=4)=>path('M'+pts.map(xy).join(' L'),c,d);
 const flow=(x,y,w,p,n=3,c=T)=>repeat(n,j=>disk([x+w*((p+j/n)%1),y],5,c,K,1));
 const loop=(v,r,p,n=3,extra=null)=>{
   const g=pipe([[64,144],[64,89],[166,89]])+pipe([[256,89],[338,89],[338,259],[64,259],[64,212]])+
     resistor(211,89)+label(210,130,r+' kΩ',A,23)+source(64,178,v)+flow(79,89,72,p,n)+flow(313,259,-210,p,n)+ground(64,259);
   return extra===null?g:g+rect(272,136,88,90,3,'#123041')+resistor(338,181,90,V)+label(259,189,extra+' kΩ',V,21);
 };
 const voltageQ=i=>Q(i,'What could change this signed reading without changing the circuit?', 'Swap the two reference points.','Move both potentials up by the same amount.','Rename the diagram.','A voltage is a difference. Swapping the order reverses the sign.');
 const currentQ=i=>Q(i,'In a steady unbranched path, where is the current smaller?', 'Nowhere along the path','Just after a resistor','Just before the source','Charge cannot pile up indefinitely. Energy transfer does not consume the moving charge.');
 const powerQ=i=>Q(i,'What does power describe?', 'The rate at which energy is transferred','Stored charge alone','Energy transferred over any arbitrary duration','Power must be combined with a time interval to find energy.');
 const balanceQ=i=>Q(i,'In this ideal steady loop, where does the supplied energy go?', 'The resistors dissipate it while charge circulates.','The first resistor consumes all the current.','The wire stores all supplied energy indefinitely.','The same current passes both elements. Their voltage drops divide the energy transfer.');
 lesson(11,'Choose a reference','Read a signed voltage as the difference between two node potentials.',
  'Two dots mark two electric potentials.|Choose one as a reference.|Trace the difference between the dots.|Now reverse the order of comparison.',
  make('Can reversing a voltage measurement change its sign?', 'Yes, the order of the points matters.','No, all voltages are positive.','Only if the wires disappear.','Signed differences depend on order.'),
  make('What quantity is measured between two points?', 'A difference in energy per charge','The total number of wires','A time interval','One volt equals one joule per coulomb.'),
  [ctrl('Point A',1,3,5),ctrl('Reading','A minus B','B minus A')],seq,
  bench+'Point B stays at two volts. The vertical scale represents electric potential, not physical height. Read the selected point first and subtract the other. One volt is one joule per coulomb.',
  'Hold A at three volts and reverse the reading. Move A below B. Compare sign and magnitude.',
  (a,b,p)=>{
    const v=1+2*a,y=265-v*34,z=197,u=(v-2)*(b?-1:1);
    const graph=repeat(6,j=>seg([55,265-j*34],[318,265-j*34],D,2,'5 6')+label(36,272-j*34,j,B,17))+
      seg([110,y],[277,z],T,3)+pin([110,y],A)+pin([277,z],V)+label(108,y-17,'A',A,22)+label(277,z-17,'B',V,22)+
      disk([110+167*(b?1-p:p),y+(z-y)*(b?1-p:p)],6,W,K);
    return instrument('Potential   ·   '+(b?'B minus A':'A minus B'),graph+status('Point A',v+' V','Point B','2 V',p),'Difference   ·   '+u+' V',
      [['A (V)',v],['B (V)',2],['Order',b?'B minus A':'A minus B'],['Reading (V)',u]]);
  },
  [volts('A is five volts and B is two. Read B minus A.',-3,'Two minus five reverses the usual order.'),voltageQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('Relative to one datum, A is '+(n+h)+' V and B is '+h+' V.'+(r?' Add '+n+' V to both potentials.':''),
      volts('Initial A minus B?',n,'Subtract the common reference value.'),...(r?[volts('After the shift, B minus A?',-n,'A common shift cancels in a difference. Swap the order for the sign.')]:[]),voltageQ(i));
  });
 lesson(12,'One stream of charge','Distinguish a steady current from the energy delivered by each charge.',
  'Follow charge around one closed path.|Find the single resistive element.|Change its opposition to current.|Compare the readings on both sides.',
  make('At fixed voltage, what does greater resistance do here?', 'It reduces current.','It increases current.','It doubles the source voltage.','For an ideal fixed resistor, current is voltage divided by resistance.'),
  make('Why compare two sections of this loop?', 'Check conservation of charge.','Determine which section eats charge.','Count how many times voltage vanishes.','The steady current must agree along a single series path.'),
  [ctrl('Resistance kΩ',1,2,4),ctrl('Source V',2,4)],seq,
  bench+'Use Ohm’s law for one ideal resistor. Divide volts by kilohms to obtain milliamperes. Moving dots indicate conventional current direction and relative flow. Voltages change around the loop, while steady current is the same throughout.',
  'At two volts, double the resistance. Then double the voltage without changing resistance. Compare the currents entering and leaving.',
  (a,b,p)=>{
    const v=2+2*b,r=2**a,I=v/r;
    return instrument('A single series path',loop(v,r,p,2*I)+status('Entering',I+' mA','Leaving',I+' mA',p),'Steady current   ·   '+I+' mA',
      [['Source (V)',v],['Resistance (kΩ)',r],['Entering (mA)',I],['Leaving (mA)',I]]);
  },
  [current('At two volts across four kilohms, what current flows?',.5,'Divide two by four.'),currentQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('An ideal signal path has '+n*h+' mV across '+h+' kΩ. A millivolt divided by a kilohm gives a microampere.'+(r?' The resistance doubles while the voltage stays fixed.':''),
      count('Initial current?',n,'µA','Divide millivolts by kilohms.'),...(r?[count('Current afterward?',n/2,'µA','Doubling the denominator halves the current.')]:[]),currentQ(i));
  });
 lesson(13,'The rate meter','Connect a positive load voltage drop and current to power and accumulated energy.',
  'A sensor draws a steady current.|Read the voltage across its load.|Watch the energy counter advance.|How do rate and duration differ?',
  make('Does a longer observation alone increase steady power?', 'No, it increases accumulated energy.','Yes, the rate doubles every second.','Yes, power is measured in joules alone.','Power and energy have different dimensions.'),
  make('Which pair sets the electrical power here?', 'Voltage drop and current','Wire color and clock time','Source resistance and elapsed time alone','For a DC load with current entering the higher potential, absorbed power equals voltage times current.'),
  [ctrl('Current mA',1,2,3),step('Duration s',1,4)],seq,
  bench+'A load draws the selected steady current across two volts. Positive absorbed power in milliwatts equals volts times milliamperes. Energy in millijoules equals milliwatts times seconds. Each illuminated cell stands for one millijoule.',
  'Keep current steady and extend the observation. Then change the current at a fixed duration. Compare the power meter and the energy cells.',
  (a,b,p)=>{
    const I=a+1,t=1+3*b,power=2*I,e=power*t;
    const g=rect(37,86,306,153,15,K,D)+repeat(24,j=>rect(52+j%8*35,104+Math.floor(j/8)*42,26,32,4,j<Math.round(e*p)?A:'#243952',D,1))+label(189,271,'Load   ·   '+I+' mA at 2 V',W,23);
    return instrument('Energy meter   ·   '+t+' s',g+status('Power',power+' mW','Energy',e+' mJ',p),'Every bright cell   ·   one millijoule',
      [['Current (mA)',I],['Duration (s)',t],['Power (mW)',power],['Energy (mJ)',e]]);
  },
  [energy('A two-volt load draws three milliamperes for four seconds. Energy absorbed?',24,'Six milliwatts sustained for four seconds transfers twenty-four millijoules.'),powerQ(1)],
  (i,r)=>{
    const n=i+2,h=i%3+2;
    return work('A virtual load drops '+h+' V at '+n+' µA. Multiply volts by microamperes for microwatts.'+(r?' It draws that current for '+h+' seconds. A microwatt sustained for one second transfers one microjoule.':''),
      count('Power?',n*h,'µW','Multiply voltage by current.'),...(r?[count('Energy?',n*h*h,'µJ','Multiply power by elapsed time.')]:[]),powerQ(i));
  });
 lesson(14,'Audit the loop','Trace one steady current through two loads and reconcile all power readings with source energy.',
  'A single source feeds two loads.|Track their separate voltage drops.|Compare each share of the power.|Does the energy ledger close?',
  make('Do equal series currents imply equal power?', 'Only when the voltage drops match.','Yes, regardless of resistance.','No, equal power is impossible.','Power equals current times each voltage drop.'),
  make('How can you audit the energy?', 'Compare source energy with both load totals.','Compare only the lower resistance.','Ignore the interval of observation.','Each ideal load accounts for part of the total energy supplied.'),
  [ctrl('Second kΩ',1,2,3),ctrl('Time s',1,2)],seq,
  bench+'A six-volt source drives a one-kilohm load in series with a second resistor. Divide six by the total kilohms for milliamperes. Each drop is current times resistance. Each power in milliwatts is current times its own voltage drop. Wires are ideal.',
  'Compare the two drops and powers with equal loads. Increase only the second resistance. Check that both energies add to the source delivery over the same interval.',
  (a,b,p)=>{
    const r=a+1,I=6/(1+r),t=1+b,u=I*I,v=r*u;
    return instrument('Two loads   ·   '+t+' s',loop(6,1,p,Math.round(2*I),r)+status('First load',u+' mW','Second load',v+' mW',p),'Delivered   ·   '+6*I*t+' mJ',
      [['Second load (kΩ)',r],['Time (s)',t],['Current (mA)',I],['Drops (V)',list([I,I*r])],['Powers (mW)',list([u,v])],['Energies (mJ)',list([t*u,t*v])],['Delivered (mJ)',6*I*t]]);
  },
  [energy('Two loads absorb four and eight milliwatts. How much does the ideal source deliver in two seconds?',24,'The source delivers twelve milliwatts for two seconds.'),balanceQ(2)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('Two ideal series loads drop '+h+' V and '+(6-h)+' V. Current through both is '+n+' µA. Volts times microamperes give microwatts.'+(r?' Record energy for '+h+' seconds. One microwatt for one second gives one microjoule.':''),
      count('First load power?',n*h,'µW','Use the first drop alone.'),count('Total power?',6*n,'µW','Add the two drops before multiplying by current.'),
      ...(r?[count('Total supplied energy?',6*n*h,'µJ','Use both loads and the full interval.')]:[]),balanceQ(i));
  });


 const nodeQ=i=>Q(i,'What justifies matching the two branch currents at an unloaded midpoint?', 'No net charge builds up there in steady state.','The two resistance values must be equal.','The two voltage drops must be equal.','Steady charge conservation sets the current balance. Unequal resistances can carry equal currents.');
 const eqQ=i=>Q(i,'What does a Thévenin equivalent preserve for these linear networks?', 'The relation between terminal voltage and load current','Every internal current and power loss','Only the shapes of the individual resistors','Equal open voltage and equal source resistance give the same terminal behavior here.');
 const loadQ=i=>Q(i,'Why can a finite meter resistance reduce the measured voltage?', 'The meter draws current through the source resistance.','A meter cannot carry current.','The source resistance becomes negative.','Some voltage drops inside the source as the load draws current.');
 const sensorQ=i=>Q(i,'How could this virtual meter disturb the sensor less?', 'Use a larger input resistance.','Use a smaller input resistance.','Report more decimal places without changing the meter.','A higher input resistance draws less current for a given terminal voltage. Resolution cannot undo loading.');
 const divider=(s,r,l,p,m=false)=>{
   const w=pipe([[65,139],[65,97],[139,97]])+pipe([[229,97],[273,97],[273,134]])+pipe([[273,224],[273,258],[65,258],[65,207]]);
   return w+source(65,173,s)+resistor(184,97)+label(177,136,r+' kΩ',A,20)+
     (m?disk([273,179],45,K,V,3)+label(273,187,'V',V,25):resistor(273,179,90,V))+
     label(177,192,l+' kΩ',V,20)+pin([273,97],T)+label(325,105,'X',T,26)+
     flow(85,97,43,p,1)+ground(65,258);
 };
 lesson(21,'The midpoint','Infer a node voltage relative to zero by matching branch currents.',
  'Follow this signal to a junction.|Read the upper and lower resistances.|Compare current arriving and leaving.|Which midpoint potential balances both?',
  make('With no extra path, what happens if the lower resistance increases?', 'The midpoint moves toward the supply voltage.','It must fall to zero.','The two drops always stay equal.','The larger fraction of total series resistance takes more of the voltage drop.'),
  make('What would a mismatch in steady branch currents imply?', 'A missing path or an inconsistent reading','A permanent loss of charge at the point','Proof that the midpoint is ground','Conservation constrains all branches at the junction.'),
  [ctrl('Lower kΩ',1,2,3),ctrl('Supply V',3,6)],seq,
  bench+'The upper resistance is one kilohm. The bottom node is zero volts. No other load is attached to X. The current in milliamperes is the supply divided by the total kilohms. Multiply that current by the lower resistance to get X in volts.',
  'Increase the lower resistance and follow X. With the same resistances, double supply voltage. Compare the current inferred above and below the node.',
  (a,b,p)=>{
    const r=a+1,v=3+3*b,I=v/(r+1),x=I*r;
    return instrument('Midpoint X relative to zero',divider(v,1,r,p)+status('X',x+' V','Current',I+' mA',p),'Upper drop   ·   '+I+' V',
      [['Lower (kΩ)',r],['Supply (V)',v],['X (V)',x],['Into X (mA)',I],['Out of X (mA)',x/r]]);
  },
  [volts('Six volts across an upper one and lower two kilohms. Midpoint relative to zero?',4,'Current is two milliamperes. It gives a four-volt lower drop.'),nodeQ(0)],
  (i,r)=>{
    const n=i+2,h=i%3+2,k=r?2:1;
    return work('From supply to zero, the upper resistor is '+k+' kΩ and the lower is '+h+' kΩ. Supply is '+n*(k+h)+' mV. No other branch is attached. Divide millivolts by total kilohms for microamperes.',
      count('Branch current?',n,'µA','Use the sum of the two resistances.'),mv('Midpoint above zero?',n*h,'Multiply current by the lower resistance.'),...(r?[mv('Upper voltage drop?',n*k,'Subtract midpoint from supply.')]:[]),nodeQ(i));
  });
 lesson(22,'A smaller model','Replace a linear source network with its open voltage and equivalent resistance.',
  'A hidden network has two terminals.|Inspect the voltage with no load.|Ask it for some current.|Can a smaller model match it?',
  make('Can different internal circuits give the same terminal readings?', 'Yes, over a specified range of loads.','Never, every internal branch must be visible.','Only if every resistor is identical.','A terminal model can hide many internal details.'),
  make('Why check a second load?', 'One voltage reading cannot establish both source parameters.','More readings make a nonlinear source linear.','A load changes the definition of current.','The change in terminal voltage with current reveals the resistance.'),
  [ctrl('Draw mA',0,1,2),ctrl('Source kΩ',1,2)],seq,
  bench+'A linear two-terminal source has six volts open. Its equivalent resistance is the magnitude of the fall in volts per added milliampere, in kilohms. Subtract current times resistance from open voltage. Only terminal behavior is modeled.',
  'Move from open circuit to one and two milliamperes. Read the voltage lost per extra milliampere. Compare two sources with the same open reading.',
  (a,b,p)=>{
    const r=1+b,y=6-r*a,X=j=>59+j*132,Y=v=>253-v*27;
    const g=seg([49,76],[49,257],D,3)+seg([49,257],[335,257],D,3)+pipe(range(3,j=>[X(j),Y(6-j*r)]),A,4)+
      repeat(3,j=>label(X(j),282,j+' mA',B,19)+disk([X(j),Y(6-j*r)],6,W,K))+pin([X(a),Y(y)],T)+label(236,86,'Open 6 V',W,20);
    return instrument('Source   ·   '+r+' kΩ',g+status('Load current',a+' mA','Terminal',y+' V',p),'Voltage falls as current rises',
      [['Open (V)',6],['Current (mA)',a],['Resistance (kΩ)',r],['Terminal (V)',y]]);
  },
  [resistance('Voltage falls from six to two volts as current rises from zero to two milliamperes. Source resistance?',2,'A four-volt fall across a two-milliampere change gives two kilohms.'),eqQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A linear source reads '+3*n*h+' mV open and '+2*n*h+' mV at '+h+' µA. The voltage fall in millivolts divided by current in microamperes gives kilohms.'+(r?' A new load draws '+2*h+' µA.':''),
      resistance('Equivalent source resistance?',n,'Use the voltage lost at the first load.'),...(r?[mv('Terminal voltage at the new draw?',n*h,'Subtract the new internal drop from the open voltage.')]:[]),eqQ(i));
  });
 const meterNote=bench+'A meter with finite input resistance draws current. The displayed voltage equals the open voltage times the meter resistance divided by the sum of source and meter resistances. Percentage shortfall is the lost fraction of the open voltage times one hundred. ';
 lesson(23,'The meter is a load','Determine how much a voltage reading falls when a finite meter loads a source.',
  'Before reading, look inside the meter.|It offers a path for current.|Adjust the resistance of that path.|Compare the display with the open voltage.',
  make('Can a real measurement change its own input?', 'Yes, a meter can load the source.','No, every meter is perfectly isolated.','Only if the displayed voltage is negative.','A finite resistance forms part of the circuit.'),
  make('When would loading be small here?', 'Meter resistance much larger than source resistance','Both resistances equal','Meter resistance almost zero compared with source resistance','The voltage drop inside the source should be small.'),
  [ctrl('Meter kΩ',1,3,9),ctrl('Open V',2,4)],seq,
  meterNote+'The source resistance is one kilohm. X is the loaded terminal.',
  'Keep the source fixed and compare all three meters. Double the open voltage with the same meter, then compare absolute and percentage loss.',
  (a,b,p)=>{
    const r=3**a,v=2+2*b,x=v*r/(1+r);
    return instrument('Finite input resistance',divider(v,1,r,p,true)+status('Meter',x+' V','Shortfall',100/(1+r)+' %',p),'Open reading   ·   '+v+' V',
      [['Meter (kΩ)',r],['Open (V)',v],['Loaded (V)',x],['Lost (V)',round(v-x)],['Shortfall (%)',100/(1+r)]]);
  },
  [pct('The open voltage is four and a meter reads three. Percentage shortfall?',25,'One volt is missing from a four-volt reference.'),loadQ(1)],
  (i,r)=>{
    const n=i+3,h=r?4:1;
    return work('A meter of '+h+' kΩ reads a source with one kilohm internal resistance and '+(h+1)*n+' mV open. Multiply open voltage by the meter share of total resistance.',
      mv('Loaded voltage?',h*n,'The meter takes its fraction of the open voltage.'),...(r?[pct('Percentage shortfall?',20,'The source resistance takes one of five equal parts.')]:[]),loadQ(i));
  });
 lesson(24,'A sensor under observation','Use a source model to predict the bias and correction for a loaded sensor reading.',
  'Our virtual sensor reports a voltage.|Its display draws a little current.|Vary the source and display separately.|Can you recover the undisturbed reading?',
  make('Can the same meter cause different percentage errors?', 'Yes, sensor resistance matters.','No, a display always causes zero error.','Only the last displayed digit matters.','Loading depends on the resistance ratio.'),
  make('What helps recover an ideal reading?', 'A model of both source and input resistance','Only the number of digits shown','Ignoring every internal voltage drop','Invert the known divider relation when the assumptions hold.'),
  [ctrl('Meter kΩ',2,6,18),ctrl('Sensor kΩ',1,2)],seq,
  meterNote+'The sensor has three volts open. Readings are rounded to three decimals. To correct a known divider, multiply the display by the total resistance divided by the meter resistance.',
  'Compare two sensors with the same open reading. Find a meter for the second sensor that keeps the shortfall at or below ten percent. Use the model to recover the open reading.',
  (a,b,p)=>{
    const m=2*3**a,s=1+b,x=3*m/(m+s),d=100*s/(m+s);
    return instrument('Sensor with a display',divider(3,s,m,p,true)+status('Display',round(x)+' V','Shortfall',round(d)+' %',p),'Ten percent limit   ·   '+(d<=10?'passes':'fails'),
      [['Sensor (kΩ)',s],['Meter (kΩ)',m],['Displayed (V)',round(x)],['Shortfall (%)',round(d)],['Within limit',bool(d<=10)]]);
  },
  [mv('A two-kilohm source reads 300 mV open. Predict the reading with a six-kilohm meter.',225,'Six eighths of three hundred is two hundred twenty-five.'),sensorQ(1)],
  (i,r)=>{
    const n=i+2,h=i%3+2;
    return work('A sensor with resistance '+h+' kΩ reads '+3*n+' mV on a '+3*h+' kΩ meter. The display reads the meter fraction of total series resistance.'+(r?' A replacement meter has resistance '+h+' kΩ.':''),
      mv('Recovered open reading?',4*n,'Divide by the fraction reaching the first meter.'),...(r?[mv('Reading on the replacement?',2*n,'The second meter matches the source resistance and takes half the open voltage.')]:[]),sensorQ(i));
  });

 const capQ=i=>Q(i,'Why is a sudden finite voltage jump excluded for this ideal capacitor?', 'It would require transferring finite charge in zero time.','The capacitor cannot ever change its voltage.','A capacitor only stores magnetic energy.','With finite current and positive fixed capacitance, charge and voltage change continuously.');
 const coilQ=i=>Q(i,'Which quantity stays continuous in this ideal inductor under bounded voltage?', 'Current through the inductor','Voltage across the inductor in every circumstance','The energy supplied per second in every circumstance','Voltage determines the rate of current change. A finite step in current needs an impulse of voltage.');
 const tauQ=i=>Q(i,'What is special about one time constant in a first-order rise from zero?', 'About sixty-three percent of the final value has been reached.','The final value has been reached exactly.','All systems reach half their final value then.','The gap to the final level falls to about thirty-seven percent after one time constant.');
 const shapeQ=i=>Q(i,'Why can the same normalized exponential arise in two different systems?', 'Both can have the same first-order time constant.','A rising value must always be capacitor voltage.','All inductors and capacitors have identical physical units.','A trace shape alone does not identify the element. Check quantity, units and component information.');
 const grid=(x=38,y=79,w=303,h=176)=>rect(x,y,w,h,7,K,D)+repeat(7,j=>seg([x+(j+1)*w/8,y+2],[x+(j+1)*w/8,y+h-2],D,1))+
    repeat(3,j=>seg([x+2,y+(j+1)*h/4],[x+w-2,y+(j+1)*h/4],D,1));
 const curve=(f,color=T,width=4,n=176,dash='')=>path('M'+range(n+1,j=>xy(f(j/n))).join(' L'),color,width,'none',dash);
 const charge=(q,p)=>pipe([[36,165],[148,165]])+pipe([[215,165],[341,165]])+rect(145,92,12,145,3,A)+rect(208,92,12,145,3,V)+
   repeat(q,j=>{
     const y=91+26*j+(j>=3?18:0),x=112;
     return label(x,y+7,'+',A,20)+label(365-x,y+7,'−',V,20);
   })+flow(43,165,42,p,1)+flow(322,165,-36,p,1,V)+label(182,286,'Equal opposite charges',W,20);
 lesson(31,'Charge and voltage','Read a capacitor’s voltage from stored charge and distinguish charge from capacitance.',
  'Two plates share an electric field.|Track equal and opposite charges.|Compare capacitors with different storage ratios.|How would their voltages compare?',
  make('At fixed charge, what happens when capacitance doubles?', 'Voltage halves.','Voltage doubles.','Charge must disappear.','For a fixed positive capacitance, voltage is charge divided by capacitance.'),
  make('What can finite current change over time?', 'The charge on each plate','The definition of a volt','Only the label of the capacitor','Current tracks the change of charge with time.'),
  [ctrl('Charge µC',2,4,6),ctrl('Capacitance µF',1,2)],seq,
  bench+'Use the positive plate charge in microcoulombs divided by capacitance in microfarads to find voltage. The other plate carries equal and opposite charge. Each sign represents one microcoulomb. Charge and discharge paths are omitted.',
  'Double the charge at fixed capacitance, then double the capacitance at fixed charge. Compare the two voltages and count both signs.',
  (a,b,p)=>{
    const q=2*(1+a),c=1+b;
    return instrument('A capacitor stores energy',charge(q,p)+status('Capacitance',c+' µF','Voltage',q/c+' V',p),'Positive plate   ·   '+q+' µC',
      [['Positive plate (µC)',q],['Negative plate (µC)',-q],['Capacitance (µF)',c],['Voltage (V)',q/c]]);
  },
  [volts('Six microcoulombs divided by two microfarads gives what voltage?',3,'Divide charge by capacitance.'),capQ(0)],
  (i,r)=>{
    const n=i+2,h=i%3+2;
    return work('A virtual capacitor has '+h+' nF and holds '+n*h+' pC on its positive plate. Picocoulombs divided by nanofarads gives millivolts.'+(r?' A later record adds '+2*h+' pC to that plate.':''),
      mv('Initial voltage?',n,'Divide the initial charge by capacitance.'),...(r?[mv('Later voltage?',n+2,'Use the new charge at the same capacitance.')]:[]),capQ(i));
  });
 const coil=(rate,p)=>{
   const r=Math.abs(rate);
   return repeat(4,j=>path('M68 172 C30 '+(62-10*j)+' 328 '+(62-10*j)+' 310 172 C328 '+(267+8*j)+' 30 '+(267+8*j)+' 68 172 Z',j<r?T:D,2,'none','6 5'))+
     path('M27 179 H85 '+repeat(5,()=> 'c-12 -70 49 -70 37 0 ')+'H348',A,6)+
     (r?flow(rate>0?46:319,179,rate>0?28:-32,p,1):'')+label(184,294,rate?'Changing current':'Steady current',B,20);
 };
 lesson(32,'A changing current','Relate inductor voltage to the rate of current change with an explicit sign convention.',
  'Watch the current through this coil.|Compare a steady and changing current.|Turn the slope the other way.|What should the voltage meter show?',
  make('Can steady nonzero current produce zero ideal inductor voltage?', 'Yes, its rate of change can be zero.','No, current and voltage must always be proportional.','Only if the inductance vanishes.','For an ideal fixed inductor, voltage follows the slope of current.'),
  make('Why mark a reference direction?', 'The voltage sign follows the signed current slope.','It sets the value of inductance.','It guarantees a positive slope.','Use the passive sign convention throughout.'),
  [ctrl('Slope mA/ms',0,2,-2),ctrl('Inductance H',1,2)],seq,
  bench+'Positive current enters the terminal marked positive for voltage. Multiply inductance in henries by current slope in milliamperes per millisecond for volts. The highlighted paths illustrate changing magnetic flux. The small dot indicates the sign of the slope, not current direction.',
  'Compare a steady current and a rising one. Reverse the slope with the same inductance. Track the voltage sign as well as its size.',
  (a,b,p)=>{
    const s=[0,2,-2][a],l=b+1;
    return instrument('Ideal inductor   ·   '+l+' H',coil(s,p)+status('Slope',s+' mA/ms','Voltage',s*l+' V',p),'Slope measured along positive current',
      [['Inductance (H)',l],['Slope (mA/ms)',s],['Voltage (V)',s*l]]);
  },
  [volts('Current falls by two milliamperes each millisecond in a two-henry ideal coil. Signed voltage?',-4,'The slope is negative. Multiply by two.'),coilQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A '+h+' mH ideal inductor has current slope '+(r?-n:n)+' mA per ms. Multiply millihenries by that signed slope for millivolts.'+(r?' A second segment has constant current.':''),
      mv('First signed voltage?',h*(r?-n:n),'Retain the sign of the slope.'),...(r?[mv('Voltage over the constant segment?',0,'Only change in current contributes here.')]:[]),coilQ(i));
  });
 const rise=(tau,t,p,tag)=>{
   const xy=u=>[40+302*u,251-158*(1-Math.exp(-8*u/tau))];
   return grid(38,77,306,181)+seg([41,93],[342,93],A,2,'7 5')+curve(xy)+seg([40+302*t/8,254],xy(t/8),V,2,'5 5')+
     pin(xy(p*t/8),W)+label(188,286,tag,B,20);
 };
 const firstOrder='Starting from zero, the fraction reached after time t is one minus exp(−t / τ), where τ is the time constant. One time constant closes about 63.2% of the original gap. The horizontal span is eight milliseconds. Values are rounded for display. ';
 lesson(33,'Chasing a final level','Use a time constant to locate the same fraction of a first-order step at different speeds.',
  'Start a rising signal at zero.|Watch its gap to the target.|Change how quickly that gap closes.|Compare the curves after equal times.',
  make('At fixed elapsed time, which rise is further along?', 'The one with smaller time constant','The one with larger time constant','Both are always complete.','The ratio of time to the time constant sets progress.'),
  make('Does an ideal exponential arrive exactly after one time constant?', 'No, a fraction of the gap remains.','Yes, it stops there.','It jumps to the end immediately.','A positive exponential tail approaches zero gradually.'),
  [step('Elapsed ms',1,2,4),ctrl('Time constant ms',1,2)],seq,
  bench+firstOrder+'In the RC model, a resistance in kilohms times a capacitance in microfarads gives the time constant in milliseconds.',
  'Find two settings showing about sixty-three percent. Compare the elapsed time with the time constant in each. Look for the shrinking remaining gap.',
  (a,b,p)=>{
    const t=2**a,tau=b+1,z=round(100*(1-Math.exp(-t/tau)));
    return instrument('Step response   ·   τ = '+tau+' ms',rise(tau,t,p,'Time   ·   0 to 8 ms')+status('Elapsed',t+' ms','Reached',z+' %',p),'Remaining   ·   '+round(100-z)+' %',
      [['Time (ms)',t],['Time constant (ms)',tau],['Fraction reached (%)',z],['Remaining (%)',round(100-z)]]);
  },
  [time('For two kilohms and one microfarad, what time reaches about sixty-three percent?',2,'One time constant equals resistance times capacitance.'),tauQ(1)],
  (i,r)=>{
    const n=i+2,h=i%3+2;
    return work('A first-order model uses '+n+' kΩ and '+h+' µF. The product gives its time constant in milliseconds.'+(r?' A marker is placed at '+h+' time constants.':''),
      time('Time constant?',n*h,'Multiply the two component values.'),...(r?[time('Marker time?',n*h*h,'Count the specified number of complete time constants.')]:[]),tauQ(i));
  });
 const rcName=['Capacitor V','Inductor I'];
 lesson(34,'Same curve, different quantity','Determine which first-order model is consistent with each transient trace using units and timing.',
  'These traces rise toward one target.|Check the units beside each trace.|Read the time at the marker.|Which models could produce this shape?',
  make('Can a voltage rise resemble a current rise after scaling?', 'Yes, on normalized axes.','No, every physical quantity has a unique shape.','Only a falling trace can be normalized.','A normalized response can conceal its physical quantity.'),
  make('What evidence helps distinguish these traces?', 'Quantity labels and component values','The frame color alone','Only the final normalized level','Check the dimensions and time scale, not just the shape.'),
  [ctrl('Resistance kΩ',1,2,4),ctrl('Trace',...rcName)],seq,
  bench+firstOrder+'For capacitor voltage, multiply resistance by one microfarad. For inductor current, divide four henries by resistance in kilohms. Both rules give milliseconds. The marker is at one time constant.',
  'Find the resistance at which both normalized traces match. Increase resistance and see which one becomes faster. Compare the physical quantities.',
  (a,b,p)=>{
    const r=2**a,tau=b?4/r:r;
    return instrument(rcName[b]+'   ·   normalized',rise(tau,tau,p,'Time   ·   0 to 8 ms')+status('Resistance',r+' kΩ','Marker',tau+' ms',p),b?'Inductor current   ·   4 H':'Capacitor voltage   ·   1 µF',
      [['Trace',rcName[b]],['Resistance (kΩ)',r],['Time constant (ms)',tau],['Reached at marker (%)',63.212]]);
  },
  [time('With two kilohms and four henries, when is about sixty-three percent of final current reached?',2,'Divide inductance by resistance in the stated units.'),shapeQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Resistance is '+h+' kΩ. The voltage model multiplies by '+n+' µF for its time constant. The current model divides '+h*(r?n*h:n)+' H by the same resistance. Both times are in milliseconds.',
      time('Voltage time constant?',n*h,'Use the product for capacitor voltage.'),time('Current time constant?',r?n*h:n,'Use the quotient for inductor current.'),
      Q(i,'Which normalized trace reaches the marker first?',r?'They tie.':'Current',r?'Current':'They tie.','Voltage','The shorter time reaches the same fraction sooner.'),shapeQ(i));
  });

 const waveQ=i=>Q(i,'Which change leaves the frequency of a pure sinusoid unchanged?', 'Multiplying its amplitude by two','Doubling its complete cycles per second','Halving its period','Frequency measures repetition rate. It is independent of amplitude.');
 const filterQ=i=>Q(i,'Does a first-order low-pass completely remove every tone above cutoff?', 'No. Its attenuation increases gradually.','Yes, even just above cutoff.','Yes, because its gain is zero at cutoff.','At cutoff the amplitude is still about seventy-one percent of its low-frequency value.');
 const samplingQ=i=>Q(i,'What helps avoid aliasing for a baseband signal?', 'Limit the input band before recording and sample above twice its upper frequency.','Interpolate more points after a slow recording.','Choose exactly two samples per cycle at any phase.','At the boundary, phases can be ambiguous. An input filter needs margin to attenuate unwanted frequencies.');
 const aliasQ=i=>Q(i,'Can later upsampling alone reveal which input frequency produced those samples?', 'No. Different input tones can produce identical samples.','Yes, add enough points between them.','Yes, a smoother curve proves the original frequency.','A faster later stage cannot recover distinctions already lost during the first sampling step.');
 const cosine=(f,t)=>Math.cos(2*pi*f*t);
 const fold=(f,s)=>Math.abs(f-s*Math.round(f/s));
 const trace=(f,p,fs=0)=>{
   const coord=t=>[43+297*t,166-70*f(t)];
   return grid()+curve(coord,T,3)+repeat(fs?fs+1:0,j=>disk(coord(j/fs),5,A,K,1))+seg([43+297*p,80],[43+297*p,253],V,2,'5 5')+disk(coord(p),5,W,K,1);
 };
 lesson(41,'Count the cycles','Distinguish the amplitude of a sinusoid from its frequency and period.',
  'Track the peaks of this wave.|Watch a single second pass.|Change height without changing the clock.|How long does each cycle take?',
  make('Can a small wave repeat faster than a large one?', 'Yes, height and repetition rate can vary separately.','No, the tallest wave must be fastest.','No, doubling height always halves the period.','Period measures elapsed time, not a vertical distance.'),
  make('What identifies one full cycle?', 'Return to the same phase','Any two neighboring zero crossings','The gap from a peak to a trough','Two neighboring zero crossings of this sinusoid are half a cycle apart.'),
  [ctrl('Tone Hz',1,2,4),ctrl('Peak mV',1,2)],seq,
  bench+'A sinusoid repeats once per period. Frequency is complete cycles per second. The horizontal trace spans exactly one second, from a crest to the corresponding boundary crest. Amplitude is measured from the center line.',
  'Count full intervals between crests. Double the amplitude at fixed frequency, then change the frequency at fixed amplitude. Compare periods.',
  (a,b,p)=>{
    const f=2**a,Amp=b+1;
    return instrument('One second   ·   '+f+' Hz',trace(t=>Amp*cosine(f,t)/2,p)+label(188,285,'Time   ·   0 to 1 s',B,20)+status('Peak',Amp+' mV','Period',1000/f+' ms',p),'Peak to peak   ·   '+2*Amp+' mV',
      [['Frequency (Hz)',f],['Peak (mV)',Amp],['Peak to peak (mV)',2*Amp],['Period (ms)',1000/f]]);
  },
  [time('Four cycles fit in one second. Duration of one cycle in milliseconds?',250,'Divide a thousand milliseconds by four.'),waveQ(2)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('A sinusoid completes '+n*h+' cycles during '+h+' seconds.'+(r?' The center is zero and its peak amplitude is '+n+' mV.':''),
      hz('Frequency?',n,'Divide complete cycles by elapsed seconds.'),...(r?[mv('Peak-to-peak voltage?',2*n,'The negative trough is equally far below zero.')]:[]),waveQ(i));
  });
 const lp=(f,c)=>1/Math.sqrt(1+(f/c)**2);
 lesson(42,'A gradual cutoff','Interpret the amplitude response of an idealized first-order low-pass stage.',
  'Sweep one tone across the passband.|Locate the marked corner frequency.|Move that corner along the scale.|Which tones still pass through?',
  make('At the corner, is the output already silent?', 'No, some amplitude remains.','Yes, all transmission stops abruptly.','Only low tones are silent.','A first-order response falls continuously with frequency.'),
  make('What comparison describes the amplitude response?', 'Output peak divided by input peak','Peak count alone','Phase in degrees divided by time','Magnitude response is a ratio at each frequency.'),
  [ctrl('Tone Hz',2,4,8),step('Corner Hz',2,4,8)],[[0,0],[1,0],[1,1],[2,2]],
  bench+'With unit low-frequency gain, amplitude ratio is one divided by the square root of one plus (tone frequency / corner frequency)². The graph shows this ratio from zero to ten hertz. The dashed line marks the corner. The dot marks the selected tone. Phase is omitted.',
  'Compare a tone at, above and below the corner. Move both frequencies together. Check whether the same ratio of frequencies gives the same gain.',
  (a,b,p)=>{
    const f=2**(1+a),c=2**(1+b),k=round(lp(f,c)),xy=t=>[43+29.6*t,243-151*lp(t,c)];
    const chart=grid()+curve(x=>xy(10*x))+seg([43+c*29.6,82],[43+c*29.6,250],A,3,'7 5')+pin(xy(f*p),W)+label(185,284,'Frequency   ·   0 to 10 Hz',B,20);
    return instrument('First-order low-pass',chart+status('Tone',f+' Hz','Corner',c+' Hz',p),'Amplitude ratio   ·   '+k,
      [['Tone (Hz)',f],['Corner (Hz)',c],['Amplitude ratio',k],['Output for 10 mV (mV)',round(10*lp(f,c))]]);
  },
  [mv('A ten-millivolt peak enters a filter with amplitude gain 0.8. Output peak?',8,'Multiply amplitude by gain.'),filterQ(0)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('For one measured tone, a low-pass stage passes '+h+' parts in five of its input amplitude. The input peak is '+25*n+' mV.'+(r?' A second isolated stage passes the same fraction.':''),
      mv('First output peak?',n*5*h,'Apply the amplitude ratio once.'),...(r?[mv('Output after both stages?',n*h*h,'Apply the ratio again to the first output.')]:[]),filterQ(i));
  });
 lesson(43,'Where samples land','Compare uniform samples with the input sinusoid and identify a phase-sensitive boundary.',
  'Mark a wave at equal intervals.|Change how often the sampler looks.|Watch the dots near each crest.|Can the gaps hide a cycle?',
  make('Will two samples per cycle always capture a sinusoid fully?', 'No, the phase can hide it.','Yes, two always suffice at the boundary.','Yes, regardless of prior aliasing.','A sinusoid sampled only at zero crossings can disappear.'),
  make('What limits inference from a stored sample sequence?', 'Different signals can agree at all sample instants.','More plotting pixels restore every missed detail.','A sample represents every point between two times.','One sample constrains its own instant. Reconstruction also requires suitable assumptions.'),
  [step('Samples per second',4,8,16),ctrl('Start','Crest','Zero crossing')],[[2,0],[1,0],[1,1],[0,1]],
  bench+'The wave repeats four times per second. Gold dots are uniformly spaced samples, including the shared end point at one second. The rate counts intervals. Compare recording at a crest with starting a quarter cycle later. More than twice the highest input frequency is the ideal baseband criterion.',
  'Set eight samples per second. Change phase and compare all sample values. Then increase the rate. Distinguish recording again from interpolating existing dots.',
  (a,b,p)=>{
    const s=4*2**a,f=t=>Math.cos(8*pi*t+b*pi/2),samples=range(s,j=>round(f(j/s)));
    return instrument('A 4 Hz tone   ·   '+(b?'zero start':'crest start'),trace(f,p,s)+label(188,284,'Time   ·   0 to 1 s',B,20)+status('Rate',s+' / s','Per cycle',s/4,p),'Distinct recorded levels   ·   '+unique(samples),
      [['Start',b?'Zero crossing':'Crest'],['Samples per second',s],['Samples per cycle',s/4],['First cycle',list(samples.slice(0,s/4))],['Distinct levels',unique(samples)]]);
  },
  [value('A four-hertz signal is sampled sixteen times per second. Samples per cycle?',4,'Divide sample rate by frequency.'),samplingQ(0)],
  (i,r)=>{
    const n=i+4,h=3+i%13;
    return work('A baseband signal has highest frequency '+n+' Hz. It is sampled '+n*h+' times per second.'+(r?' Use a strict rate above twice that frequency and whole samples per second.':''),
      count('Samples in one cycle of the highest tone?',h,'samples','Divide rate by cycles per second.'),...(r?[count('Smallest whole-number rate meeting that strict condition?',2*n+1,'samples/s','A strict inequality excludes the boundary.')]:[]),samplingQ(i));
  });
 const filters=['Off','Before 3 Hz','After 3 Hz','Before 1 Hz'];
 function reconstruction(s,b,p){
   const passed=b!==1&&b!==3,f=fold(7,s),retained=passed&&(b!==2||f<=3);
   const raw=t=>cosine(2,t)+.65*cosine(7,t);
   const record=t=>b===3?0:cosine(2,t)+(passed?.65*cosine(7,t):0);
   const final=t=>b===3?0:cosine(2,t)+(retained?.65*cosine(f,t):0);
   const row=(y,g,c)=>grid(37,y-40,566,80)+curve(t=>[42+556*t,y-21*g(t)],c,3,280);
   const fig=row(121,raw,B)+row(244,final,T)+repeat(s+1,j=>disk([42+556*j/s,121-21*record(j/s)],5,A,K,1))+
     seg([42+556*p,79],[42+556*p,285],W,2,'5 6')+label(317,72,'Input and stored samples',B,18)+label(320,193,'Reconstructed   ·   '+(b===3?'no signal':(retained?'2 and '+f:'2')+' Hz'),T,20);
   return {fig,f,passed,retained,values:range(s,j=>round(record(j/s)))};
 }
 lesson(44,'A false low tone','Compare filtering before and after sampling and explain why upsampling cannot restore missing information.',
  'Record a signal with two tones.|Compare the dots with each wave.|Move a filter across the sampler.|Which information survives the first recording?',
  make('Can a high input tone appear as a lower frequency?', 'Yes, if the sampling rate is too low.','No, samples label every input frequency.','Only if the original input is silent.','Different cosine waves can agree at all stored instants.'),
  make('Why place a low-pass before sampling?', 'To remove unwanted input before it can fold down','To recover frequencies that have already folded together','To invent more measurements from each sample','After sampling, unwanted frequencies can occupy the same band as useful data.'),
  [step('Samples per second',8,12,20),ctrl('Ideal filter',...filters)],[[0,0],[0,2],[0,1],[2,0]],
  bench+'A unit 2 Hz cosine and a 7 Hz cosine of amplitude 0.65 enter the recorder. The blue upper trace always shows the original one-second signal. Gold dots show stored values after any input filter. Below is the ideal baseband reconstruction after any output filter. A tone folds to the distance from the nearest whole multiple of sample rate. Ideal filters retain frequencies at or below the stated cutoff. The model extends periodic cosines exactly.',
  'At eight samples per second, compare the three-hertz filter before and after sampling. Try the one-hertz input filter and check whether the wanted tone survives. At twelve samples per second try the output filter again. Record again at twenty with no filter. Explain which version preserves both input tones.',
  (a,b,p)=>{
    const s=[8,12,20][a],g=reconstruction(s,b,p);
    return instrument(s+' samples/s   ·   '+filters[b],g.fig,'One second   ·   '+(b===3?'both tones removed':g.passed?'recorded '+g.f+' Hz extra':'higher tone removed'),
      [['Samples per second',s],['Filter',filters[b]],['Stored tones (Hz)',b===3?'None':g.passed?'2, '+g.f:'2'],['Reconstructed tones (Hz)',b===3?'None':g.retained?'2, '+g.f:'2'],['Stored first four samples',list(g.values.slice(0,4))]]);
  },
  [hz('An input at seven hertz is recorded eight times per second. Which frequency appears in the baseband?',1,'A seven-hertz cosine agrees with a one-hertz cosine at these sample instants.'),aliasQ(1)],
  (i,r)=>{
    const n=i+3,h=4*n+2;
    return work('A cosine at '+(h-n)+' Hz enters a recorder at '+h+' samples per second. The recorded tone is the distance to the nearest multiple of that rate.'+(r?' A later stage keeps only tones up to '+(n+1)+' Hz and then doubles the sample rate.':''),
      hz('Recorded baseband tone?',n,'Subtract the input frequency from the nearest sample-rate multiple.'),...(r?[hz('Which tone remains after the later stages?',n,'The alias lies inside the passband. Upsampling preserves it.')]:[]),aliasQ(i));
  });

 const diodeQ=i=>Q(i,'Why can a simple diode response change waveform shape?', 'Its conducting and blocking regions have different slopes.','It multiplies every signed input by the same constant.','It acts as an ideal time delay.','A nonlinear transfer treats different parts of a waveform differently.');
 const transistorQ=i=>Q(i,'Why can a constant active-region current gain overpredict output?', 'A collector circuit can limit the available current.','The active-region gain must increase without bound.','The base provides all the output power.','The current gain approximation is conditional. The stage draws energy from a supply and can saturate.');
 const ampQ=i=>Q(i,'What does a negative voltage gain mean for this memoryless amplifier?', 'A positive input excursion produces a negative output excursion.','The output has negative frequency.','It removes every positive input.','The minus sign indicates inversion. Peak magnitude uses the absolute gain.');
 const clipQ=i=>Q(i,'Why can turning down a recording afterward fail to restore its peaks?', 'Several input heights can map to the same limit.','A clipped output still retains the exact excess height.','Clipping reverses every sign instead.','Scaling a flat portion keeps it flat. Prevent clipping upstream when recording again.');
 const transferPlot=(f,x,p)=>{
   const pos=u=>[192+43*u,168-27*f(u)];
   return grid()+seg([41,168],[338,168],B,2)+seg([192,82],[192,252],B,2)+curve(t=>pos(6*t-3),T,4)+
     pin(pos(x),A)+disk(pos(-3+6*p),5,W,K)+label(184,283,'Input   ·   −3 to +3 V',B,20);
 };
 lesson(51,'One-way transfer','Compare an ideal diode with a constant-drop approximation in a virtual load model.',
  'Follow a signal through a diode.|Sweep the input across both signs.|Compare two simplified device models.|Where does the output begin rising?',
  make('Does this diode load pass both input signs equally?', 'No, one direction blocks in this model.','Yes, it is a fixed resistor.','Yes, the output always equals the input.','A forward-only model changes slope at a threshold.'),
  make('Why compare two diode models?', 'They make different simplifying assumptions.','The threshold is universal for all materials and currents.','More decimal places eliminate model error.','Neither a perfect switch nor a fixed drop captures every real current and temperature effect.'),
  [ctrl('Input V',-2,0.5,2),ctrl('Drop V',0,0.7)],seq,
  bench+'A forward-facing diode model drives a resistive load. Output equals the larger of zero and input minus the selected drop. Ignore reverse leakage, breakdown and temperature. The graph plots output against input. The large ring marks the chosen point.',
  'Compare a negative and a small positive input. Change the assumed forward drop, then move well above it. Identify which region is flat.',
  (a,b,p)=>{
    const x=[-2,.5,2][a],d=b*.7,f=u=>Math.max(0,u-d);
    return instrument('Diode   ·   drop '+d+' V',transferPlot(f,x,p)+status('Input',x+' V','Output',round(f(x))+' V',p),'Flat region   ·   zero load voltage',
      [['Input (V)',x],['Assumed drop (V)',d],['Load voltage (V)',round(f(x))],['Positive output',bool(f(x)>0)]]);
  },
  [mv('Input is 900 mV and the model drop is 700 mV. Output in millivolts?',200,'The positive excess reaches the load.'),diodeQ(1)],
  (i,r)=>{
    const n=i+2,h=200+50*(i%3);
    return work('A constant-drop diode model passes positive excess above '+h+' mV and otherwise gives zero. One input reaches '+(h+n)+' mV.'+(r?' Another input reaches only '+(h-20)+' mV.':''),
      mv('First output?',n,'Subtract the assumed drop and stop at zero.'),...(r?[mv('Second output?',0,'An input below threshold leaves zero in this model.')]:[]),diodeQ(i));
  });
 const transistor=(v,k,p)=>{
   const x=j=>48+j*2.3,y=z=>246-26*z;
   return grid()+seg([42,y(k)],[339,y(k)],A,3,'5 5')+curve(t=>[x(t*125),y(Math.min(k,5*t))])+
     pin([x(v),y(Math.min(k,v/25))],W)+disk([x(v*p),y(Math.min(k,v*p/25))],5,V,K)+label(184,286,'Base current   ·   µA',B,20);
 };
 lesson(52,'The active region','Recognize the limit of a constant transistor current gain model.',
  'A small current controls another branch.|Increase the control current in steps.|Compare the demand with a ceiling.|Where does proportional behavior stop?',
  make('Can increasing the base current guarantee proportional output forever?', 'No, the collector path can impose a limit.','Yes, no supply is required.','Yes, all transistor models are linear.','A device that reaches its limit cannot deliver the active-region prediction.'),
  make('What supplies the larger output power?', 'The powered circuit around the device','Only the number printed for gain','A mathematical multiplier with no energy source','A control signal regulates energy from a supply.'),
  [step('Base µA',25,75,125),ctrl('Limit mA',2,4)],seq,
  bench+'Approximate a bipolar transistor’s active-region collector current as forty times base current in the same units. Divide microamperes by a thousand for milliamperes. The output is capped by an assumed collector-circuit limit shown by the dashed line. This is a piecewise teaching model.',
  'Raise the base current until the active prediction exceeds the limit. Keep the same demand and change only the limit. Observe where the response flattens.',
  (a,b,p)=>{
    const u=25+50*a,k=2+2*b,y=u/25;
    return instrument('Current control   ·   '+u+' µA',transistor(u,k,p)+status('Predicted',y+' mA','Delivered',Math.min(k,y)+' mA',p),'Collector limit   ·   '+k+' mA',
      [['Base (µA)',u],['Limit (mA)',k],['Active prediction (mA)',y],['Delivered (mA)',Math.min(k,y)],['Limited',bool(y>k)]]);
  },
  [current('For a base current of 75 microamperes, gain forty and limit two milliamperes, what is delivered?',2,'The three-milliampere active prediction exceeds the two-milliampere cap.'),transistorQ(1)],
  (i,r)=>{
    const n=i+2,h=20+10*(i%3),k=n*h+(r?-10:10);
    return work('A transistor model predicts collector current as '+h+' times a base current of '+n+' µA. The supply path caps the result at '+k+' µA.',
      count('Active prediction?',n*h,'µA','Use the current ratio before limiting.'),count('Delivered current?',r?k:n*h,'µA','Use whichever is smaller.'),
      ...(r?[count('Amount above the available limit?',10,'µA','Compare prediction with delivery.')]:[]),transistorQ(i));
  });
 const amplifier=(a,g,lim,p)=>{
   const target=t=>a*g*cosine(2,t),output=t=>Math.max(-lim,Math.min(lim,target(t)));
   const line=f=>t=>[43+297*t,166-7*f(t)];
   return grid()+seg([43,166],[339,166],B,1)+(lim<=10?repeat(2,j=>seg([43,166+(j?7:-7)*lim],[339,166+(j?7:-7)*lim],A,2,'5 4')):'')+
     curve(line(t=>a*cosine(2,t)),V,3)+curve(line(output),T,4)+pin(line(output)(p),W)+label(187,284,'Input and output',B,20);
 };
 lesson(53,'The sign of gain','Distinguish signed instantaneous output from peak magnitude through a linear amplifier.',
  'Compare the two colored traces.|Find the peak of the input.|Change the sign of the gain.|Where does the output crest move?',
  make('What happens to the output when only the gain sign reverses?', 'Its waveform inverts.','Its frequency doubles.','Its peak magnitude doubles.','A negative multiplier reverses excursions about zero.'),
  make('What determines the output peak magnitude?', 'Input peak times the magnitude of gain','Signed gain alone','Only the clock rate','A peak magnitude is nonnegative.'),
  [ctrl('Peak mV',1,2,3),ctrl('Signed gain',2,-3)],seq,
  bench+'Assume a linear, memoryless stage without clipping. Multiply instantaneous voltage by signed gain. The thin violet curve is the input. The thicker cyan curve is the output over the same two cycles.',
  'Track the output at a positive input crest for each gain. Compare that signed value with the largest absolute excursion.',
  (a,b,p)=>{
    const u=a+1,g=b?-3:2;
    return instrument('Linear gain   ·   '+g,amplifier(u,g,20,p)+status('Input peak',u+' mV','At crest',u*g+' mV',p),'Output peak magnitude   ·   '+Math.abs(g*u)+' mV',
      [['Input peak (mV)',u],['Gain',g],['At positive crest (mV)',g*u],['Peak magnitude (mV)',Math.abs(g*u)]]);
  },
  [mv('A positive two-millivolt crest enters a gain of minus three. Signed output at that instant?',-6,'The output is negative at the positive input crest.'),ampQ(2)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A linear stage has signed gain '+(-h)+' and input peak '+n+' mV. The wave is centered on zero.'+(r?' A second stage multiplies the result by −2.':''),
      mv('First output at the positive input crest?',-n*h,'Multiply by signed gain.'),...(r?[mv('Final output at the same instant?',2*n*h,'The second inversion restores the sign.')]:[]),ampQ(i));
  });
 lesson(54,'A flattened crest','Predict which amplifier settings clip and choose a gain that preserves both peaks.',
  'Watch both ends of this waveform.|Turn up the voltage gain.|Compare the peaks with the limits.|Can a quieter copy recover them?',
  make('What can a horizontal plateau indicate?', 'The output reached a limiting level.','Every amplifier has negative gain.','The input frequency has doubled.','A range of requested amplitudes can map to one limiting value.'),
  make('Why predict the linear output first?', 'Compare the demand with the available excursion.','A linear prediction always equals the clipped result.','Demand is independent of gain.','Only excess demand is lost to this ideal limiter.'),
  [ctrl('Gain',1,2,4),ctrl('Limit mV',4,8)],seq,
  bench+'A symmetric signal has peak magnitude three millivolts. Its linear output would be gain times input. Output is limited to the positive and negative bounds shown as dashed lines. A demand exactly at the bound has zero excess. The thicker cyan line is the delivered signal.',
  'Compare gains two and four at each limit. Find the highest offered gain that preserves the whole wave at eight millivolts. Check demand against delivery.',
  (a,b,p)=>{
    const g=2**a,k=4+4*b,d=3*g,t=Math.min(d,k);
    return instrument('Gain '+g+'   ·   limit ±'+k+' mV',amplifier(3,g,k,p)+status('Demand',d+' mV','Delivered',t+' mV',p),'Peak excess   ·   '+(d-t)+' mV',
      [['Gain',g],['Limit (mV)',k],['Demand (mV)',d],['Delivered peak (mV)',t],['Excess (mV)',d-t],['Clipping',bool(d>k)]]);
  },
  [mv('A three-millivolt peak enters gain four with limits at plus and minus eight. How much peak height is lost?',4,'Twelve is demanded and eight delivered.'),clipQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+3,k=n*(h-1);
    return work('Peak input '+n+' mV enters a symmetric amplifier of gain '+h+'. Both output limits have magnitude '+k+' mV. The requested signal is centered on zero.'+(r?' An engineer considers the largest positive whole-number gain with no excess.':''),
      mv('Linear peak demand?',n*h,'Use gain before limiting.'),mv('Peak height lost?',n,'Subtract the magnitude delivered at the limit.'),
      ...(r?[gain('Largest safe gain in this virtual model?',h-1,'Divide limit by peak input. Equality produces no excess.')]:[]),clipQ(i));
  });

 const feedbackQ=i=>Q(i,'Why does this stable negative feedback reduce gain?', 'A fraction of the output is subtracted from the input.','The model adds more output to the input.','Negative feedback means a negative output in every case.','The stage amplifies the remaining error. Real feedback systems also need a stability check.');
 const noiseQ=i=>Q(i,'Why can a persistent offset remain after averaging?', 'An offset shared by all readings does not cancel.','Averaging removes every systematic effect.','Independent noise always has the same sign.','A mean reduces independent random scatter. A common bias still shifts the mean.');
 const calibrationQ=i=>Q(i,'What can a check at a third reference reveal?', 'A mismatch away from the two fitted points','Proof of perfect agreement everywhere','A guarantee that drift is impossible','Two points fix a line. Independent checks can expose departures from that line.');
 const systemQ=i=>Q(i,'Why can raising gain fail to improve the complete design?', 'It can reduce available bandwidth while a shared uncertainty remains.','All uncertainty vanishes at high gain.','Bandwidth is always independent of gain.','The model has a finite gain-bandwidth product and a common uncertainty term. Check all targets.');
 const feedback=(A,b,p)=>{
   const u=100*b;
   return seg([24,138],[64,138],B,4)+disk([87,138],23,K,T,3)+label(87,144,'Σ',W,21)+
     seg([110,138],[181,138],B,4)+path('M181 85 L279 138 L181 191 Z',T,4,K)+label(220,145,A,W,20)+
     pipe([[279,138],[328,138],[328,242],[87,242],[87,161]])+rect(143,217,119,50,7,K,V,3)+label(202,250,u+' %',V,22)+
     label(62,193,'−',A,25)+flow(116,138,59,p,1)+flow(321,242,-53,p,1,V);
 };
 lesson(61,'Return a fraction','Identify negative feedback and calculate the resulting closed-loop gain in a stable static model.',
  'Watch a signal return to the input.|Follow the sign at the junction.|Change the fraction sent back.|What happens to the final gain?',
  make('In a stable positive-gain stage, what can subtractive feedback do?', 'Reduce closed-loop gain','Force the output negative in every case','Make the forward gain infinite','The returned fraction reduces the difference driving the stage.'),
  make('What signal enters the forward stage?', 'Input minus the feedback signal','Feedback added without a sign','The entire output with no comparison','This junction subtracts the return from the input.'),
  [ctrl('Forward gain',4,8,12),ctrl('Return','0%','25%')],seq,
  bench+'For a stable linear model, forward gain A multiplies input minus the returned fraction β of the output. Solving gives closed gain A / (1 + Aβ). The diagram shows paths. At zero fraction the return block contributes zero. Delay and stability dynamics are outside the model.',
  'Compare forward and closed gains at a fixed return fraction. Change the return while holding the forward gain fixed.',
  (a,b,p)=>{
    const A=4*(a+1),f=b/4,g=A/(1+A*f);
    return instrument('Subtractive feedback',feedback(A,f,p)+status('Forward',A,'Closed',round(g),p),'Returned fraction   ·   '+100*f+' %',
      [['Forward',A],['Return fraction',f],['Loop gain',A*f],['Closed gain',round(g)]]);
  },
  [gain('With forward gain four and return fraction one quarter, what is the closed gain?',2,'The denominator is one plus one.'),feedbackQ(1)],
  (i,r)=>{
    const n=i+3,h=2+(i%3);
    return work('A stable negative feedback stage has forward gain '+n*h+' and dimensionless loop gain '+(h-1)+'. Closed gain is forward gain divided by one plus loop gain.'+(r?' Input is '+h+' mV.':''),
      gain('Closed gain?',n,'Use one plus the loop gain as denominator.'),...(r?[mv('Steady output?',n*h,'Apply the closed gain to the input.')]:[]),feedbackQ(i));
  });
 const errors=[2,-1,1,-2,-1,1,2,-1,-1];
 lesson(62,'The stubborn offset','Distinguish scatter in a fixed record from uncertainty of the mean and from a common bias.',
  'The same reference appears several times.|Inspect the spread of its readings.|Average a larger set of observations.|What if every reading shifts together?',
  make('Does averaging guarantee zero error in each record?', 'No, scatter and systematic effects can remain.','Yes, two readings remove every error.','Yes, the mean always equals the reference.','One finite set can have nonzero average error.'),
  make('What must hold for the simple square-root reduction here?', 'Independent random errors with equal variance','Every random error is identical','The reference changes on every observation','Independence removes covariance terms when averaging.'),
  [ctrl('Readings',1,4,9),ctrl('Shared bias mV',0,2)],seq,
  bench+'The fixed record is centered on a ten-millivolt reference before bias and random errors. A separate statistical model assumes independent zero-mean random errors with known standard deviation three millivolts. Random standard uncertainty of the mean is three divided by the square root of the count. The common bias is separate.',
  'Compare the first one, four and nine readings. Keep the count fixed and add the common bias. Compare the sample mean with the model’s predicted random uncertainty.',
  (a,b,p)=>{
    const n=[1,4,9][a],u=3/Math.sqrt(n),xs=errors.slice(0,n).map(x=>10+2*b+x),m=sum(xs)/n;
    const Y=y=>253-23*(y-8);
    const chart=grid()+seg([43,Y(10)],[337,Y(10)],A,3,'4 4')+repeat(n,j=>pin([59+j*33,Y(xs[j])],W))+seg([44,Y(m)],[44+293*p,Y(m)],T,3)+label(187,284,'Reference   ·   10 mV',B,20);
    return instrument('Mean of '+n+'   ·   bias '+2*b+' mV',chart+status('Mean',m+' mV','Random u',u+' mV',p),'Solid mean   ·   dashed reference',
      [['Readings (mV)',list(xs)],['Bias (mV)',2*b],['Sample mean (mV)',m],['Random u (mV)',u]]);
  },
  [mv('Nine independent readings each have random standard deviation three millivolts. Random standard uncertainty of their mean?',1,'Divide three by the square root of nine.'),noiseQ(0)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('The independent random part of each reading has standard deviation '+n*h+' mV. Average '+h*h+' readings. Divide by the square root of the count for random standard uncertainty.'+(r?' Each also has a fixed upward bias of '+h+' mV.':''),
      mv('Random standard uncertainty of the mean?',n,'Use only the independent part.'),...(r?[mv('Upward bias of the mean?',h,'A constant shift passes unchanged through the average.')]:[]),noiseQ(i));
  });
 lesson(63,'Two points and a check','Estimate slope and offset from two reference points and inspect a separate residual.',
  'Place the two calibration anchors.|Draw the line that connects them.|Bring in a fresh reference point.|Where could this line miss?',
  make('Can a line through two anchors miss a third point?', 'Yes, the actual response may differ.','No, the line guarantees every reading.','Only if both anchors have identical inputs.','Independent checks are evidence beyond the fitted data.'),
  make('How is the signed residual defined here?', 'Observed reading minus predicted reading','The predicted value divided by time','The larger anchor minus the smaller anchor','A positive residual puts the observation above the fitted line.'),
  [ctrl('Slope',1,2,3),ctrl('Check error mV',0,-2)],seq,
  bench+'Fit a straight line using input and output in millivolts. The anchors use inputs zero and four. Slope is output difference divided by input difference. Offset is output at zero. An independent check uses input two. Residual equals observed minus predicted.',
  'Compare both anchors with the middle check. Change the check error without changing the line. Determine whether refitting on that same check would be independent.',
  (a,b,p)=>{
    const g=a+1,e=-2*b,y=2+2*g,Y=u=>244-10*u;
    const chart=grid()+seg([56,Y(2)],[56+265*p,Y(2+4*g*p)],T,4)+repeat(2,j=>pin([56+265*j,Y(2+j*4*g)],A))+
      rect(181,Y(y+e)-8,16,16,2,W,K)+label(188,284,'Input   ·   0 to 4 mV',B,20);
    return instrument('Two anchors   ·   slope '+g,chart+status('Check',y+e+' mV','Residual',e+' mV',p),'Square   ·   independent check',
      [['Anchor outputs (mV)',list([2,2+4*g])],['Slope',g],['Offset (mV)',2],['Check prediction (mV)',y],['Observation (mV)',y+e],['Residual (mV)',e]]);
  },
  [mv('Model output is two plus twice input. At input two the observed output is four. Signed residual in millivolts?',-2,'The model predicts six. Four minus six gives minus two.'),calibrationQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('In millivolts, a calibration line passes through input zero with output '+h+' and input '+h+' with output '+(h+n*h)+'.'+(r?' At an independent input of '+(2*h)+' mV the observed output is '+(2*h*n)+' mV.':''),
      gain('Slope of output against input?',n,'Divide output change by input change.'),...(r?[mv('Check prediction?',h+2*h*n,'Add the offset after applying slope.'),mv('Observed minus predicted?',-h,'Subtract in the stated order.')]:[]),calibrationQ(i));
  });
 const target=(x,y,name,ok)=>rect(x,y,290,53,9,K,ok?T:A,2)+label(x+137,y+34,name,W,21)+label(x+265,y+36,ok?'✓':'×',ok?T:A,26);
 lesson(64,'One chain, three targets','Evaluate gain, bandwidth and input-referred uncertainty together before choosing a readout model.',
  'A readout must meet three targets.|Turn up the gain and compare.|Try averaging across matched channels.|Which settings meet every target?',
  make('Does maximum gain always make the best readout?', 'No, other requirements may fail.','Yes, higher gain increases all bandwidths.','Yes, every other error disappears.','A gain choice has to satisfy the whole brief.'),
  make('Why distinguish shared and independent errors?', 'A common contribution persists when channels are averaged.','Every uncertainty can be divided by the channel count.','No noise can be reduced by averaging.','Only independent random terms get the simple square-root reduction here.'),
  [ctrl('Gain',2,4,8),ctrl('Parallel channels',1,4)],[[0,0],[1,0],[2,1],[1,1]],
  bench+'Assume matched simultaneous channels. Required gain is at least four, bandwidth at least twelve hertz and input standard uncertainty at most two millivolts. Divide a gain-bandwidth product of 64 Hz by gain. Divide eight millivolts of independent output noise by gain and by the square root of channel count. Combine with an independent 0.5 mV input term shared across channels by taking the square root of the sum of squares. Compare before rounding.',
  'Check each gain with one channel, then compare four channels at the same gains. Find the setting that satisfies all three targets and explain why further gain fails.',
  (a,b,p)=>{
    const g=2**(1+a),n=b?4:1,w=64/g,noise=8/(g*Math.sqrt(n)),u=Math.hypot(noise,.5),checks=[g>=4,w>=12,u<=2];
    const chart=target(43,78,'Gain ≥ 4',checks[0])+target(43,149,'Width ≥ 12 Hz',checks[1])+target(43,220,'Input u ≤ 2 mV',checks[2]);
    return instrument('Gain '+g+'   ·   '+(n===1?'one channel':'four channels'),chart+status('Bandwidth',w+' Hz','Input u',round(u)+' mV',p),'All targets   ·   '+(checks.every(Boolean)?'met':'review limits'),
      [['Gain',g],['Channels',n],['Bandwidth (Hz)',w],['Independent term (mV)',noise],['Input u (mV)',round(u)],['Gain met',bool(checks[0])],['Bandwidth met',bool(checks[1])],['Uncertainty met',bool(checks[2])],['All met',bool(checks.every(Boolean))]]);
  },
  [hz('With gain four and gain-bandwidth product sixty-four hertz, what bandwidth remains?',16,'Divide the product by gain.'),systemQ(1)],
  (i,r)=>{
    const n=i+2,g=i%3+4,m=r?4:1,u=3*n*g*(r?2:1),cap=5*n+(i%2?1:-1);
    return work('A stage meets its gain target of '+g+'. Divide its gain-bandwidth product '+(2*g*n)+' Hz by gain. Independent output noise is '+u+' mV per channel. Divide by gain and the square root of the channel count ('+m+') for the input noise term. Combine it with an independent shared input term of '+4*n+' mV by the square root of the sum of squares. Required width is at least '+2*n+' Hz and allowed input uncertainty at most '+cap+' mV.',
      hz('Bandwidth?',2*n,'Use the product and gain.'),...(r?[mv('Input noise term after averaging?',3*n,'Divide by gain and by the square root of the count.')]:[]),
      mv('Combined standard uncertainty?',5*n,'Combine independent terms in quadrature.'),
      Q(i,'Do all three targets pass?',i%2?'Yes, all three pass.':'No, input uncertainty exceeds its limit.',i%2?'No, input uncertainty exceeds its limit.':'Yes, all three pass.','No, the bandwidth is too narrow.','Check inclusive bounds. Equal width satisfies the requirement.'),systemQ(i));
  });
})(typeof window==='undefined'?globalThis:window);
