/* Mira's Institute. Deterministic, fictional participants only.
   Cells LL, HL, LH, HH. Cognitive demand is the first factor. */
(function(w,make){
 if(typeof module==='object'&&module.exports)module.exports=make(require('./statistics-tools.js'));
 else w.StatStudy=make(w.StatisticsTools);
})(globalThis,function(T){
 'use strict';
 const labels=['LL','HL','LH','HH'],mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
 const datasets=['balanced','incomplete','order'];
 // Regenerate offline with qa/stem/seed-distribution.test.js. Keeping the
 // aggregate avoids simulating over four million trials on a learner's phone.
 const benchmark=Object.freeze({
   target:20,samples:11954,hits:11366,mean:20.051419329652614,
   meanVariance:983.9601481539297,meanSE:8.86260213470262,narrowAs321:1,
   note:'Seed 321 is a worked example with unusually little spread. Its original selection rule is unknown. Its 95% interaction interval misses the generator mean of 20 ms. Choosing only the narrowest interval after seeing results can hide uncertainty.'
 });
 function generate(seed=321,scenario='balanced'){
   if(!Number.isInteger(seed)||seed<1||seed>999999||!datasets.includes(scenario))throw Error('Unknown study');
   let s=seed;const draw=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);
   const trials=[];
   for(let i=0;i<12;i++){
     const person='S'+String(i+1).padStart(2,'0'),base=450+120*draw(),ability=draw()-.5;
     const A=25+55*draw(),B=-10+40*draw(),AB=60*draw()-10;
     const sequence=Array.from({length:32},(_,j)=>j%4);
     for(let j=31;j>0;j--){
       const k=Math.floor(draw()*(j+1));[sequence[j],sequence[k]]=[sequence[k],sequence[j]];
     }
     if(scenario==='order')sequence.sort((a,b)=>(a===3)-(b===3));
     sequence.forEach((k,j)=>{
       const cog=k%2,phys=k>>1,order=j+1;
       const tired=scenario==='order'&&j>=24;
       const ms=Math.round(base+A*cog+B*phys+(scenario==='order'?0:AB)*cog*phys+(tired?55:0)+90*(draw()+draw()-1));
       const logit=1.55+ability-.53*cog-.25*phys-.22*phys*cog-(tired?.6:0);
       const correct=+(draw()<1/(1+Math.exp(-logit)));
       const missing=scenario==='incomplete'&&((i===1&&k===3)||(i===10&&k===0)||(i===3&&j===4));
       const invalid=scenario==='incomplete'&&i===6&&j===9;
       trials.push({person,order,cog,phys,cell:labels[k],ms:missing?null:invalid?40:ms,correct:missing?null:correct,missing:+missing});
     });
   }
   if(scenario==='incomplete')trials.push({...trials[12]});
   return trials;
 }
 function audit(trials){
   const seen=new Set(),valid=[],dropped={duplicate:0,missing:0,invalid:0};
   const unique=new Map();
   for(const r of trials){
     const key=r.person+'-'+r.order;
     const values=JSON.stringify([r.cell,r.cog,r.phys,r.ms,r.correct,r.missing]);
     if(unique.has(key)&&unique.get(key)!==values)throw Error('Check conflicting source rows for '+key+' before analysis.');
     unique.set(key,values);
   }
   for(const r of trials){
     const key=r.person+'-'+r.order;
     if(seen.has(key)){dropped.duplicate++;continue}
     seen.add(key);
     if(r.missing||r.ms==null||r.correct==null){dropped.missing++;continue}
     if(r.ms<150||r.ms>2000||![0,1].includes(r.correct)){dropped.invalid++;continue}
     valid.push(r);
   }
   const people=[...new Set(trials.map(r=>r.person))].map(person=>{
     const cells=labels.map(k=>valid.filter(r=>r.person===person&&r.cell===k));
     return {person,n:cells.map(a=>a.length),times:cells.map(a=>mean(a.map(r=>r.ms))),
       accuracy:cells.map(a=>mean(a.map(r=>r.correct)))};
   });
   const complete=people.filter(x=>x.n.every(n=>n>0)),balanced=people.filter(x=>x.n.every(n=>n===8));
   return {valid,dropped,people,complete,balanced,order:labels.map(k=>mean(valid.filter(r=>r.cell===k).map(r=>r.order)))};
 }
 function contrasts(times){
   const [ll,hl,lh,hh]=times;
   return [((hl-ll)+(hh-lh))/2,((lh-ll)+(hh-hl))/2,(hh-lh)-(hl-ll)];
 }
 function analyze(data,strict=true){
   const people=strict?data.balanced:data.complete,n=people.length;
   if(n<2)return null;
   const effects=['Cognitive','Physical','Interaction'].map((label,j)=>{
     const values=people.map(p=>contrasts(p.times)[j]),test=T.testMean(values);
     if(!test)return {label,estimate:mean(values),undefined:true};
     const F=test.statistic**2;
     return {label,...test,F,eta:F/(F+test.df)};
   });
   const interaction=T.paired(people.map(p=>p.times[3]-p.times[2]),people.map(p=>p.times[1]-p.times[0]));
   const cells=labels.map((cell,i)=>({cell,ms:T.meanCI(people.map(p=>p.times[i])),accuracy:T.meanCI(people.map(p=>p.accuracy[i]))}));
   return {people,n,effects,interaction,cells};
 }
 function binary(data){
   // One intercept per participant plus main effects and product.
   // Conditional independence is an assumption. No IID row-level p-values.
   const ids=data.people.map(p=>p.person),v=data.valid;
   const fit=T.logistic(v.map(r=>[r.cog,r.phys,r.cog*r.phys,...ids.slice(1).map(id=>+(r.person===id))]),v.map(r=>r.correct));
   if(!fit)return null;
   return {n:v.length,logLik:fit.logLik,logOdds:fit.coefficients.slice(1,4),odds:fit.coefficients.slice(1,4).map(Math.exp)};
 }
 function csv(trials){
   const keys=['person','order','cog','phys','cell','ms','correct','missing'];
   return [keys.join(','),...trials.map(r=>keys.map(k=>r[k]).join(','))].join('\n')+'\n';
 }
 const rCode=`# Save the raw download as study.csv. Base R 4.x.
raw <- read.csv("study.csv", na.strings="")
u <- unique(raw)
stopifnot(!anyDuplicated(u[c("person","order")]))
v <- subset(u, missing == 0 & ms >= 150 & ms <= 2000 & correct %in% 0:1)
print(table(v$person, v$cell))
print(tapply(v$order, v$cell, mean))
# For sensitivity change all(z==8) to all(z>0).
keep <- apply(table(v$person,v$cell), 1, function(z) all(z==8))
d <- subset(v, person %in% names(keep)[keep])
m <- aggregate(ms~person+cog+phys, d, mean)
mat <- with(d, tapply(ms,list(person,cell),mean))
E <- mat[,"HH"]-mat[,"LH"]
L <- mat[,"HL"]-mat[,"LL"]
print(t.test(E,L,paired=TRUE))
m[c("person","cog","phys")] <- lapply(m[c("person","cog","phys")],factor)
print(summary(aov(ms~cog*phys+Error(person/(cog*phys)),m)))
print(coef(glm(correct~cog*phys+factor(person),binomial(),v))[c("cog","phys","cog:phys")])`;
 return {generate,audit,analyze,binary,contrasts,labels,csv,rCode,datasets,benchmark};
});
