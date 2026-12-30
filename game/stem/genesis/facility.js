// The greenhouse's night shift. Reuse the finite rover interpreter and the
// established project defense. No solution depends on a particular tape.
(function(w){
 'use strict';
 const rover=typeof module!=='undefined'?require('./rover.js'):w.RoverBench;
 const cap='U06-P01-C01-CAP',project='U06-P01-PROJECT';
 const accepts=id=>id===cap||id===project;
 const choices={decode:['raw','int'],save:['after','before','restore'],share:['all','split','floor'],
   unknown:['continue','break'],blank:['stop','skip'],limit:[5,3,2],loop:['slice','index']};
 const initial=id=>id===cap?{minutes:20,trays:3,decode:'raw',save:'after',share:'all',help:0}:
   {tape:'FR?F',unknown:'continue',blank:'skip',limit:5,loop:'slice',help:0};
 const valid=(id,p)=>accepts(id)&&!!p&&!Array.isArray(p)&&typeof p==='object'&&
   Object.keys(p).length===Object.keys(initial(id)).length&&Object.keys(initial(id)).every(k=>
   Object.hasOwn(p,k)&&(choices[k]?choices[k].includes(p[k]):k==='tape'?typeof p.tape==='string'&&/^[FRL?·]{1,8}$/.test(p.tape):
   Number.isInteger(p[k])&&(k==='minutes'?p[k]>=4&&p[k]<=36:k==='trays'?p[k]>=1&&p[k]<=6:p[k]>=0&&p[k]<=3)));
 function lamp(p,[minutes,trays]){
   const usable=minutes-2,raw=String(minutes).padStart(2,'0');
   const dose=p.decode==='raw'?null:p.share==='all'?usable:p.share==='floor'?Math.floor(usable/trays):usable/trays;
   const saved=dose===null?null:p.save==='after'?usable:minutes;
   const delta=dose===null?0:usable-dose*trays;
   const reason=dose===null?'The timer sent text. Subtracting two minutes needs a number.':
     saved!==minutes?'Your log starts after warm-up. Keep the full original time so Sprig can audit the timer.':
     delta< -1e-9?'The schedule exceeds the timer. Only one tray can use the lamp at once.':
     delta>1e-9?'Some time remains unused. The timer accepts fractions of a minute.':'';
   return {raw,trays,usable,dose,saved,reason,ok:!reason,text:`"${raw}" · ${trays} trays → ${dose===null?'timer stopped':'saved '+saved+' min · '+Number(dose.toFixed(3))+' min each'}`};
 }
 const measure=(p,tape)=>{
   const run=rover.simulate(tape,p.unknown,p.limit,p.blank==='stop');
   const expected=rover.simulate(tape,'break',3,true);
   const ok=run.trace.join('|')===expected.trace.join('|')&&run.end===expected.end;
   const reason=ok?'':run.end==='Slot limit'&&p.limit<3&&run.trace.slice(0,p.limit+1).every((x,i)=>x===expected.trace[i])?'The rover gave up before the third slot.':
     expected.end==='Unknown command'?'Sprig moved past an unknown packet. A damaged route must end there.':
     expected.end==='Blank slot'?'The blank is an end marker. A later instruction must never be read.':
     'The route has only three authorized slots. A longer tape cannot extend the patrol.';
   return {run,expected,reason,ok,text:`${tape} → ${run.reads} reads · (${run.x}, ${run.y}) · ${run.end}`};
 };
 function tests(id,p){
   return id===cap?[[p.minutes,p.trays],[9,2],[27,5],[8,4]].map(pair=>lamp(p,pair)):
     [...new Set([p.tape,'FRF','F?F','F·F','RFLF','LF','?FR','·FF'])].map(tape=>measure(p,tape));
 }
 function verify(id,p){
   if(!valid(id,p))return null;
   const rows=tests(id,p),miss=rows.find(r=>!r.ok);
   return {ok:!miss,summary:miss?miss.text+'. '+miss.reason:rows[0].text+'. '+(id===cap?'All timer audits balance.':'Every patrol respects the three-slot limit and both stop signals.')};
 }
 // The institute has a separate tape family from the earlier edition. A
 // supported answer there must never become a defense in the new workshop.
 function defense(n,review){
   const a=1+n%4,b=1+(Math.floor(n/4)+Number(review))%3,turn=(n+Number(review))%2?'L':'R';
   const x=2+n%9,y=review?3+n%5:1+n%3,tail=review?2+n%3:1;
   const tape='F'.repeat(a)+turn+'F'.repeat(b)+'?'+'F'.repeat(tail)+'·F';
   const stop=rover.simulate(tape,'break',tape.length,true),skip=rover.simulate(tape,'continue',tape.length,true);
   const xEnd=x+stop.x,yEnd=y+stop.y;
   const num=(ask,number,unit,clue,why)=>({ask,number,unit,clue,why,numericTolerance:0});
   const why=(ask,key,wrong,explain,clue)=>{
     const answer=(n+Number(review))%3,options=wrong.slice();
     options.splice(answer,0,key);return {ask,answer,options,why:explain,clue};
   };
   return {scene:`${review?'Defense · A reviewer proposes skipping damaged packets.':'Field report · Reconstruct a night patrol.'} This rover can scan the full finite tape once. It starts at (${x}, ${y}) facing north. F moves 1 m, north increases y, east increases x, R and L turn 90° in place. Stop before reading a blank (·). Count ? once and stop there. Tape ${tape}. Apply the proposed skip only where asked.`,questions:[
     num('Constraints · How many reads before the ordinary stop?',stop.reads,'reads','Include both a turn and the damaged packet.','The first ? is read at slot '+stop.reads+'.'),
     why('Method · What allows an independent replay?', 'Starting pose, original tape and exact stop rules',['Final coordinates and number of reads','Heading and last packet only'],'A new run needs the starting pose, every command and the interpretation rules.','Can the same endpoint come from two paths?'),
     num('Evidence · What is the final x coordinate?',xEnd,'m','A right turn from north points east. A left turn points west.',`The horizontal displacement is ${stop.x} m from x = ${x}.`),
     num('Evidence · What is the final y coordinate?',yEnd,'m','Separate moves before and after the turn.',`The first ${a} forward moves increase y from ${y} to ${yEnd}.`),
     why('Reproducibility · Why does either stop rule terminate?', 'One finite tape slot is consumed at each iteration',['The rover never returns to the same position','The distance from the start always increases'],'The number of unvisited slots decreases. An early stop can only shorten the run.','A turn uses a slot without moving.'),
     review?num('Critique · If ? is skipped, what x coordinate will the reviewer report?',x+skip.x,'m','Keep the heading and count the extra F commands only until the blank.',`The extra ${tail} forward moves change x by ${skip.x-stop.x} m. The blank blocks the final F.`):
       num('Communication · If ? is counted but skipped, how many additional commands are read?',skip.reads-stop.reads,'reads','The damaged packet counts in both runs. The blank counts in neither.',`Only ${tail} command remains before the blank. The skip adds ${tail} read.`)
   ]};
 }
 function task(id,n,review){
   if(id===project)return defense(n,review);
   if(id!==cap)return null;
   const count=2+n%4,overhead=review?3:1,a=count*(2+n%7)+count/2+overhead;
   const total=Number.isInteger(a)?a:a+.5;
   const raw=String(total).padStart(2,'0'),before=total,net=total-overhead;
   const q=(ask,number,unit,clue,why)=>({ask,number,unit,clue,why,numericTolerance:.0005});
   return {scene:review?`The lab records "${raw}" minutes of battery time as text. Save the starting budget. One calibration takes ${overhead} minutes before ${count} equal scans. Report to three decimal places when needed.`:
     `A telescope timer reports "${raw}" minutes as text. Keep a copy of the original budget. Allow one minute for alignment and share the rest equally across ${count} targets. Round to three decimal places when needed.`,
     questions:[q('What integer should the record preserve?',before,'min','When is the first minute used?','The original decimal text converts to '+before+' before any time is used.'),
       q('How much time can each observation use?',net/count,'min','Allow for setup once, then share the rest.','There are '+net+' minutes after setup, divided among '+count+' observations.')]};
 }
 function code(p){
   if(p.tape){
     const step=p.loop==='slice'?'for cmd in tape[:'+p.limit+']:':'for i in range(min(len(tape), '+p.limit+')):\n    cmd = tape[i]';
     return step+'\n    if cmd == "·": '+(p.blank==='stop'?'break':'continue')+'\n    reads += 1\n    if cmd == "?": '+p.unknown+'\n    rover.apply(cmd)';
   }
   const lines=['time = '+(p.decode==='raw'?'raw':'int(raw)')];
   if(p.save==='before')lines.push('saved = time');
   lines.push('time = time - 2');
   if(p.save!=='before')lines.push('saved = time'+(p.save==='restore'?' + 2':''));
   return lines.concat('dose = time'+(p.share==='all'?'':p.share==='split'?' / trays':' // trays'),'print(saved, dose)').join('\n');
 }
 // Each cell is one meter of travel. The arrow shows the heading after a turn.
 function map(row,index){
   const r=row.run,steps=r.trace.slice(1,index+1);
   const points=[[0,0]];let heading=0;
   for(const s of steps){
     if(s.startsWith('R '))heading+=90;
     if(s.startsWith('L '))heading-=90;
     const xy=s.match(/\((-?\d+), (-?\d+)\)/);if(xy)points.push([+xy[1],+xy[2]]);
   }
   const [x,y]=points.at(-1),span=Math.max(2,...points.flat().map(Math.abs)),d=72/span;
   const at=([x,y])=>[132+d*x,91-d*y];
   return `<svg viewBox="0 0 264 182" role="img" aria-label="Rover at ${x}, ${y}, facing ${['north','east','south','west'][(heading/90%4+4)%4]}">
     <defs><pattern id="nf-grid" x="132" y="91" width="${d}" height="${d}" patternUnits="userSpaceOnUse"><path d="M0 ${d}V0H${d}" fill="none" stroke="#77c2ee" stroke-width=".8"/></pattern></defs>
     <rect width="264" height="182" fill="url(#nf-grid)"/><circle cx="132" cy="91" r="5" fill="#ffdb94"/>
     <polyline points="${points.map(p=>at(p).join(',')).join(' ')}" stroke="#76fcd9" stroke-width="3" fill="none"/>
     <g transform="translate(${at([x,y]).join(' ')}) rotate(${heading})"><circle r="12" fill="#263d70" stroke="#9bf6fa"/><path d="M0 -10L7 7L0 4L-7 7Z" fill="#a7ffdf"/></g>
     <text x="8" y="15" fill="#fff" font-size="8">N ↑ · 1 m / cell</text></svg>`;
 }
 function mount(el,id,{saved=[],onRun}){
   const night=id===project,E=w.FieldVisuals.esc,$=s=>el.querySelector(s);
   let p={...(saved.at(-1)||initial(id))},last=saved.slice(-3),result=last.length?tests(id,p):null,now=0;
   const hints=night?['Try a tape with a good instruction after a damaged one. Did it run?','A blank ends a route before counting. Unknown commands count once, then stop.','With F?F the first F reaches (0,1). The ? is read second. No third read is allowed.']:
     ['Text and minutes are different types. Convert before arithmetic.','A snapshot must include the two minutes used by the lamp.','A 9-minute timer leaves 7 minutes. Give two trays 3.5 each and keep 9 in the log.'];
   const btn=(k,text,attrs='')=>`<button type="button" data-night="${k}" ${attrs}>${E(String(text))}</button>`;
   const cycle=(k,label,labels)=>btn(k,label+' · '+labels[choices[k].indexOf(p[k])]);
   const dial=(k,label,min,max)=>`<div class="py-row">${btn(k+'-','−','aria-label="Decrease '+label+'" '+(p[k]===min?'disabled':''))}<strong>${label} · ${p[k]}</strong>${btn(k+'+','+','aria-label="Increase '+label+'" '+(p[k]===max?'disabled':''))}</div>`;
   el.innerHTML=`<div class="py-grid nf"><div class="py-visual"><div class="py-scene"></div><div class="py-log"></div><div class="nf-sprig"></div></div>
     <div class="py-panel"><div class="py-guide"><div>✦ Mira</div><p class="py-caption">${night?
     'Sprig’s night rover starts north at (0,0). Read at most three slots. A blank ends the tape before a read. Count a damaged packet once, then stop. Try your own route.':
     'One lamp serves every tray in turn. The timer sends text. Save the full budget, spend two minutes warming up and share every remaining minute equally.'}</p></div>
     <div class="py-controls nf-controls"></div><p class="nf-out" role="status"></p></div></div>`;
   const release=night&&w.SprigInspection?.mount($('.nf-sprig'));
   function draw(focus){
     const row=result?.[0],max=row?.run?.trace.length-1||0;
     if(!focus||focus==='run')now=max;
     const play=night?(row||measure(p,p.tape)):null;
     $('.nf .py-scene').innerHTML=night?map(play,now)+`<div class="py-controls"><strong>${E(row?.run.trace[now]||'Start (0, 0) north')}</strong>
       ${row?'<div class="py-row">'+btn('previous','← Step',!now?'disabled':'')+btn('next','Step →',now===max?'disabled':'')+'</div>':''}</div>`:
       `<div class="nf-lights" role="img" aria-label="${E(row?.text||'Waiting for a schedule')}">${Array.from({length:p.trays},(_,i)=>`<i style="--on:${row?.dose?Math.max(0,Math.min(1,(row.usable-i*row.dose)/row.dose)):0}"></i>`).join('')}</div>
       <div>Timer ${row?E(row.text):JSON.stringify(String(p.minutes).padStart(2,'0'))+' · Schedule pending'}</div>`;
     const config=night?`<strong>Route · ${E(p.tape||'empty')}</strong><div class="py-row">${['F','R','L','?','·'].map((s,i)=>btn('add'+i,s,'aria-label="Add '+['forward','right','left','unknown','blank'][i]+'" '+(p.tape.length>=8?'disabled':''))).join('')}${btn('clear','Clear')}</div>
       <small>F moves one meter. R or L turns 90°. ? is damaged. · is blank. Tap program controls to cycle.</small>
       ${cycle('loop','Loop',['Slice','Index'])}${cycle('limit','Slots',[5,3,2])}${cycle('unknown','Damaged',['Skip','Stop'])}${cycle('blank','Blank',['Stop','Skip'])}`:
       dial('minutes','Minutes',4,36)+dial('trays','Trays',1,6)+
       cycle('decode','Timer',['Text','Integer'])+cycle('save','Record',['After warm-up','Before warm-up','Add back 2'])+cycle('share','Dose',['Full budget','Divide','Round down']);
     $('.nf-controls').innerHTML=config+'<pre>'+E(code(p))+'</pre>'+btn('run',night?'Run patrol and safety tests':'Test the night schedule','class="py-main" '+(night&&!p.tape?'disabled':''))+btn('hint',p.help===3?'Hide clues':'Hint')+
       (p.help?'<p class="py-note">'+E(hints[p.help-1])+'</p>':'');
     $('.nf-out').textContent=result?verify(id,p).summary:'';
     if(!night&&row?.dose===null){
       const original=Error();original.original="TypeError: unsupported operand type(s) for -: 'str' and 'int'";
       w.PythonLesson.original($('.nf-out'),original);
     }
     $('.nf .py-log').innerHTML=(result?'<details class="py-report" open><summary>Measured outcomes</summary><ol>'+result.map(r=>'<li>'+E((r.ok?'✓ ':'× ')+r.text)+'</li>').join('')+'</ol></details>':'')+
       (last.length?'<details class="py-report"><summary>Compare programs</summary>'+last.slice().reverse().map(x=>'<pre>'+E(code(x))+'</pre>'+E(verify(id,x).summary)).join('')+'</details>':'');
     const active=focus&&$('[data-night="'+focus+'"]');
     if(active)(active.disabled?$('[data-night="hint"]'):active).focus({preventScroll:true});
   }
   function handle(e){
     const k=e.target.closest('button')?.dataset.night;if(!k)return;
     if(k==='run'){if(!valid(id,p))return;result=tests(id,p);last=[...last.slice(-2),{...p}];draw(k);onRun({...p});return}
     if(k==='hint')p.help=(p.help+1)%4;
     else if(k==='previous'||k==='next')now+=k==='next'?1:-1;
     else{
       result=null;now=0;
       if(k==='clear')p.tape='';
       else if(k.startsWith('add'))p.tape+='FRL?·'[Number(k.at(-1))];
       else if(choices[k])p[k]=choices[k][(choices[k].indexOf(p[k])+1)%choices[k].length];
       else p[k.slice(0,-1)]+=k.endsWith('+')?1:-1;
     }
     draw(k);
   }
   el.addEventListener('click',handle);draw();
   return ()=>{el.removeEventListener('click',handle);if(release)release()};
 }
 w.SprigFacility=Object.freeze({accepts,verify,task,mount});
})(typeof window==='undefined'?globalThis:window);
