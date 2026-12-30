/* Perception · U13-P01. Authored perception examples. No compiler, code evaluation or external input. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'Two gray tiles share a frame.|One value changes in the image file.|Hold the other value steady.|Which difference can the file establish?',
  12:'Light reaches a simplified sensor.|The signal grows with the input.|A limited sensor reaches its ceiling.|Can different inputs leave matching signals?',
  13:'Several observers describe the same patch.|Their reports need not match.|Group their choices by what they saw.|Which pattern appears in the reports?',
  14:'Look at the two central patches.|Their backgrounds provide different surroundings.|Inspect the stored values for each center.|Does appearance settle the physical question?',
  21:'A faint target appears in repeated trials.|The observer sometimes reports seeing it.|Compare the responses at stronger levels.|When does this record meet the criterion?',
  22:'Each pair contains two different patterns.|An observer chooses the stronger one.|Change the difference between the patterns.|Which gap reaches the target accuracy?',
  23:'A curve links several tested strengths.|Performance crosses a line between samples.|Trace the segment through that crossing.|What must we assume between observations?',
  24:'Two observers meet different targets.|We can compare a shared criterion.|Some levels were never tested.|Which threshold can this record support?',
  31:'A field of dots looks organized.|Narrow the gaps along one direction.|Equal spacing offers another possibility.|Which dots form the closest groups?',
  32:'One outline separates two regions.|The middle can become a figure.|The sides can take over instead.|Did the boundary itself move?',
  33:'Two shapes share the same view.|Part of one outline disappears.|Change which surface hides the other.|What does overlap suggest about depth?',
  34:'A wire frame floats in space.|One square seems closer than another.|Try taking the opposite square as near.|Which edges change their apparent depth?',
  41:'A light and sound mark one event.|Their recorded onsets can differ.|Slide one marker across the timeline.|Which pairs meet the timing rule?',
  42:'Two cues point across the sky.|They suggest slightly different directions.|Compare the gap with an alignment rule.|Which pairs could share a source?',
  43:'Two estimates point to different places.|One varies more across repeated observations.|Change how strongly each estimate counts.|Where does the combined estimate land?',
  44:'A sound disagrees with a visual cue.|First check whether they belong together.|Then compare their assigned reliabilities.|Which cue pulls harder here?',
  51:'A target appears on some trials.|Each report says yes or no.|Inspect trials where the target existed.|How many detections were missed?',
  52:'Some trials contain only background noise.|A target can still be reported.|Compare those reports with correct rejections.|Which trials belong in this rate?',
  53:'The evidence stays exactly the same.|The decision boundary moves instead.|Watch how many reports switch sides.|What changes besides successful detections?',
  54:'Higher hit rates look promising.|False alarms can rise alongside them.|Compare the separation of both distributions.|Did sensitivity or the decision rule change?',
  61:'The same signal follows different histories.|A prior pattern changes the response.|Check the baseline before comparing them.|Which difference survives the adjustment?',
  62:'An ambiguous shape follows a hint.|Another group sees a different hint.|Compare their choices about the shape.|What might have shifted besides appearance?',
  63:'A gray patch sits in context.|Two cues suggest different surface values.|Give each cue a different weight.|Where does their compromise fall?',
  64:'Both observers describe a brightness shift.|Two explanations predict different results.|Hold the patch fixed and change context.|Which explanation fits both comparisons?'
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
 const mix=(a,b,u)=>add(mul(a,1-u),mul(b,u));
 const fmt=x=>Math.round(x*10000+1e-10)/10000;
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const aqua='#79fbeb',amber='#ffcc71',white='#f1fcff',rose='#ffacbb',edge='#5f92b2',navy='#021427',glass='@pane';
 const p=v=>v.map(fmt).join(',');
 const line=(a,b,c=aqua,d=5,dash='none')=>`<path d="M${p(a)} L${p(b)}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const region=(points,c=aqua,fill=glass,d=4)=>`<path d="M${points.map(p).join(' L')} Z" fill="${fill}" stroke="${c}" stroke-width="${d}"/>`;
 const panel=(x,y,w,h,c=edge,fill=navy,r=13)=>`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${fill}" stroke="${c}" stroke-width="3" rx="${r}"/>`;
 const circle=([x,y],r,c=aqua,fill=navy,d=3)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" stroke="${c}" stroke-width="${d}" fill="${fill}"/>`;
 const label=(x,y,t,c=white,d=31)=>`<text x="${fmt(x)}" y="${fmt(y)}" font-size="${d}" fill="${c}" stroke="${navy}" stroke-width="5" paint-order="stroke" text-anchor="middle">${clean(t)}</text>`;
 const point=(a,c=aqua)=>circle(a,11,c)+circle(a,6,c,c,2);
 const mark=(a,c=amber)=>region([[-12,0],[0,12],[12,0],[0,-12]].map(t=>add(t,a)),c,navy)+circle(a,3,c,c);
 function arrow(a,b,c=aqua,width=6){
   const d=add(b,mul(a,-1)),length=Math.hypot(...d);
   if(length<5)return point(b,c);
   const v=mul(d,Math.min(20,length*.55)/length),base=add(b,mul(v,-1)),n=mul([-v[1],v[0]],.47);
   return line(a,base,c,width)+region([b,add(base,n),add(base,mul(n,-1))],c,c,2);
 }
 function stage(id,body){
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#133e63"/><stop offset="1" stop-color="#08152c"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!metal" x2=".08" y2="1"><stop stop-color="#e7f7ff"/><stop offset=".48" stop-color="#547d95"/><stop offset="1" stop-color="#0b2345"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    `;
   const field='<rect width="800" height="450" fill="@sky"/>'+
     '<path fill="none" stroke="#335778" stroke-width="2.4" d="'+
     seq(24).map(i=>'M'+(10+99*(i%8))+' '+(39+109*Math.floor(i/8))+'h.1m40 28h.1').join('')+'"/>';
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','pe'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#pe'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U13-P01-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Perception',lines:lines[n].split('|'),
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),
     draw({time=0,mode='intro',values={},data,motion=true}={}){
       const t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4)),intro=mode==='intro';
       const u=intro&&motion?Math.min(1,(t-k*4)/4):1;
       return stage(n,paint({intro,k,u,m:(data||mission.experiment(values)).model}));
     }};
 }

 const run=(n,title,goal,prediction,reason,controls,trials,experiment,guide,caseStudy,paint,drag)=>{
   city(n,{title,goal,prediction,reason,controls,trials,experiment,guide:[guide],
     transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true),paint,...(drag?{drag}:{})});
 };
 const stepDrag=(id,len,x,from=.1,to=.9)=>({id,value:Math.max(0,Math.min(len-1,Math.round((x-from)/(to-from)*(len-1))))});


 const select=(i,ask,key,keys,why,clue)=>Q(i,ask,key,...keys.filter(k=>k!==key),why,clue);
 const plate=(x,y,w,h,c=edge)=>panel(x,y,w,h,c,'#081d32',18)+panel(x+6,y+7,w-12,h-14,'#24425b','none',12);
 const guide=(x,y,t,c=white)=>label(x,y,t,c,29);


 const series=(n,f)=>seq(n).map(f).join('');
 const ivory='#ffe5b9',coral='#ff9882',violet='#ccaeff',jade='#89e5cc',sea='#48bee1';
 const pulse=(p,t,r=22,c=amber)=>circle(p,r+10*t,c,'none',3);

 const yesNo=x=>x?'Yes':'No';
 const choose=(i,prompt,keys,q,why,clue)=>select(i,prompt,keys[q],keys,why,clue);
 const plan=(n,title,goal,rule,pred,axes,trials,calculate,task,note,guideQ,caseStudy,paint,drag=false)=>{
   const [a,b]=axes;
   const controls=[range('a',a[0],a.slice(1)),sel('b',b[0],b.slice(1))];
   run(n,title,goal,pred,rule(1),controls,trials.map(([x,y,name])=>T(name,{a:x,b:y})),v=>{
     const a=v.a||0,b=v.b||0,[m,rows]=calculate(a,b);
     return lab({...m,a,b},rows,task,note);
   },guideQ,caseStudy,({intro,k,u,m})=>{
     const get=(a,b)=>({...calculate(a,b)[0],a,b});
     return paint(intro?get(...(k?trials[(k-1)%trials.length]:[0,0])):m,u,k,intro,get);
   },drag?({x})=>stepDrag('a',a.length-1,x):undefined);
 };


 // Small diagrams pair shape and color.
 const tag=(x,y,t,c=white)=>guide(x,y,t,c);
 const led=(p,u,c=amber)=>mark(p,c)+pulse(p,u,20,c);
 const tData=(a,b,x,c)=>[[1,0,a],[1,1,b],[x,1,c]];
 const path=(d,c=edge,fill='none',width=4)=>`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${width}"/>`;
 const cap=t=>tag(400,46,t,ivory);
 const foot=(s,intro)=>tag(400,417,intro?'Compare the records':s,amber);
 const ink='#183c60',ice='#96d6fa',apricot='#ffa273',orchid='#b79fe8';
 const invented='All responses are fictional. ';
 const given=(s,q)=>({...q,ask:s+' '+q.ask});
 const chooseSide=(i,q,n,x,why,hint)=>choose(i,q,n,x>0?0:x<0?1:2,why,hint);
 const rank=(i,ask,x,n=['A','B','Equal'])=>chooseSide(i,ask,n,x,'Compare corresponding quantities using the same reference and scale.','Include ties.');
 const gap=(ask,x,unit)=>N(ask,x,unit,'Subtract in the stated order with a consistent sign.','Check which quantity comes first.');
 const pct=(ask,x)=>N(ask,x,'%','Use the specified subset as denominator and multiply the fraction by one hundred.','Count the relevant trials first.');
 const counts=(ask,x)=>N(ask,x,'trials','Count only trials satisfying the stated condition.','Separate the two trial groups.');
 const idx=i=>i%3;
 const polarity=i=>i%2?1:-1;
 const scale=(x,y,w,n=8)=>line([x,y],[x+w,y],edge,4)+series(n+1,j=>line([x+j*w/n,y-10],[x+j*w/n,y+10],ice,3));
 const metric=(x,y,w,d,u,c=aqua)=>panel(x,y,w,45,ice,ink,6)+(d?panel(x+2,y+2,Math.max(w*d-4,1),41,c,c,3):'')+
   pulse([x+w*d*u,y+22],u,16,white);
 const twoBars=(p,q,u,n=['A','B'])=>plate(55,90,690,258)+metric(234,148,466,p,u)+metric(234,249,466,q,u,amber)+tag(147,180,n[0])+tag(147,281,n[1]);
 const gray=n=>'rgb('+n+','+n+','+n+')';
 const plane=(x,y,w,h,n)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${gray(n)}"/>`;
 const patches=(l,r,u,a=32,b=224)=>plane(70,93,300,260,a)+plane(430,93,300,260,b)+
   plane(158,161,124,124,l)+plane(518,161,124,124,r)+
   line([104+232*u,366],[137+232*u,366],aqua,5)+line([464+232*u,366],[497+232*u,366],amber,5);
 const sampled=(arr,u,c=aqua)=>{const v=(arr.length-1)*u,k=Math.min(arr.length-2,Math.floor(v));return path('M'+arr.map(p).join('L'),c,'none',6)+arr.map(x=>point(x,c)).join('')+led(mix(arr[k],arr[k+1],v-k),u);};
 const dots=(x,y,n,yes,u,c=aqua)=>series(n,j=>{
   const v=[x+j%10*44,y+Math.floor(j/10)*49];return j<yes?circle(v,13,c,c,3):mark(v,ice);
 })+pulse([x+396*u,y+24],u,20,white);

 // Actual center tiles have no filter, border, gradient, moving overlay or blended fill.
 const codeNote='A gray code from 0 to 255 sets equal red, green and blue components in this image. Code is a digital specification. Actual emitted luminance depends on the display and its settings. Perceived brightness is a judgment.';
 const codeRule=i=>Q(i,'What does comparing stored gray codes establish directly?','A difference or match in the image data','The precise light output of every screen','How bright every observer must find it',
   'The file specifies channel codes. Physical luminance needs calibration and appearance needs a report.','Separate code, light and experience.');
 const grayQ=(i,x)=>rank(i,'Which image center has the larger stored code?',x,['Left','Right','Equal']);
 plan(11,'Inside the pixel','Distinguish stored image values from emitted luminance and appearance.',codeRule,
   Q(0,'Two files give a pixel the same channel codes. What must match?','The stored channel values','Every display’s physical output','Every viewer’s judgment',
    'Codes can coincide across devices and conditions that render differently.','Think about what is in the file.'),
   [['Left center',96,128,160],['Right center',128,160]],tData('Match the center codes.','Raise the right code.',2,'Match at the higher value.'),
   (a,b)=>{const x=96+32*a,y=128+32*b;return [{x,y},[['Left code',x],['Right code',y],['Left minus right',x-y]]];},
   'Compare the file values for both centers. The two background codes stay fixed at sixty-four.',
   codeNote,given('Left code 130 and right code 125.',grayQ(1,5)),
   (i,r)=>{const x=45+i%133,v=Math.floor(i/133)+1,y=x+(idx(i)-1)*v,k=r?5:0;
    return story(`The left center uses gray code ${x}. The right stores ${y+k}. ${r?'Lower the right code by 5 before comparing.':'Both codes remain fixed.'} The display is uncalibrated.`,
      grayQ(i,x-y),gap('Left code minus final right code?',x-y,'code steps'),codeRule(i));},
   ({x,y},u,k,intro)=>cap('Image   ·   center codes')+patches(x,y,u,64,64)+foot(x+'    ·    '+y,intro));
 // Keep comparison labels and input rails outside both unfiltered samples.
 const pixel=bank['U13-P01-C01-T01'];
 pixel.instrument=({bar,paint,set})=>{
   bar.innerHTML='<p>Slide across either tile or tap it to change the gray. Try matching the centers by eye.</p>'+
     '<div class="fl-picks"><button type="button" data-tile="a">Change left</button><button type="button" data-tile="b">Change right</button>'+
     '<button type="button" data-mask>Hide codes</button></div><output></output>';
   const mask=bar.querySelector('[data-mask]');
   let values,hidden=false,id,anchor,shown;
   const count=id=>pixel.controls.find(c=>c.id===id).options.length;
   const next=id=>(values[id]+1)%count(id);
   function display(v){
     const {x,y}=pixel.experiment(v).model;
     const tile=(offset,name,n,id)=>{
       const left=offset+66,width=268,steps=count(id);
       return label(offset+200,52,name+(hidden?'':'   '+n),white,38)+
         plane(offset+30,80,340,274,64)+plane(offset+113,130,174,174,n)+
         line([left,402],[left+width,402],edge,6)+
         (hidden?arrow([left+width-33,402],[left+width,402],aqua)+arrow([left+33,402],[left,402],aqua):
           series(steps,i=>circle([left+width*i/(steps-1),402],v[id]===i?17:9,aqua,v[id]===i?aqua:navy,4)));
     };
     const note=hidden?'Reveal the file values to check your match.':
       x===y?'Same code in both tiles. Screen light still depends on the display.':
       (x>y?'Left':'Right')+' code is '+Math.abs(x-y)+' steps higher.';
     const title=hidden?'Two gray centers. Codes hidden.':'Left code '+x+'. Right code '+y+'.';
     paint(stage('tiles',tile(0,'Left',x,'a')+tile(400,'Right',y,'b')),title+' '+note,v===values?null:v);
     bar.querySelector('output').textContent=note;
   }
   let reopen=false;
   function table(){
     const readings=bar.closest('.fl-visual').querySelector('.fl-data:not(.fl-pin)');
     if(!readings)return;
     if(hidden){reopen=readings.open;readings.open=false}
     else if(reopen)readings.open=true;
   }
   mask.onclick=()=>{hidden=!hidden;mask.textContent=hidden?'Show codes':'Hide codes';table();display(values)};
   for(const btn of bar.querySelectorAll('[data-tile]'))btn.onclick=()=>set(btn.dataset.tile,next(btn.dataset.tile));
   const at=p=>Math.min(count(id)-1,Math.max(0,Math.round((800*p.x-(id==='a'?66:466))/268*(count(id)-1))));
   return {axis:'x',
     update(v){values=v;display(v)},
     start(p){
       if(p.y<.16)return false;
       id=p.x<.5?'a':'b';anchor=p.x;shown=values[id];return true;
     },
     move(p){
       if(Math.abs(p.x-anchor)<.035||shown===at(p))return;
       shown=at(p);display({...values,[id]:shown});
     },
     end(p){
       if(p.x<0||p.x>1||p.y<0||p.y>1)display(values);
       else set(id,Math.abs(p.x-anchor)<.035&&p.y<.8?next(id):at(p));
     },
     cancel(){display(values)},
     dispose(){if(hidden){hidden=false;table()}}
   };
 };
 const sensor=i=>Q(i,'Why can two inputs yield the same model output?',
   'The response can saturate','The original inputs must match','A larger input always gives zero',
   'After the output reaches the ceiling, it cannot distinguish additional intensity.','Look for the flat part of the response.');
 const output=v=>N('Model output?',v,'response units','Multiply by the gain and limit the result to the ceiling.','Check whether the cap matters.');
 plan(12,'A sensor ceiling','Explore how a bounded transformation loses input detail.',sensor,
   Q(0,'A sensor converts light into a signal. Does that measurement alone give a person’s perceptual report?',
    'No, a report requires a separate observation','Yes, the signal is the report','Yes, all sensors have human perception',
    'A sensory transformation is distinct from the subsequent perceptual judgment.','Identify what was measured.'),
   [['Input',3,6,9],['Gain',1,2]],tData('Increase input.','Double the gain.',2,'Keep increasing input.'),
   (a,b)=>{const x=3+3*a,y=Math.min(10,x*(1+b));return [{x,y},[['Input',x],['Gain',1+b],['Ceiling',10],['Response',y]]];},
   'Trace the rising response up to a ceiling. The diamond follows the selected input.',
   'This artificial sensor multiplies input by gain and clips output at ten. It illustrates transformation from stimulus to signal. Its numbers do not describe a particular receptor or person.',
   given('The gain is 2, input is 8 and the ceiling is 10.',output(10)),
   (i,r)=>{const x=i+7,n=2*x+idx(i)-1,y=r?3:0;
    return story(`A toy sensor has gain 2 and ceiling ${n}. Input is ${x+y} units. ${r?'Remove a 3 unit background before applying gain.':'No background correction is needed.'}`,
      output(Math.min(n,2*x)),choose(i,'Can a larger corrected input produce the same output?',['Yes','No','No ceiling is given'],2*x>=n?0:1,
      'A larger input gives the same output only when already at the ceiling.','Check for saturation.'),sensor(i));},
   ({x,y,b},u,k,intro)=>cap('Input '+x+'   ·   gain '+(1+b))+plate(105,90,589,266)+
    line([151,123],[654,123],amber,4,'10 8')+scale(151,319,500,10)+
    sampled(b?[[151,319],[401,123],[651,123]]:[[151,319],[651,123]],u)+mark([151+50*x,319-19.6*y],white)+foot('Output   '+y,intro));
 const reports=i=>Q(i,'What can a count of brighter judgments tell us?',
   'How often that response was recorded','The exact luminance of the target','That all observers chose the same option',
   'A distribution of responses describes choices, not a calibrated physical measurement.','Identify the reported quantity.');
 const brighter=x=>pct('What percentage chose brighter?',x);
 plan(13,'An observer panel','Summarize a distribution of fictional reports.',reports,
   Q(0,'Two observers describe one patch differently. What changed in this record?',
    'The recorded judgments','The stored patch must have changed','The monitor must have been replaced',
    'Judgments can vary even when the stored file remains fixed.','Which evidence was actually supplied?'),
   [['Brighter reports',6,10,14],['Total reports',20,15]],tData('Collect ten brighter reports.','Compare a smaller panel.',2,'Change the response count.'),
   (a,b)=>{const x=6+4*a,n=b?15:20;return [{x,n},[['Brighter',x],['Other reports',n-x],['Total',n],['Share',fmt(100*x/n)+'%']]];},
   'Filled circles are brighter judgments and diamonds are the other judgments. Every person contributes one response.',
   invented+'The same image can receive different answers. Compare fractions when group sizes differ. The displayed percentages are rounded to four decimal places.',
   given('Ten of twenty reports say brighter.',brighter(50)),
   (i,r)=>{const n=i+2,x=5+idx(i),k=r?n:0;
    return story(`A panel made ${20*n+k} judgments, including ${n*x} brighter responses. ${r?`Exclude ${n} duplicate non-brighter judgments.`:'All judgments are valid.'}`,
     brighter(5*x),counts('How many valid other judgments?',n*(20-x)),reports(i));},
   ({x,n},u,k,intro)=>cap('Fictional observer reports')+plate(112,112,576,209)+dots(202,187,n,x,u)+foot(x+' of '+n+' brighter',intro));
 const separate=i=>Q(i,'Which comparison isolates the digital surround change?',
   'Keep center codes equal and change surrounds','Change the centers and surrounds together','Keep no image records',
   'Holding the centers fixed removes their stored code as a changing factor.','Vary one feature.');
 const judgment=i=>Q(i,'Do different judgments alone prove that the center codes differed?',
   'No, context or reporting can matter','Yes, a report is a code measurement','Yes, the display stores judgments',
   'The image data and the recorded judgments are different evidence.','Look for an independent measurement of the codes.');
 plan(14,'Two gray islands','Inspect an identical digital patch against different surrounds.',separate,
   Q(0,'If one center looks brighter to a viewer, how can we check whether its stored value differs?',
    'Read both center codes','Infer the code from a vote','Choose the lighter background','Reading the stored values addresses a question about the file.','Choose a direct measurement.'),
   [['Surrounds','Same','Dark then light','Light then dark'],['Readout','Codes','Fictional judgments']],tData('Change only the surrounds.','Inspect simulated reports.',2,'Swap the surrounds.'),
   (a,b)=>{const x=[64,32,224][a],y=[64,224,32][a],v=[10,16,4][a];
    return [{x,y,v},[['Left and right center','128 each'],['Left surround',x],['Right surround',y],['Left chosen brighter',v+' of 20'],['Readout',b?'Reports':'Codes']]];},
   'Compare both centers against their surrounds, then inspect the numerical record. No personal response is recorded.',
   codeNote+' '+invented+'The invented choice counts illustrate one possible pattern. Viewing conditions and individual responses may differ.',
   given('Two observers disagree about which center looks brighter.',judgment(1)),
   (i,r)=>{const x=65+i%112,d=idx(i)-1,y=x+d*8,v=7+(i%9),k=r?8:0;
    return story(`The center codes are ${x} left and ${y+k} right. ${r?'Reduce the right code by 8 before display.':'The file is final.'} Of 20 viewers, ${v} choose the left as brighter and all others choose the right.`,
      grayQ(i,x-y),rank(i,'Which choice was more frequent?',v-10,['Left','Right','Equal']),brighterForLeft(v),judgment(i));},
   ({x,y,v,b},u,k,intro)=>cap('The same two locations')+patches(128,128,u,x,y)+foot(b?'Left chosen   '+v+' of 20':'Centers   128   ·   128',intro));
 function brighterForLeft(v){return pct('Percentage choosing left?',5*v);}


 // Threshold conventions are part of each question. Data represent no player.
 const criterion=i=>Q(i,'Why state a threshold criterion?','A gradual curve can cross many performance levels','Every observer has the same cutoff','It removes all measurement noise',
   'The reported threshold depends on the chosen response measure and criterion.','Identify the target performance.');
 const hitTarget=(i,ok)=>choose(i,'Does the observed rate meet the stated criterion?',['Yes','No','No trials were provided'],ok?0:1,
   'The target is inclusive. Compare the observed fraction with the requested level.','Include equality.');
 const binary='This exercise uses synthetic trials. A criterion defines a summary of those trials. It does not diagnose an observer or predict a player’s abilities.';
 plan(21,'A faint return','Evaluate detection reports under an explicit criterion.',criterion,
   Q(0,'An observer reports a target on half the target-present trials. Can we infer perfect detection?',
    'No, responses vary across trials','Yes, half always means perfect','Yes, no false alarms are possible','Some presented targets were missed. Blank trials are needed to assess false alarms.','Inspect the denominator.'),
   [['Target strength','Low','Middle','High'],['Criterion','50%','75%']],tData('Observe the middle level.','Raise the criterion.',2,'Inspect the strongest target.'),
   (a,b)=>{const n=5+5*a,h=b?75:50;return [{n,h},[['Presented',20],['Reported',n],['Observed',5*n+'%'],['Meets criterion',yesNo(5*n>=h)]]];},
   'Circles show detections and diamonds show missed targets. The selected criterion applies to this sample only.',
   binary+' Every trial contains a target. These data alone do not separate sensitivity from willingness to say yes.',
   given('Twelve of twenty targets were reported. Use a 50% criterion.',hitTarget(0,true)),
   (i,r)=>{const n=i+3,h=r?15:10,x=n*(h+idx(i)-1),k=r?2*n:0;
    return story(`There are ${20*n+k} records and ${x} detections. ${r?`Exclude ${k} blank trials with no detections.`:'All trials have targets.'} Criterion is at least ${h*5}% of target-present trials.`,
      pct('Detection rate?',5*(h+idx(i)-1)),hitTarget(i,x>=h*n),criterion(i));},
   ({n,h},u,k,intro)=>cap('Detection   ·   '+h+'% target')+plate(111,110,578,227)+dots(201,179,20,n,u)+foot(n+' detections',intro));
 const chance=i=>Q(i,'Why does unbiased guessing average half correct in this task?',
   'Two alternatives are equally likely','Half the stimuli are absent','No response is required',
   'Each trial has one correct position among two equally probable positions.','Count possible positions.');
 const grating=(x,n)=>panel(x,112,243,209,ice,navy,5)+series(n,j=>line([x+14+j*213/(n-1),126],[x+14+j*213/(n-1),306],aqua,7));
 plan(22,'Which pattern is denser?','Compare forced-choice accuracy with chance and a criterion.',chance,
   Q(0,'The denser pattern is always on one of two sides. Is reporting one side a yes or no detection task?',
    'No, each trial requires a location choice','Yes, both patterns are absent','Yes, the observer can skip a trial',
    'The task asks which displayed alternative contains the denser pattern.','Read the required response.'),
   [['Extra lines',1,2,4],['Denser side','Right','Left']],tData('Increase the difference.','Reverse the sides.',2,'Use the largest gap.'),
   (a,b)=>{const d=2**a,n=[12,15,18][a];return [{d,n},[['Left lines',8+b*d],['Right lines',8+(1-b)*d],['Correct in balanced block',n+' of 20'],['Accuracy',n*5+'%']]];},
   'The pictured pair is one example. The block includes both denser-side positions equally often. The block accuracy is fictional.',
   binary+' A forced choice always requires one answer. Chance is half correct in a balanced two-option task. The 75% comparison is a stated criterion.',
   given('Fifteen of twenty responses are correct.',pct('Percent correct?',75)),
   (i,r)=>{const n=i+4,x=13+idx(i),k=r?n:0;
    return story(`A balanced two-choice block has ${20*n} trials and ${n*x+k} logged correct. ${r?`Move ${k} mistaken successes into the incorrect count.`:'The log is final.'} Compare with 75% correct.`,
     pct('Percent correct?',5*x),gap('Percentage points above chance?',5*x-50,'percentage points'),hitTarget(i,x>=15),chance(i));},
   ({d,b,n},u,k,intro)=>cap('Which patch has more lines?')+grating(89,8+b*d)+grating(470,8+(1-b)*d)+
      line([92+229*u,344],[105+229*u,344],amber,6)+foot(n+' of 20 correct',intro));
 const between=i=>Q(i,'What assumption yields a crossing between recorded points here?',
   'A straight segment between those points','Unobserved levels were all tested','The curve can never change slope',
   'Linear interpolation gives an estimate for an untested intensity. It does not create a measurement.','Inspect the drawn connecting segment.');
 const threshold=x=>N('Interpolated threshold?',x,'strength units','Find the fraction of the response increase needed, then move that fraction of the strength gap.','Use the two surrounding points.');
 const curvePlot=(v,h,u,a)=>{
   const pos=(x,y)=>[145+x*168,352-2.46*y],pts=v.map((x,j)=>pos(j,x));
   return plate(67,79,665,302)+line([116,343],[686,343],ice,3)+line([118,97],[118,348],ice,3)+
     line([121,352-2.46*h],[702,352-2.46*h],amber,4,'9 10')+sampled(pts,u)+mark(pts[a],white);
 };
 plan(23,'Between measurements','Estimate a criterion crossing with linear interpolation.',between,
   Q(0,'If an untested level lies between two measurements, is its interpolated value observed?',
    'No, it is an estimate','Yes, connecting the dots measures it','Yes, every level has been tested',
    'Only the sampled points are direct observations.','Identify which values came from trials.'),
   [['Read sample','First','Second','Third'],['Criterion','65%','75%']],tData('Inspect the second sample.','Move the criterion line.',2,'Use the third sample.'),
   (a,b)=>{const v=[50,60,80,90],h=65+10*b;return [{v,h},[['Strengths','2, 4, 6, 8'],['Correct','50%, 60%, 80%, 90%'],['Selected',v[a]+'% at '+(2+a*2)],['Estimated crossing',4.5+b]]];},
   'The amber line marks the target. Read rising strength from left to right and percent correct upward. Use the table for exact pairs.',
   binary+' These are four points on a fictional psychometric function. A straight segment estimates performance locally. Empirical curves can be noisy and nonlinear.',
   given('At strengths 4 and 8 the rates are 60% and 80%. Find the 70% crossing.',threshold(6)),
   (i,r)=>{const x=5+3*i,h=65+idx(i)*5,w=r?8:4;
    return story(`Strength ${x} gives 60% correct. Strength ${x+w} gives 80%. Assume a straight segment and criterion ${h}%. ${r?'Also find the remaining strength gap to the upper point.':'Use these two points.'}`,
      threshold(x+w*(h-60)/20),...(r?[gap('Upper strength minus crossing?',w*(80-h)/20,'strength units')]:[]),between(i));},
   ({a,v,h},u,k,intro)=>cap('Accuracy   ·   line '+h+'%')+curvePlot(v,h,u,a)+foot('Selected   '+v[a]+'%',intro));
 const first=i=>Q(i,'What does a first sampled crossing establish?',
   'The lowest tested strength meeting the rule','An exact threshold between trials','A universal threshold for every observer',
   'Untested levels could also meet the rule. The sampled answer uses only tested strengths.','Compare measured levels only.');
 const firstAt=x=>N('First sampled strength meeting the target?',x,'strength units','Read in order of increasing strength. Stop at the first rate at or above the criterion.','Do not interpolate here.');
 plan(24,'Reading the criterion','Find and compare sampled thresholds without interpolation.',first,
   Q(0,'Two groups were measured under different target rates. What improves the comparison?',
    'Apply the same criterion to both series','Use only the largest response','Drop the tested levels',
    'Threshold definitions can differ even on identical data.','Match the decision rule.'),
   [['Criterion','60%','70%','80%'],['Observer','A','B']],tData('Raise the target.','Switch records.',2,'Try the upper target.'),
   (a,b)=>{const h=60+10*a,v=b?[50,60,75,80]:[55,70,80,90],j=v.findIndex(x=>x>=h);
    return [{h,v,j},[['Levels','1, 2, 3, 4'],['Correct %',v.join(', ')],['Criterion',h+'%'],['First sampled level',j+1]]];},
   'Compare observers using one common line before moving the criterion. Read only the four tested strengths.',
   binary+' Even if the line between two measured points crosses the criterion earlier, the requested threshold is the first qualifying sample.',
   given('Levels 2, 4 and 6 produce 50%, 70% and 85%. Criterion is 70%.',firstAt(4)),
   (i,r)=>{const x=3*i+3,v=65+5*idx(i),h=r?75:70,j=v>=h?1:2;
     return story(`Levels ${x}, ${x+1}, ${x+2} give 55%, ${v}%, 85% correct. The target is ${h}%. ${r?`A second observer first qualifies at ${x+1}. Compare with that observer.`:'Use tested levels only.'}`,
       firstAt(x+j),...(r?[gap('First observer threshold minus second?',j-1,'strength units')]:[]),first(i));},
   ({b,v,h,j},u,k,intro)=>cap('Observer '+(b?'B':'A')+'   ·   '+h+'%')+curvePlot(v,h,u,j)+foot('First tested   '+(j+1),intro));


 // These interpretations are conditional on a cue, never on how a player must see the figure.
 const grouping=i=>Q(i,'Which principle groups nearby elements when other cues match?',
   'Proximity','Tidal motion','A change of file format',
   'Smaller intervening distances can favor a grouping. Other cues can compete with it.','Compare neighboring gaps.');
 const arrange=(i,x,y)=>rank(i,'Which organization does proximity alone favor?',y-x,['Rows','Columns','Neither by spacing']);
 const field=(x,y,u)=>series(15,j=>circle([400+(j%5-2)*x,220+(Math.floor(j/5)-1)*y],14,ivory,'@metal'))+
   line([400-2*x,220+y+36],[400-x,220+y+36],amber,5)+line([400+2*x+36,220-y],[400+2*x+36,220],aqua,5)+
   point([400-2*x+x*u,220+y+36],white);
 plan(31,'Rows or columns','Use proximity to predict grouping with identical elements.',grouping,
   Q(0,'At equal horizontal and vertical spacing, which grouping is required by proximity alone?','Neither','Rows only','Columns only','Equal gaps give neither direction a proximity advantage.','Compare gaps.'),
   [['Horizontal gap',52,72,92],['Vertical gap',72,92]],tData('Match the gaps.','Separate the rows.',2,'Match at larger gaps.'),
   (a,b)=>{const x=52+a*20,y=72+b*20;return [{x,y},[['Horizontal gap',x],['Vertical gap',y],['Spacing favors',x===y?'Neither':x<y?'Rows':'Columns']]];},
   'Read horizontal and vertical center spacing. The short guides show adjacent intervals.',
   'These identical elements isolate proximity. Smaller horizontal separation favors groups running across rows. Symmetry, similarity and attention can change a real judgment.',
   given('Horizontal spacing is 10 units and vertical spacing is 20.',arrange(0,10,20)),
   (i,r)=>{const x=20+i,y=x+idx(i)-1,k=r?2:0;
    return story(`Dot centers have horizontal gap ${x+k} units and vertical gap ${y} units. ${r?'Reduce horizontal spacing by 2 units.':'Keep the spacing.'} Only proximity is considered.`,
     arrange(i,x,y),N('Span across four horizontal gaps?',4*x,'units','Multiply the final horizontal gap by four.','Count spaces between centers.'),grouping(i));},
   ({x,y},u,k,intro)=>cap('Horizontal '+x+'   ·   vertical '+y)+field(x,y,u)+foot(x===y?'Equal gaps':x<y?'Closer along rows':'Closer in columns',intro));
 const boundary=i=>Q(i,'What can change when figure and ground reverse?',
   'Which region appears to own the boundary','The image dimensions must change','Every contour must move',
   'The same edge can appear to belong to a different region.','Separate the outline from its interpretation.');
 const fg=(i,mid)=>choose(i,'Which region is ground in that reading?',['Middle','Sides','No boundary exists'],mid?1:0,
    'Under the stated two-way interpretation the other region provides the background.','Identify the chosen figure first.');
 const vessel=(a,b,u)=>{
    const left=[[267,89],[267,111],[292,121],[282,149],[302,157],[302,173],[333,193],[309,224],[326,230],[317,241],[323,252],[312,277],[347,284],[367,321],[300,337],[279,355]];
    const right=left.map(([x,y])=>[800-x,y]),outline=left.concat([...right].reverse());
    return plane(112,89,576,266,b?211:41)+region(outline,ice,gray(b?41:211),2)+
       (a===1?arrow([400,148],[400,219],b?amber:navy):a===2?arrow([160,187],[251,187],b?navy:amber)+arrow([640,187],[549,187],b?navy:amber):'')+
       line([248+300*u,370],[274+300*u,370],white,4);
 };
 plan(32,'Shared outlines','Separate a shared contour from figure and ground assignment.',boundary,
   Q(0,'One observer sees a vessel and another sees the regions at its sides. Can the contour be the same?',
    'Yes, assignment can change','No, contour length must double','No, the middle region must vanish','A fixed outline can support different organizations.','Look for the common border.'),
   [['Attention cue','None','Middle','Sides'],['Polarity','Light center','Dark center']],tData('Cue the center.','Reverse brightness.',2,'Cue the sides.'),
   (a,b)=>[{q:0},[['Contour','Fixed'],['Center code',b?41:211],['Cue',['None','Middle','Sides'][a]],['Alternative',a===1?'Sides':a===2?'Middle':'Either region']]],
   'Use the arrows as optional attention cues. Try describing the middle as a vessel and the sides as the figure.',
   invented+'A cue can invite a reading without guaranteeing it. The outline is constant. A polarity reversal changes the assigned fills but leaves the outline in place.',
   given('Take the middle as the figure.',fg(1,true)),
   (i,r)=>{const n=30+i,h=10+idx(i),mid=i%2===1;
    return story(`Among ${n} binary reports, ${h} selected the middle as figure. ${r?'Move 2 mistaken middle records to the sides.':'Reports are final.'} Consider the separate reading in which the ${mid?'middle is':'sides are'} figure.`,
      fg(i,mid),N('Corrected reports selecting the sides?',n-h+(r?2:0),'reports','Subtract valid middle judgments from all reports.','No report is lost.'),boundary(i));},
   ({a,b},u,k,intro)=>cap(b?'Dark center':'Light center')+vessel(a,b,u)+foot(['No cue','Middle cue','Side cues'][a],intro));
 const overlap=i=>Q(i,'What can occlusion establish under the opaque-object assumption?',
   'Relative depth order','Exact distance in meters','Actual mass of each object',
   'An uninterrupted foreground surface hides the farther outline. The cue alone does not establish metric distance.','Inspect the interrupted contour.');
 const front=(i,left)=>choose(i,'Which opaque surface is nearer?',['Disk','Square','Identical depth is required'],left?0:1,
    'The visible surface masking the other is nearer in the stated projection.','Check which edge remains uninterrupted.');
 const surfaces=(a,b,u)=>{
   const x=327+a*20,y=477-a*20,one=circle([x,206],104,ivory,'@brass',6),two=panel(y-103,132,206,207,ice,ink,7)+
      series(6,j=>line([y-91,149+33*j],[y+91,149+33*j],aqua,3));
   return (b?one+two:two+one)+line([220+330*u,362],[250+330*u,362],white,4);
 };
 plan(33,'An interrupted contour','Use occlusion for ordinal rather than metric depth.',overlap,
   Q(0,'Two opaque surfaces overlap and the disk hides part of the square. Which is nearer here?',
    'The disk','The square','Both are behind each other','The disk masks another surface along the same line of sight.','Trace the intact edge.'),
   [['Overlap','Small','Medium','Large'],['Near surface','Disk','Square']],tData('Increase the overlap.','Switch the nearer surface.',2,'Increase overlap further.'),
   (a,b)=>[{n:57+40*a},[['Horizontal overlap',57+40*a+' units'],['Nearer',b?'Square':'Disk'],['Hidden edge',b?'Disk':'Square'],['Metric distance','Undetermined']]],
   'Trace the circular outline and the horizontal stripes. Only the nearer opaque surface remains visible in the shared area.',
   'The two flat shapes model occlusion. Overlap is a horizontal projection at their centers. No distance scale is provided. Transparent surfaces and cutouts would need a different interpretation.',
   given('The disk outline stops at the uninterrupted square.',front(1,false)),
   (i,r)=>{const x=100+i,d=10+idx(i),left=i%2===1;
    return story(`Along one row, the disk spans 0 through ${x} and the square spans ${x-d} through ${x+44} in continuous units. ${r?'Shift the square 3 units right.':'Keep both positions.'} The ${left?'disk':'square'} hides the other surface.`,
      front(i,left),N('Length of the shared horizontal interval?',d-(r?3:0),'units','Subtract the later start from the earlier end. A continuous span has no extra endpoint unit.','Shift both ends of the square together.'),overlap(i));},
   ({a,b,n},u,k,intro)=>cap('Two opaque surfaces')+surfaces(a,b,u)+foot('Overlap   '+n+' units',intro));
 const reversal=i=>Q(i,'What could resolve this wire-frame ambiguity?',
   'Add an opaque face that hides specific edges','Count the corners again','Keep every depth cue identical',
   'Occlusion can favor one assignment of front and back. A transparent projection leaves both plausible.','Which change supplies new depth evidence?');
 const alternate=(i,x)=>choose(i,'Which square is near under the opposite reading?',['A','B','Neither square exists'],x?1:0,
   'Reversing the two assignments swaps near and far without moving the projected corners.','Switch the provided labels.');
 const cube=(a,b,u)=>{
   const dx=b?104:68,L=[[242,169],[427,169],[427,354],[242,354]],R=L.map(([x,y])=>[x+dx,y-82]);
   const face=(v,j)=>path('M'+v.map(p).join('L')+'Z',a===j?amber:ice,'none',a===j?7:5);
   return series(4,j=>line(L[j],R[j],a?white:ice,5))+face(L,1)+face(R,2)+
    tag(175,285,'A')+line([190,275],[235,275],white,3)+tag(628,162,'B')+line([432+dx,153],[605,153],white,3)+
    pulse(mix(L[0],R[0],u),u,13);
 };
 plan(34,'An ambiguous frame','Reverse the depth assignment while keeping a projection unchanged.',reversal,
   Q(0,'A projected wire frame permits two depth readings. Must the vertex positions move to switch interpretations?',
    'No, the same drawing supports both','Yes, the entire figure must rotate','Yes, a corner must disappear',
    'The inferred depth can change with a fixed projection.','Compare projected positions.'),
   [['Highlight','Neither','A','B'],['Projected shift',68,104]],tData('Highlight A.','Widen the projection.',2,'Highlight B.'),
   (a,b)=>[{dx:b?104:68},[['Square A','Lower left'],['Square B','Upper right'],['Horizontal shift',b?104:68],['Near if cue accepted',['Either','A','B'][a]]]],
   'Imagine the lower-left square A as the front, then the upper-right square B. Highlighting offers a cue without hiding any edges.',
   'Each square has four corners connected to its counterpart. A switch in the assumed near square reverses the depth interpretation of the connecting edges. This is a schematic parallel projection.',
   given('Start with A near.',alternate(0,true)),
   (i,r)=>{const n=45+i,k=8+idx(i),a=i%2===0;
    return story(`The initial reading assigns square ${a?'A':'B'} as near. In ${n} separate trials that initial reading occurs ${k} times. ${r?'Reassign 2 of those to the other reading.':'Use the complete log.'} Only these two readings occur.`,
      alternate(i,a),N('Reports of the opposite reading?',n-k+(r?2:0),'reports','Remove the corrected count of initial readings from the total.','Reassignment preserves the number of reports.'),reversal(i));},
   ({a,b},u,k,intro)=>cap('Transparent frame')+cube(a,b,u)+foot(['Either face','A highlighted','B highlighted'][a],intro));


 // These cues are timing and location diagrams only. No player reaction time or sensory data are collected.
 const timing=i=>Q(i,'Why compare cue onsets before combining the cues?',
   'A timing mismatch can weaken a common-source interpretation','Equal times prove a shared source','Whichever arrives first is always correct',
   'Timing is one cue to a common cause. It cannot settle that question alone.','Consider whether two unrelated events could coincide.');
 const allowed=(i,d,limit)=>choose(i,'Does the pair pass the stated rule?',['Yes','No','No limit supplied'],d<=limit?0:1,
   'The rule includes equality and uses absolute separation.','Check magnitude against the inclusive limit.');
 const gates=invented+'The inclusive boundaries here are arbitrary for this exercise. Human integration varies with the task and cues. No personal threshold is measured.';
 const timeDiff=x=>N('Absolute onset gap?',x,'ms','Subtract the earlier time from the later one.','Use the corrected timestamps.');
 const lanes=(x,y,u)=>plate(53,94,694,260)+
   ['Light','Sound'].map((label,j)=>tag(145,184+j*110,label)+scale(226,174+j*110,484,8)).join('')+
   circle([x,174],15,ivory,'@brass')+mark([y,284],aqua)+line([226+484*u,123],[226+484*u,324],white,4);
 plan(41,'One event or two?','Use relative timing as one cue to a possible common source.',timing,
   Q(0,'Two cues have matching onset times. Must one source have produced both?',
    'No, unrelated events can coincide','Yes, timing alone proves identity','Yes, the cues must also share a location',
    'Timing supplies evidence without proving a shared cause.','Look for an independent spatial cue.'),
   [['Sound onset in ms',75,100,150],['Light onset in ms',100,125]],tData('Match the onset times.','Delay the light.',2,'Move the sound later.'),
   (a,b)=>{const x=100+25*b,y=[75,100,150][a];return [{x,y},[['Light',x+' ms'],['Sound',y+' ms'],['Gap',Math.abs(x-y)+' ms'],['Within 25 ms',yesNo(Math.abs(x-y)<=25)]]];},
   'These are diagrams of recorded events. Time increases to the right on both lanes. The white line scans the log.',
   gates,given('The onsets are 80 ms and 115 ms.',timeDiff(35)),
   (i,r)=>{const x=100+i,h=20+idx(i)*5,y=x+polarity(i)*h,k=r?10:0;
     return story(`A light marker is at ${x} ms and a sound marker at ${y+k} ms. ${r?'Remove 10 ms of sound logging lag.':'Use both times directly.'} Pairing requires a gap of at most 25 ms.`,
       timeDiff(h),allowed(i,h,25),rank(i,'Which corrected onset came first?',y-x,['Light','Sound','Together']),timing(i));},
   ({x,y},u,k,intro)=>cap('Onset time   ·   ms')+lanes(226+x*2.42,226+y*2.42,u)+foot('Gap   '+Math.abs(x-y)+' ms',intro));
 const spatial=i=>Q(i,'Why first express cue locations in the same coordinates?',
   'Different reference origins can create an apparent separation','Changing units forces agreement','The rightmost cue is always more precise',
   'Offsets and signs matter before subtracting two directions.','Check the zero and positive direction.');
 const angle=x=>N('Angular separation?',x,'degrees','Compare positions after aligning their origins. Use absolute distance along this small range.','Positive points right.');
 const ray=(x,c,u,k)=>{
   const t=x*Math.PI/180,v=[Math.sin(t),-Math.cos(t)],o=[400,347],end=add(o,mul(v,k));
   return line(o,end,c,6)+point(end,c)+pulse(add(o,mul(v,35+(k-35)*u)),u,10,c);
 };
 plan(42,'Two bearings','Align two spatial readings before deciding whether they agree.',spatial,
   Q(0,'One cue lies five degrees left and another five right of the same origin. What separates them?',
    'Ten degrees','Zero degrees','Five degrees','The cues are on opposite sides.','Treat left as negative.'),
   [['Sound in degrees',-20,0,20],['Sight in degrees',0,10]],tData('Align both to zero.','Shift the sight cue.',2,'Move sound to the right.'),
   (a,b)=>{const x=20*a-20,y=10*b;return [{x,y},[['Sound',x+'°'],['Sight',y+'°'],['Separation',Math.abs(x-y)+'°'],['Within 10°',yesNo(Math.abs(x-y)<=10)]]];},
   'Facing forward, the long gold ray is sight and the shorter blue ray is sound. Read angles from a common zero.',
   gates+' Negative angles indicate left. This exercise stays inside a small range with no wraparound.',
   given('Bearings are −8° and +5°.',angle(13)),
   (i,r)=>{const x=fmt(-10+i*.02),h=8+idx(i)*2,y=fmt(x+polarity(i)*h);
    return story(`Sight is at ${x}°. Sound is at ${fmt(y+(r?5:0))}°. ${r?'Rotate sound coordinates by −5° before comparison.':'Both have the same origin.'} Accept separation up to 10° inclusive.`,
      angle(h),allowed(i,h,10),spatial(i));},
   ({x,y},u,k,intro)=>cap('Bearings   ·   forward is zero')+path('M183 247Q400 -28 617 247',ice,'none',3)+
     line([400,98],[400,347],edge,4,'7 10')+ray(y,amber,u,245)+ray(x,aqua,u,166)+foot('Gap   '+Math.abs(x-y)+'°',intro));
 const precision=i=>Q(i,'In the independent unbiased cue model, what earns more weight?',
   'Smaller variance','Larger spread','A larger coordinate value',
   'Reliability in this model is inverse variance. A less variable cue receives a larger share.','Compare uncertainty, not locations.');
 const estimate=x=>N('Combined location?',fmt(x),'position units','Multiply each location by its weight. Divide the sum by total weight.','A weighted average lies between its inputs.');
 const fuse=(a,b,x,y)=>fmt((a*x+b*y)/(x+y));
 const cueNote='Assume two independent, unbiased Gaussian position estimates of one source with known variances. Use inverse variance as reliability and normalize the weights to sum to one. These ideal assumptions need not describe every observer.';
 const compass=(a,b,z,u)=>plate(71,103,658,237)+scale(128,223,544)+
    circle([a,223],17,aqua,ink)+mark([b,223],amber)+
    line([a,159],[a,207],aqua,4)+tag(a,140,'A')+line([b,243],[b,284],amber,4)+tag(b,316,'B')+
    arrow([z,145],[z,200],white)+pulse([z,223],u,19,white);
 plan(43,'Trust the steadier cue','Derive the weighting of independent position estimates.',precision,
   Q(0,'Equally reliable estimates of one source are at two and eight. Where does their weighted average lie?',
    'Five','Eight','Two','Equal precision gives equal weights.','Find the midpoint.'),
   [['Variance of A',1,2,4],['Variance of B',1,4]],tData('Make A noisier.','Make B noisier.',2,'Match the larger variances.'),
   (a,b)=>{const x=2**a,y=b?4:1,z=fuse(0,12,y,x);
    return [{x,y,z},[['A position',0],['B position',12],['A weight',fmt(y/(x+y))],['B weight',fmt(x/(x+y))],['Combined',z]]];},
   'The circle marks A and the diamond B. The arrow marks the precision-weighted location on the same axis.',cueNote,
   given('Locations 2 and 8 have weights two and one respectively.',estimate(4)),
   (i,r)=>{const a=3*i+4,b=a+12,x=2**idx(i),y=2;
    return story(`Cue A lies at ${a} and B at ${b}. Their ${r?'variances':'relative reliability weights'} are ${x} and ${y}, in that order. ${r?'Use inverse variance weights.':'Normalize the weights.'}`,
      estimate(fuse(a,b,r?y:x,r?x:y)),rank(i,'Which receives more weight?',r?y-x:x-y),precision(i));},
   ({x,y,z},u,k,intro)=>cap('Variances   '+x+'   ·   '+y)+compass(163,638,163+475*z/12,u)+foot('Combined   '+z,intro));
 const conflict=i=>Q(i,'Why gate combination on a common-source assumption?',
   'Averaging unrelated positions can invent a location','One cue must always be discarded','Agreement requires exactly equal values',
   'A weighted estimate only makes sense for observations of the same quantity.','Check what each cue is supposed to locate.');
 const dominance=(i,x)=>rank(i,'Which cue carries more weight?',x,['Sight','Sound','Equal']);
 plan(44,'One source, conflicting cues','Compare evidence for pairing and reliability after cues conflict.',conflict,
   Q(0,'In the stated model two cues fail the pairing test. Which action follows?',
    'Keep separate estimates','Force their midpoint','Delete the more reliable cue','Failed pairing prevents a shared estimate.','Apply the gate before the average.'),
   [['Sight weight',1,2,3],['Sound position',12,18]],tData('Equalize the weights.','Move the sound beyond the gate.',2,'Give sight more weight.'),
   (a,b)=>{const x=12+6*b,w=a+1,z=fuse(0,x,w,2);
    return [{x,w,z},[['Sight position',0],['Sound position',x],['Sight and sound weights',w+' and 2'],['Gap limit',12],['Used result',b?'Separate':z]]];},
   'A is sight and B is sound. Accept a shared estimate only for gaps at most twelve units. Inspect the weight labels even when pairing fails.',
   gates+' For admitted pairs, average the two positions using the supplied relative reliability weights. If rejected, report both positions separately.',
   given('An admitted pair has sight weight three and sound weight one.',dominance(0,2)),
   (i,r)=>{const x=3*i+2,y=x+8+idx(i)*4,a=idx(i+Math.floor(i/3))+1,b=2,k=r?4:0;
     return story(`Sight is ${x} units. Sound is ${y+k}. ${r?'Correct sound by subtracting 4 units.':'Use both as given.'} Fuse for gaps up to 12 inclusive. The sight and sound weights are ${a} and ${b}. Round to four decimal places.`,
       allowed(i,y-x,12),...(y-x<=12?[dominance(i,a-b),estimate(fuse(x,y,a,b))]:[gap('Sound location after any stated correction?',y,'position units')]),conflict(i));},
   ({w,x,z,b},u,k,intro)=>cap('Weights   sight '+w+'   ·   sound 2')+
      (b?twoBars(w/3,2/3,u,['A · 0','B · 18']):compass(163,638,163+475*z/x,u))+foot(b?'Separate cues':'Combined   '+z,intro));


 // Positive and negative trials are separate denominators. No personal sensory data.
 const hitRule=i=>Q(i,'What counts as a hit?','Yes on a target-present trial','Yes on an absent trial','No on a target-present trial',
   'Each hit is a correctly reported target. No on a target is a miss.','Match the report to actual presence.');
 const hitRate=x=>pct('Hit rate?',x);
 const falseRule=i=>Q(i,'What counts as a false alarm?',
    'Yes on a target-absent trial','No on a target-present trial','No on a target-absent trial',
    'A report of a target during a blank trial is a false alarm.','Look only among absent trials.');
 const falseRate=x=>pct('False alarm rate?',x);
 const decisions=invented+'On target-present trials, yes is a hit and no is a miss. On absent trials, yes is a false alarm and no is a correct rejection. Use each class total for its own conditional rate.';
 const decisionsView=(n,h,u,yes)=>tag(190,124,yes?'Target':'Blank',ivory)+
    plate(103,143,594,208)+dots(198,211,n,h,u,yes?aqua:amber)+tag(531,124,'● Yes    ◇ No');
 plan(51,'When a signal was there','Compute hit rate from trials with known signal presence.',hitRule,
   Q(1,'A target is present and the observer answers no. Which event occurred?',
    'Miss','Hit','Correct rejection','The response fails to identify a present target.','Start with target status.'),
   [['Hits',6,8,10],['Targets',10,20]],tData('Increase hits.','Double target opportunities.',2,'Add two more hits.'),
   (a,b)=>{const n=10+10*b,h=6+2*a;return [{n,h},[['Targets',n],['Hits',h],['Misses',n-h],['Hit rate',100*h/n+'%']]];},
   'Inspect only target-present trials. The filled circles indicate yes reports.',decisions,
   given('A block contains 16 hits and 4 misses.',hitRate(80)),
   (i,r)=>{const n=4+i,h=n*(14+idx(i)),p=n*20,z=r?n:0;
     return story(`A block has ${p} target trials, ${h+z} recorded hits and 12 blank trials. ${r?`Reclassify ${z} target responses from hit to miss.`:'The classification is final.'}`,
       hitRate(h/n*5),counts('Missed targets?',p-h),hitRule(i));},
   ({n,h},u,k,intro)=>cap('Target trials   ·   '+n)+decisionsView(n,h,u,true)+foot('Hit rate   '+100*h/n+'%',intro));
 plan(52,'When no signal was there','Separate false alarms from misses and correct rejections.',falseRule,
   Q(0,'The target is absent and the observer answers no. Which event occurred?',
    'Correct rejection','False alarm','Miss','The response correctly identifies absence.','Both absence and no are needed.'),
   [['False alarms',1,3,5],['Blank trials',10,20]],tData('Add false alarms.','Double blank opportunities.',2,'Add two more false alarms.'),
   (a,b)=>{const n=10+10*b,h=1+2*a;return [{n,h},[['Blank trials',n],['False alarms',h],['Correct rejections',n-h],['False alarm rate',100*h/n+'%']]];},
   'Every trial shown is a blank. A filled yes is a false alarm. Count diamonds for correct rejections.',decisions,
   given('Three false alarms and seventeen correct rejections.',falseRate(15)),
   (i,r)=>{const n=i+5,h=n*(2+idx(i)),c=n*20-h,z=r?2*n:0;
     return story(`There are ${h} false alarms and ${c+z} recorded correct rejections. ${r?`Remove ${z} duplicated correct rejections.`:'The log is complete.'} The separate target block has 25 hits.`,
       falseRate(h/n*5),counts('Valid blank trials?',h+c),falseRule(i));},
   ({n,h},u,k,intro)=>cap('Blank trials   ·   '+n)+decisionsView(n,h,u,false)+foot('False alarms   '+100*h/n+'%',intro));
 const biasRule=i=>Q(i,'Why can moving a decision criterion affect both rates?',
   'Both trial types use the same response boundary','It changes which stimuli were shown','All yes reports become correct',
   'Lowering a criterion admits more evidence values from both groups into the yes region.','Hold the evidence samples fixed.');
 const criterionPlot=(cut,full,u)=>{
   const a=[1,2,3,4,5,6],b=[0,1,2,3,4,5];
   return plate(51,85,698,278)+tag(151,178,'Target')+tag(151,283,'Blank')+
    [a,b].map((v,j)=>v.map(x=>full||x>=cut?(x>=cut?circle([250+x*69,167+j*103],15,white,j?amber:aqua):mark([250+x*69,167+j*103],ice)):'').join('')).join('')+
    line([216+cut*69,115],[216+cut*69,324],rose,5)+point([216+cut*69,128+179*u],white);
 };
 plan(53,'Moving the boundary','Change the decision rule while holding both sets of observations fixed.',biasRule,
   Q(0,'Lower the evidence needed to answer yes. What can happen even without better separation?',
    'Hits and false alarms can both increase','Only misses can increase','Every false alarm must vanish',
    'Lower evidence values now qualify for yes in both groups.','Track the same boundary for signals and blanks.'),
   [['Yes at or above',2,3,4],['View','All trials','Yes reports']],tData('Tighten the rule.','Highlight yes reports.',2,'Require stronger evidence.'),
   (a,b)=>{const c=a+2;return [{c},[['Criterion',c],['Hits',7-c],['False alarms',6-c],['Yes reports',13-2*c],['Displayed',b?'Yes only':'All']]];},
   'The upper group has target scores one through six. Blanks have zero through five. A score to the right of the boundary qualifies.',
   decisions+' This discrete example changes a threshold only. The two underlying sets stay unchanged. A larger hit count alone does not show greater sensitivity.',
   given('Six scores run from one to six. Yes begins at four.',counts('Yes reports?',3)),
   (i,r)=>{const k=i+3,n=k+8,h=k+idx(i),q=r?2:0;
    return story(`Target scores occur once at each integer from 1 to ${n}. Blank scores occur once at each integer from 0 to ${n-1}. Yes begins at ${h}. ${r?'Raise the criterion by 2.':'Leave the criterion.'}`,
       counts('Hits?',n-h-q+1),counts('False alarms?',n-h-q),N('Final criterion?',h+q,'score units','Apply any stated shift to the original threshold.','A rise increases the required score.'),biasRule(i));},
   ({c,b},u,k,intro)=>cap('Yes starts at   '+c)+criterionPlot(c,!b,u)+foot((7-c)+' hits   ·   '+(6-c)+' false alarms',intro));
 const separateSD=i=>Q(i,'Why use both hits and false alarms when comparing sensitivity?',
    'A more liberal criterion can raise both rates','One hit reveals the full evidence distribution','Blank trials never influence interpretation',
    'The equal-variance model compares transformed hit and false alarm rates. A common shift can leave separation unchanged.','Inspect how far apart the two transformed rates are.');
 const dprime=x=>N('Sensitivity d′?',fmt(x),'standard units','Subtract z of the false alarm rate from z of the hit rate.','Subtract the signed second score.');
 const criterionC=x=>N('Decision criterion c?',fmt(x),'standard units','Take minus one half of the sum of the two supplied z scores.','Negate their mean.');
 const sdGraph=(d,c,u)=>{
   const graph=(v,color)=>path('M'+seq(81).map(j=>{
     const x=-2.5+j/16;
     return p([400+115*x,340-202*Math.exp(-.5*(x-v)**2)]);
   }).join('L'),color,'none',6);
   const x=400+c*115;
   return plate(54,83,692,290)+graph(-d/2,amber)+graph(d/2,aqua)+line([x,121],[x,341],white,5,'9 8')+led([x,133+197*u],u)+
      tag(162,132,'Blank',amber)+tag(638,132,'Target',aqua);
 };
 plan(54,'Separation or strategy?','Separate a criterion shift from sensitivity under a stated model.',separateSD,
   Q(0,'Both supplied z scores rise by equal amounts. What happens to their difference?',
    'It stays fixed','It doubles','It must drop to zero','The common shift cancels in subtraction.','Compare the distances before and after.'),
   [['Criterion c',-.5,0,.5],['Separation d′',1,2]],tData('Center the criterion.','Increase separation.',2,'Move the decision rule.'),
   (a,b)=>{const d=1+b,c=(a-1)/2;return [{d,c},[['z of hits',d/2-c],['z of false alarms',-d/2-c],['Sensitivity d′',d],['Criterion c',c]]];},
   'The curves have equal spread and represent blank and target evidence. The dashed decision line separates no on the left from yes on the right.',
   invented+'For this equal-variance Gaussian model, z is the standard normal quantile for a rate strictly between zero and one. Use supplied scores. Sensitivity d′ is z of hits minus z of false alarms. Criterion c is minus their mean relative to the midpoint.',
   given('The supplied z scores are 1 for hits and −0.5 for false alarms.',dprime(1.5)),
   (i,r)=>{const h=fmt(.4+(i%50)*.001),f=fmt(-.6+.2*(idx(i)-1)+Math.floor(i/50)*.001),k=r?.2:0;
    return story(`Baseline d′ is 1. New z scores are ${h} for hits and ${f} for false alarms. ${r?'Add 0.2 to both before computing.':'Keep both.'} Use d′ as their difference and c as the negative mean.`,
      dprime(h-f),criterionC(-(h+f)/2-k),rank(i,'Which sensitivity is greater?',fmt(h-f-1),['New','Baseline','Equal']),separateSD(i));},
   ({d,c},u,k,intro)=>cap('Equal-variance model')+sdGraph(d,c,u)+foot('d′ '+d+'   ·   c '+c,intro));


 // Matched contexts and explicit rivals. Only recorded choices and codes are compared.
 const history=i=>Q(i,'Why compare identical probes after different histories?',
   'To isolate prior exposure as a changing factor','To give each test patch a new code','To guarantee everyone adapts equally',
   'A common probe lets the prior condition vary while the probe stays fixed.','Identify what preceded each test.');
 const baseline=x=>N('Baseline-adjusted response?',x,'response units','Subtract the baseline for the same condition from its observed response.','Use matching records.');
 plan(61,'A history before the test','Compare responses to matched probes after different simulated exposures.',history,
   Q(1,'Smaller responses follow longer prior exposure. Is adaptation the only possible cause?',
    'No, other influences may differ','Yes, no comparison is needed','Yes, the probe must have vanished',
    'An observed change is compatible with several explanations unless alternatives are controlled.','Check the baseline and testing conditions.'),
   [['Exposure history','Brief','Middle','Long'],['Baseline',2,5]],tData('Use the middle exposure.','Change the baseline only.',2,'Inspect the longest history.'),
   (a,b)=>{const x=2+3*b,y=10-2*a;return [{x,y},[['Probe code',128],['Recorded response',x+y],['Baseline',x],['Adjusted',y]]];},
   'Read the simulated response after each history. The top strip shows the recorded value. The lower strip gives the baseline.',
   invented+'A response can depend on prior stimulation. The decreasing values are a fictional example of an adaptation-compatible pattern. A baseline correction alone cannot establish its cause.',
   given('A response of 13 has baseline 4.',baseline(9)),
   (i,r)=>{const x=20+3*i,y=3+idx(i),z=r?2:0;
    return story(`The probe produced ${x} response units above a zero reference. Its separate measured baseline is ${y} units. ${r?'Increase that baseline by 2 units after calibration.':'Use the given baseline.'} A matched comparison gives ${x-4-z} adjusted units.`,
       baseline(x-y-z),rank(i,'Which adjusted value is greater?',4-y,['Probe','Comparison','Equal']),history(i));},
   ({a,x,y},u,k,intro)=>cap(['Brief','Middle','Long'][a]+' prior exposure')+twoBars((x+y)/16,x/16,u,['Record','Base'])+foot('Adjusted   '+y,intro));
 const expectation=i=>Q(i,'What can a changed choice after a hint reflect?',
   'A change in interpretation or response preference','Proof that the stimulus physically changed','Proof that perception is unalterable',
   'A hint can affect decisions even when the same image is supplied. Choices do not isolate the mechanism.','Separate a response from its cause.');
 const hintShape=(x,y,u)=>path('M'+(x-84)+' '+(y+23)+'Q'+x+' '+(y-122)+' '+(x+84)+' '+(y+23),white,'none',12)+
    line([x-84,y+23],[x+84,y+23],aqua,9)+line([x-37,y+54],[x+37,y+54],ice,5)+pulse([x-69+138*u,y+67],u,9);
 plan(62,'The ambiguous arch','Distinguish a context effect on reports from a change in the image.',expectation,
   Q(0,'Groups choose different labels for one identical image. What follows directly?',
    'Their reported choices differ','Their visual inputs must differ','Everyone had the same experience',
    'Descriptions record judgments. They do not directly measure the private experience.','Check what was counted.'),
   [['Hint','None','Bridge','Bowl'],['Response shown','Bridge','Bowl']],tData('Give a bridge hint.','Read bowl choices.',2,'Use a bowl hint.'),
   (a,b)=>{const x=[10,16,6][a];return [{x},[['Image','Constant'],['Bridge choices',x],['Bowl choices',20-x],['Selected share',(b?20-x:x)*5+'%']]];},
   'The symbol stays fixed. Compare the response distribution under the same question and different preceding words.',
   invented+'Each group of twenty provides a single choice per observer. The hint and response labels are illustrative. No label is objectively correct here.',
   given('Seven of twenty chose bowl.',pct('Percentage choosing bowl?',35)),
   (i,r)=>{const n=i+4,x=10+idx(i)-1,y=r?1:0;
    return story(`Two groups each make ${n*20} choices. With a hint ${(x+y)*n} choose bridge. Without a hint ${10*n} do. ${r?`Correct ${n} mistaken bridge entries in the hinted group to bowl.`:'All labels are correct.'} The picture is unchanged.`,
     gap('Hinted minus unhinted bridge share?',(x-10)*5,'percentage points'),pct('Hinted bridge percentage?',x*5),expectation(i));},
   ({a,b,x},u,k,intro)=>cap('Hint   ·   '+['None','Bridge','Bowl'][a])+hintShape(207,222,u)+
      plate(370,127,354,199)+tag(548,198,b?'Bowl':'Bridge')+metric(405,231,286,(b?20-x:x)/20,u)+foot('Choices   '+(b?20-x:x),intro));
 const integrate=i=>Q(i,'Why call a weighted result a model prediction?',
   'It follows assumptions about the supplied cues','It is the direct reading of every observer','It determines screen luminance',
   'An assumed combination can be compared with observations. It does not substitute for them.','Distinguish predicted from recorded.');
 const rating=x=>N('Predicted rating?',fmt(x),'rating units','Multiply each cue estimate by its relative weight and divide by their total weight.','Use the rating scale, not the file code.');
 plan(63,'A contextual estimate','Combine two estimates on a supplied rating scale.',integrate,
   Q(0,'Two ratings differ. Under positive weights where is their weighted mean?',
    'Between the ratings','Above both ratings','Below both ratings','Positive normalized weights form a convex combination.','Try equal weights first.'),
   [['Context weight',1,2,3],['Context estimate',30,70]],tData('Raise context weight.','Reverse the context estimate.',2,'Increase its influence.'),
   (a,b)=>{const w=a+1,x=30+40*b,z=fuse(50,x,1,w);
    return [{w,x,z},[['Local estimate',50],['Context estimate',x],['Weights','1 and '+w],['Prediction',z]]];},
   'The patch remains code 128. The local and contextual estimates use an invented common rating scale. Adjust the relative context weight.',
   invented+'This illustrative combination treats ratings as interval-scale estimates. It is a hypothesis about judgments, not a law connecting display codes and brightness.',
   given('Estimates 40 and 70 carry relative weights two and one.',rating(50)),
   (i,r)=>{const x=fmt(30+i/100),y=fmt(x+12*polarity(i)),w=1+idx(i),k=r?1:0;
     return story(`Local estimate ${x} has weight 1. Context estimate ${y} has weight ${w+k}. ${r?'Reduce context weight by 1.':'Keep both.'} Both use one rating scale.`,
       rating(fuse(x,y,1,w)),rank(i,'Which estimate is closer to the prediction?',w-1,['Context','Local','Equal']),integrate(i));},
   ({x,z,w,b},u,k,intro)=>cap('Relative weights   1 and '+w)+plane(87,108,257,238,b?32:224)+plane(161,173,108,108,128)+
     tag(557,138,'Local   50')+metric(413,156,283,.5,u)+tag(557,267,'Context   '+x)+metric(413,286,283,x/100,u,amber)+foot('Prediction   '+z,intro));
 const rival=i=>Q(i,'What can agreement with one prediction establish?',
   'Compatibility with the tested data','The only possible mechanism','A universal response for every observer',
   'Agreement supports that prediction in the supplied case. Other models may fit as well.','Check the actual range of evidence.');
 const fits=(i,x,y,t)=>choose(i,'Which model fits both records within tolerance?',['Code only','Context only','Both'],x<=t?y<=t?2:0:1,
   'Check the absolute residual on each record. The first record is common to both models.','Include equality at the allowed error.');
 plan(64,'What changed the judgment?','Compare two predictions against controlled brightness reports.',rival,
   Q(0,'Which comparison can test a claim that judgment depends only on the center code?',
    'Match center codes while changing surrounds','Change both center codes and backgrounds','Omit the center measurements',
    'Matching the center removes a digital code change as the explanation.','Keep the proposed predictor fixed.'),
   [['Second surround',64,128,224],['Series','First panel','Second panel']],tData('Change the second surround.','Switch panel.',2,'Try the lightest surround.'),
   (a,b)=>{const y=[64,128,224][a],v=50-a*(b?1:5);
     return [{v,y},[['Center codes','128 and 128'],['First rating',50],['Second rating',v],['Code prediction',50],['Context prediction',50-5*a],['Allowed error','2 rating units']]];},
   'Inspect the equal centers before checking the panel averages. Both accounts predict the same reference rating. Compare the second prediction with the observed second rating.',
   invented+'The code-only hypothesis predicts no change under a fixed center. The context hypothesis specifies a decrease on this rating scale as the surround lightens. Scores are synthetic panel averages. The tolerance is an exercise rule and supplies no statistical significance test.',
   given('The second rating is 45. Code predicts 50 and context predicts 45. Both match the first record. Allow 2 units.',fits(0,5,0,2)),
   (i,r)=>{const x=fmt(42+i*.01),y=fmt(x-idx(i)*2),k=r?1:0;
    return story(`Both center codes are 128. Both accounts match the first rating of ${x}. With a lighter surround the second rating is ${fmt(y+k)}. ${r?'Subtract 1 rating unit of bias.':'Use the rating directly.'} Code predicts ${x}, context predicts ${fmt(x-4)}. Allow absolute error up to 2 inclusive.`,
      N('Absolute error of code prediction?',fmt(x-y),'rating units','Compare the unchanging prediction to the corrected second observation.','Use the absolute difference.'),
      N('Absolute error of context prediction?',fmt(4-x+y),'rating units','Compare the context prediction to that same observation.','Subtract corrected measurement and take the magnitude.'),
      fits(i,fmt(x-y),fmt(4-x+y),2),rival(i));},
   ({v,b,y},u,k,intro)=>cap(b?'Second fictional panel':'First fictional panel')+patches(128,128,u,64,y)+foot('Ratings   50   ·   '+v,intro));

})(typeof window==='undefined'?globalThis:window);
