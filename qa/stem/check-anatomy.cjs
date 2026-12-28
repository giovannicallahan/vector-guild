'use strict';
// Separate worked examples derived from the displayed measurements alone.
// No production save, device runtime, third-party library or authored test keys.
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/anatomy');
const group=[1,2,3,4,5,6].map(n=>PlanetLessons['U04-P05-C0'+n+'-CAP']);
let responses=0;
function check(item,keys){
  A.equal(item.questions.length,keys.length,item.scene);
  for(const [i,q] of item.questions.entries()){
    const answer=keys[i];
    if(typeof answer==='number'){
      A.equal(R.grade(q,String(answer)),true,q.ask);
      A.equal(R.grade(q,String(answer+1)),false,q.ask);
      if(answer<0){
        A.equal(R.grade(q,String(answer).replace('-','−')),true);
        A.equal(R.grade(q,String(-answer)),false);
      }
    }else{
      const hits=q.options.map(option=>answer.test(option));
      A.equal(hits.filter(Boolean).length,1,q.ask);
      hits.forEach((match,j)=>A.equal(R.grade(q,j),match,item.scene+' '+q.ask+' '+q.options[j]));
    }
    responses++;
  }
}

const challenge=[
 [/Subject’s left/,/Screen left/,/subject’s own/],[/^Transverse$/,2,/Head–foot/],[/^Abdominal$/,2*(16-12),/diaphragm/],[/Subject’s left/,/Screen left/,/vertebral/],
 [/Stratified/,27*3-16*5],[/^A$/,/^Yes$/,/Pulling/],[/Sending/,17*15],[/Dense regular/,/Resisting/,/^No$/],
 [/Appendicular/,/^Yes$/,/sternum/],[/Ball/,2,/independent/],[/^Flexion$/,/^Flexors$/,113-98],[20*24/8,/^Flexion$/,/Perpendicular/],
 [/^Artery$/,/Lung bed/,/away from/],[/^No net/,/^Blood to air/,/partial pressure/],[/Blood capillary/,28-11,/Liver/],[/^Lung bed$/,12+3+6,/Left heart/,/^No$/],
 [/Circle/,10+15,/compatible receptor/],[181+(5-7)*5+3,/Falls/,/minus all/],[/Positive feedback/,78+(94-78)*1.5**2,/opposes/],[/Rises/,/Opposite/,/Positive feedback/,/odd number/],
 [/Left of/,17-14,/shared relationship/],[/Motor/,/Oxygen delivery/,/Tendon/,/^No$/],[6*2,19*18/6,/Neither/],[/Subject’s right/,15*3,/Left heart/,/omits depth/,/Screen left/]
];
for(const [i,keys] of challenge.entries()){
  const tail=i%4===3?'CAP':'T0'+(i%4+1);
  const mission=PlanetLessons['U04-P05-C0'+(1+Math.floor(i/4))+'-'+tail];
  check(mission.advanced(7),keys);
}
const transfer=[
 [/Subject’s left/,/Screen right/,/vertebral/],[/Epithelium/,/Lining/,/^No$/],[24*24/6,/Flexion/,/Perpendicular/],
 [/^Lung bed$/,4+4,/Left heart/,/^No$/],[/Falls/,/Same direction/,/odd number/],[/Subject’s left/,16,/Left heart/,/omits depth/]
];
for(const [i,m] of group.entries())check(m.transfer(9),transfer[i]);
let states=0;
for(const [country,m] of group.entries()){
  const combos=m.controls.reduce((z,c)=>z.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]),renders=new Set();
  for(const values of combos){
    const [a,b,c]=Object.values(values),data=m.experiment(values),row=data.rows.map(r=>r[1]);
    renders.add(m.draw({mode:'experiment',time:16,values,data}));
    switch(country){
      case 0:
        A.equal(row[2],(a+b+c)%2?'Screen right':'Screen left');
        A.equal(row[1],b?'Top':'Bottom');
        A.equal(row[3],c?'Subject’s left':'Subject’s right');break;
      case 1:
        A.equal(row[1],['Epithelium','Dense regular connective tissue','Nervous tissue'][a]);
        A.equal(row[2],['Lining a surface','Resisting pull','Carrying a signal'][a]);break;
      case 2:A.equal(parseFloat(row[2])*[2,3,4,6,8][a],24*(2**(b+1)));break;
      case 3:{
        const path=a?['Gut','Liver','Right heart','Lungs','Left heart','Tissue']:['Lungs','Left heart','Tissue'];
        const position=[0,1,path.length-2,path.length-1][b];
        A.equal(row[0],path[position]);A.equal(+row[1],position);break;
      }
      case 4:A.equal(row[3],(a+b+c)%2?'Negative feedback':'Positive feedback');break;
      case 5:
        A.equal(row[0],['Lung bed','Left heart','Limb bed'][b]);
        A.equal(row[2],a?(c?'Depth missing':b?'Subject’s left':'Subject’s right'):(c?'Distances not scaled':'Route stop '+(b+1)));break;
    }
    states++;
  }
  A.equal(renders.size,combos.length);
}

