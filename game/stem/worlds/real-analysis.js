/* Real Analysis · Observatory of limits. Plots illustrate finite cases.
   Exact inequalities, explicit witnesses and hypotheses justify conclusions. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const lines={
  11:'Two surveyors make different promises.|One hears the target before choosing.|The other must choose in advance.|Can they meet the same demands?',
  12:'A buoy drifts around its station.|The harbor sets a distance limit.|Move the buoy onto the boundary.|Does the exact wording matter?',
  13:'Two instruments each introduce an error.|Their errors can pull opposite ways.|They might also reinforce each other.|What can we promise without guessing?',
  14:'The monitor seems to settle down.|A late spike breaks the calm.|Move the checkpoint past that spike.|What would defeat every checkpoint?',
  21:'A lift approaches the observation deck.|Each stop gets a little higher.|Try lowering the proposed ceiling.|Must the lift reach its ceiling?',
  22:'Two marks enclose a missing reading.|Each measurement narrows the gap.|Our panel allows only rational settings.|Can it hold the exact answer?',
  23:'A search crew marks smaller regions.|Each lies inside the previous one.|Now remove the shared boundary point.|What location survives every search?',
  24:'The harbor offers a landing reward.|Later arrivals earn higher scores.|Check whether the gate includes closing time.|Which reward can a pilot actually claim?',
  31:'A fading signal approaches its baseline.|Choose a band around the target.|Slide the checkpoint along the record.|Will every later reading stay inside?',
  32:'Two clocks report a settling signal.|We may sample either clock much later.|Compare readings without assuming a final value.|How close must their answers become?',
  33:'The scanner alternates between two channels.|Read only the even samples first.|Now follow just the odd samples.|Can those records share a limit?',
  34:'The signal alternates as it fades.|Two terms control its remaining error.|Choose a checkpoint for both signs.|How can we certify every later reading?',
  41:'A track has one unusual point.|Nearby readings approach from both sides.|Compare their destination with the marked value.|Is the track continuous there?',
  42:'A patrol moves within a marked zone.|Every reading stays inside the zone.|A boundary can still be missing.|Where could a subsequence settle?',
  43:'Two probes approach one another.|Their readings pass through a curved scale.|Move both probes farther from zero.|Does one spacing rule work everywhere?',
  44:'The crew wants a guaranteed peak.|A sequence of readings approaches the ceiling.|Follow the sample locations as they move.|Which step needs a compact domain?',
  51:'A cable spans two survey posts.|Trace the straight slope between them.|Look for a matching tangent inside.|What if the path has a corner?',
  52:'A detector switches between two levels.|Bracket its readings with rectangular strips.|Refine the strips near the change.|Can every uncertainty gap be closed?',
  53:'The recorder supplies an approximate curve.|A band bounds every individual error.|The whole observation lasts several hours.|How much total error can accumulate?',
  54:'The crew must sample a changing flow.|A slope limit bounds its drift.|Try sampling each interval at its center.|How many readings guarantee the requested accuracy?',
  61:'Each pulse is smaller than before.|The receiver adds every arriving pulse.|Compare two different rates of decay.|Must the total eventually settle?',
  62:'A row of sensors watches repeated powers.|Hold one sensor still between frames.|Now inspect the very last sensor.|Does the limiting shape stay continuous?',
  63:'Each sensor can settle in time.|The slowest one may keep moving.|Try cutting off the final section.|Can one deadline cover every sensor?',
  64:'A narrow pulse travels toward zero.|It gets taller as it narrows.|Each fixed sensor eventually sees nothing.|What happens to the total signal?'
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
 const fmt=x=>Number(x.toFixed(4));
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const aqua='#99f7da',amber='#ffca79',white='#f1fcff',rose='#ff9fb7',edge='#5f92b2',navy='#021427',glass='@pane';
 const p=v=>v.map(fmt).join(',');
 const line=(a,b,c=aqua,d=5,dash='none')=>`<path d="M${p(a)} L${p(b)}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const region=(points,c=aqua,fill=glass,d=4)=>`<path d="M${points.map(p).join(' L')} Z" fill="${fill}" stroke="${c}" stroke-width="${d}"/>`;
 const panel=(x,y,w,h,c=edge,fill=navy,r=13)=>`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${fill}" stroke="${c}" stroke-width="3" rx="${r}"/>`;
 const circle=([x,y],r,c=aqua,fill=navy,d=3)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" stroke="${c}" stroke-width="${d}" fill="${fill}"/>`;
 const label=(x,y,t,c=white,d=31)=>`<text x="${fmt(x)}" y="${fmt(y)}" font-size="${d}" fill="${c}" stroke="${navy}" stroke-width="6" paint-order="stroke" text-anchor="middle">${clean(t)}</text>`;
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
 const pulse=(a,u,c=amber)=>fade(circle(a,15+28*u,c,'none',4),1-u);
 const axis=(y=229)=>arrow([70,y],[736,y],white,3)+seq(21).map(j=>line([90+31*j,y-10],[90+31*j,y+10],edge,2)).join('');
 const dot=(pos,closed,c=aqua)=>closed?point(pos,c):circle(pos,11,c,navy,4);
 const bar=(l,r,y,c=aqua,left=true,right=true)=>line([l,y],[r,y],c,8)+dot([l,y],left,c)+dot([r,y],right,c);
 const graph=(pts,c=aqua,d=5,dash='none')=>`<polyline points="${pts.map(p).join(' ')}" stroke="${c}" stroke-width="${d}" stroke-dasharray="${dash}" fill="none"/>`;
 const path=(n,fn,c,d,dash)=>graph(seq(n+1).map(i=>fn(i/n)),c,d,dash);
 const axes=(x=123,y=353)=>arrow([x,y],[714,y],white,3)+arrow([x,y],[x,64],white,3);
 const band=(x,y,w,h)=>fade(panel(x,y,w,h,aqua,glass,1),.57)+
   line([x,y],[x+w,y],aqua,4,'8 7')+line([x,y+h],[x+w,y+h],aqua,4,'8 7');
 const check=(i,ask,key,why,clue)=>Q(i,ask,key?'Yes':'No',key?'No':'Yes','More finite samples would settle it.',why,clue);
 const yesNo=(v)=>v?'Yes':'No';
 const closed=['Included','Excluded'];
 function stage(id,body){
   const defs=`<radialGradient id="!sky" cx=".49" cy=".34" r=".79"><stop stop-color="#173b59"/><stop offset="1" stop-color="#0e122c"/></radialGradient>
    <linearGradient id="!pane" x2=".29" y2="1"><stop stop-color="#6effe4" stop-opacity=".73"/><stop offset="1" stop-color="#2b879a" stop-opacity=".22"/></linearGradient>
    <linearGradient id="!brass" x2=".83" y2="1"><stop stop-color="#fff9ca"/><stop offset=".45" stop-color="#f3ab50"/><stop offset="1" stop-color="#8e431c"/></linearGradient>
    <pattern id="!stars" width="103" height="119" patternUnits="userSpaceOnUse"><circle cx="12" cy="4" r="1.6" fill="#b8d6fa" opacity=".35"/><circle cx="78" cy="52" r="1" fill="#95ccef" opacity=".46"/></pattern>`;
   const field=`<rect width="800" height="450" fill="@sky"/><rect width="800" height="450" fill="@stars"/>`+
     fade([322,336,369].map(r=>circle([400,230],r,edge,'none',1)).join(''),.22);
   return `<svg viewBox="0 0 800 450" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.replaceAll('!','ra'+id)}</defs>${(field+body).replace(/@(\w+)/g,'url(#ra'+id+'$1)')}</svg>`;
 }
 function city(n,spec){
   const id='U01-P10-C0'+Math.floor(n/10)+(n%10===4?'-CAP':'-T0'+n%10);
   const {paint,transfer,advanced,...mission}=spec;
   const round=i=>Number.isSafeInteger(i)&&i>0?(i-1)%999+1:0;
   bank[id]={...mission,id,city:id,subject:'Real Analysis',lines:lines[n].split('|'),
     transfer:i=>transfer(round(i)),advanced:i=>advanced(round(i)),
     draw({time=0,mode='intro',values={},data,motion=true}={}){
       const t=Math.min(16,Math.max(0,time)),k=Math.min(3,Math.floor(t/4)),intro=mode==='intro';
       const v=intro&&motion?Math.min(1,(t-k*4)/3.65):1,u=v*v*(3-2*v);
       return stage(n,paint({intro,k,u,m:(data||mission.experiment(values)).model}));
     }};
 }
 // 1. Quantifiers and error bounds.
 const orderRule=i=>Q(i,'What can a cutoff N in the limit definition depend on?','The requested tolerance','The later index chosen after N','One particularly close sample',
   'For every positive tolerance choose N. The claim then holds for every n at least N.','Read the quantifiers in order.');
 function promise(i,rev){
   const s=2+i,b=1+i%4;
   return story(rev?`Someone locks in N = ${s} before hearing any demand. They promise n > B for every real B whenever n ≥ N. Test the first permitted n.`:
    `After hearing the target B = ${s}, a clerk chooses a positive integer N so every integer n ≥ N satisfies n > B + ${b}.`,
    rev?N('Which B gives an equality failure at the first permitted n?',s,'threshold','Choose B equal to the locked cutoff and test n = N.','Strict greater-than excludes a tie.'):
      N('Find the least valid N.',s+b+1,'index','The first permitted integer is itself tested.','Advance past the boundary.'),
    Q(i,rev?'Why does that refute every proposed fixed cutoff?':'Why may the clerk adjust N after each request?',rev?'The test works for any cutoff handed to us.':'The target comes before the cutoff in this claim.',
      rev?'There is a largest real target.':'All demands share a largest value.','One early example decides all later demands.',
      'Every real target can be beaten by a large integer. No single integer exceeds every real target.','Identify who chooses first.'));
 }
 city(11,{
   title:'Who chooses first?',goal:'Distinguish a response chosen for each request from one response that must work for all requests.',
   prediction:Q(0,'Can one integer exceed every positive integer?','No','Yes','Only an even one',
      'Given an integer, adding one produces a larger one.','Challenge any proposed winner.'),
   reason:orderRule(1),
   controls:[range('bound','Target B',[2,4,6]),sel('strategy','Policy',['Lock N at 5','Choose N = B + 1'])],
   trials:[T('Challenge the fixed policy at six.',{bound:2,strategy:0}),T('Allow a response to that target.',{bound:2,strategy:1}),T('Change the target to two.',{bound:0,strategy:1})],
   experiment(v){
     const b=2+2*(v.bound||0),after=!!v.strategy,n=after?b+1:5;
     return lab({b,n,after},[['Target B',b],['Cutoff N',n],['Every n ≥ N beats this B',yesNo(n>b)],['Policy handles all positive integer targets',yesNo(after)]],
       'Compare a locked cutoff with a response chosen after the target.','For each positive integer B, choosing N = B + 1 works because n ≥ N implies n > B. Against any fixed N, choose B = N. That defeats the reversed promise.');
   },
   guide:[N('If B is seven, what is the first positive integer strictly above it?',8,'index','Eight is the next integer.','Equality is excluded.')],
   transfer:i=>promise(i,false),advanced:i=>promise(i,true),
   paint({intro,k,u,m}){
     const b=intro?2+k+u:m.b,n=intro?5:m.n,x=t=>120+76*t;
     return axis(240)+line([x(b),130],[x(b),240],amber,6)+mark([x(b),240])+line([x(n),240],[x(n),320],aqua,6)+point([x(n),240])+
       label(x(b),103,intro?'Target':'B = '+b,amber)+label(x(n),368,intro?'Cutoff':'N = '+n,aqua)+(!intro?label(400,426,m.after?'Choose after':'Locked first'):'');
   }
 });
 const endpointRule=i=>Q(i,'What does a strict absolute-value bound exclude?','Both boundary points','Only the center','Only the lower boundary',
   'Absolute value measures distance. Either endpoint lies exactly the permitted radius away.','Compare the endpoint distance with the strict sign.');
 function bounds(i,rev){
   const a=3+i,r=2+i%5,scale=rev?2+i%3:1,open=i%2===0;
   return story(`Solve |${scale}x − ${a*scale}| ${open?'<':'≤'} ${r*scale} over the real numbers.`,
     N('Lower boundary?',a-r,'units','Solve the negative boundary equation and divide by the positive gain.','The centered expression can be negative.'),
     N('Upper boundary?',a+r,'units','Solve the positive boundary equation.','Use both sides of the band.'),
     check(i,'Are both boundaries allowed?',!open,'Test a point whose distance equals the radius.','Read the inequality sign.'),
     ...(rev?[N('How many integers satisfy this bound?',2*r+(open?-1:1),'integers','Count the integers from lower through upper, then exclude endpoints if strict.','Count a closed interval first.')]:[]));
 }
 city(12,{
   title:'The harbor boundary',goal:'Convert an absolute bound into an interval and test endpoint inclusion.',
   prediction:Q(0,'Does a buoy exactly two meters away satisfy distance less than two?','No','Yes','Only on the left',
     'Strict comparison excludes equality.','Read less than carefully.'),
   reason:endpointRule(1),
   controls:[range('x','Buoy position',[2,3,4,5,6]),sel('sign','Admissible distance',['Less than two','At most two'])],
   trials:[T('Place the buoy at six under the strict rule.',{x:4,sign:0}),T('Include equality there.',{x:4,sign:1}),T('Test the other boundary.',{x:0,sign:1})],
   experiment(v){
     const x=2+(v.x||0),closed=!!v.sign,r=Math.abs(x-4);
     return lab({x,closed},[['Station','4 m'],['Distance',r+' m'],['Allowed interval',closed?'[2, 6]':'(2, 6)'],['Buoy allowed',yesNo(r<2||closed)]],
       'Move from one boundary to the other and compare signs.','|x − 4| is distance from four. A hollow endpoint is excluded and a filled endpoint is included. Round brackets exclude an endpoint. Square brackets include it.');
   },
   guide:[N('For |x − 4| < 2, where is the upper boundary?',6,'m','The upper edge is two beyond four.','Distinguish the edge from membership.'),endpointRule(1)],
   transfer:i=>bounds(i,false),advanced:i=>bounds(i,true),
   paint({intro,k,u,m}){const x=intro?4+.5*(k+u):m.x,c=!intro&&m.closed,u0=400+90*(x-4);
     return axis()+bar(220,580,229,aqua,c,c)+line([400,210],[400,258],white,5)+[2,4,6].map(v=>label(400+(v-4)*90,302,v)).join('')+
       line([u0,151],[u0,199],amber,4)+mark([u0,137])+label(400,399,intro?'Station four':c?'At most two':'Under two',amber);}
 });
 const triangleRule=i=>Q(i,'What justifies a bound without knowing the error signs?','The absolute sum cannot exceed the sum of absolute values.','Absolute values always cancel.','The errors must point in opposite directions.',
   'The triangle inequality controls the combined displacement even if both contributions reinforce.','Consider a worst case.');
 function errors(i,rev){
   const a=2+i,b=1+i%5,budget=a+b;
   return story(rev?`The sum of two real errors has magnitude ${budget}. The first error is bounded in magnitude by ${a}.`:
     `Two independent settings allow any real errors with |e| ≤ ${a} and |d| ≤ ${b}.`,
     rev?N('Smallest possible magnitude of the second error?',b,'units','The sum cannot exceed the sum of magnitudes. Equality is achievable with aligned errors.','Let the first account for as much as it can.'):
       N('Smallest guaranteed upper bound on |e + d|?',budget,'units','The two positive extrema attain the sum of the bounds.','Test same-sign errors at their limits.'),
     rev?N('Largest possible magnitude of the second error?',budget+a,'units','Write the second as total minus the first. An opposing first error reaches the bound.','The first may oppose the total.'):
       Q(i,'Can the two settings produce a zero total?', 'Yes, both allow zero.','No, both bounds are positive.','Only if the bounds are identical.',
         'An upper bound does not prescribe the actual magnitude.','Separate limits from observations.'),triangleRule(i));
 }
 city(13,{
   title:'Errors in tandem',goal:'Bound a combined error and explain why the bound can be sharp.',
   prediction:Q(0,'Two signed errors each have magnitude one. Can their sum be zero?','Yes','No','Only if they both vanish.',
     'Opposite signs can cancel.','Test a pair with unlike signs.'),
   reason:triangleRule(1),
   controls:[range('a','First error',['1','2','3']),sel('sign','Second error',['+2','−2'])],
   trials:[T('Set both errors to plus two.',{a:1,sign:0}),T('Reverse the second error.',{a:1,sign:1}),T('Increase the first to three.',{a:2,sign:1})],
   experiment(v){
     const a=1+(v.a||0),b=v.sign?-2:2;
     return lab({a,b},[['Net error',a+b],['Magnitude of sum',Math.abs(a+b)],['Sum of magnitudes',a+2]],
       'Compare a reinforcing pair with a cancelling pair.','The triangle inequality |a + b| ≤ |a| + |b| makes no sign assumption. Same-sign real numbers achieve equality. Opposite nonzero signs give a smaller net magnitude.');
   },
   guide:[N('With errors +3 and −2, what is the magnitude of their sum?',1,'unit','The signed result is one.','Add before taking the magnitude.')],
   transfer:i=>errors(i,false),advanced:i=>errors(i,true),
   paint({intro,k,u,m}){
     const a=intro?1+.5*(k+u):m.a,b=intro?(k<2?-2:2):m.b,x=v=>220+90*v;
     return axis(248)+arrow([x(0),140],[x(a),140])+arrow([x(a),191],[x(a+b),191],amber)+
       line([x(a+b),191],[x(a+b),310],amber,3,'6 6')+mark([x(a+b),310])+point([x(0),248])+label(400,412,'Signed error');
   }
 });
 const negate=i=>Q(i,'Which statement exactly negates convergence to this proposed L?',
   'Some ε > 0 has a violation |aₙ − L| ≥ ε at or after every cutoff.',
   'For each ε > 0 at least one early term misses the band.',
   'Some ε > 0 has all late terms strictly inside the band.',
   'Negate every quantifier and complement the strict comparison. Refuting this candidate does not by itself rule out a different limit.','Choose a single tolerance before all cutoffs.');
 function spikes(i,rev){
   const k=3+i%5,n=i+7,h=2+i%4;
   return story(`A sequence equals ${h} at positive multiples of ${k}${rev?' through index '+n+' only':''} and zero elsewhere. Test L = 0 with ε = ${h}. ${rev?'Find a valid permanent cutoff.':'A proposed cutoff is '+n+'.'}`,
     rev?N('Smallest positive permanent cutoff?',Math.floor(n/k)*k+1,'index','Advance one past the last exceptional multiple.','Check whether the stated final index is itself exceptional.'):
       N('First violating index at or after this cutoff?',Math.ceil(n/k)*k,'index','A spike equal to ε violates the strict bound. Choose the next multiple, including the cutoff if valid.','Find the first multiple no smaller than the cutoff.'),
     check(i,'Does this sequence converge to the proposed L?',rev,rev?'Only finitely many spikes occur.':'Every cutoff admits another spike with that same positive height.','Separate indefinitely recurring events from a finite prefix.'),negate(i));
 }
 city(14,{
   title:'The recurring fault',goal:'Negate the quantifiers of a proposed limit and construct arbitrarily late counterexamples.',
   prediction:Q(1,'Can a single early spike disprove convergence?','No','Always','Only when positive',
     'A finite prefix can be ignored beyond its last term.','Choose a later cutoff.'),
   reason:negate(1),
   controls:[range('cut','Cutoff N',[3,7,11]),sel('pattern','Spikes',['Every fourth term','Only at four and eight'])],
   trials:[T('Move past the eighth term.',{cut:2,pattern:0}),T('End the spikes at eight.',{cut:2,pattern:1}),T('Move the cutoff back to seven.',{cut:1,pattern:1})],
   experiment(v){
     const n=3+4*(v.cut||0),finite=!!v.pattern;
     return lab({n,finite},[['Proposed limit','0'],['Tolerance','1, strict'],['Next failure',finite&&n>8?'None':4*Math.ceil(n/4)],['Converges to 0',yesNo(finite)]],
       'Decide whether moving the cutoff can end the failures.','All spikes have height 1. To defeat convergence to zero, one positive tolerance must fail at some n ≥ N for every N. An endless pattern gives such witnesses by choosing the first multiple of four at or after N.');
   },
   guide:[N('With a spike every fourth term, what is the first failure at or after 11?',12,'index','The next multiple of four is twelve.','Include a tie with the cutoff.'),negate(0)],
   transfer:i=>spikes(i,false),advanced:i=>spikes(i,true),
   paint({intro,k,u,m}){
     const n=intro?2+3*(k+u):m.n,f=!intro&&m.finite,x=i=>83+38*i;
     return band(83,122,632,206)+line([83,225],[715,225],edge)+seq(16).map(j=>{
       const i=j+1,fail=!(i%4)&&(!f||i<=8);
       return fail?mark([x(i),122],rose):point([x(i),225]);
     }).join('')+line([x(n),71],[x(n),361],amber,5)+label(x(n),56,'N',amber)+label(400,424,'Time →');
   }
 });
 // 2. Existence, least bounds and real-line completeness.
 const least=i=>Q(i,'What must you prove to identify a supremum?',
   'It bounds the set above and every smaller candidate fails.','It is a large value above every sampled point.','It belongs to the set.',
   'A supremum is the least upper bound. It may lie outside the set.','Consider a proposed bound slightly below it.');
 function ceiling(i,rev){
   const a=i+3,c=2+i%4,d=rev?2+i%3:1;
   return story(`For positive integer n the lift stops at ${a} − ${c}/n. A ceiling is proposed at ${a} − 1/${d}.${rev?' A contractor also adds one stop exactly at '+a+'.':''}`,
     N('First original stop index strictly above the proposed ceiling?',c*d+1,'index','The shortfall must be strictly smaller than the proposed gap.','Solve the strict inequality for n.'),
     check(i,'Does the final stop set have a maximum?',rev,'The original stops approach their least upper bound from below. The extra endpoint, if included, attains it.','Look for an actual highest element.'),least(i));
 }
 city(21,{
   title:'The unreachable deck',goal:'Prove a least upper bound by producing a point above each smaller candidate.',
   prediction:Q(0,'Must a nonempty real set bounded above contain its supremum?','No','Yes','Only when bounded below',
     'An open interval excludes both endpoints.','Try all real numbers strictly between zero and one.'),
   reason:least(1),
   controls:[range('index','Stop number',[2,4,8,16]),sel('roof','Candidate ceiling',['5','4.75','4.5'])],
   trials:[T('Try ceiling 4.75 at stop four.',{index:1,roof:1}),T('Keep it for stop eight.',{index:2,roof:1}),T('Compare ceiling five.',{index:2,roof:0})],
   experiment(v){
     const n=2**(1+(v.index||0)),x=5-1/n,b=5-.25*(v.roof||0);
     return lab({n,x,b},[['Stop 5 − 1/n',x],['Above this candidate',yesNo(x>b)],['All stops bounded by candidate',yesNo(b===5)]],
       'Find a failure for each lower ceiling.','Every stop is below 5. Given any b < 5, choose a positive integer n > 1/(5 − b). The n-th stop then exceeds b. This proves that 5 is the least bound without being a stop.');},
   guide:[N('Which positive index first puts 5 − 1/n strictly above 4.75?',5,'index','At four the stop ties the ceiling.','Solve 1/n < 1/4.')],
   transfer:i=>ceiling(i,false),advanced:i=>ceiling(i,true),
   paint({intro,k,u,m}){
     const t=intro?1+3*(k+u):m.n,b=intro?5:m.b,y=v=>85+(5-v)*272;
     return seq(8).map(i=>line([145+i*38,y(5-1/(i+1))],[183+i*38,y(5-1/(i+1))],aqua,7)).join('')+
       line([111,y(b)],[687,y(b)],amber,4,'9 9')+line([532,54],[532,378],edge,9)+
       panel(491,y(5-1/t)-16,82,32,white,'@brass',5)+label(400,428,intro?'Lift height':'Stop '+t+' · ceiling '+b);
   }
 });
 const complete=i=>Q(i,'What is the least-upper-bound property of the reals?',
   'Every nonempty subset bounded above has a real supremum.','Every real set has a maximum.','Every rational sequence converges to a rational number.',
   'The real supremum need not be an element of the set. Rational numbers alone leave gaps.','Check nonemptiness and the existence of an upper bound.');
 function rational(i,rev){
   const n=2+i,k=n*n+((i%2===0)!==rev?1:0),irr=k!==n*n;
   return story(`Take all nonnegative rational q with q² ${rev?'≤':'<'} ${k}. Recall that a positive integer has a rational square root exactly when it is a perfect square.`,
     N('Greatest integer at or below the real supremum?',n,'integer','Compare the target to consecutive integer squares. The real least upper bound is its nonnegative square root.','Integer boundaries are useful even if the exact root is irrational.'),
     check(i,rev?'Does this set attain its real supremum?':'Is the real supremum rational?',!irr,
       'The rational numbers are dense in the reals. The nonnegative root bounds the set and is approached from below. Membership also requires a non-strict condition.','Compare the radicand to a perfect square.'),complete(i));
 }
 city(22,{
   title:'The missing dial setting',goal:'Contrast a real least upper bound with membership in the rationals.',
   prediction:Q(0,'Can rational approximations approach an irrational limit?','Yes','No','Only with infinitely many repeated terms',
     'Finite decimal approximations of √2 are rational.','Each finite decimal is a fraction.'),
   reason:complete(1),
   controls:[range('digits','Decimal places',[0,1,2,3]),sel('root','Target square',['2','4'])],
   trials:[T('Bracket the square root of two to two places.',{digits:2,root:0}),T('Narrow to three places.',{digits:3,root:0}),T('Use square four at that precision.',{digits:3,root:1})],
   experiment(v){
     const k=v.root?4:2,d=10**(v.digits||0),a=Math.floor(Math.sqrt(k)*d),b=a*a===k*d*d?a:a+1;
     return lab({k,d,a,b},[['Lower setting',a/d],['Upper setting',b/d],['Bracket width',(b-a)/d],['Exact rational setting',yesNo(k===4)]],
       'Narrow the rational bracket without confusing precision with exactness.','Test each endpoint by squaring. For √2 an exact fraction in lowest terms would satisfy p² = 2q². Then p is even, forcing q even too, a contradiction. The real root exists despite the rational gap.');},
   guide:[N('Which integer p puts √2 between p/10 and (p + 1)/10?',14,'integer','14² < 200 < 15².','Compare squares after multiplying by 100.'),complete(0)],
   transfer:i=>rational(i,false),advanced:i=>rational(i,true),
   paint({intro,k,u,m}){
     const a=intro?1:m.a/m.d,b=intro?2:m.b/m.d,target=intro?Math.SQRT2:Math.sqrt(m.k),w=intro?260-37*(k+u):240;
     const x=a===b?400:400-w+2*w*(target-a)/(b-a);
     return axis()+bar(400-(a===b?0:w),400+(a===b?0:w),229,aqua)+mark([x,229])+
       line([x,130],[x,211],amber,4)+label(x,104,intro?'Root':'√'+m.k,amber)+
       (a===b?label(400,322,'Exact · '+a):label(400-w,312,a)+label(400+w,312,b))+label(400,413,intro?'Local view':'Step · 1/'+m.d);
   }
 });
 const nestRule=i=>Q(i,'Which conditions guarantee exactly one common point in the real line?',
    'Nested nonempty closed bounded intervals with lengths tending to zero.','Nested open intervals with lengths tending to zero.','Arbitrary intervals of equal length.',
    'Closed bounded nesting guarantees existence. Shrinking lengths force uniqueness.','Treat existence and uniqueness separately.');
 function intervals(i,rev){
   const a=i+1,b=2+i%5,d=rev?1+i%3:0,open=!rev&&i%2;
   return story(`For each positive integer n use ${open?'(':'['}${a}, ${a+d} + ${b}/n]. Each interval contains the next.`,
     N('Limit of the interval lengths?',d,'units','Subtract the lower endpoint and let 1/n approach zero.','Keep the constant part of the width.'),
     Q(i,'Which description fits the infinite intersection?',rev?'A positive-length closed interval':open?'Empty':'Exactly one point',
       rev?'Exactly one point':'A positive-length closed interval',rev||!open?'Empty':'Exactly one point',
       'Every point above the limiting right edge is eventually lost. Check whether the left edge is included.','Track a fixed candidate through every interval.'),nestRule(i));
 }
 city(23,{
   title:'The narrowing search',goal:'Separate existence and uniqueness when nesting smaller intervals.',
   prediction:Q(1,'Must nested shrinking intervals keep a point if one endpoint stays open?','No','Always','Only with integer endpoints',
     'The intervals (0, 1/n] lose every positive point and never include zero.','Test a fixed point against later intervals.'),
   reason:nestRule(2),
   controls:[range('last','Last visible n',[1,2,4,8]),sel('edge','Left boundary at zero',closed)],
   trials:[T('Nest four closed intervals.',{last:2,edge:0}),T('Exclude zero in each interval.',{last:2,edge:1}),T('Narrow the open family further.',{last:3,edge:1})],
   experiment(v){const n=2**(v.last||0),open=!!v.edge;
     return lab({n,open},[['Right boundary',1/n],['Finite intersection',(open?'(0, ':'[0, ')+1/n+']'],['Infinite intersection',open?'Empty':'{0}']],
       'Compare a finite stack with the intersection of the whole family.','The right endpoint is 1/n. Any fixed positive x falls outside once n > 1/x. Only zero could remain, and that depends on the left boundary.');},
   guide:[Q(0,'Which point lies in every [0, 1/n]?','Zero','One','One half','The left endpoint is included throughout.','Check arbitrarily large n.')],
   transfer:i=>intervals(i,false),advanced:i=>intervals(i,true),
   paint({intro,k,u,m}){
     const rows=intro?k+1:Math.log2(m.n)+1;
     return seq(rows).map(i=>bar(168,168+496/2**i,97+78*i,aqua,intro?k<2:!m.open)+label(88,108+78*i,2**i)).join('')+
       (intro?pulse([168,97+78*k],u):'')+label(400,432,'Right edge 1/n',amber);
   }
 });
 function reward(i,rev){
   const a=i+5,b=2+i%4,g=1+i%3,open=!!(i%2),sup=b*a+g;
   return story(`A pilot arrives at real time t in [0, ${a}${open?')':']'}. The score is ${b}t + ${g}.${rev?' A bonus requires a score strictly greater than '+(sup-(i%3))+'.':''}`,
     N('What is the supremum of the scores?',sup,'points','The positive slope makes the right edge decisive, whether or not it is included.','Evaluate the limiting score at the right edge.'),
     check(i,'Does a highest score occur?',!open,'An increasing line attains its supremum only at the right edge here.','Check whether the closing time is allowed.'),
     rev?check(i,'Is the bonus achievable?',i%3>0,'Any threshold strictly below the supremum is beaten by some score. A threshold equal to it is never beaten.','A strict threshold need not itself be attained.'):least(i));
 }
 city(24,{
   title:'The closing gate',goal:'Determine a score ceiling and decide whether the rules allow a maximizing choice.',
   prediction:Q(1,'Can every permitted arrival be improved even with a finite score ceiling?','Yes','No','Only when time is discrete',
     'An open closing time can always be approached more closely.','Try the midpoint between an arrival and an excluded closing time.'),
   reason:least(1),
   controls:[range('time','Arrival hour',['2','3','3.5','4']),sel('gate','Closing time',closed)],
   trials:[T('Arrive exactly at four while included.',{time:3,gate:0}),T('Bar the closing instant.',{time:3,gate:1}),T('Try half an hour earlier.',{time:2,gate:1})],
   experiment(v){const x=[2,3,3.5,4][v.time||0],open=!!v.gate;
     return lab({x,open},[['Rule','2t + 1 for t ≥ 0'],['Arrival',x+' h'],['Award',x===4&&open?'Too late':2*x+1],['Supremum',9],['Maximum',open?'None':9]],
       'Move the closing instant into and out of the allowed set.','Continuous arrival times are allowed up to 4 hours. Without the endpoint, the midpoint between any earlier arrival and four improves the score. The supremum remains nine.');
   },
   guide:[N('For score 2t + 1 and 0 ≤ t < 4, find the supremum.',9,'points','The limiting score at four is nine.','Approach four from below.'),least(0)],
   transfer:i=>reward(i,false),advanced:i=>reward(i,true),
   paint({intro,k,u,m}){
     const t=intro?k+u:m.x,v=x=>[132+124*x,323-56*x],pos=v(t);
     return axes()+line(v(0),v(4))+dot(v(4),!intro&&!m.open)+line(pos,[pos[0],353],amber,4,'6 7')+
       mark([pos[0],353])+label(638,66,'Gate')+label(400,426,intro?'Arrival time':'Arrival · '+t+' h',amber);
   }
 });
 // 3. Use positive integer indexing throughout. Finite plots illustrate tails,
 // and each certificate bounds all terms beyond the cutoff.
 const tailRule=i=>Q(i,'What turns a successful checkpoint into a tail proof here?',
   'A bound on all later errors that never increases.','One dot inside the band.','A smooth-looking plotted line.',
   'A decreasing upper bound below ε at N remains below ε for every n ≥ N.','A finite chart cannot show every tail index.');
 function threshold(i,rev){
   const a=i+2,b=2+i%4,k=rev?2+i%5:0;
   return story(`The error from a proposed limit is ${a}/${rev?'(n + '+k+')':'n'} at every positive integer n. Require error strictly less than 1/${b}.`,
     N('Smallest valid positive cutoff N?',Math.max(1,a*b-k+1),'index','Multiply the inequality by the positive denominator. Use a strict comparison and keep N positive.','A tie is still outside the band.'),
     rev?check(i,'Would choosing the boundary index where equality holds be safe?',false,'At equality the strict test fails at the very first term.','Substitute the proposed index.'):tailRule(i));
 }
 city(31,{
   title:'A deadline for the tail',goal:'Choose a strict tolerance and prove the first index after which the whole sequence stays inside.',
   prediction:Q(0,'Does error exactly equal to ε pass an error < ε test?','No','Yes','Only at the first cutoff',
     'A strict band excludes its edges.','Compare the signs.'),
   reason:tailRule(1),
   controls:[range('cut','First index N',seq(10).map(x=>x+1)),sel('eps','Tolerance ε',['1/2','1/4','1/8'])],
   trials:[T('At ε = 1/4 try N = 4.',{cut:3,eps:1}),T('Advance one step.',{cut:4,eps:1}),T('Tighten to 1/8 and certify from 9.',{cut:8,eps:2})],
   drag({x}){return Number.isFinite(x)?{id:'cut',value:Math.min(9,Math.max(0,Math.round((800*x-128)/46)))}:null;},
   experiment(v){
     const n=1+(v.cut||0),d=2**(1+(v.eps||0));
     return lab({n,d},[['Signal','aₙ = 1/n'],['Target',0],['Band','−1/'+d+' < aₙ < 1/'+d],['Largest tail error','1/'+n],['Every n ≥ N passes',yesNo(n>d)]],
       'Drag the gold cutoff or use its slider. Find the first permanent success.','Convergence to zero means every ε > 0 admits N with |aₙ| < ε for all n ≥ N. Since 1/n decreases, check the first tail term. Choosing an integer N > 1/ε always works.');},
   guide:[N('For error 1/n and tolerance 1/8, what is the least valid N?',9,'index','Eight gives equality. Every index from nine works.','Make the inequality strict.'),orderRule(2)],
   transfer:i=>threshold(i,false),advanced:i=>threshold(i,true),
   paint({intro,k,u,m}){
     const n=intro?1+2*(k+u):m.n,d=intro?k<2?2:4:m.d,x=j=>128+46*(j-1),y=t=>250-169*t;
     return band(84,y(1/d),634,338/d)+line([84,250],[718,250],white,3)+
       seq(13).map(j=>j<d?mark([x(j+1),y(1/(j+1))],rose):point([x(j+1),y(1/(j+1))])).join('')+
       line([x(n),66],[x(n),365],amber,4)+mark([x(n),66])+label(400,420,intro?'Cutoff N':'N = '+n+'   ·   ε = 1/'+d,amber);
   }
 });
 const cauchyRule=i=>Q(i,'What does the Cauchy criterion compare?',
   'Every pair of sufficiently late terms.','Just the first and last visible terms.','Only consecutive terms.',
   'For each positive ε choose N making |aₘ − aₙ| < ε for all m, n ≥ N. On the real line every Cauchy sequence converges.','Both indices must be allowed to vary independently.');
 function pairTest(i,rev){
   const a=i+2,d=2+i%4;
   return story(rev?`A sequence alternates between ${a} at even indices and −${a} at odd ones. A critic proposes cutoff ${a+d} to make every late pair closer than 1.`:
     `Suppose |aₙ − L| ≤ ${a}/n for every positive n. Certify all pairwise distances below 1/${d} using the common bound 2 × ${a}/N.`,
     rev?N('Gap between consecutive terms beyond the cutoff?',2*a,'units','Opposite terms have equal magnitude with unlike signs.','Use absolute distance.'):
       N('First N making this common bound strictly sufficient?',2*a*d+1,'index','For m and n at least N, the two distances to L add to at most twice the bound at N.','Multiply by both positive denominators.'),
     rev?check(i,'Can any later cutoff achieve that request?',false,'Every tail has both parities.','Find an even and an odd index past a proposed cutoff.'):triangleRule(i),cauchyRule(i));
 }
 city(32,{
   title:'Two late clocks',goal:'Use a pairwise tail bound and produce a counterexample when the Cauchy condition fails.',
   prediction:Q(1,'Must we know the limit to state the Cauchy criterion?','No','Yes','Only for real sequences',
     'The criterion only compares pairs of terms.','Read which quantities it measures.'),
   reason:cauchyRule(0),
   controls:[range('index','First clock index',[2,4,8,16]),sel('gap','Second clock',['Next index','Two steps later']),sel('decay','Signal',['Alternating ±1/n','Alternating ±1'])],
   trials:[T('Read adjacent fading terms from index eight.',{index:2,gap:0,decay:0}),T('Keep the signs but stop decay.',{index:2,gap:0,decay:1}),T('Read two even terms.',{index:2,gap:1,decay:1})],
   experiment(v){
     const n=2**(1+(v.index||0)),j=n+1+(v.gap||0),fixed=!!v.decay,f=i=>(i%2?-1:1)/(fixed?1:i);
     return lab({n,j,fixed},[['Indices',n+' and '+j],['Readings',fmt(f(n))+' and '+fmt(f(j))],['Absolute gap',fmt(Math.abs(f(n)-f(j)))],['All-pair bound from first index',fixed?2:2/n],['Cauchy',yesNo(!fixed)]],
       'Try pairs of the same and opposite parities. Values display up to four decimals.','In the fading case the triangle inequality bounds all late gaps by 2/N, arbitrarily small for large N. Without decay, even and odd terms stay two apart however late the test starts.');
   },
   guide:[N('What is the all-pair bound 2/N at N = 8?',.25,'units','Two eighths equal a quarter.','Use both tail distances.'),cauchyRule(1)],
   transfer:i=>pairTest(i,false),advanced:i=>pairTest(i,true),
   paint({intro,k,u,m}){
     const n=intro?2+3*(k+u):m.n,j=intro?n+1:m.j,f=!intro&&m.fixed,y=(v,s)=>220-s*130/(f?1:v);
     return [n,j].map((v,i)=>{const x=230+340*i,s=i&&(!intro&&j-n===2)?1:i?-1:1;return circle([x,219],153,edge,'none',4)+
       line([x-125,220],[x+125,220],edge,3)+line([x,87],[x,353],edge,3)+point([x,y(v,s)],i?amber:aqua)+
       label(x,419,intro?'Clock '+(i+1):'Index '+v);}).join('')+line([230,y(n,1)],[570,y(j,!intro&&j-n===2?1:-1)],white,4,'7 9');
   }
 });
 const subseqRule=i=>Q(i,'What must all subsequences of a convergent sequence share?','The original limit','The same first index','The same finite values',
    'An increasing sequence of positive indices eventually lies in any prescribed tail.','Apply the original tail estimate to the chosen indices.');
 function parity(i,rev){
   const a=i+2,b=a+(i%2?1:0),c=1+i%4;
   return story(rev?`The odd terms approach ${a} and the even terms approach ${b}. Together these two subsequences cover all indices. A third observer samples indices ${2*c}j + 1 for j = 1, 2, …`:
     `For positive n, set aₙ = ${a} + ${c}/n on even indices and ${b} − ${c}/n on odd indices.`,
     N(rev?'Limit seen by the observer?':'Limit along odd indices?',rev?a:b,'units','Multiples of two plus one are odd. Any fixed multiple of 1/n tends to zero.','Identify the parity before taking the limit.'),
     check(i,'Does the full sequence converge?',a===b,'Different subsequential limits rule it out. If these two limits agree, take the later cutoff so both parities are controlled.','Together the two subsequences cover every term.'),subseqRule(i));
 }
 city(33,{
   title:'Interleaved scans',goal:'Compare two subsequential limits and justify when they settle the whole sequence.',
   prediction:Q(2,'Does one convergent subsequence force the whole sequence to converge?','No','Yes','Only if its limit is positive',
      'Alternating 0 and 1 has constant subsequences and no common limit.','Inspect the other indices.'),
   reason:subseqRule(1),
   controls:[sel('view','Visible indices',['Both','Even','Odd']),sel('offset','Odd baseline',['1','0'])],
   trials:[T('Isolate the even record.',{view:1,offset:0}),T('Inspect the odd record.',{view:2,offset:0}),T('Align the baselines and compare both.',{view:0,offset:1})],
   experiment(v){const view=v.view||0,a=v.offset?0:1;
     return lab({view,a},[['Even rule','1/n'],['Odd rule',a+' − 1/n'],['Limit on view',view===1?0:view===2?a:a?'Two different limits':0],['Full sequence converges',yesNo(a===0)]],
       'Compare every other reading, then check what was hidden.','A subsequence keeps an increasing list of indices. Two distinct subsequential limits forbid convergence. Here matching odd and even limits suffice because those indices cover the sequence.');
   },
   guide:[Q(0,'Odd terms approach one and even terms approach zero. What follows?','The full sequence diverges.','Its limit is one half.','Its limit is zero.',
      'A common limit cannot be both numbers.','Trace the two tails separately.')],
   transfer:i=>parity(i,false),advanced:i=>parity(i,true),
   paint({intro,k,u,m}){
     const a=intro?1:m.a,view=intro?[0,1,2,0][k]:m.view;
     return line([90,217],[701,217],edge)+line([90,92],[701,92],edge)+
       seq(14).map(i=>{const n=i+1,odd=!!(n%2),x=105+i*45,y=217-125*(odd?a-1/n:1/n);
         if(view===(odd?1:2))return '';
         return (odd?mark([x,y]):point([x,y]))+(intro&&i===k*2+(view===1?1:0)?pulse([x,y],u):'');
       }).join('')+label(238,420,'Even ●',aqua)+label(558,420,'Odd ◆',amber)+(!intro?label(400,49,'Odd baseline '+a):'');
   }
 });
 function certify(i,rev){
   const a=i+3,b=1+i%3,d=2+i%5,k=(a+b)*d,bound=rev?Math.floor(Math.sqrt(k))+1:k+1;
   return story(`The sequence is ${i+1} + (${a} + ${b}(−1)ⁿ)/${rev?'n²':'n'}. Certify absolute error below 1/${d} for all positive n ≥ N using the sharp common numerator bound.`,
     N('What is the proposed limit?',i+1,'units','The oscillating numerator is bounded and the denominator tends to infinity.','Separate the constant part.'),
     N('Least N certified by that common bound?',bound,'index','Use the sum of the magnitudes in the numerator. The denominator must strictly exceed '+k+'.','Distinguish a sufficient bound from the first observed success.'),
     Q(i,'Why is it safe to ignore the alternating sign in this certificate?', 'The sum of magnitudes bounds either parity.','The sign eventually stops changing.','The numerator approaches zero.',
       'The triangle inequality controls both signs for every index.','Find one bound common to even and odd terms.'),tailRule(i));
 }
 city(34,{
   title:'A proof for both signs',goal:'Give an explicit cutoff that certifies convergence without relying on a finite plot.',
   prediction:Q(1,'Can alternating terms converge even when their signs never settle?','Yes','No','Only by becoming zero',
     'Their magnitudes can tend to zero.','Compare their distances from zero.'),
   reason:tailRule(0),
   controls:[range('cut','Proposed cutoff',[6,7,12,13]),sel('eps','Tolerance',['1/2','1/4'])],
   trials:[T('Test the common bound from index seven.',{cut:1,eps:0}),T('Tighten the band to one fourth.',{cut:1,eps:1}),T('Move to index thirteen.',{cut:3,eps:1})],
   experiment(v){
     const n=[6,7,12,13][v.cut||0],d=v.eps?4:2;
     return lab({n,d},[['Sequence','5 + (2 + (−1)ⁿ)/n'],['Target','5'],['Actual error at N',(n%2?1:3)+'/'+n],['All-tail bound','3/'+n],['Certificate valid',yesNo(n>3*d)]],
       'Test the bound, including the equality case.','The oscillating numerator has magnitude at most three. Every later error is at most 3/N. For any positive ε, taking N strictly larger than 3/ε suffices. The actual first error alone cannot certify a whole tail.');
   },
   guide:[N('Which N first makes 3/N strictly smaller than 1/4?',13,'index','At twelve there is equality.','Multiply by 4N.')],
   transfer:i=>certify(i,false),advanced:i=>certify(i,true),
   paint({intro,k,u,m}){
     const n=intro?2+3*(k+u):m.n,d=intro?2:m.d,x=n=>90+36*n,y=a=>335-138*a;
     return band(98,y(1/d),610,138/d)+path(70,q=>[x(2+15*q),y(3/(2+15*q))],white,4,'7 6')+
       seq(16).map(j=>{const i=j+2;return (i%2?mark:point)([x(i),y((i%2?1:3)/i)]);}).join('')+
       line([x(n),77],[x(n),363],amber,5)+label(400,420,'Error and bound');
   }
 });
 // 4. All sets use the usual distance on the real line.
 const witness=i=>Q(i,'What would disprove continuity at a point within the domain?',
   'One sequence approaching it whose images fail to approach its value.','One matching image sequence.','One jump elsewhere in the domain.',
   'Continuity requires agreement for every sequence approaching this point.','Test nearby inputs against the assigned value.');
 function defect(i,rev){
   const a=2+i,b=1+i%5,c=a*b+(i%2);
   return story(`Use f(x) = ${b}x except f(${a}) = ${c}. ${rev?'Let xₙ alternate between '+a+' and '+a+' + 1/n.':'Set xₙ = '+a+' + 1/n.'}`,
     N('Which value do images of the shifted inputs approach?',b*a,'units','Every shifted input is different from the exceptional point, so the linear rule applies.','Take the shift to zero.'),
     check(i,rev?'Does the full image sequence converge?':'Is f continuous at the exceptional point?',a*b===c,
       'The assigned value must agree with the linear rule’s limit. Otherwise shifted and constant inputs give conflicting results.','Compare the limiting and assigned heights.'),
     ...(rev?[Q(i,'If the assigned value is repaired, what proves continuity?', 'The repaired function equals a linear function on all reals.','A single passing sequence proves continuity.','A single plot has no visible jump.',
       'The full linear formula applies to every approaching sequence.','Eliminate the exceptional branch.')]:[witness(i)]));
 }
 city(41,{
   title:'A single altered reading',goal:'Use the sequential criterion and distinguish the function value from a nearby limit.',
   prediction:Q(0,'Can changing one point destroy continuity?','Yes','No','Only on an unbounded interval',
     'Its new value may differ from the limit of neighboring values.','Follow points other than the changed one.'),
   reason:witness(1),
   controls:[range('step','Approach index',[1,2,4,8]),sel('spot','Value at x = 1',['3','1']),sel('side','Approach',['Right','Left'])],
   trials:[T('Approach at n = 8 from the right.',{step:3,spot:0,side:0}),T('Switch sides.',{step:3,spot:0,side:1}),T('Repair the value at one.',{step:3,spot:1,side:1})],
   experiment(v){
     const n=2**(v.step||0),x=1+(v.side?-1:1)/n,h=v.spot?1:3;
     return lab({x,h},[['Rule away from one','f(x) = x'],['Sample x and f(x)',x+' and '+x],['Nearby limit',1],['Assigned f(1)',h],['Continuous at one',yesNo(h===1)]],
       'Compare both approaches with the assigned point.','For every sequence tending to a point, continuity requires the images to approach its assigned value. A mismatch along either approach disproves continuity. The repair works because it restores the identity everywhere.');
   },
   guide:[N('If f(x) = x for x ≠ 1, what do images of 1 − 1/n approach?',1,'unit','The shifted inputs and their images approach one.','The exceptional value is never sampled.')],
   transfer:i=>defect(i,false),advanced:i=>defect(i,true),
   paint({intro,k,u,m}){
     const h=intro?3:m.h,x=intro?1+Math.cos((k+u)*Math.PI/2):m.x,pos=(x,y)=>[221+164*x,351-89*y];
     return axes(221,351)+line(pos(0,0),pos(2.5,2.5))+dot(pos(1,1),h===1)+point(pos(1,h),rose)+
       line(pos(x,0),pos(x,x),amber,4,'7 5')+mark(pos(x,x))+label(392,421,'x = 1 at center');
   }
 });
 const compactRule=i=>Q(i,'Which condition characterizes compact sets in the real line?',
   'Closed and bounded','Bounded alone','Closed alone',
   'In the real line compactness is equivalent to being closed and bounded. A sequence in such a set has a subsequence with a limit in the set.','Check both escape to infinity and a missing endpoint.');
 function patrol(i,rev){
   const a=i+2,closed=i%2===0;
   return story(rev?`Consider the set [${a}, ∞). A patrol follows xₙ = ${a} + n. A reviewer claims that being closed already gives compactness.`:
     `A patrol stays in [0, ${a}${closed?']':')'} following xₙ = ${a} − 1/n. Test compactness of the specified interval.`,
     rev?N('First positive index with xₙ above twice the lower endpoint?',a+1,'index','To exceed twice the starting value, the step count must exceed the starting value.','Compare the two sides directly.'):
       N('What is the only possible subsequential limit of this patrol?',a,'units','The full sequence approaches the upper endpoint. All its subsequences have that limit.','Remove the vanishing term.'),
     check(i,'Is the specified set compact?',!rev&&closed,
       rev?'The set is unbounded. This sequence has no convergent subsequence.':'A closed bounded interval is compact. A missing boundary invalidates compactness.','Test whether a limit must stay in the interval.'),compactRule(i));
 }
 city(42,{
   title:'A boundary to escape through',goal:'Check both closedness and boundedness and construct an escaping sequence.',
   prediction:Q(0,'Is a bounded real interval with a missing endpoint necessarily compact?','No','Yes','Only if long enough',
     'An approaching sequence may have its only possible limit at the missing endpoint.','Choose points closer and closer to that endpoint.'),
   reason:compactRule(2),
   controls:[sel('set','Allowed zone',['[0, 1]','[0, 1)','[0, ∞)']),range('n','Term index',[2,4,8])],
   trials:[T('Approach the closed edge at n = 8.',{set:0,n:2}),T('Remove the edge.',{set:1,n:2}),T('Try the unbounded zone.',{set:2,n:2})],
   experiment(v){const s=v.set||0,n=2**(1+(v.n||0)),x=s===2?n:1-1/n;
     return lab({s,x},[['Patrol rule',s===2?'n':'1 − 1/n'],['Current position',x],['Closed',yesNo(s!==1)],['Bounded',yesNo(s!==2)],['Compact',yesNo(s===0)]],
       'Check the patrol against the zone, including the limiting position.','Compactness on the real line means closed and bounded. A converging sequence may escape through a missing endpoint. In an unbounded zone the patrol n has no convergent subsequence.');
   },
   guide:[Q(0,'Which interval is compact in the real line?','[2, 3]','[2, 3)','[2, ∞)','Both endpoints belong to the bounded interval.','Check both required properties.')],
   transfer:i=>patrol(i,false),advanced:i=>patrol(i,true),
   paint({intro,k,u,m}){
     const s=intro?k>1?1:0:m.s,x=intro?.25+.18*(k+u):m.x,xx=139+(s===2?60:499)*x;
     return axis()+(s===2?arrow([139,229],[712,229],aqua,8):bar(139,638,229,aqua,true,s===0))+
       mark([xx,145])+line([xx,158],[xx,215],amber,3,'7 7')+label(139,302,'0')+label(638,302,s===2?'→':'1')+
       label(400,397,intro?'Patrol':s===2?'Unbounded':'Unit interval');
   }
 });
 const uniformRule=i=>Q(i,'What must be independent of location for uniform continuity?',
   'The input tolerance chosen for a given output tolerance.','The function value.','The size of the whole domain.',
   'For every ε > 0 one δ > 0 must work for every allowed pair closer than δ.','A different δ for each center is a weaker promise.');
 function spacing(i,rev){
   const a=i+2,k=2+i%4;
   return story(rev?`For f(x) = ${a}x² on all reals, use probes n and n + 1/n. A report invokes continuity at every point to claim uniform continuity.`:
     `For f(x) = x² on [0, ${a}], use |x² − y²| = |x + y| |x − y|. The goal is output error below 1/${k}.`,
     rev?N('Limit of the absolute output gap as n grows?',2*a,'units','Expanding the squares gives the gain times (2 + 1/n²).','The input gap tends to zero.'):
       N('Least common upper bound on |x + y|?',2*a,'units','The largest sum is attained at two copies of the endpoint.','Bound each coordinate independently.'),
     rev?check(i,'Is the report’s conclusion valid?',false,'The input gaps vanish but the output gaps stay away from zero.','Test one common tolerance across the whole domain.'):
       N('Use that bound and choose δ = 1/d. What denominator gives the requested bound exactly?',2*a*k,'denominator','The product of δ and the common factor should equal the requested tolerance.','Multiply the two positive factors.'),uniformRule(i));
 }
 city(43,{
   title:'One spacing rule',goal:'Find a uniform input tolerance on a bounded interval and a counterexample on the real line.',
   prediction:Q(0,'Must a continuous function on every real number be uniformly continuous there?','No','Yes','Only if its graph rises',
     'Input pairs far from zero can be very close while their squared outputs remain separated.','Try the square function at large inputs.'),
   reason:uniformRule(1),
   controls:[range('n','Index',[2,4,8,16]),sel('place','Probe positions',['0 and 1/n','n and n + 1/n'])],
   trials:[T('Set the near probes at n = 8.',{n:2,place:0}),T('Move them far away.',{n:2,place:1}),T('Double the index.',{n:3,place:1})],
   experiment(v){const n=2**(1+(v.n||0)),a=v.place?n:0,b=a+1/n,d=b*b-a*a;
     return lab({n,d},[['Function','x²'],['Input gap',1/n],['Output gap',d],['Positions',a+' and '+b],['Output gap below one',yesNo(d<1)]],
       'Compare the two output gaps for identical input spacing.','On [0, 1], |x + y| ≤ 2 makes δ = ε/2 work. On the real line, n and n + 1/n approach one another but their squared values stay 2 + 1/n² apart. No common δ works for ε = 1.');
   },
   guide:[N('What bound on |x + y| works most tightly on [0, 1]?',2,'units','At x = y = 1 the sum reaches two.','Use both upper endpoints.'),uniformRule(2)],
   transfer:i=>spacing(i,false),advanced:i=>spacing(i,true),
   paint({intro,k,u,m}){
     const n=intro?2+k+u:m.n,d=intro?2+1/n**2:m.d;
     return [1/n,d].map((v,j)=>{const y=122+j*171,x=168+224*v;
       return line([168,y],[695,y],edge,9)+line([168,y],[x,y],j?amber:aqua,9)+point([x,y],j?amber:aqua)+
         label(400,y+63,j?'Output gap':'Input gap');}).join('')+label(400,431,'Same scale');
   }
 });
 const compactStep=i=>Q(i,'Where is compactness used in the extreme-value proof?',
   'Select a convergent subsequence of locations with its limit still in the domain.','Replace every output by an input.','Conclude all sequences in the domain converge.',
   'Take points whose values approach the finite supremum. Compactness supplies the subsequence and continuity transfers its limit to the values.','Separate extraction of input locations from continuity of outputs.');
 function extreme(i,rev){
   const a=2+i,b=3+i%4,closed=!(i%2),high=a*b;
   return story(rev?`On [0, ${a}] define f(x) = ${b}x for x below ${a} but assign f(${a}) = 0. A proof claims a maximum because the interval is compact.`:
     `Let f(x) = ${b}x on [0, ${a}${closed?']':')'}. A maximizing sequence uses xₙ = ${a} − 1/n.`,
     N('What supremum do the outputs approach?',high,'units','Approach the right edge from below. Output values converge to the slope times the edge.','The limiting height may be unattained.'),
     Q(i,'What happens in this argument?',rev?'Continuity fails at the edge.':closed?'Both extraction and continuity apply.':'The limiting location is missing.',
       rev?'The closed domain is unbounded.':'The function is discontinuous in the interior.',
       rev?'Compactness alone forces a maximum.':closed?'The limiting location is missing.':'Compactness holds because the domain is bounded.',
       rev?'A compact domain cannot repair a jump in the function.':closed?'The endpoint belongs and f is continuous.':'Every subsequence has the same excluded limit.','Check the domain and the function separately.'),compactStep(i));
 }
 city(44,{
   title:'Can we guarantee a peak?',goal:'Separate the compactness step of the extreme-value proof from the continuity step.',
   prediction:Q(0,'Does a continuous real function on a nonempty compact interval attain a maximum?','Yes','Never','Only when differentiable',
     'The extreme-value theorem requires continuity on the compact interval.','The derivative is unnecessary.'),
   reason:compactStep(1),
   controls:[sel('rule','Endpoint at one',['Included, f(1) = 1','Excluded','Included, f(1) = 0']),range('n','Approach index',[2,4,8])],
   trials:[T('Approach the included peak at n = 8.',{rule:0,n:2}),T('Exclude the endpoint.',{rule:1,n:2}),T('Include it with a changed value.',{rule:2,n:2})],
   experiment(v){const r=v.rule||0,x=1-1/2**(1+(v.n||0));
     return lab({r,x},[['Rule below one','f(x) = x'],['Approaching value',x],['Compact domain',yesNo(r!==1)],['Continuous on domain',yesNo(r!==2)],['Maximum',r?'None':1],['Supremum',1]],
       'Decide which proof step fails in each change.','Start with 0 ≤ x < 1. With the endpoint added the domain is compact. A sequence approaching the supremum has a subsequence with its input limit inside the domain. Continuity is then needed to identify the output at that limit with the supremum.');
   },
   guide:[Q(0,'If f(1) is reset to zero on the closed interval, what fails?','Continuity at one','Compactness of the domain','Boundedness of the values',
     'The left limit is one while the assigned value is zero.','Separate points from outputs.'),compactStep(0)],
   transfer:i=>extreme(i,false),advanced:i=>extreme(i,true),
   paint({intro,k,u,m}){
     const x=intro?.25+.18*(k+u):m.x,r=intro?0:m.r,c=x=>[160+470*x,338-245*x];
     return axes(160,338)+line(c(0),c(1))+dot(c(1),r===0)+(r===2?point([630,338],rose):'')+
       line(c(x),[c(x)[0],338],amber,3,'7 8')+mark(c(x))+label(160,403,'0')+label(630,403,'1')+label(400,54,'Peak search');
   }
 });
 // 5. Explicit theorem hypotheses, real Riemann integrals on finite intervals.
 const meanRule=i=>Q(i,'Which hypotheses allow the mean value theorem on [a, b] with a < b?',
   'Continuous on [a, b] and differentiable on (a, b).','Continuous only at the endpoints.','Differentiable only at the midpoint.',
   'The secant slope is attained by a derivative at an interior point under both hypotheses.','Check endpoints and interior separately.');
 function tangent(i,rev){
   const a=i+1,w=2+2*(i%4),b=a+w,h=a+w/2;
   return story(rev?`Use f(x) = |x − ${h}| on [${a}, ${b}]. The equal endpoints prompt an argument using the mean value theorem.`:
     `Use f(x) = x² on [${a}, ${b}]. Here f′(x) = 2x.`,
     N('Find the secant slope.',rev?0:a+b,'slope','Divide endpoint change by interval length.','Evaluate both endpoint values.'),
     rev?N('At which interior point does differentiability fail?',h,'units','The two one-sided slopes differ at the corner.','Locate where the absolute-value argument vanishes.'):
       N('Where does the tangent match?',h,'units','Solve 2x equal to the secant slope.','Set the derivative equal to the average rate.'),
     rev?Q(i,'Must this example have a horizontal tangent?', 'No, the only slopes where defined are −1 and 1.','Yes, equal endpoints alone suffice.','Yes, corners always have zero slope.',
       'The missing derivative breaks the theorem’s hypotheses.','Inspect each side separately.'):meanRule(i));
 }
 city(51,{
   title:'A tangent for the crossing',goal:'Check the hypotheses of the mean value theorem before applying it.',
   prediction:Q(1,'Do equal endpoint values alone force a horizontal tangent?','No','Always','Only for short intervals',
     'An absolute-value corner can connect equal heights without any horizontal tangent.','Examine differentiability at a corner.'),
   reason:meanRule(0),
   controls:[sel('curve','Profile',['x²','|x|']),range('x','Probe x',['−1','0','1'])],
   trials:[T('Probe the smooth midpoint.',{curve:0,x:1}),T('Switch to the corner at zero.',{curve:1,x:1}),T('Probe the right branch.',{curve:1,x:2})],
   experiment(v){const x=(v.x||0)-1,corner=!!v.curve,s=corner?Math.sign(x):2*x;
     return lab({x,corner,s},[['Interval','[−2, 2]'],['Secant slope',0],['Derivative at probe',corner&&x===0?'Undefined':s],['Hypotheses met',yesNo(!corner)]],
       'Try to match the endpoint slope with a tangent.','Continuity on the closed interval and differentiability in its interior guarantee a matching interior slope. Here both endpoint heights agree. The corner of |x| has different one-sided slopes, so no derivative there.');},
   guide:[N('For x² on [−2, 2], which x gives slope zero?',0,'units','The derivative is 2x.','Match the horizontal secant.'),meanRule(0)],
   transfer:i=>tangent(i,false),advanced:i=>tangent(i,true),
   paint({intro,k,u,m}){
     const x=intro?-1.5+.75*(k+u):m.x,c=intro?k===3:m.corner,f=t=>c?Math.abs(t):t*t,s=c?Math.sign(x):2*x;
     const p=(t,y)=>[400+132*t,333-58*y],a=p(x,f(x));
     return axes(400,333)+line(p(-2,f(-2)),p(2,f(2)),amber,4,'7 7')+path(60,v=>p(4*v-2,f(4*v-2)))+
       (c&&x===0?'':line(p(x-.48,f(x)-s*.48),p(x+.48,f(x)+s*.48),white,6))+mark(a)+label(400,419,c?'|x|':'x²');
   }
 });
 const gapRule=i=>Q(i,'What certifies Riemann integrability of a bounded function here?',
   'For each positive tolerance a partition makes the upper minus lower sum smaller.','One partition has equal widths.','A finite set of samples agrees.',
   'Upper and lower sums use suprema and infima on entire subintervals. The gap must be arbitrarily small.','Finite samples cannot certify all values in a strip.');
 function partition(i,rev){
   const h=2+i,n=2*(i%5+2);
   return story(rev?`On [0, 1], a function equals ${h} at rational points and zero elsewhere. Split into ${n} equal strips. Every interval of positive width contains both types of point.`:
     `On [0, 1], a function is zero for x < 1/2 and ${h} for x ≥ 1/2. Split into ${n} equal strips with both endpoints included in each strip.`,
     N('How many strips have positive oscillation (supremum minus infimum)?',rev?n:1,'strips','Compare the largest and smallest function values throughout each closed strip.','Check the strip ending at the jump as well as the strip starting there.'),
     N('Multiply the total upper-minus-lower gap by the strip count. What is the result?',rev?h*n:h,'units','Each nonconstant strip contributes its height difference divided by strip count.','Add the oscillations.'),
     check(i,'Can suitable partitions make the gap arbitrarily small?',!rev,rev?'Each strip has full height difference, so every partition has the same gap.':'With this single jump, only one strip contributes and its width tends to zero.','Check the entire infinite family of refinements.'));
 }
 city(52,{
   title:'The switching detector',goal:'Use upper and lower sums to separate one jump from oscillation on every interval.',
   prediction:Q(0,'Can a bounded function with one jump on a closed interval be Riemann integrable?','Yes','Never','Only if the jump is at an endpoint',
     'A single jump can be isolated in arbitrarily little width.','Compare its effect on narrow strips.'),
   reason:gapRule(1),
   controls:[range('strips','Equal strips',[2,4,8,16]),sel('rule','Signal',['Step at one half','One on rationals only'])],
   trials:[T('Bracket the step with eight strips.',{strips:2,rule:0}),T('Keep eight and test the rational indicator.',{strips:2,rule:1}),T('Double to sixteen.',{strips:3,rule:1})],
   experiment(v){const n=2**(1+(v.strips||0)),dense=!!v.rule;
     return lab({n,dense},[['Domain','[0, 1]'],['Lower sum',dense?0:.5],['Upper sum',dense?1:.5+1/n],['Gap',dense?1:1/n],['Riemann integrable',yesNo(!dense)]],
       'Compare uncertainty strips under refinement.','The step equals one from 1/2 onward and zero before. Only the closed strip ending at 1/2 sees both levels. Rationals and irrationals both occur in every nontrivial interval, so the rational indicator always has gap one.');
   },
   guide:[N('With eight equal strips, what is the upper-minus-lower gap for the unit step?',.125,'units','One uncertain width is one eighth.','Multiply height one by strip width.'),gapRule(0)],
   transfer:i=>partition(i,false),advanced:i=>partition(i,true),
   paint({intro,k,u,m}){
     const n=intro?2**(k+1):m.n,d=!intro&&m.dense,w=560/n;
     return axes()+seq(n).map(j=>{
       const x=132+w*j,low=!d&&j>=n/2,high=d||j>=n/2-1;
       return (high?panel(x,120,w-2,230,low?aqua:amber,low?glass:'@brass',1)+(!low?line([x+4,333],[x+w-6,137],navy,3,'6 8'):''):'')+
         line([x,low?120:350],[x+w-2,low?120:350],white,4);
     }).join('')+(intro?line([132+560*u,87],[132+560*u,359],white,4):'')+
       label(400,426,n+' strips · dashed gap');
   }
 });
 const scaleRule=i=>Q(i,'Why does a uniform error bound control the integral error?',
   'Integrate the absolute error and bound it by height times interval length.','Errors at opposite ends must cancel.','Only the last value contributes.',
   'For integrable functions on a finite interval, the magnitude of the integral difference is at most the integral of their absolute difference.','Use a rectangle covering every possible absolute error.');
 function integral(i,rev){
   const a=i+2,d=1+i%4,s=5+i%6,mid=a*s,r=a*d;
   return story(`A recorder estimates a total of ${mid} litres over ${a} hours. Its error in rate has magnitude at most ${d} L/h at every instant. Rates are Riemann integrable.${rev?' An independent instrument narrows the true total to ['+(mid-1)+', '+(mid+r+1)+'] litres.':''}`,
     N('Lowest compatible total?',rev?mid-1:mid-r,'L','Subtract the integrated error allowance, then enforce any additional lower bound.','Use the stronger lower bound.'),
     N('Highest compatible total?',mid+r,'L','Add the integrated allowance, then check any other upper bound.','Only values satisfying every instrument are possible.'),scaleRule(i));
 }
 city(53,{
   title:'An envelope for the flow',goal:'Translate a uniform pointwise error into a guaranteed integral bracket.',
   prediction:Q(0,'Can same-sign rate errors accumulate across an entire interval?','Yes','Never','Only if the rate is zero',
      'A constant offset adds its height times duration to total error.','Try a constant positive offset.'),
   reason:scaleRule(1),
   controls:[range('hours','Duration',[2,4,6]),sel('width','Rate error bound',['1 L/h','2 L/h'])],
   trials:[T('Record four hours with unit error.',{hours:1,width:0}),T('Allow twice the rate error.',{hours:1,width:1}),T('Keep this bound for six hours.',{hours:2,width:1})],
   experiment(v){
     const t=2+2*(v.hours||0),b=1+(v.width||0);
     return lab({t,b},[['Recorded rate','5 L/h'],['Recorded volume',5*t+' L'],['Possible volume',(5-b)*t+' to '+(5+b)*t+' L'],['Maximum absolute error',b*t+' L']],
       'Change duration and error height separately.','Over t hours with absolute rate error at most b, the absolute integrated error is at most bt. Constant errors of either sign show both limits are possible here. Assume Riemann integrable rates.');},
   guide:[N('Over six hours at most 2 L/h error, what volume error bound follows?',12,'L','Six times two gives twelve.','Account for all hours.')],
   transfer:i=>integral(i,false),advanced:i=>integral(i,true),
   paint({intro,k,u,m}){
     const t=intro?2+k+u:m.t,b=intro?1:m.b;
     return axes()+band(125,198-31*b,89*t,62*b)+line([125,198],[125+89*t,198],amber,6)+
       label(400,70,'Rate',aqua)+label(400,425,intro?'Duration':t+' hours');
   }
 });
 const derivativeRule=i=>Q(i,'What justifies the error estimate inside each interval?',
   'The mean value theorem bounds change by the derivative bound times distance.','All errors have the same sign.','A smooth function equals its tangent everywhere.',
   'Apply the mean value theorem between a sample and any other point in its interval. Integrate that bound and sum.','Start with a bound for a single sample.');
 function quadrature(i,rev){
   const a=2+i,d=2+i%4,t=1+i%3,c=rev?4:2;
   return story(`A differentiable rate on [0, ${d}] has |f′| ≤ ${a}. Use n equal intervals and sample ${rev?'at each midpoint':'at each left endpoint'}. Integrating the distance bound gives ${a} times the squared interval width divided by ${c} per interval.`,
     N('Least positive n certified for total error at most '+t+'?',Math.ceil(a*d*d/(c*t)),'intervals',
       'Sum n copies of the per-interval bound and substitute width '+d+'/n. Round the required count upward, allowing equality.','Multiply local error by the number of intervals.'),
     rev?Q(i,'Why is the midpoint constant smaller?', 'The distance graph consists of two half-width triangles.','All derivatives vanish at midpoints.','Midpoint sampling is exact for every differentiable rate.',
       'The integral of distance to the midpoint is half that for distance to one end.','Split at the sample location.'):
       Q(i,'What happens to this bound when n doubles?', 'It halves.','It falls to one quarter.','It stays fixed.',
         'Each local bound quarters but there are twice as many intervals.','Track both the width and number of terms.'),derivativeRule(i));
 }
 city(54,{
   title:'A certified sample count',goal:'Derive a finite integration error bound from a slope limit and defend the choice of sample location.',
   prediction:Q(0,'Can a slope limit control drift from a sampled value?','Yes','No','Only for constant functions',
     'A bound on the derivative limits change over a specified distance.','Apply the mean value theorem.'),
   reason:derivativeRule(2),
   controls:[range('n','Equal intervals',[2,4,8,16]),sel('rule','Sample location',['Left end','Midpoint'])],
   trials:[T('Use four left samples.',{n:1,rule:0}),T('Move them to the midpoints.',{n:1,rule:1}),T('Double the midpoint samples.',{n:2,rule:1})],
   experiment(v){const n=2**(1+(v.n||0)),mid=!!v.rule,m=mid?4:2,w=4/n;
     return lab({n,mid},[['Duration','4 h'],['|f′| at most','2 L/h²'],['Strip width',w+' h'],['One strip bound',2*w*w/m+' L'],['Total bound',n*2*w*w/m+' L']],
       'Compare the two triangular error envelopes.','Assume a differentiable rate. Inside a strip of width w, absolute rate error is at most twice distance from the sample. Its integral is at most 2w²/2 for a left sample and 2w²/4 for a midpoint. Add the strip bounds.');
   },
   guide:[N('At four intervals, what is the total midpoint bound?',2,'L','Each unit strip contributes at most half a liter.','Multiply the per-strip bound by four.')],
   transfer:i=>quadrature(i,false),advanced:i=>quadrature(i,true),
   paint({intro,k,u,m}){
     const n=intro?2**(k+1):m.n,mid=intro?k>1:m.mid,w=548/n;
     return axes()+seq(n).map(i=>{const x=135+w*i,y=353,h=420/n;
       return (mid?region([[x,y],[x,y-h/2],[x+w/2,y]])+region([[x+w/2,y],[x+w,y-h/2],[x+w,y]]):
         region([[x,y],[x+w,y-h],[x+w,y]]))+mark([x+(mid?w/2:0),y]);}).join('')+
         (intro?line([135+u*548,87],[135+u*548,357],white,4):'')+label(400,63,'Absolute rate error')+label(400,430,mid?'Midpoints':'Left endpoints',amber);
   }
 });
 // 6. The order of "for each x" and "eventually" controls what is proved.
 const seriesRule=i=>Q(i,'If the terms of a series tend to zero, what follows?',
   'That necessary condition alone cannot decide convergence.','The series converges.','The partial sums must tend to zero.',
   'The harmonic series diverges even though its terms vanish. A series converges when its sequence of partial sums converges.','Separate a single term from the cumulative sum.');
 function series(i,rev){
   const a=i+2,p=i%2?1:2,b=2+i%4;
   return story(rev?`Test the infinite series with terms (−1)ⁿ ${a}/n^${p}, starting at n = 1. Magnitudes decrease to zero.`:
     `Compare the positive series with terms ${a}/n^${p} to the p-series. Begin at n = 1.`,
     N('Magnitude of the term at n = '+b+' times '+b+' squared?',a*b**(2-p),'units',
       'Substitute the index, take the magnitude, then apply the stated multiplier.','A squared denominator cancels the full multiplier.'),
     rev?Q(i,'Classify convergence.',p===1?'Conditional':'Absolute',p===1?'Absolute':'Conditional','Divergent',
       'The alternating test gives convergence. Absolute convergence also requires the positive p-series to converge, which needs p > 1.','Test the series of magnitudes separately.'):
       check(i,'Do its partial sums converge?',p>1,'Positive p-series converge precisely for p > 1. A fixed positive factor does not change convergence.','Compare the exponent with one.'),seriesRule(i));
 }
 city(61,{
   title:'Pulses that keep adding',goal:'Separate necessary term decay from convergence of partial sums and classify alternating examples.',
   prediction:Q(1,'Must all smaller and smaller positive pulses add to a finite total?','No','Yes','Only if the first is small',
     'The harmonic series adds a fixed minimum in each doubling block.','Compare blocks, not individual terms.'),
   reason:seriesRule(1),
   controls:[range('n','Partial sum length',[4,8,16,32]),sel('power','Pulse magnitude',['1/n','1/n²']),sel('sign','Signs',['Positive','Alternate, first positive'])],
   trials:[T('Collect sixteen positive harmonic pulses.',{n:2,power:0,sign:0}),T('Square the denominator.',{n:2,power:1,sign:0}),T('Alternate the harmonic pulses.',{n:2,power:0,sign:1})],
   experiment(v){
     const n=2**(2+(v.n||0)),p=1+(v.power||0),alt=!!v.sign;
     let s=0;const sums=seq(n).map(i=>s+=(alt&&i%2?-1:1)/(i+1)**p);
     return lab({n,p,alt,sums},[['Last magnitude',fmt(1/n**p)],['Partial sum',fmt(s)],['Classification',p===2?'Absolute convergence':alt?'Conditional convergence':'Divergence']],
       'Compare both signs and exponents. Displayed sums round to four decimals.','For 1/n each block from m + 1 to 2m contributes at least 1/2. For 1/n² the p-series test gives convergence. Alternating decreasing magnitudes tending to zero give convergence, but absolute convergence tests their positive sum separately.');
   },
   guide:[Q(1,'What proves the harmonic partial sums cannot settle?', 'Each doubling block adds at least one half.','Every term is below two.','The first ten terms have a finite sum.',
     'The same minimum contribution repeats over infinitely many disjoint doubling blocks.','Compare each term with the final term of its block.')],
   transfer:i=>series(i,false),advanced:i=>series(i,true),
   paint({intro,k,u,m}){
     const n=intro?10+k*4:m.n,v=intro?seq(n).map((_,i)=>seq(i+1).reduce((s,j)=>s+1/(j+1),0)):m.sums;
     const pt=(x,j)=>[133+j*548/(n-1),352-x*64];
     return axes()+graph(v.map(pt))+v.map((x,j)=>circle(pt(x,j),5,aqua,aqua)).join('')+
       (intro?pulse(pt(v[n-1],n-1),u):mark(pt(v[n-1],n-1)))+label(400,416,intro?'Cumulative pulses':m.alt?'Alternating sum':'Positive sum');
   }
 });
 const continuityRule=i=>Q(i,'Why can continuous functions have a discontinuous pointwise limit?',
   'Each point may need a different settling time.','Limits must reverse all inequalities.','The approximating functions must contain jumps.',
   'Uniform convergence would preserve continuity. Pointwise convergence fixes the sensor before choosing its deadline.','Check behavior near a boundary that depends on n.');
 function exponent(i,rev){
   const k=2+i%5,a=(i+3)*(rev?k:1);
   return story(rev?`On [0, 1], set fₙ(x) = ${a}xⁿ. A moving sensor follows xₙ = (1/${k})^(1/n). Each xₙ < 1.`:
     `On [0, 1], set fₙ(x) = ${a}xⁿ. Compare the fixed sensor at (${k} − 1)/${k} and the endpoint 1.`,
     rev?N('Find the constant value of fₙ(xₙ).',a/k,'units','Raising xₙ to power n leaves the fixed fraction.','Simplify the inner power first.'):
       N('Limit at the fixed interior sensor?',0,'units','Every fixed base between zero and one has powers tending to zero.','Compare a geometric sequence.'),
     N('Limit at x = 1?',a,'units','The endpoint always gives one before multiplication by the gain.','Evaluate the base exactly.'),
     rev?Q(i,'Does this moving reading disprove pointwise convergence?', 'No, a pointwise test holds x fixed.','Yes, any moving point is a pointwise test.','Only if the moving sensor reaches one.',
       'It disproves uniform convergence to the pointwise limit, because the moving point always has limiting function value zero but the observed gap stays positive.','Separate a fixed point from a changing one.'):continuityRule(i));
 }
 const powers=(n,sensor,end=1,limit=false)=>{
   const x=v=>124+550*v,y=v=>352-250*v;
   return axes()+path(120,v=>[x(v),y(v**n)])+
     (end<1?fade(panel(x(end),78,550*(1-end),276,edge,navy,0),.86)+line([x(end),87],[x(end),352],white,4,'6 6'):'')+
     (limit?line([x(0),y(0)],[x(1),y(0)],rose,5,'8 6')+dot([x(1),y(0)],false,rose)+point([x(1),y(1)],rose):'')+
     line([x(sensor),y(0)],[x(sensor),y(sensor**n)],amber,4,'6 7')+mark([x(sensor),y(sensor**n)])+label(124,403,'0')+label(674,403,'1');
 };
 city(62,{
   title:'The final sensor',goal:'Determine the pointwise limit of powers and explain the endpoint discontinuity.',
   prediction:Q(0,'For a fixed 0 < x < 1, where do successive powers go?','Zero','One','They stay at x.',
     'Repeated multiplication by a fixed factor below one drives the values to zero.','Use the geometric sequence rule.'),
   reason:continuityRule(2),
   controls:[range('power','Exponent n',[1,2,4,8,16]),sel('sensor','Fixed sensor x',['0.5','0.9','1']),sel('limit','Overlay',['Curve alone','Pointwise limit'])],
   trials:[T('Inspect 0.9 at exponent sixteen.',{power:4,sensor:1,limit:0}),T('Keep the exponent and sample one.',{power:4,sensor:2,limit:0}),T('Show the limit at the endpoint.',{power:4,sensor:2,limit:1})],
   experiment(v){
     const n=2**(v.power||0),x=[.5,.9,1][v.sensor||0],limit=!!v.limit;
     return lab({n,x,limit},[['Signal','xⁿ on [0, 1]'],['Fixed x',x],['Current value',Number((x**n).toFixed(7))],['Limit at this x',x===1?1:0],['Limit continuous at 1','No']],
       'Fix a sensor before increasing n. Values round to seven decimals.','For each x below one the powers tend to zero. At one every power equals one. The limiting function jumps at one even though every power is continuous. This is pointwise convergence.');
   },
   guide:[N('What is the limiting value of (0.9)ⁿ?',0,'units','The base is a fixed number below one.','Use a fixed sensor.'),continuityRule(1)],
   transfer:i=>exponent(i,false),advanced:i=>exponent(i,true),
   paint({intro,k,u,m}){
     const n=intro?2**(k+u):m.n,x=intro?[.5,.75,1,.9][k]:m.x;
     return powers(n,x,1,!intro&&m.limit)+label(400,421,intro?'Powers':'n = '+n+'  ·  x = '+x,amber);
   }
 });
 const uniformLimit=i=>Q(i,'What proves uniform convergence to the proposed limit?',
   'The supremum of absolute errors over the domain tends to zero.','Every plotted sensor eventually passes.','At least one sensor passes at every step.',
   'One N must cover all x simultaneously for each ε > 0. A supremum need not be attained.','Test the largest possible error, including boundary approaches.');
 function uniformCase(i,rev){
   const a=i+2,d=2+i%5;
   return story(rev?`For fₙ(x) = ${a}xⁿ on [0, 1), let xₙ = (1/${d})^(1/n). The pointwise limit is zero.`:
     `For fₙ(x) = xⁿ on [0, 1/${d}], require error strictly below 1/${d}^${a} from the zero limit.`,
     rev?N('What is the supremum error at each n?',a,'units','Values approach the gain as x tends to one from below. They do not reach it.','The least upper bound can be outside the range.'):
       N('What is the least common cutoff N?',a+1,'index','The largest base gives the slowest decay. Strict comparison needs the exponent to exceed the target exponent.','Test the right endpoint first.'),
     check(i,'Is convergence uniform on this domain?',!rev,rev?'The supremum is fixed and the moving point also has a positive constant error.':'The endpoint gives a geometric bound tending to zero for every sensor.','Find one error bound for all x.'),uniformLimit(i));
 }
 city(63,{
   title:'A common deadline',goal:'Compare pointwise and uniform convergence and use a moving witness to disprove a uniform bound.',
   prediction:Q(0,'Does removing the point one alone make xⁿ converge uniformly to zero on [0, 1)?','No','Yes','Only for even powers',
     'For each n one can still approach one arbitrarily closely.','Take a supremum over the remaining points.'),
   reason:uniformLimit(1),
   controls:[range('power','Exponent n',[1,2,4,8,16]),sel('domain','Sensors',['[0, 1)','[0, 1/2]'])],
   trials:[T('Increase n to eight on the half-open interval.',{power:3,domain:0}),T('Remove all sensors above one half.',{power:3,domain:1}),T('Double the exponent again.',{power:4,domain:1})],
   experiment(v){const n=2**(v.power||0),short=!!v.domain,s=short?.5:.5**(1/n);
     return lab({n,short,s},[['Limit on this domain','0'],['Test location',fmt(s)],['Exact test value',short?'1/'+2**n:'1/2'],['Supremum error',short?'1/'+2**n:'1, not attained'],['Uniform',yesNo(short)]],
       'Compare a moving witness with a fixed right endpoint. Positions round to four decimals.','For the half-open domain, xₙ = (1/2)^(1/n) always gives error 1/2. On the shorter closed interval every error is at most (1/2)ⁿ, a bound independent of position.');
   },
   guide:[N('At n = 4, what is the largest error on [0, 1/2]?',.0625,'units','The largest base gives one sixteenth.','Use the included endpoint.')],
   transfer:i=>uniformCase(i,false),advanced:i=>uniformCase(i,true),
   paint({intro,k,u,m}){
     const n=intro?2**(k+u):m.n,short=intro?k>1:m.short,d=short?.5:1,x=short?.5:.5**(1/n);
     return powers(n,x,d)+(!short?dot([674,102],false,rose):'')+
       label(400,422,(short?'[0, 1/2]':'[0, 1)')+(!intro?' · n = '+n:''),amber);
   }
 });
 const exchangeRule=i=>Q(i,'Which condition suffices to pass a limit through these finite-interval Riemann integrals?',
   'Uniform convergence of the integrable functions.','Pointwise convergence alone.','Each function has a finite maximum.',
   'On a bounded closed interval uniform convergence preserves Riemann integrability. Integral error is at most interval length times supremum error.','Seek a single error bound for every point.');
 function exchange(i,rev){
   const a=2+i,n=3+i%5,k=1+i%3,scaled=!!(i%2);
   return story(rev?`On [0, ${k}], continuous functions satisfy |fₙ(x) − f(x)| ≤ ${a}/n for every x. A critic says even this estimate cannot justify exchanging the limit and integral. Require integral error strictly below 1/${n}.`:
     `For n ≥ 2, continuous triangular pulses on [0, 1] run from 0 to 2/n, peaking at 1/n with height ${a}${scaled?'/n':'n'}. They are zero elsewhere and vanish at both ends of the base.`,
     rev?N('First N certified by the integrated uniform bound?',a*k*n+1,'index','Multiply the maximum function error by the interval length and solve the strict inequality.','Account for the whole interval.'):
       N('Limit of the pulse integrals?',scaled?0:a,'units','Each area is one half times 2/n times the height. Check how the height scales.','Simplify the triangular area before taking the limit.'),
     rev?Q(i,'How should the crew respond?', 'The estimate gives uniform convergence, which suffices.','The bound depends on n, so no limit is possible.','Only pointwise information is available.',
       'Given ε > 0 a single sufficiently large N works at all x. The bounded interval makes the integral estimate useful.','Look for dependence on location.'):
       check(i,'Does integrating the pointwise limit give the same result?',scaled,'For every fixed x > 0 the pulse eventually lies to the left. At x = 0 it is always zero. Compare the resulting zero integral to the limit of the pulse areas.','A moving peak is not a fixed sensor.'),
     exchangeRule(i));
 }
 city(64,{
   title:'The vanishing pulse',goal:'Defend or reject an exchange of a limit and an integral with explicit counterexamples.',
   prediction:Q(1,'Does a pointwise limit of zero force the integrals to tend to zero?','No','Yes','Only if the plots are smooth',
      'A shrinking support can retain area when the height increases.','Compare width and height together.'),
   reason:exchangeRule(0),
   controls:[range('n','Pulse index',[2,4,8,16]),sel('gain','Peak height',['n','1/n'])],
   trials:[T('Narrow the growing pulse at n = 8.',{n:2,gain:0}),T('Use decaying height at the same index.',{n:2,gain:1}),T('Double the index with decaying height.',{n:3,gain:1})],
   experiment(v){const n=2**(1+(v.n||0)),small=!!v.gain,h=small?1/n:n;
     return lab({n,h},[['Base width',2/n],['Peak at',1/n],['Peak height',h],['Integral',h/n],['Pointwise limit','Zero everywhere'],['Uniform convergence',yesNo(small)]],
       'Compare the area of pulses with identical widths. The vertical scale follows the peak.','On [0, 1] a continuous triangular pulse starts at zero, peaks at 1/n and ends at 2/n. Every fixed positive x eventually lies outside. The origin stays zero. Area is height divided by n, so height n keeps area one. Height 1/n gives uniform decay and area 1/n².');
   },
   guide:[N('If the height is eight and the base is 1/4, what is the area?',1,'unit','One half times eight times a quarter is one.','Use a triangle, not a rectangle.'),exchangeRule(1)],
   transfer:i=>exchange(i,false),advanced:i=>exchange(i,true),
   paint({intro,k,u,m}){
     const n=intro?2**(1+(k+u)*.75):m.n,h=intro?n:m.h,x=v=>125+555*v;
     return axes(125,348)+region([[125,348],[x(1/n),119],[x(2/n),348]],aqua)+mark([x(1/n),119])+
       label(400,65,intro?'Moving peak':'Peak · '+h,amber)+label(125,409,'0')+label(680,409,'1')+label(400,427,'Scaled height');
   }
 });
})(typeof window==='undefined'?globalThis:window);
