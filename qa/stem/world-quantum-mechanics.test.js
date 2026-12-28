'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/quantum-mechanics.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[1].planets[5];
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
 [/no photoemission/,/Energy per photon/,0.9,1,5,2,4],
 [/larger energy gap/,/differences stay/,310,620,/matching photon/,4,/Shorter than either/],
 [/Closer to the center/,/localized/,0.5,4,2,1,2],
 [/different mean/i,/fluctuate/,4,4,/No electrons/,2,/depends on yield/],
 [/unchanged/,/vector sum/,25,25,/stays fixed/,25,75],
 [/cancel/,/orthogonal/,50,8,4,.6,/share a cosine/],
 [/^The second\./,/sum of squared/,20,5,1,4,/only squared lengths/],
 [/varies/,/checks normalization/,32,3,8,3,1],
 [/Neither/,/Multiplying both/,0,50,/every projection/,0,100],
 [/length can change/,/Dot the input/,2,1.2,.08,14.5,/diagonal averages/],
 [/Only \+1 or −1/,/one eigenspace/,100,2,/mean lies between/,3,1.5],
 [/stay fixed/,/projection amplitude/,25,3,9,18,/projection changes sign/],
 [/unchanged/,/relative phase/,0,3,/No relative-phase/,3,6],
 [/zero function/,/position probability/,3,1,4,2,1],
 [/decreases/,/original energy/,/One decay length/,18,/elastic scattering/,2,/drops terms/],
 [/narrower/,/gaps grow/,4,12,3,1,1],
 [/equal probability/,/half angle/,25,2,6,3,/both preparations/],
 [/One vector with different/,/preserves all/,2,8,/do not commute/,6,/identity commutators/],
 [/may exceed/,/same initial/,0.8,0.8,8,4,2.4],
 [/split equally/,/joint probabilities/,62.5,20,2,48,3],
 [/Four/,/statistically independent/,37.5,2,6,4,/joint mean differs/],
 [/rank two/,/classical mixture/,0.5,0.5,/nonzero/,25,/row is a multiple/],
 [/interference term vanishes/,/phase averaging/,75,10,6,.25,.53125],
 [/correlation can differ/,/relative phase/,50,6,/always-matching model is excluded/,25,/both components/]
];
test('All 18 Quantum Mechanics cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U02-P06-')).sort(),[...ids].sort());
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



