// Closed, local models. Replay records hold equipment settings, never executable text.
(function (w) {
  'use strict';
  const prefix = 'U06-P01-';
  const shops = Object.create(null);
  const accepts = id => typeof id === 'string' && id.startsWith(prefix) && Object.hasOwn(shops,id.slice(prefix.length));
  const int = (x,lo,hi) => Number.isInteger(x) && x >= lo && x <= hi;
  const one = (x,...values) => values.includes(x);
  const series = n => Array.from({length:n},(_,i)=>i);
  const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const py = x => x === null ? 'None' : JSON.stringify(x);
  const tape = a => '[' + a.map(py).join(', ') + ']';
  const button = (key,label,active,disabled=false) => '<button type="button" data-maint="'+key+'"'+
    (active===undefined?'':' aria-pressed="'+active+'"')+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
  const group = (label,html) => '<fieldset><legend>'+esc(label)+'</legend><div class="sm-actions">'+html+'</div></fieldset>';
  const choices = (key,current,pairs) => pairs.map(([value,label])=>button(key+'-'+value,label,current===value)).join('');
  const meter = (key,label,value,min,max) => '<label class="sm-meter"><span>'+esc(label)+'</span><output data-read="'+key+'">'+value+
    '</output><input type="range" min="'+min+'" max="'+max+'" value="'+value+'" data-meter="'+key+'"></label>';
  const strip = (n,fill,cls='') => '<div class="sm-strip '+cls+'" aria-hidden="true">'+
    series(n).map(i=>'<i'+(i<fill?' class="sm-lit"':'')+'></i>').join('')+'</div>';
  const row = (label,detail,warning=false) => '<div class="sm-row'+(warning?' sm-warn':'')+'"><b>'+esc(label)+'</b><span>'+esc(detail)+'</span></div>';
  const data = (ok,summary,board,code) => ({ok,summary,board,code});
  const undo = (empty) => button('undo','Undo',undefined,empty)+button('clear','Clear',undefined,empty);

  // C05 · Put independent guards around the two potentially failing operations.
  const faults = ['ValueError','ZeroDivisionError'];
  const valves = mask => mask===3?'(ValueError, ZeroDivisionError)':faults[mask-1];
  function guard(line,mask) {
    if (!mask) return '    '+line;
    return '    try:\n        '+line+'\n    except '+valves(mask)+' as error:\n        log.append(type(error).__name__)\n        continue';
  }
  shops['C05-T01'] = {
    title:'Save the filter run',action:'Send the batch',
    goal:'Sprig divides 15 mL by each tag. Keep both fault names in the log, skip broken tags and deliver every valid dose.',
    start:{sample:5,convert:0,divide:2},
    valid:p=>int(p.sample,1,6)&&int(p.convert,0,3)&&int(p.divide,0,3),
    hints:[
      'Find the first tag Sprig could not process. Which line was running?',
      'A handler around division cannot catch a failed conversion on an earlier line.',
      'For "x", int raises ValueError. For "0", conversion succeeds before division raises ZeroDivisionError.'
    ],
    controls(p) {
      const shield = (key,label) => group(label,button(key+'-value','ValueError',!!(p[key]&1))+button(key+'-zero','ZeroDivisionError',!!(p[key]&2)));
      return shield('convert','1 · Protect int(field)')+shield('divide','2 · Protect 15 // divisor')+meter('sample','Last tag',p.sample,1,6);
    },
    change(p,key) {
      const m=/^(convert|divide)-(value|zero)$/.exec(key);
      if(m)p[m[1]]^=m[2]==='value'?1:2;
    },
    inspect(p) {
      const tags=['2','0','?',String(p.sample)];
      let delivered=0,good=0,logged=0,halt='',board='';
      for(const tag of tags){
        if(halt){board+=row(py(tag),'Waiting');continue}
        const bad=tag==='?',zero=tag==='0';
        if(bad||zero){
          const caught=bad?p.convert&1:p.divide&2;
          const event=(bad?'1 · int':'2 · //')+' → '+faults[bad?0:1];
          if(caught)logged++;else halt=event;
          board+=row(py(tag),event+(caught?' · logged':' · stopped'),!caught);
        }else{
          const dose=Math.floor(15/Number(tag));
          good++;delivered+=dose;
          board+=row(py(tag),dose+' mL delivered');
        }
      }
      const code='doses, log = [], []\nfor field in '+tape(tags)+':\n'+guard('divisor = int(field)',p.convert)+'\n'+guard('dose = 15 // divisor',p.divide)+'\n    doses.append(dose)';
      return data(!halt,good+(good===1?' dose':' doses')+' · '+delivered+' mL · '+logged+(logged===1?' fault':' faults')+' logged'+(halt?' · stopped at '+halt:''),board,code);
    }
  };

  // C05 · A fixed two-column CSV excerpt arrives as strings. Resolve the callable first.
  const stock=[['Fern','17'],['Sage','24'],['Mint','25'],['Pea','12']];
  function trayAttempt(p,cells){
    if(p.bind!==p.call)return {error:'NameError · '+(p.call==='module'?'m':'isqrt')+' is not bound'};
    if(!p.cast)return {error:'TypeError · isqrt received text'};
    if(p.field===0)return {error:'ValueError · int cannot read '+py(cells[0])};
    const count=Number(cells[1]),side=Math.floor(Math.sqrt(count));
    return {side,count,spare:count-side*side};
  }
  shops['C05-T02'] = {
    title:'Fit a nursery tray',action:'Pack two trays',
    goal:'Connect the imported tool to Sprig’s packing arm. Read a CSV row, fill the largest square and count every spare seed.',
    start:{tray:0,bind:'module',call:'member',field:1,cast:false},
    valid:p=>int(p.tray,0,3)&&one(p.bind,'module','member')&&one(p.call,'module','member')&&int(p.field,0,1)&&typeof p.cast==='boolean',
    hints:[
      'Check which name the import makes available before inspecting the row.',
      'CSV cells arrive as text, even when they look like counts.',
      'For a row containing "10", a valid whole-number input gives a side of 3 and one spare.'
    ],
    controls(p) {
      return group('Load a row',choices('tray',p.tray,stock.map(([name],i)=>[i,name])))+
        group('Tap a CSV cell',choices('field',p.field,stock[p.tray].map((cell,i)=>[i,i+' · '+py(cell)]))+button('cast','Apply int()',p.cast))+
        group('Import',choices('bind',p.bind,[['module','import math as m'],['member','from math import isqrt']]))+
        group('Tool socket',choices('call',p.call,[['module','m.isqrt(…)'],['member','isqrt(…)']]));
    },
    change(p,key) {
      const [field,v]=key.split('-');
      if(one(field,'tray','field'))p[field]=Number(v);
      if(one(field,'bind','call'))p[field]=v;
      if(key==='cast')p.cast=!p.cast;
    },
    inspect(p) {
      const cell='row['+p.field+']',func=p.call==='module'?'m.isqrt':'isqrt';
      const code=(p.bind==='module'?'import math as m':'from math import isqrt')+'\nrow = '+tape(stock[p.tray])+
        '\nside = '+func+'('+(p.cast?'int('+cell+')':cell)+')';
      const trays=[stock[p.tray],stock[(p.tray+1)%stock.length]];
      const reports=trays.map(t=>trayAttempt(p,t)),first=reports[0];
      const board=reports.map((r,i)=>row(tape(trays[i]),r.error||r.side+' × '+r.side+' · '+r.spare+' spare',!!r.error)).join('');
      if(first.error)return data(false,first.error,board,code);
      const box='<div class="sm-tray" aria-hidden="true" style="--side:'+first.side+'">'+series(first.side**2).map(()=>'<i></i>').join('')+'</div>';
      return data(true,first.side+' × '+first.side+' · '+first.spare+' spare · '+(first.count+reports[1].count)+' seeds accounted for',box+board,code);
    }
  };

  // C05 · Preserve learner-written expectations across repairs. A constant cap
  // also runs on unseen orders so two lucky assertions cannot certify a repair.
  const formulas={old:'n',fixed:'8',min:'min(n, 8)',branch:'8 if n > 8 else n'};
  const feed=(patch,n)=>patch==='old'?n:patch==='fixed'?8:patch==='min'?Math.min(n,8):(n>8?8:n);
  shops['C05-T03'] = {
    title:'Catch a stuck feeder',action:'Run both test cards',
    goal:'The feeder must deliver the order up to 8 pellets. Write two expectations. Catch an overfeed, protect a normal order and repair the dispenser.',
    start:{a:6,ea:6,b:7,eb:7,patch:'old'},
    valid:p=>[p.a,p.ea,p.b,p.eb].every(n=>int(n,0,12))&&one(p.patch,'old','fixed','min','branch'),
    hints:[
      'A useful test can tell two different machines apart.',
      'Check one order the old dispenser handles and one where it can spill. The expected amount comes from the rule.',
      'With a different limit of 5, an order for 7 should release 5. A constant 5 would still overfeed an order of 2.'
    ],
    controls(p) {
      return ['a','b'].map(k=>group('Card '+k.toUpperCase(),meter(k,'Order '+k.toUpperCase(),p[k],0,12)+meter('e'+k,'Expect '+k.toUpperCase(),p['e'+k],0,12))).join('')+
        group('Replacement · return',choices('patch',p.patch,Object.entries(formulas)));
    },
    change(p,key) {if(key.startsWith('patch-'))p.patch=key.slice(6)},
    inspect(p) {
      const cards=[[p.a,p.ea],[p.b,p.eb]];
      const miss=cards.find(([n,v])=>Math.min(n,8)!==v);
      const caught=cards.filter(([n,v])=>n!==v).length;
      const broken=series(13).find(n=>feed(p.patch,n)!==Math.min(n,8));
      const saved=cards.reduce((s,[n])=>s+Math.max(0,n-feed(p.patch,n)),0);
      const board=cards.map(([n,v],i)=>{
        const after=feed(p.patch,n),verdict=x=>x+(x===v?' pass':' fail');
        return row((i?'B':'A')+' · expect '+v,'Old '+verdict(n)+' · new '+verdict(after),after!==v)+strip(12,after,'sm-pellets');
      }).join('');
      const issue=miss?'Order '+miss[0]+' · expected '+miss[1]+' conflicts with the 8-pellet limit.':
        caught===0?'Both cards passed the stuck feeder. No spill detected.':
        caught===2?'Both orders spill on the old feeder. Check a normal order too.':
        broken!==undefined?'Repair failed at order '+broken+' · dispensed '+feed(p.patch,broken)+'.':'';
      const code='def feed(n):\n    return '+formulas[p.patch]+'\n'+cards.map(([n,v])=>'assert feed('+n+') == '+v).join('\n');
      return data(!issue,issue||'1 spill caught · '+saved+(saved===1?' pellet':' pellets')+' saved · repair passed all 13 orders',board,code);
    }
  };

  // C05 capital · Assemble a reader from individual operations. None, 0,
  // the text "0", and a bad conversion are four distinct outcomes.
  const steps={
    G:['Guard if empty','if not x:\n    return None'],
    F:['Take first','x = x[0]'],
    L:['Take last','x = x[-1]'],
    P:['Pop last safely','try:\n    x = x.pop()\nexcept IndexError:\n    return None'],
    I:['Convert with int','x = int(x)'],
    B:['Convert or flag bad','try:\n    x = int(x)\nexcept ValueError:\n    return "bad"']
  };
  const logs=[[[],null],[['7','0'],0],[['?'],'bad'],[['5'],5],[['?','14'],14],[['1','?'],'bad']];
  function readLog(recipe,entries) {
    let x=entries.slice();
    for(const op of recipe){
      if(op==='G'){
        if(Array.isArray(x)?!x.length:!x)return null;
      }else if(op==='P'){
        if(!Array.isArray(x))return 'AttributeError';
        if(!x.length)return null;
        x=x.pop();
      }else if(op==='L'||op==='F'){
        if(typeof x==='number')return 'TypeError';
        if(!x.length)return 'IndexError';
        x=x.at(op==='L'?-1:0);
      }else{
        if(Array.isArray(x))return 'TypeError';
        if(x==='?')return op==='B'?'bad':'ValueError';
        x=Number(x);
      }
    }
    return x;
  }
  shops['C05-CAP'] = {
    title:'Restore the night log',action:'Read six logs',
    goal:'Build the reader in order. Return the last reading as an integer, None for no entries and "bad" for unreadable text. Keep a real zero.',
    start:{recipe:'FI'},
    valid:p=>typeof p.recipe==='string'&&p.recipe.length<=6&&/^[GFLPIB]*$/.test(p.recipe),
    hints:[
      'Compare the final field with what Sprig returned. Which instruction used that field?',
      'An empty list and a recorded zero are both false in a condition. Test when that distinction still exists.',
      'For ["11", "?"], handle a failed conversion separately from an empty log. A safe pop works on a copy.'
    ],
    controls(p) {
      return group('Reader · tap a step to remove it',Array.from(p.recipe,(k,i)=>button('remove-'+i,(i+1)+' · '+steps[k][0])).join('')||'No steps')+
        group('Append a step',Object.entries(steps).map(([k,[name]])=>button('add-'+k,name,undefined,p.recipe.length===6)).join(''))+
        '<div class="sm-actions">'+undo(!p.recipe.length)+'</div>';
    },
    change(p,key) {
      if(key==='clear')p.recipe='';
      if(key==='undo')p.recipe=p.recipe.slice(0,-1);
      if(key.startsWith('add-'))p.recipe+=key.slice(4);
      if(key.startsWith('remove-'))p.recipe=Array.from(p.recipe).filter((_,i)=>i!==+key.slice(7)).join('');
    },
    inspect(p) {
      const tests=logs.map(([items,want])=>({items,want,got:readLog(p.recipe,items)}));
      const wrong=tests.filter(x=>x.got!==x.want);
      const show=x=>typeof x==='string'&&x.endsWith('Error')?x:py(x);
      const board=tests.map(t=>row(tape(t.items),show(t.got)+(t.got!==t.want?' · need '+py(t.want):''),t.got!==t.want)).join('');
      const code='def latest(row):\n    x = row.copy()\n'+Array.from(p.recipe,k=>'    '+steps[k][1].replaceAll('\n','\n    ')+'\n').join('')+'    return x';
      return data(!wrong.length,(6-wrong.length)+'/6 logs restored'+(wrong.length?' · '+tape(wrong[0].items)+' gave '+show(wrong[0].got):' · zero preserved'),board,code);
    }
  };

  // C06 · IDs identify objects, independently of their x coordinates.
  function drive(moves) {
    const carts=[0],panel={a:0,b:0},lines=[];
    let arrived=false;
    for(let i=0;i<moves.length;i+=2){
      const who=moves[i],op=moves[i+1],other=who==='a'?'b':'a';
      if(op==='n'){
        panel[who]=carts.push(0)-1;
        lines.push(who+' = Cart()');
      }else if(op==='r'){
        panel[who]=panel[other];
        lines.push(who+' = '+other);
      }else{
        carts[panel[who]]=Number(op);
        lines.push(who+'.x = '+op);
        if(panel.a===0&&panel.b===0&&carts[0]===9)arrived=true;
      }
    }
    return {carts,panel,lines,arrived};
  }
  shops['C06-T01'] = {
    title:'Hand over the seed cart',action:'Check the two docks',
    goal:'Drive cart 1 to dock 9 with both panels connected. Leave A on that cart and give B a different cart at 0.',
    start:{moves:''},
    valid:p=>typeof p.moves==='string'&&p.moves.length<=24&&/^(?:[ab][0-9nr])*$/.test(p.moves),
    hints:[
      'Two cart numbers can be parked at the same coordinate. Track the cart number on each panel.',
      'Writing .x steers the connected cart. Assigning a Cart() changes the panel’s connection.',
      'If both names refer to cart 2 and A writes 4, B also reads 4. Rebinding A afterwards leaves B with cart 2.'
    ],
    controls(p,ui) {
      const full=p.moves.length===24;
      return group('Active panel',choices('panel',ui.panel,[['a','A'],['b','B']]))+
        group('Steer '+ui.panel.toUpperCase()+' · tap a dock','<div class="sm-track">'+series(10).map(i=>button('pos-'+i,i,undefined,full)).join('')+'</div>')+
        group('Reconnect '+ui.panel.toUpperCase(),button('join','Share other cart',undefined,full)+button('new','New cart at 0',undefined,full))+
        '<div class="sm-actions">'+undo(!p.moves.length)+'<small>'+p.moves.length/2+'/12 commands</small></div>';
    },
    change(p,key,ui) {
      if(one(key,'panel-a','panel-b'))ui.panel=key.at(-1);
      if(/^pos-[0-9]$/.test(key))p.moves+=ui.panel+key.at(-1);
      if(key==='join'||key==='new')p.moves+=ui.panel+(key==='join'?'r':'n');
      if(key==='undo')p.moves=p.moves.slice(0,-2);
      if(key==='clear')p.moves='';
    },
    inspect(p) {
      const {carts,panel,lines,arrived}=drive(p.moves);
      const label=k=>k.toUpperCase()+' → cart '+(panel[k]+1)+' at '+carts[panel[k]];
      const ok=arrived&&panel.a===0&&carts[0]===9&&panel.b!==0&&carts[panel.b]===0;
      const tracks=['a','b'].map(k=>row(label(k),panel.a===panel.b?'Shared':'Separate')+
        '<div class="sm-road" aria-hidden="true"><i style="--dock:'+carts[panel[k]]+'">'+(panel[k]+1)+'</i></div>').join('');
      const event=arrived?'Shared arrival recorded':'No shared arrival at dock 9';
      return data(ok,label('a')+' · '+label('b')+' · '+event,tracks+row('Cargo',event,!arrived),
        'class Cart:\n    def __init__(self):\n        self.x = 0\n\na = Cart()\nb = a\n'+lines.join('\n'));
    }
  };

  // A three-item source can make at most four next calls before the default.
  function shifts(p) {
    const source=[3,0,4],first=[],second=[],output=[];
    let cursor=0,stopped=false;
    function take(log,n){
      for(let i=0;i<n&&!stopped;i++){
        const value=source[cursor++]??null;
        log.push(value);
        if(p.strict?value===null:!value)stopped=true;
        else output.push(value);
      }
    }
    take(first,p.split);
    if(!stopped){
      if(p.handoff==='restart')cursor=0;
      if(p.handoff==='skip')cursor=p.split;
      take(second,4);
    }
    return {first,second,output};
  }
  shops['C06-T02'] = {
    title:'Pass the sampler to night shift',action:'Seal the samples',
    goal:'Log 3, 0 and 4 exactly once, then confirm the feeder is empty. Choose when to hand it over and how the next operator resumes.',
    start:{split:2,handoff:'restart',strict:true},
    valid:p=>int(p.split,1,3)&&one(p.handoff,'keep','restart','skip')&&typeof p.strict==='boolean',
    hints:[
      'Read the first request on the night shift. Which item follows the last daytime reading?',
      'A new generator starts at the beginning. A suspended one keeps its place.',
      'For samples [6, 0], next(g, None) returns 6, then 0, then None. A truth test stops too early.'
    ],
    controls(p) {
      return group('Hand over after this sample',choices('split',p.split,[[1,'1st · 3'],[2,'2nd · 0'],[3,'3rd · 4']]))+
        group('Night crew',choices('handoff',p.handoff,[['keep','Pass the same generator'],['restart','Start a new one'],['skip','Restart and skip day samples']]))+
        group('Stop when',choices('strict',p.strict,[[true,'x is None'],[false,'not x']]));
    },
    change(p,key) {
      const [f,v]=key.split('-');
      if(f==='split')p.split=Number(v);
      if(f==='handoff')p.handoff=v;
      if(f==='strict')p.strict=v==='true';
    },
    inspect(p) {
      const {first,second,output}=shifts(p),end=second.at(-1)===null;
      const ok=end&&output.join(',')==='3,0,4';
      const requests=first.length+second.length+(p.handoff==='skip'&&second.length?p.split:0);
      const board=row('Day calls',tape(first))+row('Night calls',tape(second),!end)+
        (p.handoff==='skip'&&second.length?row('Skipped on restart',p.split):'')+
        row('Stored',tape(output),!ok)+row('End signal',end?'None':'Stopped on 0',!end);
      const code='def stream():\n    yield from [3, 0, 4]\n\ng = stream()\nfor shift in ("day", "night"):\n'+
        (p.handoff==='keep'?'':'    if shift == "night":\n        g = stream()\n'+(p.handoff==='skip'?'        for _ in range('+p.split+'):\n            next(g, None)\n':''))+
        '    for _ in range('+p.split+' if shift == "day" else 4):\n        x = next(g, None)\n        if '+(p.strict?'x is None':'not x')+':\n            return\n        log.append(x)';
      return data(ok,tape(output)+' · '+requests+' requests · '+(end?'end confirmed':'stopped at zero'),board,
        'def collect(log):\n    '+code.replaceAll('\n','\n    '));
    }
  };

  // Cost units are design inputs, not browser measurements. Each token
  // removes 1/8 of the chosen function's original self time.
  function budget(calls,scanTokens,limit) {
    const scan=calls*(8-scanTokens)/8,draw=12*(4+scanTokens)/8;
    return {scan,draw,total:scan+draw,limit};
  }
  shops['C06-T03'] = {
    title:'Keep the storm radar live',action:'Test both workloads',
    goal:'Fit calm frames into 14.5 ms and storm frames into 20.5 ms. Each of four tuning tokens cuts ⅛ of one task’s original time. Drawing takes the remaining tokens.',
    start:{quiet:2,busy:2},
    valid:p=>int(p.quiet,0,4)&&int(p.busy,0,4),
    hints:[
      'Multiply calls by self time per call. The most frequent task may cost less overall.',
      'Only the scan count doubles in a storm. Compare which task now has more milliseconds to save.',
      'If a 16 ms task receives one token, it saves 2 ms. An 8 ms task saves only 1 ms per token.'
    ],
    controls(p) {
      return ['quiet','busy'].map((k,i)=>group(i?'Storm · 16 scans':'Calm · 8 scans',meter(k,'Tokens for scans',p[k],0,4)+
        '<span class="sm-share">Drawing receives <output data-other="'+k+'">'+(4-p[k])+'</output></span>')).join('');
    },
    inspect(p) {
      const frames=[budget(8,p.quiet,14.5),budget(16,p.busy,20.5)];
      const board='<p>Synthetic self time · scan 1 ms per call · draw 3 × 4 ms in both modes</p>'+frames.map((f,i)=>
        row(i?'Storm':'Calm',(i?16:8)+' + 12 ms → '+f.total+' ms',f.total>f.limit)+
        '<div class="sm-bars" aria-hidden="true"><i style="width:'+f.scan/28*100+'%"></i><i style="width:'+f.draw/28*100+'%"></i></div>'+
        row('After tuning','Scan '+f.scan+' · draw '+f.draw+' ms')).join('');
      const ok=frames.every(f=>f.total<=f.limit);
      return data(ok,'Calm '+frames[0].total+' ms · storm '+frames[1].total+' ms · '+frames.filter(f=>f.total<=f.limit).length+'/2 within budget',board,
        'for scans, tokens in [(8, '+p.quiet+'), (16, '+p.busy+')]:\n    scan_ms = scans * (1 - tokens / 8)\n    draw_ms = 3 * 4 * (1 - (4 - tokens) / 8)\n    print(scan_ms + draw_ms)');
    }
  };

  // C06 capital · Track retained payloads only. A repeated stop is regenerated
  // deterministically unless its payload was retained on the outbound journey.
  const trail='ABCDEFGHIJKL';
  const plans={fast:[24,12],light:[48,0],balanced:[36,6]};
  const stopNumber=c=>c.charCodeAt(0)-64;
  shops['C06-CAP'] = {
    title:'Bring Sprig home',action:'Fly the return route',
    goal:'Replay stops 1–12 in order. Each payload costs 2 ms to produce. Keep it on board or regenerate it on return. Meet both limits on your chosen flight.',
    start:{order:'ABCIEFGHDJKL',mask:0,plan:'fast'},
    valid:p=>typeof p.order==='string'&&p.order.length===12&&p.order.split('').sort().join('')===trail&&int(p.mask,0,4095)&&one(p.plan,'fast','light','balanced'),
    hints:[
      'A matching total can hide a wrong turn. Find the first stop that differs from its position.',
      'Each retained payload saves one production step on return. The route numbers themselves cost nothing in this model.',
      'For 5 stops at 2 ms each, keeping 2 payloads costs 10 ms out and 6 ms back. A fresh producer rebuilds the other three.'
    ],
    controls(p,ui) {
      const [ms,slots]=plans[p.plan];
      return group('Flight limits',choices('plan',p.plan,[['fast','Express'],['light','Ultralight'],['balanced','Survey']])+
        '<small>'+ms+' ms maximum · '+slots+' retained payloads maximum</small>')+
        group(ui.picked===null?'Swap two stops · tap the first':'Tap its partner or tap again to cancel',
          '<div class="sm-route">'+Array.from(p.order,(c,i)=>button('swap-'+i,'#'+(i+1)+' → '+stopNumber(c),ui.picked===i)).join('')+'</div>')+
        group('Keep these payloads',button('cache-all','All')+button('cache-none','None')+button('cache-even','Even stops')+
          '<div class="sm-cells">'+series(12).map(i=>button('hold-'+i,i+1,!!(p.mask&(1<<i)))).join('')+'</div>');
    },
    change(p,key,ui) {
      if(key.startsWith('plan-'))p.plan=key.slice(5);
      if(key.startsWith('cache-'))p.mask=key==='cache-all'?4095:key==='cache-even'?2730:0;
      if(key.startsWith('hold-'))p.mask^=1<<Number(key.slice(5));
      if(key.startsWith('swap-')){
        const i=Number(key.slice(5));
        if(ui.picked===null)ui.picked=i;
        else{
          const a=p.order.split(''),j=ui.picked;
          [a[i],a[j]]=[a[j],a[i]];
          p.order=a.join('');ui.picked=null;
        }
      }
    },
    inspect(p) {
      const keep=series(12).filter(i=>p.mask&(1<<i)).map(i=>i+1);
      const order=Array.from(p.order,stopNumber),wrong=order.findIndex((x,i)=>i+1!==x);
      const [ms,slots]=plans[p.plan],cost=2*(24-keep.length);
      const ok=wrong<0&&cost<=ms&&keep.length<=slots;
      const path=wrong<0?'Exact order':'Stop '+(wrong+1)+' goes to '+order[wrong];
      const board=row('Replay',order.join(' · '))+row('Both sums 78',path,wrong>=0)+
        row('Production','24 + '+(cost-24)+' = '+cost+' / '+ms+' ms',cost>ms)+
        row('Retained',keep.length+' / '+slots+' payloads',keep.length>slots)+strip(12,keep.length)+
        '<p>Synthetic cost counts production only. Memory counts stored payloads, excluding the route and current item.</p>';
      const code='keep = '+tape(keep)+'\ncache = {}\nfor i in range(1, 13):\n    x = produce(i)\n    if i in keep:\n        cache[i] = x\n\ndef replay():\n    for i in '+tape(order)+':\n        yield cache[i] if i in cache else produce(i)';
      return data(ok,path+' · '+cost+' ms · '+keep.length+' retained',board,code);
    }
  };

  function verify(id,record) {
    if(!accepts(id)||!record||typeof record!=='object'||Array.isArray(record))return null;
    const shop=shops[id.slice(prefix.length)],proto=Object.getPrototypeOf(record);
    if(proto!==null&&(Object.getPrototypeOf(proto)!==null||Object.getOwnPropertyDescriptor(proto,'constructor')?.value?.name!=='Object'))return null;
    const keys=['help',...Object.keys(shop.start)];
    if(Reflect.ownKeys(record).length!==keys.length)return null;
    for(const key of keys){
      const d=Object.getOwnPropertyDescriptor(record,key);
      if(!d?.enumerable||!Object.hasOwn(d,'value'))return null;
    }
    if(!int(record.help,0,3)||!shop.valid(record))return null;
    const {ok,summary}=shop.inspect(record);
    return {ok,summary};
  }

  // A fresh transfer cannot depend on the equipment record or a previous solution.
  const q=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue});
  function task(id,n,advanced) {
    if(!accepts(id)||!Number.isSafeInteger(n)||n<0)return null;
    const i=n%97,a=4+i%13,b=2+i%5;
    switch(id.slice(prefix.length)){
      case 'C05-T01': {
        const total=6*a,fields=['3','?',...Array(1+i%3).fill('0'),'2'];
        if(advanced)fields.push('x','6');
        const fallback=advanced?b:0;
        const good=advanced?3:2,bad=advanced?2:1;
        return {scene:'A radio divides '+total+' seconds into slots. Each field runs '+total+' // int(field) in its own try block. Fields are '+tape(fields)+'. '+
          (advanced?'On ValueError it adds '+b+' seconds.':'It skips ValueError.')+' It skips ZeroDivisionError and continues after either fault.',
          questions:[
            q('How many fields reach the division step, even if division fails?',fields.length-bad,'fields','Conversion stops only the '+bad+' unreadable field(s). A zero still reaches division.','Separate conversion from division.'),
            q('How many seconds are added across all fields?',5*a+(advanced?a:0)+bad*fallback,'s',good+' successful divisions contribute '+(5*a+(advanced?a:0))+' seconds. Faults contribute '+bad*fallback+'.','Work out each successful quotient before applying the fallback.')
          ]};
      }
      case 'C05-T02': {
        const side=(advanced?4:3)+i%9,spare=1+(i+(advanced?2:0))%(2*side),count=side*side+spare;
        const method=advanced?'root':'m.isqrt',wrong=advanced?'m.isqrt':'root';
        const pos=advanced?0:1,cells=advanced?[String(count),'blue']:['blue',String(count)];
        const correct=method+'(int(row['+pos+']))';
        const calls=[wrong+'(int(row['+pos+']))',method+'(row['+pos+'])',method+'(int(row['+(1-pos)+']))'];
        calls.splice((i+(advanced?1:2))%4,0,correct);
        return {scene:'A mosaic artist has row = '+tape(cells)+'. Only '+(advanced?'from math import isqrt as root':'import math as m')+' was imported. Try each call independently. isqrt takes an integer and gives the largest whole square side. '+calls.map((v,j)=>(j+1)+') '+v).join(' · '),
          questions:[
            q('Which call number returns a side length?',calls.indexOf(correct)+1,'call number','Only '+method+' is bound to the tool. Applying int to row['+pos+'] supplies a whole number.','Check the import first, then the cell and its type.'),
            q('How many blue pieces remain after making the largest square?',spare,'pieces',side+' × '+side+' uses '+side*side+' pieces. Subtract from '+count+'.','Find the greatest square no larger than the available pieces.')
          ]};
      }
      case 'C05-T03': {
        const cap=a+3,orders=[cap-2,cap,cap+b,cap-1];
        if(advanced)orders.push(cap+b+1);
        return {scene:'A lift should admit '+(advanced?'at least ':'at most ')+cap+' kg per trip. '+(advanced?'Add ballast up to that minimum when the load is lighter. ':'Leave any excess for the next trip. ')+'A broken function returns its input. Orders in kg are '+tape(orders)+'. Each test compares its result with the required load.',
          questions:[
            q('What input first exposes the broken function?',advanced?cap-2:cap+b,'kg',(advanced?'A lighter load needs ballast.':'An order above the limit should be reduced.')+' Equality does not expose the bug.','Compare the unchanged input with the specification, in order.'),
            q('What total load should the repaired function report?',orders.reduce((s,x)=>s+(advanced?Math.max(x,cap):Math.min(x,cap)),0),'kg','Correct loads are '+tape(orders.map(x=>advanced?Math.max(x,cap):Math.min(x,cap)))+'.','Apply the rule to every order independently.')
          ]};
      }
      case 'C05-CAP': {
        const batches=[[],[String(a),'0'],['?',String(b)],[String(a),'?'],[String(a+1)]];
        if(i%2)batches.push(['0']);
        const readings=batches.map(report=>report.at(advanced?0:-1)).filter(x=>x!==undefined&&x!=='?').map(Number);
        return {scene:'A tide desk reads the '+(advanced?'first':'last')+' cell of each report. It returns None for an empty report and "bad" for failed conversion. Reports are '+JSON.stringify(batches)+'.',
          questions:[
            q('How many reports give an integer, including zero?',readings.length,'reports','The integer readings are '+tape(readings)+'. A zero is a reading.','Choose a cell only in nonempty reports.'),
            q('What is the sum of the integers?',readings.reduce((s,v)=>s+v,0),'cm','Only the selected cell matters. Add '+readings.join(' + ')+'.','Ignore the missing report and faulty selected cells.')
          ]};
      }
      case 'C06-T01': {
        const end=advanced?a+b+1:a;
        return {scene:'A Lens starts with zoom 0. The camera runs a = Lens(), b = a, b.zoom = '+a+', c = b, b = Lens(), b.zoom = '+b+(advanced?', c.zoom += '+(b+1):'')+'. Each Lens() creates a new object.',
          questions:[
            q('What zoom does a show at the end?',end,'×','a and c still point to the original lens. Its final zoom is '+end+'.','Follow the lens itself when a name changes.'),
            q('What is b.zoom + c.zoom?',b+end,'×','b has the new lens at '+b+'. c still has the first lens.','A new instance has its own zoom.')
          ]};
      }
      case 'C06-T02': {
        const samples=[a,0,b,a+1],reads=advanced?3:2,requests=(advanced?4:3)+i%3;
        return {scene:'A fresh audio generator yields '+tape(samples)+'. An operator requests '+reads+' samples, '+(advanced?'replaces the generator with a fresh one':'keeps that same generator')+' and makes '+requests+' more requests. Every request is next(g, None).',
          questions:[
            q('What number arrives on the first request after the break?',advanced?a:b,'sample value',advanced?'A fresh generator starts again at '+a+'.':'The first two calls already consumed '+a+' and 0.','Check whether the operator kept the original cursor.'),
            q('How many times does None appear after the break?',requests-(advanced?4:2),'times',advanced?'The new generator supplies four samples before falling back to None.':'Only two values remain. Each later call uses the default.','Zero uses a sample slot. Only exhaustion triggers the default.')
          ]};
      }
      case 'C06-T03': {
        const visits=2*a,each=advanced?4:2,bursts=2*b,rate=3;
        const left=visits*each,right=bursts*rate;
        return {scene:'A synthetic sound profile starts with '+a+' echo calls at '+each+' ms each and '+bursts+' mix calls at '+rate+' ms each. '+(advanced?'Only mixing doubles its call count.':'Only echoes double their call count.')+' Tasks run one after another. One upgrade halves the total time of either task.',
          questions:[
            q('How long does a frame take after the call change, before tuning?',advanced?left/2+2*right:left+right,'ms','The changed frame uses '+(advanced?left/2:left)+' ms for echoes and '+(advanced?2*right:right)+' ms for mixing.','Multiply each new count by the unchanged time per call.'),
            q('What is the largest possible time saving per frame?',Math.max(advanced?left/2:left,advanced?2*right:right)/2,'ms','Halving the larger total saves more time.','Compare total costs before spending the upgrade.')
          ]};
      }
      case 'C06-CAP': {
        const count=a+4,retain=b,cost=2+i%4,passes=advanced?3:2,first=1+i%(count-1);
        const order=series(count).map(x=>x+1);
        [order[first-1],order[first]]=[order[first],order[first-1]];
        return {scene:'A loom needs tiles 1 through '+count+' in order for '+passes+' passes. Each tile costs '+cost+' ms to produce. Keep '+retain+' tiles after pass one and regenerate every other tile on each later pass. A faulty pass reads '+tape(order)+'. Count only production costs.',
          questions:[
            q('Which position first disagrees with the required order?',first,'position','The earlier swapped position contains its neighbor. A sum cannot distinguish the two orders.','Compare positions from 1 onwards.'),
            q('How much production time do all passes use?',(count+(count-retain)*(passes-1))*cost,'ms','Produce '+count+' tiles first and '+(count-retain)+' on each later pass. Multiply by '+cost+' ms.','Keep the first pass separate from the replays.')
          ]};
      }
    }
  }

  const hosts=new WeakMap();
  function mount(el,id,{saved=[],onRun=()=>{}}={}) {
    if(!accepts(id))throw new RangeError('Unknown maintenance site');
    hosts.get(el)?.();
    const key=id.slice(prefix.length),shop=shops[key];
    const last=(Array.isArray(saved)?saved:[]).slice(-2).filter(p=>verify(id,p)).map(p=>({...p}));
    let p={...(last.at(-1)||{help:0,...shop.start})};
    const ui={panel:'b',picked:null};
    const root=el.ownerDocument.createElement('section');
    root.className='py54 sm';
    root.dataset.station=key;
    root.innerHTML='<div class="py-grid"><div class="py-visual">'+
      '<div class="py-scene"><div class="sm-port"><i aria-hidden="true"></i><div><small>Sprig · local simulation</small><h2>'+esc(shop.title)+'</h2></div></div>'+
      '<div class="sm-display"></div><p class="sm-status" role="status" aria-live="polite" aria-atomic="true"></p></div>'+
      '<div class="py-log sm-log"></div></div>'+
      '<div class="py-panel py-controls"><p class="sm-goal">'+esc(shop.goal)+'</p><div class="sm-controls"></div>'+
      '<button class="py-main" type="button" data-maint="run">'+esc(shop.action)+'</button>'+
      '<div class="py-tools">'+button('hint','Ask Mira for a clue')+'</div><div class="sm-hint" aria-live="polite"></div>'+
      '<details><summary>See Python for this model</summary><pre></pre></details></div></div>';
    el.append(root);
    const $=selector=>root.querySelector(selector);
    function report(tested=false) {
      const result=shop.inspect(p);
      $('.sm-display').innerHTML=result.board;
      $('pre').textContent=result.code;
      root.dataset.tested=tested?(result.ok?'pass':'retry'):'preview';
      $('.sm-status').textContent=(tested?(result.ok?'Ready · ':'Check · '):'Preview · ')+result.summary;
    }
    function history() {
      $('.sm-log').innerHTML=last.length?'<h3>Compare trials</h3>'+last.map((record,i)=>{
        const v=verify(id,record);
        return row(i===last.length-1?'Latest':'Previous',v.summary,!v.ok);
      }).join(''):'';
    }
    function hint() {
      const trigger=$('[data-maint="hint"]');
      trigger.textContent=['Ask Mira for a clue','Compare one detail','See a different example','All clues open'][p.help];
      trigger.setAttribute('aria-disabled',String(p.help===3));
      $('.sm-hint').innerHTML=shop.hints.slice(0,p.help).map(h=>'<p>'+esc(h)+'</p>').join('');
    }
    function controls(focus) {
      $('.sm-controls').innerHTML=shop.controls(p,ui);
      if(!focus)return;
      const next=Array.from(root.querySelectorAll('[data-maint]')).find(b=>b.dataset.maint===focus&&!b.disabled);
      (next||$('[data-maint="run"]')).focus({preventScroll:true});
    }
    function click(e) {
      const b=e.target.closest('[data-maint]');
      if(!b||!root.contains(b)||b.disabled||b.getAttribute('aria-disabled')==='true')return;
      const k=b.dataset.maint;
      if(k==='run'){
        last.push({...p});
        if(last.length>2)last.shift();
        report(true);history();
        onRun({...p});
        return;
      }
      if(k==='hint'){if(p.help<3)p.help++;hint();return}
      const draft={...p};
      shop.change?.(draft,k,ui);
      if(!shop.valid(draft))return;
      p=draft;controls(k);report();
    }
    function tune(e) {
      const input=e.target,k=input.dataset.meter;
      if(!k||!Object.hasOwn(shop.start,k))return;
      const draft={...p,[k]:Number(input.value)};
      if(!shop.valid(draft))return;
      p=draft;
      $('[data-read="'+k+'"]').textContent=p[k];
      const left=$('[data-other="'+k+'"]');
      if(left)left.textContent=4-p[k];
      report();
    }
    controls();hint();history();report(!!last.length);
    root.addEventListener('click',click);
    root.addEventListener('input',tune);
    function cleanup() {
      root.removeEventListener('click',click);
      root.removeEventListener('input',tune);
      if(hosts.get(el)===cleanup)hosts.delete(el);
      root.remove();
    }
    hosts.set(el,cleanup);
    return cleanup;
  }
  const api=Object.freeze({accepts,mount,verify,task});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  w.SprigMaintenance=api;
})(typeof window==='undefined'?globalThis:window);
