'use strict';
// Independent finite-state and solved-case checks. No browser, network, Git or
// local progress files are required. All saves use synthetic in-memory records.
const {test}=require('node:test');
const A=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/biochemistry.js');
const planet=require('../../docs/stem/catalog/curriculum.json').universes[2].planets[5];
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
 [/distribution can/,/components/,/^Zero/,1,/combined arrows/,3,/reverses/],
 [/intermolecular/,/Partial positive/,6,8,/stay intact/,2,/identities/],
 [/smaller absolute/,/limited/,/0.1 shift/,2,/lower pH/,20,/matched disturbances/],
 [/stability concerns/,/Smallest/,0.1,0,/equal disturbance/,5,0.4],
 [/Water access/,/polarity permits/,3,12,/Potential/,1,/covalent framework/],
 [/polar and nonpolar/,/polar head/,/orientation/,6,/Polar head/,1,/page rotation/],
 [/neighbors/,/side group/,5,4,/parts of individual/,8,/separate chains/],
 [/surface chemistry/,/surroundings/,4,3,/^A$/,1,/^A$/],
 [/trace the backbone/,/residue order/,/Tertiary/,6,/Quaternary/,10,/association/],
 [/Opposite signs/,/noncovalent/,3,4,/favorable/,3,/charge distribution/],
 [/free tips/,/connections persist/,8,8,/links and lengths/,12,/changed angle/],
 [/co-occurrence/,/gate closed/,/^No\.$/,4,/marked closed/,5,/marked closed/],
 [/interior/,/both head rows/i,12,16,/water on each/,8,/quickly/],
 [/equal/,/common volume/,2,6,/right/,12,/right/],
 [/Zero/,/excludes/,4,0,/Equal positive/,3,/separate evidence/],
 [/concentration differences/,/path excludes/,/^Right/,1,/Circles right alone/,1,/Circles right alone/],
 [/exceeds/,/how fast/,5,1,/downhill/,2,/downhill/],
 [/fixed/,/unlimited/,3,1,/changed state/,3,/energy may/],
 [/circulate/,/crossing/,5,5,/no external/,8,/smaller region/],
 [/different units/,/Work transferred/,4,1,2,1,1],
 [/Negative feedback/,/fallen below/,/Reinforces/,0,/Opposes/,1,/Opposes/],
 [/matched arrivals/,/depends on volume/,9,10,/rose/,1,/rose/],
 [/net change/,/predictions differ/,0,1,/Zero net/,4,/high point/],
 [/turnover/,/replacement can/,5,3,/^B$/,4,/^A$/]
];
test('All 18 Biochemistry cities and six capitals agree with the supplied catalog, concept checks and 48 worked generated cases',()=>{
  A.equal(ids.length,24);
  A.deepEqual(Object.keys(globalThis.PlanetLessons).filter(k=>k.startsWith('U03-P06-')).sort(),[...ids].sort());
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
const near=(a,b)=>A.ok(Math.abs(a-b)<.000051,a+' vs '+b);



const split=s=>s.split(' / ').map(Number);
const val=s=>Number(s.replace('−','-'));
const oracles=[
 (r,a)=>{const dotProduct=Math.cos(parseFloat(r[0])*Math.PI/180);near(Math.sqrt(2+2*dotProduct),a?0:1.224435);A.equal(r[1],'Neutral');},
 (r,a,b)=>{A.equal(+r[1],2*r[0]);A.equal(+r[2],a);A.equal(+r[3],b?a:6);},
 (r,a,b)=>{near(+r[2],a?[0,.1,.2,.6,1.6][b]:b);near(+r[0]-r[1],+r[2]);},
 (r,a,b)=>{const v=r[0].split(', ').map(Number);near(+r[2],Math.abs(v[b+1]-v[b]));A.equal(+r[2]===.1,[1,0,2][a]===b);},
 (r,a,b)=>{A.equal(+r[2],a+3-b);A.equal(+r[0],+r[1]+ +r[2]);},
 (r,a,b)=>{A.equal(r[2],b?'Water':'Oil');A.equal(r[3],!a?'No polar head':b?'Oil':'Water');},
 (r,a,b)=>{A.equal(+r[1],a+3);A.equal(r[2],b?'Right':'Left');},
 (r,a,b)=>{const p=['100100','111100','001110'][a];A.equal(+r[1],p.slice(0,b?3:6).split('1').length-1);A.equal(+r[2]+ +r[1],b?3:6);},
 (r,a,b)=>{A.equal(+r[0],a+1);A.equal(r[1],['Straight','Local turns','Whole fold'][b]);},
 (r,a,b)=>{A.equal(r[2],['Attraction','Repulsion','None'][a]);A.equal(r[3],b?'Far':'Close');},
 (r,a,b)=>{const L=4+2*a;A.equal(+r[2],2*L);near(+r[3],Math.sqrt(2*L*L*(1-Math.cos(Math.PI*(b+1)/3))));},
 (r,a,b)=>A.equal(r[2],a+b===2?'Yes':'No'),
 (r,a,b)=>A.equal(r[2],Number(a===1)===b?'Yes':'No'),
 (r,a,b)=>{near(+r[1]*(a+1),3*(b+1));A.equal(r[2],+r[1]>3?'Right':+r[1]<3?'Left':'Equal');},
 (r,a,b)=>{const c=split(r[0]),d=split(r[1]);A.equal(c[0]-c[1],a===1?0:b);A.equal(d[1]-d[0],a===0?0:b);},
 (r,a,b)=>{for(const j of [0,1]){const [l,h]=split(r[j]);A.equal(l+h,8);A.equal(r[2+j],l===h||a===1-j?'No net':l>h?'Right':'Left');}},
 (r,a,b)=>{const v=[2,5,6][b]-(3+2*a);A.equal(val(r[2]),v);A.equal(r[3],v>0?'Uphill':v<0?'Downhill':'Level');},
 (r,a,b)=>{A.equal(+r[1],b);A.equal(+r[2]+ +r[1],a+3);},
 (r,a,b)=>{A.equal(+r[2]-r[1],6);A.deepEqual(split(r[3]),[1+2*a,5-2*a]);},
 (r,a,b)=>{A.equal(val(r[1]),2-2*a);A.equal(+r[4],10-[2,5,7][b]);A.equal(+r[3]+ +r[4],+r[2]);},
 (r,a,b)=>{const d=Math.abs(r[2]-5);A.equal(r[3],['Opposes','No change','Reinforces'][d-1]);A.equal(d,b===2?2:a===b?3:1);},
 (r,a,b)=>{A.equal(+r[3],9+2*(a-b));A.equal(+r[4],+r[3]-r[1]);},
 (r,a,b)=>{A.equal(r[2],b?['5','7','3'][a]:'Missing');A.equal(+r[3],b?1:3);},
 (r,a,b)=>{A.equal(+r[0],9);A.equal(r[1],b?(a?'6':'9'):'Hidden');A.equal(r[2],b===2?['0','3','5'][a]:'Hidden');A.equal(r[2],r[3]);}
];
function frame(svg){
  A.match(svg,/^<svg .*viewBox="0 0 800 450"/);A.match(svg,/<\/svg>$/);
  A.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|<image|<animate|href=|onload=|@metal|url\((?!#)/i);
  const labels=[...svg.matchAll(/<text x="(.+?)" y="(.+?)" font-size="(.+?)"[^>]*>([^<]*)<\/text>/g)];
  A.ok(labels.length>=2);
  for(const [,x,y,size] of labels){A.ok(+x>0&&+x<800&&+y>20&&+y<445&&+size>=28);}
  for(const [,id] of svg.matchAll(/url\(#(.+?)\)/g)) A.ok(svg.includes('id="'+id+'"'));
}
test('All 174 control states have an independent calculation and a different illustrated readout within each mission',()=>{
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
  A.equal(count,174);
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
      scenes.add(still.split('</defs>')[1].replace(/bioc\d+i/g,'key'));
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
