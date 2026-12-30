/* U03-P02. McMurry, Organic Chemistry ``5.5, 12.8, 13.5, 15.3 and
   20.4. Assumptions and primary links in docs/stem/world-organic-chemistry.md.
   All intensities, pKa shifts and rotations below are simulated. */
(function(w){
 'use strict';
 (w.MiraApplicationBooks ||= []).push(({add,range,dial,flag,result,plate,measure,seq,flow,figure,line,dot,text})=>{
   const id=part=>'U03-P02-'+part;
   const ring=(k,v)=>plate(id(k),v);
   const labels=['R','S'];
   add(id('C03-T02'),{
     brief:'A damaged card shows 1 → 2 → 3 clockwise with group 4 toward you. Rebuild the A or B model to match that card. The page may turn freely. Enter the absolute label.',
     controls:[dial('Model',['A','B']),flag('4 toward me'),range('Turn page',0,180,0,'°',60),dial('Label',labels)],
     action:'Check the projection',clue:'With 4 behind the center, clockwise means R. Viewing the same object from the other side reverses the apparent order.',
     run(hand,front,roll,label){
       const cw=(hand==='A')!==front,match=front&&cw;
       return result(match&&label==='S',`${cw?'Clockwise':'Counterclockwise'} · 4 ${front?'toward':'away'} · filed as ${label}.`,
         ring('C03-T02',{hand:+(hand==='B'),side:+front,roll:roll/60}),
         !front?'The card puts the lowest group on the near side. A page rotation leaves depth unchanged.':
         !cw?'The priority order disagrees. Turning the paper preserves the sense of the loop. Try the other model.':
         label!=='S'?'You matched the picture. Reverse the direct reading because priority 4 faces you.':
         'You matched both the depth and the order. With 4 toward you, the clockwise image is S.');
     },
     probe(n){
       const a=2+n%5,b=1+(n*2)%4,c=3+n%3;
       return measure(`A second drawer has ${a} clockwise cards with 4 away, ${b} counterclockwise with 4 toward you and ${c} clockwise with 4 toward you. Count the R cards.`,
         a+b,'cards',`The first two groups both read R, giving ${a} + ${b}.`,'Reverse the reading only on cards where priority 4 is near.',{[a]:'A second set reads R when viewed from behind.'});
     }
   });
   add(id('C03-T03'),{
     brief:'A museum has an RR original and two unequal ends. Make a diastereomer and catalog its mirror beside it. Start each code at the methyl end.',
     controls:[flag('Flip upper'),flag('Flip lower'),dial('Mirror, upper',labels),dial('Mirror, lower',labels)],
     action:'Pair the records',clue:'A diastereomer here changes one letter of RR. A mirror reverses every stereocenter.',
     run(top,base,u,l){
       const a=labels[+top]+labels[+base],b=u+l,changes=+(a[0]!==u)+(a[1]!==l);
       return result(top!==base&&changes===2,`RR → ${a}. Your mirror ${b} changes ${changes} of 2 centers.`,
         ring('C03-T03',{top:+top,base:+base}),
         top===base?(top?'SS is the enantiomer of RR. The requested first record differs at just one center.':'Both centers still match RR. Invert either one to make a distinct diastereomer.'):
         changes<2?'The first record works. At each unchanged center, the proposed mirror kept the local handedness.':
         'The two new records are mirror partners. Each differs from RR at just one site.');
     },
     probe(n){
       const count=2+n%4,total=2**count;
       return measure(`A different asymmetric chain has ${count} independent centers, two configurations each, with no symmetry. How many configurations are diastereomers of one fixed structure?`,
         total-2,'structures',`There are 2^${count} choices. Remove the original and its unique mirror.`,'Count all strings of R and S. Exclude two special strings.',{[total]:'This includes the original and its mirror.',[total-1]:'One other configuration reverses every center.'});
     }
   });
   add(id('C03-CAP'),{
     brief:'Restore the mirror drawer. One archive entry exchanged a pair of sites twice, one did so three times, and one only turned the page. Find a mirror, rotate it as you wish, and predict the largest number of its four distinct labels that can line up with the original by a rigid rotation.',
     controls:[dial('Entry',['2 swaps','3 swaps','Page turn']),range('Rotate',0,330,0,'°',30),range('Best match',0,4,4,' sites')],
     action:'Check alignment',clue:'An odd exchange count reverses handedness. Try holding two marked sites still. What would happen to the other two?',
     run(entry,a,count){
       const mirror=entry==='3 swaps';
       return result(mirror&&count===2,`${entry} · view ${a}° · predicted overlap ${count}/4.`,
         ring('C03-CAP',{relation:+mirror,site:0,turn:a/30}),
         !mirror?'This entry still has the original handedness. An even number of swaps preserves the orientation.':
         count>2?'Three fixed vertices would force the fourth into place too. A mirror pair cannot match all four.':
         count<2?'A proper rotation can align any chosen pair of corresponding vertices of these regular tetrahedra.':
         'Two labels can line up. The last pair is exchanged. Rotating the display cannot undo the reflection.');
     },
     probe(n){
       const k=n%4+3,start=1+n%3,list=seq(k,i=>start+i);
       return measure(`Each copy of one chiral tetrahedron underwent a different number of single pair swaps. The counts are ${list.join(', ')}. How many copies retain the original handedness?`,
         list.filter(j=>j%2===0).length,'copies','Only an even number of pair exchanges restores the original orientation.','Each exchange toggles the orientation.');
     }
   });
   add(id('C04-CAP'),{
     brief:'Reconstruct a simulated acidity ladder. P has localized charge and pKₐ 9. Q has resonance sharing, lowering pKₐ by 4. R has both sharing and an adjacent withdrawing group, lowering it another 2. File the strongest and weakest acids. Record the drop attributable to withdrawal alone.',
     controls:[dial('Strongest',['P','Q','R']),dial('Weakest',['R','Q','P']),range('Extra drop',0,7,0,' pKₐ')],
     action:'Audit the ladder',clue:'Hold charge sharing constant to isolate the effect of the adjacent group. Lower pKₐ means a stronger acid.',
     run(low,high,drop){
       const p={P:9,Q:5,R:3},estimate=p.Q-drop;
       return result(low==='R'&&high==='P'&&estimate===p.R,
         `Filed endpoints ${p[low]} and ${p[high]}. Your Q → R shift predicts pKₐ ${estimate}.`,
         figure(Object.keys(p).map((k,j)=>{
           const x=67+113*j,y=122-10*p[k];
           return line(x,122,x,y,'#56bfe1',28)+text(x,149,k)+text(x,y-10,p[k]);
         }).join('')+line(238,122-10*estimate,338,122-10*estimate,'#ffcb7b',4),
         'Modeled pKa. P 9, Q 5, R 3. Amber line marks your prediction of '+estimate+'.'),
         low===high?'One compound cannot be both endpoints of this strict ladder.':
         low!=='R'||high!=='P'?'Sharing stabilizes the conjugate base. Additional withdrawal stabilizes it further, lowering pKₐ in this model.':
         estimate!==3?'Compare R with Q. Comparing it with P would mix both contributions.':
         'The comparison holds sharing fixed. Only the second 2-unit drop isolates the adjacent group here.');
     },
     probe(n){
       const shift=1+n%4,base=8+n%3;
       return measure(`Another model has localized pKₐ ${base+3}, sharing alone ${base}, both effects ${base-shift}. What is the positive drop from extra withdrawal?`,shift,
         'pKₐ units',`Hold sharing fixed and subtract ${base-shift} from ${base}.`,'Use the two records with shared charge.',{[shift+3]:'That subtraction includes the contribution from resonance.'});
     }
   });
   add(id('C05-T01'),{
     brief:'Find the simple reference with a strong, sharp absorption near 1715 cm⁻¹ and no broad O–H band. Place your probe in that diagnostic valley and record the nearest whole percent of light absorbed. Assume negligible reflection and scattering.',
     controls:[dial('Trace',['Alcohol','Ether','Ketone']),dial('Probe',[3340,2950,1715,1100],0,' cm⁻¹'),range('Absorbed',0,100,0,'%',5)],
     action:'Measure the valley',clue:'Read the transmittance scale. If 20 of every 100 rays pass, the remaining 80 are absorbed.',
     run(trace,x,abs){
       const v={record:['Alcohol','Ketone','Ether'].indexOf(trace),probe:[3340,2950,1715,1100].indexOf(x)};
       const pass=parseFloat(w.PlanetLessons[id('C05-T01')].experiment(v).rows[2][1]);
       const loss=Math.round(100-pass);
       return result(trace==='Ketone'&&x===1715&&abs===loss,`Probe ${x} cm⁻¹ · ${pass}% transmitted. Your balance totals ${pass+abs}%.`,
         ring('C05-T01',v),
         trace!=='Ketone'?'This trace lacks the strong carbonyl valley. Compare its reading near 1715 with the other traces.':
         x!==1715?'The candidate fits. Move the probe onto the narrow carbonyl band instead of a shared feature.':
         abs!==loss?'The vertical axis counts light that passed through. Your two percentages need to total 100.':
         'The carbonyl band fits the ketone among these references. The missing light gives its absorbed fraction.');
     },
     probe(n){
       const t=22+n%45;
       return measure(`At a synthetic O–H valley ${t}% of light passes. At a nearby baseline 94% passes. With no scattering or reflection, how many percentage points more light does the valley absorb?`,
         94-t,'points',`The drop in transmission is 94 − ${t}. The absorbed share rises by that amount.`,
         'Compare with the actual baseline.',{[100-t]:'That gives total absorption at the valley only.'});
     }
   });
   add(id('C05-CAP'),{
     brief:'A C₃H₈O trace shows broad O–H and nonexchangeable proton areas 18 and 3. Use the supplied reference spectra. Assign the structure and calibrate the two peaks in protons, largest first. Assume ideal resolution.',
     controls:[dial('Sample',['Propan-1-ol','Propan-2-ol','Methoxyethane']),range('Large peak',0,8,3,' H'),range('Small peak',0,8,2,' H')],
     action:'Integrate both peaks',clue:'Remove the one exchangeable H from the formula, then split the remaining H in the ratio of the two areas.',
     run(sample,a,b){
       const record=['Propan-1-ol','Propan-2-ol','Methoxyethane'].indexOf(sample);
       return result(record===1&&a===6&&b===1,`${sample} · ${record===2?'no O–H':'O–H present'} · your assignment covers ${a+b} H in the ratio ${a} ∶ ${b}.`,
         ring('C05-CAP',{record,trace:1}),
         record===2?'An ether has no O–H group. Recheck the broad infrared band.':
         record===0?'Both alcohols fit O–H. The two CH₂ groups here are distinct, so the spectrum would have three environments.':
         a+b!==7?'One H belongs to the exchangeable O–H. Fit the other seven H.':
         a!==6?'Both assigned peaks must use the same number of area units per proton.':
         'Two equivalent methyl groups supply six H together. The central CH contributes one.');
     },
     probe(n){
       const scale=2+n%6;
       return measure(`An ideal propan-2-ol scan has total area ${7*scale} for all nonexchangeable H. What combined area belongs to its equivalent methyl groups?`,6*scale,
         'area units',`Six of seven nonexchangeable H belong to the methyls. One H represents ${scale} units here.`,'A pair of CH₃ groups shares one signal.',{[3*scale]:'That counts just one of the equivalent methyl groups.'});
     }
   });
   add(id('C06-T02'),{
     brief:'Build an idealized aromatic monocycle. Each participating site contributes one π electron. Choose any supported size and geometry, then set n so that 4n + 2 describes the closed circuit.',
     controls:[range('Sites',4,10,4,'',2),dial('Geometry',['Broken','Puckered','Planar loop']),range('n',0,3)],
     action:'Trace the π circuit',clue:'A saturated break or severe puckering interrupts this model’s circuit. For an intact planar loop, subtract two before grouping electrons into fours.',
     run(sites,shape,n){
       const circuit=['Planar loop','Puckered','Broken'].indexOf(shape),guess=4*n+2;
       return result(!circuit&&sites===guess,`${circuit?'Open π path':sites+' π electrons in the loop'} · 4n + 2 predicts ${guess}.`,
         ring('C06-T02',{sites:(sites-4)/2,circuit}),
         circuit?'This geometry interrupts conjugation. The number test alone cannot establish aromaticity.':
         sites%4===0?'The circuit is complete, but a multiple of four gives the antiaromatic case under these constraints.':
         sites!==guess?'The ring qualifies. Match your integer n to the actual electron count.':
         'Both tests pass for this idealized ring. The model makes no prediction about its preferred shape.');
     },
     probe(n){
       const m=1+n%6;
       return measure(`An ideal planar conjugated monocycle has ${4*m+2} π electrons. What integer n fits the Hückel rule?`,m,'n',
         `Subtract 2, then divide ${4*m} by 4.`,'Use 4n + 2 after checking the geometry.');
     }
   });
   add(id('C06-CAP'),{
     brief:'The archive holds pure butan-1-ol and pure R and S butan-2-ol. A matched simulation gives R a rotation of −18°. The unknown gives +18° and one H at the carbon bearing OH. Tag every candidate still possible using proton evidence alone, then file the final record.',
     controls:[flag('1-ol'),flag('R 2-ol'),flag('S 2-ol'),dial('Final record',['1-ol','R 2-ol','S 2-ol'])],
     action:'Reconcile the records',clue:'A CH₂OH group carries two H on that carbon. Ordinary spectra in an achiral setting cannot distinguish mirror partners.',
     run(primary,r,s,final){
       const j=['1-ol','R 2-ol','S 2-ol'].indexOf(final),angle=[0,-18,18][j];
       return result(!primary&&r&&s&&j===2,`${+primary+(+r)+(+s)} candidates tagged. Filed rotation ${angle}°. Residual from the unknown ${angle-18}°.`,
         ring('C06-CAP',{sample:j,view:1}),
         primary?'Butan-1-ol puts two H on that carbon. The assignment shows one.':
         !r||!s?'Keep both secondary alcohols at the first step. Handedness needs independent evidence.':
         j!==2?'Under matched conditions, the two pure mirror forms rotate equally in opposite directions. Compare with the identified R standard.':
         'The proton count establishes connectivity. The matched opposite sign selects S for this reference. Sign alone has no universal R/S meaning.');
     },
     probe(n){
       const value=4+n%10;
       return measure(`In a different matched simulation a pure R standard rotates +${value}°. What signed rotation, in degrees, is predicted for its pure enantiomer?`,-value,'°',
         'At equal concentration, path, solvent, wavelength and temperature the pure enantiomers have opposite rotations.',
         'Reverse the sign and keep the magnitude.',{[value]:'That repeats the reference rotation.'});
     }
   });
 });
})(typeof window==='undefined'?globalThis:window);
