/* Water and dissolved-salt bookkeeping. Litres (1 L of water = 1 kg here), millimoles, hours.
   The simulator below is a deliberately small reference. audit() is the reusable part: feed it the
   history of the production model (CC-05) and it reports every litre or millimole not explained. */
'use strict';
const {rng}=require('./lib');
const WATER=['tank','soil','plant','vapor','condensate','concentrate'],SALT=['tankSalt','soilSalt','concentrateSalt','capturedSalt'];
const sum=(s,keys)=>keys.reduce((n,k)=>n+(s[k]||0),0);
/* Each record is {state, flows:{waterIn,waterOut,saltIn,saltOut}} where flows cross the boundary
   during the step that produced the state. Internal moves are not listed. */
function audit(history,{water=WATER,salt=SALT,tol=1e-9}={}){
  const faults=[];
  history.forEach(({state,flows={}},i)=>{
    for(const k of [...water,...salt])if(state[k]!==undefined&&(!Number.isFinite(state[k])||state[k]<-tol))faults.push({step:i,kind:'negative or invalid '+k,amount:state[k]});
    if(!i)return;
    const was=history[i-1].state,f=k=>flows[k]||0;
    const dw=sum(state,water)-sum(was,water)-f('waterIn')+f('waterOut'),ds=sum(state,salt)-sum(was,salt)-f('saltIn')+f('saltOut');
    if(!(Math.abs(dw)<=tol))faults.push({step:i,kind:'water',amount:dw});
    if(!(Math.abs(ds)<=tol))faults.push({step:i,kind:'salt',amount:ds});
  });
  return faults;
}
/* Ordered update: irrigate, drain, transpire, condense, return. Every flow is limited by what is
   there, so nothing has to be clamped away afterwards. Vapour and condensate carry no salt. */
function step(s,p,dt=1){
  const n={...s},flows={waterIn:0,waterOut:0,saltIn:0,saltOut:0};
  const move=(from,to,amount,saltFrom,saltTo)=>{
    const q=Math.min(n[from],Math.max(0,amount)),k=saltFrom&&n[from]>0?n[saltFrom]*q/n[from]:0;
    n[from]-=q;if(saltFrom)n[saltFrom]-=k;
    if(to){n[to]+=q;if(saltTo)n[saltTo]+=k}
    return [q,k];
  };
  move('tank','soil',Math.min(p.irrigation*dt,Math.max(0,p.soilCapacity-n.soil)),'tankSalt','soilSalt');
  move('soil','tank',p.drainage*Math.max(0,n.soil-p.fieldCapacity)*dt,'soilSalt','tankSalt');
  move('soil','vapor',p.transpiration*(p.light??1)*dt);
  move('vapor','condensate',p.condense*n.vapor*dt);
  if(p.connected)move('condensate','tank',n.condensate);
  else{const [q]=move('condensate',null,n.condensate);flows.waterOut=q}
  return {state:n,flows};
}
function simulate(p,hours=48,start={tank:10,soil:3,plant:0,vapor:0,condensate:0,tankSalt:30,soilSalt:9}){
  const history=[{state:{...start}}];
  for(let i=0;i<hours;i++)history.push(step(history[i].state,typeof p==='function'?p(i):p));
  return history;
}
const BASE={irrigation:.25,soilCapacity:4,fieldCapacity:3,drainage:.2,transpiration:.2,condense:.5,connected:true};
const daily=p=>i=>({...BASE,...p,light:i%24<14?1:.1});           // fictional 14 h day, 10% flow at night
/* Desalination: recovery = product water / feed water, rejection = 1 - product conc / feed conc. */
function desalinate(volume,conc,recovery,rejection){
  const product=volume*recovery,productConc=conc*(1-rejection),rest=volume-product;
  return {product,productConc,concentrate:rest,concentrateConc:(volume*conc-product*productConc)/rest};
}
/* Ideal conductivity at 25 C, microsiemens per cm, from limiting ionic molar conductivities.
   Textbook values, S cm2/mol. Real solutions read lower as concentration rises. */
