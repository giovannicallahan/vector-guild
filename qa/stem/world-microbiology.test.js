'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/microbiology.js');
const planet=Object.values(globalThis.PlanetLessons).filter(m=>m.id.startsWith('U04-P04-'));
const code=m=>Number(m.id[10]+(m.id.endsWith('CAP')?'4':m.id.slice(-1)));
const cases=m=>m.controls[0].options.flatMap((_,i)=>m.controls[1].options.map((_,j)=>({
  [m.controls[0].id]:i,[m.controls[1].id]:j
})));
const ids=Array.from({length:24},(_,i)=>'U04-P04-C0'+(1+Math.floor(i/4))+'-'+(i%4===3?'CAP':'T0'+(1+i%4)));
const numbers=scene=>scene.replaceAll('−','-').match(/[+-]?\d+(?:\.\d+)?/g).map(Number);
const svgCheck=svg=>{
  assert.match(svg,/^<svg .*viewBox="0 0 640 360".*<\/svg>$/);
  assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|href=|onload=|url\([^#]/i);
  assert.doesNotMatch(svg,/(?:width|height|r)="-/);
};
function checkQuestion(q,want){
  for(const part of [q.ask,q.why,q.clue])assert.ok(typeof part==='string'&&part.trim());
  let key;
  if(typeof want==='number'){
    assert.ok(Number.isFinite(q.number)&&q.unit&&Math.abs(q.number-want)<1e-7,q.ask+' expected '+want+' / got '+q.number);
    key=String(+want.toFixed(7));
    assert.equal(R.grade(q,String(want+0.01)),false);
    assert.equal(R.grade(q,'NaN'),null);
  }else{
    assert.equal(q.options.length,3);
    assert.equal(new Set(q.options).size,3);
    key=q.options.findIndex(x=>want.test(x));
    assert.equal(q.options.filter(x=>want.test(x)).length,1,q.ask+' '+want+' '+q.options.join(' / '));
    assert.equal(q.answer,key,q.ask+' '+want+' '+q.options.join(' / '));
    assert.equal(R.grade(q,(key+1)%3),false);
    assert.equal(R.grade(q,-1),null);
  }
  assert.equal(R.grade(q,key),true);
  return key;
}
// Explicit guided examples. Generated cases below are solved from the numbers and
// conditions visible in each scene. They do not share seeds or runtime helpers.
const guided={
  11:[2000,/a physical scale is missing/],12:[60,/source does not separate/],13:[6,/overstates the whole-mural/],14:[250,/rays do not establish/],
  21:[/represented roles differ/,5],22:[/omitted page gives/, /belong to distinct domains/],23:[6,/^Some are single-celled/],24:[11,/Retain the entry/],
  31:[/^Virus$/, /these are three examples/],32:[/^Noncellular and/,/no physical scale/],33:[/also applies to cells/,/Reproduction depends on host/],34:[10,/^Virus cards/],
  41:[7,/units changed location/],42:[/^Mutualism$/, /neutral effect is unconfirmed/],43:[5,/Decomposition/],44:[1,/Two units entered/],
  51:[20,/Adding square/],52:[20,/same proportion/],53:[75,/counts toward coverage/],54:[20,/report shrank proportionally/],
  61:[100,/Visibility of marks/],62:[-4,/records vary together/],63:[5,/^Yes, six/],64:[10,/Large production can coexist/]
};
const yes=b=>b?/^Yes$/:/^No$/;
const supported=b=>b?/^Separate outlines/:/cannot be separated/;
const resolved=b=>b?/^Resolved in the source$/:/^Unresolved in the source$/;
const direction=(a,b)=>a===b?/^Unchanged$/:a>b?/^Smaller$/:/^Larger$/;
const transfer={
  11:([x,m,w])=>[x*m*1000/w,/inferred real width/],
  12:([c,x])=>[x-c,resolved(x>=c),x+x],
  13:([x,y])=>[x+y,/hidden count is unknown/],
  14:([x,m,w,c])=>[x*m*1000/w,supported(x*m*1000>=c*w)],
  21:([n,t],s)=>[s.includes('photosynthesis')?/^Light use$/:/^Recycling$/,n-t],
  22:([n,m])=>[n+m,/only in ocean/],
  23:([n,h])=>[n-h,/example from Eukarya/],
  24:([n,h],s)=>[n+h+3,s.includes('explicit domain label')?/With a supplied/:/^Unassigned$/],
  31:([n,v])=>[n+v,/includes the virus/],
  32:([n])=>[n,/Display width alone/],
  33:([n,m])=>[n+m,/different relationships/],
  34:([n,m])=>[n+m,m,/follows from the chosen/],
  41:([n,k])=>[n-k,/account for the balance/],
  42:([n],s)=>[s.includes('is harmed')?/^Parasitism$/:s.includes('is unaffected')?/^Commensalism$/:/^Mutualism$/,n*2],
  43:([n,k],s)=>[s.includes('The Plant pool')?/^Remains$/:s.includes('The Remains pool')?/^Mineral$/:/^Plant$/,n-k],
  44:([n,h,r])=>[n+h-r,3*n,/^Remains$/],
  51:([n,k])=>[100*k/n,n-k,/gallery summary/],
  52:([p,a,b])=>[p*b/100,p*(b-a)/100,/totals also differ/],
  53:([n,k])=>[100*k/n,n-k,/missing fields have unknown/],
  54:([a,p,b,q])=>[q*b/100,direction(a*p,b*q),/total number of symbols changed/],
  61:([g,n,k])=>[100*g/(n-k),n-k,/Higher despite/],
  62:([,,x,u,v,w])=>[w-u,w-x,v,/records vary together/],
  63:([x,y,u,v])=>[Math.max(x,u),yes(x<=v&&u<=y)],
  64:([x,y])=>[x-y,x+y,/distinct flows/]
};
const advanced={
  11:([a,b,m,u,v,t])=>[u*t*1000/v,yes(a*m*v===u*t*b)],
  12:([cut,m])=>[1000*m-cut,resolved(Math.round(1000*m)>=cut),1000*m],
  13:([n,m])=>[m-n/3,n-m,/full average differs/],
  14:([x,m,w,c])=>[x*m*1000/w,supported(x*m*1000>=c*w),/overlay represents actual/],
  21:([n,h])=>[2*n-h,/editorial repetition/],
  22:([n,,k])=>[n+k,/combined gallery covers/],
  23:([n,m])=>[n+4*m,/display fixes cell/],
  24:([a,b,x])=>[a+b,a-x,/several allocations/],
  31:([n,m])=>[n-m,n+5,/noncellular records/],
  32:([n,k])=>[n+k,/same evidence/],
  33:([n,k])=>[n-k,/without naming the type/],
  34:([n,m,t])=>[t-m,n,/rules use different/],
  41:([n,k])=>[n-k-3,/individual organism/],
  42:([n,k])=>[n-k,/effect could differ/],
  43:([n,h,r])=>[n+h-r,r-h,/transfers can balance/],
  44:([initial,last,u])=>{const returned=last-initial+u;return [returned,u+returned,initial-returned,/lacks group-specific/];},
  51:([p,n])=>[2*n*p/100,p,/repeats the original/],
  52:([k,p])=>[100*k/p,100*k/p-k,/unique total may no longer/],
  53:([n,h,c])=>[n+h*c,h*c,/no probability weights/],
  54:([p,a,q,n])=>[100*n/q,n-a*p/100,direction(a*p/100,n),/scope is the stated/],
  61:([n,small,full])=>[100*n/full,100*n/small-100*n/full,full-small],
  62:([,a,,b])=>[b-a,(a+b)/2,/larger share of high-region/],
  63:([a,s,b,t])=>[a+s,yes(a+s>=b-t),/No significance test/],
  64:([n,k])=>[n/2,n/2-k,/starting stock/]
};
function solve(m,phase,i){
  if(phase==='guide')return guided[code(m)];
  const {scene}=m[phase](i);
  return (phase==='transfer'?transfer:advanced)[code(m)](numbers(scene),scene);
}
test('18 cities and six capitals match the Microbiology curriculum and all 96 voice cues fit',()=>{
  assert.deepEqual(planet.map(m=>m.id),ids);
  assert.equal(new Set(planet.map(m=>m.title)).size,24);
  for(const m of planet){
    assert.equal(m.city,m.id);
    assert.equal(m.subject,'Microbiology');
    assert.equal(m.lines.length,4);
    assert.ok(m.lines.every(x=>x.split(' ').length>=5&&x.split(' ').length<=8));
    for(const q of [m.prediction,m.reason])assert.equal(R.grade(q,q.answer),true);
    assert.equal(m.trials.length,3);
    for(const {values,label} of m.trials){
      assert.ok(label);
      for(const c of m.controls)assert.ok(Number.isInteger(values[c.id])&&c.options[values[c.id]]!==undefined);
    }
  }
});
test('Every control pair changes the instrument and its text equivalent',t=>{
  let count=0;
  for(const m of planet){
    const figures=new Set(),tables=new Set(),frames=new Set();
    for(const values of cases(m)){
      const data=m.experiment(values),svg=m.draw({mode:'experiment',time:16,values,data});
      assert.ok(data.ready&&data.note&&data.task&&data.rows.length>=2);
      assert.doesNotMatch(JSON.stringify(data.rows),/NaN|Infinity|null/);
      svgCheck(svg);
      figures.add(svg);tables.add(JSON.stringify(data.rows));count++;
    }
    assert.equal(figures.size,cases(m).length,m.id+' figure');
    assert.equal(tables.size,cases(m).length,m.id+' table');
    for(let t=0;t<16;t+=.5){
      const p={mode:'intro',time:t},svg=m.draw(p);
      svgCheck(svg);frames.add(svg);
      assert.equal(m.draw({...p,motion:false}),m.draw({...p,time:t+.25,motion:false}));
    }
    assert.equal(frames.size,32);
  }
  t.diagnostic(count+' unique experiment states and '+planet.length*32+' sampled intro frames');
});
for(const m of planet)test(m.id+' · Read the scene, solve independently and reject alternative answers',()=>{
  for(const phase of ['guide','transfer','advanced']){
    const scenes=new Set();
    if(phase!=='guide'){
      const responses=i=>m[phase](i).questions.map(q=>q.number??q.options[q.answer]);
      for(let i=1;i<=180;i++)assert.notDeepEqual(responses(i-1),responses(i),m.id+' '+phase+' repeated response at '+i);
    }
    for(let i=0;i<(phase==='guide'?1:180);i++){
      const obj=phase==='guide'?{scene:'guide',questions:m.guide}:m[phase](i);
      if(i<100){assert.ok(!scenes.has(obj.scene));scenes.add(obj.scene);}
      const want=solve(m,phase,i);
      assert.equal(want.length,obj.questions.length);
      for(const [j,q] of obj.questions.entries()){
        try{checkQuestion(q,want[j]);}catch(err){throw Error(phase+' '+i+', '+obj.scene+' '+err.message);}
      }
    }
  }
});
test('Unassisted completion, assisted retry, recall, and replay of an isolated journal',()=>{
  const book=R.open(null,globalThis.PlanetLessons);
  for(const m of planet){
    const state=()=>book.page(m);
    const move=(type,data={})=>assert.ok(book.act(m,{type,...data}),m.id+' '+type);
    const answer=()=>{
      const s=state(),task=R.task(m,s),expected=solve(m,s.phase,s.round);
      move('check',{answers:task.questions.map((q,j)=>checkQuestion(q,expected[j]))});
    };
    move('predict',{idea:0,reason:0,confidence:1});
    assert.ok(!R.ready(m,state()));
    assert.ok(!book.act(m,{type:'guide'}));
    for(const {values} of m.trials){
      for(const [id,value] of Object.entries(values))if(state().values[id]!==value)move('set',{id,value});
      move('pin');
    }
    assert.ok(R.ready(m,state()));
    move('guide');answer();move('next');
    assert.equal(state().phase,'transfer');
    move('hint');answer();
    assert.equal(state().mastered,false);
    move('next');
    assert.equal(state().round,1);
    answer();
    assert.equal(state().phase,'done');
    assert.ok(state().mastered&&state().due>0);
    move('practice');
    assert.equal(state().phase,'advanced');
    answer();
    assert.equal(state().recalls,1);
    assert.equal(state().phase,'done');
  }
  const restored=R.open(null,globalThis.PlanetLessons);
  assert.ok(restored.restore(book.export()));
  for(const m of planet)assert.deepEqual(restored.page(m),book.page(m));
});

const matrix=(c,f)=>{
  const m=planet.find(m=>code(m)===c);
  for(const values of cases(m)){
    const [a,b]=Object.values(values),result=m.experiment(values);
    const rows=Object.fromEntries(result.rows.map(([k,v])=>[k,v.replaceAll('−','-')]));
    f(a,b,rows,m.draw({mode:'experiment',motion:false,values,data:result}));
  }
};
const close=(x,y)=>assert.ok(Math.abs(+x-y)<.00006,x+' compared with '+y);
const state=b=>b?'Yes':'No';
const trend=(a,b)=>a===b?'Balanced':a>b?'Rightward':'Leftward';
const disks=(svg,r,color)=>(svg.match(new RegExp(' r="'+r+'" fill="'+color+'"','g'))||[]).length;
test('Rulers, cutoff equality, actual field masks and independent artist layers',()=>{
  matrix(11,(a,b,r)=>close(r['Width (nm)'],1000*r['Drawing span']/r['Bar span']));
  matrix(12,(a,b,r)=>close(r['Distinct outlines'],Number(r['Gap (nm)'])>=200?2:1));
  matrix(13,(a,b,r,svg)=>{
    const visible=[[4,11,23],[11,4,23],[3,9,18]][a][b];
    close(r['Visible marks'],visible);close(r['Marks per visible panel'],visible/(b===2?9:3));
    assert.equal((svg.match(/scale\(0.58\)/g)||[]).length,visible);
    close(r['Covered panels'],9-r['Panels visible']);
  });
  matrix(14,(a,b,r,svg)=>{
    assert.equal(r['Measured color supplied?'],'No');
    close(r['Source outlines'],Number(r['Gap (nm)'])>=Number(r['Cutoff (nm)'])?2:1);
    assert.equal((svg.match(/stroke="#f4f8ff" stroke-width="4"/g)||[]).length,a?2:1);
  });
});
test('Gallery subsets, omitted records and uncertainty in domain captions',()=>{
  matrix(21,(a,b,r)=>close(r.Total,+r.Highlighted+Number(r['Other cards'])));
  matrix(22,(a,b,r,svg)=>{
    close(r['Archaea cards'],(svg.match(/scale\(1\)/g)||[]).length);
    close(r['Landscapes shown'],b?3:2);
  });
  matrix(23,(a,b,r,svg)=>close(r['Nuclei in view'],disks(svg,14,'#513960')));
  matrix(24,(a,b,r)=>{
    const words=r.Captions.split(' ');
    for(const [i,key] of ['Bacteria','Archaea','Eukarya','Unassigned'].entries())close(r[key],words.filter(c=>c==='BAE?'[i]).length);
    assert.equal(words.length,6);close(r.Unassigned,[6,2,0][b]);
  });
});
test('Rules for unchanged labels, comparison of entries and separation of concepts',()=>{
  matrix(31,(a,b,r)=>assert.equal(r.Result,state(a===0||a===1&&b===1)));
  matrix(32,(a,b,r)=>{
    assert.equal(r.Caption,['Acellular','Present','No independent metabolism'][b]);
    assert.equal(r['Scale provided?'],'No');
  });
  matrix(33,(a,b,r)=>assert.equal(r.Entry,b===2?(a?'Host cells':'Resources'):state(!a)));
  matrix(34,(a,b,r)=>{
    const cellular=+r['Cell cards'],all=cellular+Number(r['Virus cards'])+Number(r['Mineral cards']);
    close(r.Admitted,b===1?all-r['Mineral cards']:cellular);
    close(r.Outside,all-r.Admitted);
  });
});
test('Matter conservation by pool, partial accounts and paired reported effects',()=>{
  matrix(41,(a,b,r,svg)=>{
    const leaf=9-3*a;
    if(b===1)assert.equal(r['In remains'],'Hidden');else close(r['In remains'],leaf);
    if(b===0)assert.equal(r['Other pools'],'Hidden');else close(r['Other pools'],12-leaf);
    if(b===2){
      assert.equal(disks(svg,7,'#ffc572'),leaf);
      assert.equal((svg.match(/scale\(0.66\)/g)||[]).length,12-leaf);
    }
  });
  matrix(42,(a,b,r)=>assert.equal(r.Relationship,b?['Mutualism','Commensalism','Parasitism'][a]:'Unresolved'));
  matrix(43,(a,b,r)=>{
    const names=['Plant','Remains','Mineral'];assert.equal(r.Destination,names[(a+1)%3]);
    for(const k of names)close(r[k],4+(r.Destination===k?+r.Moved:r.Source===k?-r.Moved:0));
    close(r.Total,12);
  });
  matrix(44,(a,b,r)=>{
    close(r['Net mineral'],Number(r.Mineral)-4);close(r.Remains,4-r.Return);close(r.Plant,4+Number(r.Uptake));
    close(r['Total moved'],+r.Return+Number(r.Uptake));assert.equal(+r.Remains+Number(r.Plant)+Number(r.Mineral),12);
    if(a===b){assert.equal(r['Net mineral'],'0');assert.ok(+r['Total moved']>0);}
  });
});
test('Whole-report denominators, missing fields and percentage reversal',()=>{
  matrix(51,(a,b,r)=>{
    close(r.Total,+r.Round+Number(r.Square));close(r['Round share (%)'],100*r.Round/r.Total);
  });
  matrix(52,(a,b,r)=>{
    for(const k of ['A','B'])close(r[k+' count'],+r[k+' total']*r['Share (%)']/100);
  });
  matrix(53,(a,b,r)=>{
    const entries=numbers(r['Visible entries']),sum=entries.reduce((n,k)=>n+k,0);
    close(r['Covered fields'],entries.length);close(r['Minimum total'],sum);close(r['Maximum total'],sum+4*(8-entries.length));
    close(r['Coverage (%)'],100*entries.length/8);
  });
  matrix(54,(a,b,r)=>{
    const raw=t=>r[t+' total']*r[t+' share (%)']/100;
    close(r['Count change'],raw('Later')-raw('Earlier'));
    close(r['Later marked'],raw('Later'));
    if(a===0&&b===1){close(r['Earlier marked'],30);close(r['Later marked'],16);assert.ok(+r['Later share (%)']>+r['Earlier share (%)']);}
  });
});
test('Missing symbols, paired readouts, boundary overlap, gross and net flows',()=>{
  matrix(61,(a,b,r,svg)=>{
    close(r['Circle count'],disks(svg,17,'#126879'));
    close(r['Original total'],+r['Visible total']+Number(r['Missing squares']));
    close(r['Visible share (%)'],100*r['Circle count']/r['Visible total']);
    assert.ok(!b||+r['Visible share (%)']>+r['Original share (%)']);
  });
  matrix(62,(a,b,r)=>{
    const index=Number(r.Selected)-1;
    assert.deepEqual(numbers(r.Readout),['Color index','Brightness index'].map(k=>numbers(r[k])[index]));
  });
  matrix(63,(a,b,r)=>{
    const [u,v]=numbers(r['B interval']),[x,y]=numbers(r['A interval']);
    close(r['B center'],(u+v)/2);close(r['B half-width'],(v-u)/2);
    assert.equal(r['Common value?'],state(Math.max(x,u)<=Math.min(y,v)));
  });
  matrix(64,(a,b,r)=>{
    close(r['Production minus consumption'],+r['Oxygen produced']-r['Oxygen consumed']);
    assert.equal(r['Atmospheric stock'],'Not supplied');
    if(a===b){assert.equal(r['Production minus consumption'],'0');assert.ok(+r['Oxygen produced']>0);}
  });
});
