'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/mechanical-engineering.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[9].planets[0];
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
 [/Lift a 6/,/Several designs/,'Travel.',15,/Both conditions/,32,/Both conditions/],
 ['0.25 m.',/Weight depends/,0.2,.03,/It halves/, .31,/It halves/],
 ['100 mm.',/explicit dime/,150,36,/Keep the intended/,19.5,/Keep the intended/],
 [/Lift at least 6/,/same run/,/Yes, all/,20,/Passes all/,42,/Passes all/],
 ['It rises.',/beam has zero/,3,3,'Left.',12,'Left.'],
 [/Perpendicular/,/moment about/,2,2.5,'Clockwise.',12,'Clockwise.'],
 [/Yes, if their/,/Net force/,6,8,/Translation balances?/,15,/Translation balances?/],
 [/Add the two/,/sum must/,7,19,'Right.',21,'Right.'],
 ['It halves.',/divides length/,5,4,'Halve it.',.05,'Halve it.'],
 ['It halves.',/geometry can/,.25,50,'It stays fixed.',12,'It stays fixed.'],
 [/cyclic damage/,/survived at/,/No, the remaining/,100,/target outcome/,12,/target outcome/],
 [/Extension under/,'Extension.',.2,5,/Both limits/, .06,/Both limits/],
 [/More slowly/,/Equal power/,20,6,/Opposite direction/,34,/Opposite direction/],
 ['2r.',/direction of/,30,6,'It stays fixed.',16,'It stays fixed.'],
 ['It doubles.',/already covers/,1,5,'Negative.',36,'Negative.'],
 [/Available drum/,/platform may/,1.5,16,/Insufficient force/,5,/Insufficient force/],
 ['It halves.',/One complete/,3,3,'It stays fixed.',2,'It stays fixed.'],
 [/large steady/,/Viscous damping/,2,20,/No, nearby/,15,/No, nearby/],
 [/shrinking bound/,/system can/,3,10,/later peak/,42,/later peak/],
 [/Steady forced/,/tolerance band/,/Time fails/,5.5,/Vibration alone/,46,/Vibration alone/],
 [/Narrowest slot/,/No, the tolerance/,0,15,/Positive clearance/,54,/Positive clearance/],
 [/rises by 21/,/express change/,9,13,'The increase.',64,'The increase.'],
 [/No, recurring/,/Service delivered/,120,76,'A.',5,'A.'],
 [/Both minimum/,/extreme dimen/,.3,9,/Only the tight/,35,/Only the tight/]
];
test('All 18 Mechanical Engineering cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U10-P01-')).sort(),[...ids].sort());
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
// Derive readings from independent equilibrium, energy or geometry checks.
function near(x,y,tol=.00051){A.ok(Math.abs(parseFloat(x)-y)<tol,x+' vs '+y);}
const pass=ok=>ok?'Pass':'Miss';
const oracles=[
 (r,a,b)=>A.equal(r[2],pass(a&&b)),
 (r,a,b)=>near(r[2],.1*2**(a-b)),
 (r,a,b)=>near(r[2],(80+40*a)/2**b),
 (r,a,b)=>A.equal(r[3],pass(a!==2&&b>=a+1)),
 (r,a,b)=>{near(r[1],(a+1)*(3-b));near(r[2],(a+1)*(1+b));},
 (r,a,b)=>near(r[1],(1-a)*2*(b+1)),
 (r,a,b)=>near(r[1],a*3*(b+1)),
 (r,a,b)=>{near(4*parseFloat(r[1]),12*(a+1)+4*(b+1));near(parseFloat(r[1])+parseFloat(r[2]),4*(a+b+2));},
 (r,a,b)=>{near(r[0],10*(a+1)/(b+1));near(r[1],.01*(a+1)/(b+1),.00000051);},
 (r,a,b)=>near(r[1],.25*2**(a-b)),
 (r,a,b)=>A.equal(r[2],['Observed through target','Unknown beyond record','Failed earlier'][[[0,0,1],[0,0,2],[0,2,2]][a][b]]),
 (r,a,b)=>{near(r[3],500*(b+1)/[1000,2500,5000][a]);A.equal(r[4],pass(b===0||(a===2&&b===1)));},
 (r,a,b)=>{near(r[1],30*(b+1)/(a+1));near(parseFloat(r[1])*parseFloat(r[3]),60*(b+1));},
 (r,a,b)=>{const theta=Math.PI*[0,1/3,.5,2/3,1][b],radius=10*(a+1);near(Math.hypot(parseFloat(r[1])-radius*Math.cos(theta),radius*Math.sin(theta)),80,.0051);near(r[2],2*radius);},
 (r,a,b)=>{near(r[0],.2*2**(a+b));near(r[1],10*parseFloat(r[0]));},
 (r,a,b)=>{near(r[0],.1/2**a);near(r[1],.8*(b+1)/2**a);near(r[2],15*2**a);near(r[3],4*(b+1));A.equal(r[4],pass(a<2&&12*(b+1)<=15*2**a));},
 (r,a,b)=>near(r[0],2*(b+1)/(a+1)),
 (r,a,b)=>{const x=(a+1)/2;near(r[1],1/Math.hypot(1-x*x,.2*2**b*x));},
 (r,a,b)=>near(r[1],10*Math.exp(-.25*2**(a+b))),
 (r,a,b)=>A.equal(r[4],pass(a===[1,0,2][b])),
 (r,a,b)=>{near(r[2],.4+.3*a-.2*b);near(r[3],.2+.15*a-.1*b);},
 (r,a,b)=>{near(r[3],[-19,10.25,21][b]);near(r[2],[10,20,40][a]**2*[.9,1.05,1.1][b]**2);},
 (r,a,b)=>{near(r[0],40+20*(2+2*a));near(r[1],80+(5+5*b)*(2+2*a));},
 (r,a,b)=>{const gaps=[-100,100].flatMap(u=>[-100,100].map(v=>500+100*a+u-v*(1+b)));
   const lo=Math.min(...gaps),hi=Math.max(...gaps);near(r[1],lo/1000);near(r[2],hi/1000);
   A.equal(r[3],['Pass','Tight edge fails','Loose edge fails','Both edges fail'][(lo<300?1:0)+(hi>900?2:0)]);}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 228 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,228);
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
      scenes.add(still.split('</defs>')[1].replace(/virtualMech\d+i/g,'key'));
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
test('The pin stays on a rigid rod and drum power balances even on infeasible requests',()=>{
 for(const v of all(missions[13])){
   const {r,x,theta}=missions[13].experiment(v).model;
   near(Math.hypot(x-r*Math.cos(theta),r*Math.sin(theta)),80,1e-10);
   A.ok(x>r*Math.cos(theta));
 }
 for(const v of all(missions[15])){
   const m=missions[15].experiment(v),{speed,effort,W}=m.model;
   near(2*effort*.75,W*speed,1e-10);
   near(speed*parseFloat(m.rows[2][1]),1.5,1e-10);
   near(2*effort/speed-W,parseFloat(m.rows[3][1]),1e-10);
 }
});
test('Verify all six capital assessments from 2,304 printed cases',()=>{
 const numbers=s=>s.replaceAll(',','').match(/\d+(?:\.\d+)?/g).map(Number);
 for(const phase of ['transfer','advanced'])for(let i=0;i<192;i++){
   const hard=phase==='advanced',at=k=>missions[4*k-1][phase](i);
   const brief=at(1),[required,distance,duration,load,h,time]=numbers(brief.scene);
   A.ok(h>=distance);
   solution(brief.questions[0],(hard?2:1)*h/time);
   solution(brief.questions[1],load<required?/Misses only load/:time>duration?/Misses only time/:/Passes all/);
   const beam=at(2),[span,x,y,u,v]=numbers(beam.scene);
   const left=(x*(span-u)+y*(span-v))/span,right=x+y-left;
   solution(beam.questions[0],hard?left:right);
   solution(beam.questions[1],left===right?'They are equal.':left>right?'Left.':'Right.');
   const link=at(3),[length,area,modulus,force,upper,extension]=numbers(link.scene);
   const stress=force/area,stretch=length*force/(area*modulus);
   solution(link.questions[0],hard?stretch:stress);
   solution(link.questions[1],stress>upper?/Only stress/:stretch>extension?/Only extension/:/Both limits/);
   const hoist=at(4),[,capacity,speed,weight,target,efficiency]=numbers(hoist.scene);
   const useful=2*weight,input=useful/efficiency;
   solution(hoist.questions[0],hard?input-useful:useful);
   solution(hoist.questions[1],capacity<weight?/Insufficient force/:speed<target?/Insufficient speed/:/Both constraints/);
   const motion=at(5),[height,limit,reading,settled]=numbers(motion.scene);
   solution(motion.questions[0],hard?2*settled:reading/2);
   solution(motion.questions[1],reading>height?/Vibration alone/:settled>limit?/Settling time alone/:/Both pass/);
   const fit=at(6),[delta,center,low,high]=numbers(fit.scene);
   const allGaps=[delta,-delta].flatMap(a=>[-delta,delta].map(b=>center+a-b));
   const lo=Math.min(...allGaps),hi=Math.max(...allGaps);
   solution(fit.questions[0],hard?hi:lo);solution(fit.questions[1],lo<low?/Only the tight/:hi>high?/Only the loose/:/Both edges/);
 }
});
