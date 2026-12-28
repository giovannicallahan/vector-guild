'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/ecology.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[3].planets[5];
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
 [/Two sightings, one/,/connects/,2,11,/again/,7,/unseen/],
 [/patch area/,/Visibility/,2,3,/Higher/,2,/Equal/],
 [/No observation/,/per observation/,3,1,/No sightings/,1,/no observed/],
 [/Five camera/,/Divide total/,3,3,/Higher/,1.25,/Lower/],
 [/arrivals/,/Moving/,10,11,/decrease/,3,/increase/],
 [/Some walkers/,/Resources/,3,1,/mismatch/,1,/other processes/],
 [/fewer animals/,/Smaller per/,25,4,/Equal/,6,/Higher/],
 [/later count/,/other explanations/,12,8,/Constant gain/,32,/Constant fraction/],
 [/shelter could/,/Each group/,3,1,/not every/,1,/several allocations/],
 [/Negative/,/shared favorable/,/Food availability/,4,/Negative/,6,/Positive/],
 [/Both partners/,/net effect/,/^No\./,/Benefit/,/Mutual benefit/,/No effect/,/Visitor benefit only/],
 [/Positive/,/given path/,/None on/,/Positive/,/Negative/,/Negative/,/Positive/],
 [/fraction/,/part is consumed/,10,5,/one record/,5,/several stages/],
 [/included stores/,/Carbon dioxide/,3,8,/as export/,7,/internal/],
 [/outputs/,/Water crosses/,20,10,/Higher/,7,/Equal/],
 [/count twice/,/Disjoint/,30,12,6,16,6],
 [/gaps/,/adjacent/,2,8,2,13,2],
 [/movement/,/arrive/,1,6,13,5,13],
 [/Cover changed/,/Different sites/,30,22,/Lower/,7,/Lower/],
 [/coarse cell/,/individual fine/,3,3,3,4,6],
 [/detection/,/vary/,2,6,/stay fixed/,6,/fluctuate/],
 [/same species count/,/squared/,2,3,.625,2,.625],
 [/same patch/,/plausibly/,13,10,/Lower/,8,/Higher/],
 [/Zero/,/unresolved/,8,3,/positive/,5,/negative/]
];
test('All 18 Ecology cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U04-P06-')).sort(),[...ids].sort());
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
const near=(a,b,t=.000051)=>A.ok(Math.abs(a-b)<t,a+' vs '+b);



const read=v=>parseFloat(v.replace('−','-'));
const split=v=>v.split(' / ').map(read);
const mark=x=>x<0?'Negative':x>0?'Positive':'No effect';
const minmax=([a,b,c,d],e)=>{
  const candidates=integers(0,15).map(n=>{
    const [x,y,z,w]=[a,b,c,d].map((v,j)=>v+((n>>j)&1?e:-e));
    return (y-x)-(w-z);
  });
  return [Math.min(...candidates),Math.max(...candidates)];
};
const oracles=[
 (r,a,b)=>{A.equal(+r[1],b+1);A.equal(+r[2],[[1,1,2,2],[1,2,2,2],[1,2,3,3]][a][b]);},
 (r,a,b)=>near(+r[2],2*(b+1)/(a+1)),
 (r,a,b)=>{A.equal(r[2],a?String(1+2*b):'Undefined');if(a)A.equal(+r[1],r[0]*r[2]);},
 (r,a,b)=>{const h=[1,3,6][a],k=3*2**b;near(split(r[2])[1],k/h);near(+r[3],(4+k)/(2+h));},
 (r,a,b)=>{A.equal(+r[3],5+2-1+2*a-[0,1,3][b]);A.equal(read(r[4]),r[3]-5);},
 (r,a,b)=>A.equal(+r[2]-r[3],1+2*(b-a)),
 (r,a,b)=>near(read(r[3]),50*2**(b-a)),
 (r,a,b)=>{const fit=[['Unknown','Neither','Constant gain','Constant fraction'],['Unknown','Slowing gain','Constant gain','Neither'],['Unknown','Slowing gain','Neither','Constant fraction']];A.equal(r[3],fit[a][b]);},
 (r,a,b)=>A.equal(+r[2],b?[3,1,0][a]:0),
 (r,a,b)=>{A.equal(r[1],a?'Positive':'Negative');A.equal(r[2],['Unreported','Both rise','Both fall'][b]);},
 (r,a,b)=>A.equal(r[2],a+b===0?'Yes':'No'),
 (r,a,b)=>{A.equal(r[1],a===1?'No effect':mark(2*b-1));A.equal(r[2],a?'No effect':mark(1-2*b));},
 (r,a,b)=>{A.equal(read(r[2]),20*(a+1)*[.1,.2,.25][b]);A.equal(read(r[2])+read(r[3]),read(r[1]));},
 (r,a,b)=>A.equal(read(r[3]),a?3:4-b),
 (r,a,b)=>A.equal(read(r[3]),20+[6,10,14][a]-4-[2,6,8][b]),
 (r,a,b)=>{A.equal(read(r[1]),70-15*a);A.equal(read(r[3]),[5,10,20][b]);A.equal(r.slice(1,4).reduce((v,s)=>v+read(s),0),100);},
 (r,a)=>{A.equal(+r[1],2**a);A.equal(+r[2],4/2**a);},
 (r,a,b)=>{const west=a>0?8-2*b:8,east=a===2?Math.max(0,b-1):0;A.deepEqual(split(r[0]),[west,8-west-east,east]);A.equal(+r[1],8);},
 (r,a,b)=>{A.equal(r.map(read).reduce((m,n)=>m+n),100);A.equal(read(r[1]),a===2?(b?15:65):a?10:5);},
 (r,a,b)=>{const fine=[4,2,1][a],wide=[1,2,1][a];A.equal(r[3],b===2?fine+' fine / '+wide+' coarse':String(b?wide:fine));},
 (r,a,b)=>{A.equal(+r[2],(a+1)*(b+1));A.equal(+r[2]+ +r[3],4*(a+1));},
 (r,a,b)=>{const groups=split(r[0]).flatMap((n,j)=>Array(n).fill(j));const diff=groups.reduce((k,g)=>k+groups.filter(x=>x!==g).length,0)/64;A.equal(read(r[3]),diff*100);A.equal(+r[2],b?diff:new Set(groups).size);},
 (r,a,b)=>{A.equal(+r[3],10+4*b);A.equal(read(r[4]),2+4*(a-b));},
 (r,a,b)=>{const bounds=minmax([12,20,8,8+4*a],b);A.deepEqual(r[3].split(' to ').map(read),bounds);A.equal(r[4],bounds[0]>0?'Positive':bounds[1]<0?'Negative':'Unresolved');}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 206 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,206);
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
      scenes.add(still.split('</defs>')[1].replace(/ecol\d+i/g,'key'));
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
