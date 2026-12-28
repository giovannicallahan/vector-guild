/* Combine only complete, disjoint partitions collected from one review tree. */
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const files=process.argv.slice(2);
assert.ok(files.length);
const data=files.map(path=>JSON.parse(fs.readFileSync(path,'utf8')));
const expected=data[0].shard.all,engine=data[0].engine;
const union=[],runs=[];
for(const d of data){
 const {part,total,planets,all}=d.shard;
 assert.equal(d.engine,engine);assert.deepEqual(all,expected);assert.equal(total,data.length);
 assert.ok(!d.failure);assert.deepEqual(d.failures,[]);
 assert.deepEqual(planets,all.filter((_,i)=>i%total===part-1));
 assert.equal(d.runs.length,25*planets.length);
 for(const pid of planets){
   const rows=d.runs.filter(r=>r.id.startsWith(pid+'-'));
   assert.equal(rows.length,25);assert.ok(rows.find(r=>r.id===pid+'-PROJECT')?.exportVerified);
 }
 union.push(...planets);runs.push(...d.runs);
}
assert.deepEqual(union.sort(),expected.slice().sort());assert.equal(new Set(runs.map(x=>x.id)).size,expected.length*25);
const waits=runs.map(x=>x.waitMs),inputs=runs.flatMap(x=>x.controls);
const q=(xs,p)=>xs.slice().sort((a,b)=>a-b)[Math.floor((xs.length-1)*p)];
console.log({engine,partitions:data.length,planets:union.length,routes:waits.length,routeMedianMs:q(waits,.5),routeP95Ms:q(waits,.95),
 controlChanges:inputs.length,controlMedianMs:q(inputs,.5),controlP95Ms:q(inputs,.95)});
