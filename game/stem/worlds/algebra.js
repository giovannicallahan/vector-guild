/* Algebra • the observatory relay. Counts are discrete, costs are in fictional
   credits. Scene functions only describe the current state. No drawing loop. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const round=x=>Number.isSafeInteger(x)&&x>=0?x%100003:0;
 const fix=n=>String(+n.toFixed(3)).replace('-','−');
 const signed=n=>n<0?'− '+Math.abs(n):'+ '+n;
 const ctl=(id,label,values,type='select')=>({id,label,options:values.map(String),initial:0,type});
 const probe=(label,values)=>({label,values});
 const specimen=(scene,...questions)=>({scene,questions});
 const number=(ask,number,unit,why,clue,numericTolerance=1e-6)=>({ask,number,unit,why,clue,numericTolerance});
 function pick(seed,ask,key,b,c,why,clue){
   const answer=(seed+ask.length)%3,options=seed%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const result=(model,rows,note,task)=>({model,rows:rows.map(([a,b])=>[a,String(b)]),note,task,ready:true});
 const Cyan='#73f1df',Gold='#ffca73',White='#eef9ff',Gray='#91acc9',Rose='#ffa095';
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
 const rect=(x,y,width,height,fill,rx=7,stroke='none',sw=2)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const line=(x,y,u,v,color=Gray,sw=4,dash='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const dot=(x,y,r,color=Cyan,rim='none',sw=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${rim}" stroke-width="${sw}"/>`;
 const poly=(pts,fill,stroke='none',sw=2)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
 const curve=(pts,col=Cyan,width=6,dash='')=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const txt=(x,y,value,color=White,size=34)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}">${esc(value)}</text>`;
 const many=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const chip=(x,y,label,color=Cyan,width=124)=>rect(x-width/2,y-30,width,60,'#08182d',14,color,3)+txt(x,y+11,label,color);
 const diamond=(x,y,s,col)=>poly([[x,y-s],[x+s,y],[x,y+s],[x-s,y]],col,'#142138',2);
 const beacon=(x,y,c=Cyan)=>dot(x,y,19,'none',c,2)+dot(x,y,10,c,'#061628',3)+dot(x-2,y-3,3,'white');
 const rail=(x,y,u,v)=>line(x,y,u,v,'#03101f',22)+line(x,y,u,v,'#658499',11)+line(x,y-3,u,v-3,'#adbac9',2);
 const panel=(x,y,w,h)=>rect(x,y+5,w,h,'#041021',21)+rect(x,y,w,h,'#0c2037',21,'#38546f',3);
 const link=(x,y,u,v,f,c=Cyan)=>line(x,y,u,v,'#385974',6)+line(x,y,u,v,c,3,'12 14')+beacon(x+(u-x)*f,y+(v-y)*f,c);
 const cube=(x,y,a,col)=>rect(x,y,a,a,col,5,'#031525')+line(x+5,y+5,x+a-6,y+5,'#ffffff9a',2)+line(x+5,y+a-4,x+a-4,y+a-4,'#12233c60',4);
 function frame(key,title,bottom,body,f){
   const id='alg'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="650" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#204b61"/><stop offset=".62" stop-color="#102940"/><stop offset="1" stop-color="#050c1b"/></radialGradient>
     <linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#bdced7"/><stop offset=".18" stop-color="#688796"/><stop offset=".55" stop-color="#29415b"/><stop offset="1" stop-color="#0b1729"/></linearGradient></defs>
     ${rect(0,0,800,450,'url(#'+id+'n)',0)}
     ${many(46,i=>dot((i*137+17)%800,65+(i*i*31+17*i)%300,i%5===0?1.8:.9,'#d0eaff73'))}
     ${many(9,i=>line(400+(i-4)*54,300,400+(i-4)*136,405,'#42617d48',2))}
     ${line(0,359,800,359,'#60789939',2)}
     ${body.replaceAll('@metal','url(#'+id+'m)')}
     ${rect(0,0,800,63,'#031125db',0)}${txt(400,43,title,White,36)}
     ${rect(0,385,800,65,'#041022ea',0)}${txt(400,429,bottom,Gold,34)}
   </svg>`;
 }
 function lesson(tag,m){
   const id='U01-P03-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
   const {film,paint,experiment,transfer,advanced,...mission}=m;
   const clean=v=>Object.fromEntries(m.controls.map(c=>[c.id,Number.isInteger(v?.[c.id])&&v[c.id]>=0&&v[c.id]<c.options.length?v[c.id]:0]));
   const study=values=>experiment(clean(values));
   const draw=({time=0,mode='intro',values={},data,motion=true}={})=>{
     const intro=mode==='intro',t=Math.max(0,Math.min(16,Number(time)||0));
     const beat=intro?Math.min(3,Math.floor(t/4)):3,f=intro&&motion?(t-beat*4)/4:.75;
     const v=intro?Object.fromEntries(m.controls.map((c,j)=>[c.id,film[beat][j]])):values;
     const d=intro||!data?.model?study(v):data;
     const state={beat,intro,f,glide:.5-.5*Math.cos(Math.PI*f)};
     const [title,footer,body]=paint(d.model,state);
     return frame(tag,title,footer,body,state);
   };
   bank[id]={...mission,id,city:id,subject:'Algebra',experiment:study,transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),draw};
 }
 // 01 • Unknowns
 function balance(a,b,s){
   const skew=Math.sign(b-a)*35*(s.intro ? .3+.7*s.glide : 1),tilt=s.intro&&s.beat===3?0:skew;
   const pan=(x,y,n,side)=>line(x,y,x-111,y+113,Gray,3)+line(x,y,x+111,y+113,Gray,3)+
     rect(x-120,y+110,240,17,'@metal',6,Gold)+many(n,i=>cube(x-75+i%5*30,y+81-29*Math.floor(i/5),28,side?Gold:Cyan));
   return rect(276,331,248,26,'@metal')+poly([[375,330],[400,148],[425,330]],'@metal',Gray)+
     rail(192,154-tilt,608,154+tilt)+dot(400,154,22,'@metal',White)+dot(400,154,8,Gold)+
     pan(192,154-tilt,s.intro&&s.beat>=2?3:a,0)+pan(608,154+tilt,b,1)+(s.intro&&s.beat>=2?rect(146,180-tilt,92,54,'@metal',9,Cyan,4)+txt(192,218-tilt,'?')+dot(158+68*s.glide,180-tilt,6,Gold):'');
 }
 lesson('11',{
   title:'The twin payloads',goal:'Read equality as a claim that two expressions have the same value.',
   lines:['Two trays carry identical sample blocks.','The trays can hold different groups.','One side has a sealed box.','How many blocks would balance both trays?'],
   prediction:pick(0,'Three loose blocks plus a box balance eight identical blocks. What is in the box?','Five blocks','Eleven blocks','Eight blocks','Removing three from both trays leaves five opposite the box.','Take the same number off both sides.'),
   reason:pick(1,'Which change keeps balanced trays level?','Remove one block from each.','Add one block only to the left.','Double only the right side.','The two totals must change by the same amount.','Track both sides of the equal sign.'),
   controls:[ctl('box','Blocks in box',[4,5,6]),ctl('extra','Add two blocks',['Neither','Both','Left only'])],
   trials:[probe('Balance the original eight.',{box:1,extra:0}),probe('Add two to each tray.',{box:1,extra:1}),probe('Move the extra pair to the left only.',{box:1,extra:2})],
   experiment({box,extra}){
     const n=box+4,a=3+n+(extra?2:0),b=8+(extra===1?2:0);
     return result({n,a,b,extra},[['Left tray',a+' blocks'],['Right tray',b+' blocks'],['Level?',a===b?'Yes':'No']],
       'The box is weightless. Every block has equal mass and the arms are equal. Equality compares the complete values on either side.','Try a change that affects just one side.');
   },
   film:[[0,0],[0,2],[2,0],[1,0]],
   paint:({a,b,n,extra},s)=>[s.intro?(s.beat<2?'Sample blocks':'Three blocks and a box'):extra===1?'3 + box + 2 = 8 + 2 ?':extra===2?'3 + box + 2 = 8 ?':'3 + box = 8 ?',s.intro?'Which load balances?':a+' blocks '+(a===b?'=':a>b?'>':'<')+' '+b+' blocks',
     balance(a,b,s)+txt(192,98,s.intro?'Left':'Box holds '+n,Cyan)+txt(608,103,'Right',Gold)],
   guide:[number('At balance with two extra blocks on both trays, how many blocks are in the box?',5,'blocks','Both totals gained two, so the box still holds five.','Undo the same addition twice, once per tray.')],
   transfer(i){
     const n=4+i,k=3+i%4,r=n+k;
     return specimen(`Two racks hold equal numbers of lenses. The left has ${k} trays of ${n} each. The right has ${k-1} identical trays and a pouch.`,
       number('How many lenses must be in the pouch?',n,'lenses',`Remove ${k-1} trays from both racks. One tray of ${n} remains.`,'Remove identical trays in pairs.'),
       pick(i,`A technician adds ${r} lenses to each. What happens?`,'The totals remain equal.','The pouch must grow.','The right rack now holds more.','Equal increments preserve a zero difference.','Compare the changes, not the new totals.'));
   },
   advanced(i){
     const n=3+i,k=2+i%3;
     return specimen(`Both trays start with ${n} blocks. A technician multiplies each count by ${k}, then adds ${k} blocks to the left only.`,
       pick(i,'Which single change restores equality?',`Add ${k} to the right.`,`Multiply the right by ${k} again.`,'Add one to each.','Only the final addition was asymmetric.','After which action did the totals first differ?'),
       number('For that correction, how many blocks are now on each side?',k*(n+1),'blocks',`Each has ${k} × ${n} + ${k} = ${k*(n+1)}.`,'Do the multiplication first.'));
   }
 });
 function trays(groups,items,extra,s,inBox=0){
   const w=640/groups;
   return many(groups,i=>{
     const x=80+i*w;
     return panel(x+5,110,w-10,160)+many(items,j=>cube(x+w/2-49+j%3*34,137+Math.floor(j/3)*38,31,j>=items-inBox?Gold:Cyan))+
       line(x+15,252,x+w-15,252,Cyan,4)+dot(x+25+(w-50)*s.glide,252,7,White);
   })+rail(84,321,716,321)+many(extra,i=>diamond(178+i*62+(s.intro?90*s.glide:45),321,23,Gold));
 }
 lesson('12',{
   title:'Frames in the dark',goal:'Distinguish a repeated group from a fixed addition.',
   lines:['A telescope saves bursts of frames.','Each burst holds the same count.','Two spare frames sit outside.','Which parts repeat with every burst?'],
   prediction:pick(1,'Three bursts hold x frames each. Two spare frames arrive once. Which expression fits?','3x + 2','3(x + 2)','5x','Three groups contribute 3x. The two spares are added once.','Count how often the spares are delivered.'),
   reason:pick(2,'What would 3(x + 2) describe?','Two extra frames in every burst.','Two extra frames in total.','Two fewer bursts.','The outside factor multiplies every term in parentheses.','Imagine opening all three bursts.'),
   controls:[ctl('size','Frames per burst',[2,3,4],'range'),ctl('style','Two extras',['One pair total','A pair per burst'])],
   trials:[probe('Use three frames per burst and one extra pair.',{size:1,style:0}),probe('Keep three frames and add one pair per burst.',{size:1,style:1})],
   experiment({size,style}){
     const x=size+2,n=3*x+(style?6:2);
     return result({x,style,n},[['Rule',style?'3(x + 2)':'3x + 2'],['Regular frames',3*x],['Extra frames',style?6:2],['Total frames',n]],
       'A coefficient counts repeated groups. Three times a sum includes the addition three times.','Compare how many extras the two rules deliver.');
   },
   film:[[0,0],[2,0],[1,0],[1,1]],
   paint:({x,n,style},s)=>[s.intro?'Three bursts':style?'3(x + 2)':'3x + 2',s.intro?'Track the extra pair':n+' frames',
     trays(3,x+(style?2:0),style?0:2,s,style?2:0)+txt(623,339,style?'Inside':'Once',Gold)],
   guide:[number('For x = 3, how many more frames come from adding a pair per burst?',4,'frames','Fifteen minus eleven leaves four.','Compare six extra frames with two.')],
   transfer(i){
     const n=4+i,b=2+i%3,x=3+i%4;
     return specimen(`A relay transmits ${n} packets with t signals each, plus ${b} checks per packet.`,
       pick(i,'Which rule counts every signal and check?',`${n}(t + ${b})`,`${n}t + ${b}`,`${n+b}t`,'Checks occur inside each repeated group.','Find the phrase per packet.'),
       number(`What total goes out at t = ${x}?`,n*(x+b),'items',`${n} × (${x} + ${b}) = ${n*(x+b)}.`,'Count one complete packet.'));
   },
   advanced(i){
     const n=3+i,b=2+i%4;
     return specimen(`Two archives use ${n}(x + ${b}) and ${n}x + ${b} slots for nonnegative x.`,
       number('How many more slots does the first use?',(n-1)*b,'slots',`The x terms cancel, leaving ${n*b} − ${b} = ${(n-1)*b}.`,'Expand the first rule and compare constants.'),
       pick(i,'Can changing x make them equal?','No, the difference is constant.','Yes, x = 0.','Yes, whenever x doubles.','Every added unit of x increases both totals by the same amount.','Compare the multipliers of x.'));
   }
 });
 lesson('13',{
   title:'The offset detector',goal:'Substitute a signed value into every occurrence of a variable.',
   lines:['A detector measures distance from center.','Left readings carry a minus sign.','We square the reading for brightness.','What changes on the opposite side?'],
   prediction:pick(0,'A brightness code is x² + 1. Compare x = −2 and x = 2.','Both codes match.','The left code is negative.','The right code is twice as large.','Both squares equal four. Each code is five.','Write the negative input in parentheses.'),
   reason:pick(2,'How should the square of −2 be entered?','(−2) × (−2)','−(2 × 2)','−2 × 2','Both factors are the entire input.','What do the parentheses include?'),
   controls:[ctl('position','Offset x',[0,-2,2,-3,3]),ctl('rule','Readout',['x² + 1','x² + x'])],
   trials:[probe('Read x² + 1 at −2.',{position:1,rule:0}),probe('Move to +2.',{position:2,rule:0}),probe('Switch to x² + x at −2.',{position:1,rule:1})],
   experiment({position,rule}){
     const x=[0,-2,2,-3,3][position],y=x*x+(rule?x:1);
     return result({x,y,rule},[['Signed input',fix(x)],['Squared term',x*x],['Added term',fix(rule?x:1)],['Code',y]],
       'These are synthetic detector codes. Substitute the same signed value at every x. Squaring removes the sign but an added copy of x retains it.','Try opposite offsets with both rules.');
   },
   film:[[0,0],[1,0],[2,0],[4,0]],
   paint:({x,y,rule},s)=>{
     const p=400+92*x*(s.intro?s.glide:1);
     return [rule?'x² + x':'x² + 1',s.intro?'Compare opposite offsets':'Code = '+y,
       rail(88,250,712,250)+many(7,i=>line(124+92*i,258,124+92*i,280)+txt(124+92*i,320,fix(i-3),Gray,30))+
       dot(p,170,65,'@metal',Gray)+dot(p,170,52,'#081326',Cyan)+dot(p,170,s.intro?14+8*s.glide:9+2.8*y,Gold)+beacon(p,250)];
   },
   guide:[number('What does x² + x return at −2?',2,'code units','(−2)² + (−2) = 4 − 2 = 2.','Use parentheses twice.')],
   transfer(i){
     const n=2+i,x=-(n%7+1);
     return specimen(`A calibration file uses u² + ${n}u at u = ${fix(x)}. A reviewer typed −${-x}² instead of (${fix(x)})².`,
       pick(i,'Which term has the wrong sign?','The squared term.','Only the linear term.','Neither term.','Exponentiation precedes the ungrouped minus sign.','Identify what the exponent acts on.'),
       number('How much must the mistaken total increase?',2*x*x,'code units',`Change ${-x*x} to ${x*x}. That adds ${2*x*x}.`,'The linear contribution is unchanged.'));
   },
   advanced(i){
     const n=2+i%8,k=2+i;
     return specimen(`An encoder returns t² + ${k}t. Its two probes are at t = ${n} and t = −${n}.`,
       number('Find the positive-side output minus the negative-side output.',2*n*k,'code units',`Equal squares cancel. The linear terms differ by 2 × ${k} × ${n} = ${2*n*k}.`,'Group corresponding terms.'),
       pick(i,'Which change would force mirror inputs to agree for every t?','Remove the linear term.','Remove the square.','Add the same constant to both.','Only the linear term changes sign here.','Test t and its opposite symbolically.'));
   }
 });
 lesson('14',{
   title:'The sealed shipment',goal:'Turn a packing constraint into two equivalent expressions and test a tempting alternative.',
   lines:['Each crate holds identical sensor kits.','Each kit needs two spare lenses.','We can pack all spares together.','Will both manifests still agree?'],
   prediction:pick(2,'Four kits each need x primary lenses and two spares. How many lenses?','4(x + 2)','4x + 2','2(x + 4)','Each of four groups contains two spares.','Draw all four kits.'),
   reason:pick(0,'Which expanded manifest always matches?','4x + 8','8x + 4','6x','The primary and spare counts both scale by four.','Separate primary lenses from spares.'),
   controls:[ctl('size','Primary lenses per kit',[1,2,3,4],'range'),ctl('pack','Manifest',['Four kits','Loose spares','Only two spares'])],
   trials:[probe('Pack three primaries per kit.',{size:2,pack:0}),probe('Send the same spares separately.',{size:2,pack:1}),probe('Test a manifest listing just two spares.',{size:2,pack:2})],
   experiment({size,pack}){
     const x=size+1,total=4*x+(pack===2?2:8);
     return result({x,pack,total},[['Packing rule',['4(x + 2)','4x + 8','4x + 2'][pack]],['Manifest',total+' lenses'],['Required',4*(x+2)+' lenses'],['Missing',4*(x+2)-total]],
       'Distribution preserves a total for every permitted kit size. One convenient match alone would not prove an identity.','Compare the packed and expanded rules, then test the short shipment.');
   },
   film:[[0,0],[2,0],[2,1],[1,2]],
   paint:({x,pack,total},s)=>['Four optical kits',s.intro?'Audit the packing list':total+' lenses · '+['Packed','Separated','Short'][pack],
      trays(4,x+(pack===0?2:0),[0,8,2][pack],s,pack===0?2:0)],
   guide:[pick(1,'Why is 4x + 2 always six lenses short?','Three spare pairs are missing.','Each kit loses six lenses.','The shortfall depends on x.','The correct constant is eight.','Subtract the two expanded expressions.')],
   transfer(i){
     const n=3+i,b=i%4+2,q=2+i%3;
     return specimen(`Each of ${n} receivers needs x active pins and ${b} backups. Ship ${q} test pins once for the whole order.`,
       pick(i,'Which factored expression fits?',`${n}(x + ${b}) + ${q}`,`${n}(x + ${b+q})`,`${n}x + ${b+q}`,'Test pins belong outside the repeated receiver group.','Separate per receiver from once.'),
       number('Find the constant in the equivalent expanded rule.',n*b+q,'pins',`${n} × ${b} + ${q} = ${n*b+q}.`,'Include all backups and the test pins.'));
   },
   advanced(i){
     const n=i+2,k=3+i%3;
     return specimen(`A vendor claims ${n}(x + ${k}) always equals (${n+1})x + ${(n-1)*k} for integer x ≥ 0.`,
       number('At which single x does the comparison accidentally pass?',k,'items',`Cancel ${n}x. That leaves x = ${n*k} − ${(n-1)*k} = ${k}.`,'Solve the equality for x.'),
       pick(i,'What refutes the word always?','At zero the constants differ.','One positive input works.','Both expressions are linear.','An identity cannot fail even once in its domain.','Check a different allowed value.'));
   }
 });

 // 02 • Balance. Each chamber transforms its incoming quantity.
 function relay(x,first,y,second,z,s){
   const unit=(a,op,hue)=>panel(a-75,119,150,193)+
     many(9,j=>line(a-56+14*j,137,a-56+14*j,157,Gray,6))+
     chip(a,217,op,hue,128)+line(a-49,282,a+49,282,hue,8);
   return link(81,216,400,216,s.glide)+link(400,216,719,216,s.glide,Gold)+
     unit(240,first,Cyan)+unit(560,second,Gold)+
     chip(81,216,x,White,104)+chip(400,216,y,Cyan,104)+chip(719,216,z,Gold,104);
 }
 lesson('21',{
   title:'Run the relay backward',goal:'Reverse the order of two invertible steps and check the original reading.',
   lines:['A relay triples each signal.','Then it adds four calibration units.','The original reading has vanished.','Which gate should we undo first?'],
   prediction:pick(2,'The encoder gives 3x + 4. How should a decoder start?','Subtract four.','Divide by three.','Add four.','Undo the final addition before the multiplication.','Trace the last operation of the encoder.'),
   reason:pick(2,'When is division a safe inverse to multiplication?','When the factor is nonzero.','Only when the output is positive.','Even when the factor is zero.','A zero factor collapses every input to a single output.','Can you recover a number after multiplying by zero?'),
   controls:[ctl('code','Encoded value',[10,16,22]),ctl('order','Decoder',['Subtract, then divide','Divide, then subtract'])],
   trials:[probe('Decode 16 by subtracting first.',{code:1,order:0}),probe('Try dividing 16 first.',{code:1,order:1})],
   experiment({code,order}){
     const a=10+code*6,b=order?a/3:a-4,c=order?b-4:b/3;
     return result({a,b,c,order},[['Input to decoder',a],['Between gates',fix(b)],['Candidate x',fix(c)],['After encoding again',fix(3*c+4)]],
       'Reversing a chain requires the inverse operations in reverse order. Decimals are rounded to three places after calculation.','Re-encode each candidate. Which one restores the original signal?');
   },
   film:[[0,0],[1,0],[2,0],[0,0]],
   paint:({a,b,c,order},s)=>s.intro?['Encoder',s.beat===3?'Read the gates in reverse':'Original → transmitted',relay(s.beat<2?3:'?','× 3',s.beat<2?9:'?','+ 4',s.beat===0?'?':13,s)]:
     ['Decoder','Test  3x + 4 = '+fix(3*c+4),relay(a,order?'÷ 3':'− 4',fix(b),order?'− 4':'÷ 3',fix(c),s)],
   guide:[number('Decode 16 using the reversible chain.',4,'signal units','(16 − 4) ÷ 3 = 4. Check 3 × 4 + 4 = 16.','Undo the offset before the scale.')],
   transfer(i){
     const k=2+i%4,b=3+i%5,n=5+i,y=k*(n+b);
     return specimen('A second relay adds '+b+' to x, then multiplies by '+k+'. The outgoing signal is '+y+'.',
       pick(i,'Which operation comes first in decoding?','Divide by '+k+'.','Subtract '+b+'.','Multiply by '+k+'.','The whole sum was multiplied last.','Sketch the two gates in order.'),
       number('Recover x.',n,'units',y+' ÷ '+k+' − '+b+' = '+n+'.','Apply both inverses.'));
   },
   advanced(i){
     const n=i+5,b=i%5+2,k=2+i%4;
     return specimen('A faulty channel emits 0 × (x + '+b+') + '+n+'. A replacement uses '+k+' × (x + '+b+') + '+n+'. Inputs are real.',
       pick(i,'How many inputs give '+n+' on the faulty channel?','Every real input.','One, namely zero.','None.','The zero multiplier erases the entire signal before the final offset.','Compare two unrelated inputs.'),
       number('The replacement emits '+(k*(n+b)+n)+'. Find x.',n,'units','Remove '+n+', divide by '+k+', then subtract '+b+'.','Undo three gates from right to left.'));
   }
 });
 // Plot coordinates are in mathematical units. A square symbol distinguishes a
 // second series even on monochrome screens. Axis tips carry the actual bounds.
 function grid(xmax,ymax,xmin=0,ymin=0){
   const X=x=>112+563*(x-xmin)/(xmax-xmin),Y=y=>321-209*(y-ymin)/(ymax-ymin);
   const pos=(x,y)=>[X(x),Y(y)],trace=(pts,col,width,dash)=>curve(pts.map(p=>pos(...p)),col,width,dash);
   const mark=(x,y,col=Cyan,shape='dot')=>shape==='box'?rect(X(x)-10,Y(y)-10,20,20,col,1,'#051529',3):
     shape==='open'?dot(X(x),Y(y),12,'#081527',col,5):dot(X(x),Y(y),11,col,'#051529',3);
   const chart=panel(29,74,742,297)+
     many(6,i=>line(112+i*112.6,112,112+i*112.6,321,'#344e65',2)+line(112,112+i*41.8,675,112+i*41.8,'#344e65',2))+
     line(X(0),102,X(0),325,Gray,3)+line(108,Y(0),683,Y(0),Gray,3)+
     txt(72,120,fix(ymax),Gray,28)+txt(72,329,fix(ymin),Gray,28)+txt(112,357,fix(xmin),Gray,28)+txt(675,357,xmax,Gray,28);
   return {X,Y,pos,trace,mark,chart};
 }
 lesson('22',{
   title:'Competing channels',goal:'Find a break-even input and see how a changed rate moves or removes it.',
   lines:['Two relays offer time on air.','One charges more to connect.','The other charges more each hour.','When does the cheaper plan change?'],
   prediction:pick(2,'A costs 12 + 2h credits. B costs 4 + 4h. Which starts cheaper at h = 0?','B.','A.','Both start equal.','At zero hours only the connection fee remains.','Separate the initial fee from the rate.'),
   reason:pick(2,'What would a crossing of the two cost lines mean?','Equal cost at the same time.','Equal hourly rates.','Both fees are zero.','The crossing has one shared input and one shared output.','Read both coordinates of a crossing.'),
   controls:[ctl('rate','B rate in credits per hour',[2,3,4,5,6],'range'),ctl('hours','Hours used',[0,2,4,6,8,10],'range')],
   trials:[probe('Test rate 4 at four hours.',{rate:2,hours:2}),probe('Set rate 3 and use eight hours.',{rate:1,hours:4}),probe('Keep eight hours and match A’s rate.',{rate:0,hours:4})],
   experiment({rate,hours}){
     const r=rate+2,h=2*hours,a=12+2*h,b=4+r*h,cross=rate===0?null:8/rate;
     return result({r,h,a,b,cross},[['A · 12 + 2h',a+' credits'],['B · 4 + '+r+'h',b+' credits'],['Cheaper',a===b?'Tie':a<b?'A':'B'],['Real break-even',cross===null?'Never':fix(cross)+' h']],
       'Only nonnegative hours count. The rates are constant, so the gap closes by r − 2 credits each hour. Hours can be fractional. Shown crossings are rounded to three decimals.','Find the tie, then check which plan wins on either side.');
   },
   film:[[1,0],[1,1],[1,2],[1,3]],
   paint:({r,h,a,b},s)=>{
     const p=grid(10,64),x=s.intro?h+1.7*s.glide:h;
     return ['Time (h) → cost (credits)',s.intro?'Compare the rates':'A ●  '+a+'       B ■  '+b,
       p.chart+p.trace([[0,12],[10,32]],Cyan)+p.trace([[0,4],[10,4+10*r]],Gold,6,'16 9')+
       line(p.X(x),105,p.X(x),323,White,2,'6 8')+p.mark(x,12+2*x)+p.mark(x,4+r*x,Gold,a===b&&!s.intro?'open':'box')];
   },
   guide:[number('At rate 4, how many hours put both plans at the same cost?',4,'h','12 + 2h = 4 + 4h gives 8 = 2h.','Divide the fee gap by the rate difference.')],
   transfer(i){
     const n=3+i,k=2+i%3,b=5+i%5;
     return specimen('At h hours a relay costs '+(b+k*n)+' + 3h credits. A rival costs '+b+' + '+(3+k)+'h credits.',
       number('Find the tie time.',n,'h','The rival erases '+k*n+' credits at '+k+' per hour.','Compare the connection fees and the rates separately.'),
       pick(i,'After that time, which is cheaper?','The first, with slower growth.','The rival, with the lower fee.','They remain tied.','The higher hourly charge continues beyond the crossing.','Compare an hour later.'));
   },
   advanced(i){
     const n=4+i,k=1+i%4,b=i%6+2;
     return specimen('Contracts run from hour zero through hour '+n+'. A costs '+(b+(n+1)*k)+' + 2h and B costs '+b+' + '+(2+k)+'h credits.',
       number('At what hour do the extended lines cross?',n+1,'h','Equal costs require '+k+'h = '+k*(n+1)+'.','Ignore the time limit for this step.'),
       pick(i,'What follows for these contracts?','B stays cheaper throughout.','Both win at some allowed time.','A stays cheaper throughout.','The theoretical tie occurs after the limit and B starts cheaper.','Compare the crossing to the domain.'));
   }
 });
 const ticks=(max,x,end,inclusive,s)=>{
   const X=a=>92+a*616/max,c=X(end);
   return rail(92,231,708,231)+line(92,231,c,231,Cyan,15)+
     many(max+1,j=>line(X(j),244,X(j),262)+txt(X(j),304,j,Gray,31))+
     dot(c,231,15,inclusive?Cyan:'#081323',White,5)+diamond(X(x),149,20,Gold)+
     line(X(x),172,X(x),192+13*s.glide,Gold,6);
 };
 lesson('23',{
   title:'The reserve line',goal:'Solve an inequality with a negative coefficient and check its endpoint.',
   lines:['A beacon starts with twelve cells.','Each sweep consumes two cells.','Four cells must remain in reserve.','Does the boundary sweep still count?'],
   prediction:pick(0,'Sweeps leave 12 − 2n cells. Is n = 4 allowed if at least four must remain?','Yes, it leaves exactly four.','No, four is too few.','No, four sweeps leave zero.','At least includes equality.','Read the reserve condition literally.'),
   reason:pick(1,'Why reverse ≥ when dividing by −2?','A negative scale reverses order.','All division reverses order.','Only strict inequalities reverse.','For example 6 > 2 becomes −3 < −1.','Picture a reflection of the number line.'),
   controls:[ctl('sweeps','Complete sweeps',[0,1,2,3,4,5,6],'range'),ctl('rule','Reserve',['At least 4','More than 4'])],
   trials:[probe('Keep four sweeps and allow exactly four cells.',{sweeps:4,rule:0}),probe('Require more than four instead.',{sweeps:4,rule:1}),probe('Test three sweeps with the strict rule.',{sweeps:3,rule:1})],
   experiment({sweeps:n,rule}){
     const left=12-2*n,ok=rule?left>4:left>=4;
     return result({n,rule,left,ok},[['Inequality','12 − 2n '+(rule?'>':'≥')+' 4'],['Remaining',left+' cells'],['Allowed?',ok?'Yes':'No'],['Legal counts',rule?'0, 1, 2, 3':'0, 1, 2, 3, 4']],
       'Subtract twelve, then divide by negative two and reverse the inequality. An open endpoint excludes equality. Only whole sweeps count.','Test the endpoint under each reserve rule.');
   },
   film:[[0,0],[1,0],[2,0],[3,0]],
   paint:({n,rule,left,ok},s)=>s.intro?['Beacon reserve','Two cells per sweep',panel(62,119,676,190)+
      many(12,j=>rect(89+j*53,159,41,111,j<left?'#14393c':'#081425',8,Gray)+
      (j<left?rect(94+j*53,169+8*s.glide,31,91-8*s.glide,j<4?Gold:Cyan,4):''))]:
      ['12 − 2n '+(rule?'>':'≥')+' 4',left+' cells · '+(ok?'Allowed':'Too few'),ticks(6,n,4,!rule,s)],
   guide:[number('If more than four cells must remain, what is the largest count?',3,'sweeps','The strict inequality gives n < 4.','Test the whole number immediately below the boundary.')],
   transfer(i){
     const n=3+i,k=i%3+2,b=4+i%4,strict=i%2;
     return specimen('A recorder starts with '+(k*n+b)+' free slots. Each file uses '+k+'. Keep '+(strict?'more than ':'at least ')+b+' free.',
       number('How many whole files fit at most?',n-strict,'files','At '+n+' files exactly '+b+' slots remain. '+(strict?'One fewer is required.':'Equality is allowed.'),'Test the count giving exactly the reserve.'),
       pick(i,'What happens to the sign when dividing by −'+k+'?','It reverses.','It stays unchanged.','It becomes an equality.','Dividing by a negative reverses order.','Try two ordered positive numbers.'));
   },
   advanced(i){
     const n=i+6,k=3+i%3,t=i%3+2;
     return specimen('For integer sweep count n, a relay needs '+t+' ≤ n and '+(k*n+1)+' − '+k+'n > 1.',
       number('How many counts meet both rules?',n-t,'counts','Legal counts run from '+t+' through '+(n-1)+'. Count both ends.','First find the strict upper boundary.'),
       pick(i,'If the second rule instead allows one remaining unit, what changes?','One extra count becomes legal.','Two more counts are legal.','The lower bound disappears.','The omitted endpoint is itself an integer.','Check the old boundary.'));
   }
 });
 lesson('24',{
   title:'The launch budget',goal:'Construct the complete set of affordable costs and verify its upper edge.',
   lines:['Launching a scan costs five credits.','Each image costs three more credits.','The budget sets a sharp edge.','Which totals can we actually spend?'],
   prediction:pick(1,'A booking costs 5 + 3n credits for n whole images. Is a bill of 12 possible?','No, it skips from 11 to 14.','Yes, twelve is affordable.','Yes, book seven images.','After the fee, seven is not a multiple of three.','Remove the fixed charge first.'),
   reason:pick(0,'Why check the next image after a proposed maximum?','It tests that the next total exceeds the limit.','It makes every bill possible.','It removes the fixed fee.','The bill rises by three per additional image, so later totals cost even more.','Track the direction of change.'),
   controls:[ctl('count','Whole images',[0,1,2,3,4,5,6,7],'range'),ctl('limit','Budget in credits',[16,17,20])],
   trials:[probe('Test four images with 17 credits.',{count:4,limit:1}),probe('Attempt a fifth image on 17.',{count:5,limit:1}),probe('Raise the budget to 20.',{count:5,limit:2})],
   experiment({count:n,limit}){
     const cap=[16,17,20][limit],cost=5+3*n,max=Math.floor((cap-5)/3);
     return result({cap,cost,max,n},[['Total',cost+' credits'],['Within budget?',cost<=cap?'Yes':'No'],['All feasible costs',Array.from({length:max+1},(_,i)=>5+3*i).join(', ')+' credits'],['Next cost',8+3*max+' credits']],
       'The booking fee applies even at zero images. Images are indivisible. Subtract the fee, divide by the unit cost, then round the maximum count down.','Find the last affordable image and the first unaffordable one.');
   },
   film:[[0,0],[2,0],[3,1],[3,2]],
   paint:({cap,n,cost},s)=>['5 + 3n credits',s.intro?'Whole images only':cost+' spent · '+cap+' available',
     panel(42,98,716,249)+rect(76,245,113,52,'@metal',7,White)+txt(132,282,'5')+
     many(7,i=>rect(201+i*74,245,66,52,i<n?'#14665d':'#081224',7,i<n?Cyan:Gray)+txt(234+i*74,282,'3',i<n?White:Gray))+
     line(76,192,76+24.66*cap,192,Gold,7)+diamond(76+24.66*cap,192,16,Gold)+txt(76+24.66*cap,153,cap,Gold)+
     beacon(76+24.66*cost*(s.intro?s.glide:1),222)],
   guide:[number('List the affordable totals for a budget of 17. How many different bills, including zero images?',5,'bills','The bills are 5, 8, 11, 14 and 17.','Count totals, including the booking alone.')],
   transfer(i){
     const b=5+i%3,k=3+i%4,n=3+i,cap=b+k*n+1;
     return specimen('A reserved camera costs '+b+' credits plus '+k+' per whole scan. Even zero scans pay the fee. Spend at most '+cap+'.',
       number('Find the highest feasible bill.',cap-1,'credits','After '+n+' scans a single credit remains. The next scan costs '+k+'.','Find the largest whole count before converting back to cost.'),
       pick(i,'Which bills are feasible?','Start at '+b+', step by '+k+' while affordable.','All integers from '+b+' through '+cap+'.','Only multiples of '+k+' starting at zero.','The fee fixes the starting point and whole scans fix the spacing.','Check zero scans and one scan.'));
   },
   advanced(i){
     const n=6+i,b=7+i%5,k=2+i%4,cap=b+k*n;
     return specimen('Imaging costs '+b+' plus '+k+' per whole exposure. Spend at least '+(b+2*k+1)+' and strictly less than '+cap+' credits.',
       number('How many affordable bills meet both constraints?',n-3,'bills','Counts 3 through '+(n-1)+' qualify, inclusive.','Write down the first and last allowed counts.'),
       number('How much more is the first excluded high bill than the highest allowed bill?',k,'credits','The upper boundary is exactly attainable but excluded. One whole exposure separates consecutive bills.','Check whether the cap is an exact step.'));
   }
 });

 // 03 • Functions
 lesson('31',{
   title:'The routing switch',goal:'Distinguish a function from a relation that assigns two different outputs to one input.',
   lines:['Three antennas feed our receiver bank.','Each signal needs one destination.','Some signals share a receiver.','What if a signal splits?'],
   prediction:pick(3,'Signals A and B both go only to 7. C goes only to 9. Is this a function from signals to receivers?','Yes.','No, 7 occurs twice.','No, there are fewer receivers.','Different inputs may share an output.','Start at each input in turn.'),
   reason:pick(0,'Which change breaks the function rule?','Send C to 7 as well as 9.','Send all three only to 7.','Exchange the routes of A and C.','One input now has two distinct destinations.','Count outputs per input, not inputs per output.'),
   controls:[ctl('route','Route for B',['8 only','7 only','7 and 8','Disconnected']),ctl('signal','Trace input',['A','B','C'])],
   trials:[probe('Trace B going only to 7.',{route:1,signal:1}),probe('Send B to both receivers.',{route:2,signal:1}),probe('Disconnect B altogether.',{route:3,signal:1})],
   experiment({route,signal}){
     const paths=[[7],[[8],[7],[7,8],[]][route],[9]],valid=paths.every(a=>a.length===1);
     return result({paths,signal,valid},[['Traced input','ABC'[signal]],['Destinations',paths[signal].join(', ')||'None'],['Destinations from B',paths[1].length],['Function on A, B, C?',valid?'Yes':'No']],
       'Every input in the stated domain must have exactly one output. A repeated output is allowed. Missing and split routes fail in different ways.','Follow the arrows from each input. Look for a split or a missing path.');
   },
   film:[[0,0],[0,2],[1,1],[2,1]],
   paint:({paths,signal,valid},s)=>{
     const row=i=>129+93*i;
     return ['Input → receiver',s.intro?'Follow signal '+('ABC'[signal]):valid?'One output per input':'Check the route from B',
       panel(66,83,176,280)+panel(558,83,176,280)+
       paths.map((a,i)=>a.map(v=>i===signal?link(228,row(i),572,row(v-7),s.glide,Gold):line(228,row(i),572,row(v-7),Gray,5)).join('')).join('')+
       many(3,i=>chip(154,row(i),'ABC'[i],signal===i?Gold:White,148)+chip(646,row(i),7+i,Cyan,148))];
   },
   guide:[pick(2,'B has no output. Can this be a function on all three signals?','No, B needs an output.','Yes, A and C are connected.','Yes, B has no split.','Exactly one is stronger than at most one.','Check membership of B in the domain.')],
   transfer(i){
     const a=i+2,b=a+4,c=b+1,last=i%2?a:b;
     return specimen('The domain is {'+a+', '+b+', '+c+'}. The pairs are ('+a+', 2), ('+b+', 2), ('+c+', 3), ('+last+', 5).',
       number('Which input has two different outputs?',last,'input label','The extra pair assigns '+last+' both 2 and 5.','Sort by the first coordinate.'),
       pick(i,'Which repair preserves all inputs and makes a function?','Remove ('+last+', 5).','Remove ('+c+', 3).','Add another output for '+last+'.','Receivers may repeat across different inputs.','Keep exactly one output for each input.'));
   },
   advanced(i){
     const n=i+3,k=n+3;
     return specimen('A function g has '+n+' inputs and g(1) = g(2) = '+k+'. Consider reversing the pairs.',
       pick(i,'Can the reversed relation be a function on the range?','No, '+k+' would have multiple outputs.','Yes, every original function reverses.','Yes, the domain is finite.','A function with a shared output lacks a single-valued inverse on its full range.','Trace the shared output backward.'),
       number('At most how many different outputs can a function on '+n+' inputs have if the first two share one?',n-1,'outputs','The shared pair contributes one. Each of '+(n-2)+' remaining inputs can contribute at most one.','Allow every remaining input a distinct output.'));
   }
 });
 lesson('32',{
   title:'The sampling window',goal:'Build a domain and range from allowed discrete inputs, counting repeated outputs once.',
   lines:['The camera accepts five offset settings.','Its readout squares each offset.','A shutter can block some settings.','Which readings remain within reach?'],
   prediction:pick(0,'Only −2, −1, 0, 1, 2 are allowed. For y = x², can the readout show 2?','No.','Yes, use x = 2.','Yes, it lies between 0 and 4.','The permitted squares are 0, 1 and 4.','List the allowed inputs instead of joining the dots.'),
   reason:pick(2,'If two inputs give 1, how often does 1 appear in the range set?','Once.','Twice.','Never.','A set lists each distinct value once.','Separate observations from distinct values.'),
   controls:[ctl('window','Allowed offsets',['All five','Nonnegative','Strictly negative','Even only']),ctl('bias','Offset added after squaring',[0,2,4])],
   trials:[probe('Use nonnegative offsets without bias.',{window:1,bias:0}),probe('Try only even offsets.',{window:3,bias:0}),probe('Add two to each even-offset reading.',{window:3,bias:1})],
   experiment({window,bias}){
     const d=[[-2,-1,0,1,2],[0,1,2],[-2,-1],[-2,0,2]][window],b=bias*2,r=[...new Set(d.map(x=>x*x+b))].sort((x,y)=>x-y);
     return result({d,b,r},[['Domain',d.map(fix).join(', ')],['Range',r.join(', ')],['Distinct readings',r.length]],
       'The domain is the allowed list of inputs. The range contains exactly the outputs reached by those inputs. These are discrete settings.','Compare a smaller domain with the original range, then apply a bias.');
   },
   film:[[0,0],[0,1],[2,0],[3,0]],
   paint:({d,b,r},s)=>['y = x² '+(b?'+ '+b:''),s.intro?'Sampled offsets only':'Range  { '+r.join(', ')+' }',
     many(5,i=>{
       const x=124+i*138,v=i-2,live=d.includes(v);
       return panel(x-57,100,114,242)+chip(x,290,fix(v),live?Cyan:Gray,81)+
         (live?link(x,169,x,256,1-s.glide)+chip(x,146,v*v+b,Gold,81):
         line(x-30,123,x+30,187,Rose,9)+line(x-30,187,x+30,123,Rose,9));
     })],
   guide:[number('With even offsets only and bias two, how many distinct readings are there?',2,'readings','The outputs are 6, 2 and 6. The set is {2, 6}.','Do the two ends give the same output?')],
   transfer(i){
     const n=2+i%5,b=i+3;
     return specimen('Sample every integer x from −'+n+' to '+n+' inclusive. The output is x² + '+b+'.',
       number('How many distinct outputs occur?',n+1,'values','Zero and the '+n+' positive inputs give all distinct squares. Negatives repeat them.','Pair each nonzero input with its opposite.'),
       number('What is the largest output?',n*n+b,'units','The largest magnitude is '+n+', so add '+b+' to '+n*n+'.','The bias comes after the square.'));
   },
   advanced(i){
     const n=i+3;
     return specimen('For integer x from −'+n+' through '+n+', a filter outputs 1 / x². Exclude every undefined input.',
       number('How many inputs remain?',2*n,'inputs','All except zero are legal.','A denominator cannot be zero.'),
       number('How many distinct values are in the range?',n,'outputs','Every positive input has one negative partner and distinct positive squares have distinct reciprocals.','Compare the outputs at x and −x.'));
   }
 });
 lesson('33',{
   title:'The climb recorder',goal:'Read slope as change per input unit and intercept as the output at zero.',
   lines:['A lift rises at steady speed.','Its starting deck may change.','Two marks reveal the climb rate.','Which change makes the track steeper?'],
   prediction:pick(1,'Height is 3t + 4 metres at t seconds. What does 4 mean?','Initial height in metres.','Speed in metres per second.','Time to reach the top.','At t = 0 the height is four metres.','Set elapsed time to zero.'),
   reason:pick(2,'How does speed follow from two different times?','Divide height change by elapsed time.','Divide final height by final time in every case.','Subtract the two times only.','The starting height cancels in the difference.','Use the change in each coordinate.'),
   controls:[ctl('speed','Speed in metres per second',[1,2,3,4],'range'),ctl('start','Starting height in metres',[0,4,8])],
   trials:[probe('Start at four metres and rise three each second.',{speed:2,start:1}),probe('Keep that speed and start at eight.',{speed:2,start:2}),probe('Keep eight and reduce speed to one.',{speed:0,start:2})],
   experiment({speed,start}){
     const m=speed+1,b=start*4;
     return result({m,b},[['Height at zero',b+' m'],['At two seconds',2*m+b+' m'],['At five seconds',5*m+b+' m'],['Rise over three seconds',3*m+' m']],
       'At constant vertical speed, height is mt + b. Raising b translates the whole line. Changing m changes the height gained in every second.','Compare the rise from second two to second five.');
   },
   film:[[0,0],[0,2],[1,1],[3,1]],
   paint:({m,b},s)=>{
     const p=grid(6,32),t=s.intro?6*s.glide:5;
     return ['Time (s) → height (m)',s.intro?'Rise over elapsed time':'Height = '+m+'t + '+b+' m',
       p.chart+p.trace([[0,b],[6,b+6*m]],Cyan)+p.trace([[2,b+2*m],[5,b+2*m],[5,b+5*m]],Gold,5,'10 8')+
       p.mark(0,b)+p.mark(2,2*m+b)+rect(p.X(t)-17,p.Y(b+m*t)-14,34,28,'@metal',3,White,3)];
   },
   guide:[number('At speed three and initial height eight, how far does the lift rise between seconds two and five?',9,'m','23 − 14 = 9 metres.','Use elapsed time, not final time.')],
   transfer(i){
     const b=i+3,m=i%5+2;
     return specimen('A lift moves at constant speed. It is '+(b+2*m)+' m high at 2 s and '+(b+6*m)+' m high at 6 s.',
       number('Find its upward speed.',m,'m/s','Divide the '+(4*m)+' metre rise by four seconds.','Use both differences.'),
       number('Find its initial height.',b,'m','Step back two seconds from the first reading.','Subtract twice the rate from the first observed height.'));
   },
   advanced(i){
     const m=2+i%5,b=20+i+6*m;
     return specimen('A platform descends uniformly from '+(b-2*m)+' m at t = 2 s to '+(b-5*m)+' m at t = 5 s.',
       pick(i,'What is the signed slope?',fix(-m)+' m/s',m+' m/s',fix(-3*m)+' m/s','Divide a negative height change by positive elapsed time.','Use final height minus earlier height.'),
       number('Recover its height at t = 0.',b,'m','Moving backward two seconds adds '+(2*m)+' metres.','Reverse the descent.'));
   }
 });
 lesson('34',{
   title:'The unsigned chart',goal:'Match a table to its linear graph and interpret the vertical intercept.',
   lines:['A tank fills at constant speed.','We logged volumes every two minutes.','Three charts survived the storm.','Which graph fits the whole log?'],
   prediction:pick(0,'An unsigned line passes through one observed point. Is one point enough to identify a real linear rule?','No, many slopes can pass through it.','Yes, it fixes the slope.','Yes, the intercept must be zero.','One more point at a different time fixes the slope.','Imagine rotating the line about the point.'),
   reason:pick(1,'Why inspect the vertical intercept of a volume graph?','It represents the volume at time zero.','It gives the filling rate.','It counts recorded rows.','The vertical axis has time zero.','Read the horizontal coordinate there.'),
   controls:[ctl('chart','Candidate graph',['A · 3t','B · 2t + 2','C · t + 4']),ctl('row','Logged minute',[2,4,6])],
   trials:[probe('Compare A at minute four.',{chart:0,row:1}),probe('Check B at minute four.',{chart:1,row:1}),probe('Check C at minute six.',{chart:2,row:2})],
   experiment({chart,row}){
     const m=3-chart,b=2*chart,t=2+2*row,obs=2*t+2,pred=m*t+b;
     return result({m,b,t,obs,pred},[['Log · minutes 2, 4, 6','6, 10, 14 L'],['Selected observation',obs+' L'],['Line at that minute',pred+' L'],['Line at time zero',b+' L']],
       'The observed points share a constant rise of four litres over two minutes. Compare every point with each candidate and trace the line back to zero minutes.','Find the only line through all three square marks.');
   },
   film:[[0,0],[2,0],[0,1],[2,2]],
   paint:({m,b,t,obs,pred},s)=>{
     const p=grid(6,18),x=s.intro?t*s.glide:t;
     return ['Time (min) → volume (L)',s.intro?'Squares are measurements':'Log ■ '+obs+' L      Line ● '+pred+' L',
       p.chart+p.trace([[0,b],[6,b+6*m]])+many(3,i=>p.mark(2+2*i,6+4*i,Gold,'box'))+
       line(p.X(x),111,p.X(x),321,Gray,3,'5 7')+p.mark(x,m*x+b,White,'open')];
   },
   guide:[pick(1,'Which graph fits the entire log?','B · 2t + 2','A · 3t','C · t + 4','B gives 6, 10 and 14 litres in order.','Check minute four, where the lines separate.')],
   transfer(i){
     const m=i%4+2,b=i+3;
     return specimen('A tank fills linearly. At minutes 1, 3 and 5 it holds '+(m+b)+', '+(3*m+b)+' and '+(5*m+b)+' litres.',
       pick(i,'Which graph matches?',m+'t + '+b,(m+1)+'t + '+(b-1),m+'t + '+(b+1),'The change over two minutes is '+(2*m)+' litres and the first point fixes the offset.','Use the first two points and check the third.'),
       number('How many litres were already in the tank at the start?',b,'L','The vertical intercept at t = 0 is '+b+'.','Subtract one minute of filling from the first entry.'));
   },
   advanced(i){
     const m=2+i%4,b=5+i;
     return specimen('A constant refill rate began at minute zero. A second clock displays u = t − 3. At u = 1 and 4 the volumes are '+(4*m+b)+' and '+(7*m+b)+' litres.',
       number('What is the intercept on the u graph?',3*m+b,'L','Move one minute back from the first reading.','Find the rate across three minutes first.'),
       number('How much water was present at the actual start?',b,'L','The real start is u = −3, three minutes before that intercept.','Convert t = 0 to the shifted clock.'));
   }
 });

 // 04 • Systems
 const rowEq=(x,y,total,cy,active=true)=>chip(144,cy,x,Cyan,161)+txt(271,cy+12,'+')+
   chip(404,cy,y,Gold,163)+txt(530,cy+12,'=')+chip(648,cy,total,active?White:Gray,150);
 lesson('41',{
   title:'Weighing by difference',goal:'Combine entire equations to eliminate a variable, then recover both masses.',
   lines:['Two sealed cargoes share one battery.','Only the sensor counts differ.','Our scales give two total masses.','Which operation isolates a single sensor?'],
   prediction:pick(2,'x + y = 11 and 2x + y = 15. Which operation removes y?','Subtract the first from the second.','Add the two equations.','Double the second equation alone.','Subtracting equal coefficients gives zero.','Compare the coefficients on y.'),
   reason:pick(2,'Why combine the totals too?','The same operation must affect both sides.','The totals are optional.','To ensure every coefficient is positive.','Combine equal quantities with equal quantities.','Where does the equal sign sit in each row?'),
   controls:[ctl('operation','Combine rows',['Second plus first','Second minus first','Twice first minus second']),ctl('mass','Second mass in kg',[15,17,19])],
   trials:[probe('At 15 kg subtract the first row.',{operation:1,mass:0}),probe('At 15 kg subtract the second from twice the first.',{operation:2,mass:0}),probe('Repeat with 17 kg on the second scale.',{operation:2,mass:1})],
   experiment({operation,mass}){
     const b=15+mass*2,p=[3,1,0][operation],q=[2,0,1][operation],t=[11+b,b-11,22-b][operation];
     return result({b,p,q,t},[['First load','x + y = 11 kg'],['Second load','2x + y = '+b+' kg'],['Combined row',p+'x + '+q+'y = '+t+' kg'],['Eliminated',p===0?'x':q===0?'y':'Neither']],
       'Here x is one sensor mass and y one battery mass. Equal and opposite coefficients cancel after addition. Keep one original equation to recover the other unknown.','Try both subtraction routes and check the resulting masses in the original loads.');
   },
   film:[[0,0],[0,0],[0,1],[0,2]],
   paint:({b,p,q,t},s)=>['Sensor x · battery y',s.intro?'Compare complete rows':'Combined mass equation (kg)',
     rowEq('x','y',s.intro&&s.beat===0?'?':11,119)+rowEq('2x','y',s.intro&&s.beat<2?'?':b,211)+line(74,263,726,263,Gray)+
     (s.intro?link(145,315,648,315,s.glide):rowEq(p+'x',q+'y',t,319))],
   guide:[number('With loads 11 kg and 15 kg, what is the battery mass?',7,'kg','2 × 11 − 15 = 7 removes both sensors.','Try twice the first minus the second.')],
   transfer(i){
     const x=i+3,y=4+i%5,a=2*x+y,b=x+y;
     return specimen('The scale was zeroed with the empty crate. With two identical motors and one frame it reads '+a+' kg. Remove one motor and it reads '+b+' kg.',
       number('What is the mass of one motor?',x,'kg','Only one motor was removed. Its mass is '+a+' − '+b+' = '+x+' kg.','What changed between the readings?'),
       number('What is the mass of the frame?',y,'kg','The lighter load contains one motor and the frame. The frame alone is '+b+' − '+x+' = '+y+' kg.','Which parts are still in the crate?'));
   },
   advanced(i){
     const x=i+4,y=2+i%5,a=2*x+3*y,b=3*x+2*y;
     return specimen('Two mass equations in kilograms are 2x + 3y = '+a+' and 3x + 2y = '+b+'.',
       pick(i,'Which combination removes y?','Three times row two minus twice row one.','Three times row one minus twice row two.','Add both rows.','Both scaled y terms are 6y. Their difference leaves 5x.','Seek equal coefficients of y.'),
       number('Solve for x.',x,'kg','(3 × '+b+' − 2 × '+a+') / 5 = '+x+'.','Calculate the resulting coefficient of x first.'));
   }
 });
 lesson('42',{
   title:'The shared counter',goal:'Use a rule for one variable inside a second equation and check both conditions.',
   lines:['Two counters track a delivery.','Blue crates determine the gold count.','A separate scanner counts all crates.','Can both readings agree at once?'],
   prediction:pick(2,'Gold y = 2x + 1. Both colours total 13. What replaces x + y = 13?','x + (2x + 1) = 13','x + 2(13) + 1 = 13','x + y + (2x + 1) = 13','Replace only the y term with its complete expression.','Identify exactly what the rule defines.'),
   reason:pick(2,'What must a proposed pair satisfy?','Both original equations.','Only the total.','Either equation.','A shared solution belongs to both conditions at once.','Try pairs with the same total but different colours.'),
   controls:[ctl('blue','Blue crates',[2,3,4,5,6],'range'),ctl('total','Scanner total',[13,16,15])],
   trials:[probe('Try four blue crates and a total of 13.',{blue:2,total:0}),probe('Try five blue and a total of 16.',{blue:3,total:1}),probe('Keep five and try 15.',{blue:3,total:2})],
   experiment({blue,total}){
     const x=2+blue,y=2*x+1,n=[13,16,15][total],gap=x+y-n;
     return result({x,y,n,gap},[['Blue x',x],['Gold 2x + 1',y],['Predicted total',x+y],['Predicted minus scanner',fix(gap)]],
       'The first equation determines y from x. Substitution turns the total into 3x + 1. A zero difference means both equations hold. Crates must be whole.','Test a scanner total between two consecutive possible totals.');
   },
   film:[[0,0],[1,0],[2,1],[3,0]],
   paint:({x,y,n,gap},s)=>['Gold = 2 × blue + 1',s.intro?'Compare the two counters':'Count '+(x+y)+' · scanner '+n+' · gap '+fix(gap),
     panel(63,95,285,255)+panel(452,95,285,255)+link(348,220,452,220,s.glide)+
     many(x,j=>cube(113+j%3*65,162+Math.floor(j/3)*63,54,Cyan))+
     many(y,j=>diamond(491+j%5*51,151+Math.floor(j/5)*68,26,Gold))],
   guide:[pick(0,'Does scanner total 15 have a whole-crate solution?','No, 3x must equal 14.','Yes, x = 5.','Yes, x = 4.','Four blue give 13 and five give 16. No integer count lies between.','Remove the fixed extra before dividing.')],
   transfer(i){
     const x=i+2,k=2+i%4,b=i%3+2;
     return specimen('A monitor reports y = '+k+'x + '+b+' and x + y = '+((1+k)*x+b)+'. Counts are whole.',
       number('Find x.',x,'items','Replace y, subtract '+b+' and divide by '+(k+1)+'.','Count the original x too.'),
       number('Find y.',k*x+b,'items','Use the first rule, then check the total.','Substitute your x into the monitor rule.'));
   },
   advanced(i){
     const x=i+3,b=i%5+1,n=7*x+3*b;
     return specimen('A rack uses y = 2x + '+b+' long parts and x short parts. Short parts occupy one slot and long parts three, so x + 3y = '+n+'.',
       number('Find the short-part count.',x,'parts','Substitute to get 7x + '+(3*b)+' = '+n+'.','Multiply the entire y expression by three.'),
       pick(i,'Could the same rules fill exactly one additional slot with whole parts?','No, totals jump by seven.','Yes, add one short part alone.','Yes, remove a long part.','Adding one short part forces two more long parts, using seven slots altogether.','Find the change when x rises by one.'));
   }
 });
 lesson('43',{
   title:'Room for two sensors',goal:'Intersect capacity constraints with nonnegative integer counts.',
   lines:['Two sensors compete for rack space.','Both use one mounting point.','One type needs twice as many cables.','Which loads satisfy both limits?'],
   prediction:pick(1,'There are six mounts and eight cables. X uses two cables and Y uses one. Do three X and three Y fit?','No, they need nine cables.','Yes, six mounts are enough.','No, they need seven mounts.','Even a load that fits one limit can violate another.','Check both resource totals.'),
   reason:pick(0,'Why are only some points of the shaded region possible loads?','Only nonnegative integer pairs represent whole sensors.','Only the corners are possible.','Only pairs with equal counts fit.','Continuous inequalities allow fractions. Sensor counts do not.','Think about a half sensor.'),
   controls:[ctl('x','Type X sensors',[0,1,2,3,4,5,6],'range'),ctl('y','Type Y sensors',[0,1,2,3,4,5,6],'range')],
   trials:[probe('Fit two X and four Y.',{x:2,y:4}),probe('Try three of each type.',{x:3,y:3}),probe('Try one X and six Y.',{x:1,y:6})],
   experiment({x,y}){
     const mounts=x+y,cables=2*x+y,ok=mounts<=6&&cables<=8;
     return result({x,y,mounts,cables,ok},[['Mounts · x + y',mounts+' of 6'],['Cables · 2x + y',cables+' of 8'],['Both constraints?',ok?'Yes':'No']],
       'The feasible region is the intersection of both closed half-planes in the first quadrant. The dots mark integer loads, including the boundary.','Find the point where both limits are exactly used, then test a point beyond each edge.');
   },
   film:[[1,0],[1,3],[2,1],[3,2]],
   paint:({x,y,ok},s)=>{
     const p=grid(6,6),a=s.intro?x*s.glide:x,b=s.intro?y*s.glide:y;
     return ['Type X →     Type Y ↑',s.intro?'Two limits, one rack':'('+x+', '+y+') · '+(ok?'Fits':'Over capacity'),
       p.chart+poly([[0,0],[4,0],[2,4],[0,6]].map(t=>p.pos(...t)),'#1a615dbd')+
       p.trace([[0,6],[6,0]],Cyan,5)+p.trace([[1,6],[4,0]],Gold,5,'10 8')+
       many(5,i=>many(1+Math.min(6-i,8-i*2),j=>dot(...p.pos(i,j),5,White)))+
       diamond(...p.pos(a,b),16,s.intro||ok?White:Rose)];
   },
   guide:[number('With two X, how many Y fit at most?',4,'sensors','Both constraints leave four for Y.','Subtract the X load from each capacity.')],
   transfer(i){
     const n=2+i%3,b=i+3,t=i%2;
     return specimen('X needs three wires and one mount. Y needs one of each. There are '+(n+b+t)+' mounts and '+(3*n+b+1-t)+' wires. Install '+n+' units of X first.',
       number('How many whole Y fit at most?',b,'sensors','The two remainders are '+(b+t)+' mounts and '+(b+1-t)+' wires. Use the smaller.','Compute each remainder before choosing.'),
       pick(i,'Which resource runs out first?',t?'Wires.':'Mounts.',t?'Mounts.':'Wires.','Both together.','The two remainders differ by one.','Test one additional Y.'));
   },
   advanced(i){
     const n=3+i,k=i%3+2;
     return specimen('Nonnegative whole counts obey x + y ≤ '+(k+n)+' and 2x + y ≤ '+(2*k+n)+'. Earn three points per X and two per Y.',
       number('What is the highest attainable score?',3*k+2*n,'points','Adding the limits bounds 3x + 2y by '+(3*k+2*n)+'. The load ('+k+', '+n+') attains it.','Add both inequalities and find a feasible equality case.'),
       number('How many X does that best load contain?',k,'sensors','Meeting the sum bound requires equality in both limits. Subtract their equations.','Both resources must be exhausted.'));
   }
 });
 lesson('44',{
   title:'Crossing the telemetry',goal:'Distinguish a single intersection, parallel lines and the same line written twice.',
   lines:['Two stations estimate the same position.','Their lines can cross just once.','Parallel tracks might never meet.','What if both tracks coincide?'],
   prediction:pick(2,'Over real x, compare y = 2x + 1 and y = 2x + 3. How many shared points?','None.','One.','Infinitely many.','Both rise at the same rate and stay two units apart.','Compare both slopes and offsets.'),
   reason:pick(1,'After eliminating both variables, what does 0 = 2 mean?','The equations are inconsistent.','The answer is (0, 2).','Both equations describe one line.','The contradiction cannot hold for any inputs.','Can any pair change a constant contradiction?'),
   controls:[ctl('slope','Second slope',[1,2,3]),ctl('base','Second intercept',[1,3,5])],
   trials:[probe('Choose slope one and intercept three.',{slope:0,base:1}),probe('Match slopes but keep the gap.',{slope:1,base:1}),probe('Also match the intercept.',{slope:1,base:0})],
   experiment({slope,base}){
     const m=slope+1,b=base*2+1,x=m===2?null:b===1?0:(b-1)/(2-m),kind=x!==null?'One':b===1?'Infinitely many':'None';
     return result({m,b,x,kind},[['First','y = 2x + 1'],['Second','y = '+m+'x + '+b],['Shared points',kind],['Single intersection',x===null?'No unique pair':'('+fix(x)+', '+fix(2*x+1)+')']],
       'These are real lines, including the portion outside the window. Distinct slopes give one solution. Equal slopes require comparing intercepts. The dashed trace overlays the solid one when they coincide.','Make the elimination row an identity, then a contradiction.');
   },
   film:[[0,1],[0,2],[1,2],[1,0]],
   paint:({m,b,x,kind},s)=>{
     const p=grid(5,20,-5,-15),t=-4+8*s.glide;
     return ['Solid  2x + 1   ·   Dashes  '+m+'x + '+b,s.intro?'Trace both lines':'Shared points · '+kind,
       p.chart+p.trace([[-5,-9],[5,11]],Cyan,8)+p.trace([[-5,-5*m+b],[5,5*m+b]],Gold,5,'13 10')+
       (s.intro?p.mark(t,m*t+b,Gold,'box'):x===null?'':p.mark(x,2*x+1,White))];
   },
   guide:[pick(0,'Two nonvertical equations both reduce to y = 2x + 1. How many real solutions?','Infinitely many.','Exactly one.','None.','Every point on that line satisfies both.','Test two different inputs and consider the rest.')],
   transfer(i){
     const m=i%3+2,b=i+3,d=i%3,x=i%5+2,a=d===0?m+1:m,c=d===0?b-x:d===1?b+1:b;
     const options=['One.','None.','Infinitely many.'];
     return specimen('Classify real solutions of y = '+m+'x + '+b+' and 2y = '+(2*a)+'x + '+(2*c)+'.',
       number('After dividing the second equation through, what is its slope?',a,'rise per unit','Divide both coefficients by two.','Make the coefficient of y one.'),
       pick(i,'How many ordered pairs solve the system?',options[d],options[(d+1)%3],options[(d+2)%3],d===0?'The slopes differ.':d===1?'The equal slopes have different intercepts.':'The normalized equations match.','Compare slopes first, then intercepts.'));
   },
   advanced(i){
     const m=i+2,b=3+i%4;
     return specimen('For real x and y, compare '+m+'x + y = '+b+' with kx + 3y = '+(3*b)+'.',
       number('Which k makes the second equation redundant?',3*m,'coefficient','Multiply the entire first row by three.','Match both variable coefficients and the total.'),
       pick(i,'Keep that k but increase the second total by one. What remains?','No solution.','One solution.','All points on the first line.','Subtracting three times the first equation gives 0 = 1.','Check consistency after eliminating both variables.'));
   }
 });

 // 05 • Nonlinear rules
 const arc=(p,h,lo,hi,color,width=6)=>p.trace(Array.from({length:81},(_,i)=>{
   const x=lo+i*(hi-lo)/80;return [x,(x-h)**2];
 }),color,width);
 lesson('51',{
   title:'The focus curve',goal:'Relate a quadratic in vertex form to its roots and the number of real solutions.',
   lines:['A lens slides along a rail.','Its error follows a square curve.','A horizontal beam marks our target.','How many positions meet that target?'],
   prediction:pick(1,'For real positions x, how many solve (x − 3)² = 4?','Two.','One.','Four.','The signed difference from 3 can be either 2 or −2.','Think of a distance on either side of the center.'),
   reason:pick(2,'When do the two positions merge?','At a target of zero.','At a target of one.','Whenever the center changes.','Only zero is its own opposite.','Find the lowest point of the square curve.'),
   controls:[ctl('center','Focus center',[3,2,4]),ctl('target','Target error',[1,4,0,-1])],
   trials:[probe('Center at three, target four.',{center:0,target:1}),probe('Lower the target to zero.',{center:0,target:2}),probe('Try a negative target.',{center:0,target:3})],
   experiment({center,target}){
     const h=[3,2,4][center],k=[1,4,0,-1][target],roots=k<0?[]:k===0?[h]:[h-Math.sqrt(k),h+Math.sqrt(k)];
     return result({h,k,roots},[['Equation','(x − '+h+')² = '+fix(k)],['Real positions',roots.join(', ')||'None'],['Distinct solutions',roots.length]],
       'The squared offset is an idealized error score. Both signs of a nonzero square root matter, and a real square cannot be negative. The graph shows the rail from 0 to 6.','Slide the target down through the vertex and count the intersections.');
   },
   film:[[0,2],[0,0],[1,0],[2,0]],
   paint:({h,k,roots},s)=>{
     const p=grid(6,16,0,-2),x=6*s.glide;
     return ['(x − '+h+')² = '+fix(k),s.intro?'Position →     Error ↑':'Positions · '+(roots.join(' and ')||'none'),
       p.chart+arc(p,h,0,6,Cyan)+p.trace([[0,k],[6,k]],Gold,4,'14 10')+
       (s.intro?p.mark(x,(x-h)**2,White):roots.map(r=>p.mark(r,k,Gold)).join(''))];
   },
   guide:[number('With center three and target four, what is the smaller position?',1,'rail units','3 − 2 = 1. The other position is 5.','Find the negative signed offset.')],
   transfer(i){
     const h=i+6,r=i%4+2;
     return specimen('Solve (x − '+h+')² = '+r*r+' over the reals.',
       number('Find the smaller root.',h-r,'units','Move '+r+' units left from '+h+'.','Square root the target, then subtract.'),
       number('How far apart are the roots?',2*r,'units','The vertex lies halfway between them.','Include the distance on both sides.'));
   },
   advanced(i){
     const h=i+3,r=h+2;
     return specimen('A travel time t must be nonnegative and satisfy t² − '+2*h+'t = '+(r*r-h*h)+'.',
       number('Find the only physically admissible time.',h+r,'s','Completing the square gives (t − '+h+')² = '+r*r+'. The positive solution is '+(h+r)+'.','Add the square of half the coefficient of t to both sides.'),
       pick(i,'Why discard the other root?','It is negative and outside the time domain.','It does not solve the equation.','A quadratic can never have two real roots.','The second root −2 solves the polynomial but violates the time condition.','Check both mathematics and context.'));
   }
 });
 lesson('52',{
   title:'The missing reading',goal:'Preserve a denominator restriction after cancellation and distinguish a hole from an asymptote.',
   lines:['A calibration ratio looks complicated.','Top and bottom share a factor.','A shorter rule fits most readings.','Which input still needs special attention?'],
   prediction:pick(1,'At x = 2, what is ((x − 2)(x + 3)) / (x − 2)?','Undefined.','5.','0.','The original denominator is zero, so the ratio is undefined.','Check the denominator before cancelling.'),
   reason:pick(2,'Why does cancellation have a condition?','It divides by the shared factor.','It always changes the slope.','It makes a zero divided by zero equal one.','A factor divided by itself gives one only when nonzero.','Ask when division by this factor is legal.'),
   controls:[ctl('hole','Excluded input h',[2,3,4]),ctl('input','Evaluate at x',[0,1,2,3,4,5,6],'range')],
   trials:[probe('Test x = 2 when h = 2.',{hole:0,input:2}),probe('Move one step to x = 3.',{hole:0,input:3}),probe('Move the exclusion to 3 too.',{hole:1,input:3})],
   experiment({hole,input:x}){
     const h=hole+2,d=x-h,n=d*(x+3),value=d===0?null:n/d;
     return result({h,x,d,n,value},[['Original ratio','(x − '+h+')(x + 3) / (x − '+h+')'],['Numerator',fix(n)],['Denominator',fix(d)],['Original value',value===null?'Undefined':value],['Unrestricted x + 3',x+3]],
       'First exclude x = h. Elsewhere, dividing by the common nonzero factor yields x + 3. The open circle is a removable hole, not a vertical asymptote.','Move the exclusion onto a working input and compare the two rules.');
   },
   film:[[2,0],[2,1],[2,2],[2,5]],
   paint:({h,x,value},s)=>{
     const p=grid(6,10),t=s.intro?x+.8*s.glide:x;
     return ['(x − '+h+')(x + 3) / (x − '+h+')',s.intro?'Inspect the denominator':value===null?'x = '+x+' · no value':'x = '+x+' · value '+value,
       p.chart+p.trace([[0,3],[6,9]],Cyan)+line(p.X(t),p.Y(0),p.X(t),p.Y(t+3),White,3,'8 8')+
       (s.intro||value!==null?p.mark(t,t+3,White,'box'):'')+p.mark(h,h+3,Gold,'open')];
   },
   guide:[number('At h = 3, which x is still excluded after simplification?',3,'input','The original denominator x − 3 vanishes there.','Use the original expression.')],
   transfer(i){
     const h=i+4,b=i%5+2;
     return specimen('Consider (x² − '+h*h+') / (x − '+h+'). Factor the numerator as a difference of squares.',
       number('Which x must be excluded?',h,'input','The denominator is zero at '+h+'.','Set the denominator equal to zero.'),
       number('What is the ratio at x = '+(h+b)+'?',2*h+b,'units','For allowed x the ratio is x + '+h+'.','Cancel only the matching factor.'));
   },
   advanced(i){
     const h=i+3,k=h+2;
     return specimen('A sensor maps x to (x − '+h+') / ((x − '+h+')(x − '+k+')). Both zeros of the denominator are excluded.',
       number('Where is the removable hole?',h,'x','Cancelling x − '+h+' leaves 1 / (x − '+k+'), finite at the excluded '+h+'.','Which factor is shared?'),
       number('Where is the vertical asymptote?',k,'x','Near '+k+' the remaining denominator approaches zero while the numerator stays one.','Which denominator factor remains?'));
   }
 });
 lesson('53',{
   title:'The echo multiplier',goal:'Recognize equal multiplicative steps and interpret a logarithm as the inverse exponent.',
   lines:['Each relay copies every incoming pulse.','The same multiplier acts each round.','Now we see the final count.','Can we recover the elapsed rounds?'],
   prediction:pick(1,'A single pulse doubles each round. How many rounds give eight pulses?','Three.','Four.','Eight.','Starting at one, the counts go 1, 2, 4, 8.','Count the transitions, not the entries.'),
   reason:pick(0,'In log₂(8), what are we looking for?','The exponent on 2 that gives 8.','Eight divided by two.','The square of eight.','A logarithm reverses exponentiation for positive arguments and a positive base other than one.','Read the question as two to what power.'),
   controls:[ctl('base','Copies per pulse',[2,3,4]),ctl('step','Round',[0,1,2,3,4],'range')],
   trials:[probe('Double for three rounds.',{base:0,step:3}),probe('Triple for three rounds.',{base:1,step:3}),probe('Rewind the tripler to zero.',{base:1,step:0})],
   experiment({base,step:t}){
     const b=base+2,n=b**t;
     return result({b,t,n},[['Start','1 pulse'],['Power',b+' ^ '+t],['Pulses',n],['Log base '+b+' of '+n,t+' rounds']],
       'One pulse starts the chain. Each pulse becomes b copies each round. Exponentiation gives the count and the matching logarithm recovers the exponent. Only whole rounds are simulated.','Compare a step forward with solving for the number of steps backward.');
   },
   film:[[1,0],[1,1],[1,2],[1,3]],
   paint:({b,t,n},s)=>['Copies per pulse · '+b,s.intro?'Round '+t:'Round '+t+' · '+n+' pulses',
     panel(59,88,682,270)+many(t+1,j=>{
       const x=134+j*133,y=297-152*b**(j-t);
       return rect(x-30,y,60,313-y,'#22716a',7,Cyan)+txt(x,y-12,b**j,White,29)+
         (j===t?diamond(x,335,10+6*s.glide,Gold):dot(x,335,6,Gray));
     })],
   guide:[number('What is the logarithm base three of 27?',3,'rounds','3 × 3 × 3 = 27.','Start at one and count triplings.')],
   transfer(i){
     const b=2+i%3,t=2+i%4,n=i+3;
     return specimen('A network starts at '+n+' pulses. Each round multiplies the pulse count by '+b+'. The final count is '+n*b**t+'.',
       number('Divide out the starting count. What factor remains?',b**t,'factor','The final count is '+n+' × '+b**t+'.','Normalize before applying the logarithm.'),
       number('How many rounds elapsed?',t,'rounds','The required exponent on '+b+' is '+t+'.','Express the factor as a power of the multiplier.'));
   },
   advanced(i){
     const t=i%5+2,b=i+2,n=2**t;
     return specimen('A beacon follows '+(b*n)+' × (1/2)^t = '+b+' with time in hours.',
       number('When is this level reached?',t,'h','The final fraction is 1 / '+n+', so halve '+t+' times.','Write the ratio as a power of one half.'),
       pick(i,'Can the same model reach zero at a finite real time?','No, every finite power stays positive.','Yes, after one more hour.','Yes, take a real logarithm of zero.','Real logarithms require positive arguments.','Compare getting close to zero with reaching zero.'));
   }
 });
 lesson('54',{
   title:'Ghosts in the signal',goal:'Choose a candidate growth law from a table, then test all reconstructed roots against the original positive model.',
   lines:['A sequence of readings survived transmission.','One model adds the same amount.','Another multiplies by equal factors.','Can a squared reading hide a sign?'],
   prediction:pick(2,'At steps zero, one and two the values are 3, 6, 12. Which rule fits all three?','Start at three, then double.','Start at three, then add three.','Start at three, then triple.','The successive ratios are two. The differences change.','Test the rule at step two.'),
   reason:pick(2,'The original model is strictly positive. What check is essential after solving for a squared reading?','Test each candidate in the original model.','Always keep both signs.','Always keep the smaller root.','Squaring erases the sign. A recovered negative value may fail the original condition.','Compare each root with the original range.'),
   controls:[ctl('law','Candidate',['3 + 3t','3 × 2^t','3 × 3^t']),ctl('root','Proposed reading at step three',['+24','−24','+12'])],
   trials:[probe('Use the doubling law and test +24.',{law:1,root:0}),probe('Try its opposite, −24.',{law:1,root:1}),probe('Test +12 against the additive law.',{law:0,root:2})],
   experiment({law,root}){
     const y=[24,-24,12][root],seq=[0,1,2,3].map(t=>[3+3*t,3*2**t,3*3**t][law]),fit=seq[2]===12,squared=y*y===576,valid=fit&&squared&&seq[3]===y;
     return result({seq,y,fit,squared,valid},[['Recorded steps 0 to 2','3, 6, 12'],['Candidate through step 3',seq.join(', ')],['Fits first three?',fit?'Yes':'No'],['Does y² = 576?',squared?'Yes':'No'],['Meets every condition?',valid?'Yes':'No']],
       'Test only the stated candidates. A finite table alone cannot establish a unique law in general. At step three both signs solve the squared equation but the original predicted value must agree too.','Reject a proposal that passes the squared check but fails the growth model.');
   },
   film:[[0,2],[0,0],[2,0],[2,1]],
   paint:({seq,y,valid},s)=>['Recorded   3     6     12',s.intro?'Check the next step':valid?'All checks pass':'A check failed',
     panel(38,104,724,231)+many(4,j=>chip(128+181*j,177,seq[j],Cyan,110))+
     many(3,j=>link(185+181*j,177,250+181*j,177,s.glide))+
     (s.intro?txt(400,291,['Recorded readings','Test an additive rule','Test a multiplier','y² = 576'][s.beat],Gold):txt(290,291,'Test reading y',White)+chip(556,279,fix(y),Gold))],
   guide:[pick(0,'Why reject −24 even though its square is 576?','The fitted positive model predicts +24.','Its square is negative.','The fitted model adds three.','The original formula at step three gives 3 × 8.','Check the fitted rule, not just the transformed equation.')],
   transfer(i){
     const n=i+2,k=i%2+2,x=n*k**3;
     return specimen('Steps 0, 1, 2 give '+n+', '+(n*k)+', '+(n*k*k)+'. Choose between adding a constant and multiplying by a constant. At step 3 a packet says y² = '+x*x+'.',
       pick(i,'Which rule fits?', 'Multiply by '+k+'.','Add '+n*(k-1)+'.','Multiply by '+(k+1)+'.','The ratio stays fixed across equal time steps.','Check transitions one and two.'),
       number('Which root also fits the original model?',x,'units','The fitted rule remains positive and gives '+x+'. The other root is negative.','Evaluate the model independently of the packet.'));
   },
   advanced(i){
     const n=i+2,k=i%3+2,x=n*k*k;
     return specimen('At times 0, 2 and 4 a positive signal is '+n+', '+x+' and '+n*k**4+'. Assume constant multiplication per time unit. A squared packet at time 1 gives y² = '+(n*k)**2+'.',
       number('Recover the positive multiplier for one time unit.',k,'factor','The two-unit factor is '+k*k+', so use its positive square root.','Check the spacing of the observations.'),
       number('Find the only admissible time-one value.',n*k,'units','The positive model predicts '+n*k+'. The negative candidate fails that model.','Apply the one-unit factor once.'));
   }
 });

 // 06 • Structure
 lesson('61',{
   title:'Switch the processors',goal:'Evaluate compositions in their stated order and carry intermediate restrictions forward.',
   lines:['Two processors change a sensor reading.','One adds a constant offset.','Another squares everything it receives.','Will swapping them preserve the reading?'],
   prediction:pick(1,'Let f(x) = x + 2 and g(x) = x². In g(f(x)), which acts first?','f.','g.','Either order.','The inside output becomes the outside input.','Trace the innermost parentheses.'),
   reason:pick(2,'Why can swapping these functions matter?','Only one order squares the shifted input.','Both orders always square the offset.','Functions ignore their inputs.','(x + 2)² differs from x² + 2 in general.','Expand both expressions before comparing.'),
   controls:[ctl('input','Input x',[0,1,2,-1,-2]),ctl('order','Processing order',['f then g','g then f'])],
   trials:[probe('Apply f then g at x = 2.',{input:2,order:0}),probe('Swap processors at x = 2.',{input:2,order:1}),probe('Keep g first at x = −2.',{input:4,order:1})],
   experiment({input,order}){
     const x=[0,1,2,-1,-2][input],y=order?x*x:x+2,z=order?y+2:y*y;
     return result({x,y,z,order},[['Composition',order?'f(g(x)) = x² + 2':'g(f(x)) = (x + 2)²'],['First output',fix(y)],['Final reading',z]],
       'The rightmost function acts first in composition notation. Each intermediate result must belong to the next domain. These two polynomial stages accept all real inputs.','Hold the input fixed while reversing the pipeline.');
   },
   film:[[0,0],[2,0],[1,0],[1,1]],
   paint:({x,y,z,order},s)=>[order?'f(g(x))':'g(f(x))',s.intro?'Follow the inner input first':'Final reading · '+z,relay(fix(x),order?'u²':'+ 2',fix(y),order?'+ 2':'u²',z,s)],
   guide:[number('If g acts first at −2, what final reading does f produce?',6,'units','First square −2 to get 4. Then add two.','Which output enters f?')],
   transfer(i){
     const x=i%5+1,b=i+3,k=i%4+2;
     return specimen('Let f(x) = x + '+b+' and g(x) = '+k+'x. Use x = '+x+'.',
       number('Evaluate g(f(x)).',k*(x+b),'units','Multiply the complete shifted reading by '+k+'.','Apply f before g.'),
       number('How much larger is g(f(x)) than f(g(x))?',(k-1)*b,'units','Subtract the two forms. The difference is '+(k-1)+' × '+b+'.','The terms containing x cancel.'));
   },
   advanced(i){
     const b=i+2,k=i%5+1;
     return specimen('Over the reals take f(x) = √(x − '+b+') and g(x) = 1 / (x − '+k+'). Inspect g(f(x)).',
       number('Which x inside the domain of f must now be removed?',b+k*k,'input','Set the intermediate square root equal to '+k+'. Then the outer denominator vanishes.','Exclude an intermediate output, not the same raw input.'),
       pick(i,'Is x = '+b+' itself allowed?','Yes, the intermediate zero is legal for g.','No, square roots cannot be zero.','No, g always excludes zero.','Here g(0) has denominator −'+k+', which is nonzero.','Evaluate both stages at the boundary.'));
   }
 });
 lesson('62',{
   title:'The two return paths',goal:'Restrict a squared-distance function to one branch to make its inverse single-valued.',
   lines:['A tracker reports squared distance.','One reading suggests two possible positions.','A gate can close either branch.','When will the return path be unique?'],
   prediction:pick(0,'Can y = (x − 3)² have a single-valued inverse over the whole real line?','No, different positions share a reading.','Yes, squaring is a function.','Yes, every reading is positive.','For example both 1 and 5 give 4.','Trace a horizontal line across both branches.'),
   reason:pick(2,'What does restricting x ≥ 3 guarantee?','Each nonnegative reading has exactly one allowed source.','Every negative reading becomes possible.','The range shrinks to zero.','The right branch is strictly increasing and covers all y ≥ 0.','Check which side of the center is retained.'),
   controls:[ctl('branch','Allowed positions',['All real x','x ≥ 3','x ≤ 3']),ctl('reading','Squared reading',[1,4,9,0])],
   trials:[probe('Find the sources of four on both branches.',{branch:0,reading:1}),probe('Keep only x ≥ 3.',{branch:1,reading:1}),probe('Keep only x ≤ 3.',{branch:2,reading:1})],
   experiment({branch,reading}){
     const y=[1,4,9,0][reading],r=Math.sqrt(y),sources=branch?[branch===1?3+r:3-r]:y?[3-r,3+r]:[3];
     return result({branch,y,sources},[['Possible sources',sources.join(', ')],['Inverse on whole range?',branch?'Yes':'No'],['Inverse rule',['Two branches','3 + √y','3 − √y'][branch]]],
       'A unique source at just the vertex does not prove an inverse on all outputs. An inverse function requires exactly one allowed source for every member of the range. The window shows x from 0 to 6.','Keep the reading fixed while choosing each branch. Then try zero without a gate.');
   },
   film:[[0,0],[0,1],[2,1],[1,0]],
   paint:({branch,y,sources},s)=>{
     const p=grid(6,9),x=branch===1?3+3*s.glide:branch===2?3-3*s.glide:6*s.glide;
     return ['y = (x − 3)² · '+['all x','x ≥ 3','x ≤ 3'][branch],s.intro?'Trace a return path':'Possible x · '+sources.join(' and '),
       p.chart+arc(p,3,0,3,branch===1?'#355069':Cyan)+arc(p,3,3,6,branch===2?'#355069':Cyan)+p.trace([[0,y],[6,y]],Gold,4,'12 8')+
       sources.map(r=>p.mark(r,y,Gold)).join('')+(s.intro?p.mark(x,(x-3)**2,White,'box'):'')];
   },
   guide:[number('What x returns a reading of four on the left branch?',1,'units','3 − √4 = 1.','Choose the source no greater than three.')],
   transfer(i){
     const h=i+6,r=i%4+2,right=i%2;
     return specimen('The rule y = (x − '+h+')² is restricted to x '+(right?'≥ ':'≤ ')+h+'.',
       pick(i,'Which inverse is valid?',h+(right?' + ':' − ')+'√y',h+(right?' − ':' + ')+'√y','√(y + '+h+')','The sign selects the allowed branch.','Compare the candidate inverse with the original domain.'),
       number('Recover x for y = '+r*r+'.',right?h+r:h-r,'units','Move '+r+' from the center in the allowed direction.','Substitute into your chosen inverse.'));
   },
   advanced(i){
     const h=i+4,n=i%5+3;
     return specimen('Restrict y = (x − '+h+')² to '+(h+1)+' ≤ x < '+(h+n)+'. The inverse uses the right branch.',
       number('What is the upper boundary of the inverse domain?',n*n,'units','The largest limiting offset is '+n+', with square '+n*n+'.','Map the original endpoints forward.'),
       pick(i,'Which readings can be inverted?','Include the lower boundary only.','Include both boundaries.','Include the upper boundary only.','The original left endpoint is included, while the right one is excluded.','Preserve endpoint inclusion on this increasing branch.'));
   }
 });
 lesson('63',{
   title:'The pivot family',goal:'Identify what stays fixed in a parameter family and isolate the exceptional parameter before division.',
   lines:['A calibration line pivots around one point.','A dial sets the slope.','A reference beam stays perfectly level.','When could every reading agree?'],
   prediction:pick(0,'For y = a(x − 2) + 3, which point lies on every member?','(2, 3)','(0, 3)','(3, 2)','Setting x to two removes the entire adjustable term.','Which x makes the coefficient of a zero?'),
   reason:pick(0,'Why inspect a = 0 separately when solving a(x − 2) = c?','Division by a would be undefined.','Zero gives the steepest line.','The offset must also vanish.','The left side is identically zero. Either every x works or none do.','Evaluate the unsimplified equation at zero gain.'),
   controls:[ctl('gain','Slope parameter a',[-2,-1,0,1,2],'range'),ctl('level','Reference level',[3,5,1])],
   trials:[probe('Make the line horizontal at reference three.',{gain:2,level:0}),probe('Raise the reference to five.',{gain:2,level:1}),probe('Use slope two at reference five.',{gain:4,level:1})],
   experiment({gain,level}){
     const a=gain-2,k=[3,5,1][level],x=a===0?null:2+(k-3)/a,kind=x!==null?'x = '+fix(x):k===3?'All real x':'No real x';
     return result({a,k,x,kind},[['Family','y = '+fix(a)+'(x − 2) + 3'],['Reference',k],['Matches',kind],['Height at x = 2',3]],
       'Each value of a fixes one line. All lines pass through the same pivot. When a is nonzero, solve by division. When zero, compare the two constant heights.','Hold the reference still and turn the slope through zero.');
   },
   film:[[0,1],[1,1],[3,1],[4,0]],
   paint:({a,k,x,kind},s)=>{
     const p=grid(4,7,0,-1),m=s.intro?a+(a===-2?1:-1)*(1-s.glide):a;
     return [s.intro?'y = a(x − 2) + 3':'a = '+fix(a)+' · reference '+k,s.intro?'Turn the gain dial':kind,p.chart+
       p.trace([[0,3-2*m],[4,3+2*m]],Cyan,8)+p.trace([[0,k],[4,k]],Gold,5,'13 8')+p.mark(2,3,White,'open')+
       (!s.intro&&x!==null?p.mark(x,k,Gold,'box'):'')];
   },
   guide:[pick(1,'With a = 0 and reference 5, what solves the equation?','No real x.','Only x = 2.','Every real x.','The family member is y = 3 everywhere.','Compare constants directly.')],
   transfer(i){
     const h=i+3,b=i%5+2,k=i%4+1;
     return specimen('For y = a(x − '+h+') + '+b+', choose a line through ('+(h+2)+', '+(b+2*k)+').',
       number('Which slope a works?',k,'rise per unit','From the fixed pivot the rise is '+(2*k)+' over two units.','Subtract the fixed height and divide by the offset.'),
       number('At which x do all family members share a height?',h,'units','The multiplier of a vanishes at x = '+h+'.','Find the pivot independently of the chosen point.'));
   },
   advanced(i){
     const b=i+4,k=2+i%4;
     return specimen('For real x compare y = ax + '+b+' and y = '+k+'x + '+(b+1)+'. Now require x ≥ 0.',
       number('Which slope a makes any intersection impossible even without the restriction?',k,'rise per unit','Equal slopes leave a constant separation of one.','Look for division by zero.'),
       pick(i,'For which a does an allowed crossing exist?','a > '+k,'a ≥ '+k,'a < '+k,'A crossing requires x = 1 / (a − '+k+'). It must be positive.','Consider the sign of the denominator and exclude zero.'));
   }
 });
 lesson('64',{
   title:'The meter at the seam',goal:'Validate a piecewise tariff at its boundary and decide whether each bill identifies one usage level.',
   lines:['The meter changes rates after four hours.','A fee can shift the second tier.','Some bills may disappear or repeat.','Can we reconstruct usage from every bill?'],
   prediction:pick(0,'For 0 ≤ h ≤ 4 charge 2h. For h > 4 charge 8 + 3(h − 4). Which tier sets the bill at four hours?','The first only.','The second only.','Both rules are required.','The first interval includes four. The second starts strictly after it.','Inspect the endpoint symbols.'),
   reason:pick(1,'With each tier strictly increasing, what else is needed for an inverse on the attainable bills?','The two output ranges must not overlap.','There must be no jump in price.','Both slopes must match.','Overlap gives two usage levels for one bill. A gap alone removes unattainable bills from the range.','Distinguish two possible sources from no source.'),
   controls:[ctl('shift','Tier adjustment in credits',[0,-2,2]),ctl('bill','Bill to trace in credits',[6,7,8,9,10,11,12],'range')],
   trials:[probe('Trace eight credits on the continuous tariff.',{shift:0,bill:2}),probe('Keep eight with a two-credit discount.',{shift:1,bill:2}),probe('Trace nine after a two-credit surcharge.',{shift:2,bill:3})],
   experiment({shift,bill}){
     const j=[0,-2,2][shift],y=6+bill,sources=[];
     if(y<=8)sources.push(y/2);
     if(y>8+j)sources.push(4+(y-8-j)/3);
     return result({j,y,sources},[['First tier','2h for 0 ≤ h ≤ 4'],['Second tier',(8+j)+' + 3(h − 4) for h > 4'],['Matching hours',sources.length?sources.map(fix).join(' or '):'None'],['Inverse on attainable bills?',j<0?'No · overlap':'Yes']],
       'Time is continuous and nonnegative. The first range is [0, 8]. The second is open at '+(8+j)+' and extends upward. A gap does not prevent inversion on attained bills. Hours are shown to three decimals.','Use the open and closed endpoints to check a shared bill and a missing one.');
   },
   film:[[0,0],[2,0],[1,0],[2,2]],
   paint:({j,y,sources},s)=>{
     const p=grid(7,20),x=s.beat*1.5+s.glide*2;
     return ['Hours →     Credits ↑',s.intro?'Check the tier boundary':y+' credits · '+(sources.length?sources.map(fix).join(' or ')+' h':'no bill'),
       p.chart+p.trace([[0,0],[4,8]],Cyan)+p.trace([[4,8+j],[7,17+j]],Gold,6)+
       p.mark(4,8+j,Gold,'open')+dot(...p.pos(4,8),7,Cyan,'#051529')+
       (s.intro?p.mark(x,x<=4?2*x:8+j+3*(x-4),White,'box'):p.trace([[0,y],[7,y]],White,3,'8 8')+sources.map(r=>p.mark(r,y,White,'box')).join(''))];
   },
   guide:[pick(0,'Does a two-credit surcharge break the inverse on bills that actually occur?','No, the ranges are disjoint.','Yes, any jump prevents inversion.','Yes, eight credits has two sources.','The gap (8, 10] is outside the attained range. Each actual bill still has one source.','Test a missing bill separately from a duplicate bill.')],
   transfer(i){
     const h=i+3,k=2*h,discount=i%2,b=k+(discount?-2:2),n=k+(discount?-1:1);
     return specimen('Use 2h credits through '+h+' hours inclusive. For later times use '+b+' + 2(h − '+h+'). Time is real and nonnegative.',
       number('How many usage levels produce '+n+' credits?',discount?2:0,'levels','The first range ends at '+k+' inclusive. The second starts above '+b+'.','Check membership in both output ranges.'),
       pick(i,'Can we invert this rule on its actual range?',discount?'No, the ranges overlap.':'Yes, the ranges are disjoint.',discount?'Yes, both slopes are positive.':'No, a gap forbids inversion.','No, a piecewise rule never has an inverse.','Each piece is one-to-one. Shared outputs across pieces are the remaining obstacle.','Count the sources of a bill in the overlap or gap.'));
   },
   advanced(i){
     const h=3+i,k=i%4+2,b=h*k;
     return specimen('First charge '+k+'h through hour '+h+' inclusive. Afterward charge a + 3(h − '+h+'). Both real tiers must rise, and usage starts at zero.',
       number('Find the smallest a that gives every attained bill just one source.',b,'credits','The first tier includes '+b+'. The second starts strictly above a, so a must be at least '+b+'.','Compare the end of the first range with the open start of the second.'),
       pick(i,'Also require every nonnegative bill to occur. What is necessary?','a equals the first tier’s last charge.','a exceeds the first tier’s last charge.','a is below the first tier’s last charge.','A smaller a repeats bills. A larger a skips bills. Equality joins the ranges without sharing the boundary.','Combine the no-gap and no-overlap conditions.'));
   }
 });
})(typeof window==='undefined'?globalThis:window);
