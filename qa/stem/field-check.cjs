/* Preview a union of named areas and repo-relative paths. No browser or
   Playwright import here. Only --run executes tests, one process at a time.
   node qa/stem/field-check.cjs pond game/stem/field/studio.css
   node qa/stem/field-check.cjs --run journal
   node qa/stem/field-check.cjs --run --engine both entry poster */
'use strict';
const path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const areas={
 pond:['pond.test.js','labels','journey'],
 layout:['labels','landscape','access'],
 access:['access'],
 entry:['locations.test.js','entry'],
 poster:['voice --cache','occlusion'],
 offline:['voice --cache','upgrade'],
 comparison:['review-test'],
 media:['voice --cache','voice --cache --browser','occlusion'],
 journal:['journal.test.js','revisit','access'],
 mechanisms:['mechanisms.test.js','mechanics','instruments --browser'],
 laboratory:['laboratory.test.js','laboratory-visuals'],
 evidence:['evidence.test.js','evidence-visuals --browser'],
 systems:['systems.test.js'],
 sound:['playback']
};
const files=[
 [/^game\/(stem\/field|genesis\/experiments)\/pond\.js$/,['pond']],
 [/^game\/stem\/field\/studio\.css$/,['layout']],
 [/^game\/stem\/field\/studio\.js$/,['layout','journal','pond']],
 [/^game\/stem\/field\/visuals\.js$/,['layout','pond']],
 [/^game\/stem\/(notebook|legacy-backup|field\/records)\.js$/,['journal']],
 [/^game\/(index\.html|stem\/(entry|routes|syllabus|field\/locations)\.js)$/,['entry']],
 [/^game\/(learn\.html|stem\/cosmos\.js)$/,['entry','layout','journal']],
 [/^game\/stem\/(cosmos|cosmos-depth|rosenbridge)\.css$/,['entry','layout']],
 [/^game\/films\/field\/(pond|orchard)\.jpg$/,['poster']],
 [/^game\/(films\/field\/(M(0[1-9]|1\d|2[01])\.m4a|(pond|orchard)\.mp4)|stem\/field\/voice\.js)$/,['media']],
 [/^game\/sw\.js$/,['offline']],
 [/^qa\/stem\/field-review(?:-test)?\.(?:cjs|html)$/,['comparison']],
 [/^game\/stem\/field\/player\.js$/,['media','pond','layout']],
 [/^game\/stem\/(observatory-sound\.js|field\/(credits\.js|(card|lock|open|switch|slide|motor)\.m4a))$/,['sound']],
 [/^game\/genesis\/experiments\/field-(instruments|mechanics)\.js$/,['mechanisms']],
 [/^game\/genesis\/experiments\/field-evidence\.js$/,['evidence']],
 [/^game\/genesis\/experiments\/field-laboratory\.js$/,['laboratory']],
 [/^game\/genesis\/experiments\/field-systems\.js$/,['systems']],
 [/^qa\/stem\/field-voice-manifest\.json$/,['media']]
];
const acceptance=[
 'Full Node suite and offline manifest validation.',
 'Both engines: full field-entry, field-bridge, field-atlas, field-journey (all 21), field-access, atlas-tour and field-upgrade (offline poster decode and retained saves).',
 'Renderer lifecycle and performance (field-stress), gallery playback, audio and visual review.',
 'Android package and device checks, plus native Safari verification where available.'
];
function resolveArea(input){
 if(Object.hasOwn(areas,input))return [input];
 const file=input.replace(/^\.\//,'');
 const m=/^game\/stem\/field\/(mechanisms|laboratory|evidence|systems)\.js$/.exec(file);
 if(m)return [m[1]];
 const match=files.find(([re])=>re.test(file));
 if(match)return match[1];
 throw Error('Unknown field area or file '+input+'. Use --list or choose coverage explicitly.');
}
function plan(argv,env=process.env){
 let run=false,dry=false,engine;
 const selected=new Set();
 for(let i=0;i<argv.length;i++){
   const arg=argv[i];
   if(arg==='--list'||arg==='--dry-run')dry=true;
   else if(arg==='--run')run=true;
   else if(arg==='--engine'){
     if(engine!==undefined||!argv[i+1])throw Error('Supply one --engine chromium|webkit|both');
     engine=argv[++i];
   }else{
     if(arg==='--area'||arg==='--file'){
       if(!argv[i+1]||argv[i+1].startsWith('--'))throw Error('Missing value for '+arg);
       i++;
     }
     for(const a of resolveArea(argv[i]))selected.add(a);
   }
 }
 if(run&&dry)throw Error('Choose --run or a preview, not both');
 if(run&&!selected.size)throw Error('Select at least one field area or file');
 engine=engine??env.STEM_ENGINE;
 if(engine!==undefined&&!['chromium','webkit','both'].includes(engine))throw Error('Unknown engine '+engine);
 const engines=engine==='both'||!engine?['chromium','webkit']:[engine];
 const specs=[...new Set([...selected].flatMap(a=>areas[a]))];
 const jobs=[];
 for(const spec of specs){
   const [name,...flags]=spec.split(' '),test=name.endsWith('.test.js');
   const browser=!test&&(name!=='voice'||flags.includes('--browser'));
   const args=[...(test?['--test']:[]),'qa/stem/field-'+name+(test?'':'.cjs'),...flags];
   for(const target of browser?engines:[null]){
     const vars=target?{STEM_ENGINE:target}:{};
     if(name==='entry')vars.FIELD_ENTRY_COUNT='7'; // One pass over each route per lane.
     if(name==='journey')vars.FIELD_SMOKE='1'; // Initial two connected studies.
     jobs.push({args,vars,browser:target});
   }
 }
 jobs.sort((a,b)=>Number(!!a.browser)-Number(!!b.browser));
 return {run,engine,selected:[...selected],jobs};
}
function main(argv,env=process.env,spawn=spawnSync,log=console.log){
 const {run,engine,selected,jobs}=plan(argv,env);
 if(!selected.length){
   log('node qa/stem/field-check.cjs [--list|--dry-run|--run] [--engine chromium|webkit|both] AREA or FILE ...');
   for(const [area,specs] of Object.entries(areas))log(area+' → '+specs.join(', '));
 }
 log('Focused '+(run?'run':'preview')+' '+selected.join(', '));
 for(const job of jobs){
   const prefix=Object.entries(job.vars).map(([k,v])=>k+'='+v);
   log([...prefix,'node',...job.args].join(' '));
 }
 log('Separate checks before acceptance (outside this command)');
 for(const note of acceptance)log('• '+note);
 if(!engine&&jobs.some(j=>j.browser))log('Browser jobs are previews until --run with --engine or STEM_ENGINE. Set PLAYWRIGHT_PATH and optionally WEBKIT_PLAYWRIGHT_PATH.');
 if(selected.includes('offline'))log('Offline upgrade uses the previous local Statistics checkout. Set STEM_SWARM_PATH if it is outside the original review folder.');
 if(selected.includes('comparison'))log('Gallery tests require a built local review folder. Override with STEM_GALLERY.');
 if(!run)return;
 if(!engine&&jobs.every(j=>j.browser))throw Error('This area needs --engine chromium|webkit|both or STEM_ENGINE');
 for(const {args,vars,browser} of jobs){
   if(browser&&!engine)continue;
   const child={...env};
   // Inherited diagnostic filters can silently skip entire cases.
   for(const k of ['STEM_CASE','FIELD_BASE','FIELD_COUNT','FIELD_SMOKE','FIELD_ENTRY_LANE','FIELD_ENTRY_MODE',
     'FIELD_ENTRY_COUNT','STEM_ENGINE','STEM_GEOMETRY_ONLY','STEM_FIELD_INTEGRATION','STEM_EARLY_PAUSE'])delete child[k];
   Object.assign(child,vars);
   if(browser==='webkit'&&env.WEBKIT_PLAYWRIGHT_PATH)child.PLAYWRIGHT_PATH=env.WEBKIT_PLAYWRIGHT_PATH;
   const result=spawn(process.execPath,args,{cwd:root,env:child,stdio:'inherit',timeout:browser?180000:60000});
   if(result.error)throw result.error;
   if(result.status!==0)throw Error(args.join(' ')+' failed ('+(result.signal||result.status)+')');
 }
}
module.exports={areas,resolveArea,plan,main};
if(require.main===module)try{main(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=1}
