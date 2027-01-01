/* Databases · U06-P07. All lines are presentation strings. Bounded state
   transitions describe each trace without evaluating text or calling a runtime. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 const value=(ask,n,why,clue='Trace the stated records in order.')=>N(ask,n,'integer',why,clue);
 const count=(ask,n,unit,why,clue='Count the operations described in this trace.')=>N(ask,n,unit,why,clue);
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
 const pages=(ask,n,why)=>N(ask,n,'pages',why,'Count an occupied partial page once.');
 const records=(ask,n,why)=>N(ask,n,'rows',why,'Identify what one record represents.');
 const unique=xs=>new Set(xs).size;
 const sum=xs=>xs.reduce((x,y)=>x+y,0);
 const field=(x,y,name,v,c=T,width=217)=>rect(x-width/2,y-38,width,76,12,'#122a44',D)+label(x,y-7,name,B,21)+label(x,y+25,v,c,27);
 const status=(k,n,m,v,p)=>field(495,116,k,n)+field(495,239,m,v,A)+tick(425,177,140,p);
 function table(x,y,w,title,columns,rows,selected=-1,p=1,widths=[]){
   const sizes=widths.length?widths:columns.map(()=>1/columns.length);
   const center=j=>x+w*(sum(sizes.slice(0,j))+sizes[j]/2);
   const h=155/Math.max(rows.length,3);
   let g=rect(x,y,w,231,12,'#091b31',D)+rect(x+1,y+1,w-2,41,10,'#164360')+label(x+w/2,y+29,title,T,24)+
     columns.map((c,j)=>label(center(j),y+67,c,B,20)).join('');
   g+=rows.map((row,i)=>{
     const v=y+74+i*h,active=i===selected;
     return rect(x+3,v,w-6,h-4,5,active?'#523f30':i%2?'#142d45':'#0d2339')+
       row.map((cell,j)=>label(center(j),v+h/2+6,cell,active?A:W,22)).join('');
   }).join('');
   return g+tick(x+14,y+231,w-28,p);
 }
 const left=(title,cols,xs,k,p)=>table(23,64,313,title,cols,xs,k,p);
 const link=(x,y,end,to,p,c=T)=>{
   const d=60;
   const g=path('M'+x+' '+y+'C'+(x+d)+' '+y+' '+(end-d)+' '+to+' '+end+' '+to,c,3);
   const blend=(a,b,c,d)=>a*(1-p)**3+3*b*p*(1-p)**2+3*c*p*p*(1-p)+d*p**3;
   return g+disk([x,y],6,c,K)+pin([blend(x,x+d,end-d,end),blend(y,y,to,to)],c);
 };
 function map(owners,p,selected=-1){
   let g='';
   const colors=[T,V,A],n=owners.length,sites=3;
   const height=j=>95+83*j;
   const dx=j=>79+j*199/Math.max(1,n-1);
   const rowCenter=j=>n===1?179:dx(j);
   for(let j=0;j<sites;j++){
     const y=height(j);
     g+=rect(38,y-28,172,56,9,'#123653',colors[j])+label(124,y+9,'Station '+'ABC'[j],colors[j],23);
   }
   owners.forEach((s,j)=>{
     const y=rowCenter(j),c=s>=0?colors[s]:P;
     if(s>=0)g+=link(210,height(s),424,y,p,c);
     g+=rect(426,y-22,172,44,9,j===selected?'#5d4229':K,j===selected?A:c)+label(512,y+8,'Unit '+(j+1),W,22);
   });
   return g;
 }
 const names=['A','B','C'];
 const cycle=(c)=>Number.isSafeInteger(c)&&c>=0?c%180:0;
 function lesson(k,title,goal,cues,predict,justify,settings,seq,note,task,sim,guide,generate){
   const id='U06-P07-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='catalogdb'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#134a4c"/><stop offset=".57" stop-color="#122538"/><stop offset="1" stop-color="#070f24"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(29,j=>disk([370+j*43%260,55+j*71%231],1+j%2,'#35526f','none'))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Databases',lines,controls,trials,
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


 const catalog='The station catalog is fictional. Each record describes the selected snapshot. ';
 const identityQ=i=>Q(i,'Why count instrument identifiers rather than reading rows?', 'One instrument can appear in multiple readings.','Every reading creates a new instrument.','A reading always contains just one attribute.','The two record types describe different things.');
 const readingSets=[['A','A','B','C'],['A','B','B','A'],['C','C','C','C']];
 lesson(11,'Objects and observations','Identify what a row represents and distinguish a physical instrument from individual readings.',
  'One instrument sends several readings.|A second name appears in the log.|Watch the repeated identifiers light up.|How many instruments do these rows describe?',
  make('In a measurement log, what does a row represent here?', 'A single reading','A whole instrument history','Every instrument in one station','In this relation each row describes one measurement event.'),
  make('Can the same instrument appear in multiple reading rows?', 'Yes, if the events are different.','No, each reading must use a new instrument.','Only if the instrument changes its name.','Reading identity and instrument identity answer different questions.'),
  [ctrl('Log','A','B','C'),ctrl('Count','Readings','Instruments')],seq,
  catalog+'A reading ID labels one event. Unit IDs label the instruments involved. A single instrument can generate many events. The size of the instrument catalog may be larger than the number represented in a particular log.',
  'Compare the event count with the number of distinct IDs. Open a second log of the same length and identify how the two counts differ.',
  (a,b,p)=>{
    const xs=readingSets[a],n=b?unique(xs):xs.length;
    return instrument('Reading log '+names[a],left('Events',['Event','Unit'],xs.map((v,j)=>[j+1,v]),b?xs.lastIndexOf(xs[0]):-1,p)+status('Count unit',b?'Instrument':'Reading','Distinct',n,p),
      b?'One per unit ID':'One per event', [['Log',names[a]],['Unit IDs',xs.join(', ')],['Counting',b?'Instruments':'Events'],['Count',n]]);
  },
  [count('Events name units A, B, A, A. Distinct instruments in the log?',2,'instruments','A repeated ID denotes the same device.'),identityQ(1)],
  (i,r)=>{
    const n=i+5,h=2+i%4;
    return work('The catalog contains '+(n+h)+' instruments. Exactly '+h+' have no reading. Every remaining instrument generated three readings.'+(r?' A second day adds one reading per previously active instrument.':''),
      count('Instruments represented?',n,'instruments','Remove only the silent devices from the catalog count.'),records('Reading rows in the log?',n*(r?4:3),'Each active unit supplies the specified rows.'),identityQ(i));
  });

 const attributeQ=i=>Q(i,'Where does the station name belong in this model?', 'On the station record','As a new instrument ID','As a separate reading event','A station name describes a station and is independent of the readings taken there.');
 const attributes=['Name','Altitude','Region'];
 lesson(12,'A property in its place','Distinguish an attribute from an entity and choose a useful unit and type.',
  'The station has several properties.|One stores a number with units.|Another property is a text label.|Which value belongs on each record?',
  make('What is altitude in this catalog?', 'An attribute of a station','An entirely separate station','The identity of a measurement','The height describes the existing station.'),
  make('Why declare a unit for the altitude column?', 'Values need a shared interpretation.','A unit guarantees every value is true.','Units remove the need for identifiers.','A bare number can have several physical meanings.'),
  [ctrl('Attribute',...attributes),ctrl('Station','A','B')],seq,
  catalog+'A row represents a station. Name and region are text labels. Altitude is an integer number of meters in this simplified catalog. Changing a descriptive field need not change station identity.',
  'Locate a numeric field and compare its unit across both stations. Switch to the region and identify its data type.',
  (a,b,p)=>{
    const vals=b?['Mira',235,'East']:['Dawn',124,'West'],numeric=a===1;
    return instrument('Station '+names[b],left('Attributes',['Field','Value'],attributes.map((s,j)=>[s,vals[j]]),a,p)+status('Type',numeric?'integer':'text','Unit',numeric?'meters':'None',p),
      attributes[a]+'   ·   '+vals[a],[['Station',names[b]],['Property',attributes[a]],['Value',vals[a]],['Type',numeric?'integer':'text'],['Unit',numeric?'m':'None']]);
  },
  [attributeQ(1)],
  (i,r)=>{
    const n=i+4,h=2+i%4;
    return work('A catalog has '+n+' station rows. Each contains an ID, a name, an altitude in meters and a region.'+(r?' The region field is missing in '+h+' rows. All other fields are filled.':' All fields are filled.'),
      count('Recorded altitude values?',n,'values','One altitude is stored per station.'),
      ...(r?[count('Recorded region labels, including repeats?',n-h,'labels','Exclude the missing region entries.')]:[]),attributeQ(i));
  });

 const linkQ=i=>Q(i,'Which relationship fits this catalog?', 'One station can host many units.','Each station must host exactly one unit.','A unit must belong to every station.','Each unit has one station link, while several units may share a destination.');
 const owners=a=>[0,0,1,a];
 const nameOwners=xs=>xs.map((v,j)=>(j+1)+' → '+names[v]).join(', ');
 lesson(13,'Links across the basin','Read a one-to-many relationship and distinguish a station with no linked instruments from a missing station.',
  'Three stations appear on the map.|Several links share a destination.|Move the last link between stations.|Which record stays present without a link?',
  make('Can a station row exist without any attached unit here?', 'Yes','No','Only if it loses its ID','The rule requires a station for each unit, not a unit at every station.'),
  make('What does the connecting line represent?', 'One stored station reference','A distance in kilometers','A second copy of the station','This is a relationship diagram. Line length has no distance meaning.'),
  [ctrl('Unit 4 goes to',...names),ctrl('Read station',...names)],[[0,0],[1,0],[1,2],[2,2]],
  catalog+'Each unit references exactly one present station. A station can have zero or many units. Follow unit 4 from the right to its station. The selected station is outlined on the left.',
  'Keep all three stations visible. Shift the fourth link between them and find a station with zero, one or several units.',
  (a,b,p)=>{
    const xs=owners(a),n=xs.filter(v=>v===b).length;
    return instrument('Links for station '+names[b],map(xs,p,3)+rect(33,62+83*b,182,66,11,'none',W,2),
      names[b]+' has '+n+(n===1?' unit':' units'),[['Unit links',nameOwners(xs)],['Station',names[b]],['Linked units',n],['All links',xs.length]]);
  },
  [count('Unit links are A, A, B, A. How many units reference station A?',3,'units','Count each link to A once.'),linkQ(1)],
  (i,r)=>{
    const n=i+4,k=i%3+2;
    return work('Each unit links to exactly one station. A has '+n+' units and B has '+k+'.'+(r?' One unit moves from B to A. Neither row is removed.':' Both stations keep their units.'),
      count('Final units at A?',n+Number(r),'units','An incoming unit changes A by one. A reassignment preserves the total.'),
      count('Final links across both stations?',n+k,'links','Every unit still has exactly one link.'),linkQ(i));
  });

 const modelQ=i=>Q(i,'Where should the station reference be stored for each unit?', 'On the instrument row','As a comma-separated list of unit names on every station','In the altitude field','A single station column on each instrument represents this one-to-many link.');
 lesson(14,'Build the station diagram','Assign three units independently, retain empty stations and recover the instrument-to-station mapping.',
  'The catalog begins with three stations.|Assign a home to each instrument.|Try a different pattern of links.|How many stations still need no equipment?',
  make('What should one unit ID identify?', 'Exactly one instrument','Any group sharing a station','A station name','The ID identifies the individual instrument.'),
  make('Can different units refer to the same station?', 'Yes, shared station IDs are allowed.','No, each reference must be globally unique.','Only if their own IDs are equal.','Uniqueness of instrument IDs differs from a station reference.'),
  [ctrl('Unit 1',...names),ctrl('Unit 2',...names),ctrl('Unit 3',...names)],[[0,0,0],[0,1,2],[0,1,1],[2,2,2]],
  catalog+'Choose exactly one station for each unit. The three instrument IDs are unique regardless of their station. A station with no attached unit is still part of the catalog.',
  'Build a one-to-one example, then share a station between two instruments. Try placing all three at C and compare station totals.',
  (a,b,c,p)=>{
    const xs=[a,b,c],n=unique(xs);
    return instrument('Station catalog',map(xs,p),'Distinct hosts '+n+'   ·   empty '+(3-n),
      [['Unit links',nameOwners(xs)],['Distinct hosts',n],['Empty stations',3-n],['Unit rows',3]]);
  },
  [count('Three stations host three units linked to A, C and C. How many empty stations?',1,'stations','Only B lacks a unit.'),modelQ(1)],
  (i,r)=>{
    const n=i+4,h=2+i%3;
    return work('There are '+(n+h)+' stations. Exactly '+h+' have no units and each occupied station has three units.'+(r?' One more unit arrives at an already occupied station.':' No links change.'),
      records('Final number of instrument rows?',n*3+Number(r),'Multiply the occupied host count by three, then include any new unit.'),
      count('How many distinct host IDs occur on those rows?',n,'hosts','A new unit at an existing host does not add another host.'),modelQ(i));
  });


 const keyQ=i=>Q(i,'Why must the primary key be both unique and present?', 'Every row must have one unambiguous identity.','All labels must be different.','All numeric fields must increase in order.','A duplicate or missing ID cannot identify one specific row.');
 const referenceQ=i=>Q(i,'Which rule checks whether a referenced station exists?', 'A foreign key','A sort order','A larger storage page','The child reference must match an existing parent key when present. This catalog also forbids missing references.');
 const constraintQ=i=>Q(i,'Which rule also excludes a missing reading?', 'An explicit NOT NULL requirement','A positive-value CHECK alone','An alphabetical sort','A CHECK that evaluates to unknown can pass. A separate NOT NULL requirement rejects missing values.');
 const verdict=(admit,why,p)=>field(493,118,'Decision',admit?'Accept':'Reject',admit?T:P)+
    field(493,239,'Reason',why,A,237)+tick(401,178,186,p,admit?T:P);
 lesson(21,'One name per row','Distinguish primary-key collisions and missing IDs from repeated descriptive values.',
  'The register already has two rows.|A candidate carries a familiar number.|Try a key with no value.|Which field must identify one record?',
  make('May two units share the same model label?', 'Yes, only their IDs must differ here.','No, every column is unique.','Only if their IDs match.','The model label describes a type shared by possible units.'),
  make('Can an unknown primary key stand in for a new identity?', 'No, a primary key must be present.','Yes, all missing keys are unique.','Yes, row order supplies the ID here.','This model assigns no automatic keys.'),
  [ctrl('Candidate ID','5','7','NULL'),ctrl('Model','Sky','Ray')],seq,
  'Existing unit IDs are 3 and 5. A candidate is judged against those two rows independently each time. NULL denotes a missing value. The model name has no uniqueness rule.',
  'Keep the model label and change the proposed ID. Compare a duplicate, an unused ID and a missing primary key.',
  (a,b,p)=>{
    const id=['5','7','NULL'][a],name=b?'Ray':'Sky',reason=['Duplicate','Valid ID','Missing'][a];
    return instrument('Last row is a proposal',left('Instruments',['ID','Model'],[['3','Sky'],['5','Ray'],[id,name]],2,p)+verdict(a===1,reason,p),
      'Primary key   ·   ID',[['Candidate',id],['Model',name],['Accepted',bool(a===1)],['Reason',reason],['Resulting rows',a===1?3:2]]);
  },
  [keyQ(1)],
  (i,r)=>{
    const n=i+5,h=2+i%3;
    return work('A table already contains '+n+' different primary keys. One row at a time it receives '+h+' fresh IDs, two old IDs'+(r?' and one missing ID.':' and no missing IDs.')+' Each valid row stays. There are no other rules.',
      records('Final row count?',n+h,'Each fresh ID adds one row. Old and missing keys cannot be inserted.'),records('Rejected proposals?',r?3:2,'Every repeated old key and every missing key is rejected.'),keyQ(i));
  });

 lesson(22,'A link with no destination','Trace a required child reference and determine whether a station record supports it.',
  'A unit names a station.|Follow the reference through the catalog.|The next station list is different.|Does the destination still exist?',
  make('Does a new unit ID guarantee its station reference is valid?', 'No, the parent must exist separately.','Yes, uniqueness supplies a station.','Yes, the unit becomes a station.','A primary key and a foreign key serve different purposes.'),
  make('Can a required station reference be missing here?', 'No, a separate presence rule forbids it.','Yes, a missing value always matches.','Only if two names collide.','The schema requires a reference and checks it against the parent table.'),
  [ctrl('Reference',...names),ctrl('Parents','A and B','A and C')],[[0,0],[1,0],[1,1],[2,1]],
  'One proposed unit names a station ID. Its station field is required. A broken link stops before the parent box and the failed proposal is kept out of the simulated table.',
  'Find B in the first parent list. Change the parent list without changing the proposal, then find a valid reference again.',
  (a,b,p)=>{
    const parent=b?[0,2]:[0,1],k=parent.indexOf(a),ok=k!==-1;
    const g=repeat(2,j=>field(149,117+j*115,'Station',names[parent[j]],T,191))+
      field(496,173,'Unit refers to',names[a],ok?A:P,207)+
      (ok?link(245,117+k*115,390,173,p):seg([276,173],[390,173],P,4,'7 6')+label(271,181,'×',P,30));
    return instrument('Parent key check',g,ok?'Parent exists':'No matching parent',[['Station IDs',parent.map(j=>names[j]).join(', ')],['Reference',names[a]],['Accepted',bool(ok)]]);
  },
  [referenceQ(1)],
  (i,r)=>{
    const n=i+4,h=2+i%4;
    return work('There are '+(n+h)+' proposed instrument rows with fresh IDs. Exactly '+h+' name an absent station.'+(r?' One other row has a missing station reference.':' No station reference is missing.')+' All others match. Station references are required.',
      records('How many proposals pass?',n-Number(r),'Remove absent destinations and any missing reference.'),referenceQ(i));
  });

 lesson(23,'Unknown is not false','Distinguish a positive-value check from a separate presence constraint under SQL three-valued logic.',
  'The rule asks for a positive value.|A negative reading fails the comparison.|A missing reading has another result.|Which rule also requires a value?',
  make('What is NULL > 0 in the SQL model?', 'Unknown','True','False','A missing value makes this comparison unknown.'),
  make('Does CHECK (v > 0) alone reject a missing v?', 'No, it rejects a false result.','Yes, unknown and false are identical.','Yes, it supplies a default zero.','Use NOT NULL to enforce presence separately.'),
  [ctrl('Value','5','-1','NULL'),ctrl('Rules','CHECK','CHECK and NOT NULL')],[[0,0],[1,0],[2,0],[2,1]],
  'This example follows PostgreSQL constraint semantics. A CHECK succeeds when its expression is true or unknown and fails when false. NOT NULL separately tests presence. The display shows the logical tests, without assuming an evaluation order.',
  'Compare a negative value with a missing one. Keep the missing value and add the presence rule.',
  (a,b,p)=>{
    const v=['5','-1','NULL'][a],test=['True','False','Unknown'][a],ok=a===0||a===2&&!b;
    const g=left('Rule results',['Rule','Outcome'],[['Value',v],['v > 0',test],['Present',b?bool(a!==2):'Off']],b?2:1,p)+verdict(ok,ok?'Allowed':a===1?'Range':'Missing',p);
    return instrument('CHECK (v > 0)',g,b?'Presence required':'CHECK only',[['Value',v],['Comparison',test],['NOT NULL',b?'On':'Off'],['Accepted',bool(ok)]]);
  },
  [constraintQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('Independent proposals have '+n+' positive readings, '+h+' NULL readings and two zeros. The column uses CHECK (v > 0)'+(r?' and NOT NULL.':' alone.')+' No other rule applies.',
      records('Rows admitted?',n+(r?0:h),'Zero fails the comparison. A missing reading fails only the separate presence rule.'),constraintQ(i));
  });

 const proposals=[['3','A',2],['8','B',4],['9','C',1],['5','B',-1]];
 lesson(24,'The rejection desk','Evaluate independent proposals against primary-key, parent-reference and positive-value constraints. Give all applicable reasons.',
  'Three rules guard the station catalog.|One proposal has a missing parent.|Another breaks two independent rules.|Can you name both problems?',
  make('Can a proposal violate more than one rule?', 'Yes, the checks describe separate requirements.','No, a duplicate key erases other fields.','No, only one constraint exists.','This review evaluates every stated rule independently.'),
  make('Does passing one check mean the whole proposal is valid?', 'No, every required rule must pass.','Yes, the first pass commits it.','Yes, only the last rule matters.','The policy combines all requirements.'),
  [ctrl('Proposal','A','B','C','D'),ctrl('Parent set','A and B','A and C')],[[0,0],[2,0],[3,0],[1,0]],
  'The existing IDs are 3 and 5. Each proposed row is checked against the original table. Its station must exist and its reading must exceed zero. The review explains all violations. A database may report one error before another.',
  'Compare a missing parent with a duplicate key. Check all three rules on proposal D. Change the parent set and inspect which outcome can change.',
  (a,b,p)=>{
    const [id,host,v]=proposals[a],tests=[!['3','5'].includes(id),host==='A'||host===(b?'C':'B'),v>0];
    const n=tests.filter(x=>!x).length;
    const g=left('Proposal '+'ABCD'[a],['ID','Site','Value'],[[id,host,v]],0,p)+
      repeat(3,j=>rect(371,75+76*j,246,59,12,K,tests[j]?T:P)+label(494,113+76*j,['Free ID','Parent','Positive'][j]+'   '+(tests[j]?'PASS':'FAIL'),tests[j]?T:P,22));
    return instrument('Parents '+(b?'A and C':'A and B'),g,n?n+(n===1?' issue':' issues'):'Valid proposal',
      [['Input',[id,host,v].join(', ')],['Parents',b?'A, C':'A, B'],['Free ID',bool(tests[0])],['Parent exists',bool(tests[1])],['Positive',bool(tests[2])],['Violations',n]]);
  },
  [count('Existing IDs 3 and 5. Parent A exists. A proposed row has ID 5, station A and value -1. Unique key, valid parent and positive value are required. Violations?',2,'rules','The ID is repeated and the reading is negative.'),Q(2,'Which two checks reject that row?','Duplicate ID and nonpositive reading','Duplicate ID and missing station','Missing station and nonpositive reading','The proposed parent A exists. The occupied ID and forbidden reading independently fail their rules.'),referenceQ(1)],
  (i,r)=>{
    const n=i+7,h=2+i%3;
    return work('Among '+(n+h+3)+' proposals, '+h+' duplicate an existing ID and three have missing parents.'+(r?' Exactly one proposal has both defects.':' Those groups are disjoint.')+' All readings are positive. There are no additional conflicts.',
      records('Distinct rejected rows?',h+3-Number(r),'Count a row only once even if it fails two checks.'),records('Accepted rows?',n+Number(r),'Subtract the union of the failure groups from all proposals.'),referenceQ(i));
  });

 const depQ=i=>Q(i,'How much can matching examples establish?', 'The examples fit the rule, but future rows might break it.','Agreement proves the rule for all future rows.','Names can never repeat between stations.','One contradiction refutes a dependency. To justify its use as a general rule, check the meaning of the fields.');
 const anomalyQ=i=>Q(i,'Where can a rename be made once for every linked unit?', 'In one station row reached by a stable ID','Inside an index entry for the first copied row','In one arbitrary instrument row','A single stored fact has one place to change. A view can look up the current name through the station ID.');
 const joinQ=i=>Q(i,'What makes the join preserve every unit exactly once?', 'Each unit has exactly one matching parent.','The unit rows are sorted.','Every station has the same number of units.','A required link to an existing unique station creates one match per instrument.');
 const trustQ=i=>Q(i,'Why use the approved register to resolve a conflict?', 'Repeated copies alone cannot tell which label is current.','The shortest label is always the correct one.','The latest instrument ID proves a name is correct.','A dependency exposes the disagreement. An independent trusted record resolves it.');
 lesson(31,'One station, two names','Look for counterexamples to a functional dependency in a catalog of current station labels.',
  'Compare rows with the same station.|One label changes in the archive.|Try a different station identifier.|What would contradict the naming rule?',
  make('Must different station IDs imply different names?', 'No, two stations may share a name.','Yes, every name must be unique.','Only if they have different instruments.','The stated rule runs from ID to name. The reverse is a different rule.'),
  make('Can one conflicting pair defeat a general rule?', 'Yes, if the pair shares an ID and has different current names.','No, a majority agreement is enough.','No, all pairs must disagree.','A functional dependency must hold for every pair of rows in its domain.'),
  [ctrl('New label','Sky','Ray','Fog'),ctrl('New station','A','B')],seq,
  'The station ID should determine one current name. This is a functional dependency. Repeated copies of the same pair are allowed. Compare only current records, with no history or missing names.',
  'Give A a conflicting name, then move the new row to B. Try a label that matches neither previous row. Follow which pair contradicts the rule.',
  (a,b,p)=>{
    const site=names[b],name=['Sky','Ray','Fog'][a],ok=a===b;
    return instrument('Station ID → current name',left('Unit register',['Unit','ID','Name'],[[1,'A','Sky'],[2,'B','Ray'],[3,site,name]],2,p)+
      status('Earlier '+site,['Sky','Ray'][b],'New '+site,name,p),ok?'Names agree':'Conflicting names',
      [['Added pair',site+' → '+name],['Prior name',['Sky','Ray'][b]],['Names for this ID',ok?1:2],['Fits rule',bool(ok)]]);
  },
  [depQ(1)],
  (i,r)=>{
    const n=i+5,h=2+i%3;
    return work('Each of '+(n+h)+' stations appears twice. Both rows show the same name for '+h+' stations. The other pairs disagree.'+(r?' A trusted register fixes two conflicting pairs.':' The pairs stay as recorded.'),
      count('How many station IDs still violate the naming rule?',n-(r?2:0),'IDs','Subtract agreeing and repaired pairs from the total number of stations.'),depQ(i));
  });

 lesson(32,'A partial rename','Expose an update anomaly when copied names diverge after a station is renamed.',
  'A station changes its public name.|Only some labels receive the update.|Switch to a shared station record.|Where could an old label survive?',
  make('Can a repeated station label become stale?', 'Yes, if the update misses a copy.','No, duplicate text stays linked automatically.','Only if the unit ID is reused.','Independent copies can disagree.'),
  make('What does a lookup use after a rename?', 'The same stable station ID','The spelling of every old label','The row number of the last unit','A name change leaves the reference unchanged.'),
  [step('Update limit','None','One row','Four rows'),ctrl('Layout','Copies','Lookup')],seq,
  'Station A is now called Nova instead of Sky. Four instrument rows display its name. In Copies each row stores that fact. In Lookup all four display the label from one shared station row. Simulate a writer limited to a chosen number of stored rows.',
  'Permit one stored row to change. Compare the resulting displays in both layouts. Check how many stored writes each layout needs for a complete rename.',
  (a,b,p)=>{
    const writes=Math.min([0,1,4][a],b?1:4),changed=b&&a?4:writes,stale=4-changed;
    return instrument('Rename Sky to Nova',left(b?'Lookup':'Copies',['Unit','Now'],range(4,j=>[j+1,j<changed?'Nova':'Sky']),changed-1,p)+
      status('Rows written',writes,'Stale displays',stale,p),'Station A   ·   write limit '+[0,1,4][a],
      [['Layout',b?'Lookup':'Copies'],['Write limit',[0,1,4][a]],['Rows written',writes],['Stale displays',stale],['Inconsistent copies',bool(stale>0&&stale<4)]]);
  },
  [records('A current label is copied onto eight units. Only three copies are renamed. How many rows are stale?',5,'Five independent copies still hold the old text.'),anomalyQ(1)],
  (i,r)=>{
    const n=2*i+9,h=2+i%3;
    return work('A renamed station appears on '+n+' instrument records. Each stores a separate copy of the old label. A writer updates '+h+' distinct copies.'+(r?' A second writer updates three records, one already updated by the first.':' The writer then stops.'),
      records('How many instrument rows still show the old label?',n-h-(r?2:0),'Count distinct copies changed, then subtract from the total.'),anomalyQ(i));
  });

 const joined=(xs,labels,p)=>table(24,64,202,'Stations',['ID','Name'],labels.map((l,j)=>[names[j],l]),-1,p)+
   xs.map((s,j)=>link(226,164+51.67*s,355,164+51.67*j,p,[T,A,V][s])).join('')+
   table(355,64,260,'Joined view',['Unit','Site','Name'],xs.map((s,j)=>[j+1,names[s],labels[s]]),xs.length-1,p);
 lesson(33,'Split and reconnect','Separate units from stations, then recover the unit view by matching each stable station key.',
  'Separate the stations from their instruments.|Trace each link to its label.|One station has no attached unit.|Which rows will the join return?',
  make('Can a station survive without instruments?', 'Yes, in a separate station table.','No, a station requires one instrument.','Only if it shares another ID.','The station table can store an empty site independently.'),
  make('Can matching a nonunique station ID duplicate a unit?', 'Yes, each matching parent creates another result row.','No, joins always remove duplicates.','Only if every unit has the same name.','A key makes each parent match unique.'),
  [ctrl('Third unit','A','B','C'),ctrl('Second unit','B','A')],seq,
  'There are three unique stations. Each unit requires one existing station. The inner join emits one row per matching pair. The view represents units with station names, so a station with no units remains only in the station table.',
  'Change the second and third links. Compare how many sites appear with how many units are returned. Try occupying all three sites.',
  (a,b,p)=>{
    const xs=[0,1-b,a],labels=['Sky','Ray','Fog'];
    return instrument('Look up each station name',joined(xs,labels,p),'Units 3   ·   sites shown '+unique(xs),
      [['Unit links',nameOwners(xs)],['Joined labels',xs.map(j=>labels[j]).join(', ')],['Joined rows',xs.length],['Absent sites',3-unique(xs)]]);
  },
  [records('Five instruments each reference one existing unique station. How many instrument rows does this inner join return?',5,'Each instrument has one match.'),joinQ(1)],
  (i,r)=>{
    const n=i+6,h=2+i%3;
    return work('A station table has '+(n+h)+' unique ID rows. Exactly '+h+' stations have no units. Each occupied station has two units with one required link each.'+(r?' A faulty copy of the parent table repeats one occupied station once. Join to that copy.':' Join to the parent table.')+' Count every matching pair.',
      records('Rows returned by the inner join?',2*n+(r?2:0),'Each occupied station matches two units. An extra copy of an occupied parent matches both units again.'),joinQ(i));
  });

 lesson(34,'The disputed label','Repair conflicting copies from a trusted register, store one label per station and rebuild the unit view.',
  'Two copies disagree about a station.|Check the approved station register.|Match every unit to that record.|Did any instrument change its home?',
  make('Do conflicting copies tell which name is correct?', 'No, an authority is required here.','Yes, keep the first occurrence.','Yes, keep the alphabetically last name.','Neither copying order nor spelling establishes which name is current.'),
  make('What must remain stable during this repair?', 'Every unit ID and its station link','The conflicting pair of names','The physical row order','The repair changes the labels and preserves the underlying instrument facts.'),
  [ctrl('View','Copies','Station table','Rejoined'),ctrl('Approved A','Sky','Nova')],seq,
  'The instrument list contains two conflicting labels for station A. The approved register is authoritative for each run. B is always Ray. Extract the links, store one approved name per site, then look up that name for every instrument. Reconstruct the original unit view with corrected labels.',
  'Read the conflicting copies and inspect both versions of the approved register. Rejoin with Nova approved. Switch to Sky and verify that all three original links survive.',
  (a,b,p)=>{
    const labels=[b?'Nova':'Sky','Ray'],xs=[0,0,1],old=['Sky','Nova','Ray'],fresh=xs.map(j=>labels[j]);
    const display=a===1?labels:a?fresh:old;
    const g=a===2?joined(xs,labels,p):left(a?'Stations':'Copies',a?['ID','Name']:['Unit','ID','Name'],a?labels.map((l,j)=>[names[j],l]):old.map((l,j)=>[j+1,names[xs[j]],l]),-1,p)+
      status('Approved A',labels[0],'Approved B','Ray',p);
    return instrument(['Find a disagreement','Store one name per ID','Recover the unit view'][a],g,'Unit links   ·   A, A, B',
      [['Approved A',labels[0]],['View',['Copies','Station table','Rejoined'][a]],['Unit links',nameOwners(xs)],['Labels shown',display.join(', ')],['Rows shown',display.length],['Corrections needed',old.filter((s,j)=>s!==fresh[j]).length]]);
  },
  [records('Four units link to A. Three copies say Ray, one says Sky. The trusted name is Sky. How many displayed rows need a correction?',3,'The approved name wins even when it is in the minority.'),trustQ(1),joinQ(2)],
  (i,r)=>{
    const n=i+7,h=2+i%3;
    return work('The catalog links '+n+' units to A and '+h+' units to B. At A, two labels say Sky and the rest say Ray. At B, all say Fog.'+(r?' The trusted register says A is Sky and B is Mist.':' The trusted register says A is Ray and B is Fog.')+' Restore the view from unique station rows without changing any link.',
      records('Displayed rows requiring a different name?',r?n-2+h:2,'Compare every existing label with its approved name.'),
      records('Instrument rows in the rebuilt view?',n+h,'Each original link matches exactly one approved station.'),trustQ(i));
  });

 const pageQ=i=>Q(i,'Why can the last occupied page have free slots?', 'A partial group still occupies a page.','Empty slots each need their own page.','Every row always occupies a page.','Several fixed-size records may share a page. The final page can be partly occupied.');
 const indexQ=i=>Q(i,'Why can a full scan cost less on a broad query?', 'The index may add reads without skipping enough data pages.','An index removes pages from the table.','A scan never reads stored data.','The directory has its own cost. A query covering most of the table may gain little from it.');
 const patternQ=i=>Q(i,'Why can identical result counts have different read costs?', 'Matching records may share a page or be spread out.','The result count determines every page address.','A cached page costs two more reads here.','Locality and which pages are already in memory both affect how many fetches are needed.');
 const workloadQ=i=>Q(i,'What evidence is still needed after a fast lookup?', 'Integrity checks and measurements on representative changes','Only the length of the index name','A claim that fewer reads guarantee correct data','The measured benefit depends on workload. An access path alone does not establish integrity.');
 const blocks=(capacity,n,p)=>{
   const total=Math.ceil(n/capacity);
   return repeat(4,j=>{
     const x=28+148*j,y=83,active=j<total,used=Math.max(0,Math.min(n-j*capacity,capacity));
     return rect(x,y,137,182,12,active?'#143551':K,active?T:D)+label(x+68,y+33,'Page '+(j+1),active?T:B,22)+
       repeat(capacity,s=>rect(x+16,y+49+121*s/capacity,105,115/capacity-4,5,s<used?'#226b6b':K,s<used?T:D)+
        (s<used?label(x+68,y+56+(s+.5)*121/capacity,j*capacity+s+1,W,20):''))+
       (active?tick(x+14,y+182,109,p):'');
   });
 };
 lesson(41,'Where the last row fits','Pack fixed-size records into pages and account for a partially filled final page.',
  'Place the records in order.|Another record reaches the storage boundary.|Change the slots on each page.|Where will the final record land?',
  make('Does unused space imply a completely unused page?', 'No, a partly filled page can hold data.','Yes, partial pages are discarded.','Only if there are many records.','Count a page as occupied when at least one slot holds a record.'),
  make('Can a larger capacity reduce the occupied page count?', 'Yes, when more rows fit per page.','No, every record takes a full page.','Yes, because some records disappear.','The packing rule changes how records share pages.'),
  [step('Records','6','7','10'),ctrl('Slots per page','3','4')],seq,
  'Pack each new record into the first free slot. Four candidate pages are shown. Count only occupied pages. Each record occupies one slot. Real page formats also have headers, alignment and variable record sizes.',
  'Compare six records with seven at three slots per page. Increase the capacity and trace how the last occupied page changes.',
  (a,b,p)=>{
    const n=[6,7,10][a],capacity=b+3,k=Math.ceil(n/capacity);
    return instrument(n+' records   ·   '+capacity+' slots per page',blocks(capacity,n,p),k+' occupied pages',
      [['Records',n],['Capacity',capacity],['Occupied pages',k],['Free slots on occupied pages',k*capacity-n]]);
  },
  [pages('Each page holds four records. How many occupied pages are needed for nine records?',3,'Two full pages and a partial page hold nine.'),pageQ(1)],
  (i,r)=>{
    const slots=3+i%3,n=(2*i+2)*slots+1;
    return work('Each page holds '+slots+' records. A compact file has '+n+' records.'+(r?' Append two records, then append one more.':' No rows move.')+' Start with empty space only at the end.',
      pages('Final occupied page count?',Math.ceil((n+(r?3:0))/slots),'Divide the final count by capacity and round up.'),pageQ(i));
  });

 const searchPath=(key,indexed,p)=>{
   const target=Math.floor((key-1)/3);
   let g=rect(52,75,226,53,10,indexed?'#225867':K,indexed?T:D)+label(165,109,'Directory',indexed?T:B,24)+
     rect(360,75,226,53,10,indexed?K:'#573e25',indexed?D:A)+label(473,109,'Linear scan',indexed?B:A,24);
   return g+repeat(4,j=>{
     const x=91+j*153,used=indexed?j===target:j<=target,c=indexed?T:A;
     return (used?seg([indexed?165:473,128],[x,205],c,3)+pin([(indexed?165:473)*(1-p)+x*p,128+77*p],c):'')+
       rect(x-64,205,128,77,9,used?'#163750':K,used?c:D)+label(x,235,'Page '+(j+1),used?c:B,20)+label(x,266,(3*j+1)+' – '+(3*j+3),W,25);
   });
 };
 lesson(42,'The directory shortcut','Compare a direct index lookup with a scan that stops at its first unique match.',
  'One instrument has a unique number.|The next target lies farther away.|Trace its path through a directory.|When does the shortcut cost more?',
  make('Is the index free to read?', 'No, the directory itself takes a page here.','Yes, all indexes are always in memory.','Yes, it replaces the data.','Our cold model charges one read for the directory.'),
  make('Can a scan stop after finding the requested ID?', 'Yes, this query asks for one unique record.','No, it must always return all rows.','Only if the key is duplicated.','A unique ID can have no second match.'),
  [ctrl('Target ID','1','11','2'),ctrl('Path','Scan','Directory')],seq,
  'Each data page holds three unique keys in ascending order. A cold scan reads from the first page to the match. The one-page index gives the address of a single data page. The query needs that row, so both directory and target pages must be read. Count page reads, not elapsed time.',
  'Find a late key by scanning and by directory. Compare the same paths for an early key. Explain where the extra read comes from.',
  (a,b,p)=>{
    const key=[1,11,2][a],target=Math.ceil(key/3),n=b?2:target;
    return instrument('Find the row for key '+key,searchPath(key,b,p),n+(n===1?' page read':' page reads'),
      [['Key',key],['Path',b?'Directory':'Scan'],['Target page',target],['Directory reads',b],['Data reads',b?1:target],['Total reads',n]]);
  },
  [pages('An index needs one directory page, then two distinct data pages. Nothing is cached. Total pages read?',3,'Both directory and data pages cost reads.'),indexQ(1)],
  (i,r)=>{
    const n=i+8,h=2+i%3;
    return work('The query scans all '+n+' pages without an index. With an index it reads '+h+' directory pages and '+(r?n-1:2)+' data pages, all distinct. Every page starts cold.',
      pages('Total pages read via the index?',h+(r?n-1:2),'Add both types of pages.'),
      pages('Extra reads by the more expensive path?',Math.abs(n-h-(r?n-1:2)),'Compare the larger count with the smaller one.'),indexQ(i));
  });

 const matchPages=[[0,0,0,0],[0,1,2,3],[1,1,2,2]];
 lesson(43,'Where the matches live','Separate the number of matching records from the number of distinct uncached pages they occupy.',
  'Four matching rows share a page.|Now spread those same matches apart.|Keep one page ready in memory.|How many pages still need fetching?',
  make('Do four matching rows require four new pages?', 'Only when all four use distinct uncached pages.','Yes, a page is fetched once per match.','No, every result uses one page.','Fetched pages stay in memory for this query.'),
  make('Can a warm page help when there are no matches on it?', 'No, the model requests only matching data pages.','Yes, each warm page halves all costs.','Yes, a warm page stores every match.','The saved fetch must be for a page this query actually uses.'),
  [ctrl('Placement','Together','Scattered','Pairs'),ctrl('Already cached','None','Page A')],seq,
  'An index has already supplied four row addresses. Count additional data-page fetches only. A cached page stays in memory. Rows are marked as circles, with a horizontal line below any page already in memory.',
  'Spread out the four matches. Start with A cached, then put the matches in pairs on B and C. Compare distinct pages with fetches.',
  (a,b,p)=>{
    const ids=matchPages[a],n=unique(ids),hits=b&&ids.includes(0)?1:0;
    const g=repeat(4,j=>{
      const x=95+150*j,k=ids.filter(x=>x===j).length,warm=j===0&&b;
      return rect(x-63,91,126,160,12,k?'#1e405b':K,warm?A:k?T:D)+label(x,126,'ABCD'[j],warm?A:W,26)+
        repeat(4,t=>disk([x+(t%2?23:-23),165+48*Math.floor(t/2)],16,t<k?'#256c75':K,t<k?T:D)+
          (t<k?pin([x+(t%2?23:-23),165+48*Math.floor(t/2)],T):''))+
        (warm?seg([x-52,264],[x+52,264],A,7):k?tick(x-48,264,96,p):'');
    });
    return instrument(b?'Page A already in memory':'Cold start',g,'Four matches   ·   fetches '+(n-hits),
      [['Match locations',ids.map(j=>'ABCD'[j]).join(', ')],['Cached first',b?'A':'None'],['Distinct pages',n],['New fetches',n-hits]]);
  },
  [pages('Three matches lie on B, B and D. B is already in memory. How many additional pages must be fetched?',1,'Only D is missing.'),patternQ(1)],
  (i,r)=>{
    const n=2*i+6,h=i%3+2;
    return work('A lookup requests '+n+' different data pages, with four matches per page. Exactly '+h+' requested pages are cached.'+(r?' A second lookup reuses those same pages and adds three unseen, uncached pages.':' No other pages are requested.')+' All fetched pages stay in memory.',
      pages('New page fetches across the whole trace?',n-h+(r?3:0),'Repeated references are free in this model. Count the initially missing pages and any newly requested cold pages.'),patternQ(i));
  });

 const rates=[[2,6,3],[6,2,2]],workloads=[[8,2],[2,8],[6,5]];
 lesson(44,'An index for this shift','Choose a measured access path for a workload after charging for both lookups and index maintenance.',
  'Compare two indexes on identical records.|Switch the pattern of incoming queries.|Now include maintenance for every update.|Which measurements support your recommendation?',
  make('Can one index be best for every workload?', 'The answer depends on measured query and update costs.','Yes, only the number of rows matters.','Yes, indexes always save writes.','Queries may use different keys. Maintaining a structure can also add work.'),
  make('Does fewer page touches imply that a catalog is valid?', 'No, separate checks establish validity.','Yes, integrity is a speed measurement.','Yes, if reads dominate the shift.','Efficient access and correct relationships are separate concerns.'),
  [ctrl('Site / time lookups','8 / 2','2 / 8','6 / 5'),ctrl('Updates','0','8')],seq,
  'Fixture measurements in page touches per operation, counting reads and writes equally. A site index costs 2 per site lookup, 6 per time lookup and 3 per update. A time index costs 6, 2 and 2 respectively. Add independent costs and choose fewer touches for this shift only. The same fixture and integrity rules apply to both.',
  'Switch the dominant query key. For six site and five time lookups, compare zero updates with eight. Identify when maintenance reverses your recommendation.',
  (a,b,p)=>{
    const [x,y]=workloads[a],z=b*8,totals=rates.map(([a,b,c])=>a*x+b*y+c*z),best=totals[0]<totals[1]?'Site':'Time';
    const g=left('Touches each',['Action','Site','Time'],[['Site',2,6],['Time',6,2],['Edit',3,2]],b?2:x>y?0:1,p)+
      repeat(2,j=>label(479,120+j*110,['Site','Time'][j]+'   '+totals[j],j?A:T,26)+rect(364,144+j*110,230,20,8,K,D)+
        rect(364,144+j*110,230*totals[j]/80*p,20,8,j?A:T));
    return instrument(x+' site   ·   '+y+' time   ·   '+z+' edits',g,best+' index uses fewer touches',
      [['Site lookups',x],['Time lookups',y],['Updates',z],['Site index touches',totals[0]],['Time index touches',totals[1]],['Fewer touches',best]]);
  },
  [count('Three site and two time lookups, one edit. A site index costs 2, 6 and 3 touches respectively. Shift total?',21,'touches','Add three pairs, two groups of six and one group of three.'),workloadQ(1)],
  (i,r)=>{
    const a=i+5,b=a+1+i%3,x=i%2?a:b,y=i%2?b:a,z=r?4*(b-a)+(i%4===0?-1:1):0,s=x*2+y*6+z*3,t=x*6+y*2+z*2;
    return work('One shift has '+x+' site lookups, '+y+' time lookups and '+z+' updates. In that order the measured touches per operation are 2, 6, 3 for the site index and 6, 2, 2 for the time index. Count all touches equally.',
      count('Site index touches?',s,'touches','Charge each operation at its site-index rate.'),count('Time index touches?',t,'touches','Use the time-index rates, including updates.'),
      Q(i,'Which index minimizes measured touches here?',s<t?'Site index':'Time index',s<t?'Time index':'Site index','Exactly tied','Compare the totals for the same workload. Other criteria would require more evidence.'),workloadQ(i));
  });

 const atomicQ=i=>Q(i,'Why should both edits be one transaction?', 'They must both take effect or neither may remain.','The debit should become permanent first.','Transactions make every proposed amount correct.','Atomicity governs whether the whole change takes effect. It cannot determine whether the requested amount was correct.');
 const snapshotQ=i=>Q(i,'How can a read-only report use one committed state throughout?', 'Use a single transaction snapshot for all its reads.','Sort separate reads by station name.','Read faster and assume no commit will occur.','A fixed snapshot gives both reads the same reference point despite other transactions committing.');
 const balanceQ=i=>Q(i,'Can an atomic change violate the quota rules?', 'Yes, an incorrect update can apply in full.','No, atomicity checks every business rule.','Only if the rows have duplicate IDs.','A complete change can break the required sum or produce a negative quota. Enforce both rules separately.');
 const traceQ=i=>Q(i,'What can explain a report that disagrees with every committed total?', 'The two observations may come from different committed states.','A transfer must have disappeared.','Consistent committed totals make a mixed report impossible.','Each observation can be correct at its own instant. Combining two snapshots can produce a total from neither.');
 const quotas='Two stations share ten observing slots. A starts with six and B starts with four. ';
 lesson(51,'A transfer interrupted','Separate temporary edits inside one transaction from the effects visible after commit or rollback.',
  'A transfer reserves some observing slots.|Stop midway through the proposed changes.|Try a different number of slots.|Which values survive a completed transaction?',
  make('Should an interrupted transfer leave one permanent debit?', 'No, the transaction should roll back.','Yes, incomplete edits always remain.','Only when the recipient has a larger ID.','The paired edits form one indivisible change.'),
  make('Do private intermediate values describe a completed transfer?', 'No, wait for a successful commit.','Yes, a single debit proves completion.','Yes, a proposal always commits.','A transaction may abort before it is committed.'),
  [ctrl('Stage','Debit staged','Abort','Commit both'),ctrl('Move','2','3')],seq,
  quotas+'A transfers slots to B. The private scratch row shows the writer’s temporary pair or final values. Abort undoes the pending debit. Commit both applies its debit and matching credit together. A separate reader sees only committed data.',
  'Interrupt the transfer before crediting B. Compare abort and commit for a three-slot transfer, then inspect the private debit stage.',
  (a,b,p)=>{
    const n=2+b,visible=a===2?[6-n,4+n]:[6,4],scratch=a?[...visible]:[6-n,4];
    const stage=['Debit only','Aborted','Committed'][a];
    return instrument('Move '+n+' slots from A to B',left('Slot counts',['View','A','B'],[['Writer',...scratch],['Reader',...visible]],a?1:0,p)+
      status('Stage',stage,'Visible total',sum(visible),p),'Reader sees committed slots',
      [['Stage',stage],['Requested move',n],['Writer A, B',scratch.join(', ')],['Reader A, B',visible.join(', ')],['Visible total',sum(visible)]]);
  },
  [count('A has nine slots. A debit of four is staged and then rolled back. How many slots remain at A?',9,'slots','The temporary debit is undone.'),atomicQ(1)],
  (i,r)=>{
    const n=i+9,h=2+i%3;
    return work('A starts with '+n+' slots and B with '+h+'. A transfer of three from A to B aborts after its debit.'+(r?' A new transfer of two from A to B then commits both edits.':' No other changes occur.'),
      count('Final slots at A?',n-(r?2:0),'slots','Ignore the aborted move. Count only committed debits.'),count('Final slots at B?',h+(r?2:0),'slots','An aborted debit produces no credit.'),atomicQ(i));
  });

 const regimes=['Read committed','Repeatable read'];
 const isolation='Use PostgreSQL-style read-only snapshots. Read committed takes a fresh snapshot at each statement start. Repeatable read uses the snapshot from the first read throughout the transaction. There are no writes by the reader. ';
 const schedule=(times,selected,p)=>{
   const places=[91,243,395,547];
   return seg([places[0],159],[places[3],159],D,5)+
    seg([places[0],159],[places[0]+(places[selected]-places[0])*p,159],T,4)+
    times.map(([event,v],i)=>{
      const x=places[i],c=i>selected?B:i===selected?A:T;
      return rect(x-68,75,136,54,11,K,c)+label(x,109,event,c,21)+seg([x,129],[x,191],c,3)+
        disk([x,159],i===selected?12:8,c,K)+rect(x-66,191,132,56,10,'#152c41',D)+label(x,227,v,c,23);
    }).join('')+pin([places[0]+(places[selected]-places[0])*p,159],W);
 };
 lesson(52,'Two reads, one observer','Distinguish a statement snapshot from a transaction snapshot by repeating a read around a commit.',
  'Record the first station reading.|A writer commits between two reads.|Try a single fixed snapshot.|Can the second reading differ?',
  make('Can committed values change between two statements?', 'Yes, another transaction can commit between them.','No, a read locks every station here.','No, a reader prevents all later commits.','A concurrent writer may commit while this report is running.'),
  make('Does a fixed snapshot stop the writer in this example?', 'No, it selects which values the reader observes.','Yes, all commits are forbidden.','Yes, the second statement cancels the writer.','A snapshot fixes the report’s view. Other work can continue.'),
  [ctrl('Writer commits','Before both','Between reads','After both'),ctrl('Observer',...regimes)],seq,
  isolation+'Station A changes from six slots to four at one committed edit. The two reads of A belong to the same transaction. The four markers are ordered from left to right.',
  'Place the commit between the reads. Compare the second value under each snapshot rule, then move the commit past both reads.',
  (a,b,p)=>{
    const x=a===0?4:6,y=b?x:a<2?4:6,order=[['Read A',x],['Read A',y]];
    order.splice(a,0,['Commit',4]);
    return instrument(regimes[b],schedule([['Initial',6],...order],3,p)+label(320,287,'Read pair   ·   '+x+' then '+y,W,23),
      x===y?'Same result':'Value changed between reads',
      [['Commit',['Before both','Between reads','After both'][a]],['Rule',regimes[b]],['First read',x],['Second read',y],['Final stored A',4]]);
  },
  [count('Read committed sees A at six. The writer commits A at four before the next statement begins. What does the second read return?',4,'slots','It takes a new snapshot.'),snapshotQ(1)],
  (i,r)=>{
    const n=i+10,h=2+i%3;
    return work('A read-only report first sees '+n+' slots. A writer commits a reduction of '+h+' before the second read. '+(r?'Another writer commits an increase of one before the third read.':'No more commits occur before the third read.')+' Compare independent reports under the two snapshot rules.',
      count('Third value under read committed?',n-h+Number(r),'slots','The third statement includes every prior commit.'),count('Third value under repeatable read?',n,'slots','The fixed snapshot comes from the first read.'),snapshotQ(i));
  });

 lesson(53,'A balanced but invalid edit','Evaluate a fixed total and a nonnegative quota rule independently before accepting a proposed transfer.',
  'The stations share a fixed allocation.|Check the proposed debit and credit.|An edit can break two rules.|Is the total alone enough?',
  make('Can a negative station balance coexist with the right total?', 'Yes, an excessive credit can offset it.','No, a correct sum forces both entries positive.','Only with missing records.','Conservation is a property of the pair. Each entry must also be feasible.'),
  make('Should a mismatched debit and credit be accepted here?', 'No, the stated total must be preserved.','Yes, if both rows exist.','Yes, if the debit is atomic.','The model evaluates proposed values against the declared business rules.'),
  [ctrl('Debit A','2','5','7'),ctrl('Credit B','2','7')],[[0,0],[1,0],[2,0],[2,1]],
  quotas+'Propose a debit from A and a credit to B. The checker accepts only if the final sum is ten and neither quota is negative. This models two explicit rules, independent of transaction atomicity.',
  'Create an incorrect sum with nonnegative entries, then break both rules. Restore the sum while leaving one quota negative. Locate a valid edit.',
  (a,b,p)=>{
    const d=[2,5,7][a],c=b?7:2,vals=[6-d,4+c],total=sum(vals),ok=vals.every(x=>x>=0);
    return instrument('Debit '+d+'   ·   credit '+c,left('Proposed edit',['Site','Start','End'],[['A',6,vals[0]],['B',4,vals[1]],['Total',10,total]],2,p)+
      status('Sum is ten',bool(total===10),'Nonnegative',bool(ok),p),ok&&total===10?'Accept':'Reject',
      [['Debit',d],['Credit',c],['Proposed A, B',vals.join(', ')],['Total',total],['Nonnegative',bool(ok)],['Accept',bool(total===10&&ok)]]);
  },
  [count('A starts at four, B at six. An edit moves five from A to B. Count broken rules among total ten and no negative quota.',1,'rules','The sum is ten but A would be negative.'),balanceQ(1)],
  (i,r)=>{
    const n=i+7,h=3+i%3,d=n+(i%2?1:-1),c=d+Number(r);
    return work('Stations have '+n+' and '+h+' slots. Debit the first by '+d+' and credit the second by '+c+'. Require an unchanged sum and no negative station. Evaluate the proposal before deciding.',
      count('Proposed sum?',n+h+Number(r),'slots','Subtract the debit and add the credit to the starting sum.'),
      count('How many of the two rules fail?',i%2+Number(r),'rules','Compare the sum with its original value, then check both individual quotas.'),balanceQ(i));
  });

 const orders=['A then B','B then A','Fixed A then B'];
 lesson(54,'The impossible report','Replay two committed edits on a disposable ledger and locate the snapshot mismatch behind an impossible total.',
  'The observer records one station.|A transfer moves three slots across.|A second edit returns one slot.|Which snapshot supplied the final reading?',
  make('Can two balanced commits yield an unbalanced report?', 'Yes, if it combines reads from different states.','No, correct transfers make every report consistent.','Only if both debit the same amount.','A read can be individually valid while a pair has no common snapshot.'),
  make('Does changing the read order affect which values mix?', 'Yes, different stations can supply the earlier value.','No, the earlier station is always A.','Only if accounting rules change.','Read order determines which observation is old.'),
  [step('Event','First read','Move 3 to B','Return 1 to A','Second read'),ctrl('Read order',...orders)],[[0,0],[1,0],[2,0],[3,0]],
  quotas+isolation+'Read one station. A writer commits three from A to B, then commits one back in a second transaction. Read the other station. Both ordinary orders use read committed. Fixed A then B uses repeatable read. Every schedule is replayed from the same initial ledger.',
  'Advance through both edits and collect the second value. Keep the final event selected and compare reversed order and a fixed snapshot. Look for an impossible report despite valid ledger totals.',
  (a,b,p)=>{
    const states=[[6,4],[3,7],[4,6],[4,6]],now=states[a],first=b===1?1:0,second=1-first;
    const read1=states[0][first],read2=(b===2?states[0]:states[3])[second],ready=a===3;
    const entries=[['Read '+'AB'[first],read1],['To B',a>=1?'3, 7':'…'],['To A',a>=2?'4, 6':'…'],['Read '+'AB'[second],ready?read2:'…']];
    const g=schedule(entries,a,p)+label(320,287,'Stored A, B   ·   '+now.join(', '),W,23);
    return instrument(orders[b],g,ready?'Reported sum '+(read1+read2)+'   ·   stored 10':'Waiting for the other value',
      [['Event',a+1],['Order',orders[b]],['Stored A, B',now.join(', ')],['Stored total',sum(now)],['First observation',read1],['Second observation',ready?read2:'Pending'],['Reported sum',ready?read1+read2:'Pending']]);
  },
  [count('Read A at six. A moves three to B, B returns one to A. B began at four. A fresh statement now reads B. What total does the report give?',12,'slots','The old A is six and the new B is six. No committed pair has that total.'),traceQ(1),snapshotQ(2)],
  (i,r)=>{
    const n=i+9,h=3+i%3,m=2+i%4;
    return work('A has '+n+' slots, B has '+h+'. A read-committed report reads '+(r?'B':'A')+' first. Two transfers commit in order. Move '+m+' from A to B, then one back. The next statement reads '+(r?'A':'B')+'. Compare this with a read-only report using a single opening snapshot.',
      count('Reported sum with these two statement snapshots?',n+h+(r?-1:1)*(m-1),'slots','Combine the earlier observation with the other station’s final balance.'),
      count('Sum if both reads use the first snapshot?',n+h,'slots','The opening pair is internally consistent.'),traceQ(i),snapshotQ(i));
  });

 const schemaQ=i=>Q(i,'Why record the schema version with each staged copy?', 'It specifies how to interpret the stored units.','It forces all values to be positive.','It makes every conversion reversible.','Without a version, a number such as 300 may represent very different quantities in different layouts.');
 const copyQ=i=>Q(i,'What can restoring an older snapshot alone establish?', 'The recorded state at its capture point can be recovered if the restore checks pass.','All later changes are present.','The live state is permanently frozen.','A snapshot captures a point in time. Later changes need other evidence or a newer recovery point.');
 const verifyQ=i=>Q(i,'Why compare fields by stable ID after a trial restore?', 'Counts alone miss substituted rows and changed values.','Row order is a primary key.','A matching row count proves all fields match.','Check for missing or extra IDs, altered values, invalid references and the right version. Test the application against a restored copy.');
 const reverseQ=(i,pairs,replaced=false)=>Q(i,'Did this trial restore the catalog exactly?',
   'No. The total stayed the same, but some IDs have the wrong lengths.',
   'Yes. Matching totals prove that every asset kept its length.',
   'No. Converting whole meters to centimeters rounded some lengths.',
   'The unit conversion is exact, but '+2*pairs+' IDs have swapped lengths.'+(replaced?' ID T is also missing and ID U is new.':''),
   'Compare each recovered row with the original row for that ID.');
 const dry='This is a disposable in-memory catalog. Its original stays unchanged. ';
 lesson(61,'When a field changes units','Distinguish an exact versioned conversion from a mistaken relabeling of a length field.',
  'The old register records whole meters.|The new field stores centimeters.|Keep the identifier through the conversion.|What happens if only labels change?',
  make('Should the same physical length have the same stored number after changing units?', 'Usually no, the number depends on the unit.','Always yes, a label is enough.','Only the primary key should change.','A meter and a centimeter represent different lengths.'),
  make('Which fact should be unchanged by migration?', 'The physical length for each ID','The scale of the new unit','The number of digits in storage','Compare values in the same unit before drawing conclusions.'),
  [ctrl('Stage','Version one','Convert','Relabel only'),ctrl('Asset','Tripod','Rail')],seq,
  dry+'Version one stores a positive whole number of meters. Version two needs whole centimeters. There are 100 centimeters per meter. Compare a staged conversion with a copy that changes only the unit label. The model has enough integer capacity for each fixture.',
  'Read the version and unit, then switch assets. Compare a true conversion with a relabel. Trace the same asset ID through each step.',
  (a,b,p)=>{
    const id=b?'Rail':'Tripod',m=b?8:2,unit=a?'cm':'m',n=m*(a===1?100:1),physical=a?n:m*100;
    const g=field(142,121,'Original '+id,m+' m',T,204)+field(497,121,'Version '+(a?2:1),n+' '+unit,A,204)+link(245,121,394,121,p)+
      label(97,225,'Before',B,21)+label(97,272,'After',B,21)+
      rect(168,206,m*53,22,5,T)+rect(168,253,physical*53/100,22,5,A);
    return instrument(['Original schema','Convert to centimeters','Change label only'][a],g,physical===m*100?'Same length':'Length changed',
      [['Asset ID',id],['Stage',['Version one','Convert','Relabel only'][a]],['Stored value',n+' '+unit],['Length in cm',physical],['Length preserved',bool(physical===m*100)]]);
  },
  [count('A four-meter rail is converted exactly. Stored whole centimeters?',400,'cm','Multiply whole meters by one hundred.'),schemaQ(1)],
  (i,r)=>{
    const m=i+6,h=2+i%3;
    return work('A version-one record measures '+m+' meters. Version two stores centimeters. Each meter is one hundred centimeters.'+(r?' A later edit extends the converted length by '+h+' centimeters.':' No edit follows.'),
      count('Final stored centimeters?',m*100+(r?h:0),'cm','Convert the original quantity before adding an edit already expressed in centimeters.'),schemaQ(i));
  });

 lesson(62,'The frozen catalog','Choose a snapshot by its capture point and distinguish a faithful restore from a current copy.',
  'Capture the first committed catalog.|New records arrive after that snapshot.|Open a later recovery point.|Which observations can each copy contain?',
  make('Will an earlier snapshot include future commits?', 'No, it records an earlier state.','Yes, all snapshots update forever.','Only if the rows have small IDs.','The saved copy is separate from the evolving live state.'),
  make('Is an older snapshot necessarily broken if it lacks later rows?', 'No, compare it with its capture point.','Yes, it must match the latest catalog.','Yes, every copy has every commit.','Recovery point and recovery accuracy are different questions.'),
  [ctrl('Snapshot','Opening','After batch one','Final'),ctrl('Second batch','1 row','3 rows')],[[0,0],[0,1],[1,1],[2,1]],
  dry+'There are four opening records. One batch adds two records and the next adds either one or three. Both commit in full. Each snapshot is a complete copy at the indicated point. Restore only that snapshot, with no later log replay.',
  'Vary the second batch while selecting the opening snapshot. Advance the snapshot and compare the recovered rows with the final live count.',
  (a,b,p)=>{
    const history=[4,6,7+2*b],events=['Opening','First batch','Final'];
    const g=repeat(3,j=>{
      const x=116+j*204,c=a===j?A:T;
      return rect(x-90,80,180,196,14,j===a?'#463422':K,c)+label(x,115,events[j],c,22)+
        repeat(history[j],s=>rect(x-58+41*(s%3),137+28*Math.floor(s/3),32,20,4,c))+
        label(x,255,history[j]+' rows',W,23)+(a===j?tick(x-64,276,128,p,A):'');
    });
    return instrument('Restore only the selected copy',g,'Restored '+history[a]+'   ·   live '+history[2],
      [['Second batch',1+2*b],['Selected point',events[a]],['Restored rows',history[a]],['Latest rows',history[2]],['Newer rows absent',history[2]-history[a]]]);
  },
  [records('A snapshot contains seven committed rows. Three more arrive later. Restore the snapshot alone. Recovered rows?',7,'Later rows were absent at capture.'),copyQ(1)],
  (i,r)=>{
    const n=i+7,h=2+i%3;
    return work('The opening catalog has '+n+' records. A first batch adds '+h+' rows, then a second adds four. Both commit. Restore only the snapshot taken '+(r?'after the first batch but before the second.':'before either batch.')+' No changes are replayed.',
      records('Recovered rows?',n+(r?h:0),'Include only commits at or before capture.'),records('Final live rows absent from that snapshot?',4+(r?0:h),'Count only later additions.'),copyQ(i));
  });

 const original=[['R','A',3],['S','B',5],['T','A',8]];
 const comparisons=(src,other)=>{
   const byId=new Map(other.map(row=>[row[0],row]));
   const changed=src.filter(([id,site,len])=>byId.get(id)?.[1]!==site||byId.get(id)?.[2]!==len);
   const extra=other.filter(([id])=>!src.some(x=>x[0]===id)).length;
   return {changed:changed.length,extra,exact:!changed.length&&!extra&&byId.size===other.length};
 };
 const showRows=xs=>xs.map(row=>row.join(' ')).join(' · ');
 lesson(63,'Same count, different records','Test an in-memory restore against station references and values by ID, independently of display order.',
  'Compare a copy with its source.|One length differs in the copy.|Reverse the order of the rows.|Which station links still resolve?',
  make('Does reversing the display order alter a record?', 'No, compare each row by ID.','Yes, a record is its row number.','Yes, the fields are sorted independently.','An order-free relation preserves the same facts when the presentation changes.'),
  make('Can a new parent reference break an otherwise complete copy?', 'Yes, the destination might be absent.','No, unchanged row counts prove the links.','No, the label creates its parent.','A restored link must lead to an existing station.'),
  [ctrl('Copy','Exact','Wrong length','Broken link'),ctrl('Order','Original','Reversed')],seq,
  dry+'Each asset row contains ID, station and length in meters. Only A and B exist. Compare every restored row to the source by ID, then test the station links. A display order change by itself is harmless.',
  'Inspect the wrong length and reverse the display. Change to a missing station reference. Compare each fixture with the exact copy.',
  (a,b,p)=>{
    const xs=original.map(row=>row.slice());
    if(a===1)xs[1][2]=6;
    if(a===2)xs[1][1]='C';
    if(b)xs.reverse();
    const diff=comparisons(original,xs),broken=xs.filter(row=>!['A','B'].includes(row[1])).length;
    const g=table(24,64,273,'Original',['ID','Site','m'],original,-1,p)+table(344,64,273,'Restore',['ID','Site','m'],xs,a?1:-1,p);
    return instrument('Compare by asset ID',g,'Different rows '+diff.changed+'   ·   broken links '+broken,
      [['Original',showRows(original)],['Restored',showRows(xs)],['Equal counts',bool(xs.length===original.length)],['Changed rows',diff.changed],['Broken links',broken],['Exact',bool(diff.exact)]]);
  },
  [verifyQ(1)],
  (i,r)=>{
    const n=i+9,h=i%3+2;
    return work('A restore contains the same '+(n+h)+' IDs as the original. For '+h+' rows the stored lengths changed. Two rows have different and invalid parent IDs.'+(r?' One of these two also has a changed length.':' The two groups are disjoint.')+' No other fields differ.',
      records('Rows exactly matching the source by ID?',n-(r?1:2),'Subtract the distinct rows with any change. Count a double failure once.'),verifyQ(i));
  });

 lesson(64,'The round-trip rehearsal','Prove or refute recovery for a staged migration with an exact inverse and a stable ID comparison.',
  'Hold the source catalog unchanged.|Stage a new version beside it.|Reverse the conversion on a copy.|Does every record survive the round trip?',
  make('Is a matching total length enough evidence?', 'No, two incorrect lengths can cancel.','Yes, totals identify every asset.','Yes, unit conversions keep totals unique.','A swap preserves the aggregate while changing individual facts.'),
  make('Why keep the original as a separate reference?', 'It provides an independent comparison for recovery.','It makes the staged conversion correct automatically.','It prevents every future error.','An unchanged baseline lets the test detect differences.'),
  [ctrl('Step','Source','Staged cm','Back to m','Compare'),ctrl('Staging','Exact','Swap R and S lengths','Replace T with U')],[[0,0],[1,0],[2,0],[3,0]],
  dry+'Each original row contains asset ID, station and whole meters. Multiply lengths by 100 for version two. Reverse by dividing by 100 only when every length maps exactly to a whole meter. Compare the complete key set and every recovered value with version one. Faults affect the staged copy alone.',
  'Stage and reverse an exact conversion, then compare. Keep Compare selected and inject a swapped pair or changed ID. Check which mistakes the totals miss.',
  (a,b,p)=>{
    const staged=original.map(([id,site,m])=>[id,site,m*100]);
    if(b===1)[staged[0][2],staged[1][2]]=[staged[1][2],staged[0][2]];
    if(b===2)staged[2][0]='U';
    const reversible=staged.every(row=>row[2]%100===0);
    const back=reversible?staged.map(([id,site,cm])=>[id,site,cm/100]):[];
    const current=a===0?original:a===1?staged:back,diff=comparisons(original,back);
    const names=['Source','Staged','Reversed','Compared'],f=['Exact','Swap lengths','Replace ID'];
    const g=table(24,64,273,'Original',['ID','Site','m'],original,-1,p)+
      table(344,64,273,names[a],['ID','Site',a===1?'cm':'m'],current,a&&b?b===1?0:2:-1,p);
    return instrument('Trial   ·   '+f[b],g,a===3?(diff.exact?'Exact round trip':'Mismatch   ·   total unchanged'):'Source retained',
      [['Step',names[a]],['Trial',f[b]],['Original in m',showRows(original)],['Current in '+(a===1?'cm':'m'),showRows(current)],['Current total in m',sum(current.map(row=>row[2]))/(a===1?100:1)],['Original IDs changed or absent',a===3?diff.changed:'Pending'],['Extra IDs',a===3?diff.extra:'Pending'],['Exact round trip',a===3?bool(diff.exact):'Pending']]);
  },
  [records('Three lengths 2, 3 and 5 meters are staged as 300, 200 and 500 centimeters under their respective IDs. Convert back. How many original rows differ?',2,'The first pair was swapped despite a correct total.'),verifyQ(1),reverseQ(2,1)],
  (i,r)=>{
    const n=3*i+15,h=2+i%3,same=n-2*h-Number(r);
    return work('A trial converts '+n+' distinct asset lengths from whole meters to centimeters. During staging, '+h+' disjoint pairs swap lengths without moving their IDs.'+(r?' On another row, ID T becomes U, an unused ID.':' The IDs are unchanged.')+' No other fields change. After conversion back to meters, the total length still matches.',
      records('Original rows recovered with identical ID and fields?',same,'Each swapped pair affects two originals.'+(r?' One more original ID is missing.':'')+' That leaves '+same+' identical rows.'),
      count('Unexpected restored IDs?',Number(r),'IDs',r?'U is the only new ID. The swaps keep their original IDs.':'Swapping lengths leaves all original IDs in place.'),verifyQ(i),reverseQ(i,h,r));
  });
})(typeof window==='undefined'?globalThis:window);
