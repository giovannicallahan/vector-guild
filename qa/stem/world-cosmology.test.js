'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/cosmology.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[8].planets[3];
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
 [/distance light/,/signal has/,14,493,/earlier state/,508,/earlier state/],
 [/Twice as far/,/independent distance/,36,20,/share the anchor/,24.2,/share the anchor/],
 [/Elapsed cosmic/,/Both intervals/,10,13000,/No, it formed/,801,/No, it formed/],
 [/source as it/,/formed after/,3,800,/No, later evolution/,901,/No, later evolution/],
 ['One.',/Expansion multiplies/,.5,.2,/grows by the same/,726,/grows by the same/],
 [/None, each sees/,/Local dynamics/,6,8,/differences are unchanged/,15,/differences are unchanged/],
 [/Doubles it/,/Local motions/,1300,12,'Above.',1.3,'Above.'],
 [/greater distance/,/ideal local/,72,60.24,'Higher.',60.52,'Higher.'],
 [/exceeds 180/,/arbitrary bends/,30,.5,'Positive.',1.2,'Positive.'],
 [/Angular diameter/,/Flux includes/,400,200,/Luminosity distance/,404,/Luminosity distance/],
 [/No, the particle/,/local light speed/,28,14,/Between Hubble/,3.55,/Between Hubble/],
 [/redshift/,/Physical transverse/,600,120,/definitions differ/,363,/definitions differ/],
 [/It falls/,/local energy/,15,18,/stretch/,12,/stretch/],
 ['Four.',/helium-four nucleus/,16,3,/Fraction of nucleon/,48,/Fraction of nucleon/],
 [/Fewer free electrons/,/epoch when/,10,12,/Raise it/,14,/Raise it/],
 [/primordial light/,/distinct epochs/,/microwave background/,1000,/Primordial abundance/,1502.62,/Primordial abundance/],
 [/equals the mean/,/background density/,.5,1,/stays constant/,253,/stays constant/],
 [/contrast doubles/,/small contrast/,.03,20,/No, the linear/,18,/No, the linear/],
 [/Only which cells/,/which retained/,4,16,'Yes.',6,'Yes.'],
 [/isolate their/,/absolute residuals/,2,12,'B.',6,'B.'],
 [/No, the component/,/expansion rate can change/,8,320,/Shortens it/,7317.07,/Shortens it/],
 [/cooler than/,/Visual contrast/,50,15,/negative residual/,3,/negative residual/],
 [/distance doubles/,/Intrinsic power/,6,3,/Too large/,12,/Too large/],
 [/calibration and scale/,/adds information/, .25,5,/independently calibrated ruler/,14,/independently calibrated ruler/]
];
test('All 18 Cosmology cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U09-P04-')).sort(),[...ids].sort());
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
function near(x,y,tol=1e-7){A.ok(Math.abs(parseFloat(x)-y)<tol,x+' vs '+y);}
// Independent change of integration variable from redshift to scale factor.
// Eight-point Gauss-Legendre quadrature on four panels.
function mixed(z,H){
  const X=[.1834346424956498,.525532409916329,.7966664774136267,.9602898564975363];
  const W=[.362683783378362,.3137066458778873,.2223810344533745,.1012285362903763];
  const start=1/(1+z),h=(1-start)/8;
  let total=0;
  for(let panel=0;panel<4;panel++)for(let j=0;j<4;j++)for(const sign of [-1,1]){
    const a=start+h*(2*panel+1+sign*X[j]);
    total+=W[j]/Math.sqrt(.3*a+.7*a**4);
  }
  return 300000/H*h*total;
}
const oracles=[
 (r,a,b)=>near(r[1],10+5*b-2**(a+1)),
 (r,a,b)=>near(r[2],10*2**a*(b+1)),
 (r,a,b)=>near(r[2],7+2*b-2*a),
 (r,a,b)=>near(r[2],9-a-3*b),
 (r,a,b)=>{near(r[1],(4+a)*[150,200,300][b]);near(r[2],[.5,1,2][b]);},
 (r,a,b)=>{near(r[0],a);near(r[2],2+b);near(r[3],4+b*2);},
 (r,a,b)=>near(r[2],70+20*(b-1)/2**a),
 (r,a,b)=>near(r[2],70+(a+1)*(b-1)),
 (r,a,b)=>near(r[1],180+(b+1)*[15,0,-15][a]),
 (r,a,b)=>{near(r[0],[400,300,200][b]*2**a);near(r[2],[2.25,4,9][b]);},
 (r,a,b)=>{near(r[2],3*(6+2*a));A.equal(r[4],b===2?'No':'Yes');},
 (r,a,b)=>near(r[2],[1600,900,400][a]*(1+b)),
 (r,a,b)=>near(r[1],[2.725,3,4][b]*[2,5,10][a]),
 (r,a,b)=>{near(r[1],1+b);near(r[2],(1+b)*(12+2*a));near(r[3],2/(8+a),.000051);near(r[4],1/(13+2*a),.000051);},
 (r,a,b)=>near(r[1],(1+b)*[2,4,8][a]),
 (r,a,b)=>{const names=['Light nuclei','Last scattering','Later galaxies'];A.equal(r[2],names[Math.min(a,(1+a+b)%3)]);A.equal(r[3],names[Math.max(a,(1+a+b)%3)]);},
 (r,a,b)=>near(r[2],2**(a-b)-1),
 (r,a,b)=>near(r[2],.004*2**(a+b)),
 (r,a,b)=>{A.equal(+r[1],[[5,5,2],[5,4,2],[5,5,5]][a][b]);A.equal(r[2],+r[1]===5?'Connected':'Interrupted');},
 (r,a,b)=>A.equal(r[2],b===a?'Tie':b<a?'B':'A'),
 (r,a,b)=>{const z=[.5,1,2,3][a],H=[60,70,80][b],E=600000/H*(1-1/Math.sqrt(1+z)),L=mixed(z,H);[E,L,L-E].forEach((value,k)=>A.equal(parseFloat(r[k]),+value.toFixed(2)));},
 (r,a,b)=>{near(r[2],2.725+[-70,20,70][a]*1e-6);near(r[3],2**b);},
 (r,a,b)=>near(r[2],2**(a+b)),
 (r,a,b)=>{near(r[1],[1,.64,.25][b]*[1,1.5625,4][a],.000051);A.equal(r[3],a===b?'Yes':'No');}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 216 control states have an independent calculation and a different illustrated readout within each mission',()=>{
  let count=0;
  missions.forEach((m,i)=>{
    const set=new Set();
    for(const values of all(m)){
      const data=m.experiment(values);
      A.ok(data.note&&data.ready&&data.task&&data.rows.length>1);
      oracles[i](data.rows.map(row=>row[1]),...Object.values(values));
      const svg=m.draw({mode:'experiment',data,values,time:16});
      frame(svg);set.add(svg);count++;
      A.equal(svg,m.draw({mode:'experiment',values,motion:false}));
    }
    A.equal(set.size,all(m).length,m.id);
  });
  A.equal(count,216);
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
      scenes.add(still.split('</defs>')[1].replace(/cosmosLab\d+i/g,'key'));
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
test('No adjacent complete answer set repeats over a full case cycle',()=>{
  for (const m of missions)for(const phase of ['transfer','advanced']){
    let previous;
    for(let i=0;i<=192;i++){
      const keys=m[phase](i).questions.map(answers);
      A.notDeepEqual(keys,previous,m.id+' '+phase+' '+i);
      previous=keys;
    }
  }
});
test('Check all six capital assessments from 2,304 printed cases',()=>{
  const numbers=s=>s.replaceAll(',','').match(/\d+(?:\.\d+)?/g).map(Number);
  for(const phase of ['transfer','advanced'])for(let i=0;i<192;i++){
   const hard=phase==='advanced',at=k=>missions[4*k-1][phase](i);
   const ancient=at(1),[born,now,look]=numbers(ancient.scene);
   solution(ancient.questions[0],now-look-born+(hard?100:0));solution(ancient.questions[1],/No, later evolution/);
   const fit=at(2),[x,y,v,w,input]=numbers(fit.scene);
   const a=hard?x*input:v,b=hard?w+v-x*input:w;
   solution(fit.questions[0],(x*a+y*b)/(x*x+y*y));solution(fit.questions[1],v>x*input?'Higher.':'Lower.');
   const dual=at(3),[z,L,one,angle]=numbers(dual.scene),ruler=L/(1+z)**2;
   solution(dual.questions[0],(hard?L-ruler:ruler)*angle);solution(dual.questions[1],/definitions differ/);
   const early=at(4),[last,first,next]=numbers(early.scene);
   solution(early.questions[0],+(next-(hard?last:first)).toFixed(2));solution(early.questions[1],early.questions[1].ask.includes('last scattering')?/microwave/:/Primordial/);
   const growth=at(5),[seed,target]=numbers(growth.scene);
   const errA=Math.abs(4*seed-target),errB=Math.abs(2*seed-target);
   solution(growth.questions[0],hard?Math.min(errA,errB):2*seed);solution(growth.questions[1],errA===errB?'Tie.':errA<errB?'A.':'B.');
   const scales=at(6),[,lum,h,t]=numbers(scales.scene);
   solution(scales.questions[0],hard?h*t:lum/h**2);solution(scales.questions[1],/independently calibrated/);
  }
});
test('Both background curves have common scale dependence and positive mixed-model separation',()=>{
  const subject=missions[20];
  for(let a=0;a<4;a++){
    const runs=integers(0,2).map(b=>subject.experiment({a,b}).model);
    for(const {x,y,H} of runs){A.ok(y>x);near(x*H,runs[0].x*60,1e-6);near(y*H,runs[0].y*60,1e-6);}
  }
});
