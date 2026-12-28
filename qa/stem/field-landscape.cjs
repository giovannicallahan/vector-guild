/* Synthetic phone-size rotations in a local browser. The stage is centered
   once to simulate a reader viewing the film. No test scroll follows rotation
   before measurements. Controls are then reached by vertical scrolling.
   STEM_ENGINE=chromium|webkit PLAYWRIGHT_PATH=… node qa/stem/field-landscape.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const serve=require('../preview-site.js'),engine=process.env.STEM_ENGINE||'chromium';
const driver=require(process.env.PLAYWRIGHT_PATH||'playwright')[engine];
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'mira-field-rotation-'));
const out=fs.mkdtempSync(path.resolve(__dirname,'../../../evidence/field-landscape-'+engine+'-'));
const portrait={width:360,height:731};
const wide=[{width:755,height:308},{width:640,height:300},{width:915,height:395}];
const report={engine,profile,checked:0,views:[],errors:[],problems:[],hits:[],focus:[]};
const check=(id,ok,data)=>{report.checked++;if(!ok){report.problems.push([id,data]);console.warn('Finding',id,JSON.stringify(data).slice(0,390))}};
(async()=>{
 console.log(out);
 const server=await serve();let ctx,p;
 try{
   ctx=await driver.launchPersistentContext(profile,{
     headless:true,viewport:portrait,isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'no-preference',
     ...(engine==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
   });
   await ctx.route('**/*',r=>{
     const value=r.request().url();
     if(value.startsWith(server.url)||/^(blob|data):/.test(value))return r.continue();
     report.errors.push(['external',new URL(value).origin]);return r.abort();
   });
   await ctx.addInitScript(()=>{const play=HTMLMediaElement.prototype.play;
     HTMLMediaElement.prototype.play=function(){this.volume=0;return play.call(this)};
   });
   p=ctx.pages()[0];p.setDefaultTimeout(5000);
   p.on('pageerror',e=>report.errors.push([p.url(),e.message]));
   const loc=css=>p.locator(css),tap=css=>loc(css).tap();
   const labelText=async selector=>(await loc(selector).innerText()).replace(/\u00ad/g,'').replace(/\s+/g,' ');
   const frames=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   const stable=async(ms=250)=>{await frames();await p.waitForTimeout(ms);await frames()};
   const raw=()=>p.evaluate(()=>['mira-fields-v1','mira-statistics-v1','vector-guild-save-v2','mira-stem-v1'].map(k=>localStorage.getItem(k)));
   const shot=name=>p.screenshot({path:path.join(out,name+'.png')});
   const show=async css=>{
     await loc(css).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
     await stable(55);
   };
   const rotate=async size=>{await p.setViewportSize(size);await stable()};
   const hit=async (id,css)=>{
     await show(css);
     const h=await loc(css).evaluate(el=>{
       const r=el.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
       const label=el.closest('label'),box=label?.getBoundingClientRect();
       return {w:r.width,h:r.height,left:r.left,right:r.right,top:r.top,bottom:r.bottom,
         ...(el.tagName==='SELECT'?{labelWidth:box?.width,labelHeight:box?.height,associated:label?.control===el}:{}),
         hit:el.contains(at),vw:innerWidth,vh:innerHeight,scrollX,overflow:document.documentElement.scrollWidth-innerWidth};
     });
     report.hits.push({id,css,...h});
     check(id+' reachable '+css,h.hit&&h.w>0&&h.h>0&&h.left>=-1&&h.right<=h.vw+1&&h.top>=-1&&h.bottom<=h.vh+1&&h.scrollX===0&&h.overflow<=1,h);
     if('associated' in h)check(id+' select and label '+css,h.associated&&h.h>=44&&h.w>=44&&h.labelWidth>=44&&h.labelHeight>=44,h);
   };
   const view=async(id,key,hasTags=true)=>{
     const x=await p.evaluate(()=>{
       const stage=document.querySelector('.fl-stage'),r=stage.getBoundingClientRect();
       const tags=[...stage.querySelectorAll('.fl-tag')].map(e=>{
         const b=e.getBoundingClientRect();
         return {name:e.className.split(' ').at(-1),text:e.innerText,t:b.top,b:b.bottom,l:b.left,r:b.right,
           visible:b.left>=0&&b.right<=innerWidth+1&&b.top>=-1&&b.bottom<=innerHeight+1&&b.height>0&&
             b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-1&&b.bottom<=r.bottom+1&&e.scrollWidth<=e.clientWidth+1};
       });
       const overlaps=tags.some((a,i)=>tags.some((b,j)=>i<j&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>1&&Math.min(a.r,b.r)-Math.max(a.l,b.l)>1));
       return {w:innerWidth,h:innerHeight,scroll:scrollY,overflow:document.documentElement.scrollWidth-innerWidth,
         top:r.top,bottom:r.bottom,left:r.left,right:r.right,ratio:r.width/r.height,centerError:Math.abs((r.top+r.bottom-innerHeight)/2),
         tags,overlaps,time:document.querySelector('.fl-controls input').value};
     });
     const label=id+'-'+key+'-'+x.w;
     report.views.push({label,...x});
     check(label+' stage in viewport',x.left>=-1&&x.right<=x.w+1&&x.top>=-1&&x.bottom<=x.h+1&&x.overflow<=1,x);
     check(label+' vertical center',x.centerError<=8,x);
     check(label+' 16:9',Math.abs(x.ratio-16/9)<.025,x.ratio);
     if(hasTags){
       const classes=id==='M19'?['fl-left','fl-life','fl-light']:['fl-left','fl-right','fl-foot'];
       check(label+' both label rows',x.tags.length===3&&classes.every(t=>x.tags.some(x=>x.name===t))&&
         x.tags.every(t=>t.visible)&&!x.overlaps,x.tags);
     }
     await shot(label);
   };
   const active=async(label,selector)=>{
     const data=await p.evaluate(css=>{
       const a=document.activeElement,r=a.getBoundingClientRect(),stage=document.querySelector('.fl-stage').getBoundingClientRect();
       return {target:a.matches(css),name:a.name||a.className||a.tagName,top:r.top,bottom:r.bottom,
         visible:r.top>=-1&&r.bottom<=innerHeight+1,movieTop:stage.top,movieBottom:stage.bottom,scrollY};
     },selector);
     report.focus.push({label,...data});
     check(label+' assessment retains focus',data.target,data);
     check(label+' prompt visible',data.visible,data);
   };
   for(const id of ['M19','M21']){
     await p.setViewportSize(portrait);
     await p.goto(server.url+'learn.html#field/'+id);
     await loc('[data-field='+id+'] .fl-play').waitFor();
     await p.evaluate(()=>document.fonts.ready.then(()=>true));
     if(id==='M19')await tap('.fl-next');
     await show('.fl-stage');
     const before=await raw();
     await view(id,'initial');
     if(id==='M19'){
       assert.equal(await labelText('.fl-light'),'Light fading');
       await tap('.fl-next');
       assert.equal(await labelText('.fl-light'),'Photosynthesis off');
       await tap('.fl-prev');await show('.fl-stage');
     }
     const cue=await loc('.fl-controls input').inputValue();
     for(const size of wide){
       await rotate(size);
       await view(id,'movie');
       check(id+' cue '+size.width,await loc('.fl-controls input').inputValue()===cue);
       await hit(id,'button.fl-play');await hit(id,'.fl-controls input');await hit(id,'.fl-next');
       await show('.fl-stage');await rotate(portrait);
       await view(id,'from-'+size.width);
       assert.deepEqual(await raw(),before);
     }
     await tap('input[name=idea][value="2"]');await tap('input[name=reason][value="1"]');
     await hit(id,'select[name=confidence]');
     await tap('[data-form=predict] .primary');await loc('[data-act=pin]').waitFor();
     const set=(key,n)=>loc('[data-knob='+key+']').selectOption({value:String(n)});
     if(id==='M19'){
       assert.equal(await labelText('.fl-light'),'Photosynthesis adds O₂');
       await show('.fl-stage');await view(id,'sunlit');
       for(let i=0;i<4;i++)await tap('[data-inc="1"][data-step=time]');
       assert.equal(await labelText('.fl-light'),'Photosynthesis off');
       await tap('[data-act=pin]');await set('start',1);await set('start',0);await set('loss',1);
     }else for(const [key,value] of Object.entries({minA:1,maxA:7,minB:2,maxB:6}))await set(key,value);
     assert.ok(await loc('[data-act=guide]').isEnabled());
     const notebook=await raw();assert.ok(notebook[0]);
     await show('.fl-stage');
     for(const size of wide){
       await rotate(size);await view(id,'workshop',id==='M19');
       for(const k of id==='M19'?['time','start','loss']:['minA','maxA','minB','maxB'])await hit(id,'[data-knob='+k+']');
       await hit(id,'[data-act=pin]');await hit(id,'[data-act=guide]');
       assert.deepEqual(await raw(),notebook);
       await show('.fl-stage');await rotate(portrait);
       assert.deepEqual(await raw(),notebook);
     }
     await rotate(wide[0]);
     await hit(id,'[data-act=guide]');
     await tap('[data-act=guide]');await loc('[data-form=check]').waitFor();
     await stable(485);
     await active(id+'-guide','.fl-stage-name');
     const progress=await raw();
     await shot(id+'-guide');
     await rotate(portrait);
     await active(id+'-guide-tall','.fl-stage-name');
     await shot(id+'-guide-tall');
     assert.deepEqual(await raw(),progress);
     const first='[name='+ (id==='M19'?'q0':'q1')+']';
     await tap(first);await p.keyboard.type(id==='M19'?'4':'2');
     for(const size of [wide[1],portrait]){
       await rotate(size);
       await active(id+'-input-'+size.width,first);
       check(id+' retains incomplete answer',await loc(first).inputValue()===(id==='M19'?'4':'2'));
       assert.deepEqual(await raw(),progress);
       await shot(id+'-input-'+size.width);
     }
     console.log(id,'checks',report.checked,'findings',report.problems.length);
   }
   assert.deepEqual(report.errors,[]);assert.equal(report.problems.length,0);
 }catch(e){
   report.failure=e.stack;
   await p?.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});
   throw e;
 }finally{
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
   await ctx?.close();await server.close();
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1});
