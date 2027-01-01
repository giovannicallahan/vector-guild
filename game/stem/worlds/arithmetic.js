/* Arithmetic. Original lessons use the public curriculum IDs. All stock,
   signals and instrument readings are fictional. No persistence or network. */
(function(w){
 'use strict';
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const choice=(i,ask,key,b,c,why,clue)=>{
   const answer=(ask.length+5*i)%3,options=i%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 };
 const number=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-7});
 const task=(scene,...questions)=>({
   scene:scene.replace(/\b1 (bundles|times|seconds|signals|detectors|units|lenses|tags|pulses|replays)\b/g,
     (_,word)=>'1 '+(word==='lenses'?'lens':word.slice(0,-1))),
   questions
 });
 const nearest=(n,step)=>step*Math.floor(n/step+.5);
 const nice=n=>String(+n.toFixed(6));
 const signed=n=>nice(n).replace('-','−');
 const P='#76f1db',G='#ffc16f',W='#f0f6ff',B='#94bbf2',K='#0b1b35',D='#355576';
 const fixed=x=>Number(x.toFixed(2));
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const box=(x,y,width,height,fill=K,stroke=D,r=9)=>'<rect x="'+fixed(x)+'" y="'+fixed(y)+'" width="'+fixed(width)+'" height="'+fixed(height)+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';
 const line=(x,y,u,v,color=D,width=3)=>'<path d="M'+fixed(x)+' '+fixed(y)+'L'+fixed(u)+' '+fixed(v)+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round"/>';
 const dot=(x,y,r,fill=P,stroke=K)=>'<circle cx="'+fixed(x)+'" cy="'+fixed(y)+'" r="'+fixed(r)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';
 const text=(x,y,label,color=W,size=25,anchor='middle')=>'<text x="'+fixed(x)+'" y="'+fixed(y)+'" text-anchor="'+anchor+'" fill="'+color+'" font-size="'+size+'" font-weight="650">'+esc(label)+'</text>';
 const repeat=(n,f)=>seq(n,f).join('');
 const gem=(x,y,r,fill=P)=>'<g transform="translate('+fixed(x)+' '+fixed(y)+') scale('+fixed(r/10)+')"><path d="M-11 0 -6 -9 6 -9 11 0 6 9 -6 9Z" fill="'+fill+'" stroke="#09182c" stroke-width="1"/><path d="M-9 -1 -5 -7 5 -7 1 -1Z" fill="#fff" opacity=".58"/><path d="M-7 1 8 1 5 8 -4 8Z" fill="#0b2344" opacity=".24"/></g>';
 const grid=(x,y,cols,n,step=30,fill=P)=>repeat(n,j=>gem(x+j%cols*step,y+Math.floor(j/cols)*step,Math.min(13,step*.43),fill));

 // Two engraved tracks can show matching objects, grouped units or spaces.
 const track=(y,label,count,capacity,color,p,kind=0)=>{
   const step=446/capacity,x=i=>150+(i+.5)*step;
   return box(23,y-36,594,72)+text(85,y+9,label,color)+
     repeat(capacity,j=>j<count?(kind?gem(x(j),y,Math.min(19,step*.37),color):dot(x(j),y,Math.min(17,step*.36),color)):dot(x(j),y,5,K,D))+
     line(150,y+26,150+446*p,y+26,color,2);
 };
 const rail=(y,label,n,d,color,p)=>{
   const h=42,step=450/d;
   return text(83,y+9,label,color)+box(143,y-h/2-7,464,h+14)+
     repeat(d,k=>box(150+k*step+1,y-h/2,step-2,h,k<n?color:'#142c4b',K,3))+
     line(150+450*p,y-28,150+450*p,y+28,W,3);
 };
 const band=(y,label,n,max,color,p)=>{
   const width=435*n/max;
   return text(85,y+9,label,color)+box(153,y-23,456,46)+box(163,y-15,Math.max(0,width),30,color,color,4)+
     line(163+width*p,y-14,163+width*p,y+14,W,4);
 };
 function axis(lo,hi,a,b,p,format=x=>nice(x),ticks=10){
   const x=n=>57+526*(n-lo)/(hi-lo);
   return line(57,176,583,176,B,5)+repeat(ticks+1,i=>line(57+526*i/ticks,165,57+526*i/ticks,187,B))+
     text(57,224,format(lo),B)+text(583,224,format(hi),B)+
     line(x(a),116,x(a),176,P)+dot(x(a),176,11,P)+text(Math.max(86,Math.min(554,x(a))),100,'A  '+format(a),P)+
     line(x(b),176,x(b),246,G)+gem(x(b),176,11,G)+text(Math.max(86,Math.min(554,x(b))),274,'B  '+format(b),G)+
     dot(x(a+(b-a)*p),149,5,W);
 }
 const group=(x,y,cols,n,color,p)=>{
   const dx=cols>5?24:32,rows=Math.ceil(n/cols),r=Math.min(12,dx*.4);
   return box(x-22,y-22,(cols-1)*dx+44,(rows-1)*dx+44)+
     repeat(n,i=>gem(x+i%cols*dx,y+Math.floor(i/cols)*dx,r*(i/n<=p?1:.7),color));
 };
 const instrument=(caption,graphic,reading,rows)=>({caption,graphic,reading,rows});
 const control=(id,label,...options)=>({id,label,options:options.map(String),initial:0});
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const planetCode='U01-P02-';
 function lesson(code,title,goal,lines,prediction,reason,u,v,steps,note,taskText,render,guide,transfer,advanced){
   const id=planetCode+'C0'+code[0]+'-'+(code[1]==='4'?'CAP':'T0'+code[1]);
   const controls=[u,v];
   const trials=steps.slice(1).map(([a,b])=>({label:u.label+' · '+u.options[a]+' / '+v.label+' · '+v.options[b],values:{[u.id]:a,[v.id]:b}}));
   const safe=(c,x)=>Number.isSafeInteger(x)&&x>=0&&x<c.options.length?x:0;
   const pair=values=>controls.map(c=>safe(c,values?.[c.id]));
   const palette='a'+code;
   const paper='<defs><radialGradient id="'+palette+'" cx="35%" cy="30%" r="85%"><stop stop-color="#204469"/><stop offset=".64" stop-color="#0b1c35"/><stop offset="1" stop-color="#060d20"/></radialGradient></defs>'+
     box(0,0,640,360,'url(#'+palette+')','#182d4a',0)+
     '<g opacity=".38">'+repeat(24,i=>dot(7+(i*197)%625,4+(i*103)%347,i%3===0?2:1,B,B))+'</g>'+
     line(23,58,617,58,D,2)+line(23,299,617,299,D,2);
   const normalize=i=>Number.isSafeInteger(i)&&i>=0?i%1200:0;
   bank[id]={id,city:id,title,subject:'Arithmetic',goal,lines,controls,trials,guide,
     prediction:choice(+code,...prediction),reason:choice(+code+1,...reason),
     experiment(values){
       const [a,b]=pair(values),d=render(a,b,1);
       return {rows:d.rows,task:taskText,note,ready:true,model:{a,b}};
     },
     transfer:i=>transfer(normalize(i)),advanced:i=>advanced(normalize(i)),
     draw({time=0,mode='intro',motion=true,values={}}={}){
       const intro=mode==='intro',t=Math.min(15.999,Math.max(0,Number.isFinite(time)?time:0)),cue=Math.floor(t/4);
       const [a,b]=intro?steps[cue]:pair(values);
       const p=intro&&motion?(t%4)/4:1;
       const d=render(a,b,p);
       return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 640 360" aria-hidden="true" font-family="system-ui,sans-serif">'+paper+
         text(320,40,d.caption,W,28)+d.graphic+text(320,338,intro?'':d.reading,W,27)+
         (intro?repeat(4,i=>line(125+i*100,328,210+i*100,328,i===cue?P:D,6))+dot(125+cue*100+85*p,328,7,W):'')+'</svg>';
     }};
 }

 // Counting quay
 const surveyCounts=i=>[i%10,Math.floor(i/10)%10];
 lesson('11','Silent receivers','Count each distinct signal once, including an empty watch.',
  ['Which receivers picked up a signal?','Follow each bright spot just once.','Now the receivers change their positions.','What would an empty watch record?'],
  ['On a separate watch, you check every receiver. None flash. What count do you record?','Zero','One','Leave the result unknown','Zero records a completed search with no flashes.','Did anyone check?'],
  ['Does rearranging the same lit receivers change their number?','No, each one can be matched.','Yes, longer rows contain more.','Yes, gaps count too.','A receiver keeps its identity when it moves.','Follow one spot.'],
  control('lights','Active receivers',4,0,6,8),control('layout','Formation','Row','Two levels','Circle'),
  [[0,0],[0,1],[0,2],[1,2]],
  'Each lit receiver represents one signal. Outlined sockets received none. An unchecked station would have an unknown result.',
  'Compare a row and a circle with the same lights. Then try no lights.',
  (a,b,p)=>{
    const n=[4,0,6,8][a];
    return instrument('Receiver bank',repeat(8,i=>{
      const t=i*Math.PI/4-Math.PI/2;
      const x=[96+i*64,200+i%4*80,320+165*Math.cos(t)][b];
      const y=[173,127+Math.floor(i/4)*97,177+88*Math.sin(t)][b];
      return dot(x,y,23,K,D)+(i<n?gem(x,y,15,i===Math.min(n-1,Math.floor(n*p))?G:P):line(x-6,y,x+6,y,D));
    }),n+' signals', [['Formation',['Row','Two levels','Circle'][b]],['Lit receivers',n],['Dark receivers',8-n],['Survey','Complete']]);
  },
  [number('Six lights move into a circle. How many are lit?',6,'lights','Only their positions changed.','Each light has one partner before the move.'),
   choice(0,'Which record means zero?','A complete scan found nothing.','The scanner was off.','No one looked.','Absence of data cannot certify an empty scan.','Was the search complete?')],
  i=>{
    const [a,b]=surveyCounts(i);
    return task('A complete sky survey finds '+a+' signals in the west and '+b+' in the east. The two regions do not overlap.',
      {...number('How many signals were found?',a+b,'signals','Combine the two separate counts.','Count each signal once across both regions.'),
        retry:'Start with '+a+' in the west. Add '+b+' from the east. '+(b===0?'Adding zero leaves the starting count unchanged.':'Count forward once for each eastern signal.')},
      {...choice(i,'Why can you combine those records?','No signal appears in both regions.','The west was scanned first.','The regions have identical names.','Every signal belongs to exactly one region.','Could a signal occur twice?'),
        retry:'The regions do not overlap. Can a signal from the west appear in the eastern count too?'});
  },
  i=>{
    const n=3+i%10,m=1+Math.floor(i/10)%10;
    return task('The receiver records '+n+' different pulses, then repeats one old pulse '+m+' times. Its ID stays the same.',
      number('How many different pulses occurred?',n,'pulses','Remove repeated copies of the same pulse.','Count identities.'),
      number('How many rows are in the full log?',n+m,'rows','The log keeps every copy.','Start with the original rows.'),
      choice(i,'Which check protects the count?','Match pulse IDs.','Count every row as new.','Count only repeats.','An ID links copies to their original.','Which feature stays fixed?'));
  });

 bank[planetCode+'C01-T01'].caseDiagram=i=>{
   const [west,east]=surveyCounts(i);
   return '<svg viewBox="0 0 640 268" role="img" aria-label="Current survey. West '+west+', east '+east+'." font-family="system-ui,sans-serif">'+
     text(320,38,'Current sky survey',W,31)+track(105,'West '+west,west,9,P,1,1)+track(201,'East '+east,east,9,G,1,1)+'</svg>';
 };

 lesson('12','Signal clusters','Build equal groups and account for an incomplete row.',
  ['Signals arrive in small bright clusters.','Check each row against the first.','Now one pulse slips out of formation.','Can a single multiplication still describe them?'],
  ['Three equal rows of four pulses arrive. How many pulses?','Twelve','Seven','Four','Each row contributes four.','Draw three copies of the row.'],
  ['What must hold to use rows times first-row size?','Every row has that size.','Only the first row has a known size.','The rows have different sizes.','A repeated group has a fixed size.','Check the last row.'],
  control('rows','Groups',2,3,4),control('shape','Group pattern','Three each','Four each','Four, last short one'),
  [[0,0],[1,0],[1,1],[1,2]],
  'A frame is one group. Empty space contributes no pulses. A short final group breaks the repeated pattern.',
  'Compare the three four-pulse groups before and after removing the last pulse.',
  (a,b,p)=>{
    const rows=a+2,n=b?4:3,short=b===2?1:0;
    return instrument('Pulse clusters',repeat(rows,i=>{
      const y=180+(i-(rows-1)/2)*56,m=n-(i===rows-1?short:0);
      return box(141,y-23,360,46)+repeat(n,j=>j<m?gem(203+78*j,y,18,j/n<=p?P:G):dot(203+78*j,y,14,K,D));
    }),rows+' × '+n+(short?' − 1':'')+' = '+(rows*n-short),[['Group sizes',seq(rows,i=>n-(i===rows-1?short:0)).join(', ')],['Pulses',rows*n-short]]);
  },
  [number('Three groups of four lose one pulse in all. How many remain?',11,'pulses','Three fours give twelve before the loss.','Subtract the missing pulse once.'),
   choice(1,'Can three identical whole-number groups total eleven?','No, one pulse would need to split.','Yes, use three fours.','Yes, use three threes.','Eleven lies between three threes and three fours.','Try repeated addition.')],
  i=>{
    const n=2+i%10,m=2+Math.floor(i/10)%10;
    return task('A relay sends '+n+' batches of '+m+' different records each.',
      number('How many records arrive in total?',n*m,'records','Each batch contributes '+m+'.','Build one copy per batch.'),
      choice(i,'Which second calculation checks it?','Add '+m+' exactly '+n+' times.','Subtract the batch count from the batch size.','Count only the first batch.','One addition models one entire batch.','How many times does the same amount recur?'));
  },
  i=>{
    const n=2+i%10,m=3+Math.floor(i/10)%10,x=1+i%(m-1);
    return task('There are '+n+' sensor arrays with space for '+m+' detectors each. The last array holds just '+x+' detectors. The rest are full.',
      number('How many detectors are installed?',(n-1)*m+x,'detectors','Count the full arrays and add the partial one.','Only one array is short.'),
      number('How many spaces are empty?',m-x,'spaces','All gaps are in the final array.','Compare the last array with a full one.'),
      choice(i,'What would a full rectangular count do?','Count empty positions as detectors.','Miss a whole full array.','Ignore the final array.','Capacity includes empty spaces.','Compare slots with occupants.'));
  });

 lesson('13','Beacon pairs','Compare two counts by pairing objects and finding extras.',
  ['Two teams mark their survey beacons.','Line up one from each team.','Count the marks without a partner.','Which team needs another beacon?'],
  ['North has five beacons. South has seven. How many extra does South have?','Two','Twelve','Seven','Five matched pairs leave two extras.','Match each north beacon once.'],
  ['Why align the starting positions?','Each column can show a pair.','Longer gaps stand for extra beacons.','The upper row must win.','Pairing compares objects without relying on spacing.','Compare columns.'],
  control('north','North',3,5,7,8),control('south','South',4,6,5,2),
  [[0,0],[1,0],[1,1],[1,2]],
  'The circle and crystal in a column form one matched pair. Unpaired marks show the difference.',
  'Make the rows equal. Change one team and predict the new number of pairs.',
  (a,b,p)=>{
    const n=[3,5,7,8][a],m=[4,6,5,2][b],pairs=Math.min(n,m);
    return instrument('One partner per column',track(112,'North',n,8,P,p)+track(243,'South',m,8,G,p,1)+
      repeat(pairs,i=>line(150+(i+.5)*446/8,149,150+(i+.5)*446/8,149+56*p,W,3)),
      n===m?'Equal totals':(n>m?'North':'South')+' leads by '+Math.abs(n-m),
      [['Matched pairs',pairs],['North unmatched',n-pairs],['South unmatched',m-pairs]]);
  },
  [number('Five north and six south beacons make how many pairs?',5,'pairs','The shorter row runs out first.','One from each side makes a pair.'),
   choice(2,'North and South have five each. Which is true?','There are no extras.','There are no pairs.','There are ten pairs.','Ten beacons make five pairs.','Pair across rows.')],
  i=>{
    const a=2+i%10,b=2+Math.floor(i/10)%10,d=a-b;
    return task('Orbit A has '+a+' repeaters. Orbit B has '+b+'. Make as many pairs as possible, taking one repeater from each orbit per pair. Use each repeater only once.',
      number('How many repeaters are left unpaired?',Math.abs(d),'repeaters','After '+Math.min(a,b)+' pairs, the number left is '+Math.max(a,b)+' − '+Math.min(a,b)+' = '+Math.abs(d)+'.','Line up the two rows. Which marks have no partner?'),
      choice(i,'Which description fits?',d?'Only '+(d>0?'A':'B')+' has extras.':'Both rows match.',d?'Both rows match.':'Only A has extras.',d?'Only '+(d<0?'A':'B')+' has extras.':'Only B has extras.','The longer row keeps the extras.','Compare the two counts.'));
  },
  i=>{
    const a=3+i%10,b=1+Math.floor(i/10)%10;
    return task('West has '+a+' lamps. East has '+(a+2*b)+'. Move lamps from East to West until both have the same number.',
      number('How many lamps must move?',b,'lamps','Each move closes the gap by two.','Track the donor and receiver together.'),
      number('How many lamps will each side have?',a+b,'lamps','Both sides finish at the midpoint.','Add moved lamps to West.'),
      choice(i,'What stays fixed?','The combined count','The gap','Each individual count','Moving lamps adds none.','Follow the transferred lamps.'));
  });

 lesson('14','The missing tray','Reconcile a total, equal trays and a loose remainder.',
  ['The dock reports a missing tray.','Each sealed tray holds equal stock.','Loose pieces wait outside the trays.','How could you check the manifest?'],
  ['A manifest lists seventeen chips. Two full five-chip trays and two loose chips are visible. What is missing?','A full tray','Two trays','Just one chip','Twelve are visible. Five more make seventeen.','Subtract all visible pieces.'],
  ['What evidence supports a missing full tray?','The gap equals one tray’s capacity.','A tray is drawn above the others.','The loose count is even.','The difference must fit the suspected loss.','Use the capacity as a unit.'],
  control('trays','Visible trays',2,3,4),control('loose','Loose chips',0,2,4),
  [[0,0],[0,1],[1,1],[1,2]],
  'A full tray contains five chips. This manifest covers seventeen chips, including the loose ones. A surplus calls for reconciliation too.',
  'Inspect a shortage, an exact match and a surplus.',
  (a,b,p)=>{
    const n=a+2,m=b*2,total=5*n+m;
    return instrument('Manifest  ·  17 chips',repeat(n,i=>group(63+i*136,114,3,5,P,p))+line(39,191,601,191,D)+
      text(133,252,'Loose',G)+grid(256,243,4,m,55,G),
      total===17?'Reconciled':(total<17?'Missing ':'Extra ')+Math.abs(17-total)+' chips',
      [['Full trays',n],['Loose chips',m],['Visible chips',total],['Manifest minus visible',17-total]]);
  },
  [number('Two trays of five plus four loose chips leave what shortage against seventeen?',3,'chips','Fourteen are visible.','Include loose stock before comparing.'),
   choice(1,'Does that shortage match a missing full tray?','No, a full tray holds five.','Yes, any gap means one tray.','Yes, three equals five.','A shortage of three cannot be a whole five.','Compare the gap with the tray capacity.')],
  i=>{
    const size=3+i%10,n=2+Math.floor(i/10)%10,extra=i%size,lost=1+i%3,t=(n+lost)*size+extra;
    return task('Only sealed racks can be missing. Each holds '+size+' lenses. A survey lists '+t+' lenses, but finds '+n+' full racks and '+extra+' loose lenses.',
      number('How many lenses are present?',n*size+extra,'lenses','Add loose lenses after counting racks.','First find the rack subtotal.'),
      number('How many whole racks are missing?',lost,'racks','The gap is '+size*lost+' lenses.','Measure the gap in racks.'),
      choice(i,'Which check closes the ledger?','Add the contents of all missing racks to the observed total.','Add one lens.','Count each missing rack as one extra lens.','A full rack contributes its entire contents.','Convert racks to lenses.'));
  },
  i=>{
    const n=3+i%10,s=4+Math.floor(i/10)%10,r=i%2,gap=2*s-r,total=n*s+2+gap;
    return task('A scanner finds '+n+' sealed packs of '+s+' tags plus two loose tags. The manifest lists '+total+'. The supervisor blames missing sealed packs alone.',
      number('How many tags are missing?',gap,'tags','Compare the manifest with sealed and loose tags together.','Include the two single tags.'),
      choice(i,'Can sealed packs alone explain it?',r?'No. A partial pack is left over.':'Yes. Two full packs match.',r?'Yes. Two full packs match.':'No. A partial pack is left over.','Exactly one full pack matches.','Only whole multiples of '+s+' qualify.','Test the nearest multiples.'),
      number('How many tags would be unaccounted for after fitting as many whole packs as possible into the gap?',gap%s,'tags','The remainder tests the proposed cause.','Do not exceed the gap.'));
  });

 // Place value
 const rod=(x,y,p)=>box(x-8,y-9,16,149,K,D,4)+repeat(10,k=>box(x-6,y-7+k*15,12,12,k/10<=p?P:B,K,1));
 lesson('21','The exchange vault','Trade ten single chips for one ten without losing stock.',
  ['Mira stores chips in rods of ten.','A rod can split into single chips.','Follow one rod as it opens.','Did the amount in storage change?'],
  ['Two rods of ten and four singles become one rod and how many singles?','Fourteen','Five','Four','One whole ten joins the four.','Trade one rod for its contents.'],
  ['Which trade preserves the total?','Ten singles for one rod','One single for one rod','Nine singles for a rod','One rod is a ten-unit container.','Compare before and after in single chips.'],
  control('rods','Sealed rods',2,3,4),control('split','Trade','Keep sealed','Open one','Open two'),
  [[0,0],[0,1],[1,1],[1,2]],
  'Every vault starts with six loose chips plus the chosen rods. The trade changes their grouping and keeps each chip.',
  'Use the same starting rods. Compare two ways of expressing the same stock.',
  (a,b,p)=>{
    const n=a+2-b,m=6+10*b;
    return instrument('Tens                   Singles',box(50,83,213,187)+repeat(n,i=>rod(98+i*40,106,p))+
      box(302,83,279,187)+grid(344,117,6,m,35,G),
      n+' × 10 + '+m+' = '+(10*n+m),[['Tens left',n],['Single chips',m],['Chips overall',10*n+m]]);
  },
  [number('Start with three rods and six singles. Open two rods. How many singles now?',26,'chips','Two tens become twenty singles.','Include the original loose chips.'),
   choice(2,'Which count stayed unchanged?','Total chips','Loose chips','Sealed rods','The vault lost no material.','Imagine opening all the rods.')],
  i=>{
    const tens=2+i%10,ones=Math.floor(i/10)%10,opened=1+i%2;
    return task('There are '+tens+' bundles of ten tags and '+ones+' single tags. Open '+opened+' bundles.',
      number('How many singles now?',ones+10*opened,'tags','Each opened bundle releases ten.','Count loose tags only.'),
      number('How many tags altogether?',10*tens+ones,'tags','Regrouping preserves the total.','Use the starting inventory.'),
      choice(i,'How can you undo the trade?','Repack ten singles per opened bundle.','Discard newly loose tags.','Add ten more tags.','Regrouping is reversible.','Which action changes only the wrapping?'));
  },
  i=>{
    const hundreds=2+i%10,ones=13+Math.floor(i/10)%10,tens=8+i%5,N=100*hundreds+10*tens+ones;
    return task('A store has '+hundreds+' crates of one hundred, '+tens+' packs of ten and '+ones+' singles. Repack into as many hundreds as possible, then tens.',
      number('How many hundreds?',Math.floor(N/100),'crates','Exchange every ten singles, then every ten packs.','Complete both trades.'),
      number('How many tens remain outside crates?',Math.floor(N/10)%10,'packs','Only packs left after trading hundreds count.','Use the tens digit in '+N+'.'),
      choice(i,'Why exchange singles before checking hundreds?','The extra packs can complete another hundred.','A pack holds one hundred.','A trade removes surplus units.','New tens may themselves need regrouping.','Follow each carry.'));
  });

 lesson('22','Return telemetry','Undo a change and distinguish a return from a second increase.',
  ['The archive starts with eighteen records.','Watch a packet join the archive.','Now send a packet away.','Which move returns us to the start?'],
  ['A relay adds seven records, then removes seven. What remains?','The initial count','Fourteen more','Seven fewer','The changes cancel.','Track the direction of each action.'],
  ['How do you undo an addition?','Subtract the same amount.','Subtract the new total.','Add the same amount again.','Inverse operations take you back.','Use equal opposite changes.'],
  control('arrive','Received',4,7,9),control('depart','Sent away',0,4,7,12),
  [[0,0],[1,0],[1,2],[1,3]],
  'Begin with eighteen records. Sending a record transfers it out of this archive. Tracks share a zero and a scale.',
  'Make the last bar match the first. Compare the path with a larger withdrawal.',
  (a,b,p)=>{
    const x=[4,7,9][a],y=[0,4,7,12][b],r=18+x-y;
    return instrument('Archive balance',band(102,'Start',18,30,B,p)+band(175,'+ '+x,18+x,30,P,p)+band(247,'− '+y,r,30,G,p),
      '18 + '+x+' − '+y+' = '+r,[['At start',18],['After receipt',18+x],['After transfer',r],['Net change',r-18]]);
  },
  [number('Starting at eighteen, receive seven and send twelve. How many remain?',13,'records','Twenty-five minus twelve leaves thirteen.','Count arrivals first.'),
   choice(1,'What returns this archive to eighteen?','Add five.','Subtract five.','Add twelve.','The net loss is five.','Compare thirteen with eighteen.')],
  i=>{
    const start=37+i,x=6+i%8,y=5+i%13;
    return task('A probe starts with '+start+' empty slots. It fills '+x+' and then frees '+y+'. Other occupied slots were already available to free.',
      number('How many slots are empty now?',start-x+y,'slots','Filling uses free space. Releasing restores it.','Which count are you tracking?'),
      choice(i,'Which expression undoes the release first and the filling second?','Subtract '+y+', then add '+x+'.','Add '+y+', then subtract '+x+'.','Subtract both changes.','Undo the last action first.','Reverse the signs and the order.'));
  },
  i=>{
    const start=120+i,inbound=18+i%21,outbound=9+i%16,end=start+inbound-outbound;
    return task('A relay ends with '+end+' frames. It received '+inbound+' and sent '+outbound+'. A second log incorrectly counted the sent frames as received.',
      number('What was the initial count?',start,'frames','Add back departures, then undo arrivals.','Start at the end and work backward.'),
      number('How far too high is the second log’s ending count?',2*outbound,'frames','Replacing a loss with a gain counts that amount twice too high.','Compare plus and minus the same value.'),
      choice(i,'Which repair works on the incorrect ending count?','Subtract the sent count twice.','Subtract the sent count once.','Add the sent count twice.','First undo the erroneous gain, then apply the loss.','There are two changes to make.'));
  });

 lesson('23','A quick estimate','Estimate before computing and explain the direction of the error.',
  ['A survey tracks two clouds of dust.','Choose nearby tens for easier counting.','Both estimates might lean the same way.','How close is the combined estimate?'],
  ['Round 48 and 28 separately to the nearest ten. How would the sum compare with the exact count?','It is higher.','It is lower.','It is exact.','Both values round upward.','Locate each number between nearby tens.'],
  ['When can errors cancel?','Equal errors in opposite directions','Two upward errors','Two identical downward errors','A gain can offset a loss.','Compare the arrows.'],
  control('left','First cloud',48,42,45),control('right','Second cloud',28,22,25),
  [[0,0],[0,1],[1,1],[2,2]],
  'Round each nonnegative count to the nearest ten. Exactly halfway goes up. Use the estimate to check the verified total.',
  'Compare two upward errors with opposite errors and test two ties.',
  (a,b,p)=>{
    const x=[48,42,45][a],y=[28,22,25][b],e=nearest(x,10)+nearest(y,10);
    const round=(v,Y,c)=>{const left=10*Math.floor(v/10),pos=v-left,dx=35;
      return text(67,Y+8,v,c)+line(146,Y,496,Y,B)+repeat(11,i=>line(146+dx*i,Y-7,146+dx*i,Y+7,B))+
        text(146,Y+39,left)+text(496,Y+39,left+10)+dot(146+dx*pos,Y,11,c)+
        gem(146+dx*(pos+(nearest(v,10)-v)*p),Y-23,10,c);
    };
    return instrument('Nearest tens',round(x,115,P)+round(y,230,G),'Estimate '+e+'   ·   Exact '+(x+y),
      [['Observed counts',x+' and '+y],['First rounded',nearest(x,10)],['Second rounded',nearest(y,10)],['Estimate',e],['Exact',x+y],['Estimate minus exact',e-x-y]]);
  },
  [number('Estimate 42 plus 28 by rounding each to tens.',70,'grains','Forty and thirty add to seventy.','Round each before adding.'),
   choice(1,'Why did that estimate land exactly on the sum?','One error of two cancels the other.','Every rounded sum is exact.','Both changed by ten.','One shrinks by two while the other grows by two.','Notice the direction of each change.')],
  i=>{
    const a=42+i,b=31+(i*3)%29,total=a+b,e=nearest(a,10)+nearest(b,10),d=e-total;
    return task('Two observations report '+a+' and '+b+' marks. Round each to the nearest ten, with ties upward, then add.',
      number('What is the estimated total?',e,'marks','The rounded counts are '+nearest(a,10)+' and '+nearest(b,10)+'.','Round before adding.'),
      number('How far is the estimate from the exact sum?',Math.abs(d),'marks','Compare with '+total+' exactly.','Report a nonnegative gap.'),
      choice(i,'How does the estimate compare?',d===0?'Exact':d>0?'Too high':'Too low',d===0?'Too high':'Exact',d<0?'Too high':'Too low','Combine both signed rounding effects.','An upward shift can cancel a downward shift.'));
  },
  i=>{
    const a=13+i,b=24+(i%29),n=a+b;
    return task('Two independent integer readings were reported as '+a*10+' and '+b*10+' after rounding each to tens. Halfway rounds upward.',
      number('What smallest exact total could give these displays?',n*10-10,'units','Each reading can be five below its display.','The lower halfway value rounds up to the display.'),
      number('What largest exact total could give them?',n*10+8,'units','Integer readings can be at most four above each display.','Five above reaches the next ten.'),
      choice(i,'Why are the possible errors asymmetric?','Ties go up and readings are whole.','All rounding errors are positive.','Rounded readings are always exact.','One boundary is included, while the other is excluded.','Test the two halfway points.'));
  });

 lesson('24','A transposed entry','Audit a place-value error with the independent dispatch total.',
  ['A dispatch count disagrees with the vault.','Inspect the tens and ones columns.','Try moving the two digits.','Which arrangement balances the record?'],
  ['A clerk changes a log entry from 46 to 64. What happens to its value?','The value rises by eighteen.','The value stays fixed.','The value rises by two.','Two extra tens replace two lost ones.','Express each position in ones.'],
  ['What could confirm the corrected entry?','A separate physical count','A copy of the same line','The length of the numeral','An independent count tests the ledger.','Look for separate evidence.'],
  control('entry','Ledger digits','46','64','60'),control('shipped','Shipped',0,8,14),
  [[0,0],[0,1],[1,1],[1,2]],
  'A separate scanner counted sixty-four chips before dispatch. The clerk’s entry and scanner both lose the same shipment.',
  'Change the digit order, then the shipment. Watch which change fixes the discrepancy.',
  (a,b,p)=>{
    const n=[46,64,60][a],loss=[0,8,14][b];
    return instrument('Ledger before dispatch',box(96,77,202,145)+box(342,77,202,145)+text(197,117,'Tens',B)+text(443,117,'Ones',B)+
      text(197,197,Math.floor(n/10),P,71)+text(443,197,n%10,G,71)+line(97,236,97+446*p,236,W)+
      text(320,276,'Scanner 64    ·    Ship '+loss),'Ledger '+(n-loss)+'    /    Scanner '+(64-loss),
      [['Tens in ones',10*Math.floor(n/10)],['Ones',n%10],['Ledger after',n-loss],['Scanner after',64-loss],['Correction needed',64-n]]);
  },
  [number('After shipping eight from the scanned sixty-four, how many remain?',56,'chips','Sixty-four minus eight gives fifty-six.','Trust the independent count.'),
   choice(1,'Can changing the shipment fix a swapped digit?','No, both totals drop equally.','Yes, ship the difference.','Yes, ship nothing.','Equal changes preserve the difference.','Compare the two tracks after shipping.')],
  i=>{
    const h=1+Math.floor(i/9)%8,a=1+i%9,b=(a+1+Math.floor(i/72)%9)%10,x=100*h+10*a+b,y=100*h+10*b+a,loss=12+i%11;
    return task('A ledger reads '+y+'. Its last two digits were swapped. The scanner reads '+x+'. Then '+loss+' chips ship.',
      number('What was the correct tens digit before shipping?',a,'digit','Read the second digit from the right in the scanner value.','Locate the tens column.'),
      number('How many chips actually remain?',x-loss,'chips','Subtract the shipment from the scanner count.','Repair the entry first.'),
      choice(i,'Which independent check should agree?','Count remaining pieces and add shipped pieces to match the scanner.','Swap digits after subtracting.','Keep only the first digit.','Reconstruct the earlier stock.','Undo the dispatch.'));
  },
  i=>{
    const a=13+i,x=10*a,y=a,inbound=19+i%20,out=7+i%11;
    return task('A clerk entered '+y+' as the opening balance, dropping the final zero. Then '+inbound+' arrived and '+out+' shipped. Both changes were logged correctly.',
      number('What is the true closing count?',x+inbound-out,'chips','Append one zero to the opening balance only.','Do not scale later changes.'),
      number('How much must be added to the incorrect closing count?',9*a,'chips','Ten times the original entry is nine copies larger.','Compare the opening balances.'),
      choice(i,'Why not multiply the final log by ten?','It would scale both later changes.','A zero has no place value.','The initial error was a subtraction.','Only the opening amount was mistyped.','Which records were independently correct?'));
  });

 // Multiplicative thinking
 const factor=(a,b)=>b?factor(b,a%b):a;
 const meet=(a,b)=>a*b/factor(a,b);
 lesson('31','Sensor mosaic','Explain how rotating and extending an array affect its size.',
  ['Detectors fill a rectangular frame.','Count the rows and columns separately.','Now turn the frame sideways.','What changes when another row arrives?'],
  ['A three-by-five array turns a quarter turn. How many detectors remain?','Fifteen','Eight','Thirty','Turning preserves all detectors.','Trace one corner.'],
  ['What changes when a complete row is added?','The total rises by the row length.','Only the orientation changes.','The number of columns doubles.','Each column gains one element.','Inspect each column.'],
  control('height','Initial rows',2,3,4),control('move','Action','Keep','Quarter turn','Add row','Add column'),
  [[0,0],[1,0],[1,1],[1,2]],
  'The starting width is five detectors. Each action begins with the original rectangle. All cells are occupied.',
  'Turn the frame and compare its count with a frame extended by a row.',
  (a,b,p)=>{
    const h=a+2,r=b===1?5:h+(b===2?1:0),c=b===1?h:5+(b===3?1:0);
    const x=320-(c-1)*31,y=176-(r-1)*21;
    return instrument('Detector array',box(x-32,y-21,64+(c-1)*62,42+(r-1)*42)+
      repeat(r,i=>repeat(c,j=>gem(x+j*62,y+i*42,17,b===2&&i===h||b===3&&j===5?G:P)))+
      line(x-20,y-19,x-20+(40+62*(c-1))*p,y-19,W),r+' rows × '+c+' = '+r*c,
      [['Rows',r],['Columns',c],['Detectors',r*c],['Change',r*c-5*h]]);
  },
  [number('A three-by-five frame gains a column. How many new detectors?',3,'detectors','One new cell in each of three rows.','The height stays fixed.'),
   choice(0,'Which gives the same count as three rows of five?','Five rows of three','Five rows of five','Three rows of three','Swap row and column roles.','Think of a turn.')],
  i=>{
    const r=3+i%10,c=4+Math.floor(i/10)%10;
    return task('An antenna has '+r+' rows of '+c+' contacts. A new column is fitted.',
      number('How many contacts now?',r*(c+1),'contacts','Each row gains one contact.','Change only the width.'),
      choice(i,'Which check gives the same total?','Old total plus the number of rows','Old total plus both dimensions','Old total plus one','The new column has one contact per row.','Trace the new edge.'));
  },
  i=>{
    const r=4+i%10,c=5+Math.floor(i/10)%10;
    return task('Only the border of a '+r+' row by '+c+' column panel lights up. Corners light just once.',
      number('How many lights are on?',2*(r+c)-4,'lights','Remove the interior from the full rectangle.','The inner frame loses two rows and two columns.'),
      number('How much too high is twice the sum of the side lengths?',4,'lights','Each of four corners would be counted twice.','Look at the overlaps.'),
      choice(i,'Which count avoids overlap?','Both full rows plus two shortened sides','Four full sides','Only two opposite sides','The top and bottom already include the corners.','Give each corner one owner.'));
  });

 const packing=(total,size,p)=>{
   const n=Math.floor(total/size),r=total%size;
   return repeat(n,j=>group(65+j*105,123,Math.min(2,size),size,P,p))+
     line(26,211,614,211,D)+text(121,265,'Outside',G)+grid(259,254,6,r,54,G);
 };
 lesson('32','The final packet','Interpret a quotient, a remainder and the need for another packet.',
  ['Seal the samples into full packets.','Set the loose samples apart.','Try a different packet size.','How many packets carry everything?'],
  ['How many full packets of four come from fourteen samples?','Three','Four','Two','Twelve fill three packets.','A partial packet is not full.'],
  ['How large can the remainder be?','Less than the packet size','Exactly one packet','More than one packet','A full group can always be packed.','Could another whole packet be filled?'],
  control('stock','Samples',12,14,17),control('size','Packet size',3,4,5),
  [[0,0],[1,0],[1,1],[2,1]],
  'All samples have equal size. Only full packets count in the quotient. Shipping everything may require a partially filled packet.',
  'Find one packing with no leftover. Then look for a remainder of one.',
  (a,b,p)=>{
    const n=[12,14,17][a],s=b+3;
    return instrument(n+' samples   /   '+s+' per packet',packing(n,s,p),Math.floor(n/s)+' full  ·  '+n%s+' loose',
      [['Samples per full packet',s],['Full packets',Math.floor(n/s)],['Loose samples',n%s],['Packets to ship all',Math.ceil(n/s)]]);
  },
  [number('Seventeen samples in packets of four leave how many loose?',1,'sample','Four full packets use sixteen.','Subtract the largest possible multiple.'),
   choice(0,'Must all five packets be full to ship seventeen?','No, one can carry a single sample.','Yes, or samples disappear.','Four packets suffice.','Capacity differs from actual contents.','Compare sixteen spaces with seventeen samples.')],
  i=>{
    const n=23+i,d=3+i%7;
    return task('A light strip has '+n+' elements. A test takes complete sets of '+d+' elements. Each element is used once at most.',
      number('How many complete tests can run?',Math.floor(n/d),'tests','Use the largest possible number of full sets.','Try multiples up to the available count.'),
      number('How many elements are left?',n%d,'elements','Subtract all used elements.','The result must be below '+d+'.'),
      choice(i,'Why round the test count down?','An incomplete set cannot run.','Every set may be partial.','Remainders always vanish.','A completed test needs the whole set.','Check the rule for a test.'));
  },
  i=>{
    const n=51+i,d=4+i%9,boxes=Math.ceil(n/d);
    return task('A carrier must transport all '+n+' probes in canisters holding up to '+d+' probes each. An incomplete final load is allowed.',
      number('Minimum canisters?',boxes,'canisters','Take the ceiling of the quotient.','Count a last canister only if needed.'),
      number('How many unused positions in that plan?',boxes*d-n,'positions','Subtract probes from total capacity.','Count all slots first.'),
      choice(i,'What proves this is the minimum?','One fewer canister lacks capacity.','All canisters are identical.','Using more canisters is allowed.','A working plan and a failed smaller plan establish minimality.','Try one fewer.'));
  });

 lesson('33','The double pulse','Separate factors from multiples using two repeating cycles.',
  ['Both instruments pulse together at launch.','One repeats on its own schedule.','Watch the second row of pulses.','When do their marks coincide again?'],
  ['One flashes every four seconds, one every six. When do they first coincide after launch?','Twelve seconds','Two seconds','Ten seconds','Twelve is their smallest shared positive multiple.','List the two sequences.'],
  ['Which test identifies a shared pulse?','Both periods divide the elapsed time.','The periods add to that time.','Both periods are larger than that time.','Each cycle must have completed whole turns.','Check for two zero remainders.'],
  control('period','First period',2,3,4),control('other','Second period',4,5,6),
  [[0,0],[1,0],[1,1],[2,2]],
  'Marks represent exact pulses at integer seconds, starting together at zero. The display covers the next twenty-four seconds.',
  'Find a pair whose first reunion is earlier than the product of its periods.',
  (a,b,p)=>{
    const x=a+2,y=b+4,f=t=>65+t*21;
    const pulse=(d,Y,c)=>line(f(0),Y,f(24),Y,D)+repeat(25,i=>i%d?dot(f(i),Y,2,B):c===P?dot(f(i),Y,10,c):gem(f(i),Y,10,c));
    return instrument('Periods  ·  '+x+' s and '+y+' s',pulse(x,118,P)+pulse(y,206,G)+
      repeat(7,i=>text(f(4*i),265,i*4,B,23))+line(f(24*p),85,f(24*p),224,W),
      'Next match  ·  '+meet(x,y)+' s',[['First pulses (s)',seq(Math.floor(24/x),j=>(j+1)*x).join(', ')],['Second pulses (s)',seq(Math.floor(24/y),j=>(j+1)*y).join(', ')],['First match',meet(x,y)+' s']]);
  },
  [number('With periods of three and five seconds, when is the first match after launch?',15,'s','Fifteen is the first positive multiple of both.','Check multiples of five.'),
   choice(2,'Why is the product too late for periods of two and four?', 'Four already completes both cycles.','Two completes both cycles.','The clocks can never meet.','Two divides four.','Check four seconds first.')],
  i=>{
    const a=2+i%10,b=3+Math.floor(i/10)%10;
    return task('Two scanners start together. Their periods are '+a+' and '+b+' minutes.',
      number('When do they next start together?',meet(a,b),'min','Find the least common positive multiple.','List multiples of the larger period.'),
      choice(i,'What must the reunion time satisfy?','A whole number of both cycles fits.','It must be a common factor smaller than both periods.','It must be their sum.','Synchronizing requires full cycles for each scanner.','Think multiples rather than factors.'));
  },
  i=>{
    const step=2+i%10,a=step*(3+Math.floor(i/10)%10),b=a+step,k=factor(a,b);
    return task('When pulses coincide, both periods divide the elapsed time. For identical kits, the kit count must divide both color totals evenly. Pack all '+a+' yellow and '+b+' blue sensors into as many kits as possible. Give every kit an equal share of each color.',
      number('How many kits?',k,'kits','The greatest common divisor is '+k+'. It gives '+a+' ÷ '+k+' = '+a/k+' yellow and '+b+' ÷ '+k+' = '+b/k+' blue sensors per kit.','List the factors of each color total. Which factors appear on both lists?'),
      number('How many sensors per kit?',(a+b)/k,'sensors','Each kit holds '+a/k+' yellow and '+b/k+' blue sensors, for a total of '+(a+b)/k+'.','Find the share of each color in one kit.'),
      choice(i,'What proves no larger divisor works?','It must divide the positive difference between stocks.','It must exceed both totals.','It need only divide the larger stock.','Any common divisor also divides '+b+' − '+a+' = '+(b-a)+'. No larger number divides this positive difference.','What else must be divisible by every common factor?'));
  });

 lesson('34','Last crate policy','Choose equal packs under a clear rule for the excess.',
  ['Survey teams need sealed equipment crates.','Every sealed crate has equal capacity.','Loose pieces stay in the depot.','What if every piece must travel?'],
  ['Nineteen probes fit into crates of five. How many full crates leave if loose pieces stay?', 'Three','Four','Five','Three full crates take fifteen probes.','Try filling the last crate.'],
  ['What changes when all probes must leave?', 'A partial crate may be necessary.','Crate capacity changes automatically.','A loose probe vanishes.','The shipping policy decides how to interpret a remainder.','Compare carrying all with carrying full crates.'],
  control('size','Crate capacity',4,5,6),control('policy','Dispatch','Full only','Ship all','Equal full, no excess'),
  [[0,0],[1,0],[1,1],[2,2]],
  'The depot holds eighteen probes. Full only leaves loose pieces. Ship all allows one partial crate. Equal full with no excess can be impossible.',
  'Compare the three policies and find a capacity that empties the depot with full crates.',
  (a,b,p)=>{
    const s=a+4,n=Math.floor(18/s),r=18%s,ok=b!==2||r===0,count=b===1?Math.ceil(18/s):n;
    const status=!ok?'Blocked':b===1?'Send':b===2?'Exact':'Hold';
    return instrument('18 probes  ·  Capacity '+s,packing(18,s,p).replace('Outside',status),ok?count+' crates  ·  '+(b===1?0:r)+' held':'Full packing impossible',
      [['Dispatch rule',['Full only','Ship all','Full and exact'][b]],['Full crates possible',n],['Remainder',r],['Dispatch crates',ok?count:'Blocked'],['Stock held',ok?(b===1?0:r):18]]);
  },
  [number('At capacity five, how many probes wait if only full crates go?',3,'probes','Fifteen leave and three remain.','Use the remainder.'),
   choice(0,'Which capacity sends all eighteen in identical full crates?','Six','Five','Four','Six divides eighteen.','Look for a zero remainder.')],
  i=>{
    const n=28+i,s=4+i%6,ship=i%2===1,full=Math.floor(n/s),extra=n%s;
    const partial=ship&&extra>0;
    const last=partial?'One more carries the remaining '+extra+(extra===1?' tag.':' tags.'):
      extra?'Only full crates leave.':'All tags fit exactly.';
    return task('Pack '+n+' survey tags in crates of '+s+'. '+(ship?'All must travel. One partial crate is allowed.':'Only full crates travel. Leave loose tags behind.')+' Send as many tags as possible, using the fewest crates.',
      number('How many crates depart?',full+Number(partial),'crates','You can fill '+full+' crates. '+last,'A partial crate counts only if sent.'),
      number('How many tags remain in storage?',ship?0:extra,'tags',ship?'Every tag travels.':'The number left is '+n+' − '+full+' × '+s+' = '+extra+'.','Check whether every tag travels.'),
      choice(i,'When does sending only full crates give the same packing as shipping all tags with one partial crate allowed?', 'When capacity divides the stock','Whenever the stock exceeds one crate','Whenever capacity is even','No partial crate is needed if no tags are left over.','Compare what each rule does with loose tags.'));
  },
  i=>{
    const n=48+i,d=3+i%5,e=d+1,r=n%d,s=n%e,best=r<=s?d:e;
    return task('Choose one crate size, '+d+' or '+e+', for '+n+' devices. Send only full crates. Minimize devices left, then prefer smaller crates if tied.',
      number('Which capacity wins?',best,'devices per crate','Compare '+r+' left with '+s+' left. Break a tie by choosing the smaller size.','Compute both remainders first.'),
      number('How many full crates depart?',Math.floor(n/best),'crates','Divide by the chosen capacity and keep the whole part.','Check the leftover count.'),
      choice(i,'Would minimizing crate count alone always follow this policy?','No, unused stock takes priority.','Yes, a larger crate always leaves less.','Yes, fewer crates always carry more.','Changing the objective can change the answer.','Check the priority order.'));
  });

 // Rational quantities
 const decimal=n=>(n/100).toFixed(2);
 const magnitude=n=>n===0?'At zero':n<0?'Left of zero':'Right of zero';
 lesson('41','One lens, many sectors','Keep a fraction fixed while refining equal sections of the same whole.',
  ['Start with one strip of glass.','Divide every section into smaller pieces.','Watch the edge of the coating.','Did the coated length change?'],
  ['Half a strip is coated. Split each half into three equal sections. How many sixths are coated?','Three','One','Six','Three small sections replace one larger half.','Track the same boundary.'],
  ['Why must the strips have equal length for a direct coverage comparison?','The whole sets the size of each fraction.','All denominators must be identical.','A larger denominator always means more coating.','A fraction describes a share of its own whole.','Compare halves of short and long strips.'],
  control('covered','Coated thirds',1,2,3),control('refine','Parts per third',1,2,3,4),
  [[0,0],[0,1],[1,1],[1,2]],
  'Strips share the same length. Equal subdivision multiplies the number of parts and the number covered by the same factor.',
  'Change subdivision alone and watch where the two colored portions end.',
  (a,b,p)=>{
    const n=a+1,k=b+1;
    return instrument('Coating on identical strips',rail(123,n+'/3',n,3,P,p)+rail(232,n*k+'/'+3*k,n*k,3*k,G,p)+
      line(150+150*n,154,150+150*n,201,W),n+'/3 = '+n*k+'/'+3*k,[['Initial coverage',n+'/3'],['After split',n*k+'/'+3*k],['Uncoated sections',(3-n)*k]]);
  },
  [number('Two thirds are coated. Split each third into four. How many twelfths are coated?',8,'sections','Four sections replace each coated third.','Count the colored pieces.'),
   choice(2,'What preserves the fraction?','Multiply both counts by four.','Multiply the denominator alone.','Add four to both counts.','Every part is split the same way.','Track one original part.')],
  i=>{
    const d=3+i%10,n=1+Math.floor(i/10)%(d-1),k=2+Math.floor(i/10)%10;
    return task('A filter has '+n+' of '+d+' equal panels coated. Divide each panel into '+k+' equal cells.',
      number('How many cells are coated?',n*k,'cells','Each coated panel contributes '+k+' cells.','Multiply the count of coated panels.'),
      number('How many cells in the whole filter?',d*k,'cells','Every panel is divided.','Include the clear panels.'),
      choice(i,'Does the coated share change?','No, both counts scale equally.','Yes, there are more cells.','Yes, each cell is smaller.','The physical boundary stays fixed.','Compare lengths on the same whole.'));
  },
  i=>{
    const d=3+i%10,n=1+i%(d-1),k=2+Math.floor(i/10)%10,L=d*k;
    return task('Strip A is '+L+' mm long with '+n+'/'+d+' coated. B uses an equivalent fraction, '+2*n+'/'+2*d+', on a strip of '+2*L+' mm.',
      number('How much longer is the coating on B?',n*k,'mm','B has twice the whole, so the extra equals the coating on A.','Find each coated length separately.'),
      choice(i,'Which claim survives?','Equal fractions can cover different lengths.','Equivalent fractions force equal lengths.','The second fraction is larger.','The fraction matches but the whole changes.','Compare the strips before partitioning.'));
  });

 lesson('42','Zoom the scale','Align decimal places and locate close values on one number line.',
  ['Mira compares two calibration marks.','One number has more digits.','Zoom in around the nearest tenth.','Which point lies farther right?'],
  ['Which is greater on the same scale, 0.6 or 0.58?','0.6','0.58','They coincide.','Six tenths is sixty hundredths.','Write both in hundredths.'],
  ['What happens if you append a zero to 0.6?','The point stays fixed.','The point moves ten times farther.','The point moves ten times closer to zero.','The new hundredths digit adds nothing.','Locate six tenths.'],
  control('mark','Second mark','0.47','0.49','0.50','0.52'),control('lens','Scale','Whole','Tenths around half','Hundredths close-up'),
  [[0,0],[0,1],[1,2],[3,2]],
  'A always sits at 0.5. The window changes while positions in hundredths stay fixed. At equality the two symbols share one location.',
  'Try 0.49 and 0.52 against 0.5. Change the window to check your judgment.',
  (a,b,p)=>{
    const n=[47,49,50,52][a],span=[50,10,5][b];
    return instrument('A  0.5   /   B  '+decimal(n),axis(50-span,50+span,50,n,p,decimal),
      Math.abs(50-n)+' hundredths apart',[['A in hundredths',50],['B in hundredths',n],['Larger',n===50?'Equal':n<50?'A':'B'],['Window width',decimal(2*span)]]);
  },
  [number('Express 0.5 in hundredths.',50,'hundredths','Five tenths equals fifty hundredths.','There are ten hundredths per tenth.'),
   choice(2,'Which falls strictly between 0.49 and 0.52?','0.5','0.48','0.53','Fifty sits between forty-nine and fifty-two.','Align both decimal places.')],
  i=>{
    const n=2+i%8,b=10*n+(Math.floor(i/8)%2?-1:1)*(1+Math.floor(i/16)%9);
    return task('Compare distances A = 0.'+n+' m and B = '+decimal(b)+' m from the same origin.',
      number('How far apart in hundredths of a metre?',Math.abs(10*n-b),'hundredths of a metre','Express A as '+10*n+' hundredths first.','Pad the shorter decimal on the right.'),
      choice(i,'Which mark lies farther right?',10*n>b?'A, after aligning places':'B, after aligning places',10*n>b?'B, since more digits always means greater':'A, since fewer digits always means greater','Both coincide','Compare corresponding digits, starting on the left.','Look at tenths before hundredths.'));
  },
  i=>{
    const a=100+i,b=a+2+(i%8);
    return task('On a scale in metres the endpoints are '+decimal(a)+' and '+decimal(b)+'. Use a grid with one mark per thousandth of a metre.',
      number('Where is the midpoint in thousandths of a metre?',5*(a+b),'thousandths of a metre','Change both endpoints to thousandths and average.','Add one trailing zero to each.'),
      number('How many grid marks fall strictly between them?',10*(b-a)-1,'marks','Subtract one from the number of gaps.','Exclude both endpoints.'),
      choice(i,'Would a finer grid move the endpoints?','No, only the subdivisions change.','Yes, the endpoints double.','Yes, both endpoints round down.','A scale refinement preserves existing locations.','Imagine adding a tick between each pair.'));
  });

 lesson('43','Below the reference','Distinguish position, distance from zero and signed movement.',
  ['The station calls this level zero.','One probe moves below the station.','Another crosses the reference level.','Which probe is farther from zero?'],
  ['Which elevation is higher, −6 or −2 metres?','−2 metres','−6 metres','They are level.','Greater signed values lie farther right.','Start below zero and travel upward.'],
  ['How do you measure distance from zero?','Use the absolute value.','Keep a negative distance below zero.','Only count positive readings.','Distance counts steps without direction.','Reverse the line without stretching it.'],
  control('origin','Probe A (m)',-4,-2,0,3),control('move','Shift to B (m)',-2,2,4,5),
  [[0,0],[0,1],[1,2],[3,0]],
  'The horizontal line encodes elevation relative to one reference. Right is higher. The signed shift can be negative while distance traveled is nonnegative.',
  'Move from one side of zero to the other. Compare the elevations and their distances from zero.',
  (a,b,p)=>{
    const x=[-4,-2,0,3][a],d=[-2,2,4,5][b],y=x+d;
    return instrument('Elevation in metres',axis(-8,8,x,y,p,signed,16)+text(320,211,'0',W,21),
      'Shift '+signed(d)+' m   ·   Distance '+Math.abs(d)+' m',[['A',signed(x)+' m'],['B',signed(y)+' m'],['B from zero',Math.abs(y)+' m'],['B position',magnitude(y)]]);
  },
  [number('Starting at −4 m, move up two metres. Where are you?',-2,'m','Moving up increases the reading.','Two steps right from negative four.'),
   choice(1,'Compare elevations −2 and +2.','Equal distances from zero','Equal elevations','The negative one is higher.','Opposite numbers are equally far from zero.','Fold the line at zero.')],
  i=>{
    const x=2+i%10,d=1+Math.floor(i/10)%10;
    return task('A rover starts at elevation −'+x+' m. Its path climbs '+d+' m without descending.',
      number('What is its new elevation?',d-x,'m','The upward displacement is positive.','Add the climb to the signed start.'),
      number('How far is that above or below the reference, ignoring direction?',Math.abs(d-x),'m','Take the magnitude of the ending coordinate.','Distance cannot be negative.'),
      choice(i,'Where is the final point on the elevation line?',magnitude(d-x),magnitude(x-d||-1),d===x?'Right of zero':'At zero','Compare the climb with the original depth.','Did the rover reach zero?'));
  },
  i=>{
    const x=5+i,y=1+i%5,z=x-y;
    return task('A probe starts at −'+x+' m, rises to +'+y+' m, then descends to −'+z+' m.',
      number('What is the net shift?',x-z,'m','Subtract the starting coordinate from the ending one.','Use endpoints only.'),
      number('What total vertical distance did it travel?',x+2*y+z,'m','Add the lengths of both legs.','Visit the peak in your calculation.'),
      choice(i,'Why are the two answers different?','Reversing direction cancels some displacement.','Distance below zero is negative.','The peak affects only the net shift.','Separate the signed changes from their lengths.','Imagine tracing the same segment twice.'));
  });

 lesson('44','The coldest mark','Order signed fractions and decimal readings by using a common scale.',
  ['Two probes report below zero.','One reports a fraction of a degree.','The other reports hundredths of a degree.','Which reading belongs farther left?'],
  ['Which reading is lower, −3/4 or −0.72 degrees?', '−3/4','−0.72','The readings match.','Negative seventy-five hundredths lies left of negative seventy-two.','Rewrite quarters in hundredths.'],
  ['How does negating two unequal positive readings affect their order?','It reverses the order.','It preserves the order.','It makes them equal.','Reflection across zero reverses left and right.','Imagine a mirror at zero.'],
  control('fraction','Magnitude A','1/2','3/5','3/4'),control('side','B and side','+0.59, both positive','−0.59, both negative','−0.61, both negative'),
  [[0,0],[1,0],[1,1],[1,2]],
  'Both readings use one zero and one unit. Project equal fractions to the same tick before comparing signs.',
  'Reflect the pair and vary B by two hundredths. Which change reverses the order?',
  (a,b,p)=>{
    const f=b?-1:1,x=f*[50,60,75][a],y=f*(b===2?61:59),fmt=n=>signed(n/100);
    return instrument('A  '+(f<0?'−':'')+['1/2','3/5','3/4'][a]+'     B  '+fmt(y),axis(f<0?-85:40,f<0?-40:85,x,y,p,fmt,9),
      (x<y?'A':'B')+' is lower',[['A in hundredths',x],['B in hundredths',y],['Gap in hundredths',Math.abs(x-y)]]);
  },
  [number('Write −3/5 in signed hundredths.',-60,'hundredths','One fifth is twenty hundredths.','Keep the sign.'),
   choice(1,'Order −0.61, −3/5 and −0.59 from lowest.', '−0.61, −3/5, −0.59','−0.59, −3/5, −0.61','−3/5, −0.61, −0.59','The signed numerators rise from −61 through −60 to −59.','Use hundredths throughout.')],
  i=>{
    const n=3+i%15,a=5*n,b=a+(i%2?-1:1)*(1+Math.floor(i/15)%7);
    return task('Probe A reads −'+n+'/20 °C. B reads −'+decimal(b)+' °C. C reads zero.',
      number('Express A in signed hundredths of a degree.',-a,'hundredths','Multiply numerator and denominator by five and keep the sign.','Twenty equal parts make one whole.'),
      choice(i,'Order the probes from lowest to highest.',a>b?'A, B, C':'B, A, C',a>b?'B, A, C':'A, B, C','C, B, A','Of the two negative readings, the larger magnitude is lower.','Mark zero first.'),
      number('How far apart are A and B?',Math.abs(a-b),'hundredths','Use the absolute difference.','Compare the two signed hundredths.'));
  },
  i=>{
    const n=3+i%15,d=1+Math.floor(i/15)%8,a=5*n,b=a+d;
    return task('A probe at −'+n+'/20 m rises '+decimal(d)+' m. A second probe stays at −'+decimal(b)+' m. A technician compares the two absolute values instead of signed elevations.',
      number('What is the new first elevation in signed hundredths?',d-a,'hundredths of a metre','Add the upward movement to the signed level.','Each twentieth is five hundredths.'),
      number('How far apart are they now?',2*d,'hundredths of a metre','Subtract the lower elevation from the higher one.','An ascent increases their separation here.'),
      choice(i,'Which conclusion is valid?','The second probe is lower and farther from zero.','The second probe is higher because its magnitude is greater.','The probes now coincide.','Both remain negative. Magnitude runs opposite to signed order here.','Draw both on the same line.'));
  });

 // Rates
 function speedDial(rate,p,label){
   const pos=(r,angle)=>[320+r*Math.cos(angle),239-r*Math.sin(angle)];
   const angle=v=>Math.PI*(1-v/16);
   const tick=i=>line(...pos(109,angle(i)),...pos(i%4?119:130,angle(i)),i%4?B:W,3);
   return '<path d="M189 239 A131 131 0 0 1 451 239" stroke="#153654" stroke-width="38" fill="none"/>'+
     repeat(17,tick)+repeat(5,i=>{const [x,y]=pos(156,angle(i*4));return text(x,y+8,i*4,B,22)})+
     line(320,239,...pos(111,angle(rate*p)),G,7)+dot(320,239,11,W)+text(320,281,label,P);
 }
 lesson('51','Clock the relay','Compare output per unit time with total output.',
  ['A relay moves records between stations.','Watch the clock alongside the counter.','Stretch the time for the same total.','How fast does the relay work?'],
  ['A relay sends twenty records in four seconds. Its average rate is…','Five records per second','Eighty records per second','Four seconds per record','Spread twenty equally across four seconds.','Look for output per second.'],
  ['Why compare equal time windows?','Different durations can hide different rates.','Longer trials are always faster.','A second is a record.','Normalizing time isolates the pace.','Consider a slower relay working twice as long.'],
  control('packets','Records',12,24,30),control('seconds','Seconds',2,3,4,6),
  [[0,0],[1,0],[1,1],[1,3]],
  'The dial shows the mean records per second. A mean rate alone cannot reveal pauses or bursts.',
  'Keep the output fixed and double the time. Now find two combinations with the same rate.',
  (a,b,p)=>{
    const n=[12,24,30][a],t=[2,3,4,6][b],r=n/t;
    return instrument(n+' records in '+t+' s',speedDial(r,p,'records / s'),nice(r)+' records per second',
      [['Records',n],['Duration',t+' s'],['Average',nice(r)+' records/s']]);
  },
  [number('Twenty-four in six seconds gives which average rate?',4,'records/s','Divide twenty-four by six.','How many in one second?'),
   choice(1,'Does this prove four arrived in every second?','No, the spacing could vary.','Yes, every average is constant.','Yes, because four is whole.','A burst and a pause may share the same mean.','Think about timestamps.')],
  i=>{
    const r=3+i%10,t=3+Math.floor(i/10)%10;
    return task('A detector records '+r*t+' pulses over '+t+' seconds.',
      number('What is its mean rate?',r,'pulses/s','Divide pulses by seconds.','Use the unit to choose the numerator.'),
      number('If the rate is steady, how many pulses in seven seconds?',7*r,'pulses','Multiply the unit rate by seven.','Assume equal counts per second.'),
      choice(i,'What evidence would test whether output was steady?','Counts for each second','The same total printed twice','A single final timestamp','The shorter intervals expose changes.','Look for information within the run.'));
  },
  i=>{
    const a=4+i%10,b=a+3,t=2+Math.floor(i/10)%10;
    return task('A scanner averages '+a+' images per second for '+t+' seconds, then '+b+' images per second for twice as long. There is no gap.',
      number('Total images?',t*(a+2*b),'images','Sum rate times duration for each leg.','The second leg lasts twice as long.'),
      number('Mean rate across the run?',a+2,'images/s','Divide all images by '+3*t+' seconds.','Weight by elapsed time.'),
      choice(i,'Why not average the two rates equally?','The second rate lasts longer.','Rates cannot be averaged.','The faster rate counts less.','The two time weights are one third and two thirds.','Which rate covers more seconds?'));
  });

 lesson('52','The moving base','Use the original quantity as the denominator for a percent change.',
  ['Compare the archive before and after.','Add the same batch twice.','Watch the starting stock each time.','Does the percentage stay the same?'],
  ['A count rises from forty to fifty. What is the increase relative to the original?','Twenty-five percent','Twenty percent','Ten percent','The gain of ten is one quarter of forty.','Use the original forty.'],
  ['Which denominator measures the reverse change?','The new starting count of fifty','The difference of ten','Always one hundred','The final count becomes the start on reversal.','Which quantity exists just before the reverse move?'],
  control('base','Starting stock',40,50,100),control('delta','Change',10,20,-10,-20),
  [[0,0],[1,0],[2,0],[2,2]],
  'Percent change is one hundred times the signed change divided by the positive starting stock. Both bars use the same scale.',
  'Apply a ten-unit change to different bases. Reverse direction and compare signs.',
  (a,b,p)=>{
    const n=[40,50,100][a],d=[10,20,-10,-20][b];
    return instrument('Stock change '+(d>0?'+':'')+signed(d),band(123,'Start',n,120,P,p)+band(229,'End',n+d,120,G,p),
      signed(100*d/n)+'% change',[['Before',n],['After',n+d],['Change',d],['Percentage',signed(100*d/n)+'%']]);
  },
  [number('A batch grows from fifty to seventy. What percent increase?',40,'%','Twenty over fifty is two fifths.','Start from the initial fifty.'),
   choice(2,'Which is a larger percentage gain?', 'Ten on a base of forty','Ten on a base of fifty','Both gains are equal percentages.','The same ten takes a larger share of forty.','Compare the bases.')],
  i=>{
    const unit=3+i,rate=(1+i%6)*5*(i%2?1:-1),old=20*unit,latest=old+rate*unit/5;
    return task('A sensor log changes from '+old+' to '+latest+' observations.',
      number('Give the percent change, negative for a drop.',rate,'%','Divide the difference by '+old+' and multiply by one hundred.','Subtract original from final.'),
      choice(i,'Which count is the reference for the return trip?','The later count of '+latest,'The original count of '+old,'The magnitude of the change','The return starts at the second count.','Read the trip backward.'));
  },
  i=>{
    const n=(i+1)*100,r=[10,20,30,40,50][i%5];
    return task('An archive of '+n+' records grows by '+r+' percent. Then '+r+' percent of that larger archive is removed.',
      number('Final number of records?',n-(i+1)*(r/10)**2,'records','Multiply by the growth factor, then by the shrink factor.','Compute removal from the enlarged archive.'),
      number('Overall percent change, signed?',-((r/10)**2),'%','The opposite linear changes cancel, leaving the negative product term.','Compare the final stock with the original.'),
      choice(i,'Why is the return incomplete?','Removal uses a larger base.','Both changes use the same base.','A decrease always undoes an increase.','Equal percentages can represent different amounts.','Track the reference stock.'));
  });

 lesson('53','Scale the array','Test proportionality against a model with a fixed setup cost.',
  ['Each detector needs its own cable.','Double the number of detectors.','Now add a fixed connecting cable.','Will every total still double?'],
  ['Each detector needs three metres plus one shared five-metre lead per array. What does doubling detectors do?','Less than double the total cable','Exactly double the total','More than double the total','The shared lead stays fixed.','Count the leads before and after.'],
  ['What marks direct proportionality?','A constant output per input for every positive input','A constant difference between consecutive outputs alone','A straight line with any intercept','Direct proportion has a fixed multiplier and zero intercept.','Check whether the ratio stays fixed.'],
  control('units','Detectors',1,2,4,6),control('fixed','Shared lead (m)',0,3,6),
  [[0,0],[1,0],[1,1],[2,1]],
  'The model counts three metres per detector and one shared lead for the entire active array. Blocks all represent three metres.',
  'Double the detector count with and without a shared lead.',
  (a,b,p)=>{
    const n=[1,2,4,6][a],length=3*(n+b);
    return instrument('One block  ·  3 m',repeat(n,j=>box(62+85*j,101,63,44,K,P)+gem(93+85*j,123,15,P))+
      repeat(n+b,j=>box(65+62*j,213,54,34,j<n?P:G,K,4))+line(65,266,65+62*(n+b)*p,266,W)+
      text(320,187,'Shared lead  '+3*b+' m',G),length+' m   /   '+n+' detectors',
      [['Detector cables',3*n+' m'],['Shared lead',3*b+' m'],['Total',length+' m'],['Per detector',nice(length/n)+' m']]);
  },
  [number('Four detectors plus a shared three-metre lead need how much?',15,'m','Four threes and one three make fifteen.','Count the shared lead once.'),
   choice(1,'When is the total proportional to the detectors here?','With no shared lead','Only with the longest shared lead','For every shared lead','Without a fixed addition the ratio stays three.','Try two and four detectors.')],
  i=>{
    const u=2+i%10,n=3+Math.floor(i/10)%10,f=1+i%5;
    return task('A station spends '+u+' units of energy per image and '+f+' units once per scan. One scan contains '+n+' images.',
      number('How much energy for one scan with twice as many images?',2*n*u+f,'units','Double the variable part and add the fixed amount once.','Keep one scan.'),
      choice(i,'Is total energy proportional to image count?','No, the fixed amount changes the ratio.','Yes, each additional image costs the same.','Yes, doubling doubles the fixed amount.','A constant increment alone does not prove a constant ratio.','Compare total energy per image.'));
  },
  i=>{
    const x=2+i%10,k=2+Math.floor(i/10)%10,f=i%8;
    return task('Model the cable length as a fixed allowance plus a constant length per sensor. '+x+' sensors need '+(x*k+f)+' m. '+(x+3)+' sensors need '+((x+3)*k+f)+' m.',
      number('Additional length per sensor?',k,'m','Divide the extra distance by the three added sensors.','Subtract the readings.'),
      number('Fixed allowance?',f,'m','Subtract the sensor contribution from either total.','Rebuild one reading.'),
      choice(i,'Is this model directly proportional?',f?'No, a fixed amount remains.':'Yes, the fixed part is zero.',f?'Yes, equal increments prove it.':'No, any cable has a nonzero fixed length.','The stated model has too few observations to decide.','Under the stated linear model two distinct inputs determine both terms.','Look at the recovered allowance.'));
  });

 lesson('54','Two relay bids','Compare records per second, then account for a delay before launch.',
  ['Two relays bid for the survey.','Their test windows have different lengths.','Give both the same mission clock.','Can a startup delay change the choice?'],
  ['A sends thirty records in five seconds. B sends twenty-one in three. Which has the higher steady rate?','B','A','They tie.','Compare six and seven per second.','Normalize the test durations.'],
  ['Why might the faster relay deliver fewer records?','It can lose productive time at startup.','Its rate always applies before launch.','Longer setup creates extra time.','The clock includes setup.','Separate productive time from elapsed time.'],
  control('window','Mission (s)',6,12,18),control('delay','B setup (s)',0,1,2,3),
  [[0,0],[0,1],[1,2],[2,2]],
  'A sends 30 records in 5 active seconds. B sends 21 in 3. After setup both send at constant rates. The bars show output within one shared window.',
  'Find a window where setup costs B the lead. Extend the window without changing setup.',
  (a,b,p)=>{
    const t=6*(a+1),x=6*t,y=7*(t-b);
    return instrument(t+' s   /   B waits '+b+' s',band(124,'A',x,126,P,p)+band(230,'B',y,126,G,p),
      'A  '+x+'     B  '+y,[['A rate','6 records/s'],['B rate','7 records/s'],['A records',x],['B records',y],['Lead',x===y?'Tie':x>y?'A':'B']]);
  },
  [number('How many records does B send in twelve seconds with two seconds of setup?',70,'records','Ten productive seconds at seven per second.','Remove setup time.'),
   choice(2,'Which sends more in that window?','A sends two more.','B sends two more.','They tie.','A sends seventy-two. B sends seventy.','A has twelve full seconds.')],
  i=>{
    const x=4+i%10,y=x+1,t=6+Math.floor(i/10)%10,lag=1+i%3,d=y*(t-lag)-x*t;
    return task('A sends '+x*5+' maps in five active seconds, B sends '+y*3+' in three. Both rates are constant. Within '+t+' seconds only B needs setup, lasting '+lag+' seconds.',
      number('B’s active rate?',y,'maps/s','Divide B’s count by three.','Use the active window.'),
      number('How many more maps does B send than A? Use a negative value if fewer.',d,'maps','Subtract '+x*t+' from '+y*(t-lag)+'.','Count B’s productive seconds.'),
      choice(i,'Why can the raw test totals mislead?','The tests ran for different durations.','Map counts cannot be compared.','Setup increases transmission speed.','Both options need the same elapsed window.','Look at the denominators.'));
  },
  i=>{
    const x=3+i%10,lag=2+Math.floor(i/10)%10,t=(x+1)*lag;
    return task('A sends '+x*4+' frames every four seconds. B sends '+(x+1)*3+' every three seconds after '+lag+' seconds of setup. Model steady rates. Compare at whole seconds.',
      number('At what positive elapsed second do the totals tie?',t,'s','B gains one frame each second after giving up '+(x+1)*lag+' potential frames.','Set the totals equal.'),
      number('When does B first lead?',t+1,'s','The next whole second supplies one more frame than A.','A tie is insufficient.'),
      choice(i,'Which change invalidates that forecast?','B pauses intermittently.','The clock labels include seconds.','A still operates from the start.','The calculation assumes uninterrupted sending.','Check the steady-rate assumption.'));
  });

 // Numerical judgment
 lesson('61','Calibrate the scanner','Separate resolution, repeatability and agreement with a reference.',
  ['The reference rod holds its length.','Three scans measure it again.','Look for spread between the readings.','Can close readings all miss the target?'],
  ['A reference is 50 mm. A scanner repeatedly reports 52 mm. How would you describe it?','Repeatable with an offset','Perfect agreement with the reference','Wildly scattered','All readings agree with each other while missing the reference.','Compare two kinds of agreement.'],
  ['What does a smaller display step establish?','Finer resolution','Perfect calibration','Zero variability','A display can resolve smaller differences even if biased.','Separate a digit from a reference check.'],
  control('scatter','Repeat spread','Tight','Wide','Identical'),control('offset','Offset (mm)',0,2,-1),
  [[0,0],[1,0],[0,1],[2,1]],
  'The fixed reference is 50 mm. All simulated scans have a one millimetre display step. Range describes these three repeats only. An offset shifts them together.',
  'Hold the offset fixed and change spread. Now compare tight repeats with and without an offset.',
  (a,b,p)=>{
    const r=[1,3,0][a],off=[0,2,-1][b],values=[50+off-r,50+off,50+off+r];
    return instrument('Reference  ·  50 mm',line(320,79,320,243,G,4)+repeat(3,j=>{
      const x=320+42*(values[j]-50),y=107+53*j;
      return line(68,y,572,y,D)+dot(x,y,13,j/3<=p?P:B);
    })+repeat(7,j=>text(68+j*84,280,44+j*2,B,22)),'Range '+2*r+' mm    ·    Offset '+signed(off)+' mm',
      [['Repeats',values.join(', ')+' mm'],['Mean',50+off+' mm'],['Range',2*r+' mm'],['Display step','1 mm']]);
  },
  [number('The simulated scanner reads 49, 52 and 55 mm. What is the range?',6,'mm','Subtract the lowest reading from the highest.','The reference is separate.'),
   choice(1,'If every value moves up two, what stays fixed?','The range','The mean','Distance from the reference','The same offset cancels in a difference.','Compare the extremes before and after.')],
  i=>{
    const ref=23+i,off=(i%2?1:-1)*(2+i%11),m=ref+off;
    return task('A certified length is '+ref+' mm. Scanner A gives '+m+', '+m+', '+m+' mm. B gives '+(ref-1)+', '+ref+', '+(ref+1)+' mm under identical conditions.',
      number('What signed correction brings A to the reference?',-off,'mm','Use reference minus reported length.','Which direction must A move?'),
      choice(i,'Which comparison is supported here?','A repeats more tightly. B’s mean agrees with the reference.','A’s mean agrees better.','B has zero spread.','Compare each range and then each mean.','Separate spread from bias.'));
  },
  i=>{
    const ref=50+i,d=i%5+1;
    return task('A gauge with a 0.1 mm display step reads '+(ref+d)+'.0 mm and '+(ref+d)+'.2 mm on a '+ref+'.0 mm reference. A technician proposes removing a single additive offset.',
      number('Mean minus reference?',d+.1,'mm','The mean is halfway between the two readings.','Keep the tenths place.'),
      number('What range remains after the same correction is applied to both?',.2,'mm','A common shift leaves the difference unchanged.','Subtract the corrected extremes.'),
      choice(i,'What evidence would test this correction across the scale?','Repeat with several known lengths.','Add a decimal to the displayed values.','Record the same pair again on paper.','One reference cannot test errors that vary with length.','Ask whether one point checks a slope.'));
  });

 lesson('62','Fence the true value','Recover the interval of inputs compatible with a rounded display.',
  ['A detector hides its last digit.','Place a fence between neighboring readings.','Try both edges of that interval.','Which edge belongs to this display?'],
  ['A nonnegative length rounds to 24 mm to the nearest whole millimetre, ties up. Could 24.5 be its input?','No, it rounds to 25.','Yes, both edges count.','Only when the input is exact.','The upper halfway value rounds to the next display.','Apply the tie rule.'],
  ['Which side includes the halfway point under this rule?','The lower boundary','The upper boundary','Neither boundary','Halfway between the previous display and this one rounds up to this one.','Try the midpoint below the display.'],
  control('step','Display step (mm)',1,2,10),control('probe','Test value','Below left','Left edge','Middle','Right edge'),
  [[0,0],[0,1],[1,2],[1,3]],
  'The display rounds nonnegative lengths to the nearest step, with ties going up. The band describes rounding alone. Calibration error would need separate treatment.',
  'Test exact midpoints on both sides of thirty. Increase the display step and compare the width.',
  (a,b,p)=>{
    const d=[1,2,10][a],x=30-d/2,y=30+d/2,v=[x-d/4,x,30,y][b],at=320+(v-30)*332/d;
    return instrument('Display 30 mm   ·   Step '+d+' mm',
      line(42,178,598,178,B)+line(154,178,486,178,P,11)+dot(154,178,13,P)+dot(486,178,13,K,P)+
      text(154,235,x,P)+text(486,235,y,P)+gem(320+(at-320)*p,126,13,G)+text(320,92,'Test '+v,G)+
      text(154,272,'Included',W,21)+text(486,272,'Excluded',W,21),
      'Rounds to '+nearest(v,d)+' mm',[['Lower included',x+' mm'],['Upper excluded',y+' mm'],['Test value',v+' mm'],['Display for test',nearest(v,d)+' mm']]);
  },
  [number('A length displays thirty in steps of two. What lower boundary is included?',29,'mm','Half a step below thirty is twenty-nine.','Use half of two.'),
   choice(2,'Which value rounds to thirty in steps of ten with ties up?','25','35','24','The accepted interval starts at twenty-five and ends before thirty-five.','Try both midpoints.')],
  i=>{
    const step=[1,2,5,10][i%4],d=step*(8+i);
    return task('A sensor displays '+d+' mm after rounding to the nearest '+step+' mm. Ties round upward.',
      number('Lower boundary?',d-step/2,'mm','Subtract half a display step.','Find the midpoint below.'),
      number('Upper boundary?',d+step/2,'mm','Add half a display step.','Find the midpoint above.'),
      choice(i,'Which endpoints are allowed?','Lower only','Both','Upper only','At the upper boundary the next display wins.','Apply the same tie rule at each edge.'));
  },
  i=>{
    const n=20+i,a=2*n,b=4*(n+1);
    return task('Two independent lengths display '+a+' mm to the nearest two and '+b+' mm to the nearest four. Both use ties upward. Combine their possible unrounded lengths.',
      number('Smallest possible sum?',a+b-3,'mm','Add the inclusive lower endpoints.','Subtract one and two respectively.'),
      number('Upper boundary of the sum?',a+b+3,'mm','Add the upper endpoints.','Combine the two half steps.'),
      choice(i,'Can that upper boundary be attained?','No, both individual upper endpoints are excluded.','Yes, ties go up to the displayed values there.','Yes, either length could make up the difference.','Each length is strictly below its own upper bound.','Try to reach the sum without exceeding either bound.'));
  });

 // Three stations use whole units. Equal fractional parts go in A, B, C order.
 const award=(stock,weights)=>{
   const scale=weights.reduce((s,x)=>s+x,0),units=weights.map(x=>Math.floor(stock*x/scale));
   const order=[0,1,2].sort((a,b)=>stock*weights[b]%scale-stock*weights[a]%scale||a-b);
   order.slice(0,stock-units.reduce((s,x)=>s+x,0)).forEach(i=>units[i]++);
   return units;
 };
 const shares=(x,p)=>repeat(3,i=>track(102+i*76,'ABC'[i],x[i],12,i===0?P:i===1?G:B,p,i!==0));
 lesson('63','Divide the reserves','Keep a fixed stock while distributing whole units by a declared rule.',
  ['Three stations request a shared reserve.','Their workloads can differ greatly.','Whole units leave fractional claims behind.','How should the last units move?'],
  ['Split eleven units in equal shares with extras assigned alphabetically. Which team gets only three?','C','A','B','Three each leaves two extras for A and B.','List the tied teams in order.'],
  ['What must hold when all stock is distributed?','Shares add to the available stock.','Every team must receive equal amounts.','All fractional shares can round upward.','Allocation redistributes a fixed total.','Check conservation.'],
  control('stock','Whole units',10,11,12,17),control('rule','Weights A, B, C','1, 1, 1','2, 1, 1','3, 2, 1'),
  [[0,0],[1,0],[1,1],[3,2]],
  'Choose weights to state what fair means. Start at the whole parts of proportional shares. Give remaining units in descending order of fractional parts, breaking ties A then B then C. Other policies are possible.',
  'Compare equal and workload shares on the same stock. Check the sum after assigning extras.',
  (a,b,p)=>{
    const n=[10,11,12,17][a],weights=[[1,1,1],[2,1,1],[3,2,1]][b],sum=weights.reduce((s,x)=>s+x),u=award(n,weights);
    return instrument(n+' units  ·  Weights '+weights.join(' / '),shares(u,p),
      u.join(' + ')+' = '+n,[['Exact claims',weights.map(x=>n*x+'/'+sum).join(', ')],['Whole units A, B, C',u.join(', ')],['Left over',n-u.reduce((s,x)=>s+x)]]);
  },
  [number('Split eleven in weights two, one, one. How many go to A after largest remainders?',5,'units','Claims are 5.5, 2.75 and 2.75. The two extras go to B and C.','Compare the fractional parts.'),
   choice(2,'What justifies different allocations of the same stock?','The fairness rule changed.','Conservation stopped applying.','The total must have changed.','Equal shares and workload shares answer different questions.','Look at the weights.')],
  i=>{
    const n=13+i,q=Math.floor(n/3),r=n%3;
    return task('Split '+n+' beacons equally among A, B and C as whole units. Give each the same base amount. Assign leftovers one each in alphabetical order.',
      number('What is the base amount?',q,'beacons','Divide by three and ignore the fractional part for now.','Give equal whole shares first.'),
      number('How many extra units are assigned?',r,'beacons','Subtract three base shares.','The extras must be fewer than three.'),
      choice(i,'Which audit checks both the stock and equal treatment?','The sum matches and no two shares differ by more than one.','The largest station receives everything.','All shares round up regardless of supply.','The stated equal-share priority tolerates at most one unit of difference.','Check the total and the spread.'));
  },
  i=>{
    const n=17+i,w=[3,2,1],u=award(n,w);
    return task('Split '+n+' indivisible filters among A, B and C in weights three, two and one. Give each the floor of its claim, then extras in order of largest fractional remainder, ties alphabetical.',
      ...u.map((value,j)=>number('How many for '+('ABC'[j])+'?',value,'filters','Its target is '+(w[j]*n)+'/6. Rank each leftover fraction before adding units.','Use a denominator of six.')),
      choice(i,'Can independent rounding always replace this rule?','No, the rounded shares may miss the total.','Yes, nearest values always conserve supply.','Yes, integer stock forces every quota to be whole.','A fixed total constrains the combined errors.','Test a six-part share of seven units with ties upward.'));
  });

 // If each station is within half of target, the integer choices are
 // contiguous. The exact total must lie between their sums.
 const bounds=(n,floorB)=>{
   const goals=[n/2,n/4,n/4],lo=goals.map(x=>Math.ceil(x-.5)),hi=goals.map(x=>Math.floor(x+.5));
   lo[1]=Math.max(lo[1],floorB);
   const lower=lo.reduce((s,x)=>s+x),upper=hi.reduce((s,x)=>s+x);
   return {goals,lo,hi,lower,upper,ok:lo.every((x,j)=>x<=hi[j])&&lower<=n&&n<=upper};
 };
 lesson('64','The half-unit limit','Prove whether three integer allocations meet conservation, quotas and a minimum.',
  ['Divide the supply among three stations.','Each claim allows half a unit either way.','A station requests a minimum shipment.','Can every condition hold together?'],
  ['Ten units target five, two and a half, two and a half. Can whole shares stay within half a unit and use all ten?','Yes, one small station can take three.','No, half claims forbid whole shares.','Only if both smaller stations take three.','Five, three and two meet every bound.','Try opposite directions at a tie.'],
  ['Which audit can prove impossibility?','Even the smallest allowed shares exceed stock.','One proposed split fails.','One claim is fractional.','A bound covering all feasible choices can rule them all out.','Consider the least each station can accept.'],
  control('stock','Stock',9,10,11,12),control('minimum','B minimum',1,2,3,4),
  [[0,0],[1,1],[1,2],[1,3]],
  'Use all units in whole shares. Targets are half for A and one quarter each for B and C. Each error must be at most half a unit. Every integer in a station’s range is allowed. If no range is empty, every integer total between the sums of minima and maxima is attainable.',
  'Find a feasible split. Increase the minimum for B and look for an empty interval.',
  (a,b,p)=>{
    const n=9+a,f=b+1,v=bounds(n,f);
    return instrument(n+' units  ·  B needs at least '+f,repeat(3,j=>{
      const y=105+j*72,x=k=>137+56*k;
      return text(62,y+8,'ABC'[j],W)+line(x(0),y,x(7),y,D)+
        repeat(8,k=>dot(x(k),y,9,k>=v.lo[j]&&k<=v.hi[j]?P:K,D))+
        gem(x(v.goals[j]*p),y-23,10,G)+text(582,y+8,v.lo[j]>v.hi[j]?'∅':v.lo[j]+'–'+v.hi[j],W,21);
    })+text(320,288,'◆ target     ● allowed units',W,20),
      v.ok?'A split exists':'No split fits',[['B minimum',f],['Targets A, B, C',v.goals.join(', ')],...v.lo.map((l,j)=>['ABC'[j]+' allowed',l>v.hi[j]?'Empty':l+' to '+v.hi[j]]),['All constraints',v.ok?'Feasible':'Impossible']]);
  },
  [number('With ten units, half to A and a quarter each to B and C, B needs at least three. What must C take under the half-unit limit?',2,'units','A takes five. B must take three. Two remain.','Subtract A and B.'),
   choice(2,'What if B needs four with the same ten?', 'Impossible, B cannot exceed three.','Take one from A.','Round every share upward.','B’s target is 2.5. Four misses it by more than half.','Check B’s local upper bound first.')],
  i=>{
    const n=13+i,one=Math.round(n/3),v={lower:3*one,upper:3*one,ok:n===3*one};
    return task('Share '+n+' whole units among A, B and C. Each targets exactly one third. Each share may differ from its target by at most half a unit. Use the entire stock.',
      number('Sum of the three smallest allowed whole shares?',v.lower,'units','Round each target minus half upward. Add those lower limits.','Include exact halfway ties.'),
      number('Sum of the three largest allowed whole shares?',v.upper,'units','Round each target plus half downward. Add those upper limits.','Include both choices on a tie.'),
      choice(i,'Can the stock be allocated?',v.ok?'Yes, the total lies inside the bounds.':n<v.lower?'No, even the minima require too much.':'No, the maxima leave units unused.',
        v.ok?'No, the total falls outside the bounds.':'Yes, nearest rounding always works.','No integer allocations can ever meet fractional targets within a half.','Each station can take only '+one+' units. That forces a total of '+v.lower+'.','Compare the stock to both sums.'));
  },
  i=>{
    const n=18+2*i,base=Math.floor(n/4),f=base+(i%3),v=bounds(n,f),u=bounds(n+3,f);
    return task('Allocate '+n+' whole units, then reassess after three more arrive. Use all stock each time. Targets A, B and C are one half, one quarter and one quarter of current stock. Allow at most half a unit of error. B must receive at least '+f+'.',
      number('What is the largest whole share B’s initial target allows, ignoring its separate minimum?',v.hi[1],'units','Take the floor of a quarter of stock plus half.','An exact tie counts.'),
      choice(i,'Can the initial shipment meet all constraints?',v.ok?'Yes, B fits and the total is reachable.':'No, B’s minimum exceeds its limit.',v.ok?'No, B’s minimum exceeds its limit.':'Yes, any even stock works.','No, the stock is odd.','The allowed maximum for B is '+v.hi[1]+'. Check whether the other two can complete the sum.','Compare B’s minimum with its cap.'),
      choice(i+1,'What happens after three more arrive?',u.ok?'The revised stock can be allocated.':'The revised stock cannot be allocated.',u.ok?'The revised stock cannot be allocated.':'The revised stock can be allocated.','There is too little information to recalculate.','For odd stock the quarter claims each have one integer choice. Their total forces A to one allowed endpoint. Compare B’s new limit with its minimum.','Recompute each target from the changed stock.'));
  });
})(typeof window==='undefined'?globalThis:window);
