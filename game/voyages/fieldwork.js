/* Fieldwork. All maps, photographs and station histories are invented.
   Each question includes all of its data even when the picture is hidden. */
(function(w){
  'use strict';
  const routes=w.MCVoyages ||= {};
  const {cos,sin,sqrt,PI,min,max,round,floor,ceil}=Math,tau=2*PI;
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const nums=s=>(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
  const fmt=n=>round(n*100)/100;
  function route(id,name,brief,goal,lessons){routes[id]={name,brief,goal,lessons}}
  function ask(prompt,label,answer,work,drawing){
    return {prompt,label,answer:fmt(answer),solution:work+' = '+fmt(answer)+'.',
      [drawing.build?'model':'pic']:drawing};
  }
  // Some correct answers equal a conversion constant present in every
  // generated solution. Use a different worked shortcut in those cases.
  const shortcuts={
    'Pair the partial squares':'Six half squares pair up into 3 full ones. Along with 9 whole squares that makes 9 + 3 = 12.',
    'Correct a tilted view':'A photo shows half the true height. Double the visible 16 cm to restore 32 cm.',
    'Find the sand grade':'A 25% grade means a quarter of the horizontal run. A 48 m run gives 48 ÷ 4 = 12 m of rise.',
    'Compare the light meters':'Half of 350 light units pass the screen. The lower meter reads 350 ÷ 2 = 175 units.',
    'Stack two filters':'Two filters each pass half the light. From 60 incoming units the first leaves 30 and the next leaves 15.',
    'Divide the sky wheel':'Clouds cover half the wheel in 3 photos. That is 4 covered sectors each, for 3 × 4 = 12 covered sectors.',
    'Melt an ice block':'A 20 liter block melts to 18 liters of water. The volume falls by 20 − 18 = 2 liters.',
    'Recover the monthly archive':'A whole decade holds 120 monthly reports. With 97 still saved, the archive is missing 120 − 97 = 23.',
    'Find the wet season share':'Three quarters of the rain fall in the wet season. That makes the 450 mm wet total three times the dry total of 150 mm.'
  };
  function lesson(title,tip,make,givens=''){
    const draw=(int,stage)=>({...make(int,stage),stage});
    const explain=q=>q.prompt+' '+q.solution;
    const example=explain(make((a,b)=>floor((a+b)/2),0));
    function exampleFor(q){
      // An independent stream keeps a worked example stable without drawing
      // another live question or printing its answer in the explanation.
      for(let i=0;i<48;i++){
        const j=(q.stage+floor(i/16))%3;
        const sample=make(w.Gen.rng(602,title,i).int,j);
        const text=explain(sample);
        if(sample.prompt!==q.prompt&&!nums(text).includes(q.answer))return text;
      }
      return shortcuts[title]||example;
    }
    return {title,tip,givens,draw,example,exampleFor};
  }

  // Named values stay attached to the measurement that produced them.
  const tone=(s,c)=>String(s).includes('?')?'lime':c;
  const art=(say,...items)=>({type:'draw',x:[0,324],y:[0,126],h:144,say,items:items.flat(Infinity)});
  const txt=(x,y,s,c='ink')=>({text:[x,y],label:String(s),size:14,color:tone(s,c)});
  const line=(x,y,a,b,color='muted',width=2,arrow=false)=>({seg:[x,y,a,b],color,width,arrow});
  const span=(x,y,a,b,c='cyan')=>line(x,y,a,b,c,1.7,'both');
  const dot=(x,y,color='amber',r=4)=>({pt:[x,y],color,r});
  const poly=(poly,color,fill=.25,width=1.5)=>({poly,color,fill,width});
  const rect=(x,y,a,b,c='cyan',o=.23)=>poly([[x,y],[x+a,y],[x+a,y+b],[x,y+b]],c,o);
  const table=(say,head,...rows)=>({type:'table',say,head,rows:rows.map(row=>row.map(n=>
    String(n).includes('?')?{s:String(n),color:'lime',fill:'lime'}:String(n)))});
  const bars=(say,unit,...rows)=>({type:'cols',say,h:146,rows:rows.map(([name,v],i)=>
    [name,v,['cyan','amber','violet','lime'][i],String(v)+unit])});
  function log(say,...points){
    const l=points.length===4?39:52;
    return art(say,line(l,62,324-l,62,'muted',3),points.map(([name,v],i)=>{
      const x=l+(324-2*l)*i/(points.length-1),c=['cyan','amber','violet','cyan'][i];
      return [txt(x,99,name),dot(x,62,c,6),txt(x,26,v,c)];
    }));
  }
  function ratio(say,total,left,right,k=.5){
    return art(say,rect(14,48,296,34,'violet'),rect(14,48,296*k,34,'cyan',.5),
      txt(86,105,left,'cyan'),txt(242,105,right,'violet'),span(14,36,310,36),txt(162,14,total));
  }
  function triangle(say,run,rise,inside=''){
    return art(say,poly([[38,32],[238,32],[238,97]],'amber',.31),
      line(228,32,228,42),line(228,42,238,42),span(38,24,238,24),
      txt(138,12,run),txt(278,68,rise),txt(113,86,inside,'cyan'));
  }

  // Rotatable dioramas use the local Scene3D supplied by the voyage engine.
  // The data record contains givens and question marks only.
  const scenes={};
  function build(scene){scenes[this.part](scene,...this.data)}
  const model=(part,title,say,data,pitch=.48,yaw=-1.24,radius=3.78)=>
    ({part,title,say,data,build,view:{pitch,yaw,radius,center:[0,0,0]}});
  const box=(s,a,b,color,alpha=1,bias=0)=>s.box(a,b,{color:s.colors[color],alpha,bias});
  const edge=(s,a,b,color='ivory',width=2)=>s.line(a,b,{color:s.colors[color],width,segments:4});
  const push=(s,a,b,color='amber')=>s.arrow(a,b,{color:s.colors[color],head:7,width:2.5});
  const tag=(s,p,v,c='text')=>s.label(p,String(v),{color:s.colors[tone(v,c)],dx:0,dy:0});
  const face=(s,v,c,alpha=1,bias=0)=>s.polygon(v,{color:s.colors[c],alpha,bias});
  function notes(s,left,right,front){
    tag(s,[-2.13,.1,1.19],left,'cyan');
    tag(s,[2.04,.18,1.13],right,'amber');
    if(front)tag(s,[0,-1.66,-.85],front);
  }
  function reed(s,x,y,z){
    for(const i of [-1,0,1]){
      edge(s,[x,y,z],[x+i*.17,y,z+.63-.22*i*i],'sage',2.4);
      if(!i)edge(s,[x,y,z+.54],[x,y,z+.79],'amber',4);
    }
  }
  function sea(s,z){
    s.surface((u,v)=>[5.34*u-2.67,3.14*v-1.57,z+.036*sin(5*PI*u+2*v)],
      {nu:22,nv:9,color:s.colors.blue,alpha:.72});
  }

  scenes.marsh=(s,low,shelf,total)=>{
    box(s,[-2.68,-1.54,-1.11],[2.68,1.54,-.8],'slate',1,-1.4);
    box(s,[.35,-1.54,-.8],[2.68,1.54,-.26],'sage');
    sea(s,.1);
    for(let i=0;i<6;i++)reed(s,1.15+.53*(i%3),i<3?.71:-.66,.1);
    edge(s,[.35,-1.53,.12],[.35,1.53,.12],'ivory',2);
    notes(s,low,shelf,total);
  };
  scenes.channel=(s,left,right,flow)=>{
    for(const [x,y] of [[-2.8,-.62],[.62,2.8]]){
      box(s,[x,-1.3,-.89],[y,1.3,-.76],'slate');
      box(s,[x,-1.3,-.76],[y,1.3,.19],'blue',.62);
      reed(s,x+.25,.96,.18);
      reed(s,y-.31,.7,.18);
    }
    box(s,[-.65,-.29,-.61],[.65,.29,.02],'cyan',.78);
    push(s,[-1.04,-.04,.41],[1.04,-.04,.41]);
    notes(s,left,right,flow);
  };
  function island(a,b,c,d){
    return art('Only the area outside the island holds water.',
      rect(39,21,199,77,'cyan',.43),rect(83,41,100,35,'amber',.88),
      txt(139,113,a+' m'),txt(275,59,b+' m'),txt(133,58,c+' × '+d+' m'));
  }
  route('wetlands','Wetland waters',
    'Rebuild the water map of Willow Flats from its wet seasons, islands, stepped pools and connecting channels.',
    'Trace a measured volume through a channel and predict the change in both pools.',[
    lesson('Time a wet spell',
      'Use morning marks as boundaries. If water arrives one morning and is gone the next, that is one whole day. Add separate wet spells without counting dry gaps.',
      (int,j)=>{
        const start=int(2,8),days=int(4,18),end=start+days,next=end+int(3,6),last=next+int(3,15);
        if(!j)return ask(`The marsh fills on the morning of day ${start}. The first dry morning is day ${end}. How many full days was it wet?`,
          'Wet days',days,`Measure between the morning marks. ${end} − ${start}`,
          log('The dry morning closes the wet spell.',['Wet','day '+start],['Dry','day '+end]));
        if(j===1)return ask(`Water arrives on the morning of day ${start} and stays for ${days} full days. Which day brings the first dry morning?`,
          'Day number',end,`Count forward from the first wet morning. ${start} + ${days}`,
          log('Advance the calendar by the duration of the wet spell.',['Start','day '+start],['Wet',days+' days'],['Dry','day ?']));
        return ask(`Records switch to wet on morning ${start}, dry on ${end}, wet on ${next} and dry on ${last}. How many full wet days were there?`,
          'Wet days',days+last-next,`Add both spans. (${end} − ${start}) + (${last} − ${next})`,
          log('Count both wet spans and skip the dry gap.',['Wet',start],['Dry',end],['Wet',next],['Dry',last]));
      }),
    lesson('Flood the shelf',
      'Think of a staircase seen from above. When the water climbs a step, add the newly covered shelf to the old surface. Subtract the two maps to recover that shelf.',
      (int,j)=>{
        const deep=int(25,75),s=int(12,30),t=int(14,28),all=deep+s;
        const pool=(x,y,z)=>model('marsh','Pool and shelf','A rising pool spreads over the shelf.',[x+' m²',y+' m²',z+' m² total']);
        if(!j)return ask(`The lower pool covers ${deep} m². Higher water covers a new shelf of ${s} m². What is the new surface area?`,
          'Area (m²)',all,`Add the new patch. ${deep} + ${s}`,pool(deep,s,'?'));
        if(j===1)return ask(`A high pool measures ${all} m². When water recedes it covers ${deep} m². How large is the exposed shelf?`,
          'Shelf (m²)',s,`Compare the two surface areas. ${all} − ${deep}`,pool(deep,'?',all));
        return ask(`A pool at high water covers ${all+t} m², including shelves of ${s} m² and ${t} m². How much surface remains when both shelves drain?`,
          'Area (m²)',deep,`Remove both shelves. ${all+t} − ${s} − ${t}`,pool('?',s+' + '+t,all+t));
      }),
    lesson('Cut out an island',
      'A dry island takes a bite out of the pool. Multiply the outer length and width, then remove the island area. Reverse that subtraction to restore missing dimensions.',
      (int,j)=>{
        const a=int(24,54),b=int(13,21),c=int(7,16),d=int(3,10),wet=a*b-c*d;
        if(!j)return ask(`A pool fits a ${a} m by ${b} m rectangle except for a dry island ${c} m by ${d} m. What area is wet?`,
          'Wet area (m²)',wet,`Subtract the island. ${a} × ${b} − ${c} × ${d}`,island(a,b,c,d));
        if(j===1)return ask(`The outer rectangle is ${a} m by ${b} m. Water occupies ${wet} m². A rectangular island is ${c} m long. How wide is it?`,
          'Width (m)',d,`Divide the dry area by the island length. (${a} × ${b} − ${wet}) ÷ ${c}`,island(a,b,c,'?'));
        return ask(`Water covers ${wet} m² around a dry island ${c} m by ${d} m. Together they form a rectangle ${b} m wide. How long is it?`,
          'Length (m)',a,`Restore the full area before dividing. (${wet} + ${c} × ${d}) ÷ ${b}`,island('?',b,c,d));
      }),

    lesson('Turn rain into liters',
      'One millimeter over one square meter equals one liter. Multiply depth in millimeters by area in square meters. When part of a shower evaporates, use only the depth that remains.',
      (int,j)=>{
        const area=int(15,80),rain=int(9,25),lost=int(2,7);
        if(!j)return ask(`A uniform shower drops ${rain} mm on ${area} m². How many liters land there?`,
          'Liters',area*rain,`Count the one liter sheets. ${rain} × ${area}`,
          table('Multiply rain depth by marsh area.',['Rain','Area','Liters'],[rain+' mm',area+' m²','?']));
        if(j===1)return ask(`Rain spreads ${area*rain} liters evenly over ${area} m². How deep is the rain in millimeters?`,
          'Rain (mm)',rain,`Each liter per square meter gives a millimeter. ${area*rain} ÷ ${area}`,
          table('Share all the liters across equal patches.',['Liters','Area','Depth'],[area*rain,area+' m²','? mm']));
        return ask(`A patch gets ${rain} mm of rain. Then ${lost} mm evaporates. How many liters remain across ${area} m²?`,
          'Liters left',area*(rain-lost),`Find the remaining depth. (${rain} − ${lost}) × ${area}`,
          bars('The remaining depth is the gap between these bars.',' mm',['Rain',rain],['Loss',lost]));
      },'One millimeter over one square meter is one liter.'),
    lesson('Split the pool by depth',
      'For a region of constant depth, area in square meters times depth in meters gives cubic meters. Treat each flat region separately before adding its water to the total.',
      (int,j)=>{
        const a=int(11,44),b=int(9,29),d=int(2,10)/10,e=int(11,22)/10,full=fmt(a*d+b*e);
        const view=(x,y,z)=>table('Multiply each area by its own depth.',['Pool','Area (m²)','Depth (m)'],['West',x,y],['East',b,z]);
        if(!j)return ask(`A flat pool covers ${a} m² and is ${d} m deep. What volume does it hold in cubic meters?`,
          'Volume (m³)',a*d,`Multiply base area by depth. ${a} × ${d}`,
          table('A flat base has the same depth throughout.',['Area','Depth','Volume'],[a+' m²',d+' m','? m³']));
        if(j===1)return ask(`The west pool covers ${a} m² at ${d} m deep. The east covers ${b} m² at ${e} m deep. Find their combined volume.`,
          'Volume (m³)',full,`Add the two volumes. ${a} × ${d} + ${b} × ${e}`,view(a,d,e));
        return ask(`Together two flat pools hold ${full} m³. The west covers ${a} m² at ${d} m deep. The east covers ${b} m². Find its depth.`,
          'Depth (m)',e,`Remove the west volume first. (${full} − ${a} × ${d}) ÷ ${b}`,view(a,d,'?'));
      }),
    lesson('Link the basins',
      'A one centimeter change equals ten liters per square meter. Use the transferred liters twice, once for the loss and once for the gain. A wider pool changes less.',
      (int,j)=>{
        const a=int(6,23),factor=int(2,5),rise=int(2,14),b=a*factor,loss=rise*factor,v=10*a*loss;
        const pool=(left,right,tag)=>model('channel','Linked basins','Water leaves the left basin for the right.',[left,right,tag]);
        if(!j)return ask(`A flat basin covers ${a} m². Its level falls ${loss} cm. How many liters leave?`,
          'Liters',v,`Multiply area by centimeters and ten. ${a} × ${loss} × 10`,pool(a+' m²','? L',loss+' cm drop'));
        if(j===1)return ask(`A channel delivers ${v} liters to a basin with a fixed area of ${b} m². How many centimeters does it rise?`,
          'Rise (cm)',rise,`Share liters across the area. ${v} ÷ ${b} ÷ 10`,pool(v+' L',b+' m²','? cm rise'));
        return ask(`A ${a} m² basin drops ${loss} cm. All that water enters a ${b} m² basin. With both areas fixed, how many centimeters does the second basin rise?`,
          'Rise (cm)',rise,`The depth scales inversely with area. ${a} × ${loss} ÷ ${b}`,pool(a+' m²',b+' m²',loss+' cm drop'));
      },'A 1 cm change over 1 m² equals 10 liters.')
  ]);

  scenes.frame=(s,n,cell,whole)=>{
    box(s,[-1.8,-1.8,-.78],[1.8,1.8,-.47],'blue',1,-1.4);
    for(let i=0;i<13;i++){
      const x=(19*i%13)/4-1.5,y=(i*i+2*i)%12/4-1.2;
      box(s,[x-.2,y-.19,-.46],[x+.19,y+.21,-.23+i%4*.045],i%3?'teal':'amber');
    }
    for(let i=0;i<=n;i++){
      const k=3.6*i/n-1.8,w=i===0||i===n?3:1;
      edge(s,[k,-1.8,0],[k,1.8,0],'ivory',w);
      edge(s,[-1.8,k,0],[1.8,k,0],'ivory',w);
    }
    notes(s,n+' across',cell,whole);
  };
  scenes.strips=(s,n,width,overlap)=>{
    for(let i=0;i<3;i++){
      const x=i*1.55-2.57,z=.24*i-.3;
      box(s,[x,-1.23,z-.09],[x+2.1,1.23,z],'ivory',1,-.2);
      face(s,[[x+.07,-1.15,z+.03],[x+2,-1.15,z+.03],[x+2,1.15,z+.03],[x+.07,1.15,z+.03]],'teal');
      if(i)face(s,[[x,-1.17,z+.05],[x+.55,-1.17,z+.05],[x+.55,1.17,z+.05],[x,1.17,z+.05]],'amber');
    }
    notes(s,n+' photos',width+' m wide',overlap+' m shared');
  };
  route('reefs','Reef mosaics',
    'Explore an old photo atlas of the Sapphire Reef. Decode its square frames, missing points and overlapping photographs.',
    'Recover an undistorted map from a tilted image.',[
    lesson('Read a photo quadrat',
      'A quadrat is the square frame in a photograph. Divide the full side by the number of equal cells across. A square cell has area equal to its side times itself.',
      (int,j)=>{
        const n=int(3,10),cell=int(3,14),side=n*cell;
        const frame=(a,b)=>model('frame','Square frame','Each side has equal spacing.',[n,a+' cm each',b+' cm side'],.88,-1.26,3.35);
        if(!j)return ask(`A square photo frame is ${side} cm across with ${n} equal cells per side. How wide is a cell?`,
          'Cell (cm)',cell,`Share the full side. ${side} ÷ ${n}`,frame('?',side));
        if(j===1)return ask(`Each edge has ${n} square cells of side ${cell} cm. How long is the outer edge?`,
          'Side (cm)',side,`Join the widths. ${n} × ${cell}`,frame(cell,'?'));
        return ask(`A square photo spans ${side} cm with ${n} cells per edge. What area does one square cell cover?`,
          'Area (cm²)',cell**2,`Square the cell width. (${side} ÷ ${n})²`,frame('?',side));
      }),
    lesson('Pair the partial squares',
      'Two half squares make one whole. Convert partial squares to whole units before multiplying by the area of each cell.',
      (int,j)=>{
        const full=int(4,26),half=int(2,15),cell=int(2,12),n=full+half/2;
        const view=(a,b,c)=>table('Pair off the half squares.',['Whole','Half','Combined'],[a,b,c]);
        if(!j)return ask(`A marked reef patch fills ${full} whole grid squares and ${half} half squares. How many full squares is that equivalent to?`,
          'Squares',n,`Two halves count as one. ${full} + ${half} ÷ 2`,view(full,half,'?'));
        if(j===1)return ask(`A patch totals ${n} square units with ${full} whole squares. The rest are halves. How many half squares are there?`,
          'Half squares',half,`Double the leftover area. (${n} − ${full}) × 2`,view(full,'?',n));
        return ask(`Each grid square represents ${cell} m². A reef patch fills ${full} whole squares and ${half} half squares. What is its area?`,
          'Area (m²)',n*cell,`Apply the cell area after pairing. (${full} + ${half} ÷ 2) × ${cell}`,
          table('The area scale refers to a whole square.',['Whole','Half','Cell'],[full,half,cell+' m²']));
      }),
    lesson('Look past the glare',
      'Leave unreadable points out of the total before taking a percentage. Divide the marked rock points by all readable points. For the count, multiply the readable total by the percentage as a decimal.',
      (int,j)=>{
        const a=int(2,8),r=int(3,17),lost=int(3,24),read=20*a,rock=a*r;
        if(!j)return ask(`A photo has ${read+lost} points. Glare hides ${lost}. Rock is under ${rock} readable points. What percent of readable points show rock?`,
          'Rock (%)',r*5,`Divide by readable points. ${rock} ÷ (${read+lost} − ${lost}) × 100`,
          table('The readable count excludes the hidden points.',['All','Glare','Rock'],[read+lost,lost,rock]));
        if(j===1)return ask(`Glare hides ${lost} of ${read+lost} points. Of the rest, ${r*5}% show rock. How many show rock?`,
          'Rock points',rock,`Use the clear part. (${read+lost} − ${lost}) × ${r*5} ÷ 100`,
          table('Use the rock percentage only on clear points.',['Glare','All','Rock'],[lost,read+lost,r*5+'%']));
        return ask(`Of ${read+lost} points, ${rock} are visible rock. Those are ${r*5}% of readable points. How many points are hidden?`,
          'Hidden',lost,`Find the readable total first. ${read+lost} − ${rock} × 100 ÷ ${r*5}`,
          table('Work back from the readable share.',['All','Rock','Share'],[read+lost,rock,r*5+'%']));
      }),
    lesson('Locate the album tile',
      'The first photograph is in row one, column one. Count all preceding full rows and add the column. When reversing, a complete row ends in its last column.',
      (int,j)=>{
        const n=int(6,17),r=int(3,16),c=int(1,n),k=n*(r-1)+c;
        const view=(a,b,t)=>table('Tile numbers run left to right across each row.',['Per row','Row','Column','Tile'],[n,a,b,t]);
        if(!j)return ask(`An album numbers photos from one across rows of ${n}. What number is at row ${r}, column ${c}?`,
          'Tile',k,`Count full rows and the last part. (${r} − 1) × ${n} + ${c}`,view(r,c,'?'));
        if(j===1)return ask(`Photos start at one with ${n} per row. Which row contains tile ${k}?`,
          'Row',r,`Round the row count up. Ceiling of ${k} ÷ ${n}`,view('?','—',k));
        return ask(`Tile ${k} sits in row ${r} of an album with ${n} photos per row numbered from one. Which column is it in?`,
          'Column',c,`Remove all preceding rows. ${k} − (${r} − 1) × ${n}`,view(r,'?',k));
      }),
    lesson('Join the reef strip',
      'Start with the first full photograph. Each following photograph adds its width less the shared strip. There is one fewer join than photographs in a straight row.',
      (int,j)=>{
        const n=int(3,14),width=int(15,30),over=int(2,10),total=width*n-over*(n-1);
        const strip=(a,b)=>model('strips','Photo joins','This detail shows the overlap at two joins.',[a,width,b]);
        if(!j)return ask(`A row has ${n} photos, each ${width} m wide. Each join overlaps ${over} m. How wide is the combined strip?`,
          'Width (m)',total,`Remove one overlap per join. ${n} × ${width} − (${n} − 1) × ${over}`,strip(n,over));
        if(j===1)return ask(`A ${total} m strip uses photos ${width} m wide with ${over} m shared at each join. How many photos are there?`,
          'Photos',n,`After the first, count new widths. 1 + (${total} − ${width}) ÷ (${width} − ${over})`,strip('?',over));
        return ask(`A strip of ${n} photos, each ${width} m wide, spans ${total} m. What is the equal overlap at each join?`,
          'Overlap (m)',over,`Share the repeated width. (${n} × ${width} − ${total}) ÷ (${n} − 1)`,strip(n,'?'));
      }),
    lesson('Correct a tilted view',
      'In this image model, only the vertical dimension shrinks. Use its visible fraction to scale heights or areas. Divide by that fraction to restore the original.',
      (int,j)=>{
        const pct=5*int(9,18),h=int(3,14)*20,v=h*pct/100,w=int(9,25);
        const view=(a,b)=>ratio('The cyan part shows the visible fraction.',a+' cm true',b+' cm seen',pct+'%',pct/100);
        if(!j)return ask(`The camera shows ${pct}% of true height. A frame is ${h} cm tall. How tall does it appear on the scaled photo?`,
          'Visible (cm)',v,`Apply the visible fraction. ${h} × ${pct} ÷ 100`,view(h,'?'));
        if(j===1)return ask(`A patch appears ${v} cm tall at ${pct}% of true height. How tall is the patch?`,
          'Height (cm)',h,`Undo the squeeze. ${v} × 100 ÷ ${pct}`,view('?',v));
        return ask(`A rectangle in a photo is ${w} cm wide and ${v} cm tall. Only height shrank to ${pct}% of its original value. What was its true area?`,
          'Area (cm²)',w*h,`Restore height and multiply by width. ${w} × ${v} × 100 ÷ ${pct}`,
          table('One direction keeps its full scale.',['Width','Height','Retained'],[w+' cm',v+' cm',pct+'%']));
      })
  ]);

  scenes.ridge=(s,base,rise,tagline)=>{
    const faceAt=y=>[[-2.43,y,-.74],[2.43,y,-.74],[.66,y,1.08]];
    const a=faceAt(-1.4),b=faceAt(1.4);
    face(s,a,'amber');face(s,b,'amber');
    for(let i=0;i<3;i++){
      const j=(i+1)%3;
      face(s,[a[i],a[j],b[j],b[i]],i===2?'ivory':'amber',.66);
      edge(s,a[i],a[j],'ivory',2.1);
    }
    edge(s,[.66,-1.42,-.74],[.66,-1.42,1.08],'cyan');
    tag(s,[-.54,-1.55,-1.06],base);tag(s,[1.38,-1.52,.76],rise,'cyan');
    tag(s,[-1.37,1.42,1.02],tagline,'amber');
  };
  const ridge=(a,b,c)=>model('ridge','A straight sand ridge','The end is a triangle with a vertical height.',[a+' m',b+' m',c],.36,-1.11,3.96);
  route('dunes','Moving dunes',
    'In the wind archive of Copper Basin, follow a wandering line of ridges and recover a missing layer of sand.',
    'Explain how one volume of sand can leave two very different depths.',[
    lesson('Follow a wandering crest',
      'Set east as positive on the map. An eastward shift adds to a position. A westward shift subtracts from it. Keep a displacement separate from the final position.',
      (int,j)=>{
        const east=int(15,39),west=int(2,13),start=int(7,30);
        if(!j)return ask(`A crest moves ${east} m east, then ${west} m west. How far east of its start does it end?`,
          'East (m)',east-west,`Subtract the return. ${east} − ${west}`,
          bars('The westward shift cancels part of the first shift.',' m',['East',east],['West',west]));
        if(j===1)return ask(`After moving ${east} m east, a crest slips back west. It ends ${east-west} m east of its start. How far west did it slip?`,
          'West (m)',west,`Compare the peak and final shifts. ${east} − ${east-west}`,
          log('Measure the retreat from the farthest point.',['Peak',east+' m'],['Return','? m'],['End',east-west+' m']));
        return ask(`A crest starts ${start} m east of a post, then moves ${east} m east and ${west} m west. How far east of the post is it now?`,
          'Position (m)',start+east-west,`Apply both moves. ${start} + ${east} − ${west}`,
          log('Use the starting position before the two moves.',['Start',start+' m'],['East',east+' m'],['West',west+' m']));
      }),
    lesson('Read the ridge spacing',
      'Count one interval per pair of neighboring crests. A row with ten crests has nine gaps. Share the total span between the first and last equally across the gaps.',
      (int,j)=>{
        const n=int(4,14),gap=int(6,32),span=(n-1)*gap,offset=int(4,18);
        const view=(a,b,c)=>table('First and last crests are both included.',['Crests','Spacing','Span'],[a,b+' m',c+' m']);
        if(!j)return ask(`There are ${n} evenly spaced crests. The first and last are ${span} m apart. Find the spacing.`,
          'Spacing (m)',gap,`Divide by the gaps. ${span} ÷ (${n} − 1)`,view(n,'?',span));
        if(j===1)return ask(`Crests are ${gap} m apart. A line covers ${span} m from first to last. How many crests are on the line?`,
          'Crests',n,`Add the first crest to the gap count. ${span} ÷ ${gap} + 1`,view('?',gap,span));
        return ask(`The first crest is ${offset} m from a marker. A row of ${n} crests continues away at ${gap} m spacing. How far is the last from the marker?`,
          'Distance (m)',offset+span,`Start with the offset. ${offset} + (${n} − 1) × ${gap}`,
          table('Measure from the post before counting the gaps.',['First','Crests','Spacing'],[offset+' m',n,gap+' m']));
      }),
    lesson('Find the sand grade',
      'Grade is vertical rise divided by horizontal run, as a percentage. Use the flat distance along the map, even when the sloping surface is longer.',
      (int,j)=>{
        const n=int(2,12),run=20*n,grade=5*int(2,10),rise=run*grade/100,base=int(6,30);
        const view=(a,b)=>triangle('The base gives the horizontal run.',a+' m',b+' m','?%');
        if(!j)return ask(`A dune rises ${rise} m over a horizontal run of ${run} m. What is its percent grade?`,
          'Grade (%)',grade,`Compare rise to run. ${rise} ÷ ${run} × 100`,view(run,rise));
        if(j===1)return ask(`A face has ${grade}% grade along a horizontal run of ${run} m. What is the rise?`,
          'Rise (m)',rise,`Multiply the run by the decimal grade. ${run} × ${grade} ÷ 100`,
          triangle('Rise is a fraction of the horizontal run.',run+' m','? m',grade+'%'));
        return ask(`A path climbs from elevation ${base} m to ${base+rise} m at ${grade}% grade. How long is its horizontal run?`,
          'Run (m)',run,`Use the elevation difference. (${base+rise} − ${base}) × 100 ÷ ${grade}`,
          triangle('Find the rise between the two elevations.','? m',grade+'%',base+' to '+(base+rise)+' m'));
      }),
    lesson('Slice a dune',
      'A triangular cross section covers half a rectangle with the same base and vertical height. Double a known area before dividing to recover one missing dimension.',
      (int,j)=>{
        const b=int(20,59),h=int(4,17),area=b*h/2;
        if(!j)return ask(`A triangular dune section has base ${b} m and vertical height ${h} m. What area does it cover?`,
          'Area (m²)',area,`Take half the rectangle. ${b} × ${h} ÷ 2`,ridge(b,h,'? m²'));
        if(j===1)return ask(`A triangular section covers ${area} m² over a base of ${b} m. Find its vertical height.`,
          'Height (m)',h,`Double the triangle area first. ${area} × 2 ÷ ${b}`,ridge(b,'?',area+' m²'));
        return ask(`Two identical triangular sections cover ${area*2} m² together. Each stands ${h} m high. How wide is one base?`,
          'Base (m)',b,`Together they make a rectangle. ${area*2} ÷ ${h}`,ridge('?',h,area*2+' m² pair'));
      }),
    lesson('Stretch a sand ridge',
      'Slide the same end shape along a straight ridge. Each meter of length adds one slice of that area. Multiply the cross section by length for the volume.',
      (int,j)=>{
        const b=int(20,52),h=int(3,12),len=int(12,70),area=b*h/2;
        if(!j)return ask(`Every slice of a straight ridge covers ${area} m². The ridge is ${len} m long. What is its volume?`,
          'Volume (m³)',area*len,`Multiply area by length. ${area} × ${len}`,ridge('?','?',area+' m² end, '+len+' m'));
        if(j===1)return ask(`A ridge holds ${area*len} m³ of sand with a constant cross section of ${area} m². How long is it?`,
          'Length (m)',len,`Share volume across the section. ${area*len} ÷ ${area}`,ridge('?','?',area+' m², ? length'));
        return ask(`A straight ridge has a constant triangular end ${b} m wide and ${h} m high. It runs ${len} m. What is its volume?`,
          'Volume (m³)',area*len,`Find one end area first. ${b} × ${h} ÷ 2 × ${len}`,ridge(b,h,len+' m long'));
      }),
    lesson('Spread the drift',
      'Keep the total volume fixed when sand changes shape. Multiplying area by depth gives the same product on both sides if all the sand arrives.',
      (int,j)=>{
        const a=int(15,75),k=int(2,5),d=int(4,19),v=a*k*d;
        const view=(x,y,z)=>table('With no losses, the two volume products match.',['Strip','Area (m²)','Depth (cm)'],['Source',a,x],['Drift',y,z]);
        if(!j)return ask(`Wind removes ${k*d} cm uniformly from ${a} m². It spreads all the sand evenly over ${a*k} m². How deep is the new drift?`,
          'Depth (cm)',d,`Divide by the new area. ${k*d} × ${a} ÷ ${a*k}`,view(k*d,a*k,'?'));
        if(j===1)return ask(`An even ${k*d} cm layer over ${a} m² spreads into a drift ${d} cm deep without loss. What area does the drift cover?`,
          'Area (m²)',a*k,`Divide by the new depth. ${k*d} × ${a} ÷ ${d}`,view(k*d,'?',d));
        const lost=20*int(1,3);
        return ask(`Wind removes ${k*d} cm of sand from ${a} m². Only ${lost}% of it reaches a ${a*k} m² patch. How deep is that even deposit?`,
          'Depth (cm)',v*lost/100/(a*k),`Scale the volume before spreading. ${k*d} × ${a} × ${lost} ÷ 100 ÷ ${a*k}`,
          table('Only the indicated share arrives.',['Source','Depth','Arrives','Patch'],[a+' m²',k*d+' cm',lost+'%',a*k+' m²']));
      })
  ]);

  function bird(s,x,y,z,color='ivory'){
    for(const d of [-1,1])face(s,[[x+.16,y,z],[x-.14,y,z],[x-.12,y+d*.29,z+.12]],color);
  }
  scenes.route=(s,a,b,c)=>{
    box(s,[-2.73,-1.57,-.83],[2.73,1.57,-.61],'blue',.76,-1.29);
    const p=[-2.1,-1.08,-.52],q=[2.1,-1.08,-.52],r=[2.1,1.23,-.52];
    for(const [x,y] of [p,q,r])box(s,[x-.36,y-.24,-.64],[x+.36,y+.24,-.48],'sage');
    edge(s,p,q,'ivory',2);edge(s,q,r,'ivory',2);edge(s,p,r,'amber',3);
    for(let i=0;i<3;i++)bird(s,-.55+i*.55,.01+i*.27,.27);
    tag(s,[0,-1.53,-.53],a+' km');tag(s,[2.38,.27,.26],b+' km');tag(s,[-1.38,.73,.87],c,'amber');
  };
  scenes.flocks=(s,a,b,c)=>{
    sea(s,-.7);
    for(const [x,y] of [[-2.23,-.89],[-.75,.85]]){
      for(let i=-2;i<=2;i++)bird(s,x-.39*Math.abs(i),y+i*.44,.13,i?'ivory':'amber');
      push(s,[x+.32,y,.19],[x+2.44,y,.19],'cyan');
    }
    notes(s,a,b,c);
  };
  route('migration','Migration routes',
    'Follow two painted flocks across the lake atlas. Their travel log combines rest days, local clocks and branching paths.',
    'Find where a faster flock catches another flock on the same route.',[
    lesson('Read the flight calendar',
      'Elapsed time includes both movement and stops. Add all the intervals. For an unknown rest, remove the moving days from the total duration.',
      (int,j)=>{
        const a=int(4,16),b=int(4,14),pause=int(2,11),start=int(5,24);
        const view=(x,y,z)=>log('Follow the journey in time order.',['First',x+' days'],['Stop',y+' days'],['Last',z+' days']);
        if(!j)return ask(`A flock travels ${a} days, rests ${pause} days and travels ${b} more days. How many days pass?`,
          'Elapsed days',a+pause+b,`Include the stopover. ${a} + ${pause} + ${b}`,view(a,pause,b));
        if(j===1)return ask(`A trip takes ${a+b+pause} days. Travel takes ${a} days before the stop and ${b} days after. How many days were spent resting?`,
          'Rest days',pause,`Remove both legs. ${a+b+pause} − ${a} − ${b}`,view(a,'?',b));
        return ask(`A flock leaves at dawn on day ${start}. It travels for ${a+b} full days and rests for ${pause} full days. On what day does it arrive at dawn?`,
          'Day number',start+a+b+pause,`Advance the starting day. ${start} + ${a+b} + ${pause}`,
          log('Dawn marks the beginning of each day.',['Start',start],['Moving',a+b],['Rest',pause]));
      }),
    lesson('Compare moving days',
      'Divide distance by days in flight to find distance per moving day. For travel time, divide the route length by the daily distance before adding rest days.',
      (int,j)=>{
        const n=int(3,18),p=int(2,10),v=int(5,28)*10;
        const view=(a,b,c)=>table('Moving days exclude time at the lake.',['Total days','Rest','Route'],[a,b,c+' km']);
        if(!j)return ask(`A ${n*v} km trip takes ${n+p} days including ${p} rest days. Find the average kilometers per moving day.`,
          'Km per moving day',v,`Count only the moving days. ${n*v} ÷ (${n+p} − ${p})`,view(n+p,p,n*v));
        if(j===1)return ask(`A trip lasts ${n+p} days with ${p} rest days. The flock moves ${v} km each travel day. How far did it go?`,
          'Distance (km)',n*v,`Multiply only the travel days. (${n+p} − ${p}) × ${v}`,
          table('Use the rate on moving days only.',['Total days','Rest','Km per day'],[n+p,p,v]));
        return ask(`A flock covers ${n*v} km at ${v} km per moving day, with ${p} additional rest days. How many days pass?`,
          'Elapsed days',n+p,`Add the pauses after dividing. ${n*v} ÷ ${v} + ${p}`,
          table('Add the pause to the time in motion.',['Route','Km per day','Rest'],[n*v+' km',v,p+' days']));
      }),
    lesson('Sync the lookout clocks',
      'A clock ahead shows a later hour at the same instant. Subtract its offset to return to home time. A clock behind needs the opposite adjustment.',
      (int,j)=>{
        const from=int(1,4),offset=int(2,9),time=int(2,9),to=from+offset+time;
        const view=(a,b,c)=>table('Use one clock to compare both sightings.',['Home hour','Away hour','Ahead'],[a,b,c+' h']);
        if(!j)return ask(`At home hour ${from}, a distant clock is ${offset} hours ahead. What hour does it show?`,
          'Away hour',from+offset,`Move the clock forward. ${from} + ${offset}`,view(from,'?',offset));
        if(j===1)return ask(`A flock leaves at home hour ${from} and arrives at away hour ${to}. The away clock is ${offset} hours ahead. How many hours passed?`,
          'Hours',time,`Convert arrival to home time. ${to} − ${offset} − ${from}`,view(from,to,offset));
        return ask(`A flock leaves at home hour ${from}, travels ${time} hours and arrives at away hour ${to}. How many hours ahead is the away clock?`,
          'Offset (h)',offset,`Compare the two arrival readings. ${to} − (${from} + ${time})`,view(from,to,'?'));
      },'Use a 24 hour clock. All readings are on one calendar date.'),
    lesson('Take the diagonal',
      'On a flat chart, an eastward leg and a northward leg form a right angle. The diagonal squared equals the sum of their squares. Compare it with the bent route.',
      (int,j)=>{
        const k=int(2,21),a=3*k,b=4*k,c=5*k;
        const view=(x,y,z)=>model('route','Two routes','The amber route cuts across the right angle.',[x,y,z],.73);
        if(!j)return ask(`A route goes ${a} km east and ${b} km north on a flat map. What straight distance links the endpoints?`,
          'Direct (km)',c,`Use the right triangle. √(${a}² + ${b}²)`,view(a,b,'? km'));
        if(j===1)return ask(`A direct route is ${c} km. The endpoint lies ${a} km east and some distance north. How far north?`,
          'North (km)',b,`Subtract the east leg squared. √(${c}² − ${a}²)`,view(a,'?',c+' km'));
        return ask(`A route goes ${a} km east and ${b} km north. How many kilometers would the straight shortcut save?`,
          'Saved (km)',a+b-c,`Compare both lengths. ${a} + ${b} − √(${a}² + ${b}²)`,view(a,b,'? direct'));
      }),
    lesson('Average the two routes',
      'Give each bird one vote. Multiply each group size by its route length. Divide the combined distance by the combined number of birds.',
      (int,j)=>{
        const a=int(3,14),b=int(2,11),x=int(14,80),k=int(2,9),y=x+k*(a+b),total=a*x+b*y;
        const view=(u,v)=>table('Each member flies its own full route.',['Route','Birds','Km each'],['Island',a,u],['Coast',b,v]);
        if(!j)return ask(`${a} birds each fly ${x} km and ${b} others each fly ${y} km. Add the distances of all the birds.`,
          'Total (km)',total,`Sum both groups. ${a} × ${x} + ${b} × ${y}`,view(x,y));
        if(j===1)return ask(`${a} birds each fly ${x} km. Another ${b} birds each fly ${y} km. What is the mean distance per bird?`,
          'Mean (km)',x+k*b,`Share all the distance. (${a} × ${x} + ${b} × ${y}) ÷ (${a} + ${b})`,view(x,y));
        return ask(`The mean across both routes is ${x+k*b} km per bird. ${a} birds flew ${x} km each. The other ${b} shared a route. How far did each of them fly?`,
          'Coast (km)',y,`Recover the missing group total. (${x+k*b} × (${a} + ${b}) − ${a} × ${x}) ÷ ${b}`,view(x,'?'));
      }),
    lesson('Catch the lead flock',
      'On the same straight route, the rear flock gains the difference in speeds each hour. Divide the gap by that difference to find the meeting time.',
      (int,j)=>{
        const slow=int(20,51),gap=int(4,18),fast=slow+gap,t=int(2,10);
        const view=(speed,lead)=>model('flocks','Flocks in line','Both flocks travel in the same direction.',[speed+' km/h',slow+' km/h',lead+' km lead']);
        if(!j)return ask(`A flock flying ${fast} km/h follows one flying ${slow} km/h on the same line. How many kilometers does it gain each hour?`,
          'Gain (km/h)',gap,`Subtract their rates. ${fast} − ${slow}`,view(fast,'?'));
        if(j===1)return ask(`A flock at ${fast} km/h trails a flock at ${slow} km/h by ${gap*t} km. How many hours until they meet?`,
          'Hours',t,`Use their closing speed. ${gap*t} ÷ (${fast} − ${slow})`,view(fast,gap*t));
        return ask(`A flock at ${slow} km/h is ${gap*t} km ahead. Another catches up in ${t} hours. How fast is the rear flock?`,
          'Speed (km/h)',fast,`Add the required gain. ${slow} + ${gap*t} ÷ ${t}`,view('?',gap*t));
      },'Speeds are constant and both flocks follow the same straight line.')
  ]);

  scenes.screens=(s,top,bottom,result)=>{
    for(const z of [-.37,.57]){
      box(s,[-1.72,-1.04,z-.08],[1.72,1.04,z],z<0?'teal':'sage',.62);
      for(let i=0;i<7;i++)edge(s,[-1.51+.5*i,-1.03,z],[-1.51+.5*i,1.02,z],'ivory',1.2);
    }
    for(let x=-1;x<=1;x++)push(s,[x,0,1.47],[x,0,-1.26]);
    tag(s,[-2.05,-.37,.85],top);tag(s,[2.04,-.37,-.19],bottom,'sage');tag(s,[0,-1.1,-1.25],result);
  };
  scenes.light=(s,incoming,back,down)=>{
    box(s,[-2.21,-.91,-.3],[2.18,.91,-.12],'teal',.93);
    push(s,[-1.56,0,1.52],[0,0,-.09]);
    push(s,[0,0,-.09],[1.56,0,1.52],'ivory');
    push(s,[0,0,-.26],[0,0,-1.48],'cyan');
    tag(s,[-2.06,0,1.07],incoming+' in','amber');tag(s,[2.04,0,1.07],back+' back');
    tag(s,[.78,-.36,-1.29],down+' through','cyan');
  };
  route('canopy','Canopy light',
    'Read a day of light measurements above and below the canopy. Slide filters into a model to see where the brightness goes.',
    'Match a whole day of changing brightness with one steady exposure.',[
    lesson('Catch the sun patches',
      'A window of light lasts from its first minute mark to its last. Subtract the starting mark from the ending mark. Skip every dark interval.',
      (int,j)=>{
        const start=int(4,26),d=int(6,34),b=start+d,c=b+int(4,13),extra=int(4,23);
        if(!j)return ask(`Sun reaches a spot at minute ${start} and leaves at minute ${b}. How many minutes of light did it get?`,
          'Minutes',d,`Use the gap. ${b} − ${start}`,log('Only the bright window counts.',['Start',start+' min'],['End',b+' min']));
        if(j===1)return ask(`A spot brightens at minute ${start} for ${d} minutes, then stays dark for ${c-b} minutes. When does the next bright spell start?`,
          'Minute mark',c,`Advance through both spans. ${start} + ${d} + ${c-b}`,
          log('The second spell begins after the gap.',['Start',start],['Bright',d+' min'],['Dark',c-b+' min']));
        return ask(`A spot is sunny from minute ${start} to ${b} and again from minute ${c} to ${c+extra}. How many minutes of sunlight does it get?`,
          'Sunny minutes',d+extra,`Join the two lit windows. (${b} − ${start}) + (${c+extra} − ${c})`,
          log('The dark window separates two sunny ones.',['On',start],['Off',b],['On',c],['Off',c+extra]));
      }),
    lesson('Compare the light meters',
      'Treat the reading above as the whole. Divide the reading below by that whole and multiply by one hundred. For the blocked share, subtract from one hundred percent.',
      (int,j)=>{
        const k=int(2,17),p=5*int(2,18),a=100*k,b=k*p;
        if(!j)return ask(`A meter above the canopy reads ${a} units. A meter below reads ${b}. What percent reaches the lower meter?`,
          'Through (%)',p,`Take the ratio. ${b} ÷ ${a} × 100`,bars('Compare both meters on one scale.','',['Above',a],['Below',b]));
        if(j===1)return ask(`The top meter reads ${a} units. The lower meter receives ${p}% of that. What is its reading?`,
          'Units',b,`Scale the incoming light. ${a} × ${p} ÷ 100`,
          table('The upper reading is the starting amount.',['Above','Share','Below'],[a,p+'%','?']));
        return ask(`The lower meter reads ${b} units. The canopy blocked ${100-p}% of the original light. How many units came in?`,
          'Incoming',a,`Divide by the part that got through. ${b} × 100 ÷ (100 − ${100-p})`,
          table('Use the remaining percentage.',['Below','Blocked','Above'],[b,100-p+'%','?']));
      }),
    lesson('Stack two filters',
      'The second filter acts on what leaves the first. Multiply the two transmitted fractions. To recover an unknown pass rate, compare the final reading with the light entering that filter.',
      (int,j)=>{
        const p=int(2,9)*10,q=int(2,9)*10,n=int(2,15)*100,v=n*p*q/10000;
        const view=(a,b)=>model('screens','Two shade screens','Light crosses the upper screen first.',[p+'%',a+'%',b],.29);
        if(!j)return ask(`A top filter transmits ${p}% of light. A lower filter transmits ${q}% of what reaches it. What percent passes both?`,
          'Through (%)',p*q/100,`Multiply the two fractions. ${p} × ${q} ÷ 100`,view(q,'?%'));
        if(j===1)return ask(`Of ${n} light units, ${p}% pass the first filter. Of those, ${q}% pass the second. How many units emerge?`,
          'Light units',v,`Apply the two filters. ${n} × ${p} ÷ 100 × ${q} ÷ 100`,view(q,n+' in'));
        return ask(`Of ${n} incoming units, ${p}% pass the first filter. Only ${v} units emerge after the second. What percent passes the second filter itself?`,
          'Second (%)',q,`Find the second input first. ${v} × 100 ÷ (${n} × ${p} ÷ 100)`,view('?',v+' out'));
      }),
    lesson('Trace three light paths',
      'The incoming light is divided into reflected, transmitted and absorbed amounts. Together their percentages add to a hundred. Use the same incoming total for all three.',
      (int,j)=>{
        const a=int(6,34),b=int(9,35),k=int(2,14),r=100-a-b;
        const view=(x,y,z)=>model('light','Three light paths','The sheet absorbs the untraced part.',[x,y,z],.26);
        if(!j)return ask(`A sheet gets ${100*k} light units. It reflects ${a*k} and transmits ${b*k}. How many units does it absorb?`,
          'Absorbed',r*k,`Account for both exits. ${100*k} − ${a*k} − ${b*k}`,view(100*k,a*k,b*k));
        if(j===1)return ask(`A sheet absorbs ${r}% and transmits ${b}% of incoming light. What percent does it reflect?`,
          'Reflected (%)',a,`Remove both known shares. 100 − ${r} − ${b}`,view('All','?%',b+'%'));
        return ask(`A sheet receives ${100*k} units. It reflects ${a}% and absorbs ${k*r} units. How many pass through?`,
          'Through',k*b,`Convert reflection to units first. ${100*k} × (100 − ${a}) ÷ 100 − ${k*r}`,view(100*k,a+'%','?'));
      }),
    lesson('Halve the light',
      'Each sheet passes half the remaining brightness. Halve once per layer, or double once per layer to work back to the source.',
      (int,j)=>{
        const layers=int(2,6),end=int(4,28),start=2**layers*end,more=int(1,3);
        const view=(a,n,b)=>table('Each sheet halves the incoming reading.',['Above','Sheets','Below'],[a,n,b]);
        if(!j)return ask(`${start} light units cross ${layers} sheets. Each lets half through. How many units get out?`,
          'Units out',end,`Halve once per sheet. ${start} ÷ 2^${layers}`,view(start,layers,'?'));
        if(j===1)return ask(`After ${layers} sheets that each pass half the light, ${end} units remain. What was the original reading?`,
          'Units in',start,`Undo each halving. ${end} × 2^${layers}`,view('?',layers,end));
        return ask(`${start*2**more} light units arrive. There are ${layers} sheets, then ${more} more. Each passes half. How many units are blocked altogether?`,
          'Blocked',start*2**more-end,`Take away what gets through. ${start*2**more} − ${start*2**more} ÷ 2^(${layers} + ${more})`,
          view(start*2**more,layers+' + '+more,'?'));
      }),
    lesson('Total the daily light',
      'Multiply a steady reading by its duration to count light units received. Add all the intervals. Divide that total by the full duration to find an equivalent steady rate.',
      (int,j)=>{
        const a=int(2,6),b=int(2,6),u=int(3,17),v=u+(a+b)*int(1,5),sum=a*u+b*v;
        const view=(x,y)=>table('Each reading lasts for the hours shown.',['Spell','Units per h','Hours'],['Dim',u,a],['Bright',x,y]);
        if(!j)return ask(`A patch receives ${u} light units per hour for ${a} hours. How many units does it get?`,
          'Light units',u*a,`Multiply by the duration. ${u} × ${a}`,
          table('The same rate applies for every hour.',['Units per h','Hours','Total'],[u,a,'?']));
        if(j===1)return ask(`A patch gets ${u} units per hour for ${a} hours, then ${v} per hour for ${b} hours. How many units arrive in total?`,
          'Total units',sum,`Add both spells. ${u} × ${a} + ${v} × ${b}`,view(v,b));
        return ask(`A patch gets ${u} units per hour for ${a} hours, then ${v} per hour for ${b} hours. What steady rate over the same time gives the same total?`,
          'Units per hour',sum/(a+b),`Share all the units across all hours. (${u} × ${a} + ${v} × ${b}) ÷ (${a} + ${b})`,view(v,b));
      })
  ]);

  function wheel(a,b){
    const x=80,y=64,r=51;
    return art('The sky wheel has eight equal sectors.',many(8,i=>{
      const p=j=>[x+r*cos((j-2)*tau/8),y+r*sin((j-2)*tau/8)];
      return poly([[x,y],...many(6,k=>p(i+k/5))],i<a?'cyan':i>=4&&i<4+b?'amber':'muted',i<a||i>=4&&i<4+b?.57:.06);
    }),txt(223,87,a+' east','cyan'),txt(223,60,b+' west','amber'),txt(223,29,'?% covered'));
  }
  function cloud(s,x,y,z){
    for(const [dx,dz,r] of [[-.69,-.07,.49],[.73,-.09,.44],[0,.12,.67]]){
      s.surface((u,v)=>[x+dx+1.11*r*cos(u)*cos(v),y+r*sin(u)*cos(v),z+dz+r*sin(v)],
        {u:[0,tau],v:[-1.5,1.5],nu:10,nv:7,color:s.colors.ivory,alpha:.94});
    }
  }
  scenes.deck=(s,bottom,top,base)=>{
    box(s,[-2.44,-1.33,-1.32],[2.44,1.33,-1.11],'slate');
    cloud(s,-.31,0,.39);
    edge(s,[1.54,-.17,-.14],[1.54,-.17,1.18],'amber',3);
    for(const z of [-.14,1.18])edge(s,[1.19,-.17,z],[1.86,-.17,z],'cyan');
    tag(s,[1.85,-.17,1.38],top+' m');tag(s,[1.85,-.17,-.37],bottom+' m');tag(s,[-1.3,-1.35,-1.13],base);
  };
  scenes.bank=(s,left,right,width,unit)=>{
    cloud(s,-.76,.07,.12);cloud(s,.76,-.11,-.02);
    push(s,[-1.53,-.37,.11],[-2.65,-.37,.11]);
    push(s,[1.59,-.37,.11],[2.68,-.37,.11]);
    notes(s,left+unit,right+unit,width+' m start');
  };
  route('clouds','Cloud watch',
    'Join a fictional sky survey from the high observatory. Compare cloud layers, follow moving edges and edit a movie of the sky.',
    'Match the timing of a cloud movie to the afternoon it records.',[
    lesson('Divide the sky wheel',
      'In this wheel eight equal sectors cover the sky. A single sector is one eighth, or twelve and a half percent. Count only whole covered sectors.',
      (int,j)=>{
        const east=int(1,4),west=int(1,4),n=int(2,12),k=int(1,7),p=k*12.5;
        if(!j)return ask(`An eight sector wheel has ${east} covered sectors on the east and ${west} more on the west. What percent is covered?`,
          'Covered (%)',(east+west)*12.5,`Count all covered sectors. (${east} + ${west}) × 100 ÷ 8`,wheel(east,west));
        if(j===1)return ask(`Each sector of the eight part wheel contains ${n} dots. Clouds fill ${k} sector${k===1?'':'s'} exactly. How many dots are in clear sectors?`,
          'Clear dots',(8-k)*n,`Use the uncovered sectors. (8 − ${k}) × ${n}`,
          table('Only dots in the clear sectors count.',['Covered','Per sector','Clear dots'],[k,n,'?']));
        return ask(`In each of ${n} photos, exactly ${p}% of an eight sector sky wheel is cloudy. How many covered sectors do all the photos show together?`,
          'Covered sectors',n*k,`Count covered sectors per photo first. ${p} ÷ 100 × 8 × ${n}`,
          table('Each picture has the same cloudy share.',['Photos','Cover','Sectors'],[n,p+'%','? total']));
      }),
    lesson('Measure a cloud layer',
      'Read top and base from the same height reference, then subtract. If one measurement starts at a hilltop, add the hill elevation to express it above sea level.',
      (int,j)=>{
        const base=int(6,24)*100,thick=int(5,29)*50,top=base+thick,h=int(1,5)*100;
        const deck=(low,high,t)=>model('deck','Cloud layer','The bracket runs from cloud base to top.',[low,high,t],.25);
        if(!j)return ask(`A cloud base is ${base} m above sea level and the top is ${top} m above sea level. How thick is it?`,
          'Thickness (m)',thick,`Measure the height difference. ${top} − ${base}`,deck(base,top,'? thickness'));
        if(j===1)return ask(`A layer is ${thick} m thick with its top at ${top} m above sea level. What is the base elevation?`,
          'Base (m)',base,`Drop from the top. ${top} − ${thick}`,deck('?',top,thick+' m layer'));
        return ask(`A hill is ${h} m above sea level. Cloud base is ${base-h} m above the hill. Its top is ${top} m above sea level. How thick is the layer?`,
          'Thickness (m)',thick,`Put both levels on the sea scale. ${top} − (${h} + ${base-h})`,deck('?',top,h+' m hill'));
      }),
    lesson('Time a passing cloud',
      'A rigid cloud moves by one full width between its leading and trailing edges crossing a line. Multiply speed by that time, or divide the width by speed to recover it.',
      (int,j)=>{
        const speed=int(4,18),t=int(12,55),start=int(4,22),width=speed*t;
        if(!j)return ask(`A cloud moving at ${speed} m/s covers a fixed line for ${t} seconds. How wide is it along its motion?`,
          'Width (m)',width,`Multiply speed by duration. ${speed} × ${t}`,
          table('Time begins at the leading edge.',['Speed','Duration','Width'],[speed+' m/s',t+' s','? m']));
        if(j===1)return ask(`A cloud ${width} m across drifts at ${speed} m/s. How many seconds separate its two edges crossing one line?`,
          'Seconds',t,`Divide by drift speed. ${width} ÷ ${speed}`,
          table('Both edges pass the same line.',['Width','Speed','Time'],[width+' m',speed+' m/s','? s']));
        return ask(`A ${width} m cloud reaches a line at second ${start}. The last edge passes at second ${start+t}. How fast does the cloud move?`,
          'Speed (m/s)',speed,`Use the elapsed time. ${width} ÷ (${start+t} − ${start})`,
          log('Use the two edge times for one full width.',['First',start+' s'],['Width',width+' m'],['Last',start+t+' s']));
      },'The model cloud keeps its width and speed.'),
    lesson('Uncover the overlap',
      'A square covered by both layers belongs in the combined count once. Add both lists and subtract one copy of their overlap. Clear squares are outside both lists.',
      (int,j)=>{
        const a=int(24,46),b=int(18,37),c=int(3,17),combined=a+b-c;
        const view=(x,y)=>table('The shared squares belong to both lists.',['High','Low','Both','Either'],[a,b,x,y]);
        if(!j)return ask(`High clouds cover ${a} squares and low clouds cover ${b}. There are ${c} with both. How many have at least one layer?`,
          'Covered squares',combined,`Remove one shared copy. ${a} + ${b} − ${c}`,view(c,'?'));
        if(j===1)return ask(`High clouds cover ${a} squares, low clouds cover ${b}, and ${combined} have at least one layer. How many have both?`,
          'Both layers',c,`The extra count is shared. ${a} + ${b} − ${combined}`,view('?',combined));
        return ask(`A chart has 100 squares. High clouds cover ${a} and low clouds cover ${b}, with ${c} covered by both. How many are clear?`,
          'Clear squares',100-combined,`Remove only unique covered squares. 100 − (${a} + ${b} − ${c})`,view(c,'?'));
      }),
    lesson('Follow both edges',
      'When the two edges move outward, add each shift to the width. For rates, multiply each rate by elapsed time. Work backward by removing the starting width.',
      (int,j)=>{
        const start=int(25,90)*10,a=int(3,16),b=int(4,18),t=int(2,9),end=start+(a+b)*t;
        const bank=(x,y)=>model('bank','Expanding bank','Both edges move away from the center.',[x,y,start,j?' m/min':' m'],.32);
        if(!j)return ask(`A bank starts ${start} m wide. Its left edge expands ${a} m left and its right edge ${b} m right. Find its new width.`,
          'Width (m)',start+a+b,`Add both outward shifts. ${start} + ${a} + ${b}`,bank(a,b));
        if(j===1)return ask(`A cloud starts ${start} m wide. Its edges expand outward at ${a} and ${b} meters per minute. How wide is it after ${t} minutes?`,
          'Width (m)',end,`Combine the two rates. ${start} + (${a} + ${b}) × ${t}`,
          bank(a,b));
        return ask(`A bank widens from ${start} m to ${end} m in ${t} minutes. Its left edge expands ${a} m per minute. What is the outward rate of the right edge?`,
          'Rate (m/min)',b,`Remove the known rate. (${end} − ${start}) ÷ ${t} − ${a}`,bank(a,'?'));
      }),
    lesson('Speed up the sky',
      'Count the intervals between the first and last frame starts. There is one fewer interval than frames. Compare the actual interval with one divided by the playback rate.',
      (int,j)=>{
        const rate=int(8,28),seconds=int(3,16),step=int(3,23),n=rate*seconds+1;
        const view=(a,b)=>table('One frame starts each interval and one ends the sequence.',['Frames','Real gap','Frames/s'],[n,a,b]);
        if(!j)return ask(`A camera catches ${n} frames, one every ${step} seconds. How many real seconds separate the first and last photos?`,
          'Real seconds',(n-1)*step,`Count only the gaps. (${n} − 1) × ${step}`,view(step+' s','—'));
        if(j===1)return ask(`A sky movie shows ${n} frames at ${rate} frames per second. How many seconds separate the start of the first and last frames?`,
          'Screen seconds',seconds,`Divide gaps by frame rate. (${n} − 1) ÷ ${rate}`,view('—',rate));
        return ask(`A photo every ${step} real seconds becomes a movie at ${rate} frames per second. How many times faster than real time does the sky move?`,
          'Speed factor',step*rate,`Count real seconds in one screen second. ${step} × ${rate}`,
          table('Compare the time between consecutive frames.',['Real gap','Frames per s','Factor'],[step+' s',rate,'?']));
      })
  ]);

  scenes.glacier=(s,first,last,rate)=>{
    s.surface((u,v)=>[5.22*u-2.61,3.3*v-1.65,1.9*(2*v-1)**2-.82-.6*u],
      {nu:18,nv:16,color:s.colors.slate});
    s.surface((u,v)=>[4.1*u-2.61,(2*v-1)*(1.1-.45*u),.44-.62*u-.2*(2*v-1)**2+.05*sin(14*u+3*v)],
      {nu:18,nv:9,color:s.colors.cyan});
    for(const x of [1.44,2.24])edge(s,[x,-.82,-.36],[x,.82,-.36],'amber',2);
    push(s,[2.32,-.04,-.01],[1.44,-.04,-.01]);
    notes(s,first,last,rate);
  };
  scenes.ice=(s,block,melt,change)=>{
    box(s,[-2.38,-.86,-1.07],[-.57,.86,.7],'cyan',.66);
    box(s,[.57,-.86,-1.07],[2.38,.86,.7],'ivory',.14);
    box(s,[.57,-.86,-1.07],[2.38,.86,.52],'blue',.77);
    push(s,[-.44,0,-.11],[.44,0,-.11]);
    notes(s,block+' L ice',melt+' L water',change);
  };
  route('glaciers','Glacier valley',
    'Compare maps of Glass Valley taken years apart. Track the ice front, the moving surface and the water stored in the ice.',
    'Balance gains in the upper valley against losses across the lower valley.',[
    lesson('Map the ice front',
      'Use a fixed origin at the head of the valley. When the distance to the ice front gets smaller, the front has retreated. Divide the retreat by elapsed years for an average rate.',
      (int,j)=>{
        const length=int(21,70)*100,years=int(3,13),rate=int(6,38),last=length-rate*years;
        const front=(x,y,t)=>model('glacier','Terminus maps','The arrow points up the valley.',[x+' m first',y+' m last',t],.65);
        if(!j)return ask(`From a fixed valley head the glacier once reached ${length} m. It now reaches ${last} m. How far did the front retreat?`,
          'Retreat (m)',length-last,`Compare front positions. ${length} − ${last}`,front(length,last,'? retreat'));
        if(j===1)return ask(`An ice front ends ${last} m from the head after a retreat of ${rate*years} m. How far away did it start?`,
          'Start (m)',length,`Restore the lost reach. ${last} + ${rate*years}`,front('?',last,rate*years+' m retreat'));
        return ask(`The front moves from ${length} m to ${last} m from the head over ${years} years. Find the average retreat per year.`,
          'Rate (m/year)',rate,`Share the retreat across the years. (${length} − ${last}) ÷ ${years}`,front(length,last,years+' years'));
      }),
    lesson('Balance the year',
      'Water equivalent expresses frozen and melted amounts as depths of liquid water over the same area. Subtract the loss from the gain to get the net addition.',
      (int,j)=>{
        const gain=int(52,96),loss=int(14,39),extra=int(2,10),net=gain-loss;
        if(!j)return ask(`Winter adds ${gain} cm of water equivalent. Summer removes ${loss} cm. How much remains from the year?`,
          'Net gain (cm)',net,`Keep the difference. ${gain} − ${loss}`,
          bars('The two bars use the same water units.',' cm',['Winter',gain],['Summer',loss]));
        if(j===1)return ask(`A whole year adds a net ${net} cm of water equivalent after ${loss} cm melts. How many centimeters accumulated before the melt?`,
          'Added (cm)',gain,`Put back the melt. ${net} + ${loss}`,
          log('The addition has to cover both the melt and the net gain.',['Added','? cm'],['Melt',loss+' cm'],['Net',net+' cm']));
        return ask(`A year adds ${gain} cm of water equivalent. Spring removes ${extra} cm and summer removes ${loss} cm. What net gain remains?`,
          'Net gain (cm)',net-extra,`Combine both losses. ${gain} − ${extra} − ${loss}`,
          bars('Compare the addition with both seasonal losses.',' cm',['Added',gain],['Spring',extra],['Summer',loss]));
      }),
    lesson('Compare rocks on the ice',
      'Measure each rock from its own starting mark. Compare speeds only after putting both displacements on the same clock. The edge can move even while the front retreats.',
      (int,j)=>{
        const edge=int(3,24),diff=int(4,18),middle=edge+diff,n=int(3,14),t=int(2,11);
        const view=(a,b)=>table('Compare the distances over equal time.',['Rock','Meters','Days'],['Center',a,n],['Edge',b,t]);
        if(!j)return ask(`A center rock moves ${middle*n} m in ${n} days. What is its average speed in meters per day?`,
          'Speed (m/day)',middle,`Use distance per day. ${middle*n} ÷ ${n}`,
          table('This record follows a rock on moving ice.',['Distance','Days','Rate'],[middle*n+' m',n,'?']));
        if(j===1)return ask(`A center rock moves ${middle} m per day and an edge rock moves ${edge} m per day. How much farther does the center rock move in ${n} days?`,
          'Extra (m)',diff*n,`Compare at the same duration. (${middle} − ${edge}) × ${n}`,
          bars('Multiply the difference in daily rates by the same time.','',['Center',middle],['Edge',edge]));
        return ask(`A center rock moves ${middle*n} m in ${n} days. An edge rock moves ${edge*t} m in ${t} days. How much greater is the center speed per day?`,
          'Difference (m/day)',diff,`Compare the two daily rates. ${middle*n} ÷ ${n} − ${edge*t} ÷ ${t}`,view(middle*n,edge*t));
      }),
    lesson('Read the ice thickness',
      'Match the surface and bed elevations at one location. Their vertical difference is the thickness. Calculate both thicknesses separately before comparing sites.',
      (int,j)=>{
        const bed=int(20,64)*10,h=int(15,52)*10,b=int(12,28)*10,d=int(3,11)*10;
        const view=(a,c)=>table('Each row describes one vertical slice.',['Site','Surface','Bed'],['A',a+' m',c+' m'],['B',b+h-d+' m',b+' m']);
        if(!j)return ask(`Surface elevation is ${bed+h} m and the rock underneath is at ${bed} m. How thick is the ice?`,
          'Thickness (m)',h,`Subtract the bed level. ${bed+h} − ${bed}`,
          bars('The difference between the two readings is ice.',' m',['Surface',bed+h],['Bed',bed]));
        if(j===1)return ask(`The ice is ${h} m thick under a surface at ${bed+h} m elevation. What is the bed elevation?`,
          'Bed (m)',bed,`Go down one ice thickness. ${bed+h} − ${h}`,
          log('Move down from surface to bed.',['Surface',bed+h+' m'],['Ice',h+' m'],['Bed','? m']));
        return ask(`At A the surface is ${bed+h} m and the bed is ${bed} m. At B the surface is ${b+h-d} m and the bed is ${b} m. How much thicker is A?`,
          'Extra (m)',d,`Compare thicknesses. (${bed+h} − ${bed}) − (${b+h-d} − ${b})`,view(bed+h,bed));
      }),
    lesson('Melt an ice block',
      'The model gives a volume ratio for ice and liquid water. Multiply by the water share to predict the melted volume. Divide by the share to recover the frozen volume.',
      (int,j)=>{
        const a=int(2,24),n=int(2,10),ice=a*10,water=a*9;
        const view=(x,y,t)=>model('ice','A volume change','Both containers have equal bases.',[x,y,t],.36);
        if(!j)return ask(`In this model ${ice} liters of ice melt completely. How many liters of water result?`,
          'Water (L)',water,`Scale by the liquid ratio. ${ice} × 9 ÷ 10`,view(ice,'?','Full melt'));
        if(j===1)return ask(`A block melts to ${water} liters of water. What volume did the original ice occupy in liters?`,
          'Ice (L)',ice,`Use the inverse ratio. ${water} × 10 ÷ 9`,view('?',water,'Full melt'));
        return ask(`Each of ${n} blocks holds ${ice} liters of ice. By how many liters does their combined volume shrink after melting?`,
          'Decrease (L)',a*n,`Each block loses one tenth of its volume. ${n} × ${ice} ÷ 10`,view(ice,'?',n+' blocks'));
      },'In this simplified model, 10 liters of ice become 9 liters of water.'),
    lesson('Balance the valley',
      'When every patch gains or loses a known depth of water equivalent, multiply by area to get volume. Zero net change requires equal volumes, even across different areas.',
      (int,j)=>{
        const a=int(3,18)*100,k=int(2,5),b=a*k,loss=int(2,9)/10,gain=fmt(k*loss),extra=int(3,12)*10;
        const view=(x,y)=>table('Compare total gain with total loss.',['Zone','Area (m²)','Depth (m)'],['Upper',a,gain],['Lower',x,y]);
        if(!j)return ask(`The upper valley gains ${gain} m of water equivalent across ${a} m². What volume of water does that represent?`,
          'Volume (m³)',gain*a,`Multiply area by depth. ${a} × ${gain}`,
          table('Use the upper zone area.',['Area','Gain','Water'],[a+' m²',gain+' m','? m³']));
        if(j===1)return ask(`The upper valley gains ${gain} m across ${a} m². The lower loses ${loss} m across ${b-extra} m². What is the net gain in cubic meters?`,
          'Net gain (m³)',loss*extra,`Subtract the zone volumes. ${gain} × ${a} − ${loss} × ${b-extra}`,view(b-extra,loss));
        return ask(`The upper valley gains ${gain} m across ${a} m². A lower zone of ${b} m² exactly offsets it. What depth was lost across the lower zone?`,
          'Loss (m)',loss,`Spread the same volume over the lower area. ${gain} × ${a} ÷ ${b}`,view(b,'?'));
      },'Use depths of water equivalent uniformly spread over each zone.')
  ]);

  scenes.archive=(s,years,missing,held)=>{
    for(let i=0;i<4;i++){
      const x=i*1.08-2.1;
      box(s,[x,-.85,-.93],[x+.89,.85,.7],i%2?'blue':'teal');
      box(s,[x+.14,-.91,.08],[x+.74,-.87,.47],'ivory');
      for(let j=0;j<3;j++)edge(s,[x+.15,-.94,-.31-.12*j],[x+.7,-.94,-.31-.12*j],'amber',1.6);
    }
    notes(s,years+' years',missing+' gaps',held+' saved');
  };
  scenes.totals=(s,wet,dry,all)=>{
    const a=typeof wet==='number'?wet:1,b=typeof dry==='number'?dry:1;
    for(const [x,n,c] of [[-1.08,a,'blue'],[1.08,b,'amber']]){
      box(s,[x-.61,-.61,-1.16],[x+.61,.61,1.05],'ivory',.16);
      box(s,[x-.61,-.61,-1.16],[x+.61,.61,2.21*n/max(a,b)-1.16],c,.86);
    }
    notes(s,wet+' mm wet',dry+' mm dry',all);
  };
  route('climate','Climate records',
    'Reconstruct the long records of a fictional island station. Use its archive to compare decades, find gaps and separate totals from rates.',
    'Report an observed change per decade without extending it beyond the record.',[
    lesson('Read an anomaly',
      'An anomaly compares a reading with a reference mean. Above means add and below means subtract. When two records straddle the reference, add their distances from it to get their gap.',
      (int,j)=>{
        const base=int(10,28),hot=int(3,32)/10,cold=int(2,25)/10,now=fmt(base+hot);
        if(!j)return ask(`A station has a reference mean of ${base}°C. One annual mean is ${now}°C. How far above the reference is it?`,
          'Anomaly (°C)',hot,`Subtract the reference. ${now} − ${base}`,
          bars('The reference is the comparison level.','°C',['Reference',base],['Annual',now]));
        if(j===1)return ask(`A year is ${cold}°C below the station reference of ${base}°C. What is its mean temperature?`,
          'Mean (°C)',base-cold,`Move below the reference. ${base} − ${cold}`,
          log('The cooler year falls below the baseline.',['Reference',base+'°C'],['Below',cold+'°C'],['Mean','?°C']));
        return ask(`One year was ${cold}°C below a reference. Another was ${hot}°C above that same reference. How much warmer was the second year?`,
          'Difference (°C)',hot+cold,`Cross both sides of the reference. ${cold} + ${hot}`,
          log('Both offsets contribute to the full gap.',['Below',cold+'°C'],['Mean','baseline'],['Above',hot+'°C']));
      }),
    lesson('Join the year blocks',
      'A mean stands for every year behind it. Multiply each mean by its year count, add these totals and divide by all years. Only equal blocks deserve equal weight.',
      (int,j)=>{
        const a=int(5,19),b=int(8,21),u=int(8,22),v=fmt(u+(a+b)/10),mean=fmt(u+b/10);
        const view=(n,x,m,y)=>table('Each annual mean gets equal weight.',['Block','Years','Mean °C'],['A',n,x],['B',m,y]);
        if(!j)return ask(`Two equal decades have means of ${u}°C and ${v}°C. What is the mean for the combined period?`,
          'Mean (°C)',(u+v)/2,`Use equal weights. (${u} + ${v}) ÷ 2`,
          bars('Each bar represents an equal number of years.','°C',['First',u],['Second',v]));
        if(j===1)return ask(`A block of ${a} years averages ${u}°C. The next ${b} years average ${v}°C. What is the mean across all years?`,
          'Mean (°C)',mean,`Weight both blocks by duration. (${a} × ${u} + ${b} × ${v}) ÷ (${a} + ${b})`,view(a,u,b,v));
        return ask(`The combined mean is ${mean}°C. The first ${a} years average ${u}°C. What is the mean of the remaining ${b} years?`,
          'Later mean (°C)',v,`Remove the first block from the total. (${mean} × (${a} + ${b}) − ${a} × ${u}) ÷ ${b}`,view(a,u,b,'?'));
      }),
    lesson('Recover the monthly archive',
      'A complete year has twelve monthly reports. Compare the expected count with the saved reports. For a share, divide by the number originally expected.',
      (int,j)=>{
        const years=5*int(2,14),all=12*years,pct=5*int(11,19),kept=all*pct/100,missing=all-kept;
        const files=(x,y,z)=>model('archive','Station files','These binders are part of a monthly archive.',[x,y,z],.33);
        if(!j)return ask(`Over ${years} full years the station expects one report per month. It has ${kept} saved reports. How many are missing?`,
          'Missing',missing,`Compare with the full set. ${years} × 12 − ${kept}`,files(years,'?',kept));
        if(j===1)return ask(`An archive has ${kept} reports and ${missing} missing months. How many complete calendar years does the record span?`,
          'Years',years,`Restore the missing months. (${kept} + ${missing}) ÷ 12`,files('?',missing,kept));
        return ask(`There are ${kept} monthly reports in a record of ${years} full years. What percent of expected reports are present?`,
          'Present (%)',pct,`Use the full month count. ${kept} ÷ (${years} × 12) × 100`,files(years,'?',kept));
      },'Expect one report for each of 12 months per year.'),
    lesson('Find the wet season share',
      'A station year has a wet and a dry season. Add their totals before comparing the wet share. To recover total rain, divide the known part by its share as a decimal.',
      (int,j)=>{
        const k=int(5,22),p=5*int(11,18),all=100*k,wet=k*p,dry=all-wet;
        const totals=(a,b,t)=>model('totals','Season totals','Compare water depths for both seasons.',[a,b,t],.27);
        if(!j)return ask(`The wet season brings ${wet} mm out of ${all} mm in a year. What percent fell in the wet season?`,
          'Wet (%)',p,`Compare with the full year. ${wet} ÷ ${all} × 100`,
          ratio('A season is one part of the annual rain.',all+' mm',wet+' mm wet','Dry season',p/100));
        if(j===1)return ask(`Wet season rain totals ${wet} mm. Dry season rain totals ${dry} mm. What percent of annual rain belongs to the dry season?`,
          'Dry (%)',100-p,`Use the combined rain. ${dry} ÷ (${wet} + ${dry}) × 100`,totals(wet,dry,'? dry share'));
        return ask(`The wet season accounts for ${p}% of annual rain with ${wet} mm. How many millimeters fell in the dry season?`,
          'Dry (mm)',dry,`Find the full year and subtract. ${wet} × 100 ÷ ${p} − ${wet}`,
          table('Recover the year before removing the wet months.',['Wet share','Wet total','Dry total'],[p+'%',wet+' mm','? mm']));
      }),
    lesson('Compare warm day counts',
      'Use the same temperature threshold in both records. Convert each total to days per year to compare rates across different lengths of record.',
      (int,j)=>{
        const n=int(7,25),m=int(8,32),a=int(6,31),b=int(4,19)+a;
        const view=(x,y)=>table('The threshold is the same across both periods.',['Record','Years','Warm days'],['Early',n,x],['Later',m,y]);
        if(!j)return ask(`A station logs ${n*a} days above its threshold over ${n} years. What is the mean number of such days per year?`,
          'Days per year',a,`Use a single year as the unit. ${n*a} ÷ ${n}`,
          table('Divide the whole count by the years.',['Days','Years','Rate'],[n*a,n,'?']));
        if(j===1)return ask(`A record has ${n*a} warm days in ${n} years. At the same average rate, how many would a block of ${m} years contain?`,
          'Warm days',a*m,`Apply the same annual rate. ${n*a} ÷ ${n} × ${m}`,view(n*a,'?'));
        return ask(`Early records have ${a*n} warm days in ${n} years. Later records have ${b*m} in ${m} years. How many more days per year did the later record average?`,
          'More days per year',b-a,`Compare rates in the same units. ${b*m} ÷ ${m} − ${a*n} ÷ ${n}`,view(n*a,b*m));
      }),
    lesson('Measure the recorded trend',
      'Each decade spans ten years. Divide the change between readings by the number of elapsed decades. This measures the average change over that period even if years fluctuated.',
      (int,j)=>{
        const decade=int(2,9),rate=int(1,15)/10,a=int(8,17),b=fmt(a+rate*decade),year=int(186,192)*10;
        const view=(x,y)=>log('Measure between the dates of the two readings.',[year,x+'°C'],[year+10*decade,y+'°C']);
        if(!j)return ask(`A station average rose ${fmt(rate*decade)}°C over ${decade} decades. What was the mean rise per decade?`,
          'Rise per decade (°C)',rate,`Use the elapsed decades. ${fmt(rate*decade)} ÷ ${decade}`,
          table('The observed change spans the whole record.',['Rise','Decades','Per decade'],[fmt(rate*decade)+'°C',decade,'?']));
        if(j===1)return ask(`At the start the mean was ${a}°C. Across ${decade*10} years the average rise was ${rate}°C per decade. What was the final mean?`,
          'Final mean (°C)',b,`Add the change over all decades. ${a} + ${decade*10} ÷ 10 × ${rate}`,
          table('Convert the elapsed years to decades.',['Start','Years','Per decade'],[a+'°C',decade*10,rate+'°C']));
        return ask(`On a fictional island the mean was ${a}°C in ${year} and ${b}°C in ${year+10*decade}. What was the mean increase per decade?`,
          'Rise per decade (°C)',rate,`Divide change by elapsed decades. (${b} − ${a}) ÷ ((${year+10*decade} − ${year}) ÷ 10)`,view(a,b));
      })
  ]);

  scenes.terrace=(s,first,last,n)=>{
    for(let i=0;i<=n;i++){
      const r=2.18-1.61*i/n,h=2.14/(n+1),z=-1.17+i*h;
      box(s,[-r,-r*.74,z],[r,r*.74,z+h],i===n?'ivory':i%2?'teal':'sage',.96);
      edge(s,[-r,-r*.74,z+h],[r,-r*.74,z+h],'amber',1.4);
    }
    tag(s,[-2,-1.23,-.7],first+' m');tag(s,[.6,0,1.29],last+' m');tag(s,[2.24,.06,.8],n+' climbs','amber');
  };
  function globe(s,x,r){
    s.surface((u,v)=>[x+r*cos(u)*cos(v),r*sin(u)*cos(v),r*sin(v)],
      {u:[0,tau],v:[-PI/2,PI/2],nu:24,nv:12,color:s.colors.blue});
    s.surface((u,v)=>[x+1.03*r*cos(u)*cos(v),1.03*r*sin(u)*cos(v),1.03*r*sin(v)],
      {u:[0,tau],v:[-PI/2,PI/2],nu:12,nv:6,color:s.colors.cyan,wire:true,width:1.1,alpha:.9});
  }
  scenes.paper=(s,x,y,z)=>{
    globe(s,-1.57,1.04);
    const p=(a,b)=>[.44+2.32*a,.13,1.56*b-.81];
    face(s,[p(0,0),p(1,0),p(1,1),p(0,1)],'teal',.85);
    for(let i=0;i<=4;i++)edge(s,p(i/4,0),p(i/4,1),'ivory',1.3);
    for(let i=0;i<=3;i++)edge(s,p(0,i/3),p(1,i/3),'ivory',1.3);
    push(s,[-.39,-.15,0],[.36,-.15,0]);
    tag(s,[1.56,.17,1.08],x+'× wide');tag(s,[2.48,.02,-1.01],y+'× tall');
    tag(s,[-1.53,-.04,-1.41],z,'amber');
  };
  scenes.seam=(s,e,w,t)=>{
    globe(s,0,1.4);
    const point=a=>[1.53*sin(a*PI/180),-1.53*cos(a*PI/180),0];
    const left=180-e,right=180-w;
    for(let i=0;i<20;i++)edge(s,point(-left+(left+right)*i/20),point(-left+(left+right)*(i+1)/20),'amber',3);
    for(const a of [-left,right])s.point(point(a),{color:s.colors.ivory,size:4.5});
    tag(s,[-2.11,0,.71],e+'° E');tag(s,[2.14,0,.71],w+'° W');tag(s,[0,-1.42,-.98],t,'amber');
  };
  route('maps','Map projections',
    'Compare a globe with several paper maps. Read the height of a landmark and see which measurements change on a flat grid.',
    'Choose the shortest longitude gap across a map seam.',[
    lesson('Climb the contours',
      'Each crossing to the next higher contour adds one interval of height. Count the spaces climbed, then multiply by the interval. Reversing the walk undoes the climb.',
      (int,j)=>{
        const base=int(6,24)*10,n=int(2,10),step=int(2,12)*5,top=base+n*step;
        const view=(x,y)=>model('terrace','A contour stack','Each step rises by one contour interval.',[x,y,n],.41);
        if(!j)return ask(`Start at the ${base} m contour. Climb ${n} intervals of ${step} m each. What elevation do you reach?`,
          'Height (m)',top,`Add all rises to the start. ${base} + ${n} × ${step}`,view(base,'?'));
        if(j===1)return ask(`Between ${base} m and ${top} m there are ${n} equal contour intervals. How high is each interval?`,
          'Interval (m)',step,`Share the elevation change. (${top} − ${base}) ÷ ${n}`,view(base,top));
        return ask(`A trail climbs ${n} contour intervals of ${step} m each to reach ${top} m. What elevation did it start at?`,
          'Start (m)',base,`Remove the total rise. ${top} − ${n} × ${step}`,view('?',top));
      }),
    lesson('Cross a saddle',
      'A saddle is a low point between two summits. On a route from one summit down and back up, add drop and climb for total vertical travel. The endpoint difference alone misses the dip.',
      (int,j)=>{
        const s=int(20,65)*10,a=s+int(6,22)*10,b=s+int(4,16)*10;
        const view=(x,y,z)=>art('The trail descends to the saddle and rises again.',
          poly([[13,18],[68,87],[161,47],[255,81],[309,18]],'cyan'),txt(67,108,x+' m'),txt(161,29,y+' m'),txt(257,104,z+' m'));
        if(!j)return ask(`A trail descends from a summit at ${a} m to a saddle at ${s} m. What vertical drop is that?`,
          'Drop (m)',a-s,`Compare their elevations. ${a} − ${s}`,view(a,s,'?'));
        if(j===1)return ask(`From the saddle at ${s} m a walker gains ${b-s} m to the next summit. What is its elevation?`,
          'Summit (m)',b,`Add the gain. ${s} + ${b-s}`,view('?',s,'?'));
        return ask(`A trail descends from ${a} m to ${s} m then rises to ${b} m. Add the vertical drop and climb.`,
          'Vertical travel (m)',a+b-2*s,`Both parts count. (${a} − ${s}) + (${b} − ${s})`,view(a,s,b));
      }),
    lesson('Compare contour spacing',
      'For equal rises, closer contour lines mean a steeper slope. Use actual horizontal distance from the map scale. Divide it by the interval count to recover the average spacing.',
      (int,j)=>{
        const n=int(2,9),gap=int(2,15),scale=int(4,16),width=n*gap;
        if(!j)return ask(`A flat map spans ${width} mm across ${n} equal contour intervals. Find the average horizontal spacing in millimeters.`,
          'Spacing (mm)',gap,`Divide distance by gaps. ${width} ÷ ${n}`,
          table('Every interval gets the same width.',['Span','Intervals','Spacing'],[width+' mm',n,'? mm']));
        if(j===1)return ask(`Contour lines are ${gap} mm apart on paper. Each millimeter represents ${scale} m. How far apart are they on level ground?`,
          'Ground gap (m)',gap*scale,`Apply the horizontal scale. ${gap} × ${scale}`,
          table('Convert the gap to ground distance.',['Gap','Scale','Ground'],[gap+' mm',scale+' m/mm','?']));
        return ask(`A map shows ${width} mm across ${n} intervals. Each millimeter represents ${scale} m. What is the average ground spacing per interval?`,
          'Ground gap (m)',gap*scale,`Convert first, then divide. ${width} × ${scale} ÷ ${n}`,
          table('Use the scale before dividing the whole span.',['Span','Intervals','Scale'],[width+' mm',n,scale+' m/mm']));
      }),
    lesson('Stretch a map tile',
      'Here a small map patch stretches by one factor horizontally and another vertically. Multiply both factors to see how its area changes. This describes just this patch.',
      (int,j)=>{
        const x=int(2,9),y=int(2,9),a=int(7,28);
        const paper=(v,t)=>model('paper','From globe to grid','The local scales can differ by direction.',[x,v,t],.16,-1.54,3.31);
        if(!j)return ask(`A map tile becomes ${x} times as wide and ${y} times as tall. By what factor does its area grow?`,
          'Area factor',x*y,`Combine the two scales. ${x} × ${y}`,paper(y,'? area factor'));
        if(j===1)return ask(`A tile grows to ${x*y} times its old area. Width becomes ${x} times as large. By what factor did height change?`,
          'Height factor',y,`Divide out the width change. ${x*y} ÷ ${x}`,paper('?',x*y+'× area'));
        return ask(`A map tile now covers ${a*x*y} cm². It was stretched by ${x} horizontally and ${y} vertically. What was its old area?`,
          'Original (cm²)',a,`Undo both scales. ${a*x*y} ÷ ${x} ÷ ${y}`,paper(y,'? original'));
      }),
    lesson('Preserve the area',
      'In an equal area model, changing the shape of a rectangular region leaves width times height unchanged. Divide the target area by the new width to find its matching height.',
      (int,j)=>{
        const n=int(2,7),x=int(3,14),y=int(2,14),h=n*y;
        const view=(a,b)=>table('Both rectangles must cover the same area.',['Map','Width','Height'],['A',x+' cm',a+' cm'],['B',x*n+' cm',b+' cm']);
        if(!j)return ask(`A fixed area of ${x*h} cm² takes a new rectangular shape ${x*n} cm wide. How tall must it be?`,
          'Height (cm)',y,`Share the area across the width. ${x*h} ÷ ${x*n}`,
          table('The width and height must reproduce the area.',['Area','Width','Height'],[x*h+' cm²',x*n+' cm','?']));
        if(j===1)return ask(`A map rectangle is ${x} cm by ${h} cm. In an equal area view it becomes ${x*n} cm wide. What is its new height?`,
          'Height (cm)',y,`Use the old area. ${x} × ${h} ÷ ${x*n}`,view(h,'?'));
        return ask(`A region originally measures ${x} cm by ${h} cm. It keeps its area at a new width of ${x*n} cm. By how many centimeters does its height fall?`,
          'Drop (cm)',h-y,`Subtract the new height from the old. ${h} − ${x} × ${h} ÷ ${x*n}`,view(h,'?'));
      }),
    lesson('Wrap the map seam',
      'East and west longitudes meet at the seam at one hundred eighty degrees. Find each mark’s distance to that seam, then add. The long and short angles total a full turn.',
      (int,j)=>{
        const a=int(134,177),b=int(138,178),short=360-a-b;
        const view=t=>model('seam','Longitude seam','The gold arc crosses the edge of the map.',[a,b,t],.38,-1.57,2.91);
        if(!j)return ask(`A point lies at ${a}° east. How many degrees remain to the seam at 180° east?`,
          'Gap (degrees)',180-a,`Subtract from the seam longitude. 180 − ${a}`,
          log('Follow increasing east longitude.',['Point',a+'° E'],['Gap','?°'],['Seam','180° E']));
        if(j===1)return ask(`Two equatorial points lie at ${a}° east and ${b}° west. What is the smaller longitude gap in degrees?`,
          'Gap (degrees)',short,`Join both gaps at the seam. (180 − ${a}) + (180 − ${b})`,view('?° across'));
        return ask(`Equatorial points lie at ${a}° east and ${b}° west. How many degrees shorter is the short arc than the long arc?`,
          'Saved degrees',a+b-short,`Compare the two parts of a turn. (${a} + ${b}) − (360 − ${a} − ${b})`,view('?° saved'));
      },'A full turn is 360°. The 180° meridian forms this map seam.')
  ]);

  scenes.beach=(s,run,rise,waterline)=>{
    box(s,[-2.68,-1.43,-1.26],[2.68,1.43,-1.16],'slate');
    for(const y of [-1.43,1.43])face(s,[[-2.68,y,-1.14],[2.68,y,-1.14],[2.68,y,.93]],'amber');
    face(s,[[-2.68,-1.43,-1.14],[-2.68,1.43,-1.14],[2.68,1.43,.93],[2.68,-1.43,.93]],'ivory');
    box(s,[-2.68,-1.43,-1.14],[.76,1.43,.2],'blue',.69);
    edge(s,[.76,-1.43,.21],[.76,1.43,.21],'ivory',2.7);
    push(s,[-2.51,-1.47,-1.03],[.71,-1.47,-1.03],'cyan');
    tag(s,[-1.1,-1.59,-1.31],run);tag(s,[1.86,-1.46,.79],rise);tag(s,[-1.41,.46,.91],waterline,'amber');
  };
  scenes.cliff=(s,a,b,visible)=>{
    for(const [i,c] of ['amber','slate','ivory'].entries()){
      const z=i*.79-1.1;
      box(s,[-1.25,-.47,z],[2.38,1.31,z+.79],c);
    }
    box(s,[-2.57,-1.68,-1.11],[2.55,1.23,-.59],'blue',.66);
    tag(s,[2.51,-.63,.98],a+' m top');tag(s,[2.37,-.58,.13],b+' m mid');
    tag(s,[-1.87,-1.32,.59],visible);
  };
  route('coasts','Changing coasts',
    'Trace the shoreline of Ember Bay in a model with a sloping beach, a striped cliff and a chain of coves.',
    'Measure a curved shoreline at two different ruler scales.',[
    lesson('Trace the shoreline',
      'Measure from one fixed point inland. If the shore comes closer to that point, the beach has narrowed. Subtract the new width from the original, then compare equal time intervals.',
      (int,j)=>{
        const rate=int(2,12),years=int(3,12),last=int(15,63),first=last+rate*years;
        if(!j)return ask(`A fixed inland post was ${first} m from the shore. It is now ${last} m away. How much has the beach narrowed?`,
          'Narrowing (m)',first-last,`Use the same post. ${first} − ${last}`,
          bars('Each width begins at the same post.',' m',['Before',first],['Now',last]));
        if(j===1)return ask(`After the beach narrowed by ${rate*years} m, its width from the fixed post is ${last} m. What was its earlier width?`,
          'Width (m)',first,`Restore the lost width. ${last} + ${rate*years}`,
          log('The current width and loss restore the first width.',['Before','? m'],['Lost',rate*years+' m'],['Now',last+' m']));
        return ask(`Shore width fell from ${first} m to ${last} m across ${years} years. What was the average narrowing per year?`,
          'Rate (m/year)',rate,`Divide the total change by years. (${first} − ${last}) ÷ ${years}`,
          table('Spread the change across the whole record.',['Before','Now','Years'],[first+' m',last+' m',years]));
      }),
    lesson('Move the waterline',
      'On this straight profile, every meter of vertical change moves the shoreline a fixed horizontal distance. Use the horizontal distance per meter as a multiplier.',
      (int,j)=>{
        const run=int(4,25),h=int(2,14)/10,drift=fmt(run*h),start=int(12,38)/10;
        const beach=(a,b,c)=>model('beach','A sloping beach','The arrow runs horizontally under the slope.',[a+' m per m',b+' m rise',c+' m shift'],.33,-1.21,3.98);
        if(!j)return ask(`On a straight beach each meter of water rise moves the edge ${run} m inland. How far does it move for a rise of ${h} m?`,
          'Shift (m)',drift,`Multiply by the rise. ${run} × ${h}`,beach(run,h,'?'));
        if(j===1)return ask(`Each meter of rise shifts the edge ${run} m inland. The observed shift is ${drift} m. How far did water rise?`,
          'Rise (m)',h,`Divide by the profile multiplier. ${drift} ÷ ${run}`,beach(run,'?',drift));
        return ask(`Sea level on a gauge climbs from ${start} m to ${fmt(start+h)} m. Each meter of rise shifts the shore ${run} m inland. How far does the edge shift?`,
          'Shift (m)',drift,`Apply the multiplier to the change. (${fmt(start+h)} − ${start}) × ${run}`,beach(run,'?', '?'));
      }),
    lesson('Read the cliff bands',
      'Measure vertical bands from top to bottom. Only the part of the lowest band above water is visible. Add its exposed depth to the full depths of the upper bands.',
      (int,j)=>{
        const a=int(3,16),b=int(2,13),d=int(3,14),hidden=int(2,11),total=a+b+d;
        const cliff=(x,y,t)=>model('cliff','A striped cliff','Water hides part of the lowest band.',[x,y,t],.24);
        if(!j)return ask(`Two upper bands are ${a} m and ${b} m tall. The lowest band shows ${d} m above water. How tall is the exposed cliff?`,
          'Exposed (m)',total,`Add all visible parts. ${a} + ${b} + ${d}`,cliff(a,b,d+' m lower'));
        if(j===1)return ask(`The exposed cliff is ${total} m. The top and middle bands measure ${a} m and ${b} m. How much of the lowest band shows?`,
          'Lower (m)',d,`Remove both upper bands. ${total} − ${a} − ${b}`,cliff(a,b,total+' m visible'));
        return ask(`The bands measure ${a} m, ${b} m and ${d+hidden} m from top to bottom. Underwater is ${hidden} m of the lowest. How high above water is the cliff?`,
          'Exposed (m)',total,`Remove only the submerged part. ${a} + ${b} + ${d+hidden} − ${hidden}`,cliff(a,b,hidden+' m hidden'));
      }),
    lesson('Reflect a wave ray',
      'Draw a perpendicular to the wall at the bounce. In this model, both rays make the same angle with that line. The angle with the wall is the rest of a right angle.',
      (int,j)=>{
        const angle=int(14,71),other=90-angle,x=85*sin(angle*PI/180),y=85*cos(angle*PI/180);
        const mirror=t=>art('The perpendicular splits the angle between the rays.',
          line(22,22,302,22,'cyan',4),line(162,22,162,115),
          line(162-x,22+y,162,22,'amber',2.6,true),line(162,22,162+x,22+y,'amber',2.6,true),
          txt(58,103,t),txt(269,103,'?°'),txt(162,10,'Wall'));
        if(!j)return ask(`A model wave ray arrives ${angle}° from the perpendicular. What angle does the reflected ray make with the wall?`,
          'Angle (degrees)',other,`Use the rest of a right angle. 90 − ${angle}`,mirror(angle+'° normal'));
        if(j===1)return ask(`A wave ray makes ${angle}° with the perpendicular. What is the angle between the two rays measured across that perpendicular?`,
          'Angle (degrees)',2*angle,`Combine both equal angles. 2 × ${angle}`,mirror(angle+'° normal'));
        return ask(`Two reflected paths form an angle of ${2*angle}° across the perpendicular, one incoming and one outgoing. What angle does the incoming path make with the wall?`,
          'Angle (degrees)',other,`Halve first, then complement. 90 − ${2*angle} ÷ 2`,mirror(2*angle+'° pair'));
      },'In the model, the incoming and outgoing rays make equal angles with the perpendicular to the wall.'),
    lesson('Balance the cove',
      'A cove gains incoming sand and loses outgoing sand. Take their difference in each time period. A transfer between neighboring coves changes neither their combined stock nor its total external flow.',
      (int,j)=>{
        const arriving=int(45,94),leaving=int(7,32),next=int(5,28),n=int(2,12);
        if(!j)return ask(`This month ${arriving} m³ of sand enter a cove and ${leaving} m³ leave. How much does the cove gain?`,
          'Gain (m³)',arriving-leaving,`Keep the net addition. ${arriving} − ${leaving}`,
          bars('Compare incoming and outgoing sand.',' m³',['In',arriving],['Out',leaving]));
        if(j===1)return ask(`Every month ${arriving} m³ arrive and ${leaving} m³ leave. Find the net gain after ${n} months.`,
          'Gain (m³)',n*(arriving-leaving),`Repeat the monthly gain. (${arriving} − ${leaving}) × ${n}`,
          table('The two rates stay constant.',['In per mo','Out per mo','Months'],[arriving,leaving,n]));
        return ask(`A receives ${arriving} m³ from outside and sends ${leaving} m³ to B. B sends ${next} m³ offshore. How much sand do A and B gain together?`,
          'Combined gain (m³)',arriving-next,`Internal transfers cancel. (${arriving} − ${leaving}) + (${leaving} − ${next})`,
          log('Only the outer boundaries change the combined total.',['In to A',arriving+' m³'],['A to B',leaving+' m³'],['Out of B',next+' m³']));
      }),
    lesson('Choose a shoreline ruler',
      'Every ruler step contributes its own length. Shorter rulers can follow more bends, so compare the measured totals instead of comparing step counts alone. Each estimate ends on a full step.',
      (int,j)=>{
        const n=int(8,26),r=2*int(3,18),m=n*2+int(2,11);
        const rulers=(x,y)=>table('Multiply each step count by its own ruler.',['Map','Step','Count'],['Coarse',r+' m',x],['Fine',r/2+' m',y]);
        if(!j)return ask(`A shoreline trace uses ${n} full steps of ${r} m. What length does this ruler give?`,
          'Length (m)',n*r,`Count all full lengths. ${n} × ${r}`,
          table('Every step uses the same ruler.',['Steps','Ruler','Total'],[n,r+' m','? m']));
        if(j===1)return ask(`The fine trace measures ${m*r/2} m using a ${r/2} m ruler. How many full steps were counted?`,
          'Steps',m,`Divide by the ruler length. ${m*r/2} ÷ ${r/2}`,
          table('The last step ends exactly at the finish.',['Length','Ruler','Steps'],[m*r/2+' m',r/2+' m','?']));
        return ask(`A coarse trace takes ${n} steps of ${r} m. A finer one takes ${m} steps of ${r/2} m. How many meters longer is the finer estimate?`,
          'Difference (m)',m*r/2-n*r,`Compare both products. ${m} × ${r/2} − ${n} × ${r}`,rulers(n,m));
      })
  ]);
})(window);
