/* Genetics · U04-P02. Every family is fictional and every data set is synthetic.
   Abstract two-copy inheritance only. No real organisms or physical procedures. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'The tide reveals a collection of shells.|Some carry a dark curved band.|Others have a row of spots.|Which features can we actually observe?',
  12:'Each shell has a hidden record.|Two symbols mark the same inherited position.|The symbols can match or differ.|How many versions does the collection contain?',
  13:'A band appears on two shells.|Their hidden records look different.|Compare each record with its pattern.|Can a visible trait reveal both copies?',
  14:'A bold stripe catches the eye.|Only a few shells carry it.|Open the record for a striped shell.|Does dominance tell us how common it is?',
  21:'Look inside the illustrated family archive.|Each color marks a different parental origin.|The same positions line up across partners.|Do matching positions require matching versions?',
  22:'A diagram traces one chromosome pair.|First follow the two matching partners.|Now follow the copies along each branch.|What reaches each final branch?',
  23:'Two versions occupy one inherited position.|Follow each version into the next diagram.|Each path has a probability.|Does a dominant version get special treatment?',
  24:'Two records lead into one family tree.|Trace the first inherited copy.|Now trace its partner from the other side.|Can we reconstruct the missing label?',
  31:'Our archive tracks two separate features.|Each feature has two possible versions.|Their paths form four combinations.|When should those combinations be equally likely?',
  32:'These shells show several different patterns.|Keep only shells with a band.|Look for spots inside that smaller collection.|Which count belongs in the denominator?',
  33:'A probability describes a long series.|A small collection gives one observed count.|Compare the reading with the expectation.|Should those two numbers always match?',
  34:'One family breaks the expected ratio.|Several different arrangements give the same count.|Trace their separate probabilities.|Is this outcome possible under the model?',
  41:'One reference shell shows a band.|Another shows a trail of spots.|A third carries both markings.|What inheritance rule could explain that combination?',
  42:'Several inherited positions affect one shell.|Each record carries a small contribution.|Different records can reach the same total.|Can appearance identify every contributing position?',
  43:'The same symbols appear at two shores.|The shore conditions differ.|Look at the pattern in each record.|Can surroundings influence the visible result?',
  44:'A collection spans many shades.|One model permits only two values.|Another combines several small contributions.|Which model fits the observed spread?',
  51:'A family tree connects three generations.|The symbols record visible shell patterns.|One relative has a missing observation.|What can the rest of the family establish?',
  52:'Two marks often travel together.|An independent model predicts a different pattern.|Check the less common combinations too.|Does association alone tell us why?',
  53:'Several shells share the same inherited record.|Only some display the expected mark.|Count the eligible records first.|How often does that mark appear?',
  54:'Two inheritance stories fit our first family.|A different family adds a new clue.|Follow the possible copies through both trees.|Which story survives the second record?',
  61:'A population varies in shell brightness.|One model divides the variation into parts.|Some contributions come from different surroundings.|What does the combined spread represent?',
  62:'Two populations share the same inherited variation.|Their environmental variation differs.|Compare the fractions in both records.|Can one estimate travel between settings?',
  63:'Two shell families occupy different shores.|Their average brightness differs too.|Now compare families on the same shore.|Which difference remains after that comparison?',
  64:'A population report gives one fraction.|A single shell arrives without a record.|Someone claims the fraction predicts its future.|What does the evidence actually support?'
 };
 const sel=(id,label,options,type='select')=>({id,label,options:options.map(String),initial:0,type});
 const range=(id,label,options)=>sel(id,label,options,'range');
 const T=(label,values)=>({label,values});
 const N=(ask,number,unit,why,clue)=>({ask,number:number===0?0:number,unit,numericTolerance:.00001,why,clue});
 function Q(i,ask,yes,no,alt,why,clue){
   const answer=(i+Math.floor(i/4)+ask.length)%3,options=i%2?[no,alt]:[alt,no];
   options.splice(answer,0,yes);
   return {ask,options,answer,why,clue};
 }
 const story=(scene,...questions)=>({scene,questions});
 const lab=(model,rows,task,note)=>({model,rows,task,note,ready:true});
 const seq=n=>Array.from({length:n},(_,i)=>i);
 const add=([x,y],[u,v])=>[x+u,y+v],mul=([x,y],k)=>[k*x,k*y];
 const mix=(a,b,u)=>add(mul(a,1-u),mul(b,u)),O=[0,0];
 const fmt=x=>Math.round(x*10000+1e-10)/10000,pair=a=>'('+a.map(fmt).join(', ')+')';
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const aqua='#79fbeb',amber='#ffcc71',white='#f1fcff',rose='#ffacbb',edge='#5f92b2',navy='#021427',glass='@pane';
 const p=v=>v.map(fmt).join(',');
 const line=(a,b,c=aqua,d=5,dash='none')=>`<path d="M${p(a)} L${p(b)}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const region=(points,c=aqua,fill=glass,d=4)=>`<path d="M${points.map(p).join(' L')} Z" fill="${fill}" stroke="${c}" stroke-width="${d}"/>`;
 const panel=(x,y,w,h,c=edge,fill=navy,r=13)=>`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${fill}" stroke="${c}" stroke-width="3" rx="${r}"/>`;
 const circle=([x,y],r,c=aqua,fill=navy,d=3)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" stroke="${c}" stroke-width="${d}" fill="${fill}"/>`;
 const label=(x,y,t,c=white,d=31)=>`<text x="${fmt(x)}" y="${fmt(y)}" font-size="${d}" fill="${c}" stroke="${navy}" stroke-width="5" paint-order="stroke" text-anchor="middle">${clean(t)}</text>`;
 const group=(body,transform)=>`<g transform="${transform}">${body}</g>`;
 const fade=(body,f)=>`<g opacity="${fmt(f)}">${body}</g>`;
 const point=(a,c=aqua)=>circle(a,11,c)+circle(a,6,c,c,2);
 const mark=(a,c=amber)=>region([[-12,0],[0,12],[12,0],[0,-12]].map(t=>add(t,a)),c,navy)+circle(a,3,c,c);
 function arrow(a,b,c=aqua,width=6){
   const d=add(b,mul(a,-1)),length=Math.hypot(...d);
   if(length<5)return point(b,c);
   const v=mul(d,Math.min(20,length*.55)/length),base=add(b,mul(v,-1)),n=mul([-v[1],v[0]],.47);
   return line(a,base,c,width)+region([b,add(base,n),add(base,mul(n,-1))],c,c,2);
 }
 const lerp=(a,b,t)=>a+(b-a)*t;
 const graph=(pts,c=aqua,d=5,dash='none')=>`<polyline points="${pts.map(p).join(' ')}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const curve=(n,fn,c,d,dash)=>graph(seq(n+1).map(i=>fn(i/n)),c,d,dash);
 const axes=(x,y,width,height)=>line([x,y-height],[x,y],white,3)+line([x,y],[x+width,y],white,3)+
   seq(3).map(i=>line([x,y-(i+1)*height/4],[x+width,y-(i+1)*height/4],edge,1.6,'4 8')).join('');
 const two=x=>Math.round(x*100+1e-10)/100;
 function stage(id,body){
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#174f55"/><stop offset="1" stop-color="#08152c"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!metal" x2=".08" y2="1"><stop stop-color="#e7f7ff"/><stop offset=".48" stop-color="#547d95"/><stop offset="1" stop-color="#0b2345"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    <pattern id="!stars" width="103" height="119" patternUnits="userSpaceOnUse"><circle cx="12" cy="4" r="1.6" fill="#b8d6fa" opacity=".35"/><circle cx="78" cy="52" r="1" fill="#95ccef" opacity=".46"/></pattern>`;
   const field=`<rect width="800" height="450" fill="@sky"/><rect width="800" height="450" fill="@stars"/>`+
     fade([322,336,369].map(r=>circle([400,230],r,edge,'none',1)).join(''),.22);
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','gn'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#gn'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U04-P02-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Genetics',lines:lines[n].split('|'),
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),
     draw({time=0,mode='intro',values={},data,motion=true}={}){
       const t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4)),intro=mode==='intro';
       const u=intro&&motion?Math.min(1,(t-k*4)/4):1;
       return stage(n,paint({intro,k,u,m:(data||mission.experiment(values)).model}));
     }};
 }

 const pi=Math.PI,rad=pi/180,deg=a=>a/rad,sin=a=>Math.sin(a*rad),cos=a=>Math.cos(a*rad),tan=a=>Math.tan(a*rad);
 const tenth=x=>Math.round(x*10)/10;
 const run=(n,title,goal,prediction,reason,controls,trials,experiment,guide,caseStudy,paint,drag)=>{
   city(n,{title,goal,prediction,reason,controls,trials,experiment,guide:[guide],
     transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true),paint,...(drag?{drag}:{})});
 };
 const pick=(v,k,choices)=>choices[v[k]||0];
 const yes=(i,ask,ok,why,clue)=>Q(i,ask,ok?'Yes':'No',ok?'No':'Yes','There is too little information.',why,clue);
 const ray=(a,b,c=aqua,t=1)=>line(a,b,c,5)+arrow(mix(a,b,.32),mix(a,b,.55),c,6)+(t<1?point(mix(a,b,t),white):'');
 const sweep=(o,r,a,b,c)=>curve(26,t=>add(o,[r*cos(lerp(a,b,t)),r*sin(lerp(a,b,t))]),c,4);
 const guideLine=(a,b)=>line(a,b,white,3,'8 9');
 const stepDrag=(id,len,x,from=.1,to=.9)=>({id,value:Math.max(0,Math.min(len-1,Math.round((x-from)/(to-from)*(len-1))))});

 const pos=(x,y,a)=>'translate('+x+' '+y+') rotate('+fmt(a)+')';
 const ruby='#ff99a2',lilac='#c6b4ff';
 const midpoint=pts=>pts.reduce((a,p)=>add(a,mul(p,1/pts.length)),O);
 const rotation=(a,t,r)=>add(a,[r*cos(t),r*sin(t)]);
 const badge=([x,y],name,c=white,r=26)=>circle([x,y],r,c,navy)+label(x,y+10,name,c,30);

 const select=(i,ask,key,keys,why,clue)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue);
 const glyph=(x,y,r,c=aqua)=>circle([x,y],r,c,c,2)+fade(circle([x+r*.06,y+r*.15],r*.79,navy,navy,0),.32)+
   fade(circle([x-r*.28,y-r*.34],r*.39,white,white,0),.65)+circle([x-r*.45,y-r*.42],r*.13,white,white,0);
 const plate=(x,y,w,h,c=edge)=>panel(x,y,w,h,c,'#081d32',20)+fade(panel(x+6,y+8,w-12,h-16,white,'none',14),.17);
 const guide=(x,y,t,c=white)=>label(x,y,t,c,29);
 const signed=n=>(n>0?'+':'')+fmt(n);
 const percent=x=>two(x*100)+'%';

 const ribColor=['#bdebd6','#c7e5c5','#ffda99','#ffb66f','#ff975b'];
 const series=(n,f)=>seq(n).map(f).join('');
 const fixedNote='These shell records are fictional. ';
 const singleRule='At one position, the two inherited copies can carry different versions called alleles. In the band rule, BB and Bb show a band. Only bb lacks it. ';
 const noChange='Assume two copies, complete expression, accurate records and no new variants. ';
 const labelPairs=['BB','Bb','bb'];
 const copies=()=>sel('copies','Copy pair',labelPairs);
 const markNames=['Banded','Plain'];
 const band=c=>c!==2;
 const freq=n=>fmt(n*100)+'%';
 const bar=(x,y,w,h,c)=>panel(x,y,Math.max(.1,w),h,c,c===amber?'@brass':glass,7);
  const polar=(angle,r)=>[r*sin(angle),48-r*cos(angle)];
 // Fan-shaped shells. Outer scallops, radial ribs, a curved pigment band
 // and raised spots provide structure and readable non-color cues.
 // One compact compound path per material keeps the larger archive
 // under a few hundred SVG nodes, including on reduced-motion devices.
 const shellPart=(d,fill,stroke='none',width=1,alpha=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" opacity="'+alpha+'"/>';
 const knot=(a,r)=>polar(a,r).map(tenth).join(' ');
 const shellRim='M14 54H-14L'+knot(-66,108)+series(11,j=>'Q'+knot(-60+12*j,116)+' '+knot(-54+12*j,108))+'Z';
 const shellArc=(r,c,w)=>shellPart('M'+knot(-64,r)+'A'+r+' '+r+' 0 0 1 '+knot(64,r),'none',c,w);
 const shellBand=shellArc(60,'#573163',14)+shellArc(58,'#341736',3);
 const spotPath=(r,w,c)=>shellPart(series(7,j=>'M'+knot(17*(j-3),r)+'h.01'),'none',c,w);
 const shellSpots=spotPath(92,15,'#113951')+spotPath(94,4.5,white);
 const ribs=series(2,k=>shellPart(series(6-k,j=>{
   const a=-60+12*(2*j+k);
   return 'M-3 45L'+knot(a-5.6,106)+' '+knot(a,112)+' '+knot(a+5.6,106)+' 3 45Z';
 }),k?'#7c4229':'#fffbc4','none',0,k?.12:.33))+
   shellPart(series(11,j=>'M'+knot(-65+j*12,22)+'L'+knot(-65+j*12,104)),'none','#6b583b',1.35)+
   shellArc(33,'#976241',1.5)+shellArc(79,'#976241',1.6)+shellArc(107,'#fff2d3',2.4)+
   shellPart('M-16 52H16','none','#805334',5)+shellPart('M-14 48H14','none','#fff4d9',3);
 const shellBases=ribColor.map(c=>shellPart(shellRim,c,navy,4)+ribs);
 function shell(x,y,size,band=false,spots=false,t=1,shade=1){
   return group(shellBases[shade]+(band?shellBand:'')+(spots?shellSpots:''),
     pos(x,y,5*sin(180*t))+' scale('+fmt(size)+')');
 }
 const shimmer=(x,y,t,r=82)=>sweep([x,y],r,155+85*t,238+85*t,aqua);
 const copyIcon=(x,y,allele,c=aqua,first=true)=>panel(x-38,y-31,76,62,c,navy,first?27:9)+label(x,y+12,allele,c,37);
 const pairIcon=(x,y,code)=>copyIcon(x-49,y,code[0])+copyIcon(x+49,y,code[1],amber,false);
 const family=(left,right,child,t,unknown=false)=>{
   const a=[207,125],b=[593,125],root=[400,125],dest=[400,309];
   return line(a,b,white,5)+line(root,dest,white,4)+point(mix(root,dest,t),amber)+
     shell(...a,.95,left,false,t)+shell(...b,.95,right,false,t)+
     (unknown?badge(dest,'?',white,55):shell(...dest,.99,child,false,t))+
     guide(208,226,'Parent A',aqua)+guide(594,226,'Parent B',amber)+guide(400,426,'Child');
 };

 // 1 · A visible mark and a hidden record are different kinds of evidence.
 const observation=i=>Q(i,'What can a drawing alone establish?',
   'A visible feature of that shell','A unique pair of inherited copies','The cause of every mark',
   'A phenotype is an observable characteristic. The cause of a pattern requires other evidence.','Separate what was seen from what was inferred.');
 const visible=(i,stage)=>Q(i,'Which statement goes beyond the visible record?',
   stage?'Matching patterns prove matching copy pairs.':'Every band must have an inherited cause.',
   'Some visible marks can occur together.','The observer can count visible spots.',
   'Appearance alone cannot establish a particular inherited account.','Look for a claim about cause or hidden information.');
 run(11,'Shells at low tide','Record two visible traits without assuming why either appears.',
   Q(0,'Two shells share a band. Must every other feature match?',
     'No','Yes','Only if we number them first',
     'A shared feature does not establish that all other features match.','Look for a second mark.'),observation(0),
   [range('card','Shell record',['A','B','C','D']),sel('focus','Inspect',['Curved band','Row of spots'])],
   [T('Inspect the band on B.',{card:1,focus:0}),T('Check B for spots.',{card:1,focus:1}),T('Compare D for spots.',{card:3,focus:1})],
   v=>{const j=v.card||0,f=v.focus||0,b=!!(j&1),s=j>1;
     return lab({j,f,b,s},[['Shell','ABCD'[j]],['Band',b?'Present':'Absent'],['Spots',s?'Present':'Absent'],['Selected feature',(f?s:b)?'Present':'Absent']],
       'Move between cards. Use the bracket to locate the chosen feature.',
       fixedNote+'The scallop ribs occur on every shell. A curved band and separate spots vary among them. These are observed traits. The records say nothing yet about inheritance.');},
   N('A shell has one curved band and one row of spots. How many of the two tracked features are present?',2,'features',
     'Count the two feature categories.','Treat the row as one feature.'),
   (i,rev)=>{const n=3*i+8,x=2+i%4,y=1+i%3;
     return story(`The archive contains ${n} shells with a band, including ${x} with spots as well. Another ${y} ${y===1?'shell has':'shells have'} spots alone. ${rev?'Include every shell with at least one tracked feature.':'Focus only on the banded group.'}`,
       N(rev?'Shells with a band or spots or both?':'Shells with a band but no spots?',rev?n+y:n-x,'shells',
         'The group with both traits is already included in the banded total.','Avoid counting that group twice.'),visible(i,rev));},
   ({intro,k,u,m})=>{
     const j=intro?k:m.j,f=intro?k>1:m.f;
     const y=f?103:164;
     return guide(400,48,'Shell '+('ABCD'[j]))+shell(400,254,1.72,!!(j&1),j>1,u)+
       arrow([685,y],f?[539,211]:[481,243],white)+guide(400,412,f?'Look for spots':'Look for a band',amber);
   },({x})=>stepDrag('card',4,x));
 const alleleRule=i=>Q(i,'How can two copies at the same position differ?',
   'They can carry different alleles.','Their location must be unrelated.','One must disappear.',
   'An allele is one version at a particular locus, or inherited position. Individuals can have two copies of one version.','Compare versions separately from positions.');
 const type=(i,x,y)=>Q(i,'Which term describes this pair?',x===y?'Homozygous':'Heterozygous',x===y?'Heterozygous':'Homozygous','Two different loci',
   'Matching alleles at a locus are homozygous. Two different alleles are heterozygous.','Compare both symbols.');
 const distinct=pair=>new Set(pair).size;
 run(12,'Two letters, one place','Distinguish the number of copies from the number of distinct alleles.',
   Q(0,'A record shows BB at one position. How many distinct alleles are in this pair?','One','Two','None',
     'Both copies show the same letter.','Count distinct symbols.'),alleleRule(1),
   [copies(),sel('comparison','Second shell',labelPairs)],
   [T('Change the first shell to Bb.',{copies:1,comparison:0}),T('Change the second shell to bb.',{copies:1,comparison:2}),T('Match both at bb.',{copies:2,comparison:2})],
   v=>{const a=pick(v,'copies',labelPairs),b=pick(v,'comparison',labelPairs);
     return lab({a,b},[['Copies at this locus',4],['Distinct versions across both',distinct(a+b)],['B copies',(a+b).split('B').length-1],['First shell',a[0]===a[1]?'Homozygous':'Heterozygous']],
       'Compare the two labels from each shell. Count distinct versions before counting copies.',
       fixedNote+'A locus is an inherited position. An allele is a version there. A two-copy record has either two matching alleles or two different ones. Capital and lower-case letters are different symbols here.');},
   N('Three records BB, Bb and bb. How many individual copies of B?',3,'copies','BB contributes two and Bb one.','Read each copy once.'),
   (i,rev)=>{const a=3+i,b=1+i%4,c=2+i%3;
     return story(`Two-copy records comprise ${a} BB, ${b} Bb and ${c} bb. ${rev?'Audit lowercase b among all copies.':'Count capital B. Only one locus is being described.'}`,
       N(rev?'Number of lowercase b copies?':'Number of capital B copies?',rev?2*c+b:2*a+b,'copies',
         'A matching pair contributes two of one version. A mixed pair contributes one of each.','Distinguish individuals from copies.'),alleleRule(i));},
   ({intro,k,u,m})=>{const a=intro?['BB','Bb','Bb','BB'][k]:m.a,b=intro?'bb':m.b;
     return guide(400,48,'One locus   ·   two shells')+shell(211,175,1,false,false,u)+shell(589,175,1,false,false,u)+
       pairIcon(211,302,a)+pairIcon(589,302,b)+line([399,88],[399,364],edge,3,'8 7')+guide(400,421,'Two copies per shell',amber);
   });
 const dominance=i=>Q(i,'In the complete dominance model, what does B being dominant mean?',
   'Bb shows the band associated with B.','B must be more common than b.','Every shell must inherit B.',
   'Dominance describes the trait expressed by a mixed pair at one locus. It does not fix population frequency or transmission probability.','Inspect a mixed pair.');
 const modelOptions=['Band with either B','Band only with BB'];
 run(13,'Reading a pattern','Predict the phenotype by applying a stated rule to the copy pair.',
   Q(1,'Under complete dominance of B for a band, which pair gives a plain shell?',
     'bb','Bb','BB','The rule needs at least one B for a band.','Look for the pair missing B.'),dominance(0),
   [copies(),sel('rule','Proposed band rule',modelOptions)],
   [T('Use Bb in the first model.',{copies:1,rule:0}),T('Keep Bb in the second model.',{copies:1,rule:1}),T('Compare BB under the second rule.',{copies:0,rule:1})],
   v=>{const j=v.copies||0,r=v.rule||0,shown=r?j===0:band(j);
     return lab({j,r,shown},[['Genotype',labelPairs[j]],['Model',modelOptions[r]],['Phenotype',shown?'Banded':'Plain']],
       'Keep the letter pair fixed and compare the two proposed rules.',
       'Genotype is the recorded combination of alleles. Phenotype is the observable result. In these alternative stories B and b are simply labels. The first makes the band dominant. The second makes it recessive.');},
   type(1,'B','b'),
   (i,rev)=>{const n=i+4,j=1+i%3,m=2+i%5,r=rev;
     return story(`There are ${n} BB records, ${j} Bb and ${m} bb. ${r?'The band requires two capital B copies.':'A single B suffices for a band.'} All records follow the stated rule.`,
       N('How many shells show the band?',r?n:n+j,'shells','Apply the rule to each pair type, then total only the compatible records.','Decide what happens in Bb.'),
       yes(i,'Does a mixed pair show the band here?',!r,'The appearance of a mixed pair depends on the rule supplied.','Check the required number of copies.'));},
   ({intro,k,u,m})=>{
     const j=intro?k%2:m.j,shown=intro?true:m.shown;
     return guide(400,49,intro?'Compare the records':modelOptions[m.r])+shell(400,205,1.48,shown,false,u)+
       pairIcon(400,354,labelPairs[j])+shimmer(400,205,u,124);
   });

 const freqRule=i=>Q(i,'How could a dominant band be rare?',
   'Only a few individuals may carry B.','Every individual must carry B.','Dominance requires a majority by definition.',
   'Expression in Bb and the population count of B copies are separate questions.','A rule for one individual does not give a census.');
 run(14,'The uncommon stripe','Compare distinct copy-pair explanations for an identical number of banded shells.',
   Q(1,'Two records contain equal numbers of banded shells. Must their B copy counts match?',
     'No, BB and Bb have the same band here.','Yes, all bands require BB.','Yes, because b is impossible.',
     'The same mark can mask one or two copies of B.','Look behind the visible band.'),freqRule(1),
   [range('marked','Banded out of twelve',[2,4,8]),sel('source','Pairs behind bands',['All Bb','Half BB, half Bb','All BB'])],
   [T('Change the hidden pairs without changing the two bands.',{marked:0,source:1}),T('Make both banded shells BB.',{marked:0,source:2}),T('Compare eight bands, all Bb.',{marked:2,source:0})],
   v=>{const n=pick(v,'marked',[2,4,8]),h=n*(v.source||0)/2;
     return lab({n,h},[['Visible bands',n+' of 12'],['BB, Bb and bb',[h,n-h,12-n].join(', ')],['B copies',(n+h)+' of 24'],['B frequency',freq((n+h)/24)]],
       'Leave the observed count fixed while changing the hidden records. Compare B frequency.',
       singleRule+'Each banded shell carries one or two copies of B. Each plain shell has zero. An observed band count gives a range of possible allele frequencies.');},
   N('Three banded shells in a collection with all others plain. Maximum B copies?',6,'copies',
     'At most two per banded shell.','Try BB for all three.'),
   (i,rev)=>{const n=9+i,m=3+i%4+Math.floor(i/4),h=1+i%3;
     return story(`Of ${n} shells, ${m} are banded. Either BB or Bb shows a band and bb stays plain. ${rev?'The census also records '+(m+h)+' total B copies.':'No hidden pairs are available.'}`,
       N(rev?'Number of BB shells?':'Minimum B copies in the collection?',rev?h:m,rev?'shells':'copies',
         'Assign one B to each banded shell first. Every extra B signals one BB.','Use the plain records to constrain the possibilities.'),
       ...(rev?[]:[N('Maximum B copies?',2*m,'copies','The maximum occurs when every banded shell is BB.','Limit each pair to two copies.')]),freqRule(i));},
   ({intro,k,u,m})=>{
     const n=intro?2:m.n,h=intro?1:m.h;
     return guide(400,50,'Banded   '+n+' of 12')+series(12,j=>{const x=103+119*(j%6),y=135+158*Math.floor(j/6);
       return shell(x,y,.48,j<n,false,u)+((intro&&k<2)?'':guide(x,y+68,j<h?'BB':j<n?'Bb':'bb',j<n?amber:aqua));})+
       guide(400,424,'A fictional shore',amber);
   },({x})=>stepDrag('marked',3,x));


 // 2 · Symbolic chromosome records. The drawings follow a single position.
 const pairRule=i=>Q(i,'What is shared by the two homologs in this model?',
   'Corresponding inherited positions','Every allele at every position','Only the shape of the drawing',
   'Homologous chromosomes carry corresponding loci. Their allele labels can differ.','Compare locations separately from symbols.');
 function ribbon(x,y,h,first,codes,focus){
   const c=first?aqua:amber,body=panel(x-26,y,52,h,c,first?glass:'@brass',24)+circle([x,y+h*.49],11,c,navy);
   return body+codes.map((code,j)=>{
     const a=y+h*(j===0?.21:.79);
     return badge([x,a],code,j===focus?white:c,j===focus?33:25);
   }).join('');
 }
 run(21,'Aligned partners','Match two homologous chromosomes using positions instead of requiring identical versions.',
   Q(0,'Must homologs carry identical versions at every locus?',
     'No, versions may differ.','Yes, otherwise they cannot be partners.','Only if the shell is plain.',
     'The corresponding positions can have different alleles.','Locate the same position first.'),pairRule(0),
   [sel('record','Pair',['A','B','C']),range('site','Position',['Upper','Lower'])],
   [T('Read the lower position in A.',{record:0,site:1}),T('Compare the lower position in B.',{record:1,site:1}),T('Compare the upper position in B.',{record:1,site:0})],
   v=>{const l='BS',r=pick(v,'record',['bS','Bs','bs']),j=v.site||0;
     return lab({l,r,j},[['Position',j?'Lower':'Upper'],['Two alleles',l[j]+' and '+r[j]],['Distinct versions',distinct(l[j]+r[j])]],
       'Move the frame between the two positions. Compare corresponding symbols across the pair.',
       'In this fictional diploid model one homolog comes from each parent. The upper and lower loci line up. Their labels B or b, S or s may differ between homologs. The ribbons are a symbolic map.');},
   N('Two homologs each carry the same three labeled loci. Total distinct positions on the map?',3,'positions',
     'The partner repeats the same positions.','Distinguish positions from copies.'),
   (i,rev)=>{const n=5+2*i,x=1+i%4;
     return story(`A pair of homologs carries ${n} corresponding positions. The versions ${rev?'match at '+(n-x):'differ at '+x} of those positions. Each homolog has one copy of each locus.`,
       N(rev?'How many positions are heterozygous?':'How many positions have matching copies?',rev?x:n-x,'positions',
         'Each position must be either identical or different across this pair.','Use the number of corresponding positions, not the number of copies.'),pairRule(i));},
   ({intro,k,u,m})=>{
     const l='BS',r=intro?'bS':m.r,j=intro?k%2:m.j,y=j?302:151;
     return guide(400,49,'Homologous pair')+ribbon(297,95,264,true,l.split(''),j)+ribbon(503,95,264,false,r.split(''),j)+
       panel(212,y-43,376,86,white,'none',23)+shimmer(297,y,u,53)+guide(400,421,j?'Lower position':'Upper position',amber);
   },({y})=>stepDrag('site',2,y,.33,.67));

 const segregation=i=>Q(i,'What happens to the two versions at one locus in the simple segregation model?',
   'Each final haploid record has one copy.','Every final record keeps both parental alleles.','The less common version always vanishes.',
   'The two homologs separate. Each resulting haploid record has one copy at the position.','Track one position through the branches.');
 function branchTree(code,j,u){
   const colors=[aqua,amber],center=[400,84],x=[211,589],h=183;
   if(j===0)return pairIcon(400,69,code)+line([400,102],[400,171],white,5)+point([400,102+69*u],amber)+panel(174,171,452,134,edge,navy)+pairIconSame([301,239],code[0],aqua,0)+pairIconSame([499,239],code[1],amber,1)+guide(400,419,'One branch after copying');
   const tree=series(2,i=>{
     const p=[x[i],h],cc=colors[i];
     return line(center,p,cc,5)+(j!==2?'':[-86,86].map(dx=>{
       const q=[x[i]+dx,305];
       return line(p,q,cc,4)+(j===2?point(mix(p,q,u),white)+copyIcon(...q,code[i],cc,!i):'');
     }).join(''))+pairIconSame(p,code[i],cc,i)+(j===1?point(mix(center,p,u),white):'');
   });
   return tree+pairIcon(400,69,code)+
     guide(400,419,['Two labels before copying','Two branches','Four symbolic products'][j],white);
 }
 const pairIconSame=([x,y],l,c,j)=>copyIcon(x-41,y,l,c,!j)+copyIcon(x+41,y,l,c,!j);
 run(22,'A branch diagram','Follow a labeled position through a simplified diagram of meiosis.',
   Q(0,'A diagram copies both partners at one inherited position. Does copying create a new allele type?',
     'No, the labels are duplicated.','Yes, every copy is a new type.','Only if the alleles differ.',
     'A copy retains the illustrated allele label in this model.','Count types separately from copies.'),segregation(0),
   [copies(),range('view','Diagram',['Before separation','After first separation','Final branches'])],
   [T('Choose Bb and inspect the first separation.',{copies:1,view:1}),T('Follow it to the final branches.',{copies:1,view:2}),T('Compare bb.',{copies:2,view:2})],
   v=>{const code=pick(v,'copies',labelPairs),j=v.view||0;
     return lab({code,j},[['Original pair',code],['Latest branch count',[1,2,4][j]],['Label copies per latest branch',[4,2,1][j]],['Distinct allele types',distinct(code)]],
       'Trace the two colors and shapes. Read the bottom row that is currently visible.',
       'Meiosis reduces the chromosome set. The top shows the original pair. The middle previews the two copies of each partner after duplication. Homologs separate first and sister copies separate second. Only one locus is tracked, with no crossing over in this simplified diagram. No new labels appear.');},
   N('A Bb diagram ends in four haploid products. How many carry B in this simple record?',2,'products','Two B copies are accounted for across the four branches.','Trace one original label.'),
   (i,rev)=>{const n=2+i,h=1+i%2;
     return story(`A fictional archive contains ${n} completed Bb diagrams and ${h} BB ${h===1?'diagram':'diagrams'}. Each shows four final haploid records after an equal split of each original pair. ${rev?'Count lowercase b only.':'Count capital B only.'}`,
       N('How many final records carry the requested version?',rev?2*n:2*n+4*h,'records',
         'A Bb diagram contributes two of each version. A BB diagram contributes four B.','Separate the two diagram types.'),segregation(i));},
   ({intro,k,u,m})=>branchTree(intro?'Bb':m.code,intro?[0,1,2,2][k]:m.j,u),({x})=>stepDrag('view',3,x));

 const equalRule=i=>Q(i,'Why does dominance not give B extra weight during fair segregation?',
   'Dominance describes expression in a pair.','B must have a higher population frequency.','A plain shell has no inherited copies.',
   'The model gives the two homologs equal transmission probabilities, regardless of phenotype.','Separate expression and transmission.');
 run(23,'Equal chances','Distinguish the probability of one transmission from the count in a finite archive.',
   Q(0,'Under fair segregation of Bb, how likely is transmission of b?',
     'One half','One quarter','Impossible because B is dominant',
     'Each of the two positions is equally likely to supply the label.','Read the two alternatives.'),equalRule(0),
   [copies(),sel('focus','Version to trace',['B','b'])],
   [T('Trace B in a Bb pair.',{copies:1,focus:0}),T('Trace b instead.',{copies:1,focus:1}),T('Compare bb.',{copies:2,focus:1})],
   v=>{const code=pick(v,'copies',labelPairs),goal=v.focus?'b':'B',p=code.split(goal).length-1;
     return lab({code,goal,p},[['Pair',code],['Target',goal],['Matching paths',p+' of 2'],['Chance',freq(p/2)]],
       'Trace each equally weighted path. Switch the target without changing the record.',
       'Each inherited copy supplies one of two equally probable paths. Identical copies can produce the same letter along both. No path receives extra weight because its mark is dominant.');},
   N('Both copies are b. Probability of transmitting b, as a percent?',100,'%','Both paths match.','Count the two paths.'),
   (i,rev)=>{const n=4+2*i,h=2+i%3;
     return story(`The archive assigns one fair transmission to each of ${n} Bb and ${h} bb records. ${rev?'Count lowercase b.':'Count capital B.'} Treat the total as a random count.`,
       N('Expected number of matching transmissions?',n/2+(rev?h:0),'transmissions',
         'Each Bb contributes one half in expectation. Each bb contributes one to the lowercase tally only.','Sum expectations from each type.'),equalRule(i));},
   ({intro,k,u,m})=>{
     const code=intro?'Bb':m.code,goal=intro?k%2?'b':'B':m.goal;
     return series(2,j=>{const x=212+376*j,c=code[j]===goal?amber:aqua;
       return line([400,106],[x,282],c,5)+point(mix([400,106],[x,282],u),white)+copyIcon(x,282,code[j],c,!j)+guide(x,364,'½');})+
       pairIcon(400,82,code)+guide(400,423,'Follow   '+goal,amber);
   });

 const copyRule=i=>Q(i,'Why can a symbol be traced unambiguously in some families?',
   'The other source has no copy of that version.','The symbol is always dominant.','The first parent always supplies B.',
   'One copy comes from each parent. The relative with two identical letters fixes one contribution.','Start with the known contribution.');
 run(24,'Trace the pair','Reconstruct a missing contribution and distinguish it from a whole parental genotype.',
   Q(0,'A child is Bb and one parent is bb. What did the other parent supply?',
     'B','b','Both letters',
     'The bb parent necessarily supplied b. The second parent supplied B.','Each parent supplied one copy.'),copyRule(0),
   [sel('known','Parent A',['bb','BB']),sel('sent','Copy from B',['B','b']),sel('extra','Other copy in B',['B','b'])],
   [T('Show a mixed pair in parent B.',{known:0,sent:0,extra:1}),T('Change its transmitted copy.',{known:0,sent:1,extra:1}),T('Inspect a different unused copy.',{known:0,sent:1,extra:0})],
   v=>{const a=v.known?'B':'b',b=v.sent?'b':'B',c=v.extra?'b':'B',pair=a+b;
     return lab({a,b,c},[['Parent A',a+a],['Parent B',b+c],['Child, A then B',pair],['Band in child',pair.includes('B')?'Present':'Absent']],
       'Keep the transmitted copy fixed while varying the unused copy in parent B.',
       singleRule+'The child row preserves parental order. bB and Bb are equivalent for this feature. Seeing the inherited copy cannot recover the other copy of parent B.');},
   Q(1,'One B is known to come from a parent. Which pairs could that parent carry?',
     'BB or Bb','Only BB','Only bb','Only the transmitted B is identified.','Leave the unused copy open.'),
   (i,rev)=>{const n=2+i,h=1+i%2,b=i%2===0;
     return story(`In a fictional collection parent A is always ${b?'BB':'bb'}. There are ${n} mixed children and ${h} ${h===1?'child':'children'} matching the pair of parent A. ${rev?'Count matching copies supplied by parent B.':'Count copies supplied by parent B that differ from A’s version.'}`,
       N('Number of requested contributions?',rev?h:n,'copies','Mixed children received the opposite version from the other parent. Matching children received the same version twice.','Sort the two groups by the unknown contribution.'),
       Q(i,'For a mixed child, which version came from parent B?',b?'b':'B',b?'B':'b','Cannot determine',
         'Use the contribution that parent A cannot supply.','A mixed child has one of each.'),copyRule(i));},
   ({intro,k,u,m})=>{
     const a=intro?'b':m.a,b=intro?'B':m.b,c=intro?'b':m.c;
     return guide(194,49,'Parent A')+guide(600,49,'Parent B')+series(2,j=>{
       const p=[j?551:145,111],q=[351+98*j,324];
       return line(p,q,j?amber:aqua,6)+point(mix(p,q,u),white);})+
       pairIcon(194,111,a+a)+pairIcon(600,111,b+c)+pairIcon(400,324,a+b)+guide(400,420,'One copy from each',amber);
   });


 // 3 · Read probabilities from explicit sample spaces. A count in an archive
 // and an expectation for repeated draws have different interpretations.
 const independent=i=>Q(i,'When may the two marginal probabilities simply be multiplied?',
   'When the two events are independent.','Only when each is common.','Whenever both traits are visible.',
   'Independence means that learning one outcome leaves the other probability unchanged.','Compare a marginal with its conditional probability.');
 const eventLabels=['Both features','Band only','Spots only','Neither'];
 function cardGrid(a,b,focus,u){
   return series(4,j=>{
     const x=j%2?576:224,y=j<2?108:281,p=(j<2?a:1-a)*(j%2?1-b:b);
     return panel(x-139,y-68,278,141,focus===j?white:edge,navy)+
       shell(x-65,y,.51,j<2,!(j%2),u)+guide(x+64,y+11,freq(p),j===focus?amber:aqua);
   });
 }
 run(31,'Four possible records','Combine independent outcomes and recognize the assumptions behind equal likelihood.',
   Q(1,'Two independent, fair choices each have two outcomes. How many equally likely joint outcomes?',
     'Four','Two','Eight','Pair each outcome from one choice with both from the other.','Sketch a two by two grid.'),independent(0),
   [sel('band','Band chance',['50%','25%','75%']),range('outcome','Highlight',eventLabels)],
   [T('Inspect band only.',{band:0,outcome:1}),T('Change the band probability to 25%.',{band:1,outcome:1}),T('Inspect neither feature.',{band:1,outcome:3})],
   v=>{const a=pick(v,'band',[.5,.25,.75]),j=v.outcome||0;
     return lab({a,j},[['Band',freq(a)],['Spots','50%'],['Selected outcome',eventLabels[j]],['Joint chance',freq((j<2?a:1-a)/2)]],
       'Compare all four possibilities. Now vary just one marginal probability.',
       'Independent assortment of two separate chromosome pairs, with both positions heterozygous and fair, gives four equally likely inherited combinations. This grid generalizes to independent visible traits with a chosen band chance. A shared appearance alone does not prove independence.');},
   N('Independent chances of half for each feature. Percent chance of both?',25,'%','Multiply the two halves.','Use probability one half twice.'),
   (i,rev)=>{const p=10+i%75,q=20+Math.floor(i/75);
     return story(`A simple record model treats band and spots independently. The band chance is ${p}% and spots chance is ${q}%. ${rev?'Consider a spotted shell with no band.':'Check simultaneous appearance.'}`,
       N(rev?'Chance of spots but no band, in percent?':'Chance of both, in percent?',fmt((rev?100-p:p)*q/100),'%',
         'Use the complement for an absent mark, then multiply independent probabilities.','Convert percentages to fractions before multiplying.'),independent(i));},
   ({intro,k,u,m})=>cardGrid(intro?.5:m.a,.5,intro?k:m.j,u)+guide(400,422,intro?'Independent outcomes':eventLabels[m.j],amber));

 const condition=(i,rev=false)=>Q(i,rev?'For bands among spotted shells, which records form the reference group?':'When asked about spots among banded shells, what is the reference group?',
   rev?'All spotted shells':'All banded shells',rev?'Only banded shells':'Only spotted shells',rev?'All shells without spots':'All shells without a band',
   'The condition selects the records that enter the denominator.','Look for the word among.');
 const filters=['All shells','Banded only','Spotted only'];

 run(32,'Inside the smaller set','Change the denominator by restricting an observed collection to eligible records.',
   Q(0,'Six shells have bands. Two of the six have spots. Does the count of all unbanded shells enter the spotted fraction among bands?',
     'No','Yes','Only if the group is large',
     'The condition limits the question to the six banded shells.','Identify eligible records.'),condition(1),
   [sel('batch','Archive',['A','B','C']),range('filter','Keep',filters)],
   [T('Keep only the banded shells.',{batch:0,filter:1}),T('Reverse the condition to spotted.',{batch:0,filter:2}),T('Compare a different archive.',{batch:1,filter:2})],
   v=>{const k=pick(v,'batch',[6,8,4]),b=pick(v,'batch',[2,4,3]),s=pick(v,'batch',[4,6,8]),j=v.filter||0,den=[12,k,s][j];
     return lab({k,b,s,j},[['Banded',k],['Spotted',s],['Both',b],['Kept',den],['Both among kept',freq(b/den)]],
       'Read the bright cards only. Compare spots among bands with bands among spots.',
       'The collection is fixed. A conditional proportion divides the count meeting both conditions by the count satisfying the condition after “among.” Reversing the condition can change the denominator.');},
   N('Of eight banded shells, two have spots. Percent spotted among the banded?',25,'%','Divide two by eight.','Use only the eight eligible records.'),
   (i,rev)=>{const n=3+i,a=4*n,b=5*n,x=(1+i%3)*n;
     return story(`Of ${10*n} archived shells, ${a} have bands and ${b} have spots. Exactly ${x} have both. ${rev?'Limit attention to spotted shells.':'Limit attention to banded shells.'}`,
       N(rev?'Percent banded among spotted?':'Percent spotted among banded?',100*x/(rev?b:a),'%',
         'The numerator keeps both features. Divide by the size of the selected group.','The complete archive is a different denominator.'),condition(i,rev));},
   ({intro,k,u,m})=>{
     const n=intro?6:m.k,b=intro?2:m.b,s=intro?4:m.s,j=intro?k?1:0:m.j;
     return guide(400,52,filters[j])+series(12,i=>{
       const x=103+119*(i%6),y=154+142*Math.floor(i/6),B=i<n,S=i<b||(i>=n&&i<n+s-b),active=[true,B,S][j];
       return fade(panel(x-52,y-53,104,105,active?white:edge,navy)+shell(x,y,.44,B,S,u),active?1:.25);
     })+guide(400,425,'Bright cards are eligible',amber);
   },({x})=>stepDrag('filter',3,x));

 const expectation=i=>Q(i,'What does an expected count describe?',
   'A mean over many comparable collections','An exact quota in every collection','The most extreme possible observation',
   'Repeated independent collections center on the model expectation, with variation from one collection to another.','Distinguish a long-run average from an exact result.');
 function countLine(n,p,k,u){
   const x=j=>108+584*j/n;
   return line([108,227],[692,227],white,4)+series(n+1,i=>line([x(i),216],[x(i),238],white,3))+
     guide(110,279,0)+guide(692,279,n)+arrow([x(n*p),122],[x(n*p),211],aqua)+
     arrow([x(k),329],[x(k),243],amber)+shell(x(k),355,.35,true,false,u)+
     guide(400,69,'Expected   '+fmt(n*p),aqua)+guide(400,432,'Observed   '+k,amber);
 }
 run(33,'Expectations at the shore','Compare expected and observed counts without assuming an exact ratio in a small family.',
   Q(0,'A model predicts 25% marked. Must exactly one of every four observed shells be marked?',
     'No','Yes','Only if the previous four had none',
     'A stated probability is not a quota.','Consider four independent chances.'),expectation(1),
   [range('size','Collection size',[6,12,18]),sel('prob','Mark probability',['25%','50%','75%'])],
   [T('Read the twelve-shell collection.',{size:1,prob:0}),T('Change the model to 50%.',{size:1,prob:1}),T('Compare the largest collection.',{size:2,prob:1})],
   v=>{const n=pick(v,'size',[6,12,18]),p=pick(v,'prob',[.25,.5,.75]),k=pick(v,'size',[2,5,10]);
     return lab({n,p,k},[['Observed',k+' of '+n],['Expected',fmt(n*p)],['Observed minus expected',fmt(k-n*p)]],
       'Read each archive against more than one probability. Compare the two pointers.',
       'For n records with a shared mark chance p, the expected count is np. It may be fractional even though each possible count is a whole number. The comparison uses a fixed observed total.');},
   N('Ten independent shells each have a 25% mark chance. Expected count?',2.5,'shells',
     'The long-run mean is ten times one quarter.','An average may be fractional.'),
   (i,rev)=>{const n=6+i,p=25*(1+i%3),k=Math.floor(n/3);
     return story(`An archive contains ${n} fictional records. A model assigns a ${p}% band chance to each. ${rev?'The observed count is '+k+'. Compare it with the mean.':'Predict the long-run average count per archive.'}`,
       N(rev?'Observed minus expected?':'Expected band count?',rev?k-n*p/100:n*p/100,'shells',
         'Multiply the number of records by the individual probability. Keep the sign when comparing with an observation.','Use a fraction of one for the probability.'),expectation(i));},
   ({intro,k,u,m})=>countLine(intro?12:m.n,intro?.5:m.p,intro?[3,5,6,8][k]:m.k,u),({x})=>stepDrag('size',3,x));

 const combinations=(n,k)=>seq(k).reduce((v,i)=>v*(n-i)/(i+1),1);
 const binom=(n,k,p)=>combinations(n,k)*p**k*(1-p)**(n-k);
 const sampling=i=>Q(i,'Does a single family that departs from an expected ratio automatically refute the model?',
   'No, several counts can have positive probability.','Yes, ratios must repeat in every small family.','Yes, random outcomes alternate exactly.',
   'Independent outcomes can cluster. A small family can be unrepresentative even under a correct model.','Ask whether the observed count is impossible or simply different.');
 run(34,'The unusual family','Weigh an observed sibling count by including all orders that can generate it.',
   Q(1,'Two independent shells each have a 50% band chance. How many ordered records have just one band?',
     'Two','One','Four','Either position could have the only band.','Track first and second positions.'),sampling(0),
   [range('count','Banded out of four',[0,1,2,3,4]),sel('chance','Model chance',['50%','25%','75%'])],
   [T('Select exactly two bands.',{count:2,chance:0}),T('Select four bands.',{count:4,chance:0}),T('Compare four with a 75% chance each.',{count:4,chance:2})],
   v=>{const k=v.count||0,p=pick(v,'chance',[.5,.25,.75]);
     return lab({k,p},[['Family size',4],['Expected count',4*p],['Orders giving this count',combinations(4,k)],['Chance of selected count',freq(binom(4,k,p))]],
       'Move the bracket to compare the center and tails. Now compare two proposed probabilities.',
       'Within the fictional family assume independent observations at a common probability p. For k bands out of four, every matching order weighs pᵏ(1−p)⁴⁻ᵏ. The five order counts are 1, 4, 6, 4 and 1. Add the matching orders.');},
   N('Exactly one band in two independent, equally likely band or plain records. Percent probability?',50,'%',
     'Two of the four equally likely orders contain one of each.','Include either birth order.'),
   (i,rev)=>{const n=3+i%6,k=i%2?1:2,p=fmt(.2+Math.floor(i/6)*.003),mult=combinations(n,k),single=fmt(100*p**k*(1-p)**(n-k));
     return story(`In a small family model, ${n} independent records each have a ${fmt(p*100)}% band chance. Consider exactly ${k} ${k===1?'band':'bands'}. ${rev?'One matching order has a rounded probability of '+single+'%. Treat this rounded value as given.':'Count the matching orders before weighting them.'}`,
       N(rev?'Total percent using the supplied rounded probability?':'How many matching orders?',rev?fmt(mult*single):mult,rev?'%':'orders',
         'A single band has n possible positions. Two bands have n(n−1)/2 position pairs. Each matching order has the same probability.','Count arrangements with the requested number of marks.'),sampling(i));},
   ({intro,k,u,m})=>{const p=intro?.5:m.p,b=intro?[4,3,2,4][k]:m.k;
     return guide(400,53,'Family of four    ·    chance '+freq(p))+line([70,329],[730,329],white,3)+
       series(5,j=>{const x=136+132*j,h=468*binom(4,j,p)*u;
         return bar(x-36,329-h,72,Math.max(.3,h),j===b?amber:aqua)+guide(x,368,j,j===b?amber:white)+
           (j===b?panel(x-51,90,102,290,white,'none'):'');})+guide(400,426,'Number banded',amber);
   },({x})=>stepDrag('count',5,x,.17,.83));


 // 4 · Alternative models. A visible feature need not follow simple dominance.
 const codominance=i=>Q(i,'Which evidence distinguishes codominance from an intermediate appearance?',
   'Both original marks remain separately recognizable.','A single blended shade replaces both marks.','Only one original mark appears.',
   'Codominance means that both contributions are apparent in the mixed pair. A distinct intermediate appearance would support a different account.','Check whether both features can be identified.');
 run(41,'Two signatures','Distinguish two separately visible contributions from masking or an intermediate appearance.',
   Q(1,'One version produces a band, another produces spots. Under codominance the mixed pair would show…',
     'Both markings','Only the more frequent marking','Always a plain shell',
     'Both contributions are expressed in the example.','Check each mark independently.'),codominance(0),
   [sel('pair','One locus',['UU','UV','VV']),sel('rule','Story',['Both expressed','U masks V'])],
   [T('Inspect the mixed pair with both expressed.',{pair:1,rule:0}),T('Compare a masking rule.',{pair:1,rule:1}),T('Compare VV under that rule.',{pair:2,rule:1})],
   v=>{const j=v.pair||0,r=v.rule||0,b=j<2,s=j===2||j===1&&!r;
     return lab({j,r,b,s},[['Pair',['UU','UV','VV'][j]],['Band',b?'Present':'Absent'],['Spots',s?'Present':'Absent'],['Visible marks',Number(b)+Number(s)]],
       'Use the same UV pair under both proposed stories. Compare it with both reference shells.',
       'At this single fictional locus, U gives a band and V gives spots. Under codominance, UV shows both distinct features. In the alternative, U masks the effect of V in UV.');},
   Q(0,'A mixed pair has distinct spots and a distinct band. Which stated rule fits?',
     'Both expressed','Band masks spots','Spots mask band','Neither original mark disappears.','Read both symbols.'),
   (i,rev)=>{const a=i+4,b=2+i%4,c=3+i%5;
     return story(`An archive contains ${a} UU, ${b} UV and ${c} VV. U gives a band and V gives spots. ${rev?'In UV the band masks spots.':'In UV both markings remain visible.'}`,
       N('Shells with visible spots?',rev?c:c+b,'shells','VV always shows spots. Include UV only when both are expressed.','Use the stated rule for UV.'),
       yes(i,'Is the UV record consistent with codominance of these marks?',!rev,'Both distinct marks must remain recognizable for this codominance account.','Compare UV with the two references.'),codominance(i));},
   ({intro,k,u,m})=>{
     const j=intro?[0,2,1,1][k]:m.j,r=intro?0:m.r;
     return guide(400,50,r?'U masks V':'Both contributions visible in UV')+
       shell(400,201,1.58,j<2,j===2||j===1&&!r,u)+pairIcon(400,358,['UU','UV','VV'][j]);
   });

 const additive=i=>Q(i,'Can the same total arise from different additive records?',
   'Yes, contributions can offset.','No, the total fixes every contributing position.','Only when there is a single possible record.',
   'A sum can be identical across multiple combinations of contributors.','Try exchanging contributions of equal weight.');
 const countLocus=(id,which)=>range(id,'Contributing copies at '+which,[0,1,2]);
 const scoreScale=(x,y,total)=>series(4,i=>panel(x+38*i,y,29,34,i<total?amber:edge,i<total?'@brass':navy,6));
 run(42,'Several small contributions','Read a two-locus additive score and identify combinations that the score cannot distinguish.',
   Q(1,'A mark depends on two separate inherited positions. Which description fits?',
     'A polygenic trait','A single allele by definition','A trait with no inherited contribution',
     'More than one locus contributes in this model.','Count the distinct positions.'),additive(0),
   [countLocus('one','locus one'),countLocus('two','locus two')],
   [T('Set locus one to two copies.',{one:2,two:0}),T('Keep the total by selecting one at each.',{one:1,two:1}),T('Compare two at locus two only.',{one:0,two:2})],
   v=>{const a=v.one||0,b=v.two||0,total=a+b;
     return lab({a,b,total},[['Contributions',a+' and '+b],['Brightness score',10+2*total],['Compatible count pairs',3-Math.abs(total-2)]],
       'Match one score with several combinations. Compare the embossed score blocks below the shell.',
       'This fictional brightness index starts at 10. Each contributing copy at either of two distinct loci adds two. There are no interactions in this simplified model. Brightness is an index, not a measure of fitness.');},
   N('Baseline 10. One contributing copy at each of two loci adds two apiece. Score?',14,'points',
     'Two copies add four to the baseline.','Count contributions across both positions.'),
   (i,rev)=>{const x=10+i,y=2+2*(i%3),a=Math.floor(i/3)%3,b=i%3,total=x+y*(a+b);
     return story(`A two-locus score starts at ${x} points. Each contributing copy adds ${y}. Locus one contributes ${a} ${a===1?'copy':'copies'}. ${rev?'The total score is '+total+'.':'Locus two contributes '+b+' '+(b===1?'copy.':'copies.')}`,
       N(rev?'Contributing copies at locus two?':'Combined score?',rev?b:total,rev?'copies':'points',
         'Subtract the baseline before recovering a count. Both positions use equal weights.','Account for the known locus first.'),additive(i));},
   ({intro,k,u,m})=>{
     const a=intro?[0,1,2,1][k]:m.a,b=intro?[1,1,0,2][k]:m.b;
     return guide(400,55,'Additive brightness score')+shell(400,208,1.45,false,false,u,a+b)+
       guide(127,166,'Locus 1',aqua)+guide(127,221,a,aqua)+guide(673,166,'Locus 2',amber)+guide(673,221,b,amber)+
       scoreScale(329,344,a+b)+guide(400,425,10+2*(a+b)+' points',amber);
   });

 const settingRule=i=>Q(i,'Why compare the same inherited record in different surroundings?',
   'It holds the recorded alleles fixed.','It rules out every other possible influence.','It makes environmental variation inherited.',
   'The comparison removes one difference. An observational comparison may still differ in other ways.','Ask which factor is held constant.');
 function coast(x,y,w,warm,u){
   const c=warm?amber:aqua;
   return plate(x,y,w,195)+fade(circle([x+w-61,y+51],30,c,c),.8)+
     series(3,j=>curve(55,t=>[x+14+(w-28)*t,y+129+17*j+6*sin(670*t+130*u+j*44)],j===1?white:c,4));
 }
 run(43,'Two shores','Compare appearance across contexts for a fixed inherited record in a fictional model.',
   Q(1,'Can the same genotype have different phenotypes in different surroundings?',
     'Yes','No','Only if the copy count changes',
     'An environmental contribution can change the expressed trait.','Separate the observed result from the record.'),settingRule(1),
   [range('record','Inherited record',['A','B','C']),sel('shore','Second setting',['Same cove','Bright flats','Cloudy bay'])],
   [T('Compare bright flats with the first cove.',{record:0,shore:1}),T('Keep both shores fixed and inspect B.',{record:1,shore:1}),T('Compare B at the cloudy bay.',{record:1,shore:2})],
   v=>{const g=v.record||0,j=v.shore||0,a=12+2*g,d=pick(v,'shore',[0,2,-2]);
     return lab({g,j,a,d},[['Record','ABC'[g]],['Cove score',a],['Other record score',a+d],['Difference',d]],
       'Hold the record letter fixed while comparing the shores. Check whether the difference changes with the letter.',
       'The invented score adds a shore offset to the inherited contribution. The model stipulates a fixed effect for each shore. A similar association in an observational archive alone would not establish the cause.');},
   N('One record has score 14 in the cove and 12 at the bay. Bay minus cove?',-2,'points',
     'Compare scores in the specified order.','Keep the record fixed.'),
   (i,rev)=>{const x=12+i,d=1+i%4,y=x+5;
     return story(`The same fictional record scores ${x} in a cove and ${x+d} on a flat. A second record scores ${y} in the cove. Assume the same additive shore effect for both. ${rev?'Predict the missing flat score.':'Find the flat offset.'}`,
       N(rev?'Second record on the flat?':'Flat minus cove for the first record?',rev?y+d:d,'points',
         'Under this additive model the difference between shores is fixed.','Compute the first within-record difference.'),settingRule(i));},
   ({intro,k,u,m})=>{
     const g=intro?k<2?0:1:m.g,d=intro?2:m.d;
     return [66,421].map((x,j)=>{const a=12+2*g+(j?d:0);
       return guide(x+156,59,['Cove',d===2?'Flats':d<0?'Bay':'Cove'][j])+coast(x,93,312,j&&d===2,u)+
         shell(x+149,239,.87,false,false,u,(a-10)/2)+guide(x+156,368,'Record '+'ABC'[g]+'   ·   '+a);}).join('');
   },({x})=>stepDrag('record',3,x));

 const underdetermined=i=>Q(i,'If a continuous range is compatible with a model, what remains uncertain?',
   'Other models may also fit.','Every underlying contribution is known.','The shape proves that surroundings have no effect.',
   'An observation can reject an incompatible model without making the remaining account unique in nature.','Separate compatibility from proof.');
 const modelFit=['Two-point only','Range only','Both models'];
 run(44,'The color ladder','Use intermediate observations to compare a two-point prediction with an additive range.',
   Q(0,'One model predicts only scores 10 and 18, with no measurement error. What does an observed 14 do?',
     'Rules out the exact two-point model.','Proves the number of loci.','Confirms endpoints are the only values.',
     'Fourteen is absent from the allowed set.','Compare the observation with the whole set.'),underdetermined(0),
   [range('reading','Observed score',[10,12.5,14,16.5,18]),sel('model','Predictions',['Two exact points','Additive range'])],
   [T('Check an intermediate score.',{reading:1,model:0}),T('Compare the additive range.',{reading:1,model:1}),T('Check the upper endpoint.',{reading:4,model:1})],
   v=>{const r=pick(v,'reading',[10,12.5,14,16.5,18]),j=v.model||0,compatible=j||r===10||r===18;
     return lab({r,j},[['Observed',r],['Predicted set',j?'All values from 9 to 19':'10 and 18 only'],['Compatible?',compatible?'Yes':'No']],
       'Place the white diamond at different observed scores. Compare which proposed sets contain it.',
       'Two exact appearances give just 10 and 18. Four additive copies can give 10, 12, 14, 16 or 18. A continuous shore offset between −1 and +1 fills the gaps. This illustration assumes exact readings.');},
   Q(1,'Exact score 12.5. Which candidates allow it?',modelFit[1],modelFit[0],modelFit[2],
     'The additive range spans 9 to 19. The exact pair misses all interior values.','Check each permitted set.'),
   (i,rev)=>{const x=7+i,y=x+8-2*(i%3),d=i%2?2.5:i%4?y-x:0,r=x+d;
     return story(`One model permits only scores ${x} and ${y}. A second permits every score ${rev?'within one point of any of five values equally spaced from '+x+' to '+y:'from '+(x-1)+' through '+(y+1)}. The exact reading is ${r}.`,
       select(i,'Which models remain compatible?',d===2.5?modelFit[1]:modelFit[2],modelFit,
         'Adjacent central scores in the second model are at most two points apart. The allowed one-point offsets cover every gap. The first model allows only its endpoints.','Check whether the exact value is an endpoint.'),
       ...(rev?[N('Width of the full continuous range?',y-x+2,'points','Include the extra point at each end.','Subtract the bottom from the top.')]:[]),underdetermined(i));},
   ({intro,k,u,m})=>{
     const j=intro?k>1:m.j,r=intro?10+8*u:m.r,x=a=>90+62*(a-9);
     return guide(400,53,j?'Additive range':'Two exact scores')+series(5,i=>shell(x(10+2*i),168,.51,false,false,u,i))+
       line([90,282],[710,282],edge,5)+(j?line([90,282],[710,282],aqua,18):point([x(10),282])+point([x(18),282]))+
       mark([x(r),282],white)+arrow([x(r),358],[x(r),306],white)+guide(90,329,9)+guide(710,329,19)+guide(400,420,'Observed   '+tenth(r),amber);
   },({x})=>{
     const values=[10,12.5,14,16.5,18],a=9+(x*800-90)/62;
     return {id:'reading',value:values.reduce((b,z,j)=>Math.abs(z-a)<Math.abs(values[b]-a)?j:b,0)};
   });


 // 5 · Pedigrees here record fictional patterns only. Evaluate logical
 // compatibility under explicit assumptions, never individual risk.
 const treeRule=i=>Q(i,'What does a blank observation in a family record mean?',
   'The appearance is unknown.','The shell was definitely plain.','The shell certainly had a band.',
   'Missing evidence leaves the compatible possibilities open.','A question mark is a missing entry.');
 const possibleParent=['BB only','Bb only','BB or Bb'];
 function familyArchive(a,b,t){
   const pts=[[150,89],[348,89],[250,220],[573,220],[411,345]];
   const joins=series(2,j=>{
     const [l,r,d]=pts.slice(j*2,j*2+3),p=mix(l,r,.5);
     return line(l,r,white,4)+line(p,d,white,4)+point(mix(p,d,t),amber);
   });
   return joins+pts.map(([x,y],i)=>i===4&&b===2?badge([x,y],'?',white,36):
      shell(x,y,.61,[true,a===0,true,false,b===0][i],false,t)).join('')+
     guide(590,95,'Generation 1',aqua)+guide(101,229,'2',aqua)+guide(101,354,'3',aqua)+guide(400,428,'Band or plain   ·   ? unknown');
 }
 run(51,'An incomplete tree','Find what a family record establishes about a banded individual between two generations.',
   Q(1,'A banded shell has a plain bb parent. If either B gives a band, what must the shell carry?',
     'Bb','BB','bb','It inherits b from the plain parent and needs B to show the band.','Trace the copy supplied by the plain parent.'),treeRule(1),
   [sel('elder','Right grandparent',['Banded','Plain']),sel('young','Grandchild',['Banded','Plain','Unknown'])],
   [T('Hide the youngest observation.',{elder:0,young:2}),T('Replace the missing entry with plain.',{elder:0,young:1}),T('Hide it again and use a plain grandparent.',{elder:1,young:2})],
   v=>{const a=v.elder||0,b=v.young||0;
     return lab({a,b},[['Generation 2, left','Banded'],['Generation 2, right','Plain bb'],['Youngest appearance',['Banded','Plain','Unknown'][b]],['Possible pairs for left parent',a||b===1?possibleParent[1]:possibleParent[2]]],
       'Follow the vertical lines through the three generations. Focus on the banded shell at left in generation two.',
       singleRule+noChange+'A plain parent must contribute b. A plain child requires a b from each parent. Either observation can identify a mixed pair in the banded individual.');},
   Q(1,'A banded parent has a plain child. Under the dominant band rule, the parent must be…',possibleParent[1],possibleParent[0],possibleParent[2],
     'The parent shows a band and contributed b.','Apply both observations.'),
   (i,rev)=>{const n=4+i,x=i%4===1,h=i%2&&!(rev&&x)?1+i%3:0;
     return story(`In this fictional species a band appears with at least one B. A banded individual has ${rev?(x?'a plain parent':'two banded parents'):'no recorded parents'} and a plain partner. Among ${n} children, ${n-h} are banded and the rest are plain. Assume complete expression and no new variants.`,
       select(i,'Which pairs remain possible for the banded individual?',h||(rev&&x)?possibleParent[1]:possibleParent[2],possibleParent,
         'A plain parent or a plain child forces a b in the banded record. Without either observation BB and Bb remain possible.','Focus on relatives who must transmit b or inherit it.'),treeRule(i));},
   ({intro,k,u,m})=>familyArchive(intro?k===3?1:0:m.a,intro?[0,1,2,2][k]:m.b,u));

 const correlation=i=>Q(i,'Does an excess of paired labels establish its cause on its own?',
   'No, sampling and grouping can matter.','Yes, it proves the precise locations.','Yes, independence requires an identical observed count every time.',
   'Association is evidence to weigh. Population structure and sampling can also create a pattern.','Separate a pattern from a mechanism.');
 const pairingNames=['Fewer than expected','As expected','More than expected'];
 run(52,'Labels that travel together','Compare paired records with an independent reference while leaving their cause open.',
   Q(0,'Can nearby inherited positions on the same chromosome tend to travel together?',
     'Yes, they may be linked.','No, positions are always independent.','Yes, so every observed association proves linkage.',
     'Linked positions can be inherited together more often than independent assortment predicts.','Think about whether the positions share a chromosome.'),correlation(0),
   [range('pair','Archive',['A','B','C']),sel('total','Records',[40,80])],
   [T('Compare archive B with A.',{pair:1,total:0}),T('Compare C.',{pair:2,total:0}),T('Compare the larger C archive.',{pair:2,total:1})],
   v=>{const n=v.total?80:40,a=n*pick(v,'pair',[.25,.1,.4]),b=n/2-a;
     return lab({n,a,b},[['Records',n],['BS, Bs, bS, bs',[a,b,b,a].join(', ')],['BS under independence',n/4],['BS observed',a]],
       'Each individual letter has a half share. Compare BS with the independent prediction.',
       'The archive lists pairs of inherited labels. Independent choices with equal shares give a quarter in each group on average. Linkage means that nearby positions on one chromosome can tend to travel together. An association alone does not establish linkage or a precise distance.');},
   N('Eighty records. B and S each have half share. Expected BS count under independence?',20,'records',
     'Half times half is a quarter.','Multiply the number of records by the joint probability.'),
   (i,rev)=>{const x=4+i,p=x+[0,2,-2][i%3],y=2*x-p;
     return story(`Among ${4*x} recorded pairs each letter has half share. ${rev?'There are '+y+' Bs records. The only B combinations are BS and Bs.':'The BS count is '+p+'.'} Compare BS to independent assignment.`,
       N(rev?'Observed BS count?':'Expected BS under independence?',rev?p:x,'records',
         'All B labels together form half the archive. Independent BS accounts for one quarter in expectation.','Separate observed and expected counts.'),
       select(i,'Observed BS compared with independent expectation?',pairingNames[1+Math.sign(p-x)],pairingNames,
         'Compare the observed BS count with one quarter of the archive.','Both marginal shares are one half.'),correlation(i));},
   ({intro,k,u,m})=>{
     const n=intro?40:m.n,a=intro?[16,10,16,4][k]:m.a,b=n/2-a;
     return guide(400,50,n+' records   ·   dashed expectation')+series(4,j=>{
       const x=133+178*j,h=[a,b,b,a][j]/n*557*u;
       return bar(x-46,338-h,92,Math.max(.1,h),j===0||j===3?amber:aqua)+guide(x,394,['BS','Bs','bS','bs'][j]);})+
       guideLine([74,338-557/4],[726,338-557/4]);
   },({x})=>stepDrag('pair',3,x));

 const penetrance=i=>Q(i,'Which denominator estimates penetrance of a mark for a particular genotype?',
   'All observed shells with that genotype','Only the marked shells','All shells regardless of genotype',
   'Penetrance is the fraction displaying the trait among those carrying the specified genotype under stated conditions.','First identify the eligible group.');
 run(53,'Marks that stay hidden','Estimate how often a trait appears among shells sharing a recorded genotype.',
   Q(1,'The same pair is recorded in several shells but only some have the expected mark. What could fit?',
     'Incomplete penetrance','Complete expression with no other differences','Proof that a hidden copy was lost',
     'A genotype need not always produce an observed mark.','Check how often the mark appears in the eligible group.'),penetrance(1),
   [range('shown','Marked among eight Bb',[2,4,6,8]),sel('others','Other records',['Four','Eight'])],
   [T('Inspect four marked Bb.',{shown:1,others:0}),T('Increase the other records.',{shown:1,others:1}),T('Inspect eight marked Bb.',{shown:3,others:1})],
   v=>{const x=2*(1+(v.shown||0)),n=v.others?8:4;
     return lab({x,n},[['Total records',8+n],['Bb records',8],['Marked among Bb',x],['Observed penetrance',freq(x/8)]],
       'Inspect the eight highlighted Bb records. Does the estimate change if the unrelated group grows?',
       'In this alternative model, Bb does not guarantee a band. Estimate penetrance using only Bb records with observed outcomes. A sample fraction is uncertain. It does not specify the reason a band is absent.');},
   N('Six of eight Bb shells show the mark. Estimated penetrance in percent?',75,'%',
     'Divide the six by the eight carrying the recorded pair.','Use only eligible records.'),
   (i,rev)=>{const m=3+i,n=5*m,h=(i%4+1)*m;
     return story(`Of ${n+8} fictional shells, ${n} have the specified genotype. ${rev?(n-h)+' of those lack the band.':h+' of those show the band.'} All records are complete.`,
       N('Estimated penetrance as a percent?',100*h/n,'%',
         'Divide the number displaying the band among the eligible records by all eligible records.','Convert an absence count to a presence count if necessary.'),penetrance(i));},
   ({intro,k,u,m})=>{
     const h=intro?[2,4,6,6][k]:m.x,n=intro?4:m.n;
     const row=(count,y,visible)=>series(count,j=>shell(99+j*86,y,.36,j<visible,false,u));
     return guide(400,53,'Eligible    ·    Bb',aqua)+plate(37,80,726,119,aqua)+row(8,142,h)+
       guide(400,261,'Other pairs',white)+fade(row(n,341,0),.44);
   },({x})=>stepDrag('shown',4,x));

 const families=[[true,false,true],[true,true,false],[false,false,true],[false,true,false]];
 const rules=['Dominant only','Recessive only','Both rules'];
 const discriminate=i=>Q(i,'What could exclude a proposed inheritance rule under these assumptions?',
   'A correctly recorded family impossible under that rule','One unusual but possible family','Failure to observe an uncommon outcome in a small group',
   'An impossible record contradicts the model with the stated assumptions. A rare event may still occur.','Separate possibility from probability.');
 const compatibleFamily=(a,b,c)=>a!==b||a===c?rules[2]:a?rules[0]:rules[1];
 run(54,'The deciding family','Test alternative band rules across families with different visible records.',
   Q(0,'Two plain parents have a banded child. If the band is dominant and always expressed, can that rule fit?',
     'No','Yes','Only if the band is rare in the archive',
     'In that model both plain parents lack the band version.','Assume a single locus and no new variants.'),discriminate(1),
   [range('family','Archived family',['A','B','C','D']),sel('rule','Test band rule',['Dominant','Recessive'])],
   [T('Read family B with a dominant band.',{family:1,rule:0}),T('Retest B with a recessive band.',{family:1,rule:1}),T('Inspect family C with that rule.',{family:2,rule:1})],
   v=>{const j=v.family||0,s=v.rule||0,[a,b,c]=families[j],fits=compatibleFamily(a,b,c);
     return lab({j,s,a,b,c},[['Parent patterns',[a,b].map(x=>x?'Band':'Plain').join(' and ')],['Child',c?'Band':'Plain'],['Tested rule',s?'Recessive':'Dominant'],['Can it fit?',fits===rules[2]||fits===rules[s]?'Yes':'No']],
       'Use the same family for both hypotheses. Find a family that rules out each story.',
       noChange+'In one story a band requires at least one B. In the other it requires two. Two plain parents cannot give a band under the first story. Two banded parents cannot give a plain child under the second. A mixed parent pattern alone permits either story.');},
   Q(1,'Two banded parents have one plain child. Which rule can fit here?',rules[0],rules[1],rules[2],
     'Mixed pairs can both show a dominant band and pass on the plain version.','Test the recessive story first.'),
   (i,rev)=>{const n=2+i,j=i%3,[a,b,c]=families[j];
     const word=x=>x?'banded':'plain';
     return story(`In ${n} families, one parent is banded and one plain. In the next family, parent A is ${word(a)}, parent B is ${word(b)} and their child is ${word(c)}. Test a dominant band against a recessive band. ${noChange}${rev?'Also consider a second family with two plain parents and a banded child.':'Focus on the new family.'}`,
       select(i,'Which rules permit the first new family?',compatibleFamily(a,b,c),rules,'Try all possible hidden pairs for the parents. A band needs one copy under dominance and two under recessiveness.','Compare what each parent must carry.'),
       N('Across the entire archive, how many families fit both rules individually?',n+Number(a!==b),'families',
         'The mixed-parent records allow either rule. Count all families with that property, including any new one.','A decisive family fits only one rule.'),
       ...(rev?[yes(i,'Does at least one single rule explain both new families?',j!==1,
         'The second family excludes the dominant rule. A single explanation survives only if the first family allows the recessive rule.','Intersect the compatible rule sets.')]:[]),discriminate(i));},
   ({intro,k,u,m})=>{
     const j=intro?[0,1,2,1][k]:m.j;
     return family(...families[j],u)+guide(400,50,intro?'Record '+'ABCD'[j]:(m.s?'Band with two B copies':'Band with at least one B'),amber);
   },({x})=>stepDrag('family',4,x));


 // 6 · Population-level quantities. Variance is in squared units. Every
 // numerical partition stipulates no covariance and no omitted terms.
 const varianceNote='Use a simplified population model with independent genetic and environmental contributions, no interaction and no other variance terms. ';
 const varianceRule=i=>Q(i,'Why can the variance components be added directly in this example?',
   'Their covariance is zero under the model.','All scores are identical.','Every inherited effect is dominant.',
   'The variance of a sum includes twice the covariance. It vanishes under the specified independence assumption.','Check which cross term is absent.');
 const context=i=>Q(i,'What does a broad-sense heritability estimate refer to?',
   'Variation among individuals in a specified population and setting','The percentage of a single shell made by its genes','The probability of one exact future shade',
   'H² compares genetic variance with total phenotypic variance in a population. An individual score has no such variance partition.','Check the scale of the claim.');
 const varianceControls=()=>[range('genetic','Genetic variance',[2,4,8]),sel('setting','Environmental variance',[2,4,8])];
 const varianceRecord=v=>{const g=pick(v,'genetic',[2,4,8]),e=pick(v,'setting',[2,4,8]);return {g,e,t:g+e,h:g/(g+e)};};
 function stack(x,y,w,g,e,u){
   const a=w*g/(g+e),b=w-a;
   return panel(x,y,w,52,edge,navy)+bar(x,y,a*u,52,aqua)+bar(x+a*u,y,b*u,52,amber)+
     series(5,i=>line([x+(a+(i+.4)*b/5)*u,y+14],[x+(a+(i+.4)*b/5)*u,y+39],navy,3));
 }
 run(61,'Variation in brightness','Read a variance partition for fictional shell brightness under explicit independence assumptions.',
   Q(1,'Two independent contributions to a score vary. Which quantities can be added to get total variance here?',
     'Their variances','Their standard deviations in every case','Their percentages of a particular shell',
     'Independent contributions have zero covariance.','Keep squared units distinct from ordinary score units.'),varianceRule(0),
   varianceControls(),
   [T('Raise only genetic variance to four.',{genetic:1,setting:0}),T('Match it with environmental variance four.',{genetic:1,setting:1}),T('Compare environmental variance eight.',{genetic:1,setting:2})],
   v=>{const m=varianceRecord(v);
     return lab(m,[['Genetic variance',m.g+' points²'],['Environmental variance',m.e+' points²'],['Total variance',m.t+' points²'],['Standard deviation',fmt(Math.sqrt(m.t))+' points']],
       'Read the two bar lengths and the combined bar. Compare the units of the last two rows.',
       varianceNote+'Variance summarizes squared departures from the mean. In this model the total is VG + VE. The standard deviation is the square root of that total.');},
   N('Independent variance contributions 4 and 8 points². Total variance?',12,'points²',
     'Add the two variances.','Keep squared units.'),
   (i,rev)=>{const g=3+i,e=2+i%6;
     return story(`A shell population has genetic variance ${g} points². ${rev?'Total variance is '+(g+e)+' points².':'Environmental variance is '+e+' points².'} ${varianceNote}`,
       N(rev?'Environmental variance?':'Total variance?',rev?e:g+e,'points²',
         'The two components add under the stated assumptions. Subtract a known contribution to recover the missing one.','Do not add standard deviations.'),varianceRule(i));},
   ({intro,k,u,m})=>{const g=intro?4:m.g,e=intro?[2,4,8,4][k]:m.e;
     return guide(400,52,'Contributions   ·   points²')+guide(113,138,'Genetic',aqua)+guide(113,233,'Setting',amber)+guide(113,328,'Total')+
       bar(212,101,31*g*u,52,aqua)+bar(212,196,31*e*u,52,amber)+stack(212,291,31*(g+e),g,e,u)+guide(400,417,'Independent components');
   },({x})=>stepDrag('genetic',3,x));

 run(62,'A fraction with a context','Compare broad-sense heritability across populations with different amounts of environmental variation.',
   Q(1,'With genetic variance fixed, can additional environmental variance reduce broad-sense heritability?',
     'Yes','No','Only if all shell marks vanish',
     'The numerator stays fixed while the denominator grows.','Compare ratios using each population’s total.'),context(1),
   varianceControls(),
   [T('Hold genetic variance at four in both populations.',{genetic:1,setting:0}),T('Match their settings.',{genetic:1,setting:1}),T('Increase environmental variation in B.',{genetic:1,setting:2})],
   v=>{const m=varianceRecord(v);
     return lab(m,[['Genetic variance in both',m.g],['Environmental variance, A and B','4 and '+m.e],['H² for A',freq(m.g/(4+m.g))],['H² for B',freq(m.h)]],
       'Both bars span one whole population variance. Compare the cyan fraction as you vary the setting.',
       varianceNote+'Broad-sense heritability H² = VG / VP. All genetic variation enters the numerator here. A changed population or setting can change this ratio. It does not divide a single score into causal percentages.');},
   N('Genetic variance 4, total variance 10 points². H² expressed as a percent?',40,'%',
     'Four tenths of the population variance is genetic under this model.','Use total variance in the denominator.'),
   (i,rev)=>{const u=i+2,g=(1+i%4)*u,t=10*u;
     return story(`Population A has genetic variance ${g} and total variance ${t} in squared score units. Population B has the same genetic variance ${rev?'and twice the total variance':'and half the total variance'}. ${varianceNote}`,
       N('H² in B, as a percent?',100*g/(rev?2*t:t/2),'%',
         'Use the total variance in B. Keep the numerator fixed.','Identify which population the question asks about.'),
       yes(i,'Is H² higher in B?',!rev,'With the same numerator, the smaller denominator gives a larger fraction.','Compare the totals first.'),context(i));},
   ({intro,k,u,m})=>{
     const g=intro?4:m.g,e=intro?[4,8,2,8][k]:m.e;
     return guide(400,49,'Genetic variation   ·   unstriped',aqua)+
       [4,e].map((x,j)=>guide(400,106+152*j,(j?'B':'A')+'   ·   '+g+' of '+(g+x))+
         stack(92,128+152*j,616,g,x,u)).join('')+guide(400,412,'Setting variation   ·   striped',amber);
   },({x})=>stepDrag('genetic',3,x));

 const confound=i=>Q(i,'Why can different shore distributions confuse a comparison of families?',
   'Shore and family can vary together.','A family mean always fixes every member’s score.','A larger sample eliminates every shared influence.',
   'If one family appears more often on a bright shore, the average compares different mixtures of settings. A within-shore comparison removes that difference alone.','Check whether both groups share the same contexts.');
 const sampleMix=(g,d)=>{const shore=[12,20],a=[.75,.5,.25][g],b=1-a;
   return {g,d,a,b,A:a*12+(1-a)*20,B:b*12+(1-b)*20+d,shore};};
 run(63,'Two families, two shores','Compare pooled and within-shore brightness differences to identify a confounding pattern.',
   Q(1,'Family B lives mostly on a brighter shore. Does a higher pooled mean by itself establish an inherited effect?',
     'No','Yes','Only if the means use the same units',
     'The difference could come from unequal representation at the two shores.','Check the within-shore records.'),confound(1),
   [range('mix','Cove shares A and B',['75% and 25%','50% and 50%','25% and 75%']),sel('gap','Within-shore B minus A',['0 points','+2 points'])],
   [T('Give the families equal cove shares.',{mix:1,gap:0}),T('Reverse their original shares.',{mix:2,gap:0}),T('Include a two-point difference within shores.',{mix:2,gap:1})],
   v=>{const m=sampleMix(v.mix||0,v.gap?2:0);
     return lab(m,[['Cove means A and B','12 and '+(12+m.d)],['Flat means A and B','20 and '+(20+m.d)],['Pooled means A and B',m.A+' and '+m.B],['Pooled B minus A',m.B-m.A]],
       'Reverse the cove shares without changing the shore means. Compare the pooled difference with the local differences.',
       'The pooled mean weights each shore mean by its share of the family records. Group differences at fixed shore still need interpretation. This observational archive cannot isolate all shared influences.');},
   N('Both families average 12 at the cove and 20 on the flat. B minus A within the flat?',0,'points',
     'Both local means are twenty.','Hold the shore fixed.'),
   (i,rev)=>{const c=5+i,f=c+8,d=i%3,w=i%2?25:75;
     return story(`Family A averages ${c} in the cove and ${f} on the flat. At each shore B minus A is ${d} ${d===1?'point':'points'}. The cove contains ${w}% of A records and ${100-w}% of B records. ${rev?'Compare the pooled family means.':'Compare B within the flat.'}`,
       N(rev?'Pooled mean B minus pooled mean A?':'B mean on the flat?',rev?d+(2*w/100-1)*8:f+d,'points',
         'Compute weighted means using the separate shares. Within a shore only the specified offset applies.','Use one family’s shares at a time.'),confound(i));},
   ({intro,k,u,m})=>{
     const q=intro?sampleMix(k<2?0:1,0):m;
     return guide(400,50,'Unstriped   cove   ·   striped   flat')+
       [q.a,q.b].map((a,j)=>guide(92,154+j*157,j?'B':'A')+stack(141,118+j*157,444,a,1-a,u)+
         guide(681,155+j*157,j?q.B:q.A,j?amber:aqua)).join('')+
       guide(400,418,'Shore shares and pooled means');
   },({x})=>stepDrag('mix',3,x));

 const scope=i=>Q(i,'Which interpretation can a population estimate support?',
   'A variance comparison within the stated population and conditions','A fixed individual inheritance percentage','A guarantee about another population',
   'The estimate describes variation between records under specific conditions. It gives neither an individual cause fraction nor a universal constant.','Distinguish a population statistic from a personal prediction.');
 run(64,'The misplaced prediction','Challenge a claim about one shell using the scope of a population variance estimate.',
   Q(1,'H² is 80% in a fictional collection. Does it follow that exactly 80% of one shell’s pattern was inherited?',
     'No','Yes','Only if the shell looks typical',
     'A ratio of population variances does not partition the causes of an individual pattern.','Identify what varied in the original study.'),scope(0),
   [range('report','Population report',['A','B','C']),sel('target','Apply it to',['Original population','One shell','Different shore'])],
   [T('Try the single-shell claim.',{report:0,target:1}),T('Compare another population report.',{report:1,target:1}),T('Test a different shore.',{report:1,target:2}),T('Return to the original population.',{report:1,target:0})],
   v=>{const g=pick(v,'report',[8,5,2]),j=v.target||0;
     return lab({g,j},[['Genetic variance',g],['Total variance',10],['H² in study',10*g+'%'],['Proposed scope',['Study variation','Single shell','Other shore'][j]],['Directly supported?',j?'No':'Yes']],
       'Keep the report fixed and change who or what it describes. Then compare another report.',
       varianceNote+'H² is the genetic share of total variation in the specified study. A different setting needs evidence about its own variation. An individual shell cannot be assigned an inherited percentage using this ratio.');},
   Q(0,'A new shore has no variance data. Which claim is defensible?',
     'Its H² is not established.','It inherits the first shore’s H².','Every shell has the same brightness.',
     'The estimate belongs to the measured population.','Check the sampling context.'),
   (i,rev)=>{const m=3+i,g=m*(1+i%4),total=5*m;
     return story(`A fictional report gives genetic variance ${g} and total variance ${total} in squared brightness units. ${rev?'A separate shore has the same genetic variance and twice the total. An observer applies the second ratio to one shell.':'An observer applies this ratio to one shell.'} Assume an independent two-component partition.`,
       N(rev?'H² for the second population, in percent?':'H² for the studied population, in percent?',100*g/(rev?2*total:total),'%',
         'Divide the genetic contribution by the total variance in the requested population.','Use the correct study denominator.'),
       Q(i,'What fails in the observer’s claim?',
         'A population variance ratio cannot apportion one shell’s score.','No collection can have a genetic variance.','Larger studies always produce a ratio of one.',
         'A statistic about variation among shells has been applied to a single outcome.','Ask what the numerator measures.'),scope(i));},
   ({intro,k,u,m})=>{
     const j=intro?[0,1,1,2][k]:m.j,g=intro?8:m.g;
     const target=j===1?shell(400,272,1.23,true,true,u):series(6,i=>shell(131+107*i,272,.47,i%2,i%3===0,u,i%5));
     return guide(400,47,'Study   ·   H² '+g*10+'%')+stack(105,75,590,g,10-g,u)+
       (j===2?fade(coast(52,160,696,true,u),.42):'')+target+
       guide(400,414,['Study population','One shell','Another shore'][j],amber);
   },({x})=>stepDrag('report',3,x));

})(typeof window==='undefined'?globalThis:window);
