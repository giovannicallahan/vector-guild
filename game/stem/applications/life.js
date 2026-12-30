/* U04-P02, P03, P05, P06. Synthetic teaching models only.
   See docs/stem/world-{genetics,evolution,anatomy,ecology}.md for assumptions
   and sources. NHGRI Pedigree and Polygenic Trait, OpenStax Biology 2e
   ``18,20,45 and Anatomy & Physiology 2e ``1,4,7,9,11,19–22. */
(function(w){
 'use strict';
 (w.MiraApplicationBooks ||= []).push(({add,range,dial,flag,result,plate,measure,seq,flow,figure,line,dot,text})=>{
   const gold='#ffd195',mint='#8af5df';
   const signed=x=>x>0?'+'+x:String(x);
   const draw=(part,values)=>plate('U04-P05-'+part,values);
   add('U04-P02-C04-CAP',{
     brief:'Two plants score 13 and 17. A two-point model permits only 10 or 18. Build an alternative with base 10, two units per pigment copy and one shared environmental offset between −1 and +1. Match both scores.',
     controls:[range('Copies A',0,4),range('Copies B',0,4),range('Shared offset',-1,1,0)],
     action:'Compare predictions',clue:'The shared offset cancels when you subtract A from B. How many copies account for that difference?',
     run(a,b,d){
       const p=10+2*a+d,q=10+2*b+d;
       const row=(y,name,value,target)=>text(20,y+6,name)+line(50,y,318,y,'#54839e')+
         line(50+(target-9)*26,y-18,50+(target-9)*26,y+18,gold,4)+
         dot(50+(value-9)*26,y,9)+text(340,y+6,value,mint);
       return result(p===13&&q===17,`Scores ${p} and ${q}. Errors ${signed(p-13)} and ${signed(q-17)}.`,
         figure(row(38,'A',p,13)+row(89,'B',q,17)+text(180,139,'Gold target · dot prediction',gold),
           `Predicted A ${p} versus 13. B ${q} versus 17.`),
         q-p!==4?'Changing both by the same offset cannot repair this gap. Look at how many more copies B has.':
         p!==13?'The gap fits. Move both scores by the same amount, keeping your copy counts in range.':
         'Both intermediate scores fit this additive model and exclude the two-point model. Other mechanisms could fit too.');
     },
     probe(n){
       const a=1+n%4,d=1+n%3;
       return measure(`Another pigment model starts at 8. Each copy adds ${d}, and shade subtracts 1. A reading of ${7+a*d} needs how many copies?`,a,
         'copies',`The shaded baseline is 7. Divide the remaining ${a*d} units by ${d}.`,'Undo the environmental shift before dividing.');
     }
   });
   add('U04-P02-C05-T01',{
     brief:'A banded parent and a plain bb parent have a banded child, a plain child and one unknown. B is dominant with complete expression. Rebuild the banded parent’s two copies, then predict the percentage of plain outcomes under equal transmission. No new alleles.',
     controls:[dial('First copy',['B','b']),dial('Second copy',['B','b']),range('Plain',0,100,0,'%',25)],
     action:'Trace inheritance',clue:'The plain child needed b from each parent. The banded parent also needs at least one B. Unknown appearance adds no constraint.',
     run(a,b,p){
       const plain=+(a==='b')+(b==='b');
       return result(plain===1&&p===50,`${a+b} × bb · ${plain*2} of 4 cells plain. Prediction ${p}%.`,
         figure(text(180,21,'Possible transmissions',gold)+[a,b].map((x,i)=>text(165+i*68,49,x)+
           [0,1].map(j=>dot(165+i*68,78+j*50,22,x==='b'?'#163f58':'#594733')+text(165+i*68,84+j*50,x+'b')).join('')).join('')+
           text(93,84,'b')+text(93,134,'b'),`Gametes ${a} and ${b}, each paired with b twice.`),
         plain===0?'BB transmits B every time, excluding the plain child.':
         plain===2?'bb could not explain the banded parent or the banded child.':
         p!==50?'Count possible transmissions. The missing appearance is neither a plain child nor a confirmed banded child.':
         'One copy of each allele fits. Half the equally likely transmissions produce bb. A small family need not split evenly.');
     },
     probe(n,advanced){
       const pairs=2+n%7+(advanced?7:0);
       return measure(`Across ${pairs*2} offspring from Bb × bb with equal transmission, how many plain offspring are expected on average?`,pairs,
         'offspring',`Each has probability ½ of bb, so the expectation is ${pairs*2} × ½.`,'Plain means both copies are b. This is an expectation, not a guarantee.');
     }
   });
   // A branch is defined by its set of descendants. Reversing either pair
   // or the root affects its position, never those descendants.
   function tree(order,marked=''){
     return figure(line(25,78,74,78)+line(74,40,74,116)+[40,116].map(y=>
       line(74,y,169,y)+line(169,y-18,169,y+18)).join('')+
       [...order].map((v,i)=>{const y=[22,58,98,134][i];
         return line(169,y,288,y)+dot(286,y,15,marked.includes(v)?'#824728':'#163f58')+text(286,y+6,v)+
           (marked.includes(v)?text(329,y+6,'◆',gold):'');
       }).join(''),`Top pair ${order.slice(0,2)}, lower pair ${order.slice(2)}. Marked ${marked||'none'}.`);
   }
   add('U04-P03-C04-T01',{
     brief:'Archive evidence shows A and C have crests. B and D lack them. The root lacked a crest but carried a stripe that all four retain. Rebuild a tree and put a single gain on a pair branch with no losses. Match the crest observations.',
     controls:[dial('Sister pairs',['ABCD','ACBD','ADBC']),flag('Lower branch'),flag('Map old stripe')],
     action:'Map descendants',clue:'A gain reaches every tip below its branch. An old stripe retained in all tips does not distinguish a particular pair.',
     run(order,bottom,stripe){
       const reached=stripe?order:order.slice(+bottom*2,+bottom*2+2);
       const errors=[...'ABCD'].filter(x=>reached.includes(x)!=='AC'.includes(x));
       return result(!errors.length,`${stripe?'Stripe':'Crest'} reaches ${reached}. Conflicts with crest data · ${errors.join(', ')||'none'}.`,tree(order,reached),
         stripe?'The old stripe was already present at the root. It cannot identify the later crest branch.':
         !order.startsWith('AC')?'A and C meet at the root here. Giving that ancestor a crest would include unmarked tips.':
         bottom?'The pairing works. Your chosen branch currently sends the crest to B and D.':
         'One gain on the AC branch reaches exactly the two crested tips. The ancestral stripe contributes no evidence for that pair.');
     },
     probe(n){
       const groups=2+n%5,size=2+n%4;
       return measure(`A crestless root has ${groups} separate branches each leading to ${size} entirely crested tips, plus a bare branch. Losses are excluded. What is the minimum number of gains?`,groups,'gains',
         'One post-root gain covers each fully crested branch.','A gain shared by the branches would require a crested root.',{[groups*size]:'Descendants can inherit the same gain.'});
     }
   });
   add('U04-P03-C04-T03',{
     brief:'A gallery needs D at the top and B at the bottom. Turn whole junctions on the AB and CD tree to satisfy both labels. Mark the tip that travels with D when the root rotates.',
     controls:[flag('Turn root'),flag('Turn AB'),flag('Turn CD'),dial('Partner',['A','B','C','D'])],
     action:'Hang the tree',clue:'A root turn swaps two whole blocks. Turning a smaller junction only reverses the labels within its block.',
     run(root,ab,cd,p){
       const a=ab?'BA':'AB',b=cd?'DC':'CD',order=root?b+a:a+b;
       return result(order==='DCAB'&&p==='C',`Top to bottom ${order.split('').join(' · ')}. Marked ${p}.`,tree(order,p),
         !root?'The CD branch is still below AB. A turn inside either pair cannot lift that branch.':
         !cd?'CD is now above AB. Look at the order within the upper junction.':
         ab?'B must occupy the last position. Look at the lower junction.':
         p!=='C'?'The outline fits. Follow D inward to the first fork, then trace out the other child.':
         'The drawing changes. D and C still share the same recent junction.');
     },
     probe(n){
       const k=2+n%4;
       return measure(`A root joins two groups of ${k} tips each. A starts first. Turn the root only, preserving order within each block. What is A’s new position, counting from 1?`,
         k+1,'position',`The ${k} tips in the other block now precede A.`,'Move A’s whole block below the other block.');
     }
   });
   add('U04-P03-C04-CAP',{
     brief:'Rebuild the same two sister pairs as reference DC | BA, with A in the first pair. Give each tip one slot. Either order at each fork is valid.',
     controls:seq(4,i=>dial('Slot '+(i+1),['A','B','C','D'],[0,2,1,3][i])),
     action:'Audit both forks',clue:'The ordering of individual labels can vary. Compare unordered pairs and make sure each tip occurs once.',
     run(...tips){
       const order=tips.join(''),pairs=[tips.slice(0,2),tips.slice(2)].map(p=>p.sort().join('')),distinct=new Set(tips).size;
       const match=pairs.filter(p=>p==='AB'||p==='CD').length;
       return result(distinct===4&&pairs[0]==='AB',`${distinct} distinct tips. Branches ${pairs.join(' and ')}.`,tree(order),
         distinct!==4?'A repeated tip displaces another lineage. Account for all four before comparing relationships.':
         match!==2?'Rotation never separates D from C or B from A. One of those partnerships was broken.':
         pairs[0]!=='AB'?'This is the same topology. The display constraint additionally puts A’s pair first.':
         'Both paired sets survive. Only the drawing order differs from the reference.');
     },
     probe(n){
       const k=1+n%4;
       return measure(`A different rooted tree has ${k} specified two-child junctions. Each may turn independently once or stay, and every tip is unique. How many distinct display orders result?`,2**k,
         'orders',`Each of the ${k} binary choices doubles the number of arrangements.`,'Count both states of each specified junction, including the original drawing.');
     }
   });
   add('U04-P03-C05-T02',{
     brief:'In a fictional contact zone, ordinary fertile exchange links A to B and B to C. D is completely isolated from each despite contact. E only looks similar. Under this exercise’s reproductive criterion, map A’s connected group. Leave untested E unresolved.',
     controls:[flag('A'),flag('B'),flag('C'),flag('D'),dial('E',['Inside','Outside','Unknown'])],
     action:'Trace exchange',clue:'A connected population can exchange genes along a chain. Appearance alone cannot resolve a boundary.',
     run(a,b,c,d,e){
       const group=[...'ABCD'].filter((v,i)=>[a,b,c,d][i]).join('');
       const art=figure(line(40,55,130,55)+line(130,55,220,55)+line(265,24,265,87,gold,5)+
         [...'ABCD'].map((v,i)=>dot(40+i*90,55,21,group.includes(v)?'#93602b':'#14314d')+text(40+i*90,61,v)).join('')+
         text(180,125,'E · '+e,gold),'A connects to B and B to C. D is isolated. E has no contact record.');
       return result(group==='ABC'&&e==='Unknown',`Mapped ${group||'no populations'}. E recorded as ${e.toLowerCase()}.`,art,
         d?'The supplied complete barrier separates D despite contact.':
         group!=='ABC'?'Start with A and follow all paths of fertile exchange, including the link through B.':
         e!=='Unknown'?'No contact evidence was supplied for E. Similar appearance cannot establish exchange or isolation.':
         'A, B and C form one connected group in this model. D has a demonstrated barrier. E remains untested.');
     },
     probe(n){
       const a=2+n%4,b=1+n%3;
       return measure(`A survey documents ${a} disconnected pairs, each with free exchange inside it, and ${b} solitary populations. Complete barriers separate all the groups. How many reproductive groups are supported?`,a+b,
         'groups',`Each pair contributes one group. Add ${b} isolated populations.`,'Count internally connected groups.',{[2*a+b]:'That counts populations before grouping the exchanging pairs.'});
     }
   });
   const anatomy=(part,spec)=>add('U04-P05-'+part,spec);
   const sides=['Right','Left'];
   anatomy('C01-T01',{
     brief:'A front-view sticker is 6 grid units left of center. Set that same anatomical shoulder on an upright back view. File its signed back-view coordinate with screen right positive.',
     controls:[range('Camera',0,315,0,'°',45),dial('Shoulder',sides,1),range('Screen x',-8,8,0,'',2)],
     action:'Register the views',clue:'At 0° the figure faces you. A half-turn exchanges screen sides. The subject keeps their own right shoulder.',
     run(yaw,side,x){
       const r=side==='Right',at=+(6*(r?-1:1)*Math.cos(yaw*Math.PI/180)).toFixed(2);
       return result(yaw===180&&r&&x===6,`${side} shoulder · projected x ${signed(at)} · filed x ${signed(x)}.`,
         draw('C01-T01',{yaw:yaw/45,side:+!r}),
         yaw!==180?'A side or oblique view compresses horizontal separation. Turn halfway from the front.':
         !r?'The front sticker was on your left, opposite the subject’s own left. Keep the same anatomical side.':
         x!==6?'The half-turn preserves the distance and reverses the screen sign.':'The subject’s right projects left from the front and right from behind.');
     },
     probe(n){
       const x=(2+n%8)*(n%2?1:-1);
       return measure(`A back view places a shoulder at x = ${signed(x)}. What is its signed screen coordinate in a front view of the same scale, with right positive?`,-x,'units',
         'A half-turn reverses the horizontal coordinate.','Keep the distance, exchange screen sides.');
     }
   });
   anatomy('C01-T02',{
     brief:'Atlas points A (2, 3, 5), B (7, 1, 5), C (2, 1, 4). Set a standard section through A and B only. Here x points left, y toward the head, z toward the front. The inset shows orientation only.',
     controls:[dial('Plane',['Sagittal','Frontal','Transverse']),range('Position',0,7),range('Inset view',1,3)],
     action:'Cut the section',clue:'Sagittal fixes x, frontal fixes z and transverse fixes y. Find the coordinate that agrees at A and B.',
     run(p,z,view){
       const j=['Sagittal','Frontal','Transverse'].indexOf(p),axis=[0,2,1][j],keep=[[2,3,5],[7,1,5],[2,1,4]].map((a,i)=>a[axis]===z?'ABC'[i]:'').join('');
       return result(keep==='AB',`${'xyz'[axis]} = ${z}. Section contains ${keep||'no markers'}.`,draw('C01-T02',{plane:j,view:view-1}),
         axis!==2?'This coordinate differs at A and B. Rotating the viewing angle cannot change the slice.':
         z!==5?'The plane is parallel to both markers’ shared plane. Slide it onto their common coordinate.':
         'A and B share the front coordinate. C lies one unit outside that frontal section.');
     },
     probe(n){
       const a=1+n%4,dist=2+n%5;
       return measure(`A transverse section fixes y = ${a}. A marker sits at (4, ${a+dist}, 8). How far must the section move toward the head to touch it?`,dist,'units',
         `The y difference is ${a+dist} − ${a}.`,'The transverse section moves along the superior axis.');
     }
   });
   anatomy('C01-CAP',{
     brief:'Restore a transverse section recorded from the head. The spine is at the top of the page. A pin was 4 units to the right. Recover its anatomical side and the signed x coordinate when the same page is turned upright, spine down. Screen right is positive.',
     controls:[dial('Look from',['Feet','Head']),flag('Half-turn page'),dial('Pin side',sides),range('Upright x',-6,6,0,'',2)],
     action:'Align the section',clue:'From the head with the spine down, your right is the subject’s right. Turning the page reverses both screen axes.',
     run(from,flip,side,x){
       const head=from==='Head',left=side==='Left',screen=4*(left?1:-1)*(head?-1:1)*(flip?-1:1);
       return result(head&&flip&&screen===4&&x===-4,`Spine ${flip?'at top':'at bottom'} · pin x ${signed(screen)} · filed upright x ${signed(x)}.`,
         draw('C01-CAP',{eye:+head,page:+flip,side:+left}),
         !head?'This view looks from the feet. That reverses the horizontal mapping for the same page orientation.':
         !flip?'The vertebral body marks the posterior edge. Match the archived top landmark.':
         screen!==4?'This places the pin on the opposite side of the archived page.':
         x!==-4?'The return half-turn reverses the horizontal sign without changing the distance.':
         'The head view and page turn each reverse the screen mapping. The archived right pin belongs to the subject’s left.');
     },
     probe(n){
       const a=2+n%8;
       return measure(`Keep one viewing direction. A pin moves from screen x = −${a} to its new position after a page half-turn. What horizontal distance separates its two screen positions?`,2*a,'units',
         `The pin moves from −${a} to +${a}.`,'Include the distances on both sides of center.',{[a]:'That measures one distance from center.'});
     }
   });
   anatomy('C02-T02',{
     brief:'An atlas maps two opposite pulls at 30° and 210°. Lay down two parallel collagen bundles along their common axis. Either end of a bundle can point toward the pull.',
     controls:[range('Bundle A',0,330,0,'°',30),range('Bundle B',0,330,90,'°',30)],
     action:'Check alignment',clue:'An axis repeats every 180°. Opposite directions use the same line of tension.',
     run(a,b){
       const segment=(x,y,dir,width,color,r=64)=>{
         const dx=r*Math.cos(dir*Math.PI/180),dy=-r*Math.sin(dir*Math.PI/180);
         return line(x-dx,y-dy,x+dx,y+dy,color,width);
       };
       const count=+(a%180===30)+(b%180===30);
       return result(count===2,`${count} of 2 axes parallel to the pull.${a%180===b%180?' Bundles parallel.':' Bundles cross in orientation.'}`,
         figure([a,b].map((angle,i)=>segment(92+i*176,78,30,4,gold,76)+segment(92+i*176,78,angle,10,mint)).join(''),
           `Gold load line at 30°. Fibers at ${a} and ${b} degrees.`),
         count<2?'Align each bundle with the load axis. A right-angle turn makes an axis perpendicular, even when the two fibers match each other.':
         'Both bundles align with both pull directions. Alignment alone cannot give a failure force.');
     },
     probe(n){
       const a=10+10*(n%8);
       return measure(`A bundle runs at ${a}°. Give the opposite heading on the same axis between 180° and 359°.`,a+180,'°',
         `The opposite heading is ${a}° + 180°.`,'Use half a turn.');
     }
   });
   anatomy('C02-CAP',{
     brief:'File three cropped windows by role. A has a flat continuous sheet with one free surface. B contains parallel collagen. C shows branching cells with long axons. Mark whether these crops identify a unique organ.',
     controls:[...['A','B','C'].map(x=>dial('Role '+x,['Signal','Lining','Tension'])),flag('Exact organ known',true),dial('Inspect',['A','B','C'])],
     action:'File the tissue labels',clue:'Distinguish a continuous boundary, aligned material outside cells and a long conducting process.',
     run(a,b,c,known,card){
       const errors=[a!=='Lining',b!=='Tension',c!=='Signal'],miss=errors.findIndex(Boolean);
       return result(miss<0&&!known,`A ${a}, B ${b}, C ${c}. ${known?'Organ specified.':'Organ unresolved.'}`,
         draw('C02-CAP',{card:'ABC'.indexOf(card),layer:1}),
         miss>=0?['A forms a sheet. Its free surface supports a boundary function.','B’s parallel extracellular fibers resist pulling along their length.','C’s long axons support communication over distance.'][miss]:
         known?'Many organs contain these same tissues. A crop cannot locate the source uniquely.':
         'These features support the three roles. The organ of origin remains uncertain.');
     },
     probe(n){
       const a=2+n%6,b=3+n%3;
       return measure(`A second slide shows ${a} separate continuous sheets and ${b} free collagen bundles. Each sheet borders a channel on one side. How many channel linings are supported?`,a,'linings',
         'Only a continuous sheet borders a channel in this drawing.','Separate boundary evidence from support tissue.',{[a+b]:'Fibers alone do not show a continuous lining.'});
     }
   });
   const bones=['Sternum','Clavicle','Humerus','Vertebra','Rib','Scapula'];
   anatomy('C03-T01',{
     brief:'Repair the bony route from sternum to humerus. Install both intermediate bones in order. Count the axial bones on this four-bone route, including the endpoints.',
     controls:[dial('First link',bones),dial('Second link',bones),range('Axial count',0,4)],
     action:'Join the skeleton',clue:'Trace the collarbone from the sternum to the shoulder blade. A limb girdle belongs to the appendicular skeleton.',
     run(a,b,count){
       const path=['Sternum',a,b,'Humerus'],links=new Set(['SternumClavicle','ClavicleScapula','ScapulaHumerus']);
       const made=path.slice(1).filter((x,i)=>links.has(path[i]+x)).length;
       return result(made===3&&count===1,`${path.join(' → ')}. ${made} of 3 expected forward links.`,
         draw('C03-T01',{bone:bones.indexOf(a==='Clavicle'?b:a),detail:0}),
         a!=='Clavicle'?'Start at the joint between the sternum and the shoulder girdle. A rib stays in the thoracic cage.':
         b!=='Scapula'?'The arm bone sits in the socket of the shoulder blade. Restore that connection.':
         count!==1?'The shoulder girdle travels with the limb division. Only the chest endpoint belongs to the axial skeleton.':
         'The sternum is axial. The clavicle joins it to the scapula, which articulates with the humerus.');
     },
     probe(n){
       const a=2+n%6,b=2+n%3;
       return measure(`A tray contains ${a} rib pieces, one sternum, ${b} clavicle pieces and two scapulae. Count the axial pieces.`,a+1,'pieces',
         'Ribs and sternum are axial. The shoulder girdle is appendicular.','Count only the thoracic cage pieces.');
     }
   });
   anatomy('C03-T02',{
     brief:'A two-step motion needs 40° of flexion followed by 20° of sideways motion. Select an ideal joint and set the two commands. The hinge only follows flexion. The inset shows the primary angle.',
     controls:[dial('Joint',['Hinge','Ball joint']),range('Flexion',-40,40,0,'°',20),range('Sideways',-40,40,0,'°',20)],
     action:'Move the joint',clue:'A hinge can reverse along its one axis. That reversal does not add a second axis.',
     run(j,a,b){
       const ball=j==='Ball joint',y=ball?b:0;
       return result(a===40&&y===20,`Actual angles ${a}° and ${y}°. Remaining ${40-a}° and ${20-y}°.`,
         draw('C03-T02',{joint:+ball,turn:2+a/20}),
         !ball?'Sideways input is blocked by the hinge. Opposite bends would still share one axis.':
         a!==40?'The mechanism permits both paths. Correct the primary flexion command.':
         y!==20?'The first angle fits. The second command controls a different rotation.':
         'The ideal ball and socket supports both commands independently.');
     },
     probe(n){
       const k=2+n%6;
       return measure(`A simple mechanism contains ${k} independent hinges and one ideal ball and socket with three axes. How many independent rotation axes are available in total?`,k+3,'axes',
         `Each hinge adds one and the socket adds three, giving ${k+3}.`,'Opposite movements share one axis.');
     }
   });
   const stops=['Right heart','Pulmonary artery','Lung bed','Pulmonary vein','Left heart','Systemic artery','Body bed','Systemic vein'];
   anatomy('C04-T01',{
     brief:'A tracer starts in the right heart. Advance to the first vessel returning blood from the lungs. File its vessel type and predict how many more single steps reach the body capillaries. Each move advances one stop.',
     controls:[range('Move tracer',0,7),dial('Vessel',['Artery','Vein']),range('Steps left',0,7)],
     action:'Follow the tracer',clue:'A vein carries blood toward a heart chamber. Pass the lung bed before tracing the return route.',
     run(i,v,extra){
       return result(i===3&&v==='Vein'&&extra===3,`Stop ${i} · ${stops[i]}. After ${extra} more · ${stops[(i+extra)%8]}.`,
         draw('C04-T01',{segment:i,overlay:0}),
         i!==3?'Find the segment just after lung exchange, before the left heart.':
         v!=='Vein'?'Returning blood is oxygen-rich here, but the direction toward the heart defines a vein.':
         extra!==3?'Count movements, starting with the step into the left heart.':
         'The pulmonary vein returns blood to the left heart. Systemic artery and body bed follow.');
     },
     probe(n){
       const k=1+n%5;
       return measure(`In this eight-stop loop, start at the right heart and finish ${k} complete laps. Then advance through the pulmonary artery to the lung bed. How many single steps in all?`,8*k+2,'steps',
         `Each lap takes eight steps. The pulmonary artery and lung bed add two.`,'Count moves from the starting point, not the starting point itself.');
     }
   });
   anatomy('C04-T02',{
     brief:'In a membrane model, blood-side pressures are O₂ 4 and CO₂ 7. Adjust air-side pressures for an O₂ drive of 3 toward blood and a CO₂ drive of 2 toward air. Use simulated units. Only each gas’s own pressure difference matters.',
     controls:[range('Air O₂',0,10,4,' u'),range('Air CO₂',0,10,7,' u')],
     action:'Compare gradients',clue:'Net diffusion points from higher to lower partial pressure. Set a higher air pressure for inward drive and a lower one for outward drive.',
     run(o,c){
       const a=o-4,b=c-7;
       function arrow(y,k,label){
         const end=180+15*k;
         return text(54,y+5,label)+line(180,y,end,y,mint,4)+text(end,y+6,k>0?'▶':k<0?'◀':'●',gold,19);
       }
       const reading=`Air minus blood · O₂ ${signed(a)} u, CO₂ ${signed(b)} u. Positive points to blood.`;
       return result(a===3&&b===-2,reading,figure(text(106,24,'Air',gold)+text(265,24,'Blood',gold)+line(180,32,180,147,'#477799',5)+
         arrow(64,a,'O₂')+arrow(120,b,'CO₂'),reading),
         a<=0?'Oxygen needs higher partial pressure on the air side to drive it into blood.':
         b>=0?'CO₂ must have a higher partial pressure in blood. Oxygen pressure cannot reverse this gradient.':
         a!==3||b!==-2?'Both directions fit. Subtract the blood value from each air value to match the two magnitudes.':
         'The two gases move in opposite net directions. This pressure model does not measure a transfer rate.');
     },
     probe(n){
       const p=5+n%4,g=1+n%3;
       return measure(`A separate CO₂ record has air pressure ${p} u and blood pressure ${p+g} u. Compute the signed air-minus-blood gradient.`,-g,'u',
         `${p} − ${p+g} = −${g}. The net drive points toward air.`,'Keep the subtraction order.',{[g]:'That is the magnitude. The air side is lower.'});
     }
   });
   anatomy('C05-CAP',{
     brief:'A reading rises 6 units. Wire three links so the response after link 2 rises and the final return opposes the initial change. Each switch reverses one sign. Set the correction magnitude to leave a residual of +2 units.',
     controls:[flag('Reverse 1'),flag('Reverse 2'),flag('Reverse 3'),range('Correction',1,8)],
     action:'Pulse the loop',clue:'Two reversals cancel. A negative loop has an odd total number of reversals. Add the signed correction to +6.',
     run(a,b,c,k){
       const s=a?-1:1,r=b?-s:s,returning=(c?-r:r)*k;
       return result(r>0&&6+returning===2,`Signal ${s>0?'up':'down'} · response ${r>0?'up':'down'} · return ${signed(returning)} · residual ${signed(6+returning)} u.`,
         draw('C05-CAP',{a:+a,b:+b,c:+c}),
         r<0?'The recorded response rose. Trace the first two arrows together before inspecting the return.':
         returning>0?'The return adds to the disturbance. A negative loop must reverse the overall sign.':
         6+returning!==2?'The return direction is right. The magnitude also matters for the requested residual.':
         'The signed response and residual fit. The signs alone would not determine the size or timing of the correction.');
     },
     probe(n){
       const d=4+n%6,k=1+n%3;
       return measure(`A simulated reading begins ${d} units below target. One opposing return raises it by ${k}. What signed deviation remains?`,k-d,'units',
         `Start at −${d} and add ${k}.`,'Below the target is negative.');
     }
   });
   const routes=['Tendon','Motor nerve','Capillary'];
   anatomy('C06-T02',{
     brief:'Repair a muscle atlas. Route the activation signal, oxygen delivery and force transmission through three distinct links. The inset shows correctly routed input layers. Its absence says nothing about immediate muscle failure.',
     controls:['Activation','Oxygen','Force'].map(x=>dial(x,routes)),
     action:'Connect the layers',clue:'An axon carries a signal. Blood supplies tissue. A pull needs a continuous mechanical attachment.',
     run(a,b,c){
       const active=a==='Motor nerve',supply=b==='Capillary',pull=c==='Tendon';
       const ready=active&&supply&&pull;
       return result(ready,`Activation ${active?'mapped':'missing'} · oxygen ${supply?'mapped':'missing'} · force ${pull?'mapped':'missing'}.`,
         active||supply?draw('C06-T02',{paths:active&&supply?2:active?0:1,joint:1}):flow('No input route','Muscle',pull?'Bone':'No attachment'),
         !active?'Activation must reach a muscle fiber from a motor neuron. Blood cannot carry that nerve signal.':
         !supply?'The signal route fits. Oxygen arrives with the blood supply to the muscle.':
         !pull?'Delivery is mapped. Connect the contracting muscle to bone with a tensile structure.':
         'Motor neurons signal, capillaries deliver oxygen and a tendon transmits tension. The diagram does not predict contraction timing.');
     },
     probe(n){
       const a=2+n%4,b=1+n%3;
       return measure(`An atlas has ${a} axon paths, ${b} blood paths and one tendon. Hide the motor-signal layer. How many paths still carry oxygen toward muscle?`,b,'blood paths',
         'The blood routes remain visible. The tendon carries force.','Count routes by role, not by visibility alone.',{[b+1]:'The tendon transmits a pull.'});
     }
   });
   anatomy('PROJECT',{
     brief:'A spherical landmark has radius 2 and center at left 2, front 1, height 4. Reconstruct its widest horizontal section. Tag a thin epithelial sheet by role, select feedback that opposes excess warmth with heat input fixed, and mark whether the image establishes a numerical heat-loss rate.',
     controls:[dial('Plane',['Frontal','Transverse','Sagittal']),range('Cut',0,7,1,' u'),dial('Sheet',['Contraction','Lining','Signal']),
       dial('Heat loss',['Same','Less','More']),flag('Rate known',true)],
     action:'Publish this annotation',clue:'A central slice has diameter twice the radius. For a warm deviation, more heat leaving opposes the change. A still picture only gives spatial evidence.',
     run(plane,offset,role,heat,known){
       const j=['Transverse','Frontal','Sagittal'].indexOf(plane);
       const v={plane:j,offset,effect:['More','Same','Less'].indexOf(heat)};
       const m=w.PlanetLessons['U04-P05-PROJECT'].experiment(v).model;
       const size=+(2*m.width).toFixed(2);
       return result(!j&&size===4&&role==='Lining'&&heat==='More'&&!known,
         `${plane} profile ${size} u across. ${role} · ${heat.toLowerCase()} heat loss · rate ${known?'claimed':'unresolved'}.`,draw('PROJECT',v),
         j?'A horizontal cut fixes the height coordinate. Other planes can show a wide circle at a different coordinate.':
         size!==4?'This slice misses the center. Move it toward the center height and watch the section grow.':
         role!=='Lining'?'A thin epithelial layer forms a continuous boundary. It does not show contractile fibers or axons.':
         heat!=='More'?'With input fixed, excess warmth calls for a net increase in heat leaving.':
         known?'A heat-loss rate needs a measurement over time. The section gives shape only.':
         'Your central section, tissue role and opposing arrow agree. The actual rate stays unmeasured.');
     },
     probe(n){
       const r=3+n%5;
       return measure(`A separate spherical annotation has radius ${r} units. How wide is its central profile?`,2*r,'units',
         `A central section spans two radii, or ${2*r} units.`,'The center-to-edge distance is half the width.',{[r]:'The full profile extends to both sides of the center.'});
     }
   });
   add('U04-P06-C03-T03',{
     brief:'In a fictional flower model the visitor receives one score point per nectar unit and spends 2 points traveling. The plant gains 6 points from a pollen delivery and spends 1 per nectar unit. Set the offer and delivery to benefit both relative to no visit.',
     controls:[range('Nectar',0,8,1,' units'),flag('Pollen delivered')],
     action:'Run the visit',clue:'Subtract each participant’s own costs from its own gain. A zero net benefit counts as neutral.',
     run(n,pollen){
       const a=(pollen?6:0)-n,b=n-2;
       return result(a>0&&b>0,`Plant ${signed(a)} points · visitor ${signed(b)} points.`,
         flow('Plant '+signed(a),n+' nectar','Visitor '+signed(b))+flow('Visitor',pollen?'Pollen':'No delivery','Plant'),
         !pollen?'Without pollen delivery, the plant gains nothing from this visit and still pays for nectar.':
         b<=0?'The offered nectar does not exceed travel cost. The visitor needs a positive net gain.':
         a<=0?'The offer uses up the plant’s gain from pollination. Leave a positive margin for both.':
         'Both net effects are positive in this comparison. Other conditions can change the interaction.');
     },
     probe(n){
       const cost=2+n%4,gain=cost+3+n%3;
       return measure(`A second flower gains ${gain} points from delivery and spends 1 per nectar unit. Travel costs ${cost}. What is the smallest whole offer that leaves both parties strictly better off?`,cost+1,'units',
         `The visitor needs more than ${cost}. The smallest whole offer is ${cost+1}, below the plant gain.`,'An offer equal to travel cost leaves zero visitor benefit.');
     }
   });
   add('U04-P06-C03-CAP',{
     brief:'In a path model, one extra hunter point lowers grazers by 2 points. Each extra grazer point lowers plants by 1. Reconstruct a +6 plant response, then isolate either link that would erase this indirect effect.',
     controls:[range('Hunters',-4,4,0),dial('Remove',['Neither','Hunter link','Grazer link']),range('After cut',-2,2,1)],
     action:'Compare the paths',clue:'Follow both negative links in sequence. When a link is cut, only the contribution along that path becomes zero.',
     run(x,cut,y){
       const g=-2*x,p=-g,g2=cut==='Hunter link'?0:g,p2=cut==='Grazer link'?0:-g2;
       return result(p===6&&cut!=='Neither'&&p2===y,`Intact plant effect ${signed(p)}. Test path · grazers ${signed(g2)}, plants ${signed(p2)}. Filed ${signed(y)}.`,
         flow('Hunter '+signed(x),'Grazer '+signed(g),'Plant '+signed(p))+flow('Cut test',signed(g2),signed(p2)),
         p!==6?'The two sign reversals preserve the hunter change’s sign and the first link doubles its size.':
         cut==='Neither'?'Both effects still propagate. Break either link to test the missing path.':
         y!==0?'Record the contribution of this path alone. With either link missing, its signal cannot reach plants.':
         'The intact path gives +6. Removing either link eliminates this contribution. Other ecosystem paths remain unknown.');
     },
     probe(n){
       const v=1+n%5,k=2+n%4;
       return measure(`In another path A falls by ${v}. B changes by −${k} times A’s change. C changes by −1 times B’s. What is the signed change in C?`,-v*k,'points',
         `B rises ${v*k} and C falls ${v*k}.`,'Carry the negative starting sign through both reversals.');
     }
   });
 });
})(typeof window==='undefined'?globalThis:window);
