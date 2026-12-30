/* Cellular Neuroscience · U08-P02. Conceptual signal diagrams.
   The toy values and time steps are arbitrary, with no experimental protocol. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 const value=(ask,n,why,clue='Apply the rule only to the illustrated signal.')=>N(ask,n,'integer',why,clue);
 const count=(ask,n,unit,why,clue='Check which events the question includes.')=>N(ask,n,unit,why,clue);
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
   const id='U08-P02-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='neuralarc'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#472852"/><stop offset=".57" stop-color="#202241"/><stop offset="1" stop-color="#070f24"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(29,j=>disk([370+j*43%260,55+j*71%231],1+j%2,'#35526f','none'))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Cellular Neuroscience',lines,controls,trials,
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
 const spikes=(ask,n,why)=>count(ask,n,'spikes',why,'Count each distinct marked event once.');
 const ticks=(ask,n,why)=>count(ask,n,'ticks',why,'Subtract the earlier tick from the later one.');
 const pct=(ask,n,why)=>count(ask,n,'%',why,'Divide the specified count by its total, then multiply by 100.');
 const toy='This is a fictional signal model. Ticks and values use arbitrary units. ';
 const mid=(y,s,c=W,size=24)=>label(320,y,s,c,size);
 const size=n=>n===1?'':'s';
 const trace=(xs,p,lo,hi,name='Signal',color=T,other=[])=>{
    const at=(i,y)=>[65+511*i/Math.max(1,xs.length-1),254-146*(y-lo)/(hi-lo)];
    let g=rect(34,72,572,216,12,K,D)+mid(96,name,B,20)+
       seg([65,254],[576,254],B,2)+seg([65,108],[65,254],B,2)+
       label(49,117,hi,B,16)+label(49,258,lo,B,16)+
       label(65,279,0,B,18)+label(576,279,xs.length-1,B,18)+mid(279,'Tick',B,18);
    const draw=(vs,c,dash='')=>vs.map((y,i)=>i?seg(at(i-1,vs[i-1]),at(i,y),c,dash?3:4,dash):'').join('');
    if(other.length)g+=draw(other,A,'6 5');
    const n=p*(xs.length-1),j=Math.min(Math.floor(n),xs.length-2),u=n-j;
    return g+draw(xs,color)+pin(at(n,xs[j]*(1-u)+xs[j+1]*u),color);
 };
 // The two visible input arbors and the two output branches are fixed landmarks.
 const roots=[[42,92],[51,259]],cell=[210,177],initial=[280,177],tip=[468,177],endings=[[566,103],[566,247]];
 const beam=(a,b,p,c=T)=>pin([a[0]+p*(b[0]-a[0]),a[1]+p*(b[1]-a[1])],c);
 const wire=(a,b,c,w=6)=>seg(a,b,'#071e35',w+5)+seg(a,b,c,w);
 const tree=(a,b,j,c)=>{
   const y=j?1:-1,k=[119,177+y*47];
   return wire(a,k,c,5)+wire(k,b,c,8)+wire(k,[121,177+y*98],c,4)+wire(k,[50,177+y*15],c,4)+
    wire([121,177+y*78],[160,177+y*99],c,3)+disk(a,12,'#123e4e',c,3)+pin([121,177+y*98],c);
 };
 function neuron(input,active,p,glia=-1,branch=0){
   const col=j=>active===j?A:'#559bab';
   let g=roots.map((d,j)=>tree(d,cell,j,input===j?col(0):D)).join('')+
     wire(cell,initial,col(1),16)+wire(initial,tip,col(2),8)+
     endings.map((z,j)=>wire(tip,z,j===branch?col(3):D)+disk(z,14,'#275d67',j===branch?col(3):D,4)+
       repeat(3,k=>disk([600,z[1]-18+18*k],4,j===branch?V:D,'none'))).join('')+
     disk(cell,43,'#194c62',col(1),4)+disk([208,177],23,'#25365c',V,3)+disk([201,170],7,V,'none')+
     path('M255 162L291 177L255 192Z',col(1),3,'#255766')+
     repeat(3,j=>rect(294+57*j,160,48,34,14,glia===1?'#78528b':'#225472',glia===1?A:V,3));
   if(glia===0){
     const x=374,y=103;
     g+=repeat(7,j=>wire([x,y],[x+44*Math.cos(j*2*Math.PI/7),y+30*Math.sin(j*2*Math.PI/7)],V,4))+
       disk([x,y],19,'#714960',A,3)+disk([x,y],8,W,V);
   }
   const b=[119,input?224:130],points=[roots[input],b,cell,initial,tip,endings[branch]];
   const k=[0,2,3,4][active],n=k+p*(active===0?2:1),j=Math.min(Math.floor(n),4);
   return g+beam(points[j],points[j+1],n-j,W);
 }
 const neuronQ=i=>Q(i,'What does a traveling marker represent here?', 'A changing electrical signal along the cell','An entire neuron moving along an axon','A memory physically stored inside one dot','The diagram follows an event through a typical neuron. Its parts stay in place.');
 const gliaQ=i=>Q(i,'Why distinguish a glial role from a signal pathway?', 'Glia can support the environment or insulate axons without being the axon.','All supporting cells are unused neurons.','The insulating sheath is an extra output terminal.','Different glial types have different roles. Support and insulation affect signaling without replacing the neuron.');
 const partQ=i=>Q(i,'Why does a compartment label matter?', 'Different regions specialize in reception, integration or transmission.','Every region performs exactly the same role.','Signals always move in every direction equally.','This schematic shows common specializations of a multipolar neuron. Other cell types can differ.');
 const pathQ=i=>Q(i,'Why can an input arrive without a corresponding output spike?', 'Integration may leave the trigger region below threshold.','Every input must cause an output.','Every dendrite must send its own spike to an axon.','Receiving a graded change does not guarantee a spike. The combined signal matters.');

 const branches=['Upper','Lower'],regions=['Dendrite','Cell body','Axon','Terminal'];
 const arm=ctrl('Input branch',...branches);
 const steps=step('Region',...regions);
 const full=[[0,0],[1,0],[2,0],[3,0]];
 const routeNote='Follow one possible signal through a typical multipolar neuron. The two input trees are dendrites. The central body and initial axon region integrate signals. A spike travels along the axon to its branches. An illuminated terminal is the one being inspected. ';
 lesson(11,'A signal, not a traveler','Follow a marker through one idealized neuron and distinguish incoming branches from the long output path.',
  'A signal reaches a branching dendrite.|Follow it toward the cell body.|The long axon carries an impulse.|Where could this neuron signal another cell?',
  make('What moves through this diagram?', 'A signal','The cell body itself','A whole neighboring cell','The marker traces an event.'),
  make('Do two visible dendrites imply two neurons?', 'No, they share a cell body here.','Yes, count every tip separately.','Only if the branches are long.','An individual neuron can receive many inputs.'),
  [steps,arm],full,routeNote+'The moving dot tracks electrical change schematically. It is not a particle or a single molecule.',
  'Start at either dendrite. Visit the cell body, axon and terminal in order. Change the input branch and identify which structures both routes share.',
  (a,b,p)=>instrument(branches[b]+' input   ·   '+regions[a],neuron(b,a,p),['Receive','Integrate','Propagate','Signal onward'][a],
    [['Input',branches[b]],['Region',regions[a]],['Role',['Receive','Integrate','Propagate','Signal onward'][a]],['Cell bodies',1]]),
  [neuronQ(1)],(i,r)=>{
    const n=i+4,h=2+i%3;
    return work('A schematic contains '+n+' neurons. Each has its own cell body, '+h+' input trees and a single main axon.'+(r?' Each main axon has two terminal tips.':''),
      count(r?'Terminal tips across the diagram?':'Input trees across the diagram?',n*(r?2:h),r?'tips':'trees','Count the requested structures on each neuron.'),count('Distinct cell bodies?',n,'bodies','All branches on one neuron share its one body.'),neuronQ(i));
  });
 lesson(12,'Neighbors along the path','Distinguish a surrounding support cell from myelin made by glia and from a neuronal signaling branch.',
  'Look beside the long signaling fiber.|Glial cells can form insulating segments.|Follow a different input branch.|Which structure carries the signal onward?',
  make('Are all cells around an axon neurons?', 'No, several glial types also occur.','Yes, every cell is an axon.','Only the largest cells are glia.','Glia have diverse supporting functions.'),
  make('Is myelin a second axon?', 'No, it is a specialized insulating covering.','Yes, each segment is an independent axon.','Only between terminals.','The same neuronal axon continues beneath the sheath.'),
  [ctrl('Highlight','Support cell','Myelin','Axon'),arm],seq,
  'The star-shaped symbol represents an astrocyte, a glial cell involved in local chemical balance. Myelin segments represent insulation made by other glia. An oligodendrocyte can form several segments in the central nervous system. The count of segments does not tell us the number of glial cells.',
  'Compare the star-shaped neighbor, the highlighted insulating segments and the continuous axon. Trace a second input without counting the sheaths as separate axons.',
  (a,b,p)=>{
    const name=['Astrocyte','Myelin','Axon'][a],role=['Local support','Insulation','Signal conduction'][a];
    return instrument(name+'   ·   '+branches[b]+' input',neuron(b,a===2?2:0,p,a===2?-1:a),role,
      [['Input',branches[b]],['Focus',name],['Function illustrated',role],['Main axons',1],['Sheath segments',3]]);
  },[gliaQ(1)],(i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A diagram shows '+n+' distinct axons with '+h+' labeled sheath segments each.'+(r?' Two more axons appear without sheaths.':'')+' Individual myelin-forming cells are not mapped.',
      count('Insulating segments?',n*h,'segments','Count segments only on the sheathed axons.'),count('Distinct axons?',n+(r?2:0),'axons','A sheath segment does not create an additional axon.'),gliaQ(i));
  });
 lesson(13,'Compartments with different jobs','Connect a named region with its role and distinguish an axon branch from an incoming dendrite.',
  'The input trees collect graded changes.|Signals meet near the initial segment.|A spike propagates along the axon.|Inspect a terminal on either branch.',
  make('Does branching alone identify a dendrite?', 'No, an axon can also branch.','Yes, every branch is a dendrite.','Only below the cell body.','Trace how the branch connects to the cell.'),
  make('Where is a spike initiated in this example?', 'At the initial segment near the body','In the nucleus','At every dendritic tip','This model marks the trigger region near the start of the axon.'),
  [step('Inspect','Dendrite','Initial segment','Axon','Terminal'),ctrl('Terminal to follow',...branches)],full,
  routeNote+'The small wedge marks the idealized trigger zone. In this example one spike can travel to both terminals. A single route is highlighted at a time.',
  'Find the initial segment, follow the long fiber and compare its two output tips. Identify which part is shared before the axon branches.',
  (a,b,p)=>{
    const name=a===1?'Initial segment':regions[a];
    return instrument(name+'   ·   '+branches[b]+' terminal',neuron(0,a,p,-1,b),['Receive changes','Initiate a spike','Carry the spike','Contact a target'][a],
      [['Inspect',name],['Output branch',branches[b]],['Function',['Receive','Initiate','Carry','Contact'][a]],['Main axons',1]]);
  },
  [Q(1,'Which compartment does this schematic use as its spike trigger?', 'Initial segment','Myelin','Nucleus','The trigger is near the start of the axon.'),partQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('One idealized neuron initiates '+n+' spikes. Each travels down the same main axon to '+h+' terminal branches.'+(r?' One terminal has no visible record, so count only the other branches.':' All terminal records are visible.'),
      count('Visible terminal arrivals?',n*(h-Number(r)),'arrivals','Count one arrival per spike on each recorded branch.'),spikes('Original spike initiations?',n,'Several branch arrivals can follow a single initiation.'),partQ(i));
  });
 lesson(14,'From branch to output','Contrast an input that stays local with one followed by a spike, without turning every input into an output.',
  'Two inputs arrive on one neuron.|Their changes meet near the trigger region.|Did the combined signal reach threshold?|Look for evidence at the terminals.',
  make('Must an incoming signal create a spike?', 'No, it may remain below threshold.','Yes, every input becomes an output.','Only at the upper branch.','The trigger decision depends on the combined input.'),
  make('Could one spike reach two output branches?', 'Yes, in this idealized branching axon.','No, only one terminal can respond.','Only if the axon becomes two neurons.','Count initiation separately from terminal arrivals.'),
  [step('Stage','Receive','Integrate','Axon','Terminals'),ctrl('Input pair','2 + 3','2 + 1')],full,
  toy+'Two inputs add at the trigger zone. Five or more units produce one spike. A spike reaches both terminals in this diagram. Otherwise the graded signal remains local. No transmitter or downstream response is modeled.',
  'Follow the first input pair through all stages. Keep the terminal view selected and switch the input pair. Explain why the anatomical path alone cannot guarantee an arrival.',
  (a,b,p)=>{
    const n=b?3:5,blocked=a>1&&b;
    const g=neuron(0,blocked?1:a,blocked?1:p)+
      (a===0?beam(roots[1],cell,p,T):'')+(a===3&&!b?beam(tip,endings[1],p,W):'')+
      (blocked?mid(102,'Below threshold',P,23):'');
    return instrument(['Inputs','Sum','Axon','Terminals'][a]+'   ·   '+(b?'2 + 1':'2 + 3'),g,a<2?'Threshold 5':blocked?'No spike':a===2?'One spike':'Both terminals reached',
      [['Stage',a+1],['Inputs',b?'2 and 1':'2 and 3'],['Combined',n],['Spike at axon',a<2?'Pending':bool(!b)],['Terminal arrivals',a<3?'Pending':b?0:2]]);
  },[count('Inputs of two and three reach a threshold of five. One spike travels to both terminals. Total terminal arrivals?',2,'arrivals','One initiating event reaches both branches.'),pathQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('In '+(n+h)+' independent synthetic frames each input pair reaches the trigger zone. Exactly '+h+' pairs stay below threshold. Every other pair gives one spike, reaching '+(r?'three':'two')+' visible terminals.',
      spikes('Spikes initiated?',n,'Only pairs that reach threshold initiate a spike.'),count('Terminal arrivals?',n*(r?3:2),'arrivals','Each initiating spike visits all displayed branches.'),pathQ(i));
  });


 const forceQ=i=>Q(i,'Why can a charge gradient alone mislead?', 'Concentration and electrical effects can favor opposite directions.','Only the number of particles can matter.','The sign of a charge never matters.','A net electrochemical drive combines both influences. The units here are illustrative.');
 const gateQ=i=>Q(i,'What can prevent flow despite a nonzero drive?', 'The relevant pathway is impermeable.','A large drive always creates its own pathway.','Net drive alone guarantees movement.','A potential tendency is distinct from an available path. Conductance and permeability are related but not interchangeable quantities.');
 const restQ=i=>Q(i,'Can a steady voltage coexist with opposing currents?', 'Yes, their net effect can cancel.','No, every current must individually vanish.','Only if concentration is identical everywhere.','A steady voltage requires zero net charging under this passive model. The gradients are treated as fixed.');
 const directionQ=i=>Q(i,'Which comparison predicts a passive voltage change here?', 'Compare the current voltage with the weighted balance level.','Choose the pathway with the longest name.','Always move toward the most positive level.','Each pathway draws the voltage toward its own reversal level. Combine the signed contributions.');
 const toward=x=>x===0?'Balanced':x>0?'Inward':'Outward';
 const direction=x=>x===0?'Steady':x>0?'Rising':'Falling';
 const signed=x=>x>0?'+'+x:String(x);
 function membrane(force,p,open=true){
   let g=rect(31,65,309,230,16,K,D)+label(185,95,'Outside',B,22)+label(185,280,'Inside',B,22)+
     repeat(12,j=>{
       const x=56+23.5*j;
       return seg([x,157],[x,199],D,6)+disk([x,157],7,T,K,1)+disk([x,199],7,T,K,1);
     })+rect(151,132,72,95,14,'#2e3154',V,3)+
     (open?rect(173,131,28,98,6,K):seg([164,179],[210,179],P,10))+
     repeat(4,j=>disk([73+j*51+(j>=2?76:0),j%2?237:120],9,'#255974',B,2));
   if(open&&force){
     const up=force<0,y=up?110:242;
     g+=seg([187,up?242:110],[187,y],A,3)+path('M175 '+(y+(up?13:-13))+'L187 '+y+'L199 '+(y+(up?13:-13)),A,4)+
       pin([187,up?242-132*p:110+132*p],W);
   }
   return g;
 }
 lesson(21,'Two opposing drives','Combine the electrical and concentration influences on a fictional positive charge and track the sign convention.',
  'A membrane separates two regions.|Two influences can oppose each other.|Reverse the electrical contribution alone.|Which way does the net tendency point?',
  make('Does electrical attraction always reinforce diffusion?', 'No, the two contributions can oppose.','Yes, they always reinforce.','Only when there is no charge.','Concentration and voltage differences have separate roles.'),
  make('What does a zero net drive mean?', 'No preferred direction in this model.','Every individual particle stops moving.','The membrane ceases to exist.','Balanced tendencies do not imply microscopic stillness.'),
  [ctrl('Chemical drive','+1','+3','+5'),ctrl('Electrical drive','−3','+3')],seq,
  toy+'For a positive carrier on an open path, inward counts positive. The displayed numbers are already expressed as comparable signed contributions to a driving tendency. Add the two. No concentrations or physical currents are inferred. The dot indicates direction only.',
  'Find opposing contributions that cancel. Reverse the electrical contribution and compare the net direction at a fixed chemical drive.',
  (a,b,p)=>{
    const c=1+2*a,e=b?3:-3,d=c+e;
    return instrument('Chemical '+signed(c)+'   ·   electrical '+signed(e),membrane(d,p)+status('Net drive',signed(d),'Direction',toward(d),p),'Inward counts positive',
      [['Chemical',c],['Electrical',e],['Total drive',d],['Direction',toward(d)]]);
  },
  [units('An inward tendency of +2 combines with −5. Signed net drive?',-3,'Add the two signed contributions.'),forceQ(1)],
  (i,r)=>{
    const n=i+6,h=i%3+2;
    return work('In arbitrary units, inward is positive. Chemical drive is '+n+' and electrical drive is '+(r?-n-h:-h)+'. Their contributions add.',
      units('Net signed tendency?',r?-h:n-h,'The larger opposing contribution determines the sign.'),units('Magnitude of the chemical contribution?',n,'This component is independent of the electrical term.'),forceQ(i));
  });
 lesson(22,'A path for charge','Distinguish an available channel from the drive across it and read a proportional response index.',
  'A tendency exists across the boundary.|A pathway becomes available for charge.|The gradient now points outward.|Can more open paths reverse its direction?',
  make('Is a driving tendency the same as a flow?', 'No, the path must also be available.','Yes, all charge crosses freely.','Only at zero drive.','A closed path contributes no flow here.'),
  make('Can doubling a positive conductance reverse the sign?', 'No, the signed drive determines it.','Yes, more access flips the direction.','Only for small numbers.','A positive multiplier scales the signed tendency.'),
  [ctrl('Path weight','0','1','2'),ctrl('Signed drive','+3','−3')],seq,
  toy+'An impermeable pathway has weight zero. Open paths are illustrated by a positive effective conductance weight. The response index equals weight times signed drive, with inward positive. This is an analogy for passive flow, not a physical conversion from permeability.',
  'Compare a closed path with an open one. Reverse the drive at fixed weight. Increase the weight and check whether the sign changes.',
  (a,b,p)=>{
    const d=b?-3:3,n=a*d;
    return instrument('Weight '+a+'   ·   drive '+signed(d),membrane(n,p,a>0)+status('Response',signed(n),'Net flow',a?toward(n):'Blocked',p),a?'Path open':'Path closed',
      [['Weight',a],['Drive',d],['Index',n],['Net flow',a?toward(n):'Blocked']]);
  },
  [units('A pathway has weight zero and drive −8. What is its response index?',0,'Zero weight suppresses the response.'),gateQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('Use response = path weight × signed drive. The weight is '+h+' and the drive is '+(r?-n:n)+'. A second path with the same drive has zero weight.',
      units('First response index?',h*(r?-n:n),'Multiply by the signed drive.'),units('Second response index?',0,'An unavailable path contributes nothing.'),gateQ(i));
  });

 function scaleBar(ref,v,p){
   const x=z=>316+28*z;
   return seg([64,202],[568,202],B,4)+repeat(9,j=>seg([x(2*j-8),193],[x(2*j-8),211],B,3)+label(x(2*j-8),241,2*j-8,B,19))+
     seg([x(ref),123],[x(ref),193],T,4,'6 6')+path('M'+(x(ref)-10)+' 138l10 15l10 -15Z',T,2,T)+
     pin([x(v+(ref-v)*p),202],A)+mid(95,'Balance '+signed(ref)+'   ·   start '+signed(v),W,25);
 }
 const balanceNote=toy+'Two passive paths have reversal levels low and high. Each contributes its positive conductance weight times (level − voltage). The steady voltage is the sum of weighted levels divided by the sum of weights. Levels stay fixed. The moving dot shows only the trend, without an elapsed-time scale. ';
 lesson(23,'A passive resting level','Infer a passive resting level as a weighted balance and explain why a steady value can coexist with currents.',
  'Two pathways pull toward different levels.|Shift the weight toward the lower level.|Now move the upper balance point.|Where do the opposing effects cancel?',
  make('Must the balance be halfway between both levels?', 'Only for equal weights or equal levels.','Yes, every balance is an ordinary mean.','No, it is always the lower level.','Greater conductance gives one reversal level more influence.'),
  make('What does a steady voltage require in this model?', 'Zero net charging effect','Identical amounts of all charges everywhere','All pathways closed','Opposing influences may cancel.'),
  [ctrl('Low weight','1','2','3'),ctrl('High level','+6','0')],seq,
  balanceNote+'The low level is −6. The high weight is one. The starting value is zero.',
  'Compare equal weights with extra weight on the low path. Change the high level to zero. Check that the balance lies between the two levels.',
  (a,b,p)=>{
    const low=a+1,high=b?0:6,v=(-6*low+high)/(low+1);
    return instrument('Low weight '+low+'   ·   high '+signed(high),scaleBar(v,0,p),'Weighted balance '+signed(v),
      [['Low weight',low],['High level',high],['Balance',v],['Low contribution',low*(-6-v)],['High contribution',high-v]]);
  },
  [units('The levels are −6 and +6. Low weight is two, high weight one. Weighted balance?',-2,'The weighted sum is minus six over three weight units.'),restQ(1)],
  (i,r)=>{
    const n=i+4,k=r?3:2;
    return work('An idealized passive balance uses levels '+(-n*k)+' and '+(n*k)+'. Low weight is '+(k-1)+' and high weight is one. Use the weighted mean.',
      units('Balance?',r?-n:0,'Divide the signed weighted sum by the combined weight.'),units('Distance from the low level to that balance?',2*n,'Subtract the lower level from the balance.'),restQ(i));
  });

 lesson(24,'Which direction next?','Use opposing weighted drives to predict the sign of voltage change without confusing direction and final position.',
  'Mark the initial voltage on this axis.|Move the starting point to balance.|A different weighting changes the destination.|Which direction would the voltage move?',
  make('Can a negative starting value rise?', 'Yes, when the balance is above it.','No, negative values always fall.','Only if all levels are positive.','Compare positions rather than signs alone.'),
  make('Does a zero net contribution require equal path weights?', 'No, unequal weights can balance different drives.','Yes, all pathways must be identical.','Only at a positive voltage.','Weighted drives cancel at the steady value.'),
  [ctrl('Start','−6','0','+6'),ctrl('Low weight','1','3')],seq,
  balanceNote+'Levels are −8 and +8. The high path has weight one. Positive net contribution raises voltage.',
  'Find the equal-weight balance. Increase the low weight without moving the starting point. Compare the signed contributions and the direction of motion.',
  (a,b,p)=>{
    const v=6*(a-1),k=b?3:1,lo=k*(-8-v),hi=8-v,net=lo+hi,ref=(8-k*8)/(1+k);
    return instrument('Low weight '+k+'   ·   high weight 1',scaleBar(ref,v,p),direction(net)+'   ·   net '+signed(net),
      [['Start',v],['Low weight',k],['Low drive',lo],['High drive',hi],['Net',net],['Direction',direction(net)],['Balance',ref]]);
  },
  [Q(1,'At voltage zero, the weighted contributions are −24 and +8. Which direction follows?', 'Falling','Rising','Steady','The negative contribution dominates.'),directionQ(1)],
  (i,r)=>{
    const n=i+6,h=i%3+2;
    return work('For an abstract voltage, positive net input raises it. The two already weighted contributions are '+(-n)+' and '+(r?n-h:n+h)+'.',
      units('Signed net effect?',r?-h:h,'Add both signed values.'),units('Magnitude of the downward contribution?',n,'Read the absolute value of the negative term.'),
      Q(i,'Initial direction?',r?'Falling':'Rising',r?'Rising':'Falling','Steady','Use the sign of the total contribution.'),directionQ(i));
  });

 const thresholdQ=i=>Q(i,'Why can two different inputs produce the same spike here?', 'Threshold selects an event with a fixed shape.','A stronger input must give a taller spike.','All inputs are identical before threshold.','Subthreshold deflections can differ. In this approximation a triggered spike has one standard shape.');
 const shapeQ=i=>Q(i,'How is peak amplitude measured here?', 'Peak value minus the stated baseline','Peak time minus arrival time','Number of spikes per window','Amplitude measures vertical displacement. Width and frequency use time information instead.');
 const recoveryQ=i=>Q(i,'Why can a qualified event fail just after a spike?', 'A temporary unavailable period blocks another event.','Every later input has a smaller recorded height.','The first event permanently disables the model.','This toy rule illustrates absolute refractoriness. Real recovery also includes a relative phase and varies between cells.');
 const rateQ=i=>Q(i,'If the same peak repeats more often, what changed?', 'Event rate changed while peak height stayed fixed.','Amplitude must have increased.','A timing change proves why it happened.','Separate the vertical scale from the count per observation interval.');
 const wave=(base=0)=>[0,0,2,5,10,4,-2,-1,0,0].map(v=>v+base);
 function raster(times,n,p,title,other=[]){
   const px=t=>60+t*520/n;
   const row=(y,xs,c)=>seg([60,y],[580,y],D,3)+xs.map(t=>seg([px(t),y-31],[px(t),y+19],c,6)).join('');
   return mid(93,title,B,21)+row(other.length?153:183,times,T)+(other.length?row(225,other,A):'')+
     seg([px(n*p),112],[px(n*p),248],W,2,'6 7')+label(60,281,0,B,19)+label(580,281,n,B,19)+mid(281,'Tick',B,20);
 }
 lesson(31,'A crossing, then a spike','Read graded and all-or-none responses in a simplified voltage trace with a selectable threshold.',
  'A small deflection appears and fades.|Another trace reaches the trigger level.|Now compare a higher trigger level.|Which traces contain a full spike?',
  make('Can a small input cause a change without a spike?', 'Yes, a graded deflection can stay below threshold.','No, every change is a spike.','Only the largest input can be graded.','A change can remain below the trigger boundary.'),
  make('Does equality count as reaching the threshold here?', 'Yes, equality qualifies in this model.','No, every case requires strictly more.','Only when there are two spikes.','The toy threshold includes equality.'),
  [ctrl('Input level','3','5','7'),ctrl('Threshold','5','7')],seq,
  toy+'Each independent frame compares its input level with a threshold. At or above the threshold draw one fixed spike with peak ten. Otherwise show a smaller graded change. The dashed line marks threshold. These are illustrative shapes, not biophysical waveforms.',
  'Check the same input against two thresholds. Find two qualifying inputs that give the same spike peak.',
  (a,b,p)=>{
    const n=3+2*a,t=b?7:5,ok=n>=t,xs=ok?wave():[0,0,1,2,n,2,1,0,0,0];
    return instrument('Input '+n+'   ·   threshold '+t,trace(xs,p,-2,10,'Membrane signal',T,xs.map(()=>t)),ok?'Spike   ·   peak 10':'Graded response',
      [['Input',n],['Threshold',t],['Signal',list(xs)],['Spike',bool(ok)],['Peak',Math.max(...xs)]]);
  },[thresholdQ(1)],(i,r)=>{
    const n=i+5,h=i%3+2;
    return work('Across independent frames, '+n+' inputs are above threshold, '+h+' equal it and three fall below. '+(r?'Use an alternate strict rule requiring more than threshold.':'The trigger includes equality.'),
      spikes('One spike per qualifying frame. Total?',n+(r?0:h),'Include equality only when the specified trigger permits it.'),thresholdQ(i));
  });
 lesson(32,'A profile in time','Locate rising, falling and undershoot phases and distinguish absolute peak from amplitude above baseline.',
  'The trace climbs from its baseline.|Find the falling side next.|Shift the whole trace upward.|Does the undershoot still lie below baseline?',
  make('Can the absolute peak change while amplitude stays fixed?', 'Yes, if the whole baseline shifts.','No, amplitude equals the absolute peak.','Only if the trace has no time axis.','Compare relative vertical differences.'),
  make('Which part is an undershoot?', 'A temporary dip below baseline after a peak','The time of the peak','A longer interval between spikes','A brief undershoot may follow repolarization.'),
  [ctrl('Inspect','Rise','Fall','Undershoot'),ctrl('Baseline','−3','0')],seq,
  toy+'A template illustrates a rising phase, falling phase and temporary undershoot. Marked ticks are three, five and six. Read amplitude relative to the initial baseline, shown by a dashed line. The shape is schematic. Raising the baseline here only moves the drawing. In a real axon, a different resting voltage also changes the height of the spike.',
  'Compare both sides of the peak. Raise the baseline and identify which values change. Measure peak height and the size of the temporary dip.',
  (a,b,p)=>{
    const v=b?0:-3,xs=wave(v),name=['Rise','Fall','Undershoot'][a],t=[3,5,6][a];
    const g=trace(xs,p,-5,10,name+'   ·   tick '+t,T,xs.map(()=>v))+disk([65+511*t/9,254-146*(xs[t]+5)/15],12,'none',A,3);
    return instrument('Baseline '+signed(v),g,'Peak '+Math.max(...xs)+'   ·   amplitude 10',
      [['Phase',name],['Baseline',v],['Signal',list(xs)],['Tick',t],['At tick',xs[t]],['Amplitude',Math.max(...xs)-v]]);
  },
  [units('A trace starts at −3 and peaks at +7. Amplitude above baseline?',10,'Seven minus negative three equals ten.'),shapeQ(1)],
  (i,r)=>{
    const n=i+6,h=i%3+2;
    return work('A synthetic trace has baseline '+(-h)+' and peak '+n+'.'+(r?' Its lowest later value is '+(-2*h)+'.':''),
      units('Peak amplitude?',n+h,'Measure upward from the baseline.'),...(r?[units('Undershoot magnitude?',h,'Subtract the minimum from the baseline.')]:[]),shapeQ(i));
  });
 lesson(33,'The unavailable interval','Read an absolute refractory interval from the time of an initial event and check the first eligible tick.',
  'The first event starts a pause.|A second candidate arrives during recovery.|The shaded interval can change length.|When can another event appear?',
  make('Can a second qualifying input arrive too soon?', 'Yes, an unavailable interval can suppress it.','No, the first event has no consequence.','Only when the first peak is smaller.','An absolute refractory interval limits how closely spikes follow each other.'),
  make('Does this model predict gradual recovery?', 'No, it uses one sharp eligibility boundary.','Yes, it models every channel.','Only after the second spike.','The biological relative recovery phase is omitted.'),
  [ctrl('Second tick','3','5','7'),ctrl('Unavailable ticks','2','4')],[[0,1],[1,1],[1,0],[2,0]],
  toy+'The first spike occurs at tick two. If two ticks are unavailable, ticks three and four are blocked and five is eligible. If four ticks are unavailable, ticks three through six are blocked. The upper row marks candidates and the lower row marks spikes.',
  'Locate a blocked candidate. Compare the same tick under both pauses. Move to a later eligible tick and compare candidate and event rows.',
  (a,b,p)=>{
    const t=[3,5,7][a],k=b?4:2,xs=t>2+k?[2,t]:[2];
    const g=rect(60+2.5*52,110,52*k,141,7,'#453147')+raster([2,t],10,p,'Candidates above   ·   spikes below',xs);
    return instrument('Unavailable for '+k+' ticks',g,'First eligible tick '+(3+k),
      [['Second candidate',t],['Blocked ticks',k],['First eligible',3+k],['Event ticks',list(xs)]]);
  },
  [ticks('An event occurs at tick four. The next two ticks are blocked. How many ticks after the event is the first eligible tick?',3,'Five and six are blocked. Seven is three ticks after four.'),recoveryQ(1)],
  (i,r)=>{
    const n=3*i+6,h=i%3+2;
    return work('A spike occurs at tick '+n+'. The next '+h+' whole ticks are unavailable. A candidate follows at tick '+(n+h+Number(r))+'.',
      count('First eligible tick?',n+h+1,'tick number','The first tick after the blocked range is eligible.'),
      Q(i,'Is the candidate eligible?',r?'Yes':'No',r?'No':'Yes','Not specified','Compare its tick with the first available tick.'),recoveryQ(i));
  });
 lesson(34,'More spikes or taller spikes?','Compare equal observation windows and use input pulses to separate event rate from spike amplitude.',
  'Count peaks across one fixed window.|A larger input changes the trace.|Compare the same inputs for longer.|Did individual spikes grow taller?',
  make('How should rates be compared across unequal intervals?', 'Divide each event count by its own duration.','Compare counts alone.','Compare only the first peak.','Longer windows can contain more events at the same rate.'),
  make('Does a larger count prove taller peaks?', 'No, inspect the vertical scale independently.','Yes, counts determine height.','Only for a short window.','Frequency and height are separate measurements.'),
  [step('Pulse level','1','2','3'),ctrl('Window','12 ticks','24 ticks')],seq,
  toy+'At each tick add the selected input to an accumulator initially zero. Reaching six marks one event and resets the accumulator to zero. The trace shows fixed output pulses of height eight above zero, without the accumulator or a recovery period. Compare rate per twelve ticks.',
  'Double the input in a fixed window. Double the duration without changing input. Then increase input again and compare count, rate and peak.',
  (a,b,p)=>{
    const n=b?24:12,k=a+1,xs=[0],events=[];
    let v=0;
    for(let t=1;t<=n;t++){v+=k;if(v>=6){events.push(t);v=0;xs.push(8);}else xs.push(0);}
    return instrument('Pulse level '+k+'   ·   '+n+' ticks',trace(xs,p,0,8,'Output events'),events.length+' events   ·   peak 8',
      [['Pulse',k],['Window',n],['Event ticks',list(events)],['Count',events.length],['Rate per 12 ticks',events.length*12/n],['Peak',8]]);
  },
  [spikes('An accumulator starts at zero, gains two per tick and resets whenever it reaches six. Events over twelve ticks?',4,'Every third tick reaches six.'),rateQ(1),shapeQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('An abstract trace contains '+(n*(r?3:2))+' equal pulses over '+(r?'three':'two')+' equal windows combined. Baseline zero, peak '+h+'.',
      count('Mean events per window?',n,'events per window','Divide the total by the number of equal windows.'),units('Amplitude of one event?',h,'Read the height above baseline.'),rateQ(i));
  });

 const excitationQ=i=>Q(i,'What makes an input excitatory in this model?', 'It moves the state closer to triggering a spike.','It guarantees a spike by itself.','It always increases spike height.','An excitatory input can increase the chance of firing while remaining subthreshold.');
 const inhibitQ=i=>Q(i,'What is common to the two inhibitory effects here?', 'Both reduce the chance of reaching threshold.','Both require a large downward voltage shift.','Both make every spike shorter.','Inhibition can reduce the influence of another input without a large resting-voltage change. The two toy rules are illustrative.');
 const timeQ=i=>Q(i,'Why can two identical pulses give different peaks at different gaps?', 'More of the first response remains at shorter gaps.','The later pulse changes its own size.','Later events change earlier measurements.','When graded responses decay, timing affects overlap.');
 const pulseQ=i=>Q(i,'What evidence matters beyond the sum of all pulse sizes?', 'Arrival times and the response left from earlier pulses','Only the number of pulse labels','Only the final pulse regardless of history','A leaky accumulator can reach threshold for a close pair but stay below it for the same pair spread apart.');
 const pairedNote=toy+'The first pulse arrives at tick one. Before each later tick the remaining signal halves. Then add any pulse arriving at that tick. The dashed line marks threshold. The model shows the graded sum before any reset, not a regenerated spike. ';
 function graded(pulses,n=6){
   const xs=[0];
   for(let j=1;j<=n;j++)xs.push(xs[j-1]/2+(pulses[j]||0));
   return xs;
 }
 const crossing=(xs,t)=>xs.findIndex(v=>v>=t);
 const thresholdLine=(xs,p,level,cap=10)=>trace(xs,p,0,cap,'Graded sum   ·   threshold '+level,T,xs.map(()=>level));
 lesson(41,'An excitatory nudge','Compare graded responses from separate input branches and distinguish excitation from guaranteed firing.',
  'One branch contributes a small change.|Another input adds at the same moment.|The two changes meet at a threshold.|Does either branch suffice by itself?',
  make('Must both inputs act at the same site?', 'No, different branches can contribute.','Yes, cells have only one input.','Only if each input reaches threshold alone.','This model combines simultaneous contributions from two branches.'),
  make('Can an excitatory change be subthreshold?', 'Yes, it can move closer without crossing.','No, all excitatory changes initiate spikes.','Only after a spike.','Direction and sufficiency are different.'),
  [ctrl('First branch','1','3','5'),ctrl('Second branch','0','3')],seq,
  toy+'Two simultaneous positive inputs add at tick one. The threshold is six. Their remaining effect halves each tick. The plot shows the graded input to the trigger, without a spike waveform.',
  'Observe each contribution separately using the rows. Turn on the second branch at a first input of three. Explain how two subthreshold inputs can reach threshold.',
  (a,b,p)=>{
    const u=2*a+1,v=b*3,xs=graded({1:u+v});
    return instrument('Branch inputs '+u+' and '+v,thresholdLine(xs,p,6),u+v>=6?'Threshold reached':'Below threshold',
      [['First',u],['Second',v],['Peak sum',u+v],['Reached',bool(crossing(xs,6)>=0)],['Trace',list(xs.map(round))]]);
  },[units('Two simultaneous inputs of two and three add from zero. What peak reaches the trigger?',5,'The contributions add before decay.'),excitationQ(1)],
  (i,r)=>{
    const n=i+6,h=i%3+2;
    return work('Two simultaneous graded inputs are '+n+' and '+h+'. The threshold is '+(n+h+Number(r))+'. Equality qualifies.',
      units('Combined peak?',n+h,'Add simultaneous contributions.'),Q(i,'Does this peak qualify?',r?'No':'Yes',r?'Yes':'No','Unknown','Compare the peak with the stated threshold.'),excitationQ(i));
  });
 lesson(42,'Two ways to reduce a response','Contrast subtractive and attenuating toy effects while holding the excitatory input constant.',
  'An excitatory change approaches the boundary.|A subtractive effect reduces that change.|Compare a larger incoming pulse.|What if the response is scaled down?',
  make('Must inhibition make the resting value negative?', 'No, it may weaken an incoming response.','Yes, all inhibition forces a negative reading.','Only at high rates.','Some inhibitory conductances reduce excitatory effects with little shift at rest.'),
  make('Is subtracting two identical to halving every input?', 'No, agreement depends on the starting value.','Yes, for every positive number.','Only for all even inputs.','Compare the effects on more than one input size.'),
  [ctrl('Rule','None','Subtract 2','Halve'),ctrl('Incoming','6','8')],seq,
  toy+'Start from zero. Compare the incoming peak with its value after a subtraction or attenuation. Halving illustrates reduced responsiveness, without modeling specific channels. The threshold is six. The same decay follows either peak.',
  'Compare an unchanged signal with a subtraction. At an input of eight, contrast the two inhibitory rules and check which trace reaches threshold.',
  (a,b,p)=>{
    const u=b?8:6,v=[u,u-2,u/2][a],xs=graded({1:v});
    return instrument(['Unchanged','Subtract two','Halve response'][a]+'   ·   input '+u,thresholdLine(xs,p,6),v>=6?'Threshold reached':'Below threshold',
      [['Input',u],['Rule',['None','Subtract 2','Halve'][a]],['Peak',v],['Reached',bool(v>=6)],['Trace',list(xs.map(round))]]);
  },
  [units('The attenuation rule halves a peak of eight. New peak?',4,'Scaling by one half leaves four.'),inhibitQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('An incoming response is '+(2*n)+' units. Compare a subtraction of '+h+' with a separate rule that halves the incoming response.'+(r?' Apply the subtraction after halving for a third comparison.':''),
      units('Peak after halving alone?',n,'Divide the original response by two.'),units(r?'Peak after halving then subtracting?':'Peak after subtraction alone?',n*(r?1:2)-h,'Subtract the fixed amount from the requested starting level.'),inhibitQ(i));
  });
 lesson(43,'A fading first pulse','Measure how much of an earlier response remains when the next contribution arrives.',
  'The first change fades over time.|Delay the next pulse another tick.|A larger second pulse arrives.|How much remains from the first?',
  make('Is the first response gone after one tick?', 'No, half remains under this rule.','Yes, always zero.','Only when the second pulse is larger.','The toy state decays gradually.'),
  make('Does a longer gap preserve more of the initial response?', 'No, more decay occurs.','Yes, time amplifies the first response.','Only if both pulses match.','Each additional gap tick halves what remains.'),
  [step('Gap','1','2','3'),ctrl('Second pulse','2','5')],seq,
  pairedNote+'The first pulse is eight units. The threshold is nine. Inspect the value at the second tick of interest, which can be below the earlier peak.',
  'Lengthen the gap and track the surviving contribution. Compare the second value with the highest value over the whole recording.',
  (a,b,p)=>{
    const gap=a+1,v=b?5:2,xs=graded({1:8,[gap+1]:v}),rest=8/2**gap;
    return instrument('Gap '+gap+'   ·   later input '+v,thresholdLine(xs,p,9),'Residual '+rest+'   ·   combined '+(rest+v),
      [['Gap',gap],['Second pulse',v],['Remaining',rest],['Combined',xs[gap+1]],['Peak',Math.max(...xs)],['Trace',list(xs.map(round))]]);
  },
  [units('An eight-unit effect halves for two ticks. How much remains before the second pulse?',2,'Eight becomes four and then two.'),timeQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('An initial effect of '+(n*(r?8:4))+' halves for '+(r?'three':'two')+' ticks. A new pulse of '+h+' arrives immediately after those halvings.',
      units('Remaining effect before the new pulse?',n,'Apply one halving per tick.'),units('New combined value?',n+h,'Add the later contribution to the remaining effect.'),timeQ(i));
  });
 lesson(44,'Which pair reaches the line?','Reconstruct a two-pulse trace and justify a crossing using decay, arrival order and inhibition.',
  'Two equal pulses arrive close together.|Leave a longer gap between them.|An opposing change accompanies the second.|Which sequence crosses the dotted line?',
  make('Can equal total input give different maximum responses?', 'Yes, timing changes the overlap.','No, time has no role.','Only if the trigger moves.','The same total can be distributed differently in time.'),
  make('Should an opposing contribution count before the comparison?', 'Yes, combine simultaneous effects first.','No, add it after triggering.','Only at the first tick.','The crossing rule uses the net input at that tick.'),
  [step('Gap','1','2','3'),ctrl('Opposition','0','1')],[[0,0],[1,0],[1,1],[0,1]],
  pairedNote+'Each positive pulse is four. At the second tick of interest subtract the indicated opposition after adding the positive input. Equality at six counts. Count only the first crossing.',
  'Contrast the close and delayed pairs. Keep the close pair and introduce opposition. Find the one case that reaches the marked line.',
  (a,b,p)=>{
    const xs=graded({1:4,[a+2]:4-b}),t=crossing(xs,6);
    return instrument('Gap '+(a+1)+'   ·   opposition '+b,thresholdLine(xs,p,6),t<0?'No crossing':'First crossing at tick '+t,
      [['Gap',a+1],['Opposition',b],['Combined at second',xs[a+2]],['Peak',Math.max(...xs)],['First crossing',t<0?'None':t],['Trace',list(xs.map(round))]]);
  },
  [Q(1,'Two pulses of four, threshold six. Halve the first once before the second. No opposition. Is there a crossing?', 'Yes, at the second pulse.','Yes, at the first pulse.','No, both stay below.','The first pulse leaves two and the second brings the total to six.'),pulseQ(1)],
  (i,r)=>{
    const n=i+3,h=2+i%3;
    return work('A first pulse of '+(4*n)+' decays by half each tick. The second adds '+(4*n)+' after '+(r?'two ticks':'one tick')+'. Subtract '+h+' immediately at that arrival. Threshold is '+(5*n)+'. Equality counts.',
      units('Combined value at the second arrival?',(r?5:6)*n-h,'Add the decayed response and second input before subtracting the opposing term.'),
      Q(i,'Does either pulse reach threshold?',r||n<h?'No':'Yes',r||n<h?'Yes':'No','Only the first','Compare each peak with the line. A near miss stays below it.'),pulseQ(i));
  });

 const adaptQ=i=>Q(i,'What does a declining response to a constant input suggest here?', 'A history-dependent response, without identifying its cause','Proof of one specific molecular change','An increase in individual spike height','The same pattern could arise from several mechanisms. A short trace alone cannot identify one.');
 const historyQ=i=>Q(i,'Why can identical current inputs produce different responses?', 'A state variable can retain previous activity.','Current input uniquely determines every response.','The larger response proves a larger current input.','A model with memory uses both the present input and the prior state.');
 const scaleQ=i=>Q(i,'What distinguishes fast and slow decay when starting levels match?', 'How much remains after the same elapsed interval','The color of the plotted lines','Different labels prove different mechanisms','Compare the remaining fractions at matched times. A short window may conceal a slower process.');
 const evidenceQ=i=>Q(i,'What does the closer time course establish?', 'It fits the sampled trace better under the stated score.','It proves that the underlying mechanism is unique.','It must predict every future observation.','Other models can also fit limited data. Compare new predictions and consider uncertainty before attributing cause.');
 lesson(51,'An early burst fades','Compare successive counts under a constant input and separate a declining response from a falling input.',
  'The input stays at one level.|The later response becomes smaller.|Compare another steady input level.|What does this decline actually establish?',
  make('Must a falling response mean the input declined?', 'No, a model may adapt over time.','Yes, response always copies input.','Only when the last count is zero.','Read the input and response separately.'),
  make('Can a short declining trace identify a particular cause?', 'No, multiple mechanisms can fit.','Yes, every decline means the same mechanism.','Only when the first value is large.','A descriptive trend and its cause are different claims.'),
  [ctrl('Decline per bin','0','1','2'),ctrl('Steady input','8','10')],seq,
  toy+'Four equal bins share one fixed input level. An illustrative response starts at that level and loses a fixed number of events each successive bin. The dashed line marks the constant input index. This short teaching trace cannot establish a biological mechanism.',
  'Keep the input fixed. Compare first and last bin counts with and without a decline. Change the input level and examine whether the drop changes.',
  (a,b,p)=>{
    const n=b?10:8,xs=range(4,j=>n-a*j);
    return instrument('Steady input '+n+'   ·   decline '+a,trace(xs,p,0,10,'Event count by bin',T,xs.map(()=>n)),'First '+n+'   ·   last '+xs[3],
      [['Input',n],['Decline',a],['Counts',list(xs)],['Drop',n-xs[3]]]);
  },
  [spikes('First and last equal bins contain nine and five events. Drop in count?',4,'Subtract the late count from the early count.'),adaptQ(1)],
  (i,r)=>{
    const n=i+18,h=i%3+2;
    return work('Under steady input a first bin has '+n+' spikes. Each later bin loses '+h+' spikes relative to the preceding one. Compare the first with the '+(r?'fourth':'third')+' bin.',
      spikes('Final count in that comparison?',n-(r?3:2)*h,'Count the transitions between bins.'),spikes('Decline from the first bin?',(r?3:2)*h,'Measure the change, not the number of bins.'),adaptQ(i));
  });
 lesson(52,'A memory of recent activity','Read an abstract state variable that carries a decaying effect of activity into a later response.',
  'The current input stays the same.|Earlier activity leaves a trace.|Some of that history now fades.|What does the present response depend on?',
  make('Can the model retain a previous state?', 'Yes, its history term persists between ticks.','No, only the last input exists.','Only after a measurement error.','The state is a defined part of this toy model.'),
  make('Does a changing history term prove long-term learning?', 'No, short recovery and lasting change differ.','Yes, all history is permanent.','Only when symbols are repeated.','A transient history effect alone cannot establish lasting plasticity.'),
  [ctrl('Prior state','0','4','8'),ctrl('Delay','0 ticks','2 ticks')],seq,
  toy+'The prior state halves each tick. A fixed input of ten gives response = ten minus the remaining state. This abstract response history is transient. It does not specify a cellular cause.',
  'Compare different prior states at the same delay. Add two ticks of recovery. Distinguish the response from the history term.',
  (a,b,p)=>{
    const history=4*a,delay=b*2,v=history/2**delay;
    const g=field(136,135,'Earlier state',history,T,193)+field(503,135,'Remaining',v,A,193)+
      seg([233,135],[406,135],D,4)+beam([233,135],[406,135],p)+field(320,240,'Response',10-v,V);
    return instrument('Input 10   ·   delay '+delay,g,'Response = 10 − '+v,
      [['Prior state',history],['Delay',delay],['Remaining',v],['Response',10-v]]);
  },
  [units('A state starts at eight and halves twice. Response is ten minus remaining state. What is the response?',8,'The remaining state is two.'),historyQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A history term starts at '+(n*(r?4:2))+' and halves '+(r?'twice':'once')+'. Subtract the remaining term from an input of '+(n+h)+'.',
      units('Remaining state?',n,'Apply one factor of one half per elapsed tick.'),units('Response?',h,'Subtract what remains from the stated input.'),historyQ(i));
  });
 lesson(53,'How long does a change last?','Read matched-time samples from two abstract effects with different half-lives.',
  'Both effects begin at the same level.|Advance to a shared observation time.|Try a longer lasting second effect.|How much of each effect remains?',
  make('Can two effects begin at the same size and decay differently?', 'Yes, the time scales can differ.','No, starting value sets the entire future.','Only if one changes sign.','Initial size and half-life are independent here.'),
  make('Which effect retains more after one common interval?', 'The one with the longer half-life.','The one with the shorter half-life.','Both must match forever.','The longer half-life means a smaller fractional loss over equal time.'),
  [step('Read tick','0','2','4'),ctrl('Second half-life','2 ticks','4 ticks')],seq,
  toy+'Both effects start at sixteen. The solid trace halves every tick. The dashed trace halves every two or four ticks. At time t and half-life h, the remaining value is 16 × 2 raised to −t/h. Values are shown to three decimal places when needed.',
  'Read both traces at tick two and compare them at tick four. Switch the second half-life. Explain why the starting points alone are insufficient.',
  (a,b,p)=>{
    const t=2*a,h=b?4:2,xs=range(5,j=>16*2**-j),ys=range(5,j=>16*2**(-j/h));
    const g=trace(xs,p,0,16,'Solid 1   ·   dashed '+h,T,ys)+seg([65+511*t/4,110],[65+511*t/4,254],V,2,'4 5');
    return instrument('Compare at tick '+t,g,'Fast '+round(xs[t])+'   ·   slow '+round(ys[t]),
      [['Read tick',t],['Slow half-life',h],['Fast trace',list(xs)],['Slow trace',list(ys.map(round))],['Fast value',xs[t]],['Slow value',round(ys[t])]]);
  },
  [units('A value starts at sixteen and halves every two ticks. What remains at tick four?',4,'Two half-lives have passed.'),scaleQ(1)],
  (i,r)=>{
    const n=i+3;
    return work('An effect starts at '+(16*n)+'. The fast version halves every tick and the slow one every two ticks. Compare both at tick '+(r?'four.':'two.'),
      units('Fast remaining value?',n*(r?1:4),'Halve once per tick.'),units('Slow remaining value?',n*(r?4:8),'Halve once every two ticks.'),scaleQ(i));
  });
 const courses=[[16,8,4,2],[16,12,8,4]],measurements=[[16,9,4,2],[16,12,7,5],[16,10,6,3]];
 const deviation=(x,y)=>sum(x.map((v,j)=>Math.abs(v-y[j])));
 lesson(54,'Two explanations for one decline','Compare fixed candidate time courses with new observations using total absolute error.',
  'One observation follows a quick decline.|Another trace changes more gradually.|Compare the competing prediction directly.|Can one score prove a mechanism?',
  make('Should positive and negative deviations cancel in this score?', 'No, take each absolute gap before adding.','Yes, add signed deviations.','Only for the last point.','Absolute loss treats misses on either side as costs.'),
  make('Can a better fit reveal the only possible cause?', 'No, the comparison is limited to these alternatives.','Yes, the lower cost proves the cause.','Only if it uses fewer points.','Other explanations may match the same measurements.'),
  [ctrl('Trace','A','B','C'),ctrl('Prediction','Halving','Fixed drop')],seq,
  toy+'The solid trace gives new observations at four equally spaced ticks. The dashed candidates are fixed before inspection. Halving predicts 16, 8, 4, 2. Fixed drop predicts 16, 12, 8, 4. Compare both by total absolute pointwise error.',
  'Find the closer explanation for A and B. Compare both with the intermediate trace C. Check every gap, including the final tick.',
  (a,b,p)=>{
    const xs=measurements[a],ys=courses[b],e=deviation(xs,ys);
    return instrument('Trace '+'ABC'[a]+'   ·   '+(b?'fixed drop':'halving'),trace(xs,p,0,16,'Observation and prediction',T,ys),'Total absolute error '+e,
      [['Trace','ABC'[a]],['Observed',list(xs)],['Prediction',list(ys)],['Absolute error',e]]);
  },
  [units('Measured 8, 5, 2. A candidate gives 8, 4, 2. Total absolute error?',1,'Only the middle value differs, by one.'),evidenceQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2,delta=r?2*n-1:h-1;
    return work('A new trace reads '+(4*n)+', '+(2*n+delta)+', '+n+'. Candidate A predicts '+(4*n)+', '+(2*n)+', '+n+'. B predicts '+(4*n)+', '+(4*n)+', '+n+'. Use total absolute gaps.',
      units('A error?',delta,'Only the middle point differs.'),units('B error?',2*n-delta,'Subtract the observed middle point from the higher prediction.'),
      Q(i,'Which candidate fits better?',r?'B':'A',r?'A':'B','Tie','Smaller total absolute error wins on this trace.'),evidenceQ(i));
  });

 const codingQ=i=>Q(i,'What information disappears in a rate-only summary?', 'The exact placement of individual events','The total events per unit time','The duration used in the division','A rate compresses a train of events into a single value and can conceal timing differences.');
 const jitterQ=i=>Q(i,'Can equal counts coexist with timing variability?', 'Yes, the events can occur at different times.','No, equal counts fix all times.','Only when the observation windows differ.','A timing comparison needs aligned clocks as well as matched durations.');
 const populationQ=i=>Q(i,'Why retain separate unit counts?', 'Equal pooled totals can hide different patterns across units.','Pooling never removes information.','Unit labels prove a physical mechanism.','A population total alone cannot identify which unit contributed each event.');
 const codeQ=i=>Q(i,'What does a successful held-out decoder establish?', 'This rule predicts those labels under the stated conditions.','The neuron must use this as its only code.','Any new recording will be classified perfectly.','A predictive association in synthetic trials is limited evidence. More than one representation can carry useful information.');
 const trains=[[1,3,5,7],[1,2,3,4],[2,6]];
 lesson(61,'A rate hides a rhythm','Measure mean spike rate across an observation window while preserving the original event times for comparison.',
  'Count the marks in this window.|The next pattern looks less regular.|Observe a longer interval of silence.|What does the mean rate leave out?',
  make('Can two trains have the same rate but different patterns?', 'Yes, placement can vary within a fixed window.','No, a rate specifies each tick.','Only if the first tick is missing.','Compare the individual event positions as well as their number.'),
  make('Does extending a window with silence change the measured rate?', 'Yes, the same count is divided by more time.','No, the count stays fixed.','Only when the height changes.','The rate depends on the observation interval.'),
  [ctrl('Train','Regular','Early','Sparse'),ctrl('Window','8 ticks','16 ticks')],seq,
  toy+'A vertical mark denotes one spike. Count events and divide by window duration, reporting the equivalent rate per eight ticks. Extending the window adds only silence. The moving cursor follows time.',
  'Compare the first two trains in the same window. Extend the window. Distinguish the event count from the rate per eight ticks.',
  (a,b,p)=>{
    const xs=trains[a],n=b?16:8,k=xs.length*8/n;
    return instrument('Window '+n+' ticks',raster(xs,n,p,'Recorded spike times'),'Rate '+k+' per eight ticks',
      [['Event ticks',list(xs)],['Window',n],['Count',xs.length],['Rate per 8 ticks',k]]);
  },
  [count('Eight spikes in sixteen ticks. Rate per eight ticks?',4,'spikes per 8 ticks','The requested duration is half the observation interval.'),codingQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('An event train records '+(n*h)+' spikes in '+h+' equal windows. '+(r?'An equally long silent interval is then included.':'No additional interval is included.'),
      count('Average spikes per window across the full interval?',n/(r?2:1),'spikes per window','Include every window, even when silent.'),codingQ(i));
  });
 const jitter=[[1,4,7],[2,5,8],[1,6,9]];
 lesson(62,'A common clock','Align two synthetic trains and separate event count from absolute timing differences.',
  'Both recordings share one clock.|The second train shifts slightly later.|Now use a different reference trace.|Do equal counts imply matching times?',
  make('What is necessary for comparing event times?', 'A shared origin and tick scale','The same printed line color','Only a matching event count','Latency comparisons require aligned clocks.'),
  make('What does matching by event order assume?', 'Corresponding positions can be paired meaningfully here.','Averaging creates extra events.','The two trains are identical.','This fixed pairing is chosen for the example. More complex recordings can require other methods.'),
  [ctrl('Second trace','A','B','C'),ctrl('Reference','A','B')],seq,
  toy+'All traces begin at the same reference time. Pair events in order. Add absolute differences between the three paired ticks. This is one descriptive score for these equal-count examples, without establishing what a real neuron encodes.',
  'Compare a fixed delay with shifts that vary across events. Switch the reference. Compare event counts and timing discrepancies separately.',
  (a,b,p)=>{
    const x=jitter[b],y=jitter[a],d=deviation(x,y);
    return instrument('Reference '+'AB'[b]+'   ·   trace '+'ABC'[a],raster(x,10,p,'Reference above   ·   comparison below',y),'Total absolute difference '+d,
      [['Reference',list(x)],['Comparison',list(y)],['Paired gaps',list(x.map((v,j)=>Math.abs(v-y[j])))],['Total gap',d]]);
  },
  [ticks('Pair (1, 4) with (2, 6) in order. Sum of absolute gaps?',3,'The two gaps are one and two ticks.'),jitterQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('Two trains share one clock. Reference ticks are '+n+' and '+(3*n)+'. Comparison ticks are '+(n+h)+' and '+(r?4*n:2*n)+'. Pair events in order.',
      ticks('Sum of absolute timing gaps?',n+h,'Find both differences and add their magnitudes.'),
      Q(i,'Where is the second comparison event relative to the reference?',r?'Later':'Earlier',r?'Earlier':'Later','Same tick','Compare the second items only.'),jitterQ(i));
  });

 const populations=[[7,2,1],[1,2,7],[3,4,3]];
 lesson(63,'One total, different contributors','Compare a pooled count with activity distributed over three labeled units.',
  'Several units contribute to one total.|A different unit now dominates.|Read the counts before pooling them.|Which pattern disappears in the sum?',
  make('Does a pooled total identify its most active unit?', 'No, different patterns can give the same total.','Yes, the first unit always dominates.','Only when the total is ten.','Retain the vector if unit identity matters.'),
  make('Can averaging over units also hide a difference?', 'Yes, a shared total over the same unit count implies equal means.','No, the mean records every contribution.','Only if the units are unlabeled.','Averages collapse many patterns.'),
  [ctrl('Recording','A','B','C'),ctrl('View','Pooled','By unit')],seq,
  toy+'Each observation has three labeled units over one common interval. A pooled display sums events. The unit view preserves their allocation. Dots stand for counts, without any temporal ordering.',
  'Compare the three pooled recordings and then separate the units. Identify the dominant contributor in each recording.',
  (a,b,p)=>{
    const xs=populations[a],ys=b?xs:[sum(xs)],max=xs.indexOf(Math.max(...xs));
    const g=ys.map((n,j)=>{
      const y=b?103+76*j:178,c=[T,A,V][j];
      return label(86,y+8,b?'Unit '+'ABC'[j]:'Total',B,22)+repeat(n,k=>disk([177+42*k,y],13,c,K,2))+label(591,y+8,n,W,24);
    }).join('')+tick(143,287,422,p);
    return instrument('Recording '+'ABC'[a]+'   ·   '+(b?'units':'pooled'),g,b?'Largest   ·   unit '+'ABC'[max]:'Contributors hidden',
      [['Recording','ABC'[a]],['View',b?'By unit':'Pooled'],['Displayed counts',list(ys)],['Pooled total',sum(xs)],['Dominant shown',b?'ABC'[max]:'Hidden']]);
  },
  [populationQ(1)],(i,r)=>{
    const n=i+6,h=i%3+2;
    return work('Three labeled units report '+n+', '+h+' and two events. A second recording '+(r?'moves three counts from the first unit to the last.':'moves two counts from the first unit to the middle.')+' No event is lost.',
      spikes('Pooled count in the second recording?',n+h+2,'Changing the allocation leaves the sum intact.'),spikes('Second recording, first unit only?',n-(r?3:2),'Subtract only counts reassigned away from it.'),populationQ(i));
  });
 const audits=[
   [[1,4,6],[2,7],[6,8,9],[7,9]],
   [[1,4],[6,7],[2,6,8],[7,8,9]],
   [[2,3],[1,3],[7,8,9],[6,7,9]]
 ];
 const target=['A','B','A','B'];
 const decode=(xs,b)=>b?xs[0]<=3?'A':'B':xs.length>=3?'A':'B';
 lesson(64,'A fair test for two codes','Compare a count-based rule with a first-event timing rule on new labeled synthetic trials and state what each result supports.',
  'Two rules now face unfamiliar signals.|A different batch changes their errors.|Inspect the timing rule directly.|Does either rule explain every recording?',
  make('Why freeze each rule before inspecting new labels?', 'To avoid fitting the audit itself.','To guarantee the rule wins.','To make every trial share a label.','A held-out comparison loses independence if it is used to tune the rules.'),
  make('Does a successful prediction prove the biological code?', 'No, it supports a limited predictive pattern.','Yes, the better rule must be unique.','Only when the trials are short.','Alternative rules and sampling differences remain possible.'),
  [ctrl('New batch','One','Two','Three'),ctrl('Hypothesis','Count','First event')],seq,
  toy+'Each row is a new trial over ten ticks with a known class. The frozen count rule predicts A for at least three events. The timing rule predicts A if the first tick is at most three. Otherwise predict B. Plus one error for each mismatch. Markers show event times. Do not re-fit on these examples.',
  'Compare both error counts on the same batch. Find a reversal in their ranking and a batch where they tie. Identify which trials each misses.',
  (a,b,p)=>{
    const rows=audits[a],pred=rows.map(xs=>decode(xs,b)),es=[0,1].map(k=>rows.filter((xs,j)=>decode(xs,k)!==target[j]).length);
    const g=rows.map((xs,j)=>{
      const y=94+j*56,c=pred[j]===target[j]?T:P;
      return label(72,y+6,'True '+target[j],B,20)+seg([137,y],[453,y],D,3)+xs.map(t=>seg([137+t*31.6,y-17],[137+t*31.6,y+17],A,6)).join('')+
        label(538,y+6,'Guess '+pred[j],c,20);
    }).join('')+tick(137,294,316,p);
    return instrument('Batch '+(a+1)+'   ·   '+(b?'first event':'count'),g,'Errors   ·   count '+es[0]+'   timing '+es[1],
      [['Batch',a+1],['Hypothesis',b?'First event':'Count'],['Trials',rows.map(list).join(' / ')],['Truth',list(target)],['Predictions',list(pred)],['Count errors',es[0]],['Timing errors',es[1]]]);
  },
  [Q(1,'Trial A has events at 5, 7 and 9. Count predicts A for three or more. Timing predicts A only for a first event at most three. Which rule is correct?', 'Count only','Timing only','Both','The count reaches three. The first tick exceeds three.'),codeQ(1)],
  (i,r)=>{
    const n=i+5,h=2+i%3;
    return work('Two frozen rules face a new batch. Both miss '+n+' trials. Only count misses '+h+' other trials. Only timing misses '+(r?h-1:h+1)+' more. Every remaining trial is correct for both.',
      count('Count rule errors?',n+h,'trials','Include shared and count-only misses.'),count('Timing rule errors?',n+h+(r?-1:1),'trials','Shared misses also count for timing.'),
      Q(i,'Which rule makes fewer errors?',r?'Timing':'Count',r?'Count':'Timing','Tied','The shared errors cancel in the comparison.'),codeQ(i));
  });
})(typeof window==='undefined'?globalThis:window);
