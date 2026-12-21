/* Standalone subject labs. Their progress is independent of campaign lessons. */
(function(root) {
  'use strict';
  const ice='#6addeb', gold='#ffce7e', leaf='#b8ef8b', white='#eff8ff', line='#708ca5';
  const fmt=n=>String(+n.toFixed(6)).replace('-','−');
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="3"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const caption=(x,y,t,c=white)=>`<text x="${x}" y="${y}" fill="${c}" font-family="sans-serif" font-size="14" font-weight="600" text-anchor="middle">${t}</text>`;
  const diagram=(label,markup)=>`<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 280 124" role="img" aria-label="${label}"><rect width="280" height="124" rx="12" fill="#102238"/>${markup}</svg>`;
  const dial=(label,min,max,start,read)=>({label,min,max,start,read});
  const ways=(first,second)=>[first,second,'Just compute'];
  const problem=(prompt,fields,solution,choice,reason)=>({prompt,fields,solution,choice,reason});
  function predict(step,question,answer,other,last,explain,visual) {
    const correct=Math.abs(step)%3, values=[answer,other,last];
    return {question,options:values.map((_,i)=>String(values[(i+3-correct)%3])),correct,explain,visual};
  }

  const chem=[
    {
      id:'CH01',lesson:'free',title:'Read a molecule like a map',
      hook:'What does the little 2 in H₂O count, and what does a big 3 in front count?',
      why:'A subscript counts atoms of the preceding element in one molecule. No subscript means one. A coefficient multiplies the entire molecule.',
      example:'In 3 H₂O, each of three water molecules has two hydrogen atoms and one oxygen atom. That gives six H and three O.',
      trap:'In CO₂ the 2 applies to oxygen only. The single carbon atom still counts.',
      choices:ways('Scale a water molecule','Scale a carbon dioxide molecule'),
      explore:dial('Water molecules',1,8,3,n=>predict(n,`How many hydrogen atoms are in ${n} water molecules?`,
        2*n,n,3*n,`Each H₂O contributes two hydrogen atoms. ${n} × 2 = ${2*n}.`,
        diagram(`${n} groups each show one central oxygen and two smaller hydrogen atoms.`,
          many(n,i=>{
            const x=42+(i%4)*65, y=20+Math.floor(i/4)*43;
            return dot(x,y,10,ice)+dot(x-14,y+11,6,gold)+dot(x+14,y+11,6,gold);
          })+caption(92,110,'Small H',gold)+caption(185,110,'Large O',ice)))),
      draw(int) {
        const n=int(4,26), co=int(0,1), o=co?2:1;
        return problem(`Read ${n} ${co?'CO₂':'H₂O'}. Count the atoms in all ${n} molecules.`,
          [['Oxygen atoms',o*n],['Total atoms',3*n]],
          `Each molecule has ${o} oxygen ${co?'atoms':'atom'} and three atoms altogether. That gives ${o*n} oxygen atoms out of ${3*n}.`,co,
          co?'Each carbon dioxide molecule has two O atoms for every C.':'Each water molecule has one O atom for its two H atoms.');
      }
    },
    {
      id:'CH02',lesson:'free',title:'Balance the atom ledger',
      hook:'How many pairs of oxygen atoms leave a plant for every glucose molecule in the simplified photosynthesis equation?',
      why:'The same atoms appear on both sides of a balanced equation. Set the amounts of CO₂ and H₂O to supply carbon and hydrogen for glucose, then pair up the remaining oxygen.',
      example:'6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂. Both sides contain 6 C, 12 H and 18 O atoms.',
      trap:'Only the coefficients in front of molecules may change. Editing a subscript changes the substance.',
      choices:ways('Start with carbon','Start with hydrogen'),
      explore:dial('Glucose molecules',1,6,2,n=>predict(n,`For ${n} glucose molecules, how many CO₂ molecules supply all the carbon?`,
        n*6,n*12,n*3,`Each C₆H₁₂O₆ needs six C atoms. Each CO₂ supplies one. That takes ${n*6} CO₂ molecules.`,
        diagram(`${n} rows, each with six carbon atoms in glucose.`,
          many(n,j=>many(6,i=>dot(28+19*i,15+19*j,6,leaf)))+caption(206,53,'Carbon in')+caption(206,77,'C₆H₁₂O₆')))),
      draw(int) {
        const n=int(2,23), fromWater=int(0,1), count=6*n;
        return problem(`Balance CO₂ + H₂O → C₆H₁₂O₆ + O₂ for ${count} molecules of ${fromWater?'H₂O':'CO₂'}.`,
          [['Glucose molecules',n],['O₂ molecules',count]],
          `${count} CO₂ and ${count} H₂O supply ${count*3} oxygen atoms. ${n} glucose molecules use ${count} of them. The remaining ${2*count} form ${count} O₂ molecules.`,
          fromWater,fromWater?'Water supplies two H atoms and glucose needs twelve. Divide the water count by six.':'One carbon in CO₂ against six in glucose gives the scale.');
      }
    },
    {
      id:'CH03',lesson:'free',title:'Let grams cancel',
      hook:'How does a mass measured in grams tell you how many moles you have?',
      why:'A mole counts a fixed number of particles. Molar mass tells you how many grams one mole weighs. Divide grams by grams per mole to get moles.',
      example:'Using 18 g/mol for water, 45 g corresponds to 45 ÷ 18 = 2.5 mol. Each mole of H₂O contains 2 mol of hydrogen atoms.',
      trap:'Use the molar mass of the whole formula. The rounded values in this model are for practice.',
      choices:ways('Divide mass by molar mass','Multiply moles by molar mass'),
      explore:dial('Half-mole portions',1,10,3,n=>predict(n,`At 18 g/mol, what mass in grams is ${n/2} mol of water?`,
        9*n,18*n,4.5*n,`Each half mole contributes 9 g, so ${n} portions weigh ${9*n} g.`,
        diagram(`${n} marked half-mole portions of water.`,caption(140,30,'Each tile holds half a mole')+
          many(10,i=>box(21+i*24,45,20,34,i<n?ice:line))+caption(140,105,'18 g per mole')))),
      draw(int) {
        const n=int(1,30)/2, water=int(0,1), direct=int(0,1), mass=water?18:44, g=mass*n, o=water?1:2;
        return problem(`Use ${mass} g/mol for ${water?'H₂O':'CO₂'}. A sample contains ${direct?n+' mol':g+' g'} of molecules.`,
          [[direct?'Mass (g)':'Molecules (mol)',direct?g:n],['Oxygen atoms (mol)',o*n]],
          `${g} g ÷ ${mass} g/mol = ${n} mol of molecules. Each has ${o} O, giving ${n*o} mol of oxygen atoms.`,
          direct,direct?'Multiply the amount in moles by grams per mole.':'Divide by the mass of one mole.');
      }
    }
  ];

  // A phase arrow on the unit circle. The two-path example represents
  // amplitudes at one detector, not a complete list of final states.
  function compass(angle,label) {
    const a=angle*Math.PI/180;
    const x=65+43*Math.sin(a), y=62-43*Math.cos(a);
    return diagram(`${label}, ${angle} degrees clockwise from up.`,
      `<circle cx="65" cy="62" r="45" fill="none" stroke="${line}" stroke-width="2"/>`+
      box(64,16,2,92,line)+box(19,61,92,2,line)+
      `<path d="M65 62 L65 19" stroke="${gold}" stroke-width="3" transform="rotate(${angle} 65 62)"/>`+
      dot(x,y,5,ice)+dot(65,62,3,white)+caption(193,50,label)+caption(193,77,angle+'°',gold));
  }
  const quantum=[
    {
      id:'QM01',lesson:'free',title:'Square the amplitudes',
      hook:'Can a negative amplitude give a negative probability?',
      why:'The Born rule uses squared magnitudes. For two outcomes with real relative amplitudes a and b, divide a² and b² by their sum to get probabilities.',
      example:'Relative amplitudes 3 and −4 give weights 9 and 16. The first outcome has probability 9/25, or 36%.',
      trap:'The two amplitudes cannot both be zero. Signs can matter when paths interfere, even when these separate outcome probabilities agree.',
      choices:ways('Square the first amplitude','Square the second amplitude'),
      explore:dial('Amplitude for A',-5,5,-3,n=>predict(n,`Relative amplitudes are ${fmt(n)} for A and 4 for B. Which outcome is more likely?`,
        Math.abs(n)===4?'Equal':Math.abs(n)>4?'A':'B',Math.abs(n)===4?'A':'Equal',Math.abs(n)>4?'B':Math.abs(n)===4?'B':'A',
        `Squaring gives weights ${n*n} and 16. The probability for A is ${n*n}/${n*n+16}.`,
        diagram(`Signed amplitude bars for A at ${fmt(n)} and B at 4. The center line is zero.`,
          box(139,10,2,95,line)+box(Math.min(140,140+n*19),22,Math.abs(n)*19,22,ice)+box(140,67,76,22,gold)+
          caption(23,39,'A')+caption(23,84,'B')+caption(140,119,'0')))),
      draw(int) {
        const a=int(1,9)*(int(0,1)?-1:1), b=int(1,9)*(int(0,1)?-1:1), which=int(0,1), w=which?b*b:a*a, total=a*a+b*b;
        return problem(`Relative amplitudes for distinct outcomes are A = ${fmt(a)} and B = ${fmt(b)}. Find the probability of ${which?'B':'A'} as an unreduced weight ratio.`,
          [['Chosen squared weight',w],['Sum of both weights',total]],
          `The weights are ${a*a} and ${b*b}. Divide the chosen weight by their sum to get ${w}/${total}.`,which,
          'Square each amplitude before adding the weights of distinct outcomes.');
      }
    },
    {
      id:'QM02',lesson:'free',title:'Add paths before squaring',
      hook:'Can a second path make a detector less likely to click?',
      why:'When two coherent paths reach the same outcome with no record of which path was taken, add their amplitudes. Then square the magnitude of the sum.',
      example:'Detector amplitudes 0.3 and −0.2 leave 0.1. Its square is 0.01, a 1% chance of a click.',
      trap:'Distinguishable paths follow a different rule. You cannot infer interference from separate probabilities alone.',
      choices:ways('Reinforce the amplitudes','Cancel opposite signs'),
      explore:dial('Phase in quarter turns',0,4,2,n=>predict(n,`Two paths each have magnitude 1/2. The second turns ${n} quarter turns relative to the first. What is the click probability?`,
        ['100%','50%','0%','50%','100%'][n],n%2?'0%':'50%',n===2||n%2?'100%':'0%',
        n===2?'Opposite arrows add to zero.':n%2?'Perpendicular arrows give a squared length of 1/4 + 1/4 = 1/2.':'Aligned halves add to 1. Squaring gives certainty.',
        compass(n*90,'Relative phase'))),
      draw(int) {
        const a=int(1,5), b=int(1,5)*(int(0,1)?1:-1), s=a+b;
        return problem(`Two indistinguishable coherent paths contribute real amplitudes ${a}/10 and ${fmt(b)}/10 at a detector.`,
          [['Combined amplitude in tenths',s],['Click probability (%)',s*s]],
          `The sum is ${fmt(s)}/10. Squaring gives ${s*s}/100, so the click probability is ${s*s}%.`,
          b<0?1:0,b<0?'The minus sign reduces the total amplitude before squaring.':'Aligned contributions add before the probability is calculated.');
      }
    },
    {
      id:'QM03',lesson:'free',title:'Turn the spin analyzer',
      hook:'If a spin is prepared up, will another measurement always say up?',
      why:'For a spin-½ particle prepared up, an analyzer turned by θ gives up with probability cos²(θ/2). At 0°, 60°, 90°, 120° and 180° the chances are 100%, 75%, 50%, 25% and 0%.',
      example:'At 90° the half-angle is 45°. Its squared cosine is 1/2. In 80 fresh measurements expect 40 up results on average.',
      trap:'Use a freshly prepared particle each time. An expected count is an average, not a promise about a single run.',
      choices:ways('Use the half-angle','Take the complementary chance'),
      explore:dial('Angle in 30° steps',0,6,3,n=>predict(n,`The analyzer turns ${30*n}° from the preparation axis. Compare the chance of up with one half.`,
        n===3?'Equal':n<3?'Greater':'Less',n===3?'Greater':'Equal',n<3?'Less':n===3?'Less':'Greater',
        `The half-angle is ${15*n}°. The chance of up is approximately ${Math.round(100*Math.cos(n*Math.PI/12)**2)}%.`,compass(30*n,'Analyzer angle'))),
      draw(int) {
        const i=int(0,4), angle=[0,60,90,120,180][i], n=int(3,50)*4, down=int(0,1), chance=25*(down?i:4-i);
        return problem(`Prepare ${n} particles separately, each spin up. Measure at ${angle}°. Predict the ${down?'down':'up'} results.`,
          [['Probability (%)',chance],['Expected count',n*chance/100]],
          `At ${angle}° the up probability is ${100-i*25}%. The ${down?'down':'up'} chance is ${chance}%. Multiply by ${n} to expect ${n*chance/100}.`,
          down,down?'Find up first and subtract its probability from one.':'Square the cosine of half the analyzer angle.');
      }
    }
  ];
  root.VGFrontiers={chem,quantum};
})(window);
