/* Python · U06-P01. All lines are presentation strings. Bounded state
   transitions describe each trace without evaluating text or calling a runtime. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 const value=(ask,n,why,clue='Trace the expressions in execution order.')=>N(ask,n,'integer',why,clue);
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
 const line=(x,y,txt,c=W)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+(txt.length>23?20:22)+'" font-weight="600" font-family="ui-monospace,monospace">'+escape(txt)+'</text>';
 function source(lines,focus,p){
   const dy=Math.min(43,224/lines.length),y0=175-(lines.length-1)*dy/2;
   return rect(13,63,352,229,15,'#05121f',D)+lines.map((s,j)=>{
     const y=round(y0+dy*j),active=j===focus,indent=s.length-s.trimStart().length;
     return (active?rect(18,y-16,341,32,6,'#163c49')+rect(19,y-14,5,28,2,A):'')+
       line(33+indent*13,y+8,s.trimStart(),active?A:s.trimStart().startsWith('#')?B:W);
   }).join('')+tick(31,289,315,p);
 }
 const instrument=(title,lines,focus,graphic,reading,rows)=>({title,lines,focus,graphic,reading,rows});
 const field=(key,v,x=500,y=120,width=218,c=T)=>rect(x-width/2,y-35,width,70,11,'#102b46',D)+
   label(x,y-6,key,B,21)+label(x,y+25,v,c,28);
 const pair=(a,u,b,v,p)=>field(a,u)+field(b,v,500,235,218,A)+tick(420,177,160,p,V);
 const cycle=(c)=>Number.isSafeInteger(c)&&c>=0?c%180:0;
 const lessonId=k=>'U06-P01-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
 const observations={};
 function lesson(k,title,goal,cues,predict,justify,settings,seq,note,task,sim,guide,generate){
   const id=lessonId(k);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='roverpy'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#113952"/><stop offset=".57" stop-color="#10213f"/><stop offset="1" stop-color="#070f24"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(29,j=>disk([370+j*43%260,55+j*71%231],1+j%2,'#35526f','none'))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Python',lines,controls,trials,
     prediction:Q(k,...predict),reason:Q(k+1,...justify),guide,
     transfer:i=>generate(cycle(i),false),advanced:i=>generate(cycle(i),true),
     experiment(values){
       const args=read(values),d=sim(...args,1);
       const rows=d.lines.map((s,j)=>['Line '+(j+1),s]).concat(d.rows.map(([s,v])=>[s,String(v)]));
       const finding=observations[k]?.(Object.fromEntries(rows));
       return {rows,note:finding?note+' '+task:note,task:finding||task,ready:true,model:{args}};
     },
     draw({mode='intro',values={},time=0,motion=true}={}){
       const intro=mode==='intro',t=Number.isFinite(time)?Math.min(15.999,Math.max(time,0)):0,j=Math.floor(t/4);
       const p=intro&&motion?t%4/4:1,d=sim(...(intro?seq[j]:read(values)),p);
       return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 640 360" font-family="system-ui,sans-serif">'+panel+
         label(320,37,d.title,W,28)+source(d.lines,d.focus,p)+d.graphic+
         (intro?repeat(4,a=>seg([133+a*96,332],[203+a*96,332],a===j?T:D,6))+pin([133+j*96+70*p,332],W):label(320,340,d.reading,W,26))+'</svg>';
     }};
 }
 const roverNote='The supplied Python helpers move(), left() and right() act on a grid. A move advances one square in the current direction. Each turn changes direction by a quarter turn without moving. East increases x and north increases y. The starting point is (0, 0), facing east. ';
 const face=['East','North','West','South'];
 const xyText=s=>'('+s.x+', '+s.y+')';
 const code=['pass','move()','left()','right()'];
 const roverPath=cmds=>{
   const xs=[{x:0,y:0,h:0}];
   for(const c of cmds){
     let {x,y,h}=xs.at(-1);
     if(c===1){x+=[1,0,-1,0][h];y+=[0,1,0,-1][h];}
     if(c>1)h=(h+(c===2?1:3))%4;
     xs.push({x,y,h});
   }
   return xs;
 };
 function rover(x,y,p,angle=0,scale=1){
   const g=repeat(4,j=>rect(j%2?1:-10,j<2?-9:5,8,5,1,D,W,1))+
     rect(-9,-6,18,12,3,'#456685',T,1.7)+disk([-3,0],3,A,K,1)+path('M5 -5L15 0L5 5Z',K,1,A)+
     disk([4,-3],1.8,p<.5?T:W,'none');
   return group(x,y,g,scale,angle);
 }
 function route(cmds,n,p){
   const path=roverPath(cmds).slice(0,n+1),end=path.at(-1),prev=path.at(-2)||end;
   const z=25,midX=500-(Math.max(...path.map(s=>s.x))+Math.min(...path.map(s=>s.x)))*z/2,
     midY=125+(Math.max(...path.map(s=>s.y))+Math.min(...path.map(s=>s.y)))*z/2;
   const pt=s=>[midX+z*s.x,midY-z*s.y];
   let g=rect(383,63,238,127,14,'#0d2334',D)+
     repeat(10,j=>{const x=390+((midX-390)%z)+j*z;return x<=611?seg([x,73],[x,177],D,1):'';})+
     repeat(5,j=>{const y=69+((midY-69)%z)+j*z;return y<=181?seg([395,y],[605,y],D,1):'';});
   g+=disk(pt(path[0]),6,V,K);
   for(let j=1;j<path.length;j++)g+=seg(pt(path[j-1]),pt(path[j]),T,5);
   const [x,y]=pt(prev),[u,v]=pt(end),rotate=[0,0,-90,90][cmds[n-1]||0];
   g+=rover(x+(u-x)*p,y+(v-y)*p,p,-90*prev.h+rotate*p,1.13);
   const col=j=>415+j*55;
   g+=path.map((s,j)=>label(col(j),219,face[s.h][0],A,22)).join('');
   for(const [axis,c] of [['x',T],['y',V]]){
     const point=(s,j)=>[col(j),257+(axis==='x'?-2:2)-9*s[axis]];
     g+=label(385,axis==='x'?246:282,axis,c,21);
     path.forEach((s,j)=>{
       if(j)g+=seg(point(path[j-1],j-1),point(s,j),c,3);
       g+=disk(point(s,j),axis==='x'?5:4,c,K,1);
     });
   }
   return g;
 }
 const trace=(cmds,n)=>roverPath(cmds).slice(0,n+1).map((s,j)=>['After '+j,xyText(s)+' '+face[s.h]]);
 const turnRule=i=>Q(i,'What changes when a turn runs on its own?', 'Heading only','Both coordinates','The distance from the origin','No forward command ran. Turning affects the heading for a later move.','Read the heading separately from the two coordinates.');
 const forward=ctrl('Route','Up','Down','Turn first');
 const cursor=step('Step','0','1','2','3');
 const axisNote='The gold letters give the heading after each executed instruction, beginning with the initial E. The cyan and violet traces track x and y, slightly offset where values coincide. Each table row records the exact state. ';

 lesson(11,'The Last Two Beds','Use names, values and arithmetic to give each bed an equal share as the tank and bed count change.',
  'The rover begins facing east.|Follow the first highlighted instruction.|Watch its nose at the corner.|How did the coordinates change?',
  make('What does left() do to this east-facing rover?', 'It faces north in place.','It moves one square west.','It travels north immediately.','A left quarter turn from east points north.'),
  make('Why can swapping two calls change the destination?', 'The next move uses the current heading.','Python sorts command names.','A turn always moves one square.','Calls run in order and each sees the state left by earlier calls.'),
  [forward,cursor],[[0,0],[0,1],[0,2],[0,3]],roverNote+axisNote+'Parentheses call a function. These are helper names supplied by the rover world.',
  'Step through the first route. Pin the state just before its turn, then compare the heading and coordinates afterward. Try the other routes.',
  (a,b,p)=>{
    const seq=[[1,2,1],[1,3,1],[2,1,1]][a],s=roverPath(seq)[b];
    return instrument('Instruction '+b+' of 3',seq.map(j=>code[j]),b-1,route(seq,b,p),xyText(s)+'   ·   '+face[s.h],trace(seq,b));
  },
  [value('Start at (0, 0) facing east. Run move() then left(). What is x?',1,'Only the first call moves the rover.'),turnRule(1)],
  (i,r)=>{
    const x=i+4,k=2+i%4,left=i%2===0;
    return work('Start at x = '+x+', y = 0 facing east. Run move() '+k+' times, then '+(left?'left()':'right()')+(r?', then move() '+x+' times.':'.'),
      value('Final x?',x+k,'The first moves are eastward. A turn alone does not change x.'),
      ...(r?[value('Final y?',left?x:-x,'The second group of moves follows the new heading. North increases y and south decreases it.')]:[]),
      Q(i,'Final heading?',left?'North':'South',left?'South':'North','East','A left turn from east faces north. A right turn from east faces south.','Point east before turning.'));
  });

 const repeatRule=i=>Q(i,'Why does the quoted form behave differently?', 'Multiplying a string by an integer repeats its characters.','Quotes are ignored for every operation.','The word int means a text label.','An integer and a string can have similar printed forms but distinct operations.','Look for the quote marks.');
 lesson(12,'Numbers under glass','Compare integer arithmetic, string repetition and explicit conversion using the same digits.',
  'The two labels look almost alike.|Look closely at the quotation marks.|Both values meet the same multiplier.|Which type reaches the output?',
  make('What type is "4" in Python?', 'str','int','bool','Quotation marks delimit a string literal.'),
  make('Which expression gives the integer eight?', 'int("4") * 2','"4" * 2','"4" + "4"','Converting the text to an integer before multiplication gives eight.'),
  [ctrl('Input','4','"4"','int("4")'),ctrl('Multiplier','2','3','4')],[[0,0],[1,0],[1,2],[2,2]],
  'Python integers support multiplication. A string such as "4" is a sequence of characters. Multiplying it by a nonnegative integer repeats that sequence. int("4") explicitly converts this digit to an integer. The output here shows quotes around strings.',
  'Compare two expressions with matching digits. Change the multiplier, then convert the input and compare the type and the result.',
  (a,b,p)=>{
    const expr=['4','"4"','int("4")'][a],k=b+2,out=a===1?'"'+'4'.repeat(k)+'"':4*k,t=a===1?'str':'int';
    let g=field('Result type',t)+repeat(k,j=>{
      const x=500+(j-(k-1)/2)*53;
      return rect(x-21,192,42,51,7,a===1?'#513758':'#104b55',a===1?V:T)+label(x,226,4,W,25);
    })+tick(408,262,184,p,A);
    return instrument('One value   ·   two meanings',['x = '+expr,'out = x * '+k,'type(out)'],2,g,'out = '+out,[['Type',t],['out',out]]);
  },
  [Q(1,'What does "7" * 2 produce?', '"77"','14','"14"','The input is one character repeated twice.','Keep the result as text.')],
  (i,r)=>{
    const n=i+12,k=i%3+2;
    return work('Let s = "'+n+'" and k = '+k+'. Python evaluates '+(r?'int(s) * k and len(s * k).':'int(s) * k and s * k.'),
      value('Value of int(s) * k?',n*k,'Convert the digit string to its integer value, then multiply.'),
      ...(r?[count('Number of characters in s * k?',String(n).length*k,'characters','Every character is repeated as part of the complete string.')]:[]),repeatRule(i));
  });

 const bindingQ=i=>Q(i,'Why does the saved integer keep its earlier value?', 'Reassigning x changes which object x names.','Both names update forever.','Assignment is an equation solved again at the end.','The original integer is immutable. A later assignment binds x to a result without altering that integer.','Track each name at the line where it is set.');
 lesson(13,'A saved coordinate','Trace assignments to integer names and separate a saved value from a later rebinding.',
  'The coordinate starts in one name.|Another name records the same value.|A later line updates the coordinate.|Which value does the second name hold?',
  make('What does x = x + 1 do for an integer x?', 'Read the old value, add one and rebind x.','Set x to zero.','Compare two values and return a Boolean.','The right side is evaluated before the assignment.'),
  make('Which expression compares x with y?', 'x == y','x = y','x + y','Equality uses a double equals sign. A single equals binds a name.'),
  [ctrl('Initial x','2','5','8'),step('After line','1','2','3')],[[0,0],[0,1],[0,2],[2,2]],
  'An assignment evaluates its right side first. The statement saved = x binds a second name to the current integer. Integers cannot be changed in place. The same reasoning would require care with mutable values such as lists.',
  'Follow each name across the last two lines. Change the initial coordinate and distinguish rebinding from equality.',
  (a,b,p)=>{
    const n=2+3*a,x=n+(b===2?3:0),saved=b?n:'Unbound';
    return instrument('Bindings after line '+(b+1),['x = '+n,'saved = x','x = x + 3'],b,pair('x',x,'saved',saved,p),'x now holds '+x,[['x',x],['saved',saved]]);
  },
  [value('After x = 5, saved = x, x = x + 3, what is saved?',5,'The last statement binds only x.'),bindingQ(1)],
  (i,r)=>{
    const n=8+i,k=i%5+2;
    return work('Execute in order. x = '+n+', then saved = x, then x = x + '+k+(r?', then x = x + saved.':'.'),
      value('Final x?',n+k+(r?n:0),'Add to the current x using the value of each name at that line.'),value('Final saved?',n,'The assignment to saved occurred before x changed.'),bindingQ(i));
  });

 const slot=j=>ctrl('Slot '+j,'Blank','Move','Left','Right');
 lesson(14,'Three empty slots','Build a command sequence from blank slots, step through its trace and distinguish forward distance from final displacement.',
  'Begin with an empty program.|Choose a move for the first slot.|Put a turn before another move.|Which way does the rover finish?',
  make('A blank slot displays pass. What happens there?', 'Execution continues without changing the rover.','The rover moves.','The program stops permanently.','Python pass is a statement with no effect.'),
  make('Could two different programs end at one position?', 'Yes, turning in place need not change position.','No, every program has a unique endpoint.','No, every statement changes x.','Position alone omits heading and the path taken.'),
  [slot(1),slot(2),slot(3),cursor],[[0,0,0,0],[1,0,0,1],[1,2,1,2],[1,2,1,3]],
  roverNote+axisNote+'Fill any of the three slots. A blank is Python pass, a statement that has no effect. The step control replays the chosen prefix from the original position.',
  'Start blank. Build Move, Left, Move. Compare the last two states. Change the turn or insert a blank and inspect the trace again.',
  (a,b,c,d,p)=>{
    const seq=[a,b,c],s=roverPath(seq)[d];
    return instrument('Rover program   ·   step '+d,seq.map(j=>code[j]),d-1,route(seq,d,p),xyText(s)+'   ·   '+face[s.h],trace(seq,d));
  },
  [value('From the origin facing east, run move(), left(), move(). Final y?',1,'The final move follows a north-facing turn.'),turnRule(1)],
  (i,r)=>{
    const n=i+6,k=2+i%3,t=i%2?'right()':'left()';
    return work('Start at (0, 0) facing east. Run move() '+n+' times, then '+t+', then move() '+k+' times.'+(r?' Repeat the same turn once and run move() twice more.':''),
      value('Final x?',n-(r?2:0),'The first leg increases x. Two quarter turns in the same direction face west.'),
      value('Final y?',i%2?-k:k,'Only the north or south leg contributes to y.'),
      Q(i,'Which final heading fits this trace?',r?'West':i%2?'South':'North',r?'North':'West',r?'South':'East','Each quarter turn rotates the previous heading. A move keeps it unchanged.','Count the quarter turns.'));
  });


 const logical=(i,test)=>Q(i,'What is the Boolean result?',test?'True':'False',test?'False':'True','None','Compare both operands before combining the truth values.','Check equality at the boundary.');
 const gates=(a,b,out,p)=>{
   let g='';
   for(let j=0;j<2;j++){
     const truth=j?b:a,y=104+j*132,c=truth?T:P;
     g+=rect(380,y-24,90,48,11,'#102a3c',c)+label(425,y+8,truth?'True':'False',c,23)+seg([471,y],[496,170],c,3)+
       disk([471+25*p,y+(170-y)*p],5,c,K);
   }
   return g+path('M495 170l31 -31 31 31 -31 31Z',out?T:P,4,K)+label(526,180,out?'T':'F',W,26)+
     seg([558,170],[589,170],out?T:P,4)+pin([601,170],out?T:P);
 };
 lesson(21,'A pair of gates','Trace two Boolean conditions, including equality and short-circuiting.',
  'A boundary lies just ahead.|Two tests govern the next instruction.|One test changes at the edge.|Will Python need the second test?',
  make('If x equals end, what does x < end return?', 'False','True','None','Strictly less excludes equality.'),
  make('When does A and B skip evaluating B?', 'When A is false','When A is true','Only when B is true','A false first operand already settles and.'),
  [ctrl('x','2','3','4'),ctrl('Battery','0','1'),ctrl('Operator','and','or')],[[0,1,0],[1,1,0],[1,1,1],[2,0,1]],
  'Both operands are comparisons returning Python booleans. The diagram displays their individual truth values for comparison. In the combined expression and can stop at a false first operand. or can stop at a true first operand. The trace below reports actual evaluation.',
  'Compare equality under and and or. Find a case where the second check is skipped and one where it determines the result.',
  (a,b,c,p)=>{
    const x=a+2,op=c?'or':'and',u=x<3,v=b===1,skip=c?u:!u,result=c?u||v:u&&v;
    return instrument('Boundary at three',['x = '+x,'power = '+b,'ok = (x < 3)','go = ok '+op+' (power > 0)'],3,gates(u,v,result,p),'go is '+(result?'True':'False'),
      [['x < 3',u?'True':'False'],['power > 0 alone',v?'True':'False'],['Second test',skip?'Skipped':'Evaluated'],['go',result?'True':'False']]);
  },
  [{...logical(1,false),ask:'True and (3 < 3) gives which result?'}],
  (i,r)=>{
    const x=i+4,h=[0,1,-1][i%3]*(1+Math.floor(i/3)%7),b=i%2;
    const test=r?x<x+h||b>0:x<x+h&&b>0;
    return work('Set x = '+x+', end = '+(x+h)+' and power = '+b+'. Evaluate (x < end) '+(r?'or':'and')+' (power > 0).',
      logical(i,test),value('Signed margin end - x?',h,'Subtract x from end. A zero margin fails the strict comparison.'),
      ...(r?[Q(i,'Which tests did Python evaluate?',h>0?'Only the first':'Both comparisons',h>0?'Both comparisons':'Only the first','Only the second','or stops once its first operand is true.','Consider the first comparison before looking at power.')]:[]));
  });

 const fork=(first,second,p)=>{
   let g=path('M500 76L541 118L500 160L459 118Z',T,3,K)+label(500,128,'?',T,27);
   for(const [j,t] of [first,second].entries()){
     const x=431+138*j,c=t?A:D;
     g+=seg([500,160],[x,200],c,5)+rect(x-54,201,108,61,11,t?'#5c4939':K,c)+label(x,240,j?'else':'if',t?A:B,25);
     if(t)g+=pin([500+(x-500)*p,160+40*p],A);
   }
   return g;
 };
 lesson(22,'Fork Valley','Compare a strict and an inclusive boundary and identify which indented block runs.',
  'Two paths leave a single test.|The rover sits at the boundary.|One small symbol changes the rule.|Which branch will Python follow?',
  make('What does else do after a false if condition?', 'Runs the alternative block','Runs the first block again','Ends the interpreter','else supplies the alternative when the if test fails.'),
  make('How does Python group the body of this branch?', 'By indentation','By variable length','By quote marks','Indented statements belong to the selected block.'),
  [ctrl('Position','2','3','4'),ctrl('Test','x < 3','x <= 3')],[[0,0],[1,0],[1,1],[2,1]],
  'A single if and else selects one block. The symbol <= includes equality. The code uses two spaces for each level of indentation. The result records x after the selected branch.',
  'Find the only starting value that changes branch when the test changes. Verify the resulting position on either side.',
  (a,b,p)=>{
    const x=a+2,ok=b?x<=3:x<3,y=x+(ok?1:-1);
    return instrument('One branch runs',['x = '+x,'if x '+(b?'<=':'<')+' 3:','  x += 1','else:','  x -= 1'],ok?2:4,fork(ok,!ok,p),'Final x = '+y,
      [['Branch',ok?'if':'else'],['Final x',y]]);
  },
  [value('x = 3. If x < 3, add one. Otherwise subtract one. Final x?',2,'The strict test is false at equality.')],
  (i,r)=>{
    const n=3*i+4,v=n+(i%3-1),ok=r?n<=v:n<v,delta=ok?1:-1;
    return work('Set x = '+n+'. If x '+(r?'<=':'<')+' '+v+', run x += 1. Otherwise run x -= 1.'+(r?' Then run x += 2 outside both branches.':''),
      value('Final x?',n+delta+(r?2:0),'Apply one selected block, then any statement after the branch.'),
      Q(i,'Which branch runs?',ok?'if':'else',ok?'else':'if','Both','A single if and else executes one of the two indented blocks.','Compare x with the threshold before changing it.'));
  });

 function strip(xs,p,k=-1){
   const dx=Math.min(58,238/xs.length),start=500-dx*(xs.length-1)/2;
   return xs.map((v,j)=>{
     const x=start+j*dx,c=j===k?A:T;
     return rect(x-dx*.44,134,dx*.88,65,7,k===j?'#5e3d29':K,c)+label(x,176,v,c,23)+label(x,233,j,B,21);
   }).join('')+tick(start-13,103,dx*(xs.length-1)+26,p);
 }
 const rangeQ=i=>Q(i,'Why is the stop value excluded?', 'range stops before its upper endpoint here.','Python drops a random item.','The loop always runs once more after the stop.','With a positive step, range produces values below its stop.','Check the last integer generated.');
 lesson(23,'The missing endpoint','Trace a for loop over range and identify the first, last and excluded indices.',
  'Numbers enter the loop in order.|One number lights up each time.|Change the starting point by one.|Which value never enters the loop?',
  make('Which values does range(3) generate?', '0, 1, 2','1, 2, 3','0, 1, 2, 3','The default start is zero and the stop is excluded.'),
  make('What does += 1 do to an integer counter?', 'Adds one and stores the result','Checks equality','Clears the counter','An augmented assignment updates the name with a computed value.'),
  [ctrl('Start','0','1'),ctrl('Stop','3','4','5')],[[0,0],[0,1],[1,1],[1,2]],
  'In for j in range(start, stop), j takes one value per iteration, beginning at start and ending before stop. The strip shows generated values above their zero-based loop positions. The final iteration is gold.',
  'Keep the stop fixed while changing the start. Check which value disappears and whether the final j changes.',
  (a,b,p)=>{
    const stop=b+3,xs=range(stop-a,j=>j+a);
    return instrument('Values above positions',['n = 0','for j in range('+a+', '+stop+'):','  n += 1'],2,strip(xs,p,xs.length-1),'Iterations   '+xs.length,
      [['Values',xs.join(', ')],['Last j',stop-1],['Iterations',xs.length]]);
  },
  [count('How many times does a for loop over range(1, 5) run?',4,'iterations','The values are 1, 2, 3 and 4.'),rangeQ(1)],
  (i,r)=>{
    const n=i+4,start=1+i%3,end=start+n*(r?2:1)-(r&&i%2?1:0);
    return work('For each j in range('+start+', '+end+(r?', 2':'')+'), append j to an initially empty list.',
      count('Number of appended items?',n,'items','Start at the first argument and count equal steps strictly below the stop.'),
      value('Last j?',start+(n-1)*(r?2:1),'Use the largest reachable value below the stop.'),rangeQ(i));
  });

 const loopQ=(i,extra)=>Q(i,'Which change makes the loop stop exactly at the target?',extra?'Use x < goal instead.':'Keep x < goal.',extra?'Keep x <= goal.':'Change to x <= goal.','Remove the update to x.','With unit steps, stop when x first equals the target. A missing update would prevent progress.','Evaluate the test with x equal to goal.');
 function track(goal,x,p){
   const dx=212/(goal+1),r=389+dx*x;
   return seg([389,191],[601,191],B,4)+repeat(goal+2,j=>disk([389+dx*j,191],5,W,K)+label(389+dx*j,229,j,j===goal?A:B,21))+
     seg([389+dx*goal,102],[389+dx*goal,190],T,3,'6 5')+label(500,87,'Target '+goal,T,22)+
     rover(r-dx*(1-p),164,p,0,1.34)+label(500,280,x>goal?'Overshoot':'At target',x>goal?P:T,24);
 }
 lesson(24,'One square too far','Repair an inclusive while condition and check the repaired stopping rule on a different map.',
  'A beacon marks the last square.|The rover approaches in single steps.|Compare two versions of the condition.|Does the fix survive another map?',
  make('When is a while condition checked?', 'Before each possible iteration','Only after the final statement','Exactly once at startup','The condition is checked again before the body can run again.'),
  make('What keeps this unit-step loop moving toward its goal?', 'The update x += 1','The text of the word while','The presence of a name goal','Each iteration must change the state that controls the condition.'),
  [ctrl('Target','2','3','4'),ctrl('Guard','x <= goal','x < goal')],[[0,0],[1,0],[1,1],[2,1]],
  'x starts at zero on an eastbound line. Each body execution advances one unit. The simulator traces only these finite integer maps. A guard that still passes at equality allows one more move.',
  'Find the extra square with the first guard. Change the condition at the same target, then verify it on a longer map.',
  (a,b,p)=>{
    const goal=a+2,x=goal+(b?0:1);
    return instrument('Final guard check',['x = 0','goal = '+goal,'while x '+(b?'<':'<=')+' goal:','  x += 1'],2,track(goal,x,p),'Stopped at '+x,
      [['Goal',goal],['Final x',x],['Body runs',x],['Last test','False']]);
  },
  [value('Starting at x = 0, while x <= 2, run x += 1. Final x?',3,'The test is true when x equals two.'),loopQ(1,true)],
  (i,r)=>{
    const start=r?2+i%3:0,n=i+4,goal=start+n,extra=!r||i%2===1;
    return work('Start at x = '+start+' with goal = '+goal+'. The guard is x '+(extra?'<=':'<')+' goal and the only body statement is x += 1. The target is an exact stopping point.',
      value('Final x with the displayed guard?',goal+Number(extra),'Stop at the first value for which the current guard is false.'),
      ...(r?[count('Body runs needed to reach the exact target?',n,'iterations','Subtract the starting coordinate from the goal.')]:[]),loopQ(i,extra));
  });

 const keyRule=i=>Q(i,'What happens when Python assigns to an existing dictionary key?', 'Its associated value is replaced.','A duplicate key is appended.','All unrelated keys are cleared.','Keys identify entries. Another assignment to the same key changes that entry.','Separate key identity from its stored value.');
 const appendRule=i=>Q(i,'What does append do to existing list indices?', 'Existing indices stay the same.','All indices shift right by one.','The old final value is overwritten.','append adds a new last element.','Distinguish appending from inserting at the front.');
 lesson(31,'Addresses in a list','Select an item by its index and trace what changes when the route grows.',
  'Each box holds one coordinate.|Look beneath the first box.|Now a new item joins the end.|Which index reaches the final value?',
  make('In a nonempty list, what does route[0] select?', 'The first item','The last item','The number of items','Indexing starts at zero.'),
  make('What does route[-1] select in a nonempty list?', 'The last item','A blank cell','The item before the first','A negative index counts back from the end.'),
  [ctrl('Index','0','1','-1'),ctrl('List','Original','Append 8')],[[0,0],[1,0],[2,1],[2,0]],
  'A list keeps elements in order. Brackets select by integer position. The strip shows values above zero-based indices. A negative index counts from the end, so the meaning of -1 changes with the last element.',
  'Track index -1 before and after an append. Compare with the same change at index zero.',
  (a,b,p)=>{
    const v=b?[4,2,6,8]:[4,2,6],idx=[0,1,-1][a],j=idx<0?v.length-1:idx;
    return instrument('Index '+idx+'   ·   '+v.length+' items',['path = [4, 2, 6]',...(b?['path.append(8)']:[]),'x = path['+idx+']'],b+1,strip(v,p,j),'Selected value   '+v[j],[['Items',v.join(', ')],['Index used',idx],['Position from zero',j],['x',v[j]]]);
  },
  [value('path = [7, 4, 9]. What does path[1] return?',4,'The second position has index one.'),appendRule(1)],
  (i,r)=>{
    const n=3*i+2,k=i%3;
    return work('path = ['+n+', '+(n+1)+', '+(n+2)+']. Run path.append('+(n+3)+'). Read path['+(r?-k-1:k)+'].',
      value('Selected value?',r?n+3-k:n+k,'The first positive index is zero. For negative indices count back from the appended value.'),
      ...(r?[value('Equivalent nonnegative index?',3-k,'Add the list length to a valid negative index.')]:[]),appendRule(i));
  });

 const boxes=(names,vals,mark,p)=>{
   return names.map((n,j)=>{
     const y=82+j*79,c=mark===j?A:T;
     return rect(381,y,117,47,9,mark===j?'#4e3726':K,c)+label(440,y+31,n,c,22)+
      seg([498,y+24],[538,y+24],c,3)+disk([498+40*p,y+24],5,c,K)+
      rect(538,y,75,47,9,'#16283a',D)+label(575,y+32,vals[j],W,24);
   }).join('');
 };
 lesson(32,'A name for each cell','Look up a value by key, update a previous entry and distinguish a fallback from a stored value.',
  'A key points to one value.|That same key appears again.|Now a missing name is requested.|Which entries remain in the dictionary?',
  make('What is the key in d["A"]?', 'The string "A"','The first index','The value returned','Dictionary subscripts select by key.'),
  make('What does d.get("B", 0) do if B is missing?', 'Returns zero without adding B','Inserts B automatically','Clears the dictionary','get supplies a fallback independently of insertion.'),
  [ctrl('Write key','A','B'),ctrl('Read key','A','B','C')],[[0,0],[1,0],[1,2],[0,2]],
  'A dictionary maps each distinct key to its current value. Assignment can update or insert an entry. get(key, default) can read a missing key without changing the dictionary. A dash in a box marks a missing key.',
  'Compare writing to A with inserting B. Read C and verify whether the number of stored entries changes.',
  (a,b,p)=>{
    const key='AB'[a],k='ABC'[b],vs=a?[2,5,null]:[5,null,null],x=vs[b]??0;
    return instrument('Dictionary lookup',['d = {"A": 2}','d["'+key+'"] = 5','v = d.get("'+k+'", 0)'],2,boxes(['A','B','C'],vs.map(v=>v??'–'),b,p),'v = '+x+'    ·    keys '+(a+1),
      [['A',vs[0]],['B',vs[1]??'Missing'],['C','Missing'],['Stored keys',a+1],['v',x]]);
  },
  [value('d = {"A": 8}. What is d.get("B", 4)?',4,'B is missing, so get returns the supplied fallback.'),keyRule(1)],
  (i,r)=>{
    const n=i+6,h=i%4+1;
    return work('Start d = {"A": '+n+'}. Run d["A"] = d["A"] + '+h+'. Then read d.get("B", '+(r?n:0)+') without assigning it.',
      value('Current d["A"]?',n+h,'Evaluate the right side using the previous value. The later read leaves the dictionary unchanged.'),
      ...(r?[value('Value returned by the read of B?',n,'This key is absent, so get returns the supplied default.')]:[]),keyRule(i));
  });

 function progress(xs,j,p){
   const total=xs.reduce((a,b)=>a+b,0),bar=xs.slice(0,j).reduce((a,b)=>a+b,0);
   return group(0,-26,strip(xs,p,j-1))+
     rect(385,237,230,28,6,K,D)+rect(388,240,224*bar/total,22,4,T)+disk([388+224*bar/total,251],5,W,K);
 }
 const itemRule=i=>Q(i,'What does x receive in for x in route?', 'Each stored item in order','Only distinct items','An index regardless of the stored values','Iteration over a list visits its items, including repetitions.','Distinguish a value from its position.');
 lesson(33,'The running total','Inspect a loop variable and an accumulator separately, including repeated values.',
  'One value enters at a time.|A second box keeps the total.|The same value appears again.|Should this item count twice?',
  make('What does a list loop do with a repeated value?', 'Visits it at each position','Skips every repeat','Stops on the second occurrence','Every occurrence belongs to a position in the list.'),
  make('Where is a running total usually initialized?', 'Before entering the loop','Reset inside every iteration','Only after all iterations','Reinitializing the accumulator each iteration discards earlier contributions.'),
  [ctrl('Data','2, 1, 2','1, 3, 1','3, 2, 1'),cursor],[[0,1],[0,2],[0,3],[1,3]],
  'Before iteration, total is zero. Each loop step binds x to an item and adds it to total. The bar shows the partial sum relative to the total of that complete list. All displayed items are positive.',
  'Step through a repeated value. Pin the intermediate sum before switching lists. Compare the latest loop item with the accumulated amount.',
  (a,b,p)=>{
    const xs=[[2,1,2],[1,3,1],[3,2,1]][a],total=xs.slice(0,b).reduce((x,y)=>x+y,0);
    return instrument('After '+b+(b===1?' item':' items'),['route = ['+xs.join(', ')+']','total = 0','for x in route:','  total += x'],b?3:1,progress(xs,b,p),'total = '+total,[['Items processed',b],['x',b?xs[b-1]:'Unbound'],['total',total]]);
  },
  [value('Begin total at 0 and add every item of [2, 1, 2]. Result?',5,'Both occurrences contribute.'),itemRule(1)],
  (i,r)=>{
    const n=3*i+3,h=1+i%4;
    return work('route = ['+n+', '+h+', '+n+']. Start total at 0. For each x in route, '+(r?'add x to total only if x > '+h+'.':'run total += x.'),
      value('Final total?',2*n+(r?0:h),'Read each element in order. Apply any condition to the value at that position.'),itemRule(i));
  });

 const cellLog=[['A','B','A','C'],['B','B','C','B'],['A','A','A','A']];
 const visitQ=i=>Q(i,'Why does len(hits) differ from the total visits here?', 'It counts distinct keys.','It ignores every even visit.','It always returns zero.','A repeated key has one entry whose value can increase.','Compare the number of keys with the sum of their values.');
 lesson(34,'The returning rover','Use a dictionary and a list loop to count visits by cell without discarding repeated stops.',
  'Each letter marks one recorded stop.|The rover revisits an earlier cell.|Watch that entry change in place.|How many stops did the list preserve?',
  make('What should the first recorded visit add to a missing count?', 'One, after starting from zero','Zero, while ignoring the visit','A new count of two','A first visit initializes a count of one.'),
  make('Why use hits.get(c, 0) + 1?', 'It counts new and repeated keys.','It deletes earlier counts.','It changes every key simultaneously.','A missing key supplies zero and an existing key supplies the accumulated count.'),
  [ctrl('Route','ABAC','BBCB','AAAA'),step('Processed','0','1','2','3','4')],[[0,1],[0,3],[0,4],[1,4]],
  'list("ABAC") creates a list of four one-character strings. For each cell name c, the program reads the previous visit count or zero and writes that count plus one. The starting cell counts only if it appears in the data. A dash indicates no key.',
  'Track the second A in ABAC. Compare the three distinct keys with four total visits. Try a history containing only one repeated letter.',
  (a,b,p)=>{
    const xs=cellLog[a],now=xs.slice(0,b),counts=['A','B','C'].map(x=>now.filter(z=>z===x).length),distinct=new Set(now).size;
    return instrument('Visit ledger   ·   step '+b,['log = list("'+xs.join('')+'")','hits = {}','for c in log:','  n = hits.get(c, 0)','  hits[c] = n + 1'],b?4:1,boxes(['A','B','C'],counts.map(n=>n||'–'),'ABC'.indexOf(now.at(-1)),p),b+(b===1?' visit':' visits')+'    ·    keys '+distinct,
      [['Processed',b],['A visits',counts[0]],['B visits',counts[1]],['C visits',counts[2]],['Keys',distinct]]);
  },
  [value('After counting ABAC with the shown loop, what is hits["A"]?',2,'A appears in the first and third positions.'),visitQ(1)],
  (i,r)=>{
    const n=i+2,h=2+i%3;
    return work('The rover log is list("ABA") * '+n+' + list("B") * '+h+'. In a fresh dictionary run hits[c] = hits.get(c, 0) + 1 once per item.'+(r?' Then process the entire list again without clearing hits.':''),
      count('Visits recorded for cell A?',2*n*(r?2:1),'visits','Each ABA block contains two A visits. Account for every pass.'),
      count('Visits recorded for cell B?',(n+h)*(r?2:1),'visits','Count B in the blocks and the additional tail.'),visitQ(i));
  });

 function fnFlow(a,b,p,out){
   return field('Arguments',a+' , '+b,500,103,205,T)+
     path('M469 143L500 180L531 143',B,3)+pin([500,142+38*p],V)+field('Result',out,500,242,205,A);
 }
 const orderQ=i=>Q(i,'What matches positional arguments to parameters?', 'Order in the call','Alphabetical order of names','The size of each number','The first positional argument binds the first parameter and the next binds the next.','Read the function header left to right.');
 lesson(41,'The order of arguments','Bind positional arguments to parameters and explain why swapping the arguments can change a result.',
  'Two values enter the function.|The header names their roles.|The next call reverses their order.|Will the result stay the same?',
  make('In def gap(end, start), which parameter receives the first positional argument?', 'end','start','gap','The declared order determines positional binding.'),
  make('What does calling a function do here?', 'Runs its body with the supplied values','Renames the definition','Evaluates every possible input','The call provides concrete arguments for that invocation.'),
  [ctrl('Distance pair','7 and 2','8 and 3','9 and 4'),ctrl('Order','As listed','Reversed')],[[0,0],[1,0],[1,1],[2,1]],
  'The header names two local parameters. A call creates bindings for those parameters and return sends the signed difference back. These examples pass positional arguments only.',
  'Call gap in each order. Compare the sign with the parameter that received the larger number.',
  (a,b,p)=>{
    const end=a+(b?2:7),start=a+(b?7:2),gap=end-start;
    return instrument('Positional arguments',['def gap(end, start):','  return end - start','d = gap('+end+', '+start+')'],2,fnFlow(end,start,p,gap),'d = '+gap,[['end',end],['start',start],['d',gap]]);
  },
  [value('gap(end, start) returns end - start. What does gap(2, 7) return?',-5,'The first argument is the end, even when smaller.'),orderQ(1)],
  (i,r)=>{
    const n=i+6,k=i%3+1;
    return work('gap(end, start) returns end - start. Evaluate gap('+(n+k)+', '+k+')'+(r?' - gap('+k+', '+(n+k)+')':'')+'.',
      value('Result?',r?2*n:n,'Bind end and start separately on each call. Subtracting a negative result increases the value.'),orderQ(i));
  });

 const resultQ=i=>Q(i,'What reaches a caller when this function finishes without a return statement?', 'None','The last printed integer','A copy of the whole function','Printing and returning are separate effects. Falling off the end returns None.','Look for an explicit return.');
 lesson(42,'The output channel','Separate a printed message from a returned value in the caller.',
  'The console shows a number.|Now inspect the receiving variable.|A different statement passes the result back.|Which number could the caller reuse?',
  make('Does print(4) return the integer four?', 'No, it displays four and returns None.','Yes, it always returns four.','No, it changes four to zero.','print writes output but its result is None.'),
  make('What does return do here?', 'Ends the current call and supplies a result','Displays the result automatically','Restarts the call','return gives control and a value back to the caller.'),
  [ctrl('Body','Print','Return','Both'),ctrl('Argument','2','5','8')],[[0,0],[0,1],[1,1],[2,1]],
  'A printed value is a side effect visible on a console. A returned value is an expression result available to the caller. The program runs as a script. A dash denotes no printed line.',
  'Compare print alone with return alone. Then inspect a function that both prints and returns.',
  (a,b,p)=>{
    const n=b*3+2,v=n+1,out=a===1?'–':v,y=a?v:'None';
    const lines=['def advance(x):','  v = x + 1',...(a===1?[]:['  print(v)']),...(a?['  return v']:[]),'y = advance('+n+')'];
    return instrument('A script   ·   print and return',lines,lines.length-2,pair('Console',out,'y',y,p),'Result assigned to y   '+y,[['Printed',out],['y',y]]);
  },
  [resultQ(1)],
  (i,r)=>{
    const n=i+3,h=2+i%4;
    return work('A function receives x = '+n+' and computes v = x + '+h+'. It runs print(v)'+(r?' and then return v + x.':' and reaches the end without return.')+' The caller assigns its result to y.',
      value('Number printed?',n+h,'The print call uses v at that line.'),
      ...(r?[value('Value assigned to y?',n+n+h,'The caller receives v + x.'),
        Q(i,'Which statement determines y?', 'The explicit return','The print alone','The name of the function','An explicit return provides the call result.')]:[resultQ(i)]));
  });

 const localQ=i=>Q(i,'Why does the outer integer binding stay unchanged?', 'The assignment targets a local name in this call.','Python forbids assignment inside functions.','The outer name updates one call later.','Here the parameter is local. Rebinding it does not rebind the caller’s name.','Keep the caller and the local scope separate.');
 lesson(43,'Two names called x','Follow local rebinding and explicit return values without mistaking one scope for another.',
  'Two scopes use the same name.|Watch the value inside the call.|Now return to the outer program.|Which binding changed during the call?',
  make('What is a parameter inside a function call?', 'A local name for that invocation','An automatic edit to a global name','An instruction that always prints','A parameter is bound locally when the function is called.'),
  make('Can a caller use a computed result without sharing local names?', 'Yes, by assigning the returned value.','No, every name must be global.','No, return values only print.','Call results can be stored under another name.'),
  [ctrl('Outer x','3','6','9'),ctrl('Destination','y','x')],[[0,0],[2,0],[2,1],[1,1]],
  'Here x is an integer. The parameter x in advance is local and x += 2 changes that local binding. Only the assignment outside the function determines whether the outer x receives the returned number.',
  'Store the result under y, then change the target to x. Compare the returned number with the final outer x.',
  (a,b,p)=>{
    const n=3+3*a,t=b?'x':'y',x=b?n+2:n;
    return instrument('Caller and local scope',['x = '+n,'def advance(x):','  x += 2','  return x',t+' = advance(x)'],4,boxes(['input','local x','outer x'],[n,n+2,x],2,p),'Outer x = '+x,[['Argument',n],['Returned',n+2],['Destination',t],['Outer x',x]]);
  },
  [value('x = 4 outside. A function adds 2 to its local parameter x, then returns it into y. Final outer x?',4,'The caller assigns y only.'),localQ(1)],
  (i,r)=>{
    const n=i+6,h=1+i%4;
    return work('Outer x = '+n+'. Function advance(x) adds '+h+' to its local parameter and returns it. Execute y = advance(x).'+(r?' Then execute z = advance(y).':''),
      value('Final outer x?',n,'Neither the parameter nor a different result name rebinds outer x.'),
      value(r?'Value of z?':'Value of y?',n+h*(r?2:1),'Each call adds the same amount to its own input.'),localQ(i));
  });

 const headingQ=(i,k)=>Q(i,'Final compass direction?',face[k],face[(k+1)%4],face[(k+3)%4],'Each pair of left turns reverses the heading. A complete set of four left turns restores it.','Count quarter turns modulo four.');
 function compass(h,p){
   let g=disk([500,177],89,K,D,3)+disk([500,177],61,'#132b47',D,2);
   face.forEach((s,j)=>{
     const u=Math.cos(j*Math.PI/2),v=Math.sin(j*Math.PI/2);
     g+=label(500+100*u,185-101*v,s[0],j===h?A:B,23);
   });
   return g+rover(500,177,p,-90*h-180*(1-p),3.8);
 }
 lesson(44,'One reusable reversal','Extract two consecutive left turns into a function and check heading and position after repeated calls.',
  'Two left turns appear together.|A function names the repeated pair.|The next route calls it again.|Does the rover finish where expected?',
  make('What motion should a half_turn helper perform?', 'Two quarter turns without a move','A move and a turn','A full turn plus a move','Two left turns reverse direction while leaving coordinates unchanged.'),
  make('Why test the extracted function twice?', 'To check how it composes with its own result','To create a second definition','To force a different language','Repeated calls can reveal a helper that resets the state instead of using it.'),
  [ctrl('Calls','1','2','3'),ctrl('Version','Inline','Function')],[[0,0],[0,1],[1,1],[2,1]],
  roverNote+'The supplied left() helper changes heading. half_turn() groups two left calls. Defining the helper does not turn the rover. Calling it runs the body. The compass shows the final heading.',
  'Check one reversal before and after extracting the function. Repeat the call and confirm the number of executed turns.',
  (a,b,p)=>{
    const n=a+1,h=2*n%4,lines=b?['def half_turn():','  left()','  left()',...Array(n).fill('half_turn()')]:Array(n*2).fill('left()');
    return instrument('Two turns per reversal',lines,lines.length-1,compass(h,p),face[h]+'   ·   (0, 0)',[['Version',b?'Function':'Inline'],['Turns executed',2*n],['Position','(0, 0)'],['Heading',face[h]]]);
  },
  [count('A single half_turn() calls left() twice. How many calls to left() across three half_turn() calls?',6,'calls','Ignore the definition itself.'),headingQ(1,2)].map((q,j)=>j?{...q,ask:'Start east and call half_turn() three times. Final compass direction?'}:q),
  (i,r)=>{
    const n=i+2,extra=r?1:0;
    return work('From the origin facing east, call half_turn() '+n+' times. Its body calls left() twice.'+(r?' Then call left() once and move() once.':' No other calls run.'),
      count('Total executions of left()?',2*n+extra,'calls','Each helper call contributes two. Include any extra direct call.'),headingQ(i,(2*n+extra)%4),
      ...(r?[value('Final y?',n%2?-1:1,'The last move follows the new north or south heading.')]:[]));
  });

 const errorQ=i=>Q(i,'Why does a handler for IndexError not handle this division failure?', 'Division by zero raises ZeroDivisionError.','IndexError handles every numerical error.','Python changes zero to one.','The handler must match the exception type or one of its base classes.','Identify the operation that failed.');
 function signal(kind,p){
   return rect(403,93,192,167,18,'#132538',D)+repeat(3,j=>{
     const y=125+j*52,c=[T,A,P][j];
     return disk([435,y],18,K,kind===j?c:D,3)+disk([435,y],kind===j?9+4*p:5,kind===j?c:D,'none')+label(523,y+8,['Result','Handled','Error'][j],kind===j?c:B,22);
   });
 }
 lesson(51,'When division fails','Identify a failing integer division, trace a matching exception handler and distinguish a fallback from an uncaught failure.',
  'Three readings share the same calculation.|One denominator is now zero.|An exception changes the usual path.|Which handler can receive this error?',
  make('What happens at 8 // 0?', 'ZeroDivisionError','The integer zero','IndexError','Integer division by zero raises ZeroDivisionError.'),
  make('When does the except block run here?', 'When its matching exception occurs','After every successful division','Before the try block starts','A matching exception selects the handler.'),
  [ctrl('Divisor','2','0','4'),ctrl('Handler','IndexError','ZeroDivisionError')],[[0,0],[1,0],[1,1],[2,1]],
  'The operator // performs floor division. These examples use nonnegative integers. A matching except assigns a fallback, while an unhandled error interrupts the example. The trace models a fresh run each time.',
  'Find the uncaught failure. Keep the zero divisor and change the handler. Compare the fallback with a successful division.',
  (a,b,p)=>{
    const d=[2,0,4][a],kind=d?0:b?1:2,answer=d?8/d:b?-1:'Unbound';
    return instrument('A guarded division',['d = '+d,'try:','  x = 8 // d','except '+(b?'ZeroDivisionError':'IndexError')+':','  x = -1'],kind===1?4:2,signal(kind,p),kind===2?'Uncaught ZeroDivisionError':'x = '+answer,[['Raised',d?'None':'ZeroDivisionError'],['Handled',kind===1?'Yes':'No'],['x',answer]]);
  },
  [value('8 // 0 raises ZeroDivisionError. The matching handler assigns x = -1. Final x?',-1,'The fallback assignment runs.'),errorQ(1)],
  (i,r)=>{
    const n=i+4,h=2+i%3;
    return work('A routine evaluates '+(n*h+1)+' // d inside try. It catches '+(r?'IndexError':'ZeroDivisionError')+' and assigns -1 as fallback. Two independent runs use d = '+h+' and d = 0.',
      value('What does the positive-divisor run assign?',n,'The integer quotient drops the fractional part here.'),
      Q(i,'What happens on the zero-divisor run?',r?'Uncaught ZeroDivisionError':'Fallback -1',r?'Fallback -1':'Uncaught ZeroDivisionError','Ordinary quotient 0','The error type determines whether the handler runs.'),
      ...(r?[errorQ(i)]:[]));
  });

 const importQ=i=>Q(i,'What name does import math as m bind for this module?', 'm','math as a second name automatically','Every function in math individually','This import binds a local module name m. Attribute access selects a member.','Check the alias after as.');
 lesson(52,'The module shelf','Read import syntax and follow an alias to an integer square root in the standard library.',
  'A module gives its tools a home.|An alias shortens the module name.|Follow the dot to one function.|What square fits inside this count?',
  make('What does the dot in math.isqrt mean?', 'Select an attribute of the module','Multiply the two names','End the statement','The import creates a binding for the module. The dot accesses a member.'),
  make('What does math.isqrt(10) give?', '3','4','100','The integer square root is the greatest nonnegative integer with square at most the input.'),
  [ctrl('Import','Module','Alias','Member'),ctrl('Area','9','12','16')],[[0,0],[1,0],[1,1],[2,2]],
  'Python’s standard math module supplies isqrt(n) for nonnegative integers. It returns the largest integer side whose square fits n cells. A direct import binds just the requested member here. The diagrams trace these fixed expressions locally.',
  'Compare the three ways of naming isqrt. Then move between a complete square and a count that leaves spare cells.',
  (a,b,p)=>{
    const n=[9,12,16][b],k=Math.floor(Math.sqrt(n)),name=['math.isqrt','m.isqrt','isqrt'][a];
    let g=repeat(n,j=>{
      const x=j<k*k?439+41*(j%k):439+41*(j-k*k),y=j<k*k?94+41*Math.floor(j/k):94+41*k;
      return rect(x-15,y-15,31,31,4,j<k*k?'#175654':K,j<k*k?T:A);
    })+tick(423,268,157,p);
    return instrument('One function   ·   three names',[['import math','import math as m','from math import isqrt'][a],'k = '+name+'('+n+')'],1,g,'Side '+k+'   ·   unused '+(n-k*k),
      [['Function',name],['k',k],['Unused',n-k*k]]);
  },
  [value('What integer is returned by math.isqrt(15)?',3,'Four squared exceeds fifteen.'),importQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('After '+(r?'from math import isqrt':'import math as m')+', compute the integer square root of '+(n*n+h)+'. It is the largest nonnegative integer whose square fits.',
      value('Integer side length?',n,'Compare the two neighboring squares.'),
      ...(r?[count('Unused cells outside that square?',h,'cells','Subtract the area of the square.'),
        Q(i,'Which name did this import bind?', 'isqrt','math','m','The from form here binds the selected function directly.')]:[importQ(i)]));
  });

 const independentQ=i=>Q(i,'Why choose the expected result before running the function?', 'It provides an independent standard for comparison.','It changes the function output.','It makes a failing case impossible.','A test that copies the observed answer can preserve the same defect.','Separate the requirement from the implementation.');
 lesson(53,'A test that can fail','Compare a computed output with a requirement and identify a test that misses an off-by-one error.',
  'A small test names its expectation.|The function produces a separate result.|The two readings disagree this time.|Which line should the evidence change?',
  make('What happens when an enabled assert condition is false?', 'An AssertionError is raised.','The condition becomes true.','The function rewrites itself.','A failed assertion signals a mismatch under normal execution.'),
  make('Does one passing case prove correctness on every input?', 'No, other cases may reveal a defect.','Yes, every function is checked exhaustively.','Yes, Python runs all possible arguments.','A test checks the cases it covers.'),
  [ctrl('Actual step','One','Two'),ctrl('Input','0','3','7')],[[0,0],[0,2],[1,2],[1,1]],
  'The contract requires adding exactly one to the input. The expected result comes from that rule. The example uses enabled Python assertions in a normal test run. Optimized Python can omit assert statements.',
  'Compare a compliant implementation with one taking an extra step. Check the mismatch again on a different input.',
  (a,b,p)=>{
    const x=[0,3,7][b],expected=x+1,y=expected+a;
    return instrument('Contract   ·   add one',['def step(x):','  return x + '+(a+1),'out = step('+x+')','assert out == '+expected],3,pair('Expected',expected,'Actual',y,p),a?'AssertionError':'Test passed',
      [['Expected',expected],['Actual',y],['Test',a?'Failed':'Passed']]);
  },
  [Q(1,'A function should advance 7 to 8 but returns 9. Which evidence matters?', 'The result violates this requirement.','The requirement should always copy 9.','A returned number always passes.','An output can be valid as a number while violating the rule.')],
  (i,r)=>{
    const n=i+7,k=r?(i%2?0:2):i%2?2:1;
    return work('step must add one. For input '+n+' the current function returns '+(n+k)+'. '+(r?'An existing test compares the output with itself.':'The test compares the output with the required result.'),
      value('Correct expected value?',n+1,'Use the requirement independently of the reported output.'),
      Q(i,r?'What does the existing test show?':'Would the requirement-based test pass?',r?'It passes even though this result is wrong.':k===1?'Yes':'No',r?'It catches the error.':k===1?'No':'Yes','No output was supplied.','An integer equals itself. A proper test compares the actual result with an independently expected value.'),independentQ(i));
  });

 const emptyQ=i=>Q(i,'Why does route[-1] fail on an empty list?', 'There is no last element.','Negative indices are never legal.','An empty list always contains one zero.','The positive and negative index ranges are both empty.','Consider the length before indexing.');
 lesson(54,'The empty journey','Repair a last-stop function to return None for an empty route and preserve zero as a valid final coordinate.',
  'A route arrives with no entries.|The final lookup cannot find a stop.|Compare two proposed repairs here.|What if the last coordinate is zero?',
  make('What does an empty list mean as an if condition?', 'False','True','A syntax error','An empty list is false in a Boolean context.'),
  make('Does zero always mean no final coordinate?', 'No, zero can be a real coordinate.','Yes, all zeroes represent missing data.','Yes, coordinates start at one.','The contract reserves None for an absent stop.'),
  [ctrl('Route','[]','[5]','[7, 0]'),ctrl('Version','Original','Zero fallback','None fallback')],[[0,0],[0,1],[0,2],[2,2]],
  'Return the last coordinate when a route contains entries and None only when empty. The original lookup raises IndexError on an empty list. The alternate versions check emptiness before indexing. Zero is a valid coordinate.',
  'Compare both empty-list fallbacks with the requirement. Verify that the repair still returns zero for a real final stop.',
  (a,b,p)=>{
    const list=['[]','[5]','[7, 0]'][a],goal=['None',5,0][a],out=a?goal:['IndexError',0,'None'][b];
    const lines=['def last(route):',...(b?['  if not route:','    return '+(b===1?'0':'None')]:[]),'  return route[-1]','x = last('+list+')'];
    return instrument('Last recorded stop',lines,!a&&b?2:lines.length-2,pair('Required',goal,'Observed',out,p),goal===out?'Requirement met':'Mismatch',
      [['Route',list],['Expected',goal],['Observed',out],['Result',goal===out?'Pass':'Fail']]);
  },
  [Q(1,'Which guard meets the empty-route requirement before indexing?', 'if not route: return None','if not route: return 0','if route: return None','Handle only the empty list before reaching the lookup.'),emptyQ(1)],
  (i,r)=>{
    const n=i+5,h=1+i%4;
    return work('last(route) should return None on [] and the last item otherwise. Test [] and ['+n+', '+(n+h)+'].'+(r?' A proposed patch returns 0 on [] and otherwise returns route[0].':' The original always returns route[-1].'),
      value('Required output for the nonempty list?',n+h,'Read the item at index -1.'),
      ...(r?[count('How many of these two cases fail under the patch?',2,'cases','The fallback is wrong and the first and last items differ.'),
        Q(i,'Which repair keeps a genuine zero endpoint?', 'Check list emptiness before reading the last item.','Return None whenever the value is zero.','Replace the last item with the first.','An empty sequence and a real coordinate zero are distinct.')]:[emptyQ(i)]));
  });

 const aliasQ=(i,same)=>Q(i,'How many distinct Rover instances do these names refer to?',same?'One':'Two',same?'Two':'One','None','Calling Rover() creates a new instance here. Assignment of an existing instance shares it.','Count constructor calls, then follow any rebinding.');
 lesson(61,'Two rover names','Distinguish shared references from separate class instances and trace an attribute update.',
  'One rover has a coordinate.|Another name enters the program.|The second name changes its position.|Did the first rover also move?',
  make('What does Rover() create for this empty class?', 'A new instance','A coordinate value','A copy of every previous rover','Each call produces a distinct instance in this simple class.'),
  make('What does b = a do to an existing instance?', 'Binds b to the same object','Clones the object','Erases the class','Assignment binds a name. It does not request a copy.'),
  [ctrl('Binding','Shared','Separate'),ctrl('New x','2','4','7')],[[0,0],[1,0],[1,1],[0,1]],
  'The class body pass defines a simple class with no methods of its own. Attributes are assigned directly on each instance. When a and b name the same object, writing b.x is visible through a.x. A fresh Rover() creates a distinct object.',
  'Trace both arrows to the same rover. Switch to a second instance, change its coordinate and compare the values read through a and b.',
  (a,b,p)=>{
    const n=[2,4,7][b],x=a?0:n;
    const g=repeat(2,j=>{
      const y=113+123*j,to=a?y:174;
      return label(397,y+8,j?'b':'a',W,25)+seg([416,y],[490,to],T,3)+disk([416+74*p,y+(to-y)*p],5,A,K);
    })+repeat(1+a,j=>{
      const y=a?113+123*j:174;
      return rover(533,y,p,0,2.18)+label(596,y+9,a&&!j?0:n,A,25);
    });
    return instrument(a?'Two instances':'Two names   ·   one instance',['class Rover:','  pass','a = Rover()','a.x = 0',a?'b = Rover()':'b = a','b.x = '+n],5,g,'a.x = '+x+'    ·    b.x = '+n,
      [['Instances',1+a],['a.x',x],['b.x',n]]);
  },
  [value('After a = Rover(), a.x = 1, b = a and b.x = 5, what is a.x?',5,'Both names access the same attribute.')],
  (i,r)=>{
    const n=2*i+5,k=i%4+2,same=i%2===0;
    return work('For a simple class Rover, execute a = Rover(), a.x = '+n+', '+(same?'b = a':'b = Rover()')+', then b.x = '+(n+k)+'.'+(r?' Finally a.x += 1.':''),
      value('Final a.x?',n+(same?k:0)+Number(r),'Only writes to the very same object change this coordinate.'),
      ...(r?[value('Final b.x?',n+k+Number(same),'The final update reaches b only when a and b share an instance.')]:[]),aliasQ(i,same));
  });

 const nextQ=i=>Q(i,'What lets the iterator continue at the next item?', 'yield suspends the generator with its local state.','Every call starts a brand-new list.','next resets the loop counter.','The same generator resumes after its previous yield.','Distinguish creating an iterator from advancing it.');
 lesson(62,'Pause at yield','Advance a generator one request at a time and recognize exhaustion without confusing it with a yielded zero.',
  'A function contains a yield statement.|A caller requests the first coordinate.|The next request resumes the generator.|What happens after its final value?',
  make('When does this generator function run its body?', 'When the generator is advanced','Before its definition','Only after all numbers are stored','Calling the function creates a generator. Iteration drives its body.'),
  make('What does next(g, None) return when g is exhausted?', 'None','The last value forever','The first value again','The optional default supplies the result when no item remains.'),
  [ctrl('Length','2','3','4'),step('Requests','1','2','3','4','5')],[[1,0],[1,1],[1,2],[1,3]],
  'The helper path yields from range(n), producing integers from zero through n - 1. The last line is requested repeatedly on the same iterator. next(g, None) uses None only after exhaustion in this example.',
  'Find the request that first reports None. Compare with the final successful request, then change the route length.',
  (a,b,p)=>{
    const n=a+2,shown=b>=n?'None':b;
    return instrument('Request '+(b+1)+'   ·   same generator',['def path(n):','  for x in range(n):','    yield x','g = path('+n+')','v = next(g, None)'],b<n?2:4,strip(range(n),p,b),'Returned   '+shown,[['Length',n],['Requests',b+1],['Latest value',shown],['Values left',Math.max(0,n-b-1)]]);
  },
  [value('The same generator yields 0, 1, 2. What does the second next call return?',1,'One earlier request consumed zero.'),nextQ(1)],
  (i,r)=>{
    const n=i+6,k=i%4+1;
    return work('A fresh generator yields each value of range('+n+') in order. The same caller makes '+k+' successful requests.'+(r?' It then requests all remaining values and one extra with next(g, None).':''),
      ...(r?[count('Total requests, including the extra?',n+1,'requests','Every actual item is requested once before the extra call.'),
        Q(i,'What does the extra call return?', 'None','Zero','The last item again','The default is returned after the last yield.')]:
      [count('Number of values still available?',n-k,'values','Subtract successful requests from available values.'),
       value('Next yielded integer?',k,'The first yielded integer was zero.')]),nextQ(i));
  });

 const profileQ=i=>Q(i,'Can the call count alone identify the slowest routine?', 'No, time per call can differ.','Yes, the most frequent is always the slowest.','Yes, Python fixes every call to one millisecond.','Compare measured time as well as frequency. The records describe only the displayed workload.','Distinguish frequency from duration.');
 function meter(values,p){
   const max=Math.max(1,...values);
   return values.map((x,j)=>{
     const y=112+110*j;
     return label(492,y-10,(j?'draw':'scan')+'   '+x,j?A:T,24)+
      rect(391,y+6,217,30,6,K,D)+rect(395,y+10,209*x/max*p,22,4,j?A:T);
   }).join('');
 }
 lesson(63,'Which call cost more','Compare call frequency, per-call self time and cumulative self time in a fixed illustrative profile.',
  'Two functions share a trace.|The first runs more often.|The second spends longer per call.|Which accounts for more measured time?',
  make('What is a call count?', 'Number of invocations','Total memory in bytes','Milliseconds per call','A call count is a frequency.'),
  make('What does self time exclude?', 'Time inside called functions','The routine’s own instructions','All timing information','Self time counts work attributed directly to the selected function.'),
  [ctrl('Steps','2','4','6'),ctrl('Readout','Calls','Self time')],[[0,0],[1,0],[1,1],[2,1]],
  'The fictional profiler attributes one millisecond to each scan call and three milliseconds to each draw call. Their costs exclude subcalls. These are invented teaching data and do not report device performance. Compare equal workloads before interpreting measurements.',
  'Identify the more frequent call. Switch to total self time under the same workload and check whether the ranking changes.',
  (a,b,p)=>{
    const n=2*a+2,scans=2*n,draw=n*(b?3:1);
    return instrument('Illustrative profile   ·   '+(b?'ms':'calls'),['for j in range('+n+'):','  scan()','  scan()','  draw()'],b?3:1,meter([scans,draw],p),b?'Total self time in ms':'Number of calls',
      [['Steps',n],['Measure',b?'Self time (ms)':'Calls'],['scan',scans],['draw',draw]]);
  },
  [count('Three calls take 4 ms of self time each. Total self time?',12,'ms','Sum the three separate costs.'),profileQ(1)],
  (i,r)=>{
    const n=i+5,k=2+(i+Number(r))%4;
    return work('In a fictional profile, scan has '+n+' calls at '+k+' ms of self time each. Draw has '+(n*2)+' calls at one ms each. Ignore all other work.',
      count(r?'Combined self time?':'Total scan self time?',n*k+(r?2*n:0),'ms','Multiply cost by calls for each requested routine. Add only the requested totals.'),
      ...(r?[Q(i,'Which routine has more total self time?',k===2?'They tie.':'scan',k===2?'scan':'They tie.','draw','The draw routine runs twice as often with one millisecond per call.')]:[]),profileQ(i));
  });

 const memoryQ=i=>Q(i,'What is the tradeoff under this consumption model?', 'The stored list supports repeated passes but retains all items.','A single generator automatically replays forever.','Both forms must retain the entire output sequence.','A one-pass generator can yield on demand. To produce items again after exhaustion requires a fresh producer or stored values.','Separate current work from retained history.');
 lesson(64,'A route too long to keep','Compare stored and streamed histories for one-pass totals, retained outputs and replay.',
  'Both programs visit the same cells.|One stores the complete route.|The other requests values as needed.|Which history can be read again?',
  make('Can sum consume a generator directly?', 'Yes, it accepts an iterable.','No, every value must be stored first.','No, sum sorts its input.','sum can accumulate an iterable without first materializing the whole sequence.'),
  make('After sum exhausts a generator, what does a second sum on that same object give?', 'Zero because no elements remain','The same nonempty total again','The first yielded item','sum starts with zero by default, and the generator now has no items.'),
  [ctrl('Cells','4','20','200'),ctrl('History','List','Generator'),ctrl('Pass','First','Again')],[[0,0,0],[2,0,0],[2,1,0],[2,1,1]],
  'The code records each position from zero through n - 1. On Again the caller repeats only sum(xs). The model counts route items retained by the producer after the pass. It excludes the accumulator, iterator overhead and Python object sizes. The grid is a 20-item preview. This is not a byte measurement. The sum of consecutive integers from zero through n - 1 is n × (n - 1) / 2.',
  'Compare equal first-pass totals for the 200-cell route. Repeat sum on the same source and explain why only the stored version can be reread.',
  (a,b,c,p)=>{
    const n=[4,20,200][a],total=c&&b?0:n*(n-1)/2,kept=b?0:n;
    let g=repeat(20,j=>rect(395+(j%5)*44,81+Math.floor(j/5)*37,34,29,5,j<kept?'#237269':K,j<kept?T:D))+
      tick(397,241,204,p)+label(502,280,'Retained '+kept,A,22);
    return instrument((b?'Generator':'Stored list')+'   ·   pass '+(c+1),['n = '+n,(b?'xs=(x for x in range(n))':'xs = list(range(n))'),'v = sum(xs)',...(c?['v = sum(xs)']:[])],c?3:2,g,'v = '+total,
      [['Route length',n],['Source',b?'Generator':'List'],['Pass',c+1],['Total',total],['Items retained',kept]]);
  },
  [value('After a generator yielding 1, 2, 3 has been exhausted, what does sum return on the same generator?',0,'No values remain for the second sum.'),memoryQ(1)],
  (i,r)=>{
    const n=i+5;
    return work('One program stores list(range('+n+')). Another creates a generator expression over the same range. The caller sums each source once.'+(r?' It then calls sum a second time on each same source.':' Count only output items retained for replay after the pass.'),
      count(r?'Second sum of the list?':'Items retained for replay by the list?',r?n*(n-1)/2:n,r?'coordinate units':'items','range starts at zero and excludes its stop. A list retains every element.'),
      value(r?'Second sum of the same generator?':'Output items retained for replay by the exhausted generator?',0,'An exhausted generator offers no remaining output and does not cache a replay list.'),memoryQ(i));
  });

 // Applied cases are separate from the original question generators. Replaying
 // an older journal must still present exactly its original questions and keys.
 function investigate(k,hint,worked,observe,generate){
   const m=bank[lessonId(k)];
   m.support={hint,worked};
   if(observe)observations[k]=observe;
   m.investigation=(i,review=false)=>generate(cycle(i),review);
 }
 // Carry the reason for each wrong choice through option shuffling.
 function choose(i,ask,key,[b,whyB],[c,whyC],why,clue){
   const q=Q(i,ask,String(key),String(b),String(c),why,clue);
   q.diagnosis=q.options.map(s=>s===String(b)?whyB:s===String(c)?whyC:why);
   return q;
 }

 // C01 · Numbers, names and an allocation that survives changed readings.
 investigate(11,
  'Mira asks you to check the unit. Does your result describe one share or the whole supply?',
  'A spool holds 15 m. Five equal cuts of 3 m use all 15 m. A shorter 10 m spool makes five cuts of 2 m. Both pass the same check, length per cut × cuts = length available.',
  null,
  (i,review)=>{
    const pairs=i+3,cut=2*pairs+1,extras=review?3:0,n=review?4:2;
    const total=cut+extras;
    return work(`A tailor has ${total} m of ribbon.${review?' Set aside 3 m for a border.':''} Use the ${review?'remaining':'full'} length for ${n} equal sashes. Fractions of a meter are allowed.`,
      choose(i,'How many meters go into one sash?',cut/n,
        [Math.floor(cut/n),'Whole meters would leave a usable piece.'],[cut,'This covers all the sashes together.'],
        `${cut/n} m on each of ${n} sashes uses ${cut} m.`, 'Check a proposed cut by laying the sashes end to end.'),
      choose(i+2,'Next time twice as many sashes must fit the same usable length. How long is each in meters?',cut/(2*n),
        [cut/n,'The old length would need another spool.'],[cut*2/n,'Longer cuts would use more ribbon for each sash.'],
        `Each of the first pieces splits into two, giving ${cut/(2*n)} m apiece.`,'Pair the new pieces. What must one pair replace?'));
  });

 investigate(12,
  'Look at x before the multiplication. Does it stand for a count or a label?',
  'For tag = "03", print(tag * 2) writes 0303. For count = int(tag), print(count * 2) writes 6. Converting drops the leading zero because the result is an integer.',
  t=>`out is ${t.out} (${t.Type}). ${t.Type==='str'?'Pin the text, then convert x. Does the same multiplier still copy digits?':'Compare with a quoted input. Which line decides what * does?'}`,
  (i,review)=>{
    const n=i+12,k=2+i%2,s=(review?'0':'')+n;
    return work(`A seed packet carries the text tag "${s}". The printer runs tag = "${s}" and then print(tag * ${k}). A second screen needs the number of seeds in ${k} such packets.`,
      choose(i,'What characters appear on the printer?',s.repeat(k),
        [n*k,'Multiplication of counts requires conversion first.'],['"'+s.repeat(k)+'"','Quote marks delimit the text in source. print writes the contents.'],
        `The ${s.length} characters repeat ${k} times. The printer writes ${s.repeat(k)}.`,'Distinguish the text itself from the marks used to write it in code.'),
      choose(i+1,`Which expression computes the seed count ${n*k} as an integer?`,`int(tag) * ${k}`,
        [`int(tag * ${k})`,'Here the printer has repeated the digits before conversion.'],[`str(${n*k})`,'This would produce another text label.'],
        `Convert "${s}" once to get the integer ${n}. Then multiply by the packet count.`,'At the moment * runs, check the type on its left.'));
  });

 investigate(13,
  'A name records a value when its assignment runs. Which name appears on the left of the last line?',
  'With x = 10 and saved = x, both names refer to 10. Then x = x - 2 evaluates 10 - 2 and binds x to 8. print(saved) still writes 10.',
  t=>`x is ${t.x}. ${t.saved==='Unbound'?'No line has set saved yet. Advance one line.':t.x===t.saved?'Pin this pair. Which name will the third line change?':`saved remains ${t.saved}. Find the last line that wrote to it.`}`,
  (i,review)=>{
    const n=i+7,h=2+i%3,x=n+h,z=review?x+n:x;
    return work(`A greenhouse counts new shoots. Run these lines in order. shoots = ${n}, early = shoots, shoots = shoots + ${h}${review?', shoots = shoots + early':''}, print(early, shoots).`,
      choose(i,'Which pair appears on the console?',`${n} ${z}`,
        [`${z} ${z}`,'Only the name on the left gets the new count.'],[`${n} ${n}`,'The assignment to shoots uses the old count and adds to it.'],
        `early kept ${n}. The updated value of shoots is ${z}.`,'Underline the last assignment to each name.'),
      choose(i+1,'Which expression gives the increase since the first count?', 'shoots - early',
        ['early - shoots','This reverses the order of the readings.'],['shoots = early','That would overwrite the final reading.'],
        `The increase is ${z} - ${n} = ${z-n}.`,'Subtract the starting value from the ending value.'));
  });

 investigate(14,
  'Treat each night as a fresh run. Which figures can the scheduling desk change?',
  'On a different schedule, a 25-minute window loses 5 minutes to setup. Five 4-minute exposures then fill it. For ten targets each exposure lasts 2 minutes. The setup time comes out only once.',
  t=>{
    const states=Object.keys(t).filter(k=>k.startsWith('After ')),j=states.length-1;
    return j?`Step ${j} ends at ${t[states[j]]}. Compare with ${t[states[j-1]]}. Did ${t['Line '+j]} change position, heading or neither?`:'No command has run. Move one step, then turn. What changed?';
  },
  (i,review)=>{
    const setup=review?5:0,usable=review?6*i+33:4*i+22,total=usable+setup,n=4,m=8,first=usable/n,last=usable/m;
    const available=review?'(minutes - 5)':'minutes';
    return work(`The telescope has ${total} minutes tonight and ${n} targets. Tomorrow it has the same time and ${m} targets.${review?' Each night, reserve 5 minutes once for setup.':''} Every target on a given night gets equal time. Use every available minute. The scheduler reads minutes and targets anew each night.`,
      choose(i,'Which pair gives the minutes per target tonight and tomorrow?',`${first} then ${last}`,
        [`${first} then ${first}`,'The second schedule would run beyond closing.'],[`${last} then ${first}`,'The busier night has the longer exposures in this pair.'],
        `${n} × ${first} and ${m} × ${last} each account for ${usable} minutes.`,'Check whether each proposed schedule fits its window exactly.'),
      choose(i+1,'Which line keeps working when either input changes?',`slot = ${available} / targets`,
        [`slot = ${available} / 4`,'The schedule still assumes four targets.'],[`slot = targets / ${available}`,'This quantity is in targets per minute.'],
        'A slot is a duration. Multiplying it by the current target count recovers all the observing time.','What unit does each proposed line produce?'),
      choose(i+2,`A rival scheduler always uses ${usable} / targets. Which night would expose the fault?`,`${total+4} minutes, 4 targets`,
        [`${total} minutes, 6 targets`,'This changes the target count while leaving the fixed time correct.'],[`${total} minutes, 12 targets`,'A larger target list still uses the original time budget.'],
        `With ${total+4} minutes, ${usable+4} minutes are available. The rival still schedules ${usable}.`,'Find a test that changes the quantity the rival has frozen.'));
  });

 // C02 · A weather station needs a decision at the boundary and a finite run.
 investigate(21,
  'Cover the second comparison. Could either value of that comparison still change the result?',
  'With cloud = 3, cloud < 3 is False. In cloud < 3 and ready(), Python can stop there. In cloud < 3 or ready(), it has to call ready().',
  t=>`The first test is ${t['x < 3']}. Python ${t['Second test'].toLowerCase()} the second test and got ${t.go}. Switch only the operator. Is the second check still needed?`,
  (i,r)=>{
    const limit=i+6,wind=limit+i%3-1,first=wind<limit,power=i%2,skip=r?first:!first,truth=r?first||!!power:first&&!!power;
    return work(`A weather logger reads wind = ${wind}, limit = ${limit}, power = ${power}. Its ${r?'backup':'normal'} mode runs go = (wind < limit) ${r?'or':'and'} (power > 0).`,
      choose(i,'What is the signed margin limit - wind?',limit-wind,
        [limit-wind+1,'Including the threshold itself adds an extra unit.'],[limit-wind-1,'A strict test changes acceptance, not the measured difference.'],
        `The margin is ${limit} - ${wind}. Equality gives no room below the limit.`,'Compute the difference before checking power.'),
      choose(i+1,'Which entry belongs in the execution log?',`${truth?'True':'False'}, power ${skip?'skipped':'checked'}`,
        [`${truth?'True':'False'}, power ${skip?'checked':'skipped'}`,'The result fits. Revisit whether wind settled it on its own.'],
        [`${truth?'False':'True'}, power ${skip?'skipped':'checked'}`,'The checks are in the right order. Recombine their truth values.'],
        `The wind test is ${first?'True':'False'}. With ${r?'or':'and'}, Python ${skip?'already has its answer':'must also check power'}.`,
        'Read from left to right and stop as soon as the result is certain.'));
  });

 investigate(22,
  'Read each indentation level. Where does the choice between branches end?',
  'When x = 7, if x <= 7 selects the first block. If it adds two, x becomes 9. A later unindented x -= 1 runs either way and leaves 8.',
  t=>`Python chose ${t.Branch}. x ended at ${t['Final x']}. Pin the result and switch the comparison. Which starting position makes that matter?`,
  (i,r)=>{
    const n=i+4,offset=r?2:0,a=n-1+offset,b=n+1+offset;
    return work(`A rain gauge starts at x = ${n}. If x < ${n}, run x += 1. Otherwise run x -= 1.${r?' After the branch, run x += 2 in either case.':''} A technician proposes changing < to <=.`,
      choose(i,'What are the final readings with the old and proposed tests?',`${a} then ${b}`,
        [`${b} then ${a}`,'Check which symbol accepts equality.'],[`${a} then ${a}`,'One test can take the upper branch at the threshold.'],
        `Equality selects else with < and if with <=.${r?' Both readings then increase by two.':''}`,'Pick one indented block per run.'),
      choose(i+2,'Which starting reading distinguishes the two tests?',n,
        [n-1,'Both tests accept this lower reading.'],[n+1,'Both tests reject this higher reading.'],
        'Only equality separates the two branches.','Find a value that belongs to one accepted set and falls outside the other.'));
  });

 investigate(23,
  'Write the first reading time. Advance by the step while the next time stays below the stop.',
  'range(2, 9, 3) visits 2, 5 and 8. The next tick would be 11, so this schedule collects three samples.',
  t=>`The log has ${t.Iterations} readings. The last j is ${t['Last j']}. Keep the stop fixed and change the start. Which reading disappears?`,
  (i,r)=>{
    const step=r?3:2,first=i+1,n=3+i%4,stop=first+n*step-(r?1:0),last=first+(n-1)*step;
    return work(`A balloon takes one temperature reading at each minute listed by range(${first}, ${stop}, ${step}). The third argument is the spacing in minutes.`,
      choose(i,'When does the last reading arrive?',last,
        [stop,'The stop is outside the range.'],[last+1,'This minute falls between scheduled ticks.'],
        `${last} is reachable from ${first} in steps of ${step}. Another step reaches or crosses ${stop}.`,'Count forward from the start by the spacing.'),
      choose(i+2,'How many readings are transmitted?',n,
        [n+1,'The first excluded tick cannot transmit.'],[n-1,'Include the sample at the starting minute.'],
        `The ${n-1} gaps connect ${n} observations.`,'Count samples and gaps separately.'));
  });

 investigate(24,
  'Compare the first rejected reading with the last accepted one. What is the guard doing at equality?',
  'From 4 with a goal of 6, while x < 6 plus x += 1 visits 5 and 6. The test at 6 fails. If an update jumps by two, check the distance to the goal before assuming an exact stop.',
  t=>`The target was ${t.Goal}. After ${t['Body runs']} updates the gap is ${Number(t.Goal)-Number(t['Final x'])}. ${t.Goal===t['Final x']?'Try a different target.':'Which test let the final update through?'}`,
  (i,r)=>{
    const start=i+2,step=r?2:1,n=3+i%3,goal=start+n*step;
    return work(`The station must stop at tick ${goal}. It starts at x = ${start}. The loop runs while x <= ${goal} and adds ${step} to x each time. The patch changes <= to <.${r?' A second trial starts one tick later.':''}`,
      choose(i,'Where does the original loop stop on the first trial?',goal+step,
        [goal,'The original test still accepts equality.'],[goal-step,'The next update is still allowed below the target.'],
        `At ${goal}, the old guard permits one more update of ${step}.`,'Try the old guard with x exactly at the target.'),
      choose(i+1,'How many updates does the patch perform from the original start?',n,
        [n+1,'The unsuccessful guard test performs no update.'],[n-1,'Count the update that first reaches the target.'],
        `${start} plus ${n} updates of ${step} reaches ${goal}.`,'Count advances rather than guard checks.'),
      r?choose(i+2,'Does the patch still stop exactly if the start moves one tick later?',`No, it reaches ${goal+1}.`,
        [`Yes, it reaches ${goal}.`,'This start leaves an odd gap for an even step.'],['No, it runs forever.','A positive step eventually makes the guard fail.'],
        'The strict test prevents a move at equality. A final two-tick step can still cross the target.','List the reachable ticks on the second trial.'):
      choose(i+2,'What proves that the patched loop finishes?', 'Each update shrinks a positive whole-number gap by one.',
        ['The loop checks its condition once.','The guard is checked again before every update.'],['The target is positive.','A positive target would still allow a stalled counter.'],
        'The gap reaches zero after a finite number of updates.','What quantity gets smaller on every pass?'));
  });

 // C03 · Positions preserve observations. Keys identify sensors or packets.
 investigate(31,
  'Count positions from zero on the left or from minus one on the right. Which end just changed?',
  'With [6, 9], index 1 and index -1 both select 9. Append 0. Index 1 still gives 9, but index -1 now gives 0.',
  t=>`Index ${t['Index used']} points to position ${t['Position from zero']} and reads ${t.x}. Pin it, change the list length and compare again.`,
  (i,r)=>{
    const n=i+6,last=r?n+3:0,idx=r?-2:-1,read=r?0:n,after=r?n:last;
    return work(`A sensor log starts as [${n+1}, 0, ${n}]. A new reading arrives with log.append(${last}). Both zero and repeated values are valid.`,
      choose(i,`What does log[${idx}] read before and after the append?`,`${read} then ${after}`,
        [`${read} then ${read}`,'A negative index is relative to the current end.'],[`${after} then ${read}`,'Read the shorter log first.'],
        `The positions from zero are ${3+idx} before and ${4+idx} afterward.`,'Mark the final item as -1 in each version.'),
      choose(i+2,`Which index from zero still selects the original ${n}?`,2,
        [3,'This is the newly appended position.'],[1,'Position 1 contains the zero reading.'],
        `The item ${n} remains third, at index 2.`,'Appending leaves earlier positions intact.'));
  });

 investigate(32,
  'A display of zero could be a reading or a fallback. Check whether the key exists.',
  'Given d = {"W": 0}, d.get("W", 0) and d.get("E", 0) both produce zero. Only "W" in d is True. Reading E leaves the dictionary size at one.',
  t=>`${t['Line 3']} gives ${t.v}. ${t.C==='Missing'&&t.v==='0'?'This zero came from the fallback.':'Check the stored entry.'} The dictionary still has ${t['Stored keys']} ${t['Stored keys']==='1'?'key':'keys'}.`,
  (i,r)=>{
    const n=i+7,k=r?'B':'A',absent=r?'A':'B';
    return work(`The sensor map begins as d = {"${k}": 0, "C": ${n}}. Update d["C"] = ${n+2}. The display now reads d.get("A", 0) and d.get("B", 0). Both show 0.`,
      choose(i,'Which sensor really reported zero?',k,
        [absent,'That key is missing. The display supplied a default.'],['Both','A fallback can make an absent reading look measured.'],
        `Only ${k} has a stored zero. Membership in d distinguishes the missing reading.`,'Compare the displayed keys with the keys actually written.'),
      choose(i+1,'What does d contain after both reads?',`2 keys, C = ${n+2}`,
        [`3 keys, C = ${n+2}`,'get does not insert the missing key.'],[`2 keys, C = ${n}`,'Assigning to C replaces its earlier value.'],
        `C now maps to ${n+2}. The update reuses its key and both lookups leave the map intact.`,'Count assignments to new keys separately from updates.'));
  });

 investigate(33,
  'Keep one tally for the total and another for how many readings contributed.',
  'In [3, 0, 3], both threes count. The sum is 6 and all three readings contribute, giving a mean of 2. Ignoring zero keeps the sum but changes the mean.',
  t=>t.x==='Unbound'?'The total is zero before the first reading. Advance once.':`After ${t['Items processed']} readings, x is ${t.x} and the sum is ${t.total}. Which of those keeps the earlier readings?`,
  (i,r)=>{
    const n=3*(i+2),h=r?n/3:0,total=2*n+h,seen=r?4:3;
    return work(`Independent sensors report [${n}, 0, ${n}${r?', '+h:''}]. Every position is a new measurement. One loop adds each reading to total. Another counts a reading only when it is nonzero.`,
      choose(i,'Which sum and sample count belong in the mean?',`${total} over ${seen}`,
        [`${total} over ${seen-1}`,'The zero contributes to the number of measurements.'],[`${total-n} over ${seen-1}`,'Two sensors can genuinely agree. Neither report is a duplicate packet.'],
        `All ${seen} positions count. The repeated value contributes twice to ${total}.`,'Give every position one tally, even when the sum stays still.'),
      choose(i+1,'How does counting only nonzero values affect the reported mean?','It makes the mean too large.',
        ['It makes the mean too small.','The positive numerator stays fixed while the divisor gets smaller.'],['It has no effect.','The total stays the same, but the denominator changes.'],
        'Excluding a real zero divides the same positive sum among fewer samples.','Compare what the two loops do on the second reading.'));
  });

 investigate(34,
  'Identify a packet by its ID. Agree on a rule for repeated IDs before counting. Test for a missing value separately.',
  'Packets P = 0, Q = None, R = 6, P = 0 contain three IDs. Keep the latest reading per ID. Q is missing. The two measured values average 3.',
  t=>`${t.Processed} stops, ${t.Keys} distinct cells. ${Number(t.Processed)>Number(t.Keys)?'A repeated key adds a visit. Find its count.':'Check the key count when a stop repeats.'}`,
  (i,r)=>{
    const a=i+4,b=a+2,latest=r?a+4:a,mean=(latest+b)/3;
    return work(`The packet log, in order, reads A = ${a}, B = None, C = 0, D = ${b}, A = ${latest}. Keep the latest value per ID. None means missing. Report a mean using every measured ID.${r?' The last A corrects the first one.':''}`,
      choose(i,'Which observations belong in the mean?',`A = ${latest}, C = 0, D = ${b}`,
        [`A = ${a}, A = ${latest}, C = 0, D = ${b}`,'Both A packets refer to the same ID.'],[`A = ${latest}, D = ${b}`,'C has a measured zero. It belongs in the count.'],
        `Updating A leaves four keys. Only B lacks a value, so three measured IDs remain.`,'Write one current entry per ID before filtering.'),
      choose(i+1,'Which calculation should the report show?',`${latest+b} / 3`,
        [`${latest+b} / 4`,'That includes B in the denominator.'],[`${latest+b+a} / 4`,'That counts two A packets toward the mean.'],
        `The measured sum is ${latest+b}. There are three contributing IDs${Number.isInteger(mean)?', so the mean is '+mean:''}.`,'Compare the number of measured IDs with the number of stored keys.'),
      choose(i+2,'Which filter keeps the right values from the updated map?','if value is not None',
        ['if value','Both zero and None would fail this test.'],['if value != 0','This loses the real zero and still accepts None.'],
        'Testing for None explicitly retains a measured zero.','Try each filter once with None and once with 0.'));
  });

 // C04 · Calibrate a detector, then reuse the routine for another instrument.
 investigate(41,
  'Match each value to the parameter in the same position. Which value will be subtracted?',
  'For gap(end, start), gap(9, 4) gives 5. Reversing the call gives 4 - 9, or -5. The function body stayed the same.',
  t=>`end received ${t.end} and start received ${t.start}. The signed gap is ${t.d}. Reverse the arguments and check the sign.`,
  (i,r)=>{
    const raw=i+9,bias=r?raw+3:2+i%3,d=raw-bias;
    return work(`A detector reports ${raw} counts. Its dark reference is ${bias}. The function correct(signal, dark) returns signal - dark. The technician writes correct(${bias}, ${raw}).`,
      choose(i,'What does that call actually return?',-d,
        [d,'That order would give the intended calibration. Check the actual first argument.'],[raw+bias,'The function subtracts the second argument.'],
        `signal receives ${bias} and dark receives ${raw}. Their difference is ${-d}.`,'Bind the arguments in the order written.'),
      choose(i+1,'Which call subtracts the reference from the detector reading?',`correct(${raw}, ${bias})`,
        [`correct(${bias}, ${raw})`,'The reference would be treated as the signal.'],[`correct(${raw}, ${raw})`,'This subtracts the reading from itself.'],
        `The corrected value is ${d}. A negative value is possible when the reference is larger.`,'Use the role of each number, regardless of its size.'));
  });

 investigate(42,
  'Give the console and the caller separate columns. Which statement writes to each?',
  'A function runs print(7), then return 5. Calling y = f() writes 7 and binds y to 5. Without the return line, y receives None.',
  t=>`The console ${t.Printed==='–'?'is empty':'shows '+t.Printed}. The caller received ${t.y}. Choose another body and compare both channels.`,
  (i,r)=>{
    const raw=i+9,out=raw-3;
    return work(`A function computes v = ${raw} - 3. It runs print(v)${r?' and then return v + 1':' and reaches the end without a return statement'}. The script runs y = read().`,
      choose(i,'Which pair gives the printed number and the value of y?',`${out} and ${r?out+1:'None'}`,
        [`${out} and ${out}`,'Displaying v does not send that value back to the caller.'],[`No output and ${out}`,'The print statement runs before the function ends.'],
        `The console shows ${out}. ${r?'The explicit return supplies '+(out+1)+'.':'Falling off the end supplies None.'}`,'Read the output line and the exit from the function separately.'),
      choose(i+2,'The new script needs y to hold v and the console to stay quiet. What replaces the lines after the calculation?', 'return v',
        ['print(v)','The console would still show the value.'],['return print(v)','Calling print writes output and supplies None.'],
        'Returning v lets the caller store it without a console message.','Test both requirements with a caller that assigns the result.'));
  });

 investigate(43,
  'Find the destination of the call. Which name in the outer script receives its answer?',
  'With raw = 20, corrected = trim(raw) can bind corrected to 18 while raw stays 20. Calling raw = trim(raw) would also change the outer name.',
  t=>`The call received ${t.Argument} and returned ${t.Returned} to ${t.Destination}. Outer x is ${t['Outer x']}. Switch the destination and check again.`,
  (i,r)=>{
    const n=i+10,k=2+i%4,v=n-k;
    return work(`Start with x = ${n}. Inside trim(x), the function runs x -= ${k} and returns x. Outside, run ${r?'x = trim(x), then y = trim(x)':'y = trim(x), then z = trim(x)'}.`,
      choose(i,'Which pair ends up in the outer x and y?',`${r?v:n} and ${r?v-k:v}`,
        [`${v-k} and ${v-k}`,'A local assignment does not automatically update the outer x.'],[`${n} and ${v-k}`,'Check whether the second call receives a changed value and where it stores the result.'],
        `The first call returns ${v} into ${r?'x':'y'}. The second call reads x as ${r?v:n}.`,'Track the target on the left of each outer assignment.'),
      choose(i+1,'A new observer wants both the original reading and one correction. Which single call preserves both from the start?', 'fixed = trim(x)',
        ['x = trim(x)','That replaces the outer reading.'],['trim(x)','This computes a correction and drops the returned value.'],
        'Two names let the observer compare the input with the returned result.','Which assignment leaves x alone and saves a result?'));
  });

 investigate(44,
  'A reusable routine needs an input for every reading that can vary. Try changing only the reference value.',
  'For a sensor that reads 4 too high, fix(raw, bias) can return raw - bias. The calls fix(10, 4) and fix(10, 1) give 6 and 9. A fixed subtraction of 4 fails on the second instrument.',
  t=>`${t.Version} ran ${t['Turns executed']} turns. Position is ${t.Position}, heading ${t.Heading}. Change only the version. Does the helper preserve both results?`,
  (i,r)=>{
    const n=i+10,k=r?3:2,a=2*(i%3+1),b=r?-2:a+3;
    return work(`The observatory uses calibrated(raw, dark, gain). Subtract the dark reference before multiplying by gain. A and B both read ${n}. Their references are ${a} and ${b}, respectively. Both gains are ${k}.${r?' The signed reference on B corrects a low reading.':''}`,
      choose(i,'Which body lets the caller reuse the calibration?', 'return (raw - dark) * gain',
        ['return raw - dark * gain','Multiplication would apply only to the reference.'],['print((raw - dark) * gain)','This displays a value but gives the caller None.'],
        'Parentheses group the subtraction. return makes the calibrated signal available to later steps.','Check the arithmetic order and then the output channel.'),
      choose(i+1,'Which corrected pair belongs to A and B?',`${(n-a)*k} and ${(n-b)*k}`,
        [`${(n-a)*k} and ${(n-a)*k}`,'The second call reused the first reference.'],[`${n-a*k} and ${n-b*k}`,'These values multiply only the reference by the gain.'],
        `For A, (${n} - ${a}) × ${k} = ${(n-a)*k}. For B, (${n} - ${b}) × ${k} = ${(n-b)*k}.`,'Evaluate the same body twice with fresh arguments.'),
      choose(i+2,'Which experiment isolates a mistaken fixed gain?', 'Repeat A with only its gain doubled.',
        ['Repeat A with only its dark reference changed.','This tests the reference while keeping the gain fixed.'],['Repeat both original calls.','An unchanged gain cannot expose that fixed value.'],
        'A fixed gain would miss the expected doubling of the corrected signal.','Change one suspected input at a time.'));
  });

 // C05 · Local rows are invented strings, never a file opened on the device.
 investigate(51,
  'Trace the try block in order. At which operation does the first failure occur?',
  'int("bad") raises ValueError before division starts. int("0") succeeds, but 6 // 0 raises ZeroDivisionError. Separate handlers can report a bad field and an empty batch accurately.',
  t=>t.Raised==='None'?`Division succeeded with x = ${t.x}. Change the divisor to zero. Did the handler run?`:`${t.Raised} was raised. ${t.x==='Unbound'?'x never received a result. Check the exception named after except.':'The handler supplied '+t.x+'. Compare it with an ordinary result.'}`,
  (i,r)=>{
    const n=i+7,k=2+i%3,bad=r?'?':'0';
    return work(`From two local records, field is first "${k}" and then "${bad}". Each fresh run tries x = ${n*k+1} // int(field). Only ZeroDivisionError is caught, setting x = -1. A nonnumeric field raises ValueError during conversion.`,
      choose(i,'What does the first record assign to x?',n,
        [n+1,'Floor division discards the remainder for these positive inputs.'],[-1,'A positive divisor cannot trigger this handler.'],
        `${n*k+1} contains ${n} full groups of ${k} with one left over.`,'Count only complete groups.'),
      choose(i+1,'What happens on the second record?',r?'Uncaught ValueError':'x = -1',
        [r?'x = -1':'Uncaught ValueError',r?'The handler catches division by zero only.':'A digit zero converts successfully. The next operation fails.'],['x = 0','A failed conversion or division cannot assign an ordinary quotient.'],
        r?'Conversion fails before Python reaches division.':'The conversion yields zero. The division fails and the matching handler supplies -1.','Identify the first operation that cannot finish.'));
  });

 investigate(52,
  'What name did the import bind? What type of value comes from the local data row?',
  'After import math as m, m.isqrt(int("15")) gives 3. The conversion turns a text field into an integer. Nine cells make the square and six are left.',
  t=>`${t.Function} gives side ${t.k} with ${t.Unused} unused. Switch imports and check which part of the call changes.`,
  (i,r)=>{
    const n=i+4,left=1+i%4,area=n*n+left,name=r?'isqrt':'m.isqrt';
    return work(`The local CSV row is "camera,${area}". csv.reader gives row = ["camera", "${area}"]. Only ${r?'from math import isqrt':'import math as m'} has been run for the math tools. Fit the largest whole square into row[1] cells.`,
      choose(i,'Which expression returns an integer side?',`${name}(int(row[1]))`,
        [`${name}(row[1])`,'The field is still text. isqrt expects an integer.'],['math.isqrt(int(row[1]))','This import never bound the name math.'],
        `The imported name reaches isqrt. Converting the field supplies the integer ${area}.`,'Read the import and the quote marks around the field.'),
      choose(i+2,'What side and spare cell count should the repair log show?',`${n} and ${left}`,
        [`${n+1} and 0`,'The next larger square needs more cells than this row supplies.'],[`${n} and 0`,'Some cells lie outside the complete square.'],
        `${n} × ${n} uses ${n*n} of ${area} cells. The rest are spare.`,'Compare two neighboring squares with the available area.'));
  });

 investigate(53,
  'Choose the expected value from the requirement. Then ask which input would make the proposed code disagree.',
  'A cap of 8 must turn 9 into 8. Testing only 7 misses a version that always returns its input. assert cap(9) == 8 catches that version.',
  t=>`Required ${t.Expected}, observed ${t.Actual}. ${t.Test==='Failed'?'The extra step breaks the contract. Repair the step and retest.':'The check passed. Try another input before trusting the step.'}`,
  (i,r)=>{
    const n=i+8,x=r?n-1:n+1,other=r?n+2:n-2;
    return work(`A repair routine must ${r?'raise every reading below':'lower every reading above'} ${n} to ${n} and leave others unchanged. The faulty routine returns x for every input. A test at ${other} passes. Assertions are enabled.`,
      choose(i,'Which requirement-based test exposes the defect?',`assert fix(${x}) == ${n}`,
        [`assert fix(${n}) == ${n}`,'The faulty routine agrees at the boundary itself.'],[`assert fix(${x}) == fix(${x})`,'A deterministic wrong return value still equals itself.'],
        `The contract changes ${x} to ${n}. Returning ${x} violates it.`,'Choose a case that needs a changed output.'),
      choose(i+1,'Which repair also preserves the passing case?',`Return ${n} when x ${r?'<':'>'} ${n}. Otherwise return x.`,
        [`Always return ${n}.`,'That would change a valid reading in the original test.'],[`Return x ${r?'+':'-'} 1 for every input.`,'A one-unit adjustment changes values on the protected side too.'],
        'The comparison confines the adjustment to readings on the wrong side of the limit.','Rerun the old check as well as the new one.'));
  });

 investigate(54,
  'Separate an empty log from a zero reading. Where is the earliest point that can distinguish them?',
  'A local log ["6", "0"] ends in the measured integer 0. An empty log [] has no last field. Guard the empty list first, then convert its final field only on a nonempty run.',
  t=>`Route ${t.Route} needs ${t.Expected} and produced ${t.Observed}. ${t.Result==='Fail'?'Try a guard before the lookup.':'Compare the empty route and the real zero endpoint with this same version.'}`,
  (i,r)=>{
    const n=i+7,bad=r?'?':'0';
    return work(`Local logs hold text fields. last(rows) must give None on [], the final integer on valid rows and "bad" for a nonnumeric final field. The draft directly returns int(rows[-1]). Test [], ["${n}", "${bad}"] and ["${n}"].`,
      choose(i,'How does the unguarded draft fail?',r?'IndexError, then ValueError, then success':'IndexError, then two successes',
        [r?'IndexError, then two successes':'IndexError, then ValueError, then success',r?'The question mark cannot be converted to an integer.':'The text "0" is a valid integer field.'],['Three successful conversions','The empty list fails even before conversion.'],
        'The first lookup has no endpoint. Only an invalid field at an existing endpoint can fail conversion.','Check the lookup first, then the conversion.'),
      choose(i+1,'Which repair meets all three requirements?', 'Return None for an empty list. Catch ValueError on the final conversion and return "bad".',
        ['Return None whenever the converted number is zero.','This discards a measured coordinate.'],['On any error, return None.','This makes a damaged row indistinguishable from an empty file.'],
        'A guard handles absence. A narrow handler preserves the difference between invalid data and a real zero.','Separate an absent field from a field that fails conversion.'),
      choose(i+2,`Which test exposes a patch that reads the first valid field instead of the last?`,`["${n}", "0"] must give 0.`,
        [`["${n}"] must give ${n}.`,'The first and final entries coincide in a one-item list.'],['[] must give None.','This tests the guard without selecting an item.'],
        `A first-item patch returns ${n} when the correct endpoint is 0.`,'Choose two different valid endpoints.'));
  });

 // C06 · Object identity, demand, costs and a mission design defense.
 investigate(61,
  'Draw a dot for each Rover() call. Each name points to a dot. Which dot receives the write?',
  'After a = Rover(), a.x = 3, b = a, writing b.x = 6 changes what a.x reads too. Rebinding b to a new Rover() later leaves the first object at 6.',
  t=>`${t.Instances} ${t.Instances==='1'?'instance':'instances'}. a.x reads ${t['a.x']}, b.x reads ${t['b.x']}. Change the binding and trace the write again.`,
  (i,r)=>{
    const n=i+6,v=n+3;
    return work(`A simple class Rover stores a coordinate. Run a = Rover(), a.x = ${n}, b = a, b.x = ${v}.${r?' Now run b = Rover(), b.x = 0.':''} A technician says the first rover stayed at its starting point.`,
      choose(i,'What do a.x and b.x read now?',`${v} and ${r?0:v}`,
        [`${n} and ${r?0:v}`,'b shared the first object when that coordinate was written.'],[r?'0 and 0':`${v} and ${n}`,r?'Rebinding b leaves a pointing to the first object.':'Both names still select the same attribute.'],
        `The first update changed the shared object to ${v}. ${r?'The later Rover() creates a separate object for b.':'Both names still refer to it.'}`,'Track which object b names at the moment of each write.'),
      choose(i+1,'Before any motion, which line saves just the initial integer coordinate?', 'start = a.x',
        ['start = a','This keeps a reference to the rover itself.'],['start = Rover()','This makes a new rover with no coordinate yet.'],
        'The integer remains available after a later assignment to a.x.','Decide whether the log needs an object or a value.'));
  });

 investigate(62,
  'Record every successful request, including a zero. When is the generator first out of values?',
  'If g yields 5 and then 0, three calls to next(g, None) give 5, 0, None. The second call is real data. To replay from the start, create a fresh generator.',
  t=>`Request ${t.Requests} gives ${t['Latest value']}. There are ${t['Values left']} values left. Compare the last successful request with the next one.`,
  (i,r)=>{
    const n=i+3;
    return work(`A single generator yields ${n}, 0, ${n+1} in order, then finishes. The caller uses next(g, None) four times.${r?' Before the third request it replaces g with a fresh copy of the same generator.':''}`,
      choose(i,'What do the third and fourth requests give?',r?`${n} and 0`:`${n+1} and None`,
        [r?`${n+1} and None`:`${n} and 0`,r?'The third request starts a fresh producer.':'The existing generator resumes after zero.'],['None and None','Yielding zero does not exhaust this sequence.'],
        r?'The replacement producer starts at its first item.':'The third value is the final yield. Only the next request gets the default.','Number the requests separately for each producer.'),
      choose(i+2,'Which test accepts every real reading in this stream?', 'value is not None',
        ['value > 0','This rejects the real zero and comparing None with an integer raises TypeError.'],['bool(value)','A genuine zero is false in a Boolean context.'],
        'The stream never yields None, so the caller can reserve it for exhaustion.','Try your test on both 0 and None.'));
  });

 investigate(63,
  'Group the profile by function. Multiply calls by time per call before comparing workloads.',
  'Ten scans at 2 ms use 20 ms of self time. Four draws at 6 ms use 24 ms. Doubling only the scan count shifts the larger total to scan.',
  t=>`For ${t.Steps} steps, scan shows ${t.scan} and draw shows ${t.draw} (${t.Measure}). Change just the readout. Does the ranking hold?`,
  (i,r)=>{
    const n=i+4,scan=2*n,draw=3*n;
    return work(`On a fixed synthetic run, scan takes ${scan} calls at 1 ms each. draw takes ${n} calls at 3 ms each. These are self times. The next workload ${r?'halves the scan count and leaves draw unchanged':'doubles the scan count and leaves draw unchanged'}. Per-call costs stay fixed.`,
      choose(i,'How much self time do the two routines use together on the original run?',`${scan+draw} ms`,
        [`${scan+n} ms`,'That adds the invocation counts as if all calls cost the same.'],[`${scan} ms`,'This accounts for scan alone.'],
        `${scan} ms for scan and ${draw} ms for draw add up to ${scan+draw} ms.`,'Total each routine in milliseconds first.'),
      choose(i+1,'Which routine uses more self time on the new workload, and by how much?',r?`draw by ${2*n} ms`:`scan by ${n} ms`,
        [r?`scan by ${2*n} ms`:`draw by ${n} ms`,'The gap has the right size. Check which total is larger after the change.'],['They tie.','Only the scan count changed. Compare its new total with all draw calls.'],
        `The second run assigns ${r?n:4*n} ms to scan and ${draw} ms to draw.`,'Keep draw fixed and adjust only the number of scans.'));
  });

 investigate(64,
  'Count how many times each item must be available. Can the producer be recreated? What would that cost?',
  'A replayable route of 12 cells can be stored once for 12 visits or regenerated for two passes and 24 visits. A one-time sensor feed instead needs a saved copy for exact replay.',
  t=>`Pass ${t.Pass} on the ${t.Source.toLowerCase()} gives ${t.Total}. The source keeps ${t['Items retained']} route items. Compare with another pass on the same source.`,
  (i,r)=>{
    const n=i+12,rate=2+i%3;
    return work(`Mission control receives ${n} positions at ${rate} ms per produced item. It needs one sum now and an exact second pass later. ${r?'The feed cannot be regenerated. Storage now fits the full route.':'Only one position can be retained at a time. The deterministic feed can restart from a saved seed.'} Ignore storage overhead, seed size, arithmetic and readback costs.`,
      choose(i,'Which design meets both constraints?',r?'Collect the feed in a list once and replay the list.':'Create a fresh generator from the saved seed for each pass.',
        [r?'Restart the original feed after the first sum.':'Collect the entire feed in a list.',r?'The live source never sends these items again.':'The list would exceed the one-position allowance.'],['Call sum twice on one generator.','The first sum consumes all the items. A second sum on that object sees none.'],
        r?'A stored list keeps every observation for the second pass.':'Regenerating from the same seed reproduces the positions within the retention limit.','Check both the storage budget and whether a producer can restart.'),
      choose(i+1,'What is the total production time for that design?',`${n*rate*(r?1:2)} ms`,
        [`${n*rate*(r?2:1)} ms`,r?'A stored list needs no second production run.':'Recreating the stream incurs production cost again.'],['0 ms','Reading even one fresh item has a cost.'],
        `${r?'One run':'Two runs'} of ${n} items at ${rate} ms each costs ${n*rate*(r?1:2)} ms.`,'Count fresh item productions, excluding playback.'),
      choose(i+2,'How would you challenge a claim that matching totals prove identical replays?', 'Swap two distinct positions and compare the totals.',
        ['Rerun the sum on the same list.','An unchanged total tests repeatability of the sum only.'],['Count how many positions arrived.','A different order can have the same length.'],
        'Swapping two positions changes the route without changing the sum. An ordered trace distinguishes them.','Look for a change that the total cannot detect.'));
  });
})(typeof window==='undefined'?globalThis:window);
