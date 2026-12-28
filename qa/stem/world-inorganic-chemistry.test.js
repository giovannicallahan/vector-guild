'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/inorganic-chemistry.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[2].planets[2];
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
 [/outer 3p/,/Hund/,10,11,2,0,/nuclear proton/],
 [/more protons/,/newly occupied/,/Al³/,10,/thirteen-proton/,4,/ordering does not/],
 [/formal assignment/,/total must/,3,2,6,.75,9],
 [/integer assignments/,/Only those two/,2,2,3,2,/cannot determine/],
 [/One eighth/,/strictly inside/,2,2,/boundary needs/,1,2],
 [/stays fixed/,/translated copies/,12,18,/ownership/,6,12],
 [/interstitial space/,/Half the shortest/,100*Math.PI/6,8,/all centers/,800,2.5],
 [/^One\./,/rotation can exchange/,5,2,6,2,2],
 [/gold vertex changes/,/Equivalent sites/,4,0,/labels must/,2,1],
 [/Five/,/Mirrors and other/,/D₄ₕ/,3,/plane containing/,3,/in-plane axis/],
 [/Zero/,/energy matching/,0.25,1,/sign flips/,1,/only removes/],
 [/square planar/,/Inversion/,/Square planar/,12,/opposite partners/,4,/matching labels/],
 [/stays fixed/,/two donor atoms/,4,12,12,2,2],
 [/Square planar/,/both have/,3,6,/180°/,18,12],
 [/rotation preserves/,/A sites are opposite/,2,0,/relative separation/,6,12],
 [/No two A/,/diameter/,/Meridional/,1,7,16,24],
 [/two e_g/,/weighted mean/,4000,1800,2700,8000,18000],
 [/upper orbital singly/,/More pairing/,0,10,4,1000,500],
 [/remains unchanged/,/Orbital contributions/,8,3,6,1,/distinct centers/],
 [/gap can change/,/two upper electrons separate/,4,6,12,0,6],
 [/insufficient/,/transition strength/,620,2,/hole in the valence/,2,/carrier density/],
 [/Frenkel/,/changes cancel/,18,4,2,4,7],
 [/between samples/,/isolate path/,2.25,10,/lower endpoint/,2,6],
 [/mobility could/,/mobility to be inferred/,.05,2,2,4,6]
];
test('All 18 Inorganic Chemistry cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U03-P03-')).sort(),[...ids].sort());
  A.equal(new Set(missions.map(m=>m.title)).size,24);
  A.equal(new Set(missions.map(m=>m.prediction.answer)).size,3);
  A.equal(new Set(missions.map(m=>m.reason.answer)).size,3);
  missions.forEach((m,i)=>{
    A.equal(m.id,ids[i]);A.equal(m.city,ids[i]);A.equal(m.subject,planet.name);
    A.equal(m.lines.length,4);
    for(const sentence of m.lines)A.ok(/^[a-zA-Z ,.?']+(?:’[a-zA-Z ,.?']+)*$/.test(sentence)&&[5,6,7,8].includes(sentence.split(' ').length),sentence);
    A.equal(new Set(m.trials.map(a=>JSON.stringify(a.values))).size,m.trials.length);
    A.ok(m.trials.length>=2);
    [m.prediction,m.reason,...m.guide,...m.transfer(0).questions,...m.advanced(0).questions].forEach((q,j)=>solution(q,first[i][j]));
  });
});
const integers=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
const near=(a,b)=>A.ok(Math.abs(a-b)<1e-9,a+' vs '+b);



