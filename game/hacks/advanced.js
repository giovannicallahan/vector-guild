/* Mira's techniques beyond Foundations. Each dial asks for a prediction.
   Draws use only the caller's seeded integer source, never a mission's parameters.
   All SVG labels come from local numbers or fixed strings. */
(function (root) {
  'use strict';
  const ice = '#6addeb', gold = '#ffce7e', mint = '#b8ef8b', ink = '#102238', line = '#708ca5', white = '#eff8ff';
  const fmt = x => String(+x.toFixed(6)).replace('-', '−');
  const add = x => x < 0 ? '− ' + -x : '+ ' + x;
  const pow = n => String(n).replace(/\d/g, x => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]);
  const pick = (int, xs) => xs[int(0, xs.length - 1)];
  const many = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('');
  const xy = (x,y) => +x.toFixed(2) + ',' + +y.toFixed(2);
  const circle = (x,y,r,c,fill=c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="1.6"/>`;
  const rect = (x,y,w,h,fill,stroke=fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" stroke="${stroke}"/>`;
  const text = (x,y,t,c=white) => `<text x="${x}" y="${y}" fill="${c}" font-family="sans-serif" font-size="14" font-weight="600" text-anchor="middle">${t}</text>`;
  const path = (d,c=ice,w=2,fill='none') => `<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const segment = (a,b,x,y,c=line,w=1.5) => path(`M${xy(a,b)}L${xy(x,y)}`,c,w);
  function arrow(x,y,u,v,c) {
    const a = Math.atan2(v-y,u-x);
    const tip = t => xy(u-8*Math.cos(t),v-8*Math.sin(t));
    return segment(x,y,u,v,c,3) + path(`M${tip(a-0.55)}L${xy(u,v)}L${tip(a+0.55)}`,c,3);
  }
  const svg = (label,body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 124" width="100%" role="img" aria-label="${label}"><rect width="280" height="124" fill="${ink}" rx="12"/>${body}</svg>`;
  const dial = (label,min,max,start,read) => ({label,min,max,start,read});
  const ask = (question,options,correct,explain,visual) => ({question,options:options.map(String),correct,explain,visual});
  const task = (prompt,fields,solution,choice,reason) => ({prompt,fields,solution,choice,reason});
  const routes = (first,second) => [first,second,'Just compute'];
  const choose = (label,answer,options) => [label,answer,options];
  const yes = ['Yes','No'];
  // Cycle the position of the correct numerical prediction as the dial changes.
  function predict(n,question,answer,a,b,explain,visual) {
    const list = [answer,a,b], index = Math.abs(n)%3;
    return ask(question, list.map((_,i) => list[(i+3-index)%3]), index, explain, visual);
  }

  const la = [
    {
      id:'LA09',lesson:'q09',title:'Watch the area collapse',
      hook:'Can two nonzero rows enclose no area?',
      why:'Use the rows as arrows from the same point. If one scales the other, both lie on one line and the determinant is zero.',
      trap:'Check both coordinates. A match in only one column is not enough.',
      example:'Rows (2, 3) and (6, 9) point along the same line. The two diagonal products are both 18.',
      choices:routes('Spot a scaled row','Subtract diagonal products'),
      explore:dial('Second row height',1,7,3,h => {
        const p=xy(58,99), q=xy(116,79), r=xy(174,99-10*h), s=xy(232,79-10*h);
        return ask(`Rows (2, 2) and (4, ${h}). What sign does the determinant have?`,
          ['Negative','Zero','Positive'],1+Math.sign(h-4),`2 × ${h} − 2 × 4 = ${fmt(2*h-8)}. The sides line up at height 4.`,
          svg(`Parallelogram on the two rows with second height ${h}.`,path(`M${p}L${q}L${s}L${r}Z`,line,2,'#214964')+
            arrow(58,99,116,79,ice)+arrow(58,99,174,99-10*h,gold)+text(140,117,'Row 1 and row 2')));
      }),
      draw(int) {
        const a=int(2,9), b=int(2,8), m=int(2,5), d=pick(int,[0,0,-2,-1,1,2]), c=a*m, y=b*m+d;
        return task(`Compare rows (${a}, ${b}) and (${c}, ${y}).`,
          [choose('Is row 2 a multiple?',d===0?0:1,yes),['Determinant',a*d]],
          `Scaling by ${m} would give (${c}, ${m*b}). The determinant is ${a*y} − ${b*c} = ${fmt(a*d)}.`,
          d===0?0:1,d===0?'The same scale works in both columns.':'The second coordinate breaks the match. Use both diagonal products.');
      }
    },
    {
      id:'LA24',lesson:'q23',title:'Recover the missing eigenvalue',
      hook:'One eigenvalue vanishes. Which clue still gives the other?',
      why:'For a two by two matrix, the eigenvalues add to the trace and multiply to the determinant. Count a repeated value twice.',
      trap:'A known zero makes division by that eigenvalue impossible. Both eigenvalues still contribute to the sum.',
      example:'With trace 9 and one eigenvalue 1, the other is 8. The determinant must be 8.',
      choices:routes('Use the trace','Use the determinant'),
      explore:dial('First eigenvalue',0,10,3,n => predict(n,`Two eigenvalues add to 12. One is ${n}. Find the other.`,
        12-n,13-n,14-n,`12 − ${n} = ${12-n}. Their product is ${n*(12-n)}.`,
        svg('A total of 12 slots shared by the two eigenvalues.',text(140,32,'Trace 12')+
          many(12,i=>rect(22+20*i,47,16,28,i<n?ice:line))+text(140,103,`First eigenvalue ${n}`,ice)))),
      draw(int) {
        const prod=int(0,1), a=int(prod?1:0,8), b=int(1,12);
        return task(`A 2 × 2 matrix has ${prod?'determinant '+(a*b):'trace '+(a+b)} and one eigenvalue ${a}.`,
          [['Other eigenvalue',b],[prod?'Trace':'Determinant',prod?a+b:a*b]],
          `The eigenvalues are ${a} and ${b}. Their sum is ${a+b} and their product is ${a*b}.`,prod,
          prod?'The known eigenvalue is nonzero. Divide the determinant by it.':'Subtract the known eigenvalue from the diagonal sum.');
      }
    }
  ];

  const calc1 = [{
    id:'C1-18',lesson:'q26',title:'Keep the strips, check the corner',
    hook:'How much wider must a square get to gain one unit of area?',
    why:'Near a positive side a, a change d adds two strips of area ad and a corner d². Divide the area change by 2a to estimate d.',
    trap:'Squaring the estimate adds the missing d². Even a negative change leaves a positive error unless the change is zero.',
    example:'For √101, start at 10. Add 1/20 to get 10.05. Squaring gives 101.0025, just above the target.',
    choices:routes('Correct a nearby square','Take an exact root'),
    explore:dial('Extra area',1,9,2,h => {
      const d=h/20, w=4+h*1.5;
      return predict(h,`A square of area 100 gains ${h}. Ignoring the corner, how much does its side grow?`,
        fmt(d),fmt(2*d),fmt(d/2),`Each strip runs along a side of length 10. Divide ${h} by 20. The missing corner has area ${fmt(d*d)}.`,
        svg('Two matching strips and a corner shown enlarged.',rect(28,30,78,78,'#254762',line)+text(67,73,'10 × 10')+
          rect(28,30-w,78,w,ice)+rect(106,30,w,78,ice)+rect(106,30-w,w,w,gold)+text(199,39,'Two strips',ice)+
          text(199,65,'One corner',gold)+text(199,98,'Enlarged')));
    }),
    draw(int) {
      const a=pick(int,[5,10,20,25,40,50]), h=int(0,6)===0?0:pick(int,[-1,1])*int(1,a-1), n=a*a+h, d=h/(2*a);
      return task(`Estimate √${n} from ${a} using one tangent step. Keep all digits.`,
        [['Area change from '+a+'²',h],['New side estimate',+(a+d).toFixed(6)]],
        `${n} − ${a*a} = ${fmt(h)}. Add ${fmt(h)} ÷ ${2*a} to ${a} to get ${fmt(a+d)}. ${h?'The extra corner makes this high.':'The starting square was exact.'}`,
        h?0:1,h?'The side changes more slowly than the area. Divide by twice the starting side.':'The target is already a perfect square.');
    }
  }];

  const calc2 = [
    {
      id:'C2-01',lesson:'q01',title:'Fold the signed area',
      hook:'Can a steep rate still give zero net change?',
      why:'Over symmetric bounds, an integrable odd term contributes opposite signed areas. A constant stays on both sides.',
      trap:'Check the bounds and the middle. A singularity can prevent the integral from existing.',
      example:'For x³ + 2 on [−3, 3], the cubic cancels. The constant contributes 6 × 2 = 12.',
      choices:routes('Cancel opposite areas','Keep the constant strip'),
      explore:dial('Vertical shift',-3,3,1,n => {
        const y=62-8*n;
        return ask(`On [−4, 4], is the integral of x ${add(n)} negative, zero or positive?`,
          ['Negative','Zero','Positive'],1+Math.sign(n),`The x parts cancel, leaving 8 × ${fmt(n)} = ${fmt(8*n)}.`,
          svg(`A line with slope one shifted vertically by ${fmt(n)} on symmetric bounds.`,
            segment(20,62,260,62)+segment(140,6,140,118)+segment(44,y+32,236,y-32,ice,3)+
            path(`M140,${y}L236,${y+32}`,gold)+text(25,55,'−4')+text(259,78,'4')));
      }),
      draw(int) {
        const b=int(2,12), k=int(1,7), c=pick(int,[0,0,0,-3,-2,-1,1,2,3,4]);
        return task(`Integrate ${k}x³${c?' '+add(c):''} from −${b} to ${b}.`,
          [['Width of interval',2*b],['Net change',2*b*c]],
          `Opposite cubic terms cancel. The interval spans ${2*b}, so the result is ${2*b} × ${fmt(c)} = ${fmt(2*b*c)}.`,
          c?1:0,c?'Only the constant is left after pairing the two halves.':'Every term changes sign under reflection.');
      }
    },
    {
      id:'C2-03',lesson:'q04',title:'Find the hidden derivative',
      hook:'Which factor outside the brackets turns into a differential?',
      why:'For u = x² + c, the factor 2x dx becomes du. Any constant multiplier stays outside the new integral.',
      trap:'A missing x cannot be supplied by multiplying by a constant.',
      example:'With u = x² + 1, the integral of 6x(x² + 1)⁴ becomes the integral of 3u⁴, giving 3u⁵/5 + C.',
      choices:routes('Match an inner derivative','Integrate a plain power'),
      explore:dial('Coefficient of x',2,10,6,k => predict(k,`Let u = x² + 3. How many copies of du make ${k}x dx?`,
        k/2,k,k*2,`du = 2x dx. Divide ${k} by 2 to get ${k/2}.`,
        svg('The x factors grouped in pairs to match the derivative.',text(140,29,'Pair the x factors')+
          many(k,i=>text(140-(k-1)*12+24*i+(i%2?-3:3),69,'x',Math.floor(i/2)%2?gold:ice))+text(140,104,'du = 2x dx')))),
      draw(int) {
        const k=int(2,8), a=int(1,10), p=int(2,6), nested=int(0,3)>0;
        return nested?task(`Rewrite ∫ ${2*k}x(x² + ${a})${pow(p)} dx with u = x² + ${a}, then integrate.`,
          [['Multiplier on u'+pow(p)+' du',k],['New power of u',p+1]],
          `du = 2x dx. Integrate ${k}u${pow(p)} to get ${k}u${pow(p+1)}/${p+1} + C.`,0,'The outside x matches the derivative up to a factor.')
          :task(`Integrate ${k*(p+1)}x${pow(p)} dx in the form A xᴮ + C.`,
            [['Coefficient A',k],['Power B',p+1]],`Raise the power by one and divide by it. The result is ${k}x${pow(p+1)} + C.`,1,
            'There is only one power of x. No inner expression needs replacing.');
      }
    }
  ];

  const calc3 = [
    {
      id:'C3-15',lesson:'q20',title:'Turn toward the gradient',
      hook:'What does the steepest direction have in common with the steepest rate?',
      why:'For a differentiable surface, the slope along a unit arrow is its dot product with the gradient. Alignment gives the gradient’s full length.',
      trap:'At a zero gradient every first derivative along a direction is zero. No single direction wins.',
      example:'A gradient (3, 4) gives a rate of 5 along (3/5, 4/5) and zero along (−4/5, 3/5).',
      choices:routes('Follow the gradient','Check for a flat point'),
      explore:dial('Direction in degrees',0,360,90,deg => {
        const a=deg*Math.PI/180, slope=5*Math.cos(a);
        return ask(`The gradient points right with length 5. What happens at ${deg}° counterclockwise?`,
          ['Climb','Level','Descend'],Math.abs(slope)<1e-8?1:slope>0?0:2,
          `The first-order rate is 5 cos(${deg}°), about ${fmt(slope)}. A right angle makes the dot product zero.`,
          svg(`Vertical contours, a rightward gradient and a test direction of ${deg} degrees.`,
            many(9,i=>segment(32+i*27,13,32+i*27,111))+arrow(140,62,206,62,gold)+
            arrow(140,62,140+46*Math.cos(a),62-46*Math.sin(a),ice)+circle(140,62,3,white)));
      }),
      draw(int) {
        const t=int(0,9), a=pick(int,[3,5,8]), b=a===3?4:a===5?12:15, c=a===3?5:a===5?13:17;
        return task(`For f(x,y) = ${a}x² + ${b}y² at (${t}, ${t}), which direction gives the fastest climb?`,
          [choose('Direction',t?0:2,[`Along (${a}, ${b})`,`Along (−${b}, ${a})`,'All directions tie']),['Maximum rate',2*t*c]],
          `The gradient is (${2*t*a}, ${2*t*b}). Its length is ${2*t*c}. ${t?'Use a unit vector in its direction.':'All first-order slopes vanish.'}`,
          t?0:1,t?'Both gradient components share a factor. Factor it out before finding the length.':'At the origin both partials vanish.');
      }
    },
    {
      id:'C3-20',lesson:'q26',title:'Unroll a disk into rings',
      hook:'Why do outer rings need more weight than inner rings of the same width?',
      why:'A thin ring of radius r and width dr has area about 2πr dr. In polar coordinates the area element is r dr dθ.',
      trap:'An off-center disk may need radius limits that change with the angle.',
      example:'On a disk of radius 3 with density r, mass is the integral of 2πr² from 0 to 3, which gives 18π.',
      choices:routes('Integrate rings','Use disk area'),
      explore:dial('Outer radius',2,9,4,r => predict(r,`The newest ring runs from radius ${r-1} to ${r}. How many units of π are in its area?`,
        2*r-1,2*r,(r+1)**2,`Subtract the inner disk. ${r*r}π − ${(r-1)**2}π = ${2*r-1}π.`,
        svg(`Concentric circles of unit spacing, with the outer ring from ${r-1} to ${r}.`,
          circle(140,62,5.8*r,gold,gold)+circle(140,62,5.8*(r-1),ice,ink)+many(r-2,i=>circle(140,62,5.8*(i+1),line,'none'))))),
      draw(int) {
        const r=3*int(1,6), k=int(2,8), radial=int(0,1), m=radial?2*k*r**3/3:k*r*r;
        return task(`An origin-centered disk has radius ${r} and density ${k}${radial?'r, where r is distance from center':''}. Find its mass.`,
          [['Power of r after including area factor',radial+1],['Mass divided by π',m]],
          `Integrate 2π × ${k}${radial?'r²':'r'} from 0 to ${r}. That gives ${m}π.`,
          radial?0:1,radial?'Density increases with radius. The area element contributes another factor r.':'The density is constant. Multiply disk area by density.');
      }
    }
  ];

  // A two-dimensional outcome board. Its rows and columns represent independent positions.
  function board(size,marked,label) {
    const step=104/size;
    return svg(label,many(size,i=>many(size,j=>rect(88+i*step,10+j*step,step-1.5,step-1.5,marked(i,j)?gold:'#39647c'))));
  }
  const prob = [
    {
      id:'P02',lesson:'q21',title:'Count the misses',
      hook:'If a success can happen several ways, how many ways can every attempt fail?',
      why:'At least one hit and no hits divide the outcomes into two groups. For independent trials multiply the miss probabilities, then subtract from one.',
      trap:'Exactly one hit is different. A second hit disqualifies that result.',
      example:'Four fair independent flips have 16 equally likely strings. Only TTTT has no heads, so the chance of at least one is 15/16.',
      choices:routes('Subtract all misses','Place the single hit'),
      explore:dial('Highest winning face',1,5,2,n => {
        const miss=(6-n)**2;
        return predict(n,`Roll two fair dice independently. Each face from 1 to ${n} wins. How many ordered rolls have no wins?`,
          miss,36-miss,36,`Each die has ${6-n} losing faces. The square of misses has ${miss} cells out of 36.`,
          board(6,(i,j)=>i<n||j<n,`Six rows by six columns. The first ${n} rows and columns contain a winning die.`));
      }),
      draw(int) {
        const n=int(3,8), s=int(2,5), exact=int(0,1), total=s**n, count=exact?n*(s-1)**(n-1):total-(s-1)**n;
        return task(`Spin ${n} times independently. Each spin has ${s} equally likely colors, one red. Count sequences with ${exact?'exactly one red':'at least one red'}.`,
          [['All sequences',total],['Qualifying sequences',count]],
          exact?`Choose one of ${n} slots for red. Fill the others in ${s-1} ways each. ${n} × ${s-1}${pow(n-1)} = ${count}.`:
            `${total} strings in all. Remove ${s-1}${pow(n)} misses to get ${count}.`,
          exact,exact?'Place the only red first. The rest must all miss.':'Every string except a complete miss qualifies.');
      }
    },
    {
      id:'P20',lesson:'q35',title:'Give each event a flag',
      hook:'Can you average a count when events affect one another?',
      why:'Give each event 1 for a hit and 0 for a miss. Add the expected flags, even when several flags change together.',
      trap:'The expected number is a count. It can exceed one, unlike a probability.',
      example:'Five pilots randomly exchange five helmets. Each has a 1/5 chance of getting their own, so the expected number of matches is 1.',
      choices:routes('Add expected flags','Multiply probabilities'),
      explore:dial('Linked sensors',2,9,5,n => predict(n,`All ${n} sensors light together half the time. How many lights do you expect on average?`,
        n/2,n,0.5,`Each light contributes 0.5, so the average is ${n/2}. A single reading can only be 0 or ${n}.`,
        svg('Two equally likely states, all sensors lit or all dark.',many(n,i=>circle(140+(i-(n-1)/2)*25,36,8,gold)+circle(140+(i-(n-1)/2)*25,87,8,line,ink))))),
      draw(int) {
        const n=int(3,15), p=int(1,9), mean=n*p;
        return task(`A single switch powers ${n} lamps. In each of 10 rounds the chance it is on is ${p*10}%. Count expected lit-lamp readings across the rounds.`,
          [['Expected on rounds per lamp',p],['Expected total lit readings',mean]],
          `A lamp averages 10 × ${p/10} = ${p} on rounds. Across ${n} lamps, the expected count is ${mean}.`,0,
          'The lamps are linked. Adding expectations still works.');
      }
    }
  ];

  const stats = [{
    id:'ST01',lesson:'q02',title:'Move the baseline',
    hook:'Can you average tall stacks by counting only the small differences?',
    why:'Subtract a common baseline from each value, average the offsets, then add the baseline once. The offsets sum to zero at the true mean.',
    trap:'Count every reading in the denominator, including a zero offset.',
    example:'For 47, 52, 55, 49, 52, the offsets from 50 add to 5. The mean is 50 + 5/5 = 51.',
    choices:routes('Average the offsets','Sum the whole readings'),
    explore:dial('Baseline',45,56,50,b => {
      const data=[47,52,55,49,52], pos=x=>101-(x-44)*6;
      return ask(`Readings are ${data.join(', ')}. Relative to ${b}, what sign does the sum of offsets have?`,
        ['Negative','Zero','Positive'],1+Math.sign(51-b),`The offsets sum to ${fmt(255-5*b)}. Add their average to ${b} to recover 51.`,
        svg(`Five stacks compared with a reference line at ${b}.`,data.map((v,i)=>rect(25+48*i,pos(v),34,106-pos(v),v>=b?ice:line)+
          text(42+48*i,121,v)).join('')+segment(13,pos(b),267,pos(b),gold,2)));
    }),
    draw(int) {
      const b=int(4,19)*10, data=[b-int(1,6),b+int(2,8),b+int(-4,5),b+int(-3,6),b+int(-6,4)];
      const s=data.reduce((sum,v)=>sum+v-b,0);
      return task(`Average ${data.join(', ')} using ${b} as your baseline.`,
        [['Sum of signed offsets',s],['Mean',b+s/5]],
        `The offsets are ${data.map(v=>fmt(v-b)).join(', ')}. Their mean is ${fmt(s/5)}, giving ${fmt(b+s/5)}.`,0,
        'The readings cluster around a round number. Their differences stay small.');
    }
  }];

  const logic = [{
    id:'L07',lesson:'q27',title:'Find the forbidden row',
    hook:'Which one case would prove an if-then rule false?',
    why:'P implies Q fails only when P is true and Q false. Its contrapositive, if not Q then not P, rules out the very same row.',
    trap:'Simply reversing the arrow gives the converse. Its forbidden row is different.',
    example:'If a lamp is on then it has power. Equivalently, a lamp without power must be off.',
    choices:routes('Prove the contrapositive','Reverse the arrow only'),
    explore:dial('Truth-table row',1,4,2,r => {
      const values=['T, T','T, F','F, T','F, F'];
      return ask(`For P, Q = ${values[r-1]}, which claim fails? T means true and F means false.`,
        ['P implies Q','Q implies P','Neither'],[2,0,1,2][r-1],
        r===2?'True implies false fails. The contrapositive also fails here.':r===3?'Only the converse has a true premise and a false conclusion.':'Neither direction has a true premise followed by false.',
        svg('Rows of possible P and Q values with one row selected.',text(112,20,'P')+text(169,20,'Q')+many(4,i=>
          (i===r-1?rect(77,26+23*i,126,21,'#315068',gold):'')+text(112,42+i*23,values[i][0])+text(169,42+i*23,values[i][3]))));
    }),
    draw(int) {
      const a=int(2,12), b=int(2,12), limit=a+b, i=int(0,2), options=[`Both below ${a}, ${b} respectively`,`At least one below its bound`,'Both reach their bounds'];
      const opt=options.slice(3-i).concat(options.slice(0,3-i));
      return task(`If x + y ≥ ${limit}, then x ≥ ${a} or y ≥ ${b}. Prove it by contraposition for integers.`,
        [choose('How does the conclusion fail?',i,opt),['Largest possible sum then',limit-2]],
        `Both tests must fail. Then x is at most ${a-1} and y at most ${b-1}, so x + y ≤ ${limit-2}.`,0,
        'Negating “or” requires both tests to fail. The two upper bounds can then be added.');
    }
  }];

  const disc = [{
    id:'D07',lesson:'q18',title:'Erase the forbidden row and column',
    hook:'How often does counting one digit at a time count a code twice?',
    why:'To include a symbol at least once, count everything and remove all strings that avoid it. Each slot loses one option.',
    trap:'A code may start with zero. A number with a fixed number of digits may not.',
    example:'Of 100 two-digit codes, 9 × 9 avoid 7. The other 19 contain it, including 77 just once.',
    choices:routes('Subtract codes with none','Restrict the first digit too'),
    explore:dial('Digit to include',0,9,7,d => predict(d,`In codes 00 through 99, which code would you count twice by adding the row and column of ${d}?`,
      `${d}${d}`,`${d}${(d+1)%10}`,`${(d+1)%10}${d}`,
      `The two groups share ${d}${d}. Their union has 10 + 10 − 1 = 19 codes.`,
      board(10,(i,j)=>i===d||j===d,`Codes arranged by first and last digit from zero. Row and column ${d} are marked.`))),
    draw(int) {
      const n=int(2,5), s=int(4,10), d=int(1,s-1), lead=int(0,1), all=(s-lead)*s**(n-1), none=(s-lead-1)*(s-1)**(n-1);
      return task(`Make ${n}-digit codes with digits 0 through ${s-1}. Repeats allowed. A leading zero is ${lead?'forbidden':'allowed'}. Include ${d} at least once.`,
        [['Codes avoiding '+d,none],['Codes including '+d,all-none]],
        `There are ${all} codes. Without ${d}, the first slot has ${s-1-lead} options and the rest have ${s-1} each. ${all} − ${none} = ${all-none}.`,lead,
        lead?'To count misses, exclude both zero and the chosen digit from the first slot.':'All slots have the same rules.');
    }
  },{
    id:'D11',lesson:'q14',title:'Swap the two groups',
    hook:'Must a big team mean a long product?',
    why:'Choosing who goes also fixes who stays, so C(n, k) = C(n, n − k). Work with the smaller of k and n − k.',
    trap:'Subtract k from n to find how many stay. The product 17 × 16 counts each pair twice, once in each order. Divide by 2! to count each pair once.',
    example:'Mira sends 15 of 17 crew. Just 2 stay, so count those pairs. C(17, 15) = C(17, 2) = (17 × 16) ÷ 2! = 272 ÷ 2 = 136 teams.',
    choices:routes('Count who stays','Count who goes'),
    explore:dial('Crew who go',1,9,7,k => {
      const stay=10-k, small=Math.min(k,stay), option=x=>`C(10, ${x})`;
      // Both wrong sizes avoid k and 10 − k, the only two sizes that share this count.
      // At the ends and the midpoint, size 3 keeps the wrong counts distinct too.
      const near=k===1?2:k-1, other=small===1||k===stay?3:stay-1;
      const row=(y,picked)=>many(10,i=>circle(24+24*i+(i<k?0:16),y,9,picked(i)?gold:line,picked(i)?gold:ink));
      return predict(k,`Mira sends ${k} of 10 crew. Which count picks the crew who stay instead?`,
        option(stay),option(near),option(other),
        // No count here. The linked lesson asks for one of them.
        `${k} ${k===1?'goes':'go'} and ${stay} ${stay===1?'stays':'stay'}. Each team matches one group left behind, so ${option(k)} = ${option(stay)}. `+
          (k===stay?'The groups are the same size, so a swap saves no work.':`Work with the smaller size, ${small}.`),
        svg(`The same ten crew in two rows, split into two groups. The top row marks the group that goes, size ${k}. The bottom row marks the group that stays.`,
          text(140,21,'Pick who goes')+row(42,i=>i<k)+text(140,80,'Pick who stays')+row(101,i=>i>=k)));
    }),
    draw(int) {
      // Sizes never tie. Skip the dial's 10 crew and keep the worked example outside the draw range.
      const n=pick(int,[5,6,7,8,9,11,12,13,14]), small=int(2,Math.min(3,Math.ceil(n/2)-1)), swap=pick(int,[1,1,0]), k=swap?n-small:small;
      const factors=Array.from({length:small},(_,i)=>n-i), product=factors.reduce((a,b)=>a*b,1), orders=small===2?2:6, teams=product/orders;
      return task(`Send ${k} of ${n} crew as one team. Order does not matter. Find C(${n}, ${k}).`,
        [['Size of the smaller group',small],['Number of teams',teams]],
        `${k} go and ${n} − ${k} = ${n-k} stay. ${swap?`Swap the groups, so C(${n}, ${k}) = C(${n}, ${small})`:`No swap is needed. C(${n}, ${k})`} = (${factors.join(' × ')}) ÷ ${small}! = ${product} ÷ ${orders} = ${teams}.`,
        swap?0:1,swap?'Fewer stay than go. Counting who stays gives the shorter product.':'Fewer go than stay. The product is already the short one.');
    }
  }];

  function around(i,n,r=43) {
    const a=2*Math.PI*i/n;
    return [140+r*Math.sin(a),62-r*Math.cos(a)];
  }
  const number = [{
    id:'N09',lesson:'q19',title:'Walk the last-digit cycle',
    hook:'Can a thousand multiplications become a four-step walk?',
    why:'Only the ones digits affect the next ones digit. List the positive powers until a digit repeats, then skip full cycles.',
    trap:'A remainder of zero lands on the last step of a cycle. The exponent must be positive.',
    example:'The powers of 7 end in 7, 9, 3, 1. Since 2026 leaves 2 on division by 4, the final digit is 9.',
    choices:routes('Skip whole cycles','Use the fixed digit'),
    explore:dial('Power of 7',1,16,3,n => {
      const digits=[7,9,3,1], last=digits[(n-1)%4], previous=digits[(n+2)%4];
      return predict(n,`Start at 1. After ${n} multiplications by 7, which digit is last?`,
        last,previous,digits[n%4],`From ${previous}, multiply by 7 and keep the ones digit of ${7*previous}. The loop repeats every four steps.`,
        svg(`The last digit before step ${n} is ${previous}.`,circle(140,62,45,line,'none')+
          many(10,i=>{const [x,y]=around(i,10,45);return circle(x,y,10,i===previous?gold:line,ink)+text(x,y+5,i,i===previous?gold:white)})+text(140,67,'× 7')));
    }),
    draw(int) {
      const b=int(2,9), e=int(41,999), cycles={2:[2,4,8,6],3:[3,9,7,1],4:[4,6],5:[5],6:[6],7:[7,9,3,1],8:[8,4,2,6],9:[9,1]};
      const loop=cycles[b], k=loop.length, i=(e-1)%k;
      return task(`Find the ones digit of ${b}${pow(e)}.`,
        [['Length of shortest cycle',k],['Ones digit',loop[i]]],
        `The repeating list is ${loop.join(', ')}. Power ${e} lands in position ${i+1}, giving ${loop[i]}.`,
        k===1?1:0,k===1?'Every positive power has the same last digit.':'List the first few endings and reduce the exponent by whole cycles.');
    }
  }];

  const graph = [{
    id:'G-N1',lesson:'q02',title:'Pair the odd degrees',
    hook:'Can an undirected network have exactly three stations with odd degree?',
    why:'Every link contributes two ends. The degree sum is even, so the number of odd degrees must be even too.',
    trap:'Even parity alone cannot guarantee that a simple graph exists. For example, degrees 3, 3, 0, 0 cannot work.',
    example:'Seven stations with three links each would require 21 ends. That cannot pair up.',
    choices:routes('Test parity','Halve the degree sum'),
    explore:dial('Links installed',1,10,4,n => {
      const links=[[0,1],[2,3],[1,2],[3,4],[4,0],[1,3],[0,2],[2,4],[0,3],[1,4]].slice(0,n);
      const counts=Array(5).fill(0);
      const drawing=links.map(([a,b])=>{counts[a]++;counts[b]++;return segment(...around(a,5),...around(b,5),ice,2)}).join('');
      return ask('How many stations touch an odd number of links?', [0,2,4],counts.filter(x=>x%2).length/2,
        `Starting at the top and going clockwise, the degrees are ${counts.join(', ')}. The sum is ${n*2}.`,
        svg(`Five stations, clockwise from the top. Links by station number are ${links.map(([a,b])=>(a+1)+' to '+(b+1)).join(', ')}.`,
          drawing+many(5,i=>{const [x,y]=around(i,5);return circle(x,y,11,mint,ink)+text(x,y+5,i+1)})));
    }),
    draw(int) {
      const n=int(5,19), d=int(1,n-1), sum=n*d, odd=sum%2;
      return task(`A report claims ${n} stations have ${d} links each in an undirected network. Test the report by parity.`,
        [['Total link ends',sum],choose('Does parity rule it out?',odd?0:1,yes)],
        `${n} × ${d} = ${sum} ends. ${odd?'One end is left without a partner.':`That pairs into ${sum/2} links.`}`,odd?0:1,
        odd?'Two odd factors give an odd sum of degrees.':'Pairing ends gives a whole number of links.');
    }
  }];

  const abstract = [{
    id:'A02',lesson:'q05',title:'Undo on the same side',
    hook:'Why can a group table never repeat an answer in one row?',
    why:'If a ∗ x = b, apply the inverse of a on the left. That leaves x = a⁻¹ ∗ b, the only solution. On an addition clock, the inverse undoes a turn.',
    trap:'In a general group, a ∗ x = y ∗ a does not imply x = y. The matching factors sit on different sides.',
    example:'On a clock numbered 0 through 6, start at 5 and add 4. You land on 2. Adding 3 takes you back to 5.',
    choices:routes('Undo on the left','Undo on the right'),
    explore:dial('Turn on a seven-step clock',0,6,3,n => {
      const result=(7-n)%7;
      return predict(n,`The row adds ${n} modulo 7. Which column returns zero?`,
        result,(result+1)%7,(result+6)%7,`${n} + ${result} = ${n+result}, which leaves zero modulo 7. Every row contains zero once.`,
        svg(`Columns zero through six, all shifted forward by ${n}.`,text(140,23,'Column before the turn')+
          many(7,i=>text(32+i*36,52,i)+rect(16+i*36,68,31,31,'#215269')+text(32+i*36,89,(i+n)%7,mint))));
    }),
    draw(int) {
      const n=int(5,15), a=int(1,n-1), b=int(0,n-1), side=int(0,1), x=(b+n-a)%n;
      return task(`Solve ${side?'x + '+a:a+' + x'} ≡ ${b} modulo ${n}. Use representatives from 0 to ${n-1}.`,
        [['Additive inverse of '+a,n-a],['Value of x',x]],
        `Add ${n-a} to undo ${a}. Reducing ${b+n-a} modulo ${n} leaves ${x}.`,side,
        `Undo the displayed term on the ${side?'right':'left'}. Clock addition also commutes, so either side works here.`);
    }
  }];

  const ode = [{
    id:'O03',lesson:'q06',title:'Count equal time steps',
    hook:'Does a larger starting amount change the time needed to double?',
    why:'For y′ = ky with constant k, equal time steps give the same factor. If k is ln 2 divided by T, the amount doubles every T time units.',
    trap:'A constant amount added per hour gives a different law. Check that the rate is proportional to the current amount.',
    example:'Starting at 5 with a doubling time of 3 hours, twelve hours gives four doublings and 80.',
    choices:routes('Count doublings','Count halvings'),
    explore:dial('Number of two-hour intervals',1,6,3,n => {
      const f=2**n, unit=78/f;
      return predict(n,`A signal starts at 3 and doubles every two hours. How strong is it at hour ${2*n}?`,
        3*f,3*f/2,3*f*2,`Apply the same factor ${n} times. The signal is 3 × ${f} = ${3*f}.`,
        svg('Each two-hour interval doubles the height of the previous column.',
          many(n+1,i=>rect(140+(i-n/2)*37-12,97-unit*2**i,24,unit*2**i,ice))+segment(12,98,268,98)+text(140,117,'Equal time steps')));
    }),
    draw(int) {
      const period=int(2,10), n=int(2,6), k=int(3,16), half=int(0,1), a=half?k*2**n:k, y=half?k:k*2**n;
      return task(`y′ = ${half?'−':''}(ln 2 / ${period})y, with y(0) = ${a}. Predict y(${period*n}).`,
        [['Number of intervals',n],['Final value',y]],
        `${period*n} ÷ ${period} gives ${n} intervals. ${a} ${half?'÷':'×'} ${2**n} = ${y}.`,half,
        half?'Negative k means the amount halves each interval.':'Positive k means the amount doubles each interval.');
    }
  }];

  const real = [{
    id:'R04',lesson:'q09',title:'Squeeze the oscillation',
    hook:'Can a sequence settle down even if its sign keeps changing?',
    why:'If the distance to a fixed number is bounded by a quantity that shrinks to zero, both sides close on the same limit.',
    trap:'A bounded oscillation need not converge. The values 1 and −1 can alternate forever.',
    example:'Since |sin n| ≤ 1, the distance of 3 + sin(n)/n from 3 is at most 1/n. Its limit is 3.',
    choices:routes('Squeeze the error','Compare even and odd terms'),
    explore:dial('Terms shown',3,16,8,n => {
      const dots=many(n,i=>circle(20+16*i,62-44*Math.sin(i+1)/(i+1),2.6,gold));
      const edge=m=>path('M'+Array.from({length:n},(_,i)=>xy(20+16*i,62+m*44/(i+1))).join('L'),ice);
      return predict(n,`For sin(n)/n at term ${n}, which bound follows directly from |sin n| ≤ 1?`,
        `1/${n}`,`1/${n*n}`,'Exactly zero',
        `Divide the bound by ${n}. The distance from zero can be at most 1/${n}.`,
        svg(`First ${n} terms of sin(n)/n between the bounds plus and minus 1/n.`,
          segment(13,62,267,62)+edge(1)+edge(-1)+dots));
    }),
    draw(int) {
      const b=int(2,17), a=int(2,9), fixed=int(0,3)===0;
      return task(`Consider ${b} + ${a}(−1)ⁿ${fixed?'':'/n'} for positive n. Where do the even and odd terms tend?`,
        [['Even-term limit',fixed?b+a:b],['Odd-term limit',fixed?b-a:b]],
        fixed?`The terms alternate between ${b+a} and ${fmt(b-a)}. Two different limits rule out convergence.`:
          `Every term is within ${a}/n of ${b}. Both subsequences tend to ${b}.`,
        fixed?1:0,fixed?'The oscillation stays the same size.':'The shrinking envelope controls the oscillation.');
    }
  }];

  const complex = [{
    id:'CX03',lesson:'q05',title:'Land on an axis',
    hook:'Where will repeated multiplication send a point in the complex plane?',
    why:'Each multiplication adds the angle and multiplies the length. A power landing on an axis can save a long expansion.',
    trap:'Angles repeat every full turn, but the radius still changes if the starting length differs from one.',
    example:'(1 + i)² = 2i. Squaring again gives −4, so (1 + i)⁸ = 16.',
    choices:routes('Square a diagonal number','Cycle powers of i'),
    explore:dial('Power of i',1,16,3,n => {
      const cycle=['1','i','−1','−i'], p=around(1-(n-1),4,41);
      return ask(`Start at 1 and multiply by i a total of ${n} times. Where do you land?`,cycle,n%4,
        `Each multiplication turns the arrow 90° counterclockwise. After ${n} turns it points to ${cycle[n%4]}.`,
        svg(`One step remains. The point before the last quarter-turn is ${cycle[(n-1)%4]}.`,
          segment(77,62,203,62)+segment(140,11,140,113)+circle(140,62,41,line,'none')+arrow(140,62,...p,ice)+
          text(218,66,'1')+text(63,66,'−1')+text(155,17,'i')+text(158,117,'−i')));
    }),
    draw(int) {
      const diag=int(0,1), a=int(1,3), k=int(1,5), sign=pick(int,[1,-1]), z=diag?`(${a} ${sign===1?'+':'−'} ${a}i)`:`(${sign===1?'':'−'}${a}i)`;
      const phase=((diag?k:2*k)*sign%4+4)%4, radius=(diag?2*a*a:a*a)**k;
      const re=[radius,0,-radius,0][phase], im=[0,radius,0,-radius][phase];
      return task(`Find ${z}${pow(2*k)} in Cartesian form.`,
        [['Real part',re],['Imaginary coefficient',im]],
        `Squaring first gives ${diag?fmt(sign*2*a*a)+'i':fmt(-a*a)}. Raise that to power ${k} to get ${re?fmt(re):fmt(im)+'i'}.`,diag?0:1,
        diag?'Equal coordinate sizes put the square on the imaginary axis.':'Every second power of i contributes a factor of −1.');
    }
  }];

  const topo = [{
    id:'T05',lesson:'q14',title:'Compare the cuts',
    hook:'Can a wire bent into an arc become a closed loop without joining its ends?',
    why:'A homeomorphism preserves how many connected pieces remain after removing corresponding points. Compare the largest possible count for each shape.',
    trap:'Different counts prove that two spaces differ. Equal counts alone do not prove equivalence.',
    example:'Removing an interior point of a line segment leaves two pieces. Removing any point from a circle leaves one arc.',
    choices:routes('Cut the shared center','Cut the loop'),
    explore:dial('Arms at the junction',2,7,3,n => {
      const picture=many(n,i=>segment(140,62,...around(i,n,51),i%2?gold:ice,4));
      return predict(n,`If the central point disappears, how many connected pieces remain?`,n,n+1,n-1,
        `Each arm was joined only at the center. Removing it leaves ${n} separate pieces.`,
        svg(`A wire junction with ${n} arms and a marked center.`,picture+circle(140,62,5,white,ink)));
    }),
    draw(int) {
      const n=int(3,11), ring=int(0,1), m=int(3,10);
      return task(`Wire A has ${n} arms meeting only at one center. Wire B is ${ring?'a closed loop':`a junction of ${m} arms`}. For each, remove one point to maximize the piece count.`,
        [['Maximum for A',n],['Maximum for B',ring?1:m]],
        `Cut A at the junction for ${n} pieces. ${ring?'B stays connected after every single cut.':`Cut B at its center for ${m} pieces.`}`,
        ring,ring?'A point removed from a loop leaves one connected arc.':'The center is the only shared point of all arms.');
    }
  }];

  const mech = [{
    id:'M11',lesson:'q31',title:'Trade height for speed',
    hook:'Does a short steep slide give a greater final speed than a long curved slide?',
    why:'For frictionless sliding from rest without rotation, mgh = mv²/2. The mass cancels, so only the vertical drop matters.',
    trap:'Travel times may differ. If friction removes energy, subtract the loss before finding the speed.',
    example:'A 2.5 m drop at g = 9.8 m/s² gives v² = 49 m²/s² and v = 7 m/s.',
    choices:routes('Use the drop alone','Subtract lost energy'),
    explore:dial('Drop in meters',1,9,6,h => {
      const top=99-8*h;
      return predict(h,`Two sliders start from rest and descend ${h} m without friction or rolling. Which has greater final speed?`,
        'They tie','Straight track','Curved track',`Both lose the same height, so both gain the same speed. Extra distance can affect the time.`,
        svg('Two different tracks with a common start and finish.',
          segment(23,top,253,99,ice,3)+path(`M23,${top} Q45,99 253,99`,gold,3)+circle(23,top,5,mint)+circle(253,99,4,white)));
    }),
    draw(int) {
      const v=2*int(2,12), mass=int(1,7), lost=pick(int,[0,0,1,2,3]), h=v*v/20+lost;
      return task(`A ${mass} kg sled slides from rest down ${fmt(h)} m vertically. Use g = 10 m/s². ${lost?`Friction removes ${10*mass*lost} J.`:'No losses.'}`,
        [['Final kinetic energy (J)',mass*v*v/2],['Final speed (m/s)',v]],
        `Gravity releases ${Math.round(mass*10*h)} J. After losses, kinetic energy is ${mass*v*v/2} J. Twice that divided by ${mass} gives speed squared ${v*v}. Speed is ${v} m/s.`,
        lost?1:0,lost?'Account for friction before converting energy to speed.':'The entire change in potential energy becomes kinetic energy.');
    }
  }];

  const em = [
    {
      id:'EM11',lesson:'q26',title:'Combine two parallel branches',
      hook:'Can adding a second path raise the resistance?',
      why:'Parallel paths share voltage and add currents. Their conductances add, so for two positive resistances divide the product by the sum.',
      trap:'Three resistors need a sum of three reciprocals, or combine two at a time. Check for a result below the smallest resistance.',
      example:'Parallel branches of 12 Ω and 4 Ω give 48/16 = 3 Ω. Equal 12 Ω branches give 6 Ω.',
      choices:routes('Product over sum','Halve equal branches'),
      explore:dial('Second branch in ohms',2,12,8,n => ask(
        `One branch is 6 Ω, the other ${n} Ω. Compare their parallel resistance with 3 Ω.`,
        ['Lower','Equal','Higher'],1+Math.sign(n-6),
        `The combination is ${6*n}/${6+n} Ω. Two 6 Ω branches give 3 Ω. Raising one branch raises the combined resistance.`,
        svg('Two resistor branches connected across the same pair of terminals.',
          path('M15,62 H51 V28 H229 V96 H51 V62 M229,62 H265',ice)+rect(94,13,92,30,ink,mint)+text(140,33,'6 Ω')+
          rect(94,81,92,30,ink,gold)+text(140,101,n+' Ω')+circle(51,62,4,white)+circle(229,62,4,white)))),
      draw(int) {
        const a=int(2,14), k=int(1,5), x=(k+1)*a, y=k*x;
        return task(`Connect ${x} Ω and ${y} Ω in parallel. Use product over sum.`,
          [['Denominator (Ω)',x+y],['Equivalent resistance (Ω)',k*a]],
          `Divide ${x*y} by ${x+y} to get ${k*a} Ω. It is below both branch values.`,k===1?1:0,
          k===1?'The branches match, so half of one value gives a quick check.':'For this unequal pair, add the branch values for the denominator.');
      }
    },
    {
      id:'EM02',lesson:'q04',title:'Cancel the field arrows',
      hook:'When do two equal electric fields reinforce one another?',
      why:'At the midpoint, the field from a positive charge points away from it. A negative charge pulls the field arrow toward it. Add the signed components.',
      trap:'Equal distances alone are insufficient. Equal field magnitudes cancel only when the arrows point in opposite directions.',
      example:'At the midpoint, two equal positive charges each supplying 12 N/C cancel. Flip the sign on the right and both arrows point right for 24 N/C.',
      choices:routes('Subtract opposed arrows','Add aligned arrows'),
      explore:dial('Signed right charge in units',-4,4,-2,n => ask(
        `A left charge of +2 faces a right charge of ${fmt(n)}. Which way does the field point at the midpoint?`,
        ['Left','Zero','Right'],1+Math.sign(2-n),`The midpoint is equally distant. The signed strength is proportional to 2 − (${fmt(n)}) = ${fmt(2-n)}.`,
        svg('Charges at opposite ends of a line with the midpoint marked.',
          segment(40,60,240,60)+circle(40,60,18,gold,ink)+circle(240,60,18,ice,ink)+text(40,65,'+2')+text(240,65,fmt(n))+
          circle(140,60,4,mint)+text(140,94,'Midpoint')))),
      draw(int) {
        const a=int(3,22), b=pick(int,[1,-1])*int(3,22), net=a-b;
        return task(`At the midpoint, a positive charge on the left gives ${a} N/C. A ${b>0?'positive':'negative'} charge on the right gives magnitude ${Math.abs(b)} N/C. Take right as positive.`,
          [['Signed field from right (N/C)',-b],['Net field (N/C)',net]],
          `The right source points ${b>0?'left':'right'}. Add signed fields, ${a} ${add(-b)} = ${fmt(net)} N/C.`,
          b<0?1:0,b<0?'Both contributions point to the right.':'The two fields point in opposite directions.');
      }
    }
  ];

  function trace(y,cycles,amplitude,offset,color) {
    return path('M'+Array.from({length:161},(_,i)=>xy(16+i*1.55,y-amplitude*Math.sin(2*Math.PI*cycles*i/160+offset))).join('L'),color,2);
  }
  const waves = [
    {
      id:'W05',lesson:'q07',title:'Fit waves into one second',
      hook:'A string carries waves at fixed speed. Where do extra crests fit?',
      why:'Frequency counts cycles each second. A cycle spans one wavelength, so wave speed equals frequency times wavelength.',
      trap:'The inverse relationship requires fixed wave speed. In a different medium, use its speed.',
      example:'At 24 m/s, 6 Hz gives a wavelength of 4 m. At the same speed, 12 Hz gives 2 m.',
      choices:routes('Keep speed fixed','Use the new speed'),
      explore:dial('Frequency in hertz',1,8,3,n => ask(`The string carries waves at 24 m/s. At ${n} Hz, compare one wavelength with 6 m.`,
        ['Shorter','Equal','Longer'],1+Math.sign(4-n),`One second contains ${n} cycles, so divide 24 m by ${n}. Four cycles give 6 m each.`,
        svg(`A 24 meter strip containing ${n} full cycles.`,segment(16,53,264,53)+trace(53,n,30,0,ice)+text(140,109,'24 m in one second')))),
      draw(int) {
        const f=int(2,15), a=int(2,9), factor=int(0,1)?2:1, v=f*a;
        return task(`A ${f} Hz source sends waves at ${v} m/s. Then ${factor===1?'frequency doubles at fixed speed':'the medium changes and speed doubles at fixed frequency'}.`,
          [['First wavelength (m)',a],['New wavelength (m)',factor===1?a/2:2*a]],
          `${v} ÷ ${f} gives ${a} m. Now ${v*factor} ÷ ${2*f/factor} gives ${factor===1?a/2:2*a} m.`,factor-1,
          factor===1?'More cycles share the same distance.':'The frequency stays fixed while the distance traveled per second grows.');
      }
    },
    {
      id:'W11',lesson:'q18',title:'Hear a lap in phase',
      hook:'Why do two steady tones make a pulsing sound?',
      why:'Two nearby tones drift in and out of phase. Each full turn of relative phase creates one beat. The beat frequency is the absolute frequency difference.',
      trap:'A beat alone leaves two candidates for the unknown tone. Use a second clue to tell which tone is higher.',
      example:'Two pure tones at 880 Hz and 881 Hz produce one beat per second. The faster tone gains one cycle each second.',
      choices:routes('Add the beat rate','Subtract the beat rate'),
      explore:dial('Relative phase in quarter turns',0,8,2,n => ask(
        `Two equal waves differ in phase by ${n} quarter turns. What happens to their combined amplitude?`,
        ['Largest','Intermediate','Zero'],[0,1,2,1][n%4],
        n%4===0?'Whole turns align the crests, doubling the amplitude.':n%4===2?'Opposite waves of equal amplitude cancel.':'A quarter turn leaves partial reinforcement.',
        svg('Two wave traces on separate axes at the selected phase offset.',segment(16,31,264,31)+segment(16,93,264,93)+trace(31,3,19,0,ice)+trace(93,3,19,n*Math.PI/2,gold)))),
      draw(int) {
        const f=int(200,840), beats=int(1,8), higher=int(0,1), seconds=int(2,9), other=higher?f+beats:f-beats;
        return task(`A ${f} Hz tone and a ${higher?'higher':'lower'} tone make ${beats*seconds} beats in ${seconds} seconds.`,
          [['Beat rate (Hz)',beats],['Other tone (Hz)',other]],
          `${beats*seconds} ÷ ${seconds} = ${beats} beats per second. ${f} ${add(other-f)} = ${other} Hz.`,higher?0:1,
          `The second tone is ${higher?'higher, so add':'lower, so subtract'} the frequency difference.`);
      }
    }
  ];

  root.VGAdvanced = {la,calc1,calc2,calc3,prob,stats,logic,disc,number,graph,abstract,ode,real,complex,topo,mech,em,waves};
})(window);
