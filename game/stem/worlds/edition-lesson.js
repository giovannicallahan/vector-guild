/* The frame for second-edition lessons: read, see a worked example, predict and
   run your own settings, then answer a fresh case. The lessons are plain data.
   Their format is documented in cellular-neuroscience-course.js.

   Expeditions.js calls accepts, verify, task and mount. A saved run holds only
   the learner's choices: {e: edition, set: {control: value}, guess: option}.
   Every load works the result out again. */
(function(w){
 'use strict';
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

 /* Expressions. Small arithmetic only, so a lesson stays data and never runs code. */
 const FN={ln:Math.log,log10:Math.log10,exp:Math.exp,sqrt:Math.sqrt,abs:Math.abs,min:Math.min,max:Math.max,
   round:Math.round,floor:Math.floor,ceil:Math.ceil,sign:Math.sign,
   nernst:(z,out,ins,temp)=>w.IonBench.nernst(z,out,ins,temp),at:(table,i)=>table[i]};
 const LEVEL=[['|'],['&'],['<=','>=','==','!=','<','>'],['+','-'],['*','/']];
 const compiled=new Map();
 function compile(source){
   if(compiled.has(source))return compiled.get(source);
   const tokens=source.match(/\s+|\d+(?:\.\d+)?|[A-Za-z_]\w*|'[^']*'|<=|>=|==|!=|[-+*/^()<>&|,]|./g).filter(t=>t.trim());
   let i=0;
   const fail=()=>{throw Error('Check the expression "'+source+'"')};
   const take=t=>tokens[i]===t?(i++,true):false;
   function level(k){
     if(k===LEVEL.length)return unary();
     let a=level(k+1);
     while(LEVEL[k].includes(tokens[i])){
       const op=tokens[i++],l=a,r=level(k+1);
       a={'|':v=>+(!!l(v)||!!r(v)),'&':v=>+(!!l(v)&&!!r(v)),'<=':v=>+(l(v)<=r(v)),'>=':v=>+(l(v)>=r(v)),'==':v=>+(l(v)===r(v)),
         '!=':v=>+(l(v)!==r(v)),'<':v=>+(l(v)<r(v)),'>':v=>+(l(v)>r(v)),'+':v=>l(v)+r(v),'-':v=>l(v)-r(v),'*':v=>l(v)*r(v),'/':v=>l(v)/r(v)}[op];
     }
     return a;
   }
   function unary(){if(take('-')){const a=unary();return v=>-a(v)}return power()}
   function power(){const a=atom();if(take('^')){const b=unary();return v=>a(v)**b(v)}return a}
   function atom(){
     const t=tokens[i++];
     if(t===undefined)fail();
     if(/^\d/.test(t))return ()=>+t;
     if(t[0]==="'")return ()=>t.slice(1,-1);
     if(t==='('){const a=level(0);return take(')')?a:fail()}
     if(!/^[A-Za-z_]/.test(t))fail();
     if(take('(')){
       const f=Object.hasOwn(FN,t)?FN[t]:fail(),args=[];
       if(!take(')')){do args.push(level(0));while(take(','));if(!take(')'))fail()}
       return v=>f(...args.map(a=>a(v)));
     }
     return v=>Object.hasOwn(v,t)?v[t]:(()=>{throw Error('Unknown name "'+t+'" in "'+source+'"')})();
   }
   const run=level(0);
   if(i!==tokens.length)fail();
   compiled.set(source,run);
   return run;
 }
 const value=(source,env)=>typeof source==='number'?source:compile(source)(env);
 // Rounds away the last bits of floating-point noise before showing a number.
 const show=(x,spec='')=>{
   if(typeof x==='string')return x;
   if(spec==='spike')return x?'a second peak of '+show(x,'1')+' mV above rest':'no second spike';
   const plus=spec[0]==='+',digits=spec.replace('+','');
   const s=digits===''?String(+x.toFixed(6)):x.toFixed(+digits),zero=+s===0;
   return (zero?'':x<0?'−':plus?'+':'')+s.replace('-','');
 };
 const fill=(text,env)=>text.replace(/\{([^{}|]+)(?:\|([^{}]*))?\}/g,(_,e,spec)=>show(value(e,env),spec));

 // Lessons arrive in w.EditionLessonBook, from any number of files in any order.
 let known=0,last,index=new Map();
 function versions(id){
   const book=w.EditionLessonBook||[];
   if(book.length!==known||book.at(-1)!==last){
     index=new Map();known=book.length;last=book.at(-1);
     for(const L of book)index.set(L.id,[...(index.get(L.id)||[]),L].sort((a,b)=>a.edition-b.edition));
   }
   return index.get(id);
 }
 const find=(id,edition)=>versions(id)?.filter(L=>L.edition<=edition).at(-1);
 const newest=id=>versions(id)?.at(-1);

 // A relation bench is worked out from the lesson's own expressions.
 const relation={
   run(x,start,b){
     const of=s=>{const env={...b.tables,...s},out={};for(const [k,e] of Object.entries(b.outputs))out[k]=env[k]=value(e,env);return out};
     const was=of(start);
     return {...of(x),...Object.fromEntries(Object.entries(was).map(([k,v])=>['was_'+k,v]))};
   },
   art(x,start,b){
     const p=b.plot,n=p.over.points||61,xs=Array.from({length:n},(_,i)=>p.over.from+(p.over.to-p.over.from)*i/(n-1));
     const env={...b.tables,...x,...this.run(x,start,b)};
     return w.IonBench.plot({label:fill(b.say,env),xname:p.x,yname:p.y,
       lines:p.lines.map((l,i)=>({name:fill(l.name,env),xs,ys:xs.map(v=>value(l.y,{...env,[p.over.name]:v})),dash:i>0,c:i?'#ffd27e':undefined})),
       // Bounds are invisible levels. Data and marker positions stay unchanged.
       levels:(p.bounds||[]).map(y=>({name:'',y})),
       marks:(p.marks||[]).map(m=>({x:value(m.x,env),y:value(m.y,env)}))});
   }
 };
 const kindOf=L=>L.bench.kind==='relation'?relation:w.IonBench.kinds[L.bench.kind];
 const startOf=L=>Object.fromEntries(L.bench.controls.map(c=>[c.id,c.start]));
 const full=(L,set)=>({...kindOf(L).inputs,...L.bench.fixed,...set});
 function valid(L,r){
   const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),object=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
   return object(r)&&Object.keys(r).length===(own(r,'extra')?4:3)&&(!own(r,'extra')||typeof r.extra==='string'&&r.extra.length<=32)&&['e','set','guess'].every(k=>own(r,k))&&r.e===L.edition&&object(r.set)&&
     Object.keys(r.set).length===L.bench.controls.length&&L.bench.controls.every(c=>own(r.set,c.id)&&c.values.includes(r.set[c.id]))&&
     Number.isSafeInteger(r.guess)&&r.guess>=0&&r.guess<L.bench.predict.options.length;
 }
 const results=new Map();
 function work(L,set){
   const key=L.id+L.edition+JSON.stringify(L.bench.controls.map(c=>set[c.id]));
   if(!results.has(key)){
     const x=full(L,set),start=full(L,startOf(L)),out=kindOf(L).run(x,start,L.bench);
     results.set(key,{...L.bench.tables,...x,...out});
   }
   return results.get(key);
 }
 function judge(L,r,legacy=false){
   const env=work(L,r.set),b=L.bench,actual=b.predict.options.findIndex(o=>value(o.when,env));
   const setup=!!value(b.goal.when,env),goal=setup&&(legacy||!b.discovery||!!value(b.discovery.when,env));
   return {env,actual,right:r.guess===actual,setup,goal,result:fill(b.say,env)};
 }
 const same=(L,a,b)=>L.bench.controls.every(c=>a[c.id]===b[c.id]);
 const used=(L,set,list)=>list.some(r=>r.e===L.edition&&same(L,r.set,set));
 const title=id=>newest(id)?.topic;
 const goal=id=>newest(id)?.bench.about;
 function still(id){
   const L=newest(id);
   if(!L)return '';
   const set=startOf(L),x=full(L,set);
   return id===w.EditionNeuron?.id?w.EditionNeuron.diagram(work(L,set),'input',true):kindOf(L).art(x,x,L.bench);
 }
 // Try one change first, then the combinations. Suggest a setting, never its
 // outcome. Even after every possible trial the player can move on by solving
 // a *different numerical problem*, not by echoing the last prediction.
 function nextSet(L,history){
   const controls=L.bench.controls,last=history.at(-1)?.set||startOf(L);
   const fresh=set=>!used(L,set,history)&&!!value(L.bench.goal.when,work(L,set));
   for(const c of controls)for(const v of c.values){
     const set={...last,[c.id]:v};
     if(fresh(set))return set;
   }
   function search(set,i){
     if(i===controls.length)return fresh(set)?set:null;
     const c=controls[i];
     for(const v of c.values){
       const result=search({...set,[c.id]:v},i+1);
       if(result)return result;
     }
   }
   return search({},0);
 }
 const extraTask=(L,n)=>task(L.id,1000+n,false,L.edition);
 function canRecover(L,r,history){
   if(!history.length||typeof r.extra!=='string'||nextSet(L,history))return false;
   const q=extraTask(L,history.length).questions[0];
   return w.FieldRecords?.grade(q,r.extra)===true;
 }
 const settings=(L,set)=>L.bench.controls.map(c=>c.label+' '+show(set[c.id])+(c.unit?' '+c.unit:'')).join(', ');
 const quote=s=>'“'+s.replace(/\.$/,'')+'”';
 function verify(id,r,{history=[],legacy=false}={}){
   const L=versions(id)?.find(x=>x.edition===r?.e);
   if(!L||!valid(L,r))return null;
   const j=judge(L,r,legacy),o=L.bench.predict.options;
   const repeated=!legacy&&used(L,r.set,history);
   const ok=j.right&&j.goal&&(!repeated||canRecover(L,r,history));
   return {ok,summary:`${settings(L,r.set)}. ${j.result} You predicted ${quote(o[r.guess].say)}. ${j.right?'That was right.':'The bench gave '+quote(o[j.actual].say)+'.'}${j.goal?'':' The goal was not met.'}${repeated&&!ok?' Repeated settings are practice.':''}`};
 }

 // Every combination of the listed values comes up once before any repeats.
 function draw(c,k){
   const env={},names=Object.keys(c.vary);
   let left=k,first=0;
   names.forEach((name,j)=>{
     const list=c.vary[name],digit=left%list.length;left=Math.floor(left/list.length);
     if(!j)first=digit;
     env[name]=list[j?(digit+first)%list.length:digit];
   });
   for(const [name,e] of Object.entries(c.let||{}))env[name]=value(e,env);
   return env;
 }
 function numeric(a,env){
   const number=value(a.value,env),diagnosis={};
   for(const slip of a.slips||[]){
     const v=value(slip.value,env);
     for(const d of [0,1,2])for(const s of [v.toFixed(d),v.toFixed(d).replace('-','−')])
       if(Math.abs(+v.toFixed(d)-number)>value(a.within,env)+1e-9)diagnosis[s]??=fill(slip.because,env);
   }
   return {ask:fill(a.ask,env),number,unit:a.unit,numericTolerance:value(a.within,env),why:fill(a.why,env),clue:fill(a.clue,env),diagnosis};
 }
 function concept(v,n){
   const wrong=Math.floor(n/2)%2?[...v.wrong].reverse():v.wrong,options=wrong.map(o=>o.say),answer=(n+Math.floor(n/3))%3;
   options.splice(answer,0,v.right);
   const diagnosis={};
   // The question form looks a note up by position, the notebook by wording.
   for(const o of wrong)diagnosis[options.indexOf(o.say)]=diagnosis[o.say]=o.because;
   return {ask:v.ask,options,answer,why:v.why,clue:v.clue,diagnosis};
 }
 /* n is the recorded case index. The concept version steps with it, so the
    version after a miss is always a different one. */
 function task(id,n=0,advanced=false,edition=1){
   const L=find(id,edition);
   if(!L||!Number.isSafeInteger(n)||n<0)return null;
   const pool=advanced?L.challenges:L.cases,c=pool[n%pool.length],env=draw(c,Math.floor(n/pool.length));
   const v=L.versions[(n+(advanced?1:0))%L.versions.length];
   return {scene:fill(c.scene,env),questions:[...c.asks.map(a=>numeric(a,env)),concept(v,n)]};
 }

 const link=s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.link)}</a>`;
 function reading(L){
   const course=w.EditionCourses?.[L.id.slice(0,7)],x=L.example;
   return `<section class="py-panel el-read" aria-label="Lesson">
     <div><h2>${esc(L.topic)}</h2>${L.explanation.map(p=>'<p>'+esc(p)+'</p>').join('')}</div>
     <div class="el-example"><h3>Worked example</h3><p>${esc(x.problem)}</p><ol>${x.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol><p><strong>${esc(x.answer)}</strong></p></div>
     <details class="el-sources"><summary>Sources and topic list</summary>
       <ul>${L.sources.map(s=>`<li>${esc(s.cite)} ${esc(s.section)}. ${link(s)}</li>`).join('')}</ul>
       ${L.further?.length?'<p>Further reading. Only the record or abstract of these was checked, so no claim here rests on them.</p><ul>'+L.further.map(s=>`<li>${esc(s.cite)} ${link(s)}</li>`).join('')+'</ul>':''}
       ${course&&L.lectures.length?`<p>Topic list: ${esc(course.syllabus.name)}, ${L.lectures.map(n=>'lecture '+n+' ('+esc(course.lectures[n])+')').join(', ')}. ${link(course.syllabus)}</p>`:''}
       ${course?`<p>${esc(L.beyond||course.scope)}</p>`:''}</details></section>`;
 }
 function mount(host,id,{saved=[],free=false,onRun=()=>{}}={}){
   const L=newest(id),b=L.bench,history=saved.filter(r=>valid(L,r)),label=c=>esc(c.label);
   let set={...(history.at(-1)?.set||startOf(L))},shown=history.at(-1)||null;
   const neuron=w.EditionNeuron?.id===id;
   const firstLook=neuron?`<section class="py-panel el-neuron" aria-label="Explore the neuron">
      <p class="el-lead">Dendrites receive signals. The cell body collects them. The axon carries spikes out to the endings.</p>
      <div class="el-figure"></div></section>`:'';
   const more=neuron?`<details class="py-panel el-math"><summary>How distance changes the voltage</summary>
     <p>The length constant λ is the distance where about 37% of a steady voltage change remains. A larger λ means the change spreads farther.</p>
     <p>To find the fraction left, divide distance by λ, change its sign and use the exponential function, exp(−distance / λ). Both lengths use the same units.</p>
     <p>For this uniform cylinder, λ = √(diameter × membrane resistance / (4 × internal resistivity)). The resistance is specific to a unit area of membrane. In centimeters the starting values give √(0.0002 × 30,000 / (4 × 100)) ≈ 0.122 cm, or 1.22 mm.</p>
     </details>`:'';
   const units=neuron?`<details class="el-units"><summary>What do the units mean?</summary>
     <p>A millimeter (mm) is 1,000 micrometers (µm). Distance runs along the branch. Width goes across it.</p>
     <p>One kiloohm (kΩ) is 1,000 ohms. We compare membranes of the same area using kΩ·cm². A larger value means less current leaks through.</p></details>`:'';
   const control=c=>{
     const buttons=typeof c.values[0]==='string'||c.values.length<=3,name='el-'+c.id;
     return buttons?`<fieldset class="el-pick"><legend>${label(c)}</legend><div>${c.values.map((v,i)=>
         `<button type="button" data-el-pick="${c.id}" data-value="${i}">${esc(show(v))}${c.unit?' '+esc(c.unit):''}</button>`).join('')}</div></fieldset>`:
       `<div class="fl-slider"><label for="${name}">${label(c)} <output></output></label><div>
         <button type="button" data-el-step="${c.id}" data-by="-1" aria-label="Lower ${label(c)}">−</button>
         <input type="range" id="${name}" data-el="${c.id}" min="0" max="${c.values.length-1}" step="1">
         <button type="button" data-el-step="${c.id}" data-by="1" aria-label="Raise ${label(c)}">+</button></div></div>`;
   };
   host.innerHTML=`<div class="el-lab${neuron?' el-first':''}" data-edition-lesson="${id}">${neuron?'':reading(L)}
     <div class="el-bench">${firstLook}<form class="py-panel py-controls el-controls">
       <h2>${esc(b.title)}</h2>${neuron?'':'<p>'+esc(b.about)+'</p>'}
       <p class="el-goal"><strong>Goal</strong> ${esc(b.goal.say)}</p>
       <div class="el-knobs">${b.controls.map(control).join('')}</div>${units}
       <p class="el-reminder" role="status"></p>
       <fieldset class="el-guess"><legend>${esc(b.predict.ask)}</legend>${b.predict.options.map((o,i)=>
         `<label class="fl-option"><input type="radio" name="el-guess" value="${i}" required><span>${esc(o.say)}</span></label>`).join('')}</fieldset>
       <div class="el-extra"></div>
       <button type="submit" class="py-main">Run my settings</button>
       <button type="button" data-el-reset>Back to the starting settings</button></form>
      <div class="py-scene el-view"><p class="el-state"></p><div class="el-result" role="status" aria-atomic="true" tabindex="-1"></div>
       <div class="py-controls el-advance" data-el-advance></div>
       <div class="py-controls el-retry"></div><div class="el-art"></div>
       <table class="el-table"><caption>Readings</caption><tbody></tbody></table>
       <details class="el-limits" open><summary>What the numbers describe</summary><p>${esc(b.limits)}</p></details></div></div>
     ${neuron?reading(L)+more:''}
     <details class="py-report el-log"><summary></summary><ol></ol></details></div>`;
   const root=host.firstElementChild,$=q=>root.querySelector(q),form=$('form');
   const figure=neuron?w.EditionNeuron.mount($('.el-figure')):null;
   let suggestion=null,completed=false;
   function preview(){
     const changed=!same(L,set,shown?.set||startOf(L));
     figure?.(work(L,set),changed?'preview':'input');
     const practice=used(L,set,history)&&!free&&!completed;
     $('.el-reminder').textContent=practice?'You measured this setup. Choose new settings for credit or rerun for practice.':'';
   }
   function knobs(){
     for(const c of b.controls){
       const i=c.values.indexOf(set[c.id]),input=root.querySelector(`[data-el="${c.id}"]`);
       for(const p of root.querySelectorAll(`[data-el-pick="${c.id}"]`))p.setAttribute('aria-pressed',String(+p.dataset.value===i));
       if(!input)continue;
       const words=show(c.values[i])+(c.unit?' '+c.unit:'');
       input.value=i;input.setAttribute('aria-valuetext',words);
       input.closest('.fl-slider').querySelector('output').textContent=words;
       for(const s of root.querySelectorAll(`[data-el-step="${c.id}"]`))s.setAttribute('aria-disabled',String(c.values[i+ +s.dataset.by]===undefined));
     }
     const fresh=!shown||b.controls.some(c=>shown.set[c.id]!==set[c.id]);
     $('.el-state').textContent=!shown?'Baseline · Starting settings':fresh?'Last measurement · Run to test the new settings':'Your last run';
     preview();
   }
   function paint(){
     const from=shown?.set||startOf(L),env=work(L,from),x=full(L,from),start=full(L,startOf(L));
     $('.el-art').innerHTML=kindOf(L).art(x,start,b);
     $('.el-table tbody').innerHTML=b.readings.map(r=>{
       const n=value(r.value,env),label=r.absent&&n===0?r.absent:show(n,String(r.digits??''))+(r.unit?' '+r.unit:'');
       return `<tr><th scope="row">${esc(r.label)}</th><td>${esc(label)}</td></tr>`;
     }).join('');
     if(!shown)$('.el-result').innerHTML='<p>'+esc(fill(b.say,env))+'</p>';
     else{
       const j=judge(L,shown),o=b.predict.options,prior=history.slice(0,-1);
       const repeated=used(L,shown.set,prior);
       const pass=verify(id,shown,{history:prior}).ok;
       const why=!j.setup?fill(b.goal.hint,j.env):!j.goal?b.discovery[j.env.firesa?'high':'low']:'';
       const outcome=free||completed?'Free exploration.':pass?'✓ Goal met.':repeated?'Practice only.':j.goal?'Setup ready. Correct the prediction on a new setting.':'Goal not met yet.';
       $('.el-result').innerHTML=`<p class="${j.right?'fl-good':'fl-clue'}"><strong>${j.right?'✓ Your prediction held up.':'The bench disagreed.'}</strong> You predicted ${esc(quote(o[shown.guess].say))}${j.right?'':'. It gave '+esc(quote(o[j.actual].say))}.</p>
         <p>${esc(j.result)}</p>${j.right?'':'<p>'+esc(fill(b.predict.why,j.env))+'</p>'}
         <p class="${pass?'fl-good':'fl-clue'}"><strong>${outcome}</strong> ${esc(why)}</p>`;
       if(pass)completed=true;
       const retry=$('.el-retry'),extra=$('.el-extra');
       retry.replaceChildren();extra.replaceChildren();
       if(!free&&!completed){
         suggestion=nextSet(L,history);
         if(suggestion){
           retry.innerHTML='<p>Change a setting and predict again. Repeats are practice.</p><button type="button" data-el-fresh>Try new settings →</button>';
         }else{
           const t=extraTask(L,history.length),q=t.questions[0];
           retry.innerHTML='<p>All the target settings have been tested. Solve a fresh calculation to confirm a successful run.</p><button type="button" data-el-extra>Open calculation →</button>';
           extra.innerHTML=`<p>${esc(t.scene)}</p><label>${esc(q.ask)} (${esc(q.unit)})<input name="extra" type="text" inputmode="decimal" maxlength="32" required></label>`;
           if(shown.extra)retry.insertAdjacentHTML('afterbegin','<p>'+esc(extraTask(L,history.length-1).questions[0].why)+'</p>');
         }
       }
     }
     $('.el-log').hidden=!history.length;
     $('.el-log summary').textContent='Earlier runs ('+history.length+')';
     $('.el-log ol').innerHTML=history.map(r=>'<li>'+esc(verify(id,r).summary)+'</li>').join('');
     knobs();
   }
   const change=(key,i)=>{
     const c=b.controls.find(x=>x.id===key);
     if(!c||c.values[i]===undefined||c.values[i]===set[key])return;
     set={...set,[key]:c.values[i]};knobs();
   };
   root.oninput=e=>{if(e.target.dataset.el)change(e.target.dataset.el,+e.target.value)};
   root.onclick=e=>{
     const t=e.target.closest('button');
     if(!t)return;
     if(t.dataset.elPick)change(t.dataset.elPick,+t.dataset.value);
     else if(t.dataset.elStep){const c=b.controls.find(x=>x.id===t.dataset.elStep);change(c.id,c.values.indexOf(set[c.id])+ +t.dataset.by)}
     else if('elReset' in t.dataset){set=startOf(L);knobs()}
     else if('elFresh' in t.dataset||'elExtra' in t.dataset){
       if(suggestion)set={...suggestion};
       knobs();
       const first=$('.el-knobs input,.el-knobs button[aria-pressed=true]');
       first.focus({preventScroll:true});first.scrollIntoView({block:'center'});
     }
   };
   form.onsubmit=e=>{
     e.preventDefault();
     const guess=form.querySelector('[name="el-guess"]:checked');
     if(!guess)return;
     const record={e:L.edition,set:Object.fromEntries(b.controls.map(c=>[c.id,set[c.id]])),guess:+guess.value};
     const extra=$('[name=extra]');
     if(extra){
       record.extra=extra.value;
       if(w.FieldRecords.grade(extraTask(L,history.length).questions[0],record.extra)===null){
         extra.setCustomValidity('Enter a number.');extra.reportValidity();
         extra.oninput=()=>extra.setCustomValidity('');return;
       }
     }
     history.push(record);shown=record;paint();
     $('.el-art').classList.add('el-ran');
     guess.checked=false;
     if(onRun(record)===false)return;
     if(!$('[data-ex=case]')||free){
       const result=$('.el-result');
       result.focus({preventScroll:true});result.scrollIntoView({block:'center'});
     }
   };
   paint();
   return ()=>{root.oninput=root.onclick=form.onsubmit=null;root.remove()};
 }
 /* Expeditions.js stamps a run with its tool's edition, so a revised lesson
    belongs to a second tool. Revising one lesson leaves the others alone, and
    runs saved with edition 1 keep their edition 1 cases. */
 const api={verify,task,mount,find,value,fill,show,judge,work,startOf,still,title,goal,freshSettings:true,nextSet};
 w.EditionLesson=Object.freeze({...api,edition:1,accepts:id=>newest(id)?.edition===1});
 w.EditionRevision=Object.freeze({...api,edition:2,accepts:id=>newest(id)?.edition===2});
 if(typeof module!=='undefined'&&module.exports)module.exports=w.EditionLesson;
})(typeof window==='undefined'?globalThis:window);
