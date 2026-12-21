/* Foundations puzzles. The dial is for prediction. The engine supplies fresh,
   independent integers for each mastery check and scores the evidence fields.
   All diagram strings below are authored here and use only numeric input. */
(function (root) {
  'use strict';
  const lime = '#ddf484', ice = '#8cddd4', ivory = '#fff5de', dim = '#36515a';
  const diagram = (label, body) => `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" viewBox="0 0 300 88" width="100%">
    <rect width="300" height="88" rx="10" fill="#14242b"/>
    <g font-family="system-ui,sans-serif" font-size="16" font-weight="600" text-anchor="middle">${body}</g></svg>`;
  const text = (x,y,word,color=ivory) => `<text x="${x}" y="${y}" fill="${color}">${word}</text>`;
  const box = (x,y,w,h,fill,stroke=fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${fill}" stroke="${stroke}"/>`;
  const segments = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
  const strip = (n,lit,y,h=18) => segments(n,i=>box(18+i*264/n,y,264/n-4,h,i<lit?ice:dim,i<lit?ice:ivory));
  const steps = (a,b,c) => diagram(`${a}, then ${b}, then ${c}`,
    [a,b,c].map((v,i)=>box(9+i*99,22,84,44,dim)+text(51+i*99,50,v,i===1?lime:ivory)).join('')+
    text(100,49,'→',ice)+text(199,49,'→',ice));
  // Rotate plausible alternatives so a dial position cannot teach a fixed button.
  function predict(n,question,right,w1,w2,explain,visual) {
    const options = [String(right), String(w1), String(w2)];
    const correct = n % options.length;
    options.unshift(...options.splice(options.length-correct));
    return { question, options, correct, explain, visual };
  }
  const pick = (int,list) => list[int(0,list.length-1)];
  const compute = 'Just compute';

  root.VGFoundTechniques = [
    {
      id:'F12', lesson:'q02', title:'Slide both numbers',
      hook:'Two shuttles drift the same way. Does the gap change?',
      why:'The larger reading minus the smaller one gives the distance. Slide both ends by the same amount to put one on a round number.',
      trap:'For a sum, move the two numbers in opposite directions to keep the total.',
      example:'563 − 297 = 566 − 300 = 266. Both readings went up by 3.',
      choices:['Slide up','Slide down',compute],
      explore:{label:'Drift in metres',min:0,max:9,start:3,read(n) {
        const a=17+n, b=46+n;
        const row=(x,y,lo,hi,color)=>box(x,y,116,3,color)+text(x,y-6,lo,color)+text(x+116,y-6,hi,color);
        return predict(n,`Both shuttles move ${n} m. How far apart are ${a} m and ${b} m?`,
          29,28,30,`${b} − ${a} = 46 − 17 = 29 m. Their positions changed together.`,
          diagram(`Start at 17 and 46. Now at ${a} and ${b}.`,row(50,35,17,46,ice)+row(50+4*n,75,a,b,lime)));
      }},
      draw(int) {
        const round=int(2,6)*100, shift=int(1,9)*pick(int,[-1,1]), a=round+int(46,285), b=round-shift;
        return {prompt:`Two beacons sit at ${a} m and ${b} m. Slide the second to ${round} m. Find the gap.`,
          fields:[['First beacon after slide',a+shift],['Gap in metres',a-b]],
          solution:`${a} − ${b} = ${a+shift} − ${round} = ${a-b} m.`,
          choice:shift>0?0:1,reason:`Move both ${Math.abs(shift)} m ${shift>0?'forward':'back'} to land on a full hundred.`};
      }
    },
    {
      id:'F14', lesson:'q02', title:'Find a pair that makes 100',
      hook:'Which two partly filled fuel tanks can fill one tank exactly?',
      why:'You can regroup a sum without changing its value. Find the missing part of a hundred first.',
      trap:'Make sure you use each reading exactly once.',
      example:'46 + 29 + 54 + 71 gives two full hundreds. Pair 46 with 54 and 29 with 71.',
      choices:['Pair the outer tanks','Pair the first two',compute],
      explore:{label:'Fuel in first tank',min:11,max:89,start:36,read(n) {
        const gap=100-n;
        return predict(n,`The tank holds 100 L. Which delivery fills it from ${n} L?`,
          gap,gap+10,gap-10,`${n} + ${gap} = 100 L. Count up to the next ten and then to 100.`,
          diagram(`Tank at ${n} litres out of 100`,box(20,21,260,24,dim)+box(20,21,2.6*n,24,ice)+
            segments(9,i=>box(45+i*26,21,1,24,'#14242b'))+text(150,70,`${n} L + ? = 100 L`)));
      }},
      draw(int) {
        const a=int(16,43), b=100-a, c=int(44,56), outer=int(0,1);
        return {prompt:`Add the fuel readings in litres. ${a} + ${outer?c:b} + ${outer?b:c}`,
          fields:[[`Partner for ${a} to make 100`,b],['Total litres',100+c]],
          solution:`${a} + ${b} = 100. Add ${c} for ${100+c} L.`,
          choice:outer?0:1,reason:`The ${b} L tank holds exactly what the ${a} L tank lacks.`};
      }
    },
    {
      id:'F04', lesson:'q03', title:'Multiply by 11 with a carry',
      hook:'One row of seed trays joins ten identical rows. Watch the tens column.',
      why:'Add one copy to ten copies. For a two-digit number, its two digits meet in the tens column.',
      trap:'A sum of ten or more sends a carry into the hundreds column.',
      example:'67 × 11 = 670 + 67. The middle sum is 13, so carry 1 to get 737.',
      choices:['Insert the digit sum','Carry a hundred',compute],
      explore:{label:'Trays in a row',min:21,max:89,start:47,read(n) {
        const t=Math.floor(n/10), u=n%10, mid=t+u;
        return predict(n,`For 11 rows of ${n}, which digit lands in the tens place?`,mid%10,(mid+1)%10,(mid+9)%10,
          `${t} + ${u} = ${mid}. ${mid>=10?'Carry 1 hundred.':'No carry.'} Total = ${11*n}.`,
          diagram(`Add ${10*n} and ${n}. Match the tens column.`,box(132,8,36,72,dim)+
            text(108,33,t)+text(150,33,u,lime)+text(192,33,0)+text(76,67,'+',ice)+text(150,67,t,lime)+text(192,67,u)));
      }},
      draw(int) {
        const t=int(2,8), u=int(1,9), n=t*10+u, sum=t+u;
        return {prompt:`Load 11 racks of ${n} trays. Add the two digits, then find the total.`,
          fields:[['Digit sum before carrying',sum],['Total trays',n*11]],
          solution:`${t} + ${u} = ${sum}. ${10*n} + ${n} = ${11*n}.`,
          choice:sum>=10?1:0,reason:sum>=10?'Ten of those tens become an extra hundred.':'The sum fits in a single tens digit.'};
      }
    },
    {
      id:'F05', lesson:'q03', title:'Give back the extra copies',
      hook:'A cargo bay is one crate short of a round load. Count the full bay first.',
      why:'Every extra crate adds the same number of items. Round up, multiply, then remove the extra cargo.',
      trap:'One extra crate means a whole crate of items. Subtracting a single item would leave too many.',
      example:'46 × 99 = 4600 − 46 = 4554. We counted one extra batch of 46.',
      choices:['Remove one copy','Remove two copies',compute],
      explore:{label:'Empty crates',min:1,max:5,start:1,read(n) {
        return predict(n,`Ten crates hold 24 filters each. If ${n} ${n===1?"sits":"sit"} empty, how many filters do we take off the full load?`,
          n*24,n,(n+1)*24,`Remove ${n} × 24 = ${n*24}. That leaves ${240-24*n} filters.`,
          diagram(`Ten crates with ${n} empty`,strip(10,10-n,18,28)+text(150,71,'24 filters per full crate')));
      }},
      draw(int) {
        const cap=pick(int,[20,30,50,100]), off=int(1,2), size=int(13,88), count=cap-off;
        return {prompt:`${count} crates hold ${size} filters each. Start with ${cap} crates and correct the load.`,
          fields:[['Extra filters to remove',off*size],['Filters on board',count*size]],
          solution:`${cap} × ${size} = ${cap*size}. ${cap*size} − ${off*size} = ${count*size}.`,
          choice:off-1,reason:`${off===1?'One extra crate holds':'Two extra crates hold'} ${off*size} filters.`};
      }
    },
    {
      id:'F07', lesson:'q04', title:'Build a hundred with 25s',
      hook:'Four solar panels make 100 watts. Group them before multiplying.',
      why:'Four copies of 25 make 100. Take a quarter of the panel count first, or take a quarter of the hundredfold total.',
      trap:'If panels are left over, keep them in the count. Eight groups of 125 make 1000 by the same idea.',
      example:'44 × 25 = 11 × 100 = 1100. For 46 × 25, divide 4600 by 4 to get 1150.',
      choices:['Group in fours','Scale up before dividing',compute],
      explore:{label:'Panels',min:5,max:24,start:13,read(n) {
        const rem=n%4;
        return predict(n,`After grouping ${n} panels in fours, how many watts come from the loose panels?`,
          25*rem,25*((rem+1)%4),25*((rem+2)%4),
          `${Math.floor(n/4)} full ${n<8?"group":"groups"} and ${rem} loose. ${100*Math.floor(n/4)} + ${25*rem} = ${25*n} W.`,
          diagram(`${n} panels in groups of four`,segments(n,i=>box(14+Math.floor(i/4)*46+i%2*20,10+Math.floor(i%4/2)*23,16,19,ice))+text(150,76,'25 W per panel')));
      }},
      draw(int) {
        const n=int(27,96);
        return {prompt:`A satellite uses ${n} panels rated at 25 W each. Find the total watts.`,
          fields:[['Full groups of four',Math.floor(n/4)],['Total watts',n*25]],
          solution:`${n} × 100 ÷ 4 = ${n*25} W. Full groups supply ${100*Math.floor(n/4)} W. Loose panels supply ${25*(n%4)} W.`,
          choice:n%4?1:0,reason:n%4?'Multiplying by 100 first keeps every loose panel in the count.':'Four divides the panel count exactly.'};
      }
    },
    {
      id:'F19', lesson:'q04', title:'Divide by five by doubling',
      hook:'Bundle five sample tubes together. Now double the tubes and the bundle size.',
      why:'Doubling both quantities leaves the number of full bundles unchanged. Counting tens is easy.',
      trap:'The doubled pile also doubles the leftover tubes. Halve its remainder to get the original one.',
      example:'237 ÷ 5 gives 47 full bundles. Double to 474, with 47 tens and 4 left. Back in the original pile, 2 are left.',
      choices:['Read the tens','Halve the remainder',compute],
      explore:{label:'Tubes',min:11,max:29,start:23,read(n) {
        const rem=n%5;
        return predict(n,`Packing ${n*2} tubes in tens leaves ${rem*2}. How many spare tubes when packing ${n} in fives?`,
          rem,(rem+2)%5,(rem+3)%5,`${n} = ${Math.floor(n/5)} × 5 + ${rem}. Doubling the lot leaves ${2*rem} outside full tens.`,
          steps(`${n} ÷ 5`,'Double',`${2*n} ÷ 10`));
      }},
      draw(int) {
        const n=5*int(21,94)+int(0,4);
        return {prompt:`Bundle ${n} sample tubes in fives. How many full bundles and loose tubes?`,
          fields:[['Full bundles',Math.floor(n/5)],['Loose tubes',n%5]],
          solution:`Double to ${2*n}. Read ${Math.floor(n/5)} tens, then halve the last digit ${2*(n%5)} to get ${n%5} loose tubes.`,
          choice:n%5?1:0,reason:n%5?'The doubled remainder counts each spare twice.':'The last digit after doubling is zero, so all the tubes fit.'};
      }
    },
    {
      id:'F21', lesson:'q04', title:'Test the last digits',
      hook:'Can a rover pack every bolt into fours or eights without opening the boxes of a thousand?',
      why:'Each hundred fills 25 trays of four, so the last two digits decide the remainder. For eights, use the last three because 1000 divides evenly by 8.',
      trap:'Two even digits can still fail. The number 26 leaves 2 when divided by 4.',
      example:'5128 ends in 28, which makes seven fours. The last three digits, 128, also make sixteen eights.',
      choices:['Read two digits','Read three digits',compute],
      explore:{label:'Last two digits',min:10,max:99,start:26,read(n) {
        const total=3700+n, rem=n%4;
        return predict(n,`${total} bolts in trays of four. How many stay loose?`,
          rem,(rem+1)%4,(rem+2)%4,`The 37 hundreds fit exactly. ${n} = ${Math.floor(n/4)} × 4 + ${rem}.`,
          diagram(`37 hundreds and ${n} extra bolts`,box(150,12,66,64,dim)+text(117,50,'3   7')+text(183,50,n,lime)));
      }},
      draw(int) {
        const d=pick(int,[4,8]), base=d===4?100:1000, n=1000*int(2,9)+int(110,989);
        return {prompt:`Pack ${n} bolts in trays of ${d}. Use the shortest safe digit test.`,
          fields:[['Value of the ending tested',n%base],['Loose bolts',n%d]],
          solution:`${base} is divisible by ${d}. The ending ${n%base} leaves ${n%d}.`,
          choice:d===4?0:1,reason:d===4?'Whole hundreds always split into fours.':'A hundred leaves four when divided by eight. Whole thousands work.'};
      }
    },
    {
      id:'F26', lesson:'q07', title:'Count the missing shares',
      hook:'The greenhouse needs almost a whole water tank. How much stays behind?',
      why:'Find one equal share, then count whichever side has fewer shares. Take the unused ones away from the full tank.',
      trap:'One missing share works for five sixths. For four sixths, remove two shares.',
      example:'For 5/6 of 72 L, each share is 12 L. Keep 72 − 12 = 60 L.',
      choices:['Subtract unused shares','Count used shares',compute],
      explore:{label:'Shares used',min:1,max:7,start:6,read(n) {
        return predict(n,`We use ${n}/8 of an 80 L supply. How many litres remain?`,
          (8-n)*10,(9-n)*10,(7-n)*10,`Each share holds 10 L. That leaves ${8-n} × 10 = ${(8-n)*10} L.`,
          diagram(`${n} of 8 shares used`,strip(8,n,18,25)+text(150,68,`${n} of 8 shares used`)));
      }},
      draw(int) {
        const d=int(5,10), k=int(1,2), used=pick(int,[k,d-k]), unit=int(7,24), tank=d*unit;
        return {prompt:`A crew needs ${used}/${d} of ${tank} L. Find the unused and used amounts.`,
          fields:[['Litres left over',tank-used*unit],['Litres used',used*unit]],
          solution:`One share holds ${tank} ÷ ${d} = ${unit} L. Use ${used*unit} L and leave ${tank-used*unit} L.`,
          choice:used>d-used?0:1,reason:used>d-used?'There are fewer spare shares to count.':'There are fewer used shares to count.'};
      }
    },
    {
      id:'F28', lesson:'q08', title:'Compare two fuel gauges',
      hook:'The gauges have different tick marks. Which tank has the larger fraction left?',
      why:'Multiply the top and bottom of each fraction by the other denominator. Both now have the same denominator, so compare the new numerators.',
      trap:'The denominators must be positive. Cross-products can tie when the fractions are equal.',
      example:'Compare 4/7 and 5/9. The cross-products are 36 and 35, so 4/7 is larger.',
      choices:['Cross-multiply','Compare equal parts',compute],
      explore:{label:'Eighths in tank A',min:1,max:7,start:4,read(n) {
        const labels=['Tank A','Equal','Tank B'], index=n>4?0:n===4?1:2;
        return predict(n,`A has ${n}/8, B has 3/6. Which fraction is larger?`,
          labels[index],labels[(index+1)%3],labels[(index+2)%3],
          `In forty-eighths, A has ${6*n} and B has 24. ${index===1?'They tie.':labels[index]+' has more.'}`,
          diagram(`Tank A ${n} eighths. Tank B 3 sixths.`,strip(8,n,16,21)+strip(6,3,51,21)));
      }},
      draw(int) {
        const b=int(4,10), d=pick(int,[b,b+1,b+2]), a=int(1,b-1), c=int(1,d-1);
        return {prompt:`Compare A at ${a}/${b} and B at ${c}/${d}. Find A’s numerator over ${b*d}, then compare.`,
          fields:[[`A over ${b*d}`,a*d],['Larger fraction',a*d===b*c?1:a*d>b*c?0:2,['A','Equal','B']]],
          solution:`A is ${a*d}/${b*d} and B is ${b*c}/${b*d}. ${a*d===b*c?'They tie.':(a*d>b*c?'A':'B')+' is larger.'}`,
          choice:b===d?1:0,reason:b===d?'The original parts already have the same size.':'Using a common denominator makes the parts comparable.'};
      }
    },
    {
      id:'F06', lesson:'q11', title:'Swap a percentage',
      hook:'Which sounds easier, 16% of a tank holding 25 L or a quarter of 16 L?',
      why:'Both orders multiply the same two numbers and divide by 100. Look for an easy half, quarter or fifth.',
      trap:'Only the percentage amount swaps. Increasing 25 by 16% gives 29. Increasing 16 by 25% gives 20.',
      example:'16% of 25 = 25% of 16. A quarter of 16 is 4.',
      choices:['Swap the numbers','Use the given percent',compute],
      explore:{label:'Percent of 25',min:4,max:40,start:16,read(n) {
        return predict(n,`Which expression always gives the same amount as ${n}% of 25?`,
          `25% of ${n}`,`50% of ${n}`,`25 + ${n}`,`Both give ${n} ÷ 4 = ${n/4}. One quarter is 25%.`,
          diagram(`A strip of length ${n} split into quarters`,text(150,28,`${n} units`)+strip(4,1,43,26)));
      }},
      draw(int) {
        const share=pick(int,[20,25,50]), divisor=100/share, amount=divisor*int(3,19);
        const swap=pick(int,[true,false]), p=swap?amount:share, base=swap?share:amount;
        return {prompt:`Find ${p}% of ${base}. Use ${share}% as a fraction with 1 on top.`,
          fields:[[`Denominator for ${share}%`,divisor],['Percentage amount',amount/divisor]],
          solution:`${share}% of ${amount} = ${amount} ÷ ${divisor} = ${amount/divisor}.`,
          choice:swap&&p!==base?0:1,reason:`${share}% means one of ${divisor} equal shares.`};
      }
    },
    {
      id:'F37', lesson:'q11', title:'Rebuild the original amount',
      hook:'A fuel leak stopped. The gauge reports what remains. Can you recover the launch load?',
      why:'Work out the fraction left. Divide the new amount into those shares, then restore the missing ones.',
      trap:'Adding the same percentage back uses a smaller base. A total loss leaves no way to recover the original amount.',
      example:'After a 25% loss, 60 L remains. Three quarters hold 60 L, so one holds 20 L and four hold 80 L.',
      choices:['Rebuild equal shares','Double the remainder',compute],
      explore:{label:'Litres left',min:12,max:48,start:30,read(n) {
        return predict(n,`Half the fuel leaked out. The gauge reads ${n} L. How much was on board at launch?`,
          2*n,n+n/2,n,`Two halves of ${n} L make ${2*n} L. Adding half of ${n} L would only give ${n+n/2} L.`,
          diagram(`One surviving half contains ${n} litres`,strip(2,1,14,27)+text(83,67,`${n} L left`,ice)+text(215,67,'Lost')));
      }},
      draw(int) {
        const d=pick(int,[2,4,5,10]), unit=int(9,38), left=(d-1)*unit;
        return {prompt:`A ship loses ${100/d}% of its fuel and has ${left} L left. Restore its launch load.`,
          fields:[['Litres lost',unit],['Litres at launch',d*unit]],
          solution:`${left} ÷ ${d-1} = ${unit} L per share. ${d} shares held ${d*unit} L.`,
          choice:d===2?1:0,reason:d===2?'Half survived, so the full load was twice as large.':`One of ${d} equal shares leaked away.`};
      }
    },
    {
      id:'F38', lesson:'q11', title:'Watch the base change',
      hook:'A battery gains 20% and then loses 20%. Does the charge return to its starting point?',
      why:'Each change acts on the latest reading. The second percentage uses a different base.',
      trap:'Equal percentage increases and decreases cancel only if they refer to the same base.',
      example:'100 goes up 10% to 110. Losing 10% of 110 costs 11, leaving 99.',
      choices:['Count the larger loss','Count the smaller gain',compute],
      explore:{label:'Change in percent',min:1,max:40,start:20,read(n) {
        const cost=(100+n)*n/100;
        return predict(n,`Start at 100. Gain ${n}%, then lose ${n}%. How much does the second change cost?`,
          cost,n,(100-n)*n/100,`The loss is ${n}% of ${100+n}, or ${cost}. The final reading is ${(10000-n*n)/100}.`,
          steps('100',String(100+n),`−${n}%`));
      }},
      draw(int) {
        const d=pick(int,[2,4,5,10]), p=100/d, mult=int(3,18), up=int(0,1), start=mult*d*d, mid=start+(up?1:-1)*mult*d;
        return {prompt:`Output starts at ${start} W. It goes ${up?'up':'down'} ${p}%, then ${up?'down':'up'} ${p}% of the new reading.`,
          fields:[['After the first change',mid],['Final watts',start-mult]],
          solution:`First change = ${start/d} W. Second change = ${mid/d} W. Finish at ${mid} ${up?'−':'+'} ${mid/d} = ${start-mult} W.`,
          choice:up?0:1,reason:up?'The loss is based on the higher reading.':'The gain is based on the lower reading.'};
      }
    },
    {
      id:'F40', lesson:'q12', title:'Split a supply by ratio',
      hook:'Two outposts share a cargo drop. Each needs a different number of equal packs.',
      why:'Add the two ratio numbers to count every equal part. Divide the supply by this count, then scale each share.',
      trap:'A ratio of 3 to 4 means seven parts in all. Three out of four would mean only four in all.',
      example:'Split 91 in the ratio 3 to 4. Seven parts hold 13 each. The outposts get 39 and 52.',
      choices:['Count every part','Split evenly',compute],
      explore:{label:'Parts for base A',min:1,max:7,start:3,read(n) {
        const total=(n+4)*9;
        return predict(n,`Split ${total} cans in the ratio ${n} to 4. How many go to A?`,
          9*n,9*(n+1),9*(n-1),`${total} ÷ ${n+4} = 9 cans per part. A gets ${n} × 9 = ${9*n}.`,
          diagram(`A gets ${n} parts and B gets 4`,strip(n+4,n,17,26)+text(150,69,`A gets ${n} parts, B gets 4`)));
      }},
      draw(int) {
        const a=int(2,6), b=int(2,6), unit=int(11,29), total=(a+b)*unit;
        return {prompt:`Split ${total} cans between A and B in the ratio ${a} to ${b}. Use the parts as written.`,
          fields:[['Cans per part',unit],['Cans for base A',a*unit]],
          solution:`${total} ÷ ${a+b} = ${unit}. A takes ${a*unit}, leaving ${b*unit} cans for B.`,
          choice:a===b?1:0,reason:a===b?'Equal counts of parts mean equal shares.':`There are ${a+b} parts altogether, including ${a} for A.`};
      }
    },
    {
      id:'F48', lesson:'q27', title:'Find two hidden loads',
      hook:'The scale reports the combined load and the difference. Can you weigh each pod?',
      why:'The total counts both pods. Adding the difference turns the lighter one into a second heavy pod. Subtracting it makes two light ones.',
      trap:'Read which pod is heavier. Split the total in half only when the difference is zero.',
      example:'Combined load 46 kg, gap 12 kg. Half of 58 is 29. The other pod holds 46 − 29 = 17 kg.',
      choices:['Add the gap and halve','Remove the gap and halve',compute],
      explore:{label:'Half the gap in kg',min:1,max:19,start:8,read(n) {
        const gap=n*2, light=24-n, heavy=24+n;
        return predict(n,`Two pods weigh 48 kg together. One is ${gap} kg heavier. How heavy is that pod?`,
          heavy,light,24+gap,`(48 + ${gap}) ÷ 2 = ${heavy}. Check ${heavy} + ${light} = 48 kg.`,
          diagram(`Pod B has ${gap} extra kg`,text(26,31,'A')+text(26,70,'B')+box(50,14,light*5,22,ice)+
            box(50,53,light*5,22,ice)+box(50+light*5,53,gap*5,22,lime)+text(213,31,`+${gap} kg`,lime)));
      }},
      draw(int) {
        const light=int(14,63), gap=int(4,29), heavy=light+gap, first=pick(int,['Heavy','Light']);
        return {prompt:`Two pods weigh ${heavy+light} kg in total. One weighs ${gap} kg more. Find both loads.`,
          fields:first==='Heavy'?[['Heavy pod in kg',heavy],['Light pod in kg',light]]:[['Light pod in kg',light],['Heavy pod in kg',heavy]],
          solution:first==='Heavy'?`(${heavy+light} + ${gap}) ÷ 2 = ${heavy} kg. ${heavy} − ${gap} = ${light} kg.`
            :`(${heavy+light} − ${gap}) ÷ 2 = ${light} kg. ${light} + ${gap} = ${heavy} kg.`,
          choice:first==='Heavy'?0:1,reason:`The ${first.toLowerCase()} pod comes first. Make both pods that size, then halve.`};
      }
    },
    {
      id:'F52', lesson:'q30', title:'Build powers by squaring',
      hook:'The signal doubles at every relay. Can you skip straight to the last station?',
      why:'Squaring a power doubles its exponent. For an odd exponent, save one extra factor for the end.',
      trap:'Squaring 3⁴ reaches 3⁸. To reach 3⁵, multiply 3⁴ by just one more 3.',
      example:'3² = 9. Squaring gives 3⁴ = 81 and then 3⁸ = 6561. One more factor gives 3⁹ = 19683.',
      choices:['Square the half power','Save one extra factor',compute],
      explore:{label:'Doubling stages',min:2,max:8,start:4,read(n) {
        const initial=2**n;
        return predict(n,`After ${n} stages the signal is ${initial}. Squaring this strength matches how many stages in total?`,
          2*n,n+1,2*n+1,`Combine ${n} stages with another ${n}. The result is ${initial} × ${initial} = ${initial**2}.`,
          diagram(`Two runs of ${n} stages`,strip(n,n,12,19)+text(150,50,'×')+strip(n,n,58,19)));
      }},
      draw(int) {
        const base=int(2,8), half=int(2,base<=3?5:3), odd=int(0,1), exponent=2*half+odd, part=base**half;
        return {prompt:`Start at 1. Each relay multiplies by ${base}. Find the strength after ${half} relays and after ${exponent} relays.`,
          fields:[[`After ${half} relays`,part],[`After ${exponent} relays`,base**exponent]],
          solution:`${part} × ${part}${odd?' × '+base:''} = ${base**exponent}.`,
          choice:odd,reason:odd?'Squaring covers all but the last relay.':'Two identical runs give exactly this many relays.'};
      }
    },
    {
      id:'F10', lesson:'q31', title:'Estimate a square root',
      hook:'An area scan shows the size of a square landing pad. How long is one edge?',
      why:'Pick a positive guess. Divide the area by that guess. One length is high and one low unless they match. Their average is at least the true root. Repeat to refine it.',
      trap:'An average can still be too high. Check by squaring. Keep fractions until the end and use ≈ for rounded answers.',
      example:'For √7 start at 3. Average 3 and 7/3 to get 8/3. Repeat to get 127/48 ≈ 2.64583. For √10 start at 3, then use 19/6 and 721/228 ≈ 3.16228.',
      choices:['Average the two lengths','Spot a perfect square',compute],
      explore:{label:'Pad area in square metres',min:5,max:18,start:7,read(n) {
        const g=n<=6?2:n<=12?3:4, next=(g+n/g)/2;
        return predict(n,`For √${n}, start at ${g}. Which number is the first average to two decimal places?`,
          next.toFixed(2),(next-.5).toFixed(2),(next+.5).toFixed(2),
          `(${g} + ${n}/${g}) ÷ 2 = ${n+g*g}/${2*g}${Number(next.toFixed(2))===next?' = ':' ≈ '}${next.toFixed(2)}. ${g*g===n?'The sides match exactly.':'Repeat with this fraction for a closer estimate.'}`,
          diagram(`Rectangle of area ${n}, width ${g} and height ${n} divided by ${g}`,
            box(150-7*g,44-7*n/g,14*g,14*n/g,dim,ice)+text(59,50,`${g} m`,lime)+text(234,50,`${n}/${g} m`,ice)));
      }},
      draw(int) {
        const g=int(4,17), other=g+2*int(0,3), n=g*other, mid=(g+other)/2;
        return {prompt:`Approximate √${n}. Start at ${g}. Divide ${n} by your guess, then average once.`,
          fields:[['Quotient',other],['First average',mid]],
          solution:`${n} ÷ ${g} = ${other}. (${g} + ${other}) ÷ 2 = ${mid}. ${mid}² = ${mid*mid}${mid*mid===n?' exactly.':', a little high.'}`,
          choice:g===other?1:0,reason:g===other?'The trial side times itself matches the area.':'Averaging gives a tighter estimate. Repeat if you need more precision.'};
      }
    }
  ];
})(window);
