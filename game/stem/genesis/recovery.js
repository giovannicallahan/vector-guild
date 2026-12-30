/* Observatory infrastructure. The drill operates on five invented meteor
   counts in memory. Timings, charges and tolerances are illustrative.
   NIST CSRC glossary, recovery point and recovery time objectives.
   AWS Well-Architected REL09-BP04, validate restored content and timing. */
(function (w) {
  'use strict';
  const accepts = id => id === 'path-recovery';
  const outage = 13, maxAge = 2, deadline = 8, budget = 6;
  const gaps = [2,3,4,5];
  const drives = {
    hand:{name:'Hand crank',speed:.5,charge:0},
    steady:{name:'Steady',speed:1,charge:1},
    quick:{name:'Rapid',speed:2,charge:3}
  };
  // A revision replaces Echo's count. The original row identity survives.
  const events = [[1,'Arc',4],[3,'Bell',8],[5,'Echo',2],[7,'Kite',6],[8,'Vega',5],[11,'Echo',9]];
  const own = (r,k) => Object.prototype.hasOwnProperty.call(r,k);
  function ledger(t) {
    const rows = {};
    for (const [at,key,value] of events) if (at<=t) rows[key] = value;
    return rows;
  }
  const expected = ledger(outage);
  function plan(site,gap) {
    if (!['hut','dome'].includes(site) || !gaps.includes(gap)) return null;
    const copies = [];
    for (let at = gap; at<outage; at += gap) copies.push({at,rows:ledger(at)});
    return {copies,live:site==='hut',writes:copies.length};
  }
  function restore(r,p) {
    const source = p.copies.find(c=>c.at===r.copy);
    if (!p.live || !source || !own(drives,r.mode)) return null;
    const drive = drives[r.mode], rows = {...source.rows};
    const size = Object.keys(rows).length;
    const cells = Object.keys(expected).map(key => ({
      key,needed:expected[key],found:rows[key]??null,match:rows[key]===expected[key]
    }));
    return {rows,size,cells,age:outage-source.at,charge:p.writes+drive.charge,
      read:Math.ceil(size/drive.speed),matches:cells.filter(c=>c.match).length};
  }
  function simulate(r) {
    if (!r || typeof r!=='object' || Array.isArray(r) || Object.keys(r).length!==6 ||
        !['site','gap','copy','mode','check','help'].every(k=>own(r,k)) ||
        ![0,1,2,3].includes(r.help) || !Number.isInteger(r.copy)) return null;
    const p = plan(r.site,r.gap);
    if (!p) return null;
    if (!p.live) return r.copy===0 && r.mode==='none' && r.check==='none' ? {...p,ok:false} : null;
    if (!['count','values'].includes(r.check) || typeof r.mode!=='string') return null;
    const d = restore(r,p);
    if (!d) return null;
    const full = r.check==='values', minutes = 1+d.read+(full ? 2 : 1);
    const ok = full && d.matches===d.cells.length && d.age<=maxAge && minutes<=deadline && d.charge<=budget;
    return {...p,...d,full,minutes,ok};
  }
  function feedback(r,m) {
    if (!m.live) return 'The dome and its spare lost power together. Put a copy on a separate supply.';
    const notes = [];
    if (!m.full) {
      notes.push(m.size===m.cells.length ? 'The row count agrees. A corrected observation can keep its old row ID.' :
        `Only ${m.size} of ${m.cells.length} rows returned.`);
      notes.push('Check the values against the paper log.');
    } else {
      for (const c of m.cells) if (!c.match)
        notes.push(c.found===null ? `${c.key} is missing.` : `${c.key} still shows ${c.found}. The observer corrected it to ${c.needed} at minute 11.`);
      if (m.matches===m.cells.length) notes.push('All five IDs and counts match the paper log.');
    }
    if (m.age>maxAge) {
      const newer = r.copy<m.copies.at(-1).at;
      notes.push(`This copy is ${m.age} min old. ` + (newer ? 'Restore a later copy.' : 'Change the interval so a copy finishes closer to the outage.'));
    }
    if (m.minutes>deadline) notes.push(`Recovery took ${m.minutes-deadline} min too long. Try a faster reader.`);
    if (m.charge>budget) notes.push(`The plan needs ${m.charge-budget} more charge${m.charge-budget===1 ? '' : 's'} than available. ` +
      (m.writes===budget ? 'Making copies used the entire budget.' : 'Try a lower power reader or fewer copies.'));
    if (m.ok) notes.push('The observers can resume work within the time and power limits.');
    return notes.join(' ');
  }
  function verify(id,r) {
    const m = accepts(id) && simulate(r);
    if (!m) return null;
    const help = ['', ' Mira’s log hint.', ' Mira’s timing hint.', ' Mira’s worked example.'][r.help];
    const location = m.live ? 'Battery hut' : 'Dome spare';
    const detail = m.live ? `Minute ${r.copy} copy · ${drives[r.mode].name} · ${m.full ? 'ID and count check' : 'row count only'}. ${m.minutes} min and ${m.charge} charges. ` : '';
    return {ok:m.ok,summary:`${location}, every ${r.gap} min. ${m.writes} copies. `+detail+feedback(r,m)+help};
  }

  function task(id,n = 0,advanced = false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n<0) return null;
    n %= 10007;
    const q = (ask,number,unit,why,clue,diagnosis) => ({ask,number,unit,why,clue,diagnosis,numericTolerance:0});
    if (!advanced) {
      const gap = 6+n%4, count = 4+n%5, age = (4+n%5)%(gap-1)+1;
      const last = gap*count, end = last+age, rows = 13+n%11, speed = 3+n%3;
      const setup = 2+n%2, check = 2+n%3, reader = 3+n%4, read = Math.ceil(rows/speed);
      const scene = `A radio dish copies its complete log every ${gap} min, first at minute ${gap}. Power fails at minute ${end}. The newest copy holds ${rows} records. Restore takes ${setup} min to start, then ${speed} records per whole minute, then ${check} min to compare values. Each copy uses one charge. The reader uses ${reader} charges total.`;
      return {scene,questions:[
        q('How old is the newest copy at the outage?',age,'min',
          `The last copy finished at minute ${last}. Its age is ${end} − ${last} = ${age} min.`,
          'Find the last multiple of the interval before power failed.',
          {[gap]:'The outage falls between copies.',[last]:'That is a clock reading. Find the elapsed time.'}),
        q('How long does the entire recovery take?',setup+read+check,'min',
          `Reading ${rows} records takes ${read} whole minutes. Add startup and comparison for ${setup+read+check} min.`,
          'Count a full minute for any last partial batch and include both fixed steps.',
          {[read]:'That covers the reader only.',[read+setup]:'Include the comparison.'}),
        q('How many charges do all copies and the restore consume?',count+reader,'charges',
          `${count} scheduled copies plus ${reader} reader charges use ${count+reader} charges.`,
          'Count every completed copy, including those you did not restore.',
          {[reader]:'The copies also use power.',[reader+1]:'Count the earlier copies too.'})
      ]};
    }
    const length = 38+2*n%13, limit = 9+n%6, interval = Math.floor(limit/2);
    const setup = 2+n%2, check = 2+n%3, available = 6+n%4, deadline = setup+check+available;
    const rows = 17+2*n%19, speed = Math.ceil(rows/available);
    const reader = 3+n%5, copies = Math.floor(length/interval);
    const scene = `A sky survey runs through minute ${length}. It starts with a free copy at zero, then copies at a fixed whole-minute interval. Even if one scheduled copy fails, the latest complete copy must never be older than ${limit} min, including just before a copy finishes. Budget one charge for every scheduled attempt, including any at the final minute, plus ${reader} charges for the reader. Recovery of ${rows} records must finish within ${deadline} min including ${setup} min startup and ${check} min verification.`;
    return {scene,questions:[
      q('What is the longest safe interval between scheduled copies?',interval,'min',
        `One missed copy doubles a gap. Two intervals of ${interval} min fit inside ${limit} min. A longer pair would exceed it.`,
        'Draw three planned copy times and cross out the middle one.',
        {[limit]:'That leaves no room for a missed copy.',[interval+1]:'Double that interval to test a miss.'}),
      q('What is the smallest whole reader speed that meets the deadline?',speed,'records/min',
        `After startup and verification, ${available} min remain. Reading ${rows} records takes at least ${speed} records per minute.`,
        'Find the time available to read, then round the required rate up.',
        {[speed-1]:'Check how many records that rate can finish in the reading window.'}),
      q('Using that longest safe interval, how many charges must the survey reserve in total?',copies+reader,'charges',
        `${copies} scheduled attempts fit in ${length} min. With the reader that is ${copies+reader} charges. Minute zero is free.`,
        'Count the positive multiples of the interval through the last minute, then add the reader.',
        {[copies]:'The reader needs a reserve too.',[copies+reader+1]:'The initial copy is free and attempts stop at the last minute.'})
    ]};
  }

  const hints = [
    '',
    'Mira · Look at Echo. A later observation changes one value without adding a row. What would a row count miss?',
    'Mira · Mark the copy times through minute 12. Save power for the reader and time for checking values. Can a spare sharing dome power survive this drill?',
    'Mira · Another dish writes at minutes 7 and 14. At minute 16 the latest copy is 2 min old. Reading 7 rows at 2 per minute takes 4 min. One minute to start and 2 to check bring the total to 7 min.'
  ];
  const series = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  function observatory(r,p,failed,d,animate) {
    const lit = failed ? '#8193ba' : '#ffda81';
    const backup = !failed || p.live ? '#8affdd' : '#7184ae';
    const x = t => 28+38*t;
    return `<svg class="${animate ? 'rc-pulse' : ''}" viewBox="0 0 550 308" focusable="false" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
      ${series(48,i=>`<circle cx="${14+i*97%514}" cy="${7+i*61%125}" r="${.9+i%4*.45}" fill="#d2e7ff"/>`)}
      <path d="M334 1Q300 48 235 66M510 15L449 57" stroke="#bdf3ff" stroke-width="3"/>
      <path d="M229 64l6 -5 7 5 -7 7Z" fill="#fff8c1"/>
      <path d="M0 161L73 104L179 158L294 78L347 123L422 91L550 153V229H0Z" fill="#314770"/>
      <path d="M248 110L294 78L326 106L299 98L285 108L275 100Z" fill="#97add6"/>
      <path d="M0 202L92 154L198 210L342 165L425 173L550 134V245H0Z" fill="#142b49"/>
      <path d="M42 146A95 95 0 0 1 232 146Z" fill="#7092bf" stroke="#bedbf2" stroke-width="4"/>
      <path d="M77 143Q93 36 143 51Q180 60 198 145" fill="#9dbfe4" stroke="#bedbf2" stroke-width="3"/>
      <path d="M133 54L159 57L191 140H161Z" fill="#132842"/>
      <g transform="translate(155 105) rotate(-34)">
        <rect x="-12" y="-13" width="108" height="26" rx="5" fill="#f0c16c" stroke="#ffe8b3" stroke-width="3"/>
        <path d="M62 -13V13M7 -13V13" stroke="#934d36" stroke-width="7"/>
        <rect x="86" y="-18" width="18" height="36" rx="4" fill="#205480" stroke="#a9eaff" stroke-width="4"/>
        <circle r="13" fill="#5f769b" stroke="#d8ecff" stroke-width="3"/>
      </g>
      <rect x="49" y="143" width="177" height="70" rx="6" fill="#425476" stroke="#a7bddb" stroke-width="4"/>
      <path d="M35 145H240" stroke="#cef1ff" stroke-width="8"/>
      ${series(4,i=>`<rect x="${65+i*42}" y="162" width="20" height="26" rx="3" fill="${lit}"/>`)}
      <path d="M371 150H497V212H371Z" fill="#294460" stroke="#99c5d8" stroke-width="4"/>
      <path d="M358 151L397 115H473L511 151Z" fill="#337e8f" stroke="#b8f5ff" stroke-width="4"/>
      <path d="M419 117L395 150M449 117L469 150M383 132H490" stroke="#95dbde" stroke-width="3"/>
      <rect x="391" y="164" width="68" height="31" rx="4" stroke="${backup}" stroke-width="4"/>
      <path d="M466 175v9" stroke="${backup}" stroke-width="6"/>
      ${series(3,i=>`<rect x="${399+i*19}" y="170" width="14" height="19" rx="1" fill="${backup}"/>`)}
      <path d="M226 192H370" stroke="#496882" stroke-width="8"/>
      <path class="rc-link" d="M226 192H370" stroke="${r.site==='hut' ? backup : '#576583'}" stroke-dasharray="9 12" stroke-width="5"/>
      <g transform="translate(${p.live ? 435 : 137} 209)">
        ${series(p.writes,i=>`<rect x="${(i-(p.writes-1)/2)*24-10}" y="-3" width="20" height="15" rx="3" stroke="#102236" fill="${failed && !p.live ? '#56647f' : '#95ffdc'}"/>`)}
      </g>
      ${failed ? '<circle cx="53" cy="111" r="19" fill="#602444" stroke="#ffa884" stroke-width="3"/><path d="M46 104l14 14m0 -14l-14 14" stroke="#ffd6bb" stroke-width="5"/>' : ''}
      ${d ? `<rect x="252" y="130" width="93" height="58" rx="7" stroke="#afecff" stroke-width="4" fill="#11213a"/>
        ${series(d.size,i=>`<path d="M268 ${140+9*i}h${35+d.cells[i].found*3}" stroke="#9eefff" stroke-width="5"/>`)}` : ''}
      <path d="M0 235H550V308H0Z" fill="#081a31"/>
      <path d="M28 259H522" stroke="#6383a5" stroke-width="4"/>
      ${series(14,i=>`<path d="M${x(i)} 253v12" stroke="#809fbf" stroke-width="3"/>`)}
      ${p.copies.map(c=>`<circle cx="${x(c.at)}" cy="259" r="10" fill="${failed&&!p.live ? '#7f91ae' : '#8affdd'}" stroke="${r.copy===c.at ? '#fff1aa' : '#193958'}" stroke-width="${r.copy===c.at ? 5 : 2}"/>`).join('')}
      <path d="M515 251l14 16m0 -16l-14 16" stroke="#ffae87" stroke-width="5"/>
      <g fill="#e3efff" font-size="22" text-anchor="middle">
        ${[0,...p.copies.map(c=>c.at),13].map(t=>`<text x="${x(t)}" y="294">${t}</text>`).join('')}
      </g>
    </svg>`;
  }
  function rows(d,checked) {
    const cells = d ? d.cells : Object.entries(expected).map(([key,needed])=>({key,needed}));
    return `<table><caption>Paper log · meteor counts</caption><thead><tr><th scope="col">Field</th><th scope="col">Paper</th><th scope="col">Copy</th></tr></thead>
      <tbody>${cells.map(c=>`<tr ${checked ? 'data-match="'+c.match+'"' : ''}>
        <th scope="row">${c.key}</th><td>${c.needed}</td><td>${d ? c.found??'Missing' : '—'}${checked ? (c.match ? ' ✓' : ' ✕') : ''}</td>
      </tr>`).join('')}</tbody></table>`;
  }
  const btn = (name,label,main = false) =>
    `<button type="button" data-recovery="${name}" class="${main ? 'py-main' : ''}">${label}</button>`;

  function mount(el,id,{saved = [],onRun} = {}) {
    if (!accepts(id)) return () => {};
    const runs = saved.filter(simulate);
    let draft = {...(runs.at(-1)||{site:'hut',gap:5,copy:0,mode:'steady',check:'none'}),help:0};
    let stage = runs.length ? 'result' : 'plan', replay = false, level = 0;
    el.innerHTML = `<section class="rc-house" aria-label="Meteor log restore drill">
      <div class="rc-grid">
        <div class="py-scene rc-sky">
          <div class="rc-head"><strong>Windfall Ridge</strong><span class="rc-phase"></span></div>
          <div class="rc-image"></div>
          <div class="rc-times"></div>
          <div class="rc-result" role="status" aria-atomic="true"></div>
          <div class="rc-rows"></div>
        </div>
        <div class="py-panel py-controls rc-panel">
          <h2>Recover the meteor log</h2>
          <p>The dome goes dark at minute 13. Restore and check all five records in <b>8 min</b> using a copy at most <b>2 min old</b>. Spend at most <b>6 charges</b> across the whole drill.</p>
          <div class="rc-plan">
            <div class="rc-group" role="group" aria-label="Copy destination"><strong>Where to keep copies</strong>
              <div>${btn('dome','Dome spare · shared power')}${btn('hut','Hut · battery power')}</div>
            </div>
            <div class="rc-group" role="group" aria-label="Copy interval in minutes"><strong>Minutes between copies</strong>
              <div>${gaps.map(g=>btn('gap-'+g,g)).join('')}</div>
            </div>
            <p>Each full copy costs one charge. The observer corrects Echo at minute 11.</p>
            ${btn('outage','Simulate outage',true)}
          </div>
          <div class="rc-rebuild" hidden>
            <label>Choose a local copy<select data-recovery="copy"></select></label>
            <div class="rc-group" role="group" aria-label="Reader speed and power">
              <strong>Reader</strong>
              <div class="rc-modes">${Object.entries(drives).map(([k,d])=>btn(k,
                `${d.name}<span>${d.speed} ${d.speed===1?'row':'rows'}/min · ${d.charge} ${d.charge===1?'charge':'charges'}</span>`)).join('')}</div>
            </div>
            <p>Allow 1 min to start. Reading takes whole minutes. A full check takes 2 min.</p>
            ${btn('restore','Restore to the test bench',true)}
          </div>
          <div class="rc-check" hidden>
            <h3>Inspect the restored log</h3>
            <p class="rc-read"></p>
            <div class="rc-group"><div>${btn('count','Count rows · 1 min')}${btn('values','Compare IDs and values · 2 min')}</div></div>
          </div>
          <div class="rc-finish" hidden><h3></h3><p></p></div>
          ${btn('retry','Try another restore')}${btn('edit','Revise service plan')}
          <div class="rc-tools">
            ${btn('hint','Ask Mira')}
            <details><summary>Drill limits</summary>
              <p>Everything happens in memory with fictional counts and times. Copies finish instantly at each interval. The paper reference survives the outage. Only the hut has separate power.</p>
              <p>Copy age measures the gap before the outage. Recovery time counts from the outage through verification. The drill measures total demand even for plans over budget.</p>
            </details>
          </div>
          <div class="rc-hint" role="status"></div>
        </div>
        <div class="py-report py-controls rc-log" hidden>
          <div class="rc-tools"><label>Compare <select data-recovery="compare" aria-label="Drill to compare"></select></label>
            ${btn('replay','Replay')}</div>
          <div class="rc-past" aria-live="polite"></div>
        </div>
      </div>
    </section>`;
    const root = el.firstElementChild, $ = sel => root.querySelector(sel);
    const button = key => $('[data-recovery="'+key+'"]');
    const compare = button('compare'), copy = button('copy');
    const reference = () => runs[Number(compare.value)];
    function add(record,i) {
      const option = root.ownerDocument.createElement('option');
      option.value = String(i);
      option.textContent = 'Drill '+(i+1);
      compare.prepend(option);
    }
    function compareRun() {
      const ref = reference();
      $('.rc-log').hidden = !ref;
      if (!ref) return;
      $('.rc-past').textContent = replay ? 'Replay only. Your plan is unchanged.' : verify(id,ref).summary;
    }
    function showHint() {
      const shown = replay ? 0 : level;
      button('hint').textContent = ['Ask Mira','Next hint','Worked example','Hide help'][shown];
      $('.rc-hint').textContent = hints[shown];
    }
    function draw(animate = false) {
      const view = replay ? 'result' : stage;
      const r = replay ? reference() : view==='result' ? runs.at(-1) : draft;
      const p = plan(r.site,r.gap), failed = view!=='plan';
      const m = view==='result' ? simulate(r) : null;
      const d = view==='check' ? restore(r,p) : m?.live ? m : null;
      const state = m ? m.ok ? 'passed' : 'miss' : view;
      const prefix = replay ? 'Replay · ' : '';
      root.dataset.phase = state;
      root.dataset.replay = String(replay);
      $('.rc-phase').textContent = prefix + (m ? m.ok ? 'Verified' : 'Revise' : d ? 'Restored' : failed ? 'Dome offline' : 'Plan');
      $('.rc-image').innerHTML = observatory(r,p,failed,d,animate);
      $('.rc-times').textContent = (p.live ? 'Hut' : 'Dome') + ' copies at minutes ' +
        p.copies.map(c=>c.at).join(', ') + `. Outage at 13. Copy cost ${p.writes} charges.`;
      const reading = m ? (m.live ? `Copy age ${m.age} min. Recovery ${m.minutes} min. ${m.charge} charges. ` : '') + feedback(r,m) :
        view==='plan' ? 'Pick a storage site and a schedule. The dots mark complete copies.' :
        view==='rebuild' ? 'Dome power failed. The battery hut still holds its copies. Select one to restore.' :
        `${d.size} records returned from minute ${r.copy}. Compare each ID and meteor count with the paper log.`;
      $('.rc-result').textContent = prefix + reading;
      $('.rc-rows').innerHTML = rows(d,m?.full);
      for (const k of ['plan','rebuild','check','finish']) $('.rc-'+k).hidden = k==='finish' ? !m : k!==view;
      for (const site of ['dome','hut']) button(site).setAttribute('aria-pressed',String(site===r.site));
      for (const gap of gaps) button('gap-'+gap).setAttribute('aria-pressed',String(gap===r.gap));
      for (const mode of Object.keys(drives)) button(mode).setAttribute('aria-pressed',String(mode===r.mode));
      if (view==='rebuild') {
        copy.innerHTML = p.copies.slice().reverse().map(c=>
          `<option value="${c.at}">Minute ${c.at}</option>`).join('');
        copy.value = String(r.copy);
      }
      if (d) $('.rc-read').textContent = `Startup 1 min + reading ${d.read} min. Used ${d.charge} of ${budget} charges. Choose a check.`;
      if (m) {
        $('.rc-finish h3').textContent = !p.live ? 'Both copies offline' : !m.full ? 'Row count only' :
          `${m.matches} of ${m.cells.length} values match`;
        $('.rc-finish p').textContent = p.live ?
          `Restored minute ${r.copy} with ${drives[r.mode].name}. Startup 1 min + reading ${d.read} min + check ${m.full ? 2 : 1} min.` :
          'No reader can reach these copies while the dome is dark.';
      }
      button('retry').hidden = !p.live || !['check','result'].includes(view);
      button('edit').hidden = view==='plan';
      root.querySelectorAll('.rc-panel button').forEach(b=>b.setAttribute('aria-disabled',String(replay)));
      compare.disabled = replay;
      button('replay').textContent = replay ? 'Back to my plan' : 'Replay';
      showHint();
      compareRun();
    }
    function enter(next,key) {
      stage = next;
      draw(true);
      button(key).focus({preventScroll:true});
      $(stage==='check' ? '.rc-rows' : '.rc-panel').scrollIntoView({block:'nearest'});
    }
    function commit(record) {
      if (!simulate(record)) return;
      runs.push(record);
      draft = {...record,help:level};
      add(record,runs.length-1);
      compare.value = String(Math.max(0,runs.length-2));
      stage = 'result';
      draw(true);
      button(record.site==='hut' ? 'retry' : 'edit').focus({preventScroll:true});
      $('.rc-sky').scrollIntoView({block:'nearest'});
      onRun(record);
    }
    function click(e) {
      const item = e.target.closest('button[data-recovery]');
      if (!item || item.getAttribute('aria-disabled')==='true') return;
      const key = item.dataset.recovery;
      if (key==='replay' && reference()) {
        replay = !replay;
        draw(replay);
        $(replay ? '.rc-sky' : '.rc-panel').scrollIntoView({block:'nearest'});
        return;
      }
      if (replay) return;
      if (key==='hint') {
        level = (level+1)%4;
        draft.help = Math.max(level,draft.help);
        showHint();
        return;
      }
      if (key==='edit') {
        if (runs.length) compare.value = String(runs.length-1);
        draft.copy = 0;
        draft.check = 'none';
        enter('plan',draft.site);
        return;
      }
      if (key==='retry' && draft.site==='hut') {
        draft.check = 'none';
        enter('rebuild',draft.mode);
        return;
      }
      if (stage==='plan') {
        if (key==='outage') {
          const p = plan(draft.site,draft.gap);
          if (!p.live) return commit({...draft,mode:'none',copy:0,check:'none'});
          draft.copy = p.copies.at(-1).at;
          if (draft.mode==='none') draft.mode = 'steady';
          enter('rebuild',draft.mode);
          return;
        }
        if (['dome','hut'].includes(key)) draft.site = key;
        else if (gaps.some(g=>key==='gap-'+g)) draft.gap = Number(key.slice(4));
        else return;
        draw();
      } else if (stage==='rebuild') {
        if (key==='restore') {
          if (restore(draft,plan(draft.site,draft.gap))) enter('check','count');
        } else if (own(drives,key)) {
          draft.mode = key;
          draw();
        }
      } else if (stage==='check' && ['count','values'].includes(key)) commit({...draft,check:key});
    }
    function chooseCopy() {
      if (stage!=='rebuild' || replay) return;
      draft.copy = Number(copy.value);
      draw();
    }
    runs.forEach(add);
    if (runs.length) compare.value = String(Math.max(0,runs.length-2));
    draw();
    w.MiraViews?.draft?.(el,()=>stage==='result' ? null : {draft,stage},state=>{
      const r = state.draft, p = r && plan(r.site,r.gap);
      if (!p || ![0,1,2,3].includes(r.help) || !['plan','rebuild','check'].includes(state.stage)) return;
      if (state.stage!=='plan' && (typeof r.mode!=='string' || !restore(r,p))) return;
      draft = {site:r.site,gap:r.gap,copy:state.stage==='plan'?0:r.copy,help:r.help,
        mode:typeof r.mode==='string' && own(drives,r.mode) ? r.mode : 'steady',check:'none'};
      stage = state.stage;
      draw();
    });
    root.addEventListener('click',click);
    compare.addEventListener('change',compareRun);
    copy.addEventListener('change',chooseCopy);
    return () => {
      root.removeEventListener('click',click);
      compare.removeEventListener('change',compareRun);
      copy.removeEventListener('change',chooseCopy);
      root.remove();
    };
  }
  const api = Object.freeze({accepts,plan,simulate,verify,task,mount});
  w.RecoveryMission = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