const ION={Na:50.1,K:73.5,Cl:76.35,halfCa:59.5};
const EC=(name,c)=>c*({NaCl:ION.Na+ION.Cl,KCl:ION.K+ION.Cl,CaCl2:2*ION.halfCa+2*ION.Cl}[name]);
function run(t){
  const closed=simulate(daily({})),open=simulate(daily({connected:false}));
  t.equal(audit(closed).length,0,'closed loop: water and salt balance at each of 48 hourly steps');
  t.equal(audit(open).length,0,'open return: the lost litres are all declared as boundary flow');
  const first=closed[0].state,last=closed[48].state,dry=open[48].state;
  t.close(sum(last,WATER),13,1e-9,'closed loop still holds 13 L after two days');
  t.ok(last.tank<first.tank&&sum(last,WATER)-last.tank>3,'yet its tank reads lower, because water sits in soil, vapour and pipes');
  const lost=open.slice(1).reduce((n,h)=>n+h.flows.waterOut,0);
  t.close(13-sum(dry,WATER),lost,1e-9,'open return: storage falls by exactly the drained condensate ('+lost.toFixed(3)+' L)');
  t.close(sum(dry,SALT),39,1e-9,'open return loses water but no salt, because condensate carries none');
  t.ok(sum(dry,SALT)/(dry.tank+dry.soil)>39/13,'so what remains is saltier: an open return raises concentration as well as lowering volume');
  t.ok(last.soilSalt>first.soilSalt,'even a perfect water loop moves salt from tank to soil ('+last.soilSalt.toFixed(1)+' of 39 mmol). A closed water loop is not a steady nutrient loop');
  /* Closed form: constant tank volume V fed by pure returns, drawn at q. S = S0 exp(-q t / V). */
  let S0=30;const V=10,q=.25,dt=1e-3;for(let i=0;i<48/dt;i++)S0-=S0/V*q*dt;
  t.close(S0,30*Math.exp(-q*48/V),.01,'tank salt under pure return decays as exp(-q t / V)');
  /* Exhaustion. Nothing below zero, nothing invented, and the shortfall is visible. */
  const empty=simulate({...BASE,connected:false,transpiration:2,condense:1},48);
  t.equal(audit(empty).length,0,'resource exhaustion keeps the balance');t.ok(empty[48].state.tank<1e-6,'and the tank really empties');
  t.ok(JSON.stringify(simulate(daily({})))===JSON.stringify(closed),'the same case replays identically, so rewind is exact');
  /* The auditor must notice the mistakes the brief warns about. */
  const spoil=(name,f)=>{const h=JSON.parse(JSON.stringify(closed));f(h);const a=audit(h);t.ok(a.length>0,'balance audit catches '+name+' ('+(a[0]&&a[0].kind)+')')};
  spoil('evaporation that deletes water',h=>{for(const r of h.slice(5))r.state.vapor=0});
  spoil('salt clamped at a ceiling',h=>{for(const r of h.slice(9))r.state.soilSalt=Math.min(r.state.soilSalt,9)});
  spoil('a store below zero hidden by another',h=>{h[7].state.tank+=20;h[7].state.soil-=20});
  spoil('an undeclared leak',h=>{h[20].state.tank-=.01});
  spoil('NaN',h=>{h[3].state.soil=NaN});
  const random=rng(61);let faults=0;
  for(let i=0;i<500;i++){const p={irrigation:random.range(0,2),soilCapacity:random.range(3,6),fieldCapacity:random.range(1,4),drainage:random.range(0,1),transpiration:random.range(0,2),condense:random.range(0,1),connected:random.next()<.5};faults+=audit(simulate(p,60)).length}
  t.equal(faults,0,'500 random parameter sets keep both balances for 60 h');
  /* Treatment fixtures. */
  const d=desalinate(10,40,.6,.95);
  t.close(d.product,6,1e-12,'desalination: 6 L of product from 10 L');t.close(d.productConc,2,1e-9,'product at 2 mmol/L');
  t.close(d.concentrateConc,97,1e-9,'concentrate: 4 L at 97 mmol/L');t.close(d.product*d.productConc+d.concentrate*d.concentrateConc,400,1e-9,'all 400 mmol are accounted for');
  t.close(desalinate(10,40,.6,0).concentrateConc,40,1e-12,'no rejection leaves both streams alike');
  t.close(desalinate(10,40,.6,1).concentrateConc,100,1e-9,'perfect rejection puts all salt in the concentrate');
  t.ok(desalinate(10,40,.999,1).concentrateConc>1e4,'recovery near 100% is impossible in practice: concentration diverges');
  /* A particle filter changes grit and clarity, not ions. */
  const filter=x=>({...x,grit:x.grit*(1-.98)}),muddy=filter({volume:2,grit:500,salt:2}),clear=filter({volume:2,grit:0,salt:80});
  t.ok(muddy.salt===2&&clear.salt===80&&muddy.grit<=10.001,'filtering clears the muddy sample and leaves both salt amounts unchanged');
  /* Conductivity does not name the salt. */
  const same=EC('NaCl',10)/EC('KCl',1);
  t.close(EC('KCl',same),EC('NaCl',10),1e-9,`10 mmol/L NaCl and ${same.toFixed(2)} mmol/L KCl read the same (${EC('NaCl',10).toFixed(0)} uS/cm ideal)`);
  t.close((1+.02*(35-25))/(1+.02*(15-25)),1.5,1e-12,'at 2% per degree one sample reads 50% higher at 35 C than at 15 C, so compare at 25 C');
  /* Dilution and mixing. */
  t.close(3*14/6,7,0,'3 L at 14 mmol/L made up to 6 L is 7 mmol/L');
  t.close((2*10+3*20)/5,16,0,'mixing 2 L at 10 with 3 L at 20 gives 16 mmol/L, not the plain mean 15');
}
module.exports={run,audit,simulate,step,desalinate,EC,WATER,SALT,BASE};
