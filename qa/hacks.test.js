/* All paths, and the numerical evidence required for the two power-trick checks. */
'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const window={};
for(const file of ['realms/registry','shell/catalog','gen-core','mathtext','hacks/found','hacks/advanced','hacks/frontiers','voyages/science','voyages/applied','hacks']){
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../game/'+file+'.js'),'utf8'),{window});
}
const H=window.VGHacks,ids=H.worlds.flatMap(r=>r[3]);
const packs=[...require('./pack-list.js').ids(),...Object.keys(window.MCVoyages)];
assert.deepEqual(Array.from(ids).sort(),packs.sort());
assert.equal(H.worlds.length,5);
let total=0;
for(const id of ids){
 const entries=H.list(id);
 if(!window.MCVoyages[id]||['chem','quantum'].includes(id))assert.ok(entries.length,id);
 assert.equal(new Set(entries.map(e=>e.id)).size,entries.length);
 for(const entry of entries){
   total++;
   assert.ok(entry.lesson==='free'||window.VG_CATALOG[id].some(t=>t[0]===entry.lesson),entry.id);
   const u=new URL(H.href(id,entry.id,true),'https://example.org/');
   assert.equal(u.searchParams.get('world')||u.searchParams.get('realm'),id);
   assert.equal(u.searchParams.get('hack'),entry.id);
   assert.equal(u.searchParams.get('recall'),'1');
   const a=H.draw(entry,743,{});
   assert.ok(a&&a.prompt&&a.fields.length,entry.id);
   if(!a.side)assert.ok(H.check(a,a.fields.map(f=>f[1])),entry.id);
   const b=H.draw(entry,743,{ok:1,last:a.prompt,roll:a.roll});
   assert.ok(b&&b.prompt!==a.prompt,'second distinct check for '+entry.id);
 }
}
assert.equal(total,47);
const square=H.list('found')[0];
for(let seed=1;seed<501;seed++){
 const q=H.draw(square,seed,{}),n=q.side;
 assert.ok(n>0&&n!==22);
 for(let d=1;d<n;d++){
   const p=(n-d)*(n+d);
   assert.ok(H.check(q,[d,p,n*n]));
   assert.ok(!H.check(q,[d,p,p-d*d]));
   assert.ok(!H.check(q,[d,p+1,n*n]));
 }
 for(const s of [0,n,n+1,.5,-1])assert.ok(!H.check(q,[s,n*n-s*s,n*n]));
 const r=H.draw(square,seed,{ok:1,roll:q.roll});
 const [a,b]=r.prompt.match(/\d+/g).map(Number);
 assert.ok(H.check(r,[(a+b)/2,a*b]));
 assert.ok(!H.check(r,[(a+b)/2,a*b+1]));
 assert.equal(H.draw(square,seed,{},new Set([q.prompt])).prompt===q.prompt,false);
}
assert.match(window.VGMath.speak('(30)(14)'),/times/);
console.log('Passed 5 worlds, 47 techniques, both power-trick directions and all valid shifts on 500 draws.');