// Independent orbital filling by exhaustive energy minimization. Every box
// may contain 0, 1 or 2 electrons. There are 3^5 possible occupations.
function ground(n,strong){
  const D=strong?18000:6000,P=12000;
  const candidates=integers(0,242).map(k=>k.toString(3).padStart(5,'0').split('').map(Number))
    .filter(set=>set.reduce((v,x)=>v+x,0)===n)
    .map(set=>({energy:D*(set[3]+set[4])+P*set.filter(x=>x===2).length,singles:set.filter(x=>x===1).length}));
  const energy=Math.min(...candidates.map(c=>c.energy));
  const best=candidates.filter(x=>x.energy===energy);
  A.ok(best.every(x=>x.singles===best[0].singles));
  return best[0];
}
const oracles=[
 (d,a,b)=>{A.equal(d.total,12+a-b);A.equal(d.ns+d.np,d.total-10);A.equal(d.np,Math.max(0,a-b));},
 (d,a,b)=>{A.equal(d.A[1],[8,11,13][a]);A.equal(d.B[1],[9,12][b]);A.equal(d.small,[['B','B'],['A','B'],['A','A']][a][b]);},
 (d,a,b)=>{A.equal(d.ox,[2,3,4,3][a]);near(d.q*d.x+d.oxygen*d.y,0);near(d.oxygen,[-2,-1.5,-1][b]);},
 (d,a,b)=>{A.equal(d.two,1+a);A.equal(d.three,2*b);near(d.avg*d.Fe,2*d.O);A.equal(2*d.two+3*d.three,2*d.O);},
 (d,a,b)=>A.equal(d.total,[1,2,4][a]*[1,8,27][b]),
 (d,a,b)=>{A.equal(d.N,[6,8,12][a]);near((2*d.d)**2,[4,3,2][a]*[300,400,500][b]**2);},
 (d,a,b)=>near(d.fill,Math.PI*[1/6,Math.sqrt(3)/8,Math.SQRT2/6][a]*[.512,.729,1][b]),
 (d,a,b)=>{A.equal(d.total,[1,2,1][a]+b+1);A.equal(d.faces,b+1);A.equal(d.corners,a===2?0:1);},
 (d,a,b)=>A.equal(d.correct,[[2,2,2,4],[2,0,2,4],[0,4,0,4],[4,4,4,4]][a][b]),
 (d,a,b)=>{A.equal(d.order,b?1:[3,4,6][a]);A.equal(d.group,b?'C₂ᵥ':['D₃ₕ','D₄ₕ','D₆ₕ'][a]);},
 (d,a,b)=>near(d.S,[[0,.25,.375],[0,-.25,-.375],[1,.75,.625]][a][b]),
 (d,a,b)=>A.equal(d.pass,['000','110','111','001'][a][b]==='1'),
 (d,a,b)=>{A.equal(d.mono,[6,4,2,0][a]);A.equal(d.charge,[-4,-2,0,2][a]+b);},
 (d,a,b)=>near(Math.cos(d.theta*Math.PI/180),a===0?-1/3:b===1?-1:0),
 (d,a,b)=>A.equal(d.trans,a===1),
 (d,a,b)=>{A.equal(new Set(d.indices).size,3);A.equal(d.opp,a===1||b===2);},
 (d,a,b)=>{A.equal(d.D,[[9000,13500,18000],[4000,6000,8000]][a][b]);near(d.high-d.low,d.D);
    A.equal(d.n,a?2:3);near(d.n*d.low+(5-d.n)*d.high,0);},
 (d,a,b)=>{const e=ground(4+a,b);A.equal(d.cost,e.energy);A.equal(d.singles,e.singles);
    A.equal(d.slots.reduce((x,y)=>x+y,0),4+a);A.equal(d.singles+2*d.pairs,4+a);},
 (d,a,b)=>{near(1+d.mu*d.mu,(1+a)**2);near(d.signal,[1,2,4][b]*d.mu**2);},
 (d,a,b)=>{A.equal(d.d,[4,5,6,7,8][a]);A.equal(d.singles,ground(d.d,b).singles);
    A.equal(d.singles,[[4,5,4,3,2],[2,1,0,1,2]][b][a]);},
 (d,a,b)=>near(d.delta,[1.2,1.8,2.4][b]-[1,1.5,2,2.5][a]),
 (d,a,b)=>{A.equal(d.inter,a?b+1:0);A.equal(d.total,a?24:22-2*b);A.equal(d.vac,d.inter+24-d.total);},
 (d,a,b)=>{A.equal(d.j,a+1);d.values.forEach((v,j)=>{
    if(j<=a)A.equal(v,0);
    else near((Math.log1p(-v)/[1,2,4][b])**2,.5*(j-a)-.25);
  });},
 (d,a,b)=>{A.equal(d.sigma,[16,16,8][a]);A.equal(d.n,[2,1,2][a]);near(1.6e-19*d.n*1e21*d.mu,d.sigma);}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 231 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,231);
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
      scenes.add(still.split('</defs>')[1].replace(/inorg\d+i/g,'key'));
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
