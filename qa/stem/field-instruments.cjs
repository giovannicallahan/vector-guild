/* Local SVG component and model tests. --browser checks installed Chrome
   or the Playwright WebKit binary with no service worker or network access. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const game=path.resolve(__dirname,'../../game'),ids=['M16','M17','M20'];
require(path.join(game,'stem/field/mechanisms.js'));
require(path.join(game,'genesis/experiments/field-instruments.js'));
const {draw}=FieldInstruments;
const profiles={M16:[{record:0},{record:1},{record:2},{record:3}],
  M17:[{path:0,medium:0,monitor:0},{path:1,medium:0,monitor:1},{path:1,medium:1,monitor:2},{path:0,medium:1,monitor:2}],
  M20:[{senders:0,capacity:0},{senders:1,capacity:0},{senders:2,capacity:2},{senders:3,capacity:1}]};
function combinations(fields,k=0){
  if(k===fields.length)return [{}];
  const f=fields[k];
  return f.options.flatMap((_,i)=>combinations(fields,k+1).map(v=>({...v,[f.id]:i})));
}
function safe(svg){
  assert.ok(svg.startsWith('<svg ')&&svg.endsWith('</svg>'));
  assert.match(svg,/viewBox="0 0 800 450"/);
  assert.doesNotMatch(svg,/NaN|Infinity|undefined|<script|<foreignObject|<image|onload=|href="(?!#)|url\((?!#)/i);
  const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for(const ref of svg.matchAll(/(?:href="#|url\(#)([^")]+)/g))assert.ok(ids.includes(ref[1]),ref[1]);
}
function check(){
  let n=0;
  for(const id of ids){
    const m=FieldLessons[id];
    for(let t=0;t<=384;t++){
      const time=t/24,s=draw(id,{time});
      safe(s);
      assert.equal(draw(id,{time}),s);
      assert.equal(draw(id,{time,motion:false}),draw(id,{time:Math.min(3,Math.floor(time/4))*4+3.6}));
      if(id==='M20'){
        assert.doesNotMatch(s,/60 Mb|East finishes|West finishes/);
        assert.ok(s.includes('Survey + weather')===(time>=8));
      }else if(id==='M17')assert.doesNotMatch(s,/\bunits?\b|mirror|absorbs|detected/i);
      else{
        assert.doesNotMatch(s,/separat(?:ed|ion)|Day 60|first fruit/i);
        assert.ok(s.includes('Undated')===(time>=12));
        assert.ok(s.includes('Day 32')===(time>=8));
        assert.ok(s.includes('Pale roots')===(time>=8));
      }
    }
    for(const values of combinations(m.controls)){
      const s=draw(id,{mode:'experiment',values});
      safe(s);n++;
      assert.equal(draw(id,{mode:'experiment',values,time:13.7,motion:false}),s);
      if(id==='M16'){
        assert.equal(s.includes('>L7<'),values.record!==3);
        assert.ok(s.includes(['Day 1','Day 32','Day 60','Undated'][values.record]));
      }else if(id==='M20'){
        const capacity=[120,150,90][values.capacity],count=values.senders+1;
        assert.ok(s.includes('Survey '+capacity/count+' Mb/s')&&s.includes('Survey '+capacity+' Mb/s'));
      }else{
        const signal=values.path?50:1,end=values.medium?signal/25:signal;
        const levels=[...s.matchAll(/>(\d+(?:\.\d+)?) units?</g)].map(m=>+m[1]);
        assert.deepEqual(levels,[100,signal,end]);
        assert.doesNotMatch(s,/>1 units</);
      }
    }
  }
  console.log('PASS 1,155 clock samples and',n,'control combinations.');
}
async function browser(){
 const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
 const dir=path.resolve(game,'../../evidence');
 fs.mkdirSync(dir,{recursive:true});
 const out=fs.mkdtempSync(path.join(dir,'field-instruments-'+engine+'-'));
 console.log(out);
 const context=await driver.launchPersistentContext(path.join(out,'profile'),{
   offline:true,serviceWorkers:'block',headless:true,viewport:{width:1600,height:900},reducedMotion:'no-preference',
   ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--disable-background-networking','--mute-audio']}:{}),
 });
 const report={engine,errors:[],metrics:[]};
 try{
   await context.route('**/*',r=>r.abort());
   const p=context.pages()[0]||await context.newPage();
   p.on('pageerror',e=>report.errors.push(String(e)));
   const font=fs.readFileSync(path.join(game,'fonts/instrument-sans-var.woff2')).toString('base64');
   await p.setContent('<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>@font-face{font-family:"Instrument Sans";src:url(data:font/woff2;base64,'+font+') format("woff2");font-weight:400 700}body{background:#051023;display:grid;grid-template-columns:1fr 1fr;margin:0}section{width:100%;aspect-ratio:16/9;min-width:0}</style><body></body>');
   for(const id of ids){
     for(const mode of ['intro','experiment']){
       const shots=mode==='intro'?[2,6,10,14].map(time=>({time})):profiles[id].map(values=>({values,mode}));
       const page=shots.map((opt,j)=>'<section>'+draw(id,opt).replaceAll('fi'+id.slice(1)+'-','s'+j+'-')+'</section>').join('');
       await p.evaluate(async html=>{document.body.innerHTML=html;await document.fonts.ready},page);
       for(const width of [800,288]){
         await p.setViewportSize({width:width*2,height:Math.floor(width*1.125)});
         const result=await p.evaluate(()=>{
           const issues=[],boxes=[];
           for(const stage of document.querySelectorAll('svg')){
             const frame=stage.getBoundingClientRect(),texts=[...stage.querySelectorAll('text')];
             for(const [j,el] of texts.entries()){
               const b=el.getBoundingClientRect();boxes.push([el.textContent,b.width,b.height]);
               if(b.left<frame.left||b.right>frame.right||b.top<frame.top||b.bottom>frame.bottom)
                 issues.push(['clipped',el.textContent]);
               for(const other of texts.slice(j+1)){
                 const a=other.getBoundingClientRect();
                 if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)
                   issues.push(['overlap',el.textContent,other.textContent]);
               }
             }
           }
           return {issues,boxes};
         });
         report.metrics.push({id,mode,width,...result});
         if(result.issues.length)report.errors.push([id,mode,width,result.issues]);
         const shot=s=>p.screenshot({path:path.join(out,id+'-'+mode+'-'+width+s+'.png')});
         await shot('');
         if(width===288){
           await p.evaluate(()=>document.body.style.filter='grayscale(1)');
           await shot('-gray');
           await p.evaluate(()=>document.body.style.filter='');
         }
       }
     }
   }
   assert.deepEqual(report.errors,[]);
   console.log('PASS',engine,report.metrics.length,'contact sheets, narrow, desktop and grayscale.');
 }finally{
   fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(report,null,2),{flag:'wx'});
   await context.close();
 }
}
check();
if(process.argv.includes('--browser'))browser().catch(err=>{console.error(err);process.exitCode=1});
