/* Cellular Neuroscience, second edition. Lessons as plain data.
   C02 and C03 are here. A later chapter can be added to this file or to its own
   file (add the script to learn.html). A lesson without an entry keeps its
   first edition. No code is needed for a new lesson.

   HOW TO WRITE A LESSON
   Push one object to EditionLessonBook. node --test qa/stem/edition-format.test.js
   checks every rule marked (checked).

   id           The first-edition ID, unchanged. (checked)
   edition      1. After release never edit cases, challenges, versions or bench
                in place: saved answers are positions and numbers. Copy the
                object, set edition 2, and change the copy. Both stay in the book.
                The save format allows editions 1 and 2.
   topic        Plain heading.
   lectures     Numbers of syllabus lectures, keys of EditionCourses[...].lectures.
                [] with `beyond` (one sentence) if the syllabus has no match.
   explanation  Paragraphs, 60 to 120 words in all. (checked)
   example      {problem, steps:[...], answer}, with numbers and units. (checked)
   sources      [{cite, section, link, url}] Pages you opened, with the exact
                section. `link` is the link text: say where it goes. (checked)
   further      [{cite, link, url}] Optional. Papers seen only as a record or
                abstract go here. Never rest a claim on them.

   versions     Three or more concept questions. Change the situation or the
                direction of reasoning, not the numbers. (checked: count, and
                that every right answer is worded differently, which is what
                guarantees a fresh version after a miss)
     {ask, right, wrong:[{say, because}, {say, because}], why, clue}
     `because` says why that choice is tempting and why it is wrong.

   cases        Number problems for the independent case. One or more templates.
   challenges   The same for later reviews. Make them harder or reversed.
     {scene, vary:{name:[values]}, let:{name:'expression'}, asks:[...]}
     Each combination of `vary` appears once before any repeats. List the names
     so the templates give 60 or more scenes in 180 rounds. (checked)
     asks: {ask, unit, value:'expression', within:number or 'expression',
            why, clue, slips:[{value:'expression', because}]}
     `slips` are likely mistakes. They give that number its own feedback.

   bench        What the learner runs.
     kind       'nernst' 'conductance' 'ghk' 'threshold' 'shape' 'recovery'
                'train' (see ion-bench.js), or 'relation' (below).
     title, about, limits   Say what the constants describe in `limits`.
     fixed      {input: value} Optional. Overrides an input with no control.
     controls   [{id, label, unit, values:[...], start}] The id is an input of
                the kind. Text values, or three or fewer, show as buttons.
     predict    {ask, options:[{say, when:'expression'}], why} For every setting
                exactly one `when` is true. (checked)
     goal       {say, when:'expression', hint} Not met at the start. (checked)
                The goal must not give the prediction away: at least two
                predictions must be possible once it is met. (checked)
     readings   [{label, value:'expression', digits, unit}]
     say        The result as a sentence. Screen readers hear this.

     kind 'relation' draws any published relation or data table:
     tables     {name:[numbers]} Optional. Read with at(name, index from 0).
     outputs    {name:'expression'} Worked out in order from controls, fixed and
                tables. Each is also there as was_name for the start settings.
     plot       {over:{name, from, to, points}, x, y, lines:[{name, y:'expression'}],
                 marks:[{x:'expression', y:'expression'}]}

   EXPRESSIONS  + - * / ^ ( )  < <= > >= == !=  & (and)  | (or)  'text'
                ln log10 exp sqrt abs min max round floor ceil sign
                nernst(charge, outside, inside, celsius)  at(table, index)
   IN TEXT      {expression} or {expression|digits} or {expression|+digits}
                (+ shows the sign). Works in scene, ask, why, clue, because of
                a slip, say, predict.why and goal.hint. No | (or) inside braces.

   Voltages are inside minus outside. Copy is short and plain, in Mira's voice. */
