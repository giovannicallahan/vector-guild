/* No browser or application scripts are executed. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {areas,plan,main}=require('./field-check.cjs');
const quiet=()=>{},args=(...input)=>plan(input,{}).jobs.map(j=>j.args.join(' '));
function capture(){
 const calls=[];
 return {calls,spawn:(bin,argv,opt)=>{calls.push({bin,argv,opt});return {status:0}}};
}
test('previews never invoke a child or require a Playwright install',()=>{
 for(const inputs of [[],['--list'],['layout'],['--list','entry'],['--dry-run','media','--engine','both']]){
   const log=[],stub=capture();
   main(inputs,{PLAYWRIGHT_PATH:'not-installed'},stub.spawn,s=>log.push(s));
   assert.equal(stub.calls.length,0);
   assert.ok(log.some(x=>x.includes('Separate checks before acceptance')));
   assert.ok(log.some(x=>x.includes('field-upgrade')));
 }
});
test('areas and file paths form a stable union, each test once per engine',()=>{
 const p=plan(['--area','pond','--file','./game/stem/field/studio.css','game/genesis/experiments/pond.js','access'],{});
 assert.deepEqual(p.selected,['pond','layout','access']);
 assert.equal(p.jobs.filter(x=>!x.browser).length,1);
 assert.deepEqual(p.jobs.filter(x=>x.args.includes('qa/stem/field-labels.cjs')).map(x=>x.browser),['chromium','webkit']);
 assert.equal(p.jobs.filter(x=>x.vars.FIELD_SMOKE==='1').length,2);
 assert.equal(p.jobs.filter(x=>x.args.includes('qa/stem/field-access.cjs')).length,2);
 assert.equal(p.jobs.filter(x=>x.args.includes('qa/stem/field-landscape.cjs')).length,2);
});
test('entry, media and journal have separate paths and coverage',()=>{
 assert.deepEqual(args('entry'),args('game/stem/entry.js','game/index.html','game/stem/routes.js'));
 assert.deepEqual(args('journal'),args('game/stem/field/records.js'));
 assert.ok(args('journal').some(s=>s.endsWith('field-revisit.cjs')));
 assert.ok(args('game/films/field/pond.jpg','game/films/field/orchard.jpg').some(s=>s.endsWith('field-voice.cjs --cache')));
 for(const input of ['game/films/field/M19.m4a','game/films/field/pond.mp4','game/stem/field/player.js']){
   assert.ok(args(input).some(s=>s.endsWith('field-voice.cjs --cache --browser')),input);
   assert.ok(args(input).some(s=>s.endsWith('field-occlusion.cjs')),input);
 }
});
test('a poster and worker change selects one cache check and one offline journey per browser',()=>{
 const jobs=args('poster','game/sw.js','game/films/field/pond.jpg');
 assert.equal(jobs.filter(x=>x.endsWith('field-voice.cjs --cache')).length,1);
 assert.equal(jobs.filter(x=>x.endsWith('field-upgrade.cjs')).length,2);
 assert.equal(jobs.filter(x=>x.endsWith('field-occlusion.cjs')).length,2);
 assert.deepEqual(args('qa/stem/field-review.html'),args('comparison'));
});
test('every job is an existing local test, never a writer or package command',()=>{
 const all=plan(Object.keys(areas),{}).jobs;
 for(const {args} of all){
   const script=args.find(s=>!s.startsWith('--'));
   assert.match(script,/^qa\/stem\/field-[a-z-]+\.(test\.js|cjs)$/);
   assert.ok(fs.existsSync(path.resolve(__dirname,'../..',script)),script);
   assert.ok(args.every(x=>[script,'--test','--browser','--cache'].includes(x)));
 }
});
test('bad inputs never run a partial selection',()=>{
 const stub=capture();
 for(const input of [['--run'],['--run','--list','entry'],['journal','--dry-run','--run'],['--area'],['--file'],
   ['pond','--engine'],['--engine','safari','media'],['--run','journal','typo'],['entry','--publish'],
   ['--run','game/stem/field/missing.js'],['game/films/field/M98.m4a'],['__proto__'],['--run','layout']]){
   assert.throws(()=>main(input,{},stub.spawn,quiet),Error,JSON.stringify(input));
 }
 assert.equal(stub.calls.length,0);
});
test('Node runs are explicit and never reuse a previous pass',()=>{
 const stub=capture();
 for(let i=0;i<2;i++)main(['--run','pond'],{},stub.spawn,quiet);
 assert.deepEqual(stub.calls.map(c=>c.argv),Array(2).fill(['--test','qa/stem/field-pond.test.js']));
});
test('separate, bounded processes respect browser overrides and clear inherited filters',()=>{
 const env={PLAYWRIGHT_PATH:'chrome-pw',WEBKIT_PLAYWRIGHT_PATH:'webkit-pw',STEM_CASE:'bogus',FIELD_ENTRY_COUNT:'1000',FIELD_ENTRY_LANE:'clean'};
 const stub=capture();
 main(['--run','--engine','both','entry'],env,stub.spawn,quiet);
 assert.equal(stub.calls.length,3);
 const browser=stub.calls.slice(1).map(c=>c.opt.env);
 assert.deepEqual(browser.map(e=>e.STEM_ENGINE),['chromium','webkit']);
 assert.deepEqual(browser.map(e=>e.PLAYWRIGHT_PATH),['chrome-pw','webkit-pw']);
 for(const {bin,opt} of stub.calls){
   assert.equal(bin,process.execPath);assert.equal(opt.shell,undefined);
   assert.ok(opt.timeout>0&&opt.timeout<=180000);
   assert.equal(opt.env.STEM_CASE,undefined);assert.equal(opt.env.FIELD_ENTRY_LANE,undefined);
 }
 assert.ok(browser.every(e=>e.FIELD_ENTRY_COUNT==='7'));
 assert.equal(env.FIELD_ENTRY_COUNT,'1000');
 const single=capture();
 main(['--run','access'],{STEM_ENGINE:'webkit',PLAYWRIGHT_PATH:'shared'},single.spawn,quiet);
 assert.equal(single.calls.length,1);assert.equal(single.calls[0].opt.env.PLAYWRIGHT_PATH,'shared');
});
test('child failures and spawn errors stop subsequent checks',()=>{
 for(const failure of [{status:2},{status:null,signal:'SIGTERM'},{error:Error('timeout')}]){
   let count=0;
   assert.throws(()=>main(['--run','journal','--engine','both'],{},()=>{count++;return failure},quiet));
   assert.equal(count,1);
 }
});
