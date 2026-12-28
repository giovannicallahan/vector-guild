/* Loopback review gallery. Only named evidence, never the browser profile. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {serve}=require('./restoration-review.cjs');
const root=path.resolve(__dirname,'../..'),home=path.dirname(root);
function build(dest,map,film,journey,firstAndroid,finalAndroid,revisit,chrome,entry){
  const resource=(folder,name)=>path.join(home,folder,name);
  const shot=(folder,name)=>resource('evidence/'+folder,name);
  const source=JSON.parse(fs.readFileSync(shot(film,'take.json'),'utf8'));
  const worker=fs.readFileSync(path.join(root,'game/sw.js'),'utf8').match(/var VERSION='([^']+)'/)[1];
  if(source.errors.length||source.cues.length!==8||source.revision!==worker)throw Error('Verify a capture for the local revision first.');
  const document=fs.readFileSync(path.join(__dirname,'field-review.html'),'utf8');
  if(source.cues.some(cue=>!document.includes(cue.caption)))throw Error('Update the review transcript to match the recorded lessons.');
  const contents={
    'index.html':path.join(__dirname,'field-review.html'),
    'map.png':shot(map,'desktop-01-home.png'),'old-map.png':resource('Mira-Restoration','before-desktop-map.png'),
    'old.mp4':resource('Mira-Restoration','old.mp4'),'new.mp4':resource('Mira-Restoration','new.mp4'),
    'old.webp':resource('Mira-Restoration','old.webp'),'new.webp':resource('Mira-Restoration','new.webp'),
    'Mira.m4a':resource('Mira-Restoration','Mira.m4a'),
    'Arrival.mp4':resource('Genesis-Statistics-Review','Arrival.mp4'),
    'Bridge.png':resource('Genesis-Statistics-Review','arrival.png'),
    'Field.mp4':shot(film,'Field.mp4'),
    'android-early.png':resource('android-check/evidence/'+firstAndroid,'07-landscape.png'),
    'android-rotated.png':resource('android-check/evidence/'+finalAndroid,'08-landscape.png'),
    'android-film.png':resource('android-check/evidence/'+finalAndroid,'06-landscape.png'),
    'android-reload.png':resource('android-check/evidence/'+finalAndroid,'17-restored-discovery.png'),
    'android-entry.png':resource('android-check/evidence/'+entry,'entry-6.png'),
    'chrome.png':resource('android-check/'+chrome,'phone.png'),
    'claim.png':shot(film,'12-claim.png'),
    'pond.mp4':path.join(root,'game/films/field/pond.mp4'),
    'orchard.mp4':path.join(root,'game/films/field/orchard.mp4'),
    'revisit.png':shot(revisit,'chromium-M19-discovery-workshop.png'),
    'pond.png':shot(film,'01-dusk.png'),'dawn.png':shot(film,'07-dawn.png'),
    'ranges.png':shot(film,'18-ranges.png'),'mechanism.png':shot(film,'03-life.png'),
    'phone.png':shot(journey,'M19-narrow.png'),
    'gear.png':shot(journey,'M18-experiment.png'),'optic.png':shot(journey,'M17-experiment.png'),
    'count.png':shot(journey,'M06-experiment.png'),'rain.png':shot(journey,'M15-experiment.png'),
    'logo.svg':path.join(root,'game/icons/logo.svg')
  };
  for(const f of ['instrument-sans-var.woff2','space-grotesk-var.woff2','OFL-InstrumentSans.txt','OFL-SpaceGrotesk.txt'])contents[f]=path.join(root,'game/fonts',f);
  for(const file of Object.values(contents))if(!fs.statSync(file).size)throw Error(file);
  fs.mkdirSync(dest);
  const lines=[];
  for(const [name,file] of Object.entries(contents)){
    const p=path.join(dest,name);
    fs.copyFileSync(file,p,fs.constants.COPYFILE_EXCL);
    lines.push(crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')+'  '+name);
  }
  fs.writeFileSync(path.join(dest,'SHA256SUMS'),lines.join('\n')+'\n',{flag:'wx'});
  console.log(dest,lines.length,'checked files, worker',worker);
}
if(require.main===module){
 const [mode,folder,...args]=process.argv.slice(2);
 if(mode==='build'&&args.length===8)build(path.resolve(folder),...args);
 else if(mode==='serve'&&folder)serve(path.resolve(folder),45362).then(s=>console.log(s.url));
 else throw Error('Use build DEST MAP FILM JOURNEY ANDROID-BEFORE ANDROID-AFTER REVISIT ANDROID-CHROME ANDROID-ENTRY or serve DEST');
}
