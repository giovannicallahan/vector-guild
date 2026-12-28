'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path');
const S=require('../../game/genesis/experiments/statistics-study.js');
const out=fs.mkdtempSync(path.resolve('../evidence','research-r-'));
const R=`
options(digits=16)
v=read.csv('study.csv')
v=unique(v)
v=subset(v, missing==0 & ms>=150 & ms<=2000 & !is.na(correct))
freq=xtabs(~person+cell,v)
b=glm(correct~factor(person)+cog*phys, family=binomial(), data=v)
cat(coef(b)[c('cog','phys','cog:phys')],as.numeric(logLik(b)),'\\n')
for (k in c(8,1)){
 ids=rownames(freq)[apply(freq,1,min)>=k]
 x=subset(v,person %in% ids)
 a=aggregate(ms~person+cog+phys,x,mean)
 wide=with(x,tapply(ms,list(person,cell),mean))
 for(f in c('person','cog','phys')) a[[f]]=factor(a[[f]])
 res=summary(aov(ms~cog*phys+Error(person/(cog*phys)),a))
 for (i in 2:4){
  term=res[[i]][[1]]
  cat(term[1,'F value'],term[1,'Pr(>F)'], term[1,'Sum Sq']/sum(term[,'Sum Sq']),'\\n')
 }
 z=t.test(wide[,'HH']-wide[,'LH'],wide[,'HL']-wide[,'LL'],paired=TRUE)
 cat(z$statistic,z$estimate,z$conf.int,z$p.value,'\\n')
}`;
let n=0;
function near(a,b){assert.ok(Math.abs(a-b)<1e-7*(1+Math.abs(a)),a+' != '+b);n++}
for(const seed of [321,719,503])for(const name of S.datasets){
 const raw=S.generate(seed,name),before=S.csv(raw),data=S.audit(raw);
 assert.equal(S.csv(S.generate(seed,name)),before);
 assert.equal(data.valid.length,name==='incomplete'?366:384);
 if(name==='incomplete'){
   assert.deepEqual(data.dropped,{duplicate:1,missing:17,invalid:1});
   assert.equal(data.balanced.length,8);assert.equal(data.complete.length,10);
 }
 if(name==='order')assert.equal(data.order[3],28.5);
 const bin=S.binary(data),expected=[...bin.logOdds,bin.logLik];
 for(const strict of [true,false]){
   const a=S.analyze(data,strict),t=a.interaction;
   for(const e of a.effects)expected.push(e.F,e.p,e.eta);
   expected.push(t.statistic,t.estimate,t.lower,t.upper,t.p);
   near(a.effects[2].F,t.statistic**2);
 }
 assert.equal(S.csv(raw),before);
 const cwd=path.join(out,seed+'-'+name);fs.mkdirSync(cwd);
 fs.writeFileSync(path.join(cwd,'study.csv'),before);
 const run=input=>cp.execFileSync('Rscript',['--vanilla','-'],{input,cwd,encoding:'utf8'});
 const ans=run(R).trim().split(/\s+/).map(Number);
 assert.equal(ans.length,expected.length);expected.forEach((a,i)=>near(a,ans[i]));
 if(seed===321)fs.writeFileSync(path.join(cwd,'walkthrough.txt'),run(S.rCode));
}
assert.throws(()=>S.generate(-1));assert.throws(()=>S.generate(1,'unknown'));
const one=S.generate()[0];
assert.throws(()=>S.audit([one,{...one,ms:one.ms+1}]),/conflicting/);
console.log('PASS',n,'comparisons, 9 runs, R aov, paired t, fixed-participant binomial GLM and runnable R tutorial',out);
