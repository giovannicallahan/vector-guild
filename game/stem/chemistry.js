/* A unit is a fixed portion of dye, not a count of molecules. */
(function(w){
 'use strict';
 const id='chemistry.solutions.dilution';
 const start={volume:100,dye:12,concentration:12};
 const level=(o,max)=>115*o.volume/max;
 function tank(o,name,max,idx,trace,drain){
   const h=level(o,max), top=158-h, strength=Math.min(1,o.concentration/17);
   const cols=o.dye<=6?3:o.dye<=12?4:6,rows=Math.ceil(o.dye/cols);
   const pts=Array.from({length:o.dye},(_,i)=>{
     const row=Math.floor(i/cols),count=Math.min(cols,o.dye-row*cols);
     const x=59+102*((i%cols)+.5)/count, y=top+3+Math.max(9,h-3)*(row+.5)/rows;
     const r=Math.min(5.9,Math.max(2.9,h/(rows*2.55)));
     return '<circle class="unit" style="--unit:'+i+'" cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fcfaff" stroke="#112e63" stroke-width="1.5"/>';
   }).join('');
   const unit='liq'+idx;
   return `<div class="vessel ${trace?'trace':''}"><strong>${name}</strong>
    <svg viewBox="0 0 220 202" aria-hidden="true">
     <defs>
      <linearGradient id="${unit}" x2="0" y2="100%"><stop stop-color="#91f5ff"/><stop offset="1" stop-color="#42bbeb"/></linearGradient>
      <linearGradient id="rim${idx}"><stop stop-color="#bdf9ff" stop-opacity=".46"/><stop offset=".14" stop-color="#d5feff" stop-opacity=".04"/><stop offset=".8" stop-color="#8be3ff" stop-opacity=".02"/><stop offset="1" stop-color="#e8feff" stop-opacity=".34"/></linearGradient>
      <radialGradient id="halo${idx}"><stop stop-color="#009af9" stop-opacity=".5"/><stop offset="1" stop-color="#0b2243" stop-opacity="0"/></radialGradient>
     </defs>
     <ellipse cx="110" cy="175" rx="104" ry="26" fill="url(#halo${idx})"/>
     <ellipse cx="110" cy="169" rx="76" ry="13" fill="#0a2142" stroke="#44789c"/>
     <ellipse cx="110" cy="166" rx="75" ry="12" fill="#132f4d" stroke="#79c5de"/>
     <path d="M44 22V157A66 10 0 0 0 176 157V22" fill="#133861" stroke="#95cbea" stroke-width="2"/>
     <path id="fill${idx}" d="M48 ${top}V157A62 7 0 0 0 172 157V${top}Z" fill="url(#${unit})"/>
     <path d="M48 ${top}V157A62 7 0 0 0 172 157V${top}Z" fill="#0345d9" opacity="${strength}"/>
     <ellipse cx="110" cy="${top}" rx="62" ry="6" fill="#c7fbff" fill-opacity=".5" stroke="#b6fbff" stroke-width="1.5"/>
     <path d="M44 22V157A66 10 0 0 0 176 157V22" fill="url(#rim${idx})"/>
     <ellipse cx="110" cy="22" rx="67" ry="9.5" fill="#7acaef" fill-opacity=".15" stroke="#c3e9ff" stroke-width="2"/>
     <path d="M52 34V148M165 36V74" stroke="#eeffff" stroke-opacity=".62" stroke-width="2" stroke-linecap="round"/>
     ${Array.from({length:10},(_,i)=>'<path d="M176 '+(158-11.5*i)+'h-'+(i%5===0?12:6)+'" stroke="#f3ffff"/>').join('')}
     ${pts}
     <path d="M178 148h16v15" fill="none" stroke="#8aaabe" stroke-width="6"/>
     <circle cx="193" cy="147" r="8.5" stroke="#142444" stroke-width="2" fill="${drain?'#6ae3ca':'#ffc26e'}"/>
     <path d="${drain?'M193 142v10':'M188 147h10'}" stroke="#0c2339" stroke-width="2.7"/>
    </svg><span>${o.volume} mL · ${o.dye} units</span></div>`;
 }
 function plan(s,m,h){
   const e=s.experiment, now=m.observe(e), dilution=m.observe(m.act(m.act(m.create(),{type:'predict',value:'no'}),{type:'add'}));
   const transfer=s.step==='transfer',lost=s.feedback?.code==='lost'||e.prediction==='yes'&&s.step==='lab'&&e.stage==='diluted';
   let p={figureTitle:'Solution chamber',prompt:'',heading:'',table:'',action:null,choices:[]};
   let list=[['Start',start]];
   if(e.stage!=='start')list.push([e.pin?'Pinned':'Mixed',dilution]);
   if(e.stage==='removed')list.push(['Remaining',now]);
   let shown=list.slice(-2);
   if(s.step==='lab'){
     if(e.stage==='start')Object.assign(p,{heading:'Keep the drain closed',prompt:'Add only pure water to the blue solution. Watch the level and count the dye units.',action:['add','Add 100 mL of water']});
     if(e.stage==='diluted'&&!e.pin)Object.assign(p,{heading:'Save this mixture',prompt:'The water has mixed evenly. Pin this reading so you can compare it with what remains.',action:['pin','Pin this result']});
     if(e.stage==='diluted'&&e.pin)Object.assign(p,{heading:'Take a mixed portion',prompt:'Open the drain and remove half the well-mixed solution. Both dye and water can leave now.',action:['remove','Remove half']});
     if(e.stage==='removed')Object.assign(p,{heading:'What changed?',prompt:'Compare the pinned mixture and the liquid left in the chamber. Look at the amount in each 100 mL.',action:['compare','Compare samples']});
   }
   if(s.step==='explain'){
     shown=list.slice(0,2);p.figureTitle='Before the drain opened';
     p.heading='Which observation explains the lighter color?';
     p.prompt='Look at the first two readings, before any solution was removed.';
     p.choices=[{key:'observation',options:[['lost','Some dye left through the drain when water entered.'],['spread','The same amount of dye spread through twice the volume.'],['same-volume','The volume stayed the same while the dye changed color.']]}];
   }
   if(transfer){
     const pair=m.transfer(s.transfer);
     list=shown=[['Sample A',pair.A],['Sample B',pair.B]];p.figureTitle='A fresh comparison';
     p.heading='Which sample contains more dye?';p.prompt='Compare each whole sample. Both have the same concentration.';
     p.choices=[{key:'more',options:[['A','Sample A'],['B','Sample B'],['same','Equal']]},
       {key:'reason',title:'Why do the concentrations match?',options:[
         ['total','Both containers hold the same total amount of dye.'],
         ['color','Any two blue samples have the same concentration.'],
         ['ratio','Equal volumes of either sample contain equal amounts of dye.']]}];
     if(s.transfer%2)p.choices[1].options.reverse();
   }
   if(s.step==='discover'){p.figureTitle='Your evidence';p.heading='Dilution detective';p.prompt='Adding water changes concentration without changing the amount of dye. Removing a well-mixed portion takes dye and water together, so the concentration stays the same.'}
   const max=transfer?Math.max(...list.map(x=>x[1].volume)):200;
   p.table=h.table(['Sample','Volume','Dye','Per 100 mL'],list.map(([name,o])=>[name,o.volume+' mL',o.dye+' units',transfer&&s.step!=='discover'?'Compare':o.concentration+' units']),'Sample measurements');
   p.figure='<div class="tanks">'+shown.map(([name,o],i)=>tank(o,name,max,i,lost,name==='Remaining')).join('')+
     '</div><div class="key"><span>● &nbsp;1 symbol = 1 dye unit</span><span class="'+(lost?'trace-label':'')+'">'+(transfer?'Equal viewing depth':shown.some(x=>x[0]==='Remaining')?'Drain opened once':'Drain closed')+'</span></div>';
   p.samples=shown.map(([name,o])=>({name,...o}));p.maxVolume=max;
   p.detail='A unit stands for a fixed amount of dye. This model assumes complete mixing, no reaction and no evaporation. Compare colors from the side through the same thickness of liquid. The shades are illustrative.';
   p.hint=transfer?'Count all the units in each sample, then compare an equal volume from each.':'Trace each white symbol from Start to the mixed sample. Did the valve open while water entered?';
   if(lost)p.coach='Follow the same 12 symbols. While the drain stayed closed, only pure water crossed the rim.';
   return p;
 }
 w.MiraLessons=[{id,subject:'chemistry',planet:'Solutions',rank:1,title:'Where did the color go?',
  reel:w.MCDilutionReel,modelPath:'genesis/experiments/dilution.js',modelName:'GenesisDilution',view:'stem/vessels.js',
  question:'Did any dye leave?',predict:'Think about the moment the liquid got lighter. Make a prediction before measuring.',
  predictions:[['yes','Yes'],['no','No'],['unsure','Not sure yet']],
  takeaway:'Concentration compares the amount of dye with the volume of solution.',
  plan}];
})(window);