// The deterministic sampler has a separate exact-integer implementation here.
// Test a phase by recombining complex path contributions rather than using
// the trigonometric probability expression from the lesson.
const sq=x=>x*x,rad=d=>d*Math.PI/180;
const port=d=>sq(.5+.5*Math.cos(rad(d)))+sq(.5*Math.sin(rad(d)));
function sample(n,p,seed){
  let s=BigInt(seed);
  return Array.from({length:n},()=>{
    s=(1664525n*s+1013904223n)%(1n<<32n);
    return +(Number(s)<(2**32)*p);
  });
}
function integrateQuarter(n){
  // Midpoint quadrature in fractions of the full length.
  let area=0;
  for(let j=0;j<32768;j++)area+=sq(Math.sin(n*Math.PI*(j+.5)/131072))/65536;
  return area;
}
const angles=[0,60,90,120,180];
const oracles=[
 (d,a,b)=>{A.equal(d.count,a?[6,12,24][b]:0);if(!a)A.equal(d.K,null);else near(d.K,[0,.3,.9,1.5][a]);},
 (d,a,b)=>{near(d.gap,2+a-b);near(d.wavelength*d.gap,1240);},
 (d,a,b)=>{near(d.L*d.p,1);near(Math.sin(d.theta)*(b+2),d.L);},
 (d,a,b)=>{near(d.E*d.n,24*2**b);near(d.counts,[0,0,4,3][a]*2**b);near(d.bulk,4*2**b);},
 (d,a,b)=>{near(d.x,[1,0,-1,0][b]*(a+1)/4);near(d.y,[0,1,0,-1][b]*(a+1)/4);near(d.p,[1,4,9,16][a]/16);},
 (d,a,b)=>near(d.A,b?.5:port(45*a)),
 (d,a,b)=>{near(d.total,[1,4,9,16][a]+[1,4,9][b]);near(d.p*d.total,sq(1+a));},
 (d,a,b)=>{const N=[16,64,256][b],p=port(45*a);
   near(d.prob,p);A.equal(d.count,sample(N,p,131+337*a).filter(Boolean).length);
   near(d.rate,d.count/N);A.equal(d.points[0].count,N);A.equal(d.points[4].count,0);},
 (d,a,b)=>{const n=1+a;near(d.first,sq(n)/(1+sq(n)));near(d.plus,.5+[1,-1,0][b]*n/(1+sq(n)));},
 (d,a,b)=>{near(d.avg,[[0,1,2],[0,-1,-1],[.96,-.28,.08]][a][b]);near(d.norm,b===2?[2,1,Math.sqrt(2.08)][a]:1);},
 (d,a,b)=>{const u=[[1,0,.5,.5],[.5,.5,1,0]][b][a];near(d.plus,u);near(d.mean,u-(1-u));},
 (d,a,b)=>{const [u,v]=[a,b].map(i=>rad([0,30,45,60,90][i]));near(d.p,sq(Math.cos(u)*Math.cos(v)+Math.sin(u)*Math.sin(v)));},
 (d,a,b)=>near(d.p,port(-360*(a+1)*b/8)),
 (d,a,b)=>{near(d.E,[1,4,9,16][a]/[1,4,9][b]);near(d.prob,integrateQuarter(a+1));},
 (d,a,b)=>{const r=[.25,.5,.75][a],w=[.5,1,2,3][b],mismatch=(2*r-1)/(2*Math.sqrt(r-r*r));
   near(1/d.T,sq(Math.cosh(w))+sq(mismatch*Math.sinh(w)));A.ok(d.T>0&&d.T<1);},
 (d,a,b)=>{near(d.A,sq(a+2)-sq(a+1));near(d.B,d.A/[1,2.25,4,9][b]);},
 (d,a,b)=>near(d.p,sq(Math.cos(rad((b?180:0)-angles[a])/2))),
 (d,a,b)=>{const [x,y]=[[1,0],[0,1],[.6,.8]][a];
   near(d.diff[0],[-2*y,2*y,0][b]);near(d.diff[1],[2*x,-2*x,0][b]);},
 (d,a,b)=>{near(sq(d.x)+sq(d.y)+sq(d.z),1);near(d.y,[0,.6,.8][b]);
   near(sq(d.product),sq(d.y)+sq(d.x*d.z));A.ok(d.product+1e-9>=Math.abs(d.y));},
 (d,a,b)=>{const p=[1,.75,.5,.25][a];near(d.keep,b===1?p:1);
    near(d.joint,[[1,.625,.5,.625][a],p*p,1][b]);near(d.conditional*d.keep,d.joint);},
 (d,a,b)=>{const [u,v,x,y]=d.cells;near(u+v,(a+1)/4);near(u+x,(b+1)/4);near(u*y,v*x);near(u+v+x+y,1);},
 (d,a,b)=>{near(d.purity,[1,.625,.5,.625,1][a]);near(2*sq(d.det)+d.purity,1);near(d.cells[b],a/4);near(d.cells[3-b],1-a/4);},
 (d,a,b)=>{near(d.p,.5+a/4*([1,.5,0,.5][b]-.5));near(d.purity,sq(.5+a/8)+sq(.5-a/8));},
 (d,a,b)=>{const eq=[[1,1,.5],[1,0,.5],[1,.5,.5]][a][b];
   near(d.match,eq);near(d.left,.5);near(d.right,.5);near(d.expected[0]+d.expected[3],eq);
   const coin=sample(64,.5,510+a*9+b),match=sample(64,eq,11039+a*71+b),table=[0,0,0,0];
   for(let k=0;k<64;k++)table[coin[k]?(match[k]?3:2):(match[k]?0:1)]++;
   A.deepEqual(d.cells,table);A.equal(d.agree,table[0]+table[3]);}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 308 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,308);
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
      scenes.add(still.split('</defs>')[1].replace(/quanta\d+i/g,'key'));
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
