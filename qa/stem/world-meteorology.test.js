'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/meteorology.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[10].planets[1];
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
 ['5 K.',/same offset/,18,6.3,'Same.',45.68,'Same.'],
 ['None.',/decreases with height/,100800,.3,'Rising.',1000.62,'Rising.'],
 ['It falls.','Yes.',50,40,/larger saturation/,20.1,/larger saturation/],
 ['12:00.',/No, a reading/,1005,991.26,'Pressure only.',.22,'Pressure only.'],
 ['7 °C.',/vapor pressure/,7,3.1,'Yes.',24.8,'Yes.'],
 [/Some vapor/,/Dry air mass/,3,5.2,/stayed fixed/,10.6,/stayed fixed/],
 [/narrows by 8/,/Saturation here/,1.5,.65,'Yes.',.33,'Yes.'],
 [/cooled more slowly/,/Retained droplets/,35,26.1,/Above the summit/,4,/Above the summit/],
 ['6 °C/km.',/smaller layer/,5,4,'Neither.',6.02,'Neither.'],
 ['Less dense.',/Water vapor/,'Zero.',.4,'Upward.',.0273,'Upward.'],
 [/Restoring, downward/,/Condensation changes/,/Return downward/,27.5,'Stable.',28.48,'Stable.'],
 [/increases by 2/,/colder parcel/,12,20.9,'Warmer.',21.6,'Warmer.'],
 ['It doubles.',/Toward lower/,2,1,'East.',3.075,'East.'],
 ['East.',/perpendicular/,'North.',.5,'South.',1.02,'South.'],
 [/Flow toward low/,/All of it/,6,3.2,/Toward lower/,1.64,/Toward lower/],
 [/Pressure and Coriolis/,/Surface drag/,'North.',2.46,'East.',6.08,'East.'],
 [/Higher dew/,/Travel over/,'B.',4.5,'A.',6.6,'A.'],
 ['Cold front.',/direction of advance/,'Warm front.',3,'Cold.',1.55,'Cold.'],
 [/Counterclockwise/,/changes sign/,'West.',12,'North.',15.1,'North.'],
 [/Temperature and dew/,/no observations/,'B–C.',7.1,'A–B.',14.4,'A–B.'],
 ['4 mm.',/Local extremes/,5,3.2,/stays unchanged/,4.95,/stays unchanged/],
 ['60%.',/Members can share/,35,12,/Yes, it would fall/,87.8,/Yes, it would fall/],
 ['0.04.',/Weather difficulty/,.09,.0892,/0.2 forecast/,.5896,/0.2 forecast/],
 [/Too high in/,/Sampling variation/,10,4.2,/Too high in/,2.15,/Too high in/]
];
test('All 18 Meteorology cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U11-P02-')).sort(),[...ids].sort());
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
// Fixtures from Python Decimal at 45 significant digits, rounded to 1e-9 hPa.
const es={"2":7.058306654,"6":9.348200937,"8":10.722256697,"10":12.271695994,"12":14.015392704,"16":18.169308431,"18":20.625840499,"20":23.369471234,"22":26.428285124,"28":37.81003312,"30":42.455754429,"-4":4.550054584};
const ratio=t=>622/(1000/es[t]-1);
const near=(x,v,tol=1e-7)=>A.ok(Math.abs(parseFloat(x)-v)<tol,x+' vs '+v);
const dirs=['North','East','South','West'];
const oracles=[
 (r,a,b)=>{near(r[1],32+9*(7+5*a+3*b)/5);near(r[2],9*(2+3*b)/5);},
 (r,a,b)=>near(r[1],(99+a)*[1000,1,10][b]),
 (r,a,b)=>near(r[1],100*[5,8,10][b]/es[10+10*a],.051),
 (r,a,b)=>A.equal(r[2],a===1&&b===1?'Pass':'Miss'),
 (r,a,b)=>near(r[2],100*es[8+4*a]/es[[22,20,16][b]],.051),
 (r,a,b)=>{const d=12+4*a,t=8+4*b;near(r[1],ratio(Math.min(t,d)),.00501);near(r[2],Math.max(0,ratio(d)-ratio(t)),.00501);},
 (r,a,b)=>A.equal(r[1],a<=b?'Yes':'No'),
 (r,a,b)=>{near(r[1],[[22,16,10],[22,12,6],[22,12,2]][a][b]);near(r[4],32+4*Math.max(0,b-a));},
 (r,a,b)=>near(r[2],([8,4,-2][a]+9-4*b)/2),
 (r,a,b)=>{const ratio=(285+5*a)/(282+5*a+3*b);near(r[1],ratio,.000051);near(r[2],9.81*(1/ratio-1),.00051);},
 (r,a,b)=>near(r[2],[-4,0,2][a]*(b+1)/2),
 (r,a,b)=>near(r[2],[8,4,0][a]-[12,3,6][b]),
 (r,a,b)=>near(r[1],2*(a+1)/2**b),
 (r,a,b)=>A.equal(r[2],b===2?'None':dirs[(a+(b?3:1))%4]),
 (r,a,b)=>{const G=10+5*a,u=parseFloat(r[0]),v=parseFloat(r[1]);near(u+b/2*v,G);near(u*v, u*u*b/2);near(r[2],Math.sqrt(G*u),.00501);},
 (r,a,b)=>{A.equal(r[0],dirs[(a+1)%4]);const theta=Math.atan([.25,.5,1][b]);near(r[1],20*Math.cos(theta)**2,.00501);near(r[2],10*Math.sin(2*theta),.00501);},
 (r,a,b)=>{const t=10+10*b;near(r[3],100*es[t-[14,2,8][a]]/es[t],.051);},
 (r,a,b)=>{A.equal(r[0],['Cold','Warm','Stationary'][a]);A.equal(r[1],['Warm','Transition','Cool'][b]);},
 (r,a,b)=>{A.equal(r[1],dirs[(b+(a?1:3))%4]);A.equal(r[2],dirs[(b+2)%4]);},
 (r,a,b)=>{A.equal(r[3],['A–B','B–C','C–D'][a]);near(r[4],45/2**b);},
 (r,a,b)=>{near(r[2],[[12,12,6],[12,12,6],[12,6,3]][a][b]);near(r[3],3);},
 (r,a,b)=>near(r[2],[[80,80,90],[60,70,80],[20,20,30]][a][b]),
 (r,a,b)=>near(r[2],[[.16,.34,.52],[.25,.25,.25],[.52,.34,.16]][a][b]),
 (r,a,b)=>near(r[2],30*(b-a))
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 221 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,221);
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
      scenes.add(still.split('</defs>')[1].replace(/weatherLab\d+i/g,'key'));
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
test('Resolve all 2,304 capital cases directly from station and forecast records',()=>{
 const nums=s=>s.match(/\d+(?:\.\d+)?/g).map(Number);
 const rounded=x=>+x.toFixed(5);
 for(const phase of ['transfer','advanced'])for(let i=0;i<192;i++){
   const hard=phase==='advanced',at=k=>missions[4*k-1][phase](i);
   const clock=at(1),[utc,hpa,local,z,raw]=nums(clock.scene),sameTime=local-z===utc,samePressure=Math.round(hpa*100)===raw;
   solution(clock.questions[0],hard?rounded(Math.abs(raw*.01-hpa)):raw/100);
   solution(clock.questions[1],sameTime?'Pressure only.':samePressure?'Time only.':'Time and pressure.');
   const hill=at(2),[start,gap,h,close,dry,wet,down]=nums(hill.scene);
   const left=rounded(gap-h*close),extra=Math.max(0,-left/close);
   solution(hill.questions[0],rounded(hard?h*down:start-dry*h+(dry-wet)*extra));
   solution(hill.questions[1],left>0?/Above the summit/:left<0?/Below the summit/:/Exactly/);
   const parcel=at(3),[base,lower,upper,cold,mild,air]=nums(parcel.scene);
   const original=rounded(base-lower*cold-upper*mild);
   solution(parcel.questions[0],rounded(original+(hard?.2*(cold-mild):0)));
   solution(parcel.questions[1],original===air?'Equal.':original>air?'Warmer.':'Cooler.');
   const wind=at(4),[G,u,v]=nums(wind.scene),s=Math.hypot(u,v);
   solution(wind.questions[0],+(hard?s:G-s).toFixed(2));solution(wind.questions[1],wind.scene.includes('north')?'East.':'West.');
   const map=at(5),[distance,...T]=nums(map.scene),gradient=T.slice(1).map((x,j)=>T[j]-x),largest=Math.max(...gradient);
   solution(map.questions[0],rounded(hard?largest*100/distance:largest));
   solution(map.questions[1],['A–B.','B–C.','C–D.'][gradient.indexOf(largest)]);
   const dates=at(6),[N,p,a,b]=nums(dates.scene),observed=hard?50*(a+b)/N:100*a/N;
   solution(dates.questions[0],rounded(Math.abs(p-observed)));
   solution(dates.questions[1],100*a<N*p?/Too high/:/Too low/);
 }
});
test('Compare Brier keys with 384 explicit 500-date scoring loops',()=>{
 for(const phase of ['transfer','advanced'])for(let i=0;i<192;i++){
   const q=missions[22][phase](i),[a,b,n,wet]=q.scene.match(/\d+(?:\.\d+)?/g).map(Number);
   const scores=[a,b].map(p=>{let total=0;for(let j=0;j<n;j++){const error=(j<wet?1:0)-p;total+=error*error;}return total/n;});
   solution(q.questions[0],+scores[phase==='transfer'?0:1].toFixed(5));
   solution(q.questions[1],scores[0]<scores[1]?/0.2 forecast/:/0.8 forecast/);
 }
});
