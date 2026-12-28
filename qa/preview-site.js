/* Serve game/ on loopback, by default on an ephemeral port, including byte
   requests made by Chromium's video and audio players. No uploads. */
'use strict';
const fs=require('node:fs'), http=require('node:http'), path=require('node:path');
const root=fs.realpathSync(path.resolve(__dirname,'../game'));
const mime={
  '.html':'text/html; charset=UTF-8','.js':'text/javascript; charset=UTF-8','.css':'text/css; charset=UTF-8',
  '.webmanifest':'application/manifest+json','.json':'application/json','.woff2':'font/woff2',
  '.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml',
  '.mp4':'video/mp4','.mp3':'audio/mpeg','.m4a':'audio/mp4','.ico':'image/x-icon'
};
function serve(req,res,preview){
  const reject=status=>{res.writeHead(status);res.end()};
  if(req.headers.host!=='127.0.0.1:'+req.socket.localPort)return reject(403);
  if(!['HEAD','GET'].includes(req.method))return reject(405);
  if(preview&&preview(req,res))return;
  let file,size;
  try{
    const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1);
    if(name.split('/').some(s=>s.startsWith('.')))return reject(404);
    file=fs.realpathSync(path.resolve(root,name||'index.html'));
    if(!file.startsWith(root+path.sep))return reject(404);
    const info=fs.statSync(file);
    if(!info.isFile())return reject(404);
    size=info.size;
  }catch{return reject(404)}
  let start=0,end=size-1;
  const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
  const headers={'Content-Type':mime[path.extname(file)]||'application/octet-stream',
    'Accept-Ranges':'bytes','Cache-Control':'no-cache'};
  if(range&&(range[1]||range[2])){
    start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
    if(range[1]&&range[2])end=Math.min(end,Number(range[2]));
    if(start>end){res.setHeader('Content-Range','bytes */'+size);return reject(416)}
    headers['Content-Range']=`bytes ${start}-${end}/${size}`;
  }
  headers['Content-Length']=end-start+1;
  res.writeHead(range?206:200,headers);
  if(req.method==='HEAD'||size===0)return res.end();
  const stream=fs.createReadStream(file,{start,end});
  res.on('close',()=>stream.destroy());stream.on('error',()=>res.destroy());stream.pipe(res);
}
module.exports=async function previewSite(port=0,preview){
  const server=http.createServer((req,res)=>serve(req,res,preview));
  await new Promise((resolve,reject)=>server.once('error',reject).listen(port,'127.0.0.1',resolve));
  return {url:'http://127.0.0.1:'+server.address().port+'/',close:()=>new Promise(resolve=>{
    server.close(resolve);server.closeAllConnections();
  })};
};

if(require.main===module){
  // A fixed port keeps saves from the previous preview in the same origin.
  module.exports(45151).then(({url})=>{
    console.log('Mira’s Cosmos preview • '+url);
    console.log('Press Ctrl+C to stop the local server.');
    if(process.argv.includes('--open')&&process.platform==='darwin'){
      require('node:child_process').execFile('/usr/bin/open',[url],err=>{
        if(err)console.error('Open the address above in your browser.');
      });
    }
  }).catch(e=>{
    console.error(e.code==='EADDRINUSE'?'Port 45151 is in use. Close the other preview first.':e.message);
    process.exitCode=1;
  });
}
