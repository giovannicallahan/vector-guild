/* Scientific Computing • Numerical experiments with stated analytic references. Each mission is a deterministic
   transform of its indexed controls and playback clock. No remote data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const round=x=>Number.isSafeInteger(x)&&x>=0?x%192:0;
 const ctl=(id,label,values,type='select')=>({id,label,options:values.map(String),initial:0,type});
 const probe=(label,a,b)=>({label,values:{a,b}});
 const specimen=(scene,...questions)=>({scene,questions});
 const number=(ask,number,unit,why,clue,numericTolerance=1e-6)=>({ask,number,unit,why,clue,numericTolerance});
 function pick(seed,ask,key,b,c,why,clue){
   const answer=(seed+ask.length)%3,options=seed%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const result=(model,rows,note,task)=>({model,rows:rows.map(([a,b])=>[a,String(b)]),note,task,ready:true});
 const Cyan='#81ece2',Gold='#ffca7c',White='#eef9ff',Gray='#91acc9',Rose='#ffa095';
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
 const rect=(x,y,width,height,fill,rx=7,stroke='none',sw=2)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const line=(x,y,u,v,color=Gray,sw=4,dash='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const dot=(x,y,r,color=Cyan,rim='none',sw=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${rim}" stroke-width="${sw}"/>`;
 const poly=(pts,fill,stroke='none',sw=2)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
 const txt=(x,y,value,color=White,size=34)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}">${esc(value)}</text>`;
 const many=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const diamond=(x,y,s,col)=>poly([[x,y-s],[x+s,y],[x,y+s],[x-s,y]],col,'#142138',2);
 const beacon=(x,y,c=Cyan)=>dot(x,y,19,'none',c,2)+dot(x,y,10,c,'#061628',3)+dot(x-2,y-3,3,'white');
 const panel=(x,y,w,h)=>rect(x,y+5,w,h,'#041021',21)+rect(x,y,w,h,'#0c2037',21,'#38546f',3);
 function frame(key,title,bottom,body,f){
   const id='scinum'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="630" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#263b67"/><stop offset=".62" stop-color="#102637"/><stop offset="1" stop-color="#080b18"/></radialGradient>
     <linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#bdced7"/><stop offset=".18" stop-color="#688796"/><stop offset=".55" stop-color="#29415b"/><stop offset="1" stop-color="#0b1729"/></linearGradient></defs>
     ${rect(0,0,800,450,'url(#'+id+'n)',0)}
     ${many(46,i=>dot((i*137+17)%800,65+(i*i*31+17*i)%300,i%5===0?1.8:.9,'#8addff99'))}
     ${many(9,i=>line(400+(i-4)*54,300,400+(i-4)*136,405,'#6999ef43',2))}
     ${line(0,359,800,359,'#60789939',2)}
     ${body.replaceAll('@metal','url(#'+id+'m)')}
     ${rect(0,0,800,63,'#031125db',0)}${txt(400,43,title,White,36)}
     ${rect(0,385,800,65,'#041022ea',0)}${txt(400,429,bottom,Gold,34)}
   </svg>`;
 }


 const opts=(seed,ask,list,why,clue)=>pick(seed,ask,...list.split('|'),why,clue);
 function lesson(tag,m){
   const id='U06-P10-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
   const {film,paint,observe,transfer,advanced,controls,...lesson}=m;
   const channels=controls.map(([label,values],j)=>ctl(j?'b':'a',label,values,values.length>3?'range':'select'));
   const experiment=values=>observe(...channels.map(c=>{
     const n=values?.[c.id];
     return Number.isInteger(n)&&n>=0&&n<c.options.length?n:0;
   }));
   const draw=({time=0,mode='intro',values={},data,motion=true}={})=>{
     const intro=mode==='intro',t=Math.max(0,Math.min(16,+time||0));
     const beat=intro?Math.min(3,Math.floor(t/4)):3;
     const f=intro&&motion?(t-beat*4)/4:.75;
     const state={beat,intro,f,glide:.5-.5*Math.cos(Math.PI*f)};
     const [a,b]=film[beat];
     const d=intro?experiment({a,b}):data?.model?data:experiment(values);
     const [title,footer,body]=paint(d.model,state);
     return frame(tag,title,footer,body,state);
   };
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Scientific Computing',experiment,draw,
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i))};
 }

 function arrow(x,y,u,v,col=Cyan,width=5){
   const length=Math.hypot(u-x,v-y);
   if(length<1)return dot(x,y,4,col);
   const a=(u-x)/length,b=(v-y)/length,h=Math.min(14,.38*length);
   return line(x,y,u-a*h*.6,v-b*h*.6,col,width)+poly([[u,v],[u-h*a+.55*h*b,v-h*b-.55*h*a],[u-h*a-.55*h*b,v-h*b+.55*h*a]],col);
 }


 const Violet='#bfacff',Deep='#071a2b';
 const scan=(x,y,w,s,c=Cyan)=>line(x,y,x+w,y,Gray,3)+beacon(x+s.glide*w,y,c);
 const tag=(x,y,value,c=Cyan)=>txt(x,y,value,c,30);
 const intro=(s,t,u)=>s.intro?t:u;
 const times=(count,one,many)=>count+' '+(count===1?one:many);
 const run=(tag,m)=>lesson(String(tag),{...m,lines:speech[tag].split('|'),guide:[m.guide],trials:m.trials.map(([a,b,label])=>probe(label,a,b))});
 const state=(a,b,rows,note,task,details={})=>result({a,b,...details},rows,note,task);

 function classify(i,ask,choices,k,why,hint){
   const parts=choices.split('|');
   return pick(i,ask,parts[k],...parts.filter((_,j)=>j!==k),why,hint);
 }
 const lessons=(id,m,caseStudy)=>run(id,{...m,transfer:i=>caseStudy(i,false),advanced:i=>caseStudy(i,true)});



 const claim=classify;
 const Mint='#80eabd',Slate='#667aab';
 const card=(x,y,w,h,c=Slate)=>rect(x-w/2+3,y-h/2+5,w,h,'#030c20',16)+rect(x-w/2,y-h/2,w,h,'#111733',15,c,3);
 const chip=(x,y,w,v,c=Cyan)=>card(x,y,w,63,c)+tag(x,y+10,v,c);

 const report=(i,ask,right,a,b,why,clue)=>pick(i,ask,String(right),String(a),String(b),why,clue);
 const origin=(i,rev,n,step=5)=>n+step*i+Number(rev);

 const sum=values=>values.reduce((a,b)=>a+b,0);
 const seq=(n,f)=>Array.from({length:n},(_,j)=>f(j));
 const range=(n,start=0)=>seq(n,i=>start+i);
 const chain=values=>values.length?values.join(' → '):'None';
 function row(values,s,mark=[],y=225,idx=true){
   const step=672/values.length;
   return values.map((value,j)=>{const x=400+step*(j-(values.length-1)/2),c=mark.includes(j)?Gold:Gray;
     return chip(x,y,step-14,value,c)+(idx?tag(x,y+79,j,Cyan):'')+
       (mark.includes(j)?diamond(x,y-54,10,c):'');
   }).join('')+scan(116,354,568,s);
 }
 function meter(x,y,count,limit,c){
   return many(limit,j=>rect(x+j*436/limit,y,436/limit-6,36,j<count?c:Slate,6));
 }
 function bars(s,a,b,names,units){
   const max=Math.max(a,b,1);
   return [a,b].map((v,j)=>{const y=133+j*126,c=j?Gold:Cyan;
     return tag(143,y+22,names[j],c)+rect(252,y-18,387,64,Deep,11)+rect(252,y-18,387*v/max,64,c,10)+tag(705,y+23,v,White);
   }).join('')+scan(252,342,387,s);
 }
 const track=(x,y,X,Y,s,c=Gold)=>arrow(x,y,X,Y,c)+beacon(x+(X-x)*s.glide,y+(Y-y)*s.glide,c);
 const plan=(title,labels,values,s,caption)=>[title,caption,labels.map((l,j)=>tag(400+(j-1)*235,147,l,White)+chip(400+(j-1)*235,240,186,values[j],j===1?Gold:Cyan)).join('')+scan(130,337,540,s)];

 const show=(x,places=6)=>String(+x.toPrecision(places));
 const curve=(pts,c=Cyan,w=4)=>'<polyline points="'+pts.map(([x,y])=>show(x)+','+show(y)).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 const decimal=(x,d=4)=>Number(x.toFixed(d));
 const ask=(q,v,unit,why,hint)=>number(q,decimal(v),unit,why,hint,.000051);
 const field=(x,y,count,cols,dx,dy,s,sel=()=>false)=>many(count,j=>{
   const u=x+j%cols*dx,v=y+Math.floor(j/cols)*dy,c=sel(j)?Gold:Cyan;
   return rect(u+3,v+3,dx-8,dy-8,sel(j)?'#603b2d':'#163456',7,c,2);
 });
 const labelModes=['Approximation','Reference'];

 const speech={
   11:'A distance arrives in kilometers.|The simulation expects meters and seconds.|Watch both units travel through the calculation.|Which conversion belongs at the boundary?',
   12:'Some fractions fit binary storage exactly.|Others lie between two nearby values.|Rounding changes what the screen shows.|Did the stored value also change?',
   13:'Two estimates miss by the same distance.|Their reference scales differ enormously.|Now measure each discrepancy against its reference.|Which comparison fits the question?',
   14:'The reference approaches zero from above.|A tiny absolute difference remains.|The relative discrepancy begins to grow.|What happens at zero itself?',
   21:'Each row follows one station.|Each column represents one observation time.|The array changes orientation on screen.|Which dimension still describes a station?',
   22:'Each station has a separate offset.|Align the axes before adding anything.|A short vector can follow another axis.|Which readings receive the intended correction?',
   23:'The same array has two representations.|One uses wider numeric entries.|A second copy occupies additional space.|What belongs in the memory estimate?',
   24:'The original loop corrects every reading.|A shorter expression replaces that loop.|Check the dimensions and individual cells.|Can matching shapes hide a mistake?',
   31:'Two unknowns share a pair of equations.|Eliminate one entry below the diagonal.|Two triangular systems remain to solve.|Which quantity can we reuse?',
   32:'The second equation becomes less responsive.|A small input change now matters.|Compare the solutions before and after.|How strongly can this system amplify error?',
   33:'A solver suggests two numbers.|Substitute them into the original equations.|The remaining differences form a residual.|Which claim does that residual support?',
   34:'An estimate appears almost exact.|The residual is surprisingly small.|An independent reference reveals a larger error.|How can both observations be true?',
   41:'Two measurements bracket a missing value.|A straight line connects the endpoints.|The true curve may bend between them.|Which feature limits the estimate?',
   42:'Two endpoints have opposite signs.|The midpoint divides the search interval.|Keep the side enclosing a root.|Which assumption makes this argument valid?',
   43:'A curve rises above the baseline.|Replace each segment with a straight edge.|Add the resulting areas together.|What changes when the panels narrow?',
   44:'A benchmark has a known answer.|Compare two estimates against that reference.|One refinement reduces the observed error.|What does the comparison actually establish?',
   51:'Start from the current state.|Read the slope at this position.|A straight step advances the model.|Where does the exact path go?',
   52:'One method samples an initial slope.|Another checks a predicted midpoint.|More stages can improve the estimate.|What does that extra accuracy cost?',
   53:'The reference signal decays toward zero.|Some numerical steps cross the baseline.|Others make the oscillations grow.|Which step preserves decay over time?',
   54:'The reference orbit follows a circle.|A numerical orbit begins beside it.|Halve the step at fixed duration.|How much drift remains at the end?',
   61:'A simulation uses a repeatable stream.|The seed chooses the starting sequence.|Another operation consumes the first entry.|What else must a replay record?',
   62:'Two implementations run the same calculation.|One spends more time preparing inputs.|Several trials reveal a slower run.|Which comparison answers the original question?',
   63:'One parameter changes by a small amount.|The model output changes in response.|Compare changes on both sides.|How sensitive is the estimate nearby?',
   64:'A benchmark disagrees with an observation.|A finer grid improves the numerical result.|The model still makes a simplifying assumption.|Which part of the discrepancy remains?'
 };
 // Numerical scale. Keep the stored quantity separate from formatted output.
 lessons(11,{
   title:'Units at the interface',goal:'Convert both a distance and a duration before computing speed in metres per second.',
   prediction:opts(2,'A model expects metres. How is a distance in kilometres entered?','Multiply its value by 1000.|Divide it by 1000.|Keep the same number.','A kilometre contains a thousand metres.','Check the input label.'),
   reason:opts(1,'Why convert minutes as well as distance?','The denominator must be in seconds.|A minute is a distance.|It cancels any length conversion.','A speed in metres per second uses seconds in its denominator.','Check both dimensions.'),
   controls:[['Distance in km',['3','6','12']],['Minutes',['1','2','5']]],
   trials:[[0,0,'Convert the one-minute case.'],[1,0,'Double the distance.'],[1,1,'Double the duration too.']],
   film:[[0,0],[0,1],[1,2],[2,1]],
   observe(a,b){const m=[3,6,12][a]*1000,t=[1,2,5][b]*60;return state(a,b,[['Distance',m+' m'],['Duration',t+' s'],['Average speed',m/t+' m/s']],
     'The supplied distance is path length. Multiply kilometres by 1000 and minutes by 60 before division. The quotient gives average speed.','Vary duration independently of distance.',{m,t});},
   paint:({m,t},s)=>plan('Average speed',['Metres','Seconds','m/s'],[m,t,s.intro?'?':m/t],s,'Path length divided by duration'),
   guide:number('A 6 km path takes 2 minutes. Find average speed in metres per second.',50,'m/s','Six thousand metres divided by 120 seconds.','Convert both inputs.')
 },(i,rev)=>{
   const n=origin(i,rev,3,1),t=i%3+1;
   return specimen('A track covers '+3*n*t+' km in '+times(t,'minute','minutes')+'.'+(rev?' A return leg covers the same distance in '+3*t+' minutes.':''),
     number('Find average speed over the entire route.',rev?25*n:50*n,'m/s','Divide total metres by total seconds. Include all legs.','Do not average speeds without time weights.'),
     opts(i,rev?'Why can the average speed be positive on a round trip?':'What quantity goes in the numerator?',rev?'It uses path length.|The displacement is necessarily positive.|Minutes cancel distance.':'Path length in metres.|Area in square metres.|Duration in minutes.',
       'Path length and displacement answer different questions.','Check the quantity requested.'));
 });
 const floats=[[.1,.2,.3],[.25,.5,.75],[.1,.1,.2]];
 lessons(12,{
   title:'What the rounded display hides',goal:'Distinguish a binary floating-point value, its formatted text and a comparison against another stored value.',
   prediction:opts(1,'Two readings both display 0.30. Must their underlying numbers compare equal?','No, formatting can hide differences.|Yes, rounding proves equality.|Yes, every decimal is exact in binary.','Many stored values can share a short decimal representation.','Separate the numeric value from its printed text.'),
   reason:opts(2,'Which number can be represented exactly by a finite binary fraction?','0.25|0.1|0.3','A quarter is a negative power of two. The other reduced denominators include a factor of five.','Check the reduced denominator.'),
   controls:[['Expression',['0.1 + 0.2','0.25 + 0.5','0.1 + 0.1']],['Display',['2 decimals','17 decimals']]],
   trials:[[0,0,'Read a short display.'],[0,1,'Reveal more decimal places.'],[1,1,'Use binary-exact fractions.']],
   film:[[1,0],[0,1],[0,0],[2,1]],
   observe(a,b){const [x,y,target]=floats[a],sum=x+y,printed=sum.toFixed(b?17:2);
     return state(a,b,[['Displayed sum',printed],['Stored reference',target.toFixed(b?17:2)],['Exact numeric comparison',sum===target?'Equal':'Different'],['Absolute gap',Math.abs(sum-target)]],
       'The examples use JavaScript binary64 numbers. Decimal literals are rounded to representable values. Converting to fixed decimal text leaves the original number unchanged. Matching a stored literal need not mean mathematically exact decimal representation.','Keep both operands fixed while changing formatting.',{x,y,printed});},
   paint:({x,y,printed},s)=>[x+' + '+y,'Decimal places · '+(printed.length-2),chip(400,146,571,'Stored sum',Violet)+track(400,189,400,241,s)+chip(400,305,574,printed,Gold)],
   guide:opts(0,'Changing a display from three decimal places to six does what by itself?','Changes the formatting.|Reruns the calculation more accurately.|Corrects the measurement.','Formatting alone cannot improve the stored value.','Look at what was changed.')
 },(i,rev)=>{
   const n=origin(i,rev,22,2),k=(i+Number(rev))%2;
   return specimen('Consider the reduced fraction '+(10*n+1)+' / '+(k?10:16)+'. '+(rev?'A display rounds the stored approximation to six decimal places.':'Assume enough precision for these small integers.'),
     claim(i,'Does it have an exact finite binary expansion?','Yes.|No.|Its screen color decides.',k,
       'Reduce the denominator first. A finite binary fraction has only powers of two in its reduced denominator.','Check for an uncancelled factor of five.'),
     opts(i,rev?'Does the number of printed digits prove the original fraction was stored exactly?':'Would showing fewer digits change the stored number?',rev?'No, formatting alone cannot establish that.|Yes, six places proves exact storage.|Yes, a fraction must be exact.':'No, the underlying value stays fixed.|Yes, the denominator changes.|Yes, rounding changes every input.',
       'The printed form and the stored value serve different purposes.','Separate representation from display.'));
 });
 lessons(13,{
   title:'Measure the discrepancy',goal:'Compute absolute error in the original units and relative error against a nonzero reference.',
   prediction:opts(2,'What units belong to absolute error in a distance measured in metres?','Metres.|Seconds.|No units in every case.','Subtracting two lengths preserves length units.','Use the original physical quantity.'),
   reason:opts(1,'Why can the same absolute error matter more near a small reference?','The relative error divides by the reference magnitude.|The units grow.|The sign must reverse.','A smaller nonzero denominator gives a larger ratio.','Compare a fixed gap to each scale.'),
   controls:[['Reference in m',['1','10','100']],['Offset in m',['−0.1','+0.1','+0.5']]],
   trials:[[0,1,'Add one tenth of a metre.'],[2,1,'Keep the same gap at a larger scale.'],[0,0,'Reverse the first discrepancy.']],
   film:[[0,1],[2,1],[1,0],[0,2]],
   observe(a,b){const ref=10**a,approx=ref+[-.1,.1,.5][b],gap=Math.abs(approx-ref);
     return state(a,b,[['Estimate',show(approx)+' m'],['Absolute error',show(gap)+' m'],['Relative error',show(100*gap/ref)+'%']],
       'Absolute error is the magnitude of estimate minus reference. Divide by the magnitude of a nonzero reference for relative error and multiply by 100 for percent. Values shown here are rounded.','Hold the offset and change the reference.',{ref,approx,gap});},
   paint:({ref,approx,gap},s)=>plan('Distance comparison',['Reference','Estimate','Gap'],[ref,show(approx),show(gap)],s,'All distances in metres'),
   guide:number('A reference is 40 m. The estimate is 42 m. Give the relative error in percent.',5,'%','Two divided by forty is five percent.','Divide by the reference.')
 },(i,rev)=>{
   const n=origin(i,rev,5,1),ref=100*n,d=(i%9+1)*n;
   return specimen('Reference length '+ref+' m. Estimated length '+(ref+(rev?-d:d))+' m.',
     number(rev?'Give the relative error in percent.':'Find absolute error.',rev?i%9+1:d,rev?'%':'m','Use an absolute difference. For a percentage scale it by one hundred over the reference.','Take the magnitude.'),
     opts(i,'Which quantity is dimensionless?','Relative error.|Absolute error in metres.|The estimated length.',
       'Length divided by length has no remaining unit.','Read the ratio.'));
 });
 lessons(14,{
   title:'When the reference vanishes',goal:'Interpret a near-zero discrepancy using an explicit absolute tolerance and identify an undefined relative error.',
   prediction:opts(0,'The reference is exactly zero. Is error divided by its absolute value a usable relative metric?','No, the denominator is zero.|Yes, it always gives zero.|Yes, it always equals one.','Ordinary relative error is undefined at a zero reference.','Inspect the denominator.'),
   reason:opts(1,'Why specify an absolute tolerance near zero?','It sets a meaningful allowed difference in the original units.|It proves the reference is exact.|It hides every error.','Choose a tolerance from the intended measurement requirement.','Use a physical scale.'),
   controls:[['Reference in μm',['100','1','0']],['Offset in μm',['1','2','3']]],
   trials:[[0,0,'Start well away from zero.'],[1,0,'Keep the same gap near zero.'],[2,1,'Check a zero reference on the tolerance boundary.'],[2,2,'Exceed the tolerance.']],
   film:[[0,0],[1,0],[1,1],[2,1]],
   observe(a,b){const ref=[100,1,0][a],gap=b+1;
     return state(a,b,[['Estimate',ref+gap+' μm'],['Absolute error',gap+' μm'],['Relative error',ref?show(100*gap/ref)+'%':'Undefined at zero'],['Within 2 μm?',gap<=2?'Yes':'No']],
       'This example uses only an absolute criterion of at most two micrometres. A relative percentage uses the reference magnitude and is unavailable at zero, even for a tiny error.','Compare the absolute decision with the percentage.',{ref,gap});},
   paint:({ref,gap},s)=>plan('Absolute tolerance · 2 μm',['Reference','Estimate','Relative'],[ref,ref+gap,ref?show(100*gap/ref)+'%':'No ratio'],s,'Lengths in micrometres'),
   guide:opts(2,'At a zero reference, a gap of 2 μm is checked against an inclusive 2 μm limit. What follows?','It passes the absolute check.|It fails every check.|Its relative error is zero.','Equality passes this explicit absolute test.','The ratio is unavailable.')
 },(i,rev)=>{
   const n=origin(i,rev,5,3),k=(i+Number(rev))%3,ref=rev?1:0;
   return specimen('A displacement reference is '+ref+' nm and the estimate is '+(ref-n-k+1)+' nm. The allowed absolute error is at most '+n+' nm.',
     number('Find the magnitude of the discrepancy.',n+k-1,'nm','Subtract the reference before taking the absolute value.','Watch the negative sign.'),
     claim(i,'How does it compare with the limit?','Below.|At the limit.|Above.',k,'An inclusive test passes at equality.','Use the absolute rule.'));
 });

 // Row-major examples use station × time. Array sizes are small and bounded.
 const shapes=[[2,3],[3,3],[4,2]];
 const shapeNames=shapes.map(d=>d.join(' × '));
 function matrix(data,s,highlight=-1,labels=[]){
   const rows=data.length,cols=data[0].length,w=Math.min(136,526/cols),h=Math.min(69,270/rows);
   return data.map((line,r)=>line.map((v,c)=>{const x=400+(c-(cols-1)/2)*w,y=222+(r-(rows-1)/2)*h;
     return chip(x,y,w-9,v,r===highlight?Gold:Cyan);
   }).join('')+(labels.length?tag(101,232+(r-(rows-1)/2)*h,labels[r]):'')).join('')+scan(152,365,496,s);
 }
 const block=(r,c,fn)=>seq(r,j=>seq(c,k=>fn(j,k)));
 const base=(n,m)=>block(n,m,(r,c)=>10*(r+1)+c+1);
 const transpose=d=>block(d[0].length,d.length,(r,c)=>d[c][r]);
 const flatten=d=>d.map(row=>row.join(', ')).join(' / ');
 lessons(21,{
   title:'Where is the station axis?',goal:'Track row and column meaning, entry count and coordinates through a transpose.',
   prediction:opts(2,'Rows are stations and columns are times. What does shape (2, 3) represent?','Two stations at three times.|Three stations at two times.|Two observations in total.','The axis labels give meaning to the shape.','Read dimensions in order.'),
   reason:opts(0,'What can change when transposing a square array?','The coordinates and meanings of entries.|The total number of elements.|Every diagonal entry.','A transpose swaps the two axes. A square retains its size while off-diagonal positions exchange.','Inspect a position away from the diagonal.'),
   controls:[['Input shape',shapeNames],['View',['Original','Transpose']]],
   trials:[[0,0,'Read rows as stations.'],[0,1,'Swap axes.'],[1,1,'Try a square example.']],
   film:[[0,0],[2,0],[0,1],[1,1]],
   observe(a,b){const original=base(...shapes[a]),shown=b?transpose(original):original;
     return state(a,b,[['Shape',shown.length+' × '+shown[0].length],['Station axis',b?'Columns':'Rows'],['Elements',shown.flat().length],['Row order',flatten(shown)]],
       'Fictional entries encode one-based station and time as tens and units digits. Transposing swaps axes, leaving each reading associated with the same station and time.','Track reading 12 through the transpose.',{shown});},
   paint:({b,shown},s)=>[b?'Transposed':'Station × time','Shape · '+shown.length+' × '+shown[0].length,matrix(shown,s)],
   guide:number('Transpose a four-by-seven array. How many rows result?',7,'rows','The original columns become rows.','Swap the axes once.')
 },(i,rev)=>{
   const rows=origin(i,rev,7),cols=i%3+3;
   return specimen('An array has '+rows+' station rows and '+cols+' time columns. '+(rev?'Remove the last two station rows, then transpose.':'Transpose the array.'),
     number('How many values remain?',(rows-(rev?2:0))*cols,'values','Swap dimensions after any deletion. A transpose alone neither adds nor drops values.','Multiply the final dimensions.'),
     opts(i,'Which final axis identifies stations?','Columns.|Rows.|Neither axis.',
       'The original station rows become columns.','Track the dimension labels.'));
 });
 const offsets=[1,3,6];
 const vectorRules=['Column offset (3 × 1)','Flat offset (3,)','Scalar +1'];
 function shifted(a,b){
   const data=base(3,a?2:3),ok=b!==1||!a;
   return {input:data,output:ok?data.map((row,r)=>row.map((v,c)=>v+offsets[b===2?0:b===1?c:r])):null};
 }
 lessons(22,{
   title:'Broadcast to the right axis',goal:'Align trailing dimensions and distinguish a station offset from a time offset.',
   prediction:opts(1,'Data shape is (3, 2). Which offset shape adds one correction to each station row?','(3, 1)|(3,)|(2, 3)','A singleton trailing axis repeats the same correction across times.','Align the trailing dimensions.'),
   reason:opts(2,'Why can a flat three-vector silently correct the wrong axis on a three-by-three array?','It aligns to columns.|It always aligns to the first axis.|Square arrays forbid arithmetic.','A one-dimensional array aligns with the final axis under NumPy-style broadcasting.','Match shapes from the right.'),
   controls:[['Input',['3 × 3','3 × 2']],['Correction',vectorRules]],
   trials:[[0,0,'Apply station offsets.'],[0,1,'Align a flat vector instead.'],[1,1,'Expose an incompatible shape.']],
   film:[[0,2],[1,0],[0,1],[1,1]],
   observe(a,b){const {input,output}=shifted(a,b);
     return state(a,b,[['Input',flatten(input)],['Offset values',b===2?'1':'1, 3, 6'],['Output',output?flatten(output):'Incompatible shapes'],['Axis affected',!output?'None':['Stations','Times','All equally'][b]]],
       'Align trailing dimensions. Each pair must match or include a one. A column of shape (3, 1) repeats each station correction over every time. A flat three-vector addresses the last dimension. Scalar addition uses one value everywhere.','Inspect the first row and first column separately.',{output});},
   paint:({a,b,output},s)=>[a?'Input · 3 × 2':'Input · 3 × 3',['Column vector','Flat vector','Scalar'][b],
     output?matrix(output,s):chip(400,219,476,'Dimensions conflict',Rose)+scan(156,338,488,s)],
   guide:opts(0,'Can a flat length-four offset add directly to shape (3, 4)?','Yes, it aligns with four times.|No, the row count must be four.|Yes, it targets three stations.',
     'Four matches the trailing dimension.','Compare the last axis first.')
 },(i,rev)=>{
   const n=origin(i,rev,8),k=i%3+2;
   return specimen('Data have '+n+' station rows and '+k+' time columns. Add '+(rev?'a flat vector of length '+k:'a column with shape ('+n+', 1)')+' by trailing-axis broadcasting.',
     number('How many output cells receive an addition?',n*k,'cells','Each data entry receives a corresponding offset.','Expand only singleton or missing axes.'),
     opts(i,'What varies across that vector?',rev?'The time offset.|The station offset.|The entire shape changes.':'The station offset.|The time offset.|The number of dimensions increases.',
       'The flat vector follows the last axis. The column correction follows station rows.','Identify the non-singleton axis of the offset.'));
 });
 lessons(23,{
   title:'Count the payload',goal:'Estimate dense numeric payload and distinguish an independent copy from a view.',
   prediction:opts(2,'Holding shape fixed, what happens to raw payload when entries widen from four bytes to eight?','It doubles.|It halves.|It stays unchanged.','The element count stays fixed.','Compare bytes per element.'),
   reason:opts(1,'Why can a transposed view avoid another full payload allocation?','It can share the existing data buffer.|Transposition removes every other entry.|A view always compresses data.',
     'A strided view may share the same buffer. A materialized copy has a separate payload.','Track distinct storage buffers.'),
   controls:[['Shape',shapeNames],['Layout',['4-byte single','8-byte single','8-byte with copy','8-byte with view']]],
   trials:[[0,0,'Measure a narrow payload.'],[0,1,'Double the item size.'],[0,2,'Add an independent copy.'],[0,3,'Compare a shared view.']],
   film:[[1,0],[1,1],[0,2],[2,3]],
   observe(a,b){const [r,c]=shapes[a],size=b?8:4,n=r*c,total=size*n*(b===2?2:1);
     return state(a,b,[['Elements in original',n],['Item size',size+' bytes'],['Distinct payload',total+' bytes']],
       'Count dense, unpadded element storage only. Exclude metadata, temporary arrays and allocator overhead. The assumed transpose view shares the data buffer. The independent copy does not.','Compare payload with the count of live views.',{r,c,total});},
   paint:({b,r,c,total},s)=>[r+' × '+c+' · '+(b?8:4)+' bytes per entry',['One buffer','One buffer','Two buffers','Two views · one buffer'][b],
     field(123,107,r*c,c,121,55,s)+chip(615,220,203,total+' B',Gold)+scan(160,354,480,s)],
   guide:number('One 2 × 5 array uses eight bytes per value. Ignore metadata. Find the raw payload.',80,'bytes','Ten values each require eight bytes.','Multiply element count by width.')
 },(i,rev)=>{
   const n=origin(i,rev,8),m=i%3+2;
   return specimen('A dense '+n+' by '+m+' numeric array has eight-byte elements. Keep the original and '+(rev?'an independent copy plus a transposed view of that copy.':'one transposed view sharing its buffer.')+' Ignore metadata and padding.',
     number('Find the total distinct payload.',n*m*8*(rev?2:1),'bytes','Count distinct buffers. Added views can share a payload.','Identify which arrays own separate storage.'),
     opts(i,'Does this give total process memory?','No, overhead is excluded.|Yes, buffers are all memory.|Yes, a view has no metadata.',
       'The payload is only part of the process footprint.','Review the scope.'));
 });
 lessons(24,{
   title:'The right shape, the wrong correction',goal:'Verify a vectorized replacement against the original row loop at each output coordinate.',
   prediction:opts(0,'Two corrected arrays have the same shape. Is that enough to establish equivalence?','No, corresponding entries may differ.|Yes, every operation with that shape agrees.|Only if both have a square shape.',
     'Axis errors can preserve a square shape.','Check a nonconstant offset and an off-diagonal entry.'),
   reason:opts(2,'Why include a nonsquare test?','A faulty alignment may become incompatible.|It proves the replacement is always faster.|It makes every value equal.','A nonsquare fixture can expose an accidental match of axis lengths.','Vary both dimensions.'),
   controls:[['Input',['3 × 3','3 × 2']],['Candidate',vectorRules]],
   trials:[[0,1,'Find differences in a square case.'],[1,1,'Check a nonsquare case.'],[1,0,'Use a station column.']],
   film:[[0,0],[1,2],[1,1],[0,1]],
   observe(a,b){const {input,output}=shifted(a,b),target=input.map((row,r)=>row.map(v=>v+offsets[r]));
     const diff=output?output.map((row,r)=>row.map((v,c)=>v-target[r][c])):null,n=diff?diff.flat().filter(x=>x!==0).length:null;
     return state(a,b,[['Loop result',flatten(target)],['Candidate result',output?flatten(output):'No result'],['Mismatches',diff?n:'Shape error'],['Agreement',n===0?'Yes':'No']],
       'The original loop adds 1, 3 and 6 to station rows in order. Compare candidate minus loop at every coordinate. A scalar offset uses 1 everywhere. With incompatible dimensions there is no result to compare.','Check the shape and then every cell of the difference grid.',{diff});},
   paint:({a,b,diff},s)=>[(a?'3 × 2':'3 × 3')+' · '+['station','time','scalar'][b],'Candidate minus loop',
     diff?matrix(diff,s):chip(400,217,391,'Shape error',Rose)+scan(150,336,500,s)],
   guide:number('Two by two arrays differ in both off-diagonal entries but match on the diagonal. Count mismatches.',2,'cells','Check both positions outside the diagonal.','Count coordinates separately.')
 },(i,rev)=>{
   const n=origin(i,rev,4,1);
   return specimen('A square array has '+n+' rows. The reference adds a different integer offset to every row. The candidate '+(rev?'uses the first row offset as one scalar everywhere.':'adds those same distinct offsets in column order instead.')+' All additions are exact.',
     number('How many output cells differ from the reference?',n*(n-1),'cells','Only one set of n cells still receives its intended offset. All other entries differ.','Compare the assigned offsets rather than the initial values.'),
     opts(i,'Where do all remaining matches occur?',rev?'In the first row.|On the diagonal only.|Everywhere.':'On the diagonal.|In the first row only.|Nowhere.',
       'Distinct offsets agree only where the two assigned indices coincide.','Locate identical offsets.'));
 });

 // Small, nonsingular matrices. Infinity norms are maximum absolute entries for vectors.
 const divisors=[1,10,100,1000];
 const maxAbs=v=>Math.max(...v.map(Math.abs));
 const pair=v=>'('+v.map(n=>show(n)).join(', ')+')';
 lessons(31,{
   title:'Factor once, solve twice',goal:'Use a lower and upper triangular factorization and reuse it when only the right side changes.',
   prediction:opts(1,'A = LU and Ax = b. Which equation should be solved first using the supplied factors?','Ly = b|Ux = b|Lx = U','Set y equal to Ux and solve for y first.','Substitute the factorization.'),
   reason:opts(2,'When can these factors be reused directly?','The coefficient matrix stays fixed while b changes.|Every matrix has this same factorization.|The dimensions change arbitrarily.','New right sides do not alter the coefficient matrix.','Check what was factored.'),
   controls:[['Lower multiplier',['1','2','3']],['Right side',['First signal','Second signal']]],
   trials:[[0,0,'Eliminate the lower entry.'],[0,1,'Keep the factors and change b.'],[2,1,'Change the matrix itself.']],
   film:[[1,0],[2,0],[0,0],[0,1]],
   observe(a,b){const m=a+1,r=b?[5,5*m-3]:[4,4*m+6],y=[r[0],r[1]-m*r[0]],x2=y[1]/3,x1=(y[0]-x2)/2;
     return state(a,b,[['A rows','(2, 1), '+pair([2*m,m+3])],['Right side b',pair(r)],['Forward y',pair(y)],['Solution x',pair([x1,x2])]],
       'L has rows (1, 0) and (m, 1). U has (2, 1) and (0, 3). Solve Ly = b from the top, then Ux = y from the bottom. Both pivots are nonzero. General matrices can require row exchanges.','Hold m fixed to reuse the factors with another b.',{m,r});},
   paint:({m,r},s)=>['A = L U','b = '+pair(r),
     tag(216,121,'L',Cyan)+tag(584,121,'U',Gold)+many(4,j=>{
       const x=160+113*(j%2),y=188+90*Math.floor(j/2);
       return chip(x,y,91,[1,0,m,1][j],Cyan)+chip(x+367,y,91,[2,1,0,3][j],Gold);
     })+tag(400,239,'×',White)+scan(161,346,478,s)],
   guide:number('In a lower triangular solve, y₁ = 3 and 2y₁ + y₂ = 11. Find y₂.',5,'value','Subtract twice the first result.','Substitute y₁.')
 },(i,rev)=>{
   const n=origin(i,rev,5),m=i%3+1,y1=2*n+4;
   return specimen('Solve Ly = b then Ux = y. L has rows (1, 0), ('+m+', 1). U has (2, 1), (0, 3). The right side is '+pair([y1,m*y1+12])+'.',
     number(rev?'Find x₁.':'Find y₁ + y₂.',rev?n:y1+12,'value','Subtract m times the first row from the second to obtain y₂. Then x₂ = y₂ / 3 and x₁ = (y₁ − x₂) / 2.','Do forward substitution first.'),
     opts(i,'What changes if only b is replaced?','The solves must be repeated using the same factors.|L always doubles.|U must be discarded.',
       'A fixed coefficient matrix retains its factors.','Track the matrix separately.'));
 });
 lessons(32,{
   title:'A weak direction',goal:'Relate conditioning to amplification of a perturbation along a weakly scaled direction.',
   prediction:opts(0,'The equation 0.01x = b receives a small absolute change in b. What happens to the change in x?','It is one hundred times as large.|It is one hundred times smaller.|It disappears.','Divide the change by the coefficient.','Compare the old and new equations.'),
   reason:opts(2,'Why can the direction of a perturbation matter?','Different coordinates can have different gains.|All perturbations always attain the condition number.|The solver chooses any solution.',
     'A condition number is a worst-case measure. A particular perturbation may be less amplified.','Compare the two diagonal coefficients.'),
   controls:[['Second coefficient',['1','0.1','0.01','0.001']],['Perturbed entry',['First','Second']]],
   trials:[[0,1,'Start with equal scaling.'],[3,1,'Weaken the second coefficient.'],[3,0,'Move the perturbation to the first coordinate.']],
   film:[[1,1],[3,1],[3,0],[2,0]],
   observe(a,b){const k=divisors[a],amp=b?k:1;
     return state(a,b,[['Diagonal',pair([1,1/k])],['Condition number',k],['Absolute input change',.001],['Absolute solution change',show(.001*amp)]],
       'The two-variable diagonal system has entries 1 and d. For the infinity norm its condition number is 1/d here. A change of 0.001 in the second right-side component produces a change of 0.001/d. The first component has unit gain.','Change the direction while keeping the matrix fixed.',{k,amp});},
   paint:({b,k,amp},s)=>['Diagonal · 1 and '+show(1/k),b?'Second component perturbed':'First component perturbed',bars(s,k,amp,['Maximum','Observed'])],
   guide:number('For a diagonal matrix with entries 1 and 0.05, what is the maximum absolute perturbation gain?',20,'gain','The weak component has gain one divided by its coefficient.','Find the reciprocal.')
 },(i,rev)=>{
   const n=origin(i,rev,8,2),h=rev?3:2;
   return specimen('A diagonal system has entries 1 and 1/'+n+'. Change only the second right-side component by '+h+' thousandths.',
     number('Find the magnitude of the solution change in thousandths.',h*n,'thousandths','The change is amplified by the reciprocal of the second coefficient.','Stay in thousandths.'),
     opts(i,rev?'Does a perturbation to the first component have this same gain?':'Does this large gain alone prove a coding error?',rev?'No, its gain is one.|Yes, every direction is equally sensitive.|Yes, the matrix is always singular.':'No, the model is sensitive in that direction.|Yes, all exact solves damp noise.|Yes, division is impossible.',
       'The matrix determines directional sensitivity even for an exact solver.','Inspect the diagonal entries.'));
 });
 const guesses=[[1,2],[2,2],[1,1],[0,3]];
 lessons(33,{
   title:'Put the estimate back in',goal:'Form the residual using the original equations and measure its largest absolute component.',
   prediction:opts(2,'For the convention r = b − Ax, what should be substituted for x?','The proposed solution.|Always the exact answer.|The original matrix.','The residual checks how well a candidate satisfies the equations.','Use the candidate being tested.'),
   reason:opts(0,'What does a small absolute residual directly establish?','The equations have small absolute mismatches.|The solution error must be tiny for every matrix.|The model is physically true.',
     'Translating mismatch into solution accuracy also needs information about the inverse and scale.','Separate equation mismatch from solution error.'),
   controls:[['Candidate',['(1, 2)','(2, 2)','(1, 1)','(0, 3)']],['Inspect',['First equation','Second equation']]],
   trials:[[0,0,'Check the exact candidate.'],[1,0,'Try a changed coordinate.'],[1,1,'Read the second residual.']],
   film:[[1,0],[0,1],[2,0],[3,1]],
   observe(a,b){const [x,y]=guesses[a],r=[4-2*x-y,5-x-2*y];
     return state(a,b,[['Candidate',pair([x,y])],['Residual vector',pair(r)],['Selected component',r[b]],['Infinity norm',maxAbs(r)]],
       'The equations are 2x + y = 4 and x + 2y = 5. Use right side minus computed left side. The infinity norm is the largest absolute component.','Check the signs before taking the norm.',{r});},
   paint:({a,b,r},s)=>plan('Candidate '+pair(guesses[a]),['Left side','Target','Residual'],[4+b-r[b],4+b,r[b]],s,b?'x + 2y = 5':'2x + y = 4'),
   guide:number('The residual is (−3, 2). What is its infinity norm?',3,'units','The larger absolute value is three.','Use magnitudes.')
 },(i,rev)=>{
   const n=origin(i,rev,6),x=i+3,y=i+2;
   return specimen('The candidate is '+pair([x,y])+'. Test 2x + y = '+(2*x+y+n)+' and x + 2y = '+(x+2*y+(rev?n+2:n-1))+'. Use r = b − Ax.',
     number('Find the infinity norm of r.',n+(rev?2:0),'units','Subtract each computed left side from its target. Choose the larger magnitude.','Check both equations.'),
     claim(i,'Which equation sets that norm?','First.|Second.|Both equally.',Number(rev),'The largest mismatch controls the norm.','Compare absolute values.'));
 });
 lessons(34,{
   title:'Small residual, large error',goal:'Reconcile a tiny residual with an inaccurate coordinate using the matrix scale.',
   prediction:opts(0,'When a diagonal coefficient is tiny, can one coordinate be wrong by a full unit despite a small residual?','Yes, that mismatch is scaled down.|No, a small residual always proves accuracy.|Only if all coefficients vanish.','The matrix multiplies the error before it appears as a residual.','Check the size of the relevant coefficient.'),
   reason:opts(1,'Which check can expose this problem?','Compare with a known solution and inspect conditioning.|Print extra trailing zeros.|Ignore the weak equation.','An independent reference measures forward error. Inverse gain explains amplification.','Compare error with equation mismatch.'),
   controls:[['Second coefficient',['1','0.1','0.01','0.001']],['Estimated second entry',['0','1','1.5']]],
   trials:[[0,0,'Use the identity matrix.'],[3,0,'Keep the same estimate and weaken the equation.'],[3,1,'Restore the true coordinate.']],
   film:[[1,2],[3,2],[3,0],[0,0]],
   observe(a,b){const k=divisors[a],x=[0,1,1.5][b],error=Math.abs(x-1),residual=Math.abs(1/k-x/k);
     return state(a,b,[['Exact solution','(1, 1)'],['Residual norm',show(residual)],['Solution error norm',error],['Inverse gain',k]],
       'A is diagonal with entries 1 and d. The right side is (1, d) and the estimate is (1, x). In the infinity norm, the residual magnitude is d times the solution error here. This manufactured example isolates sensitivity.','Compare the two norms as d decreases.',{k,error,residual});},
   paint:({k,error,residual},s)=>['Second diagonal · '+show(1/k),'Maximum absolute errors',bars(s,error,Number(show(residual)),['Error','Residual'])],
   guide:number('A weak equation has coefficient 0.01 and absolute residual 0.02. What is the absolute error in that isolated coordinate?',2,'units','Divide the residual magnitude by the coefficient.','Undo the scaling.')
 },(i,rev)=>{
   const n=origin(i,rev,5,2),d=rev?1000:100;
   return specimen('A diagonal benchmark has entries 1 and 1/'+d+'. The first equation is exact. The second residual magnitude is '+n+'/'+(d*10)+'.',
     ask('Find the absolute solution error in the second coordinate. Give one decimal place.',n/10,'units','Multiply the mismatch by the reciprocal coefficient.','The absolute value removes the residual sign.'),
     opts(i,'Why is the residual smaller than the solution error?','The weak equation scales down that error.|The stored estimate must be exact.|The discrepancy vanished after rounding.',
       'A small residual alone is weak evidence in a poorly conditioned direction.','Read the diagonal scale.'));
 });
 // Analytic references separate discretization from measurement.
 function graph(s,pieces,limit=1,mark=[]){
   const X=x=>114+552*x,Y=y=>337-221*y/limit;
   return line(110,341,694,341,Gray,3)+line(110,341,110,89,Gray,3)+
     pieces.map(([pts,c])=>curve(pts.map(([x,y])=>[X(x),Y(y)]),c,5)).join('')+
     mark.map(([x,y,c])=>dot(X(x),Y(y),9,c,Deep,3)).join('')+
     scan(142,369,513,s);
 }
 const heights=[1,2,3],locations=[.25,.5,.75];
 lessons(41,{
   title:'Between the knots',goal:'Evaluate a linear interpolant and compare it with a known curved signal.',
   prediction:opts(0,'Linear interpolation halfway between two samples gives which value?','The average of the endpoint values.|Always the larger endpoint.|The average of the positions.',
     'Equal distances imply equal weights on the measured values.','Separate values from positions.'),
   reason:opts(2,'Why can an interpolated value differ from the underlying curve?','The signal can bend between samples.|The interpolant never visits its endpoints.|More digits force a straight path.',
     'The straight segment agrees at the knots. Curvature can produce interior error.','Check what is known between samples.'),
   controls:[['End x',['1','2','3']],['Fraction',['1/4','1/2','3/4']]],
   trials:[[0,1,'Compare the midpoint estimate.'],[1,1,'Double the sampling interval.'],[1,2,'Inspect the final quarter.']],
   film:[[0,0],[1,1],[2,1],[2,2]],
   observe(a,b){const h=heights[a],u=locations[b],x=h*u,y=h*h*u,exact=x*x;
     return state(a,b,[['x',x],['Interpolated',y],['Reference',exact],['Absolute error',y-exact]],
       'The reference is x². Only x = 0 and the selected endpoint are sampled. At fraction u, use u times the right value plus (1 − u) times the left. Both axes are normalized to the selected interval in the drawing.','Compare estimates at a fixed fractional position.',{u});},
   paint:({a,u},s)=>['End x · '+heights[a]+'   /   u · '+u,'Cyan curve · Gold interpolant',
     graph(s,[[seq(41,j=>[j/40,(j/40)**2]),Cyan],[[[0,0],[1,1]],Gold]],1,[[u,u*u,Cyan],[u,u,Gold]])],
   guide:number('Endpoint values are 2 and 10. Estimate halfway between them using a line.',6,'units','Weight both endpoint values equally.','Average the two samples.')
 },(i,rev)=>{
   const n=origin(i,rev,8),v=rev?3:1;
   return specimen('At x = 0 the recorded value is '+n+'. At x = 4 the value is '+(n+12)+'. Estimate at x = '+v+' using linear interpolation.',
     number('Find the interpolated value.',n+3*v,'units','The straight line climbs twelve units over four horizontal units.','Add the fraction of the total change.'),
     opts(i,'Is this guaranteed to equal the true interior value?','No, the true curve can bend.|Yes, interpolation forces the original curve straight.|Yes, because the samples are integers.',
       'The endpoint data alone do not determine an arbitrary curve.','Separate a model estimate from truth.'));
 });
 const bracket=(n,k)=>{
   let l=1,h=2;
   for(let j=0;j<k;j++){const mid=(l+h)/2;if(mid*mid<n)l=mid;else h=mid;}
   return [l,h];
 };
 lessons(42,{
   title:'A root inside the bracket',goal:'Preserve a sign-changing interval and bound the error of its midpoint.',
   prediction:opts(2,'A continuous function has strictly opposite signs at two endpoints. What is guaranteed?','At least one root between them.|A unique root in every case.|A root at both endpoints.',
     'Continuity and the intermediate value theorem ensure at least one crossing.','Check what the signs show, separate from uniqueness.'),
   reason:opts(0,'Why keep a sign change when bisecting?','It preserves a bracket around at least one root.|It guarantees an exact midpoint root.|It removes the need for continuity.',
     'If a midpoint is not itself a root, one half still brackets a crossing.','Trace signs on both sides.'),
   controls:[['Function',['x² − 2','x² − 3']],['Halvings',['0','1','2','3','4']]],
   trials:[[0,0,'Inspect the original bracket.'],[0,1,'Keep the sign-changing half.'],[1,3,'Refine the second example.']],
   film:[[0,0],[0,1],[1,2],[1,3]],
   observe(a,b){const n=a+2,[l,h]=bracket(n,b);
     return state(a,b,[['Bracket','['+l+', '+h+']'],['Midpoint',(l+h)/2],['Maximum midpoint error',(h-l)/2],['Reference',show(Math.sqrt(n),8)]],
       'On [1, 2] these functions are continuous and increasing. The root remains between the retained endpoints. Half the current bracket width bounds the error of its midpoint. The reference is rounded for display.','Compare the retained widths rather than the printed digits.',{l,h,n});},
   paint:({n,b,l,h},s)=>['x² − '+n,'Halvings · '+b,line(97,230,703,230,Gray,6)+
     line(97+606*(l-1),230,97+606*(h-1),230,Gold,14)+tag(97,299,'1')+tag(703,299,'2')+
     diamond(97+606*(Math.sqrt(n)-1),230,13,Cyan)+chip(400,132,435,'['+l+', '+h+']')+scan(178,348,444,s)],
   guide:number('A bracket has width 8. After one halving, what is the largest possible error of the new midpoint?',2,'units','The new width is four and the radius is two.','Use half the remaining width.')
 },(i,rev)=>{
   const n=origin(i,rev,4,1),k=i%3+2;
   return specimen('A continuous function starts with a sign-changing interval of width '+n*2**(k+1)+'. After '+k+' halvings no midpoint has been a root.',
     number(rev?'What is the midpoint error bound for the final bracket?':'What is the remaining interval width?',rev?n:2*n,'units','Each step halves the length. The bound for the next midpoint is half the remaining length.','Apply each halving before the final bound.'),
     opts(i,'Could opposite signs alone guarantee a root across a jump discontinuity?','No, a jump can cross zero without attaining it.|Yes, always.|Yes, because the interval is finite.',
       'The sign argument depends on continuity.','Check the function assumptions.'));
 });
 function area(power,n,midpoint=false){
   const f=x=>x**power;
   return sum(seq(n,i=>midpoint?f((i+.5)/n):(f(i/n)+f((i+1)/n))/2))/n;
 }
 const panels=[1,2,4,8];
 lessons(43,{
   title:'Areas under a curved trace',goal:'Apply composite trapezoids and compare against an exact integral.',
   prediction:opts(0,'Which heights define one trapezoid over a panel?','The two endpoint samples.|The midpoint only.|The global maximum alone.',
     'A linear segment joins the two endpoint heights.','Trace the sloping edge.'),
   reason:opts(1,'Why does the trapezoid overestimate x² on [0, 1]?','The connecting chords lie above the convex curve between endpoints.|All quadrature overestimates.|Every panel has negative width.',
     'The reference function is convex. The sign need not hold for other integrands.','Compare the segment with the curve.'),
   controls:[['Curve',['x²','x³']],['Panels',panels]],
   trials:[[0,0,'Bridge the full interval.'],[0,1,'Use two panels.'],[0,3,'Refine to eight.']],
   film:[[0,0],[1,1],[0,2],[1,3]],
   observe(a,b){const p=a+2,n=panels[b],estimate=area(p,n),exact=1/(p+1);
     return state(a,b,[['Panel width',1/n],['Trapezoids',show(estimate,8)],['Reference','1 / '+(p+1)],['Absolute error',show(Math.abs(estimate-exact),8)]],
       'On [0, 1] the integral of x to power p is 1/(p + 1) for these powers. Multiply each panel width by the mean endpoint height. Use the full values for error before rounding displays.','Halve panel width and watch the error.',{n,p});},
   paint:({p,n},s)=>['x'+(p===2?'²':'³')+' · '+n+' panels','Trapezoids on [0, 1]',
     many(n,j=>poly([[114+552*j/n,337],[114+552*j/n,337-221*(j/n)**p],[114+552*(j+1)/n,337-221*((j+1)/n)**p],[114+552*(j+1)/n,337]],'#f8bd5c37',Gold,2))+
     graph(s,[[seq(61,j=>[j/60,(j/60)**p]),Cyan]])],
   guide:number('A single panel is four units wide. Endpoint heights are 2 and 6. Find the trapezoid area.',16,'square units','Multiply width by the mean height.','Use both endpoints.')
 },(i,rev)=>{
   const n=origin(i,rev,6),m=i%3+2;
   return specimen('Two adjacent panels of equal width '+m+' have consecutive heights '+n+', '+(n+2)+' and '+(n+6)+'.'+(rev?' The exact area is '+(m*(2*n+5)-i-2)+'.':''),
     number(rev?'Find the absolute error in the trapezoid sum.':'Find the total trapezoid area.',rev?i+2:m*(2*n+5),'square units','The panel means are the first height plus one and the first height plus four. Compare the sum with the reference when given.','The middle sample is shared by both panels.'),
     opts(i,'Does more displayed precision remove the panel approximation?','No, the segment model remains.|Yes, it adds extra samples.|Yes, it proves exactness.',
       'Rounding and integration error are separate.','Check whether the panel layout changed.'));
 });
 lessons(44,{
   title:'Benchmark against a known integral',goal:'Compare two numerical rules with a common analytic reference and identical panel count.',
   prediction:opts(2,'What provides direct evidence of numerical error in a benchmark?','A known exact reference for the same problem.|Agreement between two unverified programs alone.|A longer decimal string.',
     'An analytical answer gives a direct discrepancy on a known problem.','Compare like quantities.'),
   reason:opts(0,'Can one benchmark prove that a method wins on all integrands?','No, error depends on the function and resolution.|Yes, smaller once means smaller always.|Yes, if both programs are fast.',
     'A finite comparison is limited to its cases.','Check the scope of the claim.'),
   controls:[['Panels',panels],['Rule',['Trapezoid','Midpoint']]],
   trials:[[0,0,'Inspect the endpoint estimate.'],[0,1,'Compare the midpoint.'],[3,1,'Refine the midpoint grid.']],
   film:[[1,0],[1,1],[2,0],[3,1]],
   observe(a,b){const n=panels[a],estimate=area(2,n,b),reference=1/3;
     return state(a,b,[['Estimate',show(estimate,8)],['Reference','1 / 3'],['Signed estimate minus reference',show(estimate-reference,8)],['Absolute error',show(Math.abs(estimate-reference),8)]],
       'Integrate x² on [0, 1]. Midpoint uses the center of each panel, trapezoid its endpoints. A signed discrepancy identifies overestimation or underestimation. Absolute errors compare their magnitudes.','Compare both signs, then compare error sizes.',{n,estimate});},
   paint:({b,n,estimate},s)=>plan(b?'Midpoint':'Trapezoid',['Estimate','Exact','Side'],[show(estimate,5),'1 / 3',estimate>1/3?'Above':'Below'],s,'Panels · '+n),
   guide:number('A reference is 20 and an estimate is 17. Give the absolute error.',3,'units','The magnitude of the difference is three.','Use the magnitude.')
 },(i,rev)=>{
   const n=origin(i,rev,50,8),g=i+2,k=(i+Number(rev))%3,a=n-g,b=n+g+k-1;
   return specimen('The exact integral is '+n+'. Two runs approximate it as A = '+a+' and B = '+b+'.',
     number(rev?'Find the absolute error of B.':'Find the absolute error of A.',rev?b-n:g,'units','Compare each estimate with the exact value and take the magnitude.','Compare against the reference, not the other run.'),
     claim(i,'Which result is closer?','B.|Tie.|A.',k,'A lower absolute error means closer on this precise test.','Ignore the error sign when ranking.'));
 });
 // Fixed-interval integration of autonomous first-order systems.
 const methods=['Euler','Midpoint RK2','Classical RK4'];
 const calls=[1,2,4];
 function advance(x,h,rule,rhs){
   const add=(v,a)=>x.map((z,j)=>z+h*a*v[j]);
   const k1=rhs(x);if(rule===0)return add(k1,1);
   const k2=rhs(add(k1,.5));if(rule===1)return add(k2,1);
   const k3=rhs(add(k2,.5)),k4=rhs(add(k3,1));
   return x.map((z,j)=>z+h*(k1[j]+2*k2[j]+2*k3[j]+k4[j])/6);
 }
 function integrate(start,rhs,rule,time,n){
   const trace=[start],h=time/n;
   for(let j=0;j<n;j++)trace.push(advance(trace[j],h,rule,rhs));
   return trace;
 }
 lessons(51,{
   title:'One tangent step',goal:'Apply a forward Euler update using the current slope and compare it with exact decay.',
   prediction:opts(1,'Where does forward Euler sample the slope for the next step?','At the current state and time.|Only at the final exact solution.|After an exact midpoint solve.',
     'The method extrapolates the initial slope over a step.','Locate the current point.'),
   reason:opts(2,'Why can a tangent step miss a curved path?','The true slope changes during the step.|A tangent forces the exact path straight.|Every differential equation is linear.',
     'The initial derivative is local information.','Check how the slope evolves.'),
   controls:[['Initial y',['1','2','4']],['Step',['0.25','0.5','1']]],
   trials:[[0,2,'Take one long step.'],[0,1,'Use a smaller step from the same start.'],[1,0,'Change the initial value.']],
   film:[[0,0],[1,1],[2,2],[0,1]],
   observe(a,b){const y=2**a,h=[.25,.5,1][b],value=advance([y],h,0,([v])=>[-v])[0],exact=y*Math.exp(-h);
     return state(a,b,[['Starting slope',-y],['Euler',value],['Exact decay',show(exact,8)],['Absolute error',show(Math.abs(exact-value),8)]],
       'For y′ = −y, one Euler step adds h times the current slope. The exact value after h is y₀ exp(−h). The vertical axis is scaled by the initial value. Horizontal extent is one step, so the final time changes with h.','Compare the straight step to the exact decay curve.',{y,h});},
   paint:({y,h},s)=>['y₀ = '+y+'   ·   h = '+h,'Cyan exact · Gold Euler',
     graph(s,[[seq(41,j=>[j/40,Math.exp(-h*j/40)]),Cyan],[[[0,1],[1,1-h]],Gold]],1,[[1,1-h,Gold],[1,Math.exp(-h),Cyan]])],
   guide:number('Starting from 8 with slope −8, apply a forward Euler step of 0.25.',6,'units','The increment is negative two.','Add step times slope.')
 },(i,rev)=>{
   const n=origin(i,rev,3,1);
   return specimen('The model is y′ = −y with y starting at '+(8*n)+'. Use h = 0.5 for '+(rev?'two forward Euler updates.':'one forward Euler update.'),
     number('Find the final numerical y.',(rev?2:4)*n,'units','Each update multiplies the current value by one half. Recompute the slope on every step.','Use the latest state.'),
     opts(i,'Is that value guaranteed to be the exact exponential decay?','No, it is a discrete approximation.|Yes, because the slope is exact at the start.|Yes, all rounded numbers are exact.',
       'Knowing the starting slope does not account for curvature.','Compare a line with an exponential.'));
 });
 lessons(52,{
   title:'More slopes per step',goal:'Compare Euler, explicit midpoint and classical fourth-order Runge–Kutta at one common final time.',
   prediction:opts(0,'What slope advances an explicit midpoint step?','The slope at a predicted midpoint.|Only the original slope.|The exact future endpoint slope.',
     'The initial slope predicts a midpoint. Its slope drives the full update.','Track the second function evaluation.'),
   reason:opts(2,'Why report derivative evaluations as well as step count?','Methods can use different numbers of stages.|Every stage costs zero.|The final time changes with the method.',
     'For this direct implementation one step uses one, two or four derivative evaluations.','Count stage calls separately.'),
   controls:[['Method',methods],['Steps',panels]],
   trials:[[0,1,'Compare two Euler steps with the reference.'],[1,1,'Change to midpoint.'],[2,1,'Use four stages per step.']],
   film:[[0,0],[1,0],[2,1],[2,2]],
   observe(a,b){const n=panels[b],trace=integrate([1],x=>x,a,1,n),end=trace[n][0];
     return state(a,b,[['Step',1/n],['Final estimate',show(end,9)],['Exact reference',show(Math.E,9)],['Absolute error',show(Math.abs(end-Math.E),7)],['Derivative calls',n*calls[a]]],
       'Integrate y′ = y from y(0) = 1 to t = 1. The exact answer is e. Explicit midpoint evaluates a predicted half-step. Classical RK4 combines four slopes with weights 1, 2, 2, 1 divided by six. The segment drawing joins computed nodes.','Compare error at fixed step count and then at equal derivative counts.',{n,trace});},
   paint:({a,n,trace},s)=>[methods[a]+' · '+times(n,'step','steps'),'Cyan exp(t) · Gold computed',
     graph(s,[[seq(51,j=>[j/50,Math.exp(j/50)]),Cyan],[trace.map(([v],j)=>[j/n,v]),Gold]],3,trace.map(([v],j)=>[j/n,v,Gold]))],
   guide:number('For y′ = y, begin at 8 and take an explicit midpoint step with h = 0.5. What is the updated value?',13,'units',
     'The predicted midpoint is ten, so add five to the original eight.','Use the midpoint slope for the full step.')
 },(i,rev)=>{
   const n=origin(i,rev,4,1),k=(i+Number(rev))%3;
   return specimen('A fixed interval uses '+n+' steps of '+methods[k]+'. '+(rev?'Repeat over the same interval with half the step size.':'Every stage makes one derivative call.')+' No calls are reused.',
     number(rev?'How many derivative calls in both runs combined?':'How many derivative calls in the run?',n*calls[k]*(rev?3:1),'calls','The full interval needs twice as many steps after halving h. Multiply each count by the number of stages.','Count both runs only if requested.'),
     claim(i,'Which stage description fits?','One current slope.|A predicted midpoint drives the update.|A weighted combination of four slopes.',k,
       'The one, two and four stage methods sample different states.','Match the method to its evaluation pattern.'));
 });
 const stepSizes=[.25,.75,1,1.25];
 lessons(53,{
   title:'When a decaying model grows',goal:'Classify forward Euler decay by the magnitude and sign of its one-step multiplier.',
   prediction:opts(2,'For y′ = −2y with h = 1, the Euler factor is −1. What happens?','Sign alternates without decay.|The exact decay is reproduced.|The magnitude doubles each time.',
     'The magnitude stays constant while the sign changes.','Take the absolute value of the multiplier.'),
   reason:opts(1,'Which multiplier magnitude guarantees decay of this linear recurrence to zero?','Less than one.|Greater than one.|Exactly one.',
     'Repeated multiplication by a factor of magnitude below one drives the solution to zero.','Separate boundedness from decay.'),
   controls:[['Step',stepSizes],['Steps',['2','4','6']]],
   trials:[[0,1,'Observe positive decay.'],[1,1,'Observe alternating decay.'],[2,1,'Test the boundary.'],[3,1,'Exceed the boundary.']],
   film:[[0,2],[1,1],[3,2],[2,0]],
   observe(a,b){const h=stepSizes[a],n=2*(b+1),series=integrate([1],([v])=>[-2*v],0,h*n,n).flat(),q=1-2*h;
     return state(a,b,[['Multiplier',q],['After selected steps',series[n]],['Behavior',['Positive decay','Alternating decay','Alternating without decay','Growing oscillation'][a]],['Exact value',show(Math.exp(-2*h*n),6)]],
       'The test problem y′ = −2y starts at 1. Euler multiplies by 1 − 2h. Magnitude one is bounded here but does not decay. The true curve stays positive. These examples compare behavior per step, not errors at a common final time. The plot rescales vertically.','Cross the stability boundary and inspect the multiplier.',{n,h,series});},
   paint:({n,h,series},s)=>['Euler · h = '+h,'Steps · '+n,
     line(107,221,692,221,Gray,4)+curve(series.map((v,j)=>[114+552*j/n,221-v*116/maxAbs(series)]),Gold,5)+
       curve(seq(61,j=>[114+552*j/60,221-116*Math.exp(-2*h*n*j/60)/maxAbs(series)]),Cyan,4)+scan(132,361,536,s)],
   guide:opts(2,'A factor of −0.5 produces which sequence behavior?','Alternating decay.|Monotonic positive growth.|Constant magnitude.',
     'The negative sign alternates. The magnitude halves.','Check sign and size separately.')
 },(i,rev)=>{
   const k=(i+Number(rev))%3,n=origin(i,rev,7,1),h=[.75,1,1.25][k];
   return specimen('Euler on y′ = −2y starts with y = '+(4*n)+' and uses h = '+h+'.',
     number(rev?'What is the magnitude after two steps?':'What is the magnitude after one step?',4*n*[.5,1,1.5][k]**(rev?2:1),'units',
       'Use the magnitude of one minus twice the step size for each update.','The requested magnitude cannot be negative.'),
     claim(i,'What happens to the amplitude over many steps?','It decays.|It stays constant.|It grows.',k,
       'Compare the factor magnitude with one.','The sign describes alternation, not decay.'));
 });
 const orbitSteps=[2,4,8,16,32];
 const gravity=([x,y,vx,vy])=>{
   const r=Math.hypot(x,y),f=-1/(r*r*r);
   return [vx,vy,f*x,f*y];
 };
 function orbit(rule,n){
   const trace=integrate([1,0,0,1],gravity,rule,Math.PI/2,n);
   const [x,y,vx,vy]=trace[n],r=Math.hypot(x,y);
   return {n,trace,r,error:Math.hypot(x,y-1),energy:(vx*vx+vy*vy)/2-1/r+.5};
 }
 function flight(d,s){
   const {n,trace}=d,scale=92,point=([x,y])=>[209+x*scale,250-y*scale];
   const v=s.intro?s.glide*n:n,j=Math.min(n-1,Math.floor(v));
   const ship=point(trace[j].map((x,k)=>x+(v-j)*(trace[j+1][k]-x)));
   return dot(209,250,scale,'none',Cyan,4)+many(15,j=>line(209,250,209+Math.cos(j*.42)*23,250+Math.sin(j*.42)*23,Gold,3))+
     dot(209,250,15,Gold,White,2)+curve(trace.map(point),Gold,4)+diamond(209,158,10,Cyan)+beacon(...ship,Gold)+
     tag(552,145,'Endpoint error',Cyan)+chip(552,204,322,s.intro?'Compare paths':show(d.error,5),Gold)+
     tag(552,300,n+' steps',White)+scan(406,341,292,s);
 }
 lessons(54,{
   title:'A quarter orbit',goal:'Compare numerical orbital drift at a common final time, including cost and endpoint error against an analytic circle.',
   prediction:opts(1,'Which change makes a step refinement comparison fair?','Halve the step and double the step count.|Halve the step but keep the count.|Change the initial speed as well.',
     'The first option preserves the physical endpoint while refining the interval.','Multiply step by count.'),
   reason:opts(0,'Why check position error in addition to radius drift?','A point can lie on the circle at the wrong angle.|Radius alone captures orbital phase.|A smaller radius always means an earlier orbit.',
     'Radial and phase errors differ. Compare the full position with the exact endpoint.','Inspect the final angle.'),
   controls:[['Method',methods],['Steps',orbitSteps]],
   trials:[[0,1,'Run four Euler steps.'],[0,2,'Halve the step.'],[1,2,'Use a predicted midpoint.'],[2,2,'Compare four stages.']],
   film:[[1,1],[0,0],[0,1],[2,2]],
   observe(a,b){const n=orbitSteps[b],d=orbit(a,n);
     return state(a,b,[['Step',show(Math.PI/(2*n),8)],['End position',pair(d.trace[n].slice(0,2))],['Position error',show(d.error,7)],['Signed radius drift',show(d.r-1,7)],['Signed energy drift',show(d.energy,7)],['Derivative calls',calls[a]*n]],
       'Dimensionless inverse-square attraction has GM = 1. Start at (1, 0) with velocity (0, 1). The exact circle reaches (0, 1) at π/2 and has specific energy −1/2. The gold path joins numerical positions. Error uses the full position vector before rounding. These short runs cannot certify long-term stability.','Find the fewest tested midpoint steps with endpoint error below 0.01.',d);},
   paint:({a,...d},s)=>[methods[a]+' · quarter orbit','Cyan reference · Gold numerical',flight(d,s)],
   guide:number('A run takes 18 steps. Keep the same final time but halve the step size. How many steps are needed?',36,'steps','Twice as many steps cover the same duration.','Keep time fixed.')
 },(i,rev)=>{
   const n=origin(i,rev,4,1),k=(i+Number(rev))%3,t=i+2,err=[16*t,4*t,t],limit=[18*t,6*t,2*t][k];
   return specimen('A fixed-duration midpoint orbit benchmark uses '+[n,2*n,4*n].join(', ')+' steps. Measured position errors are '+err.join(', ')+' micro-units respectively. The maximum allowed error is '+limit+' micro-units. Each step needs two derivative calls.',
     number(rev?'What is the derivative cost of the least costly passing run?':'What is the smallest tested step count that passes?',n*2**k*(rev?2:1),rev?'calls':'steps',
       'Reject runs above the limit and select the fewest steps among survivors. Count two calls per step only when asked.','Use the measured error at the fixed final time.'),
     opts(i,'What claim does this test warrant?','A passing endpoint on this interval.|A guarantee for all future orbits.|Proof that phase errors are impossible.',
       'Measured accuracy at one final time limits the scope of the evidence.','A passing short run gives no universal guarantee.'));
 });
 // Reproducibility labs use explicit streams and timing fixtures, never device timings.
 const streams=[[4,9,1,6,5],[8,2,7,4,9],[3,7,1,8,2]];
 lessons(61,{
   title:'The replay starts one draw later',goal:'Track a seed label, stream version and consumption order in a reproducible run.',
   prediction:opts(0,'Two replays use one starting stream. Can an extra early draw affect later samples?','Yes, it changes the stream position.|No, a seed guarantees every result.|Only if the screen size changes.',
     'Draw order determines which entries become retained observations.','Track the current position.'),
   reason:opts(1,'What belongs with a seed in the replay record?','Generator version, parameters and draw order.|The final chart color only.|The elapsed time alone.',
     'A replay needs compatible software, inputs and the sequence of operations.','Identify the conditions held fixed.'),
   controls:[['Seed label',['A','B','C']],['Discard first',['0 draws','1 draw','2 draws']]],
   trials:[[0,0,'Read the first sample.'],[0,1,'Discard one earlier draw.'],[1,1,'Change the starting seed.']],
   film:[[0,0],[2,0],[2,1],[1,2]],
   observe(a,b){const retained=streams[a].slice(b,b+3);
     return state(a,b,[['Fixed stream',streams[a].join(', ')],['Retained',retained.join(', ')],['Sum',sum(retained)],['Version','Demo 1']],
       'Each seed selects one explicit five-entry classroom trace. A chosen number of initial draws is discarded before retaining three. The fixed traces illustrate replay order only. They are not a random number generator.','Repeat a seed with and without earlier consumption.',{retained});},
   paint:({a,b},s)=>['Demo 1 · seed '+['A','B','C'][a],'Gold · retained sample',row(streams[a],s,range(3,b))],
   guide:number('A trace is 9, 2, 5, 4. Skip the first entry and sum the next two.',7,'units','The retained values are two and five.','Advance the stream before selecting.')
 },(i,rev)=>{
   const n=origin(i,rev,12)+3*Number(rev);
   return specimen('The fixed trace reads '+[n,n+3,n-2,n+1,n+4].join(', ')+'. '+(rev?'Two earlier draws are consumed.':'One earlier draw is consumed.')+' Retain the next two entries.',
     number('Find their sum.',rev?2*n-1:2*n+1,'units','Advance past consumed positions, then take exactly two.','Start counting after the skipped entries.'),
     opts(i,'Do identical seed labels alone guarantee replay across unrelated generator versions?','No, the stream rules can differ.|Yes, labels override software.|Yes, every version emits identical samples.',
       'Version changes may alter a generated stream.','Check how the numbers were produced.'));
 });
 const timings=[[[9,4,21],[3,4,2]],[[8,5,6],[2,2,2]],[[2,3,2],[10,8,9]]];
 const median=v=>[...v].sort((a,b)=>a-b)[1];
 lessons(62,{
   title:'Where did the milliseconds go?',goal:'Separate setup from computation and summarize repeated synthetic timings consistently.',
   prediction:opts(1,'Which measurement includes both preparation and solving for a single request?','The full request time.|The solve-only interval.|The number of outputs.',
     'A full request includes every stage in scope.','Check the timing boundary.'),
   reason:opts(2,'Why inspect repeated trials?','An isolated slow run may not represent typical performance.|The fastest trial proves the whole distribution.|Repeating always eliminates overhead.',
     'One observation cannot describe timing variation.','Compare all trials under a fixed protocol.'),
   controls:[['Implementation',['A','B','C']],['Scope',['Solve only','Setup plus solve']]],
   trials:[[0,0,'Inspect the solver alone.'],[0,1,'Include setup.'],[2,1,'Compare another full request.']],
   film:[[1,0],[2,1],[0,1],[0,0]],
   observe(a,b){const [setup,solve]=timings[a],runs=solve.map((x,j)=>x+(b?setup[j]:0));
     return state(a,b,[['Setup ms',setup.join(', ')],['Solve ms',solve.join(', ')],['Measured ms',runs.join(', ')],['Median ms',median(runs)]],
       'Times are fabricated for equivalent outputs at a fixed workload. In each paired trial first add the included costs. Then take the middle of the three sorted timings. The median is a descriptive summary. No actual device benchmark runs here.','Compare solve-only and full-request rankings.',{runs});},
   paint:({a,b,runs},s)=>plan('Implementation '+['A','B','C'][a],['Trial 1','Trial 2','Trial 3'],runs,s,b?'Setup and solve · ms':'Solve only · ms'),
   guide:number('The full-request times are 19, 9 and 12 ms. Find their median.',12,'ms','Sort before choosing the middle observation.','Remove the smallest and largest times.')
 },(i,rev)=>{
   const n=origin(i,rev,7),s=[n+3,n-3,n+7],v=[n-2,n+5,n];
   return specimen('Three paired trials have setup times '+s.join(', ')+' ms and solve times '+v.join(', ')+' ms respectively.',
     number(rev?'Find the median full time in ms.':'Find the median solve time in ms.',rev?2*n+2:n,'ms',
       'For a full run, add costs within each pair before sorting. Separate medians need not sum to the median total.','Use the selected scope.'),
     opts(i,'What else is needed for a fair comparison of implementations?','Check matching inputs and equivalent outputs.|Keep only an outlier.|Change problem size on one side.',
       'A faster result is not sufficient if the task differs.','Fix the work being measured.'));
 });
 const changes=[.01,.1,.5];
 lessons(63,{
   title:'A change on either side',goal:'Estimate local sensitivity with a centered difference and distinguish it from an input uncertainty.',
   prediction:opts(2,'Which difference estimates a local derivative using points on both sides of p?','[f(p + h) − f(p − h)] / (2h)|f(p + h) + f(p − h)|f(p) / h in every case',
     'The two sample points are separated by twice the increment.','Measure the horizontal spacing.'),
   reason:opts(1,'Why might a sensitivity estimate change with the perturbation size?','A curved response has different slopes across the interval.|Changing h changes the units.|All nonlinear responses are flat.',
     'A finite difference averages change over a nonzero interval. Extremely small differences can also lose precision.','Compare a secant with a tangent.'),
   controls:[['Parameter p',['1','2','3']],['Step',changes]],
   trials:[[1,2,'Inspect a broad perturbation.'],[1,0,'Shrink the interval.'],[2,0,'Change the base parameter.']],
   film:[[0,1],[1,2],[1,0],[2,0]],
   observe(a,b){const p=a+1,h=changes[b],low=(p-h)**3,high=(p+h)**3,slope=(high-low)/(2*h);
     return state(a,b,[['Response below',show(low,8)],['Response above',show(high,8)],['Centered slope',show(slope,8)],['Exact local slope',3*p*p]],
       'For the dimensionless model f(p) = p³, the centered quotient is 3p² + h² in exact arithmetic. The true derivative is 3p². A sensitivity reports output change per input unit. A separate input uncertainty would be needed to estimate output uncertainty.','Vary h independently of p.',{p,h,slope});},
   paint:({p,h,slope},s)=>plan('p = '+p+' · h = '+h,['Estimate','Exact','Gap'],[show(slope,6),3*p*p,show(h*h)],s,'Centered sensitivity'),
   guide:number('The two responses are 7 and 13, separated in input by 0.5. Find the slope.',12,'gain','Divide the rise of six by one half.','The full span is already given.')
 },(i,rev)=>{
   const n=origin(i,rev,9),h=rev?2:1;
   return specimen('A response is '+n+' at p − '+h+' and '+(n+2*h*(n+1))+' at p + '+h+'. '+(rev?'Use a local linear estimate for an input change of +3.':'Estimate the centered slope.'),
     number(rev?'What output change does that linear model predict?':'What is the centered estimate?',(n+1)*(rev?3:1),rev?'output units':'output per input','Use the difference divided by the full spacing. Multiply by the requested input change only for the linear prediction.','Separate slope from predicted change.'),
     opts(i,'Does this establish exact behavior far away?','No, the estimate is local.|Yes, all responses are linear.|Yes, finite differences eliminate model uncertainty.',
       'The estimate describes the chosen neighborhood.','Check the scope.'));
 });
 lessons(64,{
   title:'A finer grid, a persistent gap',goal:'Decompose the signed discrepancy into numerical error and model-to-reference mismatch on a repeatable benchmark.',
   prediction:opts(0,'A numerical estimate approaches the exact solution of a simplified model. Must it now agree with independent data?','No, the model can still differ from the data.|Yes, a fine mesh guarantees the model.|No, numerical error must keep growing.',
     'Solving a model accurately is distinct from matching a separate reference.','Define the two comparisons.'),
   reason:opts(2,'Which comparison isolates numerical error when an analytic solution is available?','Numerical output minus exact model prediction.|Only the measured runtime.|Exact model prediction minus independent data.',
     'Compare the estimate with the same mathematical model before interpreting a mismatch with data.','Keep the model fixed.'),
   controls:[['Panels',panels],['Reference offset',['0','+0.02','−0.02']]],
   trials:[[0,1,'Start with an offset reference.'],[3,1,'Refine the identical model.'],[3,0,'Remove the offset.']],
   film:[[0,0],[1,2],[2,1],[3,1]],
   observe(a,b){const n=panels[a],estimate=area(2,n),reference=1/3+[0,.02,-.02][b],num=estimate-1/3,model=1/3-reference;
     return state(a,b,[['Numerical estimate',show(estimate,8)],['Exact model','1 / 3'],['Independent target',show(reference,8)],['Numerical error',show(num,7)],['Model minus target',show(model,7)],['Total signed gap',show(estimate-reference,7)],['Unique sample points',n+1]],
       'The numerical method integrates x² on [0, 1] by composite trapezoids. An exact synthetic target is the analytic integral plus the chosen offset. Numerical minus model plus model minus target equals numerical minus target. Rounded displays can differ in their last digit. For real measurements, target uncertainty would also matter.','Repeat the same setting and refine one grid while holding the reference fixed.',{num,model});},
   paint:({a,b,num,model},s)=>plan(times(panels[a],'panel','panels')+' · offset '+['0','+0.02','−0.02'][b],['Numerical','Model','Total'],[show(num,4),show(model,4),show(num+model,4)],s,'Signed discrepancies'),
   guide:number('A model predicts 20, the numerical output is 23, and an independent target is 18. Give numerical minus target.',5,'units','Numerical error is three and the model offset is two.','Keep both signs consistent.')
 },(i,rev)=>{
   const n=origin(i,rev,30),numerical=i+2,bias=(i%3+1)*(rev?-1:1),model=n+bias;
   return specimen('The exact model predicts '+model+' units. An independent exact target is '+n+' units. A coarse run gives '+(model+3*numerical)+' and the refined run gives '+(model+numerical)+'. All four refer to the same endpoint.',
     number(rev?'How much did absolute numerical error shrink?':'What is the refined numerical error magnitude?',numerical*(rev?2:1),'units',
       'Use the exact model as the numerical reference at both resolutions. Compare the two magnitudes if asked.','Separate numerical and model discrepancies.'),
     claim(i,'Where is the exact model relative to the independent target?','Above.|Below.|Equal.',Number(rev),
       'Refinement does not change the exact model prediction.','Compare the two references directly.'));
 });
})(typeof window==='undefined'?globalThis:window);
