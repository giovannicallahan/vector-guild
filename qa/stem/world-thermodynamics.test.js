'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/thermodynamics.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[1].planets[1];
const ids=planet.countries.flatMap(c=>[...c.cities.map(t=>t.id),c.id+'-CAP']);
const bank=Object.fromEntries(ids.map(id=>[id,globalThis.PlanetLessons[id]]));
const missions=Object.values(bank);
const all=m=>m.controls.reduce((st,c)=>st.flatMap(z=>c.options.map((_,v)=>({...z,[c.id]:v}))),[{}]);
const answers=q=>q.options?q.options[q.answer]:q.number;
const reply=q=>q.options?q.answer:String(q.number);
function solution(q,expected){
  if(expected instanceof RegExp)A.match(answers(q),expected,q.ask);
  else A.equal(answers(q),expected,q.ask);
  A.equal(R.grade(q,reply(q)),true);
  if(q.options){
    A.equal(q.options.length,new Set(q.options).size);
    for(const [j] of q.options.entries())A.equal(R.grade(q,j),q.answer===j);
    A.equal(R.grade(q,q.options.length),null);
  }else{
    A.ok(q.unit&&q.numericTolerance>=0&&q.numericTolerance<0.01);
    A.equal(R.grade(q,''),null); A.equal(R.grade(q,String(q.number+1)),false);
  }
  A.ok(q.ask&&q.clue&&q.why);
}
// Interpretations of the public prediction, mechanism and guided check.


const first=[
 [/^B\./,/Absolute temperature/,3,6,/Equal/,1,2],
 [/barrier prevents/,/temperatures agree/,50,20,/faster/,6,/remains positive/],
 [/higher specific/,/Specific heat/,5,2,/halves/,400,/too high/],
 [/warm starting/,/no energy with/,60,34,/opposite signs/,50,/overestimates/],
 [/halves/,/more/,20,800,/stays fixed/,2,4],
 [/doubles/,/driving/,240,160,/flow and fluid/,10/6,/overestimates/],
 [/Thermal radiation/,/Emission continues/,0.5,16,/incoming radiation/,3,/many products/],
 [/conducting link/,/Change gas flow/,/Gas only/,2,3,4,2],
 [/halves/,/absolute zero/,249.42,45,/Unchanged/,450,1],
 [/Melt more solid/,/different specific/,0.5,1,/melting point/,60,24],
 [/Coexistence/,/Other boundaries/,/^Liquid/,390,/^Liquid/,0.1,70],
 [/more heat/,/Mass times latent/,0.8,30,0.25,4,0.48],
 [/increases/,/Negative work by/,20,5,/without mass/,3,/Into the gas/],
 [/higher pressure/,/volume is fixed/,200,200,/triple/,220,20],
 [/Specific enthalpy/,/shaft transfers/,100,12,12,154,77],
 [/internal energy/,/^Q − W − ΔU/,200,4,2,500,5],
 [/increases/,/reversible path/,1,1,1,1,/generated/],
 [/Positive work/,/initial value/,160,15,100/3,200,/Out of/],
 [/Lowering/,/negative total entropy/,50,1,1,4,1],
 [/entropy balance/,/Negative combined/,200,12,/Below/,480,/hotter source/],
 [/macrostate/,/Exchanging/,6,10,/identical/,2,/Weights summed/],
 [/enough states/,/sum of all weights/,50,1,50,4,/increases/],
 [/Count spread doubles/,/Correlated/,4,18,3,40,2],
 [/finite draws/,/typical variation/,16,3,1,3,1]
];
test('All 18 Thermodynamics cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U02-P02-')).sort(),[...ids].sort());
  A.equal(new Set(missions.map(m=>m.title)).size,24);
  A.equal(new Set(missions.map(m=>m.prediction.answer)).size,3);
  A.equal(new Set(missions.map(m=>m.reason.answer)).size,3);
  missions.forEach((m,i)=>{
    A.equal(m.id,ids[i]);A.equal(m.city,ids[i]);A.equal(m.subject,planet.name);
    A.equal(m.lines.length,4);
    for(const sentence of m.lines)A.ok(/^[a-zA-Z ,.?]+$/.test(sentence)&&[5,6,7,8].includes(sentence.split(' ').length),sentence);
    A.equal(new Set(m.trials.map(a=>JSON.stringify(a.values))).size,m.trials.length);
    A.ok(m.trials.length>=2);
    [m.prediction,m.reason,...m.guide,...m.transfer(0).questions,...m.advanced(0).questions].forEach((q,j)=>solution(q,first[i][j]));
  });
});
const integers=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
const near=(a,b)=>A.ok(Math.abs(a-b)<1e-9,a+' vs '+b);



