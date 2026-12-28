/* Local cue inventory. Run with --sync to update game/films/mira-verified.js
   using the conversion ledger, --inventory to retain one full report outside
   game/, and --require-all to fail on any outstanding embedded replacement. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const {lines,stamp}=require('../../tools/voice-lines.js');
const R=require('../../game/stem/routes.js');
const base=path.resolve(__dirname,'../..'),game=path.join(base,'game');
const ledger=path.join(base,'../voice-restore/verified.jsonl');
const guard=path.join(base,'../voice-restore/guard');
const ffmpeg=process.env.FFMPEG||'/Applications/PsychoPy.app/Contents/Resources/lib/python3.10/imageio_ffmpeg/binaries/ffmpeg-macos-x86_64-v7.1';
const destination=path.join(game,'films/mira-verified.js');
const include=flag=>process.argv.includes('--'+flag);
const read=name=>fs.readFileSync(path.join(game,name));
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const welcome='orbit/mira-welcome.mp4';
const reference='eac5c57494542d304475a87ab2a189251943fd493583eafcb29af970938ef4d9';
function load(...files){
 const window={};
 for(const file of files)vm.runInNewContext(String(read(file)),{window},{filename:file});
 return window;
}
const {VG_VOICE,MCMiraFrames}=load('voice/index.js','voice/mira-frames.js');
const voyages=load('voice/voyage-frames.js');
const {MCReels,MCDilutionReel,StatisticsFilms}=load('films/reels.js','films/dilution.js','films/statistics/reels.js');
const media=[...MCReels,MCDilutionReel,...Object.values(StatisticsFilms)];
const localLedger=fs.existsSync(ledger);
const snapshot=fs.existsSync(destination)?load('films/mira-verified.js').MCMiraVerified:{};
const earlier=path.join(base,'../review-runs/candidate.bGk9Yh/source/game');
const built=new Map();
if(localLedger){
 for(const line of fs.readFileSync(ledger,'utf8').split(/\r?\n/).filter(Boolean)){
   const item=JSON.parse(line);
   built.set(item.id,item);
 }
}
const report={welcomeSha256:reference,tracks:[],pending:[],counts:{}};
const marks={},seen=new Set();
function add(kind,id,file,transcript,source,hash,extra={}){
 assert.equal(seen.has(kind+'/'+id),false,'Duplicate '+kind+'/'+id);seen.add(kind+'/'+id);
 assert.ok(transcript.trim().length>0,id+' transcript');
 report.counts[kind]=(report.counts[kind]||0)+1;
 const offline=file.startsWith('voice/')?'Bundled Android. Web availability depends on browser cache.':'Bundled Android and web offline manifest.';
 report.tracks.push({kind,id,file,transcript,source,sha256:hash,offline,...extra});
}
assert.equal(digest(read(welcome)),reference,'Original welcome reference changed');
add('intro','welcome',welcome,'I’m Mira, your navigator. Pick a universe and let’s fly.','Original welcome performance',reference,{at:2.8});
function briefing(kind,id,text,frames,file){
 const bytes=read(file);
 assert.ok(bytes.length>=20000&&bytes.includes('mp4a'),file+' audio');
 assert.ok(frames.tracks[id]?.[0]>0&&frames.tracks[id][1].length,id+' timing');
 add(kind,id,file,text,'Pre-Atlas recordings from c9dcb2a, documented OpenVoice workflow',digest(bytes),{timing:id,retired:R.retired(id.split('/')[0])});
}
for(const [realm,index] of Object.entries(VG_VOICE)){
 const actual=lines(realm),manifest=JSON.parse(read('voice/'+realm+'/manifest.json'));
 assert.deepEqual(Object.keys(index).sort(),Object.keys(actual).sort(),realm);
 for(const [id,text] of Object.entries(actual)){
   const key=realm+'/'+id;
   assert.equal(stamp(text),manifest[id],key);
   briefing('campaign',key,text,MCMiraFrames,'voice/'+key+'.m4a');
 }
}
for(const [key,text] of Object.entries(voyages.MCVoyageLines)){
 briefing('voyage',key,text,voyages.MCMiraFrames,'voice/voyages/'+key+'.m4a');
}
for(const r of media){
 const legacy=MCReels.includes(r),kind=legacy?'classic':r===MCDilutionReel?'chemistry':'statistics';
 const bytes=read(r.src),hash=digest(bytes),row=built.get(r.id);
 assert.ok(bytes.includes('avc1')&&bytes.includes('mp4a')&&bytes.indexOf('moov')<bytes.indexOf('mdat'),r.src);
 const mvhd=bytes.indexOf('mvhd');
 assert.ok(mvhd>0&&bytes[mvhd+4]===0,r.src+' movie header');
 assert.equal(bytes.readUInt32BE(mvhd+20)/bytes.readUInt32BE(mvhd+16),r.seconds,r.src);
 assert.equal(r.seconds,16,r.src);assert.equal(r.cues.length,4,r.src);
 const verified=!localLedger?snapshot[r.src]===hash:row?.verified===true&&row.welcomeSha256===reference&&row.sha256===hash&&
   row.source===r.src&&/^[a-f0-9]{64}$/.test(row.sourceSha256)&&row.sourceSha256!==hash;
 if(verified&&row){
   if(fs.existsSync(earlier))assert.equal(row.sourceSha256,digest(fs.readFileSync(path.join(earlier,r.src))),r.id+' source');
   assert.equal(row.cues?.length,4,r.id+' cue ledger');
 }
 if(!legacy&&verified)marks[r.src]=hash;
 if(!legacy&&!verified)report.pending.push(r.id);
 const source=legacy?'Pre-Atlas embedded recording from c9dcb2a':verified?'Local conversion with original welcome reference':'Unverified embedded narration, kept muted';
 for(const [i,[at,text]] of r.cues.entries()){
   assert.equal(at,4*i,r.id);
   const cue=verified?row?.cues?.[i]:null;
   if(cue)assert.equal(cue.caption,text,'Caption drift for '+r.id);
   add(kind,r.id+'/'+(i+1),r.src,text,source,hash,{at,retired:R.retired(r.realm),original:verified?row?.sourceSha256:undefined,
      spoken:cue?.spoken,converted:cue?.convertedSha256,start:cue?.start,end:cue?.end});
 }
}
function waveMatch(reference,encoded){
 const decode=file=>{
   const buf=execFileSync(ffmpeg,['-nostdin','-v','error','-i',file,'-map','0:a:0','-ac','1','-ar','22050','-f','s16le','pipe:1']);
   return new Int16Array(buf.buffer,buf.byteOffset,buf.length/2);
 };
 const a=decode(reference),b=decode(encoded);
 assert.ok(Math.abs(a.length-b.length)<=1024,encoded+' duration');
 let product=0,aa=0,bb=0;
 for(let i=0;i<Math.min(a.length,b.length);i++){
   product+=a[i]*b[i];aa+=a[i]**2;bb+=b[i]**2;
 }
 const correlation=product/Math.sqrt(aa*bb);
 assert.ok(correlation>.98&&bb/aa>.85&&bb/aa<1.15,encoded+' reference audio correlation '+correlation);
 return +correlation.toFixed(5);
}
const replies={
 'frequency-hint':'Check each card against its telescope label. Count every request once.',
 'frequency-success':'You found the missing request. Now the bars agree with all ten records.'
};
const feedback={};
for(const [id,text] of Object.entries(replies)){
 const src='films/statistics/'+id+'.m4a',bytes=read(src);
 const meta=path.join(guard,'reports',id+'.json'),wave=path.join(guard,'tracks',id+'.wav');
 assert.ok(bytes.includes('mp4a')&&bytes.length>20000,src);
 const hash=digest(bytes);
 let verify={};
 if(include('sync')||fs.existsSync(meta)){
   const row=JSON.parse(fs.readFileSync(meta,'utf8'));
   assert.equal(row.id,id);assert.equal(row.welcomeSha256,reference);
   assert.equal(row.cues[0].caption,text);assert.equal(row.cues[0].spoken,text);
   assert.equal(digest(fs.readFileSync(wave)),row.trackSha256);
   const correlation=waveMatch(wave,path.join(game,src));
   verify={matchedWave:row.trackSha256,correlation,duration:row.seconds};
   console.log(id,verify);
 }
 feedback[src]=hash;
 add('feedback',id,src,text,'Verified local welcome conversion',hash,verify);
}
assert.deepEqual(report.counts,{intro:1,campaign:788,voyage:786,classic:128,chemistry:4,statistics:420,feedback:2});
const output='/* Verified embedded Mira recordings. Regenerate from the local conversion ledger with qa/stem/voice-routing-inventory.js --sync. */\n'+
  'window.MCMiraVerified=Object.freeze('+JSON.stringify(marks,null,2)+');\n'+
  'window.MCMiraFeedback=Object.freeze('+JSON.stringify(feedback,null,2)+');\n';
