/* Plant health and gas exchange. All rates are fictional teaching values except where marked.
   The checks are about direction, balance and whether evidence can separate causes. */
'use strict';
/* Net CO2 uptake over a day, mol. gross and dark in micromol per m2 of leaf per second. */
const net=(area,gross,dark,dayHours,light=1)=>area*(gross*light*dayHours-dark*24)*3600e-6;
const breakEven=(gross,dark,dayHours)=>dark*24/(gross*dayHours);
/* Water uptake needs moisture AND oxygen at the root AND a usable salt level. */
const ramp=(x,lo,hi)=>Math.max(0,Math.min(1,(x-lo)/(hi-lo)));
const oxygen=moisture=>ramp(1-moisture,.05,.3);                     // air space left in the pores
const uptake=({moisture,salt=0})=>Math.min(ramp(moisture,.1,.35),oxygen(moisture))*(1-ramp(salt,20,80));
/* Reference checks for any uptake model f({moisture, salt}) in 0..1. Used for CC-05 as well. */
function judgeUptake(f){
  const p=[],say=(bad,text)=>{if(bad)p.push(text)};
  say(!(f({moisture:.08})<f({moisture:.4})),'dry soil must limit uptake');
  say(!(f({moisture:.98})<f({moisture:.5})),'saturated soil must limit uptake through low root oxygen');
  say(!(f({moisture:.2})>f({moisture:.08})),'watering a dry pot must help');
  say(f({moisture:1})>f({moisture:.97}),'watering a waterlogged pot must not help');
  say(!(f({moisture:.6})>f({moisture:.98})),'draining a waterlogged pot must help');
  say(f({moisture:.02})>f({moisture:.08}),'draining a dry pot must not help');
  say(!(f({moisture:.5,salt:70})<f({moisture:.5,salt:0})),'high salt must limit uptake at good moisture');
  for(let m=0;m<=1;m+=.01)for(const salt of [0,40,200]){const v=f({moisture:m,salt});if(!(v>=0&&v<=1)){say(true,'uptake out of range');m=2;break}}
  return p;
}
/* Four causes from the brief against what each instrument would show. */
const SIGNS={
  'low light':{light:'low',moisture:'ok',conductivity:'ok',rootAir:'ok',reservoir:'steady'},
  'excess salts':{light:'ok',moisture:'ok',conductivity:'high',rootAir:'ok',reservoir:'steady'},
  'poor root aeration':{light:'ok',moisture:'high',conductivity:'ok',rootAir:'low',reservoir:'steady'},
  'open return line':{light:'ok',moisture:'low',conductivity:'high',rootAir:'ok',reservoir:'falling'}
};
function separating(signs=SIGNS){
  const tools=Object.keys(Object.values(signs)[0]),sets=[];
  for(let m=1;m<1<<tools.length;m++){
    const use=tools.filter((_,i)=>m>>i&1);
    if(sets.some(s=>s.every(x=>use.includes(x))))continue;
    if(new Set(Object.values(signs).map(s=>use.map(k=>s[k]).join())).size===Object.keys(signs).length)sets.push(use);
  }
  return sets.filter(s=>!sets.some(q=>q!==s&&q.length<s.length&&q.every(x=>s.includes(x))));
}
function run(t){
  t.ok(net(.01,10,1,14)>0,'a lit day outweighs a full day of respiration in the reference case');
  t.ok(net(.01,10,1,0)<0,'darkness is a net release of CO2 and a net use of oxygen');
  t.close(net(.01,10,1,0),-.01*24*3600e-6,1e-15,'respiration runs for all 24 h, not only at night');
  t.close(breakEven(10,1,14),24/140,1e-12,'break-even light share is dark x 24 / (gross x day) = 17%');
  t.ok(net(.01,10,1,14,.15)<0&&net(.01,10,1,14,.2)>0,'a cloudy day can turn a daytime producer into a full-cycle loser');
  t.ok(.01*(10*.15-1)*3600e-6>0,'in that case noon still shows net uptake, so one midday reading is not enough evidence');
  /* One seedling and one person. 0.84 kg O2 per day is a NASA planning figure quoted from memory. */
  const person=840/32,seedling=net(.01,10,1,14),ratio=person/seedling;
  t.ok(ratio>5000&&ratio<8000,`one crew member needs about ${Math.round(ratio/100)*100} times the oxygen this 100 cm2 seedling releases`);
  /* Water used up as a reactant: one H2O per CO2 fixed. */
  const reactant=seedling*18,transpired=200;
  t.ok(reactant/transpired<.001,`photosynthesis binds ${reactant.toFixed(3)} g of water a day, under 0.1% of a 200 g transpiration flow, so ignoring it is fair if stated`);
  t.equal(judgeUptake(uptake),[],'reference uptake model passes every direction check');
  const broken={'more water is always better':({moisture,salt=0})=>ramp(moisture,.1,.35)*(1-ramp(salt,20,80)),'salt ignored':({moisture})=>uptake({moisture}),'constant':()=>.5,'unclamped':x=>uptake(x)*3-1};
  for(const [name,f] of Object.entries(broken))t.ok(judgeUptake(f).length>0,'uptake check rejects a model where '+name+' ('+judgeUptake(f)[0]+')');
  t.ok(uptake({moisture:.08})<.1&&uptake({moisture:.98})<.1,'drought and waterlogging give the same low uptake, so wilting alone is ambiguous');
  /* Delay: a first-order response. A sampled model must not depend on the time step. */
  const settle=(steps,tau=12)=>{let x=.2;for(let i=0;i<steps;i++)x=1+(x-1)*Math.exp(-24/steps/tau);return x};
  t.close(settle(4),settle(960),1e-12,'exact exponential update gives the same recovery after 24 h at any step');
  t.ok(settle(24)>.85&&1+(.2-1)*Math.exp(-1/12)<.3,'recovery is visible after a day and barely visible after an hour');
  const sets=separating();
  t.ok(sets.length>0,'four causes can be told apart by: '+sets.map(s=>s.join(' + ')).join(' or '));
  t.ok(!sets.some(s=>s.length===1),'no single instrument separates all four causes, so "I need more evidence" is right after one reading');
  const pair=(a,b)=>Object.keys(SIGNS[a]).filter(k=>SIGNS[a][k]!==SIGNS[b][k]);
  t.equal(pair('excess salts','open return line'),['moisture','reservoir'],'high conductivity alone confuses excess salts with an open return line');
  return sets;
}
module.exports={run,net,breakEven,uptake,judgeUptake,separating,SIGNS};
