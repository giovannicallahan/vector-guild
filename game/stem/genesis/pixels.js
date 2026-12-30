/* A simulated harbor camera. The crop is packed in row-major order.
   Each sample is one unsigned byte. Only the proposed write is saved. */
(function (w) {
  'use strict';
  const accepts = id => id === 'U07-P04-C01-T01';
  const width = 3, received = [0,18,22, 30,72,48, 94,0,92, 16,64,24];
  const backup = {offset:7, value:216}, inks = [7,96,216,255];
  const start = {row:1,column:2,value:7,help:0};
  const bounded = (v,n) => Number.isInteger(v) && v >= 0 && v < n;
  const valid = r => r && typeof r === 'object' && !Array.isArray(r) &&
    Object.keys(r).length === 4 && Object.keys(start).every(k => Object.hasOwn(r,k)) &&
    bounded(r.row,received.length/width) && bounded(r.column,width) &&
    inks.includes(r.value) && bounded(r.help,4);

  // A retry always starts from the received bytes, including the lost sample.
  function repair(r) {
    if (!valid(r)) return null;
    const offset = r.row*width+r.column, pixels = received.slice();
    pixels[offset] = r.value;
    const errors = pixels.filter((v,i) => v !== (i===backup.offset ? backup.value : received[i])).length;
    return {offset,before:received[offset],pixels,errors,ok:errors===0};
  }
  function verify(id,r) {
    const p = accepts(id) && repair(r);
    if (!p) return null;
    const row = Math.floor(backup.offset/width), column = backup.offset%width;
    const lines = [
      `Row ${r.row}, column ${r.column}. Offset ${r.row} × ${width} + ${r.column} = ${p.offset}. Intensity ${p.before} → ${r.value}.`
    ];
    if (p.ok) lines.push('The harbor light is visible again. All 12 bytes match the backup. The address stayed fixed while its intensity changed.');
    else {
      if (p.offset!==backup.offset) {
        lines.push(r.row===column && r.column===row ? 'You swapped row and column.' :
          r.row===row ? 'Right row. Move '+(r.column<column ? 'right.' : 'left.') :
          r.column===column ? 'Right column. Move '+(r.row<row ? 'down.' : 'up.') :
          'Count rows down and columns right from the top left.');
        lines.push(`Offset ${backup.offset} still holds ${p.pixels[backup.offset]}. You changed a different pixel.`);
      }
      if (r.value!==backup.value) {
        lines.push(r.value===backup.offset ? `${r.value} is the backup offset. Use the intensity for the new value.` :
          `Your intensity is ${Math.abs(r.value-backup.value)} too ${r.value<backup.value ? 'low' : 'high'}.`);
      }
      lines.push('Try again on the original image.');
    }
    if (r.help) lines.push('Mira’s '+['','first hint.','second hint.','worked example.'][r.help]);
    return {ok:p.ok,summary:lines.join(' ')};
  }

  const q = (ask,number,unit,why,clue,diagnosis) => ({ask,number,unit,why,clue,diagnosis,natural:true,numericTolerance:0});
  function task(id,n=0,advanced=false) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n<0) return null;
    n %= 10000;
    const wide = 6+2*(n%2), row = advanced ? 4+n%4 : 2+n%5;
    const col = (n+(advanced ? 2 : 1))%4, offset = row*wide+col;
    const peak = 210+9*n%46, sample = 96+17*n%64;
    const readings = Array.from({length:wide},(_,i) => 12+(31*i+13*n)%79);
    readings[col] = advanced ? sample : peak;
    readings[col+1] = advanced ? peak : sample;
    const rule = 'Each grayscale pixel takes one byte. Pack rows left to right, top to bottom, with no gaps. Rows, columns and offsets start at zero.';
    if (!advanced) {
      return {scene:`A tide pool camera records ${wide} columns. In row ${row}, the intensities from left to right are ${readings.join(', ')}. ${rule}`,questions:[
        q('Which column holds the brightest reflection in that row?',col,'index',
          `The largest intensity is ${peak}. It sits in column ${col}.`,
          'Find the largest reading. Count how many entries precede it.',
          {[col+1]:'The leftmost column has index zero.',[peak]:'That number gives brightness. Where does it appear?'}),
        q('What is the byte offset of that reflection?',offset,'bytes',
          `Skip ${row} full rows and move ${col} places right. The offset is ${row} × ${wide} + ${col} = ${offset}.`,
          'Multiply the row index by the width. Then add the column index.',
          {[col]:'This counts only the part within the row.',[offset+1]:'That offset is one pixel too far right.',
            [peak]:'That is the intensity stored at the address.'}),
        q('What intensity is stored one pixel to its right?',sample,'intensity',
          `The next byte, at offset ${offset+1}, holds ${sample}.`,
          'Read the next entry in the list of intensities.',
          {[peak]:'That is the brightest pixel itself.',[offset+1]:'You found the new offset. Read the value there.'})
      ]};
    }
    const full = 12+2*(n%4), top = 1+n%5, left = 2+2*(n%3);
    const original = (top+row)*full+left+col;
    return {scene:`A surveyor copies a crop from a ${full}-column frame. The crop starts at row ${top}, column ${left} and is ${wide} columns wide. A probe stops at byte offset ${offset} in the crop. Its row reads ${readings.join(', ')} from left to right. ${rule}`,questions:[
      q('Which row inside the crop contains the probe?',row,'index',
        `${offset} = ${row} × ${wide} + ${col}. There are ${row} complete rows before the probe.`,
        'Count how many full rows of the smaller image fit before this byte.',
        {[col]:'The remainder locates the column.',[row+top]:'That is the row in the original frame.'}),
      q('What intensity does the probe read?',sample,'intensity',
        `The remainder is ${col}. Column ${col} holds intensity ${sample}.`,
        'Use the remainder after counting whole rows to index the list.',
        {[offset]:'That is the location of the byte.',[col]:'That is the column.',[peak]:'The probe is one pixel left of this highlight.'}),
      q('What byte offset holds that same pixel in the original frame?',original,'bytes',
        `Add the starting row and column of the crop. In the frame the address is (${top+row}, ${left+col}). Its offset is ${top+row} × ${full} + ${left+col} = ${original}.`,
        'Translate both coordinates to the full frame before multiplying by the full width.',
        {[offset]:'That offset belongs to the crop.',[row*full+col]:'You changed the width but kept both local coordinates.',
          [(top+row)*full+col]:'Include the columns to the left of the crop.'})
    ]};
  }

  const hints = [
    '',
    'Mira · An offset tells you where to write. An intensity tells you how bright the square should be.',
    'Mira · Start at zero in the top left. Every full row uses three bytes. Count across each row and compare the selected offset with the backup.',
    'Mira · In another image four columns wide, offset 11 holds intensity 184. Skip two rows of four, then move three places right. Write 184 at row 2, column 3.'
  ];
  const button = (key,label,attrs='') => `<button type="button" data-pixel="${key}" ${attrs}>${label}</button>`;
  const gray = v => `rgb(${v},${v},${v})`;
  // The same twelve samples form the tower window and the enlarged grid.
  function harbor(pixels) {
    return `<svg viewBox="0 0 192 46" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
      <path fill="#0b203c" d="M0 0h192v46H0z"/>
      <path fill="#193957" d="M0 19h192v14H0z"/>
      <path fill="#285573" d="M0 26h192v7H0z"/>
      <path fill="#a4d8ef" d="M17 9h1v1h-1zM42 16h2v1h-2zM69 7h1v1h-1zM120 12h1v1h-1zM172 17h1v1h-1z"/>
      <path fill="#ffdfa3" d="M150 6h4v1h-2v6h6v-2h1v4h-2v2h-7v-2h-2V8h2z"/>
      <path fill="#164457" d="M0 32h192v14H0z"/>
      <path fill="#6198a8" d="M11 37h14v1H11zM44 42h21v1H44zM28 33h8v1h-8zM130 38h13v1h-13zM170 42h7v1h-7z"/>
      <path fill="#f4c581" d="M150 33h7v1h-7zM147 36h9v1h-9zM152 39h8v1h-8zM148 43h5v1h-5z"/>
      <path fill="#08192e" d="M0 26h12v2h7v4h9v3H0zM72 40v-4h7v-4h25v3h8v2h6v3zM166 35v-3h9v-3h11v-4h6v10z"/>
      <path fill="#91afc2" d="M88 21h10v7h2v6H86v-6h2z"/>
      <path fill="#c65d55" d="M84 10V8h4V6h3V3h4v3h3v2h4v2zM88 24h10v4H88z"/>
      ${pixels.map((v,i) => `<rect x="${88.5+3*(i%width)}" y="${10+3*Math.floor(i/width)}" width="3" height="3" fill="${gray(v)}"/>`).join('')}
      <path stroke="#ffd083" fill="none" d="M85 13V8h5m6 0h5v5m0 6v5h-5m-6 0h-5v-5"/>
    </svg>`;
  }

  function mount(el,id,{saved=[],onRun}={}) {
    if (!accepts(id)) return () => {};
    const history = saved.filter(valid).map(r=>({...r}));
    let draft = history.at(-1) || start, done = !!history.length, replay = false, level = 0;
    el.innerHTML = `<section class="harbor-lab" aria-label="Harbor camera">
      <div class="px-layout">
        <div class="py-scene py-controls px-camera">
          <div class="px-view"></div>
          <h2>Recover the harbor light</h2>
          <p>One pixel went dark in transit. Tap a square or use the arrow keys, then restore the intensity from the backup.</p>
          <div class="px-backup"><strong>Backup</strong><span>Offset <b>${backup.offset}</b></span><span>Intensity <b>${backup.value}</b></span></div>
          <div class="px-axes">Rows ↓ · Columns →</div>
          <div class="px-grid" role="group" aria-label="Pixel intensities. Choose with arrow keys or tap a square.">
            <span></span><span>0</span><span>1</span><span>2</span>
            ${received.map((v,i) => (i%width ? '' : '<span>'+i/width+'</span>')+
              button('cell-'+Math.floor(i/width)+'-'+i%width,v)).join('')}
          </div>
          <div class="px-caption"></div>
        </div>
        <div class="py-panel py-controls px-write">
          <h2>Write one byte</h2>
          <div class="px-result" role="status" aria-atomic="true"></div>
          <p>Start at zero in the top left. Each pixel takes one byte. Count across three columns, then continue on the next row with no gaps.</p>
          <div class="px-inspect">
            <div class="px-info" role="status" aria-atomic="true"></div>
            <div class="px-strip" aria-hidden="true"></div>
          </div>
          <strong>New intensity</strong>
          <div class="px-inks" role="group" aria-label="New pixel intensity">
            ${inks.map(v => button('value-'+v,`<i style="background:${gray(v)}"></i>${v}`)).join('')}
          </div>
          <div class="px-scale">0 is black · 255 is white</div>
          ${button('run','Test repair','class="py-main"')}
          <div class="px-tools">${button('hint','Ask Mira')}
            <details><summary>How the camera stores pixels</summary>
              <p>The grid shows a small grayscale crop. Each pixel stores one integer from 0 to 255 in a single byte. The strip lays the same pixels out in row-major order.</p>
              <p>Multiply the row index by the number of columns, then add the column index. This gives the byte offset for this packed image. Color channels or gaps between rows can change the calculation.</p>
            </details>
          </div>
          <div class="px-help" role="status"></div>
        </div>
        <div class="py-report py-controls px-log" hidden>
          <div class="px-tools"><label>Compare <select data-pixel="compare"></select></label>
            ${button('replay','Replay')}</div>
          <div class="px-past" aria-live="polite"></div>
        </div>
      </div>
    </section>`;
    const root = el.firstElementChild, $ = sel => root.querySelector(sel);
    const control = key => $('[data-pixel="'+key+'"]');
    const cell = (row,col) => control('cell-'+row+'-'+col);
    const select = control('compare'), reference = () => history[Number(select.value)];
    function addOption(r,i) {
      const option = el.ownerDocument.createElement('option');
      option.value = String(i);
      option.textContent = 'Run '+(i+1)+(repair(r).ok ? ' · restored' : ' · retry');
      select.prepend(option);
    }
    function compare() {
      const past = reference();
      $('.px-log').hidden = !past;
      if (!past) return;
      const change = done ? ' Pixels differing from backup · '+repair(past).errors+' → '+repair(history.at(-1)).errors+'.' : '';
      $('.px-past').textContent = replay ? 'Replay only. Your settings are safe.' :
        done && past===history.at(-1) ? '' : verify(id,past).summary+change;
    }
    function draw() {
      const r = replay ? reference() : done ? history.at(-1) : draft;
      const p = repair(r), tested = replay || done, pixels = tested ? p.pixels : received;
      root.dataset.phase = tested ? p.ok ? 'restored' : 'retry' : 'ready';
      root.dataset.replay = String(replay);
      $('.px-view').innerHTML = harbor(pixels);
      $('.px-caption').textContent = replay ? 'Replay · After writing' : tested ? 'After writing' : 'Original image';
      pixels.forEach((v,i) => {
        const row = Math.floor(i/width), col = i%width, b = cell(row,col);
        b.textContent = v;
        b.style.backgroundColor = gray(v);
        b.style.color = v>117 ? '#000' : '#fff';
        b.tabIndex = i===p.offset ? 0 : -1;
        b.setAttribute('aria-pressed',String(i===p.offset));
        b.setAttribute('aria-disabled',String(replay));
        b.setAttribute('aria-label',`Row ${row}, column ${col}, intensity ${v}`);
      });
      $('.px-info').innerHTML = `Row ${r.row} · Column ${r.column}<b>Offset ${r.row} × ${width} + ${r.column} = ${p.offset}</b>Intensity ${p.before} → ${r.value}`;
      $('.px-strip').innerHTML = pixels.map((v,i) => `<i class="${i===p.offset?'px-mark':''}" style="background:${gray(v)}"></i>`).join('');
      for (const v of inks) control('value-'+v).setAttribute('aria-pressed',String(v===r.value));
      for (const key of ['hint','run',...inks.map(v=>'value-'+v)]) control(key).setAttribute('aria-disabled',String(replay));
      select.disabled = replay;
      control('replay').textContent = replay ? 'Back to my repair' : 'Replay';
      control('hint').textContent = ['Ask Mira','Next hint','Worked example','Hide help'][replay ? 0 : level];
      $('.px-help').textContent = hints[replay ? 0 : level];
      $('.px-result').textContent = tested ? (replay ? 'Replay · ' : '')+verify(id,r).summary : '';
      compare();
    }
    function edit(next) {
      if (!valid(next) || replay) return;
      if (done) select.value = String(history.length-1);
      done = false;
      draft = next;
      draw();
    }
    function keydown(e) {
      if (replay || !e.target.closest('.px-grid button')) return;
      const move = {ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
      if (!move) return;
      e.preventDefault();
      const row = draft.row+move[0], column = draft.column+move[1];
      if (!bounded(row,received.length/width) || !bounded(column,width)) return;
      edit({...draft,row,column});
      cell(row,column).focus();
    }
    function click(e) {
      const b = e.target.closest('button[data-pixel]');
      if (!b || b.getAttribute('aria-disabled')==='true') return;
      const key = b.dataset.pixel;
      if (key==='replay' && reference()) {
        replay = !replay;
        draw();
        $('.px-grid').scrollIntoView({block:'nearest'});
      } else if (replay) return;
      else if (key==='hint') {
        level = (level+1)%hints.length;
        draft = {...draft,help:Math.max(draft.help,level)};
        draw();
      } else if (key==='run') {
        if (onRun?.({...draft})===false) return;
        history.push(draft);
        addOption(draft,history.length-1);
        select.value = String(Math.max(0,history.length-2));
        done = true;
        draw();
        $('.px-result').scrollIntoView({block:'nearest'});
      } else {
        const [kind,a,b] = key.split('-');
        if (kind==='cell') edit({...draft,row:Number(a),column:Number(b)});
        if (kind==='value') edit({...draft,value:Number(a)});
      }
    }
    history.forEach(addOption);
    if (history.length) select.value = String(Math.max(0,history.length-2));
    draw();
    root.addEventListener('click',click);
    root.addEventListener('keydown',keydown);
    select.addEventListener('change',compare);
    return () => {
      root.removeEventListener('click',click);
      root.removeEventListener('keydown',keydown);
      select.removeEventListener('change',compare);
      root.remove();
    };
  }

  const api = Object.freeze({accepts,repair,verify,task,mount});
  w.PixelMission = api;
  if (typeof module!=='undefined' && module.exports) module.exports = api;
})(typeof window==='undefined' ? globalThis : window);
