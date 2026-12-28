/* Make an allowlisted, offline review folder on this Mac. No profiles, saves,
   third-party prompts, original voice sources or model weights are exported. */
'use strict';
const path=require('node:path'),fs=require('node:fs'),http=require('node:http'),crypto=require('node:crypto');
const base=path.resolve(__dirname,'../..'),home=path.dirname(base);
function build(dest,bridge,pair,take,old){
 const files={
   'index.html':path.resolve(__dirname,'restoration-review.html'),
   'logo.svg':path.join(base,'game/icons/logo.svg'),
   'instrument-sans-var.woff2':path.join(base,'game/fonts/instrument-sans-var.woff2'),
   'space-grotesk-var.woff2':path.join(base,'game/fonts/space-grotesk-var.woff2'),
   'OFL-InstrumentSans.txt':path.join(base,'game/fonts/OFL-InstrumentSans.txt'),
   'OFL-SpaceGrotesk.txt':path.join(base,'game/fonts/OFL-SpaceGrotesk.txt'),
   'Arrival.mp4':path.join(take,'Arrival.mp4'),'arrival.png':path.join(take,'01-bridge.png'),
   'telescope.png':path.join(take,'07-instrument.png'),
   'Mira.m4a':path.join(home,'evidence/Mira-listening-comparison.m4a'),
   'field-recordings.md':path.join(base,'docs/stem/field-recordings.md')
 };
 for(const key of ['desktop','phone'])for(const side of ['before','after']){
   files[side+'-'+key+'-bridge.png']=path.join(bridge,(side==='before'?'released':'current')+'-'+key+'-bridge.png');
   for(const scene of ['map','statistics','country','frequency-film','frequency-still','exercise','feedback','correction','return']){
     const name=side+'-'+key+'-'+scene+'.png';files[name]=path.join(pair,name);
   }
 }
 for(const ext of ['mp4','webp']){
   files['old.'+ext]=path.join(old,'game/films/statistics/frequency.'+ext);
   files['new.'+ext]=path.join(base,'game/films/statistics/frequency.'+ext);
 }
 for(const file of Object.values(files))if(!fs.statSync(file).size)throw Error(file);
 fs.mkdirSync(dest);
 const log=[];
 for(const [name,file] of Object.entries(files)){
   const copy=path.join(dest,name);
   if(name==='field-recordings.md'){
     fs.writeFileSync(copy,fs.readFileSync(file,'utf8').replace('[The offline credits](../../game/stem/field/credits.js)','The in-game offline credits'),{flag:'wx'});
   }else fs.copyFileSync(file,copy,fs.constants.COPYFILE_EXCL);
   log.push(crypto.createHash('sha256').update(fs.readFileSync(copy)).digest('hex')+'  '+name);
 }
 fs.writeFileSync(path.join(dest,'SHA256SUMS'),log.join('\n')+'\n',{flag:'wx'});
 console.log(dest,log.length,'review files');
}
function serve(dir,port=45356){
 const allow=new Set(fs.readFileSync(path.join(dir,'SHA256SUMS'),'utf8').trim().split('\n').map(x=>x.slice(66)));
 const types={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.m4a':'audio/mp4','.mp4':'video/mp4','.woff2':'font/woff2','.md':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8'};
 const server=http.createServer((req,res)=>{
   const reject=code=>{res.writeHead(code);res.end()};
   if(req.headers.host!=='127.0.0.1:'+server.address().port||!['HEAD','GET'].includes(req.method))return reject(403);
   const name=req.url.slice(1).split('?')[0]||'index.html';
   if(!/^[A-Za-z0-9._-]+$/.test(name)||!allow.has(name))return reject(404);
   const src=path.join(dir,name),size=fs.statSync(src).size;
   const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
   const start=+(range?.[1]||0),end=Math.min(+(range?.[2]||size-1),size-1);
   if(start>end||start>=size)return reject(416);
   const headers={'Content-Type':types[path.extname(name)],'Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-ancestors 'none'"};
   if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
   res.writeHead(range?206:200,headers);
   if(req.method==='HEAD')res.end();
   else fs.createReadStream(src,{start,end}).on('error',()=>res.destroy()).pipe(res);
 });
 return new Promise((resolve,reject)=>server.once('error',reject).listen(port,'127.0.0.1',()=>{
   const url='http://127.0.0.1:'+server.address().port+'/';
   resolve({url,close:()=>{server.close();server.closeAllConnections()}});
 }));
}
if(require.main===module){
 const [mode,folder,...args]=process.argv.slice(2);
 if(mode==='build'&&args.length===4)build(path.resolve(folder),...args.map(x=>path.resolve(x)));
 else if(mode==='serve'&&folder)serve(path.resolve(folder)).then(host=>console.log(host.url));
 else throw Error('Use build DEST BRIDGE PAIRS RECORDING ORIGINAL_SOURCE or serve DEST');
}
module.exports={build,serve};
