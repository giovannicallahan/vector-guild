/* Coordinate-preserving depth view and a receiver with discrete arrivals.
   All geometry and labels are derived from the simulated records. */
(function(w){
 'use strict';
 const aqua='#78f6e3',gold='#ffd299',paper='#ecf5ff',muted='#b9d6e9',blue='#294763';
 const clip=x=>Math.min(1,Math.max(x,0)),ease=x=>clip(x)**2*(3-2*clip(x));
 const line=(x,y,u,v,c=blue,width=2)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${width}"/>`;
 const text=(x,y,s,c=paper,size=27,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
 const dot=(x,y,r,c,b='none',sw=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="${sw}"/>`;
 const box=(x,y,a,b,c='#081b30',edge=blue)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="14" fill="${c}" stroke="${edge}" stroke-width="2"/>`;
 function frame(s){
   return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 800 450" font-family="Instrument Sans, sans-serif" font-weight="620"><defs>
    <linearGradient id="fl-depth" x2=".6" y2="1"><stop stop-color="#122a4d"/><stop offset="1" stop-color="#071222"/></linearGradient>
    <radialGradient id="fl-rain" cx=".33" cy=".2" r=".82"><stop stop-color="#f1ffff"/><stop offset=".42" stop-color="#68e3de"/><stop offset="1" stop-color="#187a99"/></radialGradient></defs>
    <path fill="url(#fl-depth)" d="M0 0H800V450H0Z"/>${s}</svg>`;
 }
 function weather(t,live,m){
   const side=live?+(m.view===2):ease((t-8)/1.7)-ease((t-11.5)/1.2);
   const zoom=live?+(m.view===1):ease((t-4)/1.8)-ease((t-7)/1.2);
   const counts=live&&m.view===3;
   const x=a=>366+(a-24)*(35+8*zoom-9*side)-72*side;
   const y=b=>217-(b-10)*(16+3*zoom-3*side)+40*side;
   let s=text(32,41,'Rain (mm)',muted,26,'start')+text(770,41,side>.25?'Depth  /  record order':zoom>.2?'Magnified':counts?'Reports per mark':'Storm reports',aqua,25,'end');
   for(const b of [4,8,12,16])s+=line(x(18)-22,y(b),x(30)+35,y(b))+text(x(18)-40,y(b)+8,b,muted,25,'end');
   for(const a of [18,21,24,27,30])s+=line(x(a),y(16)-27,x(a),y(4)+20)+text(x(a),y(4)+50,a,muted,25);
   s+=text(367,432,'Temperature (°C)',muted,25);
   for(const [i,p] of m.sites.entries()){
     const X=x(p.x),Y=y(p.y),n=p.records.length,focus=i===m.site&&live;
     const number=live||t>=4?n:p.records.filter(o=>+o.id.slice(1)<1+t*4).length;
     if(!number)continue;
     if(focus)s+=dot(X,Y,31,'none',gold,3);
     if(side)s+=line(X,Y,X+side*50*(n-1),Y-side*25*(n-1),aqua,4);
     for(let z=number-1;z>=0;z--){
       const dx=X+side*z*50,dy=Y-side*z*25;
       s+=dot(dx,dy,counts?23:side>.3?21:16,'url(#fl-rain)','#9ceef6');
       if(side>.82)s+=text(dx,dy+8,Number(p.records[z].id.slice(1)),'#05203e',23);
     }
     if(counts)s+=text(X,Y+10,n,'#05203e',29);
     if(live)s+=text(X-33,Y-19,p.key,focus?gold:paper,24);
   }
   if(live&&side>.82)s+=text(770,404,'# = report ID',gold,23,'end');
   return frame(s);
 }
 function station(x,y,r){
   let art=line(x,y,x-32,y+106,muted,6)+line(x,y,x+32,y+106,muted,6);
   for(let j=0;j<3;j++){
     const a=8+7*j,b=25+24*j;
     art+=line(x-a,y+b,x+a+7,y+b+24,muted,3)+line(x+a,y+b,x-a-7,y+b+24,muted,3);
   }
   return art+dot(x,y,8,gold)+[15,24,35].map(n=>`<path d="M${x+r*n} ${y-n} q${r*n} ${n} 0 ${2*n}" fill="none" stroke="${gold}" stroke-width="3"/>`).join('');
 }
 function relay(t,live,m){
   const step=live?m.step:t<4?0:t<6?1:2;
   let s=text(32,44,'Uplink',muted,27,'start')+text(768,44,'Receiver',muted,27,'end')+
     text(400,44,'1  RAIN    2  AFTER    3  SUNRISE',paper,25);
   s+=`<path d="M0 243L122 181L237 246L381 162L531 223L625 177L800 248V283H0Z" fill="#123554"/>
     <path d="M0 238L117 212L242 265L420 230L520 269L665 202L800 249V284H0Z" fill="#21606d" opacity=".57"/>
     <path d="M90 166H710 M90 166Q400 -7 710 166" fill="none" stroke="#69adc6" stroke-dasharray="7 7" stroke-width="3"/>`;
   s+=station(87,156,1)+station(713,156,-1)+dot(400,79,6,muted);
   const start=[1,2.4,3.8],duration=[3,10,2.2];
   for(let j=0;j<3;j++){
     const part=j+1,delivered=live?m.ids.includes(part):part===1?step>=1:part===3?step>=2:false;
     if(!live&&t<start[j]||delivered)continue;
     const amount=live?step===0?0:part===2?.45:.2:clip((t-start[j])/duration[j]);
     const u=part===2?Math.min(.8,amount):amount;
     const x=90+620*u,y=166-(part===2?346*u*(1-u):0);
     const X=live&&step===0?215+j*182:x,Y=live&&step===0?173:y;
     s+=dot(X,Y,26,part===2?gold:aqua,'#0a253a',3)+text(X,Y+9,part,'#062036',27);
   }
   const arrival=live?m.ids:[1,3].slice(0,step),screen=live?m.screen:arrival.map(j=>m.words[j-1]).join(' ');
   const held=live?m.holding.join(' ')||'—':t>=12?'?':'—';
   s+=box(22,282,548,145)+box(585,282,193,145,'#122640',held!=='—'?gold:blue);
   s+=text(47,323,'Arrived   '+(arrival.join(' → ')||'—'),muted,25,'start')+
     text(47,388,screen||'Waiting for signal',aqua,31,'start')+
     text(681,323,'Holding',gold,25)+text(681,388,held,paper,36);
   if(live)s+=text(400,257,m.state,gold,26);
   return frame(s);
 }
 function draw(id,{time,mode,values}){
   const live=mode==='experiment',m=w.FieldLessons[id].experiment(live?values:{}).model;
   return id==='M12'?weather(time,live,m):relay(time,live,m);
 }
 w.FieldIllustrations=Object.freeze({draw});
})(typeof window==='undefined'?globalThis:window);
