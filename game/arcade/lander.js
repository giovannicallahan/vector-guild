/* Soft Landing. One decision advances one second or stops at the first
   contact with the pad. Drawing and sound never drive the simulation. */
(function(w){
  'use strict';
  const stages=[
    // height in metres, velocity positive down, gravity, fuel cells, speed limit
    ['Iris Bay',     8,4,2,   6,2,   'math',     '#7adfff','#276798','#142844'],
    ['Amber Vale',  14,3,1,   5,2,   'chance',   '#ffd296','#bc6558','#442740'],
    ['Frost Ridge', 15,5,3,   9,2,   'puzzles',  '#8affed','#388c99','#203252'],
    ['Violet Sea',  22,3,2.5, 9,1.5, 'creative', '#f1b7ff','#8858aa','#342452'],
    ['Flint Pass',  23,3,3.5,11,1.5, 'earth',    '#ffb490','#ad504b','#442335'],
    ['Nightfall',   31,2,4,  15,1,   'quantum',  '#a9d5ff','#4d5cb8','#221846']
  ].map(([name,height,velocity,gravity,fuel,limit,sky,glow,haze,rock])=>
    ({name,height,velocity,gravity,fuel,limit,sky,glow,haze,rock}));
  const powers=[0,2,4,6], epsilon=1e-9;
  function start(stage){
    return {height:stage.height,velocity:stage.velocity,time:0,fuel:stage.fuel,landed:false,safe:false};
  }
  function position(s,a,t){
    return {height:s.height-s.velocity*t-.5*a*t*t,velocity:s.velocity+a*t,time:s.time+t};
  }
  function advance(stage,s,power){
    if(s.landed||!powers.includes(power)||power>2*s.fuel)return null;
    const acceleration=stage.gravity-power;
    // Rationalised root of h = v t + a t²/2. This selects the first contact
    // even when braking would carry the craft back up before the second ends.
    const d=s.velocity*s.velocity+2*acceleration*s.height;
    const divisor=d>=0?s.velocity+Math.sqrt(d):0;
    const contact=divisor>0?2*s.height/divisor:Infinity;
    const landed=contact<=1+epsilon, duration=landed?Math.min(1,contact):1;
    const next=position(s,acceleration,duration);
    if(landed){next.height=0;next.velocity=Math.sqrt(d)}
    return {...next,acceleration,duration,power,fuel:s.fuel-power/2,landed,
      safe:landed&&next.velocity<=stage.limit+epsilon};
  }
  // A full cartridge is spent at ignition. Every non-coasting move reduces
  // fuel and a coast always ends in free fall, so the search is finite.
  // All inputs before touchdown are exact multiples of a quarter metre.
  function navigatorFor(stage){
    const memo=new Map();
    return function route(s){
      if(s.landed)return null;
      const key=[s.height,s.velocity,s.fuel].join('/');
      if(memo.has(key))return memo.get(key);
      let best=null;
      for(const power of powers){
        const to=advance(stage,s,power);
        if(!to)continue;
        const finish=to.landed ? (to.safe?{fuel:to.fuel,speed:to.velocity,steps:0}:null) : route(to);
        if(!finish)continue;
        const move={power,fuel:finish.fuel,speed:finish.speed,steps:1+finish.steps};
        if(!best||move.fuel>best.fuel||
          move.fuel===best.fuel&&(move.speed<best.speed||move.speed===best.speed&&move.steps<best.steps))best=move;
      }
      memo.set(key,best);
      return best;
    };
  }
  function advice(route,history){
    for(let i=history.length-1;i>=0;i--){
      const move=route(history[i]);
      if(move)return {...move,rewind:history.length-1-i};
    }
    return null;
  }
  function peak(s,m){
    const t=m.acceleration>0?Math.max(0,Math.min(m.duration,-s.velocity/m.acceleration)):0;
    return Math.max(s.height,m.height,position(s,m.acceleration,t).height);
  }

  const fmt=n=>String(Math.round(n*100)/100);
  const direction=v=>v>0?'down':v<0?'up':'';
  const reading=v=>fmt(Math.abs(v))+' m/s'+(direction(v)?' '+direction(v):'');
  const thrust=p=>p?p+' m/s²':'Coast';
  const icons={
    hint:'<path d="M7 15a7 7 0 1 1 10 0l-2 2H9zM10 21h4M12 17v-6m-2-1 2 1 2-1"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.5 2.6A3 3 0 0 0 12 14M12 17h.01"/>',
    rewind:'<path d="m10 6-7 6 7 6zM21 6l-7 6 7 6z"/>',
    reset:'<path d="M4 5v5h5M4 10a8 8 0 1 1 1 6"/>',
    arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    chevron:'<path d="m6 9 6 6 6-6"/>',
    flag:'<path d="M5 21V4m0 1c5-6 9 4 15-1v10c-6 5-10-5-15 1"/>',
    check:'<path d="m4 12 5 5L20 6"/>'
  };
  function icon(key){
    return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
  }
  let serial=0;

  // Separate vector layers keep the lander crisp across screen densities.
  // Mirrored hydraulic struts meet the pad at the bottom of the viewBox.
  function craft(prefix){
    const metal=[
      ['hull','#94b4d2','#ecf9ff','#fff','#aac2da','#476386','#314663'],
      ['steel','#27334e','#86b4d0','#f1faff','#7192aa','#27344a'],
      ['gold','#a35523','#ffcb71','#fff0b2','#f2a03e','#844024'],
      ['glass','#4c8baf','#274b72','#10273f','#162d4b','#4c82a4']
    ].map(([name,...colors])=>`<linearGradient id="${name}">${colors.map((color,i)=>
      `<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`).join('');
    const leg=`
      <path d="M50 87 19 123m10-34-10 34 28-19" stroke="#19233a" stroke-width="7"/>
      <path d="M50 87 19 123m10-34-10 34 28-19" stroke="#8cabc4" stroke-width="4"/>
      <path d="M50 86 19 122m9-32-10 32 29-19" stroke="#e5f7ff" stroke-width="1.4"/>
      <path d="m44 94-9 11" stroke="#394763" stroke-width="6"/>
      <path d="m43 94-9 11" stroke="#9fc3db" stroke-width="2"/>
      <path d="M7 122h21l4 3H4z" fill="url(#gold)" stroke="#413445" stroke-width="2"/>
      <rect x="17" y="47" width="19" height="46" rx="8" fill="url(#steel)" stroke="#263652" stroke-width="2"/>
      <path d="M18 60h14v19H18z" fill="url(#gold)"/>
      <path d="M17 60h14m-14 19h14" stroke="#334461" stroke-width="2"/>
      <circle cx="28" cy="87" r="4" fill="#9cb5ca" stroke="#263652" stroke-width="2"/>`;
    return `<svg class="sfl-craft" viewBox="0 0 128 126" fill="none" stroke-linejoin="round" aria-hidden="true">
      <defs>${metal}
        <linearGradient id="jet" x2="0" y2="1">
          <stop stop-color="#fff"/><stop offset=".25" stop-color="#b4fcff"/>
          <stop offset=".7" stop-color="#47c5ff"/><stop offset="1" stop-color="#369aff" stop-opacity="0"/>
        </linearGradient>
        <radialGradient id="aura"><stop stop-color="#fff9d7"/><stop offset="1" stop-color="#ffaf43" stop-opacity="0"/></radialGradient>
      </defs>
      <g class="sfl-jet">
        <path d="M49 105Q42 117 64 175Q85 117 79 105Z" fill="url(#jet)"/>
        <path d="M52 105Q64 155 76 105Z" fill="#fff"/>
        <path d="m49 112-1 26m29-26 4 30m-11-11-2 23" stroke="#fffad9" stroke-width="1.7"/>
      </g>
      <path d="M49 91h30l5 18H44Z" fill="url(#steel)" stroke="#24304a" stroke-width="2"/>
      <path d="M45 106h38m-36-6h34" stroke="#30344a" stroke-width="3"/>
      <path d="M31 72h66v15l-14 12H45L31 87z" fill="url(#gold)" stroke="#30344a" stroke-width="2"/>
      <path d="m47 80 8 18m5-17 1 17m8-17-1 17m13-17-7 18" opacity=".5" stroke="#ad662d" stroke-width="2"/>
      <g>${leg}</g><g transform="translate(128 0) scale(-1 1)">${leg}</g>
      <path d="M64 6v24M51 29l-7-10" stroke="#bdd8e6" stroke-width="3"/>
      <circle cx="64" cy="7" r="10" fill="url(#aura)"/><circle cx="64" cy="7" r="4" fill="#ff8544"/><circle cx="63" cy="6" r="2" fill="#fffac2"/>
      <rect x="49" y="21" width="30" height="13" rx="5" fill="url(#steel)" stroke="#18233a" stroke-width="2"/>
      <path d="M43 28Q64 22 85 28l17 29-7 24H33l-7-24Z" fill="url(#hull)" stroke="#233755" stroke-width="2.7"/>
      <path d="M43 28Q64 22 85 28l4 8Q64 30 39 36Z" fill="url(#gold)"/>
      <path d="m37 43 9-13 13-1m-28 29 5 20" stroke="#fff" stroke-width="3" opacity=".8"/>
      <path d="M44 44Q64 40 84 44l7 14-7 8H44l-7-8Z" fill="url(#glass)" stroke="#14263a" stroke-width="3"/>
      <path d="M44 45 59 43 45 58l-5-1zm29 0h6L60 64h-6Z" fill="#aadfff" opacity=".5"/>
      <path d="M65 43v22" stroke="#182e47" stroke-width="2"/>
      <path d="M42 71h12v4H42z" fill="#2c5b7c"/><path d="M74 71h13v4H74z" fill="#85ffef"/>
      <path d="M34 81h60l-6 5H40z" fill="url(#steel)"/>
      <path d="M38 84h52" stroke="#f8fdff" stroke-width="1.3"/>
    </svg>`.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix);
  }

  function landscape(index,prefix){
    let seed=31+index*109;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const many=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
    const stars=many(48,()=>`<circle cx="${rand()*600}" cy="${rand()*157}" r="${.35+rand()*.77}" opacity="${rand()*.6+.23}"/>`);
    const peaks=[21,17,36,15,39,34][index];
    const ridges=many(3,n=>{
      const points=Array.from({length:27},(_,i)=>{
        const x=i*24-12+rand()*11;
        return [x,184+n*12-peaks*(.1+.7*rand()+.37*Math.cos(i*.76+n*1.7))];
      });
      const outline=points.map(([x,y])=>x+','+y).join(' ');
      const folds=many(26,i=>{
        const [x,y]=points[i],[x2,y2]=points[i+1];
        return `<path d="M${x} ${y}L${x2} ${y2}L${x-23} 218Z" opacity="${.06+rand()*.32}"/>`;
      });
      return `<g><polygon points="0,220 ${outline} 600,220" fill="var(--sfl-rock)" opacity="${.46+.22*n}"/>
        <g fill="${n===2?'#0c162c':'var(--sfl-glow)'}">${folds}</g>
        <polyline points="${outline}" fill="none" stroke="var(--sfl-glow)" opacity=".36" stroke-width="1.25"/></g>`;
    });
    const stones=many(44,i=>{
      const x=rand()*600,y=204+rand()*46,size=(y-193)*.14*rand();
      return `<g transform="translate(${x} ${y}) scale(${size})">
        <path d="M-1 0 0-1 1-.55 1.7 0Z" fill="#061025"/>
        <path d="M-1 0 0-1 .82-.61 -.2-.36Z" fill="var(--sfl-glow)" opacity=".5"/>
        <path d="M0 0H${i%2?4:-5}" stroke="#050b1e" stroke-width=".45" opacity=".6"/></g>`;
    });
    return `<svg class="sfl-land" viewBox="0 0 600 250" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="air" x2="0" y2="1">
          <stop offset=".14" stop-color="var(--sfl-haze)" stop-opacity="0"/>
          <stop offset=".77" stop-color="var(--sfl-haze)" stop-opacity=".83"/>
          <stop offset=".99" stop-color="var(--sfl-glow)"/>
        </linearGradient>
        <linearGradient id="soil" x2=".15" y2="1">
          <stop stop-color="var(--sfl-rock)"/><stop offset="1" stop-color="#090d23"/>
        </linearGradient>
        <linearGradient id="pad" x2=".26" y2="1">
          <stop stop-color="#9ac7df"/><stop offset=".58" stop-color="#536e8a"/><stop offset="1" stop-color="#2d455f"/>
        </linearGradient>
        <radialGradient id="beacon"><stop stop-color="white"/><stop offset=".3" stop-color="#ffc776" stop-opacity=".8"/><stop offset="1" stop-color="#ff7344" stop-opacity="0"/></radialGradient>
      </defs>
      <g fill="white">${stars}</g>
      <path fill="url(#air)" d="M0 0h600v183H0z"/>
      <g fill="none" stroke="var(--sfl-glow)" opacity=".35" stroke-linecap="round">
        <path d="M-13 144q85-7 142-5m-80 2h22M238 148l108-8m-52-4 97-6"/>
        <path d="M0 157q87-6 164-3m31 7q56 0 93-2" stroke-width="1.7"/>
      </g>
      ${ridges}
      <path d="M0 198q128-4 222 2 209-1 378-6v56H0z" fill="url(#soil)"/>
      ${stones}
      <path d="m0 245 85-13 69-1 53 3-37 2zm295 5 42-15 63-9-39 10z" fill="var(--sfl-glow)" opacity=".12"/>
      <ellipse cx="189" cy="227" rx="114" ry="16" fill="#040b21" opacity=".65"/>
      <path d="M87 218a102 13 0 0 0 204 0v7a102 14 0 0 1-204 0Z" fill="#182844" stroke="#425779" stroke-width="2"/>
      <ellipse cx="189" cy="218" rx="102" ry="14" fill="url(#pad)" stroke="#95bddb" stroke-width="2"/>
      <ellipse cx="189" cy="218" rx="86" ry="10" fill="none" stroke="#cad9f0" stroke-width="2" stroke-dasharray="12 8"/>
      <ellipse cx="189" cy="218" rx="68" ry="8" fill="#38526f" stroke="#a0faff" stroke-width="1"/>
      <path d="M127 218h28m68 0h28" stroke="#deffff" stroke-width="3"/>
      <ellipse class="sfl-shadow" cx="189" cy="218" rx="51" ry="5" fill="#07102a"/>
      <g class="sfl-pad-lights" fill="#95f6ff">${many(8,i=>`<rect x="${103+i*24}" y="${228+6*Math.sin((i+.13)*Math.PI/7.25)}" width="6" height="2" rx="1"/>`)}</g>
      ${[80,298].map(x=>`<g transform="translate(${x},218)">
        <path d="M-7 4H7L4-3H-4Z" fill="#08172b"/><path d="M0 0V-21" stroke="#24334c" stroke-width="4"/>
        <path d="M-1-2v-17" stroke="#a5c6d9"/><circle cy="-21" r="12" fill="url(#beacon)"/><circle cy="-21" r="2.5" fill="#ffe59e"/></g>`).join('')}
    </svg>`.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix);
  }

  function template(id){
    return `<div class="sfl-top">
      <label class="sfl-sites">
        <span class="sfl-world" aria-hidden="true"></span>
        <select aria-label="Landing site"></select>${icon('chevron')}
      </label>
      <button type="button" data-do="hint" aria-expanded="false" aria-controls="${id}hint">${icon('hint')}Hint</button>
      <button type="button" data-do="help" aria-expanded="false" aria-controls="${id}help">${icon('help')}Help</button>
    </div>
    <section class="sfl-help" id="${id}help" hidden>
      <h3 tabindex="-1">Guide your lander</h3>
      <p>Land at or below the speed limit. There’s no timer. A move lasts one second, ending early if you touch down.</p>
      <p>Choose upward thrust. Each burn spends the fuel cells shown at ignition. Coasting costs nothing.</p>
      <p>Gravity pulls down. Matching thrust holds speed steady. A stronger burn can slow or reverse a fall.</p>
      <div class="sfl-example"></div>
      <p>The solid curve shows past turns. The dotted line previews your next move.</p>
      <p>Hint suggests a safe route. Rewind takes back a move and restores its fuel.</p>
      <button type="button" data-do="resume" class="sfl-main">Return to flight ${icon('arrow')}</button>
    </section>
    <div class="sfl-flight">
      <div class="sfl-window">
        <div class="sfl-scene" aria-hidden="true">
          <img class="sfl-orb" alt="" draggable="false">
          <div class="sfl-hills"></div>
          <div class="sfl-guide"></div>
          <div class="sfl-dust"></div>
          <div class="sfl-spark"></div>
          ${craft(id)}
          <div class="sfl-plot">
            <span class="sfl-chart-title">Height over time</span>
            <span class="sfl-ceiling"></span>
            <svg viewBox="0 0 120 100" preserveAspectRatio="none">
              <path d="M0 0H120V100H0ZM0 25H120M0 50H120M0 75H120M30 0V100M60 0V100M90 0V100" stroke="#b1cbff" opacity=".24"/>
              <path d="M0 0V100H120" stroke="#afc5e5" opacity=".8"/>
              <path class="sfl-route"/><path class="sfl-forecast"/>
              <g class="sfl-dots"></g>
            </svg>
            <span class="sfl-zero">0</span><span class="sfl-horizon"></span>
          </div>
        </div>
        <div class="sfl-head"><span class="sfl-goal"></span><span class="sfl-gravity"></span></div>
        <div class="sfl-time"></div>
      </div>
      <div class="sfl-telemetry">
        <div><span>Height</span><strong class="sfl-alt"></strong></div>
        <div><span class="sfl-motion">Speed</span><strong class="sfl-speed"></strong></div>
        <div><span>Fuel cells</span><strong class="sfl-fuel"></strong><i class="sfl-gauge" aria-hidden="true"></i></div>
      </div>
      <div class="sfl-tip" id="${id}hint" role="status" hidden></div>
      <div class="sfl-plan">
        <div class="sfl-plan-heading"><strong id="${id}burns">Upward thrust</strong><span>m/s²</span><span class="sfl-net"></span></div>
        <div class="sfl-choices" role="group" aria-labelledby="${id}burns">
          ${powers.map(power=>`<button type="button" data-do="power" data-power="${power}" aria-label="${power?power+' metres per second squared':'Coast'}, ${power/2} fuel ${power===2?'cell':'cells'}">
            <b>${power||'Coast'}</b><span>${power/2} fuel</span>
          </button>`).join('')}
        </div>
        <div class="sfl-preview"></div>
      </div>
      <div class="sfl-result" hidden>
        <h3 tabindex="-1"></h3>
        <div class="sfl-contact"></div>
        <div class="sfl-debrief"></div>
      </div>
      <div class="sfl-actions">
        <button type="button" data-do="reset" aria-label="Restart this landing" title="Restart this landing">${icon('reset')}</button>
        <button type="button" data-do="rewind">${icon('rewind')}Rewind</button>
        <button type="button" data-do="fly" class="sfl-main"></button>
      </div>
      <span class="sfl-announce" role="status" aria-atomic="true"></span>
    </div>`;
  }

  // For a constant acceleration the altitude curve is quadratic. Its
  // Bézier control point is the intersection of the endpoint tangents.
  function chart(history,prediction,scale,end){
    const x=t=>fmt(120*t/end), y=h=>fmt(100*(1-h/scale));
    const point=s=>x(s.time)+' '+y(s.height);
    function arc(a,b){
      return 'Q'+x((a.time+b.time)/2)+' '+y(a.height-.5*a.velocity*b.duration)+' '+point(b);
    }
    const route='M'+point(history[0])+history.slice(1).map((s,i)=>arc(history[i],s)).join('');
    const last=history[history.length-1];
    const forecast=prediction?'M'+point(last)+arc(last,prediction):'';
    const dots=history.map(s=>`<circle cx="${x(s.time)}" cy="${y(s.height)}" r="2.5"/>`).join('');
    return {route,forecast,dots};
  }
  function graphScale(stage,history,prediction){
    let height=stage.height;
    for(let i=1;i<history.length;i++)height=Math.max(height,peak(history[i-1],history[i]));
    if(prediction)height=Math.max(height,peak(history[history.length-1],prediction));
    return Math.ceil(height);
  }
  function hintText(move){
    if(move.rewind)return 'No gentle landing from here. Rewind '+move.rewind+
      (move.rewind===1?' turn':' turns')+', then choose '+thrust(move.power)+'.';
    if(move.steps===1)return 'Choose '+thrust(move.power)+' to land at '+fmt(move.speed)+' m/s.';
    return 'Try '+thrust(move.power)+' now. One safe route takes '+move.steps+
      ' moves and lands at '+fmt(move.speed)+' m/s.';
  }
  function forecastText(next){
    if(!next.landed)return 'Next · '+fmt(next.height)+' m high · '+reading(next.velocity);
    return (next.safe?'Soft landing':'Too fast')+' in '+fmt(next.duration)+' s · '+fmt(next.velocity)+' m/s';
  }

  function mount(host,{save,exit,award,completed,settings,cue}={}){
    const root=document.createElement('section');
    root.className='sfl';
    const prefix='sfl'+(++serial)+'-';
    root.innerHTML=template(prefix);
    host.replaceChildren(root);
    const find=q=>root.querySelector(q);
    const button=name=>find('[data-do="'+name+'"]');
    const sites=find('select'),flight=find('.sfl-flight'),help=find('.sfl-help');
    const tip=find('.sfl-tip'),craftNode=find('.sfl-craft'),jet=find('.sfl-jet');
    const altitude=find('.sfl-alt'),speed=find('.sfl-speed'),time=find('.sfl-time');
    const choices=Array.from(root.querySelectorAll('[data-power]'));
    const stamps=new Set(completed?.()||save?.meta?.().arcade?.lander||[]);
    const sessions=stages.map(stage=>({history:[start(stage)],power:2,route:navigatorFor(stage)}));
    let index=0,stage,session,frame=0,dead=false,landing=false;
    const state=()=>session.history[session.history.length-1];
    const reduced=()=>settings?.().reduced||w.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    function draw(history,projection,scale,horizon,burn=0,phase=0){
      const s=history[history.length-1];
      const offset=38*s.height/scale;
      craftNode.style.bottom=(12.8+offset)+'%';
      const jetSize=Math.min(.26+burn*.12,(offset+4.4)/17.3);
      jet.setAttribute('transform','translate(0 105) scale(1 '+jetSize*(.92+.08*Math.sin(phase*39))+') translate(0 -105)');
      jet.style.opacity=burn?1:0;
      find('.sfl-dust').style.opacity=burn?Math.max(0,.83-offset*.105):0;
      find('.sfl-guide').style.height=offset+'%';
      find('.sfl-shadow').setAttribute('opacity',String(.8-.013*offset));
      const graph=chart(history,projection,scale,horizon);
      find('.sfl-route').setAttribute('d',graph.route);
      find('.sfl-forecast').setAttribute('d',graph.forecast);
      find('.sfl-dots').innerHTML=graph.dots;
      find('.sfl-ceiling').textContent=scale+' m';
      find('.sfl-horizon').textContent=horizon+' s';
      altitude.innerHTML=fmt(s.height)+' <small>m</small>';
      speed.innerHTML=fmt(Math.abs(s.velocity))+' <small>m/s</small>';
      find('.sfl-motion').textContent=s.landed?'At contact':s.velocity===0?'Speed':'Speed '+direction(s.velocity);
      time.textContent='T + '+fmt(s.time)+' s';
    }
    function selectStage(i){
      index=i;
      stage=stages[index];
      session=sessions[index];
      sites.value=String(i);
      root.style.setProperty('--sfl-glow',stage.glow);
      root.style.setProperty('--sfl-haze',stage.haze);
      root.style.setProperty('--sfl-rock',stage.rock);
      root.style.setProperty('--sfl-sky','url("../orbit/sky-'+stage.sky+'.webp")');
      find('.sfl-orb').src='orbit/'+stage.sky+'.webp';
      find('.sfl-hills').innerHTML=landscape(i,prefix);
      find('.sfl-goal').innerHTML=icon('flag')+'Land ≤ '+stage.limit+' m/s';
      find('.sfl-gravity').textContent='Gravity '+stage.gravity+' m/s²';
      find('.sfl-example').innerHTML='<strong>Try the numbers</strong> On '+stage.name+
        ', start at 4 m/s down. With gravity '+stage.gravity+' m/s² and thrust 4 m/s², '+
        'you finish a full second at '+stage.gravity+' m/s down. Your average speed is '+fmt((4+stage.gravity)/2)+
        ' m/s, so you descend '+fmt((4+stage.gravity)/2)+' m.';
      if(!help.hidden)toggleHelp(false);
      refresh();
    }
    function siteLabels(){
      sites.innerHTML=stages.map((s,i)=>`<option value="${i}">${i+1}/6 · ${s.name}${stamps.has(i+1)?' ✓':''}</option>`).join('');
      sites.value=String(index);
    }
    function nextSite(){
      for(let k=1;k<=stages.length;k++){
        const i=(index+k)%stages.length;
        if(!stamps.has(i+1))return i;
      }
      return -1;
    }
    function toggleHelp(open){
      help.hidden=!open;
      flight.hidden=open;
      button('help').setAttribute('aria-expanded',String(open));
      button('hint').disabled=open||state().safe;
      (open?find('.sfl-help h3'):button('help')).focus({preventScroll:true});
    }
    function toggleHint(open){
      tip.hidden=!open;
      button('hint').setAttribute('aria-expanded',String(open));
      tip.textContent=open?hintText(advice(session.route,session.history)):'';
    }
    function fuelReadout(n){
      find('.sfl-fuel').innerHTML=n+' <small>/ '+stage.fuel+'</small>';
      find('.sfl-gauge').innerHTML=Array.from({length:stage.fuel},(_,i)=>i<n?'<i></i>':'<i class="spent"></i>').join('');
    }
    function refresh(){
      const s=state();
      root.removeAttribute('data-flying');
      root.classList.toggle('sfl-settled',s.landed&&!reduced());
      sites.disabled=false;
      button('fly').removeAttribute('aria-disabled');
      toggleHint(false);
      button('hint').disabled=s.safe;
      button('rewind').disabled=session.history.length===1;
      button('reset').disabled=session.history.length===1;
      find('.sfl-result').hidden=!s.landed;
      find('.sfl-plan').hidden=s.landed;
      root.dataset.contact=s.landed?(s.safe?'soft':'hard'):'';
      session.power=Math.min(session.power,2*s.fuel);
      const prediction=advance(stage,s,session.power);
      const scale=graphScale(stage,session.history,prediction);
      const horizon=Math.max(4,4*Math.ceil((s.time+(s.landed?0:1))/4));
      draw(session.history,prediction,scale,horizon);
      fuelReadout(s.fuel);
      let action,message;
      if(s.landed){
        const label=s.safe?'Soft landing!':'Hard landing';
        const contact='Contact at '+fmt(s.velocity)+' m/s · Limit '+stage.limit+' m/s';
        find('.sfl-result h3').textContent=label;
        find('.sfl-contact').textContent=contact;
        find('.sfl-debrief').textContent=s.safe?
          (nextSite()<0?'All six sites cleared.':'Flight time '+fmt(s.time)+' s · '+s.fuel+' fuel left'):
          'Try a different burn, or ask for a hint.';
        action=s.safe?(nextSite()<0?'Arcade':'Next site'):'Try again';
        message=label+'. '+contact;
      }else{
        for(const b of choices){
          b.disabled=+b.dataset.power>2*s.fuel;
          b.setAttribute('aria-pressed',String(+b.dataset.power===session.power));
        }
        const preview=find('.sfl-preview');
        preview.textContent=forecastText(prediction);
        preview.dataset.status=prediction.landed?(prediction.safe?'safe':'fast'):'';
        const a=prediction.acceleration;
        find('.sfl-net').textContent=a?'Net '+fmt(Math.abs(a))+' '+(a>0?'down':'up'):'Balanced';
        action=(session.power?'Burn ':'Coast ')+fmt(prediction.duration)+' s';
        message=fmt(s.height)+' m high. '+reading(s.velocity)+'. '+s.fuel+' fuel cells. '+preview.textContent;
      }
      button('fly').innerHTML=action+icon('arrow');
      find('.sfl-announce').textContent=message;
    }
    function reset(){
      session.history=[start(stage)];
      session.power=2;
      refresh();
      button('fly').focus({preventScroll:true});
    }
    function settle(){
      frame=0;
      if(dead)return;
      refresh();
      if(landing){
        landing=false;
        cue?.(state().safe?'dock':'landing',.55);
        find('.sfl-result h3').focus({preventScroll:true});
      }
    }
    function fly(){
      const from=state();
      if(from.landed){
        if(!from.safe)return reset();
        const next=nextSite();
        if(next<0)return exit?.();
        selectStage(next);
        button('fly').focus({preventScroll:true});
        return;
      }
      const to=advance(stage,from,session.power);
      session.history.push(to);
      landing=to.landed;
      if(to.safe){
        stamps.add(index+1);
        award?.(index+1);
        siteLabels();
      }
      toggleHint(false);
      cue?.(to.power?'launch':'countdown',to.power ? .67 : .09);
      if(reduced())return settle();
      const scale=graphScale(stage,session.history,null);
      const horizon=Math.max(4,4*Math.ceil(to.time/4));
      root.dataset.flying='';
      sites.disabled=true;
      button('fly').setAttribute('aria-disabled','true');
      fuelReadout(to.fuel);
      const began=w.performance.now();
      function step(now){
        if(dead)return;
        const progress=Math.max(0,(now-began)/Math.max(240,690*to.duration));
        if(progress>=1)return settle();
        const duration=progress*to.duration;
        const mid={...position(from,to.acceleration,duration),duration};
        draw([...session.history.slice(0,-1),mid],null,scale,horizon,to.power,progress);
        frame=w.requestAnimationFrame(step);
      }
      frame=w.requestAnimationFrame(step);
    }
    function click(event){
      const control=event.target.closest('button[data-do]');
      if(!control||control.disabled||dead||frame)return;
      switch(control.dataset.do){
        case 'power':session.power=Number(control.dataset.power);refresh();break;
        case 'reset':reset();break;
        case 'rewind':
          if(session.history.length>1){
            const undone=session.history.pop();
            session.power=undone.power;
            refresh();
            if(control.disabled)button('fly').focus({preventScroll:true});
          }
          break;
        case 'help':toggleHelp(help.hidden);break;
        case 'resume':toggleHelp(false);break;
        case 'hint':toggleHint(tip.hidden);break;
        case 'fly':fly();break;
      }
    }
    function motionChange(){
      if(reduced()){
        root.classList.remove('sfl-settled');
        if(frame){w.cancelAnimationFrame(frame);settle()}
      }
    }
    sites.onchange=()=>{if(!dead&&!frame)selectStage(Number(sites.value))};
    root.addEventListener('click',click);
    w.addEventListener('mc-display',motionChange);
    siteLabels();
    selectStage(Math.max(0,stages.findIndex((_,i)=>!stamps.has(i+1))));
    return {
      back(){
        if(!help.hidden){toggleHelp(false);return true}
        if(!tip.hidden){toggleHint(false);return true}
        return false;
      },
      destroy(){
        if(dead)return;
        dead=true;
        if(frame)w.cancelAnimationFrame(frame);
        w.removeEventListener('mc-display',motionChange);
        root.removeEventListener('click',click);
        sites.onchange=null;
        root.remove();
      }
    };
  }
  w.MCLander={mount};
  if(typeof module!=='undefined'&&module.exports){
    module.exports={stages,powers,start,advance,position,navigatorFor,advice,peak,chart};
  }
})(typeof window==='object'?window:globalThis);
