/* Existing lessons that 5.2 links to or borrows from. Each solver reads only the prompt text and
   works the problem again, then the shipped answer must agree. Two of the three slots with a
   division or root are checked by substituting the shipped answer back into the question. */
'use strict';
const {sandbox}=require('./lib');
const near=(a,b)=>Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b));
const O=16,H=1,C=12,waterMass=2*H+O,co2=C+2*O;
/* v = numbers in reading order, x = shipped answer. Return true when the question is satisfied. */
const SOLVE={
  chem:[
    [(v,x)=>x===v[0]*2,(v,x)=>x*4===v[0],(v,x)=>x===v[0]*2+v[1]],
    [(v,x)=>v[1]===waterMass&&near(x,v[0]*waterMass),(v,x)=>v[1]===co2&&near(x*co2,v[0]),(v,x)=>v[2]===waterMass&&near(x*waterMass+v[1],v[0])],
    [(v,x)=>near(x*v[1],v[0]),(v,x)=>near(x/v[0],v[1]),(v,x)=>near(x*v[2],v[0]*v[1])&&v[2]>v[0]],
    [(v,x)=>near(2*x,v[0]),(v,x)=>near(x/2,v[0]),(v,x)=>{const h2=v[0]/waterMass*2*H;return near(x+h2,v[0])}],
    [(v,x)=>near(2*x,v[0]),(v,x)=>near(x,Math.min(v[0],2*v[1])),(v,x)=>near(x+2*v[1],v[0])&&x>=0],
    [(v,x)=>near(v[0]*x/100,v[1])&&x<=100,(v,x)=>near(x/v[0]*100,v[1]),(v,x)=>near(x,v[0]*(v[1]/100)*(v[2]/100))&&x<v[0]]],
  astro:{5:[(v,x)=>near(x,(v[0]/100)**2*100),(v,x)=>near((x/v[0])**2*100,v[1]),(v,x)=>near(x,(1-(2-(v[0]/100)**2)/2)*100)]},
  exoplanets:[
    [(v,x)=>near(v[0]-x,v[1]),(v,x)=>near(v[0]*(1-x/100),v[1]),(v,x)=>near((v[0]-v[2])*(1-x/100)+v[2],v[1])],
    [(v,x)=>v[0]+x===v[1],(v,x)=>x===v[0]+v[1]*v[2],(v,x)=>near(v[0]+x*(v[2]+1),v[1])],
    [(v,x)=>x*v[1]===v[0],(v,x)=>near(x*(v[0]-1),v[1]),(v,x)=>{let n=0;for(let m=0;m<=v[1];m+=v[0])n++;return x===n-v[2]&&x>0}],
    [(v,x)=>x===v[0]*v[1],(v,x)=>near(x*v[1],v[0]),(v,x)=>x===v[0]*v[1]*60],
    [(v,x)=>2*x===v[0],(v,x)=>v[0]+2*x===v[1],(v,x)=>x+2*v[1]===v[0]],
    [(v,x)=>x+v[1]===v[0],(v,x)=>x===(v[1]-v[0])/v[1]*100,(v,x)=>near(x*v[0]/100+v[2],v[1])&&x<=100]],
  telescopes:{0:[(v,x)=>near(x,(v[0]*v[0])/(v[1]*v[1])),(v,x)=>near((x/v[0])**2,v[1]),(v,x)=>near(x,v[1]*v[2]*(v[3]/v[0])**2)]},
  rivers:{4:[(v,x)=>x===v[0]+v[1],(v,x)=>x+v[1]===v[0],(v,x)=>x+v[2]===v[0]+v[1]],5:[(v,x)=>x===v[0]-v[1],(v,x)=>near(x*(v[0]-v[1]),v[2]),(v,x)=>near(x-v[0],v[1]*(v[2]-v[3]))]},
  wetlands:{3:[(v,x)=>x===v[0]*v[1],(v,x)=>near(x*v[1],v[0]),(v,x)=>near(x/v[2]+v[1],v[0])],5:[(v,x)=>near(x,v[0]*v[1]/100*1000),(v,x)=>near(v[1]*x/100*1000,v[0]),(v,x)=>near(v[2]*x,v[0]*v[1])]},
  canopy:{1:[(v,x)=>near(v[0]*x/100,v[1]),(v,x)=>near(x/v[0]*100,v[1]),(v,x)=>near(x*(1-v[1]/100),v[0])],5:[(v,x)=>x===v[0]*v[1],(v,x)=>x===v[0]*v[1]+v[2]*v[3],(v,x)=>near(x*(v[1]+v[3]),v[0]*v[1]+v[2]*v[3])]},
  forests:{3:[(v,x)=>near(x*v[1],v[0]),(v,x)=>x===v[0]*v[1],(v,x)=>near(x*(v[1]+v[3]),v[0]+v[2])]}
};
/* Digits inside a formula such as H2O use subscripts, so a plain digit scan skips them. */
const numbers=p=>(p.replace(/,(?=\d{3})/g,'').match(/\d+(?:\.\d+)?/g)||[]).map(Number);
function reviewed(){
  return Object.entries(SOLVE).flatMap(([id,list])=>Object.entries(list).map(([i,slots])=>({id,lesson:+i,slots})));
}
function run(t,{rolls=300}={}){
  const w=sandbox(['gen-core.js','voyages/science.js','voyages/cosmos.js','voyages/habitats.js','voyages/fieldwork.js']);
  const facts={lessons:0,variants:0,draws:0,planetTooLarge:0,planetDraws:0,chordMax:0,tooMany:0,tooManyDraws:0};
  for(const {id,lesson,slots} of reviewed()){
    const L=w.MCVoyages[id].lessons[lesson];facts.lessons++;
    slots.forEach((solve,slot)=>{
      const wrong=[];facts.variants++;
      for(let i=0;i<rolls;i++){
        const seed=1+i*7919,q=L.draw(w.Gen.rng(seed,id+':v'+(3*lesson+slot+1),i%5).int,slot),v=numbers(q.prompt);facts.draws++;
        let good=false;try{good=solve(v,q.answer)&&Number.isFinite(q.answer)&&q.answer>=0&&q.answer===+q.answer.toFixed(4)}catch(e){/* counted below */}
        if(!good)wrong.push(q.prompt+' => '+q.answer);
        if(id==='astro'&&slot===1){facts.planetDraws++;if(q.answer>150)facts.planetTooLarge++}
        if(id==='exoplanets'&&lesson===5&&slot===2){facts.tooManyDraws++;if(v[1]>v[0])facts.tooMany++}
        if(id==='exoplanets'&&lesson===3&&slot===2)facts.chordMax=Math.max(facts.chordMax,q.answer);
      }
      t.ok(!wrong.length,`${id} lesson ${lesson+1} slot ${slot+1} "${L.title}": ${rolls} draws re-solved`+(wrong.length?`, ${wrong.length} wrong, e.g. ${wrong[0]}`:''));
    });
  }
  t.known('S3',facts.tooMany>0,`exoplanets lesson 6 slot 3: ${facts.tooMany} of ${facts.tooManyDraws} draws record more dips than were expected, which cannot happen`);
  t.known('S4',facts.planetTooLarge>0,`astro lesson 6 slot 2: ${facts.planetTooLarge} of ${facts.planetDraws} draws name a "planet" over 150 thousand km in radius (Jupiter is about 70)`);
  t.known('S5',facts.chordMax<1e5,`exoplanets lesson 4 slot 3: the longest stellar chord drawn is ${facts.chordMax} km (the Sun is about 1,390,000 km across)`);
  return facts;
}
module.exports={run,reviewed,SOLVE,numbers};
