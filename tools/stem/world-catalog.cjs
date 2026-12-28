#!/usr/bin/env node
// Only expose authored routes. The complete design kit stays outside the runtime.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),catalog=require('../../docs/stem/catalog/curriculum.json');
const through='U04-P06';
const roster=catalog.universes.flatMap(u=>u.planets);
assert.equal(roster[0].id,'U01-P01'); // Statistics keeps its original journal and routes.
const last=roster.findIndex(p=>p.id===through);
assert.ok(last>0,through);
const entries=roster.slice(1,last+1);
const ids=entries.map(p=>p.id);
assert.equal(ids.length,new Set(ids).size);
for(const p of entries){
  assert.equal(p.countries.length,6);
  for(const c of p.countries)assert.equal(c.cities.length,3);
}
const file=path.join(root,'game/stem/worlds/catalog.js');
const code='/* Generated with tools/stem/world-catalog.cjs. Keep stable curriculum IDs. */\n'+
  '(typeof window==="undefined"?globalThis:window).CourseCatalog=[\n'+entries.map(p=>JSON.stringify(p)).join(',\n')+'\n];\n';
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8'),code);
else fs.writeFileSync(file,code);
console.log('Planet metadata verified for '+ids.join(', '));
