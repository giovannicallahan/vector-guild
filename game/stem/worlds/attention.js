/* Attention · U13-P02. Original interactive classroom models.
   Fictional scenarios and illustrative data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 const value=(ask,n,why,clue='Use the stated reference units.')=>N(ask,n,'integer',why,clue);
 const count=(ask,n,unit,why,clue='Check the units and the stated assumptions.')=>N(ask,n,unit,why,clue);
 const make=(ask,correct,b,c,why,clue='Follow the rule shown in the workshop.')=>[ask,correct,b,c,why,clue];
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
   const id='U13-P02-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='atpanel'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#493556"/><stop offset=".57" stop-color="#161e39"/><stop offset="1" stop-color="#070f24"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(29,j=>disk([370+j*43%260,55+j*71%231],1+j%2,'#35526f','none'))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Attention',lines,controls,trials,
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
 const yes=(q,a,b,c,why,hint)=>[q,a,b,c,why,hint];
 const ms=(ask,n,why,clue='Check which condition provides the reference time.')=>count(ask,n,'ms',why,clue);
 const tally=(ask,n,why,clue='Count each observation once.')=>count(ask,n,'records',why,clue);
 const pct=(ask,n,why)=>count(ask,n,'percentage points',why,'Subtract percentages using the reference rate.');
 const sim='Fictional records. The activity is untimed and collects no performance or health data. ';
 const log=sim+'Times are means in milliseconds for correct responses. ';
 const caseOf=(scene,first,second,reason,round,hard)=>work(scene,first,...(hard?[second]:[]),reason(round));
 const reason=(...q)=>i=>Q(i,...q);
 const order=[[0,0],[1,0],[2,0],[2,1]];
 const pair=[[0,0],[0,1],[1,1],[2,1]];
 const frame=()=>rect(29,73,330,207,14,K,D,2);
 const tidy=(name,n,t,m,p)=>status(name,n,t,m,p);
 const point=(x,y,r=17,t=0,p=0,fill=T)=>{
   const body=t===0?disk([x,y],r,fill,W):t===1?path('M'+xy([x,y-r-2])+'l'+xy([r+2,r+2])+'l'+xy([-r-2,r+2])+'l'+xy([-r-2,-r-2])+'Z',W,2,fill):
     path('M'+xy([x,y-r])+'l'+xy([r,r*1.9])+'h-'+2*r+'Z',W,2,fill);
   return body+(p>0?disk([x,y],r+7+p*4,'none',A,2):'');
 };
 const shapes=['Circle','Diamond','Triangle'];
 const marks=(data,p,single=-1,highlight=-1)=>frame()+data.map((t,j)=>{
    const x=74+80*(j%4),y=110+66*Math.floor(j/4),on=j===single;
    return point(x,y,on?20:15,t,j===highlight?.4+.6*p:0,on?A:'#498bb5')+
      (on?repeat(4,k=>group(x,y,seg([0,-25],[0,-28-p*3],A,3),1,90*k)):'');
 }).join('');

 const glyphs=[0,1,0,2,1,1,0,0,2,0,2,0];
 const role=ctrl('Target shape',...shapes);
 const selectQ=reason('What determines whether a mark is a target?', 'The current search instruction','Whichever mark is largest','The most frequent mark','The task defines which features count. The same display can support different targets.');
 const otherQ=reason('What qualifies as a distractor in this task?', 'A visible item that fails the target rule','Any difficult target','Only items sharing the target color','Distractors belong to the display but fail the current selection rule.');
 const salientQ=reason('Which claim is supported by a conspicuous mark?', 'It differs visibly from its neighbors.','It drew every observer’s first glance.','It must be the target.','A display reveals feature contrast. Where someone actually looked needs separate evidence.');
 const irrelevantQ=reason('How should a bright singleton be classified?', 'Check its features against the current task.','Always select it first.','Always ignore it.','A conspicuous object might or might not match a goal. Test relevance explicitly.');
 lesson(11,'Name the target','Distinguish the target template from the objects that match it.',
  'A search begins with a goal.|Count only the shapes matching that goal.|Now change the shape you seek.|The same marks support different answers.',
  make('If the rule changes, can the target count change?', 'Yes, if different sets qualify.','No, the picture stays fixed.','Only when the picture moves.','A template is the current description of what to find.'),
  make('How would you compare two rules?', 'Hold the marks fixed.','Move every mark.','Count the largest mark twice.','A fixed display isolates the rule change.'),
  [role,ctrl('Display','Full','Without bottom row')],seq,
  sim+'Every mark matching the named shape is a target. Match the three shapes by their outlines. The cropped display keeps the first two rows.',
  'Keep the display fixed and change the template. Then hide a row. Explain which change affected the rule and which affected the display.',
  (a,b,p)=>{
    const set=glyphs.slice(0,b?8:12),n=set.filter(x=>x===a).length;
    return instrument('Find every '+shapes[a].toLowerCase(),marks(set,p,-1,set.indexOf(a))+tidy('Targets',n,'All marks',set.length,p),
     'Ring shows one match',[['Rule',shapes[a]],...shapes.map((x,k)=>[x,set.filter(j=>j===k).length]),['Target count',n],['All marks',set.length]]);
  },
  [tally('The top two rows contain four circles, three diamonds and one triangle. How many targets for the diamond rule?',3,'Select only diamonds.'),selectQ(0)],
  (i,h)=>{
    const a=7+i,b=i%6+2,c=a+b,d=i%2;
    return caseOf('A summary lists '+a+' rings, '+b+' squares and '+c+' stars. Select all '+(d?'stars':'rings')+'.',
      tally('How many targets?',d?c:a,'Use the requested category only.'),tally('How many fail the rule?',d?a+b:b+c,'Add the other two categories.'),selectQ,i,h);
  });
 lesson(12,'What stays in the background?','Separate the distractor count from the entire set size.',
  'Look for circles in the display.|The other marks are called distractors.|Extra distractors enlarge the search set.|Target count can still stay fixed.',
  make('What happens when only distractors are added?', 'Set size grows.','Targets must disappear.','Search time must double.','Set size counts every item, including distractors.'),
  make('How would you separate target count from set size?', 'Keep target count fixed while adding other marks.','Change the target rule each time.','Count targets twice.','Only one count needs to change.'),
  [ctrl('Set size',6,9,12),ctrl('Circles',1,2)],order,
  sim+'Only circles qualify. Set size is the count of all items, including matches. The remaining marks are distractors. This card contains no response times.',
  'Keep the circle count fixed as the display grows. Then change the circle count at the same total. Identify what each comparison controls.',
  (a,b,p)=>{
   const n=6+3*a,t=b+1;
   return instrument('Select circles',marks(range(n,j=>j===4||b&&j===2?0:1+j%2),p,-1,4)+tidy('Circles',t,'Distractors',n-t,p),
     n+' items in the set',[['All marks',n],['Targets',t],['Distractors',n-t]]);
  },
  [tally('A set has nine marks including two targets. How many distractors?',7,'Include the targets in set size, then subtract them.'),otherQ(0)],
  (i,h)=>{
    const t=i%4+1,n=t+i+5,d=i%5+2;
    return caseOf('A log has '+n+' visible marks, including '+t+(t===1?' match.':' matches.')+(h?' Another '+d+' nonmatches appear.':''),
      tally('Initial distractors?',n-t,'Subtract the matches from the total.'),tally('Final set size?',n+d,'The new marks join the full set.'),otherQ,i,h);
  });
 lesson(13,'When one item stands out','Recognize local feature contrast without claiming to know where a person looked.',
  'A single shape can stand out.|Compare its outline against nearby marks.|A larger mark adds another contrast.|Contrast alone cannot reveal a glance.',
  make('Can an item look distinctive for multiple reasons?', 'Yes, size and shape can both differ.','No, only color matters.','Only if every mark looks identical.','Several features can vary independently.'),
  make('What would establish where someone looked first?', 'An observation of their gaze','A count of triangles','A label naming the task','Feature differences alone do not record a glance.'),
  [ctrl('Focal shape',...shapes),ctrl('Focal treatment','Standard','Enlarged and bright')],seq,
  sim+'A singleton is the lone item with a given feature. All surrounding marks are standard blue circles. Here we count only shape and the combined size-and-brightness treatment as two display differences.',
  'Compare an ordinary circle, a diamond and an enlarged bright diamond. Describe which properties differ and which behavior remains unknown.',
  (a,b,p)=>{
    const contrast=Number(a!==0)+b;
    return instrument('Compare the middle row',marks(range(12,j=>j===5?a:0),p,b?5:-1)+tidy('Shape',shapes[a],'Differences',contrast,p),
      'Middle row   ·   second mark',[['Focal shape',shapes[a]],['Larger and bright',bool(b)],['Shape differs',bool(a)],['Feature differences',contrast]]);
  },
  [count('A circle among circles alone has the larger bright treatment. How many of the two coded properties differ?',1,'properties','Only treatment differs. Shape is shared.'),salientQ(0)],
  (i,h)=>{
    const a=5+i,b=3+i%5,c=a+b;
    return caseOf('Distinct displays contain '+a+' shape-only singletons, '+b+' treatment-only singletons and '+c+' singletons differing on both properties.',
      tally('How many differ in shape?',a+c,'Include both groups with shape contrast.'),tally('How many differ in exactly one property?',a+b,'Combine the two single-property groups.'),salientQ,i,h);
  });
 lesson(14,'The bright decoy','Decide when a striking feature belongs to the target and when it is irrelevant.',
  'One large mark shines above its neighbors.|Read the target rule before choosing.|A bright diamond can be irrelevant.|A new goal changes its role.',
  make('Can a distinctive item be irrelevant?', 'Yes, if its shape fails the current rule.','No, it must matter.','Only when no other marks exist.','Relevance and visual prominence answer different questions.'),
  make('Which comparison keeps prominence fixed?', 'Change only the target instruction.','Hide the bright mark.','Enlarge all objects.','The object stays fixed when only the instruction changes.'),
  [role,ctrl('Bright mark','Diamond','Triangle')],seq,
  sim+'Select every item with the target shape. A larger bright item is unique in treatment. The task never asks for brightness itself.',
  'Track the same bright diamond while switching the target rule. Switch the bright shape while keeping the rule. Classify the bright object each time.',
  (a,b,p)=>{
    const set=glyphs.slice();set[5]=b+1;
    const relevant=a===b+1,n=set.filter(x=>x===a).length;
    return instrument('Target   ·   '+shapes[a],marks(set,p,5)+tidy('Bright shape',shapes[b+1],'Bright role',relevant?'Target':'Distractor',p),
      n+' shape matches',[['Rule',shapes[a]],['Bright shape',shapes[b+1]],['Bright matches',bool(relevant)],['All matches',n]]);
  },
  [Q(2,'Find triangles. The only bright item is a diamond. Which role fits it?', 'Distinctive distractor','Target','Absent item','The diamond draws visual contrast but misses the triangle rule.'),irrelevantQ(0)],
  (i,h)=>{
    const a=i+4,b=2+i%4,c=a+b,t=i%2;
    return caseOf('Each card has one bright mark. Across cards, '+a+' are rings, '+b+' are squares and '+c+' are stars. The rule selects '+(t?'rings':'stars')+'.',
      tally('How many bright marks fail the rule?',t?b+c:a+b,'Add the counts of the other shapes.'),tally('How many qualify?',t?a:c,'Include only the requested shape.'),irrelevantQ,i,h);
  });


 const cueV=reason('What makes a directional cue valid?', 'It points toward the eventual target.','It produces a fast answer.','It points left.','Validity compares two locations. A slow but correctly cued response is still a valid-cue trial.');
 const cueI=reason('How can a misleading cue matter?', 'Attention may need to shift to another location.','It changes the target into a distractor.','It forces an incorrect response.','A location mismatch can require reorienting. The response can still be correct.');
 const cueN=reason('Why give the neutral trial a warning too?', 'It matches the alert while withholding direction.','It makes every warning spatially correct.','It removes response time.','A timing warning may change readiness independently of a spatial cue.');
 const cueC=reason('What does the invalid-minus-valid gap alone establish?', 'Total separation, with the split unknown','The benefit alone','The cost alone','The same gap can arise from several neutral reference times. Compare each direction against the neutral baseline.');
 const side=ctrl('Target','Left','Right');
 const arrow=(dir,p)=>group(194,125,seg([-28,0],[25,0],A,6)+path('M9 -15L26 0L9 15',A,5)+disk([-28+52*p,0],5,W,K,1),1,dir?0:180);
 function orient(dir,b,p,caption){
   return frame()+repeat(2,j=>rect(48+218*j,91,73,68,6,D)+rect(48+218*j,179,73,68,6,D)+(j===b?point(84+218*j,213,15,1,p):''))+
     (dir===2?path('M181 115L167 128L181 141M168 128H220M207 115L221 128L207 141',A,4):arrow(dir,p))+label(194,106,'Cue',B,17)+label(194,221,'Target',W,19)+label(194,271,caption,T,18);
 }
 const cueTime=ctrl('Reference',360,400,440);
 const cueNote=log+'A direction appears first, then a target on the left or right. A neutral double arrow warns of the same onset without pointing to a particular side. Validity refers to the spatial cue, independently of response accuracy.';
 lesson(21,'Check where it points','Match the cue location with the subsequent target before interpreting its time.',
  'An arrow suggests a location first.|Now locate the diamond below.|Matching sides make a cue valid.|Slow responses can still follow valid cues.',
  make('Can a slow trial have a valid cue?', 'Yes, if the locations agree.','Only if the response was wrong.','No, validity means fast.','The label describes the cue-target relation.'),
  make('What evidence would you compare?', 'Direction and target side','Time and font size','Confidence and age','The direction must predict the location.'),
  [ctrl('Cue','Left','Right','Neutral'),side],seq,cueNote,
  'Observe a right cue with the target on each side. Switch to a neutral warning. Decide whether the observed time alone identifies the cue type.',
  (a,b,p)=>{
    const kind=a===2?'Neutral':a===b?'Valid':'Invalid',time=a===2?400:a===b?370:440;
    return instrument('First the cue, then the target',orient(a,b,p,kind)+tidy('Cue class',kind,'Time',time+' ms',p),
      'Target   ·   '+side.options[b],[['Cue',['Left','Right','Neutral'][a]],['Target',side.options[b]],['Class',kind],['Mean (ms)',time]]);
  },
  [Q(1,'Right cue, right target, slow answer. Classify the cue.', 'Valid','Invalid','Neutral','Both locations match.'),cueV(0)],
  (i,h)=>{
    const l=8+i,r=5+i%6,x=3+i%5;
    return caseOf('Directional log. Left cue with left target '+l+' times, right with right '+r+' times, opposite sides '+x+' times.',
      tally('Valid cues?',l+r,'Both same-side pairings count.'),tally('Total directional trials?',l+r+x,'Add matching and mismatching trials.'),cueV,i,h);
  });
 lesson(22,'When the arrow misleads','Estimate a cue cost against a matched neutral reference.',
  'Sometimes the target appears opposite the arrow.|A shift may then be needed.|Compare this delay against neutral trials.|Keep the warning and response matched.',
  make('Can a correct answer follow an invalid cue?', 'Yes, the cue can misdirect without forcing an error.','No, every invalid cue means a mistake.','Only if the cue is neutral.','The cue does not determine the answer.'),
  make('Which reference helps estimate extra delay?', 'A matched nondirectional warning','The fastest trial anywhere','A different response device','Compare similar tasks with and without directional misguidance.'),
  [ctrl('Extra ms',10,35,60),side],order,cueNote+' The matched neutral mean is 400 ms. Cost equals the invalid mean minus this neutral mean.',
  'Compare the three delays at the same target side. Then switch sides. Explain why the comparison does not reveal a unique mental mechanism.',
  (a,b,p)=>{
   const n=10+25*a;
   return instrument('Invalid cue   ·   neutral 400 ms',orient(1-b,b,p,'Opposite sides')+tidy('Invalid',400+n+' ms','Cost',n+' ms',p),
    'Target   ·   '+side.options[b],[['Cue',side.options[1-b]],['Target',side.options[b]],['Neutral (ms)',400],['Invalid (ms)',400+n],['Cost (ms)',n]]);
  },
  [ms('Invalid 435 ms, neutral 400 ms. Cost?',35,'Subtract neutral from invalid.'),cueI(0)],
  (i,h)=>{
    const a=340+i,d=10+i%41,x=a+d,k=i%8+4;
    return caseOf('Neutral trials average '+a+' ms and invalid trials '+x+' ms.'+(h?' A second invalid condition takes another '+k+' ms with the same neutral time.':''),
      ms('Original cost?',d,'Take invalid minus neutral.'),ms('Second cost?',d+k,'Keep neutral fixed while increasing the invalid time.'),cueI,i,h);
  });
 lesson(23,'A warning without direction','Choose a reference that keeps the timing alert comparable.',
  'Two arrows warn without favoring either side.|This warning still provides timing information.|Removing it changes the comparison.|Check what the baseline actually controls.',
  make('Could a warning change readiness?', 'Yes, even without a preferred side.','Only an arrow pointing right can help.','Never, only color matters.','Alerting and orienting can influence the same response.'),
  make('How would you isolate directional information?', 'Retain the timing cue in both conditions.','Remove the entire display.','Switch response hands.','Keep the timing information comparable.'),
  [cueTime,ctrl('Reference type','Neutral','No warning')],seq,
  log+'A neutral warning gives the same onset information as a directional cue. The no-warning reference adds 30 ms in these examples. The valid-cue mean is 20 ms below the neutral reference.',
  'Compare the valid mean against each reference at 400 ms. Explain how a missing timing alert changes the interpretation of the gap.',
  (a,b,p)=>{
    const n=360+40*a;
    return instrument('Compare the same valid trials',orient(2,1,p,'Neutral illustration')+tidy('Reference',n+30*b+' ms','Valid',n-20+' ms',p),
      (b?'No warning':'Neutral')+' gap   ·   '+(20+30*b)+' ms',[['Compared with',b?'No warning':'Neutral'],['Neutral (ms)',n],['Reference (ms)',n+30*b],['Valid (ms)',n-20],['Gap (ms)',20+30*b]]);
  },
  [ms('Neutral 400, no warning 430, valid 380 ms. Matched directional benefit?',20,'Use the neutral timing alert as the reference.'),cueN(0)],
  (i,h)=>{
    const v=280+i,n=v+i%32+10,w=n+15+i%13;
    return caseOf('Matched response times. Valid '+v+' ms, neutral warning '+n+' ms, no warning '+w+' ms.',
      ms('Directional benefit against neutral?',n-v,'Subtract valid from neutral.'),ms('Additional gap from using no warning?',w-n,'The valid time cancels when comparing the gaps.'),cueN,i,h);
  });
 const strips=(names,values,max,p,colors=[T,A,V],suffix='')=>frame()+names.map((name,j)=>{
   const y=92+192*(j+.35)/names.length;
   return label(96,y+5,name,W,17)+rect(156,y-12,122*values[j]/max,24,3,colors[j])+
      disk([156+122*values[j]/max*p,y],4,W,K,1)+label(316,y+6,values[j]+suffix,W,19);
 }).join('');
 lesson(24,'Split the cueing gap','Separate the valid-cue benefit and the invalid-cue cost.',
  'The outer times show total separation.|Locate the neutral time between them.|One difference estimates a cueing benefit.|The other measures a possible cost.',
  make('Can identical total gaps hide different splits?', 'Yes, the neutral time can move.','No, the two halves must match.','Only when accuracy is zero.','Both components share a reference.'),
  make('What can be checked by addition?', 'Benefit plus cost gives the total gap.','Benefit plus cost gives accuracy.','All three times are identical.','Opposite signs cancel the neutral reference.'),
  [ctrl('Neutral ms',380,400,420),ctrl('Invalid ms',440,460)],seq,
  log+'Matched warnings and responses. Benefit = neutral minus valid. Cost = invalid minus neutral. Their sum equals invalid minus valid. These numbers describe group means.',
  'Hold the endpoints still and change the neutral reference. Then change the invalid time. Find two examples with the same total and different costs.',
  (a,b,p)=>{
    const n=380+20*a,k=440+20*b;
    return instrument('Correct responses   ·   ms',strips(['Valid','Neutral','Invalid'],[360,n,k],500,p)+tidy('Benefit',n-360+' ms','Cost',k-n+' ms',p),
     'Total separation   ·   '+(k-360)+' ms',[['Valid (ms)',360],['Neutral (ms)',n],['Invalid (ms)',k],['Benefit (ms)',n-360],['Cost (ms)',k-n]]);
  },
  [ms('Valid 360, neutral 420, invalid 440 ms. Benefit?',60,'Use neutral minus valid.'),ms('Using those same means, what is the cost?',20,'Subtract neutral from invalid.'),cueC(0)],
  (i,h)=>{
    const v=275+i,n=v+7+i%19,j=n+12+i%23;
    return work('Same task and warning. Valid '+v+' ms, neutral '+n+' ms, invalid '+j+' ms.',
     ms('Benefit?',n-v,'Neutral minus valid.'),ms('Cost?',j-n,'Invalid minus neutral.'),...(h?[ms('Total gap?',j-v,'Compare the two directional cues directly.')]:[]),cueC(i));
  });

 const per=(n,ask='Time change per added item?')=>count(ask,n,'ms per item','Divide the change in mean correct time by the number of extra items.','Use the endpoint differences in time and set size.');
 const sizeQ=reason('How many items does set size include?', 'All visible search items, including the target','Only distractors with a shared feature','Only marks chosen correctly','Both the target and distractors occupy positions in the search array.');
 const featureQ=reason('What does a shallow slope support?', 'Little extra time per added item in this range','Proof that every viewer saw everything at once','The target never appeared','Mean time changes slowly here. A shallow slope alone cannot identify a search mechanism.');
 const conjunctionQ=reason('Why does the target need both properties?', 'Other items share each individual feature.','The task contains two different targets.','A conjunction must be invisible.','A hollow circle shares the fill rule and a solid diamond shares the outline shape. Only a hollow diamond matches both.');
 const compareQ=reason('What does the larger measured slope establish?', 'Greater mean time change per item in these logs','Proof that search used a single serial process','A higher error rate at every size','Different mechanisms can produce similar slopes. Consider accuracy, other task components and uncertainty.');
 const sizes=ctrl('Items',4,8,12);
 const searchNote=log+'One target appears in each set. Set size includes it. Time change per item is the change in mean time divided by the change in set size. Generated times illustrate selected patterns without variability.';
 const searchArray=(n,conj,p)=>{
   const mark=(x,y,j)=>{
     const target=j===2,diamond=target||conj&&j%2;
     return point(x,y,16,diamond?1:0,target?.35+.65*p:0,target||!diamond?K:T);
   };
   return frame()+repeat(n,j=>mark(74+80*(j%4),110+66*Math.floor(j/4),j));
 };
 const searchRead=(n,conj,t,p)=>instrument('Find the hollow diamond',searchArray(n,conj,p)+tidy('Set size',n,'Mean',t+' ms',p),
   (conj?'Conjunction':'Shape only')+'   ·   ring added for review',
   [['Target','One hollow diamond'],['Hollow circles',conj?n/2-1:n-1],['Solid diamonds',conj?n/2:0],['Items',n],['Mean (ms)',t]]);
 lesson(31,'Count the search set','Relate the number of listed items to mean response time for comparable searches.',
  'Find the hollow diamond in each panel.|Include it when counting the array.|Each new row adds four items.|Compare mean times at matched settings.',
  make('What changes when a full row appears?', 'Four more items are visible.','The target rule must change.','The response hand is different.','Each row includes four marks.'),
  make('Which pair isolates set size here?', 'Different sizes with the same target rule and distractor type','A different task on each row','Two identical arrays','Matching the search rule keeps the comparison interpretable.'),
  [sizes,ctrl('Distractors','Circles','Mixed')],order,searchNote+' A ring is added after the recorded search to locate the target. All distractors are hollow circles in Circles. Mixed adds filled diamonds.',
  'Compare the smallest and largest circle arrays. Change only the kind of distractor. Explain why set size alone no longer accounts for the comparison.',
  (a,b,p)=>searchRead(4+4*a,b,300+8*a+b*(20+72*a),p),
  [tally('A search includes a single target and eleven other items. Set size?',12,'Include the target once.'),sizeQ(0)],
  (i,h)=>{
   const n=4+i%16,d=3+(i*3)%19,v=282+i,w=v+d*5;
   return caseOf('One target in each display. The small display has '+n+' items in '+v+' ms and the larger has '+(n+d)+' in '+w+' ms.',
    tally('How many extra items?',d,'Subtract the smaller total from the larger.'),ms('Change in mean time?',w-v,'Compare the matched endpoints.'),sizeQ,i,h);
  });
 lesson(32,'Search by one feature','Interpret a nearly flat time profile for one distinctive shape.',
  'Only one diamond shares this display.|Its shape separates it from circles.|Check whether extra circles add much time.|A shallow slope describes these records.',
  make('Could a distinctive target show a small time change?', 'Yes, compare times across set sizes.','No, times must be equal.','No, every item must double search time.','Use the observed difference rather than assuming its size.'),
  make('Which measurement normalizes different size steps?', 'Time change per added item','Latest response time alone','Largest set alone','Normalize the mean time difference by the item difference.'),
  [sizes,ctrl('Log','North','South')],order,searchNote+' The post-search ring marks the only diamond. All other items are hollow circles. Compare set sizes within one log.',
  'Compare four and twelve items within each log. Identify which record has the flatter time trend. Consider whether the data establish simultaneous processing.',
  (a,b,p)=>searchRead(4+4*a,false,300+4*a+b*(20+8*a),p),
  [per(1,'North takes 300 ms at four items and 308 at twelve. Time change per added item?'),featureQ(0)],
  (i,h)=>{
    const a=250+i,n=4+i%4,d=4+i%7,k=1+i%8;
    return caseOf('A lone shape among circles takes '+a+' ms at '+n+' items and '+(a+d*k)+' ms at '+(n+d)+' items.',
     per(k),ms('Using the same slope, extra time for two more items?',2*k,'Double the time change per added item.'),featureQ,i,h);
  });
 lesson(33,'Combine shape and fill','Use two features to identify a target and calculate change across set sizes.',
  'Now other diamonds share the target shape.|Circles share its hollow interior.|Only one object meets both rules.|Estimate how mean time changes here.',
  make('Does a solid diamond meet the rule?', 'No, the target must be hollow.','Yes, shape alone is sufficient.','Only in a larger display.','Both features are required.'),
  make('What makes this a conjunction?', 'Selection depends on a combination of properties.','The two properties are alternatives.','The task has no target.','Neither property singles out the target by itself.'),
  [sizes,ctrl('Log','East','West')],order,searchNote+' The target is the one hollow diamond, ringed after search. Solid diamonds and hollow circles are distractors. Match both shape and fill.',
  'Check why each distractor fails exactly one rule. Compare the time rises within the two logs. A conjunction need not have the same slope in other tasks.',
  (a,b,p)=>searchRead(4+4*a,true,320+80*a+b*(40-32*a),p),
  [per(20,'East takes 320 ms at four items and 480 at twelve. Time change per added item?'),conjunctionQ(0)],
  (i,h)=>{
    const n=6+i%5,d=4+i%7,t=300+i,k=8+i%23;
    return caseOf('A hollow diamond among solid diamonds and hollow circles. At '+n+' items the mean is '+t+' ms. At '+(n+d)+' items it is '+(t+d*k)+' ms.',
     per(k),ms('Predicted mean one item above the larger set under the same linear trend?',t+(d+1)*k,'Add one slope step to the second mean.'),conjunctionQ,i,h);
  });
 const pairedLines=(series,lo,hi,ticks,p)=>{
   const x=j=>94+j*116,y=v=>239-125*(v-lo)/(hi-lo);
   return frame()+[hi,lo].map(n=>seg([85,y(n)],[338,y(n)],D,2,'4 4')+label(58,y(n)+5,n,B,16)).join('')+
     ticks.map((s,k)=>label(x(k),267,s,W,17)).join('')+
     series.map((ys,k)=>{
       const c=k?A:T;
       return seg([x(0),y(ys[0])],[x(1),y(ys[1])],c,4)+seg([x(1),y(ys[1])],[x(2),y(ys[2])],c,4)+
       ys.map((v,j)=>k?rect(x(j)-6,y(v)-6,12,12,1,c,K):disk([x(j),y(v)],6,c,K)).join('')+
       disk([x(2*p),y(ys[0]+p*(ys[2]-ys[0]))],3,W,'none');
     }).join('');
 };
 lesson(34,'Compare search slopes','Compare each time rise per item and separate it from a fixed response delay.',
  'Follow each line across the set sizes.|Divide elapsed differences by added items.|A fixed delay lifts the whole line.|Check whether either slope changed.',
  make('Could slower responses have the shallower slope?', 'Yes, a fixed delay can raise the entire record.','No, taller always means steeper.','Only for empty sets.','A time level and a change rate measure different things.'),
  make('Which comparison separates the two trends?', 'Compare each rise per item.','Choose only the largest time.','Subtract two unrelated set sizes.','Use matched set-size differences.'),
  [ctrl('Mixed slope',4,12,20),ctrl('Shape delay','None','100 ms')],seq,
  searchNote+' Dots represent shape search and squares represent the mixed conjunction task. Horizontal labels are item counts. Vertical coordinates are milliseconds. A fixed delay is added only to shape search.',
  'Check both time series at four, eight and twelve items. Add the fixed delay. Explain why ranking two tasks by their largest times can be misleading.',
  (a,b,p)=>{
    const k=4+8*a,f=[300,308,316].map(n=>n+100*b),c=[320,320+4*k,320+8*k];
    return instrument('Mean ms by set size',pairedLines([f,c],280,500,[4,8,12],p)+tidy('● Shape',2,'■ Mixed',k,p),
      'Slopes   ·   ms per item',[['Set sizes','4, 8, 12'],['Shape means (ms)',list(f)],['Mixed means (ms)',list(c)],['Shape ms per item',2],['Mixed ms per item',k]]);
  },
  [per(2,'Four to twelve items. Shape rises from 400 to 416 ms. Slope?'),per(12,'Same sizes. Mixed rises from 320 to 416 ms. Slope?'),compareQ(0)],
  (i,h)=>{
    const x=4+i%5,d=4+i%8,a=2+i%6,b=8+i%17,y=310+i;
    return work('From '+x+' to '+(x+d)+' items, shape time goes from '+y+' to '+(y+d*a)+' ms and mixed time from '+(y-30)+' to '+(y-30+d*b)+' ms.',
     per(a,'Shape slope?'),per(b,'Mixed slope?'),...(h?[per(b-a,'Mixed slope minus shape slope?')]:[]),compareQ(i));
  });
})(typeof window==='undefined'?globalThis:window);
