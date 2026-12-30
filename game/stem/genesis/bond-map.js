/* Four-carbon display cards. The model is a connectivity drawing of a
   neutral closed-shell molecule, not a reaction or spatial conformation. */
(function(w){
 'use strict';
 const accepts=id=>id==='U03-P02-C01-T03';
 const names=['Alcohol','Ether','Ketone'];
 // Sockets 0..3 attach OH, 4..6 insert an O, 7..10 attach a double-bond O.
 function sketch(code){
   if(!Number.isInteger(code)||code<0||code>10)return null;
   const bridge=code>=4&&code<=6,double=code>=7;
   const k=code-(double?7:bridge?4:0);
   const carbons=[3,2,2,3];
   // A bridge replaces an existing single bond. Both carbons keep their H.
   carbons[k]-=double?2:bridge?0:1;
   const h=carbons.reduce((a,b)=>a+b)+(double||bridge?0:1);
   const family=bridge?'Ether':!double?'Alcohol':carbons[k]?'Aldehyde':'Ketone';
   const local=bridge?'O joins carbons '+(k+1)+' and '+(k+2)+' by single bonds.':
     double?'O has a double bond to carbon '+(k+1)+'. That carbon has '+(carbons[k]?'a hydrogen.':'two carbon neighbors.'):
       'O links carbon '+(k+1)+' to a hydrogen by single bonds.';
   return {family,k,bridge,double,carbons,local,h};
 }
 function verify(id,r){
   if(!accepts(id)||!r||typeof r!=='object'||Array.isArray(r)||
     Object.keys(r).length!==2||!Object.hasOwn(r,'cards')||!Object.hasOwn(r,'help')||
     !Number.isInteger(r.help)||r.help<0||r.help>3||!Array.isArray(r.cards)||r.cards.length!==3)return null;
   const models=Array.from(r.cards,sketch);
   if(models.includes(null))return null;
   const missed=models.findIndex((p,i)=>p.family!==names[i]);
   const first=models[missed];
   const why=[
     'The alcohol needs a hydrogen directly on its oxygen. Check which atom is holding that hydrogen.',
     'In an ether, oxygen sits between two carbons. A single bond to hydrogen cannot replace that bridge.',
     'A ketone needs a double bond from oxygen to a carbon that touches two other carbons.'
   ];
   const cause=missed===-1?'All three labels fit. The alcohol and ether share a formula, yet their oxygen atoms have different neighbors.':
     names[missed]+' rack holds '+first.family.toLowerCase()+' bonding. '+first.local+' '+why[missed];
   return {ok:missed===-1,missed,summary:cause+(r.help?' Mira’s help level '+r.help+'.':'')};
 }
 function task(id,n=0,advanced=false){
   if(!accepts(id)||!Number.isSafeInteger(n)||n<0)return null;
   const a=2+n%2,e=3+n%5,k=4+n%3,count=a+e+k,single=a+2*e;
   const q=(ask,number,unit,why,clue,diagnosis)=>({ask,number,unit,numericTolerance:0,why,clue,diagnosis});
   const intro='A new exhibit has '+count+' models, each with one oxygen. Only alcohols, ethers and ketones are present. ';
   if(!advanced)return {scene:intro+'The scan shows '+a+' O–H links and '+k+' C=O double bonds.',
     questions:[
       q('How many models have an oxygen bridge between two carbons?',e,'models',
         'The O–H links account for '+a+' alcohols and the C=O bonds for '+k+' ketones. That leaves '+e+' ethers.',
         'Set aside each group the scanner can already name.',
         {[count-a]:'That includes the models with C=O. The bridge has two single bonds.',[count-k]:'An O–H link cannot also bridge two carbons here.'}),
       q('How many single bonds between carbon and oxygen occur across the whole exhibit? Exclude all double bonds.',single,'bonds',
         'Each alcohol contributes one C–O bond, each ether two and each ketone zero. '+a+' + 2 × '+e+' = '+single+'.',
         'One bridge touches two carbons. An oxygen carrying hydrogen touches just one.',
         {[a+e]:'That counts oxygen atoms on those models. Each ether oxygen connects to two separate carbons.',[2*e]:'The alcohol models also have a single C–O bond.'})
     ]};
   return {scene:intro+'A different scanner counted '+single+' single C–O bonds, excluding C=O. Exactly '+e+' oxygen atoms each touch two different carbons.',
     questions:[
       q('How many O–H links should be visible?',a,'links',
         'The bridges use '+(2*e)+' single bonds. The remaining '+a+' each belong to a different alcohol.',
         'Count both single bonds of each bridge before looking for alcohols.',
         {[single-e]:'Each bridge uses two of the counted single bonds.'}),
       q('How many C=O double bonds would confirm that inventory?',k,'double bonds',
         'Of '+count+' models, '+a+' are alcohols and '+e+' ethers. Each of the remaining '+k+' has one C=O.',
         'Every model uses one oxygen. Exclude both kinds held by single bonds.',
         {[count-e]:'This still includes the O–H group on every alcohol.'})
     ]};
 }
 const hints=['',
   'Mira · Trace the two bonds at oxygen. Does oxygen touch a hydrogen, a second carbon or the same carbon twice?',
   'Mira · An alcohol contains C–O–H. An ether has C–O–C. For the ketone, inspect the carbon at the other end of C=O.',
   'Mira · In CH₃–C(=O)–CH₃ the central carbon touches two carbons, so this is a ketone. Move the double bond to the end and a hydrogen replaces one neighbor, making an aldehyde.'];
 const formula=p=>p.h===10?'C₄H₁₀O':'C₄H₈O';
 const labels=['C','CH','CH₂','CH₃'];
 function art(p){
   const x=i=>56+124*i;
   const node=(cx,cy,label,o=false)=>`<g transform="translate(${cx} ${cy})"><rect x="-42" y="-31" width="84" height="62" rx="21" fill="${o?'#582a3e':'#143957'}" stroke="${o?'#ffab97':'#8fd0fa'}" stroke-width="2.5"/><text y="9" fill="${o?'#ffe1cb':'#f2fbff'}">${label}</text></g>`;
   let links='',atoms='';
   p.carbons.forEach((h,i)=>{
     if(i<3&&!(p.bridge&&p.k===i))links+=`M${x(i)} 166h124`;
     atoms+=node(x(i),166,labels[h])+`<text x="${x(i)}" y="229" fill="#c5d5eb" font-size="22">${i+1}</text>`;
   });
   const cx=x(p.k)+(p.bridge?62:0);
   links+=p.bridge?`M${cx-62} 166L${cx} 58L${cx+62} 166`:p.double?`M${cx-7} 166V58 M${cx+7} 166V58`:`M${cx} 166V58`;
   return `<svg focusable="false" role="img" aria-label="${labels[p.carbons[0]]}, ${labels[p.carbons[1]]}, ${labels[p.carbons[2]]}, ${labels[p.carbons[3]]}. ${p.local}" viewBox="0 0 484 253" text-anchor="middle" font-size="28" font-weight="700">
     <path d="${links}" stroke="#b2f2e5" stroke-width="5" fill="none"/>${atoms}${node(cx,58,p.bridge||p.double?'O':'OH',true)}</svg>`;
 }
 function mount(host,id,{saved=[],onRun}={}){
   if(!accepts(id))return ()=>{};
   const history=saved.filter(r=>verify(id,r));
   let draft=history.at(-1)||{cards:[4,8,7],help:0},active=0,level=0,submitted=history.length>0,back=0;
   const button=(k,t)=>`<button type="button" data-bond="${k}">${t}</button>`;
   const sockets=(text,start,len,fn)=>`<div class="bm-options"><strong>${text}</strong><div>${Array.from({length:len},(_,i)=>button('s'+(i+start),fn(i+1))).join('')}</div></div>`;
   host.innerHTML=`<div class="bm-lab">
     <div class="bm-grid">
       <section class="fl-panel bm-scene">
         <h2>Repair the model rack</h2>
         <p>The museum’s drawings lost their oxygen labels. Rebuild one example for each rack. Only the connections matter here.</p>
         <div class="bm-tabs" role="group" aria-label="Choose a rack">${names.map((v,i)=>button('r'+i,v)).join('')}</div>
         <div class="bm-art"></div>
         <div class="bm-read" aria-live="polite"></div>
       </section>
       <section class="fl-panel bm-tools">
         <h3>Place oxygen</h3><p>Use a numbered carbon or replace a link. Hydrogen counts adjust to fill each carbon’s four bonds.</p>
         ${sockets('Attach –OH to carbon',0,4,i=>i)}
         ${sockets('Bridge two carbons with O',4,3,i=>i+'–'+(i+1))}
         ${sockets('Double bond O to carbon',7,4,i=>i)}
         <div class="bm-actions">${button('run','Check all racks')}${button('hint','Ask Mira')}</div>
         <p class="bm-hint" role="status"></p>
       </section>
     </div>
     <div class="bm-report" role="status"></div>
     <div class="bm-actions bm-log">${button('replay','Replay')}${button('older','Earlier trial')}<span></span></div>
   </div>`;
   const root=host.firstElementChild,$=s=>root.querySelector(s),b=k=>$('[data-bond="'+k+'"]');
   function draw(){
     const record=back?history[history.length-back]:draft,model=sketch(record.cards[active]),v=verify(id,record);
     const index=back?history.length-back:submitted?history.length-1:history.length;
     const older=history[index-1],was=older?sketch(older.cards[active]):null;
     const checked=!!back||submitted;
     $('.bm-art').innerHTML=art(model);
     $('.bm-read').textContent=names[active]+' rack · '+formula(model)+'. '+model.local;
     for(let i=0;i<3;i++){
       b('r'+i).setAttribute('aria-pressed',String(i===active));
       b('r'+i).textContent=names[i]+(checked?(sketch(record.cards[i]).family===names[i]?' ✓':' ×'):'');
     }
     for(let i=0;i<=10;i++){
       const el=b('s'+i),group=i<4?'Attach OH to carbon ':i<7?'Bridge carbons ':'Double bond O to carbon ';
       el.setAttribute('aria-label',group+el.textContent);
       el.setAttribute('aria-pressed',String(i===record.cards[active]));el.disabled=!!back;
     }
     b('run').disabled=b('hint').disabled=!!back;
     b('hint').textContent=['Ask Mira','Another hint','Worked example','Hide help'][level];
     $('.bm-hint').textContent=back?'':hints[level];
     const log=$('.bm-log');
     log.hidden=!history.length;
     b('replay').textContent=back?'Back to my rack':'Replay';
     b('older').hidden=!(back&&history.length>1);
     $('.bm-log span').textContent=back?'Trial '+(index+1)+' of '+history.length:'';
     const message=$('.bm-report');
     message.dataset.state=checked?v.ok?'ok':'retry':'draft';
     const diff=was?' Earlier '+names[active].toLowerCase()+' rack · '+was.family+' '+formula(was)+'.':'';
     message.textContent=(checked?(back?'Replay · ':'')+v.summary:'Ready to check. Choose a rack to inspect its drawing.')+diff;
   }
   function click(e){
     const el=e.target.closest('[data-bond]');
     if(!el||el.disabled)return;
     const k=el.dataset.bond;
     if(k==='replay'&&history.length)back=back?0:1;
     else if(k==='older'&&back)back=back%history.length+1;
     else if(/^r[0-2]$/.test(k))active=Number(k.slice(1));
     else if(back)return;
     else if(k==='run'){
       history.push(draft);submitted=true;
       const v=verify(id,draft);
       if(!v.ok)active=v.missed;
       draw();onRun(draft);
       $('.bm-report').scrollIntoView({block:'nearest'});return;
     }else if(k==='hint'){
       level=(level+1)%4;draft={...draft,help:Math.max(draft.help,level)};
     }else if(/^s\d+$/.test(k)){
       const cards=draft.cards.slice();cards[active]=Number(k.slice(1));
       if(!sketch(cards[active]))return;
       draft={...draft,cards};submitted=false;
     }
     draw();
   }
   draw();root.addEventListener('click',click);
   return ()=>{root.removeEventListener('click',click);root.remove()};
 }
 const api=Object.freeze({accepts,sketch,verify,task,mount});
 w.BondMapMission=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
