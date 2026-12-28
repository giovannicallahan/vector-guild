/* Flat data graphics separate the visual scale from the 3D geography.
   The tabular observations stay present even when SVG is unavailable. */
(function(w){
 'use strict';
 const E=w.MiraLab.esc;
 const num=v=>Number.isFinite(v)?String(+v.toPrecision(4)):'—';
 const label=(x,y,t,a='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'">'+E(t)+'</text>';
 const line=(x,y,x1,y1,c='axis')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x1+'" y2="'+y1+'" class="'+c+'"/>';
 const point=(x,y,aria,r=5)=>'<circle tabindex="0" role="img" aria-label="'+E(aria)+'" cx="'+x+'" cy="'+y+'" r="'+r+'"><title>'+E(aria)+'</title></circle>';
 function tree(g){
   return '<figure class="tree"><figcaption>'+E(g.n)+' observations</figcaption><ul>'+g.nodes.map(n=>'<li><strong>'+E(n.label)+' · '+E(n.count)+'</strong><ul>'+n.children.map(c=>'<li>'+E(c.label)+' · '+E(c.count)+'</li>').join('')+'</ul></li>').join('')+'</ul></figure>';
 }
 function render(g){
   if(g.kind==='tree')return tree(g);
   let graphic='',caption='',xs,ys;
   const isInterval=g.kind==='interval',hist=g.kind==='histogram',box=g.kind==='box',dev=g.kind==='deviation';
   if(g.kind==='paired'){xs=[0,1];ys=g.values.flat();caption=g.unit+' · '+(g.axis||'Physical demand')}
   else if(hist){xs=g.edges;ys=[0,...g.values];caption=g.unit+' by interval'}
   else if(isInterval){xs=[...g.values.flat(),g.target].filter(Number.isFinite);ys=g.values.map((_,i)=>i);caption='Intervals · '+g.unit}
   else if(box){xs=g.summary.sorted;ys=[0,1];caption='Box plot · '+g.unit}
   else if(dev){xs=[...g.values,g.mean];ys=g.values.map((_,i)=>i);caption=(g.reference?'Distance from zero':'Distances from the mean')+' · '+g.unit}
   else{xs=g.x;ys=g.y;caption=g.yLabel+' by '+g.xLabel}
   if(!xs?.length||!ys?.length||![...xs,...ys].every(Number.isFinite))return '<p>Not enough finite observations for a plot. See the table.</p>';
   let lo=Math.min(...xs),hi=Math.max(...xs),bot=Math.min(...ys),top=Math.max(...ys);
   if(lo===hi){lo--;hi++}if(bot===top){bot--;top++}
   // Keep one readable row per observation, including the 18-station report.
   const extra=dev||isInterval?Math.max(0,22*(g.values.length-1)-154):0;
   const X=v=>54+342*(v-lo)/(hi-lo), Y=v=>189+extra-(154+extra)*(v-bot)/(top-bot);
   graphic=line(54,195+extra,396,195+extra)+label(54,217+extra,num(lo))+label(225,217+extra,num((lo+hi)/2))+label(396,217+extra,num(hi));
   if(g.kind==='paired'){
     graphic=line(54,195,396,195)+label(88,217,g.ticks?.[0]||'Low')+label(354,217,g.ticks?.[1]||'High');
     graphic+=[bot,(bot+top)/2,top].map(y=>line(54,Y(y),396,Y(y),'grid')+label(50,Y(y)+4,num(y),'end')).join('');
     g.values.forEach(([a,b],i)=>{
       const name=g.labels[i];
       graphic+=line(88,Y(a),354,Y(b),g.values.length===2&&i?'ref':'band')+
         point(88,Y(a),name+' · '+(g.ticks?.[0]||'Low')+' '+num(a))+point(354,Y(b),name+' · '+(g.ticks?.[1]||'High')+' '+num(b));
     });
     if(g.values.length===2)graphic+=label(220,15,'Solid · '+g.labels[0]+'   /   Dashed · '+g.labels[1]);
   }else if(dev||isInterval){
     const ref=dev?g.mean:g.target;
     if(Number.isFinite(ref))graphic+=line(X(ref),22,X(ref),193+extra,'ref')+label(225,16,(dev&&!g.reference?'Mean ':'Reference ')+num(ref));
     g.values.forEach((v,i)=>{
       const y=Y(top-i),n=g.labels?.[i]||String(i+1);
       graphic+=label(42,y+5,n.length<6?n:i+1,'end');
       if(dev)graphic+=line(X(g.mean),y,X(v),y,'dist')+point(X(v),y,n+' · '+num(v)+', deviation '+num(v-g.mean));
       else graphic+=line(X(v[0]),y,X(v[2]),y,'band')+point(X(v[1]),y,n+' · '+v.map(num).join(', '));
     });
   }else if(box){
     const b=g.summary,mid=106;
     graphic+=line(X(b.lowerWhisker),mid,X(b.upperWhisker),mid,'band');
     for(const v of [b.lowerWhisker,b.upperWhisker])graphic+=line(X(v),mid-16,X(v),mid+16,'band');
     graphic+='<rect x="'+X(b.q1)+'" y="66" width="'+Math.max(1,X(b.q3)-X(b.q1))+'" height="80" rx="2"/>'+line(X(b.median),66,X(b.median),146,'median');
     graphic+=label(225,34,'Middle half · '+num(b.q1)+' to '+num(b.q3));
     b.outliers.forEach(v=>graphic+=point(X(v),mid,'Outside fence · '+num(v)));
   }else{
     graphic+=line(54,27,54,195)+[bot,(bot+top)/2,top].map(y=>line(54,Y(y),396,Y(y),'grid')+label(48,Y(y)+4,num(y),'end')).join('');
     if(hist)g.values.forEach((v,i)=>{
       const aria='From '+num(g.edges[i])+' to '+num(g.edges[i+1])+', '+num(v);
       graphic+='<rect tabindex="0" role="img" aria-label="'+E(aria)+'" x="'+X(xs[i])+'" y="'+Y(v)+'" width="'+(X(xs[i+1])-X(xs[i]))+'" height="'+(Y(0)-Y(v))+'"><title>'+E(aria)+'</title></rect>';
     });
     else{
       if(g.fit?.length===2&&g.fit.every(Number.isFinite))graphic+='<g clip-path="url(#stat-plot-cut)">'+line(54,Y(g.fit[0]+lo*g.fit[1]),396,Y(g.fit[0]+hi*g.fit[1]),'ref')+'</g>';
       if(g.kind==='line')for(let i=1;i<xs.length;i++)graphic+=line(X(xs[i-1]),Y(ys[i-1]),X(xs[i]),Y(ys[i]),'band');
       xs.forEach((x,i)=>graphic+=point(X(x),Y(ys[i]),g.xLabel+' '+num(x)+', '+g.yLabel+' '+num(ys[i]),xs.length>40?2.4:5));
     }
   }
   return '<figure class="plot"><figcaption>'+E(caption)+'</figcaption><svg '+(extra?'class="tall" ':'')+'viewBox="0 0 442 '+(239+extra)+'" role="group" aria-label="'+E(caption)+'"><defs><clipPath id="stat-plot-cut"><rect x="54" y="25" width="343" height="170"/></clipPath></defs>'+graphic+'</svg><output aria-live="polite">Select a point or read the table.</output></figure>';
 }
 function inspect(e){const el=e.target.closest('.plot [aria-label][tabindex]');if(el)el.closest('.plot').querySelector('output').textContent=el.getAttribute('aria-label')}
 document.addEventListener('focusin',inspect);document.addEventListener('click',inspect);
 w.StatPlots={render};
})(globalThis);
