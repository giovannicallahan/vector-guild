'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/cell-biology.js');
const missions=Object.values(PlanetLessons).filter(m=>m.id.startsWith('U04-P01-'));
const code=m=>10*Number(m.id[10])+(m.id.endsWith('CAP')?4:Number(m.id.at(-1)));
const answer=q=>q.options?q.options[q.answer]:q.number;
const numbers=s=>Array.from(s.replaceAll('−','-').matchAll(/-?\d+(?:\.\d+)?/g),m=>+m[0]);
const choices=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
const close=(a,b,eps=.000051)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);

const truth=x=>x?'Yes':'No';
const region=(k,r,t)=>t<k?'Nucleus':t<r?'Cytoplasm':'Outside';
const direction=n=>n>0?'Rightward':n<0?'Leftward':'Balanced';
const fit=(a,b,f,g)=>a&&b?'Both':a?f+' only':b?g+' only':'Neither';
const known={
 11:[15,'Yes, the images could have different scales.'],12:[7,'Cytoplasm'],13:['Plasma membrane','Chloroplasts inside Leaf'],14:[12,'The inferred lengths'],
 21:[2,'The DNA loop inside the double contour'],22:['Golgi stack','An inner membrane with folds'],23:[2,'A closed membrane around the group'],24:['Carrier',3],
 31:[8,'Random motion in both directions'],32:['Rightward','No, pressure can oppose or assist flow.'],33:['Leftward','No diamonds cross the divider.'],34:[16,'Equal expected exchanges in opposite directions'],
 41:[8,'No, a separate energy account is needed.'],42:[6,'ATP'],43:[18,'Many reactions expressed as one net change'],44:[-2,'No, the units describe different quantities.'],
 51:[4,'DNA replication during S phase'],52:[5,'Its two daughters replace it.'],53:['Specialization without another division','An independent observation of its activity'],54:[3,'The same mark accompanies visible internal folds.'],
 61:[30,'Fixed to the drawing'],62:[13,'No, they cover every possible hidden assignment.'],63:[36,'Both'],64:['Pair only','Both']
};
// No implementation tables or rank formulas. Parse the cues presented to the learner.
function solve(n,s,adv){
 const [a,b,c,d,e,f,g]=numbers(s);
 const traits=s.includes('several internal')?'Folded':s.includes('a fringe')?'Fringed':'Smooth';
 switch(n){
  case 11:return adv?[a*d/(b*c),'Overestimate the real length']:[a*c/b,'Enlarge cell and bar by the same factor.'];
  case 12:return adv?[a+2*b,region(a/2,a/2+b,c)]:[Math.abs(b-c),region(a,b,c)];
  case 13:return adv?[b-c,a-b,'No, missing views can misclassify cells.']:
    [s.includes('without')?'Prokaryote-like':s.includes('None')?'Animal-like':'Plant-like',a];
  case 14:{
    if(!adv)return [a*b/c,a*d/e,truth(b*e===c*d)];
    const x=a*c/b,y=d*f/e;
    return [y,Math.abs(x-y),truth(Math.max(x,y)-g<=Math.min(x,y)+g+1e-8),'No, many cells can share a size.'];
  }
  case 21:return adv?[a+b-c,'No, message movement does not remove the archive.']:[a-b,'Nuclear envelope'];
  case 22:{
    const label=s.includes('cargo')?'Golgi stack':s.includes('green')?'Chloroplast':'Mitochondrion';
    return adv?[label,a-b,'No, the displayed region changed.']:[label,2*a];
  }
  case 23:return adv?[a+b,'No, the combined lumen is still enclosed.']:[a-2*b,'A vesicle membrane'];
  case 24:return adv?[a-b,'More surface marks than entered the Golgi']:
    [s.includes('Rough ER stop')?'Golgi':s.includes('Golgi stop')?'Carrier':'Surface',a];
  case 31:return adv?[a+c-b,'No, short random fluctuations can occur.']:[a+b,direction(a-b)];
  case 32:return adv?[a/b,direction(c/d-a/b),'Volumes differ, so concentrations must be compared.']:[Math.abs(a-b),direction(b-a),a+b];
  case 33:{
    const [left,right]=adv?[a-b,a-c]:[a,b],block=s.includes('circle route is closed');
    return [adv?left:a+b,direction(block?0:left-right),block?'A blocked route despite a concentration difference':
      left===right?'An open route with matched concentrations':'An open route with a concentration difference'];
  }
  case 34:{
    if(adv)return [b/d-a,d*a,c-a*d,'No, individual marks can still cross.'];
    const common=(a+b)/3;
    return [common,a-common,direction(2*a-b)];
  }
  case 41:return adv?[(a-b-c)/2,'No, multiple compounds have two carbons.']:[a+3*b-2,'It carries the missing carbon across the boundary.'];
  case 42:return adv?[a+b+c,'No, the transfer per event and the other flows are missing.']:[a-b-c,'It left the cell and entered its surroundings.'];
  case 43:return adv?[a/6,2*a,'No, it constrains totals without tracing identities.']:[6*a,'No, it gives a net matter balance.'];
  case 44:return adv?[6*a-b,c-d-5,6*a,'The record and idealized model cannot both be complete and correct.']:[a-b,c-d-e-3,truth(c===d+e+3)];
  case 51:return adv?[b/(2*a),a,'It was distributed across both daughters.']:[a*b,2*a*b,'DNA copying'];
  case 52:return adv?[a-b,'Yes, it would overcount current cells.']:[a+b,'The same cell continuing'];
  case 53:return adv?[a+b,'No, a functional claim needs evidence about activity.']:[traits,2*a,'Different patterns of gene expression'];
  case 54:return adv?[3*a,2*a,traits,'A recorded final trait before the last fork']:
    [Number(s.match(/(\d+) shows one parent/)[1]),Number(s.match(/(\d+) shows two specialized/)[1]),traits];
  case 61:return adv?[b,'No, it would move with the image too.']:[d-b,b,d===c?'A mark fixed to the display':'A mark fixed to the cell drawing'];
  case 62:{
    const found=s.includes('Both are marked')?2:s.includes('Neither is marked')?0:1;
    return adv?[a+found,b-2+found,'No, their status is already known.']:[c,c+a-b,'Revealing a previously hidden cell'];
  }
  case 63:{
    const area=a*b*b,edge=a*b;
    assert(!adv||area!==c&&edge!==c);
    return adv?[Math.abs(area-c),'Neither rule matches exactly.']:[area,fit(edge===c,area===c,'Edge','Area')];
  }
  case 64:{
    const accepts=n=>n>=b&&n<=(adv?b+c:b);
    return [adv?b+c:2*a,fit(accepts(a),accepts(2*a),'Single','Pair'),adv?'A complete side drawing with every disk visible':'The front counts agree under both models.'];
  }
  default:throw Error(s);
 }
}
test('Independent atlas, flow, conservation, lineage and evidence keys for every Cell Biology round',()=>{
 let count=0;
 for(const m of missions){
   assert.deepEqual(m.guide.map(answer),known[code(m)],m.id);
   for(const stage of ['transfer','advanced']){
     const scenes=new Set();
     let last=null;
     for(let i=0;i<180;i++){
       const p=m[stage](i), expected=solve(code(m),p.scene,stage==='advanced');
       assert(!scenes.has(p.scene),m.id+' repeated '+p.scene);
       scenes.add(p.scene);
       assert.notDeepEqual(expected,last,m.id+' repeated '+stage+' answers at '+i);
       last=expected;
       assert.equal(expected.length,p.questions.length,m.id+' '+p.scene);
       for(const [j,key] of expected.entries()){
         const q=p.questions[j];
         if(typeof key==='number'){
           assert(Math.abs(q.number-key)<.000001,m.id+' '+p.scene+' '+key+' vs '+q.number);
           assert(R.grade(q,String(+key.toFixed(6))));
         }else assert.equal(answer(q),key,m.id+' '+p.scene);
       }
       count++;
     }
   }
 }
 assert.equal(count,8640);
});
test('Check each of 213 workshop records, including every capital state',()=>{
 let count=0;
 for(const m of missions)for(const v of choices(m)){
   const [a,b,c,d,e,f,g]=m.experiment(v).rows.map(r=>r[1]);
   const num=x=>Number(String(x).replace('−','-'));
   switch(code(m)){
    case 11:close(num(e),b*d/c);break;
    case 12:assert.equal(d,region(+a,+b,+c));close(+e,['Nucleus','Cytoplasm','Outside'].indexOf(d));break;
    case 13:assert.equal(c,truth(b==='Membrane'||(b==='Chloroplasts'?d==='Plant-like':d!=='Prokaryote-like')));break;
    case 14:{
      const [i,j]=numbers(a),[k,l]=numbers(b);close(c,i*4/j);close(d,k*4/l);assert.equal(e,truth(i*l===k*j));break;
    }
    case 21:close(e,+b+ +c);assert.equal(d,'Nucleus');break;
    case 22:assert.equal(d,({'Golgi stack':'Cargo sorting','Mitochondrion':'Aerobic energy transfer','Chloroplast':'Photosynthesis'})[b]);break;
    case 23:close(f,[b,c,d][v.region]);break;
    case 24:assert.equal(d,({'Rough ER':'Golgi',Golgi:'Carrier',Carrier:'Surface',Surface:'End of strip'})[b]);break;
    case 31:close(+c+ +d,12);close(num(g),e-f);break;
    case 32:assert.equal(c,direction(b-a));close(d,0);break;
    case 33:{
      const net=x=>direction(numbers(x)[0]-numbers(x)[1]);
      assert.equal(d,c==='Diamonds'?'Blocked':net(a));assert.equal(e,c==='Circles'?'Blocked':net(b));break;
    }
    case 34:{
      const [x,y]=numbers(a),[l,r]=numbers(b),[p,q]=numbers(e);
      close(d,(l+r)/(x+y));close(p,x*d);close(q,y*d);close(num(f),q-r);break;
    }
    case 41:close(a,+b+ +c);close(a,d);break;
    case 42:close(a,+b+ +c+ +d);close(e,0);break;
    case 43:close(+c+ +d,+e+ +f);close(+c+ +d,a*({Carbon:6,Oxygen:18,Hydrogen:12})[b]);assert.equal(g,'Yes');break;
    case 44:close(num(d),a-b-c);close(num(m.experiment(v).rows[7][1]),e-numbers(f).reduce((acc,x)=>acc+x)-num(g));break;
    case 51:close(d,a*c);close(c,+b+ +e);break;
    case 52:close(c,1+Number(d));close(e,2+Number(a));break;
    case 53:close(d,+Number(b>1));assert.equal(e,'Shared');break;
    case 54:assert.deepEqual(numbers(f).map(i=>[a,b,c][i-1]),['Ancestor','Daughters','Traits']);break;
    case 61:close(num(e),d-c);break;
    case 62:close(e,d);close(f,b-c+Number(d));break;
    case 63:close(c,4*b);close(d,4*b*b);assert.equal(f,truth(+e===+c));assert.equal(g,truth(+e===+d));break;
    case 64:{
      const valid=n=>b==='Front'||(+c<=n&&n<=+c+ +d);
      assert.equal(e,truth(valid(1)));assert.equal(f,truth(valid(2)));break;
    }
   }
   count++;
 }
 assert.equal(count,213);
});
test('All 24 journals admit guided completion, transfer, subsequent defense and replay',()=>{
  let raw=null;
  const fake={getItem:()=>raw,setItem:(_,value)=>{raw=value}};
  const db=R.open(fake,PlanetLessons);
  assert.equal(missions.length,24);
  for(const m of missions){
    const act=e=>assert(db.act(m,e),m.id+' '+JSON.stringify(e));
    const check=()=>act({type:'check',answers:R.task(m,db.page(m)).questions.map(q=>q.options?q.answer:String(q.number))});
    act({type:'predict',idea:1,reason:0,confidence:1});
    for(const trial of m.trials){
      for(const [id,value] of Object.entries(trial.values))if(db.page(m).values[id]!==value)act({type:'set',id,value});
      act({type:'pin'});
    }
    assert(R.ready(m,db.page(m)),m.id);
    act({type:'guide'});check();act({type:'next'});check();act({type:'practice'});check();
    assert.equal(db.page(m).recalls,1);
  }
  const reload=R.open(fake,PlanetLessons);
  assert(!reload.locked());
  for(const m of missions)assert.deepEqual(reload.page(m),db.page(m));
});
