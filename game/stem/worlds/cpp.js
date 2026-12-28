/* C++ · U06-P04. All lines are presentation strings. Bounded state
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
 const line=(x,y,txt,c=W)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+(txt.length>22?20:22)+'" font-weight="600" font-family="ui-monospace,monospace">'+escape(txt)+'</text>';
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
 function lesson(k,title,goal,cues,predict,justify,settings,seq,note,task,sim,guide,generate){
   const id='U06-P04-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='cpplab'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#274652"/><stop offset=".57" stop-color="#202139"/><stop offset="1" stop-color="#070f24"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(29,j=>disk([370+j*43%260,55+j*71%231],1+j%2,'#35526f','none'))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'C++',lines,controls,trials,
     prediction:Q(k,...predict),reason:Q(k+1,...justify),guide,
     transfer:i=>generate(cycle(i),false),advanced:i=>generate(cycle(i),true),
     experiment(values){
       const args=read(values),d=sim(...args,1);
       const rows=d.lines.map((s,j)=>['Line '+(j+1),s]).concat(d.rows.map(([s,v])=>[s,String(v)]));
       return {rows,note:'C++20 trace. '+note,task,ready:true,model:{args}};
     },
     draw({mode='intro',values={},time=0,motion=true}={}){
       const intro=mode==='intro',t=Number.isFinite(time)?Math.min(15.999,Math.max(time,0)):0,j=Math.floor(t/4);
       const p=intro&&motion?t%4/4:1,d=sim(...(intro?seq[j]:read(values)),p);
       return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 640 360" font-family="system-ui,sans-serif">'+panel+
         label(320,37,d.title,W,28)+source(d.lines,d.focus,p)+d.graphic+
         (intro?repeat(4,a=>seg([133+a*96,332],[203+a*96,332],a===j?T:D,6))+pin([133+j*96+70*p,332],W):label(320,340,d.reading,W,26))+'</svg>';
     }};
 }

 const seq=[[0,0],[1,0],[1,1],[2,1]];
 const bool=v=>v?'Yes':'No';
 const values=a=>a.length?a.join(', '):'Empty';
 const aside='In this excerpt V is std::vector<int>. ';
 const fresh='Each picture is a new independent run of these fixed statements.';
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const display=n=>Number(n.toFixed(4));
 const marker=(x,y,c=T)=>path('M'+x+' '+y+'l-9 -15h18Z',c,2,c);
 function items(xs,p,highlight=-1,tag='Index'){
   const n=xs.length,step=Math.min(61,235/(n||1)),start=500-step*(n-1)/2;
   return label(500,91,tag,B,23)+
     (n?xs.map((x,j)=>{
       const pos=start+j*step,c=highlight===j?A:T;
       return rect(pos-step*.44,145,step*.88,65,6,highlight===j?'#653c27':K,c)+label(pos,187,x,c,24)+label(pos,247,j,B,21)+
         (j===highlight?marker(pos,137,A):'');
     }).join(''):rect(400,130,200,80,14,K,D)+label(500,180,'Empty',A,26))+
     tick(398,274,205,p);
 }
 const transfer=(x,y,h,p)=>path('M'+x+' '+y+'h'+h,T,3)+pin([x+h*p,y],A);
 const same=(i,test)=>Q(i,'Do the two results agree?',test?'Yes':'No',test?'No':'Yes','No values were supplied.','Trace each version independently and compare the outputs.');

 const divideQ=i=>Q(i,'Which step preserves a fractional part?', 'Use a double operand before division.','Store the integer quotient in a double afterward.','Declare the destination const.','The operand types determine how the division is evaluated.');
 lesson(11,'A fraction that disappeared','Predict the result type of a division before assigning it to a destination.',
  'Two programs share the same input.|One quotient seems to lose something.|A small dot changes one operand.|When did the fraction disappear?',
  make('For two integer operands, what is 5 / 2?', '2','2.5','3','Integral division truncates the quotient toward zero.'),
  make('Does storing 5 / 2 in a double restore the missing half?', 'No, integer division happens first.','Yes, storage changes previous operations.','Yes, all arithmetic is floating point.','Conversion of a finished integer result preserves that integer.'),
  [ctrl('Input','5','7','8'),ctrl('Divisor','2','2.0')],seq,
  'Both examples store the result in a double. Two int operands divide with truncation toward zero. A double operand instead makes this a floating-point division. The halves in this trace are exactly representable.',
  'Compare both divisions for an odd input. Try an even input and decide whether equal outputs prove the rules are identical.',
  (a,b,p)=>{
    const n=[5,7,8][a],v=b?n/2:Math.trunc(n/2);
    return instrument('Expression before storage',['int x = '+n+';','double y = x / '+(b?'2.0':'2')+';'],1,pair('Division type',b?'double':'int','Stored y',v,p),'y = '+v,[['Operand type',b?'double':'int'],['Stored y',v]]);
  },
  [value('For int x = 7, what number does double y = x / 2 store?',3,'Both operands are integral.'),divideQ(1)],
  (i,r)=>{
    const n=(2*i+7)*(r?-1:1);
    return work('With int x = '+n+', version A stores x / 2 in a double. Version B stores x / 2.0 in a double.',
      value('Numeric value in A?',Math.trunc(n/2),'Truncate the quotient toward zero.'),
      N('Numeric value in B?',n/2,'numeric value','One double operand preserves this exact half.','Include the sign and fractional part.'),divideQ(i));
  });

 function dial(n,lo,hi,p){
   const markers=repeat(9,j=>{
     const a=(j+2)*Math.PI/12;
     return seg([500-92*Math.cos(a),190-92*Math.sin(a)],[500-76*Math.cos(a),190-76*Math.sin(a)],j>4?A:T,4);
   });
   const t=(2+8*(n-lo)/(hi-lo))*Math.PI/12;
   return path('M405 195A95 95 0 0 1 595 195',D,4)+markers+
     seg([500,190],[500-69*p*Math.cos(t),190-69*p*Math.sin(t)],W,4)+pin([500,190],A)+label(500,255,n,W,30);
 }
 const branchQ=i=>Q(i,'When the first condition passes, what happens to else?', 'It is skipped.','It runs immediately afterward.','It resets the variable.','Only one branch runs in a single if and else.');
 lesson(12,'The threshold switch','Read a conditional and predict the assigned output at equality.',
  'The needle approaches a marked boundary.|A comparison controls the next value.|Try the reading exactly at the mark.|Which side includes the boundary?',
  make('Does 8 > 8 pass?', 'No','Yes','Only for a double','A strict greater-than comparison excludes equality.'),
  make('How is 8 >= 8 different?', 'Equality now passes.','The two values are added.','The program repeats.','The inclusive comparison also accepts equality.'),
  [ctrl('Reading','7','8','9'),ctrl('Guard','>','>=')],seq,
  'The condition compares an integer to the fixed threshold eight. Exactly one assignment to flag runs. Changing the comparison changes the treatment of equality.',
  'Find the boundary case where the two guards disagree. Check the readings on either side.',
  (a,b,p)=>{
    const n=a+7,flag=Number(n>8||b&&n===8);
    return instrument('Threshold at eight',['int x = '+n+';','int flag;','if (x '+(b?'>=':'>')+' 8)','  flag = 1;','else flag = 0;'],flag?3:4,dial(n,7,9,p),'flag = '+flag,[['x',n],['Test',b?'>=':'>'],['flag',flag]]);
  },
  [value('flag becomes 1 if x > 8 and 0 otherwise. What is flag at x = 8?',0,'Equality fails a strict comparison.')],
  (i,r)=>{
    const x=4*i+5,k=x+i%3-1,pass=r?x>=k:x>k;
    return work('Start with x = '+x+'. If x '+(r?'>=':'>')+' '+k+', add 1 to x. Otherwise subtract 1.'+(r?' Then add 2 outside the branch.':''),
      value('Final x?',x+(pass?1:-1)+(r?2:0),'Compare before updating. Apply any final outside statement once.'),branchQ(i));
  });

 const copyQ=i=>Q(i,'Why does changing this int parameter leave the argument unchanged?', 'The parameter receives a separate integer value.','Every parameter is a reference.','Functions cannot change any variables.','The int parameter is passed by value. It has its own identity during this call.');
 lesson(13,'A value goes on a trip','Trace a parameter passed by value and decide where its return value is stored.',
  'The function receives one integer.|It adds to its local copy.|A return carries the result outward.|Where will the caller store it?',
  make('What does int x in this function header declare?', 'A by-value parameter','A global variable','A reference to every integer','The function receives its own int value.'),
  make('Does ignoring the returned integer update the caller’s input?', 'No, this function changes its parameter only.','Yes, return always changes all arguments.','Yes, addition changes every name.','Assignment in the caller determines where a returned number goes.'),
  [ctrl('Input','3','6','9'),ctrl('Store in','b','a')],seq,
  'The first three lines define bump. The last two are caller statements. An int parameter starts with the argument value. A return ends the call and sends a value back.',
  'Store the return in a new integer, then in the original variable. Identify which statement changes the caller.',
  (a,b,p)=>{
    const n=3*a+3,v=n+2;
    return instrument('One by-value call',['int bump(int x) {','  return x + 2;','}','int a = '+n+';',b?'a = bump(a);':'int b = bump(a);'],4,pair('Returned',v,'Caller a',b?v:n,p),b?'Result replaces a':'Result stored in b',
      [['Input',n],['Returned',v],['Stored in',b?'a':'b'],['Caller a',b?v:n]]);
  },
  [value('bump returns its int argument plus 2. With a = 4 and b = bump(a), what is a?',4,'The result goes to b.'),copyQ(1)],
  (i,r)=>{
    const n=i+5,d=2+i%4;
    return work('A function adds '+d+' to a by-value int parameter and returns it. Start a at '+n+' and initialize b with f(a).'+(r?' Assign f(b) back to b.':''),
      value('Final b?',n+d*(r?2:1),'Each call adds its increment to its own input.'),value('Final a?',n,'Only b receives an assignment after initialization.'),copyQ(i));
  });

 const tempQ=i=>Q(i,'What makes 9 / 5 unsuitable as the scale factor here?', 'Both operands are integers, so the factor becomes one.','The offset cancels all scaling.','A negative temperature cannot be represented.','The expression 9 / 5 truncates before its result can multiply a temperature.');
 const temp=(ask,n,unit)=>N(ask,n,unit,'Use the correct scale. An absolute conversion has a 32-degree Fahrenheit offset. A change has no offset.','Distinguish an absolute reading from a difference. Round to one decimal place if needed.');
 lesson(14,'Two temperature scales','Trace a Celsius-to-Fahrenheit conversion with explicit units and diagnose a truncated scale factor.',
  'Both scales label the same reading.|First check where zero lands.|A new reading separates the results.|Which expression preserves the scale factor?',
  make('What Fahrenheit temperature corresponds to zero Celsius?', '32 degrees Fahrenheit','0 degrees Fahrenheit','100 degrees Fahrenheit','The scales have different zero points.'),
  make('Why can a wrong scale still pass a zero-input test?', 'Only the offset contributes at zero.','Zero forces floating-point division.','Every scale has the same slope.','A zero input hides a multiplicative error.'),
  [ctrl('Celsius','0','10','-5'),ctrl('Scale','9 / 5','9.0 / 5')],seq,
  'Use F = C × 9 / 5 + 32 for absolute temperatures. Here the program evaluates the scale factor separately. One variant truncates it. Two gauges share a physical reading only when the scale is correct. Output is shown to one decimal if needed.',
  'Run both versions on a nonzero input. Check the zero point and a negative input. Identify a test that exposes the defective factor.',
  (a,b,p)=>{
    const c=[0,10,-5][a],f=display(c*(b?1.8:1)+32);
    const g=repeat(2,j=>{
      const x=438+j*125,v=j?f:c,k=j?(v-14)/45:(v+10)/25;
      return rect(x-16,79,32,140,14,K,D)+rect(x-11,215-124*k*p,22,12+124*k*p,8,j?A:T)+
       disk([x,220],20,j?A:T,K)+label(x,274,v+(j?' °F':' °C'),W,23);
    });
    return instrument('Trace the conversion',['double c = '+c+';','double s = '+(b?'9.0':'9')+' / 5;','double f = c * s + 32;'],1,g,'Scale '+(b?'1.8':'1')+'    ·    '+(b||!a?'Matches':'Mismatch'),
      [['Celsius',c],['Scale',b?1.8:1],['Program °F',f],['Reference °F',display(32+1.8*c)]]);
  },
  [temp('Use 1.8 × C + 32 for C = 10. Fahrenheit reading?',50,'°F'),tempQ(1)],
  (i,r)=>{
    const n=i+2,k=2+i%4;
    return work('A sensor shows '+n+' °C.'+(r?' Its Celsius reading then rises by '+k+' degrees.':'')+' Correct conversion uses F = 1.8 × C + 32. A second implementation first assigns double s = 9 / 5 and computes F = C × s + 32.',
      temp('Correct final Fahrenheit reading?',display((n+(r?k:0))*1.8+32),'°F'),
      ...(r?[temp('Change on the correct Fahrenheit scale?',display(k*1.8),'°F change')]:[N('Result using the integer scale expression?',n+32,'°F','The truncated factor is one.','Evaluate the scale independently.')]),tempQ(i));
  });


 const rangeLog=ctrl('Record','Empty','Pair','Four');
 const archive=[[],[3,1],[2,4,1,3]];
 const sizeQ=i=>Q(i,'What does size() report for these strings?', 'Stored char elements','The largest valid character index','The number of allocated spare slots','In the given ASCII examples each visible letter contributes one char element.');
 lesson(21,'A message in characters','Distinguish a string’s length from its last index and its spare storage.',
  'The log begins with two letters.|Indices appear under each character.|A new letter joins the message.|Which index points to the last letter?',
  make('In std::string s = "AB", what is s.size()?', '2','1','3','These two ASCII letters contribute two char elements.'),
  make('Which index selects the first letter?', '0','1','The length','String positions start at zero.'),
  [ctrl('Text','AB','CAB','WXYZ'),ctrl('Action','Read','Append Q')],seq,
  'These std::string examples contain only plain ASCII letters. size() counts char elements, excluding the extra terminator. Text in other encodings can need more than one char element per visible character. A nonempty string has a last character at size() - 1.',
  'Compare the length with the final index before and after appending a character. Read the final letter in the highlighted slot.',
  (a,b,p)=>{
    const s=['AB','CAB','WXYZ'][a],v=s+(b?'Q':'');
    return instrument('A short station tag',['std::string s = "'+s+'";',...(b?['s += "Q";']:[]),'auto n = s.size();'],1+b,items([...v],p,v.length-1),'Size '+v.length+'    ·    last index '+(v.length-1),
      [['Text',v],['Size',v.length],['Last index',v.length-1],['Last letter',v.at(-1)]]);
  },
  [value('A three-letter ASCII string uses indices 0, 1 and 2. Last character index?',2,'The last index is one less than the length.'),sizeQ(1)],
  (i,r)=>{
    const n=3*i+4,h=2+i%3;
    return work('An ASCII string has '+n+' letters. Append '+h+' more letters.'+(r?' Then erase the last two letters.':''),
      count('Final size?',n+h-(r?2:0),'char elements','Adjust the length for appended and erased letters.'),value('Final character index?',n+h-(r?3:1),'Subtract one from the nonzero final length.'),sizeQ(i));
  });

 const capacityQ=i=>Q(i,'What does reserve guarantee here?', 'Capacity for at least the requested number of elements','A size equal to the request','A new element at every reserved position','reserve requests storage capacity without adding elements. Actual capacity can exceed the request.');
 lesson(22,'Space and contents','Compare a vector’s logical size with a lower bound on capacity after reserve.',
  'The display starts with stored readings.|Extra room appears around the readings.|A new value joins the vector.|Which count measures the actual contents?',
  make('Does v.reserve(6) append six elements?', 'No, it requests capacity.','Yes, it appends six zeros.','Yes, it inserts six readings.','Only construction or insertion adds these logical elements.'),
  make('What does push_back(5) append here?', 'One element with value five','Five new elements','Only a capacity request','The argument is the element, not a count.'),
  [rangeLog,ctrl('Action','Reserve','Then append')],seq,
  aside+'The first row shows elements in the vector. The second gives only the guaranteed capacity floor of six. The implementation can allocate more. No indexing of unused storage occurs.',
  'Follow the empty vector through reserve and one append. Change the initial log and compare the floor with the element count.',
  (a,b,p)=>{
    const list=archive[a].concat(b?[5]:[]),g=repeat(6,j=>rect(389+j*38,130,32,65,5,j<list.length?'#114451':K,j<list.length?T:D)+
      (j<list.length?label(405+j*38,172,list[j],W,25):''))+label(500,98,'Size '+list.length,A,26)+tick(390,233,221,p)+label(500,273,'At least 6 slots',B,22);
    return instrument('Size and capacity',['V v{'+archive[a].join(', ')+'};','v.reserve(6);',...(b?['v.push_back(5);']:[])],1+b,g,'Contents   '+values(list),
      [['Initial size',archive[a].length],['Final size',list.length],['Elements',values(list)],['Capacity floor',6]]);
  },
  [value('An empty vector calls reserve(6), then push_back(5). What is its size?',1,'There was one insertion.'),capacityQ(1)],
  (i,r)=>{
    const n=i+3,h=i%4+2;
    return work('An int vector has '+n+' elements. It calls reserve('+(n+h+2)+'), then receives '+h+' more elements.'+(r?' It removes its final element with pop_back().':'')+' All operations succeed.',
      count('Final vector size?',n+h-Number(r),'elements','Only the insertions and any removal affect size.'),capacityQ(i));
  });

 const refQ=i=>Q(i,'Which loop header lets assignments change the vector elements?', 'for (int& x : v)','for (int x : v)','for (const int& x : v)','A non-const reference provides access to the existing element. The value form uses a copy and the const reference permits reading.');
 lesson(23,'Copy or element','Compare range loops that modify an independent int with loops that update the underlying vector.',
  'A loop visits the first reading.|The temporary value changes inside the loop.|One symbol changes how it binds.|Which readings remain changed afterward?',
  make('What does int x in a range loop create?', 'A copy of each visited int','Another container','An automatic reference','A by-value loop variable holds a copy.'),
  make('What does int& x mean here?', 'A reference to the current element','A request for a new element','A read-only copy','An assignment through this reference updates the named element.'),
  [ctrl('Variable','int x','int& x'),step('Iterations','0','1','2','3')],[[0,0],[0,2],[1,2],[1,3]],
  aside+'Each iteration runs x += 2. With a copy the update affects only the loop variable. With a reference it updates the current vector element. Neither loop adds or removes elements.',
  'Step through two iterations by value, then repeat them by reference. Use the last step to verify the full vector.',
  (a,b,p)=>{
    const v=[1,3,5].map((x,j)=>x+(a&&j<b?2:0));
    return instrument('After '+b+(b===1?' iteration':' iterations'),['V v{1, 3, 5};','for (int'+(a?'&':'')+' x : v) {','  x += 2;','}'],b?2:0,items(v,p,b-1),'Vector total   '+sum(v),
      [['Binding',a?'Reference':'Copy'],['Processed',b],['Vector',values(v)],['Sum',sum(v)]]);
  },
  [refQ(1)],
  (i,r)=>{
    const n=i+5,h=2+i%3;
    return work('An int vector contains '+n+' copies of '+h+'. A complete loop with int x adds one to x.'+(r?' A second complete loop with int& x adds two to x.':' No second loop runs.'),
      value('Sum of stored elements afterward?',n*(h+(r?2:0)),'Only updates through the reference persist.'),refQ(i));
  });

 const emptyQ=i=>Q(i,'What happens when the range is empty?', 'No body execution and the initialized count stays zero.','One default reading is processed.','The last value is reused.','A range with identical begin and end positions yields no elements.');
 lesson(24,'A log with no lines','Count selected readings from a variable-length vector and preserve the empty-input result.',
  'The station sends an empty log.|Another record has two readings.|The threshold sits on one reading.|Does the counter include that boundary?',
  make('Which initial value fits a count before any readings?', 'Zero','The threshold','The first element','Before visiting an item no reading has qualified.'),
  make('How often does a range loop run for an empty vector?', 'Zero times','Once','Until interrupted','No elements are available.'),
  [rangeLog,ctrl('Threshold','2','3','4')],[[0,0],[1,0],[2,1],[2,2]],
  aside+'The station files are represented by already decoded integer vectors. No file access occurs. The range loop visits each available element exactly once and increments n for values at least as large as the limit.',
  'Check the empty vector. Compare the pair with a longer record. Change the threshold and trace which elements still count.',
  (a,b,p)=>{
    const v=archive[a],k=2+b,n=v.filter(x=>x>=k).length;
    return instrument('At least '+k+'   ·   '+v.length+' readings',['V v{'+v.join(', ')+'};','int n = 0;','for (int x : v)','  if (x >= '+k+') ++n;'],v.length?3:1,items(v,p,v.indexOf(k)),'Count '+n,
      [['Length',v.length],['Threshold',k],['Visits',v.length],['Count',n]]);
  },
  [value('Readings are 1, 3, 2 and 5. How many are at least 3?',2,'Include the boundary value three and the larger value five.'),emptyQ(1)],
  (i,r)=>{
    const n=i+6,h=2+i%4;
    return work('A decoded log contains '+n+' readings equal to the limit, '+h+' above it and three below. The loop counts each reading '+(r?'strictly above':'at or above')+' the limit. It starts at zero for each log.',
      count('Readings included by this loop?',h+(r?0:n),'readings','Check whether equality qualifies.'),
      count('Total iterations on this log?',h+n+3,'iterations','The loop visits every reading even if the test rejects it.'),emptyQ(i));
  });

 const aliasQ=i=>Q(i,'What distinguishes the reference binding?', 'Both names designate the same integer.','The reference owns a copy.','The original name loses its value.','An ordinary int reference aliases the existing object.');
 function bindings(n,k,shared,p){
   let g=repeat(2,j=>{
     const y=119+j*114,target=shared?176:y;
     return label(406,y+8,j?'r':'x',j?A:T)+seg([428,y],[490,target],j?A:T,4)+disk([428+62*p,y+(target-y)*p],5,W,K);
   });
   return g+field(shared?'Shared':'x',n,552,shared?176:119,120)+(shared?'':field('r',k,552,233,120,A));
 }
 lesson(31,'Two names on one value','Distinguish an independent copy from an alias when a later assignment updates an integer.',
  'One reading receives a second name.|Two arrows meet at one box.|An assignment changes the displayed value.|Would a copy behave the same way?',
  make('What does int& r = x bind?', 'A reference to x','An independent integer copy','An array of two values','r refers to x throughout this binding.'),
  make('What does r = 8 do when r is a reference to x?', 'Writes 8 to x','Reseats r to a different object','Creates a third name','The assignment writes through the reference.'),
  [ctrl('Binding','Copy','Reference'),ctrl('Write','4','6','8')],[[0,0],[1,0],[1,2],[0,2]],
  'int r = x creates a separate integer. int& r = x introduces another name for the live x. The labeled boxes represent objects rather than machine addresses.',
  'Compare the two bindings before changing the later write. Follow both arrows to check which values are observable.',
  (a,b,p)=>{
    const k=4+2*b,x=a?k:2;
    return instrument(a?'One object':'Separate copies',['int x = 2;','int'+(a?'&':'')+' r = x;','r = '+k+';'],2,bindings(x,k,!!a,p),'x = '+x+'    ·    r = '+k,
      [['Mode',a?'Alias':'Copy'],['x',x],['r',k],['Objects',a?1:2]]);
  },
  [value('int x = 2, then int& r = x. What is x after r = 9?',9,'Both names designate the same integer.'),aliasQ(1)],
  (i,r)=>{
    const n=i+7,k=2+i%4;
    return work('Start int x = '+n+'. Bind int& r = x, then make int y = r. Apply r += '+k+'.'+(r?' Then apply y += 1.':''),
      value('Final x?',n+k,'The write through r reaches x.'),value('Final y?',n+Number(r),'y is a separate int after its initialization.'),aliasQ(i));
  });

 const constQ=i=>Q(i,'What restriction does const int& provide here?', 'Reading is permitted but this reference cannot write.','The original integer can never be changed.','A fresh owned copy is created.','A const access path restricts writes through that path. A non-const owner can still change its own integer.');
 lesson(32,'A read-only window','Distinguish a const reference to a mutable owner from a const snapshot.',
  'The display reads through a window.|A separate value records a snapshot.|Now the owner receives another reading.|Which display follows the owner?',
  make('Can a const int& be used to assign a new value to its target?', 'No','Yes','Only at even values','The const-qualified reference permits observation without writing through that name.'),
  make('Can another non-const name update this mutable owner?', 'Yes','No','Only by making the reference a copy','The owner remains an ordinary mutable int.'),
  [ctrl('Reading','Const reference','Const copy'),ctrl('Owner writes','5','8','11')],[[0,0],[1,0],[1,2],[0,2]],
  'Both r declarations prohibit assignment through r. Only the reference continues to observe the mutable x. All observations occur while x is alive.',
  'Compare the snapshot with the reference at the same final x. Then change x and check whether the snapshot changed.',
  (a,b,p)=>{
    const k=5+3*b,v=a?3:k;
    return instrument(a?'Read-only snapshot':'Read-only reference',['int x = 3;','const int'+(a?'':'&')+' r = x;','x = '+k+';','int seen = r;'],3,bindings(k,v,!a,p),'Read through r   '+v,
      [['Owner x',k],['Observed',v],['Write via r','No']]);
  },
  [value('A const reference observes an int x. After x changes from 2 to 7, what is read through that reference?',7,'The reference observes the live object.'),constQ(1)],
  (i,r)=>{
    const n=2*i+3,h=i%3+2;
    return work('A mutable int x starts at '+n+'. Bind const int& live = x and const int saved = x. The owner adds '+h+' to x.'+(r?' Then the owner doubles x.':''),
      value('Reading through live?',(n+h)*(r?2:1),'The reference follows the current owner.'),value('Reading through saved?',n,'The const copy keeps its earlier value.'),constQ(i));
  });

 // Lifetimes are half-open intervals on an ordered event track.
 function timeline(entries,at,max,p){
   const pos=t=>407+t*193/max;
   let g=entries.map(([name,s,e],j)=>{
     const y=90+64*j,active=s<=at&&at<e,c=active?T:B;
     return label(500,y,name+(active?'   ·   live':'   ·   inactive'),c,21)+
       seg([407,y+18],[600,y+18],D,4)+rect(pos(s),y+11,pos(e)-pos(s),14,5,active?'#227464':K,c,2)+
       disk([pos(s),y+18],6,c,K)+disk([pos(e),y+18],6,K,c);
   }).join('');
   const target=pos(at),x=pos(Math.max(0,at-1))+p*(target-pos(Math.max(0,at-1)));
   g+=repeat(max+1,j=>label(pos(j),283,j,j===at?A:B,21))+marker(x,255,A);
   return g;
 }
 const lifeQ=i=>Q(i,'When does this ordinary automatic local finish its lifetime?', 'At exit from its enclosing block','When another name refers to it','At a fixed time after the program ends','The scope exit ends the automatic local object’s lifetime in these examples.');
 const atQ=(i,live)=>Q(i,'Is the inner local alive at the indicated tick?',live?'Yes':'No',live?'No':'Yes','It depends on the speed of the computer.','The start tick is included and the exit tick is excluded.','Compare the tick with both boundaries.');
 lesson(33,'The inner block closes','Scrub a timeline of nested automatic locals and distinguish name hiding from destruction.',
  'An outer reading enters the timeline.|The inner block adds another name.|Watch the inner block close.|Is the outer object still there?',
  make('Can two different block-local variables have the same name?', 'Yes, an inner declaration can hide the outer name.','No, all names must be globally unique.','Only when both are references.','Nested blocks can introduce a new local that shadows an outer name.'),
  make('Does shadowing end the hidden object’s lifetime?', 'No, the outer object remains alive.','Yes, the two objects merge.','Yes, the outer object is rebuilt afterward.','Visibility and lifetime are different concepts.'),
  [ctrl('Inner name','y','x'),step('Tick','1','2','3','4')],[[0,0],[1,1],[1,2],[1,3]],
  'Each tick records the state after the indicated event. At tick 1 the outer x exists, at 2 the nested local exists, at 3 the nested block has ended and at 4 the outer block has ended. Filled ends open the interval and hollow ends close it. The readout reports the visible x when one exists.',
  'Compare distinct names with a hidden outer x. Step out of the inner block and find the first tick with no live local.',
  (a,b,p)=>{
    const t=b+1,x=t===4?'Out':t===2&&a?9:4;
    return instrument('Nested blocks   ·   tick '+t,['{ int x = 4;','  { int '+(a?'x':'y')+' = 9;','  }','}'],b,timeline([['Outer x',1,4],[a?'Inner x':'Inner y',2,3]],t,4,p),'Visible x   '+x,
      [['Tick',t],['Inner name',a?'x':'y'],['Visible x',x],['Live integers',t===4?0:t===2?2:1]]);
  },
  [count('The inner object is live from tick 2 until block exit at tick 5. How many integer ticks include it?',3,'ticks','Ticks 2, 3 and 4 are included.'),lifeQ(1)],
  (i,r)=>{
    const n=i+4,h=i%8+2,t=(r?n:n+h)-(i%2);
    return work('An inner local begins at tick '+n+' and the nested block exits at tick '+(n+h)+'. Read the state at tick '+t+' after any event. The outer object remains alive.',
      atQ(i,t>=n&&t<n+h),count('Number of integer ticks containing the inner local?',h,'ticks','Include its start and exclude the exit.'),lifeQ(i));
  });

 const viewQ=i=>Q(i,'Does the span extend the owner’s storage lifetime?', 'No, the span is a non-owning view.','Yes, every span copies its input.','Yes, a span is a shared owner.','A span provides access to a sequence owned elsewhere. The owner must outlive all use of its storage.');
 lesson(34,'The borrowed trace','Relate a span parameter to the caller’s live array and mark the interval during which both exist.',
  'A caller owns a small array.|A function receives a read-only view.|The function returns a copied value.|Who keeps the original storage?',
  make('What does a span represent?', 'A non-owning view of a contiguous sequence','A deep copy of every element','A second automatic owner','The view refers to storage supplied by an owner.'),
  make('Which result can outlive this local array independently?', 'A returned int copied from an element','A promise that the view owns the array','The local array name itself','An independent integer result does not depend on the old element after copying.'),
  [ctrl('Record','A','B'),step('Tick','1','2','3','4','5')],[[0,0],[0,1],[0,2],[1,3]],
  'View means std::span<const int>. The first three lines define a function. In the caller, data starts at tick 1 and the parameter v at tick 2. At tick 3 the call has returned and the copy out starts. The inner block closes at 4 and the caller ends at 5. Data stays unchanged. No expired view is read.',
  'Locate the tick where owner and parameter coexist. Step past the return, then past the end of the caller’s inner block. Compare a second record.',
  (a,b,p)=>{
    const t=b+1,n=a?8:3,result=t===3?n:'Out';
    return instrument('Call trace   ·   tick '+t,['int first(View v) {','  return v.front();','}','int data[]{'+n+', 5};','{ int out = first(data);','}'],[3,1,4,5,-1][b],
      timeline([['data',1,5],['v',2,3],['Copy',3,4]],t,5,p),t===3?'Copied value '+n:'Owner '+(t<5?'live':'finished'),
      [['Record',a?'B':'A'],['Tick',t],['Array alive',bool(t<5)],['Parameter alive',bool(t===2)],['Copy out',result]]);
  },
  [count('An array lives from tick 1 to exit at 8. The call has a span from 3 to return at 5. How many ticks contain both?',2,'ticks','The common ticks are 3 and 4.'),viewQ(1)],
  (i,r)=>{
    const s=i+5,h=i%4+2;
    return work('An array exists from tick 1 up to exit at '+(s+h+5)+'. A function takes a span of that array at tick '+s+' and returns at tick '+(s+h)+'. All intervals include the start and exclude the end.'+(r?' A second call takes a span for three additional, disjoint ticks before array exit.':''),
      count('Total ticks with a live span parameter?',h+(r?3:0),'ticks','Sum the lengths of the call intervals.'),
      count('Total ticks with the array but no parameter?',s+4-(r?3:0),'ticks','Subtract parameter time from the owner’s lifetime.'),viewQ(i));
  });

 const identityQ=i=>Q(i,'Which state changes when a.add(v) runs here?', 'Only a’s own total','Every Counter in the program','Only the argument v','The non-static member belongs to one instance. The member function updates the object used for the call.');
 lesson(41,'The counter belongs to one object','Trace state held inside two separate class instances and identify the receiver of a member call.',
  'Two counters begin with separate totals.|A reading enters the first counter.|The next call changes its receiver.|Which total belongs to each object?',
  make('What does a.total name?', 'The total member of a','A global shared by all objects','The number of class definitions','A non-static field is part of a specific object.'),
  make('What initializes each total here?', 'The member initializer = 0','The name of the class','The previous counter’s last reading','Each instance initializes its own field.'),
  [ctrl('Second call','a','b'),ctrl('Amount','2','4','6')],[[0,0],[0,1],[1,1],[1,2]],
  'Counter is a class declared with struct, whose members are public by default. add changes the total member in its receiver. The last line is the caller. No shared static data is present.',
  'Call add twice on a. Keep the same readings but send the second call to b. Check the two member values.',
  (a,b,p)=>{
    const k=b*2+2,x=a?3:3+k,y=a?k:0;
    return instrument('Two Counter instances',['struct Counter {','  int total = 0;','  void add(int v) {','    total += v;','  }} a, b;','a.add(3); '+(a?'b':'a')+'.add('+k+');'],5,pair('a.total',x,'b.total',y,p),'Combined   '+(x+y),
      [['Second receiver',a?'b':'a'],['a.total',x],['b.total',y]]);
  },
  [value('Two counters start at zero. Only a.add(4) runs. What is b.total?',0,'There is no call on b.'),identityQ(1)],
  (i,r)=>{
    const n=i+5,k=i%4+1;
    return work('Two Counter instances start at zero. Each add increases only the receiver. Execute a.add('+n+'); b.add('+k+');'+(r?' a.add(b.total);':''),
      value('Final a.total?',n+(r?k:0),'Include only the calls whose receiver is a.'),value('Final b.total?',k,'Reading a member does not update it.'),identityQ(i));
  });

 const leaseNote='A fictional helper Lease acquires one slot when constructed and releases it once in its destructor. It cannot be copied. All acquisitions here succeed. RAII ties resource release to the end of the owner’s lifetime. ';
 const cleanupQ=i=>Q(i,'In which order do these two local owners release their slots on the same block exit?', 'Second constructed, then first','First constructed, then second','Neither until an explicit cleanup call','Automatic local objects are destroyed in reverse order of completed construction.');
 lesson(42,'The closing ledger','Trace automatic destruction and count resource releases in reverse construction order.',
  'Each object claims one display slot.|A second object joins the ledger.|Both leave through the same exit.|Which slot is released first?',
  make('What invokes automatic release in this helper?', 'Its destructor at scope exit','The next addition operation','Every read of its name','The helper records a release in its destructor.'),
  make('Does a normal return skip destruction of fully constructed automatic locals?', 'No','Yes','Only for two locals','An ordinary return exits the scope and invokes their destructors.'),
  [ctrl('Construction','a then b','b then a'),step('Tick','1','2','3')],[[0,0],[0,1],[0,2],[1,2]],
  leaseNote+'At tick 1 only the first Lease is constructed. At 2 both are live. Tick 3 records the completed block exit. The ledger lists the separate destructions at that boundary.',
  'Read the two live slots, step across the closing brace, then swap declaration order and check which release comes first.',
  (a,b,p)=>{
    const first=a?'b':'a',second=a?'a':'b',t=b+1;
    return instrument('Scope ledger   ·   tick '+t,['{ Lease '+first+';','  Lease '+second+';','}'],b,timeline([[first,1,3],[second,2,3]],t,3,p),
      b===2?'Release '+second+' then '+first:'Live slots   '+t,[['Order',first+' then '+second],['Tick',t],['Held',b===2?0:t],['Released',b===2?2:0],['Release order',b===2?second+' then '+first:'Pending']]);
  },
  [cleanupQ(1)],
  (i,r)=>{
    const n=i+3;
    return work('Each scope constructs Lease a and then Lease b. Each destructor records one release. The block runs '+n+' times.'+(r?' A separate enclosing scope also has one Lease and exits last.':''),
      count('Total releases after all scopes exit?',n*2+Number(r),'releases','Count all completed constructions including any separate outer owner.'),cleanupQ(i));
  });

 const moveQ=i=>Q(i,'After moving into a new unique_ptr, who owns the same object?', 'The destination only','Both source and destination','Neither until a second allocation','Move construction transfers the unique ownership. The source unique_ptr is empty afterward.');
 lesson(43,'A baton of ownership','Trace a unique_ptr through move construction and reset while counting the same managed object once.',
  'One owner holds the glowing token.|The next line transfers ownership.|The original handle still has a name.|Where does the token finish?',
  make('How many unique owners can control this one object at a time?', 'One','Two','Any number','A unique_ptr represents exclusive ownership in this model.'),
  make('Does move construction duplicate the managed integer?', 'No, ownership transfers.','Yes, it allocates a second integer.','Yes, it copies both handles.','The existing managed object changes owner.'),
  [ctrl('Payload','4','9'),step('After','Create','Move','Reset')],[[0,0],[0,1],[1,1],[1,2]],
  'The example uses std::make_unique and std::move. The move expression enables the destination’s move constructor. After transfer a is an empty unique_ptr. Resetting b ends the integer’s lifetime. No empty handle is dereferenced.',
  'Compare owner names on either side of the move. Step to reset and distinguish the two handle objects from their former payload.',
  (a,b,p)=>{
    const n=a?9:4,owner=['a','b','None'][b];
    const g=repeat(2,j=>rect(390+j*126,103,95,106,12,j===b?'#4d3428':K,j===b?A:D)+label(437+j*126,246,j?'b':'a',B,24))+
      (b<2?disk([437+(b?126*p:0),157],28,'#186272',T,3)+label(437+(b?126*p:0),166,n,W,24):label(500,85,'Released',P,22));
    return instrument('Managed integer   '+n,['auto a =','  std::make_unique<int>','  ('+n+');','auto b = std::move(a);','b.reset();'],[2,3,4][b],g,'Current owner   '+owner,
      [['Initial value',n],['Stage',['Created','Moved','Reset'][b]],['Owner',owner],['Live payloads',b<2?1:0],['Releases',b===2?1:0]]);
  },
  [moveQ(1)],
  (i,r)=>{
    const n=3*i+5,h=2+i%3;
    return work('There are '+n+' distinct live integers with separate unique_ptr owners. Each owner is moved into a fresh destination once.'+(r?' Then '+h+' destinations are reset.':' No destination is reset.'),
      count('Live managed integers at this point?',n-(r?h:0),'integers','A move transfers an existing resource. A reset here destroys one.'),moveQ(i));
  });

 const returnQ=i=>Q(i,'Why does an ordinary early return still release a constructed Lease?', 'The return exits its scope and invokes the destructor.','The resource was never acquired.','Return duplicates the owner.','The same automatic storage rule applies on normal and early returns.');
 lesson(44,'The early exit','Compare complete and early returns. Account for every initialized local owner and exclude objects never constructed.',
  'A function acquires its first slot.|One route leaves at the guard.|Another reaches a second acquisition.|Compare both release histories at return.',
  make('When stop is true, is b constructed?', 'No, control returns before its declaration.','Yes, all declarations run at entry.','Yes, return initializes b.','Only executed declarations construct these owners.'),
  make('How many releases should match each successful acquisition here?', 'Exactly one','Two if the call returns early','None on an ordinary return','This is the contract of the Lease helper.'),
  [ctrl('Path','Complete','Early'),ctrl('Moment','Before return','After return')],[[0,0],[1,0],[0,1],[1,1]],
  leaseNote+'The complete path reaches both declarations. On the early path control returns before b is declared. Each diagram numbers only the events on its own path.',
  'Identify the owners live just before each return. Compare both completed ledgers and verify that no slot remains held.',
  (a,b,p)=>{
    const n=a?1:2,t=n+b,entries=a?[['a',1,2]]:[['a',1,3],['b',2,3]];
    return instrument((a?'Early':'Complete')+'   ·   '+(b?'returned':'return pending'),['int run(bool stop) {','  Lease a;','  if (stop) return 0;','  Lease b;','  return 1;','}'],a?2:4,timeline(entries,t,n+1,p),
      'Held '+(b?0:n)+'    ·    released '+(b?n:0),[['stop',a?'true':'false'],['Moment',b?'Returned':'Before'],['Acquired',n],['Held',b?0:n],['Released',b?n:0],['Order',b?(a?'a':'b then a'):'Pending']]);
  },
  [count('An early path creates only a, then returns normally. How many releases occur?',1,'releases','b was never constructed.'),returnQ(1)],
  (i,r)=>{
    const n=i+5,h=2+i%4;
    return work('A completed call constructs two automatic Lease owners and an early call constructs one. There are '+n+' complete calls and '+h+' early calls.'+(r?' One additional complete call is paused after both constructions but before return.':''),
      count('Releases already recorded?',2*n+h,'releases','Only calls that returned have recorded their releases.'),
      ...(r?[count('Slots currently held?',2,'slots','Both owners of the paused call are still live.')]:[]),returnQ(i));
  });

 const endQ=i=>Q(i,'What does end() denote?', 'The position just past the final element','The final element itself','The first element in every range','The half-open range includes begin() and excludes end(). Never read an element at end().');
 lesson(51,'The position past the end','Trace vector iterator positions and identify a stopping position without treating it as an element.',
  'A marker starts at the first item.|The next position holds another reading.|A hollow box follows the last reading.|What should the loop do there?',
  make('How many elements does an empty iterator range contain?', 'Zero','One','Two','The beginning equals the end in an empty range.'),
  make('Which comparison identifies the stopping position here?', 'it == v.end()','it == v.begin() on every vector','v.size() == 1','The end iterator denotes the excluded position.'),
  [ctrl('Vector','Pair','Triple'),step('Iterator','Start','Second','End')],[[1,0],[1,1],[1,2],[0,2]],
  aside+'A vector supports random access. Advancing from begin by exactly its size gives the excluded end position. The hollow symbol represents this boundary. At that point no value is read.',
  'Move to the second item, then the excluded end. Switch to a shorter vector and locate its new stopping position.',
  (a,b,p)=>{
    const xs=a?[4,1,7]:[4,1],k=b===2?xs.length:b;
    return instrument('Iterator offset '+k,['V v{'+xs.join(', ')+'};','auto it = v.begin() + '+k+';','bool done =','  it == v.end();'],2,items([...xs,'○'],p,k,'Past end = ○'),b===2?'At end   ·   stop':'Available   '+xs[k],
      [['Elements',xs.length],['Offset',k],['At end',bool(b===2)],['Available',b===2?'No element':xs[k]]]);
  },
  [endQ(1)],
  (i,r)=>{
    const n=i+7,h=2+i%4;
    return work('A vector contains '+(n+h)+' integers. Its iterator has advanced '+h+' positions from begin().'+(r?' The selected subrange stops two positions before end().':' The selected range stops at end().'),
      count('Elements in the remaining half-open range?',n-(r?2:0),'elements','Subtract the start offset from the selected end offset.'),endQ(i));
  });

 const templateQ=i=>Q(i,'How is T chosen for this single-argument template call?', 'From the argument type','By inspecting the returned magnitude','By the variable name','Template argument deduction here determines T from the one argument supplied.');
 lesson(52,'One definition, two types','Infer the template parameter from a call and trace what the selected addition operation produces.',
  'One template leaves a type open.|The first call supplies an integer.|The next supplies a fractional value.|What does the compiler select here?',
  make('Which type does the literal 3.5 supply?', 'double','int','bool','An unsuffixed decimal floating literal has type double.'),
  make('Does writing a function template force all calls to return int?', 'No, its return type can depend on T.','Yes, T means integer.','Yes, templates erase every type.','This template returns the same type as its parameter.'),
  [ctrl('Whole part','2','4','6'),ctrl('Argument','Integer','Half added')],seq,
  'The first three lines define a template. The caller passes one small integer or one double ending in .5. The expression x + x uses that type in these examples. Even a whole-number result may have type double.',
  'Call the template with an integer and with a decimal argument. Check the result type as well as its value.',
  (a,b,p)=>{
    const n=a*2+2+b*.5,t=b?'double':'int';
    return instrument('Template substitution',['template<class T>','T twice(T x) {','  return x + x; }','auto y = twice('+n+');'],3,pair('T',t,'y',n+n,p),'Return type   '+t,
      [['Input',n],['T',t],['Result',n+n],['Return type',t]]);
  },
  [value('twice(T x) returns x + x. What is twice(6)?',12,'The integer is added to itself.'),templateQ(1)],
  (i,r)=>{
    const n=i+6+(r?0.5:0);
    return work('template<class T> T twice(T x) returns x + x. The call is twice('+n+').'+(r?' Its result is passed to twice once more.':''),
      value('Final numeric result?',n*(r?4:2),'Each application adds its own argument to itself.'),
      Q(i,'Type returned by the last call?',r?'double':'int',r?'int':'double','bool','The decimal literal here gives double. The small whole-number literal gives int. The return type is T.'),templateQ(i));
  });

 const algorithmQ=i=>Q(i,'Which positions does std::count inspect?', 'Every element from first up to but excluding last','Only the two endpoints','Every element plus the excluded end','The algorithm counts elements equal to the requested value in the half-open range.');
 lesson(53,'A counter from the library','Use std::count on a whole vector and on a selected subrange.',
  'A search value lights matching elements.|The lower bound moves one place.|The same value appears more than once.|Which matches still lie inside?',
  make('Does std::count include repeated matches?', 'Yes, one count per matching element.','No, it records distinct values only.','No, it stops at the first hit.','Every matching position contributes.'),
  make('Does a plain count reorder this vector?', 'No','Yes, it sorts the vector.','Only if there are repeats.','The algorithm observes the selected range.'),
  [ctrl('Target','2','5','7'),ctrl('Begin','First','Second')],[[0,0],[0,1],[1,1],[2,0]],
  aside+'std::count takes a beginning iterator, an excluded end and a target. The first selected index is marked above the strip. The dots under the values show which selected positions match.',
  'Exclude the first position and compare the count for 2. Try a target that does not appear.',
  (a,b,p)=>{
    const k=[2,5,7][a],xs=[2,5,2,5],hits=xs.map((v,j)=>j>=b&&v===k),n=hits.filter(Boolean).length;
    const g=items(xs,p,b)+repeat(4,j=>hits[j]?disk([500+(j-1.5)*58.75,218],5,A,K):'');
    return instrument('Count matches for '+k,['V v{2, 5, 2, 5};','auto it = v.begin() + '+b+';','auto n = std::count(','  it, v.end(), '+k+');'],3,g,'Matched positions   '+n,
      [['Target',k],['First index',b],['Elements examined',4-b],['Matches',n]]);
  },
  [count('How many 2 values occur in the last three positions of [2, 5, 2, 5]?',1,'matches','Only one 2 follows the first position.'),algorithmQ(1)],
  (i,r)=>{
    const n=2*i+5,h=2+i%3;
    return work('A vector contains '+n+' repeated triples [2, 5, 2]. std::count targets 2.'+(r?' The search omits the first '+h+' complete triples.':' The whole vector is included.'),
      count('Matching elements?',(n-(r?h:0))*2,'matches','Each included triple contributes two matches.'),algorithmQ(i));
  });

 const foldQ=i=>Q(i,'What is returned by std::accumulate on an empty range?', 'Its initial value','The number of stored elements','The final value from an unrelated call','With no observations the running value remains at its initializer.');
 lesson(54,'One summary, two collections','Apply the same generic total to an array and a vector and explain the initial value for an empty range.',
  'Two collections hold matching values.|One operation reads either collection.|Now the vector has no readings.|Which value starts the summary?',
  make('Why can the same template work for these two collections?', 'Both expose compatible begin and end iterators.','Their storage can never change.','All containers have the same implementation.','The summary depends on iteration over integers.'),
  make('What does a seed of zero contribute to addition?', 'No offset','An extra one','The first stored element','Zero is the additive identity.'),
  [ctrl('Input','Array','Vector','Empty vector'),ctrl('Initial','0','5')],[[0,0],[1,0],[2,0],[2,1]],
  aside+'A is std::array<int, 3>. The function template reads its argument by const reference. std::accumulate uses the int initializer and sums the selected range. The last two lines are in the caller.',
  'Check that matching elements give the same total for both containers. Switch to an empty vector and change only the initial value.',
  (a,b,p)=>{
    const xs=a===2?[]:[3,1,4],seed=b*5,out=sum(xs)+seed;
    return instrument(['Fixed array','Integer vector','Empty vector'][a],['template<class C>','int add(const C& v) {',' return std::accumulate(','  v.begin(),v.end(),'+seed+'); }',(a?'V':'A')+' v{'+xs.join(', ')+'};','int n = add(v);'],3,items(xs,p,-1,'Seed '+seed),'Returned '+out,
      [['Collection',['Array','Vector','Empty vector'][a]],['Items',values(xs)],['Seed',seed],['Total',out]]);
  },
  [value('An initial total of 5 receives 3, 1 and 4. Final result?',13,'Accumulate includes the initial value.'),foldQ(1)],
  (i,r)=>{
    const n=i+3,h=i%4+1;
    return work('An array and a vector both hold '+n+' copies of the integer '+h+'. Both sums begin with '+(r?7:0)+'.'+(r?' The vector removes one item before summing.':' Neither collection changes.'),
      value('Array total?',n*h+(r?7:0),'Add every contribution to the initial value.'),value('Vector total?',(n-Number(r))*h+(r?7:0),'Check whether an element was removed.'),foldQ(i));
  });

 const moveRule=i=>Q(i,'What does std::move itself do?', 'Provides an expression that permits moving.','Forces a deep copy.','Destroys the source immediately.','The destination’s operation determines how resources transfer. A cast alone does not move the payload.');
 lesson(61,'Where did the readings go','Compare copying a vector with move construction and separate destination guarantees from unspecified source details.',
  'An owner holds three recorded readings.|One version copies the contents.|Another version requests a move.|Which observations does the language guarantee?',
  make('Does std::move alone transfer a vector?', 'No, the selected operation performs the move.','Yes, the cast alone transfers data.','Yes, it destroys every element.','It changes the value category of the expression.'),
  make('What assumption is safe for general moved-from standard-library objects without a stronger guarantee?', 'They remain valid with unspecified state.','They are always empty.','They always retain all values.','Only documented stronger guarantees should be relied on.'),
  [ctrl('Action','Copy','Move'),ctrl('Record','A','B','C')],[[0,0],[0,1],[1,1],[1,2]],
  aside+'Both versions construct b with the original values. The illustration does not inspect a moved-from source. For general standard-library objects, use only guaranteed operations on a valid but otherwise unspecified state unless a stronger rule applies. unique_ptr has a stronger empty-source guarantee.',
  'Compare the destination after a copy and a move. Distinguish a source left uninspected from a source measured as empty.',
  (a,b,p)=>{
    const xs=[[1,3,4],[7,8],[2,3,5,7]][b];
    const g=field('a',a?'Uninspected':xs.join(' '))+field('b',xs.join(' '),500,237,218,A)+
      seg([500,155],[500,202],T,3)+disk([500,155+47*p],6,A,K);
    return instrument(a?'Move construction':'Copy construction',['V a{'+xs.join(', ')+'};',a?'V b = std::move(a);':'V b = a;','auto n = b.size();'],1,g,'Destination size   '+xs.length,
      [['Operation',a?'Move':'Copy'],['Destination',values(xs)],['Length',xs.length],['Source',a?'Uninspected':values(xs)]]);
  },
  [moveRule(1)],
  (i,r)=>{
    const n=i+7,h=2+i%4;
    return work('A vector holds '+n+' integers. A new vector is move-constructed from it.'+(r?' The destination then appends '+h+' values.':' The destination is unchanged after construction.')+' The source is not inspected.',
      count('Number of elements in the destination?',n+(r?h:0),'elements','The destination starts with the original size and then receives any stated additions.'),moveRule(i));
  });

 const layoutQ=i=>Q(i,'Which coordinates are adjacent inside one row?', 'Successive columns of that row','The first column of every row','All entries with the same value','A rectangular built-in array is a sequence of row arrays, each with contiguous elements.');
 lesson(62,'Which value is next','Map a two-dimensional row and column to a logical element offset in a contiguous rectangular array.',
  'Two rows share a rectangular grid.|The display follows one row at a time.|Now change only the selected column.|Which position comes next in storage?',
  make('What is the first valid column index?', '0','1','The number of columns','Column indices begin at zero.'),
  make('Does a built-in int[2][3] store two rows of three elements?', 'Yes','No, it has three rows of two.','No, it stores only pointers.','The outer extent counts rows and the inner extent counts columns.'),
  [ctrl('Row','0','1'),ctrl('Column','0','1','2')],[[0,0],[1,0],[1,1],[1,2]],
  'In a rectangular built-in array the column varies fastest. Offset in elements equals row × width + column, using zero-based coordinates. This is a storage diagram. The code accesses elements only by their valid two-dimensional indices.',
  'Move down one row at a fixed column. Compare with moving right one column in the same row. Trace both selections on the linear strip.',
  (a,b,p)=>{
    const k=3*a+b;
    let g=repeat(6,j=>{
      const x=429+71*(j%3),y=105+60*Math.floor(j/3);
      return rect(x-30,y-24,60,48,8,k===j?'#675124':K,k===j?A:D,2)+label(x,y+9,j+1,k===j?A:W,24)+
       rect(389+j*38,232,32,37,4,k===j?'#675124':K,k===j?A:D)+label(405+j*38,258,j+1,W,21);
    });
    g+=transfer(390,208,212,p);
    return instrument('Rows and linear order',['int a[2][3] = {','  {1, 2, 3},','  {4, 5, 6}','};','int v = a['+a+']['+b+'];'],4,g,'Offset '+k+'   ·   value '+(k+1),[['Row',a],['Column',b],['Offset',k],['Value',k+1]]);
  },
  [count('Three columns per row. What is the zero-based offset of row 1, column 2?',5,'elements','One full row plus two positions.'),layoutQ(1)],
  (i,r)=>{
    const row=i+2,w=5+i%4,c=i%3;
    return work('An int array has '+(row+2)+' rows and '+w+' columns. Select zero-based row '+row+' and column '+c+'.'+(r?' Use a model with four bytes per int.':''),
      count('Offset from the start?',row*w+c,'elements','Count preceding full rows and then preceding columns.'),
      ...(r?[count('Offset in the four-byte model?',4*(row*w+c),'bytes','Multiply the element count by the stated element size.')]:[]),layoutQ(i));
  });

 const benchmarkQ=i=>Q(i,'What makes this timing comparison interpretable?', 'Check outputs and compare matched workloads.','Use only the shortest isolated run.','Change inputs whenever a new version runs.','A timing can describe only the measured work. Compare equivalent results on equivalent inputs.');
 const median=xs=>[...xs].sort((a,b)=>a-b)[1];
 lesson(63,'The unusually slow run','Compare the minimum and median in repeated illustrative timings and identify what a fair comparison requires.',
  'Three runs process one fixed log.|One reading stands apart from its neighbors.|Compare the fastest and middle readings.|Which conclusion needs more evidence?',
  make('Which summary gives the middle of three ordered timings?', 'Median','Minimum','Total','The median selects the central ordered value.'),
  make('Does a fast result matter if it is wrong?', 'No, check equivalent outputs before comparing.','Yes, correctness is measured by speed.','Yes, one time proves every input.','A faster incorrect algorithm does not meet the same requirement.'),
  [ctrl('Record','A','B','C'),ctrl('Summary','Minimum','Median')],seq,
  'V contains three fictional elapsed times in microseconds for the same work. The display sorts a copy of each record to select the statistic. The numbers are illustrative, not measurements of the current device.',
  'Compare minimum and median in each record. Find two records whose rankings change when the statistic changes.',
  (a,b,p)=>{
    const ns=[[12,8,11],[6,14,13],[9,10,9]][a],out=b?median(ns):Math.min(...ns);
    const g=repeat(3,j=>{
       const y=96+j*68,k=ns[j],c=k===out?A:T;
       return rect(388,y,171,30,6,K,D)+rect(390,y+3,k*9*p,24,4,c)+label(590,y+24,k,c,24);
    });
    return instrument('Record '+'ABC'[a]+'   ·   microseconds',['V t{'+ns.join(', ')+'};','auto s = t;','std::sort(s.begin(),','          s.end());','int us = s['+b+'];'],4,g,(b?'Median ':'Minimum ')+out+' µs',[['Runs',values(ns)],['Statistic',b?'Median':'Minimum'],['Time (µs)',out]]);
  },
  [count('Elapsed times 9, 35 and 11 µs. Median?',11,'µs','Sort the three values and keep the middle one.'),benchmarkQ(1)],
  (i,r)=>{
    const n=i+6,h=3+i%3,k=h+(i%2?1:-1);
    return work('For a fixed task the elapsed times in µs are A ['+[n+h,n+19,n].join(', ')+'] and B ['+[n+k,n+1,n+10].join(', ')+'].'+(r?' A and B returned different totals.':' Outputs matched on this task.'),
      count('Median for A?',n+h,'µs','Order the timings.'),count('Median for B?',n+k,'µs','Use the middle B time.'),
      ...(r?[Q(i,'Can the faster median settle the choice?', 'No, the results disagree.','Yes, choose it regardless of output.','Yes, time proves accuracy.','The implementations may be doing different work.')]:[benchmarkQ(i)]));
  });

 // Instrument executed additions in two fixed algorithms rather than using
 // elapsed time or trusting a closed-form expression.
 function measure(n,b){
   const xs=range(n,j=>j+1),expected=[],got=[];
   let costA=0,costB=0,s=0;
   for(let k=0;k<n;k++){
     let t=0;
     for(let j=0;j<=k;j++){t+=xs[j];costA++;}
     expected.push(t);
   }
   for(let j=0;j<n;j++){
     if(b)got.push(s);
     s+=xs[j];costB++;
     if(!b)got.push(s);
   }
   return {expected,got,costA,costB,same:got.every((v,j)=>v===expected[j])};
 }
 lesson(64,'Timing the wrong answer','Measure the executed additions in two prefix algorithms and compare every output before interpreting the cost.',
  'Two versions summarize the same route.|One repeats additions for each prefix.|The other keeps a running sum.|Do all their recorded totals agree?',
  make('Which check should precede a speed claim?', 'Compare every required output on the same input.','Check only the program names.','Assume fewer operations imply correct output.','The required prefix includes the current item.'),
  make('Does counting additions establish elapsed time?', 'No, the count describes one cost only.','Yes, all additions have identical runtime everywhere.','Yes, every operation is an addition.','Timing also includes other operations and depends on the environment.'),
  [ctrl('Length','3','4','5'),ctrl('Candidate','Inclusive','Early write')],[[0,0],[1,0],[1,1],[2,0]],
  'Input V v holds consecutive integers starting at one. V out starts empty. The reference adds from the start through each item independently. The candidate uses a running sum. The instrument counts executed additions to those totals and compares every prefix. Counts exclude indexing and loop control. No device timings are implied.',
  'Check a correct and an early-write version at the same length. Find the first disagreement. Then test the correct version on another length.',
  (a,b,p)=>{
    const n=a+3,r=measure(n,b),order=['  s += x;','  out.push_back(s);'];
    if(b)order.reverse();
    const g=repeat(2,j=>{
      const y=108+113*j,xs=j?r.got:r.expected;
      return label(500,y-15,j?'Candidate':'Reference',B,22)+xs.map((x,k)=>{
        const pos=400+49*k,c=x===r.expected[k]?T:P;
        return rect(pos-20,y,42,41,7,K,c)+label(pos,y+29,x,c,22);
      }).join('');
    })+tick(386,177,224,p);
    return instrument('Prefix check   ·   '+n+' items',['int s = 0;','for (int x : v) {',...order,'}'],2,g,'Additions '+r.costA+' and '+r.costB+'   ·   '+(r.same?'Match':'Mismatch'),
      [['Input',values(range(n,j=>j+1))],['Mode',b?'Early write':'Inclusive'],['Reference',values(r.expected)],['Candidate',values(r.got)],['Reference additions',r.costA],['Candidate additions',r.costB],['Equal',bool(r.same)]]);
  },
  [count('For three prefixes, the reference adds 1, 2 and 3 terms from zero. Total additions?',6,'additions','Sum the number of terms used in each prefix.'),benchmarkQ(1)],
  (i,r)=>{
    const n=i+4;
    return work('A log contains '+n+' positive readings. Reference prefixes each start at zero and add every term through the current one. A candidate adds each reading once, writing '+(r?'before':'after')+' each update. Count only additions to the sums.',
      count('Additions in the reference?',n*(n+1)/2,'additions','Sum the integers from one through n. This is n × (n + 1) / 2.'),
      count('Additions in the candidate?',n,'additions','The running sum adds each input once.'),
      Q(i,'Is the first output equal in both versions?',r?'No, the candidate records zero.':'Yes, both include the first reading.',r?'Yes, both include the first reading.':'No, the candidate records zero.','The input is empty.','A positive first reading distinguishes the two write orders.'),benchmarkQ(i));
  });
})(typeof window==='undefined'?globalThis:window);
