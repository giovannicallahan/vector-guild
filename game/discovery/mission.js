/* Planet versions offer a practice case. In a mission the generated data
   are passed through unchanged, without reading answers from rendered prose. */
(function(D){
  'use strict';
  const tests=['One mean · z','One mean · t','One proportion · z','Independent means · t','Two proportions · z','Paired differences · t','χ² goodness of fit','χ² independence','One-way ANOVA'];
  const studies=[
    {story:'We time 12 pilots before and after a flight drill. Does their mean time change?',answer:6,why:'Each pilot supplies a pair. Test the 12 differences. Their degrees of freedom are 12 − 1 = 11.'},
    {story:'We count repairs by shift (three shifts) and fault type (four kinds). Are these two categories related?',answer:8,why:'The table crosses two categories. Use (3 − 1) × (4 − 1) = 6 degrees of freedom.'}
  ];
  const letter=i=>'ABC'[i];
  D.add('stats',{
    title:'Sort the studies',goal:'Choose a test for each study. Use a z test for one or two proportions and ANOVA for three or more means.',
    init:q=>({i:0,cases:q?q.discovery.map((story,i)=>({story,answer:q.answer[i*2],why:q.guidance[i].explanation})):studies}),
    render(s,u){
      const c=s.cases[s.i],ok=c.answer===s.pick;
      u.read('Study '+letter(s.i)+' · '+c.story);
      u.buttons(tests.map((name,i)=>[(i+1)+' · '+name,()=>{s.pick=i+1},s.pick===i+1]));
      if(s.pick!=null)u.note(ok?'Correct. '+c.why:'Look again. Are you comparing counts, independent measurements or the same subjects twice?',ok?'ok':'try');
      if(ok&&s.i===0)u.buttons([['Study B →',()=>{s.i++;s.pick=null}]]);
      if(ok&&s.i===1)u.note('Both sorted. Study A uses test '+s.cases[0].answer+' and study B uses test '+c.answer+'.','ok');
    }
  });

  const proofs=[
    {claim:'3 is the only number with square 9',steps:['3² = 9.','So every number with square 9 equals 3.'],wrong:2,kind:'sq2',why:'−3 also has square 9.'},
    {claim:'x = 5 is the only solution of x² = 5x',steps:['x² = 5x.','Divide by x to get x = 5.'],wrong:2,kind:'cancel',why:'Zero solves the equation too. You cannot divide by zero.'},
    {claim:'n² − n + 5 is always prime',steps:['At n = 1 we get 5.','At n = 2 we get 7.','So it is prime for all whole numbers.'],wrong:3,kind:'ex3',why:'At n = 5 the expression equals 25.'}
  ];
  const repairs={
    sq2:'Include both signs of the square root.',
    cancel:'Check the zero factor separately before dividing.',
    ex3:'Limit the conclusion to the cases tested.',
    conv2:'Keep the original implication in its proven direction.'
  };
  D.add('logic',{
    title:'Mend the proof',goal:'Tap the first invalid step. Repair the reasoning to unlock the next proof.',
    init:q=>({i:0,cases:q?q.discovery.map((f,i)=>({...f,kind:q.params.K[i],wrong:q.answer[i],why:q.guidance[i].explanation})):proofs}),
    render(s,u){
      const f=s.cases[s.i],ok=s.step===f.wrong;
      u.read('Proof '+letter(s.i)+' · '+f.claim);
      f.steps.forEach((text,i)=>u.buttons([[(i+1)+' · '+text,()=>{s.step=i+1;s.fix=null},s.step===i+1]]));
      if(s.step&&!ok)u.note(s.step<f.wrong?'That step follows. Check the next one.':'Something already went wrong earlier.','try');
      if(!ok)return;
      u.read(f.why);
      u.buttons(Object.keys(repairs).map(k=>[repairs[k],()=>{s.fix=k},s.fix===k]));
      if(s.fix==null)return;
      if(s.fix!==f.kind){u.note('That repairs a different mistake. Check which rule failed.','try');return}
      u.note(s.i===2?'All repaired. The first errors were at steps '+s.cases.map(f=>f.wrong).join(', ')+'.':'That repair keeps the reasoning valid.','ok');
      if(s.i<2)u.buttons([['Next proof →',()=>{s.i++;s.step=s.fix=null}]]);
    }
  });

  const maps={V:5,T:[[1,2],[1,3],[2,3],[3,4],[4,5]],X:[[1,2],[1,5],[2,3],[2,4],[3,4]],Y:[[1,2],[1,3],[1,4],[1,5],[2,3]]};
  function degree(V,edges){
    return Array.from({length:V},(_,i)=>edges.filter(e=>e.includes(i+1)).length);
  }
  const sequence=(V,e)=>degree(V,e).sort((a,b)=>b-a).join(' ');
  const ink='#0b1629',mint='#86eadc',gold='#ffce87',blue='#a6ccff';
  function point(V,n){
    const a=2*Math.PI*(n-1)/V-Math.PI/2;
    return [116+93*Math.cos(a),84+66*Math.sin(a)];
  }
  function wire(V,[a,b],cut,used){
    const [x,y]=point(V,a),[p,q]=point(V,b);
    return '<path d="M'+x+' '+y+'L'+p+' '+q+'" stroke="'+(cut?'#fb8499':used?gold:blue)+'" stroke-width="'+(used?5:3)+'" '+(cut?'stroke-dasharray="5 4"':'')+'/>';
  }
  function text(x,y,t,c){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'">'+t+'</text>'}
  D.add('graph',{
    title:'Reroute the network',goal:'Compare three layouts. Tap a corridor to break it. Can you reconnect its ends through other rooms? Try a different failure if a room gets isolated.',
    init:q=>({maps:q?q.params:maps,tab:'T',cut:-1,route:[]}),
    render(s,u){
      const V=s.maps.V,edges=s.maps[s.tab],remaining=edges.filter((_,i)=>i!==s.cut);
      const path=s.route,last=path[path.length-1],target=edges[s.cut]?.[1],done=target&&last===target;
      function fail(i){s.cut=i;s.route=i<0?[]:[edges[i][0]]}
      const deg=degree(V,remaining);
      u.buttons(['T','X','Y'].map(k=>['Layout '+k,()=>{s.tab=k;fail(-1)},s.tab===k]));
      const nodes=deg.map((d,i)=>{
        const n=i+1,[x,y]=point(V,n);
        return '<circle cx="'+x+'" cy="'+y+'" r="14" fill="'+(path.includes(n)?gold:n===target?mint:blue)+'"/>'+text(x,y+5,n,ink)+text(270,42+i*22,n+' → '+d,mint);
      }).join('');
      u.draw(edges.map((e,i)=>wire(V,e,i===s.cut,path.some((n,j)=>j&&e.includes(n)&&e.includes(path[j-1])))).join('')+
        nodes+text(266,18,'Degrees',blue),'Layout '+s.tab+'. Degrees '+deg.join(', '),(x,y)=>{
        let best=14,hit=-1;
        edges.forEach(([a,b],i)=>{
          const [ax,ay]=point(V,a),[bx,by]=point(V,b),dx=bx-ax,dy=by-ay;
          const f=((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy);
          const d=Math.hypot(ax+f*dx-x,ay+f*dy-y);
          if(f>.1&&f<.9&&d<best){best=d;hit=i}
        });
        if(hit!==-1&&hit!==s.cut)fail(hit);
      },'tap');
      u.read('Original degrees · '+['T','X','Y'].map(k=>k+' ['+sequence(V,s.maps[k])+']').join(' · '));
      u.buttons(edges.map((pair,i)=>[pair.join('–'),()=>fail(i),i===s.cut]));
      if(!path.length){u.note('Matching sorted degrees are enough for these three layouts only. In general, two different shapes can have the same degrees.');return}
      u.read('Reach '+target+' from '+path[0]+' · route '+path.join(' → '));
      const next=remaining.filter(e=>e.includes(last)).map(e=>e.find(n=>n!==last)).filter(n=>!path.includes(n));
      if(done)u.note('Signal restored via '+path.join(' → ')+'. This link had a backup route.','ok');
      else if(next.length)u.buttons(next.map(n=>['Go to '+n,()=>path.push(n)]));
      else u.note('Dead end. Backtrack, or try removing a different link.','try');
      u.buttons([['Backtrack',()=>path.pop(),false,path.length<2],['Repair link',()=>fail(-1)]]);
    }
  });
  D.attach=(id,q,card,begin,blind,unpaid)=>{
    if(!card||({stats:'q39c',logic:'q34d',graph:'q05c'})[id]!==q.id||!q.params||(!q.discovery&&id!=='graph'))return;
    const b=document.createElement('button');
    b.type='button';b.className='mclab-launch';
    b.textContent=(blind?'Interactive steps':D.get(id).title)+' · Guided help';
    if(unpaid){
      const note=document.createElement('small');
      note.textContent='Using this help adds a fresh question for XP and costs the first-try star.';
      b.append(note);
    }
    b.onclick=()=>{if(begin())D.open(id,q)};
    const heading=card.querySelector('h3');
    if(heading)heading.after(b);else card.prepend(b);
  };
})(window.MCDiscovery);
