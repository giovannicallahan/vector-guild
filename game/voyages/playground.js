/* Playground. Fifteen short voyages for planning, deduction and making things.
   Each practice problem carries a view of the givens and separate worked feedback.
   The art simulations and estimates use the rules stated in their questions. */
(function(root){
  'use strict';

  const routes=root.MCVoyages ||= {};
  const {min,max,floor,ceil,abs,sin,cos,PI}=Math,tau=2*PI;
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const pick=(int,values)=>values[int(0,values.length-1)];
  const sum=ns=>ns.reduce((a,b)=>a+b,0);
  const plus=ns=>ns.join(' + ');
  const units=(n,name)=>n+' '+name+(n===1?'':'s');
  const result=(prompt,label,answer,work,view)=>({
    prompt,label,answer,solution:`${work} = ${answer}.`,[view.build?'model':'pic']:view
  });
  function lesson(title,tip,exampleAt,draw,givens=''){
    const example=exampleAt(2),other=exampleAt(3);
    // If the example would finish on this same number, use its companion.
    const last=Number(example.match(/\d+(?:\.\d+)?/g).pop());
    return {title,tip,draw,givens,example,exampleFor:q=>last===q.answer?other:example};
  }

  const board=(say,h,...items)=>({type:'draw',say,x:[0,324],y:[0,h],h:h+18,items:items.flat(Infinity)});
  const ink=(t,color)=>String(t).includes('?')?'lime':color;
  const text=(x,y,t,color='ink',size=14)=>({text:[x,y],label:String(t),color:ink(t,color),size});
  const seg=(x,y,a,b,color='muted',width=2,extras={})=>({seg:[x,y,a,b],color,width,...extras});
  const arrow=(x,y,a,b,color='cyan')=>seg(x,y,a,b,color,2.5,{arrow:true});
  const poly=(p,c='cyan',fill=.24,extra={})=>({poly:p,color:c,fill,width:1.6,...extra});
  const rect=(x,y,w,h,c='cyan',fill=.18,extra={})=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,fill,extra);
  const ring=(x,y,r,color='cyan',fill=.22)=>({circle:[x,y,r],color,fill});
  const mark=(x,y,c='cyan',r=4)=>({pt:[x,y],color:c,r});
  const star=(x,y,r,c='amber')=>poly(seq(10,i=>{
    const l=i%2 ? .42*r : r;return [x+l*sin(PI*i/5),y+l*cos(PI*i/5)];
  }),c,.82);
  const table=(say,head,...rows)=>({say,type:'table',head,
    rows:rows.map(row=>row.map(v=>String(v).includes('?')?{s:v,color:'lime',fill:'lime'}:v))});
  function sequence(say,...items){
    const spacing=316/items.length;
    return board(say,82,items.map(([title,value],i)=>{
      const x=4+spacing*(i+.5),c=ink(value,['cyan','amber','violet','cyan'][i]);
      return [i?arrow(x-spacing/2-12,30,x-spacing/2+12,30,'muted'):[],
        rect(x-spacing/2+14,12,spacing-28,36,c),text(x,30,value,c),text(x,67,title,'ink',13)];
    }));
  }
  const solid=(title,say,build,data,view={})=>({title,say,build,data,view:{yaw:-1.29,pitch:.56,...view}});
  const label=(s,at,t,tone='text',dx=-15,dy=-12)=>s.label(at,String(t),{
    color:s.colors[ink(t,tone)],dx,dy
  });
  const line=(s,p,q,c='ivory',width=2,bias=.04)=>s.line(p,q,{color:s.colors[c],width,bias,segments:3});
  // Segmented boards keep the objects on their far edges visible to the
  // mean-depth canvas renderer, including at the small phone camera angle.
  const panel=(s,x,y,z,w,d,c='slate')=>s.surface((u,v)=>[x+w*u,y+d*v,z],{nu:14,nv:9,color:s.colors[c]});
  function disk(s,x,y,z,r,h,c,sides=20){
    const at=(i,top)=>[x+r*cos(tau*i/sides),y+r*sin(tau*i/sides),top];
    const upper={color:s.colors[c]},outer={color:s.colors[c],stroke:s.colors.slate,strokeAlpha:.2};
    for(let i=0;i<sides;i++){
      s.polygon([at(i,z),at(i+1,z),at(i+1,z+h),at(i,z+h)],outer);
      s.polygon([[x,y,z+h],at(i,z+h),at(i+1,z+h)],upper);
      s.polygon([[x,y,z],at(i,z),at(i+1,z)],upper);
    }
  }


  // Measurement diagrams. A blank side always means the unknown in the model.
  function plan(say,top,side,center,parts=[],tone='cyan'){
    return board(say,125,rect(18,13,212,78,tone,.12),parts,text(124,109,top),text(276,51,side),
      text(124,52,center,'ink',15));
  }
  function tally(say,rows){
    const size=122,h=rows.length*29+10;
    return board(say,h,rows.map(([name,n,c],i)=>{
      const y=h-20-29*i,tone=ink(n,c||['cyan','amber','violet'][i%3]);
      return [text(69,y,name,'ink',13),rect(137,y-11,size+50,22,tone),text(223,y,n,tone)];
    }));
  }
  function rule(say,start,finish,above,below){
    return board(say,94,
      seg(42,50,144,50,'cyan',3),seg(180,50,282,50,'cyan',3),
      [153,162,171].map(x=>mark(x,50,'muted',2)),
      mark(42,50,'amber',6),mark(282,50,'violet',6),
      text(42,20,start,'amber'),text(282,20,finish,'violet'),text(162,77,above),text(162,21,below));
  }
  function upright(s,at,w,d,h,c){
    s.box(at,[at[0]+w,at[1]+d,at[2]+h],{color:s.colors[c]});
  }
  const cap=(s,a,b,c)=>{label(s,[-1.7,1,1.5],a,'cyan',-17,-6);
    label(s,[1.4,1,1.5],b,'amber',-18,-10);
    label(s,[0,-1.4,.01],c,'text',-26,11)};


  function planter(s){
    const [long,wide,depth]=this.data;
    panel(s,-2,-1,0,4,2,'amber');
    for(const y of [-1,.9])upright(s,[-2,y,0],4,.1,.7,'amber');
    for(const x of [-2,1.9])upright(s,[x,-1,0],.1,2,.7,'amber');
    panel(s,-1.9,-.9,.59,3.8,1.8,'slate');
    for(const x of [-1.26,0,1.26])for(const y of [-.44,.44]){
      disk(s,x,y,.6,.2,.21,'teal',8);
      line(s,[x,y,.6],[x,y,1.07],'lime',2);
    }
    cap(s,wide,depth,long);
  }
  const tub=(a,b,h)=>solid('A raised bed','The fill depth is measured inside the bed.',planter,[a,b,h]);
  function crossed(w,h,a,b){
    const x=202*a/w,y=82*b/h;
    return board('The two paths share the small rectangle in the center.',120,
      rect(25,10,202,82,'cyan'),rect(126-x/2,10,x,82,'amber',.45),rect(25,51-y/2,202,y,'amber',.45),
      text(126,109,w+' m'),text(276,51,h+' m'),text(65,73,'Beds','cyan',13));
  }
  const corner=(base,height,area)=>board('A diagonal splits the rectangle into two equal areas.',125,
    rect(36,15,197,79,'muted',.04),poly([[36,15],[233,15],[36,94]],'cyan'),
    text(134,109,base),text(270,50,height),text(88,41,area));
  routes.garden={
    name:'Garden beds',
    brief:'Turn a bare patch of the moon station into a garden with winding paths, corner beds and little wooden planters.',
    goal:'Plan spaces, path crossings, boundaries and volumes from a simple garden sketch.',
    lessons:[
      lesson('Mark a row',
        'A row with markers at both ends has one more marker than gaps. Subtract any empty end margins before dividing the usable length into equal gaps.',
        k=>`A ${4*k} m row has markers every 4 m, including both ends. There are ${k} gaps and ${k+1} markers.`,
        (int,j)=>{
          const n=int(5,23),g=int(2,15),d=int(1,7),l=n*g;
          if(!j)return result(`Mark both ends of a ${l} cm row and every ${g} cm between. How many markers are there?`,'Markers',n+1,
            `Count the gaps and add the first marker. ${l} ÷ ${g} + 1`,rule('Count the start as well as the end.','Start','End',l+' cm',g+' cm gaps'));
          if(j===1)return result(`There are ${n+1} evenly spaced markers from one end of a ${l} cm row to the other. How wide is each gap?`,'Gap (cm)',g,
            `Those markers enclose ${n} gaps. ${l} ÷ ${n}`,rule('One gap sits between each pair of neighbors.','First','Last',n+1+' markers',l+' cm'));
          return result(`On a ${l+2*d} cm strip, leave ${d} cm bare at each end. Mark both ends of the remaining span and every ${g} cm between them. How many markers?`,'Markers',n+1,
            `Use ${l+2*d} − 2 × ${d} = ${l} cm. ${l} ÷ ${g} + 1`,rule('Leave both end margins outside the marked span.',d+' cm',d+' cm',l+2*d+' cm in all',g+' cm gaps'));
        }),
      lesson('Space the beds',
        'Put a path between each pair of adjacent beds. There is one fewer path than beds. Work out the space for beds and paths separately.',
        k=>`${k+1} beds each 5 m wide need ${k} paths of 1 m between them. Width is ${k+1} × 5 + ${k} = ${6*k+5} m.`,
        (int,j)=>{
          const n=int(3,11),w=int(23,80),p=int(6,22),l=n*w+(n-1)*p;
          const v=table('There is no path outside the first or last bed.',['Part','Count','Width'],['Bed',n,j===1?'?':w+' cm'],['Path','Between',j===2?'?':p+' cm'],['Span','All',j?l+' cm':'?']);
          if(!j)return result(`Arrange ${n} beds, each ${w} cm wide, with a ${p} cm path only between neighbors. How wide is the whole garden?`,'Width (cm)',l,
            `Allow ${n-1} paths. ${n} × ${w} + ${n-1} × ${p}`,v);
          if(j===1)return result(`A garden spans ${l} cm with ${n} equally wide beds and ${p} cm paths only between beds. How wide is one bed?`,'Bed (cm)',w,
            `Remove ${n-1} paths, then divide. (${l} − ${n-1} × ${p}) ÷ ${n}`,v);
          return result(`${n} beds, each ${w} cm wide, span ${l} cm including equal paths only between neighbors. How wide is one path?`,'Path (cm)',p,
            `Divide the leftover space among ${n-1} paths. (${l} − ${n} × ${w}) ÷ ${n-1}`,v);
        }),
      lesson('Cross two paths',
        'Multiply the length of each path by its width. Adding their areas counts the crossing twice. Subtract the shared rectangle once to find the total path area.',
        k=>`Two paths have areas ${k*6} and ${k*8} m² and share 2 m². Together they cover ${6*k} + ${8*k} − 2 = ${14*k-2} m².`,
        (int,j)=>{
          const w=int(12,26),h=int(10,18),a=int(2,5),b=int(2,5),area=w*b+h*a-a*b;
          if(!j)return result(`A straight path ${w} m long and ${b} m wide crosses another ${h} m long and ${a} m wide at right angles. How much area do they cover together?`,'Area (m²)',area,
            `Count their overlap once. ${w} × ${b} + ${h} × ${a} − ${a} × ${b}`,crossed(w,h,a,b));
          if(j===1)return result(`A ${w} m by ${h} m rectangle has two full paths crossing at right angles. Both are ${a} m wide. How many square meters remain for beds?`,'Beds (m²)',(w-a)*(h-a),
            `Remove one path width in each direction and regroup the beds. (${w} − ${a}) × (${h} − ${a})`,crossed(w,h,a,a));
          return result(`A garden is ${w} m across and ${h} m tall. One full path runs across, ${b} m wide. Another runs top to bottom, ${a} m wide. What area lies outside both paths?`,'Area (m²)',w*h-area,
            `Take out the paths and restore their overlap. ${w} × ${h} − ${w} × ${b} − ${h} × ${a} + ${a} × ${b}`,crossed(w,h,a,b));
        }),
      lesson('Trace the edging',
        'Trace the boundary of the rectangle, counting each side once. Skip lengths already covered by walls. Where beds touch, a shared side can stand in for two separate edges.',
        k=>`A ${5*k} m by 4 m bed uses a wall along one long side. The other sides need ${5*k} + 4 + 4 = ${5*k+8} m.`,
        (int,j)=>{
          const a=int(13,30),b=int(5,11),g=int(1,4),n=int(2,8);
          if(!j)return result(`A ${a} m by ${b} m bed needs edging on every side except for a ${g} m gate. How many meters of edging?`,'Edging (m)',2*(a+b)-g,
            `Skip the gate. 2 × (${a} + ${b}) − ${g}`,plan('Leave the gate clear.',a+' m',b+' m',g+' m gate'));
          if(j===1)return result(`One ${a} m side of a rectangular bed runs along a wall. Its short sides are ${b} m. Leave a ${g} m gate opposite the wall. How much edging is needed?`,'Edging (m)',a+2*b-g,
            `Include one long side and both short sides, less the gate. ${a} + 2 × ${b} − ${g}`,plan('The amber wall replaces the top edge.',a+' m',b+' m',g+' m gate',seg(18,91,230,91,'amber',5)));
          return result(`Join ${n} rectangular beds, each ${a} m long and ${b} m wide, end to end. Edge the outside and each shared end once. What total length is needed?`,'Edging (m)',2*n*a+(n+1)*b,
            `Use two long runs and ${n+1} crosspieces. 2 × ${n} × ${a} + ${n+1} × ${b}`,
            plan('Every shared divider counts once.',n+' beds of '+a+' m',b+' m','',seq(n-1,i=>seg(18+212*(i+1)/n,13,18+212*(i+1)/n,91,'amber'))));
        }),
      lesson('Fill a planter',
        'A cubic decimeter is a liter. Multiply the inside length, width and fill depth in decimeters. Divide the volume by the base area to find a missing depth.',
        k=>`A box measures ${2*k} dm by 3 dm. Fill it to 2 dm. The volume is ${2*k} × 3 × 2 = ${12*k} L.`,
        (int,j)=>{
          const a=int(8,16),b=int(3,7),h=int(2,9),v=a*b*h,k=int(2,5);
          if(!j)return result(`A bed is ${a} dm by ${b} dm inside. Fill it to a depth of ${h} dm. How many liters fit?`,'Liters',v,
            `Each cubic decimeter holds a liter. ${a} × ${b} × ${h}`,tub(a+' dm',b+' dm',h+' dm'));
          if(j===1)return result(`A planter has an inside base of ${a} dm by ${b} dm and contains ${v} liters of fill. What is the fill depth in decimeters?`,'Depth (dm)',h,
            `Divide liters by the base area. ${v} ÷ (${a} × ${b})`,tub(a+' dm',b+' dm','? dm'));
          return result(`Fill ${k} beds with inside dimensions ${a} dm by ${b} dm to a depth of ${h} dm. Fill comes in bags of 20 liters. What is the fewest whole bags needed?`,'Bags',ceil(k*v/20),
            `You need ${k} × ${a} × ${b} × ${h} = ${k*v} liters. Round ${k*v} ÷ 20 up to a whole bag`,tub(a+' dm',b+' dm',h+' dm'));
        },'One cubic decimeter holds one liter.'),
      lesson('Use a triangular corner',
        'A triangle takes half the area of a rectangle with the same base and perpendicular height. To find a missing side, double the triangle area before dividing.',
        k=>`A triangle with base ${4*k} m and height 5 m has area ${4*k} × 5 ÷ 2 = ${10*k} m².`,
        (int,j)=>{
          const a=int(4,15)*2,h=int(3,15),v=a*h/2,n=int(3,7);
          if(!j)return result(`A corner bed is triangular. Its base is ${a} m and perpendicular height is ${h} m. What is its area?`,'Area (m²)',v,
            `Take half the rectangle. ${a} × ${h} ÷ 2`,corner(a+' m',h+' m','? m²'));
          if(j===1)return result(`A triangular bed covers ${v} m² with a base of ${a} m. What is its perpendicular height?`,'Height (m)',h,
            `Restore the rectangle. 2 × ${v} ÷ ${a}`,corner(a+' m','? m',v+' m²'));
          return result(`Share ${n*v} m² equally among ${n} triangular beds. Each has perpendicular height ${h} m. What is the base of each triangle?`,'Base (m)',a,
            `Each area is ${n*v} ÷ ${n} = ${v} m². Double and divide. 2 × ${v} ÷ ${h}`,corner('? m',h+' m','One bed'));
        })
    ]
  };


  function clothCut(s){
    const [width,height,each]=this.data;
    panel(s,-1.8,-1.25,0,3.6,2.5,'blue');
    panel(s,-1.6,-1.05,.03,3.2,2.1,'teal');
    for(const x of [-1.6,1.6])line(s,[x,-1.05,.1],[x,1.05,.1],'amber',2,.4);
    for(const y of [-1.05,1.05])line(s,[-1.6,y,.1],[1.6,y,.1],'amber',2,.4);
    s.surface((u,v)=>[1.8*u-1.8,1.25+sin(v*PI)*.2,v*.97],{nu:6,nv:6,color:s.colors.blue});
    cap(s,height,each,width);
  }
  function seam(width,height,edge){
    return solid('Leave room to stitch','The gold stitching sits inside the cut edge.',clothCut,[width,height,edge],{pitch:.85});
  }
  const overFold=(cut,whole)=>board('The two halves meet at the fold.',115,
    rect(26,12,136,65,'cyan'),rect(162,12,136,65,'violet'),seg(162,9,162,84,'amber',3),
    text(94,44,cut),text(230,44,'Mirror'),text(162,99,whole));
  const clothJoin=(count,length,overlap)=>board('The shaded strip is counted in both pieces.',122,
    rect(15,42,166,45,'cyan'),rect(145,18,163,45,'amber'),
    text(79,66,length,'cyan'),text(226,40,overlap,'amber',13),text(162,106,count));
  routes.tailor={
    name:'Tailoring',
    brief:'Make costumes for the moon festival. Follow patterns, cut matching panels and finish the cape with a pleated band.',
    goal:'Allow for hidden fabric, repeated prints, efficient layouts and strips joined end to end.',
    lessons:[
      lesson('Leave room for seams',
        'Start with the finished size. Add the allowance once for each stitched edge along that dimension. To find the finished length from a cut panel, subtract the allowances.',
        k=>`A panel finishes ${k*10} cm wide. A seam of 2 cm on each side needs a cut width of ${k*10} + 2 + 2 = ${k*10+4} cm.`,
        (int,j)=>{
          const a=int(16,53),b=int(12,30),r=int(1,5),w=a+2*r,h=b+2*r;
          if(!j)return result(`A panel must finish ${a} cm wide. Add ${r} cm at both left and right. How wide should the cut be?`,'Cut width (cm)',w,
            `Count two side allowances. ${a} + 2 × ${r}`,seam(a+' cm','Sides',r+' cm'));
          if(j===1)return result(`The cut height is ${h} cm. A seam uses ${r} cm at both the top and bottom. What height remains?`,'Height (cm)',b,
            `Remove the two allowances. ${h} − 2 × ${r}`,seam('Cut',h+' cm',r+' cm'));
          return result(`A finished patch is ${a} cm wide and ${b} cm high. Add ${r} cm on all four edges. What area of fabric must be cut?`,'Area (cm²)',w*h,
            `Cut ${w} cm by ${h} cm. (${a} + 2 × ${r}) × (${b} + 2 × ${r})`,seam(a+' cm',b+' cm',r+' cm'));
        }),
      lesson('Cut on the fold',
        'Cutting a half pattern against a fold makes two matching halves when opened. Only the width away from the fold doubles. A strip left beyond the cut on one half is mirrored too.',
        k=>`The cut runs ${k*6} cm out from the fold. Opening the fabric gives a width of 2 × ${k*6} = ${12*k} cm.`,
        (int,j)=>{
          const w=int(9,34),r=int(1,6),a=int(4,8);
          if(!j)return result(`A half pattern extends ${w} cm from the fold. How wide is the piece after unfolding?`,'Width (cm)',w*2,
            `Open the mirror half. ${w} × 2`,overFold(w+' cm','? cm open'));
          if(j===1)return result(`Make one folded cut that opens into a ${2*w} cm wide costume panel. How far from the fold should the outer cut run?`,'Half width (cm)',w,
            `Each half spans equal width. ${2*w} ÷ 2`,overFold('? cm',2*w+' cm open'));
          return result(`A folded panel extends ${w} cm from the fold. Widen its half pattern by ${a} cm and trim ${r} cm from the new outer edge before opening. What width opens out?`,'Width (cm)',2*(w+a-r),
            `Adjust one half before doubling. 2 × (${w} + ${a} − ${r})`,overFold(w+' cm',`Add ${a} cm, trim ${r} cm`));
        }),
      lesson('Nest the patches',
        'For a grid of patches, count whole widths across and whole heights down. Multiply those counts. If all patches can turn together, check both layouts.',
        k=>`A ${k*10+3} cm by 20 cm cloth holds ${k} whole 10 cm widths and 4 rows of 5 cm. That is ${k*4} patches.`,
        (int,j)=>{
          const w=int(45,79),h=int(37,66),a=int(6,12),b=int(13,20);
          const count=floor(w/a)*floor(h/b),other=floor(w/b)*floor(h/a);
          const view=plan('Whole patch widths and heights define a row grid.',w+' cm',h+' cm',`${a} × ${b} cm`,
            [rect(18,13,212*a/w,78*b/h,'amber',.35)]);
          if(!j)return result(`Cloth is ${w} cm wide by ${h} cm tall. Cut ${a} cm wide by ${b} cm tall patches in a grid without rotation. How many whole patches fit?`,'Patches',count,
            `Fit ${floor(w/a)} across and ${floor(h/b)} down. ${floor(w/a)} × ${floor(h/b)}`,view);
          if(j===1)return result(`On a ${w} cm by ${h} cm cloth, grid the ${a} cm by ${b} cm patches either all upright or all turned. What is the larger complete patch count?`,'Best count',max(count,other),
            `The grids give ${floor(w/a)} × ${floor(h/b)} = ${count} and ${floor(w/b)} × ${floor(h/a)} = ${other}. Choose the larger count`,view);
          return result(`A cloth is ${w} cm across and ${h} cm tall. Cut as many ${a} cm wide and ${b} cm tall patches as fit in an upright grid. What area remains as scraps?`,'Scraps (cm²)',w*h-count*a*b,
            `Fit ${count} patches and subtract their area. ${w} × ${h} − ${count} × ${a} × ${b}`,view);
        }),
      lesson('Line up a print',
        'To begin every panel at the same stripe, move to the first matching mark at or beyond the previous cut. For several panels, count the spacing between starts. End at the last cut.',
        k=>`A panel takes ${5*k-1} cm. Matching stripes are 5 cm apart. The next panel starts ${5*k} cm from the first start.`,
        (int,j)=>{
          const p=int(9,22),n=int(3,7),off=int(1,p-1),pitch=n*p,h=pitch-off,m=int(3,8);
          const v=rule('Begin each piece at a matching mark.','Start','Next',h+' cm piece',p+' cm repeat');
          if(!j)return result(`Matching stripes appear every ${p} cm. Cut a ${h} cm panel starting at a stripe. What distance from that start reaches the earliest matching start for the next panel?`,'Distance (cm)',pitch,
            `Round ${h} up to the next multiple of ${p}. ${n} × ${p}`,v);
          if(j===1)return result(`The print repeats every ${p} cm. A ${h} cm panel begins on a repeat mark. How many centimeters after the cut must you skip to the next matching mark?`,'Skip (cm)',off,
            `The next mark is at ${pitch} cm. ${pitch} − ${h}`,v);
          return result(`Make ${m} panels ${h} cm long. Each must begin on a stripe repeating every ${p} cm. Start at a stripe. What is the shortest length through the last cut?`,'Total length (cm)',pitch*(m-1)+h,
            `The starts are ${pitch} cm apart. Leave no tail after the last cut. ${m-1} × ${pitch} + ${h}`,v);
        }),
      lesson('Pinch the pleats',
        'A pleat doubles back on itself. Its two hidden folds each use the stated depth. Multiply twice the depth by the number of pleats before changing the visible length.',
        k=>`A pleat hides two folds of ${k} cm. Four such pleats hide 4 × 2 × ${k} = ${8*k} cm.`,
        (int,j)=>{
          const n=int(3,15),d=int(1,8),w=int(41,100),lost=2*n*d;
          const v=board('A fold contains two hidden runs of the same depth.',98,
            seg(25,22,167,22,'cyan',4),seg(167,22,100,41,'amber',4),seg(100,41,167,60,'amber',4),seg(167,60,299,60,'cyan',4),
            text(73,76,j===2?'? pleats':n+' pleats'),text(248,26,d+' cm deep'));
          if(!j)return result(`Pin ${n} pleats, each ${d} cm deep. How much fabric length do the pleats hide altogether?`,'Hidden (cm)',lost,
            `Two runs per pleat. ${n} × 2 × ${d}`,v);
          if(j===1)return result(`A strip ${w+lost} cm long gets ${n} pleats, each ${d} cm deep. What length shows afterward?`,'Visible (cm)',w,
            `Remove both runs of every pleat. ${w+lost} − ${n} × 2 × ${d}`,v);
          return result(`A ${w+lost} cm strip finishes at ${w} cm after adding equal pleats ${d} cm deep. How many pleats did you make?`,'Pleats',n,
            `The hidden length is ${lost} cm. ${lost} ÷ (2 × ${d})`,v);
        },'Each pleat hides exactly two runs of the stated depth.'),
      lesson('Join the binding',
        'A chain of strips has one join between each neighboring pair. At every join, an overlap shortens the combined length by exactly the overlap width.',
        k=>`Join ${k+1} strips of 10 cm with 1 cm overlaps. After ${k} joins, the length is ${10*(k+1)} − ${k} = ${9*k+10} cm.`,
        (int,j)=>{
          const n=int(3,12),l=int(18,64),o=int(1,9),a=n*l-(n-1)*o;
          if(!j)return result(`Join ${n} strips of ${l} cm end to end with ${o} cm of overlap at every join. What length do you get?`,'Length (cm)',a,
            `Remove ${n-1} overlaps. ${n} × ${l} − ${n-1} × ${o}`,clothJoin(n+' strips',l+' cm',o+' cm overlap'));
          if(j===1)return result(`${n} strips of ${l} cm make a band of ${a} cm with equal overlaps. How much length does each join hide?`,'Overlap (cm)',o,
            `Divide the missing length by ${n-1} joins. (${n} × ${l} − ${a}) ÷ ${n-1}`,clothJoin(n+' strips',l+' cm','? overlap'));
          return result(`A band of ${a} cm uses identical ${l} cm strips joined with ${o} cm overlaps. How many strips are there?`,'Strips',n,
            `The first strip contributes ${l} cm. Each new strip adds ${l-o} cm. 1 + (${a} − ${l}) ÷ ${l-o}`,clothJoin('? strips',l+' cm',o+' cm overlap'));
        })
    ]
  };


  function hamper(s){
    panel(s,-2,-1,0,4,2,'slate');
    for(let i=0;i<parseInt(this.data[0],10);i++){
      const x=-1.69+(i%4)*.47,y=-.42+floor(i/4)*.74;
      disk(s,x,y,0,.19,.57,'teal',10);disk(s,x,y,.57,.17,.11,'ivory',10);
    }
    for(let i=0;i<parseInt(this.data[1],10);i++)disk(s,.44+(i%3)*.57,-.42+floor(i/3)*.74,0,.23,.74,'amber',12);
    for(const y of [-1,.88])upright(s,[-2,y,0],4,.12,.29,'blue');
    cap(s,...this.data);
  }
  const hamperView=(a,b,c)=>solid('One hamper','Each hamper needs both kinds of item.',hamper,[a,b,c]);
  const ledger=(start,add,take,end)=>table('Follow arrivals and departures in order.',['Start','In','Out','End'],[start,add,take,end]);
  function lots(a,b,c,t){
    const k=284/(a+b+c),x=20+k*a,y=x+k*b;
    return board('Serve the oldest label first. Open the next lot only when needed.',110,
      rect(20,25,x-20,43,'cyan'),rect(x,25,y-x,43,'amber'),rect(y,25,304-y,43,'violet'),
      text((20+x)/2,46,a),text((x+y)/2,46,b),text((y+304)/2,46,c),
      text(46,88,'First','cyan'),text(270,88,'Last','violet'),text(162,88,t));
  }
  routes.pantry={
    name:'Pantry',
    brief:'Run the festival pantry. Pack hampers, reserve supplies and spot missing entries in the shelf log.',
    goal:'Track inventory changes and work out which stock limits a batch or a restock.',
    lessons:[
      lesson('Read the stock log',
        'Start with the first count. Arrivals increase it and issues decrease it. To undo a change, reverse its direction while reading the log backward.',
        k=>`Start with ${10*k} jars. Add 7 and send out 4. The shelf now holds ${10*k} + 7 − 4 = ${10*k+3} jars.`,
        (int,j)=>{
          const a=int(27,62),b=int(11,32),c=int(5,24),end=a+b-c;
          const view=ledger(j===1?'?':a,j===2?'?':b,c,j?end:'?');
          if(!j)return result(`Start with ${a} jars. Receive ${b} jars and hand out ${c}. How many remain?`,'Jars',end,
            `Add the delivery before subtracting the issue. ${a} + ${b} − ${c}`,view);
          if(j===1)return result(`After a delivery of ${b} cans and an issue of ${c}, the shelf holds ${end}. How many were on it at first?`,'Starting count',a,
            `Undo the issue, then the delivery. ${end} + ${c} − ${b}`,view);
          return result(`Start with ${a} packets. A delivery arrives. After handing out ${c} packets, ${end} remain. How many came in the delivery?`,'Delivery',b,
            `Reconstruct the pre-issue count and remove the original packets. ${end} + ${c} − ${a}`,view);
        }),
      lesson('Release a reservation',
        'Reserved boxes are still on the shelf. They are unavailable for other orders. When someone cancels a reservation, return those boxes to the free count just once.',
        k=>`Of ${8*k} boxes, 6 are held. Cancel a hold on 2 of them. The free count rises to ${8*k} − 6 + 2 = ${8*k-4}.`,
        (int,j)=>{
          const a=int(46,93),b=int(16,39),c=int(3,14),d=int(1,8);
          if(!j)return result(`There are ${a} boxes on the shelf. Of those, ${b} are reserved. How many can go to other clubs?`,'Available',a-b,
            `Remove the holds from the shelf count. ${a} − ${b}`,tally('Holds are part of the shelf count.',[['On shelf',a],['Held',b],['Free','?']]));
          if(j===1)return result(`Of ${a} boxes, ${b} are held for a show. The show cancels its hold on ${c} boxes. How many boxes are free?`,'Free boxes',a-b+c,
            `Only ${b-c} boxes stay held. ${a} − (${b} − ${c})`,tally('A cancellation releases part of the hold.',[['Shelf',a],['Held',b],['Released',c],['Free','?']]));
          return result(`Of ${a} tins, ${b} are held. After some holds are canceled, a new club reserves ${d}. Now ${a-b+c-d} tins are free. How many holds were canceled?`,'Canceled holds',c,
            `Undo the new hold and compare with the ${a-b} originally free. ${a-b+c-d} + ${d} − ${a-b}`,tally('Undo the new hold before finding the release.',[['Shelf',a],['Original holds',b],['New hold',d],['Now free',a-b+c-d]]));
        }),
      lesson('Pack a mixed hamper',
        'Count how many complete hampers each supply could fill. Stop at the smaller count. Multiply that count by one hamper’s contents to find what you actually used.',
        k=>`${k*2} tins and ${k+1} jars go into hampers of 2 tins and 1 jar. Tins allow ${k} and jars allow ${k+1}, so fill ${k} hampers.`,
        (int,j)=>{
          const n=int(4,18),a=int(2,7),b=int(2,6),d=int(2,10);
          const jars=n*a+int(0,a-1),tins=(n+d)*b;
          if(!j){
            const flip=int(0,1),x=flip?(n+d)*a:jars,y=flip?n*b:tins;
            return result(`There are ${x} jars and ${y} tins. Each hamper needs ${a} jars and ${b} tins. How many complete hampers can you fill?`,'Hampers',n,
              `Whole groups from jars give ${floor(x/a)} and tins give ${floor(y/b)}. Take the smaller count`,hamperView(a+' jars',b+' tins','Each'));
          }
          if(j===1)return result(`Pack as many hampers as possible from ${jars} jars and ${tins} tins. Each uses ${a} jars and ${b} tins. How many tins remain?`,'Tins left',tins-n*b,
            `Jars limit production to ${n} hampers. Remove the tins they need. ${tins} − ${n} × ${b}`,hamperView(a+' jars',b+' tins','Each'));
          return result(`Make ${n+d} hampers with ${a} jars and ${b} tins in each. The shelf has ${jars} jars and ${tins} tins. How many more items in all are needed?`,'Extra items',a*(n+d)-jars,
            `You have enough tins. Cover the jar shortage. ${n+d} × ${a} − ${jars}`,hamperView(a+' jars',b+' tins',n+d+' packs'));
        }),
      lesson('Order whole cases',
        'Include stock already on the shelf and stock already coming. Divide the remaining gap by the case size. If a fraction of a case is needed, order the next whole case.',
        k=>`A goal of ${k*10+7} cans with 8 on hand leaves a gap of ${k*10-1}. Cases of 10 mean rounding up to ${k} cases.`,
        (int,j)=>{
          const a=int(7,31),b=int(6,16),n=int(3,18),c=int(5,21),r=int(1,b-1),goal=a+n*b-r;
          const v=table('Order complete cases to reach or pass the goal.',['Here','Coming','Goal','Case'],[a,j?c:'None',j?goal+c:goal,b]);
          if(!j)return result(`A shelf holds ${a} tins. At least ${goal} tins are needed. What is the fewest cases of ${b} tins to add?`,'Cases',n,
            `The gap is ${goal-a}. Round ${goal-a} ÷ ${b} up to a whole case`,v);
          if(j===1)return result(`You have ${a} tins and ${c} are already coming. Reach at least ${goal+c}. What is the fewest additional cases of ${b} to order?`,'Cases',n,
            `Subtract both counts first. Round (${goal+c} − ${a} − ${c}) ÷ ${b} up`,v);
          return result(`Start with ${a} tins and expect ${c} more. Order the fewest extra cases of ${b} to reach ${goal+c}. How many tins above the goal will you have?`,'Extra tins',r,
            `Cover ${goal-a} missing tins with ${n} cases. ${a} + ${c} + ${n} × ${b} − ${goal+c}`,v);
        }),
      lesson('Follow the lot labels',
        'Empty the oldest lot first. Subtract its count from the request before moving to the next lot. A newly arrived lot waits behind the earlier ones.',
        k=>`Lots hold ${k+4} and 12 jars. A request for ${2*k+4} empties the first lot and takes ${2*k+4} − ${k+4} = ${k} from the next.`,
        (int,j)=>{
          const a=int(14,31),b=int(15,34),c=int(13,28),d=int(2,12),n=j===1?a+b+d:a+d;
          const v=lots(a,b,c,j===2?'Order ?':n+' needed');
          const setup=`Oldest to newest, the lots hold ${a}, ${b} and ${c} jars. `;
          if(!j)return result(setup+`Serve ${n} jars oldest first. How many come from the middle lot?`,'Middle lot used',d,
            `Empty the first lot, then fill the rest. ${n} − ${a}`,v);
          if(j===1)return result(setup+`Serve ${n} jars oldest first. How many are left in the newest lot?`,'Newest left',c-d,
            `The first two supply ${a+b}. Remove the rest from the last lot. ${c} − (${n} − ${a+b})`,v);
          return result(setup+`After serving oldest first, the middle lot has ${b-d} jars left. How many jars went out?`,'Jars served',n,
            `Use the whole first lot plus the missing part of the second. ${a} + (${b} − ${b-d})`,v);
        }),
      lesson('Repair the tally',
        'If a batch was counted twice, subtract the extra copy. If an entry was missed, put it back. A physical count can reveal the size of an unknown error.',
        k=>`A sheet lists ${k*10} tins. Remove a duplicate group of 4 and add 3 missing tins. Actual stock is ${k*10} − 4 + 3 = ${k*10-1}.`,
        (int,j)=>{
          const trueCount=int(65,120),miss=int(3,23),dup=int(8,27),log=trueCount+dup-miss;
          if(!j)return result(`A log shows ${trueCount+dup} cans. A group of ${dup} cans appears twice. What is the corrected count?`,'Cans',trueCount,
            `Keep one copy. ${trueCount+dup} − ${dup}`,sequence('Remove just the extra copy.',['Log',trueCount+dup],['Duplicate',dup],['Shelf','?']));
          if(j===1)return result(`A sheet lists ${log} tins. It counted ${dup} tins twice and left out ${miss} others. How many tins are there?`,'Tins',trueCount,
            `Subtract the duplicate and restore the missing group. ${log} − ${dup} + ${miss}`,ledger(log,miss,dup,'?'));
          return result(`The shelf holds ${trueCount} jars but the sheet lists ${log}. A box of ${dup} was counted twice and another box was missed. How many jars were missed?`,'Missing jars',miss,
            `Remove the duplicate from the log. Compare with the shelf. ${trueCount} − (${log} − ${dup})`,ledger(log,'?',dup,trueCount));
        })
    ]
  };


  function room(s){
    const [wide,deep,rugW,rugD,notes]=this.data;
    const p=4/wide,d=min(3.8,deep*p);
    panel(s,-2,-d/2,0,4,d,'amber');
    upright(s,[-2,d/2,0],4,.09,.94,'blue');
    upright(s,[-2,-d/2,0],.09,d,1,'slate');
    const x=2*rugW/wide,y=d*rugD/deep/2;
    panel(s,-x,-y,.08,x*2,y*2,'teal');
    for(const sign of [-1,1])line(s,[-x,sign*y*.82,.12],[x,sign*y*.82,.12],'cyan',2,.32);
    cap(s,...(notes||[deep+' m',rugW+' m',wide+' m']));
  }
  const roomPlan=(a,b,w,h,notes=[])=>solid('Clubhouse floor','The rug sits halfway between opposite walls.',room,[a,b,w,h,notes.length?notes:null],{yaw:-1.12,pitch:.81});
  function notch(a,b,w,h){
    const x=43+191*(a-w)/a,y=16+79*(b-h)/b;
    return board('The amber corner lies outside the floor plan.',126,
      poly([[43,16],[234,16],[234,y],[x,y],[x,95],[43,95]],'cyan'),
      rect(x,y,234-x,95-y,'amber'),text(139,112,a+' m'),text(23,53,b+' m'),
      text(276,70,w+' m'),text(276,40,h+' m'));
  }
  function pictureRail(n,info){
    const w=292/(1.65*n+.65);
    return board('The pictures hang in one row.',103,
      seg(16,70,308,70,'muted'),seq(n,i=>{
        const x=16+(.65+1.65*i)*w;
        return [rect(x,14,w,50,i%2?'amber':'cyan'),star(x+w/2,39,min(12,w*.34),i%2?'amber':'cyan')];
      }),text(162,86,info));
  }
  routes.home={
    name:'Room makeover',
    brief:'Remodel a miniature clubhouse. Roll out a rug, decorate the walls and make a plan with imaginary work tokens.',
    goal:'Estimate floor area and supplies, plan equal spacing and keep one-time work separate.',
    lessons:[
      lesson('Center a rug',
        'Subtract the rug width from the room width. A centered rug splits the gap evenly between opposite walls. For exposed floor area, subtract the entire rug area.',
        k=>`A room ${4*k+2} m wide holds a rug 2 m wide. On each side, (${4*k+2} − 2) ÷ 2 = ${2*k} m of floor shows.`,
        (int,j)=>{
          const w=int(4,13),m=int(1,8),a=w+2*m,b=int(7,15),h=int(3,6);
          if(!j)return result(`Center a rug ${w} m wide in a hall ${a} m wide. How much floor shows between either side of the rug and the nearest side wall?`,'Gap (m)',m,
            `Share the unused width. (${a} − ${w}) ÷ 2`,roomPlan(a,a*.8,w,a*.5,['? gap',w+' m',a+' m']));
          if(j===1)return result(`A hall spans ${a} m. Leave a gap of ${m} m along each side of a centered rug. How wide should the rug be?`,'Width (m)',w,
            `Remove both gaps. ${a} − 2 × ${m}`,roomPlan(a,a*.8,w,a*.5,[m+' m','? rug',a+' m']));
          return result(`A ${a} m by ${b} m floor holds a centered rug ${w} m by ${h} m. How much floor area remains uncovered?`,'Bare area (m²)',a*b-w*h,
            `Take out the rug area. ${a} × ${b} − ${w} × ${h}`,roomPlan(a,b,w,h));
        }),
      lesson('Measure a corner room',
        'Imagine completing the room to a large rectangle. Find its area, then remove the rectangular missing corner. To recover a missing dimension, find the missing area first.',
        k=>`An ${k+7} m by 6 m room has a 2 m square corner missing. Floor area is ${k+7} × 6 − 4 = ${6*k+38} m².`,
        (int,j)=>{
          const a=int(16,27),b=int(10,15),x=int(2,12),y=int(2,8),v=a*b-x*y;
          if(!j)return result(`The full rectangle is ${a} m by ${b} m. A corner ${x} m by ${y} m is missing. How much floor is left?`,'Floor (m²)',v,
            `Remove the small rectangle. ${a} × ${b} − ${x} × ${y}`,notch(a,b,x,y));
          if(j===1)return result(`A ${a} m by ${b} m outline leaves ${v} m² of floor after a rectangular corner is removed. The cut is ${y} m deep. How wide is it?`,'Width (m)',x,
            `The missing area is ${a*b-v} m². (${a} × ${b} − ${v}) ÷ ${y}`,tally('Divide the missing area by its known side.',[['Outline',a+' × '+b+' m'],['Floor',v+' m²'],['Cut depth',y+' m'],['Cut width','?']]));
          return result(`A rectangle ${a} m by ${b} m loses a ${x} m by ${y} m corner. Each pack covers 5 m², with scraps reusable. How many whole packs cover the floor?`,'Packs',ceil(v/5),
            `The floor has ${a} × ${b} − ${x} × ${y} = ${v} m². Round ${v} ÷ 5 up`,notch(a,b,x,y));
        }),
      lesson('Paint around openings',
        'Count wall area before deducting windows and doors. The remaining area is for one coat. Multiply by the number of coats to measure the full painting job.',
        k=>`A wall has ${k*8} m² and a 2 m² opening. Two coats cover 2 × (${k*8} − 2) = ${16*k-4} m² of work.`,
        (int,j)=>{
          const a=int(7,19),b=int(4,9),d=int(2,10),n=int(2,4),v=a*b-d;
          const wall=table('The window stays bare through every coat.',['Width','Height','Window'],[a+' m',b+' m',d+' m²']);
          if(!j)return result(`Paint a wall ${a} m wide and ${b} m high except for a ${d} m² window. What area gets one coat?`,'Area (m²)',v,
            `Remove the window once. ${a} × ${b} − ${d}`,wall);
          if(j===1)return result(`A wall is ${a} m by ${b} m with a ${d} m² window. Count each of ${n} coats separately. How many square meters of painting?`,'Work (m²)',n*v,
            `Each coat covers ${v} m². ${n} × (${a} × ${b} − ${d})`,wall);
          return result(`${n} coats use ${n*v} m² of paint coverage on a ${a} m by ${b} m wall. Only one opening stays bare. What area is the opening?`,'Opening (m²)',d,
            `Find the area of one coat before subtracting. ${a} × ${b} − ${n*v} ÷ ${n}`,
            sequence('Find the area of a single coat first.',['Work',n*v+' m²'],['Coats',n],['Bare','? m²']));
        }),
      lesson('Cut wallpaper strips',
        'One strip must reach the full height without a join. Round down when counting strips from a roll. Round up when counting rolls for a wall.',
        k=>`A ${3*k+1} m roll yields ${k} full strips of 3 m. The 1 m leftover cannot make another full strip. Use ${k} strips.`,
        (int,j)=>{
          const n=int(3,12),h=int(3,7),l=n*h+int(1,h-1),w=int(18,36),count=int(3,11),need=n*(count-1)+int(1,n);
          if(!j)return result(`Cut full-height strips ${h} m long from a ${l} m roll. How many strips fit without joining scraps?`,'Strips',n,
            `Keep only the whole strips in ${l} ÷ ${h}`,rule('Keep full strips only.','Start','End',l+' m roll',h+' m strips'));
          if(j===1)return result(`A wall takes ${need} full strips of ${h} m. Each roll is ${l} m long. With no joins, how many rolls are needed?`,'Rolls',count,
            `Cut ${n} whole strips per roll. Round ${need} ÷ ${n} up`,sequence('Use the number of complete strips per roll.',['Strip',h+' m'],['Roll',l+' m'],['Need',need]));
          return result(`A wall ${w*need} cm wide needs vertical strips ${w} cm wide and ${h} m long. Rolls are ${l} m long. With no joins, how many rolls cover it?`,'Rolls',count,
            `The wall takes ${need} strips. Each roll gives ${n} full strips. Round ${need} ÷ ${n} up`,
            table('Use widths first, then compare lengths.',['Wall','Strip','Height','Roll'],[w*need+' cm',w+' cm',h+' m',l+' m']));
        }),
      lesson('Hang the gallery',
        'Lay the pictures side by side first. Divide the unused width by the number of gaps. With gaps at both outer edges, there is one more gap than pictures.',
        k=>`Place ${k+1} pictures each 10 cm wide on a ${12*k+14} cm wall. Equal gaps including both ends use (${12*k+14} − ${10*(k+1)}) ÷ ${k+2} = 2 cm. Together the gaps span ${2*(k+2)} cm.`,
        (int,j)=>{
          const n=int(2,9),w=int(12,37),g=int(2,14),a=n*w+(n+1)*g;
          if(!j)return result(`${n} pictures each ${w} cm wide sit in a row with ${g} cm gaps only between neighbors. What span do they occupy?`,'Span (cm)',n*w+(n-1)*g,
            `Use ${units(n-1,'gap')}. ${n} × ${w} + ${n-1} × ${g}`,pictureRail(n,g+' cm between pictures'));
          if(j===1)return result(`On a ${a} cm wall, space ${n} pictures each ${w} cm wide with equal gaps, including both ends. How wide is one gap?`,'Gap (cm)',g,
            `Divide the spare width among ${n+1} gaps. (${a} − ${n} × ${w}) ÷ ${n+1}`,pictureRail(n,a+' cm including end gaps'));
          return result(`A ${a} cm rail holds ${n} equal pictures with ${g} cm gaps, including both ends. How wide is each picture?`,'Picture (cm)',w,
            `Remove ${n+1} gaps. (${a} − ${n+1} × ${g}) ÷ ${n}`,pictureRail(n,g+' cm at each gap'));
        }),
      lesson('Estimate the token cost',
        'Separate a one-time setup from the work repeated for each panel. To find how many panels fit a token limit, take out setup first, then count complete groups.',
        k=>`For ${k+2} panels at 4 tokens each and 6 tokens to set up, use 6 + ${k+2} × 4 = ${4*k+14} tokens.`,
        (int,j)=>{
          const s=int(11,27),n=int(4,22),p=int(3,10),limit=s+n*p+int(1,p-1);
          if(!j)return result(`A toy makeover uses ${s} tokens to set up and ${p} tokens for each of ${n} panels. How many tokens in all?`,'Tokens',s+p*n,
            `Pay setup once. ${s} + ${p} × ${n}`,tally('Only the panel work repeats.',[['Setup',s],['Per panel',p],['Panels',n]]));
          if(j===1)return result(`With ${limit} tokens, spend ${s} once on setup and ${p} per panel. How many complete panels can you make?`,'Panels',n,
            `That leaves ${limit-s} tokens. Count whole groups of ${p}`,sequence('Reserve setup before counting panels.',['Limit',limit],['Setup',s],['Per panel',p]));
          return result(`Each of ${n} model walls needs ${p} panels. Each panel takes 4 tokens. You spend ${s+4*n*p} tokens in all. How many tokens went to one-time setup?`,'Setup tokens',s,
            `Remove all repeated work. ${s+4*n*p} − ${n} × ${p} × 4`,tally('Setup is whatever remains after panel work.',[['Walls',n],['Each',p+' panels'],['Total',s+4*n*p+' tokens']]));
        })
    ]
  };


  function planner(s){
    const [first,second,third]=this.data;
    panel(s,-2,-1.3,0,4,2.6,'slate');
    for(const [i,c] of ['teal','amber','blue'].entries()){
      upright(s,[-1.73+i*1.19,-.98,.04],1.09,1.98,.18,c);
      for(let j=0;j<3;j++)line(s,[-1.6+i*1.19,.32-j*.39,.24],[-.82+i*1.19,.32-j*.39,.24],'ivory',1.5,.45);
    }
    cap(s,first,second,third);
  }
  const cards=(a,b,c,say='Each card records one part of the timing plan.')=>solid('Planning cards',say,planner,[a,b,c],{pitch:.8});
  function fork(a,b,c,d){
    const tile=(x,y,name,t,color)=>[rect(x-37,y-17,74,34,color),text(x,y,t,color),text(x,y+27,name,'ink',12)];
    return board('The final job waits for both middle branches.',144,
      arrow(81,69,121,106),arrow(81,69,121,32),arrow(203,106,243,69),arrow(203,32,243,69),
      tile(44,69,'Setup',a,'violet'),tile(162,106,'Signs',b,'cyan'),
      tile(162,32,'Lights',c,'amber'),tile(280,69,'Show',d,'violet'));
  }
  function openings(rows){
    const hi=max(...rows.map(r=>r[1])),width=220/hi;
    return board('Each band is a free interval, on the same time scale.',112,
      rows.map(([a,b],i)=>{
        const y=89-i*34,c=['cyan','amber','violet'][i];
        return [text(42,y,a+' to '+b,c,13),seg(87,y,307,y,'muted'),rect(87+width*a,y-8,width*(b-a),16,c,.52)];
      }));
  }
  routes.schedule={
    name:'Day planner',
    brief:'Get a show ready with two friends. Fit the jobs into time blocks, handle delays and pick the best handoff.',
    goal:'Plan for transitions, round bookings and reason about overlapping or dependent tasks.',
    lessons:[
      lesson('Count the switches',
        'Between consecutive jobs, allow time to switch tools. The first job needs no preceding switch. For a row of equal jobs, count one fewer switch than jobs.',
        k=>`${k+1} jobs take 6 minutes each. Add ${k} switches of 2 minutes. Total time is ${6*(k+1)} + ${2*k} = ${8*k+6} minutes.`,
        (int,j)=>{
          const n=int(3,14),t=int(7,22),p=int(1,9),a=n*t+(n-1)*p;
          if(!j)return result(`Do ${n} jobs of ${t} minutes each. Switching between jobs takes ${units(p,'minute')}. How long from the first start to the last finish?`,'Minutes',a,
            `Include ${n-1} switches. ${n} × ${t} + ${n-1} × ${p}`,cards(n+' jobs',t+' min','Switch '+p));
          if(j===1)return result(`${n} jobs of ${t} minutes each fill ${a} minutes with equal switches between jobs. How many minutes per switch?`,'Minutes',p,
            `Share the unused time across ${n-1} switches. (${a} − ${n} × ${t}) ÷ ${n-1}`,cards(n+' jobs',t+' min','Switch ?'));
          return result(`A run lasts ${a} minutes. Each job takes ${t} minutes and each switch between jobs takes ${units(p,'minute')}. How many jobs fit exactly?`,'Jobs',n,
            `Imagine a final switch so every group has the same size. (${a} + ${p}) ÷ (${t} + ${p})`,cards('? jobs',t+' min','Switch '+p));
        }),
      lesson('Round a booking',
        'A partial block takes a full booking. Divide the minutes by the block size and round up. Separate jobs each need rounding, while grouped jobs can share the last block.',
        k=>`A task lasts ${10*k-1} minutes. A room booked in blocks of 10 minutes needs ${k} blocks.`,
        (int,j)=>{
          const size=pick(int,[5,10,15]),n=int(3,14),a=n*size-int(1,size-1),b=int(13,52),m=int(2,12);
          if(!j)return result(`A task needs ${a} minutes. The room is booked in ${size}-minute blocks. What is the minimum block count?`,'Blocks',n,
            `Round ${a} ÷ ${size} up to a whole block`,rule('A partial last block still needs booking.','Start','End',a+' min',size+' min blocks'));
          if(j===1)return result(`Two separate sessions last ${a} and ${b} minutes. Book each in ${size}-minute blocks. How many blocks in all?`,'Blocks',n+ceil(b/size),
            `Round each booking up separately. ${n} + ${ceil(b/size)}`,tally('Each session has its own final block.',[['First',a+' min'],['Second',b+' min'],['Block',size+' min']]));
          const tiny=int(1,floor(size/2)),save=m-ceil(tiny*m/size);
          return result(`${m} jobs of ${units(tiny,'minute')} each need bookings in ${size}-minute blocks. How many blocks do you save by booking all jobs together instead of separately?`,'Blocks saved',save,
            `Each job alone uses one block. Together they need ${ceil(tiny*m/size)}. ${m} − ${ceil(tiny*m/size)}`,
            tally('Group short jobs to share the last block.',[['Jobs',m],['Each',tiny+' min'],['Block',size+' min']]));
        }),
      lesson('Protect a buffer',
        'The spare time before a deadline is your buffer. Delays use up that spare time first. Only the excess makes a job late.',
        k=>`A ${10*k}-minute task gets a window of ${13*k} minutes. The buffer is ${13*k} − ${10*k} = ${3*k} minutes.`,
        (int,j)=>{
          const t=int(24,64),b=int(12,26),d=int(1,11),late=int(2,18);
          if(!j)return result(`You have ${t+b} minutes before rehearsal. Set construction takes ${t} minutes. How many minutes can slip without making rehearsal late?`,'Buffer (min)',b,
            `Subtract work time from the window. ${t+b} − ${t}`,sequence('Work and spare time fill the window.',['Window',t+b],['Work',t],['Buffer','?']));
          if(j===1)return result(`A ${t}-minute job has ${t+b} minutes available. A delay takes ${units(d,'minute')}. How much buffer remains?`,'Buffer (min)',b-d,
            `Subtract the job and delay. ${t+b} − ${t} − ${d}`,sequence('The delay consumes spare time.',['Window',t+b],['Work',t],['Delay',d]));
          return result(`A job runs for ${t} minutes inside a ${t+b}-minute slot. Two delays add ${d} and ${b+late-d} minutes. How many minutes late does it finish?`,'Minutes late',late,
            `Compare delayed finish with the slot. ${t} + ${d} + ${b+late-d} − ${t+b}`,tally('Only the time beyond the slot is late.',[['Job',t],['Slot',t+b],['Delays',d+' and '+(b+late-d)]]));
        }),
      lesson('Wait for both teams',
        'After setup, two jobs can run together. Trace each path to the finish. The slower path sets the handoff. Speeding up the faster path alone leaves the finish unchanged.',
        k=>`Setup takes 3 minutes. Signs need ${5*k} minutes and lights need ${4*k} in parallel. Both are ready at minute ${3+5*k}.`,
        (int,j)=>{
          const a=int(4,13),b=int(17,38),c=int(9,30),d=int(2,10),p=int(2,14);
          const t=max(b,c),v=fork(a,b,c,d);
          const intro=`Setup takes ${a} minutes. Then signs and lights take ${b} and ${c} minutes in parallel. `;
          if(!j)return result(intro+'How many minutes from setup start until both are ready?','Minutes',a+t,
            `Wait for the longer branch. ${a} + ${t}`,fork(a,b,c,'?'));
          if(j===1)return result(intro+`After both finish, a show takes ${d} minutes. What is the total duration?`,'Total (min)',a+t+d,
            `Use the longer branch between the shared jobs. ${a} + ${t} + ${d}`,v);
          const lights=b+int(2,9);
          return result(`After ${a} minutes of setup, signs and lights need ${b} and ${lights} minutes in parallel. If signs run ${p} minutes over, how many minutes later are both ready?`,'Delay (min)',max(b+p,lights)-lights,
            `Compare the longer branches before and after. Setup is unchanged. ${max(b+p,lights)} − ${lights}`,fork(a,b+' + '+p,lights,'?'));
        }),
      lesson('Find shared free time',
        'A shared meeting cannot begin until the last arrival. It must end by the first departure. Find the later start and earlier end, then subtract.',
        k=>`Rae is free from minute 2 to ${5*k} and Kit from minute 5 to ${6*k}. Their overlap lasts ${5*k} − 5 = ${5*k-5} minutes.`,
        (int,j)=>{
          const a=int(1,12),b=int(15,26),c=int(30,51),d=int(54,67),e=int(6,28),f=int(35,59);
          const start=max(b,e),end=min(c,f);
          const pair=`Rae is free from minute ${a} to ${c}. Kit is free from ${b} to ${d}. `;
          if(!j)return result(pair+'How many minutes are both free?','Minutes',c-b,
            `Start at ${b} and stop at ${c}. ${c} − ${b}`,openings([[a,c],[b,d]]));
          if(j===1)return result(pair+`Jo is free from ${e} to ${f}. What is the longest meeting in minutes for all three?`,'Minutes',end-start,
            `Latest start is ${start}. Earliest end is ${end}. ${end} − ${start}`,openings([[a,c],[b,d],[e,f]]));
          const k=int(2,6);
          return result(pair+`How many complete ${k} minute games fit back to back while both are free?`,'Games',floor((c-b)/k),
            `The overlap lasts ${c-b} minutes. Count whole groups in ${c-b} ÷ ${k}`,openings([[a,c],[b,d]]));
        }),
      lesson('Balance the shifts',
        'Two helpers start together. Each job stays whole and each helper does one job at a time. Minimize the longer shift. A single long job or half the total workload gives a lower bound.',
        k=>`One helper does a ${6*k}-minute job. The other does jobs of ${2*k} and ${3*k} minutes. Both finish within ${6*k} minutes.`,
        (int,j)=>{
          const a=int(13,24),b=int(7,21),c=int(6,18),d=int(4,15);
          const split=parts=>table('Each helper works one job at a time.',seq(parts.length,i=>'Job '+String.fromCharCode(i+65)),parts);
          if(!j)return result(`Two helpers start together. One does two jobs lasting ${a} and ${b} minutes. The other does one ${c+d}-minute job. How many minutes until all are done?`,'Minutes',max(a+b,c+d),
            `Compare ${a+b} minutes with ${c+d} minutes. Take the longer shift`,split([a,b,c+d]));
          if(j===1){
            const [x,y,z]=[a,b,c].sort((u,v)=>v-u);
            return result(`Split jobs of ${a}, ${b} and ${c} minutes between two helpers starting together. No job can be split. What is the shortest finish time?`,'Minutes',max(x,y+z),
              `Keep the longest job alone. Compare ${x} with ${y} + ${z}. The longer shift lasts`,split([a,b,c]));
          }
          const [x,y,z,w]=[a,b,c,d].sort((u,v)=>v-u);
          return result(`Jobs of ${a}, ${b}, ${c} and ${d} minutes go to two helpers, exactly two jobs each. They start together. What is the shortest finish time?`,'Minutes',max(x+w,y+z),
            `Pair longest with shortest to balance the sums. Compare ${x} + ${w} and ${y} + ${z}. The longer shift lasts`,split([a,b,c,d]));
        })
    ]
  };


  function tags(s){
    const values=this.data;
    for(let i=0;i<3;i++){
      const x=(i-1)*1.45;
      disk(s,x,0,0,.56,.16,'amber');
      disk(s,x,.32,.15,.08,.04,'slate');
      for(let k=0;k<10;k++){
        const pos=j=>[x+.21*sin(j*tau/10),.37+.25*cos(j*tau/10),.35+.17*cos(j*tau/10)];
        line(s,pos(k),pos(k+1),'ivory',2);
      }
      label(s,[x,-.16,.17],values[i],'text',-7,2);
    }
  }
  function dogTags(values){
    if(values.length===3)return solid('Tag rack','Each tag has a different number.',tags,values,{yaw:-1.5,pitch:1});
    return table('Use each tag exactly once.',values.map((_,i)=>'Tag '+String.fromCharCode(65+i)),values);
  }
  function numbers(int,n=3){
    const ids=seq(n,i=>int(10,26)+19*i);
    // Shuffle the rack without changing the facts in the clues.
    const rack=[...ids];
    for(let i=n-1;i>0;i--){
      const k=int(0,i);
      [rack[k],rack[i]]=[rack[i],rack[k]];
    }
    return {ids,rack};
  }
  const list=values=>values.slice(0,-1).join(', ')+' and '+values.at(-1);
  routes.kennel={
    name:'Kennel clues',
    brief:'Pip and the other rescue dogs have mixed up their tags. Follow the clues before the parade leaves the courtyard.',
    goal:'Use elimination, comparisons, conditional rules and a count of true clues.',
    lessons:[
      lesson('Use every tag once',
        'One dog gets one tag. Remove every tag that is already spoken for. If a dog cannot wear either of two tags, reserve the only remaining tag for that dog.',
        k=>`The tags are 4, 6 and ${k+10}. Pip has 6 and Rex has 4. Jo must have ${k+10}.`,
        (int,j)=>{
          const {rack}=numbers(int,j===1?4:3),i=int(0,rack.length-1);
          const [a,b,c,d]=rack.slice(i).concat(rack.slice(0,i)),v=dogTags(rack);
          if(!j)return result(`Use tags ${list(rack)} once each. Pip wears ${c} and Fox wears ${a}. Which tag does Jo wear?`,'Tag',b,
            `Remove ${c} and ${a} from the rack. Jo’s only remaining tag`,v);
          if(j===1)return result(`Use tags ${list(rack)} once each. Pip and Fox have ${c} and ${b} in some order. Jo has ${d}. Which tag belongs to Rex?`,'Tag',a,
            `The order of Pip and Fox does not matter. Cross off ${c}, ${b} and ${d}. Rex’s tag`,v);
          return result(`Use tags ${list(rack)} once each. Pip cannot wear ${a} or ${b}. Fox cannot wear ${a}. Which tag goes to Jo?`,'Tag',a,
            `Pip must take ${c}. Fox must then take ${b}. Jo’s tag`,v);
        }),
      lesson('Order the collars',
        'Put the tag numbers in increasing order. Read every comparison from the smaller dog tag to the larger one. Match each dog to its position in the order.',
        k=>`Tags are 9, ${k+4} and 2. Pip’s tag is higher than Jo’s and lower than Fox’s. The middle number is ${k+4}.`,
        (int,j)=>{
          const {ids,rack}=numbers(int,j===2?4:3),[a,b,c,d]=ids,v=dogTags(rack);
          const base=`The dogs each wear a different tag from ${list(rack)}. `;
          if(!j)return result(base+'Pip is above Jo but below Fox by tag number. What is Pip’s tag?','Pip’s tag',b,
            `From low to high the order is Jo, Pip, Fox. Use the middle tag of ${list(ids)}`,v);
          if(j===1)return result(base+'Jo’s number is below Rex’s. Fox is below Jo. Which number belongs to Rex?','Rex’s tag',c,
            `Read from Fox to Jo to Rex. The highest tag in ${list(ids)}`,v);
          return result(base+'Rex ranks below Jo. Pip ranks below Fox but above Jo. Which tag is Pip’s?','Pip’s tag',c,
            `From low to high, Rex has ${a}, Jo has ${b} and Fox has ${d} at the top. Pip’s number`,v);
        }),
      lesson('Follow the kennel rules',
        'Start with a known fact. A rule with both needs two true tests. A rule with exactly one rejects a pair of matches as well as a pair of misses.',
        k=>`A bell over 5 gives a gold collar. Otherwise it gives blue. The bell reads 8. The gold collar leads to tag ${10*k}.`,
        (int,j)=>{
          const x=int(2,18),y=int(2,18),t=int(6,13),[a,b]=numbers(int,2).rack;
          const tags=`Gold means tag ${a}. Blue means tag ${b}.`;
          const v=table('Check the bell rule before following the color.',['Gold','Blue','Limit'],[a,b,t]);
          if(!j)return result(`A bell shows ${x}. A reading of at least ${t} gives gold, otherwise blue. ${tags} What tag follows?`,'Tag',x>=t?a:b,
            `${x} ${x>=t?'meets':'falls below'} the limit. The ${x>=t?'gold':'blue'} tag`,v);
          const wins=Number(x>t)+Number(y>t),checks=`Bells show ${x} and ${y}. `,test=`${wins} of the readings exceed ${t}. `;
          if(j===1)return result(checks+`Choose gold if both exceed ${t}, otherwise blue. ${tags} What tag follows?`,'Tag',wins===2?a:b,
            test+`Both are required. The ${wins===2?'gold':'blue'} tag`,v);
          return result(checks+`Choose gold if exactly one exceeds ${t}, otherwise blue. ${tags} What tag follows?`,'Tag',wins===1?a:b,
            test+`Only one match gives gold. The ${wins===1?'gold':'blue'} tag`,v);
        }),
      lesson('Follow the swaps',
        'A trade exchanges two tags. Keep an ordered list of the dogs and replace only the two entries involved. Undo a sequence by reversing the trade order.',
        k=>`Pip wears ${k+2} and Fox wears 8. They exchange collars. Fox now has ${k+2}.`,
        (int,j)=>{
          const [a,b,c]=numbers(int).rack;
          const view=table('Keep the names fixed as the tags move.',['Pip','Fox','Jo'],[a,b,c]);
          const start=`Pip, Fox and Jo start with tags ${a}, ${b} and ${c} respectively. `;
          if(!j)return result(start+'Pip and Jo swap. What tag does Jo now wear?','Tag',a,
            `Jo gives up ${c} and receives Pip’s tag`,view);
          if(j===1)return result(start+'Pip and Fox swap, then Fox and Jo swap. What is Fox’s final tag?','Tag',c,
            `After the first swap Fox holds ${a}. The next swap gives Fox Jo’s original tag`,view);
          return result(`Pip, Fox and Jo finish with tags ${a}, ${b} and ${c} respectively. Pip swapped with Fox, then Fox with Jo. What was Pip’s original tag?`,'Tag',c,
            `Undo the last swap, so Fox holds ${c}. Undo the first and that tag goes back to Pip. Pip’s original tag`,view);
        }),
      lesson('Test the witnesses',
        'Try each candidate against all the statements. Count how many statements it makes true. A candidate works only if that count equals the requested count.',
        k=>`Candidates are 1, ${k+4} and 9. Exactly one claim holds, “at least 4” or “at least 8.” Only the middle candidate works, tag ${k+4}.`,
        (int,j)=>{
          const {ids,rack}=numbers(int,j===2?4:3),[a,b,c,d]=ids,view=dogTags(rack);
          const start=`The possible tags are ${list(rack)}. `;
          if(!j)return result(start+`One witness says at least ${b}. Another says at least ${c}. Just one is right. What is the tag?`,'Tag',b,
            `The number is at least ${b} but below ${c}. The only candidate there`,view);
          if(j===1)return result(start+`Three claims say below ${b}, above ${b}, and equal to ${a}. Exactly one is true. Which tag fits?`,'Tag',c,
            `At ${a} two claims hold. At ${b} none hold. Only the largest candidate gives one true claim. Tag`,view);
          return result(start+`Claims say at least ${b}, at most ${c}, and equal to ${b}. Exactly two are true. Which tag fits?`,'Tag',c,
            `Tags ${a} and ${d} satisfy one claim each. At ${b} all three hold. The remaining candidate satisfies two. Tag`,view);
        }),
      lesson('Line up at the gate',
        'A dog counted from both ends appears twice in the sum of those positions. Subtract one for the dog shared by the counts. To count only dogs between two positions, exclude both endpoints.',
        k=>`Pip is dog ${k} counting from the front and dog 5 counting from the back. The line has ${k} + 5 − 1 = ${k+4} dogs.`,
        (int,j)=>{
          const a=int(2,17),b=int(3,16),m=int(2,13),n=a+b+m;
          if(!j)return result(`Count from the front and Pip is dog ${a}. Count from the back and Pip is dog ${b}. How many dogs are in line?`,'Dogs',a+b-1,
            `Both counts include Pip. ${a} + ${b} − 1`,rule('Two counts meet at Pip.',a,b,'Pip counted twice','? dogs'));
          if(j===1)return result(`A line has ${n} dogs. Jo is dog ${b} from the back. What is Jo’s position from the front?`,'Position',n-b+1,
            `There are ${b-1} dogs behind Jo. ${n} − ${b-1}`,rule('Exclude only the dogs behind Jo.','Front',b,n+' dogs','? position'));
          return result(`There are ${n} dogs. Pip is dog ${a} from the front. Fox is dog ${b} from the back. How many other dogs stand strictly between them?`,'Dogs between',m,
            `Exclude both end groups, including Pip and Fox. ${n} − ${a} − ${b}`,rule('The middle group excludes Pip and Fox.',a,b,n+' dogs','? between'));
        })
    ]
  };


  function tunnels(s){
    panel(s,-2,-1.3,0,4,2.6,'slate');
    const rail=(x,y,w,d)=>upright(s,[x,y,.05],w,d,.44,'blue');
    for(const x of [-1.95,1.82]){rail(x,.36,.13,.84);rail(x,-1.2,.13,.84)}
    rail(-1.95,1.08,3.9,.13);rail(-1.95,-1.23,3.9,.13);
    rail(-1.2,-.65,2.4,1.3);
    for(const sign of [-1,1]){
      const color=sign===1?'cyan':'amber';
      const points=[[-1.57,0],[-1.57,.86*sign],[1.52,.86*sign],[1.52,0]];
      for(let j=1;j<points.length;j++)line(s,[...points[j-1],.18],[...points[j],.18],color,3,.37);
    }
    cap(s,...this.data);
  }
  const mazeView=(a,b,c)=>solid('Two corridors','Each colored corridor links the two junctions.',tunnels,[a,b,c],{pitch:.93});
  function spur(a,b,c,key){
    return board('A branch leaves the main path and has only one entrance.',121,
      seg(30,30,294,30,'cyan',4),seg(162,30,162,100,'amber',4),
      mark(30,30,'cyan',6),mark(162,30,'lime',6),mark(294,30,'cyan',6),key?star(162,100,12):mark(162,100,'amber',6),
      text(80,54,a),text(244,54,b),text(210,80,c),text(47,99,'Start'),text(275,99,'Exit'));
  }
  function circuit(a,b,c){
    return board('Arrows show the only allowed way around the loop.',124,
      arrow(28,27,297,27),arrow(297,27,162,104,'amber'),arrow(162,104,28,27,'violet'),
      mark(28,27),mark(297,27,'amber'),mark(162,104,'violet'),
      text(162,46,a),text(264,86,b),text(60,86,c));
  }
  routes.mazes={
    name:'Mazes',
    brief:'Map the mirror tunnels under the festival. Carry keys, follow arrows and find out how many escape routes are possible.',
    goal:'Compare weighted paths, count return trips and combine independent choices.',
    lessons:[
      lesson('Return from a dead end',
        'A branch that leads nowhere takes the same distance to leave as to enter. Count it twice. Undo a detour by subtracting the direct journey and halving the remaining distance.',
        k=>`A direct trip is 10 steps. A dead end adds ${k} steps out and ${k} back. The walk becomes 10 + 2 × ${k} = ${10+2*k} steps.`,
        (int,j)=>{
          const a=int(5,18),b=int(6,21),d=int(3,14),n=int(2,6);
          if(!j)return result(`Walk ${a} steps to a branch, explore ${d} steps to its dead end and return. Then go ${b} steps to the exit. How many steps in all?`,'Steps',a+2*d+b,
            `Use the branch in both directions. ${a} + 2 × ${d} + ${b}`,spur(a,b,d,false));
          if(j===1)return result(`The direct path takes ${a+b} steps. With one trip into a dead end and back, you take ${a+b+2*d}. How deep is the branch in steps?`,'Depth',d,
            `Split the excess between the two directions. (${a+b+2*d} − ${a+b}) ÷ 2`,rule('The extra steps include the return.','Main','Walk',a+b+' direct',a+b+2*d+' walked'));
          return result(`A route takes ${a+b} steps without detours. You enter and return from ${n} dead ends, each ${d} steps deep. How many steps do you walk in total?`,'Steps',a+b+2*d*n,
            `Add two visits to every branch segment. ${a+b} + ${n} × 2 × ${d}`,tally('Allow an outward and a return trip.',[['Direct',a+b],['Branches',n],['Depth',d]]));
        }),
      lesson('Choose a shortcut',
        'Total the corridor lengths for each route. A single long corridor can take more steps than several short ones. The saving is the longer total minus the shorter total.',
        k=>`A shortcut takes ${k+2} and 3 steps. The old route takes 12. Save 12 − (${k+2} + 3) = ${7-k} steps.`,
        (int,j)=>{
          const a=int(4,19),b=int(8,22),c=int(3,20),d=int(5,24),x=a+b,y=c+d;
          const v=mazeView(a+' + '+b,c+' + '+d,'Two paths');
          if(!j)return result(`Blue takes ${a} steps then ${b}. Gold takes ${c} then ${d}. How many steps does the shorter path need?`,'Steps',min(x,y),
            `The totals are ${x} and ${y}. Choose the shorter length`,v);
          if(j===1)return result(`The blue path takes ${a} and ${b} steps. The gold path takes ${c} and ${d}. How many steps do you save by choosing the shorter path?`,'Saved steps',abs(x-y),
            `Compare route totals. ${max(x,y)} − ${min(x,y)}`,v);
          const limit=x+d;
          return result(`Gold takes ${limit} steps. Blue takes ${a} then ${b} before a final corridor. How long can that last corridor be in whole steps if blue must be strictly shorter?`,'Maximum steps',d-1,
            `Stop one step below gold. ${limit} − 1 − ${a} − ${b}`,mazeView(a+'+'+b,limit+' steps','? extra'));
        }),
      lesson('Collect a key',
        'A locked shortcut opens only after a visit to its matching key. Include every step needed to collect it. An unlocked route may beat a shortcut with a long detour.',
        k=>`A key is ${k} steps off the path. Fetching it and using a door 8 steps ahead costs 2 × ${k} + 8 = ${2*k+8} steps.`,
        (int,j)=>{
          const a=int(3,17),d=int(2,12),b=int(6,21),c=int(14,49);
          if(!j)return result(`Walk ${a} steps to a fork. Take a side branch ${d} steps to the key and back to the fork. The locked exit is ${b} steps beyond. What total distance in steps?`,'Steps',a+2*d+b,
            `Carry the key back to the fork. ${a} + 2 × ${d} + ${b}`,spur(a,b,d,true));
          if(j===1)return result(`An open tunnel takes ${c} steps. The gate path takes ${b}, plus a trip to a key ${d} steps away and back. What is the shortest legal distance in steps?`,'Steps',min(c,b+2*d),
            `The gate costs ${b} + 2 × ${d} = ${b+2*d}. Choose the smaller of ${c} and ${b+2*d}`,tally('Add the trip back with the key.',[['Open',c],['Gate',b],['Key branch',d]]));
          const outer=b+2*d+int(0,1);
          return result(`At a fork the open tunnel takes ${outer} steps. The locked path takes ${b} plus a round trip down the key branch. How deep can the branch be in whole steps without making that route longer?`,'Depth',d,
            `The detour has at most ${outer-b} steps. Divide by two and keep whole steps`,tally('Save half the detour for the return.',[['Open',outer],['Gate path',b],['Branch','? each way']]));
        }),
      lesson('Respect the arrows',
        'An arrow permits travel only in its own direction. The route from the exit back to the start can be longer than the outward route. A full circuit visits each directed link once.',
        k=>`Walk 5 steps from A to B. Return through C in ${k} and 4 steps. One circuit is 5 + ${k} + 4 = ${k+9} steps.`,
        (int,j)=>{
          const a=int(4,17),b=int(3,22),c=int(5,20),k=int(2,7);
          const start=`A one-way loop goes A to B in ${a} steps, B to C in ${b} and C to A in ${c}. `;
          const v=circuit('A to B · '+a,'B to C · '+b,'C to A · '+c);
          if(!j)return result(start+'How many steps from B back to A?','Steps',b+c,`Follow B to C and then C to A. ${b} + ${c}`,v);
          if(j===1)return result(start+`How many steps for ${k} full laps and then A to B?`,'Steps',k*(a+b+c)+a,
            `One lap takes ${a+b+c}. ${k} × ${a+b+c} + ${a}`,v);
          const n=a+b+c;
          return result(`Starting at A, walk ${k} full one-way laps and then ${a} more steps to B, totaling ${k*n+a}. The B to C link is ${b} steps. How long is C to A?`,'Steps',c,
            `One lap is (${k*n+a} − ${a}) ÷ ${k} = ${n}. Remove A to B and B to C. ${n} − ${a} − ${b}`,circuit('A to B · '+a,'B to C · '+b,'C to A · ?'));
        },'The only arrows in the loop run from A to B, then to C, then back to A.'),
      lesson('Visit both checkpoints',
        'There are two orders for visiting two checkpoints once each. Compare both complete trips from the start to the exit. A shared middle corridor affects both totals equally.',
        k=>`Paths through A then B take 3, ${k} and 5 steps. Reversing the checkpoints takes 6, ${k} and 4. The shortest trip is ${k+8} steps.`,
        (int,j)=>{
          const a=int(2,18),b=int(4,19),c=int(3,20),d=int(6,22),m=int(5,14),x=a+m+b,y=c+m+d;
          const v=table('Compare the complete routes in both orders.',['First','To first','Across','To exit'],['A',a,m,b],['B',c,m,d]);
          const p=`Steps via A then B are ${a}, ${m}, ${b}. Via B then A they are ${c}, ${m}, ${d}. `;
          if(!j)return result(p+'What is the minimum number of steps to visit both and exit?','Steps',min(x,y),
            `The complete trips cost ${x} and ${y}. Choose the shorter total`,v);
          if(j===1)return result(p+'How many extra steps does the longer order cost?','Extra steps',abs(x-y),
            `The shared middle stretch cancels. ${max(a+b,c+d)} − ${min(a+b,c+d)}`,v);
          const k=int(3,13),extra=int(1,k);
          return result(`The route via A first is ${x} steps. Via B first takes ${x+k}. A delay adds ${k+extra} steps only to the first route. How many steps does the new best route save over the other?`,'Saving',extra,
            `A first now costs ${x+k+extra}. Subtract the B first length. ${x+k+extra} − ${x+k}`,tally('Only the A first route changes.',[['A first',x],['B first',x+k],['Added to A',k+extra]]));
        }),
      lesson('Count the ways out',
        'Multiply choices made in succession when each first choice permits every second choice. For separate branches, count the routes down each branch and add those route counts.',
        k=>`There are ${k} entry doors and 4 exits after they meet. Pair any entry with any exit. Total routes are ${k} × 4 = ${4*k}.`,
        (int,j)=>{
          const a=int(2,9),b=int(3,12),c=int(2,7),d=int(2,8);
          if(!j)return result(`Choose one of ${a} entry tunnels. They meet at a hub with ${b} exits. How many entry and exit pairs are possible?`,'Routes',a*b,
            `Every entry works with every exit. ${a} × ${b}`,sequence('Pair each entrance with each exit.',['Entries',a],['Hub','Meet'],['Exits',b]));
          if(j===1)return result(`Left has ${a} entries and ${b} exits. Right has ${c} entries and ${d} exits. Pair any entry with any exit in its own branch. How many routes?`,'Routes',a*b+c*d,
            `Add two separate sets of pairs. ${a} × ${b} + ${c} × ${d}`,table('The two branches do not cross.',['Branch','Entries','Exits'],['Left',a,b],['Right',c,d]));
          return result(`${a} entry doors lead to ${b} exits. All pairs work except one forbidden pair. Each valid pair leads to ${c} possible final tunnels. How many complete routes?`,'Routes',(a*b-1)*c,
            `Remove the forbidden pair before the last choice. (${a} × ${b} − 1) × ${c}`,sequence('Only valid pairs continue.',['Entries',a],['Exits',b],['Last',c]));
        })
    ]
  };


  function compass(s){
    const [diagonal,a,b]=this.data;
    panel(s,-1.55,-1.55,0,3.1,3.1,'slate');
    for(let i=-3;i<=3;i++){
      line(s,[-1.55,i*.44,.04],[1.55,i*.44,.04],'blue',1,.18);
      line(s,[i*.44,-1.55,.04],[i*.44,1.55,.04],'blue',1,.18);
    }
    disk(s,0,0,.09,.25,.12,'amber');
    disk(s,0,0,.21,.15,.35,'amber');
    disk(s,0,0,.55,.2,.17,'amber');
    for(let i=0;i<4;i++){
      const t=(i+(diagonal?.5:0))*PI/2;
      s.arrow([.26*cos(t),.26*sin(t),.13],[1.48*cos(t),1.48*sin(t),.13],{color:s.colors.cyan,head:8});
    }
    label(s,[-1.35,1.38,.25],a,'cyan',-18,-10);
    label(s,[1.35,-1.38,.14],b,'amber',-15,12);
  }
  const compassView=(diagonal,a,b)=>solid('Movement guide','The arrows show directions, not distances.',compass,[diagonal,a,b],{yaw:-1.36,pitch:1.06});
  function pathRace(a,b){
    const d=min(202/a,83/b),x=121-a*d/2,y=54-b*d/2,m=d*min(a,b);
    return board('A diagonal step uses one space in each direction.',125,
      rect(x,y,a*d,b*d,'muted',.08),arrow(x,y,x+m,y+m),
      a===b?[]:arrow(x+m,y+m,x+a*d,y+b*d,'amber'),
      mark(x,y,'cyan'),star(x+a*d,y+b*d,7),text(121,112,a+' right'),text(275,52,b+' up'));
  }
  function track(s){
    const [spaces,start,go]=this.data;
    disk(s,0,0,0,1.76,.15,'blue',44);disk(s,0,0,.15,1.12,.09,'slate',40);
    for(let i=0;i<spaces;i++){
      const a=i*tau/spaces;
      line(s,[1.12*cos(a),1.12*sin(a),.22],[1.76*cos(a),1.76*sin(a),.22],'ivory',1.4,.28);
    }
    disk(s,0,-1.43,.17,.18,.5,'amber');
    cap(s,spaces+' cells',go,start);
  }
  const lap=(m,start,steps)=>solid('Circular track','Finish a complete lap on the starting space.',track,[m,start,steps],{pitch:.88});
  routes.moves={
    name:'Board moves',
    brief:'Try the slide, the diagonal and the bounce on an original set of miniature boards. Then plan a chain of peg jumps.',
    goal:'Count available moves and reason about distance, repeated laps and reversals.',
    lessons:[
      lesson('Slide in a straight line',
        'A straight slider can stop anywhere along its row or column, except on its starting square. A blocker rules out its own square and every square beyond it.',
        k=>`On a ${k+4} by 5 board, a slider can reach ${k+3} other squares in its row and 4 in its column. Total stops are ${k+7}.`,
        (int,j)=>{
          const a=int(7,19),b=int(5,17),x=int(2,a-2),y=int(1,b-1);
          if(!j)return result(`A piece slides along one row or column on a board ${a} squares wide and ${b} high. How many different squares can it reach in one move?`,'Stops',a+b-2,
            `Exclude the start from each line. (${a} − 1) + (${b} − 1)`,compassView(false,a+' wide',b+' high'));
          if(j===1)return result(`A straight slider sees ${x} open squares left, ${a} right, ${b} up and ${y} down before barriers. How many one-move stops?`,'Stops',a+b+x+y,
            `The four rays do not overlap beyond the starting square. ${x} + ${a} + ${b} + ${y}`,compassView(false,x+' left',a+' right'));
          const p=int(2,a-1);
          return result(`A slider starts in the leftmost column on a board ${a} wide and ${b} high. A blocker sits ${p} squares to its right. It cannot land on or pass that blocker. How many straight stops?`,'Stops',b+p-2,
            `Use the whole column and only the clear squares before the blocker. ${b} − 1 + ${p} − 1`,compassView(false,b+' high',p+' away'));
        },'A slider moves any positive number of open squares in one straight direction.'),
      lesson('Reach a diagonal',
        'A diagonal uses one horizontal and one vertical square at each step. The shorter distance to an edge limits the number of possible stops in that direction.',
        k=>`From a token there are ${k} squares up and 7 to the right. A diagonal toward the top right gives ${k} possible stops.`,
        (int,j)=>{
          const a=int(3,14),b=int(3,15),c=int(3,16),d=int(3,17);
          const v=compassView(true,a+' up',b+' right');
          if(!j)return result(`From a piece there are ${a} squares up and ${b} right before the edges. How many squares can it reach diagonally toward the upper right?`,'Stops',min(a,b),
            `Use one of each per step. The smaller of ${a} and ${b}`,v);
          if(j===1)return result(`A token has ${a} spaces up, ${b} right and ${c} left. How many squares lie on its two upward diagonals combined?`,'Stops',min(a,b)+min(a,c),
            `The right diagonal has ${min(a,b)} stops and the left has ${min(a,c)}. ${min(a,b)} + ${min(a,c)}`,v);
          const rays=[min(a,b),min(a,c),min(d,b),min(d,c)];
          return result(`From a diagonal slider the clear distances are ${a} up, ${b} right, ${c} left and ${d} down. How many squares are reachable along all four diagonals?`,'Stops',sum(rays),
            `Pair up and down with each side in turn. Take the shorter distance each time. ${plus(rays)}`,v);
        }),
      lesson('Race a diagonal runner',
        'One step can be horizontal, vertical or diagonal. Pair horizontal and vertical steps as much as possible. The longer distance tells you how many steps are needed.',
        k=>`A target is ${k+4} spaces right and 4 up. Use 4 diagonal steps and ${k} straight steps. Total steps are ${k+4}.`,
        (int,j)=>{
          const a=int(7,25),b=int(3,18),c=int(5,22),d=int(4,15),v=pathRace(a,b);
          if(!j)return result(`The target is ${a} squares right and ${b} up. A runner moves one square straight or diagonally. What is the minimum number of moves?`,'Moves',max(a,b),
            `Pair ${min(a,b)} steps and complete the longer distance. ${min(a,b)} + ${abs(a-b)}`,v);
          if(j===1)return result(`A target is ${a} squares right and ${b} up. How many moves does a one-square runner save by also using diagonals instead of only straight moves?`,'Saved moves',min(a,b),
            `Subtract the shortest diagonal-allowed trip from the straight trip. ${a+b} − ${max(a,b)}`,v);
          return result(`A checkpoint is ${a} right and ${b} up. From there go ${c} right and ${d} down. Each move is one square straight or diagonal. Fewest moves via the checkpoint?`,'Moves',max(a,b)+max(c,d),
            `Use the longer distance on each leg separately. ${max(a,b)} + ${max(c,d)}`,table('Finish the first leg at the checkpoint.',['Leg','Across','Vertical'],['One',a,b+' up'],['Two',c,d+' down']));
        }),
      lesson('Run a lap',
        'A full lap uses as many steps as there are spaces. Remove full laps, then move from the starting label. On a track starting at one, count the space after the last as one again.',
        k=>`Start at space 1 on a 10-space ring. After ${10+k} steps, one lap leaves ${k} steps. The finish is space ${k+1}.`,
        (int,j)=>{
          const m=int(13,26),s=int(2,m-2),a=int(1,m-1),b=int(2,9),n=b*m+a,end=1+(s-1+a)%m;
          if(!j)return result(`A ring has ${m} numbered spaces starting at 1. Start on space 1 and walk ${n} steps forward. Which space do you reach?`,'Space',a+1,
            `Remove ${b} whole laps. 1 + ${a}`,lap(m,'Start 1',n+' steps'));
          if(j===1)return result(`A ring is numbered 1 through ${m}. Start on ${s} and advance ${n} steps. What is your ending label?`,'Space',end,
            `After full laps, move ${units(a,'step')} from ${s}. Wrap any value past ${m} back to the beginning. Label`,lap(m,'Start '+s,n+' steps'));
          return result(`On a ring numbered 1 through ${m}, start at ${s}. Walk ${b} whole laps and then take the shortest forward path to ${end}. How many steps in all?`,'Steps',n,
            `From ${s} to ${end} going forward takes ${units(a,'step')}. ${b} × ${m} + ${a}`,lap(m,'Start '+s,'End '+end));
        }),
      lesson('Bounce at the finish',
        'Each step beyond the last square counts backward. Split the move into a trip up to the end and a trip back. To plan a bounce, add both distances.',
        k=>`Start ${k} steps from the end of a board marked 20. A move of ${k+1} reaches 20 with one step left. You land at 19, having moved forward by ${units(k-1,'space')} overall.`,
        (int,j)=>{
          const end=int(24,49),gap=int(3,13),back=int(2,16),start=end-gap,t=gap+back,land=end-back;
          if(!j)return result(`Start at ${start}. Move ${t} steps toward square ${end} and bounce backward with any extra steps. Where do you land?`,'Square',land,
            `Reaching the end takes ${gap}. Go back ${back} more. ${end} − ${back}`,rule('Unused steps reverse direction at the end.',start,end,t+' steps','? landing'));
          if(j===1)return result(`Start at square ${start}. Bounce once at square ${end} and finish on ${land}. How many steps did the move use?`,'Steps',t,
            `Add the trip out and the trip back. (${end} − ${start}) + (${end} − ${land})`,rule('Travel to the end and back.',start,end,'End on '+land,'? steps'));
          return result(`A move of ${t} steps bounces once at square ${end} and lands on ${land}. What was the starting square?`,'Start',start,
            `Use ${back} steps coming back. That leaves ${gap} to reach the end. ${end} − ${gap}`,rule('Undo the backward part first.','?',end,t+' steps','Landed '+land));
        }),
      lesson('Clear the pegs',
        'Every legal jump removes exactly one peg. A turn with several jumps can remove several pegs. Use the change in peg count to reconstruct the jumps, regardless of board shape.',
        k=>`A board with ${k*6} pegs loses one per jump. After 5 jumps it holds ${6*k} − 5 = ${6*k-5} pegs.`,
        (int,j)=>{
          const left=int(3,26),a=int(2,9),b=int(3,17),n=a*b+left;
          if(!j)return result(`A board starts with ${n} pegs. Each jump removes one. How many jumps leave ${left} pegs?`,'Jumps',a*b,
            `Count the missing pegs. ${n} − ${left}`,sequence('Each missing peg records one jump.',['Start',n],['Jumps','?'],['End',left]));
          if(j===1)return result(`Start with ${n} pegs. Each of ${a} turns has ${b} jumps, removing one peg per jump. How many pegs remain?`,'Pegs',left,
            `Remove the total jumps. ${n} − ${a} × ${b}`,sequence('A turn may include several jumps.',['Pegs',n],['Turns',a],['Per turn',b]));
          return result(`A game starts with ${n} pegs and ends with ${left}. Each jump removes one peg. The ${b} turns all have the same number of jumps. How many jumps per turn?`,'Jumps per turn',a,
            `Divide removed pegs among the turns. (${n} − ${left}) ÷ ${b}`,sequence('Share all the jumps equally between turns.',['Start',n],['Turns',b],['Left',left]));
        })
    ]
  };


  function stones(s){
    const spots=[[-.92,.52],[.92,.52],[0,1.64]];
    for(const [i,[x,z]] of spots.entries()){
      upright(s,[x-.88,-.55,z-.51],1.76,1.1,1.01,i===2?'teal':'blue');
      const t=String(this.data[i]);
      label(s,[x,-.61,z],t,'text',-4*t.length,2);
    }
  }
  const pile=(a,b,c,say)=>solid('A pair of neighbors',say,stones,[a,b,c],{yaw:-1.41,pitch:.27});
  function pyramid(say,...rows){
    return board(say,42*rows.length+4,rows.map((row,j)=>row.map((t,i)=>{
      const x=162+75*(i-(row.length-1)/2),y=22+42*j,c=ink(t,['cyan','amber','violet','cyan'][j]);
      return [rect(x-34,y-18,68,36,c),text(x,y,t,c,15)];
    })));
  }
  routes.pyramids={
    name:'Number pyramids',
    brief:'Build stone towers from pairs of neighbors. Change the rule on the quarry gate to change every stone above it.',
    goal:'Reason forward and backward through sums, products, differences and averages.',
    lessons:[
      lesson('Raise the first stone',
        'Every upper number is the sum of its two supporting numbers. Add to build up. To fill a missing support, subtract the known partner from the upper number.',
        k=>`Stones ${k+4} and 8 support a stone marked ${k+4} + 8 = ${k+12}.`,
        (int,j)=>{
          const a=int(7,29),b=int(4,26),c=int(5,21),say='Add the two supports to find the stone above.';
          if(!j)return result(`Each stone adds its two supports. What number rests on ${a} and ${b}?`,'Top',a+b,
            `Combine the neighbors. ${a} + ${b}`,pile(a,b,'?',say));
          if(j===1)return result(`The upper stone is ${a+b}. One support is ${a}. What is the other support under the addition rule?`,'Support',b,
            `Undo the addition. ${a+b} − ${a}`,pile(a,'?',a+b,say));
          return result(`In a sum pyramid, the bottom row starts with ${a}. The two stones immediately above the row read ${a+b} and ${b+c}. What is the bottom right number?`,'Right stone',c,
            `Recover the middle support as ${a+b} − ${a} = ${b}. The right stone is ${b+c} − ${b}`,pyramid(say,[a,'?','?'],[a+b,b+c]));
        }),
      lesson('Spot the double contribution',
        'For three bottom stones, the middle number contributes to both pairs above. The top equals the two outer numbers plus twice the middle number.',
        k=>`From 2, ${k}, 5 the next sums are ${2+k} and ${k+5}. The top is ${2+k} + ${k+5} = ${7+2*k}.`,
        (int,j)=>{
          const a=int(3,18),b=int(5,22),c=int(6,25),t=a+b+b+c;
          const view=pyramid('The middle support belongs to both pairs.',[a,j===1?'?':b,j===2?'?':c],['·','·'],[j?t:'?']);
          if(!j)return result(`Build upward by adding neighbors. The base reads ${a}, ${b}, ${c}. What is at the top?`,'Top',t,
            `The next stones are ${a+b} and ${b+c}. Add them. ${a+b} + ${b+c}`,view);
          if(j===1)return result(`A three-stone base has outside values ${a} and ${c}. Adding neighbors makes ${t} at the top. What is the middle value?`,'Middle',b,
            `The middle appears twice. (${t} − ${a} − ${c}) ÷ 2`,view);
          return result(`Starting from the left, a three-stone base begins ${a}, ${b}. The final sum at the top is ${t}. Find the last base stone.`,'Last stone',c,
            `Remove the first value once and the center twice. ${t} − ${a} − 2 × ${b}`,view);
        }),
      lesson('Follow a change',
        'Four base stones send their changes upward by different numbers of paths. An end has one path. Each inside stone has three. Multiply each change by its path count and combine.',
        k=>`In a four-stone base, adding ${k} to the second stone lifts the next pair by ${k} each. The top rises by 3 × ${k} = ${3*k}.`,
        (int,j)=>{
          const a=int(2,15),b=int(2,16),c=int(2,13);
          const v=pyramid('Track increases from the base up to the single top.',[j===1?'+'+b:'·',j===2?'?':'+'+a,'·','·'],['·','·','·'],['·','·'],[j===2?'+'+3*c:'?']);
          if(!j)return result(`A sum pyramid has four base stones. Increase only the second by ${a}. How much does the top rise?`,'Rise',3*a,
            `The changes one level up are ${a}, ${a}, 0. Then ${2*a}, ${a}. Top rise is ${2*a} + ${a}`,v);
          if(j===1)return result(`In a sum pyramid on four stones, add ${a} to the second base stone and ${b} to the first. How much does the top rise?`,'Rise',3*a+b,
            `The second reaches the top in three ways and the first in one. 3 × ${a} + ${b}`,v);
          return result(`A sum pyramid on four stones rises by ${3*c} at the top after only the second base stone increases. How much was added to it?`,'Increase',c,
            `Share the top change among three paths. ${3*c} ÷ 3`,v);
        }),
      lesson('Multiply the supports',
        'Change the rule so the two supports multiply. Divide the upper number by a known nonzero partner to go backward. A middle support contributes to two products.',
        k=>`Multiplying neighbors above 2, ${k}, 4 gives ${2*k} and ${4*k}. Multiply again to get ${2*k} × ${4*k} = ${8*k*k}.`,
        (int,j)=>{
          const a=int(2,10),b=int(3,12),c=int(2,9),say='Multiply the two supports to build upward.';
          if(!j)return result(`The supports read ${a} and ${b}. In a product pyramid, what number sits on them?`,'Product',a*b,
            `Multiply the pair. ${a} × ${b}`,pile(a,b,'?',say));
          if(j===1)return result(`The upper stone is the product ${a*b}. One support reads ${a}. Find its partner.`,'Partner',b,
            `Divide the product by the known support. ${a*b} ÷ ${a}`,pile(a,'?',a*b,say));
          return result(`Each pair of neighbors multiplies to form the next row. Start with ${a}, ${b}, ${c}. Find the top number.`,'Top',a*b*b*c,
            `The first products are ${a*b} and ${b*c}. ${a*b} × ${b*c}`,pyramid(say,[a,b,c],['·','·'],['?']));
        }),
      lesson('Take the gap',
        'For each neighboring pair, subtract the smaller number from the larger one. A gap cannot be negative. Apply the same rule to the two gaps in the next row.',
        k=>`The base 3, ${k+3}, 12 gives gaps ${k} and ${9-k}. The top gap is ${9-k} − ${k} = ${9-2*k}.`,
        (int,j)=>{
          const a=int(10,35),b=int(2,25),c=int(5,38),d=abs(a-b),e=abs(b-c);
          const say='Use the distance between the two values.';
          if(!j)return result(`A difference pyramid uses the larger support minus the smaller. What number sits above ${a} and ${b}?`,'Gap',d,
            `Start with the larger value. ${max(a,b)} − ${min(a,b)}`,pile(a,b,'?',say));
          if(j===1)return result(`Each stone is the absolute difference of its supports. With base ${a}, ${b}, ${c}, what is the top?`,'Top gap',abs(d-e),
            `First find gaps ${d} and ${e}. Then ${max(d,e)} − ${min(d,e)}`,pyramid(say,[a,b,c],['·','·'],['?']));
          return result(`A pair has lower value ${b} and absolute difference ${a}. What is the larger support?`,'Larger value',b+a,
            `Add the gap to the lower value. ${b} + ${a}`,pile(b,'?',a,say));
        }),
      lesson('Meet halfway',
        'For an average pyramid, each pair contributes its midpoint. Add the pair and divide by two at every step. Undo an average by doubling before subtracting the known partner.',
        k=>`An average of ${4*k} supported by ${k} and a missing number gives a missing number of 2 × ${4*k} − ${k} = ${7*k}.`,
        (int,j)=>{
          const a=int(2,32),b=int(3,30),c=int(5,33),x=(a+b)/2,y=(b+c)/2,t=(x+y)/2,say='The upper value is halfway between its supports.';
          if(!j)return result(`A stone is the average of its supports ${a} and ${b}. What is its value?`,'Average',x,
            `Share the total equally. (${a} + ${b}) ÷ 2`,pile(a,b,'?',say));
          if(j===1)return result(`Each stone averages its two supports. The base reads ${a}, ${b}, ${c}. Find the top average.`,'Top',t,
            `The intermediate averages are ${x} and ${y}. (${x} + ${y}) ÷ 2`,pyramid(say,[a,b,c],['·','·'],['?']));
          return result(`An average pyramid with three base stones has end values ${a} and ${c}. Its top is ${t}. What was the middle value?`,'Middle',b,
            `Four times the top counts the middle twice and each end once. (4 × ${t} − ${a} − ${c}) ÷ 2`,pyramid(say,[a,'?',c],['·','·'],[t]));
        })
    ]
  };


  function switchPanel(s){
    const [all,lit,times]=this.data;
    panel(s,-2,-1.24,0,4,2.48,'slate');
    for(let i=0;i<all;i++){
      const x=-1.55+.78*(i%5),y=.87-.58*floor(i/5);
      disk(s,x,y,.03,.204,.14,i<lit?'lime':'blue',12);
      if(i<lit)disk(s,x,y,.17,.09,.025,'ivory',10);
    }
    cap(s,all+' lamps',lit+' on',times+' flips');
  }
  const switches=(n,a,k)=>solid('Lamp bank','The lit lamps show the starting state.',switchPanel,[n,a,k],{pitch:1.02});
  function sharedSpan(a,b,c){
    const k=280/(a+b-c);
    return board('The switches share the central span.',116,
      rect(22,59,k*a,26,'cyan',.24),rect(22+k*(a-c),23,k*b,26,'amber',.24),
      seg(22+k*(a-c),17,22+k*(a-c),89,'violet',2),seg(22+k*a,17,22+k*a,89,'violet',2),
      text(22+a*k/2,72,a+' lamps'),text(302-b*k/2,36,b+' lamps'),text(162,100,c+' shared'));
  }
  function crossBoard(w,h,r,c){
    const d=min(220/w,98/h);
    return board('A highlighted row crosses every highlighted column.',130,
      seq(w,i=>seq(h,j=>rect(15+i*d,12+j*d,d-.5,d-.5,'muted',.03,{width:.6}))),
      rect(15,12,d*w,d*r,'cyan',.38),rect(15,12,d*c,d*h,'amber',.4),
      text(271,94,w+' wide'),text(271,69,h+' high'),text(271,41,units(r,'row')),text(271,18,units(c,'col')));
  }
  routes.parity={
    name:'Odd & even',
    brief:'Take charge of the light wall. Flip switches, pair cards and discover what always changes and what stays the same.',
    goal:'Use pairs, even and odd counts, and the effect of doing something twice.',
    lessons:[
      lesson('Flip the lamps',
        'A switch swaps every lamp between on and off. Two flips undo one another. After an even count, keep the initial number lit. After an odd count, count the lamps that began off.',
        k=>`With ${k} lit out of 10, three flips have the same effect as one. The final count is 10 − ${k} = ${10-k}.`,
        (int,j)=>{
          const n=int(12,20),a=int(2,n-2),b=int(3,28),c=int(2,17),final=b%2?n-a:a;
          if(!j)return result(`A panel has ${n} lamps with ${a} on. Flip all lamps ${b} times. How many finish on?`,'Lamps on',final,
            b%2?`Pairs cancel and one flip remains. ${n} − ${a}`:`Every flip has a partner. Keep the starting count`,switches(n,a,b));
          if(j===1)return result(`There are ${n} lamps, ${a} on at first. Flip the entire panel ${b} times, then ${c} more. How many finish off?`,'Lamps off',(b+c)%2?a:n-a,
            `${b+c} flips leave ${(b+c)%2?'one flip':'no change'}. The final off count`,tally('Count all the flips before choosing the final state.',[['Lamps',n],['First on',a],['Flips',b+' then '+c]]));
          return result(`A panel with ${n} lamps has ${final} on after ${b} flips of the entire panel. How many were on at the start?`,'Initially on',a,
            b%2?`Undo one unmatched flip. ${n} − ${final}`:`All flips undo in pairs. Keep the final count`,sequence('Undo the same flips in reverse.',['Start','?'],['Flips',b],['End',final+' on']));
        }),
      lesson('Pair the number cards',
        'A pair sums to an odd number only when its cards have different parity. Two odd cards or two even cards give an even total. Count each unordered pair only once.',
        k=>`${k} odd cards and 4 even cards make ${k} × 4 = ${4*k} pairs with an odd total.`,
        (int,j)=>{
          const a=int(3,13),b=int(4,16),all=(a+b)*(a+b-1)/2;
          const view=table('Choose distinct cards. Reversing a pair does not add a new one.',['Odd cards','Even cards'],[a,b]);
          if(!j)return result(`A deck has ${a} odd cards and ${b} even cards. How many distinct pairs of cards have an odd total?`,'Pairs',a*b,
            `Match each odd card with any even card. ${a} × ${b}`,view);
          if(j===1)return result(`With ${a} odd cards and ${b} even cards, how many unordered pairs sum to an even number?`,'Pairs',all-a*b,
            `Two odds or two evens work. Every pair is counted twice before halving. (${a} × ${a-1} + ${b} × ${b-1}) ÷ 2`,view);
          return result(`A deck contains ${a} odd cards and ${b} even cards. Use each card at most once. How many odd-sum pairs can you make at the same time?`,'Pairs',min(a,b),
            `Use one of each type per pair. The smaller pile limits you to`,view);
        },'Cards are individually marked. The order within a pair does not matter.'),
      lesson('Overlap two switches',
        'Two switches cover different stretches of a lamp strip. A lamp in both stretches flips twice. Subtract both copies of the overlap when counting lamps that flip exactly once.',
        k=>`Runs of 7 and 8 lamps share ${k} lamps. From dark, the lit count is 7 + 8 − 2 × ${k} = ${15-2*k}.`,
        (int,j)=>{
          const a=int(11,21),b=int(11,24),c=int(2,10),n=a+b+int(2,19),lit=a+b-2*c;
          const detail=`Two switches flip groups of ${a} and ${b} lamps with ${c} shared. `;
          if(!j)return result(detail+'All start off. Press each switch once. How many light up?','Lit lamps',lit,
            `Omit both copies of the shared lamps. ${a} + ${b} − 2 × ${c}`,sharedSpan(a,b,c));
          if(j===1)return result(detail+`Start with all ${n} lamps on and press each switch once. How many remain on?`,'Lamps on',n-lit,
            `Only ${lit} lamps change once. ${n} − ${lit}`,sharedSpan(a,b,c));
          return result(`Groups of ${a} and ${b} lamps start off. Flip each group once. Exactly ${lit} lamps end on. How many belong to both groups?`,'Shared lamps',c,
            `Each shared lamp reduces the final count by two. (${a} + ${b} − ${lit}) ÷ 2`,table('Shared lamps are dark after the two flips.',['First','Second','End on'],[a,b,lit]));
        }),
      lesson('Walk the checker strip',
        'Each step to an adjacent square changes color. After a fixed number of steps, possible finishes are spaced two squares apart. Count the first possible finish as well as each gap.',
        k=>`After ${k} left or right steps from the middle, possible finishes run from ${k} left to ${k} right in jumps of two. There are ${k+1} possible finishes.`,
        (int,j)=>{
          const n=int(4,24),r=int(1,n-1),d=n-2*min(r,n-r);
          const v=rule('Each extra step changes the color under the checker.','Left','Right',n+' steps','Start at zero');
          if(!j)return result(`On an endless line, start at zero and take exactly ${n} steps of one square left or right. How many different finishing squares are possible?`,'Squares',n+1,
            `The span is ${2*n} in jumps of two. Include both ends. ${2*n} ÷ 2 + 1`,v);
          if(j===1)return result(`Start at zero on an endless line. Take exactly ${n} steps left or right, one square each. How many possible finishes are at zero or to its right?`,'Squares',floor(n/2)+1,
            `Start from ${n} right and move back by twos until the next step would pass zero. Count the positions`,v);
          return result(`From zero on an endless line, take ${n} one-square steps left or right to finish at position ${d}. Right is positive. How many steps were leftward?`,'Leftward steps',(n-d)/2,
            `Replacing a right step with a left step removes two squares of progress. (${n} − ${d}) ÷ 2`,rule('A left replaces a right and moves the finish back twice.','Start',d+' right',n+' steps','? left'));
        }),
      lesson('Cross the light wall',
        'Every selected row and column flips once. At crossings the lamps return to the starting state. Count selected rows outside selected columns, then selected columns outside selected rows.',
        k=>`On a 6 by 6 wall, one row and ${k} columns flip. Starting dark, the count is (6 − ${k}) + 5 × ${k} = ${6+4*k}.`,
        (int,j)=>{
          const w=int(7,17),h=int(6,13),r=int(1,h-1),c=int(1,w-1),lit=(w-c)*r+(h-r)*c,v=crossBoard(w,h,r,c);
          const p=`On a wall ${w} lamps wide and ${h} high, flip ${units(r,'row')} and ${units(c,'column')} once each. `;
          if(!j)return result(p+'How many lamps are flipped twice?','Crossings',r*c,
            `Every selected row meets each selected column. ${r} × ${c}`,v);
          if(j===1)return result(p+'All lamps start off. How many finish on?','Lamps on',lit,
            `Count the parts outside the crossings. ${r} × ${w-c} + ${c} × ${h-r}`,v);
          return result(p+'All lamps start on. How many finish on?','Lamps on',w*h-lit,
            `Crossings and untouched cells stay on. ${r} × ${c} + ${w-c} × ${h-r}`,v);
        }),
      lesson('Even out the teams',
        'Move a badge from one odd pile to another. Both piles become even. To make every pile even, pair up the odd piles. One transfer fixes at most two.',
        k=>`${2*k} teams have odd piles. Pair them up. One move per pair gives ${2*k} ÷ 2 = ${k} transfers.`,
        (int,j)=>{
          const n=int(4,22),p=int(1,n-1),even=int(6,25);
          if(!j)return result(`${2*n} teams have odd badge counts. All others have even counts. Move one badge at a time between teams. Fewest transfers to make every count even?`,'Transfers',n,
            `Pair the odd teams. ${2*n} ÷ 2`,cards(2*n+' odd','Pairs','? moves','Each move can pair up two odd piles.'));
          if(j===1)return result(`Of ${2*n+even} teams, ${even} have even badge counts. One transfer moves a badge between teams. Fewest transfers to make every team even?`,'Transfers',n,
            `Find odd teams, then halve. (${2*n+even} − ${even}) ÷ 2`,tally('Work with the odd teams only.',[['Teams',2*n+even],['Even',even],['Odd','?']]));
          return result(`Start with ${2*n} odd badge piles. Make ${units(p,'transfer')}, each moving one badge between two odd piles. How many odd piles remain?`,'Odd piles',2*(n-p),
            `Each transfer fixes two odd piles. ${2*n} − 2 × ${p}`,sequence('Each transfer pairs two odd piles.',['Odd piles',2*n],['Transfers',p],['Odd left','?']));
        })
    ]
  };


  function mosaic(s){
    const [a,b,c]=this.data;
    for(let i=0;i<4;i++){
      const x=(i%2-1)*1.5+.04,y=(floor(i/2)-1)*1.5+.04;
      for(let t=0;t<2;t++){
        const p=t?[[x+1.4,y+1.4],[x+1.4,y+.045],[x+.045,y+1.4]]:[[x,y],[x+1.35,y],[x,y+1.35]];
        s.polygon(p.map(([x,y])=>[x,y,.25]),{color:s.colors[t?'teal':'amber']});
        for(let k=0;k<3;k++){
          const one=p[k],two=p[(k+1)%3];
          s.polygon([[...one,0],[...two,0],[...two,.25],[...one,.25]],{color:s.colors[t?'blue':'slate']});
        }
      }
    }
    cap(s,a,b,c);
  }
  const shards=(a,b,c)=>solid('Sample section','Two triangles meet at a diagonal to make each square.',mosaic,[a,b,c],{pitch:.8});
  function runTiles(size,joint,width){
    return board('Only the interior seams need grout.',112,
      seq(4,i=>rect(23+i*72,24,61,51,i%2?'cyan':'violet')),
      text(60,94,size),text(257,94,joint),text(162,10,width));
  }
  function halo(s){
    function hex(x,y,r,c){
      const ps=seq(6,i=>[x+r*cos(tau*i/6),y+r*sin(tau*i/6)]);
      s.polygon(ps.map(p=>[...p,.22]),{color:s.colors[c]});
      for(let i=0;i<6;i++){
        const a=ps[i],b=ps[(i+1)%6];
        s.polygon([[...a,0],[...b,0],[...b,.22],[...a,.22]],{color:s.colors.slate});
      }
    }
    hex(0,0,.64,'amber');
    for(let i=0;i<6;i++){
      const a=tau*(i+.5)/6;
      hex(1.18*cos(a),1.18*sin(a),.64,i%2?'teal':'blue');
    }
    cap(s,'Core','Ring',this.data);
  }
  const hexagon=n=>solid('First ring','Six neighbors surround the central hexagon.',halo,n,{pitch:.92});
  routes.mosaics={
    name:'Mosaics',
    brief:'Build a tiled star map for the observatory. Choose the color mix, allow for seams and grow a ring of hexagons.',
    goal:'Count pieces by grouping, repeated area and ring size.',
    lessons:[
      lesson('Pair the triangles',
        'Two equal right triangles can make a square along a diagonal. Count the square positions across and down, then use two triangles for each position.',
        k=>`A row of ${k+1} squares needs ${k+1} pairs. Triangle count is 2 × ${k+1} = ${2*k+2}.`,
        (int,j)=>{
          const w=int(3,15),h=int(4,12),n=w*h;
          if(!j)return result(`Each square uses two triangular pieces. How many triangles make ${n} squares?`,'Triangles',2*n,
            `Use one pair per square. 2 × ${n}`,shards('Pair','Square',n+' squares'));
          if(j===1)return result(`A mosaic is ${w} squares across and ${h} down. Each square uses two triangles. How many triangles do you need?`,'Triangles',2*n,
            `The grid holds ${n} squares. 2 × ${w} × ${h}`,shards(w+' wide',h+' high','? pieces'));
          return result(`Use all ${2*n} triangles in a panel ${w} squares wide. Each square needs two triangles. How many complete rows does the panel have?`,'Rows',h,
            `There are ${2*w} triangles per row. ${2*n} ÷ (2 × ${w})`,shards(w+' wide','? rows',2*n+' tiles'));
        }),
      lesson('Keep the color mix',
        'Count the pieces of each color in a single group. Divide by the size of a group to count complete groups. Then scale the count for either color.',
        k=>`Use 2 blue tiles with 3 gold in each group. For ${5*k} tiles, there are ${k} groups and ${2*k} blue tiles.`,
        (int,j)=>{
          const a=int(2,6),b=int(3,8),n=int(4,19),size=a+b;
          const v=table('The same two color counts repeat in every group.',['Group','Blue','Gold'],['One',a,b],['All',j===1?a*n:'?',j===2?b*n:'?']);
          if(!j)return result(`Each group uses ${a} blue and ${b} gold tiles. A panel uses ${size*n} tiles in complete groups. How many are blue?`,'Blue tiles',a*n,
            `There are ${size*n} ÷ ${size} = ${n} groups. ${a} × ${n}`,v);
          if(j===1)return result(`Use ${a} blue with ${b} gold in every group. You used ${a*n} blue in full groups. How many gold tiles went with them?`,'Gold tiles',b*n,
            `The blues fill ${n} groups. ${n} × ${b}`,v);
          return result(`Group ${a} blue with ${b} gold tiles. You have ${b*n} gold tiles and ${a*n+int(2,8)} blue tiles. How many tiles fit into complete groups?`,'Tiles in groups',size*n,
            `Gold limits the panel to ${n} groups. Each needs ${size} tiles. ${n} × ${size}`,v);
        }),
      lesson('Leave a joint',
        'Grout fills the space between neighboring tiles. There is one fewer joint than tiles along a row. Add widths in the same units and leave the outside edges bare.',
        k=>`${k+1} tiles of 20 mm need ${k} joints of 2 mm. Total width is ${20*(k+1)} + ${2*k} = ${22*k+20} mm.`,
        (int,j)=>{
          const w=int(15,48),g=int(1,8),n=int(5,24),l=w*n+g*(n-1);
          if(!j)return result(`A row has ${n} tiles each ${w} mm wide with ${g} mm joints between neighbors. How wide is the row?`,'Width (mm)',l,
            `Add ${n-1} joints to the tile widths. ${n} × ${w} + ${n-1} × ${g}`,runTiles(w+' mm tile',g+' mm joint','? span'));
          if(j===1)return result(`A ${l} mm row has ${n} tiles of ${w} mm and equal joints only between tiles. How wide is one joint?`,'Joint (mm)',g,
            `Divide unused width among ${n-1} gaps. (${l} − ${n} × ${w}) ÷ ${n-1}`,runTiles(w+' mm tile','? joint',l+' mm total'));
          const a=int(9,17),b=int(4,8);
          return result(`A panel has ${a} columns and ${b} rows of tiles with ${w} mm sides. Interior joints are ${g} mm wide. How many millimeters wider than tall is the panel?`,'Difference (mm)',(a-b)*(w+g),
            `Each extra column adds a tile and a joint. (${a} − ${b}) × (${w} + ${g})`,runTiles(w+' mm tile',g+' mm joint',a+' by '+b+' tiles'));
        }),
      lesson('Change the tile size',
        'A square tile can be replaced by a grid of smaller squares. Count the small tiles on one side and square that count. Leave no gaps in this design.',
        k=>`If ${k} smaller tiles fit along one edge, each large tile becomes ${k} × ${k} = ${k*k} smaller tiles.`,
        (int,j)=>{
          const n=int(2,9),d=int(2,8),k=int(4,18),a=n*d;
          const v=board('Match the small tile to the edge of the large square.',132,
            rect(34,11,109,109,'cyan'),rect(34,11,109/n,109/n,'amber',.59),
            text(227,92,a+' cm outer edge'),text(227,45,j===2?'? cm inside':d+' cm inside','amber'));
          if(!j)return result(`Replace one square tile of side ${a} cm with gapless squares of side ${d} cm. How many small tiles fit?`,'Tiles',n*n,
            `Fit ${a} ÷ ${d} = ${n} along each edge. ${n} × ${n}`,v);
          if(j===1)return result(`Replace ${k} square tiles of side ${a} cm with smaller squares of side ${d} cm. With no gaps, how many small squares cover the same area?`,'Small tiles',k*n*n,
            `Each large square takes ${n} rows of ${n}. ${k} × ${n} × ${n}`,v);
          return result(`A large tile with ${a} cm sides is covered by a square grid of ${n*n} identical small squares without gaps. What is the small side length?`,'Side (cm)',d,
            `${n} × ${n} gives the tile count. Each row has ${n} tiles. ${a} ÷ ${n}`,v);
        }),
      lesson('Count the fragments',
        'A whole tile disappears from your count when you replace it with fragments. If it turns into several pieces, the net gain in pieces is one less than that piece count.',
        k=>`Break ${k} tiles into 4 pieces each. The count increases by ${k} × (4 − 1) = ${3*k}.`,
        (int,j)=>{
          const n=int(36,80),a=int(4,18),p=int(3,10),end=n+a*(p-1);
          const v=sequence('The old tiles leave the count as the fragments enter.',['Start',n],['Split',j===1?'?':a],['End',j===0?'?':end]);
          if(!j)return result(`Start with ${n} tiles. Break ${a} of them into ${p} pieces each. Counting whole tiles and fragments, how many pieces now?`,'Pieces',end,
            `Each broken tile adds ${p-1} pieces net. ${n} + ${a} × ${p-1}`,v);
          if(j===1)return result(`A pile grows from ${n} whole tiles to ${end} pieces by splitting some into ${p} fragments each. How many tiles were split?`,'Tiles split',a,
            `Share the net gain by the increase per tile. (${end} − ${n}) ÷ ${p-1}`,v);
          return result(`Start with ${n} tiles. Break ${a} into an equal number of fragments each. Now there are ${end} pieces. How many fragments came from one broken tile?`,'Fragments',p,
            `Count pieces replacing the ${a} tiles. (${end} − (${n} − ${a})) ÷ ${a}`,v);
        }),
      lesson('Grow a hexagon',
        'Around a center tile, ring one has six tiles. Ring two has twelve. Ring number n adds six groups of n tiles. Count the center separately when summing several rings.',
        k=>`Ring ${k} adds six groups of ${k}. Its own tile count is 6 × ${k} = ${6*k}.`,
        (int,j)=>{
          const n=int(2,11),a=int(1,n-1),all=1+3*n*(n+1),part=all-1-3*a*(a+1);
          if(!j)return result(`Each hexagonal ring adds six groups of its ring number. How many tiles are in ring ${n} alone?`,'Tiles',6*n,
            `Count six equal sections. 6 × ${n}`,hexagon('Ring '+n));
          if(j===1)return result(`Start with a central hexagon. Ring one has six tiles, and each next ring has six more than the preceding ring. How many tiles through ring ${n}, including the center?`,'Tiles',all,
            `Add the center and every complete ring. 1 + ${plus(seq(n,i=>6*(i+1)))}`,hexagon(n+' rings'));
          return result(`Ring number n has six groups of n hexagons. You have completed ring ${a}. How many new tiles extend the design through ring ${n}?`,'New tiles',part,
            `Add only the later rings. ${plus(seq(n-a,i=>6*(i+a+1)))}`,hexagon('To ring '+n));
        })
    ]
  };


  function hinged(s){
    panel(s,-1.85,-1.26,0,3.7,2.5,'blue');
    const [ccw,a,b]=this.data,sign=ccw?1:-1;
    upright(s,[-.4,-.25,.05],1.89,.5,.13,'teal');
    disk(s,-.4,0,.19,.14,.36,'amber');disk(s,1.25,0,.19,.16,.13,'lime');
    const point=t=>[-.4+1.27*cos(t),sign*.96*sin(t),.36];
    for(let i=0;i<10;i++)line(s,point(i*.13),point((i+1)*.13),'ivory',2);
    s.arrow(point(1.3),point(PI/2),{color:s.colors.ivory,head:9});
    cap(s,a,b,ccw?'Left turn':'Right turn');
  }
  const turntable=(ccw,a,b)=>solid('A pivot and a print','Watch how a rightward offset turns up or down.',hinged,[ccw,a,b],{pitch:1.07});
  const flipView=(a,b,c)=>board('A reflected dot lies equally far from the mirror.',106,
    rect(16,11,146,84,'cyan'),rect(162,11,146,84,'violet'),
    seg(162,8,162,99,'amber',2),star(80,44,12,'cyan'),star(244,44,12,'violet'),text(80,78,a),text(244,78,b),text(162,20,c,'amber'));
  function paints(a,b,c){
    const s=279/(a+b-c),x=21+s*(a-c);
    return board('Where the prints overlap, one patch gets two coats.',116,
      rect(21,16,s*a,72,'cyan',.35),rect(x,16,s*b,72,'amber',.36),text(70,103,a+' cm'),text(251,103,b+' cm'),text(x+s*c/2,52,'Overlap'));
  }
  routes.stencils={
    name:'Stencils',
    brief:'Print stars onto a wall. Slide a stencil, turn it at a pin or flip it over a mirror line, then predict the new marks.',
    goal:'Track coordinates through moves and compare the areas of overlapping prints.',
    lessons:[
      lesson('Slide a cutout',
        'A slide changes every horizontal coordinate by the same amount. Moving right adds to x. Moving left subtracts. Vertical movement changes only y.',
        k=>`A dot at x = ${2*k} slides 5 units right. Its new x is ${2*k} + 5 = ${2*k+5}.`,
        (int,j)=>{
          const a=int(6,26),d=int(3,22),y=int(4,21),h=int(3,12);
          if(!j)return result(`A star at x = ${a} slides ${d} units right. What is its new x?`,'New x',a+d,
            `Add the horizontal move. ${a} + ${d}`,rule('Moving right increases the horizontal coordinate.',a,'?',d+' right','Slide'));
          if(j===1)return result(`A mark starts at (${a+d}, ${y}). Slide ${d} left and ${h} up. What is its new x coordinate?`,'New x',a,
            `Only the left shift changes x. ${a+d} − ${d}`,table('Separate the horizontal and vertical changes.',['Axis','Start','Move'],['x',a+d,d+' left'],['y',y,h+' up']));
          return result(`One corner moves from x = ${a} to x = ${a+d}. Another corner starts at x = ${y}. After the same slide, what is its x?`,'Other x',y+d,
            `The slide is ${a+d} − ${a} = ${d} right. Apply it again. ${y} + ${d}`,table('Use the same move on both rows.',['Corner','Start','After'],['A',a,a+d],['B',y,'?']));
        }),
      lesson('Use a mirror line',
        'A vertical mirror keeps the height of a mark. Its x coordinate moves from one side to the other by equal distances. The mirror is halfway between the two x coordinates.',
        k=>`A dot at x = ${k} reflects in x = 8. Travel ${8-k} beyond the line. The reflected x is ${16-k}.`,
        (int,j)=>{
          const a=int(2,15),d=int(2,16),m=a+d,b=m+d;
          if(!j)return result(`Reflect x = ${a} across the vertical line x = ${m}. What x does the image have?`,'Image x',b,
            `The gap is ${d}. Repeat it past the line. ${m} + ${d}`,flipView(a,'?',m));
          if(j===1)return result(`A horizontal mirror takes y = ${b} to y = ${a}. At what y is the mirror?`,'Mirror y',m,
            `Find the midpoint. (${b} + ${a}) ÷ 2`,rule('The mirror height splits the two marks evenly.',a,b,'Mirror height','?'));
          const t=int(2,11);
          return result(`A star at x = ${a} first reflects to ${b}. Move the mirror ${t} units right. Reflect the original star again. What is its new image x?`,'Image x',b+2*t,
            `The mirror and the gap both grow by ${t}. ${b} + 2 × ${t}`,sequence('Shift the mirror, keeping the original star fixed.',['Star',a],['Image',b],['Shift',t+' right']));
        }),
      lesson('Turn on a pin',
        'Take right and up as positive directions. A counterclockwise quarter turn carries a rightward offset upward. A clockwise quarter turn carries it downward. Always add the pin’s own coordinate back.',
        k=>`The pin is at height 8. A point ${k} units right turns a quarter turn counterclockwise. Its new height is 8 + ${k} = ${8+k}.`,
        (int,j)=>{
          const x=int(6,22),y=int(17,34),d=int(2,14),e=int(2,11);
          if(!j)return result(`A pin is at height ${y}. A dot starts ${d} units directly right of the pin. After a counterclockwise quarter turn, what is its height?`,'Height',y+d,
            `A rightward offset becomes upward. ${y} + ${d}`,turntable(true,'Pin '+y,d+' right'));
          if(j===1)return result(`A pin is at (${x}, ${y}). A star at (${x+d}, ${y+e}) turns a quarter turn clockwise about it. What is the star’s new y?`,'New y',y-d,
            `The rightward gap of ${d} becomes a downward gap. ${y} − (${x+d} − ${x})`,turntable(false,'Pin '+y,'x '+(x+d)));
          return result(`A pin is at (${x}, ${y}). After a quarter turn counterclockwise, a dot ends at height ${y+d}. What was its original x?`,'Start x',x+d,
            `The upward gap of ${d} was the rightward gap. ${x} + (${y+d} − ${y})`,turntable(true,'Pin x '+x,'y '+(y+d)));
        }),
      lesson('Stretch from a pin',
        'A scale factor multiplies the distance from the fixed pin. Measure the original offset, scale it, then add it back to the pin. Divide the offset to undo the stretch.',
        k=>`A dot at ${k+5} is ${k} units right of pin 5. A scale factor of 3 puts the dot at 5 + 3 × ${k} = ${5+3*k}.`,
        (int,j)=>{
          const x=int(3,19),d=int(3,23),k=int(2,9),a=x+d,b=x+k*d;
          if(!j)return result(`A dot is ${d} units right of the fixed pin. Scale its stencil by a factor of ${k}. How far from the pin is it now?`,'Distance',d*k,
            `Scale the distance. ${d} × ${k}`,rule('Keep the pin fixed.','Pin','Dot',d+' units',k+' times'));
          if(j===1)return result(`A pin sits at x = ${x}. A dot at ${a} is scaled about that pin by a factor of ${k}. What is its new x?`,'New x',b,
            `Scale only the offset. ${x} + ${k} × (${a} − ${x})`,sequence('Measure from the pin before scaling.',['Pin',x],['Dot',a],['Scale',k]));
          return result(`A scale factor of ${k} about pin x = ${x} moves a dot to x = ${b}. Where did the dot start?`,'Original x',a,
            `Divide the final offset before adding the pin. ${x} + (${b} − ${x}) ÷ ${k}`,sequence('Work back from the final offset.',['Pin',x],['Image',b],['Scale',k]));
        }),
      lesson('Change the move order',
        'A reflection reverses a horizontal slide across a vertical mirror. Sliding before a flip has the opposite effect to sliding afterward. Carry the new coordinate into each step.',
        k=>`Start at 1. Slide ${k} right to ${k+1} and reflect in x = 10. The image is 20 − ${k+1} = ${19-k}.`,
        (int,j)=>{
          const x=int(2,13),m=int(24,40),d=int(2,10),image=2*m-x;
          if(!j)return result(`Start at x = ${x}, slide ${d} right, then reflect in x = ${m}. What is the final x?`,'Final x',image-d,
            `After sliding, x is ${x+d}. Reflect it. 2 × ${m} − ${x+d}`,sequence('Slide first and reflect the result.',['Start',x],['Slide',d+' right'],['Mirror',m]));
          if(j===1)return result(`Start at x = ${x}, reflect in x = ${m}, then slide ${d} right. What is the final x?`,'Final x',image+d,
            `The reflection gives ${image}. Add the shift. ${image} + ${d}`,sequence('Reflect first and slide the result.',['Start',x],['Mirror',m],['Slide',d+' right']));
          return result(`Starting at x = ${x}, combine a slide ${d} right and a reflection in x = ${m}. How far apart are the two possible final positions if you reverse the order?`,'Distance',2*d,
            `Sliding first ends at ${image-d}. Reflecting first ends at ${image+d}. ${image+d} − ${image-d}`,table('Use each move once in both orders.',['Move','First plan','Second plan'],['Slide',d+' right','After'],['Mirror','After','At '+m]));
        }),
      lesson('Overlap two prints',
        'Count a shared patch only once when measuring all painted area. For the area that gets exactly one coat, remove the shared part from each print.',
        k=>`Two prints have areas 16 and 13 cm². Their overlap is ${k} cm². Together they paint 16 + 13 − ${k} = ${29-k} cm².`,
        (int,j)=>{
          const a=int(11,22),b=int(13,27),c=int(2,10),h=int(4,17),v=paints(a,b,c);
          const p=`Two prints ${a} cm and ${b} cm wide both stand ${h} cm tall. They overlap by ${c} cm across their full height. `;
          if(!j)return result(p+'How many square centimeters get two coats?','Overlap (cm²)',h*c,
            `Use the shared width. ${c} × ${h}`,v);
          if(j===1)return result(p+'What area gets any paint?','Painted (cm²)',(a+b-c)*h,
            `Count the overlap once. (${a} + ${b} − ${c}) × ${h}`,v);
          return result(p+'What area gets exactly one coat?','One coat (cm²)',(a+b-2*c)*h,
            `Remove the shared strip from each print. (${a} − ${c} + ${b} − ${c}) × ${h}`,v);
        })
    ]
  };


  const channelRule='In this toy mixer each red, green or blue channel runs from 0 to 100.';
  function sliders(s){
    const c=['x','y','z'];
    panel(s,-2,-.86,0,4,1.72,'slate');
    for(const [i,n] of this.data.entries()){
      const x=(i-1)*1.22,z=n*.024;
      upright(s,[x-.36,-.42,.05],.72,.84,z,c[i]);
      line(s,[x,.46,.04],[x,.46,2.5],'muted',2);
      line(s,[x-.34,.46,2.5],[x+.34,.46,2.5],c[i],3);
      label(s,[x,-.19,z+.15],'RGB'[i]+' '+n,'text',-14,-7);
    }
  }
  const banks=(r,g,b)=>solid('Light levels','The three columns show the starting channel levels.',sliders,[r,g,b],{yaw:-1.36,pitch:.38});
  function filterView(s){
    const [input,keep,exit]=this.data;
    panel(s,-2,-1,0,4,2,'slate');
    const single=keep==='One half';
    for(const [i,x] of (single?[0]:[-.65,.65]).entries()){
      upright(s,[x,-.71,0],.06,1.42,1.34,i?'blue':'teal');
      for(const y of [-.71,.7])upright(s,[x,y,0],.08,.08,1.5,'ivory');
    }
    for(const x of (single?[-1.22,.45]:[-1.8,-.51,.8])){
      const color=s.colors.amber;
      s.arrow([x,-.23,.69],[x+.8,-.23,.69],{color,head:7});
    }
    cap(s,input,exit,keep);
  }
  const filters=(a,b,c)=>solid('Filter rack','Each active filter acts on the light that reaches it.',filterView,[a,b,c]);
  const mixInfo=(x,a,y,b)=>table('Each measure contributes its own reading.',['Light','Level','Measures'],['A',x,a],['B',y,b]);
  routes.colour={
    name:'Color mixer',
    brief:'Set the lights for a festival stage. Chase a perfect gray, match a glowing sign and slide a color toward white.',
    goal:'Track numbers on simplified color sliders, including limits, blends and filters.',
    lessons:[
      lesson('Use the slider scale',
        'Follow each channel separately. Adding light raises its reading up to the top of the scale. The portion beyond the limit cannot be displayed.',
        k=>`A slider starts at ${10*k}. Raise it by 8 to reach ${10*k+8}.`,
        (int,j)=>{
          const a=int(12,58),b=int(5,39),d=int(4,31);
          if(!j)return result(`Red is at ${a}. Raise it by ${b} without changing the other sliders. What is the new red level?`,'Red level',a+b,
            `The total fits the scale. ${a} + ${b}`,rule('Start at the current level and move right.',a,'?',b+' higher','Red'));
          if(j===1)return result(`Blue starts at ${a} on a scale ending at 100. How many more units can it show?`,'Extra units',100-a,
            `Find the room left. 100 − ${a}`,rule('Measure the unused part of the slider.',a,100,'Blue','? left'));
          return result(`Green starts at ${a}. Try adding ${100-a+d} units. The slider stops at 100. How many units of the request are lost?`,'Units lost',d,
            `Take the requested value above the limit. ${a} + ${100-a+d} − 100`,sequence('Only the part above the limit is lost.',['Green',a],['Add',100-a+d],['Limit',100]));
        },channelRule),
      lesson('Match a neutral gray',
        'Equal red, green and blue readings make gray in our mixer. If you can only raise sliders, bring the two lower ones up to the highest level. To lower only, match the lowest.',
        k=>`At red 10, green 20 and blue ${20+5*k}, gray by raising only needs red to rise by ${10+5*k} and green by ${5*k}. Total rise is ${10+10*k}.`,
        (int,j)=>{
          const r=int(12,49),g=int(16,65),b=int(37,80),hi=max(r,g,b),lo=min(r,g,b),v=banks(r,g,b);
          if(!j){
            const t=int(66,98);
            return result(`Red is ${r}. Green and blue both read ${t}. By how many units must red rise to match that gray?`,'Red increase',t-r,
              `Bring red to the other channels. ${t} − ${r}`,banks(r,t,t));
          }
          const p=`Red, green and blue read ${r}, ${g}, ${b}. `;
          if(j===1)return result(p+'Make gray by raising sliders only. What is the smallest total increase?','Total increase',3*hi-r-g-b,
            `Match the highest level, ${hi}. (${hi} − ${r}) + (${hi} − ${g}) + (${hi} − ${b})`,v);
          return result(p+'Make gray by lowering sliders only. What is the smallest total decrease?','Total decrease',r+g+b-3*lo,
            `Match the lowest level, ${lo}. (${r} − ${lo}) + (${g} − ${lo}) + (${b} − ${lo})`,v);
        },channelRule),
      lesson('Complete the light',
        'A complement in this mixer brings each matching pair of channels to exactly 100. A strong red needs little more red, while a weak blue needs a larger boost.',
        k=>`An original red level of ${k*12} needs 100 − ${k*12} = ${100-k*12} red in its partner.`,
        (int,j)=>{
          const r=int(10,94),g=int(5,48),b=int(50,97),p=`A swatch reads red ${r}, green ${g}, blue ${b}. `,v=banks(r,g,b);
          if(!j)return result(p+'Give each channel a partner to total 100. What is the partner’s green level?','Partner green',100-g,
            `Use just green. 100 − ${g}`,v);
          if(j===1)return result(p+'Each channel must reach 100 with its partner. What is the sum of the partner’s three readings?','Total',300-r-g-b,
            `Three full channels total 300. Subtract the first readings. 300 − (${r} + ${g} + ${b})`,v);
          return result(p+'Each channel needs a partner to total 100. How much higher is the partner’s green than its blue?','Gap',b-g,
            `Green needs ${100-g} and blue needs ${100-b}. ${100-g} − ${100-b}`,v);
        },channelRule),
      lesson('Blend by measures',
        'For a blend, average one channel at a time. Multiply each reading by its number of measures and divide the total contribution by the total number of measures.',
        k=>`Two equal measures have blue readings 10 and ${10*k}. The blend is (10 + ${10*k}) ÷ 2 = ${5+5*k}.`,
        (int,j)=>{
          const a=int(8,37),d=int(2,10),n=int(2,5),b=a+(n+1)*d;
          if(!j)return result(`Blend equal measures with red readings ${a} and ${b}. What is the average red reading?`,'Red level',(a+b)/2,
            `Share the combined contribution equally. (${a} + ${b}) ÷ 2`,mixInfo(a,'One',b,'One'));
          if(j===1)return result(`Blend ${n} measures of blue at ${a} with one measure at ${b}. What is the average blue level?`,'Blue level',a+d,
            `Use all ${n+1} equal measures. (${n} × ${a} + ${b}) ÷ ${n+1}`,mixInfo(a,n,b,'One'));
          return result(`Blend ${n} measures at green ${a} with one unknown measure. The average is ${a+d}. What green reading did the unknown measure have?`,'Missing green',b,
            `Recover the total then subtract the known part. ${n+1} × ${a+d} − ${n} × ${a}`,mixInfo(a,n,'?','One'));
        },channelRule),
      lesson('Tint and shade',
        'A tint moves a channel toward 100. A shade moves it toward zero. Move the chosen fraction of the gap to the destination, starting at the original level.',
        k=>`Blue starts at ${k*20}. The gap to white is ${100-k*20}. A half tint gives ${k*20} + ${50-k*10} = ${50+k*10}.`,
        (int,j)=>{
          const a=int(11,91),b=int(10,45)*2,c=int(8,46)*2;
          if(!j)return result(`Move a red level of ${a} halfway toward white at 100. What red level results?`,'Tinted red',(100+a)/2,
            `Travel half the gap. ${a} + (100 − ${a}) ÷ 2`,rule('A tint moves toward white.',a,100,'Halfway','? red'));
          if(j===1)return result(`Move a green level of ${b} one quarter of the way toward black at zero. What reading remains?`,'Shaded green',b*3/4,
            `Keep three quarters of the start. ${b} × 3 ÷ 4`,rule('A shade moves toward black.','Black',b,'Quarter toward black','? green'));
          return result(`Moving blue halfway toward white at 100 gives ${50+c/2}. What was the original blue level?`,'Original blue',c,
            `The two endpoints sum to twice their midpoint. 2 × ${50+c/2} − 100`,rule('The new reading lies at the midpoint.','?',100,'Halfway',50+c/2));
        },channelRule),
      lesson('Pass through filters',
        'A filter passes a fraction of the light arriving at it. For two filters, apply the second fraction to what survived the first. To reverse a filter, divide by its passing fraction.',
        k=>`Start at ${20*k} units. Keep half, then half again. The final reading is ${20*k} ÷ 2 ÷ 2 = ${5*k}.`,
        (int,j)=>{
          const n=int(11,96),k=int(4,23),a=int(4,19)*4;
          if(!j)return result(`A toy filter lets half the light through. With ${n} units entering, what reading leaves?`,'Level',n/2,
            `Keep one half. ${n} ÷ 2`,filters(n+' in','One half','? out'));
          if(j===1)return result(`A beam starts at ${a} units. The first filter passes half. The second passes one quarter of what reaches it. What level comes out?`,'Level',a/8,
            `First keep ${a/2}, then divide that by four. ${a} ÷ 2 ÷ 4`,filters(a+' in','Half, ¼','? out'));
          return result(`Two toy filters each pass half of what enters. The light leaves at ${k} units. What reading entered the first filter?`,'Start level',k*4,
            `Undo each halving. ${k} × 2 × 2`,filters('? in','Two halves',k+' out'));
        },channelRule)
    ]
  };


  function strip(s){
    const [a,b,c]=this.data;
    panel(s,-2,-.88,0,4,1.76,'slate');
    for(let i=0;i<4;i++){
      const x=-1.94+i*.99;
      upright(s,[x,-.57,.02],.89,1.12,.06,'blue');
      disk(s,x+.2+i*.14,-.12+.3*sin(i*PI/3),.08,.14,.05,'amber',12);
      for(const sign of [-1,1])for(let k=0;k<3;k++)upright(s,[x+.06+k*.31,.69*sign-.047,.04],.12,.094,.08,'ivory');
    }
    cap(s,a,b,c);
  }
  const frameStrip=(a,b,c)=>solid('Film detail','Each frame holds one pose of the moving dot.',strip,[a,b,c],{pitch:1.04});
  function fly(from,to,amount,curve=false){
    return board(curve?'Equal time steps make growing gaps.':'Equal time steps make equal gaps.',105,
      arrow(27,39,298,39,'muted'),seq(5,i=>star(32+254*(curve?i*i/16:i/4),39,i===0||i===4?8:5,i===0||i===4?'amber':'cyan')),
      text(42,16,from),text(280,16,to),text(162,81,amount));
  }
  function ping(n,query){
    return board('Each turning pose is shown only once before reversing.',116,
      arrow(32,76,290,76),arrow(290,33,32,33,'amber'),mark(32,76),mark(290,33,'amber'),
      text(162,97,n+' distinct poses'),text(162,53,query));
  }
  function cometLaunch(k,duration,step){
    const width=270/(step*(k-1)+duration),h=99/k;
    return board('Each new comet starts a little later than the previous one.',132,
      seq(k,i=>rect(27+width*step*i,9+(k-1-i)*h,width*duration,h*.7,i%2?'amber':'cyan',.45)),
      text(162,118,k+' comets · '+duration+' s each'));
  }
  routes.animation={
    name:'Animation',
    brief:'Animate a bouncing star and a comet parade. Place key poses, play loops and compare a steady glide with a speeding ball.',
    goal:'Connect frames to time and place in-between positions on different motion paths.',
    lessons:[
      lesson('Time a clip',
        'One frame is one picture shown for a short interval. Multiply the number of seconds by frames per second to count displayed frames. Divide to recover duration.',
        k=>`A clip shows 12 frames per second for ${k} seconds. It uses 12 × ${k} = ${12*k} frames.`,
        (int,j)=>{
          const fps=int(10,30),t=int(3,17),m=int(2,7),n=t*fps;
          if(!j)return result(`A clip runs for ${t} seconds at ${fps} frames per second. How many frames are shown?`,'Frames',n,
            `Use the frame count for each second. ${t} × ${fps}`,frameStrip(t+' s',fps+' fps','? frames'));
          if(j===1)return result(`A clip has ${n} frames. Played at ${fps} frames per second, how many seconds does it last?`,'Seconds',t,
            `Divide the frame count by the rate. ${n} ÷ ${fps}`,frameStrip(n+' frames',fps+' fps','? s'));
          return result(`Join a clip of ${n} frames to one of ${fps*m} frames. Together they fill ${t+m} seconds at a steady rate. How many frames per second?`,'Frame rate',fps,
            `Share all frames over the full duration. (${n} + ${fps*m}) ÷ ${t+m}`,frameStrip(n+' frames',fps*m+' more',t+m+' s'));
        }),
      lesson('Space the key poses',
        'Key poses are the drawings you place first. A row of key poses has one fewer gap than poses. Count in-between drawings inside each gap. Count each key pose just once.',
        k=>`${k+1} key poses have ${k} gaps. Two extra drawings in each give ${k+1} + 2 × ${k} = ${3*k+1} frames.`,
        (int,j)=>{
          const a=int(1,21),n=int(4,16),b=int(2,12),total=n+(n-1)*b;
          if(!j)return result(`Key drawings sit on frames ${a} and ${a+n}. How many frames lie strictly between them?`,'In-betweens',n-1,
            `Exclude the endpoint drawings. ${a+n} − ${a} − 1`,rule('Keep only the frames inside the gap.',a,a+n,'Key poses','? between'));
          if(j===1)return result(`A sequence has ${n} key poses and ${b} extra drawings between each neighboring pair. How many frames are there altogether?`,'Frames',total,
            `The ${n} key poses create ${n-1} gaps. ${n} + ${n-1} × ${b}`,frameStrip(n+' keys',b+' extra','? frames'));
          return result(`A clip has ${total} drawings including ${n} key poses. Every gap between key poses has the same number of extra drawings. How many extra drawings per gap?`,'Per gap',b,
            `Exclude the key poses before dividing. (${total} − ${n}) ÷ ${n-1}`,frameStrip(total+' total',n+' keys','? in gap'));
        }),
      lesson('Glide at a steady pace',
        'For an even glide, divide the change in position by the number of frame steps. Multiply that step size by the number of elapsed steps, then add the starting position.',
        k=>`From x = 3 to x = 23 over four steps, the change is 5 per step. After ${k} steps, x = 3 + ${k} × 5 = ${3+5*k}.`,
        (int,j)=>{
          const a=int(4,20),n=int(7,21),speed=int(2,16),x=a+n*speed,t=int(2,n-1),p=a+t*speed;
          if(!j)return result(`A star glides evenly from x = ${a} to x = ${x} in ${n} frame steps. How far does it move per step?`,'Step size',speed,
            `Divide the displacement by the steps. (${x} − ${a}) ÷ ${n}`,fly(a,x,n+' steps'));
          if(j===1)return result(`Glide evenly from x = ${a} to x = ${x} over ${n} steps. What is x after ${t} steps?`,'Position',p,
            `Each step adds ${speed}. ${a} + ${t} × ${speed}`,fly(a,x,t+' of '+n+' steps'));
          return result(`Glide evenly from x = ${a} to x = ${x} over ${n} steps. After how many steps do you reach x = ${p}?`,'Steps',t,
            `Find the step size ${speed}, then divide the traveled distance. (${p} − ${a}) ÷ ${speed}`,fly(a,x,'Reach '+p));
        }),
      lesson('Speed up a ball',
        'For this move, the fraction of the path traveled equals the square of the elapsed time fraction. Multiply the full distance by the time fraction twice. This models a start from rest.',
        k=>`A ball moves ${16*k} pixels. At half the time it has traveled one quarter of the path, or ${4*k} pixels.`,
        (int,j)=>{
          const n=int(4,24),w=16*n,p=int(3,12),k=int(4,16);
          if(!j)return result(`A ball speeds up from rest along ${w} pixels. It travels the square of the elapsed time fraction. How many pixels has it moved halfway through the time?`,'Pixels',w/4,
            `Half squared is a quarter. ${w} ÷ 4`,fly('Start',w+' px','Half the time',true));
          if(j===1)return result(`A ball travels ${w} pixels in four seconds. Its distance fraction is the square of its time fraction. How many pixels has it traveled after three seconds?`,'Pixels',9*n,
            `Three quarters squared is nine sixteenths. ${w} × 9 ÷ 16`,fly('Start',w+' px','Three quarters of time',true));
          return result(`A dot moves ${k*p*p} pixels in ${p} seconds. Distance is proportional to time squared. How many pixels does it move during the last second alone?`,'Pixels',k*(2*p-1),
            `At ${p-1} seconds, distance is ${k*p*p} × (${p-1} ÷ ${p})² = ${k*(p-1)**2}. Subtract. ${k*p*p} − ${k*(p-1)**2}`,fly('Start',k*p*p+' px',p+' s in all',true));
        }),
      lesson('Loop a bounce',
        'Play the drawings forward, then back toward the first. Avoid repeating either endpoint. For a complete cycle, add the forward count and the returning interior poses.',
        k=>`With ${k+2} poses, one loop takes ${k+2} forward frames and ${k} returning frames. That makes ${2*k+2} frames.`,
        (int,j)=>{
          const n=int(4,18),k=int(3,9),period=2*(n-1),a=int(1,n-2),steps=k*period+n-1+a;
          if(!j)return result(`A bounce plays ${n} poses forward then backward, without ever repeating a turning pose. How many frame intervals until the start pose returns?`,'Intervals',period,
            `Go ${n-1} intervals out and ${n-1} back. 2 × ${n-1}`,ping(n,'? intervals'));
          if(j===1)return result(`Loop ${n} different poses forward and back. No turning pose repeats immediately. How many frames fill ${k} complete loops, leaving out the next loop’s start?`,'Frames',k*period,
            `One cycle holds ${n} forward and ${n-2} returning frames. ${k} × ${period}`,ping(n,k+' loops'));
          return result(`The bounce goes from pose 1 to ${n}, then back, with no pause at either end. Start at pose 1. Which pose is shown ${steps} frame intervals later?`,'Pose',n-a,
            `Discard ${k} cycles of ${period}. The next ${n-1} steps reach the far end. Return ${units(a,'step')}. ${n} − ${a}`,ping(n,steps+' intervals'));
        }),
      lesson('Stagger the comet parade',
        'When the first comet starts at time zero, the final start follows one gap per additional comet. The sequence ends when the final comet finishes its own travel.',
        k=>`${k+1} comets start 2 seconds apart. Each takes 6 seconds. The parade lasts ${k} × 2 + 6 = ${2*k+6} seconds.`,
        (int,j)=>{
          const n=int(3,10),g=int(2,11),d=int(12,26),end=(n-1)*g+d;
          if(!j)return result(`${n} comets launch ${g} seconds apart, starting at time zero. At what time in seconds does the last launch?`,'Seconds',end-d,
            `Count one gap per comet after the first. ${n-1} × ${g}`,sequence('The first launch needs no waiting time.',['First','Now'],['Comets',n],['Gap',g+' s']));
          if(j===1)return result(`${n} comets start ${g} seconds apart. Each flight lasts ${d} seconds. How many seconds from the first start to the last finish?`,'Seconds',end,
            `The last launch is at ${end-d} seconds. ${n-1} × ${g} + ${d}`,cometLaunch(n,d,g));
          return result(`A parade with ${n} evenly staggered comets lasts ${end} seconds from first launch to last finish. Each flight takes ${d} seconds. How many seconds between launches?`,'Gap (s)',g,
            `Remove the final flight and share the time among ${n-1} gaps. (${end} − ${d}) ÷ ${n-1}`,cometLaunch(n,d,g));
        })
    ]
  };


  function stacks(s){
    const [heights,hide]=this.data;
    const step=4/heights.length,h=min(.76,3.25/max(...heights.filter(Boolean)));
    panel(s,-2,-.85,0,4,1.7,'slate');
    heights.forEach((n,i)=>{
      const x=-2+(i+.5)*step;
      if(n)for(let j=0;j<n;j++)upright(s,[x-h*.48,-h*.48,h*j],h*.96,h*.96,h*.96,(i+j)%2?'teal':'blue');
      if(hide)upright(s,[x-.37,.39,0],.74,.16,.045,'amber');
      label(s,[x,-.17,(n||1)*h+.14],n||'?','text',-5,-7);
    });
  }
  const heights=(values,hide=false)=>solid(hide?'Front view':'Cube stacks',
    hide?'The gold edge marks the hidden side.':values.includes(0)?'A question mark replaces a missing stack.':'Each column shows a stack of cubes.',stacks,[values,hide],{yaw:-1.41,pitch:.29});
  function seamPair(s){
    const [units,joins]=this.data;
    upright(s,[-1.7,-.8,0],1.6,1.6,1.6,'teal');
    upright(s,[.1,-.8,0],1.6,1.6,1.6,'blue');
    for(const x of [-.09,.09])s.polygon([[x,-.8,.03],[x,.8,.03],[x,.8,1.57],[x,-.8,1.57]],{color:s.colors.amber});
    cap(s,units,joins,'One join');
  }
  const joint=(n,k)=>solid('Exploded joint','Each complete joint hides two faces.',seamPair,[n,k],{yaw:-1.06,pitch:.49});
  function shell(s){
    const [edge,t,inner]=this.data,wall=3*t/edge;
    // Lift the lid and slide the front away to reveal the inner void.
    const bar=(x,y,z,a,b,d,c)=>upright(s,[x,y,z],a,b,d,c);
    bar(-1.5,-1.5,0,3,3,wall,'slate');bar(-1.5,-1.5,3.46-wall,3,3,wall,'teal');
    bar(-1.5,1.5-wall,wall,3,wall,3-2*wall,'blue');
    bar(-1.5,-1.5+wall,wall,wall,3-2*wall,3-2*wall,'teal');
    bar(1.5-wall,-1.5+wall,wall,wall,3-2*wall,3-2*wall,'blue');
    bar(-1.5,-2.1,wall,3,wall,3-2*wall,'amber');
    label(s,[-1.35,1.44,3.49],(inner?edge-2*t:edge)+(inner?' inside':' edge'),'text',-12,-6);
    label(s,[1.49,-2.12,1.52],t+' thick','amber',-8,7);
  }
  const hollow=(a,t,inner=false)=>solid('A hollow cube','Separate the front and lid to reveal the gap.',shell,[a,t,inner],{yaw:-1.1,pitch:.45});
  function frame(s){
    const [w,d,h]=this.data,side=h==='? cm'?max(parseInt(w),parseInt(d))*.7:parseInt(h);
    const factor=3.75/max(parseInt(w),parseInt(d),side);
    const a=factor*parseInt(w)/2,b=factor*parseInt(d)/2,c=side*factor;
    for(const x of [-a,a])for(const y of [-b,b]){
      line(s,[x,y,0],[x,y,c],'lime',4);
      for(const z of [0,c]){
        if(x<0)line(s,[x,y,z],[-x,y,z],'cyan',4);
        if(y<0)line(s,[x,y,z],[x,-y,z],'amber',4);
        disk(s,x,y,z-.07,.09,.14,'ivory',7);
      }
    }
    label(s,[0,-b,0],w,'cyan',-14,14);
    label(s,[-a,0,c],d,'amber',-24,-12);
    label(s,[a,-b,c/2],h,'lime',8,-2);
  }
  const wire=(w,d,h)=>solid('Box frame','Parallel edges have the same length.',frame,[w,d,h],{yaw:-1,pitch:.5});
  function plinth(s){
    const [sides,k]=this.data,h=min(.51,2.6/(k+2));
    for(let i=0;i<k+2;i++){
      const tier=max(0,i-k+1),d=3.3*sides[tier]/sides[0];
      upright(s,[-d/2,-d/2,i*h],d,d,h*.95,['blue','teal','amber'][tier]);
    }
    cap(s,...sides.map(n=>n+' wide'));
  }
  const pedestal=(values,k=1)=>solid('Square pedestal','The square layers taper toward the top.',plinth,[values,k]);
  routes.sculpture={
    name:'Sculpture',
    brief:'Construct an exhibition from stackable cubes, hollow blocks and colored rods. See how different sculptures can cast the same silhouette.',
    goal:'Count cubes, joins and exposed faces, then reason about parts hidden by a view.',
    lessons:[
      lesson('Read a row of stacks',
        'Read each stack height as a cube count. Add the counts across the row. For several identical rows, multiply the row total by the number of rows.',
        k=>`Stacks of 3, ${k} and 5 cubes form one row of 3 + ${k} + 5 = ${8+k} cubes.`,
        (int,j)=>{
          const a=int(2,9),b=int(2,9),c=int(1,8),d=int(1,7),n=int(3,9),t=a+b+c+d;
          if(!j)return result(`Measured in cubes, four stacks in one row have heights ${a}, ${b}, ${c} and ${d}. How many cubes are in the row?`,'Cubes',t,
            `Each stack contributes its full height. ${a} + ${b} + ${c} + ${d}`,heights([a,b,c,d]));
          if(j===1)return result(`Four stacks contain ${t} cubes altogether. The first, third and fourth heights are ${a}, ${c} and ${d}. How tall is the second stack?`,'Cubes high',b,
            `Remove the known stacks. ${t} − (${a} + ${c} + ${d})`,heights([a,0,c,d]));
          return result(`An installation has ${n} identical rows. Each row has three stacks with heights of ${a}, ${b} and ${c} measured in cubes. How many cubes altogether?`,'Cubes',n*(a+b+c),
            `Multiply the row total. ${n} × (${a} + ${b} + ${c})`,heights([a,b,c]));
        }),
      lesson('Paint the exposed faces',
        'A single cube has six faces. A join between two cubes hides two faces. Count every unit face without a neighbor, including faces on the bottom.',
        k=>`A chain of ${k+1} cubes has ${k} joins. The exposed count is 6 × ${k+1} − 2 × ${k} = ${4*k+6} faces.`,
        (int,j)=>{
          const n=int(4,18),a=int(3,10),b=int(2,9),joins=a*(b-1)+b*(a-1),area=6*a*b-2*joins;
          if(!j)return result(`Join ${n} cubes in one straight row. Each neighbor pair shares a full face. How many faces remain exposed?`,'Faces',6*n-2*(n-1),
            `The row has ${n-1} joins. 6 × ${n} − 2 × ${n-1}`,joint(n+' cubes','Row'));
          if(j===1)return result(`A sculpture uses ${a*b} cubes with ${joins} full face joins. How many unit faces are exposed?`,'Faces',area,
            `Each join covers one face on each cube. 6 × ${a*b} − 2 × ${joins}`,joint(a*b+' cubes',joins+' joins'));
          return result(`A sculpture has ${a*b} cubes and ${area} exposed unit faces. How many full face joins does it have?`,'Joins',joins,
            `The hidden faces come in pairs. (6 × ${a*b} − ${area}) ÷ 2`,joint(a*b+' cubes','? joins'));
        },'Count the underside too. Every full join hides two unit faces.'),
      lesson('Hollow out a cube',
        'Subtract the volume of the empty center from the solid cube. Each dimension loses one wall thickness at each end. Keep the top and bottom closed.',
        k=>`A cube with edge ${k+2} and unit walls has a hollow middle of edge ${k}. The shell contains ${(k+2)**3} − ${k**3} = ${(k+2)**3-k**3} cubes.`,
        (int,j)=>{
          const n=int(5,17),t=int(2,5),side=n+2*t;
          if(!j)return result(`A closed cube has ${n} unit cubes along each outer edge. Its walls are one cube thick. How many cubes are in the shell?`,'Cubes',n**3-(n-2)**3,
            `The hollow side is ${n-2}. ${n}³ − ${n-2}³`,hollow(n,1));
          if(j===1)return result(`A closed cube has outer edge ${side} and walls ${t} cubes thick. How many unit cubes could fit in its empty center?`,'Empty volume',n**3,
            `The inside edge is ${side} − 2 × ${t} = ${n}. Cube it. ${n}³`,hollow(side,t));
          return result(`The empty middle of a closed cube has edge ${n}. The shell is ${t} cubes thick on every side. How many unit cubes make up the shell?`,'Cubes',side**3-n**3,
            `Add both walls for outer edge ${side}. ${side}³ − ${n}³`,hollow(side,t,true));
        }),
      lesson('Build a wire frame',
        'A rectangular box has four edges in each of three directions. Count all four copies of length, width and height. Pull out the common four before solving for a missing edge.',
        k=>`A wire box ${k} cm by 4 cm by 7 cm needs 4 × (${k} + 4 + 7) = ${4*(k+11)} cm of wire.`,
        (int,j)=>{
          const a=int(7,27),b=int(4,17),h=int(3,14),t=4*(a+b+h);
          if(!j)return result(`A cube frame has ${a} cm on every edge. How many centimeters of wire form its twelve edges?`,'Wire (cm)',12*a,
            `Count all equal edges. 12 × ${a}`,wire(a+' cm',a+' cm',a+' cm'));
          if(j===1)return result(`A box frame measures ${a} cm by ${b} cm by ${h} cm. How much wire makes all its edges once?`,'Wire (cm)',t,
            `Group edges in fours. 4 × (${a} + ${b} + ${h})`,wire(a+' cm',b+' cm',h+' cm'));
          return result(`The twelve edges of a frame total ${t} cm. Its base is ${a} cm by ${b} cm. What is its height?`,'Height (cm)',h,
            `One edge of each kind totals ${t/4} cm. ${t} ÷ 4 − ${a} − ${b}`,wire(a+' cm',b+' cm','? cm'));
        }),
      lesson('Raise the pedestal',
        'A square layer one cube high contains its side length squared. Add each layer separately. Two identical layers contribute twice their individual count.',
        k=>`Layers with sides ${k+2}, ${k+1} and ${k} contain ${(k+2)**2} + ${(k+1)**2} + ${k*k} = ${(k+2)**2+(k+1)**2+k*k} cubes.`,
        (int,j)=>{
          const a=int(12,24),b=int(8,11),c=int(2,7),k=int(2,8),v=pedestal([a,b,c]);
          if(!j)return result(`Three square layers are each one cube tall. The sides are ${a}, ${b} and ${c} cubes. How many cubes make the pedestal?`,'Cubes',a*a+b*b+c*c,
            `Add the square layers. ${a}² + ${b}² + ${c}²`,v);
          if(j===1)return result(`A pedestal has ${k} square base layers of side ${a} cubes. Add a layer of side ${b} and a layer of side ${c}. How many cubes in all?`,'Cubes',k*a*a+b*b+c*c,
            `Repeat only the bottom square. ${k} × ${a}² + ${b}² + ${c}²`,pedestal([a,b,c],k));
          return result(`There are ${a*a+b*b+c*c} cubes in three square layers, each one cube tall. The bottom and middle sides are ${a} and ${b}. How many cubes along the top edge?`,'Edge',c,
            `Remove the lower layers. The top has ${c*c} cubes. Its side is √${c*c}`,tally('The last square gives the missing edge.',[['Total',a*a+b*b+c*c],['Bottom side',a],['Middle side',b],['Top side','?']]));
        }),
      lesson('Look behind the skyline',
        'In the front view, only the tallest stack at each horizontal position matters. One stack can create that height. All the positions behind it may be empty or filled to the same height.',
        k=>`A two-row sculpture shows heights 3 and ${k}. Its fewest cubes are ${3+k}. Filling both rows to those heights gives at most ${6+2*k} cubes.`,
        (int,j)=>{
          const a=int(2,9),b=int(1,9),c=int(2,9),d=int(3,9),row=a+b+c,v=heights([a,b,c],true);
          const p=`The front view shows heights ${a}, ${b} and ${c}. The base is ${d} rows deep. `;
          if(!j)return result(p+'If spaces may be empty, what is the fewest cubes that can make the view?','Minimum',row,
            `One stack at each required height is enough. ${a} + ${b} + ${c}`,v);
          if(j===1)return result(p+'What is the most cubes possible with this view?','Maximum',row*d,
            `Fill every row to the visible heights. ${d} × (${a} + ${b} + ${c})`,v);
          return result(p+'How many cubes could you add to a minimum build before any height must change?','Extra cubes',row*(d-1),
            `Fill the other ${d-1} rows. (${d} − 1) × (${a} + ${b} + ${c})`,v);
        },'Every position can hold an upright stack of cubes or be empty. No floating cubes.')
    ]
  };

})(window);
