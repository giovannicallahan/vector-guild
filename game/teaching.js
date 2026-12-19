/* Mission-specific teaching helpers. No scoring, saves, or new generators.
   Work with the actual generator's parameters, not numbers parsed from the
   prompt. In particular some parameters are hidden unknowns, so reconstruct
   the givens first. Practice generators can ask a completely different task. */
(function (root) {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
  const num = x => String(x).replace('-', '−');
  const term = x => x < 0 ? `(${num(x)})` : num(x);
  const gcd = (a,b) => b ? gcd(b,a%b) : Math.abs(a);
  const integers = (...xs) => xs.every(Number.isSafeInteger);
  const positive = (...xs) => integers(...xs) && xs.every(x=>x>0);

  // Leave the actual product for the learner, including the intermediate
  // product if the mission also checks it.
  function product(m,k,r) {
    if (!positive(m,k,r) || Math.min(m,k,r)<2) return [];
    const split = Math.round(m/10)*10 || 10;
    const extra = m - split;
    const group = extra ? `${split} × ${k} ${extra<0?'−':'+'} ${Math.abs(extra)} × ${k}` : `${m/10} × ${k}, then multiply by 10`;
    const first = k===9 ? `For ${m} × 9, take ten groups and remove one. Work out ${m} × 10 − ${m}.`
      : k===5 ? `For ${m} × 5, multiply ${m} by 10 and halve it.`
      : k===4 || k===8 ? `For ${m} × ${k}, double ${m} ${k===4?'twice':'three times'}.`
      : `For ${m} × ${k}, use ${group}.`;
    const next = r===5 ? 'To multiply your first result by 5, multiply by 10 and halve it.'
      : r===4 ? 'For the second box, double your first result twice.'
      : r===2 ? 'Double that first result for the second box.'
      : r===3 ? 'Double that first result, then add one more copy of it.'
      : `For the second box multiply that by ${r}.`;
    const check = `For the total, group ${m} × ${k} × ${r} as ${m} × (${k} × ${r}). `
      + (extra ? `Multiply the pair in brackets by ${split}, then ${extra<0?'subtract':'add'} ${Math.abs(extra)} ${Math.abs(extra)===1?'copy':'copies'} of the pair.` : `Multiply the pair in brackets by ${m/10}, then by 10.`);
    return [[k===9?'Make ten groups, remove one':`Make ${m} × ${k} easier`, first+' '+next],['Regroup to check the total',check]];
  }

  function percent(C,p) {
    if (!positive(C,p) || p>=100 || C%100) return [];
    const start = p===50 ? `Halve ${C}.`
      : p===25 || p===75 ? `Halve ${C} twice to get a quarter.${p===75?' Subtract that quarter from the whole for 75%.':''}`
      : p===5 ? `Find 10% of ${C} by dividing by ten, then halve that amount.`
      : p===10 ? `Divide ${C} by ten for 10%.`
      : p===20 ? `Double one tenth of ${C}.`
      : p%5===0 ? `Find ${Math.floor(p/10)} lots of 10% of ${C}.${p%10?' Add half of one more tenth for the last 5%.':''}`
      : `Divide ${C} by 100 first, then multiply by ${p}.`;
    const small = p>50 ? 100-p : p;
    return [[`Build ${p}% in parts`,start+' Subtract the part from the whole to get the rest.'],
      ['Check with the smaller share',`${small}% of ${C} is ${small} × (${C} ÷ 100). ${p>50?'This is the amount left over. ':''}The two shares must add to ${C}.`]];
  }

  // Each entry returns [short heading, next action], optionally followed
  // by a genuinely different route. Only enable a route for known inputs.
  function shortcuts(realm,q) {
    const p = q?.params;
    if (!p || typeof p!=='object') return [];
    const has = keys => integers(...keys.split(' ').map(k=>p[k]));
    const one = (title,body) => [[title,body]];
    if (realm==='la') {
      const v = a => Array.isArray(a) && a.length===3 && integers(...a);
      if (q.id==='q01' && v(p.a) && v(p.b)) {
        const i = p.a.findIndex((x,i)=>x*p.b[i]<0);
        if (i>=0) return one('Pair the opposite signs',`On the ${'xyz'[i]} axis, ${num(p.a[i])} and ${num(p.b[i])} point in opposite directions. Subtract their sizes and keep the sign of the longer one. Equal sizes cancel.`);
      }
      if (q.id==='q03' && v(p.F) && v(p.d)) {
        return one('Build just the matching products',p.F.map((f,i)=>term(f)+' × '+term(p.d[i])).join(' + ')+'. Work out negative products first, then offset them against the positive ones.');
      }
      if (q.id==='q09' && Array.isArray(p.A) && p.A.length===2 && p.A.every(r=>Array.isArray(r)&&r.length===2&&integers(...r))) {
        const [[a,b],[c,d]]=p.A;
        return one('Use the signed area first',`Work out ${term(a)} × ${term(d)} − ${term(b)} × ${term(c)}. Keep the sign for the determinant. Only the area scale uses the absolute value.`);
      }
      return [];
    }
    if (realm!=='found') return [];
    switch(q.id) {
      case 'q01': case 'q01b': {
        if (!has('a b c d')) break;
        const row=[p.a,p.b,p.c,p.d], place=['thousands','hundreds','tens','ones'];
        if (!row.every(x=>x>=0&&x<10)) break;
        const zeros=place.filter((_,i)=>!row[i]);
        const item=q.id==='q01'?'box holds 100 rivets':'packet holds 10 seeds';
        return [[zeros.length?'Save the empty places':'Build the total in two pairs',
          (zeros.length?`Put a zero in the ${zeros.join(' and ')} place${zeros.length>1?'s':''}. `:'')+
          `Read ${p.a} thousands and ${p.b} hundreds first, then the tens and ones. Each ${item}.`],
          ['Work from the right','Start at the last digit. Each move left makes a single unit worth ten times as much. Count the moves to the place being asked about.']];
      }
      case 'q01d': if(has('a b') && p.b>=10) return one('Trade before writing digits',`Take ten stacks out of the ${p.b} stacks and add one pallet to the original ${p.a}. Now count the hundreds still loose.`); break;
      case 'q02': case 'q02b': {
        if (!positive(p.a,p.b,p.c)) break;
        const pay=q.id==='q02b', base=Math.round(p.b/100)*100, diff=(p.b-base)*(pay?-1:1);
        const correction=diff?` Then ${diff>0?'add':'subtract'} ${Math.abs(diff)} to correct the rounding.`:'';
        return [['Round to a hundred',`Start with ${p.a} ${pay?'−':'+'} ${base}.${correction} For the final balance, ${pay?'add':'subtract'} ${p.c}.`],
          ['Compare what came in and went out',`For the last box, compare ${pay?p.c:p.b} in with ${pay?p.b:p.c} out. Apply just the difference to ${p.a}, keeping the direction of the change.`]];
      }
      case 'q03': case 'q03b': return product(p.m,p.k,p.r);
      case 'q03c': if(has('t p b q')) return one('Price each group separately',`Split ${p.p} into tens and ones before multiplying by ${p.t}. Do the same for ${p.q} × ${p.b}. Only add the costs once both are ready.`); break;
      case 'q03d': if(has('m w') && p.w>10) return one('Reuse the first ten weeks',`For week ${p.w}, keep the ten-week amount and add ${p.w-10} more deposits of ${p.m}.`); break;
      case 'q04': case 'q04b': case 'q04c': {
        if (!positive(p.d,p.q) || !integers(p.r)) break;
        const total=p.d*p.q+p.r;
        return [['Take ten groups at a time',`From ${total}, set aside ${p.d*10} for every ten groups you can fill. Then use single groups of ${p.d}.`],
          ['Rebuild the original amount',`Multiply the number of full groups by ${p.d}, then add the leftover. Check that you recover ${total} and that the leftover is smaller than ${p.d}.`]];
      }
      case 'q05': if(has('a b c d e f g h')) return one('Save the final operation',`Leave ${p.a} alone while you work out ${p.b} × (${p.c} − ${p.d}). On the other line, keep ${p.e*p.f} ÷ ${p.f} and ${p.g} × ${p.h} separate until you subtract.`); break;
      case 'q06': if(has('s u w') && p.s<0) return one('Stop at zero',`Spend ${-p.s} of the ${p.u} warming steps getting to zero. The unused steps take you above zero. For night, walk back ${p.w} steps from noon.`); break;
      case 'q07': if(positive(p.d,p.k,p.w)) return one('Find one portion first',`For the weight, break ${p.d*p.w} grams into ${p.d} equal portions before multiplying. Keep grams separate from the fraction of pieces eaten.`); break;
      case 'q08': if(positive(p.p,p.q,p.m)) return one('Shrink both counts together',`Look for a common factor of ${p.p*p.m} and ${p.q*p.m}. Try ${p.m} as a group size. Divide both counts by it, then check that no shared factor remains.`); break;
      case 'q09': if(positive(p.b,p.d,p.e,p.f,p.g,p.h)) {
        const cross=gcd(p.e,p.h)>1 ? [p.e,p.h] : gcd(p.f,p.g)>1 ? [p.g,p.f] : null;
        return one('Choose a different tool for each operation',`For addition, count multiples of ${Math.max(p.b,p.d)} until one divides evenly by ${Math.min(p.b,p.d)}. For multiplication, ${cross?`cancel a common factor of ${cross[0]} and ${cross[1]} across the fractions first.`:'multiply straight across and reduce at the end.'}`);
      } break;
      case 'q10': if (has('x y z C')) return one('Count hundredths',`Add ${p.x} + ${p.y} + ${p.z} in hundredths of a litre. Compare with ${100*p.C} hundredths for the spare space. Divide both results by 100 to return to litres.`); break;
      case 'q10b': if (has('A B')) return one('Time in hundredths',`Find the gap between ${p.A} and ${p.B}, then add those same two numbers for the total. Divide each result by 100 to get seconds.`); break;
      case 'q11': case 'q11b': return percent(p.C,p.p);
      case 'q11c': if(positive(p.P,p.s,p.t)) return one('Use the same base twice',`Find 1% of ${p.P} just once. Multiply that by ${p.t} for tax and separately by ${p.s} for the pension. Both use the original pay.`); break;
      case 'q11d': if(positive(p.W,p.p)) return one('Scale from one percent',`For the fraction, reduce ${p.p}/100. For the weight, divide ${p.W} by 100 before multiplying by ${p.p}.`); break;
      case 'q12': case 'q12b': if(positive(p.r,p.m,p.T)) return one('Keep a one-minute rate',`Divide ${p.r*p.m} by ${p.m} only once. Use that one-minute value for the first box and multiply it by ${p.T} for the second.`); break;
      case 'q13': if (has('a b')) return one('Sort cans from litres',`Combine the ${p.a} original cans with the ${p.b} new ones for the coefficient of c. The drum contributes a separate fixed amount.`); break;
      case 'q14': if (has('h1 h2 r')) return one('Reuse your first reading',`From hour ${p.h1} to hour ${p.h2}, only ${p.h2-p.h1} more hours pass. Subtract ${p.r} litres per extra hour from the first result.`); break;
      case 'q15': if (has('k s m')) return one('Group the cans first',`Count ${p.k} cans inside kits plus ${p.m} loose. Separately, multiply ${p.k} by ${p.s} for the bottled litres.`); break;
      case 'q16': if (has('x a k y')) return one('Undo one action at a time',`Return ${p.a} to the ${p.x-p.a} litres left after the leak. For the other equation, share ${p.k*p.y} equally among ${p.k} cans.`); break;
      case 'q17': if (has('k x s b')) return one('Work backwards from the tank',`Start at ${p.k*(p.x+p.s)+p.b}. Remove the original ${p.b} litres and all ${p.k} top-ups of ${p.s} L before dividing into equal shares.`); break;
      case 'q18': if (has('w base nmax extra')) return one('Fit whole cans only',`Remove the empty sled’s ${p.base} kg first. Divide what remains by ${p.w}. If another full can crosses the limit, stop at the lower whole number.`); break;
      case 'q19': if (has('a b')) return one('Keep direction and distance separate',`For the first cache, start a horizontal arrow ${p.a} km to the left and a vertical arrow ${p.b} km up. Use signs only when you report coordinates.`); break;
      case 'q20': if (has('x1 y1 dx dy sx sy')) return one('Draw the gaps as legs',`Use the distance between ${num(p.x1)} and ${num(p.x1+p.sx*p.dx)} horizontally, then between ${num(p.y1)} and ${num(p.y1+p.sy*p.dy)} vertically. Square the two positive gaps and add before taking a root.`); break;
      case 'q21': if (has('x1 run y1 m')) return one('Keep the readings in time order',`Subtract ${p.y1} from ${p.y1+p.run*p.m}. Divide that signed change by the elapsed time from hour ${p.x1} to hour ${p.x1+p.run}.`); break;
      case 'q22': if (positive(p.x1)) return one('Use two time stamps',`Try zero hours first to isolate the constant. For the reading at ${p.x1} hours, add ${p.x1} copies of the signed hourly change to that starting value.`); break;
      case 'q23': if (has('x1 m b run')) return one('Use the same direction twice',`Find the change from ${num(p.m*p.x1+p.b)} to ${num(p.m*(p.x1+p.run)+p.b)}. Divide by the change from ${p.x1} to ${p.x1+p.run}. Use either point to find b.`); break;
      case 'q24': if ([p.s,p.d1,p.d2].every(a=>Array.isArray(a)&&a.length===3&&integers(...a))) return one('Make three short sums',`For the first coordinate use ${num(p.s[0])} + ${term(p.d1[0])} + ${term(p.d2[0])}. Use only the second coordinates for the next sum and the third ones for the last.`); break;
      case 'q25': if (has('b1 b2 m1 m2')) return one('Track the gap between tanks',`The starting gap is ${p.b2} − ${p.b1}. It shrinks by ${p.m1} − ${p.m2} per hour. Divide the gap by that hourly change.`); break;
      case 'q26': if (has('p q d')) return one('Pair the sacks',`Set aside the ${p.d} extra bean sacks at ${p.q} kg each. The rest weigh ${p.p} + ${p.q} kg per grain-and-bean pair.`); break;
      case 'q27': if (has('b a1 a2')) return one('Cancel the matching packs',`Both loads have the same valve count. Divide the extra weight by ${p.a2} − ${p.a1} to find the mass of one filter pack.`); break;
      case 'q28': if (has('p r')) return one('Use the first load twice',`Subtract load 1 from load 2 for ${p.p-1} extra ration boxes, and from load 3 for ${p.r-1} extra tool kits. Solve for the fuel can last.`); break;
      case 'q29': if (Array.isArray(p.g)&&p.g.length===2&&p.g.every(a=>Array.isArray(a)&&a.length===3&&integers(...a))) return one('Keep the row total',`Use ${p.g[1].join(' + ')} for the second row. For the grand total just add the first row to that. Adding the third column too would count it twice.`); break;
      case 'q30': if (has('m k')) return one('Count rounds of doubling',`Combine ${p.m} rounds with ${p.k} more. Double once per round, starting from one piece. Check that the exponent counts rounds of cuts.`); break;
      case 'q31': case 'q31b': if(positive(p.s,p.k,p.m)) return one('Look for square factors',`For the area ${p.s*p.s}, find two equal factors. For √${p.k*p.k*p.m}, test square factors like 4, 9 and 16. Take out the root of the largest square that divides evenly.`); break;
      case 'q32': if (has('a b')) return one('Sort by power of x',`Use ${p.a} + ${p.b} for the first panel’s x coefficient and ${p.a} × ${p.b} for its constant. Add the other panel one power at a time.`); break;
      case 'q33': if (positive(p.p,p.q)) return one('Test factor pairs by their sum',`List pairs that multiply to ${p.p*p.q}. Keep the pair adding to ${p.p+p.q} and put the smaller number first.`); break;
      case 'q34': if (positive(p.r,p.d)) return one('Find the centre of the roots',`Look for two numbers with sum ${2*p.r+p.d} and product ${p.r*(p.r+p.d)}. Their midpoint gives the horizontal position of the lowest point.`); break;
      case 'q35': if (has('a c')) return one('Use the constant term',`Divide ${p.a*p.c} by ${p.a} to find the missing constant in the other factor. Exclude the x value that makes the original divisor zero.`); break;
      case 'q36': if (has('a H m')) return one('Compare the end times',`Use the start and end of the ${p.H}-minute interval for the range. For the reading in between, add ${p.a} lots of ${p.m} m to the starting cable length.`); break;
      case 'q37': if (has('h a k')) return one('Move the input first',`Start with ${p.a} − ${p.h} as the input to the old rule. Multiply the resulting motor steps by ${p.k} only after the old rule is complete.`); break;
      case 'q38': if (has('y')) return one('Reverse the power rule',`Begin with ${p.y} watts. Undo the fixed addition first, then undo the multiplier. Test your setting by putting it back into the original rule.`); break;
      case 'q39': if (positive(p.b,p.S,p.n,p.T)) return one('Run the stages backwards',`Multiply ${p.S} by ${p.b} once per stage for the first signal. For the other signal, start at ${p.T} and count divisions by ${p.b} until you reach ${p.S}.`); break;
      case 'q40': if (positive(p.o,p.h,p.arm,p.k)) return one('Scale the triangle',`Compare the ${p.arm} m boom with the ${p.h*p.k} m cable. Scale the original height by this same factor. Keep the fraction until the end.`); break;
    }
    return [];
  }

  // Notebook history belongs to the concept. Never reuse an operation from
  // a parent as if a practice mission asked the very same question.
  const tryAgain = {
    sign:'Mark zero first. Decide which side of zero the result belongs on before working out its size.',
    swap:'Cover the other fields. Say the unit and the quantity requested by this box before choosing your number.',
    box:'Trace each label to the part of the question asking for it. Move one result at a time.',
    scale10:'Line up the ones columns and sketch a place for each power of ten. Estimate the size before filling in digits.',
    scale100:'Use a place-value row. Mark the ones, then move one column for each factor of ten.',
    flip:'Read the fraction aloud as “top divided by bottom”. Should that be above or below one?',
    off1:'Check the two end points of your count separately. Is the starting point itself included?',
    round:'Keep the exact fraction or all the calculator digits through the intermediate steps. Round once at the end.',
    double:'Draw one full group and label its size. Check how many copies the question calls for.',
    half:'Split the quantity into equal parts on a strip. Mark how many parts belong in the answer.'
  };
  function coach(realm,q,{wrong=0,checks=[],typed=[],slips=[],error,review}={}) {
    const i=checks.indexOf(false);
    // recordError already includes this check. Distinguish older misses
    // from a second miss on this screen, and honour a later passed review.
    const recurring=error?.n>wrong && !(review?.n>0);
    if (!q || i<0 || (wrong<2 && !recurring)) return '';
    const label=q.labels?.[i], method=root.VG_METHODS?.[realm]?.[q.parent||q.id];
    const lead=label && checks.length>1 ? `Mira · For “${label}” — ` : 'Mira · Try another way. ';
    const routes=shortcuts(realm,q), p=q.params;
    const ideas=[];
    if (realm==='found' && routes.length) {
      if (q.id==='q03' || q.id==='q03b') {
        if (i===0) {
          const tens=p.m-p.m%10, ones=p.m%10;
          ideas.push(`Draw ${p.k} rows of ${p.m}. Split each row into ${tens} and ${ones}. Add ${tens} × ${p.k} to ${ones} × ${p.k}. Save the last factor for the next box.`);
        } else {
          ideas.push(`Your first box is right. Treat it as one group. Draw ${p.r} identical groups, then add a copy of that first amount for each group.`);
        }
      }
      if (q.id==='q01' || q.id==='q01b') {
        const hundreds=q.id==='q01';
        ideas.push(i===0 ? 'Draw four slots. Start with the loose items on the right. Fill each slot going left, even when its count is zero.'
          : hundreds ? 'Imagine opening just the boxes. Each box has ten rows of ten rivets. Count the rows across all boxes, then count the rivets in those rows.'
          : 'Picture each packet as one strip of ten seeds. Count the seeds on those strips alone.');
      }
      if ((q.id==='q02'||q.id==='q02b') && i===0) ideas.push(q.id==='q02' ?
        `Add the hundreds of ${p.b} first, then its tens, then its ones to ${p.a}. Keep the outgoing packs aside until the second box.` :
        `Count up from the bill of ${p.b} to the old balance of ${p.a}. The gap is what remains before wages arrive.`);
      if (q.id==='q04' && i===1 && typed[i]>=p.d) ideas.push(`Draw another group of ${p.d} from the leftovers. Continue until a whole new group can no longer be made.`);
    }
    const kind=slips?.[i]?.kind;
    if (tryAgain[kind]) ideas.push(tryAgain[kind]);
    if (routes[1] && (i>0 || !['q03','q03b','q02','q02b'].includes(q.id))) ideas.push(routes[1][1]);
    if (!ideas.length && routes.length) ideas.push(routes[0][1]);
    // A marked misconception is an explicit choice, never a guess based on a score.
    const marked=Object.entries(error?.pit||{}).filter(([k,v])=>v>0&&q.teaching?.pitfalls?.[k]).sort((a,b)=>b[1]-a[1])[0];
    if (marked) ideas.push('From your notebook — '+q.teaching.pitfalls[marked[0]]);
    if (method) ideas.push(method[1]);
    if (q.hints?.[1]) ideas.push(q.hints[1]);
    if (!ideas.length) return '';
    return lead + ideas[Math.max(0, wrong-(recurring?1:2))%ideas.length];
  }

  // The bench provides 21 deterministic settings. Keep examples independent
  // of mission random rolls and skip equal results when there is a choice.
  function settings(model,q) {
    const options=[], distinct=[], seen=new Set();
    for(let i=0;i<21;i++){
      const t=(7+5*i)%21-10, m=model(t);
      if (!m?.setup || !Number.isFinite(m.target) || seen.has(m.setup)) continue;
      seen.add(m.setup);
      options.push(t);
      if (q.answer?.[0]!==m.target) distinct.push(t);
    }
    return distinct.length>1 ? distinct : options;
  }
  function illustration(realm,id,t,shown) {
    const m=root.EXPERIMENTS?.[id]?.(t);
    if (!m?.setup || !m.values?.length) return '';
    const drawing=root.VGPics?.draw(realm,id,t,m.values,shown);
    const setup=m.setup.replace(/\s*Type the total without commas\./ig,'');
    const prompt=m.prompt.replace(/:\s*enter k\./i,'.');
    const chart=shown && !drawing ? root.ConceptLab?.chart?.(m.values,true) : '';
    const target=root.Variants?.show?.(m.target) ?? num(m.target);
    return `<div class="mc-example-setup">${esc(setup)}</div>
      ${drawing?.svg || chart || ''}
      ${drawing ? `<div class="mc-example-caption">${esc(drawing.say)}</div>` : ''}
      <div class="mc-example-question">${esc(prompt)}</div>
      ${shown?`<div class="mc-example-result"><strong>${esc(m.values[0][0])} = ${esc(target)}</strong><div>${esc(m.formula)}</div></div>`:''}`;
  }
  function picture(realm,q) {
    const id=q?.parent||q?.id, model=root.EXPERIMENTS?.[id];
    if (typeof model!=='function') return '';
    const choices=settings(model,q);
    if (!choices.length) return '';
    const initial=illustration(realm,id,choices[0],false);
    return `<figure class="lesson-picture mc-example" data-realm="${esc(realm)}" data-concept="${esc(id)}" data-settings="${choices.join(',')}" data-position="0">
      <figcaption><b>Separate example</b><span>No score</span></figcaption>
      <div class="mc-example-stage" aria-live="polite" aria-atomic="true">${initial}</div>
      <div class="mc-example-controls">
        <button type="button" data-illustration="change"${choices.length<2?' disabled':''}>Change numbers</button>
        <button type="button" data-illustration="reveal" aria-expanded="false">Show answer</button>
      </div>
    </figure>`;
  }
  // Keep both buttons in place so screen-reader and keyboard focus survive
  // a redraw, including when a lesson is open inside a long field guide.
  function handle(event) {
    const button=event.target?.closest?.('button[data-illustration]');
    const host=button?.closest('.mc-example');
    if (!host) return;
    const data=host.dataset, choices=data.settings.split(',').map(Number);
    const reveal=host.querySelector('[data-illustration="reveal"]');
    const change=button.dataset.illustration==='change';
    const shown=!change && reveal.getAttribute('aria-expanded')!=='true';
    const current=Number(data.position);
    let position=(current+(change?1:0))%choices.length;
    const draw=pos=>illustration(data.realm,data.concept,choices[pos],shown);
    let html=draw(position);
    if (change && root.VGPics?.has?.(data.realm,data.concept)) {
      // Several settings can have exactly the same unrevealed drawing
      // (e.g. the position of a pole). Prefer a visibly different one.
      const image=s=>s.match(/<svg [\s\S]+?<\/svg>/)?.[0].replace(/vg[pv]\d+/g,'');
      const previous=image(draw(current));
      for (let i=2; previous && image(html)===previous && i<choices.length; i++) {
        position=(current+i)%choices.length;
        html=draw(position);
      }
    }
    if (!html) return;
    data.position=position;
    host.querySelector('.mc-example-stage').innerHTML=html;
    reveal.setAttribute('aria-expanded',String(shown));
    reveal.textContent=shown?'Hide answer':'Show answer';
  }

  /* Tap buttons for an answer that is a choice, not a quantity (4.4). choices(prompt, labels) gives, for each answer
     field, [[value, text], ...] or null. The stored answer stays the number; the buttons only type it. Covered:
     a label that names its codes ("converges (1) or diverges (0)", "1 significant, 0 not", "repel 1, attract −1",
     "(1 yes, 0 no)", "(1 = knight)"), a label that lists bare codes ("kind (1, 2 or 3)") with the names in the prompt
     ("1 if it is a tautology, 2 if …"), a field that names a code or shares words with such a group in the prompt
     ("tail code", "sign", "positive definite"), and "the number of the model / technique / choice / test" with a
     numbered list in the prompt ("1 substitution, 2 …", "(1) … (2) …", "1, Poisson (…); 2, uniform (…)"). */
  function choices(prompt, labels) {
    const P = String(prompt || '').replace(/[−–]/g, '-'), labs = (labels || []).map(x => String(x || '').replace(/[−–]/g, '-').trim()), out = labs.map(() => null);
    const cap = s => { s = String(s).trim().replace(/^(?:that|whether)\s+/i, ''); return /^[a-z]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s; };
    const YN = [[1, 'Yes'], [0, 'No']], NOT = /^(?:not|no|otherwise|if not|do not)$/i;
    const distinct = o => o && o.length >= 2 && new Set(o.map(x => x[0])).size === o.length ? o : null;
    const negate = (a, b) => NOT.test(b.trim()) ? 'Not ' + a.trim().replace(/^./, c => c.toLowerCase()) : b;
    /* Groups written in the prompt: "1 if A, 0 if B", "1 if A or 0 otherwise", "1 for yes, 0 for no". */
    const groups = [];
    {
      const re = /(-?\d) if ((?:(?!\b-?\d if )[^,;.])+?)(?=\s*(?:[,;]\s*)?(?:or |and )?-?\d if |[,;.]|\s+or 0 otherwise|$)/g;
      let m, cur = null, end = -1;
      while ((m = re.exec(P))) {
        const gap = P.slice(end, m.index);
        if (cur && end >= 0 && /^\s*(?:[,;]\s*)?(?:or |and )?\s*$/.test(gap)) cur.raw.push([Number(m[1]), m[2].trim()]);
        else { cur = { raw: [[Number(m[1]), m[2].trim()]], at: m.index }; groups.push(cur); }
        end = m.index + m[0].length;
        const tail = P.slice(end).match(/^\s*,?\s*or 0 otherwise/);
        if (tail) { cur.raw.push([0, 'otherwise']); end += tail[0].length; }
      }
      const yn = /\b1 for yes,? (?:or )?0 for no\b/gi; let y;
      while ((y = yn.exec(P))) groups.push({ raw: [[1, 'yes'], [0, 'no']], at: y.index });
    }
    groups.forEach(g => { g.opts = g.raw.some(x => NOT.test(x[1]) || x[1] === 'yes') ? YN : g.raw.map(([v, t]) => [v, cap(t)]); g.text = g.raw.map(x => x[1]).join(' '); });
    const live = groups.filter(g => distinct(g.opts)).sort((a, b) => a.at - b.at), used = new Set();
    /* A numbered list: "techniques: 1 substitution, 2 …", "models: 1, Poisson (…); 2, uniform (…)", "(1) … (2) …". */
    const list = (() => {
      const paren = P.search(/\(1\)\s/), colon = P.search(/:\s*1,?\s+(?=\S)/), s = paren >= 0 ? paren : colon;
      if (s < 0) return null;
      const head = P.slice(s).match(paren >= 0 ? /^\(1\)\s+/ : /^:\s*1,?\s+/), marks = [[1, s, s + head[0].length]];
      for (let k = 2; k <= 12; k++) {
        const from = marks[marks.length - 1][2];
        const re = paren >= 0 ? new RegExp('\\s\\(' + k + '\\)\\s+') : new RegExp('(?:[,;]\\s*(?:and\\s+|or\\s+)?|\\.\\s+|\\s(?:and|or)\\s+)' + k + ',?\\s+(?=\\S)');
        const m = re.exec(P.slice(from)); if (!m) break;
        marks.push([k, from + m.index, from + m.index + m[0].length]);
      }
      if (marks.length < 2) return null;
      return marks.map(([k, , start], i) => {
        let t = P.slice(start, i + 1 < marks.length ? marks[i + 1][1] : P.length);
        if (i === marks.length - 1) { const e = t.search(/\.\s+[A-Z]|\.$|;/); if (e >= 0) t = t.slice(0, e); }
        return [k, cap(t.replace(/[\s,;.]*(?:and|or)?\s*$/, '').trim())];
      });
    })();
    labs.forEach((L, i) => {
      let m = L.match(/^(.+?)\s*\((-?\d)\)\s*or\s*(.+?)\s*\((-?\d)\)\s*$/i);
      if (m) { const a = cap(m[1]), b = cap(negate(a, m[3])); out[i] = distinct(a.split(' ').length > 2 && m[3].split(' ').length < 2 && +m[2] === 1 && +m[4] === 0 ? YN : [[+m[2], a], [+m[4], b]]); return; }
      if (/\(\s*1\s*(?:yes)?\s*(?:or|,|\/)\s*0\s*(?:no)?\s*\)\s*$|\?\s*\(?1 or 0\)?\s*$/i.test(L)) { out[i] = YN; return; }
      const code = (L.match(/\(([^()]*\d[^()]*)\)\s*$/) || [])[1] ?? (L.includes(':') ? L.slice(L.lastIndexOf(':') + 1) : L);
      const parts = code.split(/,|\s+or\s+/).map(x => x.trim()).filter(Boolean);
      if (parts.length >= 2 && parts.every(x => /^-?\d\s*(?:=|for)?\s*\D.*$|^\D.*\s-?\d$/.test(x))) {
        const o = parts.map(x => { const a = x.match(/^(-?\d)\s*(?:=|for)?\s*(.+)$/); if (a) return [+a[1], a[2]]; const b = x.match(/^(.+?)\s+(-?\d)$/); return [+b[2], b[1]]; });
        out[i] = distinct(o.map(([v, t], k) => [v, cap(k ? negate(o[0][1], t) : t)])); if (out[i]) return;
      }
      if (/^\s*-?\d(?:\s*,\s*-?\d)*\s*,?\s*or\s*-?\d\s*$/.test(code)) {
        const bare = code.match(/-?\d/g).map(Number), fit = c => c.opts.length === bare.length && bare.every(v => c.opts.some(x => x[0] === v)), g = live.find(c => !used.has(c) && fit(c)) || live.find(fit);
        if (g) { out[i] = bare.map(v => g.opts.find(x => x[0] === v)); used.add(g); return; }
      }
      m = L.match(/\(\s*1\s*=\s*([^)]+)\)\s*$/);
      if (m) {
        const want = m[1].trim().toLowerCase(), g = live.find(c => c.raw.some(x => x[0] === 1 && x[1].toLowerCase().endsWith(want)) && c.raw.some(x => x[0] === 0));
        const zero = g && g.raw.find(x => x[0] === 0)[1].split(' ').pop();
        out[i] = [[1, cap(m[1])], [0, zero ? cap(zero) : 'Not ' + m[1].trim()]]; return;
      }
      if (list && /\b(technique|model|method|choice|option|statement|rule|test)s?\b/i.test(L) && !/how many|number of (?:the next|cells|rows|runs)/i.test(L)) out[i] = list;
    });
    /* A field settled by its label uses up the prompt group with the same codes, so that group names no other field. */
    const key = o => o.map(x => x[0]).sort().join(',');
    out.forEach(o => { if (!o || o === list) return; const g = live.find(c => !used.has(c) && key(c.opts) === key(o)); if (g) used.add(g); });
    /* A prompt group for a field the labels did not settle: a field that names a code ("tail code", "sign", "steadier
       probe"), or one that shares two words with the group and is not an amount. */
    const stem = s => new Set((s.toLowerCase().match(/[a-zα-ω]{5,}/g) || []).map(w => w.slice(0, 5)));
    const NAMES = /\b(code|sign|direction|kind|symbol|type|steadier|stranger|cheaper|further|better|decision)\b/i;
    const AMOUNT = /\b(number|count|how many|value|length|total|cost|sum|mean|probability|bound|limit|degree|rows|order|index|price|area|time|rate|force|field|energy|size|integral|radius|ratio|residual|intercept|slope)\b|\([^)]*\d[^)]*\)|\((?:cm|m|km|s|N|J|W|kWh|mT|T|V|A|Hz|nm|μ\w*|%|°\w*|rad|kg|L)\)/i;
    for (const g of live) {
      if (used.has(g)) continue;
      const text = stem(g.text); let best = -1;
      for (let i = 0; i < labs.length && best < 0; i++) {
        const L = labs[i]; if (out[i]) continue;
        if (NAMES.test(L) && !AMOUNT.test(L.replace(NAMES, ''))) { best = i; break; }
        if (AMOUNT.test(L)) continue;
        let n = 0; for (const w of stem(L)) if (text.has(w)) n++;
        if (n >= 2 || /\?\s*$/.test(L)) best = i;
      }
      if (best >= 0) { out[best] = g.opts; used.add(g); }
    }
    return out;
  }

  root.VGTeaching={picture,coach,shortcuts,handle,choices};
  if (typeof module!=='undefined' && module.exports) module.exports=root.VGTeaching;
  root.document?.addEventListener?.('click',handle);
})(typeof window!=='undefined'?window:globalThis);
