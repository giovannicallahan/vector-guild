/* The same lesson route and course journal serve touch and written programs.
   Runs commit only after the last delivery. A replay never calls the grader. */
(function(w,d){
 'use strict';
 const G=w.Greenhouse,A=w.GenesisAllocation,R=w.FieldRecords,E=w.FieldVisuals.esc;
 const fmt=G.fmt;
 // Chrome may acknowledge localStorage before writing to disk. Keep one
 // short-lived, inert edit per Python form in a separate durable transaction.
 // Never restore on top of an unrelated journal, or execute recovered code.
 function recovery(db,m,stamp,target,accept){
   const disabled={write:e=>db.act(m,e),dismiss(){}};
   let owner;
   const boundary=!stamp&&m.id===G.opening;
   const pref='mira-editor-owner-v1',key=m.id+(stamp?'/case':'/lab'),trialKey=m.id+'/transition';
   const trialEvent=e=>e?.type==='py-proof'&&e.version===1||e?.type==='allocation'&&e.version===3;
   const maxTrials=8;
   try{
     if(!w.indexedDB||!w.crypto?.subtle||!db.export||db.locked?.())return disabled;
     owner=w.localStorage.getItem(pref);
     if(!owner){
       owner=Array.from(w.crypto.getRandomValues(new Uint32Array(4))).join('.');
       w.localStorage.setItem(pref,owner);
     }
   }catch{return disabled}
   const kind=stamp?'py-transfer-draft':'py-draft',lifetime=86400000;
   // A different tab can replace a profile while an offer is open.
   function stillOwner(){
     try{return w.localStorage.getItem(pref)===owner}catch{return false}
   }
   function fresh(at){
     const now=Date.now();
     return Number.isFinite(at)&&at<=now&&at>now-lifetime;
   }
   let prompt,abandoned=false,serial=Promise.resolve();
   const dismiss=()=>{abandoned=true;prompt?.remove()};
   async function digest(text){
     const bytes=await w.crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
     return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
   }
   function transact(edit,slot=key){
     return new Promise((resolve,reject)=>{
       const req=w.indexedDB.open('mira-python-recovery-v1',1);
       req.onerror=()=>reject(req.error);
       req.onupgradeneeded=()=>req.result.createObjectStore('slots');
       req.onsuccess=()=>{
         const store=req.result;
         store.onversionchange=()=>store.close();
         try{
           let tx,value;
           try{tx=store.transaction('slots','readwrite',{durability:'strict'})}
           catch{tx=store.transaction('slots','readwrite')}
           tx.oncomplete=()=>{store.close();resolve(value)};
           tx.onabort=()=>{store.close();reject(tx.error)};
           const table=tx.objectStore('slots'),read=table.get(slot);
           read.onsuccess=()=>{
             if(!stillOwner())return;
             const row=read.result;
             const valid=row?.owner===owner&&row.stamp===stamp&&fresh(row.at)&&Array.isArray(row.from)&&
               typeof row.source==='string'&&row.source.length<=2048&&
               typeof row.guess==='string'&&row.guess.length<=32;
             if(row&&!valid)table.delete(slot);
             try{value=edit(table,valid?row:null)}
             catch{tx.abort()}
           };
         }catch(e){store.close();reject(e)}
       };
     });
   }
   // Recovery is optional. Missing storage and quota errors must never
   // prevent normal journal writes or cause the learner to lose focus.
   const enqueue=op=>{serial=serial.then(op).catch(()=>{})};
   function write(event){
     dismiss();
     const before=db.export();
     if(!db.act(m,event))return false;
     if(db.issue())return true;
     const after=db.export(),source=event.source,guess=event.guess||'',at=Date.now();
     enqueue(async()=>{
       const [prev,next]=await Promise.all([digest(before),digest(after)]);
       // Chrome can roll back to the last tank, before either proof was
       // recorded. Keep a bounded suffix and one digest per eligible
       // nonempty prefix. Never replay checks, stars or requests to run code.
       let transition;
       if(stamp&&m.id===G.opening){
         const book=JSON.parse(after),events=book.streams[book.last];
         let start=events.length-1;
         while(start>=0&&events[start].type===kind)start--;
         if(start>0&&events[start].type==='py-proof'&&events.length-start<=3&&events.slice(start+1).every(e=>e.stamp===stamp)){
           const suffix=events.splice(start),prefixes=[digest(JSON.stringify(book))];
           while(events.length>1&&prefixes.length<maxTrials&&trialEvent(events.at(-1))){
             suffix.unshift(events.pop());
             prefixes.unshift(digest(JSON.stringify(book)));
           }
           const from=await Promise.all(prefixes);
           transition={owner,stamp:'',source,guess,at,from,to:next,suffix};
         }
       }
       await transact((table,row)=>{
         const from=[prev,...(row?.to===prev?row.from.slice(0,15):[])];
         table.put({owner,stamp,source,guess,at,from,to:next,kind},key);
         if(stamp&&m.id===G.opening){
           if(transition)table.put(transition,trialKey);
           else table.delete(trialKey);
         }else if(boundary)table.delete(trialKey);
       });
     });
     return true;
   }
   enqueue(async()=>{
     const before=db.export(),hash=await digest(before);
     const read=slot=>transact((table,r)=>{
       if(r?.to===hash){
         table.delete(slot);
         if(stamp&&m.id===G.opening){
           const t=table.get(trialKey);
           t.onsuccess=()=>{if(t.result?.owner===owner&&t.result.to===hash)table.delete(trialKey)};
         }
       }
       else if(r?.from.includes(hash))return r;
     },slot);
     let slot=key,row=await read(key);
     if(boundary&&!row&&!abandoned){
       slot=trialKey;
       row=await read(slot);
     }
     if(!row||abandoned||!target.isConnected||!stillOwner()||!fresh(row.at)||db.export()!==before)return;
     let replay;
     if(slot===trialKey&&row.kind!=='py-draft'){
       const offset=row.from.indexOf(hash);
       const n=row.from.length;
       if(!Array.isArray(row.suffix)||!n||n>maxTrials||offset<0||
          row.suffix.length<=n||row.suffix.length>n+2||
          !row.suffix.slice(0,n).every(trialEvent)||row.suffix[n-1].type!=='py-proof'||
          !row.suffix.slice(n).every(e=>e?.type==='py-transfer-draft'))return;
       const tail=row.suffix.slice(offset);
       const book=JSON.parse(before);
       book.streams[book.last].push(...tail);
       replay=JSON.stringify(book);
       if(await digest(replay)!==row.to||!db.canRead(replay)||abandoned||!target.isConnected||!stillOwner()||db.export()!==before)return;
     }
     prompt=d.createElement('div');prompt.className='py-box py-recover';prompt.setAttribute('role','status');
     const label=d.createElement('p');
     const restore=d.createElement('button'),discard=d.createElement('button');
     restore.type=discard.type='button';restore.dataset.recover='python';restore.textContent='Restore draft';
     const actions=d.createElement('div');actions.className='py-recovery-actions';
     discard.textContent='Dismiss';actions.append(restore,discard);prompt.append(label,actions);
     label.id=stamp?'py-case-offer':'py-lab-offer';
     for(const button of [restore,discard])button.setAttribute('aria-describedby',label.id);
     const fields=row.source?(row.guess?'code and prediction':'code'):(row.guess?'prediction':'empty draft');
     label.textContent=replay
       ?'Resume step 6? Restore your greenhouse results and '+fields+' without running or grading.'
       :'Restore your saved '+fields+'? Nothing will run or be graded.';
     if(replay)restore.textContent='Restore trial and draft';
     label.append(' Dismiss deletes the interrupted copy.');
     // Show the choice before the rolled-back scene or form. The fixed dock
     // sits inside the viewport, outside normal scroll-into-view accounting.
     const heading=target.closest('.py54')?.querySelector('.py-heading');
     if(heading)heading.after(prompt);
     else target.before(prompt);
     w.requestAnimationFrame(()=>{
       if(abandoned||!prompt.isConnected||d.querySelector('dialog[open]'))return;
       // A delayed storage read may finish after the Journal re-focused the
       // old field. Only replace automatic focus, never a learner's input.
       if(w.MiraViews?.wasRestored?.(d.activeElement))restore.focus({preventScroll:true});
       else if(d.activeElement?.matches('input,textarea,select,button,[contenteditable=true]'))return;
       const dock=d.querySelector('.mira-dock')?.getBoundingClientRect();
       const edge=(dock?.height?Math.min(dock.top,w.innerHeight):w.innerHeight)-8;
       const box=prompt.getBoundingClientRect();
       if(box.top<0||box.bottom>edge)prompt.scrollIntoView({block:'start',behavior:'instant'});
     });
     discard.onclick=e=>{
       e.stopPropagation();dismiss();
       enqueue(()=>transact((table,r)=>{if(r?.to===row.to){table.delete(slot);if(stamp)table.delete(trialKey)}},slot));
     };
     restore.onclick=e=>{
       e.stopPropagation();
       if(abandoned)return;
       if(!stillOwner()||!fresh(row.at)||db.export()!==before){
         restore.remove();
         label.textContent='This draft is no longer available. Reload to check your current work.';
         discard.focus({preventScroll:true});
         return;
       }
       const edit={type:kind,source:row.source,...(stamp?{stamp,guess:row.guess}:{})};
       if(replay){
         if(!db.restore(replay)){label.textContent=db.issue()||'Reload before restoring your work.';return}
         dismiss();accept({type:'restored-trial',source:row.source,guess:row.guess});
       }else if(write(edit))accept(edit);
       else if(target.isConnected){
         const note=d.createElement('p');note.setAttribute('role','status');
         note.textContent=db.issue()||'Could not restore this draft. Reload to check your current work.';
         target.before(note);
       }
     };
   });
   return {write,dismiss};
 }
 const icon=(name)=>{
   const paths={drop:'M12 2C10 6 4 11 4 15a8 8 0 0 0 16 0C20 11 14 6 12 2ZM9 18Q7 16 8 14',
    code:'m7 7-5 5 5 5m10 0 5-5-5-5m-4-2-2 14',swap:'M3 8h17l-4-4M21 16H4l4 4',
    replay:'M4 4v6h6M4 10a8 8 0 1 1 1 7',rule:'M3 7h7m5 0h6M3 17h12m5 0h1M15 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M20 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
    lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    idea:'M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8ZM10 21h4'};
   return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
 };
 const btn=(name,label,cls='',aria='')=>`<button type="button" data-py="${name}" class="${cls}" ${aria?'aria-label="'+aria+'"':''}>${label}</button>`;
 const ops={'+':'+','-':'−','*':'×','/':'÷'};
 const prompts=['How much water should Sprig pour on each bed?',
   'Two more beds just opened. I refilled the tank and kept your controller. What will change?',
   'Keep one rule for every test. Try 10 L for four beds, then 9 L for six. I’ll change the readings once more.',
   'Change either reading and try a prediction. Your discovery and earlier results stay safe.'];
 const hints=['Multiply one dose by the bed count. How close is that to the full tank?',
   'A fixed number stays the same when the bed count changes. Tap a gauge to use its current reading.',
   'Imagine sharing 8 L across two beds. Each gets 8 ÷ 2 = 4 L. Which reading belongs first?'];
 function original(node,e){
   if(!e.original)return;
   const details=d.createElement('details'),title=d.createElement('summary'),pre=d.createElement('pre');
   title.textContent='Inspect Python error';pre.textContent=e.original;
   details.append(title,pre);node.append(details);
 }
 function keypad(b){
   if(!b.matches('[data-sign],[data-digit]'))return false;
   const input=b.closest('fieldset').querySelector('input'),n=b.dataset.digit;
   if(n===undefined)input.value=/^[-−]/.test(input.value)?input.value.slice(1):'-'+input.value.replace(/^\+/,'');
   else if(n==='⌫')input.value=input.value.slice(0,-1);
   else if(input.value.length<input.maxLength&&(n!=='.'||!input.value.includes('.')))input.value+=n;
   input.dispatchEvent(new Event('input',{bubbles:true}));return true;
 }
 // Shared between the first greenhouse, the chapter test and both earlier
 // editions. The learner writes the rule. Only the final print is supplied.
 const T=G.transfer;
 const inputs=row=>Object.entries(row).map(([k,v])=>'<code>'+E(k+' = '+JSON.stringify(v))+'</code>').join(' ');
 function exam(m,s,t){
   const {program:p,questions:[q]}=t,{tests,total,mid,groups,audit}=p;
   const last=s.checks.at(-1),attempt=last?.python?.stamp===p.stamp?last:null;
   const draft=s.transferDraft||{source:attempt?T.source(p,attempt.python.steps):'',guess:attempt?.answers[0]??''};
   const names=audit?['saved =','share =','int('+total+')','saved',mid,groups,total]:['share =',total,groups];
   const tokens=names.concat(['+','-','*','/','//','(',')']);
   const spoken={'+':'Add','-':'Subtract','*':'Multiply','/':'Divide','//':'Floor divide','(':'Open parenthesis',')':'Close parenthesis'};
   const button=token=>'<button type="button" data-token="'+E(token)+'"'+(spoken[token]?' aria-label="'+spoken[token]+' ('+token+')"':'')+'>'+E(token)+'</button>';
   let feedback='';
   if(attempt){
     const {miss}=T.verify(p,attempt.python),i=Math.max(0,miss),row=tests[i];
     const measured=attempt.python.results[i],actual=measured.map(fmt).join(', ');
     const why=miss<0?'Your rule worked on every input. Compare the printed share with your prediction of '+attempt.answers[0]+'.':
       (i?'The visible test passed. A changed input broke the rule. ':'')+
       (audit&&row.expected[0]!==measured[0]?'Keep the starting minutes in saved before any change.':
       i?'Use the input names so changing one reading changes the calculation.':q.clue);
     // Only explain the failed, changed reading after submission. Keep the
     // live prediction and all unattempted cases independent.
     const needed=i?'<span>Needed <samp>'+E(row.expected.map(fmt).join(', '))+'</samp></span>':'';
     feedback='<div class="py-trace-note" role="status" tabindex="-1"><b>Python '+E(attempt.python.engine)+' · '+(i?'Changed readings':'Your test')+'</b>'+
       (i?'<div class="py-readings">'+inputs(row.inputs)+'</div>':'')+'<p class="py-compare"><span>Printed <samp>'+E(actual)+'</samp></span>'+needed+'</p><p>'+E(why)+'</p>'+
       '<small>Repair this run for practice. A new case follows.</small></div>';
   }
   return `<form class="fl-form" data-form="check" data-python-transfer novalidate>
     <div class="fl-kicker">${s.assisted?'Supported practice':audit?'Apprentice test':'Independent case'} · ${s.round+1}</div>
     <p class="fl-case">${E(t.scene)}</p>
     <div class="py-readings">${inputs(tests[0].inputs)}</div>
     ${feedback}${s.hint?'<p class="fl-clue">'+E(q.clue)+'</p>':''}
     <label for="py-rule">Build ${audit?'two lines':'one line'} · tap pieces in order</label>
     <textarea id="py-rule" rows="${audit?3:2}" readonly spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off" maxlength="320" aria-describedby="py-append py-rule-status">${E(draft.source)}</textarea>
     <div id="py-append"><code>${E(p.print)}</code> runs next. Predict and run below ↓</div>
     <div class="py-token-bank" role="group" aria-label="Python pieces">${tokens.map(button).join('')}</div>
     <div class="py-edit"><button type="button" data-edit="undo">Undo</button><button type="button" data-edit="clear">Clear</button><button type="button" data-edit="keyboard">Use keyboard</button></div>
     <fieldset><legend>${E(q.ask)}</legend>
       <div class="fl-number"><input type="text" name="q0" maxlength="32" inputmode="decimal" autocomplete="off" aria-label="Predicted value of share" aria-describedby="py-rule-status" value="${E(draft.guess)}"${attempt?' data-retry':''}><span>${E(q.unit)}</span></div>
       ${w.FieldStudio.keypad(false,true)}
     </fieldset>
     <p id="py-rule-status" class="py-rule-status" role="status" tabindex="-1"></p>
     <button type="submit" class="primary">Run Python · ${tests.length} tests</button>
     <button type="button" data-edit="stop" hidden>Stop Python</button>
     <small>One visible test and ${tests.length-1} hidden tests. A clue or correction makes this practice.</small>
     ${s.hint?'':'<button type="button" data-act="hint">Show a clue</button>'}
   </form>`;
 }
 function recoveredFields({source,guess}){
   if(!source&&!guess)return 'Your saved fields were empty.';
   // The fields can be a screen apart on a short phone. Confirm the values
   // beside the focused control. Keep the complete unmodified draft above.
   const line=source.trim().replace(/\r?\n/g,' ↵ ');
   const preview=Array.from(line);
   const example=preview.length>44?preview.slice(0,43).join('')+'…':line;
   if(!source)return 'Restored your prediction “'+guess+'”. No code was saved.';
   const restored=example?'Restored code “'+example+'”. ':'Restored a blank line. ';
   return restored+(guess?'Your prediction was “'+guess+'”.':'No prediction was saved.');
 }
 function framePrediction(form,receipt){
   if(!form||!receipt)return;
   form.classList.add('py-recovered');
   const edge=d.querySelector('.mira-dock')?.getBoundingClientRect().top||w.innerHeight;
   const bottom=form.querySelector('[name=q0]').getBoundingClientRect().bottom;
   const shift=Math.ceil(bottom-edge+9);
   // Keep the receipt and focus visible. On a very short screen the
   // receipt itself includes the prediction and the form remains scrollable.
   const first=Math.min(receipt.getBoundingClientRect().top,d.activeElement.getBoundingClientRect().top);
   if(shift>0&&shift<=first-5)w.scrollBy({top:shift,behavior:'instant'});
 }
 function transfer(host,m,db,notify,redraw){
   const form=host.querySelector('[data-python-transfer]'),find=s=>form.querySelector(s);
   const state=db.page(m),p=R.task(m,state).program;
   const code=find('#py-rule'),guess=find('[name=q0]'),message=find('.py-rule-status');
   const undo=[],run=find('[type=submit]'),stop=find('[data-edit=stop]');
   let job=null,closed=false,changed=false,saveTimer;
   const copy=recovery(db,m,p.stamp,form,e=>{
     code.value=e.source;guess.value=e.guess;changed=false;
     const restored=recoveredFields(e)+' Nothing was run or graded.';
     if(!e.source&&e.guess){
       // Put the receipt at the missing line. The readonly editor already
       // references it via aria-describedby and opens no software keyboard.
       code.before(message);message.textContent=restored;
       code.focus({preventScroll:true});code.scrollIntoView({block:'center',behavior:'instant'});
       framePrediction(form,message);
     }else status(restored);
   });
   // Mobile browsers can suspend a tab without firing pagehide.
   const background=()=>{if(d.hidden)persist()};
   function persist(){
     clearTimeout(saveTimer);
     if(!changed)return;
     const draft={type:'py-transfer-draft',stamp:p.stamp,source:code.value,guess:guess.value};
     if(copy.write(draft))changed=false;
     notify(db.issue());
   }
   function status(text,field){
     message.textContent=text;
     if(!text)return;
     if(field)field.before(message);
     else run.before(message);
     const target=field||message;
     if(field)field.setAttribute('aria-invalid','true');
     target.focus({preventScroll:true});
     target.scrollIntoView({block:'center',behavior:'instant'});
   }
   function editing(){
     copy.dismiss();
     changed=true;
     clearTimeout(saveTimer);saveTimer=setTimeout(persist,300);
     code.removeAttribute('aria-invalid');guess.removeAttribute('aria-invalid');
     status('');
   }
   function setBusy(active){
     for(const el of form.querySelectorAll('button,input,textarea'))if(el!==stop)el.disabled=active;
     stop.hidden=!active;run.hidden=active;
     if(active){stop.focus({preventScroll:true});stop.scrollIntoView({block:'nearest'})}
   }
   function change(value){
     if(value.length>320){status('Keep your program within 320 characters.');return}
     if(undo.length>=48)undo.shift();
     undo.push(code.value);code.value=value;editing();
   }
   form.oninput=editing;
   form.onclick=e=>{
     const b=e.target.closest('button');
     if(!b)return;
     if(b.dataset.digit!==undefined&&!b.closest('.mv-pad')){e.stopPropagation();keypad(b);return}
     if(!b.dataset.token&&!b.dataset.edit&&!b.dataset.act)return;
     e.stopPropagation();
     if(b===stop){
       job?.abort();job=null;setBusy(false);status('Stopped. Your draft and prediction are safe.');return;
     }
     if(job)return;
     const token=b.dataset.token;
     if(token){
       const before=code.value.trimEnd();
       const join=!before||before.endsWith('(')||token===')'?'':token.endsWith('=')?'\n':' ';
       change(before+join+token);
     }else if(b.dataset.edit==='clear')change('');
     else if(b.dataset.edit==='undo'){
       if(undo.length){code.value=undo.pop();editing()}
       else status('No earlier tap to undo. You can change the line with the keyboard.');
     }else if(b.dataset.edit==='keyboard'){
       code.readOnly=!code.readOnly;
       b.textContent=code.readOnly?'Use keyboard':'Use pieces';
       if(!code.readOnly){code.focus();code.setSelectionRange(code.value.length,code.value.length)}
     }else if(b.dataset.act==='hint'){
       persist();
       if(db.act(m,{type:'hint'})){notify(db.issue());redraw()}
       else status(db.issue()||'Open the latest lesson to continue.');
     }
   };
   form.onsubmit=async e=>{
     e.preventDefault();e.stopPropagation();
     if(closed||job)return;
     let steps;
     try{steps=T.compile(p,code.value)}
     catch(error){status(error.message,code);return}
     if(R.grade({number:0},guess.value)===null){
       status('Predict the numeric value of share before running the tests.',guess);return;
     }
     persist();
     copy.dismiss();
     const now=job=new AbortController(),answer=guess.value;
     setBusy(true);run.before(message);message.textContent='Checking your program with local Python…';
     try{
       const source=T.source(p,steps)+'\n'+p.print;
       const {results,engine}=await w.PythonRuntime.transfer(source,p,now.signal);
       if(job!==now||closed||!form.isConnected)return;
       const python={v:1,stamp:p.stamp,steps,engine,results};
       const before=w.FieldStudio.standing?.();
       if(!db.act(m,{type:'check',answers:[answer],python})){
         setBusy(false);status(db.issue()||'Change your rule or prediction before another run.');return;
       }
       // The interface moves one shared number pad between questions.
       // Re-enable it before this form hands it to the next challenge.
       setBusy(false);changed=false;
       const result=db.page(m);
       notify(db.issue());redraw();
       if(result.mastered&&!state.mastered&&!state.alternate?.mastered)
         w.FieldStudio.celebrate(host.querySelector('h2'),before,w.FieldStudio.standing?.());
       else w.VGFeel?.play(result.checks.at(-1).passed?'right':'miss');
     }catch(error){
       if(job!==now||closed)return;
       setBusy(false);status(error.code?'Python stopped early. Your work is safe. Retry when the Python files are ready.':error.message);
     }finally{if(job===now)job=null}
   };
   w.addEventListener('pagehide',persist);
   d.addEventListener('visibilitychange',background);
   return ()=>{
     d.removeEventListener('visibilitychange',background);
     closed=true;job?.abort();setBusy(false);w.removeEventListener('pagehide',persist);
     persist();copy.dismiss();form.onsubmit=form.onclick=form.oninput=null;
   };
 }
 function mount(root,course,m,notify,links){
   const db=course.db, page=()=>db.page(m), saved=()=>page().genesis||G.initial();
   const $=selector=>root.querySelector(selector);
   const last=()=>saved().history.at(-1);
   let stage=saved().stage,draft=saved().draft;
   let manual=last()?.controller.op==='python'||(!last()&&!!draft);
   let draftTimer,draftLimit;
   let controller=!manual&&last()?last().controller:{op:'fixed',value:2},fixed=controller.value??2;
   let water=stage===3?9:G.sets[stage][0][0],beds=stage===3?6:G.sets[stage][0][1];
   let view=stage===3?'transfer':'lab',completed=false,result=null,previous=null,notice='',seq=0,busy=false,job=null,closed=false;
   let closeTransfer,editing=false,hint=0,showCode=false,worked=false,otherTank=false;
   // A restored draft is inert. Only a new explicit Run may start Python.
   root.innerHTML=`<article class="fl py54" data-field="${m.id}">${links}
    <header class="py-heading"><h1>The Last Two Beds</h1><span class="py-step"></span></header>
    <div class="py-start" hidden><button type="button" data-py="aim" aria-controls="py-controls">Set dose ↓</button></div>
    <div class="py-grid"><div class="py-visual"><div class="py-scene"></div><div class="py-log"></div></div>
     <section class="py-panel">
      <div class="py-goal" id="py-goal"><strong>Goal</strong> <span></span></div>
      <div class="py-guide"><div><span class="py-star" aria-hidden="true">✦</span> Mira</div>
      <p class="py-caption" id="py-guidance" role="status" aria-live="polite" aria-atomic="true"></p></div>
      <div class="py-controls" id="py-controls"></div><div class="py-feedback" role="alert"></div></section></div></article>`;
   const area=$('.py54'),scene=w.SprigScene.mount($('.py-scene'),{water,beds,onGauge:key=>{
     if(busy||view!=='lab'||completed)return;
     if(stage===3){$('[data-reading="'+key+'"]').focus();return}
     link(key);
   }});
   // Keep the starting amount visible as the gauge falls. Receipts use
   // their own live region, so a dose never replaces or rereads the task.
   const goal=$('#py-goal'),intro=$('.py-start'),guide=$('.py-guide');
   const shortView=w.matchMedia('(max-width:780px), (max-height:480px)');
   const stamp=d.createElement('div');
   stamp.className='py-last-run';
   stamp.hidden=true;
   $('.sg-values').before(stamp);
   // The same plants in words, for a reader who cannot see them. Read the
   // state each bed is drawn in, so a pour, stop or replay cannot disagree.
   const plants=d.createElement('p'),beside=$('.sg-values');
   plants.className='py-plants';
   beside.after(plants);
   const describe=()=>{
     const text=G.plants(Array.from(beside.querySelectorAll('[data-state]'),li=>li.dataset.state));
     if(plants.textContent!==text)plants.textContent=text;
   };
   const watch=new MutationObserver(describe);
   watch.observe(beside,{childList:true,subtree:true,attributes:true,attributeFilter:['data-state']});
   describe();
   function placeGoal(){
     // Move the one labelled task. Never duplicate it for screen readers.
     const first=shortView.matches&&!editing&&view==='lab'&&stage===0&&!result&&!busy&&!completed;
     if(first&&!intro.contains(goal))intro.prepend(goal);
     else if(!first&&intro.contains(goal))guide.before(goal);
     intro.hidden=!first;
   }
   function frameEditor(){
     if(!shortView.matches||view!=='lab'||busy)return;
     const panel=$('.py-panel');
     if(!panel||!panel.contains(goal))return;
     const top=goal.getBoundingClientRect().top;
     const dock=d.querySelector('.mira-dock')?.getBoundingClientRect().top||w.innerHeight;
     const action=$('[data-py="run"]');
     if(top<0||action?.getBoundingClientRect().bottom>dock-8)
       panel.scrollIntoView({block:'start',behavior:'instant'});
   }
   // Keep the action in place. The tank can be empty before the last
   // receipt settles, when Stop still cancels and restores the whole run.
   function stopLabel(dose,empty=false){
     const stop=$('[data-py="stop"]');
     if(!stop)return;
     const value=fmt(dose);
     const text=empty?'Stop & reset':value.length<=6?'Stop · '+value+' L per bed':'Stop';
     if(stop.textContent!=='■ '+text)stop.textContent='■ '+text;
   }
   function receipt(r){
     stamp.textContent=r?'Last run · '+fmt(r.dose)+' L requested per bed':'';
     stamp.hidden=!r;
   }
   const readings=msg=>E(msg).replace(/\b(\d+(?:\.\d+)? (?:mL|L))\b/g,'<bdi>$1</bdi>');
   function showGoal(total,count){
     const instruction=!count?'Open a bed before sharing the water.':
       !total?'Refill the tank before watering.':
       count===1?'Give all '+fmt(total)+' L to the only bed.':
       'Share all '+fmt(total)+' L equally among '+count+' beds.';
     goal.querySelector('span').innerHTML=readings(instruction);
   }
   function resetTank(total,count){
     receipt(null);
     showGoal(total,count);
     scene.reset(total,count);
   }
   showGoal(water,beds);
   function say(msg){$('.py-caption').innerHTML=readings(msg)}
   function issue(msg=''){$('.py-feedback').textContent=msg;notify(db.issue())}
   function act(e){
     const ok=db.act(m,e);
     if(!ok)issue(db.issue()||'Check your answer or reload your most recent notes.');
     else notify(db.issue());
     return ok;
   }
   const copy=recovery(db,m,'',$('.py-controls'),e=>{
     if(e.type==='restored-trial'){
       stage=saved().stage;draft=saved().draft;completed=false;
       openTransfer(e);return;
     }
     draft=e.source;manual=true;notice='Draft restored. Check it before you run Python.';
     draw('write');$('#py-source')?.focus({preventScroll:true});
   });
   function persist(){
     clearTimeout(draftTimer);clearTimeout(draftLimit);draftLimit=undefined;
     if(saved().draft!==draft&&(!page().prediction||page().genesis)){
       if(!copy.write({type:'py-draft',source:draft}))issue(db.issue()||'Your draft could not be saved. Keep a copy of your line.');
       else notify(db.issue());
     }
   }
   // At large text sizes a tool group can wrap to several lines. Put the
   // break between those lines, without hiding any tools or moving the goal.
   function frameTools(edge){
     const tools=Array.from(area.querySelectorAll('.py-tools button'));
     for(const b of tools)b.style.removeProperty('margin-top');
     if(!shortView.matches&&w.innerHeight>480)return;
     const boxes=tools.map(b=>b.getBoundingClientRect());
     const cut=boxes.find(r=>r.top<edge&&r.bottom>edge-4);
     if(!cut)return;
     boxes.forEach((r,i)=>{
       if(r.top<cut.bottom&&r.bottom>cut.top)tools[i].style.marginTop=Math.ceil(edge-r.top)+'px';
     });
   }
   // Keep an edited operator and its action visible together. Draft restore
   // first lets the Journal reinstate its own focus and scroll position.
   function revealAction(action,anchor=action){
     if(!action)return;
     const frame=()=>{
       if(closed||!action.isConnected||d.querySelector('dialog[open]'))return;
       if(anchor&&d.activeElement!==anchor)return;
       const dock=d.querySelector('.mira-dock')?.getBoundingClientRect();
       if(!dock?.height)return;
       const box=action.getBoundingClientRect(),edge=Math.min(w.innerHeight,dock.top),bottom=edge-11;
       const dy=Math.ceil(box.bottom-bottom);
       // A portrait scroll offset can put the diagnosis above a landscape
       // viewport even though the focused retry button is already visible.
       const retry=action.dataset.py==='run'&&action.closest('.py-retry');
       const start=retry&&[goal,guide].map(el=>el.getBoundingClientRect().top)
         .find(top=>box.bottom-top<=bottom-6);
       if(typeof start==='number'&&start<6){
         w.scrollBy({top:Math.max(dy,Math.floor(start-6)),behavior:'instant'});
       }else if(dy>0&&box.height<=bottom){
         // Do not scroll a focused operator out of view on a very short screen.
         const move=anchor&&anchor!==action?Math.min(dy,Math.max(0,Math.floor(anchor.getBoundingClientRect().top))):dy;
         if(move)w.scrollBy({top:move,behavior:'instant'});
       }else if(box.top<0&&anchor===action)action.scrollIntoView({block:'nearest',behavior:'instant'});
       if(action.dataset.py==='run')frameTools(edge);
     };
     // When Stop is replaced with the dose controls, frame the retry before
     // the first paint. Deferring here briefly hid the gauges under the dock.
     if(anchor===action&&action.dataset.py==='run'&&area.classList.contains('py-shortfall')&&
        w.innerWidth>=568&&w.innerHeight<=350)frame();
     else w.requestAnimationFrame(frame);
   }
   const focus=name=>{
     const t=$('[data-py="'+name+'"]');
     if(!t)return;
     t.focus({preventScroll:true});
     if(name==='run'||name==='next')revealAction(t);
     else revealEditedAction(t);
   };
   function revealEditedAction(t){
     if(t.matches('[data-op]')||['swap','plus','minus','fixed'].includes(t.dataset.py))
       revealAction($('[data-py="run"]'),t);
   }
   // Recheck only the active controls on a rotation. Never move focus.
   function framePour(){
     if(closed)return;
     placeGoal();
     if(!busy){
       const t=d.activeElement;
       if(!area.contains(t))return;
       if(t.matches('[data-py="run"],[data-py="next"]'))revealAction(t);
       else revealEditedAction(t);
       return;
     }
     const stop=$('[data-py="stop"]'),box=stop?.getBoundingClientRect();
     if(!box)return;
     // The viewport includes the fixed dock. Check the focused button after
     // the scene, the current dose and the new caption settle on this frame.
     revealAction(stop);
     const sceneBox=$('.py-scene').getBoundingClientRect();
     const title=$('.py-heading'),top=title.getBoundingClientRect().top;
     // On a rotated phone the buttons can fit but the taller column of
     // readings can still fall under the dock. Frame the whole experiment.
     if(w.innerHeight<=480&&sceneBox.right<=box.left){
       const dock=d.querySelector('.mira-dock')?.getBoundingClientRect();
       const edge=dock?.height?Math.min(dock.top,w.innerHeight):w.innerHeight;
       if(top<0||sceneBox.bottom>edge)title.scrollIntoView({block:'start',behavior:'instant'});
       return;
     }
     const dock=d.querySelector('.mira-dock')?.getBoundingClientRect();
     const edge=(dock?.height?Math.min(dock.top,w.innerHeight):w.innerHeight)-11;
     const bottom=Math.max(box.bottom,sceneBox.bottom);
     if(top>=0&&bottom<=edge)return;
     const target=bottom-top<=edge?title:bottom-sceneBox.top<=edge?$('.py-scene'):stop;
     target.scrollIntoView({block:target===stop?'nearest':'start',behavior:'instant'});
   }
   w.addEventListener('resize',framePour);
   function prepareTank(){
     if(!otherTank)return;
     otherTank=false;
     resetTank(water,beds);
   }
   function link(key){
     editing=true;
     prepareTank();
     manual=false;
     controller={op:controller.op==='fixed'?'':controller.op,left:key,right:key==='water'?'beds':'water'};
     notice=controller.op?'Your rule reads '+G.expr(controller)+'.':'';
     draw();frameEditor();
     const op=$('[data-op][aria-pressed=true]')||$('[data-op]');
     op.focus({preventScroll:true});revealAction($('[data-py="run"]'),op);
   }
   function expression(tank={water,beds}){
     const inputs=`water = ${tank.water}\nbeds = ${tank.beds}`;
     return `${inputs}\ndose = ${G.expr(controller)}\nprint(dose)`;
   }
   function codeReceipt(){
     // Success shows the last tank. Never substitute the starting example.
     const r=result.at(-1);
     const source=manual?`water = ${r.water}\nbeds = ${r.beds}\n${draft}`:expression(r);
     const label=result.length>1?'Test '+result.length+' of '+result.length:'Completed run';
     return `<div class="py-box py-proof"><b>${label}</b><pre>${E(source)}</pre>
       <p>Printed dose · <samp>${E(fmt(r.dose))}</samp> L per bed</p></div>`;
   }
   function refill(){
     if(!result)return '';
     const batch=stage<2&&result.length>1;
     const [amount,count]=stage===2?G.sets[2][0]:[water,beds];
     const title=stage===2?'Next series starts with':'Next run';
     return `<div class="py-refill${batch?' py-next-tank':''}"${batch?' id="py-next-tank"':''}>${title} · ${amount} L · ${count} beds</div>`;
   }
   function builder(){
     const c=controller;
     const testNumber=stage===2?1+G.sets[2].findIndex(([w,n])=>water===w&&beds===n):0;
     const heading=testNumber?'Test '+testNumber+' inputs':result?.length>1?'Starting values':'Next run';
     if(manual)return `<div class="py-box py-editor">
        <div class="py-row"><b>Write Python</b>${btn('visual','Use controls')}</div>
        <small>${testNumber?heading+' · all tests run':result?.length>1?'Starting inputs':'Starting inputs · next run'}</small><pre>water = ${water}\nbeds = ${beds}</pre>
        <label for="py-source">Your program · Python 3</label>
        <textarea id="py-source" rows="4" maxlength="2048" spellcheck="false" autocorrect="off" autocapitalize="off" placeholder="# Print one number for each dose">${E(draft)}</textarea>
        <div class="py-row">${btn('scaffold','Use a starter')}${btn('blank','Start blank')}</div>
        <small>Use numbers, names, arithmetic and one print call. Runs stay on this device.</small>
        <details><summary>How do I write a rule?</summary>
          <p>A name holds a value. In <code>extra = water + 1</code>, Python adds one to the current reading and stores the result in <code>extra</code>. Try <code>print(extra)</code> to see it.</p>
          <p>Whole numbers like 4 are integers. Values like 2.5 are floats. Use +, -, * or / to calculate a number. Both inputs refresh each time you run.</p>
        </details></div>`;
     if(c.op==='fixed')return `<div class="py-box">
        <div class="py-row"><b>Water per bed</b>${btn('link',icon('rule')+' Use a rule')}</div>
        <div class="py-row py-dose">${btn('minus','−','py-key','Decrease dose by half a liter')}<output>${fmt(fixed)} <small>L</small></output>${btn('plus','+','py-key','Increase dose by half a liter')}</div></div>`;
     const item=k=>`<span role="group" aria-label="${k==='water'?'Starting water '+water+' L':'Beds '+beds}">${k}<strong>${k==='water'?water+' L':beds}</strong></span>`;
     return `<div class="py-box"><div class="py-row"><b>${heading}</b>${btn('fixed','Use a fixed dose')}</div>
       <div class="py-operands">${item(c.left)}${btn('swap',icon('swap'),'py-key','Swap inputs')}${item(c.right)}</div>
       <div class="py-ops">${Object.entries(ops).map(([op,label],i)=>`<button data-op="${op}" aria-label="${['Add','Subtract','Multiply','Divide'][i]}" aria-pressed="${op===c.op}">${label}</button>`).join('')}</div></div>`;
   }
   function freeInputs(){
     const choose=(key,label,n,max)=>`<label>${label}<select data-reading="${key}">${Array.from({length:max+1},(_,i)=>`<option ${i===n?'selected':''}>${i}</option>`).join('')}</select></label>`;
     return `<div class="py-free">${choose('water','Tank (L)',water,24)}${choose('beds','Beds',beds,6)}</div>`;
   }
   function evidence(){
     const log=$('.py-log');
     if(view!=='lab'){log.innerHTML='';return}
     const history=saved().history;
     const entries=[...(previous?[previous]:[]),...(result?[result]:[])];
     const measure=r=>{
       const labels=G.labels(r),rule=r.rule===String(r.dose)?'':E(r.rule)+' · ';
       const dry=r.deliveries.findIndex(x=>x===0);
       const outcome=r.success?'Shared equally':dry<0?'':dry===r.beds-1?'Bed '+r.beds+' stayed dry':
         'Beds '+(dry+1)+'–'+r.beds+' stayed dry';
       // Preserve the full precision of near misses without breaking a
       // decimal across multiple lines in a narrow bed column.
       const amounts=!r.beds?'No active beds':labels.some(x=>x.length>5)?
         'Delivered in bed order · '+E(labels.join(' · '))+' L':
         '<div class="py-deliveries">'+labels.map((x,i)=>
           `<span><small>Bed ${i+1}</small>${E(x)} L</span>`).join('')+'</div>';
       return `<li class="py-measure"><b>${r.water} L · ${r.beds} beds · ${rule}${E(fmt(r.dose))} L per bed requested</b>
         <div>${amounts}</div>${outcome?outcome+' · ':''}${E(fmt(r.remaining))} L left</li>`;
     };
     log.innerHTML=(entries.length?`<details class="py-report" ${previous||result.length>1?'open':''}><summary>Compare runs</summary><ol>${entries.flat().map(measure).join('')}</ol></details>`:'')+
        (history.length?`<details class="py-report"><summary>Logbook · ${history.length} ${history.length===1?'run':'runs'}</summary><ol>${history.slice(-8).flatMap(h=>h.runs).map(measure).join('')}</ol></details>`:'');
   }
   // The transfer unlocks only after two real runs with a prediction.
   // Touch and keyboard build ordinary, readable Python. Stored source is inert.
   let trial=null,op='',term='',forecast=null,printed=null;
   function needsPython(){
     const proof=saved().proof;
     return proof&&proof.round<2;
   }
   function openTransfer(restored=false){
     view='transfer';notice='';draw();
     if(restored)say('Step 6 · '+recoveredFields(restored)+' Nothing was run or graded.');
     $('.py-panel').scrollIntoView({block:'start',behavior:'instant'});
     $('.py-controls').querySelector('input,button')?.focus({preventScroll:true});
     if(restored&&restored.guess)framePrediction($('[data-python-transfer]'),$('.py-caption'));
   }
   function beginTrial(scroll=true){
     if(!needsPython()){openTransfer();return}
     view='trace';completed=false;otherTank=false;
     trial=G.challenge(saved().proof);printed=null;forecast=null;notice='';
     op=trial.round?'/':'';term=trial.round?'beds':'';
     resetTank(trial.water,trial.beds);
     draw();
     if(scroll){
       $('.py-panel').scrollIntoView({block:'start',behavior:'instant'});
       $('.py-compose button')?.focus({preventScroll:true});
     }
   }
   // Python 3 true division returns a float even for an exact share.
   const displayOutput=x=>op==='/'&&Number.isInteger(x)?x.toFixed(1):String(x);
   function programPanel(){
     const {water:a,beds:b,round}=trial,source=G.program(op,term);
     const code=source||'dose = water '+(op||'□')+' '+(term||'□')+'\nprint(dose)';
     const snippet=`<div class="py-snippet"><code>water = ${a}<br>beds = ${b}</code><pre>${E(code)}</pre></div>`;
     if(printed){
       return `<div class="py-compose">${snippet}
         <div class="py-output"><b>Python ${E(printed.engine)}</b>
           <span>Your prediction <samp>${displayOutput(printed.guess)}</samp></span>
           <span>Printed <samp>${displayOutput(printed.printed)}</samp></span></div>
         ${btn('trace-next',!printed.correct?'Try a new tank →':round?'Try it on your own →':'Change both inputs →','py-main')}</div>`;
     }
     const choice=(slot,value,label,selected,spoken)=>`<button type="button" data-pick="${slot}" value="${value}" aria-pressed="${value===selected}"${spoken?' aria-label="'+spoken+'"':''}>${label}</button>`;
     const group=(legend,items)=>`<fieldset><legend>${legend}</legend><div>${items.join('')}</div></fieldset>`;
     return `<div class="py-compose">${snippet}
       ${round?'':group('Operation',['+','-','*','/'].map((x,i)=>choice('op',x,x,op,['Add','Subtract','Multiply','Divide'][i])))+
         group('Second value',['water','beds'].map(x=>choice('name',x,x,term)))}
       ${source?group('What will print(dose) show?',G.predictions(trial,term).map(x=>choice('guess',x,displayOutput(x),forecast))):''}
       ${forecast!==null?btn('execute','Run Python with Sprig','py-main'):''}</div>`;
   }
   function traceMessage(){
     if(printed){
       if(!printed.equal)return (printed.guess===printed.printed?'You predicted the output correctly. ':'That line printed '+displayOutput(printed.printed)+'. ')+
         (printed.printed*trial.beds>trial.water?'The tank ran dry too soon.':'There was water left over.')+
         (term==='water'?' Which name counts the beds?':' Which operation gives each bed an equal share of all the water?');
       if(!printed.correct)return 'Your rule shared every drop. It printed '+displayOutput(printed.printed)+', while you predicted '+displayOutput(printed.guess)+'. Try the division with fresh readings.';
       return trial.round?'Both predictions matched. The / operator gives a decimal result, even for whole liters. Try the idea elsewhere.':'You predicted '+displayOutput(printed.printed)+' L per bed. Keep that line and change both inputs.';
     }
     if(trial.round)return 'Same program, new readings. Predict what the line will print this time.';
     if(!op||!term)return 'Build one line. The = sign saves the result as dose. Choose an operation and a second value.';
     return 'Read your line. Predict the number print(dose) will show before Sprig pours.';
   }
   function drawTrial(){
     const panel=$('.py-controls');
     area.classList.remove('py-exam');goal.hidden=false;placeGoal();
     $('.py-log').replaceChildren();
     area.querySelectorAll('.sg-gauge').forEach(b=>b.disabled=true);
     $('.py-step').textContent='Step '+(trial.round+4)+' of 6 · Python';
     say(notice||traceMessage());
     panel.innerHTML=busy?btn('stop','■  Stop','py-stop'):programPanel();
     if(busy){
       $('[data-py="stop"]').setAttribute('aria-describedby',goal.id);
       focus('stop');
     }
   }
   function pick(b){
     const value=b.value;
     if(b.dataset.pick==='guess')forecast=Number(value);
     else{
       if(b.dataset.pick==='name')term=value;
       if(b.dataset.pick==='op')op=value;
       forecast=null;
     }
     notice='';drawTrial();
     const chosen=$('[data-pick="'+b.dataset.pick+'"][aria-pressed=true]');
     chosen?.focus({preventScroll:true});
     const run=$('[data-py="execute"]');
     if(run)revealAction(run,chosen);
     else if(op&&term)revealAction($('[data-pick="guess"]'),chosen);
   }
   async function execute(){
     const source=G.program(op,term);
     if(!source||printed||forecast===null||view!=='trace'||busy)return;
     const id=++seq,signal=(job=new AbortController()).signal;
     const active=()=>id===seq&&!closed&&!signal.aborted;
     const {water:a,beds:b}=trial;
     busy=true;notice='Running your assignment in local Python…';drawTrial();framePour();
     try{
       const {doses,engine}=await w.PythonRuntime.run(source,[[a,b]],signal);
       if(!active())return;
       const dose=doses[0],run=A.run({water:a,beds:b,dose,rule:source,assistance:'Built in Python'});
       say('Python printed '+displayOutput(dose)+'. Watch how far the water goes.');
       framePour();
       stopLabel(dose);
       const finish=await scene.play(run.events,e=>{
         if(active()){
           stopLabel(dose,e.after===0);
           say('Bed '+(e.index+1)+' received '+fmt(e.amount)+' L.');
         }
       },run.success,dose);
       if(!active()||!finish)return;
       if(!act({type:'py-proof',version:1,...trial,op,name:term,guess:forecast,printed:dose,engine}))
         throw Error(db.issue()||'The readings changed. Try again.');
       printed=saved().proof.runs.at(-1);receipt(run);notice='';
       w.VGFeel?.play(printed.correct?'right':'miss');
     }catch(e){
       if(!active())return;
       resetTank(a,b);
       const reason=e.code==='execution'?'Python stopped early. ':e.code==='startup'?'Python could not start. ':'';
       notice=reason+'Your prediction is safe. Try again.';
       if(e.code==='execution')issue('Python did not finish. You can retry here without changing your answer.');
       else if(e.code==='startup')issue('Local Python could not start. You can retry here.');
       else issue(e.message);
     }finally{
       if(active()){
         busy=false;drawTrial();
         const target=$(printed?'[data-py="trace-next"]':'[data-py="execute"]');
         target?.focus({preventScroll:true});
         if(target)revealAction(target);
       }
     }
   }
   function transferHtml(){
     const s=page(),done=s.phase==='done';
     if(done){
       const next=course.next();
       return `<h2>★ Discovery earned</h2>
        <p>${E(R.task(m,s.checks.at(-1)).questions.map(q=>q.why).join(' '))}</p>
        <p>${s.recalls?'Review complete. ':''}Return to test your rule again on ${new Date(s.due).toLocaleDateString()}.</p>
        <a class="primary" href="${next?'#study/'+next.id:'#world/U06-P01'}">${next?'Continue · '+E(w.FieldStudio.title(next.m)):'Back to Python'} →</a>
        <div class="py-row">${btn('free','Free play')}${btn('practice','Fresh challenge')}</div>`;
     }
     return `<div class="fl-panel">${w.FieldStudio.assessment(m,s)}</div>${btn('free','Free play')}${!s.assisted&&!s.passed?'<small>Using the lab now makes this practice. A fresh case follows.</small>':''}`;
   }
   function draw(target){
     if(closed)return;
     closeTransfer?.();closeTransfer=null;
     if(view==='trace'){drawTrial();return}
     const lab=view==='lab',free=stage===3;
     const incomplete=lab&&!busy&&!completed&&!manual&&!controller.op;
     $('.py-panel').classList.toggle('py-retry',lab&&!busy&&!completed&&!manual&&
       stage<2&&controller.op==='fixed'&&result?.length===1);
     area.classList.toggle('py-shortfall',lab&&!busy&&!completed&&!manual&&stage===1&&
       controller.op==='fixed'&&result?.length===1&&result[0].deliveries.some(v=>v===0));
     area.classList.toggle('py-exam',!lab);
     area.classList.toggle('py-reward',!lab&&page().phase==='done');
     if(!lab){
       // Restore a verified pour on direct entry, on return from free play
       // and at the star. A held-out trial can have different bed counts.
       const trial=saved().proof?.runs.at(-1),run=last()?.runs.at(-1);
       if(trial?.correct)scene.reset(0,Array(trial.beds).fill(trial.printed),true,trial.printed);
       else if(run?.success)scene.reset(run.remaining,run.deliveries,true,run.dose);
     }
     goal.hidden=!lab;
     placeGoal();
     if(busy||!lab)receipt(null);
     area.querySelectorAll('.sg-gauge').forEach(b=>b.disabled=busy||!lab||completed);
     $('.py-step').textContent=!lab?(page().phase==='done'?'★ Discovered':page().mastered?'Fresh challenge':'Step 6 of 6 · On your own'):free?'Free play':'Step '+(stage+1)+' of 6';
     say(!lab?(page().phase==='done'?'You adapted a rule and proved it in a new setting.':'Build a new rule and predict what it prints. I’ll change the inputs to test your code.'):incomplete?'Choose an operation to test your rule.':notice||prompts[stage]);
     const controls=$('.py-controls');
     if(!lab){
       controls.innerHTML=transferHtml();
       if(controls.querySelector('[data-python-transfer]'))closeTransfer=transfer(controls,m,db,notify,()=>{
         draw();
         const target=$('.py-trace-note,.py-controls h2,.py-controls .fl-clue')||$('.py-panel');
         target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
       });
     }
     else if(busy)controls.innerHTML=btn('stop','■  Stop','py-stop');
     else if(completed)controls.innerHTML=`${btn('next',stage===0?'Open two more beds →':stage===1?'Test on new readings →':'Build one Python line →','py-main')}
        <div class="py-row">${btn('replay',icon('replay')+' Replay')}${btn('codeReview',showCode?'Hide Python':'See Python')}${stage===2?btn('free','Free play'):''}</div>${showCode?codeReceipt():''}`;
     else controls.innerHTML=`${free?freeInputs():''}${refill()}${builder()}
        ${btn('run',icon(incomplete?'lock':'drop')+(manual?' Run Python':stage===2?' Test my rule':' Water beds'),'py-main')}
        <div class="py-row py-tools">${!manual?btn('code',icon('code')+(showCode?' Hide Python':' See Python')):''}
          ${stage<2?btn('all','Test all tanks'):''}${btn('hint',icon('idea')+' Hint')}${result?btn('replay',icon('replay')+' Replay'):''}</div>
        ${hint?'<p class="py-note">'+E(hints[hint-1])+'</p>':''}
        ${showCode&&!manual?`<div class="py-box"><small>Your controls in Python</small><pre>${controller.op?E(expression()):'Choose an operation first.'}</pre>
          <p>Each name stores a value. The right side of = is calculated first. print shows the result.</p></div>`:''}
        <div class="py-row py-tools">${manual?'':btn('write','Write Python')}${btn('example',worked?'Hide example':'Worked example')}</div>
        ${worked?`<div class="py-box"><small>12 L shared between four beds</small><pre>water = 12\nbeds = 4\ndose = water / beds\nprint(dose)</pre><p>The / operator divides. A printout of 3.0 means three liters per bed.</p></div>`:''}
        ${free?btn('transfer',needsPython()?'Build one Python line →':'Return to my study →'):''}`;
     if(busy)$('[data-py="stop"]').setAttribute('aria-describedby',goal.id);
     if(lab&&!busy&&!completed)$('[data-py="run"]').setAttribute('aria-describedby',$('.py-next-tank')?.id||goal.id);
     for(const b of controls.querySelectorAll('.py-dose button,[data-op],[data-py="all"],[data-py="swap"]'))
       b.setAttribute('aria-describedby',goal.id+' py-guidance');
     if(incomplete)for(const b of controls.querySelectorAll('[data-py="run"],[data-py="all"]')){
       b.disabled=true;
       b.setAttribute('aria-describedby',goal.id+' py-guidance');
     }
     evidence();
     if(target)focus(target);
   }
   function diagnosis(r){
     if(!r.beds)return 'No beds are active. Open a bed before you share the water.';
     if(!r.water)return 'The tank is empty. Refill it before trying another dose.';
     if(r.success)return 'Each bed got '+fmt(r.dose)+' L. The tank is empty.';
     if(r.remaining)return 'Each bed got '+fmt(r.dose)+' L, but '+fmt(r.remaining)+' L stayed in the tank. What could you change?';
     const close=G.shortfall(r);
     if(close)return close+' The badges round to two decimals. Compare the full readings below.';
     const dry=r.deliveries.filter(x=>x===0).length;
     if(stage===1&&dry&&dry<r.beds){
       const outcome=dry===1?'Bed '+r.beds+' stayed dry. ':dry+' beds stayed dry. ';
       return outcome+fmt(r.water)+' L ran out after bed '+(r.beds-dry)+'. What stayed fixed?';
     }
     return (dry?(dry===1?'Bed '+r.beds+' stayed dry. ':dry+' beds stayed dry. '):'The last bed only got '+fmt(r.deliveries.at(-1))+' L. ')+
       (stage===1?'What stayed fixed when we opened two more beds?':'The tank ran out early. Check your dose.');
   }
   function restoreScene(){
     // Keep the discussed tank on screen on completion, replay, a stopped
     // retry or an invalid program. Retain every test in the comparison.
     const r=result?.find(run=>!run.success)||result?.at(-1);
     if(!r){resetTank(water,beds);return}
     // A displayed failed batch member is evidence. It must never become
     // the input to the next single-stage controller or Python preview.
     // Stage 3 always runs the whole set. Keep the selected example of
     // the failed test, explicitly numbered, available for a new prediction.
     if(stage===2){water=r.water;beds=r.beds}
     otherTank=r.water!==water||r.beds!==beds;
     showGoal(r.water,r.beds);
     scene.reset(r.remaining,r.deliveries,r.success,r.dose);
     receipt(r);
   }
   function stop(){
     ++seq;job?.abort();scene.stop();busy=false;
     if(view==='trace'){
       resetTank(trial.water,trial.beds);notice='Stopped. Your line and prediction are safe.';
       drawTrial();focus('execute');revealAction($('[data-py="execute"]'));return;
     }
     restoreScene();
     notice='Stopped. Your last readings and draft are safe.';draw(completed?'next':'run');
   }
   async function run(replay=false,all=false){
     if(busy||closed||replay&&!result)return;
     issue();
     if(!replay&&!manual&&!controller.op){
       editing=true;
       notice='Choose an operation first.';
       draw();frameEditor();
       const first=$('[data-op]');
       first.focus({preventScroll:true});revealAction(first);
       return;
     }
     persist();
     const id=++seq,inputs=all?G.sets.flat():stage===3?[[water,beds]]:G.sets[stage],attempt=saved().history.length;
     const c=manual?{op:'python',source:draft}:controller;
     const signal=(job=new AbortController()).signal;
     const active=()=>id===seq&&!closed&&!signal.aborted;
     copy.dismiss();
     busy=true;notice=replay?'Replaying saved measurements…':manual?'Starting local Python…':'Sprig is checking the tank…';draw('stop');
     framePour();
     try{
       let runs=result,doses;
       if(!replay){
         if(manual&&!draft.trim())throw Error('Write a program or choose a starter first.');
         doses=manual?(await w.PythonRuntime.run(draft,inputs,signal)).doses:inputs.map(([a,b])=>A.evaluate(c,a,b));
         if(!active())return;
         runs=G.build(c,inputs,doses,saved().help);
       }
       // A single batch tests the rule without requiring five animations.
       const showcase=all?[runs.find(r=>!r.success)||runs.at(-1)]:runs;
       for(const r of showcase){
         if(!active())return;
         resetTank(r.water,r.beds);
         const dose=fmt(r.dose)+' L requested per bed.';
         say(runs.length>1?'Testing '+r.water+' L across '+r.beds+' beds · '+dose:(replay?'Replay · ':'')+dose);
         stopLabel(r.dose);
         const playing=scene.play(r.events,e=>{
           if(active()){
             stopLabel(r.dose,e.after===0);
             say('Bed '+(e.index+1)+' received '+fmt(e.amount)+' L.');
           }
         },r.success,r.dose);
         // The number of beds and reserved delivery note affect camera fit.
         framePour();
         if(!await playing||!active())return;
       }
       if(!active())return;
       if(!replay){
         if(stage<3&&!act({type:'allocation',version:3,all,stage,attempt,controller:c,doses}))throw Error(db.issue()||'The readings changed. Try the current test again.');
         previous=result||previous;result=runs;
         completed=stage<3&&runs.every(r=>r.success);
         if(all&&completed)stage=2;
       }
       const failed=runs.find(r=>!r.success);
       const tank=failed&&runs.length>1?'Test '+(runs.indexOf(failed)+1)+' · '+fmt(failed.water)+' L across '+failed.beds+' beds. ':'';
       otherTank=false;
       if(tank)restoreScene();
       else receipt(failed||runs.at(-1));
       notice=(replay?'Replay · '+fmt((failed||runs.at(-1)).dose)+' L per bed · ':'')+tank+(failed?diagnosis(failed):runs.length>1?'One rule worked for all '+runs.length+' tanks. You unlocked free play.':diagnosis(runs[0]));
       if(!replay)w.VGFeel?.play(failed?'miss':'right');
     }catch(e){
       if(!active())return;
       restoreScene();notice=e.message;issue();original($('.py-feedback'),e);
       // The reason belongs with Mira, including when a long draft or
       // worked example would push the lower feedback area below the dock.
       w.requestAnimationFrame(()=>{
         if(!closed&&notice===e.message&&!busy)guide.scrollIntoView({block:'center',behavior:'instant'});
       });
     }finally{
       if(active()){busy=false;draw(completed?'next':'run')}
     }
   }
   function start(n){
     stage=n;view='lab';completed=false;otherTank=false;previous=result;result=null;notice='';hint=0;worked=false;
     if(n===3){water=9;beds=6}else [water,beds]=G.sets[n][0];
     if(n===1&&controller.op==='fixed'&&!manual)
       notice='You used '+fmt(fixed)+' L per bed. What will happen with six beds?';
     resetTank(water,beds);draw('run');frameEditor();
   }
   area.oninput=e=>{
     if(e.target.id!=='py-source'||busy||closed)return;
     copy.dismiss();
     prepareTank();
     const next=e.target.value,bulk=Math.abs(next.length-draft.length)>1;
     draft=next;
     // The editor can stay focused until Android terminates Chrome. Commit
     // pasted programs now, short edits on pause and long typing in batches.
     if(bulk&&!e.isComposing){persist();return}
     clearTimeout(draftTimer);
     draftTimer=setTimeout(persist,250);
     draftLimit??=setTimeout(persist,1800);
   };
   area.onchange=e=>{
     const key=e.target.dataset.reading;
     if(key&&!busy){
       issue();
       if(key==='water')water=+e.target.value;else beds=+e.target.value;
       previous=result;result=null;resetTank(water,beds);notice='';draw();$('[data-reading="'+key+'"]').focus({preventScroll:true});
     }else if(e.target.id==='py-source')persist();
   };
   area.onsubmit=e=>{
     e.preventDefault();
     if(view!=='transfer'||e.target.matches('[data-python-transfer]'))return;
     const answers=w.FieldStudio.answers(e.target,R.task(m,page()));
     if(!answers)return;
     if(act({type:'check',answers})){
       issue();w.VGFeel?.play(page().checks.at(-1).passed?'right':'miss');draw();
       $('.py-panel').scrollIntoView({block:'nearest'});
     }
   };
   area.onclick=e=>{
     const b=e.target.closest('button');if(!b)return;
     if(keypad(b))return;
     const k=b.dataset.py;
     if(busy){if(k==='stop')stop();return}
     issue();
     if(view==='trace'){
       if(b.dataset.pick)pick(b);
       else if(k==='execute')execute();
       else if(k==='trace-next')beginTrial();
       return;
     }
     if(b.dataset.act||k==='practice'){
       const type=b.dataset.act||'practice';
       const chosen=Array.from(area.querySelectorAll('[data-form=check] input:checked'),el=>[el.name,el.value]);
       if(act({type})){
         draw();
         if(type==='hint')for(const [name,value] of chosen){
           const input=area.querySelector('[name="'+name+'"][value="'+value+'"]');if(input)input.checked=true;
         }
         $('.py-controls').querySelector('input,button')?.focus({preventScroll:true});
       }
       return;
     }
     if(k==='aim'||k==='plus'||k==='minus'||k==='write'||k==='code')editing=true;
     if(b.dataset.op||['plus','minus','swap','fixed','visual','write','code','scaffold','blank'].includes(k))prepareTank();
     if(b.dataset.op){
       controller={...controller,op:b.dataset.op};notice='Your rule reads '+G.expr(controller)+'. What dose do you expect?';draw();
       const op=$('[data-op="'+controller.op+'"]');
       op.focus({preventScroll:true});revealAction($('[data-py="run"]'),op);return;
     }
     if(!k)return;
     switch(k){
       case 'aim':{
         const input=$('#py-source')||$('[data-py="plus"]')||$('.py-ops [aria-pressed=true]')||$('[data-py="swap"]');
         if(input){
           placeGoal();
           input.focus({preventScroll:true});
           $('.py-panel').scrollIntoView({block:'start',behavior:'instant'});
           revealAction($('[data-py="run"]'),input);
         }
         return;
       }
       case 'link':link('water');return;
       case 'fixed':controller={op:'fixed',value:fixed};notice='';break;
       case 'plus':case 'minus':
         fixed=Math.max(0,Math.min(24,fixed+(k==='plus'?.5:-.5)));controller={op:'fixed',value:fixed};notice='';break;
       case 'swap':controller={...controller,left:controller.right,right:controller.left};notice='Inputs swapped. Which quantity should come first?';break;
       case 'run':run();return;
       case 'all':run(false,true);return;
       case 'replay':run(true);return;
       case 'next':if(stage<2)start(stage+1);else beginTrial();return;
       case 'codeReview':showCode=!showCode;break;
       case 'code':showCode=!showCode;break;
       case 'write':manual=true;notice='I supply water and beds. Write the calculation and print one dose.';break;
       case 'visual':manual=false;notice='';if(!controller.op){link(controller.left);return}break;
       case 'scaffold':case 'blank':
         if(draft.trim()&&!w.confirm('Replace your current handwritten draft?'))return;
         draft=k==='blank'?'':'dose = 0  # replace 0 with your expression\nprint(dose)';
         if(k==='scaffold'&&saved().help<1)act({type:'py-help',level:1});
         persist();break;
       case 'hint':hint=Math.min(3,hint+1);if(saved().help<hint)act({type:'py-help',level:hint});break;
       case 'example':worked=!worked;if(worked&&saved().help<3)act({type:'py-help',level:3});break;
       case 'free':{
         const s=page();
         if(view==='transfer'&&!s.assisted&&!s.passed&&['transfer','advanced'].includes(s.phase)&&!act({type:'consult-lab'}))return;
         start(3);return;
       }
       case 'transfer':beginTrial();return;
     }
     draw(k);
     if(['write','blank','scaffold'].includes(k))$('#py-source').focus({preventScroll:true});
   };
   w.MiraViews?.draft?.(area,()=>view==='lab'&&!completed?{controller,fixed,manual,showCode,water,beds}:null,state=>{
     if(view!=='lab')return;
     const n=state.fixed,c=state.controller;
     if(!Number.isInteger(2*n)||typeof n!=='number'||n<0||n>24||!c)return;
     const pair=['water','beds'];
     if(c.op==='fixed' ? c.value!==n : !['','+','-','*','/'].includes(c.op)||
       !pair.includes(c.left)||!pair.includes(c.right)||c.left===c.right)return;
     controller=c;fixed=n;manual=!!state.manual;showCode=!!state.showCode;
     draw();
     if(!manual&&c.op&&c.op!=='fixed')w.requestAnimationFrame(()=>{
       if(closed)return;
       const op=$('[data-op][aria-pressed=true]');
       if(op&&op.getBoundingClientRect().top>=0&&op.getBoundingClientRect().top<w.innerHeight)
         revealAction($('[data-py="run"]'),d.activeElement===op?op:null);
     });
   });
   const flush=()=>{if(!busy&&!closed)persist()};
   const background=()=>{if(d.hidden)flush()};
   w.addEventListener('pagehide',flush);
   d.addEventListener('visibilitychange',background);
   if(needsPython())beginTrial(false);else draw();
   return ()=>{
     d.removeEventListener('visibilitychange',background);
     w.removeEventListener('pagehide',flush);
     clearTimeout(draftTimer);clearTimeout(draftLimit);
     closeTransfer?.();
     if(!busy)persist();
     copy.dismiss();
     w.removeEventListener('resize',framePour);
     closed=true;seq++;job?.abort();watch.disconnect();scene.destroy();
     area.oninput=area.onchange=area.onclick=area.onsubmit=null;
   };
 }
 w.PythonLesson=Object.freeze({mount,original,keypad,exam,transfer});
})(window,document);
