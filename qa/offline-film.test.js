/* Cached media is stored as a complete response. HTML video asks for
   inclusive byte ranges and rejects a body shorter than the advertised size. */
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const game=path.resolve(__dirname,'../game');
const location=new URL('https://site.example/vector-guild/sw.js'),events={};
const clip=new URL('orbit/mira-welcome.mp4',location);
const bytes=Buffer.from('1234567890'),type='video/mp4';
const cache={match:async key=>key===clip.href?new Response(bytes,{headers:{'Content-Type':type}}):key.endsWith('precache-complete')?new Response('yes'):undefined};
const sandbox={URL,Response,Request,self:{location,addEventListener:(name,handler)=>events[name]=handler},
 caches:{has:async()=>true,open:async()=>cache},fetch:()=>{throw Error('Unexpected network access')}};
vm.runInNewContext(fs.readFileSync(path.join(game,'sw.js'),'utf8'),sandbox);
assert(sandbox.FILES.includes('orbit/mira-welcome.mp4'));
assert(fs.readFileSync(path.join(game,'index.html'),'utf8').includes('orbit/mira-welcome.mp4'));
async function request(range){
 let result;
 const request=new Request(clip.href,{headers:range?{Range:'bytes='+range}:{}});
 events.fetch({request,respondWith:promise=>{result=promise}});
 return result;
}
(async()=>{
 assert.equal(await (await request()).text(),bytes.toString());
 for(const [range,start,end] of [['0-',0,9],['0-0',0,0],['2-6',2,6],['-3',7,9],['9-20',9,9],['-100',0,9]]){
   const response=await request(range);
   assert.equal(response.status,206);
   assert.equal(response.headers.get('Content-Type'),type);
   assert.equal(response.headers.get('Content-Range'),'bytes '+start+'-'+end+'/10');
   assert.equal(Number(response.headers.get('Content-Length')),end-start+1);
   assert.equal(await response.text(),bytes.subarray(start,end+1).toString());
 }
 for(const invalid of ['20-','3-1','-0'])assert.equal((await request(invalid)).status,416);
 console.log('Offline film, partial and unsatisfiable byte ranges passed');
})().catch(e=>{console.error(e);process.exitCode=1});
