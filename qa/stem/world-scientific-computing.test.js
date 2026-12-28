'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/scientific-computing.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[5].planets[9];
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
 [/Multiply/,/denominator/,50,150,/Path length/,100,/path length/],
 [/No, formatting/,/0\.25/,/Changes the form/,'Yes.',/No, the underlying/,'No.',/No, formatting/],
 [/Metres/,/relative error/,5,5,/Relative/,1,/Relative/],
 [/No, the denominator/,/sets a meaning/,/passes/,4,'Below.',6,'At the limit.'],
 [/Two stations/,/coordinates/,7,21,'Columns.',18,'Columns.'],
 [/\(3, 1\)/,/aligns to colu/,/Yes, it aligns/,16,/station/,18,/time/],
 [/doubles/,/can share/,80,128,/overhead/,288,/overhead/],
 [/corresponding/,/faulty alignment/,2,12,/diagonal/,20,/first row/],
 [/Ly = b/,/coefficient/,5,26,/solves must/,6,/solves must/],
 [/one hundred/,/Different coord/,20,16,/No, the model/,27,/No, its gain/],
 [/proposed/,/equations/,3,6,'First.',9,'Second.'],
 [/Yes, that mismatch/,/Compare with/,2,.5,/weak equation/,.6,/weak equation/],
 [/average/,/signal/,6,11,/true curve/,18,/true curve/],
 [/At least one root/,/preserves a br/,2,8,/jump/,5,/jump/],
 [/two endpoint/,/chord/,16,34,/segment/,2,/segment/],
 [/known exact/,/error depends/,3,2,'B.',2,'Tie.'],
 [/current/,/true slope/,6,12,/discr/,8,/discr/],
 [/slope at a pr/,/Methods/,13,4,/current slope/,30,/predicted/],
 [/alternates/,/Less than one/,/Alternating/,14,/decays/,32,/constant/],
 [/Halve/,/point can lie/,36,4,/A passing endpoint/,20,/A passing endpoint/],
 [/Yes, it changes/,/Generator version/,7,25,/stream/,31,/stream/],
 [/full request/,/isolated slow/,12,7,/matching/,18,/matching/],
 [/f\(p \+ h\)/,/curved/,12,10,/estimate/,33,/estimate/],
 [/model can/,/Numerical output/,5,2,'Above.',4,'Below.']
];
test('All 18 Scientific Computing cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U06-P10-')).sort(),[...ids].sort());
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
function near(x,y,tolerance=1e-7){A.ok(Math.abs(+x-y)<tolerance,x+' vs '+y);}
const oracles=[
 (r,a,b)=>A.equal(parseFloat(r[2]),[3000,6000,12000][a]/[60,120,300][b]),
 (r,a,b)=>{A.equal(r[0],[0.30000000000000004,.75,.2][a].toFixed(b?17:2));A.equal(r[2],a?'Equal':'Different');},
 (r,a,b)=>A.equal(parseFloat(r[2]),[10,10,50][b]/10**a),
 (r,a,b)=>{A.equal(r[2],a===2?'Undefined at zero':(b+1)*[1,100][a]+'%'); A.equal(r[3],b<=1?'Yes':'No');},
 (r,a,b)=>{const dims=[[2,3],[3,3],[4,2]][a];A.equal(r[0],(b?dims.reverse():dims).join(' × '));},
 (r,a,b)=>{
   if(a&&b===1)return A.equal(r[2],'Incompatible shapes');
   const offsets=[1,3,6];
   const expected=[11,21,31].map((x,i)=>integers(0,2-a).map(j=>x+j+(b===2?1:offsets[b?j:i])).join(', '));
   A.equal(r[2],expected.join(' / '));
 },
 (r,a,b)=>A.equal(parseFloat(r[2]),[6,9,8][a]*[4,8,16,8][b]),
 (r,a,b)=>A.equal(r[2],String([[0,6,6],[0,'Shape error',4]][a][b])),
 (r,a,b)=>{const m=a+1,[x,y]=b?[3,-1]:[1,2];A.equal(r[3],'('+x+', '+y+')');A.equal(r[1],'('+(2*x+y)+', '+(2*m*x+(m+3)*y)+')');},
 (r,a,b)=>near(r[3],.001*(b?10**a:1)),
 (r,a,b)=>A.equal(+r[2],[[0,0],[-2,-1],[1,2],[1,-1]][a][b]),
 (r,a,b)=>near(r[1],[1,0,.5][b]/10**a),
 (r,a,b)=>{const u=(b+1)/4;near(r[3],(a+1)**2*u*(1-u));},
 (r,a,b)=>{near(r[2],2**(-b-1));A.ok(Math.abs(+r[1]-Math.sqrt(2+a))<+r[2]);},
 (r,a,b)=>near(r[1],a?1/4+1/(4*4**b):1/3+1/(6*4**b)),
 (r,a,b)=>near(r[2],(b?-1/12:1/6)/4**a),
 (r,a,b)=>near(r[1],2**a*(1-[.25,.5,1][b])),
 (r,a,b)=>{let t=1,p=1;for(let k=1;k<=[1,2,4][a];k++){t/=k*2**b;p+=t;}near(r[1],p**(2**b),1e-8);},
 (r,a,b)=>near(r[1],[.5,-.5,-1,-1.5][a]**(2*b+2)),
 (r,a,b)=>A.equal(+r[5],[1,2,4][a]*2**(b+1)),
 (r,a,b)=>A.equal(+r[2],r[0].split(', ').slice(b,b+3).reduce((s,x)=>s+Number(x),0)),
 (r,a,b)=>A.equal(+r[3],(b?[12,8,11]:[3,2,9])[a]),
 (r,a,b)=>near(r[2],3*(a+1)**2+[.01,.1,.5][b]**2),
 (r,a,b)=>{near(r[5],1/(6*4**a)-[0,.02,-.02][b]);A.equal(+r[6],2**a+1);}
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
      scenes.add(still.split('</defs>')[1].replace(/scinum\d+i/g,'key'));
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
// Independently generated from explicit Butcher tableaus with 54-digit
// Python Decimal arithmetic, then rounded to nearest binary64 once per state.
const highPrecision=[[[0.38314972493191507,1.5707963267948966,-1.167417348700705,0.6999628334802328],[0.2038114131978799,1.394353439471548,-1.0357653199320256,0.4553124813921421],[0.11363830632356463,1.2397767399339674,-1.002371228678689,0.28734392718074236],[0.06175226409182425,1.1361520437541262,-0.996848270370191,0.17021552553780078],[0.03248519163326112,1.0735429234223806,-0.9973740848734189,0.0947787537500278]],[[0.008003104749711002,1.164077374096729,-0.8518479383193841,0.2182644787451056],[0.014408889991467609,1.0508299495249924,-0.9511237253123422,0.07206858975424085],[0.005122677209407527,1.0139196842821911,-0.9865109009779284,0.02008598933765695],[0.0014525679966014332,1.0035806092766744,-0.99649140255486,0.00518193248817441],[0.00038275617902564245,1.0009018769549842,-0.9991084055031391,0.001304491951146765]],[[0.00035593617722085296,0.989324412148402,-1.0034657972350578,-0.011274008753078386],[-0.00013281111108837297,0.9994400344171556,-1.0003499444491921,-0.0006884555639058304],[-0.000008871990098714185,0.999970472279511,-1.0000231111041222,-0.00003793712897170535],[-5.144881742147082e-7,0.9999983458784343,-1.0000014547635032,-0.000002151542044505964],[-3.010478962559706e-8,0.9999999028651133,-1.0000000909140463,-1.266859562931024e-7]]];
test('All orbit states converge and agree with high precision endpoints, energy and radial drift',()=>{
  highPrecision.forEach((sizes,a)=>{
    let previous=1;
    sizes.forEach((v,b)=>{
      const {trace,error,r,energy}=missions[19].experiment({a,b}).model;
      const [x,y,dx,dy]=v;
      const radius=Math.sqrt(x*x+y*y);
      A.equal(trace.length,2**(b+1)+1);
      v.forEach((z,j)=>near(trace[trace.length-1][j],z,1e-12));
      near(r,radius,1e-12);near(error,Math.sqrt(x*x+(y-1)**2),1e-12);
      near(energy,.5*(dx*dx+dy*dy)-1/radius+.5,1e-12);
      A.ok(error<previous);previous=error;
    });
  });
});
test('Solve 768 orbit budgets and remaining error cases from displayed data alone',()=>{
  for(const stage of ['transfer','advanced'])for(let i=0;i<192;i++){
    const orbit=missions[19][stage](i);
    const nums=orbit.scene.match(/\d+/g).map(Number);
    const best=nums.slice(0,3).find((v,k)=>nums[k+3]<=nums[6]);
    solution(orbit.questions[0],stage==='transfer'?best:best*2);
    solution(orbit.questions[1],/A passing endpoint/);
    const remaining=missions[23][stage](i);
    const [model,ref,coarse,fine]=remaining.scene.match(/\d+/g).map(Number);
    const after=Math.abs(fine-model);
    solution(remaining.questions[0],stage==='transfer'?after:Math.abs(coarse-model)-after);
    solution(remaining.questions[1],model>ref?'Above.':'Below.');
  }
});