if(include('sync')){
 if(!fs.existsSync(ledger)&&fs.existsSync(destination)&&Object.keys(load('films/mira-verified.js').MCMiraVerified).length){
   throw Error('The local conversion ledger is unavailable. Kept the existing verified map.');
 }
 fs.writeFileSync(destination,output);
}
const active=load('films/mira-verified.js').MCMiraVerified;
assert.deepEqual({...load('films/mira-verified.js').MCMiraFeedback},feedback);
for(const [src,hash] of Object.entries(active)){
 if(fs.existsSync(ledger))assert.equal(hash,marks[src],'Run --sync after verifying '+src);
 assert.equal(hash,digest(read(src)),'Stale verified recording '+src);
}
if(fs.existsSync(ledger))assert.equal(String(read('films/mira-verified.js')),output,'Run --sync after batch installation');
if(include('inventory')){
 const out=fs.mkdtempSync(path.join(base,'../evidence/voice-routing-inventory-'));
 fs.writeFileSync(path.join(out,'cues.json'),JSON.stringify(report,null,2)+'\n');
 console.log('Inventory',out);
}
console.log('Inventory',report.counts,'total',seen.size,'verified replacements',Object.keys(active).length,'pending',report.pending.length);
if(include('require-all'))assert.equal(Object.keys(active).length,106,'Outstanding Mira recordings');
