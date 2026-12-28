/* Machine Learning · U07-P02. Tiny fictional sky surveys, fitted locally.
   The rules never consult final audit labels for parameter choices. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const N=(ask,number,unit,why,clue)=>({ask,number,unit,why,clue,numericTolerance:1e-6});
 const value=(ask,n,why,clue='Trace the stated records in order.')=>N(ask,n,'integer',why,clue);
 const count=(ask,n,unit,why,clue='Count the operations described in this trace.')=>N(ask,n,unit,why,clue);
 const make=(ask,correct,b,c,why,clue='Follow the rule shown in the experiment.')=>[ask,correct,b,c,why,clue];
 function Q(i,ask,key,b,c,why,clue='Track the names and values in the question.'){
   const answer=(i+ask.length)%3,options=i%2?[b,c]:[c,b];
   options.splice(answer,0,key);
   return {ask,options,answer,why,clue};
 }
 const work=(scene,...questions)=>({scene,questions});
 const ctrl=(label,...options)=>({label,options:options.map(String),initial:0});
 const step=(label,...args)=>({...ctrl(label,...args),type:'range'});
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const range=(n,f=j=>j)=>Array.from({length:n},(_,i)=>f(i));
 const round=x=>Number(x.toFixed(3));
 const T='#75f5e6',A='#ffd27e',V='#d0b5ff',B='#9fc2de',W='#f8fbff',D='#375f7e',K='#061426',P='#ff9890';
 const escape=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const xy=p=>p.map(round).join(' ');
 const path=(d,color=T,width=4,fill='none',dash='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const seg=(a,b,c,d,e)=>path('M'+xy(a)+'L'+xy(b),c,d,'none',e);
 const disk=([x,y],r,fill='none',s=D,k=2)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+round(r)+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const pin=(p,c=T)=>disk(p,12,'none',c,1)+disk(p,7,c,K)+disk([p[0]-2,p[1]-2],2,W,'none');
 const label=(x,y,s,c=W,sz=26)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+sz+'" font-weight="650">'+escape(s)+'</text>';
 const group=(x,y,g,s=1,a=0)=>'<g transform="translate('+xy([x,y])+') rotate('+round(a)+') scale('+s+')">'+g+'</g>';
 const rect=(x,y,width,height,r,fill,stroke='none',widthLine=2)=>'<rect x="'+round(x)+'" y="'+round(y)+'" width="'+round(width)+'" height="'+round(height)+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+widthLine+'"/>';
 const tick=(x,y,width,p,c=T)=>seg([x,y],[x+width,y],D,3)+seg([x,y],[x+width*p,y],c,4)+disk([x+width*p,y],4,W,K,1);

 const instrument=(title,graphic,reading,rows)=>({title,graphic,reading,rows});
 const bool=v=>v?'Yes':'No';
 const seq=[[0,0],[1,0],[1,1],[2,1]];
 const unique=xs=>new Set(xs).size;
 const sum=xs=>xs.reduce((x,y)=>x+y,0);
 const field=(x,y,name,v,c=T,width=217)=>rect(x-width/2,y-38,width,76,12,'#122a44',D)+label(x,y-7,name,B,21)+label(x,y+25,v,c,27);
 const status=(k,n,m,v,p)=>field(495,116,k,n)+field(495,239,m,v,A)+tick(425,177,140,p);
 function table(x,y,w,title,columns,rows,selected=-1,p=1,widths=[]){
   const sizes=widths.length?widths:columns.map(()=>1/columns.length);
   const center=j=>x+w*(sum(sizes.slice(0,j))+sizes[j]/2);
   const h=155/Math.max(rows.length,3);
   let g=rect(x,y,w,231,12,'#091b31',D)+rect(x+1,y+1,w-2,41,10,'#164360')+label(x+w/2,y+29,title,T,24)+
     columns.map((c,j)=>label(center(j),y+67,c,B,20)).join('');
   g+=rows.map((row,i)=>{
     const v=y+74+i*h,active=i===selected;
     return rect(x+3,v,w-6,h-4,5,active?'#523f30':i%2?'#142d45':'#0d2339')+
       row.map((cell,j)=>label(center(j),v+h/2+6,cell,active?A:W,22)).join('');
   }).join('');
   return g+tick(x+14,y+231,w-28,p);
 }
 const left=(title,cols,xs,k,p)=>table(23,64,313,title,cols,xs,k,p);
 const link=(x,y,end,to,p,c=T)=>{
   const d=60;
   const g=path('M'+x+' '+y+'C'+(x+d)+' '+y+' '+(end-d)+' '+to+' '+end+' '+to,c,3);
   const blend=(a,b,c,d)=>a*(1-p)**3+3*b*p*(1-p)**2+3*c*p*p*(1-p)+d*p**3;
   return g+disk([x,y],6,c,K)+pin([blend(x,x+d,end-d,end),blend(y,y,to,to)],c);
 };
 const cycle=(c)=>Number.isSafeInteger(c)&&c>=0?c%180:0;
 function lesson(k,title,goal,cues,predict,justify,settings,seq,note,task,sim,guide,generate){
   const id='U07-P02-C0'+String(k)[0]+'-'+(k%10===4?'CAP':'T0'+k%10);
   const controls=settings.map((c,j)=>({...c,id:'abcd'[j]})),lines=cues.split('|');
   const values=indices=>Object.fromEntries(indices.map((n,j)=>[controls[j].id,n]));
   const trials=seq.slice(1).map(ns=>({values:values(ns),label:ns.map((n,j)=>controls[j].label+' '+controls[j].options[n]).join(' · ')}));
   const read=obj=>controls.map(c=>Number.isInteger(obj?.[c.id])&&c.options[obj[c.id]]!==undefined?obj[c.id]:0);
   const bg='surveyfit'+k;
   const panel='<defs><radialGradient id="'+bg+'" cx="80%" cy="25%" r="88%"><stop stop-color="#22446b"/><stop offset=".57" stop-color="#19263f"/><stop offset="1" stop-color="#070f24"/></radialGradient></defs>'+
    rect(0,0,640,360,0,'url(#'+bg+')')+
    repeat(29,j=>disk([370+j*43%260,55+j*71%231],1+j%2,'#35526f','none'))+
    seg([21,52],[619,52],D,2)+seg([21,302],[619,302],D,2);
   bank[id]={id,city:id,title,goal,subject:'Machine Learning',lines,controls,trials,
     prediction:Q(k,...predict),reason:Q(k+1,...justify),guide,
     transfer:i=>generate(cycle(i),false),advanced:i=>generate(cycle(i),true),
     experiment(values){
       const args=read(values),d=sim(...args,1);
       const rows=d.rows.map(([s,v])=>[s,String(v)]);
       return {rows,note,task,ready:true,model:{args}};
     },
     draw({mode='intro',values={},time=0,motion=true}={}){
       const intro=mode==='intro',t=Number.isFinite(time)?Math.min(15.999,Math.max(time,0)):0,j=Math.floor(t/4);
       const p=intro&&motion?t%4/4:1,d=sim(...(intro?seq[j]:read(values)),p);
       return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 640 360" font-family="system-ui,sans-serif">'+panel+
         label(320,37,d.title,W,28)+d.graphic+
         (intro?repeat(4,a=>seg([133+a*96,332],[203+a*96,332],a===j?T:D,6))+pin([133+j*96+70*p,332],W):label(320,340,d.reading,W,26))+'</svg>';
     }};
 }


 const examples=(ask,n,why)=>count(ask,n,'examples',why,'Keep the label and the prediction separate.');
 const points=(ask,n,why)=>count(ask,n,'points',why,'Use the loss or score specified for this case.');
 const rate=(ask,n,why)=>count(ask,n,'%',why,'Identify the relevant denominator before converting to percent.');
 const mean=xs=>sum(xs)/xs.length;
 const survey='These are synthetic sky observations. ';
 const error=(pred,y)=>pred.reduce((n,v,i)=>n+Number(v!==y[i]),0);
 const list=xs=>xs.join(', ');
 const marks=xs=>xs.map(x=>x?'+':'−').join(' ');
 const sign=x=>x?'+':'−';
 const sample=(x,y,positive,c=T,r=14)=>positive?disk([x,y],r,'#133e42',c,3)+
    seg([x-r*.5,y],[x+r*.5,y],c,3)+seg([x,y-r*.5],[x,y+r*.5],c,3):
    rect(x-r,y-r,2*r,2*r,4,'#302845',c,3)+seg([x-r*.5,y],[x+r*.5,y],c,3);
 function strip(y,xs,name,p,wrong=[]){
   const step=430/xs.length;
   return label(86,y+8,name,B,23)+
    xs.map((v,j)=>sample(167+step*(j+.5),y,v,v?T:V)+(wrong[j]?disk([167+step*(j+.5),y],25,'none',P,3):'')).join('')+
    tick(164,y+34,436,p);
 }
 const comparison=(actual,pred,p)=>strip(119,actual,'Truth',p)+strip(238,pred,'Guess',p,pred.map((x,j)=>x!==actual[j]));
 const availableQ=i=>Q(i,'What makes a field eligible for a forecast?', 'It is genuinely available when the prediction is made.','It exactly duplicates the future label.','The archive later stores it in the same row.','Check timing before trusting a useful-looking signal. A future result would leak the answer.');
 const targetQ=i=>Q(i,'What defines the target?', 'The precise outcome to predict and when it is measured','The size of the stored file','Every input feature at once','A label has a meaning and time horizon. A convenient earlier measurement might answer a different question.');
 const baseQ=i=>Q(i,'Why choose the constant class using training rows?', 'This leaves the evaluation labels independent of the choice.','A constant model may inspect all future labels.','All future observations must follow the training mix.','A simple comparator needs the same independent evaluation as its challenger.');

 lesson(11,'The forecasting clock','Separate features available at prediction time from later information that would leak the outcome.',
  'A telescope watches a changing sky.|Another measurement arrives near sunset.|Move the forecast earlier in time.|Which measurements were already available?',
  make('Can every archived field be a morning input?','Only fields known by the forecast time can qualify.','Yes, even the following night’s result.','Yes, if the archive has no blanks.','Forecasts must be reproducible before the event.'),
  make('Does an unavailable field become usable if it predicts very well?','No, the timing still matters.','Yes, if its training error is zero.','Yes, if it is numeric.','A leaked outcome can produce misleadingly good results.'),
  [ctrl('Field','Noon haze','Dusk glow','Night result'),ctrl('Forecast','After dusk','After noon')],seq,
  survey+'Predict whether a night frame will be usable. A feature is an input to that prediction. Noon haze is measured first, dusk glow second, then the night result. Only measurements already reported by the chosen forecast time qualify. The final label is for later checking.',
  'Check dusk glow at both forecast times. Select the final result and explain why an archived answer could make a forecast look unrealistically good.',
  (a,b,p)=>{
    const names=['Haze','Glow','Result'],times=['Noon','Dusk','Night'],available=a<=1-b;
    const cut=b?222:418;
    const g=rect(28,88,cut-28,178,16,'#123b48')+seg([cut,70],[cut,290],A,4,'6 6')+
      repeat(3,j=>{
        const x=124+196*j;
        return label(x,119,times[j],B,23)+disk([x,178],37,j===2?'#101a31':'#55442c',j===a?W:D,3)+
          disk([x,178],21,j===2?V:A,'none')+(j===2?disk([x+9,171],18,'#101a31','none'):'')+
          label(x,248,names[j],j===a?A:W,24);
      })+tick(57,283,cut-57,p);
    return instrument('Forecast after '+(b?'noon':'dusk'),g,names[a]+(available?' is available':' arrives later'),
      [['Field',names[a]],['Reported',times[a]],['Forecast after',times[1-b]],['Eligible input',bool(available)]]);
  },[availableQ(1)],(i,r)=>{
    const n=i+6,h=i%4+2;
    return work('An archive has '+(n+h)+' candidate fields. Exactly '+h+' arrive after a dusk forecast. All others arrive by then.'+(r?' Moving the forecast to noon makes two more fields unavailable.':' The forecast remains at dusk.'),
      count('Fields available by the chosen time?',n-(r?2:0),'fields','Remove all measurements that arrive too late, including any excluded by the earlier deadline.'),availableQ(i));
  });

 lesson(12,'Name the outcome','Turn a follow-up measurement into either a numeric target or an explicitly defined class label.',
  'A follow-up frame measures a signal.|Another frame has a different strength.|Now ask a yes or no question.|What counts as a positive example?',
  make('Can the same later signal support two different prediction tasks?','Yes, predict its value or whether it crosses a threshold.','No, all targets must be whole numbers.','No, all predictions must be categories.','Choose the outcome that actually informs the decision.'),
  make('What prevents an ambiguous class label at the boundary?','State whether equality qualifies.','Round every signal up.','Use a shorter field name.','A precise convention covers the boundary case.'),
  [ctrl('Frame','Dawn','Vale','Cove'),ctrl('Target','Signal','Signal at least 6')],seq,
  survey+'The later signal is measured in survey units. Regression predicts its numeric value. Classification predicts a defined category. A positive class here means the later signal is at least six. A plus in a circle denotes positive. A minus in a square denotes negative.',
  'Compare the numeric target with the class label for the same frame. Check an exact threshold match and a smaller signal.',
  (a,b,p)=>{
    const data=[9,6,4],n=data[a],name=['Dawn','Vale','Cove'][a],y=b?sign(n>=6):n;
    const g=repeat(3,j=>{
      const x=89+104*j,h=19*data[j];
      return rect(x-31,260-h,62,h,6,j===a?'#247978':'#1c3f5c',j===a?T:D)+label(x,252-h,data[j],W,20)+label(x,290,['Dawn','Vale','Cove'][j],j===a?T:B,20);
    })+seg([35,146],[355,146],A,3,'5 6')+field(498,115,'Target type',b?'Class':'Signal')+
      (b?sample(498,229,n>=6,n>=6?T:V,32):field(498,229,'Observed',n+' units',A))+tick(400,173,196,p);
    return instrument(name+'   ·   cutoff at six',g,b?'Positive at or above six':'Numeric measurement',
      [['Frame',name],['Later signal',n],['Task',b?'Classification':'Regression'],['Target',y]]);
  },
  [Q(1,'A frame measures exactly six. Positive means at least six. Which label applies?', 'Positive','Negative','Undefined','Equality is included in this rule.'),targetQ(1)],
  (i,r)=>{
    const n=i+6,h=2+i%3;
    return work('Later readings include '+n+' signals above the cutoff, '+h+' exactly on it and four below. A positive target means '+(r?'strictly above':'at or above')+' the cutoff.',
      examples('How many positive targets?',n+(r?0:h),'Apply the stated boundary convention to the exact matches.'),targetQ(i));
  });

 const training=[[0,0,0,1,0],[1,0,1,1,1],[0,1,0,1,0]];
 const trials=[[0,0,1,0,0,1],[1,1,1,0,1,1]];
 const majority=ys=>Number(2*sum(ys)>ys.length);
 lesson(13,'A prediction with no inputs','Fit a majority-class baseline on training labels alone and check it on a new batch.',
  'Start with a short training record.|Change which label appears most often.|Score it on a fresh batch.|How hard is this baseline to beat?',
  make('Can a constant prediction beat random guessing on skewed data?','Yes, if one class dominates.','No, it must be correct exactly half the time.','Only if every feature is measured.','A frequent class can make a simple baseline competitive.'),
  make('Should a comparator inspect the new labels before choosing its answer?','No, fix its prediction from training data.','Yes, choose the most convenient labels afterward.','Yes, if the comparator is simple.','Every contender must face unseen labels fairly.'),
  [ctrl('Training','North','South','Ridge'),ctrl('Held out','Basin','Summit')],seq,
  survey+'The majority rule always predicts whichever class was more common during training. Plus signs are usable frames and minus signs are unusable. Fit on the five training labels only. Evaluate the same constant on all six unseen frames.',
  'Change the training mix, then keep it fixed while changing the held-out batch. Inspect the incorrect guesses marked with a ring.',
  (a,b,p)=>{
    const fit=training[a],truth=trials[b],pred=truth.map(()=>majority(fit)),e=error(pred,truth);
    const g=strip(91,fit,'Train',p)+strip(176,truth,'New',p)+strip(257,pred,'Guess',p,pred.map((x,j)=>x!==truth[j]));
    return instrument('Constant class   ·   '+sign(pred[0]),g,(6-e)+' of 6 correct on new frames',
      [['Training labels',marks(fit)],['Constant',sign(pred[0])],['New labels',marks(truth)],['Held-out errors',e]]);
  },
  [examples('Training has two positives and five negatives. On four positives and one negative, how many errors does the training majority make?',4,'The baseline always predicts negative. Each new positive is missed.'),baseQ(1)],
  (i,r)=>{
    const n=6*i+5,h=i%4+2,yes=i%2?8:4,no=12-yes;
    return work('The training set contains '+yes+' positives and '+no+' negatives. The new set contains '+n+' positives and '+(n+h)+' negatives.'+(r?' A second new set adds three positives and one negative.':'')+' Use the constant training majority throughout.',
      examples('Errors on all new examples?',yes>no?n+h+Number(r):n+(r?3:0),'When the constant is positive, count actual negatives. Otherwise count actual positives.'),baseQ(i));
  });

 const outcomeQ=i=>Q(i,'Which comparison can isolate the gain over the baseline?', 'Use the same target and the same unseen frames for both.','Change the target for the stronger model.','Score the challenger only on its training frames.','Keep labels, examples and the metric fixed before comparing errors.');
 lesson(14,'The survey contract','Define the target before fitting, then compare a constant with an early-signal rule under identical conditions.',
  'Decide what a useful frame means.|Raise the required final signal.|Compare two rules on matching frames.|When does the simple comparator win?',
  make('Can changing the target alter the training majority?', 'Yes, some later readings may change class.','No, it depends only on the input count.','Only if the test labels are copied.','A class depends on the definition of success.'),
  make('Can an early score be useful without being the outcome?', 'Yes, if known in advance and predictive.','No, the input must equal the target.','Only if it arrives afterward.','A predictor and a future target have distinct roles.'),
  [ctrl('Later signal at least','4','6','8'),ctrl('New batch','Ridge','Shore')],seq,
  survey+'Define positive by the final signal cutoff. Training signals are 2, 3, 5, 6 and 9. Fit a constant majority. A fixed challenger predicts positive for an early score of at least five. Compare error counts on the same later labels. These are separate teaching scenarios, with no final model chosen by these results.',
  'Change the target and track the majority. Compare the same two decision rules on Ridge and Shore. Locate a case where using the early score makes things worse.',
  (a,b,p)=>{
    const cutoff=4+2*a,fit=[2,3,5,6,9].map(x=>Number(x>=cutoff)),constant=majority(fit);
    const signal=b?[2,3,5,6,3,2]:[1,4,6,8,9,2],early=b?[8,3,6,1,7,1]:[2,1,5,7,9,1];
    const truth=signal.map(y=>Number(y>=cutoff)),base=truth.map(()=>constant),rule=early.map(x=>Number(x>=5));
    const e=error(base,truth),f=error(rule,truth);
    const g=strip(91,truth,'Truth',p)+strip(176,base,'Base',p,base.map((x,j)=>x!==truth[j]))+strip(257,rule,'Early',p,rule.map((x,j)=>x!==truth[j]));
    return instrument((b?'Shore':'Ridge')+'   ·   final signal ≥ '+cutoff,g,'Errors   ·   base '+e+'   ·   early '+f,
      [['Target','Final signal ≥ '+cutoff],['Training labels',marks(fit)],['Early scores',list(early)],['Final signals',list(signal)],['Truth',marks(truth)],['Constant',sign(constant)],['Early rule',marks(rule)],['Baseline errors',e],['Early errors',f]]);
  },
  [examples('Predict whether the later signal is at least seven. Training signals are 3, 7, 4. New signals are 6, 7, 9. How many errors for the constant training majority?',2,'Training has one positive. Predicting negative misses the two later positives.'),outcomeQ(1)],
  (i,r)=>{
    const n=i+7,h=2+i%3,u=i%2?6:3,v=9-u;
    return work('Predict whether each later frame is usable. Of nine training frames, '+u+' are usable. The audit has '+n+' usable and '+(n+h)+' unusable frames. An early rule misses '+h+' usable frames and falsely accepts '+(r?n:n-5)+' unusable frames. Compare on the full audit.',
      examples('Errors by the constant training majority?',u>v?n+h:n,'A usable prediction misses the unusable class. An unusable prediction misses the usable class.'),
      examples('Errors by the early rule?',h+(r?n:n-5),'Missed positives and false alarms are disjoint mistakes.'),outcomeQ(i));
  });


 const slopeQ=i=>Q(i,'Why avoid treating a fitted line as a law of nature?', 'Fitting examples can leave errors on new frames.','An exact training fit proves every future point lies on it.','A straight line is always a physical law.','The fitted relationship describes the sample under a chosen model. Independent predictions still need testing.');
 const thresholdQ=i=>Q(i,'With higher scores favoring positive, what can raising a fixed cutoff do?', 'Remove false alarms but introduce missed positives.','Add more positive predictions.','Change the true labels.','Only predictions near the boundary change. The true classes stay fixed.');
 const lossQ=i=>Q(i,'What is special about squared error?', 'A large miss can dominate many small errors.','A positive error cancels a negative one.','Every nonzero miss has the same penalty.','Squaring penalizes size disproportionately. Doubling the residual quadruples its squared cost.');
 const decisionQ=i=>Q(i,'What should determine the relative cost of a miss?', 'The consequences of each kind of survey error','Which weight gives the highest test score','The file size of the training data','Set the loss from the decision before comparing rules. Use validation data for tuning and an untouched test for the final check.');
 const lineChart=(s,x,y,p)=>{
   const px=q=>60+75*q,py=q=>267-16*q,to=(x,y)=>[px(x),py(y)];
   let g=repeat(4,j=>seg(to(0,j*4),to(4,j*4),D,2)+label(33,py(j*4)+7,j*4,B,19))+
      repeat(4,j=>label(px(j+1),293,j+1,W,19)+seg(to(j+1,0),to(j+1,12),D,1))+
      seg(to(0,0),to(4*p,4*s*p),A,4)+seg(to(x,0),to(x,y),V,3,'6 6')+disk(to(x,y),12,'none',V,3);
   return g+pin(to(1,s),T)+pin(to(2,2*s),T);
 };
 lesson(21,'A line through the readings','Fit a through-origin regression from two examples and interpret the prediction at a new feature value.',
  'Two training points define a pattern.|Change how quickly the signal rises.|Predict a frame beyond the examples.|Would another night follow this line?',
  make('Is the prediction a number or a class here?', 'A numeric signal','A station category','A unique identity','Regression estimates a numeric outcome.'),
  make('Does the fit allow an offset at zero?', 'No, the line is constrained to the origin.','Yes, every fit uses a free offset.','Only for large inputs.','A zero intercept is an assumption of this exercise.'),
  [ctrl('Training signals','1 and 2','2 and 4','3 and 6'),ctrl('New input','3','4')],seq,
  survey+'Inputs are 1 and 2. Fit a line through zero by minimizing the sum of squared errors. The slope equals the sum of input times signal divided by the sum of input squares. The horizontal axis is input, the vertical axis is signal. A ring marks the new prediction.',
  'Change the training signals at fixed inputs. Move the new input beyond the sample. Compare the predicted growth with a constant training mean.',
  (a,b,p)=>{
    const ys=[a+1,2*(a+1)],s=(ys[0]+2*ys[1])/5,x=b+3,y=x*s;
    return instrument('Signal against input',lineChart(s,x,y,p)+status('Slope',s,'Estimate',y,p),'Training mean   ·   '+mean(ys),
      [['Training signals',list(ys)],['Slope',s],['Input',x],['Prediction',y],['Constant mean',mean(ys)]]);
  },
  [count('A fitted line through zero has slope three. Predict the signal at input four.',12,'units','Multiply input by the slope.'),slopeQ(1)],
  (i,r)=>{
    const n=i+3,h=3+i%3;
    return work('A through-origin fit has examples (1, '+n+') and (2, '+(2*n+(r?5:0))+'). The slope is the sum of input times signal divided by the sum of input squares. Predict at input '+h+'.',
      count('Fitted slope?',n+(r?2:0),'signal per input','Use both products in the numerator. The denominator is one squared plus two squared.'),
      count('Predicted signal?',h*(n+(r?2:0)),'units','The intercept is zero.'),slopeQ(i));
  });

 const validation=[[0,0,1,0,1,0,1,1],[0,1,0,0,0,1,0,1]];
 function boundary(truth,t,p){
   const scores=range(8,j=>j+1),pred=scores.map(x=>Number(x>=t));
   const fp=pred.filter((q,j)=>q&&!truth[j]).length,fn=error(pred,truth)-fp;
   const cut=45+69*(t-1);
   const g=rect(37,83,566,157,15,K,D)+rect(cut,84,602-cut,155,9,'#14454a')+
    seg([cut,72],[cut,245],A,4,'7 6')+pin([cut,72+173*p],A)+
    scores.map((x,j)=>{
      const cx=79+j*69,cy=truth[j]?126:199;
      return sample(cx,cy,truth[j],truth[j]?T:V,16)+(pred[j]!==truth[j]?disk([cx,cy],26,'none',P,4):'')+label(cx,277,x,B,24);
    }).join('');
   return {g,pred,fp,fn};
 }
 lesson(22,'Move the decision boundary','Move a score cutoff, identify false alarms and misses, and track exactly which validation examples change.',
  'Line up the survey scores.|Slide the boundary across the observations.|Compare a second validation sample.|Which mistakes change at this boundary?',
  make('Does a different cutoff change an observed outcome?', 'No, it only changes a prediction.','Yes, an outcome always follows the rule.','Only above the middle score.','Prediction and outcome are distinct.'),
  make('What is a false alarm?', 'A predicted positive that is actually negative','A missed positive','Every low score','A missed positive is the other direction of error.'),
  [step('Positive from','2','3','4','5','6','7','8'),ctrl('Validation','Ridge','Shore')],[[0,0],[3,0],[3,1],[6,1]],
  survey+'Scores run from one to eight. Predict positive at or above the selected score, to the right of the dotted line. Circles with plus signs show actual positives. Squares with minus signs show actual negatives. An outer ring marks a wrong prediction. These are validation batches for exploring cutoffs.',
  'Move one score at a time. Find a crossing that removes a false alarm and another that creates a miss. Repeat on the second batch.',
  (a,b,p)=>{
    const t=a+2,ys=validation[b],{g,pred,fp,fn}=boundary(ys,t,p);
    return instrument((b?'Shore':'Ridge')+'   ·   positive from '+t,g,'False alarms '+fp+'   ·   missed '+fn,
      [['Cutoff',t],['Truth, scores 1–8',marks(ys)],['Predictions',marks(pred)],['False alarms',fp],['Missed positives',fn],['Correct',8-fp-fn]]);
  },
  [examples('Scores one through four have labels negative, positive, negative, positive. Predict positive from three upward. How many false alarms?',1,'Only score three is a predicted positive with a negative label.'),thresholdQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('A validation run has '+(n+h)+' false alarms and '+n+' missed positives. Raise the cutoff. Exactly '+h+' actual negatives and '+(r?h+1:2)+' actual positives switch from predicted positive to negative.',
      examples('Remaining false alarms?',n,'The switched negatives become correct.'),examples('New total of missed positives?',n+(r?h+1:2),'The switched positives become misses.'),thresholdQ(i));
  });

 lesson(23,'What a miss costs','Compare mean absolute and mean squared error on identical residuals including one large miss.',
  'Three estimates miss their targets.|Increase just the final error.|Change the rule for scoring errors.|Which estimate dominates the loss?',
  make('Should opposite errors erase one another for accuracy?', 'No, both are mistakes.','Yes, opposites are always accurate.','Only if units match.','A signed mean can hide large opposite misses.'),
  make('Which change increases squared loss most?', 'Adding one to the larger positive error','Adding one to zero instead','Negating the largest residual','The square grows faster for larger positive residuals.'),
  [ctrl('Last residual','2','5','8'),ctrl('Mean loss','Absolute','Squared')],seq,
  survey+'Residual means prediction minus observation. First take either the absolute value or the square of each residual, then average. The bars show the three contributions on a common scale within each view. The mean is shown to three decimal places where needed.',
  'Increase only the final residual. Compare absolute and squared contributions, and explain how one point can drive the mean.',
  (a,b,p)=>{
    const es=[-1,2,[2,5,8][a]],loss=es.map(x=>b?x*x:Math.abs(x));
    const g=repeat(3,j=>{
      const x=87+104*j,h=154*loss[j]/Math.max(...loss);
      return rect(x-25,253-h*p,50,h*p,4,j===2?A:T)+label(x,243-h,loss[j],W,22)+label(x,288,es[j],B,22);
    })+status('Total',sum(loss),'Mean',round(mean(loss)),p);
    return instrument(b?'Squared residuals':'Absolute residuals',g,'Residuals below each bar',
      [['Residuals',list(es)],['Loss',b?'Squared':'Absolute'],['Contributions',list(loss)],['Sum',sum(loss)],['Mean',round(mean(loss))]]);
  },
  [points('Residuals are minus two and four. What is the mean squared error?',10,'Average four and sixteen.'),lossQ(1)],
  (i,r)=>{
    const n=i+3,h=2+i%3;
    return work('Two standardized residuals are '+(-n)+' and '+h+'. Use '+(r?'squared':'absolute')+' loss. Report a total, before averaging.',
      points('Total loss?',r?n*n+h*h:n+h,'Remove each sign using the requested loss before summing.'),lossQ(i));
  });

 lesson(24,'A scarce observing night','Use an explicit ratio of miss and false-alarm costs to compare thresholds on the same validation examples.',
  'Each extra alert uses telescope time.|A missed event also has a cost.|Change the cost of a miss.|Would you keep the same boundary?',
  make('Should all mistakes count equally?', 'Only if their consequences warrant equal cost.','Yes, by the definition of classification.','No, every miss costs exactly twice as much.','The appropriate objective depends on the decision.'),
  make('Where should a threshold be selected?', 'On validation data held apart from the final test','By repeatedly adjusting to the final test','By checking only correct examples','Threshold selection is part of model development.'),
  [ctrl('Cutoff','3','5','7'),ctrl('Cost per miss','1 point','4 points')],seq,
  survey+'Each false alarm uses two points of telescope time. Each missed event costs the selected number of points. Correct decisions cost zero. Minimize total validation cost across the candidate cutoffs. A separate final batch would be needed for an independent audit.',
  'Compare cutoffs of three, five and seven. Change only the miss cost. Identify which cutoff minimizes cost at each setting.',
  (a,b,p)=>{
    const t=[3,5,7][a],price=b?4:1,ys=validation[0],{g,pred,fp,fn}=boundary(ys,t,p),cost=fp*2+fn*price;
    return instrument('Cutoff '+t+'   ·   miss costs '+price,g,'Cost   ·   '+(2*fp)+' + '+(price*fn)+' = '+cost,
      [['Cutoff',t],['Truth, scores 1–8',marks(ys)],['Predictions',marks(pred)],['Miss cost',price],['False alarms',fp],['Misses',fn],['Total cost',cost]]);
  },
  [points('Three misses each cost four points and two false alarms cost two points each. What is the total?',16,'Charge twelve for misses and four for false alarms.'),decisionQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2,k=r?4:1,a=2*(n+h)+k*n,b=2*n+k*(n+h);
    return work('One validation batch. Rule A makes '+(n+h)+' false alarms and '+n+' misses. B makes '+n+' false alarms and '+(n+h)+' misses. A false alarm costs 2 points and a miss costs '+k+(k===1?' point.':' points.')+' Correct decisions cost nothing.',
      points('Cost of rule A?',a,'Multiply each error count by its own cost.'),points('Cost of rule B?',b,'Apply the same prices to the second rule.'),
      Q(i,'Which rule is cheaper here?',a<b?'Rule A':'Rule B',a<b?'Rule B':'Rule A','Tied','Equal error counts do not imply equal cost when the mix of errors changes.'),decisionQ(i));
  });

 const splitQ=i=>Q(i,'How should an evaluation mimic work at unfamiliar stations?', 'Reserve entire stations before fitting or tuning.','Mix every station across the split.','Duplicate the rarest stations into both sets.','Different rows from one station can carry shared signatures. A new-site claim needs sites absent from development.');
 const foldsQ=i=>Q(i,'What must be refitted inside each cross-validation fold?', 'All learned preprocessing and model parameters','Only the displayed accuracy','Nothing, fit once on every label','A validation fold must stay out of all fitting in its turn. Keep the final test separate from model selection.');
 const penaltyQ=i=>Q(i,'Does a stronger penalty always help on new examples?', 'No, excessive shrinkage can underfit.','Yes, the smallest slope is always best.','Yes, a penalty removes all noise.','Compare candidate penalties on independent validation data. Do not choose from test outcomes.');
 const leakQ=i=>Q(i,'What does perfect accuracy on reused station IDs establish?', 'It may show memorization without evidence for unseen stations.','The model must know the physical cause.','New stations are certain to match.','If the station signature leaks across the split, a lookup can score perfectly without learning a transferable rule.');
 const stations=['A','B','C'];
 const splitPicture=(index,grouped,p)=>{
   let g=label(208,92,'Frame 1',B,21)+label(362,92,'Frame 2',B,21)+label(516,92,'Frame 3',B,21);
   return g+repeat(3,i=>{
     const y=137+i*62;
     return label(74,y+7,'Site '+stations[i],W,21)+repeat(3,j=>{
       const hold=grouped?i===index:j===index,x=208+154*j;
       return rect(x-65,y-23,130,46,10,hold?'#5b3827':'#124149',hold?A:T)+label(x,y+8,hold?'Check':'Fit',hold?A:T,22);
     });
   })+tick(138,296,439,p);
 };
 lesson(31,'What really stays unseen?','Match the evaluation unit to the claim and count stations shared across a training and evaluation split.',
  'Place one frame aside per station.|Move that boundary to another frame.|Now hold back an entire station.|Which split tests an unfamiliar place?',
  make('Is a new frame always a new station?', 'No, it can come from a familiar location.','Yes, frame IDs are always new locations.','Yes, when the frame has a timestamp.','Independence depends on the unit of interest.'),
  make('Why could shared station identity matter?', 'Frames may share a site-specific pattern.','New stations always have fewer rows.','It forbids measuring any feature.','A model might recognize an instrument signature instead of learning the relationship needed elsewhere.'),
  [ctrl('Held index','First','Second','Third'),ctrl('Separate by','Frame','Station')],seq,
  survey+'Three sites each supply three frames. By frame, reserve one column across all sites. By station, reserve one row across all times. These are alternative designs for a single evaluation. Separate by station for claims about an unfamiliar location.',
  'Compare the number of checked frames with the number of shared sites. Show a design with the same check size and no station overlap.',
  (a,b,p)=>{
    const fit=stations.filter((_,j)=>!b||a!==j),held=b?[stations[a]]:stations;
    return instrument('Check by '+(b?'station':'frame'),splitPicture(a,b,p),'Shared sites   ·   '+(b?0:3),
      [['Reserved',b?'Station '+stations[a]:'Frame '+(a+1)],['Fit sites',list(fit)],['Check sites',list(held)],['Check frames',3],['Shared sites',fit.filter(x=>held.includes(x)).length]]);
  },[splitQ(1)],(i,r)=>{
    const n=i+7,h=2+i%3;
    return work('There are '+n+' stations with '+h+' observations each. '+(r?'Reserve two complete stations. Every other station stays in training.':'Reserve one observation per station and train on the remainder.'),
      examples('Total held-out observations?',r?2*h:n,'Hold out every record from each selected group, or one per site for the row split.'),
      count('Distinct training stations?',n-(r?2:0),'stations','A fully withheld site is absent from training.'),splitQ(i));
  });

 const folds=[[0,0,0],[0,0,1],[1,1,1]];
 const fitFold=(j,b)=>{
   const xs=folds.filter((_,id)=>id!==j).flat(),y=folds[j];
   const pred=b?0:majority(xs);
   return {xs,y,pred,wrong:error(y.map(()=>pred),y)};
 };
 lesson(32,'Every station takes a turn','Recompute a training-only majority in each grouped fold and pool out-of-fold errors.',
  'Keep one site outside each fit.|Rotate which site supplies validation examples.|Compare a fixed negative rule.|Has every station taken a turn?',
  make('Does a validation station participate in its own training fold?', 'No, leave the station out of that fit.','Yes, if the station is large.','Only its labels should enter.','The valid check in each round uses an unseen group.'),
  make('Can cross-validation scores replace an independent audit after model selection?', 'No, selected settings still need a final check.','Yes, if there are three folds.','Only when every fold has the same size.','Selecting among models uses the validation scores. An untouched test estimates performance after selection.'),
  [ctrl('Check site',...stations),ctrl('Predict','Training majority','Always negative')],seq,
  survey+'Validation rotates over three sites. Each fold fits on the other two sites only. A site contributes three examples. The majority rule predicts negative on an exact tie. The fixed rule always predicts negative. Pool errors from one held-out prediction per observation.',
  'Rotate the validation site. Compare the training labels with each prediction and calculate the pooled error count for each rule.',
  (a,b,p)=>{
    const all=stations.map((_,j)=>fitFold(j,b)),f=all[a],es=all.map(d=>d.wrong);
    const g=strip(91,f.xs,'Fit',p)+strip(176,f.y,'Check',p)+strip(257,f.y.map(()=>f.pred),'Guess',p,f.y.map(v=>v!==f.pred));
    return instrument((b?'Fixed negative':'Fit majority')+'   ·   check '+stations[a],g,'Fold errors   ·   '+list(es)+' of 3 each',
      [['Held site',stations[a]],['Rule',b?'Always negative':'Training majority'],['Training labels',marks(f.xs)],['Check labels',marks(f.y)],['Prediction',sign(f.pred)],['Errors A, B, C',list(es)],['Pooled errors of 9',sum(es)]]);
  },
  [examples('Three held-out groups have one, zero and three errors. Each observation is checked once. Pooled errors?',4,'Sum the disjoint errors across the three validation folds.'),foldsQ(1)],
  (i,r)=>{
    const n=i+5,h=i%3+2;
    return work('Each example is checked once. Three validation groups have '+n+', '+(n+h)+' and '+(2*n)+' examples. Their errors are one, '+h+' and '+(r?n:2)+' respectively.',
      examples('Distinct out-of-fold predictions?',4*n+h,'Every example contributes once.'),examples('Pooled errors?',1+h+(r?n:2),'Add errors across disjoint groups.'),foldsQ(i));
  });

 lesson(33,'A cost for a steep line','Fit a penalized line, inspect the training penalty, and compare the result with a fixed validation target.',
  'Fit a line to this observation.|Now add a penalty for steepness.|The validation target also matters.|Can a penalty become too strong?',
  make('What does the penalty discourage?', 'Large absolute slopes','All training observations','A separate validation set','Squared coefficients grow costly in either direction.'),
  make('Can the training error increase as the fitted slope shrinks?', 'Yes, the objective also includes the penalty.','No, the penalty forces exact training fits.','Only if there are no examples.','A smaller coefficient may be worth some training error under this objective.'),
  [ctrl('Penalty weight','0','1','5'),ctrl('Validation signal','3','6')],seq,
  survey+'One training observation has input one and signal six. Fit a through-zero line with slope w by minimizing (6 − w)² + λw². Completing the square gives w = 6 / (1 + λ). A separate validation observation also has input one. The diagram shows training and validation residuals. No test labels are used.',
  'Compare the unpenalized fit, a moderate penalty and strong shrinkage. Switch the validation target. Does the same weight minimize validation error in both cases?',
  (a,b,p)=>{
    const l=[0,1,5][a],w=6/(1+l),hold=b?6:3;
    const y=x=>267-x*30;
    const g=seg([60,64],[60,267],B,3)+seg([60,267],[338,267],B,3)+
      seg([60,267],[60+238*p,y(w*p)],T,4)+seg([288,y(w)],[288,y(6)],A,5,'5 5')+
      seg([308,y(w)],[308,y(hold)],V,5,'5 5')+disk([298,y(6)],15,'none',A,3)+rect(286,y(hold)-12,24,24,4,'none',V,3)+pin([298,y(w)])+
      label(61,293,'0',B,20)+label(298,293,'1',B,20)+status('Slope',w,'Check error²',(hold-w)**2,p);
    return instrument('Weight '+l+'   ·   validation '+hold,g,'Training circle   ·   validation square',
      [['Penalty weight',l],['Fitted slope',w],['Training error²',(6-w)**2],['Penalty',l*w*w],['Validation target',hold],['Validation error²',(hold-w)**2]]);
  },[count('A through-zero fit gives w = 8 / (1 + λ). With λ = 3, what slope is fitted?',2,'slope','Divide the unpenalized slope by four.'),penaltyQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('Minimize (y − w)² + λw². Use w = y / (1 + λ), with y = '+(n*(h+1))+' and λ = '+h+'.'+(r?' A validation observation at unit input has signal '+(n+h)+'.':''),
      count('Fitted slope?',n,'slope','Divide the observed signal by one plus the weight.'),
      ...(r?[points('Squared validation error?',h*h,'At input one the prediction equals the fitted slope. Square the difference.')]:[]),penaltyQ(i));
  });

 const stationLabels=[1,0,1];
 lesson(34,'The memorized sky','Repair an identity leak and compare a station lookup with a training-only baseline on new locations.',
  'A catalog remembers its training stations.|Every familiar station has a signature.|Withhold all frames from one site.|Will the perfect score survive?',
  make('Can a lookup perfectly classify its own training stations?', 'Yes, if each has one consistent label.','No, lookup always fails on training rows.','Only if every station has the same name.','Station ID can act as a shortcut when labels repeat by site.'),
  make('What would make a lookup fail at an unseen station?', 'It has no stored label for that site.','The audit rows have unique timestamps.','The training score is high.','The fallback rule matters for a site missing from the learned mapping.'),
  [ctrl('Check index','First','Second','Third'),ctrl('Hold out','Frame per site','Entire station')],[[0,0],[1,0],[0,1],[2,1]],
  survey+'A, B and C each have three observations with constant labels positive, negative and positive respectively. The lookup learns a station label in training and defaults to negative at unseen sites. The comparator predicts the training majority, breaking ties as negative. Compare one withheld frame per site with holding out a whole station.',
  'Find perfect training and check scores for shared sites. Then reserve all of site A or C. Compare the lookup’s check errors with its training errors and the constant baseline.',
  (a,b,p)=>{
    const fit=stationLabels.flatMap((y,j)=>b&&j===a?[]:Array(b?3:2).fill(y)),test=b?Array(3).fill(stationLabels[a]):stationLabels;
    const pred=test.map(y=>b?0:y),baseline=majority(fit),e=error(pred,test),be=error(test.map(()=>baseline),test);
    return instrument((b?'Hold site '+stations[a]:'Hold frame '+(a+1))+'   ·   training errors 0',comparison(test,pred,p),e+' lookup errors   ·   '+be+' baseline',
      [['Held unit',b?'Site '+stations[a]:'Frame '+(a+1)],['Training labels',marks(fit)],['Training errors',0],['Check labels',marks(test)],['Lookup guesses',marks(pred)],['Lookup errors',e],['Baseline',sign(baseline)],['Baseline errors',be]]);
  },[examples('An unseen station has three positive frames. A station lookup defaults to negative. How many errors at that site?',3,'No station record can be used for an unfamiliar location.'),leakQ(1),splitQ(2)],
  (i,r)=>{
    const n=i+4,h=2+i%3;
    return work('A site lookup is perfect on familiar sites and predicts negative elsewhere. A repaired audit reserves '+n+' entirely new positive sites and '+h+' entirely new negative sites, each with three identical-label frames. The fixed comparator always predicts '+(r?'positive.':'negative.'),
      examples('Lookup errors?',n*3,'The unfamiliar positive sites are all missed.'),examples('Constant comparator errors?',3*(r?h:n),'Count every observation in the class opposite the fixed prediction.'),leakQ(i),splitQ(i));
  });

 const treeQ=i=>Q(i,'Why must a prediction follow one complete branch?', 'Later conditions apply only to examples that reach that node.','Every leaf contributes one vote.','The first question predicts every outcome immediately.','A tree partitions the input space. The terminal leaf reached on the path supplies one prediction.');
 const voteQ=i=>Q(i,'Why might voting fail to improve accuracy?', 'Models can repeat the same mistake.','A majority must always be correct.','All voting models require an even panel.','A unanimous answer can still be wrong. Evaluate joint errors on independent examples.');
 const kernelQ=i=>Q(i,'What information is lost by using only the squared coordinate?', 'The distinction between a coordinate and its negative','The distance from zero','The number of training rows','Squaring merges opposite signs. This helps with symmetric tasks but can erase a useful distinction.');
 const modelQ=i=>Q(i,'What if the audited winner is used to revise the model?', 'Reserve a fresh independent test before claiming performance.','Keep revising on the same test and call it unseen.','Discard every error example.','Inspection can guide future work, but further tuning makes this batch part of development.');
 const node=(x,y,w,v,active,c=T)=>rect(x-w/2,y-23,w,46,10,active?'#143f50':K,active?c:D,active?3:2)+label(x,y+7,v,active?W:B,21);
 lesson(41,'Follow the split','Trace a decision tree through a signal threshold, a conditional haze test and one terminal prediction.',
  'Begin with the signal measurement.|One branch needs a second question.|Change only the haze reading.|Which leaf supplies the answer?',
  make('Does every frame use both tests?', 'No, one branch stops after the first test.','Yes, every path has equal depth.','Only negative leaves use tests.','An early leaf can terminate one path before another.'),
  make('Can higher haze matter when the first test already stops?', 'No, that branch never consults haze.','Yes, both tests always vote.','Only at even scores.','A feature can matter in one branch and be irrelevant in another.'),
  [ctrl('Signal','3','5','8'),ctrl('Haze','2','4')],seq,
  survey+'A fixed decision tree first asks if signal is at least five. If no, predict negative. Otherwise ask if haze is at most two. Yes predicts positive and no predicts negative. In this diagram the “no” branches go left and the “yes” branches go right. Trace the highlighted path.',
  'Try equality at both thresholds. Increase haze and follow the leaf change. Then lower the signal to inspect a path that ignores haze.',
  (a,b,p)=>{
    const x=[3,5,8][a],h=2+b*2,right=x>=5,yes=right&&h<=2;
    const g=seg([320,89],[135,175],right?D:T,4)+seg([320,89],[443,175],right?T:D,4)+
      seg([443,175],[333,267],right&&!yes?T:D,4)+seg([443,175],[549,267],yes?T:D,4)+
      node(320,89,202,'Signal ≥ 5?',true)+node(135,175,166,'Negative',!right)+node(443,175,185,'Haze ≤ 2?',right)+
      node(333,267,160,'Negative',right&&!yes)+node(549,267,144,'Positive',yes)+
      label(144,271,'No ←    → Yes',A,21)+tick(236,117,168,p);
    return instrument('Signal '+x+'   ·   haze '+h,g,right?'Two tests   ·   '+(yes?'positive':'negative'):'One test   ·   negative',
      [['Signal',x],['Haze',h],['Reached haze test',bool(right)],['Tests',right?2:1],['Decision',yes?'Positive':'Negative']]);
  },
  [Q(1,'Signal five reaches the test haze ≤ two. Haze is two. Which leaf?', 'Positive','Negative','Undefined','Both inequalities include equality.'),treeQ(1)],
  (i,r)=>{
    const n=i+7,h=i%3+2;
    return work('Of '+(n+h)+' frames, '+h+' fail the signal test and stop. All others face a haze test.'+(r?' Exactly three of those fail haze.':' Exactly two of those fail haze.')+' Only frames passing both tests are positive.',
      examples('Frames reaching the second test?',n,'Remove only frames already stopped.'),examples('Positive predictions?',n-(r?3:2),'Count those that pass both gates.'),treeQ(i));
  });

 const panels=[[1,1,0,0,0],[0,1,0,1,1],[1,1,1,1,1]];
 lesson(42,'A vote among models','Combine hard class votes, test the panel against a known label and locate a shared mistake.',
  'Three rules vote on one frame.|The next frame divides the panel.|Two more voters join the decision.|Does agreement guarantee a correct prediction?',
  make('Can adding voters reverse a decision?', 'Yes, when they overturn the previous majority.','Never, earlier votes become permanent.','Only if all votes are identical.','A three-to-two majority can oppose the first three voters.'),
  make('Are hard class votes calibrated probabilities?', 'No, they count decisions from the selected models.','Yes, by construction.','Only when all models agree.','The fraction of positive votes is an empirical panel outcome, not proof of a calibrated probability.'),
  [ctrl('Frame','Ridge','Vale','Cove'),ctrl('Voters','First three','All five')],seq,
  survey+'Each voter makes one binary decision. More than half the votes determine the panel prediction. A plus is positive and a minus is negative. The true class comes from an independent observation. The panel was fixed before this audit.',
  'Compare the first three votes with all five. Find a unanimous wrong result and explain why adding similarly mistaken voters cannot repair it.',
  (a,b,p)=>{
    const votes=panels[a].slice(0,b?5:3),truth=[1,1,0][a],pred=majority(votes);
    const g=strip(104,votes,'Votes',p)+field(183,222,'Panel',pred?'Positive':'Negative',A)+field(456,222,'Observed',truth?'Positive':'Negative');
    return instrument(['Ridge','Vale','Cove'][a]+'   ·   '+votes.length+' voters',g,pred===truth?'Correct vote':'Wrong vote',
      [['Frame',['Ridge','Vale','Cove'][a]],['Votes',marks(votes)],['Positive votes',sum(votes)],['Prediction',sign(pred)],['Observed',sign(truth)],['Correct',bool(pred===truth)]]);
  },
  [count('Votes are positive, negative, positive, positive and negative. How many votes support the winning class?',3,'votes','Positive wins with three of five.'),voteQ(1)],
  (i,r)=>{
    const n=i+3;
    return work('An odd panel has '+(2*n+1)+' voters. '+(n+1)+' initially vote positive.'+(r?' One positive voter changes to negative.':' All votes stand.')+' Use simple majority.',
      count('Final positive votes?',n+1-Number(r),'votes','Update the positive count before deciding the winner.'),
      Q(i,'Which class wins?',r?'Negative':'Positive',r?'Positive':'Negative','Tied','A majority is more than half.'),voteQ(i));
  });

 lesson(43,'Similarity in a new space','Relate a polynomial kernel to a squared feature map and identify sign information it discards.',
  'Locate the two scalar measurements.|Shift one across the origin.|Square their coordinates before comparing.|What did this feature map forget?',
  make('Can opposite inputs become identical after a transformation?', 'Yes, squaring gives equal values at opposite signs.','No, transformation preserves every distinction.','Only if both inputs are zero.','A feature map can make different inputs coincide.'),
  make('What does a kernel compute here?', 'An inner product in the chosen feature space','An accuracy score','The actual future label','An inner product can be evaluated directly without explicitly constructing a larger feature vector.'),
  [ctrl('Input x','-2','2','3'),ctrl('Kernel','Linear','Quadratic')],seq,
  survey+'Compare x with a reference z = −2. The linear kernel uses xz. A homogeneous quadratic kernel uses (xz)², which equals x²z². The left pair shows raw coordinates. The second pair shows coordinates used in the product. A large value is not a probability.',
  'Change the sign of x at fixed magnitude. Check the two products. Then increase the magnitude and examine which kernel notices the sign.',
  (a,b,p)=>{
    const x=[-2,2,3][a],z=-2,f=t=>b?t*t:t,k=f(x)*f(z);
    const g=left('Feature map',['Point','Raw','Used'],[['x',x,f(x)],['z',z,f(z)]],0,p)+
      field(491,120,'Kernel',b?'Quadratic':'Linear',V)+field(491,245,'Product',k,A)+tick(395,181,190,p);
    return instrument('Compare with reference −2',g,b?'x² × z²':'x × z',
      [['Input x',x],['Reference z',z],['Map',b?'Squared':'Unchanged'],['Mapped pair',list([f(x),f(z)])],['Kernel value',k]]);
  },
  [value('For x = −3 and z = 2, what is (xz)²?',36,'The product is negative six. Squaring gives thirty-six.'),kernelQ(1)],
  (i,r)=>{
    const n=i+3,h=i%3+2;
    return work('Use x = '+(-n)+' and z = '+h+'. Compute the signed linear product'+(r?' and the kernel obtained by squaring that product.':'.'),
      value('Linear kernel xz?',-n*h,'Keep the sign of the product.'),...(r?[value('Quadratic kernel?',(n*h)**2,'Squaring either sign of the product gives the same result.')]:[]),kernelQ(i));
  });

 const modelInputs=[-3,-2,-1,0,1,2,3];
 const audits=[[1,1,0,0,0,1,1],[0,0,0,1,1,1,1],[1,1,0,0,0,1,0]];
 lesson(44,'A contest on the same sky','Compare two frozen decision rules and a constant on the same unseen observations, then inspect every error.',
  'Check the first rule against observations.|Repeat on a different sky region.|Compare with a curved feature boundary.|Where does the simpler rule win?',
  make('Should both models see the same audit examples?', 'Yes, for a paired comparison.','No, assign easier cases to the larger model.','Only when the predictions agree.','A paired check avoids confounding model performance with which cases it saw.'),
  make('Does winning on one batch prove universal superiority?', 'No, other sites may follow a different pattern.','Yes, if the test is short.','Yes, every transformation helps.','Scope the result to the sampled conditions and uncertainty.'),
  [ctrl('Audit','Outer','Rising','Mixed'),ctrl('Rule','Linear','Squared')],seq,
  survey+'Inputs in order are −3, −2, −1, 0, 1, 2, 3. The linear rule predicts positive for x ≥ 0. The second rule predicts positive for x² ≥ 4. The training majority baseline is negative. Both rules and the comparator are frozen. Error rings compare each rule with the same untouched labels.',
  'Find a batch where the linear rule wins and one favoring the squared rule. Compare each to the constant and identify where the winning rule still fails.',
  (a,b,p)=>{
    const truth=audits[a],all=[modelInputs.map(x=>Number(x>=0)),modelInputs.map(x=>Number(x*x>=4)),modelInputs.map(()=>0)];
    const es=all.map(pred=>error(pred,truth));
    return instrument(['Outer','Rising','Mixed'][a]+'   ·   '+(b?'squared':'linear'),comparison(truth,all[b],p),'Errors   ·   linear '+es[0]+'   squared '+es[1]+'   base '+es[2],
      [['Audit',['Outer','Rising','Mixed'][a]],['Input x',list(modelInputs)],['Truth',marks(truth)],['Rule',b?'Squared':'Linear'],['Predictions',marks(all[b])],['Linear errors',es[0]],['Squared errors',es[1]],['Baseline errors',es[2]]]);
  },
  [examples('On inputs −2, 0 and 2, truth is positive, negative, positive. The linear rule predicts positive for x ≥ 0. How many errors?',2,'It misses the negative-coordinate positive and flags zero incorrectly.'),modelQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2,x=r?h+1:h-1;
    return work('On the same audit, both rules fail on '+n+' examples. The linear rule alone fails on '+h+' examples. The squared rule alone fails on '+x+(x===1?' example.':' examples.')+' Both are correct elsewhere.',
      examples('All linear errors?',n+h,'Include both shared and linear-only errors.'),examples('All squared-rule errors?',n+x,'Include both shared and squared-only errors.'),
      Q(i,'Which rule makes fewer errors?',r?'Linear':'Squared',r?'Squared':'Linear','Tied','Shared errors count equally for both. Only the disagreements can change their ranking.'),modelQ(i));
  });

 const clusterQ=i=>Q(i,'How should a newly formed group be interpreted?', 'A pattern under the chosen representation and distance','A proven physical species','A guaranteed causal connection','Clustering proposes structure without a target label. Interpretation still needs independent evidence.');
 const projectQ=i=>Q(i,'What does coincidence after projection imply?', 'The retained coordinates agree, but discarded ones may differ.','The original observations must be identical.','Every possible projection will agree.','Dropping a coordinate can hide a real distinction. A reduced picture is incomplete.');
 const stabilityQ=i=>Q(i,'Why compare shared membership instead of group names?', 'Group names may be swapped without changing any grouping.','Different names always mean different assignments.','A shared label proves a physical cause.','Ask whether each pair stays together or apart. This is insensitive to arbitrary group numbering.');
 const scaleQ=i=>Q(i,'What should happen before interpreting these groups?', 'Justify the feature scales and test sensitivity to alternatives.','Pick the scale that looks most dramatic.','Treat the most colorful split as ground truth.','Distances depend on units. A cluster that changes under a defensible rescaling needs extra scrutiny.');
 const samples=[0,1,4,6,7,8];
 const assign=cs=>samples.map(x=>Number(Math.abs(x-cs[1])<Math.abs(x-cs[0])));
 const update=cs=>{
   const ids=assign(cs);
   return cs.map((_,k)=>mean(samples.filter((x,j)=>ids[j]===k)));
 };
 lesson(51,'Centers in motion','Perform one iteration of one-dimensional k-means by assigning each point, averaging its group and reassigning.',
  'Two centers compete for each observation.|Move their starting positions apart.|Replace each center by its group mean.|Which points change their nearest center?',
  make('Does this method use known class labels?', 'No, it groups observations by distance.','Yes, each point needs a station class.','Only for points at the center.','This is unsupervised clustering.'),
  make('Where does the next center come from?', 'The mean of the assigned points','The name of the largest site','A future evaluation label','The arithmetic mean minimizes within-group squared distances for a fixed assignment.'),
  [ctrl('Initial centers','0 and 4','0 and 8','4 and 8'),ctrl('Iteration','Assign','Update and reassign')],seq,
  survey+'The measurements are 0, 1, 4, 6, 7 and 8. Assign each to its nearest center and break ties to the left. The update averages the points assigned to each center once, then assigns points again. One update need not reach a final solution. Triangles mark the centers.',
  'Move the starting centers. Perform one update and trace the point at six for the last starting pair. Check its nearest center before and after.',
  (a,b,p)=>{
    const start=[[0,4],[0,8],[4,8]][a],cs=b?update(start):start,ids=assign(cs),at=x=>64+64*x;
    const g=seg([64,197],[576,197],B,3)+samples.map((x,j)=>disk([at(x),197],15,ids[j]?V:T,K,2)+
      label(at(x),244,x,W,22)+label(at(x),283,ids[j]?'R':'L',ids[j]?V:T,20)).join('')+
      cs.map((c,j)=>{
        const x=at(start[j]+(c-start[j])*p);
        return path('M'+(x-16)+' 132h32l-16 32Z',j?V:T,2,j?V:T)+label(x,110,round(c),W,23);
      }).join('');
    return instrument('Start '+list(start)+'   ·   '+(b?'updated':'initial'),g,'Left '+(6-sum(ids))+'   ·   right '+sum(ids),
      [['Initial centers',list(start)],['Stage',b?'After one update':'Initial assignment'],['Centers',list(cs.map(round))],['Groups in order',ids.map(j=>j?'R':'L').join(' ')],['Right group size',sum(ids)]]);
  },
  [count('A group contains coordinates 2, 5 and 8. What is the updated center?',5,'units','The sum is fifteen and there are three assigned points.'),clusterQ(1)],
  (i,r)=>{
    const n=i+6,h=i%3+2;
    return work('A group contains scalar positions '+(n-h)+', '+n+' and '+(n+h)+'.'+(r?' A fourth point at '+(n+4)+' joins before the update.':'')+' Use the arithmetic mean for one center update.',
      count('Updated center?',n+Number(r),'units','Sum all positions currently assigned and divide by the group size.'),clusterQ(i));
  });

 lesson(52,'A shadow of the sky','Project two features onto one coordinate and test which separation disappears in the reduced display.',
  'Observe two points in a plane.|Change only the vertical separation.|Keep just the vertical coordinate.|Can distinct observations cast one shadow?',
  make('Can one coordinate preserve every difference?', 'No, changes along a discarded axis can disappear.','Yes, any single axis is sufficient.','Only when the data are labeled.','Projection may hide some or all separation.'),
  make('What does this projection retain?', 'One chosen coordinate of each point','The complete pair of original coordinates','Only the point names','This exercise uses axis projection. Other methods can combine features.'),
  [ctrl('Second point','6, 2','6, 6','2, 6'),ctrl('Keep only','Horizontal x','Vertical y')],seq,
  survey+'First point P = (2, 2). Q can move. Project both points onto one axis and measure their absolute separation there. Dashed lines connect original points to their shadows. This is an axis projection, without fitting a principal component.',
  'Move Q from an equal height to an equal horizontal position. Compare what remains on each axis. Find a pair that appears identical after projection.',
  (a,b,p)=>{
    const pts=[[2,2],[[6,2],[6,6],[2,6]][a]],keep=pts.map(v=>v[b]),gap=Math.abs(keep[1]-keep[0]);
    const g=seg([60,267],[362,267],B,3)+seg([60,72],[60,267],B,3)+
      pts.map(([x,y],j)=>{
        const v=[60+43*x,267-28*y],target=b?[60,v[1]]:[v[0],267],c=j?A:T;
        return seg(v,target,c,2,'5 6')+disk(v,10,c,K)+label(v[0]+19,v[1]-7,j?'Q':'P',W,21)+
          disk(v.map((q,i)=>q+p*(target[i]-q)),j?8:13,'none',c,3);
      }).join('')+label(359,292,'x',W,19)+label(37,82,'y',W,19)+status('Retained',list(keep),'Separation',gap,p);
    return instrument('Project onto '+(b?'y':'x'),g,gap?'Separate shadows':'Coincident shadows',
      [['Original P',list(pts[0])],['Original Q',list(pts[1])],['Retain',b?'y':'x'],['Reduced pair',list(keep)],['Separation',gap]]);
  },
  [count('P = (2, 3) and Q = (7, 3). Keep only y. Separation?',0,'units','Both points have height three.'),projectQ(1)],
  (i,r)=>{
    const n=i+6,h=i%3+2;
    return work('Two feature vectors are ('+h+', 2) and ('+(n+h)+', '+(2*n+2)+'). Keep only the '+(r?'vertical':'horizontal')+' coordinate.',
      count('Separation after projection?',r?2*n:n,'units','Take the absolute difference of the retained components.'),projectQ(i));
  });

 const partitions=[[0,0,1,1],[1,1,0,0],[0,1,1,1],[0,1,0,1]];
 const coChanges=(v,w)=>v.flatMap((x,j)=>v.slice(j+1).map((y,k)=>Number((x===y)!==(w[j]===w[j+1+k]))));
 function groups(ids,y,name,p){
   let g=label(87,y+8,name,B,21);
   ids.forEach((v,j)=>{
     const x=210+102*j;
     g+=rect(x-39,y-29,78,58,12,v?'#4b366d':'#144747',v?V:T)+label(x,y+8,'ABCD'[j]+' · '+(v+1),W,21);
   });
   return g+tick(174,y+41,384,p);
 }
 lesson(53,'Do the pairs agree?','Compare two clusterings across all pairs, ignoring arbitrary group names.',
  'A new run renames both groups.|One observation now changes its neighbors.|Compare with another reference partition.|How many pair relationships actually changed?',
  make('Does switching every group name alter a partition?', 'No, every pair keeps its relationship.','Yes, all points must move.','Only when there are two groups.','The names of unsupervised clusters have no intrinsic ordering.'),
  make('Which pairs matter in this score?', 'All unordered pairs of distinct observations','Only observations with the same printed label','Each point paired with itself','Check which pairs changed from together to apart or vice versa.'),
  [ctrl('New run','Renamed pairs','One plus three','Alternating'),ctrl('Reference','Adjacent','Alternating')],seq,
  survey+'Compare four observations in two groupings. Letters name points. Numbers name groups within each run. Check all six unordered pairs. Each change from together to apart or the reverse counts once. This is a direct disagreement count, without chance adjustment.',
  'Compare a pure renaming with a single moved point. Try a different reference and check whether the disagreement count depends on the names themselves.',
  (a,b,p)=>{
    const base=partitions[b?3:0],test=partitions[a+1],diff=coChanges(base,test),pairs=['AB','AC','AD','BC','BD','CD'];
    return instrument('Four points   ·   six pairs',groups(base,115,'First',p)+groups(test,232,'Next',p),sum(diff)+' of 6 relationships change',
      [['Reference A–D',list(base.map(x=>x+1))],['New run A–D',list(test.map(x=>x+1))],['Changed pairs',pairs.filter((_,j)=>diff[j]).join(', ')||'None'],['Disagreements',sum(diff)]]);
  },
  [count('One of four points moves from the first of two groups to the second. How many pair relationships change?',3,'pairs','Each pair touching that point flips its relationship.'),stabilityQ(1)],
  (i,r)=>{
    const n=i+7;
    return work('There are '+n+' observations in two groups, with at least three in each. '+(r?'Two points move together from the first group into the second.':'One point moves from the first group into the second.')+' All others stay. Compare unordered pairs.',
      count('Pairs changing together or apart status?',r?2*(n-2):n-1,'pairs','Exactly one member must move for the pair to flip. A pair moving together stays together.'),stabilityQ(i));
  });

 const corners=(w,h)=>[[0,0],[0,h],[w,0],[w,h]];
 const fitTwo=pts=>{
   const splits=range(7,k=>[0,...range(3,j=>((k+1)>>j)&1)]);
   const score=labels=>sum([0,1].map(g=>{
     const cluster=pts.filter((_,j)=>labels[j]===g),center=[0,1].map(j=>mean(cluster.map(x=>x[j])));
     return sum(cluster.map(v=>(v[0]-center[0])**2+(v[1]-center[1])**2));
   }));
   return splits.map(ids=>({ids,cost:score(ids)})).sort((a,b)=>a.cost-b.cost)[0];
 };
 lesson(54,'When scale rearranges groups','Rescale one feature and compare the minimum within-group squared error partition with its unscaled counterpart.',
  'Four observations form a rectangle.|Stretch the vertical feature scale.|Try a narrower horizontal range.|Which points still belong together?',
  make('Can changing measurement units alter Euclidean clusters?', 'Yes, unadjusted distances depend on the scales.','No, the point names never change.','Only if there are known labels.','A change of units changes a coordinate’s influence unless the metric compensates.'),
  make('What objective is minimized here?', 'Sum of squared distances to each group’s mean','Number of correctly predicted labels','Sum of all coordinates','The k-means objective measures within-cluster dispersion.'),
  [ctrl('Vertical scale','Half','Original','Double'),ctrl('Width','5','3')],[[0,0],[1,0],[1,1],[2,1]],
  survey+'Four points form a rectangle. Vertical span starts at four. Scale that span and test all seven distinct nonempty partitions into two groups, counting renamed groups once. Choose the least total squared distance to group means. Pairs AB and CD form columns. Pairs AC and BD form rows.',
  'Compare the original groups with the doubled vertical scale. Try width three at half scale. Check whether the best pairs change despite identical point identities.',
  (a,b,p)=>{
    const w=b?3:5,h=[2,4,8][a],pts=corners(w,h),fit=fitTwo(pts),base=fitTwo(corners(w,4)),diff=sum(coChanges(fit.ids,base.ids));
    const xy=([x,y])=>[97+x*22,263-y*22],column=fit.ids[0]===fit.ids[1];
    const g=[0,1].map(j=>{
      const pair=pts.filter((_,i)=>fit.ids[i]===j).map(xy),c=j?V:T;
      return seg(pair[0],pair[1],c,4)+pin(pair[0].map((x,k)=>x+(pair[1][k]-x)*p),c);
    }).join('')+pts.map((t,j)=>{
      const [x,y]=xy(t);
      return disk([x,y],11,fit.ids[j]?V:T,K)+label(x+(j<2?-27:27),y+7,'ABCD'[j],W,21);
    }).join('')+status('Best pairs',column?'AB · CD':'AC · BD','Squared cost',fit.cost,p);
    return instrument('Width '+w+'   ·   height '+h,g,diff+' pair changes from original',
      [['Scaled width',w],['Scaled height',h],['Best pairs',column?'AB and CD':'AC and BD'],['Squared cost',fit.cost],['Changes from original',diff]]);
  },
  [points('A rectangle has width five and height two. A column pair has two points one unit from their mean. Total squared cost for both columns?',4,'Four points each contribute one.'),scaleQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2,w=n*(r?1:2)+1;
    return work('A rectangle has width '+w+' and height '+n+'. Multiply height by '+h+'. Compare two partitions. Column cost equals scaled height squared. Row cost equals width squared.',
      points('Column cost after rescaling?',(n*h)**2,'Square the full scaled span.'),points('Row cost?',w*w,'The horizontal span has not changed.'),
      Q(i,'Which of these two groupings has smaller cost?',n*h<w?'Columns':'Rows',n*h<w?'Rows':'Columns','Tied','Compare the two candidate objective values after scaling.'),scaleQ(i));
  });

 const calibrationQ=i=>Q(i,'What evidence supports calibration at a particular forecast level?', 'Across many comparable cases, observed frequency is close to that level.','Every positive label gets a score of exactly one.','The largest training accuracy is selected.','Calibration concerns frequencies among predictions of similar confidence. Small samples are noisy, and one matching bin is incomplete evidence.');
 const subgroupQ=i=>Q(i,'Why retain each group’s numerator and denominator?', 'A pooled rate can hide a large local error or sparse evidence.','Only the largest station matters.','Matching percentages prove equal performance everywhere.','Inspect group sizes and uncertainty. The aggregate need not describe any particular station well.');
 const shiftQ=i=>Q(i,'Why might an old aggregate be a poor forecast at a new site?', 'The mix of conditions or their error rates can change.','Once trained, accuracy is fixed everywhere.','A new site automatically lowers all errors.','This example changes the mixture alone. In practice, conditional performance can also change.');
 const abstainQ=i=>Q(i,'What belongs in a report when the model can abstain?', 'Coverage, errors among answered cases and a review plan for abstentions','Only accuracy on answered examples','Count every abstention as a correct answer','A system can inflate apparent accuracy by deferring difficult cases. Report unresolved work and measure the review process separately.');
 const chance=(xs,p)=>{
   const px=x=>66+212*x/100,py=y=>274-191*y/100;
   return repeat(3,j=>seg([px(j*50),83],[px(j*50),274],D,2)+seg([66,py(j*50)],[278,py(j*50)],D,2)+
      label(36,py(j*50)+7,j*50,B,19)+label(px(j*50),296,j*50,B,19))+
      seg([66,274],[278,83],T,3,'6 6')+
      seg([px(xs[0]),py(xs[0])],[px(xs[0]),py(xs[1])],A,3)+
      pin([px(xs[0]),py(xs[0]*(1-p)+xs[1]*p)],A);
 };
 lesson(61,'Eight chances in ten','Read a calibration point, compare forecast probability with observed frequency and limit the claim to the sampled group.',
  'Group frames with identical probability forecasts.|Pick a different forecast level.|Compare a second batch of outcomes.|What does agreement actually establish?',
  make('Should a probability of eighty percent guarantee an individual success?', 'No, it describes a frequency expectation across similar cases.','Yes, high scores are certainties.','Only for the last frame.','A probabilistic forecast allows individual failures.'),
  make('Does a matching bin prove the whole model is calibrated?', 'No, inspect other levels and uncertainty.','Yes, a single point is sufficient.','Yes, if every label is known.','One finite group gives limited evidence.'),
  [ctrl('Forecast','20%','50%','80%'),ctrl('Batch','Ridge','Shore')],seq,
  survey+'Each illustrated bin has ten frames with one forecast probability. Read forecast percent horizontally and observed positive percent vertically. The dotted diagonal marks equality. A point below it means the forecast exceeded the observed share. A ten-frame bin is only an illustration. The gap uses percentage points (pp).',
  'Select a point on the diagonal. Switch batches without changing the forecast. Compare the signed gap and explain why ten outcomes cannot establish perfect calibration.',
  (a,b,p)=>{
    const x=[20,50,80][a],k=[[2,6,8],[3,5,5]][b][a],y=10*k;
    return instrument((b?'Shore':'Ridge')+'   ·   calibration',chance([x,y],p)+status('Forecast',x+'%','Observed',y+'%',p),'Forecast minus observed   ·   '+(x-y)+' pp',
      [['Batch',b?'Shore':'Ridge'],['Forecast',x+'%'],['Positives in 10',k],['Observed',y+'%'],['Gap in percentage points',x-y]]);
  },
  [count('Forecast 80%. Six of ten outcomes are positive. Forecast minus observed, in percentage points?',20,'percentage points','The observed share is sixty percent. Subtract sixty from eighty.'),calibrationQ(1)],
  (i,r)=>{
    const n=i+6,h=2+i%3,k=r?8:5;
    return work('Exactly '+(10*n)+' observations each receive a '+(10*k)+'% forecast. There are '+(k*n-h)+' actual positives. Score the bin as a group.',
      examples('Expected positives under the forecasts?',n*k,'Multiply the case count by the probability as a fraction.'),examples('How far above the observed count is that expectation?',h,'Subtract the observed positives from the expectation.'),calibrationQ(i));
  });

 const bars=(entries,p,max=100)=>entries.map(([name,x],j)=>{
   const y=105+j*79;
   return label(96,y+7,name,B,21)+rect(188,y-15,327,30,9,K,D)+rect(188,y-15,327*x*p/max,30,9,j===0?T:j===1?A:V)+label(569,y+8,x+'%',W,23);
 }).join('');
 lesson(62,'Errors by station','Use all actual positives as the denominator for a miss rate and compare pooled and site-specific results.',
  'Count the positive frames at each station.|One station contributes many more observations.|Now change the smaller station’s errors.|Which rate does the aggregate hide?',
  make('Which examples can be missed positives?', 'Only frames that are actually positive','Every predicted positive','Only correctly rejected negatives','The miss rate is false negatives divided by all actual positives.'),
  make('Is an unweighted mean always the pooled miss rate?', 'No, the denominators can differ.','Yes, every site has the same count.','Only when there are three groups.','Pooling uses counts and weights each site by its number of actual positives.'),
  [ctrl('North positives','10','30','90'),ctrl('South misses','2 of 10','6 of 10')],seq,
  survey+'North misses one tenth of its actual positives. South has ten actual positives. Each site’s miss rate is the number missed divided by all actual positives at that site. For the pool, divide total misses by total actual positives. Small groups need uncertainty checks before a broad conclusion.',
  'Keep South fixed and change the size of North. Find the case where a low pooled miss rate hides the largest South error.',
  (a,b,p)=>{
    const n=[10,30,90][a],s=b?6:2,k=n/10,pooled=100*(k+s)/(n+10);
    return instrument('Missed among actual positives',bars([['North',10],['South',10*s],['Pooled',pooled]],p),'North '+k+'/'+n+'   ·   South '+s+'/10',
      [['North misses',k],['North actual positives',n],['South misses',s],['South actual positives',10],['South miss rate',10*s+'%'],['Pooled miss rate',pooled+'%']]);
  },
  [rate('North misses 9 of 90 actual positives and South misses 6 of 10. Pooled miss rate?',15,'Fifteen are missed among a hundred actual positives.'),subgroupQ(1)],
  (i,r)=>{
    const n=i+3,k=r?6:3;
    return work('North misses '+n+' of '+(n*10)+' actual positives. South misses '+(n*k)+' of '+(n*10)+' actual positives.',
      examples('Total missed positives?',n+n*k,'Add missed counts from both sites.'),rate('Pooled miss rate?',5*(1+k),'Divide all misses by all actual positives, then multiply by a hundred.'),subgroupQ(i));
  });

 lesson(63,'The observing mix changes','Reweight fixed error rates under a new mix of clear and hazy frames, then expose the assumption behind the estimate.',
  'Separate clear frames from hazy ones.|Change how often haze occurs.|Try a different error rate under haze.|What would invalidate this forecast?',
  make('Can the total error change with fixed within-group rates?', 'Yes, different proportions change their weights.','No, every average must stay fixed.','Only when every error is identical.','A weighted average depends on both group rates and proportions.'),
  make('What if the new detector also changes conditional error rates?', 'The old weighted estimate may fail.','Reweighting the old rates is guaranteed to work.','Only the total frame count matters.','Reweighting alone assumes that the rates used for each group transfer.'),
  [ctrl('Hazy frames','20 of 100','50 of 100','80 of 100'),ctrl('Hazy error','30%','50%')],seq,
  survey+'Estimate errors per hundred frames. Clear frames have a fixed ten percent error rate. Set the rate on hazy frames and the number of hazy observations. Compare the new mixture with a reference survey containing twenty hazy frames at those same rates. These are expectations, not new-site measurements.',
  'Hold within-group rates constant while increasing haze. Repeat with a higher hazy error rate. Identify which change violates a pure mixture-shift assumption.',
  (a,b,p)=>{
    const h=[20,50,80][a],bad=b?50:30,estimate=n=>(100-n)/10+n*bad/100;
    const g=repeat(100,j=>rect(29+29*(j%10),67+23*Math.floor(j/10),23,17,3,j<h?'#c08a49':'#288a92',j<h?A:T,1))+
      status('Reference',estimate(20)+'%','Expected',estimate(h)+'%',p);
    return instrument(h+' hazy   ·   '+(100-h)+' clear',g,'Hazy error '+bad+'%   ·   clear 10%',
      [['Hazy frames',h],['Clear frames',100-h],['Hazy error',bad+'%'],['Reference errors',estimate(20)],['New expected errors',estimate(h)]]);
  },
  [examples('Of a hundred frames, eighty are clear with 10% error. Twenty are hazy with 50% error. Expected errors?',18,'Eight clear errors plus ten hazy errors.'),shiftQ(1)],
  (i,r)=>{
    const n=i+4,h=i%3+2;
    return work('A new survey has '+(10*n)+' clear frames and '+(10*h)+' hazy frames. Assume conditional error rates remain 10% on clear frames and '+(r?50:30)+'% on hazy frames.',
      examples('Expected errors?',n+h*(r?5:3),'Weight each rate by its own group size and add.'),examples('Expected correct predictions?',9*n+h*(r?5:7),'Subtract expected errors from the total survey size.'),shiftQ(i));
  });

 const confidence=[55,60,65,70,75,80,85,90,95,99];
 const mistakes=[[0,1,1,0,0,0,1,0,0,0],[1,1,0,1,1,0,0,1,0,0]];
 lesson(64,'When the survey should wait','Apply predeclared confidence gates and report coverage, accepted mistakes and deferred work on two audited sites.',
  'Sort the predictions by reported confidence.|Defer uncertain cases for human review.|Now audit an unfamiliar station.|When should the survey wait for evidence?',
  make('Does a high score guarantee reliability at a new station?', 'No, confirm with independent local outcomes.','Yes, a score is a promise.','Only if every frame is accepted.','The score may be unreliable outside the original conditions.'),
  make('Can abstaining improve reported accuracy by hiding work?', 'Yes, if the report omits coverage and deferred cases.','No, an abstention is automatically correct.','Only if every case is answered.','Inspect coverage and errors among answered cases together.'),
  [ctrl('Accept from','55%','75%','90%'),ctrl('Audit site','Familiar','New')],seq,
  survey+'Each circle is a model answer kept by a preset confidence cutoff. Squares are deferred to a reviewer. A cross shows an incorrect model answer, including what it would have answered when deferred. Compare ten independently labeled cases per site. Coverage is the accepted fraction. Error among answers is rounded to two decimals. Do not tune on this audit.',
  'Compare preset gates at both sites. Identify a high-confidence error at the unfamiliar station. Count how many reviews the stricter gate requires before recommending another independent check.',
  (a,b,p)=>{
    const cut=[55,75,90][a],xs=mistakes[b],keep=confidence.map(x=>x>=cut),n=keep.filter(Boolean).length,e=sum(xs.filter((_,j)=>keep[j])),pct=Math.round(10000*e/n)/100;
    const g=repeat(10,j=>{
      const x=80+(j%5)*120,y=107+112*Math.floor(j/5);
      return (keep[j]?disk([x,y],26,'#174e5b',T,3):rect(x-24,y-24,48,48,5,K,B,2))+
       (xs[j]?seg([x-11,y-11],[x+11,y+11],P,5)+seg([x-11,y+11],[x+11,y-11],P,5):pin([x,y],W))+
       label(x,y+55,confidence[j]+'%',B,21);
    })+tick(45,294,550,p);
    return instrument((b?'New site':'Familiar')+'   ·   accept ≥ '+cut+'%',g,'Coverage '+(10*n)+'%   ·   errors '+e+'/'+n,
      [['Site',b?'New':'Familiar'],['Gate',cut+'%'],['Confidence %',list(confidence)],['Wrong at %',list(confidence.filter((_,j)=>xs[j]))],['Accepted',n],['Deferred',10-n],['Coverage',10*n+'%'],['Accepted errors',e],['Error among answers',pct+'%']]);
  },
  [rate('A preset gate answers six of ten frames and two answers are wrong. What is coverage?',60,'Coverage counts all six answers, including incorrect ones.'),abstainQ(1)],
  (i,r)=>{
    const n=i+5,h=2+i%3,e=r?2*n:n;
    return work('A preset gate at a new station answers '+(10*n)+' cases and defers '+h+' others. Independent labels reveal '+e+' errors among answers. The policy sends the whole next batch to review if the observed error among answers exceeds 15%.',
      examples('Cases in this audit?',10*n+h,'Include deferred observations when counting the audit.'),rate('Error among answers?',r?20:10,'Divide wrong answers by answered cases only.'),
      Q(i,'Under the stated rule, what happens next?',r?'Review the whole next batch.':'Keep the preset gate and review deferred cases.',r?'Keep the preset gate and review deferred cases.':'Review the whole next batch.','Count deferrals as correct and skip review.','Apply the predetermined rule to the conditional error. Passing this gate is limited evidence, not a guarantee.'),abstainQ(i));
  });
})(typeof window==='undefined'?globalThis:window);
