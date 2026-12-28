/* Local SVG component and model tests. --browser checks installed Chrome
   or the Playwright WebKit binary with no service worker or network access. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const game=path.resolve(__dirname,'../../game'),ids=['M11','M13','M14'];
require(path.join(game,'stem/field/evidence.js'));
require(path.join(game,'genesis/experiments/field-evidence.js'));
const {draw}=FieldEvidence;
const profiles={M11:[0,1,2,3].map(stage=>({stage})),
  M13:[{search:0},{search:1,layout:1},{search:1,size:1},{search:1,size:1,mode:1}],
  M14:[{color:0,distance:0,order:0},{color:1,distance:0,order:1},{color:0,distance:0,order:2},{color:1,distance:1,order:2}]};
function combinations(fields,k=0){
  if(k===fields.length)return [{}];
  const f=fields[k];
  return f.options.flatMap((_,i)=>combinations(fields,k+1).map(v=>({...v,[f.id]:i})));
}
function safe(svg){
  assert.ok(svg.startsWith('<svg ')&&svg.endsWith('</svg>'));
  assert.doesNotMatch(svg,/stop-color="(?!#[0-9a-f]{6}")/i);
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
      if(id==='M11'){
        assert.doesNotMatch(s,/younger|last event|first event|afterward|restore slip/i);
        assert.ok(s.includes('Which came last?')===(time>=12));
      }else if(id==='M13'){
        assert.doesNotMatch(s,/\d+ ms|95%|slows/i);
        const symbols=[...s.matchAll(/href="#fe13-(circle|triangle)(0|1)" transform="translate\(([\d.]+) ([\d.]+)\)/g)];
        assert.equal(symbols.length,time<12?9:25);
        assert.equal(symbols.filter(m=>m[1]==='circle'&&m[2]==='1').length,2);
        assert.equal(symbols.filter(m=>m[1]==='triangle'&&m[2]==='1').length,time<4?0:time<12?2:6);
      }else{
        assert.ok(s.includes('340 ms')&&s.includes('430 ms'));
        assert.doesNotMatch(s,/counterbalanc|controlled|practice/i);
        assert.ok(s.includes('>Near<')===(time>=8));
      }
    }
    for(const values of combinations(m.controls)){
      const s=draw(id,{mode:'experiment',values});
      safe(s);n++;
      assert.equal(draw(id,{mode:'experiment',values,time:13.7,motion:false}),s);
      if(id==='M11'){
        assert.ok(s.includes(['Present','Restore slip','Remove intrusion','Before tilting'][values.stage]));
        const section=(s.match(/href="#fe11-section"/g)||[]).length;
        assert.equal(section,values.stage?1:2);
        assert.equal(s.includes('fill="url(#fe11-basalt)"'),values.stage<2);
        assert.equal(s.includes('matrix(1 -.14 0 1 0 56)'),values.stage<3);
        if(!values.stage){
          const d=s.match(/<g transform="translate\(([\d.]+) ([\d.]+)\)"><use href="#fe11-section"/);
          assert.ok(d);
          const [a,b]=s.match(/<clipPath id="fe11-upper"><path d="M-20 ([\d.]+)L820 ([\d.]+)/).slice(1).map(Number);
          assert.ok(Math.abs((b-a)/840-Number(d[2])/Number(d[1]))<1e-8,'Block must move along fault');
        }
      }else if(id==='M13'){
        const {search,size,layout,mode}=values;
        const count=size?24:8;
        if(mode){
          for(const median of [520,540,620,860])assert.ok(s.includes(median+' ms'));
          assert.ok(s.includes('95%'));
        }else{
          const markers=[...s.matchAll(/href="#fe13-(circle|triangle)(0|1)" transform="translate\(([\d.]+) ([\d.]+)\)/g)].slice(0,-1);
          assert.equal(markers.length,count);
          const wanted=(count/2-1+search*5+layout*3)%count;
          assert.equal(markers.findIndex(m=>m[1]==='circle'&&m[2]==='1'),wanted);
          assert.equal(markers.filter(m=>m[2]==='1').length,1+count*search/4);
          markers.forEach((a,i)=>markers.slice(i+1).forEach(b=>assert.ok(Math.hypot(+a[3]-b[3],+a[4]-b[4])>=82)));
        }
      }else{
        const {distance,order}=values;
        const blue=350+80*distance-[0,20,10][order];
        const amber=360+80*distance-[20,0,10][order];
        assert.ok(s.includes(blue+' ms')&&s.includes(amber+' ms'));
        assert.equal((s.match(/href="#fe14-home" transform="translate\(263 0\)/g)||[]).length,2);
        assert.equal((s.match(/href="#fe14-lamp[01]" transform="translate\((?:442|671) 0\)/g)||[]).length,2);
        for(let j=0;j<2;j++)assert.ok(s.includes(`href="#fe14-lamp${j}" transform="translate(${distance?671:442} 0)`));
      }
    }
  }
  console.log('PASS 1,155 clock samples and',n,'control combinations.');
}
async function browser(){
 const engine=process.env.STEM_ENGINE||'chromium',driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
 const dir=path.resolve(game,'../../evidence');
 fs.mkdirSync(dir,{recursive:true});
 const out=fs.mkdtempSync(path.join(dir,'field-evidence-'+engine+'-'));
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
       const page=shots.map((opt,j)=>'<section>'+draw(id,opt).replaceAll('fe'+id.slice(1)+'-','s'+j+'-')+'</section>').join('');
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
