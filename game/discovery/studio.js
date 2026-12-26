/* Original interactive challenges for the Art & sound and Puzzles planets.
   Starting a new puzzle never touches campaign progress. */
(function(D){
  'use strict';

  const mint='#86eadc',gold='#ffce87',blue='#a6ccff',rose='#ff9dac',
    ink='#0b1629',ice='#eef7ff',line='#42607c',floor='#172f49';
  const {min,max,round,ceil,abs,cos,sin,PI}=Math,tau=2*PI;
  const array=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const times=(n,f)=>array(n,f).join('');
  const sum=ns=>ns.reduce((a,b)=>a+b,0);
  const clamp=(n,a,b)=>min(b,max(a,n));
  const clean=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const text=(x,y,t,c=ice,size=13)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}">${clean(t)}</text>`;
  const circle=(x,y,r,c=mint,edge='none',width=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="${width}"/>`;
  const box=(x,y,w,h,c=floor,r=3,edge='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${edge}"/>`;
  const path=(d,c=line,width=2,fill='none')=>`<path d="${d}" stroke="${c}" fill="${fill}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const bar=(x,y,a,b,c=line,width=2)=>path(`M${x} ${y}L${a} ${b}`,c,width);
  const point=(x,y,r,t)=>[x+r*cos(t),y+r*sin(t)];
  const star=(x,y,r,c=gold)=>path('M'+array(10,i=>point(x,y,r*(i%2?.46:1),-PI/2+i*PI/5).join(' ')).join('L')+'Z',c,1,c);
  const key=(...items)=>items.join('|');
  const feedback=(ui,ok,msg)=>ui.note(msg,ok?'ok':'try');
  const equal=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i));
  const next=(s,init,total)=>Object.assign(s,init((s.i+1)%total));
  const reset=(s,init)=>Object.assign(s,init(s.i));
  const story=(id,title,goal,init,render)=>D.add(id,{title,goal,init:()=>init(0),render});


  // Fold toward the top left. A cell in the packet holds all the original
  // squares found by reflecting in each crease, in reverse folding order.
  const punchCards=[
    [1,0,2,2],[0,1,6,2],[1,1,3,1],[2,0,2,3],[2,1,1,2],[2,2,2,1]
  ];
  function mirrors(length,folds,n){
    let cells=[n],w=length/2**folds;
    for(let step=0;step<folds;step++,w*=2)cells=[...cells,...cells.map(k=>2*w+1-k)];
    return cells;
  }
  function holes(across,down,x,y){
    return mirrors(8,across,x).flatMap(i=>mirrors(4,down,y).map(j=>8*(j-1)+i-1));
  }
  const punchCard=i=>({i,across:0,down:0,x:1,y:1,show:''});
  story('folds','One-punch stars',
    'Recreate the gold stars with a single punch. Fold toward the top left, choose one cyan square, then open the sheet.',
    punchCard,(s,u)=>{
      const target=holes(...punchCards[s.i]),actual=holes(s.across,s.down,s.x,s.y);
      const w=8/2**s.across,h=4/2**s.down,pick=key(w,h,s.x,s.y),reveal=s.show===pick;
      const sheet=(x0,w,h,dots,c)=>times(32,i=>{
        const a=i%8,b=Math.floor(i/8),x=x0+18*a,y=38+18*b;
        const inside=a<w&&b<h;
        return box(x,y,17,17,inside?floor:ink,2,inside?c:line)+
          (dots.includes(i)?star(x+8.5,y+8.5,6.8,c):'');
      });
      const desc=target.map(i=>(i%8+1)+' in row '+(1+Math.floor(i/8))).join(', ');
      u.draw(text(79,23,reveal?'Your print':'Your paper',mint,14)+text(241,23,'Target '+(s.i+1),gold,14)+
        sheet(7,reveal?8:w,reveal?4:h,reveal?actual:[(s.y-1)*8+s.x-1],mint)+sheet(169,8,4,target,gold)+
        text(79,132,reveal?'Sheet open':w+' wide × '+h+' high',mint)+text(241,132,target.length+' stars',gold)+
        text(160,156,'Whole stack · '+actual.length+(actual.length===1?' layer':' layers'),ice,12),
        `Target stars at column ${desc}. The packet is ${w} columns by ${h} rows. Punch at column ${s.x}, row ${s.y}.`,
        (x,y)=>{
          const a=1+Math.floor((x-7)/18),b=1+Math.floor((y-38)/18);
          if(a>=1&&a<=w&&b>=1&&b<=h){s.x=a;s.y=b;s.show=''}
        },'tap');
      u.buttons([
        ['Fold left',()=>{s.across++;s.x=min(w/2,s.x);s.show=''},null,w===1],
        ['Fold up',()=>{s.down++;s.y=min(h/2,s.y);s.show=''},null,h===1],
        ['Flatten',()=>reset(s,punchCard)]
      ]);
      u.slider('x','Column',1,w);
      u.slider('y','Row',1,h);
      u.buttons([['Punch & open',()=>{s.show=pick}],['New card',()=>next(s,punchCard,punchCards.length)]]);
      if(reveal){
        const ok=equal(target,actual);
        feedback(u,ok,ok?`Perfect mirror pattern. One punch crossed ${actual.length} layers.`:
          actual.length<target.length?'You need more layers. Fold the packet again.':
          actual.length>target.length?'Too many layers. Flatten the sheet and try fewer folds.':
          'The count matches. Compare the positions, then change the punch square or the direction of the folds.');
      }
    });

  const flowers=[[6,0],[8,20],[5,30],[9,10],[10,25],[12,5]];
  const flowerCard=i=>({i,n:4,angle:0,check:'',play:'',t:1});
  story('patterns','The lantern press',
    'Fit the petals to the gold guide stars. Turn the first petal clockwise from the top, then watch your stamp repeat.',
    flowerCard,(s,u)=>{
      const [count,start]=flowers[s.i],id=key(s.n,s.angle);
      const filled=id===s.play?ceil(s.t*s.n):s.n;
      const center=[94,84],to=(angle,r)=>point(...center,r,angle*PI/180-PI/2);
      const outline=circle(...center,70,ink,line,1.5)+circle(...center,45,ink,line,1.5);
      const print=times(filled,i=>{
        const angle=s.angle+360*i/s.n;
        const petal=`M94 84 Q69 39 94 25 Q119 39 94 84Z`;
        return `<g transform="rotate(${angle} 94 84)">`+path(petal,i?blue:mint,1.6,i?'#23445e':'#256668')+
          bar(94,79,94,34,i?blue:mint,1.2)+circle(94,25,4.6,i?blue:mint)+'</g>';
      });
      const marks=times(count,i=>star(...to(start+360*i/count,59),5,gold));
      const info=text(247,28,'Target',gold)+text(247,49,count+' petals',gold,16)+
        text(247,79,'Start angle',ice)+text(247,101,start+'°',mint,18)+
        text(247,131,'Your spacing',blue)+text(247,151,round(3600/s.n)/10+'°',blue,15);
      u.draw(outline+bar(94,14,94,84,line,1.6)+print+marks+circle(...center,11,gold)+star(...center,7,ink)+info,
        `Gold pattern of ${count} petals at ${start} degrees from the top. The stamp has ${s.n} petals starting at ${s.angle} degrees.`);
      u.slider('n','Petals',3,12);
      u.slider('angle','First turn',0,90,5,'°');
      u.animate('Stamp the petals',t=>{s.t=t;s.play=id},1.8);
      u.buttons([['Check fit',()=>{s.check=id;s.t=1}],['New flower',()=>next(s,flowerCard,flowers.length)]]);
      if(s.check===id){
        const ok=count===s.n&&(s.angle-start)*count%360===0;
        feedback(u,ok,ok?`Every tip matches. A turn of ${360/count}° brings this design back onto itself.`:
          count!==s.n?'Try one petal for each gold star.':'The spacing matches. Rotate the first petal onto a star.');
      }
    });

  // Project every crossbar of the road along rays from one vanishing point.
  // The gold marks sit halfway up two reference rays.
  const roads=[[175,40],[125,65],[210,55],[145,30],[110,50],[190,75]];
  const roadCard=i=>({i,x:160,y:60,check:''});
  story('perspective','Road to the sky city',
    'Drag the vanishing point until each bright road edge passes through its gold marker. The two markers are halfway along the correct edges.',
    roadCard,(s,u)=>{
      const [a,b]=roads[s.i],test=key(s.x,s.y),bases=[26,294];
      const along=(x,t)=>[s.x+(x-s.x)*t,s.y+(162-s.y)*t];
      const skyline=times(18,i=>{
        const h=5+(i*11)%18,x=i*18,y=s.y-h;
        return box(x,y,17,h,floor,1)+box(x+3,y+2,3,3,line,0)+box(x+10,y+2,3,3,line,0);
      });
      const road=path(`M${s.x} ${s.y} L26 162 L294 162Z`,line,1,'#163956')+
        times(9,k=>bar(...along(26,1/(1+k*.42)),...along(294,1/(1+k*.42)),line,1.7))+
        times(5,k=>bar(s.x,s.y,26+k*67,162,k%4?line:mint,k%4?1.3:2.6));
      const lights=bases.map(x=>circle((x+a)/2,(b+162)/2,7,ink,gold,2)+star((x+a)/2,(b+162)/2,4,gold)).join('');
      u.draw(skyline+bar(5,s.y,315,s.y,blue,1.4)+road+lights+
        circle(s.x,s.y,9,ink,mint,2)+circle(s.x,s.y,3.6,mint)+box(6,s.y-19,62,17,ink,2)+text(37,s.y-6,'Horizon',blue,11),
        `Road edges start at 26 and 294, height 162. The gold stars are at ${(26+a)/2} and ${(294+a)/2}, height ${(b+162)/2}.`,
        (x,y)=>{s.x=clamp(round(x/5)*5,80,240);s.y=clamp(round(y/5)*5,20,80)});
      u.slider('x','Across',80,240,5);
      u.slider('y','Down from top',20,80,5);
      u.buttons([['Check edges',()=>{s.check=test}],['New road',()=>next(s,roadCard,roads.length)]]);
      if(s.check===test){
        const ok=s.x===a&&s.y===b;
        feedback(u,ok,ok?'Both edges pass through the stars and meet on the horizon. Every crossbar shrinks toward that same point.':
          s.y!==b?`Shift the horizon ${s.y>b?'up':'down'}. Each star should sit halfway between the horizon and the near edge.`:
          `The height is right. Move the meeting point ${s.x<a?'right':'left'} to center the edges on the stars.`);
      }
    });

  const lamps=[[3,4],[4,6],[5,8],[6,9],[6,8],[4,7]];
  const lampCard=i=>({i,end:5,t:1,play:0,test:0});
  story('rhythm','Orbit lamps',
    'Both lamps start at the top and advance one mark per step. Find the first later step when both are back at the top.',
    lampCard,(s,u)=>{
      const periods=lamps[s.i],step=s.play===s.end?s.t*s.end:s.end;
      const wheel=(x,n,c)=>{
        const pos=k=>point(x,74,44,tau*k/n-PI/2);
        const arrive=abs(step/n-round(step/n))<.025;
        return circle(x,74,44,floor,line,3)+times(n,i=>circle(...pos(i),4.4,ink,c,1.5))+
          star(...pos(0),10,arrive?gold:ice)+bar(x,74,...pos(step),c,2)+
          circle(...pos(step),7,arrive?gold:c,ink,1.4)+circle(x,74,17,ink,c)+text(x,79,n,c,16)+
          text(x,143,'Every '+n+' steps',c);
      };
      u.draw(wheel(83,periods[0],mint)+wheel(237,periods[1],blue)+
        text(160,66,'Step',ice,12)+text(160,85,Math.floor(step),gold,16),
        `The lamps return every ${periods[0]} and ${periods[1]} steps. Stop step ${s.end}.`);
      u.slider('end','Stop step',1,48);
      u.animate('Run from the start',t=>{s.play=s.end;s.t=t},min(7,s.end*.28+.6));
      u.buttons([['Test stop',()=>{s.test=s.end;s.t=1}],['New periods',()=>next(s,lampCard,lamps.length)]]);
      if(s.test===s.end){
        const both=t=>periods.every(n=>t%n===0);
        const ok=both(s.end)&&!array(s.end-1,i=>i+1).some(both);
        feedback(u,ok,ok?`First meeting. ${s.end} is ${s.end/periods[0]} full trips for one lamp and ${s.end/periods[1]} for the other.`:
          both(s.end)?'They meet here too. Try an earlier shared step.':'At least one lamp is away from the top. Look for a multiple of both periods.');
      }
    });

  const intervals=[['Octave',1,2,120],['Pure fifth',2,3,200],['Pure fourth',3,4,180],
    ['Major third',4,5,240],['Minor third',5,6,250]];
  const tuneCard=i=>({i,hz:intervals[i][3]+20,test:0});
  story('harmony','Wave window',
    'Tune the gold wave to the requested pure interval. Compare how many whole cycles fit in the same window. This is a silent model.',
    tuneCard,(s,u)=>{
      const [name,a,b,hz]=intervals[s.i],cycles=s.hz*a/hz;
      const wave=(y,n,c,val)=>{
        const curve='M'+array(201,k=>[84+1.1*k,y-17*sin(tau*n*k/200)].join(' ')).join('L');
        return bar(84,y,304,y,line,1)+times(Math.floor(n)+1,k=>bar(84+220*k/n,y-21,84+220*k/n,y+21,line,1))+
          path(curve,c,2.2)+circle(304,y-17*sin(tau*n),4,c)+text(42,y+4,val+' Hz',c,13);
      };
      u.draw(text(160,20,name+'  ·  '+b+' upper cycles for '+a+' lower',ice,14)+
        wave(60,cycles,gold,s.hz)+wave(117,a,mint,hz)+text(160,158,'Both waves start at the left edge',blue,12),
        `${name}. The gold wave should complete ${b} cycles while ${hz} hertz completes ${a}.`);
      u.slider('hz','Upper wave',hz+5,2*hz,5,' Hz');
      u.buttons([['Check ratio',()=>{s.test=s.hz}],['New interval',()=>next(s,tuneCard,intervals.length)]]);
      if(s.test===s.hz){
        const ok=s.hz*a===hz*b;
        feedback(u,ok,ok?`Both waves finish a full cycle together. ${hz} ÷ ${a} × ${b} = ${s.hz} Hz.`:
          `The gold wave completes ${cycles<b?'too few':'too many'} cycles. Divide the lower rate into ${a} parts, then take ${b} parts.`);
      }
    });


  const cols=5,rows=4,step=37,tiles=[[],[0,1,18,19],[0,4,11,17],[2,5,13,18],[1,4,6,13,15,18]];
  const tileCard=i=>({i,x:1,y:1,up:false,pieces:[],error:''});
  story('tiles','The mosaic workshop',
    'Cover every open square. Tap where a domino should start, extending right or down. Tap a placed domino to lift it. Leave the crossed-out gaps empty.',
    tileCard,(s,u)=>{
      const blocked=tiles[s.i],selected=(s.y-1)*cols+s.x-1;
      const open=i=>!blocked.includes(i)&&!s.pieces.some(pair=>pair.includes(i));
      const empty=array(rows*cols,i=>i).filter(open),light=empty.filter(k=>k%2===0).length;
      const pos=i=>[10+step*(i%cols),10+step*Math.floor(i/cols)];
      const place=i=>{
        s.error='';
        const old=s.pieces.findIndex(p=>p.includes(i));
        if(old>=0){s.pieces.splice(old,1);return}
        const j=i+(s.up?cols:1);
        if((!s.up&&i%cols===cols-1)||(s.up&&j>=rows*cols)){
          s.error='That domino reaches past the edge. Change its direction or start one square earlier.';
          return;
        }
        if(!open(i)||!open(j)){
          s.error='Both squares must be open. Tap a placed domino to take it back.';
          return;
        }
        s.pieces.push([i,j]);
      };
      const grid=times(rows*cols,i=>{
        const [x,y]=pos(i);
        return blocked.includes(i)?box(x+1,y+1,35,35,ink,4,line)+bar(x+10,y+10,x+27,y+27,line)+bar(x+10,y+27,x+27,y+10,line):
          box(x+1,y+1,35,35,i%2?floor:'#50678a',4);
      });
      const pieces=s.pieces.map(([i,j],k)=>{
        const [x,y]=pos(i),[a,b]=pos(j),c=[mint,gold,blue,rose][k%4];
        return box(x+2,y+2,a-x+33,b-y+33,c,8)+circle(x+18.5,y+18.5,5,ink)+
          circle(a+18.5,b+18.5,5,ink)+bar((x+a)/2+14,(y+b)/2+18.5,(x+a)/2+23,(y+b)/2+18.5,ink,2);
      }).join('');
      const [x,y]=pos(selected);
      u.draw(grid+pieces+box(x+2,y+2,33,33,'none',5,ice)+
        text(255,27,'Open cells',ice)+text(255,53,empty.length,mint,22)+
        text(255,81,light+' light',blue)+text(255,102,empty.length-light+' dark',blue)+
        text(255,142,s.up?'Down ↓':'Right →',gold,15),
        `Four rows, five columns. ${empty.length} open cells. Selected column ${s.x}, row ${s.y}. `+
        array(rows,i=>array(cols,j=>blocked.includes(i*cols+j)?'gap':open(i*cols+j)?'open':'filled').join(', ')).join('. '),
        (x,y)=>{
          const a=Math.floor((x-10)/step),b=Math.floor((y-10)/step);
          if(a<0||a>=cols||b<0||b>=rows)return;
          s.x=a+1;s.y=b+1;place(a+b*cols);
        },'tap');
      u.buttons([['Right',()=>{s.up=false;s.error=''},!s.up],['Down',()=>{s.up=true;s.error=''},s.up],
        ['Undo last',()=>{s.pieces.pop();s.error=''},null,!s.pieces.length]]);
      u.slider('x','Column',1,cols);
      u.slider('y','Row',1,rows);
      u.buttons([['Place or lift',()=>place(selected)],['New board',()=>next(s,tileCard,tiles.length)]]);
      if(!empty.length)u.note(`Mosaic complete. Each of the ${s.pieces.length} dominoes covers one light and one dark cell.`,'ok');
      else if(s.error)u.note(s.error,'try');
      else if(empty.some(i=>![i-cols,i+cols,i%cols?i-1:-1,i%cols<cols-1?i+1:-1].some(j=>empty.includes(j))))
        u.note('An open square has no free neighbor. Lift a nearby domino and turn it.','try');
    });

  const gems=[5,2,8,0,4,7,1,6,3];
  const gemCard=i=>({i,pans:Array(9).fill(0),stone:1,possible:array(9,j=>j),count:0,tip:null,win:false,error:''});
  story('balance','The heavier gem',
    'Find the heavy gem in two weighings. Tap a gem to cycle through left, right and bench. Compare equal numbers. The others all weigh the same.',
    gemCard,(s,u)=>{
      const left=s.pans.filter(v=>v===1).length,right=s.pans.filter(v=>v===2).length;
      const choose=(k,n)=>{
        if(s.win)return;
        s.stone=k+1;s.pans[k]=n;s.tip=null;s.error='';
      };
      const weigh=()=>{
        if(!left||left!==right){s.error='Put the same number on each pan, with some gems on both.';return}
        const pan=s.pans[gems[s.i]];
        s.tip=pan;s.count++;s.error='';
        s.possible=s.possible.filter(k=>s.pans[k]===pan);
      };
      const declare=()=>{
        if(s.possible.length!==1){s.error='Use the balance to narrow the suspects down to just one.';return}
        if(s.stone-1!==s.possible[0]){s.error='That gem has already been ruled out. Find the remaining candidate.';return}
        s.win=true;
      };
      const tilt=s.tip===1?1:s.tip===2?-1:0;
      const beam=path('M160 28 L147 50 L173 50Z',line,1,line)+bar(64,28+9*tilt,256,28-9*tilt,ice,3)+
        circle(160,28,5,gold)+times(2,i=>{
          const x=64+i*192,y=28+(1-i*2)*9*tilt,c=i?gold:mint;
          return path(`M${x-37} ${y+17} L${x} ${y} L${x+37} ${y+17}`,c,1.5)+bar(x-41,y+17,x+41,y+17,c,4)+
            text(x,14,(i?'Right · ':'Left · ')+(i?right:left),c);
        });
      const row=times(9,i=>{
        const x=31+32*i,c=s.possible.includes(i)?[blue,mint,gold][s.pans[i]]:line;
        return box(x-14,69,28,57,ink,7,s.stone===i+1?ice:line)+
          path(`M${x-11} 86 l5 -9 h12 l5 9 l-11 13Z`,c,1,c)+text(x,92,i+1,s.possible.includes(i)?ink:ice,12)+
          text(x,117,['·','L','R'][s.pans[i]],c,13);
      });
      u.draw(beam+row+text(160,151,`Suspects ${s.possible.length}  ·  Weighings ${s.count}`,ice),
        'Left pan '+left+', right pan '+right+'. Suspects '+s.possible.map(i=>i+1).join(', ')+'. '+
        s.pans.map((n,i)=>(i+1)+' '+['bench','left','right'][n]).join(', '),
        (x,y)=>{
          const k=round((x-31)/32);
          if(k>=0&&k<9&&y>=64&&y<=131)choose(k,(s.pans[k]+1)%3);
        },'tap');
      u.slider('stone','Gem',1,9);
      u.buttons(['Bench','Left','Right'].map((name,k)=>[name,()=>choose(s.stone-1,k),s.pans[s.stone-1]===k,s.win]));
      u.buttons([
        ['Weigh',weigh,null,s.win||s.tip!==null],
        ['Clear pans',()=>{s.pans.fill(0);s.tip=null;s.error=''},null,s.win],
        ['Name gem',declare,null,s.win],
        ['New case',()=>next(s,gemCard,gems.length)]
      ]);
      if(s.win)u.note(`Gem ${gems[s.i]+1} is heavier. ${s.count<=2?'Two weighings solved it.':'Next time try three groups of three, then three singles.'}`,'ok');
      else if(s.error)u.note(s.error,'try');
      else if(s.tip!==null)u.note(['Level. The heavy gem was on the bench.','The left pan sank. Look among its gems.','The right pan sank. Look among its gems.'][s.tip]+
        (s.possible.length===1?' Select the last bright gem and name it.':' Clear the pans to weigh again.'));
    });

  const mosaicSwaps=[[[0,5]],[[1,7],[2,3]],[[0,6],[2,5],[4,8]],[[2,6],[8,3],[7,0],[0,4]]];
  const swap=(a,i,j)=>{[a[i],a[j]]=[a[j],a[i]]};
  function mosaicCard(i){
    const board=[8,1,6,3,5,7,4,9,2].map(n=>n*(i+1)+i);
    for(const [a,b] of mosaicSwaps[i])swap(board,a,b);
    return {i,board,from:null,log:[]};
  }
  story('squares','Magic tile exchange',
    'Make all three rows, three columns and both long diagonals reach the gold total. Choose two number tiles to trade their places.',
    mosaicCard,(s,u)=>{
      const b=s.board,target=sum(b)/3;
      const rowSums=array(3,i=>sum(b.slice(i*3,i*3+3))),colSums=array(3,i=>b[i]+b[i+3]+b[i+6]);
      const diag=[b[0]+b[4]+b[8],b[2]+b[4]+b[6]],matched=[...rowSums,...colSums,...diag].filter(n=>n===target).length;
      const pick=i=>{
        if(s.from===null){s.from=i;return}
        if(i!==s.from){s.log.push([s.from,i]);swap(b,s.from,i)}
        s.from=null;
      };
      const count=(x,y,n)=>text(x,y,n,n===target?mint:rose,14);
      const board=times(9,k=>{
        const x=13+43*(k%3),y=9+43*Math.floor(k/3),is=s.from===k;
        return box(x,y,40,40,is?gold:floor,6,is?gold:line)+text(x+20,y+26,b[k],is?ink:ice,17);
      });
      u.draw(board+times(3,i=>count(164,36+i*43,rowSums[i])+count(33+43*i,156,colSums[i]))+
        text(247,23,'Target',gold)+text(247,51,target,gold,22)+text(247,80,'Diagonals',ice)+
        bar(207,94,221,108,blue)+count(239,106,diag[0])+bar(257,108,271,94,blue)+count(290,106,diag[1])+
        text(247,139,matched+' of 8 lines',matched===8?mint:ice),
        `Target ${target}. Tiles ${b.join(', ')}. Rows ${rowSums.join(', ')}. Columns ${colSums.join(', ')}. Diagonals ${diag.join(', ')}.`,
        (x,y)=>{
          const a=Math.floor((x-13)/43),c=Math.floor((y-9)/43);
          if(a>=0&&a<3&&c>=0&&c<3)pick(c*3+a);
        },'tap');
      u.buttons(b.map((n,k)=>[String(n),()=>pick(k),s.from===k]));
      u.buttons([
        ['Undo',()=>{swap(b,...s.log.pop());s.from=null},null,!s.log.length],
        ['Restart',()=>reset(s,mosaicCard)],['New square',()=>next(s,mosaicCard,mosaicSwaps.length)]
      ]);
      if(matched===8)u.note(`Every line makes ${target}. Opposite partners always sum to ${target-b[4]}.`,'ok');
      else if(s.from!==null)u.note('Trade '+b[s.from]+' with another tile, or choose it again to cancel.');
      else if(s.log.length)u.note(`${matched} of eight lines match. Look for a line that is too high and one that is too low.`,'try');
    });


  // The topmost disk of each peg is its first entry in the disk-to-peg list.
  // A breadth-first search on at most 3^5 states suggests one legal move
  // toward the goal, even if the player has already taken a detour.
  const pegNames=['A','B','C'];
  const towerCard=i=>({i,pins:Array(i+3).fill(0),held:null,log:[],message:'',error:false});
  function allowed(pins,from,to){
    const disk=pins.indexOf(from),base=pins.indexOf(to);
    return from!==to&&disk>=0&&(base<0||base>disk);
  }
  function hint(pins){
    const seen=new Set([pins.join('')]),q=[[pins,null]];
    for(let head=0;head<q.length;head++){
      const [board,start]=q[head];
      if(board.every(n=>n===2))return start;
      for(let i=0;i<3;i++)for(let j=0;j<3;j++){
        if(!allowed(board,i,j))continue;
        const child=board.slice();child[board.indexOf(i)]=j;
        const id=child.join('');
        if(seen.has(id))continue;
        seen.add(id);q.push([child,start||[i,j]]);
      }
    }
  }
  story('towers','Three-peg relay',
    'Move the whole stack to C. Pick a peg, then a destination. Only the top disk moves. A larger disk can never go on a smaller one.',
    towerCard,(s,u)=>{
      const n=s.pins.length,done=s.pins.every(k=>k===2),best=2**n-1;
      const move=to=>{
        s.message='';s.error=false;
        if(s.held===to){s.held=null;return}
        if(s.held===null){
          if(s.pins.includes(to))s.held=to;
          else{s.message='That peg is empty. Pick up a disk first.';s.error=true}
          return;
        }
        if(!allowed(s.pins,s.held,to)){
          s.message='A smaller disk blocks that peg. Try another peg or select your first peg again.';s.error=true;return;
        }
        const disk=s.pins.indexOf(s.held);
        s.log.push([disk,s.held]);s.pins[disk]=to;s.held=null;
      };
      const count=s.log.length;
      const pegs=times(3,j=>{
        const x=58+102*j,selected=s.held===j,accent=selected?mint:j===2?gold:line;
        const tower=s.pins.map((peg,i)=>peg===j?i:-1).filter(i=>i>=0);
        return box(x-46,31,92,122,selected?floor:ink,8,accent)+
          box(x-3,52,6,75,line)+box(x-40,124,80,5,accent)+text(x,146,pegNames[j],selected?mint:j===2?gold:ice,14)+
          tower.map((k,index)=>{
            const is=selected&&index===0,w=32+11*k,y=is?38:125-(tower.length-index)*15,c=[mint,gold,blue,rose,'#c7a7ff'][k];
            return box(x-w/2,y,w,14,c,6)+bar(x-w/2+7,y+2,x+w/2-7,y+2,ice,1)+text(x,y+11,k+1,ink,11);
          }).join('');
      });
      const config=pegNames.map((t,j)=>t+' '+(s.pins.flatMap((p,k)=>p===j?[k+1]:[]).join(' then ')||'empty')).join('. ');
      u.draw(text(77,19,`Moves ${count}`,ice)+text(242,19,`Best ${best}`,gold)+pegs,
        `Top to bottom. ${config}. ${s.held===null?'Choose a peg.':pegNames[s.held]+' selected.'}`,
        (x,y)=>{if(y>28&&!done)move(clamp(round((x-58)/102),0,2))},'tap');
      u.buttons(pegNames.map((a,k)=>['Peg '+a,()=>move(k),s.held===k,done]));
      u.buttons([
        ['Undo',()=>{const [disk,peg]=s.log.pop();s.pins[disk]=peg;s.held=null;s.message='';s.error=false},null,!count],
        ['Hint',()=>{
          const [from,to]=hint(s.pins);
          s.held=from;s.error=false;
          s.message=`Try moving disk ${s.pins.indexOf(from)+1} from ${pegNames[from]} to ${pegNames[to]}.`;
        },null,done],
        ['Restart',()=>reset(s,towerCard)],['Try '+(3+(s.i+1)%3)+' disks',()=>next(s,towerCard,3)]
      ]);
      if(done)u.note(count===best?`Shortest solution. ${best} moves, with the largest disk moving on turn ${(best+1)/2}.`:
        `Tower delivered in ${count} moves. Try a shorter run by clearing the top ${n-1} to peg B first.`,'ok');
      else if(s.message)u.note(s.message,s.error?'try':'');
      else u.read(s.held===null?'Pick a peg to lift its top disk.':'Choose a destination, or choose '+pegNames[s.held]+' again to put it back.');
    });

  // Start each round in a winnable position for the player. The opponent
  // plays optimally when it can, otherwise varies its reply by pile size.
  const games=[[11,3,false],[15,3,true],[17,4,false],[19,4,true],[23,5,false],[21,5,true]];
  const gameCard=i=>({i,remaining:games[i][0],last:0,cpu:0,won:null,turns:0});
  story('matches','Outplay the keeper',
    'Take turns removing sticks. Read the last-stick rule before your first move. The keeper replies as soon as you play.',
    gameCard,(s,u)=>{
      const [start,cap,lose]=games[s.i],group=cap+1,reserve=lose?1:0;
      const play=n=>{
        s.turns++;s.remaining-=n;s.last=n;s.cpu=0;
        if(!s.remaining){s.won=!lose;return}
        const target=(s.remaining-reserve)%group;
        s.cpu=target||1+(s.remaining+s.turns)%min(cap,s.remaining);
        s.remaining-=s.cpu;
        if(!s.remaining)s.won=lose;
      };
      const lineCount=ceil(start/2);
      const pile=times(start,i=>{
        const row=Math.floor(i/lineCount),x=160+21*(i%lineCount-(lineCount-1)/2),y=41+42*row;
        const gone=i>=s.remaining,c=gone?line:gold;
        return bar(x,y+3,x,y+29,c,gone?2:4)+circle(x,y+2,4,gone?line:rose);
      });
      const rule=lose?'Last stick loses':'Last stick wins';
      u.draw(text(86,21,rule,lose?rose:mint,15)+text(243,21,'Take 1 to '+cap,ice)+pile+
        box(35,125,250,32,floor,9)+text(160,146,s.remaining+' left   ·   '+s.turns+' turns played',gold,14),
        `${rule}. ${s.remaining} sticks left. Each player takes one to ${cap}.`);
      u.buttons(array(cap,k=>['Take '+(k+1),()=>play(k+1),null,s.won!==null||s.remaining<=k]));
      u.buttons([['Replay',()=>reset(s,gameCard)],['New rule',()=>next(s,gameCard,games.length)]]);
      if(s.last)u.read(`You took ${s.last}. `+(s.cpu?`The keeper took ${s.cpu}.`:'The pile is empty.'));
      if(s.won!==null)feedback(u,s.won,s.won?
        `You win. ${lose?'The keeper had to take the final stick.':'The final stick was yours.'} You kept control with groups of ${group}.`:
        `The keeper wins. Replay and aim to leave ${lose?'one stick plus ':''}complete groups of ${group} after each move.`);
      else if(s.last)u.note(`Your turn. ${rule}. Try grouping the remaining sticks in sets of ${group}.`);
    });

})(window.MCDiscovery);
