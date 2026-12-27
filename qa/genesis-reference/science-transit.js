/* Transit of a dark disk across a uniformly bright disk. Lengths in stellar radii.
   k = planet radius / star radius, b = impact parameter, x = sky-plane distance along the chord. */
'use strict';
const {source,rng}=require('./lib'),{discovery,play}=require('./science-rescue');
/* Blocked fraction by strip integration. No lens formula, so it is independent of the game code. */
function blocked(k,d,count=4000){
  const lo=Math.max(-1,d-k),hi=Math.min(1,d+k);
  if(hi<=lo)return 0;
  let sum=0;
  /* cosine spacing removes the square-root ends */
  for(let i=0;i<count;i++){
    const a=(i+.5)/count*Math.PI,x=(lo+hi)/2-(hi-lo)/2*Math.cos(a),w=(hi-lo)/2*Math.sin(a)*Math.PI/count;
    sum+=2*Math.min(Math.sqrt(Math.max(0,1-x*x)),Math.sqrt(Math.max(0,k*k-(x-d)**2)))*w;
  }
  return sum/Math.PI;
}
/* Contact times in units of stellar radii / speed, measured from mid-transit. */
function contacts(k,b=0,speed=1){
  const at=r=>b<r?Math.sqrt(r*r-b*b)/speed:null;
  const outer=at(1+k),inner=at(1-k);
  return {first:outer===null?null:-outer,second:inner===null?null:-inner,third:inner,fourth:outer,full:b<=1-k,none:outer===null};
}
/* The shipped formulas are closed over by render code. Lift the exact source text and run it. */
function lift(file,from,to,wrap){
  const text=source(file),a=text.indexOf(from),b=text.indexOf(to,a);
  if(a<0||b<0)throw Error(file+' changed: cannot find '+from);
  return Function('abs','acos','sqrt','min','max','PI','sin','clamp',wrap(text.slice(a,b+to.length)))(
    Math.abs,Math.acos,Math.sqrt,Math.min,Math.max,Math.PI,Math.sin,(x,lo,hi)=>Math.max(lo,Math.min(hi,x)));
}
function run(t){
  for(const [r,dip] of [[20,4],[10,1],[30,9]])t.close((r/100)**2*100,dip,1e-12,`brief fixture: ${r}% radius gives a ${dip}% dip`);
  t.close(blocked(.3,0),.09,1e-7,'strip integral at 30% radius is 9%');
  t.close(blocked(.1,.4)/blocked(.2,.4),.25,1e-6,'half the radius blocks a quarter of the light, not half');
  t.close(Math.sqrt(.09),.3,1e-15,'a 9% dip fits 30% radius and only 30% on a 1% dial');
  t.equal(Array.from({length:35},(_,i)=>i+1).filter(r=>Math.abs(r*r/100-9)<.3),[30],'a 0.3 point reading error still separates 29, 30 and 31% radius');
  t.equal(Array.from({length:35},(_,i)=>i+1).filter(r=>Math.abs(r*r/100-1)<=.3),[9,10,11],'the same 0.3 point error at a 1% dip fits 9, 10 or 11% radius: shallow dips are less certain');
  /* First contact and full overlap are different events. */
  const c=contacts(.2);
  t.close(c.first,-1.2,1e-12,'first contact is 1.2 stellar radii before the middle');t.close(c.second,-.8,1e-12,'full overlap starts at 0.8, not at first contact');
  t.ok(blocked(.2,1.2)===0&&blocked(.2,1.19)>0,'light starts to fall at first contact');
  t.ok(blocked(.2,1)<.02,'half the planet is not half the dip');
  t.ok(contacts(.2,.9).first!==null&&!contacts(.2,.9).full&&blocked(.2,.9)<.04,'a grazing crossing never reaches depth k squared');
  t.ok(contacts(.2,1.3).none,'above impact parameter 1 + k there is no transit');
  /* Same dip, different systems. This is why a dip is only a candidate. */
  t.close(.3**2,.5*(.3*Math.SQRT2)**2,1e-12,'9% fits 30% radius alone, or 42.4% with an equal companion in the pixel');
  t.ok(.09/2===.045,'science planet example: 30% radius with an equal companion gives 4.5%');
  /* Three shipped light curves against the strip integral. */
  const curves={
    'discovery/cosmos.js covered':lift('discovery/cosmos.js','function covered(r,x){','-1+r)*(d+1+r))))/PI;\n  }',s=>s+';return covered'),
    'trail-scenes.js dip':(f=>(r,x)=>f(r,50+x/.028)/100)(lift('trail-scenes.js','function dip(r,t){','/PI;\n  }',s=>s+';return dip')),
    'models/space.js light':lift('models/space.js','const d=Math.abs(x(t))/r,m=p.size/100;','/PI;',s=>'return (m0,x0)=>{const p={size:100*m0},r=1,x=()=>x0,t=0;'+s+'}')
  };
  const draw=rng(41);
  for(const [name,f] of Object.entries(curves)){
    let worst=0,rough=0;
    for(let i=0;i<1500;i++){const k=draw.range(.05,.35),x=draw.range(-1.45,1.45);worst=Math.max(worst,Math.abs(f(k,x)-blocked(k,Math.abs(x))))}
    for(const k of [.05,.1,.2,.3,.35])for(const edge of [1-k,1+k]){const p=f(k,edge-1e-9),q=f(k,edge+1e-9);if(!Number.isFinite(p)||!Number.isFinite(q)||Math.abs(p-q)>1e-4)rough++}
    t.ok(worst<2e-6,`${name} matches the strip integral over 1500 seeded cases (worst ${worst.toExponential(1)})`);
    t.equal(rough,0,name+' is finite and continuous at all four contacts');
  }
  const lab=discovery().get('exoplanets');
  for(let r=5;r<=30;r++){const p=play(lab,{r,t:.5});if(p.good!==(r===20)||!p.notes[0].includes(r===20?'one fifth':String(+(r*r/100).toFixed(2))))t.ok(false,'discovery exoplanets lab at '+r+'%')}
  t.ok(true,'discovery exoplanets lab accepts 20% only, over all 26 dial settings');
}
module.exports={run,blocked,contacts};
