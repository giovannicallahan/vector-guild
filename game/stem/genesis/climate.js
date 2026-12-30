// The weather desk replays small, closed sets of Python expressions.
// A journal entry contains only the choices. Never evaluate restored source.
(function (w) {
  'use strict';

  const route = 'U06-P01-C02-';
  const stations = ['T01', 'T02', 'T03', 'CAP'];
  const accepts = id => typeof id === 'string' && stations.some(k => id === route + k);
  const esc = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const list = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const bool = x => x ? 'True' : 'False';
  const state = x => x ? 'on' : 'off';
  const sign = x => x > 0 ? '+= 1' : '-= 1';
  const compare = (x, op, y) => {
    switch (op) {
      case '<': return x < y;
      case '<=': return x <= y;
      case '>': return x > y;
      case '>=': return x >= y;
      case '!=': return x !== y;
    }
  };

  // The right operand is a call. A skipped probe has no return value.
  function relay(p) {
    const left = compare(p.wind, p.op, p.limit);
    const read = p.join === 'and' ? left : !left;
    const right = read ? p.power === Number(p.battery === 'charged') : null;
    const lamp = (read ? right : left) === (p.lamp === 'normal');
    const safe = p.wind < p.limit, needed = safe && !!p.power;
    const error = read !== safe
      ? (safe ? 'Power went unchecked below the limit.' : 'The relay queried power even though wind closed the roof.') +
        ' The first test was ' + bool(left) + '. With ' + p.join + ', that ' + (read ? 'requires the second test.' : 'settles the result.')
      : lamp !== needed ? 'The lamp should be ' + state(needed) + '. ' +
        (read ? 'The battery is ' + (p.power ? 'charged' : 'empty') + '. Check which result lights the lamp.' : 'Wind alone rules out opening the roof.') : '';
    return {
      lamp, read,
      input: 'Wind ' + p.wind + ' m/s · limit ' + p.limit + ' · battery ' + (p.power ? 'charged' : 'empty'),
      result: 'Lamp ' + state(lamp) + ' · ' + Number(read) + ' power ' + (read ? 'query' : 'queries'),
      trace: p.wind + ' ' + p.op + ' ' + p.limit + ' → ' + bool(left) + ' · ' + p.battery + '() ' +
        (read ? '→ ' + bool(right) : 'skipped'), error
    };
  }

  function vent(p) {
    const edge = p.edge === 'threshold' ? p.threshold : 23;
    const first = compare(p.position, p.op, edge);
    const final = 4 + (first ? p.rise : p.fall);
    const target = 4 + (p.position < p.threshold ? -1 : 1);
    const test = p.position + ' ' + p.op + ' ' + edge;
    const reason = edge !== p.threshold ? 'The program still compares against ' + edge + ' as the threshold changes.'
      : p.position === edge ? 'At equality, ' + test + ' is ' + bool(first) + '.'
      : 'The ' + (first ? 'if' : 'else') + ' branch moved the blades the wrong way.';
    return {
      final, target, input: 'Air ' + p.position + ' °C · threshold ' + p.threshold + ' °C',
      result: 'Vent 4 → ' + final + ' · target ' + target,
      trace: test + ' → ' + bool(first) + ' · ' + (first ? 'if' : 'else') + ' moved the vent',
      error: final === target ? '' : reason + ' The vent needed to ' + (target > 4 ? 'open' : 'close') + ' one notch.'
    };
  }

  function camera(p) {
    const first = {start:p.start, late:p.start + p.gap, fixed:1, zero:0}[p.first];
    const stop = {end:p.end, after:p.end + 1, wide:p.end + p.gap, fixed:8, guarded:p.end + p.gap}[p.stop];
    const step = {gap:p.gap, single:1, double:2}[p.step];
    const frames = [], wanted = [];
    let t = first;
    for (; t < stop; t += step) {
      if (p.stop !== 'guarded' || t <= p.end) frames.push(t);
    }
    for (let t = p.start; t <= p.end; t += p.gap) wanted.push(t);
    const i = list(0, Math.max(frames.length, wanted.length)).find(j => frames[j] !== wanted[j]);
    let error = '';
    if (i !== undefined) {
      const late = wanted[i] !== undefined && (frames[i] === undefined || frames[i] > wanted[i]);
      error = late ? 'Missing the frame at minute ' + wanted[i] + '. ' : 'Extra frame at minute ' + frames[i] + '. ';
      error += first !== p.start ? 'The first exposure belongs at minute ' + p.start + '.'
        : step !== p.gap ? 'Each jump is ' + step + ' min. The cloud sensor asks for ' + p.gap + ' min.'
        : late ? 'The stop value ' + stop + ' is excluded.' : 'The camera kept shooting after minute ' + p.end + '.';
    }
    return {
      frames, wanted, stop, first, step,
      input: 'Minutes ' + p.start + '–' + p.end + ' · gap ' + p.gap + ' min',
      result: 'Frames (min) · ' + (frames.join(', ') || 'none'),
      trace: 'range(' + [first, stop, step].join(', ') + ') · ' + t + ' is the first excluded tick' +
        (p.stop === 'guarded' ? ' · shutter closes after ' + p.end : ''), error
    };
  }

  function clock(p) {
    let x = p.start, stuck = '';
    const ticks = [x], wanted = [x];
    for (let t = x; t < p.goal; t += p.stride) wanted.push(Math.min(t + p.stride, p.goal));
    while (compare(x, p.guard, p.goal)) {
      // All moves are nonnegative before the goal. A repeated state cannot
      // escape. A growing integer above the target cannot become equal.
      const next = {stride:x + p.stride, trim:x + Math.min(p.stride, p.goal - x),
        cap:Math.min(x + p.stride, p.goal), single:x + 1, hold:x}[p.advance];
      ticks.push(next);
      if (x === next) {
        stuck = 'The guard stays true at ' + x + '. Repeating the same tick cannot end the loop.';
        break;
      }
      x = next;
      if (x > p.goal && p.guard === '!=') {
        stuck = 'The clock jumped over ' + p.goal + '. Every later tick is larger, so != stays true.';
        break;
      }
    }
    const counter = ticks.map(t => ({tick:t, left:p.goal - t, stride:p.stride})[p.proof]);
    const decreasing = counter.at(-1) === 0 && counter.every((n,i) => n >= 0 && (!i || n < counter[i-1]));
    const i = ticks.findIndex((t,j) => t !== wanted[j]);
    const error = stuck || (x > p.goal ?
      (ticks.at(-2) === p.goal ? 'At equality the guard allowed one extra jump.' :
        'From ' + ticks.at(-2) + ' a full jump crossed ' + p.goal + '.') + ' The loop ended ' +
        (x - p.goal) + (x - p.goal === 1 ? ' tick late.' : ' ticks late.')
      : x < p.goal ? 'The guard failed before the target.'
      : i >= 0 ? 'The first changed jump reached ' + ticks[i] + ' instead of ' + wanted[i] + '. Use full strides until the last jump.'
      : !decreasing ? 'The clock landed exactly, but the proof meter must decrease on every jump and finish at zero.' : '');
    return {
      ticks, counter, stuck, final:x,
      input: 'Start ' + p.start + ' · target ' + p.goal + ' · stride ' + p.stride,
      result: (stuck ? 'No stop' : 'Clock') + ' · ' + ticks.join(' → '),
      trace: 'Proof meter · ' + counter.join(' → '), error
    };
  }

  const desks = {
    T01: {
      title:'Roof relay', run:'Test relay', model:relay,
      goal:'Sprig needs a green lamp only when wind is below the limit and the battery is charged. Save power by skipping the battery check whenever wind blocks the roof.',
      payoff:'Sprig can trust the roof lamp. The relay saves a power query on every blocked opening.',
      inputs:{wind:['Wind (m/s)',0,8,3],limit:['Limit (m/s)',2,6,3],power:['Battery',0,1,1]},
      slots:{op:['Wind test','<','<=','>=','>'],join:['Join','or','and'],
        battery:['Power test','charged','empty'],lamp:['Lamp wiring','normal','invert']},
      code:(p,slot) => 'signal = ((wind ' + slot('op') + ' limit)\n    ' + slot('join') + ' ' + slot('battery',p.battery+'()') + ')\nlamp = ' +
        slot('lamp', p.lamp === 'normal' ? 'signal' : 'not signal'),
      probes:[[4,4,1],[2,5,0],[7,3,0],[1,2,1],[6,6,0],[8,5,1]],
      hints:['Watch how many times the battery is queried, even if the lamp looks right.',
        'At the wind limit, could a full battery ever make the roof safe? Which join already knows the answer?',
        'A locked gate tests False and ready(). False settles the result, so ready() never runs. With or, Python would have to ask.']
    },
    T02: {
      title:'Vent motor', run:'Move vent', model:vent,
      goal:'Sprig’s nursery is overheating. Start each test at notch 4. Open one notch (+1) at or above the crop’s temperature limit. Close one (−1) below it.',
      payoff:'The vent now opens at the first hot reading. You tested motor response. Cooling also depends on the outside air.',
      inputs:{position:['Air (°C)',21,27,23],threshold:['Limit (°C)',22,26,23]},
      slots:{op:['Branch test','<=','<','>=','>'],edge:['Compare with','threshold','fixed'],
        rise:['If action',-1,1],fall:['Else action',1,-1]},
      code:(p,slot) => 'pos = 4\nif temp ' + slot('op') + ' ' + slot('edge',p.edge === 'fixed' ? '23' : 'threshold') + ':\n    pos ' +
        slot('rise',sign(p.rise)) + '\nelse:\n    pos ' + slot('fall',sign(p.fall)),
      probes:[[25,25],[24,25],[24,22],[22,22],[21,23],[26,23]],
      hints:['Compare the starting notch, the selected branch and the final notch.',
        'Which temperature makes < and <= disagree if you hold the threshold fixed?',
        'A gate checks 9 < 9. It takes else because the values match. Changing to 9 <= 9 selects the first block.']
    },
    T03: {
      title:'Cloud camera', run:'Shoot time-lapse', model:camera,
      goal:'Photograph the cloud front from the start minute, then every gap minutes through the end. Keep the last frame if it lands exactly on the end. The forecast changes between tests.',
      payoff:'Sprig has a complete cloud sequence. Each storm front gets its last scheduled frame.',
      inputs:{start:['Start (min)',0,3,1],end:['End (min)',6,9,7],gap:['Gap (min)',1,3,2]},
      slots:{first:['First minute','start','late','zero','fixed'],stop:['Range stop','end','after','wide','fixed','guarded'],
        step:['Frame spacing','gap','single','double']},
      code:(p,slot) => 'for t in range(\n    ' + slot('first',{start:'start',late:'start + gap',zero:'0',fixed:'1'}[p.first]) + ', ' +
        slot('stop',{end:'end',after:'end + 1',wide:'end + gap',fixed:'8',guarded:'gap + end'}[p.stop]) + ', ' +
        slot('step',{gap:'gap',single:'1',double:'2'}[p.step]) + '\n):\n    ' +
        (p.stop === 'guarded' ? 'if end >= t:\n        ' : '') + 'shoot(t)',
      probes:[[0,6,3],[2,9,3],[3,7,1],[2,8,2],[1,6,2]],
      hints:['Look at the first missing or extra timestamp. Was it the first frame, a jump, or the last frame?',
        'A positive range visits only minutes below its stop. Compare a gap that lands on the end with one that crosses it.',
        'A beacon flashes at 5, 9 and 13. range(5, 14, 4) includes 13. The next tick, 17, is outside the window.']
    },
    CAP: {
      title:'Storm clock', run:'Start clock', model:clock,
      goal:'Land on the target tick before the shutters lock. Use full strides and shorten only the last jump if needed. Prove the loop ends with a meter that falls every jump and reaches zero.',
      payoff:'Sprig locks the shutters on time. The remaining whole ticks fall on every jump to zero, where the guard is false. The loop must finish.',
      inputs:{start:['Start',0,4,3],goal:['Target',4,9,8],stride:['Stride',1,3,2]},
      slots:{guard:['While test','<','<=','!='],advance:['Clock update','stride','trim','cap','single','hold'],
        proof:['Proof meter','tick','left','stride']},
      code:(p,slot) => 'x = start\nwhile x ' + slot('guard') + ' goal:\n    ' +
        slot('advance',{stride:'x += stride',trim:'x += min(stride, goal - x)',cap:'x = min(x + stride, goal)',single:'x += 1',hold:'x += 0'}[p.advance]),
      probes:[[2,8,3],[4,4,1],[1,6,3],[0,5,1],[3,8,2]],
      hints:['Compare the last successful guard test with the actual landing. Does stopping guarantee a hit?',
        'Watch what happens with less than one stride left. min(a, b) returns the smaller value.',
        'From 6 to 15 in jumps of 4, the remaining distances are 9, 5, 1, 0 if the last jump is shortened. A falling nonnegative integer cannot decrease forever.']
    }
  };

  const proofName = p => ({tick:'x',left:'goal - x',stride:'stride'})[p.proof];
  function valid(desk, p) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) return false;
    const {inputs,slots} = desk;
    const fields = [...Object.keys(inputs), ...Object.keys(slots), 'help'];
    return Object.keys(p).length === fields.length && fields.every(k => Object.hasOwn(p,k))
      && [0,1,2,3].includes(p.help)
      && Object.entries(inputs).every(([key,[,a,b]]) => Number.isInteger(p[key]) && p[key] >= a && p[key] <= b)
      && Object.entries(slots).every(([key,options]) => options.slice(1).includes(p[key]));
  }

  function inspect(desk,p) {
    const keys = Object.keys(desk.inputs);
    const cases = [p, ...desk.probes.filter(tuple => tuple.some((n,i) => n !== p[keys[i]]))
      .map(tuple => ({...p, ...Object.fromEntries(keys.map((key,i) => [key,tuple[i]]))}))];
    const rows = cases.map(desk.model);
    const failed = rows.find(row => row.error);
    const first = rows[0];
    const summary = first.input + ' · ' + first.result + '. ' +
      (failed ? (failed !== first ? 'Weather change · ' + failed.input + ' · ' + failed.result + '. ' : '') + failed.error
        : rows.length + ' tests passed. ' + desk.payoff);
    return {ok:!failed, summary, rows, first};
  }

  function verify(id,p) {
    if (!accepts(id)) return null;
    const desk = desks[id.slice(route.length)];
    if (!valid(desk,p)) return null;
    const {ok,summary} = inspect(desk,p);
    return {ok,summary};
  }

  // A fresh prediction uses a different setting and never reads a past run.
  const q = (ask,number,unit,clue,why) => ({ask,number,unit,clue,why});
  function task(id,n,advanced) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n < 0) return null;
    const k = id.slice(route.length), i = n % 97, a = 5 + i % 13;
    if (k === 'T01') {
      const limit = a + 5, join = advanced ? 'or' : 'and';
      const rows = [[limit,1],[limit - 2,i % 2],[limit + 1,0],[limit - 1,1]];
      if (i % 3) rows.push([limit + (i % 3 === 1 ? -3 : 3),i % 2]);
      const runs = rows.map(([v,power]) => {
        const below = v < limit;
        return { read:advanced ? !below : below, lit:advanced ? below || power : below && power };
      });
      const read = runs.filter(r => r.read).length, lit = runs.filter(r => r.lit).length;
      return {
        scene:'A ' + (advanced ? 'backup' : 'main') + ' parcel sorter runs (mass < ' + limit + ') ' + join +
          ' express(). Each pair gives mass and an express flag (1 means True). The parcels arrive in order ' +
          rows.map(pair => '(' + pair.join(', ') + ')').join(', ') + '.',
        questions:[
          q('How often does express() run?',read,'calls','For each parcel, ask if mass alone settles the result.',
            'With ' + join + ', only masses ' + (advanced ? 'at or above ' : 'below ') + limit + ' require the call. That gives ' + read + ' calls.'),
          q('How many parcels give True?',lit,'parcels','Count successful tests, including ones settled by mass alone.',
            'The results in order are ' + runs.map(r => bool(r.lit)).join(', ') + '.')
        ]
      };
    }
    if (k === 'T02') {
      const up = 1 + i % 3, down = 2 + i % 2, extra = advanced ? 2 + i % 4 : 0;
      return {
        scene:'A lift starts on floor ' + a + '. If floor < ' + a + ', it climbs ' + up + '. Otherwise it drops ' + down + '.' +
          (advanced ? ' After either branch, the lift climbs another ' + extra + '.' : '') +
          ' A second program changes only < to <=. Both runs begin on the same floor.',
        questions:[
          q('Where does the first program finish?',a - down + extra,'floor','Which block handles equality with < ?',
            'The first test is false. The lift drops ' + down + (extra ? ' before climbing ' + extra : '') + '.'),
          q('Where does the second program finish?',a + up + extra,'floor','An inclusive comparison changes the branch at one starting value.',
            'At equality, <= selects the climb of ' + up + (extra ? ' before the shared climb of ' + extra : '') + '.')
        ]
      };
    }
    if (k === 'T03') {
      const gap = advanced ? 4 + i % 2 : 2 + i % 2, count = 3 + i % 5;
      const stop = a + count * gap - (advanced ? 1 + i % 3 : 0);
      const last = a + (count - 1) * gap;
      return {
        scene:'A ferry leaves at each minute generated by range(' + [a,stop,gap].join(', ') + '). The pier closes at minute ' + stop + '.',
        questions:[
          q('When is the last departure?',last,'minute','Advance from the first minute in equal jumps. Check the stop before accepting a departure.',
            'The last reachable minute below ' + stop + ' is ' + last + '. The next would be ' + (last + gap) + '.'),
          q('How many ferries leave?',count,'departures','Count the initial departure as well as each completed gap.',
            'There are ' + (count - 1) + ' gaps and ' + count + ' departures.')
        ]
      };
    }
    const stride = advanced ? 2 + i % 3 : 1, count = 3 + i % 5, goal = a + count * stride;
    return {
      scene:'A winch starts at x = ' + a + '. While x <= ' + goal + ', it adds ' + stride +
        ' to x. A repair changes <= to <. Both versions check before every move.' +
        (advanced ? ' The repaired winch also makes a separate trip starting at ' + (a + 1) + '.' : ''),
      questions:[
        q('Where does the original winch stop?',goal + stride,'tick','Check the original guard again on the target.',
          'Equality allows another move of ' + stride + ' from ' + goal + '.'),
        q('How many moves does the repair make from ' + a + '?',count,'moves','Count moves, leaving out the final failed comparison.',
          'The gap of ' + (goal - a) + ' shrinks by ' + stride + ' each move. At zero, the guard fails.'),
        ...(advanced ? [q('Where does the separate trip stop?',goal + 1,'tick','List reachable ticks from the shifted start.',
          'The winch still makes ' + count + ' moves. This time the last move crosses the target by one.')] : [])
      ]
    };
  }

  // The art and its adjacent text use the same measured row. No timer changes
  // the model, so a pause, a reduced-motion setting and a replay agree.
  function instrument(k,p,row) {
    const aqua = '#87ffe6', gold = '#ffd48a', dim = '#527693';
    const line = (x1,y1,x2,y2,stroke,width = 3) =>
      '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + stroke + '" stroke-width="' + width + '"/>';
    const dot = (cx,cy,r,fill,stroke = 'none') =>
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>';
    let art = '';
    if (k === 'T01') {
      const light = row?.lamp ? aqua : dim, wire = row?.read ? gold : dim;
      art = line(53,59,128,59,wire,4) +
        '<rect x="18" y="39" width="47" height="39" rx="7" fill="#0a1b30" stroke="' + wire + '" stroke-width="3"/>' +
        '<path d="M47 44 30 62h11l-4 11 17-18H43Z" fill="' + wire + '"/>' +
        (row?.read ? dot(84,59,5,gold) : '<path d="M73 52l14 14m0-14L73 66" stroke="#e6f1ff" stroke-width="3"/>') +
        dot(127,56,31,'#102a40',light) + dot(127,56,23,light) + dot(119,47,6,'#fff9') +
        line(101,92,153,92,'#94b7db',6);
      if (row?.lamp) art += [0,45,90,135,180].map(deg =>
        '<g transform="rotate(' + deg + ' 127 56)">' + line(127,17,127,10,gold) + '</g>').join('');
    } else if (k === 'T02') {
      const pos = row?.final ?? 4;
      art = '<rect x="12" y="13" width="115" height="90" rx="7" fill="#03101f" stroke="#89accd" stroke-width="3"/>' +
        list(0,3).map(j => '<rect x="18" y="' + (20 + j * 20) + '" width="103" height="' + (17 - pos * 1.65) +
          '" rx="2" fill="#729fb8"/>' + line(18,20 + j * 20,121,20 + j * 20,aqua,2)).join('') +
        list(0,8).map(j => line(142,98-j*10,157,98-j*10,j === p.threshold-20 ? gold : dim,j === p.threshold-20 ? 5 : 2)).join('') +
        dot(169,98 - (p.position-20)*10,6,p.position>=p.threshold?'#ffac6c':aqua);
    } else if (k === 'T03') {
      art = '<path d="M27 62h10v-9h39v9h12v29H27Z" fill="#6688a6" stroke="#c4efff" stroke-width="2"/>' +
        dot(58,75,19,'#08192c',aqua) + dot(58,75,10,'#29749c') + dot(54,71,4,'white') +
        '<path d="M107 54a13 13 0 0 1 2-26 21 21 0 0 1 41 3 12 12 0 1 1 0 23Z" fill="#d9f3ff"/>' +
        line(91,69,165,69,dim,2) + (row?.frames || []).map(t => dot(95 + t*6,69,2.5,gold)).join('');
    } else {
      art = dot(91,58,49,'#0a1b30',dim);
      const xy = (t,r) => [91 + r * Math.sin(t * Math.PI / 6),58 - r * Math.cos(t * Math.PI / 6)];
      art += list(0,11).map(t => dot(...xy(t,39),t === p.goal ? 6 : 3,t === p.goal ? gold : dim)).join('');
      art += (row?.ticks || []).map(t => dot(...xy(t,28),3,aqua)).join('') +
        line(91,58,...xy(row?.final ?? p.start,32),aqua,4) + dot(91,58,5,'white');
    }
    return '<svg viewBox="0 0 184 116" aria-hidden="true" stroke-linecap="round">' + art + '</svg>';
  }

  function strip(k,p,row) {
    let ticks, target, active, label;
    if (k === 'T03') {
      ticks = list(0,Math.max(p.end, row?.frames.at(-1) || 0));
      active = row?.frames || [];
      target = p.end;
      label = 'Minutes';
    } else if (k === 'CAP') {
      ticks = list(p.start, Math.max(p.goal, row?.final || 0));
      active = row?.ticks || [p.start];
      target = p.goal;
      label = 'Ticks';
    } else return '';
    return '<div class="climate-strip" aria-hidden="true">' + ticks.map(t =>
      '<span class="' + (active.includes(t) ? 'lit ' : '') + (t === target ? 'edge' : '') + '">' + t + '</span>').join('') +
      '</div><small>' + label + ' · ' + (k === 'T03' ? 'gold marks the end' : 'gold marks the target') + '</small>';
  }

  const hosts = new WeakMap();
  function mount(el,id,{saved = [],onRun} = {}) {
    if (!accepts(id)) throw new RangeError('Unknown weather desk');
    hosts.get(el)?.();
    const k = id.slice(route.length), desk = desks[k];
    const last = (Array.isArray(saved) ? saved : []).filter(p => valid(desk,p)).slice(-2);
    const initial = {help:0};
    for (const [name,data] of Object.entries(desk.inputs)) initial[name] = data[3];
    for (const [name,choices] of Object.entries(desk.slots)) initial[name] = choices[1];
    const p = {...(last.at(-1) || initial)};
    const root = el.ownerDocument.createElement('div');
    root.className = 'py54 climate';
    root.dataset.station = k;
    const $ = selector => root.querySelector(selector);
    const controls = Object.entries(desk.inputs).map(([key,[name]]) =>
      '<div><span>' + name + '</span><div class="climate-pair">' +
      ['minus','plus'].map((move,j) =>
        '<button type="button" data-climate="' + key + '-' + move + '" aria-label="' +
        (j ? 'Increase ' : 'Decrease ') + name + '">' + (j ? '+' : '−') + '</button>').join('<output data-value="' + key + '"></output>') +
      '</div></div>').join('');
    root.innerHTML = '<div class="py-grid"><div class="py-visual"><div class="py-scene">' +
      '<div class="climate-window" aria-hidden="true"><div class="climate-sprig"></div><div class="climate-instrument"></div></div>' +
      '<div class="climate-reading"></div></div><div class="py-log"></div></div>' +
      '<section class="py-panel"><div class="py-guide"><div><span class="py-star" aria-hidden="true">✦</span> Mira · ' + desk.title +
      '</div><p class="py-caption">' + desk.goal + '</p></div><div class="py-controls">' +
      '<div class="climate-dials" role="group" aria-label="Test conditions">' + controls + '</div>' +
      '<div class="climate-program"><small>Tap a blue block to change your program.</small>' +
      '<div class="climate-code" role="group" aria-label="Python program"></div></div>' +
      '<button type="button" data-climate="run" class="py-main">' + desk.run + '</button>' +
      '<div class="climate-feedback" role="status" aria-live="polite" aria-atomic="true"></div>' +
      '<button type="button" data-climate="hint">Ask Mira for a clue</button><div class="climate-hint" role="status"></div>' +
      '</div></section></div>';
    el.replaceChildren(root);

    function codeSlot(key,label = p[key]) {
      const name = desk.slots[key][0];
      const spoken = {'<':'less than', '<=':'less than or equal to', '>':'greater than', '>=':'greater than or equal to',
        '!=':'not equal to', '+= 1':'add one', '-= 1':'subtract one'}[label] || label;
      return '<button type="button" data-climate="' + key + '" aria-label="' + name + ', ' + esc(spoken) +
        '. Change block">' + esc(label) + '</button>';
    }
    function showProgram() {
      $('.climate-code').innerHTML = desk.code(p,codeSlot) + (k === 'CAP' ?
        '<div class="climate-proof">Proof meter ' + codeSlot('proof',proofName(p)) + '</div>' : '');
    }
    function showHint() {
      const hint = $('[data-climate="hint"]');
      hint.textContent = ['Ask Mira for a clue','Compare one change','See a different example','Hints shown'][p.help];
      hint.setAttribute('aria-disabled', String(p.help === 3));
      $('.climate-hint').innerHTML = desk.hints.slice(0,p.help).map(text => '<p>' + esc(text) + '</p>').join('');
    }
    function showHistory() {
      if (!last.length) return;
      const row = r => '<li><small>' + esc(r.input) + '</small><b>' + esc(r.result) + '</b>' + esc(r.trace) +
        (r.error ? '<div>' + esc(r.error) + '</div>' : '') + '</li>';
      const before = last.length > 1 ? '<details class="py-report" open><summary>Compare your programs</summary>' +
        last.map((r,i) => '<div class="climate-past"><strong>' + (i ? 'Latest' : 'Previous') + '</strong><pre>' +
          esc(desk.code(r,(key,label = r[key]) => label) + (k === 'CAP' ? '\nMeter · ' + proofName(r) : '')) +
          '</pre>' + esc(desk.model(r).input) + '<br>' + esc(desk.model(r).result) + '<br>' + esc(desk.model(r).trace) + '</div>').join('') + '</details>' : '';
      const {rows} = inspect(desk,last.at(-1));
      $('.py-log').innerHTML = before + '<details class="py-report"><summary>Latest weather tests · ' +
        rows.filter(r => !r.error).length + ' of ' + rows.length + ' passed</summary><ol>' + rows.map(row).join('') + '</ol></details>';
    }
    function update(ran) {
      const report = ran ? inspect(desk,p) : null, row = report?.first;
      for (const [key,[label,min,max]] of Object.entries(desk.inputs)) {
        const output = $('[data-value="' + key + '"]');
        output.textContent = key === 'power' ? (p.power ? 'Full' : 'Flat') : p[key];
        output.setAttribute('aria-label',label);
        $('[data-climate="' + key + '-minus"]').setAttribute('aria-disabled',String(p[key] === min));
        $('[data-climate="' + key + '-plus"]').setAttribute('aria-disabled',String(p[key] === max));
      }
      $('.climate-instrument').innerHTML = instrument(k,p,row);
      $('.climate-reading').innerHTML = '<strong>' + esc(row?.result || desk.title) + '</strong>' +
        '<div>' + esc(row?.trace || desk.model(p).input) + '</div>' + strip(k,p,row);
      $('.climate-feedback').textContent = report?.summary || '';
      root.dataset.state = !ran ? 'ready' : report.ok ? 'success' : 'adjust';
    }
    function handle(e) {
      const button = e.target.closest('[data-climate]');
      if (!button || !root.contains(button) || button.getAttribute('aria-disabled') === 'true') return;
      const key = button.dataset.climate;
      if (key === 'run') {
        const record = {...p};
        last.push(record);
        if (last.length > 2) last.shift();
        update(true);
        showHistory();
        onRun({...record});
        return;
      }
      if (key === 'hint') {
        p.help++;
        showHint();
        return;
      }
      if (Object.hasOwn(desk.slots,key)) {
        const choices = desk.slots[key].slice(1);
        p[key] = choices[(choices.indexOf(p[key]) + 1) % choices.length];
        showProgram();
        $('[data-climate="' + key + '"]').focus({preventScroll:true});
      } else {
        const [name,direction] = key.split('-');
        if (!Object.hasOwn(desk.inputs,name)) return;
        p[name] += direction === 'plus' ? 1 : -1;
      }
      update(false);
    }
    showProgram();
    showHint();
    showHistory();
    update(!!last.length);
    root.addEventListener('click',handle);
    function cleanup() {
      root.removeEventListener('click',handle);
      if (hosts.get(el) === cleanup) hosts.delete(el);
      root.remove();
    }
    hosts.set(el,cleanup);
    return cleanup;
  }

  const api = Object.freeze({accepts,mount,verify,task});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  w.SprigClimate = api;
})(typeof window === 'undefined' ? globalThis : window);
