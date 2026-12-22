/* Probability, data, logic circuits and quantum experiments. Random outcomes
   are sampled only on a deliberate play, never on a redraw or slider event. */
(function(D){
  'use strict';
  const mint='#86eadc',gold='#ffce87',blue='#a6ccff',red='#fb8499',violet='#c3afff',ink='#0b1629';
  const {round,PI,sin,cos}=Math;
  const list=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const many=(n,f)=>list(n,f).join('');
  const label=(x,y,msg,c=blue)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'">'+msg+'</text>';
  const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const line=(x,y,a,b,c=blue,width=2)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+width+'"/>';
  const box=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="3"/>';
  const choice=(s,key,labels)=>labels.map((label,i)=>[label,()=>{s[key]=i},s[key]===i]);
  const count=(n,p)=>list(n,()=>Math.random()<p?1:0).reduce((a,b)=>a+b,0);

  D.add('prob',{
    title:'A greenhouse bet',goal:'Every seed has a 70% chance to sprout. Which tray can grow exactly seven of its nine seeds?',
    init:()=>({mode:0,rounds:[0,0],seven:[0,0]}),
    render(s,u){
      const i=s.mode, sprouts=s.trays?.[i];
      u.draw(many(9,j=>{
        const x=24+34*j;
        return box(x-13,103,26,21,'#80574c')+box(x-14,98,28,7,gold)+(j<sprouts?
          line(x,99,x,70,mint,3)+dot(x-5,75,6,mint)+dot(x+5,66,6,mint):dot(x,94,4,blue));
      })+label(160,26,i?'Each seed has its own trigger':'One weather event for the whole tray')+
        label(160,151,sprouts==null?'Ready to grow':sprouts+' sprouts · '+s.seven[i]+' sevens in '+s.rounds[i]+' trials',mint),
        (i?'Independent':'Shared')+' tray. '+(sprouts??0)+' sprouted.');
      u.buttons(choice(s,'mode',['Shared weather','Independent']));
      u.buttons(choice(s,'pick',['Only shared','Only independent','Both']));
      function grow(n){
        for(let k=0;k<n;k++){
          s.trays=[Math.random()<.7?9:0,count(9,.7)];
          s.trays.forEach((v,i)=>{s.rounds[i]++;if(v===7)s.seven[i]++});
        }
      }
      u.buttons([['Grow both',()=>grow(1),false,s.pick==null],['100 trials',()=>grow(100),false,s.pick==null]]);
      if(s.trays)u.note('Shared weather gives 0 or 9. Independent triggers can give 7. The chance is 36 × 0.7⁷ × 0.3² ≈ 26.7%. Switch trays to compare.',s.pick===1?'ok':'try');
    }
  });
  D.add('risk',{
    title:'Cargo contracts',goal:'Choose a route for 100 deliveries. Which trade-off suits your crew? Compare average profit with the longest run of losses.',
    init:()=>({}),
    render(s,u){
      const routes=['Harbour','Frontier'];
      u.read('Harbour pays +4 with 80% chance, otherwise −2. Frontier pays +10 with 60% chance, otherwise −6.');
      u.buttons(routes.map((r,i)=>[r,()=>{s.route=i;s.results=null},s.route===i]));
      u.buttons([['Fly 100 deliveries',()=>{
        s.results=[[.8,4,-2],[.6,10,-6]].map(([p,gain,loss])=>{
          const data=list(100,()=>Math.random()<p?gain:loss);
          let run=0,worst=0;
          for(const v of data){run=v<0?run+1:0;worst=Math.max(worst,run)}
          return {data,worst,mean:data.reduce((a,b)=>a+b,0)/100};
        });
      },false,s.route==null]]);
      if(!s.results)return;
      u.draw(s.results.map(({data},i)=>label(80+160*i,19,routes[i]+(s.route===i?' · yours':''))+
        data.map((v,j)=>box(17+160*i+j%10*13,30+Math.floor(j/10)*13,10,10,v>0?mint:red)).join('')).join(''),
        'A dot for every delivery. Mint marks profit and rose marks loss.');
      s.results.forEach(({worst,mean},i)=>u.read(routes[i]+' · '+mean.toFixed(2)+' per delivery · longest losing streak '+worst));
      u.note('Over many trips the expected profits are 2.8 and 3.6. A single run can tell a different story. Red squares are losses.');
    }
  });
  D.add('data',{
    title:'Find 68',goal:'Drag the gold pin to 68. Change the tick spacing and put the pin back at the same value.',
    init:()=>({value:30,stage:0}),
    render(s,u){
      const step=[10,20,5][s.stage],x=20+s.value*2.8;
      u.draw(line(20,91,300,91)+many(100/step+1,i=>{
        const at=20+2.8*step*i;
        return line(at,83,at,100)+(step===5&&i%2?'':label(at,120,i*step));
      })+dot(x,55,10,gold)+line(x,55,x,91,gold,3)+label(160,151,'Each interval = '+step,mint),
        'Scale from 0 to 100 in intervals of '+step+'.',p=>{s.value=Math.max(0,Math.min(100,round((p-20)/2.8)))});
      u.slider('value','Pin',0,100);
      if(s.value!==68)u.note('Start at 60. Move '+(8/step)+' intervals to the right.');
      else if(s.stage<2)u.buttons([['Change tick spacing',()=>{s.stage++;s.value=20}]]);
      else u.note('You found 68 on all three scales. The distance between marks changed, but the value stayed put.','ok');
    }
  });
  D.add('disc',{
    title:'Crew tickets',goal:'Deal tickets from 1 to 6. Swap two tickets. Does the crew change? Compare the number of possible crews and boarding orders.',
    init:()=>({size:3,mode:0,tickets:[1,2,3,4,5,6]}),
    render(s,u){
      const ordered=list(s.size,i=>6-i).reduce((a,b)=>a*b),orders=list(s.size,i=>i+1).reduce((a,b)=>a*b);
      const crew=s.tickets.slice(0,s.size),view=s.mode?crew:crew.sort((a,b)=>a-b);
      u.draw(label(160,24,s.mode?'Boarding order':'Crew · sorted by ticket')+
        view.map((v,i)=>box(160+(i-s.size/2)*49+4,43,41,59,gold)+label(160+(i-(s.size-1)/2)*49,78,v,ink)).join('')+
        label(160,142,(s.mode?ordered:ordered/orders)+' possibilities',mint),'Selected tickets '+view.join(', '));
      u.slider('size','Crew size',2,5);
      u.buttons(choice(s,'mode',['Groups','Ordered assignments']));
      u.buttons([['Swap first two',()=>{[s.tickets[0],s.tickets[1]]=[s.tickets[1],s.tickets[0]];s.swapped=true}],['Deal again',()=>{
        for(let i=5;i>0;i--){const j=Math.floor(Math.random()*(i+1));[s.tickets[i],s.tickets[j]]=[s.tickets[j],s.tickets[i]]}
        s.swapped=false;
      }]]);
      u.note((s.swapped?(s.mode?'Different order. ':'Same group. '):'')+list(s.size,i=>6-i).join(' × ')+' = '+ordered+' orders. Each group has '+s.size+'! = '+orders+' orders, so there are '+ordered/orders+' groups.');
    }
  });

  D.add('circuits',{
    title:'Carry cascade',goal:'Toggle the five wires and predict their decimal value. Add one and follow the carry from right to left.',
    init:()=>({initial:15,guess:null,t:0}),
    render(s,u){
      const stages=[s.initial];
      let v=s.initial;
      for(let b=1;b<32;b*=2){v^=b;stages.push(v);if(v&b)break}
      const frame=Math.floor(s.t*(stages.length-1)),shown=stages[frame];
      const wires=[16,8,4,2,1];
      u.draw(wires.map((b,i)=>{
        const x=40+i*60,on=shown&b;
        return label(x,24,b)+line(x,36,x,118,on?mint:'#355373',4)+dot(x,76,20,on?mint:'#355373')+label(x,81,on?1:0,on?ink:blue);
      }).join('')+(frame?label(160,149,frame===5&&shown===0?'Carry out · 1':(shown&(1<<(frame-1)))?'Carry stops':'Carry moves left',gold):''),
        'Bits '+shown.toString(2).padStart(5,'0'));
      u.buttons(wires.map(b=>[String(b),()=>{s.initial=shown^b;s.t=0;s.guess=null},!!(shown&b)]));
      u.number('guess','Starting value');
      if(s.guess==null)u.note('Add the weights above the lit wires.');
      else if(s.guess!==s.initial)u.note('Try adding '+(wires.filter(b=>s.initial&b).join(' + ')||'zero')+'.','try');
      else{
        u.animate('Add one',t=>{s.t=t},2.6);
        if(s.t===1){
          u.note(s.initial+' + 1 = '+(s.initial+1)+(shown===0?'. Five bits roll over to 0 with a carry of 32.':'. Each trailing 1 flips to 0 before the next 0 becomes 1.'),'ok');
          u.buttons([['Continue from '+shown,()=>{s.initial=shown;s.t=0;s.guess=null}]]);
        }
      }
    }
  });

  function detector(qubit){
    return {
      title:qubit?'Spin and sample':'Detector clicks',
      goal:qubit?'Rotate a qubit from |0⟩ about the y-axis. Predict the percentage of ones, then compare 10, 100 and 1,000 measurements.':'Set a real amplitude. Predict how many of 100 trials will click. Compare your estimate with three samples.',
      init:()=>({angle:90,amp:.6,guess:null}),
      render(s,u){
        const a=s.angle*PI/180,p=qubit?sin(a/2)**2:s.amp**2,key=[s.amp,s.angle,s.guess].join();
        const runs=s.key===key?s.runs:null;
        const arrow=qubit?'<circle cx="68" cy="83" r="46" fill="none" stroke="'+blue+'"/>'+
          label(68,23,'|0⟩')+label(68,151,'|1⟩')+line(68,83,68+46*sin(a),83-46*cos(a),gold,3)+dot(68+46*sin(a),83-46*cos(a),5,gold):
          line(15,84,117,84)+line(66,29,66,139)+line(66,84,66,84-50*s.amp,gold,7)+label(66,20,'Amplitude')+label(66,157,s.amp,gold);
        u.draw(arrow+[10,100,1000].map((n,i)=>{
          const y=15+51*i;
          return label(221,y+8,runs?runs[i]+' of '+n:n+' trials')+box(143,y+15,155,13,'#304769')+
            (runs?box(143,y+15,155*runs[i]/n,13,mint)+line(143+155*p,y+11,143+155*p,y+32,violet,3):'');
        }).join(''),runs?'Counts '+runs.join(', '):'Waiting to sample.');
        if(qubit)u.slider('angle','Rotation',0,360,15,'°');
        else u.slider('amp','Amplitude',-1,1,.05);
        u.number('guess',qubit?'Predicted ones':'Clicks per 100',qubit?'%':'');
        u.buttons([['Measure',()=>{s.key=key;s.runs=[10,100,1000].map(n=>count(n,p))},false,s.guess==null||s.guess<0||s.guess>100]]);
        if(runs)u.note((qubit?'P(1) = sin²(angle / 2)':'P(click) = amplitude²')+' = '+(100*p).toFixed(2)+'%. Violet marks the expected rate. Larger samples usually vary less, but any one can surprise you.',Math.abs(s.guess-p*100)<=.500001?'ok':'try');
        else u.read('Enter an estimate between 0 and 100. Each trial starts with a freshly prepared state.');
      }
    };
  }
  D.add('quantum',detector(false));
  D.add('qubits',detector(true));
  D.add('photons',{
    title:'Light the emitter',goal:'Find the first setting that ejects electrons. Increase beam power without changing frequency. Which control changes the fastest electrons?',
    init:()=>({freq:450,power:4}),
    render(s,u){
      // Fixed power, per equal time window. An ideal surface, one electron per absorbed photon.
      const e=.004135667696*s.freq,k=e-2.4, photons=round(550*s.power/s.freq),out=k>=0?photons:0;
      u.draw(box(151,12,16,144,blue)+many(photons,i=>dot(26+i%5*23,33+Math.floor(i/5)*23,5,gold))+
        many(out,i=>line(176+i%5*23,33+Math.floor(i/5)*23,179+i%5*23+13*k,33+Math.floor(i/5)*23,mint,4))+
        label(77,158,'Light')+label(245,158,'Electrons',mint),'About '+photons+' photons absorbed, '+out+' electrons emitted.');
      u.slider('freq','Frequency',300,900,10,' THz');
      u.slider('power','Beam power',1,10);
      u.read('Photon energy '+e.toFixed(3)+' eV · surface barrier 2.4 eV · about '+out+' electrons per interval.');
      u.read('Threshold = 2.4 eV ÷ h ≈ 580.32 THz. This dial advances in steps of 10 THz.');
      u.note(out?'Maximum kinetic energy = hf − 2.4 eV = '+k.toFixed(3)+' eV. Higher power at this frequency adds electrons, leaving their energy unchanged.':'Even a bright beam fails below threshold. Each photon must supply at least 2.4 eV.',out?'ok':'');
    }
  });
})(window.MCDiscovery);
