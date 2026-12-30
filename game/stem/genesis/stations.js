// A typed program is never executed by import, replay or scoring. The runtime
// supplies bounded measurements. Touch runs are recomputed from the circuit.
(function(w){
 'use strict';
 const id=m=>m.id==='U06-P01-C01-T02'?'sensor':m.id==='U06-P01-C01-T03'?'snapshot':null;
 const sensor=k=>k==='sensor';
 const initial=kind=>({kind,history:[],draft:'',revision:0,help:0});
 const setting=k=>sensor(k)?{a:4,b:3,pad:false,read:'raw',op:'*'}:{a:7,b:2,save:'after',op:'+'};
 const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 function valid(k,p){
   return p&&int(p.a,sensor(k)?1:2,sensor(k)?9:10)&&int(p.b,1,sensor(k)?6:8)&&
     (sensor(k)?typeof p.pad==='boolean'&&['raw','int','late','swap'].includes(p.read)&&['+','*'].includes(p.op):
       ['before','after','recover'].includes(p.save)&&['+','-','='].includes(p.op));
 }
 function inputs(k,p){
   const a=sensor(k)?String(p.a).padStart(p.pad?2:1,'0'):p.a;
   const probes=sensor(k)?[['07',2],['2',5],['9',1],['3',6]]:[[3,5],[10,1],[5,3],[4,6]];
   return [[a,p.b],...probes.filter(([x,y])=>x!==a||y!==p.b).slice(0,3)];
 }
 function code(k,p){
   if(sensor(k)){
     const expr=p.read==='swap'?'beds '+p.op+' int(raw)':(p.read==='int'?'int(raw)':'raw')+' '+p.op+' beds';
     return 'command = '+(p.read==='late'?'int('+expr+')':expr)+'\nprint(command)';
   }
   const save='saved = shoots'+(p.save==='recover'?' - new':'');
   const update='shoots = '+(p.op==='='?'new':'shoots '+p.op+' new');
   return (p.save==='before'?[save,update]:[update,save]).concat('print(saved, shoots)').join('\n');
 }
 function calculate(k,p,[a,b]){
   if(sensor(k)){
     if(p.op==='+'&&['raw','late'].includes(p.read)){
       const err=Error('The sensor sends text. Python cannot join text and a bed count with +. Choose which value needs converting.');
       err.original='Line 1 · TypeError: can only concatenate str (not "int") to str';throw err;
     }
     if(p.read==='raw')return a.repeat(b);
     if(p.read==='late')return Number(a.repeat(b));
     return p.op==='*'?Number(a)*b:Number(a)+b;
   }
   const live=p.op==='+'?a+b:p.op==='-'?a-b:b;
   return [p.save==='before'?a:p.save==='recover'?live-b:live,live];
 }
 const scalar=n=>int(n,-1e12,1e12);
 const measured=(k,n)=>sensor(k)?scalar(n)||typeof n==='string'&&/^[0-9]{1,48}$/.test(n):Array.isArray(n)&&n.length===2&&n.every(scalar);
 function frame(kind,[a,delta],value=null){
   const before=Number(a),expected=sensor(kind)?before*delta:before+delta;
   const [saved,actual]=value===null||sensor(kind)?[null,value]:value;
   const ok=value===null?null:expected===actual&&(sensor(kind)||saved===before);
   return {kind,before,delta,expected,actual,saved,ok,raw:a};
 }
 function measure(k,p,results){
   if(!valid(k,p))return null;
   const tests=inputs(k,p);
   if(results!==undefined&&(!Array.isArray(results)||results.length!==tests.length||!results.every(v=>measured(k,v))))return null;
   try{return tests.map((pair,i)=>frame(k,pair,results===undefined?calculate(k,p,pair):results[i]))}catch{return null}
 }
 function describe(f){
   return sensor(f.kind)?JSON.stringify(f.raw)+' × '+f.delta+' beds → '+JSON.stringify(f.actual)+' · target '+f.expected+' mL':
     f.before+' + '+f.delta+' new → saved '+f.saved+' · live '+f.actual+' · counted '+f.expected;
 }
 function explain(f){
   const {before:a,delta:b,expected:t,actual:v,saved}=f;
   if(sensor(f.kind)){
     if(typeof v==='string')return 'The pump stopped. '+JSON.stringify(v)+' is text. Multiplying text repeats its characters. The pump needs a whole number of milliliters.';
     if(v<0)return 'The pump stopped. It cannot deliver a negative dose. Check the sign of your command.';
     if(v>t){
       const stop='Pump stopped. The command exceeds the '+t+' mL limit for these beds. ';
       if(v===Number(f.raw.repeat(b))&&b>1)return stop+'The digits repeated before conversion. Convert one reading first.';
       return stop+'Allow '+a+' mL per bed.';
     }
     if(v===a+b)return 'That adds one dose and a bed count. Each of the '+b+' beds needs a full '+a+' mL dose.';
     return 'The meter requested '+v+' mL. The beds together need '+t+' mL. Compare the input type and the number of doses.';
   }
   if(saved===t&&v===a)return 'Both counts are here in reverse order. Print the saved count first and the live count second.';
   if(v===a)return 'The live output is still the starting count. Check that you added the new sprouts to the starting count and printed the result.';
   if(v!==t)return 'Sprig counted '+t+' shoots after '+b+' new sprouts. Your second output is '+v+'. Check which value you added and which name you printed.';
   if(saved===v)return 'Both readings say '+v+'. You recorded the nursery after it grew, so the log has lost the earlier count.';
   return 'The live reading matches. Your record starts at '+saved+' but Sprig counted '+a+' before the new sprouts appeared.';
 }
 function reduce(m,s,e){
   const kind=id(m);
   if(!kind||s.prediction&&!s.station)return s;
   const st=s.station||initial(kind);
   const update=x=>({...s,phase:s.prediction?s.phase:'experiment',prediction:{station:true},station:{...st,...x}});
   if(e.type==='station-draft'&&typeof e.source==='string'&&e.source.length<=2048&&st.draft!==e.source)return update({draft:e.source,revision:st.revision+1});
   if(s.prediction&&s.phase!=='experiment')return s;
   if(e.type==='station-help'&&e.level===st.help+1&&e.level<=3)return update({help:e.level});
   if(e.type!=='station-run'||e.attempt!==st.history.length||![1,2].includes(e.v)||!valid(kind,e.p))return s;
   const manual=e.results!==undefined;
   if(manual&&(!st.draft.trim()||e.revision!==st.revision))return s;
   const frames=measure(kind,e.p,e.results);
   if(!frames)return s;
   const run={p:e.p,source:manual?st.draft:code(kind,e.p),manual,frames,help:st.help};
   const next=update({history:[...st.history,run]});
   if(frames.every(f=>f.ok))next.phase='transfer';
   return next;
 }
 const q=(ask,number,unit,clue,why,diagnosis={})=>({ask,number,unit,clue,why,diagnosis,numericTolerance:0,natural:true});
 function task(m,s){
   const n=s.caseIndex??s.round,review=s.phase==='advanced';
   if(sensor(id(m))){
     const a=2+(3*n+(review?4:1))%7,b=2+(n+(review?1:0))%3,c=1+n%5;
     const raw=JSON.stringify(String(a).padStart(2,'0')),digits=String(a).padStart(2,'0').repeat(b);
     return {card:{title:review?'Exposure scheduler':'Cabin ticket printer',raw,b,c:review?c:0},scene:review?'An observatory receives '+raw+' seconds per exposure. Reserve '+b+' exposures and '+c+(c===1?' second':' seconds')+' for setup. A faulty logger runs int('+raw+' * '+b+').':
       'A ticket printer reads '+raw+' seats per cabin for '+b+' cabins. It builds a label with '+raw+' * '+b+', then converts that label to an integer.',
       questions:[q('Which integer comes from the repeated text?',Number(digits),review?'logger output':'printer output','Repeat every character inside the quotes before conversion.','The repeated label '+JSON.stringify(digits)+' converts to '+Number(digits)+'.',{[a*b]:'That would convert the text before repetition.'}),
       q(review?'How much time should the full session reserve?':'How many seats can the crew sell?',a*b+(review?c:0),review?'seconds':'seats','Convert one reading before scaling it.','Each group contributes '+a+' units.'+(review?' Add setup just once.':''),{[Number(digits)]:'That result comes from repeating characters.'})]};
   }
   const a=22+(n*7+(review?5:0))%19,b=3+n%5,c=2+n%4;
   return {card:{title:review?'Battery monitor':'Rescue boat',start:a,b,c,radio:review},scene:review?'A battery starts at '+a+' Wh. A motor uses '+b+' Wh. The logger runs saved = charge at that point. Sunlight adds '+c+' Wh, then a radio uses 1 Wh.':
     'A rescue boat starts with '+a+' emergency packs. It unloads '+b+' packs, runs saved = packs, then takes on '+c+' new packs.',
     questions:[q('What does saved still hold?',a-b,review?'Wh':'packs','Trace only the changes before the assignment.','The assignment kept the integer '+(a-b)+' even when the live count changed.',{[a]:'The first removal happened before the reading was saved.'}),
      q('What is the final live reading?',a-b+c-Number(review),review?'Wh':'packs','Continue from the snapshot through every later change.','The live value includes subsequent changes. The snapshot stays fixed.',{[a-b]:'That is the snapshot. The system changed again.'})]};
 }
 w.SprigStations=Object.freeze({id,initial,setting,inputs,code,calculate,frame,measure,describe,explain,reduce,task});
})(typeof window==='undefined'?globalThis:window);
