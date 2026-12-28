/* JavaScript • Local dashboard traces and fixed language examples. Each mission is a deterministic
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
 const Cyan='#8be8ff',Gold='#ffca7c',White='#eef9ff',Gray='#91acc9',Rose='#ffa095';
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
   const id='dashjs'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="630" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#233e72"/><stop offset=".62" stop-color="#101e39"/><stop offset="1" stop-color="#080b18"/></radialGradient>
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
   const id='U06-P03-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'JavaScript',experiment,draw,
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
 const Mint='#80eabd',Slate='#416685';
 const card=(x,y,w,h,c=Slate)=>rect(x-w/2+3,y-h/2+5,w,h,'#030c20',16)+rect(x-w/2,y-h/2,w,h,'#091b32',15,c,3);
 const chip=(x,y,w,v,c=Cyan)=>card(x,y,w,63,c)+tag(x,y+10,v,c);
 const meter=(x,y,w,n,s,c=Mint)=>many(10,j=>rect(x+j*w/10,y-8,w/10-5,16,j<n?c:Slate,4))+dot(x+s.glide*(w-6),y,10,White,Deep,3);
 const marker=(x,y,k)=>tag(x,y,'['+k+']',Gray);
 const node=(x,y,t,b,c=Cyan,w=208)=>card(x,y,w,120,c)+tag(x,y-16,t,c)+tag(x,y+32,b,White);
 const wire=(x,y,u,v,s,c=Cyan)=>arrow(x,y,u,v,c,4)+beacon(x+(u-x)*s.glide,y+(v-y)*s.glide,c);
 function three(l,r,out,s){
   return node(139,218,...l)+node(400,218,...r)+node(661,218,...out)+
     wire(249,218,290,218,s)+wire(510,218,551,218,s,Gold)+meter(167,334,470,s.beat+6,s);
 }
 function slots(arr,at,s,base=0,y=213){
   const w=648/arr.length;
   return arr.map((v,j)=>{const x=400+(j-(arr.length-1)/2)*w,c=j===at?Gold:Slate;
     return card(x,y,w-11,87,c)+tag(x,y+10,v,j===at?Gold:White)+marker(x,y-66,j+base)+
        (j===at?arrow(x,y+111,x,y+55,Gold):'');
   }).join('')+scan(132,354,536,s);
 }
 const stations=['Ridge','Jetty','Pine'];


 const source=x=>typeof x==='string'?JSON.stringify(x):String(x);
 const button=(x,y,w,text,active=false)=>rect(x-w/2,y-25,w,62,'#020916',12)+rect(x-w/2,y-31,w,58,active?'#274864':'#142941',12,active?Gold:Slate,3)+
   tag(x,y+8,text,active?Gold:White)+(active?rect(x-w/2-7,y-38,w+14,72,'none',17,Gold,3):'');
 const report=(i,ask,correct,a,b,why,clue)=>pick(i,ask,correct,a,b,why,clue);
 const origin=(i,rev,n)=>n+2*i+(rev?1:0);
 const sum=values=>values.reduce((x,y)=>x+y,0);
 const stage=(s,text,live)=>s.intro?text:live;

 const speech={
   11:'A station sends a single reading.|These cards look almost the same.|Quotation marks change what is stored.|How can we check its type?',
   12:'Two readings arrive at the dashboard.|The first travels as plain text.|Watch what the plus sign does.|Which operation did the dashboard perform?',
   13:'A reading approaches the alert line.|The rule compares two numbers.|One rule includes the boundary itself.|Which branch runs at the boundary?',
   14:'Someone expected a sum of readings.|The display shows something much longer.|Inspect both values before adding them.|Where should the conversion take place?',
   21:'Each slot holds one station reading.|Counting positions starts at zero.|The length counts all these slots.|Which index reaches the final reading?',
   22:'One sensor sends several named fields.|A key points to its value.|Now a variable holds the key.|Which field does the program read?',
   23:'The chart visits readings in order.|Follow the moving index across them.|Only some pass the filter.|Which readings reach the final display?',
   24:'Each slot represents a scheduled report.|Some reports are missing from the list.|One station recorded a genuine zero.|What belongs in the average?',
   31:'Two labels have the same spelling.|One belongs inside the highlighted block.|The other remains outside that block.|Which value can this line see?',
   32:'A function remembers its surrounding bindings.|The selected station changes a moment later.|Now the saved function runs.|Which name does it find?',
   33:'The display accepts a function.|A new reading reaches the chart.|Watch when the supplied function runs.|Which value does the caller receive?',
   34:'Each station needs its own button.|The loop finishes before anyone clicks.|Compare separate bindings with one shared binding.|Which station does this button select?',
   41:'A page is a tree of nodes.|Follow the branches to the reading.|The display changes one text entry.|Which other branches should survive?',
   42:'An icon sits inside a button.|A click begins on the icon.|The button also hears the event.|Which element owns the active listener?',
   43:'A button opens a small dialog.|The focus ring moves inside.|The keyboard cycles through its controls.|Where should focus return on close?',
   44:'A visitor filters the station list.|The keyboard operates a native button.|The dialog closes after a choice.|Can the visitor continue from here?',
   51:'Three messages wait for the console.|The current task is still running.|Smaller queued jobs follow this task.|When can the timer finally speak?',
   52:'A request returns a pending promise.|A second function waits for fulfillment.|The first handler transforms the reading.|Which value continues down the chain?',
   53:'A station report fails to arrive.|A handler can supply a fallback.|Another path passes the failure onward.|What should the dashboard show?',
   54:'Two stations answer at different times.|The newest request can finish first.|An older reply arrives much later.|Which reading belongs on the screen?',
   61:'Two modules share one exported value.|One view keeps a local copy.|The original value changes later.|Which display sees the update?',
   62:'An action enters the dashboard.|The same state meets the same action.|A new state drives the display.|What happened to the old record?',
   63:'Opening this view starts periodic work.|A listener watches the controls.|Closing the view should release both.|Which reference unlocks the original registration?',
   64:'A visitor reopens the dashboard repeatedly.|Watch the active work after each visit.|One version forgets to release resources.|Can you prove the count stays bounded?'
 };
 // The trace diagrams execute only fixed local operations on authored values.
 const raw=[7,'7',true];
 lessons(11,{
   title:'What crossed the wire?',goal:'Distinguish a number, a string and a Boolean by type and strict comparison.',
   prediction:opts(1,'Which value is a string?','"7"|7|true','The quotes delimit text in JavaScript source.','Look at the delimiters.'),
   reason:opts(0,'Why does "7" === 7 return false?','The types differ.|Both values are missing.|Quoted digits always mean zero.','Strict equality does not convert these values to a common type.','Compare type as well as content.'),
   controls:[['Value',['7','"7"','true']],['Inspect',['typeof value','value === 7']]],
   trials:[[0,0,'Inspect a numeric reading.'],[1,0,'Inspect matching text.'],[1,1,'Compare the text strictly with seven.']],
   film:[[0,0],[0,1],[1,0],[2,0]],
   observe(a,b){const v=raw[a],out=b?v===7:typeof v;return state(a,b,[['Source',source(v)],['Value type',typeof v],['Result',source(out)]],
     'The typeof operator returns a string naming the type in these examples. Strict equality checks both type and value. This lesson uses only three primitive types.','Compare the quoted and unquoted digits with the same check.',{v,out});},
   paint:({v,b,out},s)=>[b?'value === 7':'typeof value',stage(s,'Inspect the source notation','Result · '+source(out)),
     three(['Source',source(v)],['Check',b?'strict':'type',Violet],['Result',s.intro?'?':source(out),Gold],s)],
   guide:opts(2,'What does typeof false produce?','"boolean"|"false"|"number"','The value is Boolean. The operator returns a type name as text.','Do not report the Boolean itself.')
 },(i,rev)=>{
   const n=origin(i,rev,9),k=(i+Number(rev))%3,v=[n,String(n),true][k],test=rev?String(n):n;
   return specimen('A source card defines const x = '+source(v)+'. The display compares x === '+source(test)+'.',
     claim(i,'Which string does typeof x return?','"number"|"string"|"boolean"',k,'Quotes indicate a string. Unquoted numerals are numbers here.','Inspect the assigned literal.'),
     claim(i,'What does the comparison produce?','true|false|"true"',v===test?0:1,'Both operands must have the same type and value. The result is Boolean.','Keep the quote marks in view.'));
 });
 const inputTypes=['8','"8"','"08"'];
 lessons(12,{
   title:'Sum or join?',goal:'Predict the behavior of binary plus with numeric values and strings of digits.',
   prediction:opts(0,'Choose the JavaScript result of "4" + 2.','"42"|6|"6"','A string operand makes this plus concatenate.','Keep both characters in order.'),
   reason:opts(1,'Why can Number("4") + 2 add numerically?','Both operands are then numbers.|Plus always converts text to a number.|The input becomes a Boolean.','The explicit conversion runs before addition.','Look inside the call first.'),
   controls:[['Left operand',inputTypes],['Right operand',['2','"2"']]],
   trials:[[0,0,'Add two numbers.'],[1,0,'Change the first value to text.'],[0,1,'Change only the second to text.']],
   film:[[0,0],[1,0],[2,0],[0,1]],
   observe(a,b){const left=[8,'8','08'][a],right=b?'2':2,out=left+right;
     return state(a,b,[['Expression',source(left)+' + '+source(right)],['Result',source(out)],['Type',typeof out]],
       'For these primitives plus concatenates when either operand is text. In that case digits keep their order and leading zeros. Two Number operands use arithmetic addition.','Compare both positions of the string operand.',{left,right,out});},
   paint:({left,right,out},s)=>['Binary plus',stage(s,'Read both input types',typeof out==='string'?'Text joined':'Numbers added'),
     chip(206,139,214,source(left))+chip(594,139,214,source(right))+tag(400,150,'+',Gold)+
     wire(223,185,347,255,s)+wire(577,185,453,255,s)+chip(400,309,288,s.intro?'?':source(out),Gold)],
   guide:opts(1,'Which result comes from 2 + "05"?','"205"|7|205','The second operand is text, so the first is converted to text too.','Preserve the zero.')
 },(i,rev)=>{
   const n=origin(i,rev,12),q=2+i%5,j=(i+Number(rev))%3,left=j===1?String(n):n,right=j===2?String(q):q;
   const out=rev?left+right+1:left+right;
   return specimen('Read '+source(left)+' + '+source(right)+(rev?' + 1':'')+' from left to right.',
     report(i,'Which value results?',source(out),typeof out==='number'?source(String(out)):String(n+q+Number(rev)),typeof out==='number'?source(''+n+q+(rev?1:'')):String(Number(out)),
       'Each plus is evaluated in sequence. A string result continues as text at the next plus.','Track the intermediate type.'),
     claim(i,'Which operation happens first?','Numeric addition.|Text concatenation.|Boolean comparison.',j===0?0:1,'Read the first two operands before considering a later operation.','Check both types.'));
 });
 lessons(13,{
   title:'Exactly on the alert line',goal:'Choose the correct branch of an if statement at, above and below a threshold.',
   prediction:opts(2,'A reading equals the threshold. What does reading > threshold return?','false|true|"equal"','Strict greater-than excludes equality.','Look for an equals sign in the operator.'),
   reason:opts(0,'Which test includes equality and all higher numbers?','x >= limit|x > limit|x === limit','The inclusive comparison accepts equality as well as strictly greater values.','Check both the boundary and a higher value.'),
   controls:[['Reading',['9','10','11']],['Rule',['x > 10','x >= 10','x === 10']]],
   trials:[[1,0,'Run the boundary through the strict test.'],[1,1,'Include equality.'],[2,2,'Try exact equality on a higher reading.']],
   film:[[0,0],[2,0],[1,1],[1,2]],
   observe(a,b){const x=a+9,hit=[x>10,x>=10,x===10][b];
     return state(a,b,[['Test','x '+['>','>=','==='][b]+' 10'],['Condition',hit],['Branch',hit?'Alert':'Quiet']],
       'Both inputs are numbers. The dashboard enters the alert branch if the test is true and the quiet branch otherwise. Equality alone excludes larger readings.','Change only the operator at the boundary.',{x,hit});},
   paint:({x,b,hit},s)=>['if (x '+['>','>=','==='][b]+' 10)',stage(s,'Watch the boundary',hit?'Alert':'Quiet'),
     line(187,246,613,246,Slate,7)+line(400,149,400,271,Gold,5,'7 8')+
       many(3,j=>tag(210+190*j,319,j+9,White))+beacon(210+190*(x-9),246,Mint)+
       chip(210+190*(x-9),118,159,'x = '+x)+scan(219,354,362,s)],
   guide:number('Count the readings that pass x >= 10 among 8, 10 and 12.',2,'readings','Both 10 and 12 pass.','The lower endpoint counts.')
 },(i,rev)=>{
   const n=origin(i,rev,12),k=(i+Number(rev))%3,x=n+k-1;
   return specimen('The rule is if (x '+(rev?'>=':'>')+' '+n+') show an alert, otherwise stay quiet. The input is '+x+'.',
     claim(i,'Which branch runs?','Alert.|Quiet.|Both.',(rev?x>=n:x>n)?0:1,'Compare the given numbers with the exact operator.','One branch runs.'),
     claim(i,'How is the value positioned?','Below the threshold.|Equal to it.|Above it.',k,'Check the sign of the difference.','Compare the reading with the threshold.'));
 });
 lessons(14,{
   title:'The long total',goal:'Trace a mixed-type dashboard sum and repair conversion at the input boundary.',
   prediction:opts(2,'A text reading "12" is added to 3. Why can the result be "123"?','Plus joined text.|The station sent 123.|Addition changed the threshold.','A string operand selects concatenation here.','Inspect the received type.'),
   reason:opts(1,'Which repair ensures a numeric sum for two validated digit strings?','Convert both with Number before adding.|Convert the joined string afterward.|Convert only the left string.','Once two digit strings join, converting the result cannot recover the intended addition.','Check the operands at the moment of addition.'),
   controls:[['Raw values',['"12" and 3','12 and "3"','"12" and "03"']],['Conversion',['None','Before plus','After plus']]],
   trials:[[0,0,'Inspect the original type.'],[0,2,'Convert after joining.'],[0,1,'Convert before adding.'],[2,1,'Try two digit strings.']],
   film:[[0,1],[0,0],[1,0],[2,2]],
   observe(a,b){const [x,y]=[['12',3],[12,'3'],['12','03']][a],out=[x+y,Number(x)+Number(y),Number(x+y)][b];
     return state(a,b,[['Raw',source(x)+' and '+source(y)],['Display value',source(out)],['Display type',typeof out],['Correct numeric sum',out===15?'Yes':'No']],
       'Treat the supplied digit strings as already validated. Convert at the input boundary before combining operands. In a real dashboard, first reject absent or empty inputs and then check converted numbers.','Compare the numeric result and the type separately.',{x,y,out});},
   paint:({x,y,b,out},s)=>[source(x)+'   +   '+source(y),stage(s,'Track when the conversion runs','Display · '+source(out)),
     three(['First',b===1?'Number':'+'],['Then',b===1?'+':b===2?'Number':'raw',Violet],['Type',s.intro?'?':typeof out,Gold],s)],
   guide:number('Both inputs "7" and "08" pass the digit check. Find Number("7") + Number("08").',15,'units','Seven plus eight is fifteen.','Convert each string separately.')
 },(i,rev)=>{
   const n=9*i+11+Number(rev),t=2+i%6,x=String(n),y=rev?'0'+t:t;
   return specimen('A numeric total is required. The source supplies x = '+source(x)+' and y = '+source(y)+'. A draft uses '+(rev?'Number(x + y)':'x + y')+'.',
     report(i,'What does this draft produce?',source(rev?Number(x+y):x+y),source(rev?x+y:Number(x+y)),source(String(n+t)),
       'The first plus joins text. A later conversion changes its type, not its digits.','Track the intermediate characters.'),
     number('What should the corrected numeric total be?',n+t,'units','Convert the individual digit strings to numbers first.','Read each original input as a number.'));
 });

 // Collections use fixed dense arrays and plain records. No user code is parsed.
 lessons(21,{
   title:'The last valid slot',goal:'Use array length and a zero-based index without dropping the first value.',
   prediction:opts(0,'Which index selects the first element?','0|1|The length','The first slot has index zero.','The position label starts at zero.'),
   reason:opts(2,'Why does a dense three-element array end at index 2?','Its slot labels begin at zero.|The last value must be two.|A fourth slot holds the length.','Index and count are different. Length is a property.','List all three labels.'),
   controls:[['List',['[3, 8, 5]','[3, 8, 5, 0]']],['Index',['0','1','2','3']]],
   trials:[[0,0,'Inspect the first slot.'],[0,3,'Try the length as an index.'],[1,3,'Add a real zero at that position.']],
   film:[[0,0],[0,1],[1,2],[1,3]],
   observe(a,b){const list=a?[3,8,5,0]:[3,8,5];
     return state(a,b,[['Length',list.length],['Last index',list.length-1],['Read',source(list[b])]],
       'The drawn arrays are dense with no inherited numeric properties. The first position is zero. Reading past the end yields undefined here. A stored zero is still valid.','Compare the same index on both lists.',{list});},
   paint:({b,list},s)=>['samples['+b+']',stage(s,'Length · '+list.length,b===list.length?'Beyond the last slot':'Result · '+source(list[b])),
     slots([...list,...(list.length===3?['—']:[])],b,s)],
   guide:number('A dense array has nine readings. What is its last index?',8,'index','Valid positions are zero through eight.','Subtract one from the length.')
 },(i,rev)=>{
   const n=origin(i,rev,8),p=2+i%4;
   return specimen('Start with '+n+' consecutive elements.'+(rev?' Append '+p+' additional elements.':'')+' No numeric properties exist beyond the end.',
     number('What is the final valid index?',n+(rev?p:0)-1,'index','Count the occupied positions and subtract one.','Index zero is included.'),
     opts(i,'What does samples[samples.length] read in this case?','undefined|The final element.|The first element.','The length is one past the last occupied slot.','Do not wrap the lookup.'));
 });
 const keys=['east','west','key'];
 lessons(22,{
   title:'Which property?',goal:'Use bracket notation for a computed property name and distinguish it from a literal key.',
   prediction:opts(2,'If k holds "east", which access uses that stored name?','row[k]|row.k|row["k"]','Brackets evaluate the expression k. Dot notation uses the written property name.','Look for the variable expression.'),
   reason:opts(1,'Why might row.key differ from row[key]?','The dot version always asks for the property named key.|Dot notation reads the first property.|Brackets always read a numeric index.','A computed property access can use another string as the key.','Read the literal name carefully.'),
   controls:[['Variable key',['"east"','"west"','"key"']],['Lookup',['row[key]','row.key']]],
   trials:[[0,0,'Compute the east key.'],[1,0,'Change the variable to west.'],[1,1,'Switch to the literal key.']],
   film:[[2,1],[0,0],[1,0],[1,1]],
   observe(a,b){const row={east:16,west:9,key:4},property=b?'key':keys[a];return state(a,b,[['Variable',source(keys[a])],['Read property',property],['Value',row[property]]],
     'The record contains east = 16, west = 9 and a field literally named key = 4. Dot notation fixes the requested field. The expression inside brackets supplies a name at runtime.','Compare the selections for a fixed variable.',{row,property});},
   paint:({a,b,row,property},s)=>[b?'row.key':'row[key]','key = '+source(keys[a]),
     keys.map((k,j)=>node(156+244*j,221,k,row[k],k===property?Gold:Slate)).join('')+scan(141,336,518,s)],
   guide:number('A record has north = 7 and key = 3. The variable key is "north". Find row[key].',7,'units','The bracket lookup requests north.','First evaluate the variable.')
 },(i,rev)=>{
   const n=origin(i,rev,8),k=i%3,selected=keys[k],row={east:n,west:n+4,key:n+7};
   return specimen('Record row holds east = '+n+', west = '+row.west+' and key = '+row.key+'. The variable key holds '+source(selected)+'.',
     number(rev?'Find row[key] + row.key.':'Find row[key].',row[selected]+(rev?row.key:0),'units','Read the named field for brackets. A separate dot lookup always uses the literal property.','Identify the selected property first.'),
     claim(i,'Which property does row[key] select?',keys.join('|'),k,'The variable supplies the name.','Look inside the brackets.'));
 });
 const sequences=[[4,1,7,0],[0,9,3,2],[2,4,6,8]];
 lessons(23,{
   title:'Pass through the filter',goal:'Trace iteration over values and preserve the order of readings accepted by a condition.',
   prediction:opts(1,'What does for (const v of readings) provide for a plain array?','Successive element values.|Only the property names.|One final sum.','The default array iterator visits values in index order.','Read the loop variable.'),
   reason:opts(2,'What happens when a value fails the filter test but the loop continues?','The value is skipped and the next is checked.|The whole loop stops.|Every later value is omitted.','Failing a condition need not end the loop.','Look for an explicit stop.'),
   controls:[['List',sequences.map(row=>row.join(', '))],['Keep',['v > 2','v >= 4','v % 2 === 0']]],
   trials:[[0,0,'Trace values above two.'],[0,2,'Keep even values, including zero.'],[1,1,'Filter the second list.']],
   film:[[1,0],[0,0],[0,1],[2,2]],
   observe(a,b){const list=sequences[a],accept=v=>[v>2,v>=4,v%2===0][b],kept=list.filter(accept);
     return state(a,b,[['Visits',list.length],['Kept in order',kept.join(', ')],['Count',kept.length]],
       'This for…of loop appends v only when the selected condition passes. The remainder test accepts even numbers, including zero. A rejected value does not stop later visits.','Check the path of each input in order.',{list,pass:list.map(accept)});},
   paint:({b,list,pass},s)=>[['v > 2','v >= 4','v % 2 === 0'][b],stage(s,'Visit each element','Gold marks kept values'),
     list.map((v,j)=>{const x=141+j*173;
       return chip(x,143,129,v)+wire(x,189,x,258,s,pass[j]?Gold:Gray)+tag(x,320,pass[j]?'Keep':'Skip',pass[j]?Gold:Gray);
     }).join('')],
   guide:number('For [0, 7, 4, 1], how many values pass v > 1?',2,'values','Only seven and four exceed one.','Exclude the boundary.')
 },(i,rev)=>{
   const n=origin(i,rev,8),v=[n+4,n-3,n,n+2],out=v.filter(x=>rev?x>=n:x>n);
   return specimen('A for…of loop visits ['+v.join(', ')+'] and keeps values '+(rev?'>= ':'> ')+n+' without reordering.',
     number('What is the second kept value?',out[1],'units','Write down the passing values in their original order.','Skip only rejected entries.'),
     opts(i,rev?'Why can the boundary value appear?':'Why is the boundary value absent?',rev?'The test includes equality.|The list was sorted.|All values pass.':'The test excludes equality.|The loop stops on a low value.|The second element must pass.',
       'The operator controls inclusion independently of the order.','Inspect the comparison sign.'));
 });
 const collections=[[0,null,6,'8'],[null,0,2,4],[null,'8',null,'0']];
 lessons(24,{
   title:'A missing reading is not zero',goal:'Keep finite numeric readings, preserve zero and report an empty sample without inventing a mean.',
   prediction:opts(2,'A zero and a missing report arrive together. What belongs in the valid count?','The numeric zero alone.|Neither entry.|Both entries.','Zero is a finite measurement. Missing data supply no measurement.','Check validity independently of truthiness.'),
   reason:opts(1,'Why can filtering by Boolean(value) lose information?','A numeric zero is falsy.|All missing entries are numbers.|A zero is infinite.','A truthiness filter removes zero and can include nonempty text.','Compare the policy with Number.isFinite.'),
   controls:[['Batch',['0, null, 6, "8"','null, 0, 2, 4','null, "8", null, "0"']],['Rule',['Finite numbers','Truthy only']]],
   trials:[[0,1,'Try a truthiness check.'],[0,0,'Retain finite numbers.'],[2,0,'Inspect a batch with no valid readings.']],
   film:[[0,0],[1,0],[1,1],[2,0]],
   observe(a,b){const list=collections[a],accept=b?Boolean:Number.isFinite,kept=list.filter(accept);
     const mean=!kept.length?'No data':kept.every(Number.isFinite)?sum(kept)/kept.length:'Text included';
     return state(a,b,[['Kept',kept.map(source).join(', ')||'None'],['Count',kept.length],['Mean under this rule',mean]],
       'The contract accepts finite Number values only. Number.isFinite rejects strings and null without converting. The truthiness comparison intentionally shows a defective filter. A surviving string is flagged instead of averaged.','Check how the two rules treat zero and text.',{list,pass:list.map(accept),mean});},
   paint:({b,list,pass,mean},s)=>[b?'Boolean(value)':'Number.isFinite(value)',stage(s,'Which entries survive?','Mean · '+mean),
     list.map((v,j)=>{const x=133+178*j;return node(x,214,source(v),pass[j]?'Keep':'Skip',pass[j]?Gold:Gray,154);}).join('')+scan(148,338,504,s)],
   guide:number('The archive holds [0, null, 8, "6"]. Average finite Number values only.',4,'units','The valid readings are zero and eight.','Use the count of numbers, including zero.')
 },(i,rev)=>{
   const n=origin(i,rev,4),valid=rev?[0,3*n,6]:[0,2*n];
   return specimen('A log holds [0, null, '+valid[1]+', "'+(n+1)+'"'+(rev?', 6, null':'')+']. Accept only finite Number values. Compute the mean without converting the text.',
     number('What is the mean of accepted readings?',rev?n+2:n,'units','Include zero in the denominator. Skip text and null before summing.','Count only the numeric entries.'),
     opts(i,rev?'If every valid reading disappears, what is defensible?':'Why keep the zero?',rev?'Report no data.|Report a measured zero.|Use the text automatically.':'It is a finite measurement.|It is truthy.|It is missing.',
       'An empty sample has no arithmetic mean. A real zero is evidence.','Use the measurement contract.'));
 });

 // The example closures and callbacks are ordinary local functions over fixed data.
 const site=(j)=>stations[j]??'No station';
 lessons(31,{
   title:'Inside the block',goal:'Resolve a name at a particular source location, accounting for block-scoped shadowing.',
   prediction:opts(1,'An inner block declares its own let site. Which binding does a read there use after that declaration?','The inner binding.|The outer binding.|Both bindings at once.','Lexical lookup starts in the nearest scope.','Start at the read location.'),
   reason:opts(0,'Why can the outer site keep its old value?','The inner let creates a separate binding.|Every assignment is temporary.|An inner block cannot access outer names.','A new declaration differs from an assignment to an existing variable.','Check whether the second line includes let.'),
   controls:[['Inner line',['let site = "Pine"','site = "Pine"']],['Read location',['Before block','Inside after line','After block']]],
   trials:[[0,0,'Read the original value.'],[0,1,'Inspect the shadowing binding.'],[0,2,'Leave the block.'],[1,2,'Replace the declaration with assignment.']],
   film:[[0,0],[0,1],[0,2],[1,2]],
   observe(a,b){let site='Ridge';const before=site;let inside;
     if(a){site='Pine';inside=site;}else{let site='Pine';inside=site;}
     const out=[before,inside,site][b];
     return state(a,b,[['Read location',['Before','Inside','After'][b]],['Observed site',out],['Final outer value',site]],
       'The outer variable starts at Ridge. An inner let declares a separate binding throughout that block. Without let the inner assignment changes the existing outer binding. All inner reads here follow initialization.','Compare the final value in both versions.',{out});},
   paint:({a,b,out},s)=>[a?'Assignment':'Inner declaration',stage(s,'Read at the gold marker','Observed · '+out),
     panel(84,86,632,271)+tag(400,137,'let site = "Ridge"',Cyan)+card(400,227,450,91,Violet)+
     tag(400,237,(a?'':'let ')+'site = "Pine"',Violet)+tag(400,327,'After the block',White)+
     wire(119,126+94*b,166,126+94*b,s,Gold)],
   guide:number('Outer let x = 4. An inner block has let x = 9. Read x after leaving the block.',4,'value','The outer binding is unchanged.','Track the two declarations separately.')
 },(i,rev)=>{
   const n=origin(i,rev,16),local=(i+Number(rev))%2===0;
   return specimen('Outer let x = '+n+'. An inner block executes '+(local?'let ':'')+'x = '+(n+7)+'. '+(rev?'Next, still inside, x += 2. ':'')+'Then the block ends.',
     number('Read x after the block.',local?n:n+7+(rev?2:0),'value','Only assignments directed at the outer binding change the final outer read.','Look for an inner declaration.'),
     claim(i,'Which binding received the first write inside?','A separate inner binding.|The existing outer binding.|A property on an event.',local?0:1,'An inner let shadows the outer name.','Find the declaration.'));
 });
 function saveStation(start,next,snapshot){
   let selected=start;const frozen=selected;
   const get=snapshot?()=>frozen:()=>selected;
   selected=next;
   return get;
 }
 lessons(32,{
   title:'The remembered station',goal:'Distinguish a closure over a mutable binding from one over a copied primitive.',
   prediction:opts(0,'A callback reads a captured let variable after reassignment. Which value does it read?','The current value of that binding.|Always its initial value.|The length of its name.','The function keeps access to a binding.','Locate the read in time.'),
   reason:opts(2,'Why does const saved = site preserve an earlier station string?','It puts that primitive in a different binding.|Every closure automatically copies all data.|The second line erases the old function.','The saved primitive has its own binding. Copying an object reference would require more care.','Track the two bindings.'),
   controls:[['Later station',['Jetty','Pine']],['Closure reads',['Mutable selection','Earlier string copy']]],
   trials:[[0,0,'Call after switching to Jetty.'],[1,0,'Switch to Pine.'],[1,1,'Read the stored copy instead.']],
   film:[[0,0],[1,0],[0,1],[1,1]],
   observe(a,b){const out=saveStation('Ridge',site(a+1),b)();
     return state(a,b,[['Original','Ridge'],['Current',site(a+1)],['Callback returns',out]],
       'The returned function executes after the outer function ends. One version reads the reassigned selected variable. The other reads the earlier primitive in a separate const.','Keep the later selection fixed while changing the captured binding.',{out});},
   paint:({a,b,out},s)=>[b?'Read saved':'Read selected',stage(s,'Follow the captured binding','Returned · '+out),
     node(202,145,'saved','Ridge',b?Gold:Gray)+node(202,302,'selected',site(a+1),b?Gray:Gold)+
     node(588,220,'Later call',s.intro?'?':out,Mint)+wire(318,b?145:302,469,220,s,Gold)],
   guide:number('Let x start at 2. A saved function returns x. Set x to 9 before calling it. What is returned?',9,'value','The read occurs after the assignment.','No copy was declared.')
 },(i,rev)=>{
   const n=origin(i,rev,7),fixed=(i+Number(rev))%2;
   return specimen('Let x start at '+n+'. A second binding const saved = x is initialized. The callback returns '+(fixed?'saved':'x')+'. Then x increases by 4.'+(rev?' After the first call x increases by 3 more.':''),
     number(rev?'What does the second call return?':'What does the next call return?',fixed?n:n+4+(rev?3:0),'value','Read the chosen binding at the moment of the call.','Only x changes.'),
     claim(i,'What determines this result?','A live read of x.|The separate primitive copy.|The current page title.',+fixed,'The callback body names its binding explicitly.','Find the returned name.'));
 });
 const transforms=[v=>v+1,v=>v*2,v=>v%2===0];
 lessons(33,{
   title:'Pass a function',goal:'Separate a callback reference from a call and trace synchronous array mapping.',
   prediction:opts(1,'Which expression passes the helper f itself to map?','values.map(f)|values.map(f())|f(values.map())','The first form passes the function as an argument.','Check for immediate parentheses after f.'),
   reason:opts(0,'Must a callback wait for a later task?','No, array map normally calls it during mapping.|Yes, every callback waits for a timer.|Yes, functions run only on clicks.','The caller determines timing. An ordinary map callback runs synchronously.','Look at who calls the function.'),
   controls:[['Readings',['2, 5, 8','5, 4, 1']],['Callback',['v + 1','v * 2','v % 2 === 0']]],
   trials:[[0,0,'Pass an increment function.'],[0,2,'Return Booleans from the callback.'],[1,2,'Keep the callback and change inputs.']],
   film:[[0,0],[1,0],[1,1],[0,2]],
   observe(a,b){const list=a?[5,4,1]:[2,5,8],mapped=list.map(transforms[b]);
     return state(a,b,[['Input after mapping',list.join(', ')],['Returned array',mapped.join(', ')],['Synchronous calls',mapped.length]],
       'These arrays are dense. The callbacks use the element value and have no side effects. Array map returns a new array of results and leaves these inputs unchanged. A Boolean return does not filter a list.','Compare mapped values and original positions.',{list,mapped});},
   paint:({b,list,mapped},s)=>['map(v => '+['v + 1','v * 2','v % 2 === 0'][b]+')','One result per input',
     list.map((v,j)=>{const x=195+j*205;return chip(x,124,149,v)+wire(x,172,x,272,s,Violet)+chip(x,323,149,mapped[j],Gold);}).join('')],
   guide:number('Read [3, 6].map(v => v + 2). What is at index 1 of the new array?',8,'value','Map the second value through the increment.','Count from zero.')
 },(i,rev)=>{
   const n=4*i+6+Number(rev),k=i%3,list=[n+2,n,n+3];
   return specimen('Start with ['+list.join(', ')+']. Apply map(v => v + 2)'+(rev?' followed by map(v => v * 2)':'')+'. Each callback is pure.',
     number('What value is at index '+k+' in the final array?',(list[k]+2)*(rev?2:1),'value','Each mapping preserves the index. Apply the functions in the written order.','Locate the original element first.'),
     opts(i,rev?'Which values feed the second map?':'What happens to the original array?',rev?'The first map’s returned values.|Always the untouched input.|Only truthy results.':'It stays unchanged here.|It gets sorted.|Its length doubles.',
       'These callbacks have no mutation. Each map supplies a new array.','Trace the return value.'));
 });
 function listeners(mode){
   const buttons=[];
   if(mode===0){for(let j=0;j<3;j++)buttons.push(()=>j);}
   if(mode===1){let j;for(j=0;j<3;j++)buttons.push(()=>j);}
   if(mode===2){for(const station of stations)buttons.push(()=>stations.indexOf(station));}
   return buttons;
 }
 lessons(34,{
   title:'Three buttons, one variable?',goal:'Trace click handlers after a loop and choose bindings that preserve each station.',
   prediction:opts(2,'A loop shares one counter across all handlers. They run after the last increment. What index do they read?','They all see the final counter.|They each read their button number.|The counter becomes zero on click.','The closures share that one mutable binding.','Trace the loop exit before clicking.'),
   reason:opts(1,'Why does for (let i = 0; i < 3; i++) preserve separate indices here?','Each iteration gets its own binding.|Each handler runs during registration.|Let converts numbers to strings.','Each closure keeps access to the iteration binding in which it was made.','Compare the location of the declaration.'),
   controls:[['Binding',['Loop let','Shared counter','Per-station const']],['Button',stations]],
   trials:[[0,0,'Press Ridge after the loop.'],[1,0,'Share a counter and press Ridge.'],[1,2,'Try Pine after that same loop.'],[2,2,'Capture the name directly.']],
   film:[[0,0],[1,2],[2,1],[1,0]],
   observe(a,b){const index=listeners(a)[b]();
     return state(a,b,[['Button',site(b)],['Index read',index],['Selected',site(index)]],
       'The counter loop runs from zero through two and exits at three. An outer counter is shared. A let declared in the for header creates iteration bindings. A for…of const can capture the station string itself. All handlers run after registration.','Compare two buttons in each version.',{index});},
   paint:({a,b,index},s)=>[['Loop let','Shared counter','Station const'][a],stage(s,'Call only after registration','Selected · '+site(index)),
     stations.map((v,j)=>button(178+j*222,135,176,v,j===b)).join('')+
       wire(178+b*222,183,400,257,s,Gold)+chip(400,315,302,s.intro?'Read binding':'Index '+index,Mint)],
   guide:number('Five handlers share an outer counter. It starts at zero and increments until i < 5 is false. What index does the first click read after the loop?',5,'index','All handlers share the exit value.','Wait for the last increment.')
 },(i,rev)=>{
   const n=origin(i,rev,7),b=n-2-i%3,shared=(i+Number(rev))%2;
   return specimen('A loop registers '+n+' buttons indexed from zero. '+(shared?'One outer i is shared.':'The for header declares let i per iteration.')+' Each handler returns i. The counter advances by one from zero until i < '+n+' fails.'+(rev?' After the loop, '+(shared?'the same outer i is set to ':'a separate outer i is set to ')+(n+3)+'.':'')+' The station array has one entry per button. Then button index '+b+' is clicked.',
     number('Which index does its callback return?',shared?n+(rev?3:0):b,'index','A shared binding reflects its latest assignment. Per-iteration bindings retain the registration index.','Check which i the closure captured.'),
     claim(i,'How many distinct stations can these handlers reach from the original array?','All of them.|None because the index is outside the array.|Only the first one.',shared?1:0,'The original array has one entry per registered button.','Check the valid index range.'));
 });
 // These are diagrams of the DOM and input rules, drawn inside the lesson.
 lessons(41,{
   title:'One line of text',goal:'Update a leaf text node without replacing the surrounding page controls.',
   prediction:opts(0,'A panel contains a button and a status span. Where should a text-only status update go?','On the status span.|On the entire panel.|On the button label only.','Writing to the dedicated span preserves the rest of the panel.','Target the smallest relevant branch.'),
   reason:opts(2,'Why is panel.textContent = "Ready" destructive to controls inside it?','It replaces the descendants with text.|It only changes the panel color.|It adds a sibling beside the panel.','A nonempty textContent assignment replaces all children of the target element with a text node.','Separate the target itself from its children.'),
   controls:[['Target',['Panel','Status']],['Operation',['Inspect','Set textContent']]],
   trials:[[0,0,'Read the starting tree.'],[0,1,'Replace the parent content.'],[1,1,'Write only the status.']],
   film:[[0,0],[1,0],[1,1],[0,1]],
   observe(a,b){const lost=!a&&b;
     return state(a,b,[['Target',a?'Status':'Panel'],['Remaining child elements of panel',lost?0:2],['Filter button',lost?'Removed':'Present'],['Visible text',lost?'Ready':b?'Filter Ready':'Filter Waiting']],
       'The root panel starts with two element children, a Filter button and a status span. Writing a nonempty textContent replaces the children of the target. The new text node is not an element.','Count element children separately from text nodes.',{lost});},
   paint:({a,b,lost},s)=>[b?'Assign textContent':'Inspect the tree','Target · '+(a?'Status':'Panel'),
     chip(400,122,220,'Panel',a?Gray:Gold)+
       (lost?wire(400,165,400,256,s)+tag(400,320,'"Ready"',Mint):
         wire(340,160,215,249,s)+wire(460,160,585,249,s)+button(207,307,207,'Filter')+chip(593,307,218,b?'Ready':'Waiting',a?Gold:Gray))],
   guide:number('A panel has three child elements. Assign a nonempty string to panel.textContent. How many child elements remain?',0,'elements','Text is a node but not an element.','Count element children only.')
 },(i,rev)=>{
   const n=origin(i,rev,4),b=i%2;
   return specimen('A panel contains '+n+' buttons and an additional status span, all direct children. Each button has two direct icon elements. The span contains text only. A nonempty textContent is assigned to '+(b?'one button':'the span')+'.',
     number(rev?'Count all descendant elements still under the panel.':'Count the icon elements still under the panel.',n*2-2*b+(rev?n+1:0),'elements',
       'Replacing a button’s contents removes its two icons but leaves the button itself. Replacing text in the span removes no elements.','Count descendants separately from their parents.'),
     claim(i,'Which element children were removed?','No elements.|The icons in one button.|Every button.',b,'The assignment is local to its target.','Check the selected node.'));
 });
 const path=['Icon','Button','Panel'];
 lessons(42,{
   title:'Where did the click begin?',goal:'Trace a bubbling click, separating target, currentTarget and listener order.',
   prediction:opts(2,'A click starts at an icon inside a button and bubbles to the panel. What is event.target at the panel listener?','The icon.|The panel.|The button in every case.','In this simple DOM the original target remains the icon.','Trace the starting point.'),
   reason:opts(1,'What does event.currentTarget identify during a listener call?','The element handling that call.|Always the deepest child.|The last button clicked on the page.','The current target changes as the event reaches different registered handlers.','Look at where the listener was registered.'),
   controls:[['Original click',['Icon','Button']],['Read inside',['Button listener','Panel listener']]],
   trials:[[0,0,'Observe the button listener.'],[0,1,'Move to the panel listener.'],[1,1,'Start the event on the button itself.']],
   film:[[0,0],[0,1],[1,0],[1,1]],
   observe:(a,b)=>state(a,b,[['target',path[a]],['currentTarget',path[b+1]],['Listener order','Button → Panel']],
     'Here a bubbling click follows a simple light DOM path without shadow roots, stopped propagation or capture listeners. The two listeners are registered on Button and Panel. These readouts are taken during the callbacks.','Hold the original target fixed and change the listener.'),
   paint:({a,b},s)=>['Click · '+path[a],'Reading at '+path[b+1],
     panel(80,83,640,284)+tag(400,129,'Panel',b?Gold:Gray)+card(398,246,436,174,b?Gray:Gold)+
     tag(400,207,'Button',b?Gray:Gold)+chip(400,279,164,'Icon',a?Gray:Mint)+
     wire(598,a?209:277,598,b?125:192,s,Mint)],
   guide:opts(0,'A button handler receives a click targeting its inner icon. Which property gives the button during that call?','currentTarget|target|timeStamp','The listener belongs to the button.','Find the registration site.')
 },(i,rev)=>{
   const n=origin(i,rev,4),k=(i+Number(rev))%3;
   return specimen('A normal bubbling click starts on an icon with no listener. There are '+n+' ancestors, each with one bubble listener. Ancestors are numbered from 1 at the nearest outward.'+(rev?' The third ancestor from the outermost stops propagation in its listener.':' No listener stops propagation.')+' Inspect the callback at ancestor '+(k+1)+'.',
     number('How many ancestor listeners run in total?',rev?n-2:n,'listeners','The stopping listener has run. Later ancestors do not hear this click.','Count from the nearest ancestor outward.'),
     claim(i,'Which element is currentTarget during the inspected callback?','Ancestor 1.|Ancestor 2.|Ancestor 3.',k,'The current target is the listener’s own registration site.','Read the inspected callback number.'));
 });
 const ring=['Choice','Apply','Cancel'];
 function focusWalk(start,step){
   return (start+step%ring.length+ring.length)%ring.length;
 }
 lessons(43,{
   title:'The keyboard path',goal:'Keep focus inside a modal dialog while open and return it to the invoking button on close.',
   prediction:opts(0,'In this modal, Tab at the final control should move where?','To the first control inside.|To a control behind the dialog.|To a random chart.','A modal dialog contains its Tab sequence.','Trace the cycle.'),
   reason:opts(1,'In an ordinary close with the opener still available, why focus it again?','It restores the visitor’s place.|It activates the filter twice.|It hides the keyboard focus ring.','The user can continue where the dialog opened. A missing opener needs a logical alternative.','Consider what the next Tab should do.'),
   controls:[['Starting focus',ring],['Key',['Tab','Shift + Tab','Escape']]],
   trials:[[2,0,'Tab beyond the last control.'],[0,1,'Go backward from the first.'],[0,2,'Close with Escape.']],
   film:[[0,0],[1,0],[0,1],[2,2]],
   observe(a,b){const after=b===2?'Filter':ring[focusWalk(a,b?-1:1)];
     return state(a,b,[['Before',ring[a]],['After',after],['Dialog',b===2?'Closed':'Modal']],
       'The modal starts focus on Choice when opened. These snapshots begin at a specified control. The only tab stops are Choice, Apply and Cancel in that order. Escape closes the dialog and restores the available Filter button.','Trace both ends of the focus cycle.',{after});},
   paint:({a,b,after},s)=>['From '+ring[a]+' · '+['Tab','Shift + Tab','Escape'][b],stage(s,'Follow the focus ring','Focus · '+after),
     button(400,125,187,'Filter',b===2)+'<g opacity="'+(b===2?.23:1)+'">'+panel(81,191,638,158)+
       ring.map((v,j)=>button(207+j*193,268,153,v,v===after)).join('')+'</g>'+scan(193,363,415,s)],
   guide:opts(2,'Tab order is Choice, Apply, Cancel. Starting at Choice, which control receives Shift + Tab?','Cancel.|Apply.|Background chart.','Reverse traversal wraps to the end of this modal.','Move backward one position.')
 },(i,rev)=>{
   const count=3*i+7+3*Number(rev),start=i%3,end=focusWalk(start,rev?-count:count);
   return specimen('A modal cycles through Choice, Apply and Cancel in that order. Start at '+ring[start]+'. Press '+(rev?'Shift + Tab':'Tab')+' exactly '+count+' times. Then press Escape. The opener still exists.',
     claim(i,'Where was focus just before Escape?',ring.join('|'),end,'Each full group of three returns to the starting position.','Follow the stated direction.'),
     opts(i,'Where should focus normally go after Escape?','Back to the opener.|To the invisible Cancel control.|To the first chart on the page.',
       'The original control is available and the task has ended.','Use the available invoker.'));
 });
 lessons(44,{
   title:'Filter without a pointer',goal:'Choose one activation path and a predictable focus destination when an accessible filter closes.',
   prediction:opts(0,'Which control offers built-in Enter and Space activation for opening a filter?','A native button.|A plain span with a click listener.|A decorative image.','A native button provides keyboard semantics and focus behavior.','Use an interactive element.'),
   reason:opts(1,'Why avoid a second manual action on the same Enter key when the button already produces a click?','The action may run twice.|Enter always cancels the click.|Focus can never reach a button.','A native activation plus a duplicate manual path can run both handlers.','Trace both calls.'),
   controls:[['Apply action',['Native click','Click plus manual key action']],['After close',['Opener remains','Opener removed']]],
   trials:[[1,0,'Trace one Enter with duplicate handling.'],[0,0,'Use the native click alone.'],[0,1,'Replace the missing opener with a logical destination.']],
   film:[[0,0],[1,0],[1,1],[0,1]],
   observe:(a,b)=>state(a,b,[['Apply actions on Enter',1+a],['Return focus',b?'Results heading':'Filter'],['One action?',a?'No':'Yes']],
     'Assume the native Apply click and any additional manual action both run before the dialog closes. There are no key repeats. After close the original Filter control is preferred. If removed, the results heading is a deliberate programmatic focus target with tabindex="-1".','Keep the action count at one and provide a reachable continuation.'),
   paint:({a,b},s)=>['Keyboard activation',stage(s,'Inspect both paths','Calls · '+(1+a)+'   /   Focus · '+(b?'Results':'Filter')),
     button(140,222,164,'Enter',true)+node(400,153,'Click','Apply',Mint,189)+
     node(400,306,'Manual',a?'Apply':'Off',a?Rose:Gray,189)+
     wire(236,196,297,149,s)+(a?wire(236,244,297,303,s,Rose):'')+wire(503,153,565,211,s)+
     (a?wire(503,299,565,240,s,Rose):'')+button(669,225,172,b?'Results':'Filter')],
   guide:number('Each of three independent Enter activations produces a native click and a duplicate manual action. How many actions run?',6,'calls','There are two paths per activation.','Count both paths each time.')
 },(i,rev)=>{
   const n=origin(i,rev,6),extra=i+2,absent=(i+Number(rev))%2;
   return specimen('An audit records '+n+' independent keyboard activations of a native Apply button. Each produces one click. Only '+(n-extra)+' use that path alone. The rest also produce a separate manual action. Both paths run before closure.'+(rev?' Remove the manual path and repeat the same activations.':'')+' At the last close the Filter opener '+(absent?'is gone. A focusable results heading is the designated fallback.':'still exists and remains the intended return point.'),
     number(rev?'How many excess calls were prevented?':'Count the calls before a repair.',rev?extra:n+extra,'calls','Only the additional manual actions are duplicates.','Count the click path once per activation.'),
     claim(i,'Choose the return focus after the last close.','Filter opener.|Results heading.|Hidden Apply button.',absent,'Restore the invoker when appropriate, otherwise use the available workflow target.','Check whether the opener remains.'));
 });
 // Time is a scenario input. No timer, network or background job is created.
 const timeline=(items,chosen,s)=>line(112,229,688,229,Slate,8)+items.map((v,j)=>{
   const x=130+j*540/(items.length-1),above=j%2===0,c=j===chosen?Gold:Cyan;
   return line(x,230,x,above?177:287,c,4)+diamond(x,229,14,c)+chip(x,above?140:325,201,v,c);
 }).join('')+beacon(113+572*s.glide,229,White);
 lessons(51,{
   title:'The first chance to run',goal:'Order synchronous code, queued microtasks and a later timer task in a browser trace.',
   prediction:opts(2,'A script schedules a zero-delay timer and continues running. Can this timer interrupt the script?','No, the current task must finish.|Yes, zero means immediate.|Only on narrow screens.','In this single-agent browser trace the task runs to completion.','A timer provides an opportunity to run later.'),
   reason:opts(1,'Why can a promise reaction on an already fulfilled promise run before a timer?','The browser drains queued microtasks before taking the next task.|The promise handler runs inline.|A timer never fires.','The microtask checkpoint follows the current synchronous work.','Which queue contains the reaction?'),
   controls:[['First scheduled',['Timer','Microtask']],['Additional microtask',['None','After A in script','Queued by first microtask']]],
   trials:[[0,0,'Schedule the timer first.'],[1,0,'Reverse scheduling order.'],[1,2,'Add a microtask during the checkpoint.']],
   film:[[0,0],[1,0],[0,1],[1,2]],
   observe(a,b){const order=['Sync','Job A',...(b?['Job B']:[]),'Timer'];
     return state(a,b,[['Scheduled first',a?'Job A':'Timer'],['When B joins',['Never','In initial script after A','During Job A'][b]],['Log order',order.join(' → ')]],
       'The initial script schedules one timer and one microtask A, then logs Sync. Optional B is enqueued after A or by A. In this isolated browser trace the checkpoint drains all queued microtasks before a timer task. No paint opportunity or wall-clock delay is promised.','Compare scheduling order with the observed log order.',{order});},
   paint:({a,b,order},s)=>['Scheduled first · '+(a?'A':'Timer'),['One microtask','A then B queued','A schedules B'][b],timeline(order,b?2:1,s)],
   guide:number('The script logs once, one queued job logs once as a microtask, and one timer logs once. How many messages precede the timer?',2,'messages','The current script and the queued microtask log first.','Use the checkpoint.')
 },(i,rev)=>{
   const n=origin(i,rev,4),jobs=i%4+2,more=rev?3+i%2:0;
   return specimen('In one isolated browser task a script schedules a timer, queues '+jobs+' microtasks and emits '+n+' synchronous messages. Each microtask logs once. '+(rev?'The first job also queues '+more+' additional one-message microtasks. ':'')+'No other work is present.',
     number('How many messages precede the timer callback?',n+jobs+more,'messages','Count synchronous logs and the entire checkpoint, including jobs added while it runs.','The timer does not interrupt this queue.'),
     opts(i,rev?'Where do the added jobs go?':'What logs first?',rev?'Behind existing microtasks.|Before the current job finishes.|After this timer by definition.':'The current script.|The timer.|The last microtask.',
       'Jobs added to the end of the microtask queue are drained before that next task.','Separate scheduling from execution.'));
 });
 const chainStyles=['Return next','No return','Return fulfilled promise'];
 lessons(52,{
   title:'The value that travels onward',goal:'Trace what a promise fulfillment handler passes to the next handler.',
   prediction:opts(1,'A fulfillment handler returns the number 9. What can its chained fulfillment handler receive?','9|Only the original input.|A timer identifier.','The returned value fulfills the next promise in this example.','Look for the return value.'),
   reason:opts(0,'What if that first handler finishes normally without a return?','The next value is undefined.|The earlier input is automatically copied.|The promise must reject.','A normal function with no return produces undefined.','A local computation need not be returned.'),
   controls:[['Input',['4','9']],['First handler',chainStyles]],
   trials:[[0,0,'Return the computed value.'],[0,1,'Omit the return.'],[1,2,'Return a fulfilled promise for the new value.']],
   film:[[0,0],[1,0],[0,1],[1,2]],
   observe(a,b){const x=a?9:4,value=b===1?'undefined':x+2;
     return state(a,b,[['Original',x],['Computed inside',x+2],['Next handler receives',value]],
       'The first fulfillment callback computes x + 2. It returns the number, omits the return entirely, or returns a promise fulfilled with that number. A chained promise adopts a returned promise’s outcome. These diagrams show eventual values only.','Compare the local calculation with the next input.',{x,value});},
   paint:({b,x,value},s)=>[chainStyles[b],stage(s,'Track the handler result',b===1?'No returned value':'Next value · '+value),
     three(['Input',x],['Local',x+2,Violet],['Next',s.intro?'?':b===1?'No value':value,Gold],s)],
   guide:opts(2,'The first handler returns a promise fulfilled with 12. What does the next fulfillment handler receive?','12|A copy of the source code.|The original promise as a value.','The returned promise’s fulfillment is adopted.','Trace its eventual value.')
 },(i,rev)=>{
   const n=origin(i,rev,11),k=(i+Number(rev))%3;
   return specimen('A promise fulfills with '+n+'. Its handler computes y = x + 3, then '+['returns y.','ends with no return.','returns a promise fulfilled with y.'][k]+(rev?' The following handler turns undefined into zero and otherwise doubles its input.':''),
     report(i,rev?'What is the following handler’s numeric output?':'What reaches the next fulfillment handler?',k===1?(rev?'0':'undefined'):String((n+3)*(rev?2:1)),String(n),String(n+1),
       'A missing return provides undefined. The other two paths eventually provide the computed number.','Check both return paths before applying any later conversion.'),
     claim(i,'Which rule explains the first handler’s effect?','It supplies a plain number.|No return gives undefined.|The returned promise is adopted.',k,'The chain uses the handler’s actual return.','Identify the returned value.'));
 });
 const recovery=['Supply fallback','Throw again','No rejection handler'];
 lessons(53,{
   title:'Follow the failed report',goal:'Distinguish a recovered rejection from a propagated error and unconditional cleanup.',
   prediction:opts(2,'A rejection handler returns a fallback number. How does that change this chain?','The next promise fulfills with that number.|The first request now succeeded.|No later handler can run.','Recovery changes a later outcome without changing the original failure.','Separate the original promise from its successor.'),
   reason:opts(1,'Where can shared cleanup run on either fulfillment or rejection?','A finally handler.|Only inside a success handler.|Only before the request starts.','Here finally always completes normally. Throwing inside it could change the outcome.','Look for a path common to both states.'),
   controls:[['Report',['Success','Failure']],['On rejection',recovery]],
   trials:[[1,0,'Use a marked fallback.'],[1,1,'Propagate the error again.'],[0,2,'Inspect a successful report.']],
   film:[[1,2],[1,0],[1,1],[0,1]],
   observe(a,b){const failed=a&&b!==0,value=failed?'Error':a?'Prior 4':'New 9';
     return state(a,b,[['Report',a?'Rejected':'Fulfilled'],['After recovery',failed?'Rejected':'Fulfilled'],['Cleanup calls',1],['Display',value]],
       'A good report supplies 9. On failure a handler may return the prior value 4, labelled as older, or throw again. With no recovery the error also propagates. Finally runs normally. A final observer handles either outcome.','Compare the prior value with a fresh reading and a visible error.',{failed,value});},
   paint:({a,b,value},s)=>[recovery[b],stage(s,'Check the cleanup path','Display · '+value),
     three(['Report',a?'Failed':'Good',a?Rose:Mint],['Cleanup','Once',Violet],['Display',s.intro?'?':value,Gold],s)],
   guide:number('Four independent reports all settle. Their chains each reach one normally completing finally handler. Two reports reject. Count cleanup calls.',4,'calls','The two successes and two failures all reach cleanup.','Include both outcomes.')
 },(i,rev)=>{
   const n=6*i+16+Number(rev),bad=3*i+4,fixed=i%2+1;
   return specimen('Among '+n+' settled chains, '+bad+' reports rejected. Of these, '+times(fixed,'handler returns','handlers return')+' a fallback. The rest propagate the error. Cleanup completes normally for every chain. A final observer handles both outcomes.',
     number(rev?'How many chains still report an error?':'How many chains now fulfill, including recoveries?',rev?bad-fixed:n-bad+fixed,'chains',
       'Only propagated failures remain rejected after recovery.','Separate raw failures from unrecovered errors.'),
     opts(i,rev?'How should a fallback be shown?':'Does normal cleanup erase a failure?',rev?'Identify the value as older.|Claim it arrived just now.|Suppress every later report.':'No, the previous outcome is preserved.|Yes, it always becomes success.|Only on a phone.',
       'Keeping the prior value available differs from confirming a new reading.','Separate cleanup from recovery.'));
 });
 const replies=['Old first','New first'];
 function replyTrace(a,b){
   const events=a?['New','Old']:['Old','New'];
   let shown='Waiting';
   const history=events.map(id=>{
     if(!b||id==='New')shown=id;
     return shown;
   });
   return {events,history};
 }
 lessons(54,{
   title:'The older reply arrives last',goal:'Prevent a stale station reply from overwriting the latest request, regardless of arrival order.',
   prediction:opts(2,'Two requests begin in order. Must the older one finish first?','No, their completion order can differ.|Yes, requests always finish in order.|Yes, a promise forces this ordering.','Independent completions need not preserve start order.','Separate launch and completion.'),
   reason:opts(1,'How can a chart reject stale updates?','Compare the settled request ID with the latest issued ID.|Always show the last arrival.|Always choose the largest reading.','The selection identifies which response can commit to the display.','Use issue order as the authority.'),
   controls:[['Reply order',replies],['Commit rule',['Every arrival','Latest ID only']]],
   trials:[[1,0,'Let the older report arrive last.'],[1,1,'Guard the display with the newest ID.'],[0,1,'Repeat with in-order completion.']],
   film:[[0,0],[1,0],[1,1],[0,1]],
   observe(a,b){const {events,history}=replyTrace(a,b);
     return state(a,b,[['Issued','Old then New'],['Replies',events.join(' → ')],['After first',history[0]],['Final chart',history[1]]],
       'Both requests are issued before either reply. New is the selected station. A guard compares a reply’s stable request ID with the latest issued ID before updating the chart. The same check should protect stale errors.','Reverse the completion order without changing selection.',{events,history});},
   paint:({events,history,b},s)=>[b?'Check latest ID':'Commit every arrival',stage(s,'Issued · Old then New','Chart · '+history.join(' → ')),
     many(2,j=>{const old=events[j]==='Old',y=old?146:290;
       return chip(152,y,163,events[j],old?Gray:Gold)+wire(249,y,547,146+144*j,s,old?Violet:Gold)+
         chip(652,146+144*j,177,events[j],old?Gray:Gold)+(b&&old&&!s.intro?line(581,158+144*j,722,132+144*j,Rose,5):'');})],
   guide:opts(0,'Requests 4 then 5 both start before either settles. Replies arrive as 5 then 4. The display accepts only the latest issued ID. What remains?','Request 5.|Request 4.|A total of both.','A late older response fails the guard.','Compare each ID with five.')
 },(i,rev)=>{
   const n=origin(i,rev,22),ids=[n,n+2,n+5],k=i%3,arrival=[ids[0],ids[1]];arrival.splice(k,0,ids[2]);
   return specimen('All requests start in ascending ID order before any settle. The reply order is '+arrival.join(', ')+'. '+(rev?'The oldest request failed. All other requests succeeded.':'All requests succeeded.')+' Both data and errors are guarded by the newest issued ID.',
     number('Which request ID owns the final chart?',ids[2],'ID','Select the last issued ID even if its reply arrived earlier.','Issue order is ascending.'),
     claim(i,'When can the first accepted update occur?','First reply.|Second reply.|Third reply.',k,'Only the reply for the latest issued request is accepted.','Find its position in the completion list.'));
 });
 // Architecture traces model separate module bindings, immutable records and
 // registration ownership. Nothing is mounted outside the current SVG.
 lessons(61,{
   title:'A live export and a copy',goal:'Distinguish a module’s live named export from an earlier copy of its primitive value.',
   prediction:opts(0,'A module updates an exported let after import. What does a later read of the named import normally see?','The current exported value.|A copy fixed forever at import.|An unrelated local variable.','A named import is a live binding to the export.','Trace the named link.'),
   reason:opts(1,'Why can const saved = level still show the earlier number?','It reads a primitive once into a separate binding.|It forces the exporting module to stop.|The import was never connected.','The copy and the original live import serve different purposes.','Find when the copy was made.'),
   controls:[['Exporter',['No change','Update to 9','Update to 15']],['Reader',['Named import','Earlier copy']]],
   trials:[[0,0,'Read the starting export.'],[1,0,'Change the exporting module.'],[1,1,'Switch to the copied number.']],
   film:[[0,0],[0,1],[2,0],[1,1]],
   observe(a,b){const value=[5,9,15][a],shown=b?5:value;
     return state(a,b,[['Exported level',value],['Earlier primitive copy',5],['Display',shown]],
       'The source exports let level, initially 5. Another module imports that named binding and separately saves its current number. The source alone changes the export. An importer cannot reassign the imported binding.','Compare both readers after a source update.',{value,shown});},
   paint:({a,b,value,shown},s)=>['Two local modules',stage(s,'Read the selected connection','Display · '+shown),
     node(183,149,'Source',value,b?Gray:Mint)+node(183,299,'Copy',5,b?Mint:Gray)+
       node(604,222,'View',s.intro?'?':shown,Gold)+wire(306,b?299:149,485,222,s,b?Gold:Mint)],
   guide:number('A named export begins at 12. The importer saves a number copy. The exporter sets the binding to 19. What is in the saved copy?',12,'value','A copied numeric primitive remains unchanged.','Use the earlier reading.')
 },(i,rev)=>{
   const n=origin(i,rev,8),live=(i+Number(rev))%2;
   return specimen('The source module exports let level at '+n+'. A second module imports level and saves const prior = level. The source then raises level by 5.'+(rev?' It later lowers level by 2.':'')+' The view now reads '+(live?'level.':'prior.'),
     number('What number does this view show?',n+(live?(rev?3:5):0),'value','Read the export after its changes or the earlier copy before them.','Check the name in the final read.'),
     claim(i,'Which mechanism does the final read use?','An earlier primitive copy.|The live imported binding.|A new server request.',live,
       'The binding is live but a separate number copy is independent.','Identify the source of the displayed value.'));
 });
 function reduceDisplay(previous,action){
   if(action==='NEXT')return {...previous,selected:(previous.selected+1)%3};
   if(action==='HOME')return {...previous,selected:0};
   return previous;
 }
 const actions=['NEXT','HOME','OTHER'];
 lessons(62,{
   title:'Replay the station switch',goal:'Predict the next record from state and action while keeping the previous record intact.',
   prediction:opts(2,'A pure transition receives the same state and the same action twice in separate replays. What should agree?','The resulting field values.|The wall-clock time.|The identity of every newly created object.','Equivalent field values can be produced in separate new objects.','Compare values separately from references.'),
   reason:opts(1,'Why keep the earlier record unchanged?','It remains available for comparison and replay.|Its fields would otherwise be numbers.|All objects must have no fields.','An unmodified input supports replay, undo and predictable tests.','Consider what the previous screen needs.'),
   controls:[['Start',stations],['Action',actions]],
   trials:[[2,0,'Advance from the last station.'],[1,1,'Apply HOME.'],[1,2,'Try an unknown action.']],
   film:[[0,0],[2,0],[1,1],[1,2]],
   observe(a,b){const original={selected:a},after=reduceDisplay(original,actions[b]);
     return state(a,b,[['Original after transition',site(original.selected)],['Next station',site(after.selected)],['Reference',after===original?'Reused':'New']],
       'A record stores one selected index. NEXT advances cyclically through Ridge, Jetty and Pine. HOME always returns a new record pointing to Ridge. OTHER returns the same unchanged record. This example uses only a flat state.','Check the old field even when a new object is returned.',{after:after.selected});},
   paint:({a,b,after},s)=>['Action · '+actions[b],stage(s,'Compare field values','Next · '+site(after)),
     three(['Start',site(a)],['Action',actions[b],Violet],['Next',s.intro?'?':site(after),Gold],s)],
   guide:opts(0,'Compare start Jetty with the returned record after HOME. Which pair fits?','Old Jetty, new Ridge.|Old Ridge, new Ridge.|Old Jetty, new Pine.','HOME changes the returned selection only.','Keep the old record.')
 },(i,rev)=>{
   const n=origin(i,rev,11),k=i%3+1,first=n-2;
   return specimen('A dashboard has '+n+' stations indexed from zero. Start at '+first+'. NEXT advances once and wraps. HOME resets to zero. Replay '+(rev?'NEXT, HOME, ':'')+Array(k).fill('NEXT').join(', ')+'. Each step returns a new record without changing the previous one.',
     number('What index is selected at the end?',rev?k:(first+k)%n,'index','Wrap only after the final index. A HOME discards the prior position for future steps.','Replay the ordered actions.'),
     opts(i,rev?'Which point fixes the start of the final sequence?':'What happens to the starting record?',rev?'The last HOME.|The original position even after HOME.|The current time.':'It remains unchanged.|NEXT rewrites it in place.|Its old index is deleted.',
       'Each new record is derived from the current state. Earlier records remain intact.','Track the action order separately from prior records.'));
 });
 const cleanup=['Correct pair','New function','Wrong capture'];
 lessons(63,{
   title:'Keep the handles',goal:'Match a listener registration and interval ID to the cleanup that releases each resource.',
   prediction:opts(0,'Which callback can remove a registered listener from the same target with matching type and capture?','The original function reference.|Any new function with the same body.|A function with the same name only.','Listener matching uses the original callback identity.','Compare references rather than source text.'),
   reason:opts(2,'Why retain the interval handle?','It identifies which recurring timer to clear.|It automatically stops work on close.|It records the entire callback history.','A recurring timer continues until cleared or its environment is gone.','Find the interval identifier.'),
   controls:[['Listener removal',cleanup],['Interval',['Clear saved ID','Leave running']]],
   trials:[[1,1,'Try an identical-looking new function.'],[2,0,'Mismatch capture while clearing the interval.'],[0,0,'Use the matching function and flag.']],
   film:[[0,1],[1,1],[2,0],[0,0]],
   observe:(a,b)=>state(a,b,[['Remaining click listeners',Number(a!==0)],['Remaining intervals',b],['Clean close',a===0&&b===0?'Yes':'No']],
     'One click listener and one interval start on a persistent target. Removal uses the same target and event type, and must also match the function and capture flag. Clearing the saved interval ID is separate. This is a logical ledger with no active timers.','Compare the two resource counts independently.'),
   paint:({a,b},s)=>[cleanup[a],stage(s,'Trace both handles',a||b?'Pending resources':'All released'),
     node(185,151,'Listener','click',Cyan)+node(185,299,'Interval','ID 17',Violet)+
       wire(304,151,490,151,s)+wire(304,299,490,299,s,Violet)+
       chip(610,151,208,a?'Active':'Released',a?Rose:Mint)+chip(610,299,208,b?'Active':'Released',b?Rose:Mint)],
   guide:number('Two listeners use the same callback and target but different capture flags. One matching removal uses capture true. How many listeners remain?',1,'listener','Only the registration with matching capture is removed.','Separate the two flags.')
 },(i,rev)=>{
   const n=4*i+9+Number(rev),miss=i%3+1;
   return specimen('A view registers '+n+' distinct callbacks for one click target, all with capture false, plus one interval per callback. All cleanup attempts use the same event and target. '+(n-miss)+' listener removals match. Each remaining attempt uses '+(rev?'the wrong capture flag':'a fresh function in place of the registered one')+'. '+(rev?'Only two saved interval IDs are cleared.':'Every interval is cleared.'),
     number('How many resources are still active in total?',miss+(rev?n-2:0),'resources','Each unmatched listener stays registered. Add intervals whose IDs were never cleared.','Count listeners and intervals separately.'),
     opts(i,'Which mismatch left listeners behind?',rev?'The capture flag.|The callback body text.|The page width.':'The callback identity.|The interval ID format.|The event name changed.',
       'Type, target, callback identity and capture must match this registration.','Read the failed removal description.'));
 });
 const policies=['Release both','Leave listener','Leave interval','Leave both'];
 function ledger(visits,mode){
   const history=[];let listeners=0,timers=0;
   for(let j=0;j<visits;j++){
     listeners++;timers++;
     if(!(mode&1))listeners--;
     if(!(mode&2))timers--;
     history.push([listeners,timers]);
   }
   return history;
 }
 lessons(64,{
   title:'Bound the work after reopening',goal:'Use a per-cycle invariant to prove whether active work remains bounded across repeated opens and closes.',
   prediction:opts(1,'A fresh listener is added every visit and never removed from a persistent target. Is the active count bounded for arbitrary visits?','No, every visit adds one more.|Yes, only one view is visible.|Yes, all callbacks share one event name.','Distinct functions register separately. Hiding a view does not remove them.','Check the change after each complete cycle.'),
   reason:opts(0,'Which claim establishes a bound for this dashboard?','Every close restores both counts to zero and each open adds one of each.|Two test clicks looked quick.|The callback filenames are short.','A repeating invariant covers arbitrary complete cycles when only one view opens at a time.','Look for a property that survives every visit.'),
   controls:[['Cleanup',policies],['Complete visits',['1','2','3','4','5']]],
   trials:[[3,0,'Leave both resources after one visit.'],[3,4,'Repeat the same mistake five times.'],[1,4,'Clear only intervals.'],[0,4,'Check a full cleanup.']],
   film:[[3,1],[1,2],[2,3],[0,4]],
   observe(a,b){const history=ledger(b+1,a),[l,t]=history[b];
     return state(a,b,[['After close · listeners',l],['After close · intervals',t],['On next open',l+t+2],['Bounded for any visit count?',a===0?'Yes':'No']],
       'Start at zero with one active screen at most. Each open adds one distinct listener and one repeating timer to a persistent environment. Each close can remove its own pair. A complete cleanup restores zero, so the total never exceeds two while open. Any positive net addition grows with visits.','Inspect counts just after closing and just after the next open.',{history});},
   paint:({a,b,history},s)=>[policies[a],stage(s,'After each complete visit','Listeners · '+history[b][0]+'   /   Timers · '+history[b][1]),
     ['Listeners','Timers'].map((v,r)=>tag(148,161+117*r,v,r?Gold:Cyan)+history.map((row,j)=>chip(309+102*j,152+117*r,79,row[r],r?Gold:Cyan)).join('')).join('')+
       scan(277,351,115+85*b,s)],
   guide:number('Each open creates a fresh listener and a repeating timer. Only the timer is cleared. How many active resources remain after four complete visits?',4,'resources','One listener remains per visit and no timers remain.','Count immediately after close.')
 },(i,rev)=>{
   const n=origin(i,rev,7),k=(i+Number(rev))%3,add=3+(i%2),remain=[0,1,2][k];
   return specimen('Start empty. A single view opens and closes '+n+' times. Every open adds '+add+' distinct listeners and two intervals. Each close clears '+(add-(k===1?1:0))+' of that visit’s listeners and '+(k===2?'neither interval':'both intervals')+'. The target persists and the remaining work never expires. '+(rev?'Now open once more.':''),
     number(rev?'How many resources are active before this last close?':'How many resources remain after all closes?',n*remain+(rev?add+2:0),'resources',
       'Measure the net increase over one full visit and multiply by completed visits. Count an additional open separately if stated.','Check the moment requested.'),
     claim(i,'Which statement holds for arbitrarily many visits?','Both counts stay bounded.|Only listeners accumulate.|Only intervals accumulate.',k,
       'A zero net increase restores the starting invariant. A positive repeated increase grows without limit in this model.','Compare starts and releases for both kinds.'));
 });
})(typeof window==='undefined'?globalThis:window);
