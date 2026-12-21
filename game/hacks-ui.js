/* A lab has its own dialog session. Closing or leaving it invalidates outstanding
   handlers. Courses, missions and drills retain ownership of their own progress. */
(function(w){
'use strict';
const H=w.VGHacks;
if(!H)return;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>w.VGMath?.html(String(x))||esc(x);
const button=(action,text,kind='secondary')=>'<button type="button" class="'+kind+'" data-tk="'+action+'">'+text+'</button>';
const pinLabel=on=>on?'★ Pinned':'☆ Pin';
function pin(realm,id){
  const on=H.get(realm,id).pin;
  return '<button type="button" class="tk-pin secondary" data-tk-pin="'+esc(id)+'" aria-pressed="'+!!on+'">'+pinLabel(on)+'</button>';
}
function toggle(realm,el){
  const id=el.dataset.tkPin;
  if(!H.change(w.VGSave,realm,id,r=>{r.pin=!r.pin})){el.textContent='Save failed';return false}
  const on=H.get(realm,id).pin;
  el.setAttribute('aria-pressed',String(on));el.textContent=pinLabel(on);
  if(on)w.VGRadio?.cue('dock');
  return true;
}
function entryRow(realm,e,solved){
  const r=H.get(realm,e.id),due=r.due&&r.due<=H.today();
  const status=due?'Recall today':r.got?'Mastered':r.ok?'1 of 2 complete':e.lesson==='free'||solved.includes(e.lesson)?'Ready to master':'Explore';
  return '<div class="tk-row">'+button('open-'+e.id,'<small>'+status+'</small><strong>'+esc(e.title)+'</strong>','tk-item')+pin(realm,e.id)+'</div>';
}
function mount(host,opts){
  const {realm,solved,readNumber,notify}=opts;
  const items=H.list(realm),store=w.VGSave,used=new Set();
  const find=s=>host.querySelector(s);
  let grid=null,entry=null,page='',task=null,chosen=-1,values=[],dial=null,round=0,attempted=false;
  let stageBack=null,committed=false,helpShown=false;
  const record=()=>H.get(realm,entry.id);
  const eligible=()=>entry.lesson==='free'||solved.includes(entry.lesson);
  const tick=()=>{if(host.closest('dialog'))host.closest('dialog').scrollTop=0;find('h2,h3')?.focus({preventScroll:true})};
  function show(title,body,state){
    w.VGReading?.resetZoom?.();
    page=state;stageBack=null;
    grid?.destroy();grid=null;
    const head=state==='list'?'':button('back','‹ Back','tk-back');
    const icon=entry?pin(realm,entry.id):'';
    host.innerHTML='<div class="tk-tools">'+head+'<span>'+esc(H.name(realm))+'</span>'+icon+'</div>'+
      (title?'<h2 tabindex="-1">'+esc(title)+'</h2>':'')+body;
    tick();
  }
  function list(){
    entry=null;
    const counts=items.filter(e=>H.get(realm,e.id).got).length;
    const group=items.slice().sort((a,b)=>{
      const rank=e=>{const r=H.get(realm,e.id);return r.due&&r.due<=H.today()?3:r.pin?2:solved.includes(e.lesson)?1:0};
      return rank(b)-rank(a);
    });
    show('Mira’s Toolkit','<p>Explore any technique. Pin the ones you use often. Master a technique by solving two fresh problems on your first try.</p>'+
      '<div class="tk-rank">'+counts+' of '+items.length+' mastered</div>'+group.map(e=>entryRow(realm,e,solved)).join('')+
      '<a class="tk-home" href="index.html#worlds">Explore all five worlds →</a>','list');
  }
  function open(e,recall){
    if(!e){list();return}
    entry=e;dial=e.explore?.start;
    if(recall){draw();return}
    if(e.id==='F01'){
      show('','<div class="tk-grid"></div>','grid');
      grid=w.VGRivetGrid.mount(find('.tk-grid'),{powers:solved.includes('q30'),algebra:solved.includes('q32'),next:draw});
      tick();return;
    }
    explore();
  }
  function explore(){
    const e=entry.explore;
    show(entry.title,'<p class="tk-hook">'+esc(entry.hook)+'</p><div class="tk-picture"></div>'+
      '<label class="tk-dial" for="tk-value">'+esc(e.label)+' <output></output></label>'+
      '<div class="tk-track">'+button('dec','−')+'<input id="tk-value" type="range" min="'+e.min+'" max="'+e.max+'" step="'+(e.step||1)+'" value="'+dial+'">'+button('inc','+')+'</div>'+
      '<div class="tk-predict"></div><div class="tk-explain" aria-live="polite"></div>'+
      '<div class="tk-flex">'+button('practice','Try fresh numbers →','primary')+'</div>','explore');
    find('[data-tk=dec]').setAttribute('aria-label','Decrease '+e.label);
    find('[data-tk=inc]').setAttribute('aria-label','Increase '+e.label);
    const slider=find('input');slider.oninput=()=>{dial=Number(slider.value);updateDial()};
    updateDial();
  }
  function updateDial(){
    const e=entry.explore,d=e.read(dial);
    find('input').value=dial;find('output').textContent=dial;
    find('[data-tk=dec]').disabled=dial<=e.min;
    find('[data-tk=inc]').disabled=dial>=e.max;
    find('.tk-picture').innerHTML=d.visual||'';
    find('.tk-explain').innerHTML='';
    find('.tk-predict').innerHTML='<p aria-live="polite">'+fmt(d.question)+'</p><div class="tk-flex">'+d.options.map((o,i)=>button('guess-'+i,esc(o))).join('')+'</div>';
  }
  function guess(i){
    const d=entry.explore.read(dial),ok=i===d.correct;
    host.querySelectorAll('[data-tk^="guess-"]').forEach((b,k)=>{b.disabled=true;b.classList.toggle('tk-correct',k===d.correct);b.classList.toggle('tk-miss',k===i&&!ok)});
    const box=find('.tk-explain');
    box.innerHTML='<h3 tabindex="-1">'+(ok?'You called it!':'Try another setting')+'</h3><p>'+fmt(d.explain)+'</p><p>'+fmt(entry.why)+'</p>'+
      '<details><summary>Worked example</summary><p>'+fmt(entry.example)+'</p><p>'+fmt(entry.trap)+'</p></details><p class="tk-hint">Move the slider to test another case.</p>';
    if(ok)w.VGRadio?.cue('dock');
    if(box.getBoundingClientRect().top>innerHeight-140)w.VGReading?.start(box);
  }
  function draw(){
    const r=record();
    const avoid=new Set(opts.avoid||[]);
    task=H.draw(entry,store?.seed?.(realm)||0,r,used,avoid);
    if(!task){
      show('All routes explored','<p>That’s all the different problems for this session. Revisit the model or explore another technique.</p>'+button('restart','Explore again')+button('list','More techniques'),'empty');
      return;
    }
    attempted=false;chosen=-1;values=[];committed=false;helpShown=false;round=r.ok||0;
    choose();
  }
  function choose(){
    const title=eligible()?(record().got?'Recall':round===1?'Second check':'First check'):'Free practice';
    show('Which way?', '<div class="tk-rank">'+title+'</div><p class="tk-prompt">'+fmt(task.prompt)+'</p><p>Choose a route. You can use any method that works.</p><div class="tk-options">'+
      entry.choices.map((c,i)=>button('route-'+i,esc(c))).join('')+'</div>'+
      (eligible()?'':'<p class="tk-hint">Solve “'+esc(opts.lesson(entry.lesson))+'” to earn mastery. Practice is always open.</p>'),'choice');
    stageBack=()=>open(entry);
  }
  function field(){
    const i=values.length,[label,,options]=task.fields[i],last=i===task.fields.length-1;
    const shift=task.side&&i>0?'<span class="tk-shift">Shift '+values[0]+' · '+(task.side+values[0])+' × '+(task.side-values[0])+(i>1?' = '+values[1]:'')+'</span>':'';
    const input=options?'<div class="tk-options">'+options.map((o,k)=>button('answer-'+k,esc(o))).join('')+'</div>':
      '<div class="answer-grid"><div><label for="tk-answer">'+esc(label)+'</label><input id="tk-answer" inputmode="decimal" type="text" autocomplete="off" spellcheck="false"></div></div>'+
      '<div class="modal-actions">'+button('answer',last?'Check':'Next','primary')+'</div>';
    show('', '<section class="mission-panel tk-question"><h3 tabindex="-1">'+(i+1)+' of '+task.fields.length+' <span>'+esc(entry.choices[chosen])+'</span></h3>'+
      '<p>'+fmt(task.prompt)+shift+(options?'<br><strong>'+esc(label)+'</strong>':'')+'</p>'+input+
      '<div role="status" class="tk-status"></div></section><div class="tk-help">'+button('hint','Hint','text-link')+button('reveal','See solution','text-link')+'</div>','field');
    stageBack=()=>{if(values.length){values.pop();field()}else choose()};
    const inp=find('#tk-answer');
    if(inp){inp.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();answer()}};
      if(i>0)inp.focus({preventScroll:true})}
    if(helpShown)find('.tk-status').textContent=entry.why;
  }
  function result(ok){
    if(committed)return null;
    committed=true;used.add(task.prompt);
    if(!eligible())return null;
    const outcome=H.record(store,realm,entry.id,task,ok);
    notify(outcome.saved);
    return outcome;
  }
  function answer(v){
    if(page!=='field')return;
    const i=values.length;
    if(v===undefined){
      const expected=task.fields[i][1];
      v=readNumber(find('#tk-answer').value,x=>x===expected);
      if(!Number.isFinite(v)){find('.tk-status').textContent='Enter a number first.';return}
      if(task.side&&!i&&(!Number.isInteger(v)||v<1||v>=task.side)){
        find('.tk-status').textContent='Choose a whole shift from 1 to '+(task.side-1)+'.';return;
      }
    }
    values.push(v);
    if(values.length<task.fields.length){field();return}
    const ok=H.check(task,values),outcome=result(ok);
    if(ok||attempted){finish(ok,outcome);return}
    attempted=true;
    let tip=entry.trap;
    if(task.side){
      const [a,p,total]=values;
      tip=total===p-a*a?'The corner was left over. Add it back to the rectangle.':
        'Check that you moved both sides equally. Then add the little square.';
    }
    const wrong=task.fields.filter((f,i)=>task.side?i>0&&(i===1?values[1]!==task.side*task.side-values[0]*values[0]:values[2]!==f[1]):Math.abs(values[i]-f[1])>1e-7);
    show('One more try','<p>Check '+wrong.map(f=>esc(f[0])).join(' and ')+'.</p><p>'+fmt(tip)+'</p><p class="tk-hint">This retry is for practice.</p><div class="tk-flex">'+button('retry','Try again','primary')+button('reveal','See solution')+'</div>','retry');
  }
  function finish(ok,outcome){
    const reward=outcome?.reward, r=record();
    const msg=reward?'Technique mastered!':ok?(outcome?.streak===1&&!r.got?'First check clear!':'Nicely done!'):'See the method';
    const note=reward?'You earned 10 stardust. Try recalling this tomorrow.':outcome&&!outcome.saved?'Progress could not be saved.':
      ok&&r.got?'Keep the idea fresh. '+(r.due-H.today()===1?'Try recalling this tomorrow.':'Your next recall is in '+Math.max(0,r.due-H.today())+' days.'):
      ok&&r.ok===1?'One more fresh problem without help to master this technique.':'You can try new numbers whenever you like.';
    show(msg,(reward?'<div class="tk-reward">✦ +10 stardust</div>':'')+
      '<p class="tk-prompt">'+fmt(task.prompt)+'</p><p>'+fmt(task.solution)+'</p>'+
      '<h3>'+(chosen===task.choice?'Your route · ':'Another route · ')+esc(entry.choices[task.choice])+'</h3><p>'+fmt(task.reason)+'</p>'+
      '<p class="tk-hint">'+esc(note)+'</p><div class="tk-flex">'+button('practice','New numbers','primary')+button('list','More techniques')+'</div>'+
      '<div class="tk-flex">'+button('restart','See the model','text-link')+button('done','Finish','text-link')+'</div>','result');
    if(ok){w.VGRadio?.cue(reward?'launch':'unlock');w.VGLife?.celebrate(find('h2'),'#6bf1cc')}
  }
  function back(){
    if(grid?.back?.())return true;
    if(stageBack){stageBack();return true}
    if(page==='list')return false;
    list();return true;
  }
  function handle(ev){
    const b=ev.target.closest('button');
    if(!b||!host.contains(b)||b.disabled)return;
    if(b.dataset.tkPin){notify(toggle(realm,b));return}
    const a=b.dataset.tk;if(!a)return;
    if(a.startsWith('open-'))return open(items.find(e=>e.id===a.slice(5)));
    if(a.startsWith('guess-'))return guess(+a.slice(6));
    if(a.startsWith('route-')){chosen=+a.slice(6);field();return}
    if(a.startsWith('answer-'))return answer(+a.slice(7));
    switch(a){
      case 'hint':result(false);helpShown=true;find('.tk-status').textContent=entry.why+' This round is practice.';break;
      case 'reveal':result(false);finish(false);break;
      case 'retry':values=[];field();break;
      case 'inc':case 'dec':dial+=(entry.explore.step||1)*(a==='inc'?1:-1);updateDial();break;
      case 'answer':answer();break;
      case 'back':back();break;
      case 'restart':open(entry);break;
      case 'practice':draw();break;
      case 'list':list();break;
      case 'done':host.closest('dialog').close();break;
    }
  }
  host.addEventListener('click',handle);
  open(items.find(e=>e.id===opts.id),opts.recall);
  return {back,destroy(){grid?.destroy();host.removeEventListener('click',handle)}};
}
w.VGToolkit={mount,pin,toggle};
})(window);
