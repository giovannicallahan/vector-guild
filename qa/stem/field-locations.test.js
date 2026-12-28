/* Generate only the visited locations. All labels and levels originate in the
   canonical curriculum. Multiple missions may share one city. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const c=require('../../docs/stem/catalog/curriculum.json');
for(const f of ['laboratory','mechanisms','pond','evidence','systems'])require('../../game/stem/field/'+f+'.js');
const missions=Object.values(FieldLessons).sort((a,b)=>a.id.localeCompare(b.id));
const ids=new Set(missions.map(m=>m.city));
const sites={};
for(const u of c.universes)for(const p of u.planets)for(const k of p.countries)for(const t of k.cities){
  if(!ids.has(t.id))continue;
  assert.ok(t.id.startsWith(k.id+'-')&&k.id.startsWith(p.id+'-')&&p.id.startsWith(u.id+'-'));
  assert.ok(!sites[t.id]);sites[t.id]={country:k.name,level:k.level,city:t.topic};
}
assert.equal(missions.length,21);assert.equal(ids.size,20);
assert.equal(new Set([...ids].map(id=>id.slice(0,3))).size,15);
for(const m of missions)assert.ok(sites[m.city]?.city,m.id);
const file=path.resolve(__dirname,'../../game/stem/field/locations.js');
const text='/* Generated from docs/stem/catalog by qa/stem/field-locations.test.js --write. */\nwindow.FieldLocations='+JSON.stringify(sites,null,1)+';\n';
if(process.argv.includes('--write'))fs.writeFileSync(file,text);
assert.equal(fs.readFileSync(file,'utf8'),text);
console.log('21 studies /',ids.size,'cities /',new Set([...ids].map(id=>id.slice(0,11))).size,'countries /',new Set([...ids].map(id=>id.slice(0,7))).size,'planets across all 15 universes');
