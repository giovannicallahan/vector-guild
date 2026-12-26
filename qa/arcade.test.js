'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C=require('../game/arcade/course'),A=require('../game/arcade/arcade');
// A second pilot computes the result from what the buttons actually say.
function read(speed,gate){
  const op=gate.label[0],n=Number(gate.label.slice(1).replace('%',''));
  if(gate.label.endsWith('%'))return speed*(100+(op==='+'?n:-n))/100;
  return op==='×'?speed*n:op==='÷'?speed/n:op==='+'?speed+n:speed-n;
}
let checked=0;
for(let level=1;level<=6;level++){
  const variants=new Set();
  for(let seed=0;seed<80;seed++){
    for(let replay=0;replay<=4;replay++){
      const puzzle=C.draw(level,seed,replay);
      assert.deepEqual(puzzle,C.draw(level,seed,replay));
      variants.add(JSON.stringify([puzzle.start,puzzle.target,puzzle.rows]));
      let count=0;
      function pilot(lanes,speed){
        const row=puzzle.rows[lanes.length],info=C.inspect(puzzle,lanes);
        assert.equal(info.speed,speed);
        assert.ok(Number.isInteger(speed)&&speed>0&&speed<=1000);
        assert.equal(info.done,!row);
        assert.equal(info.won,!row&&speed===puzzle.target);
        if(!row){checked++;if(info.won)count++}
        if(row){
          assert.equal(new Set(row.map(g=>g.label)).size,3);
          for(let j=0;j<row.length;j++)pilot([...lanes,j],read(speed,row[j]));
        }
        if(seed<5&&!info.won){
          const help=C.guide(puzzle,lanes);
          const prefix=lanes.slice(0,lanes.length-help.undo);
          const course=C.paths(puzzle.rows,puzzle.start);
          assert.equal(help.current,C.inspect(puzzle,prefix).speed);
          assert.equal(help.next,read(help.current,help.gate));
          prefix.push(help.move);
          assert.ok(course.some(p=>p.speed===puzzle.target&&prefix.every((k,i)=>k===p.lanes[i])));
        }
      }
      pilot([],puzzle.start);assert.ok(count>0);
    }
  }
  assert.ok(variants.size>80,'repeatable variety in stage '+level);
}
assert.throws(()=>C.draw(7),RangeError);
assert.throws(()=>C.inspect(C.draw(1),[-1]),RangeError);
const data=new Map(),win={localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)}};
vm.runInNewContext(fs.readFileSync(require.resolve('../game/save-store.js'),'utf8'),{window:win});
const save=win.VGSave,copy=x=>JSON.parse(JSON.stringify(x));
const previous={v:2,seed:81,intro:true,realms:{found:{solved:['q01'],clean:['q01'],tools:['a'],xp:10}},
  meta:{resume:{realm:'found',mission:'q02'},daily:{day:123,streak:45},dust:34,arcade:{future:[11]}}};
data.set(save.KEY,JSON.stringify(previous));save.load();
const before=copy(save.exportAll());
for(const key of ['gates','lander','hoops']){
  for(const stage of [1,2,4,5,6,3]){
    assert.ok(A.record(save,key,stage));
    assert.equal(A.record(save,key,stage),false);
  }
  assert.deepEqual(copy(A.stamps(save,key)),[1,2,3,4,5,6]);
}
for(const id of ['future','__proto__',''])assert.equal(A.record(save,id,1),false);
for(const stage of [null,0,undefined,1.1,7,'2',Infinity])assert.equal(A.record(save,'gates',stage),false);
const backup=copy(save.exportAll());
assert.deepEqual(backup.meta.arcade.future,[11]);
const edited=copy(backup);edited.meta.arcade=previous.meta.arcade;
assert.deepEqual(edited,before,'no lesson or economy effects');
save.resetAll();save.importAny(backup);
assert.deepEqual(copy(save.exportAll()),backup);
assert.deepEqual(copy(A.stamps({meta:()=>({arcade:{gates:[1,1,'12',2,3,9,8.5,-1]}})},'gates')),[1,2,3]);
console.log('PASS',checked,'gate paths, reachable hints, isolated stage awards and save round-trip.');
