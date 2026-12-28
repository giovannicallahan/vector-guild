/* Re-earn two synthetic discoveries through the real UI. Freeze journal
   bytes around every uncredited action, including during a challenge.
   PLAYWRIGHT_PATH=/path/to/playwright node qa/stem/field-revisit.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
const preview=require('../preview-site.js'),pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
const game=path.resolve(__dirname,'../../game');
const out=fs.mkdtempSync(path.resolve(game,'../../evidence/field-revisit-'));
const report={revision:fs.readFileSync(path.join(game,'sw.js'),'utf8').match(/var VERSION='([^']+)'/)[1],profiles:[],errors:[]};
const keys=['vector-guild-save-v2','mira-stem-v1','mira-statistics-v1','mira-fields-v1'];
function observe(keys){
  if(!sessionStorage.getItem('revisit-fixture')){
    sessionStorage.setItem('revisit-fixture','1');
    localStorage.setItem(keys[0],JSON.stringify({v:2,realms:{kitchen:{xp:47,solved:['legacy-a']}}}));
    localStorage.setItem(keys[1],JSON.stringify({v:1,revision:3,current:null,concepts:{}}));
    localStorage.setItem(keys[2],JSON.stringify({v:1,revision:4,events:[]}));
  }
  const writes=[],audio=new Set(),tracked=new WeakSet();
  for(const name of ['setItem','removeItem','clear']){
    const original=Storage.prototype[name];
    Storage.prototype[name]=function(...args){
      if(this===localStorage&&(name==='clear'||keys.includes(args[0])))writes.push([name,args[0]]);
      return original.apply(this,args);
    };
  }
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(...args){
    if(this.tagName==='AUDIO'&&this.src.includes('films/field/')&&!tracked.has(this)){
      tracked.add(this);audio.add(new WeakRef(this));
    }
    return play.apply(this,args);
  };
  window.__revisit={
    writes,
    playing:()=>[...audio].map(r=>r.deref()).filter(x=>x&&!x.paused&&!x.muted&&!x.ended).map(x=>x.src.split('/').pop()),
    bytes:()=>keys.map(k=>localStorage.getItem(k))
  };
}
async function run(engine,server){
  const phone=engine==='webkit',viewport=phone?{width:390,height:844}:{width:1380,height:960};
  const browser=await pw[engine].launch({headless:true,...(phone?{}:{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']})});
  const result={engine,version:browser.version(),viewport,checks:[],shots:[]};
  report.profiles.push(result);
  let p;
  try{
    const ctx=await browser.newContext({serviceWorkers:'block',viewport,hasTouch:phone,isMobile:phone});
    await ctx.route('**/*',route=>{
      if(route.request().url().startsWith(server.url))return route.continue();
      report.errors.push(engine+' outside loopback');return route.abort();
    });
    await ctx.addInitScript(observe,keys);
    p=await ctx.newPage();p.setDefaultTimeout(6000);
    p.on('pageerror',e=>report.errors.push([engine,e.message]));
    p.on('response',r=>{if(r.status()>=400)report.errors.push([engine,new URL(r.url()).pathname,r.status()])});
    const loc=s=>p.locator(s).first();
    const act=async s=>phone?loc(s).tap():loc(s).click();
    const btn=name=>'[data-act="'+name+'"]';
    const press=name=>act(btn(name));
    const wait=sel=>loc(sel).waitFor({state:'visible'});
    const shot=async name=>{
      await p.evaluate(()=>document.fonts.ready);
      const file=engine+'-'+name+'.png';
      await p.screenshot({path:path.join(out,file),fullPage:true});
      result.shots.push(file);
    };
    const state=async id=>p.evaluate(id=>{
      const db=FieldRecords.open(localStorage),s=db.page(FieldLessons[id]);
      return {bytes:__revisit.bytes(),writes:__revisit.writes,phase:s.phase,mastered:s.mastered,
        checks:s.checks.length,assisted:s.assisted,round:s.round,recalls:s.recalls,due:s.due,
        stars:FieldStudio.stars(db),score:document.querySelector('.score i').textContent,
        xp:document.querySelector('.score span').textContent,
        pin:s.pinned,application:s.application};
    },id);
    const stable=async(id,s,name,reload=false)=>{
      const now=await state(id);
      assert.deepEqual(now,{...s,writes:reload?[]:s.writes},id+' '+name+' changed a journal or rewards');
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,name+' overflow');
      result.checks.push({id,name,phase:now.phase,stars:now.stars,checks:now.checks,assisted:now.assisted,
        fields:hash(now.bytes[3]).slice(0,16)});
      return now;
    };
    const input=(key,v)=>loc('input[name="'+key+'"]').fill(String(v));
    const choice=async (key,pattern)=>{
      const matching=p.locator('.fl-option').filter({has:p.locator('[name="'+key+'"]'),hasText:pattern});
      assert.equal(await matching.count(),1,String(pattern));
      if(phone)await matching.tap();else await matching.click();
    };
    const opt=(key,i)=>loc('[data-knob="'+key+'"]').selectOption({value:String(i)});
    const advance=async key=>{
      const slider=loc('[data-knob="'+key+'"]');
      await slider.focus();await slider.press('End');
      assert.equal(await slider.inputValue(),key==='time'?'4':'10');
    };
    const knobs=()=>p.locator('[data-knob]').evaluateAll(xs=>Object.fromEntries(xs.map(x=>[x.dataset.knob,+x.value])));
    const draft=()=>p.locator('[data-form=check]').evaluate(form=>Object.fromEntries(new FormData(form)));
    const playing=()=>p.evaluate(()=>__revisit.playing());
    await p.goto(server.url+'learn.html#field');await wait('.fl-library');
    const original=await p.evaluate(()=>__revisit.bytes().slice(0,3));
    assert.equal(await p.evaluate(()=>__revisit.bytes()[3]),null);
    async function earn(id){
      const pond=id==='M19';
      await act('[data-study='+id+']');await wait('[data-form=predict]');
      assert.equal(await loc(btn('explore')).isVisible(),false);
      await choice('idea',pond?/^Lower$/i:/^2, 5 and 7$/);
      await choice('reason',pond?/continues without light/:/previous reading was dim/);
      await act('[data-form=predict] .primary');await wait(btn('pin'));
      await advance(pond?'time':'step');await press('pin');
      if(pond){
        await opt('start',1);await opt('start',0);await opt('loss',1);
      }else await opt('rule',1);
      await press('guide');await wait('[data-form=check]');
      // Work independently from the answer keys. Pond losses are 4 x 1.
      // In the light tape, runs start at indices 2, 5 and 7.
      if(pond){
        await input('q0',4);await input('q1',2);await choice('q2',/Less oxygen was lost/);
      }else{
        await input('q0',3);await choice('q1',/outside the dim group/);
      }
      await act('[data-form=check] [type=submit]');await press('next');await wait('.fl-prior');
      // Four half-unit losses leave 5. The other file opens dim, so one
      // of its three runs has no observed bright-to-dim transition.
      await input('q0',pond?4:3);await input('q1',pond?5:2);
      await choice('q2',pond?/different total rate of respiration/:/transition may predate/);
      await act('[data-form=check] [type=submit]');await wait(btn('practice'));
      const s=await state(id);
      assert.equal(s.phase,'done');assert.ok(s.mastered&&s.pin&&s.due>0);
      assert.equal(s.checks,2);assert.equal(s.stars,pond?1:2);
      assert.equal(s.score,'★ '+s.stars);assert.equal(s.xp,'47 XP');
      assert.deepEqual(s.bytes.slice(0,3),original);
      assert.notDeepEqual(s.pin,s.application);
      return s;
    }
    async function film(id,s,name){
      await press('film');await wait('.fl-play');
      assert.equal(await loc('.fl-controls input').inputValue(),'0');
      await act('.fl-play');
      await p.waitForFunction(()=>+document.querySelector('.fl-controls input').value>.2);
      assert.deepEqual(await playing(),[id+'.m4a']);
      await act('.fl-next');
      assert.deepEqual(await playing(),[]);
      assert.equal(await loc('.fl-controls input').inputValue(),'4');
      await act('.fl-play');
      await p.waitForFunction(()=>+document.querySelector('.fl-controls input').value>4.15);
      await press('film');
      assert.deepEqual(await playing(),[]);
      assert.equal(await loc('.fl-play').isVisible(),false);
      await stable(id,s,name+'-film');
    }
    async function explore(id,s,label,full=true){
      const pond=id==='M19',done=s.phase==='done',values=pond?{time:0,start:0,loss:0}:{step:0,threshold:0,rule:0};
      const returnTo=done?btn('practice'):'[data-form=check]';
      const savedDraft=done?null:await draft();
      const stage=await loc('.fl-stage').getAttribute('aria-label');
      await press('explore');await wait(btn('return'));await wait(btn('pin'));
      assert.deepEqual(await knobs(),values,'Fresh controls');
      assert.equal(await loc('.fl-pin').count(),0,'No previous pinned observation in a fresh visit');
      for(const name of ['guide','hint','next','practice'])assert.equal(await loc(btn(name)).isVisible(),false,'Graded action present in exploration');
      assert.equal(await loc('[data-form=check]').isVisible(),false);
      assert.equal(await loc('.fl-prior').isVisible(),false);
      await stable(id,s,label+'-fresh');
      await press('pin');await wait('.fl-pin');
      const pinned=await loc('.fl-pin').textContent();
      if(pond){
        await advance('time');await opt('start',1);await opt('loss',2);
        assert.match(await loc('.fl-left').innerText(),/3 mg\/L/);
        assert.deepEqual(await knobs(),{time:4,start:1,loss:2});
      }else{
        await advance('step');await opt('rule',1);
        for(const j of [2,5,7])await act('[data-sample="'+j+'"]');
        assert.match(await loc('.fl-counter').innerText(),/Count = 3.*All starts matched/);
        await opt('threshold',1);
        assert.match(await loc('.fl-counter').innerText(),/Count = 0/);
        assert.deepEqual(await knobs(),{step:10,threshold:1,rule:1});
      }
      assert.equal(await loc('.fl-pin').textContent(),pinned);
      await stable(id,s,label+'-pin-change');
      if(full){
        const previous=await knobs();
        await shot(id+'-'+label+'-workshop');
        await film(id,s,label);
        assert.deepEqual(await knobs(),previous,'Replay lost the active controls');
        assert.equal(await loc('.fl-pin').textContent(),pinned);
        await press('clear');assert.equal(await loc('.fl-pin').count(),0);
        await press('reset');assert.deepEqual(await knobs(),values);
        if(!pond)assert.equal(await p.locator('[data-sample][aria-pressed=true]').count(),0);
        await press('pin');
        await opt(pond?'start':'threshold',1);
        await stable(id,s,label+'-reset-and-repin');
      }
      await press('return');await wait(returnTo);
      assert.equal(await loc('.fl-stage').getAttribute('aria-label'),stage,'Saved observation did not return');
      assert.equal(await loc('.fl-pin').count(),0);
      if(!done){
        assert.deepEqual(await draft(),savedDraft,'Unsent challenge inputs lost on return');
        assert.equal(await loc('.fl-prior').isVisible(),true);
      }
      await stable(id,s,label+'-return');
      await shot(id+'-'+label+'-returned');
    }
    const reload=async(id,s,tag)=>{
      await p.reload();
      await wait(s.phase==='done'?btn('practice'):'[data-form=check]');
      assert.equal(await loc(btn('return')).isVisible(),false);
      assert.equal(await loc('.fl-pin').count(),0);
      assert.equal(await loc('.fl-error').textContent(),'');
      await wait(btn('explore'));
      return stable(id,s,tag,true);
    };
    for(const id of ['M19','M06']){
      const pond=id==='M19';
      let s=await earn(id);
      await film(id,s,'earned');
      await explore(id,s,'discovery');
      s=await reload(id,s,'earned-reload');
      await press('practice');await wait('[data-form=check]');
      s=await state(id);
      assert.equal(s.phase,'advanced');assert.ok(s.mastered&&!s.assisted);
      if(pond){
        await input('q0','5.25');await choice('q1',/requires an assumption/);
      }else{
        await input('q0',1);await input('q1',2);
        await choice('q2',/Pass the last dim flag/);
      }
      await explore(id,s,'challenge');
      if(pond){
        // A checked miss deliberately changes the journal. From here the
        // supported status, response and review date must all survive a visit.
        await choice('q2',/many oxygen sources/);
        await act('[data-form=check] [type=submit]');await wait('.fl-clue');
        s=await state(id);assert.ok(s.assisted&&s.mastered);assert.equal(s.checks,3);
        await explore(id,s,'supported',false);
        await press('explore');await wait(btn('return'));await press('pin');await opt('loss',3);
        await stable(id,s,'supported-before-reload');
        s=await reload(id,s,'supported-reload');
        assert.equal(await loc('[name=q0]').inputValue(),'5.25');
        await wait('.fl-clue');
      }else{
        // A run at the boundary of two blocks counts once in the full
        // record, twice after a reset. This actual check should earn review.
        await act('[data-form=check] [type=submit]');await wait(btn('practice'));
        s=await state(id);assert.equal(s.recalls,1);assert.equal(s.stars,2);assert.equal(s.checks,3);
        await press('explore');await wait(btn('return'));await opt('threshold',2);await press('pin');
        await stable(id,s,'review-before-reload');
        s=await reload(id,s,'review-reload');
      }
      assert.deepEqual(s.bytes.slice(0,3),original);
      assert.equal(s.score,pond?'★ 1':'★ 2');
      assert.equal(s.xp,'47 XP');
      await act('.fl .crumbs [href="#field"]');await wait('.fl-library');
      assert.deepEqual(await playing(),[]);
      console.log(engine,id,'passed',s.phase,s.stars,'discoveries');
    }
    // Advance only the test page's calendar beyond the next M06 review.
    // M19 remains a suspended challenge even if its prior review date passed.
    const review=await state('M06');
    await p.clock.setFixedTime(new Date(review.due+60000));
    await p.reload();await wait('.fl-library');
    assert.match(await loc('[data-study=M06]').innerText(),/Review due/i);
    assert.match(await loc('[data-study=M19]').innerText(),/Resume challenge/i);
    const due=await stable('M06',review,'due-library',true);
    await act('.mast [href="#notebook"]');await act('.cu-tabs [href="#review"]');await wait('a.course[href="#field/M06"]');
    assert.match(await loc('a.course[href="#field/M06"]').innerText(),/Review due/i);
    await act('a.course[href="#field/M06"]');await wait(btn('explore'));
    await explore('M06',due,'review-due',false);
    await act('.fl .crumbs [href="#field"]');await wait('.fl-library');
    assert.match(await loc('[data-study=M06]').innerText(),/Review due/i);
    await p.reload();await wait('.fl-library');
    await stable('M06',due,'still-due',true);
    assert.match(await loc('[data-study=M06]').innerText(),/Review due/i);
    const final=await state('M19');
    assert.equal(final.stars,2);assert.equal(final.score,'★ 2');assert.equal(final.xp,'47 XP');
    assert.equal(final.phase,'advanced');assert.ok(final.assisted);
    assert.deepEqual(final.bytes.slice(0,3),original);
    console.log(engine,result.checks.length,'journal checks');
  }catch(e){
    report.errors.push([engine,e.message.slice(0,420)]);
    console.error(engine,e.message.slice(0,440),e.stack?.split('\n').filter(x=>x.includes('field-revisit')).slice(0,2));
    if(p)await p.screenshot({path:path.join(out,engine+'-failed.png'),fullPage:true}).catch(()=>{});
  }finally{
    await browser.close();
  }
}
async function main(){
  console.log(out,report.revision);
  const server=await preview();
  try{
    for(const engine of process.env.STEM_ENGINE?[process.env.STEM_ENGINE]:['chromium','webkit'])await run(engine,server);
    assert.deepEqual(report.errors,[]);
    console.log('PASS discovery, suspended challenge, supported attempt, review, reload');
  }finally{
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2),{flag:'wx'});await server.close();
  }
}
main().catch(e=>{console.error(String(e).slice(0,560));process.exitCode=1});
