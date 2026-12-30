/* Local horizontal comparison in Earth's rotating frame. NOAA's glossary
   gives the side rule. Distances, exaggerated curvature and stations are
   synthetic. https://tidesandcurrents.noaa.gov/glossary.html */
(function(w) {
  'use strict';
  const accepts=id=>id==='U11-P03-C04-T02';
  const initial=Object.freeze({region:'north',heading:2,reverse:true,up:1,ship:-1,net:0,help:0});
  const names=['north','east','south','west'], regions=['north','south','equator'];
  const lat={north:'Northern midlatitudes',south:'Southern midlatitudes',equator:'Equator'};
  const axis=[[0,1],[1,0],[0,-1],[-1,0]];
  const turn=region=>region==='north'?1:region==='south'?-1:0;
  const signed=n=>n<0?'−'+(-n):n>0?'+'+n:'0';
  const side=n=>n<0?'port':n>0?'starboard':'center';
  const shipLabel=n=>n?Math.abs(n)+' m '+side(n):'center';
  const geo=([e,n])=>e ? Math.abs(e)+' m '+(e>0?'east':'west') : n ? Math.abs(n)+' m '+(n>0?'north':'south') : 'no sideways shift';
  const difference=(a,b)=>[a[0]-b[0],a[1]-b[1]];
  const bounded=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
  // Heading indices advance clockwise. In local coordinates right is
  // positive across the initial course, even when the map rotates.
  const vector=(h,forward,right)=>axis[h].map((v,i)=>v*forward+axis[(h+1)%4][i]*right || 0);
  function measure(r) {
    if (!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).length!==7||
        !Object.keys(initial).every(k=>Object.hasOwn(r,k))||!regions.includes(r.region)||
        !bounded(r.heading,0,3)||!bounded(r.up,0,3)||typeof r.reverse!=='boolean'||
        !bounded(r.ship,-2,2)||!bounded(r.net,-1,1)||!bounded(r.help,0,3)) return null;
    const h=r.heading, face=r.reverse?-1:1, bow=(h+(r.reverse?2:0))%4;
    const bend=2*turn(r.region), goal=face*bend || 0, miss=goal-r.ship-r.net;
    const end=n=>vector(h,6,n);
    return {h,bow,bend,goal,miss,ok:miss===0,straight:end(0),ship:end(face*r.ship),net:end(face*(r.ship+r.net)),buoy:end(bend)};
  }
  function sample(p,t) {
    const u=Math.min(1,Math.max(0,t));
    return vector(p.h,6*u,p.bend*u*u);
  }
  function project(p,up,point) {
    const [e,n]=difference(point,vector(p.h,3,0));
    const dot=v=>e*v[0]+n*v[1];
    return [273+47*dot(axis[(up+1)%4]),211-47*dot(axis[up])];
  }
  function feedback(r,p) {
    const where=geo(difference(p.buoy,p.straight));
    const rule=p.bend?`Facing ${names[p.h]}, the buoy bends ${p.bend>0?'right':'left'} (${where}).`:
      'At the equator the local horizontal Coriolis term is zero. The buoy follows the straight line.';
    if (p.ok) return 'Buoy recovered. '+rule+' The sampler met it at '+shipLabel(p.goal)+' relative to the ship’s heading.';
    const offset=r.ship+r.net;
    let why='Shift the ship or its sampler toward the buoy.';
    if (!p.bend) why='Cancel the two offsets or center both controls.';
    else if (offset===-p.goal) why=r.reverse?'The bow faces against the drift. Right for the buoy is left for the ship.':'Your sampler is on the opposite side of the straight track.';
    else if (!offset) why='The sampler stayed on the straight track.';
    else if (Math.sign(offset)===Math.sign(p.goal)) why=Math.abs(offset)>2?'You reached past the buoy.':'The sampler is on the correct side but one meter short.';
    return `Miss. The buoy is ${Math.abs(p.miss)} m to ${side(p.miss)} of the sampler. ${rule} ${why}`;
  }
  function verify(id,r) {
    const p=accepts(id)&&measure(r);
    if (!p) return null;
    const hint=['',' Mira’s first hint.',' Mira’s second hint.',' Mira’s worked example.'][r.help];
    return {ok:p.ok,summary:`${lat[r.region]}. Buoy heads ${names[p.h]}, ship faces ${names[p.bow]}, map up ${names[r.up]}. Ship ${shipLabel(r.ship)}, sampler ${shipLabel(r.net)}. ${feedback(r,p)}${hint}`};
  }
  const hints=['',
    'Mira · Face along the buoy’s initial arrow. Horizontal deflection is right in the Northern Hemisphere and left in the Southern Hemisphere. At the equator it vanishes in this model.',
    'Mira · Rotate the chart without changing either heading. If the ship faces the buoy, their left and right sides are reversed. Add the sampler’s reach to the ship’s shift.',
    'Mira · On a different course a southern buoy heads east and bends 3 m left, toward north. A west-facing ship has north on its starboard side. Shifting 2 m starboard and extending 1 m starboard puts the sampler 3 m north.'
  ];

  function task(id,n=0,advanced=false) {
    if (!accepts(id)||!Number.isSafeInteger(n)||n<0) return null;
    n%=10007;
    const h=(n+(advanced?1:3))%4, region=regions[(n+(advanced?1:0))%3];
    const forward=11+n%8+(advanced?1:0), width=3+n%3+(advanced?1:0);
    const bend=turn(region)*width, endpoint=vector(h,forward,bend);
    const station=advanced?[2+n%2,-(1+n%3)]:[0,0], answer=difference(endpoint,station);
    const situation=advanced?`An aircraft must locate a practice float. Its camera is aimed ${station[0]} m east and ${-station[1]} m south of the release point.`:
      'A research balloon sends a horizontal position update from a practice flight.';
    const scene=`${situation} ${lat[region]}. Initial heading ${names[h]}. The tracker shows ${names[(h+1)%4]} at the top. Start with ${forward} m straight ahead. Add a ${width} m horizontal Coriolis offset at midlatitudes or zero at the equator. Use east and north as positive.`;
    const reason=region==='equator'?'At the equator there is no horizontal bend here.':
      `Facing ${names[h]}, ${bend>0?'right':'left'} gives ${geo(vector(h,0,bend))}.`;
    return {scene,questions:['east','north'].map((direction,i)=>{
      const diagnosis={[-answer[i]]:'Check the compass sign for that direction.'};
      if (advanced) diagnosis[endpoint[i]]='That coordinate starts at release. Account for the current camera aim.';
      delete diagnosis[answer[i]];
      return {ask:advanced?`What signed ${direction} adjustment should the camera make from its current aim?`:
        `What is the signed ${direction} displacement from release?`,
        number:answer[i],unit:'m',numericTolerance:0,diagnosis,
        why:reason+' '+(advanced?`For ${direction}, subtract the camera position. ${signed(endpoint[i])} − (${signed(station[i])}) = ${signed(answer[i])} m.`:
          `The ${direction} component is ${signed(answer[i])} m.`),
        clue:'Face along the initial heading. Use compass directions regardless of which way the display faces.'+
          (advanced?' Subtract the current aim on this axis.':'')};
    })};
  }

  function chart(r,p,done,play) {
    const pos=point=>project(p,r.up,point), pin=point=>'translate('+pos(point)+')';
    const facing=h=>(h-r.up)*90;
    const grid=Array.from({length:11},(_,i)=>`M${273+(i-5)*47} 0v422M0 ${211+(i-5)*47}h546`).join('');
    const wave=Array.from({length:28},(_,i)=>`M${i*127%505} ${i*83%399}q7-6 15 0t15 0`).join(' ');
    const compass=[[273,29],[524,219],[273,407],[23,219]].map(([x,y],i)=>
      `<text x="${x}" y="${y}">${names[(r.up+i)%4][0].toUpperCase()}</text>`).join('');
    const trace=Array.from({length:25},(_,i)=>pos(sample(p,i/24)));
    const buoy=done?p.buoy:[0,0];
    const arrival=done ? `<path d="M${trace[0]} Q${pos(vector(p.h,3,0))} ${trace.at(-1)}" stroke="#ffd282" stroke-width="5"/>
      ${p.ok?'':`<path d="M${pos(p.buoy)}L${pos(p.net)}" stroke="#ffadac" stroke-width="5" stroke-dasharray="4 7"/>`}`:'';
    const desc=`Map up ${names[r.up]}. Buoy heads ${names[p.h]}, ship faces ${names[p.bow]}. Ship ${shipLabel(r.ship)}. Sampler ${shipLabel(r.net)}.`;
    return `<svg viewBox="0 0 546 422" fill="none" role="img" aria-label="${desc}" stroke-linecap="round" stroke-linejoin="round" focusable="false">
      <path d="${grid}" stroke="#94dfed" opacity=".26" stroke-width="1.3"/>
      <path d="${wave}" stroke="#9cfff9" opacity=".22" stroke-width="2"/>
      <g font-size="26" font-weight="700" text-anchor="middle" fill="#e3fcff" stroke="#092a42" stroke-width="6" paint-order="stroke">${compass}</g>
      <g transform="${pin(p.straight)} rotate(${facing(p.h)})">
        <path d="M-155 0H155" stroke="#a4c6ff" stroke-width="3" stroke-dasharray="3 7"/>
        ${Array.from({length:7},(_,i)=>`<path d="M${47*(i-3)} -8v16" stroke="#c3dafa" stroke-width="2"/>`).join('')}
        <path d="M0 282V0" stroke="#d4eefa" stroke-width="3" stroke-dasharray="7 8"/>
        <path d="M0 203v-40l-9 12m9-12 9 12" stroke="#ffd07b" stroke-width="5"/>
      </g>
      <g transform="${pin(p.ship)} rotate(${facing(p.bow)})">
        <path d="M0 -27Q16 -16 16 0L14 23H-14L-16 0Q-16 -16 0 -27Z" stroke="#eaf9ff" fill="#387396" stroke-width="3"/>
        <path d="M-8 -12L0 -22 8 -12M-8 12H8" stroke="#ebf8ff" stroke-width="4"/>
        <path d="M0 0h${r.net*47}" stroke="#8effd8" stroke-width="7"/>
      </g>
      ${arrival}
      <circle transform="${pin(p.net)}" r="17" stroke="#86ffdc" stroke-width="4" fill="#164953"/>
      <g transform="${pin(buoy)}">
        ${play ? `<animateTransform attributeName="transform" type="translate" values="${trace.join(';')}" dur="1.2s"/>` : ''}
        <circle r="10" fill="#ff9c35" stroke="#ffe7ab" stroke-width="3"/>
        <path d="M-7 0H7" stroke="#fff7cf" stroke-width="5"/>
      </g>
    </svg>`;
  }

  function mount(el,id,{saved=[],onRun}={}) {
    if (!accepts(id)) return ()=>{};
    const history=saved.filter(measure), motion=w.matchMedia('(prefers-reduced-motion: reduce)');
    let plan=history.at(-1)||initial, ref=history.length-1, landed=!!history.length, replay=false, help=0;
    const btn=(k,label)=>`<button type="button" data-tw="${k}">${label}</button>`;
    el.innerHTML=`<section class="tw-lab" aria-label="Buoy recovery"><div class="tw-grid">
      <div class="py-scene tw-view">
        <div class="tw-head"><b></b><span></span></div>
        <div class="tw-status" role="status" aria-atomic="true"></div>
        <div class="tw-chart"></div>
        <div class="tw-key"><span>● Buoy</span><span>○ Sampler</span><span>1 m grid</span></div>
      </div>
      <div class="py-panel py-controls tw-controls">
        <h2>Recover the drift buoy</h2>
        <p>Catch the buoy at the dotted line. After 6 m forward it will be 2 m to one side in either midlatitude region. At the equator it goes straight.</p>
        <div class="tw-row tw-region" role="group" aria-label="Buoy region">
          ${btn('north','North')}${btn('equator','Equator')}${btn('south','South')}
        </div>
        <div class="tw-row">${btn('heading','')}${btn('flip','')}</div>
        ${btn('rotate','')}
        <div class="tw-label">Shift ship from the center</div>
        <div class="tw-shift">
          <button type="button" data-tw="ship-minus" aria-label="Move ship one meter to port">−</button>
          <output aria-label="Ship offset"></output>
          <button type="button" data-tw="ship-plus" aria-label="Move ship one meter to starboard">+</button>
        </div>
        <div class="tw-label">Sampler · 1 m either side or center</div>
        <div class="tw-row tw-net" role="group" aria-label="Sampler setting">${btn('port','Port')}${btn('center','Center')}${btn('starboard','Starboard')}</div>
        <p class="tw-rule">Face the ship’s bow. Port is left (−), starboard is right (+).</p>
        <button type="button" class="py-main" data-tw="run">Release buoy</button>
        <div class="tw-row tw-help">${btn('hint','Ask Mira')}
          <details><summary>Model limits</summary>
            <p>Face the buoy’s initial heading for its deflection. Look along the ship for its controls. Changing course turns both headings. Flip the ship to reverse just its bow. The dashed track shows the unbent course.</p>
            <p>A training diagram exaggerates the local horizontal Coriolis effect. The 2 m offset is given. The curve illustrates the side only. We ignore waves, wind, other currents and hull size.</p>
          </details>
        </div>
        <div class="tw-hint" role="status"></div>
      </div>
      <div class="py-report py-controls tw-log" hidden>
        <div class="tw-row"><label>Compare <select data-tw="compare" aria-label="Trial to compare"></select></label>${btn('replay','Replay')}</div>
        <div class="tw-last"></div><div class="tw-change" aria-live="polite"></div>
      </div>
    </div></section>`;
    const root=el.firstElementChild, $=sel=>root.querySelector(sel), control=k=>$('[data-tw="'+k+'"]');
    const select=control('compare');
    const set=(node,value)=>{if(node.textContent!==value) node.textContent=value;};
    const lock=(key,v)=>control(key).setAttribute('aria-disabled',String(v));
    function list() {
      select.innerHTML=history.map((r,i)=>`<option value="${i}">Trial ${i+1} · ${measure(r).ok?'caught':'miss'}</option>`).reverse().join('');
    }
    function draw(play=false) {
      const r=replay?history[ref]:plan, p=measure(r), done=landed||replay;
      root.dataset.phase=!done?'ready':p.ok?'caught':'miss';
      root.dataset.replay=String(replay);
      set($('.tw-head b'),(replay?'Replay · ':'')+lat[r.region]);
      set($('.tw-head span'),'Map up · '+names[r.up]);
      $('.tw-chart').innerHTML=chart(r,p,done,play&&!motion.matches);
      set($('.tw-status'),done?feedback(r,p):
        `Buoy heads ${names[p.h]}. Ship faces ${names[p.bow]}. Sampler ${geo(difference(p.net,p.straight))} from the straight track.`);
      for (const key of regions) control(key).setAttribute('aria-pressed',String(r.region===key));
      for (const key of ['port','center','starboard']) control(key).setAttribute('aria-pressed',String(side(r.net)===key));
      set(control('heading'),'Course · '+names[p.h]+' ↻');
      set(control('flip'),'Ship · '+names[p.bow]+' ⇄');
      set(control('rotate'),'Rotate map · '+names[r.up]+' up');
      set($('output'),shipLabel(r.ship));
      for (const key of [...regions,'heading','flip','rotate','port','center','starboard','run','hint']) lock(key,replay);
      lock('ship-minus',replay||r.ship===-2);
      lock('ship-plus',replay||r.ship===2);
      set(control('hint'),['Ask Mira','Next hint','Worked example','Hide hint'][help]);
      set($('.tw-hint'),hints[replay?0:help]);
      $('.tw-log').hidden=!history.length;
      if (history.length) {
        select.value=String(ref);
        select.disabled=replay;
        set(control('replay'),replay?'Return to plan':'Replay');
        set($('.tw-last'),verify(id,history[ref]).summary);
        const diff=Math.abs(p.miss)-Math.abs(measure(history[ref]).miss);
        set($('.tw-change'),replay?'Replay only. Your plan is unchanged.':!done?'Release to compare this plan.':
          diff?Math.abs(diff)+' m '+(diff<0?'closer to':'farther from')+' the buoy.':'Same distance from the buoy.');
      }
    }
    function click(e) {
      const b=e.target.closest('button[data-tw]');
      if (!b||b.getAttribute('aria-disabled')==='true') return;
      const key=b.dataset.tw;
      if (key==='replay'&&ref>=0) {
        replay=!replay;
        draw(replay);
        $('.tw-status').scrollIntoView({block:'nearest'});
        return;
      }
      if (replay) return;
      if (key==='run') {
        history.push(plan);
        ref=Math.max(0,history.length-2);
        landed=true;
        list();
        draw(true);
        $('.tw-status').scrollIntoView({block:'nearest'});
        onRun(plan);
        return;
      }
      if (key==='hint') {
        help=(help+1)%4;
        plan={...plan,help:Math.max(plan.help,help)};
        draw();
        return;
      }
      if (key==='rotate') {
        plan={...plan,up:(plan.up+1)%4};
        draw();
        return;
      }
      const next={...plan};
      if (regions.includes(key)) next.region=key;
      else if (key==='heading') next.heading=(next.heading+1)%4;
      else if (key==='flip') next.reverse=!next.reverse;
      else if (key==='ship-minus'||key==='ship-plus') next.ship+=key==='ship-plus'?1:-1;
      else if (['port','center','starboard'].includes(key)) next.net=['port','center','starboard'].indexOf(key)-1;
      else return;
      if (!measure(next)||Object.keys(plan).every(k=>next[k]===plan[k])) return;
      if (landed) ref=history.length-1;
      landed=false;
      plan=next;
      draw();
    }
    function choose() {
      if (!replay&&select.selectedIndex>=0) {
        ref=Number(select.value);
        draw();
      }
    }
    list();
    draw();
    root.addEventListener('click',click);
    select.addEventListener('change',choose);
    return ()=>{
      root.removeEventListener('click',click);
      select.removeEventListener('change',choose);
      root.remove();
    };
  }
  const api=Object.freeze({accepts,verify,task,mount,measure,sample,project});
  w.TurningMission=api;
  if (typeof module!=='undefined'&&module.exports) module.exports=api;
})(typeof window==='undefined'?globalThis:window);
