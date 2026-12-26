/* Gate Shift. Each course shows all of its gates before takeoff.
   No hidden odds, timer or designated correct lane. The target is sampled
   from reachable speeds, and any route to that speed counts. */
(function(w){
  'use strict';
  const stages=[
    ['First light','Add and subtract','space'],
    ['Gravity assist','Chained boosts','earth'],
    ['Double star','Multiply first','math'],
    ['Half moon','Double and halve','quantum'],
    ['Solar wind','Percent of current speed','habitats'],
    ['Return burn','Mixed maneuvers','creative']
  ];
  const op=(symbol,n)=>({symbol,n,label:symbol==='%'?(n>0?'+':'−')+Math.abs(n)+'%':symbol+n});
  const boost=n=>op(n<0?'−':'+',Math.abs(n));
  const mult=n=>op(n<0?'÷':'×',Math.abs(n));
  const pct=n=>op('%',n);
  function apply(speed,{symbol,n}){
    if(symbol==='+')return speed+n;
    if(symbol==='−')return speed-n;
    if(symbol==='×')return speed*n;
    if(symbol==='÷')return speed/n;
    if(symbol==='%')return speed+speed*n/100;
    throw new Error('Unknown gate');
  }
  function show(speed,gate){
    const end=apply(speed,gate);
    if(gate.symbol==='%'){
      return Math.abs(gate.n)+'% of '+speed+' is '+Math.abs(speed-end)+'. '+speed+' '+(gate.n<0?'−':'+')+' '+Math.abs(speed-end)+' = '+end;
    }
    return speed+' '+gate.symbol+' '+gate.n+' = '+end;
  }
  function paths(rows,start){
    let state=[{speed:start,lanes:[]}];
    for(const row of rows)state=state.flatMap(p=>row.map((gate,j)=>({
      speed:apply(p.speed,gate),lanes:p.lanes.concat(j)
    })));
    return state;
  }
  function draw(stage,seed=0,attempt=0){
    if(!Number.isInteger(stage)||stage<1||stage>stages.length)throw RangeError('Stage outside course list');
    let n=(Math.imul(seed|0,0x45d9f3b)^Math.imul(attempt+23,32452843)^stage)>>>0;
    function random(){n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
    const choose=a=>a[Math.floor(random()*a.length)];
    function shuffle(a){
      for(let i=a.length-1;i>0;i--){const k=Math.floor(random()*(i+1));[a[i],a[k]]=[a[k],a[i]]}
      return a;
    }
    const row=(a,b,c)=>shuffle([boost(a),boost(b),boost(c)]);
    const [name,tip,sky]=stages[stage-1];
    // The opening two hops are small enough to work through on a first flight.
    if(stage===1&&!attempt)return {stage,name,tip,sky,start:12,target:20,rows:[[2,-3,5].map(boost),[3,1,-4].map(boost)]};
    const k=choose([1,2,3]);
    let rows,start;
    switch(stage){
      case 1:
        start=12+Math.floor(random()*12);
        rows=[row(-3,2,5),row(-4,1,3)];break;
      case 2:
        start=21+Math.floor(random()*12);
        rows=[row(5,-2,-7),row(-5,4,7),row(-3,1,6)];break;
      case 3:
        start=5+Math.floor(random()*8);
        rows=[shuffle([mult(2),mult(3),boost(4)]),row(-3,2,5),row(6,4,-2)];break;
      case 4:
        start=16*k;
        rows=[row(-4,4,8),shuffle([mult(-2),mult(2),boost(6)]),shuffle([mult(-2),boost(3),mult(2)])];break;
      case 5:
        start=40*k;
        rows=[shuffle([pct(-25),pct(50),pct(25)]),row(-10,20,10),
          shuffle([pct(-10),pct(10),pct(50)])];break;
      case 6:
        start=16*k;
        rows=[shuffle([pct(25),pct(50),pct(-25)]),shuffle([mult(2),boost(6),boost(-4)]),
          shuffle([mult(-2),boost(3),mult(2)]),row(5,-3,1)];break;
    }
    const options=paths(rows,start);
    const freq=new Map();
    for(const p of options)freq.set(p.speed,(freq.get(p.speed)||0)+1);
    const all=options.filter(p=>p.speed!==start);
    const unique=all.filter(p=>freq.get(p.speed)===1&&p.lanes.some(i=>i!==p.lanes[0]));
    // Replays can require a different chain. Prefer a mixed path and
    // choose uniformly within a bounded set of always solvable challenges.
    const target=choose(unique.length?unique:all).speed;
    return {stage,name,tip,sky,start,target,rows};
  }
  function inspect(course,lanes){
    const trace=[course.start];
    for(const [i,choice] of lanes.entries()){
      if(!Number.isInteger(choice)||!course.rows[i]?.[choice])throw RangeError('Unknown lane');
      trace.push(apply(trace.at(-1),course.rows[i][choice]));
    }
    const speed=trace.at(-1),done=lanes.length===course.rows.length,diff=course.target-speed;
    return {speed,done,won:done&&diff===0,diff,trace};
  }
  function guide(course,lanes){
    const path=paths(course.rows,course.start).filter(p=>p.speed===course.target);
    for(let keep=lanes.length;keep>=0;keep--){
      const best=path.find(p=>p.lanes.slice(0,keep).every((n,i)=>n===lanes[i]));
      if(!best)continue;
      const move=best.lanes[keep],gate=course.rows[keep]?.[move];
      const current=inspect(course,lanes.slice(0,keep)).speed;
      return {undo:lanes.length-keep,move,gate,current,next:gate&&apply(current,gate)};
    }
  }
  const api={stages,draw,apply,show,paths,inspect,guide};
  w.MCGateCourse=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='object'?window:globalThis);
