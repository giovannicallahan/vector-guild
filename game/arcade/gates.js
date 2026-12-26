/* Pick a gate on every row to match the docking speed. An undo puts the
   player in the exact previous state, with the same view and goal. */
(function(w){
  'use strict';
  const course=w.MCGateCourse;
  const el=(tag,cls='',text)=>{
    const e=document.createElement(tag);e.className=cls;
    if(text!=null)e.textContent=text;
    return e;
  };
  const button=(label,cls,fn,aria)=>{
    const b=el('button',cls,label);b.type='button';b.onclick=fn;
    if(aria)b.setAttribute('aria-label',aria);return b;
  };
  const names=['Left','Centre','Right'];
  const describe=g=>g.label.replace('−','minus ').replace('+','plus ').replace('×','multiply by ').replace('÷','divide by ').replace('%',' percent');
  function mount(host,{save,exit,award,completed,settings,cue}){
    host.classList.add('mcx');
    const done=completed();
    const menu=el('div','mcx-menu'),select=el('select'),info=el('div','mcx-status');
    select.setAttribute('aria-label','Choose stage');
    for(const [i,[name]] of course.stages.entries()){
      const o=el('option','',(i+1)+' · '+name);o.value=i+1;select.append(o);
    }
    const reroll=button('New route','mcx-low',()=>start(level,true));
    const pause=button('Ⅱ','mcx-pause',()=>{
      paused=!paused;flight.pause(paused);
      pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Resume motion':'Pause motion');
    },'Pause motion');
    menu.append(select,reroll,pause);
    const live=el('strong','mcx-speed'),goal=el('strong','mcx-goal'),count=el('span','mcx-count');
    const reading=(label,item)=>{
      const e=el('div');e.append(el('small','',label),item);return e;
    };
    info.append(reading('Speed',live),count,reading('Target',goal));
    const box=el('div','mcx-scene'),pick=el('div','mcx-aim'),result=el('div','mcx-result');
    const log=el('div','mcx-math'),plan=el('ol','mcx-plan'),guide=el('p','mcx-guide');
    log.setAttribute('aria-live','polite');guide.setAttribute('role','status');
    plan.setAttribute('aria-label','Your route');
    const keys=names.map((label,j)=>{
      const b=button('','mcx-lane',()=>hop(j));
      b.onmouseenter=b.onfocus=()=>flight.focus(j);
      b.onmouseleave=b.onblur=()=>flight.focus(-1);
      return b;
    });
    const skip=button('Skip flight','mcx-skip',()=>flight.skip());
    const back=button('↶ Undo','',undo);
    const hint=button('Get a hint','',help);
    const advance=button('Next stage →','mcx-primary',()=>{
      if(level===course.stages.length)exit();
      else start(level+1,false);
    });
    const again=button('Fly again','',()=>start(level,true));
    const footer=el('div','mcx-footer');
    footer.append(back,hint,again,advance);
    pick.append(...keys);box.append(pick,result,skip);
    const intro=el('p','mcx-intro','Fly through one gate in each row. Finish at the target speed.');
    host.append(menu,info,box,log,plan,guide,footer,intro);
    let level,puzzle,choices=[],paused=false,crossing=false,elapsed=false;
    const rolls=Array(7).fill(0),seed=save?.seed?.()||0;
    const flight=w.MCGateFlight.mount(box,settings);
    const root=host.closest('dialog')||host;
    function start(number,fresh=false){
      if(crossing)return;
      if(fresh)rolls[number]++;
      level=number;
      const earlier=puzzle;
      do{
        puzzle=course.draw(level,seed,rolls[level]);
        if(!fresh||earlier?.start!==puzzle.start||earlier?.target!==puzzle.target||rolls[level]%10===0)break;
        rolls[level]++;
      }while(true);
      choices=[];select.value=String(number);elapsed=false;
      goal.textContent=puzzle.target+' m/s';
      flight.route(level,puzzle.sky);paint();root.scrollTop=0;
    }
    function paint(focus=false){
      const {speed,won,done,diff,trace}=course.inspect(puzzle,choices);
      flight.read(speed,done);
      live.textContent=speed+' m/s';
      const i=choices.length;
      count.textContent=done?(won?'Docked':'Fly-by'):'Gate '+(i+1)+' / '+puzzle.rows.length;
      box.classList.toggle('mcx-ended',done);box.classList.toggle('mcx-won',won);
      reroll.disabled=select.disabled=crossing;back.disabled=!i||crossing;
      pause.hidden=settings().reduced;skip.hidden=!crossing;pick.hidden=done;
      result.hidden=!done;plan.replaceChildren();guide.hidden=true;hint.textContent='Get a hint';
      intro.textContent=won?'Every burn acted on the speed at that gate. Try a fresh route or fly on.':
        'Fly through one gate in each row. Finish at the target speed.';
      hint.hidden=won;hint.disabled=crossing;advance.hidden=again.hidden=!won;back.hidden=won;
      advance.textContent=level<course.stages.length?'Next stage →':'Back to arcade';
      for(const [idx,o] of Array.from(select.options).entries()){
        o.textContent=(completed().includes(idx+1)?'✓ ':'')+(idx+1)+' · '+course.stages[idx][0];
      }
      if(done){
        result.replaceChildren();
        result.append(el('strong','',won?'✦  Perfect approach':Math.abs(diff)+' m/s too '+(diff>0?'slow':'fast')),
          el('span','',won?'Docked at '+speed+' m/s.':'Undo a burn to change your path.'));
      }else for(const [j,btn] of keys.entries()){
        const g=puzzle.rows[i][j];
        btn.disabled=crossing;btn.textContent=g.label;
        btn.setAttribute('aria-label',names[j]+' gate, '+describe(g));
      }
      const calculation=i?course.show(trace[i-1],puzzle.rows[i-1][choices[i-1]])+' m/s':'';
      log.textContent=calculation||(puzzle.rows[0].some(g=>g.symbol==='%')?'Each percentage changes your current speed.':'Tap a gate or press 1, 2 or 3 to fly.');
      log.setAttribute('aria-label',done?result.textContent:log.textContent);
      for(const [row,gates] of puzzle.rows.entries()){
        const n=el('li',i===row?'current':i>row?'past':'future');
        n.append(el('span','mcx-tick',(row+1)+''));
        if(i>row){
          n.append(el('span','mcx-leg',course.show(trace[row],gates[choices[row]])));
          n.append(el('span','mcx-mps','m/s'));
        }else{
          for(const [j,gate] of gates.entries()){
            const option=row===i?button(gate.label,'mcx-value',()=>hop(j),'Fly through '+describe(gate)):
              el('span','mcx-value',gate.label);
            n.append(option);
          }
          if(row===i)n.setAttribute('aria-current','step');
        }
        plan.append(n);
      }
      if(focus)(won?advance:done?back:keys[1]).focus({preventScroll:true});
    }
    function hop(j){
      if(crossing||choices.length>=puzzle.rows.length)return;
      const focus=keys.includes(document.activeElement)||plan.contains(document.activeElement);
      plan.querySelectorAll('button').forEach(b=>b.disabled=true);
      crossing=true;
      reroll.disabled=select.disabled=back.disabled=hint.disabled=true;
      keys.forEach(k=>k.disabled=true);skip.hidden=false;
      guide.hidden=true;cue('warp',.76);
      flight.jump(j,()=>{
        crossing=false;choices.push(j);
        const run=course.inspect(puzzle,choices);
        if(run.won&&!elapsed){elapsed=true;award(level);cue('dock')}
        paint(focus);
      });
    }
    function undo(){
      if(!choices.length||crossing||course.inspect(puzzle,choices).won)return;
      choices.pop();paint(true);
    }
    function help(){
      if(crossing)return;
      const h=course.guide(puzzle,choices);
      if(!h.gate)return;
      if(guide.hidden){
        const best=course.paths(puzzle.rows,puzzle.start).find(p=>p.speed===puzzle.target&&
          p.lanes.slice(0,choices.length-h.undo).every((lane,j)=>lane===choices[j]));
        const entry=course.inspect(puzzle,best.lanes.slice(0,-1)).speed;
        const gate=puzzle.rows.at(-1)[best.lanes.at(-1)];
        const inverse={'+':'subtract '+gate.n,'−':'add '+gate.n,'×':'divide by '+gate.n,'÷':'multiply by '+gate.n,
          '%':'divide by '+(100+gate.n)+' and multiply by 100'}[gate.symbol];
        guide.textContent='Work back from '+puzzle.target+'. For a final '+gate.label+', '+inverse+
          '. Can you enter that gate at '+entry+' m/s?';
        hint.textContent='Show a move';
      }else{
        const next='Try the '+names[h.move].toLowerCase()+' gate. '+course.show(h.current,h.gate)+' m/s.';
        guide.textContent=(h.undo?'Undo '+h.undo+(h.undo===1?' burn':' burns')+' first. ':'')+next;
      }
      guide.hidden=false;
    }
    const keydown=e=>{
      if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target===select)return;
      if(['1','2','3'].includes(e.key)){e.preventDefault();hop(Number(e.key)-1)}
      else if(e.key==='Backspace'){e.preventDefault();undo()}
      else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        const j=keys.indexOf(document.activeElement);
        if(!crossing&&!pick.hidden){e.preventDefault();keys[(j<0?1:(j+(e.key==='ArrowRight'?1:2))%3)].focus({preventScroll:true})}
      }
    };
    select.onchange=()=>start(+select.value);
    root.addEventListener('keydown',keydown);
    start([1,2,3,4,5,6].find(i=>!done.includes(i))||1);
    return {back:()=>flight.skip(),destroy(){root.removeEventListener('keydown',keydown);flight.destroy();host.replaceChildren()}};
  }
  w.MCGates={mount};
})(window);
