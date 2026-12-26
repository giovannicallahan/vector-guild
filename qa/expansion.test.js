/* Check the mission, discovery, playback and save contracts of the new chart.
   This test reads the same scripted packs and in the same order as the player. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.join(__dirname,'../game');
const storage=new Map(), window={VG_SEED:185,
  localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}};
const ctx=vm.createContext({window});
function load(file){vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file})}
const scripts=name=>[...fs.readFileSync(path.join(root,name+'.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const packs=n=>scripts(n).filter(f=>f.startsWith('voyages/')).sort();
const files=packs('index');
assert.deepEqual(files,packs('voyage'));
for(const file of ['realms/registry.js','gen-core.js','save-store.js','trails.js','sky-book.js','sectors.js','hacks.js',...files,'voyages.js',
  ...scripts('index').filter(f=>f.startsWith('discovery/'))]) load(file);
const {VGHacks:H,MCVoyages:V,MCVoyage:M,VGSave:S,MCDiscovery:D,MCSectors:sectors}=window;
const known=['geometry','risk','data','circuits','quantum','chem','astro','heat','fluid','photons','qubits'];
const original=Array.from(window.VG_REALMS).flatMap(r=>Array.from(r.parts,p=>p.id)).concat(known);
const all=H.worlds.flatMap(w=>w[3]), newer=all.filter(id=>!original.includes(id));
const filesOnDisk=d=>fs.readdirSync(path.join(root,d)).filter(f=>f.endsWith('.js')).map(f=>d+'/'+f).sort();
assert.deepEqual(files,filesOnDisk('voyages'));
assert.equal(sectors.pages.length*5,H.worlds.length);
assert.equal(all.length,150);
assert.equal(new Set(all).size,all.length);
assert.equal(newer.length,120);
assert.equal(Object.keys(V).length,known.length+newer.length);
assert.deepEqual([...all].sort(),[...original,...Object.keys(V).filter(id=>!known.includes(id))].sort());
const own=new Set();
for(const trail of window.MCStarTrails.all){
  assert.ok(window.MCSkyBook.locate(trail.id),trail.id);
  for(const step of trail.steps){
    assert.ok(V[step.realm]?.lessons[step.index]?.title,step.href);
    own.add(step.realm);
  }
}
assert.deepEqual([...own].sort(),Object.keys(V).sort(),'every short voyage has a trail');
const legacyArt=[12,4,7,4,3];
const newArt=new Set();
const book=Object.fromEntries(original.map(id=>[id,{solved:[V[id]?'v1':'q01'],clean:[],xp:13,tools:[],extra:{retained:true}}]));
const seed=185, previous={v:2,seed,intro:true,realms:book,meta:{dust:29,resume:{realm:'found',mission:'q02'}}};
storage.set('vector-guild-save-v2',JSON.stringify(previous));
S.load();
let count=0,models=0;
for(const [i,world] of H.worlds.entries()){
  for(const [j,id] of world[3].entries()){
    const {theme,variant}=sectors.appearance(i,j);
    assert.ok(theme>=0&&theme<H.worlds.length&&Number.isFinite(variant));
    if(j<legacyArt[i]){
      assert.equal(theme,(i+2*j)%5,id+' terrain family');
      assert.equal(variant,Math.floor(j/5),id+' terrain seed');
    }else{
      const key=theme+'/'+variant;
      assert.ok(!newArt.has(key),id+' duplicated terrain');newArt.add(key);
    }
    const texture=H.worlds[theme][0];
    for(const f of [texture,'sky-'+world[0]])assert.ok(fs.statSync(path.join(root,'orbit',f+'.webp')).size>8000);
    assert.ok(D.get(id)?.title,'missing discovery lab '+id);
    if(original.includes(id))continue;
    assert.equal(V[id].lessons.length,6,id);
    assert.ok(V[id].goal&&V[id].name&&V[id].brief);
    for(let n=0;n<18;n++){
      const label=id+'/v'+(n+1),lesson=V[id].lessons[Math.floor(n/3)];
      assert.ok(lesson.tip&&lesson.title&&lesson.example,label);
      const answers=new Set(),prompts=new Set();
      for(let roll=0;roll<80;roll++){
        const q=M.draw(id,n,roll);
        assert.ok(Number.isFinite(q.answer)&&M.check(String(q.answer),q.answer),label);
        assert.equal(q.prompt,M.draw(id,n,roll).prompt,label+' deterministic');
        assert.ok(q.solution&&q.label&&q.prompt,label);
        assert.ok(q.pic?.say||q.model?.say,label+' needs a visual');
        assert.ok(!/NaN|undefined|Infinity|\[object/.test([q.prompt,q.solution,lesson.exampleFor?.(q)].join(' ')),label);
        answers.add(q.answer);prompts.add(q.prompt);
        count++;
        if(!roll&&q.model)models++;
      }
      assert.ok(answers.size>1&&prompts.size>1,label+' should vary on replay');
      const first=M.draw(id,n),fresh=M.draw(id,n,M.nextRoll(id,n,0));
      assert.notEqual(first.prompt,fresh.prompt,label+' new prompt');
      assert.equal(M.complete(id,n,true).award,10);
      assert.equal(M.complete(id,n,true).award,0,label+' replay should not pay twice');
    }
    assert.equal(M.read(id).solved.length,18);
  }
}
const roundTrip=JSON.parse(JSON.stringify(S.exportAll()));
assert.equal(roundTrip.seed,seed);
assert.equal(roundTrip.meta.dust,29);
for(const id of original)assert.deepEqual(roundTrip.realms[id],book[id],id+' retained');
assert.equal(Object.keys(roundTrip.realms).length,all.length);
assert.equal(S.totalXp(),13*original.length+180*newer.length);
console.log('PASS',count,'new mission draws,',models,'rotatable stages. All original planets preserved.');
