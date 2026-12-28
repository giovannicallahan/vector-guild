/* Bundle only hand-picked public-facing material. The server is IPv4 loopback only. */
'use strict';
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const {serve}=require('./restoration-review.cjs');
const base=path.resolve(__dirname,'../..'),home=path.dirname(base);
function build(dest,old='telescope-chromium-lzDxws',current='telescope-chromium-CK68Vj',take='arrival-TTb3it'){
 const shot=(folder,name)=>path.join(home,'evidence',folder,name);
 const contents={
   'index.html':path.join(__dirname,'swarm-review.html'),
   'logo.svg':path.join(base,'game/icons/logo.svg'),
   'before.png':shot(old,'01-opening.png'),
   'after.png':shot(current,'01-opening.png'),
   'aim.png':shot(current,'11-aligned.png'),
   'phone.png':shot(current,'05-phone.png'),
   'arrival.png':shot(take,'01-bridge.png'),
   'Arrival.mp4':shot(take,'Arrival.mp4'),
   'Reference.mp4':path.join(home,'observatory-shot','observatory-silent.mp4')
 };
 for(const name of ['instrument-sans-var.woff2','space-grotesk-var.woff2','OFL-InstrumentSans.txt','OFL-SpaceGrotesk.txt']){
   contents[name]=path.join(base,'game/fonts',name);
 }
 for(const file of Object.values(contents))if(!fs.statSync(file).size)throw Error(file);
 fs.mkdirSync(dest);
 const hashes=[];
 for(const [name,file] of Object.entries(contents)){
   const copy=path.join(dest,name);
   fs.copyFileSync(file,copy,fs.constants.COPYFILE_EXCL);
   hashes.push(crypto.createHash('sha256').update(fs.readFileSync(copy)).digest('hex')+'  '+name);
 }
 fs.writeFileSync(path.join(dest,'SHA256SUMS'),hashes.join('\n')+'\n',{flag:'wx'});
 console.log(dest,hashes.length,'files');
}
if(require.main===module){
 const [mode,folder,...args]=process.argv.slice(2);
 if(mode==='build')build(path.resolve(folder),...args);
 else if(mode==='serve')serve(path.resolve(folder),45357).then(s=>console.log(s.url));
 else throw Error('Use build DEST [PREVIOUS NEW CAPTURE] or serve DEST');
}
module.exports={build};
