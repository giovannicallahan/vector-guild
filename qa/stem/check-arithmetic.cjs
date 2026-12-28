'use strict';
// Second review of six Arithmetic capitals. The fixtures were solved from the
// visible statements, withholding the keyed values and worked explanations.
const assert=require('node:assert/strict');
const R=require('../../game/stem/field/records.js');
require('../../game/stem/worlds/arithmetic.js');
const bank=globalThis.PlanetLessons;
const capitals=Array.from({length:6},(_,i)=>bank['U01-P02-C0'+(i+1)+'-CAP']);
const quizzes=[
  // 2 racks of 6 plus 3 -> 15, short one whole rack. 33 minus 26 -> 7.
  [[15,1,/contents of all missing/],[7,/partial pack/,3]],
  // Original 145 has tens digit 4. The correction is 160 - 16 regardless of later transactions.
  [[4,130,/add shipped/],[172,144,/scale both later/]],
  // ceil(31 / 7) = 5. Stock 51 leaves 3 in sixes or 2 in sevens.
  [[5,0,/capacity divides/],[7,7,/unused stock takes priority/]],
  // -6/20 = -0.30, below -0.29. After a 0.01 rise the gap from -0.31 is 0.02.
  [[-30,/^A, B, C$/,1],[-29,2,/lower and farther/]],
  // At 6s compare 8*5 to 7*6. In the second pair solve 6t = 7(t-2) -> 14.
  [[8,-2,/different durations/],[14,15,/pauses intermittently/]],
  // 16/3 is closer to 5 than 6. Initial 24 -> (12,6,6), and 27 -> (13,7,7).
  [[15,15,/maxima leave/],[6,/total is reachable/,/^The revised stock can be allocated/]]
];
const lastRows=[
  [3,4,19,-2],[60,4,50,50,0],['Full and exact',3,0,3,0],[-60,-61,1],
  ['6 records/s','7 records/s',108,112,'B'],[4,'5, 2.5, 2.5','5 to 5','Empty','2 to 3','Impossible']
];
const response=q=>q.options?q.answer:String(q.number);
let bytes=null;
const storage={getItem:()=>bytes,setItem:(k,v)=>{bytes=v;}};
const book=R.open(storage,bank);
for(const [n,m] of capitals.entries()){
  assert.deepEqual(m.experiment(m.trials.at(-1).values).rows.map(row=>String(row[1])),lastRows[n].map(String),m.id);
  for(const [j,phase] of ['transfer','advanced'].entries()){
    const {questions}=m[phase](3);
    assert.equal(questions.length,quizzes[n][j].length);
    questions.forEach((q,k)=>{
      const correct=quizzes[n][j][k];
      const ans=correct instanceof RegExp?q.options.findIndex(v=>correct.test(v)):String(correct);
      assert.equal(R.grade(q,ans),true,m.id+' '+q.ask);
      if(q.number<0)assert.equal(R.grade(q,ans.replace('-','−')),true);
    });
  }
  const act=(type,d={})=>assert.ok(book.act(m,{type,...d}),m.id+' '+type);
  act('predict',{idea:0,reason:1,confidence:1});
  assert.equal(book.act(m,{type:'guide'}),false);
  for(const t of m.trials){
    for(const [id,value] of Object.entries(t.values))if(book.page(m).values[id]!==value)act('set',{id,value});
    act('pin');
  }
  assert.ok(R.ready(m,book.page(m)));
  const answer=()=>act('check',{answers:R.task(m,book.page(m)).questions.map(response)});
  act('guide');answer();act('next');act('hint');answer();
  assert.equal(book.page(m).mastered,false);
  act('next');answer();assert.ok(book.page(m).mastered);
  act('practice');answer();assert.equal(book.page(m).recalls,1);
  const replay=R.open(storage,bank);assert.equal(replay.locked(),false);
  for(const a of capitals.slice(0,n+1))assert.deepEqual(replay.page(a),book.page(a));
}
console.log('Six capital experiments, twelve independent cases, 36 responses and six replay checks passed.');
