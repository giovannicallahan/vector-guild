/* U05. See docs/stem/world-plant-{anatomy,taxonomy}.md for the linked
   references. OpenStax Biology 2e ``25,30, Oregon State identification
   keys and Smithsonian type collections. All accession codes are fictional. */
(function(w){
 'use strict';
 (w.MiraApplicationBooks ||= []).push(({add,range,dial,flag,result,plate,measure,seq,flow,figure,line,dot,text})=>{
   const flora=(part,spec)=>add('U05-P03-'+part,spec);
   const picture=(part,a,b)=>plate('U05-P03-'+part,{a,b});
   const organs=['Root','Stem','Leaf'];
   add('U05-P01-PROJECT',{
     brief:'Recover three plates of one fictional plant. A has a blade with palisade and spongy layers. B shows absorptive hairs and a central xylem star inside a ring. C has a leaf-bearing node and discrete bundles around pith. A draft of B replaces its central star with a ring of bundles. File each organ and flag which plate supplied the foreign pattern.',
     controls:[...'ABC'].map(x=>dial('Plate '+x,organs)).concat(dial('Donor',['A','B','C']),dial('Compare',['A','B','C'])),
     action:'Restore the atlas',clue:'Match external form, internal pattern and tissue boundary. Keep the suspect draft separate from the original plates.',
     run(a,b,c,donor,view){
       const labels=[a,b,c],at='ABC'.indexOf(view),matches=labels.map((x,i)=>x===['Leaf','Root','Stem'][i]);
       const errors=['A has two different tissue layers across a thin blade.','B’s central xylem star sits inside the root boundary in this plant.','C bears a leaf at a node above its ring of bundles.'];
       return result(matches.every(Boolean)&&donor==='C',`${labels.join(' · ')}. ${matches.filter(Boolean).length*3} of 9 original landmarks agree. Draft donor ${donor}.`,
         plate('U05-P01-PROJECT',{plate:at,compare:organs.indexOf(labels[at]),window:2}),
         errors[matches.indexOf(false)]||(donor!=='C'?'The foreign pattern has separate bundles around pith. Trace the pattern back to its source.':
         'All three landmarks on each plate agree. The borrowed pattern explains the conflict in the draft. Other plants can differ.'));
     },
     probe(n){
       const a=2+n%6,b=1+n%3;
       return measure(`Another drawer has ${a} sections with three distinct landmarks each. Remove ${b} redundant ${b===1?'duplicate entry':'duplicate entries'} across the drawer. How many independent entries remain?`,3*a-b,'entries',
         `Start with ${3*a} entries and remove the ${b} redundant copies.`,'A repeated view supplies no new landmark.');
     }
   });
   flora('C01-T02',{
     brief:'Trace an intact drawing with four equal edge cuts, each 3 grid units deep before enlargement. In this atlas, cuts of 1–2 units form teeth and deeper cuts make lobes. Rebuild the enlarged edge at twice the original size and tag the margin. The scale reads displayed units.',
     controls:[range('Cuts',0,6,2),range('Depth',0,8,2,' u'),dial('Tag',['Entire','Toothed','Lobed'])],
     action:'Overlay the contour',clue:'Magnification changes lengths. It preserves the number of cuts and the original margin category.',
     run(count,d,tag){
       const path=(k,v,col)=>{
         const x=310/Math.max(1,k);
         return k?seq(k,i=>line(25+i*x,38,25+(i+.5)*x,38+v*10,col)+line(25+(i+.5)*x,38+v*10,25+(i+1)*x,38,col)).join(''):line(25,38,335,38,col);
       };
       const shown=count&&d?count:0;
       return result(shown===4&&d===6&&tag==='Lobed',`${shown} visible cuts · scaled depth ${d} u · original depth ${d/2} u.`,
         figure(path(4,6,'#ffbf76')+path(count,d,'#86edd3')+text(180,145,'Gold reference · green tracing'),
           `Reference has four cuts, each six display units deep. Tracing has ${shown} cuts.`),
         count!==4?'Scaling changes distance between landmarks. The same edge cuts remain.':
         d!==6?'Apply the enlargement factor to depth as well as width.':
         tag!=='Lobed'?'Read the unscaled depth against this atlas’s thresholds. Deep divisions indicate lobes.':
         'The enlarged outline preserves all four lobes. The depth threshold belongs to this teaching atlas.');
     },
     probe(n){
       const a=2+n%4,b=2+n%3;
       return measure(`A ${b}× enlargement has a notch ${a*b} mm deep on paper. What was its depth before enlargement?`,a,'mm',
         `The original depth was ${a*b} divided by ${b}.`,'Undo the magnification before comparing shapes.');
     }
   });
   flora('C02-T02',{
     brief:'Build a verified seedless vascular tray. P lacks true vascular tissue. Q and S have xylem and phloem and never form seeds. R has conducting tissues and seeds. T has xylem and phloem, but the seed record is missing. Tag all confirmed sheets and report the number still unresolved.',
     controls:[...'PQRST'].map(x=>flag(x)).concat(range('Unresolved',0,5)),
     action:'Sort the sheets',clue:'Vascular tissue is required. A missing seed record leaves a possibility open. It cannot establish seedlessness.',
     run(p,q,r,s,t,count){
       const tray=[...'PQRST'].filter((_,i)=>[p,q,r,s,t][i]).join(' ');
       return result(!p&&q&&!r&&s&&!t&&count===1,`Filed ${tray||'none'} · ${count} unresolved.`,
         flow('Conducting tissue','Q R S T')+flow('Confirmed tray',tray||'Empty'),
         p?'P lacks the conducting tissues required by the category.':
         r?'R makes seeds. Vascular tissue alone cannot place it in this tray.':
         t||count!==1?'T lacks a seed record. Set it aside as unresolved.':
         !q||!s?'Include both specimens with confirmed conducting tissue and confirmed absence of seed production.':
         'Q and S meet both criteria. A missing observation on T leaves the seed character open.');
     },
     probe(n){
       const a=2+n%6,b=1+n%4;
       return measure(`All ${a+b+2} sheets show vascular tissue. Two lineages form seeds. Another ${b} lack seed records. The rest never produce seeds. How many qualify as confirmed seedless vascular sheets?`,a,'sheets',
         'Exclude both documented seed producers and unresolved specimens.','Treat unknown separately from absent.',{[a+b]:'A missing record cannot establish absence.'});
     }
   });
   const genera=['Miraluma','Orivela','Zorimera'],epithets=['velis','lumi','naros'];
   flora('C03-T02',{
     brief:'A torn name has the genus of Orivela naros and the epithet of Miraluma lumi. Restore it. In a drawer holding Orivela lumi twice, Zorimera lumi once and Orivela naros once, count sheets that match your whole name.',
     controls:[dial('Genus',genera),dial('Epithet',epithets),range('Matches',0,4)],
     action:'Print the label',clue:'The first word belongs to the genus. The lowercase second word can recur in different genera.',
     run(genus,epithet,count){
       const name=genus+' '+epithet,match=['Orivela lumi','Orivela lumi','Zorimera lumi','Orivela naros'].filter(x=>x===name).length;
       return result(genus===genera[1]&&epithet===epithets[1]&&match===count,`${name} · filed count ${count}.`,
         picture('C03-T02',genera.indexOf(genus),epithets.indexOf(epithet)),
         genus!==genera[1]?'Copy the first word of Orivela naros. An epithet alone cannot locate the genus.':
         epithet!==epithets[1]?'Keep the genus. Copy the second word from the other sheet.':
         count!==match?'Check both words together. Zorimera shares only the epithet.':
         'Two sheets bear the same complete printed name. This comparison makes no taxonomic synonymy claim.');
     },
     probe(n){
       const k=2+n%6;
       return measure(`An index uses the epithet velis once in each of ${k} genera. Two names each have one extra copy. How many distinct two-word names are printed?`,k,'names',
         'Count unique genus–epithet combinations. Reprinting adds no new name.','The same epithet in two genera gives two printed names.');
     }
   });
   flora('C03-T03',{
     brief:'The accession register designates S11 for Miraluma velis. S10 looks most typical, and S12 has the clearest drawing. A damaged label points to S10. Repair the accession link and preserve every other sheet as comparison material.',
     controls:[range('Anchor S',10,12),...[10,11,12].map(n=>flag('Compare S'+n))],
     action:'Rebuild the index',clue:'A type anchors the application of the name by designation. Appearance and print quality do not change the register.',
     run(n,a,b,c){
       const comps=[a,b,c].flatMap((yes,i)=>yes?['S'+(10+i)]:[]);
       return result(n===11&&a&&!b&&c,`Name → S${n}. Comparison set · ${comps.join(', ')||'empty'}.`,
         picture('C03-T03',n-10,1),
         n!==11?'This sheet does not carry the designation in the register. A typical-looking specimen does not acquire that role automatically.':
         b?'The designated type is already filed separately. Do not assign the same accession twice.':
         !a||!c?'A comparison sheet still needs a place in the archive. Preserve both other accessions.':
         'The register controls the link. Both comparison vouchers remain available for new evidence.');
     },
     probe(n){
       const k=2+n%5,s=2+n%4;
       return measure(`Each of ${k} fictional names has ${s+1} sheets, exactly one designated type and the rest comparisons. How many comparison sheets in total?`,k*s,'sheets',
         `Each name contributes ${s} comparison sheets.`,'Exclude one designated sheet per name.');
     }
   });
   const ends=['Ember','Moss','Halo','Tide'];
   flora('C04-T01',{
     brief:'A specimen has 8 leaves on 4 complete nodes with teeth at the edge. Construct a key path. Alternate leaves lead to Ember or Moss, opposite pairs to Halo or Tide. The second member in each pair has teeth. Record how many candidates survive just the first fork.',
     controls:[dial('Nodes',['Alternate','Opposite']),dial('Margin',['Entire','Toothed']),range('After fork 1',0,4)],
     action:'Run the key',clue:'Divide the leaves by the nodes. Apply one character per fork and keep both descendants until the next character is read.',
     run(nodes,edge,count){
       const a=+(nodes==='Opposite'),b=+(edge==='Toothed');
       return result(!!a&&!!b&&count===2,`${nodes} → ${ends.slice(2*a,2*a+2).join(' or ')} → ${ends[2*a+b]}.`,picture('C04-T01',a,b),
         !a?'Two leaves at each complete node form the opposite arrangement in this key.':
         !b?'The node branch fits. An intact tooth belongs to the toothed branch.':
         count!==2?'The first split uses only node arrangement. Both edge alternatives are still possible at that point.':
         'The specimen reaches Tide. These steps identify a card in the drawer and say nothing about ancestry.');
     },
     probe(n){
       const a=2+n%6,b=1+n%3;
       return measure(`A second key receives ${a+b} nodes. There are ${a} paired nodes and the others have one leaf each. How many leaves are represented?`,2*a+b,'leaves',
         `The paired nodes supply ${2*a} leaves, plus ${b} single leaves.`,'Distinguish the number of nodes from the number of leaves.');
     }
   });
   flora('C05-T01',{
     brief:'A is a broad leaf. B is a narrow spine derived from the corresponding ancestral leaf. C is a broad flattened stem. D has a broad outline and no origin record. Select all supported leaf homologues of A from B–D. Also count matching broad outlines among B–D.',
     controls:[flag('B'),flag('C'),flag('D'),range('Outline matches',0,3)],
     action:'Compare two maps',clue:'Track corresponding organ origins separately from present outlines. Unknown ancestry must stay unresolved.',
     run(b,c,d,count){
       const chosen=[...'BCD'].filter((v,i)=>[b,c,d][i]);
       return result(b&&!c&&!d&&count===2,`Selected ${chosen.join(', ')||'none'}. Filed ${count} broad outlines.`,
         flow('Ancestral leaf','A · broad','B · narrow')+flow('Stem','C · broad')+flow('Unknown','D · broad'),
         c?'C matches the silhouette but comes from a different organ.':
         d?'D’s outline alone cannot establish a corresponding origin.':
         !b?'The spine and the broad leaf trace to the same ancestral organ despite their shapes.':
         count!==2?'Compare present shapes for this count. Include both the confirmed stem and the unresolved drawing.':
         'B shares leaf origin. C and D share only a documented outline with A. D’s history remains open.');
     },
     probe(n){
       const k=1+n%5,b=2+n%3;
       return measure(`Among ${k+b+1} records, ${k} trace to the same ancestral leaf, ${b} to stems and one has unknown origin. How many lack support for the leaf-homology claim?`,b+1,'records',
         'Both alternate origin and missing origin withhold support. Only the former supplies contrary evidence.','Include unresolved records without treating them as disproved.');
     }
   });
   const columns=['Nodes','Edge','Veins'],names=['Luma','Oris','Faro','Elvi','Nilu','Birra','Daro','Sola'];
   flora('PROJECT',{
     brief:'Publish a three-fork key for eight drawings. First use the two visible traits in either order, then the torn one. The sheet has paired leaves and a toothed margin. Its label claims Faro. Veins were hidden but a new image shows netted veins. Record how many candidates survived before the new image and file the final name.',
     controls:[...seq(3,i=>dial('Fork '+(i+1),columns)),range('Survivors',0,4),dial('Final name',names)],
     action:'Publish the key',clue:'A missing character cannot eliminate a candidate. Compare Faro and Daro at the final fork. Test each column only once.',
     run(a,b,c,count,name){
       const rest=[a,b,c],order=rest.map(x=>columns.indexOf(x));
       const work=order.slice(0,2).filter(x=>x!==2);
       const keep=names.filter((_,i)=>work.every(j=>(i&(1<<j))===(6&(1<<j))));
       const resolved=names.filter((_,i)=>order.every(j=>(i&(1<<j))===(6&(1<<j))));
       return result(new Set(order).size===3&&c==='Veins'&&count===keep.length&&name===resolved[0],
         `Before · ${keep.join(', ')}. After · ${resolved.join(', ')}. Filed ${name}.`,
         '<table class="ap-matrix"><caption>Collection · highlighted final matches</caption><thead><tr><th>Plate</th>'+
         columns.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
         names.map((label,i)=>'<tr class="'+(resolved.includes(label)?'ap-match':'')+'"><th scope="row">'+label+'</th><td>'+
           (i&1?'Alternate':'Paired')+'</td><td>'+(i&2?'Toothed':'Smooth')+'</td><td>'+(i&4?'Netted':'Parallel')+'</td></tr>').join('')+
         '</tbody></table>'+flow(...rest),
         new Set(order).size!==3?'Repeating a column leaves one character unused. The key must resolve all eight records.':
         c!=='Veins'?'Only the final image resolves vein pattern. Test both visible characters first.':
         count!==keep.length?'Keep both vein alternatives until the new image. The original label is still a possibility.':
         name!==resolved[0]?'Compare the last column. The archived Faro has parallel veins. The new image shows netted veins.':
         'Either order for the visible forks preserves Faro and Daro. The final image resolves the dispute in favor of Daro.');
     },
     probe(n){
       const k=1+n%4;
       return measure(`A different complete binary key represents every combination once. Suppose ${k} independent two-state characters remain unread. How many labels remain possible?`,
         2**k,'labels',`Each missing character doubles the alternatives. ${k} unread characters give 2^${k}.`,'Include both branches of each missing character.');
     }
   });
 });
})(typeof window==='undefined'?globalThis:window);
