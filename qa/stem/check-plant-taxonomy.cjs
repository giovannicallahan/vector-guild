'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/plant-taxonomy.js');
const missions=Object.values(PlanetLessons).filter(m=>m.id.startsWith('U05-P03-'));
const code=m=>10*Number(m.id[10])+(m.id.endsWith('CAP')?4:Number(m.id.at(-1)));
const answer=q=>q.options?q.options[q.answer]:q.number;
const numbers=s=>Array.from(s.replaceAll('−','-').matchAll(/-?\d+(?:\.\d+)?/g),m=>+m[0]);
const choices=m=>m.controls.reduce((vs,c)=>vs.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
const close=(a,b,eps=.000051)=>assert(Math.abs(a-b)<=eps,a+' vs '+b);

const guided={11:8,12:'Toothed.',13:'Side veins form a mesh.',14:'Opposite, entire, net.',
 21:'Unresolved.',22:'Seedless vascular.',23:'Angiosperms.',24:'True vascular tissue with seed production confirmed absent.',
 31:'Genus.',32:'Miraluma velis.',33:'S11.',34:2,41:'Moss.',42:'Absent.',43:2,44:'No match.',
 51:'The structures are homologous.',52:'Convergence of the narrow form.',53:2,54:2,61:'K.',62:5,63:8,64:8};
const margin=s=>/smooth/.test(s)?'Entire':/deep/.test(s)?'Lobed':'Toothed';
const key=['Ember','Moss','Halo','Tide'];
const lookup=[{K:'K',L:'K',M:'M'},{K:'K',L:'L',M:'L'},{K:'M',L:'L',M:'M'}];
const sorted=s=>s.split('').sort().join('');
const gains=(branches,tips)=>branches.some(s=>sorted(s)===sorted(tips))?1:2;
const yn=x=>x?'Yes':'No';
const allFits=(a,b,last)=>key.slice(0,last).filter((_,j)=>(a===2||Math.floor(j/2)===a)&&(b===2||j%2===b));
function solve(n,s,r){
 const [a,b,c,d,e]=numbers(s);
 switch(n){
 case 11:{const h=c/(a*b);return [['Alternate','Opposite','Whorled'][h-1],2*h];}
 case 12:return [margin(s),r?'Their original state is unresolved.':'The margin category.'];
 case 13:return [r?b+4:a-b,s.includes('mesh')?'Net.':'Parallel.'];
 case 14:return [a-b,(s.includes('one leaf per node')?'Alternate':'Opposite')+' · '+margin(s)];
 case 21:return [a-b-c,r?'Yes, missing leaves both possibilities open.':'This lineage fits the nonvascular category.'];
 case 22:return [s.includes('lacks true')?'Nonvascular':s.includes('never forms')?'Seedless vascular':'Seed plant',r?'No, a limited view can omit structures.':'The documented structural characters.'];
 case 23:return [a-b-c,a-c];
 case 24:return [s.includes('without true')?'Nonvascular':s.includes('no seeds')?'Seedless vascular':'Seed plant',a-2-(b||0)];
 case 31:return [a*b*c,r?'No, each genus belongs to one family.':'Yes, both are in the same family.'];
 case 32:{
   const [,g,h,j,k]=s.match(/compare (\w+) (\w+) with (\w+) (\w+)/);
   assert.notEqual(g,j);
   return [j,h===k?'Only the epithet.':'Neither word in its corresponding position.'];
 }
 case 33:return [s.match(/F\d+/)[0],r?'No, the copy points back to that reference.':'No, the designation anchors a name.'];
 case 34:return [a-b-2*c,d===e?'Yes, one accession.':'No, distinct accessions.'];
 case 41:return [key[2*(b/a-1)+Number(s.includes('edge is toothed'))],r?'No, the same two states are used.':'A match within these four drawings.'];
 case 42:return [r?b+c:a-b-c,'Unknown.'];
 case 43:return [a-b-(c||0),r?'No, survivors might share its state.':'Nothing yet.'];
 case 44:{const k=a-b-c;return [k,k===0?'No compatible entry.':k===1?'One match within the key.':'Unresolved among several.'];}
 case 51:return [s.includes('ancestor')?'Shared leaf origin':s.includes('stem')?'Different organs':'Unresolved','No, independent historical evidence matters.'];
 case 52:return [a-b,r?'No, some inherited the narrow state.':'No, the history supports a pattern only.'];
 case 53:{
   assert(c>0&&c<=b);
   return [b-c,c===b?'Yes, every descendant is represented.':'No, at least one descendant is missing.'];
 }
 case 54:{
   const [,tips]=s.match(/Only ([ABCD]+) show/);
   const [x,y]=Array.from(s.matchAll(/pairs ([ABCD]{2}) and ([ABCD]{2})/g),m=>gains(m.slice(1),tips));
   return [a+(r?y:x),x===y?'They tie.':x<y?'Tree X.':'Tree Y.'];
 }
 case 61:{
   const edition=['first','second','third'].findIndex(t=>s.includes(t+' edition'));
   return [2*a+(b||0),lookup[edition][s.match(/source (\w)/)[1]]];
 }
 case 62:return [a+c-1-(r?d-1:0),'The grouping changed but the record total stayed fixed.'];
 case 63:return [a-b-(r?d:c),'No, the interval has no probability model.'];
 case 64:return [a-b-c-d+(e||0),'Preserve the old group and flag both candidates.'];
 default:throw Error(s);
 }
}
test('Each Plant Taxonomy guided answer and all 9,216 transfer and defense cases follow the displayed evidence',()=>{
 for(const m of missions){
   assert.deepEqual(m.guide.map(answer),[guided[code(m)]]);
   const seen=new Set();
   for(const stage of ['transfer','advanced']){
     let last=null;
     for(let i=0;i<192;i++){
       const p=m[stage](i),answers=solve(code(m),p.scene,stage==='advanced');
       const content=p.scene+p.questions.map(q=>q.ask).join();
       assert(!seen.has(content),m.id+' duplicate '+content);
       seen.add(content);
       assert.deepEqual(p.questions.map(answer),answers,m.id+' '+content);
       assert.notDeepEqual(answers,last,m.id+' repeated response '+i);
       last=answers;
     }
   }
 }
});
test('Every Plant Taxonomy setting, including incomplete keys, disputed groups and missing evidence',()=>{
 let count=0;
 for(const m of missions)for(const v of choices(m)){
   const [a,b,c,d]=m.experiment(v).rows.map(r=>r[1]);
   const opt=m.controls.map(t=>t.options[v[t.id]]);
   switch(code(m)){
     case 11:assert.equal(+c,3*Number(b));break;
     case 12:assert.equal(b,margin(a.toLowerCase()));break;
     case 13:assert.deepEqual([a,b],opt);break;
     case 14:assert.equal(a,v.b?'Unknown':['Alternate','Opposite','Whorled'][v.a]);break;
     case 21:assert.equal(b,{Absent:'Nonvascular',Present:'Vascular',Unknown:'Unresolved'}[a]);break;
     case 22:case 24:assert.equal(c,a==='Absent'?'Nonvascular':b==='Present'?'Seed plant':b==='Absent'?'Seedless vascular':code(m)===22?'Vascular, subtype unresolved':'Vascular only');break;
     case 23:assert.equal(c,{Yes:'Angiosperm',No:'Gymnosperm',Unknown:'Seed plant, unresolved'}[b]);break;
     case 31:assert.equal(c.split(' ')[0],b);assert.equal(d,opt[0]);break;
     case 32:assert.equal(c,a+' '+b);break;
     case 33:assert.equal(b,!v.b?'Not shown':a==='S11'?'Designated type':'Comparison only');break;
     case 34:assert.equal(d,c==='Hidden'?'Unknown':String(new Set(c.split(' / ')).size));break;
     case 41:assert.equal(c,allFits(v.a,v.b,4)[0]);break;
     case 42:assert.equal(a==='Unknown',b==='No');break;
     case 43:case 44:{
       const full=code(m)===43,possible=allFits(v.a,v.b,full?4:3);
       assert.equal(a,possible.join(', ')||'None');
       if(full){assert.equal(b,String(possible.length));assert.equal(c,yn(possible.length===1));}
       else assert.equal(b,!possible.length?'No matching entry':possible.length===1?'Unique within key':'Unresolved');
       break;
     }
     case 51:assert.equal(c,['Unresolved','Shared leaf origin','Different organs'][v.b]);break;
     case 52:assert.equal(c,b==='One narrow parent'?'Shared inheritance':'Separate gains');break;
     case 53:{
       const total=opt[0].split(' and ').map(sorted).includes(sorted(a))?2:4;
       assert.equal(+b,total);assert.equal(+c,total-a.length);assert.equal(d,yn(total===a.length));break;
     }
     case 54:assert.equal(+c,gains(a.split(' and '),b));assert.equal(d,'No');break;
     case 61:assert.equal(b,lookup[v.a][a]);assert.equal(d,a===b?'Accepted':'Synonym');break;
     case 62:assert.equal(+c,9);assert.equal(+b,v.a&&+a===9?2:1);break;
     case 63:assert.equal(+c- +b,+d);assert.equal(+b,3+(a==='A only'?v.b+1:0));break;
     case 64:assert.equal(+b,+a-1);assert.equal(+d,+b-Number(c==='Unresolved'));break;
   }
   count++;
 }
 assert.equal(count,168);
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
