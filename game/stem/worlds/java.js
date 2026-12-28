/* Java · U06-P02. Authored scheduler examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'A launch queue needs a counter.|One label declares the kind of value.|The counter receives a new assignment.|Which values can the compiler accept?',
  12:'Two calculations describe one launch window.|They use exactly the same numbers.|Only the grouping marks have changed.|Which operation comes first in each?',
  13:'A dispatcher checks the remaining time.|One branch admits a mission.|The other sends it back to wait.|What happens exactly at the boundary?',
  14:'A schedule divides minutes into hours.|Two whole numbers enter the calculation.|The result lands in a decimal variable.|When could the fraction disappear?',
  21:'The scheduler calls a small method.|An argument enters the new frame.|A local variable changes inside it.|What returns to the waiting caller?',
  22:'Launch times fill a short array.|A cursor points to one position.|Move it across the row.|Which index selects the last entry?',
  23:'A request reaches the timetable boundary.|Two checks guard the array access.|One check can end the decision early.|When does the lookup actually run?',
  24:'A new timetable has no entries.|The scanner starts at the first index.|Watch the condition before each access.|Which loop handles an empty schedule?',
  31:'A mission object takes shape.|The constructor receives a starting time.|A parameter and field share a name.|Which one will keep the value?',
  32:'Pause while a method is running.|Two references point into the object store.|The method updates one departure time.|What will the original caller see?',
  33:'Two labels spell the same mission name.|Their text matches character for character.|Trace each reference to its object.|Which comparison checks the text itself?',
  34:'A slot needs two time boundaries.|Some proposed slots have no duration.|The constructor checks the incoming values.|When should it reject a request?',
  41:'A dispatcher needs a scheduling policy.|An interface names the promised operation.|Two implementations offer different decisions.|What can the caller rely on?',
  42:'One scheduler holds a policy object.|A request reaches the scheduler first.|Follow the call into the policy.|Which part chooses the next mission?',
  43:'The client repeats the same method call.|Now the policy reference points elsewhere.|Follow the selected implementation.|What decides which method body runs?',
  44:'Two missions compete for the next slot.|One leaves earlier than the other.|The other has a shorter duration.|Can the client switch rules unchanged?',
  51:'A list has a declared element type.|The compiler sees two proposed additions.|Each value travels toward the list.|Which one fits the declared type?',
  52:'Mission codes become keys in a map.|Another record carries an earlier code.|Watch the old and new values.|What happens to the number of keys?',
  53:'A pipeline starts with several missions.|A filter describes which missions qualify.|The next stage selects their durations.|When does the total become available?',
  54:'A log repeats some mission codes.|Follow each record into its group.|Count the entries inside each group.|How can we check for missing records?',
  61:'A scheduler receives a time as text.|One label breaks the expected format.|Control can leave the ordinary route.|Which handler receives that exception?',
  62:'Two workers update a shared count.|Each reads before writing a result.|Pause between those steps.|Could one update hide the other?',
  63:'A test compares two departure times.|One comes from the written requirement.|The other comes from the current implementation.|Which boundary could reveal the defect?',
  64:'A rare count mismatch interrupts dispatch.|Replay the events in a fixed order.|Now compare a single atomic update.|Which checks support the revised counter?'
 };
 const sel=(id,label,options,type='select')=>({id,label,options:options.map(String),initial:0,type});
 const range=(id,label,options)=>sel(id,label,options,'range');
 const T=(label,values)=>({label,values});
 const N=(ask,number,unit,why,clue)=>({ask,number:number===0?0:number,unit,numericTolerance:.00001,why,clue});
 function Q(i,ask,yes,no,alt,why,clue){
   const answer=(i+Math.floor(i/4)+ask.length)%3,options=i%2?[no,alt]:[alt,no];
   options.splice(answer,0,yes);
   return {ask,options,answer,why,clue};
 }
 const story=(scene,...questions)=>({scene,questions});
 const lab=(model,rows,task,note)=>({model,rows,task,note,ready:true});
 const seq=n=>Array.from({length:n},(_,i)=>i);
 const add=([x,y],[u,v])=>[x+u,y+v],mul=([x,y],k)=>[k*x,k*y];
 const mix=(a,b,u)=>add(mul(a,1-u),mul(b,u));
 const fmt=x=>Math.round(x*10000+1e-10)/10000;
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const aqua='#79fbeb',amber='#ffcc71',white='#f1fcff',rose='#ffacbb',edge='#5f92b2',navy='#021427',glass='@pane';
 const p=v=>v.map(fmt).join(',');
 const line=(a,b,c=aqua,d=5,dash='none')=>`<path d="M${p(a)} L${p(b)}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const region=(points,c=aqua,fill=glass,d=4)=>`<path d="M${points.map(p).join(' L')} Z" fill="${fill}" stroke="${c}" stroke-width="${d}"/>`;
 const panel=(x,y,w,h,c=edge,fill=navy,r=13)=>`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${fill}" stroke="${c}" stroke-width="3" rx="${r}"/>`;
 const circle=([x,y],r,c=aqua,fill=navy,d=3)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" stroke="${c}" stroke-width="${d}" fill="${fill}"/>`;
 const label=(x,y,t,c=white,d=31)=>`<text x="${fmt(x)}" y="${fmt(y)}" font-size="${d}" fill="${c}" stroke="${navy}" stroke-width="5" paint-order="stroke" text-anchor="middle">${clean(t)}</text>`;
 const fade=(body,f)=>`<g opacity="${fmt(f)}">${body}</g>`;
 const point=(a,c=aqua)=>circle(a,11,c)+circle(a,6,c,c,2);
 const mark=(a,c=amber)=>region([[-12,0],[0,12],[12,0],[0,-12]].map(t=>add(t,a)),c,navy)+circle(a,3,c,c);
 function arrow(a,b,c=aqua,width=6){
   const d=add(b,mul(a,-1)),length=Math.hypot(...d);
   if(length<5)return point(b,c);
   const v=mul(d,Math.min(20,length*.55)/length),base=add(b,mul(v,-1)),n=mul([-v[1],v[0]],.47);
   return line(a,base,c,width)+region([b,add(base,n),add(base,mul(n,-1))],c,c,2);
 }
 const graph=(pts,c=aqua,d=5,dash='none')=>`<polyline points="${pts.map(p).join(' ')}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 function stage(id,body){
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#133e63"/><stop offset="1" stop-color="#08152c"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!metal" x2=".08" y2="1"><stop stop-color="#e7f7ff"/><stop offset=".48" stop-color="#547d95"/><stop offset="1" stop-color="#0b2345"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    <pattern id="!stars" width="103" height="119" patternUnits="userSpaceOnUse"><circle cx="12" cy="4" r="1.6" fill="#b8d6fa" opacity=".35"/><circle cx="78" cy="52" r="1" fill="#95ccef" opacity=".46"/></pattern>`;
   const field=`<rect width="800" height="450" fill="@sky"/><rect width="800" height="450" fill="@stars"/>`+
     fade([322,336,369].map(r=>circle([400,230],r,edge,'none',1)).join(''),.22);
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','jv'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#jv'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U06-P02-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Java',lines:lines[n].split('|'),
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),
     draw({time=0,mode='intro',values={},data,motion=true}={}){
       const t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4)),intro=mode==='intro';
       const u=intro&&motion?Math.min(1,(t-k*4)/4):1;
       return stage(n,paint({intro,k,u,m:(data||mission.experiment(values)).model}));
     }};
 }

 const sin=a=>Math.sin(a*Math.PI/180);
 const run=(n,title,goal,prediction,reason,controls,trials,experiment,guide,caseStudy,paint,drag)=>{
   city(n,{title,goal,prediction,reason,controls,trials,experiment,guide:[guide],
     transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true),paint,...(drag?{drag}:{})});
 };
 const stepDrag=(id,len,x,from=.1,to=.9)=>({id,value:Math.max(0,Math.min(len-1,Math.round((x-from)/(to-from)*(len-1))))});

 const badge=([x,y],name,c=white,r=26)=>circle([x,y],r,c,navy)+label(x,y+10,name,c,30);

 const select=(i,ask,key,keys,why,clue)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue);
 const glyph=(x,y,r,c=aqua)=>circle([x,y],r,c,c,2)+fade(circle([x+r*.06,y+r*.15],r*.79,navy,navy,0),.32)+
   fade(circle([x-r*.28,y-r*.34],r*.39,white,white,0),.65)+circle([x-r*.45,y-r*.42],r*.13,white,white,0);
 const plate=(x,y,w,h,c=edge)=>panel(x,y,w,h,c,'#081d32',20)+fade(panel(x+6,y+8,w-12,h-16,white,'none',14),.17);
 const guide=(x,y,t,c=white)=>label(x,y,t,c,29);


 const series=(n,f)=>seq(n).map(f).join('');
 const ivory='#ffe5b9';
 const pulse=(p,t,r=22,c=amber)=>fade(circle(p,r+12*t,c,'none',4),1-.64*t);

 const yesNo=x=>x?'Yes':'No';
 const choose=(i,prompt,keys,q,why,clue)=>select(i,prompt,keys[q],keys,why,clue);
 const plan=(n,title,goal,rule,pred,axes,trials,calculate,task,note,guideQ,caseStudy,paint,drag=false)=>{
   const [a,b]=axes;
   const controls=[range('a',a[0],a.slice(1)),sel('b',b[0],b.slice(1))];
   run(n,title,goal,pred,rule(1),controls,trials.map(([x,y,name])=>T(name,{a:x,b:y})),v=>{
     const a=v.a||0,b=v.b||0,[m,rows]=calculate(a,b);
     return lab({...m,a,b},rows,task,note);
   },guideQ,caseStudy,({intro,k,u,m})=>{
     const get=(a,b)=>({...calculate(a,b)[0],a,b});
     return paint(intro?get(...(k?trials[(k-1)%trials.length]:[0,0])):m,u,k,intro,get);
   },drag?({x})=>stepDrag('a',a.length-1,x):undefined);
 };


 // Glyphs depict data movement. Annotate state with text as well as color.
 const mint='#99f6be',steel='#153151';
 const show=(x,intro)=>intro?'?':x;
 const tag=(x,y,t,c=white)=>guide(x,y,t,c);
 const codeLine=(x,y,t,c=white)=>'<text x="'+x+'" y="'+y+'" font-family="monospace" font-size="30" text-anchor="middle" fill="'+c+'">'+clean(t)+'</text>';
 const deck=(t,y=34,x=400,w=708,c=aqua)=>plate(x-w/2,y,w,70,c)+codeLine(x,y+46,t,c);
 const slot=(x,y,name,value,c=aqua,width=178)=>plate(x-width/2,y-58,width,116,c)+tag(x,y-15,name,c)+codeLine(x,y+30,value);
 const bus=(a,b,t,c=amber)=>arrow(a,b,c,5)+glyph(...mix(a,b,t),8,white);
 const wire=(pts,t,c=aqua)=>{
   const d=(pts.length-1)*Math.min(t,.999),j=Math.floor(d);
   return graph(pts.slice(0,-1),c,5)+arrow(pts.at(-2),pts.at(-1),c,5)+glyph(...mix(pts[j],pts[j+1],d-j),7,white);
 };
 const led=(p,u,c=amber)=>mark(p,c)+pulse(p,u,20,c);
 const schedule=(units,t)=>line([89,383],[711,383],edge,5)+series(units+1,j=>{
   const x=89+622*j/units;return line([x,373],[x,393],ivory,3);})+led([89+622*t,383],t);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];
 const accepted=['Accepted','Rejected','Run-time type change'];
 const branch=(code,test,u,hide,top,bottom,left='Guard')=>deck(code)+slot(171,243,left,hide?'…':String(test),white,210)+
   series(2,j=>{
     const a=j===0,y=a?191:341,on=hide||a===test;
     return fade(wire([[279,243],[401,243],[401,y],[493,y]],u,a?mint:amber)+
       slot(614,y,a?'true':'false',a?top:bottom,a?mint:amber,223),on?1:.27);
   });
 const rack=(values,j,u,y=241)=>{
   if(!values.length)return plate(207,177,386,108,edge)+tag(400,241,'Empty array')+led([401,308],u);
   const w=Math.min(138,657/values.length);
   return series(values.length,i=>{
     const x=400+w*(i-(values.length-1)/2);
     return slot(x,y,'['+i+']',values[i],i===j?amber:edge,w-10)+(i===j?led([x,y+87],u):'');
   });
 };
 const frame=(x,y,w,h,name,c=aqua)=>plate(x,y,w,h,c)+panel(x+7,y+7,w-14,41,c,'#10334f',9)+tag(x+w/2,y+38,name,c);
 const stack=(x,y,t,n,c=aqua)=>series(3,i=>panel(x-104+6*i,y-47-6*i,208,94,c,steel,12))+tag(x+6,y-19,t,c)+codeLine(x+6,y+23,n);
 const bool=x=>String(Boolean(x));
 const sum=x=>x.reduce((n,v)=>n+v,0);
 const arrayText=arr=>'{'+arr.join(', ')+'}';
 const indexRule=i=>Q(i,'What is the last valid index of a nonempty array a?',
   'a.length - 1','a.length','a.length + 1',
   'Java array positions begin at zero. An array of length n ends at n minus one.','Count positions from zero.');


 // 1 · All calculations use small, finite inputs in the int range.
 const typeRule=i=>Q(i,'Which rule applies to an ordinary int variable?',
   'An assignment must be compatible with int','Any numeric expression changes its declared type','A decimal fraction is retained in an int',
   'An int stores a signed whole number. A double expression does not implicitly narrow to int in assignment.','Read the declaration before tracing the value.');
 const types=['int','double','String'];
 plan(11,'Countdown register','Trace the effect of a declared type on assignment.',typeRule,
   choose(0,'Which type stores a whole-number counter and supports ++ directly without fractions?',types,0,
     'An int is a Java integer type. A double can also increment but can represent fractions.','Choose the whole-number type.'),
   [['Literal','7','7.5','"7"'],['Declared type','int','double','String']],
   [[1,0,'Try a fractional literal.'],[1,1,'Change the variable type.'],[0,1,'Compare widening an integer.'],[2,2,'Inspect a string assignment.']],
   (a,b)=>{const val=['7','7.5','"7"'][a],ok=a===b||a===0&&b===1;
     return [{val,ok},[['Declaration',types[b]+' t = '+val+';'],['Literal type',types[a]],['Compiler',accepted[+!ok]],['Stored',ok?b===1&&a===0?'7.0':val:'No value']]];},
   'Switch the literal and declaration independently. A rejected declaration provides no run-time value.',
   'An ordinary decimal floating literal has type double. An integer literal like 7 has type int. Quoted text is a String. Assignment can widen an int to double. In these examples a cast would be required to narrow a double to int.',
   choose(1,'What is the type of the literal "42"?',types,2,'Double quotes introduce a string literal.','Ignore the digits inside the quotes.'),
   (i,r)=>{const n=i+8,t=i%2?'int':'double',part=i%3===0?'.5':'',ok=t==='double'||!part;
     return story(`Read the local declaration ${t} t = ${n}${part}; ${r?'A separate version declares double d = '+n+'; and then uses int k = (int) d;':'Consider only the shown assignment.'}`,
       choose(i,'Does the first declaration compile?',accepted,ok?0:1,'An ordinary int literal can widen. A double literal needs explicit narrowing for int.','Check the literal’s type.'),
       N(r?'Final k in the separate version?':'Whole-number part of the literal before assignment?',n,'whole units','A whole value widened to double remains exact for these small numbers. An explicit cast back gives the original integer.','Read the integer part.'),typeRule(i));},
   ({a,b,val,ok},u,k,intro)=>deck(types[b]+' t = '+val+';')+stack(150,210,'Literal',val,ivory)+
     bus([269,209],[379,209],u)+slot(496,209,'Type',types[b],aqua,218)+
     led([668,210],u,intro?white:ok?mint:rose)+tag(400,380,intro?'Assignment check':accepted[+!ok],amber));
 const precedence=i=>Q(i,'Why does a + b * c multiply first here?','Multiplication has higher precedence','Java evaluates every expression right to left','The larger operand goes first',
   'Multiplication binds more tightly than addition. Parentheses explicitly regroup subexpressions. This is distinct from the evaluation order of operands.','Build the expression tree.');
 plan(12,'Two ways to group','Compare operator precedence with explicit parentheses.',precedence,
   Q(0,'Which expression adds the offset before multiplying by three?','(t + 2) * 3','t + 2 * 3','t * 3 + 2',
     'Parentheses make the sum an operand of multiplication.','Find the grouped sum.'),
   [['Offset',2,4,6],['Form','Default','Sum first']],tData('Change the offset.','Apply parentheses.',2,'Trace a larger offset.'),
   (a,b)=>{const x=2+2*a,y=b?(x+5)*3:x+15;
     return [{x,y},[['Expression',b?'('+x+' + 5) * 3':x+' + 5 * 3'],['Inner result',b?x+5:15],['Final int',y]]];},
   'Read the tree upward. Each operator combines the two child values. Compare the result with and without parentheses.',
   'The int operands have no side effects. These trees show grouping only. In the default version multiplication groups with its two neighbors before addition.',
   N('Evaluate 2 + 5 * 3.',17,'int','Five times three gives fifteen. Add two.','Identify the higher-precedence operator.'),
   (i,r)=>{const a=3+2*i,b=2+i%2,c=3;
     return story(`int a = ${a}, b = ${b}, c = ${c}; Compare a + b * c with (a + b) * c. ${r?'Subtract the first expression from the second.':'Trace the ordinary expression.'}`,
       N(r?'Parenthesized result minus default?':'Result without parentheses?',r?a*(c-1):a+b*c,'int',
         'Only the parenthesized form multiplies a by c as well.','Draw each operator grouping.'),precedence(i));},
   ({x,y,b},u,k,intro)=>{
     const p=[400,129],q=[b?269:531,245],v=[x,5,3];
     return series(3,j=>{const a=[141+259*j,370],parent=j===0&&!b||j===2&&b?p:q;
       return bus(a,parent,u,j===1?amber:aqua)+badge(a,v[j],ivory,29);})+
       bus(q,p,u)+badge(q,b?'+':'*',amber,33)+badge(p,b?'*':'+',aqua,33)+tag(400,45,intro?'Expression tree':'Result   '+y);
   });
 const branchRule=i=>Q(i,'What happens when an if condition is false and an else is present?',
   'Only the else arm runs','Both arms run','The test repeats until true',
   'A normally evaluated boolean condition selects one branch. It does not itself create a loop.','Find the fallback arm.');
 const decisions=['Admit','Wait','Both'];
 plan(13,'Exactly on time','Distinguish strict and inclusive comparisons at a schedule boundary.',branchRule,
   Q(0,'A rule admits a task when t < 8. Does t = 8 pass?','No, equality is excluded','Yes, all boundaries pass','Both arms run',
     'A strict less-than comparison excludes equality.','Look for an equals sign.'),
   [['Time',7,8,9],['Test','t < 8','t <= 8']],tData('Try the boundary.','Include the endpoint.',2,'Move beyond the endpoint.'),
   (a,b)=>{const x=7+a,op=b?'<=':'<',ok=x<8||x===8&&!!b;
     return [{x,ok,op},[['Statement','if (t '+op+' 8) admit(); else waitHere();'],['Condition',bool(ok)],['Action',decisions[+!ok]]]];},
   'Change the clock and comparison independently. The highlighted branch is the only action taken.',
   'Assume the two action methods return normally. The operator < is strict. The operator <= includes equality. These are comparisons, while = performs assignment.',
   choose(2,'If t <= 8 admits a mission and t is 8, what runs?',decisions,0,'Equality satisfies this condition.','Read both operator symbols.'),
   (i,r)=>{const d=12+3*i,t=d+[0,1,-1][i%3],op=i%2?'<':'<=',x=t+(r?1:0),ok=x<d||x===d&&op==='<=';
     return story(`int t = ${t}; ${r?'t++; ':''}if (t ${op} ${d}) admit(); else waitHere(); Assume both actions return normally.`,
       choose(i,'Which action runs?',decisions,ok?0:1,'Use the current t. A strict comparison excludes equality.','Look for any increment before the condition.'),
       N('Value of t at the comparison?',x,'ticks','A standalone increment adds one.','Read in statement order.'),branchRule(i));},
   ({x,op,ok},u,k,intro)=>branch(x+' '+op+' 8',ok,u,intro,'admit()','waitHere()'));
 const division=i=>Q(i,'What determines whether / performs integer division here?',
   'The operand types after numeric promotion','The variable that stores the answer','The number of digits after printing',
   'Two int operands give an int quotient rounded toward zero. A double operand promotes the other int to double before division.','Focus on the expression beside /.');
 const quotients=['m / 60','(double) m / 60','(double) (m / 60)'];
 plan(14,'The missing half hour','Identify lost precision in integer division and move the conversion before the operation.',division,
   Q(0,'Which expression preserves a fractional hour for an int minute count?','m / 60.0','(double) (m / 60)','m / 60',
     'Using 60.0 introduces a double operand before division.','Check when the conversion occurs.'),
   [['Minutes',45,90,135],['Right side',...quotients]],[[1,0,'Divide ninety as integers.'],[1,1,'Convert before division.'],[1,2,'Convert the quotient instead.']],
   (a,b)=>{const m=45*(a+1),v=b===1?m/60:Math.trunc(m/60);
     return [{m,v},[['Assignment','double h = '+quotients[b]+';'],['Division type',b===1?'double':'int'],['Stored hours',v],['Minutes lost',m-v*60]]];},
   'Change the conversion position. Compare the blue minute markers and the stored hour value.',
   'Division is evaluated before assignment. Widening an already truncated int cannot restore a lost fraction. All example fractions are exact binary quarters or halves. Negative integer division truncates toward zero.',
   N('int m = 90; double h = m / 60; What does h store?',1,'hours','Integer division gives one. The subsequent widening gives 1.0.','Check the divisor literal.'),
   (i,r)=>{const m=(r?-1:1)*(60*(i+1)+15*(1+i%3));
     return story(`A signed schedule offset uses int m = ${m}; double bad = m / 60; double fixed = m / 60.0; ${r?'Check the negative offset, then trace a cast after integer division.':'Compare both values.'}`,
       N('Value of bad?',Math.trunc(m/60),'hours','The int quotient discards the fractional part toward zero.','Negative quotients move toward zero too.'),
       N('Value of fixed?',m/60,'hours','The double divisor changes the numeric promotion before division.','Keep quarter hours.'),
       ...(r?[N('Value of (double) (m / 60)?',Math.trunc(m/60),'hours','The cast widens the integer result.','Read the inner expression first.')]:[]),division(i));},
   ({m,v,b},u,k,intro)=>deck('double h = '+quotients[b]+';')+
     series(3,j=>panel(112+198*j,155,190,65,edge,navy))+
     series(m/15,j=>boxTime(j,u))+tag(400,287,m+' minutes',ivory)+tag(400,355,intro?'Stored hours?':v+' hours',aqua));
 function boxTime(j,u){return panel(117+198*Math.floor(j/4)+45*(j%4),161,42,53,aqua,glass)+
   glyph(138+198*Math.floor(j/4)+45*(j%4),182+11*sin(142*u+j*36),7,white);}

 // 2 · A frame has its own primitive parameter values. Array accesses are checked.
 const methodRule=i=>Q(i,'What happens when a method increments an int parameter?',
   'It updates its local copy','It reassigns the caller’s variable','It changes all equal integers',
   'The method receives a copy of the primitive argument value. A returned value matters to the caller only if used.','Separate the caller frame and the method frame.');
 plan(21,'Inside a call','Trace a copied integer parameter, local mutation and returned value.',methodRule,
   Q(0,'A method returns an int to a caller that ignores it. Does this by itself change the argument variable?',
     'No, the caller must use the return value','Yes, every argument is reassigned','Only the argument’s type changes',
     'An ignored return value performs no assignment in the caller.','Look for an assignment at the call site.'),
   [['Pause','Before call','In delay','After return'],['Call','delay(t);','t = delay(t);']],tData('Pause inside delay.','Capture the result in this version.',2,'Resume to the caller.'),
   (a,b)=>{const t=a===2&&b?11:8;
     return [{t},[['Method','int delay(int x) { x += 3; return x; }'],['Caller t',t],['Local x',a===1?'11':'No active frame'],['Returned',a===2?'11':'Not yet']]];},
   'Pause between the addition and return. Compare the local copy with the waiting caller.',
   'The caller starts at 8. The argument value is copied into x. Even with an assignment at the call site, t changes only after the method returns.',
   N('int t = 8; delay(t); The method adds 3 to its int parameter and returns it. What remains in t?',8,'ticks','The computed return value is ignored.','Check the caller assignment.'),
   (i,r)=>{const t=6+2*i,d=2+i%3,save=i%2===0;
     return story(`int delay(int x) { x += ${d}; return x; } The caller runs int t = ${t}; ${save?'t = ':''}delay(t); ${r?'int z = delay(t);':'Trace that call.'}`,
       N('Caller t at the end?',t+(save?d:0),'ticks','Only an assignment to t changes the caller’s integer.','Trace the assignment target.'),
       N(r?'Value stored in z?':'Value returned by delay?',t+d+(r&&save?d:0),'ticks','Each invocation adds its offset to the argument value at that call.','Trace one frame at a time.'),methodRule(i));},
   ({a,b,t},u,k,intro)=>deck(b?'t = delay(t);':'delay(t);')+frame(61,148,254,198,'Caller',aqua)+frame(485,148,254,198,'delay',amber)+
     codeLine(188,276,'t = '+show(t,intro))+codeLine(612,276,a===1?'x += 3':'inactive')+
     (a===2?bus([480,245],[320,245],u):bus([320,245],[480,245],u))+tag(400,420,['Before call','Local pause','Returned'][a]),true);
 const arrayRule=i=>Q(i,'Which field gives an array’s fixed size?','a.length','a.size()','a.length()',
   'Array length is a field. A List instead has a size() method.','An array length access has no parentheses.');
 plan(22,'Indexed departures','Use a zero-based index and distinguish it from the number of entries.',indexRule,
   Q(1,'Which expression selects the first item of a nonempty int array a?','a[0]','a[1]','a[a.length]',
     'The first index is zero.','Use the smallest permitted index.'),
   [['Cursor',0,1,2,3],['Timetable','Dawn','Dusk']],tData('Move to index one.','Keep the cursor while changing arrays.',3,'Find the final departure.'),
   (a,b)=>{const arr=[3,6,8,14].map(x=>x+10*b);return [{arr},[['Array','int[] a = '+arrayText(arr)+';'],['Length',arr.length],['Read','a['+a+']'],['Value',arr[a]]]];},
   'Drag the cursor along the timetable. Index labels sit above the stored values.',
   'A Java int array has fixed length. The number in brackets is an index, not a search for a matching value. A valid index lies between zero and length minus one.',
   N('int[] a = {6, 9, 11}; What is a[1]?',9,'ticks','Index one is the second entry.','Start at zero.'),
   (i,r)=>{const a=10+5*i,arr=[a,a-3,a+2,a-1],j=i%4;
     return story(`int[] a = ${arrayText(arr)}; int j = ${j}; ${r?'int t = a[a.length - 1 - j];':'int t = a[j];'}`,
       N('Stored t?',arr[r?3-j:j],'ticks','Evaluate the subscript, then count from zero.','In the mirrored expression, subtract j from the last index.'),
       N('Index used?',r?3-j:j,'index','The length is four.','Resolve bracket arithmetic first.'),arrayRule(i));},
   ({a,arr},u,k,intro)=>deck('int t = a['+a+'];')+rack(arr,a,u)+tag(400,409,intro?'Selected value?':'t = '+arr[a],aqua),true);
 const guardRule=i=>Q(i,'Why can a guard using && prevent a bad read?',
   'A false left operand skips the right operand','Both operands are always evaluated','An invalid read returns zero',
   'Conditional AND evaluates left to right. Once a condition is false, the rest of this chain is skipped.','Look for the first false condition.');
 const guardStatus=['Read element','Skipped','Index exception'];
 plan(23,'The last safe check','Trace short-circuit evaluation before an indexed read.',guardRule,
   Q(1,'Which condition is valid for the final index in an array of length n?','0 <= i && i < n','0 <= i && i <= n','i > n',
     'The upper bound is exclusive.','Count all legal indices.'),
   [['Index',-1,0,2,3],['Upper test','i < a.length','i <= a.length']],[[2,0,'Read the last position.'],[3,0,'Try the length.'],[3,1,'Inspect a faulty guard.']],
   (a,b)=>{const j=[-1,0,2,3][a],pass=j>=0&&j<3+b,status=pass?j===3?2:0:1;
     return [{j,pass,status},[['Array','int[] a = {3, 5, 9};'],['Expression','i >= 0 && i '+(b?'<=':'<')+' a.length && a[i] > 0'],['Outcome',guardStatus[status]],['Result',status===2?'ArrayIndexOutOfBoundsException':bool(pass)]]];},
   'Inspect the boundary check prior to the array read. The last setting intentionally models a failing read.',
   'Short-circuiting only protects the read when every boundary check is correct and appears first. The model reports an exception as a label and does not execute Java.',
   choose(1,'Length three and i = 3 with a strict upper guard. Which outcome?',guardStatus,1,'Three is excluded and the read is skipped.','Test the bound first.'),
   (i,r)=>{const n=i+3,j=[-1,n-1,n][i%3],passed=j>=0&&j<n+Number(r);
     return story(`int[] a = new int[${n}]; int i = ${j}; boolean ok = i >= 0 && i ${r?'<=':'<'} a.length && a[i] == 0; Assume allocation succeeds.`,
       choose(i,'What happens to the final indexed test?',guardStatus,passed?j===n?2:0:1,
         'A failed guard skips the read. If both pass, index equal to length still fails.','Distinguish evaluating the test from its truth.'),
       N('Largest valid array index?',n-1,'index','Subtract one from length.','Only the actual length defines the boundary.'),guardRule(i));},
   ({j,b,pass,status},u,k,intro)=>branch('0 <= '+j+' && '+j+(b?' <= 3':' < 3'),pass,u,intro,intro?'a[i]':status===2?'Exception':'a[i]','Skip'));
 const scanRule=i=>Q(i,'What makes an empty-array sum safe?',
   'Start at zero and test i < a.length before reading','Read a[0] to initialize the sum','Always read the last element once',
   'The identity for addition is zero. A pretested loop skips its body on an empty array.','What happens on the very first test?');
 plan(24,'No flights yet','Repair an empty timetable scan and preserve every valid entry.',scanRule,
   Q(0,'Which upper test safely includes all valid indices starting at zero?','i < a.length','i <= a.length','i < a.length - 1',
     'Length itself is one past the final valid index.','Consider length one as well as zero.'),
   [['Entries',0,1,3],['Loop','i <= a.length','i < a.length']],[[0,1,'Repair the empty scan.'],[1,1,'Check one entry.'],[2,1,'Check several entries.']],
   (a,b)=>{const arr=[[],[6],[6,3,9]][a];return [{arr},[['Array','int[] a = '+arrayText(arr)+';'],['Loop','int total = 0; for (int i = 0; i '+(b?'<':'<=')+' a.length; i++) total += a[i];'],['Successful reads',arr.length],['Outcome',b?String(sum(arr)):'Exception at index '+arr.length]]];},
   'Fix the upper test while the timetable is empty. Recheck one and several entries before trusting the result.',
   'The faulty loop reaches index length even when there are valid entries before it. An exception prevents normal completion. The corrected loop adds each entry once and returns a sum of zero for an empty array.',
   N('What does a safe sum initialized to zero produce for an empty array?',0,'ticks','There are no additions.','Consider the starting value.'),
   (i,r)=>{const a=i+4,xs=[a,3,a+1],arr=r?[...xs,2]:xs;
     return story(`int total = 0; for (int j = 0; j <= a.length; j++) total += a[j]; Trace an empty array, then a separate int[] a = ${arrayText(arr)}; ${r?'The proposed repair uses j < a.length - 1.':'The proposed repair uses j < a.length.'}`,
       N('First failing index of the original empty scan?',0,'index','Index zero is already invalid for an empty array.','Start with j equal to zero.'),
       N('Proposed loop total on the nonempty array?',sum(arr)-(r?2:0),'ticks','A strict test against length minus one skips the final entry.','Mark the last included index.'),
       Q(i,'Does the proposed repair sum every entry in both examples?',yesNo(!r),yesNo(r),'Both examples always throw',
         'A repair must handle the empty case and include the final valid entry in the ordinary case.','Test length one as a counterexample.'),scanRule(i));},
   ({arr,b},u,k,intro)=>deck('i '+(b?'<':'<=')+' a.length')+rack(arr,Math.min(arr.length-1,Math.floor(u*arr.length)),u)+
     tag(400,405,intro?'At the upper bound':b?'Total   '+sum(arr):'Invalid index   '+arr.length,b?aqua:amber));


 // 3 · The heap drawing uses logical object IDs, never actual addresses.
 const constructorRule=i=>Q(i,'What does this.start denote in a constructor?',
   'The current object’s field','The parameter named start','A shared field of every object',
   'The receiver this identifies the newly constructed instance. A plain start can refer instead to the parameter that shadows the field.','Look for the receiver.');
 const objectArt=(v,s,u,intro)=>{
   const [p,q]=[[185,233],[612,233]];
   return deck(s?'start = start;':'this.start = start;')+
     slot(...p,'Parameter',v,amber,206)+
     (s?wire([[185,171],[338,171],[338,302],[188,302]],u):bus([299,233],[483,233],u))+
     frame(490,148,244,167,'Mission',mint)+codeLine(612,261,'start = '+show(s?0:v,intro))+
     tag(400,403,'New instance');
 };
 plan(31,'The launch constructor','Resolve a shadowed field and distinguish it from its incoming parameter.',constructorRule,
   Q(1,'An uninitialized int instance field in a new object starts with which value?','Zero','A random value','The caller’s last integer',
     'Instance fields receive default initialization. Local variables have different definite assignment rules.','Check whether this is a field.'),
   [['Argument',5,10,15],['Body','this.start = start;','start = start;']],tData('Change the argument.','Trace parameter self-assignment.',2,'Check another new object.'),
   (a,b)=>{const v=5*(a+1);return [{v},[['Class','class Mission { int start; Mission(int start) { '+(b?'':'this.')+'start = start; } }'],['Creation','new Mission('+v+')'],['Stored field',b?0:v]]];},
   'Read the assignment target before following the value. Each setting constructs a fresh Mission.',
   'The constructor name matches its class and has no return type. The parameter start shadows the field. Assigning a parameter to itself is legal but leaves the field at its default unless another initializer ran.',
   N('Mission(int start) { this.start = start; } receives 17. Value of its int field?',17,'ticks','The explicit field receives the parameter value.','Read the assignment target.'),
   (i,r)=>{const n=i+4,m=r?i+2:0,shadow=i%2===0;
     return story(`class Job { int t${r?' = '+m:''}; Job(int t) { ${shadow?'':'this.'}t = t; } } A caller runs Job j = new Job(${n});`,
       N('Value of j.t after construction?',shadow?m:n,'ticks','A field initializer, if present, runs before this constructor body. A bare t in this body names the parameter.','Identify field versus parameter.'),constructorRule(i));},
   ({v,b},u,k,intro)=>objectArt(v,b,u,intro));
 const aliasRule=i=>Q(i,'What is copied when a Java method receives a Mission reference?',
   'The reference value','All fields into an automatic clone','The caller’s variable itself',
   'Java passes arguments by value. Two reference values can name the same mutable object. Reassigning a parameter does not reassign the caller’s variable.','Distinguish an object from a reference to it.');
 function aliasDiagram(a,b,u,intro){
   const separate=b&&a>0,v=a>0,after=a===2;
   const obj=(x,id,n)=>frame(x-111,237,222,129,'Mission '+id,mint)+codeLine(x,334,'t = '+show(n,intro&&v));
   const p=separate?218:399,q=separate?585:399;
   return slot(188,89,'Caller','m',aqua,215)+fade(slot(617,89,'Parameter','p',amber,215),after?.31:1)+
     wire([[188,148],[188,181],[p,181],[p,234]],u,aqua)+
     (after?'':wire([[617,148],[617,210],[q,210],[q,234]],u,amber))+
     obj(p,'A',v&&!b?11:8)+(separate?fade(obj(q,'B',11),after?.46:1):'')+
     tag(400,424,after?'Return to caller':v?'Paused after update':b?'Entry   ·   rebind next':'Entry   ·   delay next',ivory);
 }
 plan(32,'Two names, one object','Pause a method call and distinguish mutation through an alias from rebinding the local parameter.',aliasRule,
   Q(0,'Can a private field change through a public method of its own class?',
     'Yes, that method can update the field','No, private means immutable','Only if every field is public',
     'Private limits access. The class can still define methods that update its state.','Separate access control from immutability.'),
   [['Pause','Entry','After update','After return'],['Method path','Use received object','Reassign p first']],
   [[1,0,'Pause after changing the received object.'],[1,1,'Compare the same pause after rebinding.'],[2,1,'Return to the caller.'],[2,0,'Compare the original path.']],
   (a,b)=>{const m=a&& !b?11:8;
     return [{},[['Caller','Mission m = new Mission(8); move(m);'],['Method','void move(Mission p) { '+(b?'p = new Mission(8); ':'')+'p.delay(3); }'],['Caller m.time()',m],['Parameter p',a===2?'Frame ended':b&&a?'Mission B':'Mission A'],['Shared object?',a===2?'No active parameter':b&&a?'No':'Yes']]];},
   'Pause at entry and inspect both arrows. Advance to the update, then compare a run in which the parameter points to another object.',
   'Each Mission stores its constructor argument in private int t. Its public delay(int n) adds n to that field. time() reads it. Both references initially reach A. A faint box after return shows an earlier trace only. It makes no prediction about garbage collection.',
   N('m starts at 8. move receives m and calls p.delay(3) on that same object. What does m.time() return?',11,'ticks',
     'Both references name one object, so the update is visible through m.','Follow the arrows.'),
   (i,r)=>{const n=4+4*i,d=2+i%2,split=i%2===1;
     return story(`Mission m = new Mission(${n}); Mission q = m; move(q); The method is void move(Mission p) { ${split?'p = new Mission(0); ':''}p.delay(${d}); } ${r?'After return, q.delay(1); runs. ':''}Each instance starts at its argument. delay adds to that instance’s private time field.`,
       N('Final time through m?',n+(split?0:d)+Number(r),'ticks','A reassigned p refers elsewhere. The caller’s q still names the original object.','Draw arrows at the moment delay is invoked.'),
       Q(i,'After the call, does m == q hold?','Yes','No','The comparison is illegal','The method never reassigns either caller variable.','Both values were copied from the same reference.'),aliasRule(i));},
   ({a,b},u,k,intro)=>aliasDiagram(intro?[0,0,1,2][k]:a,intro?0:b,u,intro),true);
 const equalityRule=i=>Q(i,'Which comparison checks the character content of two non-null String values?',
   'a.equals(b)','a == b','a.length() == b.length()',
   'String overrides equals to compare contents. The == operator on references compares identity. Equal lengths are insufficient.','Choose the String content method.');
 const bools=['true','false','Compile error'];
 const logic=(i,ask,v,why,hint)=>choose(i,ask,bools,v?0:1,why,hint);
 plan(33,'The duplicate name','Predict identity and content equality using explicitly distinct or shared String objects.',equalityRule,
   Q(2,'Two non-null references point to the same String. What does == test?',
     'Reference identity','Alphabetic order','Only string length','The operator checks whether the references point to one object.','Find their destinations.'),
   [['Second label','Alias','Distinct, same text','Distinct, new text'],['Expression','a == b','a.equals(b)']],tData('Create a second object.','Switch to content equality.',2,'Change the text.'),
   (a,b)=>[{same:a===0},[['First','String a = new String("Io");'],['Second','String b = '+(a===0?'a':a===1?'new String("Io")':'new String("IoX")')+';'],['Result',bool(b?a!==2:a===0)]]],
   'Compare the text inside each box and then follow its reference. An explicit constructor avoids relying on string literal interning.',
   'Identity requires one object. Content equality for non-null String receivers compares character sequences exactly, including case. The constructor calls here intentionally create distinct objects.',
   logic(0,'a and b are distinct String objects both spelling "Io". Is a == b true?',false,'Distinct instances fail reference equality.','Compare object identities.'),
   (i,r)=>{const name='M'+(i+10),j=(i+Number(r))%3;
     return story(`String a = new String("${name}"); String b = ${j===0?'a':j===1?'new String("'+name+'")':'new String("m'+(i+10)+'")'}; ${r?'String c = b; b = a; Compare a with c.':'Compare a with b.'}`,
       logic(i,'Reference comparison with == ?',j===0,'Only an alias shares this explicitly constructed instance.','Follow the requested variable, including c when present.'),
       logic(i,'Content comparison with equals?',j!==2,'The names differ when the leading letter changes case.','Read each character.'),equalityRule(i));},
   ({a,b},u,k,intro)=>deck(b?'a.equals(b)':'a == b')+series(2,j=>{
     const x=207+j*386;return badge([x,168],j?'b':'a',j?amber:aqua)+
       bus([x,201],[a?x:400,267],u,j?amber:aqua)+(j&&!a?'':slot(a?x:400,330,j?'B':'A',j&&a===2?'"IoX"':'"Io"',mint,195));}));
 const intervalRule=i=>Q(i,'Which guard rejects every nonpositive duration with start s and end e?',
   'e <= s','e < s','e == s',
   'Equal endpoints give zero duration. A reversed pair gives a negative duration. Both violate e > s.','Check equality and reversal.');
 plan(34,'Only valid intervals','Evaluate a constructor guard for nonnegative starts and strictly positive durations.',intervalRule,
   Q(0,'Where should an invariant required from creation first be enforced?',
     'During construction','Only when printing the slot','Only after the object is shared',
     'Throwing on a bad argument prevents normal construction of the invalid interval.','Find the earliest point at which both arguments are available.'),
   [['Start',0,4,-1],['End',4,6,2]],[[1,0,'Compare equal endpoints.'],[1,1,'Admit a positive duration.'],[2,1,'Check a negative start.']],
   (a,b)=>{const s=[0,4,-1][a],e=[4,6,2][b],ok=s>=0&&e>s;
     return [{s,e,ok},[['Guard','if (s < 0 || e <= s) throw new IllegalArgumentException();'],['new Slot('+s+', '+e+')',ok?'Created':'Exception'],['Stored duration',ok?e-s:'No slot']]];},
   'Check each constructor input before the fields are assigned. The amber ticks mark the proposed boundaries.',
   'Each Slot stores final int start and end. The start is included and the end excluded. Validity requires s >= 0 and e > s. The constructor rejects all other pairs before storing them. Durations fit int here.',
   Q(0,'Slot(6, 6) with this positive-duration rule?','Rejected','Created','A duration of one is assumed',
     'Equal endpoints do not span a tick.','Check e > s.'),
   (i,r)=>{const s=3+i,e=s+[-1,0,2][i%3],test=r?e<s:e<=s;
     return story(`Slot requires 0 <= s and s < e. For new Slot(${s}, ${e}), the proposed constructor throws when s < 0 || e ${r?'<':'<='} s. Otherwise it stores both arguments.`,
       Q(i,'What does the proposed code do?',test?'Throws':'Creates a slot',test?'Creates a slot':'Throws','Fails to compile',
         'Evaluate the shown condition, even if it differs from the requirement.','Inspect the equality boundary.'),
       N('Smallest valid end under the requirement for this start?',s+1,'ticks','The end is an integer and must strictly exceed the start.','Use the requirement, not a looser implementation.'),intervalRule(i));},
   ({s,e,ok},u,k,intro)=>deck('s < 0 || e <= s')+schedule(7,u)+
     series(2,j=>{const x=89+622*((j?e:s)+1)/7;
       return line([x,360],[x,j?253:155],j?amber:aqua,5)+badge([x,j?231:153],(j?'e ':'s ')+(j?e:s),j?amber:aqua,36);})+
     tag(400,313,intro?'Guard decision':ok?'Created':'Rejected',white));

 // 4 · Client calls are fixed. Only the chosen implementation changes.
 const policyRule=i=>Q(i,'What does this declaration guarantee to a client holding Policy p?',
   'p.choose(a, b) is a valid call for int arguments','The result must be the smaller argument','Policy itself can be constructed with new Policy()',
   'The interface states the available operation and types. Its signature alone does not specify how to choose.','Separate method signature and behavior.');
 const dispatchRule=i=>Q(i,'Which determines the overridden instance method body here?',
   'The actual receiver object','The spelling of the variable','The leftmost argument',
   'The declared type controls which calls are legal. For this overridden method the receiver class determines the body at run time.','Follow the reference to its concrete target.');
 const policies=['Early','Late'];
 const policyFrames=(a,b,u,intro,lo='Early',hi='Late')=>deck('p.choose(a, b)')+
   slot(146,241,'Client','Policy p',white,209)+bus([256,241],[338,241],u)+badge([373,241],'P',aqua,32)+
   [lo,hi].map((t,j)=>{
     const y=174+151*j;
     return fade(wire([[410,241],[461,241],[461,y],[529,y]],u,j?amber:mint)+slot(634,y,t,b,j?amber:mint,189),intro||j===a?1:.29);
   }).join('');
 const policySteps=tData('Inspect the second example.','Switch the decision rule.',2,'Trace a final request.');
 const policyIntro='interface Policy { int choose(int a, int b); }';
 const args=[[4,9],[7,3],[15,20]];
 const pairs=['Arguments','4 and 9','7 and 3','15 and 20'];
 const returnPolicy=(x,y,b)=>b?Math.max(x,y):Math.min(x,y);
 const getPolicy=(a,b)=>{const [x,y]=args[a],z=returnPolicy(x,y,b);return [{x,y,z},[['Contract',policyIntro],['Body','return Math.'+(b?'max':'min')+'(a, b);'],['Result',z]]];};
 plan(41,'The client contract','Identify a legal implementation of a typed interface and use its specified behavior.',policyRule,
   Q(1,'Policy declares int choose(int a, int b);. Which implementation signature matches?',
     'public int choose(int x, int y)','private int choose(int x, int y)','public double choose(int x, int y)',
     'The implemented method must remain public and keep the int result. Parameter names can differ.','Check visibility, parameter types and return type.'),
   [pairs,['Implementation',...policies]],policySteps,getPolicy,
   'Switch between two valid implementations. Both accept two int values and return an int.',
   'A class implementing Policy supplies a public instance method with this signature. Early returns the lower time, Late the greater. The contract here omits policy-specific methods.',
   Q(1,'Which keyword declares that a class fulfills an interface?','implements','imports','constructs',
     'A class can declare implements Policy.','Find the class-to-interface link.'),
   (i,r)=>{const a=5+3*i,b=a+(i%2?2:-2),j=(i+Number(r))%2;
     return story(`${policyIntro} A concrete class declares public int choose(int x, int y) { return Math.${j?'max':'min'}(x, y); } It implements Policy. A client calls choose(${a}, ${b}) on that object. ${r?'A proposed replacement changes only public to private.':'Parameter names differ from the contract.'}`,
       N('Original result?',returnPolicy(a,b,j),'ticks','Apply the concrete body, not a guess based on the interface name.','Compare both values.'),
       Q(i,r?'Does the private replacement satisfy Policy?':'Do different parameter names alone break this contract?',r?'No, it reduces access.':'No, names may differ.',
         r?'Yes, private fulfills public access.':'Yes, parameter names must match.','The interface cannot contain an abstract method.','A matching public method can rename formal parameters but cannot reduce public access.','Check which declaration component changed.'),policyRule(i));},
   ({b,x,y},u,k,intro)=>policyFrames(b,x+', '+y,u,intro));
 const composition=i=>Q(i,'Which relationship does a Scheduler with a private final Policy field show?',
   'It holds a policy and can delegate to it','It automatically inherits every Policy implementation','It must itself implement Policy',
   'A field can hold another object. The scheduler can rely on that collaborator through its interface.','Look for a field rather than an extends clause.');
 plan(42,'A policy inside a scheduler','Trace composition and constructor injection without assuming inheritance.',composition,
   Q(1,'What lets two scheduler instances choose differently with one client call?',
     'Different policy objects supplied to the constructor','A different variable name alone','A comment beside the call',
     'A constructor can receive and retain a dependency.','Follow the stored field.'),
   [pairs,['Stored policy',...policies]],policySteps,
   (a,b)=>{const [x,y]=args[a],z=returnPolicy(x,y,b);return [{x,y,z},[['Field','private final Policy rule;'],['Constructor','Scheduler(Policy p) { this.rule = p; }'],['Method','int next(int a, int b) { return rule.choose(a, b); }'],['Result',z]]];},
   'Follow the outer method into the policy field. The inner object chooses and the scheduler returns its result.',
   'Early returns the minimum and Late the maximum. A final field cannot be reassigned after initialization. It does not make the referenced object immutable. This illustration uses stateless policies.',
   Q(0,'Which object makes the choice in return rule.choose(a, b)?','The referenced policy','The int a','The assignment operator',
     'The expression before the dot names the receiver.','Trace the field.'),
   (i,r)=>{const x=8+3*i,y=x-3,j=i%2;
     return story(`Early returns min and Late returns max. Scheduler stores its Policy argument in final field rule and next delegates to rule.choose. Policy p = new ${policies[j]}(); Scheduler s = new Scheduler(p); ${r?'p = new '+policies[1-j]+'(); ':''}A client invokes s.next(${x}, ${y}).`,
       Q(i,'Which object receives the delegated call?',policies[j],policies[1-j],'Neither','Reassigning the local p cannot rebind the stored field.','Locate the object held at construction.'),
       N('Returned time?',returnPolicy(x,y,j),'ticks','Apply the stored policy to both values.','Ignore changes to an unrelated variable binding.'),composition(i));},
   ({b,x,y},u,k,intro)=>frame(185,49,564,333,'Scheduler',mint)+slot(340,222,'rule','Policy',aqua)+
     bus([431,221],[518,221],u)+slot(616,222,policies[b],x+', '+y,amber)+bus([56,218],[242,218],u,white)+tag(400,426,'next → choose'));
 plan(43,'The receiver decides','Resolve an overridden instance method through its interface reference.',dispatchRule,
   Q(0,'Policy p = new Early(); Which body runs for p.choose when Early overrides it?',
     'Early.choose','A random implementation','Every implementation',
     'This call dispatches to the method on the actual Early receiver.','Trace the newly created object.'),
   [pairs,['Receiver',...policies]],policySteps,getPolicy,
   'Keep the declared type Policy. Switch the receiver and follow the path to the overriding method.',
   'This is overriding of one instance method. It is separate from choosing among overloaded signatures at compile time. Early uses Math.min and Late uses Math.max.',
   N('Policy p = new Late(); Late returns max. What is p.choose(5, 11)?',11,'ticks',
     'Late chooses the larger value.','Identify the receiver before calculating.'),
   (i,r)=>{const x=i*5+4,y=x+2,j=i%2,f=r?1-j:j;
     return story(`Early.choose returns the smaller time and Late.choose the larger. Policy p = new ${policies[j]}(); ${r?'Policy q = p; p = new '+policies[f]+'(); ':''}int z = p.choose(${x}, ${y});`,
       N('Value of z?',returnPolicy(x,y,f),'ticks','Use the receiver at the call site.','The declared type has not changed.'),
       Q(i,r?'Which implementation would q still call?':'Which implementation does p call?',policies[j],policies[1-j],'Both',
         'A copied reference can keep the old receiver after another variable changes.','Follow the requested variable.'),dispatchRule(i));},
   ({b,z,x,y},u,k,intro)=>policyFrames(b,x+', '+y,u,intro)+tag(373,416,intro?'Receiver?':'Returns   '+z,mint));
 const swapRule=i=>Q(i,'Why can the call site stay unchanged?',
   'Both policies implement the same choose operation','Java ignores type mismatches','The first object changes class in place',
   'The client knows the shared parameter and return types. A different implementation supplies different behavior.','Compare both signatures.');
 const jobs=[[2,8,5,2],[7,2,3,9],[4,5,6,5]];
 const best=(a,b,c,d,j)=>j?b<=d?0:1:a<=c?0:1;
 const jobChoice=(i,key)=>Q(i,'Which job is selected?',key?'B':'A',key?'A':'B','Neither',
   'Earliest compares starts. Shortest compares durations. The stated tie rule chooses A.','Read the active policy first.');
 plan(44,'Swap the rule','Compare two policies under a stable client contract, including a tie.',swapRule,
   Q(1,'A starts earlier and B is shorter. Which policy favors B?','Shortest duration','Earliest start','Both must agree',
     'The second job meets the shorter-duration rule.','Check which field the policy reads.'),
   [['Timetable','A early','B early','Duration tie'],['Policy','Earliest','Shortest']],policySteps,
   (a,b)=>{const [s,t,x,y]=jobs[a],key=best(s,t,x,y,b);return [{s,t,x,y,key},[['Contract','interface Rule { Job choose(Job a, Job b); }'],['A start and duration',s+' and '+t],['B start and duration',x+' and '+y],['Chosen','AB'[key]]]];},
   'Compare each bar’s starting position and width. Keep the schedule and change only the Rule object.',
   'A Job contains start and duration in ticks. Earliest minimizes start. Shortest minimizes duration. Both choose A on a tie. Changing policy changes the object at the call site without changing rule.choose(a, b).',
   Q(0,'Durations are both 5. Shortest uses A on ties. Selected job?','A','B','Neither',
     'A deterministic tie rule completes the policy.','Read the tie convention.'),
   (i,r)=>{const s=i*3+2,x=s+(i%2?1:-1),t=4+i%3,y=5,j=+r,z=best(s,t,x,y,j);
     return story(`Job A starts at ${s} and lasts ${t} ticks. B starts at ${x} and lasts ${y} ticks. The client calls rule.choose(a, b). Earliest minimizes start. Shortest minimizes duration. Ties choose A. Active rule is ${r?'Shortest':'Earliest'}.`,
       jobChoice(i,z),N('Chosen end time, start plus duration?',z?x+y:s+t,'ticks','Compute the finish only after choosing.','Use both fields from the selected job.'),swapRule(i),dispatchRule(i));},
   ({b,s,t,x,y,key},u,k,intro)=>deck('rule.choose(a, b)')+series(2,j=>{
     const p=j?x:s,n=j?y:t,c=j?amber:aqua,z=181+115*j;
     return badge([85,z],'AB'[j],c)+panel(154+p*41,z-29,n*41,58,c,glass)+
       pinTime([154+(p+n*u)*41,z],u,c)+(intro||j!==key?'':mark([717,z],white));
   })+tag(400,416,b?'Shortest':'Earliest',ivory));
 function pinTime(p,u,c){return glyph(...p,9,c)+pulse(p,u,13,c);}


 // 5 · Non-null keys and values. java.util and java.util.stream names are in scope.
 const genericRule=i=>Q(i,'What does List<String> constrain in these well-typed calls?',
   'The element type','The list length','The order of names',
   'A type argument constrains the elements accepted through the typed reference. It does not set a fixed length.','Read the type between angle brackets.');
 const genericTypes=['Integer','String','Object'];
 const genericCalls=['8','"8"','true'];
 const validAdd=(a,b)=>b===2||a===b;
 const gateView=(a,b,ok,t,hide)=>deck('List<'+genericTypes[b]+'> q')+stack(138,242,'Value',genericCalls[a],ivory)+
   bus([256,230],[362,230],t)+panel(373,139,36,181,hide?edge:ok?mint:rose,glass)+
   (hide||ok?bus([421,230],[529,230],t):line([340,197],[441,276],rose,8))+
   stack(631,242,'List','q',aqua)+tag(400,405,hide?'Type check':ok?'Accepted':'Rejected');
 plan(51,'Only the right type','Predict whether a typed Java collection accepts a proposed element.',genericRule,
   Q(0,'Which Java list type can store boxed integers with an Integer element type?','List<Integer>','List<int>','List<String>',
     'A generic type argument must be a reference type. Integer is the wrapper for int.','Look for the wrapper class.'),
   [['Argument',...genericCalls],['Element type',...genericTypes]],[[1,0,'Try a text value.'],[1,1,'Match the declared type.'],[2,1,'Check a boolean.'],[2,2,'Widen the element type to Object.']],
   (a,b)=>{const ok=validAdd(a,b);return [{ok},[['Declaration','List<'+genericTypes[b]+'> q = new ArrayList<>();'],['Call','q.add('+genericCalls[a]+');'],['Compiler',ok?'Accepted':'Rejected'],['Length after call',ok?'1':'No execution']]];},
   'Change a literal and a type argument independently. Each example starts from an empty mutable ArrayList.',
   'Use java.util types. An int can box to Integer and a boolean can box to Boolean. Those wrappers and String are all Object subtypes. A rejected expression does not start the program.',
   Q(1,'Does q.add(7) compile for a mutable List<Integer> q?','Yes, by boxing','No, it requires quoted digits','Only in a raw list',
     'The method argument can be boxed from int to Integer.','Recall the wrapper type.'),
   (i,r)=>{const j=(i+Number(r))%3,k=i%3,n=10+i;
     return story(`List<${genericTypes[j]}> q = new ArrayList<>(); The compiler checks q.add(${k===0?n:k===1?'"'+n+'"':'true'}); ${r?'The same source also declares int batch = '+n+';':'The proposed batch has '+n+' records.'} Assume java.util imports.`,
       choose(i,'Status of the proposed add call?',accepted,validAdd(k,j)?0:1,'Object accepts each boxed or reference value. Integer and String do not implicitly convert to one another.','Check the actual argument type.'),
       Q(i,'What is the argument type before any boxing?',k===0?'int':k===1?'String':'boolean',k===0?'String':'int',k===2?'String':'boolean',
         'Digits alone form an int literal here. Double quotes create a String. true is boolean.','Check punctuation.'),genericRule(i));},
   ({a,b,ok},u,k,intro)=>gateView(a,b,ok,u,intro));
 const mapRule=i=>Q(i,'What happens when put uses a key already in this HashMap?',
   'The value for that key is replaced','A duplicate key entry is appended','The entire map is erased',
   'Each equal key has one associated value in the map. put returns the previous value, or null here when the mapping was absent.','Check key equality.');
 const mapView=(a,b,t,hide)=>{
   const k=['A','B','C'][a],v=b?8:4;
   return deck('times.put("'+k+'", '+v+');')+series(3,i=>{
     const x=170+230*i,match=i===a;
     return badge([x,170],'ABC'[i],match?amber:ivory)+
       (match?bus([x,201],[x,259],t,amber):line([x,201],[x,259],edge,4))+
       slot(x,324,'Time',match?show(v,hide):[2,5,'—'][i],match?amber:aqua);
   });
 };
 plan(52,'One value per code','Distinguish replacing an entry from appending a duplicate key.',mapRule,
   Q(0,'A HashMap holds keys A and B. A second put for A succeeds. How many keys?',
     'Two','Three','One','Replacing the value at A leaves B untouched.','Count distinct keys.'),
   [['Key','A','B','C'],['New time',4,8]],tData('Update B.','Update B with a later time.',2,'Add the new key C.'),
   (a,b)=>{const t=b?8:4;return [{t},[['Before','A → 2, B → 5'],['Call','times.put("'+'ABC'[a]+'", '+t+');'],['Previous result',['2','5','null'][a]],['Map size',a===2?3:2]]];},
   'Trace where the key goes. The three fixed display slots show possible keys and do not imply that a HashMap preserves insertion order.',
   'The map is a mutable HashMap<String,Integer> with no null values. String keys use content equality, so distinct String objects with the same text share a mapping.',
   N('Keys A, B and A are inserted into a new HashMap. Final size?',2,'keys','A is one key across both insertions.','Count distinct names.'),
   (i,r)=>{const n=9+3*i,j=i%2?'B':'A',x=n+2;
     return story(`Map<String,Integer> m = new HashMap<>(); m.put("A", ${n}); m.put("B", 4); m.put(${r?'new String("'+j+'")':'"'+j+'"'}, ${x}); Read m.get("A"). Assume java.util imports.`,
       N('Value for A?',j==='A'?x:n,'ticks','Read the last mapping for the key whose text equals A.','Check which key was written last.'),
       N('Number of distinct keys?',2,'keys','Only A and B occur.','A new String instance does not necessarily add another mapping.'),mapRule(i));},
   ({a,b},u,k,intro)=>mapView(a,b,u,intro));
 const streamRule=i=>Q(i,'Which part initiates this stream computation?',
   'The terminal sum operation','Constructing the source variable alone','An unused filter step by itself',
   'Intermediate stages such as filter describe a lazy pipeline. A terminal operation such as sum requests the result.','Identify the result-producing call.');
 const pipeline=(xs,k,u,hide)=>{
   return series(xs.length,j=>{
     const y=96+78*j,ok=xs[j]>=k;
     return badge([107,y],xs[j],aqua)+bus([141,y],[273,y],u)+
       panel(311,y-30,136,60,hide?ivory:ok?mint:rose,steel)+codeLine(379,y+10,hide?'?':ok?'keep':'drop')+
       (ok||hide?bus([453,y],[576,y],u,mint)+badge([619,y],show(xs[j],hide),mint):'');
   })+tag(400,39,'Filter   ·   t >= '+k,amber)+tag(409,426,'Terminal sum',mint);
 };
 plan(53,'From filter to total','Follow a typed stream through filtering, transformation and a terminal sum.',streamRule,
   Q(0,'Which Java stream operation selects elements by a boolean test?','filter','sum','count',
     'filter keeps elements that satisfy its predicate.','Find the stage returning another stream.'),
   [['Minimum duration',2,5,9],['Data','Set A','Set B']],tData('Set a higher threshold.','Switch the input list.',2,'Inspect an empty match.'),
   (a,b)=>{const xs=b?[1,4,5,8]:[2,3,6,7],k=[2,5,9][a],out=xs.filter(x=>x>=k);
     return [{xs,k},[['List',xs.join(', ')],['Expression','times.stream().filter(t -> t >= '+k+').mapToInt(t -> t).sum()'],['Retained',out.length],['Total',sum(out)]]];},
   'Follow each duration across the filter gate. Compare the retained values with their terminal sum.',
   'times is a List<Integer> containing non-null elements. mapToInt unboxes the selected values. sum returns zero for an empty IntStream. These pure sequential examples do not change the list.',
   N('Times 2, 5 and 7. Filter t >= 5 then sum. Result?',12,'ticks','Five and seven pass.','Test equality carefully.'),
   (i,r)=>{const n=4+i,xs=[n-2,n,n+1,n+5],d=r?2:1;
     return story(`List<Integer> t = List.of(${xs.join(', ')}); int total = t.stream().filter(x -> x ${r?'>':'>='} ${n}).mapToInt(x -> x${r?' * 2':''}).sum(); Assume java.util imports.`,
       N('Value of total?',d*sum(xs.slice(r?2:1)),'ticks','Filter first. Transform each survivor before summing.','Check whether the boundary passes.'),
       N('Number reaching mapToInt?',r?2:3,'entries','Count surviving elements, not their values.','Look at the predicate.'),streamRule(i));},
   ({xs,k},u,j,intro)=>pipeline(xs,k,u,intro));
 const grouping=i=>Q(i,'What is the value type produced by Collectors.counting() for each group?',
   'Long','String','List<String>','The downstream collector returns a boxed long count for each key.','Distinguish keys from counts.');
 const groups=(a,b)=>['ABAA','ABBC','BACAB'][a]+(b?'B':'');
 plan(54,'A code can repeat','Group an event log by code and verify that counts account for all input entries.',grouping,
   Q(0,'What would fail the basic conservation check on a complete grouped log?',
     'Total group counts differ from input length','Two groups have the same count','A code occurs more than once',
     'Each input belongs to exactly one of these disjoint groups.','Sum the counts.'),
   [['Log','A B A A','A B B C','B A C A B'],['Extra event','None','B']],tData('Change the log.','Include another B record.',2,'Compare with the longer file.'),
   (a,b)=>{const s=groups(a,b),items=s.split(''),counts='ABC'.split('').map(n=>items.filter(x=>x===n).length);
     return [{s,counts},[['Input',items.join(' ')],['Expression','codes.stream().collect(Collectors.groupingBy(x -> x, Collectors.counting()))'],['A, B, C totals',counts.join(', ')],['Groups present',counts.filter(Boolean).length],['Sum check',sum(counts)+' of '+items.length]]];},
   'Each token follows one path into the bucket for its own text. An empty bucket means no key for that code.',
   'codes is a List<String> without null elements. The result is a Map<String,Long>. Total counts must equal input size, but a correct total can still conceal records assigned to the wrong group.',
   N('A B A C A. How many entries are in group A?',3,'entries','A appears three times.','Count occurrences, not distinct labels.'),
   (i,r)=>{const x=3+i,y=2+i%3,z=i%2?2:0;
     return story(`An exact log contains ${x} copies of "A", ${y} copies of "B" and ${z} copies of "C". ${r?'One A was mislabeled and its corrected key is B.':'All labels stand.'} Group by the code string using Collectors.counting().`,
       N('Count at key A?',x-Number(r),'entries','A relabeled event changes its group, not the total size.','Apply a correction once.'),
       N('Number of keys present?',z?3:2,'keys','Only nonempty groups appear.','Check whether C occurs.'),
       N('Total of all group counts?',x+y+z,'entries','No event was added or removed.','Count every entry once.'),grouping(i));},
   ({s,counts},u,k,intro)=>deck('Group and count',19)+series(3,j=>{
     const x=175+225*j;return slot(x,324,'ABC'[j],show(counts[j]||'—',intro),j===1?amber:aqua,157);})+
     series(s.length,j=>{const p=[400+102*(j-(s.length-1)/2),141],q=[175+225*'ABC'.indexOf(s[j]),259];
       return line(p,q,edge,3)+glyph(...mix(p,q,u),7,white)+badge(p,s[j],mint,23);}));


 // 6 · Ordinary Java examples plus a deterministic, sequentially consistent event model.
 const exceptionRule=i=>Q(i,'Which catch type directly names the parsing failure for "bad" in Integer.parseInt?',
   'NumberFormatException','ArithmeticException','ArrayIndexOutOfBoundsException',
   'The supplied text is not a signed decimal integer. Integer.parseInt reports NumberFormatException for these invalid inputs.','Identify the operation that failed.');
 const handlers=['Return parsed value','Use fallback','Exception escapes'];
 plan(61,'A damaged time label','Follow a parse failure to a matching handler and trace a finally action.',exceptionRule,
   Q(1,'A NumberFormatException occurs. Does catch (ArithmeticException e) handle it?',
     'No, that catch has an unrelated type','Yes, both have numeric names','Yes, any catch handles every exception',
     'Type compatibility determines which handler applies.','Do not choose by similarity of names.'),
   [['Input','"12"','"12m"','"-4"'],['Catch type','NumberFormatException','ArithmeticException']],tData('Try invalid text.','Select an unrelated handler.',2,'Check a valid signed number.'),
   (a,b)=>{const arg=['"12"','"12m"','"-4"'][a],type=b?'ArithmeticException':'NumberFormatException',j=a!==1?0:b?2:1;
     return [{arg,j},[['Body','try { return Integer.parseInt(s); } catch ('+type+' e) { return 0; } finally { log(); }'],['Route',handlers[j]],['Result',j===2?'No normal return':j===1?0:a===2?-4:12],['Log calls',1]]];},
   'Compare valid text and an extra letter with the same handler. Assume log() completes normally.',
   'The return statements belong to an int method. The model records the finally action before a normal return or propagation. These examples omit program termination and exceptions inside finally.',
   choose(2,'Input "9x" with a NumberFormatException handler returning 0. Which route?',handlers,1,
     'A letter prevents decimal parsing and the named handler matches.','Trace the first failing call.'),
   (i,r)=>{const n=7+2*i+Number(r),invalid=i%2===0,catchOK=!r||i%4!==0;
     return story(`An int method receives s = "${n}${invalid?'h':''}". Its body is try { return Integer.parseInt(s); } catch (${catchOK?'NumberFormatException':'ArithmeticException'} e) { return 0; } finally { log(); } The caller invokes it ${n} times and catches any escaping parse exceptions. log() completes normally.`,
       choose(i,'Route inside this method per call?',handlers,!invalid?0:catchOK?1:2,
         'A malformed decimal string produces a NumberFormatException. Only a matching catch runs.','Separate this method from its caller.'),
       N('Total log calls?',n,'calls','The finally block runs once per modeled invocation.','All calls reach the method.'),exceptionRule(i));},
   ({arg,j,b},u,k,intro)=>deck('Integer.parseInt('+arg+')')+frame(48,151,224,179,'try',aqua)+frame(311,151,219,179,'catch',amber)+
     frame(572,151,181,179,'finally',mint)+codeLine(158,264,'parse')+codeLine(421,264,b?'Arithmetic':'Format')+codeLine(662,264,'log()')+
     (j?bus([230,302],[352,302],u):bus([226,363],[664,363],u))+tag(405,425,intro?'Handler selection':handlers[j],ivory));
 const raceRule=i=>Q(i,'Why can a shared int increment lose an update?',
   'The read and write can be separated','All int reads split into unrelated bytes','The counter always starts below zero',
   'A plain increment includes a read, addition and write. Making individual reads and writes visible does not make the whole update atomic.','Can the two workers both read the same old value?');
 const traces=['AABB','ABAB','ABBA','BBAA','BABA','BAAB'];
 const names=['A then B','A, B, A, B','A, B, B, A','B then A','B, A, B, A','B, A, A, B'];
 function playback(order,start,atomic=false){
   let value=start;
   const saved={A:null,B:null};
   return order.split('').map(id=>{
     const first=saved[id]===null;
     if(first)saved[id]=value;
     else value=1+(atomic?value:saved[id]);
     return {id,value,action:first?atomic?'Ready':'Read':atomic?'Add':'Write',shown:{A:saved.A,B:saved.B}};
   });
 }
 const events=(trace,step,t,hidden=false)=>{
   const lineY=j=>j==='A'?149:269;
   return tag(399,43,'Worker timeline',white)+
     ['A','B'].map((j,i)=>badge([91,lineY(j)],j,i?amber:aqua)+line([125,lineY(j)],[734,lineY(j)],edge,4)).join('')+
     trace.map(({id,action},i)=>{
       const p=[216+139*i,lineY(id)],c=id==='A'?aqua:amber;
       return fade(panel(p[0]-56,p[1]-30,112,60,c,steel)+tag(p[0],p[1]+10,action,c),i<step?1:.35);
     }).join('')+led([216+139*(step-1),lineY(trace[step-1].id)-54],t)+
     slot(398,374,'Shared count',show(trace[step-1].value,hidden),ivory,301);
 };
 const renderOrder=j=>playback(traces[j],0).map(q=>q.id+' '+q.action.toLowerCase()).join(', ');
 const simulatorNote='This is a deliberately simplified sequentially consistent trace. Each worker reads once, then writes its saved value plus one. The trace never spawns threads. It is not a complete model of unconstrained Java data races.';
 plan(62,'Pause the workers','Inspect a shared counter and the two values saved between reads and writes.',raceRule,
   Q(0,'Both workers read 5 before either writes. Each then writes its saved number plus one. Final count?',
     '6','7','5','Both write 6. The last write replaces an equal value.','Track each saved number.'),
   [['Pause after event',1,2,3,4],['Order',names[0],names[1]]],[[3,0,'Finish the serial order.'],[3,1,'Finish the overlapping order.'],[1,1,'Pause after both reads.']],
   (a,b)=>{const seq=playback(traces[b],4),e=seq[a];return [{seq},[['Order',renderOrder(b)],['Saved A',e.shown.A??'Unread'],['Saved B',e.shown.B??'Unread'],['Shared value',e.value]]];},
   'Drag along the event timeline. Pause immediately after an event and compare saved values with the shared counter.',
   'The initial counter is 4. '+simulatorNote,
   N('Start at 3. A reads and writes, then B reads and writes. Final count?',5,'updates','Each reads the preceding completed value.','Trace in time order.'),
   (i,r)=>{const n=5+3*i,j=(i+(r?3:0))%6,events=playback(traces[j],n);
     return story(`A shared counter starts at ${n}. Each worker reads once and later writes its own saved value plus one. The fixed order is ${renderOrder(j)}. ${r?'Also inspect the state immediately after event three.':'Use the final state.'} Assume events occur exactly in order.`,
       N('Final count?',events[3].value,'updates','Follow the saved read for the last writer.','A later write uses its own earlier value.'),
       ...(r?[N('Shared count after event three?',events[2].value,'updates','Stop before the final write.','A read by itself cannot change the shared value.')]:[]),raceRule(i));},
   ({seq,a},u,k,intro)=>events(seq,a+1,u,intro),true);
 const testRule=i=>Q(i,'What should establish an expected answer for a test?',
   'The required behavior','The current output copied into the test','The number of lines in the function',
   'An independent expectation can expose a defect. Copying a faulty result makes the same error twice.','Use the specification as the reference.');
 const results=['Pass','Fail','Test never runs'];
 plan(63,'The boundary test','Derive a test expectation from a requirement and expose an exclusive-boundary bug.',testRule,
   Q(0,'The rule is t < 10. Which input separates this from t <= 10?',
     '10','9','11','Both comparisons agree above and below the boundary.','Test equality.'),
   [['Input time',9,10,11],['Implementation','t <= 10','t < 10']],tData('Run the equality case.','Inspect the corrected method.',2,'Confirm a time above the limit.'),
   (a,b)=>{const n=9+a,expected=n<10,actual=b?n<10:n<=10;
     return [{n,expected,actual},[['Requirement','Admit when t < 10'],['JUnit call','assertEquals('+expected+', admit('+n+'));'],['Actual',bool(actual)],['Outcome',results[+(expected!==actual)]]]];},
   'Compare each method output against an expectation calculated independently from the rule.',
   'The model represents an already running JUnit test, with assertEquals(expected, actual). One passing case is not a proof of correctness. Check below, at and above the threshold.',
   choose(1,'Requirement t < 10, actual t <= 10, input 10. Test outcome?',results,1,
     'The expected answer is false. The implementation returns true.','Compare at equality.'),
   (i,r)=>{const n=i+8,j=n+(i%2?1:0);
     return story(`The requirement admits t ${r?'<=':'<'} ${n}. A buggy method returns t ${r?'<':'<='} ${n}. A running JUnit test calls it at t = ${j} and compares it against the requirement.`,
       choose(i,'Result of this test?',results,n===j?1:0,'Only equality distinguishes the operators.','Evaluate the two comparisons separately.'),
       N('Which single integer input distinguishes the methods?',n,'ticks','Choose the common boundary.','Check for equality.'),testRule(i));},
   ({n,expected,actual,b},u,k,intro)=>deck('assertEquals(want, admit('+n+'))')+tag(400,128,'Actual checks t '+(b?'<':'<=')+' 10',amber)+
     slot(184,225,'Expected',show(expected,intro),mint,242)+slot(614,225,'Actual',show(actual,intro),amber,242)+
     bus([316,225],[478,225],u)+tag(400,390,intro?'Compare at the boundary':expected===actual?'Pass':'Fail'));
 const atomicRule=i=>Q(i,'What makes this revised counter update indivisible?',
   'One AtomicInteger.incrementAndGet() call','A volatile int followed by count++','Two separate get and set calls',
   'An atomic increment performs one read-modify-write. Visibility of separate operations still permits a lost update.','Find one operation covering the entire increment.');
 const allFinals=(n,atomic)=>traces.map(o=>playback(o,n,atomic).at(-1).value);
 plan(64,'Replay the missing update','Replay each legal two-worker order in a bounded model and compare a single atomic increment.',atomicRule,
   Q(0,'Would two separate AtomicInteger calls, get followed by set, necessarily preserve both increments?',
     'No, another update can occur between them','Yes, any sequence of atomic calls is atomic','Yes, only the class name matters',
     'An operation between the read and write can make the old value stale.','Consider where another worker can run.'),
   [['Worker order',...names],['Revision','Split increment','Atomic increment']],tData('Find an overlapping order.','Use one atomic update.',5,'Replay another order.'),
   (a,b)=>{const seq=playback(traces[a],10,!!b),out=allFinals(10,!!b);
     return [{seq},[['Event trace',seq.map(x=>x.id+' '+x.action.toLowerCase()).join(', ')],['Counter',b?'AtomicInteger initialized to 10':'int initialized to 10'],['Final count',seq[3].value],['Expected',12],['Orders reaching expected',out.filter(x=>x===12).length+' of 6']]];},
   'Use the same order for both revisions. Ready marks arrival at an atomic operation. Add is its one indivisible increment. Both workers finish before the count is checked.',
   simulatorNote+' In the revision each worker calls incrementAndGet() once on the same AtomicInteger. The six timelines preserve worker order. Ready never supplies a saved number to Add. This check covers the two increments only.',
   N('Two workers each perform one atomic increment from 10. Count after both finish?',12,'updates','Two completed atomic increments add two.','Wait for both completions.'),
   (i,r)=>{const n=11+5*i,j=i%6,end=playback(traces[j],n)[3].value,k=r?i%4+1:0;
     return story(`Start at ${n}. Each worker reads once then writes its saved value plus one. The split trace is ${renderOrder(j)}. In the revision each worker instead calls incrementAndGet() on the same AtomicInteger once. ${r?'After both workers finish, '+k+' more atomic '+(k===1?'increment occurs':'increments occur')+' in each version.':'No other events occur.'} Compare final counts after all operations.`,
       N('Final count for the split version?',end+k,'updates','Trace the last saved value plus one. Include any later increments.','Did both reads happen before the first write?'),
       N('Final count for the revised version?',n+2+k,'updates','Both atomic changes contribute, followed by any listed extra increments.','Count every completed increment.'),
       Q(i,'Do these versions agree for this particular record?',yesNo(end===n+2),yesNo(end!==n+2),'No comparison is defined',
         'A serialized split order can give the right answer by coincidence.','Compare this order rather than all possible runs.'),atomicRule(i),testRule(i));},
   ({seq},u,k,intro)=>events(seq,intro?k+1:4,u,intro),true);

})(typeof window==='undefined'?globalThis:window);
