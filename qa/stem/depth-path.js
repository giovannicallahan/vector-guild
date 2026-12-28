/* Controlled actions in an isolated browser profile. No player state writes
   outside ordinary UI actions. Check the answers by their displayed wording. */
module.exports=async function pathToFrequency(stage){
  const q=s=>document.querySelector(s);
  const wait=async selector=>{
    for(let i=0;i<300;i++){
      const element=q(selector);
      if(element&&!element.disabled)return element;
      await new Promise(r=>setTimeout(r,20));
    }
    throw Error('Missing '+selector);
  };
  const click=async selector=>(await wait(selector)).click();
  const btn=(type,value)=>click('[data-s='+type+']'+(value===undefined?'':'[data-value="'+value+'"]'));
  const answer=(key,pattern)=>{
    const hits=[...document.querySelectorAll('[data-s=answer][data-key='+key+']')].filter(el=>pattern.test(el.innerText));
    if(hits.length!==1)throw Error(key+' '+pattern);
    hits[0].click();
  };
  if(stage==='foundations'){
    const route=[
      ['cases',/one request/i,/own request id/i,/one time point/i,/at one time/i],
      ['variables',/telescope id/i,/id digits/i,/mass in grams/i,/same increment/i],
      ['scales',/order the grades/i,/express rank/i,/difference is 10/i,/celsius increments/i],
      ['population',/all 400/i,/full registered/i,/30 inspected/i,/selected permits/i],
      ['bias',/randomly select/i,/no chance/i,/respondents only/i,/excluded customers/i],
      ['design',/an association/i,/experience could/i,/causal comparison/i,/random assignment helps/i],
      ['ethics',/combine or withhold/i,/rare combination/i,/coarse region/i,/minimum detail/i],
      ['capital01',/whole registry/i,/revised frame/i,/randomly sample all/i,/never visit/i]
    ];
    for(const [i,[id,...choices]] of route.entries()){
      if(i)await click('a.primary[href="#city/'+id+'"]');
      for(let k=0;k<2;k++){
        await btn('predict','unsure');
        await btn('set',1);
        if(id==='scales'||id==='capital01'){
          const values=id==='scales'?(k?[0,2]:[0,1,2]):(k?[2,1,0]:[1,3,0,4,2]);
          const select=id==='scales'?!k:!!k;
          for(const [j,v] of values.entries())
            await click('[data-s=craft][data-index="'+(select?j:v)+'"]'+(select?'[data-value="'+v+'"]':''));
        }
        answer('claim',choices[k*2]);answer('evidence',choices[k*2+1]);
        await btn('check');await wait('.result');
        if(!k)await btn('next');
      }
      if(q('.score i').textContent!=='★ '+(i+1))throw Error('Missing award '+id);
    }
    return;
  }
  if(stage==='film'){
    const video=await wait('video');
    video.pause();
    await new Promise(resolve=>{video.addEventListener('seeked',resolve,{once:true});video.currentTime=1.7});
    if(q('.tally')||q('table'))throw Error('Answers displayed before prediction');
    return;
  }
  if(stage==='exercise'){
    await btn('predict','agree');
    for(const [i,count] of [5,3,2].entries()){
      for(let j=0;j<count;j++)await click('[data-s=count][data-index="'+i+'"][aria-label^=Increase]');
    }
    await btn('build');await wait('table');
    const shares=[...document.querySelectorAll('tbody td:last-child')].map(el=>el.innerText);
    if(shares.join()!=='50%,30%,20%')throw Error('Unexpected proportions');
    return;
  }
  if(stage==='mistake'){
    await btn('pin');await click('[data-s=recover][data-index="2"]');await wait('.callout[role=status]');
    return;
  }
  if(stage==='repair'){
    await click('[data-s=recover][data-index="5"]');
    answer('claim',/A leads after/i);answer('evidence',/Restoring A adds/i);
    await btn('check');await wait('.result');
    if(q('.score i').textContent!=='★ 8')throw Error('A corrected attempt earned credit');
    return;
  }
  throw Error(stage);
};
