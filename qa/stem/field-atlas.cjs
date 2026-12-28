/* Independent controls-to-catalog check. Paths here transcribed from the
   21 Teaching/LESSONS.md assignments, never from the player route builder.
   Screenshots go to STEM_EVIDENCE, or to an existing sibling evidence folder.
   STEM_ENGINE=chromium|webkit PLAYWRIGHT_PATH=… node qa/stem/field-atlas.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const http=require('node:http');
const serve=require('../preview-site.js'),catalog=require('../../docs/stem/catalog/curriculum.json');
const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const width=Number(process.env.FIELD_ATLAS_WIDTH||320),height=width<=320?700:844;
const out=fs.mkdtempSync(path.join(process.env.STEM_EVIDENCE||path.resolve(__dirname,'../../../evidence'),'field-atlas-'+engine+'-'+width+'-'));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-field-atlas-'));
const report={engine,width,height,profile,traversed:[],searched:[],links:[],errors:[],layout:[],screens:[],routes:[],controlCount:0};
const universeSlugs=['mathematics','physics','chemistry','biology','botany','programming','ai','U08','astronomy',
 'engineering','earth-science','data-science','U13','U14','U15'];
const cities=[
 'U01-P04-C02-T03','U02-P04-C01-T01','U03-P01-C05-T02','U04-P01-C01-T01','U05-P02-C05-T01',
 'U06-P01-C02-T03','U07-P02-C02-T02','U08-P02-C04-T03','U09-P01-C06-T01','U10-P01-C04-T01',
 'U11-P01-C03-T02','U12-P02-C04-T03','U13-P02-C03-T03','U14-P02-C01-T03','U15-P02-C04-T01',
 'U05-P04-C05-T01','U02-P04-C02-T02','U10-P01-C04-T01','U04-P01-C04-T03','U15-P02-C02-T03','U01-P01-C03-T01'
];
const stops=cities.map((city,i)=>{
 const id='M'+String(i+1).padStart(2,'0');
 const u=catalog.universes.find(x=>city.startsWith(x.id+'-'));
 const p=u.planets.find(x=>city.startsWith(x.id+'-'));
 const k=p.countries.find(x=>city.startsWith(x.id+'-'));
 const topic=k.cities.find(x=>x.id===city).topic;
 const sid=universeSlugs[Number(u.id.slice(1))-1],subject='#subject/'+sid;
 return {id,sid,subject,city,topic,planet:p.name,country:k.name,universe:u.name,
   places:['#field-planet/'+p.id,'#field-country/'+k.id,'#field/'+id]};
}).filter(x=>!['M12','M13','M14','M15','M20'].includes(x.id));
const eqSet=(a,b,why)=>assert.deepEqual(a.slice().sort(),[...new Set(b)].sort(),why);
const url=(scope,hash)=>scope+' a[href="'+hash+'"]';
(async()=>{
 console.log(out);
 const server=await serve();
 let ctx,p,deny;
 try{
   report.worker=fs.readFileSync(path.resolve(__dirname,'../../game/sw.js'),'utf8').match(/var VERSION='([a-f0-9]+)'/)[1];
   // Intercepting every WebKit request can strand a redirected document
   // before it reaches the local server. Block outbound traffic at a
   // rejecting loopback proxy instead. It never forwards any request.
   const network={};
   if(engine==='webkit'){
     deny=http.createServer((req,res)=>{report.errors.push(['blocked','HTTP']);res.writeHead(403);res.end()});
     deny.on('connect',(_,socket)=>{report.errors.push(['blocked','CONNECT']);socket.destroy()});
     await new Promise((resolve,reject)=>deny.once('error',reject).listen(0,'127.0.0.1',resolve));
     network.proxy={server:'http://127.0.0.1:'+deny.address().port,bypass:'127.0.0.1'};
   }
   ctx=await driver.launchPersistentContext(profile,{
     headless:true,viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block',
     ...network,
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
   });
   if(deny)ctx.on('request',r=>{
     if(!r.url().startsWith(server.url)&&!/^(blob|data):/.test(r.url()))report.errors.push(['unexpected',new URL(r.url()).origin]);
   });
   else await ctx.route('**/*',r=>{
     const value=r.request().url();
     if(value.startsWith(server.url)||/^(blob|data):/.test(value))return r.continue();
     report.errors.push(['external',new URL(value).origin]);return r.abort();
   });
   p=ctx.pages()[0];p.setDefaultTimeout(6000);
   p.on('pageerror',e=>report.errors.push([p.url(),e.message]));
   p.on('response',r=>{if(r.status()>=400)report.errors.push([r.status(),r.url()])});
   const loc=s=>p.locator(s),tap=s=>loc(s).tap();
   const hash=()=>new URL(p.url()).hash;
   const expectPage=async (h,s)=>{
     await p.waitForURL(u=>u.hash===h);await loc(s).first().waitFor();
     await p.evaluate(()=>document.fonts.ready.then(()=>true));
     report.routes.push(h);
   };
   const links=s=>loc(s).evaluateAll(as=>as.map(a=>a.hash));
   const shot=async(name,fullPage=false)=>{
     await p.screenshot({path:path.join(out,name+'.png'),fullPage});
     report.screens.push(name);
   };
   const layout=async name=>{
     const data=await p.evaluate(()=>{
       const problems=[],controls=[...document.querySelectorAll('main a,main input,main button,main select,main summary,.mast a,.mast button')];
       if(document.documentElement.scrollWidth>innerWidth+1)problems.push(['page',document.documentElement.scrollWidth,innerWidth]);
       let count=0;
       for(const el of controls){
         const rects=[...el.getClientRects()];
         if(!rects.length||getComputedStyle(el).visibility==='hidden')continue;
         const r=el.getBoundingClientRect();
         if(!r.width||!r.height)continue;
         count++;
         const id=el.getAttribute('href')||el.getAttribute('aria-label')||el.innerText?.slice(0,40);
         if(r.left< -1||r.right>innerWidth+1)problems.push([id,'outside',r.left,r.right]);
         // A map label paints a soft shadow past its box. Measure its words.
         const name=el.querySelector('.mcs-name');
         if(name){
           const range=document.createRange();range.selectNodeContents(name);
           const words=range.getBoundingClientRect();
           if(words.width>name.clientWidth+3||words.left<-1||words.right>innerWidth+1)problems.push([id,'label',name.clientWidth,Math.round(words.width)]);
         }else if(el.clientWidth>0&&el.scrollWidth>el.clientWidth+3&&!el.matches('input,select'))
           problems.push([id,'content',el.clientWidth,el.scrollWidth]);
         for(let a=el.parentElement;a&&a!==document.body;a=a.parentElement){
           const css=getComputedStyle(a),b=a.getBoundingClientRect();
           if((['hidden','clip'].includes(css.overflowX)&&(r.left<b.left-2||r.right>b.right+2))||
              (['hidden','clip'].includes(css.overflowY)&&(r.top<b.top-2||r.bottom>b.bottom+2))){
             problems.push([id,'cropped by '+a.className]);break;
           }
         }
       }
       return {count,problems};
     });
     report.controlCount+=data.count;
     if(data.problems.length){
       report.layout.push([name,hash(),data.problems]);
       if(report.layout.length<4)await shot('issue-'+name,true);
     }
   };
   const saved=()=>p.evaluate(()=>['vector-guild-save-v2','mira-statistics-v1','mira-stem-v1','mira-fields-v1','genesis-expedition-v1:a'].map(key=>localStorage.getItem(key)));
   const verifyEmpty=async()=>{
     assert.deepEqual(await saved(),[null,null,null,null,null],'unscored preview changed a progress key');
     assert.match(await loc('.score').innerText(),/★\s*0/);
   };
   const menu=async()=>{await tap('.mast a[href="#menu"]');await expectPage('#menu','.cu a.world')};
   await p.goto(server.url+'learn.html#map');await expectPage('#map','.mcs-atlas .mcs-planet');
   await verifyEmpty();await layout('map');await shot('map',true);
   await menu();
   assert.deepEqual(await links('.mast nav a'),['#map','#menu','#notebook']);
   // The star chart names every universe once: 11 playable, 4 still charted.
   report.map=await loc('.cu a.world').evaluateAll(as=>as.map(a=>{
     const group=a.closest('.cu-universe');
     return [a.hash,a.innerText,group?.dataset.universe||'',group?.querySelector('small').innerText||''];
   }));
   assert.equal(report.map.length,15);assert.equal(await loc('.cu-later a.world').count(),4);
   eqSet(report.map.map(r=>r[0]),universeSlugs.map(s=>'#subject/'+s));
   const playable=catalog.universes.filter(u=>report.map.some(r=>r[2]===u.id));
   assert.equal(playable.length,11);
   const planets=playable.flatMap(u=>u.planets);assert.equal(planets.length,68);
   eqSet(await links('.cu a.cu-planet[data-planet]'),planets.map(x=>x.id==='U01-P01'?'#statistics':'#world/'+x.id));
   assert.equal(await loc('main canvas').count(),0);
   assert.equal(await loc('.cu-planet img[loading=lazy]').count(),68);
   // Lazy portraits must really decode once a visitor scrolls to them.
   for(const u of playable){
     const group='.cu-universe[data-universe="'+u.id+'"]';
     await loc(group).scrollIntoViewIfNeeded();
     for(const img of await loc(group+' .cu-planet img').all()){
       await img.scrollIntoViewIfNeeded();
       await img.evaluate(i=>i.decode());
     }
   }
   report.portraits=await loc('.cu-planet img').evaluateAll(is=>is.map(i=>[i.currentSrc,i.naturalWidth]));
   assert.equal(new Set(report.portraits.map(r=>r[0])).size,68);
   assert.ok(report.portraits.every(r=>r[1]>0),'every portrait loads');
   assert.equal(await loc('main .next').count(),1);
   assert.equal(await loc('.cu-hero a.next').getAttribute('href'),'#study/U01-P02-C01-T01');
   await verifyEmpty();await layout('menu');await shot('menu',true);
   for(const m of stops){
     const {id,sid,subject,city,universe,planet,country,topic,places}=m;
     const [planetHash,countryHash,fieldHash]=places;
     if(hash()!=='#menu')await menu();
     const card=url('.cu',subject);
     assert.equal(await loc(card).innerText(),universe);
     await tap(card);await expectPage(subject,url('main',planetHash));
     assert.equal(await loc('main .mc-system-title h1').innerText(),universe);
     const studies=stops.filter(x=>x.sid===sid);
     eqSet(await links('main a[href^="#field-planet/"]'),studies.map(x=>x.places[0]),'planet links '+id);
     assert.equal(await loc(url('main',planetHash)+' strong').innerText(),planet);
     await layout(id+'-subject');
     const subjectsLegacy=await links('main a[href^="#planet/"]');
     if(!sid.startsWith('U'))assert.ok(subjectsLegacy.length);
     const count=catalog.universes[universeSlugs.indexOf(sid)].planets.length;
     assert.equal(report.map.find(r=>r[0]===subject)[3],count+' planets');
     for(const place of [...new Set(studies.map(x=>x.places[0]))]){
       const n=studies.filter(x=>x.places[0]===place).length;
       assert.equal(await loc(url('main',place)+' small').innerText(),n+' short lesson'+(n===1?'':'s')+' · 0 discovered');
     }
     if(id==='M08'||id==='M19')await shot(id+'-subject',true);
     await tap(url('main',planetHash));await expectPage(planetHash,url('main',countryHash));
     assert.equal(await loc('main h1').innerText(),planet);
     eqSet(await links('main a[href^="#field-country/"]'),studies.filter(x=>x.places[0]===planetHash).map(x=>x.places[1]));
     assert.equal(await loc(url('main',countryHash)+' strong').innerText(),country);
     assert.equal(await loc(url('main .crumbs',subject)).innerText(),universe);
     if(id==='M21')assert.equal(await loc(url('main','#statistics')).count(),1);
     await layout(id+'-planet');
     if(id==='M19')await shot(id+'-planet');
     await tap(url('main',countryHash));await expectPage(countryHash,url('main',fieldHash));
     assert.equal(await loc('main h1').innerText(),country);
     eqSet(await links('main a[href^="#field/"]'),studies.filter(x=>x.places[1]===countryHash).map(x=>x.places[2]));
     const entry=await loc(url('main',fieldHash)+' strong').innerText();
     assert.ok(entry.startsWith(topic+' · '),entry);
     const title=entry.slice(topic.length+3);
     assert.equal(await loc(url('main .crumbs',planetHash)).innerText(),planet);
     if(id==='M21')assert.equal(await loc(url('main','#country/03')).count(),1);
     await layout(id+'-country');
     if(id==='M10'||id==='M19'||id==='M21')await shot(id+'-country');
     await tap(url('main',fieldHash));await expectPage(fieldHash,'[data-field='+id+'] [data-form=predict]');
     assert.equal(await loc('main h1').innerText(),title);
     await tap('.fl-place summary');
     assert.equal(await loc('.fl-place small').innerText(),city+' / '+id);
     const site=await loc('.fl-place p').last().innerText();
     for(const text of [universe,planet,country,topic])assert.ok(site.includes(text),site);
     eqSet(await links('.fl-place a'),[subject,planetHash,countryHash]);
     await tap('.fl-script summary');await tap('[data-seek="12"]');
     assert.equal(await loc('.fl-controls input').inputValue(),'12');
     assert.equal(await loc('[data-seek="12"]').getAttribute('aria-current'),'step');
     await layout(id+'-field');
     if(id==='M19'||id==='M15')await shot(id+'-field',true);
     await verifyEmpty();
     if(['M10','M19','M21'].includes(id)){
       await tap(url('.fl-place',countryHash));await expectPage(countryHash,url('main',fieldHash));
       await tap(url('main .crumbs',planetHash));await expectPage(planetHash,url('main',countryHash));
       await tap(url('main .crumbs',subject));await expectPage(subject,url('main',planetHash));
     }
     report.traversed.push({...m,title,legacy:subjectsLegacy.length});
     if(report.traversed.length%5===0)console.log('Mapped',report.traversed.length,'layout findings',report.layout.length);
   }
   // Search moved from the header to the Curriculum page and carries the query.
   const input=loc('.search input'),select=loc('.search select');
   await menu();
   await loc('.cu-find input').fill('statistics');
   assert.match(await loc('#cu-count').innerText(),/^\d+ planets? match$/);
   assert.ok(await loc('.cu-planet[data-planet="U01-P01"]').isVisible());
   assert.ok(await loc('.cu-planet').evaluateAll(as=>as.some(a=>!a.getClientRects().length)),'filter hides planets');
   await loc('.cu-find input').fill('M19');
   assert.match(await loc('#cu-count').innerText(),/No planet matches/);
   await layout('menu-filtered');
   await tap('.cu-find button');await expectPage('#list',url('#matches','#field/M19'));
   assert.equal(await input.inputValue(),'M19');
   eqSet(await links('#matches a[href^="#field/"]'),['#field/M19']);
   await input.fill('');
   eqSet(await loc('.search select option').evaluateAll(os=>os.map(o=>o.value)),['',...universeSlugs]);
   eqSet(await links('#matches a[href^="#field/"]'),stops.map(s=>s.places[2]));
   report.total=await loc('#count').innerText();
   for(const m of report.traversed){
     await input.fill('');await select.selectOption(m.sid);
     eqSet(await links('#matches a[href^="#field/"]'),stops.filter(x=>x.sid===m.sid).map(s=>s.places[2]),m.sid);
     for(const query of [m.id,m.city,m.topic,m.planet,m.country,m.title]){
       await input.fill(query);
       assert.equal(await loc(url('#matches',m.places[2])).count(),1,query+' '+m.id);
     }
     if(['M08','M10','M19','M21'].includes(m.id)){
       await layout(m.id+'-search');
       await tap(url('#matches',m.places[2]));await expectPage(m.places[2],'[data-field='+m.id+']');
       await p.goBack();await expectPage('#list',url('#matches',m.places[2]));
       assert.equal(await select.inputValue(),m.sid);assert.equal(await input.inputValue(),m.title);
       await p.waitForFunction(goal=>document.activeElement?.hash===goal,m.places[2]);
       if(m.id==='M19')await shot('search-back');
     }
     report.searched.push(m.id);
   }
   await select.selectOption('');await input.fill('Kitchen Math');assert.equal(await loc('#matches a').count(),0);
   await input.fill('ice sample');assert.equal(await loc(url('#matches','voyage.html?realm=chem&mission=v1')).count(),1);
   await menu();await tap(url('.cu','#subject/chemistry'));await expectPage('#subject/chemistry',url('main','#planet/chem'));
   await tap(url('main','#planet/chem'));await expectPage('#planet/chem',url('main','voyage.html?realm=chem&mission=v1'));
   await verifyEmpty();
   await menu();await tap(url('main','#field'));await expectPage('#field','.fl-library');
   eqSet(await links('.fl-library a'),stops.map(s=>s.places[2]));
   await layout('directory');
   await verifyEmpty();
   for(const start of ['index.html','']){
     for(const [h,s] of [
       ['#field','.fl-library'],['#field-notes','#field-backup'],['#field-planet/U04-P01','a[href="#field-country/U04-P01-C04"]'],
       ['#field-country/U04-P01-C04','.catalog a[href="#field/M19"]'],['#field/M19','[data-field=M19]'],
       ['#field-country/U04-P01-C99','main h1'],['#field-planet/U04-P99','main h1']
     ]){
       await p.goto(server.url+start+h,{waitUntil:'commit'});
       await p.waitForURL(u=>u.pathname==='/learn.html',{waitUntil:'domcontentloaded'});
       await loc('main h1').first().waitFor();
       report.links.push([start+h,hash()]);
       assert.equal(hash(),h,start+h);
       await loc(s).first().waitFor();
       if(h.includes('99'))assert.equal(await loc('main h1').innerText(),'Location unavailable');
       await verifyEmpty();
     }
   }
   assert.deepEqual(report.layout,[]);
   assert.deepEqual(report.errors,[]);
   console.log('PASS',report.traversed.length,'traversals,',report.searched.length,'searches,',report.links.length,'deep links,',
     report.controlCount,'controls,',report.total,'no preview writes');
 }catch(e){
   report.failure={url:p?.url(),message:e.message};console.error(report.failure);
   if(p)await p.screenshot({path:path.join(out,'failed.png')}).catch(()=>{});
   throw e;
 }finally{
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
   await ctx?.close();deny?.close();await server.close();
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1});
