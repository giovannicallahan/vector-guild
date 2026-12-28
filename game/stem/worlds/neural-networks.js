/* Neural Networks • Bounded educational neural network traces. Each mission is a deterministic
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
   const id='skyNN'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="630" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#443d73"/><stop offset=".62" stop-color="#14223f"/><stop offset="1" stop-color="#080b18"/></radialGradient>
     <linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#bdced7"/><stop offset=".18" stop-color="#688796"/><stop offset=".55" stop-color="#29415b"/><stop offset="1" stop-color="#0b1729"/></linearGradient></defs>
     ${rect(0,0,800,450,'url(#'+id+'n)',0)}
     ${many(46,i=>dot((i*137+17)%800,65+(i*i*31+17*i)%300,i%5===0?1.8:.9,'#8addff99'))}
     ${many(9,i=>line(400+(i-4)*54,300,400+(i-4)*136,405,'#ba90f22c',2))}
     ${line(0,359,800,359,'#60789939',2)}
     ${body.replaceAll('@metal','url(#'+id+'m)')}
     ${rect(0,0,800,63,'#031125db',0)}${txt(400,43,title,White,36)}
     ${rect(0,385,800,65,'#041022ea',0)}${txt(400,429,bottom,Gold,34)}
   </svg>`;
 }


 const opts=(seed,ask,list,why,clue)=>pick(seed,ask,...list.split('|'),why,clue);
 function lesson(tag,m){
   const id='U07-P03-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Neural Networks',experiment,draw,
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
 const relu=z=>Math.max(0,z);
 const mean=xs=>sum(xs)/xs.length;
 const pair=xs=>'('+xs.join(', ')+')';
 const trials=[[0,0,'Start'],[1,0,'Change the first control'],[1,1,'Keep it and change the second']];
 const film=[[0,0],[1,0],[0,1],[1,1]];
 const node=(x,y,v,c)=>dot(x,y,40,'@metal','#000919',3)+dot(x,y,33,Deep,c,3)+txt(x,y+10,v,c,29);
 function circuit(layers,s,back=false){
   const pts=layers.map((l,j)=>l.map((v,k)=>[130+540*j/(layers.length-1),223+93*(k-(l.length-1)/2)]));
   let wires='',lights='';
   for(let j=0;j<layers.length;j++){
     for(const [k,[x,y]] of pts[j].entries()){
       const c=[Cyan,Violet,Gold,Rose][j];
       lights+=node(x,y,layers[j][k],c);
       if(j)for(const [u,v] of pts[j-1]){
         const p=back?1-s.glide:s.glide;
         wires+=line(u,v,x,y,'#040b1e',11)+line(u,v,x,y,back?Rose:c,3)+diamond(u+(x-u)*p,v+(y-v)*p,9,White);
       }
     }
   }
   return wires+lights;
 }
 function history(series,s,index){
   const low=Math.min(0,...series.flat()),high=Math.max(1,...series.flat());
   const Y=v=>325-210*(v-low)/(high-low),X=i=>108+i*584/(series[0].length-1);
   return panel(53,85,694,277)+many(5,j=>line(91,115+j*52,709,115+j*52,'#415274',2,'7 7'))+
     line(X(index),102,X(index),345,White,3,'7 7')+
     series.map((vs,j)=>curve(vs.map((v,i)=>[X(i),Y(v)]),j?Gold:Cyan,5)+vs.map((v,i)=>j?diamond(X(i),Y(v),14,Gold):dot(X(i),Y(v),10,Cyan,Deep,2)).join('')).join('')+
     line(108+584*s.glide,102,108+584*s.glide,345,Violet,3);
 }
 const whyStudy='Hold the data, split, budget and evaluation rule fixed.';
 const signed=x=>x>0?'+'+x:String(x);
 const minAt=xs=>xs.indexOf(Math.min(...xs));

 const speech={
 11:'Two sensors describe one passing comet.|Brightness arrives beside a motion reading.|Their positions carry meaning for our model.|What changes if the channels trade places?',
 12:'A narrow wire carries a strong signal.|Its neighbor responds in the opposite direction.|Watch both signals enter the same unit.|How much influence does each one have?',
 13:'A gate waits beyond the weighted sum.|Some signals arrive below the threshold.|Others land exactly on the boundary.|Trace the output as the input rises.',
 14:'The detector has two input channels.|Follow both paths toward the central gate.|A separate dial adjusts the background level.|Can you reconstruct the final reading?',
 21:'Each row records a different example.|Colored columns keep the features together.|A hidden layer has several output channels.|Which dimensions meet inside the product?',
 22:'Several layers sit between two sensors.|Each stage can shift or scale values.|Now place a gate between the stages.|Look for a bend in the response.',
 23:'This layer listens for opposite patterns.|Follow a signal through each hidden unit.|The last layer combines both readings.|Which hidden path contributes this time?',
 24:'Two samples reach the same network.|Their hidden patterns may look quite different.|Each sample travels through identical connections.|Trace their individual scores before comparing.',
 31:'Our prediction misses a known target.|The bowl measures the cost of missing.|The slope depends on where we stand.|Which direction would reduce this error?',
 32:'A dial controls an intermediate signal.|Another stage transforms that signal again.|Consider a tiny change at the entrance.|How strongly does the output respond?',
 33:'Two branches share a single parameter.|Each branch affects a final prediction.|Follow their influence back toward the source.|How should those contributions meet?',
 34:'We can inspect a derivative two ways.|The first follows the mathematical graph.|The second nudges a parameter both ways.|How closely should these estimates agree?',
 41:'Different examples suggest different weight changes.|Collect several examples into one batch.|Their suggestions can pull in opposite directions.|Which way will the combined update move?',
 42:'A gradient suggests a downhill direction.|The learning rate sets the distance.|Several steps can cross the minimum.|Does each step improve the result?',
 43:'Two hidden units start with matching weights.|They see the same training example.|Now give them slightly different starting points.|Do their responses stay together?',
 44:'A training trace begins to oscillate.|The loss curve tells another story.|Compare a gentler step on identical data.|Which change brings the run under control?',
 51:'Our model revisits familiar training examples.|A second curve tracks unseen validation data.|The two traces begin to separate.|Which curve guides a model choice?',
 52:'A checkpoint stores a moment in training.|Some improvements arrive after a pause.|Choose how long you can wait.|Which saved weights would you restore?',
 53:'Several weight settings fit these measurements.|A penalty changes the cost of each.|Turn the penalty up and compare again.|Which solution offers the lowest combined cost?',
 54:'The test labels remain under seal.|Several checkpoints compete on validation evidence.|A memory limit narrows the field.|Which eligible checkpoint earns a final evaluation?',
 61:'Our detector now has another feature.|A second run leaves that feature out.|Other changes could cloud the comparison.|What can this pair actually tell us?',
 62:'Training begins from different random starting points.|Pair the runs under matched conditions.|Some changes help only particular runs.|How consistent is the observed improvement?',
 63:'Wider layers need more stored weights.|Extra examples increase the work per batch.|Follow each connection into its destination.|Which costs grow with batch size?',
 64:'A redesigned network enters a matched trial.|Look across seeds and resource budgets.|One summary might hide a losing run.|What claim will the evidence support?'
 };

 lessons(11,{
   title:'The swapped channels',goal:'Distinguish the meaning and order of features from the size of a vector.',
   prediction:opts(2,'A model expects brightness first and speed second. May a two-slot input still be wrong?','Yes, the features could trade places.|No, only the length matters.|No, two numbers are interchangeable.','A learned input position is tied to a feature meaning.','Check which value reaches each weight.'),
   reason:opts(0,'What records which feature belongs in each position?','The saved feature order.|The number of predictions.|The largest signal.','Apply the same feature schema used in training.','Imagine a file with two columns and no headings.'),
   controls:[['Comet',['A','B','C']],['Feed',['Brightness first','Speed first']]],trials,film,
   observe(a,b){const pair0=[[2,5],[4,1],[3,3]][a],x=b?[...pair0].reverse():pair0,out=2*x[0]+x[1];
     return state(a,b,[['Brightness, speed',pair(pair0)],['Fed slots',pair(x)],['Score',out],['Order as trained',b?'No':'Yes']],'These features are scaled. Score = 2 × first slot + second slot. Even a swap that leaves this score unchanged can violate the schema.','Find a swap the score fails to reveal.',{x,out});},
   paint:({a,b,x,out},s)=>['Comet '+['A','B','C'][a]+'   •   '+(b?'Speed':'Brightness')+' first','First slot × 2    +    second slot',circuit([x,['×2','×1'],[out]],s)],
   guide:number('A comet has scaled brightness 3 and speed 1. What score does the trained order give?',7,'score','Double brightness and add speed.','The first slot carries brightness.')
 },(i,rev)=>{const v=origin(i,rev,4),x=2+v,score=2*v+x;
   return specimen('Brightness is '+v+' and speed is '+x+' in scaled units. A score doubles its first slot and adds its second. Training put brightness first.'+(rev?' The uploaded file reverses the slots.':''),
    number(rev?'What score does the reversed file produce without repair?':'What score does the intended order produce?',rev?2*x+v:score,'score','Multiply the value actually in slot one by two, then add slot two.','Which feature arrived first?'),
    claim(i,'How should future files be aligned?','Put brightness first.|Put speed first.|Sort each record by value.',0,'The same feature must reach the same learned weight.','Use training order.'));
 });
 lessons(12,{
   title:'Signed connections',goal:'Separate input value from the weight and its signed contribution.',
   prediction:opts(0,'A positive input grows while its weight is negative. What happens to its contribution?','It falls.|It rises.|It must remain zero.','The contribution is a product. A negative multiplier reverses direction.','Compare multiplying by plus and minus one.'),
   reason:opts(1,'A connection has weight zero. What reaches the sum from it?','Zero for any finite input.|Its full input.|The bias twice.','The product is zero independently of the other connections.','Is an input added directly or multiplied first?'),
   controls:[['Input x',['1','2','3']],['Weight w',['−2','0','2']]],trials,film,
   observe(a,b){const x=a+1,w=2*b-2,c=x*w;
     return state(a,b,[['Product wx',c],['Other contribution',4],['Sum',c+4]],'Add signed contributions. An inhibitory weight lowers the sum for a positive input.','Compare opposing, missing and reinforcing signals.',{x,w,c});},
   paint:({x,w,c},s)=>['Weight '+signed(w)+'   •   x = '+x,'Contributions '+signed(c)+' and +4',circuit([[x,4],[c,4],[c+4]],s)],
   guide:number('A unit has terms 5 × 2 and 3 × (−2). What is their sum?',4,'score','Sum ten and negative six.','Keep the sign on each product.')
 },(i,rev)=>{const n=origin(i,rev,6),w=2+i%3,total=n*w-4;
   return specimen('Two connections feed a sum with no bias. One has input 2 and weight −2. The other has weight '+w+(rev?'. Their sum is '+total+'.':' and input '+n+'.'),
     number(rev?'What input reaches the positive weight?':'What sum reaches the unit?',rev?n:total,rev?'input units':'score','Use sum = input × positive weight − 4.','Keep the negative product before combining.'),
     claim(i,'If the negative weight becomes zero and inputs stay fixed, how does the sum change?','It rises.|It falls.|It stays fixed.',0,'A negative contribution disappears.','Which term was removed?'));
 });
 lessons(13,{
   title:'At the rectifier',goal:'Trace a rectified linear unit, including the zero boundary.',
   prediction:opts(1,'What does a ReLU send onward when its incoming sum is negative?','Zero.|The absolute value.|A negative copy.','ReLU returns the larger of zero and the input.','Find the horizontal part of the graph.'),
   reason:opts(2,'What is special about the ReLU curve at zero?','Its left and right slopes differ.|The output jumps to one.|The output is undefined.','The value is defined at the corner, but there is no unique derivative there.','Trace the slope on each side.'),
   controls:[['Input',['−2','−1','0','1','2']],['Bias',['0','1','2']]],trials:[[0,0,'Below zero'],[1,1,'At the corner'],[4,1,'Positive side']],film:[[0,0],[1,1],[3,1],[4,2]],
   observe(a,b){const z=a-2+b;
     return state(a,b,[['Input plus bias',z],['ReLU output',relu(z)],['Local slope',z?Number(z>0):'Undefined at the corner']],'The graph stays flat on the negative side, then follows the diagonal. Adding a bias shifts the threshold in input space.','Find two different settings that reach the same corner.',{z});},
   paint:({a,b,z},s)=>['Input '+(a-2)+'   •   bias '+signed(b),'ReLU('+z+') = '+relu(z),panel(85,82,630,282)+line(111,317,687,317,Gray,3)+line(320,100,320,343,Gray,3)+curve([[140,317],[320,317],[648,125]],Cyan,7)+diamond(320+z*82,317-48*relu(z),16,Gold)+scan(132,343,532,s,Gold)],
   guide:number('A sum of −4 receives a bias of 3. What is its ReLU output?',0,'activation','The biased value is still negative.','Include the bias before the gate.')
 },(i,rev)=>{const k=origin(i,rev,4);
   return specimen('A rectifier returns max(0, x + bias). '+(rev?'Its positive output is '+(k+3)+' for x = 3.':'Its input x is '+(k+2)+' and bias is −2.'),
     number(rev?'What bias produced that output?':'What activation is passed onward?',k,rev?'bias units':'activation','The positive branch passes the full biased sum.','Use the branch above zero.'),
     claim(i,'If the biased sum then becomes exactly zero, what is true?','The output is zero with a corner.|The output is negative.|The slope must equal one.',0,'The two one-sided slopes differ.','Inspect the point where the branches meet.'));
 });
 lessons(14,{
   title:'A detector by hand',goal:'Combine feature order, signed weights, bias and a rectifier in the correct sequence.',
   prediction:opts(2,'Which sequence describes one rectified unit?','Weighted sum, add bias, rectify.|Rectify each product, then sum.|Add the bias once per feature.','An opposing product can cancel another product before the gate.','Locate the gate relative to the sum.'),
   reason:opts(1,'What can a bias change if the weighted input varies?','It moves the threshold.|It sets the input order.|It makes every weight positive.','The bias adds an offset even with zero inputs.','What remains at zero input?'),
   controls:[['Inputs x, y',['1, 4','2, 3','3, 1']],['Bias',['−1','0','2']]],trials,film,
   observe(a,b){const [x,y]=[[1,4],[2,3],[3,1]][a],d=[-1,0,2][b],z=2*x-y+d;
     return state(a,b,[['Weighted terms',pair([2*x,-y])],['Biased sum',z],['Output',relu(z)]],'The unit computes max(0, 2x − y + bias). Bias enters once after the weighted sum.','Separate cancellation from clipping by tracking the sum.',{x,y,z,d});},
   paint:({x,y,z,d},s)=>['x = '+x+'     y = '+y+'     bias '+signed(d),'2x − y + bias   →   ReLU',circuit([[x,y],[2*x,-y,d],[z],[relu(z)]],s)],
   guide:number('Use max(0, 2x − y + bias). Set x = 4, y = 5 and bias = −1. What leaves the gate?',2,'activation','Eight minus five minus one stays positive.','Sum before clipping.')
 },(i,rev)=>{const n=origin(i,rev,5),x=n+2,y=n+1,d=rev?n+2:2+i%4;
   return specimen('A detector computes max(0, 2x − y + bias). Use x = '+x+' and y = '+y+'. '+(rev?'The required output is '+(2*x-y+d)+'. The bias setting is missing.':'Use bias '+d+'.'),
     number(rev?'Which bias produces this positive readout?':'What is the unit output?',rev?d:2*x-y+d,rev?'bias units':'activation','The bias is added to the signed sum. A positive output reveals the exact sum before clipping.','Recover the weighted input before including the bias.'),
     claim(i,'If x and bias are held fixed, can increasing y increase the output?','No, the sum falls and the gate may clip it.|Yes, y always reinforces x.|Yes, a negative sum flips its sign.',0,'A nondecreasing gate cannot turn a smaller sum into a larger value.','Check the sign of the second connection.'));
 });

 lessons(21,{
   title:'Which edges meet?',goal:'Connect batch size, features and units to the dimensions of a matrix product.',
   prediction:opts(0,'Each input row is one example. What must match the row count of a dense weight matrix in XW?','The number of input features.|The batch size.|The number of output scores.','Each example meets one weight row per input feature.','Identify the inner dimensions.'),
   reason:opts(2,'Why does a larger batch leave the weight count unchanged?','Each example uses the same matrix.|Weights grow with every example.|There are no learned parameters.','The layer reuses one map for every example.','Which item belongs to the layer?'),
   controls:[['Examples',['1','2','3']],['Output units',['1','2','3']]],trials,film,
   observe(a,b){const n=a+1,h=b+1;
     return state(a,b,[['Inputs',n+' × 2'],['Weights','2 × '+h],['Outputs',n+' × '+h],['Weights only',2*h]],'With examples as rows, (n × 2)(2 × h) gives n × h outputs. Each of the h units uses two weights.','Double the batch, then double the layer width. Which change adds parameters?',{n,h});},
   paint:({n,h},s)=>['X     ×     W     =     H','Batch '+n+'     •     Output width '+h,field(80,142,2*n,2,50,52,s)+field(322,142,2*h,h,50,52,s,()=>true)+field(554,142,n*h,h,50,52,s)+tag(244,222,'×')+tag(511,222,'=')+scan(113,339,565,s)],
   guide:number('Three examples each supply four features to two units. How many scalar outputs are produced?',6,'values','Each of the three rows has two output columns.','Count the outer dimensions.')
 },(i,rev)=>{const n=origin(i,rev,3),f=3+i%3,h=2+i%4;
   return specimen('X contains '+n+' rows of '+f+' features. A dense layer computes XW with '+h+' units.'+(rev?' Append a second batch of the same size before the forward pass.':''),
     number(rev?'How many output scalars result across the combined batch?':'How many output scalars result?',n*h*(1+Number(rev)),'values','Multiply total examples by units.','The feature axis contracts.'),
     claim(i,'Which axis of W represents features?','Rows.|Columns.|Neither.',0,'Each feature pairs with one weight row.','W follows X in the product.'));
 });
 lessons(22,{
   title:'A bend in the wire',goal:'Distinguish affine composition from a nonlinear hidden transformation.',
   prediction:opts(1,'Can two affine layers alone make a bent input–output curve?','No, their composition stays affine.|Yes, every layer adds a corner.|Yes, a bias by itself introduces a bend.','Substitution expands the composition into a single slope and intercept.','Expand the expression for the second layer.'),
   reason:opts(1,'Why can a rectified hidden layer change that result?','Different input regions can have different slopes.|Rectification removes all slopes.|The output becomes a random function.','A gate can switch which path carries a change.','Compare positive and negative hidden sums.'),
   controls:[['Input x',['−2','−1','0','1','2']],['Between layers',['Identity','ReLU','Absolute value']]],trials:[[0,0,'Straight line'],[0,1,'ReLU on negative x'],[0,2,'Fold the line']],film:[[0,0],[3,0],[0,1],[3,2]],
   observe(a,b){const x=a-2,h=[x,relu(x),Math.abs(x)][b],y=2*h+1;
     return state(a,b,[['First layer',x],['After gate',h],['Final score',y]],'The first layer copies x. The optional gate transforms it before the score 2h + 1. An absolute value folds negative signals upward.','Compare both sides of zero and locate changes in slope.',{x,h,y});},
   paint:({x,b,y},s)=>{const points=range(5,-2).map(v=>[400+137*v,270-30*(2*[v,relu(v),Math.abs(v)][b]+1)]);
     return [['Identity','ReLU','Absolute value'][b]+'     •     x = '+x,'Output '+y,panel(82,84,636,287)+line(100,270,700,270)+line(400,100,400,353)+curve(points,Cyan,6)+diamond(400+137*x,270-30*y,16,Gold)+beacon(126+s.glide*548,104,Violet)];},
   guide:number('For x = −2, use h = |x| and y = 2h + 1. What is y?',5,'score','Fold first, then scale and add one.','Find the magnitude of the input.')
 },(i,rev)=>{const n=origin(i,rev,3);
   return specimen('The first layer outputs z = x − 1. The readout is 3h + 2. Use x = '+(1-n)+'. '+(rev?'Compare h = |z| with h = z.':'Use h = |z|.'),
     number(rev?'How far apart are the two readouts?':'What is the final score?',rev?6*n:3*n+2,'score units','Folding a negative input gives its positive magnitude. The difference between opposite inputs doubles that magnitude before scaling.','The shared intercept cancels in a difference.'),
     claim(i,'Which path is affine over all real inputs?','The identity path.|The absolute value path.|Both paths.',0,'The absolute value changes the slope at zero.','Check negative and positive values of z.'));
 });
 function hidden(x,y){return [relu(x-y),relu(y-x)];}
 lessons(23,{
   title:'Two paths for contrast',goal:'Use the active hidden unit to explain a scalar readout.',
   prediction:opts(2,'A gate detects x above y and another detects y above x. Can both be strictly positive?','No, the two strict comparisons conflict.|Yes, whenever x and y are positive.|Yes, when the inputs tie.','Only one of x − y and y − x can exceed zero.','Check the signs of opposite differences.'),
   reason:opts(0,'What does summing the two rectified differences compute?','The absolute gap.|The product.|The signed first difference.','The active branch gives the positive gap, with zero at a tie.','What happens if the two inputs swap?'),
   controls:[['Input pair',['4, 1','1, 4','2, 2']],['Readout weights',['1, 1','2, 1','1, 2']]],trials,film,
   observe(a,b){const x=[[4,1],[1,4],[2,2]][a],w=[[1,1],[2,1],[1,2]][b],h=hidden(...x),y=h[0]*w[0]+h[1]*w[1];
     return state(a,b,[['Inputs',pair(x)],['Hidden outputs',pair(h)],['Readout weights',pair(w)],['Score',y]],'The gates compute max(0, x − y) and max(0, y − x). The readout weights combine their outputs.','Find a weight change that cannot affect this input.',{x,w,h,y});},
   paint:({x,w,h,y},s)=>['Readout weights '+pair(w),'Pair    →    opposite gates    →    score',circuit([x,h,[y]],s)],
   guide:number('Use x = 1, y = 5 and weights (2, 3) on ReLU(x − y), ReLU(y − x). What score results?',12,'score','Only the second path carries the gap of four.','Compute both differences before applying weights.')
 },(i,rev)=>{const n=origin(i,rev,3),x=i%2?2:n+2,y=i%2?n+2:2,k=(i%2)^Number(rev);
   return specimen('Inputs start as ('+x+', '+y+'). Weights (2, 3) combine ReLU(x − y) and ReLU(y − x). '+(rev?'Swap x and y before evaluating.':'Keep the input order.'),
     number('What score reaches the output?',n*(2+k),'score','Only the positive difference survives. Multiply it by the corresponding readout weight.','Check which input is larger after any swap.'),
     claim(i,'Which hidden unit contributes?','First.|Second.|Both.',k,'The units carry opposite positive differences.','Look for a strictly positive preactivation.'));
 });
 lessons(24,{
   title:'One update, two samples',goal:'Compare how one shared parameter update changes two different hidden representations.',
   prediction:opts(1,'Will changing a shared hidden bias necessarily change every hidden output?','No, some sums may stay below zero.|Yes, every activation shifts equally.|No, a bias cannot affect hidden units.','An input that remains on the flat branch stays at zero.','Check each example separately.'),
   reason:opts(0,'Why evaluate both samples with the updated weights?','To isolate their responses to the same change.|To give each sample its own model.|To average their features before the gate.','Shared parameters apply the same function to every sample.','What should stay fixed across samples?'),
   controls:[['Bias update',['0','+1','+2']],['Second readout weight',['1','2','3']]],trials:[[0,0,'Before'],[1,0,'Change one bias'],[2,0,'Larger change']],film,
   observe(a,b){const data=[[-1,2],[2,-1]],h=data.map(([x,y])=>[relu(x+a),relu(y)]),scores=h.map(v=>v[0]+(b+1)*v[1]);
     return state(a,b,[['A hidden',pair(h[0])],['B hidden',pair(h[1])],['A score',scores[0]],['B score',scores[1]]],'A = (−1, 2), B = (2, −1). Hidden values are ReLU(x + bias), ReLU(y). The readout adds h₁ to the weighted h₂. Initial bias is zero.','Change only the bias. Compare hidden values before reading scores.',{h,scores});},
   paint:({a,b,h,scores},s)=>['Bias '+signed(a)+'   •   second weight '+(b+1),'Samples A and B share the same layer',h.map((v,i)=>{const y=155+i*136;return tag(100,y+10,i?'B':'A',White)+chip(299,y,160,pair(v),i?Gold:Cyan)+track(395,y,565,y,s,i?Gold:Cyan)+chip(642,y,118,scores[i]);}).join('')],
   guide:number('A = (−1, 2). Use bias 1 and second weight 2. What is ReLU(x + bias) + 2 ReLU(y)?',4,'score','The first hidden output lands at zero, while the second contributes four.','Apply the bias to x alone.')
 },(i,rev)=>{const n=origin(i,rev,5),b=2+i%3;
   return specimen('The score is ReLU(x + bias) + 2 ReLU(y). A = (−'+n+', 3) and B = ('+n+', −1). Change the shared bias from 0 to '+b+'.',
     number(rev?'What is the absolute difference of the new scores?':'What is the sum of the new scores?',n+b+(rev?-6:6),'score units','A stays at six. B passes its first input plus the new bias.','Use the new bias in both samples.'),
     claim(i,'Which sample changes its hidden representation?','Only A.|Only B.|Both.',1,'A remains on the flat branch. B is active before and after.','Track the first hidden gate for each point.'));
 });

 lessons(31,{
   title:'Down the loss bowl',goal:'Distinguish a loss value from its signed gradient with respect to a prediction.',
   prediction:opts(1,'For loss ½(p − y)², where is the slope negative?','Below the target.|Above the target.|Everywhere the loss is positive.','The derivative with respect to prediction p is p − y.','Compare slopes on the two sides of the minimum.'),
   reason:opts(0,'Can equal loss values call for opposite updates?','Yes, on opposite sides of the target.|No, the loss is the gradient.|No, squared loss has one slope.','Squaring loses the sign of the residual.','Reflect the prediction in the minimum.'),
   controls:[['Prediction p',['0','1','2','3','4']],['Target y',['1','2','3']]],trials:[[0,1,'Below'],[2,1,'At target'],[4,1,'Above']],film:[[0,1],[1,2],[3,1],[4,1]],
   observe(a,b){const g=a-b-1;
     return state(a,b,[['Residual',g],['Half squared loss',g*g/2],['Slope with respect to p',g],['Local descent',g?g<0?'Increase p':'Decrease p':'Stationary']],'The half cancels the two from differentiating the square. A small move opposite the slope reduces positive loss.','Find equal losses with opposite gradients.',{g});},
   paint:({a,b,g},s)=>['Target '+(b+1)+'   •   prediction '+a,'Loss '+g*g/2+'    •    slope '+signed(g),panel(67,89,666,268)+curve(seq(81,k=>[122+6.95*k,320-22*(k/20-b-1)**2]),Cyan,6)+line(122+139*(b+1),113,122+139*(b+1),333,Gray,2,'7 7')+beacon(122+139*a,320-22*g*g,Gold)+scan(134,341,532,s,Violet)],
   guide:number('For p = 7 and y = 3, find ½(p − y)².',8,'loss units','Square the gap, then halve it.','The requested quantity is loss.')
 },(i,rev)=>{const n=origin(i,rev,4),low=i%2,p=low?3:n+3,y=low?n+3:3;
   return specimen('A prediction p = '+p+' faces target y = '+y+'. Loss is ½(p − y)².',
     number(rev?'What is the loss?':'What is the absolute gradient with respect to p?',rev?n*n/2:n,rev?'loss units':'slope units','Differentiate for the signed gradient p − y. Squaring the gap and halving gives the loss.','Which quantity did you need?'),
     claim(i,'Which small change decreases the loss?','Decrease p.|Increase p.|Keep p fixed.',low,'Move toward the target.','Check the sign of p − y.'));
 });
 lessons(32,{
   title:'The slope relay',goal:'Apply the chain rule through a linear readout and one rectified hidden unit.',
   prediction:opts(0,'On one smooth path, how do successive local slopes combine?','Multiply them.|Add them.|Take the largest one.','A tiny change is scaled at each link.','Follow one change through two links.'),
   reason:opts(0,'A hidden ReLU stays strictly below its threshold. What happens to a small input change?','Its effect vanishes along that path.|It bypasses the gate.|It doubles the local derivative.','The output is locally constant below threshold.','Inspect the slope on the flat side.'),
   controls:[['Input x',['−2','1','3']],['Readout weight v',['1','2','3']]],trials,film,
   observe(a,b){const x=[-2,1,3][a],v=b+1,h=relu(2*x),g=x>0?x*v:0;
     return state(a,b,[['Hidden h',h],['Readout v × h',v*h],['ReLU slope',Number(x>0)],['Readout slope in w',g]],'Let h = ReLU(wx), evaluated at w = 2. The derivative of v × h with respect to w is v times the gate slope times x.','Find where changing the readout weight cannot restore a blocked derivative.',{x,v,g});},
   paint:({x,v,g},s)=>['Local slopes    •    x = '+x,'Readout slope in w = '+g,circuit([[x],[Number(x>0)],[v],[g]],s)],
   guide:number('For z = 4w, h = ReLU(z) and score 3h, what is the score slope in w at w = 1?',12,'slope units','The gate passes a positive input, so multiply four by one and three.','Use each local slope exactly once.')
 },(i,rev)=>{const n=origin(i,rev,3),v=2+i%3;
   return specimen('At w = 1, h = ReLU('+n+'w) and p = '+v+'h.'+(rev?' Loss is ½(p − y)², with fixed target y = '+(n*v-2)+'.':''),
     number(rev?'What is the loss gradient with respect to w?':'What is the score derivative dp/dw?',v*n*(rev?2:1),'slope units','Within this active gate, multiply the input by the readout weight. If differentiating loss, also multiply by p − y.','Follow the requested endpoint back to the parameter.'),
     claim(i,'If w were negative, what would happen to the derivative through this gate?','It would vanish.|It would grow.|It would reverse unchanged.',0,'The rectified intermediate value would be flat near that point.','The input multiplier stays positive.'));
 });
 lessons(33,{
   title:'Branches converge',goal:'Accumulate partial derivatives at a weight shared by two branches.',
   prediction:opts(2,'A shared weight affects two branches summed into one score. How do its gradient contributions combine?','Add the signed contributions.|Multiply the branches together.|Keep only the last one.','Each branch accounts for one path of influence through the sum.','Differentiate a sum of two functions.'),
   reason:opts(1,'Why can a zero total gradient coexist with two active paths?','Their signed derivatives may cancel.|A zero gradient disables all paths.|It proves zero loss.','Opposing contributions can be nonzero and sum to zero.','Compare the directions of influence.'),
   controls:[['Branch slopes',['3, −1','2, −2','1, 2']],['Upstream slope',['1','2','3']]],trials,film,
   observe(a,b){const slopes=[[3,-1],[2,-2],[1,2]][a],v=b+1,g=slopes.map(x=>v*x);
     return state(a,b,[['First contribution',g[0]],['Second contribution',g[1]],['Shared gradient',sum(g)]],'Each branch multiplies its local slope by the loss slope at the sum. Add the results before updating the single shared weight.','Find a run with nonzero local contributions and no shared change.',{slopes,g,v});},
   paint:({slopes,v,g},s)=>['Local slopes '+pair(slopes)+'     •     upstream '+v,'Shared gradient '+sum(g),circuit([[sum(g)],g,[v]],s,true)],
   guide:number('The signed contributions to a shared parameter are +7 and −3. What is the total gradient?',4,'slope units','Add the contributions with their signs.','The two paths oppose one another.')
 },(i,rev)=>{const n=origin(i,rev,5),v=2+i%3;
   return specimen('A shared weight w feeds branches '+(n+2)+'w and −2w. Their outputs are added. The loss slope at this sum is '+v+'.',
     number(rev?'What is the resulting loss gradient in w?':'What is the slope of the summed score in w?',rev?n*v:n,'slope units','Sum local derivatives first and multiply by the upstream slope only for the loss.','Distinguish the derivative of the sum from the derivative of the loss.'),
     claim(i,'What would omitting the second path do to the loss gradient?','Increase it.|Decrease it.|Leave it unchanged.',0,'The omitted term is negative.','Check the second sign.'));
 });
 lessons(34,{
   title:'A gradient under inspection',goal:'Compare an analytic calculation with a two-sided numerical estimate and recognize a corner.',
   prediction:opts(1,'How far apart are w − h and w + h?','Two steps of size h.|One step of size h.|A distance of w.','A centered check spans equal steps on both sides of w.','Mark both test points on an axis.'),
   reason:opts(1,'Can a centered slope establish differentiability at a ReLU corner?','No, the one-sided slopes may disagree.|Yes, if the slope is finite.|Yes, one step size proves it.','The central secant may average different one-sided slopes.','Compare the left and right behavior.'),
   controls:[['Function',['Half square','Cubic','ReLU']],['Probe center w',['0','1','2']]],trials:[[0,1,'Quadratic'],[1,1,'Cubic'],[2,0,'Corner']],film:[[0,1],[0,2],[1,1],[2,0]],
   observe(a,b){const fn=[x=>x*x/2,x=>x**3,relu][a],h=.25,l=fn(b-h),r=fn(b+h),g=[b,3*b*b,b?1:'Undefined'][a],d=(r-l)/(2*h);
     return state(a,b,[['f(w − h)',l],['f(w + h)',r],['Centered slope',d],['Analytic slope',g]],'Use h = 0.25. Functions are w²/2, w³ and ReLU(w). The central secant can have approximation error or span a corner.','Compare the exact quadratic match with the cubic and the ReLU corner.',{d,g});},
   paint:({a,b,d,g},s)=>plan(['Half square','Cubic','ReLU'][a]+'   •   w = '+b,['Step','Secant','Derivative'],['0.25',d,g==='Undefined'?'None':g],s,'Centered difference across two steps'),
   guide:number('A function reads 2 at w − 0.25 and 5 at w + 0.25. What is the centered estimate?',6,'slope units','The rise of three spans a half-unit interval.','Use twice the step size.')
 },(i,rev)=>{const n=origin(i,rev,3),err=i%3,k=n+err;
   return specimen('At w − 0.5 and w + 0.5 a smooth quadratic loss reads '+n+' and '+(2*n)+'. A routine reports the derivative as '+k+'. Assume exact arithmetic.',
    number(rev?'What is the absolute difference between the reported and centered slopes?':'What slope does the centered check give?',rev?err:n,'slope units','Divide the change by the full span, then compare with the reported derivative.','For a quadratic, centered slopes are exact in exact arithmetic.'),
    claim(i,'Does this single check contradict the routine here?','Yes, the slopes differ.|No, they agree here.|It proves the entire routine correct.',err?0:1,'A disagreement falsifies this result. One agreement cannot verify every input.','Compare the two values at this point.'));
 });
 lessons(41,{
   title:'The batch tray',goal:'Compare a single example gradient with a mean over a batch.',
   prediction:opts(0,'If we duplicate every example in a batch, what happens to its mean gradient at fixed weights?','It stays unchanged.|It doubles.|It becomes zero.','The total and example count grow by the same factor.','Check the denominator of a mean.'),
   reason:opts(2,'Why can two equal-sized batches suggest different directions?','Their examples can have different signed gradients.|The learning rate must differ.|Equal size forces equal directions.','A mean depends on which examples were selected.','Compare the gradient signs inside each batch.'),
   controls:[['Batch',['First pair','Last pair','All four']],['Learning rate',['0.25','0.5','1']]],trials,film,
   observe(a,b){const gs=[6,2,-2,-6],used=[[0,1],[2,3],[0,1,2,3]][a],g=mean(used.map(i=>gs[i])),rate=2**(b-2),w=5-rate*g;
     return state(a,b,[['Selected gradients',used.map(i=>gs[i]).join(', ')],['Mean gradient',g],['New weight',w]],'Each run starts at weight 5. Subtract the learning rate times the selected mean gradient. The gradient of a mean is the mean of the gradients.','Find batches that push the same starting weight in opposite directions.',{gs,used,rate,w});},
   paint:({gs,used,rate,w},s)=>['Batch gradients    •    rate '+rate,'Weight 5    →    '+w,row(gs,s,used,232,false)],
   guide:number('For gradients 6, 2 and −2, what is their mean?',2,'gradient units','Six divided by three is two.','Sum all signed values before dividing.')
 },(i,rev)=>{const n=origin(i,rev,6);
   return specimen('At weight '+(n*2)+', the two example gradients are '+(2*n+2)+' and −2. Training minimizes their mean loss at rate 0.5.',
     number(rev?'What is the new weight?':'What is the mean gradient?',rev?1.5*n:n,rev?'weight units':'gradient units','Average the gradients. For the new weight, subtract half that average from the starting value.','A negative term reduces the sum.'),
     claim(i,'If training instead used the summed loss at this rate, what would happen to the step magnitude?','It doubles.|It halves.|It stays fixed.',0,'Two terms have a sum twice their nonzero mean.','The rate remains fixed.'));
 });
 function training(start,rate,count=5){const xs=[start];for(let k=0;k<count;k++)xs.push(xs[k]-rate*xs[k]);return xs;}
 const rates=[.5,1.5,2,2.5];
 lessons(42,{
   title:'Crossing the minimum',goal:'Track convergence, overshoot and oscillation on an exact quadratic.',
   prediction:opts(2,'Does crossing the minimum always increase loss?','No, the new point might be closer.|Yes, crossing always means divergence.|No, loss stays fixed on every crossing.','Crossing changes sign. Loss depends on the new magnitude.','Compare distance to zero before and after.'),
   reason:opts(0,'For L = w²/2, which step multiplier shrinks a nonzero weight toward zero?','One with absolute value below one.|Any negative multiplier.|Any multiplier above one.','Each step multiplies the current weight by 1 − rate.','Track the absolute distances across updates.'),
   controls:[['Rate',['0.5','1.5','2','2.5']],['Starting weight',['1','2','3']]],trials:[[0,1,'Gentle'],[1,1,'Cross and shrink'],[3,1,'Cross and grow']],film:[[0,0],[1,0],[2,0],[3,0]],
   observe(a,b){const rate=rates[a],xs=training(b+1,rate,4),last=xs[4];
     return state(a,b,[['Multiplier',1-rate],['Weights',chain(xs)],['Final loss',last*last/2]],'On w²/2 the gradient is w. The update w ← (1 − rate)w repeats four times. Rates that cross the minimum can still decrease loss.','Find a crossing with constant magnitude and one with increasing magnitude.',{xs,rate,last});},
   paint:({xs,rate,last},s)=>['Weight trace   •   rate '+rate,'From '+xs[0]+' to '+last+' in four steps',history([xs],s,4)],
   guide:number('For w²/2 starting at w = 8, use rate 1.5. What is the magnitude after one update?',4,'weight units','The next value is −4. Its magnitude is four.','The question asks for distance from the minimum.')
 },(i,rev)=>{const n=origin(i,rev,4),rate=[.5,1.5,2.5][i%3],v=4*n*(1-rate)**(rev?2:1);
   return specimen('Start at w = '+(4*n)+' and minimize w²/2 using gradient descent with rate '+rate+'.',
     number(rev?'What is the magnitude after two updates?':'What is the magnitude after one update?',Math.abs(v),'weight units','Each update multiplies w by 1 − rate. Take the final absolute value.','Recompute the gradient at the new weight.'),
     claim(i,'Which behavior follows on this bowl?','Shrinking without sign changes.|Shrinking with sign changes.|Growing with sign changes.',i%3,'The sign and magnitude of the multiplier determine this exact trajectory.','Is 1 − rate negative, and is its magnitude below one?'));
 });
 lessons(43,{
   title:'Breaking symmetry',goal:'Inspect tied activations and gradients for identical hidden units under a deterministic update.',
   prediction:opts(2,'Two units have identical connections in and out. What can happen under the same deterministic update?','Their responses can remain identical.|They must immediately specialize.|One must shut off.','Symmetric incoming and outgoing parameters give symmetric gradients on the same data.','Can any of the inputs distinguish these two paths?'),
   reason:opts(0,'Why give the two units distinct initial weights?','To allow different learned responses.|To guarantee perfect validation scores.|To freeze the gradients.','Breaking symmetry permits different behavior without guaranteeing improvement.','Distinguish opportunity from certainty.'),
   controls:[['Starting weights',['1, 1','1, 2','0, 0']],['Input x',['1','2','3']]],trials,film,
   observe(a,b){const w=[[1,1],[1,2],[0,0]][a],x=b+1,h=w.map(v=>v*x),g=sum(h)*x,z=w.map(v=>v-g/8),j=z.map(v=>v*x);
     return state(a,b,[['Before',pair(h)],['Gradient per weight',g],['Updated weights',pair(z)],['After',pair(j)]],'Two linear units produce h₁ = w₁x and h₂ = w₂x. Minimize (h₁ + h₂)²/2 at rate 1/8. Both readout weights stay fixed at one. Here equal gradients preserve the initial weight gap.','Compare equal and unequal activations across one update.',{h,j,x});},
   paint:({h,j,x},s)=>['Two linear units   •   x = '+x,'Hidden outputs    •    before and after',h.map((v,k)=>{const y=159+132*k;return chip(195,y,180,v,Cyan)+track(313,y,487,y,s,k?Gold:Cyan)+chip(605,y,180,j[k],Gold);}).join('')],
   guide:number('Two units start at 4 and 7. Each subtracts 1.5 from its weight. What absolute weight gap remains?',3,'weight units','A common shift preserves the gap.','Compare the two updated weights.')
 },(i,rev)=>{const n=origin(i,rev,3);
   return specimen('Two linear units with input 2 have weights '+n+' and '+(rev?n*2:n)+'. Both weights receive the same decrement of 1. Each unit outputs its updated weight times the input.',
     number(rev?'What is the absolute difference between the updated outputs?':'What is their updated output sum?',rev?2*n:4*(n-1),'activation units','A common decrement preserves the weight difference. Multiply each updated weight by two.','Apply the update to both before comparing.'),
     claim(i,'Do the units now give equal outputs?','Yes, their weights still match.|No, their weights still differ.|The given input cannot establish this.',rev?1:0,'The input is nonzero and both units are linear.','Compare their starting weights.'));
 });
 lessons(44,{
   title:'The unstable run',goal:'Use weight and loss traces to diagnose a step-size problem on a controlled example.',
   prediction:opts(1,'Which finding would most directly support a rate problem on a fixed quadratic?','Lowering only the rate stops loss growth.|A different batch gives a new loss.|A bigger network changes the scores.','A one-factor comparison isolates the tested rate effect.','Identify what stays fixed.'),
   reason:opts(1,'Why inspect signed weights alongside loss?','Loss alone can hide oscillation.|A positive loss proves a positive weight.|Only weight signs measure accuracy.','The square gives equal losses for opposite weights.','Consider points equally far from zero.'),
   controls:[['Rate',['0.5','1.5','2','2.5']],['Starting weight',['1','2','4']]],trials:[[3,1,'Growing loss'],[2,1,'Flat loss'],[1,1,'Falling loss']],film:[[3,1],[2,1],[1,1],[0,1]],
   observe(a,b){const rate=rates[a],xs=training(2**b,rate,4),loss=xs.map(v=>v*v/2);
     return state(a,b,[['Signed weights',chain(xs)],['Loss',chain(loss)],['Final / initial loss',loss[4]/loss[0]],['Pattern',['Shrinks','Alternates and shrinks','Alternates at fixed magnitude','Alternates and grows'][a]]],'For the fixed mean loss w²/2, the rate sets a constant weight multiplier. Each step scales loss by the square of that multiplier. Other objectives can behave differently.','Change the rate alone to stop growth while retaining oscillation.',{rate,xs,loss});},
   paint:({rate,xs,loss},s)=>['Rate '+rate+'   •   starts at '+xs[0],'● Weight    ◆ Loss    •    common scale',history([xs,loss],s,4)],
   guide:number('A run multiplies the weight by −2 each step. By what factor does w²/2 change each step?',4,'factor','Square the multiplier to get the loss factor.','The sign disappears when squared.')
 },(i,rev)=>{const n=origin(i,rev,2),rate=i%2?1.5:2.5,v=2*n*(1-rate);
   return specimen('On mean loss w²/2, start at weight '+(2*n)+' and hold the batch fixed. After one descent update at a constant rate the weight is '+v+'.',
     number(rev?'What is the absolute weight after one further step at the same rate?':'What is the loss at the observed new weight?',rev?Math.abs(v*(1-rate)):v*v/2,rev?'weight units':'loss units','Divide the signed new weight by the old one to recover the multiplier. Loss is half the squared weight.','Use the same multiplier for the next step.'),
     claim(i,'How will continued updates behave on this bowl?','Oscillate and grow.|Oscillate and shrink.|Stay at a fixed weight.',i%2,'The signed multiplier is negative. Its magnitude determines shrinkage or growth.','Compare the magnitudes of the two observed weights.'));
 });
 const validation=[[9,6,4,5,7],[9,7,6,5,3],[8,5,5,4,6]];
 const fit=[8,5,3,2,1];
 function stop(v,patience){
   let best=0,end=v.length-1;
   for(let j=1;j<v.length;j++){
     if(v[j]<v[best])best=j;
     if(j-best>=patience){end=j;break;}
   }
   return {best,end};
 }
 const traceName=['A','B','C'];
 lessons(51,{
   title:'The diverging curves',goal:'Compare training and validation losses and recognize a possible sign of overfitting.',
   prediction:opts(1,'A training loss falls while validation loss rises. Which interpretation fits?','Possible overfitting.|A guaranteed improvement on future data.|Proof of a software defect.','The fitted examples can improve while held-out examples worsen. A short noisy trace alone cannot identify the cause.','Which examples guided the updates?'),
   reason:opts(2,'Why retain a separate final test set?','Model choices can adapt to validation results.|It should guide every gradient step.|Its labels must decide when to stop.','Repeated choices based on a validation split may favor its peculiarities.','Which data remain independent of tuning?'),
   controls:[['Validation trace',traceName],['Epochs seen',['3','4','5']]],trials:[[0,0,'Early'],[0,2,'Late'],[1,2,'Different run']],film:[[0,0],[0,1],[0,2],[1,2]],
   observe(a,b){const n=b+3,v=validation[a].slice(0,n),t=fit.slice(0,n),best=minAt(v);
     return state(a,b,[['Training loss',chain(t)],['Validation loss',chain(v)],['Earliest lowest validation epoch',best+1],['Latest validation minus training',v[n-1]-t[n-1]]],'Both traces measure the same loss. Fit uses training examples. Validation supports selection among checkpoints. A widening gap warrants investigation.','Find where training keeps improving after the best validation loss.',{v,t,best});},
   paint:({a,v,t,best},s)=>['Run '+traceName[a]+'   •   '+v.length+' epochs','● Training    ◆ Validation    •    best '+(best+1),history([t,v],s,best)],
   guide:number('Validation losses at epochs 1 to 4 are 8, 4, 5 and 6. Which epoch minimizes validation loss?',2,'epoch','The smallest loss is four at the second visit.','Which index contains the minimum?')
 },(i,rev)=>{const n=origin(i,rev,5),early=i%2===0;
   return specimen('Checkpoint A has training loss '+(n-1)+' and validation loss '+(n+2)+'. Later B has training loss 1 and validation loss '+(early?n+4:n)+'. Choose lower validation loss.',
     number(rev?'What is the validation minus training gap at B?':'What validation loss does the selected checkpoint achieve?',rev?n+(early?3:-1):n+(early?2:0),'loss units','For the gap subtract losses at one checkpoint. For selection compare validation values only.','Track the column names carefully.'),
     claim(i,'Which checkpoint qualifies?','A.|B.|Equal losses.',early?0:1,'Training improvement alone cannot settle this choice.','Lower held-out loss wins here.'));
 });
 const watch=[[8,5,5,4,6,7],[9,6,7,8,3,2],[9,8,5,4,5,3]];
 lessons(52,{
   title:'The patience counter',goal:'Use strict improvement, count non-improving epochs and restore the best visited weights.',
   prediction:opts(2,'A loss ties the best so far. Under strict improvement, does patience reset?','No, a tie uses patience.|Yes, a tie improves the best.|Yes, patience resets every epoch.','A strict improvement must be lower than the previous minimum.','Compare less than with less than or equal.'),
   reason:opts(1,'Why can the restored epoch differ from the stopping epoch?','The wait can include several worse checkpoints.|Weights are restored from a future epoch.|The test set supplies a different epoch.','Stopping ends the search. Restoration uses the best result already observed.','Which checkpoints had already been seen?'),
   controls:[['Run',traceName],['Patience',['1','2','3']]],trials,film,
   observe(a,b){const {best,end}=stop(watch[a],b+1),v=watch[a].slice(0,end+1);
     return state(a,b,[['Observed validation losses',chain(v)],['Last epoch visited',end+1],['Restore epoch',best+1],['Best loss',v[best]]],'Stop after the specified number of consecutive epochs with no strict decrease below the best validation loss, or after six epochs. Restore the earliest best weights visited.','Change patience. Look for an improvement that shorter runs never reach.',{best,end,v});},
   paint:({a,b,best,end,v},s)=>['Run '+traceName[a]+'   •   patience '+(b+1),'Last epoch '+(end+1)+'    •    restore '+(best+1),history([v],s,best)],
   guide:number('With patience 2 and strict decreases, the trace is 6, 3, 3, 4, 2. Which epoch is last visited?',4,'epoch','The tie and then the increase exhaust patience before epoch five.','Start counting after the best so far.')
 },(i,rev)=>{const n=origin(i,rev,4),pat=i%2+1;
   return specimen('At epoch '+n+', the best so far has just strictly improved to loss 6. Subsequent candidate losses would be 6, 4, 5, 5. Patience is '+pat+'. Stop at that many consecutive epochs without a strict improvement. Restore the earliest visited minimum.',
     number(rev?'Which epoch is restored?':'At which epoch does the run stop?',n+(pat===1?(rev?0:1):(rev?2:4)),'epoch','A tie consumes patience. With enough patience the later four resets the counter.','Only visited losses can set a new best.'),
     claim(i,'Does the run reach the candidate loss of four?','Yes.|No.|Only if the test loss improves.',pat===2?0:1,'The first tie exhausts a one-epoch allowance.','Count from the most recent strict improvement.'));
 });
 lessons(53,{
   title:'The weight penalty',goal:'Distinguish the original data loss from a regularized training objective.',
   prediction:opts(0,'Two weights fit equally well. A positive squared-weight penalty favors which?','The smaller magnitude.|The more negative weight.|Always the larger value.','The penalty increases with squared magnitude.','Compare the squares.'),
   reason:opts(2,'Does a lower penalized training objective prove better generalization?','No, compare independent validation outcomes.|Yes, the penalty guarantees it.|Yes, it removes every source of variance.','Penalties change the objective. Generalization still needs evidence.','Which measurement used held-out data?'),
   controls:[['Weight w',['1','2','3','4']],['Penalty λ',['0','0.5','2']]],trials:[[3,0,'Fit only'],[3,2,'Add penalty'],[1,2,'Smaller weight']],film:[[3,0],[2,0],[2,1],[1,2]],
   observe(a,b){const w=a+1,lambda=[0,.5,2][b],error=(w-4)**2,penalty=lambda*w*w/2;
     return state(a,b,[['Data loss',error],['Penalty',penalty],['Training objective',error+penalty]],'This demonstration adds λw²/2 to (w − 4)². The penalty grows with weight magnitude and is separate from the original data loss.','Find whether the best available weight changes with λ.',{w,lambda,error,penalty});},
   paint:({w,lambda,error,penalty},s)=>['w = '+w+'     •     λ = '+lambda,'Combined cost '+(error+penalty),bars(s,error,penalty,['Data loss','Penalty'])],
   guide:number('A model has data loss 3, weight 2 and λ = 1. What is the total with penalty λw²/2?',5,'cost units','The penalty adds two to the original loss.','Square the weight first.')
 },(i,rev)=>{const n=origin(i,rev,4),w=2+i%3;
   return specimen('Data loss is '+n+'. A single weight '+w+' receives penalty λw²/2 with λ = 2.'+(rev?' The data loss is held fixed for this hypothetical comparison.':''),
     number(rev?'What is the combined cost if the weight doubles but data loss stays fixed?':'What is the combined cost?',n+w*w*(rev?4:1),'cost units','Squaring a doubled weight multiplies the penalty by four. Add the stated data loss once.','Keep the penalty separate from the data term.'),
     claim(i,'What if the sign alone changes?','The penalty stays the same.|The penalty changes sign.|The penalty vanishes.',0,'The square erases the sign.','Compare equal magnitudes.'));
 });
 const sizes=[2,4,6];
 const validScores=[[6,3,2],[3,4,1],[5,3,3]];
 lessons(54,{
   title:'A sealed final test',goal:'Choose an eligible checkpoint by a prespecified validation rule without consulting test labels.',
   prediction:opts(0,'How should a final test set enter checkpoint selection?','Keep it sealed until selection is complete.|Use it to resolve every tie.|Use it to choose the memory cap.','A final independent evaluation requires keeping test information out of tuning.','Selection belongs to validation.'),
   reason:opts(1,'Which model qualifies if the one with the lowest validation loss exceeds a memory limit?','The best eligible model under the stated rule.|The oversized model anyway.|The model with most training examples.', 'Apply the constraint first. Then compare the remaining validation scores.','Which candidates could be used?'),
   controls:[['Validation split',traceName],['Memory limit in MiB',['2','4','6']]],trials:[[0,2,'All fit'],[0,1,'Exclude largest'],[2,2,'A tie']],film:[[0,0],[0,1],[0,2],[2,2]],
   observe(a,b){const v=validScores[a],best=minAt(v.slice(0,b+1));
     return state(a,b,[['A, B, C size in MiB',sizes.join(', ')],['A, B, C validation losses',v.join(', ')],['Chosen checkpoint',traceName[best]],['Final test','Sealed']],'Minimize validation loss among checkpoints within the limit. Break ties by smaller storage. Larger capacity alone gives no generalization guarantee.','Find where a larger model fits but loses the stated tie break.',{v,best});},
   paint:({a,b,v,best},s)=>['Split '+traceName[a]+'   •   limit '+sizes[b]+' MiB','Selected '+traceName[best]+'   •   test sealed',v.map((value,k)=>{const x=167+233*k,c=k===best?Gold:k>b?Gray:Cyan;
     return card(x,218,199,191,c)+tag(x,167,traceName[k],c)+tag(x,225,sizes[k]+' MiB',White)+tag(x,282,k>b?'Excluded':'Loss '+value,c);}).join('')+scan(120,347,560,s)],
   guide:number('A uses 3 MiB with validation loss 7. B uses 5 MiB with loss 4. C uses 8 MiB with loss 2. What validation loss wins under a 5 MiB limit?',4,'loss units','C exceeds the limit and B beats A.','Keep models exactly at the limit.')
 },(i,rev)=>{const n=origin(i,rev,4),k=i%3,loss=[n+1,k===0?n+1:n,n-1],limit=k===2?6:4;
   return specimen('A, B and C use 2, 4 and 6 MiB respectively. Their validation losses are '+loss.join(', ')+'. Select the lowest loss within '+limit+' MiB. Smaller size wins ties. The final test is sealed.',
     number(rev?'By how much would the selected validation loss beat an older eligible loss of '+(3*n)+'?':'Which validation loss wins?',rev?3*n-loss[k]:loss[k],'loss units','Exclude candidates beyond the limit. Rank by loss and then size. For improvement subtract the new loss from the old.','A tie goes to the smaller model.'),
     claim(i,'Which checkpoint should go to the sealed test?','A.|B.|C.',k,'The winner is eligible and obeys the comparison and tie rules.','Use validation evidence alone.'));
 });
 const variants=['Matched','New split','Extra epochs'];
 lessons(61,{
   title:'One component at a time',goal:'Use an ablation to isolate the observed effect of a model component under matched conditions.',
   prediction:opts(1,'How can a paired comparison isolate adding a layer?','Vary the layer and hold the rest fixed.|Also change the training data.|Also grant more training time.','Other changes create alternative explanations for a score difference.','Count differences in the setup.'),
   reason:opts(2,'Can one well-matched pair establish a benefit for every random seed?','No, it covers only that pair.|Yes, any positive score gap suffices.|Yes, matching eliminates variability across seeds.','Matching helps isolate a contrast but cannot cover unobserved cases.','Which seeds were observed?'),
   controls:[['Comparison',variants],['Correct with layer out of 100',['82','79','80']]],trials,film,
   observe(a,b){const score=[82,79,80][b];
     return state(a,b,[['Without layer','80 / 100'],['With layer',score+' / 100'],['Gap in percentage points',signed(score-80)],['Single change?',a?'No':'Yes']],'Matched runs share examples, seed, training schedule and evaluation procedure. New split or extra epochs changes another factor. Gap = with layer minus without layer.','Keep the score gap fixed while changing whether its cause can be isolated.',{score});},
   paint:({a,score},s)=>['Layer ablation    •    '+variants[a],'Gap '+signed(score-80)+' percentage points',bars(s,80,score,['Without','With'])],
   guide:opts(2,'Accuracy rises after adding a layer and using more training epochs. Can the gain be attributed to the layer alone?','No, the schedule changed too.|Yes, two changes are a controlled pair.|Yes, if the final score is high.',whyStudy,'Check for a second change.')
 },(i,rev)=>{const n=origin(i,rev,4),other=i%2;
   return specimen('Two classifiers each see '+(10*n)+' held-out cases. Without the extra layer, '+(7*n)+' are correct. With it, '+(8*n)+' are correct. '+(other?'The second run also changed the training schedule.':'All other conditions match, including split and training schedule.'),
     number(rev?'How many misses remain with the layer?':'How many extra correct predictions are observed?',rev?2*n:n,'examples','Misses equal total cases minus successes. The gain in correct cases is the difference of correct counts.','Identify whether you need misses or a difference.'),
     claim(i,'Does the design isolate the layer change in this comparison?','Yes, other conditions match.|No, another change is present.|Yes, any positive gap suffices.',other,whyStudy,'Inspect the training schedule.'));
 });
 const seedGaps=[[3,2,1],[5,-1,2],[2,0,-2]];
 lessons(62,{
   title:'Matched starts',goal:'Separate the mean paired change from consistency across random seeds.',
   prediction:opts(1,'Can a positive average score change hide a losing seed?','Yes, a gain elsewhere can outweigh it.|No, a mean controls every case.|Only if there were no matched pairs.','Averages summarize totals while individual changes can have different signs.','Inspect all three differences.'),
   reason:opts(0,'Why keep seed labels aligned when comparing runs?','To inspect paired changes under the same trial index.|To guarantee identical learned weights.|To force a positive result.','A matched design gives per-trial comparisons. It cannot remove every source of variation.','Compare each trial with its partner.'),
   controls:[['Trial set',traceName],['Inspect seed',['1','2','3']]],trials,film,
   observe(a,b){const g=seedGaps[a],base=[84,82,80][b];
     return state(a,b,[['Selected baseline',base+'%'],['Selected candidate',(base+g[b])+'%'],['Gaps in percentage points',g.map(signed).join(', ')],['Mean gap',mean(g)],['Strict wins',g.filter(v=>v>0).length]],'Use candidate accuracy minus baseline accuracy for each paired seed. A tie is not a strict win. The same mean can hide different patterns.','Find two sets with equal means but different numbers of wins.',{g});},
   paint:({a,b,g},s)=>['Set '+traceName[a]+'    •    seed '+(b+1),'Paired gaps    •    mean '+signed(mean(g))+' points',row(g.map(signed),s,[b],225,false)],
   guide:number('Paired changes in percentage points are +5, −2 and +3. What is the mean change?',2,'percentage points','Divide the signed total of six by three.','Keep the loss negative.')
 },(i,rev)=>{const n=origin(i,rev,4),v=i%2?[-n,2*n,2*n]:[n-1,n,n+1];
   return specimen('On three matched trials the changes in number correct, candidate minus baseline, were '+v.map(signed).join(', ')+'. Each trial has '+(5*n)+' examples.',
     number(rev?'What is the range of the changes?':'What is the mean change?',rev?(i%2?3*n:2):n,'examples','Range means maximum minus minimum. A mean uses the signed total divided by the number of trials.','Treat a negative change as a loss.'),
     claim(i,'Does every paired trial improve?','Yes.|No.|Only if the mean is zero.',i%2,'Check the lowest individual change.','A strict win must exceed zero.'));
 });
 lessons(63,{
   title:'The dense layer budget',goal:'Separate learned storage, multiply counts and output storage in a dense layer.',
   prediction:opts(1,'Double a batch at fixed layer width. Which count stays fixed?','Learned parameters.|Total output values.|Total forward multiplications.','The batch reuses a single parameter array.','Identify what belongs to the model.'),
   reason:opts(1,'How many biases does a standard dense layer use with bias enabled?','One per output unit.|One per training example.|One per input and output pair.','Each output unit has its own offset shared across examples.','Count learned offsets rather than applications.'),
   controls:[['Output units',['2','3','4']],['Batch size',['1','2','4']]],trials,film,
   observe(a,b){const h=a+2,n=2**b;
     return state(a,b,[['Weight scalars',3*h],['Bias scalars',h],['Parameter bytes',4*4*h],['Dense multiplications',3*h*n],['Output scalars',h*n]],'Three inputs feed every unit. Count one product per connection per example. Storage here includes four bytes per learned scalar, excluding gradients, optimizer state and activations.','Change batch size without adding parameters. Then widen the layer.',{n,h});},
   paint:({h,n},s)=>['Three inputs   •   '+h+' units   •   batch '+n,'Weights '+3*h+'    •    products '+3*h*n,many(3,i=>many(h,j=>{const x=170,y=134+92*i,u=624,v=223+70*(j-(h-1)/2);return line(x,y,u,v,Gray,3)+diamond(x+(u-x)*s.glide,y+(v-y)*s.glide,8,Cyan);}))+
     many(3,i=>node(170,134+i*92,'x',Cyan))+many(h,j=>dot(624,223+70*(j-(h-1)/2),27,'@metal',Gold,4))],
   guide:number('A dense layer has 4 inputs and 3 outputs, including bias. How many parameters are learned?',15,'parameters','Twelve connection weights and three biases are learned.','Add one bias to each output unit.')
 },(i,rev)=>{const n=origin(i,rev,3),h=2+i%4;
   return specimen('A fully connected layer maps '+n+' inputs to '+h+' outputs with one bias per output. Each learned scalar occupies four bytes. The batch contains 5 examples.',
     number(rev?'How many scalar multiplications are needed for the direct dense products in this batch?':'What is the learned parameter payload?',rev?5*n*h:4*(n+1)*h,rev?'multiplications':'bytes','Each output uses all the inputs and one bias. Bias adds to storage. Only the weights take part in the stated products.','Reuse the weights across examples.'),
     claim(i,'Which cost grows if we only increase the batch size?','Forward multiplications.|Learned bias bytes.|Learned weight bytes.',0,'The same map runs on more examples.','Which quantities are shared?'));
 });
 const redesign=[[2,3,1],[5,-1,2],[0,3,3]];
 lessons(64,{
   title:'A wider detector on trial',goal:'Assess a change across matched seeds under a fixed memory budget without inferring universal superiority.',
   prediction:opts(0,'A wider network wins on average. What remains to check before claiming consistent improvement?','Each paired gap and the eligibility constraint.|Only its largest win.|Only its training accuracy.','A mean improvement alone cannot establish per-seed consistency or eligibility.','Separate performance and feasibility.'),
   reason:opts(1,'Even if all three seeds improve, which conclusion is supported?','Improvement on the three measured pairs.|A guarantee for every future task.|A larger layer always generalizes better.','Keep the claim within the observed trials.','Which runs were actually compared?'),
   controls:[['Paired study',traceName],['Memory limit in MiB',['8','12','16']]],trials:[[0,0,'Check budget'],[0,1,'All improve'],[1,1,'A loss appears'],[2,1,'One ties']],film,
   observe(a,b){const g=redesign[a],n=g.filter(v=>v>0).length,pass=b>0&&n===3;
     return state(a,b,[['Baseline A, B, C','80%, 83%, 81%'],['Wider A, B, C',g.map((v,j)=>([80,83,81][j]+v)+'%').join(', ')],['Mean gain in points',mean(g)],['Strict wins',n],['Fits budget',b?'Yes':'No'],['Adopt under rule',pass?'Yes':'No']],'Baseline uses 8 MiB. The wider model uses 12 MiB. Adopt only if it fits and strictly improves all three paired validation accuracies. This is a decision rule for the observed runs.','Compare three equal-mean studies, then test the memory rule.',{g,pass});},
   paint:({a,b,g,pass},s)=>['Study '+traceName[a]+'   •   budget '+(8+4*b)+' MiB','Strict wins '+g.filter(v=>v>0).length+'/3   •   '+(pass?'Adopt':'Keep baseline'),row(g.map(signed),s,g.map((v,k)=>v>0?k:-1),220,false)],
   guide:number('Three paired validation gains are +1, +2 and 0 points. How many are strict wins?',2,'wins','The tie does not improve the baseline.','Count only positive changes.')
 },(i,rev)=>{const n=origin(i,rev,4),k=i%3,v=k===1?[-n,2*n,2*n]:[n-2,n,n+2],limit=k===2?10:12;
   return specimen('Across three matched seeds the changes in number correct for a wider model are '+v.map(signed).join(', ')+'. Each validation split has '+(4*n)+' examples. Baseline uses 8 MiB and the wider model 12 MiB. Adopt only with three strict wins within '+limit+' MiB.',
     number(rev?'What is the total additional number correct across all three runs?':'What is the mean change in number correct?',rev?3*n:n,'examples','Sum the signed gaps across runs. A mean divides that total by three.','A loss reduces the total.'),
     claim(i,'What follows under the rule?','Adopt on this evidence.|Keep baseline because a paired run lost.|Keep baseline because of the memory limit.',k,'A positive mean is insufficient. Inspect the smallest paired gap and the memory requirement separately.','Test both conditions independently.'));
 });
})(typeof window==='undefined'?globalThis:window);
