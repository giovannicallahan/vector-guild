/* A spatial probe on a passive, straight cable. The marker samples the steady
   solution at successive distances. Its clock has no physiological meaning.
   The axon illustrates a separate, regenerated action potential. */
(function(w){
 'use strict';
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const num=x=>+x.toFixed(3);
 const id='U08-P02-C01-T01';
 function diagram({x,width,rm,share,lambda},mode='input',still=false){
   const prefix=still?'ec':'en',ink=k=>'url(#'+prefix+'-'+k+')';
   const spike=mode==='spike',pending=mode==='preview',source=num(169-x*90);
   const size=3+width*1.5,end=spike?331:169,begin=spike?215:source;
   const spots=Array.from({length:13},(_,i)=>Math.exp(-x*i/(12*lambda)));
   const sample=spike?1:share/100;
   const color=spike?'#ffdd83':'#8dfff2';
   const title='Dendrite, cell body, axon and nerve endings of one idealized neuron.';
   const desc=spike?'A separately triggered spike is renewed along the axon.':pending?
     'Input '+x+' mm away, branch '+width+' micrometers wide. Predict before measuring.':
     'Over '+x+' mm of dendrite the steady voltage change falls from 100% to '+share.toFixed(1)+'% at the cell body.';
   // A painted cross-section with independent overlays for width, leak, the
   // point of injection, and the local voltage fraction along the path.
   const branches=[
    [6,'M185 81 Q172 68 157 65 T124 50 M182 111 Q170 124 148 128 T114 141 M174 92 Q156 83 136 83 T97 79 M177 102 Q150 106 134 112 T102 116'],
    [3.3,'M165 69 Q152 53 150 38 M136 59 C117 59 105 44 85 48 T54 39 M145 83 Q127 62 98 66 L70 59 M117 82 Q95 83 80 75 T52 75 M140 111 Q105 100 92 108 T67 110 M155 128 Q128 123 110 129 T72 124 M146 129 Q143 143 128 152 T112 173 M118 139 Q97 152 80 145 T49 148'],
    [1.7,'M151 46 Q159 43 160 32 M127 51 L119 38 L108 35 M108 52 Q92 57 79 52 T56 52 M80 46 L68 30 L60 29 M61 41 L47 41 L26 33 M63 52 L43 60 L28 55 M98 66 L75 70 L65 68 M110 65 L100 59 M87 79 L68 85 L50 84 L25 73 M60 75 Q50 67 31 68 L18 62 M69 111 L40 118 L24 112 M94 107 Q79 118 64 117 M114 127 Q93 119 83 123 L61 132 L42 127 M74 125 L50 121 L32 130 L18 129 M84 147 Q71 145 55 160 L41 161 M67 146 L56 139 L37 144 L22 142 M125 155 L103 158 L94 169 M155 128 Q159 148 146 159 L144 171 M111 141 L94 137 L85 134'],
    [1,'M26 33 L16 38 M41 40 L37 29 M28 55 L11 58 M32 68 L21 72 M48 84 L28 86 M25 73 L10 70 M42 118 L29 122 M40 127 L30 136 M41 161 L31 158 M87 146 L74 158 M120 164 L123 175 M144 159 L137 168 M62 56 L57 63 M127 52 L122 45 M66 83 L49 90']
   ];
   const fork='M320 95 C343 94 339 70 355 62 L367 54 M336 83 Q345 81 357 82 L372 74 M332 90 Q353 98 351 113 L365 128 M348 104 L368 100 M324 95 Q337 107 333 126 L342 143 M335 115 Q347 123 348 135 M349 69 L346 57';
   const pores=rm===5?9:rm===10?5:2;
   const marker=spike?'#ffbf5b':'#54f9ec';
   const inputOutline=`<path d="M${source} 95 H169" fill="none" stroke="${ink('loss')}" stroke-width="${num(size+5)}"/>`;
   return `<svg viewBox="0 0 388 192" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(title+' '+desc)}" class="el-cell">
    <defs>
     <radialGradient id="${prefix}-water"><stop stop-color="#123a55"/><stop offset="1" stop-color="#061426"/></radialGradient>
     <radialGradient id="${prefix}-soma" cx=".35" cy=".3" r=".75"><stop stop-color="#a3f8e5"/><stop offset=".45" stop-color="#59bad1"/><stop offset=".81" stop-color="#427ba6"/><stop offset="1" stop-color="#24426e"/></radialGradient>
     <radialGradient id="${prefix}-nucleus" cx=".4" cy=".29" r=".7"><stop stop-color="#d6c5fa"/><stop offset=".52" stop-color="#907bb6"/><stop offset="1" stop-color="#5f468c"/></radialGradient>
     <linearGradient id="${prefix}-wrap" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a17b5a"/><stop offset=".28" stop-color="#fff3ba"/><stop offset=".62" stop-color="#ebae60"/><stop offset="1" stop-color="#885342"/></linearGradient>
     <linearGradient id="${prefix}-loss" gradientUnits="userSpaceOnUse" x1="${source}" x2="169" y1="95" y2="95">${spots.map((v,i)=>`<stop offset="${num(i/12)}" stop-color="#76fff2" stop-opacity="${num(v*.92)}"/>`).join('')}</linearGradient>
     <radialGradient id="${prefix}-pulse"><stop stop-color="#fff"/><stop offset=".21" stop-color="${color}"/><stop offset=".45" stop-color="${marker}" stop-opacity=".77"/><stop offset="1" stop-color="${marker}" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="388" height="192" rx="16" fill="${ink('water')}"/>
    <g fill="#b4dff4" opacity=".2">${Array.from({length:63},(_,i)=>`<circle cx="${(i*719+11)%370+9}" cy="${(i*i*31+89)%170+9}" r="${.35+(i%5)*.2}"/>`).join('')}</g>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      ${branches.map(([s,d])=>`<path d="${d}" stroke="#295274" stroke-width="${s+1.2}"/><path d="${d}" stroke="#58a8bd" stroke-width="${s}"/><path d="${d}" stroke="#9ed6e3" opacity=".55" stroke-width="${s/3}" transform="translate(0,-.5)"/>`).join('')}
      <path d="M9 98 Q35 93 54 95 H174" stroke="#416785" stroke-width="${num(size+4)}"/>
      <path d="M9 98 Q35 93 54 95 H174" stroke="#79b6c3" stroke-width="${num(size)}"/>
      <path d="M207 95 H329" stroke="#e3b177" stroke-width="5"/>
      <path d="${fork}" stroke="#e4ad72" stroke-width="2.6"/>
      <path d="${fork}" stroke="#f9d698" stroke-width=".9"/>
    </g>
    <g fill="${ink('wrap')}" stroke="#ffd58e" stroke-width=".7">
     ${[226,260,294].map(i=>`<rect x="${i}" y="88" width="28" height="14" rx="7"/><path d="M${i+4} 91 Q${i+8} 89 ${i+23} 91" fill="none"/>`).join('')}
     ${[[367,54],[372,74],[365,128],[368,100],[342,143],[348,135],[346,57]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="4" ry="3"/>`).join('')}
    </g>
    <path d="M158 68 C177 76 181 63 200 70 C219 77 209 88 225 94 Q214 96 209 109 C203 122 181 118 166 126 Q174 113 163 108 L151 104 Q168 101 161 94 L151 86 Q177 89 158 68Z" fill="${ink('soma')}" stroke="#92e6dd" stroke-width="1.25"/>
    <ellipse cx="191" cy="94" rx="13" ry="14" fill="${ink('nucleus')}" stroke="#e6ccf2" stroke-width="1.2"/><circle cx="194" cy="96" r="4" fill="#543874"/><circle cx="186" cy="88" r="2" fill="#e4dafc"/>
    <g stroke="#276795" stroke-width="1.6" fill="none" opacity=".85"><path d="M170 91 Q177 71 195 76 M172 94 Q175 105 184 109 M199 108 Q205 105 207 98"/><path d="M173 90 Q175 80 183 79 M175 102 Q181 113 194 111"/></g>
    ${Array.from({length:pores},(_,i)=>`<path d="M${36+Math.round(i*114/(pores-1))} 95 v${i%2?-10:10}" stroke="#8acddd" stroke-width="1.5" stroke-dasharray="2 2"/>`).join('')}
    ${!pending&&!spike?inputOutline:''}
    <circle cx="${source}" cy="95" r="5" fill="#05192a" stroke="#b5ffed" stroke-width="2"/>
    <circle cx="${source}" cy="95" r="2" fill="#d7fff7"/>
    <path d="M${source} 103 V117" stroke="#dcfff5" stroke-width="1.2"/>
    <g fill="#e5f6ff" font-family="system-ui, sans-serif" font-size="15" font-weight="600" paint-order="stroke" stroke="#061426" stroke-width="3" stroke-linejoin="round">
     <text x="13" y="21">Dendrite</text><text x="183" y="21" text-anchor="middle">Cell body</text><text x="283" y="65" text-anchor="middle" fill="#ffe5ad">Axon</text>
     <text x="377" y="173" text-anchor="end" fill="#ffe5ad">Endings</text>
     <text x="${Math.max(36,source)}" y="131" text-anchor="middle" fill="#b2fff4">Input</text>
    </g>
    <g stroke="#aad8ed" fill="none" stroke-width="1.2"><path d="M73 25 L92 43 M183 26 L189 62 M282 70 L282 83 M349 157 L346 149"/></g>
    <g transform="translate(0 95)">
     ${pending?'':`<g data-el-marker="" transform="translate(${end} 0)" data-start="${begin}" data-end="${end}" data-ratio="${sample}">
       <circle r="${num(6+12*sample)}" fill="${ink('pulse')}"/>
       <circle fill="none" r="5" stroke="#fff" stroke-width="1.3"/>
       <circle r="${num(3*sample)}" fill="${color}"/>
     </g>`}
    </g>
   </svg>`;
 }
 function trace(svg){
   const el=svg.querySelector('[data-el-marker]');
   if(!el||w.matchMedia('(prefers-reduced-motion: reduce)').matches||!el.animate)return;
   const {start,end,ratio}=el.dataset;
   // Sample the same exponential as the graph. Use a faint white ring even
   // for tiny voltages so the measuring location remains visible.
   const frames=Array.from({length:25},(_,i)=>{
     const p=i/24,v=(+ratio)**p;
     return {transform:'translateX('+num(+start+(end-start)*p)+'px) scale('+num(.78+.22*v)+')',opacity:.42+.58*v};
   });
   const delay=+ratio===1?0:100;
   const duration=+ratio===1?1600:1850;
   el.animate(frames,{duration,delay,fill:'both'});
 }
 function mount(node){
   node.innerHTML=`<div class="el-plate"></div>
    <div class="el-trace-actions py-controls"><button type="button" data-trace="input">Trace input</button><button type="button" data-trace="spike">Compare spike</button></div>
    <p class="el-observation" aria-live="polite"></p>`;
   const plate=node.querySelector('.el-plate'),note=node.querySelector('.el-observation'),actions=node.querySelector('.el-trace-actions');
   let data;
   function show(env,mode='input'){
     data=env;
     plate.innerHTML=diagram(env,mode);
     actions.hidden=mode==='preview';
     for(const b of actions.querySelectorAll('button'))b.setAttribute('aria-pressed',String(mode===b.dataset.trace));
     note.textContent=mode==='spike'?'Separate example · A spike starts near the beginning of the axon. Each active stretch renews it on the way to the endings.':
       mode==='preview'?'Input '+env.x+' mm away. The dotted leaks show how easily current escapes. Predict first, then run to measure.':
       'The marker samples the steady voltage from the input to the cell body. After '+env.x+' mm, '+env.share.toFixed(1)+'% remains.';
     trace(plate);
   }
   actions.onclick=e=>{const k=e.target.closest('[data-trace]')?.dataset.trace;if(k)show(data,k)};
   return show;
 }
 w.EditionNeuron=Object.freeze({id,diagram,mount});
})(typeof window==='undefined'?globalThis:window);
