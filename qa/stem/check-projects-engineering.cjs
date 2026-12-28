/* Independent expectations for the Engineering project reports. */
'use strict';
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/projects');
const numbers=s=>(s.match(/\d+/g)||[]).map(Number);
let checks=0,controls=0,frames=0,cases=0;
const valuesIn=text=>(text.match(/-?\d+/g)||[]).map(Number);
const absSum=xs=>xs.reduce((t,x)=>t+Math.abs(x),0);
const result=(x,y)=>x<y?0:x>y?1:2;
function haul(n,heavy,cap){
 const energy=(n-heavy)+3*heavy;
 return {energy,choice:['Fast','Steady','Neither fits'].find((_,k)=>[energy*2,energy,0][k]<=cap)};
}
function picks(s,t,q){
 const bins={RR:0,RW:0,WR:0,WW:0};
 s.forEach((n,k)=>bins[t[k]+(n<q?'W':'R')]++);
 return {...bins,p:bins.WR*2+bins.RW};
}
function mode(p,n,b,f){
 const list=[['Wide',p*2,4*(p-n),!f],['Detail',p*3,2*(p-n),true]];
 return list.filter(r=>r[3]&&r[1]<=b).sort((a,c)=>c[2]-a[2])[0]?.[0]??'Neither qualifies';
}
for(let j=1;j<=6;j++){
 const p=PlanetLessons['U10-P'+String(j).padStart(2,'0')+'-PROJECT'];
 for(const phase of ['transfer','advanced']){
   const scenes=new Set(),keys=new Set();let before='';
   const adv=phase==='advanced';
   for(let i=0;i<256;i++){
     const {scene,questions:q}=p[phase](i),s=scene;
     A.ok(!scenes.has(s),s);scenes.add(s);A.equal(q.length,6);
     const values=[];
     function check(id,answer){
       const item=q[id];
       if(typeof answer==='number'){
         A.equal(R.grade(item,String(answer)),true,s+' '+item.ask+' expected '+answer);
         A.equal(R.grade(item,String(answer+1)),false);
         A.equal(R.grade(item,''),null);values.push(answer);
       }else{
         const accepted=item.options.filter(t=>typeof answer==='string'?answer===t:answer.test(t));
         A.equal(accepted.length,1,s+' '+item.ask+' expected '+answer);
         for(const [k,t] of item.options.entries())A.equal(R.grade(item,k),t===accepted[0],s+' '+item.ask);
         values.push(accepted[0]);
       }
       checks++;
     }
     const xs=valuesIn(s);
     if(j===1){
       const [n,a,b,budget]=xs,u=haul(n,a,budget),v=haul(n,b,budget);
       check(0,n-b);check(1,u.energy);check(2,v.energy*2);check(3,budget-2*v.energy);
       check(4,u.choice);check(5,v.choice);
     }
     if(j===2){
       const t=xs[0],u=xs.slice(1,5).map(n=>n-t),v=xs.slice(5,9).map(n=>n-t),cap=xs.at(-1);
       const end=(v[2]+v[3])/2;
       check(0,u[0]);check(1,end);check(2,absSum(u));check(3,end-(v[0]+v[1])/2);check(4,absSum(v));
       check(5,cap<8||absSum(u)<=absSum(v)?'Single':'Paired');
     }
     if(j===3){
       const [a,b,c,d,days,n,r]=xs,low=a+b+(3*n+days)*r,high=c+d+(n+days)*r;
       check(0,days);check(1,a+b);check(2,high);check(3,3*r-r);
       check(4,['Valley','Ridge','Equal modeled cost'][result(low,high)]);check(5,/^(Local flood|Site investigations)/);
     }
     if(j===4){
       const [p,n,b]=xs,f=s.includes('Fine features');
       check(0,p-n);check(1,p+p);check(2,2*p-2*n);check(3,b-(3*p+8));check(4,mode(p,n,b,f));check(5,mode(p,n,b-8,f));
     }
     if(j===5){
       const ref=s.match(/is ([WR] [WR] [WR] [WR]) with/)[1].replaceAll(' ',''),k=ref.indexOf('R');
       const a=picks(xs,ref,4),b=picks(xs,ref,6);
       check(0,xs[k]);check(1,a.RR+a.WR);check(2,a.WR);check(3,xs[k]-1);check(4,b.p);
       check(5,['Threshold four','Threshold six','Equal penalty'][result(a.p,b.p)]);
     }
     if(j===6){
       const [a,b,c,d]=xs;
       check(0,20-b);check(1,a+b);check(2,a>b?b:a);check(3,Math.abs(b-a));
       check(4,['Broad','Compact','Equal minimum'][result(Math.min(a,b),Math.min(c,d))]);
       check(5,/^(Spacing and width|These traces alone)/);
     }
     const key=JSON.stringify(values);A.notEqual(key,before);keys.add(key);before=key;
   }
   A.ok(keys.size>=60);
 }
 const make=(v,k)=>{
   if(k<p.controls.length){
     const c=p.controls[k];c.options.forEach((_,n)=>make({...v,[c.id]:n},k+1));return;
   }
   const data=p.experiment(v),m=data.model;
   if(j===1){
     const h=[0,4,5,9][v.batch],x=haul(10,h,(v.limit+2)*10);
     A.equal(m.work,x.energy);A.equal(m.used,m.work*(v.speed+1));A.equal(m.rule,['Fast','Steady','Neither fits'].indexOf(x.choice));
   }
   if(j===2){
     const second=[2,0,5][v.station],d=v.paired?[1,-1,-1,1]:[3,-1,-3,1];
     const e=d.map((n,k)=>n+(k<2?2:second)-v.trim*2);
     A.deepEqual(m.residual,e);A.equal(m.ae,absSum(e));A.equal(m.bias,(2+second)/2-2*v.trim);
     A.equal(m.fit,!v.paired||!!v.budget);
   }
   if(j===3){
     const x=2*v.repair+1,y=2*v.events,r=v.traffic*2+1;
     A.deepEqual(m.lost,[x+3*y,x+y]);A.deepEqual(m.total,[32+14+x*r+3*r*y,64+8+x*r+y*r]);
   }
   if(j===4){
     const n=[0,1,3][v.cloud],cap=[14,10,7][v.shadow];
     A.deepEqual(m.area,[16-4*n,8-2*n]);A.deepEqual(m.units,[8,12]);
     A.equal(m.pick,['Wide','Detail','Neither qualifies'].indexOf(mode(4,n,cap,v.fine)));
     A.equal(+data.rows[4][1].split(' ')[0],m.units[v.mode]>cap||v.fine>v.mode?0:m.area[v.mode]);
   }
   if(j===5){
     const values=[[8,6,2,7,3,1],[5,6,4,3,2,7],[4,3,5,3,6,2]][v.layout].map((x,k)=>x+(k%2?-1:1)*v.noise);
     const a=picks(values,['RRWRWW','WRRWWR','RRWWRW'][v.layout],4+v.threshold);
     A.deepEqual(m.scores,values);A.deepEqual([m.loss,m.missed,m.wrong],[a.p,a.RW,a.WR]);
   }
   if(j===6){
     const min=v.center-1-v.size,max=v.center+1+v.size;
     A.deepEqual(m.counts,m.trace.map(r=>r.filter(x=>x>=min&&x<=max).length));
     A.equal(m.trace[0].length,8);A.equal(m.trace[1].length,8);
   }
   A.ok(data.ready);
   A.doesNotMatch(p.draw({mode:'experiment',values:v,data,time:16,motion:true}),/undefined|NaN|Infinity/);controls++;
 };
 make({},0);
 for(let t=0;t<=16;t+=.25){
   A.doesNotMatch(p.draw({mode:'intro',values:{},time:t,motion:true}),/undefined|NaN|Infinity/);frames++;
 }
}
console.log('PASS',checks,'research answers,',controls,'settings,',frames,'frames');