// Independent constraints use the controls and problem statements, without
// importing constants, helpers or integrations from the lessons.
const sigma=5.670374419e-8;
function coolingTime(T){
  // Invert the isolated radiative loss integral with Simpson quadrature.
  const step=(400-T)/1024;
  const inv=v=>2000/(sigma*(v*v-90000)*(v*v+90000));
  let s=inv(400)+inv(T);
  for(let i=1;i<1024;i++)s+=(i%2?4:2)*inv(T+i*step);
  return s*step/3;
}
function sampleCount(N,r){
  // The same generator expressed in exact integers, not 32-bit arithmetic.
  let seed=1739n,occupied=0;
  for(let n=0;n<N;n++){
    seed=(1664525n*seed+1013904223n)%4294967296n;
    if(seed*BigInt(r+1)<4294967296n)occupied++;
  }
  return occupied;
}
const oracles=[
 (d,a,b)=>{near(d.U,[3117.75,3741.3,4364.85,4988.4][a]);A.equal(d.n,b+1);},
 (d,a,b)=>{near(d.A+d.B,100);near(Math.log(60/(d.A-d.B)),a*[0,.5,1,2][b]);},
 (d,a,b)=>near(d.rise,[20,10,5,2.5,1.25][a+b]),
 (d,a,b)=>{near((a+1)*(80-d.T),(b+1)*(d.T-20));near(d.q,100*(b+1)*(d.T-20));},
 (d,a,b)=>near(d.P,[5,10,20,40,80][2+b-a]),
 (d,a,b)=>near(d.P,[20,60,120][a]*b),
 (d,a,b)=>{const t=250+50*a;near(d.P,[.2,.5,1][b]*sigma*(t-300)*(t+300)*(t*t+90000));},
 (d,a,b)=>{if(a===2){A.ok(Math.abs(coolingTime(d.T)-300)<1e-5);near(d.base,d.T);}else{
     near(Math.log(100/(d.base-300)),.6);near(Math.log(100/(d.T-300)),a===0?.6:[.6,1.2,0][b]);}},
 (d,a,b)=>near(d.P*[10,20,30][b],[2078.5,2494.2,3325.6,4157][a]),
 (d,a,b)=>{near(d.T,[[290,300,300,300,310],[285,290,300,300,300]][b][a]);near(d.x,[[0,0,.5,1,1],[0,0,.05,.3,.5]][b][a]);},
 (d,a,b)=>{const code=['SSSS','LFSS','LLLL','VBLL','VVVV'][a][b];
    A.equal(d.phase,({S:'Solid',F:'Fusion boundary',L:'Liquid',B:'Boiling boundary',V:'Vapor'})[code]);},
 (d,a,b)=>{near(d.Tb,[400,412.5,425][b]);A.ok(d.x>=0&&d.x<=1);
    near([100,200,350,700,800][a],4*(Math.min(d.T,d.Tb)-350)+500*d.x+2*Math.max(d.T-d.Tb,0));
    if(d.x>0&&d.x<1)near(d.T,d.Tb);},
 (d,a,b)=>A.equal(d.dU,[-60,0,60,120][a]+[40,0,-40,-80][b]),
 (d,a,b)=>{const [volume,pressure,work]=[[[3,100,-100],[2,100,-200],[2,150,-200],[2,200,-200]],[[4,150,0],[4,200,0],[3,200,-200],[2,200,-400]]][a][b];
    A.deepEqual([d.V,d.P,d.W],[volume,pressure,work]);near(d.dU,1.5*volume*pressure-600);near(d.Q-work,d.dU);},
 (d,a,b)=>{A.equal(d.dh,[30,40,60][b]);A.equal(d.Q,[40,50,70][b]*[1,2,4][a]);near(d.Q-d.W,d.m*d.dh);},
 (d,a,b)=>{A.equal(d.error,[[-200,-100,0,400],[0,100,200,600]][a][b]);A.equal(d.W,[-200,-400][a]);},
 (d,a,b)=>{near(d.cold,b+1);near(d.total,[.25,.4,.5][a]*(b+1));A.ok(d.total>0);near(d.hot+d.cold,d.total);},
 (d,a,b)=>{const high=140+40*a,span=b+1;near(d.work,40*(a+1)*span);
    near(d.Qout,1.5*(1+span)*(high-100)+250*span);near(d.Qin-d.Qout,d.work);},
 (d,a,b)=>{const hot=[500,600,750][a],cold=[250,300,375][b];near((3000-d.W)/cold,3000/hot);near(d.W/3000,d.limit);},
 (d,a,b)=>{const q=[750,700,600,500,400][b],c=[300,360,420][a];near(d.max,[500,400,300][a]);near(d.S,(q*600-1000*c)/(600*c));
    A.equal(d.verdict,d.S<0?'Forbidden':d.S>0?'Within bound':'Reversible limit');},
 (d,a,b)=>{const n=[4,6,8][a];const count=integers(0,2**n-1).filter(k=>k.toString(2).replaceAll('0','').length===b).length;
   A.equal(d.ways,count);near(d.p,count/2**n);},
 (d,a,b)=>{const x=Math.exp(-Math.log([2,4,8][a]));near(d.single,x);near(d.p/(1-d.p),x*[1,2,4][b]);},
 (d,a,b)=>{const expected=[4,8,12][b]*4**a;near(d.mean,expected);near(d.sd**2,[3,4,3][b]*4**a);near(d.percent,100*d.sd/[16,64,256][a]);},
 (d,a,b)=>{const N=[16,64,256][a],r=b+2,p=[1/3,1/4,.2][b];near(d.p,p);A.equal(d.count,sampleCount(N,r));near(d.observed,d.count/N);
    near(d.z,(d.count-N*p)/Math.sqrt(N*p*(1-p)));near(d.sd**2,p*(1-p)/N);A.equal(d.bits.reduce((n,x)=>n+x),d.count);}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 269 control states have an independent calculation and a different illustrated readout within each mission',()=>{
  let count=0;
  missions.forEach((m,i)=>{
    const set=new Set();
    for(const values of all(m)){
      const data=m.experiment(values);
      A.ok(data.note&&data.ready&&data.task&&data.rows.length>1);
      oracles[i](data.model,...Object.values(values));
      const svg=m.draw({mode:'experiment',data,values,time:16});
      frame(svg);set.add(svg);count++;
      A.equal(svg,m.draw({mode:'experiment',values,motion:false}));
    }
    A.equal(set.size,all(m).length,m.id);
  });
  A.equal(count,269);
});
test('Four distinct illustrations, continuous movement and deterministic stills per narration',()=>{
  for(const m of missions){
    const scenes=new Set();
    for(let i=0;i<4;i++){
      const early=i*4+.25,late=i*4+3.75;
      const svg=m.draw({time:early});frame(svg);
      A.notEqual(svg,m.draw({time:late}),m.id);
      const still=m.draw({time:early,motion:false});
      A.equal(still,m.draw({time:late,motion:false}));
      scenes.add(still.split('</defs>')[1].replace(/thermal\d+i/g,'key'));
    }
    A.equal(scenes.size,4,m.id);
  }
});

