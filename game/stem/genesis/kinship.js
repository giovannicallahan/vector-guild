/* Beneath the wing pattern · a fictional museum drawer.
   OpenStax Biology 2e §§20.1–2, shared derived characters and tree reading.
   The single-gain, no-loss rule belongs to this puzzle. */
(function (w) {
  'use strict';
  const accepts = id => id === 'U04-P03-C01-T03';
  const claims = {direct:'A was C’s ancestor',shared:'A and C share an ancestor',time:'A and C split 5 million years ago'};
  const traits = [
    {name:'Wrist opening',tips:'AC',color:'#ffbd65'},
    {name:'Twin ridges',tips:'ABC',color:'#79f6ff'}
  ];
  const valid = r => r && typeof r==='object' && !Array.isArray(r) && Object.keys(r).length===4 &&
    ['order','turn','claim','help'].every(k=>Object.hasOwn(r,k)) &&
    typeof r.order==='string' && r.order.length===4 && [...r.order].sort().join('')==='ABCD' &&
    Number.isInteger(r.turn) && r.turn>=0 && r.turn<8 &&
    typeof r.claim==='string' && Object.hasOwn(claims,r.claim) && [0,1,2,3].includes(r.help);

  // Keep the tip assignments separate from rotations. Swapping the drawing
  // order of a node's children never changes its set of descendants.
  function build(r) {
    if (!valid(r)) return null;
    const tips = [...r.order].map(id=>({ids:id,children:[],x:270}));
    const join = (left,right,bit,x) => ({
      ids:[...(left.ids+right.ids)].sort().join(''),x,
      children:r.turn&bit ? [right,left] : [left,right]
    });
    const pair = join(tips[0],tips[1],1,185);
    const trio = join(pair,tips[2],2,110);
    const root = join(trio,tips[3],4,35);
    const visible = [];
    function position(node) {
      node.children.forEach(position);
      if (!node.children.length) {
        node.y = 50 + visible.length*98;
        visible.push(node.ids);
      } else node.y = (node.children[0].y+node.children[1].y)/2;
    }
    position(root);
    // With no loss, each largest wholly marked subtree needs its own
    // gain. Extra origins are a diagnostic of an incompatible proposal.
    const gains = traits.map(({tips}) => {
      function cover(node) {
        if ([...node.ids].every(id=>tips.includes(id))) return [node.ids];
        return node.children.flatMap(cover);
      }
      return cover(root);
    });
    const fits = gains.every(list=>list.length===1);
    return {root,visible:visible.join(''),pair:pair.ids,trio:trio.ids,gains,fits,ok:fits && r.claim==='shared'};
  }

  const describe = m => `Pair ${m.pair} inside group ${m.trio}. Top to bottom ${m.visible}.`;
  function feedback(r,m) {
    const notes = [];
    m.gains.forEach((groups,i) => {
      if (groups.length===1) return;
      const t = traits[i];
      const fork = [...t.tips].every(id=>m.trio.includes(id));
      const extra = [...m.trio].find(id=>!t.tips.includes(id));
      const reason = fork ? `One gain above the whole trio would give ${extra} an opening too.` :
        'These marked tips meet only at the root, which lacks that feature.';
      notes.push(`${t.name} on ${groups.join(' and ')} would need ${groups.length} gains. ${reason}`);
    });
    if (m.fits) notes.push('One gain on the ABC branch explains the ridges. A later gain on the AC branch explains the wrist opening.');
    if (r.claim==='direct') notes.push('A and C are tips. A shared feature cannot show that A was C’s direct ancestor.');
    if (r.claim==='time') notes.push('The branches carry no dates. Their lengths cannot give a split time.');
    if (m.ok) notes.push('The shared opening supports a common ancestor for A and C. It cannot identify a direct ancestor or date the split.');
    return notes.join(' ');
  }
  function verify(id,r) {
    const m = accepts(id) && build(r);
    if (!m) return null;
    const help = ['', ' Mira’s tip hint.', ' Mira’s branch hint.', ' Mira’s worked example.'][r.help];
    return {ok:m.ok,summary:`${describe(m)} Claim · ${claims[r.claim]}. ${feedback(r,m)}${help}`};
  }

  function task(id,n = 0,advanced = false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n<0) return null;
    n %= 10007;
    const k = n%4, block = Math.floor(n/4);
    const q = (ask,number,unit,why,clue,diagnosis) => ({ask,number,unit,why,clue,diagnosis,numericTolerance:0});
    if (!advanced) {
      const groups = 2+k, size = 3+block%7, smooth = 4+block%4;
      const marked = groups*size, all = marked+smooth;
      const scene = `A fossil shell tree has a smooth root. Its ${groups+1} branches split directly from that root. On each of ${groups} branches all ${size} tips have a notch. The remaining branch has ${smooth} smooth tips. A notch can arise independently but is never lost.`;
      return {scene,questions:[
        q('How many tips descend from the nearest common ancestor of all the notched shells?',all,'tips',
          `The marked groups first meet at the root. Its descendants include ${groups} × ${size} notched tips and ${smooth} smooth tips, or ${all} in total.`,
          'Trace the notched groups back to their first shared point. Count every tip reached from there.',
          {[marked]:'That counts only notched shells.',[groups+1]:'That counts branches at the root.'}),
        q('What is the fewest separate gains of the notch on this tree?',groups,'gains',
          `The smooth root separates the ${groups} notched groups. One gain on each marked branch reaches all of its tips.`,
          'Look for the largest groups in which every tip has the notch.',
          {1:'A gain before all the branches split would also reach smooth tips.',[marked]:'Members of a group can inherit the same gain.'})
      ]};
    }
    const whole = 2+k, mixed = 1+k, cluster = 3+block%6;
    const marked = 2*(whole+cluster)+mixed, origins = whole+mixed+1;
    const scene = `A crestless root splits directly into ${whole} pairs with both tips crested and ${mixed} mixed ${mixed===1?'pair':'pairs'}. Each mixed pair has one crested tip. One more branch from the root leads to ${cluster} pairs in a single cluster, all crested. Gains can repeat. Crests are never lost.`;
    return {scene,questions:[
      q('How many tips have a crest?',marked,'tips',
        `The fully crested pairs contribute 2 × (${whole} + ${cluster}) tips. Add ${mixed} from the mixed pairs for ${marked}.`,
        'Count both tips in a fully marked pair and just one in a mixed pair.',
        {[marked+mixed]:'Some pairs have only one crest.',[marked-mixed]:'Include the crested tips in the mixed pairs.'}),
      q('What is the fewest crest gains on this drawing?',origins,'gains',
        `Allow ${whole} gains at complete pairs and ${mixed} on single tips. The entire cluster needs only one more, giving ${origins}.`,
        'A gain on a branch reaches every tip beyond it. Can one gain cover the whole cluster?',
        {[marked]:'Several tips can share a gain.',[whole+mixed+cluster]:'The cluster has a common stem.'}),
      q('A revised drawing moves every fully crested pair onto the cluster’s shared branch. Mixed pairs stay at the root. What is the new minimum?',mixed+1,'gains',
        `One gain now covers all fully crested pairs. Each mixed pair still needs its own gain. That makes 1 + ${mixed} = ${mixed+1} gains.`,
        'Regroup complete pairs first. Leave each partly marked pair on its own branch.',
        {[origins]:'The complete pairs now share a branch.',1:'Mixed pairs still branch from the crestless root.'})
    ]};
  }

  const hints = [
    '',
    'Mira · Compare the gold wrist openings and blue twin ridges. The curved rim was already present at the root. Does it single out any pair?',
    'Mira · Trace a marked tip back to its nearest fork. A gain before that fork must reach every tip beyond it. Turning a fork keeps those descendants together.',
    'Mira · In another drawer K and M alone have a hook. On a tree pairing K with unmarked L, a hook gained before that fork would also reach L. Pair K with M and one gain fits. Neither fossil has to be the other’s ancestor.'
  ];
  function fossil(id,y) {
    const opening = traits[0].tips.includes(id), ridges = traits[1].tips.includes(id);
    const end = {A:184,B:173,C:165,D:181}[id];
    return `<g transform="translate(332 ${y})">
      <path d="M-6 -32L21 -42L106 -39L158 -43L207 -30L213 17L187 41L130 38L57 43L-3 31Z"
        fill="#4c3b3c" stroke="#987155" stroke-width="2.8"/>
      <path d="M4 -19L38 -35L97 -31L146 -38L198 -26L206 11L185 33L96 27L48 36L9 26Z" fill="#654b40"/>
      <path d="M11 28l14 -8 8 13M137 32l9 -8 8 8m29 -61l-8 8 11 6M51 -35l4 9" stroke="#b68a62" stroke-width="3"/>
      <path d="M15 15L56 0Q89 -34 ${end} -14L138 2L106 21L76 20L56 0Z" fill="#382b32" stroke="#bd9366" stroke-width="11"/>
      <g stroke="#ffe2a9">
        <path d="M16 13L57 -2Q94 -34 ${end} -16M57 0L105 21M56 1L134 3" stroke-width="6"/>
        <path d="M76 -11L94 14M100 -18L121 4M130 -20L148 -5" stroke-width="3"/>
        <path d="M8 9l5 12m157 -41l19 2" stroke-width="7"/>
        <circle cx="55" r="13" fill="#996344" stroke-width="4"/>
      </g>
      ${opening ? '<circle cx="55" r="11" stroke="#ffbd65" stroke-width="7" fill="#1d2230"/>' : ''}
      ${ridges ? '<path d="M89 -8l53 24M95 -16l53 24" stroke="#79f6ff" stroke-width="5"/>' : ''}
    </g>`;
  }
  function diagram(m,after,pick) {
    function branch(node) {
      const {x,y,children,ids} = node;
      if (!children.length) return `<g>
        <circle cx="294" cy="${y}" r="23" fill="${pick===ids ? '#ffe099' : '#193757'}" stroke="#b9d8ed" stroke-width="2.5"/>
        <text x="294" y="${y+11}" text-anchor="middle" font-size="32" fill="${pick===ids ? '#172138' : '#f8fbff'}" font-weight="700">${ids}</text>
        ${fossil(ids,y)}</g>`;
      return `<path d="M${x} ${children[0].y}V${children[1].y}" stroke="#a9ccde" stroke-width="5"/>
        <circle cx="${x}" cy="${y}" r="8" fill="#182639" stroke="#e2f6ff" stroke-width="4"/>` +
        children.map(c=>{
          const marks = after ? traits.filter((_,i)=>m.gains[i].includes(c.ids)) : [];
          const badge = marks.map((t,i)=>{
            const px = (x+c.x)/2 + (i-(marks.length-1)/2)*30;
            return `<g transform="translate(${px} ${c.y})"><g class="kn-mark" stroke="${t.color}" stroke-width="6">
              ${t===traits[0] ? '<circle r="10" fill="#102036"/>' : '<path d="M-11 -9l13 18M-2 -9l13 18"/>'}
            </g></g>`;
          }).join('');
          return `<path d="M${x} ${c.y}H${c.x}" stroke="#a9ccde" stroke-width="5"/>` + badge + branch(c);
        }).join('');
    }
    const placement = after ? traits.map((t,i)=>t.name+' gains on '+m.gains[i].join(' and ')+'.').join(' ') : '';
    return `<svg viewBox="0 0 560 394" fill="none" role="img" aria-label="Root at left. ${describe(m)} ${placement}"
      focusable="false" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 ${m.root.y}H35" stroke="#fcdfb6" stroke-width="7"/>
      ${branch(m.root)}
    </svg>`;
  }

  function mount(el,id,{saved = [],onRun} = {}) {
    if (!accepts(id)) return () => {};
    const history = saved.filter(build);
    let draft = {...(history.at(-1)||{order:'ABCD',turn:0,claim:'direct'}),help:0};
    let tested = !!history.length, replay = false, level = 0, pick = '';
    const btn = (key,text) => `<button type="button" data-kin="${key}">${text}</button>`;
    el.innerHTML = `<section class="kn-house" aria-label="Fossil wing collection">
      <div class="kn-grid">
        <div class="py-scene kn-scene">
          <div class="kn-head"><strong>Wing impressions</strong><span class="kn-phase"></span></div>
          <div class="kn-result" role="status" aria-atomic="true"></div>
          <div class="kn-art"></div>
          <div class="kn-key"><span>○ Wrist opening · A and C</span><span>∥ Twin ridges · A, B and C</span></div>
        </div>
        <div class="py-panel py-controls kn-panel">
          <h2>Repair the museum tree</h2>
          <p>The labels on four fictional fossil wings got mixed up. The root at left had a curved rim but neither new feature. Each new feature arose once and was never lost.</p>
          <div class="kn-group" role="group" aria-label="Choose two fossils to exchange">
            <strong>Swap two fossils</strong>
            <div>${[...'ABCD'].map(id=>btn(id.toLowerCase(),id)).join('')}</div>
            <span class="kn-pick" role="status"></span>
          </div>
          <div class="kn-group" role="group" aria-label="Rotate a branch without changing relatives">
            <strong>Rotate a fork</strong>
            <div>${btn('pair','Pair')}${btn('trio','Trio')}${btn('root','Root')}</div>
          </div>
          <div class="kn-group kn-claim" role="group" aria-label="Museum conclusion">
            <strong>What does the opening support?</strong>
            <div>${Object.entries(claims).map(([k,v])=>btn(k,v)).join('')}</div>
          </div>
          <button type="button" data-kin="run" class="py-main">Test the tree</button>
          <div class="kn-tools">
            ${btn('hint','Ask Mira')}
            <details><summary>Model limits</summary>
              <p>These four fossils are fictional. Each tip represents a sampled relative. A fork represents a common ancestor. Branch lengths carry no time scale.</p>
              <p>After a test, symbols mark the fewest gains this drawing needs if no feature is lost. Real traits can arise more than once or disappear.</p>
            </details>
          </div>
          <div class="kn-hint" role="status"></div>
        </div>
        <div class="py-report py-controls kn-log" hidden>
          <div class="kn-tools">
            <label>Compare <select data-kin="compare" aria-label="Tree to compare"></select></label>
            ${btn('replay','Replay')}
          </div>
          <div class="kn-past" aria-live="polite"></div>
        </div>
      </div>
    </section>`;
    const root = el.firstElementChild, $ = sel=>root.querySelector(sel);
    const control = k=>$('[data-kin="'+k+'"]');
    const select = control('compare'), reference = ()=>history[Number(select.value)];
    function add(record,index) {
      const option = root.ownerDocument.createElement('option');
      option.value = String(index);
      option.textContent = 'Tree '+(index+1);
      select.prepend(option);
    }
    function compare() {
      const ref = reference();
      $('.kn-log').hidden = !ref;
      if (!ref) return;
      const old = build(ref), now = build(draft);
      let diff = '';
      if (old.pair===now.pair && old.trio===now.trio && old.visible!==now.visible)
        diff = ' Same ancestry, different tip order.';
      else if (old.pair!==now.pair || old.trio!==now.trio)
        diff = ' The new drawing changes which tips share a fork.';
      $('.kn-past').textContent = replay ? 'Replay only. Your drawing is unchanged.' : verify(id,ref).summary + diff;
    }
    function showHint() {
      const shown = replay ? 0 : level;
      control('hint').textContent = ['Ask Mira','Next hint','Worked example','Hide help'][shown];
      $('.kn-hint').textContent = hints[shown];
    }
    function draw(animate = false) {
      const r = replay ? reference() : tested ? history.at(-1) : draft;
      const m = build(r), after = replay || tested;
      const phase = !after ? 'Draft' : m.ok ? 'Repaired' : 'Revise';
      root.dataset.phase = phase.toLowerCase();
      root.dataset.replay = String(replay);
      const prefix = replay ? 'Replay · ' : '';
      $('.kn-phase').textContent = prefix+phase;
      $('.kn-art').classList.toggle('kn-play',animate);
      $('.kn-art').innerHTML = diagram(m,after,replay ? '' : pick);
      const note = after ? feedback(r,m) : 'A swap moves two tips. A rotation turns the drawing without changing relatives.';
      $('.kn-result').textContent = prefix+describe(m)+' '+note;
      $('.kn-pick').textContent = pick && !replay ? `${pick} selected. Choose another fossil to swap, or ${pick} to cancel.` : '';
      for (const id of 'ABCD') control(id.toLowerCase()).setAttribute('aria-pressed',String(!replay && pick===id));
      for (const key of Object.keys(claims)) control(key).setAttribute('aria-pressed',String(key===r.claim));
      root.querySelectorAll('.kn-panel button').forEach(b=>b.setAttribute('aria-disabled',String(replay)));
      control('run').setAttribute('aria-disabled',String(replay || !!pick));
      select.disabled = replay;
      control('replay').textContent = replay ? 'Return to tree' : 'Replay';
      showHint();
      compare();
    }
    function click(e) {
      const item = e.target.closest('button[data-kin]');
      if (!item || item.getAttribute('aria-disabled')==='true') return;
      const key = item.dataset.kin;
      if (key==='replay' && reference()) {
        replay = !replay;
        draw(replay);
        $(replay ? '.kn-scene' : '.kn-panel').scrollIntoView({block:'nearest'});
        return;
      }
      if (replay) return;
      if (key==='hint') {
        level = (level+1)%4;
        draft.help = Math.max(draft.help,level);
        showHint();
        return;
      }
      if (key==='run') {
        const record = draft;
        history.push(record);
        tested = true;
        draft = {...record,help:level};
        add(record,history.length-1);
        select.value = String(Math.max(0,history.length-2));
        draw(true);
        $('.kn-scene').scrollIntoView({block:'nearest'});
        onRun(record);
        return;
      }
      if (/^[abcd]$/.test(key)) {
        const id = key.toUpperCase();
        if (!pick || pick===id) {
          pick = pick ? '' : id;
          draw();
          return;
        }
        draft.order = [...draft.order].map(c=>c===pick ? id : c===id ? pick : c).join('');
        pick = '';
      } else if (Object.hasOwn(claims,key)) {
        if (draft.claim===key) return;
        draft.claim = key;
      } else if (['pair','trio','root'].includes(key)) {
        draft.turn ^= {pair:1,trio:2,root:4}[key];
      } else return;
      if (tested) select.value = String(history.length-1);
      tested = false;
      draw();
    }
    history.forEach(add);
    if (history.length) select.value = String(Math.max(0,history.length-2));
    draw();
    root.addEventListener('click',click);
    select.addEventListener('change',compare);
    return () => {
      root.removeEventListener('click',click);
      select.removeEventListener('change',compare);
      root.remove();
    };
  }
  const api = Object.freeze({accepts,build,verify,task,mount});
  w.KinshipMission = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