for(const [country,m] of group.entries()){
 for(const stage of ['advanced','transfer'])for(let i=0;i<100;i++){
  const item=m[stage](i),s=item.scene,adv=stage==='advanced';
  const [a,b,c,d,e]=s.match(/[+-]?\d+(?:\.\d+)?/g).map(Number);
  let keys;
  switch(country){
    case 0:{
      // Standard front-up projection viewed from the feet. Either switching
      // viewer or turning the spine upward flips the horizontal relationship.
      const changes=+s.includes('the head')+ +s.includes('at the top');
      const right=s.includes('right of center');
      keys=[right===Boolean(changes%2)?/Subject’s right/:/Subject’s left/,right===adv?/Screen left/:/Screen right/,/vertebral/];break;
    }
    case 1:{
      const clue=s.includes('Interpret window B')?s.split('Window B')[1]:s.split('Window B')[0];
      const type=clue.includes('collagen')?1:clue.includes('neurons')?2:0;
      keys=[[/Epithelium/,/Dense regular/,/Nervous/][type],[/Lining/,/Resisting/,/Carrying/][type],/^No$/];break;
    }
    case 2:keys=[a*b/(adv?d:c),/Flexion/,/Perpendicular/];break;
    case 3:keys=[/^Lung bed$/,adv?a+b+c:d+e,/Left heart/,/^No$/];break;
    case 4:{
      const sign=[...s.matchAll(/in the (same|opposite) direction/g)].reduce((v,m)=>v*(m[1]==='same'?1:-1),1);
      keys=[sign*a<0?/Falls/:/Rises/,sign<0?/Same direction/:/Opposite/,...adv?[/Positive feedback/]:[],/odd number/];break;
    }
    case 5:{
      const right=s.includes('right of the midline');
      keys=[right===s.includes('back view')?/Subject’s right/:/Subject’s left/,c*d,/Left heart/,/omits depth/,...adv?[right?/Screen left/:/Screen right/]:[]];break;
    }
  }
  check(item,keys);
 }
}
// A negative answer and an "insufficient information" distractor both express
// the limitation in these three prompts. Make that ambiguity a regression.
for(const id of ['C02-CAP','C04-CAP','C06-T02']){
  const m=PlanetLessons['U04-P05-'+id];
  for(const stage of ['transfer','advanced']) for(const q of m[stage](0).questions)
    if(q.options?.includes('No')) A.ok(!q.options.some(t=>/too little information/i.test(t)),q.ask);
}

let raw=null;
const store={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
const book=R.open(store,PlanetLessons);
for(const m of Object.values(PlanetLessons)){
  const act=(type,v={})=>A.ok(book.act(m,{type,...v}),m.id+' '+type);
  act('predict',{idea:1,reason:0,confidence:1});
  for(const t of m.trials)for(const [id,value] of Object.entries(t.values))if(book.page(m).values[id]!==value)act('set',{id,value});
  A.ok(R.ready(m,book.page(m)));
  const answer=()=>act('check',{answers:R.task(m,book.page(m)).questions.map(q=>q.options?q.answer:String(q.number))});
  act('pin');act('guide');answer();act('next');answer();act('practice');answer();
  A.equal(book.page(m).recalls,1);
}
const after=R.open(store,PlanetLessons);
for(const m of Object.values(PlanetLessons))A.deepEqual(after.page(m),book.page(m));

console.log('Anatomy independent checks',responses,'answers,',states,'capital settings,',Object.keys(PlanetLessons).length,'journal replays.');
