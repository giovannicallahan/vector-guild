/* Inspect shipped sky exposures and corresponding planet renders without scaling source files. */
const fs=require('node:fs'), path=require('node:path'), preview=require('../preview-site');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const out=fs.mkdtempSync(path.resolve('../evidence/depth-assets-'));
 console.log(out);
 const server=await preview();
 let context;
 try{
  context=await chromium.launchPersistentContext(path.join(out,'profile'),{channel:'chrome',chromiumSandbox:true,headless:true,serviceWorkers:'block',viewport:{width:1300,height:1030},args:['--mute-audio','--disable-background-networking']});
  const page=context.pages()[0];
  const names='core math chance science proof quantum tech habitats earth space digital engineering creative travel puzzles everyday applied beyond'.split(' ');
  await page.setContent('<base href="'+server.url+'"><style>body{margin:0;display:grid;grid-template-columns:repeat(4,1fr);background:#030718;color:white}article{height:204px;position:relative;overflow:hidden}img{position:absolute;top:50%;left:50%;width:205px;height:205px;transform:translate(-50%,-50%)}img.sky{height:335px;width:204px;object-fit:cover;transform:translate(-50%,-50%) rotate(-90deg)}b{position:absolute;bottom:0;left:0;font:18px system-ui;background:#03122a}</style>'+names.map(x=>'<article><img class=sky src="orbit/sky-'+x+'.webp">'+(['core','applied','beyond'].includes(x)?'':'<img src="orbit/'+x+'.webp">')+'<b>'+x+'</b></article>').join(''));
  await page.evaluate(()=>Promise.all(Array.from(document.images,im=>im.decode())));
  await page.screenshot({path:path.join(out,'assets.png')});
 } finally {await context?.close();await server.close()}
})().catch(e=>{console.log(e);process.exitCode=1});
