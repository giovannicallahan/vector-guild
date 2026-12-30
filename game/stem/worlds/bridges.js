/* Voluntary, ungraded transfer checks. Only the curriculum chooses the
   incoming fields. A missed concept links to one city without changing any
   route, star, assessment round or prerequisite in the player's journals. */
(function(w){
 'use strict';
 const exercises={
   'U12-P01':[
    [2,'A log has one line per habitat per morning. What is one observation?','A habitat on one morning','All habitats combined','The whole month','The pair of keys identifies one reading.'],
    [2,'Five devices send one record each hour. What can identify one row?','Device and hour','Hour alone','Battery level alone','Different devices can send at the same hour.']
   ],
   'U06-P05':[
    [3,'An R vector marks an unobserved height with NA. What does it mean?','No height recorded','Exactly zero','The sample mean','Missing and measured zero imply different information.'],
    [3,'Which R test marks missing values in x?','is.na(x)','x == 0','length(x)','is.na returns a logical mask, one result per element.']
   ],
   'U12-P03':[
    [3,'Mean drift is 7 in group A and 4 in B. What is the A minus B contrast?','3','−3','11','Subtract the reference group in the named order.'],
    [3,'A shift costs 9 before repair and 5 after. What is after minus before?','−4','4','14','The earlier cost is the reference.']
   ],
   'U13-P01':[
    [1,'Two identical disks look different on contrasting backgrounds. What stayed fixed?','Physical disk values','Every surrounding pixel','The reported appearance','A report can change while the target itself is constant.'],
    [1,'Which measure describes the physical tone?','Frequency in hertz','A pleasantness rating','Confidence in a judgment','Frequency is a stimulus property. The other measures are reports.']
   ],
   'U13-P02':[
    [1,'Find a striped circle. What counts as a hit?','Selecting a striped circle','Selecting any striped shape','Selecting a plain circle','The search rule requires both features.'],
    [1,'The rule is to signal only a rising tone. What is the target?','A rising tone','Any loud tone','The most frequent tone','The task defines the target, independently of salience.']
   ],
   'U13-P04':[
    [2,'An operator selects route A and arrives ten minutes late. Which item is the outcome?','The late arrival','Route B on the menu','The choice of A','The result follows the choice.'],
    [2,'A rover chooses a scan and receives a cloudy image. Which is the observed consequence?','The cloudy image','The available scan modes','The planned route','Keep alternatives and observed results separate.']
   ],
   'U14-P01':[
    [3,'Which result challenges a claim that every probe lasts 12 hours or more?','One verified 9-hour lifetime','A 13-hour lifetime','A missing log','A measured counterexample can refute a universal prediction.'],
    [3,'Which forecast can one timed observation test?','The beacon returns within six minutes','The beacon is wonderful','The beacon may return someday','A specific deadline permits a contrary observation.']
   ],
   // The city number is within the opening country of each contributing field.
   'U01-P01':[
    [1,'One row records the color, source and date of one sample. What is the observational unit?','A sample','A color','A date','Each sample contributes a row. Color and date are variables.'],
    [1,'A new table has one row per sensor, with each hour in a separate column. What does a row represent?','One sensor','One hour','One reading','Each row follows a single instrument through the hours.']
   ],
   'U03-P01':[
    [2,'A diagram shows only identical pairs of bonded atoms. Each pair contains two different elements. What is in the box?','One pure compound','One pure element','Two separate elements in a mixture','There is one type of molecule, and each molecule contains two elements.'],
    [2,'Identical red pairs share a box with separate blue atoms. Red and blue represent different elements. What is present?','A mixture of elements','One pure compound','Just one element','The red pairs and the free blue atoms are different species with no bonds between them.']
   ],
   'U03-P02':[
    [1,'An ordinary neutral carbon has a double bond to oxygen and a single bond to another carbon. How many single bonds to hydrogen complete its valence?','One','Two','Three','Bond orders already sum to three. One additional single bond makes four.'],
    [1,'A neutral carbon in an alkane has single bonds to two carbon neighbors. How many hydrogen atoms are attached?','Two','One','None','Two bonds to carbon leave two of the four bonds for hydrogen.']
   ],
   'U01-P02':[
    [2,'Four trays each contain six intact lenses. Which expression counts them all?','4 × 6','4 + 6','6 − 4','The same six objects occur once for each of four trays.'],
    [2,'A sheet has five rows of three detectors. Which change doubles the total?','Double just the rows.','Double rows and columns.','Add one column.','Changing one factor by two changes the product by two.']
   ],
   'U01-P03':[
    [1,'In the equation v = u + at, which step isolates the change due to acceleration?','Subtract u on both sides.','Subtract t from just the right side.','Divide v by u.','The same subtraction preserves equality and leaves only at on the right.'],
    [1,'A detector reports 2x + b = y. The offset b is known. Which first step removes it?','Subtract b on both sides.','Divide y by b.','Add b on both sides.','The additive inverse removes the offset without changing the solutions.']
   ],
   'U01-P04':[
    [2,'Turn a telescope through a quarter of a full circle. What angle did it sweep?','A right angle','A straight angle','Two right angles','A quarter of a full turn spans 90 degrees.'],
    [2,'A line crosses another straight line. Which pair always has equal angles?','Vertically opposite angles','Any two adjacent angles','Any two forming a straight angle','Opposite angles have the same supplement.']
   ],
   'U01-P05':[
    [3,'A ramp makes an angle θ with the floor. Its sloping length is L. Which expression gives the vertical rise?','L sin θ','L cos θ','L / sin θ','The rise is opposite θ. The ramp is the hypotenuse.'],
    [3,'A ray makes an angle θ to a surface normal. Its length is L. What is the component along the normal?','L cos θ','L sin θ','L tan θ','The adjacent side uses cosine with the reference direction.']
   ],
   'U01-P06':[
    [2,'A signal approaches 3 from both sides of a time mark, where its stored value is 8. What is its limit there?','3','8','No limit exists.','Nearby values on the two sides determine the limit.'],
    [2,'The left and right limits of a reading are 2 and 5 at the same instant. Is there a two-sided limit?','No, they differ.','Yes, their mean.','Yes, the right value.','A two-sided limit requires agreement from both sides.']
   ],
   'U01-P07':[
    [2,'One contribution is a vector u and a second is −u. What is their sum?','The zero vector','Twice u','A unit vector pointing upward','Opposite components cancel coordinate by coordinate.'],
    [2,'For a nonzero vector v, what does multiplying by −2 do?','Reverse it and double its length.','Turn it a quarter turn.','Halve its length.','The sign reverses direction. The magnitude of the factor scales length.']
   ],
   'U01-P09':[
    [2,'To disprove a claim about every positive integer, what is sufficient?','One positive integer where it fails','Many examples where it works','One negative integer where it fails','A counterexample must lie in the stated domain.'],
    [2,'Which evidence proves there exists an even prime?','The prime number 2','The prime number 3','A list of odd primes','An existential statement needs one valid witness.']
   ],
   'U02-P01':[
    [1,'A motor supplies power in watts for a measured time in seconds. What are the units of the product?','Joules','Watts per second','Newtons','A watt is a joule per second.'],
    [1,'A cart travels steadily. Which unit belongs to distance divided by elapsed time?','Meters per second','Seconds per meter','Meters per second squared','The units follow the order of the quotient.']
   ],
   'U02-P02':[
    [2,'Two bodies in thermal equilibrium remain in contact. What happens to net heat flow between them?','It is zero.','It goes to the larger body.','It doubles every second.','Equal temperatures remove the thermal driving difference.'],
    [2,'Two insulated blocks at different temperatures exchange only heat with each other. At equilibrium what must match?','Temperature','Total internal energy','Mass','The final temperature is shared even if heat capacities differ.']
   ],
   'U04-P01':[
    [1,'A cell sketch spans three copies of a scale bar marked 2 μm. What length does the sketch represent?','6 μm','3 μm','2 μm','Read the number of bar lengths, then apply the value on each bar.'],
    [1,'The whole image and its scale bar double in width. What happens to the represented cell length?','It stays the same.','It doubles.','It halves.','The length in bars stays fixed when both grow together.']
   ],
   'U04-P02':[
    [1,'Two fictional shells both show one stripe. Which conclusion follows from the drawing alone?','They share an observed trait.','They carry identical inherited variants.','Their parents were identical.','An observed pattern alone need not identify an underlying variant.'],
    [1,'A survey records the band color of each shell. What kind of record is this?','An observation of a trait','A complete record of ancestry','A rule for inheritance','A trait can be described before its cause is understood.']
   ],
   'U04-P06':[
    [3,'Surveyors watched the south meadow twice as long. What can help compare records?','Sightings per hour under similar conditions','Sightings alone','Number of pages in the notebook','Matching conditions and adjusting for observation time reduces a source of bias.'],
    [3,'A report lists no survey time for a slope in spring. How should we record its spring sighting rate?','Unknown','Zero','The same as in winter','A missing visit provides no evidence of absence.']
   ],
   'U05-P01':[
    [3,'Which part of a broadleaf plant carries a network of veins across a thin blade?','Leaf','Root','Stem','Water reaches the blade along veins that branch from larger bundles.'],
    [3,'Which feature helps match a blade section with a whole leaf?','The position of a vein in the blade','The length of the main root','The number of nodes on the stem','Veins can be traced across views of the same leaf.']
   ],
   'U05-P02':[
    [1,'A leaf loses more water than it takes in over an hour. What happens to its water reserve?','It decreases.','It increases.','It must remain constant.','The reserve supplies the difference between outflow and inflow.'],
    [1,'A leaf receives and loses the same amount of water during an interval. What changed in its water reserve?','No net change','It emptied.','It doubled.','Equal flows balance even though water is moving.']
   ],
   'U06-P01':[
    [1,'Which state must be read to step a rover forward on a grid?','Current position and direction','Color of the route marker','Total lines in the program','A step changes the current position along the current heading.'],
    [1,'Turn right and then move. What happens if you swap those commands?','The final position can change.','The end state must be identical.','Turning always moves one cell.','The move reads the heading in effect when it runs.']
   ],
   'U06-P06':[
    [1,'Which column could identify exactly one observatory record?','A unique non-null record ID','A shared station name','An optional note','A row key must distinguish each record.'],
    [1,'One station submits three observations. Which ID can repeat across those observation rows?','Station ID','Unique observation ID','A required unique row key','Many observations can refer to one station.']
   ],
   'U06-P08':[
    [1,'Which indices address a dense array containing four items with zero-based indexing?','0 through 3','1 through 4','0 through 4','Start at zero and stop before the length.'],
    [1,'An array has room at the end. Insert at the first position and preserve order. What must move?','Every existing item','Only the last item','No item','All existing items move one position toward the end.']
   ],
   'U06-P09':[
    [1,'A map with 20 sites gains 12 new links and no new sites. Which input count increased?','Number of links','Number of sites','Both counts','Site and link counts describe different parts of a graph.'],
    [1,'The planner inspects every directed link once. Which size determines the number of inspections?','Directed link count','Site label length','Chosen path length','The scan includes links it never uses.']
   ],
   'U07-P01':[
    [1,'Two probes share a location. Only one carries a sample. Which information matters for a delivery goal?','Location and cargo','Location alone','Probe color','Being at the destination without the sample cannot count as delivery.'],
    [1,'The same position permits different moves depending on fuel. What must a planning state retain?','Position and fuel','Position alone','Last screen color','Available actions depend on the remaining fuel.']
   ],
   'U07-P02':[
    [2,'A survey model predicts which images contain rings. What is the target?','The ring label','Image brightness','Camera height','The target is the output we train it to predict.'],
    [2,'A model uses color and length to predict a class. Which entry is a training target?','Known class','Measured length','Color channel','The inputs describe the item. The target supplies the desired output.']
   ],
   'U07-P03':[
    [2,'A signal of 3 enters with a weight of −2. What does this term contribute before the activation?','−6','1','6','Multiply the input by its signed weight.'],
    [2,'An input has weight zero. How does changing only that input affect the weighted sum?','It stays the same.','It always increases.','It changes sign.','Every value times zero contributes zero.']
   ],
   'U04-P05':[
    [1,'Which term describes a point closer to the body’s midline?','Medial','Lateral','Distal','Medial indicates a position toward the midline.'],
    [1,'Move a marker away from the midline toward one ear. Which direction is that?','Lateral','Medial','Anterior only','Lateral means away from the midline.']
   ],
   'U08-P01':[
    [3,'An atlas uses a rear view with no mirror reversal. Which page side represents anatomical right?','Page right','Page left','The top','The observer faces the same direction as the subject.'],
    [3,'A person faces you. Where does the subject’s left appear in an unmirrored front view?','On your right','On your left','At the top','Left and right refer to the subject.']
   ],
   'U08-P02':[
    [1,'Which part of this neuron carries its outgoing signal toward a distant target?','Axon','Nucleus','Cell body alone','The axon carries the output to terminal branches.'],
    [1,'Where do many incoming connections reach a typical branching neuron?','Dendrites','Only the far axon tip','Inside the nucleus','Dendrites provide surface for many incoming contacts.']
   ],
   'U01-P08':[
    [2,'Two traces follow the same rate rule but start at different values. What differs at time zero?','The initial condition','The time unit','The rate rule','An initial condition fixes the starting state.'],
    [2,'A trace begins at 4 and ends at 9. What is its initial value?','4','9','5','The initial value precedes every update.']
   ],
   'U06-P10':[
    [1,'The trace is sampled in milliseconds. What must be done before comparing with times in seconds?','Use the same time unit.','Round both numbers to integers.','Drop all the timestamps.','Convert one time unit into the other before comparing.'],
    [1,'Two samples are 0.01 seconds apart. What interval in milliseconds describes the same gap?','10 ms','0.01 ms','100 ms','Each second contains one thousand milliseconds.']
   ],
   'U02-P04':[
    [1,'A ray reaches a flat mirror at 20° from the normal. What is the angle of reflection from the normal?','20°','70°','40°','Incidence and reflection use the same angle to the normal.'],
    [1,'How should you draw the normal at the point of reflection?','Perpendicular to the mirror','Along the mirror','Along the reflected ray in every case','The normal is a reference line at right angles to the surface.']
   ],
   'U02-P05':[
    [2,'A signal takes four years to reach us. When did it leave the source in this frame?','Four years before reception','At reception','Four years later','Light takes time to cross a distance.'],
    [2,'In flat empty space a stationary source moves to twice its original distance between trials and stops. What happens to the light travel time for a new pulse?','It doubles.','It halves.','It stays the same.','For a fixed speed, travel time scales with distance.']
   ],
   'U09-P03':[
    [1,'Two identical small disks face us. In nearby space which one appears larger?','The nearer one','The farther one','Both always span the same angle','A smaller distance gives a bigger angle for the same width.'],
    [1,'Two small disks are equally far away and face us. Which spans the larger angle?','The wider disk','The narrower disk','Width cannot change the angle','At fixed distance a wider disk spans a larger angle.']
   ],
   'U02-P03':[
    [1,'One electron moves between two isolated collectors. What happens to their total charge?','It stays the same.','It becomes more negative.','It becomes more positive.','The same charge leaves one collector and arrives at the other.'],
    [1,'A neutral collector gains one electron. What is its new net charge?','Negative','Positive','Zero','An electron adds one negative elementary charge.']
   ]
 };
 function tasks(p,sites){
   const out=[];
   for(const source of p.bridges){
     const forms=exercises[source];if(!forms)continue;
     const id=source+'-C01-T0'+forms[0][0];
     const site=source==='U01-P01'?{p:{name:'Statistics'},topic:'Cases and variables',route:'#city/cases'}:sites.get(id);
     if(!site?.m&&!site?.route)continue;
     out.push({site,caseAt(index){
       const [,ask,right,left,other,why]=forms[index%forms.length];
       const answer=(index+Number(p.id.slice(-2))+Number(source.slice(-2)))%3;
       const choices=[left,other];choices.splice(answer,0,right);
       return {ask,choices,answer,why};
     }});
   }
   return out;
 }
 function markup(list){
   if(!list.length)return '';
   const E=w.FieldVisuals.esc;
   return `<details class="pc-skills"><summary>Check earlier skills · optional</summary>
    <p>Try one question per skill. Revisit a city if you need it. This practice does not change your record.</p>
    ${list.map(({site},j)=>`<section data-skill="${j}"><h3>${E(site.p.name)} · ${E(site.topic)}</h3><div></div></section>`).join('')}</details>`;
 }
 function bind(root,list){
   const E=w.FieldVisuals.esc;
   for(const panel of root.querySelectorAll('[data-skill]')){
     const skill=list[+panel.dataset.skill],body=panel.querySelector('div');
     function show(n){
       const q=skill.caseAt(n);
       body.innerHTML=`<p tabindex="-1">${E(q.ask)}</p>${q.choices.map((v,i)=>`<button type="button" data-pick="${i}">${E(v)}</button>`).join('')}`;
       if(n)body.firstElementChild.focus();
       for(const item of body.querySelectorAll('button'))item.onclick=()=>{
         const yes=+item.dataset.pick===q.answer;
         body.innerHTML=`<p tabindex="-1"><strong>${yes?'Ready':'Look again'}</strong> · ${E(q.why)}</p>
          ${yes?'':`<a href="${skill.site.route||'#study/'+skill.site.id}">Revisit ${E(skill.site.topic)} ›</a>`}
          <button type="button" data-again>Try another</button>`;
         body.querySelector('button').onclick=()=>show(n+1);
         body.firstElementChild.focus();
       };
     }
     show(0);
   }
 }
 w.CourseBridges=Object.freeze({tasks,markup,bind});
})(typeof window==='undefined'?globalThis:window);
