/* SQL • Relational examples over fictional observatory records. Each mission is a deterministic
   transform of its indexed controls and playback clock. No remote data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const round=x=>Number.isSafeInteger(x)&&x>=0?x%192:0;
 const ctl=(id,label,values,type='select')=>({id,label,options:values.map(String),initial:0,type});
 const probe=(label,a,b)=>({label,values:{a,b}});
 const specimen=(scene,...questions)=>({scene,questions});
 const number=(ask,number,unit,why,clue,numericTolerance=1e-6)=>({ask,number,unit,why,clue,numericTolerance});
 function pick(seed,ask,key,b,c,why,clue){
   const answer=(seed+ask.length)%3,options=seed%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const result=(model,rows,note,task)=>({model,rows:rows.map(([a,b])=>[a,String(b)]),note,task,ready:true});
 const Cyan='#81ece2',Gold='#ffca7c',White='#eef9ff',Gray='#91acc9',Rose='#ffa095';
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
 const rect=(x,y,width,height,fill,rx=7,stroke='none',sw=2)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const line=(x,y,u,v,color=Gray,sw=4,dash='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const dot=(x,y,r,color=Cyan,rim='none',sw=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${rim}" stroke-width="${sw}"/>`;
 const poly=(pts,fill,stroke='none',sw=2)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
 const txt=(x,y,value,color=White,size=34)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}">${esc(value)}</text>`;
 const many=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const diamond=(x,y,s,col)=>poly([[x,y-s],[x+s,y],[x,y+s],[x-s,y]],col,'#142138',2);
 const beacon=(x,y,c=Cyan)=>dot(x,y,19,'none',c,2)+dot(x,y,10,c,'#061628',3)+dot(x-2,y-3,3,'white');
 const panel=(x,y,w,h)=>rect(x,y+5,w,h,'#041021',21)+rect(x,y,w,h,'#0c2037',21,'#38546f',3);
 function frame(key,title,bottom,body,f){
   const id='orbdb'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="630" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#174f59"/><stop offset=".62" stop-color="#102e38"/><stop offset="1" stop-color="#080b18"/></radialGradient>
     <linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#bdced7"/><stop offset=".18" stop-color="#688796"/><stop offset=".55" stop-color="#29415b"/><stop offset="1" stop-color="#0b1729"/></linearGradient></defs>
     ${rect(0,0,800,450,'url(#'+id+'n)',0)}
     ${many(46,i=>dot((i*137+17)%800,65+(i*i*31+17*i)%300,i%5===0?1.8:.9,'#8addff99'))}
     ${many(9,i=>line(400+(i-4)*54,300,400+(i-4)*136,405,'#6999ef43',2))}
     ${line(0,359,800,359,'#60789939',2)}
     ${body.replaceAll('@metal','url(#'+id+'m)')}
     ${rect(0,0,800,63,'#031125db',0)}${txt(400,43,title,White,36)}
     ${rect(0,385,800,65,'#041022ea',0)}${txt(400,429,bottom,Gold,34)}
   </svg>`;
 }


 const opts=(seed,ask,list,why,clue)=>pick(seed,ask,...list.split('|'),why,clue);
 function lesson(tag,m){
   const id='U06-P06-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
   const {film,paint,observe,transfer,advanced,controls,...lesson}=m;
   const channels=controls.map(([label,values],j)=>ctl(j?'b':'a',label,values,values.length>3?'range':'select'));
   const experiment=values=>observe(...channels.map(c=>{
     const n=values?.[c.id];
     return Number.isInteger(n)&&n>=0&&n<c.options.length?n:0;
   }));
   const draw=({time=0,mode='intro',values={},data,motion=true}={})=>{
     const intro=mode==='intro',t=Math.max(0,Math.min(16,+time||0));
     const beat=intro?Math.min(3,Math.floor(t/4)):3;
     const f=intro&&motion?(t-beat*4)/4:.75;
     const state={beat,intro,f,glide:.5-.5*Math.cos(Math.PI*f)};
     const [a,b]=film[beat];
     const d=intro?experiment({a,b}):data?.model?data:experiment(values);
     const [title,footer,body]=paint(d.model,state);
     return frame(tag,title,footer,body,state);
   };
   bank[id]={...lesson,id,city:id,controls:channels,subject:'SQL',experiment,draw,
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i))};
 }

 function arrow(x,y,u,v,col=Cyan,width=5){
   const length=Math.hypot(u-x,v-y);
   if(length<1)return dot(x,y,4,col);
   const a=(u-x)/length,b=(v-y)/length,h=Math.min(14,.38*length);
   return line(x,y,u-a*h*.6,v-b*h*.6,col,width)+poly([[u,v],[u-h*a+.55*h*b,v-h*b-.55*h*a],[u-h*a-.55*h*b,v-h*b+.55*h*a]],col);
 }


 const Violet='#bfacff',Deep='#071a2b';
 const scan=(x,y,w,s,c=Cyan)=>line(x,y,x+w,y,Gray,3)+beacon(x+s.glide*w,y,c);
 const tag=(x,y,value,c=Cyan)=>txt(x,y,value,c,30);
 const intro=(s,t,u)=>s.intro?t:u;
 const times=(count,one,many)=>count+' '+(count===1?one:many);
 const run=(tag,m)=>lesson(String(tag),{...m,lines:speech[tag].split('|'),guide:[m.guide],trials:m.trials.map(([a,b,label])=>probe(label,a,b))});
 const state=(a,b,rows,note,task,details={})=>result({a,b,...details},rows,note,task);

 function classify(i,ask,choices,k,why,hint){
   const parts=choices.split('|');
   return pick(i,ask,parts[k],...parts.filter((_,j)=>j!==k),why,hint);
 }
 const lessons=(id,m,caseStudy)=>run(id,{...m,transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true)});



 const claim=classify;
 const Mint='#80eabd',Slate='#367481';
 const card=(x,y,w,h,c=Slate)=>rect(x-w/2+3,y-h/2+5,w,h,'#030c20',16)+rect(x-w/2,y-h/2,w,h,'#071c24',15,c,3);
 const chip=(x,y,w,v,c=Cyan)=>card(x,y,w,63,c)+tag(x,y+10,v,c);

 const report=(i,ask,right,a,b,why,clue)=>pick(i,ask,String(right),String(a),String(b),why,clue);
 const origin=(i,rev,n,step=5)=>n+step*i+Number(rev);
 const display=x=>x===null?'NULL':String(x);
 const list=xs=>xs.length?xs.map(display).join(', '):'None';
 const total=xs=>xs.reduce((x,y)=>x+y,0);
 const unique=xs=>Array.from(new Set(xs));
 const stations=['A','B','C'];
 const readings=[[11,'A',8,4],[12,'A',9,null],[13,'B',8,0],[14,'B',10,4],[15,'A',9,2]]
   .map(([id,site,tick,v])=>({id,site,tick,v}));
 const keyed=(rows,name)=>rows.map(row=>row[name]);
 const ids=rows=>list(keyed(rows,'id'));
 const known=v=>v!==null;
 const bySite=site=>readings.filter(row=>row.site===site);
 const parts=['id','site','tick','v'];
 const info='Each row is one observation. The id is unique and non-null. The site code can repeat. The tick is an integer time and v is a number or NULL.';
 function grid(x,y,w,h,fields,body,active=[],column=-1){
   const dy=h/(body.length+1),dx=w/fields.length;
   const cell=(text,j,r,c)=>txt(x+dx*(j+.5),y+(r+.5)*dy+10,text,c,29);
   return panel(x,y,w,h)+fields.map((name,j)=>cell(name,j,0,column===j?Gold:Cyan)).join('')+
     body.map((row,i)=>{
       const sel=active.includes(i);
       return rect(x+7,y+(i+1)*dy,w-14,dy-3,sel?'#5a3f23':i%2?'#193642':'#102738',6)+
       row.map((v,j)=>cell(display(v),j,i+1,sel||column===j?Gold:v===null?Gray:White)).join('')+
       (sel?diamond(x+13,y+(i+1.5)*dy,7,Gold):'');
     }).join('');
 }
 const step=(x,y,w,s)=>scan(x,y,w,s,Cyan);
 function table(s,title,bottom,rows,options={}){
   const {columns=parts,source=readings,focus=-1,side=[],size=468}=options;
   const body=source.map(r=>columns.map(c=>r[c])),active=source.map((r,i)=>rows.includes(r)?i:-1);
   return [title,bottom,grid(37,76,size,284,columns,body,active,focus)+
     side.map((v,j)=>chip(400+size/2,223+84*(j-(side.length-1)/2),702-size,v,j===0?Gold:Cyan)).join('')+
     step(72,372,656,s)];
 }
 function columnsView(s,heading,caption,names,vals,cues=[]){
   return [heading,caption,grid(76,85,648,260,names,vals,cues)+step(106,365,588,s)];
 }
 const runPair=(x,y,u,v,s,c=Gold)=>arrow(x,y,u,v,c)+beacon(x+(u-x)*s.glide,y+(v-y)*s.glide,c);

 const speech={
   11:'Each row describes a separate observation.|A column carries one named field.|Station names can occur many times.|Which field identifies just one record?',
   12:'Start with the full observation list.|Choose one station for the report.|Choose the fields to display.|Did either step remove repeated values?',
   13:'A report lists several observation times.|Two readings share a time.|Sorting by time leaves a tie.|Which extra field would settle it?',
   14:'The team needs a repeatable timeline.|Sort the readings by time first.|Look inside each group of ties.|Can every run show identical positions?',
   21:'Two stations send several observations.|One rule checks the station.|Another rule checks the reading.|Which rows satisfy the combined condition?',
   22:'The archive shows an empty reading.|Another row holds a measured zero.|Those records represent different evidence.|Which test asks about missing values?',
   23:'The same number appears several times.|A report asks for distinct values.|Adding a station changes the comparison.|Which rows still count as duplicates?',
   24:'A station reports a real zero.|A second report lacks a measurement.|The chart must preserve that distinction.|Which rows belong in each total?',
   31:'The chart starts with individual records.|Place each into its station group.|The report now summarizes each group.|Which individual details are no longer visible?',
   32:'One group has a missing reading.|Count its rows and then its measurements.|Compare the totals side by side.|Which count answers the question?',
   33:'First select the eligible records.|Now build a group per station.|One more rule tests the totals.|Which stations belong in this report?',
   34:'The stations send their own subtotals.|An auditor checks the full archive.|Two totals describe different populations.|Can you reconcile every source record?',
   41:'Two tables use the same station code.|Draw one link for every match.|One station may have several readings.|How many rows will the join produce?',
   42:'One station has no matching reports.|The report still needs that station.|Watch the unmatched side of the join.|Which fields can remain blank?',
   43:'Several records share one key.|A second table repeats that key.|Each match creates another result row.|How many pairs did we actually observe?',
   44:'A missing reading still has a record.|An empty station has no record.|The dashboard must distinguish both cases.|Which column proves a match occurred?',
   51:'The query asks a smaller question first.|Find the comparison value for this station.|Now check each reading against that value.|Which records exceed their own station average?',
   52:'A report starts with an intermediate table.|Give the first result a name.|A later step can reference it.|Which rows reach the outer query?',
   53:'The team needs a running total.|Keep every individual row in view.|Move through the chosen time order.|Which earlier rows contribute right now?',
   54:'Two stations post the same score.|A second region begins a fresh ranking.|Ties must keep the same rank.|What comes after the tied stations?',
   61:'Two plans return the same records.|One examines the full table.|Another can narrow the search.|What does a plan actually tell us?',
   62:'An index orders keys together.|The first key selects a station.|A time range narrows that station further.|Which entries sit together in the index?',
   63:'A report reads the current archive.|Another writer commits a new reading.|One reader keeps its original view.|Which count belongs to this report?',
   64:'Two reports count the same stations.|Another reading arrives during the comparison.|Check both definitions and their snapshots.|What would make this comparison fair?'
 };
 // Each station can occur more than once. SQL projection alone preserves rows.
 lessons(11,{
   title:'One observation, several fields',goal:'Identify a row, a column and a unique record key in a supplied schema.',
   prediction:opts(0,'What does one row in this observation table represent?','A single observation.|All measurements in one column.|Every record from a station.','Each observation has its own identifier.','Follow one record across its fields.'),
   reason:opts(1,'Why can a site code alone fail as the observation key?','Several observations may share it.|Codes cannot contain letters.|A key must be a time.','Repeated site codes cannot distinguish every observation.','Check for repeated field values.'),
   controls:[['Field',['id','site','tick']],['Compare',['Row 11','Row 12']]],
   trials:[[0,0,'Inspect one identifier.'],[1,0,'Find matching sites.'],[2,1,'Compare equal times.']],
   film:[[0,0],[1,0],[1,1],[2,1]],
   observe(a,b){const key=parts[a],value=readings[b][key],rows=readings.filter(x=>x[key]===value);
     return state(a,b,[['Selected field',key],['Value',value],['Matching IDs',ids(rows)],['Count',rows.length]],
       info+' The highlight follows every record sharing the selected field value. Only id carries a uniqueness guarantee.','Compare a unique identifier with a repeating field.',{rows,key,value});},
   paint:({a,b,rows,key,value},s)=>table(s,'Compare row '+(11+b),intro(s,'Track the selected field','Matches · '+rows.length),rows,{focus:a,side:[key,value]}),
   guide:opts(2,'Only reading_id is guaranteed unique and non-null. Which single field can identify a reading?','reading_id|site|tick','Use the declared guarantee.','A sample without duplicates does not prove uniqueness.')
 },(i,rev)=>{
   const n=origin(i,rev,5),k=i%3+2;
   return specimen('An archive has '+n+' sites with '+k+' distinct readings per site. Each reading has a unique id. Tick values '+(rev?'are unique within a site but repeat across sites.':'can repeat even at the same site.'),
     number('How many observation rows are there?',n*k,'rows','Each reading contributes one row.','Include every site.'),
     opts(i,rev?'Which extra combination is guaranteed unique?':'Which field is guaranteed unique?',rev?'Site with tick.|Site alone.|Tick alone.':'The reading id.|The site.|The tick.',
       'A key must distinguish every record throughout the allowed data.','Check the uniqueness rule.'));
 });
 const siteFilter=a=>a===0?readings:bySite(stations[a-1]);
 lessons(12,{
   title:'Rows first, fields next',goal:'Distinguish filtering rows from choosing which columns to display.',
   prediction:opts(1,'Which clause tests whether each input row should be included?','WHERE|ORDER BY|FROM alone','WHERE keeps rows for which its condition is true.','Find the row condition.'),
   reason:opts(2,'What happens to repeated values when only SELECT site is used with no DISTINCT?','Repeated values remain.|Only the first value survives.|All values become unique numbers.','Choosing a column does not remove copies in ordinary SQL.','Check for explicit duplicate removal.'),
   controls:[['Site',['All','A','B']],['Fields',['site','id and v']]],
   trials:[[0,0,'Display every site value.'],[1,0,'Keep only site A.'],[1,1,'Change columns without changing rows.']],
   film:[[0,1],[1,1],[1,0],[2,0]],
   observe(a,b){const rows=siteFilter(a);
     return state(a,b,[['Output columns',b?2:1],['Output rows',rows.length],['Shown in id order',rows.map(x=>b?x.id+' / '+display(x.v):x.site).join(', ')]],
       info+' A WHERE condition selects rows. The SELECT list chooses fields. ORDER BY id sets the display order. There is no duplicate removal.','Keep the site fixed and change the SELECT list.',{rows});},
   paint:({rows,a,b},s)=>table(s,'SELECT '+(b?'id, v':'site'),a?"WHERE site = '"+stations[a-1]+"'":'All sites',rows,{focus:b?0:1,side:['Rows',rows.length]}),
   guide:number('Four rows have site A. SELECT site keeps only A using WHERE. Without DISTINCT, how many rows are returned?',4,'rows','Every matching record remains.','Count rows rather than distinct codes.')
 },(i,rev)=>{
   const n=origin(i,rev,8),k=i%3+2;
   return specimen('A table has '+n+' rows. '+k+' are site B and the rest site A. The query selects '+(rev?'site and id':'site')+' with a filter for site A. No duplicate removal is requested.',
     number('How many result rows?',n-k,'rows','Changing the selected columns alone does not change this row count.','Subtract the B records.'),
     opts(i,'How many columns are selected?',rev?'Two.|One.|As many as there are rows.':'One.|Two.|As many as there are rows.',
       'The SELECT list determines the displayed fields.','Count the expressions in the list.'));
 });
 const sortTimes=(descending,reverseID=false)=>[...readings].sort((x,y)=>(x.tick-y.tick)*(descending?-1:1)||(x.id-y.id)*(reverseID?-1:1));
 lessons(13,{
   title:'Which comes first?',goal:'Read ascending and descending order and distinguish an unspecified tie from an explicit secondary sort.',
   prediction:opts(2,'Two rows have the same tick. Does ORDER BY tick alone guarantee which comes first?','No.|Yes, the smaller id always wins.|Yes, insertion order is guaranteed.','A tie needs another explicit key for guaranteed order.','Compare all stated sort keys.'),
   reason:opts(1,'Why can adding a unique id as the final sort key resolve every tie?','No two rows share the complete key.|It removes tied rows.|It changes the time values.','A full key now establishes one position per row.','Check whether any tied pair remains.'),
   controls:[['Time',['Ascending','Descending']],['Tie rule',['Unspecified','id ASC','id DESC']]],
   trials:[[0,0,'Observe equal ticks.'],[0,1,'Resolve them with ascending id.'],[0,2,'Reverse only the second key.']],
   film:[[0,0],[1,0],[0,2],[1,1]],
   observe(a,b){const rows=sortTimes(a,b===2);
     return state(a,b,[['Time order',list(keyed(rows,'tick'))],['Example id order',ids(rows)],['Order guaranteed?',b?'Yes':'No']],
       'The illustration shows one permitted order when the tie rule is absent. Ascending and descending apply separately to each named column. The id field is unique.','Compare the two equal-time groups before and after adding a rule.',{rows});},
   paint:({a,b,rows},s)=>table(s,'ORDER BY tick '+(a?'DESC':'ASC'),['One possible order','Then id ASC','Then id DESC'][b],[],{source:rows,focus:2,side:['First ID',rows[0].id]}),
   guide:opts(0,'For equal ticks, which id comes first under id DESC?','The larger id.|The smaller id.|Both vanish.','Descending numeric order starts with the larger value.','Use the tie-break column.')
 },(i,rev)=>{
   const n=origin(i,rev,11),desc=i%2;
   return specimen('A tied pair has numeric ids '+(n+4)+' and '+n+'. Its common time is '+(n+1)+'. Sort by time '+(rev?'DESC':'ASC')+(desc?', id DESC.':', id ASC.'),
     number(rev?'Which id appears last?':'Which id appears first?',n+(Boolean(desc)!==rev?4:0),'id','Only the second key can break this time tie.','Read its own direction.'),
     opts(i,'What if the id key is removed?','Either tied order is permitted.|The current order is guaranteed.|Both rows become one.',
       'A sort without the secondary key cannot distinguish these tied rows.','Ignore the physical order.'));
 });
 lessons(14,{
   title:'A repeatable timeline',goal:'Construct a deterministic time order even with repeated station readings.',
   prediction:opts(1,'The requested order is earliest tick first, then larger id first. Which ordering fits?','tick ASC, id DESC|id DESC, tick ASC|tick DESC, id ASC','The first expression determines the main order.','Read the directions independently.'),
   reason:opts(2,'What is risky about LIMIT 1 on a tied earliest time without a secondary key?','A different tied row can be returned.|Every tied row must be returned.|The table changes permanently.','A limit restricts the output but does not resolve ordering.','Check the tie before selecting a row.'),
   controls:[['First key',['tick ASC','tick DESC']],['Second key',['id ASC','id DESC']]],
   trials:[[0,0,'Read the earliest two rows.'],[0,1,'Reverse each tie.'],[1,1,'Start with the latest time.']],
   film:[[0,0],[0,1],[1,0],[1,1]],
   observe(a,b){const rows=sortTimes(a,b);
     return state(a,b,[['All ids',ids(rows)],['LIMIT 2',ids(rows.slice(0,2))],['First tick',rows[0].tick]],
       info+' The ordered pair (tick, id) is unique. Read the first two rows only after both sort keys have been applied.','Compare the first two IDs, including when the time direction changes.',{rows});},
   paint:({a,b,rows},s)=>table(s,'tick '+(a?'DESC':'ASC')+', id '+(b?'DESC':'ASC'),'LIMIT 2',rows.slice(0,2),{source:rows,side:['First',rows[0].id,rows[1].id]}),
   guide:number('The pairs (tick, id) are (4, 8), (4, 3) and (5, 2). Read the first id under tick ASC, id ASC.',3,'id','Break the earliest time tie using the smaller id.','Sort time before id.')
 },(i,rev)=>{
   const n=origin(i,rev,20),reverse=i%2;
   return specimen('Given (tick, id) = (7, '+n+'), (8, '+(n+1)+'), (7, '+(n+2)+') and (8, '+(n+3)+'). ORDER BY tick '+(rev?'DESC':'ASC')+', id '+(reverse?'DESC':'ASC')+'.',
     number('What is the second returned id?',n+Number(rev)+(reverse?0:2),'id','Resolve the first tick group and take its second id.','Use the independent direction of each field.'),
     opts(i,rev?'Would reversing only the id change which time is first?':'Does this ordering fix all four positions?',rev?'No, tick is still primary.|Yes, id becomes primary.|No, because id has no effect at all.':'Yes, all pairs differ.|No, times repeat.|No, the first id is arbitrary.',
       'The secondary key only affects rows tied on the primary one.','Apply sort keys from left to right.'));
 });

 // NULL represents an unknown measurement. Comparisons use SQL semantics.
 const tests=['AND','OR'];
 lessons(21,{
   title:'Both tests or either one?',goal:'Combine row predicates and inspect the effect of AND versus OR.',
   prediction:opts(1,'A row passes the site test but fails the numeric test. Which connector keeps it?','OR|AND|Neither connector','A true operand suffices for OR.','Compare one success with the requirement for both.'),
   reason:opts(0,'How can parentheses change a filter?','They group conditions before combining them.|They convert NULL to zero.|They sort rows.','Explicit grouping determines which subexpression is evaluated as a unit.','Check which operands belong together.'),
   controls:[['Connector',tests],['Minimum v',['0','2','4']]],
   trials:[[0,1,'Require both site A and a numeric minimum.'],[1,1,'Keep either test.'],[1,2,'Raise the minimum.']],
   film:[[0,2],[0,1],[1,1],[1,0]],
   observe(a,b){const limit=[0,2,4][b],rows=readings.filter(x=>{
     const site=x.site==='A',high=known(x.v)&&x.v>=limit;return a?site||high:site&&high;
   });return state(a,b,[['Minimum',limit],['Kept IDs',ids(rows)],['Count',rows.length]],
     'WHERE accepts only true. A comparison with a missing number is unknown. A true site test combined with OR still passes, while AND requires both terms true.','Track the missing value in row 12 as the connector changes.',{limit,rows});},
   paint:({a,limit,rows},s)=>table(s,"site = 'A' "+tests[a]+' v >= '+limit,'Matching rows',rows,{side:['Rows',rows.length]}),
   guide:number('A site test passes four rows. A time test passes three. Two rows pass both. How many pass the OR rule?',5,'rows','Subtract the overlapping rows once.','Count the union.')
 },(i,rev)=>{
   const x=origin(i,rev,7),y=2*i+5,both=i%3+1,either=x+y-both;
   return specimen('A site filter accepts '+x+' rows and a value filter accepts '+y+'. '+(rev?'In total, '+either+' distinct rows pass one or both filters.':'The number passing both is '+both+'.')+' Both fields are complete. Combine the tests with '+(rev?'AND':'OR')+'.',
     number(rev?'How many rows pass both filters?':'How many distinct rows pass one or both filters?',rev?both:either,'rows',
       'Adding the two counts includes each shared row twice. '+(rev?'The overlap is '+x+' + '+y+' − '+either+' = '+both+'.':'Count each row once for OR. '+x+' + '+y+' − '+both+' = '+either+'.'),
       'How often is a shared row counted when you add the filter totals?'),
     opts(i,rev?'Would a row passing only the site test survive?':'Would a row passing only the value test survive?',rev?'No, both tests are required.|Yes, one is enough.|Only if it comes first.':'Yes, one true test suffices.|No, both are required.|Only if it is sorted.',
       'A connector determines which combinations survive.','Use the stated connector.'));
 });
 const nullTests=['v IS NULL','v = 0','v = NULL'];
 lessons(22,{
   title:'Unknown is not zero',goal:'Distinguish IS NULL, comparison with zero and an unknown equality test.',
   prediction:opts(2,'Which predicate directly identifies missing readings?','v IS NULL|v = NULL|v = 0','IS NULL is the missing-value test.','An equality comparison with NULL gives unknown.'),
   reason:opts(0,'Why does WHERE v = NULL discard a row even when v is NULL?','The equality result is unknown.|NULL always means zero.|The column vanishes.','WHERE must receive true. Ordinary equality with NULL returns unknown.','Separate unknown from true.'),
   controls:[['Predicate',nullTests],['Site',['All','A','B']]],
   trials:[[0,0,'Select missing readings.'],[1,0,'Select known zeros.'],[2,0,'Compare directly with NULL.']],
   film:[[0,1],[1,2],[0,0],[2,0]],
   observe(a,b){const rows=siteFilter(b).filter(x=>a===0?x.v===null:a===1?x.v===0:false);
     return state(a,b,[['Matches',ids(rows)],['Count',rows.length],['Site scope',['All','A','B'][b]]],
       'The three predicates are separate. A measured zero passes v = 0. A missing value passes IS NULL. An ordinary comparison to NULL is unknown for every row.','Compare the identities of the surviving rows.',{rows});},
   paint:({a,b,rows},s)=>table(s,'WHERE '+nullTests[a],b?'Site '+stations[b-1]:'All sites',rows,{focus:3,side:['Rows',rows.length]}),
   guide:number('Values are NULL, 0, 7 and NULL. How many rows pass v IS NULL?',2,'rows','Only missing readings qualify.','Zero is an observation.')
 },(i,rev)=>{
   const n=origin(i,rev,13),k=i+2,h=i%3+2;
   return specimen('There are '+n+' readings. '+k+' have missing values, '+h+' equal zero and the rest are positive. Apply WHERE '+(rev?'v IS NOT NULL AND v <> 0':'v IS NOT NULL')+'.',
     number('How many rows remain?',n-k-(rev?h:0),'rows','IS NOT NULL keeps every measured value. The additional comparison, if present, removes zeros.','Subtract only excluded categories.'),
     opts(i,'Would v <> NULL identify known rows?','No, that comparison is unknown.|Yes, NULL equals zero.|Yes, SQL skips the comparison.',
       'Use IS NOT NULL for this test.','Look for three-valued logic.'));
 });
 const fields=[['site'],['v'],['site','v']];
 lessons(23,{
   title:'Distinct in which fields?',goal:'Count distinct output tuples and distinguish duplicate elimination from a row-level NULL test.',
   prediction:opts(0,'Two sites report the same number. Does SELECT DISTINCT v keep that number twice?','No, the selected values match.|Yes, the sites differ.|Only if it is positive.','The distinct comparison uses the output expressions.','Look at the selected columns.'),
   reason:opts(2,'Why can selecting both site and v retain more rows?','Two different sites form different pairs.|Adding a field always doubles rows.|DISTINCT ignores the additional field.','Equality must hold across the entire selected tuple.','Compare pairs.'),
   controls:[['Fields',['site','v','site, v']],['Policy',['Keep rows','DISTINCT']]],
   trials:[[1,0,'Keep all observation values.'],[1,1,'Retain each value once.'],[2,1,'Distinguish the sites too.']],
   film:[[1,0],[1,1],[2,1],[0,1]],
   observe(a,b){const rows=readings.filter((x,i,all)=>!b||all.findIndex(y=>fields[a].every(k=>x[k]===y[k]))===i);
     return state(a,b,[['Distinct policy',b?'On':'Off'],['Rows',rows.length],['Output example',rows.map(r=>fields[a].map(k=>display(r[k])).join('/')).join(', ')]],
       'Only selected fields determine a duplicate. The drawing marks the first representative in id order for illustration. SELECT DISTINCT groups duplicate NULLs together even though NULL = NULL is unknown.','Compare distinct values with distinct site and value pairs.',{rows});},
   paint:({a,b,rows},s)=>table(s,'SELECT '+(b?'DISTINCT ':'')+fields[a].join(', '),'Representative rows',rows,{side:['Rows',rows.length]}),
   guide:number('For values NULL, 5, NULL and 5, how many rows does SELECT DISTINCT v return?',2,'rows','One row represents NULL and one represents five.','Count output values, not ordinary equality comparisons.')
 },(i,rev)=>{
   const n=origin(i,rev,6),k=i%3+2;
   return specimen('Each of '+k+' sites has the same '+n+' different numeric values and two NULL entries. The output requests SELECT DISTINCT '+(rev?'site, v':'v')+'.',
     number('How many rows appear?',(n+1)*(rev?k:1),'rows','Each site adds one NULL category to the numeric categories. Without site in the output those categories coincide.','Count one representative per selected tuple.'),
     opts(i,'Does DISTINCT prove that two missing measurements had the same real value?','No, it only combines missing output markers.|Yes, both were zero.|Yes, both were equal measurements.',
       'Duplicate elimination is a display rule, not evidence of equality of unknown measurements.','Distinguish the records from the missing values.'));
 });
 lessons(24,{
   title:'Preserve the measured zero',goal:'Separate confirmed zeros from missing readings and verify the denominator of a report.',
   prediction:opts(1,'A report needs measured zeros only. Which condition fits?','v = 0|v IS NULL|COALESCE(v, 0) = 0','COALESCE would replace an unknown with zero in this expression.','Do not fabricate a measurement.'),
   reason:opts(2,'What is lost when missing readings are filled with zero before counting zeros?','The distinction between measured and imputed zero.|The order of the station names.|Every known positive value.','Keep the missing indicator for an honest comparison.','Check whether a zero was recorded.'),
   controls:[['Site',['All','A','B']],['Zero test',['Recorded only','Replace NULL with zero']]],
   trials:[[0,0,'Identify genuine zeros.'],[0,1,'Observe the effect of replacement.'],[1,1,'Inspect the affected site.']],
   film:[[1,0],[2,0],[0,1],[0,0]],
   observe(a,b){const group=siteFilter(a),rows=group.filter(x=>x.v===0||b&&x.v===null),missing=group.filter(x=>!known(x.v)).length;
     return state(a,b,[['Source rows',group.length],['Unknowns',missing],['Reported zeros',rows.length],['Genuine zeros',group.filter(x=>x.v===0).length]],
       'The comparison illustrates a reporting mistake. COALESCE(v, 0) substitutes zero for an unknown in the expression. No original row changes. A measured-zero rate must use measured records in the denominator.','Compare the claimed count with the genuine zero count.',{rows});},
   paint:({a,b,rows},s)=>table(s,b?'COALESCE(v, 0) = 0':'v = 0',a?'Site '+stations[a-1]:'All sites',rows,{side:['Zeros',rows.length]}),
   guide:number('A report has six known readings including zero, plus three missing values. What is the denominator for the share of zeros among measured values?',6,'readings','All known readings count.','Missing observations do not belong in this denominator.')
 },(i,rev)=>{
   const n=origin(i,rev,21),missing=i+4,zero=2*i+3;
   return specimen('A report has '+n+' rows. '+missing+' have NULL readings. After replacing NULL with zero the report shows '+(zero+missing)+' zeros. No other values changed.',
     number(rev?'How many measured nonzero readings are there?':'How many actual zeros were observed?',rev?n-missing-zero:zero,'readings','The displayed zeros contain both measured and missing entries. All other entries are measured nonzero values.','Partition the rows into three categories.'),
     opts(i,'Which denominator describes the zero share among measured readings?','All rows minus those originally missing.|All rows including missing ones.|Only the positive rows.',
       'The denominator includes genuine zero and nonzero readings.','Return to the original records.'));
 });

 // Summaries distinguish source rows, known measurements and output groups.
 const groups=(rows,f)=>unique(keyed(rows,f)).map(key=>[key,rows.filter(row=>row[f]===key)]);
 const groupColumns=['site','tick','v'];
 const valuesOf=rows=>keyed(rows,'v').filter(known);
 const totals=rows=>groups(rows,'site').map(([key,items])=>[key,items.length,valuesOf(items).length]);
 lessons(31,{
   title:'Choose a grouping key',goal:'Read the grain of a summary and account for a missing grouping value.',
   prediction:opts(1,'What does each output row describe for SELECT site, COUNT(*) grouped by site?','One represented site.|One original observation.|One measurement unit.','Each group has a single count row here.','Read the grouping column.'),
   reason:opts(0,'Why are individual times absent from that summary?','Several observations combine into one group.|Grouping erases the source table.|Time must always equal the site.','The result contains only the grouping field and the count.','Look at the output columns.'),
   controls:[['Group by',groupColumns],['Filter',['All observations','Measured only']]],
   trials:[[0,0,'Group by site.'],[2,0,'Group by value including NULL.'],[2,1,'Exclude missing readings first.']],
   film:[[1,0],[0,0],[2,0],[2,1]],
   observe(a,b){const rows=b?readings.filter(x=>known(x.v)):readings,counts=groups(rows,groupColumns[a]).map(([key,x])=>[key,x.length]);
     return state(a,b,[['Input after filter',rows.length],['Groups',counts.length],['Key and count',counts.map(r=>r.map(display).join(' / ')).join(', ')]],
       'Input records (id, site, tick, v) are (11,A,8,4), (12,A,9,NULL), (13,B,8,0), (14,B,10,4), (15,A,9,2). GROUP BY collects matching keys, including a single NULL group. Display order is illustrative.','Compare how many groups survive for each key.',{counts});},
   paint:({a,b,counts},s)=>columnsView(s,'GROUP BY '+groupColumns[a],b?'Measured only':'Every observation',[groupColumns[a],'COUNT(*)'],counts),
   guide:number('The keys are A, A, B, NULL and NULL. Count the groups without a filter.',3,'groups','The two missing keys form one group together.','Keep NULL as one category.')
 },(i,rev)=>{
   const n=origin(i,rev,7),d=i%3+2;
   return specimen('Each of '+n+' reporting sites has data on the same '+d+' days. There are two observations per site per day. Group by '+(rev?'site and day':'site alone')+'.',
     number('How many group rows result?',n*(rev?d:1),'groups','Count distinct grouping tuples rather than the underlying samples.','Check how many keys define a group.'),
     opts(i,'What does COUNT(*) describe inside each result?',rev?'Observations for one site and day.|Distinct sites.|All days at all sites.':'All observations at one site.|The number of days only.|The number of sites.',
       'The count summarizes each selected group.','Read the grouping key.'));
 });
 const countNames=['COUNT(*)','COUNT(v)','COUNT(DISTINCT v)'];
 lessons(32,{
   title:'Count records or measurements?',goal:'Compare all rows, non-null values and distinct non-null values.',
   prediction:opts(0,'Which count includes rows with NULL in v?','COUNT(*)|COUNT(v)|COUNT(DISTINCT v)','The star counts rows. Expressions count non-null results.','Decide which population matters.'),
   reason:opts(2,'Why can COUNT(DISTINCT v) be smaller than COUNT(v)?','Repeated measured values contribute once.|Zeros always disappear.|The star replaces missing data.','The expression removes duplicate measured values before counting.','Compare the number of copies.'),
   controls:[['Site',['All','A','B']],['Count',countNames]],
   trials:[[0,0,'Count observations.'],[0,1,'Count known values.'],[0,2,'Count different known values.']],
   film:[[1,0],[1,1],[0,1],[0,2]],
   observe(a,b){const source=siteFilter(a),rows=source.filter((x,j)=>b===0||known(x.v)&&(b===1||source.findIndex(y=>y.v===x.v)===j));
     return state(a,b,[['Expression',countNames[b]],['Result',rows.length],['Representative IDs',ids(rows)]],
       'The star includes every eligible row. The v count skips NULL. Its distinct form counts one of each non-null value, with first representatives highlighted only for illustration.','Keep the underlying rows fixed while changing the count.',{rows});},
   paint:({a,b,rows},s)=>table(s,countNames[b],a?'Site '+stations[a-1]:'All sites',rows,{side:['Count',rows.length]}),
   guide:number('For v = 0, NULL, 6, 6, count distinct non-null values.',2,'values','Zero and six are the two distinct numbers.','Exclude NULL and remove duplicates.')
 },(i,rev)=>{
   const n=origin(i,rev,13),h=i+2,d=i%3+2;
   return specimen('Among '+n+' rows, '+h+' are missing v. Of the measured rows, '+d+' are extra copies beyond the first occurrence of each number. All other measured values are distinct.',
     number('Find '+(rev?'COUNT(DISTINCT v)':'COUNT(v)')+'.',n-h-(rev?d:0),'values','First exclude missing values. Remove extra measured copies only for DISTINCT.','Check the exact aggregate.'),
     opts(i,'How should measured zero be treated?','Include it as a measured number.|Treat it as NULL.|Exclude every zero automatically.',
       'Zero and NULL have different meanings.','Inspect the recorded value.'));
 });
 const rowScope=['All','v IS NOT NULL','v >= 2'];
 const eligible=a=>readings.filter(r=>!a||known(r.v)&&(a===1||r.v>=2));
 lessons(33,{
   title:'Before and after grouping',goal:'Use WHERE to select input rows and HAVING to keep qualifying groups.',
   prediction:opts(1,'Which clause can require COUNT(*) >= 2 for each site group?','HAVING|WHERE alone|ORDER BY alone','HAVING applies a condition to each completed group.','The count requires a group first.'),
   reason:opts(2,'Why can an earlier WHERE filter alter which sites meet a count requirement?','It changes the rows sent to grouping.|It sorts the site names.|It always creates empty groups.','Only surviving input rows contribute to aggregates.','Follow the steps in logical order.'),
   controls:[['WHERE',rowScope],['Minimum count',['1','2','3']]],
   trials:[[0,1,'Require two source records.'],[2,1,'Filter weak readings first.'],[2,2,'Raise the group threshold.']],
   film:[[0,0],[1,0],[1,1],[2,1]],
   observe(a,b){const input=eligible(a),kept=totals(input).filter(x=>x[1]>=b+1),rows=input.filter(x=>kept.some(g=>g[0]===x.site));
     return state(a,b,[['After WHERE',ids(input)],['Qualified sites',list(kept.map(x=>x[0]))],['Output groups',kept.length]],
       'A WHERE predicate acts on records before grouping by site. HAVING COUNT(*) >= the threshold acts on groups. Highlighted rows belong to groups that pass both steps.','Find a group that passes until the first filter changes.',{rows,kept});},
   paint:({a,b,rows,kept},s)=>table(s,'WHERE · '+rowScope[a],'HAVING COUNT(*) >= '+(b+1),rows,{side:['Groups',kept.length]}),
   guide:number('After filtering, stations have 1, 2 and 4 rows. How many groups pass HAVING COUNT(*) >= 2?',2,'groups','Two groups reach the threshold.','Count groups rather than rows.')
 },(i,rev)=>{
   const n=origin(i,rev,8),k=(i+Number(rev))%3,counts=[n-1,n+k-1,n+2];
   return specimen('A, B and C start with '+counts.map(x=>x+Number(rev)).join(', ')+' rows respectively.'+(rev?' WHERE removes one row per site.':'')+' Keep groups with COUNT(*) >= '+n+'.',
     number('How many original rows contribute to the retained counts?',total(counts.filter(x=>x>=n)),'rows','Apply any initial exclusions. Sum counts from groups at or above the threshold.','The requested unit is rows.'),
     claim(i,'Which groups survive?','Only C.|B and C.|All three.',k===0?0:1,
       'A remains below the cutoff. B may equal or exceed it.','Check equality at the boundary.'));
 });
 lessons(34,{
   title:'The missing subtotal',goal:'Reconcile group counts against their source with a consistent scope and denominator.',
   prediction:opts(1,'A source counts rows. Which subtotals must sum to it for a complete partition?','COUNT(*) per group.|Distinct values per group.|Non-null values only.','Each source row belongs to one group.','Use the same population at both levels.'),
   reason:opts(0,'A sum of COUNT(v) falls short of a source COUNT(*). What can explain this?','NULL observations.|A site name containing letters.|A different display order.','The expression count omits missing values even when the row exists.','Compare row and value counts.'),
   controls:[['Original scope',rowScope],['Include groups',['All sites','Site A only','Site B only']]],
   trials:[[0,0,'Reconcile the full scope.'],[0,1,'Drop site B from the display.'],[1,0,'Reconcile measured rows only.']],
   film:[[0,1],[0,2],[0,0],[1,0]],
   observe(a,b){const input=eligible(a),kept=totals(input).filter(r=>!b||r[0]===stations[b-1]),n=total(kept.map(r=>r[1])),m=total(kept.map(r=>r[2]));
     return state(a,b,[['Source rows',input.length],['Shown records',n],['Shown measurements',m],['Rows lost to omitted groups',input.length-n],['NULL in shown groups',n-m]],
       'A has values 4, NULL and 2. B has 0 and 4. Choose a source scope before excluding any groups. A shortfall in measured counts may include both missing readings and omitted groups.','Reconcile both causes separately.',{input,kept});},
   paint:({a,b,input,kept},s)=>columnsView(s,rowScope[a]+' · '+['all sites','A only','B only'][b],'Source rows · '+input.length,['Site','Records','Known'],kept),
   guide:number('A complete table has twelve rows. Site counts of known values are five and four. No other site is present. Count NULL readings.',3,'rows','The two measured subtotals cover nine rows.','Subtract known from all.')
 },(i,rev)=>{
   const n=origin(i,rev,25),h=i+4,a=i+5,b=i+6;
   return specimen('Source COUNT(*) is '+n+'. The shown sites have COUNT(v) of '+a+' and '+b+'. '+(rev?'A third site with '+h+' rows is omitted entirely.':'These are the only sites.')+' Each row belongs to one site.',
     number('How many NULL readings occur in the shown sites?',n-a-b-(rev?h:0),'rows','Remove omitted groups before subtracting known measurements.','The total covers the full source.'),
     opts(i,rev?'Could all missing values in the archive be counted from this alone?':'Does a shortfall demonstrate deleted records?',rev?'No, missingness at the omitted site is unknown.|Yes, all omitted values are missing.|Yes, all omitted values are known.':'No, COUNT(v) ignores NULL.|Yes, every difference is a deletion.|Yes, grouping consumes rows.',
       'Aggregation does not reveal values in excluded groups.','Check the input scope.'));
 });
 // Join rows are actual pairs. A missing right row is a distinct placeholder.
 function join(left,right,outer){
   return left.flatMap(site=>{
     const matches=right.filter(r=>r.site===site);
     if(!matches.length&&outer)return [{site,id:null,v:null}];
     return matches.map(r=>({site,id:r.id,v:r.v}));
   });
 }
 const rosters=[['A','B','C'],['A','C'],['B','C']];
 const rightSide=['All','v IS NULL','v = 0'];
 const picks=b=>readings.filter(x=>!b||x.v===(b===1?null:0));
 function links(s,title,caption,left,right,outer){
   const pos=j=>118+j*102;
   const points=right.map((r,i)=>({x:641,y:225+52*(i-(right.length-1)/2),r}));
   const wires=left.map((site,j)=>{
     const found=points.filter(p=>p.r.site===site);
     return found.length?found.map(p=>runPair(242,pos(j),512,p.y,s,j===0?Gold:Cyan)).join(''):
       outer?line(242,pos(j),391,pos(j),Gray,3,'6 8')+tag(463,pos(j)+9,'NULL',Gray):'';
   }).join('');
   return [title,caption,wires+left.map((site,j)=>chip(143,pos(j),170,'Site '+site,White)).join('')+
     points.map(({x,y,r})=>rect(x-117,y-23,234,46,Deep,9,Slate,2)+tag(x,y+10,r.site+' · id '+r.id,White)).join('')+
     step(109,367,581,s)];
 }
 const planControls=[['Roster',rosters.map(x=>x.join(', '))],['Eligible readings',rightSide]];
 const related=(a,b,left)=>join(rosters[a],picks(b),left);
 const matchNote='The roster has one row per listed site. A has three records with values 4, NULL and 2. B has 0 and 4. C has none. The chosen right-side filter applies before matching on equal site codes.';
 lessons(41,{
   title:'A row for every match',goal:'Explain why a one-to-many inner join can increase the number of output rows.',
   prediction:opts(2,'One site row matches three readings. What does the inner join produce for that site?','Three pairs.|One averaged row.|No pair.','The join produces one row per matching pair.','Count the matching links.'),
   reason:opts(0,'Why can a roster site disappear from an inner join?','It has no qualifying match.|Its name begins with C.|It appears only once on the left.','An inner join emits matched pairs only.','Inspect the eligible right rows.'),
   controls:planControls,trials:[[0,0,'Count every matching pair.'],[1,0,'Remove B from the roster.'],[1,2,'Allow zero readings only.']],
   film:[[0,0],[0,1],[1,0],[2,2]],
   observe(a,b){const rows=related(a,b,false);
     return state(a,b,[['Roster sites',rosters[a].length],['Pairs',rows.length],['Matched reading IDs',ids(rows)],['Represented sites',unique(keyed(rows,'site')).length]],
       matchNote+' INNER JOIN returns matching pairs. A NULL measurement can still have a matching site key.','Compare pair count with distinct site count.');},
   paint:({a,b},s)=>links(s,'INNER JOIN · '+rightSide[b],'Each link is one pair',rosters[a],picks(b),false),
   guide:number('A and B have two and three matching readings. C has none. Count inner join rows for a unique roster.',5,'rows','Only the matching readings contribute.','Sum the matching pairs.')
 },(i,rev)=>{
   const a=origin(i,rev,5),b=i+5,h=i%3+2;
   return specimen('The left roster has sites A, B and C once each. A has '+a+' readings, B has '+b+' and C has none. '+(rev?'A prefilter excludes '+h+' readings at B. ':'')+'Records for another site are out of scope.',
     number('How many pairs does the inner site join return?',a+b-(rev?h:0),'pairs','Count only the eligible records attached to roster sites.','Do not pad absent matches.'),
     opts(i,'What is the output grain?','One matching pair.|One row per roster site.|One mean per region.',
       'No grouping operation has combined these pairs.','Read the join type.'));
 });
 lessons(42,{
   title:'Preserve the empty station',goal:'Predict an unmatched row and distinguish a filter in the match condition from one applied afterward.',
   prediction:opts(1,'With no eligible match, how many rows does a left join emit for one left row?','One padded row.|None.|One row per right-table column.','The left row is preserved once.','Look at the left side.'),
   reason:opts(2,'Why can WHERE r.v = 0 lose sites with no match after a left join?','A padded NULL does not pass the equality.|The join duplicates NULLs infinitely.|Zero is not numeric.','A condition after the join can reject the padded row. To preserve the site, constrain eligible matches in ON.','Trace the filter timing.'),
   controls:planControls,trials:[[0,0,'Find the site with no reading.'],[0,2,'Require zero as part of matching.'],[1,2,'Remove the only matching site.']],
   film:[[1,0],[0,0],[2,1],[0,2]],
   observe(a,b){const rows=related(a,b,true);
     return state(a,b,[['Result rows',rows.length],['Unmatched sites',list(rows.filter(x=>x.id===null).map(x=>x.site))],['Actual matches',rows.filter(x=>known(x.id)).length]],
       matchNote+' LEFT JOIN supplies one padded row per unmatched left row. A null id marks an unmatched row because actual reading IDs are never NULL.','Compare the eligibility rule with the number of placeholders.');},
   paint:({a,b},s)=>links(s,'LEFT JOIN · '+rightSide[b],'Dashes mark an unmatched site',rosters[a],picks(b),true),
   guide:number('One station has four records. Two others have none. How many rows after a left join from the three-station roster?',6,'rows','Four matches and two placeholders remain.','Include every unmatched station once.')
 },(i,rev)=>{
   const count=origin(i,rev,13),active=i+4,n=2+i%3;
   return specimen('A unique roster lists '+count+' sites. Exactly '+active+' have '+n+' eligible readings each. All other sites have no eligible reading. Apply a left join on the site with eligibility in ON.'+(rev?' Then discard rows with a missing right-side id. Real reading IDs are non-null.':''),
     number('How many rows remain?',active*n+(rev?0:count-active),'rows','A left join first preserves absent sites with one placeholder per site. A later non-null id condition removes those placeholders.','Distinguish the join from the final filter.'),
     opts(i,'Do unmatched sites survive the complete query?',rev?'No, their padded ids fail the final test.|Yes, always.|Only half survive.':'Yes, each has a padded row.|No, this is an inner join.|Only sites with zero survive.',
       'The position of the condition changes the outcome.','Look for a later filter.'));
 });
 const fans=[1,2,3];
 lessons(43,{
   title:'When both sides repeat',goal:'Derive a many-to-many join count and avoid interpreting repeated rows as new observations.',
   prediction:opts(0,'Two A readings match three A tags on site alone. How many matching pairs?','Six.|Five.|Two.','Each reading pairs with all three tags.','Trace one reading first.'),
   reason:opts(2,'Why can summing the reading after this join inflate a total?','A single reading can occur in several pairs.|Tags change the original measurement.|Every join removes duplicate records.','Choose the required report grain before aggregating.','Track repeated reading IDs.'),
   controls:[['Readings for A',fans],['Tags for A',fans]],
   trials:[[0,2,'Pair one reading with three tags.'],[1,2,'Add a second reading.'],[1,0,'Keep only one tag.']],
   film:[[0,1],[0,2],[1,2],[2,2]],
   observe:(a,b)=>state(a,b,[['Reading rows',a+1],['Copies per reading',b+1],['Join pairs',(a+1)*(b+1)]],
     'Every tag and every reading refers to site A. The join condition uses only site. Each combination of one reading and one tag creates a row. No part of this example asserts a unique tag per reading.','Compare the number of pairs with the number of original measurements.'),
   paint:({a,b},s)=>['Equal key · A','Readings    ×    Tags',
     many(a+1,j=>chip(142,118+105*j,190,'Read '+(j+1))+many(b+1,k=>runPair(250,118+105*j,547,118+105*k,s,j===0?Gold:Cyan)))+
       many(b+1,k=>chip(658,118+105*k,183,'Tag '+(k+1),Gold))],
   guide:number('Four readings and two tags share one site code. Join on that code. How many pairs?',8,'pairs','Each reading is paired twice.','Count the combinations.')
 },(i,rev)=>{
   const n=origin(i,rev,6),m=i%4+2,k=i+3;
   return specimen('At site A there are '+n+' readings and '+m+' tags. '+(rev?'At site B there are '+k+' readings and three tags. ':'')+'Match every reading to every tag at the same site only.',
     number('How many join rows result?',n*m+(rev?3*k:0),'rows','Multiply multiplicities within each key and add across keys.','Do not pair across sites.'),
     opts(i,'If the goal is a sum over original reading IDs, what prevents repeated counting?','Sum the reading table by site and display each site total once.|Always sum the joined rows.|Use SUM(DISTINCT value) even for different equal readings.',
       'An equal value can belong to different readings. Preserve the reading identity.','Check what each output row represents.'));
 });
 lessons(44,{
   title:'Find stations that never reported',goal:'Choose a non-null match identifier and recover genuinely unmatched stations.',
   prediction:opts(1,'After a roster left join, which NULL test reliably signals no observation when actual ids are non-null?','r.id IS NULL|r.v IS NULL|s.site IS NULL','The observation value may itself be missing. A real id cannot be missing here.','Look for a guaranteed marker.'),
   reason:opts(0,'Why can COUNT(*) report one for a site without observations?','The padded row is counted.|A measured zero was submitted.|Grouping creates an observation.','COUNT(r.id) ignores that placeholder.','Count a right-side field separately.'),
   controls:[['Available reports',['All records','Only A','Only B']],['Test',['r.id IS NULL','r.v IS NULL']]],
   trials:[[0,1,'Try a nullable measurement as the test.'],[0,0,'Check the reading id.'],[2,0,'Compare with a smaller report set.']],
   film:[[0,1],[0,0],[1,0],[2,1]],
   observe(a,b){const joined=join(stations,siteFilter(a),true);
     const flagged=unique(joined.filter(r=>(b?r.v:r.id)===null).map(r=>r.site));
     const missing=joined.filter(r=>r.id===null).map(r=>r.site);
     return state(a,b,[['Flagged sites',list(flagged)],['Truly absent',list(missing)],['False flags',flagged.length-missing.length]],
       matchNote+' Compare distinct sites flagged by each test. Site A has one actual reading with a missing v. Since actual ids are non-null, use the id to detect an absent match.','Find the site that appears only under the unreliable test.',{flagged,missing});},
   paint:({a,b,flagged,missing},s)=>columnsView(s,b?'r.v IS NULL':'r.id IS NULL',['All records','Only A','Only B'][a],['Site','Flagged','No match'],stations.map(x=>[x,flagged.includes(x)?'Yes':'No',missing.includes(x)?'Yes':'No']),stations.map((x,j)=>flagged.includes(x)?j:-1)),
   guide:number('Eight roster sites include five with observation IDs. Two of the five have missing measurements. How many sites have no observations?',3,'sites','Five sites did report records.','A missing measurement can still have an id.')
 },(i,rev)=>{
   const n=origin(i,rev,14),absent=i+3,extra=i%3+2;
   return specimen('A roster of '+n+' sites is left joined to observations. Exactly '+(n-absent)+' sites have a matching id. Among those, '+extra+' sites have at least one NULL measurement. Count each site once.',
     number(rev?'How many sites does r.v IS NULL flag, including mistakes?':'How many sites truly have no matching observation?',absent+(rev?extra:0),'sites','Missing measurements can flag extra sites. Subtract the sites with IDs before accounting for those mistakes.','First separate unmatched sites.'),
     opts(i,'Which test correctly identifies only the unreported sites?','Use the non-nullable reading id for the NULL test.|Test the nullable measurement.|Count every padded row as a real reading.',
       'Actual readings always have a non-null id.','Choose the right-side key.'));
 });
 // Compare rows with aggregates without losing row identity.
 const mean=xs=>total(xs)/xs.length;
 lessons(51,{
   title:'Above which average?',goal:'Compare a reading with a scalar aggregate over either its own station or all stations.',
   prediction:opts(1,'A report needs a different mean for each row’s own station. Which comparison fits?','Restrict the inner average to that outer station.|Always use a single global mean.|Compare every row with itself.','A correlated subquery can refer to the site on the outer row.','Check the comparison population.'),
   reason:opts(0,'What should a missing reading do in this above-average report?','Supply no value and fail the comparison.|Be treated as a zero.|Pass every threshold.','AVG skips NULL and a comparison with NULL is unknown.','Apply both aggregate and WHERE rules.'),
   controls:[['Outer row',['11','12','13','14','15']],['Average',['Whole table','Same site']]],
   trials:[[4,0,'Compare row 15 with the global mean.'],[4,1,'Use its own station.'],[1,1,'Check a missing reading.']],
   film:[[0,0],[0,1],[3,1],[1,1]],
   observe(a,b){const x=readings[a],input=b?bySite(x.site):readings,threshold=mean(valuesOf(input)),passes=known(x.v)&&x.v>threshold;
     return state(a,b,[['Outer v',display(x.v)],['Comparison mean',threshold],['Passes WHERE?',passes?'Yes':'No']],
       'The inner SELECT AVG(v) ignores NULL. In the correlated version the inner row’s site must equal that of the outer row. Only comparisons returning true survive.','Check how the threshold changes for the same row.',{threshold,passes});},
   paint:({a,b,threshold},s)=>table(s,'Outer id · '+readings[a].id,b?'Average at same site':'Whole table average',[readings[a]],{side:['Mean',threshold]}),
   guide:number('At one site v is 2, NULL and 8. What does its AVG(v) subquery return?',5,'units','Average the two measured numbers.','Count only non-null values.')
 },(i,rev)=>{
   const n=origin(i,rev,12),k=i%3-1,offset=i%2?-7:7;
   return specimen('Site A has '+(n-4)+', '+(n+4)+', NULL and a candidate reading of '+(n+k)+'. Site B has '+(n+offset)+'. The test compares the candidate with '+(rev?'the mean over both sites.':'the mean at A alone.'),
     number('Find the sum feeding that average.',(rev?4*n+offset:3*n)+k,'units','Include the candidate as well as the measured values in the stated scope.','Exclude NULL from the sum.'),
     claim(i,'Does the candidate exceed that mean?','Yes.|No.|A numeric test is impossible.',(rev?offset<0:k===1)?0:1,'The same-site divisor is three. The global divisor is four, including B. Equality is insufficient.','Compare against the appropriate mean.'));
 });
 const byCount=n=>totals(readings).filter(r=>r[1]>=n);
 lessons(52,{
   title:'Name the intermediate result',goal:'Use a common table expression to stage a per-site summary and then query the summary.',
   prediction:opts(2,'What is an ordinary WITH entry in this query?','A named result within the statement.|A permanent table after the report ends.|An instruction to sort all rows.','A common table expression supplies a name for a query result inside a statement.','Consider its scope.'),
   reason:opts(1,'After a CTE returns one row per site, what does an outer COUNT(*) count?','Site rows from that intermediate result.|All original readings automatically.|The number of fields.','The outer query sees the intermediate grain.','Inspect one CTE row.'),
   controls:[['Minimum records',['1','2','3','4']],['Outer expression',['COUNT(*)','SUM(records)']]],
   trials:[[1,0,'Count qualifying sites.'],[1,1,'Sum their record counts.'],[3,1,'Inspect an empty aggregate input.']],
   film:[[0,1],[1,0],[2,0],[3,1]],
   observe(a,b){const rows=byCount(a+1),out=b?rows.length?total(rows.map(r=>r[1])):null:rows.length;
     return state(a,b,[['Qualified sites',list(rows.map(r=>r[0]))],['Result',display(out)],['Input per site','A = 3, B = 2']],
       'WITH per_site AS (SELECT site, COUNT(*) AS records FROM readings GROUP BY site) gives two rows. Filter those rows by the selected minimum. With none left, COUNT(*) returns zero while SUM(records) returns NULL.','Compare the number of groups with the number of represented records.',{rows,out});},
   paint:({a,b,rows,out},s)=>columnsView(s,b?'SUM(records)':'COUNT(*)','Minimum records · '+(a+1),['site','records','eligible'],[['A',3,a<3?'Yes':'No'],['B',2,a<2?'Yes':'No']],rows.map((_,i)=>i)),
   guide:number('A CTE lists site counts of 4, 1 and 6. Sum the counts for groups with at least four records.',10,'records','Include four and six.','Sum the counts, not the number of groups.')
 },(i,rev)=>{
   const n=origin(i,rev,7),a=n-2,b=n+3,c=n+5;
   return specimen('A CTE lists counts '+a+', '+b+' and '+c+' for three different sites. The outer SELECT retains sites with at least '+n+' records.',
     number(rev?'The outer query averages the retained counts. What is the result?':'How many original records are represented after filtering?',rev?(b+c)/2:b+c,'records','Compare each site count to the cutoff and aggregate the retained site rows.','Select the correct subset of site rows.'),
     opts(i,'Would the CTE name by itself create a permanent table?','No, its scope is this statement.|Yes, every CTE persists.|Yes, because it includes counts.',
       'An ordinary CTE is a logical query stage. Its physical execution is a planner decision.','Separate scope from storage.'));
 });
 const timeSites=()=>[...readings].sort((a,b)=>a.site.localeCompare(b.site)||a.tick-b.tick||a.id-b.id);
 lessons(53,{
   title:'Running totals stay on each row',goal:'Read a window frame in deterministic order and distinguish the window from a grouped result.',
   prediction:opts(0,'What does SUM(v) OVER (...) add to each output observation?','An aggregate for that row’s frame.|One replacement row for the whole table.|A permanent extra record.','Window aggregates can retain each observation.','Compare the output grain.'),
   reason:opts(1,'Why add id alongside tick to the running order?','It breaks ties for the ROWS frame.|It removes every NULL.|It combines the stations.','The frame ending at the current row depends on the exact row order.','Check the two A rows at tick nine.'),
   controls:[['Partition',['All records','By site']],['Frame',['Unbounded preceding','One preceding']]],
   trials:[[0,0,'Follow one cumulative sum.'],[1,0,'Restart at each station.'],[1,1,'Keep only the current and previous row.']],
   film:[[0,1],[0,0],[1,0],[1,1]],
   observe(a,b){const ordered=a?timeSites():sortTimes(false);
     const rows=ordered.map((r,j)=>{
       const prior=ordered.slice(0,j+1).filter(x=>!a||x.site===r.site);
       const vals=valuesOf(b?prior.slice(-2):prior);return {...r,running:vals.length?total(vals):null};
     });
     return state(a,b,[['ID order',ids(ordered)],['Window totals',list(keyed(rows,'running'))],['Output rows',rows.length]],
       'ORDER BY tick, id resolves ties inside each partition. The ROWS frame ends at the current row and starts at the first or immediately previous row. SUM ignores NULL but its row still occupies a position. Display by site first when partitioned.','Look at the row after a missing measurement.',{rows});},
   paint:({a,b,rows},s)=>columnsView(s,a?'PARTITION BY site':'One partition',b?'Previous and current':'Through current row',['id','site','v','sum'],rows.map(r=>[r.id,r.site,display(r.v),r.running])),
   guide:number('The ordered values are 5, NULL and 3. For the last row sum from one preceding through current row.',3,'units','The frame contains NULL and three.','Count rows before dropping NULL from the aggregate.')
 },(i,rev)=>{
   const n=origin(i,rev,8),x=i%4+3;
   return specimen('After a partition boundary, rows in unique order have values '+n+', '+x+', NULL, '+(n+3)+'. Use SUM(v) with ROWS BETWEEN '+(rev?'2':'UNBOUNDED')+' PRECEDING AND CURRENT ROW.',
     number('What sum appears on the last row?',(rev?0:n)+x+n+3,'units','The current row is included. A missing value occupies a row position but contributes no number.','Locate the frame start first.'),
     opts(i,'How many output rows do those four observations retain?', 'Four.|One.|Only the three measured rows.',
       'The window adds results without collapsing the observations.','No filter removes any records.'));
 });
 const scores=[['N','A',9],['N','B',9],['N','C',6],['S','D',8],['S','E',5]];
 const rankNames=['RANK','DENSE_RANK','ROW_NUMBER'];
 lessons(54,{
   title:'A tie at the top',goal:'Rank within a region while preserving ties and distinguish competition ranks from dense ranks.',
   prediction:opts(0,'Scores descend as 9, 9, 6. Which RANK sequence preserves the tie and leaves a gap?','1, 1, 3|1, 2, 3|1, 1, 2','RANK uses the first position in each tied group.','Count all higher rows before the next score.'),
   reason:opts(1,'Why avoid a unique station id in the ranking window when tied scores must share a rank?','It would distinguish the tied rows.|It would ignore the region.|It would hide lower scores.','All ranking order expressions determine peers. A separate display order can sort those peers.','Choose score alone to define the tie.'),
   controls:[['Scope',['Per region','All scores']],['Ranking',rankNames]],
   trials:[[0,0,'Rank by score within each region.'],[0,1,'Close gaps using dense ranks.'],[0,2,'Give every row its own position.'],[1,0,'Remove the partition.']],
   film:[[0,0],[1,0],[0,2],[0,1]],
   observe(a,b){const rows=scores.map(([region,name,v])=>{
     const peers=scores.filter(x=>a||x[0]===region),higher=peers.filter(x=>x[2]>v);
     const rank=1+(b===1?unique(higher.map(x=>x[2])).length:higher.length)+(b===2?peers.filter(x=>x[2]===v&&x[1]<name).length:0);
     return [region,name,v,rank];
   });
     return state(a,b,[['Displayed sites','A, B, C, D, E'],['Results',list(rows.map(r=>r[3]))],['Window order',b===2?'score DESC, id ASC':'score DESC']],
       'For each partition RANK counts higher rows plus one. DENSE_RANK counts distinct higher scores plus one. ROW_NUMBER uses an added unique tie break and gives distinct positions. The final display is in site order.','Compare C after the tied leaders and D across scopes.',{rows});},
   paint:({a,b,rows},s)=>columnsView(s,rankNames[b]+'()',a?'All scores':'Per region',['Region','Site','Score','Place'],rows,[0,1]),
   guide:number('In one region the descending scores are 8, 8, 7 and 7. What is DENSE_RANK for either 7?',2,'rank','Only one distinct score is higher.','Count different higher levels.')
 },(i,rev)=>{
   const levels=origin(i,rev,4),copies=i%3+2;
   return specimen('A target station ties another station. Its region has '+levels+' distinct higher scores with '+copies+' stations at each. Ten stations in a different region also score higher. Partition by region and order only by score descending.',
     number('Find the target’s '+(rev?'DENSE_RANK':'RANK')+'.',1+levels*(rev?1:copies),'rank','Count higher values in the same partition. Count different levels for dense ranking and every higher row for ordinary ranking.','Ignore the other region.'),
     opts(i,'Where can a unique id break ties just for display?','In a separate final ORDER BY.|In the scoring window beside the score.|In a filter that removes all peers.',
       'Keep peers equal in the scoring window. Use a separate display order afterward.','Separate ranking from presentation.'));
 });
 // Plans are explicit teaching assumptions. No actual planner estimate is implied.
 const scanNames=['Full scan','Site index'];
 lessons(61,{
   title:'Read the access path',goal:'Separate a plan’s access strategy, candidate counts and measured performance.',
   prediction:opts(1,'Two valid plans use different access paths for the same ordered query and snapshot. What should agree?','The ordered result.|The elapsed time exactly.|The number of pages visited.','The query specifies its answer independently of its access path.','Separate semantics from work.'),
   reason:opts(2,'Why can fewer candidate rows fail to guarantee lower elapsed time?','Index traversal and storage costs also matter.|The result must be different.|The clock counts output columns only.','A plan is evidence about strategy. Runtime needs measurement.','Look for missing costs.'),
   controls:[['Site',stations],['Assumed plan',scanNames]],
   trials:[[0,0,'Inspect every base record.'],[0,1,'Restrict candidates by site.'],[2,1,'Try an absent key.']],
   film:[[0,1],[0,0],[1,1],[2,0]],
   observe(a,b){const rows=bySite(stations[a]),examined=b?rows:readings;
     return state(a,b,[['Plan sketch',b?'SEARCH by site':'SCAN readings'],['Candidate entries',examined.length],['Returned IDs',ids(rows)]],
       'The table has five observations. The hypothetical site lookup inspects the matching entries after finding the range, while the full scan visits all five. Counts omit the cost of finding the index range and fetching data. These are not measured times.','Keep the site fixed and compare the logical result.',{examined});},
   paint:({a,b,examined},s)=>table(s,'Filter site '+stations[a],b?'Site index candidates':'Full scan candidates',examined,{side:['Visited',examined.length]}),
   guide:number('A modeled scan visits 80 records. A lookup visits 12 candidate entries after its seek. Find the difference in candidate counts.',68,'entries','Compare the stated counts without interpreting them as time.','Subtract the smaller count.')
 },(i,rev)=>{
   const n=origin(i,rev,39,8),k=i+6,h=i%3+2;
   return specimen('A scan examines '+n+' rows. A hypothetical search examines '+k+' matching entries'+(rev?' plus '+h+' extra candidates removed by a final test':'')+'. Both return the same ordered records. Exclude seek overhead from the count.',
     number('How many fewer candidate entries does the search examine?',n-k-(rev?h:0),'entries','All candidates count, even those failing a later test.','Compare visits before the final rejection.'),
     opts(i,'Has lower wall-clock time been established?','No, the plans still require timing.|Yes, the ratio of candidates is exact timing.|Yes, every search is faster.',
       'These counts omit seek and access costs.','Review the metric.'));
 });
 const indexOrders=['site, tick','tick, site'];
 lessons(62,{
   title:'Inside a composite index',goal:'Compare a fixed leading key followed by a time range with a time-first candidate scan.',
   prediction:opts(2,'For one site and an interval of times, which order puts that site’s times together?','site, tick|tick, site|id alone','The index is ordered first by its leading key.','Find the equality condition.'),
   reason:opts(0,'Why count entries rejected by a residual predicate?','They were still inspected.|They must be in the result.|They represent new data.','An access path can visit extra entries before testing the second condition.','Separate candidates from output.'),
   controls:[['Index order',indexOrders],['Site',['A','B']]],
   trials:[[0,0,'Read the site-first A range.'],[1,0,'Scan the time-first range.'],[1,1,'Compare a different site.']],
   film:[[0,0],[0,1],[1,0],[1,1]],
   observe(a,b){const site=stations[b],index=a?sortTimes(false):timeSites();
     const candidates=index.filter(r=>r.tick<=9&&(a||r.site===site));
     const kept=candidates.filter(r=>r.site===site);
     return state(a,b,[['Selected key',site],['Candidates',candidates.length],['Returned IDs',ids(kept)],['Rejected after scan',candidates.length-kept.length]],
       'Both plans search for the selected site through tick nine inclusive. The site-first plan scans just that site’s eligible prefix. For contrast the time-first plan scans every entry through nine and then checks site. ID breaks ties within the example scans. Other physical strategies are possible.','Compare the visited range with the returned IDs.',{index,candidates});},
   paint:({a,b,index,candidates},s)=>table(s,'Index · '+indexOrders[a],'Site '+stations[b]+' through tick 9',candidates,{source:index,side:['Visited',candidates.length]}),
   guide:number('Among 42 entries through tick nine, 11 belong to A. A time-first scan visits all 42. How many fail the residual site test for A?',31,'entries','Remove A from the inspected prefix.','Count entries from other sites.')
 },(i,rev)=>{
   const sites=origin(i,rev,6)+Number(rev),k=i%4+3,extra=i+4;
   return specimen('Each of '+sites+' sites has '+k+' eligible ticks and '+extra+' later ticks. A time-first plan scans all eligible ticks from every site. A site-first plan visits eligible ticks at one requested site only. Both plans return the same rows.',
     number(rev?'How many candidates does the time-first plan reject by site?':'How many entries does the time-first plan inspect?',(sites-Number(rev))*k,'entries','Only eligible ticks enter either range. Rejections count eligible ticks belonging to other sites.','Ignore the later range.'),
     opts(i,'Which supplied plan uses the site equality before scanning the time range?','The site-first plan.|The time-first plan.|Neither plan.',
       'The leading site key isolates the chosen site in this model.','Read the leading column.'));
 });
 const commits=[0,1,3];
 lessons(63,{
   title:'Two reads, one snapshot',goal:'Distinguish a stable read snapshot from a later read transaction after a commit.',
   prediction:opts(0,'What does a reader using a fixed snapshot see after another writer adds a row?','The original view for that read transaction.|The new row halfway through its write.|Two copies of the row.','The read snapshot stays fixed under the specified isolation model.','Identify when the first read occurred.'),
   reason:opts(2,'How can the reader see a later committed revision in this model?','End the old read transaction and start a new read.|Sort the old results twice.|Change the spelling of a column.','The new read obtains a later snapshot.','Find the transaction boundary.'),
   controls:[['Writer adds',['0','1','3']],['Second read',['Keep snapshot','Start new read']]],
   trials:[[1,0,'Keep the existing read snapshot.'],[1,1,'Repeat in a fresh read.'],[2,1,'Compare a larger commit.']],
   film:[[0,0],[2,1],[2,0],[1,1]],
   observe(a,b){const current=5+commits[a],seen=b?current:5;
     return state(a,b,[['First read',5],['Committed rows',current],['Second read',seen]],
       'This fictional SQLite example uses a separate writer and a stable read snapshot as in WAL mode. The reader already read five rows before the writer committed its additions. The fresh transaction starts after the commit. No write is performed in the lesson.','Locate the read boundary before interpreting a count change.',{current,seen});},
   paint:({b,current,seen},s)=>['Initial snapshot · 5',b?'Fresh read':'Original read',
     chip(186,150,243,'Writer',Gold)+chip(610,150,243,'Reader',Mint)+
       runPair(186,192,186,267,s,Gold)+runPair(610,192,610,267,s,Mint)+
       chip(186,317,243,current+' rows',Gold)+chip(610,317,243,seen+' rows',Mint)],
   guide:number('A fixed read snapshot contains 17 rows. Another writer commits six more. With no reader writes, how many rows does the same snapshot still contain?',17,'rows','The original read remains stable.','The new rows belong to a later state.')
 },(i,rev)=>{
   const n=origin(i,rev,23),added=i+4,late=i%4+2;
   return specimen('A snapshot reader counts '+n+' rows. A separate writer commits '+added+' inserts. The reader now starts a new read and counts again. The writer then commits '+late+' more inserts. The reader '+(rev?'starts another fresh transaction.':'keeps its second snapshot.'),
     number('How many rows does the last read see?',n+added+(rev?late:0),'rows','Include only commits visible when the current snapshot was established.','Place each read after its preceding commits.'),
     opts(i,'Would sorting by a different column refresh a fixed snapshot?','No, sorting changes ordering only.|Yes, it reloads every commit.|Yes, if the key is numeric.',
       'The transaction controls visibility.','Separate ordering from visibility.'));
 });
 const arrivals=['A again','First C','A and first C'];
 lessons(64,{
   title:'A fair report comparison',goal:'Reconcile two site coverage reports on one snapshot and expose a misleading comparison across commits.',
   prediction:opts(2,'Count roster sites with at least one reading. Which join aggregate agrees with an EXISTS test per unique site?','COUNT(DISTINCT s.site) over matching pairs.|COUNT(*) over matching pairs.|SUM(v) over all readings.','Each site may have several readings. Count the represented site once.','Compare the unit of observation.'),
   reason:opts(0,'Why compare both reports against one snapshot?','Intervening commits can change coverage.|A shared snapshot makes every query equivalent.|Sorting cannot work otherwise.','Equal inputs remove one source of disagreement. The definitions still matter.','Separate query semantics from time.'),
   controls:[['New reports',arrivals],['Comparison',['Both before','Across commit','Both after']]],
   trials:[[1,1,'Compare reports across C’s first reading.'],[1,2,'Run both on the newer snapshot.'],[0,1,'Add a duplicate site instead.']],
   film:[[0,0],[2,1],[1,0],[1,2]],
   observe(a,b){const adds=[[{site:'A'}],[{site:'C'}],[{site:'A'},{site:'C'}]][a],later=readings.concat(adds);
     const first=b===2?later:readings,last=b?later:readings;
     const direct=stations.filter(site=>first.some(x=>x.site===site));
     const distinct=unique(last.filter(x=>stations.includes(x.site)).map(r=>r.site));
     return state(a,b,[['EXISTS count',direct.length],['Distinct join count',distinct.length],['Join pairs',last.length],['Same snapshot?',b===1?'No':'Yes']],
       'Roster keys A, B and C are unique and non-null. A starts with three readings and B with two. Report 1 counts sites satisfying EXISTS. Report 2 counts distinct roster keys after an inner join. Across a commit report 1 runs before and report 2 after. On the same snapshot both count identical sets by construction.','Try an intervening commit that changes the number of pairs without adding a site.',{direct,distinct});},
   paint:({a,b,direct,distinct},s)=>columnsView(s,arrivals[a],['Both before','Across a commit','Both after'][b],['Site','EXISTS','Joined'],stations.map(x=>[x,direct.includes(x)?'Yes':'No',distinct.includes(x)?'Yes':'No'])),
   guide:number('A roster has A, B and C. Matching readings occur three times for A and twice for B. How many roster sites satisfy EXISTS?',2,'sites','Both A and B qualify once each.','Do not count the five pairs.')
 },(i,rev)=>{
   const base=origin(i,rev,12),empty=i+4,newly=1+i%3,duplicate=i+7;
   return specimen('A unique roster has '+(base+empty)+' sites. Initially '+empty+' sites are silent. Each reporting site has two readings. New readings reach '+times(newly,'formerly silent site','formerly silent sites')+'. There are '+duplicate+' extra readings at already active sites. Compare roster EXISTS with distinct matching roster keys '+(rev?'on opposite sides of this commit, EXISTS first.':'on the same post-commit snapshot.'),
     number('What does the distinct matching site count report?',base+newly,'sites','Start with the previously represented sites and add only newly represented ones.','Repeated reports for an active site do not expand coverage.'),
     opts(i,'How do these two reports compare?',rev?'The second includes more sites because its snapshot is later.|The two counts must match across commits.|The second counts every reading.':'They match because both cover the same represented sites.|The second counts every reading.|The first counts only silent sites.',
       'Both definitions count distinct represented sites on a fixed snapshot. New sites alter the count across snapshots.','Locate both report times.'));
 });
})(typeof window==='undefined'?globalThis:window);
