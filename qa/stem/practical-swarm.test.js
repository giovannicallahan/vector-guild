/* Standalone Statistics fieldwork. No Internet access, accounts or player profiles.
   node qa/stem/practical-swarm.test.js
   PRACTICAL_FULL=1 exercises 100,001 consecutive transitions per mission.
   Optional --browser uses PLAYWRIGHT_PATH, STEM_ENGINE and an in-memory page. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../game/stem/statistics');
const {P,C,L}=require('./statistics-load.cjs'),api=globalThis.StatConstruction;
const missions=Object.keys(StatPractical);
const ns=text=>(text.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
const sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>sum(a)/a.length;
const ordered=a=>a.slice().sort((l,r)=>l-r);
const close=(x,y)=>Math.abs(x-y)<1e-8;
const choose=(a,fn)=>a.flatMap((x,i)=>fn(x)?[i]:[]);
function order(a,prompt){
  assert.equal(new Set(a).size,a.length,'Ranking contains a tie');
  const positions=ordered(a).map(x=>a.indexOf(x));
  return prompt.includes('largest to smallest')?positions.reverse():positions;
}
// Solve from visible prompt and controls only. No authored key, generator,
// shared experiment functions or practical hints enter the derivations.
function expected(id,{prompt:p,items:r,options}){
  const [a,b,c,d,e,f,g,h]=ns(p),rows=r.map(ns);
  const assign=fn=>r.map((name,i)=>{
    const label=fn(name,rows[i]);
    assert.ok(options.includes(label),name+' has no class '+label);
    return options.indexOf(label);
  });
  switch(id){
    case 'scales':return assign(x=>{
      if(/ ID |label|number|Call sign/.test(x))return 'Nominal';
      if(/position|grade|severity|rank/.test(x))return 'Ordinal';
      if(/Calendar|°/.test(x))return 'Interval';
      assert.match(x,/km|g of material|minutes|litres/);return 'Ratio';
    });
    case 'capital01':return assign((_,[k])=>k<a||k>b?'Outside target':k===c?'Undercoverage':k===d?'Nonresponse':'Respondent');
    case 'cumulative':return [f-e,g-f,h-g];
    case 'capital02':{
      const x=ordered([a,b,c,d,e,f]);
      return [x.find((v,i)=>x.indexOf(v)<i),(x[2]+x[3])/2,mean(x)];
    }
    case 'quartiles':{
      const x=ordered([a,b,c,d,e,f]);
      function q(p){
        const rank=p*(x.length-1),j=Math.floor(rank);
        return x[j]*(j+1-rank)+x[j+1]*(rank-j);
      }
      return [q(.25),q(.75),q(.75)-q(.25)];
    }
    case 'capital03':{
      const x=[a,b,c,d],ss=sum(x.map(v=>(v-mean(x))**2));
      return [ss,ss/x.length,ss/(x.length-1)];
    }
    case 'pairs':{
      const before=Object.fromEntries([...p.matchAll(/(\w+) (\d+)/g)].map(m=>[m[1],+m[2]]));
      return order(r.map((x,i)=>rows[i][0]-before[x.split(' ')[0]]),p);
    }
    case 'capital04':return [b-a,d-c,mean([b,d])-mean([a,c])];
    case 'quality':return assign((x,[k,v])=>k===a?v===b?'Exact duplicate':'Conflicting duplicate':x.includes('—')?'New incomplete trial':'New complete trial');
    case 'capital15':{
      const costs=[(d-c)-(b-a),(h-g)-(f-e)];
      return [...costs,mean(costs)];
    }
    case 'counting':{
      let unlabeled=0,qualified=0,shifts=0;
      for(let i=0;i<a;i++)for(let j=0;j<a;j++){
        if(i<j)unlabeled++;
        if(i!==j&&i<b)qualified++;
        shifts++;
      }
      return [unlabeled,qualified,shifts];
    }
    case 'capital05':return [100*(1-b/(a+b)),100*(1-c/(a+c)),100*(1-d/(b+d))];
    case 'binomial':{
      // Accumulate the count distribution one trial at a time.
      let x=[1];
      for(let i=0;i<a;i++)x=Array.from({length:x.length+1},(_,k)=>(x[k]||0)*(1-b)+(x[k-1]||0)*b);
      return [x[0],x[1],sum(x.slice(2))].map(v=>100*v);
    }
    case 'capital06':return assign(x=>x.startsWith('Waiting')?'None of these':x.startsWith('Number')?'Binomial':x.startsWith('Photon')?'Poisson':'Normal');
    case 'coverage':return choose(rows,([lo,hi])=>!(a>hi||a<lo));
    case 'capital07':return [a-b,a-c*d-b,a+c*d-b];
    case 'multiplicity':return choose(rows,([raw])=>raw*a<=b+1e-12);
    case 'capital08':return assign((_,[lo])=>lo<=0?'Does not establish positive saving':lo<b?'Positive only':'At least the useful minimum');
    case 'paired':{
      const df=a-b-1,se=Math.sqrt(d*d/(df+1));
      return [df,se,c/se];
    }
    case 'capital09':return [b-a,d-c,(b+d-a-c)/2,(d-b)-(c-a)];
    case 'validation':return assign((x,v)=>x.startsWith('09:00')?'The outcome itself':v.at(-1)>d?'Too late for this forecast':'Available input');
    case 'capital10':return order(rows.map(x=>mean(x.map(Math.abs))),p);
    case 'pca':{
      const [x,y,u,v]=ns(p.replaceAll('PC1','PC'));
      assert.ok(close(u*u+v*v,1));
      return [x*u+y*v,u*u*x+u*v*y,u*v*x+v*v*y];
    }
    case 'capital11':return [100*a/(a+b+c),100*(1-c/(a+b+c)),100*c/(a+b+c)];
    case 'posterior':return [c-a,d-b,1-d/(c+d)];
    case 'capital12':return choose(rows,([hits])=>(hits+b)/(a+b+c)>=f&&(hits+d)/(a+d+e)>=f);
    case 'mcmc':return choose(rows,([weight,u])=>weight*100>a*Math.round(100*u));
    case 'capital13':return order(rows.map(([id,total,ess,sd])=>Math.sqrt(sd*sd/ess)),p);
    case 'missing':{
      const observed=b+c+d,absent=a-3;
      return [observed/3,(observed+rows[1][0]*absent)/a,(a*e-observed)/absent];
    }
    case 'capital14':{
      const visits=mean([...Array(a).fill(b),...Array(c).fill(d)]),people=mean([b,d]);
      return [people,visits,visits-people];
    }
  }
  throw Error('No independent solution for '+id);
}

function direct(){
  const full=process.env.PRACTICAL_FULL==='1',last=full?100002:513;
  assert.equal(missions.length,30);
  assert.equal(missions.filter(id=>id.startsWith('capital')).length,15);
  assert.deepEqual(Object.keys(StatPracticalRetry).sort(),[...missions].sort());
  let pairs=0,checked=0;
  for(const id of missions){
    assert.equal(api.get(id,{edition:1,i:2}),null);
    for(const i of [0,1,2,3,31,1024]){
      const legacy=StatPractical[id][i?1:0];
      assert.equal(api.get(id,{edition:2,i}),legacy);
      if(i<2)assert.equal(api.get(id,{edition:3,i}),legacy);
    }
    let old=api.get(id,{edition:3,i:1});
    for(let i=2;i<=last;i++){
      const r={i,edition:3},task=api.get(id,r);
      const copied=old.kind==='table'?old.key.map(String):old.key;
      if(old.prompt===task.prompt||JSON.stringify(old.key)===JSON.stringify(task.key)||
          api.score(id,{...r,work:copied})==='correct')throw Error(id+' repeated field task at '+i);
      pairs++;
      if(i<130||i===last){
        const key=expected(id,task);
        assert.equal(task.key.length,key.length,id+' '+i);
        assert.ok(key.every((n,j)=>close(n,task.key[j])),id+' '+i+' '+JSON.stringify({task,key}));
        assert.equal(new Set(task.items).size,task.items.length);
        assert.ok(task.feedback.length>=35&&task.title&&task.prompt&&task.items.length>=3);
        assert.deepEqual(api.get(id,{...r,hint:1,assisted:true,reviewing:true,attempts:4}),task);
        const work=task.kind==='table'?key.map(n=>n.toFixed(6)):key;
        assert.equal(api.score(id,r),'partial');
        assert.equal(api.score(id,{...r,work}),'correct');
        const wrong=work.slice();
        if(task.kind==='table'){
          assert.ok(task.unit&&Number.isFinite(task.tolerance));
          wrong[0]=String(+wrong[0]+task.tolerance+.02);
        }else wrong[0]=wrong[1]===wrong[0]?99:wrong[1];
        assert.notEqual(api.score(id,{...r,work:wrong}),'correct');
        checked++;
      }
      old=task;
    }
  }
  console.log('PASS',pairs,'distinct adjacent practicals,',checked,'independent prompt solutions across',missions.length,'missions.');
}


function routes(){
  const tour=require('./statistics-progress.test.js');
  tour({quiet:true,fail:true});
  const clean=tour({quiet:true}).events;
  for(const id of missions){
    const events=clean.slice(0,clean.findIndex(e=>e.id===id&&e.type==='predict'));
    const load=()=>P.replay(JSON.parse(JSON.stringify({v:1,revision:1,events})));
    let state=load(),previous;
    const run=()=>P.page(state,id).run;
    function send(type,extra={}){
      const e={id,type,...extra,time:10000+events.length},next=P.reduce(state,e);
      assert.ok(next!==state,id+' failed at '+JSON.stringify(e));
      state=next;events.push(e);
    }
    for(let i=0;i<=3;i++){
      if(i)send('next',{edition:3});
      send('predict',{edition:3,wording:2,value:'unsure'});
      assert.equal(run().i,i);
      assert.equal(run().edition,3);
      const fields=L[C[id].lab].fields,j=fields.findIndex(f=>f.options.length>1);
      send('set',{index:j,value:((fields[j].initial||0)+1)%fields[j].options.length});
      const task=api.get(id,run()),q=P.question(id,run());
      const key=i<2?task.key:expected(id,task);
      const cell=(index,value)=>send('craft',{index,value});
      const pick=index=>send('craft',{index});
      if(i>=2)assert.notEqual(api.score(id,{...run(),work:previous}),'correct');
      if(i===2)send('hint');
      for(const [k,v] of key.entries()){
        if(task.kind==='classify')cell(k,v);
        else if(task.kind==='table')cell(k,String(v));
        else pick(v);
        if(i>=2&&k===1)assert.deepEqual(load(),state);
      }
      assert.equal(api.score(id,run()),'correct');
      for(const key of ['claim','evidence'])send('answer',{key,value:0});
      if(q.numeric)send('answer',{key:'number',value:String(q.numeric.answer)});
      if(i===1){
        // A complete but incorrect construction must mark even a correct
        // claim assisted. Then repair the same trial using only UI actions.
        function change(undo){
          if(task.kind==='classify')cell(0,undo?key[0]:(key[0]+1)%task.options.length);
          else if(task.kind==='table')cell(0,String(key[0]+(undo?0:1)));
          else if(task.kind==='multi')pick(task.items.findIndex((_,k)=>!key.includes(k)));
          else{
            const a=key.at(-1),b=key.at(-2);
            [a,b,...(undo?[b,a]:[a,b])].forEach(pick);
          }
        }
        change(false);send('check');
        assert.equal(run().wrong,'construction',id);assert.equal(P.earned(state,id),false);
        change(true);
      }
      previous=run().work;
      send('check');
      if(i<3){assert.equal(run().phase,'passed');assert.equal(P.earned(state,id),false)}
      else if(id==='capital15')assert.equal(run().phase,'portfolio');
      else{
        assert.equal(P.earned(state,id),true);
        send('practice',{edition:3});
        send('predict',{edition:3,wording:2,value:'unsure'});
        assert.equal(run().i,4);
        assert.notEqual(api.score(id,{...run(),work:previous}),'correct');
      }
    }
    assert.deepEqual(load(),state);
  }
  console.log('PASS legacy replay + 30 corrected, hinted, clean, resumed practical routes, 29 review cases and the portfolio gate.');
}


const barCases=[
  [[.04,.08],0,[0,0],[50,100]],
  [[-4,-2],100,[0,50],[100,50]],
  [[-4,2],200/3,[0,200/3],[200/3,100/3]],
  [[0,0],0,[0,0],[0,0]]
];
function bars(){
  globalThis.MiraLab={esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')};
  globalThis.document={addEventListener(){}};
  require(path.join(root,'plots.js'));
  const make=values=>StatPlots.render({kind:'bar',values,unit:'change',labels:['Group A','Group B']});
  const plots=barCases.map(([values,zero,left,width])=>{
    const html=make(values);
    const rows=[...html.matchAll(/left:([\d.]+)%;width:([\d.]+)%/g)];
    assert.equal(rows.length,2);
    assert.ok(Math.abs(+html.match(/--zero:([\d.]+)%/)[1]-zero)<1e-6);
    rows.forEach((m,j)=>{
      assert.ok(Math.abs(+m[1]-left[j])<1e-6&&Math.abs(+m[2]-width[j])<1e-6);
    });
    return html;
  });
  assert.match(plots[0],/scale 0 to 0.08/);
  assert.match(plots[1],/scale -4 to 0/);
  assert.match(plots[3],/scale 0 to 1/);
  assert.doesNotMatch(make([1,Infinity]),/stat-bars/);
  console.log('PASS signed, all-zero and sub-unit bar coordinates.');
  return plots.join('');
}

async function browser(charts){
  const which=process.env.STEM_ENGINE||'chromium',pw=require(process.env.PLAYWRIGHT_PATH||'playwright');
  const game=path.resolve(root,'../..'),read=name=>fs.readFileSync(path.join(game,name),'utf8');
  const sheet=[...read('learn.html').matchAll(/<link rel="stylesheet" href="([^"]+\.css)"/g)]
    .map(m=>read(m[1])).join('\n').replace(/url\((fonts\/[\w.-]+\.woff2)\)/g,(_,name)=>
      'url(data:font/woff2;base64,'+fs.readFileSync(path.join(game,name),'base64')+')');
  const folder=path.resolve(__dirname,'../../../evidence');fs.mkdirSync(folder,{recursive:true});
  const out=fs.mkdtempSync(path.join(folder,'practical-swarm-'+which+'-'));
  console.log('Evidence',out);
  const ctx=await pw[which].launchPersistentContext(path.join(out,'profile'),{
    headless:true,offline:true,serviceWorkers:'block',hasTouch:true,isMobile:true,
    viewport:{width:360,height:850},reducedMotion:'reduce',
    ...(which==='chromium'?{channel:'chrome',chromiumSandbox:true,args:['--mute-audio','--disable-background-networking']}:{}),
  });
  try{
    await ctx.route('**/*',r=>r.abort());
    const p=ctx.pages()[0]||await ctx.newPage();
    const tasks=['capital09','coverage','capital13','capital08'].map(id=>api.render(id,{edition:3,i:2})).join('');
    await p.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+sheet+
      '</style></head><body><main class="wrap" id="content"><article class="statistics"><div class="crumbs">'+
      '<a href="#subject/mathematics">‹ Mathematics</a> / <a href="#statistics">Statistics</a> / <a href="#regions">Data description</a> / Spread</div>'+
      '<div class="workspace"><section class="bench">'+charts+'</section><section class="guide">'+tasks+'</section></div></article></main></body></html>');
    await p.evaluate(()=>document.fonts.ready);
    const reports=[];
    for(const [width,scale] of [[320,1],[320,2],[360,1],[360,2],[390,1],[390,2],[1366,1],[1366,2]]){
      await p.setViewportSize({width,height:900});
      await p.evaluate(s=>{document.documentElement.style.fontSize=17*s+'px'},scale);
      const report=await p.evaluate(cases=>{
        const all=selector=>[...document.querySelectorAll(selector)];
        const box=e=>e.getBoundingClientRect();
        const controls=all('.crumbs a,button,input');
        const small=controls.filter(el=>box(el).height<44||box(el).width<44).map(e=>[e.tagName,e.textContent,box(e).width,box(e).height]);
        const clipped=all('.practical,.guide,.work-cell,label,button,fieldset,.crumbs a,.stat-bars,.stat-bars span,.stat-bars strong')
          .filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(e=>[e.className||e.tagName,e.textContent.slice(0,42)]);
        const bars=all('.stat-bars div'),bad=[];
        for(const field of all('.work-cell input')){
          const s=getComputedStyle(field);
          if(field.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)<4.5*parseFloat(s.fontSize))bad.push(['input',field.clientWidth]);
        }
        bars.forEach((el,i)=>{
          const track=el.querySelector('i'),b=box(el.querySelector('b')),r=box(track);
          const [values,zero,left,width]=cases[Math.floor(i/2)],j=i%2;
          const z=parseFloat(getComputedStyle(track,'::after').left);
          if(!el.getAttribute('aria-label').includes(String(values[j]))||r.width<40||
             !(Math.abs(z-r.width*zero/100)<1.1)||Math.abs(b.left-r.left-r.width*left[j]/100)>1.1||
             Math.abs(b.width-r.width*width[j]/100)>1.1)bad.push([i,r.width,b.left-r.left,b.width,z]);
        });
        return {width:innerWidth,rootSize:getComputedStyle(document.documentElement).fontSize,controls:controls.length,
          overflow:document.documentElement.scrollWidth-innerWidth,marks:bars.length,small,clipped,bad};
      },barCases);
      reports.push(report);
      await p.screenshot({path:path.join(out,width+'-'+scale+'x.png')});
      if(width===320){
        await p.locator('.work-cell').first().evaluate(e=>e.scrollIntoView());
        await p.screenshot({path:path.join(out,width+'-'+scale+'x-table.png')});
        await p.evaluate(()=>scrollTo(0,0));
      }
      assert.equal(report.width,width);
      assert.equal(report.marks,8);
      assert.ok(report.controls>=20&&report.overflow<=1&&!report.small.length&&!report.clipped.length&&!report.bad.length,
        JSON.stringify(report));
    }
    await p.setViewportSize({width:390,height:910});
    await p.evaluate(()=>document.documentElement.style.fontSize='17px');
    await p.locator('.stat-bars div').first().focus();await p.keyboard.press('Tab');
    assert.ok(await p.locator('.stat-bars div').nth(1).evaluate(e=>e===document.activeElement));
    await p.emulateMedia({forcedColors:'active'});
    const forced=await p.evaluate(()=>matchMedia('(forced-colors:active)').matches);
    if(which==='chromium')assert.equal(forced,true);
    if(forced){
      for(const sign of ['loss','gain']){
        const styles=await p.locator('.stat-bars .'+sign+' b').first().evaluate(e=>{
          const s=getComputedStyle(e);return [s.borderTopStyle,parseFloat(s.borderTopWidth)];
        });
        assert.deepEqual(styles,[sign==='loss'?'dashed':'solid',3]);
      }
      await p.screenshot({path:path.join(out,'forced-colors.png')});
    }
    await p.locator('.crumbs a').first().tap();
    assert.equal(await p.evaluate(()=>location.hash),'#subject/mathematics');
    fs.writeFileSync(path.join(out,'geometry.json'),JSON.stringify({which,reports,forced},null,2),{flag:'wx'});
    console.log('PASS',which,reports.length,'layouts,',reports[0].controls,'targets at 44px or larger, forced-colors:',forced);
  }finally{await ctx.close()}
}
if(require.main===module){
  direct();routes();
  const charts=bars();
  if(process.argv.includes('--browser'))browser(charts).catch(e=>{console.error(e);process.exitCode=1});
}
