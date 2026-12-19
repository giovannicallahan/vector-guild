/* Supply Depot stations, Foundations Q02–Q04. Only the regular mission checker awards progress. */
(function (root) {
  'use strict';
  const stations = [
    ['rivets','Rivets','q01'], ['shuttle','Shuttle','q02'],
    ['racks','Water','q03'], ['boxing','Packing','q04']
  ];
  const titles = {q02:'Shuttle manifest', q03:'Water storage', q04:'Packing line'};
  const positive = (...values) => values.every(x=>Number.isSafeInteger(x) && x>0);
  // Reject stale pack data before replacing the normal text prompt.
  function model(q) {
    if (!q || q.parent || !q.params || q.answer?.length !== 2) return null;
    const {a,b,c,k,m,r,d,q:count} = q.params;
    const [x,y] = q.answer;
    if (q.id==='q02' && positive(a,b,c) && x===a+b && y===x-c && y>0) return {
      art:root.VGShuttle,
      actions:[['Morning',`${a} packs`],['Land shuttle',`+${b}`],['Send rover',`−${c}`]],
      question:`How many packs are in stock after delivery? How many remain after the rover leaves?`,
      steps:[`Start with ${a} packs. Land the shuttle to unload ${b} more.`,
             `The shuttle adds ${b} packs to the original ${a}. Now send ${c} to the survey team.`,
             `The rover takes ${c} packs from the new stock. How many are left?`],
      equations:[`${a} + ${b} = ${x}`,`${x} − ${c} = ${y}`]
    };
    if (q.id==='q03' && positive(k,m,r) && x===k*m && y===x*r) return {
      art:root.VGRacks,
      actions:[['One shelf',`${m} jugs`],['Fill rack',`${k} shelves`],['Stock depot',`${r} racks`]],
      question:`How many jugs fit on one rack? How many fit on all ${r} racks?`,
      steps:[`Each shelf holds ${m} jugs. Count the groups of ten and the extra jugs.`,
             `Stack ${k} identical shelves to make a rack. Each shelf still holds ${m} jugs.`,
             `Make ${r} copies of the full rack. Each copy holds the same number of jugs.`],
      equations:[`${k} × ${m} = ${x}`,`${x} × ${r} = ${y}`]
    };
    if (q.id==='q04' && positive(d,count,r) && r<d && x===count && y===r) {
      const total=d*count+r;
      return {
        art:root.VGBoxing, capacity:d, total, count,
        question:`Pack ${total} rations into boxes of ${d}. How many full boxes can you make? How many rations remain?`,
        equations:[`${count} × ${d} = ${count*d}`,`${total} − ${count*d} = ${r}`]
      };
    }
    return null;
  }
  function html(q) {
    const m=model(q), svg=m?.art?.scene(q.params);
    if (!svg) return '';
    const controls=m.actions
      ? m.actions.map(([label,number],i)=>`<button type="button" data-phase="${i}" aria-pressed="${i===0}"><b>${number}</b>${label}</button>`).join('')
      : [10,5,1].map(n=>`<button type="button" data-pack="${n}"><b>+${n}</b>${n===1?'box':'boxes'}</button>`).join('')+
        '<button type="button" data-undo disabled><b aria-hidden="true">↶</b>Undo</button>';
    return `<section class="mc-sim" data-step="0" aria-label="${titles[q.id]}">
      <div class="mc-sim-question">${m.question}</div>
      <div class="mc-sim-world" aria-hidden="true">${svg}</div>
      <div class="mc-sim-controls" role="group" aria-label="${m.actions?'Explore each stage':'Pack full boxes'}">${controls}</div>
      <div class="mc-sim-caption" role="status">${m.steps?.[0]||`${m.total} rations ready. Pack full boxes of ${m.capacity}: try ten boxes at once.`}</div>
    </section>`;
  }
  function mount(host,q) {
    const el=host.querySelector?.('.mc-sim'), m=model(q);
    if (!el?.querySelector || !m?.art) return null;
    const caption=el.querySelector('.mc-sim-caption');
    if (!caption) return null;
    let phase=0, packed=0, solved=false;
    const changes=[];
    const phaseButtons=el.querySelectorAll('[data-phase]');
    const packButtons=el.querySelectorAll('[data-pack]');
    const undo=el.querySelector('[data-undo]');
    function draw() {
      el.dataset.step=String(phase);
      if (m.actions) {
        phaseButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===phase)));
        caption.textContent=m.steps[phase];
      } else {
        /* The station packs boxes and says how many rations went in. It never prints what is left over: the
           player works that out and types it (onramp-6). The loose rations show only once the answer is right. */
        const remaining=m.total-packed*m.capacity;
        m.art.draw(el,packed,solved);
        packButtons.forEach(b=>b.disabled=Number(b.dataset.pack)*m.capacity>remaining);
        undo.disabled=!changes.length;
        caption.textContent=packed===0 ? `${m.total} rations ready. Pack full boxes of ${m.capacity}: try ten boxes at once.`
          : `${packed} ${packed===1?'box':'boxes'} × ${m.capacity} = ${packed*m.capacity} packed. `+
            (remaining<m.capacity ? `The line has stopped. How many of the ${m.total} rations are left over? Type it below.` : 'Keep packing.');
      }
    }
    function move(to) {
      if (to!==phase && q.id==='q02') {
        // The shuttle descends during the first transition, the rover leaves on the second.
        if (to===0) root.VGRadio?.cue('launch',.95);
        else if (to===1 && phase===0) root.VGRadio?.cue('landing',.95);
        else if (to===2) root.VGRadio?.cue('rover',.85);
      }
      phase=to;
    }
    phaseButtons.forEach((b,i)=>{b.onclick=()=>{move(i);draw()}});
    packButtons.forEach(b=>{b.onclick=()=>{
      const n=Number(b.dataset.pack);
      if (packed+n>m.count) return;
      changes.push(n);packed+=n;draw();
    }});
    if (undo) undo.onclick=()=>{packed-=changes.pop()||0;draw()};
    draw();
    return {
      check(checks) {
        if (m.actions) move(checks[0]?2:1);
        else if (checks[0] && packed<m.count) {
          changes.push(m.count-packed);
          packed=m.count;
        }
        if (!m.actions) solved=checks.every(Boolean);
        draw();
        if (checks.every(Boolean)) caption.textContent=m.equations.join('   ·   ');
        else if (!m.actions && checks[0] && !checks[1]) caption.textContent=`${m.count} full boxes hold ${m.count} × ${m.capacity} = ${m.count*m.capacity} rations. Take that away from the ${m.total} that arrived.`;
      },
      finish() {
        el.querySelectorAll('button').forEach(b=>b.disabled=true);
        el.classList.add('mc-sim-done');
      }
    };
  }
  // Free play owns a separate, temporary generator seed. It cannot modify the
  // campaign roll, notebook or stars, even when experimenting before a lesson.
  function labHTML(initial,rivet) {
    return `<section class="mc-depot-lab" aria-label="Supply Depot free play">
      <div class="mc-lab-nav" role="group" aria-label="Choose a station">${stations.map(([key,label])=>
        `<button type="button" data-station="${key}" aria-pressed="${initial===key}">${label}</button>`).join('')}</div>
      <div class="mc-lab-body">${rivet.demoHTML()}</div>
    </section>`;
  }
  function mountLab(host,initial,rivet,byId,gen) {
    const lab=host.querySelector?.('.mc-depot-lab');
    if (!lab?.querySelector) return;
    const body=lab.querySelector('.mc-lab-body'), buttons=lab.querySelectorAll('[data-station]');
    if (!body) return;
    let roll=0;
    function select(key,shuffle=false) {
      const station=stations.find(s=>s[0]===key);
      if (!station) return;
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.station===key)));
      const id=station[2];
      if (key==='rivets') {
        body.innerHTML=rivet.demoHTML();rivet.mountDemo(body);return;
      }
      const q=gen.instance(byId.get(id),0,shuffle?++roll:0), m=model(q);
      const scene=html(q);
      if (!scene) {body.textContent='This station could not load. Try another one.';return}
      body.innerHTML=`<div class="mc-station-head"><h3 tabindex="-1">${titles[id]}</h3><button type="button" class="secondary" data-reroll>New numbers</button></div>
        ${scene}<details class="mc-work"><summary>Show the calculation</summary><p>${m.equations.join(' · ')}</p></details>`;
      mount(body,q);
      body.querySelector('[data-reroll]').onclick=()=>select(key,true);
      if (shuffle) body.querySelector('[data-reroll]').focus({preventScroll:true});
    }
    buttons.forEach(b=>{b.onclick=()=>select(b.dataset.station)});
    select(initial);
  }
  const api={model,html,mount,labHTML,mountLab,titles,hasStation:key=>stations.some(s=>s[0]===key)};
  root.VGDepot=api;
  if (typeof module!=='undefined'&&module.exports) module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
