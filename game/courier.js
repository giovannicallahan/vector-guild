/* Orbital Courier. A completely separate, replayable flight deck. The preview,
   flight animation, instrument readings and final catch use the same trajectory.
   Distances in metres, time in seconds and velocities in metres per second. */
(function (root) {
  'use strict';
  const names = ['Lumen','Canopy','Morrow','Kite'];
  const skies = [
    ['#152440','#285773','#77ede5','#437893','#61bab7'],
    ['#102a3d','#21625d','#dcf679','#327f78','#95c472'],
    ['#211d47','#65528b','#ffca91','#604389','#cf808d'],
    ['#10274c','#375398','#e2c5ff','#366693','#9e8add']
  ];
  const speed = (label,min,max,step,start) => ({label,min,max,step,start});
  const dec = n => String(Math.round(n * 10) / 10);
  const times = (a,b) => `${a} × ${b}`;
  const position = (x,y) => `${dec(x)} m east${y ? ', '+dec(Math.abs(y))+' m '+(y > 0 ? 'up' : 'down') : ''}`;
  function leg(index, route = 0) {
    // Every destination is reachable exactly with a tick of each dial. Replays vary the payload rendezvous.
    const r = [0,1,2].includes(route) ? route : 0;
    const name = names[index], colours = skies[index];
    if (index === 0) {
      const t = [4,3,5][r], x = [240,150,200][r];
      return {index,name,colours,t,x,y:0, controls:[speed('Cruise speed',20,80,10,30)],
        title:'Light the runway',
        brief:`Lumen’s runway is dark. Deliver a battery ${x} m east in ${t} s.`,
        hint:'Multiply your speed by the flight time. The small dots show each passing second.',
        story:'The lamps blink on. A greenhouse sends a faint call through the new beacon.'};
    }
    if (index === 1) {
      const t = 3, x = [150,120,180][r], y = [60,30,90][r];
      return {index,name,colours,t,x,y, controls:[speed('East speed',20,70,10,30), speed('Up speed',0,40,10,10)],
        title:'Catch the greenhouse',
        brief:`Fly ${x} m east and ${y} m up in 3 s. Drift is 10 m/s down.`,
        hint:'Steer each direction separately. Multiply east speed by 3. Subtract 10 from up speed before multiplying by 3.',
        story:'Seeds float into the planting bay. The gardeners send fresh supplies for a moon clinic.'};
    }
    if (index === 2) {
      const t = 4, g = [6,4,8][r], x = 160;
      return {index,name,colours,t,x,y:0,g, controls:[speed('Lift speed',4,20,2,6)],
        title:'Arc over the moon',
        brief:`Autopilot handles the eastward flight. Reach the clinic at launch height in 4 s. Gravity takes away ${g*t*t/2} m of height.`,
        hint:`Gravity changes vertical speed by ${g} m/s each second. In 4 s you fall ${g} × 4 × 4 ÷ 2 = ${g*t*t/2} m below the straight path. Balance that drop with lift speed × 4.`,
        story:'The clinic’s hatch swings open. One last message arrives from a scout on its way home.'};
    }
    const t = 3, x = [180,120,90][r], drift = [10,20,20][r];
    return {index,name,colours,t,x,y:0,drift, controls:[speed('Chase speed',30,90,10,40)],
      title:'Intercept the scout',
      brief:`Kite starts ${x} m ahead and travels east at ${drift} m/s. Catch it in 3 s to pass over the last fuel cell.`,
      hint:'The scout keeps moving. Add its speed × 3 to the starting gap. Your speed × 3 must reach that new position.',
      story:'Kite fires its engines. Four bright signals trace a safe route home.'};
  }
  function at(l, v, time) {
    const vx = l.g ? l.x / l.t : v[0];
    const vy = l.g ? v[0] : v.length === 2 ? v[1] - 10 : 0;
    return {x:vx*time, y:vy*time-(l.g||0)*time*time/2, vx, vy:vy-(l.g||0)*time};
  }
  const target = (l,time) => ({x:l.x+(l.drift||0)*time, y:l.y});
  function result(l,v) {
    const ship=at(l,v,l.t), goal=target(l,l.t);
    const dx=ship.x-goal.x, dy=ship.y-goal.y;
    const notes=[];
    if (dx) notes.push(`${Math.abs(dx)} m ${dx > 0 ? 'too far east' : 'short'}`);
    if (dy) notes.push(`${Math.abs(dy)} m too ${dy > 0 ? 'high' : 'low'}`);
    const work=l.g ? `Height = ${times(v[0],l.t)} − ${l.g*l.t*l.t/2} = ${ship.y} m.`
      : v.length===2 ? `East = ${times(v[0],l.t)} = ${ship.x} m. Up = (${v[1]} − 10) × 3 = ${ship.y} m.`
      : `You flew ${times(v[0],l.t)} = ${ship.x} m.` + (l.drift ? ` Kite reached ${l.x} + ${times(l.drift,l.t)} = ${goal.x} m.` : '');
    return {hit:!dx&&!dy, gap:notes.join(', '), work};
  }
  function progress(data) {
    const stage=Number.isInteger(data?.stage)&&data.stage>=0&&data.stage<=4 ? data.stage : 0;
    const clean=Number.isInteger(data?.clean)&&data.clean>=0&&data.clean<=stage ? data.clean : 0;
    const best=Number.isInteger(data?.best)&&data.best>=0&&data.best<=4 ? data.best : 0;
    return {stage,clean,best,route:[1,2].includes(data?.route) ? data.route : 0,miss:data?.miss===true};
  }

  // The local coordinate system is isotropic. Fit every possible flight without
  // rescaling while the player aims. The lower strip of the viewport is the horizon.
  function chart(l) {
    const max=l.controls.map(c=>c.max),min=l.controls.map(c=>c.min);
    const bottom=Math.min(0,at(l,min,l.t).y);
    const peak=l.g ? Math.min(l.t,max[0]/l.g) : l.t;
    const top=Math.max(0,at(l,max,peak).y);
    const unit=Math.min(284/at(l,max,l.t).x,132/(top-bottom || 1));
    const base=104+(top+bottom)*unit/2;
    const project=p=>[42+p.x*unit,base-p.y*unit];
    const point=(v,t)=>project(at(l,v,t));
    function path(v,t) {
      const start=point(v,0), mid=point(v,t/2), end=point(v,t);
      // The exact trajectory is a quadratic. Interpolate its mid-flight position.
      const control=mid.map((k,i)=>2*k-(start[i]+end[i])/2);
      return `M${start} Q${control} ${end}`;
    }
    return {project,point,path};
  }
  let instance = 0;
  function sky(id,l) {
    const [top,sea,light,a,b]=l.colours;
    let stars='';
    for (let i=1;i<80;i++) {
      const x=(i*127+i*i*11)%379, y=(i*43+i*i*3)%213;
      stars += `<circle cx="${x}" cy="${y}" r="${i%8 ? '.65':'1.25'}" opacity="${.3+i%6*.12}"/>`;
    }
    return `<defs>
      <linearGradient id="${id}night" x1=".2" x2=".83" y2="1">
        <stop stop-color="#070e22"/><stop offset=".46" stop-color="${top}"/><stop offset="1" stop-color="${sea}"/>
      </linearGradient>
      <radialGradient id="${id}halo"><stop stop-color="${light}" stop-opacity=".63"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}horizon" x2=".1" y2="1"><stop stop-color="${light}"/><stop offset=".1" stop-color="${a}"/><stop offset=".68" stop-color="#0b1a31"/></linearGradient>
      <radialGradient id="${id}moon" cx=".22" cy=".19" r=".81"><stop stop-color="#fce6c1"/><stop offset=".28" stop-color="${b}"/><stop offset=".9" stop-color="${a}"/><stop offset="1" stop-color="#101c38"/></radialGradient>
      <clipPath id="${id}orb"><circle r="33"/></clipPath>
      <pattern id="${id}grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 0H24V24" fill="none" stroke="#addeed" stroke-opacity=".11" stroke-width="1.1"/></pattern>
    </defs>
    <rect width="380" height="222" fill="url(#${id}night)"/>
    <ellipse cx="116" cy="185" rx="260" ry="79" transform="rotate(-28 116 185)" fill="url(#${id}halo)" opacity=".32"/>
    <g class="cf-stars" fill="#e1fcff">${stars}</g>
    <g transform="translate(${[303,75,275,115][l.index]} ${[17,25,13,23][l.index]}) rotate(-21)">
      <circle r="61" fill="url(#${id}halo)" opacity=".48"/>
      <ellipse rx="53" ry="10" fill="none" stroke="${light}" stroke-opacity=".62" stroke-width="4"/>
      <circle r="33" fill="url(#${id}moon)"/>
      <g clip-path="url(#${id}orb)">
        <path d="M-39 -23Q-8 -10 38 -23M-39 -12Q-10 1 39 -15M-34 10Q-7 21 38 8" fill="none" stroke="#fffde4" opacity=".23" stroke-width="5"/>
        <path d="M-32 11Q3 26 28 -18Q49 54 -40 36" fill="#051027" opacity=".35"/>
      </g>
      <path d="M-53 0A53 10 0 0 0 53 0" fill="none" stroke="#fff5cd" stroke-opacity=".65" stroke-width="3"/>
    </g>
    <path d="M-12 222Q130 157 396 216" stroke="url(#${id}halo)" stroke-width="16" fill="none"/>
    <path d="M-12 222Q130 157 396 216V231H-12Z" fill="url(#${id}horizon)" stroke="${light}" stroke-width="2"/>
    <path d="M0 216L43 206L51 211L98 201L122 203L138 210L177 200L227 203L237 211L281 211L380 220V222H0Z" fill="#0b162a" opacity=".66"/>
    <rect width="380" height="222" fill="url(#${id}grid)"/>`;
  }
  function outpost(id,l,lit) {
    const color=lit?'#ddfb84':l.colours[2];
    const body=[
      '<path d="M-5 -9V-20L5 -20V-9Z" fill="#688299"/><path d="M-7 -20L0 -27L7 -20Z" fill="#fe8761"/><path d="M0 -28V-33" stroke="white"/>',
      '<path d="M-14 -5A14 14 0 0 1 14 -5Z" fill="#70f2da" stroke="white"/><path d="M0 -5Q-14 -17 -7 -13L0 -9Q9 -18 8 -14L4 -5Z" fill="#176346"/>',
      '<rect x="-12" y="-22" width="24" height="21" rx="4" fill="#edf7ff"/><path d="M-7 -12H7M0 -19V-5" stroke="#e95152" stroke-width="5"/>',
      '<path d="M-13 -5L-24 -15L-13 -15L5 -7L16 -5L25 1L16 6L-18 7Z" fill="#e9d4f5"/><path d="M-13 5L-20 15L-8 15L6 5Z" fill="#c991f9"/><path d="M8 -4L17 -2L21 1L10 1Z" fill="#142957"/>'
    ][l.index];
    return `<circle r="43" fill="url(#${id}halo)"/>
      <circle r="29" fill="none" stroke="${color}" stroke-width="1.4" stroke-dasharray="3 4" opacity=".8"/>
      <circle r="22" fill="none" stroke="${color}" stroke-width=".8"/>
      ${l.drift ? '' : '<path d="M-25 -5H25V3H-25Z" stroke="#85cbe7" fill="#355986"/><path d="M-20 -5V3M-15 -5V3M16 -5V3M21 -5V3" stroke="#699abe"/><path d="M-12 -10H12V7L6 13H-6L-12 7Z" fill="#dbe6ee"/>'}
      ${body}
      <rect x="-8" y="-5" width="16" height="12" rx="3" fill="#122237" stroke="${color}" stroke-width="2"/>
      <circle r="3" fill="${color}"/>`;
  }
  // The projection of Surveyor's X axis is 26.93° above horizontal. Level
  // it first, then rotate the whole craft by its instantaneous flight angle.
  function surveyor(id) {
    return `<defs>
      <linearGradient id="${id}jet">
        <stop stop-color="#2c65fe" stop-opacity="0"/><stop offset=".48" stop-color="#278dff" stop-opacity=".64"/>
        <stop offset=".84" stop-color="#51eaff"/><stop offset="1" stop-color="#edfaff"/>
      </linearGradient>
    </defs>
    <g class="cf-plume" fill="url(#${id}jet)">
      <path d="M-30 -7L-55 -4L-30 -1Z M-33 -3L-59 0L-33 3Z M-30 1L-55 4L-30 7Z"/>
    </g>
    <image href="orbit/surveyor.webp" x="-50" y="-50" width="100" height="100" transform="rotate(26.93)"/>`;
  }
  const button=(action,label,cls='',extra='')=>`<button type="button" class="${cls}" data-flight="${action}" ${extra}>${label}</button>`;
  const unit=n=>n+' m/s';
  function dial(c,i,v) {
    return `<div class="cf-dial">
      <label>${c.label} <b>${unit(v)}</b></label>
      <div class="cf-control">${button('less','−','',`data-i="${i}" aria-label="Decrease ${c.label.toLowerCase()}"`)}
      <input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${v}" data-i="${i}"
        aria-label="${c.label}" aria-valuetext="${v} metres per second">
      ${button('more','+','',`data-i="${i}" aria-label="Increase ${c.label.toLowerCase()}"`)}</div>
    </div>`;
  }
  function mount(host,{store=root.VGSave}={}) {
    const id = 'cf' + (++instance) + '-';
    const find = s=>host.querySelector(s);
    let score=progress(store?.meta?.()?.courier),saved=true;
    let l,coords,v,mode,flight,timeId,previous,active=true;
    const cue=name=>root.VGRadio?.cue?.(name);
    function save(){
      if (!store?.putMeta || root.VG_LOAD_FAILED?.length) return false;
      const m=store.meta();
      m.courier={...score};
      return store.putMeta(m)===true;
    }
    const alert=()=>saved?'':'<div class="cf-warning" role="status">Checkpoint not saved. You can keep flying in this session.</div>';
    const banner=()=>`<div class="cf-route" aria-label="Flight ${l.index+1} of 4">
      <span>${l.index+1} / 4</span>${names.map((n,i)=>`<i class="${i<score.stage?'cf-lit':i===l.index?'cf-now':''}" ${i===l.index?'aria-current="step"':''}>${n}</i>`).join('')}
    </div>`;
    function picture() {
      const start=coords.point(v,0);
      const prior=previous && mode==='aim' ? `<path d="${coords.path(previous,l.t)}" fill="none" stroke="#ffac8b" stroke-width="2" stroke-dasharray="3 6" opacity=".75"/>
          <circle cx="${coords.point(previous,l.t)[0]}" cy="${coords.point(previous,l.t)[1]}" r="4" fill="#ffb491"/>` : '';
      return `<div class="cf-scene">
        <svg viewBox="0 0 380 222" role="img" aria-label="${l.name} at ${position(l.x,l.y)}${l.drift ? ', moving east' : ''}. The ship starts on the left.">
          ${sky(id,l)}
          <path d="M${start}h320" stroke="#caf0fb" stroke-width="1" opacity=".33" stroke-dasharray="4 5"/>
          ${prior}
          <path class="cf-trace" fill="none" stroke="#abefec" stroke-width="2" stroke-linecap="round"/>
          <g class="cf-ship">${surveyor(id)}</g>
          <g class="cf-position">${outpost(id,l,flight?.hit)}</g>
          <g class="cf-dots" fill="#f6fcba"></g>
          ${mode==='miss' ? `<circle cx="${coords.point(v,l.t)[0]}" cy="${coords.point(v,l.t)[1]}" r="4" fill="#ffb491" stroke="#29182b" stroke-width="2"/>` : ''}
        </svg>
        <span class="cf-tick" aria-hidden="true"></span>
      </div>`;
    }
    function paint(t) {
      const aiming=mode==='aim';
      const probe=at(l,v,t);
      const dest=coords.project(target(l,t));
      const trace=find('.cf-trace');
      trace.setAttribute('d',coords.path(v,aiming?l.t-1:t));
      if (aiming) trace.setAttribute('stroke-dasharray','3 6');
      const dots=find('.cf-dots');
      if (aiming) dots.innerHTML=Array.from({length:l.t-1},(_,i)=>{
        const [x,y]=coords.point(v,i+1);
        return `<circle cx="${x}" cy="${y}" r="3.5" stroke="#22475d"/>`;
      }).join('');
      find('.cf-position').setAttribute('transform',`translate(${dest})`);
      const angle=-Math.atan2(probe.vy,probe.vx)*180/Math.PI;
      find('.cf-ship').setAttribute('transform',`translate(${coords.project(probe)}) rotate(${angle})`);
      find('.cf-tick').textContent=aiming?'1 dot per second':`${t.toFixed(1)} / ${l.t} s`;
      if(mode==='fly')find('.cf-telemetry').textContent=position(probe.x,probe.y);
    }
    function top() {
      root.VGReading?.resetZoom?.();
      const dialog=host.closest('dialog');
      if(dialog)dialog.scrollTop=0;
      find('h2').focus({preventScroll:true});
    }
    function render(){
      const flying=mode==='fly',hit=flight?.hit;
      const title=flying?'In flight':flight ? (hit ? l.name+' supplied!' : 'Missed the dock') : l.title;
      const lead=flight ? (hit ? l.story : 'You landed '+flight.gap+'. Adjust the controls and try again.')
        : flying ? `Delivering to ${l.name}.` : l.brief;
      let controls='';
      if(mode==='aim'){
        controls=v.map((value,i)=>dial(l.controls[i],i,value)).join('')+
          `<div class="cf-row">${button('help','Flight math','','aria-expanded="false"')}${button('launch','Launch','cf-go')}</div>
           <div class="cf-teach" hidden>${l.hint}</div>`;
      }else if(flying){
        controls='<div class="cf-telemetry" aria-hidden="true"></div>'+button('skip','Skip animation');
      }else{
        const done=score.stage===4;
        const extra=done ? `<b>Route complete</b> First try ${score.clean} / 4. Best ${score.best} / 4.` : '';
        controls=`<div class="cf-teach">${flight.work}</div>${extra ? `<div class="cf-score">${extra}</div>` : ''}
          ${!hit ? button('retry','Adjust flight','cf-go') : done ? button('replay','Fly a new route','cf-go') : button('next','Fly to '+names[score.stage],'cf-go')}`;
      }
      host.innerHTML=`<section class="cf-flight" data-leg="${l.index}" data-state="${mode}" style="--cf-light:${l.colours[2]}">
        ${banner()}<h2 tabindex="-1">${title}</h2><p>${lead}</p>${picture()}${controls}${alert()}
      </section>`;
      paint(flight?l.t:0);
      top();
    }
    function begin(){
      // A completed route stays available as a log when re-entering the activity.
      if (score.stage===4) {
        host.innerHTML=`<section class="cf-flight" data-state="complete">
          <h2 tabindex="-1">Four signals online</h2>
          <p>Your best route had ${score.best} of 4 deliveries on the first try.</p>
          <svg aria-hidden="true" viewBox="0 0 380 222">${sky(id,leg(3,score.route))}
            <path d="M42 164L113 71L204 138L314 79" fill="none" stroke="#cbfdcc" stroke-dasharray="5 6" stroke-width="2"/>
            ${[[42,164],[113,71],[204,138],[314,79]].map((p,i)=>`<g transform="translate(${p})">${outpost(id,leg(i,score.route),true)}</g>`).join('')}
          </svg>
          ${button('replay','Fly a new route','cf-go')}
          <details><summary>Flight log</summary>${names.map((n,i)=>`<p><b>${n}</b> ${leg(i,score.route).story}</p>`).join('')}</details>
        </section>`;
        mode='complete';top();return;
      }
      l=leg(score.stage,score.route);
      coords=chart(l);
      v=l.controls.map(c=>c.start);
      previous=null;
      aim();
    }
    function aim() {
      mode='aim';flight=null;render();
    }
    function update(i,value) {
      if(mode!=='aim'||!l.controls[i]||!Number.isFinite(value))return;
      const c=l.controls[i];
      v[i]=Math.max(c.min,Math.min(c.max,c.min+Math.round((value-c.min)/c.step)*c.step));
      const panel=host.querySelectorAll('.cf-dial')[i],range=panel.querySelector('input');
      range.value=v[i];
      range.setAttribute('aria-valuetext',v[i]+' metres per second');
      panel.querySelector('b').textContent=unit(v[i]);
      paint(0);
    }
    function stop(){
      if(timeId!=null) root.cancelAnimationFrame(timeId);
      timeId=null;
    }
    function land(){
      if(!active||mode!=='fly')return;
      stop();
      flight=result(l,v);
      if(flight.hit){
        if(!score.miss) score.clean++;
        score.stage++;
        score.miss=false;
        if(score.stage===4)score.best=Math.max(score.best,score.clean);
        cue(score.stage===4?'unlock':'landing');
      }else{
        previous=v.slice();score.miss=true;
        cue('countdown');
      }
      saved=save();
      mode=flight.hit?'hit':'miss';
      render();
    }
    function launch(){
      if(mode!=='aim')return;
      mode='fly';cue('launch');
      if(root.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !root.requestAnimationFrame) return land();
      render();
      let start;
      function tick(now){
        if(!active||mode!=='fly')return;
        if(start===undefined)start=now;
        const t=(now-start)/1000;
        if(t>=l.t)return land();
        paint(t);
        timeId=root.requestAnimationFrame(tick);
      }
      timeId=root.requestAnimationFrame(tick);
    }
    function input(e) {
      if(e.target.type==='range')update(+e.target.dataset.i,Number(e.target.value));
    }
    function click(event) {
      const b=event.target.closest('button[data-flight]');
      if(!active||!b||!host.contains(b))return;
      switch(b.dataset.flight){
        case 'more': case 'less': {
          const k=+b.dataset.i;
          update(k,v[k]+(b.dataset.flight==='less'?-1:1)*l.controls[k].step);
          break;
        }
        case 'help': {
          const text=find('.cf-teach');
          text.hidden=!text.hidden;
          b.setAttribute('aria-expanded',String(!text.hidden));
          if(!text.hidden)text.scrollIntoView({block:'nearest',behavior:'instant'});
          break;
        }
        case 'launch': launch(); break;
        case 'skip': land(); break;
        case 'next': begin(); break;
        case 'retry': aim(); break;
        case 'replay':
          score={...progress({best:score.best}),route:(score.route+1)%3};
          saved=save();begin();break;
      }
    }
    function back(){
      if(!active)return false;
      if(mode==='fly'||mode==='miss'){stop();aim();return true;}
      const tip=find('.cf-teach');
      if(mode==='aim'&&tip&&!tip.hidden){
        tip.hidden=true;
        const b=find('[data-flight="help"]');
        b.setAttribute('aria-expanded','false');b.focus();
        return true;
      }
      return false;
    }
    function destroy(){
      active=false;stop();
      host.removeEventListener('input',input);host.removeEventListener('click',click);
    }
    host.addEventListener('input',input);host.addEventListener('click',click);
    begin();
    return {back,destroy};
  }
  root.VGCourier={mount};
  if(typeof module!=='undefined'&&module.exports)module.exports={mount,leg,at,target,result,progress,chart};
})(typeof window!=='undefined'?window:globalThis);
