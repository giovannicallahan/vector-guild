/* Discrete Mathematics · U01-P09. Finite examples use synthetic data. Every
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
   const id='U01-P09-C0'+String(code)[0]+'-'+(code%10===4?'CAP':'T0'+code%10);
   const controls=[u,v],lines=cues.split('|');
   const pairs=vals=>controls.map(c=>Number.isInteger(vals?.[c.id])&&c.options[vals[c.id]]!==undefined?vals[c.id]:0);
   const trials=sequence.slice(1).map(([a,b])=>({values:{[u.id]:a,[v.id]:b},label:u.label+' · '+u.options[a]+' / '+v.label+' · '+v.options[b]}));
   const base='d'+code;
   const panel='<defs><radialGradient id="'+base+'" cx="22%" cy="21%" r="92%"><stop stop-color="#233850"/><stop offset=".65" stop-color="#101832"/><stop offset="1" stop-color="#050e24"/></radialGradient></defs>'+
     path('M0 0H640V360H0Z',K,1,'url(#'+base+')')+
     '<g opacity=".44">'+repeat(29,i=>disk([5+(193*i)%624,60+(137*i)%231],i%5===0?2:1,B,'none'))+'</g>'+
     seg([23,53],[617,53],D,2)+seg([23,303],[617,303],D,2);
   const index=i=>Number.isSafeInteger(i)&&i>=0?i%180:0;
   bank[id]={id,city:id,title,goal,subject:'Discrete Mathematics',lines,controls,trials,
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
 const noun=(n,s)=>n+' '+s+(n===1?'':'s');
 const slab=(x,y,w,h,color=K,s=D)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+color+'" stroke="'+s+'" stroke-width="2"/>';
 const scan=(p,x=65,w=510,y=280)=>seg([x,y],[x+w,y],D,2)+diamond([x+w*p,y],V);
 function lamps(values,p,caption='Cases'){
   const n=values.length,k=Math.min(72,535/n),start=320-(n-1)*k/2;
   return label(320,98,caption,B,24)+values.map((v,i)=>{
     const x=start+k*i,col=v?T:A;
     return slab(x-21,126,42,76,K,col)+
       (v?pin([x,164],T):diamond([x,164],A))+
       label(x,245,i+1,W,22);
   }).join('')+scan(p);
 }
 const parity=(n)=>n%2?'Odd':'Even';
 const grids=(n,k,fill,p)=>{
   const h=Math.floor(183/n),x=201-k*h/2,y=179-n*h/2;
   return slab(x-8,y-8,k*h+16,n*h+16)+repeat(n,i=>repeat(k,j=>{
     const v=fill(i,j),c=v===2?A:v===1?T:D;
     return slab(x+j*h+2,y+i*h+2,h-4,h-4,v===1?'#146475':v===2?'#814a2e':K,c);
   }))+seg([x+p*k*h,y-7],[x+p*k*h,y+n*h+7],W,2);
 };
 const pairCount=n=>n*(n-1)/2;

 // Logic
 const truth=(p,q,k)=>[p&&q,p||q,!p||q][k];
 install(11,'The signal rule','Use a truth table to test conjunction, inclusive or and implication.',
  'Two sensors send separate reports.|A gate combines their truth values.|Try a different logical rule.|Which row now breaks the promise?',
  ['If the alarm sounds, the lamp glows. Which case refutes this?','Alarm on and lamp dark','Both off','Both on','Only a true premise and false conclusion violate the implication.','Check what was promised when the alarm sounds.'],
  ['Can inclusive or hold when both signals are on?','Yes','No','Only if they alternate','An inclusive or requires at least one.','Count the active inputs.'],
  ctrl('input','A and B','Off, off','On, off','Off, on','On, on'),ctrl('rule','Rule','A and B','A or B','If A then B'),
  'A proposition has a truth value. An implication rules out a true first signal with a false second signal. Inclusive or allows both. A circle means true and a diamond means false.',
  'Keep a signal pattern and change the rule. Find the only pattern that violates the implication.',
  (a,b,p)=>{
    const x=!!(a%2),y=a>1,r=truth(x,y,b),gate=['AND','OR','IF A THEN B'][b];
    return device('Logic gate   ·   '+gate,
      seg([149,125],[320,173],B)+seg([149,225],[320,173],B)+seg([320,173],[508,173],B)+
      [[x,149,125,'A'],[y,149,225,'B'],[r,508,173,'Result']].map(([u,X,Y,s])=>
        slab(X-37,Y-34,74,68,K,u?T:A)+(u?pin([X,Y]):diamond([X,Y]))+label(X===508?X:78,X===508?244:Y+8,s)).join('')+
      disk([320,173],39,'#1b3054',V)+label(320,182,['∧','∨','⇒'][b],V,30)+pin([368+97*p,173],W),
      'Rule holds   '+yes(r),[['A',yes(x)],['B',yes(y)],['Rule',gate],['True',yes(r)]]);
  },
  [N('How many of the four input patterns satisfy “if A then B”?',3,'patterns','Only A alone violates it.','Check all four rows.'),
   Q(0,'What does B alone do to the implication?','It satisfies it.','It disproves it.','It makes A true.','The promise only restricts rows where A holds.','Was A required to happen?')],
  i=>{
    const n=18+2*i,k=2+Math.floor(i/6);
    return work('A log has '+n+' rows. In '+k+' rows A is true while B is false. Test “if A then B” on each row.',
      N('How many rows satisfy the implication?',n-k,'rows','Remove exactly the violating rows.','Look for A without B.'),
      Q(i,'Which extra observation could refute the converse?','B true and A false','Both true','Both false','The converse is if B then A.','Exchange premise and conclusion.'));
  },
  i=>{
    const a=8+i,b=4+i%4,u=a+b-2;
    return work('A is true on '+a+' records and B on '+b+'. Inclusive or holds on '+u+' records.',
      N('How many satisfy both?',a+b-u,'records','The separate counts counted each shared row twice.','Compare their sum with the union.'),
      N('How many violate if A then B?',u-b,'records','Remove B from the union to leave A alone.','The premise must hold.'),
      Q(i,'Which rule identifies exactly those violations?','A and not B','B and not A','A or B','The missing conclusion matters.','Negate the implication.'));
  },[[0,0],[1,0],[1,1],[1,2]]);

 install(12,'A witness for each','Distinguish every, some and a single shared witness.',
  'Every sensor needs a listening station.|Different stations could serve different sensors.|Look for one serving them all.|What does each claim require?',
  ['Each beacon reaches some station. Must one station hear every beacon?','No, the stations may differ.','Yes, always.','Only if no beacons exist.','Different witnesses can satisfy different rows.','Try one station per beacon.'],
  ['How can a universal claim fail?','One item violates it.','One item satisfies it.','Many examples fit.','Every item is required.','Look for an exception.'],
  ctrl('size','Beacons',2,3,4),ctrl('layout','Coverage','Separate stations','One shared','One silent beacon'),
  'Rows are beacons and columns are listening stations. A lit cell records a link. Every row needs a link for individual coverage. A single station must fill an entire column for shared coverage.',
  'Find a layout with every row served but no full column. Then test the empty row.',
  (a,b,p)=>{
    const n=a+2,edge=(i,j)=>b===1?j===0:i===j&&(b!==2||i<n-1),u=b===2?n-1:n;
    return device('Beacons × stations',grids(n,n,(i,j)=>+edge(i,j),p)+info(483,[['Served',u+' / '+n],['Shared',yes(b===1)]]),
      ['Individual links','Common station','One silent beacon'][b],[['Beacons',n],['Served',u],['Shared station',yes(b===1)],['Silent',n-u]]);
  },
  [N('Three beacons each reach only a different station. How many stations reach all three?',0,'stations','No column is full.','Each station hears one.'),
   Q(1,'Which implies that every beacon has at least one listener?','One station hears every beacon.','Some station hears some beacon.','One beacon is silent.','A common witness works for each individual.','Use the same station repeatedly.')],
  i=>{
    const n=5+i;
    return work('Each of '+n+' probes talks only to its own distinct receiver. There are no other links.',
      N('How many probes have a receiver?',n,'probes','Each has its own witness.','Read one row at a time.'),
      N('How many receivers hear every probe?',0,'receivers','Each receiver hears only one.','Check all rows in a single column.'),
      Q(i,'Which exchange fails here?','Every probe has some receiver, so one receiver hears all.','Each probe talks to a receiver.','At least one link exists.','Moving “some” outside “every” requires a common witness.','Compare separate and shared listeners.'));
  },
  i=>{
    const n=8+i,k=2+Math.floor(i/40);
    return work('There are '+n+' receivers. Each has its own exclusive group of '+k+' probes. Probes currently have one link each. Give one existing receiver links to every probe.',
      N('Minimum new links?',k*(n-1),'links','One group already reaches the chosen receiver.','Connect every other group.'),
      Q(i,'What establishes minimality?','Each unserved probe needs its own link.','There are many receivers.','A link automatically reaches every probe.','One edge can cover only one missing probe for that receiver.','Count missing contacts.'));
  });

 install(13,'The missing log','Negate quantified statements without strengthening them.',
  'Every instrument must log a reading.|Look closely for a blank record.|One gap can overturn the claim.|Does every record need to vanish?',
  ['Which negates “every station reported”?','At least one did not report.','None reported.','At least one reported.','One missing station is enough.','A negation must include all ways to fail.'],
  ['What negates “at least one signal”?','Zero signals','Exactly one signal','Two signals','A single witness would satisfy the original.','Remove every possible witness.'],
  ctrl('count','Instruments',4,6,8),ctrl('missing','Missing records',0,1,3),
  'Negating “all” gives “some fail”. Negating “some” gives “none”. Diamonds mark missing reports. A stronger opposite may omit cases where the original fails.',
  'Compare one missed record with several. Can “not all” and “some” both be true?',
  (a,b,p)=>{
    const n=4+a*2,m=[0,1,3][b];
    return device('Station log',lamps(range(n,j=>j<n-m),p,'Circle recorded  ·  Diamond missing'),
      'All reported   '+yes(!m)+'    ·    Some missed   '+yes(m),[['Expected',n],['Recorded',n-m],['Not all',yes(m)],['None',yes(m===n)]]);
  },
  [N('Six stations include one silent station. How many reported?',5,'stations','Five can still report even though the universal claim fails.','Subtract one.'),
   Q(0,'What negates “every sensor is live and calibrated”?','Some sensor is offline or uncalibrated.','All sensors are offline.','Some sensor is calibrated.','A single failed condition on a single sensor suffices.','Negate both the quantifier and the conjunction.')],
  i=>{
    const n=12+2*i,k=Math.floor(i/5)+2;
    return work('Of '+n+' instruments, '+k+' fail at least one condition. A report says every instrument is live and calibrated.',
      N('How many instruments meet both?',n-k,'instruments','The failed group already includes anyone failing both.','Take the complement.'),
      Q(i,'Which observation alone refutes the report?','A live but uncalibrated instrument','A calibrated live instrument','A full battery','Both properties must hold on each instrument.','One failed property suffices.'));
  },
  i=>{
    const k=3+i;
    return work('A log promises at least '+k+' distinct readings. Write its exact negation for integer counts.',
      N('Largest count consistent with the negation?',k-1,'readings','The promise includes equality.','Use the preceding integer.'),
      Q(i,'Which condition describes all violations?','Strictly fewer than the threshold','At most the threshold','No readings at all','Equality still meets the promise. Zero is only one possible failure.','Check both boundary values.'));
  });

 install(14,'A rule under test','Repair an ambiguous implication and identify its least counterexample.',
  'The checklist makes a sweeping promise.|A few examples seem to fit.|Extend the test to another station.|Where does the first exception appear?',
  ['Only checked instruments may run. What breaks that rule?','An unchecked instrument runs.','A checked one stays idle.','An unchecked one stays idle.','Running requires a check. Checks alone do not force operation.','Begin with a running instrument.'],
  ['Can a finite sample prove a rule for every positive integer?','No, untested inputs remain.','Yes, if it is large.','Yes, after three matches.','A bounded search alone leaves larger inputs open.','Distinguish a finite domain from a sample.'],
  ctrl('through','Last instrument',4,6,8),ctrl('unchecked','First unchecked runner',5,7,3),
  'All numbered instruments are running. Exactly the specified runner lacks a check, if inside the tested range. Exhaustion proves a claim on the full finite range only.',
  'Extend the tested range until a counterexample appears. Change the first unchecked runner.',
  (a,b,p)=>{
    const n=4+2*a,k=[5,7,3][b];
    return device('Running requires a check',lamps(range(n,i=>i+1!==k),p,'Check missing at '+k+' if in range'),
      k>n?'No failure in this range':'First failure at '+k,[['Range','1 to '+n],['Unchecked ID',k],['First failure',k<=n?k:'None in range']]);
  },
  [N('IDs one to six all run. Only ID five lacks a check. Least counterexample?',5,'ID','Runner five violates the required check.','Which item runs without clearance?'),
   Q(0,'What does passing IDs one to four establish?','The rule holds on that range.','Every later runner passes.','All checked devices run.','Exhaustion covers the tested finite set.','Keep the domain explicit.')],
  i=>{
    const k=5+i,n=k+3;
    return work('Only verified sensors may transmit. Every ID from 1 to '+n+' transmits. IDs below '+k+' are verified. All remaining IDs lack verification.',
      N('Least violating ID?',k,'ID','The threshold itself is outside the verified group.','Use the first unverified transmitter.'),
      N('How many violate the rule?',n-k+1,'sensors','Include both endpoints of the failing run.','Count from the first failure through the last ID.'),
      Q(i,'Which formal rule matches “only verified sensors may transmit”?','Transmits implies verified','Verified implies transmits','Verified exactly when transmitting','Verification is necessary.','A verified sensor may stay idle.'));
  },
  i=>{
    const k=8+i;
    return work('A team claims all positive integer inputs pass. They tested every integer from one through '+k+'. All '+k+' passed. The device specification says every larger input fails.',
      N('Using the specification, what is the smallest counterexample?',k+1,'input','All inputs through '+k+' passed. The specification makes '+(k+1)+' the first failure.','Which inputs does the specification say will fail?'),
      Q(i,'Which amended claim is proved by the tests alone?','Every tested input passes.','All but one input pass.','Every larger input fails.','The tests establish what happened through '+k+'. Only the specification describes larger inputs.','Consider just the results the team observed.'));
  });


 // Structures
 function bands(x,y,z,p){
   return disk([234,175],104,'#124152',T,3)+disk([406,175],104,'#4a3136',A,3)+
     path('M320 116A104 104 0 0 1 320 234A104 104 0 0 1 320 116Z',V,2,'#624684')+
     label(204,132,'A',T)+label(442,132,'B',A)+label(203,192,x)+label(320,184,y,W,23)+label(442,192,z)+scan(p,155,330,290);
 }
 install(21,'The shared catalog','Trace membership, intersection and union without counting a record twice.',
  'Two catalogs contain some shared records.|Move the records into matching regions.|Now compare intersection with union.|How many distinct entries remain?',
  ['A contains three items. B contains four. One belongs to both. Union size?','Six','Seven','One','Subtract the shared item once.','The same item appears in both lists.'],
  ['What belongs in the intersection?','Entries in both lists','Entries in exactly one list','All possible records','Membership in both is required.','Check both conditions.'],
  ctrl('first','Size of A',4,5,6),ctrl('common','Shared records',1,2,3),
  'A set records membership once. The violet lens is the intersection. The entire pair of disks represents the union. Region sizes are schematic. B always contains five records.',
  'Keep both list sizes fixed and change the overlap. Watch the count of distinct records.',
  (a,b,p)=>{
    const n=a+4,k=b+1;
    return device('Catalog regions',bands(n-k,k,5-k,p),'Union '+(n+5-k)+'   ·   Shared '+k,[['A',n],['B',5],['Shared',k],['A only',n-k],['B only',5-k],['Union',n+5-k]]);
  },
  [N('Five records per list, two shared. How many distinct records?',8,'records','Add both sizes and remove the duplicate count.','Trace the three regions.'),
   Q(1,'What is true if A is contained in B?','The union is B.','The intersection is empty for every A.','The union excludes A.','Every member of A already belongs to B.','Look for an A-only member.')],
  i=>{
    const a=i+6,b=4+i%4,k=1+i%3;
    return work('Two image sets contain '+a+' and '+b+' records. They share '+k+'.',
      N('Number in the union?',a+b-k,'records','Count the shared group only once.','Add sizes and correct the overlap.'),
      N('Number in exactly one set?',a+b-2*k,'records','Remove the overlap from each list.','Exclude every shared image.'),
      Q(i,'What if one list repeats an existing record?','Membership stays the same.','The union grows.','The intersection disappears.','Repeats do not change a set.','Use record identities.'));
  },
  i=>{
    const n=i+20,a=i+9,b=8+i%3,k=3+i%4;
    return work('Among '+n+' stars, A contains '+a+' and B contains '+b+'. There are '+(n-a-b+k)+' in neither set.',
      N('How many lie in both?',k,'stars','Find the union from the outside count. Compare it with the sum.','Work backward through inclusion and exclusion.'),
      N('How many lie in A alone?',a-k,'stars','Remove common stars from A.','Use the intersection.'),
      Q(i,'Which input fixes the complement meaning?','The specified universe of stars','Only the overlap','The order of the sets','“Neither” is measured against the entire population.','Locate the boundary.'));
  });

 install(22,'The relation board','Check reflexivity, symmetry and transitivity with a grid of ordered pairs.',
  'Each row starts a possible link.|Each column names its destination.|Look across the diagonal for reversals.|Can two links force a third?',
  ['A relation includes (1,2) and (2,3). Which pair does transitivity require?','(1,3)','(3,1)','(2,1)','Compose the ordered steps.','Follow the middle item.'],
  ['How does symmetry appear in a relation table?','Matching cells across the diagonal','Only a full bottom row','Only one lit cell','Swapping coordinates reverses each pair.','Reflect row and column.'],
  ctrl('items','Labels',3,4,5),ctrl('relation','Relation','Equal','Strictly below','At most one apart'),
  'Rows give the first label and columns the second. A full diagonal means reflexive. Mirrors across it mean symmetric. Transitivity requires a direct pair whenever two pairs chain.',
  'Compare equality with strict order. Then find a symmetric relation that fails the chain test.',
  (a,b,p)=>{
    const n=a+3,R=(x,y)=>[x===y,x<y,Math.abs(x-y)<=1][b];
    const pairs=sum(range(n,i=>sum(range(n,j=>+R(i,j)))));
    return device(['Equality','Smaller row than column','At most one apart'][b],grids(n,n,(i,j)=>+R(i,j),p)+info(487,[['Labels',n],['Pairs',pairs]]),
      'Symmetric '+yes(b!==1)+'  ·  Transitive '+yes(b!==2),[['Labels',n],['Rule',['Equal','Below','Nearby'][b]],['Pairs',pairs],['Reflexive',yes(b!==1)],['Symmetric',yes(b!==1)],['Transitive',yes(b!==2)]]);
  },
  [N('On four labels, how many ordered pairs does equality contain?',4,'pairs','Each label relates to itself alone.','Count diagonal cells.'),
   Q(2,'Why does “at most one apart” fail transitivity on labels 1, 2, 3?','The outer labels are two apart.','The diagonal is full.','Adjacent links reverse.','The chain through two has no direct endpoint link.','Try the two adjacent steps.')],
  i=>{
    const n=i+4;
    return work('For labels 1 through '+n+', include (x, y) precisely when x is less than y.',
      N('How many ordered pairs?',pairCount(n),'pairs','Each pair of different labels contributes one direction.','Count cells above the diagonal.'),
      Q(i,'Which property holds?','Transitivity','Symmetry','Reflexivity','A strict increase followed by another is a strict increase.','Follow two rising steps.'));
  },
  i=>{
    const n=i+4;
    return work('On '+n+' consecutive integers, relate two labels when they differ by at most one. Include both directions and all loops.',
      N('Number of ordered pairs?',n+2*(n-1),'pairs','Add one loop per item and both directions for each gap.','Count neighboring positions first.'),
      N('Distinct ordered endpoint pairs at distance two?',2*(n-2),'pairs','Every consecutive triple contributes a forward and reverse pair.','Slide a three-item window.'),
      Q(i,'What do those endpoint pairs witness?','A failure of transitivity','A failure of reflexivity','A failure of symmetry','Two allowed links can connect endpoints that do not directly relate.','Test a two-step chain.'));
  });

 function links(n,edges,p,chosen=[]){
   const y=j=>90+170*j/(n-1),pos=(x,i)=>[x,y(i)];
   return edges.map(([i,j],k)=>{
     const l=pos(190,i),r=pos(448,j),active=chosen.includes(k),c=active?T:chosen.length?D:B;
     return seg(l,r,c,active?7:3)+(!chosen.length||active?diamond([190+258*p,l[1]+p*(r[1]-l[1])],A):'');
   }).join('')+repeat(n,i=>pin(pos(190,i))+diamond(pos(448,i))+label(126,y(i)+8,i+1)+label(513,y(i)+8,String.fromCharCode(65+i)));
 }
 install(23,'The return map','Distinguish one output per input from a reversible assignment.',
  'Each record needs one return label.|Two records now share a destination.|A second label has gone unused.|Can every arrow be reversed uniquely?',
  ['Can two inputs share an output in a function?','Yes, if each input has one output.','No, never.','Only if an input has two outputs.','A function restricts the outputs for each input.','Read arrows from left to right.'],
  ['What makes a function bijective?','Every target has exactly one source.','Some target is unused.','One source reaches every target.','Each target can then be reversed uniquely.','Trace every arrow backward.'],
  ctrl('labels','Source and target size',3,4,5),ctrl('layout','Assignment','Identity','Merge last two','Rotate one step'),
  'Numbers are source records and letters are targets. A function assigns one target per source. An injection avoids repeated targets. A surjection uses all targets. A bijection does both.',
  'Merge two outputs, then repair the assignment by cycling the labels.',
  (a,b,p)=>{
    const n=a+3,edges=range(n,i=>[i,b===0?i:b===1?Math.min(i,n-2):(i+1)%n]);
    return device(['Straight map','Two sources meet','One-step rotation'][b],links(n,edges,p),'Bijective   '+yes(b!==1),
      [['Targets',n],['Outputs in order',edges.map(e=>String.fromCharCode(65+e[1])).join(', ')],['Function','Yes'],['Injective',yes(b!==1)],['Surjective',yes(b!==1)]]);
  },
  [N('Four sources each map once. Two share A and the others reach B and C. Among targets A to D, how many are unused?',1,'targets','Only D lacks a source.','List the image.'),
   Q(0,'Why can that function not be inverted uniquely?','A has two possible sources.','Every source uses one arrow.','Labels are letters.','Reversing the arrows makes A ambiguous.','Read the arrows backward.')],
  i=>{
    const n=5+i;
    return work('A function maps '+n+' inputs to equally many targets. Exactly two inputs share one target. All remaining outputs are distinct and different from that target.',
      N('Number of distinct outputs?',n-1,'targets','The one collision costs a single distinct value.','Count the pair once.'),
      Q(i,'Which change creates a bijection?','Redirect one colliding arrow to the unused target.','Add a second arrow from one input.','Merge another pair.','This repairs the repeated and missing values simultaneously.','Look for an empty destination.'));
  },
  i=>{
    const n=5+i;
    return work('Of '+n+' records, a first map merges exactly one pair and keeps every other output distinct. A second map gives every intermediate value a distinct final label.',
      N('How many distinct final labels occur?',n-1,'labels','An injective second map preserves the intermediate count.','Identify the first image.'),
      Q(i,'Can a later function undo the original collision using only the shared value?','No, identical inputs give identical outputs.','Yes, if there are enough labels.','Yes, by rearranging the output list.','No later function receives the missing distinction.','Trace both records through the same value.'));
  });

 install(24,'Archive partitions','Build equivalence classes by grouping records with identical labels.',
  'Each observation carries a station label.|Group every matching pair of records.|Now merge two station labels.|Which new pairs must appear together?',
  ['Records have the same station when their station labels match. Is each record related to itself?','Yes','No','Only for repeated stations','An item matches its own label.','Compare a label with itself.'],
  ['Can two different equivalence classes overlap?','No, shared membership would merge them.','Yes, if both are large.','Only at one record.','A shared member links both groups by transitivity.','Follow links through the shared record.'],
  ctrl('first','First group size',2,3,4),ctrl('policy','Grouping','Separate','Merge first two','One combined group'),
  'Same-label pairs include both directions and self-pairs. Each filled diagonal block represents a class. Equal labels make the relation reflexive, symmetric and transitive.',
  'Merge labels. Identify the off-diagonal pairs forced by a shared label.',
  (a,b,p)=>{
    const n=a+5,g=[[a+2,2,1],[a+4,1],[n]][b],ids=g.flatMap((len,j)=>range(len,()=>j)),pairs=sum(g.map(k=>k*k));
    return device('Same-label pairs',grids(n,n,(i,j)=>ids[i]===ids[j]?1+ids[i]%2:0,p)+info(494,[['Classes',g.length],['Pairs',pairs]]),
      'Group sizes   '+g.join(' + '),[['First size before merge',a+2],['Class sizes',g.join(', ')],['Ordered pairs',pairs],['Items',n]]);
  },
  [N('Two classes of sizes three and two give how many ordered same-class pairs including loops?',13,'pairs','A class of size k gives k² ordered pairs.','Add both square blocks.'),
   Q(1,'What changes when the labels merge?','Every cross-class pair is added.','Only self-pairs remain.','Existing pairs vanish.','All items now share one label.','Fill both off-diagonal blocks.')],
  i=>{
    const a=i+3,b=2+i%4;
    return work('A partition has two classes of sizes '+a+' and '+b+'. Relate records exactly when their labels match. Count ordered pairs including self-pairs.',
      N('Pairs before merging?',a*a+b*b,'pairs','Count each square block.','Both coordinates may be any member of one class.'),
      N('Additional pairs if both labels merge?',2*a*b,'pairs','Each cross pair works in two directions.','Count both off-diagonal blocks.'),
      Q(i,'Which property forces these new links when one cross link is added to an equivalence relation with symmetry retained?','Transitivity','Reflexivity alone','Distinct label names','Within-class links extend a bridge to every member.','Follow a chain across the bridge.'));
  },
  i=>{
    const n=5+i,k=2+i%4;
    return work('A catalog contains '+n+' records under one label. Split off '+k+' under a fresh label. Equality of labels determines relatedness.',
      N('Ordered pairs removed?',2*k*(n-k),'pairs','Both rectangular cross blocks disappear.','Subtract the two new squares from the old one.'),
      N('Remaining related ordered pairs including loops?',k*k+(n-k)**2,'pairs','Count each retained square separately.','Keep the diagonal.'),
      Q(i,'What certifies that the result is still a partition?','Two nonempty disjoint classes cover every record.','Both classes have the same size.','The total pair count is fixed.','A class split keeps each record in exactly one class.','Check membership and coverage.'));
  });

 // Proof
 function rack(n,groups,p){
   const y=j=>181+(j-(groups.length-1)/2)*57,x=i=>207+42*i;
   return groups.map((g,j)=>label(91,y(j)+9,'Bay '+(j+1),B,23)+repeat(n,i=>slab(x(i)-16,y(j)-18,32,36,K,D)+(i<g?pin([x(i),y(j)]):''))+
     (g>n?diamond([x(n),y(j)]):'')).join('')+scan(p,183,350,292);
 }
 install(31,'Two unpaired lights','Build a direct proof from arbitrary integer representations.',
  'Pair the lights along each track.|One light remains on each side.|Bring those two loose lights together.|Would this work for every odd pair?',
  ['What is the sum of two odd integers?','Even','Odd','It depends on their order.','Each odd integer contributes one spare unit. Together the two spares form a pair.','Group units by twos.'],
  ['Which represents every odd integer?','2k + 1 for integer k','2k for integer k','Only 1 and 3','Odd integers lie one above an even integer.','Allow negative k too.'],
  ctrl('first','Pairs on A',1,2,3),ctrl('second','Pairs on B',2,3,4),
  'Write arbitrary odd integers as 2a + 1 and 2b + 1. Their sum is 2(a + b + 1). The factorization proves evenness for all integer a and b. The lamps illustrate nonnegative choices.',
  'Change both pair counts and track the spare pair formed when rows combine.',
  (a,b,p)=>{
    const u=a+1,v=b+2;
    const row=(n,y,s)=>label(66,y+9,s)+repeat(n,i=>slab(124+78*i,y-23,67,46)+pin([143+78*i,y])+pin([171+78*i,y]))+
      diamond([140+78*n+(530-140-78*n)*p,y+(y<180?164-y:196-y)*p]);
    return device('Pair the spare lights',row(u,125,'A')+row(v,235,'B')+label(526,114,'+ 1 pair',A,22),
      (2*u+1)+' + '+(2*v+1)+' = 2 × '+(u+v+1),[['Pairs A',u],['Pairs B',v],['Spare units',2],['Combined pairs',u+v+1]]);
  },
  [N('An odd row has three pairs and one spare. Another has four pairs and one spare. Combined pairs?',8,'pairs','Seven existing pairs gain one extra.','Pair the two spares.'),
   Q(0,'Which proves the general claim?','Factor the arbitrary sum as twice an integer.','Test the first hundred pairs.','Draw one larger row.','A general identity covers every allowed input.','Keep both variables free.')],
  i=>{
    const a=i+2,b=2+i%5;
    return work('Two odd counts are 2a + 1 and 2b + 1 with a = '+a+' and b = '+b+'.',
      N('Half their sum?',a+b+1,'pairs','Factor out two after joining the spares.','Include the extra pair.'),
      Q(i,'Why does the argument extend to arbitrary integer a and b?','a + b + 1 is always an integer.','The two counts must match.','The example is large.','Integers are closed under addition.','Identify the remaining factor.'));
  },
  i=>{
    const n=3+i;
    return work('A designer claims every product of consecutive integers is even. Consider '+n+' and its successor.',
      N('Half their product?',n*(n+1)/2,'units','Divide the even member by two, then multiply.','Identify which member is even.'),
      Q(i,'Which direct argument covers every integer start?','One factor is always even.','Both factors are odd.','All products are positive.','Consecutive integers have different parities.','Split on the starting parity.'));
  });

 install(32,'The crowded rack','Derive a contradiction from a supposed capacity limit.',
  'A rack has several numbered bays.|Imagine every bay respects its limit.|One more instrument arrives for storage.|Can the proposed limit still hold?',
  ['Seven items fill three bays. Must some bay hold at least three?','Yes','No','Only if items are identical.','At most two per bay would allow six.','Assume every bay has at most two.'],
  ['What finishes a proof by contradiction?','A conflict forced by the negated claim','One convenient example','Repeating the original claim','The opposite assumption cannot coexist with the facts.','Locate two incompatible requirements.'],
  ctrl('bays','Bays',2,3,4),ctrl('extra','Items beyond two per bay',0,1,2),
  'Distribute items as evenly as possible. If every bay had at most two, total capacity would be twice the bay count. Any larger stock forces at least one third item, regardless of the layout.',
  'Change the number of bays. Add one beyond the bound and find the forced overlap.',
  (a,b,p)=>{
    const n=2+a,loads=range(n,i=>2+Number(i<b));
    return device(sum(loads)+' items   ·   Limit two each',rack(2,loads,p)+label(484,187,'◆ excess',A,23),
      'All within limit   '+yes(!b),[['Bays',n],['Items',sum(loads)],['Loads',loads.join(', ')],['Capacity at two each',n*2]]);
  },
  [N('Four bays hold nine items. Smallest achievable maximum load?',3,'items','Two each holds only eight. Loads three, two, two, two work.','Prove a lower bound, then attain it.'),
   Q(1,'What contradicts “at most two in each bay”?','Total capacity would be eight.','A bay can have one item.','Items have labels.','Eight cannot cover nine.','Sum the alleged limits.')],
  i=>{
    const n=4+i,k=3+i%4;
    return work('Assign '+(n*k+1)+' items to '+n+' bays. Someone claims every bay can hold at most '+k+' items while storing them all.',
      N('Capacity under that claim?',n*k,'items','Sum the alleged upper bounds.','Multiply bays by proposed limit.'),
      N('Smallest possible maximum load?',k+1,'items','One extra item forces a larger bay load. An even split meets it.','Distribute the excess.'),
      Q(i,'What proves the claim false?','The required total exceeds that capacity.','One attempted layout failed.','Bay names differ.','The upper bound applies to every layout.','Compare supply with capacity.'));
  },
  i=>{
    const n=i+3,k=2+Math.floor(i/30);
    return work('There are '+n+' data categories. Each new record goes into one category. Force some category to contain at least '+(k+1)+' records regardless of assignment.',
      N('Fewest records that guarantee this?',n*k+1,'records','Each category can hold one less than the target before anything is forced.','Add one beyond that capacity.'),
      Q(i,'What shows one fewer may fail?','Give every category the same target-minus-one load.','Use only the first category.','Leave all categories empty.','This layout reaches the largest total avoiding the target.','Give an explicit arrangement.'));
  });

 function layer(n,p,tri=false){
   const d=Math.floor(202/n),x=322-d*n/2,y=180-d*n/2;
   return repeat(n,i=>repeat(tri?i+1:n,j=>{
     const fresh=i===n-1||(!tri&&j===n-1);
     return slab(x+j*d+2,y+i*d+2,d-4,d-4,fresh?'#79462e':'#11465d',fresh?A:T);
   }))+seg([x+n*d*p,y-5],[x+n*d*p,y+n*d+5],W,2);
 }
 install(33,'The next layer','Distinguish a proved base case from a valid induction step.',
  'Start with one square panel.|Add a border along two sides.|Watch the corner join both strips.|What makes the argument continue forever?',
  ['How many tiles grow a three-by-three square to four-by-four?','Seven','Six','Eight','Two strips of three and one corner add seven.','Count the corner once.'],
  ['Does a valid induction step alone prove all cases?','No, a base case is needed.','Yes, always.','Only for large numbers.','The step transfers truth from an established case.','Where does the chain begin?'],
  ctrl('side','Old side',2,3,4),ctrl('corner','Corner count',1,0,2),
  'A square of side n grows by 2n + 1 cells. For the odd-sum identity, start with one cell. Assuming the n-stage count is n², the next layer gives n² + 2n + 1 = (n + 1)².',
  'Compare the physical border with a log that omits or duplicates the corner.',
  (a,b,p)=>{
    const n=a+2,c=[1,0,2][b];
    return device('Corner logged '+c+' time'+(c===1?'':'s'),layer(n+1,p)+label(93,180,'Old '+n*n,T,23)+label(545,180,'New '+(2*n+1),A,23),
      'Logged total '+(n*n+2*n+c)+'   ·   True total '+(n+1)**2,[['Old side',n],['Log corner count',c],['Actual addition',2*n+1],['Logged addition',2*n+c],['Log matches border',yes(c===1)]]);
  },
  [N('A square grows from side four to five. New cells?',9,'cells','Add two strips of four and one corner.','Count the corner once.'),
   Q(2,'Which statement is assumed during the induction step?','The count through n is n².','The next case is already true.','All cases fail.','Use the current case to establish the next.','Avoid assuming the goal.')],
  i=>{
    const n=i+4;
    return work('A square has side '+n+' cells. Extend its right and bottom edges to increase the side by one.',
      N('New cells including the shared corner?',2*n+1,'cells','The two old-length strips need one corner.','Use the difference of squares.'),
      Q(i,'What completes the proof for all positive side lengths?','Verify side one and prove the step for arbitrary n.','Check just this new square.','Assume every next case.','Base and propagation together cover the positive integers.','Identify the start and step.'));
  },
  i=>{
    const n=5+i;
    return work('A faulty log starts at side one with two cells. Every later update uses the correct odd border size. Inspect side '+n+'.',
      N('Logged count?',n*n+1,'cells','The initial extra cell survives every equal increment.','Compare the two sequences.'),
      Q(i,'Why does the correct update fail to repair the formula?','The base case is wrong.','No induction step exists.','Squares need even borders.','A valid step carries an initial discrepancy forward.','Check the first value.'));
  });

 install(34,'An expanding staircase','Prove a recurrence identity by checking its start and the difference of successive terms.',
  'A staircase grows row by row.|Every row extends one tile farther.|Compare the total with a formula.|Where must an induction proof begin?',
  ['Each stage adds its stage number, starting at zero tiles before stage one. Total after stage three?','Six','Three','Nine','Add one, two and three.','Read the rows.'],
  ['What must a candidate formula match?','The start and every update','Only the first update','Only the last observed total','Equal increments can hide an incorrect initial value.','Compare two parallel sequences.'],
  ctrl('stage','Last stage',3,4,5),ctrl('shift','Initial extra tiles',0,1,3),
  'A stage n adds n tiles to the previous count. Starting at zero gives n(n + 1)/2. The formula starts at zero and its next difference is n + 1. A nonzero initial reserve adds the same constant at every stage.',
  'Change only the reserve. Does the newest row still verify the same update?',
  (a,b,p)=>{
    const n=a+3,k=[0,1,3][b],base=pairCount(n+1);
    return device('Staircase   ·   Stage '+n,layer(n,p,true)+label(100,142,'Reserve',B,23)+repeat(k,j=>diamond([65+j*35,189])),
      'Rows '+base+'   ·   With reserve '+(base+k),[['Stage',n],['Reserve',k],['Latest addition',n],['Total',base+k]]);
  },
  [N('Starting with three tiles, add rows one through four. Final count?',13,'tiles','Three plus ten makes thirteen.','Count the reserve once.'),
   Q(0,'What is the required difference from stage n to n + 1?','n + 1','n','The initial reserve','The new row alone adds n + 1.','Read the update index.')],
  i=>{
    const n=4+i,k=2+i%4;
    return work('At stage zero there are '+k+' tiles. Stage j adds j tiles. Test the formula initial reserve plus n(n + 1)/2 at stage '+n+'.',
      N('Total at that stage?',k+pairCount(n+1),'tiles','Add the reserve to the triangular count.','Pair the first and last rows.'),
      N('Difference to the next stage?',n+1,'tiles','The next row has one more than the current index.','Read the next index.'),
      Q(i,'Which argument proves the formula for every stage?','Check stage zero and derive the next difference for arbitrary n.','Check all stages displayed.','Confirm the reserve alone.','The step propagates the verified start.','Use induction.'));
  },
  i=>{
    const n=4+i,k=2+i%4;
    return work('A sequence starts at '+k+' at stage zero. Each stage j adds twice j. A colleague proposes n(n + 1) with no constant. Audit stage '+n+'.',
      N('True value?',k+n*(n+1),'units','Double the triangular sum and add the starting value.','Keep the reserve separate.'),
      N('True minus proposed?',k,'units','Equal update sizes preserve the initial gap.','Compare stage zero.'),
      Q(i,'Which test catches the error immediately?','Substitute zero into the candidate.','Compare only successive differences.','Check that totals increase.','The candidate has correct differences but misses the base.','Start at the first stage.'));
  });

 // Counting
 install(41,'A branching plan','Decide whether choices are alternatives or consecutive stages.',
  'Pick one station for the observation.|Now pick one filter there.|A separate route needs no filter.|Which choices add and which multiply?',
  ['Two stations each offer three filters. How many station and filter pairs?','Six','Five','Three','Each station branches to three choices.','Group the leaves by station.'],
  ['When can we add counts directly?','Alternatives do not overlap.','Every choice requires a second stage.','One option appears in both lists.','Each outcome must appear exactly once.','Check whether categories overlap.'],
  ctrl('stations','Stations',2,3,4),ctrl('filters','Filters each',2,3,4),
  'Choose one station and one filter available there. Every station has the full list. One separate direct observation bypasses both choices. Distinct plans retain the station and filter identities.',
  'Add a station or add one filter per station. Compare the increase while the direct plan stays separate.',
  (a,b,p)=>{
    const n=a+2,k=b+2,h=188/n;
    return device('One direct option',repeat(n,i=>{
      const y=72+(i+.5)*h;
      return seg([130,166],[283,y],B,3)+repeat(k,j=>{
        const v=y+(j-(k-1)/2)*h/k;
        return seg([283,y],[484,v],D,2)+disk([484,v],Math.min(7,h/k*.37),T,K);
      })+pin([283,y]);
    })+seg([130,166],[130,262],A)+diamond([130,262])+pin([130,166],B)+scan(p,145,351,288),
      n+' × '+k+' + 1 = '+(n*k+1),[['Stations',n],['Filters each',k],['Paired plans',n*k],['All plans',n*k+1]]);
  },
  [N('Three stations each offer four filters. Include one extra direct plan. Total?',13,'plans','The pairs give twelve. Add the disjoint extra.','Multiply first.'),
   Q(0,'What if some stations lack filters?','Add the available counts station by station.','Always multiply by four.','Count only the fullest station.','Each branch may have a different number of leaves.','Draw the tree.')],
  i=>{
    const n=4+i,k=2+Math.floor(i/35),r=i%2+2;
    return work('Choose one of '+n+' stations and one of '+k+' filters there. Alternatively choose from '+r+' separate direct plans.',
      N('All distinct plans?',n*k+r,'plans','Add the separate direct plans to the station-filter product.','Separate stages and alternatives.'),
      Q(i,'Why multiply the first two counts?','Every station supports every filter.','Stations and filters are competing alternatives.','Direct plans need filters.','Each first choice has the same second-stage options.','Count leaves per station.'));
  },
  i=>{
    const n=6+i,r=2+i%4;
    return work('A network has '+n+' observatories. Exactly '+r+' offer five modes each. The remaining observatories offer two each. A plan selects one site and one of its modes.',
      N('Number of plans?',5*r+2*(n-r),'plans','Add the products from the two disjoint categories.','Count the smaller branches too.'),
      Q(i,'Why would multiplying all sites by five fail?','It counts modes missing at some sites.','It excludes every five-mode site.','It always undercounts.','Unavailable leaves are invalid.','Inspect a two-mode site.'));
  });

 install(42,'An ordered pair','Distinguish assigned roles from an unordered selection.',
  'Select two distinct observation sites.|Assign one to lead the survey.|Now forget which site was first.|How many plans became duplicates?',
  ['Select two distinct sensors from three with no roles. How many pairs?','Three','Six','Nine','Each unordered pair has two orders.','Pair AB with BA.'],
  ['When should order matter?','The first and second roles differ.','Both roles are interchangeable.','Both sensors have a name.','An assignment changes if different jobs exchange owners.','Try exchanging the two choices.'],
  ctrl('count','Choices',3,4,5),ctrl('role','Roles','Ordered','No order','Ordered, reuse allowed'),
  'Rows are first choices and columns are second choices. Distinct ordered pairs omit the diagonal. Removing order keeps one triangle. A diagonal becomes possible only with reuse.',
  'Compare both triangles, a single triangle and the whole grid.',
  (a,b,p)=>{
    const n=3+a,k=[n*(n-1),pairCount(n),n*n][b];
    return device(['Distinct roles','Interchangeable roles','Reuse permitted'][b],grids(n,n,(i,j)=>+(b===2||(b===1?i<j:i!==j)),p)+info(485,[['Choices',n],['Plans',k]]),
      'Grid size   '+n+' × '+n,[['Choices',n],['Order matters',yes(b!==1)],['Reuse',yes(b===2)],['Plans',k]]);
  },
  [N('How many unordered pairs from five distinct sites without reuse?',10,'pairs','Twenty ordered pairs come in reverse pairs.','Use the upper triangle.'),
   Q(2,'Why divide by two?','Exactly two orders represent each pair.','Each pair repeats one site.','The grid has two axes.','Distinct sites can exchange roles.','Count copies of one selection.')],
  i=>{
    const n=4+i;
    return work('From '+n+' distinct telescopes first choose a lead and a different backup, then compare with a pair that has no roles.',
      N('Ordered assignments?',n*(n-1),'plans','One fewer choice remains after the lead.','No reuse.'),
      N('Pairs without roles?',pairCount(n),'pairs','Group reverse orders together.','How many orders per pair?'),
      Q(i,'What changes when roles disappear?','Exchanging the two members preserves the plan.','Reuse becomes mandatory.','One telescope must leave.','The chosen set stays the same.','Reverse the list.'));
  },
  i=>{
    const n=5+i;
    return work('Choose three distinct instruments from '+n+' to form one unordered kit.',
      N('Possible kits?',n*(n-1)*(n-2)/6,'kits','Divide the ordered count by six.','Count all orders of three chosen items.'),
      Q(i,'Why divide by six?','Each kit appears in six orders.','Six items are discarded.','Only six instruments work.','Three first choices and two second choices order any given trio.','Fix one kit and list its orders.'));
  });

 install(43,'Two survey flags','Use inclusion and exclusion to correct overlapping counts.',
  'Two flags mark interesting observations.|Some observations carry both flags.|Count each observation only once.|Which records lie outside both groups?',
  ['Five red flags and six blue include two double flags. How many records carry either?', 'Nine','Eleven','Thirteen','The two shared records were counted twice.','Subtract the overlap once.'],
  ['What does “neither” require?','Both flags absent','Exactly one flag','Both flags present','Negate the inclusive union.','Look outside both disks.'],
  ctrl('red','First flag',5,6,7),ctrl('shared','Both flags',1,2,4),
  'Among fifteen records, six carry the second flag. A union counts at least one flag. Subtract the doubly counted intersection once. Subtract this corrected total from fifteen to get neither.',
  'Increase the overlap without changing the flag totals. Check the outside count.',
  (a,b,p)=>{
    const n=a+5,k=[1,2,4][b],u=n+6-k;
    return device('Fifteen observations',bands(n-k,k,6-k,p),'Either '+u+'   ·   Neither '+(15-u),[['Flag A',n],['Flag B',6],['Both',k],['Either',u],['Neither',15-u]]);
  },
  [N('Among fifteen records, seven carry A and six carry B. Four carry both. How many carry neither?',6,'records','The union contains nine. Subtract from fifteen.','First remove the duplicate count.'),
   Q(1,'What if the sets are disjoint?','Their counts add directly.','The smaller count disappears.','The total always equals fifteen.','The overlap correction becomes zero.','No record appears twice.')],
  i=>{
    const n=28+i,a=9+i,b=7+i%5,k=2+i%4;
    return work('Among '+n+' spectra, '+a+' have flag A and '+b+' have B. Exactly '+k+' have both.',
      N('At least one flag?',a+b-k,'spectra','Remove the common group once.','Compute the union.'),
      N('Neither?',n-a-b+k,'spectra','Subtract the corrected union.','The outside and union cover everything.'),
      Q(i,'Why subtract the overlap only once?','Each shared item must retain one count.','Shared items are invalid.','Only B matters.','Two initial counts become one.','Follow a single shared item.'));
  },
  i=>{
    const a=12+i,k=2+i%3;
    return work('Three flags each mark '+a+' objects. Each pairwise overlap contains '+(k+2)+' objects including the '+k+' that carry all three.',
      N('How many distinct objects have at least one flag?',3*a-3*(k+2)+k,'objects','Add three list sizes, subtract three pair overlaps and restore the triple intersection.','Trace the triple records through each correction.'),
      Q(i,'Why restore the triple group?','It was added three times and subtracted three times.','It was never in the lists.','It should count three times.','Each triple record still needs one count.','Check its net weight.'));
  });

 install(44,'Reversible baselines','Count undirected plans while handling assignments fixed by reversal.',
  'A survey baseline connects two stations.|Reverse the direction of the drawing.|Some plans remain unchanged by reversal.|Which plans should count just once?',
  ['Does swapping the endpoints change an undirected baseline?','No','Always','Only if both are named','Undirected links have no designated start.','Compare AB with BA.'],
  ['Why can dividing every ordered count by two fail with repeated sites?','A repeated pair is its own reversal.','Every pair has three orders.','Names can disappear.','A fixed pair was listed only once.','Reverse AA.'],
  ctrl('sites','Sites',3,4,5),ctrl('policy','Permitted solo checks','None','First site only','All sites'),
  'A plan is an undirected pair of distinct sites or a permitted solo check. One triangle of the grid represents ordinary pairs. Each allowed diagonal cell contributes one fixed plan.',
  'Count reverse pairs once. Enable solo checks and inspect the diagonal.',
  (a,b,p)=>{
    const n=a+3,f=[0,1,n][b];
    return device('Plans up to reversal',grids(n,n,(i,j)=>i<j?1:i===j&&i<f?2:0,p)+info(494,[['Pairs',pairCount(n)],['Solo',f]]),
      'Total '+(pairCount(n)+f),[['Sites',n],['Ordinary pairs',pairCount(n)],['Solo checks',f],['Total',pairCount(n)+f]]);
  },
  [N('Four sites allow every baseline and four solo checks. Total plans?',10,'plans','Six distinct pairs plus four fixed plans.','Separate the diagonal.'),
   Q(0,'Which part is halved?','Ordered pairs of different sites','Solo checks','All entries including the diagonal','Two distinct endpoints admit two orders.','Look off the diagonal.')],
  i=>{
    const n=i+5,f=2+i%4;
    return work('A network has '+n+' sites. Every pair of different sites can be checked in either order with identical results. Exactly '+f+' sites also permit solo checks.',
      N('Distinct plans including solo checks?',pairCount(n)+f,'plans','Halve only the ordered distinct pairs. Add each permitted solo.','Separate fixed and reversed cases.'),
      N('How many plans stay identical as ordered records after reversal?',f,'plans','Only the solo records are fixed.','Compare ordered endpoints.'),
      Q(i,'Which argument justifies the count?','Each ordinary pair has two orders and each solo one.','Every record has two orders.','All pairs collapse into one.','The allowed records fall into disjoint reversal groups.','Count group sizes.'));
  },
  i=>{
    const n=i+5;
    return work('Build a route through three distinct sites chosen from '+n+'. Reversing a route gives the same plan. Moving the middle site changes the plan.',
      N('Distinct plans?',n*(n-1)*(n-2)/2,'plans','Choose the middle site and an unordered pair of other sites.','Only reversal is ignored.'),
      Q(i,'Why is dividing the ordered count by six incorrect?','The middle site still matters.','A route can repeat its endpoints.','Every route has six reversals.','A fixed triple can have three different middle sites.','Distinguish reversal from arbitrary permutation.'));
  });

 // Networks. Enumerate the simple paths in this six-stop teaching diagram.
 const places=[[65,176],[213,96],[425,96],[575,176],[425,260],[213,260]],names='ABCDEF';
 const ring=['AB','BC','CD','DE','EF','FA'];
 function inspect(edges){
   const seen=new Set(),routes=[];
   function walk(at,trail,cost){
     seen.add(at);
     if(at==='D')routes.push({trail,cost});
     for(const [pair,weight] of edges){
       if(!pair.includes(at))continue;
       const next=pair.replace(at,'');
       if(!trail.includes(next))walk(next,trail+next,cost+weight);
     }
   }
   walk('A','A',0);
   routes.sort((a,b)=>a.cost-b.cost);
   return {routes,seen,minimum:routes[0]?.cost??'No route'};
 }
 function map(title,pairs,lost,p){
   const edges=pairs.filter(([s])=>s!==lost),{routes,seen,minimum}=inspect(edges);
   const pt=c=>places[names.indexOf(c)],best=routes[0]?.trail||'';
   const ink=pairs.map(([s,cost])=>{
     const l=pt(s[0]),r=pt(s[1]),x=(l[0]+r[0])/2,y=(l[1]+r[1])/2,active=best.includes(s)||best.includes(s[1]+s[0]);
     return seg(l,r,s===lost?A:active?T:B,s===lost?3:active?6:4,s===lost?'6 7':'')+
       (s===lost?diamond([x,y]):disk([x,y],17,K,D)+label(x,y+7,cost,W,21));
   }).join('')+places.map(([x,y],j)=>disk([x,y],23,K,seen.has(names[j])?T:A,3)+label(x,y+8,names[j],W,23)).join('');
   const location=best.length>1?(()=>{
     const h=p*(best.length-1),j=Math.min(best.length-2,Math.floor(h)),l=pt(best[j]),r=pt(best[j+1]);
     return pin([l[0]+(r[0]-l[0])*(h-j),l[1]+(r[1]-l[1])*(h-j)],V);
   })():'';
   return device(title,ink+location,'A to D   ·   '+(best?'Cost '+minimum:'No route'),
     [['Operating links',edges.map(e=>e.join(' ')).join(', ')],['Outage',lost||'None'],['Reachable from A',seen.size],['Simple paths A to D',routes.map(r=>r.trail+' at '+r.cost).join(', ')||'None'],['Least cost',minimum]]);
 }
 const roads=(layout)=>ring.slice(0,layout===0?5:6).map((s,j)=>[s,j<3?2:3]).concat(layout===2?[['BD',1]]:[]);
 install(51,'A route through the ring','Distinguish simple paths, cycles and the cost of a route.',
  'Six stops need a transport route.|Close the ring with another link.|Now interrupt a single connection.|Which paths can still reach home?',
  ['A connected ring loses one link. Are all its stops still connected?','Yes, the remaining chain connects them.','No, both neighbors vanish.','Only if all costs match.','The other way around the ring survives.','Trace the remaining links.'],
  ['What makes a path simple here?','No stop repeats.','It uses the fewest links.','Every link costs one.','Simplicity concerns repetition. Cost is a separate choice.','List the visited stops.'],
  ctrl('network','Plan','Chain','Ring','Ring with shortcut'),ctrl('loss','Link removed','None','AB','CD'),
  'All links run both ways. Labels give costs. A simple path visits no stop twice. A cycle closes a path back to its start. The bright path has minimum total cost between A and D. A dashed link is unavailable.',
  'Close the ring. Remove a connection and compare the remaining route and cost.',
  (a,b,p)=>map(['Open chain','Closed ring','Shortcut B to D'][a],roads(a),['','AB','CD'][b],p),
  [N('On the complete ring without a shortcut, each upper edge costs two and each lower edge three. If AB fails, what is the cheapest cost from A to D?',9,'credits','The three lower edges are left.','Trace A, F, E, D.'),
   Q(1,'What does the extra link FA create in the chain ABCDEF?','A cycle','An isolated stop','A second component','The added link closes the path.','Walk back to the start.')],
  i=>{
    const a=3+i,b=4+i%5;
    return work('A simple ring has two arcs between stops X and Y. One costs '+a+' credits and the other costs '+b+' credits. An edge of the first arc fails.',
      N('Cost of the surviving simple path?',b,'credits','Only the intact arc remains.','Do not reuse the broken arc.'),
      N('Cost to traverse the full cycle once before the fault?',a+b,'credits','Each arc contributes once.','Join the two arcs.'),
      Q(i,'Why is the ring still connected?','Deleting a ring edge leaves a spanning path.','Every stop has degree two after the fault.','Cost determines connectivity.','The open chain still visits every stop.','Trace from either end.'));
  },
  i=>{
    const a=i+4,b=3+Math.floor(i/6);
    return work('Two internally disjoint paths of '+a+' and '+b+' edges share only their two distinct endpoints. No other vertices or edges exist.',
      N('Distinct vertices in the union?',a+b,'vertices','Count both path vertex lists, then remove the two repeated endpoints.','A path has one more vertex than edges.'),
      Q(i,'How can you exhibit a cycle?','Follow one path out and the other back.','Use a single edge twice.','Stop before the common endpoint.','The interiors cannot repeat a vertex.','Use the distinct paths in opposite directions.'));
  });

 install(52,'The spare connection','Test the unique-path property of a tree and the role of each edge.',
  'Connect every stop without a cycle.|Now insert a spare connection.|One loop has appeared in the plan.|Which edge could we remove safely?',
  ['A connected tree has six stops. How many links?', 'Five','Six','Three','A finite tree on n vertices has n minus one edges.','Grow it one leaf at a time.'],
  ['Why does deleting any tree edge disconnect it?','There is no alternate path between its ends.','Every edge is expensive.','Each vertex has only one neighbor.','An alternate path would have made a cycle.','Try closing a loop.'],
  ctrl('plan','Branch plan','Tree','Complete ring','Ring plus chord'),ctrl('failed','Inspect deletion','None','BC','DE'),
  'A tree is connected and has no cycle. Equivalently each pair has a unique simple path. Count operating edges and check every stop is reachable from A. Six vertices with five edges form a tree only when connected.',
  'Delete a tree edge, then compare a cycle edge. Check connectivity before using the count.',
  (a,b,p)=>{
    const result=map(['Tree candidate','Ring candidate','Ring plus chord'][a],roads(a),['','BC','DE'][b],p);
    const n=5+a-Number(b>0),ok=n===5&&result.rows[2][1]===6;
    result.rows.push(['Edge count',n],['Tree',yes(ok)]);
    result.reading=n+' edges  ·  Tree   '+yes(ok);
    return result;
  },
  [N('One link added between nonadjacent vertices of a tree creates how many simple cycles?',1,'cycle','A unique old path and the new edge make one cycle.','Count old paths between the two ends.'),
   Q(2,'What must you establish besides an edge count of five on six vertices?','Connectivity','Equal costs','Two routes per pair','A cycle plus an isolated vertex can have the same edge count.','Check reachability.')],
  i=>{
    const n=i+6;
    return work('A connected tree contains '+n+' stops. Remove one link and keep all the stops.',
      N('Remaining links?',n-2,'links','Begin with one fewer link than stops. Then delete one.','Use the tree property.'),
      N('Number of connected components?',2,'components','The removed edge was the only connection across its cut.','Trace each side.'),
      Q(i,'What proves the split?','A surviving alternate path would have made a cycle.','Tree edges cost one.','The stop count changed.','Trees have unique paths.','Assume a second path and close it.'));
  },
  i=>{
    const n=7+i,k=2+i%4;
    return work('A forest has '+n+' vertices in '+k+' nonempty tree components. Join components one pair at a time without making cycles.',
      N('Edges initially?',n-k,'edges','Each tree contributes its vertex count minus one.','Sum across all components.'),
      N('Links needed for a single tree?',k-1,'links','One new bridge reduces the component count by one.','Stop at a single component.'),
      Q(i,'What ensures no cycle is added?','Each link joins different current components.','Every link is cheap.','A link always uses the same two vertices.','A new cycle requires a preexisting path between the ends.','Check components after each addition.'));
  });

 function matching(edges){
   let best=[];
   function choose(i,used,left,right){
     if(i===edges.length){if(used.length>best.length)best=used;return;}
     const [a,b]=edges[i];
     if(!left.includes(a)&&!right.includes(b))choose(i+1,[...used,i],[...left,a],[...right,b]);
     choose(i+1,used,left,right);
   }
   choose(0,[],[],[]);
   return best;
 }
 install(53,'A slot for each scan','Find a maximum matching and explain a shortage of acceptable slots.',
  'Each scan needs a different slot.|The lines show every allowed assignment.|Two scans may compete for one slot.|Which rearrangement lets more scans run?',
  ['Two scans accept only slot A. How many of them can run if slots are exclusive?','One','Two','Zero','One slot cannot serve two simultaneous demands.','Count their distinct available slots.'],
  ['When can two chosen edges coexist in a matching?','They share no endpoint.','They share a slot.','They share a scan.','Each scan and each slot can be used at most once.','Look at both ends.'],
  ctrl('links','Compatibility','One bottleneck','Flexible','All choices'),ctrl('blocked','Unavailable slot','None','B','C'),
  'Numbers are scans and letters are slots. Gray edges are available. Bright edges with moving diamonds show one largest set with distinct endpoints. A group of scans with fewer neighboring slots than scans cannot all run.',
  'Repair the bottleneck, then remove a slot. Compare distinct choices with the number of lines.',
  (a,b,p)=>{
    const edges=[[[0,0],[1,0],[2,1],[2,2]],[[0,0],[0,2],[1,0],[1,1],[2,1],[2,2]],range(9,i=>[Math.floor(i/3),i%3])][a]
      .filter(e=>!b||e[1]!==b),chosen=matching(edges),pair=([x,y])=>(x+1)+'ABC'[y];
    return device(['Shared slot','Flexible choice','Full access'][a]+'  ·  '+['Open','B shut','C shut'][b],links(3,edges,p,chosen),
      'Maximum   '+chosen.length+' scans',[['Available pairs',edges.map(pair).join(', ')],['Chosen',chosen.map(i=>pair(edges[i])).join(', ')],['Maximum',chosen.length]]);
  },
  [N('Scans one and two can use only A. Scan three can take B or C. Maximum matching size?',2,'scans','One scan gets A and the third gets another slot.','Examine the restricted pair first.'),
   Q(1,'Why can three slots still be insufficient?','A subset of scans shares too few reachable slots.','All slots must be used in every matching.','A scan needs every allowed slot.','Total capacity can hide local competition.','Count the neighbors of a restricted group.')],
  i=>{
    const n=i+6,k=2+i%3;
    return work('There are '+n+' scans. A group of '+(k+1)+' can each use only the same '+k+' slots. Each remaining scan has a distinct private slot outside that set.',
      N('Maximum scans scheduled together?',n-1,'scans','Use every common slot and every private slot.','One restricted scan must wait.'),
      Q(i,'What proves the upper bound?','The restricted group outnumbers its available slots.','Many lines are drawn.','Private slots have labels.','The restricted scans cannot borrow private capacity.','Compare the group with its neighbors.'));
  },
  i=>{
    const n=i+4;
    return work('There are '+n+' scans and equally many slots. The first scan accepts every slot. Each other scan accepts only its own numbered slot.',
      N('How many choices for scan one allow a complete matching?',1,'choices','Every other numbered slot is forced.','Reserve the constrained scans first.'),
      N('How many initial choices block completion unless revised?',n-1,'choices','All choices except the first steal a forced slot.','Count the remaining slots.'),
      Q(i,'Which repair restores a full matching?','Move the flexible scan to slot one.','Double-book the selected slot.','Omit a constrained scan.','Reassign the flexible endpoint instead of sharing.','Look for an unused acceptable slot.'));
  });

 install(54,'An outage at the pass','Justify survival of any single link outage and compare the cost of the backup route.',
  'Can the route survive one outage?|Trace an alternative with different links.|Remove a link from the cheaper path.|What is the worst surviving cost?',
  ['Two routes share no links. Can one failed link hit both?', 'No','Always','Only when costs match','A link belongs to at most one of those routes.','Separate links from vertices.'],
  ['What makes a shared bridge dangerous?','Every possible route depends on it.','It has a high price.','It is drawn horizontally.','Removing an unavoidable connection separates the endpoints.','Check all alternatives.'],
  ctrl('lower','Lower link cost',3,4,5),ctrl('cut','One outage','None','BC','EF'),
  'Three upper links cost two each. The lower three have the selected cost. The paths share endpoints but no links. Only link failures are modeled. Losing any single link leaves an intact route, though cost can increase.',
  'Break each route in turn. Compare the surviving cost with the intact minimum.',
  (a,b,p)=>map('Two routes   ·   Lower cost '+(3+a),ring.map((s,j)=>[s,j<3?2:a+3]),['','BC','EF'][b],p),
  [N('Upper path costs six. Lower path costs twelve. One link anywhere can fail. Worst remaining minimum cost?',12,'credits','Losing an upper edge forces the complete lower path.','Test both outage locations.'),
   Q(2,'Which stronger guarantee has not been proved?','Survival of every two-link outage','Survival of one upper outage','Survival of one lower outage','One failure on each path can cut the route.','Try two simultaneous failures.')],
  i=>{
    const x=i+5,y=x+3+i%5;
    return work('The only two simple paths between the stations share no links. Their costs are '+x+' and '+y+' credits. At most one link can fail.',
      N('Worst surviving minimum cost?',y,'credits','An outage on the cheaper path forces the other path.','Compare both cases.'),
      N('Largest increase over normal minimum?',y-x,'credits','Subtract the intact cheapest cost.','Compare the worst case with normal operation.'),
      Q(i,'Why can one link failure never isolate the stations?','The paths use disjoint edge sets.','The costs are different.','The paths share endpoints.','One removed link misses at least one whole path.','Trace what remains.'));
  },
  i=>{
    const x=i+4,y=x+2,b=3+i%5;
    return work('Exactly two branches of costs '+x+' and '+y+' meet before an unavoidable final link costing '+b+'. A proposal duplicates only that final link at the same cost on an independent parallel connection.',
      N('Normal minimum cost?',x+b,'credits','Include the common last link.','Use the cheaper branch.'),
      N('After duplication, worst minimum cost under one link outage if the branches are edge-disjoint?',y+b,'credits','The highest cost occurs when the cheaper branch fails.','A remaining final link still costs the same.'),
      Q(i,'Why was the original plan vulnerable?','The final link lay on every path.','The branches had different prices.','The common destination has a name.','A second independent final link removes that single point of failure under this model.','Imagine losing the shared link.'));
  });

 // Algorithm analysis
 install(61,'The running count','Identify what stays true as a scan processes a growing prefix.',
  'A scan advances through the records.|Count the active signals seen previously.|Pause before the next record arrives.|What must the running count mean?',
  ['A loop has processed the first three entries of 1, 0, 1, 1. How many ones should it report so far?','Two','Three','One','Only the first three entries count.','Exclude the unprocessed suffix.'],
  ['Which property is a useful invariant?','Count equals active entries already processed.','Count always equals the final answer.','The index never changes.','A useful invariant describes progress without assuming completion.','Track the processed prefix.'],
  ctrl('step','Records processed',0,3,6),ctrl('pattern','Record stream','Alternating','Early signals','Late signals'),
  'The loop begins with an empty prefix and count zero. Read one bit and add it to the count. This preserves the claim that count equals the number of ones in the processed prefix. At the end the prefix is the entire input.',
  'Pause halfway under two stream orders. Compare the processed counts, then finish.',
  (a,b,p)=>{
    const n=3*a,data=['101010','111000','000111'][b],c=sum(data.slice(0,n).split('').map(Number));
    return device('Processed prefix',repeat(6,i=>{
      const x=120+80*i;
      return slab(x-32,125,64,80,i<n?'#105265':K,i<n?T:D)+label(x,176,data[i],i<n?W:B,32);
    })+seg([80+n*80,88],[80+n*80,235],A,4)+scan(p,80,480,268),
      'Read '+n+' of 6   ·   Count '+c,[['Stream',data],['Processed',n],['Count',c],['Left to read',6-n]]);
  },
  [N('The processed prefix is 1, 1, 0. What is the count?',2,'ones','The zero leaves the count unchanged.','Add the processed bits only.'),
   Q(1,'What establishes the invariant initially?','The empty prefix has zero ones.','The first bit must be one.','The output is already known.','Initialization handles even empty input.','Look before the first iteration.')],
  i=>{
    const n=2*i+11,z=2+Math.floor(i/5);
    return work('A scan has processed '+n+' bits, including '+z+' zeros. The next bit is one. Count tracks the ones in the processed prefix.',
      N('Count after processing that next bit?',n-z+1,'ones','Remove zeros from the old prefix size and include the new one.','Only a one increments the count.'),
      Q(i,'What establishes preservation?','Add the next bit while extending the prefix by one.','Skip the next bit.','Reset count at every step.','The prefix gains exactly what the arithmetic adds.','Compare the old and new prefix.'));
  },
  i=>{
    const n=i+8,k=3+Math.floor(i/4);
    return work('A faulty scan starts its count at '+k+' instead of zero. All '+n+' input bits are ones and each is added exactly once.',
      N('Reported count?',n+k,'ones','The initial offset remains after every step.','Include the initial value.'),
      Q(i,'Which proof obligation fails for “count equals ones processed”?','Initialization','Termination through index growth','Reading each bit once','The empty prefix should have count zero.','Check the instant before the first read.'));
  });

 install(62,'Work at each level','Unroll a recurrence and include its base cost.',
  'Each call passes on a smaller job.|Follow the remaining work downward.|Every level adds a fixed charge.|Where does the final charge enter?',
  ['A task of size four calls size three, then two, one and zero. Number of calls including the base?', 'Five','Four','Three','The last call handles zero.','Include both endpoints.'],
  ['What is needed besides the recurrence update?','A base cost','A larger starting input','An unknown final answer','Unrolling ends at a specified value.','Follow the last call.'],
  ctrl('size','Job size',2,4,6),ctrl('charge','Cost per reduction',1,2,3),
  'A positive job makes one call of size one less. Each reduction costs c units. The zero job costs two. Repeating T(n) = T(n − 1) + c gives T(n) = 2 + cn.',
  'Vary depth while holding the charge fixed. Then vary the charge without adding calls.',
  (a,b,p)=>{
    const n=2+2*a,c=b+1;
    return device('One smaller call at each level',repeat(n+1,i=>{
      const x=319+(i-n/2)*77;
      return (i?seg([x-53,160],[x-25,160],B,3):'')+disk([x,160],24,K,i===n?A:T,3)+label(x,169,n-i)+label(x,224,i===n?'Base':'+ '+c,i===n?A:T,22);
    })+scan(p,76,488,260),'Base 2   ·   Total cost '+(2+n*c),[['Size',n],['Charge',c],['Base cost',2],['Calls',n+1],['Total',2+n*c]]);
  },
  [N('Four reductions cost three units each and the base costs two. Total?',14,'units','Four charges plus the final two.','The base is paid once.'),
   Q(2,'Why does this recursion terminate?','The nonnegative size strictly decreases until zero.','The total cost is positive.','The input has a name.','A descending nonnegative integer cannot decrease forever.','Name the decreasing quantity.')],
  i=>{
    const n=i+5,c=3+i%3,b=2+i%5;
    return work('A job of size '+n+' reduces by one at cost '+c+' per reduction. The zero-size call costs '+b+'.',
      N('Total work?',n*c+b,'units','Pay for each reduction and then the base.','Unroll until zero.'),
      N('Calls including the original and the base?',n+1,'calls','Count all sizes from the starting size through zero.','Include the final call.'),
      Q(i,'Why is the cost linear for fixed charges?','The number of reductions equals the starting size.','The base is expensive.','The job doubles each step.','Equal charges accumulate at a constant rate.','Count reductions.'));
  },
  i=>{
    const n=i+4,b=2+i%6;
    return work('A recursive job of size '+n+' pays its current size at each step, then calls size one less. The base at zero costs '+b+'.',
      N('Total work?',pairCount(n+1)+b,'units','The reduction costs form a descending arithmetic series. Add the base.','Sum the positive sizes.'),
      Q(i,'What makes the total quadratic?','Linear depth with linearly growing average charge','A single constant base charge','Only the number of calls','The mean charge is about half the starting size.','Separate cost per step from step count.'));
  });

 install(63,'The growth test','Separate exact operation counts from asymptotic upper and tight bounds.',
  'A scan visits each record once.|Another compares every ordered pair.|Double the number of records.|Which cost eventually grows faster?',
  ['Double a nonempty square table’s side. How many times as many cells result?','Four times','Twice','Eight times','Both dimensions double.','Apply both factors.'],
  ['What does a tight growth bound describe?','Both upper and lower growth up to constants','Exact elapsed seconds','Only one measured input','A tight class compares functions for all sufficiently large inputs.','Look beyond one timing.'],
  ctrl('size','Records',3,4,6),ctrl('loop','Visits','Single scan','All ordered pairs','Distinct unordered pairs'),
  'A scan visits n entries. A square loop visits n² ordered pairs including self-pairs. The strict upper triangle visits n(n − 1)/2 pairs, still quadratic. We count visits and make no hardware timing assumption.',
  'Compare a full square and a triangle. Double the input and distinguish exact counts from growth classes.',
  (a,b,p)=>{
    const n=[3,4,6][a],count=[n,n*n,pairCount(n)][b];
    return device(['One pass','Ordered pairs','Upper triangle'][b],grids(n,n,(i,j)=>+(b===0?i===0:b===1||i<j),p)+info(490,[['Records',n],['Visits',count]]),
      b?'Tight growth   Θ(n²)':'Tight growth   Θ(n)',[['Input',n],['Visits',count],['Loop',['Pass','Square','Triangle'][b]],['Tight class',b?'Quadratic':'Linear']]);
  },
  [N('How many unordered distinct pairs from six records?',15,'pairs','Only the strict upper triangle counts.','Halve six times five.'),
   Q(1,'Which bound is tight for n(n − 1)/2?', 'Quadratic','Linear','Constant','Removing a constant factor and a lower-order term leaves quadratic growth.','Compare the leading term.')],
  i=>{
    const n=4+i,c=2+i%4;
    return work('A procedure visits every ordered pair of '+n+' records, including self-pairs, then makes '+c+' single passes.',
      N('Total record or pair visits?',n*n+n*c,'visits','Add the costs of consecutive stages.','A complete square plus several rows.'),
      Q(i,'For a fixed number of passes, what tight class describes growth?','Quadratic','Linear','Cubic','The square eventually dominates the linear tail.','Compare the largest power.'));
  },
  i=>{
    const c=4+i;
    return work('Compare a procedure costing '+c+' times n visits with another costing n squared. Inputs are positive integers.',
      N('First input where the quadratic cost is strictly greater?',c+1,'records','Divide both sides by positive n, then enforce strict inequality.','The tie occurs at the coefficient.'),
      Q(i,'Can a linear function also satisfy a quadratic upper bound?','Yes, the upper bound can be loose.','No, every bound must be tight.','Only if it vanishes.','For n at least one, n is no larger than n squared.','Distinguish upper from tight bounds.'));
  });

 install(64,'An audit that ends','Prove a scan stops and compare complete-work costs under specified assumptions.',
  'Start with the full inspection queue.|Each pass clears a few entries.|A delay can leave the queue unchanged.|What guarantees the process will stop?',
  ['A nonempty queue loses at least one entry per step and receives none. Must it empty?', 'Yes','Only if its size is even.','No, the last item must remain.','The nonnegative length decreases strictly.','Use length as a progress measure.'],
  ['What could invalidate that termination argument?','A repeatable step that removes nothing','A shorter queue','Removing the final item','Stalling need not reduce the measure.','Can the same nonempty state recur?'],
  ctrl('size','Queue length',5,7,9),ctrl('method','Policy','One per pass','Two per pass','Stall forever'),
  'No arrivals. A pass clears the specified batch or the entire remainder if smaller. A positive batch guarantees a strictly decreasing nonnegative length. A zero batch repeats the same state indefinitely. The display stops after one repeated state.',
  'Change batch size and compare passes. Then find the policy for which the decreasing measure fails.',
  (a,b,p)=>{
    const n=5+2*a,k=[1,2,0][b],passes=k?Math.ceil(n/k):1,loads=range(passes+1,j=>Math.max(n-j*k,0));
    return device('Remaining queue   ·   Batch '+k,repeat(loads.length,j=>{
      const x=85+j*470/passes,h=loads[j]*17;
      return slab(x-16,241-h,32,h+2,k?'#166475':'#784523',k?T:A)+label(x,272,loads[j],W,22);
    })+scan(p,85,470,292),k?passes+' passes to empty':'Unchanged   ·   Does not stop',
      [['Start',n],['Batch',k],['Lengths',loads.join(', ')],['Passes to empty',k?passes:'Never']]);
  },
  [N('Seven entries, two removed per pass or the final remainder. Passes needed?',4,'passes','Three full passes leave one item.','Include the final shorter pass.'),
   Q(2,'What rules out infinitely many passes?','Length is a nonnegative integer that decreases every pass.','Length is never negative on its own.','The first pass was quick.','A lower bound and strict decrease are both necessary for this proof.','Look for a descending integer.')],
  i=>{
    const n=i+9,k=2+i%4;
    return work('A queue begins with '+n+' tasks and gets no new arrivals. Plan A takes one task per pass. Plan B takes '+k+' or all remaining if fewer.',
      N('Passes for plan B?',Math.ceil(n/k),'passes','Divide into full batches and possibly a short final one.','Round upward.'),
      N('Passes saved by B?',n-Math.ceil(n/k),'passes','Subtract from one pass per task.','Use comparable counts.'),
      Q(i,'What proves both plans terminate?','Each nonempty pass strictly reduces a nonnegative integer.','Both plans are fast on one sample.','The batch sizes differ.','Each step moves toward an empty queue.','Track remaining tasks.'));
  },
  i=>{
    const n=6+i;
    return work('A queue of '+n+' tasks loses exactly one per pass with no arrivals. Plan A inspects every remaining task before each removal. Plan B inspects only the next one.',
      N('Worst total inspections for A?',pairCount(n+1),'inspections','The scan lengths decrease by one through the final single item.','Sum the positive lengths.'),
      N('Inspections for B?',n,'inspections','One inspection accompanies each removal.','Count passes.'),
      Q(i,'Which conclusion follows under unit inspection cost?','Both halt. A uses quadratic inspections and B linear.','Both are linear because their pass counts agree.','A need not terminate.','Both have the same decreasing length but different work per pass.','Separate termination from cost.'));
  });
})(typeof window==='undefined'?globalThis:window);
