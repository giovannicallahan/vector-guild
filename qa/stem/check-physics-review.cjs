'use strict';
// Independent worked cases taken only from the text and inputs displayed.
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/projects');
const entries=[4,5,6].map(i=>PlanetLessons['U02-P0'+i+'-PROJECT']);
const phases=['transfer','advanced'];
const coverage=Object.fromEntries(phases.map(k=>[k,{winners:new Set(),returnVisits:new Set(),clocks:new Set()}]));
const near=(x,y)=>A.ok(Math.abs(x-y)<.000501,x+' vs '+y);
let states=0,replies=0;
function solve(q,value){
  if(typeof value==='number'){
    A.equal(R.grade(q,String(value)),true,q.ask+' should accept '+value);
    A.equal(R.grade(q,String(value+1)),false);
  }else{
    const matches=q.options.map(text=>value.test(text));
    A.equal(matches.filter(Boolean).length,1,q.ask);
    matches.forEach((correct,i)=>A.equal(R.grade(q,i),correct,q.options[i]));
  }
  replies++;
}
function decisive(scene,pattern){
  const result=scene.match(pattern);
  A.ok(result,scene);
  return result.slice(1).map(Number);
}
function fringeRange(M,m,b){
  // Evaluate corner pairs directly. Add matching extrema when their
  // admissible intervals overlap. Exclude zero total and inverted labels.
  const values=[];
  for(const high of [M-b,M+b])for(const low of [Math.max(0,m-b),m+b]){
    if(high>=low&&high+low>0)values.push((high-low)/(high+low));
  }
  if(M-b<=m+b)values.push(0);
  return [Math.min(...values),Math.max(...values)];
}
for(const [j,m] of entries.entries()){
  const combinations=m.controls.reduce((z,c)=>z.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
  for(const values of combinations){
    const [a,b,c]=Object.values(values),d=m.experiment(values),rows=d.rows.map(row=>row[1]);
    A.ok(d.ready);states++;
    if(j===0){
      const diameter=[75,100,150,200][a],signal=[27,48,108,192][a],noise=[8,16,32][c];
      near(parseFloat(rows[1]),126/diameter);near(parseFloat(rows[3]),signal);near(parseFloat(rows[4]),signal/noise);
      A.equal(rows[5]==='Eligible',diameter>=105&&b===0&&signal>=5*noise);
    }else if(j===1){
      // Weak-field fractional frequency correction from GM/(Rc²) and
      // v²/c² = GM/(rc²) in a circular orbit.
      const q=[1.25,1.4,1.5,2,4][a],usec=1e6*[10000,20000,40000][b];
      const u=7e-10,combined=(u-1.5*u/q)*usec;
      near(parseFloat(rows[3]),[0,-.5*u*usec/q,(u-u/q)*usec,combined][c]);
      near(parseFloat(rows[4]),combined);
    }else{
      const V=[0,.4,.8,1][a],bound=[5,15,30][c];
      const range=fringeRange(100+100*V,100-100*V,bound);
      near(parseFloat(rows[0]),100*(1-V)+200*V*Math.cos(b*Math.PI/8)**2);
      near(d.model.lo,range[0]);near(d.model.hi,range[1]);
      A.equal(rows[4]==='Compatible',range[0]===0);
    }
  }
  for(const phase of phases)for(let i=0;i<65;i++){
    const {winners,returnVisits,clocks}=coverage[phase];
    const {scene,questions:qs}=m[phase](i),defense=phase==='advanced';
    if(j===0){
      const [sep]=decisive(scene,/separation ([\d.]+) arcsec/);
      const aperture=decisive(scene,/from ([\d.]+), ([\d.]+), ([\d.]+) mm/);
      const [signal,see,noise,seen,again]=decisive(scene,/signal = ([\d.]+) counts.*First night seeing ([\d.]+), noise ([\d.]+)\. Repeat .* seeing ([\d.]+) and noise ([\d.]+)\./);
      const counts=D=>signal*(D/aperture[1])**2;
      const diam=Math.min(...aperture.filter(D=>126<=D*sep+1e-9&&see<=sep&&counts(D)>=5*noise-1e-9));
      A.ok(Number.isFinite(diam));
      winners.add(aperture.indexOf(diam));
      returnVisits.add(seen>sep?'seeing':counts(diam)<5*again?'noise':'pass');
      solve(qs[2],defense?counts(diam)/again:diam);
      solve(qs[5],seen>sep?/Seeing blocks/:counts(diam)<5*again?/Noise blocks/:/passes the screening/);
    }else if(j===1){
      const [q,t,gain,penalty,seen,unc]=decisive(scene,/Radius ([\d.]+) R\. Over (\d+) s.*gain of ([\d.]+) μs.*penalty of ([\d.]+) μs.*ground = ([\d.-]+) ± ([\d.]+)/);
      const forecast=(7-10.5/q)*t/10000;
      near(gain-penalty,forecast);
      solve(qs[2],+(defense?seen-forecast:forecast).toFixed(4));
      const zero=Math.abs(seen)<=unc+1e-10,combined=Math.abs(seen-forecast)<=unc+1e-10;
      A.ok(zero||combined,'At least one of the three offered model combinations must match the numbers');
      clocks.add(zero&&combined?'both':combined?'combined':'zero');
      solve(qs[3],zero&&combined?/Both predictions/:combined?/Only the combined/:/Only universal/);
      solve(qs[5],zero&&combined?/indistinguishable/i:zero?/favors zero/i:defense?/supports the combined prediction/:/distinguishes the two/);
    }else{
      const [M,m0,bound]=decisive(scene,/Counts (\d+) and (\d+).*±(\d+)/),[lo,hi]=fringeRange(M,m0,bound);
      solve(qs[2],+(defense?hi:1-2*m0/(M+m0)).toFixed(5));
      const flat=lo<=0,visible=lo<=.6&&.6<=hi;
      solve(qs[5],flat&&visible?/Both remain/:flat?/Only the flat/:visible?/Only the 0\.6/:/Neither/);
    }
  }
}
for(const {winners,returnVisits,clocks} of Object.values(coverage)){
  A.deepEqual(winners,new Set([0,1,2]));
  A.deepEqual(returnVisits,new Set(['seeing','noise','pass']));
  A.deepEqual(clocks,new Set(['combined','zero','both']));
  console.log('Optics winning positions',...winners,'return decisions',...returnVisits,'clock matches',...clocks);
}
console.log('Physics P04–06 independent project checks',states,'workshop settings and',replies,'scored responses');
