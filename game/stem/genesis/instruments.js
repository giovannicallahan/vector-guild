// Sensors and the hill observatory. Imported records contain control settings,
// never executable code, a verdict or an output. A run replays every probe.
(function (w) {
  'use strict';
  const prefix = 'U06-P01-';
  const owns = (o,k) => Object.hasOwn(o,k);
  const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const value = n => n === null ? 'None' : String(n);
  const sum = xs => xs.reduce((s,x) => s + x,0);
  const series = xs => '[' + xs.map(value).join(', ') + ']';
  const pairs = rows => rows.map(([key,x]) => key + ' ' + value(x)).join(' · ');
  const avg = (s,n) => !n ? 'no mean' : s + ' / ' + n +
    (s % n === 0 ? ' = ' + (s/n) : ' ≈ ' + (s/n).toFixed(2));
  // All output tiles and textual reports come from the same measurement.
  const observation = (input,reading,detail,error,tiles) => ({input,reading,detail,error,tiles});

  const logs = [[4,2,6],[7,0,8,3],[6,6],[9,3,0,7,4]];
  function latest(p) {
    const before = logs[p.feed], after = [...before,p.sample];
    const saved = p.save === 'late' ? after.at(-1) : p.save === 'early' ? before.at(-1) : after.at(-2);
    const pos = {fixed:2,tail:after.length-1,length:after.length-1,first:0}[p.index];
    const read = after[pos];
    return observation(series(before) + ' + ' + p.sample,
      'Saved ' + saved + ' · position ' + pos + ' reads ' + read,
      'Old tail ' + before.at(-1) + ' at ' + (before.length-1) + ' · new tail ' + p.sample + ' at ' + before.length,
      saved !== before.at(-1) ? 'The old tail was ' + before.at(-1) + '. The snapshot picked up the appended sample.'
        : read !== p.sample ? 'Position ' + pos + ' stayed on ' + read + ' after the log grew. The new reading is at ' + before.length + '.' : '',
      [['Snapshot',saved],['Read index',pos],['Dashboard',read]]);
  }

  const names = ['A','B','C'];
  function mapOf(p) {
    const i = names.indexOf(p.missing);
    return {[names[(i+2)%3]]:0,[names[(i+1)%3]]:p.reading};
  }
  function missing(p) {
    const d = mapOf(p), input = pairs(Object.entries(d)), before = Object.keys(d).length;
    const requests = [], shown = [];
    for (const key of names) {
      if (p.lookup === 'set' && !owns(d,key)) d[key] = 0;
      const x = d[key] ?? 0;
      shown.push([key,x]);
      if (p.test === 'falsy' ? !x : p.test === 'present' ? owns(d,key) :
          p.test === 'absent' ? !owns(d,key) : d[key] == null) requests.push(key);
    }
    const size = Object.keys(d).length;
    return observation('Stored ' + input,
      'Request ' + (requests.join(', ') || 'none') + ' · keys ' + before + ' → ' + size,
      'Display ' + pairs(shown) + '. Stored after lookup · ' + Object.keys(d).sort().join(', '),
      size !== before ? 'setdefault wrote a new key for ' + p.missing + '. The display must leave the map unchanged.'
        : requests.join('') !== p.missing ? 'Only ' + p.missing + ' is absent. A stored zero and a fallback zero look alike on the display.' : '',
      shown.map(([k,x]) => [k + ' · ' + x,requests.includes(k) ? 'Request' : 'Quiet']));
  }

  function tally(p) {
    const rows = p.rows || [p.a,p.b,p.c];
    const feed = p.feed === 'unique' ? Array.from(new Set(rows)) : p.feed === 'back' ? [...rows].reverse() : rows;
    let total = 0, count = 0;
    const steps = feed.map(x => {
      total += x;
      count += p.count === 'truth' ? Number(!!x) : 1;
      return total + ' / ' + count;
    });
    if (p.count === 'length') count = feed.length;
    return observation(series(rows),'Mean · ' + avg(total,count),
      'Running sum / samples · ' + steps.join(' → '),
      !count ? 'ZeroDivisionError: division by zero. The tally skipped every measured zero.'
        : feed.length !== rows.length ? 'The feed merged agreeing trays. ' + rows.length + ' trays sent separate reports.'
        : count !== rows.length ? 'A zero left the sum at ' + total + ' but earned no tally. The divisor should be ' + rows.length + '.' : '',
      [['Sum',total],['Tally',count],['Mean',count ? avg(total,count) : 'Undefined']]);
  }

  function packets(p) {
    return p.rows || [['A',p.flip?8:4],['B',p.b],['C',p.c],['D',p.d],['A',p.flip?4:8]];
  }
  function ledger(p) {
    const rows = packets(p), desired = Object.fromEntries(rows), stored = {};
    const keep = x => p.keep === 'truth' ? !!x : p.keep === 'nonzero' ? x !== 0 :
      p.keep === 'measured' ? x !== null : Number.isInteger(x);
    const feed = p.write === 'back' ? [...rows].reverse() : rows;
    for (const [key,x] of feed) {
      if (p.when === 'before' && !keep(x)) continue;
      if (p.write === 'latest' || !owns(stored,key)) stored[key] = x;
    }
    const keys = Object.keys(desired);
    const used = Object.entries(stored).filter(([,x]) => keep(x)).sort(([a],[b]) => a.localeCompare(b));
    const expected = Object.entries(desired).filter(([,x]) => x !== null);
    const mismatch = keys.find(k => (stored[k] ?? null) !== desired[k]);
    const invalid = used.some(([,x]) => x === null);
    const mean = invalid ? 'TypeError' : avg(sum(used.map(([,x]) => x)),used.length);
    const error = invalid ? "TypeError: unsupported operand type(s) for +: 'int' and 'NoneType'. None passes the nonzero check, but cannot enter a sum."
      : mismatch ? (desired[mismatch] === null ?
      'The final ' + mismatch + ' packet withdrew a reading. Filtering early kept a stale ' + stored[mismatch] + '.' :
      mismatch + ' should now hold ' + desired[mismatch] + '. Check which packet survived the update.')
      : used.length !== expected.length ? 'A measured zero disappeared. It counts toward the divisor just like any other measurement.' : '';
    return observation(pairs(rows), 'Mean · ' + mean,
      'Included · ' + (pairs(used) || 'none') + '. Missing · ' + (keys.filter(k => desired[k] === null).join(', ') || 'none'), error,
      keys.map(k => [k,used.some(([key]) => key === k) ? stored[k] : '—']));
  }

  function leads(p) {
    const [a,b] = p.order === 'signal' ? [p.signal,p.dark] : [p.dark,p.signal];
    const raw = p.op === 'minus' ? a-b : a+b;
    const out = p.sign === 'signed' ? raw : p.sign === 'negate' ? -raw : Math.abs(raw);
    const target = p.signal - p.dark;
    return observation('Signal ' + p.signal + ' · dark ' + p.dark, 'Detector ' + out + ' · target ' + target,
      'a received ' + a + ' · b received ' + b + ' · inside the brackets ' + raw,
      out === target ? '' : p.op === 'plus' ? 'The circuit combined both counts. The reference is a background to remove.'
        : p.sign === 'abs' && target < 0 ? 'abs erased the negative sign. A darker signal than reference is a valid result.'
        : 'The sign is reversed. Trace the first plug into a and the second into b.',
      [['Port a',a],['Port b',b],['Counts',out]]);
  }

  function shutter(p) {
    const v = p.raw - p.dark;
    const lines = p.log ? [v] : [];
    if (p.exit === 'print') lines.push(v);
    const out = p.exit === 'none' || p.exit === 'print' ? null : p.exit === 'fixed' ? 6 :
      p.exit === 'body' ? p.raw - p.dark : v;
    const printed = lines.length ? lines.join(', ') : 'quiet';
    return observation('Signal ' + p.raw + ' · dark ' + p.dark,
      'Console ' + printed + ' · caller ' + value(out) + ' · ' + (out === null ? 'shutter idle' : out + ' ticks'),
      'Exposure needed · ' + v + ' ticks · ' + lines.length + ' log entries',
      out === null ? (p.exit === 'print' ? 'print returns None. Returning its result leaves the shutter without a duration.'
        : 'The function ended without a return. The caller received None and the shutter stayed closed.')
        : out !== v ? 'A fixed duration missed the changed light reading.'
        : lines.length ? 'The exposure worked. The extra console entry still wakes the recorder.' : '',
      [['Console',printed],['Caller',value(out)],['Shutter',out === null ? 'Idle' : out + ' ticks']]);
  }

  function repeat(p) {
    const reference = p.raw, a = reference - p.bias;
    const raw = p.dest === 'raw' ? a : reference;
    const arg = p.source === 'a' ? a : p.source === 'ref' ? reference : raw;
    const b = arg - p.bias;
    return observation('Original ' + reference + ' · trim ' + p.bias,
      'Outer raw ' + raw + ' · A ' + a + ' · B ' + b,
      'Arguments · ' + reference + ' then ' + arg + '. The local x changed only inside each call.',
      raw !== reference ? 'The first caller wrote ' + a + ' back into raw. The reference register must keep ' + reference + '.'
        : a !== b ? 'The second call used the first result. The same trim was applied twice.' : '',
      [['Reference',raw],['Exposure A',a],['Exposure B',b]]);
  }

  function cameras(p) {
    const outputs = ['A','B'].map(k => {
      const raw = p['raw'+k], own = p['dark'+k], gain = p['gain'+k];
      const dark = p.right === 'shared' ? p.darkA : own, factor = p.factor === 'gain' ? gain : 2;
      const out = p.formula === 'loose' ? raw - dark * factor : p.formula === 'raw' ? raw * factor - dark :
        p.formula === 'group' ? (raw-dark)*factor : raw*factor - dark*factor;
      return {k,raw,dark,own,gain,factor,out,target:(raw-own)*gain};
    });
    const miss = outputs.find(r => r.out !== r.target);
    const error = !miss ? '' : 'Camera ' + miss.k + ' needed ' + miss.target + '. ' +
      (miss.dark !== miss.own ? 'The call supplied the other camera’s reference.'
        : miss.factor !== miss.gain ? 'The routine still scales by two even when the gain changes.'
        : p.formula === 'raw' ? 'Only the raw signal was scaled. The background also needs the gain.'
        : 'Multiplication happened before subtraction. The raw signal escaped the gain.');
    return observation(outputs.map(r => r.k + ' (' + [r.raw,r.own,r.gain].join(', ') + ')').join(' · '),
      outputs.map(r => r.k + ' → ' + r.out).join(' · '),
      'Used dark × gain · ' + outputs.map(r => r.k + ' ' + r.dark + ' × ' + r.factor).join(' · '), error,
      outputs.map(r => ['Camera ' + r.k,r.out + ' counts']));
  }

  // Values in the first position make up a faulty, editable demonstration.
  // A field's short label describes the active connection, not its verdict.
  const desks = {
    'C03-T01': {
      title:'The tail of the tape', run:'Append sample', model:latest,
      goal:'Sprig needs both the previous and newest readings. Save the old tail and keep the dashboard on the last position as the tape grows.',
      payoff:'The dashboard keeps its history, even when the newest signal is zero.',
      inputs:{feed:[0,1,2,3],sample:[0,8,6,2]},
      controls:{save:['Snapshot',{late:'After append',early:'Before append',previous:'One back after'}],
        index:['Live index',{fixed:'2',first:'0',tail:'−1',length:'Length − 1'}]},
      code:p => {
        const save = 'old = log[' + (p.save === 'previous' ? '-2' : '-1') + ']', add = 'log.append(sample)';
        return (p.save === 'early' ? [save,add] : [add,save]).join('\n') +
          '\nlive = log[' + {fixed:2,tail:-1,length:'len(log) - 1',first:0}[p.index] + ']';
      },
      probes:[{feed:1,sample:8},{feed:2,sample:2},{feed:0,sample:0},{feed:3,sample:6}],
      hints:['Which position did the dashboard read? Count positions from zero.',
        'Change the tape length. Compare a fixed index with an index counted from the right.',
        'On [3, 9], the last reading is 9. Appending 5 puts 9 at index −2 and 5 at −1.']
    },
    'C03-T02': {
      title:'The silent bay', run:'Poll sensors', model:missing,
      goal:'Two bays display zero. One really reported it. Ask only the absent sensor to retransmit and leave the stored map unchanged.',
      payoff:'Sprig can request a missing report without disturbing a working sensor.',
      inputs:{missing:['B','C','A'],reading:[7,1,9,4]},
      controls:{lookup:['Display',{set:'setdefault',get:'get',guard:'Read if present'}],
        test:['Request when',{falsy:'Display is zero',present:'Key present',absent:'Key absent',none:'No value'}]},
      code:p => 'for k in "ABC":\n    x = ' + {set:'d.setdefault(k, 0)',get:'d.get(k, 0)',guard:'d[k] if k in d else 0'}[p.lookup] +
        '\n    display(x)\n    if ' + {falsy:'not x',absent:'k not in d',none:'d.get(k) is None',present:'k in d'}[p.test] + ':\n        request(k)',
      probes:[{missing:'C',reading:9},{missing:'A',reading:1},{missing:'B',reading:4}],
      hints:['Check the number of stored keys before and after the display reads them.',
        'Move the disconnected cable. Does a zero on the screen prove that the key was written?',
        'If d = {"P": 0}, then d.get("Q", 0) shows 0 too. Only P belongs to the map, which still has one key.']
    },
    'C03-T03': {
      title:'A vote for every tray', run:'Weigh trays', model:tally,
      goal:'Find the mean reading for the nursery. Every tray gets one vote, including a zero and two trays that agree.',
      payoff:'The nursery report now includes every tray. Empty ones can no longer inflate the mean.',
      inputs:{a:[6,0,3,9],b:[0,3,6,9],c:[6,9,0,3]},
      controls:{feed:['Tray feed',{unique:'Distinct values',all:'In order',back:'Reverse order'}],
        count:['Tally',{truth:'Nonzero only',each:'Each pass',length:'Feed length'}]},
      code:p => 'items = ' + {unique:'list(dict.fromkeys(rows))',all:'rows',back:'rows[::-1]'}[p.feed] +
        '\ntotal = n = 0\nfor x in items:\n    total += x\n' +
        {truth:'    n += int(bool(x))',each:'    n += 1',length:'n = len(items)'}[p.count] + '\nmean = total / n',
      probes:[{rows:[4,4,9,0]},{rows:[0,0]},{rows:[8,1,9]},{rows:[6,0,6]}],
      hints:['Read the tally after each tray. Are any trays missing?',
        'Use equal values on two different trays. Then try making all three values zero.',
        'A group of 5, 0, 5 totals 10. The middle tray adds nothing to the sum and one to the count, giving 10 / 3.']
    },
    'C03-CAP': {
      title:'Corrections from the ridge', run:'Rebuild ledger', model:ledger,
      goal:'Send one mean to Sprig. The last packet for each ID replaces all earlier ones. None withdraws a reading. Zero is real. Try swapping the A packets.',
      payoff:'The ridge report follows the latest packet for each sensor. A withdrawal can retire a stale reading.',
      inputs:{flip:[false,true],b:[null,3,0],c:[0,null,9],d:[6,12,3]},
      controls:{write:['Repeated ID',{first:'Keep first',latest:'Replace',back:'Reverse, keep first'}],
        keep:['Accept',{truth:'Truthy values',nonzero:'Except zero',measured:'Except None',integer:'Integers'}],
        when:['Filter',{before:'Before update',after:'After update'}]},
      code:p => {
        const check = {truth:'x',nonzero:'x != 0',measured:'x is not None',integer:'isinstance(x, int)'}[p.keep];
        const update = p.write === 'latest' ? 'd[k] = x' : 'd.setdefault(k, x)';
        return 'd = {}\nfor k, x in ' + (p.write === 'back' ? 'reversed(feed)' : 'feed') + ':\n    ' +
          (p.when === 'before' ? 'if ' + check + ':\n        ' : '') + update +
          '\nkept = [x for x in d.values()' + (p.when === 'after' ? ' if ' + check : '') + ']\nmean = sum(kept) / len(kept)';
      },
      probes:[{rows:[['A',8],['C',0],['D',6],['A',4]]},
        {rows:[['A',2],['C',6],['B',0],['A',null]]},{rows:[['B',null],['D',0],['B',5],['C',5]]}],
      hints:['Read each ID separately from left to right. What happened to the first A?',
        'A later None can withdraw a reading. Can a filter applied before storing that packet notice the withdrawal?',
        'For P 3, Q 0, P None, R 9, only Q and R have measurements at the end. Their mean is 9 / 2.']
    },
    'C04-T01': {
      title:'Crossed leads', run:'Read detector', model:leads,
      goal:'Bring the detector online. Subtract the dark reference from the signal. Keep the sign, even when the reference is stronger.',
      payoff:'Sprig can distinguish a dim signal below the reference from one above it.',
      inputs:{signal:[9,4,13,2],dark:[2,12,9,1]},
      controls:{order:['First plug',{dark:'Dark',signal:'Signal'}],op:['Combine',{plus:'a + b',minus:'a − b'}],
        sign:['Output',{abs:'Magnitude',negate:'Negate',signed:'Keep sign'}]},
      code:p => 'def read(a, b):\n    return ' + {abs:'abs',signed:'',negate:'-'}[p.sign] +
        '(a ' + (p.op === 'minus' ? '-' : '+') + ' b)\ncount = read(' + (p.order === 'dark' ? 'dark, signal' : 'signal, dark') + ')',
      probes:[{signal:9,dark:12},{signal:4,dark:1},{signal:2,dark:2}],
      hints:['Check the values arriving at ports a and b.',
        'Make the reference larger than the signal. Is the detector showing direction or only distance?',
        'For f(a, b) returning a − b, f(3, 8) gives −5. Swapping the arguments gives 5.']
    },
    'C04-T02': {
      title:'The quiet shutter', run:'Expose plate', model:shutter,
      goal:'The shutter uses the returned number of ticks. Send signal minus dark to the caller without waking the console recorder.',
      payoff:'The shutter receives its duration and the recorder stays asleep.',
      inputs:{raw:[9,6,7,12],dark:[3,6,1]},
      controls:{log:['Console',{'true':'Print v','false':'Silent'}],
        exit:['Exit',{none:'End of function',print:'Return print(v)',value:'Return v',body:'Return difference',fixed:'Return 6'}]},
      code:p => 'def expose(raw, dark):\n    v = raw - dark' + (p.log ? '\n    print(v)' : '') +
        (p.exit === 'none' ? '' : '\n    return ' + {value:'v',body:'raw - dark',fixed:'6',print:'print(v)'}[p.exit]) + '\nticks = expose(raw, dark)',
      probes:[{raw:7,dark:3},{raw:6,dark:6},{raw:12,dark:1}],
      hints:['Compare the console and the caller separately. Which one controls the shutter?',
        'Change the signal. A printed value may change while the caller still holds None.',
        'A function that prints 8 then returns 5 puts 8 in the console. The caller gets 5. Falling off the end gives None.']
    },
    'C04-T03': {
      title:'Twin exposures', run:'Trim both plates', model:repeat,
      goal:'Make two independent corrections to one original count. Save both results and leave the outer raw register unchanged.',
      payoff:'The plates now share a clean reference. Neither one accumulates the other’s correction.',
      inputs:{raw:[10,12,8,14],bias:[2,5,1,3]},
      controls:{dest:['First destination',{raw:'Overwrite raw',a:'Plate A only'}],
        source:['Second argument',{a:'Plate A',raw:'Raw count',ref:'Saved reference'}]},
      code:p => 'def trim(x):\n    x -= bias\n    return x\nref = raw\n' +
        (p.dest === 'raw' ? 'raw = trim(raw)\na = raw' : 'a = trim(raw)') + '\nb = trim(' + p.source + ')',
      probes:[{raw:12,bias:5},{raw:8,bias:3},{raw:14,bias:1}],
      hints:['Follow the value fed into the second call. Has it been corrected already?',
        'A local x changes only within trim. Inspect the destination on the left of each outer assignment.',
        'With 15 and trim 4, one call returns 11. Trimming that return gives 7. Calling again on 15 gives 11.']
    },
    'C04-CAP': {
      title:'Two cameras, one sky', run:'Calibrate pair', model:cameras,
      goal:'Use one routine on both cameras. Remove each camera’s own dark count before scaling the difference by its gain. Try doubling just camera A’s gain.',
      payoff:'Both cameras can use the same calibration routine, even when only one gain changes.',
      inputs:{rawA:[10,4,12],darkA:[2,5,8],gainA:[2,4,1],rawB:[10,7,12],darkB:[5,-2,8],gainB:[2,3,1]},
      controls:{formula:['Arithmetic',{loose:'Scale dark only',raw:'Scale raw only',group:'Scale difference',expand:'Scale both terms'}],
        factor:['Multiplier',{fixed:'Constant 2',gain:'Gain input'}],right:['B reference',{shared:'From A',local:'From B'}]},
      code:p => {
        const factor = p.factor === 'fixed' ? '2' : 'gain';
        return 'def fix(raw, dark, gain):\n    return ' +
          (p.formula === 'raw' ? 'raw * ' + factor + ' - dark' :
            {loose:'raw - dark * ',group:'(raw - dark) * ',expand:'raw * ' + factor + ' - dark * '}[p.formula] + factor) +
          '\na = fix(rawA, darkA, gainA)\nb = fix(rawB, dark' + (p.right === 'shared' ? 'A' : 'B') + ', gainB)';
      },
      probes:[{rawA:10,darkA:2,gainA:4,rawB:10,darkB:5,gainB:2},
        {rawA:4,darkA:8,gainA:1,rawB:12,darkB:-2,gainB:3},{rawA:12,darkA:5,gainA:2,rawB:7,darkB:8,gainB:1}],
      hints:['Compare the two calls before stepping into the routine. Which inputs differ?',
        'Change only the gain on A. Does the result for B move too? Does A scale the entire difference?',
        'With signal 8, dark 3 and gain 4, scaling the difference gives 20. Scaling only the background gives 8 − 12 = −4.']
    }
  };

  const accepts = id => typeof id === 'string' && id.startsWith(prefix) && owns(desks,id.slice(prefix.length));
  const keys = (desk,k) => owns(desk.inputs,k) ? desk.inputs[k] :
    Object.keys(desk.controls[k][1]).map(v => k === 'log' ? v === 'true' : v);
  function setup(desk) {
    const p = {help:0};
    for (const k of [...Object.keys(desk.inputs),...Object.keys(desk.controls)]) p[k] = keys(desk,k)[0];
    return p;
  }
  function valid(desk,p) {
    if (!p || typeof p !== 'object' || Array.isArray(p) || !owns(p,'help') || ![0,1,2,3].includes(p.help)) return false;
    const fields = [...Object.keys(desk.inputs),...Object.keys(desk.controls)];
    return Object.keys(p).length === fields.length + 1 && fields.every(k => owns(p,k) && keys(desk,k).includes(p[k]));
  }
  function inspect(desk,p) {
    const selected = desk.model(p);
    const rows = [selected,...desk.probes.map(extra => desk.model({...p,...extra})).filter(r => r.input !== selected.input)];
    const failure = rows.find(r => r.error);
    const describe = r => r.input + ' · ' + r.reading + '. ';
    const summary = describe(selected) + (failure ? (failure !== selected ? 'Changed inputs · ' + describe(failure) : '') +
      failure.error : rows.length + ' tests passed. ' + desk.payoff);
    return {ok:!failure,summary,rows};
  }
  function verify(id,p) {
    if (!accepts(id)) return null;
    const desk = desks[id.slice(prefix.length)];
    if (!valid(desk,p)) return null;
    const {ok,summary} = inspect(desk,p);
    return {ok,summary};
  }

  const q = (ask,number,unit,clue,why) => ({ask,number,unit,clue,why});
  const caseOf = (scene,...questions) => ({scene,questions});
  function task(id,n,advanced) {
    if (!accepts(id) || !Number.isSafeInteger(n) || n < 0) return null;
    const i = n % 97, x = 7 + (7*i) % 17, b = 2 + i % 4, r = !!advanced;
    switch (id.slice(prefix.length)) {
      case 'C03-T01': {
        const before = [x+4,x-2,x], incoming = r ? x+3 : 0, index = r ? -2 : -1;
        return caseOf('Train car counts start as cars = ' + series(before) + '. Another train arrives and the station runs cars.append(' + incoming + ').',
          q('What was cars[' + index + '] before the arrival?',before.at(index),'cars','Count from the right, with −1 on the final item.',
            'The original position from zero was ' + (before.length + index) + '.'),
          q('What does that same index read now?',[...before,incoming].at(index),'cars','Locate the new end before counting backward.',
            'The end moved by one place. The old trains kept their original positions from the left.'));
      }
      case 'C03-T02': {
        const count = r ? 3 : 2;
        return caseOf('A ticket map starts as d = {"M": 0, "R": ' + x + '}. Set d["R"] = ' + (x+b) + '.' +
          (r ? ' Add d["P"] = 0.' : '') + ' A screen reads d.get("M", 0) and d.get("T", 0).',
          q('How many keys are stored after the reads?',count,'keys','Count new keys separately from changes to existing keys.',
            'Updating R reuses a key. Reading T with get leaves it absent.'),
          q('How many tickets are stored at R?',x+b,'tickets','Trace only writes that target R.',
            'The last assignment replaced ' + x + ' with ' + (x+b) + '. The display made no writes.'));
      }
      case 'C03-T03': {
        const k = 2 + i % 19, v = (r ? 4 : 3)*k, rows = r ? [v,0,v,v] : [v,0,v];
        return caseOf('Independent ferry trips carried ' + series(rows) + ' bikes. One counter includes every trip. A second ignores empty trips.',
          q('What mean does the first counter report?',(r ? 3 : 2)*k,'bikes per trip','Count every position, even an empty trip.',
            'Divide the total ' + sum(rows) + ' by all ' + rows.length + ' trips.'),
          q('What mean does the second counter report?',v,'bikes per trip','Check which trips remain in the divisor.',
            'The remaining trips all carried ' + v + ' bikes each.'));
      }
      case 'C03-CAP': {
        const rows = [['P',x],['Q',null],['R',0],['S',b],['P',x+3]];
        if (r) rows.push(['S',null],['Q',2*b],['T',0]);
        return caseOf('A warehouse receives crate counts in order · ' + pairs(rows) +
          '. Keep only the last report for each bay. None withdraws a report. Zero is a measured count.',
          q('Which total belongs in the numerator of the mean?',x+3+(r ? 2*b : b),'crates','Replace older entries for each letter before summing.',
            'P contributes ' + (x+3) + ' and ' + (r ? 'Q contributes ' + (2*b) : 'S contributes ' + b) + '. The measured zeros add nothing.'),
          q('How many bays belong in the divisor?',r ? 4 : 3,'bays','Exclude withdrawn reports and include measured zeros.',
            'The measured bays are ' + (r ? 'P, Q, R and T.' : 'P, R and S.')));
      }
      case 'C04-T01': {
        const start = r ? x+b : b;
        return caseOf('An elevator starts on floor ' + start + ' and finishes on ' + x + '. The function move(end, start) returns end - start.',
          q('What does move(' + start + ', ' + x + ') return?',start-x,'floors','Bind the first argument to end, no matter where the elevator began.',
            'The written call computes ' + start + ' − ' + x + '.'),
          q('What is the actual signed trip, finish minus start?',x-start,'floors','Subtract the real starting floor from the finishing floor.',
            'The trip was ' + x + ' − ' + start + '. Reversing the order reverses the sign.'));
      }
      case 'C04-T02': {
        const v = x-b;
        return caseOf('A printer runs pages = batch(). The function sets v = ' + x + ' - ' + b + ', runs print(v) and ' +
          (r ? 'then runs return v + 2.' : 'ends with no return statement.') +
          ' Only the returned value starts printing. None starts no pages.',
          q('What number appears on the console?',v,'console output','Evaluate v at the line that prints it.',
            'The console receives ' + x + ' − ' + b + ' at the print call.'),
          q('How many pages actually start?',r ? v+2 : 0,'pages','Check the function exit separately from the console.',
            r ? 'The explicit return adds two before passing the number to the printer.' : 'No explicit return gives None, so the printer stays idle.'));
      }
      case 'C04-T03': {
        const v = x+5;
        return caseOf('Start with credit = ' + v + '. Inside spend(x), run x -= ' + b + ' and return x. The outer code runs ' +
          (r ? 'credit = spend(credit)' : 'receipt = spend(credit)') + ', then next_bill = spend(credit).',
          q('What remains in the outer credit variable?',r ? v-b : v,'credits','Find the name that receives the first return.',
            r ? 'The first assignment replaces credit with the returned value.' : 'The first assignment writes receipt. The original credit remains.'),
          q('What is stored in next_bill?',v-(r ? 2 : 1)*b,'credits','Use the outer credit value at the start of the second call.',
            'The second call subtracts ' + b + ' from ' + (r ? v-b : v) + '.'));
      }
      case 'C04-CAP': {
        const fee = r ? -2 : b+1, mult = r ? 3 : 2;
        return caseOf('An arcade uses points(score, fee, factor) to return (score - fee) * factor. Both players scored ' +
          x + '. P has fee ' + b + ' and factor 2. Q has fee ' + fee + ' and factor ' + mult + '.',
          q('What does P earn?',(x-b)*2,'points','Remove P’s fee before scaling the remaining score.',
            'P earns (' + x + ' − ' + b + ') × 2.'),
          q('What does Q earn?',(x-fee)*mult,'points','Use a fresh set of arguments for Q.',
            r ? 'Subtracting a negative fee adds two before tripling the result.' : 'Q loses ' + fee + ' before the result doubles.'));
      }
    }
  }

  // The packet cards edit the stimulus. The connected program stays in place,
  // so an investigator can change just one reading without losing the wiring.
  function deck(k,p,row) {
    const card = (key,label,text,action,extra = '',pick = key) =>
      '<button type="button" class="ins-card" data-instrument="' + key + '" data-pick="' + pick + '" aria-label="' +
      esc(action + '. ' + label + ' ' + text) + '"><span>' + esc(label) + '</span><b>' + esc(text) + '</b>' + extra + '</button>';
    const group = (...cards) => '<div class="ins-cards">' + cards.join('') + '</div>';
    const cap = s => '<div class="ins-caption">' + esc(s) + '</div>';
    const meter = n => '<i class="ins-level" aria-hidden="true"><i style="width:' + Math.min(100,Math.abs(n)*8) + '%"></i></i>';
    const channel = (key,label) => card(key,label,p[key],'Change ' + label,meter(p[key]));
    switch (k) {
      case 'C03-T01':
        return cap('Change the tape or its incoming sample') +
          group(card('feed','Log · ' + logs[p.feed].length + ' places',series(logs[p.feed]),'Load another log'),
            card('sample','Incoming',p.sample,'Change the incoming sample'));
      case 'C03-T02': {
        const d = mapOf(p);
        return cap('Move the outage or change the live count') +
          group(...names.map(name => {
            if (!owns(d,name)) return card('missing',name,'Offline','Move the outage');
            if (d[name] === 0) return card('swap',name,0,'Disconnect this bay instead','','missing');
            return card('reading',name,d[name],'Change the live count');
          }));
      }
      case 'C03-T03':
        return cap('Tap a tray to change its reading') + group(...['a','b','c'].map((key,i) => channel(key,'Tray ' + (i+1))));
      case 'C03-CAP':
        return cap('Tap either A to swap them. Change the other packets independently.') +
          group(...packets(p).map(([name,x],i) => card(['flip','b','c','d','last'][i],name,value(x),
            name === 'A' ? 'Swap A packets' : 'Change packet ' + name,'',name === 'A' ? 'flip' : name.toLowerCase())));
      case 'C04-T01': {
        const straight = p.order === 'signal';
        const wire = (a,b,c) => '<path d="M' + a + ' 0 C' + a + ' 22 ' + b + ' 22 ' + b + ' 44" stroke="' + c + '" stroke-width="3" fill="none"/>';
        return cap('Change a lead and follow its path to a port') + group(channel('signal','Signal'),channel('dark','Dark')) +
          '<svg class="ins-wires" viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true">' +
          wire(50,straight?50:150,'#94ffe4') + wire(150,straight?150:50,'#ffcc8c') + '</svg>' +
          '<div class="ins-ports"><span>a ← ' + (straight?'signal':'dark') + '</span><span>b ← ' + (straight?'dark':'signal') + '</span></div>';
      }
      case 'C04-T02': {
        const ticks = row?.tiles[1][1];
        return cap('Tap the meter or reference to change the exposure') + group(channel('raw','Signal'),channel('dark','Dark')) +
          '<div class="ins-film" aria-hidden="true">' + Array.from({length:12},(_,i) =>
            '<i class="' + (i < Number(ticks) ? 'lit' : '') + '"></i>').join('') + '</div>';
      }
      case 'C04-T03':
        return cap('Change the reference or the amount removed') + group(channel('raw','Reference'),channel('bias','Trim')) +
          '<div class="ins-ports"><span>raw → A</span><span>' + p.source + ' → B</span></div>';
      case 'C04-CAP':
        return cap('Tap a camera input to change only that reading') +
          ['A','B'].map(name => '<div class="ins-camera"><strong>' + name + '</strong>' +
            group(...['raw','dark','gain'].map(key => card(key+name,key,p[key+name],'Change camera ' + name + ' ' + key))) + '</div>').join('');
    }
  }

  const hosts = new WeakMap();
  function mount(el,id,{saved = [],onRun} = {}) {
    if (!accepts(id)) throw new RangeError('Unknown instrument');
    hosts.get(el)?.();
    const k = id.slice(prefix.length), desk = desks[k];
    const history = (Array.isArray(saved) ? saved : []).filter(r => valid(desk,r)).slice(-2);
    let p = {...(history.at(-1) || setup(desk))};
    const root = el.ownerDocument.createElement('div');
    root.className = 'py54 instruments';
    root.dataset.room = k.startsWith('C03') ? 'sensors' : 'observatory';
    root.dataset.desk = k;
    const $ = sel => root.querySelector(sel);
    root.innerHTML = '<div class="py-grid"><div class="py-visual"><div class="py-scene py-controls">' +
      '<div class="ins-roof"><span aria-hidden="true"></span><strong>' + esc(desk.title) + '</strong></div>' +
      '<div class="ins-deck" role="group" aria-label="Change test readings"></div>' +
      '<div class="ins-data"></div></div><div class="py-log"></div></div>' +
      '<section class="py-panel"><div class="py-guide"><div><span class="py-star" aria-hidden="true">✦</span> Mira</div>' +
      '<p class="py-caption">' + esc(desk.goal) + '</p></div><div class="py-controls">' +
      '<div class="ins-switches" role="group" aria-label="Change program connections"></div>' +
      '<pre class="ins-code" aria-label="Python program"></pre>' +
      '<button data-instrument="run" type="button" class="py-main">' + esc(desk.run) + '</button>' +
      '<div class="ins-feedback" role="status" aria-atomic="true"></div>' +
      '<button type="button" data-instrument="hint"></button><div class="ins-hint" role="status"></div></div></section></div>';
    el.replaceChildren(root);

    function help() {
      const hint = $('[data-instrument="hint"]');
      hint.textContent = ['Ask Mira for a clue','Compare one change','See a worked example','Hints shown'][p.help];
      hint.setAttribute('aria-disabled',String(p.help === 3));
      $('.ins-hint').innerHTML = desk.hints.slice(0,p.help).map(s => '<p>' + esc(s) + '</p>').join('');
    }
    function logbook() {
      if (!history.length) return;
      const latest = history.at(-1), {rows} = inspect(desk,latest);
      const comparison = history.length === 2 ? '<details class="py-report" open><summary>Compare runs</summary>' +
        history.map((r,i) => {
          const row = desk.model(r);
          return '<div class="ins-old"><strong>' + (i ? 'Latest' : 'Previous') + '</strong><pre>' + esc(desk.code(r)) +
            '</pre>' + esc(row.input) + '<b>' + esc(row.reading) + '</b>' + esc(row.detail) + '</div>';
        }).join('') + '<div class="py-controls"><button type="button" data-instrument="restore">Edit previous program</button></div></details>' : '';
      $('.py-log').innerHTML = comparison + '<details class="py-report"><summary>Run details · ' +
        rows.filter(row => !row.error).length + ' of ' + rows.length + ' passed</summary><ol>' +
        rows.map(row => '<li><small>' + esc(row.input) + '</small><b>' + esc(row.reading) + '</b>' + esc(row.detail) +
          (row.error ? '<div>' + esc(row.error) + '</div>' : '') + '</li>').join('') + '</ol></details>';
    }
    function render(ran) {
      const report = ran ? inspect(desk,p) : null, row = report?.rows[0];
      root.dataset.state = !report ? 'ready' : report.ok ? 'success' : 'adjust';
      $('.ins-deck').innerHTML = deck(k,p,row);
      $('.ins-data').innerHTML = row ? '<div class="ins-tiles">' +
        row.tiles.map(([label,v]) => '<div><span>' + esc(label) + '</span><b>' + esc(v) + '</b></div>').join('') +
        '</div><div class="ins-detail">' + esc(row.detail) + '</div>' : '<div class="ins-detail">Ready · ' +
        esc(desk.model(p).input) + '</div>';
      $('.ins-switches').innerHTML = Object.entries(desk.controls).map(([key,[name,labels]]) =>
        '<button type="button" data-instrument="' + key + '" aria-label="Change ' + esc(name) + '. Current setting ' +
        esc(labels[p[key]]) + '"><span>' + esc(name) + '</span><b>' + esc(labels[p[key]]) + '</b><span aria-hidden="true">↻</span></button>').join('');
      $('.ins-code').textContent = desk.code(p);
      $('.ins-feedback').textContent = report?.summary || '';
    }
    function handle(e) {
      const button = e.target.closest('[data-instrument]');
      if (!button || !root.contains(button) || button.getAttribute('aria-disabled') === 'true') return;
      const action = button.dataset.instrument, key = button.dataset.pick || action;
      if (key === 'run') {
        history.push({...p});
        if (history.length > 2) history.shift();
        render(true);
        logbook();
        onRun({...p});
        return;
      }
      if (key === 'hint') {
        p.help++;
        help();
        return;
      }
      if (key === 'restore') {
        p = {...history[0],help:p.help};
        render(false);
        $('.ins-switches button').focus();
        return;
      }
      if (!owns(desk.inputs,key) && !owns(desk.controls,key)) return;
      const options = keys(desk,key);
      const step = action === 'swap' ? options.length-1 : 1;
      p[key] = options[(options.indexOf(p[key])+step) % options.length];
      render(false);
      $('[data-instrument="' + action + '"]').focus({preventScroll:true});
    }
    help();
    logbook();
    render(!!history.length);
    root.addEventListener('click',handle);
    function cleanup() {
      root.removeEventListener('click',handle);
      if (hosts.get(el) === cleanup) hosts.delete(el);
      root.remove();
    }
    hosts.set(el,cleanup);
    return cleanup;
  }
  const api = Object.freeze({accepts,verify,task,mount});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  w.SprigInstruments = api;
})(typeof window === 'undefined' ? globalThis : window);
