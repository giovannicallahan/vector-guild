/* Check playable films and all discrete control combinations without a GPU.
   tools/films/check.py also decodes the video and checks every narrated cue. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../game');
const read=f=>fs.readFileSync(path.join(root,f));
const window={},ctx=vm.createContext({window});
const imports=page=>[...String(read(page+'.html')).matchAll(/<script src="((?:models|films)\/.+?\.js|observatory\.js)"/g)].map(m=>m[1]);
const scripts=imports('index');
for(const page of ['realm','voyage'])assert.deepEqual(imports(page),scripts,page);
for(const file of ['shell/catalog.js',...require('./voyage-packs.js').scripts,...scripts])
  vm.runInContext(read(file).toString(),ctx,{filename:file});
const {MCReels:reels,MCReelQuestions:quiz,MCModels:models,VG_CATALOG:catalog,MCVoyages:voyages}=window;
const ids=Array.from(reels,r=>r.id);
assert.equal(ids.length,32);
assert.equal(new Set(ids).size,32);
assert.deepEqual(Object.keys(quiz).sort(),[...ids].sort());
const films=new Set(),stills=new Set();
const digest=data=>crypto.createHash('sha256').update(data).digest('hex');
let attempts=0,goals=0;
for(const r of reels){
  const {id,title,realm,lesson,seconds,cues,src,poster}=r;
  assert.ok(title&&realm&&lesson,id);
  if(lesson.startsWith('q')){
    assert.ok(catalog[realm]?.some(row=>row[0]===lesson),id+' campaign link');
  }else{
    assert.match(lesson,/^v(?:1|4|7|10|13|16)$/);
    assert.ok(voyages[realm]?.lessons[(Number(lesson.slice(1))-1)/3],id+' voyage link');
  }
  assert.equal(cues.length,4);
  for(const [i,[time,caption]] of cues.entries()){
    assert.equal(time,i*4);
    assert.ok(caption.trim()&&time<seconds);
  }
  const [prompt,choices,answer,note]=quiz[id];
  assert.ok(prompt&&note&&Number.isInteger(answer)&&choices[answer]);
  assert.equal(new Set(choices).size,3,id);
  assert.equal(src,'films/'+id+'.mp4');
  assert.equal(poster,'films/'+id+'.webp');
  const movie=read(src),still=read(poster);
  films.add(digest(movie));stills.add(digest(still));
  assert.equal(still.toString('ascii',8,12),'WEBP');
  assert.ok(movie.indexOf('moov')>0&&movie.indexOf('moov')<movie.indexOf('mdat'),id+' fast start');
  assert.ok(movie.includes('avc1')&&movie.includes('mp4a'),id+' video and sound');
  const head=movie.indexOf('mvhd'),version=movie[head+4];
  assert.ok(head>=4&&version===0,id);
  assert.equal(movie.readUInt32BE(head+20)/movie.readUInt32BE(head+16),seconds,id+' duration');
  const m=models.get(id);
  assert.ok(m?.goal&&m.title&&m.hint&&m.success&&m.controls.length&&typeof m.build==='function',id);
  const start=Object.fromEntries(m.controls.map(c=>[c.key,c.initial]));
  assert.ok(!m.won(start),id+' begins unsolved');
  let wins=0;
  function visit(j,params){
    if(j===m.controls.length){
      Object.freeze(params);
      const value=m.value(params);
      assert.ok(value&&!/NaN|undefined|Infinity|\[object/.test(value),id+' '+value);
      attempts++;
      if(m.won(params))wins++;
      return;
    }
    const {key,name,min,max,step=1,initial}=m.controls[j];
    assert.ok(key&&name&&step>0&&min<=initial&&initial<=max,id);
    for(let i=0;i<=Math.floor((max-min)/step+1e-8);i++)
      visit(j+1,{...params,[key]:+(min+step*i).toFixed(8)});
  }
  visit(0,{});
  assert.ok(wins>0,id+' goal must be reachable');
  goals+=wins;
}
assert.equal(films.size,32);assert.equal(stills.size,32);
console.log('PASS',ids.length,'distinct narrated films, quizzes and 3D experiments,',attempts,'settings and',goals,'winning combinations.');
