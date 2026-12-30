/* U06-P02, P03, P10. References in docs/stem/world-{java,javascript,
   scientific-computing}.md. Java examples model java.util.List and String
   for the shown types only. JavaScript uses fixed local expressions. No
   source is evaluated from a record, and the focus chart never captures Tab. */
(function(w){
 'use strict';
 (w.MiraApplicationBooks ||= []).push(({add,dial,range,flag,result,measure,code,flow,seq})=>{
   const js=(k,spec)=>add('U06-P03-'+k,spec);
   const print=v=>v===undefined?'undefined':JSON.stringify(v);
   const words=o=>o?'true':'false';
   add('U06-P02-C03-T03',{
     brief:'A Java label index must recognize identical text even on a new String and reject different text. Pick the comparison and construct a test that catches a mistaken identity check. File the number of matches across all three test rows.',
     controls:[dial('Index check',['==','equals']),dial('Witness',['Alias','New "Io"','New "IO"']),range('Matches',0,3)],
     action:'Run all three labels',clue:'An alias shares the original object. A new String can share its letters without sharing its reference.',
     run(method,example,count){
       const i=['Alias','New "Io"','New "IO"'].indexOf(example),content=method==='equals';
       const rows=['a','new String("Io")','new String("IO")'],tested=rows.map((_,j)=>content?j<2:j===0);
       return result(content&&i===1&&count===2,`Index results · ${tested.map(words).join(' / ')}. Witness · == ${i===0}, equals ${i<2}.`,
         code('String a = new String("Io");\nString b = '+rows[i]+';\n'+(content?'a.equals(b)':'a == b'))+flow(...rows),
         !content?'Reference identity drops a fresh object even when its text is identical.':
         i===0?'An alias passes both tests, so this example cannot expose the bug.':
         i===2?'Different letters fail both comparisons. Keep the text unchanged and vary the object.':
         count!==2?'Count matches in the entire test suite, including the alias.':
         'The new String with the same letters separates the two tests. The different capitalization remains a mismatch.');
     },
     probe(n){
       const a=1+n%4,b=2+n%5;
       return measure(`An array holds ${a} aliases of String a, ${b} new Strings with the same letters and one different value. How many more entries pass a.equals(x) than a == x?`,b,'entries',
         'Only the separately constructed copies change from false to true.','Cancel entries matched by both tests.',{[a+b]:'That is the total for content equality, including aliases.'});
     }
   });
   add('U06-P02-C05-T01',{
     brief:'Repair a Java event buffer. Require a list whose declared type rejects strings and booleans but accepts int literals by boxing. Keep every integer from the incoming calls in order, without converting any values.',
     controls:[dial('List type',['Object','String','Integer']),flag('8',true),flag('"8"',true),flag('true',true),flag('3',true)],
     action:'Compile the batch',clue:'A List<Object> will accept the wrong future values. The integer literals box to Integer. A quoted digit has type String.',
     run(type,...keep){
       const entries=['8','"8"','true','3'],types=['Integer','String','Boolean','Integer'];
       const calls=entries.filter((x,j)=>keep[j]),bad=entries.filter((x,j)=>keep[j]&&type!=='Object'&&types[j]!==type);
       return result(type==='Integer'&&!bad.length&&keep[0]&&keep[3],bad.length?`Compilation fails at ${bad.join(', ')}. No calls run.`:
           `List<${type}> compiles · ${calls.length} entries stored.`,
         code(`List<${type}> q = new ArrayList<>();\n`+calls.map(x=>'q.add('+x+');').join('\n')),
         type==='Object'?'Object accepts the current batch but also admits strings and booleans. Narrow the element type.':
         type==='String'?'A boxed int is not a String. This declaration cannot preserve the integer literals.':
         bad.length?'An incompatible call prevents compilation of the whole batch. Check quotes and the Boolean literal.':
         !keep[0]||!keep[3]?'The filter dropped a valid int. Retain both integer calls in source order.':
         'Both int literals box to Integer. Future string and Boolean insertions fail the type check.');
     },
     probe(n){
       const k=2+n%5,b=1+n%3;
       return measure(`A new List<Integer> begins empty. A generator removes all incompatible calls from ${k} int, ${b} String and 2 Boolean additions, then compiles and runs. How many elements are stored?`,
         k,'elements','Each int boxes to Integer. All other proposed arguments were removed before compilation.','Count surviving typed additions only.');
     }
   });
   js('C01-T01',{
     brief:'A display must keep a leading zero in the label "07" and compare the reading strictly with number 7. Select a wire value, decide where to convert, and satisfy both outputs. The label shows String(x).',
     controls:[dial('Wire',['7','"07"','true']),flag('Convert label'),flag('Convert test')],
     action:'Send packet',clue:'Numbers do not retain leading zeroes. Keep the raw string for display and transform a copy for the numeric test.',
     run(token,display,test){
       const x=JSON.parse(token),label=String(display?Number(x):x),value=test?Number(x):x;
       return result(label==='07'&&value===7,`Label ${print(label)} · test input ${typeof value} · match ${value===7}.`,
         code(`const x = ${token};\nconst label = String(${display?'Number(x)':'x'});\n${test?'Number(x)':'x'} === 7`),
         token!=='"07"'?'The wire payload cannot recover the original zero from a numeric or Boolean value.':
         display?'Converting the label to a number first discards its leading zero.':
         !test?'Strict equality compares type as well as value. The formatted label is still text.':
         'The raw wire string retains both characters. A separate numeric conversion lets strict equality pass.');
     },
     probe(n){
       const x=3+n%6,a=1+n%5,b=2+n%4;
       return measure(`A batch contains ${a} copies of number ${x}, ${b} copies of string "${x}" and one true. How many pass value === ${x} before conversion?`,a,'values',
         'Only the named number passes strict equality here.','Quoted digits are strings.',{[a+b]:'That includes the text versions.'});
     }
   });
   js('C01-T02',{
     brief:'Two counters arrive as digit strings "08" and "2". Restore a total that stays numeric when the next reading, number 3, is added. Preserve the two readings’ values and predict the final total.',
     controls:[flag('Cast first'),flag('Cast second'),range('Final total',6,20,10)],
     action:'Evaluate left to right',clue:'Binary + concatenates when either operand is a string. Converting the concatenated result comes too late.',
     run(a,b,total){
       const sum=(a?8:'08')+(b?2:'2'),end=sum+3;
       return result(typeof sum==='number'&&end===total,`First ${print(sum)} · final ${print(end)} · ${typeof end}.`,
         code(`const first = ${a?'Number("08")':'"08"'};\nconst second = ${b?'Number("2")':'"2"'};\nfirst + second + 3`),
         !a||!b?'The first operation produced a string, so the third digit was also joined. Convert both inputs before adding.':
         end!==total?'The first numeric total works. Add the final reading once more.':
         'Both operands are numeric before the first +. The result remains a number through the next addition.');
     },
     probe(n){
       const a=2+n%5,b=1+n%3,c=1+n%6;
       return measure(`Evaluate Number((${a} + ${b}) + "${c}"). What number comes out?`,(a+b)*10+c,'value',
         `Add the two numbers to get ${a+b}, append digit ${c}, then convert the text.`,'Follow the parentheses. The last + has a string operand.',{[a+b+c]:'The quoted last digit joins the preceding sum.'});
     }
   });
   js('C01-T03',{
     brief:'Set an integer sensor to alert at 10 and above, including exactly 10. Fit the rule on 9, 10 and 11, then predict how many readings in [7, 10, 10, 12] trigger it. Any equivalent rule over integers works.',
     controls:[dial('Operator',['>','>=','===']),range('Limit',8,12,10),range('Alert count',0,4)],
     action:'Test the boundary',clue:'Check equality at the boundary and the very next integer. A strict comparison with the previous integer can implement the same cutoff.',
     run(op,k,count){
       const hit=x=>op==='>'?x>k:op==='>='?x>=k:x===k;
       const values=[9,10,11],errors=values.filter(x=>hit(x)!==(x>=10)),total=[7,10,10,12].filter(hit).length;
       return result(!errors.length&&total===count,values.map(x=>x+' '+(hit(x)?'alert':'quiet')).join(' · ')+'.',
         code(`if (x ${op} ${k}) alertOn();\nelse stayQuiet();`)+flow(...values.map(x=>x+' '+(hit(x)?'●':'○'))),
         errors.includes(10)?'The exact boundary was missed. A strict test against 10 excludes 10.':
         errors.includes(9)?'The test fires too soon. The last integer below the boundary needs to stay quiet.':
         errors.includes(11)?'Equality alone misses higher readings.':
         total!==count?'The rule fits. Count both occurrences of the boundary value in the new batch.':
         'All three boundary checks pass. For integer readings, > 9 and >= 10 agree.');
     },
     probe(n){
       const a=2+n%6,b=2+n%4;
       return measure(`An integer meter emits each value from ${a-2} through ${a+b} once. How many readings pass x >= ${a}?`,b+1,'alerts',
         `The accepted interval includes both ${a} and ${a+b}.`,'Count the first included reading.',{[b]:'This count skipped the boundary itself.'});
     }
   });
   js('C04-T03',{
     brief:'Repair a simulated modal. It opens from Filter at Choice. The tab order must cycle through Choice, Apply and Cancel both ways, with Escape returning to Filter. Configure both boundaries. Predict the number of forward Tabs needed to reach Cancel for the second time.',
     controls:[dial('After Cancel',['Page','Choice','Apply']),dial('Before Choice',['Page','Cancel','Apply']),
       dial('Escape to',['Page','Choice','Filter']),range('Tab count',0,8)],
     action:'Replay focus moves',clue:'Trace one circuit with indices 0, 1, 2. The second visit to a control lies one full circuit after its first visit.',
     run(next,prev,esc,k){
       const path=['Choice'];
       for(let i=0;i<k;i++){
         const last=path.at(-1);
         path.push(last==='Choice'?'Apply':last==='Apply'?'Cancel':last==='Cancel'?next:'Page');
       }
       const visits=path.filter(x=>x==='Cancel').length;
       return result(next==='Choice'&&prev==='Cancel'&&esc==='Filter'&&path.at(-1)==='Cancel'&&visits===2,
         `Forward final ${path.at(-1)} · Cancel visited ${visits} times. Shift+Tab from Choice → ${prev}. Escape → ${esc}.`,flow(...path),
         next!=='Choice'?'At the last stop, forward Tab should wrap to the first control inside the dialog.':
         prev!=='Cancel'?'Reverse movement from the first stop must wrap to the last control.':
         esc!=='Filter'?'The opener still exists. Closing should return the user to the control that launched this modal.':
         k!==5?'Count key presses, starting at Choice before any press. Stop on the second visit to Cancel.':
         'The modal contains the focus loop in either direction and restores the opener on close.');
     },
     probe(n){
       const k=3+n%5,j=2+n%3;
       return measure(`A new modal cycles through ${k} controls. Start on the first. How many forward Tab presses take you to the last control for the ${j===2?'second':j===3?'third':'fourth'} time?`,k*j-1,'presses',
         `First arrival takes ${k-1} presses. Each further arrival adds ${k}.`,'Opening at the first control takes zero Tab presses.');
     }
   });
   js('C05-T02',{
     brief:'Repair a promise chain. It starts at 4 and must deliver 18 after the last handler doubles its input. Choose an increment and a handoff. Either a number or a fulfilled promise may carry the value. Predict the intermediate number.',
     controls:[range('Add',0,7,2),dial('Handoff',['No return','Return y','Resolve y']),range('Intermediate',4,11,4)],
     action:'Trace fulfillment',clue:'The next handler receives the returned value, or the eventual value of a returned promise. Computing a local variable alone does not pass it onward.',
     run(k,mode,guess){
       const after=mode==='No return'?undefined:4+k,end=after*2;
       const hand=mode==='No return'?'':mode==='Return y'?' return y;':' return Promise.resolve(y);';
       return result(after===guess&&end===18,`Local y = ${4+k}. Next receives ${print(after)}. Final value ${end}.`,
         code(`Promise.resolve(4)\n  .then(x => {\n    const y = x + ${k};${hand}\n  })\n  .then(v => v * 2)`),
         after===undefined?'Without a return, the next input is undefined. Multiplying it produces NaN.':
         end!==18?'The handoff works. Undo the final doubling to find the required intermediate value.':
         after!==guess?'Your code works. The intermediate value is the input to the doubling handler.':
         'The handoff supplies 9 before the doubling step, including when the returned promise fulfills with 9.');
     },
     probe(n){
       const a=3+n%6,b=2+n%4;
       return measure(`What number eventually fulfills Promise.resolve(${a}).then(x => Promise.resolve(x + ${b})).then(y => 3 * y)?`,3*(a+b),'value',
         `The returned promise supplies ${a+b} to the next callback, which triples it.`,'Follow the fulfilled value through both handlers.');
     }
   });
   add('U06-P10-C01-T02',{
     brief:'Find the binary64 pair whose short decimal strings agree despite different stored numbers. Expose the hidden gap on a long display. Report its size in steps of 2⁻⁵⁴, the local spacing near 0.3.',
     controls:[dial('Pair',['¼ + ½','0.1 + 0.1','0.1 + 0.2']),dial('Decimals',[2,10,16,17]),range('Gap',0,4,0,' steps')],
     action:'Compare binary64 values',clue:'Changing decimal places only changes the printed strings. Test each stored sum against its separately stored reference.',
     run(pair,d,steps){
       const [a,b,ref]=pair==='¼ + ½'?[0.25,0.5,0.75]:pair==='0.1 + 0.1'?[0.1,0.1,0.2]:[0.1,0.2,0.3];
       const v=a+b,diff=v!==ref,reveal=v.toFixed(d)!==ref.toFixed(d),gap=Math.abs(v-ref);
       return result(diff&&reveal&&gap*2**54===steps,`Stored equality ${v===ref}. Absolute gap ${gap}. Filed ${steps} steps.`,
         code(`${a} + ${b} vs ${ref}\nShort  ${v.toFixed(2)} / ${ref.toFixed(2)}\nSum    ${v.toFixed(d)}\nRef    ${ref.toFixed(d)}\n2⁻⁵⁴ = ${2**-54}`),
         !diff?'These stored results agree. That does not imply every decimal input was exactly representable.':
         !reveal?'The stored comparison already detects a difference. Increase precision to show both stored values apart.':
         steps!==1?'Compare the measured gap to the displayed size of one local spacing.':
         'One representable step separates these stored values. The short strings hide the difference.');
     },
     probe(n){
       const k=2+n%6;
       return measure(`A separate reduced fraction is 3/${2**k}. What minimum number of binary places after the point represents it exactly?`,k,'bits',
         `The denominator is 2^${k} and the numerator is odd. Exactly ${k} fractional bits suffice.`,'Count powers of two in the reduced denominator.');
     }
   });
 });
})(typeof window==='undefined'?globalThis:window);
