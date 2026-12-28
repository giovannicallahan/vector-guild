/* A lesson is a film, a deterministic investigation, an explanation and
   an independent application. Only the notebook can award the discovery. */
(function(w){
 'use strict';
 const steps={watch:'Predict',lab:'Experiment',explain:'Explain',transfer:'Apply',discover:'Discover'};
 const scripts=new Map();
 function load(url){
   if(!scripts.has(url))scripts.set(url,new Promise((resolve,reject)=>{
     const el=document.createElement('script');el.src=url;
     el.onload=()=>resolve();el.onerror=()=>{scripts.delete(url);reject(Error('Missing local lesson file'))};
     document.head.append(el);
   }));
   return scripts.get(url);
 }
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const tbl=(heads,rows,caption)=>'<table><caption>'+esc(caption)+'</caption><thead><tr>'+heads.map(t=>'<th scope="col">'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(row=>'<tr>'+row.map((c,i)=>i?'<td>'+esc(c)+'</td>':'<th scope="row">'+esc(c)+'</th>').join('')+'</tr>').join('')+'</tbody></table>';
 const h={esc,table:tbl};
 async function model(def){if(!w[def.modelName])await load(def.modelPath);if(!w[def.modelName])throw Error('No local model');return w[def.modelName]}
 const cmd=(action,label,cls='',props='')=>`<button type="button" class="${cls}" data-action="${action}" ${props}>${esc(label)}</button>`;
 function choices(field,s){
   return '<fieldset class="'+(field.key==='more'?'row-choices':'choices')+'"><legend>'+esc(field.title||'Choose one')+'</legend>'+
     field.options.map(([v,label])=>cmd('choose',label,'option','aria-pressed="'+(s.choices[field.key]===v)+'" data-field="'+field.key+'" data-value="'+esc(v)+'"')).join('')+'</fieldset>';
 }
 function stills(reel,index){
   return `<figure class="story"><img alt="${esc(reel.descriptions[index])}" src="${esc(reel.stills[index])}"><figcaption>${esc(reel.cues[index][1])}</figcaption>
     <div class="split">${cmd('prev','Previous','',index?'':'disabled')}<span>${index+1} / ${reel.stills.length}</span>${cmd('next','Next','',index+1<reel.stills.length?'':'disabled')}</div>
     <details><summary>Transcript</summary>${reel.cues.map(([time,t])=>'<p>'+time+' s · '+esc(t)+'</p>').join('')}</details></figure>`;
 }
 function mount(root,d,book,notify){
   let dead=false,view='diagram',still=0,media='film',revision=0,s,stop=null,review=false,m=null,notice='';
   const subject=w.STEMRoutes.subjects.find(x=>x.id===d.subject)?.name;
   const intro='<div class="crumbs"><a href="#subject/'+d.subject+'">‹ '+esc(subject)+'</a> / '+esc(d.planet)+' <span>Rank '+d.rank+'</span></div>';
   function clear(){revision++;stop?.();stop=null}
   function draw(focus){
     if(dead)return;
     clear();
     const r=revision;
     const watching=review||s.step==='watch';
     const p=watching?null:d.plan(s,m,h), order=Object.keys(steps),index=order.indexOf(s.step);
     const tabs='<ol class="steps">'+order.map((k,i)=>'<li '+(s.step===k?'aria-current="step"':'')+' class="'+(i<index?'done':'')+'"><i>'+(i<index?'✓':i+1)+'</i>'+steps[k]+'</li>').join('')+'</ol>';
     const name=' <span class="saveflag">'+(book.issue()?'Check storage':s.experiment.prediction?'Saved here':'Unscored')+'</span>';
     let art,form;
     if(watching){
       const reel=d.reel;
       art=`<div class="bench-top"><h2>Mira’s film <small>${reel.seconds} s</small></h2>
          <div class="switch">${['film','stills'].map(x=>cmd(x,x==='film'?'Film':'Stills','','aria-pressed="'+(media===x)+'"')).join('')}</div></div>
         ${media==='film'?'<div class="mco player"></div>':stills(reel,still)}`;
       form=review?'<h2>Watch it again</h2><p>Your prediction and measurements are safe.</p>'+cmd('return','Return to experiment','primary'):
         `<h2>${esc(d.question)}</h2><p>${esc(d.predict)}</p>
          <div class="predict">${d.predictions.map(([v,l])=>cmd('predict',l,'option','data-value="'+esc(v)+'"')).join('')}</div>
          <p class="footnote">Predictions are saved, never graded.</p>`;
     }else{
       const views=[['diagram','Diagram'],...(d.view?[['3d','3D']]:[]),['text','Table']];
       art=`<div class="bench-top"><h2>${esc(p.figureTitle)}</h2><div class="switch">${views.map(([v,l])=>cmd('view',l,'','data-value="'+v+'" aria-pressed="'+(v===view)+'"')).join('')}</div></div>
         ${notice?'<p class="callout" role="status">'+esc(notice)+'</p>':''}
         ${view==='3d'?'<div class="model3"><canvas aria-label="Sample model. Use the left and right arrow keys or the buttons to turn." tabindex="0"></canvas><div class="turn"><button data-turn="-1">Turn left</button><button data-turn="0">Center</button><button data-turn="1">Turn right</button></div></div>':view==='diagram'?p.figure:''}
         ${p.table}
         <details class="assume"><summary>How this model works</summary><p>${esc(p.detail)}</p></details>`;
       const textual=view==='text'&&d.id==='chemistry.solutions.dilution';
       const feedback=textual&&s.feedback?.code==='lost'?'The drain was closed. Compare the Dye column before and after adding water. When did the amount first fall?':
         s.feedback?.code==='hint'?(textual?'Compare the total dye and the amount per equal volume using the table.':p.hint):s.feedback?.feedback;
       const response=feedback?'<p role="status" class="callout '+(s.feedback.ok?'right':'')+'">'+esc(feedback)+'</p>':'';
       const check=!!p.choices?.length, ready=check&&p.choices.every(x=>s.choices[x.key]);
       const footer='<div class="bottom-actions">'+cmd('rewatch','Watch again')+cmd('reset','Reset lab')+'</div>';
       form='<h2>'+esc(p.heading)+'</h2><p>'+esc(p.prompt)+'</p>';
       if(s.awaitingFresh){
         form='<h2>Now try on your own</h2>'+response+'<p>You used help or a retry. Apply your idea to another pair without help to earn the star.</p>'+
           (m.transfer(s.transfer+1)?cmd('fresh','Try a fresh example','primary'):'<p>All the current examples have been practiced. You can review them in your notebook.</p><a href="#notebook">Review notebook</a>');
       }else{
         if(s.step==='transfer'&&s.feedback?.caseId==='explain')form+=response;
         if(p.coach&&s.feedback?.code!=='lost')form+='<p class="callout trace-label">'+esc(textual?'The drain stayed closed. Check the Dye column for both volumes.':p.coach)+'</p>';
         if(p.action)form+=cmd(...p.action.slice(0,2),'primary',p.action[2]?'data-value="'+esc(p.action[2])+'"':'');
         if(p.controls)form+=p.controls.map(([type,label,value,pressed])=>cmd(type,label,'option','data-value="'+esc(value)+'"'+(typeof pressed==='boolean'?' aria-pressed="'+pressed+'"':''))).join('');
         if(check){
           form+=p.choices.map(x=>choices(x,s)).join('');
           if(s.feedback?.caseId!=='explain'||s.step==='explain')form+=response;
           form+=cmd('check','Check answer','primary',ready?'':'disabled');
           if(!s.assistance.includes(w.MiraNotebook.caseOf(s)))form+=cmd('hint','Give me a hint','hint');
         }
         if(s.step==='discover'){
           const next=w.MiraLessons.find(x=>x.planet===d.planet&&x.subject===d.subject&&x.rank===d.rank+1);
           form='<div class="award" aria-hidden="true">★</div>'+form+response+'<p class="earned">Discovery saved · 1 star</p>'+
             (next?'<a class="primary" href="#lesson/'+next.id+'">Next · '+esc(next.title)+'</a>':'')+'<a class="option" href="#notebook">View notebook</a>';
         }
       }
       form+=footer;
     }
     root.innerHTML=`<article class="lesson">${intro}<div class="lesson-title"><h1 tabindex="-1">${esc(d.title)}</h1>${tabs}</div>
       <div class="workspace"><section class="bench">${art}</section>
       <section class="guide"><div class="mentor"><img src="mira.jpg" alt=""><span>Mira</span>${name}</div>${form}</section></div></article>`;
     if(watching&&media==='film')stop=w.MCObservatory.mountFilm(d.reel,root.querySelector('.player'),false);
     if(!watching&&view==='3d'){
       const fallback=()=>{if(!dead&&revision===r){view='diagram';notice='Graphics paused. Your observations are safe. Choose 3D to retry.';draw('view')}};
       load(d.view).then(async()=>{
         if(dead||revision!==r)return;
         const dispose=await w.MiraVessels(root.querySelector('.model3'),p.samples,p.maxVolume,fallback);
         if(dead||revision!==r)dispose();else stop=dispose;
       }).catch(fallback);
     }
     if(focus){
       const el=root.querySelector(focus==='heading'?'h1':focus==='feedback'?'.guide [role=status]':focus==='view'?'[data-action=view][aria-pressed=true]':focus);
       if(el){if(el.tagName==='P')el.tabIndex=-1;el.focus({preventScroll:true});const b=el.getBoundingClientRect();
         if(b.top<0||b.bottom>innerHeight)el.scrollIntoView({block:'nearest',behavior:'instant'});}
     }
     notify();
   }
   async function handle(e){
     const b=e.target.closest('button[data-action]');if(!b||dead)return;
     const {action:type,value,key,field}=b.dataset;
     if(type==='film'||type==='stills'){if(media===type)return;media=type;draw('[data-action="'+type+'"]');return}
     if(type==='next'||type==='prev'){
       still+=type==='next'?1:-1;
       const target=still===0?'next':still===d.reel.stills.length-1?'prev':type;
       draw('[data-action="'+target+'"]');return;
     }
     if(type==='view'){if(view===value)return;view=value;notice='';draw('view');return}
     if(type==='rewatch'||type==='return'){review=type==='rewatch';draw('heading');return}
     if(!m){
       b.disabled=true;
       try{m=await model(d)}catch{b.disabled=false;notify('Unable to load the local experiment. Try reopening this lesson.');return}
       if(dead||!b.isConnected)return;
       b.disabled=false;
     }
     const a={type};if(value!==undefined)a.value=value;if(field||key)a.key=field||key;
     const prior=s.step,next=book.apply(d.id,m,a);
     if(!next){notify();return}
     s=next;
     if(type==='choose'){
       for(const opt of b.closest('fieldset').querySelectorAll('button'))opt.setAttribute('aria-pressed',String(opt===b));
       const check=root.querySelector('[data-action=check]');
       check.disabled=!Array.from(root.querySelectorAll('.guide fieldset')).every(x=>x.querySelector('[aria-pressed=true]'));
       root.querySelector('.guide [role=status]')?.remove();
       notify();return;
     }
     if(type==='reset'){view='diagram';notice=''}
     const local=type==='hint'||(type==='check'&&prior===s.step&&!s.awaitingFresh);
     draw(local?'feedback':type==='set'?'[data-action=set][aria-pressed=true]':'heading');
   }
   async function start(){
     if(!book.ids().includes(d.id))s={step:'watch',experiment:{prediction:null}};
     else{m=await model(d);s=book.page(d.id,m)}
     if(dead)return;
     root.addEventListener('click',handle);draw();
   }
   start().catch(err=>{if(!dead){root.textContent='The lesson could not open. Return to Universes and try again.';console.error(err)}});
   return ()=>{dead=true;clear();root.removeEventListener('click',handle)};
 }
 w.MiraLab={esc,mount,model,steps};
})(window);