(function(w){
 'use strict';
 const book=w.EditionLessonBook=w.EditionLessonBook||[];
 (w.EditionCourses=w.EditionCourses||{})['U08-P02']={
  syllabus:{name:'UTHealth Houston, GS14 1214 Molecular and Cellular Neuroscience, Fall 2026',
   link:'Open the syllabus at UTHealth Houston (PDF)',url:'https://gsbs.uth.edu/files/GS14%201214-Beierlein-Fall%202026.pdf'},
  lectures:{1:'Introduction to neuronal cell biology',2:'Axons and dendrites',6:'Voltage-gated K+ channels',7:'Voltage-gated Na+ and Ca2+ channels',
   8:'Resting and action potential',9:'Mechanism of action potential generation',11:'Propagation in axons and dendrites',
   13:'Transmitter release signaling',14:'Synaptic transmission and short-term plasticity',15:'Ligand-gated channels: nicotinic, GABA',
   16:'Glycine and glutamate receptors',20:'Ionotropic and metabotropic synaptic signaling',22:'Electrical synapses',
   24:'Control of synaptic signaling by astrocytes',25:'LTP induction',26:'LTP expression',27:'Dendritic integration'},
  scope:'It is a graduate course. This planet borrows its topics, not its level, and leaves out lectures 3 to 5, 10, 12, 17 to 19, 21, 23 and 28 to 33.'};

 const NO1='https://nba.uth.tmc.edu/neuroscience/m/s1/chapter01.html',NO2='https://nba.uth.tmc.edu/neuroscience/m/s1/chapter02.html';
 const online=(url,chapter,section)=>({cite:'Neuroscience Online, UTHealth Houston, chapter '+chapter+'.',section,link:'Open chapter '+chapter+' of Neuroscience Online',url});
 const dynamics=(n,section)=>({cite:'Gerstner, Kistler, Naud and Paninski, Neuronal Dynamics.',section,link:'Open section 2.'+n+' of Neuronal Dynamics',url:'https://neuronaldynamics.epfl.ch/online/Ch2.S'+n+'.html'});
 const hk=section=>({cite:'Hodgkin and Katz 1949, J Physiol 108:37-77.',section,link:'Open the 1949 paper at its publisher',url:'https://doi.org/10.1113/jphysiol.1949.sp004310'});
 const hh=section=>({cite:'Hodgkin and Huxley 1952, J Physiol 117:500-544.',section,link:'Open the 1952 paper at its publisher',url:'https://doi.org/10.1113/jphysiol.1952.sp004764'});
 const adrian={cite:'Adrian and Zotterman 1926, J Physiol 61:151-171.',link:'Open the 1926 record at its publisher',url:'https://doi.org/10.1113/jphysiol.1926.sp002281'};
 const goldman={cite:'Goldman 1943, J Gen Physiol 27:37-60.',link:'Open the 1943 record at its publisher',url:'https://doi.org/10.1085/jgp.27.1.37'};
 const REST_LIMITS='Start values are for squid axon in seawater, from Hodgkin and Katz 1949: K+ 10 outside and 345 inside, Na+ 455 and 72, Cl− 540 and 61 mM, with permeabilities K+ 1, Na+ 0.04, Cl− 0.45. The bench runs at 20 °C. These are not values for your own neurons.';
 const AXON_LIMITS='Hodgkin and Huxley’s 1952 equations for squid axon, with rates for 6.3 °C. Voltages are millivolts above rest. The paper drew this axis upside down, so I flipped the sign. The whole patch changes together and nothing travels. I count a spike when the voltage climbs to 60 mV or more by itself. The resting-voltage bench uses numbers from a different study, so its voltages do not carry over.';
 const WARMER=' If you pick 18.5 °C, I speed the rates up threefold for each 10 °C, as the paper did.';

 book.push({
  id:'U08-P02-C02-T01',edition:1,topic:'Two pushes on every ion',lectures:[8],
  explanation:['An ion feels two pushes. Its concentration gradient pushes it toward the side with less of it. The membrane voltage pushes it toward the side with the opposite charge. The Nernst potential, E, is the one voltage where the two cancel.',
   'For K+ and Na+, E is about 58 mV × log10(outside / inside) at 20 °C. For Cl− the sign flips.',
   'The driving force is V − E, in millivolts. When it is negative, a positive ion is pushed in. When it is positive, that ion is pushed out. At zero there is no net push, although ions still cross both ways.'],
  example:{problem:'Squid axon has 10 mM K+ outside and 345 mM inside. The membrane sits at −60 mV. Which way is K+ pushed?',
   steps:['Ratio: 10 / 345 = 0.029, and log10(0.029) = −1.54.','Nernst potential: E = 58 mV × −1.54 = −89 mV.','Driving force: V − E = −60 − (−89) = +29 mV.'],
   answer:'The driving force is positive and K+ is positive, so K+ is pushed out with 29 mV.'},
  sources:[dynamics(1,'Sections 2.1.1 (Nernst potential) and 2.1.2 (reversal potential)'),online(NO1,1,'Section 1.5, Ionic Mechanisms of Resting Potentials'),hk('Equation 1 for the 58 mV rule, and the squid axon concentrations')],
  versions:[
   {ask:'A resting cell has E = −89 mV for K+. You hold its membrane at exactly −89 mV. What does K+ do?',
    right:'It crosses both ways, with no net flow.',
    wrong:[{say:'It stops crossing the membrane.',because:'Zero driving force sounds like zero movement. It only means that the crossings in each direction cancel.'},
     {say:'It flows in, because the inside is so negative.',because:'The negative inside does pull K+ in. At −89 mV the concentration gradient pushes it out just as hard.'}],
    why:'At its Nernst potential the two pushes on an ion cancel. Single ions still cross, but as many leave as enter.',clue:'Work out V − E. Then ask what a net push of that size means.'},
   {ask:'At rest, Na+ is pushed into a cell. You slowly make the inside more positive. When does the push on Na+ turn outward?',
    right:'Once the voltage passes the Na+ Nernst potential.',
    wrong:[{say:'As soon as the voltage passes 0 mV.',because:'At 0 mV only the electrical push is gone. The concentration gradient still pushes Na+ in.'},
     {say:'Never, while there is more Na+ outside.',because:'The gradient always points in, but a positive enough inside can overpower it.'}],
    why:'The Nernst potential is also called the reversal potential, because the net flow changes direction there.',clue:'Which voltage exactly balances the inward concentration push?'},
   {ask:'A cell has far more Cl− outside than inside, yet at −55 mV very little net Cl− enters. What holds it back?',
    right:'The negative inside repels Cl− and offsets its gradient.',
    wrong:[{say:'Cl− has no gradient, because it is negative.',because:'Charge does not remove a concentration gradient. There is still more Cl− outside, pushing it in.'},
     {say:'The negative inside attracts Cl− and holds it still.',because:'Like charges repel. A negative inside pushes Cl− out, which is the force you are looking for.'}],
    why:'For a negative ion the electrical push reverses. Here it points out while the concentration push points in, so they nearly cancel.',clue:'Give Cl− its charge, then find the direction of each push.'}],
  cases:[
   {scene:'A cell at 20 °C has {o} mM K+ outside and {i} mM inside. log10({o} / {i}) = {log10(o/i)|2}. Its membrane is at {v} mV. Use 58 mV per tenfold ratio.',
    vary:{o:[4,5,8,10,12,15,20],i:[120,140,155,345,400],v:[-75,-60,-50,-40,0]},let:{e:'58*log10(o/i)'},
    asks:[{ask:'K+ Nernst potential, to the nearest millivolt?',unit:'mV',value:'e',within:1,why:'58 × {log10(o/i)|2} = {e|0} mV.',clue:'Multiply 58 by the log. Keep its sign.',
      slips:[{value:'-e',because:'That uses inside over outside. The ratio is outside over inside.'}]},
     {ask:'Driving force on K+, V − E?',unit:'mV',value:'v-e',within:1.5,why:'{v} − ({e|0}) = {v-e|+0} mV.',clue:'Subtracting a negative number adds it.',
      slips:[{value:'e-v',because:'You took E − V. The driving force is V − E.'},{value:'v+e',because:'You added E. Subtract it, and mind its minus sign.'}]}]},
   {scene:'A cell at 20 °C has {o} mM Na+ outside and {i} mM inside. log10({o} / {i}) = {log10(o/i)|2}. Its membrane is at {v} mV. Use 58 mV per tenfold ratio.',
    vary:{o:[145,150,440,455,460],i:[12,15,50,72],v:[-70,-55,-40,0,20]},let:{e:'58*log10(o/i)'},
    asks:[{ask:'Na+ Nernst potential, to the nearest millivolt?',unit:'mV',value:'e',within:1,why:'58 × {log10(o/i)|2} = {e|0} mV.',clue:'More outside than inside makes the log positive.',
      slips:[{value:'-e',because:'That uses inside over outside. The ratio is outside over inside.'}]},
     {ask:'Driving force on Na+, V − E?',unit:'mV',value:'v-e',within:1.5,why:'{v} − {e|0} = {v-e|+0} mV. Negative means Na+ is pushed in.',clue:'Start from the voltage and take E away.',
      slips:[{value:'e-v',because:'You took E − V. The driving force is V − E.'},{value:'v+e',because:'You added E. Subtract it.'}]}]}],
  challenges:[
   {scene:'A cell at 20 °C has {o} mM Cl− outside and {i} mM inside. log10({o} / {i}) = {log10(o/i)|2}. Its membrane is at {v} mV. Use 58 mV per tenfold ratio, and remember that Cl− is negative.',
    vary:{o:[110,120,500,540,560],i:[5,10,30,52,61],v:[-80,-65,-50,-30]},let:{e:'-58*log10(o/i)'},
    asks:[{ask:'Cl− Nernst potential, to the nearest millivolt?',unit:'mV',value:'e',within:1,why:'The charge of −1 flips the sign: −58 × {log10(o/i)|2} = {e|0} mV.',clue:'Divide by the charge, which is −1.',
      slips:[{value:'-e',because:'That is the answer for a positive ion. The charge of Cl− flips the sign.'}]},
     {ask:'Driving force, V − E?',unit:'mV',value:'v-e',within:1.5,why:'{v} − ({e|0}) = {v-e|+0} mV.',clue:'Use the Cl− Nernst potential you just found.',
      slips:[{value:'v+e',because:'You added E, or used it with the wrong sign.'},{value:'e-v',because:'You took E − V. The driving force is V − E.'}]}]},
   {scene:'A cell at 20 °C has {o} mM K+ outside. Its K+ Nernst potential is {e} mV, which means inside is about {r} times outside. Later the outside K+ rises {m}-fold. log10({m}) = {log10(m)|2}. Use 58 mV per tenfold ratio.',
    vary:{o:[3,4,5,8,10,12],r:[5,10,20,30,40],m:[2,3,4,5]},let:{e:'round(-58*log10(r))'},
    asks:[{ask:'K+ inside?',unit:'mM',value:'o*r',within:'o*r*0.05',why:'{o} × {r} = {o*r} mM.',clue:'A negative E for K+ means there is more inside.',
      slips:[{value:'o/r',because:'That puts more K+ outside. A negative E for K+ means more inside.'}]},
     {ask:'How far does the K+ Nernst potential move?',unit:'mV',value:'58*log10(m)',within:1,why:'58 × {log10(m)|2} = {58*log10(m)|+0} mV. More K+ outside makes E less negative.',clue:'Only the ratio changes. Ask which way the log moves.',
      slips:[{value:'-58*log10(m)',because:'The size is right. More K+ outside weakens the outward push, so E moves up.'}]}]}],
  bench:{kind:'nernst',title:'Balance an ion',about:'Choose an ion, its concentrations and the membrane voltage. Say which way it will be pushed, then run it.',
   controls:[{id:'ion',label:'Ion',values:['K+','Na+','Cl−'],start:'Na+'},{id:'out',label:'Outside',unit:'mM',values:[5,10,20,50,100,200,450],start:450},
    {id:'in',label:'Inside',unit:'mM',values:[5,15,50,70,150,345],start:50},{id:'volts',label:'Membrane voltage',unit:'mV',values:[-90,-60,-30,0,30,60],start:-60}],
   predict:{ask:'Which way will the ion be pushed?',options:[{say:'Into the cell.',when:'push==1'},{say:'Out of the cell.',when:'push==-1'},{say:'Neither way: within 2 mV of balance.',when:'push==0'}],
    why:'Compare V with E. The driving force is {volts} − ({e|1}) = {drive|+1} mV. A positive ion moves in when that is negative. Cl− does the reverse.'},
   goal:{say:'Set the two pushes against each other, then call the winner.',when:'chem*elec<0',hint:'Right now both pushes point the same way, or one is missing. K+ in a resting cell is a good place to look.'},
   readings:[{label:'Nernst potential, E',value:'e',digits:1,unit:'mV'},{label:'Driving force, V − E',value:'drive',digits:'+1',unit:'mV'}],
   say:'The {ion} Nernst potential is {e|1} mV. At {volts} mV the driving force is {drive|+1} mV.',
   limits:'The Nernst equation at 20 °C. It holds for any membrane that lets this ion through. It uses concentrations in place of activities.'}
 },{
  id:'U08-P02-C02-T02',edition:1,topic:'Permeability is not conductance',lectures:[6,7,8],
  explanation:['Permeability says how easily one kind of ion can cross. It belongs to the membrane: which channels are open, and which ion they let through. Conductance says how much current flows for each millivolt of driving force. It depends on permeability and also on how many ions are there to carry the charge.',
   'So they can part ways. Raise the K+ outside an axon without touching its channels, and in the Goldman-Hodgkin-Katz model its K+ permeability stays the same while its K+ conductance goes up.',
   'Current needs both a path and a push: I = g × (V − E).'],
  example:{problem:'A membrane has a K+ conductance of 0.5 mS/cm² and sits at −60 mV. Outside K+ rises from 10 to 40 mM, with 345 mM inside. What happens to the K+ current?',
   steps:['Before: E = −89 mV, so I = 0.5 × (−60 + 89) = +14.5 µA/cm², outward.','After: E = 58 × log10(40 / 345) = −54 mV. The push is now −60 + 54 = −6 mV.','The bench gives 1.9 times the conductance at 40 mM: 0.5 × 1.9 = 0.95 mS/cm².','I = 0.95 × −6 = −5.7 µA/cm².'],
   answer:'The current turns inward. Conductance nearly doubled although permeability never changed.'},
  sources:[{cite:'Alvarez and Latorre 2017, J Gen Physiol 149:911-920.',section:'Equation 1 (current), equation 17 (permeability) and the section on caveats in real channels',link:'Open the 2017 review at its publisher',url:'https://doi.org/10.1085/jgp.201711839'},
   hh('Equations 3 to 5: current as conductance times driving force'),online(NO1,1,'Section 1.6, Goldman-Hodgkin and Katz (GHK) Equation')],
  further:[goldman],
  versions:[
   {ask:'You add K+ outside an axon. No channel opens or closes. In the Goldman-Hodgkin-Katz model, what changes for K+?',
    right:'Conductance rises. Permeability stays the same.',
    wrong:[{say:'Both rise, because more K+ crosses more easily.',because:'More ions carry more current per millivolt. Each ion still finds the same channels, so permeability has not moved.'},
     {say:'Neither changes, because the channels are the same.',because:'That is right for permeability. Conductance also counts the ions available to carry current.'}],
    why:'Permeability describes the membrane. Conductance describes the membrane and its solutions together.',clue:'Ask which quantity depends on how many ions are waiting.'},
   {ask:'A membrane is very permeable to K+. You hold it exactly at the K+ Nernst potential. What is the net K+ current?',
    right:'Zero, because there is no driving force.',
    wrong:[{say:'Large, because the permeability is high.',because:'An open path is only half of it. With no net push, equal numbers cross each way.'},
     {say:'Zero, because the K+ channels must have closed.',because:'The current is zero, but the channels are still open. The push is what vanished.'}],
    why:'Current is conductance times driving force. At the Nernst potential the driving force is zero.',clue:'Put V = E into I = g × (V − E).'},
   {ask:'Two membranes sit in the same solutions at the same voltage. B passes twice the K+ current of A. What differs?',
    right:'B has twice the K+ permeability.',
    wrong:[{say:'B has twice the K+ driving force.',because:'Driving force is V − E. Both membranes share the same voltage and the same solutions, so it is equal.'},
     {say:'B has a different K+ Nernst potential.',because:'The Nernst potential comes from the concentrations, and those are the same on both.'}],
    why:'With voltage and solutions matched, only the membrane is left to explain the difference.',clue:'List what is the same first. What can still differ?'}],
  cases:[
   {scene:'A membrane has a K+ conductance of {g} mS/cm². Its K+ Nernst potential is {e} mV and it is held at {v} mV. Outward current is positive.',
    vary:{g:[0.2,0.4,0.5,0.8,1.2,2,5],v:[-70,-60,-50,-40,-20,0,10],e:[-89,-80,-75,-54]},
    asks:[{ask:'Driving force on K+?',unit:'mV',value:'v-e',within:0.5,why:'{v} − ({e}) = {v-e|+0} mV.',clue:'Driving force is V − E.',slips:[{value:'e-v',because:'You took E − V. The driving force is V − E.'},{value:'v+e',because:'You added E. Subtract it, and mind its minus sign.'}]},
     {ask:'K+ current?',unit:'µA/cm²',value:'g*(v-e)',within:0.11,why:'{g} × {v-e} = {g*(v-e)|+1} µA/cm².',clue:'Multiply the conductance by the driving force. mS times mV gives µA.',
      slips:[{value:'g*v',because:'You used the voltage alone. The push is measured from the Nernst potential.'},{value:'g*(e-v)',because:'The size is right. Outward is positive here, so check the sign of V − E.'}]}]},
   {scene:'At {v} mV a membrane passes {g*(v-e)|1} µA/cm² of Na+ current. Negative means inward. Its Na+ Nernst potential is {e} mV.',
    vary:{g:[0.5,1,2,4,10],v:[-60,-40,-20,0],e:[40,46,50,55]},
    asks:[{ask:'Driving force on Na+?',unit:'mV',value:'v-e',within:0.5,why:'{v} − {e} = {v-e|+0} mV.',clue:'Driving force is V − E.',slips:[{value:'e-v',because:'You took E − V. The driving force is V − E.'},{value:'v+e',because:'You added E. Subtract it.'}]},
     {ask:'Na+ conductance?',unit:'mS/cm²',value:'g',within:'g*0.03',why:'{g*(v-e)|1} / {v-e} = {g} mS/cm².',clue:'Rearrange I = g × (V − E).',slips:[{value:'-g',because:'Conductance is never negative. A negative current over a negative push is positive.'}]}]}],
  challenges:[
   {scene:'A membrane at {v} mV has two open paths: K+ with {gk} mS/cm² and E = −89 mV, and Na+ with {gna} mS/cm² and E = +46 mV. Outward current is positive.',
    vary:{gk:[0.5,1,2,3,4],gna:[0.02,0.05,0.1,0.2],v:[-70,-65,-60,-50]},let:{ik:'gk*(v+89)',ina:'gna*(v-46)'},
    asks:[{ask:'Net current through both paths?',unit:'µA/cm²',value:'ik+ina',within:0.2,why:'K+ {ik|+1} and Na+ {ina|+1} add to {ik+ina|+1} µA/cm².',clue:'Find each current with its own Nernst potential, then add them.',
      slips:[{value:'ik-ina',because:'The Na+ current is already negative. Add the two.'}]},
     {ask:'What Na+ conductance would make the net current zero?',unit:'mS/cm²',value:'-ik/(v-46)',within:'0.03*-ik/(v-46)+0.005',why:'It must carry {-ik|1} µA/cm² with a push of {v-46} mV: {-ik/(v-46)|2} mS/cm².',clue:'Set the Na+ current equal and opposite to the K+ current.',
      slips:[{value:'gk',because:'Equal conductances give equal currents only when the pushes are equal. Na+ has a different push.'}]}]}],
  bench:{kind:'conductance',title:'Path and push',about:'The dashed line is the starting membrane. Change the solution, the permeability or the voltage and see what conductance does.',fixed:{ki:345,temp:20},
   controls:[{id:'ko',label:'Outside K+',unit:'mM',values:[2,5,10,20,40,80],start:10},{id:'pk',label:'K+ permeability, × start',values:[0.5,1,2],start:1},{id:'volts',label:'Membrane voltage',unit:'mV',values:[-80,-60,-40,-20,0],start:-60}],
   predict:{ask:'K+ conductance, compared with the start, will be',options:[{say:'At least 5% higher.',when:'conductance>=1.05'},{say:'At least 5% lower.',when:'conductance<=0.95'},{say:'Within 5%.',when:'conductance>0.95&conductance<1.05'}],
    why:'Conductance came out at {conductance|2} times the start. It follows permeability and the number of K+ ions on both sides.'},
   goal:{say:'Change the conductance by a quarter or more while permeability stays at 1.',when:'permeability==1&abs(conductance-1)>=0.25',hint:'Leave permeability at 1. Try the solution or the voltage.'},
   readings:[{label:'K+ Nernst potential',value:'e',digits:1,unit:'mV'},{label:'Driving force',value:'drive',digits:'+1',unit:'mV'},{label:'Permeability',value:'permeability',digits:2,unit:'× start'},{label:'Conductance',value:'conductance',digits:2,unit:'× start'},{label:'K+ current',value:'flow',digits:2,unit:'× start'}],
   say:'Permeability is {permeability} and conductance {conductance|2} times the start. The push on K+ is {drive|+1} mV.',
   limits:'The Goldman-Hodgkin-Katz current equation at 20 °C with 345 mM K+ inside, the squid axon value from Hodgkin and Katz 1949. Conductance here is current divided by driving force. Real channels also open and close with voltage, and their conductance can level off when there are many ions.'}
 },{
  id:'U08-P02-C02-T03',edition:1,topic:'The resting voltage',lectures:[8],
  explanation:['No single ion sets the resting voltage. Each ion that can cross pulls the voltage toward its own Nernst potential, and the more permeable ions pull harder. The Goldman-Hodgkin-Katz (GHK) equation adds up those pulls.',
   'At rest K+ matters most. Hodgkin and Katz fitted squid axon with K+ 25 times as permeable as Na+. The small Na+ leak and Cl− keep the voltage less negative than the K+ Nernst potential.',
   'Those leaks would slowly run the gradients down. The sodium-potassium pump puts the ions back. The equation has no pump in it: it takes the concentrations as given.'],
  example:{problem:'Find the resting voltage of squid axon. Permeabilities: K+ 1, Na+ 0.04, Cl− 0.45. Concentrations in mM, outside then inside: K+ 10 and 345, Na+ 455 and 72, Cl− 540 and 61.',
   steps:['Top: K+ and Na+ outside, Cl− inside. 1 × 10 + 0.04 × 455 + 0.45 × 61 = 55.7.','Bottom: K+ and Na+ inside, Cl− outside. 1 × 345 + 0.04 × 72 + 0.45 × 540 = 590.9.','log10(55.7 / 590.9) = −1.03.','V = 58 mV × −1.03 = −60 mV.'],
   answer:'About −60 mV. The 1949 paper calculated −59 mV.'},
  sources:[hk('Equation 4 and the permeability ratios for resting axon'),online(NO1,1,'Section 1.6, Goldman-Hodgkin and Katz (GHK) Equation'),online(NO2,2,'Section 2.6, Pumps and Leaks')],
  further:[goldman],
  versions:[
   {ask:'A drug closes most of the resting K+ channels. Na+ and Cl− permeability stay put. What happens to the resting voltage?',
    right:'It becomes less negative, because K+ pulls less hard.',
    wrong:[{say:'It becomes more negative, because less K+ leaks out.',because:'Leaving K+ is what makes the inside negative. Less of it leaving makes the inside less negative.'},
     {say:'It stays put, because no concentration changed.',because:'Concentrations set each Nernst potential. Permeabilities decide how much each one counts.'}],
    why:'With K+ weaker, Na+ and Cl− get a larger share, and both of their Nernst potentials are less negative than that of K+.',clue:'Whose Nernst potential loses influence, and where are the others?'},
   {ask:'An axon rests at −60 mV, yet its K+ Nernst potential is −89 mV. What explains the gap?',
    right:'The membrane also lets some Na+ and Cl− through.',
    wrong:[{say:'The pump has stopped, so K+ no longer counts.',because:'A stopped pump changes the gradients slowly. It does not switch off the K+ pull.'},
     {say:'The Nernst equation does not work for K+.',because:'It works. It gives the voltage at which K+ alone would balance, and this membrane is not only permeable to K+.'}],
    why:'Even a small Na+ permeability holds the resting voltage above the K+ Nernst potential.',clue:'The Nernst potential describes a membrane open to one ion. Is this one?'},
   {ask:'You block the sodium-potassium pump in a quiet cell. What happens to the resting voltage?',
    right:'It drifts toward zero slowly, as the gradients run down.',
    wrong:[{say:'It jumps to 0 mV at once.',because:'The ions already stored on each side are still there. The voltage lasts as long as the gradients do.'},
     {say:'It never changes, since GHK has no pump in it.',because:'GHK takes concentrations as given. Without the pump, those concentrations change.'}],
    why:'The pump keeps the gradients up over the long run. Without it K+ leaks out, Na+ leaks in, and the voltage fades with them.',clue:'What does the pump maintain, and how fast would that disappear?'}],
  cases:[
   {scene:'A membrane lets only K+ and Na+ through. Na+ permeability is {a} times that of K+. Outside: K+ {ko} mM, Na+ {na} mM. The inside sum, K+ + {a} × Na+, is {bottom|1} mM. log10(outside sum / inside sum) = {log10(top/bottom)|2}.',
    vary:{ko:[5,10,15,20,30,40],a:[0.01,0.04,0.1,0.2],na:[300,400,440,455]},let:{top:'ko+a*na',bottom:'345+a*72'},
    asks:[{ask:'Outside sum, K+ + {a} × Na+?',unit:'mM',value:'top',within:0.5,why:'{ko} + {a} × {na} = {top|1} mM.',clue:'Weight Na+ by its permeability before adding.',
      slips:[{value:'ko+na',because:'You counted Na+ at full strength. Multiply it by its permeability first.'},{value:'a*(ko+na)',because:'Only Na+ gets the weight. K+ has permeability 1.'}]},
     {ask:'Resting voltage, using 58 mV per tenfold ratio?',unit:'mV',value:'58*log10(top/bottom)',within:1,why:'58 × {log10(top/bottom)|2} = {58*log10(top/bottom)|0} mV.',clue:'Multiply 58 by the log. Keep its sign.',
      slips:[{value:'-58*log10(top/bottom)',because:'The size is right. More on the inside makes the log, and the voltage, negative.'}]}]},
   {scene:'A membrane lets only K+ and Na+ through. Outside: K+ {ko} mM, Na+ {na} mM. Na+ permeability is {a} times that of K+.',
    vary:{ko:[4,6,8,10,16,20],a:[0.02,0.03,0.05],na:[145,290,450,440]},let:{top:'ko+a*na'},
    asks:[{ask:'Na+ share of the outside sum, K+ + {a} × Na+?',unit:'%',value:'100*a*na/top',within:1,why:'{a} × {na} = {a*na|1}, out of {top|1}: {100*a*na/top|0}%.',clue:'Weight Na+ first. Then divide by the whole sum.',
      slips:[{value:'100*na/(ko+na)',because:'That ignores permeability. Weight Na+ before you compare.'},{value:'100*ko/top',because:'That is the K+ share.'}]}]}],
  challenges:[
   {scene:'A membrane lets only K+ and Na+ through, with Na+ permeability {a} times that of K+. Outside Na+ is {na} mM. Outside K+ rises from {ko} to {ko+up} mM. Inside values stay fixed. log10(new outside sum / old outside sum) = {log10(t2/t1)|2}.',
    vary:{ko:[4,5,10,12],up:[6,10,20,30,40],a:[0.02,0.04,0.1],na:[300,440,455]},let:{t1:'ko+a*na',t2:'ko+up+a*na'},
    asks:[{ask:'New outside sum, K+ + {a} × Na+?',unit:'mM',value:'t2',within:0.5,why:'{ko+up} + {a} × {na} = {t2|1} mM.',clue:'Use the new K+ and weight Na+.',slips:[{value:'t1',because:'That is the old sum. Use the raised K+.'}]},
     {ask:'How far does the resting voltage move?',unit:'mV',value:'58*log10(t2/t1)',within:1,why:'The inside sum cancels. 58 × {log10(t2/t1)|2} = {58*log10(t2/t1)|+0} mV.',clue:'A shift needs only the ratio of the two outside sums.',
      slips:[{value:'58*log10((ko+up)/ko)',because:'That is the shift for K+ alone. The Na+ leak softens it.'},{value:'-58*log10(t2/t1)',because:'The size is right. More K+ outside makes the inside less negative.'}]}]}],
  bench:{kind:'ghk',title:'Move the resting voltage',about:'This is a squid axon at rest. Change one thing and predict where the voltage goes.',
   controls:[{id:'ko',label:'Outside K+',unit:'mM',values:[2,5,10,20,50,100],start:10},{id:'nao',label:'Outside Na+',unit:'mM',values:[200,400,455,600],start:455},{id:'pna',label:'Na+ permeability (K+ is 1)',values:[0.01,0.04,0.1,0.5,1,20],start:0.04}],
   predict:{ask:'Compared with the start, the resting voltage will be',options:[{say:'More negative.',when:'shift<-2'},{say:'Less negative, or positive.',when:'shift>2'},{say:'Within 2 mV.',when:'abs(shift)<=2'}],
    why:'It moved {shift|+1} mV. More of a positive ion outside, or an easier path in for Na+, makes the inside less negative.'},
   goal:{say:'Change exactly one setting, so you know what caused the move.',when:'changed==1',hint:'You changed {changed} settings. Go back to the start and move just one.'},
   readings:[{label:'Resting voltage',value:'rest',digits:1,unit:'mV'},{label:'Change from the start',value:'shift',digits:'+1',unit:'mV'},{label:'K+ Nernst potential',value:'ek',digits:1,unit:'mV'},{label:'Na+ Nernst potential',value:'ena',digits:1,unit:'mV'}],
   say:'The membrane rests at {rest|1} mV, a change of {shift|+1} mV from the start.',limits:REST_LIMITS}
 },{
  id:'U08-P02-C02-CAP',edition:1,topic:'Predict the change',lectures:[8],
  explanation:['Now use the whole picture. Two things can move the resting voltage: a concentration or a permeability.',
   'First ask what the change does to one ion. A new concentration moves that ion’s Nernst potential. A new permeability changes how hard that ion pulls. Then ask which way that ion was pulling: K+ pulls the voltage down, and Na+ pulls it up.',
   'An ion that cannot cross has no pull, however steep its gradient. When Na+ permeability jumps to 20 times that of K+, the same axon goes to about +38 mV. That is the state Hodgkin and Katz gave the peak of a spike.'],
  example:{problem:'An axon at −60 mV keeps all its concentrations. Na+ permeability jumps from 0.04 to 20, with K+ at 1 and Cl− at 0.45. Where does the voltage go?',
   steps:['Top: 1 × 10 + 20 × 455 + 0.45 × 61 = 9137.','Bottom: 1 × 345 + 20 × 72 + 0.45 × 540 = 2028.','log10(9137 / 2028) = +0.65.','V = 58 mV × 0.65 = +38 mV.'],
   answer:'It swings up by about 98 mV to +38 mV. No concentration had to change. The 1949 paper calculated +38 mV too.'},
  sources:[hk('Equation 4 with the ratios for rest and for the peak of the spike'),online(NO1,1,'Section 1.6, Goldman-Hodgkin and Katz (GHK) Equation, and the exercises in section 1.7')],
  versions:[
   {ask:'Outside K+ and Na+ permeability both go up. Which way does the resting voltage move?',
    right:'Less negative, because both changes push it up.',
    wrong:[{say:'Hardly at all, because K+ pulls down and Na+ pulls up.',because:'K+ does pull down, but raising outside K+ weakens that pull. Both changes point up.'},
     {say:'More negative, because K+ dominates at rest.',because:'K+ does dominate, and its Nernst potential has just become less negative. The voltage follows it up.'}],
    why:'More K+ outside makes the K+ Nernst potential less negative. More Na+ permeability adds a stronger upward pull.',clue:'Take the changes one at a time. Which way does each point?'},
   {ask:'An axon swings from −60 to +38 mV in under a millisecond. Its concentrations barely change. What must have changed?',
    right:'Na+ permeability rose far above K+ permeability.',
    wrong:[{say:'The pump reversed and filled the inside with charge.',because:'The pump works slowly and maintains gradients. It cannot swing the voltage this far this fast.'},
     {say:'K+ permeability fell to zero, and nothing else changed.',because:'That would let the voltage rise a little. With Cl− still crossing and Na+ permeability low, it stays negative.'}],
    why:'A voltage near the Na+ Nernst potential means that Na+ is now the ion that crosses most easily.',clue:'Which ion has a Nernst potential near +38 mV?'},
   {ask:'A membrane lets only K+ through. You halve the Na+ outside. What happens to its voltage?',
    right:'Nothing, because Na+ cannot cross this membrane.',
    wrong:[{say:'It becomes more negative, since less Na+ pulls it up.',because:'That is true for an axon with an Na+ leak. This membrane has none, so Na+ had no pull to lose.'},
     {say:'It becomes less negative, since less charge sits outside.',because:'The voltage comes from ions that cross. The solution on each side stays neutral overall.'}],
    why:'With permeability zero, the Na+ terms drop out of the GHK equation. Only K+ is left.',clue:'Write the Na+ term with its permeability. What does it equal here?'}],
  cases:[
   {scene:'A membrane lets only K+ through. Inside K+ is {ki} mM. Outside K+ goes from {ko} to {ko*f} mM. The voltage starts at {v0} mV. log10({f}) = {log10(f)|2}. Use 58 mV per tenfold ratio.',
    vary:{f:[2,0.5,3,4,2.5,5],ko:[4,6,8,10,12],ki:[140,345,400]},let:{v0:'round(58*log10(ko/ki))',s:'58*log10(f)'},
    asks:[{ask:'Change in voltage?',unit:'mV',value:'s',within:1,why:'58 × {log10(f)|2} = {s|+0} mV.',clue:'More K+ outside makes the inside less negative.',slips:[{value:'-s',because:'The size is right. Check which way K+ outside moves the voltage.'}]},
     {ask:'New voltage?',unit:'mV',value:'v0+s',within:1.2,why:'{v0} + ({s|+0}) = {v0+s|0} mV.',clue:'Add the change to the starting voltage.',slips:[{value:'v0-s',because:'You moved it the wrong way. Add the signed change.'}]}]}],
  challenges:[
   {scene:'An axon lets K+, Na+ and Cl− through, with permeabilities 1, {a} and {c}. In mM: K+ {ko} outside, Na+ 455 outside, Cl− 61 inside. The bottom of the GHK ratio is {bottom|1} mM and log10(top / bottom) = {log10(top/bottom)|2}.',
    vary:{ko:[5,10,20,40],a:[0.04,0.1,1,5,20],c:[0.1,0.2,0.45]},let:{top:'ko+a*455+c*61',bottom:'345+a*72+c*540'},
    asks:[{ask:'Top of the GHK ratio?',unit:'mM',value:'top',within:'max(0.5,top*0.003)',why:'{ko} + {a} × 455 + {c} × 61 = {top|1} mM.',clue:'Weight each ion by its permeability. For Cl− use the inside.',
      slips:[{value:'ko+a*455+c*540',because:'You used outside Cl−. A negative ion goes in the other way round.'},{value:'ko+a*455',because:'You left out Cl−.'}]},
     {ask:'Membrane voltage, using 58 mV per tenfold ratio?',unit:'mV',value:'58*log10(top/bottom)',within:1,why:'58 × {log10(top/bottom)|2} = {58*log10(top/bottom)|+0} mV.',clue:'Multiply 58 by the log. Keep its sign.',
      slips:[{value:'-58*log10(top/bottom)',because:'The size is right. Check the sign of the log.'}]}]}],
  bench:{kind:'ghk',title:'Opposing changes',about:'Make two changes that fight each other, then predict which one wins.',
   controls:[{id:'ko',label:'Outside K+',unit:'mM',values:[2,5,10,20,50,100],start:10},{id:'ki',label:'Inside K+',unit:'mM',values:[200,345,400],start:345},{id:'nao',label:'Outside Na+',unit:'mM',values:[100,200,455,600],start:455},{id:'pna',label:'Na+ permeability (K+ is 1)',values:[0.01,0.04,0.1,0.5,1,20],start:0.04}],
   predict:{ask:'Compared with the start, the voltage will be',options:[{say:'More negative.',when:'shift<-2'},{say:'Less negative, or positive.',when:'shift>2'},{say:'Within 2 mV.',when:'abs(shift)<=2'}],
    why:'The net move was {shift|+1} mV. Try each change alone to see its size.'},
   goal:{say:'Change exactly two settings that pull in opposite directions.',when:'changed==2&ups==1&downs==1',hint:'You need one change that raises the voltage and one that lowers it. For example, more K+ outside with less Na+ permeability.'},
   readings:[{label:'Voltage',value:'rest',digits:1,unit:'mV'},{label:'Change from the start',value:'shift',digits:'+1',unit:'mV'},{label:'K+ Nernst potential',value:'ek',digits:1,unit:'mV'},{label:'Na+ Nernst potential',value:'ena',digits:1,unit:'mV'},{label:'Changes that raise it',value:'ups'},{label:'Changes that lower it',value:'downs'}],
   say:'The membrane goes to {rest|1} mV, a change of {shift|+1} mV from the start.',limits:REST_LIMITS}
 },{
  id:'U08-P02-C03-T01',edition:1,topic:'What makes a threshold',lectures:[8,9],
  explanation:['Push the membrane up a little and it falls back, because the current leaving it wins. Push it past threshold and the balance tips. Na+ channels open, Na+ comes in, the voltage rises, and that opens more Na+ channels. This loop is positive feedback, and it makes the spike.',
   'Threshold is the point where the net current just turns inward. It is not one fixed number: right after a spike it is higher.',
   'Past threshold, a stronger shock hardly changes the height. In the 1952 calculations a 7 mV shock gave a 102 mV spike and a 100 mV shock gave 109 mV.'],
  example:{problem:'A brief shock puts 7 nC/cm² on a squid axon membrane with a capacity of 1 µF/cm². In the 1952 calculations 6 mV failed and 7 mV fired. Where is the threshold?',
   steps:['Voltage step = charge / capacity = 7 nC/cm² ÷ 1 µF/cm² = 7 mV.','6 mV falls back and 7 mV fires, so the threshold lies between them.','Best estimate: (6 + 7) / 2 = 6.5 mV, give or take 0.5 mV.'],
   answer:'About 6.5 mV above rest, within 0.5 mV.'},
  sources:[hh('Figure 12, Table 4 and the section on threshold'),online(NO2,2,'Section 2.4, Sequence of Conductance Changes Underlying the Nerve Action Potential'),hk('The section on sodium-free solutions')],
  versions:[
   {ask:'A very short shock lifts an axon just past threshold. The shock has ended. Why does the voltage keep rising?',
    right:'Na+ coming in opens more Na+ channels.',
    wrong:[{say:'The shock keeps adding charge until the peak.',because:'The shock is over. Whatever happens next comes from the membrane itself.'},
     {say:'K+ rushes in and lifts the voltage.',because:'K+ is pushed out at these voltages. It pulls the voltage down.'}],
    why:'Inward Na+ current raises the voltage, and the higher voltage opens more Na+ channels. The loop feeds itself.',clue:'Which channels open with voltage and let positive charge in?'},
   {ask:'A 7 mV shock just fires an axon. You rest it, then give a shock twice as strong. How tall is the new spike?',
    right:'Almost the same height.',
    wrong:[{say:'About twice as tall.',because:'The shock only starts the spike. The Na+ gradient sets how high it goes.'},
     {say:'Much smaller, because the channels are overloaded.',because:'After a rest, the Na+ channels are ready again. A stronger shock just gets them going sooner.'}],
    why:'In the 1952 calculations the height rose only from 102 to 105 mV when the shock went from 7 to 15 mV.',clue:'What drives the voltage once the shock is over?'},
   {ask:'You replace the Na+ around an axon with an ion that cannot cross. The usual shock no longer fires it. Why?',
    right:'There is no inward Na+ current to feed the loop.',
    wrong:[{say:'The shock no longer raises the voltage at first.',because:'It still does. Charge on the membrane raises the voltage with or without Na+.'},
     {say:'The K+ channels can no longer open.',because:'They still open with voltage. They pull the voltage down, so they cannot start a spike.'}],
    why:'Threshold needs an inward current that can beat the outward ones. Without outside Na+ there is none.',clue:'Which current has to win for a spike to start?'}],
  cases:[
   {scene:'A short shock puts {q} nC/cm² on a membrane with a capacity of {c} µF/cm². In a separate search on this membrane, {lo} mV fails and {lo+gap} mV fires.',
    vary:{q:[5,6,8,9,12,15],c:[0.8,0.9,1,1.25,1.5],lo:[5,6,7,8],gap:[0.5,1,2]},
    asks:[{ask:'How far does the shock lift the voltage?',unit:'mV',value:'q/c',within:0.1,why:'{q} / {c} = {q/c|1} mV.',clue:'Voltage step is charge divided by capacity.',slips:[{value:'q*c',because:'You multiplied. A larger capacity needs more charge per millivolt, so divide.'}]},
     {ask:'Best estimate of the threshold from the search?',unit:'mV',value:'lo+gap/2',within:0.05,why:'Halfway between {lo} and {lo+gap} is {lo+gap/2} mV.',clue:'The threshold lies between the shock that fails and the one that fires.',
      slips:[{value:'lo',because:'That shock failed, so the threshold is above it.'},{value:'lo+gap',because:'That shock fired, so the threshold is at or below it.'}]}]}],
  challenges:[
   {scene:'A membrane has a capacity of {c} µF/cm² and a threshold of {t} mV for short shocks. You stimulate with a steady pulse lasting {d} ms. Ignore any leak during the pulse.',
    vary:{t:[6,6.5,7,8,10],c:[0.8,1,1.25,1.5],d:[0.05,0.1,0.2,0.25]},
    asks:[{ask:'Charge needed to reach threshold?',unit:'nC/cm²',value:'t*c',within:0.1,why:'{t} mV × {c} µF/cm² = {t*c|1} nC/cm².',clue:'Charge is capacity times voltage.',slips:[{value:'t/c',because:'You divided. Charge is capacity times voltage.'}]},
     {ask:'Current needed during the pulse?',unit:'µA/cm²',value:'t*c/d',within:'t*c/d*0.02',why:'{t*c|1} nC/cm² over {d} ms is {t*c/d|0} µA/cm².',clue:'Current is charge divided by time. nC over ms gives µA.',slips:[{value:'t*c*d',because:'You multiplied by the time. A shorter pulse needs more current, so divide.'}]}]}],
  bench:{kind:'threshold',title:'Trap the threshold',about:'You have two separate shocks, each on a rested axon. Look for a pair where A fades and B fires.',
   controls:[{id:'a',label:'Shock A',unit:'mV',values:[2,3,4,5,5.4,5.8,6,6.2,6.4,6.5,6.6,6.8,7,7.2,7.6,8,9,10],start:4},{id:'b',label:'Shock B',unit:'mV',values:[5,5.4,5.8,6,6.2,6.4,6.6,6.8,7,7.2,7.6,8,9,10,12,15,20,30],start:20},{id:'temp',label:'Temperature',unit:'°C',values:[6.3,18.5],start:6.3}],
   predict:{ask:'What will the two shocks do?',options:[{say:'Only the stronger shock fires.',when:'firesa+firesb==1'},{say:'Both fire.',when:'firesa+firesb==2'},{say:'Neither fires.',when:'firesa+firesb==0'}],
    why:'A reached {topa|1} mV and B reached {topb|1} mV. A shock that only fades never got the Na+ loop going.'},
   goal:{say:'Choose A below B, both from 6 to 8 mV and at most 0.5 mV apart. Find a pair where A fades and B fires.',when:'a>=6&b<=8&gap>0&gap<0.501',hint:'Your shocks were {a} and {b} mV. Choose two nearby values with A smaller.'},
   discovery:{when:'firesa==0&firesb==1',low:'Neither shock fired. Raise B to search for a spike.',high:'Both shocks fired. Lower A to find a shock that fades.'},
   readings:[{label:'Shock A, highest point',value:'topa',digits:1,unit:'mV above rest'},{label:'Shock B, highest point',value:'topb',digits:1,unit:'mV above rest'},{label:'Spikes fired',value:'firesa+firesb'}],
   say:'Shock A of {a} mV reaches {topa|1} mV above rest. Shock B of {b} mV reaches {topb|1} mV. Spikes: {firesa+firesb}.',limits:AXON_LIMITS+WARMER}
 },{
  id:'U08-P02-C03-T02',edition:1,topic:'The shape of a spike',lectures:[8,9],
  explanation:['On the way up, Na+ conductance wins and pulls the voltage toward the Na+ Nernst potential. Then Na+ channels inactivate, while K+ channels, which open more slowly, catch up. K+ leaves and the voltage falls. K+ channels close slowly too, so the membrane dips below rest for a while. That dip is the undershoot.',
   'The Na+ Nernst potential is a ceiling. The peak gets near it but not to it, because some K+ still leaves. Lower the Na+ outside and the ceiling drops, and the spike drops with it. Hodgkin and Katz measured this in 1949.'],
  example:{problem:'Outside Na+ is cut to half. How much should a squid axon spike shrink?',
   steps:['The ceiling moves by 58 mV × log10(0.5) = 58 × −0.30 = −17.5 mV.','In the 1952 equations the ceiling is 115 mV above rest, so it falls to 97.5 mV.','The bench spike falls from 105 to 89 mV, a drop of 16 mV.'],
   answer:'About 16 mV shorter on the bench. In 1949 the measured spikes shrank by 19 mV on average at half the sodium.'},
  sources:[hk('Equations 1 and 2, and Table 4 on sodium and spike height'),hh('Table 3 for the constants and Figure 13 for the spike'),online(NO2,2,'Sections 2.1 to 2.5')],
  versions:[
   {ask:'You halve the Na+ outside an axon. Its resting voltage barely moves. What happens to the spike?',
    right:'It is shorter, because the Na+ Nernst potential is lower.',
    wrong:[{say:'It is the same, because spikes are all-or-none.',because:'All-or-none means a stronger shock does not make a taller spike. Changing the Na+ gradient changes the ceiling.'},
     {say:'It is taller, because more Na+ channels must open.',because:'Channels do not make up for a weaker gradient. The voltage cannot pass the lower Na+ Nernst potential.'}],
    why:'The peak heads for the Na+ Nernst potential, and that depends on the Na+ outside.',clue:'What sets the ceiling for the peak?'},
   {ask:'A drug blocks the voltage-gated K+ channels only. What happens to the falling phase?',
    right:'It is slower, and the undershoot is gone.',
    wrong:[{say:'It is faster, because nothing holds the voltage up.',because:'K+ leaving is what pulls the voltage down quickly. Without it the fall is slower.'},
     {say:'It never comes, because only K+ can end a spike.',because:'K+ speeds the fall, but Na+ channels also inactivate. That alone lets the voltage come back.'}],
    why:'Na+ inactivation still ends the spike, only slowly. The undershoot needs open voltage-gated K+ channels.',clue:'Two things end a spike. Which one is left?'},
   {ask:'At the very top of a spike the voltage stops rising for an instant. What is true at that moment?',
    right:'The inward and outward currents are equal.',
    wrong:[{say:'All of the channels are closed.',because:'Many are open. The voltage pauses because the currents cancel, not because they stop.'},
     {say:'The Na+ and K+ conductances are equal.',because:'Current is conductance times driving force. K+ has a far larger push here, so equal conductances would not balance.'}],
    why:'The voltage changes only when there is net current. At the peak the net current is zero.',clue:'What must the net current be if the voltage is not changing?'}],
  cases:[
   {scene:'An axon’s Na+ Nernst potential is {ena} mV above rest. You change outside Na+ to {f}% of normal. log10({f/100}) = {log10(f/100)|2}. The new spike peaks {gap} mV below its new ceiling. Use 58 mV per tenfold ratio.',
    vary:{f:[50,126,30,70,200,20,80,156],ena:[105,109,112,115,118],gap:[5,8,10,13]},let:{s:'58*log10(f/100)'},
    asks:[{ask:'How far does the Na+ Nernst potential move?',unit:'mV',value:'s',within:1,why:'58 × {log10(f/100)|2} = {s|+0} mV.',clue:'Less Na+ outside lowers the ceiling. More raises it.',slips:[{value:'-s',because:'The size is right. Check whether there is now more or less Na+ outside.'}]},
     {ask:'Height of the new peak above rest?',unit:'mV',value:'ena+s-gap',within:1.2,why:'{ena} + ({s|+0}) − {gap} = {ena+s-gap|0} mV.',clue:'Find the new ceiling first. The peak sits below it.',
      slips:[{value:'ena+s',because:'That is the new ceiling. The peak stops short of it.'},{value:'ena-gap',because:'That is the peak with normal Na+. Move the ceiling first.'}]}]}],
  challenges:[
   {scene:'At the top of a spike the voltage is {p} mV above rest. The Na+ Nernst potential is {ena} mV above rest and the K+ one is {k} mV below rest. K+ conductance is {g} mS/cm². Ignore the leak.',
    vary:{p:[95,100,102,105],ena:[112,115,118],g:[5,10,15,20],k:[11,12,13]},let:{ik:'g*(p+k)'},
    asks:[{ask:'Outward K+ current?',unit:'µA/cm²',value:'ik',within:5,why:'{g} × ({p} + {k}) = {ik|0} µA/cm².',clue:'The push on K+ runs from its Nernst potential below rest up to the peak.',slips:[{value:'g*(p-k)',because:'The K+ Nernst potential is below rest, so the distance is the sum.'},{value:'g*p',because:'You measured from rest. Measure from the K+ Nernst potential.'}]},
     {ask:'Na+ conductance needed to balance it?',unit:'mS/cm²',value:'ik/(ena-p)',within:'ik/(ena-p)*0.03',why:'{ik|0} / ({ena} − {p}) = {ik/(ena-p)|0} mS/cm². The push on Na+ is small, so its conductance must be large.',clue:'At the peak the two currents are equal and opposite.',
      slips:[{value:'g',because:'Equal conductances do not give equal currents. Na+ has a much smaller push here.'}]}]}],
  bench:{kind:'shape',title:'Lower the ceiling',about:'The dashed trace is the starting axon. Change the sodium outside and predict the new peak.',
   controls:[{id:'sodium',label:'Outside Na+, where 100% is normal',unit:'%',values:[20,30,50,70,100,126,156,200],start:100},{id:'shock',label:'Shock',unit:'mV',values:[15,30],start:15},{id:'temp',label:'Temperature',unit:'°C',values:[6.3,18.5],start:6.3}],
   predict:{ask:'Compared with the starting spike, the peak will be',options:[{say:'At least 3 mV taller.',when:'change>=3'},{say:'At least 3 mV shorter.',when:'change<=-3'},{say:'Within 3 mV.',when:'abs(change)<3'}],
    why:'The peak changed by {change|+1} mV. Its ceiling is now {ena|1} mV above rest. Warmth matters too: it speeds up the channels that end the spike.'},
   goal:{say:'Use an outside Na+ that is not 100%.',when:'sodium!=100',hint:'You left the sodium at 100%. Change it to move the ceiling.'},
   readings:[{label:'Peak',value:'peak',digits:1,unit:'mV above rest'},{label:'Change in peak',value:'change',digits:'+1',unit:'mV'},{label:'Na+ Nernst potential',value:'ena',digits:1,unit:'mV above rest'},{label:'Peak below that ceiling',value:'below',digits:1,unit:'mV'},{label:'Undershoot',value:'dip',digits:1,unit:'mV below rest'}],
   say:'The spike peaks at {peak|1} mV above rest, {change|+1} mV from the start. The Na+ ceiling is at {ena|1} mV.',
   limits:AXON_LIMITS+WARMER+' For other sodium levels I move the Na+ Nernst potential by the 1949 rule and leave everything else alone.'}
 },{
  id:'U08-P02-C03-T03',edition:1,topic:'Recovering from a spike',lectures:[7,8,9],
  explanation:['Right after a spike no shock can start another. Most Na+ channels are inactivated and need time to recover. This is the absolute refractory period.',
   'Next comes the relative refractory period. Enough Na+ channels have recovered, but not all, and some K+ channels are still open and hold the voltage down. A stronger shock can now fire a spike, and that spike is smaller than the first.',
   'Recovery is gradual, so there is no sharp line between the two. Whether an axon fires again depends on how long you wait and on how hard you push. In a long axon the refractory stretch behind a spike also keeps it moving one way.'],
  example:{problem:'On the bench a rested axon fires at about 6.5 mV. Eight milliseconds after a 15 mV shock starts a spike, the axon needs about 34.5 mV. How much harder is it to fire?',
   steps:['Compare the two thresholds: 34.5 / 6.5 = 5.3.','A repeat of the 15 mV shock is below 34.5 mV, so it fails.','A 40 mV shock is above it, so it fires. Its peak is 92 mV, against 105 mV for the first spike.'],
   answer:'About 5 times harder. The axon is in its relative refractory period.'},
  sources:[hh('The section on the refractory period, with Figures 19 and 20'),online(NO2,2,'Section 2.9, Absolute and Relative Refractory Periods')],
  versions:[
   {ask:'Moments after a spike in a cold squid axon, even a huge shock fails to start another. Why?',
    right:'Too few Na+ channels have recovered from inactivation.',
    wrong:[{say:'The Na+ outside has been used up.',because:'One spike moves very few ions. The gradient is almost unchanged.'},
     {say:'The shock was still a little too weak.',because:'That fits the relative period, when a stronger shock works. In the absolute period no shock does.'}],
    why:'Inactivated Na+ channels cannot open, whatever the voltage. They need time first.',clue:'The spike needs Na+ channels that can open. Can they yet?'},
   {ask:'A little later the usual shock fails, but a shock several times stronger fires a smaller spike. What state is the axon in?',
    right:'Relatively refractory: some channels have recovered.',
    wrong:[{say:'Absolutely refractory: the usual shock failed.',because:'In the absolute period no shock works at all. Here a stronger one did.'},
     {say:'Fully recovered: it fired a spike.',because:'A recovered axon would fire to the usual shock, and at full height.'}],
    why:'A higher threshold and a smaller spike are the marks of partial recovery.',clue:'Would a rested axon need the stronger shock?'},
   {ask:'A spike runs along an axon away from the cell body. Its current also spreads backward. Why does it not turn around?',
    right:'The stretch behind it is still refractory.',
    wrong:[{say:'Current can only flow toward the terminal.',because:'Current spreads both ways inside the axon. The membrane behind just cannot respond yet.'},
     {say:'The axon has Na+ channels on one side only.',because:'There are channels all along the path. The ones it has just passed are inactivated.'}],
    why:'The membrane behind the spike has just fired, so its Na+ channels are inactivated. Only the membrane ahead is ready.',clue:'What has the membrane behind the spike just done?'}],
  cases:[
   {scene:'An axon cannot fire again within {r} ms of a spike, whatever the shock. Rested, it fires at {t} mV. Soon after a spike it needs {s} mV.',
    vary:{r:[1,2,4,5,8],t:[6,6.5,7,8],s:[13,20,26,35,45]},
    asks:[{ask:'Highest firing rate this allows?',unit:'spikes per second',value:'1000/r',within:1,why:'1000 ms / {r} ms = {1000/r|0} spikes per second.',clue:'How many gaps of that length fit in 1000 ms?',slips:[{value:'1/r',because:'That is spikes per millisecond. There are 1000 ms in a second.'}]},
     {ask:'How many times the resting threshold is the later one?',unit:'times',value:'s/t',within:0.1,why:'{s} / {t} = {s/t|1}.',clue:'Divide the later threshold by the resting one.',slips:[{value:'t/s',because:'That is upside down. The later threshold is the larger one.'},{value:'s-t',because:'That is the difference. The question asks how many times.'}]}]}],
  challenges:[
   {scene:'Strong shocks reach an axon every {d} ms. It ignores every shock that comes within {r} ms of a spike and fires to every other one. Its first spike comes at {s} ms.',
    vary:{d:[2,3,4,6,8,10],r:[5.5,7.5,9.5,11.5,13.5,14.5,15.5],s:[0,5,12]},let:{gap:'d*ceil(r/d)'},
    asks:[{ask:'When does the second spike come?',unit:'ms',value:'s+gap',within:0.05,why:'The first shock more than {r} ms later comes {gap} ms later: {s} + {gap} = {s+gap} ms.',clue:'Count shocks forward from a spike until one falls outside the refractory time.',slips:[{value:'s+r',because:'The axon is ready then, but it has to wait for the next shock.'},{value:'s+d',because:'That is the very next shock, and it comes too soon.'}]},
     {ask:'Firing rate, once it is going?',unit:'spikes per second',value:'1000/gap',within:1,why:'1000 / {gap} = {1000/gap|0} spikes per second.',clue:'Divide 1000 ms by the time between spikes.',slips:[{value:'1000/d',because:'That is the shock rate.'},{value:'1000/r',because:'That assumes a shock arrives the moment the axon recovers.'}]}]}],
  bench:{kind:'recovery',title:'Fire it again',about:'A 15 mV shock starts a spike at time zero. Later I give a second shock, once at 15 mV and once at your strength.',fixed:{first:15},
   controls:[{id:'delay',label:'Delay to the second shock',unit:'ms',values:[4,5,6,7,8,9,10,12,15,20],start:15},{id:'strong',label:'Your second shock',unit:'mV',values:[20,30,40,60,80],start:30}],
   predict:{ask:'Which second shocks will fire the axon again?',options:[{say:'Neither.',when:'againa+againb==0'},{say:'Only your stronger one.',when:'againa==0&againb==1'},{say:'Both.',when:'againa==1&againb==1'}],
    why:'At {delay} ms some sodium channels may still be unavailable. A stronger shock can help during partial recovery. After more time a weaker shock can work again.'},
   goal:{say:'Pick a delay where 15 mV is not enough.',when:'againa==0',hint:'At {delay} ms the axon has recovered enough for 15 mV. Try sooner.'},
   readings:[{label:'First spike',value:'first',digits:1,unit:'mV above rest'},{label:'Second peak with 15 mV',absent:'No second spike',value:'peaka',digits:1,unit:'mV'},{label:'Second peak with yours',absent:'No second spike',value:'peakb',digits:1,unit:'mV'}],
   say:'Second shock at {delay} ms. With 15 mV, {peaka|spike}. With {strong} mV, {peakb|spike}.',limits:AXON_LIMITS}
 },{
  id:'U08-P02-C03-CAP',edition:1,topic:'Rate carries the strength',lectures:[8,9],
  explanation:['Hold a steady current on an axon. With too little there is no spike, because current leaks away as fast as you add it. A little more gives one spike and then silence. More still gives a regular train.',
   'In a train, a stronger current shortens the wait between spikes. So the rate carries the strength of the input, and height does not grow with it.',
   'In this bench the spikes even shrink a little as the rate climbs, because the Na+ channels get less time to recover. Push far too hard and full spikes stop after the first.'],
  example:{problem:'On the bench 10 µA/cm² gives a spike every 14.6 ms, each 95 mV tall. Doubling the current gives one every 11.6 ms, each 90 mV tall. What changed?',
   steps:['Rate at 10 µA/cm²: 1000 / 14.6 = 68 spikes per second.','Rate at 20 µA/cm²: 1000 / 11.6 = 86 spikes per second.','Rate change: 18 more per second, or 26% up.','Height change: 95 to 90 mV, or 5% down.'],
   answer:'The rate rose by a quarter. The height did not rise at all.'},
  sources:[online(NO1,1,'Section 1.2, Features of Action Potentials'),dynamics(2,'Section 2.2.3 (Dynamics): steady current, critical current and firing rate. Its numbers are for a cortical neuron, so I use none of them here'),hh('Equations 7, 15, 16 and 26, which the bench solves')],
  further:[adrian],
  versions:[
   {ask:'You turn up the gain on an amplifier, and every spike on the screen is twice as tall. What has changed in the neuron’s message?',
    right:'Nothing. The timing and the rate are the same.',
    wrong:[{say:'It now reports a stimulus twice as strong.',because:'The spikes look bigger only on your screen. The neuron sends the same train.'},
     {say:'It now fires twice as often.',because:'Gain stretches the picture upward. It adds no spikes.'}],
    why:'The strength of the input shows in how often spikes come, not in how tall they look on a recorder.',clue:'What did the amplifier change, and what did it leave alone?'},
   {ask:'You switch on a weak steady current and leave it on. The axon fires once and then stays quiet. What does that show?',
    right:'The current can start one spike but not a train.',
    wrong:[{say:'The current must have been switched off.',because:'It is still on. The membrane has settled where the currents balance below threshold.'},
     {say:'One spike used up the axon’s Na+.',because:'One spike moves very few ions. A stronger current would give a long train.'}],
    why:'After the first spike the leftover K+ conductance and Na+ inactivation raise the threshold, and this current cannot reach it.',clue:'Is the axon as easy to fire after a spike as it was before?'},
   {ask:'A stronger input makes an axon fire faster, and its spikes get slightly shorter. How should you read that?',
    right:'The rate reports the stronger input. The height does not.',
    wrong:[{say:'The input got weaker, because the spikes shrank.',because:'Height is a poor guide. The spikes are shorter because the channels had less time to recover.'},
     {say:'The rate and the height both report a stronger input.',because:'They moved in opposite directions, so they cannot both be signs of more input.'}],
    why:'Rate rises with the input across the train. The small loss of height is a side effect of fast firing.',clue:'Which of the two moved the same way as the input?'}],
  cases:[
   {scene:'Under a steady current an axon fires {n} evenly spaced spikes. The first is at 0 ms and the last at {(n-1)*g|1} ms. Each is {h} mV tall.',
    vary:{n:[5,6,9,11,13],g:[8,10,12.5,14.6,16,20],h:[95,88,80]},
    asks:[{ask:'Time between spikes?',unit:'ms',value:'g',within:0.1,why:'{n} spikes have {n-1} gaps: {(n-1)*g|1} / {n-1} = {g} ms.',clue:'Count the gaps, not the spikes.',slips:[{value:'(n-1)*g/n',because:'You divided by the number of spikes. There is one gap fewer.'}]},
     {ask:'Firing rate?',unit:'spikes per second',value:'1000/g',within:1,why:'1000 / {g} = {1000/g|0} spikes per second.',clue:'Divide 1000 ms by the time between spikes.',slips:[{value:'n',because:'That is the count in this recording, not the rate per second.'}]}]}],
  challenges:[
   {scene:'You raise a steady current. The time between spikes falls from {a} to {b} ms. Spike height goes from {h} to {h-d} mV.',
    vary:{b:[8,9,10,12.5],a:[16,18,20,25],h:[92,95,96],d:[4,8,16]},
    asks:[{ask:'Increase in firing rate?',unit:'spikes per second',value:'1000/b-1000/a',within:1.5,why:'{1000/b|0} − {1000/a|0} = {1000/b-1000/a|0} spikes per second.',clue:'Turn each gap into a rate first. Then subtract.',slips:[{value:'1000/(a-b)',because:'You subtracted the gaps first. Turn each one into a rate before you compare.'},{value:'1000/b',because:'That is the new rate. The question asks for the increase.'}]},
     {ask:'Loss of height, as a percentage of the first height?',unit:'%',value:'100*d/h',within:0.6,why:'{d} / {h} = {100*d/h|0}%.',clue:'Divide the loss by the starting height.',slips:[{value:'100*(h-d)/h',because:'That is what remains. The question asks what was lost.'}]}]}],
  bench:{kind:'train',title:'Hold the current on',about:'Each current stays on for 200 ms on a rested axon. Compare the two trains.',
   controls:[{id:'a',label:'Current A',unit:'µA/cm²',values:[1,2,4,7,10,15,20,30,40],start:2},{id:'b',label:'Current B',unit:'µA/cm²',values:[2,4,7,10,15,20,30,40,60,100],start:4}],
   predict:{ask:'Compared with A, current B will give',options:[{say:'More spikes.',when:'countb>counta'},{say:'Fewer spikes.',when:'countb<counta'},{say:'The same number.',when:'countb==counta'}],
    why:'A gave {counta} and B gave {countb}. A weak current gives none or one, a stronger one gives a train, and a very strong one stops full spikes after the first.'},
   goal:{say:'Make A give a train of three or more, and make B stronger than A.',when:'counta>=3&b>a',hint:'A gave {counta} spikes. Raise A until it gives a train, and keep B above it.'},
   readings:[{label:'A, spikes in 200 ms',value:'counta'},{label:'B, spikes in 200 ms',value:'countb'},{label:'A, rate (0 if no train)',value:'ratea',digits:0,unit:'per second'},{label:'B, rate (0 if no train)',value:'rateb',digits:0,unit:'per second'},{label:'A, last spike height',value:'heighta',digits:1,unit:'mV'},{label:'B, last spike height',value:'heightb',digits:1,unit:'mV'}],
   say:'Current A gives {counta} spikes and current B gives {countb}. Rates: {ratea|0} and {rateb|0} per second. Last heights: {heighta|0} and {heightb|0} mV.',limits:AXON_LIMITS}
 });
 if(typeof module!=='undefined'&&module.exports)module.exports=book;
})(typeof window==='undefined'?globalThis:window);
