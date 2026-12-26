/* A star per trail. Brightness and rewards are separate. Every progress
   indicator is derived from real missions, including legacy saves.
   Star positions in degrees (J2000), visual magnitudes and names from the
   IAU Working Group on Star Names, IAU Catalog of Star Names, 2022-04-04.
   https://www.iau.org/public/themes/naming_stars/  See docs/EXPLORATION.md.
   Connections are illustrative. These charts have independent angular scales. */
(function(w){
  'use strict';
  const charts=[
    {key:'dipper',title:'Big Dipper',lines:'01230 3456',
     hint:'Trace the handle from Megrez past Alioth and Mizar. Keep going to the tip.',
     fact:'The outer edge of the bowl points the way north. Follow a line from Merak through Dubhe toward Polaris.',
     prompt:'Find the star at the very end of the handle, farthest from the bowl.',answer:'Alkaid',
     why:'Alkaid marks the tip of the handle. The two pointer stars sit on the other side of the bowl.',
     stars:[
      ['Dubhe',165.931965,61.751035,1.81,'Ursa Major','eclipse'],
      ['Merak',165.460319,56.382426,2.34,'Ursa Major','lunar'],
      ['Phecda',178.457679,53.694758,2.41,'Ursa Major','relay'],
      ['Megrez',183.856503,57.032615,3.32,'Ursa Major','compass'],
      ['Alioth',193.50729,55.959823,1.76,'Ursa Major','deep'],
      ['Mizar',200.981429,54.925362,2.23,'Ursa Major','starwatch'],
      ['Alkaid',206.885157,49.313267,1.85,'Ursa Major','beacon']
    ]},
    {key:'orion',title:'Orion',lines:'01234562 40',
     hint:'Compare only Mintaka, Alnilam and Alnitak. Read the Mag value for each.',
     fact:'Three close stars mark Orion’s belt. Try the arrows to move between neighbors. The red supergiant Betelgeuse is on the left shoulder in this view.',
     prompt:'Which of the three belt stars has the lowest magnitude and looks brightest in this catalog?',answer:'Alnilam',
     why:'Alnilam sits in the middle of the belt. Its smaller magnitude means it appears brighter.',
     stars:[
      ['Betelgeuse',88.792939,7.407064,0.45,'Orion','shipyard'],
      ['Bellatrix',81.282764,6.349703,1.64,'Orion','crater'],
      ['Mintaka',83.001667,-0.299095,2.25,'Orion','printing'],
      ['Alnilam',84.053389,-1.201919,1.69,'Orion','rover'],
      ['Alnitak',85.189694,-1.942574,1.74,'Orion','crane'],
      ['Saiph',86.93912,-9.669605,2.07,'Orion','bridges'],
      ['Rigel',78.634467,-8.201638,0.18,'Orion','pedals']
    ]},
    {key:'crux',title:'Southern Cross',lines:'02 13',
     hint:'Compare the Dec values. Which one is farthest below zero?',
     fact:'Look for the long line from Gacrux to Acrux. It helps skywatchers in the Southern Hemisphere find the direction of the south celestial pole.',
     prompt:'Which star is closest to the south celestial pole? Look for the most negative declination.',answer:'Acrux',
     why:'Acrux has the most negative declination of these four. The south celestial pole is at −90°.',
     stars:[
      ['Gacrux',187.791498,-57.113213,1.59,'Crux','coast'],
      ['Mimosa',191.930263,-59.688764,1.25,'Crux','marina'],
      ['Acrux',186.649563,-63.099093,1.33,'Crux','coral'],
      ['Imai',183.78632,-58.748927,2.75,'Crux','water']
    ]},
    {key:'square',title:'Great Square',lines:'01230',
     hint:'Read the constellation beside Mag as you move around the four corners.',
     fact:'One corner belongs to Andromeda. The other three belong to Pegasus. Lines we imagine in the sky can cross constellation boundaries.',
     prompt:'Find the corner that belongs to Andromeda.',answer:'Alpheratz',
     why:'Alpheratz and three stars in Pegasus form the Great Square.',
     stars:[
      ['Alpheratz',2.096916,29.090431,2.07,'Andromeda','drawing'],
      ['Scheat',345.943572,28.082785,2.44,'Pegasus','gallery'],
      ['Markab',346.190223,15.205267,2.49,'Pegasus','art'],
      ['Algenib',3.308963,15.183594,2.83,'Pegasus','quilt']
    ]},
    {key:'cygnus',title:'Northern Cross',lines:'012 314',
     hint:'Follow the line from one wingtip to the other. Where does it cross the body?',
     fact:'Trace the long axis of the cross in Cygnus, the Swan. Deneb marks the tail and Albireo the head.',
     prompt:'Find the star at the crossing, between Deneb and Albireo.',answer:'Sadr',
     why:'Sadr sits near the middle of the Swan. The wings stretch toward Aljanah and Fawaris.',
     stars:[
      ['Deneb',310.35798,45.280339,1.25,'Cygnus','weather'],
      ['Sadr',305.557091,40.256679,2.23,'Cygnus','daylight'],
      ['Albireo',292.680351,27.959692,3.37,'Cygnus','station'],
      ['Aljanah',311.552843,33.970257,2.48,'Cygnus','forecast'],
      ['Fawaris',296.243658,45.13081,2.9,'Cygnus','icefield']
    ]},
    {key:'sisters',title:'Pleiades',lines:'0123456 16',
     hint:'One star here has a magnitude below 3. Look for it with the arrows.',
     fact:'These seven stars share a real home, the Pleiades cluster in Taurus. Light from hot stars scatters off nearby dust and makes the blue haze in photographs.',
     prompt:'Find the brightest of these seven stars using apparent magnitude. Smaller numbers mean brighter stars.',answer:'Alcyone',
     why:'Alcyone has the lowest magnitude in this group. Each chart fits its own patch of sky, so the Pleiades look bigger here than they do in the sky.',
     stars:[
      ['Alcyone',56.871152,24.105136,2.85,'Taurus','forest'],
      ['Merope',56.581552,23.948348,4.14,'Taurus','flyway'],
      ['Electra',56.218904,24.113336,3.72,'Taurus','harvest'],
      ['Celaeno',56.200893,24.289468,5.45,'Taurus','festival'],
      ['Taygeta',56.302063,24.46727,4.3,'Taurus','puppy'],
      ['Asterope',56.476987,24.554512,5.76,'Taurus','excursion'],
      ['Maia',56.456695,24.367751,3.87,'Taurus','transit']
    ]},
    {key:'false',title:'False Cross',lines:'02 13',
     hint:'Check the constellation first. Compare the Mag values of Alsephina and Markeb.',
     fact:'This look-alike spans Carina and Vela. Compare it with the Southern Cross. Its stars belong to two constellations instead of one.',
     prompt:'Find the brightest of the two stars in Vela. Look for the smaller magnitude.',answer:'Alsephina',
     why:'Alsephina appears brighter than Markeb. These two form the upper side of the False Cross in this view.',
     stars:[
      ['Avior',125.62848,-59.509484,1.86,'Carina','echo'],
      ['Alsephina',131.175944,-54.708819,1.99,'Vela','quanta'],
      ['Markeb',140.528407,-55.010667,2.47,'Vela','spectrum'],
      ['Aspidiske',139.272529,-59.275232,2.21,'Carina','pixels']
    ]},
    {key:'charioteer',title:'Auriga',lines:'012340',
     hint:'Switch stars until the name next to Mag changes from Auriga.',
     fact:'The brightest corner of this five-sided figure is Capella. One of the five stars belongs to a neighboring constellation.',
     prompt:'Find the corner shared with the familiar outline of Taurus.',answer:'Elnath',
     why:'Elnath belongs to Taurus. The constellation boundary and the familiar five-sided figure serve different purposes.',
     stars:[
      ['Capella',79.172328,45.997991,0.08,'Auriga','studio'],
      ['Menkalinan',89.882179,44.947433,1.9,'Auriga','marquee'],
      ['Mahasim',89.930292,37.212585,2.65,'Auriga','pattern'],
      ['Elnath',81.572971,28.607452,1.65,'Taurus','codes'],
      ['Hassaleh',74.248421,33.1661,2.69,'Auriga','neon']
    ]},
    {key:'triangle',title:'Spring Triangle',lines:'0120',
     hint:'The celestial equator lies at 0°. Check for a minus sign next to Dec.',
     fact:'This version of the Spring Triangle connects three constellations. From the Northern Hemisphere, look for it on spring evenings.',
     prompt:'Which star lies south of the celestial equator? Look for a negative declination.',answer:'Spica',
     why:'Spica is in Virgo, south of the celestial equator. Arcturus and Regulus lie to the north.',
     stars:[
      ['Arcturus',213.9153,19.182409,-0.05,'Boötes','fair'],
      ['Spica',201.298247,-11.161319,0.98,'Virgo','track'],
      ['Regulus',152.092962,11.967209,1.36,'Leo','freight']
    ]}
  ];
  function outline(page){
    const chain=s=>Array.from(s,k=>page.stars[Number(k)][0]).join(', ');
    if(page.key==='dipper')return 'The bowl connects '+chain('01230')+'. The handle runs from the bowl outward through '+chain('3456')+'.';
    if(page.key==='orion')return 'The three belt stars are '+chain('234')+'.';
    return page.lines.split(' ').map(s=>'A line connects '+chain(s)+'.').join(' ');
  }
  function project(stars){
    // Local tangent plane. Circular mean keeps the Great Square together
    // across the zero-hour line. Looking out from Earth puts east on the left.
    const rad=Math.PI/180,{sin,cos,atan2,min,max}=Math;
    const sum=f=>stars.reduce((a,[,ra,dec])=>a+f(ra*rad,dec*rad),0);
    const ra0=atan2(sum(sin),sum(cos)),d0=sum((r,d)=>d)/stars.length;
    const points=stars.map(([,ra,dec])=>{
      const d=dec*rad,r=ra*rad-ra0;
      const z=sin(d0)*sin(d)+cos(d0)*cos(d)*cos(r);
      return [-cos(d)*sin(r)/z,(cos(d0)*sin(d)-sin(d0)*cos(d)*cos(r))/z];
    });
    const extent=axis=>{
      const values=points.map(p=>p[axis]),lo=min(...values),hi=max(...values);
      return [(lo+hi)/2,hi-lo];
    };
    const [cx,w]=extent(0),[cy,h]=extent(1),k=min(318/w,208/h);
    return points.map(([x,y])=>[200+(x-cx)*k,137-(y-cy)*k]);
  }
  const addresses=new Map();
  for(const [i,page] of charts.entries()){
    for(const [j,[name,,,,,id]] of page.stars.entries()){
      addresses.set(id,{i,j,name,title:page.title});
    }
  }
  const locate=id=>addresses.get(id);
  const make=(tag,cls,text)=>{
    const e=document.createElement(tag);
    if(cls)e.className='sb-'+cls;
    if(text!=null)e.textContent=text;
    return e;
  };
  function action(text,label,fn,cls){
    const b=make('button',cls,text);
    b.type='button';b.onclick=fn;
    if(label)b.setAttribute('aria-label',label);
    return b;
  }
  const between=(n,l)=>(n+l)%l;
  function direction(step,noun,fn){
    return action(step<0?'‹':'›',(step<0?'Previous ':'Next ')+noun,()=>fn(step),'step');
  }
  const degrees=n=>(n<0?'−':'+')+Math.abs(n).toFixed(2)+'°';
  const dark='#08132d',gold='#ffdc8c',ice='#bde4ff',glow='#90ffe0';
  function labelBox(points,current,name){
    const [x,y]=points[current],w=name.length*9.1+20;
    const positions=[x+26,x-26-w];
    if(x>200)positions.reverse();
    const center=Math.min(391-w,Math.max(9,x-w/2));
    const candidates=[...positions.map(a=>[a,y-13]),[center,y+26],[center,y-52],
      ...positions.map(a=>[a,y+18]),...positions.map(a=>[a,y-44])];
    for(const [a,b] of candidates){
      if(a<6||a+w>394||b<6||b>242||b<36&&(a<54||a+w>264))continue;
      if(points.every(([px,py])=>Math.hypot(Math.max(a-px,0,px-a-w),
        Math.max(b-py,0,py-b-26))>=13))return [a,b,w];
    }
    // Dense fields still show the name in the selector below the chart.
    return null;
  }
  function chartArt(page,points,steps,current){
    // Draw at native layout scale. Small points on Orion’s belt also have
    // full-sized, independent buttons in the selector below the chart.
    const path=page.lines.split(' ').map(line=>[...line].map((num,j)=>j?
      `<path d="M${points[line[j-1]]} L${points[num]}" fill="none" stroke="${steps[line[j-1]]===3&&steps[num]===3?gold:ice}" stroke-width="1.5" opacity=".54"/>`:'').join('')).join('');
    const stars=page.stars.map(([,ra,dec,mag],i)=>{
      const [x,y]=points[i],lit=steps[i]===3,c=lit?gold:ice,r=6-.58*mag;
      const selected=i===current;
      return `<g transform="translate(${x} ${y})">
        <circle r="${r*4.1}" fill="${c}" opacity=".055"/>
        <circle r="${r*2.3}" fill="${c}" opacity=".15"/>
        <circle r="${r}" fill="${c}"/>
        <circle r="${r*.46}" fill="white"/>
        ${lit?`<path d="M-13 0 L-2 -2 0 -16 2 -2 13 0 2 2 0 16 -2 2Z" fill="${gold}" class="sb-spark"/>`:''}
        ${steps[i]&& !lit?`<circle r="10" fill="none" stroke="${gold}" pathLength="3" stroke-dasharray="${steps[i]} 3" stroke-width="2.5" transform="rotate(-90)"/>`:''}
        ${selected?`<circle r="17" fill="none" stroke="${glow}" stroke-width="1.7" stroke-dasharray="18 8.7"/><circle r="21" fill="none" stroke="${glow}" stroke-width="1.2" opacity=".28"/>`:''}</g>`;
    }).join('');
    const name=page.stars[current][0],box=labelBox(points,current,name);
    const [bx,by,width]=box||[];
    const badge=!box?'':`<g transform="translate(${bx} ${by})"><rect width="${width}" height="26" rx="7" fill="${dark}" fill-opacity=".92"/><text x="${width/2}" y="18" fill="${glow}" font-size="16" text-anchor="middle">${name}</text></g>`;
    return `<svg aria-hidden="true" focusable="false" viewBox="0 0 400 274">${path}${stars}${badge}</svg>`;
  }
  function view(save,openTrail,session){
    const T=w.MCStarTrails;
    const status=id=>T.state(T.get(id),save);
    const states=charts.map(p=>p.stars.map(s=>status(s[5]).count));
    const lit=xs=>xs.filter(x=>x===3).length;
    const spot=locate(session.pick);
    let i=spot?.i??0,j=spot?.j??0,points;
    const root=make('div','book'),header=make('div','index'),picker=make('select','select');
    picker.setAttribute('aria-label','Star pattern');
    const choose=make('div','choose'),pattern=make('span','pattern'),count=make('span','count');
    pattern.setAttribute('aria-hidden','true');
    count.setAttribute('aria-hidden','true');
    choose.append(picker,pattern,count);
    const panel=make('div','panel'),figure=make('div','figure');
    const map=make('div','sky'),compass=make('span','north','↑ N');
    map.setAttribute('role','img');
    const total=make('span','total','✦ '+lit(states.flat())+' / '+addresses.size+' lit');
    const note=make('div','data'),call=make('div','call'),star=make('select','name');
    star.setAttribute('aria-label','Selected star');
    const mark=make('p','position');
    mark.setAttribute('aria-live','polite');
    const progress=make('small','rank'),trip=make('strong','trip');
    const go=action('',null,()=>openTrail(T.get(page().stars[j][5])),'fly');
    const side=make('div','side'),fact=make('p','fact');
    const clue=make('p','clue'),result=make('p','reaction'),hunt=action('Find a star',null,tryStar,'hunt');
    const heading=make('h3','heading','Star hunt');
    result.setAttribute('role','status');
    const help=make('details','help'),summary=make('summary','','How to read this sky');
    help.append(summary,make('p','','Tap a star or use the arrows. Finish the three missions on its trail to turn it gold. Saved missions count. The star hunt is for practice.'),
      make('p','','North is up and east is left. Declination measures degrees north or south of the celestial equator. A smaller apparent magnitude means a brighter star. Some stars vary.'),
      make('p','','Each view fits its own patch of sky. The lines are visual guides. Star positions and magnitudes come from the IAU Catalog of Star Names, J2000 coordinates. The nebula in the background is artwork.'));
    const page=()=>charts[i];
    const stars=step=>{j=between(j+step,page().stars.length);selectStar()};
    const pages=step=>{i=between(i+step,charts.length);j=0;display()};
    for(const [k,p] of charts.entries()){
      const o=make('option','',p.title+'  '+lit(states[k])+'/'+p.stars.length);o.value=k;picker.append(o);
    }
    picker.onchange=()=>{i=Number(picker.value);j=0;display()};
    star.onchange=()=>{j=Number(star.value);selectStar()};
    map.onclick=e=>{
      const box=map.getBoundingClientRect();
      const x=(e.clientX-box.left)*400/box.width,y=(e.clientY-box.top)*274/box.height;
      let nearest=45;
      for(const [k,p] of points.entries()){
        const r=Math.hypot(p[0]-x,p[1]-y);
        if(r<nearest){nearest=r;j=k}
      }
      if(nearest<45)selectStar();
    };
    root.dataset.motion=w.VGRadio?.display?.().reduced?'off':'on';
    header.append(direction(-1,'chart',pages),choose,direction(1,'chart',pages));
    figure.append(map,compass,total);
    note.append(direction(-1,'star',stars),star,direction(1,'star',stars));
    go.append(progress,trip);
    panel.append(figure,note,mark,go);
    call.append(heading,clue,hunt,result);
    side.append(call,fact,help);
    root.append(header,panel,side);
    function display(){
      const p=page();
      picker.value=i;
      pattern.textContent=p.title;
      count.textContent=lit(states[i])+'/'+p.stars.length;
      root.dataset.chart=p.key;
      points=project(p.stars);
      star.replaceChildren(...p.stars.map(([name],k)=>{
        const el=make('option','',name);el.value=k;return el;
      }));
      fact.textContent=p.fact;clue.textContent=p.prompt;
      figure.style.setProperty('--sky',`url("orbit/sky-${['core','math','science','proof','applied','quantum','earth','travel','beyond'][i]}.webp")`);
      selectStar();
    }
    function selectStar(){
      star.value=j;
      const p=page(),[name,,dec,mag,group,id]=p.stars[j];
      session.pick=id;
      map.innerHTML=chartArt(p,points,states[i],j);
      map.setAttribute('aria-label',p.title+'. '+outline(p)+' '+p.stars.map(([n],k)=>n+(k===j?' selected':'')+(states[i][k]===3?', lit':'')).join('. ')+'.');
      mark.textContent=group+' · Mag '+mag.toFixed(2).replace('-','−')+' · Dec '+degrees(dec);
      progress.textContent=states[i][j]===3?'✦ Star lit · Revisit trail':states[i][j]+' / 3 stops · Light '+name;
      trip.textContent=T.get(id).title+'  →';
      hunt.textContent='Check '+name;
      result.textContent='';result.hidden=true;
    }
    function tryStar(){
      const p=page(),ok=p.stars[j][0]===p.answer;
      result.hidden=false;result.dataset.correct=String(ok);
      result.textContent=ok?'Found it! '+p.why:'Look again. '+p.hint;
    }
    display();
    return root;
  }
  w.MCSkyBook={charts,locate,project,outline,labelBox,view};
})(window);
