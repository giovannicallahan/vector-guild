/* Biochemistry • A fictional cell atlas. Each mission is a deterministic
   transform of its indexed controls and playback clock. No remote data. */
(function(w){
 'use strict';
 const bank=w.PlanetLessons=w.PlanetLessons||{};
 const round=x=>Number.isSafeInteger(x)&&x>=0?x%100003:0;
 const fix=n=>String(+n.toFixed(4)).replace('-','−');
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
 const Cyan='#8ce4c8',Gold='#ffca7c',White='#eef9ff',Gray='#91acc9',Rose='#ffa095';
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
 const rect=(x,y,width,height,fill,rx=7,stroke='none',sw=2)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const line=(x,y,u,v,color=Gray,sw=4,dash='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const dot=(x,y,r,color=Cyan,rim='none',sw=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${rim}" stroke-width="${sw}"/>`;
 const poly=(pts,fill,stroke='none',sw=2)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
 const curve=(pts,col=Cyan,width=6,dash='')=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const txt=(x,y,value,color=White,size=34)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}">${esc(value)}</text>`;
 const many=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const diamond=(x,y,s,col)=>poly([[x,y-s],[x+s,y],[x,y+s],[x-s,y]],col,'#142138',2);
 const beacon=(x,y,c=Cyan)=>dot(x,y,19,'none',c,2)+dot(x,y,10,c,'#061628',3)+dot(x-2,y-3,3,'white');
 const panel=(x,y,w,h)=>rect(x,y+5,w,h,'#041021',21)+rect(x,y,w,h,'#0c2037',21,'#38546f',3);
 function frame(key,title,bottom,body,f){
   const id='bioc'+key+f.beat+(f.intro?'i':'w');
   return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 800 450" font-family="system-ui,sans-serif" font-weight="650" aria-hidden="true">
     <defs><radialGradient id="${id}n" cx=".47" cy=".45" r=".73"><stop stop-color="#284d50"/><stop offset=".62" stop-color="#172035"/><stop offset="1" stop-color="#050914"/></radialGradient>
     <linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#bdced7"/><stop offset=".18" stop-color="#688796"/><stop offset=".55" stop-color="#29415b"/><stop offset="1" stop-color="#0b1729"/></linearGradient></defs>
     ${rect(0,0,800,450,'url(#'+id+'n)',0)}
     ${many(46,i=>dot((i*137+17)%800,65+(i*i*31+17*i)%300,i%5===0?1.8:.9,'#d0eaff73'))}
     ${many(9,i=>line(400+(i-4)*54,300,400+(i-4)*136,405,'#426a6748',2))}
     ${line(0,359,800,359,'#60789939',2)}
     ${body.replaceAll('@metal','url(#'+id+'m)')}
     ${rect(0,0,800,63,'#031125db',0)}${txt(400,43,title,White,36)}
     ${rect(0,385,800,65,'#041022ea',0)}${txt(400,429,bottom,Gold,34)}
   </svg>`;
 }

 function grid(xmax,ymax,xmin=0,ymin=0){
   const X=x=>112+563*(x-xmin)/(xmax-xmin),Y=y=>321-209*(y-ymin)/(ymax-ymin);
   const pos=(x,y)=>[X(x),Y(y)],trace=(pts,col,width,dash)=>curve(pts.map(p=>pos(...p)),col,width,dash);
   const mark=(x,y,col=Cyan,shape='dot')=>shape==='box'?rect(X(x)-10,Y(y)-10,20,20,col,1,'#051529',3):
     shape==='open'?dot(X(x),Y(y),12,'#081527',col,5):dot(X(x),Y(y),11,col,'#051529',3);
   const chart=panel(29,74,742,297)+
     many(6,i=>line(112+i*112.6,112,112+i*112.6,321,'#344e65',2)+line(112,112+i*41.8,675,112+i*41.8,'#344e65',2))+
     (xmin<=0&&xmax>=0?line(X(0),102,X(0),325,Gray,3):'')+(ymin<=0&&ymax>=0?line(108,Y(0),683,Y(0),Gray,3):'')+
     txt(72,120,fix(ymax),Gray,28)+txt(72,329,fix(ymin),Gray,28)+txt(112,357,fix(xmin),Gray,28)+txt(675,357,xmax,Gray,28);
   return {X,Y,pos,trace,mark,chart};
 }

 const seq=(n,fn)=>Array.from({length:n},(_,j)=>fn(j));

 const opts=(seed,ask,list,why,clue)=>pick(seed,ask,...list.split('|'),why,clue);
 function lesson(tag,m){
   const id='U03-P06-C0'+tag[0]+'-'+(tag[1]==='4'?'CAP':'T0'+tag[1]);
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
   bank[id]={...lesson,id,city:id,controls:channels,subject:'Biochemistry',experiment,draw,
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
 const shade=(x,y,r,c=Cyan)=>dot(x,y,r,Deep,c,3)+dot(x-1,y-1,.9*r,c+'8c')+dot(x-.14*r,y-.17*r,.7*r,c+'9a')+dot(x-.37*r,y-.47*r,.26*r,White+'b8');
 const tag=(x,y,value,c=Cyan)=>txt(x,y,value,c,30);
 const droplet=(x,y,r=30)=>shade(x,y,r,Cyan)+dot(x-1.18*r,y-.9*r,.51*r,White,Deep,2)+dot(x+1.18*r,y-.9*r,.51*r,White,Deep,2);
 const choice=(i,ask,key,wrong,why,clue)=>pick(i,ask,key,...wrong.split('|'),why,clue);
 const intro=(s,t,u)=>s.intro?t:u;
 const times=(count,one,many)=>count+' '+(count===1?one:many);
 const flag=(x,y,on,col=Gold)=>on?diamond(x,y,16,col):dot(x,y,12,'none',Gray,3);
 const run=(tag,m)=>lesson(String(tag),{...m,lines:speech[tag].split('|'),guide:[m.guide],trials:m.trials.map(([a,b,label])=>probe(label,a,b))});
 const state=(a,b,rows,note,task,details={})=>result({a,b,...details},rows,note,task);

 const speech={
  11:'Water has a bent molecular shape.|Oxygen pulls harder on shared electrons.|Each bond has a polar direction.|Do the two pulls cancel?',
  12:'A water molecule has two hydrogens.|Nearby oxygen can attract a hydrogen.|Watch the dotted contact between molecules.|Which bonds stay inside each molecule?',
  13:'Two acidity records start together here.|Both face the same small disturbance.|One trace barely changes at first.|Can that protection last forever?',
  14:'Three intervals divide this acidity graph.|The vertical scale stays the same.|Compare the size of each change.|Where does the curve stay steadiest?',
  21:'Look around this stylized sugar ring.|Find the groups that face water.|Some are hidden by a neighbor.|Which sites can water still reach?',
  22:'Two shapes float beside the water.|One has a distinct polar head.|Long tails favor the other side.|Which shape has two different regions?',
  23:'Each bead represents one amino acid residue.|Follow the backbone from the left.|Side groups hang from individual beads.|What changes when the whole chain turns?',
  24:'These patches share a similar outline.|Look closely at the exposed groups.|Water approaches from the open side.|Which evidence suggests a possible contact?',
  31:'A line traces one continuous backbone.|Short sections form repeating shapes.|The whole chain can fold further.|Where does a second chain appear?',
  32:'Look at the gap between these groups.|The symbols show their charge signs.|Some neighbors attract across that gap.|Is a permanent link required?',
  33:'Two arms meet at a hinge.|Watch their tips as it opens.|The same pieces remain connected throughout.|What changes while each arm stays rigid?',
  34:'A molecular gate has two shapes.|Watch the gap in each view.|A small marker sometimes appears nearby.|Does its presence explain every opening?',
  41:'Water borders both sides of this sheet.|The heads face those watery regions.|Tails meet inside the narrow middle.|Where would a polar marker sit?',
  42:'Two rooms contain identical neutral particles.|Their volumes can differ in this drawing.|Compare equal portions of each room.|Which side is more crowded?',
  43:'Two shapes share a dividing wall.|Only some paths admit each shape.|Follow their crossings in both directions.|Can movement continue without net transfer?',
  44:'Two neutral solutes face one boundary.|Each has its own concentration difference.|The open paths also differ here.|Which way could each solute drift?',
  51:'These levels mark available free energy.|Trace the change along each arrow.|One part can support another.|How does the whole change compare?',
  52:'A carrier returns in two states.|Follow its outline around the circuit.|A spark marks available energy here.|Does the carrier itself disappear?',
  53:'One material enters a branching map.|Each exit records where it went.|Another arrow loops back inside.|Does that loop count as fresh input?',
  54:'Round markers stand for material here.|Gold flashes track a separate energy budget.|Trace useful work and heat leaving.|What must each account explain?',
  61:'An indicator rises above its usual level.|Follow the response around the loop.|Check which direction the response pushes.|Does it oppose the original change?',
  62:'The pool looks unchanged between frames.|Watch the markers at both edges.|Some leave while others take their places.|What could a single snapshot miss?',
  63:'Two records agree at the endpoints.|A hidden moment lies between them.|Reveal the middle of each trace.|What could the earlier evidence establish?',
  64:'Two pools hold equal amounts throughout.|Some markers carry their original outlines.|Look for arrivals behind the steady totals.|Which pool keeps its original members?'
 };


 // Water. All records below are supplied illustrations.
 function water(x,y,angle,show){
   const a=angle*.5*Math.PI/180,dx=Math.sin(a)*122,dy=Math.cos(a)*122;
   return [-1,1].map(k=>line(x,y,x+k*dx,y-dy,Gray,15)+shade(x+k*dx,y-dy,33,White)+(show?tag(x+k*dx,y-dy+10,'δ+',Deep):'')).join('')+
     shade(x,y,44,Rose)+(show?tag(x,y+11,'δ−',Deep):'');
 }
 const dipoles=(i,rev)=>{
   const n=i+3,d=1+i%3,N=2*n+d;
   return specimen(rev?'A diagram has '+N+' identical polar arrows. Opposite arrows cancel in pairs. The remaining signal points right with strength '+times(d,'arrow unit','arrow units')+'.':
    'Of '+N+' identical polar arrows, '+n+' point left. All others point right. One left and one right cancel.',
    number(rev?'How many arrows face left?':'How many rightward units remain?',rev?n:d,'arrows',
      'Remove the excess before sharing the balance equally between directions, or subtract the two directional counts to find the excess.','Each canceled pair has two members.'),
    rev?opts(i,'If every arrow turns through half a turn, what happens to a nonzero sum?','It reverses with the same magnitude.|It stays in the original direction.|It always vanishes.','The opposite pairs still cancel and every excess arrow reverses.','Track only the unmatched arrows.'):opts(i,'What would a zero sum establish?','The combined arrows cancel.|The separate molecules lost all polarity.|Every molecule became an ion.','Vector cancellation can hide individual molecular dipoles.','Separate individual arrows from the combined reading.'));
 };
 run(11,{
   title:'Do the pulls cancel?',goal:'Distinguish molecular polarity from net electric charge using the geometry of water.',
   prediction:opts(0,'Could a molecule with no net charge still have a positive side and a negative side?','Yes, its charge distribution can be uneven.|No, neutrality fixes every local charge.|Only if it loses its oxygen.','The partial charges sum to zero and can still be separated in space.','Think of two opposite charges at different positions.'),
   reason:opts(1,'Why do the two O–H bond polarities reinforce along the middle of water’s bent shape?','Their components along that direction point the same way.|The molecule is a straight line.|The oxygen and hydrogens are identical.','Oxygen attracts the shared electrons more strongly. The two components across the molecule cancel.','Trace each arrow toward oxygen.'),
   controls:[['Geometry',['Bent water','Linear comparison']],['Layer',['Atoms','Partial charges','Pull arrows']]],
   trials:[[0,1,'Reveal partial charges on water.'],[0,2,'Show the pull arrows.'],[1,2,'Check a hypothetical straight comparison.']],
   film:[[0,0],[0,1],[1,2],[0,2]],
   observe(a,b){
     const angle=a?180:104.5;
     return state(a,b,[['Bond angle',angle+'°'],['Total charge','Neutral'],['Relative polarity',a?'Cancels':'Toward oxygen side']],
       'The bent diagram represents water. The straight one is a hypothetical equal-bond comparison. δ marks partial charge. Each chemistry arrow here points toward the more electron-attracting end. The arrows indicate pull direction. They do not show an electron path.',
       'Check whether neutral molecules must lack a polar direction.',{angle});
   },
   paint({angle,a,b},s){
     const dx=122*Math.sin(angle*Math.PI/360),dy=122*Math.cos(angle*Math.PI/360);
     return [a?'Linear comparison':'Water · bent geometry',intro(s,'Compare the two sides',['Oxygen and hydrogen','Partial charges','Electron pull'][b]),
       water(400,236,angle,b===1)+(b===2?[-1,1].map(k=>arrow(400+k*dx*1.45,252-1.45*dy,400+k*dx*.68,252-.68*dy,Gold)).join(''):'')+
       scan(213,341,374,s)];
   },
   guide:opts(1,'Two equally strong bond arrows point exactly opposite ways. What is their vector sum?','Zero.|Twice one arrow.|A new positive charge.','Opposite equal vectors cancel.','Compare the directions.'),
   transfer:i=>dipoles(i,false),advanced:i=>dipoles(i,true)
 });
 const contacts=(i,rev)=>{
   const k=2+i%4,n=i+4;
   return specimen(rev?'There are '+n+' intact water molecules and '+(2*n+k)+' links in a sketch. Every O–H bond is solid. All other links are dotted hydrogen bonds.':
     'A sketch contains '+n+' intact waters, each with two solid O–H links. There are also '+k+' dotted contacts between waters.',
     number(rev?'How many dotted contacts are shown?':'How many solid links lie within the molecules?',rev?k:2*n,'links','Each intact water accounts for two internal links. Dotted connections are counted separately.','Begin with the two hydrogens on each oxygen.'),
     rev?opts(i,'One dotted link changes partners. Which record identifies that change?','The identities of the two partners.|Only the number of solid lines.|Only the total atom count.','Changing a contact need not alter the total number of links.','Distinguish membership from count.'):opts(i,'What remains if only the dotted links disappear?','All water molecules stay intact.|Every oxygen loses its hydrogens.|All atoms vanish.','The dotted contacts connect separate molecules.','Check where each kind of connection begins and ends.'));
 };
 run(12,{
   title:'The dotted bridge',goal:'Tell an intermolecular hydrogen bond from a covalent O–H bond.',
   prediction:opts(2,'One water molecule briefly loses a hydrogen bond to its neighbor. Which change is required?','An intermolecular contact ends.|An O–H bond must break.|Each oxygen changes element.','A water molecule can change neighbors with its internal covalent bonds intact.','Inspect the two endpoints of the dotted link.'),
   reason:opts(0,'What can attract a hydrogen already bonded to oxygen toward a nearby water oxygen?','Partial positive and negative regions.|Two bare positive nuclei attracting.|An extra covalent bond is always required.','Water has polar O–H bonds. The hydrogen of one can interact with a lone-pair region of another oxygen.','Compare the charge signs.'),
   controls:[['Neighbors touching',[0,1,2]],['Trace',['Internal bonds','Between molecules']]],
   trials:[[0,0,'Inspect the separated molecules.'],[2,0,'Bring both neighbors into contact.'],[2,1,'Highlight the bridges.']],
   film:[[0,0],[1,1],[2,1],[2,0]],
   observe(a,b){return state(a,b,[['Waters',3],['Solid O–H bonds',6],['Dotted hydrogen bonds',a],['Highlighted count',b?a:6]],
     'A dotted hydrogen bond here joins an O-bound hydrogen to a neighboring oxygen. Six internal covalent bonds remain in these three waters. The projection shows contacts schematically and omits lone pairs and true distances.',
     'Compare solid and dotted links before and after contact.');},
   paint:({a,b},s)=>['Three water molecules',b?'Between neighbors':'Inside each molecule',
     many(3,j=>{
       const x=[119,400,681][j],slope=j===1?0:(j===0?1:-1),y=204+(j===1?0:((j===0?a>=1:a===2)?0:92));
       const end=[x+65*(slope||1),y+65*(slope?0:-1)],other=[x-16*slope-(!slope?65:0),y-64];
       return [end,other].map(p=>line(x,y,...p,b?Gray:Cyan,b?7:13)+shade(...p,17,White)).join('')+shade(x,y,31,Rose)+
         (slope&&y===204?line(x+slope*89,y,400-slope*40,y,b?Gold:Gray,b?7:4,'4 12'):'');
     })+scan(200,351,400,s,b?Gold:Cyan)],
   guide:number('How many solid O–H bonds do three intact water molecules contain?',6,'bonds','Each molecule contributes two.','Exclude dotted contacts.'),
   transfer:i=>contacts(i,false),advanced:i=>contacts(i,true)
 });
 function acidity(i,rev){
   const n=3+i%4,d=1+i%3,scale=i+2;
   return specimen(rev?'Two fictional readings have pH '+n+' and '+(n+d)+'. A display assigns '+scale+' activity marks to the higher-pH record. Each pH step represents a tenfold hydrogen ion activity ratio.':
    'A fictional record has pH '+n+' and '+(n+d)+'. Its lower-pH display shows '+(scale*10**d)+' hydrogen ion activity marks. Each pH step represents a tenfold activity ratio.',
    number(rev?'How many marks belong to the lower-pH record?':'How many marks belong to the higher-pH record?',rev?scale*10**d:scale,'marks',
      'Hydrogen ion activity increases tenfold for every whole unit downward on this scale.','Count the intervals between the readings.'),
    rev?opts(i,'Can one pair of pH readings alone establish which sample is better buffered?','No, compare changes under matched disturbances.|Yes, lower pH always means stronger buffering.|Yes, choose the reading nearest seven.','Buffering concerns resistance to a change. The pair describes two initial states.','Check what has actually changed.'):opts(i,'Which reading represents greater acidity?','The lower pH.|The higher pH.|Both represent equal acidity.','The pH scale runs opposite to hydrogen ion activity.','Check the direction of the logarithmic scale.'));
 }
 const paths=[[7,6,5,4,3],[7,6.9,6.8,6.4,5.4]];
 function trace(values,k,s){
   const p=grid(values.length-1,8,0,2);
   return p.chart+p.trace(values.map((v,j)=>[j,v]),Cyan)+many(values.length,j=>p.mark(j,values[j],j===k?Gold:Cyan,j===k?'box':'dot'))+
     line(p.X((values.length-1)*s.glide),113,p.X((values.length-1)*s.glide),322,Gold,3,'5 10');
 }
 run(13,{
   title:'When the traces separate',goal:'Recognize the range over which a buffer resists pH change.',
   prediction:opts(2,'Two pH records start together. Which suggests stronger buffering over the same disturbance?','The smaller absolute shift.|The larger absolute shift.|Always the one farther from neutral.','Resistance to change is judged by comparing shifts under matched disturbances.','Check both starting and ending values.'),
   reason:opts(1,'Why can a buffer eventually show a large shift?','The available buffering partners are limited.|Buffers lock pH forever.|Every pH change creates unlimited buffering partners.','A weak acid and its conjugate base can take up small disturbances within a limited range.','Finite partners have finite capacity.'),
   controls:[['Supplied record',['Plain','Buffered']],['Record index',[0,1,2,3,4]]],
   trials:[[0,2,'Read the plain trace at index two.'],[1,2,'Compare the buffered record there.'],[1,4,'Follow it to the last point.']],
   film:[[0,0],[0,2],[1,2],[1,4]],
   observe(a,b){const v=paths[a][b];return state(a,b,[['Start pH',7],['Selected pH',v],['Absolute shift',fix(7-v)],['Last step',b?fix(paths[a][b-1]-v):'No step yet']],
     'The records are invented and share the same horizontal disturbance scale. pH is minus the base-ten logarithm of hydrogen ion activity. A buffer limits a shift within a range. It need not keep pH at seven.',
     'Read pH vertically at matching indices. Check the final step separately.');},
   paint:({a,b},s)=>[a?'Buffered record':'Plain record','Index '+b+' · pH '+paths[a][b],trace(paths[a],b,s)],
   guide:opts(2,'Matched records move by 0.1 and 0.9 pH units. Which better resists this change?','The 0.1 shift.|The 0.9 shift.|The shifts are equivalent.','A smaller absolute shift indicates stronger buffering in this comparison.','Compare absolute differences.'),
   transfer:i=>acidity(i,false),advanced:i=>acidity(i,true)
 });
 const work=[[7,5.8,5.7,4.7],[7,6.9,5.7,4.7],[7,6,4.8,4.7]];
 function regions(i,rev){
   const j=i%3,k=i%4+1,step=i+5;
   const delta=[11,10,12];delta[j]=k;
   const records=delta.reduce((p,n)=>[...p,p.at(-1)-n],[70]);
   return specimen('A supplied graph records pH '+records.map(n=>n/10).join(', ')+' at horizontal positions '+[0,1,2,3].map(n=>n*step).join(', ')+'. Equal horizontal spans represent equal disturbances.'+
      (rev?' A second graph has a constant shift of 0.5 per span.':''),
     number(rev?'Which horizontal position ends the steadiest span?':'Which position begins the steadiest span?',(j+(rev?1:0))*step,'position','Use successive absolute differences and identify the endpoint requested.','Look for the smallest vertical change.'),
     rev?number('By how much does that smallest shift fall below the second graph’s shift?',(5-k)/10,'pH units','Subtract the minimum absolute pH change from 0.5.','Use changes over equal widths.'):
       opts(i,'Why are equal spans useful?','They let us compare response to equal disturbance.|They force equal pH changes.|They remove the need for a vertical scale.','A small response to the same disturbance indicates stability.','Check the horizontal axis.'));
 }
 run(14,{
   title:'Find the quiet stretch',goal:'Locate the most stable region of a pH trace without confusing stability with neutrality.',
   prediction:opts(1,'A pH graph crosses seven during a steep fall. Must this be its most stable region?','No, stability concerns the change over a span.|Yes, seven always means stable.|Yes, every crossing is a plateau.','A crossing fixes a value at a point. Stability requires comparing more than one point.','Read both ends of a span.'),
   reason:opts(0,'Which comparison locates the flattest stretch among equal intervals?','Smallest absolute pH change.|Highest starting pH.|Most data points on the page.','For equal horizontal widths, the smallest rise or fall has the smallest slope magnitude.','Ignore whether the trace rises or falls.'),
   controls:[['Record',['A','B','C']],['Interval',['0 to 1','1 to 2','2 to 3']]],
   trials:[[0,0,'Read the first interval of A.'],[0,1,'Compare its middle interval.'],[1,1,'Keep the interval and change records.']],
   film:[[1,0],[2,2],[0,0],[0,1]],
   observe(a,b){const p=work[a];return state(a,b,[['Four pH values',p.join(', ')],['Selected span',b+' to '+(b+1)],['Absolute change',fix(p[b]-p[b+1])]],
     'The horizontal spacing is identical throughout this fictional graph. Compare absolute pH changes over the chosen intervals. This record cannot establish behavior between sampled points.','Inspect all three spans of one record and look for the smallest change.');},
   paint:({a,b},s)=>['pH record '+'ABC'[a],b+' → '+(b+1)+' · selected span',trace(work[a],b+1,s)+line(112+563*b/3,328,112+563*(b+1)/3,328,Gold,8)],
   guide:number('Equal-spaced pH readings are 6.4, 6.3 and 5.8. Find the smallest absolute step.',.1,'pH units','The two step sizes are 0.1 and 0.5.','Subtract adjacent values.'),
   transfer:i=>regions(i,false),advanced:i=>regions(i,true)
 });


 // Molecular families. Shaped markers convey accessibility, not an atomistic model.
 const shape=(x,y,k,r=19)=>k===0?shade(x,y,r,Cyan):k===1?diamond(x,y,r,Gold):rect(x-r,y-r,2*r,2*r,Violet,6);
 function tail(x,y,len,dir=1){
   const pts=seq(len+1,j=>[x+(j?j%2?10:-10:0),y+dir*23*j]);
   return curve(pts,'#351c1e',15)+curve(pts,Gold,9);
 }
 function lipid(x,y,dir=1,head=true,len=4){
   return tail(x-8,y+dir*10,len,dir)+tail(x+14,y+dir*10,len,dir)+(head?shade(x,y,23):'');
 }
 function testPair(advanced,i,scene,task,key,unit,explain,hint,ask,choices,why,clue,follow){
   return specimen(scene,number(task,key,unit,explain,hint),advanced&&follow?opts(i+1,...follow):opts(i,ask,choices,why,clue));
 }
 function sites(i,rev){
   const n=i+3,d=1+i%3,k=5-d;
   return testPair(rev,i,rev?'A gallery shows '+n+' identical sugar diagrams with five OH marks each. Across them '+(n*k)+' are exposed.':
     'A gallery shows '+n+' sugar diagrams with five OH marks each. On each drawing a neighbor covers '+d+'.',
     rev?'How many sites are hidden on each copy?':'Find the total exposed sites.',rev?d:n*k,'sites',
     'In each diagram the exposed and hidden sites total five.','Use the same unit, either per copy or across the gallery.',
     'What can the exposed sites establish?','Potential contacts with water.|An exact count of water molecules permanently attached.|The total mass of the sugar.',
     'An OH group can interact with water if its orientation and surroundings permit.','A possible contact need not be occupied.',
     ['When the cover moves away, which property of that sugar must stay fixed?','Its covalent framework.|Its water contacts.|The view of every group.','The cover changes access in a fixed diagram.','Track what the cover actually does.']);
 }
 run(21,{
   title:'The edge of a sugar',goal:'Relate exposed hydroxyl groups on a carbohydrate to possible contacts with water.',
   prediction:opts(1,'A neighbor covers one hydroxyl group. What can change without changing the sugar’s bonds?','Water access to that group.|The number of carbon nuclei.|The identity of oxygen.','Exposure depends on the surroundings.','Look at the outer surface.'),
   reason:opts(0,'Why highlight OH groups?','Their polarity permits hydrogen bonding.|They turn all sugars into ions.|They consist only of carbon.','An oxygen bonded to hydrogen provides a polar interaction site.','Remember the two sides of water.'),
   controls:[['OH marks on a sketch',[3,4,5]],['Covered marks',[0,1,2]]],
   trials:[[2,0,'Inspect five groups.'],[2,2,'Cover two with the neighbor.'],[0,2,'Compare a sketch with three groups.']],
   film:[[0,0],[2,0],[2,2],[1,1]],
   observe:(a,b)=>state(a,b,[['Total OH marks',3+a],['Covered',b],['Accessible',3+a-b]],
     'This carbohydrate icon tracks selected OH groups around an outline. It omits most atoms. A cover blocks water access in the drawing without removing a group. Solubility also depends on the rest of the structure.','Compare the marked inventory with the accessible subset.'),
   paint:({a,b},s)=>{
     const pt=(j,r)=>[365+r*Math.cos(j*Math.PI/3),220+r*Math.sin(j*Math.PI/3)];
     return ['Carbohydrate · OH sites',intro(s,'A neighbor can cover a site',3+a-b+' accessible'),
       poly(seq(6,j=>pt(j,76)),Deep,Violet,11)+many(3+a,j=>line(...pt(j,76),...pt(j,128),Gray,7)+shade(...pt(j,131),24)+txt(...pt(j,131).map((n,z)=>n+9*z),'OH',Deep,28)+
         (j<b?dot(...pt(j,131),32,'#364566ef',Gray,3):''))+droplet(669-52*s.glide,208,32)];
   },
   guide:number('A sugar diagram shows four OH marks with one covered. How many remain accessible?',3,'sites','The hidden mark is still present.','Subtract covered marks.'),
   transfer:i=>sites(i,false),advanced:i=>sites(i,true)
 });
 function interfaceCase(i,rev){
   const n=i+2,k=i%3+1;
   return testPair(rev,i,rev?'An icon set contains '+n+' headless two-tail symbols and some two-tail symbols with one polar head. There are '+(2*(n+k))+' tails in total.':
     'A surface has '+n+' identical polar heads. Each stands for a molecule with two nonpolar tails. The number of two-tail symbols without a head is '+k+'.',
     rev?'How many symbols have polar heads?':'How many tails belong to all the symbols?',rev?k:2*(n+k),rev?'heads':'tails',
     'Each icon carries two tails, while only the mixed-polarity icons carry a head.','Group the tails in pairs.',
     'Which icon is amphipathic?','Polar head with nonpolar tails.|Nonpolar tails alone.|Any shape colored gold.',
     'Amphipathic means having both water-friendly and water-avoiding regions.','Look for two different regions in one molecule.',
     ['If the picture is turned upside down as one piece, which contacts change?','None from the page rotation alone.|All heads move into oil.|Every tail moves into water.','The boundary and molecules rotate together.','Distinguish rotating the page from moving an icon.']);
 }
 run(22,{
   title:'At the waterline',goal:'Distinguish lipids with polar and nonpolar regions from entirely nonpolar models.',
   prediction:opts(0,'What makes a lipid diagram amphipathic?','It contains polar and nonpolar regions.|It has two identical nonpolar regions.|It has a long name.','Both kinds of region occur in one molecule.','Check the head and the tails separately.'),
   reason:opts(1,'Which part of this mixed symbol tends to face water?','The polar head.|Only the hydrocarbon tails.|Neither region can meet water.','A polar head can interact more favorably with water than a nonpolar tail.','Inspect the partial charge pattern of water.'),
   controls:[['Symbol',['Nonpolar','Polar head and tails']],['Presentation',['Tails down','Tails up']]],
   trials:[[0,0,'Inspect the all-gold model.'],[1,0,'Find the head at the waterline.'],[1,1,'Invert the same symbol.']],
   film:[[0,1],[1,1],[0,0],[1,0]],
   observe:(a,b)=>state(a,b,[['Water side','Top'],['Symbol',a?'Mixed polarity':'Nonpolar'],['Tails face',b?'Water':'Oil'],['Head faces',a?b?'Oil':'Water':'No polar head']],
     'The diagram places water above oil to show the two sides of an interface. Their positions imply nothing about density. A head and two tails stand for a phospholipid. Inverting the outline changes its contacts and preserves its identity. This static model cannot establish how a real surface will arrange itself.','Compare the two possible poses of the mixed symbol.'),
   paint:({a,b},s)=>[a?'A polar head and tails':'Nonpolar symbol',b?'Tails toward water':'Tails toward oil',
     rect(65,83,670,128,'#174e64')+rect(65,211,670,147,'#5e3f2a')+tag(158,152,'Water')+tag(158,295,'Oil',Gold)+
     lipid(412,b?225:198,b?-1:1,a,4)+droplet(611-43*s.glide,151,24)],
   guide:opts(2,'Rotate a mixed lipid icon. Does it lose its polar region?','No, only its orientation changes.|Yes, the tail becomes a head.|Yes, the head is removed.','A rigid rotation preserves each region.','Track the head.'),
   transfer:i=>interfaceCase(i,false),advanced:i=>interfaceCase(i,true)
 });
 function backbone(i,rev){
   const n=i+5,k=i%3+2;
   return testPair(rev,i,rev?'An illustration has '+(n*k)+' residue beads divided among '+k+' separate unbranched, open chains. Count backbone links only.':
     'One unbranched open peptide chain contains '+n+' residue beads. A side symbol attached to each bead represents its side group.',
     'How many peptide links connect adjacent residues?',rev?k*(n-1):n-1,'links',
     'In each open chain the first residue starts a chain and each additional residue adds one link.','Count one fewer link than beads per open chain.',
     'Why are the side symbols excluded?','They mark parts of individual residues.|Every side symbol is a separate chain.|The backbone has no covalent links.',
     'A peptide link joins adjacent residues along the backbone.','Follow the continuous path.',
     ['A sketch joins two open chains end to end with one extra backbone link. Which count decreases?','The number of separate chains.|The number of residues.|The total number of links.','Both original sets of beads remain connected by a new edge.','Count connected components.']);
 }
 run(23,{
   title:'A chain with side groups',goal:'Distinguish the backbone of a protein cartoon from individual side groups.',
   prediction:opts(0,'A peptide drawing turns around as one piece. What must stay fixed?','Which residues are neighbors.|The screen position of every bead.|The leftmost bead on the display.','A rigid turn preserves connectivity.','Trace the line through the beads.'),
   reason:opts(2,'What does a symbol branching from a residue bead represent here?','A side group belonging to that residue.|A detached second chain.|A water molecule by definition.','Side groups confer diverse properties on a common backbone.','Follow the short branch.'),
   controls:[['Residues',[4,5,6]],['View',['Front','Half turn']]],
   trials:[[0,0,'Count links in the short chain.'],[2,0,'Inspect six residues.'],[2,1,'Turn the whole diagram.']],
   film:[[0,0],[1,0],[2,0],[2,1]],
   observe:(a,b)=>state(a,b,[['Residues',4+a],['Backbone links',3+a],['Marked start',b?'Right':'Left']],
     'The line connects residues through peptide links. Each colored symbol denotes a side group. A star marks the same end after rotation. The display is a schematic chain with no biological sequence.','Trace from the star and count backbone connections.'),
   paint:({a,b},s)=>{
     const pos=j=>[400+(b?-1:1)*100*(j-(3+a)/2),215+(b?-1:1)*(j%2?31:-31)];
     return ['Peptide backbone',intro(s,'Follow the marked end',a+3+' links'),
       curve(seq(a+4,pos),White,10)+many(a+4,j=>{
         const [x,y]=pos(j),v=y+(y>215?73:-73);
         return line(x,y,x,v,Gray,6)+shape(x,v,j%3)+shade(x,y,24,Violet)+(j?'':txt(x,y+10,'★',White,28));
       })+scan(164,357,472,s)];
   },
   guide:number('Six residue beads form one open chain. How many backbone links join them?',5,'links','Each next bead adds a link.','Begin with the first bead alone.'),
   transfer:i=>backbone(i,false),advanced:i=>backbone(i,true)
 });
 function patches(i,rev){
   const k=i%3+1,n=i+4,d=i%2+1,x=n-k,y=i%2?x+d:x-1,l=i%2?'B':'A';
   return specimen('Surface A has '+n+' OH marks with '+k+' hidden. Surface B '+(rev?'has '+(y+d)+' OH marks with '+d+' hidden.':'has '+y+' exposed OH marks.')+' Ignore other contacts.',
     number(rev?'Find the absolute difference between exposed counts.':'How many OH marks are accessible on A?',rev?Math.abs(x-y):x,'sites','Subtract hidden marks separately for each surface.','Compare exposed sites only.'),
     choice(i,'Which has more possible OH contact sites?',l,(l==='A'?'B':'A')+'|Equal','The larger exposed count supports more possible contact sites in this diagram.','A hidden site cannot contact water here.'));
 }
 run(24,{
   title:'The exposed patch',goal:'Use a surface map to identify potential interactions with water and state what remains unknown.',
   prediction:opts(2,'Two surfaces have identical outlines. Can their exposed groups differ?','Yes, their surface chemistry can differ.|No, outline fixes every group.|No, both must be nonpolar.','Geometry and group identity provide different evidence.','Look inside the outline.'),
   reason:opts(1,'Why avoid predicting exact solubility from an OH count alone?','Other groups and surroundings matter.|Each mark fixes solubility exactly.|Water has no polarity.','This picture reports potential sites only.','Separate access from a bulk property.'),
   controls:[['Surface',['A','B','C']],['Cover',['Absent','Right half']]],
   trials:[[0,0,'Read A with no cover.'],[1,0,'Compare B at equal area.'],[1,1,'Hide the right half of B.']],
   film:[[0,0],[1,0],[2,0],[1,1]],
   observe(a,b){const ids=[[0,3],[0,1,2,3],[2,3,4]][a],n=ids.filter(j=>!b||j<3).length;
     return state(a,b,[['All OH marks',ids.length],['Accessible OH',n],['Accessible nonpolar groups',(b?3:6)-n]],
       'Cyan circles represent OH groups and gold diamonds nonpolar patches. Only exposed OH sites count toward this particular interaction map. The shapes leave charge, steric orientation and many other interactions unresolved.','Compare total marks with the exposed subset.',{ids,n});},
   paint:({a,b,ids,n},s)=>['Surface '+'ABC'[a],intro(s,'Polar circles · nonpolar diamonds',n+' accessible OH sites'),
     panel(99,195,602,140)+many(6,j=>shape(163+j*95,217,ids.includes(j)?0:1,28))+
     (b?rect(405,160,295,115,'#334862ea',24,Gray):'')+many(3,j=>droplet(154+j*97,117+30*s.glide,21))],
   guide:number('A surface has six OH marks, two covered and four nonpolar diamonds elsewhere. Count accessible OH marks.',4,'sites','Only exposed hydroxyl marks count here.','Ignore diamonds.'),
   transfer:i=>patches(i,false),advanced:i=>patches(i,true)
 });


 // Shape. Figures are schematic and make no predictions about a real protein.

 function assembly(i,rev){
   const n=i+(rev?5:3),k=i%3+2,t=2+i%2;
   return testPair(rev,i,rev?'A drawing contains '+n+' identical assemblies. Each assembly contains '+(k*t)+' highlighted local folds, with '+t+' per chain. Every chain belongs to one assembly.':
     'A drawing contains '+n+' assemblies. Each contains '+k+' separate folded polypeptide chains held together by contacts.',
     'How many chains are shown in total?',n*k,'chains','Count separate backbones before combining assemblies.','In one assembly, each continuous chain counts once.',
     'Which level describes the arrangement of different chains in one complex?','Quaternary structure.|Primary structure.|The shape of a single atom.',
     'Quaternary structure concerns associated polypeptide chains.','Check how many distinct chains interact.',
     ['If the chains move apart while keeping their own folds, which level changes?','The association of separate chains.|The order within each chain.|The positions of neighbors along each backbone.','Assembly is a relation among chains.','Track entire chains.']);
 }
 function folded(x,y,c,s,mirror=false,mark=false){
   const pts=seq(33,j=>[x+(mirror?-1:1)*(j*4.8-77),y+Math.sin(j*Math.PI/5)*38+5*Math.cos(s.glide*Math.PI+j*.15)]);
   return curve(pts,Deep,24)+curve(pts,c,16)+curve(pts,White+'8c',3)+(mark?dot(...pts[0],10,White):'');
 }
 run(31,{
   title:'One chain or two?',goal:'Distinguish local folding, a whole chain’s shape and an assembly of separate chains.',
   prediction:opts(1,'A single chain folds into two lobes. Must there be two chains?','No, trace the backbone between the lobes.|Yes, each lobe starts a new chain.|Yes, every bend breaks a bond.','Many folded regions can share a continuous backbone.','Count separate lines.'),
   reason:opts(2,'What defines primary structure in this simplified account?','The residue order along a chain.|The number of nearby chains.|The overall folded silhouette.','A chain can change shape while retaining residue order.','Imagine tracing the chain before folding.'),
   controls:[['Chains',[1,2]],['Representation',['Straight','Local turns','Folded']]],
   trials:[[0,0,'Trace one straight backbone.'],[0,2,'Follow it after folding.'],[1,2,'Find two separate folded chains.']],
   film:[[0,0],[0,1],[0,2],[1,2]],
   observe:(a,b)=>state(a,b,[['Continuous chains',1+a],['State',['Straight','Local turns','Whole fold'][b]],['Several chains?',a?'Yes':'No']],
     'Primary structure records residue order. Secondary structure describes local regular patterns. Tertiary structure refers to the whole fold of one chain. Quaternary structure describes association between chains. Two nearby chains by themselves do not prove binding.','White dots mark the starts. Count complete paths.'),
   paint:({a,b},s)=>[a?'Two separate backbones':'One continuous backbone',['Straight view','Local patterns','Whole chain view'][b],
     many(a+1,j=>{
       const y=a?152+j*142:223,c=j?Gold:Cyan;
       return b===2?folded(315,y,c,s,false,true)+line(392,y+36,408,y+36,c,18)+folded(485,y,c,s,true):
         b?folded(400,y,c,s)+line(158,y,324,y,c,11)+line(476,y+32,642,y+32,c,11)+dot(158,y,10,White):
          line(144,y,656,y,c,9)+many(13,k=>shade(144+k*42,y,13,c))+beacon(144+512*s.glide,y,White);
     })],
   guide:opts(1,'Which term describes the overall fold of one chain?','Tertiary.|Primary.|Quaternary.','Tertiary structure concerns one whole chain.','Look beyond a local turn.'),
   transfer:i=>assembly(i,false),advanced:i=>assembly(i,true)
 });
 function gaps(i,rev){
   const n=i+5,same=1+i%3,zero=1+i%2;
   return testPair(rev,i,rev?'A sheet shows '+n+' separate contact pairs. The count of like-sign pairs is '+same+'. The count with a neutral member is '+zero+'. All others have unlike nonzero charges. Use charge signs alone.':
     'A sheet shows '+n+' pairs of nonzero point charges. Exactly '+same+(same===1?' pair has':' pairs have')+' equal signs. The rest have opposite signs.',
     'How many pairs have direct charge attraction in this model?',n-same-(rev?zero:0),'pairs',
     'Count only opposite nonzero charges in this simplified model.','Set aside like signs and any neutral partners.',
     'What does that attraction establish?','One possible favorable interaction.|A new covalent bond is certain.|The total structure is determined.',
     'Other interactions contribute to an overall arrangement.','A force direction is limited evidence.',
     ['Does a neutral label rule out every interaction outside this point-charge model?','No, charge distribution can still be uneven.|Yes, all neutral groups are identical.|Yes, a neutral object cannot be polar.','A net charge label omits partial charges.','Recall a neutral water molecule.']);
 }
 run(32,{
   title:'Signals across a gap',goal:'Recognize electrostatic attraction as one noncovalent interaction within a larger structure.',
   prediction:opts(2,'Which pair attracts in a simple point-charge picture?','Opposite signs.|Two positives.|Two negatives.','Unlike point charges attract.','Compare signs first.'),
   reason:opts(0,'Does a dashed line for a possible attraction imply that two atoms share an electron pair?','No, it marks a noncovalent interaction here.|Yes, all attractions share electrons.|Yes, it marks a peptide link.','A charge interaction can occur without a covalent bond between the groups.','Read the drawing convention.'),
   controls:[['Second group',['Negative','Positive','Neutral']],['Separation',['Close','Far']]],
   trials:[[0,0,'Compare opposite signs.'],[1,0,'Switch to like signs.'],[0,1,'Return to opposite signs farther apart.']],
   film:[[2,1],[1,1],[0,0],[0,1]],
   observe:(a,b)=>state(a,b,[['First sign','+'],['Second sign',['−','+','0'][a]],['Direct charge effect',['Attraction','Repulsion','None'][a]],['Spacing',b?'Far':'Close']],
     'Only the net point charges are shown. Arrows indicate directions on the two groups. At larger distance the indicated interaction weakens. A neutral group can still interact in ways omitted here, such as through a dipole.','Find the signs giving inward arrows.'),
   paint:({a,b},s)=>['Across the gap',intro(s,'Read the charge signs',['Attraction','Repulsion','No charge term'][a]),
     (a===0?line(313,212,487,212,Gold,4,'5 12'):'')+many(2,j=>{
       const k=2*j-1,x=400+k*(112+69*b);
       return shade(x,212,48,j?Violet:Cyan)+txt(x,226,j?['−','+','0'][a]:'+',Deep,45)+
         (a===2?'':arrow(x,298,x+k*(a?1:-1)*(b?36:75),298,Gold));
     })+scan(241,347,318,s)],
   guide:number('Five marked charge pairs include two like-sign and three opposite-sign pairs. Count attractive pairs in this model.',3,'pairs','Only opposite nonzero charges attract here.','Ignore like signs.'),
   transfer:i=>gaps(i,false),advanced:i=>gaps(i,true)
 });
 function hinge(roundIndex,rev){
   const i=roundIndex+(rev?2:0);
   const n=i+4,k=i%3+1;
   return testPair(rev,i,rev?'The two straight arms of a drawing have lengths '+n+' and '+(n+k)+' grid units. Their tips start '+times(k,'unit','units')+' apart along the same ray. They end pointing in exactly opposite directions.':
     'A hinged drawing has two rigid arms, each '+n+' grid units long. The arms start at a right angle and end pointing in opposite directions.',
     rev?'By how much does the tip separation grow?':'What is the final tip separation?',2*n,'grid units',
     'Opposite arms span their combined lengths. A change equals final separation minus initial separation.','Sketch the two endpoints on a straight line.',
     'What stays the same across these views?','The links and lengths of the arms.|All angles.|Every tip separation.',
     'A change of conformation can preserve connectivity.','Track one arm at a time.',
     ['Can a larger tip separation alone prove that an arm stretched?','No, a changed angle is another explanation.|Yes, rigid arms have fixed tip separation.|Yes, every opening adds material.','With an unchanged length a new angle can move both tips.','Compare paths through the hinge.']);
 }
 function arms(angle,r,s,pin){
   const u=angle*Math.PI/360;
   return [-1,1].map((k,j)=>{
     const x=400+k*r*Math.sin(u),y=309-r*Math.cos(u);
     return line(400,309,x,y,'@metal',36)+line(400,309,x,y,White+'63',6)+shade(x,y,27,j?Gold:Cyan);
   }).join('')+shade(400,309,33,Violet)+dot(400,309,9,Deep)+
     (pin?diamond(650,182,24,Gold):'')+scan(209,362,382,s);
 }
 run(33,{
   title:'The shape of a hinge',goal:'Compare conformation with connectivity in a movable diagram.',
   prediction:opts(0,'Two arms open about their shared hinge. Which distance can change?','The distance between their free tips.|The length of each rigid arm.|The distance from a fixed tip to itself.','The angle changes without lengthening either arm.','Compare a straight line between tips with the path along both arms.'),
   reason:opts(1,'Why is this a useful model of a conformational change?','The parts can move while their connections persist.|Every opening creates a new chain.|A hinge represents all molecular forces exactly.','The hinge illustrates one degree of freedom. Real conformations can involve many.','Look for unchanged neighbors.'),
   controls:[['Arm length',[4,6]],['Opening',['60°','120°','180°']]],
   trials:[[0,0,'Inspect the short closed pose.'],[0,2,'Open the same arms fully.'],[1,2,'Compare longer arms at full opening.']],
   film:[[0,0],[1,1],[1,2],[1,0]],
   observe(a,b){const length=4+2*a,angle=60*(b+1);
     return state(a,b,[['Arm length',length],['Angle',angle+'°'],['Along both arms',2*length],['Direct gap',fix(2*length*Math.sin(angle*Math.PI/360))]],
       'Lengths use arbitrary drawing units. Two equal arms make an isosceles triangle. Each half of the tip gap equals arm length times the sine of half the opening angle. The straight pose gives the largest gap.','Follow the tips without changing the lengths.',{angle,length});},
   paint:({angle,length},s)=>[angle+'° opening','Each arm · '+length+' units',arms(angle,length*34,s,false)],
   guide:number('Two arms of length four form a straight line with the hinge between the tips. Find the direct gap.',8,'units','The two arms span four units each.','Add the lengths in the straight pose.'),
   transfer:i=>hinge(i,false),advanced:i=>hinge(i,true)
 });
 function gates(i,rev){
   const n=i+5,k=i%3+1,d=i%2+1;
   return testPair(rev,i,rev?'There are '+(n+k+d)+' snapshots. A marker appears in '+(n+d)+'. The gate is open in '+(n+k)+'. Every frame has an open gate, a marker or both.':
     'A marker appears in '+n+' images. The gate is closed in '+k+' of those. The count of additional images with an open gate and no marker is '+d+'.',
     'How many images show both an open gate and a marker?',rev?n:n-k,'images',
     rev?'Add the two group counts and subtract the union. Each shared image was counted twice.':'Remove the closed subset from the marked images.',
     'Count each image once per group.',
     'Does seeing the marker guarantee an open gate?','No, marked closed images exist.|Yes, a marker proves opening.|Yes, because some gates are open.',
     'A single marked closed view is a counterexample.','Check the remaining marked views.');
 }
 run(34,{
   title:'What opened the gate?',goal:'Separate evidence about conformation from a claim that a nearby marker causes a change.',
   prediction:opts(1,'An open gate appears next to a marker in one frame. Does this establish that the marker made it open?','No, the image only shows co-occurrence.|Yes, a still image proves cause.|Yes, markers always cause motion.','A single observation cannot establish direction of influence.','Imagine other views of the same apparatus.'),
   reason:opts(2,'Which image directly contradicts “a visible marker always means open”?','Marker present and gate closed.|Marker present and gate open.|Marker absent and gate closed.','A universal claim fails when its stated condition holds and its conclusion fails.','Find a marked frame.'),
   controls:[['Gate shape',['Closed','Open']],['Marker',['Absent','Visible']]],
   trials:[[1,1,'Inspect an open marked frame.'],[0,1,'Keep the marker and change the shape.'],[1,0,'Find an unmarked open frame.']],
   film:[[0,0],[1,0],[1,1],[0,1]],
   observe:(a,b)=>state(a,b,[['Pose',a?'Open':'Closed'],['Marker',b?'Visible':'Absent'],['Observed together?',a&&b?'Yes':'No']],
     'These are independent stills from a fictional molecular cartoon. The hinge shows shape. The diamond records a separate marker. A nearby marker need not be bound. These records contain no timing or mechanism.','Look for a counterexample to the claim that every marked pose is open.'),
   paint:({a,b},s)=>[a?'Open pose':'Closed pose',b?'Marker visible':'No visible marker',arms(a?109:22,175,s,b)],
   guide:opts(1,'An unmarked open frame exists. Is the visible marker necessary for every opening in these pictures?','No.|Yes.|Only if the gate is open.','An open frame without it contradicts necessity.','Look for an opening without the proposed requirement.'),
   transfer:i=>gates(i,false),advanced:i=>gates(i,true)
 });


 // Compartments. Abstract partitions and neutral solute symbols only.
 function membrane(x=400,gap=0){
   return many(7,j=>Math.abs(j-3)<gap?'':[-1,1].map(k=>{
     const y=101+j*41;
     return curve([[x+56*k,y-5],[x+29*k,y-10],[x+6*k,y-5]],Gold,6)+
       curve([[x+56*k,y+7],[x+29*k,y+4],[x+6*k,y+9]],Gold,6)+shade(x+64*k,y,14,Cyan);
   }).join(''));
 }
 function layers(i,rev){
   const n=i+4,k=i%3+1;
   return testPair(rev,i,rev?'A bilayer sketch contains '+(2*n+k)+' two-tail icons. Its left face has '+times(k,'more icon','more icons')+' than the right face.':
     'Both faces of a membrane icon show '+n+' polar heads each. Every head shares an icon with two hydrocarbon tails.',
     rev?'How many tails belong to the smaller face?':'How many tails point into the middle in total?',rev?2*n:4*n,'tails',
     'Count the heads in the relevant face or faces, then count two tails per head.','Remove the excess before splitting unequal faces.',
     'Where do the polar heads face?','Toward the water on each side.|Only toward each other in the middle.|Always toward the left.',
     'The mixed regions meet different surroundings across the bilayer.','Locate the water.',
     ['Which feature is still missing from this icon count?','How quickly any component moves.|The number of tails per head.|The total number of icons.','A static inventory contains no motion history.','Look for time information.']);
 }
 run(41,{
   title:'The middle of a membrane',goal:'Identify water-facing and inward-facing regions of an ideal bilayer.',
   prediction:opts(1,'Water lies on both sides of a bilayer. Where do most hydrocarbon tails point?','Into the interior of the sheet.|Into both watery compartments.|Toward a single common outside.','Tails face one another in the nonpolar middle.','Find the heads on both sides.'),
   reason:opts(0,'Why are the two rows oriented in opposite directions?','Both head rows can meet water while tails meet inside.|One layer is made of water alone.|Both rows must point left.','Each mixed molecule has two different regions.','Compare the two outside environments.'),
   controls:[['Inspection point',['Left face','Center','Right face']],['Highlight',['Polar head','Nonpolar tail']]],
   trials:[[0,0,'Inspect the water-facing left side.'],[1,1,'Compare the center.'],[2,0,'Inspect the opposite face.']],
   film:[[0,0],[2,0],[1,1],[1,0]],
   observe:(a,b)=>state(a,b,[['Region',a===1?'Nonpolar middle':'Water-facing surface'],['Selected group',b?'Tail':'Head'],['Matches diagram?',(a===1)===Boolean(b)?'Yes':'No']],
     'Circles are polar heads, paired lines are nonpolar tails. This idealized cross-section omits proteins, other lipid types and thermal motion. A highlighted ring is a reading aid.','Look for both surfaces with accessible polar heads.'),
   paint:({a,b},s)=>[['Left face','Middle','Right face'][a],b?'Looking for a tail':'Looking for a head',
     rect(64,82,254,288,'#184961')+rect(482,82,254,288,'#184961')+membrane()+
     droplet(165+48*s.glide,216)+droplet(631,214+28*s.glide)+dot(336+a*64,224,29,'none',b?Gold:White,6)],
   guide:number('Each face contains three two-tail icons. Count all tails.',12,'tails','There are six icons and each has two tails.','Include both rows.'),
   transfer:i=>layers(i,false),advanced:i=>layers(i,true)
 });
 function densityCase(i,rev){
   const n=i+3,k=i%3+1,r=i%3,d=(r-1)*k,total=2*n+d;
   return specimen('Left has '+n+' neutral markers in one square. Right has '+(rev?total*2:total)+' in '+(rev?'four':'two')+' equal squares. Each square stands for the same volume. An open passive path admits the markers.',
     number('How many right-hand markers would match the left density exactly?',n*(rev?4:2),'markers','Multiply the left density by the right volume.','Use a count per equal volume first.'),
     choice(i,'What is the initial net tendency?',r===0?'Toward the right.':r===1?'No net preference.':'Toward the left.',
       ['Toward the right.','No net preference.','Toward the left.'].filter((_,j)=>j!==r).join('|'),
       'A passive neutral solute tends to spread from higher concentration to lower. Equal concentrations give no net preference.','Compare the actual right count with the matched count.'));
 }
 const cluster=(x,y,n,style=0)=>many(n,j=>shape(x+(j%3)*42,y+Math.floor(j/3)*40,style,13));
 run(42,{
   title:'The crowded room',goal:'Use equal volumes to distinguish a particle count from concentration.',
   prediction:opts(2,'One side has twice the count in twice the volume. Which side has the larger concentration?','Neither, they are equal.|The larger count must win.|The smaller room must win.','Concentration depends on both count and volume.','Compare equal-sized regions.'),
   reason:opts(1,'Why divide a neutral marker count by its occupied volume?','It gives the amount per common volume.|It changes the number present.|It describes the charge on each marker.','The quotient measures crowding in these uniform model rooms.','Separate total amount from density.'),
   controls:[['Right volume',[1,2,3]],['Right count',[3,6,9]]],
   trials:[[0,0,'Compare two equal rooms.'],[1,1,'Double the right volume and count.'],[2,1,'Expand only the right room.']],
   film:[[0,0],[2,1],[1,1],[0,2]],
   observe(a,b){const n=3*(b+1),v=a+1;
     return state(a,b,[['Left per unit',3],['Right per unit',fix(n/v)],['Higher concentration',a===b?'Equal':a>b?'Left':'Right']],
       'Each outlined box represents one equal unit of volume. Count divided by volume gives average concentration. A dot position does not imply a fixed local density.','Keep count fixed while changing the volume.',{n,v});},
   paint:({n,v},s)=>['Equal volume boxes','Left 3 in 1 · Right '+n+' in '+v,
     panel(92,158,188,130)+cluster(144,221,3)+many(v,j=>panel(384,80+j*96,286,88))+
     many(n,j=>shape(428+46*(j%5),103+(j%v)*96+36*(Math.floor(j/v)%2),0,11))+scan(108,343,153,s)],
   guide:number('How many markers per unit are there with six in three equal units?',2,'markers per unit','Use the count divided by volume.','Average over all three units.'),
   transfer:i=>densityCase(i,false),advanced:i=>densityCase(i,true)
 });
 function passages(i,rev){
   const n=i+3,d=i%3,k=i%2+1;
   return specimen(rev?'A record shows '+(2*n+d)+' circle crossings in total, with '+d+' more toward the right than toward the left. A second shape has no path.':
      'A circle-only path records '+(n+d)+' circle crossings right and '+n+' left. The number of diamonds visible on the left is '+k+'.',
     number(rev?'How many leftward crossings occurred?':'What is the net rightward transfer?',rev?n:d,'markers',
       'Opposite crossings cancel in the net count. Subtract the excess before dividing the total into equal pairs.','Distinguish the sum from the difference.'),
     rev?opts(i,'Can circle crossings alone determine which paths admit diamonds?','No, each shape needs separate evidence.|Yes, all shapes always share a path.|Yes, any open path admits diamonds.','A path may be selective. The statement about diamonds is independent evidence.','Imagine two walls admitting equal circle traffic.'):opts(i,'What does a zero net count allow?','Equal positive counts in both directions.|Only complete stillness.|Identical starting amounts in every room.',
       'Two nonzero counts can cancel exactly.','Consider a pair of opposite crossings.'));
 }
 const gateNames=['Circles only','Diamonds only','Both shapes'];
 function path(x,y,style,direction,s,open){
   const c=style?Gold:Cyan;
   return (open?arrow(x-108*direction,y,x+108*direction,y,c):line(x-41,y-21,x+41,y+21,Rose,7)+line(x-41,y+21,x+41,y-21,Rose,7))+
     shape(open?x+(s.glide-.5)*180*direction:x-direction*117,y,style,15);
 }
 run(43,{
   title:'Two directions at once',goal:'Separate selective permeability, total crossings and net transfer.',
   prediction:opts(0,'A circle path admits four crossings each way. What is the net transfer?','Zero.|Eight to the right.|Four to the left.','Count rightward and leftward crossings with opposite signs.','Net counts cancel opposite movements.'),
   reason:opts(2,'Why can diamonds have unequal counts without moving through a circle-only path?','The wall excludes their shape.|Every gradient forces a crossing.|Diamonds always move the same way as circles.','The model specifies which shapes can cross.','Check permission before direction.'),
   controls:[['Open for',gateNames],['Recorded interval',['Balanced','Unequal']]],
   trials:[[0,0,'Read equal circle crossings.'],[1,0,'Switch to the diamond path.'],[2,1,'Read an unequal interval with both open.']],
   film:[[0,1],[1,1],[2,1],[2,0]],
   observe(a,b){
     const c=a!==1,d=a!==0;
     return state(a,b,[['Circle right / left',c?(2+b)+' / 2':'0 / 0'],['Diamond right / left',d?'2 / '+(2+b):'0 / 0'],['Net circle',c&&b?'One right':'Zero'],['Net diamond',d&&b?'One left':'Zero']],
       'These are supplied counts over one interval. Paired arrows show permitted directions. Crosses indicate blocked paths. Exact counts are in the table and are not predicted by arrow length.','Check which shapes cross, then compare the two directions.',{c,d});
   },
   paint:({c,d,b},s)=>[b?'Unequal crossings':'Balanced crossings',c&&d?'Both paths open':c?'Circles only':'Diamonds only',
     panel(155,75,490,291)+line(400,80,400,360,Gray,6,'9 12')+path(400,120,0,1,s,c)+path(400,177,0,-1,s,c)+
     path(400,268,1,1,s,d)+path(400,325,1,-1,s,d)+tag(225,132,c?2+b:0)+tag(225,190,c?2:0)+tag(225,280,d?2:0,Gold)+tag(225,338,d?2+b:0,Gold)],
   guide:number('A circle-only wall shows seven right and three left. Find net circle transfer to the right.',4,'markers','Seven minus three gives four.','Cancel opposed passes.'),
   transfer:i=>passages(i,false),advanced:i=>passages(i,true)
 });
 function tendency(i,rev){
   const n=i+5,d=1+i%3,j=i%3,left=n+d,right=n,v=rev?2:1;
   return specimen('Equal-sized neutral markers represent two solutes. Each left volume unit contains '+left+' circles and '+right+' diamonds. The entire right room has '+v+' volume unit'+(v===1?'':'s')+' with '+(right*v)+' circles and '+(left*v)+' diamonds. '+gateNames[j]+' can cross passively.',
     number('Find the left circle concentration minus the right.',d,'markers per unit','Normalize right counts by right volume.','Compare like volumes.'),
     choice(i,'Which initial net tendencies are allowed?', ['Circles right alone.','Diamonds left alone.','Circles right and diamonds left.'][j],
       ['Circles right alone.','Diamonds left alone.','Circles right and diamonds left.'].filter((_,k)=>k!==j).join('|'),
       'Circles are more concentrated at left. Diamonds are more concentrated at right. Only permitted species can drift across.','Check both the concentration and the permitted path.'));
 }
 run(44,{
   title:'Which arrow belongs?',goal:'Infer a qualitative direction separately for each permitted neutral solute.',
   prediction:opts(2,'Two different solutes can both cross. Could their initial net directions oppose?','Yes, their concentration differences can point opposite ways.|No, a wall enforces one direction.|Only if the solutes are identical.','Each solute has its own concentration comparison.','Follow one shape at a time.'),
   reason:opts(0,'When does an unequal neutral solute concentration fail to imply a net crossing here?','When the path excludes that solute.|When its color is cyan.|When another solute can cross.','A concentration difference cannot drive transfer through an absent path.','Inspect the gate.'),
   controls:[['Open for',gateNames],['Relative densities',['Opposed','Reversed','Equal']]],
   trials:[[2,0,'Compare the two directions.'],[1,0,'Exclude circles.'],[2,2,'Open both at equal concentrations.']],
   film:[[0,0],[2,0],[1,1],[2,2]],
   observe(a,b){
     const d=[1,-1,0][b],c=a===1?0:d,g=a===0?0:-d,read=x=>x?x>0?'Right':'Left':'No net';
     return state(a,b,[['Circle left / right',(4+2*d)+' / '+(4-2*d)],['Diamond left / right',(4-2*d)+' / '+(4+2*d)],['Circle tendency',read(c)],['Diamond tendency',read(g)]],
       'Assume equal volumes, neutral independent solutes and passive paths with no other driving forces. The predictions are initial net tendencies. The marks give no rates. A crossed arrow means no path, and an equals sign means no gradient.','Trace each shape independently.',{d,c,g});
   },
   paint:({a,d,c,g},s)=>['Independent solutes',gateNames[a],
     panel(64,82,672,279)+cluster(128,135,4+2*d)+cluster(592,135,4-2*d)+cluster(128,252,4-2*d,1)+cluster(592,252,4+2*d,1)+
     (d?path(400,157,0,d,s,c)+path(400,275,1,-d,s,g):tag(400,163,a===1?'×':'=')+tag(400,286,a===0?'×':'=',Gold))+scan(257,337,286,s)],
   guide:opts(0,'More circles per volume on the left, with an open passive circle path. What is the initial net tendency?','Right.|Left.|None.','The right side has lower concentration.','Follow only circles.'),
   transfer:i=>tendency(i,false),advanced:i=>tendency(i,true)
 });

 // Free energy and total energy are separate ledgers.
 const spark=(x,y,r=19)=>poly([[-.1,-1],[-.9,.08],[-.16,.08],[-.36,1],[.95,-.17],[.2,-.17],[.51,-1]].map(([a,b])=>[x+r*a,y+r*b]),Gold,Deep,2);
 const sign=v=>v>0?'+'+v:fix(v);
 function costs(i,rev){
   const n=i+(rev?9:5),j=i%3,k=1+i%4,d=(j-1)*k*(rev?2:1),extra=rev?k:0;
   return specimen('One fictional coupled event has a free energy drop of '+(n+extra)+' units and a rise of '+(n+d)+' units.'+(rev?' A further linked part costs '+times(extra,'unit','units')+'.':'')+' Assume constant temperature and pressure.',
     number('What is the magnitude of the overall free energy change?',Math.abs(d),'units','Sum all rises and subtract all drops before taking the absolute value.','Keep the signs until the final step.'),
     choice(i,'How does the combination compare?', ['Net downhill.','Level overall.','Net uphill.'][j],['Net downhill.','Level overall.','Net uphill.'].filter((_,z)=>z!==j).join('|'),
       'A net decrease is thermodynamically favorable under the stated conditions. The sign alone cannot give a speed.','Compare the sum of rises with the drop.'));
 }
 run(51,{
   title:'Two changes, one balance',goal:'Explain when a free energy decrease can support a coupled increase.',
   prediction:opts(0,'Two steps are linked. Can the combination be favorable if one part is uphill?','Yes, if the other drop exceeds that rise.|No, each part must fall.|Only when both changes are zero.','Free energy changes add for a specified coupled event.','Look at the combined change.'),
   reason:opts(1,'Why would a negative free energy change still leave a question unanswered?','It does not specify how fast a change occurs.|It establishes an exact duration.|It means energy disappeared.','Thermodynamic favorability and speed are different questions.','Compare endpoints with timing.'),
   controls:[['Free energy drop',[3,5,7]],['Linked rise',[2,5,6]]],
   trials:[[1,0,'Compare a larger drop and smaller rise.'],[1,1,'Match the drop and rise.'],[0,2,'Inspect a net climb.']],
   film:[[0,0],[2,0],[1,2],[1,1]],
   observe(a,b){const p=3+2*a,q=[2,5,6][b];
     return state(a,b,[['Drop',sign(-p)],['Rise',sign(q)],['Overall',sign(q-p)],['Direction',q===p?'Level':q<p?'Downhill':'Uphill']],
       'In this fictional diagram each step uses the same free energy unit. At fixed temperature and pressure, a negative combined change is favorable. The steps must actually be coupled. A separate downhill event nearby is insufficient.','Compare the first and last energy levels.',{p,q});},
   paint:({p,q},s)=>{
     const ys=[291-25*p,291,291-25*q];
     return ['Coupled free energy',intro(s,'Higher means more free energy','Overall change '+sign(q-p)),
       many(3,j=>line(92+j*237,ys[j],219+j*237,ys[j],j===1?Cyan:White,9))+
       arrow(231,ys[0],317,ys[1],Cyan)+arrow(466,ys[1],557,ys[2],Gold)+
       tag(159,ys[0]-18,'Start')+tag(638,ys[2]-18,'End',Gold)+scan(156,352,488,s)];
   },
   guide:number('An event drops by eight units and rises by three. Find the magnitude of the net drop.',5,'units','Subtract the linked rise from the drop.','Check the larger part.'),
   transfer:i=>costs(i,false),advanced:i=>costs(i,true)
 });
 function cargo(i,rev){
   const n=i+4,k=i%3+1,t=i%2+1;
   return testPair(rev,i,rev?'A closed cartoon has '+n+' marked carriers and '+(k+1)+' unmarked carriers. A display later shows '+(n-t)+' marked carriers. None leave.':
     'There are '+(n+k)+' reusable carrier icons and '+n+' are marked. A mark distinguishes one state from another.',
     'How many unmarked carriers are in the last view?',rev?k+1+t:k,'carriers',
     'The two state counts add to the same carrier inventory.','Separate changing state from losing a carrier.',
     'What does removing a mark mean?','A carrier changed state.|An entire carrier vanished.|A molecule of energy appeared.',
     'A mark distinguishes states of the same schematic carrier.','Keep a separate material count.',
     ['Does a closed carrier inventory make the energy budget closed?','No, energy may enter and leave.|Yes, carrier counts fix all work.|Yes, energy cannot change form.','Returning a carrier to its higher state requires a source of free energy.','Compare the two ledgers.']);
 }
 function carrier(x,y,high){
   return rect(x-43,y-24,86,48,'@metal',23,White,2)+dot(x,y,16,Deep)+(high?spark(x,y,14):dot(x,y,9,'none',Gray));
 }
 run(52,{
   title:'The returning carrier',goal:'Track a reusable carrier separately from its free energy state.',
   prediction:opts(1,'A carrier changes from a marked to an unmarked state after a transfer. What happens to the carrier count here?','It stays fixed.|It falls by one.|It doubles.','The same outline appears in both states.','Count outlines separately from marks.'),
   reason:opts(2,'Why must the return to the higher state have a source of free energy?','A cycle cannot supply unlimited free energy on its own.|A repeated shape creates energy.|A spark means material disappears.','Restoring the previous state requires an appropriate coupled input.','Imagine completing the entire loop.'),
   controls:[['Carrier count',[3,4,5]],['Higher state count',[0,1,2]]],
   trials:[[1,2,'Find two higher-state markers.'],[1,0,'Check the same inventory with no marks.'],[2,0,'Compare a larger inventory.']],
   film:[[0,1],[1,0],[1,2],[2,1]],
   observe:(a,b)=>state(a,b,[['Carrier outlines',3+a],['Higher state',b],['Lower state',3+a-b]],
     'The bolt marks a higher free energy state of a reusable carrier in a fictional diagram. Returning from low to high requires an input. The mark represents a difference between states of a complete modeled process.','Count outlines in both rows and account for every carrier.'),
   paint:({a,b},s)=>['A reusable carrier',intro(s,'High and low states',b+' high · '+(3+a-b)+' low'),
     panel(71,85,658,275)+tag(148,166,'High',Gold)+tag(148,300,'Low')+
     many(3+a,j=>carrier(246+j*99,j<b?154:289,j<b))+
     arrow(219,218,676,218,Violet,4)+beacon(225+431*s.glide,218,Violet)],
   guide:number('There are seven reusable carriers and four are marked. How many are unmarked?',3,'carriers','Subtract marked from total.','Count each outline once.'),
   transfer:i=>cargo(i,false),advanced:i=>cargo(i,true)
 });
 function maps(i,rev){
   const n=i+(rev?9:6),k=i%3+1,r=i%4+1;
   return testPair(rev,i,rev?'There are '+(n+r)+' arrivals at the branch, including '+times(r,'return','returns')+' from an internal loop. The pool stays fixed. Exit A carries '+times(k,'material token','material tokens')+' across the boundary.':
     'A fictional pathway receives '+n+' fresh material tokens. The pool stays fixed and exits A and B are the only outlets. Exit A takes '+k+' and an internal loop recirculates '+r+'.',
     'How many tokens cross the boundary at exit B?',n-k,'tokens',
     'Count only fresh arrivals, then subtract exit A from the total outward flow.','A returning token never left the boundary.',
     'What role does the internal loop play in the boundary balance?','It contributes no external input.|It always creates material.|It counts as heat leaving.',
     'An internal connection can carry material without supplying any new tokens.','Draw a boundary around the map.',
     ['A smaller boundary surrounds only the branch point. How should an arriving loop return be treated there?','As an entry into that smaller region.|As new matter for the whole system.|As a heat transfer.','An internal arrow can cross a smaller boundary.','Check which region the question asks about.']);
 }
 run(53,{
   title:'A fork and a loop',goal:'Read an abstract metabolic map by tracing matter across a boundary.',
   prediction:opts(2,'A material token passes the same internal branch twice. Is that evidence of two new inputs to the whole system?','No, one token can circulate.|Yes, every arrow starts outside.|Yes, the token must split.','Internal passages and external arrivals use different boundaries.','Follow the original token.'),
   reason:opts(1,'Which arrows count toward net material exchange with the surroundings?','Arrows crossing the outer boundary.|All internal arrows.|Only arrows that point upward.','External exchange changes the system inventory through the boundary.','Trace the border of the shaded region.'),
   controls:[['Material at exit A',[1,3,5]],['Loop returns',[0,2,4]]],
   trials:[[0,0,'Read both exits.'],[0,2,'Add internal returns to the picture.'],[2,2,'Compare another exit split.']],
   film:[[0,0],[1,0],[2,1],[1,2]],
   observe(a,b){const first=1+2*a,r=2*b;
     return state(a,b,[['External input',6],['Internal returns',r],['All branch arrivals',6+r],['External A / B',first+' / '+(6-first)]],
       'A metabolic map can show multiple linked transformations. This fictional branch diagram follows conserved material units only. The shaded area has no net storage over the interval. Repeated passages raise internal counts without creating new material.','Compare external totals before and after displaying the loop.',{first,r});},
   paint:({first,r},s)=>['Material map','In 6 · out '+first+' + '+(6-first),
     panel(188,86,363,273)+arrow(90,219,295,219)+arrow(348,201,647,114)+arrow(348,237,647,321)+
     tag(699,126,'A '+first)+tag(699,333,'B '+(6-first))+shade(319,219,23)+
     (r?curve([[312,195],[312,127],[218,127],[218,213]],Gold,5)+tag(263,117,r,Gold)+arrow(218,161,218,211,Gold):'')+
     beacon(99+175*s.glide,219)],
   guide:number('A fixed pool receives eight new tokens, with three leaving at A and all others at B. How many leave at B?',5,'tokens','Together the exits must match the input.','Count the external exits.'),
   transfer:i=>maps(i,false),advanced:i=>maps(i,true)
 });
 function ledger(i,rev){
   const n=i+5,k=i%3+1,h=i%4+1,z=i%2+1;
   return specimen('One interval in an imaginary cell has '+n+' material units entering, '+(n-k)+' leaving, and '+(n+h+z)+' total energy units entering. Work transfers '+n+' energy units out. '+(rev?'The cell stores '+times(z,'additional energy unit','additional energy units')+'.':'No energy is stored.')+' All other energy leaves as heat.',
     number('How many material units remain as a net gain?',k,'material units','Subtract outward matter from inward matter.','Keep heat and work out of this balance.'),
     number('How much energy leaves as heat?',rev?h:h+z,'energy units','Subtract work and any stored gain from total incoming energy.','Include all energy entries exactly once.'));
 }
 run(54,{
   title:'Matter and energy travel separately',goal:'Account for material, work and heat in two distinct balances.',
   prediction:opts(1,'A cell cartoon sends out heat. Must it lose one material token for every heat unit?','No, the two ledgers have different units.|Yes, heat tokens are matter.|Yes, work is measured in atoms.','Heat transfers energy. It does not specify an amount of material transferred.','Read the unit beside each arrow.'),
   reason:opts(0,'Which quantity belongs with heat in the total energy ledger?','Work transferred to the surroundings.|The number of material markers.|The number of arrows.','Both heat and work transfer energy. Matter can also carry energy in a complete ledger.','Count energy in a single unit.'),
   controls:[['Material leaving',[2,4,6]],['Work output',[2,5,7]]],
   trials:[[1,0,'Inspect the balanced matter record.'],[1,2,'Change the recorded work share.'],[0,2,'Read a material gain.']],
   film:[[0,0],[0,1],[1,2],[2,2]],
   observe(a,b){const out=2+2*a,w=[2,5,7][b];
     return state(a,b,[['Material in / out','4 / '+out],['Net material',sign(4-out)],['Total energy in',10],['Work out',w],['Heat out',10-w]],
       'Round markers represent conserved material labels. Bolts tally total energy in separate units. The fictional ledger specifies zero energy accumulation and zero net energy carried across by matter. All ten incoming energy units leave as work or heat. No conversion factor connects the two rows.','Keep one row fixed and inspect the other.',{out,w});},
   paint:({out,w},s)=>['Two separate ledgers','Matter above · energy below',
     panel(83,78,634,128)+panel(83,224,634,143)+tag(171,152,'4 in')+tag(604,152,out+' out')+
     many(4,j=>shade(285+j*60+s.glide*38,142,16))+tag(174,308,'10 in',Gold)+
     many(10,j=>spark(270+42*(j%5)+21*s.glide,279+39*Math.floor(j/5),16))+tag(594,280,'Work '+w,Gold)+tag(594,339,'Heat '+(10-w),Rose)],
   guide:number('Total input is ten energy units, six leave as work and none accumulate. Only heat remains. Find the heat output.',4,'energy units','The heat and work outputs together account for ten.','Use only the energy row.'),
   transfer:i=>ledger(i,false),advanced:i=>ledger(i,true)
 });

 // System reasoning. All displays are synthetic records, never live observations.
 function feedback(i,rev){
   const n=i+6,k=1+i%3+(rev?1:0),d=i%2===0?1:-1,change=i%4<2?-1:1;
   const start=n+d*k,final=start+d*change;
   return specimen('An indicator has reference '+n+'. It moves to '+start+'. '+(rev?'A response adds '+(final+2)+' and removes '+(start+2)+' marks.':'A response then takes it to '+final+'.')+' Consider this one response only.',
     number('Find its final absolute distance from the reference.',Math.abs(final-n),'marks','Recover the final value and measure distance to the reference.','Distance is nonnegative on either side.'),
     choice(i,'How does the response act on the initial deviation?',change<0?'Opposes it.':'Reinforces it.',(change<0?'Reinforces it.':'Opposes it.')+'|Has no effect.',
       'A response toward the reference opposes this deviation. A response farther away reinforces it.','Compare before and after distances.'));
 }
 run(61,{
   title:'A response turns back',goal:'Distinguish feedback that opposes a deviation from feedback that reinforces it.',
   prediction:opts(0,'An indicator rises above its reference and the response pushes it back down a little. What kind of feedback is illustrated?','Negative feedback.|Positive feedback.|No response.','The response opposes the deviation.','Find the original displacement.'),
   reason:opts(2,'Can negative feedback push an indicator upward?','Yes, if it had fallen below its reference.|No, negative always means downward.|Only if there is no feedback.','The sign describes whether the response opposes or reinforces the original deviation.','Check the reference first.'),
   controls:[['Initial deviation',['Above','Below']],['Response',['Up','Down','None']]],
   trials:[[0,1,'Inspect a downward response above the reference.'],[1,1,'Keep that response below the reference.'],[1,0,'Read an upward response below the reference.']],
   film:[[0,2],[0,0],[0,1],[1,0]],
   observe(a,b){const start=a?3:7,d=[1,-1,0][b],end=start+d;
     return state(a,b,[['Reference',5],['Starting indicator',start],['After response',end],['This response',d===0?'No change':(a?d:-d)>0?'Opposes':'Reinforces']],
       'The feedback sign describes one modeled response relative to the original deviation. A single change does not establish long-term stability. Timing and later effects are absent.','Compare upward responses on opposite sides of the reference.',{start,end});},
   paint:({start,end},s)=>{
     const y=n=>364-30*n;
     return ['One feedback step','Reference 5 · '+start+' → '+end,
       panel(95,82,610,282)+line(124,y(5),662,y(5),Gray,5,'5 13')+tag(155,y(5)-15,'5',White)+
       curve([[225,y(5)],[394,y(start)],[580,y(end)]],Cyan,6)+arrow(394,y(start),580,y(end),Gold,8)+
       beacon(394+186*s.glide,y(start+(end-start)*s.glide),Gold)];
   },
   guide:opts(2,'Reference six, initial eight, then nine after the response. How does the response act?','Reinforces the deviation.|Opposes the deviation.|Has no effect.','The distance grows from two to three.','Compare distances from six.'),
   transfer:i=>feedback(i,false),advanced:i=>feedback(i,true)
 });
 function pools(i,rev){
   const n=i+9,m=i%4+1,k=i%3+1,d=i%2?0:k;
   return specimen('An imaginary pool starts at '+n+' markers. The arrival count is '+(m+d)+'. '+(rev?'Final inventory is '+(n+d)+' markers.':'The departure count is '+m+'.')+' Only boundary crossings change the inventory.',
     number(rev?'How many departures occurred?':'How many markers remain?',rev?m:n+d,'markers',
       'Final inventory equals starting inventory plus arrivals minus departures.','Keep arrivals and departures separate.'),
     choice(i,'What happened to the inventory?',d?'It rose.':'It ended unchanged.',(d?'It ended unchanged.':'It rose.')+'|It fell.',
       'When arrivals and departures match, inventory ends unchanged despite exchange.','Trace the balance from the starting amount.'));
 }
 function tray(count,newCount,s){
   return panel(211,96,378,252)+many(count,j=>{
     const x=267+65*(j%5),y=147+72*Math.floor(j/5);
     return shade(x,y,20,j<newCount?Violet:Cyan)+(j<newCount?diamond(x,y,9,White):dot(x,y,10,'none',White,3));
   })+scan(247,355,308,s);
 }
 run(62,{
   title:'Still totals, moving markers',goal:'Explain how a fixed amount in a fixed volume can coexist with a nonzero exchange.',
   prediction:opts(1,'A fixed-volume pool holds nine markers throughout. Is all movement ruled out?','No, matched arrivals and departures are possible.|Yes, the markers must be stationary.|Yes, there can be no arrivals.','A steady pool can exchange material.','Net change can hide two equal flows.'),
   reason:opts(0,'Why mention that the volume is fixed?','Concentration also depends on volume.|Only a changing volume permits exchange.|A fixed volume stops every crossing.','The same amount can give different concentrations at different volumes.','Separate concentration from total amount.'),
   controls:[['Arrivals',[0,2,4]],['Departures',[0,2,4]]],
   trials:[[0,0,'Inspect the still pool.'],[1,1,'Read two replacements.'],[2,1,'Compare an unequal exchange.']],
   film:[[0,0],[2,0],[2,2],[1,1]],
   observe(a,b){const n=9+2*a-2*b;return state(a,b,[['Starting amount',9],['Arrivals',2*a],['Departures',2*b],['Final amount',n],['Original markers',9-2*b]],
     'Departures are original markers in this record. Rings mark retained originals. Diamonds mark arrivals. Matched pairs cross simultaneously in the cartoon. A steady amount alone does not establish equilibrium.','Compare the number of markers with their identities.',{n});},
   paint:({a,b,n},s)=>['A fixed volume',intro(s,'Outlines mark original members',n+' markers remain'),
     tray(n,2*a,s)+arrow(65,222,192,222,Violet)+arrow(609,222,735,222,Cyan)+tag(124,185,2*a,Violet)+tag(674,185,2*b)],
   guide:number('Start with nine. Two arrive as two depart. Find the final amount.',9,'markers','Arrivals replace departures.','Take the difference of the two flows.'),
   transfer:i=>pools(i,false),advanced:i=>pools(i,true)
 });
 function snapshots(i,rev){
   const n=i+4,k=i%3+1,d=1+i%4;
   return specimen('Two traces both start and end at '+n+'. The first is flat. The second visits '+(n+k)+(rev?' and later '+(n-d):'')+' between the endpoints. Connect successive readings by straight lines.',
     number(rev?'Find the total vertical distance traveled by the second trace.':'Find the largest separation between the traces.',rev?2*(k+d):k,'marks',
       'Use every observed segment. The endpoints alone give only the net change.','Compare intermediate values with the starting level.'),
     rev?opts(i,'Which extra observation distinguishes these two proposed paths?','A reading at the stated high point.|A second copy of the final value.|Only the starting value.','The two paths disagree at the interior peak.','Look for conflicting predictions.'):opts(i,'What could an endpoint-only record establish?','Zero net change.|No motion at any time.|A unique cause of the change.',
       'Two different paths can share observed endpoints.','Identify which readings were actually recorded.'));
 }
 run(63,{
   title:'Between two frames',goal:'Explain why a pair of equal readings cannot establish an unchanged history.',
   prediction:opts(2,'A start and end reading match. What is known from those readings alone?','The net change is zero.|Every intermediate value is known.|The process had a unique cause.','Many histories can have the same endpoints.','Imagine an unobserved excursion.'),
   reason:opts(1,'If two proposed histories agree at both ends, which additional observation could distinguish them?','A reading where their predictions differ.|A second copy of the initial value.|Only the color of the plot.','Useful evidence separates possible histories.','Locate their greatest separation.'),
   controls:[['Proposed history',['Flat','Rise and return','Fall and return']],['Evidence',['Ends only','Middle too']]],
   trials:[[0,0,'Inspect a flat candidate.'],[1,0,'Compare another history at its ends.'],[1,1,'Reveal the middle observation.']],
   film:[[0,0],[1,0],[1,1],[2,1]],
   observe(a,b){
     const y=[5,7,3][a];
     return state(a,b,[['Proposed middle',y],['Observed endpoints','5 and 5'],['Observed middle',b?y:'Missing'],['Candidates compatible',b?1:3]],
       'Dashes show one proposed history. Circles mark observations. All three histories agree at the endpoints. An extra observation can separate these three candidates without establishing every detail of the intervening path.','Separate the hypothesized curve from measured points.',{y});},
   paint:({b,y},s)=>{
     const p=grid(2,8,0,2);
     return ['Three possible histories',b?'Middle observed':'Only endpoints observed',
       p.chart+p.trace([[0,5],[1,y],[2,5]],Violet,6,'9 10')+p.mark(0,5)+p.mark(2,5)+(b?p.mark(1,y,Gold):'')+
       beacon(p.X(2*s.glide),p.Y(5+(y-5)*(1-Math.abs(2*s.glide-1))),Violet)];
   },
   guide:number('An amount rises from five to seven and returns to five. Find its net change.',0,'marks','The final and initial values agree.','Separate total movement from change.'),
   transfer:i=>snapshots(i,false),advanced:i=>snapshots(i,true)
 });
 function turnover(i,rev){
   const n=i+12,k=1+i%4,d=2+i%3,x=k+(!rev&&i%2?d:0),y=k+(rev||i%2===0?d:0),extra=rev?d+(i%2?-1:1):0;
   return specimen('Two fixed-volume pools each keep '+n+' markers throughout. A retains '+(n-x)+' originals and B retains '+(n-y)+'. Each lost original leaves once, replaced immediately. '+(rev?'In A, '+times(extra,'replacement departure occurs','replacement departures occur in sequence')+', each followed by a new arrival.':'')+' No other crossings occur.',
     number(rev?'How many arrivals were there in A, including later replacements?':'How many arrivals were there in B?',rev?x+extra:y,'arrivals',
       'Each departure has one matching arrival, including any departures by newcomers.','Start with the original members that left.'),
     choice(i,'Which pool had more total crossings?',x+extra>y?'A':'B',(x+extra>y?'B':'A')+'|They were equal.',
       'Each matched replacement gives two boundary crossings. Final identity counts can hide exchanges among newcomers.','Include every stated replacement before comparing.'));
 }
 run(64,{
   title:'A pool without a pause',goal:'Reconstruct turnover from member identity and exchange evidence despite unchanged concentrations.',
   prediction:opts(0,'Two pools keep equal totals throughout. Can their members have different histories?','Yes, turnover can differ.|No, each marker must stay.|Only when one pool changes size.','A total does not identify individual members.','Look for the original outlines.'),
   reason:opts(1,'Why can counting missing originals underestimate all departures?','A replacement can also leave.|Each missing original must leave twice.|A steady count forbids arrivals.','The inventory can turn over repeatedly. A later replacement may itself be replaced.','Trace one position across three frames.'),
   controls:[['History',['Still','Three replaced','Three then two more']],['Evidence',['Totals only','Member marks','Crossings']]],
   trials:[[0,0,'Inspect the still total.'],[2,0,'Compare the total after several exchanges.'],[2,1,'Count the original outlines.'],[2,2,'Check all crossings.']],
   film:[[0,0],[1,1],[2,2],[0,1]],
   observe(a,b){
     const lost=a?3:0,arr=[0,3,5][a];
     return state(a,b,[['Pool amount',9],['Original members',b?9-lost:'Hidden'],['Recorded arrivals',b===2?arr:'Hidden'],['Recorded departures',b===2?arr:'Hidden']],
       'Matched swaps keep the amount and volume fixed. Circles mark remaining originals and diamonds mark new members in the identity view. In the last history, three originals and then two of their replacements depart. A count of crossings includes both directions.','Compare the two active histories with the same number of surviving originals.',{lost,arr});
   },
   paint:({a,b,lost,arr},s)=>[['Still history','First exchange','Repeated exchange'][a],['Total only · 9','Original rings · '+(9-lost),'Crossings · '+(2*arr)][b],
     (b?tray(9,lost,s):panel(211,96,378,252)+many(9,j=>shade(270+65*(j%5),164+84*Math.floor(j/5),20,Gray))+scan(247,355,308,s))+
     (b===2?arrow(72,242,178,242,Violet)+tag(122,204,arr,Violet)+arrow(615,242,729,242,Cyan)+tag(676,204,arr):'')],
   guide:number('Nine markers remain. Three original members left and two of their replacements later departed. Each departure was matched. How many arrivals?',5,'arrivals','All five departures required replacements.','Do not stop at the original members.'),
   transfer:i=>turnover(i,false),advanced:i=>turnover(i,true)
 });
})(typeof window==='undefined'?globalThis:window);
