/* Hands-on worktables and puzzles. Every card is independent of the save. */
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
  const next=(s,init,total)=>Object.assign(s,init((s.i+1)%total));
  const reset=(s,init)=>Object.assign(s,init(s.i));
  const story=(id,title,goal,init,render)=>D.add(id,{title,goal,init:()=>init(0),render});


  const allotments=[[6,4],[8,3],[7,6],[10,5],[9,4],[11,3]];
  const allotment=i=>({i,w:4,h:2,check:''});
  story('garden','A plot for the club',
    'Drag the gold corner or adjust the sides. Make one rectangular bed with exactly the requested area and edging. Each square is one square meter.',
    allotment,(s,u)=>{
      const [w,h]=allotments[s.i],area=w*h,around=2*(w+h),now=s.w*s.h,edge=2*(s.w+s.h);
      const id=key(s.w,s.h),x=40,y=28,k=20;
      const bed=times(66,i=>{
        const a=i%11,b=Math.floor(i/11),tile=a<s.w&&b<s.h;
        return box(x+a*k,y+b*k,k-1,k-1,tile?'#18574b':floor,2,tile?'#298477':line)+
          (tile?path(`M${x+a*k+6} ${y+b*k+12}q-3 -9 7 -7q1 7 -7 7Z`,mint,1,mint):'');
      });
      u.draw(text(151,18,`Goal  ·  ${area} m²  ·  ${around} m edging`,gold,14)+bed+
        box(x,y,s.w*k,s.h*k,'none',2,gold)+circle(x+s.w*k,y+s.h*k,8,gold,ice,2)+
        text(284,52,s.w+' m',mint)+text(284,73,'wide',ice,12)+text(284,103,s.h+' m',mint)+text(284,124,'long',ice,12),
        `Make an area of ${area} square meters with ${around} meters of edging. Now ${s.w} by ${s.h}.`,
        (a,b)=>{s.w=clamp(round((a-x)/k),1,11);s.h=clamp(round((b-y)/k),1,6)});
      u.slider('w','Width',1,11,1,' m');
      u.slider('h','Length',1,6,1,' m');
      u.read(`Your plot uses ${now} m² of ground and ${edge} m of edging.`);
      u.buttons([['Check plot',()=>{s.check=id}],['New plot',()=>next(s,allotment,allotments.length)]]);
      if(id===s.check){
        const ok=area===now&&around===edge;
        feedback(u,ok,ok?`The bed fits. ${s.w} × ${s.h} gives the area and twice the sum gives the edging.`:
          now===area?'Right area. To reduce edging, try side lengths closer together. To increase edging, spread them apart.':
          edge===around?'Right edging. Move one side out a square and the other in. Watch the area change.':
          `You need ${abs(area-now)} m² ${now<area?'more':'less'} ground. Try another width and check its factors.`);
      }
    });

  // Rows are complete, but their orientation may differ. Try every possible
  // number of upright rows and fill the rest with turned rows.
  const fabric=[[15,11,3,4],[15,13,3,5],[16,13,4,5],[15,14,4,6],[15,15,3,6],[16,14,4,5]];
  const cutCard=i=>({i,rows:[],check:''});
  story('tailor','Patchwork challenge',
    'Cut as many patches as possible. Fill each new row with whole patches. You may turn the next row sideways, but you cannot mix directions inside one row.',
    cutCard,(s,u)=>{
      const [w,h,a,b]=fabric[s.i],k=min(172/w,137/h),x=10,y=14;
      const across=Math.floor(w/a),turned=Math.floor(w/b),best=max(...array(Math.floor(h/b)+1,i=>i*across+Math.floor((h-i*b)/a)*turned));
      let used=0,count=0;
      const cloth=box(x,y,w*k,h*k,floor,2,ice)+s.rows.map(turn=>{
        const width=turn?b:a,height=turn?a:b,n=Math.floor(w/width),color=turn?gold:mint;
        const pieces=times(n,i=>{
          const left=x+k*i*width,top=y+used*k;
          return box(left+1,top+1,width*k-2,height*k-2,color,3)+
            bar(left+k*width*.3,top+k*height*.32,left+k*width*.7,top+k*height*.68,ink,2);
        });
        used+=height;count+=n;
        return pieces;
      }).join('');
      const samples=s.rows.length?'':text(x+w*k/2,y+20,'Patch shapes',ice,13)+times(2,i=>{
        const cx=x+w*k*(.25+.5*i),cy=y+h*k*.49,width=(i?b:a)*k,height=(i?a:b)*k,color=i?gold:mint;
        return '<g stroke-dasharray="4 3">'+box(cx-width/2,cy-height/2,width,height,ink,3,color)+'</g>'+
          bar(cx-width*.19,cy-height*.18,cx+width*.19,cy+height*.18,color,2)+text(cx,y+h*k-12,i?'Turned':'Upright',color,12);
      });
      const id=key('rows',...s.rows);
      u.draw(cloth+samples+text(250,28,`Cloth ${w} × ${h}`,ice,14)+text(250,54,`Patch ${a} × ${b}`,mint,14)+
        text(250,88,`${count} cut`,ice,16)+text(250,112,`Height left ${h-used}`,blue,12)+text(250,144,'Target '+best,gold,15),
        `Cloth ${w} wide by ${h} high. A patch is ${a} by ${b}. Target ${best}. Cut ${count}. Height left ${h-used}.`);
      u.read(`Upright gives ${across} patches in ${b} units of height. Turned gives ${turned} in ${a}.`);
      u.buttons([['Upright row',()=>s.rows.push(0),null,used+b>h],['Turned row',()=>s.rows.push(1),null,used+a>h]]);
      u.buttons([['Undo',()=>s.rows.pop(),null,!s.rows.length],['Check cut',()=>{s.check=id}],['New cloth',()=>next(s,cutCard,fabric.length)]]);
      if(s.check===id)feedback(u,count===best,count===best?`All ${best} fit. Combining orientations uses the leftover width or height.`:
        used+a<=h?'There is room for another row. Compare both orientations.':
        'No more rows fit. Undo a row and try a different mix of row heights.');
    });

  const orders=[[2,1,1,3,3,2],[3,1,1,2,2,5],[2,3,3,1,4,2],[1,2,3,2,5,3],[3,1,2,3,4,4],[2,3,1,2,6,1]];
  const packCard=i=>({i,small:1,large:1,check:''});
  story('pantry','Clear the shelf',
    'Pack teal and gold hampers. Use every jar and tin on the shelf. Each recipe stays fixed.',
    packCard,(s,u)=>{
      const [a,b,c,d,m,n]=orders[s.i],jars=a*m+c*n,tins=b*m+d*n;
      const j=a*s.small+c*s.large,t=b*s.small+d*s.large,id=key(j,t);
      const recipe=(j,t)=>j+(j===1?' jar':' jars')+' + '+t+(t===1?' tin':' tins');
      const barRow=(y,name,need,used)=>{
        const scale=216/max(need,used,1);
        return text(36,y+4,name)+box(78,y-8,216,16,floor)+box(78,y-8,scale*used,16,used>need?rose:mint)+
          bar(78+scale*need,y-12,78+scale*need,y+11,gold,3)+text(184,y+31,`${used} packed   ·   ${need} available`,ice,13);
      };
      u.draw(text(81,20,'Teal hamper',mint,14)+text(238,20,'Gold hamper',gold,14)+
        text(81,41,recipe(a,b))+text(238,41,recipe(c,d))+
        barRow(72,'Jars',jars,j)+barRow(125,'Tins',tins,t),
        `Teal uses ${recipe(a,b).replace('+','and')}. Gold uses ${recipe(c,d).replace('+','and')}. ${j} of ${jars} jars, ${t} of ${tins} tins packed.`);
      u.slider('small','Teal hampers',0,8);
      u.slider('large','Gold hampers',0,8);
      u.buttons([['Check shelf',()=>{s.check=id}],['New shelf',()=>next(s,packCard,orders.length)]]);
      const delta=(name,actual,goal)=>{
        if(actual===goal)return 'All '+name+' fit.';
        const count=abs(actual-goal);
        return (actual>goal?'Remove ':'Add ')+count+' '+(count===1?name.slice(0,-1):name)+'.';
      };
      if(id===s.check)feedback(u,jars===j&&tins===t,jars===j&&tins===t?
        `${s.small} teal and ${s.large} gold use every item. Each shelf total is the sum from both recipes.`:
        delta('jars',j,jars)+' '+delta('tins',t,tins)+' Trade one hamper at a time and compare both bars.');
    });


  const walls=[[3,20,6],[4,14,8],[5,18,5],[2,32,12],[4,21,4],[3,26,9]];
  const hangCard=i=>({i,gap:1,left:2,check:''});
  story('home','The gallery wall',
    'Drag the row or adjust the sliders. Make the two end margins equal, each twice the gap between pictures. The pictures must stay on the wall.',
    hangCard,(s,u)=>{
      const [n,width,target]=walls[s.i],free=(n+3)*target,w=n*width+free;
      const scale=294/w,right=free-(n-1)*s.gap-s.left,id=key(s.gap,s.left);
      const maxLeft=free-(n-1)*s.gap;
      const row=times(n,i=>{
        const x=13+(s.left+i*(width+s.gap))*scale,color=[blue,mint,gold][i%3];
        return box(x,44,width*scale,70,floor,3,color)+star(x+width*scale/2,78,min(15,width*scale*.33),color);
      });
      u.draw(text(160,20,`Wall ${w} cm   ·   ${n} pictures at ${width} cm each`,ice,14)+
        box(13,34,294,91,ink,4,line)+row+
        bar(13,132,13+s.left*scale,132,mint,4)+bar(307-right*scale,132,307,132,gold,4)+
        text(61,156,`Left ${s.left} cm`,mint)+text(160,156,`Gap ${s.gap} cm`)+text(259,156,`Right ${right} cm`,gold),
        `A ${w} centimeter wall with ${n} pictures each ${width} wide. The left margin is ${s.left}, inner gaps are ${s.gap} and right margin is ${right}.`,
        x=>{s.left=clamp(round((x-13)/scale),0,maxLeft)});
      u.slider('left','Left margin',0,maxLeft,1,' cm');
      u.slider('gap','Inside gap',0,Math.floor((free-s.left)/(n-1)),1,' cm');
      u.buttons([['Check spacing',()=>{s.check=id}],['New wall',()=>next(s,hangCard,walls.length)]]);
      if(id===s.check){
        const ok=s.left===right&&right===2*s.gap;
        feedback(u,ok,ok?`Both margins measure ${right} cm, twice the ${s.gap} cm gap. The empty space splits into ${n+3} gap lengths.`:
          s.left!==right?`Slide the row ${s.left>right?'left':'right'} to center it. If the midpoint falls between marks, try changing the gap.`:
          'You found the center. Think of each outside margin as two inside gaps. How many gap lengths fit in the empty space?');
      }
    });

  const projects=[[9,8,7,6,4],[12,11,8,7,5],[14,11,10,8,6],[8,6,5,4,3],[19,12,11,9,7],[13,10,9,8,7]];
  const jobs=i=>({i,teams:[0,0,0,0,0],t:1,read:'',check:''});
  story('schedule','Beat the late shift',
    'Tap a job to move it between two crews. They start together and each handles one job at a time. Find the earliest finish without splitting any job.',
    jobs,(s,u)=>{
      const durations=projects[s.i],total=sum(durations),id=key(...s.teams),scale=266/total;
      const first=sum(durations.filter((_,i)=>!s.teams[i])),second=total-first,finish=max(first,second);
      const possible=array(32,mask=>sum(durations.filter((_,i)=>mask&(1<<i))));
      const best=min(...possible.map(a=>max(a,total-a)));
      const swap=i=>{s.teams[i]=1-s.teams[i];s.t=1;s.read=''};
      const name=i=>String.fromCharCode(65+i),color=t=>t?gold:mint;
      const tiles=times(durations.length,i=>box(8+i*61,8,58,42,floor,7,color(s.teams[i]))+
        text(37+i*61,24,name(i),color(s.teams[i]),14)+text(37+i*61,42,durations[i]+' min',ice,12));
      const lanes=times(2,t=>{
        const y=67+t*36;
        let cursor=0;
        return text(20,y+17,t?'B':'A',color(t),15)+box(36,y,266,25,ink,3,line)+
          times(durations.length,i=>{
            if(s.teams[i]!==t)return '';
            const x=36+scale*cursor,w=durations[i]*scale;
            cursor+=durations[i];
            return box(x,y,w-1,25,color(t))+text(x+w/2,y+17,name(i),ink,13);
          });
      });
      const now=s.read===id?s.t*finish:finish;
      const details=durations.map((d,i)=>`${name(i)}, ${d} minutes with crew ${s.teams[i]?'B':'A'}`).join('. ');
      u.draw(tiles+lanes+bar(36+scale*now,60,36+scale*now,132,ice,2)+
        text(160,154,`Crew A ${first} min   ·   Crew B ${second} min`,ice,14),
        details+`. Crew A has ${first} minutes and B has ${second}.`,(x,y)=>{
          const i=Math.floor((x-8)/61);
          if(y>=8&&y<=50&&i>=0&&i<5)swap(i);
        },'tap');
      u.buttons(durations.map((_,i)=>[name(i)+' → '+(s.teams[i]?'A':'B'),()=>swap(i)]));
      u.animate('Run shifts',t=>{s.t=t;s.read=id},2.4);
      u.buttons([['Check finish',()=>{s.check=id}],['New jobs',()=>next(s,jobs,projects.length)]]);
      if(id===s.check)feedback(u,finish===best,finish===best?
        `Both crews finish by minute ${finish}. ${finish===ceil(total/2)?'Half the total, rounded up, is the quickest two crews could finish.':'No group of whole jobs gets closer to half the workload.'}`:
        `The later crew finishes at minute ${finish}. Aim for two groups close to half of ${total} minutes. You can trade jobs in both directions.`);
    });


  const clues=[
    [[12,19,15],'Jo wears an even number. Pip has a lower number than Fox.',(p,f,j)=>j%2===0&&p<f,'Only one tag is even. Give it to Jo first.'],
    [[7,16,11],'Pip has the highest number. Fox has a lower number than Jo.',(p,f,j)=>p>j&&j>f,'After placing the highest tag on Pip, compare the other two.'],
    [[9,13,4],'Fox has exactly five more than Jo.',(p,f,j)=>f===j+5,'Find a pair with a difference of five. Give Fox the larger one.'],
    [[14,5,9],'Pip and Jo total nineteen. Pip has the smaller of their two tags.',(p,f,j)=>p+j===19&&p<j,'Set aside a pair that totals nineteen. Fox wears the remaining tag.'],
    [[14,12,7],'Jo has a higher tag than Fox, but a lower one than Pip.',(p,f,j)=>p>j&&j>f,'Place the tags in increasing order from Fox to Jo to Pip.'],
    [[11,19,8],'Fox and Pip total twenty-seven. The even number belongs to Pip.',(p,f)=>p+f===27&&p%2===0,'Give the even number to Pip, then find its partner for twenty-seven.']
  ];
  const tagCard=i=>({i,tags:[...clues[i][0]],check:'',history:[]});
  story('kennel','The collar mix-up',
    'Trade tags between pairs of dogs until all the clues hold. Use every tag once.',
    tagCard,(s,u)=>{
      const [,clue,works,tip]=clues[s.i],names=['Pip','Fox','Jo'],id=key(...s.tags);
      const swap=(a,b)=>{s.history.push([...s.tags]);[s.tags[a],s.tags[b]]=[s.tags[b],s.tags[a]]};
      const portraits=times(3,i=>{
        const fill=[gold,ice,'#d89972'][i],trim=[mint,blue,gold][i],x=58+102*i;
        return text(x,21,names[i],trim,15)+
          box(x-23,89,46,38,fill,12)+circle(x,68,31,fill)+
          times(2,j=>{
            const k=j?1:-1;
            return path(`M${x+k*19} 43q${k*23} -5 ${k*18} 33q-2 7 ${-k*15} -2Z`,'#795447',1,'#795447')+
              circle(x+k*11,63,3.2,ink)+circle(x+k*11-1,62,.8,ice);
          })+
          circle(x,80,12,'#f8d7b1')+circle(x,75,5,ink)+path(`M${x-5} 83q5 5 10 0`,ink,1.5)+
          box(x-26,100,52,8,trim)+circle(x,128,21,ink,trim,2)+text(x,134,s.tags[i],ice,18);
      });
      u.draw(portraits,names.map((name,i)=>name+' has tag '+s.tags[i]).join('. ')+'.');
      u.read(clue);
      u.buttons([['Pip ↔ Fox',()=>swap(0,1)],['Fox ↔ Jo',()=>swap(1,2)],['Pip ↔ Jo',()=>swap(0,2)]]);
      u.buttons([['Undo',()=>{s.tags=s.history.pop()},null,!s.history.length],['Check tags',()=>{s.check=id}],['New clue',()=>next(s,tagCard,clues.length)]]);
      if(s.check===id)feedback(u,works(...s.tags),works(...s.tags)?'All clues fit. Each dog has a different tag.':tip);
    });

  const mazes=[
    ['S..#..E','.#.#.#.','.#...#.','.###.#.','...K...'],
    ['S#...#E','.#.#.#.','...#...','##.#.##','K..#...'],
    ['S..#..E','##.#.##','K..#...','.#.###.','.#.....'],
    ['S....#K','.###.#.','..#....','.#..##.','..#...E'],
    ['S#....E','...###.','##..K#.','...#.#.','.#.....']
  ].map(rows=>rows.join(''));
  const directions=[['Up',0,-1],['Left',-1,0],['Right',1,0],['Down',0,1]];
  function adjacent(from,dx,dy){
    const x=from%7+dx,y=Math.floor(from/7)+dy;
    return x<0||x>=7||y<0||y>=5?-1:x+7*y;
  }
  // The same junction with and without the key represents two different states.
  function quickest(map){
    const todo=[[0,false,0]],visited=new Set();
    for(const [at,got,steps] of todo){
      const state=key(at,got);
      if(visited.has(state))continue;
      visited.add(state);
      if(map[at]==='E')return steps;
      for(const [,x,y] of directions){
        const n=adjacent(at,x,y);
        if(n!==-1&&map[n]!=='#'&&(map[n]!=='E'||got))todo.push([n,got||map[n]==='K',steps+1]);
      }
    }
  }
  const mazeCard=i=>({i,path:[0],warn:'',best:quickest(mazes[i])});
  story('mazes','The star key',
    'Move the white explorer one square at a time. Pick up the gold star before entering the exit marked E. Try to match the shortest trip.',
    mazeCard,(s,u)=>{
      const map=mazes[s.i],at=s.path.at(-1),won=map[at]==='E',got=s.path.includes(map.indexOf('K')),steps=s.path.length-1;
      const move=n=>{
        if(won)return;
        if(!directions.some(([,x,y])=>adjacent(at,x,y)===n)||n<0||map[n]==='#')s.warn='Choose a neighboring open square, straight across or up and down.';
        else if(map[n]==='E'&&!got)s.warn='The exit needs the star. Find it and return here.';
        else{s.path.push(n);s.warn=''}
      };
      const x=n=>6+30*(n%7),y=n=>9+30*Math.floor(n/7);
      const cells=times(35,i=>{
        const c=map[i],entry=c==='E',m=s.path.includes(i);
        return box(x(i),y(i),28,28,c==='#'?'#385575':m?'#18584f':ink,3,entry?gold:line)+
          (c==='K'&&!got?star(x(i)+14,y(i)+14,11):entry?text(x(i)+14,y(i)+19,'E',gold,14):m?circle(x(i)+14,y(i)+14,2,mint):'');
      });
      const explorer=circle(x(at)+14,y(at)+14,10,ice,mint)+circle(x(at)+16,y(at)+13,5,ink);
      const aside=text(266,29,got?'Star found':'Find star',gold)+text(266,69,steps,ice,22)+
        text(266,88,'steps',blue)+text(266,125,'Shortest',mint)+text(266,146,s.best,ice,16);
      const options=directions.filter(([,x,y])=>{
        const c=map[adjacent(at,x,y)];
        return c&&c!=='#'&&(c!=='E'||got);
      }).map(([name])=>name);
      const where=i=>`column ${i%7+1}, row ${Math.floor(i/7)+1}`;
      const paths=won?'Exit reached.':`You can move ${options.join(', ')}.`;
      u.draw(cells+explorer+aside,
        `You are in ${where(at)}. ${got?'Star collected.':'Star in '+where(map.indexOf('K'))+'.'} Exit in ${where(map.indexOf('E'))}. ${paths}`,
        (a,b)=>{
          const x=Math.floor((a-6)/30),y=Math.floor((b-9)/30);
          if(x>=0&&x<7&&y>=0&&y<5)move(x+7*y);
        },'tap');
      u.read(`${steps} ${steps===1?'step':'steps'}. Shortest trip ${s.best}. ${got?'You have the star.':'Find the star.'} ${paths}`);
      u.buttons(directions.map(([name,x,y])=>[name,()=>move(adjacent(at,x,y)),null,won]));
      u.buttons([['Undo',()=>{s.path.pop();s.warn=''},null,!steps],['Restart',()=>reset(s,mazeCard)],['New maze',()=>next(s,mazeCard,mazes.length)]]);
      if(won)feedback(u,true,steps===s.best?'You found a shortest route. You collected the star before reaching the exit.':
        `You made it! Try trimming ${steps-s.best} steps by comparing paths to and from the star.`);
      else if(s.warn)feedback(u,false,s.warn);
    });


  // Each card starts forward. Bounce only for steps left within that card.
  const decks=[[[2,3,7],10],[[5,6,8],7],[[4,7,9],8],[[3,5,9],9],[[3,6,10],11],[[2,4,11],9]];
  const bounceCard=i=>({i,queue:[],t:1,played:''});
  function trip(cards){
    const track=[4];
    for(const value of cards){
      let d=1;
      for(let i=0;i<value;i++){
        if(track.at(-1)===12)d=-1;
        track.push(track.at(-1)+d);
      }
    }
    return track;
  }
  story('moves','Bounce to the star',
    'Start on four. Use each card once in any order. Each new card moves toward twelve, then bounces back with its extra steps. Finish on the star.',
    bounceCard,(s,u)=>{
      const [cards,goal]=decks[s.i],track=trip(s.queue),id=key(...s.queue),end=s.played===id?s.t:1;
      const n=track[round(end*(track.length-1))],final=track.at(-1),used=s.queue.length;
      const pos=i=>[32+51*(i<=6?i-1:12-i),i<=6?48:105];
      const loop=path('M'+array(12,i=>pos(i+1).join(' ')).join('L'),line,7);
      const squares=times(12,i=>{
        const [x,y]=pos(i+1),hit=i+1===goal;
        return (hit?star(x,y,27):circle(x,y,19,ink,line,2))+
          (n===i+1?circle(x,y,14,mint):'')+text(x,y+5,i+1,n===i+1||hit?ink:ice,15);
      });
      const queue=used?s.queue.map(x=>'+'+x).join('    '):'Choose a card';
      u.draw(loop+squares+text(160,15,`Start 4   ·   Goal ${goal}`,gold,14)+text(160,156,queue,mint,15),
        `Start at four and end on ${goal}. Current position ${n}. ${queue}.`);
      u.buttons(cards.map(x=>['Move '+x,()=>{s.queue.push(x);s.t=1},null,s.queue.includes(x)]));
      u.animate('Watch moves',t=>{s.played=id;s.t=t},max(1,track.length*.13));
      u.buttons([['Undo',()=>{s.queue.pop();s.t=1},null,!used],['New cards',()=>next(s,bounceCard,decks.length)]]);
      if(used===3&&end===1)feedback(u,final===goal,final===goal?
        `You landed on ${goal}. The card order changes how much of each jump goes backward.`:
        `You landed on ${final}. Try another card last. Each new move heads toward twelve again.`);
    });

  const towerRows=[[2,5,7,3],[8,2,3,7],[1,6,4,10],[7,13,4,2],[9,2,11,6],[5,4,8,14]];
  const combine=xs=>xs.slice(1).map((x,i)=>x+xs[i]);
  function tiers(row){
    const a=combine(row),b=combine(a);
    return [row,a,b,combine(b)];
  }
  const stoneCard=i=>{
    const shuffle=[[2,3,0,1],[1,3,2,0],[3,2,1,0],[1,0,3,2],[0,2,3,1],[2,0,1,3]];
    return {i,row:shuffle[i].map(k=>towerRows[i][k]),t:1,check:'',run:'',undo:[]};
  };
  story('pyramids','Rebuild the steps',
    'Swap neighboring bottom stones. Each stone above is the sum of the two supporting it. Match both the gold top goal and the gold goal above the first pair.',
    stoneCard,(s,u)=>{
      const goals=tiers(towerRows[s.i]),rows=tiers(s.row),id=key(...s.row);
      const shown=s.run===id?Math.floor(3*s.t):3;
      const goal=goals[3][0],left=goals[1][0],done=rows[3][0]===goal&&rows[1][0]===left;
      const swap=i=>{
        s.undo.push([...s.row]);[s.row[i],s.row[i+1]]=[s.row[i+1],s.row[i]];s.t=1;
      };
      const blocks=times(4,j=>times(rows[j].length,i=>{
        const x=160+(i-(rows[j].length-1)/2)*68,y=146-35*j;
        const special=(j===1&&!i)||j===3;
        return box(x-31,y-14,62,29,j?'#1c3651':'#154943',5,special?gold:j?line:mint)+
          text(x,y+5,j<=shown?rows[j][i]:'·',special?gold:ice,15);
      }));
      u.draw(blocks+text(160,17,`Top ${goal}   ·   First pair ${left}`,gold,14),
        `Targets at the top ${goal} and above the first pair ${left}. Row values `+rows.map(r=>r.join(', ')).join('. ')+'.');
      u.read(`Your first pair makes ${rows[1][0]}. Your top is ${rows[3][0]}.`);
      u.buttons([['Swap left',()=>swap(0)],['Swap middle',()=>swap(1)],['Swap right',()=>swap(2)]]);
      u.animate('Build upward',t=>{s.run=id;s.t=t},1.85);
      u.buttons([['Undo',()=>{s.row=s.undo.pop();s.t=1},null,!s.undo.length],['Check stones',()=>{s.check=id;s.t=1}],['New stones',()=>next(s,stoneCard,towerRows.length)]]);
      if(id===s.check)feedback(u,done,done?'Both goals match. Each middle stone at the base counts three times toward the top.':
        rows[1][0]!==left?`Make the first two stones add to ${left}. Check the pair before changing the rest.`:
        `First pair correct. A larger number in the middle raises the top. A smaller one lowers it.`);
    });

  const lights=[[0,5],[2,3,4],[0,1,4,6],[1,5,6],[3,4,5],[0,2,7]];
  const lightCard=i=>({i,pressed:[]});
  const switchName=i=>(i<4?'Row ':'Col ')+(1+i%4);
  story('parity','Lights out at the gym',
    'Turn every light off. Each switch flips a whole row or column. A lamp at a crossing flips twice. A lit lamp has a white center.',
    lightCard,(s,u)=>{
      const actions=lights[s.i].concat(s.pressed);
      const on=array(16,i=>actions.filter(a=>a===Math.floor(i/4)||a===4+i%4).length%2);
      const left=sum(on),flip=i=>s.pressed.push(i);
      const grid=times(16,i=>{
        const x=50+(i%4)*33,y=45+Math.floor(i/4)*33;
        return box(x-15,y-15,30,30,on[i]?'#726132':floor,4,on[i]?gold:line)+
          circle(x,y,9,on[i]?gold:ink)+circle(x,y,4,on[i]?ice:line);
      });
      const switches=times(4,i=>text(50+i*33,21,i+1,blue,14)+text(18,50+i*33,i+1,mint,14));
      const labels=on.map((v,i)=>v?`row ${1+Math.floor(i/4)}, column ${1+i%4}`:'').filter(Boolean);
      u.draw(grid+switches+text(245,56,left,gold,23)+text(245,79,'lamps on',ice)+
        text(245,114,'Moves '+s.pressed.length,mint)+text(245,138,'Goal zero',blue),
        left?'Lights on at '+labels.join('. ')+'.':'All lights off.',
        (x,y)=>{
          if(x<32&&y>=29&&y<160)flip(Math.floor((y-29)/33));
          if(y<29&&x>=34&&x<166)flip(4+Math.floor((x-34)/33));
        },'tap');
      for(const group of [0,4])u.buttons(array(4,i=>[switchName(group+i),()=>flip(group+i),s.pressed.filter(p=>p===group+i).length%2===1]));
      u.buttons([['Undo',()=>s.pressed.pop(),null,!s.pressed.length],['New lights',()=>next(s,lightCard,lights.length)]]);
      if(s.pressed.length)feedback(u,!left,!left?'All dark. Pressing the same switches in any order has the same effect.':
        `There are ${left} lights on. Compare two rows. If they differ in every position, flipping one makes them match.`);
    });


  // Corner zero is at the top. Each side of the nth ring takes n steps.
  const rosettes=[[2,1,8,15],[5,2,4,9],[1,5,3,14],[4,3,1,2],[0,4,2,16],[3,2,10,5]];
  const ringCard=i=>({i,one:0,two:0,three:0,check:''});
  const hex=(x,y,r,c,edge)=>path('M'+array(6,i=>point(x,y,r,i*tau/6).join(' ')).join('L')+'Z',edge,1.7,c);
  function onRing(r,i){
    const sector=Math.floor(i/r),t=(i%r)/r;
    const corner=a=>point(89,84,r*22,(a/6-.25)*tau);
    const [x,y]=corner(sector),[u,v]=corner(sector+1);
    return [x+(u-x)*t,y+(v-y)*t];
  }
  story('mosaics','Spin the rosette',
    'Turn each ring clockwise until all three stars fill the gold outlines. Tap a tile or set a turn in steps. A full ring ends back at zero.',
    ringCard,(s,u)=>{
      const [direction,...offsets]=rosettes[s.i],keys=['one','two','three'],names=['Inner','Middle','Outer'];
      const id=key(s.one,s.two,s.three),tiles=[],current=[];
      const rings=times(3,k=>{
        const r=k+1,n=6*r,color=[mint,blue,rose][k],now=(offsets[k]+s[keys[k]])%n;
        current.push(now);
        return times(n,i=>{
          const [x,y]=onRing(r,i),target=i===direction*r;
          tiles.push({x,y,k,steps:(n+i-offsets[k])%n});
          return hex(x,y,11.4,now===i?color:target?'#624729':floor,target?gold:line)+
            (now===i?star(x,y,7.5,ink):circle(x,y,1.5,color));
        });
      });
      const legend=times(3,k=>{
        const color=[mint,blue,rose][k];
        return text(241,51+k*40,names[k]+' · '+(k+1)*6+' tiles',color,13)+
          text(241,68+k*40,'Star on '+current[k],ice,12);
      });
      const [x,y]=onRing(1,direction);
      const arrow=hex(89,84,11.5,ink,gold)+bar(89,84,89+(x-89)*.29,84+(y-84)*.29,gold,3);
      const label=`Count clockwise from zero at the top. Aim ${direction} of six corners clockwise. `+
        names.map((name,k)=>`${name} star is on ${current[k]} of ${(k+1)*6} tiles.`).join(' ');
      u.draw(rings+arrow+text(241,21,`Goal ${60*direction}°`,gold,16)+legend,label,(x,y)=>{
        const tile=tiles.find(t=>(t.x-x)**2+(t.y-y)**2<115);
        if(tile)s[keys[tile.k]]=tile.steps;
      },'tap');
      u.read(`Count from zero at the top to corner ${direction} clockwise. A side takes one inner step, two middle steps and three outer steps.`);
      keys.forEach((name,k)=>u.slider(name,names[k]+' turn',0,(k+1)*6-1));
      u.buttons([['Check stars',()=>{s.check=id}],['Reset',()=>reset(s,ringCard)],['New turn',()=>next(s,ringCard,rosettes.length)]]);
      if(id===s.check){
        const wrong=current.findIndex((position,k)=>position!==(k+1)*direction);
        feedback(u,wrong===-1,wrong===-1?
          'All three stars line up. The outer ring takes three times as many steps per side as the inner one.':
          `Check the ${names[wrong].toLowerCase()} star. Its goal is ${wrong+1} × ${direction} steps from the top. Wrap around after ${(wrong+1)*6} steps.`);
      }
    });

  const imprints=[[7,6,1],[5,7,-1],[8,8,-1],[4,5,1],[8,4,1],[4,8,-1]];
  const stampCard=i=>({i,pinX:6,pinY:6,turn:-1,check:''});
  const stamp=[[5,4],[8,5],[6,8]];
  const rotateStamp=(a,b,direction)=>stamp.map(([x,y])=>[a-direction*(y-b),b+direction*(x-a)]);
  story('stencils','The wandering pin',
    'Drag the pin or adjust its coordinates. Rotate the dotted triangle one quarter turn. Place your solid triangle inside the gold outline with the stars together.',
    stampCard,(s,u)=>{
      const goal=rotateStamp(...imprints[s.i]),now=rotateStamp(s.pinX,s.pinY,s.turn);
      const start=stamp,id=key(s.pinX,s.pinY,s.turn);
      const px=a=>18+11*a,py=b=>145-11*b;
      const lines=times(13,j=>bar(px(j),py(12),px(j),py(0),line,.8)+bar(px(0),py(j),px(12),py(j),line,.8))+
        times(4,j=>text(px(4*j),161,4*j,blue,11)+text(8,py(4*j)+4,4*j,blue,11));
      const contour=(pts,color,width,fill)=>path('M'+pts.map(([x,y])=>px(x)+' '+py(y)).join('L')+'Z',color,width,fill);
      const dot=(p,c)=>star(px(p[0]),py(p[1]),6,c);
      const at=([a,b])=>'('+a+', '+b+')';
      const scene=lines+`<g stroke-dasharray="2 3">${contour(start,ice,2.1,'none')}</g>`+
        dot(start[0],ice)+contour(now,mint,1.8,'#206463')+contour(goal,gold,2.4,'none')+dot(goal[0],gold)+dot(now[0],mint)+
        circle(px(s.pinX),py(s.pinY),5,ink,rose,2.5)+circle(px(s.pinX),py(s.pinY),1.8,rose);
      const details=text(236,22,'Starting star',ice)+text(236,40,at(start[0]),ice,15)+
        text(236,65,'Goal',gold)+text(236,82,at(goal[0]),gold,15)+
        text(236,107,'Your star',mint)+text(236,124,at(now[0]),mint,15)+text(236,151,'Pin '+at([s.pinX,s.pinY]),rose,14);
      const describe=pts=>pts.map(at).join(', ');
      u.draw(scene+details,`Vertices with the star first. Start ${describe(start)}. Goal ${describe(goal)}. Your print ${describe(now)}.`,
        (x,y)=>{if(x<168){s.pinX=clamp(round((x-18)/11),4,8);s.pinY=clamp(round((145-y)/11),4,8)}});
      u.read(`The star starts at ${at(start[0])}. Its partner at ${at(start[1])} must reach ${at(goal[1])}. Right increases x. Up increases y.`);
      u.buttons([['Clockwise',()=>{s.turn=-1},s.turn===-1],['Counterclockwise',()=>{s.turn=1},s.turn===1]]);
      u.slider('pinX','Pin x',4,8);
      u.slider('pinY','Pin y',4,8);
      u.buttons([['Check print',()=>{s.check=id}],['New print',()=>next(s,stampCard,imprints.length)]]);
      if(id===s.check){
        const ok=describe(now)===describe(goal);
        feedback(u,ok,ok?'Perfect. Each vertex stayed the same distance from the pin and turned a quarter circle.':
          s.turn!==imprints[s.i][2]?'Look at the edge from star to partner. Which direction will turn it into the goal edge?':
          'The rotation is correct. The pin must be equally far from the starting star and its goal. Try moving it one square.');
      }
    });

  // Channel values stand on their own. The clues also work without color vision.
  const mixtures=[[0,2,80,20],[1,0,90,40],[2,1,70,10],[2,0,100,30],[0,1,60,10],[1,2,90,20]];
  const mixerCard=i=>({i,red:30,green:30,blue:30,check:''});
  story('colour','Light by numbers',
    'Rebuild the target color on a screen with three channels. Set red, green and blue in steps of five. Use the number clues to make an exact match.',
    mixerCard,(s,u)=>{
      const [a,b,high,low]=mixtures[s.i],mid=3-a-b,names=['Red','Green','Blue'],colors=[rose,mint,blue];
      const target=[0,0,0],now=[s.red,s.green,s.blue],id=key(...now);
      target[a]=high;target[b]=low;target[mid]=(high+low)/2;
      const rgb=arr=>'rgb('+arr.map(n=>round(255*n/100)).join(',')+')';
      const clue=`${names[a]} and ${names[b].toLowerCase()} total ${high+low}. ${names[a]} is ${high-low} higher. ${names[mid]} sits halfway between them.`;
      const swatch=(x,name,vals)=>text(x+48,23,name,ice,14)+box(x,34,96,72,rgb(vals),9,ice);
      const bars=times(3,i=>{
        const x=118+i*30,level=.69*now[i];
        return box(x,35,21,70,ink,4,line)+box(x,105-level,21,level,colors[i],3)+
          text(x+10,126,names[i][0],colors[i])+text(x+10,147,now[i],ice,12);
      });
      u.draw(swatch(11,'Target',target)+swatch(215,'Your mix',now)+bars,`Channel clues. ${clue} Your red, green and blue are ${now.join(', ')}.`);
      u.read(clue);
      names.forEach(n=>u.slider(n.toLowerCase(),n,0,100,5));
      u.buttons([['Check color',()=>{s.check=id}],['New color',()=>next(s,mixerCard,mixtures.length)]]);
      if(id===s.check){
        const wrong=target.findIndex((v,i)=>v!==now[i]);
        feedback(u,wrong===-1,wrong===-1?
          `All three levels match. The midpoint ${target[mid]} is half of ${high+low}.`:
          now[mid]!==target[mid]?`Try ${names[mid].toLowerCase()} first. Half the stated total gives the middle reading.`:
          `Midpoint correct. Move ${names[a].toLowerCase()} above it and ${names[b].toLowerCase()} below it by half of ${high-low}.`);
      }
    });


  // Horizontal progress on a keyframe track. The clip pauses on the cue.
  const shots=[[6,12,1],[4,8,2],[8,10,2],[9,12,1],[6,8,2],[8,20,1]];
  const cueCard=i=>({i,ticks:14,mode:1,t:0,run:''});
  const percent=f=>round(10000*f)/100+'%';
  story('animation','Catch the comet',
    'Launch at tick zero. Choose a trip length and a motion curve. Make the comet reach the gold gate exactly on cue. Measure progress from left to right.',
    cueCard,(s,u)=>{
      const [cue,length,power]=shots[s.i],goal=(cue/length)**power;
      const id=key(s.ticks,s.mode),t=id===s.run?s.t:0,tick=Math.floor(t*cue);
      const progress=n=>min(1,n/s.ticks)**s.mode,current=progress(tick);
      const xy=f=>[25+f*270,95-4*f*(1-f)*33];
      const [gx,gy]=xy(goal),[x,y]=xy(current);
      const sky=times(14,i=>circle(20+(i*63)%280,36+(i*23)%70,i%3 ? .85 : 1.5,line));
      const course=path('M25 95 Q160 29 295 95',line,1.5)+bar(25,121,295,121,line)+
        times(11,i=>bar(25+i*27,117,25+i*27,125,i%5?line:ice,1.3))+
        text(25,144,'0%',blue)+text(160,144,'50%',blue)+text(295,144,'100%',blue);
      const gate=bar(gx,gy-16,gx,116,gold,2)+path(`M${gx-7} ${gy-23}l7 7 7 -7`,gold,2)+circle(gx,gy,14,'none',gold,1.8);
      const trail=times(tick,i=>{
        const [a,b]=xy(progress(i));
        return circle(a,b,1+i/tick*3,'#64acb8');
      });
      const header=text(77,19,`Tick ${tick} of ${cue}`,ice,14)+text(230,19,`Gate ${percent(goal)}`,gold,14);
      const comet=bar(x,y+11,x,115,mint,1)+circle(x,y,10,mint)+star(x,y,7,ink);
      u.draw(sky+course+gate+trail+header+comet+text(160,163,'Progress '+percent(current),mint,13),
        `Gate at ${percent(goal)} on tick ${cue}. Comet at ${percent(current)} on tick ${tick}.`);
      u.slider('ticks','Trip length',8,24,1,' ticks');
      u.buttons([['Steady',()=>{s.mode=1},s.mode===1],['Speed up',()=>{s.mode=2},s.mode===2]]);
      u.read(`Pass ${percent(goal)} at tick ${cue}. `+(s.mode===1?
        'Steady motion uses the fraction of time elapsed.':'To speed up, square the fraction of time elapsed.'));
      u.animate('Launch comet',t=>{s.t=t;s.run=id},2.25);
      u.buttons([['New shot',()=>next(s,cueCard,shots.length)]]);
      if(t===1){
        const ok=abs(current-goal)<1e-8;
        feedback(u,ok,ok?`On cue! ${s.mode===1?'The fraction': 'The square of the fraction'} ${cue}/${s.ticks} is ${percent(goal)}.`:
          `At tick ${cue} you reached ${percent(current)}. ${current<goal?(s.ticks>8?'Try a shorter trip to go farther.':'Switch to steady motion to go farther.'):(s.ticks<24?'Try a longer trip to cover less ground.':'Switch to the slower start to cover less ground.')}`);
      }
    });

  // Multiple sculptures may cast the same two shadows. Test both profiles
  // and the cube count, so every valid reconstruction works.
  const skylines=[
    [0,1,0, 2,0,0, 0,0,1],
    [1,0,0, 0,2,0, 0,0,3],
    [0,0,2, 1,0,1, 0,3,0],
    [3,0,2, 0,1,0, 2,0,1],
    [3,1,0, 0,1,1, 0,2,1],
    [2,0,0, 1,3,0, 0,0,3]
  ];
  const cast=a=>[0,1].map(side=>array(3,i=>max(...array(3,j=>a[side?3*i+j:3*j+i]))));
  const sculptureCard=i=>({i,column:1,row:1,heights:Array(9).fill(0),check:'',history:[]});
  function blockStage(heights,selected){
    const hit=[],order=[0,1,3,2,4,6,5,7,8];
    const model=order.map(i=>{
      const a=i%3,b=Math.floor(i/3),x=89+23*(a-b),y=59+13*(a+b),h=heights[i],on=i===selected;
      const mark=on?gold:mint,base=y-13*h;
      const stem=h?times(h,z=>{
        const top=y-13*(z+1);
        return path(`M${x} ${top+13}l-23 -13v13l23 13Z`,ink,1,on?'#996d32':'#2b877e')+
          path(`M${x} ${top+13}l23 -13v13l-23 13Z`,ink,1,on?'#76532a':'#245f63');
      }):'';
      hit.push({x,y,base,index:i});
      return stem+path(`M${x} ${base-13}l23 13 -23 13 -23 -13Z`,on?gold:ink,on?2.5:1,h?mark:on?'#76532a':floor)+
        text(x,base+4,h|| (on?'+':''),h?ink:ice,12);
    }).join('');
    const ticks=times(3,i=>text(20+i*23,103+i*13,i+1,blue,12)+text(158-i*23,103+i*13,i+1,rose,12));
    return {board:model+ticks,hit:hit.reverse()};
  }
  story('sculpture','A sculpture from shadows',
    'Tap a stack or choose its row and column. Build both gold outlines with exactly the requested cubes. Each outline shows the tallest stack in each column or row.',
    sculptureCard,(s,u)=>{
      const model=skylines[s.i],goal=cast(model),now=cast(s.heights),total=sum(model),used=sum(s.heights);
      const at=3*(s.row-1)+s.column-1,h=s.heights[at],id=key(...s.heights);
      const {board,hit}=blockStage(s.heights,at);
      const profiles=times(2,side=>{
        const y=67+82*side,name=side?'Rows':'Columns',tint=side?rose:blue;
        return text(246,y-52,name+'   '+goal[side].join(' · '),tint,13)+
          times(3,i=>{
            const x=191+37*i;
            return times(3,z=>box(x,y-(z+1)*15,32,14,z<now[side][i]?'#317f7b':floor,1))+
              path(`M${x} ${y}v${-15*goal[side][i]}h32v${15*goal[side][i]}`,gold,2)+text(x+16,y+14,i+1,tint,12);
          });
      });
      u.draw(board+profiles+text(89,154,`${used} of ${total} cubes`,gold,14),
        `Stack heights by row. ${array(3,i=>s.heights.slice(i*3,i*3+3).join(', ')).join('. ')}. Selected height ${h}. Used ${used} of ${total} cubes.`,
        (x,y)=>{
          const slot=hit.find(p=>abs(x-p.x)/23+max(0,p.base-y,y-p.y)/13<=1);
          if(slot){s.row=1+Math.floor(slot.index/3);s.column=1+slot.index%3}
        },'tap');
      u.read(`Selected height ${h}. Columns need ${goal[0].join(', ')}. You have ${now[0].join(', ')}. Rows need ${goal[1].join(', ')}. You have ${now[1].join(', ')}.`);
      u.slider('column','Column',1,3);
      u.slider('row','Row',1,3);
      const stack=d=>{s.history.push([at,h]);s.heights[at]+=d};
      u.buttons([['Add cube',()=>stack(1),null,h>=3],['Remove cube',()=>stack(-1),null,h===0],
        ['Undo',()=>{const [pos,v]=s.history.pop();s.heights[pos]=v;s.row=1+Math.floor(pos/3);s.column=1+pos%3},null,!s.history.length]]);
      u.buttons([['Check shadows',()=>{s.check=id}],['Clear',()=>reset(s,sculptureCard)],['New sculpture',()=>next(s,sculptureCard,skylines.length)]]);
      if(s.check===id){
        const which=goal.findIndex((values,i)=>values.some((v,j)=>v!==now[i][j]));
        let clue;
        if(which>=0){
          const i=goal[which].findIndex((v,j)=>v!==now[which][j]);
          clue=`Check ${which?'row':'column'} ${i+1}. Its tallest stack is ${now[which][i]} and should be ${goal[which][i]}. A tall stack can fill both shadows.`;
        }else if(used===total)clue='Both shadows match and every cube is accounted for. Other sculptures might cast the same shadows.';
        else clue=`Both shadows match. ${used>total?'Remove cubes from a short stack':'Add cubes under a shadow'} while keeping the tallest stacks unchanged.`;
        feedback(u,which<0&&used===total,clue);
      }
    });

})(window.MCDiscovery);
