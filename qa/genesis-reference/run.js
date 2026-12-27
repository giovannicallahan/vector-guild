/* Independent Genesis reference suite.
     node qa/genesis-reference/run.js                  oracles, science, then the core if present
     node qa/genesis-reference/run.js --require-core   a missing core is a failure
     node qa/genesis-reference/run.js --oracles        never touch the core
     --core=DIR   test another build   --json   print measured facts   GENESIS_KIT=DIR   kit root
   Exit code 0 only when nothing failed. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {counter}=require('./lib'),flags=process.argv.slice(2),has=f=>flags.includes(f);
const unknown=flags.filter(f=>!/^--(require-core|oracles|json|core=.+)$/.test(f));
if(unknown.length){console.error('Unknown option '+unknown.join(' '));process.exit(2)}
const results=[];
function part(label,work){
  console.log(label);
  const t=counter(label);
  try{t.facts=work(t)}catch(error){t.ok(false,'threw '+(error.stack||error))}
  results.push(t);
  console.log(`  ${t.passed} passed, ${t.failed} failed, ${t.skipped} skipped`);
  return t;
}
part('self-test',t=>require('./selftest').run(t));
part('expected tables',t=>{
  const {build,differs}=require('./gen-expected'),haveKit=!!require('./terrain').kitRoot();
  for(const [name,data] of Object.entries(build())){
    const file=path.join(__dirname,'expected',name);
    if(!t.ok(fs.existsSync(file),name+' exists'))continue;
    const stored=JSON.parse(fs.readFileSync(file,'utf8'));
    if(!haveKit&&name==='terrain.json')delete stored.anchors;
    const d=differs(stored,JSON.parse(JSON.stringify(data)),name==='terrain.json'?.03:1e-6);
    t.ok(!d,name+' matches a fresh computation'+(d?' ('+d+')':''));
  }
  const perf=JSON.parse(fs.readFileSync(path.join(__dirname,'expected/perf-criteria.json'),'utf8'));
  t.ok(perf.session.minutes===15&&perf.targets.length===2,'perf-criteria.json is readable');
});
for(const name of ['rescue','transit','landing','power','water','plants','lessons'])part('science '+name,t=>require('./science-'+name).run(t));
const C=require('./conformance');
if(!has('--oracles'))part('core conformance',t=>{
  const dir=flags.find(f=>f.startsWith('--core='))?.slice(7),found=C.locate(dir?path.resolve(dir):undefined);
  if(!found.core){
    if(has('--require-core'))t.ok(false,'production core is required but '+found.missing);
    else t.skip('production core not available: '+found.missing);
    return null;
  }
  const folder=dir?path.resolve(dir):path.resolve(__dirname,'../../game/genesis/core'),hash=require('node:crypto').createHash('sha256');
  for(const f of fs.readdirSync(folder).filter(f=>f.endsWith('.js')).sort())hash.update(f+'\0').update(fs.readFileSync(path.join(folder,f)));
  console.log('  entry '+found.entry+', combined sha256 of core/*.js '+hash.digest('hex').slice(0,16));
  return C.run(found.core,t);
});
if(has('--json'))console.log(JSON.stringify(Object.fromEntries(results.map(r=>[r.label,r.facts])),null,1));
const sum=k=>results.reduce((n,r)=>n+r[k],0),defects=results.flatMap(r=>r.defects.filter(d=>d.reproduced));
console.log(`TOTAL ${sum('passed')} passed, ${sum('failed')} failed, ${sum('skipped')} skipped; ${defects.length} known defects reproduced outside this suite (${defects.map(d=>d.id).join(' ')})`);
process.exitCode=sum('failed')?1:0;
