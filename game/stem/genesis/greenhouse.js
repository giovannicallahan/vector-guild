// The journal stores inputs and measurements. Restoration replays arithmetic,
// never learner source. Independent transfer still uses the course grader.
(function(w){
 'use strict';
 const A=typeof module!=='undefined'?require('./allocation.js'):w.GenesisAllocation;
 const opening='U06-P01-C01-T01';
 const sets=[[[12,4]],[[12,6]],[[10,4],[9,6],[17,5]]];
 const fmt=x=>x>0&&x<.0005?'<0.001':String(+x.toFixed(3));
 // Keep compact labels in the scene. Expand a close comparison in Mira's
 // feedback and the log when bed badges would otherwise look identical.
 function labels(run){
   const values=run.deliveries,compact=values.map(fmt);
   if(run.assessment.equal||new Set(compact).size===new Set(values).size)return compact;
   for(let digits=4;digits<=12;digits++){
     const more=values.map(x=>String(+x.toFixed(digits)));
     if(new Set(more).size===new Set(values).size&&more.every((v,i)=>v!=='0'||values[i]===0))return more;
   }
   return values.map(String);
 }
 function shortfall(run){
   if(run.assessment.equal||!run.beds||!run.water)return '';
   const last=run.deliveries.at(-1),gap=run.dose-last;
   if(gap<=0||gap>=.01)return '';
   return 'Bed '+run.beds+' received '+Number((gap*1000).toPrecision(4))+' mL less than bed 1.';
 }
 // One sentence per run of alike beds, from the state each bed is drawn in.
 // Posture and soil only. The liters have their own labels.
 const thirsty=['droops','droop','dry'];
 const posture={ready:thirsty,active:thirsty,wet:['stands upright','stand upright','damp'],partial:['droops','droop','damp'],dry:['wilts','wilt','dry']};
 function plants(states){
   const lines=[];
   for(let i=0,j;i<states.length;i=j){
     const now=posture[states[i]];
     for(j=i+1;posture[states[j]]===now;)j++;
     lines.push(j-i===1?'Bed '+j+' '+now[0]+' in '+now[2]+' soil.':'Beds '+(i+1)+' to '+j+' '+now[1]+' in '+now[2]+' soil.');
   }
   return lines.length?'Plants: '+lines.join(' '):'';
 }
 const initial=()=>({version:1,stage:0,history:[],draft:'',help:0});
 const expr=c=>c.op==='fixed'?String(c.value):c.left+' '+c.op+' '+c.right;
 function build(controller,inputs,doses,help){
   if(!controller||!Array.isArray(doses)||doses.length!==inputs.length)throw Error('Check the controller output.');
   const written=controller.op==='python';
   if(written){
     if(typeof controller.source!=='string'||!controller.source.trim()||controller.source.length>2048)throw Error('Write a controller first.');
   }else if(controller.op==='fixed'){
     if(!Number.isFinite(controller.value)||controller.value<0||controller.value>24)throw Error('Choose a dose up to 24 L.');
   }else if(!['water','beds'].includes(controller.left)||!['water','beds'].includes(controller.right)||controller.left===controller.right)throw Error('Connect both readings.');
   const rule=written?'print · Python 3':expr(controller);
   const assistance=written?(help?'Guided Python':'Handwritten Python'):(help?'Guided construction':'Visual construction');
   return inputs.map(([water,beds],i)=>{
     const dose=written?doses[i]:A.evaluate(controller,water,beds);
     if(dose!==doses[i]||dose>1e12)throw Error('The reading changed. Try again.');
     return A.run({water,beds,dose,rule,assistance});
   });
 }
 // A short execution exercise between the physical trial and transfer. The
 // replay path verifies arithmetic only. It never evaluates saved Python.
 function challenge(proof){
   const {round,runs}=proof;
   if(round>=2)return null;
   const cases=round?[[8,4],[9,3],[20,5]]:[[15,6],[14,4],[12,3]];
   const recent=runs.at(-1),index=runs.filter(r=>r.round===round).length;
   for(let n=0;n<cases.length;n++){
     const [water,beds]=cases[(index+n)%cases.length];
     if(!recent||water!==recent.water&&beds!==recent.beds&&water/beds!==recent.water/recent.beds)
       return {water,beds,round,attempt:runs.length};
   }
 }
 function program(op,name){
   if(!['+','-','*','/'].includes(op)||!['water','beds'].includes(name))return '';
   return 'dose = water '+op+' '+name+'\nprint(dose)';
 }
 function predictions(trial,name){
   const a=trial.water,b=trial[name];
   if(!['water','beds'].includes(name))return [];
   // Vary the positions reproducibly. Zero, the water total, and the
   // product can all be meaningful counterexamples for a chosen input.
   const choices=[a*b,a-b,a/b,a+b],shift=(a+trial.attempt+trial.round)%4;
   return choices.slice(shift).concat(choices.slice(0,shift));
 }
 function verify(proof,e){
   if(!proof||proof.round>=2||proof.runs.length>=512)return;
   const trial=challenge(proof);
   if(!trial||Object.keys(trial).some(k=>e[k]!==trial[k]))return;
   const {water,beds,round}=trial,{op,name,guess,printed,engine}=e;
   if(!program(op,name)||!predictions(trial,name).includes(guess)||
      typeof engine!=='string'||!/^3\.\d{1,2}\.\d{1,3}$/.test(engine))return;
   if(round&&(name!=='beds'||op!=='/'))return; // Rerun the same assignment.
   const expected=A.evaluate({left:'water',op,right:name},water,beds);
   if(printed!==expected)return;
   const equal=name==='beds'&&op==='/'&&printed*beds===water;
   const correct=equal&&guess===printed;
   const entry={...trial,op,name,guess,printed,engine,equal,correct,at:e.at};
   return {round:round+Number(correct),runs:proof.runs.concat(entry)};
 }
 function reduce(s,e){
   if(s.prediction&&!s.genesis)return s; // Never reinterpret a legacy trace.
   const g=s.genesis||initial();
   const save=delta=>({...s,phase:s.phase==='film'?'experiment':s.phase,prediction:{greenhouse:true},
     applied:true,genesis:{...g,...delta}});
   if(e.type==='py-help'&&[1,2,3].includes(e.level)&&e.level>g.help)return save({help:e.level});
   if(e.type==='py-draft'&&typeof e.source==='string'&&e.source.length<=2048&&e.source!==g.draft)return save({draft:e.source});
   if(e.type==='py-proof'){
     if(s.phase!=='experiment'||g.stage!==sets.length||e.version!==1)return s;
     const proof=verify(g.proof,e);
     if(!proof)return s;
     const next=save({proof});
     if(proof.round===2)next.phase='transfer';
     return next;
   }
   // Versions 1 and 2 must reproduce the original events of existing saves.
   const modern=e.version===3,all=(modern||e.version===2)&&e.all===true;
   if(g.version===3&&!modern)return s;
   if(modern&&typeof e.all!=='boolean')return s;
   if(e.type!=='allocation'||(!modern&&!all&&e.version!==1)||g.stage>=sets.length||e.stage!==g.stage||e.attempt!==g.history.length||g.history.length>=512)return s;
   try{
     const runs=build(e.controller,all?sets.flat():sets[g.stage],e.doses,g.help);
     const success=runs.every(r=>r.success);
     const stage=all&&success?sets.length:g.stage+Number(success);
     const entry={stage:g.stage,runs,controller:e.controller,at:e.at,debugged:success&&g.history.at(-1)?.stage===g.stage};
     const next=save({stage,history:[...g.history,entry],...(modern?{version:3}:{})});
     if(stage===sets.length){
       if(modern)next.genesis.proof={round:0,runs:[]};
       else next.phase='transfer';
     }
     return next;
   }catch{return s}
 }
 function summary(g){
   return g.history.flatMap(h=>h.runs.map(r=>r.water+' L / '+r.beds+' beds · '+r.rule+
     ' → ['+labels(r).join(', ')+'] L · '+fmt(r.remaining)+' L left · '+r.assistance+
     (h.debugged?' · repaired':'')+(r.success?' · equal and empty':' · revise'))).concat((g.proof?.runs||[]).map(r=>
       'Python '+r.engine+' · '+r.water+' L / '+r.beds+' beds · dose = water '+r.op+' '+r.name+
       ' · predicted '+r.guess+' · printed '+r.printed+(r.correct?' · matched and shared':' · revise')));
 }
 // A transfer is a small Python program and a numeric prediction. Trials
 // use the same offline interpreter as the lab. Saved evidence contains only
 // bounded arithmetic tokens and measurements. Import never runs Python.
 const chapter='U06-P01-C01-CAP';
 const applies=(m,s)=>(m.id===opening||m.id===chapter)&&['transfer','advanced'].includes(s.phase);
 const shares=[
   ['A sailmaker cuts a roll into equal flags.','roll','flags','m'],
   ['A rover uses the same fuel on each leg.','fuel','legs','L'],
   ['A kitchen splits a batch into equal jars.','batch','jars','kg'],
   ['A lab printer uses the same ink on each page.','ink','pages','mL'],
   ['A pump splits its flow into equal streams.','flow','streams','L/s'],
   ['A rescue team packs the same mass on every sled.','mass','sleds','kg'],
   ['A camera divides a film into equal clips.','film','clips','s'],
   ['An observatory spends the same time on each scan.','time','scans','min']
 ];
 const schedules=[
   ['A telescope run','clock','setup','targets'],
   ['A radio relay','timer','bonus','calls'],
   ['A microscope session','window','focus','slides'],
   ['A launch rehearsal','display','extra','burns'],
   ['A photo lab','dial','warmup','prints'],
   ['A mapping flight','screen','credit','passes'],
   ['A night survey','meter','travel','sites'],
   ['A music rehearsal','label','gift','songs']
 ];
 function task(m,s){
   const audit=m.id===chapter,review=s.phase==='advanced';
   const n=s.round+(review?5:0),index=n%8,scale=1+(Math.floor(n/4)%50);
   const [intro,total,mid,end]=(audit?schedules:shares)[index];
   const groups=audit?end:mid,unit=audit?'min':end;
   const count=[2,4,8,5][n%4],add=!!(index%2),extra=(review?4:1)+n%3;
   // Keep every visible prediction expressible on the decimal pad. On the
   // changed readings, vary each input alone as well as changing them all.
   const amount=audit?count*(scale+2+n%4)+(count%2?1:count/2)+(add?-extra:extra):
     add?scale+(review?1.25:1.5):count*(scale+(review?3.25:3.5));
   function test(a,b,c){
     const raw=String(a).padStart(2,'0');
     const inputs=audit?{[total]:raw,[mid]:c,[groups]:b}:{[total]:a,[groups]:b};
     const value=audit?(a+(add?c:-c))/b:add?a*b:a/b;
     return {inputs,expected:audit?[a,value]:[value]};
   }
   const tests=[test(amount,count,extra),test(amount+3,count,extra),test(amount,count+1,extra),
     test(13+n%11,7,2),test(29+n%13,11,4)];
   if(audit)tests.push(test(amount,count,extra+1));
   const scene=audit?intro+' starts with a time budget in minutes. Convert the text from '+total+' to an integer named saved. '+
     (add?'Add '+mid+' minutes once.':'Set aside '+mid+' minutes once.')+' Divide the time equally across all '+groups+'. Set share to minutes per '+(groups==='passes'?'pass':groups.slice(0,-1))+'.':
     intro+' '+(add?total+' is measured in '+unit+' per '+groups.slice(0,-1)+'. Set share to the total for all '+groups+'.':
     'Use the full '+total+'. Set share to the amount in '+unit+' per '+groups.slice(0,-1)+'.');
   const expected=tests[0].expected.at(-1);
   const clue=audit?'Convert the quoted digits with int. Save that count before making the one-time change. Parentheses tell Python which part to calculate first.':
     add?'Each group uses the same amount. Which operation repeats a quantity for every group?':'One share times the group count should give the whole supply. Python keeps fractions with / and drops them with //.';
   const why=audit?'The log kept '+amount+' minutes. After the one-time change, '+(amount+(add?extra:-extra))+' minutes split into '+count+' slots of '+expected+' minutes.':
     add?count+' equal portions of '+amount+' '+unit+' make '+expected+' '+unit+' in all.':count+' portions of '+expected+' '+unit+' use exactly '+amount+' '+unit+'.';
   const receipt='Your Python passed all '+tests.length+' tests. '+why;
   return {scene,questions:[{ask:'What value will share hold?',number:expected,unit,clue,why:receipt,numericTolerance:0}],
     program:{audit,tests,total,mid,groups,add,stamp:m.id+'/'+s.phase+'/'+s.round,
       print:audit?'print(saved, share)':'print(share)'}};
 }
 // The editor and touch builder share a compact vocabulary. Capture just
 // the expression tokens on the right of each required assignment.
 function compile(program,source){
   if(typeof source!=='string'||!source.trim())throw Error('Build your rule first. Tap a name or switch to the keyboard.');
   if(source.length>320)throw Error('Keep the program to 320 characters.');
   const lines=source.trim().split(/\r?\n/).filter(x=>x.trim());
   if(lines.at(-1).replace(/\s+/g,'')===program.print.replace(/\s+/g,''))lines.pop();
   const names=program.audit?['saved','share']:['share'];
   if(lines.length!==names.length)throw Error(program.audit?'Write two assignments. Save the starting minutes on line one and set share on line two.':'Write one assignment to share. The print line is supplied.');
   const steps=names.map((name,i)=>{
     const parts=lines[i].split('=').map(x=>x.trim());
     if(parts[0]!==name||parts.length!==2||!parts[1])throw Error('Line '+(i+1)+' needs '+name+' = followed by an expression.');
     const tokens=parts[1].match(/[a-z]+|\d+(?:\.\d+)?|\/\/|[^\s]/g);
     if(!tokens||tokens.length>40)throw Error('Use a shorter expression on line '+(i+1)+'.');
     return tokens;
   });
   calculate(program,steps,program.tests[0].inputs);
   return steps;
 }
 // A bounded arithmetic check of the measurement log. This is independent
 // of the worker and does not evaluate source, call user code or use eval.
 function calculate(program,steps,inputs){
   if(!Array.isArray(steps)||steps.length!==(program.audit?2:1))throw Error('Check the number of assignments.');
   const env={...inputs};
   return steps.map((tokens,line)=>{
     if(!Array.isArray(tokens)||!tokens.length||tokens.length>40||tokens.some(x=>typeof x!=='string'||x.length>16))
       throw Error('Use numbers, names and arithmetic in each expression.');
     let pos=0;
     function term(){
       const name=tokens[pos++];
       if(name==='('){
         const value=sum();
         if(tokens[pos++]!==')')throw Error('Close the parentheses around your calculation.');
         return value;
       }
       if(name==='int'&&tokens[pos++]==='('){
         const key=tokens[pos++];
         if(!Object.hasOwn(env,key)||tokens[pos++]!==')')throw Error('Put one input name inside int( ).');
         return Math.trunc(Number(env[key]));
       }
       if(Object.hasOwn(env,name)){
         if(typeof env[name]!=='number')throw Error(name+' is text. Convert the digits to a whole number before doing arithmetic.');
         return env[name];
       }
       if(/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(name)&&Number(name)<=1e6)return Number(name);
       if(name&&/^[a-z]+$/.test(name))throw Error('Line '+(line+1)+' uses '+name+' before it is defined. Check this case’s input names.');
       throw Error('Use an input name or number on each side of an operator.');
     }
     const limit=x=>{
       if(!Number.isFinite(x)||Math.abs(x)>1e12)throw Error('Keep your result between −10¹² and 10¹².');
       return x;
     };
     function product(){
       let x=term();
       while(['*','/','//'].includes(tokens[pos])){
         const op=tokens[pos++],y=term();
         if(op!=='*'&&y===0)throw Error('Division by zero. Check the value on the right.');
         x=limit(op==='*'?x*y:op==='/'?x/y:Math.floor(x/y));
       }
       return x;
     }
     function sum(){
       let x=product();
       while(['+','-'].includes(tokens[pos])){
         const op=tokens[pos++],y=product();x=limit(op==='+'?x+y:x-y);
       }
       return x;
     }
     const value=sum();
     if(pos!==tokens.length)throw Error('Check the operators and parentheses on line '+(line+1)+'.');
     if(program.audit&&!line)env.saved=value;
     return value;
   });
 }
 function source(program,steps){
   return steps.map((tokens,i)=>(program.audit&&!i?'saved':'share')+' = '+tokens.join(' ')
     .replace(/int \( ([a-z]+) \)/g,'int($1)').replace(/\( /g,'(').replace(/ \)/g,')')).join('\n');
 }
 const close=(x,y)=>Number.isFinite(x)&&Math.abs(x-y)<=Number.EPSILON*8*Math.max(1,Math.abs(y));
 function verifyTransfer(program,proof){
   if(!proof||proof.v!==1||proof.stamp!==program.stamp||typeof proof.engine!=='string'||!/^3\.\d{1,2}\.\d{1,3}$/.test(proof.engine)||
     !Array.isArray(proof.results)||proof.results.length!==program.tests.length)return;
   let miss=-1;
   try{
     for(const [i,t] of program.tests.entries()){
       const row=proof.results[i],computed=calculate(program,proof.steps,t.inputs);
       if(!Array.isArray(row)||row.length!==computed.length||!computed.every((x,j)=>close(row[j],x)))return;
       if(miss<0&&!t.expected.every((x,j)=>close(row[j],x)))miss=i;
     }
   }catch{return}
   return {passed:miss===-1,miss};
 }
 const transfer=Object.freeze({applies,task,compile,source,verify:verifyTransfer});
 const api=Object.freeze({opening,transfer,sets,initial,expr,build,reduce,summary,fmt,labels,shortfall,plants,challenge,program,predictions});
 if(typeof module!=='undefined')module.exports=api;
 w.Greenhouse=api;
})(typeof window==='undefined'?globalThis:window);