test('Sixty-six rounds keep retry prompts distinct, with valid numeric and choice keys',()=>{
  missions.forEach(m=>{
    for(const phase of ['transfer','advanced']){
      const seen=new Set(),numeric=[new Set(),new Set()];
      for(const i of [...integers(0,63),99999,100002]){
        const item=m[phase](i);
        A.ok(!seen.has(item.scene),m.id+' repeated '+phase+' round '+i);
        seen.add(item.scene);
        for(const [j,q] of item.questions.entries()) {
          if(q.options) A.equal(new Set(q.options).size,q.options.length);
          else {
            A.ok(Number.isFinite(q.number)&&q.number>=0);
            numeric[j].add(q.number);
            if(q.numericTolerance>=.005)A.equal(R.grade(q,q.number.toFixed(2)),true);
          }
          A.equal(R.grade(q,reply(q)),true);
        }
      }
      for(const values of numeric)A.notEqual(values.size,1,m.id+' constant numerical response in '+phase);
    }
  });
});
test('Synthetic journal rejects incomplete and wrong work, advances assisted rounds, reloads mastery and records later reviews',()=>{
  let copy=null;
  const storage={getItem:()=>copy,setItem:(_,v)=>{copy=v;}};
  let log=R.open(storage,bank);
  for(const m of missions){
    const act=(type,fields={})=>A.equal(log.act(m,{type,...fields}),true,m.id+' '+type);
    const check=()=>act('check',{answers:R.task(m,log.page(m)).questions.map(reply)});
    act('predict',{idea:0,reason:1,confidence:2});
    A.equal(log.act(m,{type:'guide'}),false);
    for(const t of m.trials){
      for(const [id,value] of Object.entries(t.values))if(log.page(m).values[id]!==value)act('set',{id,value});
      act('pin');
    }
    A.ok(R.ready(m,log.page(m)));
    act('guide');check();act('next');
    const questions=R.task(m,log.page(m)).questions,answers=questions.map(reply);
    const bad=questions[0];answers[0]=bad.options?(bad.answer+1)%3:String(bad.number+1);
    act('check',{answers}); A.equal(log.page(m).passed,false);
    check();A.equal(log.page(m).mastered,false);act('next');
    A.equal(log.page(m).round,1);check();
    A.ok(log.page(m).mastered);A.equal(log.page(m).phase,'done');
    act('practice');act('hint');check();act('next');check();A.equal(log.page(m).recalls,1);
    A.equal(log.page(m).nextReviewRound,2);
  }
  const restored=R.open(storage,bank);A.equal(restored.locked(),false);
  missions.forEach(m=>A.deepEqual(restored.page(m),log.page(m)));
});
