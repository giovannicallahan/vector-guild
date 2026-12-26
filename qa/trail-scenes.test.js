/* No browser dependency. Rebuild every earned clue subset from the real trail
   definitions, then exhaust the controls and inspect replay cleanup. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
class Node{
  constructor(tag){
    this.tagName=tag;
    this.dataset={};this.attributes={};this.children=[];this.events={};
    this.textContent='';this.innerHTML='';this.isConnected=true;
  }
  append(...nodes){this.children.push(...nodes)}
  addEventListener(name,fn){this.events[name]=fn}
  setAttribute(name,val){this.attributes[name]=String(val)}
  getAttribute(name){return this.attributes[name]}
  all(){return [this,...this.children.flatMap(child=>child.all())]}
  byClass(c){return this.all().find(e=>e.className==='mcts-'+c)}
  named(name){return this.all().find(e=>e.attributes['aria-label']===name)}
  click(){this.events.click()}
  set(n){this.value=String(n);this.events.input()}
}
const document={createElement:tag=>new Node(tag),hidden:false};
let reduced=false,seq=0,draws=0,clips=0;
const frames=new Map();
const window={
  MCVoyages:{},
  matchMedia:()=>({matches:reduced}),
  requestAnimationFrame(fn){frames.set(++seq,fn);return seq},
  cancelAnimationFrame(id){frames.delete(id)}
};
for(const k of ['VGSave','localStorage','sessionStorage']){
  Object.defineProperty(window,k,{get(){throw Error('unexpected access to '+k)}});
}
const advance=t=>{
  assert.equal(frames.size,1);
  const [[key,fn]]=frames;frames.delete(key);fn(t);
};
for(const file of ['trails.js','trail-scenes.js']){
  const script=fs.readFileSync(path.join(__dirname,'../game/',file),'utf8');
  vm.runInNewContext(script,{window,document},{filename:file});
}
const {MCStarTrails:trails,MCTrailScenes:api}=window;
const {floor}=Math;
// Each winning setting follows from the numbers shown to players. Free-running
// time controls have no effect on whether the chosen parameter is correct.
const answer={
  eclipse:({radius})=>radius**2===400,
  forest:({sun})=>sun===45,
  coast:({speed})=>speed*(24/8-1)===24,
  rover:({turn,steps})=>turn===1&&steps===3,
  art:({folds,gap})=>folds===4&&gap===4,
  studio:({cycles,level})=>cycles===2*2&&level===4,
  crater:({distance})=>60+40*distance/100===84,
  bridges:({width,count})=>width*count===20&&width**2+9===25,
  lunar:({signal})=>signal===100-50-13,
  festival:({trays,booths})=>trays===24/6&&booths===Math.ceil(24/8),
  shipyard:({turn,length})=>turn*12===90*24&&length===6,
  water:({echo})=>echo*1.5===2*30,
  codes:({top,low})=>top+1+6===15&&4+9+low===15,
  deep:({stretch})=>500*(100+stretch)===62500,
  printing:({microns})=>microns*20===5000,
  track:({run})=>run+123===120+125,
  relay:({index})=>index===13,
  weather:({hub,radius})=>radius===(31-3)/2&&hub===3+radius,
  starwatch:({period})=>period*4===12,
  echo:({noise})=>13-noise===8,
  pixels:({start,width})=>start===40&&width===120-40,
  spectrum:({one,two})=>one===2&&two===3,
  transit:({leave})=>leave+18+4+6===72,
  drawing:({pan,fps})=>pan===40&&fps===1000/20,
  fair:({pay})=>pay*6===2*36,
  forecast:({days,guess})=>days===3&&guess===(25+34+19)/3,
  compass:({angle,range})=>angle===45&&range===5,
  quanta:({angle,flip})=>angle===0&&flip===1,
  pedals:({rpm})=>rpm*6===9*60,
  crane:({units,volume})=>3+2*(units-1)===9&&volume/6===6,
  daylight:({cloud,scans})=>(8-cloud)*4-scans*12*5/60===8,
  marquee:({angle,green})=>2*angle===20&&255+green+50===470,
  beacon:({gap})=>340*4*gap/10===1020*2,
  excursion:({board,wait})=>29-7+board===40&&5*3+wait===22,
  marina:({lift,boats})=>2+lift===8&&boats===floor((38+2)/10),
  flyway:({rest})=>4+rest+5===12,
  coral:({side,accuracy})=>side===60/10&&accuracy*side*side===2700,
  icefield:({year})=>20+6*year===140-4*year,
  station:({bias,count})=>bias===12-10&&count===[13,17,16,20,14,15,19,21].filter(n=>n-bias>14).length,
  harvest:({baskets,left})=>baskets===Math.min(24/3,40/4)&&left===40-4*baskets,
  quilt:({across,seam})=>across**2*2===32&&(10-2*seam)*across===32,
  gallery:({margin,height})=>margin===(14-8)/2&&height*4*10**3/1000===20,
  puppy:({tag,steps})=>tag===4&&steps===7-4+5,
  neon:({moves})=>moves===4,
  pattern:({rounds,rate})=>2**rounds===16&&2*rate===16,
  freight:({removed,top})=>removed===2&&[8,9,15,20,25][top]===9
};
const ids=Object.keys(answer),leads=new Set(),titles=new Set(),uids=new Set();
assert.equal(ids.length,46);
assert.equal(api.create(null),null);
assert.equal(api.lead({},0),null);
assert.equal(api.create('eclipse'),null);
for(const id of [...trails.all.map(t=>t.id).filter(k=>!ids.includes(k)),'unknown']){
  assert.equal(api.create({id},{steps:[{}, {}, {}]}),null);
  assert.equal(api.lead(id,1),null);
}
function inspect(root){
  const svg=root.byClass('art').innerHTML;
  assert.match(svg,/^<svg viewBox="0 0 320 136".*<\/svg>$/);
  assert.doesNotMatch(svg,/SCOPE|NaN|Infinity|undefined|(?:width|height|r|rx|ry)="-|<script/);
  assert.doesNotMatch(root.byClass('read').textContent,/NaN|Infinity|undefined/);
  for(const [,id] of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(svg.includes(' id="'+id+'"'));
  draws++;
}
for(const id of ids){
  const t=trails.get(id);assert.ok(t,id);
  for(let i=0;i<3;i++){
    const action=api.lead(t,i);
    assert.ok(action.length>5&&action.length<30,action);
    assert.equal(api.lead(id,i),action);
    leads.add(action);
  }
  assert.equal(api.lead(t,3),null);
  const earned=new Set();
  let root,state;
  for(let mask=0;mask<8;mask++){
    state=trails.state(t,{realm(realm){
      const present=t.steps.filter((s,i)=>s.realm===realm&&(mask&(1<<i)));
      return {solved:present.map(s=>s.key)};
    }});
    const before=JSON.stringify(state);
    root=api.create(t,state);
    assert.equal(root.tagName,'section');
    assert.equal(root.dataset.trailScene,id);
    assert.equal(root.dataset.open,String(mask===7));
    assert.equal(root.getAttribute('aria-labelledby'),root.byClass('title').id);
    assert.ok(!uids.has(root.byClass('title').id));uids.add(root.byClass('title').id);
    earned.add(root.byClass('read').textContent);
    inspect(root);
    assert.equal(JSON.stringify(state),before);
    if(mask<7)assert.ok(!root.all().some(e=>['button','input'].includes(e.tagName)));
    assert.equal(frames.size,0);
  }
  assert.equal(earned.size,8,id+' clues');
  titles.add(root.byClass('title').textContent);
  const before=JSON.stringify(state);
  const inputs=root.all().filter(e=>e.tagName==='input'),art=root.byClass('art'),read=root.byClass('read');
  const initial=art.innerHTML;
  const initialResult=read.textContent;
  assert.equal(read.getAttribute('aria-live'),'polite');
  assert.equal(root.dataset.solved,'false',id+' already solved');
  assert.ok(inputs.length>0&&inputs.length<3);
  for(const b of root.all().filter(e=>e.tagName==='button')){
    assert.ok(b.getAttribute('aria-label'));assert.equal(b.type,'button');
  }
  for(const input of inputs){
    const label=root.all().find(e=>e.htmlFor===input.id);
    assert.equal(input.type,'range');
    assert.ok(label?.textContent);
    assert.ok(input.getAttribute('aria-valuetext'));
    const down=root.named('Decrease '+label.textContent),up=root.named('Increase '+label.textContent);
    input.set(input.min);down.click();assert.equal(input.value,input.min);
    assert.equal(down.getAttribute('aria-disabled'),'true');
    up.click();assert.equal(+input.value,+input.min+ +input.step);
    input.set(input.max);up.click();assert.equal(input.value,input.max);
    assert.equal(up.getAttribute('aria-disabled'),'true');
    down.click();assert.equal(+input.value,+input.max- +input.step);
  }
  let wins=0;
  function visit(k,p){
    if(k<inputs.length){
      const input=inputs[k];
      for(let n=+input.min;n<=+input.max;n+=+input.step){
        input.set(n);
        visit(k+1,{...p,[input.dataset.dial]:n});
      }
      return;
    }
    inspect(root);
    const expected=answer[id](p);
    assert.equal(root.dataset.solved,String(expected),id+' '+JSON.stringify(p));
    assert.equal(read.textContent.startsWith('✓'),expected);
    if(expected){
      assert.notEqual(art.innerHTML,initial);
      wins++;
    }
  }
  visit(0,{});
  assert.ok(wins>0,id+' has no solution');
  const reset=root.named('Reset experiment');
  reset.click();
  assert.equal(art.innerHTML,initial);
  assert.equal(read.textContent,initialResult);
  assert.equal(JSON.stringify(state),before);
  const play=root.named('Play from the start');
  if(play){
    clips++;
    play.click();advance(0);advance(1700);
    assert.equal(read.getAttribute('aria-live'),'off');
    play.click();assert.equal(frames.size,0);
    play.click();advance(0);advance(7000);
    assert.equal(read.getAttribute('aria-live'),'polite');
    assert.equal(frames.size,0);
    play.click();advance(0);inputs[0].set(inputs[0].min);assert.equal(frames.size,0);
    play.click();root.isConnected=false;advance(0);assert.equal(frames.size,0);
    root.isConnected=true;play.click();document.hidden=true;advance(1);assert.equal(frames.size,0);
    document.hidden=false;play.click();reduced=true;advance(5);assert.equal(frames.size,0);
    assert.equal(api.create(id,state).named('Play from the start'),undefined);
    reduced=false;
    reset.click();assert.equal(art.innerHTML,initial);
  }
}
assert.ok(clips>=3);assert.equal(titles.size,ids.length);assert.equal(leads.size,3*ids.length);
console.log('Trail scenes passed',ids.length,'experiments,',leads.size,'leads,',draws,'views,',clips,'optional replays');
