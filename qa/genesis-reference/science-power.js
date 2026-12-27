/* Power allocation. Whole units. Capacity excludes life support, which is never switchable. */
'use strict';
const CAPACITY=6,LOADS={radio:2,droneBay:3,telescope:4};
const total=on=>on.reduce((n,k)=>n+LOADS[k],0);
function table(capacity=CAPACITY){
  const names=Object.keys(LOADS);
  return Array.from({length:1<<names.length},(_,m)=>{const on=names.filter((_,i)=>m>>i&1),used=total(on);return {on,used,spare:capacity-used,valid:used<=capacity}});
}
function run(t){
  const rows=table(),find=(...on)=>rows.find(r=>r.on.length===on.length&&on.every(k=>r.on.includes(k)));
  t.equal(rows.filter(r=>r.valid).length,6,'six of the eight switch settings fit in 6 units');
  t.equal(find('radio','droneBay').spare,1,'radio and drone bay leave 1 unit, enough to open the rescue');
  t.equal(find('radio','telescope').spare,0,'radio and telescope use exactly 6, which must be accepted');
  t.ok(!find('droneBay','telescope').valid,'drone bay and telescope need 7');
  t.ok(!find('radio','droneBay','telescope').valid,'all three need 9');
  t.equal(find('radio').spare-LOADS.telescope,0,'recalling the drone frees 3 units, so 4 are spare and the telescope just fits');
  t.equal(find('telescope').spare,2,'telescope first leaves 2 units: the radio still fits, the drone bay does not');
  t.ok(rows.filter(r=>!r.valid).every(r=>r.on.some(k=>r.used-LOADS[k]<=CAPACITY)),'every overload can be fixed by switching off one load');
  /* Every order of toggles between valid states: no dead end that needs an invalid step. */
  const valid=rows.filter(r=>r.valid).map(r=>r.on.join()),seen=new Set(['']),queue=[[]];
  while(queue.length){const on=queue.pop();for(const k of Object.keys(LOADS)){const next=Object.keys(LOADS).filter(x=>x===k?!on.includes(k):on.includes(x));if(total(next)<=CAPACITY&&!seen.has(next.join())){seen.add(next.join());queue.push(next)}}}
  t.equal(seen.size,valid.length,'every valid setting is reachable one switch at a time');
}
module.exports={run,CAPACITY,LOADS,table};
