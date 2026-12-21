#!/usr/bin/env node
/* Optional developer utility. Rebuild offline thumbnails from the actual 3D
   geometry after model changes. Needs Playwright and Chromium. */
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const game=path.resolve(__dirname,'../game');
async function render(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
   const page=await browser.newPage();
   page.on('pageerror',e=>{throw e});
   for(const source of ['shell/vendor/three.min','flight-deck','surveyor','hacks','planet']){
     if(source==='planet'&&process.argv.includes('--ship'))continue;
     await page.addScriptTag({path:path.join(game,source+'.js')});
   }
   const images=await page.evaluate(onlyShip=>{
     const T=window.THREE, engine=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
     engine.setSize(640,640,false);engine.setClearColor(0,0);
     const names=['surveyor',...VGHacks.worlds.map(r=>r[0])], result={};
     for(let j=0;j<(onlyShip?1:names.length);j++){
       const s=new T.Scene(),size=[1.4,1.14,1.76,1.14,1.47,1.53][j];
       const cam=new T.OrthographicCamera(-size,size,size,-size,.1,50);cam.position.z=12;
       const body=j===0?MCSurveyor.build(T):MCPlanet.build(T,j-1);
       MCFlightDeck.lights(T,s);
       s.add(body.object);body.tick(0,0);
       if(!j)body.object.rotation.set(.46,.54,.21,'ZXY');
       engine.render(s,cam);
       result[names[j]]=engine.domElement.toDataURL('image/webp',.96).split(',')[1];
     }
     engine.dispose();return result;
   },process.argv.includes('--ship'));
   fs.mkdirSync(path.join(game,'orbit'),{recursive:true});
   for(const [name,image] of Object.entries(images)){
     const data=Buffer.from(image,'base64');
     if(data.length<1500)throw Error('Blank render for '+name);
     fs.writeFileSync(path.join(game,'orbit',name+'.webp'),data);
     console.log(name,data.length);
   }
 }finally{await browser.close()}
}
render().catch(err=>{console.error(err);process.exitCode=1});
