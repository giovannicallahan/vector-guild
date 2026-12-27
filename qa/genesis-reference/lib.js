/* Shared check counter and helpers for the independent Genesis reference suite.
   Plain node, no dependencies, no import from game/genesis/core. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const GAME=path.resolve(__dirname,'../../game');

function counter(label,{quiet=false}={}){
  const c={label,passed:0,failed:0,skipped:0,failures:[],notes:[],skips:[],defects:[]};
  c.ok=(value,name)=>{
    if(value)c.passed++;
    else{c.failed++;c.failures.push(name);if(!quiet)console.log('  FAIL '+label+': '+name)}
    return !!value;
  };
  c.close=(got,want,tol,name)=>c.ok(Number.isFinite(got)&&Math.abs(got-want)<=tol,`${name} (got ${got}, want ${want} ± ${tol})`);
  c.equal=(got,want,name)=>c.ok(Object.is(got,want)||JSON.stringify(got)===JSON.stringify(want),`${name} (got ${JSON.stringify(got)}, want ${JSON.stringify(want)})`);
  c.skip=(name,count=1)=>{c.skipped+=count;c.skips.push(name);if(!quiet)console.log('  SKIP '+label+': '+name)};
  /* A defect in code outside this suite. Reproducing it is not a failure of the suite, and a fix
     must not break the suite either, so both outcomes are only reported. */
  c.known=(id,reproduced,text)=>{c.defects.push({id,reproduced:!!reproduced,text});if(!quiet)console.log('  '+(reproduced?'DEFECT':'FIXED? ')+' '+label+' '+id+': '+text)};
  c.note=text=>{c.notes.push(text);if(!quiet)console.log('  note '+label+': '+text)};
  return c;
}
/* mulberry32. Deliberately a different generator from the game's own streams. */
function rng(seed){
  let a=seed>>>0;
  const next=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  return {next,range:(lo,hi)=>lo+(hi-lo)*next(),int:(lo,hi)=>lo+Math.floor((hi-lo+1)*next())};
}
/* Load browser scripts from game/ into one sandbox. Read only. */
function sandbox(files,extra={}){
  const w={console,Math,...extra};w.window=w;w.globalThis=w;
  const ctx=vm.createContext(w);
  for(const f of files){const file=path.join(GAME,f);vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file})}
  return w;
}
const source=f=>fs.readFileSync(path.join(GAME,f),'utf8');
const round=(x,d=6)=>{const r=Math.round(x*10**d)/10**d;return Object.is(r,-0)?0:r};
module.exports={GAME,counter,rng,sandbox,source,round};
