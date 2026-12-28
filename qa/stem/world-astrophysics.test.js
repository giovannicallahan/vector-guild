'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/astrophysics.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[8].planets[2];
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
 [/farther/,/Angle constrains/,6,4,'Halve.',5,'Halve.'],
 [/excursion is 2p/,/same baseline/,50,200,/Greater distance/,333.33,/Greater distance/],
 [/Net count rate/,/contributes counts/,40,8,/Overestimate/,20,/Overestimate/],
 [/smaller angle/,/reciprocal/,20,100,/Toward the far/,60.61,/Toward the far/],
 [/shorter wavelengths/,/spectrum per unit/, .5,36225,'Lower.',65863.64,'Lower.'],
 [/One quarter/,/Optical depth/,2,5,'Halves it.',6,'Halves it.'],
 [/Yes, if its source/,/slab can contribute/,8,20,/Brightness rises/,27.5,/Brightness rises/],
 [/ratio falls/,/unknown dust/,.5,2,'They agree.',56,'They agree.'],
 [/Away along/,/transverse motion/,100,10,'Receding.',110,'Receding.'],
 [/Zero/,/larger orbit/,40,8,'Approaching.',4.5,'Approaching.'],
 [/Twice as large/,/relation concerns/,9,10,/No, time behavior/,6,/No, time behavior/],
 [/observed orbital/,/orbital radii/,8,24,/Edge on/,28,/Edge on/],
 [/Efficiency and/,/Radiated fraction/,9,36,/Halves it/,5,/Halves it/],
 [/A smaller radius/,/No, angular/,12,9,/Halves it/,4,/Halves it/],
 [/could be faster/,/Light-travel delay/,900000,1200000,/constrains/,750000,/constrains/],
 [/observer sees a longer/,/strongly beamed/,6,1200000,/conditional size/,1500000,/conditional size/],
 [/Yes, a tilted/,/intrinsically circular/,6,4,/outer geometry/,2.5,/outer geometry/],
 [/Circular speed times sin/,/Every circular/,150,40,/at least/,63,/at least/],
 [/Four times as much/,/affects the angle/,4,12.5,/Projected mass/,9,/Projected mass/],
 [/four times larger/,/No, also check/,10,20,/exceeds/,18,/exceeds/],
 [/Detection completeness/,/no count information/,24,16,/detections can fluctuate/,15,/detections can fluctuate/],
 [/Four times as lum/,/geometric distance/,4,4,/second/,80,/second/],
 [/smaller uncertainty/,/closer weighted/,5,18,'A.',36,'A.'],
 [/observable where/,/Some possible/,50,24,/intervals are disjoint/,54,/intervals are disjoint/]
];
test('All 18 Astrophysics cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U09-P03-')).sort(),[...ids].sort());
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
function near(x,y,tol=1e-7){A.ok(Math.abs(parseFloat(x)-y)<=tol,x+' vs '+y);}
const incl=[0,Math.PI/6,Math.PI/3,Math.PI/2];
const sines=[1,.5,Math.sin(Math.PI/3)];
const AU=149597870700,year=365.25*86400,pc=AU*648000/Math.PI,mu=1.3271244e20;
const oracles=[
 (r,a,b)=>near(r[2],2**(a+b-1)),
 (r,a,b)=>{near(r[3],20/(2**a));A.equal(r[1],['','-','±'][b]+50*2**a+' mas');},
 (r,a,b)=>near(r[3],(100+60*a)/2**b-10),
 (r,a,b)=>{const p=50*2**a,d=5*2**b;near(r[1],1000/(p+d),.00051);near(r[3],1000/(p-d),.00051);},
 (r,a,b)=>{
   const t=2898*2**a,peak=2**(-a),probe=[.25,.5,1,1.5][b];
   const intensity=x=>1/(x**5*(Math.exp(14387.76877/(x*t))-1));
   near(r[0],peak);near(r[1],intensity(probe)/intensity(peak),.00012);
 },
 (r,a,b)=>near(r[2],8*2**b*Math.exp(-Math.LN2*a)),
 (r,a,b)=>{
   // Composite midpoint integration of emission along optical depth.
   const t=-Math.log((b+1)/4),n=400;
   let radiation=6*Math.exp(-t);
   for(let j=0;j<n;j++)radiation+=(2+4*a)*Math.exp(-(j+.5)*t/n)*t/n;
   near(r[2],radiation,.00001);
 },
 (r,a,b)=>near(r[3],2**a*[.5,.25,.25][b]),
 (r,a,b)=>near(r[1],(a-2)*[60,50,40][b]),
 (r,a,b)=>{const v=80*Math.cos(Math.PI*b/3)*Math.sin(incl[a]);near(r[0],v,.0051);near(r[1],-v/2,.0051);},
 (r,a,b)=>{near(r[2],4*(a-b));A.equal(r[3],a===b?'Yes':'No');},
 (r,a,b)=>{
   const P=2**b*year;
   const speed=2*Math.PI*AU/year/sines[a],radius=P*speed/(2*Math.PI);
   const solar=speed*speed*radius/mu;
   near(r[2],radius/AU,.00051);near(r[3],solar,.00051+solar*.00004);
 },
 (r,a,b)=>near(r[1],3e8**2*2**a*[.05,.1,.2][b]/1e15),
 (r,a,b)=>{const rs=2*mu*2**a/299792458**2/1000;near(r[0],rs,.016*rs);near(r[2],2**(a-b-3));},
 (r,a,b)=>near(r[1],3e5*2**a*(b+1)),
 (r,a,b)=>near(r[1],1.2e6*(a+1)/2**b),
 (r,a,b)=>{near(r[2],20*Math.cos(incl[a]),.0051);A.equal(r[0],['Smooth','Spiral','Bar and spiral'][b]);},
 (r,a,b)=>{
   const v=[1,4,16].map((x,j)=>100*[1,1/Math.sqrt(x),1+.5*j][a]*Math.sin(incl[b]));
   r[2].split(', ').forEach((x,j)=>near(x,v[j],.0051));near(r[4],v.reduce((s,x)=>s+Math.abs(50-x)/3,0),.00051);
 },
 (r,a,b)=>near(r[2],(a+1)*2**(b-1)),
 (r,a,b)=>{
   const mass=4.3*1000*pc*(1e5/sines[a])**2/mu/1e9;
   near(r[1],mass,mass*.00025);near(r[3],mass/(5*2**b),.00051+mass*.00005);
 },
 (r,a,b)=>near(r[1],(a+1)*[6,4,0][b]),
 (r,a,b)=>near(r[2],4**(a-b)),
 (r,a,b)=>near(r[3],[[10,3.25,9.25],[10,9.25,3.25],[8,5,5]][a][b]),
 (r,a,b)=>{const h=[50,200,300,450][b];A.equal(r[4],1000-h>500/(a+1)+h?'Disjoint':'Overlap');}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 237 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,237);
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
      scenes.add(still.split('</defs>')[1].replace(/stellarLab\d+i/g,'key'));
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
test('Derive 1,920 generated physical constraints and decision bounds independently from displayed data',()=>{
  for(const phase of ['transfer','advanced'])for(let i=0;i<192;i++){
    const hard=phase==='advanced',geom=missions[3][phase](i);
    const [p,d]=geom.scene.match(/\d+/g).map(Number);
    solution(geom.questions[0],+(1000/(p-d)-(hard?1000/(p+d):0)).toFixed(2));
    solution(geom.questions[1],/Toward the far/);
    const orbit=missions[11][phase](i);
    const P=+orbit.scene.match(/period (\d+)/)[1];
    const m=q=>(P/q)**3/(P*P);
    const q=orbit.scene.includes('sin(i) = 0.5')?.5:1;
    solution(orbit.questions[0],hard?m(.5)-m(1):m(q));solution(orbit.questions[1],/Edge on/);
    const light=missions[15][phase](i);
    const [z,t]=light.scene.match(/\d+/g).map(Number),dt=t/(1+z);
    solution(light.questions[0],300000*(hard?t-dt:dt));solution(light.questions[1],/conditional size/);
    const galaxy=missions[19][phase](i);
    const radius=+galaxy.scene.match(/At ([\d.]+) kpc/)[1],vis=+galaxy.scene.match(/is (\d+) billion/)[1];
    const face=Math.round(radius*1e4/4300),correct=4*face;
    solution(galaxy.questions[0],hard?correct-face:correct);
    solution(galaxy.questions[1],correct>vis?/exceeds/:/smaller/);
    const follow=missions[23][phase](i);
    const [A0,B0,e]=follow.scene.match(/\d+/g).map(Number);
    solution(follow.questions[0],hard?B0+e-1:A0-B0);solution(follow.questions[1],A0-e>B0+e?/disjoint/:/touch/);
  }
});
test('Only a flat circular family tilted by thirty degrees matches all three observed velocities',()=>{
 const m=missions[17];
 const fits=all(m).filter(values=>m.experiment(values).model.mae===0);
 A.deepEqual(fits,[{a:0,b:1}]);
 const scatter=missions[11];
 const ratios=integers(0,2).map(b=>scatter.experiment({a:1,b}).model.mass/scatter.experiment({a:0,b}).model.mass);
 A.deepEqual(ratios,[8,8,8]);
});
