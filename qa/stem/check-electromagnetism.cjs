'use strict';
// Separate worked examples derived from the displayed measurements alone.
// No production save, device runtime, third-party library or authored test keys.
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/electromagnetism');
require('../../game/stem/worlds/projects');
const group=[1,2,3,4,5,6].map(n=>PlanetLessons['U02-P03-C0'+n+'-CAP']);
const project=PlanetLessons['U02-P03-PROJECT'];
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
 // Electron loss, inverse-square scaling, perpendicular vectors, cancellation.
 [21-(9+3),/combined charge fixed/],[225*16/25,/attractive/],[Math.hypot(45,60),/^Southwest/],[9*5**2,/remains balanced/],
 // Force on a negative probe, signed flux, nested surfaces, long line source.
 [-5*9,/^No$/],[(9-18)*4,/other faces/],[4-(-9),/many arrangements/],[27/3,/along each cap/],
 // Electrostatic work, fixed-charge capacitance, energy, potential slope.
 [17-54/6,/path independent/],[20/2,/exchange charge/],[9*3**2/2,/Mechanical work/],[-1100*.04,/Reverse the sequence/],
 // Opposed charge streams, current mismatch, node balance, parallel loads.
 [(50-5)/5,/despite motion/],[45/5,/more than doubles/],[9-17,/Reverse/],[45/(7-2),/too high/],
 // Transverse speed, flux return, signed Faraday law and negative pickup slope.
 [2*10*2,/helix/],[9*6/4,/Zero/],[-10*2/2,/open/],[-12*3*4,-12*(-3)*(-8),/slope can reverse/],
 // Displacement plus leakage, E/c, projected area, half-amplitude product.
 [9*3+6,/conduction/],[90,/magnetic peak is too high/],[9*4*3/2,/Zero energy/],[18,18*2*3,/correlation/]
];
for(const [i,keys] of challenge.entries()){
  const tail=i%4===3?'CAP':'T0'+(i%4+1);
  const mission=PlanetLessons['U02-P03-C0'+(1+Math.floor(i/4))+'-'+tail];
  check(mission.advanced(7),keys);
}
const transfer=[
 [54,108-54,/^Right$/],[99/9,/normal and equally/],[22/.02,/^Right$/,/^Zero$/],
 [22,22*22,/stay fixed/],[-12*(-2)*2,/Polarity reverses/],[-48,-24,/relative phase/]
];
for(const [i,m] of group.entries())check(m.transfer(9),transfer[i]);
// The calibrated response ratio is 4/3 in both cases. The worst-case
// difference adds the scaled low-frequency uncertainty and the high one.
check(project.transfer(3),[/Keep turns/,/Divide the low/,22,/^1 mV$/,/Sweep known/,/ranges overlap/]);
check(project.advanced(2),[/Keep turns/,/Divide the low/,432,/^0\.6 mV$/,/Sweep known/,/exceeds the bound/]);
let states=0;
const near=(x,y,tolerance=.00001)=>A.ok(Math.abs(x-y)<=tolerance,x+' versus '+y);
for(const [j,m] of [...group,project].entries()){
  const combos=m.controls.reduce((z,c)=>z.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
  for(const values of combos){
    const [a,b,c]=Object.values(values);
    const rows=m.experiment(values).rows.map(([label,v])=>String(v));
    const read=i=>parseFloat(rows[i].replace('−','-'));
    if(j===0){
      near(read(4),9*(1-[1,4,-1][a]/((1+b)**2)));
    }else if(j===1){
      const radius=a+1,off=radius*[0,.5,-.5][b];
      near(read(2),36/(radius+off)**2);near(read(3),36/(radius-off)**2);
      near(read(4),4);A.equal(rows[5],b?'No':'Yes');
    }else if(j===2){
      near(read(2),[4,-4,8][b]/[.01,.02,.04][a]);near(read(4),0);
      A.equal(rows[3],b===1?'Left':'Right');
    }else if(j===3){
      const V=2*(1+a),I=V*(.5+1/[1,2,4][b]);
      near(read(4),I);near(read(5),V*I);
    }else if(j===4){
      const x=a-4,v=[1,2,-2,0][b],dt=.00001;
      const flux=t=>320/(4+(x+t*v)**2);
      // Readings round to six significant figures.
      near(read(2),flux(0)/10);near(read(3),(flux(-dt)-flux(dt))/(2*dt),.000051);
    }else if(j===5){
      const E=2*(b+1),lag=[0,Math.PI,Math.PI/2][a];
      let avg=0;
      for(let i=0;i<64;i++){
        const phase=Math.PI*i/32;
        avg+=E*Math.sin(phase)*2*Math.sin(phase-lag)/64;
      }
      near(read(3),avg);
      A.equal(rows[4],['Right','Left','None'][a]);
    }else{
      const f=[0,9,12,16,24,48][a],open=f*(2+b),gain=c?1/Math.hypot(1,f/12):1;
      [open,gain,open*gain,open*(1-gain),c?180*Math.atan(f/12)/Math.PI:0].forEach((v,i)=>near(read(i),v,.000501));
    }
    states++;
  }
}
let raw=null;
const store={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
const book=R.open(store,PlanetLessons);
for(const m of [...group,project]){
  const act=(type,v={})=>A.ok(book.act(m,{type,...v}),m.id+' '+type);
  act('predict',{idea:1,reason:0,confidence:1});
  for(const t of m.trials)for(const [id,value] of Object.entries(t.values))if(book.page(m).values[id]!==value)act('set',{id,value});
  A.ok(R.ready(m,book.page(m)));
  const answer=()=>act('check',{answers:R.task(m,book.page(m)).questions.map(q=>q.options?q.answer:String(q.number))});
  act('pin');act('guide');answer();act('next');answer();act('practice');answer();
  A.equal(book.page(m).recalls,1);
}
const after=R.open(store,PlanetLessons);
for(const m of [...group,project])A.deepEqual(after.page(m),book.page(m));
console.log('Electromagnetism independent responses',responses,'states',states,'replayed',group.length+1);
