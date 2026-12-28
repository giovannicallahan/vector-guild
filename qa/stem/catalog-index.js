/* A read-only syllabus without sample answer keys. The full edition remains in docs. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const c=require('../../docs/stem/catalog/curriculum.json');
const file=path.resolve(__dirname,'../../game/stem/syllabus.js');
const links={U01:'mathematics',U02:'physics',U03:'chemistry',U04:'biology',U05:'botany',U06:'programming',U07:'ai',U09:'astronomy',U10:'engineering',U11:'earth-science',U12:'data-science'};
const catalog={version:c.version,firstPlanet:c.firstPlanet,universes:c.universes.map(({id,name,story,planets})=>({id,name,story,
  legacy:links[id],planets:planets.map(({id,name,goal})=>({id,name,goal}))})),pathways:c.pathways};
const text='/* Generated from the curriculum with node qa/stem/catalog-index.js --write. */\nwindow.STEMSyllabus='+JSON.stringify(catalog,null,1)+';\n';
if(process.argv.includes('--write'))fs.writeFileSync(file,text);
assert.equal(fs.readFileSync(file,'utf8'),text);
assert(!/transferAnswer|answerKey|"key":|"script":/.test(text));
console.log(catalog.universes.length,'universes,',catalog.universes.flatMap(x=>x.planets).length,'planet goals,',catalog.pathways.length,'pathways, no answer keys');
