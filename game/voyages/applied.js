/* Applied voyages. Each stage changes the question as well as the numbers.
   Work in whole units (cents, tenths, counts) until the last division. */
(function (root) {
  'use strict';
  const voyages = root.MCVoyages ||= {};
  const ask = (prompt,label,answer,work) => ({prompt,label,answer,solution:work+' = '+answer+'.'});
  const sq = x => x*x;
  const bits = n => n.toString(2).padStart(5,'0');
  const places = n => [16,8,4,2,1].filter(b=>n&b).join(' + ')||'0';
  // Keep the seed and the live problem unchanged. If an example's wire
  // pattern is on the panel, teach the same operation with a different one.
  const contrast = (inputs,other) => ({prompt})=>inputs.every(x=>prompt.includes(x))?other:null;

  voyages.geometry = {
    name:'Practical geometry',
    brief:'Turn a survey map into a working observatory, from the fence to the roof tank.',
    goal:'Size a build from lengths, areas and volumes.',
    lessons:[
      {
        title:'Mark the boundary',
        tip:'A rectangle has two pairs of equal sides. Add a length and a width, double, then subtract any gaps.',
        example:'A 9 m by 6 m plot with a 2 m gate needs 2 × (9 + 6) − 2 = 28 m of fence.',
        draw(int,stage) {
          const a=int(12,36),b=int(4,10),gap=int(2,5),p=2*(a+b);
          if (!stage) return ask(`A rectangular pad measures ${a} m by ${b} m. How far is one lap around its edge?`,'Distance (m)',p,`2 × (${a} + ${b})`);
          if (stage===1) return ask(`Fence a ${a} m by ${b} m rectangle, leaving ${gap} m for an entrance. How much fence is needed?`,'Fence (m)',p-gap,`${p} m around the plot less the entrance. ${p} − ${gap}`);
          return ask(`A rectangular yard has ${p-gap} m of fence and a gate ${gap} m wide. It is ${b} m wide. How long is it?`,'Length (m)',a,`Include the gate and halve the perimeter. (${p-gap} + ${gap}) ÷ 2 − ${b}`);
        }
      },
      {
        title:'Order floor panels',
        tip:'Multiply perpendicular sides for area. Subtract openings before dividing by the coverage per pack.',
        example:'A 6 m by 4 m floor minus a 3 m² hatch leaves 21 m². At 3 m² per pack that takes 7 packs.',
        draw(int,stage) {
          const a=2*int(4,13),b=int(5,12),h=int(1,4),area=a*b;
          if (!stage) return ask(`A mirror room is ${a} m long and ${b} m wide. What is its rectangular floor area?`,'Area (m²)',area,`${a} × ${b}`);
          if (stage===1) return ask(`The deck measures ${a} m by ${b} m. A square hatch has sides of ${h} m. How much area can you paint outside it?`,'Area (m²)',area-h*h,`Subtract the square. ${area} − ${h*h}`);
          return ask(`Cover the ${a} m by ${b} m wall except for a window of area ${2*h} m². A pack covers 4 m². How many whole packs must you buy?`,'Packs',Math.ceil((area-2*h)/4),`(${area} − ${2*h}) ÷ 4 gives ${(area-2*h)/4} packs. Round up to cover all the wall. Whole packs`);
        }
      },
      {
        title:'Stretch a sunshade',
        tip:'A triangle covers half a rectangle with the same base and perpendicular height. The height meets the base at a right angle.',
        example:'A shade with base 6 m and height 5 m covers 6 × 5 ÷ 2 = 15 m².',
        draw(int,stage) {
          const a=int(7,21),b=int(3,12),n=int(3,8);
          if (!stage) return ask(`A triangular shade has base ${a} m and perpendicular height ${b} m. What area does it cover?`,'Area (m²)',a*b/2,`${a} × ${b} ÷ 2`);
          if (stage===1) return ask(`A triangular panel covers ${a*b/2} m². Its base is ${a} m. Find the perpendicular height.`,'Height (m)',b,`Double the area and divide by the base. ${a*b} ÷ ${a}`);
          return ask(`Cut ${n} triangular sails of base ${a} m and height ${b} m. Allow 10% extra fabric for seams. How much fabric in total?`,'Fabric (m²)',n*a*b*11/20,`Area before seams is ${n*a*b/2} m². ${n*a*b/2} × 1.1`);
        }
      },
      {
        title:'Calibrate the wheel',
        tip:'One full turn covers a circumference, π times the diameter. The diameter is twice the radius. Assume the wheel rolls without slipping.',
        example:'Use 3.14 for π. A wheel of radius 5 cm rolls 3.14 × 10 = 31.4 cm per turn.',
        draw(int,stage) {
          const d=2*int(6,24),n=int(3,16),lap=314*d/100,total=314*d*n/100;
          if (!stage) return ask(`A circular lens is ${d} cm across its center. Find the rim length using π = 3.14.`,'Rim (cm)',lap,`${d} × 3.14`);
          if (stage===1) return ask(`A wheel of radius ${d/2} cm rolls ${n} turns. Use π = 3.14. How far does it travel?`,'Distance (cm)',total,`Each turn covers 2 × ${d/2} × 3.14 cm. ${lap} × ${n}`);
          return ask(`A rover rolls ${total} cm on a wheel of diameter ${d} cm. Use π = 3.14. How many turns did it make?`,'Turns',n,`One turn covers ${lap} cm. ${total} ÷ ${lap}`);
        }
      },
      {
        title:'Brace the mast',
        tip:'In a right triangle the longest side squared equals the sum of the two shorter squares. To find a short side, subtract before taking the square root.',
        example:'A 3 m rise and a 4 m run need a diagonal of √(9 + 16) = 5 m.',
        draw(int,stage) {
          const k=int(2,11),[a,b,c]=[[3,4,5],[5,12,13],[8,15,17]][int(0,2)].map(x=>k*x);
          if (!stage) return ask(`A rectangular deck is ${a} m by ${b} m. How long is its diagonal?`,'Diagonal (m)',c,`√(${a*a} + ${b*b})`);
          if (stage===1) return ask(`A taut cable of length ${c} m runs from the top of a vertical mast to level ground ${a} m from its foot. How tall is the mast?`,'Height (m)',b,`The cable is the longest side. √(${c*c} − ${a*a})`);
          return ask(`A drone climbs ${a} m, then flies ${b} m horizontally. How many meters could it save by flying straight to the same point?`,'Distance saved (m)',a+b-c,`The direct path is √(${a*a} + ${b*b}) = ${c} m. ${a} + ${b} − ${c}`);
        }
      },
      {
        title:'Fill the roof tank',
        tip:'For a box, multiply the three inside dimensions. Each cubic meter holds 1,000 liters. A change in depth uses only the added volume.',
        givens:'1 m³ = 1,000 L. 1 m = 100 cm.',
        example:'Raising water by 0.1 m over a 2 m by 3 m base takes 2 × 3 × 0.1 × 1,000 = 600 L.',
        draw(int,stage) {
          const a=int(2,8),b=int(2,7),h=int(2,9),v=100*a*b*h;
          if (!stage) return ask(`A box tank measures ${a} m by ${b} m inside and is ${h/10} m deep. How many liters fill it?`,'Capacity (L)',v,`${a} × ${b} × ${h/10} × 1,000`);
          if (stage===1) return ask(`Pump ${v} L into a rectangular tank with a ${a} m by ${b} m base. How far does the level rise in centimeters?`,'Rise (cm)',10*h,`Divide cubic meters by floor area, then convert to cm. ${v/1000} ÷ ${a*b} × 100`);
          const start=int(1,6),rate=20*a;
          return ask(`In a ${a} m by ${b} m box tank, raise the level from ${start/10} m to ${(start+h)/10} m. At ${rate} L per minute, how long will filling take?`,'Minutes',v/rate,`Add ${h/10} m of depth, or ${v} L. ${v} ÷ ${rate}`);
        }
      }
    ]
  };

  voyages.risk = {
    name:'Risk & decisions',
    brief:'Choose reliable routes, price rescue runs and decide when to trust a weather alert.',
    goal:'Calculate the chance and the cost before committing.',
    lessons:[
      {
        title:'Count the safe routes',
        tip:'All possible outcomes together have probability 100%. For equally likely outcomes, divide the favorable count by the total.',
        example:'If 3 of 20 routes are blocked, picking at random gives 17 ÷ 20 × 100 = 85% chance of a clear route.',
        draw(int,stage) {
          const n=[10,20,25,50][int(0,3)],a=int(1,n-4),b=int(1,n-a-1);
          if (!stage) return ask(`The chance of fog is ${a}%. What is the chance of no fog?`,'Chance (%)',100-a,`100 − ${a}`);
          if (stage===1) return ask(`Of ${n} landing pads, ${a} are closed. One pad is drawn at random. What is the chance it is open?`,'Chance (%)',100*(n-a)/n,`${n-a} pads are open. ${n-a} ÷ ${n} × 100`);
          return ask(`A random draw picks one of ${n} tunnels. ${a} are icy and ${b} others are flooded. What is the chance of neither hazard?`,'Chance (%)',100*(n-a-b)/n,`${n} − ${a} − ${b} leaves ${n-a-b} safe tunnels. ${n-a-b} ÷ ${n} × 100`);
        }
      },
      {
        title:'Plan for delays',
        tip:'Multiply the number of trips by the delay probability for the average delayed count. A single day can turn out differently.',
        example:'At 15% per trip, expect 80 × 0.15 = 12 delays over 80 trips.',
        draw(int,stage) {
          const n=int(3,34)*10,p=int(1,8)*10,d=n*p/100;
          if (!stage) return ask(`The risk of delay is ${p}% on each of ${n} runs. How many delayed runs do you expect?`,'Expected delays',d,`${n} × ${p} ÷ 100`);
          if (stage===1) return ask(`A model expects ${d} delays over ${n} equally risky trips. What delay probability does it use per trip?`,'Chance (%)',p,`${d} ÷ ${n} × 100`);
          const m=int(2,11);
          return ask(`On each of ${n} trips, the chance of losing ${m} minutes is ${p}%, otherwise no time is lost. What is the expected total time lost?`,'Minutes',d*m,`Expect ${d} delayed trips. ${d} × ${m}`);
        }
      },
      {
        title:'Use a backup',
        tip:'Multiply independent probabilities for both events. To find the chance at least one succeeds, subtract the chance all fail from 100%.',
        example:'Independent radios fail 15% and 20% of the time. Both fail with chance 0.15 × 0.2 = 3%, so at least one works 97% of the time.',
        draw(int,stage) {
          const a=int(1,9)*10,b=int(1,9)*10;
          if (!stage) return ask(`Two independent relays work with chances ${a}% and ${b}%. What is the chance both work?`,'Chance (%)',a*b/100,`${a} × ${b} ÷ 100`);
          if (stage===1) return ask(`Independent beacons fail with chances ${a}% and ${b}%. What is the chance at least one works?`,'Chance (%)',100-a*b/100,`Both fail ${a*b/100}% of the time. 100 − ${a*b/100}`);
          return ask(`Two independent drones each succeed with probability ${a}%. What is the chance exactly one succeeds?`,'Chance (%)',2*a*(100-a)/100,`Either drone can be the lone success. 2 × ${a} × ${100-a} ÷ 100`);
        }
      },
      {
        title:'Set a fair price',
        tip:'Multiply each outcome by its probability and add. A fee paid on every attempt comes off once. A fair entry fee equals the average gross payout.',
        example:'A game pays 30 credits with chance 40%, else zero. Entry costs 5. Average net gain is 0.4 × 30 − 5 = 7 credits.',
        draw(int,stage) {
          const a=10*int(4,15),b=10*int(1,3),p=int(2,9)*10,c=int(1,7);
          if (!stage) return ask(`A salvage pod pays ${a} credits with probability ${p}%, otherwise zero. What is its expected payout?`,'Credits',a*p/100,`${a} × ${p} ÷ 100`);
          if (stage===1) return ask(`A game pays ${a} credits on ${p}% of plays and ${b} otherwise. What entry fee makes the average net gain zero?`,'Fee (credits)',(a*p+b*(100-p))/100,`Average both payouts. (${a} × ${p} + ${b} × ${100-p}) ÷ 100`);
          return ask(`A risky route earns ${a} credits with chance ${p}%, else zero. It costs ${c} credits every time. A safe route has no cost. What safe payout matches the risky average net gain?`,'Credits',a*p/100-c,`Expected payout is ${a*p/100} before costs. ${a*p/100} − ${c}`);
        }
      },
      {
        title:'Count each incident once',
        tip:'For either hazard, add the two counts and subtract their overlap once. For exactly one, remove the overlap twice from the sum.',
        example:'In 100 runs, 20 saw fog, 15 saw wind and 8 saw both. A total of 20 + 15 − 8 = 27 had at least one.',
        draw(int,stage) {
          const a=int(16,40),b=int(16,40),both=int(1,15);
          if (stage===1) return ask(`Of 100 runs, ${a} saw fog, ${b} saw wind and ${a+b-both} saw at least one of these. How many saw both?`,'Runs',both,`The excess counts the overlap. ${a} + ${b} − ${a+b-both}`);
          const log=`In 100 runs, ${a} saw dust, ${b} saw ice and ${both} saw both. `;
          if (!stage) return ask(log+'How many saw at least one hazard?','Runs',a+b-both,`${a} + ${b} − ${both}`);
          return ask(log+'A run is picked at random. What is the chance it saw exactly one hazard?','Chance (%)',a+b-2*both,`Out of 100, dust only plus ice only gives the percent. ${a-both} + ${b-both}`);
        }
      },
      {
        title:'Trust the alarm?',
        tip:'A true alert comes from a real fault. To find how often an alert means trouble, divide true alerts by all alerts, including false alarms.',
        example:'If 8 alerts are real and 17 false, just 8 ÷ 25 × 100 = 32% of alerts are real.',
        draw(int,stage) {
          const a=int(2,15),b=int(1,12),n=int(2,9)*10;
          if (!stage) return ask(`A monitor raised ${a+b} alerts. ${b} were false. How many warned of real faults?`,'True alerts',a,`${a+b} − ${b}`);
          if (stage===1) return ask(`Out of ${10*a} real faults a detector catches ${n}%. It also raises ${b} false alarms. How many alerts in total?`,'Alerts',a*n/10+b,`${a*n/10} true alerts plus false alarms. ${a*n/10} + ${b}`);
          const p=n/10,good=a*p,bad=a*(10-p);
          return ask(`A monitor spots half of ${2*good} faulty cells. Among ${10*bad} good cells, 10% trigger a false alarm. What percent of alerts indicate a real fault?`,'True alerts (%)',n,`${good} true and ${bad} false. ${good} ÷ ${good+bad} × 100`);
        }
      }
    ]
  };

  voyages.data = {
    name:'Data literacy',
    brief:'Read control-room charts and test the claims behind a racing team’s dashboard.',
    goal:'Compare performances fairly even when the samples differ.',
    lessons:[
      {
        title:'Read the axis',
        tip:'Count the equal spaces between tick marks. Divide the change in the labels by that count, then add each step to the starting value.',
        example:'From 35 to 65 in 6 spaces, each space is 5. The second step above 35 reads 45.',
        draw(int,stage) {
          const a=int(1,9)*10,b=int(2,12),n=int(4,10),k=int(1,n-1);
          if (!stage) return ask(`A chart starts at ${a} and rises by ${b} per tick. What value is ${k} step${k===1?'':'s'} above the start?`,'Reading',a+b*k,`${a} + ${k} × ${b}`);
          if (stage===1) return ask(`A gauge runs from ${a} to ${a+n*b} across ${n} equal spaces. How much does each space represent?`,'Step size',b,`(${a+n*b} − ${a}) ÷ ${n}`);
          return ask(`The vertical scale runs from ${a} to ${a+n*b} in ${n} equal spaces. A bar ends ${k} space${k===1?'':'s'} below the top. What value does it show?`,'Reading',a+(n-k)*b,`Each step is ${b}. Count back from the top. ${a+n*b} − ${k} × ${b}`);
        }
      },
      {
        title:'Rebuild the mean',
        tip:'Mean times count gives the total. Combine groups by adding their totals and dividing by the combined count.',
        example:'Two laps averaging 40 seconds and three averaging 50 take 230 seconds in all. The mean is 230 ÷ 5 = 46 seconds.',
        draw(int,stage) {
          const a=int(24,67),b=int(2,11),n=int(2,7),k=int(2,7);
          if (!stage) return ask(`Three laps took ${a-b}, ${a+2*b} and ${a-b+3} seconds. Find the mean time.`,'Mean (s)',a+1,`${3*(a+1)} seconds in total. ${3*(a+1)} ÷ 3`);
          if (stage===1) return ask(`To average ${a} seconds over ${n+1} laps, what final lap time do you need if ${n} laps took ${a*n+b} seconds?`,'Time (s)',a-b,`Target total minus time used. ${a*(n+1)} − ${a*n+b}`);
          return ask(`The first ${n} runs averaged ${a} seconds. The next ${k} averaged ${a+n+k} seconds. Find the mean across all runs.`,'Mean (s)',a+k,`Combine times before dividing. (${a*n} + ${(a+n+k)*k}) ÷ ${n+k}`);
        }
      },
      {
        title:'Spot the middle',
        tip:'Sort the observations. For an odd count take the middle value. For an even count average the middle pair. An extreme value can pull the mean far from the median.',
        example:'Sorted times of 2, 5, 8 and 97 have median (5 + 8) ÷ 2 = 6.5.',
        draw(int,stage) {
          const m=int(21,78),a=int(2,9),b=int(1,8),k=int(5,25);
          if (!stage) return ask(`Find the median of ${m+b}, ${m-a-1}, ${m}, ${m+2*b} and ${m-a}.`,'Median',m,`After sorting, two numbers are on either side. Middle value`);
          if (stage===1) return ask(`Sensor delays in ms were ${m+b+1}, ${m-a}, ${m+b} and ${m}. Find the median.`,'Median (ms)',(2*m+b)/2,`The two central readings are ${m} and ${m+b}. (${m} + ${m+b}) ÷ 2`);
          return ask(`Lap times in seconds are ${m}, ${m-a}, ${m+a}, ${m-2*a} and ${m+2*a+5*k}. How much higher is the mean than the median?`,'Difference (s)',k,`The total is ${5*(m+k)}. Mean minus middle value is ${m+k} − ${m}`);
        }
      },
      {
        title:'Use a common rate',
        tip:'To compare samples of different sizes, divide each count by its own sample size. Multiply by 1,000 for a rate per thousand.',
        example:'15 errors in 750 readings is 20 per 1,000. That beats 9 in 250, or 36 per 1,000.',
        draw(int,stage) {
          const n=int(2,9),k=int(2,16),b=int(2,8),m=int(11,20);
          if (!stage) return ask(`A camera drops ${n*k} of ${100*n} frames. At that rate how many drops per 1,000 frames?`,'Drops per 1,000',k*10,`${n*k} ÷ ${100*n} × 1,000`);
          if (stage===1) return ask(`Team A loses ${n*(k+b)} of ${100*n} packets. Team B loses ${m*k} of ${100*m}. How many more per 1,000 does A lose?`,'Extra per 1,000',10*b,`Compare both rates per 1,000. ${10*(k+b)} − ${10*k}`);
          return ask(`A scanner flags ${k*n} of ${100*n} frames. At this rate, how many frames must it scan to expect ${m*k} flags?`,'Frames',m*100,`The rate is ${k} per 100 frames. ${m*k} ÷ ${k} × 100`);
        }
      },
      {
        title:'Check a growth claim',
        tip:'Subtract two percentages to get percentage points. For relative growth, divide the difference by the original value and multiply by 100.',
        example:'From 40% to 50% is 10 percentage points, a relative gain of 10 ÷ 40 × 100 = 25%.',
        draw(int,stage) {
          const a=int(1,5),b=int(1,9),base=10*a,end=base+a*b;
          if (!stage) return ask(`The hit rate rose from ${base}% to ${end}%. How many percentage points did it gain?`,'Percentage points',end-base,`${end} − ${base}`);
          if (stage===1) return ask(`Battery efficiency rose from ${base}% to ${end}%. What was the relative increase as a percent of its original value?`,'Relative increase (%)',10*b,`(${end} − ${base}) ÷ ${base} × 100`);
          const x=int(4,19);
          return ask(`A channel gained ${10*b}% more viewers and now has ${x*(10+b)}. How many viewers did it have before?`,'Original viewers',10*x,`Undo the growth factor. ${x*(10+b)} ÷ ${(10+b)/10}`);
        }
      },
      {
        title:'Make the comparison fair',
        tip:'Results can depend on the mix of easy and hard jobs. Apply each success rate to the same reference workload before comparing teams.',
        example:'With 65 easy and 35 hard jobs, rates of 80% and 40% predict 52 + 14 = 66 successes out of 100.',
        draw(int,stage) {
          const n=10*int(2,8),a=int(6,9)*10,b=int(1,5)*10,total=(n*a+(100-n)*b)/100;
          if (!stage) return ask(`A trial has ${n} easy jobs and ${100-n} hard jobs. At success rates of ${a}% and ${b}% respectively, how many successes are expected?`,'Expected successes',total,`Add the expected counts. ${n*a/100} + ${(100-n)*b/100}`);
          if (stage===1) return ask(`A team succeeds on ${a}% of easy and ${b}% of hard jobs. Its log has ${n}% easy jobs. What success percent would an equal mix predict?`,'Success (%)',(a+b)/2,`With equal numbers the two rates have equal weight. (${a} + ${b}) ÷ 2`);
          return ask(`A team expects ${total} successes across ${n} easy and ${100-n} hard jobs. It succeeds on ${a}% of easy jobs. What hard-job success rate does that imply?`,'Hard jobs (%)',b,`Easy jobs yield ${n*a/100}. The other ${total-n*a/100} successes require ${total-n*a/100} ÷ ${100-n} × 100`);
        }
      }
    ]
  };

  voyages.circuits = {
    name:'Logic circuits',
    brief:'Read the lights on a five-wire control panel and design a tiny computer.',
    goal:'Trace a signal through gates and follow a carry across wires.',
    lessons:[
      {
        title:'Read the light bank',
        tip:'Read five bits from left to right as 16, 8, 4, 2 and 1. A lit wire is 1. Add only the weights of lit wires.',
        example:'The panel 10110 shows 16 + 4 + 2 = 22 in decimal.',
        exampleFor:contrast(['10110'],'The panel 01101 shows 8 + 4 + 1 = 13 in decimal.'),
        draw(int,stage) {
          const a=int(1,30),k=int(0,4),dark=a&~(1<<k);
          if (!stage) return ask(`The wire panel reads ${bits(a)} in binary. What number does it show?`,'Decimal value',a,places(a));
          if (stage===1) return ask(`Panel ${bits(dark)} is binary. Switch on its dark wire worth ${1<<k}. What number does it show now?`,'Decimal value',dark+(1<<k),`The initial value is ${dark}. ${dark} + ${1<<k}`);
          return ask(`A binary panel reads ${bits(dark)} but should show ${dark+(1<<k)} in decimal. What weight is missing?`,'Missing weight',1<<k,`The lit wires total ${dark}. ${dark+(1<<k)} − ${dark}`);
        }
      },
      {
        title:'Invert the panel',
        tip:'NOT flips every wire. Across five bits the weights total 31, so the inverted value is 31 minus the original. Two inversions cancel.',
        example:'NOT turns 00101 into 11010. The value changes from 5 to 31 − 5 = 26.',
        exampleFor:contrast(['00101'],'NOT turns 10010 into 01101. The value changes from 18 to 31 − 18 = 13.'),
        draw(int,stage) {
          const a=int(1,30),n=int(3,20);
          if (!stage) return ask(`Send the five bits ${bits(a)} through NOT. What is the output in decimal?`,'Output',31-a,`Flipping gives ${bits(31-a)}. 31 − ${a}`);
          if (stage===1) return ask(`A five-bit inverter outputs decimal ${a}. What decimal input produced it?`,'Input',31-a,`Invert again to undo the gate. 31 − ${a}`);
          return ask(`The binary word ${bits(a)} passes through ${n} NOT stages. What is the final decimal output?`,'Output',n%2?31-a:a,`Cancel pairs. ${n%2?'One inversion remains':'All inversions cancel'}, giving ${bits(n%2?31-a:a)}. Decimal value`);
        }
      },
      {
        title:'Combine sensor banks',
        tip:'Compare matching wires one column at a time. AND lights a column when both inputs are 1. OR lights it when at least one is 1.',
        example:'For 01101 and 00110, AND gives 00100 (4). OR gives 01111 (15).',
        exampleFor:contrast(['01101','00110'],'For 10011 and 00101, AND gives 00001 (1). OR gives 10111 (23).'),
        draw(int,stage) {
          const a=int(1,30),b=int(1,30),c=int(1,30),mask=a|b;
          if (!stage) return ask(`Binary sensors read ${bits(a)} and ${bits(b)}. What decimal value does their AND gate output?`,'Output',a&b,`Keep shared lights. ${bits(a&b)} in binary gives ${places(a&b)}`);
          if (stage===1) return ask(`Combine the binary warnings ${bits(a)} and ${bits(b)} with OR. What is the decimal output?`,'Output',mask,`Keep every active warning. ${bits(mask)} gives ${places(mask)}`);
          return ask(`OR the binary requests ${bits(a)} and ${bits(b)}. Then AND the result with permission mask ${bits(c)}. What decimal value gets through?`,'Output',mask&c,`The requests give ${bits(mask)}. The mask keeps ${bits(mask&c)}, worth ${places(mask&c)}`);
        }
      },
      {
        title:'Find changed wires',
        tip:'XOR lights a column when its two bits differ. A 1 in a toggle mask flips that wire. Applying the same mask twice restores the input.',
        example:'01010 XOR 00110 gives 01100, or 12. Applying 00110 again returns 01010.',
        exampleFor:contrast(['01010','00110'],'10011 XOR 00101 gives 10110, or 22. Applying 00101 again returns 10011.'),
        draw(int,stage) {
          const a=int(1,30),b=int(1,30),c=int(1,30);
          if (!stage) return ask(`Compare binary samples ${bits(a)} and ${bits(b)}. What is the decimal value of their XOR?`,'Change mask',a^b,`The differing columns form ${bits(a^b)}. ${places(a^b)}`);
          if (stage===1) return ask(`A binary packet becomes ${bits(a)} after applying XOR mask ${bits(b)}. What was its original decimal value?`,'Original value',a^b,`Undo the mask by repeating it. ${bits(a^b)} is worth ${places(a^b)}`);
          return ask(`Start with binary ${bits(a)}. Toggle wires with mask ${bits(b)}, then with mask ${bits(c)}. What decimal value remains?`,'Final value',a^b^c,`After the first XOR the word is ${bits(a^b)}. After the second it is ${bits(a^b^c)}, worth ${places(a^b^c)}`);
        }
      },
      {
        title:'Trace the safety gate',
        tip:'A NAND gate inverts AND. A NOR gate inverts OR. Write each intermediate five-bit result before moving to the next gate.',
        example:'For 10001 and 10111, AND gives 10001. NAND flips that to 01110, which is 14.',
        exampleFor:contrast(['10001','10111'],'For 01011 and 00111, AND gives 00011. NAND flips that to 11100, which is 28.'),
        draw(int,stage) {
          const a=int(1,30),b=int(1,30),c=int(1,30),nand=31-(a&b),nor=31-(a|b);
          if (!stage) return ask(`A five-wire NAND receives binary ${bits(a)} and ${bits(b)}. Find its decimal output.`,'Output',nand,`AND gives ${bits(a&b)}. Invert all five bits. 31 − ${a&b}`);
          if (stage===1) return ask(`A five-wire NOR tests which lines are idle on both binary buses ${bits(a)} and ${bits(b)}. Find its decimal output.`,'Output',nor,`OR gives ${bits(a|b)}. Invert it. 31 − ${a|b}`);
          return ask(`Send binary ${bits(a)} and ${bits(b)} through NAND. Then XOR that result with ${bits(c)}. Find the decimal output.`,'Output',nand^c,`NAND produces ${bits(nand)}. Toggling gives ${bits(nand^c)}, worth ${places(nand^c)}`);
        }
      },
      {
        title:'Build an adder',
        tip:'In a binary column, two ones carry 1 to the next column. Five output wires hold values 0 through 31. If the sum reaches 32, one extra wire carries 32.',
        example:'11100 plus 00111 is 28 + 7 = 35. The five low bits store 35 − 32 = 3. The carry wire is on.',
        draw(int,stage) {
          const a=int(1,15),b=int(1,15),n=int(17,31),m=int(16,31);
          if (!stage) return ask(`Add binary words ${bits(a)} and ${bits(b)} on five wires. What is the decimal result?`,'Sum',a+b,`Convert and add. ${a} + ${b}`);
          if (stage===1) return ask(`The adder receives binary ${bits(n)} and ${bits(m)}. Ignore the carry wire. What decimal value is on the five low wires?`,'Low wires',n+m-32,`The sum ${n+m} lights the carry wire. ${n+m} − 32`);
          return ask(`A five-bit adder shows binary ${bits(n+m-32)} with carry out 1. One input was binary ${bits(n)}. Find the other input in decimal. There was no carry in.`,'Missing input',m,`Restore the carry, then subtract the known input. 32 + ${n+m-32} − ${n}`);
        }
      }
    ]
  };

  voyages.quantum = {
    name:'Quantum measurement',
    brief:'Make predictions in a virtual lab, then change which paths the detector can distinguish.',
    goal:'Decide when to add amplitudes and when to add probabilities.',
    lessons:[
      {
        title:'Predict detector clicks',
        tip:'For one outcome in a normalized state, square its real amplitude to get its probability. Multiply by the number of fresh trials to predict an average count.',
        example:'An amplitude of −0.25 gives a chance of 0.25² × 100 = 6.25%. Over 400 fresh trials expect 25 clicks on average.',
        draw(int,stage) {
          const a=int(1,9),n=100*int(2,16),p=a*a;
          if (!stage) return ask(`In a normalized state the click amplitude is −${a}/10. What is the click probability as a percent?`,'Chance (%)',p,`The minus sign disappears when squared. (−${a}/10)² × 100`);
          if (stage===1) return ask(`A detector has click amplitude ${a}/10 in a normalized state. Across ${n} identical fresh trials, how many clicks do you expect on average?`,'Expected clicks',n*p/100,`The chance is ${p}%. ${n} × ${p} ÷ 100`);
          return ask(`A model predicts ${n*p/100} clicks in ${n} fresh trials on average. What is the magnitude of the normalized click amplitude?`,'Magnitude',a/10,`Take the positive square root of the probability. √(${n*p/100} ÷ ${n})`);
        }
      },
      {
        title:'Normalize the weights',
        tip:'Relative amplitudes give weights rather than final probabilities. Square each one and divide its weight by the total weight for all distinct outcomes.',
        example:'Relative amplitudes 3 and −9 give weights 9 and 81. The first outcome has chance 9 ÷ 90 = 10%.',
        draw(int,stage) {
          const a=int(1,7),b=int(1,7),c=int(1,6),k=int(2,10),total=sq(a)+sq(b);
          if (!stage) return ask(`Two distinct outcomes have relative amplitudes ${a} and −${b}. What total weight normalizes them?`,'Total weight',total,`Square both first. ${a*a} + ${b*b}`);
          if (stage===1) return ask(`Relative amplitudes for outcomes A and B are ${a} and ${b}. How many A outcomes do you expect in ${total*k} fresh trials?`,'Expected A',a*a*k,`A has weight ${a*a} out of ${total}. ${total*k} × ${a*a} ÷ ${total}`);
          const all=total+c*c;
          return ask(`Outcomes A, B and C have relative amplitudes ${a}, −${b} and ${c}. For ${all*k} fresh trials, predict the average count of either A or C.`,'Expected A or C',(a*a+c*c)*k,`The combined weight is ${a*a+c*c} out of ${all}. ${all*k} × ${a*a+c*c} ÷ ${all}`);
        }
      },
      {
        title:'Make paths interfere',
        tip:'Coherent paths to the same outcome interfere when nothing records the path. Add their signed amplitudes first and square the total once.',
        example:'At one detector, 0.4 plus −0.3 leaves 0.1. The click probability is 0.1² = 0.01, or 1%.',
        draw(int,stage) {
          const a=int(1,5),b=int(1,5),n=100*int(2,12);
          const setup='Two coherent, unmarked paths reach one detector. ';
          if (!stage) return ask(setup+`Their amplitudes are ${a}/10 and ${b}/10. What is the click probability?`,'Chance (%)',sq(a+b),`Add first. (${a+b}/10)² × 100`);
          if (stage===1) return ask(setup+`Their amplitudes are ${a}/10 and −${b}/10. How many clicks do you expect in ${n} fresh trials?`,'Expected clicks',n*sq(a-b)/100,`The magnitude is ${Math.abs(a-b)}/10. ${n} × ${sq(a-b)} ÷ 100`);
          return ask(setup+`The amplitudes start at ${a}/10 and ${b}/10. Reverse the sign of the second. How many percentage points does the click chance drop?`,'Percentage points',4*a*b,`Square the sum and the difference. In percentage points that gives ${sq(a+b)} − ${sq(a-b)}`);
        }
      },
      {
        title:'Leave a path record',
        tip:'A perfect path record makes the alternatives distinguishable. With the record left intact, add the separate squared magnitudes. Unmarked coherent paths can interfere.',
        example:'Contributions of 0.25 and −0.25 cancel when unmarked. With perfect path records, their probabilities add to 6.25% + 6.25% = 12.5%.',
        draw(int,stage) {
          const a=int(1,5),b=int(1,5),n=100*int(2,11);
          if (!stage) return ask(`Two perfectly marked paths contribute amplitudes ${a}/10 and −${b}/10 to one detector. Keeping the path records, what is its click probability?`,'Chance (%)',a*a+b*b,`Add the two percentages. ${a*a} + ${b*b}`);
          if (stage===1) return ask(`Two coherent paths contribute ${a}/10 and ${b}/10 at a detector. Compared with perfectly marked paths, how many percentage points does leaving them unmarked add?`,'Percentage points',2*a*b,`Unmarked paths give ${sq(a+b)}%, marked paths give ${a*a+b*b}%. ${sq(a+b)} − ${a*a+b*b}`);
          return ask(`Two coherent paths contribute ${a}/10 and −${b}/10 at a detector. Over ${n} fresh trials, how many extra clicks are expected with perfect path records versus no marks?`,'Extra clicks',2*a*b*n/100,`The chance rises from ${sq(a-b)}% to ${a*a+b*b}%. ${n} × ${2*a*b} ÷ 100`);
        }
      },
      {
        title:'Turn an amplitude',
        tip:'Draw complex amplitudes as arrows. A quarter turn rotates right to up. Add horizontal and vertical components separately. The click probability is the sum of their squares.',
        example:'An amplitude arrow 0.6 right and 0.8 up has squared length 0.36 + 0.64 = 1, or 100%.',
        draw(int,stage) {
          const a=int(1,4),b=int(1,4),c=int(1,10-a-b),n=100*int(2,9);
          if (!stage) return ask(`The click amplitude arrow points ${a}/10 right and ${b}/10 up. What is the click probability?`,'Chance (%)',a*a+b*b,`Square each component. In percent, ${a*a} + ${b*b}`);
          if (stage===1) return ask(`Two unmarked coherent arrows point right with lengths ${a}/10 and ${b}/10. Turn the second a quarter turn up. How many clicks are expected over ${n} fresh trials?`,'Expected clicks',(a*a+b*b)*n/100,`The arrows are perpendicular, giving ${a*a+b*b}%. ${n} × ${a*a+b*b} ÷ 100`);
          return ask(`Three unmarked coherent contributions at one detector point ${a}/10 right, ${b}/10 up and ${c}/10 left. What is the click probability?`,'Chance (%)',sq(a-c)+b*b,`The horizontal length is ${Math.abs(a-c)}/10 and the vertical length is ${b}/10. In percent, ${sq(a-c)} + ${b*b}`);
        }
      },
      {
        title:'Repeat a spin measurement',
        tip:'An ideal spin-½ measurement leaves the particle in the state it reports. Without evolution, repeating on the same axis gives the same result. A perpendicular axis gives up or down with equal probability.',
        example:'From 24 particles prepared up along the vertical axis, expect 12 up along a horizontal axis. Among those 12, expect 6 up when measured vertically again.',
        draw(int,stage) {
          const n=4*int(8,80);
          if (!stage) return ask(`An ideal spin sensor reports up for ${n} particles. Immediately measure those same particles on the same axis again. How many report up?`,'Up readings',n,`Each selected particle is already up on that axis. ${n} × 1`);
          if (stage===1) return ask(`Prepare ${n} spins up vertically. Measure horizontally and keep only down results. Repeat horizontally right away. How many down results do you expect on the repeat?`,'Expected down',n/2,`Half pass the filter on average. All kept spins repeat down. ${n} ÷ 2`);
          return ask(`Start with ${n} spins up vertically. Keep only those measured up horizontally. Measure those vertically again. How many final down results do you expect?`,'Expected down',n/4,`Each axis change halves the expected count for the required result. ${n} ÷ 2 ÷ 2`);
        }
      }
    ]
  };
})(window);
