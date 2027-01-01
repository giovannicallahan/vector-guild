/* A fictional, discrete planning exercise. The map, battery costs, sliders,
   two-link geometry and sample are synthetic. Real navigation and arms:
   https://www.nasa.gov/missions/mars-2020-perseverance/perseverance-rover/nasas-self-driving-perseverance-mars-rover-takes-the-wheel/
   https://www.nasa.gov/missions/mars-2020-perseverance/perseverance-rover/mars-2020-rovers-7-foot-long-robotic-arm-installed/ */
(function(w) {
  'use strict';
  const accepts = id=>id==='path-rover';
  const start = Object.freeze({moves:'EEEE',shoulder:0,elbow:0,help:0});
  const target = [6,2], rocks = [[1,4],[2,2],[3,2],[4,0],[5,3]], sand = [[2,1],[2,3],[4,3]];
  const delta = {E:[1,0],N:[0,1],W:[-1,0],S:[0,-1]};
  const same = (a,b)=>a[0]===b[0] && a[1]===b[1];
  const contains = (cells,p)=>cells.some(c=>same(c,p));
  const add = (a,b)=>[a[0]+b[0],a[1]+b[1]];
  const cell = p=>'('+p.join(', ')+')';
  const signed = n=>n<0 ? '−'+(-n) : n>0 ? '+'+n : '0';
  const link = deg=>delta['ENWS'[(4+deg/90)%4]];
  const obstacle = p=>p[0]<0 || p[0]>6 || p[1]<0 || p[1]>4 ? 'edge' : contains(rocks,p) ? 'rock' : '';
  // Each move is atomic. Keep the rover at the last affordable, clear cell.
  // Arm costs are debited only if both links can deploy in their final pose.
  function measure(r) {
    if (!r || typeof r!=='object' || Array.isArray(r) || Object.keys(r).length!==4 ||
        !Object.keys(start).every(k=>Object.hasOwn(r,k)) ||
        typeof r.moves!=='string' || !/^[NESW]{0,12}$/.test(r.moves) ||
        ![r.shoulder,r.elbow].every(n=>[-90,0,90].includes(n)) || ![0,1,2,3].includes(r.help)) return null;
    const path = [[0,2]], costs = [];
    let at = path[0], energy = 16, blocked = null, issue = '', need = 0;
    for (const key of r.moves) {
      const next = add(at,delta[key]), cost = contains(sand,next) ? 3 : 2;
      issue = obstacle(next) || (same(next,target) ? 'sample' : cost>energy ? 'drive' : '');
      if (issue) { blocked = next; need = cost; break; }
      path.push(next);
      costs.push(cost);
      at=next;
      energy-=cost;
    }
    const drive = 16-energy, arm = r.elbow===0 ? 2 : 3;
    let joint = null, tip = null, deployed = false;
    if (!issue) {
      joint = add(at,link(r.shoulder));
      tip = add(joint,link(r.shoulder+r.elbow));
      if (obstacle(joint) || same(joint,target)) { issue='joint'; blocked=joint; }
      else if (obstacle(tip)) { issue='tip'; blocked=tip; }
      else if (energy<arm) { issue='arm'; need=arm; }
      else {
        deployed=true;
        energy-=arm;
        if (!same(tip,target)) issue='reach';
      }
    }
    return {path,costs,at,blocked,drive,energy,need,arm,joint,tip,deployed,issue,ok:!issue};
  }
  function result(p) {
    const step = p.path.length;
    switch (p.issue) {
      case 'edge': return `Step ${step} goes off the map. The rover stops at ${cell(p.at)}.`;
      case 'rock': return `A rock blocks step ${step} at ${cell(p.blocked)}. Turn before it.`;
      case 'sample': return `Step ${step} would crush the sample. Park short of it and use the arm.`;
      case 'drive': return `Step ${step} needs ${p.need} Wh. Only ${p.energy} Wh remain. Remove a detour or avoid sand.`;
      case 'arm': return `Parking leaves ${p.energy} Wh. The arm needs ${p.arm} Wh. Budget for the pickup too.`;
      case 'joint': case 'tip': {
        const where = {rock:'hits a rock',edge:'leaves the map',sample:'would cover the sample'}[obstacle(p.blocked)||'sample'];
        return `The ${p.issue==='joint'?'elbow joint':'tool'} ${where} at ${cell(p.blocked)}. Change the ${p.issue==='joint'?'shoulder':'elbow'} angle or parking spot.`;
      }
      case 'reach': return `The tool lands at ${cell(p.tip)}. It needs to reach ${cell(target)}. Trace one square per link.`;
      default: return 'Sample secured at (6, 2). The wheels stayed clear and both links fit.';
    }
  }
  function verify(id,r) {
    const p = accepts(id) && measure(r);
    if (!p) return null;
    const hint = ['',' Mira’s first hint.',' Mira’s second hint.',' Mira’s worked example.'][r.help];
    return {ok:p.ok,summary:`${r.moves||'Stationary'}. Shoulder ${signed(r.shoulder)}°, elbow ${signed(r.elbow)}°. Stopped at ${cell(p.at)} with ${p.energy} Wh left after the test. ${result(p)}${hint}`};
  }
  const hints = ['',
    'Mira · Start at the sample and work backward. Which parking spots are exactly two clear arm links away?',
    'Mira · Save 2 Wh for a straight arm or 3 Wh for a bend. Compare the sand along two paths to the same parking spot.',
    'Mira · On a different map, park at (2, 1) to collect at (3, 2). Point east, then turn +90° to reach north. Three firm steps and one sand step cost 9 Wh. The bent arm brings the total to 12 Wh.'
  ];
  const q = (ask,number,unit,why,clue,diagnosis)=>({ask,number,unit,why,clue,numericTolerance:0,diagnosis});
  function task(id,n=0,advanced=false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n<0) return null;
    n%=10007;
    const x=2+n%5,y=1+n%4, north=n%2===0, sign=north ? 1 : -1;
    if (!advanced) {
      const east = 3+n%4, up = 2+n%3, dunes = 1+n%3, charge=19+2*(n%6);
      const drive = 2*(east+up)+dunes, remaining=charge-drive-3;
      const px = x+east, py = y+up;
      return {scene:`On a new clear map, a scout at ${cell([x,y])} drives ${east} steps east and ${up} north. Exactly ${dunes} ${dunes===1?'step crosses':'steps cross'} sand. Each step costs 3 Wh on sand and 2 Wh elsewhere. The first arm link reaches 1 m east, the second 1 m ${north?'north':'south'}. Each coordinate step is 1 m. A bend costs 3 Wh total. The scout starts with ${charge} Wh. East and north increase x and y.`,
        questions:[
          q('What is the planned tool x coordinate?',px+1,'m',`Park at x = ${px}. The east link adds 1 m, reaching ${px+1} m.`,
            'Count the eastward steps, then the first link.',{[px]:'That is the parking position.'}),
          q('What is the planned tool y coordinate?',py+sign,'m',`Park at y = ${py}. The last link changes y by ${signed(sign)} m, reaching ${py+sign} m.`,
            'Check the direction of the second link.',{[py]:'That is where the shoulder sits.'}),
          q('What is the signed energy balance after the full plan? Use a negative number for a shortage.',remaining,'Wh',
            `Driving costs ${east+up-dunes} × 2 + ${dunes} × 3 = ${drive} Wh. The balance is ${charge} − ${drive} − 3 = ${signed(remaining)} Wh.`,
            'Separate the firm and sand steps. Charge for the arm once.',{[remaining+3]:'The bent arm still needs power.'})
        ]};
    }
    const firm = 4+n%3, loose = 3+n%2, back = 3+n%4;
    const charge = 31+4*(n%5), reserve=4+n%3, balance=charge-2*(firm+back)-4*loose-3-reserve;
    const angle = -sign*90;
    return {scene:`A rock blocks ${cell([x+1,y])} beside a parking spot at ${cell([x,y])}. A sample sits at ${cell([x+1,y+sign])}. East and north increase x and y. Two 1 m links must form a right angle. The first points ${north?'north':'south'} to avoid the rock. Counterclockwise is positive. The rover has ${charge} Wh before driving ${firm} firm and ${loose} sand steps out, then ${back} firm steps to a charger after pickup. Firm steps cost 2 Wh, sand now costs 4 Wh. The arm uses 3 Wh. Keep ${reserve} Wh in reserve.`,
      questions:[
        q('What signed elbow turn should follow the first link?',angle,'°',
          `The tool must point east from the joint. From ${north?'north':'south'} that turn is ${signed(angle)}°.`,
          'Turn relative to the first link. Do not measure the angle from the horizontal.',{[-angle]:'That turn would point west.'}),
        q('How much energy remains above the reserve at the charger? Use a negative number for a shortfall.',balance,'Wh',
          `The margin is ${charge} − ${firm+back} × 2 − ${loose} × 4 − 3 − ${reserve} = ${signed(balance)} Wh.`,
          'Include the return drive and the reserve. Use the changed sand price.',
          {[balance+reserve]:'Keep the reserve untouched.',[balance+2*back]:'Include the return drive.'})
      ]};
  }

  const xy = ([x,y])=>[80+76*x,354-76*y];
  const pin = p=>'translate('+xy(p)+')';
  function map(p,play) {
    const stone = rocks.map(pos=>`<g transform="${pin(pos)}">
      <ellipse cy="8" rx="32" ry="23" fill="#422e39"/>
      <path d="M-30 12L-18 -21 3 -30 25 -14 30 15 8 27-18 24Z" fill="#695366" stroke="#f1b69b" stroke-width="2"/>
      <path d="M-30 12L-18 -21 3 -30 25 -14 4 -9-4 6Z" fill="#ae8580"/>
      <path d="M4 -9L25 -14 30 15 8 27Z" fill="#47344a"/>
    </g>`).join('');
    const dune=sand.map(pos=>`<g transform="${pin(pos)}">
      <rect x="-37" y="-37" width="74" height="74" rx="5" fill="#b5633a"/>
      <path d="M-29 -17q14 -9 29 0t29 0 M-29 0q14 -9 29 0t29 0 M-29 17q14 -9 29 0t29 0" stroke="#ffd38e" stroke-width="4" fill="none"/>
    </g>`).join('');
    const cols = Array.from({length:7},(_,x)=>`<text x="${80+x*76}" y="422">${x}</text>`).join('');
    const rows = Array.from({length:5},(_,y)=>`<text x="21" y="${362-y*76}">${y}</text>`).join('');
    const grid = Array.from({length:8},(_,k)=>`M${42+76*k} 12v380`+(k<6?`M42 ${12+76*k}h532`:'')).join(' ');
    const moving = play && p.path.length>1;
    const seconds = p.costs.length*.18;
    const trail = 'M'+p.path.map(xy).join(' L');
    const clip = ([x,y])=>[Math.max(-.43,Math.min(6.43,x)),Math.max(-.42,Math.min(4.42,y))];
    const warning = p.blocked ? `<g transform="${pin(clip(p.blocked))}">
      <circle r="19" stroke="#ffc1bc" stroke-width="3" fill="#7e2137"/>
      <path d="M-9 -9L9 9M9 -9L-9 9" stroke="white" stroke-width="5"/></g>` : '';
    const arm = !p.joint ? '' : `<g fill="#19384a" stroke="${p.deployed ? '#fff5bd' : '#ffaf99'}">
      <path d="M${xy(p.at)}L${xy(clip(p.joint))}L${xy(clip(p.tip))}" stroke-width="12" fill="none" ${p.deployed ? '' : 'stroke-dasharray="8 12"'}/>
      <circle transform="${pin(clip(p.joint))}" r="11" stroke-width="5"/>
      <circle transform="${pin(clip(p.tip))}" r="17" stroke-width="6" fill="none"/>
    </g>`;
    return `<svg viewBox="0 0 610 438" role="img" focusable="false" aria-label="Rover route from (0, 2) to ${cell(p.at)}. Sample (6, 2). ${result(p)}" stroke-linejoin="round" stroke-linecap="round">
      <rect x="42" y="12" width="532" height="380" fill="#713f34" rx="8"/>
      <path d="M42 90Q177 34 346 102T574 68V160Q520 204 373 169T42 207Z M42 297Q190 235 275 293T574 263V343Q428 391 323 365T42 389Z" fill="#8f5140"/>
      <path d="M58 343Q158 288 262 331T529 331M88 52Q178 18 332 57T535 40" stroke="#d88960" stroke-width="3" opacity=".5" fill="none"/>
      ${dune}<path d="${grid}" stroke="#f4d3b6" stroke-width="1.6" opacity=".5"/>
      <g font-size="24" fill="#e1f2ff" text-anchor="middle">${cols}${rows}</g>
      ${stone}
      <g transform="${pin(target)}">
        <circle r="32" fill="#0b373d" stroke="#a2ffe6" stroke-width="3" stroke-dasharray="7 6"/>
        <path d="M-15 -6L-7 -17H8L16 -6 0 17Z" fill="#8dffe9" stroke="white" stroke-width="2"/>
        <path d="M-15 -6H16M-7 -17L0 -6 8 -17M0 -6V17" stroke="#007c83" stroke-width="3" fill="none"/>
      </g>
      <circle transform="${pin(p.path[0])}" r="20" stroke="#d6edff" fill="none" stroke-width="3"/>
      <path d="${trail}" fill="none" stroke="#12343c" stroke-width="10"/>
      <path d="${trail}" fill="none" stroke="#7affee" stroke-width="5" stroke-dasharray="7 9"/>
      ${p.blocked && !p.joint ? `<path d="M${xy(p.at)}L${xy(clip(p.blocked))}" stroke="#ffb7a2" stroke-width="6" stroke-dasharray="4 8"/>` : ''}
      <g>${moving ? `<animate attributeName="opacity" values="0;0;1" keyTimes="0;0.95;1" dur="${seconds}s"/>` : ''}${arm}${warning}</g>
      <g transform="${pin(p.at)}">
        ${moving ? `<animateTransform attributeName="transform" type="translate" values="${p.path.map(xy).join(';')}" dur="${seconds}s"/>` : ''}
        ${[-1,1].map(s=>[-19,0,19].map(x=>`<rect x="${x-8}" y="${s*20-6}" width="16" height="12" rx="4" fill="#0d1931" stroke="#c8e2eb" stroke-width="2"/>`).join('')).join('')}
        <rect x="-24" y="-15" width="48" height="30" rx="8" fill="#e6ad48" stroke="#ffefbd" stroke-width="3"/>
        <path d="M-15 -12V12M-7 -12V12" stroke="#775736" stroke-width="3"/>
        <circle r="9" fill="#0c3042" stroke="#f6fffc" stroke-width="3"/>
        <path d="M14 -9L28 0 14 9Z" fill="#efffff"/>
      </g>
    </svg>`;
  }

  function joint(key,name) {
    return `<div class="rp-joint" role="group" aria-label="${name} angle">
      <span>${name}</span><div>
      <button type="button" data-rp="${key}-minus" aria-label="Turn ${name} clockwise 90 degrees">−</button>
      <output class="rp-${key}" aria-label="${name} angle"></output>
      <button type="button" data-rp="${key}-plus" aria-label="Turn ${name} counterclockwise 90 degrees">+</button>
    </div></div>`;
  }
  function mount(el,id,{saved=[],onRun}={}) {
    if (!accepts(id)) return ()=>{};
    const history=saved.filter(measure);
    let draft=history.at(-1)||start, index=history.length-1, tested=!!history.length;
    let replay=false, help=0;
    const motion=w.matchMedia('(prefers-reduced-motion: reduce)');
    el.innerHTML=`<section class="rp-lab" aria-label="Rover route plotter"><div class="rp-grid">
      <div class="py-scene rp-scene">
        <div class="rp-head"><b></b><span>Sample (6, 2)</span></div>
        <div class="rp-map"></div>
        <div class="rp-key"><span>Firm 2 Wh</span><span>≋ Sand 3 Wh</span><span>◆ Sample</span></div>
        <div class="rp-energy"></div>
        <div class="rp-result" role="status" aria-atomic="true"></div>
        <details class="rp-steps"><summary>Map and drive log</summary>
          <p>Start (0, 2). East increases x from 0 to 6. North increases y from 0 to 4. Each square is 1 m.</p>
          <p>Rocks ${rocks.map(cell).join(' · ')}. Sand ${sand.map(cell).join(' · ')}.</p>
          <ol></ol><p class="rp-end"></p>
        </details>
      </div>
      <div class="py-panel py-controls rp-controls">
        <h2>Collect the blue crystal</h2>
        <p>Drive around the rocks and keep the wheels off the sample. Reach it with the tool on a 16 Wh charge.</p>
        <div class="rp-program"></div>
        <div class="rp-pad" role="group" aria-label="Append one step">
          ${[['N','↑','North'],['W','←','West'],['S','↓','South'],['E','→','East']].map(([key,arrow,name])=>
            `<button type="button" data-rp="${key}" aria-label="Move ${name} one square">${arrow} ${key}</button>`).join('')}
          <button type="button" data-rp="undo">Undo</button>
          <button type="button" data-rp="clear">Clear</button>
        </div>
        <div class="rp-rule">Two 1 m links. The shoulder starts east. The elbow turns from the first link. Each joint turns up to 90° either way. + turns left.</div>
        ${joint('shoulder','Shoulder')}${joint('elbow','Elbow')}
        <div class="rp-rule">Straight pickup 2 Wh · Bent pickup 3 Wh</div>
        <button type="button" class="py-main" data-rp="run">Drive and collect</button>
        <div class="rp-row"><button type="button" data-rp="hint"></button>
          <details><summary>Model</summary>
            <p>This fictional rover can move sideways without turning. Its arm stays folded until it parks. A blocked or unaffordable move costs nothing and ends the drive.</p>
            <p>Check the final arm pose only. Both links must clear rocks and stay on the map. Only the tool may touch the sample. The simulation ignores swept motion and slopes.</p>
          </details>
        </div>
        <div class="rp-hint" role="status"></div>
      </div>
      <div class="py-report py-controls rp-log" hidden>
        <div class="rp-row"><label>Compare <select data-rp="compare" aria-label="Route to compare"></select></label>
        <button type="button" data-rp="replay">Replay</button></div>
        <div class="rp-last"></div><div class="rp-change" aria-live="polite"></div>
      </div>
    </div></section>`;
    const root=el.firstElementChild, $=selector=>root.querySelector(selector);
    const control=k=>$('[data-rp="'+k+'"]'), select=control('compare');
    const lock=(k,v)=>control(k).setAttribute('aria-disabled',String(v));
    const set=(node,value)=>{if(node.textContent!==value) node.textContent=value;};
    function list() {
      select.innerHTML=history.map((r,i)=>`<option value="${i}">Route ${i+1} · ${measure(r).ok?'collected':'miss'}</option>`).reverse().join('');
    }
    function draw(play=false) {
      const r=replay?history[index]:draft, p=measure(r);
      root.dataset.phase=!(tested||replay)?'planned':p.ok?'collected':'miss';
      root.dataset.replay=String(replay);
      root.dataset.issue=p.issue;
      set($('.rp-head b'),replay?'Replay':tested?'Field result':'Route preview');
      $('.rp-map').innerHTML=map(p,play&&!motion.matches);
      set($('.rp-energy'),`Drive ${p.drive} Wh · Arm ${p.deployed?p.arm:0} Wh · ${p.energy} Wh left`);
      set($('.rp-result'),(tested||replay?'':'Forecast · ')+result(p));
      set($('.rp-program'),`${r.moves.length}/12 · ${r.moves.split('').join(' ')||'Add steps'}`);
      $('ol').innerHTML=p.costs.map((c,i)=>`<li>${r.moves[i]} → ${cell(p.path[i+1])} · ${c} Wh</li>`).join('');
      set($('.rp-end'),p.joint ? `Park ${cell(p.at)}. Planned elbow ${cell(p.joint)}, tool ${cell(p.tip)}.` : 'Arm stays folded.');
      for (const key of Object.keys(delta)) lock(key,replay||r.moves.length===12);
      for (const key of ['clear','undo']) lock(key,replay||!r.moves.length);
      for (const key of ['shoulder','elbow']) {
        set($('.rp-'+key),signed(r[key])+'°');
        lock(key+'-minus',replay||r[key]===-90);
        lock(key+'-plus',replay||r[key]===90);
      }
      lock('hint',replay);
      lock('run',replay);
      set(control('hint'),['Ask Mira','Next hint','Worked example','Hide hint'][help]);
      set($('.rp-hint'),hints[replay?0:help]);
      $('.rp-log').hidden=!history.length;
      if (history.length) {
        select.value=String(index);
        select.disabled=replay;
        set(control('replay'),replay?'Return to plan':'Replay');
        set($('.rp-last'),verify(id,history[index]).summary);
        const change=p.energy-measure(history[index]).energy;
        set($('.rp-change'),replay?'Replay only. Your route is unchanged.':
          `${signed(change)} Wh change in energy left. A stopped route can save energy without reaching the sample.`);
      }
    }
    function click(e) {
      const b=e.target.closest('button[data-rp]');
      if (!b||b.getAttribute('aria-disabled')==='true') return;
      const key=b.dataset.rp;
      if (key==='replay'&&index>=0) {
        replay=!replay;
        draw(replay);
        $('.rp-map').scrollIntoView({block:'nearest'});
        return;
      }
      if (replay) return;
      if (key==='run') {
        history.push(draft);
        tested=true;
        index=Math.max(0,history.length-2);
        list();
        draw(true);
        $('.rp-map').scrollIntoView({block:'nearest'});
        onRun(draft);
        return;
      }
      if (key==='hint') {
        help=(help+1)%4;
        draft={...draft,help:Math.max(help,draft.help)};
        draw();
        return;
      }
      const next={...draft}, edit=/^(shoulder|elbow)-(minus|plus)$/.exec(key);
      if (Object.hasOwn(delta,key)) next.moves+=key;
      else if (key==='undo') next.moves=next.moves.slice(0,-1);
      else if (key==='clear') next.moves='';
      else if (edit) next[edit[1]]+=edit[2]==='plus'?90:-90;
      else return;
      if (!measure(next)) return;
      if (tested) index=history.length-1;
      tested=false;
      draft=next;
      draw();
    }
    function choose() {
      if (!replay&&select.selectedIndex>=0) {
        index=Number(select.value);
        draw();
      }
    }
    list();
    draw();
    w.MiraViews?.draft?.(el,()=>tested ? null : {draft},state=>{
      if (!measure(state.draft)) return;
      draft = state.draft; tested = false;
      draw();
    });
    root.addEventListener('click',click);
    select.addEventListener('change',choose);
    return ()=>{
      root.removeEventListener('click',click);
      select.removeEventListener('change',choose);
      root.remove();
    };
  }
  const api=Object.freeze({accepts,measure,verify,task,mount});
  w.RoverPathMission=api;
  if (typeof module!=='undefined' && module.exports) module.exports=api;
})(typeof window==='undefined'?globalThis:window);
