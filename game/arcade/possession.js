/* Final Possession. Build a plan with guaranteed baskets. Then use the same
   2-and-3 strategy to replace missing floor planks on the Comets’ court.
   The Arcade host records cleared stages. This game never writes a save. */
(function(w){
  'use strict';

  // The two-point floor is 2n. Replacing any two by a three adds exactly one.
  // Each round is drawn from these reachable offsets, including either extreme.
  const stages=[
    {name:'Tip-off',n:2,home:17,margin:0,rival:0,extra:[1,0]},
    {name:'Win by one',n:3,home:24,margin:1,rival:0,extra:[2,1,3]},
    {name:'Counterplay',n:4,home:38,margin:0,rival:2,extra:[1,3,2,0]},
    {name:'Final five',n:5,home:55,margin:1,rival:3,extra:[3,1,4,2,5]},
    {name:'Floor repair',n:4,strips:[[10],[9],[11]]},
    {name:'Two strips',n:6,strips:[[7,8],[8,9],[8,7],[7,7],[9,8],[8,8],[9,7],[7,9]]}
  ];
  const sum=values=>values.reduce((a,b)=>a+b,0);
  function draw(level,seed=0,roll=0){
    if(!Number.isInteger(level)||level<1||level>stages.length)throw RangeError('Unknown stage');
    if(!Number.isSafeInteger(roll)||roll<0)throw RangeError('Invalid round');
    const s=stages[level-1], {n}=s;
    // The opening scores are shared so two players can compare strategies.
    const variant=list=>list[(seed&1?(list.length-roll%list.length):roll)%list.length];
    if(s.strips)return {level,n,strips:[...variant(s.strips)]};
    const home=s.home+(roll?1+((seed>>>0)+7*(roll%20))%20:0);
    const away=home+2*n+variant(s.extra)-s.margin-s.rival;
    return {level,n,home,away,margin:s.margin,rival:s.rival};
  }

  // Resolve an entire plan before playback. Frames and motion settings can
  // change what we show, never the outcome or the order of scoring events.
  function judge(round,plan){
    if(!Array.isArray(plan)||plan.length!==round.n||![...plan].every(x=>x===2||x===3))throw RangeError('Incomplete plan');
    const events=[];
    if(round.strips){
      let lane=0,from=0;
      for(const [index,value] of plan.entries()){
        const width=round.strips[lane]||0,over=from+value>width;
        events.push({index,value,lane,from,over});
        if(over)break;
        from+=value;
        if(from===width){lane++;from=0}
      }
      return {events,ok:lane===round.strips.length&&!events.at(-1).over};
    }
    let home=round.home,away=round.away;
    for(const [index,value] of plan.entries()){
      home+=value;
      events.push({index,value,home,away,rival:false});
      if(round.rival&&index===1){
        away+=round.rival;
        events.push({index,value:round.rival,home,away,rival:true});
      }
    }
    return {events,home,away,ok:home-away===round.margin};
  }
  function adjustment(delta){
    const change=Math.abs(delta), [a,b]=delta>0?[2,3]:[3,2];
    return change===1?`Swap a ${a} for a ${b}.`:`Swap ${change} of the ${a}s for ${b}s.`;
  }
  function feedback(round,plan,result){
    if(!round.strips){
      const delta=result.away+round.margin-result.home;
      if(result.ok)return (round.margin?'You win by one! ':'Tie game! ')+[round.home,...plan].join(' + ')+' = '+result.home+'.';
      return `${Math.abs(delta)} ${delta>0?'short of':'over'} the target of ${result.away+round.margin}. `+adjustment(delta);
    }
    const [a,b]=round.strips;
    if(!b){
      const total=sum(plan);
      return result.ok?'Perfect fit! '+plan.join(' + ')+' = '+a+'.':`Your planks span ${total} cells. The strip needs ${a}. `+adjustment(a-total);
    }
    // Both gaps are at least seven cells, so each needs at least three
    // planks. With six in all, each must use exactly three.
    const left=sum(plan.slice(0,3)),right=sum(plan.slice(3));
    if(result.ok)return `Both strips fit! ${plan.slice(0,3).join(' + ')} = ${a} and ${plan.slice(3).join(' + ')} = ${b}.`;
    return left!==a?`The first 3 planks cover ${left}. A needs ${a}. `+adjustment(a-left):
      `A fits. Your last 3 cover ${right}. B needs ${b}. `+adjustment(b-right);
  }
  function goal(round){
    if(round.strips)return round.strips.length===1?
      ['Fill the strip with 4 planks','Cover every cell exactly. Keep each plank whole.']:
      ['Fill both strips with 6 planks','Finish A before B. Keep each plank whole.'];
    const goal=round.margin?'Win by exactly 1':'Tie the game';
    const other=round.rival?`Nova scores ${round.rival} after your second shot.`:'You’re the Comets. All shots score.';
    return [`${goal} in ${round.n} shots`,other];
  }
  function hint(round){
    if(round.level===6)return 'Two long planks cover at most 6 cells. Each strip needs at least 7. How many of your 6 planks must go to each strip?';
    if(round.level===5)return 'Start with the shortest planks. Each swap adds one cell. For example, three short planks span 6 cells. Swap one and they span 7.';
    const rival=round.rival?'Add Nova’s basket to its score first. ':'';
    const target=round.margin?'Aim one above Nova. ':'Aim for Nova’s final score. ';
    const example=round.n===3?'For example, 2 + 2 becomes 3 + 2, going from 4 to 5.':'For example, 2 + 2 + 2 becomes 3 + 2 + 2, going from 6 to 7.';
    return rival+target+'Try all twos. Each swap to a three adds 1 point. '+example;
  }


  // One pinhole camera for the court, pads, ball and shadow. The nearer pad
  // sits inside the arc. The far launch has longer airtime and a higher apex.
  const rimHeight=3.05;
  function point(x,z,h=0){
    const scale=24*19/(19-z);
    return {x:360+x*scale,y:22+(7.8-h)*scale,scale};
  }
  function shot(value,rival,t){
    const [sx,sz]=value===2?[-3.6,5.1]:[3.8,8.4];
    const u=Math.min(1,t/.73),x=sx*(rival?-1:1)*(1-u),z=sz*(1-u);
    const h=.98*(1-u)+rimHeight*u+4*(value===2?3.35:4.25)*u*(1-u);
    const fall=Math.max(0,(t-.73)/.27);
    return {ball:point(x,z,h-(1.62*fall+1.43*fall*fall)),shadow:point(x,z),fall};
  }
  const roundTo=n=>Number(n.toFixed(2));
  const pair=p=>roundTo(p.x)+' '+roundTo(p.y);
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const arc=(value,rival)=>'M'+many(29,i=>pair(shot(value,rival,.73*i/28).ball)+' ');
  const line=pts=>'M'+pts.map(([x,z])=>pair(point(x,z))).join(' ');
  const box=(left,right,back,front)=>line([[left,back],[right,back],[right,front],[left,front]])+'Z';
  const curve=(r,center,angle=Math.PI)=>line(Array.from({length:55},(_,i)=>{
    const a=i/54*angle;
    return [r*Math.cos(a),center+r*Math.sin(a)];
  }));
  const padColor=value=>value===2?'#73ffea':'#ffce7d';
  function basketball(){
    return `<circle r="14" fill="url(#mfp-leather)" stroke="#5f2c1a" stroke-width="1.2"/>
    <path stroke="#532818" fill="none" stroke-width="1.35" d="M-14 0Q0-4 14 0M0-14Q-5 0 0 14M-10-10Q-2-1-9 11M9-11Q1-1 9 11"/>
    <path stroke="#ffe2a2" stroke-width="1.2" opacity=".8" fill="none" d="M-11-7Q-7-13 1-13"/>`;
  }
  function launcher(value){
    const {ball,shadow}=shot(value,false,0),tint=padColor(value),r=ball.scale/24;
    return `<g transform="translate(${pair(shadow)}) scale(${r})">
      <ellipse ry="12" rx="31" cy="4" fill="#351e2d" opacity=".6"/>
      <ellipse ry="12" rx="30" fill="#122741" stroke="${tint}" stroke-width="2"/>
      <ellipse ry="8" rx="22" cy="-4" fill="#203958" stroke="${tint}" stroke-width="2.2"/>
      <ellipse ry="5" rx="14" cy="-5" fill="${tint}" opacity=".6"/>
      <g transform="translate(0 -23.52) rotate(${value===2?-32:32})">${basketball()}</g>
    <ellipse class="mfp-pick-${value}" rx="41" ry="40" cy="-16" fill="transparent"/>
    </g>`;
  }
  function arena(low){
    const rim=point(0,0,rimHeight);
    const surfaces=['#ffc488','#ec975c','#eea263','#ffc886','#f3a860'];
    const deck=many(34,i=>{
      const z=i*.395-2.5;
      return `<path d="${box(-7.7,7.7,z,z+.397)}" stroke="#743d31" stroke-width=".48" fill="${surfaces[(i*17)%5]}" opacity=".38"/>`;
    });
    const stars=many(low?30:105,i=>`<circle cx="${(i*131+17)%720}" cy="${(i*i+7*i)%130}" r="${i%6===1?1.55:.7}" fill="${i%3===1?'#ffdc96':'#d3efff'}"/>`);
    const seats=many(low?90:280,i=>{
      const x=(i*157)%720,y=115+(i*23%49)-.00021*(x-360)*(x-360);
      return `<circle cx="${x}" cy="${y.toFixed(1)}" r="${1+i%4/2}" fill="${['#e59864','#88f1ef','#855793','#80afe8','#e6c281'][i%5]}"/>`;
    });
    return `<svg class="mfp-art" viewBox="0 0 720 412" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="mfp-sky" x2="0" y2="1"><stop stop-color="#060f29"/><stop offset=".7" stop-color="#26346b"/><stop offset="1" stop-color="#bc655d"/></linearGradient>
        <linearGradient id="mfp-floor" x2="0" y2="1"><stop stop-color="#88454c"/><stop offset=".5" stop-color="#dd8c51"/><stop offset="1" stop-color="#fbbe75"/></linearGradient>
        <linearGradient id="mfp-lane" x2="0" y2="1"><stop stop-color="#122d53"/><stop offset="1" stop-color="#256680"/></linearGradient>
        <radialGradient id="mfp-moon" cx=".36" cy=".3" r=".75"><stop stop-color="#bdedff"/><stop offset=".35" stop-color="#6297d8"/><stop offset=".75" stop-color="#35569d"/><stop offset="1" stop-color="#15274f"/></radialGradient>
        <radialGradient id="mfp-leather" cx=".3" cy=".22" r=".78"><stop stop-color="#ffd18a"/><stop offset=".35" stop-color="#ff973d"/><stop offset=".85" stop-color="#e45f21"/><stop offset="1" stop-color="#ab3d16"/></radialGradient>
        <radialGradient id="mfp-lamp"><stop stop-color="white"/><stop offset=".18" stop-color="#9ee8ff" stop-opacity=".75"/><stop offset="1" stop-color="#6096ff" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="720" height="412" fill="#0c213e"/>
      <rect width="720" height="198" fill="url(#mfp-sky)"/>${stars}
      <circle cx="222" cy="66" r="49" fill="url(#mfp-moon)"/>
      <path fill="none" stroke="#b1d7f8" stroke-opacity=".52" stroke-width="7" d="M181 48C90 74 240 103 303 78C320 69 292 61 268 59"/>
      <path fill="#0c1d3a" d="M0 71Q360 145 720 71V196H0Z"/>
      <path fill="none" stroke="#45799c" stroke-width="5" d="M0 71Q360 145 720 71"/>
      <g opacity=".8">${seats}</g>
      <g fill="url(#mfp-lamp)">${many(6,i=>`<circle cx="${56+i*122}" cy="${i===2||i===3?105:83}" r="36"/>`)}</g>
      <path fill="#173a53" d="M0 139Q360 201 720 139V204H0Z"/>
      <path stroke="#75dcd9" stroke-width="4" fill="none" d="M0 139Q360 201 720 139"/>
      <path stroke="#396683" stroke-width="5" d="M0 178H720"/>
      <path d="${box(-7.7,7.7,-2.5,11)}" fill="url(#mfp-floor)"/>${deck}
      <path d="${box(-7.45,7.45,-1.8,10.7)}" stroke="#fff0cb" stroke-width="3" fill="none"/>
      <path d="${box(-2.4,2.4,-1.8,4.25)}" stroke="#fff0cb" stroke-width="2.5" fill="url(#mfp-lane)" opacity=".93"/>
      <path d="${curve(2.4,4.25)}" stroke="#ffefc4" fill="none" stroke-width="2.5"/>
      <path d="${curve(2.4,4.25,-Math.PI)}" stroke="#ffefc4" fill="none" stroke-dasharray="6 7" stroke-width="2"/>
      <path d="${curve(1.4,0)}" fill="none" stroke="#fff4ca" stroke-width="2.3"/>
      <path d="${curve(6.8,0)}" stroke="#fff4ca" fill="none" stroke-width="3.7"/>
      ${many(6,i=>`<path d="${line([[2.42,1+i*.6],[2.69,1+i*.6]])}${line([[-2.42,1+i*.6],[-2.69,1+i*.6]])}" stroke="#fff4ca" stroke-width="2.4"/>`)}
      <path d="M-12 326 217 175M732 326 503 175" stroke="#4ce0d1" fill="none" stroke-width="4"/>
      <path d="M-15 350 200 188M735 350 520 188" stroke="#427389" fill="none" stroke-width="6"/>
      <ellipse cx="360" cy="196" rx="83" ry="7" fill="#0e1e37" opacity=".48"/>
      <path d="M344 187 348 105H372L376 187Z" fill="#193353" stroke="#407692" stroke-width="3"/>
      <path d="M326 199 337 166H383L394 199Z" fill="#182440" stroke="#7ac4d4" stroke-width="2.5"/>
      <rect x="294" y="65" width="132" height="80" rx="7" fill="#152546" stroke="#1c395f" stroke-width="9"/>
      <rect x="294" y="65" width="132" height="80" rx="7" fill="#28607a" stroke="#baf7fa" stroke-width="4"/>
      <path d="M297 71H361L308 141H297Z" fill="#bffffa" opacity=".13"/>
      <path d="M335 133V94H385V133Z" fill="#12213d" stroke="#ffddbd" stroke-width="4"/>
      <g transform="translate(${pair(rim)})">
        <ellipse rx="24" ry="6" fill="#24132c" stroke="#ff8036" stroke-width="5"/>
        <path d="M-23 1 -13 33H13L23 1" fill="#193655" opacity=".8"/>
      </g>
      <g class="mfp-pads">${[2,3].map(value=>`<path d="${arc(value,false)}" fill="none" stroke="${padColor(value)}" stroke-width="3.5" stroke-linecap="round" opacity=".8" stroke-dasharray="1 11"/>${launcher(value)}`).join('')}</g>
      <g class="mfp-flight" visibility="hidden">
        <path class="mfp-trail" fill="none" stroke-width="4" stroke-dasharray="100 100" pathLength="100" stroke-linecap="round"/>
        <ellipse class="mfp-shadow" rx="13" ry="4" fill="#1d2f3f" opacity=".47"/>
        <g class="mfp-ball">${basketball()}</g>
      </g>
      <g transform="translate(${pair(rim)})">
        <g class="mfp-net" stroke="#f3f6ff" fill="none" stroke-width="1.7">
          <path d="M-24 0 -13 32Q0 35 13 32L24 0M-19 15Q0 20 19 15M-20 10 2 33M-11 5 14 29M-1 6 17 20M20 10 -2 33M11 5 -14 29M1 6 -17 20"/>
        </g>
        <path stroke="#a9341e" stroke-width="7" d="M-25 0Q0 13 25 0" fill="none"/>
        <path stroke="#ffae50" stroke-width="4" d="M-25 -1Q0 11 25 -1" fill="none"/>
      </g>
    </svg>`;
  }


  function element(tag,className='',text){
    const node=document.createElement(tag);
    node.className=className;
    if(text!=null)node.textContent=text;
    return node;
  }
  function button(className,text,fn,label){
    const b=element('button',className,text);
    b.type='button';b.onclick=fn;
    if(label)b.setAttribute('aria-label',label);
    return b;
  }
  function court(scene,round,low,pick){
    scene.className='mfp-scene';
    scene.innerHTML=arena(low);
    function board(name,cls){
      const team=element('div','mfp-team '+cls),value=element('strong');
      team.append(element('span','',name),value);scene.append(team);
      return value;
    }
    const home=board('Comets','mfp-home'),away=board('Nova','mfp-away');
    const burst=element('span','mfp-burst');burst.setAttribute('aria-hidden','true');scene.append(burst);
    const part=cls=>scene.querySelector('.mfp-'+cls),flight=part('flight'),ball=part('ball'),shadow=part('shadow');
    const net=part('net'),pads=part('pads'),trail=part('trail');
    for(const value of [2,3]){
      // The matching HTML buttons work by touch, keyboard and assistive tech.
      // The balls are larger pointer targets for the same actions.
      const target=part('pick-'+value);
      target.onclick=()=>pick(value);
    }
    function reset(){
      home.textContent=round.home;away.textContent=round.away;
      flight.setAttribute('visibility','hidden');pads.setAttribute('opacity','1');burst.hidden=true;
      net.setAttribute('transform','scale(1)');
    }
    return {
      reset,
      start(e){
        const color=e.rival?'#ff8ccc':padColor(e.value);
        flight.setAttribute('visibility','visible');pads.setAttribute('opacity','.18');
        trail.setAttribute('d',arc(e.value,e.rival));trail.setAttribute('stroke',color);
        burst.hidden=true;burst.textContent='+'+e.value;burst.style.color=color;
      },
      motion(e,t){
        const path=shot(e.value,e.rival,t),b=path.ball,s=path.shadow;
        ball.setAttribute('transform',`translate(${pair(b)}) scale(${roundTo(b.scale/24)}) rotate(${Math.round(t*(e.value===2?380:-530))})`);
        shadow.setAttribute('transform',`translate(${pair(s)}) scale(${roundTo(s.scale/24)})`);
        trail.setAttribute('stroke-dashoffset',Math.max(0,100-t*137));
        flight.setAttribute('opacity',Math.min(1,(1-t)*5));
        net.setAttribute('transform',`scale(1 ${1+.4*Math.sin(path.fall*Math.PI)})`);
        if(path.fall){
          burst.hidden=false;burst.style.transform=`translate(-50%,${-path.fall*15}px)`;
          burst.style.opacity=Math.min(1,(1-path.fall)*5);
        }
      },
      land(e){home.textContent=e.home;away.textContent=e.away},
      finish(result){reset();home.textContent=result.home;away.textContent=result.away}
    };
  }
  function repair(scene,round){
    scene.className='mfp-scene mfp-wood';
    scene.replaceChildren();
    const lanes=round.strips.map((n,i)=>{
      const name=round.strips.length===1?'Court strip':'Strip '+(i?'B':'A');
      const tray=element('div','mfp-tray'),grid=element('div','mfp-gaps');
      grid.style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;
      grid.setAttribute('aria-hidden','true');
      tray.append(element('span','mfp-strip-name',name+' · '+n+' cells'),grid);
      for(let j=0;j<n;j++){
        const cell=element('i','mfp-cell');cell.style.gridColumn=j+1;grid.append(cell);
      }
      scene.append(tray);
      return grid;
    });
    let boards=[],active;
    function reset(){boards.forEach(b=>b.remove());boards=[]}
    function place(e){
      const lane=Math.min(lanes.length-1,e.lane),width=round.strips[lane];
      const end=e.lane>=lanes.length||e.over?width:e.from+e.value;
      const start=e.lane>=lanes.length?width-1:e.from;
      const plank=element('span','mfp-piece '+(e.over?'mfp-blocked':'mfp-'+e.value),e.over?'!':e.value);
      plank.style.gridColumn=`${start+1} / ${end+1}`;
      lanes[lane].append(plank);boards.push(plank);active=plank;
    }
    return {
      reset,start:place,
      motion(e,t){
        const lift=(1-Math.min(1,t/.73))**2;
        active.style.transform=`translateY(${-15*lift}px)`;active.style.opacity=1-lift;
      },
      land(){},
      finish(result){reset();result.events.forEach(place)}
    };
  }


  function mount(host,{save,award,completed,settings,cue,exit}={}){
    host.classList.add('mfp');
    const done=new Set(completed?.()||[]),seed=save?.seed?.()||0;
    const count=stages.length,rolls=Array(count+1).fill(0);
    const select=element('select','mfp-select'),tools=element('div','mfp-tools');
    select.setAttribute('aria-label','Choose stage');
    const stagesMenu=stages.map((_,i)=>{
      const option=element('option');option.value=i+1;select.append(option);
      return option;
    });
    function mark(){
      stagesMenu.forEach((o,i)=>{o.textContent=(i+1)+' · '+stages[i].name+(done.has(i+1)?' ✓':'')});
    }
    const another=button('mfp-new','New round',()=>open(level,true));
    tools.append(select,another);
    const game=element('div','mfp-game'),field=element('div','mfp-field');
    const title=element('h3','mfp-goal'),line=element('p','mfp-rules'),scene=element('div','mfp-scene');
    field.append(title,line,scene);
    const commands=element('div','mfp-commands'),label=element('div','mfp-label');
    const planName=element('span'),counter=element('span'),slots=element('div','mfp-slots');
    label.append(planName,counter);
    slots.setAttribute('role','group');
    const choices=element('div','mfp-choices'),values=[2,3].map(value=>{
      const b=button('mfp-add mfp-'+value,'',()=>add(value));
      b.setAttribute('data-quiet','');
      b.append(element('strong'),element('span'));
      choices.append(b);
      return b;
    });
    const actions=element('div','mfp-actions');
    const undo=button('mfp-undo','Undo',goBack,'Undo last move'),help=button('mfp-help','Hint',toggleHint);
    const action=button('mfp-action','Play',advance);
    actions.append(undo,help,action);
    const notice=element('div','mfp-notice'),guide=element('p','mfp-guide'),tip=element('p','mfp-tip');
    guide.setAttribute('role','status');guide.setAttribute('aria-atomic','true');
    const replay=button('mfp-replay','Replay',play);
    notice.append(guide,replay);
    tip.id='mfp-tip';help.setAttribute('aria-controls',tip.id);
    commands.append(label,slots,choices,actions,notice,tip);
    game.append(field,commands);host.append(tools,game);

    let round,level,plan=[],history=[],chips=[],visual,result,phase,dead=false;
    let ticket=0,frame=0;
    const reduced=()=>!!settings?.()?.reduced||!!w.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    function stop(){
      ticket++;
      if(frame)w.cancelAnimationFrame?.(frame);
      frame=0;
    }
    function open(next,reroll=false){
      if(dead||!Number.isInteger(next)||next<1||next>count)return;
      stop();
      level=next;
      if(reroll)rolls[level]++;
      round=draw(level,seed,rolls[level]);
      plan=[];history=[];phase='plan';
      const floor=!!round.strips;
      select.value=String(level);mark();
      [title.textContent,line.textContent]=goal(round);
      visual=floor?repair(scene,round):court(scene,round,settings?.()?.detail==='low',add);
      visual.reset();
      slots.setAttribute('aria-label',floor?'Plank order':'Shot order');
      slots.replaceChildren();
      chips=Array.from({length:round.n},(_,i)=>{
        const b=button('mfp-chip','',()=>swap(i));slots.append(b);return b;
      });
      values.forEach((b,i)=>{
        const v=i+2;
        b.children[0].textContent=(floor?'':'+')+v;
        b.children[1].textContent=floor?'cells':i?'Deep':'Inside';
        b.setAttribute('aria-label',floor?`Add a ${v}-cell plank`:`Add a ${v}-point shot`);
      });
      tip.textContent=hint(round);tip.hidden=true;
      help.setAttribute('aria-expanded','false');
      paint();
      const dialog=host.closest?.('dialog');if(dialog)dialog.scrollTop=0;
    }
    function toggleHint(){
      if(dead)return;
      tip.hidden=!tip.hidden;
      help.setAttribute('aria-expanded',String(!tip.hidden));
      if(!tip.hidden)tip.scrollIntoView?.({block:'nearest'});
    }
    function paint(){
      const playing=phase==='playing',won=phase==='won',lost=phase==='lost';
      const full=plan.length===round.n,floor=!!round.strips;
      const unit=floor?'plank':'shot';
      chips.forEach((chip,i)=>{
        const v=plan[i],flip=v===2?3:2;
        chip.className='mfp-chip'+(v?' mfp-'+v:'')+(lost&&floor&&result.events.some(e=>e.index===i&&e.over)?' mfp-stop':'');
        chip.textContent=v?(floor?'':'+')+v:'·';
        chip.setAttribute('aria-label',v?`${unit} ${i+1} is ${v}. Change to ${flip}`:`Empty ${unit} ${i+1}`);
        chip.disabled=playing||!v;
      });
      values.forEach(b=>{b.disabled=full});
      scene.classList.toggle('mfp-picking',!full);
      choices.hidden=won||lost;
      planName.textContent=full&&!playing&&!won?(floor?'Tap a plank to swap':'Tap a shot to swap'):(floor?'Plank order':'Shot order');
      counter.textContent=plan.length+' / '+round.n;
      undo.disabled=!plan.length;
      action.disabled=!full;
      action.textContent=playing?'Skip animation':won?(level===count?'Arcade':'Next stage'):lost?'Replay':floor?'Lay planks':'Play shots';
      notice.className='mfp-notice'+(won?' mfp-clear':lost?' mfp-miss':'');
      replay.hidden=!won;
      guide.textContent=won||lost?feedback(round,plan,result):playing?(floor?'Fitting the planks…':'On the court…'):
        full?(floor?'Ready. Try your planks in this order.':'Ready. Play your shots in this order.'):
        `${plan.length} of ${round.n} chosen. `+(floor?'Pick a plank length.':'Choose a 2 or a 3.');
    }
    function edit(next,record=true){
      const focus=document.activeElement;
      stop();
      if(record)history.push(plan);
      plan=next;phase='plan';visual.reset();
      paint();
      if(record)cue?.('countdown',.11);
      if(plan.length===round.n&&values.includes(focus))action.focus({preventScroll:true});
      if(!plan.length&&focus===undo)values[0].focus({preventScroll:true});
    }
    function add(value){
      if(!dead&&phase==='plan'&&plan.length<round.n)edit([...plan,value]);
    }
    function swap(i){
      if(!dead&&phase!=='playing'&&plan[i])edit(plan.map((v,k)=>k===i?5-v:v));
    }
    function goBack(){
      if(!dead&&history.length)edit(history.pop(),false);
    }
    function advance(){
      if(dead)return;
      if(phase==='playing')return finish();
      if(phase==='won'){
        if(level===count)exit?.();
        else{open(level+1);select.focus({preventScroll:true})}
      }else play();
    }
    function finish(){
      if(dead||phase!=='playing')return;
      stop();
      phase=result.ok?'won':'lost';
      visual.finish(result);
      if(result.ok){
        if(!done.has(level)){done.add(level);award?.(level);mark()}
        cue?.('unlock',.55);
      }
      paint();
      notice.scrollIntoView?.({block:'nearest'});
    }
    function play(){
      if(dead||phase==='playing'||plan.length!==round.n)return;
      const id=++ticket;
      if(document.activeElement===replay)action.focus({preventScroll:true});
      result=judge(round,plan);phase='playing';
      tip.hidden=true;help.setAttribute('aria-expanded','false');
      visual.reset();paint();
      if(reduced()||!w.requestAnimationFrame)return finish();
      let cursor=0,begin=null,landed=false;
      function tick(now){
        if(dead||ticket!==id||phase!=='playing')return;
        const event=result.events[cursor],floor=!!round.strips;
        if(begin===null){
          begin=now;landed=false;visual.start(event);
          if(!floor)cue?.('launch',.64);
          chips.forEach((chip,i)=>chip.classList.toggle('mfp-current',i===event.index&&!event.rival));
          counter.textContent=event.rival?'Nova +'+event.value:(event.index+1)+' / '+round.n;
        }
        const duration=floor?390:event.value===2?800:940;
        const t=Math.max(0,Math.min(1,(now-begin)/duration));
        visual.motion(event,t);
        if(t>=.73&&!landed){
          visual.land(event);landed=true;
          if(!event.over)cue?.('dock',.22);
        }
        if(t===1){
          if(++cursor===result.events.length)return finish();
          begin=null;
        }
        frame=w.requestAnimationFrame(tick);
      }
      frame=w.requestAnimationFrame(tick);
    }
    select.onchange=()=>open(+select.value);
    open(stages.findIndex((_,i)=>!done.has(i+1))+1||1);
    return {
      destroy(){
        if(dead)return;
        dead=true;stop();
        host.replaceChildren();host.classList.remove('mfp');
      }
    };
  }
  w.MCPossession={mount};
  if(typeof module==='object'&&module.exports)module.exports={mount,draw,judge,feedback,goal,hint,shot,point};

})(typeof window==='object'?window:globalThis);
