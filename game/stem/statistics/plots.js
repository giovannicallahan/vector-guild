/* The SVG uses percentage coordinates for the data and CSS units for type.
   The same scale stays visible in the lab, the notebook and the defense. */
(function(w){
 'use strict';
 const E=w.MiraLab.esc;
 const num=v=>Number.isFinite(v)?String(+v.toPrecision(4)):'—';
 const pct=v=>Number(v.toFixed(6))+'%';
 const label=(x,y,t,anchor='middle',cls='tick')=>'<text class="'+cls+'" x="'+pct(x)+'" y="'+pct(y)+'" text-anchor="'+anchor+'" dy="'+(cls==='tick'?'.34':'1.95')+'em"'+(cls==='tick'?' dx="-.65em"':'')+'>'+E(t)+'</text>';
 const line=(x,y,x1,y1,c='axis')=>'<line x1="'+pct(x)+'" y1="'+pct(y)+'" x2="'+pct(x1)+'" y2="'+pct(y1)+'" class="'+c+'"/>';
 const key=(style,name)=>'<span class="'+style+'">'+E(name)+'</span>';
 // Reserve room for the actual tick text, including minus signs and decimals.
 const width=t=>String(t).split('').reduce((a,c)=>a+('., '.includes(c) ? .3 : /\d/.test(c) ? .61 : .76),0);
 function tree(g){
   return '<figure class="tree"><figcaption>'+E(g.n)+' observations</figcaption><ul>'+g.nodes.map(n=>'<li><strong>'+E(n.label)+' · '+E(n.count)+'</strong><ul>'+n.children.map(c=>'<li>'+E(c.label)+' · '+E(c.count)+'</li>').join('')+'</ul></li>').join('')+'</ul></figure>';
 }
 function bars(g){
   if(!g.values?.length||g.labels?.length!==g.values.length||!g.values.every(Number.isFinite))
     return '<p>Not enough finite observations for a plot. See the table.</p>';
   const low=Math.min(0,...g.values),high=Math.max(0,...g.values)||(low===0?1:0);
   const scale=value=>(value-low)/(high-low)*100;
   const zero=pct(scale(0));
   return '<figure class="stat-bars" style="--zero:'+zero+'"><figcaption>'+E(g.unit)+' · scale '+E(low)+' to '+E(high)+'</figcaption>'+g.labels.map((v,i)=>{
     const value=g.values[i];
     return '<div tabindex="0" role="img" class="'+(value<0?'loss':'gain')+'" aria-label="'+E(v+' · '+value+' '+g.unit)+'"><span>'+E(v)+'</span><i><b style="left:'+pct(scale(Math.min(0,value)))+';width:'+pct(Math.abs(value)/(high-low)*100)+'"></b></i><strong>'+E(value)+'</strong></div>';
   }).join('')+'</figure>';
 }
 function render(g){
   if(g.kind==='bar')return bars(g);
   if(g.kind==='tree')return tree(g);
   const isInterval=g.kind==='interval',hist=g.kind==='histogram',box=g.kind==='box',dev=g.kind==='deviation',paired=g.kind==='paired';
   const rows=dev||isInterval;
   let graphic='',marks='',caption='',legend='',xs,ys,n=0;
   const mark=(text,body,cls='')=>'<g class="mark '+cls+'" tabindex="'+(n++?-1:0)+'" role="img" aria-label="'+E(text)+'"><title>'+E(text)+'</title>'+body+'</g>';
   const point=(x,y,text,r=5)=>mark(text,'<circle class="hit" cx="'+pct(x)+'" cy="'+pct(y)+'" r="12"/><circle cx="'+pct(x)+'" cy="'+pct(y)+'" r="'+r+'"/>');
   if(paired){xs=[0,1];ys=g.values.flat();caption=g.unit+' by '+(g.axis||'Physical demand')}
   else if(hist){xs=g.edges;ys=[0,...g.values];caption=g.unit+' by interval'}
   else if(isInterval){xs=[...g.values.flat(),g.target].filter(Number.isFinite);ys=g.values.map((_,i)=>i);caption='Intervals · '+g.unit}
   else if(box){xs=g.summary.sorted;ys=[0,1];caption='Box plot · '+g.unit}
   else if(dev){xs=[...g.values,g.mean];ys=g.values.map((_,i)=>i);caption=(g.reference?'Distance from zero':'Distances from the mean')+' · '+g.unit}
   else{xs=g.x;ys=g.y;caption=g.yLabel+' by '+g.xLabel}
   if(!xs?.length||!ys?.length||![...xs,...ys].every(Number.isFinite))return '<p>Not enough finite observations for a plot. See the table.</p>';
   let lo=Math.min(...xs),hi=Math.max(...xs),bot=Math.min(...ys),top=Math.max(...ys);
   if(lo===hi){lo--;hi++}if(bot===top){bot--;top++}
   const X=v=>100*(v-lo)/(hi-lo),Y=v=>100*(top-v)/(top-bot);
   const ticks=paired?(g.ticks||['Low','High']):[num(lo),num(hi)];
   const left=paired?10:0,right=100-left;
   let gutter=width(ticks[0])/2+1;
   const end=paired?1:width(ticks[1])/2+1;
   graphic=line(0,100,100,100)+label(left,100,ticks[0],'middle','bottom')+label(right,100,ticks[1],'middle','bottom');
   if(!paired)graphic+=label(50,100,num((lo+hi)/2),'middle','middle-tick');
   if(!rows&&!box){
     graphic+=line(0,0,0,100);
     for(const y of [bot,(bot+top)/2,top]){
       gutter=Math.max(gutter,width(num(y))+1.1);
       if(y!==bot)graphic+=line(0,Y(y),100,Y(y),'grid');
       graphic+=label(0,Y(y),num(y),'end');
     }
   }
   if(paired){
     const dual=g.values.length===2;
     if(dual)legend=key('solid',g.labels[0])+key('dashed',g.labels[1]);
     g.values.forEach(([a,b],i)=>{
       const name=g.labels[i];
       graphic+=line(left,Y(a),right,Y(b),dual&&i?'ref':dual?'band':'pair');
       const pair=name+' · '+ticks[0]+' '+num(a)+' · '+ticks[1]+' '+num(b);
       marks+=mark(pair,line(left,Y(a),right,Y(b),'pair-path')+[a,b].map((v,j)=>{
         const xy=' cx="'+pct(j?right:left)+'" cy="'+pct(Y(v))+'"';
         return '<circle class="hit"'+xy+' r="12"/><circle'+xy+' r="'+(dual?5:3.7)+'"/>';
       }).join(''),'pair-mark');
     });
   }else if(rows){
     const ref=dev?g.mean:g.target;
     if(Number.isFinite(ref)){
       graphic+=line(X(ref),0,X(ref),100,'ref');
       legend=key('dashed',(dev&&!g.reference?'Mean ':'Reference ')+num(ref));
     }
     if(isInterval)legend+=key('dot','Estimate');
     g.values.forEach((v,i)=>{
       const y=100*(i+.5)/g.values.length,name=g.labels?.[i]||String(i+1);
       gutter=Math.max(gutter,width(name)+1);
       graphic+=label(0,y,name,'end');
       if(dev){
         graphic+=line(X(g.mean),y,X(v),y,'dist');
         marks+=point(X(v),y,name+' · '+num(v)+', deviation '+num(v-g.mean));
       }else{
         const d=20/g.values.length;
         graphic+=line(X(v[0]),y,X(v[2]),y,'band')+line(X(v[0]),y-d,X(v[0]),y+d,'cap')+line(X(v[2]),y-d,X(v[2]),y+d,'cap');
         marks+=point(X(v[1]),y,name+' · Low '+num(v[0])+', estimate '+num(v[1])+', high '+num(v[2]));
       }
     });
   }else if(box){
     const b=g.summary;
     graphic+=line(X(b.lowerWhisker),50,X(b.upperWhisker),50,'band');
     for(const v of [b.lowerWhisker,b.upperWhisker])graphic+=line(X(v),35,X(v),65,'band');
     const summary=b.q1===b.q3?'Middle half at '+num(b.q1):'Middle half · '+num(b.q1)+' to '+num(b.q3);
     legend=key('box-key',summary)+key('median-key','Median '+num(b.median));
     const rect='<rect x="'+pct(X(b.q1))+'" y="25%" width="'+pct(X(b.q3)-X(b.q1))+'" height="50%"/>';
     const x=X(b.median),hit='<circle class="hit" cx="'+pct(x)+'" cy="50%" r="12"/>';
     marks+=mark(summary+', median '+num(b.median)+', whiskers '+num(b.lowerWhisker)+' and '+num(b.upperWhisker),
       rect+line(x,25,x,75,'median')+line(x,25,x,75,'stripe')+line(x,25,x,75,'hit')+hit);
     b.outliers.forEach(v=>marks+=point(X(v),50,'Outside fence · '+num(v)));
   }else if(hist){
     g.values.forEach((v,i)=>{
       const last=i===g.values.length-1;
       const aria='From '+num(xs[i])+' up to '+num(xs[i+1])+(last?' inclusive':' exclusive')+' · '+g.unit+' '+num(v);
       const span='x="'+pct(X(xs[i]))+'" width="'+pct(X(xs[i+1])-X(xs[i]))+'"';
       // The invisible hit surface covers empty bins without adding any area.
       marks+=mark(aria,'<rect '+span+' y="'+pct(Y(v))+'" height="'+pct(Y(0)-Y(v))+'"/><rect class="hit bin" '+span+' y="0" height="100%"/>');
     });
   }else{
     if(g.fit?.length===2&&g.fit.every(Number.isFinite)){
       const [a,b]=g.fit;
       // Intersect the fitted segment with the data window. Multiple figures
       // can coexist, so avoid a shared document-wide SVG clip-path ID.
       const l=b?Math.max(lo,Math.min((bot-a)/b,(top-a)/b)):lo;
       const h=b?Math.min(hi,Math.max((bot-a)/b,(top-a)/b)):hi;
       if(l<=h&&(b||a>=bot&&a<=top)){
         graphic+=line(X(l),Y(a+l*b),X(h),Y(a+h*b),'ref');
         legend=key('dot','Observation')+key('dashed','Fitted line');
       }
     }
     if(g.kind==='line')for(let i=1;i<xs.length;i++)graphic+=line(X(xs[i-1]),Y(ys[i-1]),X(xs[i]),Y(ys[i]),'band');
     xs.forEach((x,i)=>marks+=point(X(x),Y(ys[i]),g.xLabel+' '+num(x)+', '+g.yLabel+' '+num(ys[i]),xs.length>40?2.4:5));
   }
   const span=Math.max(paired?5:4,(width(ticks[0])+width(ticks[1]))/2+.8);
   const style='--left:'+gutter.toFixed(2)+'em;--right:'+end.toFixed(2)+'em;--span:'+span.toFixed(2)+'em;'+(rows?'--height:'+Math.max(5.3,2*g.values.length)+'em;':box?'--height:8em;':'');
   return '<figure class="plot"><figcaption>'+E(caption)+'</figcaption>'+(legend?'<div class="plot-key">'+legend+'</div>':'')+
     '<div class="plot-scroll" tabindex="0" role="region" aria-label="Chart scale"><div class="plot-space" style="'+style+'"><svg '+(rows&&g.values.length>8?'class="tall" ':'')+'role="group" aria-label="'+E(caption)+'">'+graphic+marks+
     '</svg></div></div><output aria-live="polite">'+(n===1?'Select the mark for details.':'Select a mark or use the arrow keys.')+'</output></figure>';
 }
 function inspect(e){
   const el=e.target.closest('.plot .mark');
   if(!el)return;
   const chart=el.closest('.plot');
   chart.querySelector('.mark[tabindex="0"]')?.setAttribute('tabindex','-1');
   el.setAttribute('tabindex','0');
   chart.querySelector('output').textContent=el.getAttribute('aria-label');
 }
 document.addEventListener('focusin',inspect);
 document.addEventListener('click',inspect);
 document.addEventListener('keydown',e=>{
   const el=e.target.closest('.plot .mark');
   if(!el||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
   const all=[...el.closest('.plot').querySelectorAll('.mark')],i=all.indexOf(el);
   const j={ArrowLeft:i-1,ArrowUp:i-1,ArrowRight:i+1,ArrowDown:i+1,Home:0,End:all.length-1}[e.key];
   if(!Number.isInteger(j))return;
   e.preventDefault();all[(j+all.length)%all.length].focus();
 });
 w.StatPlots={render};
})(globalThis);
