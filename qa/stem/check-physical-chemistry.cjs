'use strict';
// Separate worked examples derived from the displayed measurements alone.
// No production save, device runtime, third-party library or authored test keys.
const A=require('node:assert/strict'),R=require('../../game/stem/field/records');
require('../../game/stem/worlds/physical-chemistry');
const group=[1,2,3,4,5,6].map(n=>PlanetLessons['U03-P05-C0'+n+'-CAP']);
let responses=0;
function check(item,keys){
  A.equal(item.questions.length,keys.length,item.scene);
  for(const [i,q] of item.questions.entries()){
    const answer=keys[i];
    if(typeof answer==='number'){
      A.equal(R.grade(q,String(answer)),true,q.ask);
      A.equal(R.grade(q,String(answer+1)),false,q.ask);
      if(answer<0){
        A.equal(R.grade(q,String(answer).replace('-','−')),true);
        A.equal(R.grade(q,String(-answer)),false);
      }
    }else{
      const hits=q.options.map(option=>answer.test(option));
      A.equal(hits.filter(Boolean).length,1,q.ask);
      hits.forEach((match,j)=>A.equal(R.grade(q,j),match,item.scene+' '+q.ask+' '+q.options[j]));
    }
    responses++;
  }
}

const challenge=[
  [207*7743.87/2581.29,/Absolute temperature/],[2*(399/133)**2,/square root/],[.0535/.5,/No, a suitable/],[/^Same peak/,464*30/60,/T divided/],
  [57+30,/Negative/],[93-77*(-2),/constant pressure/],[564/(47*3),/depends on sample mass/],[-(22+35)-47,/state function/],
  [13*12/2/13,/compatible/],[7410/30,/At equilibrium/],[0,/No net transfer/,/chemical potential on both/],[40.7-12,/At equilibrium/,/preference stays fixed/],
  [(2*.1056)**2/.1056,/At equilibrium/,/of A squared/],[1,/Matches ideal/,/Activity equals/],[24-7-17,/Dynamic equilibrium/,/equal nonzero/],[49.2-21-47/2,(49.2-21)/(47/2),/Above ideal/,/partial pressure with x/],
  [/First order/,9*32/8,/isolates/],[2.07-2.07/2,/toward zero/],[0,/No net flux/,/down the concentration/],[216/8,216/4,/First order/,/withheld/],
  [1.07*(9*10-8*9),/certain angular/],[+(3*.1056/(1+3*.1056)).toFixed(4),/normalizes/],[8.56/(4*5-3*4),/energy difference/],[+(3*.2042**2/(1+.2042+3*.2042**2)).toFixed(4),/degeneracy ratio/,/normalizes/]
];
for(const [i,keys] of challenge.entries()){
  const tail=i%4===3?'CAP':'T0'+(i%4+1);
  const mission=PlanetLessons['U03-P05-C0'+(1+Math.floor(i/4))+'-'+tail];
  check(mission.advanced(7),keys);
}
const transfer=[
  [/Left of A/,234*80/40,/T divided/],[24+35-49,/state function/],
  [40.9+10,/Forward/,/preference stays fixed/],[9.8-49*.25,/Below ideal/,/partial pressure with x/],
  [264/4,/Zero order/,/withheld/],[+(5*.2054**2).toFixed(4),/degeneracy ratio/,/normalizes/]
];
for(const [i,m] of group.entries())check(m.transfer(9),transfer[i]);

let states=0;
const close=(x,y,tol=.0051)=>A.ok(Math.abs(x-y)<tol,x+' versus '+y);
for(const [country,m] of group.entries()){
  const combinations=m.controls.reduce((a,c)=>a.flatMap(v=>c.options.map((_,i)=>({...v,[c.id]:i}))),[{}]);
  for(const values of combinations){
    const [x,y]=Object.values(values);
    const rows=m.experiment(values).rows.map(([,v])=>String(v).replaceAll('−','-'));
    const [a,b,c,d,e]=rows.map(v=>parseFloat(v));
    switch(country){
      case 0:{
        const T=[150,300,600][x],mass=[.04,.08,.02][y];
        close(c,Math.sqrt(2*8.314462618*T/mass));
        A.equal(rows[3],T/mass===7500?'Same peak speed':T/mass>7500?'Right of A':'Left of A');break;
      }
      case 1:
        A.equal(d,[-30,30,60][x]);A.equal(d,b+c);A.equal(a-30,d);break;
      case 2:
        A.equal(c,15+10*x-[-10,0,10][y]);A.equal(b-c,a);A.equal(rows[3],['Forward','At equilibrium','Reverse'][y]);break;
      case 3:{
        const fraction=.25*(x+1),h=1e-5;
        // Differentiate n*G_ex/(RT) numerically with respect to the amount of A,
        // leaving n_B fixed. The parameter sign is checked by the ideal residual.
        const excess=n=>[0,-.8,.8][y]*n*(1-fraction)/(n+1-fraction);
        const slope=(excess(fraction+h)-excess(fraction-h))/(2*h);
        close(b,a*fraction);close(c,b*Math.exp(slope));close(d,c-b);break;
      }
      case 4:{
        const C=12*(x+1),forecast=[0,C/4,C/3];
        A.deepEqual(rows[1].match(/\d+/g).map(Number),forecast);
        if(!y)A.equal(rows[2],'Sealed');
        else close(c,[C/3,0,C/4][y-1]);break;
      }
      case 5:{
        const T=150*2**x,g=2**y,weights=[1,2**(-300/T),...Array(g).fill(2**(-600/T))];
        close(a,weights[1]);close(b,weights.reduce((v,z)=>v+z));close(c,100/b);
        close(d,100*a/b);close(e,100*g*weights[2]/b);break;
      }
    }
    states++;
  }
}

