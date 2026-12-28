/* Original procedurally lit universe emblems. Static, seeded and cached.
   A single small raster per planet stands in for a live WebGL scene on the map. */
(function(w){
 'use strict';
 const worlds=[
 ['#33c9ea','#0f4085','#b4fff2'],['#bf9dff','#502690','#fcdfc4'],['#7de9ba','#00737c','#ebffc6'],
 ['#f59764','#7c274a','#fff6ab'],['#90a6ff','#353296','#ffc6ee'],['#f7af56','#902f1b','#ffeeaa'],
 ['#75acff','#313579','#e5eaff'],['#ffd576','#90472e','#fff3bb'],['#6ae4c1','#1b448d','#f0fcc7'],
 ['#d993ff','#541567','#fee1ff'],['#9fefff','#1a519c','#ffffff']
 ];
 const cache=new Map(), rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
 function draw(index){
   if(cache.has(index))return cache.get(index);
   const paper=document.createElement('canvas'),c=paper.getContext('2d');
   paper.width=360;paper.height=266;
   if(!c)return paper;
   const colors=worlds[index%worlds.length], [a,b,d]=colors.map(rgb);
   const r=104,x=180,y=133,glow=c.createRadialGradient(x,y,98,x,y,133);
   glow.addColorStop(0,colors[0]+'88');glow.addColorStop(1,colors[0]+'00');
   c.fillStyle=glow;c.fillRect(0,0,360,266);
   const angle=(index%2?1:-1)*(.19+.085*(index%4));
   function rings(front){
     c.save();c.translate(x,y);c.rotate(angle);
     for(let j=0;j<9;j++){
       const f=1.3+j*.044;
       c.lineWidth=j===2?7:j===6?3:1.6;c.strokeStyle=colors[2]+(j===2?'b8':j===5?'cf':'62');
       c.beginPath();c.ellipse(0,0,r*f,r*f*.208,0,front?0:Math.PI,front?Math.PI:Math.PI*2);c.stroke();
     }
     c.restore();
   }
   const ring=[0,4,6,9].includes(index);
   if(ring)rings(false);
   const image=c.getImageData(x-r,y-r,r*2,r*2);
   for(let j=0;j<2*r;j++)for(let i=0;i<2*r;i++){
     const u=(i+.5-r)/r,v=(j+.5-r)/r,k=1-u*u-v*v;
     if(k<0)continue;
     const z=Math.sqrt(k),a1=Math.cos(angle),b1=Math.sin(angle),ll=v*a1-u*b1,hh=u*a1+v*b1;
     const lon=Math.atan2(hh,z)+index*5,lat=Math.asin(ll);
     let t=lat*9+1.38*Math.sin(lon*2+lat*1.4)+.57*Math.sin(lon*6-lat*4)+.28*Math.cos(lon*12-lat*6);
     let cloud=0;
     for(let f=1;f<=16;f*=2)cloud+=(Math.sin(t*f+lon+cloud*1.4)+Math.cos((t*.7+lon*1.1)*f+cloud*1.3))*.22/f;
     const striped=index%3===0, sea=.5+.38*Math.sin((lat+.06*cloud+.008*Math.sin(lon*4))*(index+21))+.12*Math.sin(t*9);
     const f=Math.min(1,Math.max(0,striped?sea*.6+cloud+.23:.43+cloud*1.48+.17*Math.sin(2*t)));
     const dot=Math.max(0,Math.min(1,-u*.7-v*.62+z*.41)),light=.1+.98*Math.sqrt(dot);
     const rim=Math.pow(1-z,3)*(.45+dot),shine=Math.max(0,(f-.71)*2.6)+Math.pow(Math.max(0,dot),6)*.22;
     const p=(j*r*2+i)*4;
     for(let n=0;n<3;n++)image.data[p+n]=((a[n]*f+b[n]*(1-f))*(1-shine)+d[n]*shine)*light+rim*d[n]+[4,6,18][n];
     image.data[p+3]=255;
   }
   c.putImageData(image,x-r,y-r);
   if(ring)rings(true);
   cache.set(index,paper);return paper;
 }
 function paint(root){
   for(const node of root.querySelectorAll('canvas[data-world]')){
      const id=+node.dataset.world;
      node.width=360;node.height=266;
      node.getContext('2d')?.drawImage(draw(id),0,0);
   }
 }
 function sky(){
   const node=document.querySelector('#sky'),c=node.getContext('2d');
   if(!c)return;
   let seed=32781;
   const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   node.width=Math.max(320,Math.min(innerWidth,1920));node.height=Math.min(1300,Math.max(550,innerHeight));
   for(let i=0;i<node.width*node.height/1010;i++){
     const x=rnd()*node.width,y=rnd()*node.height,b=rnd()**6;
     c.fillStyle='rgba(199,225,255,'+(.17+.68*b)+')';
     c.beginPath();c.arc(x,y,.36+b*.96,0,6.3);c.fill();
     if(b>.96){c.fillRect(x-3.5,y-.26,7,.52);c.fillRect(x-.26,y-3.5,.52,7)}
   }
 }
 w.MiraAtlas={paint,sky,colors:worlds};
})(window);
