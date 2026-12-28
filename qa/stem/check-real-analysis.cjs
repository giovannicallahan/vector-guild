'use strict';
// Independent grade and state audit. Solve visible cases without consulting
// the keys, then require the journal grader to accept only those answers.
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/real-analysis');
require('../../game/stem/worlds/projects');
const group=[1,2,3,4,5,6].map(n=>PlanetLessons['U01-P10-C0'+n+'-CAP']);
const project=PlanetLessons['U01-P10-PROJECT'];
const negation=/violation .* at or after every cutoff/,sup=/bounds .* above and every smaller/,proof=/bound on all later errors/;
const compact=/convergent subsequence of locations/,mvt=/mean value theorem/,uniform=/Uniform convergence of the integrable/;
const cases=[
 // Round four has a violation at every seventh term or has only the one at 7.
 [[12,negation],[14,/^No$/,negation],[8,/^Yes$/,negation]],
 // The top endpoint 9 is included in both and 2*9 + 2 exceeds the bonus.
 [[9,sup],[20,/^Yes$/,sup],[20,/^Yes$/,/^Yes$/]],
 // Need N > 9*6 or N^2 > 9*6. Do not replace strict by weak inequality.
 [[13],[5,55,/sum of magnitudes/,proof],[5,8,/sum of magnitudes/,proof]],
 [[/Continuity at one/,compact],[18,/Both extraction/,compact],[18,/Continuity fails/,compact]],
 // Integrating a Lipschitz bound yields 12/n on the left and 6/n at midpoints.
 [[2],[6,/halves/,mvt],[3,/two half-width triangles/,mvt]],
 // Width 2/n times height 6n, divided by 2. The defense needs 12/N < 1/7.
 [[1,uniform],[6,/^No$/,uniform],[85,/estimate gives uniform/,uniform]]
];
function respond(q,key){
  if(key instanceof RegExp){
    const matches=q.options.map((o,i)=>key.test(o)?i:-1).filter(i=>i>=0);
    A.equal(matches.length,1,q.ask);
    return matches[0];
  }
  return String(key);
}
let responses=0;
function check(qs,expected){
  A.equal(qs.length,expected.length);
  for(const [i,q] of qs.entries()){
    const v=respond(q,expected[i]);
    A.equal(R.grade(q,v),true,q.ask);responses++;
    if(q.options)q.options.forEach((_,k)=>A.equal(R.grade(q,k),k===v));
    else A.equal(R.grade(q,String(+v+1)),false);
  }
}
for(const [i,m] of group.entries()){
  check(m.guide,cases[i][0]);
  check(m.transfer(4).questions,cases[i][1]);
  check(m.advanced(4).questions,cases[i][2]);
}
check(project.guide,[7,/odd and even subsequences/]);
for(const [i,N] of [[4,12],[5,41]]){
  for(const phase of ['transfer','advanced']){
    const qs=project[phase](i).questions;
    check(qs,[/Given any ε > 0, choose N/,/error is .*≤.*Choose N >/,N,
      i===4?/constant subsequences have distinct limits/:/increases without an upper bound/,
      /preceding index|previous index|preceding term|previous term|N − 1|N-1/,
      phase==='advanced'?/shrinking error proves/:/increases and is bounded above/]);
  }
}
const asNumber=value=>{
  const [n,d=1]=String(value).split('/').map(parseFloat);
  return n/d;
};
const flag=v=>v?'Yes':'No';
let states=0;
for(const [j,m] of [...group,project].entries()){
  const combos=m.controls.reduce((acc,c)=>acc.flatMap(t=>c.options.map((_,i)=>({...t,[c.id]:i}))),[{}]);
  for(const values of combos){
    states++;
    const d=m.experiment(values),rows=d.rows.map(([_,v])=>String(v)),[a,b,c]=Object.values(values);
    const first=+m.controls[0].options[a],second=+m.controls[1].options[b];
    A.ok(d.ready);
    if(j===0){
      const violation=[4,8,12].find(n=>n>=first&&(!b||n<=8));
      A.equal(rows[2],String(violation??'None'));A.equal(rows[3],flag(b));
    } else if(j===1){
      A.deepEqual(rows.slice(2),[b&&first===4?'Too late':String(2*first+1),'9',b?'None':'9']);
    } else if(j===2){
      A.equal(asNumber(rows[2]),(first%2===0?3:1)/first);A.equal(asNumber(rows[3]),3/first);
      A.equal(rows[4],flag(first>3*(b?4:2)));
    } else if(j===3){
      A.equal(+rows[1],1-1/second);
      A.deepEqual(rows.slice(2),[flag(a!==1),flag(a!==2),a?'None':'1','1']);
    } else if(j===4){
      const width=4/first;
      A.equal(parseFloat(rows[3]),width*width/(b?2:1));
      A.equal(parseFloat(rows[4]),(b?8:16)/first);
    } else if(j===5){
      A.equal(+rows[3],b?1/first**2:1);A.equal(rows[5],flag(b));
    } else {
      const N=c+1,Aeps=[3,2,1,.5][b],fits=k=>6<Aeps*k;
      let least=1;while(!fits(least))least++;
      A.equal(rows[4],flag(a<2&&fits(N)));A.equal(rows[5],a<2?String(least):'None for this ε');
      A.equal(rows[3],a===3?'Unbounded':a===2?'6':'6/'+N);
    }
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
console.log('Real Analysis independent responses',responses,'control states',states,'replayed',group.length+1);