// Recalculate 1,200 cases directly from displayed quantities, without reading
// implementation values. Every order, direction and pressure relation must occur.
const rounded=x=>Number(x.toFixed(4));
for(const [country,m] of group.entries()){
  for(const phase of ['transfer','advanced']){
    const adv=phase==='advanced',kinds=new Set(),numbers=new Set();
    for(let i=0;i<100;i++){
      const item=m[phase](i);
      const [a,b,c,d]=item.scene.match(/[+-]?\d+(?:\.\d+)?/g).map(Number);
      let keys;
      switch(country){
        case 0: {
          const ratio=c*b/(a*d);
          keys=[ratio>1?/Right of A/:ratio<1?/Left of A/:/Same peak/,adv?c*b/d:a*d/b,/T divided/]; break;
        }
        case 1:
          keys=[(adv?-1:1)*(a+b)-c,/state function/];break;
        case 2:
          keys=[b-(adv?c:0)-a,a<0?/^Forward$/:a>0?/^Reverse$/:/At equilibrium/,/preference stays fixed/];break;
        case 3: {
          const ideal=a*b,observed=c-(adv?d:0),delta=observed-ideal;
          keys=[delta,...(adv?[observed/ideal]:[]),Math.abs(delta)<1e-8?/Matches ideal/:delta>0?/Above ideal/:/Below ideal/,/partial pressure with x/];break;
        }
        case 4:{
          const n=[a,b],p=[a,b],inv=[1/a,1/b];
          for(let t=2;t<=c;t++){
            n.push(Math.max(0,n[t-1]+b-a));
            p.push(p[t-1]*b/a);
            inv.push(inv[t-1]+1/b-1/a);
          }
          const fits=[n[c],p[c],1/inv[c]].map(v=>Math.abs(v-d)<1e-6);
          A.equal(fits.filter(x=>x).length,1);
          keys=[p[c],...(adv?[1/inv[c]]:[]),[/Zero order/,/First order/,/Second order/][fits.indexOf(true)],/withheld/];break;
        }
        case 5:{
          const r=adv?c:b,weights=[1,r,...Array(a).fill(r*r)],z=weights.reduce((sum,v)=>sum+v,0);
          const top=weights.slice(2).reduce((sum,v)=>sum+v,0);
          keys=[rounded(adv?top/z:top),/degeneracy ratio/,/normalizes/];break;
        }
      }
      check(item,keys);
      for(const v of keys) if(typeof v==='number')numbers.add(v);else kinds.add(v.source);
    }
    A.ok(numbers.size>1,m.id+' '+phase+' numeric variation');
    if([0,2,3,4].includes(country))A.ok(kinds.size>=4,m.id+' '+phase+' qualitative variation');
  }
}

let raw=null;
const store={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
const book=R.open(store,PlanetLessons);
for(const m of Object.values(PlanetLessons)){
  const act=(type,v={})=>A.ok(book.act(m,{type,...v}),m.id+' '+type);
  act('predict',{idea:1,reason:0,confidence:1});
  for(const t of m.trials)for(const [id,value] of Object.entries(t.values))if(book.page(m).values[id]!==value)act('set',{id,value});
  A.ok(R.ready(m,book.page(m)));
  const answer=()=>act('check',{answers:R.task(m,book.page(m)).questions.map(q=>q.options?q.answer:String(q.number))});
  act('pin');act('guide');answer();act('next');answer();act('practice');answer();
  A.equal(book.page(m).recalls,1);
}
const after=R.open(store,PlanetLessons);
for(const m of Object.values(PlanetLessons))A.deepEqual(after.page(m),book.page(m));

console.log("Physical Chemistry independent responses",responses,"capital settings",states,"replays",Object.keys(PlanetLessons).length);
