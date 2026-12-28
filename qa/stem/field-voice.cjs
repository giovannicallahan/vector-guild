/* Verify installed narration and caption identities. Optional --browser probes
   the actual AAC bytes offline, independently of application navigation. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const crypto=require('node:crypto'),vm=require('node:vm');
const manifest=require('./field-voice-manifest.json');
const game=path.resolve(__dirname,'../../game');
const bytes=src=>fs.readFileSync(path.join(game,src));
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const script=bytes('stem/field/voice.js').toString(),scope={window:{}};
vm.runInNewContext(script,scope,{timeout:200});
const lines=scope.window.FieldVoice;
const index=Object.keys(manifest.lessons);
assert.deepEqual(index,Object.keys(lines));
assert.deepEqual(index.slice().sort(),Array.from({length:21},(_,i)=>'M'+String(i+1).padStart(2,'0')));
assert.equal(sha(bytes('orbit/mira-welcome.mp4')),manifest.reference);
assert.equal(manifest.seconds,16);
const cache=process.argv.includes('--cache')?bytes('sw.js').toString():null;
if(cache)assert.ok(cache.includes('stem/field/voice.js'));
for(const key of index){
  const a=manifest.lessons[key];
  assert.equal(a.src,'films/field/'+key+'.m4a');
  const audio=bytes(a.src);
  assert.equal(a.bytes,audio.length);
  assert.equal(a.sha256,sha(audio),key);
  assert.equal(lines[key].length,4);
  assert.ok(lines[key].every(line=>typeof line==='string'&&line.trim().length>0));
  assert.equal(a.textSha256,sha(lines[key].join('\n')),key);
  if(cache)assert.ok(cache.includes(a.src),key+' absent from cache index');
}
// Establishing shots share this directory. A second voice track there
// could bypass the manifest, so inspect each permitted movie's tracks.
const plates=['orchard.mp4','pond.mp4'];
function boxes(buffer,kind){
  const matches=[];
  for(let p=0;p<buffer.length;){
    const size=buffer.readUInt32BE(p);
    assert.ok(size>=8&&p+size<=buffer.length,'Expected a finite, short ISO box');
    if(buffer.toString('ascii',p+4,p+8)===kind)matches.push(buffer.subarray(p+8,p+size));
    p+=size;
  }
  return matches;
}
const installed=fs.readdirSync(path.join(game,'films/field')).sort();
const posters={
  'orchard.jpg':'0daf6ca191a8b9b5bd3b40a4075795511479bee337ea0b37ce6fbc4f0553cbc3',
  'pond.jpg':'961adf5a3783a50b8865efaeceb44376b53d117fda53b985e70f8f712836ce47'
};
assert.deepEqual(installed,index.map(id=>id+'.m4a').concat(plates,Object.keys(posters)).sort());
for(const [name,hash] of Object.entries(posters)){
  const src='films/field/'+name;
  assert.equal(sha(bytes(src)),hash,name);
  if(cache)assert.ok(cache.includes(src),name);
}
for(const name of plates){
  const handlers=['moov','trak','mdia','hdlr'].reduce((a,k)=>a.flatMap(b=>boxes(b,k)),[bytes('films/field/'+name)]);
  assert.deepEqual(handlers.map(b=>b.toString('ascii',8,12)),['vide'],name+' must contain only one video track');
  if(cache)assert.ok(cache.includes('films/field/'+name));
}
console.log('PASS',index.length,'installed AAC hashes and',4*index.length,'spoken captions',cache?'and cache entries':'');
async function browser(){
  const name=process.env.STEM_ENGINE||'chromium';
  const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[name];
  const base=path.resolve(game,'../../field-voice');
  fs.mkdirSync(base,{recursive:true});
  const out=fs.mkdtempSync(path.join(base,'offline-'+name+'-'));
  const report={engine:name,errors:[],clips:[]};
  console.log(out);
  const ctx=await driver.launchPersistentContext(path.join(out,'profile'),{
    headless:true,offline:true,serviceWorkers:'block',
    ...(name==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
  });
  try{
    await ctx.route('**/*',r=>{
      if(r.request().url().startsWith('blob:'))return r.continue();
      report.errors.push(r.request().url().slice(0,120));return r.abort();
    });
    const p=ctx.pages()[0]||await ctx.newPage();
    p.on('pageerror',e=>report.errors.push(e.message));
    await p.setContent('<!doctype html><body></body>');
    await p.addScriptTag({content:script});
    for(const key of index){
      const result=await p.evaluate(async({key,data})=>{
        const buffer=Uint8Array.from(atob(data),x=>x.charCodeAt(0));
        const url=URL.createObjectURL(new Blob([buffer],{type:'audio/mp4'}));
        const audio=new Audio();audio.preload='auto';audio.muted=true;document.body.append(audio);
        const once=event=>new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>reject(Error(key+' missing '+event+' '+audio.error?.message)),5500);
          audio.addEventListener(event,()=>{clearTimeout(timer);resolve()},{once:true});
        });
        try{
          const ready=once('loadedmetadata');audio.src=url;audio.load();await ready;
          const duration=audio.duration,cues=[];
          for(const t of [0,4,8,12]){
            const seek=once('seeked');audio.currentTime=t+.15;await seek;
            const time=audio.currentTime;
            cues.push({time,caption:window.FieldVoice[key][Math.floor(time/4)]});
          }
          await audio.play();
          const at=audio.currentTime;
          await new Promise(resolve=>setTimeout(resolve,140));
          const advanced=audio.currentTime>at;audio.pause();
          const end=once('ended');audio.currentTime=15.85;await audio.play();await end;
          const rewind=once('seeked');audio.currentTime=0;await rewind;
          return {key,duration,cues,advanced,rewound:audio.currentTime<.05,offline:!navigator.onLine};
        }finally{audio.pause();audio.remove();URL.revokeObjectURL(url)}
      },{key,data:bytes(manifest.lessons[key].src).toString('base64')});
      report.clips.push(result);
      assert.ok(result.offline&&Math.abs(result.duration-16)<.06&&result.advanced&&result.rewound,JSON.stringify(result));
      for(const [i,c] of result.cues.entries()){
        assert.ok(Math.abs(c.time-(i*4+.15))<.1);
        assert.equal(c.caption,lines[key][i]);
      }
    }
    assert.deepEqual(report.errors,[]);
    console.log('PASS',name,index.length,'local clips and all seeks in a disconnected profile');
  }catch(e){report.errors.push(e.message);throw e}
  finally{
    fs.writeFileSync(path.join(out,'check.json'),JSON.stringify(report,null,2),{flag:'wx'});
    await ctx.close();
  }
}
if(process.argv.includes('--browser'))browser().catch(e=>{console.error(e);process.exitCode=1});
